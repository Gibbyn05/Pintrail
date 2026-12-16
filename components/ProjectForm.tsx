"use client";
import { useActionState, useState } from "react";
import type { FormState } from "@/app/dashboard/actions";
import type { Project, ProjectFolder, ProjectKind } from "@/lib/types";
import { QuestionsEditor } from "@/components/QuestionsEditor";
import type { Lang } from "@/lib/types";
import { ui } from "@/lib/ui";

export function ProjectForm({
  action,
  project,
  defaultLanguage = "nb",
  lang = "nb",
  stagingUser = null,
  folders = [],
  defaultFolderId = "",
}: {
  action: (s: FormState, f: FormData) => Promise<FormState>;
  project?: Project;
  defaultLanguage?: "nb" | "en";
  lang?: Lang;
  stagingUser?: string | null;
  folders?: ProjectFolder[];
  defaultFolderId?: string;
}) {
  const tr = ui(lang);
  const en = lang === "en";
  const [state, formAction, pending] = useActionState(action, {});
  const editing = !!project;
  const [kind, setKind] = useState<ProjectKind>(project?.kind ?? "website");
  const files = kind === "files";
  return (
    <form action={formAction} className="stack" style={{ maxWidth: 640 }}>
      {project && <input type="hidden" name="id" value={project.id} />}
      <input type="hidden" name="kind" value={kind} />
      {!editing && (
        <fieldset className="field" style={{ border: 0, padding: 0, margin: 0 }}>
          <legend><span>{en ? "What are you delivering?" : "Hva skal du levere?"}</span></legend>
          <div className="grid-2" style={{ marginTop: 6 }}>
            {([
              ["website", en ? "Website" : "Nettside", en ? "The client comments right on the site." : "Kunden kommenterer rett på nettsiden."],
              ["files", en ? "Design and files" : "Design og filer", en ? "Logo, branding, print. Upload files, send a link." : "Logo, branding, trykk. Last opp filer og send en lenke."],
            ] as const).map(([k, title, text]) => (
              <label key={k} className="card stack-sm" style={{ gap: 4, cursor: "pointer", outline: kind === k ? "2px solid #1D4ED8" : "none" }}>
                <span className="row" style={{ gap: 8 }}>
                  <input type="radio" name="kind_choice" checked={kind === k} onChange={() => setKind(k)} />
                  <strong>{title}</strong>
                </span>
                <span className="small muted">{text}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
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
      {!files && (
        <label className="field">
          <span>{tr.siteUrl}</span>
          <input className="input" name="staging_url" defaultValue={project?.staging_url ?? ""} placeholder="https://hansenror.no" />
          <span className="hint">{tr.siteUrlHint}</span>
        </label>
      )}
      {files && !editing && (
        <p className="hint" style={{ margin: 0 }}>{en ? "You upload the files right after creating the project. Then you get a link to send to the client, where they can view, comment and approve." : "Du laster opp filene rett etter at prosjektet er opprettet. Da får du en lenke du kan sende til kunden, der de kan se, kommentere og godkjenne."}</p>
      )}
      {folders.length > 0 && (
        <label className="field" style={{ maxWidth: 300 }}>
          <span>{en ? "Folder" : "Mappe"}</span>
          <select className="select" name="folder_id" defaultValue={project?.folder_id ?? defaultFolderId}>
            <option value="">{en ? "No folder" : "Ingen mappe"}</option>
            {folders.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
          </select>
        </label>
      )}
      {!files && <details className="field" open={!!stagingUser}>
        <summary style={{ cursor: "pointer", fontWeight: 600 }}>{en ? "The test site is password protected" : "Testsiden er passordbeskyttet"}</summary>
        <div className="stack-sm" style={{ marginTop: 10 }}>
          <p className="hint">
            {en
              ? "If the site asks for a username and password in a pop-up (HTTP login, common on staging sites), enter them here. Pintrail uses them to show the site to you and the client. The password is stored encrypted and never shown again."
              : "Hvis nettsiden ber om brukernavn og passord i en egen dialogboks (HTTP-innlogging, vanlig på testsider), legger du dem inn her. Pintrail bruker dem til å vise siden for deg og kunden. Passordet lagres kryptert og vises aldri igjen."}
          </p>
          <div className="grid-2">
            <label className="field">
              <span>{en ? "Username" : "Brukernavn"}</span>
              <input className="input" name="auth_user" maxLength={200} autoComplete="off" defaultValue={stagingUser ?? ""} />
            </label>
            <label className="field">
              <span>{en ? "Password" : "Passord"}</span>
              <input className="input" name="auth_pass" type="password" maxLength={200} autoComplete="new-password" placeholder={stagingUser ? (en ? "Saved. Leave empty to keep it" : "Lagret. La stå tomt for å beholde") : ""} />
            </label>
          </div>
          {stagingUser && (
            <label className="row small" style={{ gap: 8 }}>
              <input type="checkbox" name="auth_clear" value="1" />
              <span>{en ? "Remove the saved login" : "Fjern innloggingen som er lagret"}</span>
            </label>
          )}
          <p className="hint">{en ? "Sites that use their own login page or a plugin (for example a WordPress password page) aren't covered yet." : "Sider med egen innloggingsside eller programtillegg (for eksempel passordside i WordPress) er ikke dekket ennå."}</p>
        </div>
      </details>}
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
