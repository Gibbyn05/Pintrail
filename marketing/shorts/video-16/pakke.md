# Video 16: «I built a tool for the most annoying part of web design»

Ferdig fil: `out/pintrail-short-16-most-annoying-part.mp4` (1080 × 1920, 30 b/s, 18,5 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** «I built …» er en byggers historie, og «the most annoying part» får seeren til å gjette.
- **Åpent spørsmål:** Svaret holdes tilbake i fire sekunder mens to forslag strykes ut.
- **Uten lyd:** Strekene over kode og design, så det gule kortet.
- **Personlig avsender:** Virker best fra din egen profil, særlig på LinkedIn.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–6,8 | «The code» og «The design» strykes ut, «The feedback» kommer i gult | I built a tool for the most annoying part of web design · Not the code. · Not the design. · The feedback. | svart |
| 6,8–8,1 | Nytt prosjekt: adressen til nettsiden skrives inn | You paste in the website. | blå |
| 8,1–9,5 | Lenken `pintrail.io/k/sunrise`, langsom zoom, pekeren klikker | Your client gets a link. | blå |
| 9,5–11,7 | Kundens side: klikk på siden, skriver «Swap this for a photo of our shop», «Save comment» | They click, and type what to change. | blå |
| 11,7–13,5 | Din side: kommentaren er åpen, klikk på «Mark as fixed», nålen blir grå | You fix it, and mark it fixed. | blå |
| 13,5–18,5 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 6,8 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | I built a tool for the most annoying part of web design | I built a tool for the / most annoying part / of web design |
| 3,3 | Not the code. | Not the code. |
| 4,4 | Not the design. | Not the design. |
| 5,5 | The feedback. | The feedback. |
| 7,0 | You paste in the website. | You paste in / the website. |
| 8,2 | Your client gets a link. | Your client / gets a link. |
| 9,6 | They click, and type what to change. | They click, and type / what to change. |
| 11,8 | You fix it, and mark it fixed. | You fix it, / and mark it fixed. |
| 13,6 | It’s called Pintrail. | It’s called Pintrail. |
| 14,8 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-16.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[casual] I built a tool for the most annoying part of web design. Not the code. Not the design. [deadpan] The feedback. [upbeat] You paste in the website. Your client gets a link. They click, and type what to change. You fix it, and mark it fixed. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-a.mp3`. Tørr og litt anspent til vendepunktet, så varm lo-fi house (112 BPM). Samme spor som video 1. Skiftet i musikken er lagt til 6,8 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Pop | 0,00 · 5,46 · 8,24 | Fra demovideoen |
| Museklikk | 3,75 · 4,79 · 9,35 · 9,90 · 11,50 · 12,90 | Fra demovideoen |
| Whoosh | 6,68 · 9,38 · 11,58 | Fra demovideoen |
| Tastatur | 7,25 · 10,09 | Fra demovideoen |
| Lys tone på logoen | 13,59 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 6,80 · 8,14 · 9,50 · 11,70 · 13,48. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Seeren har gjettet, fått svaret og sett hele løpet. Da er det naturlig å prøve.

Tekst til innlegget:

```
What's the most annoying part of web design for you?

For me it was the feedback. So I built Pintrail.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #buildinpublic
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Registreringer via lenken i profilen.** Uke 4 er ren demo. Bruk en egen UTM-lenke per plattform for å se hvor de kommer fra.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 16            # hele videoen
node marketing/shorts/felles/motor.mjs 16 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
