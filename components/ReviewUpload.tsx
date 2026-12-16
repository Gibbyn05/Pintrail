"use client";
import { useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@supabase/supabase-js";
import { reviewFileAdded, reviewUploadUrl } from "@/app/dashboard/review-actions";
import type { Lang } from "@/lib/types";

export function ReviewUpload({ projectId, lang }: { projectId: string; lang: Lang }) {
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
        const r = await reviewUploadUrl(projectId, file.name, file.size, file.type);
        if ("error" in r) throw new Error(r.error);
        const { error } = await supabase.storage.from("content").uploadToSignedUrl(r.path, r.token, file, { contentType: file.type || undefined });
        if (error) throw new Error(en ? "The upload failed. Try again." : "Opplastingen feilet. Prøv igjen.");
        const done = await reviewFileAdded(projectId, r.path, file.name);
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
      <input ref={ref} id="review-files" type="file" multiple accept="image/png,image/jpeg,image/webp,image/gif,application/pdf,video/mp4,video/quicktime,video/webm,.mp4,.mov,.m4v,.webm" className="sr" onChange={(e) => upload(e.target.files)} disabled={!!busy} />
      <label htmlFor="review-files" className="btn btn-sm" aria-disabled={!!busy}>
        {busy ? (en ? `Uploading ${busy}` : `Laster opp ${busy}`) : (en ? "Upload a file or video" : "Last opp fil eller video")}
      </label>
      <span className="small muted">{en ? "PNG, JPG, WebP, GIF or PDF (max 25 MB). Video: MP4, MOV or WebM (max 50 MB, MP4/H.264 plays everywhere)." : "PNG, JPG, WebP, GIF eller PDF (maks 25 MB). Video: MP4, MOV eller WebM (maks 50 MB, MP4/H.264 spilles av overalt)."}</span>
      {err && <span className="error" role="alert">{err}</span>}
    </div>
  );
}
