import { NextResponse, type NextRequest } from "next/server";
import { getWorkspace } from "@/lib/workspace";
import { env } from "@/lib/env";
import { stripe, stripeConfigured } from "@/lib/stripe";
import { admin } from "@/lib/supabase/admin";

// Stripes kundeportal: bytte plan, endre kort, se fakturaer og si opp.
export async function POST(req: NextRequest) {
  const back = (q = "") => NextResponse.redirect(new URL(`/dashboard/abonnement${q}`, env.appUrl()), 303);
  const origin = req.headers.get("origin");
  if (origin && origin !== new URL(env.appUrl()).origin && origin !== req.nextUrl.origin) return new NextResponse(null, { status: 403 });
  const ws = await getWorkspace();
  if (!ws.isOwner || !stripeConfigured()) return back("?betaling=feil");
  const { data } = await admin().from("profiles").select("stripe_customer_id").eq("id", ws.ownerId).maybeSingle();
  const customer = (data as { stripe_customer_id?: string | null } | null)?.stripe_customer_id;
  if (!customer) return back("?betaling=feil");
  try {
    const session = await stripe<{ url: string }>("/billing_portal/sessions", {
      customer,
      return_url: `${env.appUrl()}/dashboard/abonnement`,
      ...(process.env.STRIPE_PORTAL_CONFIG ? { configuration: process.env.STRIPE_PORTAL_CONFIG } : {}),
    });
    return NextResponse.redirect(session.url, 303);
  } catch (e) {
    console.error("portal", e);
    return back("?betaling=portal");
  }
}
