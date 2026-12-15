import Link from "next/link";
import { Tabs } from "@/components/Tabs";
import { getOwnProject } from "@/lib/data";
import { getUi } from "@/lib/uiLang";

export default async function ProjectLayout(props: LayoutProps<"/dashboard/projects/[id]">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const base = `/dashboard/projects/${id}`;
  const { tr } = await getUi();
  return (
    <>
      <p className="small"><Link href="/dashboard/prosjekter">{tr.back}</Link></p>
      <div className="page-head">
        <div className="stack-sm" style={{ gap: 4 }}>
          <h1>{p.name}</h1>
          <p className="muted">
            {p.client_name}
            {p.status === "archived" && <> · <span className="badge">{tr.archived}</span></>}
          </p>
        </div>
      </div>
      <Tabs
        label={tr.projectTabs}
        items={[
          { href: base, label: tr.tabs.overview },
          { href: `${base}/innhold`, label: tr.tabs.content },
          { href: `${base}/kommentarer`, label: tr.tabs.comments },
          { href: `${base}/godkjenning`, label: tr.tabs.approval },
          { href: `${base}/innstillinger`, label: tr.tabs.settings },
        ]}
      />
      {props.children}
    </>
  );
}
