import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/data";
import { getWorkspace } from "@/lib/workspace";
import { getUi } from "@/lib/uiLang";
import { shownStatus, totals, type Invoice } from "@/lib/invoices";
import { InvoiceList, InvoiceTotals } from "@/components/InvoiceList";
import { InvoiceForm } from "@/components/InvoiceForm";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Invoices" : "Fakturaer" };
}

const FILTERS = ["open", "overdue", "planned", "paid", "all"] as const;
type Filter = (typeof FILTERS)[number];

export default async function InvoicesPage(props: PageProps<"/dashboard/fakturaer">) {
  const sp = await props.searchParams;
  const filter: Filter = FILTERS.includes(sp.vis as Filter) ? (sp.vis as Filter) : "open";
  const { supabase } = await requireUser();
  const ws = await getWorkspace();
  const { lang } = await getUi();
  const en = lang === "en";

  const [inv, proj] = await Promise.all([
    supabase.from("invoices").select("*").eq("owner_id", ws.ownerId).order("due_date", { ascending: true, nullsFirst: false }).order("created_at"),
    supabase.from("projects").select("id, name, status").eq("owner_id", ws.ownerId).order("created_at", { ascending: false }),
  ]);
  const all = (inv.data ?? []) as Invoice[];
  const projects = (proj.data ?? []) as { id: string; name: string; status: string }[];
  const names = new Map(projects.map((p) => [p.id, p.name]));
  const shown = all.filter((i) => {
    const s = shownStatus(i);
    if (filter === "all") return true;
    if (filter === "open") return s === "sent" || s === "overdue";
    return s === filter;
  });
  const label: Record<Filter, string> = en
    ? { open: "Outstanding", overdue: "Overdue", planned: "Planned", paid: "Paid", all: "All" }
    : { open: "Utestående", overdue: "Forfalt", planned: "Planlagt", paid: "Betalt", all: "Alle" };
  const count = (f: Filter) => all.filter((i) => { const s = shownStatus(i); return f === "all" || (f === "open" ? s === "sent" || s === "overdue" : s === f); }).length;

  return (
    <>
      <div className="page-head">
        <div className="stack-sm" style={{ gap: 4 }}>
          <h1>{en ? "Invoices" : "Fakturaer"}</h1>
          <p className="muted small">{en ? "Your own overview across all projects. The client doesn't see this." : "Din egen oversikt over alle prosjekter. Kunden ser ikke dette."}</p>
        </div>
      </div>
      {inv.error ? (
        <p className="card-flat small">{en ? "Invoices need a database update (0006). Run the SQL in Supabase first." : "Fakturaer krever en databaseoppdatering (0006). Kjør SQL-en i Supabase først."}</p>
      ) : (
        <div className="stack" style={{ gap: 28 }}>
          <InvoiceTotals t={totals(all)} lang={lang} />
          <section className="card stack">
            <nav className="row" aria-label={en ? "Filter" : "Filter"} style={{ gap: 8 }}>
              {FILTERS.map((f) => (
                <Link key={f} href={f === "open" ? "/dashboard/fakturaer" : `/dashboard/fakturaer?vis=${f}`} className={`chip${filter === f ? " is-on" : ""}`}>
                  {label[f]} ({count(f)})
                </Link>
              ))}
            </nav>
            {shown.length
              ? <InvoiceList invoices={shown} lang={lang} projectNames={names} />
              : <p className="small muted">{all.length ? (en ? "Nothing here." : "Ingenting her.") : (en ? "No invoices yet. Add the first one below." : "Ingen fakturaer ennå. Legg inn den første under.")}</p>}
            {projects.length > 0 && (
              <div className="invoice-add">
                <h3>{en ? "New invoice" : "Ny faktura"}</h3>
                <InvoiceForm projects={projects.filter((p) => p.status === "active")} lang={lang} />
              </div>
            )}
          </section>
        </div>
      )}
    </>
  );
}
