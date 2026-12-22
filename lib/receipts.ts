import "server-only";
import { createElement } from "react";
import { PurchaseReceipt } from "@/emails/templates";
import { sendEmail } from "./email";
import { env } from "./env";
import { money, planItem, receiptLang, receiptText, SELLER, total, type Currency, type Purchase } from "./receipt";
import { admin } from "./supabase/admin";
import { stripe, stripeConfigured } from "./stripe";
import type { Lang } from "./types";

// Sender kvitteringen på e-post. Kalles fra betalingen (Stripe-webhook) når den er på plass.
export async function sendPurchaseReceipt(purchase: Purchase): Promise<boolean> {
  const t = receiptText[purchase.lang];
  return sendEmail({
    to: purchase.email,
    subject: `${t.order} ${purchase.order} – Pintrail (${money(total(purchase.items), purchase.lang, purchase.currency)})`,
    react: createElement(PurchaseReceipt, { purchase, url: `${env.appUrl()}/dashboard` }),
    replyTo: SELLER.contact,
  });
}

// Henter kjøpet fra betalingen når kjøperen sendes tilbake til /betalt?session_id=…
// Bare eieren av kontoen som betalte får se kvitteringen. Kvitteringsnummeret lages fra betalingen.
export async function purchaseFromCheckout(sessionId: string, ownerId?: string): Promise<Purchase | null> {
  if (!stripeConfigured() || !/^cs_[A-Za-z0-9_]+$/.test(sessionId)) return null;
  let s: Record<string, any>;
  try {
    s = await stripe(`/checkout/sessions/${sessionId}`, {}, "GET");
  } catch {
    return null;
  }
  const owner = String(s.client_reference_id || s.metadata?.owner_id || "");
  if (!owner || (ownerId && owner !== ownerId) || s.payment_status !== "paid") return null;
  const plan = s.metadata?.plan === "byra" ? "byra" : s.metadata?.plan === "solo" ? "solo" : null;
  if (!plan) return null;
  const { data: prof } = await admin().from("profiles").select("studio_name").eq("id", owner).maybeSingle();
  const currency: Currency = s.currency === "usd" ? "usd" : "nok";
  const lang: Lang = receiptLang(s.metadata?.lang, currency);
  const email = String(s.customer_details?.email || s.customer_email || "");
  if (!email) return null;
  return {
    order: `PT-${sessionId.replace(/[^A-Za-z0-9]/g, "").slice(-8).toUpperCase()}`,
    date: new Date((s.created ?? Date.now() / 1000) * 1000).toISOString(),
    email,
    buyer: prof?.studio_name || s.customer_details?.name || undefined,
    items: [planItem(plan, s.metadata?.period === "year" ? "year" : "month", lang, currency)],
    lang,
    currency,
  };
}
