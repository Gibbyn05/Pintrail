// Bygger gjennomgangssiden for bilder og PDF (public/review.js) og kopierer PDF-leseren (pdf.js)
// til public/pdfjs/. Kjøres av «npm run build» og «npm run dev».
import { build } from "esbuild";
import { copyFileSync, mkdirSync } from "node:fs";

await build({
  entryPoints: ["embed/review.ts"],
  bundle: true,
  minify: true,
  format: "iife",
  target: "es2019",
  external: ["/pdfjs/*"],
  outfile: "public/review.js",
});

mkdirSync("public/pdfjs", { recursive: true });
for (const f of ["pdf.min.mjs", "pdf.worker.min.mjs"]) copyFileSync(`node_modules/pdfjs-dist/legacy/build/${f}`, `public/pdfjs/${f}`);
