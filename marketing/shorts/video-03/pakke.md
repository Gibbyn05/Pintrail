# Video 3: «POV: “Can you make it pop?”»

Ferdig fil: `out/pintrail-short-03-make-it-pop.mp4` (1080 × 1920, 30 b/s, 17,8 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** «Make it pop» er bransjens mest kjente vits. Webdesignere gjenkjenner den på et halvt sekund.
- **Opptrapping:** Overskriften, bildet, hele internett. Tre slag, så vending.
- **Uten lyd:** Samtalen og de røde rammene forteller hele vitsen.
- **Delbar:** Folk tagger en kollega. Derfor er vitsen ferdig før produktet kommer.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–3,8 | Melding fra kunden: «Can you make it pop?» Svar: «Make what pop?» | POV: “Can you make it pop?” · Make what pop? | svart |
| 3,8–6,9 | Nettsiden: spørsmålstegn på overskriften, så bildet, så hele siden | The headline? · The photo? · The whole internet? | svart |
| 6,9–8,2 | Lenken `pintrail.io/k/sunrise`, langsom zoom, pekeren klikker | Send a link instead. | blå |
| 8,2–11,6 | Kundens side: klikk på siden, skriver «Make this button bigger», «Save comment» | Now they have to click the thing they mean. · “Make this button bigger.” · That, I can fix. | blå |
| 11,6–12,9 | Din side: kommentaren er åpen, klikk på «Mark as fixed», nålen blir grå | That, I can fix. | blå |
| 12,9–17,8 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 6,9 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | POV: “Can you make it pop?” | POV: “Can you / make it pop?” |
| 2,8 | Make what pop? | Make what pop? |
| 3,9 | The headline? | The headline? |
| 4,8 | The photo? | The photo? |
| 5,6 | The whole internet? | The whole internet? |
| 7,0 | Send a link instead. | Send a link instead. |
| 8,2 | Now they have to click the thing they mean. | Now they have to click / the thing they mean. |
| 10,0 | “Make this button bigger.” | “Make this button / bigger.” |
| 11,5 | That, I can fix. | That, I can fix. |
| 13,0 | It’s called Pintrail. | It’s called Pintrail. |
| 14,1 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-03.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[deadpan] POV: can you make it pop? [sighs] Make what pop? The headline? The photo? The whole internet? [upbeat] Send a link instead. Now they have to click the thing they mean. Make this button bigger. That, I can fix. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-a.mp3`. Tørr og litt anspent til vendepunktet, så varm lo-fi house (112 BPM). Samme spor som video 1. Skiftet i musikken er lagt til 6,9 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Meldingsping | 0,00 | Ny, ElevenLabs |
| Pop | 2,84 · 4,00 · 4,84 · 5,68 · 6,96 | Fra demovideoen |
| Whoosh | 3,73 · 8,06 | Fra demovideoen |
| Museklikk | 8,00 · 9,20 · 11,38 · 12,12 | Fra demovideoen |
| Tastatur | 9,74 | Fra demovideoen |
| Lys tone på logoen | 13,03 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 3,84 · 6,86 · 8,18 · 11,60 · 12,93. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Vendingen viser det motsatte av «make it pop»: en setning som faktisk kan gjøres. Da gir ett gratis prosjekt mening.

Tekst til innlegget:

```
“Can you make it pop?” Reply with the worst one you've heard.

When clients have to click the thing they mean, “pop” turns into “make this button bigger.”
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Delinger.** Vitsen er noe man sender til en kollega. Få delinger betyr at vitsen kom for sent eller at produktet kom for tidlig.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 03            # hele videoen
node marketing/shorts/felles/motor.mjs 03 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
