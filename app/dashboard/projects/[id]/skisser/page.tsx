import type { Metadata } from "next";
import { getOwnProject, requireUser } from "@/lib/data";
import { env } from "@/lib/env";
import { getUi } from "@/lib/uiLang";
import { formatDateTime } from "@/lib/i18n";
import { fileSize } from "@/lib/files";
import { ActionButton } from "@/components/ActionButton";
import { SendInviteForm } from "@/components/SendInviteForm";
import { CopyField } from "@/components/CopyField";
import { ReviewUpload } from "@/components/ReviewUpload";
import { deleteReviewFile } from "@/app/dashboard/review-actions";
import { clientBase, ownerProfile } from "@/lib/data";
import type { Comment, ReviewFile } from "@/lib/types";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Designs" : "Skisser" };
}

export default async function DesignsPage(props: PageProps<"/dashboard/projects/[id]/skisser">) {
  const { id } = await props.params;
  const [p, { supabase }, { lang }] = await Promise.all([getOwnProject(id), requireUser(), getUi()]);
  const en = lang === "en";
  const [{ data, error }, { data: cRows }] = await Promise.all([
    supabase.from("review_files").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    supabase.from("comments").select("file_id, status").eq("project_id", id).not("file_id", "is", null),
  ]);
  const files = (data ?? []) as ReviewFile[];
  const counts = new Map<string, { active: number; total: number }>();
  for (const c of (cRows ?? []) as Pick<Comment, "file_id" | "status">[]) {
    const k = c.file_id!;
    const x = counts.get(k) ?? { active: 0, total: 0 };
    x.total++;
    if (c.status !== "resolved") x.active++;
    counts.set(k, x);
  }
  const app = env.appUrl();
  const isFiles = p.kind === "files";
  const portalLink = `${clientBase(await ownerProfile(p.owner_id))}/k/${p.client_token}`;

  return (
    <div className="stack" style={{ gap: 24, maxWidth: 900 }}>
      <div className="stack-sm" style={{ gap: 4 }}>
        <h2>{isFiles ? (en ? "Design files" : "Designfiler") : en ? "Designs and PDFs" : "Skisser og PDF"}</h2>
        <p className="muted small">
          {isFiles ? (en
            ? "Upload logos, branding, print files or PDFs (images and PDF, up to 25 MB each). Then send the client the link below: they see the files, click the spot and write a comment, and approve when happy. Upload a new version as a new file and start a new round on the overview."
            : "Last opp logo, branding, trykkfiler eller PDF-er (bilder og PDF, opptil 25 MB per fil). Send så kunden lenken under: de ser filene, klikker på stedet og skriver en kommentar, og godkjenner når de er fornøyde. Last opp ny versjon som ny fil og start ny runde på oversikten.") : en
            ? "Upload sketches, logo proposals, PDFs or videos before the site exists. The client clicks the spot and writes a note, just like on the site. On a video they pause, click the frame and the note is pinned to that second, with an arrow on the timeline. The notes show up in the comment list with the rest."
            : "Last opp skisser, logoforslag, PDF-er eller videoer før nettsiden finnes. Kunden klikker på stedet og skriver en lapp, akkurat som på nettsiden. På en video pauser kunden, klikker i bildet, og lappen festes til det sekundet med en pil på tidslinjen. Lappene havner i kommentarlisten sammen med resten."}
        </p>
      </div>
      {isFiles && (
        <section className="card stack-sm">
          <h3>{en ? "Link for the client" : "Lenke til kunden"}</h3>
          <p className="muted small">{en ? "One link with all the files, comments and approval. No account needed." : "Én lenke med alle filene, kommentarer og godkjenning. Ingen konto nødvendig."}</p>
          <CopyField value={portalLink} label={en ? "Link for the client" : "Lenke til kunden"} lang={lang} />
          <SendInviteForm projectId={id} emails={p.client_email ?? ""} lang={lang} />
        </section>
      )}
      {error ? (
        <p className="card-flat small">{en ? "Designs need a database update (0008). Run the SQL in Supabase first." : "Skisser krever en databaseoppdatering (0008). Kjør SQL-en i Supabase først."}</p>
      ) : (
        <section className="card stack">
          {files.length ? (
            <div className="list">
              {files.map((f) => {
                const c = counts.get(f.id) ?? { active: 0, total: 0 };
                const clientLink = `${app}/r/${p.client_token}/${f.id}`;
                return (
                  <div key={f.id} className="stack-sm" style={{ gap: 8, padding: "10px 0" }}>
                    <div className="spread">
                      <div className="stack-sm" style={{ gap: 2, minWidth: 0 }}>
                        <strong style={{ overflowWrap: "anywhere" }}>{f.name}</strong>
                        <span className="small muted">
                          {f.kind === "pdf" ? "PDF" : f.kind === "video" ? "Video" : en ? "Image" : "Bilde"} · {fileSize(f.size)} · {formatDateTime(f.created_at, lang)} ·{" "}
                          {en ? `${c.active} active of ${c.total} comments` : `${c.active} aktive av ${c.total} kommentarer`}
                        </span>
                      </div>
                      <div className="row" style={{ gap: 8 }}>
                        <a className="btn btn-sm" href={`${app}/r/${p.owner_token}/${f.id}`} target="_blank" rel="noreferrer">{en ? "Open" : "Åpne"}</a>
                        <ActionButton action={deleteReviewFile.bind(null, f.id)} confirm={en ? `Delete “${f.name}” and its comments?` : `Slette «${f.name}» og kommentarene på den?`}>
                          {en ? "Delete" : "Slett"}
                        </ActionButton>
                      </div>
                    </div>
                    <CopyField value={clientLink} label={en ? "Link for the client" : "Lenke til kunden"} lang={lang} />
                  </div>
                );
              })}
            </div>
          ) : (
            <p className="small muted">{en ? "Nothing uploaded yet." : "Ingenting lastet opp ennå."}</p>
          )}
          <ReviewUpload projectId={id} lang={lang} />
        </section>
      )}
    </div>
  );
}
