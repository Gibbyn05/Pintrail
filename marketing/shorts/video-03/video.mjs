import { slutt, lenke, kommentar, rett } from "../felles/scener.mjs";

export default {
  slug: "make-it-pop", tittel: "POV: “Can you make it pop?”", musikk: "a",
  tekster: [
    "POV: “Can you|make it pop?”",
    "{hva}Make what pop?",
    "{h}The headline?",
    "{f}The photo?",
    "{alt}The whole internet?",
    "{lenke:0.4}Send a link instead.",
    "{maa}Now they have to click|the thing they mean.",
    "{skriv}“Make this button|bigger.”",
    "{fiks:0.25}That, I can fix.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "samtale", from: 0, y: 680, items: [{ t: 0, text: "Can you make it pop?" }, { t: c.hva, me: true, text: "Make <u>what</u> pop?" }], bilde: "Melding fra kunden: «Can you make it pop?» Svar: «Make what pop?»" },
    { type: "skjerm", from: c.h - 0.1, bilder: [[0, "side"]], kamera: [[c.h - 0.1, "side:h1", 556, 0], [c.f - 0.15, "side:pic", 556, 0.35], [c.alt - 0.15, [0, 0, 900, 780], 900, 0.4]], merker: [{ t: c.h + 0.05, r: "side:h1", to: c.f - 0.15 }, { t: c.f + 0.05, r: "side:pic", to: c.alt - 0.1, pad: -8 }, { t: c.alt + 0.1, r: [16, 16, 846, 746] }], bilde: "Nettsiden: spørsmålstegn på overskriften, så bildet, så hele siden" },
    lenke(c.lenke - 0.15, c.maa - 0.2),
    kommentar("k3", { from: c.maa - 0.02, klikk: c.maa + 1.0, skriv: c.skriv - 0.3, ferdig: c.skriv + 0.75, lagre: c.fiks - 0.12 }),
    rett(3, { from: c.fiks + 0.1, klikk: c.fiks + 0.62, inn: 0 }),
    slutt(c, c.slutt - 0.12),
  ],
  vo: "[deadpan] POV: can you make it pop? [sighs] Make what pop? The headline? The photo? The whole internet? [upbeat] Send a link instead. Now they have to click the thing they mean. Make this button bigger. That, I can fix. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** «Make it pop» er bransjens mest kjente vits. Webdesignere gjenkjenner den på et halvt sekund.", "**Opptrapping:** Overskriften, bildet, hele internett. Tre slag, så vending.", "**Uten lyd:** Samtalen og de røde rammene forteller hele vitsen.", "**Delbar:** Folk tagger en kollega. Derfor er vitsen ferdig før produktet kommer."],
  hvorfor: "Vendingen viser det motsatte av «make it pop»: en setning som faktisk kan gjøres. Da gir ett gratis prosjekt mening.",
  kpi: ["Delinger.", "Vitsen er noe man sender til en kollega. Få delinger betyr at vitsen kom for sent eller at produktet kom for tidlig."],
  post: "“Can you make it pop?” Reply with the worst one you've heard.\n\nWhen clients have to click the thing they mean, “pop” turns into “make this button bigger.”\nFree on one project: pintrail.io",
};
