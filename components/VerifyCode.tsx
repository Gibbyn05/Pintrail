"use client";
import { useActionState, useEffect, useRef, useState } from "react";
import { verifyCode, resendCode, type AuthState } from "@/app/auth/actions";
import { PinIcon } from "@/components/Logo";
import type { Lang } from "@/lib/types";
import { ui } from "@/lib/ui";

// Supabase sender 6 sifre (minimum for e-post-OTP), derfor seks bokser.
const LEN = 6;

export function VerifyCode({ email, next, lang }: { email: string; next?: string; lang: Lang }) {
  const tr = ui(lang);
  const formRef = useRef<HTMLFormElement>(null);
  const [code, setCode] = useState("");
  const [countdown, setCountdown] = useState(60);
  const [state, formAction, pending] = useActionState(verifyCode, {} as AuthState);
  const [resent, resendAction, resending] = useActionState(resendCode, {} as AuthState);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);
  const ok = !!state.verified;
  useEffect(() => {
    if (!ok) return;
    const t = setTimeout(() => window.location.assign(state.next || "/dashboard"), 1100);
    return () => clearTimeout(t);
  }, [ok, state.next]);
  // Feil kode: rist boksene og tøm feltet.
  const [shake, setShake] = useState(0);
  useEffect(() => { if (state.error) { setShake((n) => n + 1); setCode(""); } }, [state]);
  useEffect(() => { if (resent.info) setCountdown(60); }, [resent]);

  function onChange(v: string) {
    const digits = v.replace(/\D/g, "").slice(0, LEN);
    setCode(digits);
    if (digits.length === LEN) setTimeout(() => formRef.current?.requestSubmit(), 0);
  }

  return (
    <div className="otp stack">
      <a className="otp-logo" href={lang === "en" ? "/" : "/no"} aria-label="Pintrail"><PinIcon /></a>
      <div className="otp-card stack">
        <div style={{ textAlign: "center" }}>
          <h1 style={{ fontSize: 24 }}>{tr.codeTitle}</h1>
          <p className="muted" style={{ margin: "6px 0 0" }}>{tr.codeSentTo} <strong style={{ color: "var(--black)", overflowWrap: "anywhere" }}>{email}</strong></p>
        </div>
        <form ref={formRef} action={formAction} className="stack">
          <input type="hidden" name="email" value={email} />
          {next && <input type="hidden" name="next" value={next} />}
          <label key={shake} className={"otp-boxes" + (ok ? " otp-ok" : state.error ? " otp-shake" : "")}>
            <span className="sr-only">{tr.codeLabel}</span>
            <input
              name="code" value={code} onChange={(e) => onChange(e.target.value)}
              inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]*" maxLength={LEN} autoFocus required
              className="otp-input" readOnly={ok} aria-label={tr.codeLabel}
            />
            {Array.from({ length: LEN }, (_, i) => (
              <span key={i} className={"otp-box" + (i === code.length ? " otp-active" : "")} aria-hidden="true">{code[i] ?? ""}</span>
            ))}
          </label>
          {ok && (
            <div className="otp-check" role="status">
              <svg viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="24" /><path d="M14 27l8 8 16-17" /></svg>
            </div>
          )}
          {state.error && <p className="error" role="alert" style={{ textAlign: "center" }}>{state.error}</p>}
          <button className="btn btn-primary" disabled={pending || ok || code.length < LEN}>{pending ? tr.verifying : tr.verify}</button>
        </form>
        <form action={resendAction} className="small muted" style={{ textAlign: "center" }}>
          <input type="hidden" name="email" value={email} />
          {next && <input type="hidden" name="next" value={next} />}
          {countdown > 0 ? (
            <span>{tr.resendIn(countdown)}</span>
          ) : (
            <span>{tr.noMail} <button className="btn-link" disabled={resending}>{tr.resendCode}</button></span>
          )}
          {resent.info && <span role="status"> · {resent.info}</span>}
          {resent.error && <p className="error" role="alert">{resent.error}</p>}
        </form>
      </div>
    </div>
  );
}
