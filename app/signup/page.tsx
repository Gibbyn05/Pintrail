import CookieNotice from "@/components/ui/cookies";
import type { Metadata } from "next";
import { AuthForm } from "@/components/AuthForm";
import { Logo } from "@/components/Logo";
import { signup } from "@/app/auth/actions";

export const metadata: Metadata = { title: "Lag konto" };

export default function SignupPage() {
  return (
    <main className="center">
      <div className="auth stack">
        <Logo />
        <h1>Lag konto</h1>
        <p className="muted">Kundene dine trenger ingen konto – bare du.</p>
        <AuthForm action={signup} mode="signup" />
        <p className="small muted">Har du konto? <a href="/login">Logg inn</a></p>
      </div>
      <CookieNotice />
    </main>
  );
}
