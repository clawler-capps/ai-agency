"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { onTouchScreen } from "./defer";

// The touch version of "everything else steps back": in a stacked group of
// tiles, the one crossing the middle of the screen comes forward (data-reading,
// styled in effects.css). Nothing is dimmed. Groups showing two or more columns
// are left alone, because a whole row would cross the middle together.
const GROUPS = '[data-steps-back="tiles"]';

export default function ReadingTile() {
  const pathname = usePathname();

  useEffect(() => onTouchScreen(() => {
    let current: Element | null = null;
    const mark = (tile: Element | null) => {
      if (tile === current) return;
      current?.removeAttribute("data-reading");
      tile?.setAttribute("data-reading", "");
      current = tile;
    };
    const stacked = (group: Element) => getComputedStyle(group).gridTemplateColumns.split(" ").length === 1;

    // Watches a line across the middle of the screen. A tile keeps its place
    // through the gap after it, until the next tile or the end of the group.
    const observer = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (target.matches(GROUPS)) {
            if (!isIntersecting && current?.parentElement === target) mark(null);
          } else if (isIntersecting && stacked(target.parentElement!)) mark(target);
        }
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    document.querySelectorAll(`${GROUPS}, ${GROUPS} > *`).forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      mark(null);
    };
  }), [pathname]);

  return null;
}
