import type { Metadata } from "next";
import { getWorkspace, activeProjectCount } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { planName, type Plan } from "@/lib/plans";
import { SELLER } from "@/lib/receipt";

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

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ grense?: string }> }) {
  const sp = await searchParams;
  const ws = await getWorkspace();
  const { lang } = await getUi();
  const en = lang === "en";
  const active = await activeProjectCount(ws.ownerId);
  const order: Plan[] = ["free", "solo", "byra"];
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
              {!current && ws.isOwner && (!ws.ready || order.indexOf(p) > order.indexOf(ws.plan)) && p !== "free" && (
                <a className="btn btn-outline btn-sm" href={mail}>{en ? `Upgrade to ${planName(p, lang)}` : `Oppgrader til ${planName(p, lang)}`}</a>
              )}
            </section>
          );
        })}
      </div>
      <p className="muted small" style={{ marginTop: 20, maxWidth: 640 }}>
        {en
          ? `Card payment opens soon. Until then, email ${SELLER.contact} and we'll upgrade your account. Save 20% when billed yearly.`
          : `Kortbetaling åpner snart. Frem til da sender du en e-post til ${SELLER.contact}, så oppgraderer vi kontoen din. Spar 20 % med årlig betaling.`}
      </p>
    </>
  );
}
