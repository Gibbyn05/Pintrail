import "server-only";
import { cache } from "react";
import { requireUser } from "./data";
import { admin } from "./supabase/admin";
import { asPlan, PLAN_LIMITS, type Limits, type Plan } from "./plans";
import type { Profile } from "./types";

// Arbeidsflaten innlogget bruker jobber i: sin egen, eller teamet (Byrå) brukeren er med i.
// Abonnement, logo og domene hører til eieren av arbeidsflaten.
export type Workspace = {
  userId: string;
  email: string;
  ownerId: string;
  isOwner: boolean;
  profile: Profile; // eierens profil
  plan: Plan;
  limits: Limits;
  ready: boolean; // false til databaseoppdateringen (20261201000002_plans_teams.sql) er kjørt
};

export const getWorkspace = cache(async (): Promise<Workspace> => {
  const { user } = await requireUser();
  const db = admin();
  // Egen profil hentes samtidig med teamsjekken; bare team-medlemmer trenger en ekstra runde.
  const [member, own] = await Promise.all([
    db.from("team_members").select("owner_id").eq("user_id", user.id).maybeSingle(),
    db.from("profiles").select("*").eq("id", user.id).maybeSingle(),
  ]);
  const ready = !member.error;
  const ownerId = (member.data?.owner_id as string | undefined) ?? user.id;
  const data = ownerId === user.id ? own.data : (await db.from("profiles").select("*").eq("id", ownerId).maybeSingle()).data;
  const profile = (data as Profile | null) ?? { id: ownerId, studio_name: "", logo_path: null, language: "nb" };
  // Før databaseoppdateringen finnes ikke abonnement: da stenges ingenting.
  const plan: Plan = ready ? asPlan(profile.plan) : "byra";
  return { userId: user.id, email: user.email ?? "", ownerId, isOwner: ownerId === user.id, profile, plan, limits: PLAN_LIMITS[plan], ready };
});

export async function activeProjectCount(ownerId: string) {
  const { count } = await admin().from("projects").select("id", { count: "exact", head: true }).eq("owner_id", ownerId).eq("status", "active");
  return count ?? 0;
}

// Plasser i teamet: eieren + medlemmer + åpne invitasjoner.
export async function seatsUsed(ownerId: string) {
  const db = admin();
  const [m, i] = await Promise.all([
    db.from("team_members").select("user_id", { count: "exact", head: true }).eq("owner_id", ownerId),
    db.from("team_invites").select("id", { count: "exact", head: true }).eq("owner_id", ownerId).is("accepted_at", null).gt("expires_at", new Date().toISOString()),
  ]);
  return 1 + (m.count ?? 0) + (i.count ?? 0);
}


// Alle som kan få en lapp tildelt: eieren og teammedlemmene (e-post vises i listen).
export async function teamPeople(ownerId: string): Promise<{ id: string; email: string }[]> {
  const db = admin();
  const { data } = await db.from("team_members").select("user_id").eq("owner_id", ownerId).order("created_at");
  const ids = [ownerId, ...(data ?? []).map((m) => m.user_id as string)];
  return Promise.all(ids.map(async (id) => ({ id, email: (await db.auth.admin.getUserById(id)).data.user?.email ?? "" })));
}
