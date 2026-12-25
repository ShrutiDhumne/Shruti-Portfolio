"use client";

import { useEffect, useRef } from "react";
import me from "@/content/me.json";
import { useTheme } from "@/lib/theme";

const ROW = 6; // space between lines, in pixels
const STEP = 4; // space between points along a line
type Rgb = [number, number, number];
const VIOLET: Rgb = [146, 116, 255], CORAL: Rgb = [255, 92, 62], INK: Rgb = [22, 21, 28];
const clamp = (x: number) => Math.max(0, Math.min(1, x));
const mix = (a: Rgb, b: Rgb, p: number) => a.map((v, i) => Math.round(v + (b[i] - v) * p)).join(",");

type Relief = { w: number; h: number; px: Uint8ClampedArray };
let loading: Promise<Relief> | undefined;
/** The small picture the lines follow: red is height, green is brightness, alpha is the outline. */
const loadRelief = () => (loading ??= (async () => {
  const img = new Image();
  img.src = "/me/relief.webp";
  await img.decode();
  const c = document.createElement("canvas");
  c.width = img.naturalWidth; c.height = img.naturalHeight;
  const g = c.getContext("2d", { willReadFrequently: true })!;
  g.drawImage(img, 0, 0);
  return { w: c.width, h: c.height, px: g.getImageData(0, 0, c.width, c.height).data };
})());

/* where scripts/portrait.mjs puts the face, whatever the picture */
const FACE = { x: 0.5, y: 0.318 };

/**
 * A portrait drawn in lines. The picture shows through a circle that rests on the
 * face and follows the pointer, and everywhere once the lights are on. The lights follow --lights on the nearest
 * [data-stage], and a click flips them.
 *
 * It only draws while something is changing, so a page left open costs nothing.
 */
