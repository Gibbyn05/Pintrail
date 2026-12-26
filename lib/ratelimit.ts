import "server-only";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { admin } from "./supabase/admin";

// Maks så mange nye kontoer fra samme nettverk innen vinduet. Tallene kan justeres her.
export const SIGNUP_LIMIT = 3;
export const SIGNUP_WINDOW_MIN = 5;

async function clientIp() {
  const h = await headers();
  return h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip")?.trim() || null;
}

// Selve IP-adressen lagres aldri, bare en hash som ikke kan snus tilbake uten hemmeligheten.
function hash(ip: string) {
  const secret = process.env.PINTRAIL_SECRET || process.env.SUPABASE_SERVICE_ROLE_KEY || "";
  return createHash("sha256").update(`pintrail:ip:${secret}:${ip}`).digest("hex");
}

// Registrerer et forsøk og sier om det er lov. Stopper aldri registreringen hvis noe feiler her
// (for eksempel hvis tabellen ikke er opprettet ennå), siden det ville stengt ut alle.
export async function signupAllowed(): Promise<boolean> {
  try {
    const ip = await clientIp();
    if (!ip) return true;
    const db = admin();
    const h = hash(ip);
    const since = new Date(Date.now() - SIGNUP_WINDOW_MIN * 60_000).toISOString();
    const { error: insertError } = await db.from("signup_attempts").insert({ ip_hash: h });
    if (insertError) return true;
    const { count } = await db.from("signup_attempts").select("id", { count: "exact", head: true }).eq("ip_hash", h).gte("created_at", since);
    // Rydd opp i gamle rader nå og da, uten å vente på det
    if (Math.random() < 0.05) void db.from("signup_attempts").delete().lt("created_at", new Date(Date.now() - 24 * 3600_000).toISOString()).then(() => {});
    return (count ?? 0) <= SIGNUP_LIMIT;
  } catch (e) {
    console.error("signupAllowed", e);
    return true;
  }
}

export const signupLimitMessage = (en: boolean) =>
  en
    ? `Too many accounts were created from your network. Please try again in ${SIGNUP_WINDOW_MIN} minutes.`
    : `For mange kontoer er opprettet fra nettverket ditt. Prøv igjen om ${SIGNUP_WINDOW_MIN} minutter.`;
