# Video 14: «15 comments. One email.»

Ferdig fil: `out/pintrail-short-14-fifteen-comments-one-email.mp4` (1080 × 1920, 30 b/s, 17,1 s). Omslag og `.srt` ligger i samme mappe.

> **Før publisering:** E-postene til deg som selger sendes i dag bare på norsk. De må oversettes før denne kan publiseres, ellers viser videoen noe en amerikansk kunde ikke får. E-posten i videoen er tegnet, ikke et skjermbilde.

## 1. Hook-analyse

- **Hvorfor den stopper:** Fire ord og et misforhold: 15 mot 1.
- **Forventningsbrudd:** Seeren venter en lavine av varsler. I stedet blir det stille.
- **Uten lyd:** 15 blir til 1, «0 new» og én e-post forteller alt.
- **Lyden er poenget:** Bare ett meldingsping i hele videoen.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–2,4 | Et stort tall: «15 comments» teller ned til «1 email» | 15 comments. One email. | svart |
| 2,4–6,0 | Kundens side: kommentarene fyller siden og listen | Your client goes through the whole site, · and comments on everything. | svart |
| 6,0–7,7 | Ett kort: «Your inbox, 0 new» | Your inbox? Quiet. | svart |
| 7,7–9,5 | Ett kort: «Last comment, 10 min ago» | Ten minutes after the last comment, | blå |
| 9,5–10,9 | Én e-post: «Kate added 15 comments», med knapp | you get one email. · With a link to all of it. | blå |
| 10,9–12,1 | Hele listen ruller forbi | With a link to all of it. | blå |
| 12,1–17,1 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Den blå flaten åpner seg som en sirkel ved 7,7 s. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | 15 comments. One email. | 15 comments. / One email. |
| 2,5 | Your client goes through the whole site, | Your client goes / through the whole site, |
| 4,3 | and comments on everything. | and comments / on everything. |
| 6,1 | Your inbox? Quiet. | Your inbox? Quiet. |
| 7,9 | Ten minutes after the last comment, | Ten minutes after / the last comment, |
| 9,6 | you get one email. | you get one email. |
| 10,8 | With a link to all of it. | With a link / to all of it. |
| 12,3 | It’s called Pintrail. | It’s called Pintrail. |
| 13,3 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-14.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[matter-of-fact] Fifteen comments. One email. Your client goes through the whole site, and comments on everything. [deadpan] Your inbox? Quiet. [upbeat] Ten minutes after the last comment, you get one email. With a link to all of it. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-b.mp3`. Varm og lett fra første slag (116 BPM). Brukes når videoen er ren demo.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Pop | 1,86 · 2,96 · 3,46 · 4,25 · 4,80 · 7,80 | Fra demovideoen |
| Whoosh | 2,29 · 10,82 | Fra demovideoen |
| Meldingsping | 9,51 | Ny, ElevenLabs |
| Lys tone på logoen | 12,21 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 2,41 · 5,98 · 7,70 · 9,51 · 10,94 · 12,11. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Mange har slått av varsler fra slike verktøy. Videoen svarer på det før de spør.

Tekst til innlegget:

```
How many notifications did your last project send you?

Pintrail waits until your client is done, then sends one email.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Andel som ser hele videoen.** Poenget kommer i andre halvdel. Holder seeren til e-posten, virker oppbyggingen.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 14            # hele videoen
node marketing/shorts/felles/motor.mjs 14 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
