import { slutt, lenke, kommentar, rett } from "../felles/scener.mjs";

export default {
  slug: "most-annoying-part", tittel: "I built a tool for the most annoying part of web design", musikk: "a",
  tekster: [
    "I built a tool for the|most annoying part|of web design",
    "{kode}Not the code.",
    "{design}Not the design.",
    "{fb}The feedback.",
    "{lim:0.4}You paste in|the website.",
    "{lenke}Your client|gets a link.",
    "{klikk}They click, {skriv}and type|what to change.",
    "{fiks:0.25}You fix it,|{merk}and mark it fixed.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "kort", from: 0, y: 700, items: [{ title: "The code", tone: "mork", t: 0, strike: c.kode + 0.4 }, { title: "The design", tone: "mork", t: 0, strike: c.design + 0.4 }, { title: "The feedback", tone: "extra", t: c.fb }], bilde: "«The code» og «The design» strykes ut, «The feedback» kommer i gult" },
    { type: "skjerm", bla: true, from: c.lim - 0.15, tag: [[0, "you"]], bilder: [[0, "ny-0"], [c.lim + 0.35, "ny-1"], [c.lim + 0.5, "ny-2"], [c.lim + 0.65, "ny-3"], [c.lim + 0.8, "ny-4"]], kamera: [[c.lim - 0.15, "ny-4:url", 480, 0, 150]], lyd: [["typing", c.lim + 0.3, 1, 0.6]], bilde: "Nytt prosjekt: adressen til nettsiden skrives inn" },
    lenke(c.lenke - 0.1, c.klikk - 0.2),
    kommentar("k2", { from: c.klikk - 0.05, klikk: c.klikk + 0.35, skriv: c.skriv - 0.1, ferdig: c.fiks - 0.5, lagre: c.fiks - 0.25 }),
    rett(2, { from: c.fiks - 0.05, klikk: c.merk + 0.5 }),
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[casual] I built a tool for the most annoying part of web design. Not the code. Not the design. [deadpan] The feedback. [upbeat] You paste in the website. Your client gets a link. They click, and type what to change. You fix it, and mark it fixed. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** «I built …» er en byggers historie, og «the most annoying part» får seeren til å gjette.", "**Åpent spørsmål:** Svaret holdes tilbake i fire sekunder mens to forslag strykes ut.", "**Uten lyd:** Strekene over kode og design, så det gule kortet.", "**Personlig avsender:** Virker best fra din egen profil, særlig på LinkedIn."],
  hvorfor: "Seeren har gjettet, fått svaret og sett hele løpet. Da er det naturlig å prøve.",
  tag: "#buildinpublic",
  kpi: ["Registreringer via lenken i profilen.", "Uke 4 er ren demo. Bruk en egen UTM-lenke per plattform for å se hvor de kommer fra."],
  post: "What's the most annoying part of web design for you?\n\nFor me it was the feedback. So I built Pintrail.\nFree on one project: pintrail.io",
};
