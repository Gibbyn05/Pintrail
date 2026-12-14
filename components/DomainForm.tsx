"use client";
import { useActionState, useState, useTransition } from "react";
import { checkDomain, saveDomain, type DomainState } from "@/app/dashboard/settings/domain-actions";
import type { Lang } from "@/lib/types";

export function DomainForm({ lang, domain, verified, target }: { lang: Lang; domain: string | null; verified: boolean; target: string }) {
  const en = lang === "en";
  const [state, action, pending] = useActionState<DomainState, FormData>(saveDomain, {});
  const [check, setCheck] = useState<DomainState>({});
  const [checking, start] = useTransition();
  const sub = domain ? domain.split(".")[0] : "kunde";
  return (
    <div className="stack" style={{ maxWidth: 560 }}>
      <form action={action} className="stack-sm">
        <label className="field">
          <span>{en ? "Domain for the client portal" : "Domene for kundeportalen"}</span>
          <div className="row" style={{ flexWrap: "nowrap" }}>
            <input className="input" name="domain" defaultValue={domain ?? ""} placeholder={en ? "client.youragency.com" : "kunde.dittbyra.no"} style={{ flex: 1 }} />
            <button className="btn btn-outline" disabled={pending}>{pending ? (en ? "Saving …" : "Lagrer …") : en ? "Save" : "Lagre"}</button>
          </div>
          <span className="hint">{en ? "Use a subdomain that isn't used for anything else, like client.youragency.com. Leave empty to use pintrail.io." : "Bruk et underdomene som ikke brukes til noe annet, som kunde.dittbyra.no. La feltet stå tomt for å bruke pintrail.io."}</span>
        </label>
        {state.error && <p className="error" role="alert">{state.error}</p>}
        {state.ok && <p className="ok" role="status">{state.ok}</p>}
      </form>
      {domain && (
        <div className="card-flat stack-sm">
          <div className="spread">
            <strong>{domain}</strong>
            <span className={`badge${verified ? " badge-done" : " badge-extra"}`}>{verified ? (en ? "Active" : "Aktivt") : en ? "Waiting for DNS" : "Venter på DNS"}</span>
          </div>
          <p className="small muted">{en ? "Add this record where you manage DNS for the domain:" : "Legg inn denne oppføringen der du styrer DNS for domenet:"}</p>
          <table className="dns">
            <thead><tr><th>{en ? "Type" : "Type"}</th><th>{en ? "Name" : "Navn"}</th><th>{en ? "Value" : "Verdi"}</th></tr></thead>
            <tbody><tr><td>CNAME</td><td>{sub}</td><td>{target}</td></tr></tbody>
          </table>
          <div className="row">
            <button type="button" className="btn btn-outline btn-sm" disabled={checking} onClick={() => start(async () => setCheck(await checkDomain()))}>
              {checking ? (en ? "Checking …" : "Sjekker …") : en ? "Check domain" : "Sjekk domenet"}
            </button>
            {check.error && <span className="error">{check.error}</span>}
            {check.ok && <span className="ok">{check.ok}</span>}
          </div>
        </div>
      )}
    </div>
  );
}
