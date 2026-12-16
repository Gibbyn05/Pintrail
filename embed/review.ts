/*
 * Pintrail – gjennomgang av bilder og PDF. Kunden klikker på et sted i filen og skriver en lapp,
 * som på en nettside. Lappene lagres med sted i prosent (x, y) og sidetall, så de havner
 * på riktig sted uansett skjermstørrelse.
 *
 * Siden (/r/<token>/<fil>) gir skriptet det det trenger i data-attributter.
 */

type Priority = "low" | "mid" | "high";
type Status = "open" | "in_progress" | "resolved";
type Note = {
  id: string;
  round: number;
  author_role: "client" | "owner";
  author_name: string;
  body: string;
  priority: Priority;
  status: Status;
  x_pct: number | null;
  y_pct: number | null;
  page_no: number | null;
  created_at: string;
};
type Session = { role: "client" | "owner"; me: string; lang: "nb" | "en"; round: number; roundsIncluded: number; comments: Note[] };

const STR = {
  nb: {
    add: "Legg til kommentar",
    adding: "Klikk der du vil kommentere",
    cancel: "Avbryt",
    save: "Lagre lapp",
    saving: "Lagrer …",
    name: "Navnet ditt",
    namePh: "F.eks. Ola Hansen",
    placeholder: "F.eks. gjør logoen litt større",
    importance: "Hvor viktig?",
    prio: { low: "Lav", mid: "Middels", high: "Høy" } as Record<Priority, string>,
    active: (n: number) => `Aktive (${n})`,
    done: (n: number) => `Rettet (${n})`,
    empty: "Ingen kommentarer ennå. Trykk «Legg til kommentar», og klikk der du vil si noe.",
    noneDone: "Ingenting er rettet ennå.",
    start: "Start arbeid",
    resolve: "Merk som rettet",
    reopen: "Åpne igjen",
    backToOpen: "Tilbake til åpen",
    remove: "Slett",
    close: "Lukk",
    you: "deg",
    round: (r: number) => `Runde ${r}`,
    extra: "tillegg",
    inProgress: "Under arbeid",
    resolved: "Rettet",
    page: (n: number) => `Side ${n}`,
    loading: "Laster …",
    loadFail: "Kunne ikke laste filen. Last siden på nytt.",
    error: "Noe gikk galt. Prøv igjen.",
    typeName: "Skriv navnet ditt.",
    confirmDelete: "Slette kommentaren?",
    back: "Tilbake",
  },
  en: {
    add: "Add comment",
    adding: "Click where you want to comment",
    cancel: "Cancel",
    save: "Save note",
    saving: "Saving …",
    name: "Your name",
    namePh: "E.g. Jane Smith",
    placeholder: "E.g. make the logo a bit bigger",
    importance: "How important?",
    prio: { low: "Low", mid: "Medium", high: "High" } as Record<Priority, string>,
    active: (n: number) => `Active (${n})`,
    done: (n: number) => `Fixed (${n})`,
    empty: "No comments yet. Press “Add comment”, then click where you want to say something.",
    noneDone: "Nothing is fixed yet.",
    start: "Start work",
    resolve: "Mark as fixed",
    reopen: "Reopen",
    backToOpen: "Back to open",
    remove: "Delete",
    close: "Close",
    you: "you",
    round: (r: number) => `Round ${r}`,
    extra: "extra",
    inProgress: "In progress",
    resolved: "Fixed",
    page: (n: number) => `Page ${n}`,
    loading: "Loading …",
    loadFail: "Could not load the file. Reload the page.",
    error: "Something went wrong. Try again.",
    typeName: "Enter your name.",
    confirmDelete: "Delete the comment?",
    back: "Back",
  },
};

