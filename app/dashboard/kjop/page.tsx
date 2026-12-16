import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { planName } from "@/lib/plans";
import AutoSubmit from "./AutoSubmit";

export const metadata: Metadata = { robots: { index: false } };

// Mål for «Velg Solo/Byrå» på prissiden. Etter innlogging/registrering sendes kunden rett til betaling for valgt pakke.
export default async function BuyPage({ searchParams }: { searchParams: Promise<{ plan?: string; period?: string }> }) {
  const sp = await searchParams;
  const plan = sp.plan === "byra" ? "byra" : sp.plan === "solo" ? "solo" : null;
  const period = sp.period === "year" ? "year" : "month";
  const ws = await getWorkspace();
  // Har du allerede en betalt pakke, byttes den under Abonnement.
  if (!plan || !ws.isOwner || ws.plan !== "free") redirect("/dashboard/abonnement");
  const { lang } = await getUi();
  const en = lang === "en";
  const name = planName(plan, lang);
  return (
    <div className="stack" style={{ maxWidth: 480 }}>
      <h1>{en ? `Continue to payment for ${name}` : `Går videre til betaling for ${name}`}</h1>
      <p className="muted">{en ? "You are taken to Stripe to pay securely by card. If nothing happens, press the button." : "Du sendes til Stripe for trygg kortbetaling. Skjer det ikke noe, trykk på knappen."}</p>
      <AutoSubmit plan={plan} period={period} label={en ? `Pay for ${name}` : `Betal for ${name}`} />
    </div>
  );
}
