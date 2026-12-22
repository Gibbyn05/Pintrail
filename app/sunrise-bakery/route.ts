import { readFile } from "node:fs/promises";
import { join } from "node:path";

export async function GET() {
  const bakery = await readFile(join(process.cwd(), "public/demo/bakery.html"), "utf8");
  const html = bakery.replace("<body>", `<body>
    <div class="demo-banner"><strong>Pintrail demo</strong> · Select “Add comment”, then click anywhere. Nothing is saved. <a href="/sunrise-bakery">Reset demo</a></div>
    <script defer src="/p.js?demo=1" data-demo></script>`);
  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "Content-Security-Policy": "default-src 'none'; script-src 'self'; style-src 'unsafe-inline'; form-action 'none'; base-uri 'none'",
    },
  });
}
