"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";

// A figure whose digits roll to their value, odometer style, the first time it
// is seen and again whenever the value changes. The real text stays in the page
// (screen readers, copy); the rolling digits are a layer drawn over it only
// while they move. `ready` holds it back while the figure is still behind the
// email step.
const SETTLE_MS = 800;

export default function Rolling({ text, ready = true }: { text: string; ready?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  // What the digit columns point at. null: no layer, just the plain text.
  const [digits, setDigits] = useState<string | null>(null);
  const [seen, setSeen] = useState(false);
  const last = useRef(text);

  // First sight: park on zeros until the figure is fully on screen.
  useEffect(() => {
    const el = ref.current;
    if (!ready || seen || !el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setDigits(last.current.replace(/\d/g, "0"));
    const observer = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setSeen(true),
      { threshold: 1 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [ready, seen]);

  // Roll to the value, then take the layer away.
  useLayoutEffect(() => {
    const from = last.current;
    last.current = text;
    if (!seen) {
      setDigits((d) => (d === null ? null : text.replace(/\d/g, "0")));
      return;
    }
    setDigits((d) => d ?? from.replace(/\d/g, from === text ? "0" : "$&"));
    let timer = 0;
    // Two frames, so the starting digits are painted before the roll.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => {
        setDigits(text);
        timer = window.setTimeout(() => setDigits(null), SETTLE_MS);
      });
    });
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(timer);
    };
  }, [text, seen]);

  return (
    <span ref={ref} className="figure" data-counting={digits !== null || undefined}>
      <span>{text}</span>
      {digits !== null && (
        <span aria-hidden="true" className="odometer">
          {digits.split("").map((c, i) =>
            // Keyed from the right, so each place keeps its column as the value grows.
            /\d/.test(c) ? (
              <span key={digits.length - i} className="digit">
                <span style={{ transform: `translateY(${-10 * Number(c)}%)` }}>{"0\n1\n2\n3\n4\n5\n6\n7\n8\n9"}</span>
              </span>
            ) : (
              <span key={digits.length - i}>{c}</span>
            )
          )}
        </span>
      )}
    </span>
  );
}
