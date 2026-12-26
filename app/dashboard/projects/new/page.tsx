import type { Metadata } from "next";
import Link from "next/link";
import { Icon } from "@/components/Icon";
import { ProjectForm } from "@/components/ProjectForm";
import { createProject } from "@/app/dashboard/actions";
import { getProfile } from "@/lib/data";
import { getUi } from "@/lib/uiLang";
import { listFolders } from "@/lib/folders";

export async function generateMetadata(): Promise<Metadata> {
  const { tr } = await getUi();
  return { title: tr.newProject };
}

export default async function NewProjectPage(props: PageProps<"/dashboard/projects/new">) {
  const sp = await props.searchParams;
  const folders = await listFolders();
  const mappe = typeof sp.mappe === "string" ? sp.mappe : "";
  const profile = await getProfile();
  const { lang, tr } = await getUi();
  return (
    <>
      <p className="small"><Link className="back-link" href="/dashboard/prosjekter"><Icon name="back" size={16} />{tr.back}</Link></p>
      <div className="page-head"><h1>{tr.newProject}</h1></div>
      <ProjectForm action={createProject} defaultLanguage={profile.language} lang={lang} folders={folders} defaultFolderId={folders.some((x) => x.id === mappe) ? mappe : ""} />
    </>
  );
}
