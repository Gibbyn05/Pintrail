import { slutt } from "../felles/scener.mjs";

export default {
  slug: "approved-now-changes", tittel: "Your client approved the website. Now they want changes.", musikk: "c",
  tekster: [
    "Your client approved|the website.",
    "{naa}Now they want changes.",
    "{fint}“I said it looked fine.",
    "{aldri}I never said approved.”",
    "{skriftlig:0.4}So get it in writing.",
    "{boks}They check one box",
    "{trykk}and press approve.",
    "{navn}You get the name,",
    "{tid}the time,",
    "{runde}and the round.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "samtale", from: 0, y: 600, items: [{ t: 0, text: "Looks fine to me!" }, { t: c.naa, text: "Hi! We have a few more changes" }, { t: c.fint, me: true, text: "But you approved it?" }, { t: c.aldri, text: "I never said approved" }], bilde: "Samtale: «Looks fine to me!», så «a few more changes», så «I never said approved»" },
    { type: "skjerm", bla: true, from: c.skriftlig - 0.15, tag: [[0, "client"]], bilder: [[0, "godkjenn-1"], [c.boks + 0.62, "godkjenn-2"], [c.trykk + 0.42, "godkjenn-3"]], kamera: [[c.skriftlig - 0.15, "godkjenn-2:section", 640, 0], [c.boks - 0.1, "godkjenn-2:btn", 460, 0.5, -20], [c.trykk + 0.45, "godkjenn-3:banner", 460, 0.35, 40]], peker: [[c.boks + 0.56, "godkjenn-2:box"], [c.trykk + 0.36, "godkjenn-2:btn", { d: 0.35 }]], lyd: [["stempel", c.trykk + 0.42]], bilde: "Kundens side: krysser av «I confirm the website is approved», trykker «Approve the whole website», «Approved» kommer opp" },
    { type: "kort", bla: true, from: c.navn - 0.05, y: 680, items: [{ title: "Kate Miller", sub: "Name", t: c.navn }, { title: "Dec 22, 2:04 PM", sub: "Time", t: c.tid }, { title: "Round 2", sub: "Round", t: c.runde }], bilde: "Tre kort: navn, tidspunkt og runde" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[matter-of-fact] Your client approved the website. [deadpan] Now they want changes. I said it looked fine. I never said approved. [sighs] [upbeat] So get it in writing. They check one box, and press approve. You get the name, the time, and the round. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** To korte setninger som motsier hverandre. Seeren vet hva som kommer, og blir for å se det.", "**Kundens replikk:** «I never said approved» er vendingen alle har hørt i en eller annen form.", "**Uten lyd:** Meldingene er hele krangelen.", "**Stempellyden** kommer akkurat når «Approved» vises."],
  hvorfor: "Etter krangelen er én avkryssing en lett løsning å si ja til.",
  kpi: ["Andel som ser hele videoen.", "Uke 1 handler om å bevise at hooken holder. Sammenlign med video 1, ikke med et bransjetall."],
  post: "Has a client ever “un-approved” a website?\n\nGet it in writing: one box, one button. You see who approved, when, and in which round.\nFree on one project: pintrail.io",
};
