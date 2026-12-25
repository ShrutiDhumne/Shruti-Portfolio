import { useEffect, type RefObject } from "react";

export const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const smooth = (x: number) => { const t = clamp(x); return t * t * (3 - 2 * t); };

/** How far through a tall section the page has scrolled while its contents are held still, 0 to 1. */
export function usePin(ref: RefObject<HTMLElement | null>, onMove: (p: number, el: HTMLElement) => void) {
  useEffect(() => {
    const el = ref.current!;
    const update = () => {
      if (!el.isConnected) return; // the page was just left; a last scroll can still arrive
      const b = el.getBoundingClientRect(), room = b.height - innerHeight;
      if (b.bottom < -200 || b.top > innerHeight + 200) return;
      onMove(room > 0 ? clamp(-b.top / room) : 0, el);
    };
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => { removeEventListener("scroll", update); removeEventListener("resize", update); };
  }, [ref, onMove]);
}
