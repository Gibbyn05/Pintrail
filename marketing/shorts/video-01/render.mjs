// Lager video 1 (1080 × 1920, 30 b/s) av scene.html, demoopptaket og lydfilene i audio/.
// Kjør: node marketing/shorts/video-01/render.mjs [--stills 0,3.9,…] [--safe] [--audio]
//   --stills  lagre bare stillbilder på disse tidene (sekunder)
//   --safe    tegn trygg sone oppå stillbildene
//   --audio   bygg bare lyden på nytt, og bruk bildet fra forrige kjøring
// Krever Playwright (Chromium eller Google Chrome) og ffmpeg.
import { createRequire } from "node:module";
import { spawn, execFileSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { FPS, LENGTH, CAPTIONS, MESSAGES, T, SFX, MUSIC, VO_FILE, VO_PLACED, VO_VOLUME, SFX_VOLUME } from "./tidslinje.mjs";

const DIR = dirname(fileURLToPath(import.meta.url));
const DEMO = join(DIR, "..", "..", "demo-video", "demo-en.webm");
const AUDIO = join(DIR, "audio");
const OUT = join(DIR, "out");
const NAME = "pintrail-short-01-pov-feedback";
const args = process.argv.slice(2);
const stills = args.includes("--stills") ? args[args.indexOf("--stills") + 1].split(",").map(Number) : null;
mkdirSync(OUT, { recursive: true });
const silent = join(OUT, ".bilde.mp4");

if (!args.includes("--audio")) await picture();
if (!stills) sound();

async function picture() {
  // Hent bildene fra demoopptaket (25 b/s).
  const tmp = mkdtempSync(join(tmpdir(), "pintrail-short-"));
  const grab = (k, from, to) => {
    execFileSync("ffmpeg", ["-v", "error", "-ss", String(from), "-to", String(to), "-i", DEMO, "-r", "25", "-q:v", "1", join(tmp, `${k}%d.jpg`)]);
  };
  grab("a", 29.6, 42);
  grab("b", 55, 61.6);

  const { chromium } = createRequire(import.meta.url)("playwright");
  const browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  page.on("pageerror", (e) => { throw e; });
  await page.goto(pathToFileURL(join(DIR, "scene.html")).href);
  // Bare bildene scenen faktisk bruker, som data-URL.
  const times = Array.from({ length: LENGTH * FPS }, (_, i) => i / FPS);
  const keys = await page.evaluate(([ts, T]) => [...new Set(ts.map((t) => window.demoFrame(t, T)))], [times, T]);
  const have = new Set(readdirSync(tmp));
  const frames = Object.fromEntries(keys.map((k) => {
    if (!have.has(`${k}.jpg`)) throw new Error(`Mangler demobilde ${k}`);
    return [k, `data:image/jpeg;base64,${readFileSync(join(tmp, `${k}.jpg`)).toString("base64")}`];
  }));
  await page.evaluate(([d, f]) => window.setup(d, f), [{ T, CAPTIONS, MESSAGES }, frames]);

  if (stills) {
    if (args.includes("--safe")) await page.addStyleTag({ content: "#stage::after{content:'';position:absolute;z-index:99;left:65px;right:192px;top:288px;bottom:672px;outline:4px dashed #f0f;outline-offset:-4px}" });
    for (const t of stills) {
      await page.evaluate((t) => window.render(t), t);
      await page.screenshot({ path: join(OUT, `still-${t.toFixed(2)}.png`) });
    }
    return browser.close();
  }

  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709", silent], { stdio: ["pipe", "inherit", "inherit"] });
  for (const [i, t] of times.entries()) {
    await page.evaluate((t) => window.render(t), t);
    const jpg = await page.screenshot({ type: "jpeg", quality: 96 });
    if (i === Math.round(2.9 * FPS)) writeFileSync(join(OUT, `${NAME}-cover.jpg`), jpg);
    if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
    if (i % 150 === 0) console.log(`bilde ${i}/${times.length}`);
  }
  ff.stdin.end();
  await new Promise((r, j) => ff.on("close", (c) => (c ? j(new Error("ffmpeg " + c)) : r())));
  await browser.close();
}

function sound() {
  if (!existsSync(silent)) throw new Error("Kjør uten --audio først.");
  const inputs = ["-i", silent], chains = [];
  let n = 1;
  const fmt = "aresample=44100,aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo";
  const place = (at) => `adelay=${Math.max(0, Math.round(at * 1000))}:all=1,apad=whole_dur=${LENGTH}`;

  // Voiceover: opptaket klippes i biter, så pausene blir korte.
  const vo = VO_PLACED.map(({ from, to, at }, k) => {
    inputs.push("-i", join(AUDIO, VO_FILE));
    const len = to - from;
    chains.push(`[${n++}:a]${fmt},atrim=${from}:${to},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=${(len - 0.03).toFixed(3)}:d=0.03,${place(at)}[v${k}]`);
    return `[v${k}]`;
  });
  chains.push(`${vo.join("")}amix=inputs=${vo.length}:normalize=0,highpass=f=80,acompressor=threshold=0.09:ratio=2.5:attack=8:release=140:makeup=1.6,volume=${VO_VOLUME},asplit=3[vo][key][key2]`);

  const fx = SFX.map(([file, at, vol, len], k) => {
    inputs.push("-i", join(AUDIO, file));
    const cut = len ? `atrim=0:${len.toFixed(2)},asetpts=PTS-STARTPTS,afade=t=out:st=${(len - 0.1).toFixed(2)}:d=0.1,` : "";
    chains.push(`[${n++}:a]${cut}${fmt},volume=${vol},${place(at)}[f${k}]`);
    return `[f${k}]`;
  });

  inputs.push("-i", join(AUDIO, MUSIC.file));
  const skip = Math.max(0, MUSIC.turn - (T.collapse + 0.3));
  chains.push(`[${n++}:a]${fmt},atrim=${skip.toFixed(2)}:${(skip + LENGTH).toFixed(2)},asetpts=PTS-STARTPTS,volume=${MUSIC.volume},afade=t=out:st=${LENGTH - 1.1}:d=1.1[m]`);
  chains.push(`[m][key]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=350[md]`);
  // Effektene dempes også når stemmen snakker, så ordene alltid ligger øverst.
  chains.push(`${fx.join("")}amix=inputs=${fx.length}:normalize=0,volume=${SFX_VOLUME}[fx]`);
  chains.push(`[fx][key2]sidechaincompress=threshold=0.04:ratio=5:attack=5:release=180[fxd]`);
  // --stem: skriv bare stemmen eller bare resten, for å måle forholdet mellom dem.
  const stem = args.includes("--stem") ? args[args.indexOf("--stem") + 1] : null;
  const parts = stem === "vo" ? "[vo]" : stem === "rest" ? "[md][fxd]" : "[vo][md][fxd]";
  if (stem === "vo") chains.push("[md]anullsink", "[fxd]anullsink");
  if (stem === "rest") chains.push("[vo]anullsink");
  if (stem) {
    chains.push(`${parts}amix=inputs=${stem === "vo" ? 1 : 2}:normalize=0[a]`);
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "[a]", "-t", String(LENGTH), join(tmpdir(), `stem-${stem}.wav`)], { stdio: "inherit" });
    return;
  }
  chains.push(`${parts}amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100,atrim=0:${LENGTH}[a]`);

  const final = join(OUT, `${NAME}.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "0:v", "-map", "[a]",
    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(LENGTH), "-movflags", "+faststart", final], { stdio: "inherit" });

  // Undertekst som egen fil, til LinkedIn og YouTube.
  const ts = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace(".", ",");
  writeFileSync(join(OUT, `${NAME}.srt`), CAPTIONS.map((c, i) => {
    const from = i ? c.words[0].t : 0, to = CAPTIONS[i + 1] ? CAPTIONS[i + 1].words[0].t - 0.02 : VO_PLACED.at(-1).at + 1.2;
    return `${i + 1}\n${ts(from)} --> ${ts(to)}\n${c.words.map((w) => w.text).join(" ")}\n`;
  }).join("\n"));
  console.log("ferdig:", final);
}
