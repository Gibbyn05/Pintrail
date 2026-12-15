import type { Metadata } from "next";
import { getWorkspace, activeProjectCount } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { planName, type Plan } from "@/lib/plans";
import { PLAN_PRICES, SELLER } from "@/lib/receipt";
import { stripeConfigured } from "@/lib/stripe";
import RefreshOnFocus from "@/components/RefreshOnFocus";
import { ownSubscription } from "@/lib/billing";
import { changePlan, resumeSubscription } from "./actions";
import { ActionButton } from "@/components/ActionButton";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Plan" : "Abonnement" };
}

const FEATURES: Record<Plan, { nb: string; en: string }[]> = {
  free: [
    { nb: "1 aktivt prosjekt", en: "1 active project" },
    { nb: "Ubegrenset med kunder og kommentarer", en: "Unlimited clients and comments" },
    { nb: "Kommentarpanel, innsamling og godkjenning", en: "Comment panel, content collection and approval" },
    { nb: "«Laget med Pintrail» i kundeportalen", en: "“Made with Pintrail” in the client portal" },
  ],
  solo: [
    { nb: "10 aktive prosjekter", en: "10 active projects" },
    { nb: "Egen logo i kundeportalen, e-poster og PDF", en: "Your logo in the client portal, emails and PDF" },
    { nb: "Påminnelser og PDF-kvittering for godkjenning", en: "Reminders and PDF approval receipts" },
    { nb: "Alt i Gratis", en: "Everything in Free" },
  ],
  byra: [
    { nb: "Ubegrenset med aktive prosjekter", en: "Unlimited active projects" },
    { nb: "Team: opptil 5 personer med invitasjon", en: "Team: up to 5 people by invitation" },
    { nb: "Eget domene, f.eks. kunde.dittbyra.no", en: "Your own domain, e.g. client.youragency.com" },
    { nb: "Uten «Laget med Pintrail»", en: "No “Made with Pintrail”" },
    { nb: "Alt i Solo", en: "Everything in Solo" },
  ],
};
const PRICE: Record<Plan, number> = { free: 0, solo: 199, byra: 499 };

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ grense?: string; betaling?: string; oppsagt?: string; byttet?: string }> }) {
  const sp = await searchParams;
  const ws = await getWorkspace();
  const { lang } = await getUi();
  const en = lang === "en";
  const active = await activeProjectCount(ws.ownerId);
  const order: Plan[] = ["free", "solo", "byra"];
  const pay = stripeConfigured();
  const hasSub = !!ws.profile.stripe_customer_id;
  const sub = ws.isOwner && pay ? await ownSubscription(ws.profile.stripe_subscription_id) : null;
  const endDate = sub?.periodEnd ? new Date(sub.periodEnd).toLocaleDateString(en ? "en-GB" : "nb-NO") : null;
  const mail = `mailto:${SELLER.contact}?subject=${encodeURIComponent(en ? "Upgrade Pintrail" : "Oppgradere Pintrail")}`;

  return (
    <>
      <div className="page-head">
        <div className="stack-sm">
          <h1>{en ? "Plan" : "Abonnement"}</h1>
          <p className="muted small">
            {en ? "Current plan:" : "Nåværende abonnement:"} <strong>{ws.ready ? planName(ws.plan, lang) : "–"}</strong>
            {Number.isFinite(ws.limits.projects) ? ` · ${en ? `${active} of ${ws.limits.projects} active projects` : `${active} av ${ws.limits.projects} aktive prosjekter`}` : ` · ${en ? `${active} active projects` : `${active} aktive prosjekter`}`}
            {ws.profile.plan_renews_at && ` · ${en ? "Renews" : "Fornyes"} ${new Date(ws.profile.plan_renews_at).toLocaleDateString(en ? "en-GB" : "nb-NO")}`}
          </p>
        </div>
      </div>

      {sp.grense === "1" && (
        <p className="error" role="alert" style={{ marginBottom: 20 }}>
          {en ? "You've reached the number of active projects in your plan. Archive a project or upgrade." : "Du har nådd antallet aktive prosjekter i abonnementet ditt. Arkiver et prosjekt eller oppgrader."}
        </p>
      )}
      {sp.betaling === "avbrutt" && <p className="muted" style={{ marginBottom: 20 }}>{en ? "The payment was cancelled. Nothing was charged." : "Betalingen ble avbrutt. Ingenting er trukket."}</p>}
      {(sp.betaling === "feil" || sp.betaling === "portal" || sp.betaling === "bytte") && (
        <p className="error" role="alert" style={{ marginBottom: 20 }}>
          {sp.betaling === "bytte"
            ? (en ? "Could not change plan. Your card may have been declined. Check your card, or contact us." : "Kunne ikke bytte plan. Kortet kan ha blitt avvist. Sjekk kortet, eller ta kontakt.")
            : sp.betaling === "portal"
            ? (en ? "Could not open subscription management. Try again, or contact us." : "Kunne ikke åpne administrasjon av abonnementet. Prøv igjen, eller ta kontakt.")
            : (en ? "Could not start the payment. Try again, or contact us." : "Kunne ikke starte betalingen. Prøv igjen, eller ta kontakt.")}
        </p>
      )}
      {sp.oppsagt === "1" && <p className="ok" role="status" style={{ marginBottom: 20 }}>{en ? "Your plan is cancelled. Thanks for the feedback. It stays active until the period ends." : "Abonnementet er sagt opp. Takk for tilbakemeldingen. Det varer ut perioden du har betalt for."}</p>}
      {sp.oppsagt === "angret" && <p className="ok" role="status" style={{ marginBottom: 20 }}>{en ? "Great, your plan continues as before." : "Fint, abonnementet ditt fortsetter som før."}</p>}
      {sp.byttet === "1" && <p className="ok" role="status" style={{ marginBottom: 20 }}>{en ? "Your plan is changed. The difference is settled on your next invoice." : "Abonnementet er endret. Differansen gjøres opp forholdsmessig på neste faktura."}</p>}
      {sub?.cancelAtPeriodEnd && (
        <div className="card" style={{ marginBottom: 20 }}>
          <p>{en ? `Your plan is cancelled and ends ${endDate ?? "when the period ends"}. After that you're on Free.` : `Abonnementet er sagt opp og avsluttes ${endDate ?? "når perioden er ute"}. Etter det er du på Gratis.`}</p>
          <ActionButton action={resumeSubscription} pendingText={en ? "Resuming…" : "Fortsetter …"}>{en ? "Keep my plan" : "Fortsett abonnementet"}</ActionButton>
        </div>
      )}
      {ws.isOwner && pay && hasSub && (
        <div className="row" style={{ gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
          <RefreshOnFocus />
          <form method="post" action="/api/stripe/portal" target="_blank" rel="noopener">
            <button className="btn btn-outline btn-sm">{en ? "Update card and invoices" : "Oppdater kort og fakturaer"}</button>
          </form>
          {sub && !sub.cancelAtPeriodEnd && <a className="btn btn-outline btn-sm" href="/dashboard/abonnement/si-opp">{en ? "Cancel plan" : "Si opp abonnementet"}</a>}
        </div>
      )}
      {!ws.isOwner && <p className="muted" style={{ marginBottom: 20 }}>{en ? "The team owner manages the plan." : "Eieren av teamet styrer abonnementet."}</p>}

      <div className="plan-grid">
        {order.map((p) => {
          const current = ws.ready && p === ws.plan;
          return (
            <section key={p} className={`card plan-card${current ? " is-current" : ""}`}>
              <div className="spread">
                <h2>{planName(p, lang)}</h2>
                {current && <span className="badge badge-done">{en ? "Your plan" : "Ditt abonnement"}</span>}
              </div>
              <p className="plan-price">{en ? `NOK ${PRICE[p]}` : `${PRICE[p]} kr`}<span className="muted small">{en ? "/mo" : "/mnd"}</span></p>
              <ul className="plan-list">
                {FEATURES[p].map((f) => <li key={f.nb}>{en ? f.en : f.nb}</li>)}
              </ul>
              {ws.isOwner && p !== "free" && sub && !sub.cancelAtPeriodEnd && (
                <form action={changePlan} className="stack-sm" style={{ gap: 10 }}>
                  <input type="hidden" name="plan" value={p} />
                  <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="stack-sm">
                    <legend className="sr">{en ? "Billing period" : "Betalingsperiode"}</legend>
                    {(["month", "year"] as const).map((per) => (
                      <label key={per} className="row small" style={{ gap: 8 }}>
                        <input type="radio" name="period" value={per} defaultChecked={per === sub.period} />
                        <span>{per === "month"
                          ? (en ? `Monthly, NOK ${PLAN_PRICES[p as "solo" | "byra"].month}/mo` : `Månedlig, ${PLAN_PRICES[p as "solo" | "byra"].month} kr/mnd`)
                          : (en ? `Yearly, NOK ${PLAN_PRICES[p as "solo" | "byra"].year} (save 20%)` : `Årlig, ${PLAN_PRICES[p as "solo" | "byra"].year} kr (spar 20 %)`)}</span>
                      </label>
                    ))}
                  </fieldset>
                  <button className="btn btn-outline btn-sm">
                    {current ? (en ? "Change billing period" : "Bytt betalingsperiode") : order.indexOf(p) > order.indexOf(ws.plan) ? (en ? `Upgrade to ${planName(p, lang)}` : `Oppgrader til ${planName(p, lang)}`) : (en ? `Switch to ${planName(p, lang)}` : `Bytt til ${planName(p, lang)}`)}
                  </button>
                </form>
              )}
              {!current && ws.isOwner && !hasSub && p !== "free" && (!ws.ready || order.indexOf(p) > order.indexOf(ws.plan)) && (
                pay ? (
                  <form method="post" action="/api/stripe/checkout" className="stack-sm" style={{ gap: 10 }}>
                    <input type="hidden" name="plan" value={p} />
                    <fieldset style={{ border: 0, padding: 0, margin: 0 }} className="stack-sm">
                      <legend className="sr">{en ? "Billing period" : "Betalingsperiode"}</legend>
                      <label className="row small" style={{ gap: 8 }}>
                        <input type="radio" name="period" value="month" defaultChecked />
                        <span>{en ? `Monthly, NOK ${PLAN_PRICES[p].month}/mo` : `Månedlig, ${PLAN_PRICES[p].month} kr/mnd`}</span>
                      </label>
                      <label className="row small" style={{ gap: 8 }}>
                        <input type="radio" name="period" value="year" />
                        <span>{en ? `Yearly, NOK ${PLAN_PRICES[p].year} (save 20%)` : `Årlig, ${PLAN_PRICES[p].year} kr (spar 20 %)`}</span>
                      </label>
                    </fieldset>
                    <button className="btn btn-primary btn-sm">{en ? `Upgrade to ${planName(p, lang)}` : `Oppgrader til ${planName(p, lang)}`}</button>
                  </form>
                ) : (
                  <a className="btn btn-outline btn-sm" href={mail}>{en ? `Upgrade to ${planName(p, lang)}` : `Oppgrader til ${planName(p, lang)}`}</a>
                )
              )}
            </section>
          );
        })}
      </div>
      <p className="muted small" style={{ marginTop: 20, maxWidth: 640 }}>
        {pay
          ? (en ? "Payment by card via Stripe. Save 20% when billed yearly. You can cancel any time." : "Betaling med kort via Stripe. Spar 20 % med årlig betaling. Du kan si opp når som helst.")
          : en
          ? `Card payment opens soon. Until then, email ${SELLER.contact} and we'll upgrade your account. Save 20% when billed yearly.`
          : `Kortbetaling åpner snart. Frem til da sender du en e-post til ${SELLER.contact}, så oppgraderer vi kontoen din. Spar 20 % med årlig betaling.`}
      </p>
    </>
  );
}
