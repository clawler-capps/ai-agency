"use client";

import { useCallback, useEffect, useRef, useState } from "react";

export type Testimonial = { quote: string; role: string; company: string };

// One slide every 6 seconds, moving right to left. Each card holds 1 to 3 sentences,
// which take about 5 seconds to read, so a step-and-hold reads better than text in
// constant motion.
const INTERVAL_MS = 6000;
const SLIDE_MS = 700;

function Card({ t }: { t: Testimonial }) {
  return (
    <figure className="h-full bg-white/5 border border-white/10 rounded-2xl p-5 sm:p-7 flex flex-col">
      <blockquote className="text-white/90 text-lg leading-relaxed mb-6 italic flex-1">
        &ldquo;{t.quote}&rdquo;
      </blockquote>
      <figcaption className="pt-4 border-t border-white/10">
        <div className="text-sm font-semibold text-white">{t.role}</div>
        <div className="text-xs text-white/50">{t.company}</div>
      </figcaption>
    </figure>
  );
}

/** Cards visible at once: 1 on phones, 2 from md, 3 from lg (matches the Tailwind breakpoints). */
function useVisibleCount() {
  const [count, setCount] = useState(1);
  useEffect(() => {
    const md = window.matchMedia("(min-width: 768px)");
    const lg = window.matchMedia("(min-width: 1024px)");
    const update = () => setCount(lg.matches ? 3 : md.matches ? 2 : 1);
    update();
    md.addEventListener("change", update);
    lg.addEventListener("change", update);
    return () => {
      md.removeEventListener("change", update);
      lg.removeEventListener("change", update);
    };
  }, []);
  return count;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return reduced;
}

export default function TestimonialCarousel({ items }: { items: Testimonial[] }) {
  const n = items.length;
  const visible = Math.min(useVisibleCount(), n);
  const reduced = useReducedMotion();

  // The track is the real cards followed by clones of the first few, so stepping past the
  // last card slides into the clones and then snaps back to the start without a visible jump.
  const CLONES = Math.min(3, n);
  const slides = [...items, ...items.slice(0, CLONES)];

  const [index, setIndex] = useState(0);
  const [animate, setAnimate] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [dragPx, setDragPx] = useState(0);
  const drag = useRef<{ x: number; y: number; active: boolean; horizontal: boolean | null } | null>(null);
  const viewport = useRef<HTMLDivElement>(null);

  const playing = !reduced && !hovered && !focused && !hidden && !userPaused && drag.current === null && n > visible;

  const go = useCallback(
    (to: number) => {
      setAnimate(true);
      setIndex(to);
    },
    [],
  );

  const next = useCallback(() => go(index + 1), [go, index]);
  const prev = useCallback(() => {
    if (index === 0) {
      // Jump to the clone of card 1 with no animation, then slide back one.
      setAnimate(false);
      setIndex(n);
      requestAnimationFrame(() => requestAnimationFrame(() => go(n - 1)));
    } else {
      go(index - 1);
    }
  }, [go, index, n]);

  // After sliding onto the clones, snap back to the matching real card.
  useEffect(() => {
    if (index < n) return;
    const id = window.setTimeout(() => {
      setAnimate(false);
      setIndex(index - n);
    }, SLIDE_MS);
    return () => window.clearTimeout(id);
  }, [index, n]);

  // Re-enable the transition on the frame after a snap.
  useEffect(() => {
    if (animate) return;
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setAnimate(true)));
    return () => cancelAnimationFrame(id);
  }, [animate]);

  useEffect(() => {
    if (!playing) return;
    const id = window.setTimeout(next, INTERVAL_MS);
    return () => window.clearTimeout(id);
  }, [playing, next, index]);

  useEffect(() => {
    const update = () => setHidden(document.hidden);
    update();
    document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);

  // Reduced motion: no auto-scroll, no sliding. A static stack on phones, a grid above that.
  // Also when every card already fits on screen (3 cards on desktop): nothing to advance to.
  if (reduced || n <= visible) {
    return (
      <div data-steps-back="tiles" className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${n === 3 ? "lg:grid-cols-3" : ""}`}>
        {items.map((t, i) => (
          <Card key={i} t={t} />
        ))}
      </div>
    );
  }

  const active = index % n;
  const slidePct = 100 / visible;

  const onPointerDown = (e: React.PointerEvent) => {
    if (e.pointerType === "mouse" && e.button !== 0) return;
    drag.current = { x: e.clientX, y: e.clientY, active: true, horizontal: null };
  };
  const onPointerMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (d.horizontal === null && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      d.horizontal = Math.abs(dx) > Math.abs(dy);
      if (d.horizontal) (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    }
    if (d.horizontal) {
      setAnimate(false);
      setDragPx(dx);
    }
  };
  const endDrag = () => {
    const d = drag.current;
    drag.current = null;
    if (!d) return;
    const width = viewport.current?.clientWidth ?? 1;
    const threshold = Math.min(60, width / visible / 4);
    const dx = dragPx;
    setDragPx(0);
    setAnimate(true);
    if (d.horizontal && dx < -threshold) next();
    else if (d.horizontal && dx > threshold) prev();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "ArrowRight") {
      e.preventDefault();
      next();
    } else if (e.key === "ArrowLeft") {
      e.preventDefault();
      prev();
    }
  };

  const btn =
    "h-9 w-9 inline-flex items-center justify-center rounded-full border border-white/20 text-white/80 hover:text-white hover:border-white/50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent transition-colors";

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label="Client testimonials"
      onKeyDown={onKeyDown}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setFocused(false);
      }}
    >
      <div
        ref={viewport}
        className="overflow-hidden -mx-3 touch-pan-y select-none cursor-grab active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          aria-live={playing ? "off" : "polite"}
          className="flex"
          style={{
            transform: `translateX(calc(${-index * slidePct}% + ${dragPx}px))`,
            transition: animate ? `transform ${SLIDE_MS}ms ease-in-out` : "none",
          }}
        >
          {slides.map((t, i) => {
            const isClone = i >= n;
            const inView = i >= index && i < index + visible;
            return (
              <div
                key={i}
                role={isClone ? undefined : "group"}
                aria-roledescription={isClone ? undefined : "slide"}
                aria-label={isClone ? undefined : `${i + 1} of ${n}`}
                aria-hidden={isClone || !inView}
                {...((isClone || !inView) ? ({ inert: "" } as Record<string, string>) : {})}
                className="shrink-0 px-3"
                style={{ flexBasis: `${slidePct}%` }}
              >
                <Card t={t} />
              </div>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          {items.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Show testimonial ${i + 1} of ${n}`}
              aria-current={i === active ? "true" : undefined}
              onClick={() => go(i)}
              className="p-1.5 rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent"
            >
              <span
                className={`block h-2 rounded-full transition-all ${i === active ? "w-6 bg-accent" : "w-2 bg-white/30"}`}
              />
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className={btn}
            aria-label={userPaused ? "Play testimonials" : "Pause testimonials"}
            onClick={() => setUserPaused((p) => !p)}
          >
            {userPaused ? (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5v11l9-5.5z" fill="currentColor" /></svg>
            ) : (
              <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M3 1.5h3v11H3zM8 1.5h3v11H8z" fill="currentColor" /></svg>
            )}
          </button>
          <button type="button" className={btn} aria-label="Previous testimonial" onClick={prev}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M9 2 4 7l5 5" stroke="currentColor" strokeWidth="1.8" fill="none" /></svg>
          </button>
          <button type="button" className={btn} aria-label="Next testimonial" onClick={next}>
            <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m5 2 5 5-5 5" stroke="currentColor" strokeWidth="1.8" fill="none" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
