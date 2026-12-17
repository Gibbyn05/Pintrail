// Scroll-animasjoner for de statiske sidene (Motion). Lastes av public/main.js, hopper over når bevegelse er slått av.
import { animate } from "motion/mini";

if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const groups: [string, string][] = [
    [".section-title, .section-lede, .eyebrow", ""],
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
}
