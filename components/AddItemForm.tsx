"use client";
import { useActionState, useRef, useEffect } from "react";
import { addChecklistItem, type FormState } from "@/app/dashboard/actions";

export function AddItemForm({ projectId, pages }: { projectId: string; pages: string[] }) {
  const [state, action, pending] = useActionState<FormState, FormData>(addChecklistItem, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="card stack">
      <h2>Legg til spørsmål</h2>
      <input type="hidden" name="project_id" value={projectId} />
      <div className="grid-2">
        <label className="field">
          <span>Side (valgfritt)</span>
          <input className="input" name="page" list="pages" maxLength={80} placeholder="Om oss" />
          <datalist id="pages">{pages.map((p) => <option key={p} value={p} />)}</datalist>
        </label>
        <label className="field">
          <span>Svaret skal være</span>
          <select className="select" name="kind" defaultValue="text">
            <option value="text">Tekst</option>
            <option value="image">Bilde</option>
            <option value="file">Fil</option>
          </select>
        </label>
      </div>
      <label className="field">
        <span>Spørsmål eller hva kunden skal levere</span>
        <input className="input" name="title" required maxLength={120} placeholder="Hva gjør bedriften, og hvem er kundene deres?" />
      </label>
      <label className="field">
        <span>Hjelpetekst (valgfritt)</span>
        <input className="input" name="hint" maxLength={200} placeholder="150–300 ord" />
      </label>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <div><button className="btn" disabled={pending}>{pending ? "Legger til …" : "Legg til"}</button></div>
    </form>
  );
}
