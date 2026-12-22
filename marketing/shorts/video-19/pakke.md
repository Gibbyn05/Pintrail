# Video 19: «I built a client portal. Here’s all of it in 20 seconds.»

Ferdig fil: `out/pintrail-short-19-client-portal-in-20-seconds.mp4` (1080 × 1920, 30 b/s, 19,0 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** Et stort ord («client portal») og en kort frist. Seeren får hele produktet uten å måtte lete.
- **Tempo:** Åtte ekte skjermer, omtrent to sekunder hver.
- **Uten lyd:** Undertekstene er en steg-for-steg-liste.
- **Passer på LinkedIn:** Byråeiere ser omfanget, ikke bare kommentarene.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–3,6 | Kundeportalen «Hi, Kate!» ruller forbi | I built a client portal. Here’s all of it in 20 seconds | blå |
| 3,6–5,6 | Nytt prosjekt: navn, så adressen til nettsiden | Make a project. · Paste in the website. | blå |
| 5,6–6,9 | Lenken `pintrail.io/k/sunrise`, langsom zoom, pekeren klikker | Send your client the link. | blå |
| 6,9–8,9 | Kundens side: klikk på siden, skriver «Can we say “Baked fresh every morning” instead?», «Save comment» | They click, and write what to change. | blå |
| 8,9–10,7 | Din side: kommentaren er åpen, klikk på «Mark as fixed», nålen blir grå | You fix it, and mark it fixed. | blå |
| 10,7–12,3 | Kundeportalen: filer, så meldinger | Files and messages live there too. | blå |
| 12,3–14,1 | Kunden krysser av og godkjenner, «Approved» kommer opp | Then they approve it, in writing. | blå |
| 14,1–19,0 | Logo, `pintrail.io` og «No credit card needed» | That’s Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | I built a client portal. Here’s all of it in 20 seconds | I built a client portal. / Here’s all of it / in 20 seconds |
| 3,7 | Make a project. | Make a project. |
| 4,5 | Paste in the website. | Paste in the website. |
| 5,7 | Send your client the link. | Send your client / the link. |
| 6,9 | They click, and write what to change. | They click, and write / what to change. |
| 8,9 | You fix it, and mark it fixed. | You fix it, / and mark it fixed. |
| 10,8 | Files and messages live there too. | Files and messages / live there too. |
| 12,4 | Then they approve it, in writing. | Then they approve it, / in writing. |
| 14,2 | That’s Pintrail. | That’s Pintrail. |
| 15,1 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-19.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[casual] I built a client portal. Here's all of it in twenty seconds. [upbeat] Make a project. Paste in the website. Send your client the link. They click, and write what to change. You fix it, and mark it fixed. Files and messages live there too. Then they approve it, in writing. [casual] That's Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-b.mp3`. Varm og lett fra første slag (116 BPM). Brukes når videoen er ren demo.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Whoosh | 3,49 · 6,76 · 8,78 · 10,54 | Fra demovideoen |
| Tastatur | 4,71 · 7,54 | Fra demovideoen |
| Pop | 5,65 | Fra demovideoen |
| Museklikk | 6,73 · 7,28 · 8,72 · 10,03 · 12,81 · 13,15 | Fra demovideoen |
| Stempel | 13,21 | Ny, ElevenLabs |
| Lys tone på logoen | 14,16 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 3,61 · 5,55 · 6,88 · 8,90 · 10,66 · 12,27 · 14,06. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Den som ser hele, har sett hele produktet. Da er det bare å prøve igjen.

Tekst til innlegget:

```
All of Pintrail in 20 seconds. What's missing?

Project, link, comments, files, messages, approval.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #buildinpublic
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Registreringer via lenken i profilen.** Dette er videoen med mest produkt. Den bør gi flest registreringer per visning.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 19            # hele videoen
node marketing/shorts/felles/motor.mjs 19 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
