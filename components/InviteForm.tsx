"use client";
import { useActionState } from "react";
import { inviteMember, type TeamState } from "@/app/dashboard/team/actions";
import type { Lang } from "@/lib/types";

export function InviteForm({ lang }: { lang: Lang }) {
  const en = lang === "en";
  const [state, action, pending] = useActionState<TeamState, FormData>(inviteMember, {});
  return (
    <form action={action} className="stack-sm" style={{ maxWidth: 520 }}>
      <label className="field">
        <span>{en ? "Email address" : "E-postadresse"}</span>
        <div className="row" style={{ flexWrap: "nowrap" }}>
          <input className="input" type="email" name="email" required placeholder={en ? "colleague@agency.com" : "kollega@byraet.no"} style={{ flex: 1 }} />
          <button className="btn btn-primary" disabled={pending}>{pending ? (en ? "Sending …" : "Sender …") : en ? "Send invitation" : "Send invitasjon"}</button>
        </div>
      </label>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      {state.ok && <p className="ok" role="status">{state.ok}</p>}
    </form>
  );
}