(function () {
  const me = document.currentScript as HTMLScriptElement | null;
  const d = me?.dataset ?? {};
  const token = d.token || "";
  const key = d.key || "";
  const fileId = d.file || "";
  const src = d.src || "";
  const kind = d.kind === "pdf" ? "pdf" : "image";
  const L = STR[d.lang === "en" ? "en" : "nb"];
  const doc = document.getElementById("doc") as HTMLElement;
  const side = document.getElementById("side") as HTMLElement;
  const addBtn = document.getElementById("add") as HTMLButtonElement;
  const sheet = document.getElementById("sheet") as HTMLElement;
  const hint = document.getElementById("hint") as HTMLElement;
  if (!doc || !side || !addBtn || !sheet) return;

  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
  const NAME = "pintrail:name";
  let myName = "";
  try { myName = localStorage.getItem(NAME) || ""; } catch { /* privat modus */ }

  let session: Session | null = null;
  let notes: Note[] = [];
  let adding = false;
  let tab: "open" | "resolved" = "open";
  let openId: string | null = new URLSearchParams(location.search).get("note");
  let draft: { page: number; x: number; y: number } | null = null;
  const pages: HTMLElement[] = [];

  async function api(path: string, body?: unknown) {
    const res = await fetch(path, body === undefined ? undefined : { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ token, key, ...(body as object) }) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "error");
    return json;
  }

  const tabOf = (n: Note): "open" | "resolved" => (n.status === "resolved" ? "resolved" : "open");
  const numberOf = (n: Note) => notes.indexOf(n) + 1;

  // ---------- Filen ----------
  function addPage(n: number, el: HTMLElement) {
    const wrap = document.createElement("div");
    wrap.className = "page";
    wrap.dataset.page = String(n);
    wrap.appendChild(el);
    const layer = document.createElement("div");
    layer.className = "layer";
    wrap.appendChild(layer);
    wrap.addEventListener("click", (e) => {
      if (!adding) return;
      const r = wrap.getBoundingClientRect();
      draft = { page: n, x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
      setAdding(false);
      renderAll();
    });
    doc.appendChild(wrap);
    pages[n] = wrap;
  }

  async function showFile() {
    doc.innerHTML = `<p class="wait">${L.loading}</p>`;
    if (kind === "image") {
      const img = new Image();
      img.alt = d.name || "";
      img.draggable = false;
      await new Promise<void>((ok, fail) => { img.onload = () => ok(); img.onerror = () => fail(new Error("img")); img.src = src; });
      doc.textContent = "";
      addPage(1, img);
      return;
    }
    // PDF: tegn hver side på et lerret, bredden følger vinduet (maks 1000 px)
    const lib: string = "/pdfjs/pdf.min.mjs";
    const pdfjs = await import(lib);
    pdfjs.GlobalWorkerOptions.workerSrc = "/pdfjs/pdf.worker.min.mjs";
    const pdf = await pdfjs.getDocument({ url: src }).promise;
    doc.textContent = "";
    const width = Math.min(1000, Math.max(280, doc.clientWidth - 32));
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const base = page.getViewport({ scale: 1 });
      const scale = width / base.width;
      const ratio = Math.min(2, window.devicePixelRatio || 1);
      const viewport = page.getViewport({ scale: scale * ratio });
      const canvas = document.createElement("canvas");
      canvas.width = Math.floor(viewport.width);
      canvas.height = Math.floor(viewport.height);
      canvas.style.width = "100%";
      canvas.style.display = "block";
      addPage(i, canvas);
      pages[i].style.width = `${width}px`;
      pages[i].style.aspectRatio = `${base.width} / ${base.height}`;
      await page.render({ canvas, viewport }).promise;
      renderPins();
    }
  }

  // ---------- Tegn ----------
  const PIN = `<svg viewBox="0 0 26 32" aria-hidden="true"><path d="M13 1C6.4 1 1 6.1 1 12.6 1 21 13 31 13 31s12-10 12-18.4C25 6.1 19.6 1 13 1z"/></svg>`;

  function renderPins() {
    pages.forEach((p) => p && (p.querySelector(".layer")!.textContent = ""));
    notes.forEach((n) => {
      if (tabOf(n) !== tab && n.id !== openId) return;
      const p = pages[n.page_no ?? 1];
      if (!p) return;
      const pin = document.createElement("button");
      pin.className = `pin${n.status === "resolved" ? " done" : ""}${openId === n.id ? " active" : ""}`;
      pin.style.left = `${(n.x_pct ?? 0.5) * 100}%`;
      pin.style.top = `${(n.y_pct ?? 0.5) * 100}%`;
      pin.setAttribute("aria-label", `${L.prio[n.priority]}: ${n.body}`);
      pin.innerHTML = `${PIN}<span>${numberOf(n)}</span>`;
      pin.addEventListener("click", (e) => { e.stopPropagation(); select(openId === n.id ? null : n.id); });
      p.querySelector(".layer")!.appendChild(pin);
    });
    if (draft && pages[draft.page]) {
      const pin = document.createElement("div");
      pin.className = "pin draft";
      pin.style.left = `${draft.x * 100}%`;
      pin.style.top = `${draft.y * 100}%`;
      pin.innerHTML = `${PIN}<span>+</span>`;
      pages[draft.page].querySelector(".layer")!.appendChild(pin);
    }
  }

  function renderList() {
    const count = (t: "open" | "resolved") => notes.filter((n) => tabOf(n) === t).length;
    const shown = notes.filter((n) => tabOf(n) === tab);
    side.innerHTML = `<div class="tabs" role="tablist">
        <button role="tab" data-tab="open" aria-selected="${tab === "open"}">${L.active(count("open"))}</button>
        <button role="tab" data-tab="resolved" aria-selected="${tab === "resolved"}">${L.done(count("resolved"))}</button>
      </div>
      ${shown.length ? `<ul>${shown.map((n) => `<li><button class="item${openId === n.id ? " active" : ""}" data-id="${n.id}">
          <span class="num${n.status === "resolved" ? " done" : ""}">${numberOf(n)}</span>
          <span class="who"><b>${esc(n.author_name)}</b>${kind === "pdf" && n.page_no ? `<small>${L.page(n.page_no)}</small>` : ""}</span>
          <span class="txt">${esc(n.body)}</span>
          <span class="tags"><span class="tag ${n.priority}">${L.prio[n.priority]}</span>${n.status === "in_progress" ? `<span class="badge">${L.inProgress}</span>` : ""}${n.round > (session?.roundsIncluded ?? 99) ? `<span class="badge">${L.extra}</span>` : ""}</span>
        </button></li>`).join("")}</ul>` : `<p class="empty">${tab === "open" ? L.empty : L.noneDone}</p>`}`;
    side.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab as typeof tab; renderAll(); }));
    side.querySelectorAll<HTMLButtonElement>("button.item").forEach((b) => b.addEventListener("click", () => select(b.dataset.id!, true)));
  }

  function renderSheet() {
    if (draft) return renderEditor();
    const n = notes.find((x) => x.id === openId);
    if (!n || !session) { sheet.hidden = true; return; }
    const extra = n.round > session.roundsIncluded;
    const mine = session.role === "owner" ? n.author_role === "owner" : n.author_role === "client" && !!myName && n.author_name === myName;
    const canDelete = session.role === "owner" || (n.author_role === "client" && n.status === "open");
    sheet.hidden = false;
    sheet.className = "sheet";
    sheet.innerHTML = `<div class="head"><span class="tag ${n.priority}">${L.prio[n.priority]}</span>
        <span class="meta">${esc(n.author_name)}${mine ? ` (${L.you})` : ""} · ${L.round(n.round)}${extra ? ` · ${L.extra}` : ""}${kind === "pdf" && n.page_no ? ` · ${L.page(n.page_no)}` : ""}</span>
        <button class="x" data-act="close" aria-label="${L.close}">×</button></div>
      <p class="body">${esc(n.body)}</p>
      ${n.status !== "open" ? `<p class="state">${n.status === "resolved" ? L.resolved : L.inProgress}</p>` : ""}
      <div class="acts">
        ${session.role === "owner" && n.status === "open" ? `<button class="btn ghost" data-act="status" data-to="in_progress">${L.start}</button>` : ""}
        ${session.role === "owner" && n.status === "in_progress" ? `<button class="btn ghost" data-act="status" data-to="open">${L.backToOpen}</button>` : ""}
        ${session.role === "owner" ? `<button class="btn" data-act="status" data-to="${n.status === "resolved" ? "open" : "resolved"}">${n.status === "resolved" ? L.reopen : L.resolve}</button>` : ""}
        ${canDelete ? `<button class="btn ghost" data-act="delete">${L.remove}</button>` : ""}
      </div>`;
    sheet.querySelectorAll<HTMLButtonElement>("[data-act]").forEach((b) =>
      b.addEventListener("click", async () => {
        const act = b.dataset.act;
        if (act === "close") { select(null); return; }
        b.disabled = true;
        try {
          if (act === "status") {
            const status = b.dataset.to as Status;
            await api("/api/embed/comments", { op: "status", id: n.id, status });
            n.status = status;
          } else if (act === "delete") {
            if (!confirm(L.confirmDelete)) { b.disabled = false; return; }
            await api("/api/embed/comments", { op: "delete", id: n.id });
            notes = notes.filter((x) => x.id !== n.id);
            openId = null;
          }
          renderAll();
        } catch {
          b.disabled = false;
          toast(L.error);
        }
      }),
    );
  }

  function renderEditor() {
    if (!draft || !session) return;
    const askName = session.role === "client";
    sheet.hidden = false;
    sheet.className = "sheet editor";
    sheet.innerHTML = `<form>
      ${askName ? `<label class="name"><span>${L.name}</span><input id="pt-name" maxlength="80" autocomplete="name" placeholder="${L.namePh}" value="${esc(myName)}" required></label>` : ""}
      <label class="sr" for="pt-body">${L.placeholder}</label>
      <textarea id="pt-body" rows="3" maxlength="2000" placeholder="${L.placeholder}" required></textarea>
      <fieldset><legend>${L.importance}</legend>
        ${(["low", "mid", "high"] as Priority[]).map((p) => `<label><input type="radio" name="prio" value="${p}"${p === "mid" ? " checked" : ""}><span class="tag ${p}">${L.prio[p]}</span></label>`).join("")}
      </fieldset>
      <div class="acts"><button type="button" class="btn ghost" data-cancel>${L.cancel}</button><button class="btn" type="submit">${L.save}</button></div>
    </form>`;
    const form = sheet.querySelector("form")!;
    const ta = sheet.querySelector("textarea")!;
    const nameIn = sheet.querySelector<HTMLInputElement>("#pt-name");
    setTimeout(() => (nameIn && !nameIn.value ? nameIn : ta).focus(), 0);
    sheet.querySelector("[data-cancel]")!.addEventListener("click", () => { draft = null; renderAll(); });
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = nameIn?.value.trim() ?? "";
      if (askName && !name) { toast(L.typeName); nameIn?.focus(); return; }
      const submit = form.querySelector<HTMLButtonElement>("button[type=submit]")!;
      submit.disabled = true;
      submit.textContent = L.saving;
      try {
        const out = await api("/api/embed/comments", {
          op: "create",
          file_id: fileId,
          page_no: draft!.page,
          x_pct: draft!.x,
          y_pct: draft!.y,
          body: ta.value.trim(),
          priority: (form.querySelector<HTMLInputElement>("input[name=prio]:checked")?.value as Priority) || "mid",
          author_name: name,
        });
        if (askName) { myName = name; try { localStorage.setItem(NAME, name); } catch { /* */ } }
        notes.push(out.comment as Note);
        draft = null;
        openId = (out.comment as Note).id;
        tab = "open";
        renderAll();
      } catch (err) {
        submit.disabled = false;
        submit.textContent = L.save;
        toast(err instanceof Error && err.message !== "error" ? err.message : L.error);
      }
    });
  }

  function renderAll() {
    addBtn.setAttribute("aria-pressed", String(adding));
    addBtn.textContent = adding ? L.cancel : L.add;
    hint.hidden = !adding;
    hint.textContent = L.adding;
    document.body.classList.toggle("adding", adding);
    renderPins();
    renderList();
    renderSheet();
  }

  function setAdding(on: boolean) {
    adding = on;
    if (on) { draft = null; openId = null; }
  }

  function select(id: string | null, scroll = false) {
    draft = null;
    openId = id;
    const n = notes.find((x) => x.id === id);
    if (n && tabOf(n) !== tab) tab = tabOf(n);
    renderAll();
    if (n && scroll) pages[n.page_no ?? 1]?.querySelector(".pin.active")?.scrollIntoView({ block: "center", behavior: "smooth" });
  }

  let toastTimer = 0;
  function toast(msg: string) {
    let t = document.getElementById("toast");
    if (!t) { t = document.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t); }
    t.textContent = msg;
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => { t!.hidden = true; }, 3500);
  }

  addBtn.addEventListener("click", () => { setAdding(!adding); renderAll(); });
  addEventListener("keydown", (e) => { if (e.key === "Escape") { if (adding) setAdding(false); else if (draft) draft = null; else openId = null; renderAll(); } });

  // ---------- Start ----------
  (async () => {
    try {
      session = (await api(`/api/embed/session?token=${encodeURIComponent(token)}&key=${encodeURIComponent(key)}&file=${encodeURIComponent(fileId)}`)) as Session;
      notes = session.comments;
      const open = notes.find((x) => x.id === openId);
      if (open) tab = tabOf(open); else openId = null;
      await showFile();
      renderAll();
      if (open) pages[open.page_no ?? 1]?.querySelector(".pin.active")?.scrollIntoView({ block: "center" });
    } catch {
      doc.innerHTML = `<p class="wait">${L.loadFail}</p>`;
    }
  })();
})();
