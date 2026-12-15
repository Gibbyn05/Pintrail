// Legger voiceover (norsk og engelsk) og lydeffekter fra ElevenLabs på Pintrail-reklamen (pintrail-promo-en-v2.mp4).
// Kjør: NODE_USE_ENV_PROXY=1 ELEVENLABS_API_KEY=... node marketing/promo-v2/lyd-til-video.mjs <video.mp4> [nb|en|begge]
// Krever ffmpeg. Musikken som ligger i videoen beholdes og dempes mens det snakkes.
import { mkdir, writeFile, readFile, access } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const API = "https://api.elevenlabs.io/v1";
const KEY = process.env.ELEVENLABS_API_KEY ?? "proxy-injected";
const VIDEO = process.argv[2];
const WHICH = process.argv[3] ?? "begge";
if (!VIDEO) throw new Error("Oppgi videoen: node lyd-til-video.mjs <video.mp4> [nb|en|begge]");

// Norsk: Thomas Magne, en norsk reklamestemme fra ElevenLabs-biblioteket, med eleven_turbo_v2_5.
// eleven_v3 og eleven_multilingual_v2 ga uttale som ElevenLabs' egen talegjenkjenning oppfattet som dansk.
const VOICE = {
  nb: { id: "3XGVM0BScQbNxcC3uOPZ", model: "eleven_turbo_v2_5", language_code: "no" },
  en: { id: "JBFqnCBsd6RMkjVDRZzb", model: "eleven_multilingual_v2" },
};

// [start i videoen (s), lengste tillatte varighet (s), norsk, engelsk]. Starttidene følger teksten i bildet.
// Den norske teksten følger overskriftene i den norske videoen (pintrail-reklame-v2.mp4).
const LINES = [
  [0.4, 3.3, "Nettsideprosjekter har for mange løse tråder.", "Website projects have too many loose ends."],
  [3.7, 2.2, "E-poster, skjermbilder, Excel.", "Emails, screenshots, spreadsheets."],
  [5.95, 1.5, "Samle alt i Pintrail.", "Bring it all into Pintrail."],
  [7.9, 6.5, "Alt som venter på deg. Fra alle prosjekter, samlet.", "Your day, in one view. Every project, in one place."],
  [15.3, 6.2, "Kunden ser fremdriften. Ett klikk, og alle er oppdatert.", "Clients see the progress. One click updates everyone."],
  [22.5, 7.0, "Snakk med kunden rett i prosjektet. Uten e-posttråder.", "Talk to clients right in the project. No more email threads."],
  [30.3, 8.0, "Kommentarer rett på siden. Kunden klikker, og godkjenner.", "Clients click right on the page to give feedback, then approve."],
  [39.3, 6.5, "Oversikt over betalinger. Sendt, betalt og forfalt.", "Every payment, tracked. Sent, paid and overdue."],
  [48.2, 2.0, "Ett sted. Hele prosjektet.", "One place. The whole project."],
  [50.8, 4.4, "Pintrail. Fra første utkast til godkjent nettside.", "Pintrail. From first draft to approved website."],
];

// Effekter som lages: [navn, beskrivelse, sekunder].
const SFX_GEN = [
  ["klikk", "A single crisp clean mouse click, modern, close and dry", 0.5],
  ["tastatur", "Soft quick typing on a modern laptop keyboard, about ten keystrokes, light and clean", 1.6],
  ["sendt", "Short soft message sent swoosh with a gentle bubble pop, modern chat app", 0.8],
  ["betalt", "Soft pleasant payment confirmation chime, subtle coin sparkle, modern fintech app", 1.2],
  ["whoosh", "Very soft airy short whoosh transition, subtle, clean, for a product video", 0.8],
];
// Gjenbrukes fra første runde: pop og logotone.
const POP = join(DIR, "..", "promo-audio", "sfx", "03-pop.mp3");
const LOGO = join(DIR, "..", "promo-audio", "sfx", "06-logo.mp3");

