import Link from "next/link";
import { getOwnProject, getProjectData } from "@/lib/data";
import { env } from "@/lib/env";
import { formatDateTime } from "@/lib/i18n";
import { isExtraRound } from "@/lib/types";
import { viewerUrl } from "@/lib/viewer";
import { CopyField } from "@/components/CopyField";
import { ActionButton } from "@/components/ActionButton";
import { sendInvite, startNextRound } from "@/app/dashboard/actions";

export default async function ProjectOverview(props: PageProps<"/dashboard/projects/[id]">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { items, comments, approvals } = await getProjectData(id);
  const app = env.appUrl();

  const done = items.filter((i) => i.done).length;
  const open = comments.filter((c) => c.status === "open");
  const thisRound = comments.filter((c) => c.round === p.current_round);
  const extra = isExtraRound(p.current_round, p.rounds_included);
  const nextExtra = isExtraRound(p.current_round + 1, p.rounds_included);
  const fullApproval = approvals.find((a) => a.page_path === null);

  const clientLink = `${app}/k/${p.client_token}`;
  const script = `<script src="${app}/p.js" data-project="${p.embed_key}" defer></script>`;
  const ownerView = viewerUrl(app, p.owner_token, p.staging_url);
  const ownerPanel = p.staging_url ? withParam(p.staging_url, "pintrail", p.owner_token) : null;

  return (
    <div className="stack" style={{ gap: 28 }}>
      {/* Status */}
      <section className="grid-3">
        <Link href={`/dashboard/projects/${id}/innhold`} className="card stat">
          <span className="label">Innhold</span>
          <strong>{items.length ? `${done} av ${items.length}` : "Ingen sjekkliste"}</strong>
          {items.length > 0 && <div className="progress"><span style={{ width: `${Math.round((done / items.length) * 100)}%` }} /></div>}
        </Link>
        <Link href={`/dashboard/projects/${id}/kommentarer`} className="card stat">
          <span className="label">Åpne kommentarer</span>
          <strong>{open.length}</strong>
          <span className="row" style={{ gap: 6 }}>
            {(["high", "mid", "low"] as const).map((pr) => {
              const n = open.filter((c) => c.priority === pr).length;
              return n ? <span key={pr} className={`tag tag-${pr}`}>{n} {pr === "high" ? "høy" : pr === "mid" ? "middels" : "lav"}</span> : null;
            })}
          </span>
        </Link>
        <Link href={`/dashboard/projects/${id}/godkjenning`} className="card stat">
          <span className="label">Godkjenning</span>
          <strong>{fullApproval ? "Godkjent" : approvals.length ? `${approvals.length} ${approvals.length === 1 ? "side" : "sider"} godkjent` : "Ikke godkjent ennå"}</strong>
          {fullApproval && <span className="small muted">{fullApproval.approver_name}, {formatDateTime(fullApproval.approved_at, "nb")}</span>}
        </Link>
      </section>

      {/* Runder */}
      <section className="card stack">
        <div className="spread">
          <div className="stack-sm" style={{ gap: 4 }}>
            <h2>Endringsrunde {p.current_round} av {p.rounds_included} avtalte</h2>
            <p className="muted small">
              {thisRound.length} {thisRound.length === 1 ? "kommentar" : "kommentarer"} i denne runden.
              {extra && " Denne runden er utover avtalen og merkes som tilleggsarbeid."}
            </p>
          </div>
          {extra ? <span className="badge badge-extra">Tilleggsarbeid</span> : <span className="badge">Inkludert</span>}
        </div>
        <div className="rounds-bar" aria-label="Runder">
          {Array.from({ length: Math.max(p.rounds_included, p.current_round) }, (_, i) => i + 1).map((r) => (
            <span key={r} className={`round-chip ${r === p.current_round ? "is-current" : ""} ${isExtraRound(r, p.rounds_included) ? "is-extra" : ""}`}>
              Runde {r}
              <small>{isExtraRound(r, p.rounds_included) ? "Tillegg" : "Inkludert"}</small>
            </span>
          ))}
        </div>
        <div>
          <ActionButton
            action={startNextRound.bind(null, id)}
            className="btn btn-outline"
            pendingText="Starter …"
            confirm={nextExtra
              ? `Runde ${p.current_round + 1} er utover de ${p.rounds_included} avtalte rundene og blir merket som tilleggsarbeid. Starte den?`
              : `Starte runde ${p.current_round + 1}? Nye kommentarer havner i den nye runden.`}
          >
            Start runde {p.current_round + 1}
          </ActionButton>
        </div>
      </section>

      {/* Lenker */}
      <section className="card stack">
        <h2>Kundens lenke</h2>
        <p className="muted small">Kunden leverer innhold, ser utkastet og godkjenner her. Ingen konto trengs.</p>
        <CopyField value={clientLink} label="Kundens lenke" />
        <div className="row">
          <a className="btn btn-outline btn-sm" href={clientLink} target="_blank" rel="noreferrer">Se det kunden ser</a>
          <ActionButton action={sendInvite.bind(null, id)} pendingText="Sender …">
            {p.client_email ? `Send lenken til ${p.client_email}` : "Send lenken på e-post"}
          </ActionButton>
        </div>
      </section>

      <section className="card stack">
        <h2>Kommentarvisningen</h2>
        <p className="muted small">
          Pintrail viser nettsiden på sitt eget domene med kommentarpanelet oppå. Du trenger ikke legge inn noe på nettsiden, og besøkende på den ekte siden ser aldri lappene. Kunden kommer hit fra «Åpne utkastet» på sin lenke.
        </p>
        {ownerView ? (
          <div className="row">
            <a className="btn btn-sm" href={ownerView} target="_blank" rel="noreferrer">Åpne kommentarvisningen</a>
            <span className="small muted">Som selger ser du alle lapper og kan merke dem som rettet.</span>
          </div>
        ) : (
          <p className="small">Legg inn adressen til nettsiden under <Link href={`/dashboard/projects/${id}/innstillinger`}>Innstillinger</Link>.</p>
        )}
        <details className="stack-sm">
          <summary className="small">Alternativ: panelet direkte på en egen testside</summary>
          <p className="muted small">
            Har du en testside som bare du og kunden bruker, kan du i stedet lime inn denne linjen rett før <code>&lt;/body&gt;</code>. Panelet vises bare for den som kommer via en Pintrail-lenke. Ikke bruk dette på en nettside som er publisert for alle hvis du vil holde lappene unna.
          </p>
          <CopyField value={script} label="Skriptlinjen" />
          {ownerPanel && <a className="small" href={ownerPanel} target="_blank" rel="noreferrer">Åpne testsiden med panelet</a>}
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
