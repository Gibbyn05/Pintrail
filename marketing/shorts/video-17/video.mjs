import { slutt } from "../felles/scener.mjs";

export default {
  slug: "feedback-in-ten-seconds", tittel: "Watch a client leave feedback in 10 seconds", musikk: "b",
  tekster: [
    "Watch a client leave|feedback in 10~1 seconds",
    "{go:0.25}Go.",
    "{klikk:0.5}They click|on the page.",
    "{skriv:0.72}They type|what to change.",
    "{lagre:0.75}They hit save.",
    "{nologin:1.0}No login. No app.|No email.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { type: "skjerm", bla: true, from: 0, inn: 0, tag: [[0, "client"]], klokke: [c.go + 0.25, c.go + 0.25 + 6.1], sanntidMus: c.go + 0.25, bilder: [["sanntid", c.go + 0.25]], kamera: [[0, [0, 0, 900, 780], 900, 0], [c.go, [341, 300, 559, 300], 556, 0.5, -60]], bilde: "Uklippet opptak i sanntid av kunden som legger inn én kommentar, med klokke i hjørnet" },
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[upbeat] Watch a client leave feedback in ten seconds. Go. [long pause] They click on the page. [long pause] They type what to change. [long pause] They hit save. [casual] No login. No app. No email. It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** En utfordring med tidsfrist. Seeren blir for å se om den holder.", "**Klokken** i hjørnet gir driv uten at det klippes.", "**Uten lyd:** Klokke, klikk, tekst, lagret.", "**Ærlig:** Opptaket er uklippet og i ekte hastighet. Det tok 6,1 sekunder, så ti er et trygt løfte. Klikk og skriving er utført av et skript på demokontoen, ikke av en ekte kunde."],
  hvorfor: "Den viktigste innvendingen er «kundene mine kommer ikke til å bruke det». Seks sekunder er svaret.",
  kpi: ["Andel som ser hele videoen.", "Klokken skal holde folk til slutt. Gjør den ikke det, er opptaket for langt."],
  post: "Think your client could do this?\n\nNo login, no app, no email. Just click and type.\nFree on one project: pintrail.io",
};
