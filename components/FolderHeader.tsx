"use client";
import { useState, useTransition } from "react";
import Link from "next/link";
import { renameFolder, deleteFolder } from "@/app/dashboard/actions";
import type { Lang } from "@/lib/types";

export function FolderHeader({ id, name, count, lang, canAdd }: { id: string; name: string; count: number; lang: Lang; canAdd: boolean }) {
  const en = lang === "en";
  const [editing, setEditing] = useState(false);
  const [value, setValue] = useState(name);
  const [err, setErr] = useState("");
  const [pending, start] = useTransition();
  return (
    <div className="row" style={{ justifyContent: "space-between", gap: 12, alignItems: "center", marginTop: 8 }}>
      {editing ? (
        <form
          className="row"
          style={{ gap: 8 }}
          onSubmit={(e) => {
            e.preventDefault();
            start(async () => {
              const r = await renameFolder(id, value);
              if (r.error) setErr(r.error); else { setErr(""); setEditing(false); }
            });
          }}
        >
          <input className="input" value={value} maxLength={80} required onChange={(e) => setValue(e.target.value)} aria-label={en ? "Folder name" : "Mappenavn"} />
          <button className="btn btn-sm" disabled={pending}>{en ? "Save" : "Lagre"}</button>
          <button type="button" className="btn btn-sm" onClick={() => { setEditing(false); setValue(name); setErr(""); }}>{en ? "Cancel" : "Avbryt"}</button>
          {err && <span className="error" role="alert">{err}</span>}
        </form>
      ) : (
        <h2 style={{ fontSize: 18 }}>
          {name} <span className="muted small">({count})</span>
        </h2>
      )}
      {!editing && (
        <div className="row" style={{ gap: 8 }}>
          {canAdd && <Link className="small" href={`/dashboard/projects/new?mappe=${id}`}>{en ? "New project here" : "Nytt prosjekt her"}</Link>}
          <button type="button" className="btn btn-sm" onClick={() => setEditing(true)}>{en ? "Rename" : "Gi nytt navn"}</button>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            disabled={pending}
            onClick={() => {
              const msg = en ? `Delete the folder "${name}"? The projects in it are kept and move out of folders.` : `Slette mappen «${name}»? Prosjektene i den beholdes og havner utenfor mapper.`;
              if (window.confirm(msg)) start(async () => { await deleteFolder(id); });
            }}
          >
            {en ? "Delete folder" : "Slett mappe"}
          </button>
        </div>
      )}
    </div>
  );
}
