import type { NextRequest } from "next/server";
import { applySubscription, getSubscription, planOfPrice, recordCancellation } from "@/lib/billing";
import { verifyWebhook } from "@/lib/stripe";
import { admin } from "@/lib/supabase/admin";
import { planItem, receiptLang } from "@/lib/receipt";
import { purchaseFromCheckout, sendPurchaseReceipt } from "@/lib/receipts";
import type { Lang } from "@/lib/types";

// Stripe melder fra hit når noen har betalt, byttet plan eller sagt opp. Signaturen kontrolleres først.
export const dynamic = "force-dynamic";

type Event = { id: string; type: string; data: { object: Record<string, any> } };

export async function POST(req: NextRequest) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!secret) return new Response("Webhook er ikke satt opp", { status: 503 });
  const payload = await req.text();
  if (!verifyWebhook(payload, req.headers.get("stripe-signature"), secret)) return new Response("Ugyldig signatur", { status: 400 });
  const event = JSON.parse(payload) as Event;
  const obj = event.data.object;

  try {
    if (event.type === "checkout.session.completed" && obj.mode === "subscription") {
      const owner = String(obj.client_reference_id || obj.metadata?.owner_id || "");
      if (!owner || !obj.subscription) return new Response("ok");
      const db = admin();
      const { data: before } = await db.from("profiles").select("stripe_subscription_id").eq("id", owner).maybeSingle();
      const sub = await getSubscription(String(obj.subscription));
      await applySubscription({ ...sub, customer: String(obj.customer) }, owner);
      // Kvittering på e-post, én gang per nytt abonnement (Stripe kan sende samme melding flere ganger)
      if (obj.payment_status === "paid" && before?.stripe_subscription_id !== sub.id) {
        const purchase = await purchaseFromCheckout(String(obj.id), owner);
        if (purchase) await sendPurchaseReceipt(purchase);
      }
    } else if (event.type === "customer.subscription.updated" || event.type === "customer.subscription.created") {
      const sub = await getSubscription(String(obj.id));
      await applySubscription(sub);
      await recordCancellation(sub);
    } else if (event.type === "customer.subscription.deleted") {
      const gone = { ...(obj as any), status: "canceled", customer: String(obj.customer) };
      await applySubscription(gone);
      await recordCancellation(gone);
    } else if (event.type === "invoice.paid" && obj.billing_reason === "subscription_cycle" && obj.customer) {
      // Fornyelse: kvittering for neste periode. Abonnementet ligger i «parent» i nyere API-versjoner.
      const subId = obj.subscription ?? obj.parent?.subscription_details?.subscription;
      let plan: "solo" | "byra" | null = null;
      let period: "month" | "year" = "month";
      let subLang: unknown;
      if (subId) {
        const sub = await getSubscription(String(subId));
        subLang = sub.metadata?.lang;
        const price = sub.items?.data?.[0]?.price;
        plan = planOfPrice(price?.lookup_key);
        period = price?.lookup_key?.endsWith("_year") ? "year" : "month";
      }
      const { data: prof } = await admin().from("profiles").select("id, studio_name").eq("stripe_customer_id", String(obj.customer)).maybeSingle();
      if (plan && prof && obj.customer_email) {
        const currency = obj.currency === "usd" ? "usd" as const : "nok" as const;
        const lang: Lang = receiptLang(subLang, currency);
        await sendPurchaseReceipt({
          order: `PT-${String(obj.number ?? obj.id).replace(/[^A-Za-z0-9]/g, "").slice(-8).toUpperCase()}`,
          date: new Date().toISOString(),
          email: String(obj.customer_email),
          buyer: prof.studio_name || undefined,
          items: [planItem(plan, period, lang, currency)],
          lang,
          currency,
        });
      }
    }
  } catch (e) {
    console.error("stripe webhook", event.type, e);
    return new Response("Feil", { status: 500 }); // Stripe prøver igjen
  }
  return new Response("ok");
}
