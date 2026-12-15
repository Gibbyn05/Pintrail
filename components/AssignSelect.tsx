"use client";
import { useState, useTransition } from "react";
import { assignComment } from "@/app/dashboard/actions";

// Tildel en lapp til et teammedlem. Lagrer med en gang når valget endres.
export function AssignSelect({ projectId, commentId, value, people, label, none }: {
  projectId: string;
  commentId: string;
  value: string;
  people: { id: string; email: string }[];
  label: string;
  none: string;
}) {
  const [v, setV] = useState(value);
  const [pending, start] = useTransition();
  const [err, setErr] = useState(false);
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
            const r = await assignComment(projectId, commentId, next);
            if (r?.error) { setV(prev); setErr(true); }
          });
        }}
      >
        <option value="">{none}</option>
        {people.map((x) => <option key={x.id} value={x.id}>{x.email}</option>)}
      </select>
      {err && <span className="error" role="alert">!</span>}
    </label>
  );
}
