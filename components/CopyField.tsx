"use client";
import { useState } from "react";
import type { Lang } from "@/lib/types";
import { ui } from "@/lib/ui";

export function CopyField({ value, label, lang = "nb" }: { value: string; label: string; lang?: Lang }) {
  const tr = ui(lang);
  const [copied, setCopied] = useState(false);
  return (
    <div className="copy">
      <code aria-label={label}>{value}</code>
      <button
        type="button"
        className="btn btn-outline btn-sm"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(value);
            setCopied(true);
            setTimeout(() => setCopied(false), 1800);
          } catch {
            /* utklippstavlen er blokkert – brukeren kan merke teksten selv */
          }
        }}
      >
        {copied ? tr.copied : tr.copy}
      </button>
    </div>
  );
}
