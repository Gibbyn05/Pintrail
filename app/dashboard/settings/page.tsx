import type { Metadata } from "next";
import { getProfile, logoUrl } from "@/lib/data";
import { ProfileForm } from "@/components/ProfileForm";
import { getUi } from "@/lib/uiLang";

export async function generateMetadata(): Promise<Metadata> {
  const { tr } = await getUi();
  return { title: tr.settings };
}

export default async function SettingsPage() {
  const profile = await getProfile();
  const logo = await logoUrl(profile.logo_path);
  const { lang, tr } = await getUi();
  return (
    <>
      <div className="page-head"><h1>{tr.settings}</h1></div>
      <ProfileForm profile={profile} logo={logo} lang={lang} />
    </>
  );
}
