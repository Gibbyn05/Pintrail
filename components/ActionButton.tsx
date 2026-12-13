"use client";
import { useState, useTransition } from "react";

type Result = void | { error?: string; ok?: string };

// Knapp som kjører en serverhandling, med valgfri bekreftelse.
export function ActionButton({
  action,
  children,
  pendingText,
  confirm,
  className = "btn btn-outline btn-sm",
}: {
  action: () => Promise<Result>;
  children: React.ReactNode;
  pendingText?: string;
  confirm?: string;
  className?: string;
}) {
  const [pending, start] = useTransition();
  const [msg, setMsg] = useState<{ error?: string; ok?: string } | null>(null);
  return (
    <span className="row" style={{ gap: 8 }}>
      <button
        type="button"
        className={className}
        disabled={pending}
        onClick={() => {
          if (confirm && !window.confirm(confirm)) return;
          start(async () => {
            const r = await action();
            setMsg(r || null);
          });
        }}
      >
        {pending && pendingText ? pendingText : children}
      </button>
      {msg?.error && <span className="error" role="alert">{msg.error}</span>}
      {msg?.ok && <span className="ok" role="status">{msg.ok}</span>}
    </span>
  );
}
