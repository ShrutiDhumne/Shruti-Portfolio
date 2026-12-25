"use client";

import { switchTheme, useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const dark = useTheme() === "dark";
  return (
    <button
      type="button"
      className="theme"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); switchTheme({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); }}
    >
      <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden>
        <mask id="moon"><rect width="24" height="24" fill="#fff" /><circle className="theme-bite" cx="24" cy="4" r="7" fill="#000" /></mask>
        <circle className="theme-disc" cx="12" cy="12" r="5" fill="currentColor" mask="url(#moon)" />
        <path className="theme-rays" d="M12 2v2.500M12 19.500V22M2 12h2.500M19.500 12H22M4.900 4.900l1.800 1.800M17.300 17.300l1.800 1.800M4.900 19.100l1.800-1.800M17.300 6.700l1.800-1.800" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      </svg>
    </button>
  );
}
