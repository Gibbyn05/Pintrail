import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextRequest } from "next/server";
import { env } from "@/lib/env";

// Resend melder fra hit når noen sender e-post til en @pintrail.io-adresse (privacy@, support@ …).
// Meldingen sendes videre til INBOUND_FORWARD_TO. Signaturen (Svix) kontrolleres først.
export const dynamic = "force-dynamic";

function verify(payload: string, h: Headers, secret: string): boolean {
  const id = h.get("svix-id");
  const ts = h.get("svix-timestamp");
  const sig = h.get("svix-signature");
  if (!id || !ts || !sig) return false;
  if (Math.abs(Date.now() / 1000 - Number(ts)) > 300) return false;
  const key = Buffer.from(secret.replace(/^whsec_/, ""), "base64");
  const expected = createHmac("sha256", key).update(`${id}.${ts}.${payload}`).digest();
  return sig.split(" ").some((part) => {
    const given = Buffer.from(part.split(",")[1] ?? "", "base64");
    return given.length === expected.length && timingSafeEqual(given, expected);
  });
}

export async function POST(req: NextRequest) {
  const secret = process.env.RESEND_WEBHOOK_SECRET;
  const to = process.env.INBOUND_FORWARD_TO;
  const key = env.resendKey();
  if (!secret || !to || !key) return new Response("Videresending er ikke satt opp", { status: 503 });
  const payload = await req.text();
  if (!verify(payload, req.headers, secret)) return new Response("Ugyldig signatur", { status: 400 });

  const event = JSON.parse(payload) as { type: string; data: { email_id: string; from?: string; to?: string[]; subject?: string } };
  if (event.type !== "email.received") return new Response("ok");

  const auth = { Authorization: `Bearer ${key}` };
  const r = await fetch(`https://api.resend.com/emails/receiving/${event.data.email_id}`, { headers: auth });
  if (!r.ok) {
    console.error("[inbound] kunne ikke hente e-posten", r.status, await r.text());
    return new Response("Kunne ikke hente e-posten", { status: 502 });
  }
  const m = (await r.json()) as { from: string; to: string[]; subject?: string; html?: string | null; text?: string | null; reply_to?: string[] | null };
  const sent = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { ...auth, "Content-Type": "application/json" },
    body: JSON.stringify({
      from: env.emailFrom(),
      to: [to],
      subject: `[${(m.to ?? []).join(", ")}] ${m.subject || "(uten emne)"}`,
      text: `Fra: ${m.from}\nTil: ${(m.to ?? []).join(", ")}\n\n${m.text ?? ""}`,
      ...(m.html ? { html: m.html } : {}),
      reply_to: m.reply_to?.length ? m.reply_to : [m.from],
    }),
  });
  if (!sent.ok) {
    console.error("[inbound] videresending feilet", sent.status, await sent.text());
    return new Response("Videresending feilet", { status: 502 }); // Resend prøver på nytt
  }
  return new Response("ok");
}
