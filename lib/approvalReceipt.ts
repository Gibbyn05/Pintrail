import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { formatDateTime, timecode } from "./i18n";
import { emailList } from "./emails";
import type { Approval, Comment, Lang, Project } from "./types";

// Selve PDF-kvitteringen for én godkjenning. Språket følger kundens språk i prosjektet.
export type ReceiptVideo = { name: string; comments: Pick<Comment, "author_name" | "body" | "status" | "time_sec" | "round">[] };

const nb = {
  title: "Kvittering for godkjenning",
  project: "Prosjekt",
  stamp: "GODKJENT",
  approval: "Godkjenningen",
  covers: "Gjelder",
  file: (f: string) => `Filen ${f}`,
  allFiles: "Alle filene i leveransen",
  page: (p: string) => `Siden ${p}`,
  wholeSite: "Hele nettsiden",
  approvedBy: "Godkjent av",
  time: "Tidspunkt",
  when: (iso: string) => `${formatDateTime(iso, "nb")} (norsk tid)`,
  round: "Endringsrunde",
  roundOf: (r: number, included: number) => `${r} av ${included} avtalte`,
  roundWord: "runde",
  extra: "Utover avtalte runder: tilleggsarbeid.",
  projectSection: "Prosjektet",
  client: "Kunde",
  website: "Nettside",
  trail: "Spor",
  ip: "IP-adresse",
  device: "Enhet",
  receiptId: "Kvitterings-ID",
  videoComments: "Kommentarer i videoen",
  noVideoComments: "Ingen kommentarer på videoen.",
  status: { open: "Åpen", in_progress: "Under arbeid", resolved: "Rettet" } as Record<Comment["status"], string>,
  foot: "Godkjenningen ble gitt via kundens personlige prosjektlenke i Pintrail. IP-adresse, enhet og tidspunkt ble lagret i det øyeblikket kunden trykket Godkjenn.",
  fileName: "kvittering",
  fileFallback: "prosjekt",
};

const en: typeof nb = {
  title: "Approval receipt",
  project: "Project",
  stamp: "APPROVED",
  approval: "Approval",
  covers: "Covers",
  file: (f) => `The file ${f}`,
  allFiles: "All files in the delivery",
  page: (p) => `The page ${p}`,
  wholeSite: "The whole website",
  approvedBy: "Approved by",
  time: "Time",
  // UTC, så tidspunktet er entydig uansett hvor kunden og selgeren er.
  when: (iso) => new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", timeZone: "UTC", timeZoneName: "short" }).format(new Date(iso)).replace(/\u202f/g, " "),
  round: "Revision round",
  roundOf: (r, included) => `${r} (${included} included)`,
  roundWord: "round",
  extra: "Beyond the agreed rounds: extra work.",
  projectSection: "Project",
  client: "Client",
  website: "Website",
  trail: "Record",
  ip: "IP address",
  device: "Device",
  receiptId: "Receipt ID",
  videoComments: "Comments on the video",
  noVideoComments: "No comments on the video.",
  status: { open: "Open", in_progress: "In progress", resolved: "Fixed" },
  foot: "The approval was given through the client's personal project link in Pintrail. The IP address, device and time were recorded the moment the client pressed Approve.",
  fileName: "approval-receipt",
  fileFallback: "project",
};

export function receiptFileName(p: Pick<Project, "name" | "language">, a: Pick<Approval, "approved_at">) {
  const T = p.language === "en" ? en : nb;
  return `${T.fileName}-${p.name.toLowerCase().replace(/[^a-z0-9æøå]+/gi, "-").replace(/^-|-$/g, "") || T.fileFallback}-${a.approved_at.slice(0, 10)}.pdf`;
}

