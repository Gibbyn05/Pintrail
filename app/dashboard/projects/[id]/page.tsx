import Link from "next/link";
import { getOwnProject, getProjectData, ownerProfile, clientBase, requireUser } from "@/lib/data";
import { env } from "@/lib/env";
import { formatDateTime } from "@/lib/i18n";
import { isExtraRound } from "@/lib/types";
import { viewerUrl } from "@/lib/viewer";
import { CopyField } from "@/components/CopyField";
import { ActionButton } from "@/components/ActionButton";
import { startNextRound } from "@/app/dashboard/actions";
import { SendInviteForm } from "@/components/SendInviteForm";
import { getUi } from "@/lib/uiLang";
import { money, totals, type Invoice } from "@/lib/invoices";
import { Phases } from "@/components/Phases";
import { ProgressDatesForm } from "@/components/ProgressForms";
import { setPhase } from "@/app/dashboard/progress-actions";
import { DONE_PHASE, daysUntil, formatDay, hasProgress, phaseName, phaseOf, phasePercent, PHASES } from "@/lib/phases";

export default async function ProjectOverview(props: PageProps<"/dashboard/projects/[id]">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { items, comments, approvals } = await getProjectData(id);
  const { supabase } = await requireUser();
  const { data: invRows } = await supabase.from("invoices").select("amount, status, due_date").eq("project_id", id);
  const inv = totals((invRows ?? []) as Pick<Invoice, "amount" | "status" | "due_date">[]);
  const { data: fileRows } = await supabase.from("project_files").select("name, uploader_name, created_at").eq("project_id", id).eq("role", "client").order("created_at", { ascending: false }).limit(7);
  const { data: msgRows } = await supabase.from("messages").select("author_role, author_name, body, created_at").eq("project_id", id).order("created_at", { ascending: false }).limit(7);
  const app = env.appUrl();
  const { lang, tr } = await getUi();

  const done = items.filter((i) => i.done).length;
  const open = comments.filter((c) => c.status !== "resolved");
  const thisRound = comments.filter((c) => c.round === p.current_round);
  const extra = isExtraRound(p.current_round, p.rounds_included);
  const nextExtra = isExtraRound(p.current_round + 1, p.rounds_included);
  const fullApproval = approvals.find((a) => a.page_path === null);

  const clientLink = `${clientBase(await ownerProfile(p.owner_id))}/k/${p.client_token}`;
  const script = `<script src="${app}/p.js" data-project="${p.embed_key}" defer></script>`;
  const ownerView = viewerUrl(env.viewerUrl(), p.owner_token, p.staging_url);
  const ownerPanel = p.staging_url ? withParam(p.staging_url, "pintrail", p.owner_token) : null;

  const en = lang === "en";
  const L = (nb: string, enText: string) => (en ? enText : nb);
  // Siste hendelser fra kunden, nyest først
  const activity = [
    ...comments.filter((c) => c.author_role === "client").map((c) => ({
      at: c.created_at, href: `/dashboard/projects/${id}/kommentarer`,
      who: c.author_name, what: L("kommenterte", "commented"), detail: String(c.body).slice(0, 90),
    })),
    ...comments.filter((c) => c.status === "resolved" && c.resolved_at).map((c) => ({
      at: c.resolved_at as string, href: `/dashboard/projects/${id}/kommentarer`,
      who: L("Du", "You"), what: L("rettet en kommentar", "fixed a comment"), detail: String(c.body).slice(0, 90),
    })),
    ...items.filter((i) => i.content || i.files.length).map((i) => ({
      at: i.updated_at, href: `/dashboard/projects/${id}/innhold`,
      who: p.client_name || L("Kunden", "The client"), what: L("leverte innhold", "added content"), detail: i.title,
    })),
    ...(msgRows ?? []).filter((m) => m.author_role === "client").map((m) => ({
      at: m.created_at as string, href: `/dashboard/projects/${id}/meldinger`,
      who: m.author_name as string, what: L("skrev en melding", "sent a message"), detail: String(m.body).slice(0, 90),
    })),
    ...(fileRows ?? []).map((f) => ({
      at: f.created_at as string, href: `/dashboard/projects/${id}/filer`,
      who: (f.uploader_name as string) || p.client_name || L("Kunden", "The client"), what: L("lastet opp en fil", "uploaded a file"), detail: f.name as string,
    })),
    ...approvals.map((a) => ({
      at: a.approved_at, href: `/dashboard/projects/${id}/godkjenning`,
      who: a.approver_name, what: a.page_path ? L("godkjente", "approved") : L("godkjente hele siden", "approved the whole site"), detail: a.page_path ?? "",
    })),
  ].filter((e) => e.at).sort((a, b) => b.at.localeCompare(a.at)).slice(0, 7);
  let host = "";
  try { host = p.staging_url ? new URL(p.staging_url).host : ""; } catch {}

  return (
    <div className="proj-grid">
    <div className="stack" style={{ gap: 28, minWidth: 0 }}>
      {/* Status */}
      <section className="grid-3">
        <Link href={`/dashboard/projects/${id}/innhold`} className="card stat">
          <span className="label">{tr.content}</span>
          <strong>{items.length ? tr.xOfY(done, items.length) : tr.noQuestions}</strong>
          {items.length > 0 && <div className="progress"><span style={{ width: `${Math.round((done / items.length) * 100)}%` }} /></div>}
        </Link>
        <Link href={`/dashboard/projects/${id}/kommentarer`} className="card stat">
          <span className="label">{tr.openComments}</span>
          <strong>{open.length}</strong>
          <span className="row" style={{ gap: 6 }}>
            {(["high", "mid", "low"] as const).map((pr) => {
              const n = open.filter((c) => c.priority === pr).length;
              return n ? <span key={pr} className={`tag tag-${pr}`}>{n} {tr.prioCount[pr]}</span> : null;
            })}
          </span>
        </Link>
        <Link href={`/dashboard/projects/${id}/godkjenning`} className="card stat">
          <span className="label">{tr.approval}</span>
          <strong>{fullApproval ? tr.approved : approvals.length ? tr.pagesApproved(approvals.length) : tr.notApproved}</strong>
          {fullApproval && <span className="small muted">{fullApproval.approver_name}, {formatDateTime(fullApproval.approved_at, lang)}</span>}
        </Link>
      </section>

      {/* Fremdrift */}
      {hasProgress(p) && (() => {
        const ph = phaseOf(p);
        const d = p.phase_due && ph < DONE_PHASE ? daysUntil(p.phase_due) : null;
        return (
          <section className="card stack">
            <div className="spread">
              <div className="stack-sm" style={{ gap: 4 }}>
                <h2>{L("Fremdrift", "Progress")}</h2>
                <p className="muted small">
                  {ph >= DONE_PHASE ? L("Alle faser er ferdige.", "All phases are done.") : L(`Fase ${ph + 1} av ${DONE_PHASE}: ${phaseName(p, lang)}`, `Phase ${ph + 1} of ${DONE_PHASE}: ${phaseName(p, lang)}`)}
                  {d !== null && p.phase_due && <> · <span className={d < 0 ? "late-text" : ""}>{d < 0 ? L("forsinket, frist", "overdue, due") : L("frist", "due")} {formatDay(p.phase_due, lang)}</span></>}
                </p>
              </div>
              <span className="badge">{phasePercent(p)} %</span>
            </div>
            <Phases phase={ph} lang={lang} />
            <div className="row">
              {ph > 0 && (
                <ActionButton action={setPhase.bind(null, id, ph - 1)} className="btn btn-outline btn-sm">
                  {L("Forrige fase", "Previous phase")}
                </ActionButton>
              )}
              {ph < DONE_PHASE && (
                <ActionButton action={setPhase.bind(null, id, ph + 1)} className="btn btn-sm" pendingText={L("Oppdaterer …", "Updating…")}>
                  {ph === DONE_PHASE - 1 ? L("Marker som ferdig", "Mark as done") : L(`Gå til ${PHASES[lang][ph + 1]}`, `Move to ${PHASES[lang][ph + 1]}`)}
                </ActionButton>
              )}
            </div>
            <p className="muted small">{L("Kunden ser fasen og datoene øverst i kundeportalen.", "The client sees the phase and dates at the top of the client portal.")}</p>
            <ProgressDatesForm projectId={id} phaseDue={p.phase_due ?? null} launch={p.launch_date ?? null} lang={lang} />
          </section>
        );
      })()}

      {/* Runder */}
      <section className="card stack">
        <div className="spread">
          <div className="stack-sm" style={{ gap: 4 }}>
            <h2>{tr.roundHeading(p.current_round, p.rounds_included)}</h2>
            <p className="muted small">
              {tr.commentsThisRound(thisRound.length)}
              {extra && tr.extraRoundNote}
            </p>
          </div>
          {extra ? <span className="badge badge-extra">{tr.extraWork}</span> : <span className="badge">{tr.included}</span>}
        </div>
        <div className="rounds-bar" aria-label={tr.roundsAria}>
          {Array.from({ length: Math.max(p.rounds_included, p.current_round) }, (_, i) => i + 1).map((r) => (
            <span key={r} className={`round-chip ${r === p.current_round ? "is-current" : ""} ${isExtraRound(r, p.rounds_included) ? "is-extra" : ""}`}>
              {tr.round(r)}
              <small>{isExtraRound(r, p.rounds_included) ? tr.extra : tr.included}</small>
            </span>
          ))}
        </div>
        <div>
          <ActionButton
            action={startNextRound.bind(null, id)}
            className="btn btn-outline"
            pendingText={tr.starting}
            confirm={nextExtra
              ? tr.confirmExtraRound(p.current_round + 1, p.rounds_included)
              : tr.confirmRound(p.current_round + 1)}
          >
            {tr.startRound(p.current_round + 1)}
          </ActionButton>
        </div>
      </section>

      {/* Lenker */}
      <section className="card stack">
        <h2>{tr.clientLink}</h2>
        <p className="muted small">{tr.clientLinkLede}</p>
        <CopyField value={clientLink} label={tr.clientLink} lang={lang} />
        <div className="row">
          <a className="btn btn-outline btn-sm" href={clientLink} target="_blank" rel="noreferrer">{tr.seeAsClient}</a>
        </div>
        <SendInviteForm projectId={id} emails={p.client_email ?? ""} lang={lang} />
      </section>

      {p.kind === "files" ? (
        <section className="card stack">
          <h2>{L("Designfiler", "Design files")}</h2>
          <p className="muted small">{L("Last opp filene kunden skal se på, og send lenken over. Kunden kommenterer direkte på filene og godkjenner.", "Upload the files the client should review and send the link above. The client comments right on the files and approves.")}</p>
          <div><Link className="btn btn-sm" href={`/dashboard/projects/${id}/skisser`}>{L("Last opp og se filer", "Upload and view files")}</Link></div>
        </section>
      ) : (
      <section className="card stack">
        <h2>{tr.viewerHeading}</h2>
        <p className="muted small">
          {tr.viewerLede}
        </p>
        {ownerView ? (
          <div className="row">
            <a className="btn btn-sm" href={ownerView} target="_blank" rel="noreferrer">{tr.openViewer}</a>
            <span className="small muted">{tr.viewerOwnerNote}</span>
          </div>
        ) : (
          <p className="small">{tr.addSiteUrlA}<Link href={`/dashboard/projects/${id}/innstillinger`}>{tr.settings}</Link>{tr.addSiteUrlB}</p>
        )}
        <details className="stack-sm">
          <summary className="small">{tr.altEmbed}</summary>
          <p className="muted small">
            {tr.altEmbedA}<code>&lt;/body&gt;</code>{tr.altEmbedB}
          </p>
          <CopyField value={script} label={tr.scriptLine} lang={lang} />
          {ownerPanel && <a className="small" href={ownerPanel} target="_blank" rel="noreferrer">{tr.openTestPage}</a>}
        </details>
      </section>
      )}
    </div>

    <aside className="stack proj-side" style={{ gap: 28 }}>
      <section className="card stack-sm">
        <h2>{L("Siste aktivitet", "Recent activity")}</h2>
        {activity.length ? (
          <ol className="feed">
            {activity.map((e, i) => (
              <li key={i}>
                <Link href={e.href}>
                  <span className="feed-line"><strong>{e.who}</strong> {e.what}</span>
                  {e.detail && <span className="feed-detail">{e.detail}</span>}
                  <span className="feed-time">{formatDateTime(e.at, lang)}</span>
                </Link>
              </li>
            ))}
          </ol>
        ) : (
          <p className="small muted">{L("Ingenting ennå. Når kunden leverer innhold, kommenterer eller godkjenner, dukker det opp her.", "Nothing yet. When the client adds content, comments or approves, it shows up here.")}</p>
        )}
      </section>

      <section className="card stack-sm">
        <h2>{L("Prosjekt", "Project")}</h2>
        <dl className="facts">
          <div><dt>{L("Kunde", "Client")}</dt><dd>{p.client_name || "–"}</dd></div>
          <div><dt>{L("E-post", "Email")}</dt><dd>{p.client_email ? p.client_email.split(",").map((e) => <span key={e} className="facts-mail">{e.trim()}</span>) : "–"}</dd></div>
          {p.kind !== "files" && <div><dt>{L("Nettside", "Website")}</dt><dd>{p.staging_url ? <a href={p.staging_url} target="_blank" rel="noreferrer">{host || p.staging_url}</a> : "–"}</dd></div>}
          <div><dt>{L("Sist aktiv", "Last active")}</dt><dd>{p.last_client_activity_at ? formatDateTime(p.last_client_activity_at, lang) : L("Ikke ennå", "Not yet")}</dd></div>
          <div><dt>{L("Påminnelser", "Reminders")}</dt><dd>{L(`Hver ${p.reminder_days}. dag`, `Every ${p.reminder_days} days`)}</dd></div>
          <div><dt>{L("Kundens språk", "Client language")}</dt><dd>{p.language === "en" ? "English" : "Norsk"}</dd></div>
          {invRows && invRows.length > 0 && (
            <div><dt>{L("Betalt", "Paid")}</dt><dd><Link href={`/dashboard/projects/${id}/fakturaer`}>{money(inv.paid, lang)} {L("av", "of")} {money(inv.total, lang)}</Link>{inv.overdue > 0 && <span className="late-text"> · {money(inv.overdue, lang)} {L("forfalt", "overdue")}</span>}</dd></div>
          )}
          <div><dt>{L("Opprettet", "Created")}</dt><dd>{formatDateTime(p.created_at, lang)}</dd></div>
        </dl>
        <Link className="small" href={`/dashboard/projects/${id}/innstillinger`}>{L("Endre innstillinger", "Edit settings")}</Link>
      </section>
    </aside>
    </div>
  );
}

function withParam(url: string, key: string, value: string) {
  try {
    const u = new URL(url);
    u.searchParams.set(key, value);
    return u.toString();
  } catch {
    return url;
  }
}
