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

// Henter kjøpet fra betalingen når kjøperen sendes tilbake til /betalt?session_id=…
// Stripe er ikke koblet på ennå. Da hentes Checkout-økten her (beløp, plan, e-post),
// og kvitteringsnummeret lages fra betalingen.
export async function purchaseFromCheckout(sessionId: string): Promise<Purchase | null> {
  void sessionId;
  return null;
}
