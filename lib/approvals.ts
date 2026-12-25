import "server-only";
import { admin } from "./supabase/admin";
import { sendEmail } from "./email";
import { OwnerApproved } from "@/emails/templates";
import { formatDateTime, t } from "./i18n";
import { ownerMail } from "./mailLang";
import { env } from "./env";
import type { Approval, Project } from "./types";

export function normalizePath(v: string | null): string | null {
  if (!v) return null;
  let s = v.trim();
  try {
    if (/^https?:\/\//i.test(s)) s = new URL(s).pathname;
  } catch {
    /* behold som skrevet */
  }
  s = "/" + s.replace(/^\/+/, "");
  s = s.replace(/\/+$/, "") || "/";
  return s.slice(0, 300);
}

// Lagrer en godkjenning og gir selgeren beskjed med en gang.
export async function recordApproval(
  project: Project,
  input: { name: string; pagePath: string | null; userAgent: string | null; ip: string | null },
): Promise<{ approval: Approval } | { error: string }> {
  const name = input.name.trim().slice(0, 120);
  if (name.length < 2) return { error: "Skriv inn navnet ditt." };
  const { data, error } = await admin()
    .from("approvals")
    .insert({
      project_id: project.id,
      page_path: normalizePath(input.pagePath),
      round: project.current_round,
      approver_name: name,
      user_agent: input.userAgent?.slice(0, 300) ?? null,
      ip: input.ip?.slice(0, 64) ?? null,
    })
    .select("*")
    .single();
  if (error || !data) return { error: "Kunne ikke lagre godkjenningen." };
  const approval = data as Approval;

  // Varsle selgeren
  const owner = await ownerMail(project.owner_id);
  if (owner) {
    const { to, lang } = owner;
    const en = lang === "en";
    const page = approval.page_path;
    const what = en ? (page ? `the page ${page}` : "the whole website") : page ? `siden ${page}` : "hele nettsiden";
    await sendEmail({
      to,
      subject: `${t(lang).mailApprovedSubject(name, what)} – ${project.name}`,
      react: OwnerApproved({
        lang,
        name,
        what,
        project: project.name,
        round: approval.round,
        rounds: project.rounds_included,
        when: en ? `${formatDateTime(approval.approved_at, lang, "UTC")} (UTC)` : `${formatDateTime(approval.approved_at, lang)} (norsk tid)`,
        url: `${env.appUrl()}/dashboard/projects/${project.id}/godkjenning`,
      }),
    });
  }
  return { approval };
}
