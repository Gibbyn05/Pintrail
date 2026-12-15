import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Logo } from "@/components/Logo";
import ReceiptPrinter from "@/components/ui/receipt-printer";
import { getProfile, requireUser } from "@/lib/data";
import { planItem, type Purchase } from "@/lib/receipt";
import { purchaseFromCheckout } from "@/lib/receipts";
import { getUi } from "@/lib/uiLang";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Payment complete" : "Betalingen er gjennomført", robots: { index: false } };
}

// Hit sendes kjøperen rett etter betalingen (Stripe: success_url = /betalt?session_id={CHECKOUT_SESSION_ID}).
// Kvitteringen skrives ut her, og den samme kvitteringen sendes på e-post fra betalingen.
// ?demo=1&plan=solo&period=month viser en forhåndsvisning før betaling er slått på.
export default async function PaidPage({ searchParams }: { searchParams: Promise<{ session_id?: string; demo?: string; plan?: string; period?: string }> }) {
  const sp = await searchParams;
  const { user } = await requireUser();
  const { lang } = await getUi();
  const en = lang === "en";
  const demo = sp.demo === "1";

  let purchase: Purchase | null = null;
  if (sp.session_id) purchase = await purchaseFromCheckout(sp.session_id, user.id);
  else if (demo) {
    const profile = await getProfile();
    purchase = {
      order: "PT-DEMO",
      date: new Date().toISOString(),
      email: user.email ?? "",
      buyer: profile.studio_name || undefined,
      items: [planItem(sp.plan === "byra" ? "byra" : "solo", sp.period === "year" ? "year" : "month", lang)],
      lang,
    };
  } else redirect("/dashboard");

  return (
    <main className="paid">
      <div className="paid__top"><Logo href="/dashboard" /></div>
      <div className="paid__main">
        {demo && <span className="paid__note">{en ? "Preview – no payment was made" : "Forhåndsvisning – ingen betaling er gjennomført"}</span>}
        {purchase ? (
          <>
            <h1>{en ? "Payment complete" : "Betalingen er gjennomført"}</h1>
            <p className="paid__lede">
              {en ? `Thank you! Your receipt is printing below, and a copy has been sent to ${purchase.email}.` : `Takk! Kvitteringen skrives ut under, og en kopi er sendt til ${purchase.email}.`}
            </p>
            <ReceiptPrinter purchase={purchase} />
          </>
        ) : (
          <>
            <h1>{en ? "We couldn't find the payment yet" : "Vi finner ikke betalingen ennå"}</h1>
            <p className="paid__lede">
              {en ? "It can take a minute. The receipt will also arrive by email. Contact us if it doesn't show up." : "Det kan ta et minutt. Kvitteringen kommer også på e-post. Ta kontakt om den ikke dukker opp."}
            </p>
          </>
        )}
        <a className="btn btn-primary paid__next" href="/dashboard">{en ? "Go to Pintrail" : "Gå til Pintrail"}</a>
      </div>
    </main>
  );
}
