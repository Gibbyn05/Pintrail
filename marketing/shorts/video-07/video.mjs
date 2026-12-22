import { slutt } from "../felles/scener.mjs";

export default {
  slug: "one-more-tiny-thing", tittel: "POV: “Just one more tiny thing” (for the fifth time)", musikk: "a", omslag: (c) => c.femte + 0.4,
  tekster: [
    "POV: “Just one more|tiny thing.”",
    "{femte}For the fifth time.",
    "{hver:0.3}Each one is tiny.",
    "{alle}All five are not.",
    "{samle:0.42}So put them|in one place.",
    "{runde}Every comment|belongs to a round.",
    "{ser}And now you can see|the tiny things add up.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "chat", from: 0, suck: true, items: [["text", "Text message", "One tiny thing: bigger logo", 0], ["mail", "Email", "Just one more: say 6:30 am", 0.55], ["text", "Text message", "Tiny thing: say “Order cakes”", 1.05], ["text", "Text message", "Last one: darker green", 1.5], ["mail", "Email", "One more tiny thing: warmer color", c.femte]].map(([kind, from, body, t]) => ({ kind, from, body, t })), focus: [[c.hver, 4], [c.alle - 0.05, -1]], bilde: "Fem meldinger hoper seg opp, alle «one tiny thing». Så suges de inn i ett punkt" },
    { type: "skjerm", bla: true, from: c.samle - 0.1, tag: [[0, "you"]], bilder: [[0, "liste-r2"]], kamera: [[c.samle - 0.1, "liste-r2:rad1", 600, 0], [c.samle + 0.75, "liste-r2:rad3", 600, 0.9], [c.runde + 0.1, "liste-r2:rad4", 480, 0.5, -60]], merker: [{ t: c.runde + 0.55, r: "liste-r2:runde4", gul: true, pad: 5 }], bilde: "Listen med de samme fem ønskene, så merket «Round 2»" },
    { type: "skjerm", bla: true, from: c.ser - 0.1, inn: 0, tag: [[0, "you"]], bilder: [[0, "prosjekt-r2-5"]], kamera: [[c.ser - 0.1, "prosjekt-r2-5:card", 620, 0, 80], [c.ser + 0.5, "prosjekt-r2-5:r1", 420, 0.6, -20]], merker: [{ t: c.ser + 1.1, r: [32, 1190, 190, 22], gul: true, pad: 2 }], bilde: "Prosjektet: «5 comments in this round»" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[deadpan] POV: just one more tiny thing. For the fifth time. [sighs] Each one is tiny. All five are not. [upbeat] So put them in one place. Every comment belongs to a round. And now you can see the tiny things add up. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** Setningen er en fast frase hos kunder, og «for the fifth time» er vitsen.", "**Rytme:** Fem pling på drøyt to sekunder, i samme takt som irritasjonen.", "**Uten lyd:** De fem meldingene kan leses, og de samme fem dukker opp i listen etterpå.", "**Poenget i én linje:** «Each one is tiny. All five are not.»"],
  hvorfor: "Seeren ser de samme fem meldingene bli til én liste med et tall på. Det er før og etter i samme bilde.",
  kpi: ["Kommentarer.", "Hooken er en replikk folk vil svare på med sin egen. Kommentarene gir også nye hooks."],
  post: "What's the last “tiny thing” a client asked for?\n\nFive tiny things are a round. Put them in one place and count them.\nFree on one project: pintrail.io",
};
