// Standard sjekkliste for et nytt prosjekt. Selgeren kan endre den etterpå.
export type TemplateItem = { page: string; title: string; hint?: string; kind: "text" | "image" | "file" };

export const DEFAULT_CHECKLIST: TemplateItem[] = [
  { page: "Forside", title: "Overskrift og ingress", hint: "1 setning overskrift, 1–2 setninger under", kind: "text" },
  { page: "Forside", title: "Hovedbilde", hint: "Liggende bilde, gjerne 2000 px bredt", kind: "image" },
  { page: "Om oss", title: "Tekst om bedriften", hint: "150–300 ord", kind: "text" },
  { page: "Om oss", title: "Portrettbilde", hint: "1 bilde", kind: "image" },
  { page: "Tjenester", title: "Liste over tjenester", hint: "Navn og 1–2 setninger per tjeneste", kind: "text" },
  { page: "Kontakt", title: "Kontaktinfo", hint: "Adresse, telefon, e-post og åpningstider", kind: "text" },
  { page: "Generelt", title: "Logo", hint: "Helst SVG eller PNG med gjennomsiktig bakgrunn", kind: "file" },
];
