// Lager voiceover (norsk og engelsk) og lydeffekter til Pintrail-reklamevideoen med ElevenLabs.
// Kjør: ELEVENLABS_API_KEY=... node marketing/promo-audio/lag-lyd.mjs
// Bak en HTTPS-proxy: legg til NODE_USE_ENV_PROXY=1 foran kommandoen.
// Krever ffmpeg for å sette sammen hele voiceover-sporet.
import { mkdir, writeFile } from "node:fs/promises";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const DIR = dirname(fileURLToPath(import.meta.url));
const API = "https://api.elevenlabs.io/v1";
const KEY = process.env.ELEVENLABS_API_KEY ?? "proxy-injected";
// Norsk finnes ikke i eleven_multilingual_v2, så norsk bruker eleven_v3.
const MODELS = { nb: "eleven_v3", en: "eleven_multilingual_v2" };

// Stemmer fra ElevenLabs' standardbibliotek. Bytt ID her for å prøve andre stemmer.
const VOICES = {
  nb: process.env.VOICE_NB ?? "JBFqnCBsd6RMkjVDRZzb", // George – rolig, varm
  en: process.env.VOICE_EN ?? "JBFqnCBsd6RMkjVDRZzb",
};

const LINES = {
  nb: [
    "Purring på tekster. Tilbakemelding på SMS. Og «bare én liten ting til».",
    "Med Pintrail samler du hele kundeløpet i én lenke.",
    "Kunden laster opp tekst og bilder etter en sjekkliste.",
    "Klikker rett på utkastet og skriver en lapp. Ingen konto, ingen app.",
    "Og godkjenner nettsiden. Du får kvittering i PDF.",
    "Pintrail. Én lenke. Hele kundeløpet. Bli med på ventelisten.",
  ],
  en: [
    "Chasing content. Feedback by text message. And “just one more tiny thing”.",
    "Pintrail puts the whole client journey behind one link.",
    "Your client uploads text and images from a checklist.",
    "Clicks right on the draft and leaves a note. No account, no app.",
    "Then approves the site. You get a PDF receipt.",
    "Pintrail. One link. The whole client journey. Join the waitlist.",
  ],
};

const SFX = [
  ["01-varsler", "Phone notification pings and message buzzes piling up quickly, slightly stressful, modern UI sounds", 4],
  ["02-whoosh", "Smooth airy whoosh transition, clean and modern, for a product video", 1.5],
  ["03-opplasting", "Three soft satisfying UI pop sounds, like checklist items being ticked off", 2],
  ["04-klikk", "A crisp mouse click followed by a soft paper sticky note being placed", 1.5],
  ["05-godkjent", "A satisfying rubber approval stamp, then a small receipt printer printing briefly", 3],
  ["06-logo", "Short warm uplifting logo sting, gentle chime with soft synth pad, friendly tech brand", 3],
  // Én enkelt pop, som videoen legger på hver avkrysning i sjekklisten.
  ["03-pop", "One single soft satisfying UI pop, like a checkbox being ticked, clean modern app sound", 0.6],
];

const MUSIC_PROMPT =
  "Light, optimistic, minimal background music for a 30 second SaaS product ad. Soft plucked synths, warm pads, gentle muted beat, starts slightly tense then resolves bright and friendly in the last 8 seconds. Instrumental, no vocals.";

async function music() {
  const audio = await post("/music", { prompt: MUSIC_PROMPT, music_length_ms: 32000 });
  await writeFile(join(DIR, "musikk.mp3"), audio);
  console.log("lagret", join(DIR, "musikk.mp3"));
}

async function post(path, body) {
  const res = await fetch(`${API}${path}`, {
    method: "POST",
    headers: { "xi-api-key": KEY, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${path}: ${res.status} ${await res.text()}`);
  return Buffer.from(await res.arrayBuffer());
}

async function voiceover(lang) {
  const out = join(DIR, lang);
  await mkdir(out, { recursive: true });
  const files = [];
  for (const [i, text] of LINES[lang].entries()) {
    const audio = await post(`/text-to-speech/${VOICES[lang]}?output_format=mp3_44100_128`, {
      text,
      model_id: MODELS[lang],
      ...(lang === "nb" ? { language_code: "no" } : {}),
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true },
    });
    const file = join(out, `${String(i + 1).padStart(2, "0")}.mp3`);
    await writeFile(file, audio);
    files.push(file);
    console.log("lagret", file);
  }
  // Hele sporet: scenene etter hverandre med 0,6 s stillhet mellom.
  const list = join(out, "liste.txt");
  const silence = join(out, ".stille.mp3");
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", "0.6", "-b:a", "128k", silence]);
  await writeFile(list, files.flatMap((f, i) => (i ? [silence, f] : [f])).map((f) => `file '${f}'`).join("\n"));
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", "-f", "concat", "-safe", "0", "-i", list, "-ar", "44100", "-ac", "1", "-b:a", "128k", join(out, "voiceover-hel.mp3")]);
  execFileSync("rm", ["-f", list, silence]);
  console.log("lagret", join(out, "voiceover-hel.mp3"));
}

async function effects() {
  const out = join(DIR, "sfx");
  await mkdir(out, { recursive: true });
  for (const [name, text, seconds] of SFX) {
    const audio = await post("/sound-generation", { text, duration_seconds: seconds, prompt_influence: 0.5 });
    await writeFile(join(out, `${name}.mp3`), audio);
    console.log("lagret", join(out, `${name}.mp3`));
  }
}

const only = process.argv[2];
if (!only || only === "nb") await voiceover("nb");
if (!only || only === "en") await voiceover("en");
if (!only || only === "sfx") await effects();
if (!only || only === "musikk") await music();
