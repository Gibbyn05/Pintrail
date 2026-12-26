"use server";
import { blockedField, blockedNameMessage } from "@/lib/moderation";
import { revalidatePath } from "next/cache";
import { badgeUrl } from "@/lib/badge";
import { redirect } from "next/navigation";
import { requireUser, getOwnProject, ownerProfile, clientBase } from "@/lib/data";
import { getWorkspace, activeProjectCount, teamPeople } from "@/lib/workspace";
import { admin } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email";
import { ClientInvite } from "@/emails/templates";
import { claimQuestionBatch, mailQuestions, pendingQuestionCount } from "@/lib/questionNotice";
import { studioName, t } from "@/lib/i18n";
import { saveMailLang } from "@/lib/mailLang";
import { env } from "@/lib/env";
import { cleanEmails, emailList, MAX_EMAILS } from "@/lib/emails";
import { firstBadEmail, isPlaceholderName } from "@/lib/emailCheck";
import { clearStagingAuth, saveStagingAuth } from "@/lib/secrets";
import type { CommentStatus, Lang } from "@/lib/types";
import { getUi } from "@/lib/uiLang";
import { cookies } from "next/headers";
import { ui, UI_COOKIE } from "@/lib/ui";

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
  const { supabase } = await requireUser();
  const ws = await getWorkspace();
  const name = str(f, "name", 120);
  const client = str(f, "client_name", 120);
  const email = cleanEmails(str(f, "client_email", 2000));
  const kind = str(f, "kind", 10) === "files" ? "files" : "website";
  const staging = kind === "files" ? null : cleanUrl(str(f, "staging_url", 500));
  const { lang: uiLang, tr } = await getUi();
  if ((await activeProjectCount(ws.ownerId)) >= ws.limits.projects) return { error: limitMsg(uiLang, ws.limits.projects) };
  if (!name) return { error: tr.errProjectName };
  if (!client) return { error: tr.errClientName };
  if (isPlaceholderName(client)) return { error: tr.errPlaceholderName };
  if (blockedField({ name, client })) return { error: blockedNameMessage(uiLang === "en") };
  if (email === false) return { error: tr.errEmails(MAX_EMAILS) };
  const badEmail = await firstBadEmail(emailList(email));
  if (badEmail) return { error: tr.errClientEmail(badEmail.email, badEmail.problem) };
  if (staging === false) return { error: tr.errStaging };
  const folderId = /^[0-9a-f-]{36}$/i.test(str(f, "folder_id", 40)) ? str(f, "folder_id", 40) : null;

  const { data, error } = await supabase
    .from("projects")
    .insert({
      owner_id: ws.ownerId,
      name,
      client_name: client,
      client_email: email,
      staging_url: staging,
      kind,
      rounds_included: intIn(str(f, "rounds_included"), 0, 20, 2),
      language: lang(str(f, "language")),
      ...(folderId ? { folder_id: folderId } : {}),
    })
    .select("id")
    .single();
  if (error?.message?.includes("project_limit")) return { error: limitMsg(uiLang, ws.limits.projects) };
  if (error?.message?.includes("invalid_folder")) return { error: uiLang === "en" ? "That folder doesn't exist." : "Mappen finnes ikke." };
  if (error || !data) return { error: tr.errCreateProject };

  const authErr = kind === "files" ? null : await applyStagingAuth(data.id, f);
  if (authErr) redirect(`/dashboard/projects/${data.id}/innstillinger`);

  const items = questions(f.get("items"));
  if (items.length) {
    await supabase.from("checklist_items").insert(
      items.map((it, i) => ({ project_id: data.id, page: it.page || generalPage(lang(str(f, "language"))), title: it.title, hint: it.hint || null, kind: it.kind, sort: i })),
    );
  }
  redirect(kind === "files" ? `/dashboard/projects/${data.id}/skisser` : `/dashboard/projects/${data.id}`);
}

