# Video 5: «Your client approved the website. Now they want changes.»

Ferdig fil: `out/pintrail-short-05-approved-now-changes.mp4` (1080 × 1920, 30 b/s, 18,2 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** To korte setninger som motsier hverandre. Seeren vet hva som kommer, og blir for å se det.
- **Kundens replikk:** «I never said approved» er vendingen alle har hørt i en eller annen form.
- **Uten lyd:** Meldingene er hele krangelen.
- **Stempellyden** kommer akkurat når «Approved» vises.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–7,1 | Samtale: «Looks fine to me!», så «a few more changes», så «I never said approved» | Your client approved the website. · Now they want changes. · “I said it looked fine. · I never said approved.” | svart |
| 7,1–10,6 | Kundens side: krysser av «I confirm the website is approved», trykker «Approve the whole website», «Approved» kommer opp | So get it in writing. · They check one box · and press approve. | blå |
| 10,6–13,1 | Tre kort: navn, tidspunkt og runde | You get the name, · the time, · and the round. | blå |
| 13,1–18,2 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 7,1 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | Your client approved the website. | Your client approved / the website. |
| 1,9 | Now they want changes. | Now they want changes. |
| 3,5 | “I said it looked fine. | “I said it looked fine. |
| 4,9 | I never said approved.” | I never said approved.” |
| 7,2 | So get it in writing. | So get it in writing. |
| 8,4 | They check one box | They check one box |
| 9,5 | and press approve. | and press approve. |
| 10,6 | You get the name, | You get the name, |
| 11,6 | the time, | the time, |
| 12,2 | and the round. | and the round. |
| 13,3 | It’s called Pintrail. | It’s called Pintrail. |
| 14,5 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-05.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[matter-of-fact] Your client approved the website. [deadpan] Now they want changes. I said it looked fine. I never said approved. [sighs] [upbeat] So get it in writing. They check one box, and press approve. You get the name, the time, and the round. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-c.mp3`. Lur og tørr i starten, åpner seg ved vendepunktet (98 BPM). Brukes når videoen handler om penger og avtaler. Skiftet i musikken er lagt til 7,1 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Meldingsping | 0,00 · 1,93 · 4,87 | Ny, ElevenLabs |
| Pop | 3,53 · 10,63 · 11,59 · 12,23 | Fra demovideoen |
| Whoosh | 6,94 | Fra demovideoen |
| Museklikk | 8,93 · 9,89 | Fra demovideoen |
| Stempel | 9,95 | Ny, ElevenLabs |
| Lys tone på logoen | 13,24 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 7,06 · 10,58 · 13,14. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Etter krangelen er én avkryssing en lett løsning å si ja til.

Tekst til innlegget:

```
Has a client ever “un-approved” a website?

Get it in writing: one box, one button. You see who approved, when, and in which round.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Andel som ser hele videoen.** Uke 1 handler om å bevise at hooken holder. Sammenlign med video 1, ikke med et bransjetall.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 05            # hele videoen
node marketing/shorts/felles/motor.mjs 05 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
