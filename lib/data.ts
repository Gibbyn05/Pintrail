import "server-only";
import { notFound, redirect } from "next/navigation";
import { getUser } from "./supabase/server";
import { admin } from "./supabase/admin";
import type { Approval, ChecklistItem, Comment, Profile, Project } from "./types";

export async function requireUser() {
  const { supabase, user } = await getUser();
  if (!user) redirect("/login");
  return { supabase, user };
}

export async function getProfile(): Promise<Profile> {
  const { supabase, user } = await requireUser();
  const { data } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle();
  return (data as Profile) ?? { id: user.id, studio_name: "", logo_path: null, language: "nb" };
}

// Prosjekt som tilhører innlogget selger (RLS sørger for eierskapet).
export async function getOwnProject(id: string): Promise<Project> {
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireUser();
  const { data } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (!data) notFound();
  return data as Project;
}

export async function getProjectData(id: string) {
  const { supabase } = await requireUser();
  const [items, comments, approvals] = await Promise.all([
    supabase.from("checklist_items").select("*").eq("project_id", id).order("sort"),
    supabase.from("comments").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("approvals").select("*").eq("project_id", id).order("approved_at", { ascending: false }),
  ]);
  return {
    items: (items.data ?? []) as ChecklistItem[],
    comments: (comments.data ?? []) as Comment[],
    approvals: (approvals.data ?? []) as Approval[],
  };
}

// Signerte lenker (gyldige i 1 time) for private filer.
export async function signedUrls(bucket: string, paths: string[], expiresIn = 3600): Promise<Record<string, string>> {
  const unique = [...new Set(paths.filter(Boolean))];
  if (!unique.length) return {};
  const { data } = await admin().storage.from(bucket).createSignedUrls(unique, expiresIn);
  const out: Record<string, string> = {};
  for (const d of data ?? []) if (d.path && d.signedUrl) out[d.path] = d.signedUrl;
  return out;
}

export async function logoUrl(path: string | null) {
  if (!path) return null;
  return (await signedUrls("logos", [path], 60 * 60 * 24))[path] ?? null;
}

// Prosjekt via hemmelig lenke (kunde eller selger), uten innlogging.
export async function projectByToken(token: string): Promise<{ project: Project; role: "client" | "owner" } | null> {
  if (!/^[a-z0-9]{16,40}$/.test(token)) return null;
  const { data } = await admin()
    .from("projects")
    .select("*")
    .or(`client_token.eq.${token},owner_token.eq.${token}`)
    .maybeSingle();
  if (!data) return null;
  const project = data as Project;
  return { project, role: project.owner_token === token ? "owner" : "client" };
}

export async function ownerProfile(ownerId: string): Promise<Profile> {
  const { data } = await admin().from("profiles").select("*").eq("id", ownerId).maybeSingle();
  return (data as Profile | null) ?? { id: ownerId, studio_name: "", logo_path: null, language: "nb" };
}
