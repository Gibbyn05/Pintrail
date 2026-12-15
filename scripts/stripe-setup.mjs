// Oppretter produktene og prisene i Stripe (Solo og Byrå, månedlig og årlig). Trygt å kjøre flere ganger:
// prisene finnes fra før hvis de har riktig «lookup key», og da gjøres ingenting.
//
//   STRIPE_SECRET_KEY=sk_test_… node scripts/stripe-setup.mjs     (testmodus)
//   STRIPE_SECRET_KEY=sk_live_… node scripts/stripe-setup.mjs     (ekte, når alt er testet)
//
// Appen finner prisene på lookup key (pintrail_solo_month osv.), så ingen pris-ID-er må kopieres.
const key = process.env.STRIPE_SECRET_KEY;
if (!key) throw new Error("Sett STRIPE_SECRET_KEY.");

const PLANS = [
  { id: "solo", name: "Pintrail Solo", desc: "Opptil 10 prosjekter, egen logo og kommentarer på nettsider, skisser og PDF.", prices: { month: 19900, year: 190800 } },
  { id: "byra", name: "Pintrail Byrå", desc: "Ubegrenset med prosjekter, 5 plasser i teamet, egen logo og eget domene.", prices: { month: 49900, year: 478800 } },
];

async function api(path, params, method = "POST") {
  const body = new URLSearchParams();
  const add = (k, v) => {
    if (v && typeof v === "object") for (const [kk, vv] of Object.entries(v)) add(`${k}[${kk}]`, vv);
    else body.append(k, String(v));
  };
  for (const [k, v] of Object.entries(params ?? {})) add(k, v);
  const res = await fetch(`https://api.stripe.com/v1${path}${method === "GET" ? `?${body}` : ""}`, {
    method,
    headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
    body: method === "GET" ? undefined : body,
  });
  const json = await res.json();
  if (!res.ok) throw new Error(`${path}: ${json.error?.message ?? res.status}`);
  return json;
}

const acct = await api("/balance", {}, "GET");
console.log(acct.livemode ? "ADVARSEL: ekte modus (live)" : "Testmodus");

for (const plan of PLANS) {
  const existing = await api("/prices", { "lookup_keys[0]": `pintrail_${plan.id}_month`, limit: 1 }, "GET");
  let product = existing.data[0]?.product;
  if (!product) {
    product = (await api("/products", { name: plan.name, "metadata[plan]": plan.id })).id;
    console.log("Produkt opprettet:", plan.name, product);
  }
  // Navn, beskrivelse og logo som vises på betalingssiden (logoen ligger på pintrail.io/brand)
  await api(`/products/${product}`, { name: plan.name, description: plan.desc, "images[0]": "https://pintrail.io/brand/icon.png" });
  for (const [period, amount] of Object.entries(plan.prices)) {
    const lookup = `pintrail_${plan.id}_${period}`;
    const found = await api("/prices", { "lookup_keys[0]": lookup, limit: 1 }, "GET");
    if (found.data.length) { console.log("Finnes:", lookup); continue; }
    await api("/prices", {
      product,
      currency: "nok",
      unit_amount: amount,
      lookup_key: lookup,
      "recurring[interval]": period,
      "metadata[plan]": plan.id,
      "metadata[period]": period,
    });
    console.log("Pris opprettet:", lookup, `${amount / 100} kr`);
  }
}
