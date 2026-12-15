import { getOwnProject } from "@/lib/data";
import { ProjectForm } from "@/components/ProjectForm";
import { ActionButton } from "@/components/ActionButton";
import { updateProject, setArchived, deleteProject } from "@/app/dashboard/actions";
import { getUi } from "@/lib/uiLang";
import { stagingAuthUser } from "@/lib/secrets";
import { listFolders } from "@/lib/folders";

export default async function ProjectSettings(props: PageProps<"/dashboard/projects/[id]/innstillinger">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { lang, tr } = await getUi();
  return (
    <div className="stack" style={{ gap: 40 }}>
      <ProjectForm action={updateProject} project={p} lang={lang} stagingUser={await stagingAuthUser(id)} folders={await listFolders()} />
      <section className="stack" style={{ maxWidth: 640 }}>
        <h2>{tr.archiveOrDelete}</h2>
        <p className="muted small">{tr.archiveLede}</p>
        <div className="row">
          <ActionButton action={setArchived.bind(null, id, p.status !== "archived")}>
            {p.status === "archived" ? tr.unarchive : tr.archive}
          </ActionButton>
          <ActionButton
            action={deleteProject.bind(null, id)}
            className="btn btn-danger btn-sm"
            confirm={tr.confirmDeleteProject(p.name)}
          >
            {tr.deleteProject}
          </ActionButton>
        </div>
      </section>
    </div>
  );
}
