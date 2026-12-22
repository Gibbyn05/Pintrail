# Video 10: «You agreed on 2 revision rounds. This is round 5.»

Ferdig fil: `out/pintrail-short-10-this-is-round-five.mp4` (1080 × 1920, 30 b/s, 18,4 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** To tall som ikke går opp. Hjernen vil ha forklaringen.
- **Bevegelse:** Tallet teller fra 2 til 5 mens stemmen sier det.
- **Uten lyd:** «2» blir «5». Så fem kort med «Included» og «Extra».
- **Rytme:** Included, included, extra, extra, extra. Kassaapparatet kommer på den siste.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–6,3 | Et stort tall teller fra 2 til 5 | You agreed on 2 revision rounds. · This is round 5. · And nobody wrote it down. | svart |
| 6,3–7,9 | Prosjektet i Pintrail: «Revision round 5 of 2 agreed» | So let Pintrail keep count. | blå |
| 7,9–11,6 | Fem kort kommer i takt med stemmen: to «Included», tre «Extra» | Included. Included. · Extra. Extra. Extra. | blå |
| 11,6–14,3 | De tre ekstrarundene rammes inn | Now you both know what to talk about · when the bill comes. | blå |
| 14,3–18,4 | Logo, `pintrail.io` og «No credit card needed» | Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 6,3 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,3 | You agreed on 2 revision rounds. | You agreed on / 2 revision rounds. |
| 2,4 | This is round 5. | This is round 5. |
| 4,4 | And nobody wrote it down. | And nobody / wrote it down. |
| 6,4 | So let Pintrail keep count. | So let Pintrail / keep count. |
| 8,0 | Included. Included. | Included. Included. |
| 9,5 | Extra. Extra. Extra. | Extra. Extra. Extra. |
| 11,7 | Now you both know what to talk about | Now you both know / what to talk about |
| 13,2 | when the bill comes. | when the bill comes. |
| 14,5 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-10.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[deadpan] You agreed on two revision rounds. This is round five. [sighs] And nobody wrote it down. [upbeat] So let Pintrail keep count. Included. Included. Extra. Extra. Extra. Now you both know what to talk about when the bill comes. [casual] Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-c.mp3`. Lur og tørr i starten, åpner seg ved vendepunktet (98 BPM). Brukes når videoen handler om penger og avtaler. Skiftet i musikken er lagt til 6,3 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Pop | 3,11 · 7,98 · 8,68 · 9,45 · 10,09 · 12,75 | Fra demovideoen |
| Whoosh | 6,18 · 11,43 | Fra demovideoen |
| Kassaapparat | 10,69 | Ny, ElevenLabs |
| Lys tone på logoen | 14,42 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 6,30 · 7,93 · 11,55 · 14,32. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Den sier ikke at kunden må betale, bare at begge vet hva som er avtalt. Det er lett å stå inne for.

Tekst til innlegget:

```
What round are you on right now? Be honest.

Rounds past the number you agreed on are marked as extra.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #freelancetips
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Delinger.** Regnestykket er lett å sende videre til en medgründer eller et byrå.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 10            # hele videoen
node marketing/shorts/felles/motor.mjs 10 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
