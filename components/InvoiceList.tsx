import Link from "next/link";
import type { Lang } from "@/lib/types";
import { formatDay } from "@/lib/phases";
import { money, shownStatus, STATUS_LABEL, type Invoice } from "@/lib/invoices";
import { ActionButton } from "@/components/ActionButton";
import { deleteInvoice, setInvoiceStatus } from "@/app/dashboard/invoice-actions";

export function InvoiceList({ invoices, lang, projectNames }: { invoices: Invoice[]; lang: Lang; projectNames?: Map<string, string> }) {
  const en = lang === "en";
  return (
    <ul className="invoice-list">
      {invoices.map((i) => {
        const s = shownStatus(i);
        return (
          <li key={i.id} className={`invoice-row st-${s}`}>
            <div className="inv-main">
              <strong>{i.title}</strong>
              <span className="small muted">
                {projectNames && <><Link href={`/dashboard/projects/${i.project_id}/fakturaer`}>{projectNames.get(i.project_id) ?? "–"}</Link> · </>}
                {s === "paid" && i.paid_at
                  ? (en ? "Paid " : "Betalt ") + formatDay(i.paid_at.slice(0, 10), lang, true)
                  : i.due_date ? (en ? "Due " : "Forfall ") + formatDay(i.due_date, lang, true) : (en ? "No due date" : "Uten forfall")}
                {i.note && <> · {i.note}</>}
              </span>
            </div>
            <span className={`inv-status st-${s}`}>{STATUS_LABEL[lang][s]}</span>
            <span className="inv-amount">{money(i.amount, lang)}</span>
            <span className="inv-actions">
              {i.status === "planned" && <ActionButton action={setInvoiceStatus.bind(null, i.id, "sent")}>{en ? "Mark sent" : "Marker sendt"}</ActionButton>}
              {i.status === "sent" && <ActionButton action={setInvoiceStatus.bind(null, i.id, "paid")} className="btn btn-sm">{en ? "Mark paid" : "Marker betalt"}</ActionButton>}
              {i.status === "paid" && <ActionButton action={setInvoiceStatus.bind(null, i.id, "sent")}>{en ? "Undo" : "Angre"}</ActionButton>}
              <ActionButton action={deleteInvoice.bind(null, i.id)} className="btn btn-ghost btn-sm" confirm={en ? `Delete «${i.title}»?` : `Slette «${i.title}»?`}>{en ? "Delete" : "Slett"}</ActionButton>
            </span>
          </li>
        );
      })}
    </ul>
  );
}

export function InvoiceTotals({ t, lang }: { t: { total: number; paid: number; outstanding: number; overdue: number; planned: number }; lang: Lang }) {
  const en = lang === "en";
  return (
    <section className="grid-3">
      <div className="card stat">
        <span className="label">{en ? "Outstanding" : "Utestående"}</span>
        <strong>{money(t.outstanding, lang)}</strong>
        {t.overdue > 0 && <span className="small late-text">{money(t.overdue, lang)} {en ? "overdue" : "forfalt"}</span>}
      </div>
      <div className="card stat">
        <span className="label">{en ? "Paid" : "Betalt"}</span>
        <strong>{money(t.paid, lang)}</strong>
      </div>
      <div className="card stat">
        <span className="label">{en ? "Not invoiced yet" : "Ikke fakturert ennå"}</span>
        <strong>{money(t.planned, lang)}</strong>
      </div>
    </section>
  );
}
