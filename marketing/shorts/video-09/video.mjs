import { slutt, lenke, kommentar, rett } from "../felles/scener.mjs";

export default {
  slug: "one-link-no-login", tittel: "One link. No login. All your client feedback.", musikk: "b",
  tekster: [
    "One link. No login.|All your client|feedback.",
    "{slik}Here’s how it works.",
    "{aapner:0.28}Your client|opens the link.",
    "{klikk}Clicks on the page.",
    "{skriv}Types the change.",
    "{ferdig}Done.",
    "{fiks:0.3}You fix it,|{merk}and mark it fixed.",
    "{alt}That’s it.",
    "{slutt:0.32}It’s called Pintrail.",
    "{url}Try it free|on one project.",
  ],
  scener: (c, L) => [
    { ...lenke(-1, c.aapner + 0.75), to: c.klikk - 0.1 },
    kommentar("k1", { from: c.klikk - 0.1, klikk: c.klikk + 0.45, skriv: c.skriv - 0.25, ferdig: c.ferdig - 0.35, lagre: c.ferdig }),
    rett(1, { from: c.fiks - 0.1, klikk: c.merk + 0.55 }),
    slutt(c, c.slutt - 0.15),
  ],
  vo: "[upbeat] One link. No login. All your client feedback. Here's how it works. Your client opens the link. Clicks on the page. Types the change. Done. You fix it, and mark it fixed. [casual] That's it. It's called Pintrail. Try it free, on one project.",
  hook: ["**Hvorfor den stopper:** Tre korte påstander uten fyllord. Hele produktet er forklart før to sekunder.", "**Rolig start:** Blått i første bilde skiller den fra de svarte problemvideoene i uken.", "**Uten lyd:** Lenke, klikk, skriv, ferdig. Hvert steg er ett bilde.", "**Løftet holdes:** «Here’s how it works» følges av nettopp det, uten omvei."],
  hvorfor: "Seeren har sett alt kunden må gjøre. Da er «prøv på ett prosjekt» neste naturlige steg.",
  kpi: ["Klikk på profilen.", "Dette er den første rene demoen. Den skal gjøre seere til besøkende."],
  post: "This is everything your client has to do.\n\nOpen the link. Click on the page. Type the change.\nFree on one project: pintrail.io",
};
