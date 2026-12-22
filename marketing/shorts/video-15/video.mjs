import { slutt } from "../felles/scener.mjs";

export default {
  slug: "log-extra-work", tittel: "If you don’t log extra work, you can’t bill it", musikk: "c",
  tekster: [
    "If you don’t log|extra work, you|can’t bill it",
    "{mars:0.3}“That thing we changed|in March”",
    "{ikke}is not an invoice line.",
    "{la:0.4}So let the rounds|do the logging.",
    "{faar}Every comment|gets a round.",
    "{forbi}Past the number you|agreed on, {merk}it’s tagged|as extra.",
    "{tid}When it’s time|to invoice,",
    "{klar}the list is|already there.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "kort", from: 0, y: 640, items: [{ title: "Website design", sub: "Agreed", t: 0 }, { title: "Extra work", sub: "$ ???", tone: "extra", t: 0.35 }, { title: "That thing in March", sub: "?", tone: "extra", t: c.mars + 0.1, strike: c.ikke + 0.5 }], bilde: "Fakturalinjer: «Website design», «Extra work $ ???», og «That thing in March», som strykes ut" },
    { type: "skjerm", bla: true, from: c.la - 0.15, tag: [[0, "you"]], bilder: [[0, "prosjekt-r3-2"]], kamera: [[c.la - 0.15, "prosjekt-r3-2:card", 620, 0, 100]], bilde: "Prosjektet med runde 1, 2 og 3" },
    { type: "skjerm", bla: true, from: c.faar - 0.1, inn: 0, tag: [[0, "you"]], bilder: [[0, "liste-alle"]], kamera: [[c.faar - 0.1, "liste-alle:rad1", 560, 0], [c.forbi + 0.3, "liste-alle:rad2", 560, 0.7]], merker: [{ t: c.faar + 0.5, r: "liste-alle:runde1", gul: true, pad: 5 }, { t: c.merk + 0.15, r: "liste-alle:runde2", gul: true, pad: 5 }], bilde: "Listen: «Round 1» på én kommentar, «Round 3 · extra» på den neste" },
    { type: "skjerm", bla: true, from: c.tid - 0.1, inn: 0, tag: [[0, "you"]], bilder: [[0, "liste-r3"]], kamera: [[c.tid - 0.1, [18, 200, 604, 200], 640, 0], [c.tid + 0.4, "liste-r3:rad1", 620, 0.8, 60]], lyd: [["kasse", c.klar + 0.5]], bilde: "Listen filtrert på runde 3: bare ekstraarbeidet" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[firm] If you don't log extra work, you can't bill it. [deadpan] That thing we changed in March, is not an invoice line. [upbeat] So let the rounds do the logging. Every comment gets a round. Past the number you agreed on, it's tagged as extra. When it's time to invoice, the list is already there. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** En regel som er ubehagelig sann. Den er kort nok til å bli sitert.", "**Vitsen:** «That thing we changed in March» er en linje mange har prøvd å fakturere.", "**Uten lyd:** «$ ???» forklarer problemet.", "**Trygt løfte:** Listen er klar. Videoen sier ikke at Pintrail setter prisen eller sender fakturaen."],
  hvorfor: "Oppfordringen kommer rett etter at seeren har sett grunnlaget for en faktura de ellers ville tapt.",
  tag: "#freelancetips",
  kpi: ["Lagringer.", "En huskeregel om penger skal lagres. Sammenlign med video 4 og 12, som har samme mål."],
  post: "What extra work did you forget to bill this year?\n\nEvery comment gets a round. Past the number you agreed on, it's tagged as extra.\nFree on one project: pintrail.io",
};
