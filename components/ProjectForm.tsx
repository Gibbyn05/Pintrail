"use client";
import { useActionState } from "react";
import type { FormState } from "@/app/dashboard/actions";
import type { Project } from "@/lib/types";

export function ProjectForm({
  action,
  project,
  defaultLanguage = "nb",
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  project?: Project;
  defaultLanguage?: "nb" | "en";
}) {
  const [state, formAction, pending] = useActionState(action, {});
  const editing = !!project;
  return (
    <form action={formAction} className="stack" style={{ maxWidth: 640 }}>
      {project && <input type="hidden" name="id" value={project.id} />}
      <div className="grid-2">
        <label className="field">
          <span>Prosjektnavn</span>
          <input className="input" name="name" required maxLength={120} defaultValue={project?.name} placeholder="Ny nettside for Hansen Rør" />
        </label>
        <label className="field">
          <span>Kundens navn</span>
          <input className="input" name="client_name" required maxLength={120} defaultValue={project?.client_name} placeholder="Ola Hansen" />
        </label>
      </div>
      <label className="field">
        <span>Kundens e-post</span>
        <input className="input" name="client_email" type="text" inputMode="email" defaultValue={project?.client_email ?? ""} placeholder="ola@hansenror.no, kari@hansenror.no" maxLength={2000} />
        <span className="hint">Én eller flere adresser, skilt med komma. Brukes til lenken, påminnelser om innhold og beskjed når du har rettet noe.</span>
      </label>
      <label className="field">
        <span>Adressen til nettsiden</span>
        <input className="input" name="staging_url" defaultValue={project?.staging_url ?? ""} placeholder="https://hansenror.no" />
        <span className="hint">Kunden kommenterer en kopi av siden på Pintrail. Du trenger ikke legge inn noe på selve nettsiden. Kan legges inn senere.</span>
      </label>
      <div className="grid-2">
        <label className="field">
          <span>Avtalte endringsrunder</span>
          <input className="input" name="rounds_included" type="number" min={0} max={20} defaultValue={project?.rounds_included ?? 2} />
          <span className="hint">Runder utover dette merkes som tilleggsarbeid.</span>
        </label>
        <label className="field">
          <span>Språk for kunden</span>
          <select className="select" name="language" defaultValue={project?.language ?? defaultLanguage}>
            <option value="nb">Norsk</option>
            <option value="en">Engelsk</option>
          </select>
        </label>
      </div>
      {editing ? (
        <label className="field" style={{ maxWidth: 300 }}>
          <span>Påminnelse om innhold etter</span>
          <select className="select" name="reminder_days" defaultValue={String(project.reminder_days)}>
            {[1, 2, 3, 5, 7, 14].map((d) => <option key={d} value={d}>{d} {d === 1 ? "dag" : "dager"} uten aktivitet</option>)}
          </select>
        </label>
      ) : (
        <label className="row small">
          <input type="checkbox" name="use_template" defaultChecked /> Start med standard sjekkliste (forside, om oss, tjenester, kontakt og logo)
        </label>
      )}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.ok && <p className="ok" role="status">{state.ok}</p>}
      <div>
        <button className={editing ? "btn" : "btn btn-primary"} disabled={pending}>
          {editing ? (pending ? "Lagrer …" : "Lagre endringer") : pending ? "Lager prosjekt …" : "Lag prosjekt"}
        </button>
      </div>
    </form>
  );
}
