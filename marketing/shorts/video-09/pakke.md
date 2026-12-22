# Video 9: «One link. No login. All your client feedback.»

Ferdig fil: `out/pintrail-short-09-one-link-no-login.mp4` (1080 × 1920, 30 b/s, 16,7 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** Tre korte påstander uten fyllord. Hele produktet er forklart før to sekunder.
- **Rolig start:** Blått i første bilde skiller den fra de svarte problemvideoene i uken.
- **Uten lyd:** Lenke, klikk, skriv, ferdig. Hvert steg er ett bilde.
- **Løftet holdes:** «Here’s how it works» følges av nettopp det, uten omvei.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
| 0,0–6,1 | Lenken `pintrail.io/k/sunrise`, langsom zoom, pekeren klikker | One link. No login. All your client feedback. · Here’s how it works. · Your client opens the link. | blå |
| 6,1–9,0 | Kundens side: klikk på siden, skriver «Can we say “Baked fresh every morning” instead?», «Save comment» | Clicks on the page. · Types the change. · Done. | blå |
| 9,0–11,7 | Din side: kommentaren er åpen, klikk på «Mark as fixed», nålen blir grå | You fix it, and mark it fixed. · That’s it. | blå |
| 11,7–16,7 | Logo, `pintrail.io` og «No credit card needed» | It’s called Pintrail. · Try it free on one project. | blå |

Svart er problemet, Pintrail-blå er løsningen. Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,3 | One link. No login. All your client feedback. | One link. No login. / All your client / feedback. |
| 3,4 | Here’s how it works. | Here’s how it works. |
| 4,7 | Your client opens the link. | Your client / opens the link. |
| 6,2 | Clicks on the page. | Clicks on the page. |
| 7,3 | Types the change. | Types the change. |
| 8,4 | Done. | Done. |
| 9,1 | You fix it, and mark it fixed. | You fix it, / and mark it fixed. |
| 11,0 | That’s it. | That’s it. |
| 11,8 | It’s called Pintrail. | It’s called Pintrail. |
| 12,9 | Try it free on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, `sfJopaWaOtauCD3HKX6Q`. Samme i alle 20 videoene.
- **Modell og innstillinger:** `eleven_v4`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (`felles/audio/vo-09.mp3`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

```
[upbeat] One link. No login. All your client feedback. Here's how it works. Your client opens the link. Clicks on the page. Types the change. Done. You fix it, and mark it fixed. [casual] That's it. It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk:** `felles/audio/musikk-b.mp3`. Varm og lett fra første slag (116 BPM). Brukes når videoen er ren demo.

| Effekt | Tider (s) | Kilde |
|---|---|---|
| Museklikk | 5,48 · 6,68 · 8,36 · 10,33 | Fra demovideoen |
| Whoosh | 6,01 · 8,85 | Fra demovideoen |
| Tastatur | 7,02 | Fra demovideoen |
| Lys tone på logoen | 11,78 | Fra demovideoen |

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 6,13 · 8,97 · 11,68. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (`#FFE9A8`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i `video-01/pakke.md`).

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed».
- **Hvorfor den virker:** Seeren har sett alt kunden må gjøre. Da er «prøv på ett prosjekt» neste naturlige steg.

Tekst til innlegget:

```
This is everything your client has to do.

Open the link. Click on the page. Type the change.
Free on one project: pintrail.io

#webdesign #webdesigner #freelancedesigner #clientfeedback
```

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Klikk på profilen.** Dette er den første rene demoen. Den skal gjøre seere til besøkende.

## Lag den på nytt

```
node marketing/shorts/felles/motor.mjs 09            # hele videoen
node marketing/shorts/felles/motor.mjs 09 --audio    # bare lyden
```

Tekst, scener og tider ligger i `video.mjs`.