export function Portrait({ alt, label = false }: { alt: string; label?: boolean }) {
  const box = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const theme = useTheme();

  useEffect(() => {
    const el = box.current!, cv = canvas.current!, ctx = cv.getContext("2d")!;
    const stage = el.closest<HTMLElement>("[data-stage]");
    const area = stage ?? el.closest("section") ?? el;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const dark = theme === "dark";
    let relief: Relief | null = null, seen = false, raf = 0, gone = false;
    let W = 0, H = 0, cols = 0, rows = 0;
    let z = new Float32Array(), a = new Float32Array(), ink: CanvasGradient[] = [];
    const body = document.createElement("canvas");
    let intro = still || el.dataset.drawn ? 1 : 0, wave = -1, last = 0, flipped = false, timer = 0;
    const now = { ...FACE, r: 0, tx: 0, ty: 0, light: 0 };
    const want = { ...FACE, r: 0, tx: 0, ty: 0 };
    const size = () => Math.min(150, el.clientWidth * 0.24);
    /* at rest it's wide enough to clear the hair */
    const wide = () => el.clientWidth * 0.315;
    const rest = () => { want.x = FACE.x; want.y = FACE.y; want.r = intro > 0.7 ? wide() : 0; delete el.dataset.near; };

    const lightWanted = () => { const s = Number(stage?.style.getPropertyValue("--lights") || 0); return flipped ? 1 - s : s; };

    /* work out every point once per size and theme, so drawing is only moving a pen */
    function measure() {
      if (!relief) return;
      const { w, h, px } = relief;
      W = el.clientWidth; H = el.clientHeight;
      if (!W || !H) return;
      const dpr = Math.min(2, devicePixelRatio || 1);
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cols = Math.ceil(W / STEP); rows = Math.ceil(H / ROW);
      z = new Float32Array(cols * rows); a = new Float32Array(cols * rows);
      const lum = new Float32Array(cols * rows);
      const at = (u: number, v: number, ch: number) => {
        const x = Math.min(w - 1.001, Math.max(0, u * w - 0.5)), y = Math.min(h - 1.001, Math.max(0, v * h - 0.5));
        const i = x | 0, j = y | 0, fx = x - i, fy = y - j, p = (j * w + i) * 4 + ch;
        return ((px[p] * (1 - fx) + px[p + 4] * fx) * (1 - fy) + (px[p + w * 4] * (1 - fx) + px[p + w * 4 + 4] * fx) * fy) / 255;
      };
      /* a plain body behind the lines, so whatever is behind the figure doesn't show through the face */
      body.width = w; body.height = h;
      const bc = body.getContext("2d")!, shape = new ImageData(w, h), tint = dark ? 9 : 241;
      for (let i = 0; i < w * h; i++) { const o = i * 4; shape.data[o] = shape.data[o + 1] = tint; shape.data[o + 2] = tint + 3; shape.data[o + 3] = px[o + 3] * (dark ? 0.84 : 0.8); }
      bc.putImageData(shape, 0, 0);
      const tones: number[] = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        const i = r * cols + c, u = (c * STEP) / W, v = (r * ROW) / H;
        a[i] = at(u, v, 3);
        if (a[i] > 0.35) { z[i] = at(u, v, 0); lum[i] = at(u, v, 1); tones.push(lum[i]); }
      }
      tones.sort((x, y) => x - y);
      const lo = tones[Math.floor(tones.length * 0.04)] ?? 0, hi = tones[Math.floor(tones.length * 0.96)] ?? 1;
      /* one gradient per line carries the light and shade across the face */
      ink = Array.from({ length: rows }, (_, r) => {
        const g = ctx.createLinearGradient(0, 0, W, 0);
        let first = -1, end = 0;
        for (let c = 0; c < cols; c++) if (a[r * cols + c] > 0.35) { if (first < 0) first = c; end = c; }
        if (first < 0) return g;
        const stops = 26;
        for (let s = 0; s <= stops; s++) {
          const c = Math.round(first + ((end - first) * s) / stops), q = s / stops;
          const l = clamp((lum[r * cols + c] - lo) / (hi - lo || 1));
          const edge = Math.abs(q - 0.5) * 2;
          const colour = dark ? mix(VIOLET, CORAL, clamp((q - 0.08) / 0.4)) : mix(INK, CORAL, clamp((q - 0.8) / 0.2) * 0.9);
          const strength = dark ? 0.16 + 0.84 * l ** 1.15 : 0.2 + 0.8 * (1 - l) ** 1.1;
          g.addColorStop(clamp((c * STEP) / W), `rgba(${colour},${Math.min(1, strength + edge ** 8 * 0.5).toFixed(3)})`);
        }
        return g;
      });
    }

    function draw() {
      ctx.clearRect(0, 0, W, H);
      ctx.lineWidth = dark ? 1.25 : 1.3;
      ctx.lineJoin = "round";
      ctx.globalAlpha = clamp(intro * 1.6 - 0.2);
      ctx.drawImage(body, 0, 0, W, H);
      ctx.globalAlpha = 1;
      const tall = H * 0.07;
      for (let r = 0; r < rows; r++) {
        const grow = clamp(intro * 2.1 - (r / rows) * 1.1);
        if (grow <= 0) continue;
        const e = 1 - (1 - grow) ** 3;
        const bump = wave < 0 ? 0 : Math.exp(-(((r / rows - wave) * 9) ** 2)) * 11;
        const reach = Math.ceil(cols * e);
        ctx.strokeStyle = ink[r];
        ctx.beginPath();
        let pen = false;
        for (let c = 0; c < reach; c++) {
          const i = r * cols + c;
          if (a[i] <= 0.35) { pen = false; continue; }
          const d = z[i] - 0.5;
          const x = c * STEP + d * now.tx * 26, y = r * ROW - d * tall * e - bump * z[i] + d * now.ty * 14;
          if (pen) ctx.lineTo(x, y); else { ctx.moveTo(x, y); pen = true; }
        }
        ctx.stroke();
      }
    }

    function tick(t: number) {
      raf = 0;
      if (!seen || gone || !ink.length) return;
      const dt = Math.min(0.05, last ? (t - last) / 1000 : 0.016); last = t;
      const k = still ? 1 : 1 - Math.exp(-dt * 9);
      const light = lightWanted();
      let busy = false;
      const ease = (from: number, to: number, near: number) => { const v = from + (to - from) * k; if (Math.abs(to - v) > near) { busy = true; return v; } return to; };
      now.x = ease(now.x, want.x, 0.001); now.y = ease(now.y, want.y, 0.001);
      now.r = ease(now.r, want.r, 0.4); now.tx = ease(now.tx, want.tx, 0.004); now.ty = ease(now.ty, want.ty, 0.004);
      now.light = ease(now.light, light, 0.002);
      if (intro < 1) { intro = Math.min(1, intro + dt / 1.7); busy = true; if (intro > 0.7 && !want.r) want.r = wide(); if (intro === 1) el.dataset.drawn = "1"; }
      if (wave >= 0) { wave += dt * 0.75; if (wave > 1.3) wave = -1; busy = true; }
      el.style.setProperty("--mx", `${(now.x * W).toFixed(1)}px`);
      el.style.setProperty("--my", `${(now.y * H).toFixed(1)}px`);
      el.style.setProperty("--r", `${now.r.toFixed(1)}px`);
      el.style.setProperty("--spread", `${(now.light * Math.hypot(W, H) * 1.05).toFixed(1)}px`);
      el.style.setProperty("--on", now.light.toFixed(3));
      if (now.light < 1) draw();
      if (busy) raf = requestAnimationFrame(tick); else last = 0;
    }
    const wake = () => { if (!raf && seen) raf = requestAnimationFrame(tick); };

    const move = (e: PointerEvent) => {
      const b = el.getBoundingClientRect();
      const x = (e.clientX - b.left) / b.width, y = (e.clientY - b.top) / b.height;
      const on = x > 0 && x < 1 && y > 0 && y < 1 && e.pointerType !== "touch";
      if (on) { want.x = x; want.y = y; want.r = size(); el.dataset.near = "1"; } else rest();
      want.tx = Math.max(-1, Math.min(1, x * 2 - 1)); want.ty = Math.max(-1, Math.min(1, y * 2 - 1));
      wake();
    };
    const leave = () => { rest(); want.tx = 0; want.ty = 0; wake(); };
    const flip = () => { flipped = !flipped; el.dataset.flipped = flipped ? "1" : ""; wake(); };

    area.addEventListener("pointermove", move as EventListener, { passive: true });
    area.addEventListener("pointerleave", leave);
    el.addEventListener("click", flip);
    addEventListener("scroll", wake, { passive: true });
    const io = new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen) wake(); });
    const ro = new ResizeObserver(() => { measure(); if (want.r || intro === 1) want.r = el.dataset.near ? size() : wide(); wake(); });
    /* now and then a ripple runs down the lines, so the figure feels alive */
    if (!still) timer = window.setInterval(() => { if (seen && !document.hidden && now.light < 0.5 && intro === 1) { wave = 0; wake(); } }, 6500);
    loadRelief().then((r) => { if (gone) return; relief = r; measure(); io.observe(el); ro.observe(el); });

    return () => {
      gone = true; cancelAnimationFrame(raf); clearInterval(timer); io.disconnect(); ro.disconnect();
      area.removeEventListener("pointermove", move as EventListener); area.removeEventListener("pointerleave", leave);
      el.removeEventListener("click", flip); removeEventListener("scroll", wake);
    };
  }, [theme]);

  return (
    <div ref={box} className="me" style={{ aspectRatio: `${me.width} / ${me.height}` }}>
      <canvas ref={canvas} className="me-lines" aria-hidden />
      <div className="me-photo">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/me/photo.webp" alt={alt} width={me.width} height={me.height} fetchPriority="high" />
        <i className="me-tint" aria-hidden />
      </div>
      <span className="me-ring" aria-hidden>{label && <b />}</span>
    </div>
  );
}
