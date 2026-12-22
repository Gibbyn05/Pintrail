# Pintrail kortvideoer: innholdsplan for 4 uker

20 videoer, mandag til fredag, samme fil til TikTok, Instagram Reels, YouTube Shorts og LinkedIn (80 publiseringer).
**Målgruppe:** webdesignere i USA. Alt i videoene er på amerikansk engelsk, også skrivemåten («color», ikke «colour»). Det lages ingen norske versjoner.
**Skrift:** Bricolage Grotesque i alle videoer.

Rekkefølgen går fra gjenkjennelse (uke 1) til metode (uke 2), funksjon (uke 3) og ren produktdemo (uke 4).

**Status:** alle 20 er laget. Hver video ligger i `video-NN/out/`, med omslag, `.srt` og `pakke.md` (trinn 1–8). 13, 14 og 18 må vente med publisering (se nederst).
**Opptak:** video 1 er klippet fra `marketing/demo-video/demo-en.webm`. Resten bruker nye skjermbilder fra demokontoen på pintrail.io (`felles/opptak.mjs`), og testprosjektet er slettet igjen.

| # | Uke | Hook | Kjernebudskap | Klar til publisering |
|---|---|---|---|---|
| 1 | 1 | POV: Your client sends feedback like this | Tilbakemeldinger fra alle kanter blir til én lenke | Ja |
| 2 | 1 | This is why I stopped accepting website feedback over email | E-post sier ikke hvor på siden. En kommentar på siden gjør det | Ja |
| 3 | 1 | POV: "Can you make it pop?" | Vagt blir konkret når kunden må klikke på det de mener | Ja |
| 4 | 1 | Web designers, stop working for free | Runde 3 blir gratis når ingen teller | Ja |
| 5 | 1 | Your client approved the website. Now they want changes. | Få godkjenningen skriftlig, med navn og tidspunkt | Ja |
| 6 | 2 | How I handle clients who ask for unlimited revisions | Avtal antall runder, og la kunden se hvilken runde dere er i | Ja |
| 7 | 2 | POV: "Just one more tiny thing" (for the fifth time) | Små ønsker blir synlige når de hører til en runde | Ja |
| 8 | 2 | Website feedback by screenshot is broken | Skjermbilde, side og skjermstørrelse lagres automatisk med kommentaren | Ja |
| 9 | 2 | One link. No login. All client feedback. | Hele kundeopplevelsen på 15 sekunder | Ja |
| 10 | 2 | You agreed on 2 revision rounds. This is round 5. | Runder utover avtalen merkes som ekstraarbeid | Ja |
| 11 | 3 | Your client doesn't want another account | Kunden åpner lenken og kommenterer. Ingen konto, ingen app | Ja |
| 12 | 3 | The client wants round 3. Here's what I do. | Start runden, og den merkes «Extra work» | Ja |
| 13 | 3 | "I never approved that." | Navn, tidspunkt og runde, samlet i en PDF-kvittering | Etter utlegging av engelsk PDF |
| 14 | 3 | 15 comments. One email. | Varsler samles, så innboksen er i fred | Etter oversetting av e-postene til selger |
| 15 | 3 | If you don't log extra work, you can't bill it | Rundene er grunnlaget når du skal fakturere | Ja |
| 16 | 4 | I built a tool for the most annoying part of web design | Kort demo fra lenke til rettet kommentar | Ja |
| 17 | 4 | Watch a client leave feedback in 10 seconds | Ett uklippet opptak av én kommentar | Ja |
| 18 | 4 | From "looks good" to approved in writing | Godkjenning, så PDF-kvittering | Etter utlegging av engelsk PDF |
| 19 | 4 | I built a client portal. Here's all of it in 20 seconds. | Prosjekt, lenke, kommentar, rettet, godkjent | Ja |
| 20 | 4 | POV: Your client sends feedback like this (the good version) | Speilbilde av video 1: rolig, ryddig, ferdig | Ja |

Hookene i jeg-form (2, 6, 12, 16 og 19) bygger på at du har bekreftet at de er sanne for deg.

## Regler for påstander

- Si «free on one project», ikke «free trial». Pintrail har en gratisplan med ett aktivt prosjekt, ikke en prøveperiode.
- Si «marked as extra work, so you can bill it». Pintrail merker runden, men setter ikke pris på den og sender ikke faktura.
- Ikke koble PDF-kvitteringen til «free». Prissiden lister den under Solo.
- Ikke si at det virker på alle nettsider. Sider bak innlogging er ikke støttet, ifølge FAQ-en.
- Kundemeldinger i videoene er fiktive. Bruk aldri ekte kundenavn, sitater eller tall vi ikke har.

## Må på plass før publisering

- **Video 13 og 18:** PDF-kvitteringen er nå skrevet på engelsk for engelske prosjekter (`lib/approvalReceipt.ts`), men endringen er ikke lagt ut på pintrail.io ennå.
- **Video 14:** e-postene til deg som selger («Kate added 15 comments») sendes bare på norsk (`emails/templates.tsx` og `app/api/cron/notify/route.ts`). De må finnes på engelsk først.

## Lage en video på nytt

`node marketing/shorts/felles/motor.mjs 07` lager video 7. `--audio` lager bare lyden, `--stills auto` lager stillbilder. Teksten, scenene og tidene ligger i `video-07/video.mjs`. Video 1 har sin egen `render.mjs`.
