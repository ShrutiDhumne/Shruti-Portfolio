"use client";

import { useEffect, useRef } from "react";

/** Counts up the first time it's seen. The real number is in the HTML from the start. */
export function Count({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current!;
    const [, before, digits, after] = /^(\D*)([\d,]+)(.*)$/.exec(value) ?? [];
    if (!digits || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const end = Number(digits.replaceAll(",", ""));
    let raf = 0;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      io.disconnect();
      let start = 0;
      const tick = (now: number) => {
        start ||= now;
        const p = Math.min(1, (now - start) / 1300);
        el.textContent = p < 1 ? `${before}${Math.round(end * (1 - (1 - p) ** 4)).toLocaleString("en-US")}${after}` : value;
        if (p < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    }, { threshold: 0.6 });
    io.observe(el);
    return () => { io.disconnect(); cancelAnimationFrame(raf); el.textContent = value; };
  }, [value]);
  return <span className="count" style={{ minWidth: `${value.length * 0.5}em` }}><span className="sr">{value}</span><span aria-hidden ref={ref}>{value}</span></span>;
}
