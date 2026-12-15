"use client";
import { useActionState, useEffect, useRef } from "react";
import { addInvoice, type InvoiceState } from "@/app/dashboard/invoice-actions";
import type { Lang } from "@/lib/types";

// Legg inn en faktura til egen oversikt. Med «projects» velges prosjekt i skjemaet.
export function InvoiceForm({ projectId, projects, lang }: { projectId?: string; projects?: { id: string; name: string }[]; lang: Lang }) {
  const en = lang === "en";
  const [state, action, pending] = useActionState<InvoiceState, FormData>(addInvoice, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.added) ref.current?.reset(); }, [state.added]);
  return (
    <form ref={ref} action={action} className="stack-sm">
      {projectId && <input type="hidden" name="project_id" value={projectId} />}
      <div className="invoice-form">
        {projects && (
          <label className="field if-project">
            <span>{en ? "Project" : "Prosjekt"}</span>
            <select className="select" name="project_id" required defaultValue="">
              <option value="" disabled>{en ? "Choose…" : "Velg …"}</option>
              {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
            </select>
          </label>
        )}
        <label className="field if-title">
          <span>{en ? "What for" : "Gjelder"}</span>
          <input className="input" name="title" required maxLength={120} placeholder={en ? "e.g. Deposit 30 %" : "F.eks. Forskudd 30 %"} />
        </label>
        <label className="field if-amount">
          <span>{en ? "Amount (NOK)" : "Beløp (kr)"}</span>
          <input className="input" name="amount" required inputMode="decimal" placeholder="12 500" />
        </label>
        <label className="field if-due">
          <span>{en ? "Due date" : "Forfall"}</span>
          <input className="input" type="date" name="due_date" />
        </label>
        <label className="field if-status">
          <span>Status</span>
          <select className="select" name="status" defaultValue="planned">
            <option value="planned">{en ? "Planned" : "Planlagt"}</option>
            <option value="sent">{en ? "Sent" : "Sendt"}</option>
            <option value="paid">{en ? "Paid" : "Betalt"}</option>
          </select>
        </label>
      </div>
      <label className="field">
        <span>{en ? "Note (optional)" : "Notat (valgfritt)"}</span>
        <input className="input" name="note" maxLength={500} placeholder={en ? "e.g. invoice no. 1042 in Fiken" : "F.eks. fakturanr. 1042 i Fiken"} />
      </label>
      <div className="row">
        <button className="btn btn-outline btn-sm" disabled={pending}>{pending ? (en ? "Adding…" : "Legger til …") : (en ? "Add invoice" : "Legg til faktura")}</button>
        {state.error && <span className="error" role="alert">{state.error}</span>}
        {state.ok && !state.error && <span className="ok" role="status">{state.ok}</span>}
      </div>
    </form>
  );
}