export async function approvalReceipt({ project: p, approval: a, studio, videos }: { project: Project; approval: Approval; studio: string; videos: ReceiptVideo[] }) {
  const lang: Lang = p.language === "en" ? "en" : "nb";
  const T = lang === "en" ? en : nb;

  const pdf = await PDFDocument.create();
  pdf.setTitle(`${T.title} – ${p.name}`);
  pdf.setProducer("Pintrail");
  pdf.setCreator("Pintrail");
  const W = 595.28, H = 841.89, L = 56, R = W - 56; // A4 og marger
  let page = pdf.addPage([W, H]);
  let firstPage = true;
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const black = rgb(0, 0, 0);
  const grey = rgb(0.35, 0.35, 0.33);
  const rule = rgb(0.82, 0.81, 0.76);
  const paper = () => page.drawRectangle({ x: 0, y: 0, width: W, height: H, color: rgb(1, 0.992, 0.949) });
  paper();

  // Standardfontene i pdf-lib støtter WinAnsi (æøå er med). Fjern tegn utenfor.
  const safe = (s: string) => s.replace(/[^\x20-\x7E\u00A0-\u00FF–—‘’“”…]/g, "?");
  type F = typeof font;
  // Bryter teksten i linjer som får plass, også lange ord uten mellomrom (adresser, ID-er).
  const wrap = (text: string, f: F, size: number, width: number) => {
    const out: string[] = [];
    let cur = "";
    const push = (w: string) => {
      const next = cur ? `${cur} ${w}` : w;
      if (f.widthOfTextAtSize(next, size) <= width) { cur = next; return; }
      if (cur) out.push(cur);
      cur = "";
      let rest = w;
      while (f.widthOfTextAtSize(rest, size) > width) {
        let n = rest.length;
        while (n > 1 && f.widthOfTextAtSize(rest.slice(0, n), size) > width) n--;
        out.push(rest.slice(0, n));
        rest = rest.slice(n);
      }
      cur = rest;
    };
    safe(text).split(/\s+/).filter(Boolean).forEach(push);
    if (cur) out.push(cur);
    return out.length ? out : [""];
  };

  let y = H - 64;
  // Ny side når teksten ikke får plass (første side har bunntekst)
  const room = (need: number) => {
    if (y - need >= (firstPage ? 96 : 56)) return;
    page = pdf.addPage([W, H]);
    firstPage = false;
    paper();
    y = H - 64;
  };
  const text = (t: string, o: { x?: number; size: number; f?: F; color?: typeof black; width?: number; gap?: number }) => {
    const lines = wrap(t, o.f ?? font, o.size, o.width ?? R - (o.x ?? L));
    for (const ln of lines) {
      room(o.size * 1.35);
      page.drawText(ln, { x: o.x ?? L, y, size: o.size, font: o.f ?? font, color: o.color ?? black });
      y -= o.size * 1.35;
    }
    y -= o.gap ?? 0;
  };

  // Rad: etikett til venstre, verdi (og ev. liten tilleggstekst) til høyre, strek under.
  const VX = 196;
  const row = (label: string, value: string, note?: string) => {
    const top = y;
    page.drawText(safe(label), { x: L, y: top, size: 10, font, color: grey });
    y = top + 1;
    text(value, { x: VX, size: 12, f: bold });
    if (note) { y -= 2; text(note, { x: VX, size: 8.5, color: grey }); }
    y -= 8;
    page.drawLine({ start: { x: L, y: y + 6 }, end: { x: R, y: y + 6 }, thickness: 0.5, color: rule });
    y -= 10;
  };
  const section = (t: string) => {
    room(60);
    y -= 6;
    page.drawText(safe(t), { x: L, y, size: 12, font: bold, color: black });
    y -= 10;
    page.drawLine({ start: { x: L, y }, end: { x: R, y }, thickness: 1.2, color: black });
    y -= 20;
  };

  text(studio || "Pintrail", { size: 13, f: bold, gap: 28 });
  text(T.title, { size: 26, f: bold, gap: 2 });
  text(`${T.project}: ${p.name}`, { size: 12, color: grey, gap: 22 });

  // Stempel, med teksten midt i boksen
  const stamp = T.stamp, ss = 24, sw = bold.widthOfTextAtSize(stamp, ss) + 40, sh = 50;
  page.drawRectangle({ x: L, y: y - sh + 14, width: sw, height: sh, borderColor: black, borderWidth: 3, color: rgb(1, 1, 1) });
  page.drawText(stamp, { x: L + 20, y: y - sh + 14 + (sh - ss * 0.72) / 2, size: ss, font: bold, color: black });
  y -= sh + 26;

  section(T.approval);
  row(T.covers, p.kind === "files" ? (a.page_path ? T.file(a.page_path) : T.allFiles) : a.page_path ? T.page(a.page_path) : T.wholeSite);
  row(T.approvedBy, a.approver_name);
  row(T.time, T.when(a.approved_at));
  row(T.round, T.roundOf(a.round, p.rounds_included), a.round > p.rounds_included ? T.extra : undefined);

  section(T.projectSection);
  row(T.client, p.client_name, p.client_email ? emailList(p.client_email).join(", ") : undefined);
  if (p.staging_url) row(T.website, p.staging_url);

  section(T.trail);
  if (a.ip) row(T.ip, a.ip);
  if (a.user_agent) row(T.device, device(a.user_agent, lang), a.user_agent.slice(0, 300));
  row(T.receiptId, a.id);

  // Lapper på video, med tidspunkt i videoen (status slik den er nå)
  {
    for (const f of videos) {
      const list = [...f.comments].sort((x, y2) => (x.time_sec ?? 0) - (y2.time_sec ?? 0));
      room(70);
      section(`${T.videoComments}: ${f.name}`);
      if (!list.length) { text(T.noVideoComments, { size: 10, color: grey, gap: 6 }); continue; }
      for (const c of list) {
        room(40);
        const top = y;
        page.drawText(safe(timecode(c.time_sec ?? 0, true)), { x: L, y: top, size: 11, font: bold, color: black });
        text(c.body, { x: VX, size: 11 });
        text(`${c.author_name} · ${T.roundWord} ${c.round} · ${T.status[c.status]}`, { x: VX, size: 8.5, color: grey, gap: 6 });
      }
    }
  }

  {
    // Bunntekst på første side
    const first = pdf.getPage(0);
    first.drawLine({ start: { x: L, y: 78 }, end: { x: R, y: 78 }, thickness: 1, color: black });
    wrap(T.foot, font, 8.5, R - L).forEach((ln, i) => first.drawText(ln, { x: L, y: 62 - i * 11.5, size: 8.5, font, color: grey }));
  }

  return pdf.save();
}

