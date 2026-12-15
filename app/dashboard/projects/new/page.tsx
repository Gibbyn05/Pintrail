import type { Metadata } from "next";
import Link from "next/link";
import { ProjectForm } from "@/components/ProjectForm";
import { createProject } from "@/app/dashboard/actions";
import { getProfile } from "@/lib/data";
import { getUi } from "@/lib/uiLang";

export async function generateMetadata(): Promise<Metadata> {
  const { tr } = await getUi();
  return { title: tr.newProject };
}

export default async function NewProjectPage() {
  const profile = await getProfile();
  const { lang, tr } = await getUi();
  return (
    <>
      <p className="small"><Link href="/dashboard/prosjekter">{tr.back}</Link></p>
      <div className="page-head"><h1>{tr.newProject}</h1></div>
      <ProjectForm action={createProject} defaultLanguage={profile.language} lang={lang} />
    </>
  );
}
