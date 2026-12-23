"use client";

import { useEffect, useRef, useState } from "react";

// Counts the numbers in a short figure up from zero, once, when it is reached.
// The real text stays in the page throughout (server HTML, screen readers,
// copy, print). The counting copy is drawn over it and then removed.
const DURATION = 1200;
const NUMBER = /\d[\d,]*(\.\d+)?/g;

const scaled = (text: string, k: number) =>
  text.replace(NUMBER, (n, decimals?: string) => {
    const places = decimals ? decimals.length - 1 : 0;
    const value = Number(n.replace(/,/g, "")) * k;
    return value.toLocaleString("en-US", {
      minimumFractionDigits: places,
      maximumFractionDigits: places,
      useGrouping: n.includes(","),
    });
  });

export default function CountUp({ text }: { text: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState<string | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        let start = 0;
        const step = (now: number) => {
          start ||= now;
          const k = Math.min(1, (now - start) / DURATION);
          if (k === 1) return setShown(null);
          setShown(scaled(text, 1 - Math.pow(1 - k, 3)));
          frame = requestAnimationFrame(step);
        };
        setShown(scaled(text, 0));
        frame = requestAnimationFrame(step);
      },
      // The same line the scroll reveal uses, so the tile rises and counts as one move.
      { rootMargin: "0px 0px -8% 0px", threshold: 1 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [text]);

  return (
    <span ref={ref} className="figure" data-counting={shown !== null || undefined}>
      <span>{text}</span>
      {shown !== null && <span aria-hidden="true">{shown}</span>}
    </span>
  );
}
