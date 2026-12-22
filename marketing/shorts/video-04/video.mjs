import { slutt } from "../felles/scener.mjs";

export default {
  slug: "stop-working-for-free", tittel: "Web designers, stop working for free", musikk: "c", omslag: () => 1.4,
  tekster: [
    "Web designers, stop|working for free",
    "{r1:0.28}Round one was|in the price.",
    "{r2}Round two was|in the price.",
    "{r3}Round three?",
    "{nei}Nobody was counting.",
    "{tell:0.4}So count the rounds.",
    "{sett}Set how many|are included.",
    "{neste}The next one gets|marked as extra work.",
    "{fakt}So you can bill it.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "kort", from: 0, items: [{ title: "Round 3", sub: "$0", tone: "mork", t: 0 }, { title: "Round 4", sub: "$0", tone: "mork", t: 0.55 }, { title: "Round 5", sub: "$0", tone: "mork", t: 1.0 }], bilde: "Tre kort: Round 3, 4 og 5, alle «$0»" },
    { type: "kort", from: c.r1 - 0.1, items: [{ title: "Round 1", sub: "In the price", t: c.r1 - 0.1 }, { title: "Round 2", sub: "In the price", t: c.r2 }, { title: "Round 3", sub: "?", tone: "extra", t: c.r3 }, { title: "Round 4", sub: "?", tone: "extra", t: c.nei }], bilde: "Rundene kommer på rad. 1 og 2 er «In the price», 3 og 4 er «?»" },
    { type: "skjerm", bla: true, from: c.tell - 0.15, bilder: [[0, "ny-4"]], kamera: [[c.tell - 0.15, "ny-4:rounds", 620, 0], [c.sett - 0.2, "ny-4:rounds", 460, 0.6]], merker: [{ t: c.sett + 0.45, r: "ny-4:rounds", gul: true }], bilde: "Nytt prosjekt: kamera inn på «Agreed revision rounds», 2" },
    { type: "skjerm", bla: true, from: c.neste - 0.1, inn: 0, bilder: [[0, "prosjekt-r3"]], kamera: [[c.neste - 0.1, "prosjekt-r3:card", 620, 0, 100], [c.neste + 0.9, "prosjekt-r3:r2", 440, 0.5]], merker: [{ t: c.neste + 1.0, r: "prosjekt-r3:r3", gul: true, pad: 6 }], lyd: [["kasse", c.fakt + 0.25]], bilde: "Prosjektet: Round 3 er merket «Extra»" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[firm] Web designers, stop working for free. Round one was in the price. Round two was in the price. Round three? [deadpan] Nobody was counting. [upbeat] So count the rounds. Set how many are included. The next one gets marked as extra work. So you can bill it. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** Direkte tiltale og en ordre. De som jobber gratis i runde 3, føler seg truffet.", "**Tall i første bilde:** «$0» tre ganger viser tapet uten forklaring.", "**Uten lyd:** Kortene leser seg selv.", "**Trygt løfte:** Pintrail merker runden. Videoen sier ikke at den sender faktura."],
  hvorfor: "Smerten er penger, og løsningen er én innstilling i prosjektet. Det er lett å prøve på neste kunde.",
  tag: "#freelancetips",
  kpi: ["Lagringer.", "Dette er et råd man vil huske til neste tilbud. Lagringer viser at budskapet er nyttig, ikke bare gjenkjennelig."],
  post: "How many revision rounds are in your price?\n\nSet the number before you start. When round three begins, it's marked as extra work, so you can bill it.\nFree on one project: pintrail.io",
};
