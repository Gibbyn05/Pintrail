// Lager video 02–20 (1080 × 1920, 30 b/s) av video-NN/video.mjs, scene.html, skjermbildene og lydfilene i denne mappen.
// Kjør: node marketing/shorts/felles/motor.mjs 02 [05 …] [--stills 0,3.9,…|auto] [--audio] [--tider] [--stem vo|rest] [--pakke]
//   --stills  bare stillbilder (auto = ett per undertekst), til out/still-*.png
//   --audio   bygg lyden på nytt, og bruk bildet fra forrige kjøring
//   --tider   skriv ut tidslinjen
//   --stem    skriv bare stemmen eller bare resten til temp, for å måle forholdet mellom dem
//   --pakke   skriv bare pakke.md på nytt
// Krever Playwright (Chromium eller Google Chrome) og ffmpeg.
import { createRequire } from "node:module";
import { spawn, execFileSync, spawnSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { pakke } from "./pakke.mjs";

export const FPS = 30;
// Miksen er den samme i alle videoene. Stemmen skal ligge tydelig over alt annet.
const VO_VOLUME = 1.25, SFX_VOLUME = 0.55, MUSIC_VOLUME = 0.17;
const DIR = dirname(fileURLToPath(import.meta.url)), ROOT = join(DIR, ".."), AUDIO = join(DIR, "audio"), SKJERM = join(DIR, "skjerm");
const SFXDIR = join(ROOT, "..", "demo-video", "audio", "sfx");
const LYD = {
  ping: ["sfx-ping.mp3", 1.25], buzz: ["sfx-buzz.mp3", 0.34], kasse: ["sfx-kasse.mp3", 0.6], stempel: ["sfx-stempel.mp3", 0.9], printer: ["sfx-printer.mp3", 2.2],
  click: ["click.mp3", 0.7], pop: ["pop.mp3", 0.6], whoosh: ["whoosh.mp3", 0.5], typing: ["typing.mp3", 0.35], success: ["success.mp3", 0.5],
};
const MUSIKK = { a: ["musikk-a.mp3", 8.4, 1.05], b: ["musikk-b.mp3", null, 1.1], c: ["musikk-c.mp3", 8, 0.85] };
const args = process.argv.slice(2);
const flag = (n) => (args.includes(n) ? args[args.indexOf(n) + 1] : null);
const shots = JSON.parse(readFileSync(join(SKJERM, "skjerm.json"), "utf8"));
shots.kvittering = { size: [714, 1010], rects: { topp: [40, 40, 634, 260], stempel: [66, 204, 210, 62], midt: [67, 340, 580, 160], alt: [0, 0, 714, 1010] } }; // laget med pdf-bilde.mjs
const RT = JSON.parse(readFileSync(join(SKJERM, "sanntid.json"), "utf8"));
const norm = (w) => w.toLowerCase().replace(/[’']/g, "").replace(/[^a-z0-9]/g, "");
const r3 = (n) => +n.toFixed(3);

// Stedet et element har i et skjermbilde: "k3-skriv-1:save", "…:save:0.3:0.5" eller [x, y, b, h].
function rect(spec) {
  if (Array.isArray(spec)) return spec;
  const [img, key] = spec.split(":"), r = shots[img]?.rects[key];
  if (!r) throw new Error(`Mangler ${spec}`);
  return r;
}
const sted = (spec) => {
  if (Array.isArray(spec)) return spec;
  const [, , fx = 0.5, fy = 0.5] = spec.split(":"), [x, y, w, h] = rect(spec);
  return [x + w * fx, y + h * fy];
};

export async function timeline(nr) {
  const V = (await import(pathToFileURL(join(ROOT, `video-${nr}`, "video.mjs")).href)).default;
  const ord = JSON.parse(readFileSync(join(AUDIO, "ord.json"), "utf8"))[nr], vofile = join(AUDIO, `vo-${nr}.mp3`);
  // Undertekster: «|» er linjeskift, {navn} er et tidspunkt, {navn:0.4} gir også pausen før ordet, «vist~n» dekker n talte ord.
  let i = 0; const cues = {}, pauses = {};
  const caps = V.tekster.map((line, k) => ({ hook: k === 0, words: line.replaceAll("|", " | ").split(/\s+/).filter(Boolean).reduce((a, tok) => {
    if (tok === "|") { a.at(-1).br = true; return a; }
    const m = tok.match(/^((?:\{[^}]+\})*)(.+?)(?:~(\d+))?$/), n = +(m[3] ?? 1), w = ord[i];
    if (!w) throw new Error(`${nr}: for mange ord ved «${tok}»`);
    if (!m[3] && norm(m[2]) !== norm(w[0])) throw new Error(`${nr}: «${m[2]}» i teksten, men «${w[0]}» i opptaket`);
    for (const [, c, p] of m[1].matchAll(/\{([^}:]+)(?::([\d.]+))?\}/g)) { cues[c] = w[1]; if (p) pauses[w[1]] = [c, +p]; }
    a.push({ text: m[2], raw: w[1], slutt: ord[i + n - 1][2] }); i += n; return a;
  }, []) }));
  if (i !== ord.length) throw new Error(`${nr}: ${ord.length - i} ord mangler i undertekstene («${ord[i][0]}»)`);
  // Pausene i opptaket strammes inn: alt under grensen klippes ut, og gapet etterpå settes her.
  const log = spawnSync("ffmpeg", ["-hide_banner", "-i", vofile, "-af", "silencedetect=noise=-38dB:d=0.16", "-f", "null", "-"], { encoding: "utf8" }).stderr;
  const dur = +execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", vofile], { encoding: "utf8" });
  const st = [...log.matchAll(/silence_start: (-?[\d.]+)/g)].map((m) => Math.max(0, +m[1])), en = [...log.matchAll(/silence_end: ([\d.]+)/g)].map((m) => +m[1]);
  const quiet = st.map((s, k) => [s, en[k] ?? dur]), used = new Set();
  const seg = []; let from = 0, at = 0.1, gap = 0;
  for (const [a, b] of [...quiet, [dur, dur]]) {
    if (a - from > 0.08) { const lo = Math.max(0, from - (from ? 0.04 : 0)), hi = Math.min(dur, a + 0.05); at += seg.length ? gap : 0; seg.push({ from: r3(lo), to: r3(hi), at: r3(at) }); at += hi - lo; gap = 0; }
    const key = Object.keys(pauses).find((t) => !used.has(t) && +t > a - 0.12 && +t < b + 0.25);
    if (key) { used.add(key); gap = pauses[key][1]; } else gap = Math.max(gap, Math.min(b - a, 0.16) - 0.09, 0.02);
    from = b;
  }
  for (const [t, [c]] of Object.entries(pauses)) if (!used.has(t)) console.log(`  ${nr}: ingen stille før {${c}} (${t})`);
  const map = (t) => { const s = seg.find((x) => t <= x.to + 0.03) ?? seg.at(-1); return r3(s.at + Math.max(0, t - s.from)); };
  for (const c of caps) for (const w of c.words) { w.t = map(w.raw); w.slutt = map(w.slutt); }
  const c = Object.fromEntries(Object.entries(cues).map(([k, t]) => [k, map(t)]));
  const LENGTH = Math.ceil((caps.at(-1).words.at(-1).slutt + (V.hvile ?? 1.9)) * 10) / 10;

  // Scenene: «til» er starten på neste, og steder slås opp i skjermbildene.
  const sfx = [], images = new Set(), fx = (n, t, v = 1, len) => { if (t >= 0 && t < LENGTH) sfx.push([n, r3(t), r3(v), len]); };
  const raw = V.scener(c, LENGTH);
  const scenes = raw.map((s, k) => {
    s = { ...s, to: s.to ?? raw[k + 1]?.from ?? LENGTH + 1 };
    if (s.type === "chat") { s.items.forEach((m, j) => { if (m.t > 0 || j === 0) fx(m.kind === "call" ? "buzz" : "ping", Math.max(0, m.t)); }); if (s.suck) { fx("whoosh", s.to - 0.4, 1.4); } }
    if (s.type === "samtale") s.items.forEach((m) => fx(m.me ? "pop" : "ping", m.t));
    if (s.type === "kort") s.items.forEach((m, j) => { if (m.lyd !== "") { if (m.t > 0) fx(m.lyd ?? "pop", m.t); else if (!j) fx("pop", 0); } if (m.strike) fx("click", m.strike, 1.1); });
    if (s.type === "epost") fx("ping", Math.max(0, s.t ?? s.from));
    if (s.type === "dialog") { fx("pop", s.from); if (s.ok) fx("click", s.ok); }
    if (s.type === "tall") { fx("pop", s.t1); }
    if (s.type === "lenke") { fx("pop", s.from + 0.1); if (s.klikk) fx("click", s.klikk); }
    if (s.type === "slutt") fx("success", s.from + 0.1);
    if (s.type === "skjerm") {
      if (s.from > 0 && s.inn !== 0) fx("whoosh", s.from - 0.12, 0.8);
      const bilder = [];
      for (const b of s.bilder) {
        if (b[0] === "skriv") { const [, k2, t0, t1] = b, n = shots[`${k2}-valg`].skriv; for (let j = 0; j < n; j++) bilder.push([r3(t0 + ((t1 - t0) * j) / n), `${k2}-skriv-${j + 1}`]); fx("typing", t0, 1, t1 - t0); }
        else if (b[0] === "sanntid") { const t0 = b[1], h = RT.hendelser; RT.frames.forEach((f, j) => bilder.push([j ? r3(t0 + f - h.start) : s.from, `sanntid/${j}`])); fx("typing", t0 + h.skriv - h.start, 1, h.skrevet - h.skriv); }
        else bilder.push(b);
      }
      s.bilder = bilder.sort((a, b) => a[0] - b[0]);
      s.bilder.forEach(([, n]) => images.add(n));
      // Kamera: [tid, sted, bredde i bildet, varighet, loddrett forskyvning]. Holdes innenfor bildet, og til høyre for sidepanelet når det er smalt.
      s.kamera = s.kamera.map(([t, sp, w, d, dy = 0]) => {
        const img = typeof sp === "string" ? sp.split(":")[0] : sp.b ?? s.bilder[0][1], [W, H] = shots[img]?.size ?? [900, 780], [x, y, bw, bh] = rect(sp.r ?? sp), h = (w * 890) / 990;
        const x0 = bw > w - 24 && W < 900 ? x - 11 : x + bw / 2 - w / 2; // brede kort vises fra venstre kant
        const min = W === 900 && w <= 558 && x >= 342 ? 341 : 0;
        return [t, [Math.min(Math.max(x0, min), W - w), Math.min(Math.max(y + bh / 2 - h / 2 + dy, 0), Math.max(0, H - h)), w].map(r3), d];
      });
      s.klikk = [];
      s.peker = (s.peker ?? []).map(([t, sp, o = {}]) => { if (o.klikk !== false) { s.klikk.push(t); fx("click", t); } return [t, ...sted(sp).slice(0, 2), o.d ?? 0.5]; });
      if (s.sanntidMus) { const h = RT.hendelser; s.peker = RT.mus.map(([t, x, y]) => [r3(s.sanntidMus + t - h.start), x, y, 0.02]); for (const n of ["legg", "side", "navnfelt", "tekstfelt", "lagre"]) { s.klikk.push(r3(s.sanntidMus + h[n] - h.start)); fx("click", s.klikk.at(-1)); } }
      s.merker = (s.merker ?? []).map((m) => { fx("pop", m.t, 0.7); return { ...m, r: rect(m.r) }; });
      (s.tag ?? []).forEach(([t], j) => j && fx("whoosh", t - 0.15, 0.7));
    }
    for (const [n, t, v, len] of s.lyd ?? []) fx(n, t, v, len);
    return s;
  });
  const bg = []; raw.forEach((s) => { const b = !!s.bla; if (!bg.length || bg.at(-1)[1] !== b) bg.push([bg.length ? s.from : 0, b]); });
  const vendepunkt = bg.find(([t, b]) => b && t > 0)?.[0] ?? null;
  return { nr, V, LENGTH, c, seg, captions: caps, scenes, bg, sfx: sfx.sort((a, b) => a[1] - b[1]), images: [...images], vendepunkt, vofile, name: `pintrail-short-${nr}-${V.slug}`, out: join(ROOT, `video-${nr}`, "out") };
}

async function picture(T, page, stills) {
  mkdirSync(T.out, { recursive: true });
  await page.goto(pathToFileURL(join(DIR, "scene.html")).href);
  const images = Object.fromEntries(T.images.map((n) => { const png = existsSync(join(SKJERM, `${n}.png`)); return [n, { src: pathToFileURL(join(SKJERM, `${n}.${png ? "png" : "jpg"}`)).href, w: shots[n]?.size[0] ?? 900 }]; }));
  const sizes = await page.evaluate((d) => window.setup(d), { images, scenes: T.scenes, bg: T.bg, captions: T.captions });
  if (stills) {
    const ts = stills === "auto" ? T.captions.map((c, i) => (i ? c.words[0].t + 0.72 * ((T.captions[i + 1]?.words[0].t ?? T.LENGTH) - c.words[0].t) : 0)).concat(T.LENGTH - 0.1) : stills.split(",").map(Number);
    for (const [i, t] of ts.entries()) { await page.evaluate((t) => window.render(t), t); await page.screenshot({ path: join(T.out, `still-${String(i).padStart(2, "0")}-${t.toFixed(2)}.png`) }); }
    console.log(T.nr, "undertekst:", sizes.join(" ")); return;
  }
  const n = Math.round(T.LENGTH * FPS), cover = Math.round((T.V.omslag?.(T.c) ?? 0) * FPS);
  const ff = spawn("ffmpeg", ["-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-",
    "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
    "-vf", "scale=in_range=full:out_range=tv:out_color_matrix=bt709", join(T.out, ".bilde.mp4")], { stdio: ["pipe", "inherit", "inherit"] });
  for (let i = 0; i < n; i++) {
    await page.evaluate((t) => window.render(t), i / FPS);
    const jpg = await page.screenshot({ type: "jpeg", quality: 96 });
    if (i === cover) writeFileSync(join(T.out, `${T.name}-cover.jpg`), jpg);
    if (!ff.stdin.write(jpg)) await new Promise((r) => ff.stdin.once("drain", r));
  }
  ff.stdin.end();
  await new Promise((r, j) => ff.on("close", (c) => (c ? j(new Error("ffmpeg " + c)) : r())));
}

function sound(T) {
  const { LENGTH } = T, silent = join(T.out, ".bilde.mp4"), stem = flag("--stem");
  if (!stem && !existsSync(silent)) throw new Error("Kjør uten --audio først.");
  const inputs = [], chains = []; let n = 0;
  const add = (f) => { inputs.push("-i", f); return n++; };
  if (!stem) add(silent);
  const fmt = "aresample=44100,aformat=sample_fmts=fltp:sample_rates=44100:channel_layouts=stereo";
  const place = (at) => `adelay=${Math.max(0, Math.round(at * 1000))}:all=1,apad=whole_dur=${LENGTH}`;
  const vo = T.seg.map(({ from, to, at }, k) => { const len = to - from; chains.push(`[${add(T.vofile)}:a]${fmt},atrim=${from}:${to},asetpts=PTS-STARTPTS,afade=t=in:d=0.015,afade=t=out:st=${(len - 0.03).toFixed(3)}:d=0.03,${place(at)}[v${k}]`); return `[v${k}]`; });
  chains.push(`${vo.join("")}amix=inputs=${vo.length}:normalize=0,highpass=f=80,acompressor=threshold=0.09:ratio=2.5:attack=8:release=140:makeup=1.6,volume=${VO_VOLUME},asplit=3[vo][key][key2]`);
  const fx = T.sfx.map(([name, at, vol, len], k) => {
    const [file, base] = LYD[name], cut = len ? `atrim=0:${len.toFixed(2)},asetpts=PTS-STARTPTS,afade=t=out:st=${Math.max(0, len - 0.1).toFixed(2)}:d=0.1,` : "";
    chains.push(`[${add(join(file.startsWith("sfx-") ? AUDIO : SFXDIR, file))}:a]${cut}${fmt},volume=${r3(base * vol)},${place(at)}[f${k}]`); return `[f${k}]`;
  });
  const [mf, turn, mv] = MUSIKK[T.V.musikk], skip = turn && T.vendepunkt ? Math.max(0, turn - T.vendepunkt - 0.15) : 0;
  chains.push(`[${add(join(AUDIO, mf))}:a]${fmt},atrim=${skip.toFixed(2)}:${(skip + LENGTH).toFixed(2)},asetpts=PTS-STARTPTS,volume=${r3(MUSIC_VOLUME * mv)},apad=whole_dur=${LENGTH},afade=t=out:st=${(LENGTH - 1.1).toFixed(2)}:d=1.1[m]`);
  chains.push(`[m][key]sidechaincompress=threshold=0.04:ratio=4:attack=20:release=350[md]`);
  chains.push(`${fx.join("")}amix=inputs=${fx.length}:normalize=0,volume=${SFX_VOLUME}[fx]`, `[fx][key2]sidechaincompress=threshold=0.04:ratio=5:attack=5:release=180[fxd]`);
  if (stem) {
    chains.push(...(stem === "vo" ? ["[md]anullsink", "[fxd]anullsink", "[vo]anull[a]"] : ["[vo]anullsink", "[md][fxd]amix=inputs=2:normalize=0[a]"]));
    return execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "[a]", "-t", String(LENGTH), join(tmpdir(), `stem-${T.nr}-${stem}.wav`)], { stdio: "inherit" });
  }
  chains.push(`[vo][md][fxd]amix=inputs=3:normalize=0,loudnorm=I=-14:TP=-1.5:LRA=9,aresample=44100,atrim=0:${LENGTH}[a]`);
  execFileSync("ffmpeg", ["-y", "-loglevel", "error", ...inputs, "-filter_complex", chains.join(";"), "-map", "0:v", "-map", "[a]", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-t", String(LENGTH), "-movflags", "+faststart", join(T.out, `${T.name}.mp4`)], { stdio: "inherit" });
  // Undertekst som egen fil, til LinkedIn og YouTube.
  const ts = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23).replace(".", ",");
  writeFileSync(join(T.out, `${T.name}.srt`), T.captions.map((c, i) => `${i + 1}\n${ts(i ? c.words[0].t : 0)} --> ${ts(T.captions[i + 1] ? T.captions[i + 1].words[0].t - 0.02 : c.words.at(-1).slutt + 0.6)}\n${c.words.map((w) => w.text).join(" ")}\n`).join("\n"));
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const nrs = args.filter((a) => /^\d\d$/.test(a)), stills = flag("--stills"), bare = args.includes("--audio") || args.includes("--tider") || args.includes("--stem") || args.includes("--pakke");
  let browser, page;
  if (!bare) {
    const { chromium } = createRequire(import.meta.url)("playwright");
    browser = await chromium.launch().catch(() => chromium.launch({ channel: "chrome" }));
    page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    page.on("pageerror", (e) => { console.error(e); process.exit(1); });
  }
  for (const nr of nrs) {
    const T = await timeline(nr);
    if (args.includes("--tider")) { console.log(nr, `${T.LENGTH} s`, Object.entries(T.c).map(([k, t]) => `${k} ${t.toFixed(2)}`).join(" · ")); continue; }
    if (page) await picture(T, page, stills);
    if (!stills && !args.includes("--pakke")) sound(T);
    if (!stills && !args.includes("--stem")) writeFileSync(join(ROOT, `video-${nr}`, "pakke.md"), pakke(T, MUSIKK));
    if (!stills) console.log("ferdig:", nr, T.name, `${T.LENGTH} s`);
  }
  await browser?.close();
}
