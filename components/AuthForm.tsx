"use client";
import { useActionState } from "react";
import type { AuthState } from "@/app/auth/actions";
import { VerifyCode } from "@/components/VerifyCode";
import type { Lang } from "@/lib/types";
import { ui } from "@/lib/ui";

type Props = {
  action: (s: AuthState, f: FormData) => Promise<AuthState>;
  mode: "login" | "signup";
  next?: string;
  initialError?: string;
  lang?: Lang;
  email?: string; // forhåndsutfylt (invitasjon)
  invited?: boolean; // invitert til et team: trenger ikke studionavn
};

export function AuthForm({ action, mode, next, initialError, lang = "nb", email, invited }: Props) {
  const tr = ui(lang);
  const [state, formAction, pending] = useActionState(action, { error: initialError });
  if (state.verifyEmail) return <VerifyCode email={state.verifyEmail} next={state.next} lang={lang} />;
  if (state.info) return <p className="note">{state.info}</p>;
  return (
    <form action={formAction} className="stack">
      {mode === "signup" && !invited && (
        <label className="field">
          <span>{tr.studio}</span>
          <input className="input" name="studio" required autoComplete="organization" placeholder={tr.studioPlaceholder} />
          <span className="hint">{tr.studioHint}</span>
        </label>
      )}
      <label className="field">
        <span>{tr.email}</span>
        <input className="input" name="email" type="email" required autoComplete="email" defaultValue={email} />
      </label>
      <label className="field">
        <span>{tr.password}</span>
        <input className="input" name="password" type="password" required minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
        {mode === "signup" && <span className="hint">{tr.passwordHint}</span>}
      </label>
      {mode === "signup" && (
        <label className="field" style={{ flexDirection: "row", alignItems: "flex-start", gap: 10 }}>
          <input type="checkbox" name="terms" required style={{ marginTop: 3 }} />
          <span style={{ fontWeight: 400, fontSize: 14 }}>
            {lang === "en" ? (
              <>I accept the <a href="/terms" target="_blank" rel="noopener">terms of service</a>, the <a href="/dpa" target="_blank" rel="noopener">data processing agreement</a> and the <a href="/privacy" target="_blank" rel="noopener">privacy policy</a>.</>
            ) : (
              <>Jeg godtar <a href="/no/vilkar" target="_blank" rel="noopener">vilkårene</a>, <a href="/no/databehandleravtale" target="_blank" rel="noopener">databehandleravtalen</a> og <a href="/no/personvern" target="_blank" rel="noopener">personvernerklæringen</a>.</>
            )}
          </span>
        </label>
      )}
      {next && <input type="hidden" name="next" value={next} />}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button className="btn btn-primary" disabled={pending}>
        {mode === "login" ? (pending ? tr.loggingIn : tr.login) : pending ? tr.signingUp : tr.signup}
      </button>
    </form>
  );
}
