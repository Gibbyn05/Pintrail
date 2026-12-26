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
  time_sec: number | null;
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
    at: (t: string) => `Ved ${t}`,
    play: "Spill av",
    pause: "Pause",
    mute: "Lyd av",
    unmute: "Lyd på",
    videoHint: "Pause videoen der du vil kommentere, og klikk i bildet",
    videoFail: "Nettleseren kan ikke spille av denne videoen. Prøv Safari eller Chrome, eller be avsender laste opp en MP4 (H.264).",
    timeline: "Tidslinje",
    volume: "Volum",
    zoomIn: "Zoom inn",
    zoomOut: "Zoom ut",
    zoomReset: "Hele videoen",
    frameBack: "Forrige bilde",
    frameFwd: "Neste bilde",
    back1: "1 sekund tilbake",
    fwd1: "1 sekund frem",
    back01: "0,1 sekund tilbake",
    fwd01: "0,1 sekund frem",
    goTo: "Gå til tid (m:ss.mmm)",
    shows: (a: string, b: string) => `Viser ${a} – ${b}`,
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
    at: (t: string) => `At ${t}`,
    play: "Play",
    pause: "Pause",
    mute: "Mute",
    unmute: "Unmute",
    videoHint: "Pause the video where you want to comment, then click the frame",
    videoFail: "Your browser cannot play this video. Try Safari or Chrome, or ask the sender to upload an MP4 (H.264).",
    timeline: "Timeline",
    volume: "Volume",
    zoomIn: "Zoom in",
    zoomOut: "Zoom out",
    zoomReset: "Whole video",
    frameBack: "Previous frame",
    frameFwd: "Next frame",
    back1: "Back 1 second",
    fwd1: "Forward 1 second",
    back01: "Back 0.1 second",
    fwd01: "Forward 0.1 second",
    goTo: "Go to time (m:ss.mmm)",
    shows: (a: string, b: string) => `Showing ${a} – ${b}`,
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
  const kind: "pdf" | "image" | "video" = d.kind === "pdf" ? "pdf" : d.kind === "video" ? "video" : "image";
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
  let draft: { page: number; x: number; y: number; t?: number } | null = null;
  const pages: HTMLElement[] = [];
  let video: HTMLVideoElement | null = null;
  let bar: HTMLElement | null = null;
  let pinKey = "";
  let listHost: HTMLElement = side;

  const fmt = (t: number) => {
    const s = Math.max(0, Math.floor(t));
    const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), r = s % 60;
    return h ? `${h}:${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}` : `${m}:${String(r).padStart(2, "0")}`;
  };
  // m:ss.mmm
  const fmtMs = (t: number) => {
    const ms = Math.max(0, Math.round(t * 1000));
    return `${fmt(Math.floor(ms / 1000))}.${String(ms % 1000).padStart(3, "0")}`;
  };
  const timeOf = (n: Note) => n.time_sec ?? 0;
  const duration = () => (video && isFinite(video.duration) && video.duration > 0 ? video.duration : 0);

  async function api(path: string, body?: unknown) {
    const res = await fetch(path, body === undefined ? undefined : { method: "POST", headers: { "content-type": "text/plain" }, body: JSON.stringify({ token, key, ...(body as object) }) });
    const json = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(json.error || "error");
    return json;
  }

  const tabOf = (n: Note): "open" | "resolved" => (n.status === "resolved" ? "resolved" : "open");
  const numberOf = (n: Note) => notes.indexOf(n) + 1;

  // ---------- Filen ----------
  function addPage(n: number, el: HTMLElement, into: HTMLElement = doc) {
    const wrap = document.createElement("div");
    wrap.className = "page";
    wrap.dataset.page = String(n);
    wrap.appendChild(el);
    const layer = document.createElement("div");
    layer.className = "layer";
    wrap.appendChild(layer);
    wrap.addEventListener("click", (e) => {
      if (!adding) {
        if (video) togglePlay();
        return;
      }
      const r = wrap.getBoundingClientRect();
      draft = { page: n, x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height)) };
      if (video) draft.t = Math.round(video.currentTime * 1000) / 1000;
      setAdding(false);
      renderAll();
    });
    into.appendChild(wrap);
    pages[n] = wrap;
  }

  async function showFile() {
    doc.innerHTML = `<p class="wait">${L.loading}</p>`;
    if (kind === "video") {
      await showVideo();
      return;
    }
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

  // ---------- Video ----------
  let frameDur = 1 / 30; // oppdateres av avspillingen når nettleseren kan fortelle bildefrekvensen
  let viewStart = 0;
  let viewEnd = 0; // 0 = hele videoen

  function togglePlay() {
    if (!video) return;
    if (video.paused) { void video.play().catch(() => {}); } else video.pause();
  }

  function seek(t: number) {
    if (!video) return;
    const dur = duration();
    video.currentTime = Math.max(0, dur ? Math.min(dur, t) : t);
  }

  // Hopp i trinn (bilde, 0,1 s, 1 s). Pauser først, så man lander på nøyaktig bilde.
  function step(delta: number) {
    if (!video) return;
    video.pause();
    seek(Math.round((video.currentTime + delta) * 1000) / 1000);
  }

  const view = () => {
    const dur = duration();
    if (!dur) return { a: 0, b: 1 };
    if (!viewEnd || viewEnd - viewStart >= dur) return { a: 0, b: dur };
    return { a: viewStart, b: viewEnd };
  };
  const pctOf = (t: number) => {
    const { a, b } = view();
    return ((t - a) / (b - a)) * 100;
  };

  // Zoom rundt et tidspunkt: faktor > 1 zoomer inn
  function zoom(factor: number, around: number) {
    const dur = duration();
    if (!dur) return;
    const { a, b } = view();
    const span = Math.min(dur, Math.max(0.2, (b - a) / factor));
    const rel = b > a ? (around - a) / (b - a) : 0.5;
    let na = around - rel * span;
    na = Math.max(0, Math.min(dur - span, na));
    viewStart = na;
    viewEnd = na + span;
    if (span >= dur) { viewStart = 0; viewEnd = 0; }
    renderTrack();
  }

  // Holder avspillingsmarkøren synlig når man er zoomet inn
  function follow() {
    if (!video || !viewEnd) return false;
    const t = video.currentTime;
    const span = viewEnd - viewStart;
    if (t >= viewStart && t <= viewEnd) return false;
    const dur = duration();
    viewStart = Math.max(0, Math.min(dur - span, t - span * 0.2));
    viewEnd = viewStart + span;
    return true;
  }

  async function showVideo() {
    const v = document.createElement("video");
    v.playsInline = true;
    v.preload = "auto";
    v.setAttribute("playsinline", "");
    v.setAttribute("aria-label", d.name || "");
    const box = document.createElement("div");
    box.className = "vplayer";
    doc.textContent = "";
    doc.appendChild(box);
    await new Promise<void>((ok, fail) => {
      v.onloadedmetadata = () => ok();
      v.onerror = () => fail(new Error("video"));
      v.src = src;
    });
    v.onerror = null;
    video = v;
    // Kommentarer vises i sidepanelet ved siden av videoen (under videoen på mobil), ikke som en flytende lapp
    side.textContent = "";
    side.classList.add("vid");
    listHost = document.createElement("div");
    side.appendChild(sheet);
    side.appendChild(listHost);
    addPage(1, v, box);
    // Vis første bildet i stedet for en svart rute
    if (v.currentTime === 0) v.currentTime = 0.001;
    // Finn bildefrekvensen ved å se på tiden mellom bilder under avspilling
    const rvfc = (v as unknown as { requestVideoFrameCallback?: (cb: (now: number, m: { mediaTime: number }) => void) => void }).requestVideoFrameCallback;
    if (rvfc) {
      let last = -1;
      const tick = (_n: number, m: { mediaTime: number }) => {
        const dt = m.mediaTime - last;
        if (last >= 0 && dt > 0.004 && dt < 0.1 && !v.paused) frameDur = Math.min(frameDur === 1 / 30 ? 1 : frameDur, Math.round(dt * 10000) / 10000);
        last = m.mediaTime;
        rvfc.call(v, tick);
      };
      rvfc.call(v, tick);
    }
    bar = document.createElement("div");
    bar.className = "vbar";
    bar.innerHTML = `<div class="vrow">
        <button type="button" class="vbtn" data-v="play"></button>
        <button type="button" class="vbtn s" data-v="s-1" aria-label="${L.back1}" title="${L.back1}">−1s</button>
        <button type="button" class="vbtn s" data-v="s-.1" aria-label="${L.back01}" title="${L.back01}">−.1</button>
        <button type="button" class="vbtn s" data-v="f-1" aria-label="${L.frameBack}" title="${L.frameBack} (←)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13.971 4.285A2 2 0 0 1 17 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"/><path d="M21 20V4"/></svg></button>
        <button type="button" class="vbtn s" data-v="f1" aria-label="${L.frameFwd}" title="${L.frameFwd} (→)"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.029 4.285A2 2 0 0 0 7 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"/><path d="M3 4v16"/></svg></button>
        <button type="button" class="vbtn s" data-v="s.1" aria-label="${L.fwd01}" title="${L.fwd01}">+.1</button>
        <button type="button" class="vbtn s" data-v="s1" aria-label="${L.fwd1}" title="${L.fwd1}">+1s</button>
        <span class="vtime"><input class="vcur" data-v="cur" inputmode="decimal" autocomplete="off" aria-label="${L.goTo}" title="${L.goTo}" value="0:00.000"> / <span data-v="dur">0:00.000</span></span>
        <span class="vgrow"></span>
        <button type="button" class="vbtn" data-v="mute"></button>
        <input type="range" class="vvol" data-v="vol" min="0" max="1" step="0.01" value="1" aria-label="${L.volume}" title="${L.volume}">
      </div>
      <div class="vzoom">
        <button type="button" class="vbtn s" data-v="zout" aria-label="${L.zoomOut}" title="${L.zoomOut}">−</button>
        <button type="button" class="vbtn s" data-v="zin" aria-label="${L.zoomIn}" title="${L.zoomIn}">+</button>
        <button type="button" class="vbtn s" data-v="zall">${L.zoomReset}</button>
        <span class="vspan" data-v="span" aria-live="polite"></span>
      </div>
      <div class="vtrack" role="slider" tabindex="0" aria-label="${L.timeline}" aria-valuemin="0" aria-valuemax="${Math.floor(duration())}" aria-valuenow="0">
        <div class="vline"><div class="vfill"></div></div>
        <div class="vticks"></div>
        <div class="vhead"></div>
        <div class="vmarks"></div>
      </div>`;
    box.appendChild(bar);
    const track = bar.querySelector<HTMLElement>(".vtrack")!;
    const playBtn = bar.querySelector<HTMLButtonElement>('[data-v="play"]')!;
    const muteBtn = bar.querySelector<HTMLButtonElement>('[data-v="mute"]')!;
    const curIn = bar.querySelector<HTMLInputElement>('[data-v="cur"]')!;
    const volIn = bar.querySelector<HTMLInputElement>('[data-v="vol"]')!;
    const ICON_PLAY = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M7 4.5v15l13-7.5z" fill="currentColor"/></svg>`;
    const ICON_PAUSE = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M6 4h4v16H6zM14 4h4v16h-4z" fill="currentColor"/></svg>`;
    const ICON_SOUND = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18 6a8.5 8.5 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    const ICON_MUTED = `<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9z" fill="currentColor"/><path d="M16 9l5 6M21 9l-5 6" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>`;
    const sync = () => {
      const t = v.currentTime;
      const moved = follow();
      const pct = Math.max(0, Math.min(100, pctOf(t)));
      bar!.querySelector<HTMLElement>(".vfill")!.style.width = `${pct}%`;
      bar!.querySelector<HTMLElement>(".vhead")!.style.left = `${pct}%`;
      if (document.activeElement !== curIn) curIn.value = fmtMs(t);
      bar!.querySelector('[data-v="dur"]')!.textContent = fmtMs(duration());
      track.setAttribute("aria-valuenow", String(Math.floor(t)));
      track.setAttribute("aria-valuetext", fmtMs(t));
      playBtn.innerHTML = v.paused ? ICON_PLAY : ICON_PAUSE;
      playBtn.setAttribute("aria-label", v.paused ? L.play : L.pause);
      muteBtn.innerHTML = v.muted || v.volume === 0 ? ICON_MUTED : ICON_SOUND;
      volIn.value = String(v.muted ? 0 : v.volume);
      muteBtn.setAttribute("aria-label", v.muted || v.volume === 0 ? L.unmute : L.mute);
      if (moved) renderTrack();
      renderPins();
    };
    v.addEventListener("timeupdate", sync);
    v.addEventListener("play", sync);
    v.addEventListener("pause", sync);
    v.addEventListener("seeked", sync);
    v.addEventListener("volumechange", sync);
    v.addEventListener("durationchange", () => { sync(); renderTrack(); });
    v.addEventListener("play", () => { if (adding) { setAdding(false); renderAll(); } });
    // Under avspilling oppdateres markøren hver bildeflate, ikke bare 4 ganger i sekundet
    let raf = 0;
    const loop = () => { sync(); raf = v.paused ? 0 : requestAnimationFrame(loop); };
    v.addEventListener("play", () => { if (!raf) raf = requestAnimationFrame(loop); });
    playBtn.addEventListener("click", togglePlay);
    muteBtn.addEventListener("click", () => { if (v.volume === 0) { v.volume = 1; v.muted = false; } else v.muted = !v.muted; });
    volIn.addEventListener("input", () => { const x = Number(volIn.value); v.volume = x; v.muted = x === 0; });
    bar.querySelectorAll<HTMLButtonElement>("[data-v]").forEach((b) => {
      const k = b.dataset.v!;
      if (/^s-?[.\d]+$/.test(k)) b.addEventListener("click", () => step(parseFloat(k.slice(1))));
      else if (/^f-?\d+$/.test(k)) b.addEventListener("click", () => step(parseInt(k.slice(1), 10) * frameDur));
      else if (k === "zin") b.addEventListener("click", () => zoom(2, v.currentTime));
      else if (k === "zout") b.addEventListener("click", () => zoom(0.5, v.currentTime));
      else if (k === "zall") b.addEventListener("click", () => { viewStart = 0; viewEnd = 0; renderTrack(); });
    });
    // Skriv inn en tid direkte: 1:23.456, 83.456 eller 83
    const parseTime = (txt: string) => {
      const m = txt.trim().replace(",", ".").match(/^(?:(\d+):)?(?:(\d+):)?(\d+(?:\.\d+)?)$/);
      if (!m) return null;
      const parts = txt.trim().split(":").length;
      const a = Number(m[1] ?? 0), b = Number(m[2] ?? 0), c = Number(m[3]);
      return parts === 3 ? a * 3600 + b * 60 + c : parts === 2 ? a * 60 + (m[2] ? b : c) : c;
    };
    curIn.addEventListener("focus", () => { v.pause(); curIn.select(); });
    curIn.addEventListener("keydown", (e) => { e.stopPropagation(); if (e.key === "Enter") { const t = parseTime(curIn.value); if (t != null) seek(t); curIn.blur(); } else if (e.key === "Escape") curIn.blur(); });
    curIn.addEventListener("blur", () => { curIn.value = fmtMs(v.currentTime); });
    // Dra eller klikk på tidslinjen for å hoppe. Er man zoomet inn, blir dra-bevegelsen tilsvarende finere.
    let dragging = false;
    const at = (e: PointerEvent) => {
      const r = track.getBoundingClientRect();
      const { a, b } = view();
      seek(a + Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)) * (b - a));
    };
    track.addEventListener("pointerdown", (e) => {
      if ((e.target as HTMLElement).closest(".mark")) return;
      dragging = true;
      track.setPointerCapture(e.pointerId);
      at(e);
    });
    track.addEventListener("pointermove", (e) => { if (dragging) at(e); });
    const stop = () => { dragging = false; };
    track.addEventListener("pointerup", stop);
    track.addEventListener("pointercancel", stop);
    // Rull over tidslinjen for å zoome rundt musepekeren
    track.addEventListener("wheel", (e) => {
      e.preventDefault();
      const r = track.getBoundingClientRect();
      const { a, b } = view();
      zoom(e.deltaY < 0 ? 1.5 : 1 / 1.5, a + ((e.clientX - r.left) / r.width) * (b - a));
    }, { passive: false });
    track.addEventListener("keydown", (e) => {
      if (e.key === "ArrowLeft") { step(e.shiftKey ? -1 : -frameDur); e.preventDefault(); }
      else if (e.key === "ArrowRight") { step(e.shiftKey ? 1 : frameDur); e.preventDefault(); }
    });
    sync();
    renderTrack();
  }

  // Linjal og piler på tidslinjen: én pil per lapp, på sekundet lappen gjelder
  const NICE = [0.001, 0.002, 0.005, 0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 15, 30, 60, 120, 300, 600, 1800, 3600];
  function renderTrack() {
    const host = bar?.querySelector<HTMLElement>(".vmarks");
    const ticks = bar?.querySelector<HTMLElement>(".vticks");
    if (!host || !ticks) return;
    const dur = duration();
    host.textContent = "";
    ticks.textContent = "";
    if (!dur) return;
    const { a, b } = view();
    const span = bar!.querySelector<HTMLElement>('[data-v="span"]')!;
    span.textContent = viewEnd ? L.shows(fmtMs(a), fmtMs(b)) : "";
    const stepT = NICE.find((x) => (b - a) / x <= 8) ?? 3600;
    for (let t = Math.ceil(a / stepT) * stepT; t <= b + 1e-9; t += stepT) {
      const el = document.createElement("div");
      el.className = "tick";
      el.style.left = `${pctOf(t)}%`;
      el.innerHTML = `<i></i><span>${stepT < 1 ? fmtMs(t) : fmt(t)}</span>`;
      ticks.appendChild(el);
    }
    const add = (t: number, cls: string, label: string, onClick?: () => void, title?: string) => {
      if (t < a - 1e-6 || t > b + 1e-6) return;
      const el = document.createElement(onClick ? "button" : "div");
      el.className = `mark ${cls}`;
      el.style.left = `${pctOf(t)}%`;
      el.innerHTML = `<svg viewBox="0 0 16 20" aria-hidden="true"><path d="M8 1 15 10H11v9H5v-9H1z"/></svg><span>${label}</span>`;
      if (title) el.setAttribute("aria-label", title);
      if (onClick) {
        (el as HTMLButtonElement).type = "button";
        el.addEventListener("click", (e) => { e.stopPropagation(); onClick(); });
      }
      host.appendChild(el);
    };
    notes.forEach((n) => {
      if (n.time_sec == null) return;
      add(timeOf(n), `${n.status === "resolved" ? "done" : ""}${openId === n.id ? " active" : ""}`, String(numberOf(n)), () => select(n.id), `${L.at(fmtMs(timeOf(n)))}: ${n.body}`);
    });
    if (draft?.t != null) add(draft.t, "draft", "+");
  }
  const renderMarks = renderTrack;

  // ---------- Tegn ----------
  const PIN = `<svg viewBox="0 0 26 32" aria-hidden="true"><path d="M13 1C6.4 1 1 6.1 1 12.6 1 21 13 31 13 31s12-10 12-18.4C25 6.1 19.6 1 13 1z"/></svg>`;

  // Lapper på video vises som nål i bildet så lenge videoen står nær sekundet lappen gjelder
  const WINDOW = 1.5;
  const nearNow = (n: Note) => !video || Math.abs(video.currentTime - timeOf(n)) <= WINDOW;

  function renderPins() {
    if (video) {
      const key = [...notes.filter((n) => (tabOf(n) === tab || n.id === openId) && nearNow(n)).map((n) => `${n.id}:${n.status}`), openId, draft ? `${draft.x}:${draft.y}:${draft.t}` : "", notes.length].join("|");
      if (key === pinKey) return;
      pinKey = key;
    }
    pages.forEach((p) => p && (p.querySelector(".layer")!.textContent = ""));
    notes.forEach((n) => {
      if (tabOf(n) !== tab && n.id !== openId) return;
      if (!nearNow(n)) return;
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
    if (kind === "video") shown.sort((a, b) => timeOf(a) - timeOf(b));
    listHost.innerHTML = `<div class="tabs" role="tablist">
        <button role="tab" data-tab="open" aria-selected="${tab === "open"}">${L.active(count("open"))}</button>
        <button role="tab" data-tab="resolved" aria-selected="${tab === "resolved"}">${L.done(count("resolved"))}</button>
      </div>
      ${shown.length ? `<ul>${shown.map((n) => `<li><button class="item${openId === n.id ? " active" : ""}" data-id="${n.id}">
          <span class="num${n.status === "resolved" ? " done" : ""}">${numberOf(n)}</span>
          <span class="who"><b>${esc(n.author_name)}</b>${kind === "pdf" && n.page_no ? `<small>${L.page(n.page_no)}</small>` : ""}${kind === "video" && n.time_sec != null ? `<small class="tc">${fmtMs(timeOf(n))}</small>` : ""}</span>
          <span class="txt">${esc(n.body)}</span>
          <span class="tags"><span class="tag ${n.priority}">${L.prio[n.priority]}</span>${n.status === "in_progress" ? `<span class="badge">${L.inProgress}</span>` : ""}${n.round > (session?.roundsIncluded ?? 99) ? `<span class="badge">${L.extra}</span>` : ""}</span>
        </button></li>`).join("")}</ul>` : `<p class="empty">${tab === "open" ? L.empty : L.noneDone}</p>`}`;
    listHost.querySelectorAll<HTMLButtonElement>("[data-tab]").forEach((b) => b.addEventListener("click", () => { tab = b.dataset.tab as typeof tab; renderAll(); }));
    listHost.querySelectorAll<HTMLButtonElement>("button.item").forEach((b) => b.addEventListener("click", () => select(b.dataset.id!, true)));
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
        <span class="meta">${esc(n.author_name)}${mine ? ` (${L.you})` : ""} · ${L.round(n.round)}${extra ? ` · ${L.extra}` : ""}${kind === "pdf" && n.page_no ? ` · ${L.page(n.page_no)}` : ""}${kind === "video" && n.time_sec != null ? ` · ${L.at(fmtMs(timeOf(n)))}` : ""}</span>
        <button class="x" data-act="close" aria-label="${L.close}"><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg></button></div>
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
      ${draft.t != null ? `<p class="meta at">${L.at(fmtMs(draft.t))}</p>` : ""}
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
          ...(draft!.t != null ? { time_sec: draft!.t } : {}),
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
    hint.textContent = video ? L.videoHint : L.adding;
    document.body.classList.toggle("adding", adding);
    renderPins();
    renderMarks();
    renderList();
    renderSheet();
  }

  function setAdding(on: boolean) {
    adding = on;
    if (on) { draft = null; openId = null; video?.pause(); }
  }

  function select(id: string | null, scroll = false) {
    draft = null;
    openId = id;
    const n = notes.find((x) => x.id === id);
    if (n && tabOf(n) !== tab) tab = tabOf(n);
    if (n && video && n.time_sec != null) { video.pause(); seek(timeOf(n)); }
    renderAll();
    if (n && scroll && !video) pages[n.page_no ?? 1]?.querySelector(".pin.active")?.scrollIntoView({ block: "center", behavior: "smooth" });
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
  addEventListener("keydown", (e) => {
    if (!video || e.metaKey || e.ctrlKey || e.altKey) return;
    const t = e.target as HTMLElement | null;
    if (t && /^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(t.tagName)) return;
    if (t?.isContentEditable || t?.getAttribute("role") === "slider") return;
    if (e.key === " " || e.key === "k") { togglePlay(); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { step(e.shiftKey ? -1 : -frameDur); e.preventDefault(); }
    else if (e.key === "ArrowRight") { step(e.shiftKey ? 1 : frameDur); e.preventDefault(); }
    else if (e.key === ",") step(-0.1);
    else if (e.key === ".") step(0.1);
    else if (e.key === "+" || e.key === "=") zoom(2, video.currentTime);
    else if (e.key === "-") zoom(0.5, video.currentTime);
  });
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
      if (open && video && open.time_sec != null) seek(timeOf(open));
      else if (open) pages[open.page_no ?? 1]?.querySelector(".pin.active")?.scrollIntoView({ block: "center" });
    } catch (err) {
      doc.innerHTML = `<p class="wait">${kind === "video" && err instanceof Error && err.message === "video" ? L.videoFail : L.loadFail}</p>`;
    }
  })();
})();
