import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

// Stripe uten SDK: vanlige kall mot REST-API-et og kontroll av webhook-signaturen.
export const stripeConfigured = () => !!process.env.STRIPE_SECRET_KEY;

type Params = Record<string, unknown>;

function encode(params: Params) {
  const body = new URLSearchParams();
  const add = (k: string, v: unknown) => {
    if (v === undefined || v === null) return;
    if (Array.isArray(v)) v.forEach((x, i) => add(`${k}[${i}]`, x));
    else if (typeof v === "object") for (const [kk, vv] of Object.entries(v as Params)) add(`${k}[${kk}]`, vv);
    else body.append(k, String(v));
  };
  for (const [k, v] of Object.entries(params)) add(k, v);
  return body;
}

export async function stripe<T = Record<string, any>>(path: string, params: Params = {}, method: "GET" | "POST" = "POST"): Promise<T> {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) throw new Error("STRIPE_SECRET_KEY mangler.");
  const body = encode(params);
  const res = await fetch(`https://api.stripe.com/v1${path}${method === "GET" && body.size ? `?${body}` : ""}`, {
    method,
    headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
    body: method === "POST" ? body : undefined,
    cache: "no-store",
    signal: AbortSignal.timeout(20000),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`Stripe ${path}: ${json?.error?.message ?? res.status}`);
  return json as T;
}

// Pris-ID fra «lookup key» (pintrail_solo_month osv.), laget av scripts/stripe-setup.mjs.
export async function priceId(plan: "solo" | "byra", period: "month" | "year") {
  const r = await stripe<{ data: { id: string }[] }>("/prices", { "lookup_keys": [`pintrail_${plan}_${period}`], active: "true", limit: 1 }, "GET");
  return r.data[0]?.id ?? null;
}

// Sjekker «Stripe-Signature»: HMAC-SHA256 av «tidspunkt.innhold», med 5 minutters toleranse.
export function verifyWebhook(payload: string, header: string | null, secret: string, toleranceSec = 300, now = Date.now()) {
  if (!header) return false;
  const parts = header.split(",").map((p) => p.trim().split("="));
  const t = parts.find(([k]) => k === "t")?.[1];
  const sigs = parts.filter(([k]) => k === "v1").map(([, v]) => v);
  if (!t || !sigs.length || Math.abs(now / 1000 - Number(t)) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${payload}`).digest();
  return sigs.some((s) => {
    try {
      const b = Buffer.from(s, "hex");
      return b.length === expected.length && timingSafeEqual(b, expected);
    } catch { return false; }
  });
}