// Lesbar beskrivelse av nettleseren, f.eks. «Safari på iPhone (iOS 18.7)».
function device(ua: string, lang: Lang) {
  const v = (re: RegExp) => ua.match(re)?.[1]?.replace(/_/g, ".");
  const os =
    /iPhone/.test(ua) ? `iPhone (iOS ${v(/OS (\d+[_.]\d+)/) ?? "?"})`
    : /iPad/.test(ua) ? `iPad (iPadOS ${v(/OS (\d+[_.]\d+)/) ?? "?"})`
    : /Android/.test(ua) ? `Android ${v(/Android (\d+(?:\.\d+)?)/) ?? ""}`.trim()
    : /Windows NT/.test(ua) ? "Windows"
    : /Mac OS X/.test(ua) ? "Mac"
    : /Linux/.test(ua) ? "Linux"
    : "";
  const browser =
    /Edg\//.test(ua) ? "Edge"
    : /OPR\//.test(ua) ? "Opera"
    : /SamsungBrowser/.test(ua) ? "Samsung Internet"
    : /CriOS|Chrome\//.test(ua) ? "Chrome"
    : /FxiOS|Firefox\//.test(ua) ? "Firefox"
    : /Safari\//.test(ua) ? "Safari"
    : "";
  if (browser && os) return `${browser} ${lang === "en" ? "on" : "på"} ${os}`;
  return browser || os || (lang === "en" ? "Unknown browser" : "Ukjent nettleser");
}
