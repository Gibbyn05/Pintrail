import { NextResponse, type NextRequest } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getUser } from "@/lib/supabase/server";
import { ownerProfile } from "@/lib/data";
import { formatDateTime, timecode } from "@/lib/i18n";
import { emailList } from "@/lib/emails";
import type { Approval, Comment, Project, ReviewFile } from "@/lib/types";

// PDF-kvittering for én godkjenning. Bare for selgeren som eier prosjektet.
export async function GET(_req: NextRequest, ctx: RouteContext<"/api/projects/[id]/approvals/[approvalId]/pdf">) {
  const { id, approvalId } = await ctx.params;
  const { supabase, user } = await getUser();
  if (!user) return NextResponse.json({ error: "Logg inn først." }, { status: 401 });
  const [{ data: project }, { data: approval }] = await Promise.all([
    supabase.from("projects").select("*").eq("id", id).maybeSingle(),
    supabase.from("approvals").select("*").eq("id", approvalId).eq("project_id", id).maybeSingle(),
  ]);
  if (!project || !approval) return NextResponse.json({ error: "Fant ikke godkjenningen." }, { status: 404 });
  const p = project as Project;
  const a = approval as Approval;
  const profile = await ownerProfile(p.owner_id);

  const pdf = await PDFDocument.create();
  pdf.setTitle(`Kvittering for godkjenning – ${p.name}`);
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

  text(profile.studio_name || "Pintrail", { size: 13, f: bold, gap: 28 });
  text("Kvittering for godkjenning", { size: 26, f: bold, gap: 2 });
  text(`Prosjekt: ${p.name}`, { size: 12, color: grey, gap: 22 });

  // Stempel, med teksten midt i boksen
  const stamp = "GODKJENT", ss = 24, sw = bold.widthOfTextAtSize(stamp, ss) + 40, sh = 50;
  page.drawRectangle({ x: L, y: y - sh + 14, width: sw, height: sh, borderColor: black, borderWidth: 3, color: rgb(1, 1, 1) });
  page.drawText(stamp, { x: L + 20, y: y - sh + 14 + (sh - ss * 0.72) / 2, size: ss, font: bold, color: black });
  y -= sh + 26;

  section("Godkjenningen");
  row("Gjelder", p.kind === "files" ? (a.page_path ? `Filen ${a.page_path}` : "Alle filene i leveransen") : a.page_path ? `Siden ${a.page_path}` : "Hele nettsiden");
  row("Godkjent av", a.approver_name);
  row("Tidspunkt", `${formatDateTime(a.approved_at, "nb")} (norsk tid)`);
  row("Endringsrunde", `${a.round} av ${p.rounds_included} avtalte`, a.round > p.rounds_included ? "Utover avtalte runder: tilleggsarbeid." : undefined);

  section("Prosjektet");
  row("Kunde", p.client_name, p.client_email ? emailList(p.client_email).join(", ") : undefined);
  if (p.staging_url) row("Nettside", p.staging_url);

  section("Spor");
  if (a.ip) row("IP-adresse", a.ip);
  if (a.user_agent) row("Enhet", device(a.user_agent), a.user_agent.slice(0, 300));
  row("Kvitterings-ID", a.id);

  // Lapper på video, med tidspunkt i videoen (status slik den er nå)
  const { data: vfiles } = await supabase.from("review_files").select("id, name, kind").eq("project_id", id).eq("kind", "video").order("created_at", { ascending: true });
  const videos = ((vfiles ?? []) as Pick<ReviewFile, "id" | "name" | "kind">[]).filter((f) => !a.page_path || f.name === a.page_path);
  if (videos.length) {
    const { data: crows } = await supabase.from("comments").select("file_id, author_name, body, status, time_sec, round").in("file_id", videos.map((f) => f.id)).not("time_sec", "is", null);
    const byFile = new Map<string, Pick<Comment, "author_name" | "body" | "status" | "time_sec" | "round">[]>();
    for (const c of (crows ?? []) as (Pick<Comment, "author_name" | "body" | "status" | "time_sec" | "round"> & { file_id: string })[]) {
      byFile.set(c.file_id, [...(byFile.get(c.file_id) ?? []), c]);
    }
    const label = { open: "Åpen", in_progress: "Under arbeid", resolved: "Rettet" } as const;
    for (const f of videos) {
      const list = (byFile.get(f.id) ?? []).sort((x, y2) => (x.time_sec ?? 0) - (y2.time_sec ?? 0));
      room(70);
      section(`Kommentarer i videoen: ${f.name}`);
      if (!list.length) { text("Ingen kommentarer på videoen.", { size: 10, color: grey, gap: 6 }); continue; }
      for (const c of list) {
        room(40);
        const top = y;
        page.drawText(safe(timecode(c.time_sec ?? 0, true)), { x: L, y: top, size: 11, font: bold, color: black });
        text(c.body, { x: VX, size: 11 });
        text(`${c.author_name} · runde ${c.round} · ${label[c.status]}`, { x: VX, size: 8.5, color: grey, gap: 6 });
      }
    }
  }

  {
    // Bunntekst på første side
    const first = pdf.getPage(0);
    first.drawLine({ start: { x: L, y: 78 }, end: { x: R, y: 78 }, thickness: 1, color: black });
    wrap("Godkjenningen ble gitt via kundens personlige prosjektlenke i Pintrail. IP-adresse, enhet og tidspunkt ble lagret i det øyeblikket kunden trykket Godkjenn.", font, 8.5, R - L).forEach((ln, i) => first.drawText(ln, { x: L, y: 62 - i * 11.5, size: 8.5, font, color: grey }));
  }

  const bytes = await pdf.save();
  const file = `kvittering-${p.name.toLowerCase().replace(/[^a-z0-9æøå]+/gi, "-").replace(/^-|-$/g, "") || "prosjekt"}-${a.approved_at.slice(0, 10)}.pdf`;
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(file)}"; filename*=UTF-8''${encodeURIComponent(file)}`,
      "Cache-Control": "private, no-store",
    },
  });
}

// Lesbar beskrivelse av nettleseren, f.eks. «Safari på iPhone (iOS 18.7)».
function device(ua: string) {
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
  if (browser && os) return `${browser} på ${os}`;
  return browser || os || "Ukjent nettleser";
}
