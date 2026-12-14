import CookieNotice from "@/components/ui/cookies";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { login } from "@/app/auth/actions";

export const metadata: Metadata = { title: "Logg inn" };

export default async function LoginPage(props: PageProps<"/login">) {
  const sp = await props.searchParams;
  const next = typeof sp.next === "string" ? sp.next : undefined;
  const linkError = sp.feil === "lenke" ? "Lenken er utløpt eller allerede brukt. Logg inn, eller registrer deg på nytt." : undefined;
  return (
    <main className="center">
      <div className="auth stack">
        <Logo />
        <h1>Logg inn</h1>
        <AuthForm action={login} mode="login" next={next} initialError={linkError} />
        <p className="small muted">Ingen konto ennå? <a href="/signup">Lag en gratis konto</a></p>
      </div>
      <CookieNotice />
    </main>
  );
}
