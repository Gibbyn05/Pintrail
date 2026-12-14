import type { Metadata } from "next";
import Link from "next/link";
import { admin } from "@/lib/supabase/admin";
import { getWorkspace, seatsUsed } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { env } from "@/lib/env";
import { formatDateTime } from "@/lib/i18n";
import { planName } from "@/lib/plans";
import { InviteForm } from "@/components/InviteForm";
import { ActionButton } from "@/components/ActionButton";
import { CopyField } from "@/components/CopyField";
import { leaveTeam, removeMember, revokeInvite } from "./actions";

export async function generateMetadata(): Promise<Metadata> {
  return { title: "Team" };
}

export default async function TeamPage() {
  const ws = await getWorkspace();
  const { lang } = await getUi();
  const en = lang === "en";
  const studio = ws.profile.studio_name || (en ? "Your team" : "Teamet ditt");

  if (!ws.ready || ws.limits.seats < 2) {
    return (
      <>
        <div className="page-head"><h1>Team</h1></div>
        <div className="card stack" style={{ maxWidth: 560 }}>
          <span className="badge" style={{ alignSelf: "flex-start" }}>{en ? "Agency" : "Byrå"}</span>
          <h2>{en ? "Work together on the same projects" : "Jobb sammen i de samme prosjektene"}</h2>
          <p className="muted">
            {en
              ? "With Agency you can invite up to 4 colleagues. Everyone sees the same projects, comments and approvals, and clients still only see your studio."
              : "Med Byrå kan du invitere opptil 4 kolleger. Alle ser de samme prosjektene, kommentarene og godkjenningene, og kunden ser fortsatt bare studioet ditt."}
          </p>
          <div><Link className="btn btn-primary" href="/dashboard/abonnement">{en ? "See plans" : "Se abonnementene"}</Link></div>
        </div>
      </>
    );
  }

  const db = admin();
  const [{ data: memberRows }, { data: invites }, used] = await Promise.all([
    db.from("team_members").select("user_id, role, created_at").eq("owner_id", ws.ownerId).order("created_at"),
    ws.isOwner
      ? db.from("team_invites").select("id, email, token, created_at, expires_at").eq("owner_id", ws.ownerId).is("accepted_at", null).order("created_at", { ascending: false })
      : Promise.resolve({ data: [] as { id: string; email: string; token: string; created_at: string; expires_at: string }[] }),
    seatsUsed(ws.ownerId),
  ]);
  const emailOf = async (id: string) => (await db.auth.admin.getUserById(id)).data.user?.email ?? "";
  const owner = { id: ws.ownerId, email: await emailOf(ws.ownerId) };
  const members = await Promise.all((memberRows ?? []).map(async (m) => ({ ...m, email: await emailOf(m.user_id) })));
  const now = Date.now();

  return (
    <>
      <div className="page-head">
        <div className="stack-sm">
          <h1>Team</h1>
          <p className="muted small">{studio} · {planName(ws.plan, lang)} · {en ? `${used} of ${ws.limits.seats} seats used` : `${used} av ${ws.limits.seats} plasser i bruk`}</p>
        </div>
      </div>

      <div className="stack" style={{ gap: 32, maxWidth: 720 }}>
        {ws.isOwner && (
          <section className="stack-sm">
            <h2>{en ? "Invite a colleague" : "Inviter en kollega"}</h2>
            <p className="muted small">{en ? "They get an email with a link. The link works for 7 days, and only with that email address." : "De får en e-post med en lenke. Lenken gjelder i 7 dager, og bare med den e-postadressen."}</p>
            {used < ws.limits.seats ? <InviteForm lang={lang} /> : <p className="small">{en ? "The team is full. Remove someone to invite more." : "Teamet er fullt. Fjern noen for å invitere flere."}</p>}
          </section>
        )}

        <section className="stack-sm">
          <h2>{en ? "Members" : "Medlemmer"}</h2>
          <div className="list">
            <div className="spread">
              <span>{owner.email} {owner.id === ws.userId && <span className="muted small">({en ? "you" : "deg"})</span>}</span>
              <span className="badge">{en ? "Owner" : "Eier"}</span>
            </div>
            {members.map((m) => (
              <div className="spread" key={m.user_id}>
                <span>{m.email} {m.user_id === ws.userId && <span className="muted small">({en ? "you" : "deg"})</span>}</span>
                <span className="row">
                  <span className="muted small">{en ? "Joined" : "Med siden"} {formatDateTime(m.created_at, lang)}</span>
                  {ws.isOwner && (
                    <ActionButton action={removeMember.bind(null, m.user_id)} confirm={en ? `Remove ${m.email} from the team?` : `Fjerne ${m.email} fra teamet?`}>{en ? "Remove" : "Fjern"}</ActionButton>
                  )}
                </span>
              </div>
            ))}
          </div>
          {!ws.isOwner && (
            <div><ActionButton action={leaveTeam} confirm={en ? "Leave the team? You'll lose access to the team's projects." : "Forlate teamet? Du mister tilgangen til prosjektene til teamet."}>{en ? "Leave the team" : "Forlat teamet"}</ActionButton></div>
          )}
        </section>

        {ws.isOwner && (invites ?? []).length > 0 && (
          <section className="stack-sm">
            <h2>{en ? "Pending invitations" : "Venter på svar"}</h2>
            <div className="list">
              {(invites ?? []).map((i) => {
                const expired = new Date(i.expires_at).getTime() < now;
                return (
                  <div className="stack-sm" key={i.id}>
                    <div className="spread">
                      <span>{i.email} {expired && <span className="badge badge-extra">{en ? "Expired" : "Utløpt"}</span>}</span>
                      <ActionButton action={revokeInvite.bind(null, i.id)}>{en ? "Cancel" : "Trekk tilbake"}</ActionButton>
                    </div>
                    {!expired && <CopyField value={`${env.appUrl()}/invitasjon/${i.token}`} label={en ? "Invitation link" : "Invitasjonslenke"} lang={lang} />}
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </>
  );
}
