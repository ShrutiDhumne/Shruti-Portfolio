"use client";

import { useSyncExternalStore } from "react";
import { flushSync } from "react-dom";

export type Theme = "light" | "dark";

const listeners = new Set<() => void>();

const read = (): Theme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

function apply(theme: Theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", theme === "dark" ? "#08080b" : "#f1f1f4");
  listeners.forEach((f) => f());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => { listeners.delete(onChange); };
}

/** Every page is made dark, so that is what the server says too. */
export const useTheme = () => useSyncExternalStore(subscribe, read, () => "dark" as Theme);

/** Switch sides, until the page is loaded again: every visit starts dark. The new colours open out in a circle from the point given. */
export function switchTheme(from: { x: number; y: number }) {
  const next: Theme = read() === "dark" ? "light" : "dark";

  const root = document.documentElement;
  if (!document.startViewTransition || window.matchMedia("(prefers-reduced-motion: reduce)").matches) { apply(next); return; }

  root.style.setProperty("--x", `${from.x}px`);
  root.style.setProperty("--y", `${from.y}px`);
  root.style.setProperty("--r", `${Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y))}px`);
  root.classList.add("theming");
  document.startViewTransition(() => flushSync(() => apply(next))).finished.finally(() => root.classList.remove("theming"));
}
