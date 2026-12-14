import "server-only";
import { createElement } from "react";
import { PurchaseReceipt } from "@/emails/templates";
import { sendEmail } from "./email";
import { env } from "./env";
import { money, receiptText, SELLER, total, type Purchase } from "./receipt";

// Sender kvitteringen på e-post. Kalles fra betalingen (Stripe-webhook) når den er på plass.
export async function sendPurchaseReceipt(purchase: Purchase): Promise<boolean> {
  const t = receiptText[purchase.lang];
  return sendEmail({
    to: purchase.email,
    subject: `${t.order} ${purchase.order} – Pintrail (${money(total(purchase.items), purchase.lang)})`,
    react: createElement(PurchaseReceipt, { purchase, url: `${env.appUrl()}/dashboard` }),
    replyTo: SELLER.contact,
  });
}
