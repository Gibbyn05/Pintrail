"use client";

/**
 * Kvitteringsmaskin: skriver ut kvitteringen linje for linje, og papiret kan rives av.
 * Bygget på Receipt Printer av @dorianbaffier (kokonutui.com, MIT-lisens),
 * skrevet om til Pintrail-stil uten Tailwind.
 */

import { type PointerEvent, useCallback, useEffect, useRef, useState } from "react";
import type { Lang } from "@/lib/types";
import { money, receiptDate, receiptText, SELLER, total, type Purchase } from "@/lib/receipt";

// Hvor papiret kommer ut, målt fra toppen av kortet.
const SLOT_Y = 64;
// Skriveren mater én linje om gangen, med en kort pause mellom.
const LINE = 15;
const FEED_RATE = 34;
const LINE_PAUSE = 0.055;
const LINE_JITTER = 0.05;
// Simulering i px og sekunder, med fast steg.
const STEP = 1 / 120;
const GRAVITY = 2600;
const DAMPING = 0.996;
// Mens papiret henger i sprekken, strekkes det bare litt, og rives over denne grensen.
const MAX_PULL = 18;
const TEAR_DRAG = 72;
// Et raskt rykk nedover river det også (px per sekund).
const TEAR_SPEED = 900;
const GLIDE = 0.35;
const REST_EPSILON = 0.02;

type Phase = "idle" | "printing" | "hanging" | "held" | "falling";

// Strekkodens bredder, faste så server og nettleser er enige.
const BARS = [2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 1, 1, 2, 3, 1, 2, 1, 1, 3, 2, 1, 1, 2, 1, 3, 1, 1, 2, 2, 1, 1, 3, 1, 2];

const damp = (d: number, max: number) => max * (1 - Math.exp(-d / max));
function haptic(ms = 8) {
  if (typeof navigator !== "undefined" && "vibrate" in navigator) navigator.vibrate(ms);
}
function turn(px: number, py: number, angle: number) {
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  return [px * cos - py * sin, px * sin + py * cos];
}

export function ReceiptPaper({ purchase }: { purchase: Purchase }) {
  const { lang } = purchase;
  const t = receiptText[lang];
  return (
    <div className="rp-receipt">
      <p className="rp-merchant">{SELLER.brand.toUpperCase()}</p>
      <p className="rp-muted rp-center">{SELLER.name}</p>
      <p className="rp-muted rp-center">{t.orgNo} {SELLER.orgNo}</p>
      <p className="rp-muted rp-center">{receiptDate(purchase.date, lang)}</p>
      <p className="rp-muted rp-center">{t.order} {purchase.order}</p>
      <p aria-hidden="true" className="rp-dash">{"- ".repeat(40)}</p>
      {purchase.items.map((item) => (
        <p className="rp-row" key={item.name}>
          <span className="rp-name">{item.quantity} × {item.name}</span>
          <span className="rp-num">{money(item.quantity * item.price, lang, purchase.currency)}</span>
        </p>
      ))}
      <p aria-hidden="true" className="rp-dash">{"- ".repeat(40)}</p>
      <p className="rp-row rp-total">
        <span>{t.total}</span>
        <span className="rp-num">{money(total(purchase.items), lang, purchase.currency)}</span>
      </p>
      <p className="rp-muted">{t.noVat}</p>
      {(purchase.buyer || purchase.email) && <p className="rp-muted rp-paid">{t.paidBy} {purchase.buyer || purchase.email}</p>}
      <div aria-hidden="true" className="rp-bars">
        {BARS.map((width, i) => <span key={`bar-${i}`} style={{ width, background: i % 2 ? "transparent" : "#111" }} />)}
      </div>
      <p className="rp-muted rp-center rp-thanks">{t.thanks}</p>
    </div>
  );
}

// Takkete kanter: bunnen ble revet av forrige kvittering, og toppen får samme kant når denne rives.
const TOOTH = 8;
const edge = (side: "top" | "bottom") =>
  `conic-gradient(from ${side === "bottom" ? "-45deg at 50% 100%" : "135deg at 50% 0"}, #0000, #000 1deg 89deg, #0000 90deg) 50% ${side === "bottom" ? "100%" : "0"} / ${TOOTH}px ${TOOTH / 2}px repeat-x`;
