"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { requireUser, getOwnProject, ownerProfile } from "@/lib/data";
import { admin } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email";
import { ClientInvite } from "@/emails/templates";
import { t } from "@/lib/i18n";
import { env } from "@/lib/env";
import { cleanEmails, emailList, MAX_EMAILS } from "@/lib/emails";
import type { Lang } from "@/lib/types";

export type FormState = { error?: string; ok?: string };

const str = (f: FormData, k: string, max = 300) => String(f.get(k) ?? "").trim().slice(0, max);
const lang = (v: string): Lang => (v === "en" ? "en" : "nb");

function cleanUrl(v: string): string | null | false {
  if (!v) return null;
  try {
    const u = new URL(/^https?:\/\//i.test(v) ? v : `https://${v}`);
    if (u.protocol !== "http:" && u.protocol !== "https:") return false;
    return u.toString();
  } catch {
    return false;
  }
}


function intIn(v: string, min: number, max: number, fallback: number) {
  const n = parseInt(v, 10);
  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
}

// ---------- Prosjekter ----------

export async function createProject(_: FormState, f: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const name = str(f, "name", 120);
  const client = str(f, "client_name", 120);
  const email = cleanEmails(str(f, "client_email", 2000));
  const staging = cleanUrl(str(f, "staging_url", 500));
  if (!name) return { error: "Gi prosjektet et navn." };
  if (!client) return { error: "Skriv inn navnet på kunden." };
  if (email === false) return { error: `En av e-postadressene ser ikke riktig ut (maks ${MAX_EMAILS}, skill dem med komma).` };
  if (staging === false) return { error: "Adressen til testsiden ser ikke riktig ut. Eksempel: https://test.kunde.no" };

  const { data, error } = await supabase
    .from("projects")
    .insert({
      owner_id: user.id,
      name,
      client_name: client,
      client_email: email,
      staging_url: staging,
      rounds_included: intIn(str(f, "rounds_included"), 0, 20, 2),
      language: lang(str(f, "language")),
    })
    .select("id")
    .single();
  if (error || !data) return { error: "Kunne ikke lage prosjektet. Prøv igjen." };

  const items = questions(f.get("items"));
  if (items.length) {
    await supabase.from("checklist_items").insert(
      items.map((it, i) => ({ project_id: data.id, page: it.page || "Generelt", title: it.title, hint: it.hint || null, kind: it.kind, sort: i })),
    );
  }
  redirect(`/dashboard/projects/${data.id}`);
}

export async function updateProject(_: FormState, f: FormData): Promise<FormState> {
  const id = str(f, "id", 40);
  await getOwnProject(id);
  const { supabase } = await requireUser();
  const name = str(f, "name", 120);
  const client = str(f, "client_name", 120);
  const email = cleanEmails(str(f, "client_email", 2000));
  const staging = cleanUrl(str(f, "staging_url", 500));
  if (!name || !client) return { error: "Prosjektnavn og kundens navn må fylles ut." };
  if (email === false) return { error: `En av e-postadressene ser ikke riktig ut (maks ${MAX_EMAILS}, skill dem med komma).` };
  if (staging === false) return { error: "Adressen til testsiden ser ikke riktig ut." };
  const { error } = await supabase
    .from("projects")
    .update({
      name,
      client_name: client,
      client_email: email,
      staging_url: staging,
      rounds_included: intIn(str(f, "rounds_included"), 0, 20, 2),
      reminder_days: intIn(str(f, "reminder_days"), 1, 30, 3),
      language: lang(str(f, "language")),
    })
    .eq("id", id);
  if (error) return { error: "Kunne ikke lagre endringene." };
  revalidatePath(`/dashboard/projects/${id}`, "layout");
  return { ok: "Lagret." };
}

export async function setArchived(id: string, archived: boolean) {
  await getOwnProject(id);
  const { supabase } = await requireUser();
  await supabase.from("projects").update({ status: archived ? "archived" : "active" }).eq("id", id);
  revalidatePath("/dashboard");
  revalidatePath(`/dashboard/projects/${id}`, "layout");
}

export async function deleteProject(id: string) {
  await getOwnProject(id);
  const { supabase } = await requireUser();
  // Slett filer først, så raden (kaskade tar resten)
  for (const bucket of ["content", "screenshots"]) {
    const { data } = await admin().storage.from(bucket).list(id, { limit: 1000 });
    const nested: string[] = [];
    for (const entry of data ?? []) {
      const { data: files } = await admin().storage.from(bucket).list(`${id}/${entry.name}`, { limit: 1000 });
      if (files?.length) nested.push(...files.map((x) => `${id}/${entry.name}/${x.name}`));
      else nested.push(`${id}/${entry.name}`);
    }
    if (nested.length) await admin().storage.from(bucket).remove(nested);
  }
  await supabase.from("projects").delete().eq("id", id);
  revalidatePath("/dashboard");
  redirect("/dashboard");
}

// ---------- Endringsrunder ----------

export async function startNextRound(id: string) {
  const p = await getOwnProject(id);
  const { supabase } = await requireUser();
  await supabase.from("projects").update({ current_round: p.current_round + 1 }).eq("id", id);
  revalidatePath(`/dashboard/projects/${id}`, "layout");
}

// ---------- Kunde-e-post ----------

export async function sendInvite(_: FormState, f: FormData): Promise<FormState> {
  const id = str(f, "id", 40);
  const p = await getOwnProject(id);
  const email = cleanEmails(str(f, "emails", 2000));
  if (email === null) return { error: "Skriv inn minst én e-postadresse." };
  if (email === false) return { error: `En av e-postadressene ser ikke riktig ut (maks ${MAX_EMAILS}, skill dem med komma).` };
  const { supabase, user } = await requireUser();
  // Husk adressene, så påminnelser og «rettet»-beskjeder går til de samme
  if (email !== p.client_email) {
    await supabase.from("projects").update({ client_email: email }).eq("id", id);
    revalidatePath(`/dashboard/projects/${id}`, "layout");
  }
  const profile = await ownerProfile(p.owner_id);
  const studio = profile.studio_name || "Webdesigneren din";
  const tr = t(p.language);
  const to = emailList(email);
  const { count: questions } = await supabase.from("checklist_items").select("id", { count: "exact", head: true }).eq("project_id", id);
  const hasQuestions = (questions ?? 0) > 0;
  const results = await Promise.all(to.map((addr) => sendEmail({
    to: addr,
    subject: tr.mailInviteSubject(studio, p.name),
    react: ClientInvite({ lang: p.language, studio, project: p.name, url: `${env.appUrl()}/k/${p.client_token}`, hasQuestions }),
    replyTo: user.email ?? undefined,
  })));
  const ok = to.filter((_, i) => results[i]);
  const failed = to.filter((_, i) => !results[i]);
  if (!ok.length) return { error: "E-posten ble ikke sendt. Sjekk at RESEND_API_KEY er satt." };
  if (failed.length) return { error: `Sendt til ${ok.join(", ")}, men ikke til ${failed.join(", ")}.` };
  return { ok: `Lenken er sendt til ${ok.join(", ")}.` };
}

// ---------- Sjekkliste ----------

export async function addChecklistItem(_: FormState, f: FormData): Promise<FormState> {
  const id = str(f, "project_id", 40);
  await getOwnProject(id);
  const { supabase } = await requireUser();
  const page = str(f, "page", 80) || "Generelt";
  const title = str(f, "title", 120);
  const kind = str(f, "kind");
  if (!title) return { error: "Skriv spørsmålet eller hva kunden skal levere." };
  const { count } = await supabase.from("checklist_items").select("id", { count: "exact", head: true }).eq("project_id", id);
  await supabase.from("checklist_items").insert({
    project_id: id,
    page,
    title,
    hint: str(f, "hint", 200) || null,
    kind: kind === "image" || kind === "file" ? kind : "text",
    sort: count ?? 0,
  });
  revalidatePath(`/dashboard/projects/${id}`, "layout");
  return { ok: "Lagt til." };
}

export async function deleteChecklistItem(projectId: string, itemId: string) {
  await getOwnProject(projectId);
  const { supabase } = await requireUser();
  const { data } = await supabase.from("checklist_items").select("files").eq("id", itemId).eq("project_id", projectId).maybeSingle();
  const paths = ((data?.files ?? []) as { path: string }[]).map((x) => x.path);
  if (paths.length) await admin().storage.from("content").remove(paths);
  await supabase.from("checklist_items").delete().eq("id", itemId).eq("project_id", projectId);
  revalidatePath(`/dashboard/projects/${projectId}`, "layout");
}

export async function toggleChecklistDone(projectId: string, itemId: string, done: boolean) {
  await getOwnProject(projectId);
  const { supabase } = await requireUser();
  await supabase.from("checklist_items").update({ done, updated_at: new Date().toISOString() }).eq("id", itemId).eq("project_id", projectId);
  revalidatePath(`/dashboard/projects/${projectId}`, "layout");
}

// ---------- Kommentarer ----------

export async function setCommentStatus(projectId: string, commentId: string, status: "open" | "resolved") {
  const p = await getOwnProject(projectId);
  const { supabase } = await requireUser();
  const { data: c } = await supabase
    .from("comments")
    .update({ status, resolved_at: status === "resolved" ? new Date().toISOString() : null })
    .eq("id", commentId)
    .eq("project_id", projectId)
    .select("author_role")
    .maybeSingle();
  if (c && status === "resolved" && c.author_role === "client" && p.client_email) {
    const profile = await ownerProfile(p.owner_id);
    await admin().rpc("bump_notification", { p_project: projectId, p_kind: "resolved", p_actor: profile.studio_name || "Webdesigneren" });
  }
  revalidatePath(`/dashboard/projects/${projectId}`, "layout");
}

// ---------- Innstillinger ----------

export async function updateProfile(_: FormState, f: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const studio = str(f, "studio_name", 80);
  if (!studio) return { error: "Skriv inn firmanavnet ditt." };
  const update: Record<string, unknown> = { studio_name: studio, language: lang(str(f, "language")) };

  const logo = f.get("logo");
  if (logo instanceof File && logo.size > 0) {
    if (logo.size > 2 * 1024 * 1024) return { error: "Logoen kan være maks 2 MB." };
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(logo.type)) return { error: "Logoen må være PNG, JPG, SVG eller WebP." };
    const ext = logo.type === "image/svg+xml" ? "svg" : logo.type.split("/")[1].replace("jpeg", "jpg");
    const path = `${user.id}/logo-${Date.now()}.${ext}`;
    const { error } = await admin().storage.from("logos").upload(path, logo, { contentType: logo.type, upsert: true });
    if (error) return { error: "Kunne ikke laste opp logoen." };
    update.logo_path = path;
  }
  if (f.get("remove_logo") === "on") update.logo_path = null;

  const { error } = await supabase.from("profiles").update(update).eq("id", user.id);
  if (error) return { error: "Kunne ikke lagre." };
  revalidatePath("/dashboard", "layout");
  return { ok: "Lagret." };
}

// Spørsmålene fra skjemaet for nytt prosjekt (JSON fra QuestionsEditor).
function questions(v: FormDataEntryValue | null) {
  let raw: unknown;
  try { raw = JSON.parse(typeof v === "string" ? v : "[]"); } catch { return []; }
  if (!Array.isArray(raw)) return [];
  const clip = (x: unknown, n: number) => (typeof x === "string" ? x.replace(/\s+/g, " ").trim().slice(0, n) : "");
  return raw.slice(0, 50).flatMap((r) => {
    const o = (r ?? {}) as Record<string, unknown>;
    const title = clip(o.title, 120);
    if (!title) return [];
    const kind = o.kind === "image" || o.kind === "file" ? o.kind : ("text" as const);
    return [{ page: clip(o.page, 80), title, hint: clip(o.hint, 200), kind }];
  });
}
