"use client";
import { useState, useTransition } from "react";
import { moveProject } from "@/app/dashboard/actions";
import type { Lang } from "@/lib/types";

export function MoveToFolder({ projectId, value, folders, lang }: { projectId: string; value: string; folders: { id: string; name: string }[]; lang: Lang }) {
  const en = lang === "en";
  const [v, setV] = useState(value);
  const [pending, start] = useTransition();
  const [err, setErr] = useState(false);
  const label = en ? "Folder" : "Mappe";
  return (
    <label className="row small" style={{ gap: 6 }}>
      <span className="muted">{label}</span>
      <select
        className="select"
        style={{ minHeight: 0, padding: "4px 8px", fontSize: 13 }}
        value={v}
        disabled={pending}
        aria-label={label}
        onChange={(e) => {
          const next = e.target.value;
          const prev = v;
          setV(next);
          setErr(false);
          start(async () => {
            const r = await moveProject(projectId, next);
            if (r?.error) { setV(prev); setErr(true); }
          });
        }}
      >
        <option value="">{en ? "No folder" : "Ingen mappe"}</option>
        {folders.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
      </select>
      {err && <span className="error" role="alert">!</span>}
    </label>
  );
}
