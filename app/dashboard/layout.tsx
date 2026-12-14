import CookieNotice from "@/components/ui/cookies";
import { Logo } from "@/components/Logo";
import { SideNav } from "@/components/Tabs";
import { requireUser, getProfile } from "@/lib/data";
import { logout } from "@/app/auth/actions";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user } = await requireUser();
  const profile = await getProfile();
  return (
    <div className="shell">
      <aside className="side">
        <Logo href="/dashboard" />
        <SideNav
          items={[
            { href: "/dashboard", label: "Prosjekter" },
            { href: "/dashboard/settings", label: "Innstillinger" },
          ]}
        />
        <div className="foot">
          <span>{profile.studio_name || user.email}</span>
          <form action={logout}>
            <button type="submit">Logg ut</button>
          </form>
        </div>
      </aside>
      <main className="main">{children}</main>
      <CookieNotice />
    </div>
  );
}
