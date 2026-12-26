"use server";
import { blockedField, blockedNameMessage } from "@/lib/moderation";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { getUi } from "@/lib/uiLang";
import { signupAllowed, signupLimitMessage } from "@/lib/ratelimit";

export type AuthState = { error?: string; info?: string };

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
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (/confirm/i.test(error.message)) return { error: tr.errNotConfirmed };
    return { error: tr.errWrongLogin };
  }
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
  if (studio.length > 100) return { error: tr.errStudio };
  if (blockedField({ studio })) return { error: blockedNameMessage(lang === "en") };
  if (!email) return { error: tr.errEmail };
  if (password.length < 8) return { error: tr.errPassword };
  if (!(await signupAllowed())) return { error: signupLimitMessage(lang === "en") };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { studio_name: studio }, emailRedirectTo: `${env.appUrl()}/auth/confirm${invited ? `?next=${encodeURIComponent(next)}` : ""}` },
  });
  if (error) return { error: error.message.includes("registered") ? tr.errExists : tr.errSignup };
  if (!data.session) return { info: tr.confirmSent(email) };
  redirect(next);
}

export async function logout(form?: FormData) {
  const supabase = await createClient();
  await supabase.auth.signOut();
  const next = form instanceof FormData ? safeNext(form.get("next")) : "/dashboard";
  redirect(next.startsWith("/invitasjon/") ? `/login?next=${encodeURIComponent(next)}` : "/login");
}
