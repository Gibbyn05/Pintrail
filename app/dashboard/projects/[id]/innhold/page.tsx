import { getOwnProject, getProjectData, signedUrls } from "@/lib/data";
import { formatDateTime } from "@/lib/i18n";
import { ActionButton } from "@/components/ActionButton";
import { AddItemForm } from "@/components/AddItemForm";
import { deleteChecklistItem, notifyClientNow, toggleChecklistDone } from "@/app/dashboard/actions";
import { pendingQuestionCount } from "@/lib/questionNotice";
import type { ChecklistItem } from "@/lib/types";
import type { UI } from "@/lib/ui";
import { getUi } from "@/lib/uiLang";

export default async function ContentPage(props: PageProps<"/dashboard/projects/[id]/innhold">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { items } = await getProjectData(id);
  const urls = await signedUrls("content", items.flatMap((i) => i.files.map((f) => f.path)));
  const pages = [...new Set(items.map((i) => i.page))];
  const done = items.filter((i) => i.done).length;
  const { lang, tr } = await getUi();
  const en = lang === "en";
  const open = items.length - done;
  const fresh = p.client_email && open ? await pendingQuestionCount(id) : 0;

  return (
    <div className="stack" style={{ gap: 28 }}>
      <div className="spread">
        <p className="muted">
          {items.length ? tr.doneOf(done, items.length) : tr.noQuestionsYet}
          {p.last_client_activity_at && tr.lastActive(formatDateTime(p.last_client_activity_at, lang))}
        </p>
        {items.length > 0 && <div className="progress" style={{ width: 220 }}><span style={{ width: `${Math.round((done / items.length) * 100)}%` }} /></div>}
      </div>

      {p.client_email && open > 0 && (
        <div className="card-flat spread" style={{ gap: 12 }}>
          <p className="small" style={{ margin: 0 }}>
            {fresh > 0
              ? en
                ? `${fresh} new ${fresh === 1 ? "question hasn't" : "questions haven't"} been sent to the client yet. They're sent to the client together automatically, or you can send them now.`
                : `${fresh} ${fresh === 1 ? "nytt spørsmål" : "nye spørsmål"} er ikke sendt til kunden ennå. De sendes samlet til kunden automatisk, eller du kan sende dem nå.`
              : en
                ? `${open} ${open === 1 ? "question is" : "questions are"} still unanswered.`
                : `${open} ${open === 1 ? "spørsmål er" : "spørsmål er"} fortsatt ubesvart.`}
          </p>
          <ActionButton action={notifyClientNow.bind(null, id)} pendingText={en ? "Sending …" : "Sender …"}>
            {fresh > 0 ? (en ? "Notify the client now" : "Varsle kunden nå") : en ? "Send a reminder now" : "Send påminnelse nå"}
          </ActionButton>
        </div>
      )}

      {pages.map((page) => (
        <section key={page} className="stack">
          <h2>{page}</h2>
          <div className="list">
            {items.filter((i) => i.page === page).map((it) => (
              <Item key={it.id} it={it} projectId={id} urls={urls} tr={tr} />
            ))}
          </div>
        </section>
      ))}

      <AddItemForm projectId={id} pages={pages} lang={lang} />
    </div>
  );
}

function Item({ it, projectId, urls, tr }: { it: ChecklistItem; projectId: string; urls: Record<string, string>; tr: UI }) {
  const empty = !it.content && it.files.length === 0;
  return (
    <article className="stack-sm" style={{ gap: 10 }}>
      <div className="spread">
        <div className="row" style={{ gap: 10 }}>
          <span className={`badge ${it.done ? "badge-done" : ""}`}>{it.done ? tr.statusDone : empty ? tr.statusMissing : tr.statusStarted}</span>
          <h3>{it.title}</h3>
          <span className="small muted">{tr.kind[it.kind]}{it.hint ? ` · ${it.hint}` : ""}</span>
        </div>
        <div className="row" style={{ gap: 6 }}>
          <ActionButton action={toggleChecklistDone.bind(null, projectId, it.id, !it.done)}>
            {it.done ? tr.markUndone : tr.markDone}
          </ActionButton>
          <ActionButton
            action={deleteChecklistItem.bind(null, projectId, it.id)}
            className="btn btn-danger btn-sm"
            confirm={tr.confirmDeleteItem(it.title)}
          >
            {tr.delete}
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
