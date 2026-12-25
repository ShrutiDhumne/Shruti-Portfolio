"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays } from "lucide-react";
import { profile } from "@/content/resume";
import { ThemeToggle } from "./ThemeToggle";

const LINKS = [["work", "Work", "/#work"], ["experience", "Experience", "/experience/"], ["contact", "Contact", "/#contact"]] as const;

export function Nav() {
  const path = usePathname();
  const [here, setHere] = useState("");
  const [stuck, setStuck] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setStuck(!e.isIntersecting));
    io.observe(top.current!);
    return () => io.disconnect();
  }, []);

  /* which section is under the middle of the screen */
  useEffect(() => {
    const parts = LINKS.map(([id]) => document.getElementById(id)).filter((x) => x !== null);
    const live = new Set<string>();
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) { if (e.isIntersecting) live.add(e.target.id); else live.delete(e.target.id); }
      setHere(LINKS.map(([id]) => id).filter((id) => live.has(id)).at(-1) ?? "");
    }, { rootMargin: "-45% 0px -50% 0px" });
    parts.forEach((p) => io.observe(p));
    return () => io.disconnect();
  }, [path]);

  const current = path.startsWith("/work/") ? "work" : path.startsWith("/experience") ? "experience" : path === "/" ? here : "";
  return (
    <>
      <div ref={top} className="nav-top" aria-hidden />
      <header className="nav" data-stuck={stuck || undefined}>
        <div className="wrap">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <Link href="/" className="nav-name"><img src="/me/face.webp" alt="" width={36} height={36} /><span>{profile.name}</span></Link>
          <nav aria-label="Main">
            {LINKS.map(([id, label, href]) => <Link key={id} href={href} aria-current={current === id ? "true" : undefined}>{label}</Link>)}
          </nav>
          <ThemeToggle />
          <Link href="/call/" className="btn nav-cta" aria-current={path.startsWith("/call") ? "page" : undefined}><CalendarDays size={18} aria-hidden /><span>Schedule a call</span></Link>
        </div>
        <i className="nav-progress" aria-hidden />
      </header>
    </>
  );
}
