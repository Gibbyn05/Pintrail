import { slutt, lenke, kommentar, rett } from "../felles/scener.mjs";

export default {
  slug: "client-portal-in-20-seconds", tittel: "I built a client portal. Here’s all of it in 20 seconds.", musikk: "b",
  tekster: [
    "I built a client portal.|{sek}Here’s all of it|in 20~1 seconds",
    "{lag:0.28}Make a project.",
    "{lim}Paste in the website.",
    "{send}Send your client|the link.",
    "{klikk}They click, {skriv}and write|what to change.",
    "{fiks}You fix it,|{merk}and mark it fixed.",
    "{filer}Files and messages|live there too.",
    "{godkj}Then they approve it,|{skr}in writing.",
    "{slutt:0.32}That’s Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "skjerm", bla: true, from: 0, inn: 0, tag: [[0, "client"]], bilder: [[0, "portal"]], kamera: [[0, [0, 60, 640, 200], 620, 0, 100], [0.5, [0, 700, 640, 500], 620, 2.4]], bilde: "Kundeportalen «Hi, Kate!» ruller forbi" },
    { type: "skjerm", bla: true, from: c.lag - 0.1, tag: [[0, "you"]], bilder: [[0, "ny-0"], [c.lim + 0.25, "ny-1"], [c.lim + 0.42, "ny-2"], [c.lim + 0.59, "ny-3"], [c.lim + 0.76, "ny-4"]], kamera: [[c.lag - 0.1, "ny-4:name", 600, 0, -130], [c.lim - 0.2, "ny-4:url", 480, 0, 150]], lyd: [["typing", c.lim + 0.2, 1, 0.65]], bilde: "Nytt prosjekt: navn, så adressen til nettsiden" },
    lenke(c.send - 0.1, c.klikk - 0.2),
    kommentar("k1", { from: c.klikk - 0.05, klikk: c.klikk + 0.35, skriv: c.skriv - 0.1, ferdig: c.fiks - 0.4, lagre: c.fiks - 0.2 }),
    rett(1, { from: c.fiks - 0.02, klikk: c.merk + 0.45 }),
    { type: "skjerm", bla: true, from: c.filer - 0.1, tag: [[0, "client"]], bilder: [[0, "portal"]], kamera: [[c.filer - 0.1, "portal:files", 620, 0], [c.filer + 0.55, "portal:messages", 620, 0.6]], bilde: "Kundeportalen: filer, så meldinger" },
    { type: "skjerm", bla: true, from: c.godkj - 0.1, inn: 0, tag: [[0, "client"]], bilder: [[0, "godkjenn-1"], [c.godkj + 0.5, "godkjenn-2"], [c.skr, "godkjenn-3"]], kamera: [[c.godkj - 0.1, "godkjenn-2:btn", 460, 0, -20], [c.skr + 0.02, "godkjenn-3:banner", 460, 0.3, 40]], peker: [[c.godkj + 0.44, "godkjenn-2:box", { d: 0.4 }], [c.skr - 0.06, "godkjenn-2:btn", { d: 0.35 }]], lyd: [["stempel", c.skr]], bilde: "Kunden krysser av og godkjenner, «Approved» kommer opp" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[casual] I built a client portal. Here's all of it in twenty seconds. [upbeat] Make a project. Paste in the website. Send your client the link. They click, and write what to change. You fix it, and mark it fixed. Files and messages live there too. Then they approve it, in writing. [casual] That's Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** Et stort ord («client portal») og en kort frist. Seeren får hele produktet uten å måtte lete.", "**Tempo:** Åtte ekte skjermer, omtrent to sekunder hver.", "**Uten lyd:** Undertekstene er en steg-for-steg-liste.", "**Passer på LinkedIn:** Byråeiere ser omfanget, ikke bare kommentarene."],
  hvorfor: "Den som ser hele, har sett hele produktet. Da er det bare å prøve igjen.",
  tag: "#buildinpublic",
  kpi: ["Registreringer via lenken i profilen.", "Dette er videoen med mest produkt. Den bør gi flest registreringer per visning."],
  post: "All of Pintrail in 20 seconds. What's missing?\n\nProject, link, comments, files, messages, approval.\nFree on one project: pintrail.io",
};
