import { slutt } from "../felles/scener.mjs";

export default {
  slug: "client-wants-round-three", tittel: "The client wants round three. Here’s what I do.", musikk: "c",
  tekster: [
    "The client wants|round three.",
    "{hva}Here’s what I do.",
    "{trykk:0.3}I press one button.",
    "{sier}Pintrail tells me|it’s past the two rounds|we agreed on.",
    "{merk}And marks it|as extra work.",
    "{ny}Every new comment|lands in that round.",
    "{vet}So I know exactly|what to bill for.",
    "{url:0.35}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "samtale", from: 0, y: 700, items: [{ t: 0, text: "Can we do one more round?" }, { t: c.hva, me: true, text: "Sure!" }], bilde: "Kunden: «Can we do one more round?» Svar: «Sure!»" },
    { type: "skjerm", bla: true, from: c.trykk - 0.15, tag: [[0, "you"]], bilder: [[0, "prosjekt-r2-5"]], kamera: [[c.trykk - 0.15, "prosjekt-r2-5:card", 620, 0, 80], [c.trykk + 0.2, "prosjekt-r2-5:start", 440, 0.5, -30]], peker: [[c.trykk + 0.75, "prosjekt-r2-5:start"]], bilde: "Prosjektet står på runde 2 av 2, klikk på «Start round 3»" },
    { type: "dialog", bla: true, from: c.sier - 0.05, fra: "pintrail.io says", tekst: "Round 3 is beyond the 2 agreed rounds and will be marked as extra work. Start it?", ok: c.merk - 0.25, bilde: "Spørsmålet appen stiller, med samme ordlyd: «Round 3 is beyond the 2 agreed rounds …». Klikk på OK" },
    { type: "skjerm", bla: true, from: c.merk - 0.1, tag: [[0, "you"]], bilder: [[0, "prosjekt-r3"]], kamera: [[c.merk - 0.1, "prosjekt-r3:card", 620, 0, 100]], merker: [{ t: c.merk + 0.45, r: "prosjekt-r3:badge", gul: true, pad: 6 }], lyd: [["kasse", c.merk + 0.5]], bilde: "Runde 3 er startet og har merket «Extra work»" },
    { type: "skjerm", bla: true, from: c.ny - 0.1, inn: 0, tag: [[0, "you"]], bilder: [[0, "liste-r3"]], kamera: [[c.ny - 0.1, "liste-r3:rad1", 560, 0], [c.vet - 0.1, "liste-r3:rad2", 620, 0.8, -90]], merker: [{ t: c.ny + 0.6, r: "liste-r3:runde1", gul: true, pad: 5 }, { t: c.vet + 0.5, r: "liste-r3:runde2", gul: true, pad: 5 }], bilde: "Listen for runde 3: hver kommentar har merket «Round 3 · extra»" },
    slutt(c, c.url - 0.2, { url: c.url + 0.1 }),
  ],
  vo: "[matter-of-fact] The client wants round three. Here's what I do. I press one button. Pintrail tells me it's past the two rounds we agreed on. And marks it as extra work. Every new comment lands in that round. So I know exactly what to bill for. [casual] Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** En konkret situasjon og et løfte om å vise fremgangsmåten.", "**Overraskelsen:** Svaret til kunden er «Sure!», ikke et nei.", "**Uten lyd:** Meldingen, knappen og merket «Extra work» er hele historien.", "**Ekte skjerm:** Teksten i spørsmålet er ordrett den appen viser."],
  hvorfor: "Seeren ser ett klikk løse en samtale de gruer seg til.",
  tag: "#freelancetips",
  kpi: ["Lagringer.", "Dette er en oppskrift. Lagringer er det nærmeste målet på at den blir brukt."],
  post: "What do you say when a client asks for round three?\n\nI say sure, and press one button. The round is marked as extra work, so I know what to bill for.\nFree on one project: pintrail.io",
};
