"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * One observer for the whole site. Anything with `data-in` gets the class `in`
 * the first time it's on screen, and the CSS decides what that looks like.
 * Without JavaScript nothing is ever hidden, so nothing depends on this.
 * It also tells `.lit` cards where the pointer is.
 */
export function Motion() {
  const path = usePathname();
  useEffect(() => {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting || e.boundingClientRect.bottom < 0) { e.target.classList.add("in"); io.unobserve(e.target); }
    }, { rootMargin: "0px 0px -5% 0px", threshold: 0.08 });
    document.querySelectorAll("[data-in]:not(.in)").forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [path]);

  useEffect(() => {
    const follow = (e: PointerEvent) => {
      const card = (e.target as Element).closest?.<HTMLElement>(".lit");
      if (!card) return;
      const r = card.getBoundingClientRect();
      card.style.setProperty("--mx", `${e.clientX - r.left}px`);
      card.style.setProperty("--my", `${e.clientY - r.top}px`);
    };
    document.addEventListener("pointermove", follow, { passive: true });
    return () => document.removeEventListener("pointermove", follow);
  }, []);
  return null;
}
