# Video 17: «Watch a client leave feedback in 10 seconds»

Ferdig fil: `out/pintrail-short-17-feedback-in-ten-seconds.mp4` (1080 × 1920, 30 b/s, 17,2 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** En utfordring med tidsfrist. Seeren blir for å se om den holder.
- **Klokken** i hjørnet gir driv uten at det klippes.
- **Uten lyd:** Klokke, klikk, tekst, lagret.
- **Ærlig:** Opptaket er uklippet og i ekte hastighet. Det tok 6,1 sekunder, så ti er et trygt løfte. Klikk og skriving er utført av et skript på demokontoen, ikke av en ekte kunde.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–12,2 | Uklippet opptak i sanntid av kunden som legger inn én kommentar, med klokke i hjørnet | Watch a client leave feedback in 10 seconds · Go. · They click on the page. · They type what to change. · They hit save. · No login. No app. No email. | blå |
| 12,2–17,2 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,2 | Watch a client leave feedback in 10 seconds | Watch a client leave / feedback in 10 seconds |
| 2,9 | Go. | Go. |
| 3,8 | They click on the page. | They click / on the page. |
| 5,7 | They type what to change. | They type / what to change. |
| 7,7 | They hit save. | They hit save. |
| 9,6 | No login. No app. No email. | No login. No app. / No email. |
| 12,3 | It’s called Pintrail. | It’s called Pintrail. |
| 13,4 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-17.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[upbeat] Watch a client leave feedback in ten seconds. Go. [long pause] They click on the page. [long pause] They type what to change. [long pause] They hit save. [casual] No login. No app. No email. It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-b.mp3`. Varm og lett fra første slag (116 BPM). Brukes når videoen er ren demo.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Museklikk | 3,60 · 4,26 · 4,95 · 5,93 · 8,20 | Fra demovideoen |
| Tastatur | 6,19 | Fra demovideoen |
| Lys tone på logoen | 12,27 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 12,17. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Den viktigste innvendingen er «kundene mine kommer ikke til å bruke det». Seks sekunder er svaret.

Tekst til innlegget:

```
Think your client could do this?

No login, no app, no email. Just click and type.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Andel som ser hele videoen.** Klokken skal holde folk til slutt. Gjør den ikke det, er opptaket for langt.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 17            # hele videoen
node marketing/shorts/felles/motor.mjs 17 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
