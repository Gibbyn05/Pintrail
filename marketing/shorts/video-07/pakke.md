# Video 7: «POV: “Just one more tiny thing” (for the fifth time)»

Ferdig fil: `out/pintrail-short-07-one-more-tiny-thing.mp4` (1080 × 1920, 30 b/s, 19,9 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** Setningen er en fast frase hos kunder, og «for the fifth time» er vitsen.
- **Rytme:** Fem pling på drøyt to sekunder, i samme takt som irritasjonen.
- **Uten lyd:** De fem meldingene kan leses, og de samme fem dukker opp i listen etterpå.
- **Poenget i én linje:** «Each one is tiny. All five are not.»

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–8,7 | Fem meldinger hoper seg opp, alle «one tiny thing». Så suges de inn i ett punkt | POV: “Just one more tiny thing.” · For the fifth time. · Each one is tiny. · All five are not. | svart |
| 8,7–12,2 | Listen med de samme fem ønskene, så merket «Round 2» | So put them in one place. · Every comment belongs to a round. | blå |
| 12,2–14,8 | Prosjektet: «5 comments in this round» | And now you can see the tiny things add up. | blå |
| 14,8–19,9 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 8,7 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | POV: “Just one more tiny thing.” | POV: “Just one more / tiny thing.” |
| 3,2 | For the fifth time. | For the fifth time. |
| 5,5 | Each one is tiny. | Each one is tiny. |
| 6,7 | All five are not. | All five are not. |
| 8,8 | So put them in one place. | So put them / in one place. |
| 10,3 | Every comment belongs to a round. | Every comment / belongs to a round. |
| 12,3 | And now you can see the tiny things add up. | And now you can see / the tiny things add up. |
| 15,0 | It’s called Pintrail. | It’s called Pintrail. |
| 16,1 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-07.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[deadpan] POV: just one more tiny thing. For the fifth time. [sighs] Each one is tiny. All five are not. [upbeat] So put them in one place. Every comment belongs to a round. And now you can see the tiny things add up. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-a.mp3`. Tørr og litt anspent til vendepunktet, så varm lo-fi house (112 BPM). Samme spor som video 1. Skiftet i musikken er lagt til 8,4 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Meldingsping | 0,00 · 0,55 · 1,05 · 1,50 · 3,19 | Ny, ElevenLabs |
| Whoosh | 8,31 · 8,59 | Fra demovideoen |
| Pop | 10,81 · 13,44 | Fra demovideoen |
| Lys tone på logoen | 14,93 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 8,71 · 12,24 · 14,83. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Seeren ser de samme fem meldingene bli til én liste med et tall på. Det er før og etter i samme bilde.

Tekst til innlegget:

```
What's the last “tiny thing” a client asked for?

Five tiny things are a round. Put them in one place and count them.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Kommentarer.** Hooken er en replikk folk vil svare på med sin egen. Kommentarene gir også nye hooks.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 07            # hele videoen
node marketing/shorts/felles/motor.mjs 07 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
