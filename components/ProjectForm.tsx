"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/dashboard/actions";
import type { Project } from "@/lib/types";
import { QuestionsEditor } from "@/components/QuestionsEditor";
import type { Lang } from "@/lib/types";
import { ui } from "@/lib/ui";

export function ProjectForm({
  action,
  project,
  defaultLanguage = "nb",
  lang = "nb",
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  project?: Project;
  defaultLanguage?: "nb" | "en";
  lang?: Lang;
}) {
  const tr = ui(lang);
  const [state, formAction, pending] = useActionState(action, {});
  const editing = !!project;
  return (
    <form action={formAction} className="stack" style={{ maxWidth: 640 }}>
      {project && <input type="hidden" name="id" value={project.id} />}
      <div className="grid-2">
        <label className="field">
          <span>{tr.projectName}</span>
          <input className="input" name="name" required maxLength={120} defaultValue={project?.name} placeholder={tr.projectNamePh} />
        </label>
        <label className="field">
          <span>{tr.clientName}</span>
          <input className="input" name="client_name" required maxLength={120} defaultValue={project?.client_name} placeholder="Ola Hansen" />
        </label>
      </div>
      <label className="field">
        <span>{tr.clientEmail}</span>
        <input className="input" name="client_email" type="text" inputMode="email" defaultValue={project?.client_email ?? ""} placeholder="ola@hansenror.no, kari@hansenror.no" maxLength={2000} />
        <span className="hint">{tr.clientEmailHint}</span>
      </label>
      <label className="field">
        <span>{tr.siteUrl}</span>
        <input className="input" name="staging_url" defaultValue={project?.staging_url ?? ""} placeholder="https://hansenror.no" />
        <span className="hint">{tr.siteUrlHint}</span>
      </label>
      <div className="grid-2">
        <label className="field">
          <span>{tr.rounds}</span>
          <input className="input" name="rounds_included" type="number" min={0} max={20} defaultValue={project?.rounds_included ?? 2} />
          <span className="hint">{tr.roundsHint}</span>
        </label>
        <label className="field">
          <span>{tr.clientLang}</span>
          <select className="select" name="language" defaultValue={project?.language ?? defaultLanguage}>
            <option value="nb">{tr.langNb}</option>
            <option value="en">{tr.langEn}</option>
          </select>
        </label>
      </div>
      {editing ? (
        <label className="field" style={{ maxWidth: 300 }}>
          <span>{tr.reminderAfter}</span>
          <select className="select" name="reminder_days" defaultValue={String(project.reminder_days)}>
            {[1, 2, 3, 5, 7, 14].map((d) => <option key={d} value={d}>{tr.daysIdle(d)}</option>)}
          </select>
        </label>
      ) : (
        <QuestionsEditor lang={lang} />
      )}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.ok && <p className="ok" role="status">{state.ok}</p>}
      <div>
        <button className={editing ? "btn" : "btn btn-primary"} disabled={pending}>
          {editing ? (pending ? tr.saving : tr.saveChanges) : pending ? tr.creatingProject : tr.createProject}
        </button>
      </div>
    </form>
  );
}
