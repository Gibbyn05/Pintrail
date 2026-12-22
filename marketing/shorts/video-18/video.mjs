import { slutt, kvittering } from "../felles/scener.mjs";

export default {
  slug: "looks-good-to-approved", tittel: "From “looks good” to approved in writing", musikk: "c",
  tekster: [
    "From “looks good”|to approved|in writing",
    "{fint:0.28}“Looks good” is nice.",
    "{hvem}But approved by who?",
    "{naar}And when?",
    "{boks:0.4}Your client|checks the box,",
    "{trykk}and presses approve.",
    "{navn}The name, {tid}the time|{runde}and the round",
    "{lagres}get saved.",
    "{kvit}And you get|a receipt.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Take a look at|pintrail.io~4",
  ],
  scener: (c, L) => [
    { type: "samtale", from: 0, y: 640, items: [{ t: 0, text: "Looks good!" }, { t: c.hvem, me: true, text: "Approved by who?" }, { t: c.naar, me: true, text: "And when?" }], bilde: "Kunden: «Looks good!» Svar: «Approved by who?», «And when?»" },
    { type: "skjerm", bla: true, from: c.boks - 0.15, tag: [[0, "client"]], bilder: [[0, "godkjenn-1"], [c.boks + 0.72, "godkjenn-2"], [c.trykk + 0.55, "godkjenn-3"]], kamera: [[c.boks - 0.15, "godkjenn-2:section", 640, 0], [c.boks + 0.1, "godkjenn-2:btn", 460, 0.5, -20], [c.trykk + 0.58, "godkjenn-3:banner", 460, 0.35, 40]], peker: [[c.boks + 0.66, "godkjenn-2:box"], [c.trykk + 0.49, "godkjenn-2:btn", { d: 0.4 }]], lyd: [["stempel", c.trykk + 0.55]], bilde: "Kundens side: krysser av, trykker «Approve the whole website», «Approved» kommer opp" },
    { type: "kort", bla: true, from: c.navn - 0.05, y: 680, items: [{ title: "Kate Miller", sub: "Name", t: c.navn }, { title: "Dec 22, 2:04 PM", sub: "Time", t: c.tid }, { title: "Round 2", sub: "Round", t: c.runde }], bilde: "Tre kort: navn, tidspunkt og runde" },
    kvittering(c.kvit - 0.12, { kamera: [[c.kvit - 0.12, "kvittering:topp", 640, 0], [c.kvit + 0.5, "kvittering:midt", 640, 0.9]], lyd: [["printer", c.kvit - 0.05, 1, 1.4]] }),
    slutt(c, c.slutt - 0.1, { fin: "See how it works" }),
  ],
  vo: "[matter-of-fact] From looks good, to approved in writing. Looks good is nice. [deadpan] But approved by who? And when? [upbeat] Your client checks the box, and presses approve. The name, the time and the round get saved. And you get a receipt. [casual] It's called Pintrail. Take a look, at pintrail dot I O.",
  hook: ["**Hvorfor den stopper:** «Fra–til» lover en endring, og «looks good» er noe alle har fått på melding.", "**To spørsmål** gjør det trygge svaret utrygt: hvem, og når?", "**Uten lyd:** Melding, avkryssing, stempel, kvittering.", "**Skiller seg fra video 5 og 13:** De handler om krangelen. Denne viser det som skjer når alt går bra."],
  hvorfor: "Løftet er lite og tydelig: samme «looks good», bare skriftlig.",
  cta: "«Take a look at pintrail.io» og «See how it works». Ikke «free», fordi PDF-kvitteringen ligger i Solo-planen.",
  merk: "Den engelske PDF-kvitteringen må være lagt ut på pintrail.io først. Endringen ligger ferdig i koden, men er ikke publisert.",
  kpi: ["Klikk på profilen.", "Seeren skal ville se kvitteringen selv."],
  post: "Where do your approvals live? Email, text, or nowhere?\n\nOne box, one button, one receipt.\npintrail.io",
};
