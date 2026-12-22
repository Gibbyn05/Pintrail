# Video 4: «Web designers, stop working for free»

Ferdig fil: `out/pintrail-short-04-stop-working-for-free.mp4` (1080 × 1920, 30 b/s, 20,2 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** Direkte tiltale og en ordre. De som jobber gratis i runde 3, føler seg truffet.
- **Tall i første bilde:** «$0» tre ganger viser tapet uten forklaring.
- **Uten lyd:** Kortene leser seg selv.
- **Trygt løfte:** Pintrail merker runden. Videoen sier ikke at den sender faktura.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–2,9 | Tre kort: Round 3, 4 og 5, alle «$0» | Web designers, stop working for free | svart |
| 2,9–8,9 | Rundene kommer på rad. 1 og 2 er «In the price», 3 og 4 er «?» | Round one was in the price. · Round two was in the price. · Round three? · Nobody was counting. | svart |
| 8,9–11,9 | Nytt prosjekt: kamera inn på «Agreed revision rounds», 2 | So count the rounds. · Set how many are included. | blå |
| 11,9–15,2 | Prosjektet: Round 3 er merket «Extra» | The next one gets marked as extra work. · So you can bill it. | blå |
| 15,2–20,2 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 8,9 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | Web designers, stop working for free | Web designers, stop / working for free |
| 3,0 | Round one was in the price. | Round one was / in the price. |
| 4,7 | Round two was in the price. | Round two was / in the price. |
| 6,6 | Round three? | Round three? |
| 7,4 | Nobody was counting. | Nobody was counting. |
| 9,0 | So count the rounds. | So count the rounds. |
| 10,4 | Set how many are included. | Set how many / are included. |
| 12,0 | The next one gets marked as extra work. | The next one gets / marked as extra work. |
| 14,2 | So you can bill it. | So you can bill it. |
| 15,4 | It’s called Pintrail. | It’s called Pintrail. |
| 16,4 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-04.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[firm] Web designers, stop working for free. Round one was in the price. Round two was in the price. Round three? [deadpan] Nobody was counting. [upbeat] So count the rounds. Set how many are included. The next one gets marked as extra work. So you can bill it. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-c.mp3`. Lur og tørr i starten, åpner seg ved vendepunktet (98 BPM). Brukes når videoen handler om penger og avtaler. Skiftet i musikken er lagt til 8,0 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Pop | 0,00 · 0,55 · 1,00 · 2,94 · 4,73 · 6,60 · 7,44 · 10,87 · 13,01 | Fra demovideoen |
| Whoosh | 8,75 | Fra demovideoen |
| Kassaapparat | 14,50 | Ny, ElevenLabs |
| Lys tone på logoen | 15,35 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 2,94 · 8,87 · 11,91 · 15,25. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Smerten er penger, og løsningen er én innstilling i prosjektet. Det er lett å prøve på neste kunde.

Tekst til innlegget:

```
How many revision rounds are in your price?

Set the number before you start. When round three begins, it's marked as extra work, so you can bill it.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #freelancetips
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Lagringer.** Dette er et råd man vil huske til neste tilbud. Lagringer viser at budskapet er nyttig, ikke bare gjenkjennelig.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 04            # hele videoen
node marketing/shorts/felles/motor.mjs 04 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
