"use client";

import { useEffect, useRef } from "react";
import { onFirstMouse } from "./defer";

// A soft ring that trails the mouse and widens over links and buttons. The
// normal cursor stays. Mouse and trackpad only, and off with reduced motion.
const ACTIVE = "a, button, [role='button'], label, summary";
// Out of the way where someone is typing or dragging, and over embeds (which
// don't report the pointer back to the page).
const QUIET = "input, textarea, select, [contenteditable='true'], iframe, chat-widget";

export default function CursorRing() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => onFirstMouse((first) => {
    const ring = ref.current!;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0;
    let y = 0; // pointer
    let rx = 0;
    let ry = 0; // ring, eased toward the pointer
    let frame = 0;
    let shown = false;
    let target: Element | null = null; // under the pointer, not yet looked at
    let moved = false; // the page scrolled under the pointer

    const tick = () => {
      if (moved && shown) over(document.elementFromPoint(x, y));
      else if (target) over(target);
      moved = false;
      target = null;
      rx += (x - rx) * 0.2;
      ry += (y - ry) * 0.2;
      ring.style.transform = `translate3d(${rx}px, ${ry}px, 0) translate(-50%, -50%)`;
      // Sleep when settled so an idle page costs nothing.
      frame = Math.abs(x - rx) + Math.abs(y - ry) > 0.1 ? requestAnimationFrame(tick) : 0;
    };
    const run = () => {
      if (!frame && !document.hidden) frame = requestAnimationFrame(tick);
    };

    const over = (target: Element | null) => {
      ring.toggleAttribute("data-quiet", !!target?.closest(QUIET));
      ring.toggleAttribute("data-hover", !!target?.closest(ACTIVE));
    };
    const hide = () => {
      shown = false;
      ring.removeAttribute("data-visible");
      ring.removeAttribute("data-down");
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches || calm.matches) return hide();
      x = e.clientX;
      y = e.clientY;
      if (!shown) {
        shown = true;
        rx = x;
        ry = y;
        ring.setAttribute("data-visible", "");
      }
      target = e.target as Element;
      run();
    };
    // The page moved under a still pointer (scroll, or a new page).
    const recheck = () => {
      if (!shown) return;
      moved = true;
      run();
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return hide();
      ring.setAttribute("data-down", "");
    };
    const onUp = () => {
      ring.removeAttribute("data-down");
      window.setTimeout(recheck, 700);
    };
    const onVisibility = () => {
      if (!document.hidden) return run();
      cancelAnimationFrame(frame);
      frame = 0;
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", onDown, { passive: true });
    window.addEventListener("pointerup", onUp, { passive: true });
    window.addEventListener("scroll", recheck, { passive: true });
    document.addEventListener("visibilitychange", onVisibility);
    document.documentElement.addEventListener("pointerleave", hide);
    calm.addEventListener("change", hide);
    onMove(first);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("scroll", recheck);
      document.removeEventListener("visibilitychange", onVisibility);
      document.documentElement.removeEventListener("pointerleave", hide);
      calm.removeEventListener("change", hide);
    };
  }), []);

  return <div ref={ref} className="cursor-ring" aria-hidden="true" />;
}
