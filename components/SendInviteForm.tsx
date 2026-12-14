"use client";
import { useActionState } from "react";
import { sendInvite, type FormState } from "@/app/dashboard/actions";
import type { Lang } from "@/lib/types";
import { ui } from "@/lib/ui";

// Send kundelenken til én eller flere adresser.
export function SendInviteForm({ projectId, emails, lang = "nb" }: { projectId: string; emails: string; lang?: Lang }) {
  const tr = ui(lang);
  const [state, action, pending] = useActionState<FormState, FormData>(sendInvite, {});
  return (
    <form action={action} className="stack-sm">
      <input type="hidden" name="id" value={projectId} />
      <label className="field">
        <span>{tr.sendLink}</span>
        <textarea
          className="input"
          name="emails"
          rows={2}
          defaultValue={emails}
          placeholder="ola@hansenror.no, kari@hansenror.no"
          maxLength={2000}
        />
        <span className="hint">{tr.sendLinkHint}</span>
      </label>
      <div className="row">
        <button className="btn btn-outline btn-sm" disabled={pending}>{pending ? tr.sending : tr.sendLinkBtn}</button>
        {state.error && <span className="error" role="alert">{state.error}</span>}
        {state.ok && <span className="ok" role="status">{state.ok}</span>}
      </div>
    </form>
  );
}
