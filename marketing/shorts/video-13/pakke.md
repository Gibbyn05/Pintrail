# Video 13: «“I never approved that.”»

Ferdig fil: `out/pintrail-short-13-i-never-approved-that.mp4` (1080 × 1920, 30 b/s, 18,6 s). Omslag og `.srt` ligger i samme mappe.

> **Før publisering:** Den engelske PDF-kvitteringen må være lagt ut på pintrail.io først. Endringen ligger ferdig i koden, men er ikke publisert.

## 1. Hook-analyse

- **Hvorfor den stopper:** Den åpner midt i en konflikt, med kundens replikk.
- **Vendingen er stille:** «Okay.» Så kommer skriverlyden.
- **Uten lyd:** Kvitteringen er lesbar, og hver linje rammes inn når den nevnes.
- **Bevis på bevis:** Navn, tid, runde og enhet. Fire fakta på fire sekunder.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–2,6 | Kunden: «I never approved that.» Svar: «Okay.» | “I never approved that.” · Okay. Here’s the receipt. | svart |
| 2,6–13,1 | PDF-kvitteringen: navn, tid, runde og enhet rammes inn etter tur, så «APPROVED» | Your name. · The date and time. · The round. · Even the device you used. · One PDF for every approval. · So nobody has to remember who said what. | blå |
| 13,1–18,6 | Logo, `pintrail.io` og «See how it works» | It’s called Pintrail. · Take a look at pintrail.io | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 2,6 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | “I never approved that.” | “I never / approved that.” |
| 2,1 | Okay. Here’s the receipt. | Okay. Here’s / the receipt. |
| 3,8 | Your name. | Your name. |
| 4,6 | The date and time. | The date and time. |
| 5,8 | The round. | The round. |
| 6,6 | Even the device you used. | Even the device / you used. |
| 8,4 | One PDF for every approval. | One PDF for / every approval. |
| 10,7 | So nobody has to remember who said what. | So nobody has to / remember who / said what. |
| 13,2 | It’s called Pintrail. | It’s called Pintrail. |
| 14,2 | Take a look at pintrail.io | Take a look at / pintrail.io |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-13.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[annoyed] I never approved that. [deadpan] Okay. Here's the receipt. Your name. The date and time. The round. Even the device you used. [upbeat] One PDF, for every approval. So nobody has to remember who said what. [casual] It's called Pintrail. Take a look, at pintrail dot I O.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-c.mp3`. Lur og tørr i starten, åpner seg ved vendepunktet (98 BPM). Brukes når videoen handler om penger og avtaler. Skiftet i musikken er lagt til 2,6 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Meldingsping | 0,00 | Ny, ElevenLabs |
| Pop | 2,09 · 3,88 · 4,67 · 5,88 · 6,86 | Fra demovideoen |
| Whoosh | 2,53 | Fra demovideoen |
| Kvitteringsskriver | 2,70 | Ny, ElevenLabs |
| Stempel | 8,93 | Ny, ElevenLabs |
| Lys tone på logoen | 13,16 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 2,65 · 13,06. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Take a look at pintrail.io» og «See how it works». Ikke «free», fordi PDF-kvitteringen ligger i Solo-planen.
- **Hvorfor den virker:** Seeren ser et dokument de skulle hatt i en tidligere diskusjon. Det gjør dem nysgjerrige nok til å se nærmere.

Tekst til innlegget:

```
“I never approved that.” What do you do next?

Pintrail makes one PDF for every approval: who, when, which round and which device.
pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Lagringer.** Kvitteringen er noe man vil finne igjen neste gang det oppstår uenighet.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 13            # hele videoen
node marketing/shorts/felles/motor.mjs 13 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
