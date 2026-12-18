// Scroll-animasjoner for de statiske sidene (Motion). Lastes av public/main.js, hopper over når bevegelse er slått av.
import { animate } from "motion/mini";

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const groups: [string, string][] = [
    [".section-title, .section-lede, .eyebrow", ""],
    [".quick__steps", ".quick__step"],
    [".problem__grid", ".pain"],
    [".features", ".feature"],
    [".plans", ".plan"],
    [".faq", "details"],
  ];
  const seen = new Set<Element>();
  const hide = (el: Element) => { (el as HTMLElement).style.opacity = "0"; };

  for (const [sel, child] of groups) {
    document.querySelectorAll(sel).forEach((root) => {
      if (root.closest(".hero") || seen.has(root)) return;
      const items = child ? Array.from(root.querySelectorAll(child)) : [root];
      if (!items.length) return;
      seen.add(root);
      const box = root.getBoundingClientRect();
      if (box.top < innerHeight * 0.9 && box.bottom > 0) return; // allerede synlig: ikke blink
      items.forEach(hide);
      const io = new IntersectionObserver((e) => {
        if (!e[0].isIntersecting) return;
        io.disconnect();
        items.forEach((el, i) => animate(el, { opacity: [0, 1], transform: ["translateY(24px)", "none"] },
          { duration: 0.6, ease: [0.22, 1, 0.36, 1], delay: child ? i * 0.08 : 0 }));
      }, { threshold: 0.15 });
      io.observe(root);
    });
  }

  // Stegene: knappen «spretter» litt når steget blir aktivt
  document.querySelectorAll<HTMLElement>(".fstep").forEach((s) => {
    const pin = s.querySelector<HTMLElement>(".fstep__pin");
    if (!pin) return;
    new MutationObserver(() => {
      if (s.classList.contains("is-on")) animate(pin, { transform: ["scale(1)", "scale(1.25)", "scale(1)"] }, { duration: 0.45, ease: "easeOut" });
    }).observe(s, { attributes: true, attributeFilter: ["class"] });
  });

  // Illustrasjonen i problemseksjonen, styrt av scroll mens den står fast (sticky):
  // meldingene popper opp én etter én og krøllen over hodet tegnes, så suges alt inn
  // i én Pintrail-lenke og figuren blir rolig. Uten bevegelse vises stillbildet.
  const chaos = document.querySelector<HTMLElement>(".chaos");
  const stage = chaos?.querySelector<HTMLElement>(".chaos__stage");
  const scribble = chaos?.querySelector<SVGPathElement>(".chaos__scribble path");
  if (chaos && stage && scribble) {
    chaos.classList.add("is-scrolly");
    const msgs = Array.from(chaos.querySelectorAll<HTMLElement>(".chaos__msg"));
    const len = scribble.getTotalLength();
    scribble.style.strokeDasharray = String(len);
    const clamp = (v: number) => Math.min(1, Math.max(0, v));
    const ease = (t: number) => 1 - Math.pow(1 - t, 3);
    let queued = false;

    const update = () => {
      queued = false;
      const r = chaos.getBoundingClientRect();
      const p = clamp(-r.top / Math.max(1, r.height - innerHeight));
      const gather = ease(clamp((p - 0.66) / 0.14)); // meldingene suges inn mot lenken
      const cx = stage.clientWidth / 2;
      const cy = stage.clientHeight * 0.22;
      msgs.forEach((m, i) => {
        const t = ease(clamp((p - 0.04 - i * 0.075) / 0.09));
        const dx = (cx - (m.offsetLeft + m.offsetWidth / 2)) * gather;
        const dy = (cy - (m.offsetTop + m.offsetHeight / 2)) * gather + (1 - t) * 18;
        m.style.opacity = String(t * (1 - gather));
        m.style.transform = `translate(${dx}px, ${dy}px) scale(${(0.85 + 0.15 * t) * (1 - 0.6 * gather)})`;
      });
      const drawn = clamp((p - 0.08) / 0.5) * (1 - gather);
      scribble.style.strokeDashoffset = String(len * (1 - drawn));
      chaos.classList.toggle("is-calm", p > 0.78);
    };
    const queue = () => { if (!queued) { queued = true; requestAnimationFrame(update); } };
    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    update();
  }
}
