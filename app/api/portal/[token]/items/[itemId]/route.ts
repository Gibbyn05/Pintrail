import { NextResponse, type NextRequest } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { clientProject, jsonError, safeFileName, touchClientActivity } from "@/lib/portal";
import type { FileRef } from "@/lib/types";

const MAX_FILE = 25 * 1024 * 1024;
const MAX_FILES_PER_ITEM = 20;

async function loadItem(token: string, itemId: string) {
  const project = await clientProject(token);
  if (!project) return { error: jsonError(404, "Fant ikke prosjektet.") };
  if (!/^[0-9a-f-]{36}$/i.test(itemId)) return { error: jsonError(404, "Fant ikke punktet.") };
  const { data } = await admin().from("checklist_items").select("*").eq("id", itemId).eq("project_id", project.id).maybeSingle();
  if (!data) return { error: jsonError(404, "Fant ikke punktet.") };
  return { project, item: data as { id: string; files: FileRef[]; kind: string } };
}

// Kunden lagrer tekst, markerer ferdig, ber om opplastingslenke eller registrerer/fjerner en fil.
export async function POST(req: NextRequest, ctx: RouteContext<"/api/portal/[token]/items/[itemId]">) {
  const { token, itemId } = await ctx.params;
  const r = await loadItem(token, itemId);
  if ("error" in r) return r.error;
  const { project, item } = r;
  const body = await req.json().catch(() => ({}));
  const db = admin();
  const now = new Date().toISOString();

  switch (body.op) {
    case "text": {
      const content = String(body.content ?? "").slice(0, 20000);
      await db.from("checklist_items").update({ content: content || null, updated_at: now }).eq("id", item.id);
      break;
    }
    case "done": {
      await db.from("checklist_items").update({ done: !!body.done, updated_at: now }).eq("id", item.id);
      break;
    }
    case "upload-url": {
      const size = Number(body.size);
      if (!Number.isFinite(size) || size <= 0 || size > MAX_FILE) return jsonError(400, "Filen kan være maks 25 MB.");
      if (item.files.length >= MAX_FILES_PER_ITEM) return jsonError(400, "Maks 20 filer per punkt.");
      const path = `${project.id}/${item.id}/${Date.now()}-${safeFileName(String(body.name ?? ""))}`;
      const { data, error } = await db.storage.from("content").createSignedUploadUrl(path);
      if (error || !data) return jsonError(500, "Kunne ikke starte opplastingen.");
      return NextResponse.json({ path: data.path, token: data.token });
    }
    case "file-added": {
      const path = String(body.path ?? "");
      if (!path.startsWith(`${project.id}/${item.id}/`)) return jsonError(400, "Ugyldig fil.");
      // Sjekk at filen faktisk ligger der, og hent ekte størrelse og type
      const folder = path.slice(0, path.lastIndexOf("/"));
      const name = path.slice(path.lastIndexOf("/") + 1);
      const { data: listed } = await db.storage.from("content").list(folder, { search: name, limit: 5 });
      const obj = listed?.find((o) => o.name === name);
      if (!obj) return jsonError(400, "Fant ikke filen. Prøv å laste opp igjen.");
      const meta = (obj.metadata ?? {}) as { size?: number; mimetype?: string };
      const ref: FileRef = {
        path,
        name: String(body.name ?? name).slice(0, 120),
        size: meta.size ?? 0,
        type: meta.mimetype ?? "application/octet-stream",
      };
      if (!item.files.some((f) => f.path === path)) {
        await db.from("checklist_items").update({ files: [...item.files, ref], updated_at: now }).eq("id", item.id);
      }
      break;
    }
    case "file-remove": {
      const path = String(body.path ?? "");
      if (!item.files.some((f) => f.path === path)) return jsonError(404, "Fant ikke filen.");
      await db.storage.from("content").remove([path]);
      await db.from("checklist_items").update({ files: item.files.filter((f) => f.path !== path), updated_at: now }).eq("id", item.id);
      break;
    }
    default:
      return jsonError(400, "Ukjent handling.");
  }

  await touchClientActivity(project.id);
  const { data: fresh } = await db.from("checklist_items").select("*").eq("id", item.id).single();
  return NextResponse.json({ item: fresh });
}
