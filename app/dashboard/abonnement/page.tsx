import type { Metadata } from "next";
import { getWorkspace, activeProjectCount } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { planName, type Plan } from "@/lib/plans";
import { currencyFor, PRICES, SELLER } from "@/lib/receipt";
import { stripeConfigured } from "@/lib/stripe";
import RefreshOnFocus from "@/components/RefreshOnFocus";
import { ownSubscription } from "@/lib/billing";
import { changePlan, resumeSubscription } from "./actions";
import { ActionButton } from "@/components/ActionButton";
import PlanCards, { type PlanCardData } from "@/components/PlanCards";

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
  // Eksisterende abonnement beholder valutaen det ble kjøpt i; ellers følger den språket.
  const currency = sub?.currency ?? currencyFor(lang);
  const prices = PRICES[currency];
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
      {sp.oppsagt === "1" && !sub?.cancelAtPeriodEnd && <p className="ok" role="status" style={{ marginBottom: 20 }}>{en ? "Your plan is cancelled. Thanks for the feedback. It stays active until the period ends." : "Abonnementet er sagt opp. Takk for tilbakemeldingen. Det varer ut perioden du har betalt for."}</p>}
      {sp.oppsagt === "angret" && <p className="ok" role="status" style={{ marginBottom: 20 }}>{en ? "Great, your plan continues as before." : "Fint, abonnementet ditt fortsetter som før."}</p>}
      {sp.byttet === "1" && <p className="ok" role="status" style={{ marginBottom: 20 }}>{en ? "Your plan is changed. The difference is settled on your next invoice." : "Abonnementet er endret. Differansen gjøres opp forholdsmessig på neste faktura."}</p>}
      {sub?.cancelAtPeriodEnd && (
        <div className="notice-card" role="status">
          <span className="notice-icon" aria-hidden="true">
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="9" /><path d="M12 7v5l3 2" /></svg>
          </span>
          <div className="notice-body">
            <h2>{en ? `Your plan ends ${endDate ?? "when the period ends"}` : `Abonnementet avsluttes ${endDate ?? "når perioden er ute"}`}</h2>
            <p className="muted">
              {sp.oppsagt === "1" ? (en ? "Thanks for the feedback. " : "Takk for tilbakemeldingen. ") : ""}
              {en ? "Until then you keep everything in your plan. After that you're on Free." : "Frem til da beholder du alt i abonnementet. Etter det er du på Gratis."}
            </p>
          </div>
          <div className="notice-action">
            <ActionButton action={resumeSubscription} pendingText={en ? "Resuming…" : "Fortsetter …"} className="btn btn-primary btn-sm">{en ? "Keep my plan" : "Fortsett abonnementet"}</ActionButton>
          </div>
        </div>
      )}
      {ws.isOwner && pay && hasSub && (
        <div className="billing-bar">
          <RefreshOnFocus />
          <div className="billing-text">
            <strong>{en ? "Payment and invoices" : "Betaling og fakturaer"}</strong>
            <span className="muted small">{en ? "Change card, see invoices and receipts. Opens in a new tab." : "Bytt kort, se fakturaer og kvitteringer. Åpnes i ny fane."}</span>
          </div>
          <div className="row" style={{ gap: 10 }}>
            <form method="post" action="/api/stripe/portal" target="_blank" rel="noopener">
              <button className="btn btn-outline btn-sm">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><rect x="2" y="5" width="20" height="14" rx="2" /><path d="M2 10h20" /></svg>
                {en ? "Update card and invoices" : "Oppdater kort og fakturaer"}
              </button>
            </form>
            {sub && !sub.cancelAtPeriodEnd && <a className="btn btn-ghost btn-sm" href="/dashboard/abonnement/si-opp">{en ? "Cancel plan" : "Si opp abonnementet"}</a>}
          </div>
        </div>
      )}
      {!ws.isOwner && <p className="muted" style={{ marginBottom: 20 }}>{en ? "The team owner manages the plan." : "Eieren av teamet styrer abonnementet."}</p>}

      <PlanCards
        order={order}
        currentPlan={ws.ready ? ws.plan : null}
        defaultPeriod={sub?.period === "year" ? "year" : "month"}
        changeAction={changePlan}
        plans={order.map((p) => {
          const current = ws.ready && p === ws.plan;
          const paid = p === "free" ? null : prices[p];
          const canChange = ws.isOwner && p !== "free" && !!sub && !sub.cancelAtPeriodEnd;
          const canBuy = !current && ws.isOwner && !hasSub && p !== "free" && (!ws.ready || order.indexOf(p) > order.indexOf(ws.plan));
          const cta = canChange ? "change" : canBuy ? (pay ? "checkout" : "mail") : "none";
          const note = cta !== "none" ? undefined
            : p === "free" ? (en ? "No card needed. Always free." : "Trenger ikke kort. Alltid gratis.")
            : !ws.isOwner ? (en ? "Managed by the team owner." : "Styres av teameieren.")
            : current ? undefined
            : sub?.cancelAtPeriodEnd ? (en ? "Keep your plan first to change it." : "Fortsett abonnementet først for å endre det.")
            : undefined;
          return {
            id: p, name: planName(p, lang), features: FEATURES[p].map((f) => (en ? f.en : f.nb)),
            month: paid ? paid.month : 0, yearMonthly: paid ? paid.year / 12 : 0, yearTotal: paid ? paid.year : 0,
            current, cta, note, currentPeriod: current ? sub?.period : undefined,
          } satisfies PlanCardData;
        })}
        labels={{
          monthly: en ? "Monthly" : "Månedlig", yearly: en ? "Yearly" : "Årlig",
          perMonth: en ? "/mo" : "/mnd", currency: currency === "usd" ? "USD" : en ? "NOK" : "kr", locale: en ? "en-GB" : "nb-NO",
          free: en ? "Free forever" : "Gratis for alltid",
          yearlyBilled: currency === "usd" ? (en ? "${n} billed yearly" : "{n} USD faktureres årlig") : en ? "NOK {n} billed yearly" : "{n} kr faktureres årlig",
          badge: en ? "Your plan" : "Ditt abonnement", billingPeriod: en ? "Billing period" : "Betalingsperiode",
          current: en ? "Your current plan" : "Ditt nåværende abonnement",
          upgrade: en ? "Upgrade to {n}" : "Oppgrader til {n}",
          switchTo: en ? "Switch to {n}" : "Bytt til {n}",
          changePeriod: en ? "Change billing period" : "Bytt betalingsperiode",
          mailHref: mail,
        }}
      />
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
