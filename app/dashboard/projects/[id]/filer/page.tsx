import type { Metadata } from "next";
import Link from "next/link";
import { getOwnProject, getProjectData, requireUser, signedUrls } from "@/lib/data";
import { getUi } from "@/lib/uiLang";
import type { ProjectFile } from "@/lib/files";
import { FileRows, type Row } from "@/components/FileRows";
import { OwnerFileUpload } from "@/components/OwnerFileUpload";

export async function generateMetadata(): Promise<Metadata> {
  const { lang } = await getUi();
  return { title: lang === "en" ? "Files" : "Filer" };
}

export default async function FilesPage(props: PageProps<"/dashboard/projects/[id]/filer">) {
  const { id } = await props.params;
  const p = await getOwnProject(id);
  const { supabase } = await requireUser();
  const { lang } = await getUi();
  const en = lang === "en";
  const [{ data, error }, { items }] = await Promise.all([
    supabase.from("project_files").select("*").eq("project_id", id).order("created_at", { ascending: false }),
    getProjectData(id),
  ]);
  const files = (data ?? []) as ProjectFile[];
  const fromItems = items.flatMap((it) => it.files.map((f) => ({ f, it })));
  const urls = await signedUrls("content", [...files.map((f) => f.path), ...fromItems.map((x) => x.f.path)]);

  const shared: Row[] = files.filter((f) => f.role === "owner").map((f) => ({ key: f.id, id: f.id, name: f.name, size: f.size, url: urls[f.path], at: f.created_at, by: f.uploader_name }));
  const fromClient: Row[] = [
    ...files.filter((f) => f.role === "client").map((f) => ({ key: f.id, id: f.id, name: f.name, size: f.size, url: urls[f.path], at: f.created_at, by: f.uploader_name || p.client_name })),
    ...fromItems.map(({ f, it }) => ({ key: f.path, name: f.name, size: f.size, url: urls[f.path], at: it.updated_at, source: (en ? "Content: " : "Innhold: ") + it.title })),
  ].sort((a, b) => b.at.localeCompare(a.at));

  return (
    <div className="stack" style={{ gap: 24, maxWidth: 900 }}>
      <div className="stack-sm" style={{ gap: 4 }}>
        <h2>{en ? "Files" : "Filer"}</h2>
        <p className="muted small">{en ? "Everything in one place: files you share with the client, and everything the client has uploaded." : "Alt på ett sted: filer du deler med kunden, og alt kunden har lastet opp."}</p>
      </div>
      {error ? (
        <p className="card-flat small">{en ? "Files need a database update (0007). Run the SQL in Supabase first." : "Filer krever en databaseoppdatering (0007). Kjør SQL-en i Supabase først."}</p>
      ) : (
        <section className="card stack">
          <div className="stack-sm" style={{ gap: 4 }}>
            <h3>{en ? "Shared with the client" : "Delt med kunden"}</h3>
            <p className="small muted">{en ? "The client can download these from the client page, e.g. designs, contracts or final files." : "Kunden kan laste ned disse fra kundesiden, f.eks. skisser, avtaler eller ferdige filer."}</p>
          </div>
          {shared.length ? <FileRows rows={shared} lang={lang} /> : <p className="small muted">{en ? "Nothing shared yet." : "Ingenting delt ennå."}</p>}
          <OwnerFileUpload projectId={id} lang={lang} />
        </section>
      )}
      <section className="card stack">
        <div className="stack-sm" style={{ gap: 4 }}>
          <h3>{en ? "From the client" : "Fra kunden"}</h3>
          <p className="small muted">
            {en ? "Files from the client page and from the " : "Filer fra kundesiden og fra "}
            <Link href={`/dashboard/projects/${id}/innhold`}>{en ? "content questions" : "innholdsspørsmålene"}</Link>.
          </p>
        </div>
        {fromClient.length ? <FileRows rows={fromClient} lang={lang} /> : <p className="small muted">{en ? "The client hasn't uploaded anything yet." : "Kunden har ikke lastet opp noe ennå."}</p>}
      </section>
    </div>
  );
}
