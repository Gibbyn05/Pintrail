import Link from "next/link";
import { getOwnProject, getProjectData, signedUrls } from "@/lib/data";
import { formatDateTime } from "@/lib/i18n";
import { env } from "@/lib/env";
import { viewerUrl } from "@/lib/viewer";
import { ActionButton } from "@/components/ActionButton";
import { setCommentStatus } from "@/app/dashboard/actions";
import { isExtraRound, PRIORITY_RANK, type Comment, type Project } from "@/lib/types";

const PRIO = { high: "Høy", mid: "Middels", low: "Lav" } as const;
const DEVICE = { desktop: "PC", tablet: "Nettbrett", mobile: "Mobil" } as const;
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function CommentsPage(props: PageProps<"/dashboard/projects/[id]/kommentarer">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const p = await getOwnProject(id);
  const { comments } = await getProjectData(id);

  const f = {
    status: one(sp.status) || "open",
    prio: one(sp.prio),
    enhet: one(sp.enhet),
    runde: one(sp.runde),
    side: one(sp.side),
  };
  const pages = [...new Set(comments.map((c) => c.page_path))].sort();
  const rounds = [...new Set(comments.map((c) => c.round))].sort((a, b) => a - b);

  const list = comments
    .filter((c) => (f.status === "alle" ? true : c.status === f.status))
    .filter((c) => !f.prio || c.priority === f.prio)
    .filter((c) => !f.enhet || c.device === f.enhet)
    .filter((c) => !f.runde || String(c.round) === f.runde)
    .filter((c) => !f.side || c.page_path === f.side)
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.created_at.localeCompare(a.created_at));

  const shots = await signedUrls("screenshots", list.map((c) => c.screenshot_path ?? ""));
  const openCount = comments.filter((c) => c.status === "open").length;

  return (
    <div className="stack" style={{ gap: 24 }}>
      <form className="filters" method="get">
        <label className="field"><span>Status</span>
          <select className="select" name="status" defaultValue={f.status}>
            <option value="open">Åpne ({openCount})</option>
            <option value="resolved">Rettet</option>
            <option value="alle">Alle</option>
          </select>
        </label>
        <label className="field"><span>Prioritet</span>
          <select className="select" name="prio" defaultValue={f.prio}>
            <option value="">Alle</option>
            <option value="high">Høy</option>
            <option value="mid">Middels</option>
            <option value="low">Lav</option>
          </select>
        </label>
        <label className="field"><span>Visning</span>
          <select className="select" name="enhet" defaultValue={f.enhet}>
            <option value="">Alle</option>
            <option value="desktop">PC</option>
            <option value="tablet">Nettbrett</option>
            <option value="mobile">Mobil</option>
          </select>
        </label>
        <label className="field"><span>Runde</span>
          <select className="select" name="runde" defaultValue={f.runde}>
            <option value="">Alle</option>
            {rounds.map((r) => <option key={r} value={r}>Runde {r}{isExtraRound(r, p.rounds_included) ? " (tillegg)" : ""}</option>)}
          </select>
        </label>
        <label className="field"><span>Side</span>
          <select className="select" name="side" defaultValue={f.side}>
            <option value="">Alle</option>
            {pages.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <button className="btn btn-outline">Filtrer</button>
      </form>

      {list.length === 0 ? (
        <div className="empty">
          <h2>{comments.length === 0 ? "Ingen kommentarer ennå" : "Ingen kommentarer passer filteret"}</h2>
          {comments.length === 0 ? (
            <p className="muted">Når kunden klikker på testsiden og skriver en lapp, dukker den opp her.</p>
          ) : (
            <Link href={`/dashboard/projects/${id}/kommentarer?status=alle`}>Vis alle kommentarer</Link>
          )}
        </div>
      ) : (
        <div className="list">
          {list.map((c) => <CommentRow key={c.id} c={c} p={p} shot={c.screenshot_path ? shots[c.screenshot_path] : undefined} />)}
        </div>
      )}
    </div>
  );
}

function CommentRow({ c, p, shot }: { c: Comment; p: Project; shot?: string }) {
  const link = viewLink(c, p);
  return (
    <article className="comment">
      <div className="stack-sm" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 8 }}>
          <span className={`tag tag-${c.priority}`}>{PRIO[c.priority]}</span>
          <span className={`badge ${isExtraRound(c.round, p.rounds_included) ? "badge-extra" : ""}`}>
            Runde {c.round}{isExtraRound(c.round, p.rounds_included) ? " · tillegg" : ""}
          </span>
          {c.status === "resolved" && <span className="badge badge-done">Rettet</span>}
        </div>
        <p className="note comment-body">{c.body}</p>
        <p className="small muted">
          {c.author_name}{c.author_role === "owner" ? " (deg)" : ""} · {formatDateTime(c.created_at, "nb")} · <code>{c.page_path}</code>
          {c.device && ` · ${DEVICE[c.device]}`}{c.viewport_w ? ` ${c.viewport_w} px` : ""}
        </p>
        {c.text_snippet && <p className="small muted">På teksten: «{c.text_snippet.slice(0, 80)}»</p>}
        <div className="row" style={{ gap: 8 }}>
          {c.status === "open" ? (
            <ActionButton action={setCommentStatus.bind(null, p.id, c.id, "resolved")} className="btn btn-sm" pendingText="Lagrer …">
              Merk som rettet
            </ActionButton>
          ) : (
            <ActionButton action={setCommentStatus.bind(null, p.id, c.id, "open")} pendingText="Lagrer …">
              Åpne igjen
            </ActionButton>
          )}
          {link && <a className="btn btn-outline btn-sm" href={link} target="_blank" rel="noreferrer">Vis på siden</a>}
        </div>
      </div>
      {shot && (
        <a href={shot} target="_blank" rel="noreferrer" aria-label="Åpne skjermbildet i full størrelse">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="thumb" src={shot} alt={`Skjermbilde av området kunden kommenterte på ${c.page_path}`} />
        </a>
      )}
    </article>
  );
}

// Åpner lappen i kommentarvisningen (som selger).
function viewLink(c: Comment, p: Project) {
  return viewerUrl(env.viewerUrl(), p.owner_token, p.staging_url, c.page_url, c.id);
}
