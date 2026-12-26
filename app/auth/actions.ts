"use server";
import { cookies } from "next/headers";
import { blockedField, blockedNameMessage } from "@/lib/moderation";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { getUi } from "@/lib/uiLang";
import { saveMailLang } from "@/lib/mailLang";
import { admin } from "@/lib/supabase/admin";
import { UI_COOKIE } from "@/lib/ui";
import { emailProblem } from "@/lib/emailCheck";
import { signupAllowed, signupLimitMessage } from "@/lib/ratelimit";

// Versjonen av vilkårene (samme dato som «Sist oppdatert» på vilkårssiden) som lagres sammen med godkjenningen.
const TERMS_VERSION = "2026-12-16";

export type AuthState = { error?: string; info?: string; verifyEmail?: string; next?: string; verified?: boolean };

function safeNext(v: FormDataEntryValue | null) {
  const s = typeof v === "string" ? v : "";
  return /^\/(dashboard|betalt|invitasjon)(\/|\?|$)/.test(s) && !s.startsWith("//") ? s : "/dashboard";
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const { tr } = await getUi();
  if (!email || !password) return { error: tr.errEmailPassword };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (/confirm/i.test(error.message)) return { error: tr.errNotConfirmed };
    return { error: tr.errWrongLogin };
  }
  // Språket kan være valgt før innlogging. Uten et valg beholder vi det som er lagret.
  const chosen = (await cookies()).get(UI_COOKIE)?.value;
  const mailLang = chosen === "en" ? "en" : "no";
  if (chosen && data.user.user_metadata?.lang !== mailLang) await saveMailLang(data.user.id, chosen === "en" ? "en" : "nb");
  redirect(safeNext(form.get("next")));
}

export async function signup(_: AuthState, form: FormData): Promise<AuthState> {
  const studio = String(form.get("studio") || "").trim();
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  const { tr, lang } = await getUi();
  const next = safeNext(form.get("next"));
  const invited = next.startsWith("/invitasjon/");
  if (!studio && !invited) return { error: tr.errStudio };
  if (blockedField({ studio })) return { error: blockedNameMessage(lang === "en") };
  if (!email) return { error: tr.errEmail };
  const emailErr = await emailProblem(email, { placeholders: false });
  if (emailErr) return { error: tr.errSignupEmail(emailErr) };
  if (password.length < 8) return { error: tr.errPassword };
  if (form.get("terms") !== "on") return { error: tr.errTerms };
  if (!(await signupAllowed())) return { error: signupLimitMessage(lang === "en") };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { studio_name: studio, terms_version: TERMS_VERSION, lang: lang === "en" ? "en" : "no" }, emailRedirectTo: `${env.appUrl()}/auth/confirm${invited || next.startsWith("/dashboard/kjop") ? `?next=${encodeURIComponent(next)}` : ""}` },
  });
  if (error) return { error: error.message.includes("registered") ? tr.errExists : tr.errSignup };
  // Nye prosjekter starter på samme språk, så kundene også får e-postene på engelsk
  if (lang === "en" && data.user) await admin().from("profiles").update({ language: "en" }).eq("id", data.user.id);
  if (!data.session) return { verifyEmail: email, next };
  redirect(next);
}

// Steg 2 ved registrering: brukeren skriver inn engangskoden fra e-posten.
export async function verifyCode(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") || "").trim();
  const token = String(form.get("code") || "").replace(/\s+/g, "");
  const next = safeNext(form.get("next"));
  const { tr } = await getUi();
  if (!/^\d{6,10}$/.test(token)) return { verifyEmail: email, next, error: tr.errCode };
  const supabase = await createClient();
  const { error } = await supabase.auth.verifyOtp({ email, token, type: "signup" });
  if (error) return { verifyEmail: email, next, error: tr.errCode };
  return { verifyEmail: email, next, verified: true };
}

export async function resendCode(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") || "").trim();
  const next = safeNext(form.get("next"));
  const { tr } = await getUi();
  const supabase = await createClient();
  const { error } = await supabase.auth.resend({ type: "signup", email });
  if (error) return { verifyEmail: email, next, error: tr.errResend };
  return { verifyEmail: email, next, info: tr.codeResent };
}

export async function logout(form?: FormData) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const next = form instanceof FormData ? safeNext(form.get("next")) : "/dashboard";
  redirect(next.startsWith("/invitasjon/") ? `/login?next=${encodeURIComponent(next)}` : "/login");
}
