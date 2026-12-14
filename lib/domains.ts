import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { env } from "./env";
import { ownerProfile } from "./data";

// Eget domene (Byrå): kundeportalen kan ligge på f.eks. kunde.dittbyra.no.
// Domenet legges til i Vercel-prosjektet via API-et, og kunden peker en CNAME dit.

export const CNAME_TARGET = "cname.vercel-dns.com";

export function cleanDomain(v: string): string | null | false {
  const d = v.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "").replace(/\.$/, "");
  if (!d) return null;
  if (d.length > 200 || !/^(?=.{1,253}$)([a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/.test(d)) return false;
  const app = new URL(env.appUrl()).hostname;
  if (d === app || d.endsWith(`.${app}`) || d.endsWith(".vercel.app")) return false;
  return d;
}

// Står kundeportalen på riktig adresse? Et fremmed domene sendes til pintrail.io.
export async function onRightHost(ownerId: string, path: string) {
  const h = (await headers()).get("x-forwarded-host") || (await headers()).get("host") || "";
  const host = h.split(",")[0].trim().toLowerCase().replace(/:\d+$/, "");
  if (!isCustomHost(host)) return;
  const owner = await ownerProfile(ownerId);
  if (owner.domain !== host) redirect(`${env.appUrl()}${path}`);
}

export function isCustomHost(host: string) {
  const app = hostOf(env.appUrl());
  const viewer = hostOf(env.viewerUrl());
  if (!host || !app) return false;
  return host !== app && host !== `www.${app}` && host !== viewer && !host.endsWith(".vercel.app") && !/^(localhost|127\.0\.0\.1)$/.test(host);
}

const hostOf = (u: string) => { try { return new URL(u).hostname.toLowerCase(); } catch { return ""; } };

// ---------- Vercel ----------
const vercel = () => {
  const token = process.env.VERCEL_API_TOKEN;
  if (!token) return null;
  const project = process.env.VERCEL_DOMAINS_PROJECT || process.env.VERCEL_PROJECT_ID || "";
  const team = process.env.VERCEL_DOMAINS_TEAM || process.env.VERCEL_TEAM_ID || "";
  if (!project) return null;
  const q = team ? `?teamId=${encodeURIComponent(team)}` : "";
  const call = (path: string, init?: RequestInit) =>
    fetch(`https://api.vercel.com${path}${q}`, { ...init, headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, cache: "no-store" });
  return { project, call };
};

export const domainsConfigured = () => vercel() !== null;

export async function addDomain(domain: string): Promise<{ ok: boolean; error?: string }> {
  const v = vercel();
  if (!v) return { ok: false, error: "not_configured" };
  const res = await v.call(`/v10/projects/${v.project}/domains`, { method: "POST", body: JSON.stringify({ name: domain }) });
  if (res.ok) return { ok: true };
  const body = (await res.json().catch(() => ({}))) as { error?: { code?: string } };
  // Allerede lagt til i dette prosjektet: greit.
  if (body.error?.code === "domain_already_in_use" || res.status === 409) {
    const own = await v.call(`/v9/projects/${v.project}/domains/${domain}`);
    if (own.ok) return { ok: true };
  }
  console.error("[domene] Vercel svarte", res.status, body.error?.code, domain);
  return { ok: false, error: body.error?.code || String(res.status) };
}

export async function removeDomain(domain: string) {
  const v = vercel();
  if (!v) return;
  await v.call(`/v9/projects/${v.project}/domains/${domain}`, { method: "DELETE" }).catch(() => {});
}

// Er domenet bekreftet og peker DNS riktig?
export async function domainReady(domain: string): Promise<boolean> {
  const v = vercel();
  if (!v) return false;
  const [d, c] = await Promise.all([v.call(`/v9/projects/${v.project}/domains/${domain}`), v.call(`/v6/domains/${domain}/config`)]);
  if (!d.ok || !c.ok) return false;
  const dj = (await d.json()) as { verified?: boolean };
  const cj = (await c.json()) as { misconfigured?: boolean };
  return !!dj.verified && cj.misconfigured === false;
}
