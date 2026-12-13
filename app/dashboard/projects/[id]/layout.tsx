import Link from "next/link";
import { Tabs } from "@/components/Tabs";
import { getOwnProject } from "@/lib/data";

export default async function ProjectLayout(props: LayoutProps<"/dashboard/projects/[id]">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const base = `/dashboard/projects/${id}`;
  return (
    <>
      <p className="small"><Link href="/dashboard">← Prosjekter</Link></p>
      <div className="page-head">
        <div className="stack-sm" style={{ gap: 4 }}>
          <h1>{p.name}</h1>
          <p className="muted">
            {p.client_name}
            {p.status === "archived" && <> · <span className="badge">Arkivert</span></>}
          </p>
        </div>
      </div>
      <Tabs
        items={[
          { href: base, label: "Oversikt" },
          { href: `${base}/innhold`, label: "Innhold" },
          { href: `${base}/kommentarer`, label: "Kommentarer" },
          { href: `${base}/godkjenning`, label: "Godkjenning" },
          { href: `${base}/innstillinger`, label: "Innstillinger" },
        ]}
      />
      {props.children}
    </>
  );
}
