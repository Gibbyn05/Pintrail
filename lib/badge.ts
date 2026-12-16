import { createHash } from "node:crypto";
import { env } from "./env";

// «Laget med Pintrail»: vises for kunder av Gratis og Solo, skjules for Byrå (PLAN_LIMITS.branding).
export type BadgeMedium = "portal" | "email" | "review";

export const badgeText = (lang: "nb" | "en") =>
  lang === "en" ? "Made with Pintrail – the client portal for web designers" : "Laget med Pintrail – kundeportalen for webdesignere";

// Lenker til forsiden på kundens språk, med UTM. Arbeidsområdet oppgis som en kort hash, ikke selve id-en.
export function badgeUrl(lang: "nb" | "en", medium: BadgeMedium, ownerId: string) {
  const ws = createHash("sha256").update(ownerId).digest("hex").slice(0, 10);
  const q = new URLSearchParams({ utm_source: "badge", utm_medium: medium, utm_campaign: "made_with_pintrail", utm_content: ws });
  return `${env.appUrl()}${lang === "en" ? "/" : "/no"}?${q}`;
}
