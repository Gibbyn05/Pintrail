import type { Metadata } from "next";
import { requireAdmin } from "@/lib/admin";
import { admin } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false, nocache: true } };

type Row = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any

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
  const [users, profiles, projects, members, wait] = await Promise.all([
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
