import { slutt, kommentar } from "../felles/scener.mjs";

export default {
  slug: "screenshot-feedback-is-broken", tittel: "Website feedback by screenshot is broken", musikk: "a",
  tekster: [
    "Website feedback|by screenshot|is broken",
    "{sirkel:0.28}One red circle.",
    "{side}No page.",
    "{str}No screen size.",
    "{klikk:0.4}Let them click|on the page instead.",
    "{skj}The screenshot,",
    "{p}the page,",
    "{s}and the screen size",
    "{lagres}get saved with|the comment.",
    "{auto}Automatically.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "skjerm", from: 0, uskarp: 3.2, tag: [[0, "IMG_4032.png"]], inn: 0, bilder: [[0, "side"]], kamera: [[0, "side:lede", 500, 0, 60]], merker: [{ t: 0, r: [350, 330, 176, 88], rund: true, pad: 10 }], bilde: "Uskarpt skjermbilde «IMG_4032.png» med en rød sirkel rundt en knapp" },
    { type: "kort", from: c.side - 0.05, y: 700, items: [{ title: "Which page?", sub: "Not in the image", tone: "mork", t: c.side - 0.05 }, { title: "Which screen?", sub: "Not in the image", tone: "mork", t: c.str }], bilde: "To kort: «Which page?» og «Which screen?», begge «Not in the image»" },
    kommentar("k3", { from: c.klikk - 0.15, klikk: c.klikk + 0.5, skriv: c.klikk + 0.65, ferdig: c.skj - 0.4, lagre: c.skj - 0.2 }),
    { type: "skjerm", bla: true, from: c.skj - 0.02, tag: [[0, "you"]], bilder: [[0, "liste-r1"]], kamera: [[c.skj - 0.02, "liste-r1:rad2", 560, 0], [c.p - 0.1, [128, 985, 180, 60], 420, 0.45, 20], [c.lagres - 0.1, "liste-r1:rad2", 560, 0.5]], merker: [{ t: c.skj + 0.15, r: "liste-r1:bilde2", gul: true, to: c.p - 0.05, pad: 2 }, { t: c.p + 0.1, r: [203, 1003.5, 91, 21], gul: true, pad: 4 }, { t: c.s + 0.15, r: [300, 1003.5, 92, 21], gul: true, pad: 4 }], bilde: "Kommentaren i listen: skjermbildet, siden (`/demo/bakery`) og skjermen (`Mobile 560 px`) rammes inn etter tur" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[firm] Website feedback by screenshot is broken. [deadpan] One red circle. No page. No screen size. [upbeat] Let them click on the page instead. The screenshot, the page, and the screen size get saved with the comment. Automatically. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** En kort, bastant påstand om noe alle gjør. Folk vil forsvare eller støtte den.", "**Første bilde:** Et uskarpt skjermbilde med rød sirkel. Det ser ut som noe seeren har i innboksen akkurat nå.", "**Uten lyd:** Bildet viser problemet, de blå rammene viser hva som blir lagret.", "**Konkret bevis:** Tre ting nevnes, og alle tre ligger synlig i samme kommentar."],
  hvorfor: "Seeren får det han mangler i dag, uten at kunden må gjøre mer enn å klikke.",
  kpi: ["Andel som ser hele videoen.", "Beviset kommer sent (rundt 8 s). Faller kurven før det, må listen vises tidligere."],
  post: "Screenshots with a red circle: still the standard in 2026?\n\nWhen clients click on the page, the screenshot, the page and the screen size are saved with the comment.\nFree on one project: pintrail.io",
};
