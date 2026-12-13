import type { Metadata } from "next";
import { getProfile, logoUrl } from "@/lib/data";
import { ProfileForm } from "@/components/ProfileForm";

export const metadata: Metadata = { title: "Innstillinger" };

export default async function SettingsPage() {
  const profile = await getProfile();
  const logo = await logoUrl(profile.logo_path);
  return (
    <>
      <div className="page-head"><h1>Innstillinger</h1></div>
      <ProfileForm profile={profile} logo={logo} />
    </>
  );
}
