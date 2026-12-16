import type { NextRequest } from "next/server";
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { projectByToken, ownerProfile, logoUrl } from "@/lib/data";
import { env } from "@/lib/env";
import { faviconTags } from "@/lib/favicon";
import { sameSite } from "@/lib/viewer";
import { stagingAuthHeader } from "@/lib/secrets";
import { RAW, SW_FILE, early, serviceWorker, shell } from "@/lib/viewerShell";

// Kommentarvisningen: henter kundens side og viser den på Pintrail-domenet med panelet lagt inn.
// Den ekte nettsiden trenger ingen kode, og vanlige besøkende der ser aldri lappene.

export const dynamic = "force-dynamic";
const MAX_HTML = 6_000_000;

export async function GET(req: NextRequest, ctx: RouteContext<"/v/[token]/[[...path]]">) {
  const { token, path } = await ctx.params;

  // Visningen hører hjemme på sitt eget domene. Gamle lenker til hoveddomenet sendes dit.
  const viewer = new URL(env.viewerUrl());
  const reqHost = (req.headers.get("x-forwarded-host") || req.headers.get("host") || req.nextUrl.host).split(",")[0].trim().toLowerCase();
  // Rene filer (_pt_) kjører aldri som en side, så de kan hentes fra alle Pintrail-adresser.
  if (path?.[0] !== RAW && reqHost !== viewer.host && new URL(env.appUrl()).host !== viewer.host) {
    const to = new URL(req.nextUrl.pathname + req.nextUrl.search, viewer);
    return Response.redirect(to.toString(), 308);
  }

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

  // Hjelpefiler for visningen: en service worker som sender sidens filer via Pintrail,
  // og selve filene (bilder, skrifter, CSS, skript) hentet fra kundens nettsted.
  if (path?.[0] === SW_FILE) return serviceWorker(token, base.origin);
  const auth = await stagingAuthHeader(p.id);
  if (path?.[0] === RAW) return raw(req, base, path.slice(1), auth);

  // Øverste nivå: rammen med kommentarlisten til venstre og siden i en iframe til høyre.
  const framed = req.headers.get("sec-fetch-dest") === "iframe" || req.nextUrl.searchParams.has("pintrail_frame");
  if (!framed) {
    const inner = new URL(req.nextUrl.pathname, env.viewerUrl());
    inner.search = req.nextUrl.search;
    inner.searchParams.set("pintrail_frame", "1");
    const icon = faviconTags(await logoUrl((await ownerProfile(p.owner_id)).logo_path));
    return remember(shell(p.name, inner.pathname + inner.search, `/v/${token}/`, icon), token, reqHost, viewer.host);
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
        ...(auth ? { authorization: auth } : {}),
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    return page(502, "Fikk ikke kontakt med nettsiden", `Vi nådde ikke ${base.host}. Sjekk at adressen virker, og prøv igjen.`);
  }

  // Testsiden ber om passord: si fra hva som mangler, i stedet for en tom side.
  if (res.status === 401) {
    return page(401, auth ? "Feil brukernavn eller passord" : "Nettsiden er passordbeskyttet",
      auth ? "Innloggingen som er lagt inn i prosjektet ble avvist av nettsiden. Selgeren må oppdatere den i prosjektinnstillingene."
           : "Selgeren må legge inn brukernavn og passord til testsiden i prosjektinnstillingene før den kan vises her.");
  }

  const final = new URL(res.url || target.toString());
  const app = env.appUrl();
  const viewerBase = `${env.viewerUrl()}/v/${token}`;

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
    early: early(`/v/${token}`, final.pathname),
    script: `<script src="${attr(app)}/p.js" data-project="${attr(p.embed_key)}" data-token="${attr(token)}" data-proxy="${attr(viewerBase)}" data-origin="${attr(final.origin)}" defer></script>`,
  });

  return remember(new Response(html, {
    status: res.status,
    headers: {
      "content-type": "text/html; charset=utf-8",
      "cache-control": "private, no-store",
      "referrer-policy": "no-referrer",
      "x-robots-tag": "noindex, nofollow",
    },
  }), token, reqHost, viewer.host);
}

