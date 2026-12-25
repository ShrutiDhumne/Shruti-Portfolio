"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { usePrefersReducedMotion } from "@/lib/hooks";

/**
 * Smooth wheel scrolling. It's off for reduced motion and on touch screens, which
 * already do this better, and it hands in-page links over so they land correctly.
 */
export function SmoothScroll() {
  const reduced = usePrefersReducedMotion();

  useEffect(() => {
    if (reduced) return;
    if (window.matchMedia("(pointer: coarse)").matches) return;

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      wheelMultiplier: 1,
      touchMultiplier: 1.6,
      allowNestedScroll: true, // lists and text boxes with their own scroll keep the wheel
    });

    let raf = 0;
    const frame = (time: number) => {
      lenis.raf(time);
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    // Keep in-page navigation working, and honour each section's scroll-margin.
    // It listens on the way down, before Next's own links do, or both would scroll the page.
    const onClick = (e: MouseEvent) => {
      if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as HTMLElement)?.closest?.('a[href^="#"], a[href^="/#"]');
      if (!a) return;
      const href = a.getAttribute("href")!;
      // "/#work" only scrolls when we're already on the front page.
      if (href.startsWith("/") && location.pathname !== "/") return;
      const id = href.slice(href.indexOf("#") + 1);
      if (!id) return;
      const target = document.getElementById(id);
      if (!target) return;
      e.preventDefault();
      history.pushState(null, "", `#${id}`);
      // Worked out from where the page really is: Lenis can be a frame behind.
      const gap = parseFloat(getComputedStyle(target).scrollMarginTop) + parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop);
      lenis.scrollTo(target.getBoundingClientRect().top + scrollY - (gap || 0));
    };

    document.addEventListener("click", onClick, true);

    return () => {
      document.removeEventListener("click", onClick, true);
      cancelAnimationFrame(raf);
      lenis.destroy();
    };
  }, [reduced]);

  return null;
}
