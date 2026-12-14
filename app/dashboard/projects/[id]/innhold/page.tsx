import { getOwnProject, getProjectData, signedUrls } from "@/lib/data";
import { formatDateTime } from "@/lib/i18n";
import { ActionButton } from "@/components/ActionButton";
import { AddItemForm } from "@/components/AddItemForm";
import { deleteChecklistItem, toggleChecklistDone } from "@/app/dashboard/actions";
import type { ChecklistItem } from "@/lib/types";

const KIND = { text: "Tekst", image: "Bilde", file: "Fil" } as const;

export default async function ContentPage(props: PageProps<"/dashboard/projects/[id]/innhold">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { items } = await getProjectData(id);
  const urls = await signedUrls("content", items.flatMap((i) => i.files.map((f) => f.path)));
  const pages = [...new Set(items.map((i) => i.page))];
  const done = items.filter((i) => i.done).length;

  return (
    <div className="stack" style={{ gap: 28 }}>
      <div className="spread">
        <p className="muted">
          {items.length ? `${done} av ${items.length} ferdig.` : "Ingen spørsmål ennå. Kunden ser ikke innholdsdelen før du legger til et."}
          {p.last_client_activity_at && ` Kunden var sist aktiv ${formatDateTime(p.last_client_activity_at, "nb")}.`}
        </p>
        {items.length > 0 && <div className="progress" style={{ width: 220 }}><span style={{ width: `${Math.round((done / items.length) * 100)}%` }} /></div>}
      </div>

      {pages.map((page) => (
        <section key={page} className="stack">
          <h2>{page}</h2>
          <div className="list">
            {items.filter((i) => i.page === page).map((it) => (
              <Item key={it.id} it={it} projectId={id} urls={urls} />
            ))}
          </div>
        </section>
      ))}

      <AddItemForm projectId={id} pages={pages} />
    </div>
  );
}

function Item({ it, projectId, urls }: { it: ChecklistItem; projectId: string; urls: Record<string, string> }) {
  const empty = !it.content && it.files.length === 0;
  return (
    <article className="stack-sm" style={{ gap: 10 }}>
      <div className="spread">
        <div className="row" style={{ gap: 10 }}>
          <span className={`badge ${it.done ? "badge-done" : ""}`}>{it.done ? "Ferdig" : empty ? "Mangler" : "Påbegynt"}</span>
          <h3>{it.title}</h3>
          <span className="small muted">{KIND[it.kind]}{it.hint ? ` · ${it.hint}` : ""}</span>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <ActionButton action={toggleChecklistDone.bind(null, projectId, it.id, !it.done)}>
            {it.done ? "Marker som ikke ferdig" : "Marker som ferdig"}
          </ActionButton>
          <ActionButton
            action={deleteChecklistItem.bind(null, projectId, it.id)}
            className="btn btn-danger btn-sm"
            confirm={`Slette «${it.title}»? Tekst og filer kunden har lastet opp her, slettes også.`}
          >
            Slett
          </ActionButton>
        </div>
      </div>
      {it.content && <div className="card-flat" style={{ whiteSpace: "pre-wrap" }}>{it.content}</div>}
      {it.files.length > 0 && (
        <div className="files">
          {it.files.map((f) => (
            <a key={f.path} href={urls[f.path]} target="_blank" rel="noreferrer" className="file">
              {f.type.startsWith("image/") && urls[f.path] ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={urls[f.path]} alt="" />
              ) : (
                <span className="file-icon" aria-hidden="true">{f.name.split(".").pop()?.toUpperCase().slice(0, 4)}</span>
              )}
              <span className="small">{f.name}</span>
            </a>
          ))}
        </div>
      )}
    </article>
  );
}
