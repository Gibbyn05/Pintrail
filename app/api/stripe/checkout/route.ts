import { NextResponse, type NextRequest } from "next/server";
import { getWorkspace } from "@/lib/workspace";
import { env } from "@/lib/env";
import { priceId, stripe, stripeConfigured } from "@/lib/stripe";
import { admin } from "@/lib/supabase/admin";
import { currencyFor, SELLER } from "@/lib/receipt";
import { getUiLang } from "@/lib/uiLang";

// Starter betaling (Stripe Checkout) for Solo eller Byrå, månedlig eller årlig.
export async function POST(req: NextRequest) {
  const back = (q = "") => NextResponse.redirect(new URL(`/dashboard/abonnement${q}`, env.appUrl()), 303);
  // Bare skjemaer fra Pintrail selv
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(env.appUrl()).origin && origin !== req.nextUrl.origin) return new NextResponse(null, { status: 403 });
  const ws = await getWorkspace();
  if (!ws.isOwner || !stripeConfigured()) return back("?betaling=feil");

  const form = await req.formData();
  const plan = form.get("plan") === "byra" ? "byra" : form.get("plan") === "solo" ? "solo" : null;
  const period = form.get("period") === "year" ? "year" : "month";
  if (!plan) return back("?betaling=feil");

  try {
    const price = await priceId(plan, period);
    if (!price) return back("?betaling=feil");
    // Samme språk som abonnementssiden viser prisene på (appens språkvalg), ikke profilens standardspråk
    const en = (await getUiLang()) === "en";
    const meta = { owner_id: ws.ownerId, plan, period, lang: en ? "en" : "nb" };
    const { data: prof } = await admin().from("profiles").select("stripe_customer_id").eq("id", ws.ownerId).maybeSingle();
    const customer = (prof as { stripe_customer_id?: string | null } | null)?.stripe_customer_id;
    // Dollar på engelsk, kroner på norsk. En kunde som alt har betalt i en valuta, beholder den.
    let currency: string = currencyFor(en ? "en" : "nb");
    if (customer) {
      const c = await stripe<{ currency?: string | null }>(`/customers/${customer}`, {}, "GET");
      if (c.currency) currency = c.currency;
    }
    const session = await stripe<{ url: string }>("/checkout/sessions", {
      mode: "subscription",
      currency,
      line_items: [{ price, quantity: 1 }],
      client_reference_id: ws.ownerId,
      ...(customer ? { customer } : { customer_email: ws.email }),
      metadata: meta,
      subscription_data: { metadata: meta },
      locale: en ? "en" : "nb",
      allow_promotion_codes: "true",
      // Tekst på betalingssiden: trygghet rett ved knappen
      custom_text: {
        submit: { message: en ? "Cancel any time under Subscription in Pintrail. Your plan stays active until the period ends." : "Du kan si opp når som helst under Abonnement i Pintrail. Planen varer ut perioden du har betalt for." },
        after_submit: { message: en ? `Questions? Write to ${SELLER.contact}.` : `Spørsmål? Skriv til ${SELLER.contact}.` },
      },
      success_url: `${env.appUrl()}/betalt?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${env.appUrl()}/dashboard/abonnement?betaling=avbrutt`,
    });
    return NextResponse.redirect(session.url, 303);
  } catch (e) {
    console.error("checkout", e);
    return back("?betaling=feil");
  }
}
