/* Pintrail – interaktiv demo av kommentarvisningen + ventelisteskjema */

// Landingssiden finnes på norsk (/) og engelsk (/en). L(norsk, engelsk) velger tekst etter sidens språk.
const EN = document.documentElement.lang === "en";
const L = (nb, en) => (EN ? en : nb);

(() => {
  const PRIO_LABEL = L({ low: "Lav", mid: "Middels", high: "Høy" }, { low: "Low", mid: "Medium", high: "High" });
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
    { el: ".ds__logo", x: 0.85, y: 0.2, text: L("Kan logoen være litt større?", "Can the logo be a bit bigger?"), prio: "low", when: L("for 3 timer siden", "3 hours ago") },
    { el: ".ds__h", x: 0.55, y: 0.25, text: L("Bytt til «Nybakt hver morgen»", "Change to “Baked fresh every morning”"), prio: "mid", when: L("for 3 timer siden", "3 hours ago") },
    { el: ".ds__img", x: 0.5, y: 0.2, text: L("Bruk et bilde av butikken vår her", "Use a photo of our shop here"), prio: "high", when: L("for 2 timer siden", "2 hours ago") },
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
      li.textContent = tab === "done" ? L("Ingen rettede ennå.", "Nothing fixed yet.") : L("Ingen åpne kommentarer.", "No open comments.");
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
    countEl.textContent = `${active} ${active === 1 ? L("kommentar", "comment") : L("kommentarer", "comments")}`;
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
      pin.setAttribute("aria-label", `${L("Kommentar", "Comment")} ${i + 1}, ${L("prioritet", "priority")} ${PRIO_LABEL[note.prio].toLowerCase()}: ${note.text}`);
      pin.setAttribute("aria-expanded", String(openIndex === i));
      pin.innerHTML = pinSvg(i + 1);
      pin.addEventListener("click", (e) => { e.stopPropagation(); open(i); });
      pinsLayer.appendChild(pin);

      if (openIndex === i) {
        const box = document.createElement("div");
        box.className = "note";
        const head = document.createElement("div");
        head.className = "note__head";
        head.innerHTML = `<span>Ola Hansen · ${L("Runde 1", "Round 1")}</span><span class="tag tag--${note.prio}">${PRIO_LABEL[note.prio]}</span>`;
        const body = document.createElement("p");
        body.textContent = note.text;
        const done = document.createElement("button");
        done.type = "button";
        done.className = "chip note__done";
        done.textContent = L("Merk som rettet", "Mark as fixed");
        done.addEventListener("click", (e) => {
          e.stopPropagation();
          note.done = true;
          openIndex = -1;
          render();
          hint.textContent = L("Rettet. Kunden får beskjed på e-post om at endringene er gjort.", "Fixed. The client gets an email saying the changes are done.");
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
    addBtn.textContent = on ? L("Klikk på siden …", "Click the page …") : L("Legg til kommentar", "Add comment");
    hint.textContent = on
      ? L("Klikk der du vil kommentere på nettsiden. Trykk Esc for å avbryte.", "Click where you want to comment on the website. Press Esc to cancel.")
      : L("Prøv selv: trykk «Legg til kommentar» og klikk et sted på siden.", "Try it: press “Add comment” and click anywhere on the page.");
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
      notes.push({ el, x: rx, y: ry, text, prio, when: L("akkurat nå", "just now"), done: false });
      openIndex = notes.length - 1;
      tab = "open";
      closeEditor();
      render(openIndex);
      hint.textContent = L("Lagret. Kommentaren står i listen, og selgeren får én samlet e-post når kunden er ferdig.", "Saved. The comment is in the list, and the designer gets one combined email when the client is done.");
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
      approveBtn.textContent = L("Godkjenn siden", "Approve page");
      hint.textContent = L("Godkjenningen er trukket tilbake.", "The approval has been withdrawn.");
      return;
    }
    const d = new Date();
    const pad = (v) => String(v).padStart(2, "0");
    stampMeta.textContent = `Ola Hansen\n${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${L("kl. ", "")}${pad(d.getHours())}:${pad(d.getMinutes())}`;
    stampMeta.style.whiteSpace = "pre-line";
    stamp.hidden = false;
    approveBtn.textContent = L("Angre godkjenning", "Undo approval");
    hint.textContent = L("Godkjent. Navn og tidspunkt lagres, og selgeren får en kvittering i PDF.", "Approved. Name and time are saved, and the designer gets a PDF receipt.");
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
      show(L("Skriv inn en gyldig e-postadresse, for eksempel navn@firma.no.", "Enter a valid email address, for example name@company.com."), true);
      email.focus();
      return;
    }
    const data = { ...Object.fromEntries(new FormData(form)), lang: EN ? "en" : "nb" };
    btn.disabled = true;
    show(L("Sender …", "Sending …"));
    try {
      const res = await fetch("/api/waitlist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      show(L("Takk, du står på ventelisten. Vi tar kontakt før lansering.", "Thanks, you're on the waitlist. We'll be in touch before launch."));
    } catch (err) {
      show(L("Vi fikk ikke lagret påmeldingen. Prøv igjen om litt.", "We couldn't save your sign-up. Please try again shortly."), true);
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
  const fmt = (v) => (EN ? `$${Math.round(v)}` : `${Math.round(v)} kr`);

  function animate(el, to) {
    const from = parseFloat(el.textContent.replace(/[^\d.]/g, "")) || 0;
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
    document.querySelectorAll(".plan__cta[data-plan]").forEach((a) => {
      a.href = a.href.replace(/period%3D(month|year)/, "period%3D" + (yearly ? "year" : "month"));
    });
    if (yearly) confetti();
  }

  sw.addEventListener("click", () => set(sw.getAttribute("aria-checked") !== "true"));
  monthLabel.addEventListener("click", () => set(false));
  yearLabel.addEventListener("click", () => set(true));
  monthLabel.classList.add("is-on");
})();

/* Animerte steg: bytter steg automatisk, men står stille når musen er over, fanen er skjult eller bevegelse er slått av */
(() => {
  const root = document.querySelector("[data-fsteps]");
  if (!root) return;
  const steps = [...root.querySelectorAll(".fstep")];
  const shots = [...root.querySelectorAll(".fshot")];
  const MS = 5000;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let cur = 0, t0 = 0, raf = 0, paused = false, visible = false;

  function show(n) {
    const prev = cur;
    cur = (n + steps.length) % steps.length;
    steps.forEach((s, i) => {
      s.classList.toggle("is-on", i === cur);
      s.classList.toggle("is-done", i < cur);
      s.setAttribute("aria-current", String(i === cur));
      s.querySelector(".fstep__bar i").style.width = "0";
    });
    shots.forEach((im, i) => {
      im.classList.toggle("is-on", i === cur);
      im.classList.toggle("is-out", i === prev && prev !== cur);
      if (i !== cur && i !== prev) im.classList.remove("is-out");
    });
    t0 = performance.now();
  }
  function loop(now) {
    if (!paused && visible && !document.hidden) {
      const p = Math.min(1, (now - t0) / MS);
      steps[cur].querySelector(".fstep__bar i").style.width = p * 100 + "%";
      if (p >= 1) show(cur + 1);
    } else {
      t0 = now - (parseFloat(steps[cur].querySelector(".fstep__bar i").style.width || "0") / 100) * MS;
    }
    raf = requestAnimationFrame(loop);
  }
  steps.forEach((s, i) => s.addEventListener("click", () => show(i)));
  root.addEventListener("mouseenter", () => (paused = true));
  root.addEventListener("mouseleave", () => (paused = false));
  root.addEventListener("focusin", () => (paused = true));
  root.addEventListener("focusout", () => (paused = false));
  new IntersectionObserver((e) => (visible = e[0].isIntersecting), { threshold: 0.35 }).observe(root);
  if (!still) raf = requestAnimationFrame(loop);
})();

// Besøksstatistikk (Vercel Web Analytics): uten informasjonskapsler, ingen sporing på tvers av nettsteder.
(function () {
  window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };
  var s = document.createElement("script");
  s.defer = true;
  s.src = "/_vercel/insights/script.js";
  document.head.appendChild(s);
})();

// Scroll-animasjoner (Motion), lastes etter innholdet for å holde første visning rask
(function () {
  var s = document.createElement("script");
  s.defer = true;
  s.src = "/motion.js";
  document.head.appendChild(s);
})();

// Demovideoen: stor avspillingsknapp til videoen starter. Uten JavaScript brukes nettleserens egne kontroller.
(() => {
  const video = document.querySelector(".video__player");
  const play = document.querySelector(".video__play");
  if (!video || !play) return;
  play.hidden = false;
  play.addEventListener("click", () => { video.focus({ preventScroll: true }); video.play(); });
  video.addEventListener("play", () => { play.hidden = true; });
})();
