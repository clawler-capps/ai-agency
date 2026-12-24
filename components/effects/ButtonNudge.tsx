"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onTouchScreen } from "./defer";

// The touch version of the magnetic buttons: a primary call to action hops and
// flashes a brighter orange when it is scrolled into reading position. Once per
// button per page view, never on a loop, and never inside a form.
const TARGETS = "main a.btn-primary, main [data-magnetic]";
const ACCENT = "rgb(232, 93, 38)";
const FLASH = "#ffa274";
const DELAY = 350; // lets the block finish rising first

export default function ButtonNudge() {
  const pathname = usePathname();

  useEffect(() => onTouchScreen(() => {
    if (typeof document.body.animate !== "function") return () => {};
    const running = new Set<Animation>();
    let first = true;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (!isIntersecting) continue;
          observer.unobserve(target);
          if (first) continue; // on the first screen the opening does this job
          const timing = { delay: DELAY, duration: 900, easing: "ease-in-out" };
          running.add(
            target.animate(
              [
                { translate: "0 0", scale: 1, offset: 0 },
                { translate: "0 -8px", scale: 1.04, offset: 0.25 },
                { translate: "0 2px", scale: 0.99, offset: 0.5 },
                { translate: "0 -3px", scale: 1.01, offset: 0.72 },
                { translate: "0 0", scale: 1, offset: 1 },
              ],
              timing
            )
          );
          if (getComputedStyle(target).backgroundColor === ACCENT)
            running.add(
              target.animate(
                [{ backgroundColor: ACCENT }, { backgroundColor: FLASH, offset: 0.3 }, { backgroundColor: ACCENT }],
                timing
              )
            );
        }
        first = false;
      },
      { rootMargin: "0px 0px -20% 0px", threshold: 1 }
    );
    document.querySelectorAll(TARGETS).forEach((b) => !b.closest("form") && observer.observe(b));

    return () => {
      observer.disconnect();
      running.forEach((a) => a.cancel());
    };
  }), [pathname]);

  return null;
}
