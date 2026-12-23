"use client";

import { useCallback, useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";

// Two route transitions, both opt-in per link:
//   data-curtain="Label"  a covering wipe that names the destination
//   data-grow="key"       the picture or card grows into the destination, using
//                         the View Transitions API (curtain where unsupported)
// Every other link, back and forward, and direct loads behave as before.
const COVER_MS = 280;
const LIFT_MS = 320;
// If a route never arrives, get out of the way.
const STUCK_MS = 4000;
const EASE = "cubic-bezier(.7,0,.3,1)";
// Never put a transition on these, in either direction.
const EXCLUDED = ["/questionnaire"];

type Phase = "idle" | "cover" | "covered" | "lift";
type Transition = {
  finished: Promise<void>;
  ready: Promise<void>;
  skipTransition: () => void;
};
type WithTransitions = Document & {
  startViewTransition?: (update: () => Promise<void>) => Transition;
};

export default function PageTransitions() {
  const router = useRouter();
  const pathname = usePathname();
  const curtain = useRef<HTMLDivElement>(null);
  const label = useRef<HTMLSpanElement>(null);
  const phase = useRef<Phase>("idle");
  const pending = useRef("");
  const anim = useRef<Animation | null>(null);
  const timer = useRef(0);
  const grow = useRef<{ path: string; arrived: () => void; view: Transition | null } | null>(null);

  const reset = useCallback(() => {
    window.clearTimeout(timer.current);
    if (anim.current) {
      anim.current.onfinish = null;
      anim.current.cancel();
      anim.current = null;
    }
    phase.current = "idle";
    delete document.documentElement.dataset.curtain;
    if (curtain.current) curtain.current.style.visibility = "hidden";
  }, []);

  const lift = useCallback(() => {
    const el = curtain.current;
    if (!el || phase.current !== "covered") return;
    window.clearTimeout(timer.current);
    phase.current = "lift";
    delete document.documentElement.dataset.curtain;
    const next = el.animate(
      [{ transform: "translateY(0)" }, { transform: "translateY(-115%)" }],
      { duration: LIFT_MS, easing: EASE, fill: "forwards" }
    );
    anim.current?.cancel();
    anim.current = next;
    next.onfinish = reset;
  }, [reset]);

  const cover = useCallback(
    (href: string, name: string) => {
      const el = curtain.current;
      if (!el) return router.push(href);
      pending.current = href;
      if (label.current) label.current.textContent = name;
      // A second click mid-transition only changes the destination.
      if (phase.current === "cover") return;
      if (phase.current === "covered") return router.push(href);
      reset();
      phase.current = "cover";
      document.documentElement.dataset.curtain = "cover";
      el.style.visibility = "visible";
      const next = el.animate(
        [{ transform: "translateY(115%)" }, { transform: "translateY(0)" }],
        { duration: COVER_MS, easing: EASE, fill: "forwards" }
      );
      anim.current = next;
      next.onfinish = () => {
        phase.current = "covered";
        router.push(pending.current);
        timer.current = window.setTimeout(lift, STUCK_MS);
      };
    },
    [router, reset, lift]
  );

  const expand = useCallback(
    (link: HTMLAnchorElement, url: URL) => {
      const doc = document as WithTransitions;
      const root = document.documentElement;
      const key = link.dataset.grow!;
      const scope = link.closest<HTMLElement>("[data-grow-scope]") ?? link;
      // A visible picture travels to its match on the next page. A card with no
      // picture opens out until the next page fills the screen.
      const picture = Array.from(scope.querySelectorAll("img")).find((i) => i.offsetParent);
      const from = scope.getBoundingClientRect();
      let target: HTMLElement | null = null;
      picture?.style.setProperty("view-transition-name", "grow");
      if (!picture) root.dataset.grow = "card";

      const job = { path: url.pathname, arrived: () => {}, view: null as Transition | null };
      grow.current = job;
      const view = doc.startViewTransition!(
        () =>
          new Promise<void>((resolve) => {
            const give = window.setTimeout(resolve, 1500);
            job.arrived = () => {
              window.clearTimeout(give);
              if (picture) {
                picture.style.removeProperty("view-transition-name");
                target = document.querySelector<HTMLElement>(`[data-grow-target="${key}"]`);
                target?.style.setProperty("view-transition-name", "grow");
              }
              resolve();
            };
            router.push(url.pathname + url.search + url.hash);
          })
      );
      job.view = view;
      const done = () => {
        picture?.style.removeProperty("view-transition-name");
        target?.style.removeProperty("view-transition-name");
        delete root.dataset.grow;
        if (grow.current === job) grow.current = null;
      };
      view.finished.then(done, done);
      view.ready.then(
        () => {
          if (picture) return;
          const inset = [
            from.top,
            window.innerWidth - from.right,
            window.innerHeight - from.bottom,
            from.left,
          ].map((v) => `${Math.max(0, Math.round(v))}px`);
          root.animate(
            { clipPath: [`inset(${inset.join(" ")} round 16px)`, "inset(0px round 0px)"] },
            { duration: 550, easing: "cubic-bezier(.16,1,.3,1)", pseudoElement: "::view-transition-new(root)" }
          );
        },
        // Skipping (back button mid-transition) rejects this. That is expected.
        () => {}
      );
    },
    [router]
  );

  useEffect(() => {
    // Capture phase on window runs before next/link, which then stands down
    // because the event is default-prevented. The link's own onClick (tracking,
    // closing the mobile menu) still runs.
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const link = (e.target as Element).closest?.<HTMLAnchorElement>("a[href]");
      if (!link || (link.target && link.target !== "_self") || link.hasAttribute("download")) return;
      const curtainName = link.dataset.curtain;
      if (curtainName === undefined && !link.dataset.grow) return;
      const url = new URL(link.href);
      if (url.origin !== location.origin) return;
      // Same page: an anchor jump. Drop any transition still on its way elsewhere.
      if (url.pathname === location.pathname) return reset();
      if (EXCLUDED.includes(url.pathname) || EXCLUDED.includes(location.pathname)) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      if (typeof document.body.animate !== "function") return;

      e.preventDefault();
      if (link.dataset.grow && (document as WithTransitions).startViewTransition) {
        reset();
        expand(link, url);
      } else {
        cover(url.pathname + url.search + url.hash, curtainName ?? "");
      }
    };
    // Back and forward take over at once.
    const onPop = () => {
      reset();
      grow.current?.view?.skipTransition();
      grow.current = null;
    };
    window.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onPop);
    };
  }, [cover, expand, reset]);

  useEffect(() => {
    const job = grow.current;
    // setTimeout, not requestAnimationFrame: rendering is paused while a view
    // transition waits for the new page.
    if (job && job.path === pathname) window.setTimeout(() => job.arrived(), 60);
    if (phase.current === "covered") window.setTimeout(lift, 40);
    // Something else navigated while the curtain was still rising.
    else if (phase.current === "cover") reset();
  }, [pathname, lift, reset]);

  return (
    <div ref={curtain} className="curtain print:hidden" aria-hidden="true">
      <span ref={label} />
    </div>
  );
}
