"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { whenIdle } from "./defer";

// "You always know your place": a reading progress bar plus a list of the
// page's sections that marks the current one and jumps to any of them.
// A page opts in by marking sections with id and data-section="Short label".
// Pages with fewer than four marked sections get nothing.
const MIN_SECTIONS = 4;
const HEADER = 64; // the fixed navbar
// Below this width, or on touch, the list folds into a pill under the header.
const RAIL = "(min-width: 1024px) and (pointer: fine)";
const PILL_HEIGHT = 36;

type Section = { id: string; label: string };

export default function SectionRail() {
  const pathname = usePathname();
  const [sections, setSections] = useState<Section[]>([]);
  const [active, setActive] = useState(0);
  const [visible, setVisible] = useState(false);
  const [open, setOpen] = useState(false);
  const [cue, setCue] = useState(false);
  const cued = useRef(false);
  const nav = useRef<HTMLElement>(null);
  const fill = useRef<HTMLElement>(null);

  useEffect(() => {
    setSections([]);
    setVisible(false);
    setOpen(false);
    return whenIdle(() =>
      setSections(
        Array.from(document.querySelectorAll<HTMLElement>("[data-section][id]"), (el) => ({
          id: el.id,
          label: el.dataset.section!,
        }))
      )
    );
  }, [pathname]);

  useEffect(() => {
    if (sections.length < MIN_SECTIONS) return;
    let frame = 0;
    // Page height and where each section starts. Measured again only when the
    // window or the page changes size, so scrolling reads nothing from layout.
    let max = 0;
    let tops: number[] = [];
    let stale = true;
    const measure = () => {
      stale = false;
      const y = window.scrollY;
      max = document.documentElement.scrollHeight - window.innerHeight;
      tops = sections.map((s) => {
        const el = document.getElementById(s.id);
        return el ? el.getBoundingClientRect().top + y : Infinity;
      });
    };
    const update = () => {
      frame = 0;
      if (stale) measure();
      const y = window.scrollY;
      // Appears once the first screen is behind the visitor.
      setVisible(y > window.innerHeight * 0.8);
      if (fill.current) fill.current.style.transform = `scaleX(${max > 0 ? Math.min(1, y / max) : 0})`;
      // Current: the last section to have passed a line just under the header.
      const line = Math.min(window.innerHeight * 0.35, 200);
      let current = 0;
      tops.forEach((top, i) => {
        if (top - y <= line) current = i;
      });
      if (y >= max - 2) current = sections.length - 1;
      setActive(current);
    };
    const request = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    const remeasure = () => {
      stale = true;
      request();
    };
    const resized = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(remeasure);
    resized?.observe(document.body);
    request();
    window.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", remeasure);
    return () => {
      cancelAnimationFrame(frame);
      resized?.disconnect();
      window.removeEventListener("scroll", request);
      window.removeEventListener("resize", remeasure);
    };
  }, [sections]);

  useEffect(() => {
    if (!visible || cued.current) return;
    cued.current = true;
    setCue(true);
  }, [visible]);

  // The open list closes on Escape, on a press elsewhere, and when hidden.
  useEffect(() => {
    if (!visible) setOpen(false);
  }, [visible]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    const onDown = (e: PointerEvent) => !nav.current?.contains(e.target as Node) && setOpen(false);
    window.addEventListener("keydown", onKey);
    window.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("pointerdown", onDown);
    };
  }, [open]);

  if (sections.length < MIN_SECTIONS) return null;

  const jump = (e: React.MouseEvent, id: string) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const el = document.getElementById(id);
    if (!el) return;
    e.preventDefault();
    setOpen(false);
    // Tells Reveals to show the destination at once.
    el.dispatchEvent(new CustomEvent("rail:jump", { bubbles: true }));
    const clear = HEADER + (window.matchMedia(RAIL).matches ? 0 : PILL_HEIGHT);
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({
      top: Math.max(0, el.getBoundingClientRect().top + window.scrollY - clear),
      behavior: calm ? "auto" : "smooth",
    });
    // Keyboard users carry on from the section they chose.
    if (e.detail === 0) {
      el.tabIndex = -1;
      el.focus({ preventScroll: true });
    }
  };

  return (
    <div className="section-rail print:hidden" data-visible={visible || undefined}>
      <div className="section-progress" aria-hidden="true">
        <i ref={fill} />
      </div>
      <nav
        ref={nav}
        aria-label="Sections on this page"
        data-open={open || undefined}
        data-cue={cue || undefined}
        onAnimationEnd={() => setCue(false)}
      >
        <button type="button" aria-expanded={open} onClick={() => setOpen((o) => !o)}>
          {sections[active]?.label}
          <span aria-hidden="true">{open ? " \u25B4" : " \u25BE"}</span>
        </button>
        <ol>
          {sections.map((s, i) => (
            <li key={s.id}>
              <a href={`#${s.id}`} aria-current={i === active ? "location" : undefined} onClick={(e) => jump(e, s.id)}>
                <span>{s.label}</span>
              </a>
            </li>
          ))}
        </ol>
        <p aria-hidden="true">{sections[active]?.label}</p>
      </nav>
    </div>
  );
}
