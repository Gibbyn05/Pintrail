"use server";
import { revalidatePath } from "next/cache";
import { getOwnProject, requireUser } from "@/lib/data";
import { MAX_REVIEW_FILES, registerReviewFile, removeReviewFile, reviewKind, startReviewUpload } from "@/lib/review";
import { admin } from "@/lib/supabase/admin";
import { getUi } from "@/lib/uiLang";
import type { ReviewFile } from "@/lib/types";

async function msg() {
  const { lang } = await getUi();
  return (nb: string, en: string) => (lang === "en" ? en : nb);
}

export async function reviewUploadUrl(projectId: string, name: string, size: number, type: string) {
  await getOwnProject(projectId);
  const m = await msg();
  if (!reviewKind(name, type)) return { error: m("Bare bilder (PNG, JPG, WebP, GIF), PDF og video (MP4, MOV, WebM) kan gjennomgås.", "Only images (PNG, JPG, WebP, GIF), PDFs and videos (MP4, MOV, WebM) can be reviewed.") };
  const { count, error } = await admin().from("review_files").select("id", { count: "exact", head: true }).eq("project_id", projectId);
  if (error) return { error: m("Skisser krever en databaseoppdatering (0008). Kjør SQL-en i Supabase først.", "Designs need a database update (0008). Run the SQL in Supabase first.") };
  if ((count ?? 0) >= MAX_REVIEW_FILES) return { error: m(`Maks ${MAX_REVIEW_FILES} filer per prosjekt.`, `Max ${MAX_REVIEW_FILES} files per project.`) };
  const r = await startReviewUpload(projectId, name, size);
  if ("error" in r) return { error: r.error === "size" ? (reviewKind(name, type) === "video" ? m("Videoen kan være maks 50 MB.", "Videos can be at most 50 MB.") : m("Filen kan være maks 25 MB.", "Files can be at most 25 MB.")) : m("Kunne ikke starte opplastingen.", "Could not start the upload.") };
  return r;
}

export async function reviewFileAdded(projectId: string, path: string, name: string) {
  const p = await getOwnProject(projectId);
  const m = await msg();
  const { user } = await requireUser();
  const r = await registerReviewFile(p, path, name, user.id);
  if ("error" in r) return { error: r.error === "type" ? m("Bare bilder, PDF og video kan gjennomgås.", "Only images, PDFs and videos can be reviewed.") : r.error === "size" ? m("Filen er for stor.", "The file is too large.") : m("Opplastingen feilet. Prøv igjen.", "The upload failed. Try again.") };
  revalidatePath(`/dashboard/projects/${projectId}`, "layout");
  return {};
}

export async function deleteReviewFile(id: string) {
  const { supabase } = await requireUser();
  // RLS sørger for at bare teamet finner filen
  const { data } = await supabase.from("review_files").select("id, path, project_id").eq("id", id).maybeSingle();
  if (!data) return { error: "?" };
  await removeReviewFile(data as Pick<ReviewFile, "id" | "path">);
  revalidatePath(`/dashboard/projects/${data.project_id}`, "layout");
  return {};
}
