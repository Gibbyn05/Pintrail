# Video 12: «The client wants round three. Here’s what I do.»

Ferdig fil: `out/pintrail-short-12-client-wants-round-three.mp4` (1080 × 1920, 30 b/s, 16,4 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** En konkret situasjon og et løfte om å vise fremgangsmåten.
- **Overraskelsen:** Svaret til kunden er «Sure!», ikke et nei.
- **Uten lyd:** Meldingen, knappen og merket «Extra work» er hele historien.
- **Ekte skjerm:** Teksten i spørsmålet er ordrett den appen viser.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–2,5 | Kunden: «Can we do one more round?» Svar: «Sure!» | The client wants round three. · Here’s what I do. | svart |
| 2,5–3,8 | Prosjektet står på runde 2 av 2, klikk på «Start round 3» | I press one button. | blå |
| 3,8–6,7 | Spørsmålet appen stiller, med samme ordlyd: «Round 3 is beyond the 2 agreed rounds …». Klikk på OK | Pintrail tells me it’s past the two rounds we agreed on. | blå |
| 6,7–8,3 | Runde 3 er startet og har merket «Extra work» | And marks it as extra work. | blå |
| 8,3–12,5 | Listen for runde 3: hver kommentar har merket «Round 3 · extra» | Every new comment lands in that round. · So I know exactly what to bill for. | blå |
| 12,5–16,4 | Logo, `pintrail.io` og «No credit card needed» | Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 2,5 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | The client wants round three. | The client wants / round three. |
| 1,6 | Here’s what I do. | Here’s what I do. |
| 2,6 | I press one button. | I press one button. |
| 3,9 | Pintrail tells me it’s past the two rounds we agreed on. | Pintrail tells me / it’s past the two rounds / we agreed on. |
| 6,8 | And marks it as extra work. | And marks it / as extra work. |
| 8,4 | Every new comment lands in that round. | Every new comment / lands in that round. |
| 10,6 | So I know exactly what to bill for. | So I know exactly / what to bill for. |
| 12,7 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-12.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[matter-of-fact] The client wants round three. Here's what I do. I press one button. Pintrail tells me it's past the two rounds we agreed on. And marks it as extra work. Every new comment lands in that round. So I know exactly what to bill for. [casual] Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-c.mp3`. Lur og tørr i starten, åpner seg ved vendepunktet (98 BPM). Brukes når videoen handler om penger og avtaler. Skiftet i musikken er lagt til 2,5 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Meldingsping | 0,00 | Ny, ElevenLabs |
| Pop | 1,64 · 3,83 · 7,29 · 8,97 · 11,10 | Fra demovideoen |
| Whoosh | 2,35 · 6,62 | Fra demovideoen |
| Museklikk | 3,37 · 6,59 | Fra demovideoen |
| Kassaapparat | 7,34 | Ny, ElevenLabs |
| Lys tone på logoen | 12,59 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 2,47 · 3,83 · 6,74 · 8,27 · 12,49. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Seeren ser ett klikk løse en samtale de gruer seg til.

Tekst til innlegget:

```
What do you say when a client asks for round three?

I say sure, and press one button. The round is marked as extra work, so I know what to bill for.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #freelancetips
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Lagringer.** Dette er en oppskrift. Lagringer er det nærmeste målet på at den blir brukt.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 12            # hele videoen
node marketing/shorts/felles/motor.mjs 12 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
