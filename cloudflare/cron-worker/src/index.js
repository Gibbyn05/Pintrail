// Kaller Pintrails varseljobb. Samme hemmelighet som CRON_SECRET i Vercel.
export default {
  async scheduled(_event, env, ctx) {
    ctx.waitUntil(run(env));
  },
  // Ingen åpen URL: workers_dev er av, og direkte kall gir 404.
  async fetch() {
    return new Response("Not found", { status: 404 });
  },
};

async function run(env) {
  if (!env.CRON_SECRET) {
    console.error("CRON_SECRET mangler. Kjør: npx wrangler secret put CRON_SECRET");
    return;
  }
  const res = await fetch(env.TARGET_URL, {
    headers: { Authorization: `Bearer ${env.CRON_SECRET}`, "User-Agent": "pintrail-cron" },
  });
  const body = await res.text();
  if (!res.ok) console.error("Varseljobben svarte", res.status, body.slice(0, 200));
  else console.log("OK", body.slice(0, 200));
}
