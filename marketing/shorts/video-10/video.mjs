import { slutt } from "../felles/scener.mjs";

export default {
  slug: "this-is-round-five", tittel: "You agreed on 2 revision rounds. This is round 5.", musikk: "c", omslag: (c) => c.tall5 + 0.5,
  tekster: [
    "You agreed on|2~1 revision rounds.",
    "{fem}This is round {tall5}5.~1",
    "{ingen}And nobody|wrote it down.",
    "{la:0.42}So let Pintrail|keep count.",
    "{i1}Included. {i2}Included.",
    "{e1}Extra. {e2}Extra. {e3}Extra.",
    "{vet:0.3}Now you both know|what to talk about",
    "{regning}when the bill comes.",
    "{url:0.35}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "tall", from: 0, fra: 2, til: 5, t0: c.fem - 0.15, t1: c.tall5 + 0.05, tekst: "revision rounds", bilde: "Et stort tall teller fra 2 til 5" },
    { type: "skjerm", bla: true, from: c.la - 0.15, tag: [[0, "you"]], bilder: [[0, "prosjekt-r5"]], kamera: [[c.la - 0.15, "prosjekt-r5:card", 620, 0, 100]], bilde: "Prosjektet i Pintrail: «Revision round 5 of 2 agreed»" },
    { type: "kort", bla: true, from: c.i1 - 0.05, y: 590, gap: 26, items: [["Included", "", c.i1], ["Included", "", c.i2], ["Extra", "extra", c.e1], ["Extra", "extra", c.e2], ["Extra", "extra", c.e3]].map(([sub, tone, t], i) => ({ title: `Round ${i + 1}`, sub, tone, t, lyd: i === 4 ? "kasse" : "pop" })), bilde: "Fem kort kommer i takt med stemmen: to «Included», tre «Extra»" },
    { type: "skjerm", bla: true, from: c.vet - 0.1, tag: [[0, "you"]], bilder: [[0, "prosjekt-r5"]], kamera: [[c.vet - 0.1, "prosjekt-r5:card", 620, 0, 100], [c.vet + 0.6, [250, 1200, 380, 230], 470, 0.6]], merker: [{ t: c.vet + 1.1, r: [261, 1310, 328, 50], gul: true, pad: 5 }], bilde: "De tre ekstrarundene rammes inn" },
    slutt(c, c.url - 0.2, { url: c.url + 0.1 }),
  ],
  vo: "[deadpan] You agreed on two revision rounds. This is round five. [sighs] And nobody wrote it down. [upbeat] So let Pintrail keep count. Included. Included. Extra. Extra. Extra. Now you both know what to talk about when the bill comes. [casual] Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** To tall som ikke går opp. Hjernen vil ha forklaringen.", "**Bevegelse:** Tallet teller fra 2 til 5 mens stemmen sier det.", "**Uten lyd:** «2» blir «5». Så fem kort med «Included» og «Extra».", "**Rytme:** Included, included, extra, extra, extra. Kassaapparatet kommer på den siste."],
  hvorfor: "Den sier ikke at kunden må betale, bare at begge vet hva som er avtalt. Det er lett å stå inne for.",
  tag: "#freelancetips",
  kpi: ["Delinger.", "Regnestykket er lett å sende videre til en medgründer eller et byrå."],
  post: "What round are you on right now? Be honest.\n\nRounds past the number you agreed on are marked as extra.\nFree on one project: pintrail.io",
};
