"use client";
import { usePathname, useSearchParams } from "next/navigation";
import type { Lang } from "@/lib/types";
import { ui } from "@/lib/ui";

// Lenke som bytter språk i appen og kommer tilbake til samme side.
export function LangSwitch({ lang, className = "small" }: { lang: Lang; className?: string }) {
  const path = usePathname();
  const sp = useSearchParams();
  const q = sp.toString();
  const next = path + (q ? `?${q}` : "");
  const to = lang === "en" ? "nb" : "en";
  const tr = ui(lang);
  return (
    <a className={className} href={`/lang?to=${to}&next=${encodeURIComponent(next)}`} hrefLang={to === "en" ? "en" : "nb"} title={tr.langSwitchTitle}>
      {tr.langSwitch}
    </a>
  );
}
