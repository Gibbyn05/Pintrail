# pintrail-cron (Cloudflare Worker)

Kaller `https://pintrail.io/api/cron/notify` hvert 10. minutt, slik at varsler
(kommentarer, «rettet», nye spørsmål og påminnelser) går ut fortløpende.
Gratis på Cloudflares Workers-plan.

## Oppsett (én gang)

```bash
cd cloudflare/cron-worker
npx wrangler login
npx wrangler secret put CRON_SECRET   # lim inn samme verdi som CRON_SECRET i Vercel
npx wrangler deploy
```

Se loggen: `npx wrangler tail` (eller Workers → pintrail-cron → Logs i Cloudflare).

Påminnelser og e-post til kunder sendes bare mellom 07 og 21 norsk tid;
utenfor det venter de til morgenen. Varsler til deg selv går når som helst.
