import type { NextRequest } from "next/server";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { projectByToken } from "@/lib/data";
import { env } from "@/lib/env";
import { sameSite } from "@/lib/viewer";

// Kommentarvisningen: henter kundens side og viser den på Pintrail-domenet med panelet lagt inn.
// Den ekte nettsiden trenger ingen kode, og vanlige besøkende der ser aldri lappene.

export const dynamic = "force-dynamic";
const MAX_HTML = 6_000_000;

export async function GET(req: NextRequest, ctx: RouteContext<"/v/[token]/[[...path]]">) {
  const { token, path } = await ctx.params;
  const found = await projectByToken(token);
  if (!found || found.project.status !== "active") return page(404, "Fant ikke prosjektet", "Lenken er feil, eller prosjektet er avsluttet.");
  const p = found.project;
  if (!p.staging_url) return page(404, "Ingen nettside lagt inn", "Selgeren har ikke lagt inn adressen til nettsiden ennå.");

  let base: URL;
  try {
    base = new URL(p.staging_url);
  } catch {
    return page(400, "Ugyldig adresse", "Adressen til nettsiden er ikke gyldig.");
  }

  // Øverste nivå: rammen med kommentarlisten til venstre og siden i en iframe til høyre.
  const framed = req.headers.get("sec-fetch-dest") === "iframe" || req.nextUrl.searchParams.has("pintrail_frame");
  if (!framed) {
    const inner = new URL(req.nextUrl.pathname, env.appUrl());
    inner.search = req.nextUrl.search;
    inner.searchParams.set("pintrail_frame", "1");
    return shell(p.name, inner.pathname + inner.search);
  }

  // Siden som skal vises: samme nettsted, stien fra visnings-URL-en.
  const target = new URL(base.origin);
  target.pathname = "/" + (path ?? []).map(encodeURIComponent).join("/");
  if (req.nextUrl.pathname.endsWith("/") && (path?.length ?? 0) > 0) target.pathname += "/";
  const search = new URLSearchParams(req.nextUrl.search);
  search.delete("pintrail");
  search.delete("pintrail_note");
  search.delete("pintrail_frame");
  target.search = search.toString();

  if (!(await isPublic(target))) return page(400, "Adressen kan ikke vises", "Visningen fungerer bare for offentlige nettsider.");

  let res: Response;
  try {
    res = await fetch(target, {
      redirect: "follow",
      cache: "no-store",
      headers: {
        "user-agent": req.headers.get("user-agent") || "Mozilla/5.0 (compatible; Pintrail)",
        accept: "text/html,application/xhtml+xml,*/*;q=0.8",
        "accept-language": req.headers.get("accept-language") || "nb-NO,nb;q=0.9",
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return page(502, "Fikk ikke kontakt med nettsiden", `Vi nådde ikke ${base.host}. Sjekk at adressen virker, og prøv igjen.`);
  }

  const final = new URL(res.url || target.toString());
  const app = env.appUrl();
  const viewerBase = `${app}/v/${token}`;

  // Omdirigert til et annet nettsted, eller ikke HTML: send rett dit.
  const type = res.headers.get("content-type") || "";
  if (!sameSite(final, base) || !/text\/html|application\/xhtml/i.test(type)) {
    return Response.redirect(final.toString(), 302);
  }
  // Omdirigert innen nettstedet (f.eks. /om-oss → /om-oss/): følg i visningen.
  if (final.pathname !== target.pathname) {
    const next = new URL(`${viewerBase}${final.pathname}`);
    next.search = final.search;
    const note = req.nextUrl.searchParams.get("pintrail_note");
    if (note) next.searchParams.set("pintrail_note", note);
    if (req.nextUrl.searchParams.has("pintrail_frame")) next.searchParams.set("pintrail_frame", "1");
    return Response.redirect(next.toString(), 302);
  }

  let html = await res.text();
  if (html.length > MAX_HTML) return page(413, "Siden er for stor", "Siden er for stor til å vises i Pintrail.");
  html = rewrite(html, {
    base: final.toString(),
    script: `<script src="${attr(app)}/p.js" data-project="${attr(p.embed_key)}" data-token="${attr(token)}" data-proxy="${attr(viewerBase)}" data-origin="${attr(final.origin)}" defer></script>`,
  });

  return new Response(html, {
    status: res.status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      "referrer-policy": "no-referrer",
      "x-robots-tag": "noindex, nofollow",
    },
  });
}

function rewrite(html: string, o: { base: string; script: string }) {
  let out = html
    // Sidens egen sikkerhetspolicy gjelder det ekte domenet, ikke visningen.
    .replace(/<meta[^>]+http-equiv\s*=\s*["']?content-security-policy["']?[^>]*>/gi, "")
    // Vi setter vår egen <base> og legger inn panelet selv.
    .replace(/<base\b[^>]*>/gi, "")
    .replace(/<script\b[^>]*\/p\.js[^>]*data-project[^>]*>\s*<\/script>/gi, "");

  const baseTag = `<base href="${attr(o.base)}">`;
  if (/<head\b[^>]*>/i.test(out)) out = out.replace(/<head\b[^>]*>/i, (m) => `${m}${baseTag}`);
  else out = baseTag + out;

  const i = out.toLowerCase().lastIndexOf("</body>");
  out = i >= 0 ? out.slice(0, i) + o.script + out.slice(i) : out + o.script;
  return out;
}

// Bare offentlige adresser (ikke localhost eller interne nett).
async function isPublic(u: URL) {
  if (u.protocol !== "https:" && u.protocol !== "http:") return false;
  const host = u.hostname.replace(/^\[|\]$/g, "");
  if (/^(localhost|.*\.local|.*\.internal)$/i.test(host)) return false;
  try {
    const addrs = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
    return addrs.length > 0 && addrs.every((a) => !isPrivate(a.address));
  } catch {
    return false;
  }
}

function isPrivate(ip: string) {
  if (ip.includes(":")) {
    const v = ip.toLowerCase();
    if (v.startsWith("::ffff:")) return isPrivate(v.slice(7));
    return v === "::1" || v === "::" || v.startsWith("fc") || v.startsWith("fd") || v.startsWith("fe80");
  }
  const [a, b] = ip.split(".").map(Number);
  return a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127);
}

function attr(s: string) {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}

function shell(name: string, src: string) {
  const title = attr(`${name} · Pintrail`);
  return new Response(
    `<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#FFFDF2;color:#000;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.wrap{display:grid;grid-template-columns:340px 1fr;height:100%}
#pintrail-side{display:block;position:relative;height:100%;min-width:0;border-right:1.5px solid #000;overflow:hidden}
#pintrail-side .wait{padding:20px 16px;color:#3a3a36}
iframe{display:block;width:100%;height:100%;border:0;background:#fff}
.toggle{position:fixed;top:50%;left:340px;transform:translate(-1px,-50%);z-index:5;width:22px;height:52px;border:1.5px solid #000;border-left:0;border-radius:0 8px 8px 0;background:#FFFDF2;cursor:pointer;font:700 14px/1 system-ui;color:#000;padding:0}
.toggle:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}
.closed .wrap{grid-template-columns:0 1fr}.closed #pintrail-side{border:0}.closed .toggle{left:0}
@media (max-width:860px){.wrap{grid-template-columns:1fr}#pintrail-side{position:fixed;left:0;top:0;bottom:0;width:min(340px,88vw);z-index:4;box-shadow:0 6px 24px rgba(0,0,0,.25)}.toggle{left:min(340px,88vw)}
.closed #pintrail-side{display:none}}
</style></head>
<body><div class="wrap"><div id="pintrail-side"><p class="wait">Laster kommentarer …</p></div><iframe id="pintrail-frame" src="${attr(src)}" title="${title}"></iframe></div>
<button class="toggle" type="button" aria-controls="pintrail-side" aria-expanded="true" aria-label="Skjul kommentarlisten">‹</button>
<script>
if(window!==top){var u=new URL(location.href);u.searchParams.set("pintrail_frame","1");location.replace(u.href);}
(function(){var b=document.querySelector(".toggle"),root=document.documentElement;
function set(o){root.classList.toggle("closed",!o);b.textContent=o?"‹":"›";b.setAttribute("aria-expanded",String(o));b.setAttribute("aria-label",o?"Skjul kommentarlisten":"Vis kommentarlisten");}
set(!matchMedia("(max-width:860px)").matches);
b.addEventListener("click",function(){set(root.classList.contains("closed"));});})();
</script></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex, nofollow" } },
  );
}

function page(status: number, title: string, text: string) {
  return new Response(
    `<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · Pintrail</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FFFDF2;color:#000;font:16px/1.5 system-ui,sans-serif}div{max-width:440px;padding:24px;text-align:center}h1{font-size:24px;margin:0 0 8px}</style></head>
<body><div><h1>${title}</h1><p>${text}</p></div></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } },
  );
}
