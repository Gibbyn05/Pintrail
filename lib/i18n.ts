import type { Lang, Priority } from "./types";

// Tekster kunden ser: portalen og e-postene. Selgerens dashbord er på norsk.
const nb = {
  portalTitle: (p: string) => `Prosjekt: ${p}`,
  hello: (n: string) => `Hei, ${n}!`,
  intro: (studio: string) => `${studio} bruker denne siden til å samle innhold, få tilbakemelding og få nettsiden godkjent. Du trenger ingen konto.`,
  stepContent: "Innhold",
  stepDraft: "Utkast og kommentarer",
  stepApproval: "Godkjenning",
  contentLede: "Last opp tekst og bilder for hver side. Alt lagres med en gang.",
  progress: (done: number, total: number) => `${done} av ${total} ferdig`,
  save: "Lagre",
  saved: "Lagret",
  saving: "Lagrer …",
  markDone: "Ferdig med denne",
  markUndone: "Ikke ferdig likevel",
  upload: "Last opp fil",
  uploading: "Laster opp …",
  uploadFailed: "Opplastingen feilet. Prøv igjen.",
  remove: "Fjern",
  textPlaceholder: "Skriv eller lim inn teksten her",
  noDraft: "Utkastet er ikke klart ennå. Du får beskjed når det er klart.",
  openDraft: "Åpne utkastet og kommenter",
  draftLede: "Klikk rett på nettsiden og skriv hva du vil ha endret. Velg hvor viktig endringen er.",
  round: (r: number) => `Runde ${r}`,
  yourComments: "Kommentarene dine",
  noComments: "Ingen kommentarer ennå.",
  open: "Åpen",
  resolved: "Rettet",
  approvalLede: "Når du er fornøyd, godkjenner du nettsiden. Navnet ditt og tidspunktet lagres.",
  approveAll: "Godkjenn hele nettsiden",
  approvePage: "Godkjenn én side",
  pagePath: "Sidens adresse, f.eks. /om-oss",
  yourName: "Navnet ditt",
  approved: "Godkjent",
  approvedBy: (n: string, d: string) => `Godkjent av ${n}, ${d}`,
  wholeSite: "Hele nettsiden",
  approvalsLog: "Godkjenninger",
  approveConfirm: "Jeg bekrefter at nettsiden er godkjent",
  madeWith: "Laget med Pintrail",
  priority: { low: "Lav", mid: "Middels", high: "Høy" } as Record<Priority, string>,
  // e-post
  mailCommentsSubject: (actor: string, n: number) => n === 1 ? `${actor} har lagt til en kommentar` : `${actor} har lagt til ${n} kommentarer`,
  mailCommentsBody: (actor: string, n: number) => n === 1 ? `Hei! ${actor} har lagt til en kommentar på nettsiden. Sjekk det ut.` : `Hei! ${actor} har lagt til ${n} kommentarer på nettsiden. Sjekk det ut.`,
  mailResolvedSubject: (studio: string) => `${studio} har endret det du ba om`,
  mailResolvedBody: (studio: string, n: number) => n === 1 ? `Hei, ${studio} har endret det du ba om. Sjekk det ut!` : `Hei, ${studio} har rettet ${n} av kommentarene dine. Sjekk det ut!`,
  mailReminderSubject: (project: string) => `Påminnelse: innhold til ${project}`,
  mailReminderBody: (studio: string, missing: number) => `Hei! ${studio} venter fortsatt på ${missing} ting til nettsiden. Det tar bare noen minutter å laste opp.`,
  mailInviteSubject: (studio: string, project: string) => `${studio}: ${project}`,
  mailInviteBody: (studio: string) => `Hei! ${studio} har laget en side der du kan levere innhold, kommentere utkast og godkjenne nettsiden. Du trenger ingen konto.`,
  mailApprovedSubject: (n: string, what: string) => `${n} har godkjent ${what}`,
  mailCta: "Åpne prosjektet",
};

const en: typeof nb = {
  portalTitle: (p) => `Project: ${p}`,
  hello: (n) => `Hi, ${n}!`,
  intro: (studio) => `${studio} uses this page to collect content, get feedback and get your website approved. You don't need an account.`,
  stepContent: "Content",
  stepDraft: "Draft and comments",
  stepApproval: "Approval",
  contentLede: "Upload text and images for each page. Everything saves right away.",
  progress: (d, t) => `${d} of ${t} done`,
  save: "Save",
  saved: "Saved",
  saving: "Saving …",
  markDone: "Done with this",
  markUndone: "Not done after all",
  upload: "Upload file",
  uploading: "Uploading …",
  uploadFailed: "The upload failed. Try again.",
  remove: "Remove",
  textPlaceholder: "Write or paste the text here",
  noDraft: "The draft isn't ready yet. You'll hear from us when it is.",
  openDraft: "Open the draft and comment",
  draftLede: "Click right on the website and write what you want changed. Pick how important the change is.",
  round: (r) => `Round ${r}`,
  yourComments: "Your comments",
  noComments: "No comments yet.",
  open: "Open",
  resolved: "Fixed",
  approvalLede: "When you're happy, approve the website. Your name and the time are recorded.",
  approveAll: "Approve the whole website",
  approvePage: "Approve one page",
  pagePath: "Page address, e.g. /about",
  yourName: "Your name",
  approved: "Approved",
  approvedBy: (n, d) => `Approved by ${n}, ${d}`,
  wholeSite: "Whole website",
  approvalsLog: "Approvals",
  approveConfirm: "I confirm the website is approved",
  madeWith: "Made with Pintrail",
  priority: { low: "Low", mid: "Medium", high: "High" },
  mailCommentsSubject: (a, n) => n === 1 ? `${a} added a comment` : `${a} added ${n} comments`,
  mailCommentsBody: (a, n) => n === 1 ? `Hi! ${a} added a comment on the website. Take a look.` : `Hi! ${a} added ${n} comments on the website. Take a look.`,
  mailResolvedSubject: (s) => `${s} made the changes you asked for`,
  mailResolvedBody: (s, n) => n === 1 ? `Hi, ${s} made the change you asked for. Take a look!` : `Hi, ${s} fixed ${n} of your comments. Take a look!`,
  mailReminderSubject: (p) => `Reminder: content for ${p}`,
  mailReminderBody: (s, m) => `Hi! ${s} is still waiting for ${m} ${m === 1 ? "item" : "items"} for the website. It only takes a few minutes to upload.`,
  mailInviteSubject: (s, p) => `${s}: ${p}`,
  mailInviteBody: (s) => `Hi! ${s} made a page where you can deliver content, comment on drafts and approve the website. You don't need an account.`,
  mailApprovedSubject: (n, w) => `${n} approved ${w}`,
  mailCta: "Open the project",
};

export const dict = { nb, en };
export const t = (lang: Lang) => dict[lang] ?? nb;

export function formatDateTime(iso: string, lang: Lang, timeZone = "Europe/Oslo") {
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "nb-NO", {
    dateStyle: "medium",
    timeStyle: "short",
    timeZone,
  }).format(new Date(iso));
}

// Navnet kunden ser på designeren, når studionavnet mangler.
export const studioName = (name: string | null | undefined, lang: Lang) => name || (lang === "en" ? "Your web designer" : "Webdesigneren din");

// Sekunder som m:ss (eller t:mm:ss), for tidspunkt i video.
export function timecode(t: number, ms = false) {
  const total = Math.max(0, Number(t));
  const s = Math.floor(total);
  const frac = ms ? `.${String(Math.round((total - s) * 1000)).padStart(3, "0")}` : "";
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
  return (h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`) + frac;
}
