"use client";
import { useMemo, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import type { ChecklistItem, Lang } from "@/lib/types";
import { t } from "@/lib/i18n";

type Props = { token: string; lang: Lang; items: ChecklistItem[]; fileUrls: Record<string, string> };

export function PortalChecklist({ token, lang, items: initial, fileUrls }: Props) {
  const tr = t(lang);
  const [items, setItems] = useState(initial);
  const done = items.filter((i) => i.done).length;
  const pages = [...new Set(items.map((i) => i.page))];
  const update = (it: ChecklistItem) => setItems((xs) => xs.map((x) => (x.id === it.id ? it : x)));

  if (!items.length) return null;
  return (
    <div className="stack" style={{ gap: 24 }}>
      <div className="row">
        <div className="progress" style={{ flex: 1, maxWidth: 320 }} aria-hidden="true">
          <span style={{ width: `${Math.round((done / items.length) * 100)}%` }} />
        </div>
        <span className="small">{tr.progress(done, items.length)}</span>
      </div>
      {pages.map((page) => (
        <section key={page} className="stack-sm" style={{ gap: 12 }}>
          <h3>{page}</h3>
          {items.filter((i) => i.page === page).map((it) => (
            <ItemCard key={it.id} it={it} token={token} lang={lang} onChange={update} fileUrls={fileUrls} />
          ))}
        </section>
      ))}
    </div>
  );
}

function ItemCard({ it, token, lang, onChange, fileUrls }: { it: ChecklistItem; token: string; lang: Lang; onChange: (i: ChecklistItem) => void; fileUrls: Record<string, string> }) {
  const tr = t(lang);
  const [text, setText] = useState(it.content ?? "");
  const [status, setStatus] = useState<"" | "saving" | "saved" | "error">("");
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const supabase = useMemo(
    () => createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, { auth: { persistSession: false } }),
    [],
  );
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;

  async function call(body: Record<string, unknown>) {
    const res = await fetch(`/api/portal/${token}/items/${it.id}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "Feil");
    return json;
  }

  async function saveText() {
    if ((it.content ?? "") === text) return;
    setStatus("saving");
    try {
      const { item } = await call({ op: "text", content: text });
      onChange(item);
      setStatus("saved");
    } catch {
      setStatus("error");
    }
  }

  async function upload(files: FileList | null) {
    if (!files?.length) return;
    setErr("");
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        const { path, token: upToken } = await call({ op: "upload-url", name: file.name, size: file.size });
        const { error } = await supabase.storage.from("content").uploadToSignedUrl(path, upToken, file, { contentType: file.type || undefined });
        if (error) throw error;
        const { item } = await call({ op: "file-added", path, name: file.name });
        onChange(item);
      }
    } catch (e) {
      setErr(e instanceof Error && e.message !== "Feil" ? e.message : tr.uploadFailed);
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  }

  return (
    <article className={`card item ${it.done ? "is-done" : ""}`}>
      <div className="spread">
        <div className="stack-sm" style={{ gap: 2 }}>
          <strong>{it.title}</strong>
          {it.hint && <span className="small muted">{it.hint}</span>}
        </div>
        <label className="row small done-toggle">
          <input
            type="checkbox"
            checked={it.done}
            onChange={async (e) => {
              const done = e.target.checked;
              onChange({ ...it, done }); // vis endringen med en gang
              try {
                onChange((await call({ op: "done", done })).item);
              } catch {
                onChange({ ...it, done: !done });
                setErr(tr.uploadFailed);
              }
            }}
          />
          {tr.markDone}
        </label>
      </div>

      {it.kind === "text" && (
        <div className="stack-sm">
          <label className="sr" htmlFor={`t-${it.id}`}>{it.title}</label>
          <textarea
            id={`t-${it.id}`}
            className="textarea"
            rows={5}
            value={text}
            placeholder={tr.textPlaceholder}
            onChange={(e) => { setText(e.target.value); setStatus(""); }}
            onBlur={saveText}
          />
          <div className="spread small muted">
            <span>{words} {lang === "en" ? "words" : "ord"}</span>
            <span role="status">
              {status === "saving" ? tr.saving : status === "saved" ? tr.saved : status === "error" ? <span className="error">{tr.uploadFailed}</span> : ""}
              {status !== "saving" && (it.content ?? "") !== text && <button type="button" className="btn-link" onClick={saveText}>{tr.save}</button>}
            </span>
          </div>
        </div>
      )}

      <div className="stack-sm">
        {it.files.length > 0 && (
          <ul className="file-list">
            {it.files.map((f) => (
              <li key={f.path} className="row">
                {fileUrls[f.path] ? <a href={fileUrls[f.path]} target="_blank" rel="noreferrer">{f.name}</a> : <span>{f.name}</span>}
                <span className="small muted">{Math.max(1, Math.round(f.size / 1024))} KB</span>
                <button
                  type="button"
                  className="btn-link small"
                  onClick={async () => {
                    try { onChange((await call({ op: "file-remove", path: f.path })).item); } catch { setErr(tr.uploadFailed); }
                  }}
                >
                  {tr.remove}
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="row">
            <input
              ref={fileRef}
              id={`f-${it.id}`}
              type="file"
              className="sr"
              multiple
              accept={it.kind === "image" ? "image/*" : undefined}
              onChange={(e) => upload(e.target.files)}
            />
            <label htmlFor={`f-${it.id}`} className={`btn ${it.kind === "text" ? "btn-outline btn-sm" : "btn-sm"}`} aria-disabled={uploading}>
              {uploading ? tr.uploading : tr.upload}
            </label>
          </div>
        {err && <p className="error" role="alert">{err}</p>}
      </div>
    </article>
  );
}
