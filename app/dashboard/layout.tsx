import CookieNotice from "@/components/ui/cookies";
import { Logo } from "@/components/Logo";
import { SideNav } from "@/components/Tabs";
import { requireUser, logoUrl } from "@/lib/data";
import { getWorkspace } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser();
  const ws = await getWorkspace();
  const profile = ws.profile;
  const [logo, { lang, tr }] = await Promise.all([ws.limits.logo ? logoUrl(profile.logo_path) : null, getUi()]);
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
          ]}
        />
        <div className="foot">
          <span className="studio">
            {logo && /* eslint-disable-next-line @next/next/no-img-element */ <img src={logo} alt="" className="studio-logo" />}
            <span>{profile.studio_name || user.email}</span>
          </span>
          <SideNav
            label={tr.settings}
            items={[{ href: "/dashboard/settings", label: tr.settings, also: ["/dashboard/abonnement"] }]}
          />
        </div>
      </aside>
      <main className="main">{children}</main>
      <CookieNotice lang={lang} />
    </div>
  );
}
