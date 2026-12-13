# Pintrail – landingsside

Landingsside for Pintrail, kundeportalen for webfrilansere. Siden er røyktesten fra produktplanen: posisjonering, konkrete priser og venteliste.

## Innhold

- `index.html`, `styles.css`, `main.js` – statisk side uten byggesteg. Heroen har en interaktiv demo av glasspanelet: legg til lapper med prioritet og godkjenn siden.
- `api/waitlist.js` – Vercel-funksjon som sender hver påmelding til deg på e-post via Resend.
- `favicon.svg`

## Kjør lokalt

```bash
python3 -m http.server 8000
```

Ventelisteskjemaet trenger funksjonen i `api/`, så det fungerer bare på Vercel (eller med `vercel dev`).

## Publiser på Vercel

1. Importer repoet i Vercel. Ingen byggeinnstillinger trengs.
2. Legg inn miljøvariablene:
   - `RESEND_API_KEY` – API-nøkkel fra Resend
   - `WAITLIST_TO` – e-posten påmeldingene skal sendes til
   - `WAITLIST_FROM` – avsender på et domene verifisert i Resend, f.eks. `Pintrail <hei@pintrail.io>`
3. Koble til pintrail.io.

Uten `RESEND_API_KEY` og `WAITLIST_TO` svarer skjemaet med en feilmelding i stedet for å late som påmeldingen ble lagret.

## Merkevare

Farger og regler følger produktplanen: krem `#FFFDF2` (60 %), svart `#000000` (30 %), klar blå `#1D4ED8` (10 %, bare én blå hovedknapp per side), lys gul `#FFE9A8` for lapper, og prioritet som merkelapp med tekst (grå/oransje/rød).
