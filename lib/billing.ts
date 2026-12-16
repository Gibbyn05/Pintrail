import "server-only";
import { admin } from "./supabase/admin";
import { stripe } from "./stripe";
import { asPlan, type Plan } from "./plans";

type Sub = {
  id: string;
  customer: string;
  status: string;
  metadata?: Record<string, string>;
  current_period_end?: number;
  cancel_at_period_end?: boolean;
  canceled_at?: number | null;
  currency?: string;
  cancellation_details?: { feedback?: string | null; comment?: string | null; reason?: string | null } | null;
  items?: { data: { current_period_end?: number; price?: { lookup_key?: string | null; metadata?: Record<string, string> } }[] };
};

// Planen en Stripe-pris hører til: «pintrail_solo_month» → solo.
export function planOfPrice(lookup?: string | null, metaPlan?: string): "solo" | "byra" | null {
  const m = lookup?.match(/^pintrail_(solo|byra)_(month|year)$/);
  if (m) return m[1] as "solo" | "byra";
  return metaPlan === "solo" || metaPlan === "byra" ? metaPlan : null;
}

const iso = (sec?: number) => (sec ? new Date(sec * 1000).toISOString() : null);

// Setter abonnementet på profilen ut fra Stripe. Aktivt abonnement gir planen, alt annet gir Gratis.
export async function applySubscription(sub: Sub, ownerId?: string) {
  const db = admin();
  const item = sub.items?.data?.[0];
  const plan = planOfPrice(item?.price?.lookup_key, item?.price?.metadata?.plan ?? sub.metadata?.plan);
  const live = ["active", "trialing", "past_due"].includes(sub.status);
  const next: Plan = live && plan ? plan : "free";
  const patch = {
    plan: asPlan(next),
    plan_renews_at: next === "free" ? null : iso(item?.current_period_end ?? sub.current_period_end),
    stripe_customer_id: sub.customer,
    stripe_subscription_id: next === "free" ? null : sub.id,
  };
  const q = db.from("profiles").update(patch);
  const { data, error } = await (ownerId ? q.eq("id", ownerId) : q.eq("stripe_customer_id", sub.customer)).select("id");
  if (error) throw new Error(error.message);
  return { updated: data?.length ?? 0, plan: next };
}

export async function getSubscription(id: string) {
  return stripe<Sub>(`/subscriptions/${id}`, { "expand": ["items.data.price"] }, "GET");
}

// Lagrer svaret på «hvorfor sier du opp?» fra Stripes kundeportal, én rad per abonnement.
export async function recordCancellation(sub: Sub) {
  const d = sub.cancellation_details;
  const cancelling = sub.cancel_at_period_end || sub.status === "canceled";
  if (!cancelling || !d || (!d.feedback && !d.comment)) return;
  const price = sub.items?.data?.[0]?.price;
  const lookup = price?.lookup_key ?? "";
  const db = admin();
  const { data: prof } = await db.from("profiles").select("id").eq("stripe_customer_id", sub.customer).maybeSingle();
  const { error } = await db.from("cancellation_feedback").upsert(
    {
      subscription_id: sub.id,
      customer_id: sub.customer,
      owner_id: prof?.id ?? null,
      plan: planOfPrice(lookup, sub.metadata?.plan),
      period: lookup.endsWith("_year") ? "year" : lookup.endsWith("_month") ? "month" : null,
      reason: d.feedback ?? null,
      comment: d.comment?.slice(0, 2000) ?? null,
      canceled_at: iso(sub.canceled_at ?? undefined),
    },
    { onConflict: "subscription_id" },
  );
  if (error) console.error("cancellation_feedback", error.message); // skal aldri stoppe selve betalingsflyten
}

// Abonnementet slik Pintrail viser det på abonnementssiden.
export type OwnSubscription = {
  id: string;
  plan: "solo" | "byra" | null;
  period: "month" | "year";
  cancelAtPeriodEnd: boolean;
  periodEnd: string | null;
  currency: "nok" | "usd";
};

export async function ownSubscription(subscriptionId?: string | null): Promise<OwnSubscription | null> {
  if (!subscriptionId) return null;
  try {
    const sub = await getSubscription(subscriptionId);
    const item = sub.items?.data?.[0];
    const lookup = item?.price?.lookup_key ?? "";
    return {
      id: sub.id,
      plan: planOfPrice(lookup, sub.metadata?.plan),
      period: lookup.endsWith("_year") ? "year" : "month",
      cancelAtPeriodEnd: !!sub.cancel_at_period_end,
      periodEnd: iso(item?.current_period_end ?? sub.current_period_end),
      currency: sub.currency === "usd" ? "usd" : "nok",
    };
  } catch (e) {
    console.error("ownSubscription", e);
    return null;
  }
}

// De 8 årsakene Stripe godtar i cancellation_details.feedback (de samme som i kundeportalen).
export const CANCEL_REASONS = ["too_expensive", "missing_features", "switched_service", "unused", "too_complex", "low_quality", "customer_service", "other"] as const;
export type CancelReason = (typeof CANCEL_REASONS)[number];
