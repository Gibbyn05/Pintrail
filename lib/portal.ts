import "server-only";
import { NextResponse } from "next/server";
import { projectByToken } from "./data";
import { admin } from "./supabase/admin";

// Felles sjekk for kundens API-kall: bare kundelenken gir tilgang, og bare til aktive prosjekter.
export async function clientProject(token: string) {
  const found = await projectByToken(token);
  if (!found || found.role !== "client" || found.project.status !== "active") return null;
  return found.project;
}

export async function touchClientActivity(projectId: string) {
  await admin().from("projects").update({ last_client_activity_at: new Date().toISOString() }).eq("id", projectId);
}

export const jsonError = (status: number, error: string) => NextResponse.json({ error }, { status });

export function safeFileName(name: string) {
  const base = name.normalize("NFKD").replace(/[^\w.\- ]+/g, "").replace(/\s+/g, "-").slice(-80);
  return base || "fil";
}
