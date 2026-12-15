"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { ownerFileAdded, ownerUploadUrl } from "@/app/dashboard/file-actions";
import type { Lang } from "@/lib/types";

export function OwnerFileUpload({ projectId, lang }: { projectId: string; lang: Lang }) {
  const en = lang === "en";
  const router = useRouter();
  const ref = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState("");
  const [err, setErr] = useState("");
  const supabase = useMemo(() => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } }), []);

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setErr("");
    try {
      for (const [i, file] of Array.from(files).entries()) {
        setBusy(files.length > 1 ? `${i + 1}/${files.length}` : "…");
        const r = await ownerUploadUrl(projectId, file.name, file.size);
        if ("error" in r) throw new Error(r.error);
        const { error } = await supabase.storage.from("content").uploadToSignedUrl(r.path, r.token, file, { contentType: file.type || undefined });
        if (error) throw new Error(en ? "The upload failed. Try again." : "Opplastingen feilet. Prøv igjen.");
        const done = await ownerFileAdded(projectId, r.path, file.name);
        if (done.error) throw new Error(done.error);
      }
      router.refresh();
    } catch (e) {
      setErr(e instanceof Error ? e.message : "Feil");
    } finally {
      setBusy("");
      if (ref.current) ref.current.value = "";
    }
  }

  return (
    <div className="row">
      <input ref={ref} id="owner-files" type="file" multiple className="sr" onChange={(e) => upload(e.target.files)} disabled={!!busy} />
      <label htmlFor="owner-files" className="btn btn-sm" aria-disabled={!!busy}>
        {busy ? (en ? `Uploading ${busy}` : `Laster opp ${busy}`) : (en ? "Share a file with the client" : "Del en fil med kunden")}
      </label>
      <span className="small muted">{en ? "Max 25 MB per file." : "Maks 25 MB per fil."}</span>
      {err && <span className="error" role="alert">{err}</span>}
    </div>
  );
}
