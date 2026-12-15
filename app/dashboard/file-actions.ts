"use server";
import { revalidatePath } from "next/cache";
import { getOwnProject, ownerProfile, requireUser } from "@/lib/data";
import { MAX_PROJECT_FILES, registerUpload, removeFile, startUpload, type ProjectFile } from "@/lib/files";
import { admin } from "@/lib/supabase/admin";
import { getUi } from "@/lib/uiLang";

async function msg() {
  const { lang } = await getUi();
  return (nb: string, en: string) => (lang === "en" ? en : nb);
}

export async function ownerUploadUrl(projectId: string, name: string, size: number) {
  await getOwnProject(projectId);
  const m = await msg();
  const { count, error } = await admin().from("project_files").select("id", { count: "exact", head: true }).eq("project_id", projectId);
  if (error) return { error: m("Filer krever en databaseoppdatering (0007). Kjør SQL-en i Supabase først.", "Files need a database update (0007). Run the SQL in Supabase first.") };
  if ((count ?? 0) >= MAX_PROJECT_FILES) return { error: m(`Maks ${MAX_PROJECT_FILES} filer per prosjekt.`, `Max ${MAX_PROJECT_FILES} files per project.`) };
  const r = await startUpload(projectId, name, size);
  if ("error" in r) return { error: r.error === "size" ? m("Filen kan være maks 25 MB.", "Files can be at most 25 MB.") : m("Kunne ikke starte opplastingen.", "Could not start the upload.") };
  return r;
}

export async function ownerFileAdded(projectId: string, path: string, name: string) {
  const p = await getOwnProject(projectId);
  const m = await msg();
  const { user } = await requireUser();
  const profile = await ownerProfile(p.owner_id);
  const r = await registerUpload(p, path, name, "owner", profile.studio_name || user.email?.split("@")[0] || "");
  if ("error" in r) return { error: m("Opplastingen feilet. Prøv igjen.", "The upload failed. Try again.") };
  revalidatePath(`/dashboard/projects/${projectId}`, "layout");
  return {};
}

export async function deleteProjectFile(id: string) {
  const { supabase } = await requireUser();
  // RLS sørger for at bare teamet finner filen
  const { data } = await supabase.from("project_files").select("id, path, project_id").eq("id", id).maybeSingle();
  if (!data) return { error: "?" };
  await removeFile(data as Pick<ProjectFile, "id" | "path">);
  revalidatePath(`/dashboard/projects/${data.project_id}`, "layout");
  return {};
}
