import type { Lang } from "./types";
import { daysUntil } from "./phases";

export type InvoiceStatus = "planned" | "sent" | "paid";
export type Invoice = {
  id: string;
  owner_id: string;
  project_id: string;
  title: string;
  amount: number | string;
  due_date: string | null;
  status: InvoiceStatus;
  paid_at: string | null;
  note: string | null;
  created_at: string;
};

// Sendt og forbi forfall = forfalt (regnes ut, lagres ikke)
export type ShownStatus = InvoiceStatus | "overdue";
export function shownStatus(i: Pick<Invoice, "status" | "due_date">): ShownStatus {
  return i.status === "sent" && i.due_date && daysUntil(i.due_date) < 0 ? "overdue" : i.status;
}
export const STATUS_LABEL: Record<Lang, Record<ShownStatus, string>> = {
  nb: { planned: "Planlagt", sent: "Sendt", paid: "Betalt", overdue: "Forfalt" },
  en: { planned: "Planned", sent: "Sent", paid: "Paid", overdue: "Overdue" },
};

export function money(n: number | string, lang: Lang): string {
  return new Intl.NumberFormat(lang === "en" ? "en-GB" : "nb-NO", { style: "currency", currency: "NOK", maximumFractionDigits: Number(n) % 1 ? 2 : 0 }).format(Number(n));
}

export function totals(list: Pick<Invoice, "amount" | "status" | "due_date">[]) {
  const t = { total: 0, paid: 0, outstanding: 0, overdue: 0, planned: 0 };
  for (const i of list) {
    const a = Number(i.amount);
    t.total += a;
    const s = shownStatus(i);
    if (s === "paid") t.paid += a;
    else if (s === "planned") t.planned += a;
    else { t.outstanding += a; if (s === "overdue") t.overdue += a; }
  }
  return t;
}
