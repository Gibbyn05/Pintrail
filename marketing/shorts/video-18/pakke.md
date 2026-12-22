# Video 18: «From “looks good” to approved in writing»

Ferdig fil: `out/pintrail-short-18-looks-good-to-approved.mp4` (1080 × 1920, 30 b/s, 18,6 s). Omslag og `.srt` ligger i samme mappe.

> **Før publisering:** Den engelske PDF-kvitteringen må være lagt ut på pintrail.io først. Endringen ligger ferdig i koden, men er ikke publisert.

## 1. Hook-analyse

- **Hvorfor den stopper:** «Fra–til» lover en endring, og «looks good» er noe alle har fått på melding.
- **To spørsmål** gjør det trygge svaret utrygt: hvem, og når?
- **Uten lyd:** Melding, avkryssing, stempel, kvittering.
- **Skiller seg fra video 5 og 13:** De handler om krangelen. Denne viser det som skjer når alt går bra.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–6,5 | Kunden: «Looks good!» Svar: «Approved by who?», «And when?» | From “looks good” to approved in writing · “Looks good” is nice. · But approved by who? · And when? | svart |
| 6,5–9,1 | Kundens side: krysser av, trykker «Approve the whole website», «Approved» kommer opp | Your client checks the box, · and presses approve. | blå |
| 9,1–11,9 | Tre kort: navn, tidspunkt og runde | The name, the time and the round · get saved. | blå |
| 11,9–13,3 | PDF-kvitteringen (laget av samme kode som appen, med eksempeldata) | And you get a receipt. | blå |
| 13,3–18,6 | Logo, `pintrail.io` og «See how it works» | It’s called Pintrail. · Take a look at pintrail.io | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 6,5 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | From “looks good” to approved in writing | From “looks good” / to approved / in writing |
| 3,0 | “Looks good” is nice. | “Looks good” is nice. |
| 4,2 | But approved by who? | But approved by who? |
| 5,5 | And when? | And when? |
| 6,7 | Your client checks the box, | Your client / checks the box, |
| 7,9 | and presses approve. | and presses approve. |
| 9,2 | The name, the time and the round | The name, the time / and the round |
| 11,0 | get saved. | get saved. |
| 12,1 | And you get a receipt. | And you get / a receipt. |
| 13,4 | It’s called Pintrail. | It’s called Pintrail. |
| 14,4 | Take a look at pintrail.io | Take a look at / pintrail.io |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-18.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[matter-of-fact] From looks good, to approved in writing. Looks good is nice. [deadpan] But approved by who? And when? [upbeat] Your client checks the box, and presses approve. The name, the time and the round get saved. And you get a receipt. [casual] It's called Pintrail. Take a look, at pintrail dot I O.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-c.mp3`. Lur og tørr i starten, åpner seg ved vendepunktet (98 BPM). Brukes når videoen handler om penger og avtaler. Skiftet i musikken er lagt til 6,5 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Meldingsping | 0,00 | Ny, ElevenLabs |
| Pop | 4,22 · 5,51 · 9,18 · 9,79 · 10,30 | Fra demovideoen |
| Whoosh | 6,40 · 11,82 | Fra demovideoen |
| Museklikk | 7,33 · 8,38 | Fra demovideoen |
| Stempel | 8,45 | Ny, ElevenLabs |
| Kvitteringsskriver | 12,01 | Ny, ElevenLabs |
| Lys tone på logoen | 13,39 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 6,52 · 9,13 · 11,94 · 13,29. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Take a look at pintrail.io» og «See how it works». Ikke «free», fordi PDF-kvitteringen ligger i Solo-planen.
- **Hvorfor den virker:** Løftet er lite og tydelig: samme «looks good», bare skriftlig.

Tekst til innlegget:

```
Where do your approvals live? Email, text, or nowhere?

One box, one button, one receipt.
pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Klikk på profilen.** Seeren skal ville se kvitteringen selv.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 18            # hele videoen
node marketing/shorts/felles/motor.mjs 18 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
