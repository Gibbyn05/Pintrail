# Blogg (Pintrail)

Artikler ligger som markdown i `content/blog/nb/` (norsk, `/no/blogg/<slug>`) og `content/blog/en/` (engelsk, `/blog/<slug>`).
Bygg med `node scripts/blog.mjs` (genererer `public/blog*.html`, `public/no/blogg*.html` og blokken «blog» i `public/sitemap.xml`). Se toppen av scriptet for front matter.
Generert HTML sjekkes inn i repoet, slik som resten av landingssidene.

## Regler for nye artikler
- Ett norsk og ett engelsk innlegg i uken. Ikke oversettelser: velg søkeord for hvert språk.
- Ett nytt søkeord per innlegg, ikke dekket av en eksisterende artikkel (sjekk listen under og filene).
- Nyttig først, Pintrail bare i ett kort avsnitt («Hvor Pintrail passer inn») og i den vanlige CTA-en. Ingen oppdiktede tall, kunder eller sitater.
- Bare funksjoner som finnes (se /features og /how-it-works). Ikke lov noe produktet ikke gjør.
- Interne lenker til andre artikler der det passer. Lenke til registrering: `/lang?to=nb&next=/signup` (nb) eller `/lang?to=en&next=/signup` (en).
- 800–1400 ord, tydelige overskrifter, gjerne en kopierbar mal eller sjekkliste.

## Dekket så langt
nb: hvordan-fa-innhold-fra-kunden, mal-for-godkjenning-av-nettside, endringsrunder-i-kontrakt, nyhet-videogjennomgang-og-design-og-filer (produktoppdatering), sjekkliste-for-lansering-av-nettside
en: how-to-collect-content-from-clients, website-approval-template, revision-rounds-in-a-web-design-contract, product-update-video-review-and-design-files (produktoppdatering), how-to-get-website-feedback-from-clients

## Ideer til neste innlegg
nb: tilbakemelding på nettside fra kunde, hvordan si nei til ekstraarbeid, kundeportal for webbyrå, mal for innholdsplan nettside, hva skal stå i et tilbud på nettside, gratis alternativ til skjermbilder på e-post, hva gjør du når kunden ikke svarer, vedlikeholdsavtale for nettside, hvem eier domenet
en: website launch checklist for freelancers, how to say no to scope creep, client portal for freelance web designers, content request email template, what to include in a web design proposal, alternatives to screenshots in email feedback, what to do when a client goes silent, website maintenance agreement for freelancers, who should own the domain

## Produktoppdateringer
Når Pintrail får en ny funksjon, skriv gjerne et kort innlegg på begge språk (de to kan peke til hverandre med `translation:`). Sjekk i koden hva som faktisk er lansert, og ikke lov mer enn det.