// Når effektene spilles: [fil, tid (s), volum]. Tidene er hentet fra bildene i videoen.
const S = (n) => join(DIR, "sfx", `${n}.mp3`);
const CUES = [
  [POP, 3.85, 0.35], [POP, 4.0, 0.35], [POP, 4.15, 0.35], [POP, 4.3, 0.35], [POP, 4.45, 0.35], // etikettene
  ...[5.45, 7.25, 14.75, 21.85, 29.75, 38.7, 46.1, 49.9].map((t) => [S("whoosh"), t, 0.3]), // overgangene
  [S("klikk"), 19.42, 0.7], // «Move to Testing»
  [S("tastatur"), 24.25, 0.45], [S("klikk"), 26.05, 0.6], [S("sendt"), 26.2, 0.5], // melding
  [S("klikk"), 35.45, 0.7], [S("tastatur"), 35.75, 0.45], [S("klikk"), 37.45, 0.7], [POP, 37.6, 0.5], // lapp på siden
  [S("klikk"), 44.05, 0.6], [S("betalt"), 44.15, 0.5], // markert betalt
  [LOGO, 50.3, 0.55], // logoen
];

const dur = (f) => Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString());
const exists = (f) => access(f).then(() => true, () => false);

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "xi-api-key": KEY, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

async function speak(lang, text, file, speed) {
  const v = VOICE[lang];
  const audio = await post(`/text-to-speech/${v.id}?output_format=mp3_44100_128`, {
    text,
    model_id: v.model,
    ...(v.language_code ? { language_code: v.language_code } : {}),
    voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.25, use_speaker_boost: true, speed },
  });
  // Klipp bort stillhet før og etter, så lengden er selve talen.
  const raw = file.replace(/\.mp3$/, ".raw.mp3");
  await writeFile(raw, audio);
  const trim = "silenceremove=start_periods=1:start_threshold=-50dB:start_silence=0.05";
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-i", raw, "-af", `${trim},areverse,${trim},areverse`, "-b:a", "128k", file]);
  execFileSync("rm", ["-f", raw]);
  return dur(file);
}

// Hva ElevenLabs' talegjenkjenning hører i en lydfil.
async function heard(file, lang) {
  const form = new FormData();
  form.append("model_id", "scribe_v1");
  form.append("language_code", lang === "nb" ? "nor" : "eng");
  form.append("file", new Blob([await readFile(file)]), "replikk.mp3");
  const res = await fetch(`${API}/speech-to-text`, { method: "POST", headers: { "xi-api-key": KEY }, body: form });
  if (!res.ok) throw new Error(`speech-to-text: ${res.status} ${await res.text()}`);
  return (await res.json()).text ?? "";
}

// Nivåer i miksen. Med disse ligger talen i snitt 14 dB (nb) og 17 dB (en) over musikk og effekter mens det snakkes
// (målt med --stammer). Første versjon lå 6,6 dB under, og talen druknet.
const MIX = {
  // Den engelske stemmen er sterkere enn den norske, så engelsk tåler mer musikk og effekter.
  music: (lang) => Number(process.env.MUSIKK ?? { nb: 0.22, en: 0.45 }[lang]), // musikken i videoen
  fx: (lang) => Number(process.env.EFFEKTER ?? { nb: 0.35, en: 0.6 }[lang]), // alle effekter samlet
  duck: process.env.DEMPING ?? "threshold=0.006:ratio=20:attack=15:release=350", // hvor mye musikken dempes under tale
};
const REMIX = process.argv.includes("--bare-miks"); // bruk voiceover som allerede er laget
const STEMS = process.argv.includes("--stammer"); // skriv tale og bakgrunn til hver sin fil, for måling

