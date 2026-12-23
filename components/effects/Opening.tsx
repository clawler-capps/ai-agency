"use client";

import { useLayoutEffect } from "react";
import { NUMBER_LINES } from "./lines";

// Pairs with an element marked data-open="<id>". The opening sequence itself is
// CSS (app/effects.css). This remembers that it has played, so it runs once per
// page load and not again when the visitor navigates back.
export default function Opening({ id }: { id: string }) {
  useLayoutEffect(() => {
    new Function(NUMBER_LINES)();
    const mounted = performance.now();
    return () => {
      // The short-lived mount React makes in development doesn't count.
      if (performance.now() - mounted < 50) return;
      const root = document.documentElement;
      const seen = new Set(root.dataset.seen?.split(" "));
      root.dataset.seen = Array.from(seen.add(id)).join(" ");
    };
  }, [id]);

  return null;
}
