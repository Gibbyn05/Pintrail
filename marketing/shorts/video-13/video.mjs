import { slutt, kvittering, PDF } from "../felles/scener.mjs";

export default {
  slug: "i-never-approved-that", tittel: "“I never approved that.”", musikk: "c",
  tekster: [
    "“I never|approved that.”",
    "{ok:0.35}Okay. {her}Here’s|the receipt.",
    "{navn}Your name.",
    "{tid}The date and time.",
    "{runde}The round.",
    "{enhet}Even the device|you used.",
    "{en:0.3}One PDF for|every approval.",
    "{husk}So nobody has to|remember who|said what.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Take a look at|pintrail.io~4",
  ],
  scener: (c, L) => [
    { type: "samtale", from: 0, y: 720, items: [{ t: 0, text: "I never approved that." }, { t: c.ok, me: true, text: "Okay." }], bilde: "Kunden: «I never approved that.» Svar: «Okay.»" },
    kvittering(c.her - 0.1, { kamera: [[c.her - 0.1, "kvittering:topp", 640, 0], [c.navn - 0.25, "kvittering:midt", 560, 0.4], [c.enhet - 0.2, { b: "kvittering", r: PDF.enhet }, 600, 0.45], [c.en - 0.1, "kvittering:stempel", 640, 0.6, 60]], merker: [{ t: c.navn + 0.1, r: PDF.navn, gul: true, to: c.tid, pad: 2 }, { t: c.tid + 0.1, r: PDF.tid, gul: true, to: c.runde, pad: 2 }, { t: c.runde + 0.1, r: PDF.runde, gul: true, to: c.enhet, pad: 2 }, { t: c.enhet + 0.3, r: PDF.enhet, gul: true, to: c.en, pad: 4 }], lyd: [["printer", c.her - 0.05, 1, 1.4], ["stempel", c.en + 0.5]], bilde: "PDF-kvitteringen: navn, tid, runde og enhet rammes inn etter tur, så «APPROVED»" }),
    slutt(c, c.slutt - 0.15, { fin: "See how it works" }),
  ],
  vo: "[annoyed] I never approved that. [deadpan] Okay. Here's the receipt. Your name. The date and time. The round. Even the device you used. [upbeat] One PDF, for every approval. So nobody has to remember who said what. [casual] It's called Pintrail. Take a look, at pintrail dot I O.",
  hook: ["**Hvorfor den stopper:** Den åpner midt i en konflikt, med kundens replikk.", "**Vendingen er stille:** «Okay.» Så kommer skriverlyden.", "**Uten lyd:** Kvitteringen er lesbar, og hver linje rammes inn når den nevnes.", "**Bevis på bevis:** Navn, tid, runde og enhet. Fire fakta på fire sekunder."],
  hvorfor: "Seeren ser et dokument de skulle hatt i en tidligere diskusjon. Det gjør dem nysgjerrige nok til å se nærmere.",
  cta: "«Take a look at pintrail.io» og «See how it works». Ikke «free», fordi PDF-kvitteringen ligger i Solo-planen.",
  merk: "Den engelske PDF-kvitteringen må være lagt ut på pintrail.io først. Endringen ligger ferdig i koden, men er ikke publisert.",
  kpi: ["Lagringer.", "Kvitteringen er noe man vil finne igjen neste gang det oppstår uenighet."],
  post: "“I never approved that.” What do you do next?\n\nPintrail makes one PDF for every approval: who, when, which round and which device.\npintrail.io",
};
