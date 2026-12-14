import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Logo } from "@/components/Logo";
import { LangSwitch } from "@/components/LangSwitch";
import { ActionButton } from "@/components/ActionButton";
import { admin } from "@/lib/supabase/admin";
import { getUser } from "@/lib/supabase/server";
import { getUi } from "@/lib/uiLang";
import { acceptInvite } from "@/app/dashboard/team/actions";
import { logout } from "@/app/auth/actions";

export const metadata: Metadata = { title: "Invitasjon", robots: { index: false }, referrer: "no-referrer" };

// Lenken fra invitasjons-e-posten. Uten konto: lag konto eller logg inn, og kom tilbake hit.
export default async function InvitePage(props: { params: Promise<{ token: string }> }) {
  const { token } = await props.params;
  const { lang } = await getUi();
  const en = lang === "en";
  const valid = /^[a-z0-9]{16,64}$/.test(token);
  const { data: inv } = valid ? await admin().from("team_invites").select("owner_id, email, expires_at, accepted_at").eq("token", token).maybeSingle() : { data: null };
  const open = inv && !inv.accepted_at && new Date(inv.expires_at) > new Date();
  const { data: owner } = open ? await admin().from("profiles").select("studio_name").eq("id", inv.owner_id).maybeSingle() : { data: null };
  const studio = (owner?.studio_name as string | undefined) || "Pintrail";
  const { user } = await getUser();
  const here = `/invitasjon/${token}`;
  const sameEmail = user && inv && user.email?.toLowerCase() === String(inv.email).toLowerCase();

  return (
    <main className="center">
      <div className="auth stack">
        <div className="spread"><Logo href={en ? "/en" : "/"} /><Suspense><LangSwitch lang={lang} /></Suspense></div>
        {!open ? (
          <>
            <h1>{en ? "The invitation can't be used" : "Invitasjonen kan ikke brukes"}</h1>
            <p className="muted">{en ? "It has already been used, has expired or was cancelled. Ask the person who invited you for a new one." : "Den er allerede brukt, har utløpt eller er trukket tilbake. Be den som inviterte deg om en ny."}</p>
            <Link href="/dashboard">{en ? "Go to Pintrail" : "Gå til Pintrail"}</Link>
          </>
        ) : (
          <>
            <h1>{en ? `Join ${studio}` : `Bli med i ${studio}`}</h1>
            <p className="muted">
              {en ? `You've been invited to work on ${studio}'s projects in Pintrail. The invitation is for ` : `Du er invitert til å jobbe med prosjektene til ${studio} i Pintrail. Invitasjonen gjelder `}
              <strong>{inv.email}</strong>.
            </p>
            {!user ? (
              <div className="stack-sm">
                <Link className="btn btn-primary" href={`/signup?next=${encodeURIComponent(here)}&email=${encodeURIComponent(inv.email)}`}>{en ? "Create an account" : "Lag konto"}</Link>
                <p className="small muted">{en ? "Already have an account?" : "Har du konto?"} <Link href={`/login?next=${encodeURIComponent(here)}`}>{en ? "Log in" : "Logg inn"}</Link></p>
              </div>
            ) : sameEmail ? (
              <div><ActionButton action={acceptInvite.bind(null, token)} className="btn btn-primary" pendingText={en ? "Joining …" : "Blir med …"}>{en ? "Join the team" : "Bli med i teamet"}</ActionButton></div>
            ) : (
              <div className="stack-sm">
                <p className="error">{en ? `You're logged in as ${user.email}. Log out and log in with ${inv.email}.` : `Du er logget inn som ${user.email}. Logg ut og logg inn med ${inv.email}.`}</p>
                <form action={logout}><input type="hidden" name="next" value={here} /><button className="btn btn-outline btn-sm" type="submit">{en ? "Log out" : "Logg ut"}</button></form>
              </div>
            )}
          </>
        )}
      </div>
    </main>
  );
}
