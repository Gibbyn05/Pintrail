"use client";
import { useActionState, useEffect, useRef } from "react";
import { createFolder } from "@/app/dashboard/actions";
import type { Lang } from "@/lib/types";

export function FolderForm({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const [state, action, pending] = useActionState(createFolder, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => { if (state.ok !== undefined) ref.current?.reset(); }, [state]);
  return (
    <form ref={ref} action={action} className="row" style={{ gap: 8, alignItems: "center" }}>
      <input className="input" name="name" maxLength={80} required placeholder={en ? "New folder, e.g. client name" : "Ny mappe, f.eks. kundenavn"} aria-label={en ? "Folder name" : "Mappenavn"} style={{ minWidth: 220 }} />
      <button className="btn" disabled={pending}>{en ? "Create folder" : "Lag mappe"}</button>
      {state.error && <span className="error" role="alert">{state.error}</span>}
    </form>
  );
}
