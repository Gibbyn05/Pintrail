/*
 * Pintrail – kommentarpanelet («glasspanelet») som legges inn på testsiden:
 *   <script src="https://pintrail.io/p.js" data-project="EMBEDKEY" defer></script>
 *
 * Panelet vises bare for den som kommer via en Pintrail-lenke (?pintrail=TOKEN).
 * Tokenet huskes i localStorage for dette domenet, så kunden kan klikke seg rundt på siden.
 *
 * Hver lapp lagrer flere «adresser» (CSS-velger, tekstavtrykk, prosentposisjon inni elementet,
 * skjermbredde). Skriptet prøver dem i rekkefølge, og en lapp som ikke finnes sikkert,
 * havner i listen i stedet for på feil sted.
 */
import { finder } from "@medv/finder";
import { domToCanvas } from "modern-screenshot";

type Priority = "low" | "mid" | "high";
type Device = "mobile" | "tablet" | "desktop";
type Lang = "nb" | "en";

type Note = {
  id: string;
  round: number;
  author_role: "client" | "owner";
  author_name: string;
  body: string;
  priority: Priority;
  status: "open" | "in_progress" | "resolved";
  page_path: string;
  selector: string | null;
  text_snippet: string | null;
  text_before: string | null;
  text_after: string | null;
  x_pct: number | null;
  y_pct: number | null;
  viewport_w: number | null;
  device: Device | null;
  created_at: string;
};

type Session = {
  role: "client" | "owner";
  me: string;
  studio: string;
  logo: string | null;
  lang: Lang;
  round: number;
  roundsIncluded: number;
  comments: Note[];
};

type Placed = { note: Note; el: Element | null; reason: "" | "missing" | "hidden" | "device" };

const STR = {
  nb: {
    add: "Legg til kommentar",
    adding: "Klikk der du vil kommentere",
    cancel: "Avbryt",
    save: "Lagre kommentar",
    saving: "Lagrer …",
    notes: (n: number) => (n === 1 ? "1 kommentar" : `${n} kommentarer`),
    list: "Liste",
    hide: "Skjul panelet",
    show: "Pintrail",
    placeholder: "F.eks. endre fargen på teksten her",
    importance: "Hvor viktig?",
    prio: { low: "Lav", mid: "Middels", high: "Høy" } as Record<Priority, string>,
    resolve: "Merk som rettet",
    start: "Start arbeid",
    inProgress: "Under arbeid",
    reopen: "Åpne igjen",
    backToOpen: "Tilbake til åpen",
    remove: "Slett",
    resolved: "Rettet",
    round: (r: number) => `Runde ${r}`,
    extra: "tillegg",
    onPage: "På denne siden",
    loose: "Fant ikke stedet",
    looseHelp: "Siden er endret siden kommentaren ble skrevet, eller elementet er skjult.",
    hidden: "Ligger på et skjult element (f.eks. meny)",
    madeOn: (d: Device) => `Laget på ${d === "mobile" ? "mobil" : d === "tablet" ? "nettbrett" : "PC"}`,
    otherPages: "På andre sider",
    showResolved: "Vis rettede",
    empty: "Ingen kommentarer her ennå.",
    portal: "Til prosjektsiden",
    dashboard: "Til dashbordet",
    error: "Noe gikk galt. Prøv igjen.",
    escHint: "Esc avbryter",
    you: "deg",
    close: "Lukk",
    search: "Søk i kommentarer",
    active: (n: number) => `${n} aktive`,
    done: (n: number) => `${n} rettet`,
    thisPage: "Denne siden",
    noMatch: "Ingen treff.",
    noneDone: "Ingen rettede kommentarer ennå.",
    now: "nå nettopp",
    hideSide: "Skjul listen",
    name: "Navnet ditt",
    namePh: "Skriv navnet ditt",
  },
  en: {
    add: "Add comment",
    adding: "Click where you want to comment",
    cancel: "Cancel",
    save: "Save comment",
    saving: "Saving …",
    notes: (n: number) => (n === 1 ? "1 comment" : `${n} comments`),
    list: "List",
    hide: "Hide panel",
    show: "Pintrail",
    placeholder: "E.g. change the color of this text",
    importance: "How important?",
    prio: { low: "Low", mid: "Medium", high: "High" } as Record<Priority, string>,
    resolve: "Mark as fixed",
    start: "Start work",
    inProgress: "In progress",
    reopen: "Reopen",
    backToOpen: "Back to open",
    remove: "Delete",
    resolved: "Fixed",
    round: (r: number) => `Round ${r}`,
    extra: "extra",
    onPage: "On this page",
    loose: "Couldn't find the spot",
    looseHelp: "The page changed after the comment was made, or the element is hidden.",
    hidden: "On a hidden element (e.g. a menu)",
    madeOn: (d: Device) => `Made on ${d}`,
    otherPages: "On other pages",
    showResolved: "Show fixed",
    empty: "No comments here yet.",
    portal: "Go to the project page",
    dashboard: "Go to the dashboard",
    error: "Something went wrong. Try again.",
    escHint: "Esc cancels",
    you: "you",
    close: "Close",
    search: "Search comments",
    active: (n: number) => `${n} active`,
    done: (n: number) => `${n} fixed`,
    thisPage: "This page",
    noMatch: "No matches.",
    noneDone: "No fixed comments yet.",
    now: "just now",
    hideSide: "Hide list",
    name: "Your name",
    namePh: "Type your name",
  },
};

