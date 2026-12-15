"use client";
import { useActionState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { sendOwnerMessage, type MessageState } from "@/app/dashboard/message-actions";
import type { Lang } from "@/lib/types";

export function OwnerMessageForm({ projectId, lang, hasEmail }: { projectId: string; lang: Lang; hasEmail: boolean }) {
  const en = lang === "en";
  const [state, action, pending] = useActionState<MessageState, FormData>(sendOwnerMessage, {});
  const ref = useRef<HTMLFormElement>(null);
  const router = useRouter();
  useEffect(() => { if (state.sent) ref.current?.reset(); }, [state.sent]);
  // Hent nye meldinger fra kunden mens siden er åpen
  useEffect(() => {
    const t = setInterval(() => { if (document.visibilityState === "visible") router.refresh(); }, 20000);
    return () => clearInterval(t);
  }, [router]);
  return (
    <form ref={ref} action={action} className="stack-sm thread-form">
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
        <button className="btn btn-primary" disabled={pending}>{pending ? (en ? "Sending…" : "Sender …") : (en ? "Send" : "Send")}</button>
        <span className="small muted">
          {hasEmail
            ? (en ? "The client gets an email with the message about 10 minutes later." : "Kunden får meldingen på e-post etter ca. 10 minutter.")
            : (en ? "Add the client's email in settings to notify them." : "Legg inn kundens e-post i innstillingene for å varsle kunden.")}
        </span>
        {state.error && <span className="error" role="alert">{state.error}</span>}
      </div>
    </form>
  );
}