function rewrite(html: string, o: { base: string; early: string; script: string }) {
  let out = html
    // Sidens egen sikkerhetspolicy gjelder det ekte domenet, ikke visningen.
    .replace(/<meta[^>]+http-equiv\s*=\s*["']?content-security-policy["']?[^>]*>/gi, "")
    // Vi setter vår egen <base> og legger inn panelet selv.
    .replace(/<base\b[^>]*>/gi, "")
    .replace(/<script\b[^>]*\/p\.js[^>]*data-project[^>]*>\s*<\/script>/gi, "");

  const baseTag = `<base href="${attr(o.base)}">${o.early}`;
  if (/<head\b[^>]*>/i.test(out)) out = out.replace(/<head\b[^>]*>/i, (m) => `${m}${baseTag}`);
  else out = baseTag + out;

  const i = out.toLowerCase().lastIndexOf("</body>");
  out = i >= 0 ? out.slice(0, i) + o.script + out.slice(i) : out + o.script;
  return out;
}

// Én fil fra kundens nettsted, sendt videre uendret (uten cookies og sikkerhetspolicy).
async function raw(req: NextRequest, base: URL, rest: string[], auth: string | null) {
  // Åpnes en ren fil som side (f.eks. når sidens skript laster siden på nytt), vis den i visningen i stedet.
  if (req.headers.get("sec-fetch-mode") === "navigate" && req.method === "GET") {
    const to = new URL(req.nextUrl.pathname.replace(`/${RAW}`, "") + req.nextUrl.search, env.viewerUrl());
    return Response.redirect(to.toString(), 302);
  }
  const target = new URL(base.origin);
  target.pathname = "/" + rest.map(encodeURIComponent).join("/");
  if (req.nextUrl.pathname.endsWith("/") && rest.length > 0) target.pathname += "/";
  target.search = req.nextUrl.search;
  if (!(await isPublic(target))) return new Response(null, { status: 400 });

  const headers: Record<string, string> = {
    "user-agent": req.headers.get("user-agent") || "Mozilla/5.0 (compatible; Pintrail)",
    accept: req.headers.get("accept") || "*/*",
    "accept-language": req.headers.get("accept-language") || "nb-NO,nb;q=0.9",
    referer: base.origin + "/",
    // Innloggingen til testsiden sendes bare til selve nettstedet
    ...(auth ? { authorization: auth } : {}),
  };
  // Det sidens egne skript trenger for søk og innhold som lastes i farten (f.eks. Next.js og vanlige API-kall).
  for (const h of ["range", "content-type", "if-none-match", "if-modified-since", "x-requested-with", "rsc", "next-router-state-tree", "next-router-prefetch", "next-router-segment-prefetch", "next-url", "next-action", "x-inertia", "x-inertia-version", "hx-request", "x-csrf-token"]) {
    const v = req.headers.get(h);
    if (v) headers[h] = v;
  }
  const hasBody = req.method !== "GET" && req.method !== "HEAD";
  if (hasBody) headers.origin = base.origin;

  let res: Response;
  try {
    res = await fetch(target, {
      method: req.method,
      headers,
      body: hasBody ? await req.arrayBuffer() : undefined,
      redirect: "follow",
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    return new Response(null, { status: 502 });
  }
  if (!sameSite(new URL(res.url || target.toString()), base)) return Response.redirect(res.url, 302);

  const out = new Headers({ "x-robots-tag": "noindex", "access-control-allow-origin": "*" });
  for (const h of ["content-type", "cache-control", "etag", "last-modified", "content-language", "content-range", "accept-ranges", "expires", "vary", "x-nextjs-postponed", "x-nextjs-rewritten-path", "x-action-revalidated", "x-action-redirect"]) {
    const v = res.headers.get(h);
    if (v) out.set(h, v);
  }
  if (!out.has("cache-control")) out.set("cache-control", "private, max-age=300");
  // En HTML-fil åpnet direkte herfra får ikke kjøre som Pintrail.
  if (/html|xml|svg/i.test(out.get("content-type") || "")) out.set("content-security-policy", "sandbox");
  return new Response(req.method === "HEAD" || res.status === 204 || res.status === 304 ? null : res.body, { status: res.status, headers: out });
}

export const HEAD = GET;

// Skjema og API-kall fra siden (søk, filtre osv.) går bare til sidens egne filer via Pintrail.
async function other(req: NextRequest, ctx: RouteContext<"/v/[token]/[[...path]]">) {
  const { token, path } = await ctx.params;
  if (path?.[0] !== RAW) return new Response(null, { status: 405 });
  const found = await projectByToken(token);
  if (!found || found.project.status !== "active" || !found.project.staging_url) return new Response(null, { status: 404 });
  let base: URL;
  try { base = new URL(found.project.staging_url); } catch { return new Response(null, { status: 400 }); }
  return raw(req, base, path.slice(1), await stagingAuthHeader(found.project.id));
}
export const POST = other;
export const PUT = other;
export const PATCH = other;
export const DELETE = other;

// På visningsdomenet husker vi hvilket prosjekt som vises, så adresser sidens skript lager selv
// (f.eks. /sok?q=… etter et søk) kan sendes tilbake inn i visningen. Se proxy.ts.
function remember(res: Response, token: string, reqHost: string, viewerHost: string) {
  if (reqHost === viewerHost && /^[a-z0-9]{6,64}$/i.test(token)) {
    res.headers.append("set-cookie", `pt_view=${token}; Path=/; Max-Age=86400; Secure; HttpOnly; SameSite=Lax`);
  }
  return res;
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

function page(status: number, title: string, text: string) {
  return new Response(
    `<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · Pintrail</title>${faviconTags()}
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FFFDF2;color:#000;font:16px/1.5 system-ui,sans-serif}div{max-width:440px;padding:24px;text-align:center}h1{font-size:24px;margin:0 0 8px}</style></head>
<body><div><h1>${title}</h1><p>${text}</p></div></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } },
  );
}
