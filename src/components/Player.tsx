"use client";

import { useEffect, useRef, useState } from "react";
import { useTheme } from "@/lib/theme";
import clips from "@/content/clips.json";

type Slug = keyof typeof clips;
export const filmTime = (slug: string) => { const s = Math.round(clips[slug as Slug].duration); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`; };

/** The film with sound. Changing theme swaps the file and carries on from the same second. */
export function FilmPlayer({ slug, name }: { slug: string; name: string }) {
  const theme = useTheme();
  const video = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const src = `/media/${slug}-${theme}.mp4`;
  const [first] = useState(src);
  const loaded = useRef(src);

  useEffect(() => {
    const v = video.current!;
    if (loaded.current === src) return;
    loaded.current = src;
    const at = v.currentTime, going = !v.paused;
    v.src = src;
    if (at === 0) return;
    /* nothing loads by itself here (preload is none), so ask for it, then go back to the same second */
    v.preload = "auto";
    v.addEventListener("loadedmetadata", () => { v.currentTime = at; if (going) v.play().catch(() => {}); }, { once: true });
    v.load();
  }, [src]);

  return (
    <div className="player" data-started={started || undefined}>
      {/* React only sets the first file; the effect above swaps it, so the place in the film isn't lost. */}
      <video ref={video} src={first} poster={`/media/${slug}-${theme}.webp`} controls playsInline preload="none" aria-label={`${name}, a film with sound`} onPlay={() => setStarted(true)}>
        <track kind="captions" src={`/media/${slug}.vtt`} srcLang="en" label="English" />
      </video>
      {!started && (
        <button type="button" className="player-start" onClick={() => video.current!.play()}>
          <span className="player-disc"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
          <span>Play with sound, {filmTime(slug)}</span>
        </button>
      )}
    </div>
  );
}
