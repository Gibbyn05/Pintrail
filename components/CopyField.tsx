"use client";
import { useState } from "react";

export function CopyField({ value, label }: { value: string; label: string }) {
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
        {copied ? "Kopiert" : "Kopier"}
      </button>
    </div>
  );
}
