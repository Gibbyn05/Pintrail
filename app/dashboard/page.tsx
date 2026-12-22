import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/data";
import { getWorkspace } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { formatDateTime } from "@/lib/i18n";
import { daysUntil, formatDay, hasProgress, phaseName, phasePercent, todayOslo, DONE_PHASE } from "@/lib/phases";
import type { Followup, Lang, Project } from "@/lib/types";
import { ActionButton } from "@/components/ActionButton";
import { FollowupForm } from "@/components/ProgressForms";
import { completeFollowup, markInboxSeen } from "./progress-actions";
import { money, shownStatus, totals, type Invoice } from "@/lib/invoices";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Overview" : "Oversikt" };
}

type Tone = "late" | "today" | "new";
type Entry = { key: string; tone: Tone; label: string; title: string; sub: string; href?: string; at: string; followupId?: string };

export default async function Overview() {
  const { supabase } = await requireUser();
  const ws = await getWorkspace();
  const { lang } = await getUi();
  const en = lang === "en";
  const L = (nb: string, enText: string) => (en ? enText : nb);
  const today = todayOslo();

  const [projRes, meRes, fuRes, invRes] = await Promise.all([
    supabase.from("projects").select("*").eq("owner_id", ws.ownerId).eq("status", "active").order("created_at", { ascending: false }),
    supabase.from("profiles").select("inbox_seen_at").eq("id", ws.userId).maybeSingle(),
    supabase.from("followups").select("*").eq("owner_id", ws.ownerId).is("done_at", null).order("due_date", { ascending: true }),
    supabase.from("invoices").select("*").eq("owner_id", ws.ownerId).neq("status", "paid"),
  ]);
  const invoices = (invRes.error ? [] : invRes.data ?? []) as Invoice[];
  const money_ = totals(invoices);
  const projects = (projRes.data ?? []) as Project[];
  const byId = new Map(projects.map((p) => [p.id, p]));
  const ids = projects.map((p) => p.id);
  const followups = (fuRes.error ? [] : fuRes.data ?? []) as Followup[];
  const progressReady = !meRes.error && projects.every((p) => hasProgress(p));
  const seenAt = (meRes.data as { inbox_seen_at?: string | null } | null)?.inbox_seen_at ?? null;
  const since = seenAt ?? new Date(Date.now() - 14 * 864e5).toISOString();

  let openComments = 0;
  const waiting = new Set<string>();
  const entries: Entry[] = [];

  if (ids.length) {
    const [cRes, iRes, aRes, mRes, fRes] = await Promise.all([
      supabase.from("comments").select("project_id, author_role, status, created_at").in("project_id", ids),
      supabase.from("checklist_items").select("project_id, title, done, content, files, updated_at").in("project_id", ids),
      supabase.from("approvals").select("project_id, page_path, approver_name, approved_at").in("project_id", ids).gt("approved_at", since),
      supabase.from("messages").select("project_id, author_name, body, created_at").in("project_id", ids).eq("author_role", "client").gt("created_at", since).order("created_at", { ascending: false }),
      supabase.from("project_files").select("project_id, name, created_at").in("project_id", ids).eq("role", "client").gt("created_at", since),
    ]);

    // Filer kunden har lastet opp under «Filer»
    const newFiles = new Map<string, { n: number; at: string; name: string }>();
    for (const f of fRes.error ? [] : fRes.data ?? []) {
      const g = newFiles.get(f.project_id) ?? { n: 0, at: f.created_at, name: f.name };
      g.n++; if (f.created_at > g.at) g.at = f.created_at;
      newFiles.set(f.project_id, g);
    }
    for (const [pid, g] of newFiles) {
      entries.push({
        key: `pf-${pid}`, tone: "new", label: L("Filer", "Files"),
        title: g.n === 1 ? L(`Kunden lastet opp ${g.name}`, `Client uploaded ${g.name}`) : L(`Kunden lastet opp ${g.n} filer`, `Client uploaded ${g.n} files`),
        sub: byId.get(pid)?.name ?? "", href: `/dashboard/projects/${pid}/filer`, at: g.at,
      });
    }

    // Uleste meldinger fra kunden, samlet per prosjekt
    const newMsgs = new Map<string, { n: number; at: string; who: string; body: string }>();
    for (const m of mRes.error ? [] : mRes.data ?? []) {
      const read = byId.get(m.project_id)?.messages_read_at;
      if (read && m.created_at <= read) continue;
      const g = newMsgs.get(m.project_id);
      if (g) g.n++; else newMsgs.set(m.project_id, { n: 1, at: m.created_at, who: m.author_name, body: String(m.body) });
    }
    for (const [pid, g] of newMsgs) {
      entries.push({
        key: `m-${pid}`, tone: "new", label: L("Melding", "Message"),
        title: g.n === 1 ? `${g.who}: ${g.body.slice(0, 90)}${g.body.length > 90 ? "…" : ""}` : L(`${g.n} nye meldinger fra ${g.who}`, `${g.n} new messages from ${g.who}`),
        sub: byId.get(pid)?.name ?? "", href: `/dashboard/projects/${pid}/meldinger`, at: g.at,
      });
    }

    // Nye kundekommentarer, samlet per prosjekt
    const newComments = new Map<string, { n: number; at: string }>();
    for (const c of cRes.data ?? []) {
      if (c.status !== "resolved") openComments++;
      if (c.author_role === "client" && c.created_at > since) {
        const g = newComments.get(c.project_id) ?? { n: 0, at: c.created_at };
        g.n++; if (c.created_at > g.at) g.at = c.created_at;
        newComments.set(c.project_id, g);
      }
    }
    for (const [pid, g] of newComments) {
      entries.push({
        key: `c-${pid}`, tone: "new", label: L("Kommentarer", "Comments"),
        title: en ? `${g.n} new ${g.n === 1 ? "comment" : "comments"}` : `${g.n} ${g.n === 1 ? "ny kommentar" : "nye kommentarer"}`,
        sub: byId.get(pid)?.name ?? "", href: `/dashboard/projects/${pid}/kommentarer`, at: g.at,
      });
    }

    // Levert innhold og ubesvarte spørsmål
    const delivered = new Map<string, { n: number; at: string; title: string }>();
    for (const it of iRes.data ?? []) {
      if (!it.done) waiting.add(it.project_id);
      const has = it.content || (Array.isArray(it.files) && it.files.length);
      if (has && it.updated_at > since) {
        const g = delivered.get(it.project_id) ?? { n: 0, at: it.updated_at, title: it.title };
        g.n++; if (it.updated_at > g.at) g.at = it.updated_at;
        delivered.set(it.project_id, g);
      }
    }
    for (const [pid, g] of delivered) {
      entries.push({
        key: `i-${pid}`, tone: "new", label: L("Innhold", "Content"),
        title: g.n === 1 ? L(`Kunden svarte: ${g.title}`, `Client answered: ${g.title}`) : L(`Kunden svarte på ${g.n} spørsmål`, `Client answered ${g.n} questions`),
        sub: byId.get(pid)?.name ?? "", href: `/dashboard/projects/${pid}/innhold`, at: g.at,
      });
    }

    for (const a of aRes.data ?? []) {
      entries.push({
        key: `a-${a.project_id}-${a.page_path ?? "all"}`, tone: "new", label: L("Godkjenning", "Approval"),
        title: a.page_path ? L(`${a.approver_name} godkjente ${a.page_path}`, `${a.approver_name} approved ${a.page_path}`) : L(`${a.approver_name} godkjente hele siden`, `${a.approver_name} approved the whole site`),
        sub: byId.get(a.project_id)?.name ?? "", href: `/dashboard/projects/${a.project_id}/godkjenning`, at: a.approved_at,
      });
    }
  }

  // Fasefrister som er passert eller er i dag
  for (const p of projects) {
    if (!p.phase_due || (p.phase ?? 0) >= DONE_PHASE) continue;
    const d = daysUntil(p.phase_due);
    if (d > 0) continue;
    entries.push({
      key: `d-${p.id}`, tone: d < 0 ? "late" : "today", label: d < 0 ? L("Forsinket", "Overdue") : L("Frist i dag", "Due today"),
      title: L(`${phaseName(p, lang)} skulle vært ferdig`, `${phaseName(p, lang)} was due`),
      sub: `${p.name} · ${formatDay(p.phase_due, lang)}`, href: `/dashboard/projects/${p.id}`, at: p.phase_due,
    });
  }

  // Egne oppfølginger innen en uke
  for (const f of followups) {
    const d = daysUntil(f.due_date);
    if (d > 7) continue;
    const proj = f.project_id ? byId.get(f.project_id) : undefined;
    entries.push({
      key: `f-${f.id}`, tone: d < 0 ? "late" : d === 0 ? "today" : "new",
      label: d < 0 ? L("Forsinket", "Overdue") : d === 0 ? L("I dag", "Today") : formatDay(f.due_date, lang),
      title: f.title, sub: proj?.name ?? L("Oppfølging", "Follow-up"),
      href: proj ? `/dashboard/projects/${proj.id}` : undefined, at: f.due_date, followupId: f.id,
    });
  }

  // Fakturaer som har forfalt eller forfaller i dag
  for (const i of invoices) {
    if (i.status !== "sent" || !i.due_date) continue;
    const d = daysUntil(i.due_date);
    if (d > 0) continue;
    const proj = byId.get(i.project_id);
    entries.push({
      key: `inv-${i.id}`, tone: shownStatus(i) === "overdue" ? "late" : "today",
      label: d < 0 ? L("Faktura forfalt", "Invoice overdue") : L("Forfaller i dag", "Due today"),
      title: `${i.title} · ${money(i.amount, lang)}`,
      sub: `${proj?.name ?? ""} · ${formatDay(i.due_date, lang)}`, href: `/dashboard/projects/${i.project_id}/fakturaer`, at: i.due_date,
    });
  }

  const rank: Record<Tone, number> = { late: 0, today: 1, new: 2 };
  entries.sort((a, b) => rank[a.tone] - rank[b.tone] || (a.tone === "new" ? b.at.localeCompare(a.at) : a.at.localeCompare(b.at)));
  const canClear = entries.some((e) => !e.followupId);

  // Nærmeste fasefrist
  const next = projects
    .filter((p) => p.phase_due && (p.phase ?? 0) < DONE_PHASE)
    .sort((a, b) => (a.phase_due as string).localeCompare(b.phase_due as string))[0];

  const hour = Number(new Intl.DateTimeFormat("en-GB", { hour: "numeric", hourCycle: "h23", timeZone: "Europe/Oslo" }).format(new Date()));
  const greet = hour < 5 ? L("God natt", "Good night") : hour < 10 ? L("God morgen", "Good morning") : hour < 18 ? L("God dag", "Good afternoon") : L("God kveld", "Good evening");
  const dateLine = new Intl.DateTimeFormat(en ? "en-US" : "nb-NO", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Oslo" }).format(new Date());

  return (
    <>
      <div className="page-head">
        <div className="stack-sm" style={{ gap: 4 }}>
          <span className="muted small home-date">{dateLine}</span>
          <h1>{greet}</h1>
        </div>
        <Link className="btn btn-primary" href="/dashboard/projects/new">{L("Nytt prosjekt", "New project")}</Link>
      </div>

      {projects.length === 0 && followups.length === 0 ? (
        <div className="empty">
          <h2>{L("Opprett ditt første prosjekt", "Create your first project")}</h2>
          <p className="muted">{L("Her samles alt som venter på deg: nye meldinger og kommentarer, innhold fra kunden, frister og egne oppfølginger.", "Everything waiting for you gathers here: new messages and comments, client content, deadlines and your own follow-ups.")}</p>
        </div>
      ) : (
        <div className="stack" style={{ gap: 28 }}>
          <section className={invRes.error ? "grid-3" : "grid-4"}>
            <Link href="/dashboard/prosjekter" className="card stat">
              <span className="label">{L("Aktive prosjekter", "Active projects")}</span>
              <strong>{projects.length}</strong>
            </Link>
            <div className="card stat">
              <span className="label">{L("Åpne kommentarer", "Open comments")}</span>
              <strong>{openComments}</strong>
            </div>
            {!invRes.error && (
              <Link href="/dashboard/fakturaer" className="card stat">
                <span className="label">{L("Utestående", "Outstanding")}</span>
                <strong>{money(money_.outstanding, lang)}</strong>
                {money_.overdue > 0 && <span className="small late-text">{money(money_.overdue, lang)} {L("forfalt", "overdue")}</span>}
              </Link>
            )}
            <div className="card stat">
              <span className="label">{L("Venter på kunden", "Waiting on client")}</span>
              <strong>{en ? `${waiting.size} ${waiting.size === 1 ? "project" : "projects"}` : `${waiting.size} ${waiting.size === 1 ? "prosjekt" : "prosjekter"}`}</strong>
            </div>
          </section>

          <div className="home-grid">
            <div className="stack" style={{ gap: 28, minWidth: 0 }}>
              {next?.phase_due && <NextDeadline p={next} lang={lang} />}

              <section className="card stack">
                <div className="spread">
                  <div className="stack-sm" style={{ gap: 4 }}>
                    <h2>{L("Til deg i dag", "For you today")}</h2>
                    <p className="muted small">
                      {entries.length
                        ? (en ? `${entries.length} ${entries.length === 1 ? "thing" : "things"} to look at.` : `${entries.length} ting å se på.`)
                        : L("Alt er tatt unna. Nytt fra kundene dukker opp her.", "All caught up. New things from clients show up here.")}
                    </p>
                  </div>
                  {canClear && (
                    <ActionButton action={markInboxSeen} pendingText={L("Markerer …", "Marking…")}>
                      {L("Marker som sett", "Mark as seen")}
                    </ActionButton>
                  )}
                </div>
                {entries.length > 0 && (
                  <ul className="inbox">
                    {entries.map((e) => (
                      <li key={e.key} className={`inbox-row tone-${e.tone}`}>
                        <span className="inbox-label">{e.label}</span>
                        <div className="inbox-main">
                          {e.href ? <Link href={e.href} className="inbox-title">{e.title}</Link> : <span className="inbox-title">{e.title}</span>}
                          <span className="inbox-sub">{e.sub}{e.tone === "new" && !e.followupId && e.at.length > 10 ? ` · ${formatDateTime(e.at, lang)}` : ""}</span>
                        </div>
                        {e.followupId && (
                          <ActionButton action={completeFollowup.bind(null, e.followupId)} className="btn btn-outline btn-sm">
                            {L("Ferdig", "Done")}
                          </ActionButton>
                        )}
                      </li>
                    ))}
                  </ul>
                )}
                {progressReady ? (
                  <details className="stack-sm" open={entries.length === 0}>
                    <summary className="small">{L("Legg til egen oppfølging", "Add a follow-up")}</summary>
                    <FollowupForm projects={projects.map((p) => ({ id: p.id, name: p.name }))} today={today} lang={lang} />
                  </details>
                ) : null}
              </section>
            </div>

            <aside className="card stack-sm home-side">
              <div className="spread">
                <h2>{L("Prosjekter", "Projects")}</h2>
                <Link className="small" href="/dashboard/prosjekter">{L("Se alle", "See all")}</Link>
              </div>
              <ul className="mini-projects">
                {projects.slice(0, 8).map((p) => {
                  const d = p.phase_due && (p.phase ?? 0) < DONE_PHASE ? daysUntil(p.phase_due) : null;
                  return (
                    <li key={p.id}>
                      <Link href={`/dashboard/projects/${p.id}`}>
                        <span className="spread" style={{ gap: 10 }}>
                          <strong className="mini-name">{p.name}</strong>
                          {hasProgress(p) && <span className="badge">{phaseName(p, lang)}</span>}
                        </span>
                        <span className="small muted">
                          {p.client_name || "–"}
                          {d !== null && p.phase_due && (
                            <span className={d < 0 ? "late-text" : ""}> · {d < 0 ? L("forsinket", "overdue") : L("frist", "due")} {formatDay(p.phase_due, lang)}</span>
                          )}
                        </span>
                        {hasProgress(p) && <span className="progress"><span style={{ width: `${phasePercent(p)}%` }} /></span>}
                      </Link>
                    </li>
                  );
                })}
              </ul>
              {projects.length === 0 && <p className="small muted">{L("Ingen aktive prosjekter.", "No active projects.")}</p>}
            </aside>
          </div>
        </div>
      )}
    </>
  );
}

function NextDeadline({ p, lang }: { p: Project; lang: Lang }) {
  const en = lang === "en";
  const d = daysUntil(p.phase_due as string);
  const when = d < 0
    ? (en ? `${-d} ${d === -1 ? "day" : "days"} overdue` : `${-d} ${d === -1 ? "dag" : "dager"} på overtid`)
    : d === 0 ? (en ? "Today" : "I dag")
    : d === 1 ? (en ? "Tomorrow" : "I morgen")
    : (en ? `In ${d} days` : `Om ${d} dager`);
  return (
    <Link href={`/dashboard/projects/${p.id}`} className={`card next-due${d < 0 ? " is-late" : ""}`}>
      <span className="label">{en ? "Next deadline" : "Neste frist"}</span>
      <span className="next-due-row">
        <strong>{when}</strong>
        <span className="muted small">{formatDay(p.phase_due as string, lang, true)}</span>
      </span>
      <span className="small">{p.name} · {phaseName(p, lang)}</span>
    </Link>
  );
}
