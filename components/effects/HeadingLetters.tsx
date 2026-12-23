"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onFirstMouse } from "./defer";

// "Letters that react to you": the letters of a large heading near the mouse
// change color, fading off over a few letters and easing back when it leaves.
//
// The headings are not split or changed in any way. The color is painted with
// the CSS Custom Highlight API over ranges of the existing text, so wrapping,
// screen readers, copy, find and the server HTML are exactly as before.
// Browsers without the API see ordinary headings.
const HEADINGS = "main h1, main h2";
const MIN_SIZE = 28; // px: page titles and big section headings only
const STEPS = 4; // color steps between the heading's color and the accent
const EASE = 0.22;

// Which way a letter fades: ordinary letters on light or dark sections turn
// orange, and letters already orange turn ink or paper. The names match the
// ::highlight rules in effects.css.
type Tone = "light" | "dark" | "ink" | "paper";
const TONES: Tone[] = ["light", "dark", "ink", "paper"];

type Letter = { range: Range; tone: Tone; x: number; y: number; now: number; goal: number };
type Heading = { letters: Letter[]; size: number; measured: number };

type Registry = Map<string, { add: (r: Range) => void; clear: () => void }>;

const isAccent = (rgb: number[]) => rgb[0] > 200 && rgb[1] > 60 && rgb[1] < 130 && rgb[2] < 80;
const rgbOf = (el: Element) => (getComputedStyle(el).color.match(/\d+/g) ?? []).map(Number);

function measure(heading: Element): Heading {
  const own = rgbOf(heading);
  const light = own[0] + own[1] + own[2] > 450; // a heading on a dark section
  const letters: Letter[] = [];
  const walker = document.createTreeWalker(heading, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    const text = node.textContent ?? "";
    const orange = isAccent(rgbOf(node.parentElement!));
    const tone: Tone = orange ? (light ? "paper" : "ink") : light ? "dark" : "light";
    let at = 0;
    for (const char of Array.from(text)) {
      const range = document.createRange();
      range.setStart(node, at);
      range.setEnd(node, (at += char.length));
      if (!char.trim()) continue;
      const box = range.getBoundingClientRect();
      letters.push({
        range,
        tone,
        x: box.left + box.width / 2 + window.scrollX,
        y: box.top + box.height / 2 + window.scrollY,
        now: 0,
        goal: 0,
      });
    }
  }
  return { letters, size: parseFloat(getComputedStyle(heading).fontSize), measured: performance.now() };
}

export default function HeadingLetters() {
  const pathname = usePathname();

  useEffect(() => onFirstMouse((first) => {
    const none = () => {};
    const api = window as unknown as { Highlight?: new () => { add: (r: Range) => void; clear: () => void } };
    const registry = (window.CSS as unknown as { highlights?: Registry })?.highlights;
    const Highlight = api.Highlight;
    if (!registry || !Highlight) return none;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

    const paints = new Map<string, InstanceType<typeof Highlight>>();
    TONES.forEach((tone) => {
      for (let step = 1; step <= STEPS; step++) {
        const paint = new Highlight();
        paints.set(`letters-${tone}-${step}`, paint);
        registry.set(`letters-${tone}-${step}`, paint);
      }
    });

    let cache = new WeakMap<Element, Heading>();
    const lit = new Set<Heading>(); // headings with any color showing or coming
    let hovered: Element | null = null;
    let x = -1;
    let y = -1; // pointer, in the window
    let frame = 0;

    const tick = () => {
      frame = 0;
      let moving = false;
      paints.forEach((p) => p.clear());
      lit.forEach((heading) => {
        let showing = false;
        for (const letter of heading.letters) {
          letter.now += (letter.goal - letter.now) * EASE;
          if (Math.abs(letter.goal - letter.now) < 0.02) letter.now = letter.goal;
          else moving = true;
          const step = Math.round(letter.now * STEPS);
          if (step) paints.get(`letters-${letter.tone}-${step}`)!.add(letter.range);
          showing ||= letter.now > 0 || letter.goal > 0;
        }
        if (!showing) lit.delete(heading);
      });
      if (moving) frame = requestAnimationFrame(tick);
    };
    const run = () => {
      if (!frame) frame = requestAnimationFrame(tick);
    };

    const rest = () => {
      lit.forEach((h) => h.letters.forEach((l) => (l.goal = 0)));
      run();
    };

    // Point the letters of the heading under the pointer at their new strength.
    const aim = (target: Element | null) => {
      const el = target?.closest(HEADINGS) ?? null;
      const entered = el !== hovered;
      hovered = el;
      lit.forEach((h) => h.letters.forEach((l) => (l.goal = 0)));
      if (el) {
        let heading = cache.get(el);
        // Letter positions are measured on entering, then reused while the pointer moves.
        const stale = heading && performance.now() - heading.measured > (entered ? 100 : 1500);
        if (!heading || stale || !heading.letters[0]?.range.startContainer.isConnected) {
          const next = measure(el);
          // Keep the colors already showing.
          next.letters.forEach((l, i) => (l.now = heading?.letters[i]?.now ?? 0));
          if (heading) lit.delete(heading);
          cache.set(el, (heading = next));
        }
        if (heading.size >= MIN_SIZE) {
          const px = x + window.scrollX;
          const py = y + window.scrollY;
          const core = heading.size * 0.45;
          const fade = heading.size * 1.5;
          for (const l of heading.letters) {
            const d = Math.hypot(px - l.x, (py - l.y) * 1.3);
            l.goal = Math.max(0, Math.min(1, 1 - (d - core) / fade));
          }
          lit.add(heading);
        }
      }
      if (lit.size) run();
    };

    // Measuring waits for the next frame, once, however many moves arrive.
    let aiming = 0;
    let target: Element | null = null;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || !fine.matches || calm.matches) return rest();
      x = e.clientX;
      y = e.clientY;
      target = e.target as Element;
      if (!aiming)
        aiming = requestAnimationFrame(() => {
          aiming = 0;
          aim(target);
        });
    };
    const onLeave = () => {
      cancelAnimationFrame(aiming);
      aiming = 0;
      x = y = -1;
      hovered = null;
      rest();
    };
    // Scrolling moves the page under a still pointer: settle, then look again.
    let settle = 0;
    const onScroll = () => {
      rest();
      window.clearTimeout(settle);
      settle = window.setTimeout(() => {
        cache = new WeakMap();
        hovered = null;
        if (x >= 0 && fine.matches && !calm.matches) aim(document.elementFromPoint(x, y));
      }, 180);
    };
    const onResize = () => {
      cache = new WeakMap();
      hovered = null;
      lit.clear();
      run();
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize);
    document.documentElement.addEventListener("pointerleave", onLeave);
    onMove(first);
    return () => {
      cancelAnimationFrame(aiming);
      cancelAnimationFrame(frame);
      window.clearTimeout(settle);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      paints.forEach((_, name) => registry.delete(name));
    };
  }), [pathname]);

  return null;
}
