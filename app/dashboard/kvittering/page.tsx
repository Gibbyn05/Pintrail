import type { Metadata } from "next";
import { getProfile, requireUser } from "@/lib/data";
import { getUi } from "@/lib/uiLang";
import { planItem, type Purchase } from "@/lib/receipt";
import { sendTestReceipt } from "./actions";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Receipt" : "Kvittering" };
}

// Forhåndsvisning av kvitteringen kjøperen får. Når betaling (Stripe) er på plass,
// vises den samme maskinen etter kjøpet, og kvitteringen sendes på e-post.
export default async function ReceiptPage({ searchParams }: { searchParams: Promise<{ plan?: string; period?: string; sent?: string }> }) {
  const sp = await searchParams;
  const { user } = await requireUser();
  const profile = await getProfile();
  const { lang } = await getUi();
  const en = lang === "en";
  const plan = sp.plan === "byra" ? "byra" : "solo";
  const period = sp.period === "year" ? "year" : "month";
  const purchase: Purchase = {
    order: "PT-DEMO",
    date: new Date().toISOString(),
    email: user.email ?? "",
    buyer: profile.studio_name || undefined,
    items: [planItem(plan, period, lang)],
    lang,
  };
  const link = (p: string, per: string, label: string) => (
    <a className={`chip${plan === p && period === per ? " is-on" : ""}`} href={`/dashboard/kvittering?plan=${p}&period=${per}`}>{label}</a>
  );
  return (
    <>
      <div className="page-head">
        <h1>{en ? "Receipt" : "Kvittering"}</h1>
      </div>
      <p className="muted" style={{ maxWidth: 560, marginTop: 0 }}>
        {en
          ? "Right after paying, buyers are sent to a page where the receipt prints, and the same receipt is emailed to them. Payment is not live yet, so this is a preview."
          : "Rett etter betalingen sendes kjøperen til en egen side der kvitteringen skrives ut, og den samme kvitteringen sendes på e-post. Betaling er ikke slått på ennå, så dette er en forhåndsvisning."}
      </p>
      <div className="rp-chips">
        {link("solo", "month", en ? "Solo, monthly" : "Solo, månedlig")}
        {link("solo", "year", en ? "Solo, yearly" : "Solo, årlig")}
        {link("byra", "month", en ? "Agency, monthly" : "Byrå, månedlig")}
        {link("byra", "year", en ? "Agency, yearly" : "Byrå, årlig")}
      </div>
      <div className="rp-send">
        <a className="btn btn-primary" href={`/betalt?demo=1&plan=${plan}&period=${period}`}>{en ? "Open the receipt page" : "Åpne kvitteringssiden"}</a>
      </div>
      <form action={sendTestReceipt} className="rp-send">
        <input type="hidden" name="plan" value={plan} />
        <input type="hidden" name="period" value={period} />
        <button className="btn" type="submit">{en ? "Email me this receipt" : "Send kvitteringen til meg på e-post"}</button>
        {sp.sent === "1" && <span className="muted">{en ? `Sent to ${purchase.email}.` : `Sendt til ${purchase.email}.`}</span>}
        {sp.sent === "0" && <span className="error">{en ? "Could not send the email." : "Klarte ikke å sende e-posten."}</span>}
      </form>
    </>
  );
}
