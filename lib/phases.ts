import type { Lang, Project } from "./types";

// Faste faser for et nettsideprosjekt. 5 = ferdig (alt levert).
export const PHASES: Record<Lang, string[]> = {
  nb: ["Oppstart", "Design", "Utvikling", "Test og innhold", "Lansering"],
  en: ["Kickoff", "Design", "Development", "Testing and content", "Launch"],
};
export const DONE_PHASE = PHASES.nb.length;

export function phaseOf(p: Pick<Project, "phase">): number {
  return Math.min(DONE_PHASE, Math.max(0, Number(p.phase ?? 0)));
}
export function phaseName(p: Pick<Project, "phase">, lang: Lang): string {
  const i = phaseOf(p);
  return i >= DONE_PHASE ? (lang === "en" ? "Done" : "Ferdig") : PHASES[lang][i];
}
export function phasePercent(p: Pick<Project, "phase">): number {
  return Math.round((phaseOf(p) / DONE_PHASE) * 100);
}
// Fremdrift finnes bare etter databaseoppdateringen (0004)
export function hasProgress(p: Partial<Project>): boolean {
  return p.phase !== undefined && p.phase !== null;
}

export function todayOslo(): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Oslo" }).format(new Date());
}
export function formatDay(d: string, lang: Lang, withYear = false): string {
  return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "nb-NO", {
    day: "numeric", month: "short", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC",
  }).format(new Date(d + "T00:00:00Z"));
}
// Dager fra i dag (Oslo) til datoen; negativt = forbi
export function daysUntil(d: string): number {
  return Math.round((Date.parse(d + "T00:00:00Z") - Date.parse(todayOslo() + "T00:00:00Z")) / 864e5);
}
