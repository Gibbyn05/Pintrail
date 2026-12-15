import { NextResponse, type NextRequest } from "next/server";
import { clientProject, jsonError, touchClientActivity } from "@/lib/portal";
import { admin } from "@/lib/supabase/admin";

const COLS = "id, author_role, author_name, body, created_at";

// Kunden henter tråden (brukes for å se nye svar uten å laste siden på nytt)
export async function GET(req: NextRequest, ctx: RouteContext<"/api/portal/[token]/messages">) {
  const { token } = await ctx.params;
  const project = await clientProject(token);
  if (!project) return jsonError(404, "Fant ikke prosjektet.");
  const after = req.nextUrl.searchParams.get("after");
  let q = admin().from("messages").select(COLS).eq("project_id", project.id).order("created_at", { ascending: true }).limit(500);
  if (after && !Number.isNaN(Date.parse(after))) q = q.gt("created_at", after);
  const { data } = await q;
  return NextResponse.json({ messages: data ?? [] }, { headers: { "Cache-Control": "no-store" } });
}

// Kunden skriver en melding. Selgeren får e-post samlet etter 10 minutter.
export async function POST(req: NextRequest, ctx: RouteContext<"/api/portal/[token]/messages">) {
  const { token } = await ctx.params;
  const project = await clientProject(token);
  if (!project) return jsonError(404, "Fant ikke prosjektet.");
  const en = project.language === "en";
  const b = await req.json().catch(() => ({}));
  const name = String(b.name ?? "").trim().slice(0, 120);
  const body = String(b.body ?? "").trim().slice(0, 4000);
  if (name.length < 2) return jsonError(400, en ? "Write your name." : "Skriv navnet ditt.");
  if (!body) return jsonError(400, en ? "Write a message first." : "Skriv en melding først.");
  const db = admin();
  // Enkel vern mot misbruk av lenken
  const since = new Date(Date.now() - 10 * 60 * 1000).toISOString();
  const { count } = await db.from("messages").select("id", { count: "exact", head: true }).eq("project_id", project.id).eq("author_role", "client").gt("created_at", since);
  if ((count ?? 0) >= 20) return jsonError(429, en ? "Too many messages in a short time. Try again in a few minutes." : "Mange meldinger på kort tid. Prøv igjen om noen minutter.");
  const { data, error } = await db.from("messages").insert({ project_id: project.id, author_role: "client", author_name: name, body }).select(COLS).single();
  if (error || !data) return jsonError(500, en ? "Could not send. Try again." : "Klarte ikke å sende. Prøv igjen.");
  await db.rpc("bump_notification", { p_project: project.id, p_kind: "messages", p_actor: name });
  await touchClientActivity(project.id);
  return NextResponse.json({ message: data });
}
