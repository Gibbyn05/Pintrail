import "server-only";
import { admin } from "./supabase/admin";
import { safeFileName } from "./portal";
import type { ReviewFile } from "./types";

export const MAX_REVIEW_FILE = 25 * 1024 * 1024;
// Video: 50 MB er taket på Supabase Free (global grense). Pro tillater mer: hev også bøtta «content» i Supabase.
export const MAX_REVIEW_VIDEO = 50 * 1024 * 1024;
export const maxReviewSize = (kind: ReviewFile["kind"]) => (kind === "video" ? MAX_REVIEW_VIDEO : MAX_REVIEW_FILE);
export const MAX_REVIEW_FILES = 100;
export const reviewFolder = (projectId: string) => `${projectId}/review`;

// Bilder, PDF og video kan gjennomgås med lapper.
export function reviewKind(name: string, type: string): ReviewFile["kind"] | null {
  const n = name.toLowerCase();
  if (type === "application/pdf" || n.endsWith(".pdf")) return "pdf";
  if (/^image\/(png|jpeg|webp|gif|avif)$/.test(type) || /\.(png|jpe?g|webp|gif|avif)$/.test(n)) return "image";
  if (/^video\/(mp4|quicktime|webm|x-m4v)$/.test(type) || /\.(mp4|m4v|mov|webm)$/.test(n)) return "video";
  return null;
}

export async function startReviewUpload(projectId: string, name: string, size: number) {
  const kind = reviewKind(name, "");
  if (!kind) return { error: "type" as const };
  if (!Number.isFinite(size) || size <= 0 || size > maxReviewSize(kind)) return { error: "size" as const };
  const path = `${reviewFolder(projectId)}/${Date.now()}-${safeFileName(name)}`;
  const { data, error } = await admin().storage.from("content").createSignedUploadUrl(path);
  if (error || !data) return { error: "start" as const };
  return { path: data.path, token: data.token };
}

// Sjekk at filen faktisk ligger i lageret, og registrer den.
export async function registerReviewFile(p: { id: string; owner_id: string }, path: string, name: string, userId: string) {
  if (!path.startsWith(reviewFolder(p.id) + "/") || path.includes("..")) return { error: "path" as const };
  const db = admin();
  const folder = path.slice(0, path.lastIndexOf("/"));
  const file = path.slice(path.lastIndexOf("/") + 1);
  const { data: listed } = await db.storage.from("content").list(folder, { search: file, limit: 5 });
  const obj = listed?.find((o) => o.name === file);
  if (!obj) return { error: "missing" as const };
  const meta = (obj.metadata ?? {}) as { size?: number; mimetype?: string };
  const kind = reviewKind(name || file, meta.mimetype ?? "");
  if (!kind) {
    await db.storage.from("content").remove([path]);
    return { error: "type" as const };
  }
  if ((meta.size ?? 0) > maxReviewSize(kind)) {
    await db.storage.from("content").remove([path]);
    return { error: "size" as const };
  }
  const { data, error } = await db
    .from("review_files")
    .upsert({ project_id: p.id, owner_id: p.owner_id, name: (name || file).slice(0, 160), path, kind, size: meta.size ?? 0, created_by: userId }, { onConflict: "path" })
    .select("*")
    .single();
  if (error || !data) return { error: "db" as const };
  return { file: data as ReviewFile };
}

export async function removeReviewFile(f: Pick<ReviewFile, "id" | "path">) {
  const db = admin();
  await db.storage.from("content").remove([f.path]);
  await db.from("review_files").delete().eq("id", f.id);
}
