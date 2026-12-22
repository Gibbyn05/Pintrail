import { slutt } from "../felles/scener.mjs";

export default {
  slug: "fifteen-comments-one-email", tittel: "15 comments. One email.", musikk: "b",
  tekster: [
    "15~1 comments.|{en}One email.",
    "{gaar:0.28}Your client goes|through the whole site,",
    "{alt}and comments|on everything.",
    "{inn}Your inbox? {stille}Quiet.",
    "{ti:0.35}Ten minutes after|the last comment,",
    "{epost}you get one email.",
    "{lenke}With a link|to all of it.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "tall", from: 0, fra: 15, til: 1, t0: c.en - 0.05, t1: c.en + 0.4, tekst: "comments", tekst2: "email", bilde: "Et stort tall: «15 comments» teller ned til «1 email»" },
    { type: "skjerm", from: c.gaar - 0.1, tag: [[0, "client"]], bilder: [[0, "k1-lagret"], [c.gaar + 0.45, "k2-lagret"], [c.gaar + 0.95, "k3-lagret"], [c.alt - 0.1, "k9-lagret"], [c.alt + 0.45, "side-15"]], kamera: [[c.gaar - 0.1, [0, 0, 900, 780], 900, 0]], lyd: [["pop", c.gaar + 0.45], ["pop", c.gaar + 0.95], ["pop", c.alt - 0.1], ["pop", c.alt + 0.45]], bilde: "Kundens side: kommentarene fyller siden og listen" },
    { type: "kort", from: c.inn - 0.08, y: 760, items: [{ title: "Your inbox", sub: "0 new", tone: "mork", t: c.inn, lyd: "" }], bilde: "Ett kort: «Your inbox, 0 new»" },
    { type: "kort", bla: true, from: c.ti - 0.15, y: 760, items: [{ title: "Last comment", sub: "10 min ago", t: c.ti - 0.05 }], bilde: "Ett kort: «Last comment, 10 min ago»" },
    { type: "epost", bla: true, from: c.epost - 0.08, fra: "Pintrail", emne: "Kate added 15 comments", rader: ["Can we say “Baked fresh every morning” instead?", "Make this button bigger", "Swap this for a photo of our shop"], knapp: "See the comments", bilde: "Én e-post: «Kate added 15 comments», med knapp" },
    { type: "skjerm", bla: true, from: c.lenke + 0.1, tag: [[0, "you"]], bilder: [[0, "liste-15"]], kamera: [[c.lenke + 0.1, "liste-15:rad1", 620, 0], [c.lenke + 0.4, "liste-15:rad5", 620, 1.3]], bilde: "Hele listen ruller forbi" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[matter-of-fact] Fifteen comments. One email. Your client goes through the whole site, and comments on everything. [deadpan] Your inbox? Quiet. [upbeat] Ten minutes after the last comment, you get one email. With a link to all of it. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** Fire ord og et misforhold: 15 mot 1.", "**Forventningsbrudd:** Seeren venter en lavine av varsler. I stedet blir det stille.", "**Uten lyd:** 15 blir til 1, «0 new» og én e-post forteller alt.", "**Lyden er poenget:** Bare ett meldingsping i hele videoen."],
  hvorfor: "Mange har slått av varsler fra slike verktøy. Videoen svarer på det før de spør.",
  merk: "E-postene til deg som selger sendes i dag bare på norsk. De må oversettes før denne kan publiseres, ellers viser videoen noe en amerikansk kunde ikke får. E-posten i videoen er tegnet, ikke et skjermbilde.",
  kpi: ["Andel som ser hele videoen.", "Poenget kommer i andre halvdel. Holder seeren til e-posten, virker oppbyggingen."],
  post: "How many notifications did your last project send you?\n\nPintrail waits until your client is done, then sends one email.\nFree on one project: pintrail.io",
};
