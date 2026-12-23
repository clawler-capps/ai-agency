"use client";

import { useEffect, useRef, useState } from "react";

// A figure whose digits roll to their value, odometer style, the first time it
// is seen and again whenever the value changes. The real text stays in the page
// (screen readers, copy); the rolling digits are a visual layer over it.
// `ready` holds it back while the figure is still behind the email step.
export default function Rolling({ text, ready = true }: { text: string; ready?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  // off: plain text. zero: digits parked at 0. live: digits at their value.
  const [state, setState] = useState<"off" | "zero" | "live">("off");

  useEffect(() => {
    const el = ref.current;
    if (!ready || !el || typeof IntersectionObserver === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    setState("zero");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        // Two frames, so the zeros are painted before the roll starts.
        frame = requestAnimationFrame(() => (frame = requestAnimationFrame(() => setState("live"))));
      },
      { threshold: 1 }
    );
    observer.observe(el);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [ready]);

  const chars = text.split("");
  return (
    <span ref={ref} className="figure" data-counting={state !== "off" || undefined}>
      <span>{text}</span>
      {state !== "off" && (
        <span aria-hidden="true" className="odometer">
          {chars.map((c, i) =>
            // Keyed from the right, so each place keeps its column as the value grows.
            /\d/.test(c) ? (
              <span key={chars.length - i} className="digit">
                <span style={{ transform: `translateY(${state === "live" ? -10 * Number(c) : 0}%)` }}>
                  {"0\n1\n2\n3\n4\n5\n6\n7\n8\n9"}
                </span>
              </span>
            ) : (
              <span key={chars.length - i}>{c}</span>
            )
          )}
        </span>
      )}
    </span>
  );
}
