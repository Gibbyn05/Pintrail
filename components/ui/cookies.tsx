"use client";

import { useEffect, useState } from "react";
import type { Lang } from "@/lib/types";

// Kort, sann melding om informasjonskapsler. Pintrail bruker bare nødvendige
// kapsler (innlogging og kommentarvisningen), så det trengs ikke samtykke, bare
// informasjon. Lukkes med OK eller krysset og huskes i nettleseren (samme nøkkel som på landingssiden).
const KEY = "pt_cookie_notice";

const text = {
  nb: {
    title: "Bare nødvendige informasjonskapsler",
    body: "Vi bruker dem for å holde deg innlogget og vise kommentarene på riktig side. Ingen sporing, ingen annonser.",
    ok: "OK",
    close: "Lukk",
    more: "Les mer",
  },
  en: {
    title: "Only essential cookies",
    body: "We use them to keep you signed in and show comments on the right page. No tracking, no ads.",
    ok: "OK",
    close: "Close",
    more: "Read more",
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

  const close = () => {
    try {
      localStorage.setItem(KEY, "1");
    } catch {}
    setOpen(false);
  };

  return (
    <div className="cookie-notice" role="region" aria-label={tr.title}>
      <button type="button" className="cookie-notice__close" aria-label={tr.close} onClick={close}>
        <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">
          <path d="M3 3l10 10M13 3L3 13" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
        </svg>
      </button>
      <p className="cookie-notice__title">{tr.title}</p>
      <p className="cookie-notice__body">
        {tr.body} <a href={lang === "en" ? "/en/privacy#cookies" : "/personvern#cookies"}>{tr.more}</a>
      </p>
      <button
        type="button"
        className="btn btn-sm"
        onClick={close}
      >
        {tr.ok}
      </button>
    </div>
  );
}
