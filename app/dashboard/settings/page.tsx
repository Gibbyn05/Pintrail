import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { LangSwitch } from "@/components/LangSwitch";
import { logout } from "@/app/auth/actions";
import { logoUrl } from "@/lib/data";
import { ProfileForm } from "@/components/ProfileForm";
import { DomainForm } from "@/components/DomainForm";
import { getUi } from "@/lib/uiLang";
import { getWorkspace } from "@/lib/workspace";
import { CNAME_TARGET } from "@/lib/domains";
import { planName } from "@/lib/plans";

export async function generateMetadata(): Promise<Metadata> {
  const { tr } = await getUi();
  return { title: tr.settings };
}

export default async function SettingsPage() {
  const ws = await getWorkspace();
  const profile = ws.profile;
  const logo = ws.limits.logo ? await logoUrl(profile.logo_path) : null;
  const { lang, tr } = await getUi();
  const en = lang === "en";
  return (
    <>
      <div className="page-head"><h1>{tr.settings}</h1></div>
      <div className="stack" style={{ gap: 40 }}>
        {!ws.isOwner && (
          <p className="muted" style={{ maxWidth: 560 }}>
            {en ? `You're on the ${profile.studio_name || "team"} team. The owner manages the studio name, logo, domain and plan.` : `Du er med i teamet til ${profile.studio_name || "studioet"}. Eieren styrer navn, logo, domene og abonnement.`}
          </p>
        )}
        <ProfileForm profile={profile} logo={logo} lang={lang} canLogo={ws.limits.logo} isOwner={ws.isOwner} />

        {ws.isOwner && ws.ready && (
          <section className="stack-sm">
            <h2>{en ? "Custom domain" : "Eget domene"}</h2>
            {ws.limits.domain ? (
              <>
                <p className="muted small" style={{ maxWidth: 560 }}>{en ? "Clients open the portal on your own address, without pintrail.io in the link." : "Kunden åpner portalen på din egen adresse, uten pintrail.io i lenken."}</p>
                <DomainForm lang={lang} domain={profile.custom_domain ?? null} verified={!!profile.custom_domain_verified} target={CNAME_TARGET} />
              </>
            ) : (
              <p className="locked" style={{ maxWidth: 560 }}>{en ? "Your own domain, like client.youragency.com, is included in Agency. " : "Eget domene, som kunde.dittbyra.no, er med i Byrå. "}<Link href="/dashboard/abonnement">{en ? "See plans" : "Se abonnementene"}</Link></p>
            )}
          </section>
        )}

        {ws.ready && (
          <section className="stack-sm">
            <h2>{en ? "Plan" : "Abonnement"}</h2>
            <p className="small">{planName(ws.plan, lang)} · <Link href="/dashboard/abonnement">{en ? "See what's included" : "Se hva som er med"}</Link></p>
            <div><Link className="btn btn-outline btn-sm" href="/dashboard/abonnement">{en ? "Manage plan" : "Administrer abonnement"}</Link></div>
          </section>
        )}

        <section className="stack-sm">
          <h2>{en ? "Language" : "Språk"}</h2>
          <p className="small"><Suspense><LangSwitch lang={lang} /></Suspense></p>
        </section>

        <section className="stack-sm">
          <h2>{en ? "Account" : "Konto"}</h2>
          <form action={logout}>
            <button type="submit" className="btn btn-outline btn-sm">{tr.logout}</button>
          </form>
        </section>
      </div>
    </>
  );
}
