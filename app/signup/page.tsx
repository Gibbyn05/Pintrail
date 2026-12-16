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

export default async function SignupPage(props: { searchParams: Promise<{ next?: string; email?: string }> }) {
  const { lang, tr } = await getUi();
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" && /^(\/invitasjon\/[a-z0-9]+|\/dashboard\/kjop\?plan=(solo|byra)&period=(month|year))$/.test(sp.next) ? sp.next : undefined;
  const email = typeof sp.email === "string" ? sp.email.slice(0, 254) : undefined;
  return (
    <main className="center">
      <div className="auth stack">
        <div className="spread"><Logo href={lang === "en" ? "/" : "/no"} /><Suspense><LangSwitch lang={lang} /></Suspense></div>
        <h1>{tr.signup}</h1>
        <p className="muted">{tr.signupLede}</p>
        <AuthForm action={signup} mode="signup" lang={lang} next={next} email={email} invited={!!next && next.startsWith("/invitasjon/")} />
        <p className="small muted">{tr.haveAccount} <a href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"}>{tr.login}</a></p>
      </div>
      <CookieNotice lang={lang} />
    </main>
  );
}
