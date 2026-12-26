import Link from "next/link";
import { Icon } from "@/components/Icon";
import { Tabs } from "@/components/Tabs";
import { getOwnProject, requireUser } from "@/lib/data";
import { getUi } from "@/lib/uiLang";

export default async function ProjectLayout(props: LayoutProps<"/dashboard/projects/[id]">) {
  const { id } = await props.params;
  const base = `/dashboard/projects/${id}`;
  const [p, { tr, lang }, { supabase }] = await Promise.all([getOwnProject(id), getUi(), requireUser()]);
  let unread = supabase.from("messages").select("id", { count: "exact", head: true }).eq("project_id", id).eq("author_role", "client");
  if (p.messages_read_at) unread = unread.gt("created_at", p.messages_read_at);
  const { count } = await unread;
  return (
    <>
      <p className="small"><Link className="back-link" href="/dashboard/prosjekter"><Icon name="back" size={16} />{tr.back}</Link></p>
      <div className="page-head">
        <div className="stack-sm" style={{ gap: 4 }}>
          <h1>{p.name}</h1>
          <p className="muted">
            {p.client_name}
            {p.kind === "files" && <> · <span className="badge">{lang === "en" ? "Design and files" : "Design og filer"}</span></>}
            {p.status === "archived" && <> · <span className="badge">{tr.archived}</span></>}
          </p>
        </div>
      </div>
      <Tabs
        label={tr.projectTabs}
        items={[
          { href: base, label: tr.tabs.overview },
          ...(p.kind === "files" ? [{ href: `${base}/skisser`, label: lang === "en" ? "Design files" : "Designfiler" }] : []),
          { href: `${base}/innhold`, label: tr.tabs.content },
          { href: `${base}/kommentarer`, label: tr.tabs.comments },
          ...(p.kind === "files" ? [] : [{ href: `${base}/skisser`, label: lang === "en" ? "Designs" : "Skisser" }]),
          { href: `${base}/meldinger`, label: (lang === "en" ? "Messages" : "Meldinger") + (count ? ` (${count})` : "") },
          { href: `${base}/filer`, label: lang === "en" ? "Files" : "Filer" },
          { href: `${base}/godkjenning`, label: tr.tabs.approval },
          { href: `${base}/fakturaer`, label: lang === "en" ? "Invoices" : "Fakturaer" },
          { href: `${base}/innstillinger`, label: tr.tabs.settings },
        ]}
      />
      {props.children}
    </>
  );
}
