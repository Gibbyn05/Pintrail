"use client";
import { useActionState, useRef, useEffect } from "react";
import { addChecklistItem, type FormState } from "@/app/dashboard/actions";
import type { Lang } from "@/lib/types";
import { ui } from "@/lib/ui";

export function AddItemForm({ projectId, pages, lang = "nb" }: { projectId: string; pages: string[]; lang?: Lang }) {
  const tr = ui(lang);
  const [state, action, pending] = useActionState<FormState, FormData>(addChecklistItem, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="card stack">
      <h2>{tr.addQuestion}</h2>
      <input type="hidden" name="project_id" value={projectId} />
      <div className="grid-2">
        <label className="field">
          <span>{tr.pageOptional}</span>
          <input className="input" name="page" list="pages" maxLength={80} placeholder={tr.pagePh} />
          <datalist id="pages">{pages.map((p) => <option key={p} value={p} />)}</datalist>
        </label>
        <label className="field">
          <span>{tr.answerKind}</span>
          <select className="select" name="kind" defaultValue="text">
            <option value="text">{tr.kind.text}</option>
            <option value="image">{tr.kind.image}</option>
            <option value="file">{tr.kind.file}</option>
          </select>
        </label>
      </div>
      <label className="field">
        <span>{tr.questionLabel}</span>
        <input className="input" name="title" required maxLength={120} placeholder={tr.questionPh} />
      </label>
      <label className="field">
        <span>{tr.hintOptional}</span>
        <input className="input" name="hint" maxLength={200} placeholder={tr.hintPh} />
      </label>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <div><button className="btn" disabled={pending}>{pending ? tr.adding : tr.add}</button></div>
    </form>
  );
}
