import Link from "next/link";
import { getOwnProject, getProjectData, ownerProfile, clientBase } from "@/lib/data";
import { env } from "@/lib/env";
import { formatDateTime } from "@/lib/i18n";
import { isExtraRound } from "@/lib/types";
import { viewerUrl } from "@/lib/viewer";
import { CopyField } from "@/components/CopyField";
import { ActionButton } from "@/components/ActionButton";
import { startNextRound } from "@/app/dashboard/actions";
import { SendInviteForm } from "@/components/SendInviteForm";
import { getUi } from "@/lib/uiLang";

export default async function ProjectOverview(props: PageProps<"/dashboard/projects/[id]">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { items, comments, approvals } = await getProjectData(id);
  const app = env.appUrl();
  const { lang, tr } = await getUi();

  const done = items.filter((i) => i.done).length;
  const open = comments.filter((c) => c.status === "open");
  const thisRound = comments.filter((c) => c.round === p.current_round);
  const extra = isExtraRound(p.current_round, p.rounds_included);
  const nextExtra = isExtraRound(p.current_round + 1, p.rounds_included);
  const fullApproval = approvals.find((a) => a.page_path === null);

  const clientLink = `${clientBase(await ownerProfile(p.owner_id))}/k/${p.client_token}`;
  const script = `<script src="${app}/p.js" data-project="${p.embed_key}" defer></script>`;
  const ownerView = viewerUrl(env.viewerUrl(), p.owner_token, p.staging_url);
  const ownerPanel = p.staging_url ? withParam(p.staging_url, "pintrail", p.owner_token) : null;

  return (
    <div className="stack" style={{ gap: 28 }}>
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
