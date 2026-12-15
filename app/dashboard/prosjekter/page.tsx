import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/data";
import { getWorkspace } from "@/lib/workspace";
import { planName } from "@/lib/plans";
import { isExtraRound, type Project } from "@/lib/types";
import { getUi } from "@/lib/uiLang";

export async function generateMetadata(): Promise<Metadata> {
  const { tr } = await getUi();
  return { title: tr.projects };
}

type Agg = { done: number; total: number; high: number; mid: number; low: number; approved: boolean };

export default async function ProjectsPage(props: PageProps<"/dashboard/prosjekter">) {
  const sp = await props.searchParams;
  const showArchived = sp.vis === "arkiv";
  const { supabase } = await requireUser();
  const ws = await getWorkspace();
  const { lang, tr } = await getUi();
  const { data } = await supabase
    .from("projects")
    .select("*")
    .eq("owner_id", ws.ownerId)
    .eq("status", showArchived ? "archived" : "active")
    .order("created_at", { ascending: false });
  const projects = (data ?? []) as Project[];
  const ids = projects.map((p) => p.id);

  const agg: Record<string, Agg> = Object.fromEntries(ids.map((id) => [id, { done: 0, total: 0, high: 0, mid: 0, low: 0, approved: false }]));
  if (ids.length) {
    const [items, comments, approvals] = await Promise.all([
      supabase.from("checklist_items").select("project_id, done").in("project_id", ids),
      supabase.from("comments").select("project_id, priority").in("project_id", ids).neq("status", "resolved"),
      supabase.from("approvals").select("project_id").in("project_id", ids).is("page_path", null),
    ]);
    for (const it of items.data ?? []) { agg[it.project_id].total++; if (it.done) agg[it.project_id].done++; }
    for (const c of comments.data ?? []) agg[c.project_id][c.priority as "high" | "mid" | "low"]++;
    for (const a of approvals.data ?? []) agg[a.project_id].approved = true;
  }

  return (
    <>
      <div className="page-head">
        <div className="stack-sm">
          <h1>{showArchived ? tr.archivedProjects : tr.projects}</h1>
          <p className="muted small">
            {showArchived ? <Link href="/dashboard/prosjekter">{tr.showActive}</Link> : <Link href="/dashboard/prosjekter?vis=arkiv">{tr.showArchived}</Link>}
          </p>
        </div>
        {!showArchived && <Link className="btn btn-primary" href="/dashboard/projects/new">{tr.newProject}</Link>}
      </div>
      {ws.ready && !showArchived && Number.isFinite(ws.limits.projects) && (
        <p className="plan-note">
          {lang === "en"
            ? `${planName(ws.plan, lang)}: ${projects.length} of ${ws.limits.projects} active ${ws.limits.projects === 1 ? "project" : "projects"}.`
            : `${planName(ws.plan, lang)}: ${projects.length} av ${ws.limits.projects} aktive prosjekter.`}{" "}
          {projects.length >= ws.limits.projects && <Link href="/dashboard/abonnement">{lang === "en" ? "Upgrade for more" : "Oppgrader for flere"}</Link>}
        </p>
      )}

      {projects.length === 0 ? (
        <div className="empty">
          <h2>{showArchived ? tr.noArchived : tr.firstProject}</h2>
          {!showArchived && (
            <p className="muted">{tr.firstProjectLede}</p>
          )}
        </div>
      ) : (
        <div className="list">
          {projects.map((p) => {
            const a = agg[p.id];
            const open = a.high + a.mid + a.low;
            const pct = a.total ? Math.round((a.done / a.total) * 100) : 0;
            return (
              <Link key={p.id} href={`/dashboard/projects/${p.id}`} className="project-row" style={{ display: "grid", gridTemplateColumns: "minmax(0,2fr) minmax(0,1.2fr) minmax(0,1.3fr) auto", gap: 20, alignItems: "center", textDecoration: "none" }}>
                <div className="stack-sm" style={{ gap: 2 }}>
                  <h3>{p.name}</h3>
                  <span className="muted small">{p.client_name}</span>
                </div>
                <div className="stack-sm" style={{ gap: 6 }}>
                  <span className="small">{tr.contentShort} {a.total ? `${a.done}/${a.total}` : "–"}</span>
                  <div className="progress" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
                </div>
                <div className="row" style={{ gap: 6 }}>
                  {open === 0 ? <span className="small muted">{tr.noOpenComments}</span> : (
                    <>
                      {a.high > 0 && <span className="tag tag-high">{a.high} {tr.prioCount.high}</span>}
                      {a.mid > 0 && <span className="tag tag-mid">{a.mid} {tr.prioCount.mid}</span>}
                      {a.low > 0 && <span className="tag tag-low">{a.low} {tr.prioCount.low}</span>}
                    </>
                  )}
                </div>
                <div className="row" style={{ gap: 6, justifyContent: "flex-end" }}>
                  {a.approved ? <span className="badge badge-done">{tr.approved}</span> : (
                    <span className={`badge ${isExtraRound(p.current_round, p.rounds_included) ? "badge-extra" : ""}`}>
                      {tr.roundOf(p.current_round, p.rounds_included)}
                    </span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </>
  );
}
