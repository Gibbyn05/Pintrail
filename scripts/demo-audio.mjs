// Legger voiceover, lydeffekter og musikk på demovideoen fra scripts/demo-video.mjs, og lager MP4.
// Lyden lages med ElevenLabs og legges etter tidslinjen opptaket lagret (demo-<språk>.json):
// voiceover festet til det som skjer i bildet (se CUES), klikk på hvert klikk, tastelyd mens det skrives,
// «pop» når en kommentar lagres, en whoosh når vi bytter mellom selgerens og kundens side,
// og en lys tone når nettsiden godkjennes. Musikken dempes automatisk når stemmen snakker.
//
// Bruk:
//   ELEVENLABS_API_KEY=… node scripts/demo-audio.mjs [--lang nb|en] [--fresh] [--no-music]
//
//   --fresh     lag lydfilene på nytt (ellers gjenbrukes de i marketing/demo-video/audio/)
//   --no-music  uten musikkbunn
//
// Resultat: marketing/demo-video/demo-<språk>.mp4
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { execFileSync, spawnSync } from "node:child_process";
import { join } from "node:path";
import { createRequire } from "node:module";

const FFMPEG = createRequire(import.meta.url)("@ffmpeg-installer/ffmpeg").path;
const args = process.argv.slice(2);
const lang = args.includes("--lang") && args[args.indexOf("--lang") + 1] === "en" ? "en" : "nb";
const fresh = args.includes("--fresh");
const withMusic = !args.includes("--no-music");
const KEY = process.env.ELEVENLABS_API_KEY;
if (!KEY) throw new Error("Sett ELEVENLABS_API_KEY.");

const DIR = new URL("../marketing/demo-video/", import.meta.url).pathname;
const AUDIO = join(DIR, "audio");
const VIDEO = join(DIR, `demo-${lang}.webm`);
const TIMELINE = join(DIR, `demo-${lang}.json`);
if (!existsSync(VIDEO) || !existsSync(TIMELINE)) throw new Error(`Fant ikke ${VIDEO} med tidslinje. Kjør scripts/demo-video.mjs --lang ${lang} først.`);

const API = "https://api.elevenlabs.io/v1";
// Samme stemme som reklamevideoen (George). Norsk finnes bare i eleven_v3.
const VOICE = process.env.ELEVENLABS_VOICE ?? "JBFqnCBsd6RMkjVDRZzb";
const MODEL = { nb: "eleven_v3", en: "eleven_multilingual_v2" }[lang];

// Replikkene, hver festet til det som skjer i bildet: [id, scene, merke, nr], der nr teller
// merker av den typen inne i scenen (1 = første). Uten merke starter replikken når scenen starter.
// Replikken spilles aldri oppå forrige; skriptet varsler hvis en replikk ikke rekker å bli ferdig.
const CUES = [
  ["v01", "s1", null, 0],
  ["v02", "s1", "typeStart", 1], // prosjektnavnet skrives
  ["v03", "s2", null, 0],         // prosjektsiden med kundens lenke
  ["v04", "s2", "switch", 1],     // kundeportalen åpnes
  ["v05", "s3", null, 0],         // nettsiden med kommentarpanel
  ["v06", "s3", "click", 2],      // klikker på overskriften
  ["v07", "s3", "click", 5],      // velger prioritet
  ["v08", "s3", "click", 8],      // klikker på bildet
  ["v09", "s3", "saved", 2],      // andre kommentar lagret
  ["v10", "s4", null, 0],         // selgerens visning, merker som rettet
  ["v11", "s5", null, 0],         // kundeportalen, godkjenning
  ["v12", "s5", "approved", 1],   // godkjent
];
const LINES = {
  nb: {
    v01: "Slik fungerer Pintrail. Du begynner med et nytt prosjekt.",
    v02: "Gi prosjektet et navn, skriv inn hvem kunden er, og lim inn adressen til nettsiden du lager.",
    v03: "Prosjektet får en egen lenke, som du sender til kunden.",
    v04: "Kunden åpner lenken uten å logge inn, og går rett til utkastet.",
    v05: "Her er nettsiden, med et kommentarpanel ved siden av.",
    v06: "Kari klikker på overskriften og skriver hva som skal stå der i stedet.",
    v07: "Prioriteten settes til høy, og kommentaren festes rett på overskriften.",
    v08: "Så bildet. Det skal byttes ut med et bilde av butikken.",
    v09: "To kommentarer, begge på riktig sted.",
    v10: "Over på din side. Du ser de samme kommentarene, rett på nettsiden. Når noe er fikset, merker du det som rettet.",
    v11: "Kunden ser hva som er rettet, og godkjenner med navnet sitt.",
    v12: "Pintrail. Slutt å jage tilbakemeldinger.",
  },
  en: {
    v01: "Here's how Pintrail works. You start with a new project.",
    v02: "Give it a name, add your client, and paste in the address of the site you're building.",
    v03: "The project gets its own link, which you send to your client.",
    v04: "Your client opens it without logging in, sees how far along you are, and opens the draft.",
    v05: "Here's the website, with a comment panel alongside.",
    v06: "Kate clicks the headline and writes what it should say instead.",
    v07: "The priority is set to high, and the comment is pinned right on the headline.",
    v08: "Next, the photo. It should be swapped for one of the shop.",
    v09: "Two comments, each in the right spot.",
    v10: "Back on your side, you see the same comments, right on the website. When something's fixed, you mark it as resolved.",
    v11: "Your client sees what's been fixed, and approves the site. Name and time are saved.",
    v12: "Pintrail. Stop chasing client feedback.",
  },
}[lang];

