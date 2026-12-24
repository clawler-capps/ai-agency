"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onTouchScreen } from "./defer";
import { HEADINGS, MIN_SIZE, STEPS, glyphs, openPaints, type Glyph } from "./letters";

// The touch version of HeadingLetters: orange passes once across the letters of
// a large heading, in reading order, when it is scrolled up to reading height.
const WIDTH = 7; // letters on each side of the peak
const DURATION = 1100;

type Sweep = { letters: Glyph[]; start: number };

export default function HeadingSweep() {
  const pathname = usePathname();

  useEffect(() => onTouchScreen(() => {
    const opened = openPaints();
    if (!opened) return () => {};
    const { paints, close } = opened;
    const sweeps = new Set<Sweep>();
    let frame = 0;

    const tick = (now: number) => {
      paints.forEach((p) => p.clear());
      sweeps.forEach((s) => {
        s.start ||= now;
        const k = (now - s.start) / DURATION;
        if (k >= 1) return sweeps.delete(s);
        const peak = -WIDTH + k * (s.letters.length + WIDTH * 2);
        s.letters.forEach((l, i) => {
          const step = Math.round((1 - Math.abs(i - peak) / WIDTH) * STEPS);
          if (step > 0) paints.get(`letters-${l.tone}-${step}`)!.add(l.range);
        });
      });
      frame = sweeps.size ? requestAnimationFrame(tick) : 0;
    };

    // The first report covers every heading as the page stands. Those already at
    // reading height belong to the first screen and are left alone.
    let first = true;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          observer.unobserve(entry.target);
          if (first || parseFloat(getComputedStyle(entry.target).fontSize) < MIN_SIZE) continue;
          sweeps.add({ letters: glyphs(entry.target), start: 0 });
          if (!frame) frame = requestAnimationFrame(tick);
        }
        first = false;
      },
      { rootMargin: "0px 0px -30% 0px", threshold: 1 }
    );
    document.querySelectorAll(HEADINGS).forEach((h) => observer.observe(h));

    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      close();
    };
  }), [pathname]);

  return null;
}
