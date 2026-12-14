"use client";
import { useState } from "react";
import type { Lang } from "@/lib/types";
import { ui } from "@/lib/ui";

type Kind = "text" | "image" | "file";
type Row = { key: number; page: string; title: string; hint: string; kind: Kind };

export const MAX_ITEMS = 50;
let next = 1;
const blank = (page = ""): Row => ({ key: next++, page, title: "", hint: "", kind: "text" });

// Spørsmålene selgeren vil at kunden skal svare på i kundeportalen. Tom liste = ingen innholdsdel.
export function QuestionsEditor({ lang = "nb" }: { lang?: Lang }) {
  const tr = ui(lang);
  const [rows, setRows] = useState<Row[]>([]);
  const set = (key: number, patch: Partial<Row>) => setRows((r) => r.map((x) => (x.key === key ? { ...x, ...patch } : x)));
  const items = rows.filter((r) => r.title.trim()).map(({ page, title, hint, kind }) => ({ page: page.trim(), title: title.trim(), hint: hint.trim(), kind }));

  return (
    <fieldset className="stack-sm" style={{ border: 0, padding: 0, margin: 0, gap: 12 }}>
      <legend className="field" style={{ padding: 0 }}><span>{tr.questionsLegend}</span></legend>
      <p className="hint" style={{ margin: 0 }}>
        {tr.questionsHint}
      </p>
      <input type="hidden" name="items" value={JSON.stringify(items)} />
      {rows.map((r, i) => (
        <div key={r.key} className="card stack-sm" style={{ gap: 12 }}>
          <div className="spread">
            <strong className="small">{tr.questionN(i + 1)}</strong>
            <button type="button" className="btn btn-sm" onClick={() => setRows((x) => x.filter((y) => y.key !== r.key))}>{tr.remove}</button>
          </div>
          <label className="field">
            <span>{tr.questionLabel}</span>
            <input className="input" value={r.title} maxLength={120} required placeholder={tr.questionPh} onChange={(e) => set(r.key, { title: e.target.value })} />
          </label>
          <div className="grid-2">
            <label className="field">
              <span>{tr.answerKind}</span>
              <select className="select" value={r.kind} onChange={(e) => set(r.key, { kind: e.target.value as Kind })}>
                <option value="text">{tr.kind.text}</option>
                <option value="image">{tr.kind.image}</option>
                <option value="file">{tr.kind.file}</option>
              </select>
            </label>
            <label className="field">
              <span>{tr.pageOptional}</span>
              <input className="input" value={r.page} maxLength={80} placeholder={tr.pagePh} onChange={(e) => set(r.key, { page: e.target.value })} />
            </label>
          </div>
          <label className="field">
            <span>{tr.hintOptional}</span>
            <input className="input" value={r.hint} maxLength={200} placeholder={tr.hintPh} onChange={(e) => set(r.key, { hint: e.target.value })} />
          </label>
        </div>
      ))}
      {rows.length < MAX_ITEMS && (
        <div>
          <button type="button" className="btn btn-sm" onClick={() => setRows((x) => [...x, blank(x.at(-1)?.page)])}>
            {rows.length ? tr.addAnother : tr.addQuestions}
          </button>
        </div>
      )}
    </fieldset>
  );
}
