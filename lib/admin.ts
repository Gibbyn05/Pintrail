import "server-only";
import { notFound } from "next/navigation";
import { env } from "./env";
import { createClient } from "./supabase/server";

// Tilgangskontroll for /admin. Kjører bare på serveren. Alle som ikke står på listen får 404,
// slik at siden ikke kan oppdages. Innlogget bruker hentes fra Supabase Auth (ikke bare fra cookien).
export async function requireAdmin() {
  const ids = env.adminIds();
  const emails = env.adminEmails();
  if (!ids.length && !emails.length) notFound();
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  const u = data?.user;
  if (!u) notFound();
  const byId = ids.includes(u.id.toLowerCase());
  const byEmail = !!u.email && !!u.email_confirmed_at && emails.includes(u.email.toLowerCase());
  if (!byId && !byEmail) notFound();
  return u;
}
