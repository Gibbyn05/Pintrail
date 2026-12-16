import { admin } from "@/lib/supabase/admin";
import { badgeUrl } from "@/lib/badge";
import { ownerProfile, clientBase } from "@/lib/data";
import { sendEmail } from "@/lib/email";
import { emailList } from "@/lib/emails";
import { ClientQuestions, ClientReminder, questionsSubject } from "@/emails/templates";
import { t } from "@/lib/i18n";
import type { Project } from "@/lib/types";

const MAX_TITLES = 8;

// Tar den åpne bunten med nye spørsmål (om den finnes) og gir tilbake antallet.
export async function claimQuestionBatch(projectId: string): Promise<number> {
  const { data } = await admin()
    .from("notification_batches")
    .update({ sent_at: new Date().toISOString() })
    .eq("project_id", projectId)
    .eq("kind", "questions")
    .is("sent_at", null)
    .select("count");
  return data?.[0]?.count ?? 0;
}

export async function pendingQuestionCount(projectId: string): Promise<number> {
  const { data } = await admin()
    .from("notification_batches")
    .select("count")
    .eq("project_id", projectId)
    .eq("kind", "questions")
    .is("sent_at", null)
    .maybeSingle();
  return data?.count ?? 0;
}

// Sender kunden e-post om spørsmål. Med nye spørsmål lister vi dem,
// ellers blir det en vanlig påminnelse om det som mangler.
export async function mailQuestions(p: Project, newCount: number): Promise<{ sent: number; open: number }> {
  if (!p.client_email) return { sent: 0, open: 0 };
  const db = admin();
  const { data: open } = await db
    .from("checklist_items")
    .select("title, created_at")
    .eq("project_id", p.id)
    .eq("done", false)
    .order("created_at", { ascending: false });
  const openItems = open ?? [];
  if (!openItems.length) return { sent: 0, open: 0 };
  const { count: total } = await db.from("checklist_items").select("id", { count: "exact", head: true }).eq("project_id", p.id);
  const profile = await ownerProfile(p.owner_id);
  const studio = profile.studio_name || (p.language === "en" ? "Your web designer" : "Webdesigneren din");
  const url = `${clientBase(profile)}/k/${p.client_token}`;
  const fresh = Math.min(newCount, openItems.length);
  let sent = 0;
  for (const to of emailList(p.client_email)) {
    const ok = fresh > 0
      ? await sendEmail({
          to,
          subject: questionsSubject(p.language, studio, fresh),
          react: ClientQuestions({ badge: profile.branding ? badgeUrl(p.language, "email", p.owner_id) : undefined, lang: p.language, studio, project: p.name, count: fresh, titles: openItems.slice(0, Math.min(fresh, MAX_TITLES)).map((i) => String(i.title)), url }),
        })
      : await sendEmail({
          to,
          subject: t(p.language).mailReminderSubject(p.name),
          react: ClientReminder({ badge: profile.branding ? badgeUrl(p.language, "email", p.owner_id) : undefined, lang: p.language, studio, project: p.name, missing: openItems.length, total: total ?? openItems.length, url }),
        });
    if (ok) sent++;
  }
  if (sent) await db.from("projects").update({ last_reminder_at: new Date().toISOString() }).eq("id", p.id);
  return { sent, open: openItems.length };
}
