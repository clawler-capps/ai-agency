// Start-up helpers: effects that only answer input or scrolling have no work to
// do while the page is loading, so they wait.

// Runs once the browser is idle, or after `timeout` ms. Returns a cancel.
export function whenIdle(run: () => void, timeout = 2000): () => void {
  if (typeof window.requestIdleCallback === "function") {
    const id = window.requestIdleCallback(() => run(), { timeout });
    return () => window.cancelIdleCallback(id);
  }
  const id = window.setTimeout(run, 200);
  return () => window.clearTimeout(id);
}

// Runs `start` on the first mouse movement, handing it that event so nothing is
// missed. Touch-only visitors never pay for it. Returns a cleanup that covers
// both the wait and whatever `start` set up.
export function onFirstMouse(start: (first: PointerEvent) => () => void): () => void {
  let stop: (() => void) | null = null;
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    window.removeEventListener("pointermove", onMove);
    stop = start(e);
  };
  window.addEventListener("pointermove", onMove, { passive: true });
  return () => {
    window.removeEventListener("pointermove", onMove);
    stop?.();
  };
}

// Runs `start` once the page is idle, on devices whose main input is a finger
// and only when motion is welcome. The counterpart of onFirstMouse: a device
// gets the mouse effects or the touch ones.
export function onTouchScreen(start: () => () => void): () => void {
  let stop: (() => void) | null = null;
  const cancel = whenIdle(() => {
    if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (typeof IntersectionObserver === "undefined") return;
    stop = start();
  });
  return () => {
    cancel();
    stop?.();
  };
}
