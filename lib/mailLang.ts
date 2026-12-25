import "server-only";
import { admin } from "./supabase/admin";
import type { Lang } from "./types";

// Språket på e-postene til designeren ligger på kontoen (user_metadata.lang), fordi
// jobbene som sender dem ikke ser informasjonskapselen med appspråket.
// Verdiene er «en» og «no», de samme som e-postmalene i Supabase Auth bruker.
export async function saveMailLang(userId: string, lang: Lang) {
  const { error } = await admin().auth.admin.updateUserById(userId, { user_metadata: { lang: lang === "en" ? "en" : "no" } });
  if (error) console.error("[e-post] klarte ikke å lagre språket", error.message);
}

// Adressen og språket til eieren av et prosjekt. Kontoer uten lagret språk får norsk.
export async function ownerMail(ownerId: string): Promise<{ to: string; lang: Lang } | null> {
  const { data } = await admin().auth.admin.getUserById(ownerId);
  const user = data?.user;
  if (!user?.email) return null;
  return { to: user.email, lang: user.user_metadata?.lang === "en" ? "en" : "nb" };
}
