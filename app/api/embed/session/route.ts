import type { NextRequest } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { ownerProfile, logoUrl } from "@/lib/data";
import { embedAuth, fail, json, preflight } from "@/lib/embed";

export const OPTIONS = preflight;

// Alt panelet trenger for å starte: rolle, merkevare og lappene i prosjektet.
export async function GET(req: NextRequest) {
  const sp = req.nextUrl.searchParams;
  const auth = await embedAuth(sp.get("token"), sp.get("key"));
  if (!auth) return fail(404, "Lenken er ugyldig for denne siden.");
  const { project: p, role } = auth;
  const profile = await ownerProfile(p.owner_id);
  const cols = "id, round, author_role, author_name, body, priority, status, page_path, selector, text_snippet, text_before, text_after, x_pct, y_pct, viewport_w, device, created_at";
  const fileId = sp.get("file");
  const db = admin();
  // Lapper på filer (bilder og PDF) hører til gjennomgangssiden og vises ikke i panelet på nettsiden.
  // Før databaseoppdateringen 0008 er kjørt finnes ikke kolonnen file_id, og alle lapper hører til nettsiden.
  let q = db.from("comments").select(`${cols}, file_id, page_no, time_sec`).eq("project_id", p.id);
  q = fileId && /^[0-9a-f-]{36}$/i.test(fileId) ? q.eq("file_id", fileId) : q.is("file_id", null);
  const first = await q.order("created_at", { ascending: true }).limit(1000);
  let comments: unknown[] | null = first.data;
  if (first.error && !fileId) {
    ({ data: comments } = await db.from("comments").select(cols).eq("project_id", p.id).order("created_at", { ascending: true }).limit(1000));
  }
  return json({
    role,
    me: role === "client" ? p.client_name : profile.studio_name || "Selger",
    studio: profile.studio_name || "",
    logo: await logoUrl(profile.logo_path),
    lang: role === "owner" ? profile.language : p.language,
    round: p.current_round,
    roundsIncluded: p.rounds_included,
    comments: comments ?? [],
  });
}
