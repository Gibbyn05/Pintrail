"use server";
import { revalidatePath } from "next/cache";
import { getOwnProject, requireUser } from "@/lib/data";
import { getWorkspace } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { DONE_PHASE } from "@/lib/phases";

export type ProgressState = { error?: string; ok?: string };

const DATE = /^\d{4}-\d{2}-\d{2}$/;
const day = (v: FormDataEntryValue | null) => {
  const s = String(v ?? "").trim();
  return DATE.test(s) ? s : null;
};

async function msg() {
  const { lang } = await getUi();
  return (nb: string, en: string) => (lang === "en" ? en : nb);
}
const needsUpdate = (m: Awaited<ReturnType<typeof msg>>) =>
  m("Fremdrift krever en databaseoppdatering (0004). Kjør SQL-en i Supabase først.", "Progress needs a database update (0004). Run the SQL in Supabase first.");

export async function setPhase(projectId: string, phase: number): Promise<ProgressState> {
  await getOwnProject(projectId);
  const m = await msg();
  const next = Math.min(DONE_PHASE, Math.max(0, Math.round(phase)));
  const { supabase } = await requireUser();
  // Ny fase = ny frist; den gamle gjelder ikke lenger
  const { error } = await supabase.from("projects").update({ phase: next, phase_due: null }).eq("id", projectId);
  if (error) return { error: needsUpdate(m) };
  revalidatePath("/dashboard", "layout");
  return {};
}

export async function saveDates(_: ProgressState, f: FormData): Promise<ProgressState> {
  const id = String(f.get("project_id") ?? "");
  await getOwnProject(id);
  const m = await msg();
  const { supabase } = await requireUser();
  const { error } = await supabase.from("projects").update({ phase_due: day(f.get("phase_due")), launch_date: day(f.get("launch_date")) }).eq("id", id);
  if (error) return { error: needsUpdate(m) };
  revalidatePath("/dashboard", "layout");
  return { ok: m("Lagret.", "Saved.") };
}

export async function addFollowup(_: ProgressState, f: FormData): Promise<ProgressState> {
  const m = await msg();
  const ws = await getWorkspace();
  const title = String(f.get("title") ?? "").trim().slice(0, 200);
  const due = day(f.get("due_date"));
  const projectId = String(f.get("project_id") ?? "") || null;
  if (!title) return { error: m("Skriv hva du skal følge opp.", "Write what to follow up.") };
  if (!due) return { error: m("Velg en dato.", "Pick a date.") };
  if (projectId) await getOwnProject(projectId);
  const { supabase } = await requireUser();
  const { error } = await supabase.from("followups").insert({ owner_id: ws.ownerId, project_id: projectId, title, due_date: due, created_by: ws.userId });
  if (error) return { error: needsUpdate(m) };
  revalidatePath("/dashboard");
  return { ok: m("Lagt til.", "Added.") };
}

export async function completeFollowup(id: string): Promise<ProgressState> {
  const { supabase } = await requireUser();
  await supabase.from("followups").update({ done_at: new Date().toISOString() }).eq("id", id);
  revalidatePath("/dashboard");
  return {};
}

export async function markInboxSeen(): Promise<ProgressState> {
  const { supabase, user } = await requireUser();
  const m = await msg();
  const { error } = await supabase.from("profiles").update({ inbox_seen_at: new Date().toISOString() }).eq("id", user.id);
  if (error) return { error: needsUpdate(m) };
  revalidatePath("/dashboard");
  return {};
}
