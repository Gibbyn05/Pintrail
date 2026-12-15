import "server-only";
import { requireUser } from "./data";
import type { ProjectFolder } from "./types";

// Mapper for prosjekter. Gir tom liste før databaseoppdateringen (0011) er kjørt.
export async function listFolders(): Promise<ProjectFolder[]> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.from("project_folders").select("*").order("name");
  return error ? [] : ((data ?? []) as ProjectFolder[]);
}