const SFX = {
  click: ["A single soft, crisp computer mouse click, close-mic, clean, no reverb, no other sounds", 0.5],
  typing: ["Light, quiet typing on a modern laptop keyboard, steady relaxed rhythm, close-mic, no other sounds", 4],
  whoosh: ["Short soft airy whoosh transition for a product demo video, clean and modern, subtle", 1],
  pop: ["One soft satisfying UI pop, like a sticky comment being placed on a page, clean modern app sound", 0.6],
  success: ["Short pleasant success chime for an approval in an app, two warm gentle notes, clean, modern", 1.5],
};
const MUSIC_PROMPT =
  "Calm, light, optimistic background music for a SaaS product demo video. Soft plucked synths, warm pads, gentle muted beat, steady and unobtrusive, no big build-ups, no drops. Instrumental, no vocals.";

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "xi-api-key": KEY, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`ElevenLabs ${path}: ${res.status} ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

async function ensure(file, make) {
  if (existsSync(file) && !fresh) return file;
  writeFileSync(file, await make());
  console.log("laget", file.replace(DIR, ""));
  return file;
}

function duration(file) {
  const out = spawnSync(FFMPEG, ["-hide_banner", "-i", file], { encoding: "utf8" }).stderr;
  const m = out.match(/Duration: (\d+):(\d+):([\d.]+)/);
  if (!m) throw new Error(`Fant ikke lengden på ${file}`);
  return +m[1] * 3600 + +m[2] * 60 + +m[3];
}

mkdirSync(join(AUDIO, lang), { recursive: true });
mkdirSync(join(AUDIO, "sfx"), { recursive: true });

const vo = {};
for (const [id, text] of Object.entries(LINES)) {
  vo[id] = await ensure(join(AUDIO, lang, `${id}.mp3`), () =>
    post(`/text-to-speech/${VOICE}?output_format=mp3_44100_128`, {
      text,
      model_id: MODEL,
      ...(lang === "nb" ? { language_code: "no" } : {}),
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.15, use_speaker_boost: true },
    }));
}
const sfx = {};
for (const [name, [text, secs]] of Object.entries(SFX)) {
  sfx[name] = await ensure(join(AUDIO, "sfx", `${name}.mp3`), () =>
    post("/sound-generation", { text, duration_seconds: secs, prompt_influence: 0.6 }));
}

const { marks } = JSON.parse(readFileSync(TIMELINE, "utf8"));
const end = marks.find((m) => m.type === "end")?.t ?? duration(VIDEO);
const total = end + 0.5;
const music = withMusic
  ? await ensure(join(AUDIO, "music.mp3"), () => post("/music", { prompt: MUSIC_PROMPT, music_length_ms: Math.ceil(total + 4) * 1000 }))
  : null;

// Bygg miksen: hvert lydklipp blir en egen inngang med forsinkelse til riktig tidspunkt.
const inputs = ["-i", VIDEO];
const chains = [];
const voLabels = [];
const fxLabels = [];
let n = 1;
const add = (file, at, volume, label, opts = {}) => {
  if (opts.loop) inputs.push("-stream_loop", "-1");
  inputs.push("-i", file);
  const i = n++;
  const ms = Math.max(0, Math.round(at * 1000));
  const trim = opts.length ? `atrim=0:${opts.length.toFixed(2)},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, opts.length - 0.15).toFixed(2)}:d=0.15,` : "";
  chains.push(`[${i}:a]${trim}aresample=44100,aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,volume=${volume},adelay=${ms}|${ms},apad=whole_dur=${total.toFixed(2)}[${label}${i}]`);
  return `[${label}${i}]`;
};

// Voiceover: hver replikk på sitt merke, men aldri oppå forrige replikk.
const markAt = (scene, type, nr) => {
  const start = marks.findIndex((x) => x.type === "scene" && x.id === scene);
  if (start < 0) throw new Error(`Fant ikke scenen ${scene} i tidslinjen.`);
  if (!type) return marks[start].t + 0.4;
  let seen = 0;
  for (let i = start + 1; i < marks.length && marks[i].type !== "scene"; i++) {
    if (marks[i].type === type && ++seen === nr) return marks[i].t + 0.1;
  }
  throw new Error(`Fant ikke ${type} nr. ${nr} i ${scene}. Tidslinjen passer ikke med CUES.`);
};
let voEnd = 0;
CUES.forEach(([id, scene, type, nr], k) => {
  const at = Math.max(markAt(scene, type, nr), voEnd + 0.3);
  const len = duration(vo[id]);
  const next = CUES[k + 1] ? markAt(...CUES[k + 1].slice(1)) : end;
  if (at + len > next + 0.5) console.warn(`Obs: ${id} varer ${(at + len - next).toFixed(1)} s forbi neste replikk sitt merke.`);
  if (at - markAt(scene, type, nr) > 0.5) console.warn(`Obs: ${id} starter ${(at - markAt(scene, type, nr)).toFixed(1)} s for sent fordi forrige replikk ikke var ferdig.`);
  voLabels.push(add(vo[id], at, 1.0, "vo"));
  voEnd = at + len;
});
for (const m of marks) {
  if (m.type === "click") fxLabels.push(add(sfx.click, m.t - 0.02, 0.55, "fx"));
  if (m.type === "saved") fxLabels.push(add(sfx.pop, m.t + 0.25, 0.7, "fx"));
  if (m.type === "switch") fxLabels.push(add(sfx.whoosh, Math.max(0, m.t - 0.35), 0.45, "fx"));
  if (m.type === "approved") fxLabels.push(add(sfx.success, m.t, 0.7, "fx"));
  if (m.type === "typeStart") {
    const stop = marks.find((x) => x.type === "typeEnd" && x.t >= m.t);
    if (stop && stop.t - m.t > 0.2) fxLabels.push(add(sfx.typing, m.t, 0.35, "fx", { loop: true, length: stop.t - m.t }));
  }
}

const graph = [...chains];
graph.push(`${voLabels.join("")}amix=inputs=${voLabels.length}:normalize=0:dropout_transition=0,asplit=2[vo][vosc]`);
const mixIn = ["[vo]"];
if (music) {
  inputs.push("-i", music);
  const i = n++;
  graph.push(`[${i}:a]aresample=44100,aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo,atrim=0:${total.toFixed(2)},volume=0.18,afade=t=in:d=1,afade=t=out:st=${(total - 2.5).toFixed(2)}:d=2.5[mus]`);
  graph.push(`[mus][vosc]sidechaincompress=threshold=0.03:ratio=5:attack=30:release=500[ducked]`);
  mixIn.push("[ducked]");
} else {
  graph.push(`[vosc]anullsink`);
}
mixIn.push(...fxLabels);
graph.push(`${mixIn.join("")}amix=inputs=${mixIn.length}:normalize=0:dropout_transition=0,loudnorm=I=-16:TP=-1.5:LRA=11,aresample=44100[aout]`);

const out = join(DIR, `demo-${lang}.mp4`);
execFileSync(FFMPEG, [
  "-y", "-hide_banner", "-loglevel", "error", ...inputs,
  "-filter_complex", graph.join(";"),
  "-map", "0:v", "-map", "[aout]",
  "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
  "-c:a", "aac", "-b:a", "192k", "-t", total.toFixed(2), "-movflags", "+faststart", out,
], { stdio: "inherit" });
console.log(`Ferdig: ${out}`);
