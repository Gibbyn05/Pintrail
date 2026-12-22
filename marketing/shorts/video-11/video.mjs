import { slutt, lenke, kommentar } from "../felles/scener.mjs";

export default {
  slug: "no-another-account", tittel: "Your client doesn’t want another account", musikk: "a",
  tekster: [
    "Your client doesn’t|want another account",
    "{pw}Not another password.",
    "{app}Not another app.",
    "{inn}Not another “check|your inbox to confirm.”",
    "{si}They just want to|say what’s wrong.",
    "{send:0.4}So send them a link.",
    "{aapnes}It opens. {klikk}They click.|{skriv}They type.",
    "{ingen}No account.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "kort", from: 0, y: 600, items: [["Another account", 0.95], ["Another password", c.pw + 0.45], ["Another app", c.app + 0.45], ["“Check your inbox”", c.inn + 0.75]].map(([title, strike], i) => ({ title, tone: "mork", t: 0, strike })), bilde: "Fire krav strykes ut etter tur: account, password, app, «Check your inbox»" },
    { type: "samtale", from: c.si - 0.1, y: 760, items: [{ t: c.si, text: "Can you make this button bigger?" }], bilde: "Kunden: «Can you make this button bigger?»" },
    { ...lenke(c.send - 0.15, c.aapnes - 0.12), to: c.aapnes },
    kommentar("k3", { from: c.aapnes, klikk: c.klikk + 0.25, skriv: c.skriv - 0.15, ferdig: c.ingen - 0.15, lagre: c.ingen + 0.2 }),
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[matter-of-fact] Your client doesn't want another account. Not another password. Not another app. Not another, check your inbox to confirm. [sighs] They just want to say what's wrong. [upbeat] So send them a link. It opens. They click. They type. No account. [casual] It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** Den tar kundens parti. Seeren vet at det er sant, og at egne verktøy ikke følger det.", "**Gjentakelse:** «Not another …» tre ganger, og ett krav strykes ut for hver.", "**Uten lyd:** Listen med streker over er forståelig alene.", "**Kontrast:** Fire krav mot én lenke."],
  hvorfor: "Innvendingen mot nye verktøy er at kunden ikke vil. Videoen fjerner den før oppfordringen kommer.",
  kpi: ["Klikk på profilen.", "Uke 3 selger én funksjon om gangen. Målet er at seeren vil se om det stemmer."],
  post: "How many tools have your clients refused to log in to?\n\nWith Pintrail they open a link, click and type. No account.\nFree on one project: pintrail.io",
};
