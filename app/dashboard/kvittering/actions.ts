"use server";

import { redirect } from "next/navigation";
import { getProfile, requireUser } from "@/lib/data";
import { getUiLang } from "@/lib/uiLang";
import { planItem } from "@/lib/receipt";
import { sendPurchaseReceipt } from "@/lib/receipts";

// Sender en prøvekvittering til den innloggede, så man ser e-posten kjøperen får.
export async function sendTestReceipt(form: FormData) {
  const { user } = await requireUser();
  const profile = await getProfile();
  const lang = await getUiLang();
  const plan = form.get("plan") === "byra" ? "byra" : "solo";
  const period = form.get("period") === "year" ? "year" : "month";
  const ok = user.email
    ? await sendPurchaseReceipt({ order: "PT-DEMO", date: new Date().toISOString(), email: user.email, buyer: profile.studio_name || undefined, items: [planItem(plan, period, lang)], lang })
    : false;
  redirect(`/dashboard/kvittering?plan=${plan}&period=${period}&sent=${ok ? 1 : 0}`);
}
