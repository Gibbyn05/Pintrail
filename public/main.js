/* Pintrail – interaktiv demo av kommentarvisningen + ventelisteskjema */
(() => {
  const PRIO_LABEL = { low: "Lav", mid: "Middels", high: "Høy" };
  const PIN_PATH = "M13 1C6.4 1 1 6.1 1 12.6 1 21 13 31 13 31s12-10 12-18.4C25 6.1 19.6 1 13 1z";

  const stage = document.getElementById("stage");
  if (!stage) return;
  const site = document.getElementById("site");
  const pinsLayer = document.getElementById("pins");
  const list = document.getElementById("list");
  const addBtn = document.getElementById("addBtn");
  const approveBtn = document.getElementById("approveBtn");
  const countEl = document.getElementById("count");
  const openCount = document.getElementById("openCount");
  const doneCount = document.getElementById("doneCount");
  const tabs = Array.from(document.querySelectorAll(".vw__tab"));
  const hint = document.getElementById("hint");
  const stamp = document.getElementById("stamp");
  const stampMeta = document.getElementById("stampMeta");
  const editorTpl = document.getElementById("editorTpl");

  const targets = () => Array.from(site.querySelectorAll("[data-pin-target]"));

  // Hver lapp er knyttet til et område på siden og en posisjon i prosent inni det,
  // slik produktet gjør det – derfor følger lappene med når demoen endrer størrelse.
  const notes = [
    { el: ".hot--card", x: 0.62, y: 0.45, text: "Endre fargen til rød.", prio: "mid", when: "for 3 timer siden" },
    { el: ".hot--link", x: 0.18, y: 0.02, text: "Endre til «Se hva vi kan gjøre»", prio: "high", when: "for 3 timer siden" },
    { el: ".hot--cta", x: 0.6, y: 0.04, text: "Sentrer teksten", prio: "high", when: "for 2 timer siden" },
  ].map((n) => ({ ...n, el: site.querySelector(n.el), done: false }));

  let openIndex = 1;
  let tab = "open";
  let adding = false;
  let editor = null;

  function anchorPoint(note) {
    const el = note.el && note.el.offsetParent !== null ? note.el : null;
    if (!el) return null;
    const s = stage.getBoundingClientRect();
    const r = el.getBoundingClientRect();
    return { x: r.left - s.left + r.width * note.x, y: r.top - s.top + r.height * note.y };
  }

  function placeBox(box, x, y) {
    const sw = stage.clientWidth;
    const sh = stage.clientHeight;
    const w = box.offsetWidth;
    const h = box.offsetHeight;
    let left = x + 16;
    if (left + w > sw - 8) left = x - w - 16;
    left = Math.max(8, Math.min(left, sw - w - 8));
    const top = Math.max(8, Math.min(y - 30, sh - h - 8));
    box.style.left = left + "px";
    box.style.top = top + "px";
  }

  const pinSvg = (n) => `<svg viewBox="0 0 26 32" aria-hidden="true"><path d="${PIN_PATH}"/>${n ? `<text x="13" y="16.5" text-anchor="middle">${n}</text>` : ""}</svg>`;

  function open(i) {
    if (adding) return;
    openIndex = openIndex === i ? -1 : i;
    render();
  }

  function renderList() {
    list.innerHTML = "";
    const shown = notes.map((n, i) => [n, i]).filter(([n]) => (tab === "done" ? n.done : !n.done));
    if (!shown.length) {
      const li = document.createElement("li");
      li.className = "vw__empty";
      li.textContent = tab === "done" ? "Ingen rettede ennå." : "Ingen åpne kommentarer.";
      list.appendChild(li);
    }
    for (const [note, i] of shown) {
      const li = document.createElement("li");
      const b = document.createElement("button");
      b.type = "button";
      b.className = "vw__item" + (openIndex === i ? " is-open" : "") + (note.done ? " is-done" : "");
      b.innerHTML = `<span class="vw__num">${i + 1}</span><span class="vw__who">Ola Hansen <small></small></span><span class="vw__text"></span><span class="tag tag--${note.prio}">${PRIO_LABEL[note.prio]}</span>`;
      b.querySelector("small").textContent = note.when;
      b.querySelector(".vw__text").textContent = note.text; // brukerens tekst settes som tekst, ikke HTML
      b.addEventListener("click", (e) => { e.stopPropagation(); if (!note.done) open(i); });
      li.appendChild(b);
      list.appendChild(li);
    }
    const active = notes.filter((n) => !n.done).length;
    openCount.textContent = active;
    doneCount.textContent = notes.length - active;
    countEl.textContent = `${active} ${active === 1 ? "kommentar" : "kommentarer"}`;
    tabs.forEach((t) => t.setAttribute("aria-selected", String(t.dataset.tab === tab)));
  }

  function render(newIndex = -1) {
    pinsLayer.innerHTML = "";
    notes.forEach((note, i) => {
      if (note.done) return;
      const p = anchorPoint(note);
      if (!p) return;
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "pin" + (i === newIndex ? " is-new" : "");
      pin.style.left = p.x + "px";
      pin.style.top = p.y + "px";
      pin.setAttribute("aria-label", `Kommentar ${i + 1}, prioritet ${PRIO_LABEL[note.prio].toLowerCase()}: ${note.text}`);
      pin.setAttribute("aria-expanded", String(openIndex === i));
      pin.innerHTML = pinSvg(i + 1);
      pin.addEventListener("click", (e) => { e.stopPropagation(); open(i); });
      pinsLayer.appendChild(pin);

      if (openIndex === i) {
        const box = document.createElement("div");
        box.className = "note";
        const head = document.createElement("div");
        head.className = "note__head";
        head.innerHTML = `<span>Ola Hansen · Runde 1</span><span class="tag tag--${note.prio}">${PRIO_LABEL[note.prio]}</span>`;
        const body = document.createElement("p");
        body.textContent = note.text;
        const done = document.createElement("button");
        done.type = "button";
        done.className = "chip note__done";
        done.textContent = "Merk som rettet";
        done.addEventListener("click", (e) => {
          e.stopPropagation();
          note.done = true;
          openIndex = -1;
          render();
          hint.textContent = "Rettet. Kunden får beskjed på e-post om at endringene er gjort.";
        });
        box.append(head, body, done);
        box.addEventListener("click", (e) => e.stopPropagation());
        pinsLayer.appendChild(box);
        placeBox(box, p.x, p.y);
      }
    });
    renderList();
  }

  function setAdding(on) {
    adding = on;
    targets().forEach((t) => (on ? t.setAttribute("tabindex", "0") : t.removeAttribute("tabindex")));
    stage.classList.toggle("is-adding", on);
    addBtn.setAttribute("aria-pressed", String(on));
    addBtn.textContent = on ? "Klikk på siden …" : "Legg til kommentar";
    hint.textContent = on
      ? "Klikk der du vil kommentere på nettsiden. Trykk Esc for å avbryte."
      : "Prøv selv: trykk «Legg til kommentar» og klikk et sted på siden.";
    if (on) { closeEditor(); openIndex = -1; render(); }
  }

  function closeEditor() {
    if (editor) editor.remove();
    editor = null;
  }

  function openEditor(el, rx, ry, px, py) {
    closeEditor();
    editor = editorTpl.content.firstElementChild.cloneNode(true);
    stage.appendChild(editor);
    placeBox(editor, px, py);

    const ghost = document.createElement("span");
    ghost.className = "pin is-new";
    ghost.style.left = px + "px";
    ghost.style.top = py + "px";
    ghost.innerHTML = pinSvg("");
    pinsLayer.appendChild(ghost);

    const ta = editor.querySelector("textarea");
    ta.focus({ preventScroll: true });

    editor.addEventListener("click", (e) => e.stopPropagation());
    editor.querySelector("[data-cancel]").addEventListener("click", () => {
      closeEditor();
      render();
      addBtn.focus();
    });
    editor.addEventListener("submit", (e) => {
      e.preventDefault();
      const text = ta.value.trim();
      if (!text) { ta.focus(); return; }
      const prio = editor.querySelector('input[name="prio"]:checked').value;
      notes.push({ el, x: rx, y: ry, text, prio, when: "akkurat nå", done: false });
      openIndex = notes.length - 1;
      tab = "open";
      closeEditor();
      render(openIndex);
      hint.textContent = "Lagret. Lappen står i listen, og selgeren får én samlet e-post når kunden er ferdig.";
      addBtn.focus();
    });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); editor.requestSubmit(); }
    });
  }

  addBtn.addEventListener("click", () => setAdding(!adding));
  tabs.forEach((t) => t.addEventListener("click", (e) => { e.stopPropagation(); tab = t.dataset.tab; renderList(); }));

  stage.addEventListener("click", (e) => {
    if (!adding) {
      if (openIndex !== -1 && !e.target.closest(".note, .vw__side")) { openIndex = -1; render(); }
      return;
    }
    if (!e.target.closest("#site")) return; // bare på selve nettsiden
    const el = e.target.closest("[data-pin-target]") || site;
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const rx = (e.clientX - r.left) / r.width;
    const ry = (e.clientY - r.top) / r.height;
    setAdding(false);
    openEditor(el, rx, ry, e.clientX - s.left, e.clientY - s.top);
  });

  // Tastatur: Enter på et område i redigeringsmodus legger lapp midt på det
  targets().forEach((t) => {
    t.addEventListener("keydown", (e) => {
      if (!adding || (e.key !== "Enter" && e.key !== " ")) return;
      e.preventDefault();
      const r = t.getBoundingClientRect();
      const s = stage.getBoundingClientRect();
      setAdding(false);
      openEditor(t, 0.5, 0.5, r.left - s.left + r.width / 2, r.top - s.top + r.height / 2);
    });
  });

  document.addEventListener("keydown", (e) => {
    if (e.key !== "Escape") return;
    if (editor) { closeEditor(); render(); addBtn.focus(); }
    else if (adding) setAdding(false);
  });

  approveBtn.addEventListener("click", () => {
    if (!stamp.hidden) {
      stamp.hidden = true;
      approveBtn.textContent = "Godkjenn siden";
      hint.textContent = "Godkjenningen er trukket tilbake.";
      return;
    }
    const d = new Date();
    const pad = (v) => String(v).padStart(2, "0");
    stampMeta.textContent = `Ola Hansen\n${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} kl. ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    stampMeta.style.whiteSpace = "pre-line";
    stamp.hidden = false;
    approveBtn.textContent = "Angre godkjenning";
    hint.textContent = "Godkjent. Navn og tidspunkt lagres, og selgeren får en kvittering i PDF.";
  });

  if ("ResizeObserver" in window) new ResizeObserver(() => { if (!editor) render(); }).observe(stage);
  else window.addEventListener("resize", () => render());

  const img = site.querySelector("img");
  if (img && !img.complete) img.addEventListener("load", () => render());
  render();
})();

/* Ventelisteskjema */
(() => {
  const form = document.getElementById("waitlistForm");
  if (!form) return;
  const msg = document.getElementById("formMsg");
  const btn = form.querySelector('button[type="submit"]');
  const email = form.elements.email;

  const show = (text, isError) => {
    msg.textContent = text;
    msg.classList.toggle("is-error", !!isError);
  };

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (!email.value.trim() || !email.checkValidity()) {
      show("Skriv inn en gyldig e-postadresse, for eksempel navn@firma.no.", true);
      email.focus();
      return;
    }
    const data = Object.fromEntries(new FormData(form));
    btn.disabled = true;
    show("Sender …");
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      show("Takk, du står på ventelisten. Vi tar kontakt før lansering.");
    } catch (err) {
      show("Vi fikk ikke lagret påmeldingen. Prøv igjen om litt.", true);
    } finally {
      btn.disabled = false;
    }
  });
})();

/* Melding om informasjonskapsler (samme nøkkel som i appen) */
(() => {
  const box = document.getElementById("cookieNotice");
  if (!box) return;
  try {
    if (localStorage.getItem("pt_cookie_notice")) return;
  } catch { return; }
  box.hidden = false;
  const close = () => {
    try { localStorage.setItem("pt_cookie_notice", "1"); } catch {}
    box.hidden = true;
  };
  document.getElementById("cookieOk").addEventListener("click", close);
  document.getElementById("cookieClose").addEventListener("click", close);
})();

/* Prisvelger: månedlig / årlig med animerte tall og litt konfetti */
(() => {
  const sw = document.getElementById("billSwitch");
  if (!sw) return;
  const monthLabel = document.getElementById("billMonthLabel");
  const yearLabel = document.getElementById("billYearLabel");
  const prices = Array.from(document.querySelectorAll(".plan__price span[data-month]"));
  const bills = Array.from(document.querySelectorAll(".plan__bill[data-month]"));
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const fmt = (v) => `${Math.round(v)} kr`;

  function animate(el, to) {
    const from = parseFloat(el.textContent) || 0;
    if (calm) { el.textContent = fmt(to); return; }
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 500);
      el.textContent = fmt(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function confetti() {
    if (calm) return;
    const r = sw.getBoundingClientRect();
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const c = document.createElement("canvas");
    c.className = "confetti";
    const dpr = window.devicePixelRatio || 1;
    c.width = innerWidth * dpr; c.height = innerHeight * dpr;
    c.style.width = innerWidth + "px"; c.style.height = innerHeight + "px";
    document.body.appendChild(c);
    const ctx = c.getContext("2d"); ctx.scale(dpr, dpr);
    const colors = ["#1D4ED8", "#111111", "#F59E0B", "#DC2626", "#FFFDF2"];
    const parts = Array.from({ length: 50 }, () => {
      const a = -Math.PI / 2 + (Math.random() - .5) * 2.1;
      const v = 5 + Math.random() * 6;
      return { x: cx, y: cy, vx: Math.cos(a) * v, vy: Math.sin(a) * v, r: 2.5 + Math.random() * 2.5, c: colors[(Math.random() * colors.length) | 0], life: 1 };
    });
    const tick = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      let alive = false;
      for (const p of parts) {
        p.vx *= .96; p.vy = p.vy * .96 + .35; p.x += p.vx; p.y += p.vy; p.life -= .012;
        if (p.life <= 0) continue;
        alive = true;
        ctx.globalAlpha = Math.min(1, p.life * 2);
        ctx.fillStyle = p.c; ctx.strokeStyle = "#111"; ctx.lineWidth = .8;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      if (alive) requestAnimationFrame(tick); else c.remove();
    };
    requestAnimationFrame(tick);
  }

  function set(yearly) {
    sw.setAttribute("aria-checked", String(yearly));
    monthLabel.classList.toggle("is-on", !yearly);
    yearLabel.classList.toggle("is-on", yearly);
    prices.forEach((el) => animate(el, Number(yearly ? el.dataset.year : el.dataset.month)));
    bills.forEach((el) => (el.textContent = yearly ? el.dataset.year : el.dataset.month));
    if (yearly) confetti();
  }

  sw.addEventListener("click", () => set(sw.getAttribute("aria-checked") !== "true"));
  monthLabel.addEventListener("click", () => set(false));
  yearLabel.addEventListener("click", () => set(true));
  monthLabel.classList.add("is-on");
})();
