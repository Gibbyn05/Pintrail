"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { env } from "@/lib/env";

export type AuthState = { error?: string; info?: string };

function safeNext(v: FormDataEntryValue | null) {
  const s = typeof v === "string" ? v : "";
  return s.startsWith("/dashboard") ? s : "/dashboard";
}

export async function login(_: AuthState, form: FormData): Promise<AuthState> {
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  if (!email || !password) return { error: "Skriv inn e-post og passord." };
  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    if (/confirm/i.test(error.message)) return { error: "E-postadressen er ikke bekreftet ennå. Sjekk innboksen din." };
    return { error: "Feil e-post eller passord." };
  }
  redirect(safeNext(form.get("next")));
}

export async function signup(_: AuthState, form: FormData): Promise<AuthState> {
  const studio = String(form.get("studio") || "").trim();
  const email = String(form.get("email") || "").trim();
  const password = String(form.get("password") || "");
  if (!studio) return { error: "Skriv inn navnet på firmaet ditt. Kunden ser det i portalen." };
  if (!email) return { error: "Skriv inn e-postadressen din." };
  if (password.length < 8) return { error: "Passordet må ha minst 8 tegn." };
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { studio_name: studio }, emailRedirectTo: `${env.appUrl()}/auth/confirm` },
  });
  if (error) return { error: error.message.includes("registered") ? "Det finnes allerede en konto med denne e-posten. Logg inn i stedet." : "Kunne ikke lage kontoen. Prøv igjen." };
  if (!data.session) return { info: `Vi har sendt en bekreftelseslenke til ${email}. Åpne den for å logge inn.` };
  redirect("/dashboard");
}

export async function logout() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
