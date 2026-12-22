# Video 8: «Website feedback by screenshot is broken»

Ferdig fil: `out/pintrail-short-08-screenshot-feedback-is-broken.mp4` (1080 × 1920, 30 b/s, 18,2 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** En kort, bastant påstand om noe alle gjør. Folk vil forsvare eller støtte den.
- **Første bilde:** Et uskarpt skjermbilde med rød sirkel. Det ser ut som noe seeren har i innboksen akkurat nå.
- **Uten lyd:** Bildet viser problemet, de blå rammene viser hva som blir lagret.
- **Konkret bevis:** Tre ting nevnes, og alle tre ligger synlig i samme kommentar.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–4,4 | Uskarpt skjermbilde «IMG_4032.png» med en rød sirkel rundt en knapp | Website feedback by screenshot is broken · One red circle. | svart |
| 4,4–6,7 | To kort: «Which page?» og «Which screen?», begge «Not in the image» | No page. · No screen size. | svart |
| 6,7–8,5 | Kundens side: klikk på siden, skriver «Make this button bigger», «Save comment» | Let them click on the page instead. | blå |
| 8,5–13,3 | Kommentaren i listen: skjermbildet, siden (`/demo/bakery`) og skjermen (`Mobile 560 px`) rammes inn etter tur | The screenshot, · the page, · and the screen size · get saved with the comment. · Automatically. | blå |
| 13,3–18,2 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 6,7 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | Website feedback by screenshot is broken | Website feedback / by screenshot / is broken |
| 3,3 | One red circle. | One red circle. |
| 4,4 | No page. | No page. |
| 5,3 | No screen size. | No screen size. |
| 6,9 | Let them click on the page instead. | Let them click / on the page instead. |
| 8,5 | The screenshot, | The screenshot, |
| 9,4 | the page, | the page, |
| 10,0 | and the screen size | and the screen size |
| 11,0 | get saved with the comment. | get saved with / the comment. |
| 12,4 | Automatically. | Automatically. |
| 13,4 | It’s called Pintrail. | It’s called Pintrail. |
| 14,5 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-08.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[firm] Website feedback by screenshot is broken. [deadpan] One red circle. No page. No screen size. [upbeat] Let them click on the page instead. The screenshot, the page, and the screen size get saved with the comment. Automatically. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-a.mp3`. Tørr og litt anspent til vendepunktet, så varm lo-fi house (112 BPM). Samme spor som video 1. Skiftet i musikken er lagt til 6,7 s.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Pop | 0,00 · 4,37 · 5,33 · 8,66 · 9,47 · 10,18 | Fra demovideoen |
| Whoosh | 6,59 · 8,37 | Fra demovideoen |
| Museklikk | 7,36 · 8,31 | Fra demovideoen |
| Tastatur | 7,51 | Fra demovideoen |
| Lys tone på logoen | 13,38 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 4,37 · 6,71 · 8,49 · 13,28. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Seeren får det han mangler i dag, uten at kunden må gjøre mer enn å klikke.

Tekst til innlegget:

```
Screenshots with a red circle: still the standard in 2026?

When clients click on the page, the screenshot, the page and the screen size are saved with the comment.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Andel som ser hele videoen.** Beviset kommer sent (rundt 8 s). Faller kurven før det, må listen vises tidligere.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 08            # hele videoen
node marketing/shorts/felles/motor.mjs 08 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
