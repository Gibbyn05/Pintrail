import type { Metadata } from "next";
import Link from "next/link";
import { ProjectForm } from "@/components/ProjectForm";
import { createProject } from "@/app/dashboard/actions";
import { getProfile } from "@/lib/data";

export const metadata: Metadata = { title: "Nytt prosjekt" };

export default async function NewProjectPage() {
  const profile = await getProfile();
  return (
    <>
      <p className="small"><Link href="/dashboard">← Prosjekter</Link></p>
      <div className="page-head"><h1>Nytt prosjekt</h1></div>
      <ProjectForm action={createProject} defaultLanguage={profile.language} />
    </>
  );
}
