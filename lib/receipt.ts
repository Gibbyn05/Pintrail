import type { Lang } from "./types";

// Et kjøp i Pintrail, slik det vises på kvitteringen og i e-posten.
// Nerlandsrem Systems er ikke MVA-registrert, så kvitteringen har ingen MVA-linje.
export type Currency = "nok" | "usd";
export type ReceiptItem = { name: string; quantity: number; price: number };

export type Purchase = {
  order: string; // kvitteringsnummer, f.eks. «PT-1042»
  date: string; // ISO-tidspunkt
  email: string; // kjøperens e-post
  buyer?: string; // firmanavnet
  items: ReceiptItem[];
  lang: Lang;
  currency?: Currency; // valutaen kjøpet ble betalt i (standard NOK)
};

export const SELLER = { name: "Nerlandsrem Systems", orgNo: "938 135 371", brand: "Pintrail", contact: "privacy@pintrail.io" };

// Priser per valuta. Må være lik beløpene i Stripe (lookup keys pintrail_solo_month osv.).
export const PRICES = {
  nok: { solo: { month: 199, year: 159 * 12 }, byra: { month: 499, year: 399 * 12 } },
  usd: { solo: { month: 19, year: 15 * 12 }, byra: { month: 49, year: 39 * 12 } },
} as const;
export const PLAN_PRICES = PRICES.nok;

// Engelsk side betaler i dollar, norsk i kroner.
export const currencyFor = (lang: Lang): Currency => (lang === "en" ? "usd" : "nok");

// Kvitteringens språk: språket appen var satt til da kjøpet ble gjort (lagret på betalingen som «lang»).
// Eldre betalinger mangler det; der følger språket valutaen, som ble valgt ut fra det samme språket.
export const receiptLang = (metaLang: unknown, currency: Currency): Lang =>
  metaLang === "en" || metaLang === "nb" ? metaLang : currency === "usd" ? "en" : "nb";

export function planItem(plan: keyof typeof PLAN_PRICES, period: "month" | "year", lang: Lang, currency: Currency = "nok"): ReceiptItem {
  const name = plan === "solo" ? "Solo" : lang === "en" ? "Agency" : "Byrå";
  const what = period === "month" ? (lang === "en" ? "1 month" : "1 måned") : lang === "en" ? "12 months" : "12 måneder";
  return { name: `Pintrail ${name}, ${what}`, quantity: 1, price: PRICES[currency][plan][period] };
}

export const total = (items: ReceiptItem[]) => items.reduce((s, i) => s + i.quantity * i.price, 0);

export function money(n: number, lang: Lang, currency: Currency = "nok") {
  const v = new Intl.NumberFormat(lang === "en" ? "en-US" : "nb-NO", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format(n);
  if (currency === "usd") return lang === "en" ? `$${v}` : `${v} USD`;
  return lang === "en" ? `NOK ${v}` : `${v} kr`;
}

export function receiptDate(iso: string, lang: Lang) {
  return new Intl.DateTimeFormat(lang === "en" ? "en-US" : "nb-NO", { dateStyle: "medium", timeStyle: "short", timeZone: "Europe/Oslo" }).format(new Date(iso));
}

export const receiptText = {
  nb: { order: "Kvittering", total: "Totalt", thanks: "Takk for kjøpet!", noVat: "Ikke MVA-registrert", orgNo: "Org.nr.", paidBy: "Betalt av", ready: "Klar", printing: "Skriver ut …", pull: "Dra ned for å rive av", tear: "Riv av kvitteringen", print: "Skriv ut kvittering", again: "Skriv ut en til", label: (o: string) => `Kvittering ${o} fra Pintrail` },
  en: { order: "Receipt", total: "Total", thanks: "Thank you for your purchase!", noVat: "Not VAT registered", orgNo: "Org. no.", paidBy: "Paid by", ready: "Ready", printing: "Printing …", pull: "Pull down to tear", tear: "Tear off receipt", print: "Print receipt", again: "Print another", label: (o: string) => `Receipt ${o} from Pintrail` },
};
