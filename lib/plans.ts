import type { Lang } from "./types";

// Hva hvert abonnement gir. Samme tall som på prissiden.
export type Plan = "free" | "solo" | "byra";

export const PLAN_LIMITS = {
  free: { projects: 1, logo: false, domain: false, seats: 1, branding: true },
  solo: { projects: 10, logo: true, domain: false, seats: 1, branding: true },
  byra: { projects: Infinity, logo: true, domain: true, seats: 5, branding: false },
} as const;

export type Limits = (typeof PLAN_LIMITS)[Plan];

export const asPlan = (v: unknown): Plan => (v === "solo" || v === "byra" ? v : "free");

export function planName(p: Plan, lang: Lang) {
  return p === "solo" ? "Solo" : p === "byra" ? (lang === "en" ? "Agency" : "Byrå") : lang === "en" ? "Free" : "Gratis";
}

// Hvilket abonnement som trengs for en funksjon (brukes i «oppgrader»-meldinger).
export const NEEDS = { logo: "solo", domain: "byra", team: "byra" } as const satisfies Record<string, Plan>;
