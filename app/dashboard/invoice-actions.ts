"use server";
import { revalidatePath } from "next/cache";
import { getOwnProject, requireUser } from "@/lib/data";
import { getUi } from "@/lib/uiLang";
import type { InvoiceStatus } from "@/lib/invoices";

export type InvoiceState = { error?: string; ok?: string; added?: number };
const STATUSES: InvoiceStatus[] = ["planned", "sent", "paid"];

async function msg() {
  const { lang } = await getUi();
  return (nb: string, en: string) => (lang === "en" ? en : nb);
}
const needsUpdate = (m: Awaited<ReturnType<typeof msg>>) =>
  m("Fakturaer krever en databaseoppdatering (0006). Kjør SQL-en i Supabase først.", "Invoices need a database update (0006). Run the SQL in Supabase first.");

function refresh(projectId?: string) {
  revalidatePath("/dashboard", "layout");
  if (projectId) revalidatePath(`/dashboard/projects/${projectId}`, "layout");
}

export async function addInvoice(prev: InvoiceState, f: FormData): Promise<InvoiceState> {
  const m = await msg();
  const projectId = String(f.get("project_id") ?? "");
  if (!projectId) return { error: m("Velg et prosjekt.", "Pick a project.") };
  const p = await getOwnProject(projectId);
  const title = String(f.get("title") ?? "").trim().slice(0, 120);
  // Godta «12 500», «12500,50» og «12.500»
  const raw = String(f.get("amount") ?? "").replace(/\s|kr/gi, "");
  const amount = Number(/,\d{1,2}$/.test(raw) ? raw.replace(/\./g, "").replace(",", ".") : raw.replace(/[.,](?=\d{3}\b)/g, ""));
  const due = String(f.get("due_date") ?? "");
  const status = STATUSES.includes(f.get("status") as InvoiceStatus) ? (f.get("status") as InvoiceStatus) : "planned";
  const note = String(f.get("note") ?? "").trim().slice(0, 500) || null;
  if (!title) return { error: m("Skriv hva fakturaen gjelder.", "Write what the invoice is for.") };
  if (!Number.isFinite(amount) || amount < 0 || amount > 1e10) return { error: m("Skriv et gyldig beløp, for eksempel 12 500.", "Enter a valid amount, for example 12500.") };
  const { supabase, user } = await requireUser();
  const { error } = await supabase.from("invoices").insert({
    owner_id: p.owner_id, project_id: projectId, title, amount, note, status,
    due_date: /^\d{4}-\d{2}-\d{2}$/.test(due) ? due : null,
    paid_at: status === "paid" ? new Date().toISOString() : null,
    created_by: user.id,
  });
  if (error) return { error: needsUpdate(m) };
  refresh(projectId);
  return { added: (prev.added ?? 0) + 1, ok: m("Lagt til.", "Added.") };
}

export async function setInvoiceStatus(id: string, status: InvoiceStatus) {
  if (!STATUSES.includes(status)) return { error: "?" };
  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("invoices")
    .update({ status, paid_at: status === "paid" ? new Date().toISOString() : null })
    .eq("id", id).select("project_id").maybeSingle();
  if (error) return { error: needsUpdate(await msg()) };
  refresh(data?.project_id);
  return {};
}

export async function deleteInvoice(id: string) {
  const { supabase } = await requireUser();
  const { data } = await supabase.from("invoices").delete().eq("id", id).select("project_id").maybeSingle();
  refresh(data?.project_id);
  return {};
}
