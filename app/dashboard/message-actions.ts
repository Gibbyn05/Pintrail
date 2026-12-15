"use server";
import { revalidatePath } from "next/cache";
import { getOwnProject, ownerProfile, requireUser } from "@/lib/data";
import { admin } from "@/lib/supabase/admin";
import { getUi } from "@/lib/uiLang";
import type { Message } from "@/lib/types";

export type MessageState = { error?: string; ok?: string; sent?: number };

// Selgeren svarer i prosjektets meldingstråd. Kunden får e-post samlet etter 10 minutter.
export async function sendOwnerMessage(prev: MessageState, f: FormData): Promise<MessageState> {
  const id = String(f.get("project_id") ?? "");
  const body = String(f.get("body") ?? "").trim().slice(0, 4000);
  const p = await getOwnProject(id);
  const { lang } = await getUi();
  const m = (nb: string, en: string) => (lang === "en" ? en : nb);
  if (!body) return { error: m("Skriv en melding først.", "Write a message first.") };
  const { supabase, user } = await requireUser();
  const profile = await ownerProfile(p.owner_id);
  const name = (profile.studio_name || user.email?.split("@")[0] || "Webdesigner").slice(0, 120);
  const { error } = await supabase.from("messages").insert({ project_id: id, author_role: "owner", author_name: name, author_id: user.id, body });
  if (error) return { error: m("Meldinger krever en databaseoppdatering (0005). Kjør SQL-en i Supabase først.", "Messages need a database update (0005). Run the SQL in Supabase first.") };
  await supabase.from("projects").update({ messages_read_at: new Date().toISOString() }).eq("id", id);
  if (p.client_email) await admin().rpc("bump_notification", { p_project: id, p_kind: "replies", p_actor: name });
  revalidatePath(`/dashboard/projects/${id}`, "layout");
  revalidatePath("/dashboard");
  return { sent: (prev.sent ?? 0) + 1 };
}

// Nye meldinger siden «after» (brukes for å oppdatere tråden uten å laste siden på nytt)
export async function newMessages(projectId: string, after: string) {
  const { supabase } = await requireUser();
  let q = supabase.from("messages").select("id, author_role, author_name, body, created_at").eq("project_id", projectId).order("created_at", { ascending: true }).limit(200);
  if (after) q = q.gt("created_at", after);
  const { data } = await q;
  const rows = (data ?? []) as Message[];
  // Tråden er åpen hos selgeren, så nye meldinger fra kunden er lest
  if (rows.some((m) => m.author_role === "client")) {
    await supabase.from("projects").update({ messages_read_at: new Date().toISOString() }).eq("id", projectId);
  }
  return rows;
}
