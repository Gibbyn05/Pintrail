import { NextResponse, type NextRequest } from "next/server";
import { getUser } from "@/lib/supabase/server";
import { ownerProfile } from "@/lib/data";
import { approvalReceipt, receiptFileName } from "@/lib/approvalReceipt";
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

  // Lapper på video, med tidspunkt i videoen (status slik den er nå)
  const { data: vfiles } = await supabase.from("review_files").select("id, name, kind").eq("project_id", id).eq("kind", "video").order("created_at", { ascending: true });
  const videos = ((vfiles ?? []) as Pick<ReviewFile, "id" | "name" | "kind">[]).filter((f) => !a.page_path || f.name === a.page_path);
  const byFile = new Map<string, Pick<Comment, "author_name" | "body" | "status" | "time_sec" | "round">[]>();
  if (videos.length) {
    const { data: crows } = await supabase.from("comments").select("file_id, author_name, body, status, time_sec, round").in("file_id", videos.map((f) => f.id)).not("time_sec", "is", null);
    for (const c of (crows ?? []) as (Pick<Comment, "author_name" | "body" | "status" | "time_sec" | "round"> & { file_id: string })[]) {
      byFile.set(c.file_id, [...(byFile.get(c.file_id) ?? []), c]);
    }
  }

  const bytes = await approvalReceipt({
    project: p,
    approval: a,
    studio: profile.studio_name,
    videos: videos.map((f) => ({ name: f.name, comments: byFile.get(f.id) ?? [] })),
  });
  const file = receiptFileName(p, a);
  return new NextResponse(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${encodeURIComponent(file)}"; filename*=UTF-8''${encodeURIComponent(file)}`,
      "Cache-Control": "private, no-store",
    },
  });
}
