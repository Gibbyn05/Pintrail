"use client";
import { useActionState, useCallback, useEffect, useRef, useState } from "react";
import { newMessages, sendOwnerMessage, type MessageState } from "@/app/dashboard/message-actions";
import type { Lang, Message } from "@/lib/types";
import { formatDateTime } from "@/lib/i18n";

type Msg = Pick<Message, "id" | "author_role" | "author_name" | "body" | "created_at">;
const POLL_MS = 4000;

// Selgerens tråd: viser meldingene og henter nye automatisk mens siden er åpen.
export function OwnerChat({ projectId, lang, hasEmail, initial }: { projectId: string; lang: Lang; hasEmail: boolean; initial: Msg[] }) {
  const en = lang === "en";
  const [messages, setMessages] = useState(initial);
  const [state, action, pending] = useActionState<MessageState, FormData>(sendOwnerMessage, {});
  const formRef = useRef<HTMLFormElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const last = useRef(initial.at(-1)?.created_at ?? "");
  const busy = useRef(false);

  const merge = useCallback((rows: Msg[]) => {
    if (!rows.length) return;
    setMessages((cur) => {
      const ids = new Set(cur.map((m) => m.id));
      const add = rows.filter((m) => !ids.has(m.id));
      if (!add.length) return cur;
      const next = [...cur, ...add].sort((a, b) => a.created_at.localeCompare(b.created_at));
      last.current = next.at(-1)!.created_at;
      return next;
    });
  }, []);

  const poll = useCallback(async () => {
    if (busy.current) return;
    busy.current = true;
    try { merge(await newMessages(projectId, last.current)); } catch {} finally { busy.current = false; }
  }, [projectId, merge]);

  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === "visible") poll(); }, POLL_MS);
    const now = () => { if (document.visibilityState === "visible") poll(); };
    document.addEventListener("visibilitychange", now);
    window.addEventListener("focus", now);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", now); window.removeEventListener("focus", now); };
  }, [poll]);

  // Etter sending: tøm feltet og vis meldingen med en gang
  useEffect(() => { if (state.sent) { formRef.current?.reset(); poll(); } }, [state.sent, poll]);
  // Server-oppdatering (revalidering) kan også gi nye meldinger
  useEffect(() => { merge(initial); }, [initial, merge]);
  useEffect(() => { endRef.current?.scrollIntoView({ block: "nearest" }); }, [messages.length]);

  return (
    <>
      {messages.length ? (
        <ol className="thread" aria-live="polite">
          {messages.map((m) => (
            <li key={m.id} className={m.author_role === "owner" ? "is-mine" : ""}>
              <span className="thread-meta"><strong>{m.author_name}</strong> · {formatDateTime(m.created_at, lang)}</span>
              <p className="thread-body">{m.body}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="small muted thread-empty">{en ? "No messages yet. Write the first one, for example a status update." : "Ingen meldinger ennå. Skriv den første, for eksempel en statusoppdatering."}</p>
      )}
      <div ref={endRef} />
      <form ref={formRef} action={action} className="stack-sm thread-form">
        <input type="hidden" name="project_id" value={projectId} />
        <label className="field">
          <span className="sr">{en ? "Message" : "Melding"}</span>
          <textarea
            className="textarea" name="body" rows={3} maxLength={4000} required
            placeholder={en ? "Write to the client…" : "Skriv til kunden …"}
            onKeyDown={(e) => { if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) e.currentTarget.form?.requestSubmit(); }}
          />
        </label>
        <div className="row">
          <button className="btn btn-primary" disabled={pending}>{pending ? (en ? "Sending…" : "Sender …") : "Send"}</button>
          <span className="small muted">
            {hasEmail
              ? (en ? "The client gets an email with the message about 10 minutes later." : "Kunden får meldingen på e-post etter ca. 10 minutter.")
              : (en ? "Add the client's email in settings to notify them." : "Legg inn kundens e-post i innstillingene for å varsle kunden.")}
          </span>
          {state.error && <span className="error" role="alert">{state.error}</span>}
        </div>
      </form>
    </>
  );
}
