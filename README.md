# Pintrail

Kundeportalen for webfrilansere: samle inn innhold, få tilbakemelding rett på utkastet og få nettsiden formelt godkjent – med én lenke per prosjekt. Kunden trenger ingen konto.

## Hva som finnes

| Del | Hvor | Hva den gjør |
| --- | --- | --- |
| Landingsside | `public/index.html` (vises på `/`) | Posisjonering, pris og venteliste |
| Innlogging | `/signup`, `/login` | Konto for selgeren (e-post og passord via Supabase Auth) |
| Dashbord | `/dashboard` | Prosjekter, sjekkliste, kommentarer, endringsrunder, godkjenninger, logo og innstillinger |
| Kundeportal | `/k/[kode]` | Kunden laster opp tekst og bilder, ser kommentarene sine og godkjenner |
| Kommentarvisningen | `/v/[token]/…` | Pintrail henter kundens side og viser den på eget domene med panelet oppå. Ingenting legges på den ekte nettsiden |
| Gjennomgang av bilder og PDF | `embed/review.ts` → `public/review.js`, siden `/r/<token>/<fil>` | Kunden klikker på en skisse eller PDF og skriver lapper, på samme måte som på nettsiden. PDF vises med pdf.js (kopiert til `public/pdfjs/` av `scripts/build-review.mjs`) |
| Kommentarpanelet | `embed/p.ts` → `public/p.js` | Panelet i visningen. Kan også legges inn som én linje skript på en egen testside. Kunden klikker på siden og skriver lapper med prioritet |
| Varsler | `/api/cron/notify` | Samler varsler til én e-post etter 10 minutter uten aktivitet, og minner kunden på innhold som mangler |
| PDF-kvittering | `/api/projects/[id]/approvals/[id]/pdf` | Kvittering for hver godkjenning |

Hvert prosjekt har to hemmelige lenker med ulike rettigheter: kundens lenke (`/k/...`) og selgerens panel-lenke. Panelet på testsiden vises bare for den som kommer via en av dem.

Slik sitter lappene fast: hver lapp lagrer CSS-velger, tekstavtrykk (med 30 tegn før og etter), posisjon i prosent inni elementet og skjermbredde. Finnes ikke elementet igjen, havner lappen i listen «Fant ikke stedet» i stedet for på feil sted. Lapper laget på mobil som ikke finnes på PC, merkes «Laget på mobil».

## Oppsett

1. **Supabase:** lag et prosjekt på supabase.com. Kjør `supabase/migrations/20261201000001_init.sql` i SQL Editor (eller `npx supabase db push`). Den lager tabeller, tilgangsregler (RLS) og tre private lagringsbøtter.
   Kjør deretter de nyere filene i `supabase/migrations/` i rekkefølge (0002 og utover). `20261201000008_review_features.sql` gir passordbeskyttede testsider, skisser og PDF til gjennomgang, tre statuser (åpen, under arbeid, rettet) og tildeling av lapper. Passord til testsider krypteres med `PINTRAIL_SECRET` (valgfri, ellers brukes `SUPABASE_SERVICE_ROLE_KEY`). Bytter du hemmeligheten, må passordene legges inn på nytt.
2. **Auth i Supabase:** under Authentication → URL Configuration, sett Site URL til adressen appen kjører på og legg til `https://DITT-DOMENE/auth/confirm` som redirect-URL.
3. **Resend:** verifiser domenet du sender fra, og lag en API-nøkkel.
4. **Miljøvariabler:** kopier `.env.example` til `.env.local` (lokalt) eller legg dem inn i Vercel.
5. **Vercel:** importer repoet. `vercel.json` kjører varslene én gang i døgnet (07:00 UTC), som er det Hobby-planen tillater. På Pro kan du sette `"schedule": "*/5 * * * *"`, eller kalle `/api/cron/notify` oftere fra en ekstern tjeneste med `Authorization: Bearer $CRON_SECRET`.

## Betaling (Stripe)

