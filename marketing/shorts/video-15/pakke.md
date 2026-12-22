# Video 15: «If you don’t log extra work, you can’t bill it»

Ferdig fil: `out/pintrail-short-15-log-extra-work.mp4` (1080 × 1920, 30 b/s, 20,4 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** En regel som er ubehagelig sann. Den er kort nok til å bli sitert.
- **Vitsen:** «That thing we changed in March» er en linje mange har prøvd å fakturere.
- **Uten lyd:** «$ ???» forklarer problemet.
- **Trygt løfte:** Listen er klar. Videoen sier ikke at Pintrail setter prisen eller sender fakturaen.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–7,1 | Fakturalinjer: «Website design», «Extra work $ ???», og «That thing in March», som strykes ut | If you don’t log extra work, you can’t bill it · “That thing we changed in March” · is not an invoice line. | svart |
| 7,1–8,8 | Prosjektet med runde 1, 2 og 3 | So let the rounds do the logging. | blå |
| 8,8–12,9 | Listen: «Round 1» på én kommentar, «Round 3 · extra» på den neste | Every comment gets a round. · Past the number you agreed on, it’s tagged as extra. | blå |
| 12,9–15,5 | Listen filtrert på runde 3: bare ekstraarbeidet | When it’s time to invoice, · the list is already there. | blå |
| 15,5–20,4 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 7,1 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | If you don’t log extra work, you can’t bill it | If you don’t log / extra work, you / can’t bill it |
| 3,5 | “That thing we changed in March” | “That thing we changed / in March” |
| 5,2 | is not an invoice line. | is not an invoice line. |
| 7,2 | So let the rounds do the logging. | So let the rounds / do the logging. |
| 8,9 | Every comment gets a round. | Every comment / gets a round. |
| 10,4 | Past the number you agreed on, it’s tagged as extra. | Past the number you / agreed on, it’s tagged / as extra. |
| 13,0 | When it’s time to invoice, | When it’s time / to invoice, |
| 14,2 | the list is already there. | the list is / already there. |
| 15,6 | It’s called Pintrail. | It’s called Pintrail. |
| 16,7 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-15.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[firm] If you don't log extra work, you can't bill it. [deadpan] That thing we changed in March, is not an invoice line. [upbeat] So let the rounds do the logging. Every comment gets a round. Past the number you agreed on, it's tagged as extra. When it's time to invoice, the list is already there. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-c.mp3`. Lur og tørr i starten, åpner seg ved vendepunktet (98 BPM). Brukes når videoen handler om penger og avtaler. Skiftet i musikken er lagt til 7,1 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Pop | 0,00 · 0,35 · 3,57 · 9,42 · 11,93 | Fra demovideoen |
| Museklikk | 5,65 | Fra demovideoen |
| Whoosh | 6,94 | Fra demovideoen |
| Kassaapparat | 14,73 | Ny, ElevenLabs |
| Lys tone på logoen | 15,59 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 7,06 · 8,82 · 12,85 · 15,49. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Oppfordringen kommer rett etter at seeren har sett grunnlaget for en faktura de ellers ville tapt.

Tekst til innlegget:

```
What extra work did you forget to bill this year?

Every comment gets a round. Past the number you agreed on, it's tagged as extra.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #freelancetips
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Lagringer.** En huskeregel om penger skal lagres. Sammenlign med video 4 og 12, som har samme mål.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 15            # hele videoen
node marketing/shorts/felles/motor.mjs 15 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
