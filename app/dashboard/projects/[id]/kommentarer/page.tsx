import Link from "next/link";
import { getOwnProject, getProjectData, requireUser, signedUrls } from "@/lib/data";
import { getWorkspace, teamPeople } from "@/lib/workspace";
import { AssignSelect } from "@/components/AssignSelect";
import { formatDateTime, timecode } from "@/lib/i18n";
import { env } from "@/lib/env";
import { viewerUrl } from "@/lib/viewer";
import { ActionButton } from "@/components/ActionButton";
import { setCommentStatus } from "@/app/dashboard/actions";
import { isExtraRound, PRIORITY_RANK, type Comment, type Lang, type Project, type ReviewFile } from "@/lib/types";
import type { UI } from "@/lib/ui";
import { getUi } from "@/lib/uiLang";
const one = (v: string | string[] | undefined) => (typeof v === "string" ? v : "");

export default async function CommentsPage(props: PageProps<"/dashboard/projects/[id]/kommentarer">) {
  const { id } = await props.params;
  const sp = await props.searchParams;
  const p = await getOwnProject(id);
  const { comments } = await getProjectData(id);
  const { lang, tr } = await getUi();
  const ws = await getWorkspace();
  const people = ws.limits.seats > 1 ? await teamPeople(ws.ownerId) : [];
  const { supabase } = await requireUser();
  const { data: fileRows } = await supabase.from("review_files").select("id, name").eq("project_id", id);
  const files = new Map(((fileRows ?? []) as Pick<ReviewFile, "id" | "name">[]).map((x) => [x.id, x.name]));

  const f = {
    status: one(sp.status) || "aktive",
    tildelt: one(sp.tildelt),
    prio: one(sp.prio),
    enhet: one(sp.enhet),
    runde: one(sp.runde),
    side: one(sp.side),
  };
  const pageName = (c: Comment) => (c.file_id ? files.get(c.file_id) ?? c.page_path : c.page_path);
  const pages = [...new Set(comments.map((c) => c.page_path))].sort();
  const rounds = [...new Set(comments.map((c) => c.round))].sort((a, b) => a - b);

  const list = comments
    .filter((c) => (f.status === "alle" ? true : f.status === "aktive" ? c.status !== "resolved" : c.status === f.status))
    .filter((c) => !f.tildelt || (f.tildelt === "ingen" ? !c.assigned_to : c.assigned_to === (f.tildelt === "meg" ? ws.userId : f.tildelt)))
    .filter((c) => !f.prio || c.priority === f.prio)
    .filter((c) => !f.enhet || c.device === f.enhet)
    .filter((c) => !f.runde || String(c.round) === f.runde)
    .filter((c) => !f.side || c.page_path === f.side)
    .sort((a, b) => PRIORITY_RANK[a.priority] - PRIORITY_RANK[b.priority] || b.created_at.localeCompare(a.created_at));

  const shots = await signedUrls("screenshots", list.map((c) => c.screenshot_path ?? ""));
  const openCount = comments.filter((c) => c.status !== "resolved").length;

  return (
    <div className="stack" style={{ gap: 24 }}>
      <form className="filters" method="get">
        <label className="field"><span>{tr.status}</span>
          <select className="select" name="status" defaultValue={f.status}>
            <option value="aktive">{tr.openN(openCount)}</option>
            <option value="open">{lang === "en" ? "Not started" : "Ikke startet"}</option>
            <option value="in_progress">{tr.inProgress}</option>
            <option value="resolved">{tr.resolved}</option>
            <option value="alle">{tr.all}</option>
          </select>
        </label>
        {people.length > 1 && (
          <label className="field"><span>{tr.assignee}</span>
            <select className="select" name="tildelt" defaultValue={f.tildelt}>
              <option value="">{tr.all}</option>
              <option value="meg">{tr.assignedToMe}</option>
              <option value="ingen">{tr.unassigned}</option>
              {people.filter((x) => x.id !== ws.userId).map((x) => <option key={x.id} value={x.id}>{x.email}</option>)}
            </select>
          </label>
        )}
        <label className="field"><span>{tr.priority}</span>
          <select className="select" name="prio" defaultValue={f.prio}>
            <option value="">{tr.all}</option>
            <option value="high">{tr.prio.high}</option>
            <option value="mid">{tr.prio.mid}</option>
            <option value="low">{tr.prio.low}</option>
          </select>
        </label>
        <label className="field"><span>{tr.view}</span>
          <select className="select" name="enhet" defaultValue={f.enhet}>
            <option value="">{tr.all}</option>
            <option value="desktop">{tr.device.desktop}</option>
            <option value="tablet">{tr.device.tablet}</option>
            <option value="mobile">{tr.device.mobile}</option>
          </select>
        </label>
        <label className="field"><span>{tr.roundLabel}</span>
          <select className="select" name="runde" defaultValue={f.runde}>
            <option value="">{tr.all}</option>
            {rounds.map((r) => <option key={r} value={r}>{tr.round(r)}{isExtraRound(r, p.rounds_included) ? tr.extraParen : ""}</option>)}
          </select>
        </label>
        <label className="field"><span>{tr.page}</span>
          <select className="select" name="side" defaultValue={f.side}>
            <option value="">{tr.all}</option>
            {pages.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <button className="btn btn-outline">{tr.filter}</button>
      </form>

      {list.length === 0 ? (
        <div className="empty">
          <h2>{comments.length === 0 ? tr.noComments : tr.noMatch}</h2>
          {comments.length === 0 ? (
            <p className="muted">{tr.noCommentsLede}</p>
          ) : (
            <Link href={`/dashboard/projects/${id}/kommentarer?status=alle`}>{tr.showAllComments}</Link>
          )}
        </div>
      ) : (
        <div className="list">
          {list.map((c) => <CommentRow key={c.id} c={c} p={p} shot={c.screenshot_path ? shots[c.screenshot_path] : undefined} tr={tr} lang={lang} people={people} where={pageName(c)} />)}
        </div>
      )}
    </div>
  );
}

function CommentRow({ c, p, shot, tr, lang, people, where }: { c: Comment; p: Project; shot?: string; tr: UI; lang: Lang; people: { id: string; email: string }[]; where: string }) {
  const link = viewLink(c, p);
  return (
    <article className="comment">
      <div className="stack-sm" style={{ gap: 10 }}>
        <div className="row" style={{ gap: 8 }}>
          <span className={`tag tag-${c.priority}`}>{tr.prio[c.priority]}</span>
          <span className={`badge ${isExtraRound(c.round, p.rounds_included) ? "badge-extra" : ""}`}>
            {tr.round(c.round)}{isExtraRound(c.round, p.rounds_included) ? tr.extraDot : ""}
          </span>
          {c.status === "resolved" && <span className="badge badge-done">{tr.resolved}</span>}
          {c.status === "in_progress" && <span className="badge badge-progress">{tr.inProgress}</span>}
        </div>
        <p className="note comment-body">{c.body}</p>
        <p className="small muted">
          {c.author_name}{c.author_role === "owner" ? tr.you : ""} · {formatDateTime(c.created_at, lang)} · <code>{where}</code>{c.file_id && c.time_sec != null ? ` · ${lang === "en" ? "at" : "ved"} ${timecode(c.time_sec, true)}` : c.file_id && c.page_no ? ` · ${lang === "en" ? "page" : "side"} ${c.page_no}` : ""}
          {c.device && ` · ${tr.device[c.device]}`}{c.viewport_w ? ` ${c.viewport_w} px` : ""}
        </p>
        {c.text_snippet && <p className="small muted">{tr.onText(c.text_snippet.slice(0, 80))}</p>}
        <div className="row" style={{ gap: 8 }}>
          {c.status === "open" && (
            <ActionButton action={setCommentStatus.bind(null, p.id, c.id, "in_progress")} className="btn btn-outline btn-sm" pendingText={tr.saving}>
              {tr.startWork}
            </ActionButton>
          )}
          {c.status !== "resolved" ? (
            <ActionButton action={setCommentStatus.bind(null, p.id, c.id, "resolved")} className="btn btn-sm" pendingText={tr.saving}>
              {tr.markResolved}
            </ActionButton>
          ) : (
            <ActionButton action={setCommentStatus.bind(null, p.id, c.id, "open")} pendingText={tr.saving}>
              {tr.reopen}
            </ActionButton>
          )}
          {c.status === "in_progress" && (
            <ActionButton action={setCommentStatus.bind(null, p.id, c.id, "open")} pendingText={tr.saving}>
              {tr.reopen}
            </ActionButton>
          )}
          {people.length > 1 && <AssignSelect projectId={p.id} commentId={c.id} value={c.assigned_to ?? ""} people={people} label={tr.assignTo} none={tr.unassigned} />}
          {link && <a className="btn btn-outline btn-sm" href={link} target="_blank" rel="noreferrer">{tr.showOnPage}</a>}
        </div>
      </div>
      {shot && (
        <a href={shot} target="_blank" rel="noreferrer" aria-label={tr.openShot}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img className="thumb" src={shot} alt={tr.shotAlt(c.page_path)} />
        </a>
      )}
    </article>
  );
}

// Åpner lappen i kommentarvisningen (som selger).
function viewLink(c: Comment, p: Project) {
  if (c.file_id) return `${env.appUrl()}/r/${p.owner_token}/${c.file_id}?note=${c.id}`;
  return viewerUrl(env.viewerUrl(), p.owner_token, p.staging_url, c.page_url, c.id);
}
