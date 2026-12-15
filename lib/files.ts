import "server-only";
import { admin } from "./supabase/admin";
import { safeFileName } from "./portal";

export const MAX_FILE = 25 * 1024 * 1024;
export const MAX_PROJECT_FILES = 200;

export type ProjectFile = {
  id: string;
  project_id: string;
  role: "owner" | "client";
  uploader_name: string;
  name: string;
  path: string;
  size: number;
  type: string;
  created_at: string;
};

export const filesFolder = (projectId: string) => `${projectId}/files`;

export async function startUpload(projectId: string, name: string, size: number) {
  if (!Number.isFinite(size) || size <= 0 || size > MAX_FILE) return { error: "size" as const };
  const path = `${filesFolder(projectId)}/${Date.now()}-${safeFileName(name)}`;
  const { data, error } = await admin().storage.from("content").createSignedUploadUrl(path);
  if (error || !data) return { error: "start" as const };
  return { path: data.path, token: data.token };
}

// Sjekk at filen faktisk ble lastet opp, og registrer den med ekte størrelse og type
export async function registerUpload(p: { id: string; owner_id: string }, path: string, name: string, role: "owner" | "client", uploader: string) {
  if (!path.startsWith(filesFolder(p.id) + "/") || path.includes("..")) return { error: "path" as const };
  const db = admin();
  const folder = path.slice(0, path.lastIndexOf("/"));
  const file = path.slice(path.lastIndexOf("/") + 1);
  const { data: listed } = await db.storage.from("content").list(folder, { search: file, limit: 5 });
  const obj = listed?.find((o) => o.name === file);
  if (!obj) return { error: "missing" as const };
  const meta = (obj.metadata ?? {}) as { size?: number; mimetype?: string };
  const { data, error } = await db.from("project_files").upsert({
    project_id: p.id, owner_id: p.owner_id, role, uploader_name: uploader.slice(0, 120),
    name: (name || file).slice(0, 160), path, size: meta.size ?? 0, type: meta.mimetype ?? "application/octet-stream",
  }, { onConflict: "path" }).select("*").single();
  if (error || !data) return { error: "db" as const };
  return { file: data as ProjectFile };
}

export async function removeFile(f: Pick<ProjectFile, "id" | "path">) {
  const db = admin();
  await db.storage.from("content").remove([f.path]);
  await db.from("project_files").delete().eq("id", f.id);
}

export function fileSize(n: number) {
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${Math.round(n / 1024)} kB`;
  return `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`;
}
