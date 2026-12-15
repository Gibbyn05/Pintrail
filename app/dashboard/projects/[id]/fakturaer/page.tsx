import type { Metadata } from "next";
import { getOwnProject, requireUser } from "@/lib/data";
import { getUi } from "@/lib/uiLang";
import { totals, type Invoice } from "@/lib/invoices";
import { InvoiceList, InvoiceTotals } from "@/components/InvoiceList";
import { InvoiceForm } from "@/components/InvoiceForm";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Invoices" : "Fakturaer" };
}

export default async function ProjectInvoices(props: PageProps<"/dashboard/projects/[id]/fakturaer">) {
  const { id } = await props.params;
  await getOwnProject(id);
  const { supabase } = await requireUser();
  const { lang } = await getUi();
  const en = lang === "en";
  const { data, error } = await supabase.from("invoices").select("*").eq("project_id", id).order("due_date", { ascending: true, nullsFirst: false }).order("created_at");
  const invoices = (data ?? []) as Invoice[];

  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="stack-sm" style={{ gap: 4 }}>
        <h2>{en ? "Invoices" : "Fakturaer"}</h2>
        <p className="muted small">{en ? "Keep track of what is invoiced and paid on this project. Only you and your team see this; the client doesn't." : "Hold oversikt over hva som er fakturert og betalt i prosjektet. Bare du og teamet ditt ser dette, ikke kunden."}</p>
      </div>
      {error ? (
        <p className="card-flat small">{en ? "Invoices need a database update (0006). Run the SQL in Supabase first." : "Fakturaer krever en databaseoppdatering (0006). Kjør SQL-en i Supabase først."}</p>
      ) : (
        <>
          {invoices.length > 0 && <InvoiceTotals t={totals(invoices)} lang={lang} />}
          <section className="card stack">
            {invoices.length > 0
              ? <InvoiceList invoices={invoices} lang={lang} />
              : <p className="small muted">{en ? "No invoices yet. Add the payments for the project, for example a deposit and the rest at launch." : "Ingen fakturaer ennå. Legg inn betalingene i prosjektet, for eksempel forskudd og resten ved lansering."}</p>}
            <div className="invoice-add">
              <h3>{en ? "New invoice" : "Ny faktura"}</h3>
              <InvoiceForm projectId={id} lang={lang} />
            </div>
          </section>
        </>
      )}
    </div>
  );
}
