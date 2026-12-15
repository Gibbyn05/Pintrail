import { ActionButton } from "@/components/ActionButton";
import { deleteProjectFile } from "@/app/dashboard/file-actions";
import { fileSize } from "@/lib/files";
import { formatDateTime } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export type Row = { key: string; id?: string; name: string; size: number; url?: string; at: string; by?: string; source?: string };

// Filliste for selgeren. Rader med id kan slettes.
export function FileRows({ rows, lang }: { rows: Row[]; lang: Lang }) {
  const en = lang === "en";
  return (
    <ul className="flist">
      {rows.map((r) => (
        <li key={r.key}>
          <span className="file-ico" aria-hidden="true">{ext(r.name)}</span>
          <span className="file-main">
            {r.url ? <a href={r.url} target="_blank" rel="noreferrer" className="file-name">{r.name}</a> : <span className="file-name">{r.name}</span>}
            <span className="small muted">
              {fileSize(r.size)} · {formatDateTime(r.at, lang)}{r.by ? ` · ${r.by}` : ""}{r.source ? ` · ${r.source}` : ""}
            </span>
          </span>
          {r.id && (
            <ActionButton action={deleteProjectFile.bind(null, r.id)} className="btn btn-ghost btn-sm" confirm={en ? `Delete «${r.name}»?` : `Slette «${r.name}»?`}>
              {en ? "Delete" : "Slett"}
            </ActionButton>
          )}
        </li>
      ))}
    </ul>
  );
}

export function ext(name: string) {
  const e = name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "FIL";
  return e || "FIL";
}
