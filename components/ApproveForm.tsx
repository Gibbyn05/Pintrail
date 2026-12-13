"use client";
import { useState } from "react";
import type { Approval, Lang } from "@/lib/types";
import { t, formatDateTime } from "@/lib/i18n";

export function ApproveForm({ token, lang, clientName, initial }: { token: string; lang: Lang; clientName: string; initial: Approval[] }) {
  const tr = t(lang);
  const [approvals, setApprovals] = useState(initial);
  const [scope, setScope] = useState<"all" | "page">("all");
  const [name, setName] = useState(clientName);
  const [page, setPage] = useState("");
  const [confirm, setConfirm] = useState(false);
  const [pending, setPending] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    if (scope === "page" && !page.trim()) { setErr(tr.pagePath); return; }
    setPending(true);
    try {
      const res = await fetch(`/api/portal/${token}/approve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, page_path: scope === "page" ? page : null }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      setApprovals((a) => [json.approval, ...a]);
      setConfirm(false);
      setPage("");
    } catch (e2) {
      setErr(e2 instanceof Error && e2.message ? e2.message : "Feil");
    } finally {
      setPending(false);
    }
  }

  const whole = approvals.find((a) => !a.page_path);
  return (
    <div className="stack">
      {whole && (
        <div className="approved-banner" role="status">
          <strong>{tr.approved}</strong>
          <span>{tr.approvedBy(whole.approver_name, formatDateTime(whole.approved_at, lang))}</span>
        </div>
      )}
      <form onSubmit={submit} className="stack" style={{ maxWidth: 520 }}>
        <fieldset className="seg">
          <legend className="sr">{tr.stepApproval}</legend>
          <label><input type="radio" name="scope" checked={scope === "all"} onChange={() => setScope("all")} /> {tr.approveAll}</label>
          <label><input type="radio" name="scope" checked={scope === "page"} onChange={() => setScope("page")} /> {tr.approvePage}</label>
        </fieldset>
        {scope === "page" && (
          <label className="field">
            <span>{tr.pagePath}</span>
            <input className="input" value={page} onChange={(e) => setPage(e.target.value)} placeholder="/om-oss" />
          </label>
        )}
        <label className="field">
          <span>{tr.yourName}</span>
          <input className="input" value={name} onChange={(e) => setName(e.target.value)} required minLength={2} autoComplete="name" />
        </label>
        <label className="row small">
          <input type="checkbox" checked={confirm} onChange={(e) => setConfirm(e.target.checked)} required />
          {tr.approveConfirm}
        </label>
        {err && <p className="error" role="alert">{err}</p>}
        <div>
          <button className="btn btn-primary" disabled={pending || !confirm}>
            {scope === "all" ? tr.approveAll : tr.approvePage}
          </button>
        </div>
      </form>
      {approvals.length > 0 && (
        <div className="stack-sm">
          <h3>{tr.approvalsLog}</h3>
          <ul className="file-list">
            {approvals.map((a) => (
              <li key={a.id} className="small">
                <strong>{a.page_path ?? tr.wholeSite}</strong> – {tr.approvedBy(a.approver_name, formatDateTime(a.approved_at, lang))} · {tr.round(a.round)}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