Abonnementene Solo og Byrå betales med Stripe Checkout, og Stripes kundeportal brukes til å bytte plan, endre kort og si opp. Kjør `supabase/migrations/20261201000009_stripe.sql` først.

1. **Priser:** `STRIPE_SECRET_KEY=sk_test_… node scripts/stripe-setup.mjs` lager produktene og prisene (199 og 499 kr/mnd, 20 % rabatt årlig). Appen finner dem på «lookup key» (`pintrail_solo_month` osv.), så ingen pris-ID-er skal kopieres. Kjør skriptet på nytt med `sk_live_…` når du går live.
2. **Miljøvariabler (Vercel):** `STRIPE_SECRET_KEY` og `STRIPE_WEBHOOK_SECRET`.
3. **Webhook:** i Stripe, Utviklere → Webhooks, legg til `https://DITT-DOMENE/api/stripe/webhook` med hendelsene `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted` og `invoice.paid`. Signeringshemmeligheten (`whsec_…`) er `STRIPE_WEBHOOK_SECRET`.
4. **Kundeportal:** i Stripe, Innstillinger → Billing → Customer portal, lagre oppsettet (tillat endring av plan og oppsigelse). Test- og live-modus har hvert sitt oppsett.

## Kjør lokalt

```bash
npm install
```

```bash
npx supabase start
```

Lim inn nøklene den skriver ut i `.env.local`, og start appen:

```bash
npm run dev
```

## Ikke med i denne versjonen

- Betaling og plangrenser (Gratis/Solo/Byrå). Alle får alt foreløpig.
- Teammedlemmer og eget domene for byråer.
- Integrasjoner (Jira, Asana, Slack) og AI-kobling.
- Opplæringsvideo (versjon 2) og AI-omvisning (versjon 3).

## Engelske gratisverktøy

Kjør `node scripts/english-pages.mjs` etter endringer i `scripts/resources.mjs`. Skriptet bygger HTML, rutelisten og de engelske oppføringene i sitemap. Ved endringer i menyen på forsiden kjøres `node scripts/landing-pages.mjs` og `node scripts/blog.mjs`.

Kalkulatorer, sjekklister og maler kjører i nettleseren. Bruk nettleserens utskriftsdialog for PDF.

Prompt Optimizer sender utkastet til `/api/optimize-prompt` når brukeren ber om en omskriving. Valget av ChatGPT, Claude, Gemini eller Codex styrer instruksjonene for målmodellen. På Vercel brukes GPT-4.1 mini via AI Gateway med Vercel OIDC eller servervariabelen `AI_GATEWAY_API_KEY`. Sett et forbruksbudsjett hos leverandøren før publisering. Lokalt brukes Apple Foundation Models på en Mac med Apple Intelligence og Swift når Gateway-legitimasjon mangler. Resultatene kan derfor variere mellom miljøene.

Hver besøkende får 7 prompter per løpende uke, og alle besøkende til sammen 200 per døgn. Grensene ligger i `lib/promptQuota.ts` og håndheves av `take_prompt` i databasen (`supabase/migrations/20261222000002_prompt_limit.sql`). Vercel BotID stopper roboter (`embed/optimizer-guard.ts` og `checkBotId`). Innloggede brukere i `PROMPT_UNLIMITED_USER_IDS` har ingen grense. Hvis grensene ikke kan sjekkes, kalles ikke modellen. Lokalt (`npm run dev`) er begge deler av. Test med `node scripts/test-prompt-optimizer.mjs`.

Delbare tilbakemeldinger på `/free-website-feedback` krever prosjektets Supabase-variabler og migrasjonen `supabase/migrations/20261222000001_free_reviews.sql` før publisering. Lenken gir lesetilgang og opptil fem kommentarer totalt. Eiernøkkelen ligger i oppretterens nettleser. Import krever innlogging i samme nettleser, oppretter et prosjekt og lukker lenken. Tilgang utløper etter sju dager. Varslingsjobben sletter utløpte gjennomganger ved neste kjøring. Opprettelse begrenses til fem aktive nye lenker per time per anonymisert IP-adresse på Vercel. Lokalt deles grensen når Vercel-headeren mangler.
