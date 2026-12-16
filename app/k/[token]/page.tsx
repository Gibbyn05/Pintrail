import CookieNotice from "@/components/ui/cookies";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { onRightHost } from "@/lib/domains";
import { projectByToken, ownerProfile, logoUrl, signedUrls } from "@/lib/data";
import { admin } from "@/lib/supabase/admin";
import { env } from "@/lib/env";
import { badgeText, badgeUrl } from "@/lib/badge";
import { viewerUrl } from "@/lib/viewer";
import { t, formatDateTime } from "@/lib/i18n";
import { PortalChecklist } from "@/components/PortalChecklist";
import { ApproveForm } from "@/components/ApproveForm";
import { PinIcon } from "@/components/Logo";
import { Phases } from "@/components/Phases";
import { PortalMessages } from "@/components/PortalMessages";
import { PortalFiles, type PortalFile } from "@/components/PortalFiles";
import { DONE_PHASE, formatDay, hasProgress, phaseName, phaseOf, phasePercent } from "@/lib/phases";
import type { Approval, ChecklistItem, Comment, Message } from "@/lib/types";

// Faneikonet er selgerens logo når den finnes (Solo/Byrå), ellers Pintrail-ikonet fra rotoppsettet.
export async function generateMetadata(props: PageProps<"/k/[token]">): Promise<Metadata> {
  const { token } = await props.params;
  const found = await projectByToken(token);
  const base: Metadata = { robots: { index: false, follow: false }, referrer: "no-referrer" };
  if (!found || found.role !== "client") return base;
  const logo = await logoUrl((await ownerProfile(found.project.owner_id)).logo_path);
  return logo ? { ...base, icons: { icon: logo, apple: logo } } : base;
}

