import { NextResponse, type NextRequest } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { clientProject, jsonError, touchClientActivity } from "@/lib/portal";
import { MAX_PROJECT_FILES, registerUpload, removeFile, startUpload, type ProjectFile } from "@/lib/files";

// Kunden laster opp eller fjerner egne filer under «Filer».
export async function POST(req: NextRequest, ctx: RouteContext<"/api/portal/[token]/files">) {
  const { token } = await ctx.params;
  const project = await clientProject(token);
  if (!project) return jsonError(404, "Fant ikke prosjektet.");
  const en = project.language === "en";
  const body = await req.json().catch(() => ({}));
  const db = admin();

  switch (body.op) {
    case "upload-url": {
      const { count } = await db.from("project_files").select("id", { count: "exact", head: true }).eq("project_id", project.id);
      if ((count ?? 0) >= MAX_PROJECT_FILES) return jsonError(400, en ? "This project has too many files." : "Prosjektet har for mange filer.");
      const r = await startUpload(project.id, String(body.name ?? ""), Number(body.size));
      if ("error" in r) return jsonError(400, r.error === "size" ? (en ? "Files can be at most 25 MB." : "Filen kan være maks 25 MB.") : (en ? "Could not start the upload." : "Kunne ikke starte opplastingen."));
      return NextResponse.json(r);
    }
    case "file-added": {
      const r = await registerUpload(project, String(body.path ?? ""), String(body.name ?? ""), "client", String(body.uploader ?? project.client_name ?? ""));
      if ("error" in r) return jsonError(400, en ? "The upload failed. Try again." : "Opplastingen feilet. Prøv igjen.");
      await touchClientActivity(project.id);
      const { data } = await db.storage.from("content").createSignedUrl(r.file.path, 3600);
      return NextResponse.json({ file: { ...r.file, url: data?.signedUrl ?? null } });
    }
    case "file-remove": {
      const { data } = await db.from("project_files").select("id, path").eq("id", String(body.id ?? "")).eq("project_id", project.id).eq("role", "client").maybeSingle();
      if (!data) return jsonError(404, en ? "File not found." : "Fant ikke filen.");
      await removeFile(data as Pick<ProjectFile, "id" | "path">);
      return NextResponse.json({ ok: true });
    }
    default:
      return jsonError(400, "Ukjent handling.");
  }
}
