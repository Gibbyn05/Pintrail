"use client";
import { useState } from "react";
import NumberFlow from "@number-flow/react";

export type PlanCardData = {
  id: "free" | "solo" | "byra";
  name: string;
  features: string[];
  /** Månedspris ved månedlig og ved årlig betaling (per måned), samt årssum. */
  month: number;
  yearMonthly: number;
  yearTotal: number;
  current: boolean;
  /** Hva som vises under kortet */
  cta: "none" | "change" | "checkout" | "mail";
  /** Rolle for «Ditt abonnement»-merket / hvilken periode som gjelder nå */
  currentPeriod?: "month" | "year";
  /** Kort notat under kortet når det ikke er noen knapp */
  note?: string;
};

type Labels = {
  monthly: string; yearly: string; perMonth: string; yearlyBilled: string; free: string;
  badge: string; billingPeriod: string; currency: "kr" | "NOK" | "USD";
  upgrade: string; switchTo: string; changePeriod: string; current: string;
  locale: string; mailHref: string;
};

// Plankort med månedlig/årlig-bryter, rullende priser og lik høyde på alle kort.
export default function PlanCards({
  plans, labels, defaultPeriod, changeAction, order, currentPlan,
}: {
  plans: PlanCardData[];
  labels: Labels;
  defaultPeriod: "month" | "year";
  changeAction: (form: FormData) => void | Promise<void>;
  order: string[];
  currentPlan: string | null;
}) {
  const [period, setPeriod] = useState<"month" | "year">(defaultPeriod);
  const [pop, setPop] = useState(0);
  const yearly = period === "year";
  const fmt = (n: number) => n.toLocaleString(labels.locale);

  return (
    <>
      <div className="period-switch" role="radiogroup" aria-label={labels.billingPeriod} data-period={period}>
        <span className="period-pill" aria-hidden="true" />
        <button type="button" role="radio" aria-checked={!yearly} className="period-opt" onClick={() => setPeriod("month")}>
          {labels.monthly}
        </button>
        <button
          type="button" role="radio" aria-checked={yearly}
          className="period-opt"
          onClick={() => { setPeriod("year"); setPop((n) => n + 1); }}
        >
          <span key={pop} className={`period-year${pop ? " is-pop" : ""}`}>
            {labels.yearly}
            <span className="period-save">−20 %</span>
          </span>
        </button>
      </div>

      <div className="plan-grid">
        {plans.map((p) => {
          const value = yearly ? p.yearMonthly : p.month;
          const samePeriod = p.current && p.currentPeriod === period;
          const target = order.indexOf(p.id);
          const cur = currentPlan ? order.indexOf(currentPlan) : -1;
          const verb = p.current ? labels.changePeriod : target > cur && cur >= 0 ? labels.upgrade.replace("{n}", p.name) : cur < 0 ? labels.upgrade.replace("{n}", p.name) : labels.switchTo.replace("{n}", p.name);
          return (
            <section key={p.id} className={`card plan-card${p.current ? " is-current" : ""}`}>
              <div className="spread">
                <h2>{p.name}</h2>
                {p.current && <span className="badge badge-done">{labels.badge}</span>}
              </div>
              <div>
                <p className="plan-price">
                  <NumberFlow
                    value={value}
                    locales={labels.locale}
                    format={{ maximumFractionDigits: 0 }}
                    prefix={labels.currency === "NOK" ? "NOK " : labels.currency === "USD" ? "$" : undefined}
                    suffix={labels.currency === "kr" ? " kr" : undefined}
                  />
                  <span className="muted small">{labels.perMonth}</span>
                </p>
                <p className="plan-billed muted small">
                  {p.id === "free" ? labels.free : yearly ? labels.yearlyBilled.replace("{n}", fmt(p.yearTotal)) : " "}
                </p>
              </div>
              <ul className="plan-list">
                {p.features.map((f) => <li key={f}>{f}</li>)}
              </ul>

              <div className="plan-foot">
                {p.cta === "change" && !samePeriod && (
                  <form action={changeAction}>
                    <input type="hidden" name="plan" value={p.id} />
                    <input type="hidden" name="period" value={period} />
                    <button className={`btn btn-sm plan-btn ${p.id === "byra" ? "btn-primary" : "btn-outline"}`}>{verb}</button>
                  </form>
                )}
                {p.cta === "checkout" && (
                  <form method="post" action="/api/stripe/checkout">
                    <input type="hidden" name="plan" value={p.id} />
                    <input type="hidden" name="period" value={period} />
                    <button className="btn btn-primary btn-sm plan-btn">{labels.upgrade.replace("{n}", p.name)}</button>
                  </form>
                )}
                {p.cta === "mail" && <a className="btn btn-outline btn-sm plan-btn" href={labels.mailHref}>{labels.upgrade.replace("{n}", p.name)}</a>}
                {p.current && (p.cta === "none" || samePeriod) && (
                  <button className="btn btn-outline btn-sm plan-btn" disabled>{labels.current}</button>
                )}
                {p.note && <p className="plan-note-foot muted small">{p.note}</p>}
              </div>
            </section>
          );
        })}
      </div>
    </>
  );
}
