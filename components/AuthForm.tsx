"use client";
import { useActionState } from "react";
import type { AuthState } from "@/app/auth/actions";

type Props = {
  action: (s: AuthState, f: FormData) => Promise<AuthState>;
  mode: "login" | "signup";
  next?: string;
  initialError?: string;
};

export function AuthForm({ action, mode, next, initialError }: Props) {
  const [state, formAction, pending] = useActionState(action, { error: initialError });
  if (state.info) return <p className="note">{state.info}</p>;
  return (
    <form action={formAction} className="stack">
      {mode === "signup" && (
        <label className="field">
          <span>Firmanavn</span>
          <input className="input" name="studio" required autoComplete="organization" placeholder="F.eks. Moldeweb" />
          <span className="hint">Vises for kundene dine. Du kan endre det senere.</span>
        </label>
      )}
      <label className="field">
        <span>E-post</span>
        <input className="input" name="email" type="email" required autoComplete="email" />
      </label>
      <label className="field">
        <span>Passord</span>
        <input className="input" name="password" type="password" required minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
        {mode === "signup" && <span className="hint">Minst 8 tegn.</span>}
      </label>
      {next && <input type="hidden" name="next" value={next} />}
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <button className="btn btn-primary" disabled={pending}>
        {mode === "login" ? (pending ? "Logger inn …" : "Logg inn") : pending ? "Lager konto …" : "Lag konto"}
      </button>
    </form>
  );
}
