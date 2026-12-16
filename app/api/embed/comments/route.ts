import type { NextRequest } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { ownerProfile } from "@/lib/data";
import { embedAuth, fail, json, preflight, readBody } from "@/lib/embed";

export const OPTIONS = preflight;

const PRIOS = ["low", "mid", "high"];
const DEVICES = ["mobile", "tablet", "desktop"];
const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : null);
const n = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : null);
const clamp01 = (v: number | null) => (v === null ? null : Math.min(1, Math.max(0, v)));

// op: "create" | "status" | "delete"
export async function POST(req: NextRequest) {
  const b = await readBody(req);
  const auth = await embedAuth(b.token, b.key);
  if (!auth) return fail(404, "Lenken er ugyldig for denne siden.");
  const { project: p, role } = auth;
  const db = admin();

  if (b.op === "create") {
    const body = (s(b.body, 2000) ?? "").trim();
    if (!body) return fail(400, "Skriv en kommentar.");
    // Lapp på en fil (bilde eller PDF) i stedet for en side på nettsiden
    let fileId: string | null = null;
    let pageUrl = s(b.page_url, 2000);
    let pagePath = "/";
    if (b.file_id) {
      fileId = String(b.file_id);
      const { data: file } = await db.from("review_files").select("id, name").eq("id", fileId).eq("project_id", p.id).maybeSingle();
      if (!file) return fail(404, "Fant ikke filen.");
      pageUrl = `file:${file.id}`;
      pagePath = `${p.language === "en" ? "File" : "Fil"}: ${String(file.name).slice(0, 120)}`;
    } else {
      if (!pageUrl) return fail(400, "Mangler side.");
      try { pagePath = new URL(pageUrl).pathname.replace(/\/+$/, "") || "/"; } catch { return fail(400, "Ugyldig side."); }
    }

    // Enkel bremse mot misbruk
    const since = new Date(Date.now() - 60 * 60 * 1000).toISOString();
    const { count } = await db.from("comments").select("id", { count: "exact", head: true }).eq("project_id", p.id).gte("created_at", since);
    if ((count ?? 0) > 300) return fail(429, "For mange kommentarer på kort tid. Prøv igjen senere.");

    const profile = role === "owner" ? await ownerProfile(p.owner_id) : null;
    const clientName = (s(b.author_name, 80) ?? "").replace(/\s+/g, " ").trim();
    if (role === "client" && !clientName) return fail(400, "Skriv navnet ditt.");
    const author = role === "client" ? clientName : profile?.studio_name || "Selger";
    const { data: row, error } = await db
      .from("comments")
      .insert({
        project_id: p.id,
        round: p.current_round,
        author_role: role,
        author_name: author,
        body,
        priority: PRIOS.includes(String(b.priority)) ? b.priority : "mid",
        page_url: pageUrl!,
        page_path: pagePath.slice(0, 500),
        ...(fileId ? { file_id: fileId, page_no: Math.max(1, Math.min(2000, Math.round(n(b.page_no) ?? 1))) } : {}),
        ...(fileId && n(b.time_sec) !== null ? { time_sec: Math.round(Math.min(86400, Math.max(0, n(b.time_sec)!)) * 1000) / 1000 } : {}),
        selector: s(b.selector, 1000),
        text_snippet: s(b.text_snippet, 300),
        text_before: s(b.text_before, 60),
        text_after: s(b.text_after, 60),
        x_pct: clamp01(n(b.x_pct)),
        y_pct: clamp01(n(b.y_pct)),
        viewport_w: n(b.viewport_w) === null ? null : Math.round(n(b.viewport_w)!),
        device: DEVICES.includes(String(b.device)) ? b.device : null,
        user_agent: s(req.headers.get("user-agent"), 300),
      })
      .select("*")
      .single();
    if (error || !row) return fail(500, "Kunne ikke lagre kommentaren.");

    // Skjermbilde av området (valgfritt)
    const shot = s(b.screenshot, 2_800_000);
    const m = shot?.match(/^data:image\/(jpeg|png|webp);base64,([A-Za-z0-9+/=]+)$/);
    if (m) {
      const bytes = Buffer.from(m[2], "base64");
      if (bytes.length <= 2_000_000) {
        const path = `${p.id}/${row.id}.${m[1] === "jpeg" ? "jpg" : m[1]}`;
        const up = await db.storage.from("screenshots").upload(path, bytes, { contentType: `image/${m[1]}`, upsert: true });
        if (!up.error) await db.from("comments").update({ screenshot_path: path }).eq("id", row.id);
      }
    }

    if (role === "client") {
      await db.rpc("bump_notification", { p_project: p.id, p_kind: "comments", p_actor: author });
      await db.from("projects").update({ last_client_activity_at: new Date().toISOString() }).eq("id", p.id);
    }
    return json({ comment: row });
  }

  if (b.op === "status") {
    if (role !== "owner") return fail(403, "Bare selgeren kan endre status.");
    const status = b.status === "resolved" ? "resolved" : b.status === "in_progress" ? "in_progress" : "open";
    const { data: row } = await db
      .from("comments")
      .update({ status, resolved_at: status === "resolved" ? new Date().toISOString() : null })
      .eq("id", String(b.id))
      .eq("project_id", p.id)
      .select("id, author_role, status")
      .maybeSingle();
    if (!row) return fail(404, "Fant ikke kommentaren.");
    if (status === "resolved" && row.author_role === "client" && p.client_email) {
      const profile = await ownerProfile(p.owner_id);
      await db.rpc("bump_notification", { p_project: p.id, p_kind: "resolved", p_actor: profile.studio_name || "Webdesigneren" });
    }
    return json({ comment: row });
  }

  if (b.op === "delete") {
    // Selgeren kan slette alt; kunden bare egne, åpne lapper
    let q = db.from("comments").delete().eq("id", String(b.id)).eq("project_id", p.id);
    if (role === "client") q = q.eq("author_role", "client").eq("status", "open");
    const { data: rows } = await q.select("id, screenshot_path");
    if (!rows?.length) return fail(404, "Fant ikke kommentaren.");
    const paths = rows.map((r) => r.screenshot_path).filter(Boolean) as string[];
    if (paths.length) await db.storage.from("screenshots").remove(paths);
    return json({ ok: true });
  }

  return fail(400, "Ukjent handling.");
}
