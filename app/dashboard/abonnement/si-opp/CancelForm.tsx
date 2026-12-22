"use client";
import { useActionState } from "react";
import { cancelSubscription, type BillingState } from "../actions";
import type { Lang } from "@/lib/types";

const REASONS: Record<string, { nb: string; en: string }> = {
  too_expensive: { nb: "Det er for dyrt", en: "It's too expensive" },
  missing_features: { nb: "Det mangler funksjoner jeg trenger", en: "It's missing features I need" },
  switched_service: { nb: "Jeg bytter til en annen tjeneste", en: "I'm switching to another service" },
  unused: { nb: "Jeg bruker det ikke nok", en: "I don't use it enough" },
  too_complex: { nb: "Det er for komplisert", en: "It's too complicated" },
  low_quality: { nb: "Kvaliteten er ikke god nok", en: "The quality isn't good enough" },
  customer_service: { nb: "Jeg er misfornøyd med kundeservicen", en: "I'm unhappy with customer service" },
  other: { nb: "Annet", en: "Something else" },
};

export function CancelForm({ lang, renews }: { lang: Lang; renews?: string | null }) {
  const en = lang === "en";
  const [state, action, pending] = useActionState<BillingState, FormData>(cancelSubscription, {});
  const until = renews ? new Date(renews).toLocaleDateString(en ? "en-US" : "nb-NO") : null;
  return (
    <form action={action} className="stack" style={{ maxWidth: 560 }}>
      <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="stack-sm">
        <legend className="sr">{en ? "Reason for cancelling" : "Årsak til oppsigelsen"}</legend>
        {Object.entries(REASONS).map(([key, label]) => (
          <label key={key} className="row small" style={{ gap: 8 }}>
            <input type="radio" name="reason" value={key} required />
            <span>{en ? label.en : label.nb}</span>
          </label>
        ))}
      </fieldset>
      <label className="field">
        <span>{en ? "Anything else you'd like to tell us? (optional)" : "Vil du fortelle oss mer? (valgfritt)"}</span>
        <textarea className="input" name="comment" rows={4} maxLength={1000} />
      </label>
      {state.error && <p className="error" role="alert">{state.error}</p>}
      <div className="row" style={{ gap: 12 }}>
        <button className="btn btn-primary btn-sm" disabled={pending}>
          {pending ? (en ? "Cancelling…" : "Sier opp …") : until ? (en ? `Cancel, active until ${until}` : `Si opp, aktivt til ${until}`) : (en ? "Cancel plan" : "Si opp abonnementet")}
        </button>
        <a className="btn btn-outline btn-sm" href="/dashboard/abonnement">{en ? "Keep my plan" : "Behold abonnementet"}</a>
      </div>
    </form>
  );
}
