import type { NextRequest } from "next/server";
import { admin } from "@/lib/supabase/admin";
import { badgeText, badgeUrl } from "@/lib/badge";
import { projectByToken, ownerProfile, logoUrl } from "@/lib/data";
import { env } from "@/lib/env";
import { faviconTags } from "@/lib/favicon";
import type { ReviewFile } from "@/lib/types";

// Gjennomgang av en skisse eller PDF: kunden (eller selgeren) klikker på filen og skriver lapper.
// Siden er en enkel HTML-side som bruker samme kommentar-API som panelet på nettsiden.
export const dynamic = "force-dynamic";

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET(_req: NextRequest, ctx: RouteContext<"/r/[token]/[fileId]">) {
  const { token, fileId } = await ctx.params;
  const found = await projectByToken(token);
  if (!found || found.project.status !== "active" || !/^[0-9a-f-]{36}$/i.test(fileId)) return page(404, "Fant ikke filen", "Lenken er feil, eller prosjektet er avsluttet.");
  const { project: p, role } = found;
  const db = admin();
  const { data } = await db.from("review_files").select("*").eq("id", fileId).eq("project_id", p.id).maybeSingle();
  const f = data as ReviewFile | null;
  if (!f) return page(404, "Fant ikke filen", "Filen er fjernet, eller lenken er feil.");
  const signed = await db.storage.from("content").createSignedUrl(f.path, 60 * 60 * 6);
  if (!signed.data?.signedUrl) return page(500, "Kunne ikke vise filen", "Prøv igjen om litt.");

  const en = p.language === "en";
  const profile = await ownerProfile(p.owner_id);
  const back = role === "client" ? `${env.appUrl()}/k/${token}` : `${env.appUrl()}/dashboard/projects/${p.id}/skisser`;
  const studio = profile.studio_name || "Pintrail";
  const icon = faviconTags();

  return new Response(
    `<!doctype html><html lang="${en ? "en" : "nb"}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${esc(f.name)} · ${esc(studio)}</title>${icon}
<style>${CSS}</style></head>
<body>
<header class="top">
  <a class="back" href="${esc(back)}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 19-7-7 7-7"/><path d="M19 12H5"/></svg>${en ? "Back" : "Tilbake"}</a>
  <b class="title">${esc(f.name)}</b>
  <span class="studio">${esc(studio)}</span>
  <button id="add" class="btn" type="button" aria-pressed="false">${en ? "Add comment" : "Legg til kommentar"}</button>
</header>
<p id="hint" class="hint" role="status" hidden></p>
<div class="main">
  <div id="doc" class="doc"><p class="wait">${en ? "Loading …" : "Laster …"}</p></div>
  <aside id="side" class="side" aria-label="${en ? "Comments" : "Kommentarer"}"></aside>
</div>
<div id="sheet" class="sheet" hidden></div>
${profile.branding ? `<footer class="made"><a href="${esc(badgeUrl(en ? "en" : "nb", "review", p.owner_id))}" target="_blank" rel="noopener">${esc(badgeText(en ? "en" : "nb"))}</a></footer>` : ""}
<script src="/review.js" data-token="${esc(token)}" data-key="${esc(p.embed_key)}" data-file="${esc(f.id)}" data-src="${esc(signed.data.signedUrl)}" data-kind="${f.kind}" data-name="${esc(f.name)}" data-lang="${en ? "en" : "nb"}"></script>
</body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex, nofollow" } },
  );
}

function page(status: number, title: string, text: string) {
  return new Response(
    `<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · Pintrail</title>${faviconTags()}
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#FFFDF2;color:#000;font:16px/1.5 system-ui,sans-serif}div{max-width:440px;padding:24px;text-align:center}h1{font-size:24px;margin:0 0 8px}</style></head>
<body><div><h1>${title}</h1><p>${text}</p></div></body></html>`,
    { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noindex" } },
  );
}

const CSS = `
*{box-sizing:border-box}
html,body{margin:0;height:100%}
body{display:flex;flex-direction:column;background:#FFFDF2;color:#000;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0)}
.top{display:flex;align-items:center;gap:12px;padding:10px 16px;border-bottom:1.5px solid #000;background:#FFFDF2;flex:none}
.back{display:inline-flex;align-items:center;gap:6px;color:#1D4ED8;text-decoration:none;white-space:nowrap}
.title{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;font-weight:600}
.studio{color:#3a3a36;font-size:13px;white-space:nowrap}
@media (max-width:640px){.studio{display:none}}
.hint{margin:0;padding:8px 16px;background:#FFE9A8;border-bottom:1.5px solid #000;font-weight:600;text-align:center;flex:none}
.main{flex:1;min-height:0;display:grid;grid-template-columns:minmax(0,1fr) 340px}
.doc{overflow:auto;padding:16px;background:#ececE6;display:flex;flex-direction:column;align-items:center;gap:16px}
.side{overflow:auto;border-left:1.5px solid #000;background:#FFFDF2}
@media (max-width:860px){.main{grid-template-columns:minmax(0,1fr);grid-template-rows:minmax(0,1fr) minmax(0,38%)}.side{border-left:0;border-top:1.5px solid #000}}
.made{flex:none;border-top:1px solid rgba(0,0,0,.12);padding:6px 16px;text-align:center;font-size:12px}
.made a{color:#3a3a36;text-decoration:none}
.made a:hover{text-decoration:underline}
.wait{color:#3a3a36;padding:20px}
.page{position:relative;max-width:100%;background:#fff;box-shadow:0 2px 12px rgba(0,0,0,.18);flex:none}
.page img{display:block;max-width:100%;height:auto;user-select:none;-webkit-user-drag:none}
.layer{position:absolute;inset:0;pointer-events:none}
.vplayer{display:inline-flex;flex-direction:column;gap:6px;max-width:100%;min-width:min(100%,360px)}
.vplayer .page{background:#000;align-self:center}
.page video{display:block;max-width:100%;max-height:calc(100vh - 250px);width:auto;height:auto;cursor:pointer;background:#000}
.adding .page video{cursor:crosshair}
.vbar{background:#FFFDF2;border:1.5px solid #000;border-radius:10px;padding:8px 12px 6px}
.vrow{display:flex;align-items:center;gap:10px}
.vgrow{flex:1}
.vbtn{width:34px;height:34px;display:inline-grid;place-items:center;border-radius:50%;border:1.5px solid #000;background:#000;color:#FFFDF2;cursor:pointer;padding:0}
.vbtn[data-v="mute"]{background:transparent;color:#000}
.vtime{font:600 13px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums}
.vtrack{position:relative;height:72px;margin:6px 8px 0;cursor:pointer;touch-action:none;outline-offset:6px}
.vline{position:absolute;left:0;right:0;top:0;height:8px;border-radius:4px;background:#d9d8cf;border:1px solid #000;overflow:hidden}
.vfill{height:100%;width:0;background:#1D4ED8}
.vhead{position:absolute;top:-3px;width:4px;height:14px;margin-left:-2px;border-radius:2px;background:#000;pointer-events:none}
.vmarks{position:absolute;left:0;right:0;top:30px;height:40px}
.vticks{position:absolute;left:0;right:0;top:10px;height:18px;pointer-events:none}
.tick{position:absolute;top:0;width:0}
.tick i{position:absolute;left:0;top:0;height:5px;border-left:1px solid #555}
.tick span{position:absolute;left:0;top:6px;transform:translateX(-50%);font:10px/1 system-ui,sans-serif;color:#3a3a36;white-space:nowrap;font-variant-numeric:tabular-nums}
.vzoom{display:flex;align-items:center;gap:6px;margin-top:6px;flex-wrap:wrap}
.vspan{font-size:12px;color:#3a3a36;font-variant-numeric:tabular-nums}
.vbtn.s{width:auto;min-width:34px;height:28px;padding:0 8px;border-radius:999px;background:transparent;color:#000;font:600 12px/1 system-ui,sans-serif;white-space:nowrap}
.vbtn.s:hover{background:#FFE9A8}
.vrow{flex-wrap:wrap}
.side.vid .sheet{position:static;transform:none;left:auto;bottom:auto;width:auto;max-height:none;box-shadow:none;border:0;border-bottom:1.5px solid #000;border-radius:0;padding:12px 16px}
.vvol{width:90px;accent-color:#000;cursor:pointer}
.vcur{font:600 13px/1 system-ui,sans-serif;font-variant-numeric:tabular-nums;width:8.2ch;border:1px solid transparent;border-radius:6px;padding:4px 2px;background:transparent;color:#000}
.vcur:hover,.vcur:focus{border-color:#000;background:#fff}
.mark{all:unset;box-sizing:border-box;position:absolute;top:0;width:24px;height:36px;margin-left:-12px;cursor:pointer;display:block;text-align:center}
div.mark{cursor:default;pointer-events:none}
.mark svg{display:block;width:16px;height:20px;margin:0 auto}
.mark path{fill:#1D4ED8;stroke:#000;stroke-width:1.2;stroke-linejoin:round}
.mark span{display:block;margin-top:1px;font:600 11px/1 system-ui,sans-serif;color:#000}
.mark.done path{fill:#878787}
.mark.draft path{fill:#EF9F27}
.mark.active path{fill:#E24B4A}
.mark.active svg{transform:scale(1.2);transform-origin:50% 100%}
.mark:focus-visible{outline:3px solid #1D4ED8;outline-offset:1px;border-radius:4px}
.tc{font-weight:600;color:#1D4ED8!important}
.editor .at{font-weight:600;color:#000;margin:0 0 8px;flex:none}
.adding .page{cursor:crosshair}
.pin{position:absolute;transform:translate(-50%,-100%);width:26px;height:32px;border:0;padding:0;background:none;cursor:pointer;pointer-events:auto}
.pin svg{width:26px;height:32px;filter:drop-shadow(0 2px 0 rgba(0,0,0,.3))}
.pin path{fill:#1D4ED8;stroke:#000;stroke-width:1.2}
.pin span{position:absolute;left:0;right:0;top:6px;text-align:center;color:#fff;font:600 11px/1 system-ui,sans-serif}
.pin.done path{fill:#878787}
.pin.active svg{transform:scale(1.15);transform-origin:50% 100%}
.pin.draft{pointer-events:none}
.pin.draft path{fill:#EF9F27}
button:focus-visible,a:focus-visible,textarea:focus-visible,input:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}
.btn{font:600 13px/1 system-ui,sans-serif;padding:9px 13px;border-radius:999px;border:1.5px solid #000;background:#000;color:#FFFDF2;cursor:pointer;white-space:nowrap}
.btn.ghost{background:transparent;color:#000}
.btn[aria-pressed="true"]{background:#FFFDF2;color:#000;border-color:#1D4ED8;box-shadow:inset 0 0 0 1.5px #1D4ED8}
.btn:disabled{opacity:.6;cursor:progress}
.x{display:inline-grid;place-items:center;border:0;background:none;cursor:pointer;padding:4px;color:#000}
.tag{display:inline-flex;align-items:center;gap:5px;font:600 11px/1 system-ui,sans-serif;padding:4px 8px 4px 7px;border-radius:999px;background:#fff;border:1px solid #000;white-space:nowrap}
.tag::before{content:"";width:8px;height:8px;border-radius:50%}
.tag.low::before{background:#878787}.tag.mid::before{background:#EF9F27}.tag.high::before{background:#E24B4A}
.badge{font-size:11px;padding:3px 7px;border:1px solid #000;border-radius:999px;background:#fff;white-space:nowrap}
.tabs{display:flex;gap:20px;padding:12px 16px 0;border-bottom:1px solid rgba(0,0,0,.12);position:sticky;top:0;background:#FFFDF2}
.tabs button{all:unset;cursor:pointer;padding:8px 0 10px;font-weight:600;color:#878787;border-bottom:2px solid transparent;margin-bottom:-1px}
.tabs button[aria-selected="true"]{color:#000;border-bottom-color:#000}
.tabs button:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}
.side ul{list-style:none;margin:0;padding:0}
.item{all:unset;box-sizing:border-box;display:grid;grid-template-columns:26px 1fr;gap:2px 10px;width:100%;padding:12px 16px;cursor:pointer;border-bottom:1px solid rgba(0,0,0,.08)}
.item:hover,.item.active{background:#FFE9A8}
.item:focus-visible{outline:3px solid #1D4ED8;outline-offset:-3px}
.num{grid-row:1/4;width:24px;height:24px;border-radius:50%;background:#1D4ED8;color:#fff;font:600 12px/24px system-ui;text-align:center}
.num.done{background:#878787}
.who{display:flex;gap:8px;align-items:baseline}.who small{color:#3a3a36}
.txt{overflow-wrap:anywhere}
.tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:4px}
.empty{padding:20px 16px;color:#3a3a36}
.sheet{position:fixed;left:50%;bottom:16px;transform:translateX(-50%);width:min(420px,calc(100vw - 24px));background:#FFE9A8;border:1.5px solid #000;border-radius:10px;box-shadow:4px 4px 0 #000;padding:12px 14px;z-index:5;max-height:70vh;overflow:auto}
.sheet[hidden]{display:none}
.head{display:flex;align-items:center;gap:8px;margin-bottom:6px}
.meta{font-size:12px;color:#3a3a36;flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.body{margin:0;white-space:pre-wrap;overflow-wrap:anywhere}
.state{margin:6px 0 0;font-size:12px;font-weight:600}
.acts{display:flex;gap:6px;justify-content:flex-end;margin-top:10px;flex-wrap:wrap}
.editor textarea{width:100%;font:14px/1.4 system-ui,sans-serif;border:1px solid #000;border-radius:6px;padding:8px;background:#FFFDF2;resize:vertical}
.editor .name{display:flex;flex-direction:column;gap:4px;margin-bottom:8px;font-size:12px;color:#3a3a36}
.editor .name input{font:14px/1.4 system-ui,sans-serif;border:1px solid #000;border-radius:6px;padding:7px 8px;background:#FFFDF2;color:#000}
.editor fieldset{border:0;padding:0;margin:8px 0 0;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
.editor legend{font-size:12px;color:#3a3a36;margin-bottom:6px;float:left;width:100%}
.editor fieldset label{display:inline-flex;align-items:center;gap:4px;cursor:pointer}
.editor fieldset input{margin:0;accent-color:#000}
#toast{position:fixed;left:50%;top:16px;transform:translateX(-50%);background:#000;color:#FFFDF2;padding:10px 16px;border-radius:999px;z-index:9;font-weight:600}
#toast[hidden]{display:none}
`;
