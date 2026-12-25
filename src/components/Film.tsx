"use client";

import { useEffect, useRef, useState } from "react";
import { usePrefersReducedMotion } from "@/lib/hooks";
import { useTheme } from "@/lib/theme";

/**
 * A silent preview of a film, over its still picture. It downloads nothing until
 * it's about to be seen, and stops as soon as it isn't.
 */
export function Film({ slug, active = true, onProgress }: { slug: string; active?: boolean; onProgress?: (p: number) => void }) {
  const theme = useTheme();
  const reduced = usePrefersReducedMotion();
  const video = useRef<HTMLVideoElement>(null);
  const [seen, setSeen] = useState(false);
  const [showing, setShowing] = useState("");
  const src = `/media/${slug}-${theme}-loop.mp4`;
  const run = seen && active && !reduced;

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { threshold: 0.3 });
    io.observe(video.current!);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    const v = video.current!;
    if (!run) { v.pause(); return; }
    if (v.dataset.src !== src) {
      const at = v.currentTime;
      v.dataset.src = src;
      v.src = src;
      if (at > 0) v.addEventListener("loadedmetadata", () => { v.currentTime = at; }, { once: true });
    }
    v.play().catch(() => {});
  }, [run, src]);

  useEffect(() => {
    if (!run || !onProgress) return;
    let raf = 0;
    const tick = () => { const v = video.current; if (v?.duration) onProgress(v.currentTime / v.duration); raf = requestAnimationFrame(tick); };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [run, onProgress]);

  return (
    <div className="film">
      <Still name={slug} />
      <video ref={video} muted loop playsInline preload="none" tabIndex={-1} aria-hidden data-on={showing === src || undefined} onPlaying={() => setShowing(src)} />
    </div>
  );
}

/** One picture per theme. The hidden one is never downloaded. */
export function Still({ name, alt = "", width = 1920, height = 1200 }: { name: string; alt?: string; width?: number; height?: number }) {
  return (
    <>
      {(["light", "dark"] as const).map((t) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={t} className={`on-${t}`} src={`/media/${name}-${t}.webp`} alt={alt} width={width} height={height} loading="lazy" decoding="async" />
      ))}
    </>
  );
}
