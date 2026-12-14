import { getOwnProject, getProjectData } from "@/lib/data";
import { formatDateTime } from "@/lib/i18n";
import { isExtraRound } from "@/lib/types";
import { getUi } from "@/lib/uiLang";

export default async function ApprovalsPage(props: PageProps<"/dashboard/projects/[id]/godkjenning">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { approvals } = await getProjectData(id);
  const { lang, tr } = await getUi();

  return (
    <div className="stack" style={{ gap: 20 }}>
      <p className="muted" style={{ maxWidth: "62ch" }}>
        {tr.approvalLede}
      </p>
      {approvals.length === 0 ? (
        <div className="empty">
          <h2>{tr.noApprovals}</h2>
          <p className="muted">{tr.noApprovalsLede}</p>
        </div>
      ) : (
        <div className="list">
          {approvals.map((a) => (
            <div key={a.id} className="spread">
              <div className="stack-sm" style={{ gap: 4 }}>
                <h3>{a.page_path ? <>{tr.pageLabel} <code>{a.page_path}</code></> : tr.wholeSite}</h3>
                <p className="small muted">
                  {tr.approvedBy(a.approver_name, formatDateTime(a.approved_at, lang), a.round)}
                  {isExtraRound(a.round, p.rounds_included) ? tr.extraParen : ""}
                </p>
              </div>
              <a className="btn btn-outline btn-sm" href={`/api/projects/${id}/approvals/${a.id}/pdf`}>{tr.downloadReceipt}</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
