"use server";
import { createElement } from "react";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { admin } from "@/lib/supabase/admin";
import { requireUser } from "@/lib/data";
import { getWorkspace, seatsUsed } from "@/lib/workspace";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { TeamInvite } from "@/emails/templates";
import { getUi } from "@/lib/uiLang";
import { emailProblem } from "@/lib/emailCheck";
import type { Lang } from "@/lib/types";

export type TeamState = { error?: string; ok?: string };
const L = (l: Lang) => (nb: string, en: string) => (l === "en" ? en : nb);

export async function inviteMember(_: TeamState, f: FormData): Promise<TeamState> {
  const ws = await getWorkspace();
  const { lang } = await getUi();
  const t = L(lang);
  if (!ws.ready) return { error: t("Teamet er ikke slått på ennå.", "Teams are not enabled yet.") };
  if (!ws.isOwner) return { error: t("Bare eieren av teamet kan invitere.", "Only the team owner can invite people.") };
  if (ws.limits.seats < 2) return { error: t("Team er med i Byrå.", "Teams are included in Agency.") };
  const email = String(f.get("email") ?? "").trim().toLowerCase().slice(0, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: t("Skriv en gyldig e-postadresse.", "Enter a valid email address.") };
  const emailErr = await emailProblem(email, { placeholders: false });
  if (emailErr === "disposable") return { error: t("Engangsadresser (tempmail o.l.) kan ikke inviteres.", "Disposable addresses (temp mail and the like) can't be invited.") };
  if (emailErr) return { error: t("Domenet i e-postadressen kan ikke ta imot e-post. Sjekk at den er riktig skrevet.", "The domain in this email address can't receive email. Check that it's spelled correctly.") };
  if (email === ws.email.toLowerCase()) return { error: t("Du er allerede med i teamet.", "You're already on the team.") };

  const db = admin();
  // Allerede medlem?
  const { data: members } = await db.from("team_members").select("user_id").eq("owner_id", ws.ownerId);
  for (const m of members ?? []) {
    const { data } = await db.auth.admin.getUserById(m.user_id);
    if (data.user?.email?.toLowerCase() === email) return { error: t("Personen er allerede med i teamet.", "This person is already on the team.") };
  }
  // Finnes en åpen invitasjon, sendes den på nytt med ny frist.
  const { data: open } = await db.from("team_invites").select("id, token").eq("owner_id", ws.ownerId).is("accepted_at", null).ilike("email", email).maybeSingle();
  let token = open?.token as string | undefined;
  if (open) {
    await db.from("team_invites").update({ expires_at: new Date(Date.now() + 7 * 864e5).toISOString() }).eq("id", open.id);
  } else {
    if ((await seatsUsed(ws.ownerId)) >= ws.limits.seats) return { error: t(`Teamet har plass til ${ws.limits.seats} personer. Fjern noen eller trekk tilbake en invitasjon først.`, `The team has room for ${ws.limits.seats} people. Remove someone or cancel an invitation first.`) };
    const { data, error } = await db.from("team_invites").insert({ owner_id: ws.ownerId, email, invited_by: ws.userId }).select("token").single();
    if (error || !data) return { error: t("Klarte ikke å lage invitasjonen.", "Couldn't create the invitation.") };
    token = data.token as string;
  }
  const studio = ws.profile.studio_name || "Pintrail";
  const sent = await sendEmail({
    to: email,
    subject: lang === "en" ? `Invitation to ${studio} in Pintrail` : `Invitasjon til ${studio} i Pintrail`,
    react: createElement(TeamInvite, { lang, studio, inviter: ws.email, url: `${env.appUrl()}/invitasjon/${token}` }),
    replyTo: ws.email || undefined,
  });
  revalidatePath("/dashboard/team");
  return sent
    ? { ok: t(`Invitasjonen er sendt til ${email}.`, `Invitation sent to ${email}.`) }
    : { error: t(`Invitasjonen er laget, men e-posten ble ikke sendt. Del lenken fra listen under.`, `The invitation was created, but the email wasn't sent. Share the link from the list below.`) };
}

export async function revokeInvite(id: string) {
  const ws = await getWorkspace();
  if (!ws.isOwner) return;
  await admin().from("team_invites").delete().eq("id", id).eq("owner_id", ws.ownerId).is("accepted_at", null);
  revalidatePath("/dashboard/team");
}

export async function removeMember(userId: string) {
  const ws = await getWorkspace();
  if (!ws.isOwner) return;
  await admin().from("team_members").delete().eq("user_id", userId).eq("owner_id", ws.ownerId);
  revalidatePath("/dashboard/team");
}

export async function leaveTeam() {
  const ws = await getWorkspace();
  if (ws.isOwner) return;
  await admin().from("team_members").delete().eq("user_id", ws.userId);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}

// Godta en invitasjon: bare med e-postadressen invitasjonen ble sendt til.
export async function acceptInvite(token: string): Promise<TeamState> {
  const { user } = await requireUser();
  const { lang } = await getUi();
  const t = L(lang);
  const db = admin();
  const { data: inv } = await db.from("team_invites").select("*").eq("token", token).maybeSingle();
  if (!inv || inv.accepted_at || new Date(inv.expires_at) < new Date()) return { error: t("Invitasjonen er brukt eller utløpt. Be om en ny.", "The invitation has been used or has expired. Ask for a new one.") };
  if ((user.email ?? "").toLowerCase() !== String(inv.email).toLowerCase()) return { error: t(`Invitasjonen ble sendt til ${inv.email}. Logg inn med den adressen.`, `The invitation was sent to ${inv.email}. Log in with that address.`) };
  if (inv.owner_id === user.id) return { error: t("Dette er ditt eget team.", "This is your own team.") };
  const { data: current } = await db.from("team_members").select("owner_id").eq("user_id", user.id).maybeSingle();
  if (current && current.owner_id !== inv.owner_id) return { error: t("Du er allerede med i et annet team. Forlat det først under Team.", "You're already on another team. Leave it first under Team.") };
  const { count: ownMembers } = await db.from("team_members").select("user_id", { count: "exact", head: true }).eq("owner_id", user.id);
  if (ownMembers) return { error: t("Du har ditt eget team med medlemmer, og kan ikke bli med i et annet.", "You have your own team with members and can't join another one.") };
  if (!current) {
    const { error } = await db.from("team_members").insert({ user_id: user.id, owner_id: inv.owner_id });
    if (error) return { error: t("Klarte ikke å legge deg til i teamet.", "Couldn't add you to the team.") };
  }
  await db.from("team_invites").update({ accepted_at: new Date().toISOString() }).eq("id", inv.id);
  revalidatePath("/", "layout");
  redirect("/dashboard");
}