const FILL = `linear-gradient(#000 0 0) 0 ${TOOTH / 2}px / 100% calc(100% - ${TOOTH}px) no-repeat`;
const MASK_RESTING = `${edge("bottom")}, linear-gradient(#000 0 0) 0 0 / 100% calc(100% - ${TOOTH / 2}px) no-repeat`;
const MASK_TORN = `${edge("top")}, ${edge("bottom")}, ${FILL}`;

export default function ReceiptPrinter({
  purchase,
  autoPrint = true,
  onPrint,
  onTear,
  className = "",
}: {
  purchase: Purchase;
  autoPrint?: boolean;
  onPrint?: () => void;
  onTear?: () => void;
  className?: string;
}) {
  const lang: Lang = purchase.lang;
  const t = receiptText[lang];
  const [phase, setPhase] = useState<Phase>("idle");
  const [torn, setTorn] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);
  const paperRef = useRef<HTMLDivElement>(null);
  const printerRef = useRef<HTMLDivElement>(null);
  const printButtonRef = useRef<HTMLButtonElement>(null);
  const tearButtonRef = useRef<HTMLButtonElement>(null);
  const keyboardFocus = useRef(false);

  const sim = useRef({
    phase: "idle" as Phase,
    width: 0, height: 0, slotX: 0,
    cx: 0, cy: 0, pcx: 0, pcy: 0, angle: 0, spin: 0,
    hx: 0, hy: 0, hingeX: 0, hingeY: 0,
    hidden: 0, feedTarget: 0, pause: 0,
    pointerId: -1, grabX: 0, grabY: 0, startX: 0, startY: 0,
    samples: [] as { t: number; x: number; y: number }[],
    raf: 0, last: 0, carry: 0, busy: 0,
    visible: false, reduceMotion: false,
  });

  const callbacks = useRef({ onPrint, onTear });
  useEffect(() => { callbacks.current = { onPrint, onTear }; }, [onPrint, onTear]);

  const setPhaseBoth = useCallback((next: Phase) => {
    sim.current.phase = next;
    sim.current.busy = 1;
    setPhase(next);
  }, []);

  const draw = useCallback(() => {
    const s = sim.current;
    const paper = paperRef.current;
    if (!paper) return;
    const [ox, oy] = turn(s.width / 2, s.height / 2, s.angle);
    const left = s.slotX - s.width / 2;
    const tx = s.cx - ox - left;
    const ty = s.cy - oy - SLOT_Y;
    paper.style.transform = `translate3d(${tx.toFixed(2)}px,${ty.toFixed(2)}px,0) rotate(${s.angle.toFixed(4)}rad)`;
  }, []);

  const hangAt = useCallback((angle: number) => {
    const s = sim.current;
    const [dx, dy] = turn(s.width / 2 - s.hingeX, s.height / 2 - s.hingeY, angle);
    return [s.hx + dx, s.hy + dy];
  }, []);

  const placeAtSlot = useCallback((pull: number) => {
    const s = sim.current;
    s.hingeX = s.width / 2;
    s.hingeY = 0;
    s.hx = s.slotX;
    s.hy = SLOT_Y + pull;
    const [cx, cy] = hangAt(0);
    s.cx = cx; s.cy = cy; s.pcx = cx; s.pcy = cy; s.angle = 0;
  }, [hangAt]);

  const stepPrinting = useCallback((dt: number) => {
    const s = sim.current;
    if (s.pause > 0) s.pause -= dt;
    else if (s.feedTarget > 0) {
      s.feedTarget = Math.max(0, s.feedTarget - LINE);
      s.pause = LINE_PAUSE + Math.random() * LINE_JITTER;
    }
    s.hidden += (s.feedTarget - s.hidden) * Math.min(1, FEED_RATE * dt);
    if (Math.abs(s.hidden - s.feedTarget) < 0.05) s.hidden = s.feedTarget;
    placeAtSlot(-s.hidden);
    const printer = printerRef.current;
    if (printer) {
      const buzz = s.pause > 0 ? 0 : Math.sin(performance.now() / 9) * 0.4;
      printer.style.transform = `translate3d(${buzz.toFixed(2)}px,0,0)`;
    }
    if (s.hidden === 0 && s.feedTarget === 0) {
      if (printer) printer.style.transform = "";
      setPhaseBoth("hanging");
      return 0;
    }
    return 1;
  }, [placeAtSlot, setPhaseBoth]);

  const stepPendulum = useCallback(() => {
    const s = sim.current;
    const vx = (s.cx - s.pcx) * DAMPING;
    const vy = (s.cy - s.pcy) * DAMPING;
    s.pcx = s.cx; s.pcy = s.cy;
    s.cx += vx;
    s.cy += vy + GRAVITY * STEP * STEP;
    const rod = Math.hypot(s.width / 2 - s.hingeX, s.height / 2 - s.hingeY);
    const dx = s.cx - s.hx;
    const dy = s.cy - s.hy;
    const dist = Math.hypot(dx, dy) || 1;
    s.cx = s.hx + (dx / dist) * rod;
    s.cy = s.hy + (dy / dist) * rod;
    const rest = Math.atan2(s.height / 2 - s.hingeY, s.width / 2 - s.hingeX);
    s.angle = Math.atan2(s.cy - s.hy, s.cx - s.hx) - rest;
    return Math.abs(vx) + Math.abs(vy);
  }, []);

  const stepFalling = useCallback(() => {
    const s = sim.current;
    let vx = (s.cx - s.pcx) * DAMPING;
    const vy = (s.cy - s.pcy) * DAMPING;
    vx += Math.sin(s.angle) * Math.max(vy, 0) * GLIDE * STEP * 10;
    s.pcx = s.cx; s.pcy = s.cy;
    s.cx += vx;
    s.cy += vy + GRAVITY * STEP * STEP;
    s.angle += s.spin * STEP;
    s.spin *= 0.995;
    // Papiret faller ut av skjermen, ikke bare ut av maskinen.
    const top = cardRef.current?.getBoundingClientRect().top ?? 0;
    const floor = window.innerHeight - top + Math.hypot(s.width, s.height);
    return s.cy > floor ? 0 : 1;
  }, []);

  const stepPhysics = useCallback((elapsed: number) => {
    const s = sim.current;
    s.carry += elapsed;
    while (s.carry >= STEP) {
      s.carry -= STEP;
      if (s.phase === "falling") s.busy = stepFalling();
      else if (s.phase === "hanging" || s.phase === "held") s.busy = stepPendulum();
    }
    return s.busy;
  }, [stepFalling, stepPendulum]);

  const tickRef = useRef<(now: number) => void>(() => {});
  const tick = useCallback((now: number) => {
    const s = sim.current;
    s.raf = 0;
    const elapsed = s.last ? Math.min((now - s.last) / 1000, 0.05) : STEP;
    s.last = now;
    const busy = s.phase === "printing" ? stepPrinting(elapsed) : stepPhysics(elapsed);
    draw();
    if (s.phase === "falling" && busy === 0) {
      setPhaseBoth("idle");
      s.last = 0;
      return;
    }
    const keepGoing = s.phase === "printing" || s.phase === "falling" || s.pointerId >= 0 || busy > REST_EPSILON;
    if (keepGoing && s.visible) s.raf = requestAnimationFrame(tickRef.current);
    else s.last = 0;
  }, [draw, setPhaseBoth, stepPhysics, stepPrinting]);
  useEffect(() => { tickRef.current = tick; }, [tick]);

  const wake = useCallback(() => {
    const s = sim.current;
    if (!s.raf && s.visible) s.raf = requestAnimationFrame(tickRef.current);
  }, []);

  const measure = useCallback(() => {
    const s = sim.current;
    const card = cardRef.current;
    const paper = paperRef.current;
    if (!(card && paper)) return;
    s.width = paper.offsetWidth;
    s.height = paper.offsetHeight;
    s.slotX = card.clientWidth / 2;
  }, []);

  const print = useCallback(() => {
    const s = sim.current;
    measure();
    setTorn(false);
    callbacks.current.onPrint?.();
    if (s.reduceMotion) {
      placeAtSlot(0);
      draw();
      setPhaseBoth("hanging");
      return;
    }
    s.hidden = s.height;
    s.feedTarget = s.height;
    s.pause = 0.25;
    placeAtSlot(-s.hidden);
    draw();
    setPhaseBoth("printing");
    wake();
  }, [draw, measure, placeAtSlot, setPhaseBoth, wake]);

  const tear = useCallback((held: boolean) => {
    const s = sim.current;
    setTorn(true);
    haptic(14);
    callbacks.current.onTear?.();
    printerRef.current?.animate(
      [{ transform: "translate3d(0,1.5px,0)" }, { transform: "translate3d(0,0,0)" }],
      { duration: 220, easing: "cubic-bezier(0.23, 1, 0.32, 1)" },
    );
    if (s.reduceMotion) {
      setPhaseBoth("idle");
      return;
    }
    setPhaseBoth(held ? "held" : "falling");
    wake();
  }, [setPhaseBoth, wake]);

  // Skriv ut når maskinen kommer til syne; stopp løkken når den er utenfor skjermen.
  useEffect(() => {
    const s = sim.current;
    const card = cardRef.current;
    if (!card) return;
    s.reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    measure();
    placeAtSlot(-s.height);
    draw();
    let printed = false;
    let onScreen = false;
    const update = () => {
      s.visible = onScreen && !document.hidden;
      if (!s.visible) {
        cancelAnimationFrame(s.raf);
        s.raf = 0;
        s.last = 0;
        return;
      }
      if (autoPrint && !printed) {
        printed = true;
        print();
      }
      wake();
    };
    const io = new IntersectionObserver(([entry]) => { onScreen = entry.isIntersecting; update(); }, { threshold: 0.4 });
    io.observe(card);
    document.addEventListener("visibilitychange", update);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", update);
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, [autoPrint, draw, measure, placeAtSlot, print, wake]);

  const localPoint = (e: PointerEvent) => {
    const r = cardRef.current?.getBoundingClientRect();
    return r ? { x: e.clientX - r.left, y: e.clientY - r.top } : { x: 0, y: 0 };
  };

  const toSheet = (x: number, y: number) => {
    const s = sim.current;
    const [ox, oy] = turn(s.width / 2, s.height / 2, s.angle);
    return turn(x - (s.cx - ox), y - (s.cy - oy), -s.angle);
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (s.phase !== "hanging" || (e.pointerType === "mouse" && e.button !== 0)) return;
    const { x, y } = localPoint(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    s.pointerId = e.pointerId;
    s.startX = x;
    s.startY = y;
    const [gx, gy] = toSheet(x, y);
    s.grabX = gx;
    s.grabY = gy;
    s.samples = [{ t: e.timeStamp, x, y }];
    wake();
  };

  const dragAttached = (x: number, y: number) => {
    const s = sim.current;
    const pull = damp(Math.max(0, y - s.startY), MAX_PULL);
    s.hingeX = s.width / 2;
    s.hingeY = 0;
    s.hx = s.slotX;
    s.hy = SLOT_Y + pull;
    const reach = Math.max(s.grabY, 24);
    const angle = -Math.atan2(x - s.slotX - (s.grabX - s.width / 2), reach);
    const [cx, cy] = hangAt(angle * 0.7);
    s.pcx = s.cx; s.pcy = s.cy; s.cx = cx; s.cy = cy;
    s.angle = angle * 0.7;
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (s.pointerId !== e.pointerId) return;
    const { x, y } = localPoint(e);
    s.samples.push({ t: e.timeStamp, x, y });
    if (s.samples.length > 5) s.samples.shift();
    if (s.phase === "hanging") {
      if (y - s.startY > TEAR_DRAG) {
        s.hingeX = s.grabX; s.hingeY = s.grabY; s.hx = x; s.hy = y;
        tear(true);
      } else dragAttached(x, y);
    } else if (s.phase === "held") {
      s.hx = x; s.hy = y;
    }
    wake();
  };

  const releaseVelocity = () => {
    const s = sim.current;
    const first = s.samples[0];
    const last = s.samples.at(-1) ?? first;
    const dt = Math.max((last.t - first.t) / 1000, 0.016);
    return { vx: (last.x - first.x) / dt, vy: (last.y - first.y) / dt };
  };

  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const s = sim.current;
    if (s.pointerId !== e.pointerId) return;
    s.pointerId = -1;
    const { vx, vy } = releaseVelocity();
    if (s.phase === "held") {
      const prev = s.angle;
      stepPendulum();
      s.spin = (s.angle - prev) / STEP + vx * 0.002;
      s.pcx = s.cx - vx * STEP * 0.6;
      s.pcy = s.cy - vy * STEP * 0.6;
      setPhaseBoth("falling");
    } else if (s.phase === "hanging" && vy > TEAR_SPEED) {
      s.pcx = s.cx - vx * STEP * 0.5;
      s.pcy = s.cy - vy * STEP * 0.5;
      s.spin = vx * 0.004;
      tear(false);
    } else if (s.phase === "hanging") {
      s.hy = SLOT_Y;
      s.pcx = s.cx;
      s.pcy = s.cy;
    }
    wake();
  };

  // Tastatur: fokus går videre til neste knapp når den man trykket på forsvinner.
  useEffect(() => {
    if (!keyboardFocus.current) return;
    if (phase === "hanging") tearButtonRef.current?.focus({ preventScroll: true });
    else if (phase === "idle") {
      keyboardFocus.current = false;
      printButtonRef.current?.focus({ preventScroll: true });
    }
  }, [phase]);

  const onTearKey = () => {
    const s = sim.current;
    if (s.phase === "hanging") {
      keyboardFocus.current = true;
      s.spin = 1.2;
      s.pcy = s.cy - 3;
      tear(false);
    }
  };

  const status = phase === "printing" ? t.printing : phase === "hanging" ? t.pull : t.ready;
  const paperClass = ["rp-paper", phase === "hanging" && "is-grab", phase === "held" && "is-held", phase === "idle" && torn && "is-gone"].filter(Boolean).join(" ");

  return (
    <div className={`rp ${className}`} ref={cardRef}>
      <div className="rp-feed" style={{ top: SLOT_Y, overflow: torn ? "visible" : "hidden" }}>
        <div
          aria-label={t.label(purchase.order)}
          className={paperClass}
          onLostPointerCapture={onPointerUp}
          onPointerCancel={onPointerUp}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          ref={paperRef}
          role="document"
          style={{ mask: torn ? MASK_TORN : MASK_RESTING, WebkitMask: torn ? MASK_TORN : MASK_RESTING }}
        >
          {!torn && <span aria-hidden="true" className="rp-perf" />}
          <ReceiptPaper purchase={purchase} />
        </div>
      </div>

      <div className="rp-housing" ref={printerRef}>
        <div className="rp-housing__row">
          <span className="rp-brand">{SELLER.brand}</span>
          <span aria-live="polite" className="rp-status">{status}</span>
        </div>
        <div className="rp-slot" />
      </div>

      {phase === "hanging" && (
        <button className="rp-tear" onClick={onTearKey} ref={tearButtonRef} type="button">{t.tear}</button>
      )}

      <div className={`rp-actions ${phase === "idle" ? "" : "is-hidden"}`}>
        <button
          className="btn btn-sm"
          disabled={phase !== "idle"}
          onClick={(e) => {
            keyboardFocus.current = e.detail === 0;
            print();
          }}
          ref={printButtonRef}
          tabIndex={phase === "idle" ? 0 : -1}
          type="button"
        >
          {torn ? t.again : t.print}
        </button>
      </div>
    </div>
  );
}
