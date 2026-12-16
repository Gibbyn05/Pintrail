import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { admin } from "@/lib/supabase/admin";
import { moneyStats, visitStats, type Money } from "@/lib/adminStats";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false, nocache: true } };

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

const cur = (m: Money) => {
  const e = Object.entries(m).filter(([, v]) => v);
  return e.length ? e.map(([c, v]) => (c === "usd" ? `$${Math.round(v).toLocaleString("nb-NO")}` : `${Math.round(v).toLocaleString("nb-NO")} kr`)).join(" + ") : "0";
};
const fmt = (d?: string | null) =>
  d ? new Intl.DateTimeFormat("nb-NO", { dateStyle: "short", timeStyle: "short", timeZone: "Europe/Oslo" }).format(new Date(d)) : "–";

async function allUsers() {
  const db = admin();
  const out: { id: string; email?: string; created_at: string; last_sign_in_at?: string }[] = [];
  for (let page = 1; page <= 50; page++) {
    const { data, error } = await db.auth.admin.listUsers({ page, perPage: 200 });
    if (error || !data.users.length) break;
    out.push(...data.users);
    if (data.users.length < 200) break;
  }
  return out;
}

export default async function AdminPage() {
  await requireAdmin();
  const db = admin();
  const [money, visits, users, profiles, projects, members, wait] = await Promise.all([
    moneyStats(),
    visitStats(),
    allUsers(),
    db.from("profiles").select("*"),
    db.from("projects").select("owner_id"),
    db.from("team_members").select("owner_id"),
    db.from("waitlist_signups").select("*").order("created_at", { ascending: false }),
  ]);
  const prof = new Map<string, Row>((profiles.data ?? []).map((p: Row) => [p.id, p]));
  const count = (rows: Row[] | null, key: string) => {
    const m = new Map<string, number>();
    (rows ?? []).forEach((r) => m.set(r[key], (m.get(r[key]) ?? 0) + 1));
    return m;
  };
  const nProjects = count(projects.data, "owner_id");
  const nMembers = count(members.data, "owner_id");
  const rows = users
    .map((u) => ({ u, p: prof.get(u.id) }))
    .sort((a, b) => +new Date(b.u.created_at) - +new Date(a.u.created_at));
  const plan = (r: (typeof rows)[number]) => (r.p?.plan as string) ?? "free";
  const paying = rows.filter((r) => plan(r) !== "free");
  const waitRows = (wait.data ?? []) as Row[];
  const day = Date.now() - 7 * 864e5;
  const newUsers7 = users.filter((u) => +new Date(u.created_at) > day).length;
  const newWait7 = waitRows.filter((w) => +new Date(w.created_at) > day).length;

  const th: React.CSSProperties = { textAlign: "left", padding: "8px 10px", borderBottom: "1.5px solid var(--black)", whiteSpace: "nowrap" };
  const td: React.CSSProperties = { padding: "8px 10px", borderBottom: "1px solid var(--line)", verticalAlign: "top" };

  return (
    <main style={{ maxWidth: 1100, margin: "0 auto", padding: "32px 20px 80px" }}>
      <h1>Admin</h1>
      <p className="muted">Bare synlig for deg. Oppdateres hver gang siden lastes.</p>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12, margin: "20px 0 32px" }}>
        {[
          ["Ventelisten", waitRows.length, `${newWait7} siste 7 dager`],
          ["Brukere", users.length, `${newUsers7} siste 7 dager`],
          ["Betalende", paying.length, `${paying.filter((r) => plan(r) === "solo").length} Solo · ${paying.filter((r) => plan(r) === "byra").length} Byrå`],
          ["Prosjekter", projects.data?.length ?? 0, `${members.data?.length ?? 0} teammedlemmer`],
        ].map(([label, n, sub]) => (
          <div key={label as string} className="card-flat stat">
            <span className="muted">{label}</span>
            <strong>{n}</strong>
            <span className="muted" style={{ fontSize: 13 }}>{sub}</span>
          </div>
        ))}
      </div>

      <h2>Penger (Stripe)</h2>
      {!money.ok ? (
        <p className="muted">Kunne ikke hente Stripe-tall: {money.error}</p>
      ) : (
        <>
          {!money.data.live && <p className="muted">Stripe er i testmodus, så tallene er ikke ekte.</p>}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12, margin: "12px 0 16px" }}>
            {[
              ["MRR", cur(money.data.mrr), `ARR ${cur(money.data.arr)}`],
              ["Aktive abonnement", money.data.active, `${money.data.trialing} prøve · ${money.data.pastDue} forfalt · ${money.data.endingSoon} avsluttes`],
              ["Omsetning 30 dager", cur(money.data.revenue30), `forrige 30: ${cur(money.data.revenuePrev30)}`],
              ["Nye / avsluttet 30 d", `${money.data.newSubs30} / ${money.data.cancelled30}`, `refundert: ${cur(money.data.refunded30)}`],
            ].map(([label, n, sub]) => (
              <div key={label as string} className="card-flat stat">
                <span className="muted">{label}</span>
                <strong>{n}</strong>
                <span className="muted" style={{ fontSize: 13 }}>{sub}</span>
              </div>
            ))}
          </div>
          <p className="muted" style={{ fontSize: 13 }}>
            Abonnement per plan: {money.data.byPlan.length ? money.data.byPlan.map((b) => `${b.plan.replace("pintrail_", "")} ${b.count}`).join(" · ") : "ingen"}.
            MRR regnes fra listepris, uten rabattkoder. Siste betalinger:{" "}
            {money.data.recent.length ? money.data.recent.map((r) => `${fmt(new Date(r.date * 1000).toISOString())} ${r.currency === "usd" ? "$" : ""}${r.amount}${r.currency === "usd" ? "" : " kr"} (${r.email})`).join("; ") : "ingen siste 30 dager"}.
          </p>
        </>
      )}

      <h2>Besøk (Vercel Analytics)</h2>
      {!visits.ok ? (
        <p className="muted">Kunne ikke hente besøkstall: {visits.error}</p>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(170px,1fr))", gap: 12, margin: "12px 0 16px" }}>
            {[
              ["I dag", visits.data.today.visitors, `${visits.data.today.pageviews} sidevisninger`],
              ["Siste 14 dager", visits.data.total14.visitors, `${visits.data.total14.pageviews} sidevisninger (besøkende summert per dag)`],
            ].map(([label, n, sub]) => (
              <div key={label as string} className="card-flat stat">
                <span className="muted">{label}</span>
                <strong>{n}</strong>
                <span className="muted" style={{ fontSize: 13 }}>{sub}</span>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 70, margin: "0 0 16px" }} aria-label="Besøkende per dag">
            {visits.data.days.map((d) => {
              const max = Math.max(1, ...visits.data.days.map((x) => x.visitors));
              return <div key={d.date} title={`${d.date}: ${d.visitors} besøkende, ${d.pageviews} visninger`} style={{ flex: 1, minHeight: 2, height: `${(d.visitors / max) * 100}%`, background: "var(--black)" }} />;
            })}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(260px,1fr))", gap: 20, marginBottom: 36, fontSize: 14 }}>
            {([["Sider", visits.data.pages], ["Henvisere", visits.data.referrers], ["Land", visits.data.countries]] as const).map(([t, rows]) => (
              <div key={t}>
                <strong>{t}</strong>
                {rows.map((r) => (
                  <div key={r.name} style={{ display: "flex", justifyContent: "space-between", gap: 10, borderBottom: "1px solid var(--line)", padding: "4px 0" }}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{r.name}</span><span>{r.visitors}</span>
                  </div>
                ))}
                {!rows.length && <div className="muted">Ingen data ennå.</div>}
              </div>
            ))}
          </div>
        </>
      )}

      <h2>Ventelisten ({waitRows.length})</h2>
      {wait.error ? (
        <p className="muted">Kunne ikke lese ventelisten: {wait.error.message}. Er migrasjonen 20261216120859_waitlist.sql kjørt?</p>
      ) : (
        <div style={{ overflowX: "auto", marginBottom: 36 }}>
          <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
            <thead><tr>{["Dato", "E-post", "Jobber", "Plattform", "Språk"].map((h) => <th key={h} style={th}>{h}</th>)}</tr></thead>
            <tbody>
              {waitRows.map((w) => (
                <tr key={w.id}>
                  <td style={td}>{fmt(w.created_at)}</td><td style={td}>{w.email}</td>
                  <td style={td}>{w.role ?? "–"}</td><td style={td}>{w.platform ?? "–"}</td><td style={td}>{w.lang ?? "–"}</td>
                </tr>
              ))}
              {!waitRows.length && <tr><td style={td} colSpan={5} className="muted">Ingen ennå.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      <h2>Brukere og arbeidsflater ({users.length})</h2>
      <div style={{ overflowX: "auto" }}>
        <table style={{ borderCollapse: "collapse", width: "100%", fontSize: 14 }}>
          <thead>
            <tr>{["Opprettet", "E-post", "Arbeidsflate", "Abonnement", "Fornyes", "Stripe", "Prosjekter", "Team", "Sist innlogget"].map((h) => <th key={h} style={th}>{h}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map(({ u, p }) => (
              <tr key={u.id}>
                <td style={td}>{fmt(u.created_at)}</td>
                <td style={td}>{u.email ?? "–"}</td>
                <td style={td}>{p?.studio_name || "–"}</td>
                <td style={td}><strong>{plan({ u, p })}</strong></td>
                <td style={td}>{fmt(p?.plan_renews_at)}</td>
                <td style={td}>{p?.stripe_subscription_id ? "aktivt abonnement" : p?.stripe_customer_id ? "kunde, uten abonnement" : "–"}</td>
                <td style={td}>{nProjects.get(u.id) ?? 0}</td>
                <td style={td}>{nMembers.get(u.id) ?? 0}</td>
                <td style={td}>{fmt(u.last_sign_in_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