export async function updateProject(_: FormState, f: FormData): Promise<FormState> {
  const id = str(f, "id", 40);
  await getOwnProject(id);
  const { supabase } = await requireUser();
  const name = str(f, "name", 120);
  const client = str(f, "client_name", 120);
  const email = cleanEmails(str(f, "client_email", 2000));
  const hasUrl = f.has("staging_url");
  const staging = hasUrl ? cleanUrl(str(f, "staging_url", 500)) : undefined;
  const { tr } = await getUi();
  if (!name || !client) return { error: tr.errNameClient };
  if (isPlaceholderName(client)) return { error: tr.errPlaceholderName };
  if (blockedField({ name, client })) return { error: blockedNameMessage((await getUi()).lang === "en") };
  if (email === false) return { error: tr.errEmails(MAX_EMAILS) };
  const badEmail = await firstBadEmail(emailList(email));
  if (badEmail) return { error: tr.errClientEmail(badEmail.email, badEmail.problem) };
  if (staging === false) return { error: tr.errStaging };
  const folderField = f.has("folder_id") ? str(f, "folder_id", 40) : undefined;
  const { error } = await supabase
    .from("projects")
    .update({
      ...(folderField === undefined ? {} : { folder_id: /^[0-9a-f-]{36}$/i.test(folderField) ? folderField : null }),
      name,
      client_name: client,
      client_email: email,
      ...(staging === undefined ? {} : { staging_url: staging }),
      rounds_included: intIn(str(f, "rounds_included"), 0, 20, 2),
      reminder_days: intIn(str(f, "reminder_days"), 1, 30, 3),
      language: lang(str(f, "language")),
    })
    .eq("id", id);
  if (error) return { error: tr.errSave };
  const authErr = await applyStagingAuth(id, f);
  if (authErr) return { error: authErr };
  revalidatePath(`/dashboard/projects/${id}`, "layout");
  return { ok: tr.saved };
}

// Brukernavn og passord til en passordbeskyttet testside (HTTP-innlogging).
// Tomt passord beholder det som er lagret. «Fjern» sletter innloggingen.
async function applyStagingAuth(projectId: string, f: FormData): Promise<string | null> {
  const { lang: l } = await getUi();
  const en = l === "en";
  if (f.get("auth_clear")) { await clearStagingAuth(projectId); return null; }
  const user = str(f, "auth_user", 200);
  const pass = String(f.get("auth_pass") ?? "").slice(0, 200);
  if (!user && !pass) return null;
  if (!user) return en ? "Enter the username for the password-protected site." : "Skriv inn brukernavnet til den passordbeskyttede siden.";
  if (/[:\u0000-\u001f]/.test(user)) return en ? "The username can't contain a colon." : "Brukernavnet kan ikke inneholde kolon.";
  const r = await saveStagingAuth(projectId, user, pass || null);
  if (r.error === "pass") return en ? "Enter the password too." : "Skriv inn passordet også.";
  if (r.error) return en ? "Password-protected sites need a database update (0008). Run the SQL in Supabase first." : "Passordbeskyttede sider krever en databaseoppdatering (0008). Kjør SQL-en i Supabase først.";
  return null;
}

export async function setArchived(id: string, archived: boolean) {
  await getOwnProject(id);
  const { supabase } = await requireUser();
  const { error } = await supabase.from("projects").update({ status: archived ? "archived" : "active" }).eq("id", id);
  // Grensen for aktive prosjekter: gjenåpning stoppes, og brukeren sendes til abonnementet.
  if (error?.message?.includes("project_limit")) redirect("/dashboard/abonnement?grense=1");
  revalidatePath("/dashboard", "layout");
  revalidatePath(`/dashboard/projects/${id}`, "layout");
}

// ---------- Mapper ----------

const UUID = /^[0-9a-f-]{36}$/i;

export async function createFolder(_: FormState, f: FormData): Promise<FormState> {
  const { supabase } = await requireUser();
  const ws = await getWorkspace();
  const { lang: l } = await getUi();
  const name = str(f, "name", 80);
  if (!name) return { error: l === "en" ? "Give the folder a name." : "Gi mappen et navn." };
  if (blockedField({ name })) return { error: blockedNameMessage(l === "en") };
  const { error } = await supabase.from("project_folders").insert({ owner_id: ws.ownerId, name });
  if (error) return { error: l === "en" ? "Couldn't create the folder. Try again." : "Kunne ikke lage mappen. Prøv igjen." };
  revalidatePath("/dashboard/prosjekter");
  return { ok: "" };
}

export async function renameFolder(id: string, name: string): Promise<FormState> {
  const { supabase } = await requireUser();
  const { lang: l } = await getUi();
  const clean = name.trim().slice(0, 80);
  if (!UUID.test(id) || !clean) return { error: l === "en" ? "Give the folder a name." : "Gi mappen et navn." };
  if (blockedField({ clean })) return { error: blockedNameMessage(l === "en") };
  const { error } = await supabase.from("project_folders").update({ name: clean }).eq("id", id);
  if (error) return { error: l === "en" ? "Couldn't save." : "Kunne ikke lagre." };
  revalidatePath("/dashboard/prosjekter");
  return {};
}

