/* Pintrail – interaktiv demo av glasspanelet + ventelisteskjema */
(() => {
  const PRIO_LABEL = { low: "Lav", mid: "Middels", high: "Høy" };

  const stage = document.getElementById("stage");
  if (!stage) return;
  const site = document.getElementById("site");
  const pinsLayer = document.getElementById("pins");
  const addBtn = document.getElementById("addBtn");
  const approveBtn = document.getElementById("approveBtn");
  const countEl = document.getElementById("count");
  const hint = document.getElementById("hint");
  const stamp = document.getElementById("stamp");
  const stampMeta = document.getElementById("stampMeta");
  const editorTpl = document.getElementById("editorTpl");

  if (!stage) return;

  const targets = () => Array.from(site.querySelectorAll("[data-pin-target]"));

  // Hver lapp er knyttet til et element og en posisjon i prosent inni elementet,
  // slik produktet gjør det – derfor følger lappene med når demoen endrer størrelse.
  const notes = [
    { el: ".site__cta", x: 0.85, y: 0.15, text: "Kan det stå telefonnummeret på knappen?", prio: "mid" },
    { el: ".site__img", x: 0.55, y: 0.4, text: "Bytt til bildet av bilen vår", prio: "high" },
    { el: ".site__cards div:nth-child(3)", x: 0.8, y: 0.25, text: "Skriv «Varmepumpe og service»", prio: "low" },
  ].map((n) => ({ ...n, el: site.querySelector(n.el) }));

  let openIndex = 1;
  let adding = false;
  let editor = null;

  function anchorPoint(note) {
    const el = note.el && note.el.offsetParent !== null ? note.el : null;
    if (!el) return null; // skjult element: lappen vises ikke på siden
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
    let top = Math.max(8, Math.min(y - 30, sh - h - 8));
    box.style.left = left + "px";
    box.style.top = top + "px";
  }

  function render(newIndex = -1) {
    pinsLayer.innerHTML = "";
    notes.forEach((note, i) => {
      const p = anchorPoint(note);
      if (!p) return;
      const pin = document.createElement("button");
      pin.type = "button";
      pin.className = "pin" + (i === newIndex ? " is-new" : "");
      pin.style.left = p.x + "px";
      pin.style.top = p.y + "px";
      pin.setAttribute("aria-label", `Kommentar ${i + 1}, prioritet ${PRIO_LABEL[note.prio].toLowerCase()}: ${note.text}`);
      pin.setAttribute("aria-expanded", String(openIndex === i));
      pin.innerHTML = `<svg viewBox="0 0 26 32" aria-hidden="true"><path d="M13 1C6.4 1 1 6.1 1 12.6 1 21 13 31 13 31s12-10 12-18.4C25 6.1 19.6 1 13 1z"/><text x="13" y="16.5" text-anchor="middle">${i + 1}</text></svg>`;
      pin.addEventListener("click", (e) => {
        e.stopPropagation();
        if (adding) return;
        openIndex = openIndex === i ? -1 : i;
        render();
      });
      pinsLayer.appendChild(pin);

      if (openIndex === i) {
        const box = document.createElement("div");
        box.className = "note";
        const head = document.createElement("div");
        head.className = "note__head";
        head.innerHTML = `<span>Ola · nr. ${i + 1}</span><span class="tag tag--${note.prio}">${PRIO_LABEL[note.prio]}</span>`;
        const body = document.createElement("p");
        body.textContent = note.text; // brukerens tekst settes som tekst, ikke HTML
        box.append(head, body);
        pinsLayer.appendChild(box);
        placeBox(box, p.x, p.y);
      }
    });
    const n = notes.length;
    countEl.textContent = `${n} ${n === 1 ? "kommentar" : "kommentarer"}`;
  }

  function setAdding(on) {
    adding = on;
    targets().forEach((t) => (on ? t.setAttribute("tabindex", "0") : t.removeAttribute("tabindex")));
    stage.classList.toggle("is-adding", on);
    addBtn.setAttribute("aria-pressed", String(on));
    addBtn.textContent = on ? "Klikk på siden …" : "Legg til kommentar";
    hint.textContent = on
      ? "Klikk på elementet du vil kommentere. Trykk Esc for å avbryte."
      : "Prøv selv: trykk «Legg til kommentar» og klikk et sted på siden.";
    if (on) closeEditor();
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

    // midlertidig nål der kunden klikket
    const ghost = document.createElement("span");
    ghost.className = "pin is-new";
    ghost.style.left = px + "px";
    ghost.style.top = py + "px";
    ghost.innerHTML = `<svg viewBox="0 0 26 32" aria-hidden="true"><path d="M13 1C6.4 1 1 6.1 1 12.6 1 21 13 31 13 31s12-10 12-18.4C25 6.1 19.6 1 13 1z"/></svg>`;
    pinsLayer.appendChild(ghost);

    const ta = editor.querySelector("textarea");
    ta.focus();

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
      notes.push({ el, x: rx, y: ry, text, prio });
      openIndex = notes.length - 1;
      closeEditor();
      render(openIndex);
      hint.textContent = "Lagret. I Pintrail får selgeren nå én samlet e-post når kunden er ferdig.";
      addBtn.focus();
    });
    ta.addEventListener("keydown", (e) => {
      if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); editor.requestSubmit(); }
    });
  }

  addBtn.addEventListener("click", () => setAdding(!adding));

  stage.addEventListener("click", (e) => {
    if (!adding) {
      if (openIndex !== -1 && !e.target.closest(".note")) { openIndex = -1; render(); }
      return;
    }
    const el = e.target.closest("[data-pin-target]") || site;
    const r = el.getBoundingClientRect();
    const s = stage.getBoundingClientRect();
    const rx = (e.clientX - r.left) / r.width;
    const ry = (e.clientY - r.top) / r.height;
    setAdding(false);
    openIndex = -1;
    render();
    openEditor(el, rx, ry, e.clientX - s.left, e.clientY - s.top);
  });

  // Tastatur: Enter på et element i redigeringsmodus legger lapp midt på elementet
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
    const approved = !stamp.hidden;
    if (approved) {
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

  // Regn ut posisjonene på nytt når siden endrer størrelse
  if ("ResizeObserver" in window) new ResizeObserver(() => { if (!editor) render(); }).observe(stage);
  else window.addEventListener("resize", () => render());

  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => render());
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
  document.getElementById("cookieOk").addEventListener("click", () => {
    try { localStorage.setItem("pt_cookie_notice", "1"); } catch {}
    box.hidden = true;
  });
})();
