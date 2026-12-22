# Video 2: «This is why I stopped accepting website feedback over email»

Ferdig fil: `out/pintrail-short-02-stopped-email-feedback.mp4` (1080 × 1920, 30 b/s, 20,0 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** Et klart standpunkt i jeg-form. Webdesignere vil vite om de er enige, og må se videre for å få grunnen.
- **Bevis med en gang:** E-posten i første bilde er så vag at seeren kjenner den igjen før stemmen er ferdig.
- **Uten lyd:** Spørsmålstegnene på to knapper forklarer problemet uten ord.
- **Andre krok:** «Which button? On which page?» er spørsmål seeren selv har stilt.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–4,9 | E-post fra kunden: «The button looks off. Can you fix it today?» | This is why I stopped accepting website feedback over email · The button looks off. | svart |
| 4,9–5,7 | Nettsiden med spørsmålstegn på to ulike knapper | Which button? | svart |
| 5,7–6,8 | Fire sider kommer på rad: Home, Menu, Order a cake, Contact, alle med «?» | On which page? | svart |
| 6,8–9,1 | Tilbake til e-posten, like vag som før | An email can’t show me. | svart |
| 9,1–11,0 | Lenken `pintrail.io/k/sunrise`, langsom zoom, pekeren klikker | So now, my clients get a link. | blå |
| 11,0–13,3 | Kundens side: klikk på siden, skriver «Make this button bigger», «Save comment» | They click the thing they mean, · and type. · And I see the comment right on the page. | blå |
| 13,3–15,1 | Din side: kommentaren sitter på knappen | And I see the comment right on the page. | blå |
| 15,1–20,0 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 9,1 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | This is why I stopped accepting website feedback over email | This is why I stopped / accepting website / feedback over email |
| 3,8 | The button looks off. | The button / looks off. |
| 5,0 | Which button? | Which button? |
| 5,7 | On which page? | On which page? |
| 7,3 | An email can’t show me. | An email can’t / show me. |
| 9,2 | So now, my clients get a link. | So now, my clients / get a link. |
| 11,1 | They click the thing they mean, | They click the thing / they mean, |
| 12,4 | and type. | and type. |
| 13,1 | And I see the comment right on the page. | And I see the comment / right on the page. |
| 15,3 | It’s called Pintrail. | It’s called Pintrail. |
| 16,3 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-02.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[matter-of-fact] This is why I stopped accepting website feedback over email. [deadpan] The button looks off. Which button? On which page? [sighs] An email can't show me. [upbeat] So now, my clients get a link. They click the thing they mean, and type. And I see the comment right on the page. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-a.mp3`. Tørr og litt anspent til vendepunktet, så varm lo-fi house (112 BPM). Samme spor som video 1. Skiftet i musikken er lagt til 8,4 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Meldingsping | 0,00 · 6,82 | Ny, ElevenLabs |
| Whoosh | 4,78 · 10,93 · 13,13 | Fra demovideoen |
| Pop | 5,10 · 5,35 · 5,67 · 5,80 · 5,93 · 6,06 · 9,15 | Fra demovideoen |
| Museklikk | 10,85 · 11,70 · 12,94 | Fra demovideoen |
| Tastatur | 12,05 | Fra demovideoen |
| Lys tone på logoen | 15,20 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 4,90 · 5,67 · 6,82 · 9,05 · 11,04 · 13,25 · 15,10. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Seeren har akkurat sett at problemet er e-posten, ikke kunden. Å bytte kanal på ett prosjekt er en liten beslutning.

Tekst til innlegget:

```
What's the vaguest email a client has ever sent you?

I stopped asking for website feedback over email. Now my clients click on the thing they mean.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Andel som ser hele videoen.** Uke 1 handler om å bevise at hooken holder. Sammenlign med video 1, ikke med et bransjetall.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 02            # hele videoen
node marketing/shorts/felles/motor.mjs 02 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
