import { Suspense } from "react";
import CookieNotice from "@/components/ui/cookies";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { LangSwitch } from "@/components/LangSwitch";
import { signup } from "@/app/auth/actions";
import { getUi } from "@/lib/uiLang";

export async function generateMetadata(): Promise<Metadata> {
  const { tr } = await getUi();
  return { title: tr.signup };
}

export default async function SignupPage() {
  const { lang, tr } = await getUi();
  return (
    <main className="center">
      <div className="auth stack">
        <div className="spread"><Logo href={lang === "en" ? "/en" : "/"} /><Suspense><LangSwitch lang={lang} /></Suspense></div>
        <h1>{tr.signup}</h1>
        <p className="muted">{tr.signupLede}</p>
        <AuthForm action={signup} mode="signup" lang={lang} />
        <p className="small muted">{tr.haveAccount} <a href="/login">{tr.login}</a></p>
      </div>
      <CookieNotice lang={lang} />
    </main>
  );
}
