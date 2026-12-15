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