// Prosjektene i mappen havner utenfor mapper (databasen nuller folder_id).
export async function deleteFolder(id: string): Promise<FormState> {
  const { supabase } = await requireUser();
  const { lang: l } = await getUi();
  if (!UUID.test(id)) return { error: l === "en" ? "Couldn't delete." : "Kunne ikke slette." };
  const { error } = await supabase.from("project_folders").delete().eq("id", id);
  if (error) return { error: l === "en" ? "Couldn't delete." : "Kunne ikke slette." };
  revalidatePath("/dashboard/prosjekter");
  return {};
}

export async function moveProject(projectId: string, folderId: string): Promise<FormState> {
  await getOwnProject(projectId);
  const { supabase } = await requireUser();
  const { lang: l } = await getUi();
  const target = UUID.test(folderId) ? folderId : null;
  const { error } = await supabase.from("projects").update({ folder_id: target }).eq("id", projectId);
  if (error) return { error: l === "en" ? "Couldn't move the project." : "Kunne ikke flytte prosjektet." };
  revalidatePath("/dashboard/prosjekter");
  revalidatePath(`/dashboard/projects/${projectId}`, "layout");
  return {};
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
  revalidatePath("/dashboard", "layout");
  redirect("/dashboard/prosjekter");
}

function limitMsg(l: Lang, n: number) {
  return l === "en"
    ? `Your plan includes ${n} active ${n === 1 ? "project" : "projects"}. Archive a project or upgrade to create more.`
    : `Abonnementet ditt har ${n} ${n === 1 ? "aktivt prosjekt" : "aktive prosjekter"}. Arkiver et prosjekt eller oppgrader for å lage flere.`;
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
  const msg = (await getUi()).tr;
  if (email === null) return { error: msg.errOneEmail };
  if (email === false) return { error: msg.errEmails(MAX_EMAILS) };
  const badEmail = await firstBadEmail(emailList(email));
  if (badEmail) return { error: msg.errClientEmail(badEmail.email, badEmail.problem) };
  const { supabase, user } = await requireUser();
  // Husk adressene, så påminnelser og «rettet»-beskjeder går til de samme
  if (email !== p.client_email) {
    await supabase.from("projects").update({ client_email: email }).eq("id", id);
    revalidatePath(`/dashboard/projects/${id}`, "layout");
  }
  const profile = await ownerProfile(p.owner_id);
  const studio = studioName(profile.studio_name, p.language);
  const tr = t(p.language);
  const to = emailList(email);
  const { count: questions } = await supabase.from("checklist_items").select("id", { count: "exact", head: true }).eq("project_id", id);
  const hasQuestions = (questions ?? 0) > 0;
  const results = await Promise.all(to.map((addr) => sendEmail({
    to: addr,
    subject: tr.mailInviteSubject(studio, p.name),
    react: ClientInvite({ badge: profile.branding ? badgeUrl(p.language, "email", p.owner_id) : undefined, lang: p.language, studio, project: p.name, url: `${clientBase(profile)}/k/${p.client_token}`, hasQuestions }),
  })));
  const ok = to.filter((_, i) => results[i]);
  const failed = to.filter((_, i) => !results[i]);
  if (!ok.length) return { error: msg.errMailNotSent };
  if (failed.length) return { error: msg.partlySent(ok.join(", "), failed.join(", ")) };
  return { ok: msg.linkSent(ok.join(", ")) };
}

// ---------- Sjekkliste ----------

export async function addChecklistItem(_: FormState, f: FormData): Promise<FormState> {
  const id = str(f, "project_id", 40);
  const proj = await getOwnProject(id);
  const { supabase } = await requireUser();
  const { tr } = await getUi();
  const page = str(f, "page", 80) || generalPage(proj.language);
  const title = str(f, "title", 120);
  const kind = str(f, "kind");
  if (!title) return { error: tr.errQuestion };
  const { count } = await supabase.from("checklist_items").select("id", { count: "exact", head: true }).eq("project_id", id);
  await supabase.from("checklist_items").insert({
    project_id: id,
    page,
    title,
    hint: str(f, "hint", 200) || null,
    kind: kind === "image" || kind === "file" ? kind : "text",
    sort: count ?? 0,
  });
  // Samles til én e-post til kunden (sendes av cron, eller med «Varsle kunden nå»)
  if (proj.client_email) {
    const profile = await ownerProfile(proj.owner_id);
    const { error: bumpError } = await admin().rpc("bump_notification", { p_project: id, p_kind: "questions", p_actor: profile.studio_name || "Webdesigneren" });
    if (bumpError) console.error("[spørsmål] kunne ikke samle varsel", bumpError.message);
  }
  revalidatePath(`/dashboard/projects/${id}`, "layout");
  return { ok: tr.addedOk };
}

