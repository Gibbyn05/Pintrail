import { slutt } from "../felles/scener.mjs";

export default {
  slug: "unlimited-revisions", tittel: "How I handle clients who ask for unlimited revisions", musikk: "c",
  tekster: [
    "How I handle clients|who ask for|unlimited revisions",
    "{tall:0.3}Agree on a number|before you start.",
    "{si}Say, two rounds.",
    "{inn}Then put that number|in the project.",
    "{lander}Every comment|lands in a round.",
    "{tre}And when round three|starts, {sier}it says|“extra work.”",
    "{ingen:0.3}No argument.|Just a number.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "samtale", from: 0, y: 640, items: [{ t: 0, text: "Can we get unlimited revisions?" }, { t: c.tall, me: true, text: "Let’s agree on a number first" }, { t: c.si, me: true, text: "Two rounds?" }], bilde: "Samtale: «Can we get unlimited revisions?» Svar: «Let’s agree on a number first», «Two rounds?»" },
    { type: "skjerm", bla: true, from: c.inn - 0.15, bilder: [[0, "ny-4"]], kamera: [[c.inn - 0.15, "ny-4:rounds", 620, 0], [c.inn + 0.5, "ny-4:rounds", 460, 0.6]], merker: [{ t: c.inn + 1.0, r: "ny-4:rounds", gul: true }], bilde: "Nytt prosjekt: «Agreed revision rounds» står på 2" },
    { type: "skjerm", bla: true, from: c.lander - 0.1, inn: 0, bilder: [[0, "liste-r1"]], kamera: [[c.lander - 0.1, "liste-r1:rad1", 560, 0], [c.lander + 0.5, "liste-r1:rad2", 560, 0.7]], merker: [{ t: c.lander + 0.25, r: "liste-r1:runde1", gul: true, pad: 5 }, { t: c.lander + 1.0, r: "liste-r1:runde2", gul: true, pad: 5 }], bilde: "Kommentarlisten: hver kommentar har merket «Round 1»" },
    { type: "skjerm", bla: true, from: c.tre - 0.1, inn: 0, bilder: [[0, "prosjekt-r2-5"], [c.sier - 0.1, "prosjekt-r3"]], kamera: [[c.tre - 0.1, "prosjekt-r2-5:card", 620, 0, 80], [c.sier - 0.1, "prosjekt-r3:card", 620, 0, 100], [c.ingen - 0.2, "prosjekt-r3:r2", 440, 0.5]], peker: [[c.sier - 0.18, "prosjekt-r2-5:start"], [c.sier + 0.8, "prosjekt-r3:start:3:1.6", { klikk: false }]], merker: [{ t: c.sier + 0.3, r: "prosjekt-r3:badge", gul: true, pad: 6 }], bilde: "Prosjektet: «Start round 3», og runden får merket «Extra work»" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[matter-of-fact] How I handle clients who ask for unlimited revisions. Agree on a number before you start. Say, two rounds. Then put that number in the project. Every comment lands in a round. And when round three starts, it says extra work. [casual] No argument. Just a number. It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** «How I handle …» lover en konkret metode, ikke en mening.", "**Målgruppen velger seg selv:** «Unlimited revisions» er et uttrykk bare byråer og frilansere bryr seg om.", "**Uten lyd:** Spørsmålet og svaret står som meldinger.", "**Tre steg:** avtal et tall, legg det inn, la rundene telle. Lett å gjenta for andre."],
  hvorfor: "Metoden virker også uten Pintrail. Det gjør rådet troverdig, og verktøyet blir den enkle måten å følge det på.",
  tag: "#freelancetips",
  kpi: ["Lagringer.", "Uke 2 lærer bort en metode. Det folk lagrer, har de tenkt å bruke."],
  post: "How many rounds do you include?\n\n1. Agree on a number before you start.\n2. Put it in the project.\n3. Round three says “extra work” by itself.\nFree on one project: pintrail.io",
};
