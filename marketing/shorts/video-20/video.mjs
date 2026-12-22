import { slutt, rett } from "../felles/scener.mjs";

export default {
  slug: "pov-the-good-version", tittel: "POV: Your client sends feedback like this (the good version)", musikk: "b",
  tekster: [
    "POV: Your client sends|feedback like this.",
    "{en:0.3}One link. {liste}One list.",
    "{a:0.28}Change the headline. {ad}Done.",
    "{b}Swap this photo. {bd}Done.",
    "{d}Make this button|bigger. {dd}Done.",
    "{alt}That’s all of it.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "skjerm", bla: true, from: 0, inn: 0, bilder: [[0, "eier-side"]], kamera: [[0, [0, 0, 900, 780], 900, 0], [c.en - 0.1, [0, 90, 345, 420], 520, 0.7]], merker: [{ t: c.liste + 0.05, r: [6, 158, 326, 340], gul: true, pad: 0 }], tag: [[0, "you"]], bilde: "Nettsiden med tre nåler og tre ryddige kommentarer. Kamera går inn på listen" },
    rett(1, { from: c.a - 0.1, klikk: c.ad - 0.05 }),
    rett(2, { from: c.b - 0.1, klikk: c.bd - 0.05, inn: 0 }),
    rett(3, { from: c.d - 0.1, klikk: c.dd - 0.05, inn: 0 }),
    { type: "skjerm", bla: true, from: c.alt - 0.15, inn: 0, tag: [[0, "you"]], bilder: [[0, "rett3-ferdig"]], kamera: [[c.alt - 0.15, [0, 0, 345, 400], 470, 0]], merker: [{ t: c.alt + 0.25, r: [8, 104, 152, 38], gul: true, pad: 0 }], bilde: "Listen er tom: «0 active, 3 fixed»" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[relaxed] POV: your client sends feedback like this. One link. One list. Change the headline. Done. Swap this photo. Done. Make this button bigger. Done. [satisfied sigh] That's all of it. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** Samme setning som i video 1, men bildet er rolig. De som så video 1, får en avslutning.", "**Tilfredsstillelse:** «Done» tre ganger, med et klikk hver gang.", "**Uten lyd:** Tre kommentarer blir til «0 active, 3 fixed».", "**Kan settes sammen med video 1** som før og etter."],
  hvorfor: "Hele serien ender med følelsen produktet selger: ferdig liste.",
  kpi: ["Registreringer via lenken i profilen.", "Siste video i planen. Sammenlign antall registreringer i uke 4 med uke 1."],
  post: "Clients who send feedback like this: do they exist?\n\nOne link. One list. Done.\nFree on one project: pintrail.io",
};
