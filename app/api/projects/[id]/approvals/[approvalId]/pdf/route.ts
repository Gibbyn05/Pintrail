import { NextResponse, type NextRequest } from "next/server";
import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import { getUser } from "@/lib/supabase/server";
import { ownerProfile } from "@/lib/data";
import { formatDateTime } from "@/lib/i18n";
import type { Approval, Project } from "@/lib/types";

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
  const page = pdf.addPage([595.28, 841.89]); // A4
  const font = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const black = rgb(0, 0, 0);
  const grey = rgb(0.35, 0.35, 0.33);
  const cream = rgb(1, 0.992, 0.949);
  page.drawRectangle({ x: 0, y: 0, width: 595.28, height: 841.89, color: cream });

  // Standardfontene i pdf-lib støtter WinAnsi (æøå er med). Fjern tegn utenfor.
  const safe = (s: string) => s.replace(/[^\x20-\x7E -ÿ–—‘’“”…]/g, "?");
  let y = 780;
  const line = (label: string, value: string) => {
    page.drawText(safe(label), { x: 56, y, size: 10, font, color: grey });
    page.drawText(safe(value), { x: 200, y, size: 12, font: bold, color: black, maxWidth: 340 });
    y -= 30;
  };

  page.drawText(safe(profile.studio_name || "Pintrail"), { x: 56, y, size: 14, font: bold, color: black });
  y -= 60;
  page.drawText("Kvittering for godkjenning", { x: 56, y, size: 26, font: bold, color: black });
  y -= 24;
  page.drawText(safe(`Prosjekt: ${p.name}`), { x: 56, y, size: 12, font, color: grey });
  y -= 50;

  // Stempel
  page.drawRectangle({ x: 56, y: y - 46, width: 200, height: 58, borderColor: black, borderWidth: 3, color: rgb(1, 1, 1) });
  page.drawText("GODKJENT", { x: 76, y: y - 26, size: 26, font: bold, color: black });
  y -= 100;

  line("Gjelder", a.page_path ? `Siden ${a.page_path}` : "Hele nettsiden");
  line("Godkjent av", a.approver_name);
  line("Tidspunkt", `${formatDateTime(a.approved_at, "nb")} (norsk tid)`);
  line("Endringsrunde", `${a.round} av ${p.rounds_included} avtalte${a.round > p.rounds_included ? " (tilleggsarbeid)" : ""}`);
  line("Kunde", p.client_name + (p.client_email ? ` <${p.client_email}>` : ""));
  if (p.staging_url) line("Testside", p.staging_url);
  if (a.ip) line("IP-adresse", a.ip);
  if (a.user_agent) line("Nettleser", a.user_agent.slice(0, 90));
  line("Kvitterings-ID", a.id);

  page.drawLine({ start: { x: 56, y: 90 }, end: { x: 539, y: 90 }, thickness: 1, color: black });
  page.drawText(safe("Godkjenningen ble gitt via kundens hemmelige prosjektlenke i Pintrail."), { x: 56, y: 70, size: 9, font, color: grey });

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
