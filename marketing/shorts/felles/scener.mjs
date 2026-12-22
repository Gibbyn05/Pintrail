// Scener som går igjen i flere videoer.
export const slutt = (c, t, o = {}) => ({ type: "slutt", bla: true, from: t, url: (c.url ?? t) + 0.05, bilde: "Logo, `pintrail.io` og «" + (o.fin ?? "No credit card needed") + "»", ...o });
export const lenke = (from, klikk) => ({ type: "lenke", bla: true, from, klikk, bilde: "Lenken `pintrail.io/k/sunrise`, langsom zoom" + (klikk ? ", pekeren klikker" : "") });
const TEKST = { k1: "Can we say “Baked fresh every morning” instead?", k2: "Swap this for a photo of our shop", k3: "Make this button bigger", k9: "Add a page for catering" };
const EL = { k1: "h1", k2: "pic", k3: "btn", k9: "cake" };
// Kundens side: klikk på elementet, skriv, lagre.
export const kommentar = (k, { from, klikk, skriv, ferdig, lagre, ...o }) => ({
  type: "skjerm", bla: true, from, tag: [[from, "client"]],
  bilder: [[from, `${k}-valg`], ["skriv", k, Math.max(skriv, klikk + 0.12), ferdig], ...(lagre ? [[lagre + 0.12, `${k}-lagret`]] : [])],
  kamera: [[from, `${k}-valg:${EL[k]}`, 556], [klikk + 0.05, `${k}-skriv-1:form`, 556, 0.4]],
  peker: [[klikk, `${k}-valg:${EL[k]}:0.6:0.5`, { d: Math.min(0.45, klikk - from) }], ...(lagre ? [[lagre, `${k}-skriv-1:save`, { d: Math.min(0.4, Math.max(0.15, lagre - ferdig)) }]] : [])],
  bilde: `Kundens side: klikk på siden, skriver «${TEKST[k]}»${lagre ? ", «Save comment»" : ""}`, ...o,
});
// Designerens side: åpen kommentar, «Mark as fixed».
export const rett = (n, { from, klikk, ...o }) => ({
  type: "skjerm", bla: true, from, tag: [[from, "you"]], bilder: [[from, `rett${n}-apen`], [klikk + 0.06, `rett${n}-ferdig`]],
  kamera: [[from, `rett${n}-apen:form`, 556]], peker: [[klikk, `rett${n}-apen:fix`, { d: Math.min(0.5, klikk - from) }]],
  bilde: "Din side: kommentaren er åpen, klikk på «Mark as fixed», nålen blir grå", ...o,
});
export const PDF = { stempel: [66, 204, 210, 62], navn: [67, 372, 580, 40], tid: [67, 412, 580, 40], runde: [67, 452, 580, 40], enhet: [67, 700, 580, 66], topp: [40, 40, 634, 260], midt: [67, 340, 580, 160] };
export const kvittering = (from, o) => ({ type: "skjerm", bla: true, from, bilder: [[from, "kvittering"]], bilde: "PDF-kvitteringen (laget av samme kode som appen, med eksempeldata)", ...o });
