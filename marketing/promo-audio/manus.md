# Pintrail – reklamevideo, lydmanus (ca. 30 sekunder)

Bildet følger landingssiden: problemet (purringer, tilbakemelding på SMS, «bare én ting til»), de fire stegene (innsamling, utkast, tilbakemelding, godkjenning) og til slutt logo og venteliste.

| # | Tid | Bilde | Norsk voiceover | English voiceover | Lydeffekt |
|---|-----|-------|-----------------|-------------------|-----------|
| 1 | 0–6 s | Telefon som surrer med SMS-er og e-poster: «Har du fått sendt tekstene?», «Kan den blå bli litt mer blå?» | Purring på tekster. Tilbakemelding på SMS. Og «bare én liten ting til». | Chasing content. Feedback by text message. And "just one more tiny thing". | `01-varsler` – varsler som hoper seg opp |
| 2 | 6–10 s | Overgang: alt suges inn i én lenke | Med Pintrail samler du hele kundeløpet i én lenke. | Pintrail puts the whole client journey behind one link. | `02-whoosh` – overgang |
| 3 | 10–14 s | Innsamling: sjekkliste fylles ut | Kunden laster opp tekst og bilder etter en sjekkliste. | Your client uploads text and images from a checklist. | `03-opplasting` – lett «pop» per avkrysning |
| 4 | 14–20 s | Tilbakemelding: klikk på siden, lapp med «Høy» prioritet | Klikker rett på utkastet og skriver en lapp. Ingen konto, ingen app. | Clicks right on the draft and leaves a note. No account, no app. | `04-klikk` – musklikk og lapp som festes |
| 5 | 20–25 s | Godkjenning: «Godkjent», PDF-kvittering skrives ut | Og godkjenner nettsiden. Du får kvittering i PDF. | Then approves the site. You get a PDF receipt. | `05-godkjent` – stempel og kvitteringsskriver |
| 6 | 25–30 s | Logo og pintrail.io | Pintrail. Én lenke. Hele kundeløpet. Bli med på ventelisten. | Pintrail. One link. The whole client journey. Join the waitlist. | `06-logo` – kort, varm signaturtone |

## Filer

- `nb/01.mp3` … `nb/06.mp3` – norsk voiceover per scene
- `en/01.mp3` … `en/06.mp3` – engelsk voiceover per scene
- `nb/voiceover-hel.mp3`, `en/voiceover-hel.mp3` – alle scenene i ett spor
- `sfx/01-varsler.mp3` … `sfx/06-logo.mp3` – lydeffekter, og `sfx/03-pop.mp3` (én pop per avkrysning)
- `musikk.mp3` – musikkbunn på 32 s

Ferdig video med lyd: `../promo-video/out/pintrail-reklame-nb.mp4` og `-en.mp4`, laget av `../promo-video/render.mjs`.

Lydene er laget med ElevenLabs av `lag-lyd.mjs`: norsk tale med `eleven_v3` (norsk finnes ikke i `eleven_multilingual_v2`), engelsk tale med `eleven_multilingual_v2`, og effektene med sound-generation. Stemme: George. Norsk spor er 29,8 s, engelsk 26,4 s.
