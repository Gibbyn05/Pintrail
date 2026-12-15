"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getWorkspace } from "@/lib/workspace";
import { admin } from "@/lib/supabase/admin";
import { priceId, stripe, stripeConfigured } from "@/lib/stripe";
import { applySubscription, CANCEL_REASONS, getSubscription, recordCancellation } from "@/lib/billing";
import { getUi } from "@/lib/uiLang";

export type BillingState = { error?: string };

// Bare eieren av teamet styrer abonnementet. Returnerer abonnement-ID-en, eller en feilmelding.
async function ownerSubscriptionId(): Promise<{ id: string } | { error: string }> {
  const { lang } = await getUi();
  const en = lang === "en";
  const ws = await getWorkspace();
  if (!ws.isOwner) return { error: en ? "Only the team owner can manage the plan." : "Bare eieren av teamet kan styre abonnementet." };
  if (!stripeConfigured()) return { error: en ? "Payment is not set up." : "Betaling er ikke satt opp." };
  const { data } = await admin().from("profiles").select("stripe_subscription_id").eq("id", ws.ownerId).maybeSingle();
  const id = (data as { stripe_subscription_id?: string | null } | null)?.stripe_subscription_id;
  if (!id) return { error: en ? "No active subscription found." : "Fant ikke noe aktivt abonnement." };
  return { id };
}

const failed = async () => {
  const { lang } = await getUi();
  return { error: lang === "en" ? "Something went wrong. Try again, or contact us." : "Noe gikk galt. Prøv igjen, eller ta kontakt." };
};

// «Hvorfor forlot du oss?»: setter abonnementet til å avsluttes ved periodens slutt og lagrer årsaken.
export async function cancelSubscription(_prev: BillingState, form: FormData): Promise<BillingState> {
  const s = await ownerSubscriptionId();
  if ("error" in s) return s;
  const reason = String(form.get("reason") ?? "");
  const feedback = (CANCEL_REASONS as readonly string[]).includes(reason) ? reason : null;
  const comment = String(form.get("comment") ?? "").trim().slice(0, 1000);
  try {
    const sub = await stripe<any>(`/subscriptions/${s.id}`, {
      cancel_at_period_end: "true",
      ...(feedback ? { "cancellation_details[feedback]": feedback } : {}),
      ...(comment ? { "cancellation_details[comment]": comment } : {}),
    });
    await recordCancellation(sub); // webhooken gjør det samme; raden er unik per abonnement
  } catch (e) {
    console.error("cancelSubscription", e);
    return failed();
  }
  revalidatePath("/dashboard/abonnement");
  redirect("/dashboard/abonnement?oppsagt=1");
}

// Angrer en oppsigelse så lenge perioden ikke er ute.
export async function resumeSubscription(): Promise<BillingState> {
  const s = await ownerSubscriptionId();
  if ("error" in s) return s;
  try {
    await stripe(`/subscriptions/${s.id}`, { cancel_at_period_end: "false" });
  } catch (e) {
    console.error("resumeSubscription", e);
    return failed();
  }
  revalidatePath("/dashboard/abonnement");
  redirect("/dashboard/abonnement?oppsagt=angret");
}

// Bytter plan og/eller periode på det eksisterende abonnementet (forholdsmessig oppgjør).
export async function changePlan(form: FormData): Promise<void> {
  const s = await ownerSubscriptionId();
  if ("error" in s) redirect("/dashboard/abonnement?betaling=feil");
  const ws = await getWorkspace();
  const plan = form.get("plan") === "byra" ? "byra" : form.get("plan") === "solo" ? "solo" : null;
  const period = form.get("period") === "year" ? "year" : "month";
  if (!plan) redirect("/dashboard/abonnement?betaling=feil");
  let ok = false;
  try {
    const price = await priceId(plan, period);
    const current = await getSubscription(s.id);
    const item = current.items?.data?.[0] as { id?: string } | undefined;
    if (price && item?.id) {
      const sub = await stripe<any>(`/subscriptions/${s.id}`, {
        items: [{ id: item.id, price }],
        proration_behavior: "create_prorations",
        payment_behavior: "error_if_incomplete",
        metadata: { plan, period, owner_id: ws.ownerId },
      });
      await applySubscription(await getSubscription(sub.id), ws.ownerId);
      ok = true;
    }
  } catch (e) {
    console.error("changePlan", e);
  }
  revalidatePath("/dashboard", "layout");
  redirect(`/dashboard/abonnement?${ok ? "byttet=1" : "betaling=bytte"}`);
}