(function main() {
  if (typeof window === "undefined" || (window as unknown as { __pintrail?: boolean }).__pintrail) return;
  (window as unknown as { __pintrail?: boolean }).__pintrail = true;

  const script = document.currentScript as HTMLScriptElement | null;
  const key = script?.dataset.project || "";
  const demo = script?.hasAttribute("data-demo") === true;
  if (!script || (!key && !demo)) return;
  const API = new URL(script.src).origin;
  const STORE = `pintrail:${key}`;

  // Kommentarvisningen på Pintrail-domenet (/v/<token>/…) setter disse.
  const proxy = script.dataset.proxy ? new URL(script.dataset.proxy) : null;
  const origin = script.dataset.origin || "";
  const proxyPrefix = proxy ? proxy.pathname.replace(/\/+$/, "") : "";

  // ---------- Token fra lenken ----------
  const url = new URL(location.href);
  const fromUrl = demo || proxy ? null : url.searchParams.get("pintrail");
  const focusId = url.searchParams.get("pintrail_note");
  if (fromUrl || focusId || url.searchParams.has("pintrail_frame")) {
    if (fromUrl) try { localStorage.setItem(STORE, fromUrl); } catch { /* privat modus */ }
    url.searchParams.delete("pintrail");
    url.searchParams.delete("pintrail_note");
    url.searchParams.delete("pintrail_frame");
    history.replaceState(history.state, "", url.toString());
  }
  let token = demo ? null : proxy ? script.dataset.token || null : fromUrl;
  if (!demo && !token) try { token = localStorage.getItem(STORE); } catch { token = null; }
  if (!demo && !token) return; // vanlige besøkende ser ingenting

  // Stien på kundens nettsted (i visningen: uten /v/<token>-prefikset).
  const pagePath = () => {
    let path = location.pathname;
    if (proxy && path.startsWith(proxyPrefix)) path = path.slice(proxyPrefix.length);
    return path.replace(/\/+$/, "") || "/";
  };
  // Den ekte adressen til siden, uten Pintrail-parametre.
  const cleanHref = () => {
    const u = proxy ? new URL(pagePath() + location.search, origin) : new URL(location.href);
    u.searchParams.delete("pintrail");
    u.searchParams.delete("pintrail_note");
    u.searchParams.delete("pintrail_frame");
    u.hash = "";
    return u.toString();
  };
  if (proxy) keepInViewer(proxy, origin);
  const device = (): Device => (innerWidth < 768 ? "mobile" : innerWidth < 1024 ? "tablet" : "desktop");

  // ---------- API ----------
  async function api<T>(path: string, body?: Record<string, unknown>): Promise<T> {
    if (demo) throw new Error("Demo sessions cannot access the API");
    const res = await fetch(API + path, body
      ? { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ token, key, ...body }) }
      : { method: "GET" });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw Object.assign(new Error(json.error || "error"), { status: res.status });
    return json as T;
  }

  const start = () => {
    if (demo) {
      boot({ role: "client", me: "", studio: "Pintrail", logo: null, lang: "en", round: 1, roundsIncluded: 1, comments: [] });
      return;
    }
    api<Session>(`/api/embed/session?token=${encodeURIComponent(token!)}&key=${encodeURIComponent(key)}`)
      .then(boot)
      .catch((e: { status?: number }) => {
        if (e.status === 404) try { localStorage.removeItem(STORE); } catch { /* */ }
      });
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
  else queueMicrotask(start);

  // ---------- Panelet ----------
  function boot(session: Session) {
    const L = demo ? { ...STR.en, save: "Add comment" } : STR[session.lang] ?? STR.nb;
    let notes = session.comments;
    let placed: Placed[] = [];
    let adding = false;
    let openId: string | null = focusId;
    let sideOpen = false; // flytende liste (når panelet ligger rett på nettsiden)
    let tab: "open" | "resolved" = "open";
    let query = "";
    let expandedId: string | null = null;
    let minimized = !demo && sessionStorage.getItem(STORE + ":min") === "1";
    let editor: { el: Element; x: number; y: number; cx: number; cy: number } | null = null;
    const NAME = "pintrail:name";
    let myName = demo ? "Guest" : "";
    if (!demo) try { myName = localStorage.getItem(NAME) || ""; } catch { /* privat modus */ }

    const host = document.createElement("pintrail-panel");
    host.setAttribute("data-pintrail", "");
    Object.assign(host.style, { position: "fixed", inset: "0", zIndex: "2147483646", pointerEvents: "none" });
    const root = host.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${CSS}</style>
      <div class="layer" part="layer"></div>
      <div class="hover" hidden></div>
      <div class="pop" hidden></div>
      <div class="bar" role="toolbar"></div>`;
    document.documentElement.appendChild(host);

    // I kommentarvisningen ligger siden i en iframe, og listen står fast til venstre i rammen rundt.
    const shellHost = (() => {
      if (!proxy) return null;
      try { return window.parent !== window ? (parent.document.getElementById("pintrail-side") as HTMLElement | null) : null; } catch { return null; }
    })();
    const docked = !!shellHost;
    let sideRoot: ShadowRoot;
    if (shellHost) {
      sideRoot = shellHost.shadowRoot ?? shellHost.attachShadow({ mode: "open" });
      sideRoot.innerHTML = `<style>${CSS}</style><aside class="side docked"></aside>`;
      try {
        parent.history.replaceState(null, "", proxyPrefix + (pagePath() === "/" ? "/" : pagePath()) + location.search + location.hash);
        parent.document.title = document.title;
        addEventListener("pagehide", () => sideRoot.querySelector(".side")?.classList.add("busy"));
      } catch { /* */ }
    } else {
      sideRoot = root;
      root.insertBefore(Object.assign(document.createElement("aside"), { className: "side float", hidden: true }), root.querySelector(".bar"));
    }
    const side = sideRoot.querySelector(".side") as HTMLElement;

    const layer = root.querySelector(".layer") as HTMLDivElement;
    const hoverBox = root.querySelector(".hover") as HTMLDivElement;
    const pop = root.querySelector(".pop") as HTMLDivElement;
    const bar = root.querySelector(".bar") as HTMLDivElement;

    const isOurs = (e: Event) => e.composedPath().includes(host);
    const pageNotes = () => notes.filter((n) => n.page_path === pagePath());
    const tabOf = (n: Note): "open" | "resolved" => (n.status === "resolved" ? "resolved" : "open");
    const openOnPage = () => notes.filter((n) => n.page_path === pagePath() && n.status !== "resolved").length;

    // ---------- Finn igjen ----------
    function resolveAll() {
      const dev = device();
      placed = pageNotes().map((note) => {
        const el = locate(note);
        if (!el) return { note, el: null, reason: note.device && note.device !== dev ? "device" : "missing" };
        if (!visible(el)) return { note, el: null, reason: "hidden" };
        return { note, el, reason: "" };
      });
    }

    // ---------- Tegn ----------
    function renderPins() {
      layer.textContent = "";
      placed.forEach((p) => {
        if (!p.el || (tabOf(p.note) !== tab && p.note.id !== openId)) return;
        const r = p.el.getBoundingClientRect();
        const x = r.left + r.width * (p.note.x_pct ?? 0.5);
        const y = r.top + r.height * (p.note.y_pct ?? 0.5);
        if (y < -40 || y > innerHeight + 40 || x < -40 || x > innerWidth + 40) return;
        const pin = document.createElement("button");
        pin.className = `pin${p.note.status === "resolved" ? " done" : ""}${openId === p.note.id ? " active" : ""}`;
        pin.style.left = `${x}px`;
        pin.style.top = `${y}px`;
        pin.setAttribute("aria-label", `${L.prio[p.note.priority]}: ${p.note.body}`);
        pin.innerHTML = PIN_SVG + `<span>${numberOf(p.note)}</span>`;
        pin.addEventListener("click", (e) => {
          e.stopPropagation();
          openId = openId === p.note.id ? null : p.note.id;
          draw();
        });
        layer.appendChild(pin);
      });
    }

    function numberOf(n: Note) {
      return notes.filter((x) => x.page_path === n.page_path).indexOf(n) + 1;
    }

    function renderPop() {
      if (editor) return renderEditor();
      const p = placed.find((x) => x.note.id === openId && x.el);
      if (!p) { pop.hidden = true; return; }
      const n = p.note;
      const r = p.el!.getBoundingClientRect();
      pop.hidden = false;
      pop.className = "pop note";
      pop.innerHTML = noteHtml(n);
      bindNoteActions(pop, n);
      place(pop, r.left + r.width * (n.x_pct ?? 0.5), r.top + r.height * (n.y_pct ?? 0.5));
    }

    function noteHtml(n: Note) {
      const extra = n.round > session.roundsIncluded;
      const mine = session.role === "owner" ? n.author_role === "owner" : n.author_role === "client" && !!myName && n.author_name === myName;
      const canDelete = session.role === "owner" || (n.author_role === "client" && n.status === "open");
      return `<div class="head"><span class="tag ${n.priority}">${L.prio[n.priority]}</span>
        <span class="meta">${esc(n.author_name)}${mine ? ` (${L.you})` : ""} · ${L.round(n.round)}${extra ? ` · ${L.extra}` : ""}</span>
        <button class="x" data-act="close" aria-label="${L.close}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>
        <p class="body">${esc(n.body)}</p>
        ${n.status === "resolved" ? `<p class="resolved">${L.resolved}</p>` : n.status === "in_progress" ? `<p class="resolved">${L.inProgress}</p>` : ""}
        <div class="acts">
          ${session.role === "owner" && n.status === "open" ? `<button class="btn ghost" data-act="status" data-to="in_progress">${L.start}</button>` : ""}
        ${session.role === "owner" && n.status === "in_progress" ? `<button class="btn ghost" data-act="status" data-to="open">${L.backToOpen}</button>` : ""}
        ${session.role === "owner" ? `<button class="btn" data-act="status" data-to="${n.status === "resolved" ? "open" : "resolved"}">${n.status === "resolved" ? L.reopen : L.resolve}</button>` : ""}
          ${canDelete ? `<button class="btn ghost" data-act="delete">${L.remove}</button>` : ""}
        </div>`;
    }

    function bindNoteActions(scope: HTMLElement, n: Note) {
      scope.querySelectorAll<HTMLButtonElement>("[data-act]").forEach((b) =>
        b.addEventListener("click", async (e) => {
          e.stopPropagation();
          const act = b.dataset.act;
          if (act === "close") { openId = null; draw(); return; }
          b.disabled = true;
          try {
            if (act === "status") {
              const status = (b.dataset.to as Note["status"]) || (n.status === "resolved" ? "open" : "resolved");
              if (!demo) await api("/api/embed/comments", { op: "status", id: n.id, status });
              n.status = status;
            } else if (act === "delete") {
              if (!demo) await api("/api/embed/comments", { op: "delete", id: n.id });
              notes = notes.filter((x) => x.id !== n.id);
              if (openId === n.id) openId = null;
            }
            refresh();
          } catch {
            b.disabled = false;
            toast(L.error);
          }
        }),
      );
    }

    function renderEditor() {
      if (!editor) return;
      pop.hidden = false;
      pop.className = "pop note editor";
      const askName = session.role === "client";
      pop.innerHTML = `<form${demo ? ' autocomplete="off"' : ""}>
        ${askName ? `<label class="name"><span>${L.name}</span><input id="pt-name" maxlength="80" autocomplete="${demo ? "off" : "name"}" placeholder="${L.namePh}" value="${esc(myName)}" required></label>` : ""}
        <label class="sr" for="pt-body">${L.placeholder}</label>
        <textarea id="pt-body" rows="3" maxlength="2000" placeholder="${L.placeholder}" required></textarea>
        <fieldset><legend>${L.importance}</legend>
          ${(["low", "mid", "high"] as Priority[]).map((p) => `<label><input type="radio" name="prio" value="${p}"${p === "mid" ? " checked" : ""}><span class="tag ${p}">${L.prio[p]}</span></label>`).join("")}
        </fieldset>
        <div class="acts"><button type="button" class="btn ghost" data-cancel>${L.cancel}</button><button class="btn" type="submit">${L.save}</button></div>
      </form>`;
      place(pop, editor.cx, editor.cy);
      const form = pop.querySelector("form")!;
      const ta = pop.querySelector("textarea")!;
      const nameIn = pop.querySelector<HTMLInputElement>("#pt-name");
      setTimeout(() => (nameIn && !nameIn.value ? nameIn : ta).focus(), 0);
      ta.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && (e.metaKey || e.ctrlKey)) form.requestSubmit();
      });
      pop.querySelector("[data-cancel]")!.addEventListener("click", () => { editor = null; draw(); });
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const body = ta.value.trim();
        const name = nameIn ? nameIn.value.trim() : "";
        if (!body || !editor || (nameIn && !name)) return;
        if (nameIn) { myName = name; if (!demo) try { localStorage.setItem(NAME, name); } catch { /* */ } }
        const prio = (form.querySelector("input[name=prio]:checked") as HTMLInputElement).value as Priority;
        const btn = form.querySelector("button[type=submit]") as HTMLButtonElement;
        btn.disabled = true;
        btn.textContent = L.saving;
        const ed = editor;
        try {
          const anchor = describe(ed.el);
          const fields = {
            body, priority: prio, ...anchor,
            x_pct: ed.x, y_pct: ed.y, viewport_w: innerWidth, device: device(),
          };
          const comment: Note = demo
            ? {
                ...fields, id: crypto.randomUUID(), round: session.round, author_role: "client",
                author_name: name, status: "open", page_path: pagePath(), created_at: new Date().toISOString(),
              }
            : (await api<{ comment: Note }>("/api/embed/comments", {
                ...fields, op: "create", author_name: name || undefined, page_url: cleanHref(),
                screenshot: await capture(ed.el, ed.cx, ed.cy).catch(() => null),
              })).comment;
          notes.push(comment);
          editor = null;
          openId = comment.id;
          refresh();
        } catch {
          btn.disabled = false;
          btn.textContent = L.save;
          toast(L.error);
        }
      });
    }

    // ---------- Listen til venstre ----------
    const back = session.role === "client" ? `${API}/k/${token}` : `${API}/dashboard`;
    const backLink = demo ? "" : `<a class="link" href="${back}" target="_blank" rel="noopener">${session.role === "client" ? L.portal : L.dashboard}</a>`;
    side.innerHTML = `<div class="shead">
        <span class="brand">${session.logo ? `<img src="${esc(session.logo)}" alt="${esc(session.studio)}">` : `<b>${esc(session.studio || "Pintrail")}</b>`}</span>
        ${docked ? "" : `<button class="x" data-close aria-label="${L.hideSide}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button>`}
      </div>
      <label class="search"><svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="8.5" cy="8.5" r="5.5"/><path d="M13 13l4.5 4.5"/></svg>
        <span class="sr">${L.search}</span><input type="search" placeholder="${L.search}"></label>
      <div class="tabs" role="tablist"><button role="tab" data-tab="open"></button><button role="tab" data-tab="resolved"></button></div>
      <div class="items"></div>
      <div class="sfoot">${backLink}</div>`;
    const items = side.querySelector(".items") as HTMLElement;
    side.querySelector("[data-close]")?.addEventListener("click", () => { sideOpen = false; draw(); });
    side.querySelector("input")!.addEventListener("input", (e) => { query = (e.target as HTMLInputElement).value.trim().toLowerCase(); renderSide(); });
    side.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((b) =>
      b.addEventListener("click", () => { tab = b.dataset.tab as typeof tab; expandedId = null; draw(); }),
    );
    items.addEventListener("click", (e) => {
      const b = (e.target as Element).closest<HTMLButtonElement>("button.item");
      if (b) goTo(b.dataset.id!);
    });

    function goTo(id: string) {
      const n = notes.find((x) => x.id === id);
      if (!n) return;
      if (n.page_path !== pagePath()) {
        location.href = `${proxy ? proxy.origin + proxyPrefix : ""}${n.page_path}?pintrail_note=${encodeURIComponent(id)}`;
        return;
      }
      const p = placed.find((x) => x.note.id === id);
      editor = null;
      if (p?.el) {
        expandedId = null;
        openId = id;
        p.el.scrollIntoView({ block: "center", behavior: "smooth" });
        if (!docked && innerWidth < 900) sideOpen = false;
      } else {
        openId = null;
        expandedId = expandedId === id ? null : id;
      }
      draw();
    }

    function renderSide() {
      side.hidden = !docked && !sideOpen;
      side.classList.remove("busy");
      if (side.hidden) return;
      const count = (st: string) => notes.filter((n) => tabOf(n) === st).length;
      side.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((b) => {
        const t = b.dataset.tab!;
        b.textContent = t === "open" ? L.active(count("open")) : L.done(count("resolved"));
        b.setAttribute("aria-selected", String(t === tab));
      });

      const here = pagePath();
      const shown = notes.filter((n) => tabOf(n) === tab && (!query || `${n.body} ${n.author_name}`.toLowerCase().includes(query)));
      const groups = new Map<string, Note[]>();
      groups.set(here, []);
      [...shown].sort((a, b) => a.page_path.localeCompare(b.page_path)).forEach((n) => {
        if (!groups.has(n.page_path)) groups.set(n.page_path, []);
        groups.get(n.page_path)!.push(n);
      });
      groups.get(here)!.sort((a, b) => numberOf(a) - numberOf(b));

      const item = (n: Note) => {
        const p = n.page_path === here ? placed.find((x) => x.note.id === n.id) : undefined;
        const mine = session.role === "owner" ? n.author_role === "owner" : n.author_role === "client" && !!myName && n.author_name === myName;
        const off = n.page_path === here && !p?.el;
        return `<li><button class="item${openId === n.id || expandedId === n.id ? " active" : ""}" data-id="${n.id}">
            <span class="num${n.status === "resolved" ? " done" : ""}${off ? " off" : ""}">${numberOf(n)}</span>
            <span class="who"><b>${esc(n.author_name)}</b>${mine ? ` (${L.you})` : ""}<small>${ago(n.created_at)}</small></span>
            <span class="txt">${esc(n.body)}</span>
            <span class="tags"><span class="tag ${n.priority}">${L.prio[n.priority]}</span>
              ${n.status === "in_progress" ? `<span class="badge">${L.inProgress}</span>` : ""}
              ${n.round > session.roundsIncluded ? `<span class="badge">${L.extra}</span>` : ""}
              ${off && p?.reason === "device" && n.device ? `<span class="badge">${L.madeOn(n.device)}</span>` : ""}
              ${off && p?.reason === "hidden" ? `<span class="badge">${L.hidden}</span>` : ""}
              ${off && p?.reason === "missing" ? `<span class="badge">${L.loose}</span>` : ""}
            </span>
          </button>${expandedId === n.id ? `<div class="note inline" data-inline="${n.id}">${noteHtml(n)}</div>` : ""}</li>`;
      };

      const scroll = items.scrollTop;
      let html = "";
      groups.forEach((list, path) => {
        if (!list.length) return;
        html += `<h4 class="group">${path === here ? `${L.thisPage} · ` : ""}<span>${esc(path)}</span></h4><ul>${list.map(item).join("")}</ul>`;
      });
      items.innerHTML = html || `<p class="empty">${query ? L.noMatch : tab === "open" ? L.empty : L.noneDone}</p>`;
      items.scrollTop = scroll;
      const inline = items.querySelector<HTMLElement>("[data-inline]");
      if (inline) {
        const n = notes.find((x) => x.id === inline.dataset.inline);
        if (n) bindNoteActions(inline, n);
        inline.querySelector('[data-act="close"]')?.addEventListener("click", () => { expandedId = null; draw(); });
      }
      if (openId) items.querySelector(`button[data-id="${openId}"]`)?.scrollIntoView({ block: "nearest" });
    }

    function ago(iso: string) {
      const sec = (Date.now() - new Date(iso).getTime()) / 1000;
      const rtf = new Intl.RelativeTimeFormat(session.lang === "en" ? "en" : "nb", { numeric: "auto" });
      if (sec < 60) return L.now;
      if (sec < 3600) return rtf.format(-Math.floor(sec / 60), "minute");
      if (sec < 86400) return rtf.format(-Math.floor(sec / 3600), "hour");
      if (sec < 86400 * 7) return rtf.format(-Math.floor(sec / 86400), "day");
      return new Date(iso).toLocaleDateString(session.lang === "en" ? "en-US" : "nb-NO", { day: "numeric", month: "short" });
    }

    function renderBar() {
      if (docked) {
        // Listen har resten; her bare hovedhandlingen
        bar.className = "bar slim";
        bar.innerHTML = `<button class="btn${adding ? " on" : ""}" data-add aria-pressed="${adding}">${adding ? L.adding : L.add}</button>`;
        bar.querySelector("[data-add]")!.addEventListener("click", () => setAdding(!adding));
        return;
      }
      if (minimized) {
        bar.className = "bar mini";
        bar.innerHTML = `<button class="fab" aria-label="${L.show}">${PIN_SVG}<span>${openOnPage()}</span></button>`;
        bar.querySelector("button")!.addEventListener("click", () => { minimized = false; if (!demo) sessionStorage.removeItem(STORE + ":min"); draw(); });
        return;
      }
      bar.className = "bar";
      bar.innerHTML = `
        <span class="brand">${session.logo ? `<img src="${esc(session.logo)}" alt="${esc(session.studio)}">` : `<b>${esc(session.studio || "Pintrail")}</b>`}</span>
        <button class="count" aria-expanded="${sideOpen}">${L.notes(openOnPage())}</button>
        <button class="btn${adding ? " on" : ""}" data-add aria-pressed="${adding}">${adding ? L.adding : L.add}</button>
        ${backLink}
        <button class="x" data-min aria-label="${L.hide}">–</button>`;
      bar.querySelector("[data-add]")!.addEventListener("click", () => setAdding(!adding));
      bar.querySelector(".count")!.addEventListener("click", () => { sideOpen = !sideOpen; draw(); });
      bar.querySelector("[data-min]")!.addEventListener("click", () => {
        minimized = true;
        sideOpen = false;
        setAdding(false);
        if (!demo) sessionStorage.setItem(STORE + ":min", "1");
        draw();
      });
    }

    function draw() {
      if (minimized && !docked) {
        layer.textContent = "";
        pop.hidden = true;
        side.hidden = true;
      } else {
        renderPins();
        renderPop();
        renderSide();
      }
      renderBar();
    }

    function refresh() {
      resolveAll();
      draw();
    }

    // ---------- Legg til ----------
    function setAdding(on: boolean) {
      adding = on;
      if (on) { editor = null; openId = null; }
      hoverBox.hidden = true;
      document.documentElement.style.cursor = on ? "crosshair" : "";
      draw();
    }

    const onMove = (e: PointerEvent) => {
      if (!adding || isOurs(e)) { hoverBox.hidden = true; return; }
      const el = e.target as Element;
      if (!(el instanceof Element)) return;
      const r = el.getBoundingClientRect();
      hoverBox.hidden = false;
      Object.assign(hoverBox.style, { left: `${r.left}px`, top: `${r.top}px`, width: `${r.width}px`, height: `${r.height}px` });
    };
    const swallow = (e: Event) => {
      if (!adding || isOurs(e)) return;
      e.preventDefault();
      e.stopPropagation();
      e.stopImmediatePropagation();
    };
    const onClick = (e: MouseEvent) => {
      if (isOurs(e)) return;
      if (!adding) {
        if (openId && !editor) { openId = null; draw(); }
        return;
      }
      swallow(e);
      const el = e.target as Element;
      if (!(el instanceof Element) || el === document.documentElement) return;
      const r = el.getBoundingClientRect();
      editor = {
        el,
        x: r.width ? (e.clientX - r.left) / r.width : 0.5,
        y: r.height ? (e.clientY - r.top) / r.height : 0.5,
        cx: e.clientX,
        cy: e.clientY,
      };
      adding = false;
      hoverBox.hidden = true;
      document.documentElement.style.cursor = "";
      draw();
    };
    document.addEventListener("pointermove", onMove, true);
    document.addEventListener("click", onClick, true);
    ["mousedown", "mouseup", "pointerdown", "pointerup", "submit"].forEach((t) =>
      document.addEventListener(t, swallow, { capture: true, passive: false }),
    );
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      if (editor) { editor = null; draw(); }
      else if (adding) setAdding(false);
      else if (openId) { openId = null; draw(); }
      else if (sideOpen) { sideOpen = false; draw(); }
    });

    // ---------- Hold på plass ----------
    let frame = 0;
    const redraw = () => {
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0;
        if (minimized && !docked) return;
        renderPins();
        if (!pop.hidden) {
          if (editor) {
            // Editoren følger elementet ved scroll
            const r = editor.el.getBoundingClientRect();
            editor.cx = r.left + r.width * editor.x;
            editor.cy = r.top + r.height * editor.y;
            place(pop, editor.cx, editor.cy);
          } else renderPop();
        }
      });
    };
    addEventListener("scroll", redraw, { capture: true, passive: true });
    let resizeT = 0;
    const later = () => { clearTimeout(resizeT); resizeT = window.setTimeout(() => { if (!editor) refresh(); else redraw(); }, 150); };
    addEventListener("resize", later);
    new ResizeObserver(later).observe(document.body);
    new MutationObserver((muts) => {
      if (muts.every((m) => host.contains(m.target) || m.target === host)) return;
      later();
    }).observe(document.body, { childList: true, subtree: true, attributes: true, characterData: true });
    // SPA-navigasjon
    let lastPath = pagePath();
    setInterval(() => {
      if (pagePath() !== lastPath) { lastPath = pagePath(); openId = null; editor = null; refresh(); }
    }, 500);

    let toastT = 0;
    function toast(msg: string) {
      let t = root.querySelector(".toast") as HTMLDivElement | null;
      if (!t) { t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); root.appendChild(t); }
      t.textContent = msg;
      clearTimeout(toastT);
      toastT = window.setTimeout(() => t!.remove(), 3500);
    }

    function place(box: HTMLElement, x: number, y: number) {
      const w = box.offsetWidth || 280;
      const h = box.offsetHeight || 160;
      let left = x + 18;
      if (left + w > innerWidth - 12) left = x - w - 18;
      left = Math.max(12, Math.min(left, innerWidth - w - 12));
      // Følger stedet lappen hører til. Ved bunnen av skjermen legges den over punktet i stedet.
      let top = y - 24;
      if (top + h > innerHeight - 84 && y - h + 24 >= 12) top = y - h + 24;
      // Smal skjerm: ikke plass ved siden av punktet, så lappen legges under (eller over) det i stedet for oppå pinnen.
      if (innerWidth - w < 2 * 18 + 24) {
        left = Math.max(12, Math.min(x - w / 2, innerWidth - w - 12));
        top = y + 14;
        if (top + h > innerHeight - 84 && y - h - 40 >= 12) top = y - h - 40;
      }
      box.style.left = `${left}px`;
      box.style.top = `${top}px`;
    }

    refresh();
    if (focusId) {
      const p = placed.find((x) => x.note.id === focusId);
      if (p?.el) p.el.scrollIntoView({ block: "center" });
      else if (p) { sideOpen = true; expandedId = p.note.id; openId = null; draw(); }
    }
  }
})();

// ---------- Adresser til elementet ----------

const norm = (s: string | null | undefined) => (s ?? "").replace(/\s+/g, " ").trim();

// Unngå autogenererte navn (Framer, Webflow, Tailwind, CSS-moduler, styled-components)
function generated(name: string) {
  return (
    /^framer-/.test(name) ||
    /[:[\]/!@]/.test(name) ||
    /\d{3,}/.test(name) ||
    /^(css|sc|jsx|emotion|svelte)-/i.test(name) ||
    /[a-z]+_[a-zA-Z0-9]{5,}$/.test(name) ||
    /^[a-zA-Z]{1,3}[A-Za-z0-9]{5,}$/.test(name) && /[A-Z]/.test(name) && /[0-9]/.test(name) ||
    name.length > 40
  );
}

// textContent (ikke innerText): uavhengig av CSS som text-transform, og billigere
function ownText(el: Element) {
  return norm(el.textContent);
}

const SKIP = "[data-pintrail], script, style, noscript, template";

// Går bare nedover i grener som inneholder teksten; de dypeste treffene returneres.
function findByText(probe: string): Element[] {
  const hits: Element[] = [];
  const visit = (el: Element) => {
    let childHit = false;
    for (const c of Array.from(el.children)) {
      if (c.matches(SKIP)) continue;
      if (ownText(c).includes(probe)) {
        childHit = true;
        visit(c);
      }
    }
    if (!childHit && el !== document.body) hits.push(el);
  };
  if (ownText(document.body).includes(probe)) visit(document.body);
  return hits;
}

function describe(el: Element) {
  let selector: string | null = null;
  try {
    selector = finder(el, {
      idName: (n) => !generated(n),
      className: (n) => !generated(n),
      attr: (n, v) => (n === "data-testid" || n === "aria-label" || n === "name") && v.length < 60,
      timeoutMs: 400,
      seedMinLength: 2,
    });
  } catch {
    selector = null;
  }
  const text = ownText(el);
  const snippet = text ? text.slice(0, 120) : null;
  let before: string | null = null;
  let after: string | null = null;
  if (snippet && el.parentElement) {
    const ctx = norm(el.parentElement.textContent);
    const i = ctx.indexOf(snippet.slice(0, 60));
    if (i >= 0) {
      before = ctx.slice(Math.max(0, i - 30), i);
      after = ctx.slice(i + snippet.length, i + snippet.length + 30);
    }
  }
  return { selector, text_snippet: snippet, text_before: before, text_after: after };
}

function textMatches(el: Element, snippet: string) {
  const t = ownText(el);
  const probe = snippet.slice(0, 40);
  return t.includes(probe);
}

function locate(n: { selector: string | null; text_snippet: string | null; text_before: string | null; text_after: string | null }): Element | null {
  // 1. CSS-velger, kontrollert mot teksten
  if (n.selector) {
    try {
      const el = document.querySelector(n.selector);
      if (el && !el.closest("[data-pintrail]") && (!n.text_snippet || textMatches(el, n.text_snippet))) return el;
    } catch { /* ugyldig velger */ }
  }
  // 2. Tekstavtrykk: dypeste element som inneholder teksten, kontekst avgjør ved flere treff
  if (n.text_snippet && n.text_snippet.length >= 3) {
    const best = findByText(n.text_snippet.slice(0, 40));
    if (best.length === 1) return best[0];
    if (best.length > 1 && (n.text_before || n.text_after)) {
      const scored = best.filter((h) => {
        const ctx = ownText(h.parentElement ?? h);
        return (!n.text_before || ctx.includes(n.text_before.slice(-15))) && (!n.text_after || ctx.includes(n.text_after.slice(0, 15)));
      });
      if (scored.length === 1) return scored[0];
    }
  }
  return null;
}

function visible(el: Element) {
  const r = el.getBoundingClientRect();
  if (r.width === 0 && r.height === 0) return false;
  const s = getComputedStyle(el);
  return s.visibility !== "hidden" && s.display !== "none" && parseFloat(s.opacity || "1") > 0.05;
}

// ---------- Skjermbilde av området ----------

async function capture(el: Element, cx: number, cy: number): Promise<string | null> {
  // Velg et område rundt elementet som er stort nok til å gi mening
  let area: Element = el;
  let r = area.getBoundingClientRect();
  while (area.parentElement && area.parentElement !== document.body && (r.width < 320 || r.height < 160)) {
    const pr = area.parentElement.getBoundingClientRect();
    if (pr.height > 900 || pr.width > 1600) break;
    area = area.parentElement;
    r = pr;
  }
  if (r.width < 2 || r.height < 2 || r.height > 1400) return null;
  const scale = Math.min(1, 900 / r.width);
  const work = domToCanvas(area, {
    scale,
    backgroundColor: getComputedStyle(document.body).backgroundColor || "#ffffff",
    filter: (node) => !(node instanceof Element && node.hasAttribute("data-pintrail")),
    timeout: 3000,
  });
  const canvas = await Promise.race([work, new Promise<null>((res) => setTimeout(() => res(null), 4000))]);
  if (!canvas) return null;
  // Marker stedet kunden klikket
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const px = ((cx - r.left) / r.width) * canvas.width;
    const py = ((cy - r.top) / r.height) * canvas.height;
    ctx.beginPath();
    ctx.arc(px, py, 10, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(29,78,216,.85)";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fff";
    ctx.stroke();
  }
  const data = canvas.toDataURL("image/jpeg", 0.72);
  return data.length < 2_700_000 ? data : null;
}

function esc(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}

// I visningen peker sidens lenker (via <base>) til det ekte nettstedet.
// Skriv dem om slik at kunden blir i visningen og panelet følger med.
function keepInViewer(proxy: URL, origin: string) {
  const site = (h: string) => h.toLowerCase().replace(/^www\./, "");
  let target: URL;
  try { target = new URL(origin); } catch { return; }
  const prefix = proxy.origin + proxy.pathname.replace(/\/+$/, "");

  const fix = (a: HTMLAnchorElement) => {
    const raw = a.getAttribute("href");
    if (!raw || /^(javascript|mailto|tel|sms|data|blob):/i.test(raw) || a.hasAttribute("download")) return;
    let u: URL;
    try { u = new URL(raw, document.baseURI); } catch { return; }
    if (!/^https?:$/.test(u.protocol) || site(u.hostname) !== site(target.hostname)) return;
    const next = prefix + u.pathname + u.search + u.hash;
    if (raw !== next) a.setAttribute("href", next);
    if (a.target === "_top" || a.target === "_parent") a.removeAttribute("target");
  };
  const scan = (root: ParentNode) => root.querySelectorAll?.("a[href]").forEach((a) => fix(a as HTMLAnchorElement));

  // Skjema som sender med GET (typisk søk) blir i visningen i stedet for å gå til det ekte nettstedet.
  const onSubmit = (e: Event) => {
    if (e.defaultPrevented) return;
    const f = e.target as HTMLFormElement;
    if (!(f instanceof HTMLFormElement) || (f.method || "get").toLowerCase() !== "get") return;
    if (f.target && f.target !== "_self" && f.target !== "_top" && f.target !== "_parent") return;
    let u: URL;
    try { u = new URL(f.getAttribute("action") || location.href, document.baseURI); } catch { return; }
    const ours = u.origin === location.origin && !u.pathname.startsWith(proxy.pathname.replace(/\/+$/, "") + "/");
    if (!ours && !(/^https?:$/.test(u.protocol) && site(u.hostname) === site(target.hostname))) return;
    const q = new URLSearchParams();
    new FormData(f, (e as SubmitEvent).submitter ?? undefined).forEach((v, k) => { if (typeof v === "string") q.append(k, v); });
    e.preventDefault();
    location.assign(prefix + u.pathname + (q.toString() ? "?" + q : ""));
  };

  // Med service workeren står siden på den ekte stien, så skript på siden kan styre lenkene selv.
  // Vi tar bare vanlige klikk som ellers ville forlatt visningen.
  if ((window as unknown as { __pintrailSW?: number }).__pintrailSW) {
    const prefixPath = proxy.pathname.replace(/\/+$/, "");
    addEventListener("click", (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.hasAttribute("download") || (a.target && a.target !== "_self" && a.target !== "_top" && a.target !== "_parent")) return;
      let u: URL;
      try { u = new URL(a.href); } catch { return; }
      const ours = u.origin === location.origin && !u.pathname.startsWith(prefixPath + "/");
      if (!ours && !(/^https?:$/.test(u.protocol) && site(u.hostname) === site(target.hostname))) return;
      if (u.pathname === location.pathname && u.search === location.search && u.hash) return; // anker på samme side
      e.preventDefault();
      location.assign(prefix + u.pathname + u.search + u.hash);
    });
    addEventListener("submit", onSubmit);
    return;
  }

  // Ta også lenker som skriptene på siden endrer i farten, rett før de brukes.
  document.addEventListener("click", (e) => {
    const a = (e.target as Element | null)?.closest?.("a[href]");
    if (a) fix(a as HTMLAnchorElement);
  }, true);
  const run = () => {
    scan(document);
    new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "attributes" && m.target instanceof HTMLAnchorElement) fix(m.target);
        m.addedNodes.forEach((n) => {
          if (n instanceof HTMLAnchorElement) fix(n);
          else if (n instanceof Element) scan(n);
        });
      }
    }).observe(document.documentElement, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
  };
  addEventListener("submit", onSubmit);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", run);
  else run();
}

const PIN_SVG =`<svg viewBox="0 0 26 32" aria-hidden="true"><path d="M13 1C6.4 1 1 6.1 1 12.6 1 21 13 31 13 31s12-10 12-18.4C25 6.1 19.6 1 13 1z"/></svg>`;

const CSS = `
:host { all: initial; }
* { box-sizing: border-box; }
.layer, .pop, .bar, .hover, .toast { font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #000; }
.layer { position: fixed; inset: 0; overflow: hidden; pointer-events: none; }
.hover { position: fixed; pointer-events: none; outline: 2px dashed #1D4ED8; outline-offset: 2px; background: rgba(29,78,216,.06); border-radius: 3px; }
.pin { position: absolute; transform: translate(-50%, -100%); width: 26px; height: 32px; border: 0; padding: 0; background: none; cursor: pointer; pointer-events: auto; }
.pin svg { width: 26px; height: 32px; filter: drop-shadow(0 2px 0 rgba(0,0,0,.3)); }
.pin path { fill: #1D4ED8; stroke: #000; stroke-width: 1.2; }
.pin span { position: absolute; left: 0; right: 0; top: 6px; text-align: center; color: #fff; font: 600 11px/1 system-ui, sans-serif; }
.pin.done path { fill: #878787; }
.pin.active svg { transform: scale(1.15); transform-origin: 50% 100%; }
.pin:focus-visible, button:focus-visible, a:focus-visible, textarea:focus-visible, input:focus-visible { outline: 3px solid #1D4ED8; outline-offset: 2px; }
.note { background: #FFE9A8; border: 1.5px solid #000; border-radius: 10px; box-shadow: 4px 4px 0 #000; padding: 10px 12px; }
.pop { position: fixed; width: 290px; pointer-events: auto; z-index: 2; }
.head { display: flex; align-items: center; gap: 8px; margin-bottom: 6px; }
.meta { font-size: 12px; color: #3a3a36; flex: 1; min-width: 0; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.body { margin: 0; white-space: pre-wrap; word-wrap: break-word; }
.resolved { margin: 6px 0 0; font-size: 12px; font-weight: 600; }
.acts { display: flex; flex-wrap: wrap; gap: 6px; justify-content: flex-end; margin-top: 10px; }
.tag { display: inline-flex; align-items: center; gap: 5px; font: 600 11px/1 system-ui, sans-serif; padding: 4px 8px 4px 7px; border-radius: 999px; background: #fff; border: 1px solid #000; white-space: nowrap; }
.tag::before { content: ""; width: 8px; height: 8px; border-radius: 50%; }
.tag.low::before { background: #878787; } .tag.mid::before { background: #EF9F27; } .tag.high::before { background: #E24B4A; }
.badge { font-size: 11px; padding: 3px 7px; border: 1px solid #000; border-radius: 999px; background: #fff; white-space: nowrap; }
.btn { font: 600 13px/1 system-ui, sans-serif; padding: 9px 13px; border-radius: 999px; border: 1.5px solid #000; background: #000; color: #FFFDF2; cursor: pointer; white-space: nowrap; }
.btn.ghost { background: transparent; color: #000; }
.btn.on { background: #FFFDF2; color: #000; border-color: #1D4ED8; box-shadow: inset 0 0 0 1.5px #1D4ED8; }
.btn:disabled { opacity: .6; cursor: progress; }
.x { display: inline-grid; place-items: center; border: 0; background: none; cursor: pointer; padding: 4px; color: #000; }
.editor textarea { width: 100%; font: 14px/1.4 system-ui, sans-serif; border: 1px solid #000; border-radius: 6px; padding: 8px; background: #FFFDF2; resize: vertical; }
.editor .name { display: flex; flex-direction: column; gap: 4px; margin-bottom: 8px; font-size: 12px; color: #3a3a36; }
.editor .name input { font: 14px/1.4 system-ui, sans-serif; border: 1px solid #000; border-radius: 6px; padding: 7px 8px; background: #FFFDF2; color: #000; }
.editor fieldset { border: 0; padding: 0; margin: 8px 0 0; display: flex; gap: 6px; flex-wrap: wrap; align-items: center; }
.editor legend { font-size: 12px; color: #3a3a36; margin-bottom: 6px; float: left; width: 100%; }
.editor fieldset label { display: inline-flex; align-items: center; gap: 4px; cursor: pointer; }
.editor fieldset input { margin: 0; accent-color: #000; }
.bar { position: fixed; left: 50%; bottom: 16px; transform: translateX(-50%); display: flex; align-items: center; gap: 8px; padding: 8px 8px 8px 14px; background: #FFFDF2; border: 1.5px solid #000; border-radius: 999px; pointer-events: auto; max-width: calc(100vw - 24px); flex-wrap: wrap; box-shadow: 0 6px 24px rgba(0,0,0,.18); }
.bar.mini { padding: 0; border: 0; background: none; box-shadow: none; left: auto; right: 16px; transform: none; }
.fab { display: flex; align-items: center; gap: 4px; padding: 8px 12px 8px 10px; border-radius: 999px; border: 1.5px solid #000; background: #FFFDF2; cursor: pointer; font: 600 13px/1 system-ui, sans-serif; box-shadow: 0 6px 24px rgba(0,0,0,.18); }
.fab svg { width: 16px; height: 20px; } .fab path { fill: #1D4ED8; stroke: #000; }
.brand b { font-weight: 600; }
.brand img { max-height: 24px; max-width: 120px; object-fit: contain; display: block; }
.count { border: 0; background: none; font: 500 13px/1 system-ui, sans-serif; cursor: pointer; padding: 6px; text-decoration: underline; text-underline-offset: 3px; color: #000; }
.link { font-size: 13px; color: #1D4ED8; padding: 0 4px; }
.side { font: 14px/1.4 system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif; color: #000; background: #FFFDF2; display: flex; flex-direction: column; pointer-events: auto; min-height: 0; }
.side.docked { position: absolute; inset: 0; }
.side.float { position: fixed; left: 12px; top: 12px; bottom: 84px; width: 340px; max-width: calc(100vw - 24px); border: 1.5px solid #000; border-radius: 12px; box-shadow: 0 6px 24px rgba(0,0,0,.18); overflow: hidden; z-index: 3; }
.side.busy .items { opacity: .5; pointer-events: none; }
.shead { display: flex; align-items: center; gap: 8px; padding: 16px 16px 12px; min-height: 56px; }
.shead .brand { flex: 1; }
.search { margin: 0 12px; display: flex; align-items: center; gap: 8px; border: 1px solid #000; border-radius: 999px; padding: 8px 14px; background: #fff; }
.search svg { width: 16px; height: 16px; flex: none; fill: none; stroke: #000; stroke-width: 1.6; stroke-linecap: round; }
.search input { all: unset; flex: 1; min-width: 0; font: 14px/1.2 system-ui, sans-serif; color: #000; }
.search:focus-within { outline: 3px solid #1D4ED8; outline-offset: 2px; }
.tabs { display: flex; gap: 20px; padding: 12px 16px 0; border-bottom: 1px solid rgba(0,0,0,.12); }
.tabs button { all: unset; cursor: pointer; padding: 8px 0 10px; font-weight: 600; color: #878787; border-bottom: 2px solid transparent; margin-bottom: -1px; }
.tabs button[aria-selected="true"] { color: #000; border-bottom-color: #000; }
.tabs button:focus-visible { outline: 3px solid #1D4ED8; outline-offset: 2px; }
.items { flex: 1; overflow: auto; overscroll-behavior: contain; }
.items ul { list-style: none; margin: 0; padding: 0; }
.group { margin: 0; padding: 16px 16px 8px; font: 400 12px/1.3 system-ui, sans-serif; color: #3a3a36; }
.item { all: unset; box-sizing: border-box; display: grid; grid-template-columns: 26px 1fr; column-gap: 12px; row-gap: 5px; width: 100%; padding: 14px 16px; border-bottom: 1px solid rgba(0,0,0,.1); cursor: pointer; }
.item:hover { background: rgba(29,78,216,.05); }
.item.active { background: rgba(29,78,216,.09); box-shadow: inset 3px 0 0 #1D4ED8; }
.item:focus-visible { outline: 3px solid #1D4ED8; outline-offset: -3px; }
.item > :not(.num) { grid-column: 2; }
.num { grid-row: 1 / span 3; width: 24px; height: 24px; border-radius: 50%; background: #1D4ED8; color: #fff; font: 600 11px/22px system-ui, sans-serif; text-align: center; border: 1px solid #000; font-variant-numeric: tabular-nums; }
.num.done { background: #878787; }
.num.off { background: #fff; color: #000; }
.who { font-size: 13px; }
.who b { font-weight: 600; }
.who small { color: #878787; font-size: 12px; margin-left: 8px; }
.item .txt { overflow: hidden; display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; word-break: break-word; }
.tags { display: flex; gap: 6px; flex-wrap: wrap; }
.side .note.inline { margin: 0 16px 14px; box-shadow: none; }
.empty { padding: 24px 16px; color: #3a3a36; margin: 0; }
.sfoot { display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 12px 16px; border-top: 1px solid rgba(0,0,0,.12); }
.bar.slim { padding: 0; border: 0; background: none; box-shadow: none; }
.bar.slim .btn { padding: 12px 18px; box-shadow: 0 6px 24px rgba(0,0,0,.25); }
.help { font-size: 12px; color: #3a3a36; margin: 4px 0; }
.note.inline { margin: 0 0 10px; box-shadow: none; }
.toast { position: fixed; bottom: 80px; left: 50%; transform: translateX(-50%); background: #000; color: #FFFDF2; padding: 10px 14px; border-radius: 10px; pointer-events: none; }
.sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip: rect(0 0 0 0); }
[hidden] { display: none !important; }
@media (max-width: 560px) {
  .bar { left: 8px; right: 8px; transform: none; border-radius: 16px; justify-content: space-between; }
  .bar.mini { left: auto; }
  .link { display: none; }
  .pop { width: calc(100vw - 24px); }
  .side.float { left: 8px; right: 8px; width: auto; }
}
@media (pointer: coarse) {
  .editor textarea, .editor .name input, .search input { font-size: 16px; }
  .btn { padding: 11px 15px; }
}
`;
