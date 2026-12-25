"use client";

import { useCallback, useRef } from "react";
import { smooth, usePin } from "@/lib/pin";
import { profile } from "@/content/resume";
import { Portrait } from "./Portrait";

/**
 * The opening. The portrait stays put while you scroll: first the lights come on,
 * then it steps aside and the second text takes over from the first.
 */
export function Stage({ name, first, second }: { name: string; first: React.ReactNode; second: React.ReactNode }) {
  const section = useRef<HTMLElement>(null);
  const one = useRef<HTMLDivElement>(null);
  const two = useRef<HTMLDivElement>(null);

  const onMove = useCallback((p: number, el: HTMLElement) => {
    const swap = smooth((p - 0.46) / 0.3);
    el.style.setProperty("--lights", smooth(p / 0.36).toFixed(4));
    el.style.setProperty("--swap", swap.toFixed(4));
    const held = el.offsetHeight > innerHeight * 1.5;
    /* the text you can't see shouldn't be reachable with the keyboard either */
    one.current!.inert = held && swap > 0.6;
    two.current!.inert = held && swap < 0.4;
  }, []);
  usePin(section, onMove);

  return (
    <section ref={section} className="stage" data-stage>
      <div className="stage-view">
        <div className="stage-glow" aria-hidden />
        <div className="stage-name" aria-hidden>{[...name].map((c, i) => <span key={i} style={{ "--i": i } as React.CSSProperties}>{c}</span>)}</div>
        <div className="stage-me"><Portrait alt={`Illustrated portrait of ${profile.name}`} label /></div>
        <div ref={one} className="stage-one wrap">{first}</div>
        <div ref={two} className="stage-two wrap">{second}</div>
        <p className="stage-hint" aria-hidden><i />Keep scrolling. The lights come on.</p>
      </div>
    </section>
  );
}
