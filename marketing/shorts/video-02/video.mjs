import { slutt, lenke, kommentar } from "../felles/scener.mjs";

export default {
  slug: "stopped-email-feedback", tittel: "This is why I stopped accepting website feedback over email", musikk: "a", omslag: () => 0.1,
  tekster: [
    "This is why I stopped|accepting website|feedback over email",
    "{knapp:0.28}The button|looks off.",
    "{hvilken}Which button?",
    "{side}On which page?",
    "{sukk}An email can’t|show me.",
    "{lenke:0.4}So now, my clients|get a link.",
    "{klikk}They click the thing|they mean,",
    "{skriv}and type.",
    "{ser}And I see the comment|right on the page.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "epost", from: 0, t: 0, fra: "Kate Miller", emne: "Small change", linjer: ["Hi! The button looks off.", "Can you fix it today?"], bilde: "E-post fra kunden: «The button looks off. Can you fix it today?»" },
    { type: "skjerm", from: c.hvilken - 0.1, bilder: [[0, "side"]], kamera: [[c.hvilken - 0.1, "side:h1", 556, 0, 40]], merker: [{ t: c.hvilken + 0.1, r: "side:btn" }, { t: c.hvilken + 0.35, r: "side:cake" }], bilde: "Nettsiden med spørsmålstegn på to ulike knapper" },
    { type: "kort", from: c.side - 0.05, items: ["Home", "Menu", "Order a cake", "Contact"].map((title, i) => ({ title, sub: "?", tone: "mork", t: c.side - 0.05 + i * 0.13 })), bilde: "Fire sider kommer på rad: Home, Menu, Order a cake, Contact, alle med «?»" },
    { type: "epost", from: c.sukk - 0.45, tilt: 1.5, fra: "Kate Miller", emne: "Small change", linjer: ["Hi! The button looks off.", "Can you fix it today?"], bilde: "Tilbake til e-posten, like vag som før" },
    lenke(c.lenke - 0.15, c.klikk - 0.25),
    kommentar("k3", { from: c.klikk - 0.05, klikk: c.klikk + 0.6, skriv: c.skriv - 0.35, ferdig: c.skriv + 0.5, lagre: c.ser - 0.12 }),
    { type: "skjerm", bla: true, from: c.ser + 0.2, tag: [[c.ser + 0.2, "you"]], bilder: [[0, "rett3-apen"]], kamera: [[c.ser + 0.2, "rett3-apen:form", 556]], bilde: "Din side: kommentaren sitter på knappen" },
    slutt(c, c.slutt - 0.18),
  ],
  vo: "[matter-of-fact] This is why I stopped accepting website feedback over email. [deadpan] The button looks off. Which button? On which page? [sighs] An email can't show me. [upbeat] So now, my clients get a link. They click the thing they mean, and type. And I see the comment right on the page. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** Et klart standpunkt i jeg-form. Webdesignere vil vite om de er enige, og må se videre for å få grunnen.", "**Bevis med en gang:** E-posten i første bilde er så vag at seeren kjenner den igjen før stemmen er ferdig.", "**Uten lyd:** Spørsmålstegnene på to knapper forklarer problemet uten ord.", "**Andre krok:** «Which button? On which page?» er spørsmål seeren selv har stilt."],
  hvorfor: "Seeren har akkurat sett at problemet er e-posten, ikke kunden. Å bytte kanal på ett prosjekt er en liten beslutning.",
  kpi: ["Andel som ser hele videoen.", "Uke 1 handler om å bevise at hooken holder. Sammenlign med video 1, ikke med et bransjetall."],
  post: "What's the vaguest email a client has ever sent you?\n\nI stopped asking for website feedback over email. Now my clients click on the thing they mean.\nFree on one project: pintrail.io",
};
