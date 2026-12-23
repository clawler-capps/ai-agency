"use client";

import { useEffect } from "react";
import { onFirstMouse } from "./defer";

// Primary call-to-action links lean toward a nearby mouse pointer and spring
// back. Marked by .btn-primary links or data-magnetic.
const TARGETS = "a.btn-primary, [data-magnetic]";
const REACH = 56; // px outside the button where the pull starts
const MAX_X = 9;
const MAX_Y = 6;

type Spring = { x: number; y: number; vx: number; vy: number };

const clamp = (v: number, max: number) => Math.max(-max, Math.min(max, v));

export default function MagneticButtons() {
  useEffect(() => {
    // iOS Safari only applies :active styles when a touch listener exists.
    const noop = () => {};
    document.addEventListener("touchstart", noop, { passive: true });
    const stopSprings = onFirstMouse(pull);
    return () => {
      document.removeEventListener("touchstart", noop);
      stopSprings();
    };
  }, []);

  return null;
}

function pull(first: PointerEvent) {
  const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const springs = new Map<HTMLElement, Spring>();
  let px = -9999;
  let py = -9999;
  let frame = 0;

  const tick = () => {
    let moving = false;
    // Read every box first, then write, so the page is laid out once a frame.
    const boxes = Array.from(document.querySelectorAll<HTMLElement>(TARGETS), (el) => ({
      el,
      r: el.getBoundingClientRect(),
    }));
    boxes.forEach(({ el, r }) => {
      const s = springs.get(el) ?? { x: 0, y: 0, vx: 0, vy: 0 };
      // The button's resting box, without the current offset.
      const left = r.left - s.x;
      const top = r.top - s.y;
      const outside = Math.hypot(
        Math.max(left - px, 0, px - (left + r.width)),
        Math.max(top - py, 0, py - (top + r.height))
      );
      let tx = 0;
      let ty = 0;
      if (r.width && outside < REACH) {
        const fade = 1 - outside / REACH;
        tx = clamp((px - (left + r.width / 2)) * 0.16, MAX_X) * fade;
        ty = clamp((py - (top + r.height / 2)) * 0.32, MAX_Y) * fade;
      }
      s.vx = (s.vx + (tx - s.x) * 0.12) * 0.76;
      s.vy = (s.vy + (ty - s.y) * 0.12) * 0.76;
      s.x += s.vx;
      s.y += s.vy;
      const settled =
        Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(tx - s.x) + Math.abs(ty - s.y) < 0.1;
      if (settled) {
        s.x = tx;
        s.y = ty;
      } else {
        moving = true;
      }
      if (s.x || s.y) {
        springs.set(el, s);
        el.style.translate = `${s.x.toFixed(2)}px ${s.y.toFixed(2)}px`;
      } else if (springs.delete(el)) {
        el.style.translate = "";
      }
    });
    frame = moving ? requestAnimationFrame(tick) : 0;
  };

  const kick = () => {
    if (!frame && fine.matches && !calm.matches) frame = requestAnimationFrame(tick);
  };
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    px = e.clientX;
    py = e.clientY;
    kick();
  };
  const onLeave = () => {
    px = py = -9999;
    kick();
  };

  window.addEventListener("pointermove", onMove, { passive: true });
  window.addEventListener("scroll", kick, { passive: true });
  document.documentElement.addEventListener("pointerleave", onLeave);
  onMove(first);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("scroll", kick);
    document.documentElement.removeEventListener("pointerleave", onLeave);
    springs.forEach((_, el) => (el.style.translate = ""));
  };
}
