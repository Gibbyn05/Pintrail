"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";
import { getUi } from "@/lib/uiLang";

export type AuthState = { error?: string; info?: string };

function safeNext(v: FormDataEntryValue | null) {
  const s = typeof v === "string" ? v : "";
  return /^\/(dashboard|betalt)(\/|\?|$)/.test(s) ? s : "/dashboard";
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
  const { tr } = await getUi();
  if (!studio) return { error: tr.errStudio };
  if (!email) return { error: tr.errEmail };
  if (password.length < 8) return { error: tr.errPassword };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { studio_name: studio }, emailRedirectTo: `${env.appUrl()}/auth/confirm` },
  });
  if (error) return { error: error.message.includes("registered") ? tr.errExists : tr.errSignup };
  if (!data.session) return { info: tr.confirmSent(email) };
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
