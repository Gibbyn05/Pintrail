import { Suspense } from "react";
import CookieNotice from "@/components/ui/cookies";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { LangSwitch } from "@/components/LangSwitch";
import { login } from "@/app/auth/actions";
import { getUi } from "@/lib/uiLang";

export async function generateMetadata(): Promise<Metadata> {
  const { tr } = await getUi();
  return { title: tr.login };
}

export default async function LoginPage(props: PageProps<"/login">) {
  const { lang, tr } = await getUi();
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const linkError = sp.feil === "lenke" ? tr.linkExpired : undefined;
  return (
    <main className="center">
      <div className="auth stack">
        <div className="spread"><Logo href={lang === "en" ? "/en" : "/"} /><Suspense><LangSwitch lang={lang} /></Suspense></div>
        <h1>{tr.login}</h1>
        <AuthForm action={login} mode="login" next={next} initialError={linkError} lang={lang} />
        <p className="small muted">{tr.noAccount} <a href="/signup">{tr.makeFreeAccount}</a></p>
      </div>
      <CookieNotice lang={lang} />
    </main>
  );
}
