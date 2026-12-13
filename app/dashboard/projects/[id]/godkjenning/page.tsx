import { getOwnProject, getProjectData } from "@/lib/data";
import { formatDateTime } from "@/lib/i18n";
import { isExtraRound } from "@/lib/types";

export default async function ApprovalsPage(props: PageProps<"/dashboard/projects/[id]/godkjenning">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { approvals } = await getProjectData(id);

  return (
    <div className="stack" style={{ gap: 20 }}>
      <p className="muted" style={{ maxWidth: "62ch" }}>
        Kunden godkjenner i portalen, enten hele nettsiden eller én side om gangen. Navn, tidspunkt og runde lagres, og du kan laste ned en kvittering i PDF for hver godkjenning.
      </p>
      {approvals.length === 0 ? (
        <div className="empty">
          <h2>Ingen godkjenninger ennå</h2>
          <p className="muted">Kunden godkjenner fra lenken sin når nettsiden er klar.</p>
        </div>
      ) : (
        <div className="list">
          {approvals.map((a) => (
            <div key={a.id} className="spread">
              <div className="stack-sm" style={{ gap: 4 }}>
                <h3>{a.page_path ? <>Side <code>{a.page_path}</code></> : "Hele nettsiden"}</h3>
                <p className="small muted">
                  Godkjent av {a.approver_name} · {formatDateTime(a.approved_at, "nb")} · runde {a.round}
                  {isExtraRound(a.round, p.rounds_included) ? " (tillegg)" : ""}
                </p>
              </div>
              <a className="btn btn-outline btn-sm" href={`/api/projects/${id}/approvals/${a.id}/pdf`}>Last ned kvittering (PDF)</a>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
