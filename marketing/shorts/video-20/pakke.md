# Video 20: «POV: Your client sends feedback like this (the good version)»

Ferdig fil: `out/pintrail-short-20-pov-the-good-version.mp4` (1080 × 1920, 30 b/s, 16,1 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** Samme setning som i video 1, men bildet er rolig. De som så video 1, får en avslutning.
- **Tilfredsstillelse:** «Done» tre ganger, med et klikk hver gang.
- **Uten lyd:** Tre kommentarer blir til «0 active, 3 fixed».
- **Kan settes sammen med video 1** som før og etter.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–4,7 | Nettsiden med tre nåler og tre ryddige kommentarer. Kamera går inn på listen | POV: Your client sends feedback like this. · One link. One list. | blå |
| 4,7–6,1 | Din side: kommentaren er åpen, klikk på «Mark as fixed», nålen blir grå | Change the headline. Done. | blå |
| 6,1–7,5 | Din side: kommentaren er åpen, klikk på «Mark as fixed», nålen blir grå | Swap this photo. Done. | blå |
| 7,5–9,9 | Din side: kommentaren er åpen, klikk på «Mark as fixed», nålen blir grå | Make this button bigger. Done. | blå |
| 9,9–11,2 | Listen er tom: «0 active, 3 fixed» | That’s all of it. | blå |
| 11,2–16,1 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | POV: Your client sends feedback like this. | POV: Your client sends / feedback like this. |
| 3,1 | One link. One list. | One link. One list. |
| 4,8 | Change the headline. Done. | Change the headline. Done. |
| 6,2 | Swap this photo. Done. | Swap this photo. Done. |
| 7,6 | Make this button bigger. Done. | Make this button / bigger. Done. |
| 10,0 | That’s all of it. | That’s all of it. |
| 11,3 | It’s called Pintrail. | It’s called Pintrail. |
| 12,3 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-20.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[relaxed] POV: your client sends feedback like this. One link. One list. Change the headline. Done. Swap this photo. Done. Make this button bigger. Done. [satisfied sigh] That's all of it. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-b.mp3`. Varm og lett fra første slag (116 BPM). Brukes når videoen er ren demo.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Pop | 3,91 · 10,29 | Fra demovideoen |
| Whoosh | 4,59 | Fra demovideoen |
| Museklikk | 5,69 · 7,11 · 8,71 | Fra demovideoen |
| Lys tone på logoen | 11,28 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 4,71 · 6,05 · 7,48 · 9,89 · 11,18. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Hele serien ender med følelsen produktet selger: ferdig liste.

Tekst til innlegget:

```
Clients who send feedback like this: do they exist?

One link. One list. Done.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Registreringer via lenken i profilen.** Siste video i planen. Sammenlign antall registreringer i uke 4 med uke 1.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 20            # hele videoen
node marketing/shorts/felles/motor.mjs 20 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
