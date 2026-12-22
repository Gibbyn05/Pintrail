// Skriver pakke.md (trinn 1–8) for én video. Tidene hentes fra den samme tidslinjen som bildet og lyden.
const k = (n, d = 1) => n.toFixed(d).replace(".", ",");
const EFFEKT = { ping: "Meldingsping", buzz: "Vibrering mot bord", kasse: "Kassaapparat", stempel: "Stempel", printer: "Kvitteringsskriver", click: "Museklikk", pop: "Pop", whoosh: "Whoosh", typing: "Tastatur", success: "Lys tone på logoen" };
const NYE = { ping: 1, buzz: 1, kasse: 1, stempel: 1, printer: 1 };
const PROMPT = {
  a: "Tørr og litt anspent til vendepunktet, så varm lo-fi house (112 BPM). Samme spor som video 1.",
  b: "Varm og lett fra første slag (116 BPM). Brukes når videoen er ren demo.",
  c: "Lur og tørr i starten, åpner seg ved vendepunktet (98 BPM). Brukes når videoen handler om penger og avtaler.",
};
export function pakke(T, MUSIKK) {
  const { V, scenes, captions, LENGTH, name, sfx, bg, vendepunkt } = T;
  const under = (a, b) => captions.filter((c, i) => (i ? c.words[0].t : 0) < b - 0.05 && (captions[i + 1]?.words[0].t ?? LENGTH) > a + 0.05 && (i ? c.words[0].t : 0) >= a - 0.25).map((c) => c.words.map((w) => w.text).join(" ")).join(" · ") || "(samme)";
  const grupper = {}; for (const [n, t] of sfx) (grupper[n] ??= []).push(k(t, 2));
  return `# Video ${+T.nr}: «${V.tittel}»

Ferdig fil: \`out/${name}.mp4\` (1080 × 1920, 30 b/s, ${k(LENGTH)} s). Omslag og \`.srt\` ligger i samme mappe.
${V.merk ? `\n> **Før publisering:** ${V.merk}\n` : ""}
## 1. Hook-analyse

${V.hook.map((h) => `- ${h}`).join("\n")}

## 2. Storyboard

| Tid | Bilde | Tekst på skjermen | Bakgrunn |
|---|---|---|---|
${scenes.map((s) => { const a = Math.max(0, s.from), b = Math.min(LENGTH, s.to); return `| ${k(a)}–${k(b)} | ${s.bilde} | ${under(a, b)} | ${s.bla ? "blå" : "svart"} |`; }).join("\n")}

Svart er problemet, Pintrail-blå er løsningen.${vendepunkt ? ` Den blå flaten åpner seg som en sirkel ved ${k(vendepunkt)} s.` : ""} Appbildene er ekte skjermbilder fra pintrail.io med demokontoen.

## 3. Manus

| Tid | Voiceover | Undertekst |
|---|---|---|
${captions.map((c, i) => `| ${k(c.words[0].t)} | ${V.tale?.[i] ?? c.words.map((w) => w.text).join(" ")} | ${c.words.map((w) => w.text + (w.br ? " /" : "")).join(" ")} |`).join("\n")}

## 4. Voiceover (ElevenLabs)

- **Stemme:** Arthur, \`sfJopaWaOtauCD3HKX6Q\`. Samme i alle 20 videoene.
- **Modell og innstillinger:** \`eleven_v4\`, standardverdiene. Tonen styres med merkene i klammer.
- **Tempo:** ett sammenhengende opptak (\`felles/audio/vo-${T.nr}.mp3\`). Pausene er strammet inn i miksen, stemmen er ikke satt opp i fart.

Nøyaktig tekst sendt til API-et:

\`\`\`
${V.vo}
\`\`\`

## 5. Lyddesign

**Musikk:** \`felles/audio/${MUSIKK[V.musikk][0]}\`. ${PROMPT[V.musikk]}${vendepunkt && MUSIKK[V.musikk][1] ? ` Skiftet i musikken er lagt til ${k(Math.min(vendepunkt, MUSIKK[V.musikk][1]))} s.` : ""}

| Effekt | Tider (s) | Kilde |
|---|---|---|
${Object.entries(grupper).map(([n, t]) => `| ${EFFEKT[n]} | ${t.join(" · ")} | ${NYE[n] ? "Ny, ElevenLabs" : "Fra demovideoen"} |`).join("\n")}

**Miks:** stemmen er komprimert og ligger øverst. Musikk og effekter dempes automatisk når stemmen snakker. Mål: −14 LUFS, topp under −1 dBFS.

## 6. Klippeinstruks

- **Klippepunkter:** ${scenes.slice(1).map((s) => k(s.from, 2)).join(" · ")}. Alle ligger på et ord.
- **Skrift:** Bricolage Grotesque 800, maks tre linjer i hooken og ellers to. Ordet som sies får gul bakgrunn (\`#FFE9A8\`).
- **Plassering:** undertekst y 282–522, bilde y 600–1500. Hook, undertekst, logo og adresse ligger innenfor den strengeste topp- og bunngrensen (se tabellen i \`video-01/pakke.md\`).

## 7. Konvertering

- **Oppfordring:** ${V.cta ?? "«Try it free on one project», `pintrail.io`, «No credit card needed»."}
- **Hvorfor den virker:** ${V.hvorfor}

Tekst til innlegget:

\`\`\`
${V.post}

#webdesign #webdesigner #freelancedesigner ${V.tag ?? "#clientfeedback"}
\`\`\`

Slå på plattformens merking for KI-generert innhold der den finnes, siden stemmen er syntetisk.

## 8. Suksessmål

**${V.kpi[0]}** ${V.kpi[1]}

## Lag den på nytt

\`\`\`
node marketing/shorts/felles/motor.mjs ${T.nr}            # hele videoen
node marketing/shorts/felles/motor.mjs ${T.nr} --audio    # bare lyden
\`\`\`

Tekst, scener og tider ligger i \`video.mjs\`.
`;
}
