"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/types";

// Kort, sann melding om informasjonskapsler. Pintrail bruker bare nødvendige
// kapsler (innlogging og kommentarvisningen), så det trengs ikke samtykke, bare
// informasjon. Lukkes med OK og huskes i nettleseren (samme nøkkel som på landingssiden).
const KEY = "pt_cookie_notice";

const text = {
  nb: {
    title: "Bare nødvendige informasjonskapsler",
    body: "Vi bruker dem for å holde deg innlogget og vise kommentarene på riktig side. Ingen sporing, ingen annonser.",
    ok: "OK",
    more: "Les mer",
  },
  en: {
    title: "Only essential cookies",
    body: "We use them to keep you signed in and show comments on the right page. No tracking, no ads.",
    ok: "OK",
    more: "Read more (Norwegian)",
  },
};

export default function CookieNotice({ lang = "nb" }: { lang?: Lang }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      if (!localStorage.getItem(KEY)) setOpen(true);
    } catch {
      // Lagring blokkert: vis ikke meldingen i det hele tatt.
    }
  }, []);

  if (!open) return null;
  const tr = text[lang] ?? text.nb;

  return (
    <div className="cookie-notice" role="region" aria-label={tr.title}>
      <p className="cookie-notice__title">{tr.title}</p>
      <p className="cookie-notice__body">
        {tr.body} <a href="/personvern#cookies">{tr.more}</a>
      </p>
      <button
        type="button"
        className="btn btn-sm"
        onClick={() => {
          try {
            localStorage.setItem(KEY, "1");
          } catch {}
          setOpen(false);
        }}
      >
        {tr.ok}
      </button>
    </div>
  );
}
