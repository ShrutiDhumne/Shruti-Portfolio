"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import type { Project } from "@/content/projects";
import { clamp, usePin } from "@/lib/pin";
import { Film } from "./Film";

const css = (vars: Record<string, string | number>) => vars as React.CSSProperties;
const plain = (e: React.MouseEvent) => !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey);
/** Remembers which door you went through, so "All projects" brings you back to it. */
const DOOR = "door";

/**
 * A corridor with one door per project. Scrolling walks along it and lights the door
 * you're at. Opening a door walks you through it, into the project's own page.
 * Every door is also a plain link to that page, so it works without any of this.
 */
export function Doors({ items, children }: { items: Project[]; children: React.ReactNode }) {
  const router = useRouter();
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLUListElement>(null);
  const [on, setOn] = useState(0);
  const [going, setGoing] = useState<number | null>(null);
  const timer = useRef(0);
  const last = items.length - 1;

  const onMove = useCallback((p: number) => {
    /* pause at each door for a moment before moving on to the next */
    const raw = p * last, from = Math.min(last, Math.floor(raw)), t = clamp((raw - from - 0.22) / 0.56);
    const at = from + t * t * (3 - 2 * t);
    track.current!.style.setProperty("--at", at.toFixed(4));
    setOn(Math.round(at));
  }, [last]);
  usePin(section, onMove);

  const walkTo = useCallback((i: number, behavior: ScrollBehavior = "smooth") => {
    const el = section.current!, length = el.offsetHeight - innerHeight;
    if (length < innerHeight * 0.5) return;
    window.scrollTo({ top: el.getBoundingClientRect().top + scrollY + (i / last) * length, behavior });
  }, [last]);

  const enter = (i: number) => {
    if (going !== null) return;
    const to = `/work/${items[i].slug}/`;
    try { sessionStorage.setItem(DOOR, items[i].slug); } catch {}
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { router.push(to); return; }
    setGoing(i);
    router.prefetch(to);
    timer.current = window.setTimeout(() => router.push(to), 620);
  };
  const onDoor = (e: React.MouseEvent, i: number) => {
    if (!plain(e)) return;
    e.preventDefault();
    const pinned = section.current!.offsetHeight > innerHeight * 1.5;
    if (pinned && i !== on) walkTo(i); else enter(i);
  };

  useEffect(() => () => clearTimeout(timer.current), []);

  /* coming back from a project: stand at the door you went in by */
  useEffect(() => {
    let slug: string | null = null;
    try { slug = sessionStorage.getItem(DOOR); sessionStorage.removeItem(DOOR); } catch {}
    const i = items.findIndex((x) => x.slug === slug);
    if (i < 0 || location.hash !== "#work") return;
    const wait = setTimeout(() => walkTo(i, "instant"), 60);
    return () => clearTimeout(wait);
  }, [items, walkTo]);

  const here = items[on];
  return (
    <section id="work" ref={section} className="hall" style={css({ "--n": items.length })}>
      <div className="hall-view" data-going={going !== null || undefined} style={css({ "--c": here.color })}>
        <header className="hall-head wrap">{children}</header>

        <div className="hall-walk">
          <div className="hall-floor" aria-hidden />
          <ul ref={track} className="hall-track">
            {items.map((x, i) => (
              <li key={x.slug} className="spot" data-lit={i === on || undefined} data-open={i === going || undefined} style={css({ "--c": x.color, "--i": i })}>
                <i className="lamp" aria-hidden /><i className="cone" aria-hidden />
                <Link href={`/work/${x.slug}/`} prefetch={false} className="door" onClick={(e) => onDoor(e, i)} onFocus={(e) => { if (going === null && i !== on && e.currentTarget.matches(":focus-visible")) walkTo(i, "instant"); }}>
                  <span className="door-way" aria-hidden />
                  <span className="door-leaf">
                    <span className="door-glass" aria-hidden><Film slug={x.slug} active={i === on && going === null} /></span>
                    <span className="door-name">{x.name}</span>{" "}
                    <span className="door-line">{x.line}</span>
                    <i className="door-knob" aria-hidden />
                  </span>
                  <span className="door-no" aria-hidden>{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="hall-foot wrap">
          <div className="hall-now">
            <h3 key={here.slug}>{here.result}</h3>
            <p key={`${here.slug}-r`}>Instead of {here.replaces[0].toLowerCase() + here.replaces.slice(1)}.</p>
          </div>
          <button type="button" className="btn" onClick={() => enter(on)}>Open this door <ArrowRight size={18} aria-hidden /></button>
          <nav className="hall-rail" aria-label="Doors">
            {items.map((x, i) => <button key={x.slug} type="button" aria-label={x.name} aria-current={i === on || undefined} onClick={() => walkTo(i)}><span /></button>)}
          </nav>
        </div>
      </div>
    </section>
  );
}
