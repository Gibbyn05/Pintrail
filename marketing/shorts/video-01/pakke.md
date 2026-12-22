# Video 1: «POV: Your client sends feedback like this»

Ferdig fil: `out/pintrail-short-01-pov-feedback.mp4` (1080 × 1920, 30 b/s, 19,0 s). Omslag og `.srt` ligger i samme mappe.

## 1. Hook-analyse

- **Hvorfor den stopper:** Hele hooken står i første bilde, sammen med to meldinger seeren kjenner igjen («Re: Re: Re: FINAL changes (v3)»). Ingen logo, ingen intro.
- **Mønsterbrudd:** Seerens egen varsellyd og vibrering kommer fra en video. Meldingene kommer stadig tettere, så bildet blir mer presset for hvert halve sekund.
- **Uten lyd:** Meldingene er selve vitsen og kan leses. Lyden forsterker, men bærer ikke poenget.
- **Andre krok (3,9 s):** «Which blue? Which page?» lyser opp nettopp den meldingen som er umulig å svare på.

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bevegelse og overgang |
|---|---|---|---|
| 0,0–3,9 | Svart flate, meldinger hoper seg opp | POV: Your client sends feedback like this | Nye meldinger inn øverst, resten skyves ned. 2 ved start, 8 ved 2,4 s |
| 3,9–4,8 | «can the blue be a bit more blue?» lyser, resten mørkner | Which blue? | Hardt lysskifte, kortet vokser 6 % |
| 4,8–5,7 | «not that page, the other one» lyser | Which page? | Samme grep |
| 5,7–6,4 | Alt er mørkt | No idea. | Stillstand, en pause før vendingen |
| 6,4–6,8 | Meldingene suges inn i ett punkt | (tom) | Blå flate åpner seg som en sirkel fra midten |
| 6,8–8,5 | Lenken `pintrail.io/k/sunrise` | So send them one link instead. | Langsom zoom, pekeren kommer inn, klikk på 8,4 |
| 8,5–9,4 | Demo, «Your client's side»: klikk på overskriften | They click on the page | Kortet spretter inn, kamera går inn på skjemaet |
| 9,4–11,1 | Demo: kommentaren skrives | and type what to change. | Opptaket går ca. 2,1 ganger fortere enn i virkeligheten |
| 11,1–12,1 | Demo: «Save comment» | No login. | Klikk på 11,5 |
| 12,1–12,9 | Demo: nål nr. 1 sitter på overskriften | And every comment | Kamera ut, «pop» når nålen lander |
| 12,9–13,3 | Demo, «Your side»: listen med to kommentarer | lands right where they clicked. | Hardt klipp, merkelappen skifter |
| 13,3–14,7 | Demo: «Mark as fixed», så «Fixed» | (samme) | Klikk på 14,0, nålen blir grå |
| 14,7–16,0 | Logo | It's called Pintrail. | Logo inn nedenfra |
| 16,0–19,0 | Logo, `pintrail.io`, «No credit card needed» | Try it free on one project. | Adressen spretter inn, så ro til slutt |

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
| 0,1 | POV: your client sends feedback like this. | POV: Your client sends / feedback like this |
| 3,2 | (sukk) | |
| 3,7 | Which blue? | Which blue? |
| 4,7 | Which page? | Which page? |
| 5,6 | No idea. | No idea. |
| 6,7 | So send them one link instead. | So send them one / link instead. |
| 8,6 | They click on the page, and type what to change. | They click on / the page · and type what / to change. |
| 11,0 | No login. | No login. |
| 12,1 | And every comment lands right where they clicked. | And every comment · lands right where / they clicked. |
| 15,0 | It's called Pintrail. | It's called Pintrail. |
| 16,1 | Try it free, on one project. | Try it free / on one project. |

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, uformell ung amerikansk mann. `sfJopaWaOtauCD3HKX6Q`. Brukes i alle 20 videoene.
- **Modell:** `eleven_v4`
- **Innstillinger:** standardverdiene, altså stability 0,5 og stemmens egen similarity. v4 har ikke noen «style»-innstilling. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak på 18,3 s, så tonen henger sammen. Pausene er klippet ned til 0,05–0,55 s. Stemmen er ikke satt opp i fart.
- **To opptak laget:** `audio/vo-take1.mp3` (brukt) og `audio/vo-take2.mp3` (reserve).

Nøyaktig tekst sendt til API-et:

```
[deadpan] POV: your client sends feedback like this. [sighs] Which blue? Which page? No idea. [upbeat] So send them one link instead. They click on the page, and type what to change. No login. And every comment lands right where they clicked. [casual] It's called Pintrail. Try it free, on one project.
```

## 5. Lyddesign

**Musikk** (`eleven_music_v2_5`, 24 s, instrumental): nesten bare hi-hat fram til lenken kommer, så varm lo-fi house. Skiftet i musikken er lagt på 6,7 s. Musikken dempes automatisk når stemmen snakker.

```
Instrumental background for a 24 second vertical product video. First 7 seconds: awkward, slightly tense comedic groove with muted plucked bass, ticking hi-hat and sparse dry percussion. At 7 seconds it opens up into a warm, confident, light lo-fi house groove with soft electric piano chords and a clean kick, optimistic and tidy. Steady 112 BPM, no big drops, no risers, no vocals. Leaves room for a voiceover.
```

