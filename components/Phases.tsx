import { PHASES, phaseOf } from "@/lib/phases";
import type { Lang } from "@/lib/types";

// Fasene som en stripe: ferdige fylt, gjeldende markert.
export function Phases({ phase, lang, compact = false }: { phase: number | null | undefined; lang: Lang; compact?: boolean }) {
  const cur = phaseOf({ phase: phase ?? 0 });
  return (
    <ol className={`phases${compact ? " phases-compact" : ""}`} aria-label={lang === "en" ? "Phases" : "Faser"}>
      {PHASES[lang].map((name, i) => (
        <li key={name} className={i < cur ? "is-done" : i === cur ? "is-current" : ""} aria-current={i === cur ? "step" : undefined}>
          <span className="phase-bar" />
          {!compact && <span className="phase-name">{name}</span>}
        </li>
      ))}
    </ol>
  );
}
