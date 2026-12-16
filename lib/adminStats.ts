import "server-only";
import { stripe, stripeConfigured } from "./stripe";

// Tall til /admin: penger fra Stripe og besøk fra Vercel Web Analytics.
// Hver kilde feiler for seg selv, så resten av siden virker selv om én mangler.
type Any = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
export type Result<T> = { ok: true; data: T } | { ok: false; error: string };
const msg = (e: unknown) => (e instanceof Error ? e.message : String(e));

async function all(path: string, params: Any, max = 10): Promise<Any[]> {
  const out: Any[] = [];
  let after: string | undefined;
  for (let i = 0; i < max; i++) {
    const r = await stripe<{ data: Any[]; has_more: boolean }>(path, { ...params, limit: 100, starting_after: after }, "GET");
    out.push(...r.data);
    if (!r.has_more || !r.data.length) break;
    after = r.data[r.data.length - 1].id;
  }
  return out;
}

export type Money = Record<string, number>; // valuta (nok/usd) -> beløp i hele enheter
const add = (m: Money, cur: string, minor: number) => { const c = cur.toLowerCase(); m[c] = (m[c] ?? 0) + minor / 100; };

export type MoneyStats = {
  mrr: Money;
  arr: Money;
  active: number;
  trialing: number;
  pastDue: number;
  endingSoon: number; // aktive som er satt til å avsluttes ved periodeslutt
  byPlan: { plan: string; count: number }[];
  revenue30: Money;
  revenuePrev30: Money;
  refunded30: Money;
  newSubs30: number;
  cancelled30: number;
  recent: { date: number; amount: number; currency: string; email: string }[];
  live: boolean;
};

export async function moneyStats(): Promise<Result<MoneyStats>> {
  if (!stripeConfigured()) return { ok: false, error: "STRIPE_SECRET_KEY mangler." };
  try {
    const now = Math.floor(Date.now() / 1000);
    const d30 = now - 30 * 86400;
    const d60 = now - 60 * 86400;
    const [subs, charges] = await Promise.all([
      all("/subscriptions", { status: "all" }, 10),
      all("/charges", { created: { gte: d60 } }, 20),
    ]);
    const mrr: Money = {};
    const byPlan = new Map<string, number>();
    let active = 0, trialing = 0, pastDue = 0, endingSoon = 0, newSubs30 = 0, cancelled30 = 0;
    for (const s of subs) {
      if (s.created >= d30) newSubs30++;
      if (s.status === "canceled" && (s.ended_at ?? s.canceled_at ?? 0) >= d30) cancelled30++;
      if (!["active", "trialing", "past_due"].includes(s.status)) continue;
      if (s.status === "active") active++;
      if (s.status === "trialing") trialing++;
      if (s.status === "past_due") pastDue++;
      if (s.cancel_at_period_end) endingSoon++;
      for (const it of s.items?.data ?? []) {
        const p = it.price ?? {};
        const unit = (p.unit_amount ?? 0) * (it.quantity ?? 1);
        const iv = p.recurring?.interval;
        const per = iv === "year" ? 12 : iv === "week" ? 1 / 4.345 : iv === "day" ? 1 / 30 : 1;
        const cnt = p.recurring?.interval_count ?? 1;
        if (s.status !== "past_due") add(mrr, s.currency ?? p.currency ?? "nok", unit / (per * cnt));
        const key = String(p.lookup_key ?? p.nickname ?? p.product ?? "ukjent");
        byPlan.set(key, (byPlan.get(key) ?? 0) + 1);
      }
    }
    const revenue30: Money = {}, revenuePrev30: Money = {}, refunded30: Money = {};
    const recent: MoneyStats["recent"] = [];
    for (const c of charges) {
      if (!c.paid || c.status !== "succeeded") continue;
      const bucket = c.created >= d30 ? revenue30 : revenuePrev30;
      add(bucket, c.currency, c.amount_captured ?? c.amount);
      if (c.created >= d30 && c.amount_refunded) add(refunded30, c.currency, c.amount_refunded);
      if (recent.length < 8 && c.created >= d30) recent.push({ date: c.created, amount: (c.amount_captured ?? c.amount) / 100, currency: c.currency, email: c.billing_details?.email ?? c.receipt_email ?? "–" });
    }
    const arr: Money = Object.fromEntries(Object.entries(mrr).map(([k, v]) => [k, v * 12]));
    const acct = await stripe<Any>("/balance", {}, "GET").catch(() => ({ livemode: true }));
    return {
      ok: true,
      data: {
        mrr, arr, active, trialing, pastDue, endingSoon,
        byPlan: [...byPlan].map(([plan, count]) => ({ plan, count })).sort((a, b) => b.count - a.count),
        revenue30, revenuePrev30, refunded30, newSubs30, cancelled30, recent, live: acct.livemode !== false,
      },
    };
  } catch (e) {
    return { ok: false, error: msg(e) };
  }
}

