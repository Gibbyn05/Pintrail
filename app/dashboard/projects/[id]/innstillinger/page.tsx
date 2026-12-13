import { getOwnProject } from "@/lib/data";
import { ProjectForm } from "@/components/ProjectForm";
import { ActionButton } from "@/components/ActionButton";
import { updateProject, setArchived, deleteProject } from "@/app/dashboard/actions";

export default async function ProjectSettings(props: PageProps<"/dashboard/projects/[id]/innstillinger">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  return (
    <div className="stack" style={{ gap: 40 }}>
      <ProjectForm action={updateProject} project={p} />
      <section className="stack" style={{ maxWidth: 640 }}>
        <h2>Arkiver eller slett</h2>
        <p className="muted small">Et arkivert prosjekt teller ikke som aktivt, men lenkene og alt innholdet beholdes.</p>
        <div className="row">
          <ActionButton action={setArchived.bind(null, id, p.status !== "archived")}>
            {p.status === "archived" ? "Gjør aktivt igjen" : "Arkiver prosjektet"}
          </ActionButton>
          <ActionButton
            action={deleteProject.bind(null, id)}
            className="btn btn-danger btn-sm"
            confirm={`Slette «${p.name}» for godt? Kommentarer, filer og godkjenninger slettes, og kundens lenke slutter å virke. Dette kan ikke angres.`}
          >
            Slett prosjektet
          </ActionButton>
        </div>
      </section>
    </div>
  );
}
