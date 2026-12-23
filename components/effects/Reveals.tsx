"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Blocks below the first screen rise into place as the visitor reaches them,
// once each. Mark one block with data-rise, or a container with data-rise-group
// to have its direct children rise one after another.
//
// Nothing is hidden by CSS or in the server HTML. A block is only held back by
// an animation this script creates, after it has found the block off screen, so
// without JavaScript (or before it loads) everything is simply visible.
const TARGETS = "[data-rise], [data-rise-group] > *";
// Anything holding a form control or an embed stays put.
const NEVER = "form, input, textarea, select, iframe, [data-no-rise]";
const DISTANCE = 22; // px
const DURATION = 800;
const STEP = 75;
const MAX_STEPS = 5;
const EASE = "cubic-bezier(.16,1,.3,1)";

// Back and forward return to a finished page.
let restoring = false;
// Until this time, whatever arrives on screen got there by a jump: show it.
let jumpedUntil = 0;
let firstPage = true;

export default function Reveals() {
  const pathname = usePathname();

  useEffect(() => {
    if (location.hash) jumpedUntil = performance.now() + 1500;
    const onPop = () => (restoring = true);
    const onClick = (e: MouseEvent) => {
      const link = (e.target as Element).closest?.("a[href]");
      if (!link) return;
      restoring = false;
      if (link.getAttribute("href")!.includes("#")) jumpedUntil = performance.now() + 1500;
    };
    window.addEventListener("popstate", onPop);
    window.addEventListener("click", onClick, true);
    return () => {
      window.removeEventListener("popstate", onPop);
      window.removeEventListener("click", onClick, true);
    };
  }, []);

  useEffect(() => {
    const first = firstPage;
    firstPage = false;
    if (restoring) {
      restoring = false;
      return;
    }
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined" || typeof document.body.animate !== "function") return;

    const waiting = new Map<Element, Animation>();
    let observer: IntersectionObserver | null = null;
    let timer = 0;
    let failsafe = 0;

    const show = (el: Element) => {
      waiting.get(el)?.cancel();
      waiting.delete(el);
      observer?.unobserve(el);
    };
    const showAll = () => Array.from(waiting.keys()).forEach(show);

    const onEntries = (entries: IntersectionObserverEntry[]) => {
      window.clearTimeout(failsafe);
      const jumped = performance.now() < jumpedUntil;
      let step = 0;
      for (const entry of entries) {
        const anim = waiting.get(entry.target);
        if (!entry.isIntersecting || !anim) continue;
        // Already high on the screen, or above it: the visitor jumped or
        // flicked here, so there is nothing to wait for.
        if (jumped || entry.boundingClientRect.top < window.innerHeight * 0.5) {
          show(entry.target);
          continue;
        }
        anim.effect?.updateTiming({ delay: Math.min(step++, MAX_STEPS) * STEP });
        anim.play();
        anim.onfinish = () => anim.cancel();
        waiting.delete(entry.target);
        observer?.unobserve(entry.target);
      }
    };

    const start = () => {
      // The huge top margin counts anything scrolled past as reached.
      observer = new IntersectionObserver(onEntries, { rootMargin: "100000px 0px -8% 0px" });
      const height = window.innerHeight;
      const scrolled = window.scrollY;
      // Measure every block before holding any back, so the page is laid out once.
      const below = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter((el) => {
        const box = el.getBoundingClientRect();
        // On screen now, above it, or part of the first screen: leave it alone.
        return box.height > 0 && box.top >= height && box.top + scrolled >= height;
      });
      below.forEach((el) => {
        if (el.matches(NEVER) || el.querySelector(NEVER)) return;
        const anim = el.animate(
          [{ opacity: 0, transform: `translateY(${DISTANCE}px)`, offset: 0 }],
          { duration: DURATION, easing: EASE, fill: "both" }
        );
        anim.pause();
        waiting.set(el, anim);
        observer!.observe(el);
      });
      // The observer reports once right away. If it never does, show everything.
      if (waiting.size) failsafe = window.setTimeout(showAll, 2000);
    };

    // Focus or a press inside a held block shows it at once, and so do find and print.
    const onReach = (e: Event) => {
      waiting.forEach((_, el) => el.contains(e.target as Node) && show(el));
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "F3" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "f")) showAll();
    };
    document.addEventListener("focusin", onReach);
    // A jump from the section list: its destination is shown at once.
    const onRail = (e: Event) =>
      waiting.forEach((_, el) => (e.target as Node).contains(el) && show(el));
    document.addEventListener("rail:jump", onRail);
    document.addEventListener("pointerdown", onReach);
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeprint", showAll);

    // After a reload the browser restores the scroll position late, so wait for it.
    const nav = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const restored = first && (nav?.type === "reload" || nav?.type === "back_forward");
    const later = () => (timer = window.setTimeout(start, 150));
    if (!restored) start();
    else if (document.readyState === "complete") later();
    else window.addEventListener("load", later, { once: true });

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(failsafe);
      window.removeEventListener("load", later);
      document.removeEventListener("focusin", onReach);
      document.removeEventListener("rail:jump", onRail);
      document.removeEventListener("pointerdown", onReach);
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("beforeprint", showAll);
      showAll();
      observer?.disconnect();
    };
  }, [pathname]);

  return null;
}