export type Visits = {
  today: { visitors: number; pageviews: number };
  days: { date: string; visitors: number; pageviews: number }[]; // siste 14 dager
  total14: { visitors: number; pageviews: number };
  pages: { name: string; pageviews: number; visitors: number }[];
  referrers: { name: string; pageviews: number; visitors: number }[];
  countries: { name: string; pageviews: number; visitors: number }[];
};

export async function visitStats(): Promise<Result<Visits>> {
  const token = process.env.VERCEL_API_TOKEN;
  const project = process.env.VERCEL_DOMAINS_PROJECT;
  const team = process.env.VERCEL_DOMAINS_TEAM;
  if (!token || !project) return { ok: false, error: "VERCEL_API_TOKEN eller VERCEL_DOMAINS_PROJECT mangler." };
  const since = new Date(Date.now() - 13 * 864e5); since.setUTCHours(0, 0, 0, 0);
  const until = new Date(Date.now() + 864e5); until.setUTCHours(0, 0, 0, 0);
  const q = async (by: string[], limit = 10): Promise<Any[]> => {
    const u = new URL("https://api.vercel.com/v1/query/web-analytics/visits/aggregate");
    u.searchParams.set("projectId", project);
    if (team) u.searchParams.set("teamId", team);
    by.forEach((b) => u.searchParams.append("by", b));
    u.searchParams.set("since", since.toISOString());
    u.searchParams.set("until", until.toISOString());
    u.searchParams.set("limit", String(limit));
    const res = await fetch(u, { headers: { authorization: `Bearer ${token}` }, cache: "no-store", signal: AbortSignal.timeout(15000) });
    const j = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(`Vercel Analytics (${res.status}): ${j?.error?.message ?? "feil"}`);
    return j.data ?? [];
  };
  try {
    const [daily, pages, refs, countries] = await Promise.all([q(["day"], 100), q(["requestPath"], 10), q(["referrerHostname"], 10), q(["country"], 8)]);
    const n = (r: Any) => ({ pageviews: Number(r.pageviews ?? 0), visitors: Number(r.visitors ?? 0) });
    const days = daily.map((r) => ({ date: String(r.timestamp).slice(0, 10), ...n(r) })).sort((a, b) => a.date.localeCompare(b.date));
    const todayKey = new Date().toISOString().slice(0, 10);
    const today = days.find((d) => d.date === todayKey) ?? { visitors: 0, pageviews: 0 };
    const name = (key: string, empty: string) => (r: Any) => ({ name: String(r[key] || empty), ...n(r) });
    return {
      ok: true,
      data: {
        today, days,
        total14: { visitors: days.reduce((s, d) => s + d.visitors, 0), pageviews: days.reduce((s, d) => s + d.pageviews, 0) },
        pages: pages.map(name("requestPath", "–")),
        referrers: refs.map(name("referrerHostname", "Direkte / ukjent")),
        countries: countries.map(name("country", "–")),
      },
    };
  } catch (e) {
    return { ok: false, error: msg(e) };
  }
}
