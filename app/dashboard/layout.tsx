import { Suspense } from "react";
import CookieNotice from "@/components/ui/cookies";
import { Logo } from "@/components/Logo";
import { SideNav } from "@/components/Tabs";
import { LangSwitch } from "@/components/LangSwitch";
import { requireUser } from "@/lib/data";
import { getWorkspace } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { logout } from "@/app/auth/actions";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser();
  const { profile } = await getWorkspace();
  const { lang, tr } = await getUi();
  return (
    <div className="shell">
      <aside className="side">
        <Logo href="/dashboard" />
        <SideNav
          label={tr.mainMenu}
          items={[
            { href: "/dashboard", label: lang === "en" ? "Overview" : "Oversikt", exact: true },
            { href: "/dashboard/prosjekter", label: tr.projects, also: ["/dashboard/projects"] },
            { href: "/dashboard/fakturaer", label: lang === "en" ? "Invoices" : "Fakturaer" },
            { href: "/dashboard/team", label: "Team" },
            { href: "/dashboard/abonnement", label: lang === "en" ? "Plan" : "Abonnement" },
            { href: "/dashboard/settings", label: tr.settings },
          ]}
        />
        <div className="foot">
          <span>{profile.studio_name || user.email}</span>
          <Suspense><LangSwitch lang={lang} /></Suspense>
          <form action={logout}>
            <button type="submit">{tr.logout}</button>
          </form>
        </div>
      </aside>
      <main className="main">{children}</main>
      <CookieNotice lang={lang} />
    </div>
  );
}
