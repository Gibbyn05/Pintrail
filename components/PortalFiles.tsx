"use client";
import { useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import type { Lang } from "@/lib/types";
import { formatDateTime } from "@/lib/i18n";

export type PortalFile = { id: string; role: "owner" | "client"; name: string; size: number; created_at: string; url: string | null };

const size = (n: number) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} kB` : `${(n / 1024 / 1024).toFixed(1).replace(".", ",")} MB`);
const ext = (n: string) => (n.includes(".") ? n.split(".").pop()!.slice(0, 4).toUpperCase() : "FIL");

export function PortalFiles({ token, lang, studio, initial }: { token: string; lang: Lang; studio: string; initial: PortalFile[] }) {
  const en = lang === "en";
  const [files, setFiles] = useState(initial);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  const supabase = useMemo(() => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } }), []);

  async function call(body: Record<string, unknown>) {
    const r = await fetch(`/api/portal/${token}/files`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
    const json = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(json.error || (en ? "Something went wrong." : "Noe gikk galt."));
    return json;
  }

  async function upload(list: FileList | null) {
    if (!list?.length) return;
    setErr("");
    try {
      for (const [i, file] of Array.from(list).entries()) {
        setBusy(list.length > 1 ? `${i + 1}/${list.length}` : "…");
        const { path, token: up } = await call({ op: "upload-url", name: file.name, size: file.size });
        const { error } = await supabase.storage.from("content").uploadToSignedUrl(path, up, file, { contentType: file.type || undefined });
        if (error) throw new Error(en ? "The upload failed. Try again." : "Opplastingen feilet. Prøv igjen.");
        const { file: added } = await call({ op: "file-added", path, name: file.name, uploader: localStorage.getItem("pt_name") || "" });
        setFiles((f) => [added, ...f]);
      }
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Feil");
    } finally {
      setBusy("");
      if (ref.current) ref.current.value = "";
    }
  }

  const fromStudio = files.filter((f) => f.role === "owner");
  const mine = files.filter((f) => f.role === "client");
  const row = (f: PortalFile, removable: boolean) => (
    <li key={f.id}>
      <span className="file-ico" aria-hidden="true">{ext(f.name)}</span>
      <span className="file-main">
        {f.url ? <a href={f.url} target="_blank" rel="noreferrer" className="file-name">{f.name}</a> : <span className="file-name">{f.name}</span>}
        <span className="small muted">{size(f.size)} · {formatDateTime(f.created_at, lang)}</span>
      </span>
      {removable && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={async () => {
          if (!confirm(en ? `Remove «${f.name}»?` : `Fjerne «${f.name}»?`)) return;
          try { await call({ op: "file-remove", id: f.id }); setFiles((x) => x.filter((y) => y.id !== f.id)); } catch (e) { setErr(e instanceof Error ? e.message : "Feil"); }
        }}>{en ? "Remove" : "Fjern"}</button>
      )}
    </li>
  );

  return (
    <div className="card stack">
      <div className="stack-sm">
        <h3>{en ? `From ${studio}` : `Fra ${studio}`}</h3>
        {fromStudio.length ? <ul className="flist">{fromStudio.map((f) => row(f, false))}</ul> : <p className="small muted">{en ? "No files shared yet." : "Ingen filer delt ennå."}</p>}
      </div>
      <div className="stack-sm files-mine">
        <h3>{en ? "Your files" : "Dine filer"}</h3>
        <p className="small muted">{en ? "Something that doesn't fit the content list? Upload it here, e.g. a brand manual or documents." : "Noe som ikke passer i innholdslisten? Last det opp her, f.eks. profilhåndbok eller dokumenter."}</p>
        {mine.length > 0 && <ul className="flist">{mine.map((f) => row(f, true))}</ul>}
        <div className="row">
          <input ref={ref} id="portal-files" type="file" multiple className="sr" onChange={(e) => upload(e.target.files)} disabled={!!busy} />
          <label htmlFor="portal-files" className="btn btn-outline btn-sm" aria-disabled={!!busy}>
            {busy ? (en ? `Uploading ${busy}` : `Laster opp ${busy}`) : (en ? "Upload files" : "Last opp filer")}
          </label>
          <span className="small muted">{en ? "Max 25 MB per file." : "Maks 25 MB per fil."}</span>
        </div>
        {err && <p className="error" role="alert">{err}</p>}
      </div>
    </div>
  );
}
