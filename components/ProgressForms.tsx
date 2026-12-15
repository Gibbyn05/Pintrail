"use client";
import { useActionState, useEffect, useRef } from "react";
import { addFollowup, saveDates, type ProgressState } from "@/app/dashboard/progress-actions";
import type { Lang } from "@/lib/types";

// Frist for gjeldende fase og planlagt lansering.
export function ProgressDatesForm({ projectId, phaseDue, launch, lang }: { projectId: string; phaseDue: string | null; launch: string | null; lang: Lang }) {
  const en = lang === "en";
  const [state, action, pending] = useActionState<ProgressState, FormData>(saveDates, {});
  return (
    <form action={action} className="stack-sm">
      <input type="hidden" name="project_id" value={projectId} />
      <div className="date-pair">
        <label className="field">
          <span>{en ? "Phase deadline" : "Frist for fasen"}</span>
          <input className="input" type="date" name="phase_due" defaultValue={phaseDue ?? ""} />
        </label>
        <label className="field">
          <span>{en ? "Planned launch" : "Planlagt lansering"}</span>
          <input className="input" type="date" name="launch_date" defaultValue={launch ?? ""} />
        </label>
      </div>
      <div className="row">
        <button className="btn btn-outline btn-sm" disabled={pending}>{pending ? (en ? "Saving…" : "Lagrer …") : (en ? "Save dates" : "Lagre datoer")}</button>
        {state.error && <span className="error" role="alert">{state.error}</span>}
        {state.ok && <span className="ok" role="status">{state.ok}</span>}
      </div>
    </form>
  );
}

// Egen oppfølging i «Til deg i dag»
export function FollowupForm({ projects, today, lang }: { projects: { id: string; name: string }[]; today: string; lang: Lang }) {
  const en = lang === "en";
  const [state, action, pending] = useActionState<ProgressState, FormData>(addFollowup, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="followup-form">
      <input className="input" name="title" maxLength={200} required placeholder={en ? "Follow up on…" : "Følg opp …"} aria-label={en ? "What to follow up" : "Hva skal følges opp"} />
      <input className="input" type="date" name="due_date" defaultValue={today} required aria-label={en ? "Date" : "Dato"} />
      {projects.length > 0 && (
        <select className="select" name="project_id" defaultValue="" aria-label={en ? "Project" : "Prosjekt"}>
          <option value="">{en ? "No project" : "Uten prosjekt"}</option>
          {projects.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
        </select>
      )}
      <button className="btn btn-outline btn-sm" disabled={pending}>{pending ? (en ? "Adding…" : "Legger til …") : (en ? "Add" : "Legg til")}</button>
      {state.error && <span className="error" role="alert">{state.error}</span>}
    </form>
  );
}
