// Setter opp Stripes kundeportal: «hvorfor sier du opp?» med svaralternativer, og lenker til personvern.
// Trygt å kjøre flere ganger: den vanlige (default) portal-innstillingen oppdateres.
//
//   STRIPE_SECRET_KEY=sk_test_… node scripts/stripe-portal.mjs     (testmodus)
//   STRIPE_SECRET_KEY=sk_live_… node scripts/stripe-portal.mjs     (ekte, når alt er testet)
//
// Svarene havner i Stripe (Analyse → Abonnement) og i tabellen cancellation_feedback via webhooken.
const key = process.env.STRIPE_SECRET_KEY;
if (!key) throw new Error("Sett STRIPE_SECRET_KEY.");
const BASE = "https://api.stripe.com/v1";
const headers = { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" };

const REASONS = ["too_expensive", "missing_features", "switched_service", "unused", "too_complex", "low_quality", "customer_service", "other"];

const body = new URLSearchParams();
body.set("business_profile[headline]", "Administrer abonnementet ditt");
body.set("business_profile[privacy_policy_url]", "https://pintrail.io/personvern.html");
body.set("features[subscription_cancel][enabled]", "true");
body.set("features[subscription_cancel][mode]", "at_period_end");
body.set("features[subscription_cancel][proration_behavior]", "none");
body.set("features[subscription_cancel][cancellation_reason][enabled]", "true");
REASONS.forEach((r, i) => body.set(`features[subscription_cancel][cancellation_reason][options][${i}]`, r));

const list = await (await fetch(`${BASE}/billing_portal/configurations?limit=10`, { headers })).json();
if (list.error) throw new Error(list.error.message);
const current = list.data.find((c) => c.is_default && c.active);
const res = await fetch(`${BASE}/billing_portal/configurations${current ? `/${current.id}` : ""}`, { method: "POST", headers, body });
const json = await res.json();
if (!res.ok) throw new Error(json.error?.message ?? res.status);
console.log(json.livemode ? "ADVARSEL: ekte modus (live)" : "Testmodus", current ? "oppdatert" : "opprettet", json.id);
console.log("Alternativer:", json.features.subscription_cancel.cancellation_reason.options.join(", "));