export default async function ClientPortal(props: PageProps<"/k/[token]">) {
  const { token } = await props.params;
  const found = await projectByToken(token);
  if (!found || found.role !== "client" || found.project.status !== "active") notFound();
  const p = found.project;
  const tr = t(p.language);
  await onRightHost(p.owner_id, `/k/${token}`);
  const db = admin();

  const [profile, items, comments, approvals, msgs, pfiles, rfiles] = await Promise.all([
    ownerProfile(p.owner_id),
    db.from("checklist_items").select("*").eq("project_id", p.id).order("sort"),
    db.from("comments").select("id, body, priority, status, page_path, round, created_at").eq("project_id", p.id).eq("author_role", "client").order("created_at", { ascending: false }),
    db.from("approvals").select("*").eq("project_id", p.id).order("approved_at", { ascending: false }),
    db.from("messages").select("id, author_role, author_name, body, created_at").eq("project_id", p.id).order("created_at", { ascending: true }).limit(500),
    db.from("project_files").select("id, role, name, size, path, created_at").eq("project_id", p.id).order("created_at", { ascending: false }),
    // Skisser og PDF til gjennomgang (finnes først etter databaseoppdateringen 0008)
    db.from("review_files").select("id, name, kind").eq("project_id", p.id).order("created_at", { ascending: false }),
  ]);
  const reviewFiles = (rfiles.data ?? []) as { id: string; name: string; kind: "image" | "pdf" | "video" }[];
  const logo = await logoUrl(profile.logo_path);
  const list = (items.data ?? []) as ChecklistItem[];
  const shared = (pfiles.data ?? []) as (Omit<PortalFile, "url"> & { path: string })[];
  const fileUrls = await signedUrls("content", [...list.flatMap((i) => i.files.map((f) => f.path)), ...shared.map((f) => f.path)]);
  const portalFiles: PortalFile[] = shared.map(({ path, ...f }) => ({ ...f, url: fileUrls[path] ?? null }));
  const myComments = (comments.data ?? []) as Pick<Comment, "id" | "body" | "priority" | "status" | "page_path" | "round" | "created_at">[];
  const studio = profile.studio_name || "Webdesigneren din";

  const isFiles = p.kind === "files";
  const en0 = p.language === "en";
  const draftUrl = isFiles ? null : viewerUrl(env.viewerUrl(), p.client_token, p.staging_url);

  return (
    <div className="portal" lang={p.language === "en" ? "en" : "nb"}>
      <header className="portal-head">
        <div className="portal-wrap spread">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt={studio} className="portal-logo" />
          ) : (
            <strong className="portal-studio">{studio}</strong>
          )}
          <span className="small muted">{tr.portalTitle(p.name)}</span>
        </div>
      </header>

      <main className="portal-wrap stack" style={{ gap: 48, paddingTop: 40, paddingBottom: 64 }}>
        <section className="stack-sm" style={{ gap: 10 }}>
          <h1>{tr.hello(p.client_name.split(" ")[0])}</h1>
          <p className="muted" style={{ maxWidth: "60ch" }}>{tr.intro(studio)}</p>
        </section>

        {hasProgress(p) && (() => {
          const lang = p.language === "en" ? "en" : "nb";
          const en = lang === "en";
          const ph = phaseOf(p);
          return (
            <section className="card stack portal-progress" aria-labelledby="sp">
              <div className="spread">
                <div className="stack-sm" style={{ gap: 4 }}>
                  <span className="label">{en ? "Where we are" : "Her er vi nå"}</span>
                  <h2 id="sp">{ph >= DONE_PHASE ? (en ? "The project is done" : "Prosjektet er ferdig") : phaseName(p, lang)}</h2>
                </div>
                <span className="badge">{phasePercent(p)} %</span>
              </div>
              <Phases phase={ph} lang={lang} />
              {(p.phase_due && ph < DONE_PHASE) || p.launch_date ? (
                <dl className="facts">
                  {p.phase_due && ph < DONE_PHASE && <div><dt>{en ? "This phase done" : "Fasen ferdig"}</dt><dd>{formatDay(p.phase_due, lang, true)}</dd></div>}
                  {p.launch_date && <div><dt>{en ? "Planned launch" : "Planlagt lansering"}</dt><dd>{formatDay(p.launch_date, lang, true)}</dd></div>}
                </dl>
              ) : null}
            </section>
          );
        })()}

        {!msgs.error && (
          <section className="stack" aria-labelledby="sm" id="meldinger">
            <div className="stack-sm" style={{ gap: 4 }}>
              <h2 id="sm">{p.language === "en" ? "Messages" : "Meldinger"}</h2>
              <p className="muted small">{p.language === "en" ? `Questions or something on your mind? Write to ${studio} here.` : `Lurer du på noe? Skriv til ${studio} her.`}</p>
            </div>
            <PortalMessages token={token} lang={p.language} studio={studio} clientName={p.client_name} initial={(msgs.data ?? []) as Message[]} />
          </section>
        )}

        {list.length > 0 && (
          <section className="stack" aria-labelledby="s1">
            <div className="step-head"><span className="step-pin" aria-hidden="true"><span>1</span></span><h2 id="s1">{tr.stepContent}</h2></div>
            <p className="muted">{tr.contentLede}</p>
            <PortalChecklist token={token} lang={p.language} items={list} fileUrls={fileUrls} />
          </section>
        )}

        <section className="stack" aria-labelledby="s2">
          <div className="step-head"><span className="step-pin" aria-hidden="true"><span>{list.length ? 2 : 1}</span></span><h2 id="s2">{isFiles ? (en0 ? "Files to review" : "Filer til gjennomgang") : tr.stepDraft}</h2></div>
          {draftUrl ? (
            <>
              <p className="muted">{tr.draftLede}</p>
              <div><a className="btn" href={draftUrl} target="_blank" rel="noreferrer">{tr.openDraft}</a></div>
            </>
          ) : reviewFiles.length === 0 ? (
            <p className="muted">{isFiles ? (en0 ? "The files aren't ready yet. You'll hear from us when they are." : "Filene er ikke klare ennå. Du får beskjed når de er klare.") : tr.noDraft}</p>
          ) : null}
          {reviewFiles.length > 0 && (
            <div className="stack-sm">
              {!isFiles && <h3>{en0 ? "Designs and PDFs to review" : "Skisser og PDF til gjennomgang"}</h3>}
              <p className="muted small">{p.language === "en" ? "Open a file, click the spot you want to change and write a note." : "Åpne en fil, klikk på stedet du vil endre og skriv en lapp."}</p>
              <ul className="file-list">
                {reviewFiles.map((f) => (
                  <li key={f.id} className="portal-comment">
                    <span className="badge">{f.kind === "pdf" ? "PDF" : f.kind === "video" ? "Video" : p.language === "en" ? "Image" : "Bilde"}</span>
                    <span className="grow">{f.name}</span>
                    <a className="btn btn-sm" href={`${env.appUrl()}/r/${token}/${f.id}`} target="_blank" rel="noreferrer">{p.language === "en" ? "Open and comment" : "Åpne og kommenter"}</a>
                  </li>
                ))}
              </ul>
            </div>
          )}
          <div className="stack-sm">
            <h3>{tr.yourComments}</h3>
            {myComments.length === 0 ? (
              <p className="small muted">{tr.noComments}</p>
            ) : (
              <ul className="file-list">
                {myComments.map((c) => (
                  <li key={c.id} className="portal-comment">
                    <span className={`tag tag-${c.priority}`}>{tr.priority[c.priority]}</span>
                    <span className="grow">{c.body}</span>
                    <span className="small muted">{c.page_path} · {formatDateTime(c.created_at, p.language)}</span>
                    <span className={`badge ${c.status === "resolved" ? "badge-done" : ""}`}>{c.status === "resolved" ? tr.resolved : c.status === "in_progress" ? (p.language === "en" ? "In progress" : "Under arbeid") : tr.open}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="stack" aria-labelledby="s3">
          <div className="step-head"><span className="step-pin" aria-hidden="true"><span>{list.length ? 3 : 2}</span></span><h2 id="s3">{tr.stepApproval}</h2></div>
          <p className="muted">{isFiles ? (en0 ? "When you're happy, approve the design. Your name and the time are recorded." : "Når du er fornøyd, godkjenner du designet. Navnet ditt og tidspunktet lagres.") : tr.approvalLede}</p>
          <ApproveForm token={token} lang={p.language} clientName={p.client_name} initial={(approvals.data ?? []) as Approval[]} fileNames={isFiles ? reviewFiles.map((f) => f.name) : undefined} />
        </section>
        {!pfiles.error && (
          <section className="stack" aria-labelledby="sf" id="filer">
            <h2 id="sf">{p.language === "en" ? "Files" : "Filer"}</h2>
            <PortalFiles token={token} lang={p.language} studio={studio} initial={portalFiles} />
          </section>
        )}
      </main>

      <footer className="portal-foot">
        {profile.branding && (
          <a href={badgeUrl(p.language, "portal", p.owner_id)} target="_blank" rel="noopener" className="row small" style={{ gap: 6, textDecoration: "none", marginRight: 16 }}>
            <span className="mini-pin"><PinIcon /></span>{badgeText(p.language)}
          </a>
        )}
        <a href={`${env.appUrl()}${p.language === "en" ? "/privacy" : "/no/personvern"}`} className="small">{p.language === "en" ? "Privacy" : "Personvern"}</a>
      </footer>
      <CookieNotice lang={p.language} />
    </div>
  );
}
