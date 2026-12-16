// Rammen rundt kommentarvisningen og hjelpeskriptene den bruker.

export const SW_FILE = "_pt_sw.js";
export const RAW = "_pt_";

// Kjøres før alt annet i siden. Når service workeren styrer siden, hentes alle sidens filer
// via Pintrail (samme domene, så skrifter og bilder lastes), og adressen settes til den ekte
// stien slik at sider som bygger innholdet i nettleseren (React, Vue osv.) viser riktig side.
export function early(prefix: string, realPath: string) {
  const js = `(function(){var c=navigator.serviceWorker&&navigator.serviceWorker.controller;if(!c)return;
var b=document.currentScript&&document.currentScript.previousElementSibling;if(b&&b.tagName==="BASE")b.remove();
window.__pintrailSW=1;var P=${JSON.stringify(prefix)};
history.replaceState(history.state,"",${JSON.stringify(realPath)}+location.search+location.hash);
function s(){try{if(parent!==window&&parent.document.getElementById("pintrail-side")){var u=new URL(location.href);["pintrail","pintrail_note","pintrail_frame"].forEach(function(k){u.searchParams.delete(k)});parent.history.replaceState(null,"",P+u.pathname+u.search+u.hash)}}catch(e){}}
["pushState","replaceState"].forEach(function(k){var o=history[k];history[k]=function(){var r=o.apply(this,arguments);s();return r}});
addEventListener("popstate",s);})();`;
  return `<script>${js.replace(/<\//g, "<\\/")}</script>`;
}

export function serviceWorker(token: string, origin: string) {
  const js = `const T=${JSON.stringify(token)},O=new URL(${JSON.stringify(origin)}),P="/v/"+T+"/";
const site=h=>h.toLowerCase().replace(/^www\\./,"");
self.addEventListener("install",()=>self.skipWaiting());
self.addEventListener("activate",e=>e.waitUntil(self.clients.claim()));
self.addEventListener("fetch",e=>{const r=e.request;
if(r.mode==="navigate")return;
let u;try{u=new URL(r.url)}catch{return}
let mine=false;
if(u.origin===self.location.origin){if(u.pathname.startsWith(P)||u.pathname==="/p.js"||u.pathname.startsWith("/api/embed/"))return;mine=true}
else if(/^https?:$/.test(u.protocol)&&site(u.hostname)===site(O.hostname))mine=true;
if(!mine)return;
const to=P+"${RAW}"+u.pathname+u.search;
const body=r.method==="GET"||r.method==="HEAD"?Promise.resolve(undefined):r.clone().arrayBuffer();
// Nytt svar med samme innhold: siden ser da sin egen adresse (response.url), ikke Pintrails.
e.respondWith(body.then(b=>fetch(to,{method:r.method,headers:r.headers,body:b,credentials:"same-origin",redirect:"follow",signal:r.signal}))
.then(x=>new Response(r.method==="HEAD"||x.status===204||x.status===304?null:x.body,{status:x.status,statusText:x.statusText,headers:x.headers}))
.catch(()=>fetch(r)));
});`;
  return new Response(js, {
    headers: {
      "content-type": "text/javascript; charset=utf-8",
      "cache-control": "no-cache",
      "service-worker-allowed": `/v/${token}/`,
      "x-robots-tag": "noindex",
    },
  });
}

export function shell(name: string, src: string, scope: string, icon = "") {
  const title = attr(`${name} · Pintrail`);
  return new Response(
    `<!doctype html><html lang="nb"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>${icon}
<style>
*{box-sizing:border-box}html,body{margin:0;height:100%;background:#FFFDF2;color:#000;font:14px/1.4 system-ui,-apple-system,"Segoe UI",Roboto,Arial,sans-serif}
.wrap{display:grid;grid-template-columns:340px 1fr;height:100%}
#pintrail-side{display:block;position:relative;height:100%;min-width:0;border-right:1.5px solid #000;overflow:hidden}
#pintrail-side .wait{padding:20px 16px;color:#3a3a36}
iframe{display:block;width:100%;height:100%;border:0;background:#fff}
.toggle{position:fixed;top:50%;left:340px;transform:translate(-1px,-50%);z-index:5;width:22px;height:52px;border:1.5px solid #000;border-left:0;border-radius:0 8px 8px 0;background:#FFFDF2;cursor:pointer;font:700 14px/1 system-ui;color:#000;padding:0}
.toggle:focus-visible{outline:3px solid #1D4ED8;outline-offset:2px}
.closed .wrap{grid-template-columns:0 1fr}.closed #pintrail-side{border:0}.closed .toggle{left:0}
.shade{display:none}
@media (max-width:860px){.wrap,.closed .wrap{grid-template-columns:minmax(0,1fr)}#pintrail-side{position:fixed;left:0;top:0;bottom:0;width:min(340px,88vw);z-index:4;box-shadow:0 6px 24px rgba(0,0,0,.25)}.toggle{top:auto;bottom:76px;left:auto;right:12px;transform:none;width:auto;height:44px;padding:0 16px;border:1.5px solid #000;border-radius:999px;font:600 14px/1 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.18)}.closed .toggle{left:auto}
.shade{display:block;position:fixed;inset:0;z-index:3;background:rgba(0,0,0,.25);border:0;padding:0}
.closed #pintrail-side,.closed .shade{display:none}}
</style></head>
<body><div class="wrap"><div id="pintrail-side"><p class="wait">Laster kommentarer …</p></div><iframe id="pintrail-frame" title="${title}"></iframe></div>
<button class="shade" type="button" tabindex="-1" aria-hidden="true"></button>
<button class="toggle" type="button" aria-controls="pintrail-side" aria-expanded="true" aria-label="Skjul kommentarlisten">‹</button>
<script>
if(window!==top){var u=new URL(location.href);u.searchParams.set("pintrail_frame","1");location.replace(u.href);}
(function(){var f=document.getElementById("pintrail-frame"),src=${JSON.stringify(src)},done=false;
function go(){if(done)return;done=true;f.src=src;}
var sw=navigator.serviceWorker;if(!sw)return go();
setTimeout(go,3000);
sw.register(${JSON.stringify(scope + SW_FILE)},{scope:${JSON.stringify(scope)}}).then(function(){return sw.ready}).then(go,go);})();
(function(){var b=document.querySelector(".toggle"),root=document.documentElement;
var small=matchMedia("(max-width:860px)");
function set(o){root.classList.toggle("closed",!o);b.textContent=small.matches?(o?"Lukk listen":"Alle kommentarer"):(o?"‹":"›");b.setAttribute("aria-expanded",String(o));b.setAttribute("aria-label",o?"Skjul kommentarlisten":"Vis kommentarlisten");}
set(!small.matches);
b.addEventListener("click",function(){set(root.classList.contains("closed"));});
document.querySelector(".shade").addEventListener("click",function(){set(false);});})();
</script></body></html>`,
    { headers: { "content-type": "text/html; charset=utf-8", "cache-control": "private, no-store", "referrer-policy": "no-referrer", "x-robots-tag": "noindex, nofollow" } },
  );
}


function attr(s: string) {
  return s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
}
