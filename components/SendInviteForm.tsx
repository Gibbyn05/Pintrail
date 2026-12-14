"use client";
import { useActionState } from "react";
import { sendInvite, type FormState } from "@/app/dashboard/actions";

// Send kundelenken til én eller flere adresser.
export function SendInviteForm({ projectId, emails }: { projectId: string; emails: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(sendInvite, {});
  return (
    <form action={action} className="stack-sm">
      <input type="hidden" name="id" value={projectId} />
      <label className="field">
        <span>Send lenken på e-post</span>
        <textarea
          className="input"
          name="emails"
          rows={2}
          defaultValue={emails}
          placeholder="ola@hansenror.no, kari@hansenror.no"
          maxLength={2000}
        />
        <span className="hint">Flere mottakere? Skill adressene med komma. Alle får samme lenke og skriver navnet sitt når de kommenterer.</span>
      </label>
      <div className="row">
        <button className="btn btn-outline btn-sm" disabled={pending}>{pending ? "Sender …" : "Send lenken"}</button>
        {state.error && <span className="error" role="alert">{state.error}</span>}
        {state.ok && <span className="ok" role="status">{state.ok}</span>}
      </div>
    </form>
  );
}
