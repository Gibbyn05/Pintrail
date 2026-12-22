import { NextResponse, type NextRequest } from "next/server";
import { badgeUrl } from "@/lib/badge";
import { emailList } from "@/lib/emails";
import { admin } from "@/lib/supabase/admin";
import { ownerProfile, clientBase } from "@/lib/data";
import { sendEmail } from "@/lib/email";
import { ClientMessages, ClientReminder, ClientResolved, OwnerComments, OwnerMessages } from "@/emails/templates";
import { env } from "@/lib/env";
import { t } from "@/lib/i18n";
import type { Project } from "@/lib/types";
import { mailQuestions } from "@/lib/questionNotice";

// Kjøres daglig av Vercel (vercel.json) og hvert 10. minutt av Cloudflare (cloudflare/cron-worker).
// 1) Sender samlede varsler (kommentarer, meldinger, rettet, spørsmål) når det har gått 10 minutter uten ny aktivitet.
// 2) Minner kunden på innhold som mangler.
const QUIET_MS = 10 * 60 * 1000;

export async function GET(req: NextRequest) {
  const secret = env.cronSecret();
  if (!secret || req.headers.get("authorization") !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Ikke tilgang." }, { status: 401 });
  }
  await admin().from("free_reviews").delete().lte("expires_at", new Date().toISOString());
  // Uten e-postoppsett lar vi buntene ligge, så ingenting går tapt før Resend er på plass
  if (!env.resendKey()) return NextResponse.json({ sent: 0, reminded: 0, skipped: "RESEND_API_KEY mangler" });
  const db = admin();
  const app = env.appUrl();
  // Jobben kan kjøres ofte (Cloudflare hvert 10. min). Kunder får ikke e-post om natten.
  const osloHour = Number(new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Oslo", hour: "numeric", hourCycle: "h23" }).format(new Date()));
  const quiet = osloHour < 7 || osloHour >= 21;
  let sent = 0;

  // ---------- Samlede varsler ----------
  const cutoff = new Date(Date.now() - QUIET_MS).toISOString();
  const { data: batches } = await db
    .from("notification_batches")
    .select("id, project_id, kind, actor_name, count, projects(*)")
    .is("sent_at", null)
    .lt("last_event_at", cutoff)
    .limit(100);

  for (const b of batches ?? []) {
    if (quiet && b.kind !== "comments" && b.kind !== "messages") continue; // venter til morgenen
    const p = (Array.isArray(b.projects) ? b.projects[0] : b.projects) as Project | null;
    // Merk som sendt først, så et nytt kjøremønster ikke sender dobbelt
    const { data: claimed } = await db.from("notification_batches").update({ sent_at: new Date().toISOString() }).eq("id", b.id).is("sent_at", null).select("id");
    if (!claimed?.length || !p) continue;
    const profile = await ownerProfile(p.owner_id);
    const studio = profile.studio_name || "Webdesigneren din";

    if (b.kind === "comments") {
      const { data: owner } = await db.auth.admin.getUserById(p.owner_id);
      const to = owner?.user?.email;
      if (!to) continue;
      const tr = t("nb"); // selgerens varsler er på norsk
      const { data: rows } = await db.from("comments").select("body, priority, page_path").eq("project_id", p.id).eq("author_name", b.actor_name).order("created_at", { ascending: false }).limit(Math.min(b.count, 5));
      const latest = (rows ?? []).map((c) => ({ body: String(c.body).slice(0, 280), priority: c.priority as "low" | "medium" | "high", page: c.page_path || "/" }));
      if (await sendEmail({
        to,
        subject: `${tr.mailCommentsSubject(b.actor_name, b.count)} – ${p.name}`,
        react: OwnerComments({
          actor: b.actor_name,
          count: b.count,
          project: p.name,
          url: `${app}/dashboard/projects/${p.id}/kommentarer`,
          comments: latest ?? [],
        }),
      })) sent++;
    } else if (b.kind === "messages") {
      const { data: owner } = await db.auth.admin.getUserById(p.owner_id);
      const to = owner?.user?.email;
      if (!to) continue;
      const { data: rows } = await db.from("messages").select("body").eq("project_id", p.id).eq("author_role", "client").order("created_at", { ascending: false }).limit(Math.min(b.count, 5));
      if (await sendEmail({
        to,
        subject: `${b.count === 1 ? `Ny melding fra ${b.actor_name}` : `${b.count} nye meldinger fra ${b.actor_name}`} – ${p.name}`,
        react: OwnerMessages({ actor: b.actor_name, count: b.count, project: p.name, url: `${app}/dashboard/projects/${p.id}/meldinger`, messages: (rows ?? []).reverse().map((m) => ({ body: String(m.body).slice(0, 1200) })) }),
      })) sent++;
    } else if (b.kind === "replies" && p.client_email) {
      const { data: rows } = await db.from("messages").select("body").eq("project_id", p.id).eq("author_role", "owner").order("created_at", { ascending: false }).limit(Math.min(b.count, 5));
      const en = p.language === "en";
      for (const to of emailList(p.client_email)) {
        if (await sendEmail({
          to,
          subject: en ? `New message from ${studio} – ${p.name}` : `Ny melding fra ${studio} – ${p.name}`,
          react: ClientMessages({ badge: profile.branding ? badgeUrl(p.language, "email", p.owner_id) : undefined, lang: p.language, studio, project: p.name, count: b.count, url: `${clientBase(profile)}/k/${p.client_token}#meldinger`, messages: (rows ?? []).reverse().map((m) => ({ body: String(m.body).slice(0, 1200) })) }),
        })) sent++;
      }
    } else if (b.kind === "questions") {
      sent += (await mailQuestions(p, b.count)).sent;
    } else if (b.kind === "resolved" && p.client_email) {
      const tr = t(p.language);
      for (const to of emailList(p.client_email)) {
        if (await sendEmail({
          to,
          subject: tr.mailResolvedSubject(studio),
          react: ClientResolved({ badge: profile.branding ? badgeUrl(p.language, "email", p.owner_id) : undefined, lang: p.language, studio, project: p.name, count: b.count, url: `${clientBase(profile)}/k/${p.client_token}` }),
        })) sent++;
      }
    }
  }

  // ---------- Påminnelser om innhold ----------
  const { data: projects } = await db.from("projects").select("*").eq("status", "active").not("client_email", "is", null).limit(500);
  let reminded = 0;
  for (const p of quiet ? [] : ((projects ?? []) as Project[])) {
    const dayMs = 24 * 60 * 60 * 1000;
    const quietSince = Math.max(
      new Date(p.created_at).getTime(),
      p.last_client_activity_at ? new Date(p.last_client_activity_at).getTime() : 0,
      p.last_reminder_at ? new Date(p.last_reminder_at).getTime() : 0,
    );
    if (Date.now() - quietSince < p.reminder_days * dayMs) continue;
    const { count } = await db.from("checklist_items").select("id", { count: "exact", head: true }).eq("project_id", p.id).eq("done", false);
    if (!count) continue;
    const { count: total } = await db.from("checklist_items").select("id", { count: "exact", head: true }).eq("project_id", p.id);
    await db.from("projects").update({ last_reminder_at: new Date().toISOString() }).eq("id", p.id);
    const profile = await ownerProfile(p.owner_id);
    const studio = profile.studio_name || "Webdesigneren din";
    const tr = t(p.language);
    for (const to of emailList(p.client_email)) {
      if (await sendEmail({
        to,
        subject: tr.mailReminderSubject(p.name),
        react: ClientReminder({ badge: profile.branding ? badgeUrl(p.language, "email", p.owner_id) : undefined, lang: p.language, studio, project: p.name, missing: count, total: total ?? count, url: `${clientBase(profile)}/k/${p.client_token}` }),
      })) reminded++;
    }
  }

  return NextResponse.json({ sent, reminded });
}
