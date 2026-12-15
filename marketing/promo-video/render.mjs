// Lager Pintrail-reklamevideoen: tar opp scene.html bilde for bilde og legger på voiceover, effekter og musikk.
// Kjør: node marketing/promo-video/render.mjs [nb|en] [--stills]
// Krever Playwright (Chromium) og ffmpeg. Lyden lages først med marketing/promo-audio/lag-lyd.mjs.
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
// Playwright hentes med require, så en global installasjon også fungerer.
const { chromium } = createRequire(import.meta.url)("playwright");
const AUDIO = join(DIR, "..", "promo-audio");
const OUT = join(DIR, "out");
const FPS = 30;
const LENGTH = 31; // sekunder
const lang = process.argv[2] ?? "nb";
const stills = process.argv.includes("--stills");

// Når hver voiceover-linje starter (sekunder). Slutten regnes ut fra lengden på lydfilen.
const VO_START = [0.3, 6.6, 10.4, 13.8, 19.2, 23.7];
// Effekter: [fil, starttid i videoen, volum]. Starttidene er satt så lyden treffer bildet:
// klikket har lyd 0,81 s inn i filen, stempelet 1,15 s inn.
const SFX = [
  ["sfx/01-varsler.mp3", 0.0, 0.55],
  ["sfx/02-whoosh.mp3", 6.25, 0.7],
  ["sfx/03-pop.mp3", 10.9, 0.6],
  ["sfx/03-pop.mp3", 11.5, 0.6],
  ["sfx/03-pop.mp3", 12.1, 0.6],
  ["sfx/04-klikk.mp3", 15.2 - 0.81, 0.8],
  ["sfx/05-godkjent.mp3", 20.4 - 1.15, 0.7],
  ["sfx/06-logo.mp3", 23.6, 0.7],
];
const MUSIC = ["musikk.mp3", 0.16];

const duration = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());

await mkdir(OUT, { recursive: true });
const voFiles = VO_START.map((_, i) => join(AUDIO, lang, `${String(i + 1).padStart(2, "0")}.mp3`));
const vo = VO_START.map((s, i) => [s, +(s + duration(voFiles[i])).toFixed(2)]);

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 1 });
const url = pathToFileURL(join(DIR, "scene.html"));
url.search = new URLSearchParams({ lang, vo: JSON.stringify(vo) }).toString();
await page.goto(url.href, { waitUntil: "networkidle" });
await page.evaluate(() => document.fonts.ready);

if (stills) {
  // Ett bilde per scene, for å se raskt over utseendet.
  for (const t of [3.9, 8.8, 12.3, 17.8, 21.9, 28.5]) {
    await page.evaluate((t) => window.render(t), t);
    await page.screenshot({ path: join(OUT, `still-${lang}-${t}.png`) });
  }
  await browser.close();
  console.log("stillbilder i", OUT);
  process.exit(0);
}

const silent = join(OUT, `.bilde-${lang}.mp4`);
const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
  "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", silent], { stdio: ["pipe", "inherit", "inherit"] });
const frames = LENGTH * FPS;
for (let i = 0; i < frames; i++) {
  await page.evaluate((t) => window.render(t), i / FPS);
  const jpg = await page.screenshot({ type: "jpeg", quality: 92 });
  if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
  if (i % 150 === 0) console.log(`bilde ${i}/${frames}`);
}
ff.stdin.end();
await new Promise((r, j) => ff.on("close", (c) => (c ? j(new Error("ffmpeg " + c)) : r())));
await browser.close();

// Lydmiks: voiceover, effekter og musikk lagt på riktig tidspunkt.
const inputs = [];
const parts = [];
const add = (file, start, vol) => {
  const n = inputs.length / 2 + 1; // input 0 er bildet
  inputs.push("-i", join(AUDIO, file));
  const ms = Math.round(start * 1000);
  parts.push(`[${n}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=${vol},adelay=${ms}|${ms}[a${n}]`);
  return `[a${n}]`;
};
const labels = [];
VO_START.forEach((s, i) => labels.push(add(join(lang, `${String(i + 1).padStart(2, "0")}.mp3`), s, 1.0)));
SFX.forEach(([f, s, v]) => labels.push(add(f, s, v)));
// Musikken dempes litt mens det snakkes og tones ut til slutt.
const mIdx = inputs.length / 2 + 1;
inputs.push("-i", join(AUDIO, MUSIC[0]));
parts.push(`[${mIdx}:a]aformat=sample_rates=44100:channel_layouts=stereo,volume=${MUSIC[1]},afade=t=in:d=0.6,afade=t=out:st=${LENGTH - 1.6}:d=1.6[am]`);
labels.push("[am]");
const filter = `${parts.join(";")};${labels.join("")}amix=inputs=${labels.length}:normalize=0:duration=longest,alimiter=limit=0.95,atrim=0:${LENGTH}[aout]`;
const final = join(OUT, `pintrail-reklame-${lang}.mp4`);
execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", silent, ...inputs, "-filter_complex", filter,
  "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", final]);
execFileSync("rm", ["-f", silent]);
console.log("ferdig:", final);
