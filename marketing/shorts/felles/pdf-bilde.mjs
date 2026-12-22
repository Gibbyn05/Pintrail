// Gjør første side av en PDF om til PNG med pdf.js i nettleseren. Bruk: node pdf-bilde.mjs inn.pdf ut.png [skala]
import { chromium } from "playwright";
import { readFileSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
const [inn, ut, skala = "3"] = process.argv.slice(2);
const root = new URL("../../../node_modules/pdfjs-dist/legacy/build/", import.meta.url);
const srv = createServer((q, r) => {
  if (q.url === "/") { r.setHeader("content-type", "text/html"); return r.end("<canvas></canvas>"); }
  if (!q.url.endsWith(".mjs")) { r.statusCode = 404; return r.end(); }
  r.setHeader("content-type", "text/javascript"); r.end(readFileSync(new URL("." + q.url, root)));
}).listen(0, "127.0.0.1");
await new Promise((r) => srv.once("listening", r));
const b = await chromium.launch({ channel: "chrome" });
const p = await b.newPage();
await p.goto(`http://127.0.0.1:${srv.address().port}/`);
const url = await p.evaluate(async ([d, s]) => {
  const lib = await import("/pdf.min.mjs"); lib.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const doc = await lib.getDocument({ data: Uint8Array.from(atob(d), (c) => c.charCodeAt(0)) }).promise;
  const pg = await doc.getPage(1), v = pg.getViewport({ scale: +s }), c = document.querySelector("canvas");
  c.width = v.width; c.height = v.height;
  await pg.render({ canvasContext: c.getContext("2d"), canvas: c, viewport: v }).promise;
  return c.toDataURL("image/png");
}, [readFileSync(inn).toString("base64"), skala]);
writeFileSync(ut, Buffer.from(url.split(",")[1], "base64"));
await b.close(); srv.close();
