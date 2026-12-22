# Video 11: «Your client doesn’t want another account»

Ferdig fil: `out/pintrail-short-11-no-another-account.mp4` (1080 × 1920, 30 b/s, 19,5 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** Den tar kundens parti. Seeren vet at det er sant, og at egne verktøy ikke følger det.
- **Gjentakelse:** «Not another …» tre ganger, og ett krav strykes ut for hver.
- **Uten lyd:** Listen med streker over er forståelig alene.
- **Kontrast:** Fire krav mot én lenke.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–8,1 | Fire krav strykes ut etter tur: account, password, app, «Check your inbox» | Your client doesn’t want another account · Not another password. · Not another app. · Not another “check your inbox to confirm.” | svart |
| 8,1–10,4 | Kunden: «Can you make this button bigger?» | They just want to say what’s wrong. | svart |
| 10,4–11,6 | Lenken `pintrail.io/k/sunrise`, langsom zoom, pekeren klikker | So send them a link. | blå |
| 11,6–14,6 | Kundens side: klikk på siden, skriver «Make this button bigger», «Save comment» | It opens. They click. They type. · No account. | blå |
| 14,6–19,5 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 10,4 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | Your client doesn’t want another account | Your client doesn’t / want another account |
| 2,4 | Not another password. | Not another password. |
| 3,8 | Not another app. | Not another app. |
| 5,0 | Not another “check your inbox to confirm.” | Not another “check / your inbox to confirm.” |
| 8,2 | They just want to say what’s wrong. | They just want to / say what’s wrong. |
| 10,5 | So send them a link. | So send them a link. |
| 11,6 | It opens. They click. They type. | It opens. They click. / They type. |
| 13,7 | No account. | No account. |
| 14,8 | It’s called Pintrail. | It’s called Pintrail. |
| 15,9 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-11.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[matter-of-fact] Your client doesn't want another account. Not another password. Not another app. Not another, check your inbox to confirm. [sighs] They just want to say what's wrong. [upbeat] So send them a link. It opens. They click. They type. No account. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-a.mp3`. Tørr og litt anspent til vendepunktet, så varm lo-fi house (112 BPM). Samme spor som video 1. Skiftet i musikken er lagt til 8,4 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Pop | 0,00 · 10,47 | Fra demovideoen |
| Museklikk | 0,95 · 2,85 · 4,29 · 5,79 · 11,44 · 12,64 · 13,95 | Fra demovideoen |
| Meldingsping | 8,16 | Ny, ElevenLabs |
| Whoosh | 11,44 | Fra demovideoen |
| Tastatur | 12,91 | Fra demovideoen |
| Lys tone på logoen | 14,75 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 8,06 · 10,37 · 11,55 · 14,65. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Innvendingen mot nye verktøy er at kunden ikke vil. Videoen fjerner den før oppfordringen kommer.

Tekst til innlegget:

```
How many tools have your clients refused to log in to?

With Pintrail they open a link, click and type. No account.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Klikk på profilen.** Uke 3 selger én funksjon om gangen. Målet er at seeren vil se om det stemmer.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 11            # hele videoen
node marketing/shorts/felles/motor.mjs 11 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
