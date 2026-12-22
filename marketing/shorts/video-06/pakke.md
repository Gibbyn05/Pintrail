# Video 6: «How I handle clients who ask for unlimited revisions»

Ferdig fil: `out/pintrail-short-06-unlimited-revisions.mp4` (1080 × 1920, 30 b/s, 20,7 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** «How I handle …» lover en konkret metode, ikke en mening.
- **Målgruppen velger seg selv:** «Unlimited revisions» er et uttrykk bare byråer og frilansere bryr seg om.
- **Uten lyd:** Spørsmålet og svaret står som meldinger.
- **Tre steg:** avtal et tall, legg det inn, la rundene telle. Lett å gjenta for andre.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–7,1 | Samtale: «Can we get unlimited revisions?» Svar: «Let’s agree on a number first», «Two rounds?» | How I handle clients who ask for unlimited revisions · Agree on a number before you start. · Say, two rounds. | svart |
| 7,1–8,9 | Nytt prosjekt: «Agreed revision rounds» står på 2 | Then put that number in the project. | blå |
| 8,9–10,8 | Kommentarlisten: hver kommentar har merket «Round 1» | Every comment lands in a round. | blå |
| 10,8–15,6 | Prosjektet: «Start round 3», og runden får merket «Extra work» | And when round three starts, it says “extra work.” · No argument. Just a number. | blå |
| 15,6–20,7 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 7,1 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | How I handle clients who ask for unlimited revisions | How I handle clients / who ask for / unlimited revisions |
| 3,6 | Agree on a number before you start. | Agree on a number / before you start. |
| 5,7 | Say, two rounds. | Say, two rounds. |
| 7,3 | Then put that number in the project. | Then put that number / in the project. |
| 9,0 | Every comment lands in a round. | Every comment / lands in a round. |
| 10,9 | And when round three starts, it says “extra work.” | And when round three / starts, it says / “extra work.” |
| 14,0 | No argument. Just a number. | No argument. / Just a number. |
| 15,8 | It’s called Pintrail. | It’s called Pintrail. |
| 17,0 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-06.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[matter-of-fact] How I handle clients who ask for unlimited revisions. Agree on a number before you start. Say, two rounds. Then put that number in the project. Every comment lands in a round. And when round three starts, it says extra work. [casual] No argument. Just a number. It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-c.mp3`. Lur og tørr i starten, åpner seg ved vendepunktet (98 BPM). Brukes når videoen handler om penger og avtaler. Skiftet i musikken er lagt til 7,1 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Meldingsping | 0,00 | Ny, ElevenLabs |
| Pop | 3,62 · 5,71 · 8,29 · 9,26 · 10,01 · 12,47 | Fra demovideoen |
| Whoosh | 7,02 | Fra demovideoen |
| Museklikk | 11,99 | Fra demovideoen |
| Lys tone på logoen | 15,73 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 7,14 · 8,91 · 10,81 · 15,63. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Metoden virker også uten Pintrail. Det gjør rådet troverdig, og verktøyet blir den enkle måten å følge det på.

Tekst til innlegget:

```
How many rounds do you include?

1. Agree on a number before you start.
2. Put it in the project.
3. Round three says “extra work” by itself.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #freelancetips
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Lagringer.** Uke 2 lærer bort en metode. Det folk lagrer, har de tenkt å bruke.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 06            # hele videoen
node marketing/shorts/felles/motor.mjs 06 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
