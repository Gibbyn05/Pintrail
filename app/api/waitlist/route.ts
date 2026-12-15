import { NextResponse, type NextRequest } from "next/server";
import { sendEmail } from "@/lib/email";
import { env } from "@/lib/env";
import { admin } from "@/lib/supabase/admin";

// Ventelisten på landingssiden: sender hver påmelding til WAITLIST_TO,
// eller til innboksen personvern@pintrail.io (Resend) om den ikke er satt.
const clean = (v: unknown, max = 100) => String(v ?? "").replace(/[\r\n<>]/g, " ").trim().slice(0, max);

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  if (body.company) return NextResponse.json({ ok: true }); // honningkrukke mot roboter
  const email = clean(body.email, 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return NextResponse.json({ error: "Ugyldig e-postadresse." }, { status: 400 });
  // Lagre påmeldingen i databasen, slik at den vises på adminsiden. Feil her stopper ikke e-posten.
  const { error: dbError } = await admin()
    .from("waitlist_signups")
    .insert({ email, role: clean(body.role, 20) || null, platform: clean(body.platform, 40) || null, lang: body.lang === "en" ? "en" : "nb" });
  if (dbError && dbError.code !== "23505") console.error("[venteliste] klarte ikke å lagre i databasen", dbError.message);
  const to = env.waitlistTo() || "personvern@pintrail.io";
  if (!env.resendKey()) {
    console.error("[venteliste] RESEND_API_KEY mangler");
    return NextResponse.json({ error: "Ventelisten er ikke satt opp ennå." }, { status: 503 });
  }
  const ok = await sendEmail({
    to,
    subject: `Ny på ventelisten: ${email}`,
    text: `E-post: ${email}\nJobber: ${clean(body.role, 20) || "-"}\nPlattform: ${clean(body.platform, 40) || "-"}\nSpråk: ${body.lang === "en" ? "engelsk" : "norsk"}`,
    replyTo: email,
  });
  if (!ok) console.error("[venteliste] klarte ikke å sende påmeldingen videre");
  return ok ? NextResponse.json({ ok: true }) : NextResponse.json({ error: "Kunne ikke lagre påmeldingen." }, { status: 502 });
}
