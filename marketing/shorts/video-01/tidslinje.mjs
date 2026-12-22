// Video 1: «POV: Your client sends feedback like this».
// Én felles tidslinje for bilde, undertekst og lyd. Endre tidene her, så følger alt med.

export const FPS = 30;
export const LENGTH = 19; // sekunder

// Voiceoveren er ett opptak (audio/vo-take1.mp3). Pausene strammes inn ved å klippe opptaket i biter:
// [start i opptaket, slutt i opptaket, pause etterpå i videoen].
export const VO_FILE = "vo-take1.mp3";
export const VO_START = 0.1;
export const VO_CUTS = [
  [0.09, 0.92, 0.1],    // POV:
  [1.25, 3.34, 0.1],    // your client sends feedback like this.
  [3.58, 4.03, 0.05],   // (sukk)
  [4.12, 5.04, 0.08],   // Which blue?
  [5.19, 5.95, 0.12],   // Which page?
  [6.23, 6.96, 0.36],   // No idea.
  [7.24, 8.95, 0.2],    // So send them one link instead.
  [9.19, 11.43, 0.16],  // They click on the page, and type what to change.
  [11.62, 12.42, 0.26], // No login.
  [12.63, 14.99, 0.55], // And every comment lands right where they clicked.
  [15.29, 16.22, 0.16], // It's called Pintrail.
  [16.48, 17.13, 0.08], // Try it free,
  [17.29, 18.22, 0],    // on one project.
];

// Hvor bitene havner i videoen.
let at = VO_START;
export const VO_PLACED = VO_CUTS.map(([from, to, gap]) => {
  const p = { from, to, at };
  at += to - from + gap;
  return p;
});
// Tid i opptaket → tid i videoen.
export const map = (t) => {
  const p = VO_PLACED.find((s) => t <= s.to + 0.03) ?? VO_PLACED.at(-1);
  return +(p.at + Math.max(0, t - p.from)).toFixed(3);
};

// Ordtider fra ElevenLabs (tid i opptaket). Hver gruppe er ett undertekstbilde.
const W = (text, t) => ({ text, t: map(t) });
export const CAPTIONS = [
  // Hooken står ferdig i første bilde, så den kan leses før stemmen begynner.
  { hook: true, words: [W("POV:", 0.12), W("Your", 1.28), W("client", 1.44), { ...W("sends", 1.8), br: true }, W("feedback", 2.08), W("like", 2.6), W("this", 2.8)] },
  { words: [W("Which", 4.28), W("blue?", 4.48)] },
  { words: [W("Which", 5.28), W("page?", 5.44)] },
  { words: [W("No", 6.32), W("idea.", 6.48)] },
  { words: [W("So", 7.27), W("send", 7.52), W("them", 7.8), { ...W("one", 8.0), br: true }, W("link", 8.16), W("instead.", 8.4)] },
  { words: [W("They", 9.24), W("click", 9.44), { ...W("on", 9.56), br: true }, W("the", 9.68), W("page", 9.92)] },
  { words: [W("and", 10.32), W("type", 10.52), { ...W("what", 10.68), br: true }, W("to", 10.8), W("change.", 10.96)] },
  { words: [W("No", 11.76), W("login.", 11.92)] },
  { words: [W("And", 12.7), W("every", 12.96), W("comment", 13.4)] },
  { words: [W("lands", 13.68), W("right", 14.08), { ...W("where", 14.32), br: true }, W("they", 14.48), W("clicked.", 14.72)] },
  { words: [W("It’s", 15.35), W("called", 15.52), W("Pintrail.", 15.68)] },
  { words: [W("Try", 16.56), W("it", 16.72), { ...W("free", 16.92), br: true }, W("on", 17.36), W("one", 17.6), W("project.", 17.92)] },
];

// Kunden sender: [tid, type, avsenderlinje, tekst]. Fiktive meldinger, ingen ekte kunder.
export const MESSAGES = [
  [0.0, "text", "Text message", "the logo looks weird on my phone"],
  [0.0, "mail", "Email", "Re: Re: Re: FINAL changes (v3)"],
  [0.4, "call", "Voicemail", "2 min 47 sec"],
  [0.95, "mail", "Email", "see my notes in the Word doc"],
  [1.4, "text", "Text message", "did you get my photos?"],
  [1.8, "text", "Text message", "can the blue be a bit more blue?"],
  [2.12, "text", "Text message", "not that page, the other one"],
  [2.4, "text", "Text message", "just one more tiny thing"],
];

export const T = {
  blue: map(4.28), page: map(5.28), idea: map(6.32),
  collapse: map(7.24) - 0.28,       // alt suges inn i lenken
  linkClick: map(9.19) - 0.2,       // klikk på lenken
  site: map(9.19) - 0.08,           // kundens side av demoen
  pageClick: map(9.68),             // klikk på overskriften
  typeStart: map(9.95), typeEnd: map(11.62) + 0.1,
  save: map(12.1),                  // «Save comment»
  pinned: map(12.66),               // kommentaren sitter på siden
  yourSide: map(13.5),              // over på designerens side
  openPin: map(13.9),
  fixed: map(14.6),                // «Mark as fixed»
  end: map(15.29) - 0.22,           // sluttkort
  url: map(16.48) - 0.1,
};

// Lydeffekter: [fil, tid, volum, evt. lengde]. Filer uten «sfx-» ligger i demo-video/audio/sfx.
export const SFX = [
  ...MESSAGES.map(([t, kind], i) => [kind === "call" || i === 0 ? "sfx-buzz.mp3" : "sfx-ping.mp3", t, kind === "call" || i === 0 ? 0.34 : 1.25]),
  ["../../../demo-video/audio/sfx/whoosh.mp3", T.collapse - 0.12, 0.75],
  ["../../../demo-video/audio/sfx/pop.mp3", T.collapse + 0.36, 0.55],
  ["../../../demo-video/audio/sfx/click.mp3", T.linkClick, 0.7],
  ["../../../demo-video/audio/sfx/click.mp3", T.pageClick, 0.7],
  ["../../../demo-video/audio/sfx/typing.mp3", T.typeStart, 0.35, T.typeEnd - T.typeStart],
  ["../../../demo-video/audio/sfx/click.mp3", T.save, 0.7],
  ["../../../demo-video/audio/sfx/pop.mp3", T.pinned, 0.7],
  ["../../../demo-video/audio/sfx/whoosh.mp3", T.yourSide - 0.3, 0.4],
  ["../../../demo-video/audio/sfx/click.mp3", T.fixed, 0.7],
  ["../../../demo-video/audio/sfx/success.mp3", T.end + 0.1, 0.5],
];

// Musikken skifter stemning når alt samles i lenken.
export const MUSIC = { file: "musikk.mp3", volume: 0.17, turn: 8.4 };

// Miksen. Stemmen skal ligge tydelig over alt annet.
export const VO_VOLUME = 1.25;
export const SFX_VOLUME = 0.55;
