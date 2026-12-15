"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Lang, Message } from "@/lib/types";
import { formatDateTime } from "@/lib/i18n";

type Msg = Pick<Message, "id" | "author_role" | "author_name" | "body" | "created_at">;
const SHOW = 6;

export function PortalMessages({ token, lang, studio, clientName, initial }: { token: string; lang: Lang; studio: string; clientName: string; initial: Msg[] }) {
  const en = lang === "en";
  const [messages, setMessages] = useState(initial);
  const [all, setAll] = useState(false);
  const [name, setName] = useState(clientName);
  const [body, setBody] = useState("");
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState("");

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
  // Hent nye svar fra webdesigneren automatisk mens siden er åpen
  const poll = useCallback(async () => {
    if (busy.current || document.visibilityState !== "visible") return;
    busy.current = true;
    try {
      const r = await fetch(`/api/portal/${token}/messages?after=${encodeURIComponent(last.current)}`, { cache: "no-store" });
      if (r.ok) merge((await r.json()).messages);
    } catch {} finally { busy.current = false; }
  }, [token, merge]);

  useEffect(() => {
    const saved = localStorage.getItem("pt_name");
    if (saved) setName(saved);
    const t = setInterval(poll, 4000);
    document.addEventListener("visibilitychange", poll);
    window.addEventListener("focus", poll);
    return () => { clearInterval(t); document.removeEventListener("visibilitychange", poll); window.removeEventListener("focus", poll); };
  }, [poll]);

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setPending(true);
    try {
      const r = await fetch(`/api/portal/${token}/messages`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, body }) });
      const json = await r.json();
      if (!r.ok) throw new Error(json.error);
      merge([json.message]);
      setBody("");
      localStorage.setItem("pt_name", name);
    } catch (e2) {
      setErr(e2 instanceof Error && e2.message ? e2.message : en ? "Something went wrong." : "Noe gikk galt.");
    } finally {
      setPending(false);
    }
  }

  const hidden = all ? 0 : Math.max(0, messages.length - SHOW);
  return (
    <div className="card stack">
      {messages.length === 0 ? (
        <p className="small muted thread-empty">{en ? `No messages yet. Ask ${studio} anything about the website here.` : `Ingen meldinger ennå. Her kan du spørre ${studio} om alt som gjelder nettsiden.`}</p>
      ) : (
        <>
          {hidden > 0 && <button type="button" className="link-btn small" onClick={() => setAll(true)}>{en ? `Show ${hidden} earlier` : `Vis ${hidden} eldre`}</button>}
          <ol className="thread" aria-live="polite">
            {messages.slice(hidden).map((m) => (
              <li key={m.id} className={m.author_role === "client" ? "is-mine" : ""}>
                <span className="thread-meta"><strong>{m.author_name}</strong> · {formatDateTime(m.created_at, lang)}</span>
                <p className="thread-body">{m.body}</p>
              </li>
            ))}
          </ol>
        </>
      )}
      <form onSubmit={send} className="stack-sm thread-form">
        <label className="field">
          <span className="sr">{en ? "Message" : "Melding"}</span>
          <textarea className="textarea" rows={3} maxLength={4000} required value={body} onChange={(e) => setBody(e.target.value)} placeholder={en ? `Write to ${studio}…` : `Skriv til ${studio} …`} />
        </label>
        <div className="row">
          <label className="field thread-name">
            <span className="sr">{en ? "Your name" : "Navnet ditt"}</span>
            <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name" placeholder={en ? "Your name" : "Navnet ditt"} />
          </label>
          <button className="btn" disabled={pending || !body.trim()}>{pending ? (en ? "Sending…" : "Sender …") : (en ? "Send message" : "Send melding")}</button>
        </div>
        {err && <p className="error" role="alert">{err}</p>}
      </form>
    </div>
  );
}