| Tid | Effekt | Kilde |
|---|---|---|
| 0,00 og 0,40 | Vibrering mot bord | Ny, `eleven_text_to_sound_v3`: «Smartphone vibrating twice on a wooden desk, short aggressive buzz-buzz, close-mic, dry, no other sounds» |
| 0,00 · 0,95 · 1,40 · 1,80 · 2,12 · 2,40 | Meldingsping | Ny, `eleven_text_to_sound_v3`: «One single short smartphone text message notification ping, bright, clean, dry, close, no reverb tail, no other sounds» |
| 6,29 · 12,63 | Whoosh | Fra demovideoen |
| 6,77 · 12,09 | Pop: lenken, nålen | Fra demovideoen |
| 8,40 · 9,09 · 11,48 · 14,03 | Museklikk | Fra demovideoen |
| 9,36–11,10 | Tastatur | Fra demovideoen |
| 14,85 | Lys tone på logoen | Fra demovideoen |

Kassaapparat og kvitteringslyd er spart til videoene om godkjenning og ekstraarbeid. Her finnes det ingen kvittering å vise.
Stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når den snakker, og ligger i snitt 23 dB under stemmen (mot 16 dB i første versjon).
Miksen er målt til −14,0 LUFS med toppnivå −1,4 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** 3,88 · 4,81 · 5,69 · 6,41 · 8,52 · 9,36 · 11,10 · 12,09 · 12,93 · 13,33 · 14,75. Alle ligger på et ord eller et klikk.
- **Skrift:** Bricolage Grotesque overalt: undertekst, meldinger, lenke, merkelapper og sluttkort. Unntaket er skjermopptaket, som viser appen og demonettsiden slik de er.
- **Undertekst:** Bricolage Grotesque 800, 76–84 px, maks to linjer. Lys tekst, og ordet som sies får gul bakgrunn (`#FFE9A8`). Alltid på samme sted, y 292–512, over bildet i stedet for oppå det.
- **Farger:** svart er kaos, Pintrail-blå er løsningen. Den nederste tredjedelen er mørk eller blå, så appenes hvite tekst kan leses der.

**Trygge soner på 1080 × 1920.** Plattformene endrer dette ofte, og kildene er ikke enige. Tallene er fra tredjeparter, ikke fra plattformene selv.

| Plattform | Topp | Bunn | Høyre | Venstre | Kilde |
|---|---|---|---|---|---|
| TikTok | 108 | 320 | 120 | 60 | [AdaptlyPost](https://adaptlypost.com/en/blog/social-media-safe-zones-2026-complete-guide) |
| Reels | 269 | 672 | 65 | 65 | [Inro, gjengir Metas annonseguide](https://www.inro.social/tools/instagram-reels-safe-zone-checker) |
| Shorts | 288 | 672 | 192 | 48 | [Adwave](https://adwave.com/tools/safe-zones) |
| LinkedIn | – | – | – | – | Fant ingen tall. Følger den strengeste av de andre |

All undertekst, lenken, logoen og nettadressen ligger mellom y 288 og 1248, altså innenfor den strengeste topp- og bunngrensen.
To bevisste unntak: undertekst og kort går lenger ut til høyre enn 192 px, og nederste del av demokortet («Save comment») ligger under 1248. Ingenting der er nødvendig for å forstå videoen.

## 7. Konvertering

- **Oppfordring:** «Try it free on one project», `pintrail.io`, «No credit card needed». Den står i 3 sekunder.
- **Hvorfor den virker:** Seeren har nettopp sett sitt eget problem bli løst i ekte skjermbilder. Terskelen er lav, fordi neste steg er ett prosjekt og én lenke til én kunde.
- **Adressen er tekst i bildet,** fordi videoen skal virke likt på alle fire plattformer. Legg lenken i profilen, og i første kommentar på LinkedIn.

Tekst til innlegget:

```
What's the vaguest feedback a client has ever sent you?

Pintrail gives your client one link. They click on the page and type what to change. No login.
Free on one project: pintrail.io

#webdesign #freelancedesigner #webdesigner #clientfeedback
```

Spørsmålet er valgt for å få kommentarer. Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**Andel som ser hele videoen (watch-through rate).** Dette er første video ut, og jobben er å bevise at hooken holder. Klikk og registreringer hører til uke 3 og 4.

Les kurven slik:
- Fall før 3 s: hooken eller første bilde er for svakt.
- Fall ved 6–8 s: overgangen til løsningen føles som reklame.
- Fall først etter 15 s: videoen virker, sluttkortet kan kortes ned.

Bruk video 1 som målestokk for de neste fire, i stedet for et bransjetall vi ikke kan stå inne for.

## Lag den på nytt

```
node marketing/shorts/video-01/render.mjs            # hele videoen
node marketing/shorts/video-01/render.mjs --audio    # bare lyden
node marketing/shorts/video-01/render.mjs --stills 0,5,13 --safe
```

Alle tider ligger i `tidslinje.mjs`, og bilde, lyd og undertekst følger dem.
