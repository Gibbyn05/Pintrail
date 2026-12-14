"use server";
import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { getWorkspace } from "@/lib/workspace";
import { addDomain, cleanDomain, domainReady, domainsConfigured, removeDomain } from "@/lib/domains";
import { getUi } from "@/lib/uiLang";

export type DomainState = { error?: string; ok?: string };

async function guard() {
  const ws = await getWorkspace();
  const { lang } = await getUi();
  const t = (nb: string, en: string) => (lang === "en" ? en : nb);
  if (!ws.ready || !ws.isOwner || !ws.limits.domain) return { ws, t, error: t("Eget domene er med i Byrå.", "Custom domains are included in Agency.") };
  return { ws, t, error: null };
}

export async function saveDomain(_: DomainState, f: FormData): Promise<DomainState> {
  const { ws, t, error } = await guard();
  if (error) return { error };
  const domain = cleanDomain(String(f.get("domain") ?? ""));
  if (domain === false) return { error: t("Skriv et domene som kunde.dittbyra.no.", "Enter a domain like client.youragency.com.") };
  const old = ws.profile.custom_domain ?? null;
  if (domain === old) return { ok: t("Lagret.", "Saved.") };
  if (domain) {
    const { data: taken } = await admin().from("profiles").select("id").ilike("custom_domain", domain).neq("id", ws.ownerId).maybeSingle();
    if (taken) return { error: t("Domenet er allerede i bruk.", "That domain is already in use.") };
    const added = await addDomain(domain);
    if (!added.ok && added.error !== "not_configured") {
      if (added.error === "domain_already_in_use" || added.error === "409")
        return { error: t(`${domain} er allerede koblet til en annen nettside. Bruk et eget underdomene, for eksempel kunde.${domain.split(".").slice(-2).join(".")}.`, `${domain} is already connected to another website. Use a separate subdomain, for example client.${domain.split(".").slice(-2).join(".")}.`) };
      if (added.error === "invalid_domain" || added.error === "400")
        return { error: t("Klarte ikke å legge til domenet. Sjekk at det er skrevet riktig.", "Couldn't add the domain. Check the spelling.") };
      return { error: t("Klarte ikke å legge til domenet akkurat nå. Prøv igjen om litt.", "Couldn't add the domain right now. Try again shortly.") };
    }
  }
  if (old) await removeDomain(old);
  const { error: dbError } = await admin().from("profiles").update({ custom_domain: domain, custom_domain_verified: false }).eq("id", ws.ownerId);
  if (dbError) return { error: t("Klarte ikke å lagre.", "Couldn't save.") };
  revalidatePath("/dashboard/settings");
  return { ok: domain ? t("Lagret. Legg inn DNS-oppføringen under, og trykk «Sjekk domenet».", "Saved. Add the DNS record below, then press “Check domain”.") : t("Domenet er fjernet.", "Domain removed.") };
}

export async function checkDomain(): Promise<DomainState> {
  const { ws, t, error } = await guard();
  if (error) return { error };
  const domain = ws.profile.custom_domain;
  if (!domain) return { error: t("Legg inn et domene først.", "Add a domain first.") };
  if (!domainsConfigured()) return { error: t("Domenekoblingen er ikke satt opp på serveren ennå.", "Domain setup isn't configured on the server yet.") };
  const ready = await domainReady(domain);
  await admin().from("profiles").update({ custom_domain_verified: ready }).eq("id", ws.ownerId);
  revalidatePath("/dashboard/settings");
  return ready
    ? { ok: t(`${domain} er klart. Nye kundelenker bruker domenet.`, `${domain} is ready. New client links use the domain.`) }
    : { error: t("DNS er ikke på plass ennå. Det kan ta opptil et døgn.", "DNS isn't in place yet. It can take up to a day.") };
}