export async function notifyClientNow(projectId: string): Promise<FormState> {
  const p = await getOwnProject(projectId);
  const { lang: uiLang } = await getUi();
  const m = (nb: string, en: string) => (uiLang === "en" ? en : nb);
  if (!p.client_email) return { error: m("Legg inn kundens e-post først.", "Add the client's email first.") };
  if (p.last_reminder_at && Date.now() - new Date(p.last_reminder_at).getTime() < 2 * 60 * 1000)
    return { error: m("Kunden fikk nettopp en e-post. Vent et par minutter.", "The client just got an email. Wait a couple of minutes.") };
  const fresh = await pendingQuestionCount(projectId);
  const { sent, open } = await mailQuestions(p, fresh);
  if (!open) return { error: m("Det er ingen ubesvarte spørsmål å varsle om.", "There are no unanswered questions to notify about.") };
  if (!sent) return { error: m("Klarte ikke å sende e-posten. Prøv igjen om litt.", "Couldn't send the email. Try again shortly.") };
  // Først når e-posten er sendt, så bunten ikke går tapt
  if (fresh) await claimQuestionBatch(projectId);
  revalidatePath(`/dashboard/projects/${projectId}`, "layout");
  return { ok: m("Kunden er varslet.", "The client has been notified.") };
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

export async function setCommentStatus(projectId: string, commentId: string, status: CommentStatus) {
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

// Tildel en lapp til et teammedlem (Byrå). Tom verdi fjerner tildelingen.
export async function assignComment(projectId: string, commentId: string, userId: string) {
  const p = await getOwnProject(projectId);
  const { supabase } = await requireUser();
  let assignee: string | null = null;
  if (userId) {
    const people = await teamPeople(p.owner_id);
    if (!people.some((x) => x.id === userId)) return { error: "?" };
    assignee = userId;
  }
  await supabase.from("comments").update({ assigned_to: assignee }).eq("id", commentId).eq("project_id", projectId);
  revalidatePath(`/dashboard/projects/${projectId}`, "layout");
  return {};
}

// ---------- Innstillinger ----------

export async function updateProfile(_: FormState, f: FormData): Promise<FormState> {
  const { supabase, user } = await requireUser();
  const ws = await getWorkspace();
  const uiLang = lang(str(f, "ui_lang"));
  const tr = ui(f.has("ui_lang") ? uiLang : (await getUi()).lang);
  const saveUiLang = async () => {
    (await cookies()).set(UI_COOKIE, uiLang, { path: "/", maxAge: 60 * 60 * 24 * 365, sameSite: "lax", secure: env.appUrl().startsWith("https:") });
    await saveMailLang(user.id, uiLang); // e-postvarslene følger appspråket
  };
  // Teammedlemmer endrer bare sitt eget språk. Studio, logo og domene hører til eieren.
  if (!ws.isOwner) {
    if (f.has("ui_lang")) await saveUiLang();
    revalidatePath("/", "layout");
    return { ok: tr.saved };
  }
  const studio = str(f, "studio_name", 80);
  if (!studio) return { error: tr.errStudioName };
  if (blockedField({ studio })) return { error: blockedNameMessage(uiLang === "en") };
  const update: Record<string, unknown> = { studio_name: studio, language: lang(str(f, "language")) };

  const logo = f.get("logo");
  if (logo instanceof File && logo.size > 0) {
    if (!ws.limits.logo) return { error: uiLang === "en" ? "Your own logo is included in Solo and Agency." : "Egen logo er med i Solo og Byrå." };
    if (logo.size > 2 * 1024 * 1024) return { error: tr.errLogoSize };
    if (!/^image\/(png|jpeg|svg\+xml|webp)$/.test(logo.type)) return { error: tr.errLogoType };
    const ext = logo.type === "image/svg+xml" ? "svg" : logo.type.split("/")[1].replace("jpeg", "jpg");
    const path = `${user.id}/logo-${Date.now()}.${ext}`;
    const { error } = await admin().storage.from("logos").upload(path, logo, { contentType: logo.type, upsert: true });
    if (error) return { error: tr.errLogoUpload };
    update.logo_path = path;
  }
  if (f.get("remove_logo") === "on") update.logo_path = null;

  const { error } = await supabase.from("profiles").update(update).eq("id", user.id);
  if (error) return { error: tr.errSaveShort };
  if (f.has("ui_lang")) await saveUiLang();
  revalidatePath("/", "layout");
  return { ok: tr.saved };
}

// Standardsiden for spørsmål uten side, på kundens språk.
const generalPage = (l: Lang) => (l === "en" ? "General" : "Generelt");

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