async function voiceover(lang) {
  const out = join(DIR, lang);
  await mkdir(out, { recursive: true });
  const files = [];
  for (const [i, [start, max, nb, en]] of LINES.entries()) {
    const text = lang === "nb" ? nb : en;
    const file = join(out, `${String(i + 1).padStart(2, "0")}.mp3`);
    if (REMIX && (await exists(file))) { files.push([file, start]); continue; }
    // Prøv vanlig tempo først. Blir replikken for lang for delen sin, lages den litt raskere.
    let speed = 1.0, d = await speak(lang, text, file, speed);
    while (d > max && speed < 1.2) { speed = Math.min(1.2, +(speed + 0.07).toFixed(2)); d = await speak(lang, text, file, speed); }
    // Navnet uttales ikke alltid tydelig. Lag replikken på nytt til talegjenkjenningen hører «Pintrail».
    for (let tries = 1; text.includes("Pintrail") && tries < 5 && !(await heard(file, lang)).toLowerCase().includes("pintrail"); tries++) {
      d = await speak(lang, text, file, speed);
    }
    console.log(`${lang} ${i + 1}: ${d.toFixed(2)} s (maks ${max}, tempo ${speed})${d > max ? "  FOR LANG" : ""}`);
    files.push([file, start]);
  }
  return files;
}

async function effects() {
  await mkdir(join(DIR, "sfx"), { recursive: true });
  for (const [name, text, seconds] of SFX_GEN) {
    const f = S(name);
    if (await exists(f)) continue;
    await writeFile(f, await post("/sound-generation", { text, duration_seconds: seconds, prompt_influence: 0.6 }));
    console.log("lagret", f);
  }
}

function mix(lang, voFiles) {
  const length = dur(VIDEO);
  const inputs = ["-i", VIDEO];
  const parts = [];
  const vo = [], fx = [];
  let n = 1;
  const add = (file, start, vol, bucket) => {
    inputs.push("-i", file);
    const ms = Math.round(start * 1000);
    parts.push(`[${n}:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${vol},adelay=${ms}|${ms}[s${n}]`);
    bucket.push(`[s${n}]`);
    n++;
  };
  voFiles.forEach(([f, s]) => add(f, s, 1.0, vo));
  CUES.forEach(([f, s, v]) => add(f, s, v, fx));
  // Voiceover-bussen brukes både i miksen og til å dempe musikken (sidechain).
  parts.push(`${vo.join("")}amix=inputs=${vo.length}:normalize=0:duration=longest,apad=whole_dur=${length}[vo]`);
  parts.push(`[vo]asplit=2[vomix][vokey]`);
  parts.push(`[0:a]aformat=sample_rates=48000:channel_layouts=stereo,volume=${MIX.music(lang)}[mus]`);
  parts.push(`[mus][vokey]sidechaincompress=${MIX.duck}:makeup=1[ducked]`);
  parts.push(`${fx.join("")}amix=inputs=${fx.length}:normalize=0:duration=longest,volume=${MIX.fx(lang)}[fx]`);
  parts.push(`[ducked][vomix][fx]amix=inputs=3:normalize=0:duration=first,loudnorm=I=-14:TP=-1.5:LRA=11,alimiter=limit=0.79:level=false,atrim=0:${length}[aout]`);
  if (STEMS) {
    // Samme miks, men tale og bakgrunn hver for seg og uten normalisering.
    const stem = parts.slice(0, -1).concat([`[ducked][fx]amix=inputs=2:normalize=0:duration=first[bed]`]);
    execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", stem.join(";"),
      "-map", "[vomix]", "-t", String(length), join(DIR, "out", `stamme-tale-${lang}.wav`),
      "-map", "[bed]", "-t", String(length), join(DIR, "out", `stamme-bakgrunn-${lang}.wav`)]);
  }
  const outFile = join(DIR, "out", `pintrail-promo-${lang}-v2-lyd.mp4`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", parts.join(";"),
    "-map", "0:v", "-map", "[aout]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", outFile]);
  console.log("ferdig:", outFile);
}

await mkdir(join(DIR, "out"), { recursive: true });
await effects();
for (const lang of WHICH === "begge" ? ["nb", "en"] : [WHICH]) mix(lang, await voiceover(lang));
