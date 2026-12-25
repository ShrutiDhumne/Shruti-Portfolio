/**
 * Drawing the night: stars on a great dome that turns about a point below the horizon, and the constellations on it.
 * Used by the front page and by the films. Nothing here moves by itself: it draws what it is told, when it is told.
 */
import { figures } from './stars.js';

const TAU = Math.PI * 2, RAD = Math.PI / 180;
/** The same stars every time. */
export function random(seed) { let s = seed; return () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; }; }

/** Stars spread evenly over a dome of radius R. avoid: angles (in degrees) that have to stay clear at distance d, within `room`. */
export function makeStars({ seed = 7, count = 900, R = 1600, avoid = [], d = 0, room = 0 }) {
  const r = random(seed), out = [], clear = avoid.map((a) => [Math.sin(a * RAD) * d, -Math.cos(a * RAD) * d]);
  while (out.length < count) {
    const a = r() * TAU, q = Math.sqrt(r()) * R, x = Math.sin(a) * q, y = -Math.cos(a) * q, big = r();
    if (clear.some(([cx, cy]) => Math.hypot(x - cx, y - cy) < room)) { count--; continue; }
    out.push({ a, q, s: big > 0.965 ? 1.9 : big > 0.86 ? 1.4 : 0.6 + r() * 0.5, o: big > 0.86 ? 0.75 + r() * 0.25 : 0.35 + r() * 0.5, mint: r() > 0.6 });
  }
  return out;
}

/** angle in degrees; cx, cy is the point the sky turns about. calm: places with words, [left, top, right, bottom, how much], where stars fade out. */
export function drawStars(c, stars, { cx, cy, angle, w, h, colors, alpha = 1, calm = [] }) {
  if (alpha <= 0.01) return;
  const t = angle * RAD;
  for (const s of stars) {
    const x = cx + Math.sin(s.a - t) * s.q, y = cy - Math.cos(s.a - t) * s.q;
    if (x < -4 || y < -4 || x > w + 4 || y > h + 4) continue;
    let o = s.o * alpha; for (const [l, t2, r, b, much] of calm) { const away = Math.max(l - x, x - r, t2 - y, y - b); if (away < 40) o *= 1 - much * (away <= 0 ? 1 : 1 - away / 40); }
    if (o < 0.02) continue;
    c.globalAlpha = o; c.fillStyle = s.mint ? colors.mint : colors.star;
    c.beginPath(); c.arc(x, y, s.s, 0, TAU); c.fill();
  }
  c.globalAlpha = 1;
}

const paths = {}, path = (d) => (paths[d] ??= new Path2D(d));
/** One constellation, drawn `size` pixels wide with its middle at x, y. joined: 0 (loose stars) to 1 (finished). */
export function drawFigure(c, slug, { x, y, size, turn = 0, joined = 1, alpha = 1, colors, line = 1.5 }) {
  if (alpha <= 0.01) return;
  const f = figures[slug], k = size / 400, len = f.lines.map(([a, b]) => Math.hypot(f.stars[a][0] - f.stars[b][0], f.stars[a][1] - f.stars[b][1])), all = len.reduce((p, q) => p + q, 0);
  c.save(); c.translate(x, y); c.rotate((turn + f.tilt) * RAD); c.scale(k, k);
  c.globalAlpha = alpha * colors.shapeAlpha * Math.min(1, joined * 1.2);
  if (f.road) { c.strokeStyle = colors.shape; c.lineWidth = f.roadWidth; c.lineCap = 'round'; c.stroke(path(f.road)); }
  c.fillStyle = colors.shape; c.fill(path(f.shape));
  c.globalAlpha = alpha * colors.lineAlpha; c.strokeStyle = colors.line; c.lineWidth = line / k; c.lineCap = 'round';
  let left = all * joined; c.beginPath();
  for (const [i, [a, b]] of f.lines.entries()) { if (left <= 0) break; const p = f.stars[a], q = f.stars[b], u = Math.min(1, left / len[i]); c.moveTo(p[0], p[1]); c.lineTo(p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u); left -= len[i]; }
  c.stroke(); c.globalAlpha = alpha; c.fillStyle = colors.star;
  for (const [sx, sy, r] of f.stars) { c.beginPath(); c.arc(sx, sy, r * colors.starSize, 0, TAU); c.fill(); }
  c.restore(); c.globalAlpha = 1;
}

/** The circles of a printed star map, marked in degrees, for daylight. */
export function drawMap(c, { cx, cy, R, angle, alpha, color }) {
  if (alpha <= 0.01) return;
  c.save(); c.globalAlpha = alpha; c.strokeStyle = color; c.lineWidth = 1; c.translate(cx, cy); c.beginPath();
  for (const [i, q] of [0.66, 0.86, 1.06, 1.26].entries()) {
    c.moveTo(R * q, 0); c.arc(0, 0, R * q, 0, TAU);
    if (i % 2) for (let d = 0; d < 360; d += 2) { const a = (d - angle) * RAD, l = d % 10 ? 5 : 13; c.moveTo(Math.sin(a) * R * q, -Math.cos(a) * R * q); c.lineTo(Math.sin(a) * (R * q + l), -Math.cos(a) * (R * q + l)); }
  }
  c.stroke(); c.restore();
}

/** Colours for the canvas, for each half of the day. */
export const COLORS = {
  dark: { star: '#fff8e4', mint: '#c9ecdd', line: '#f1efe2', lineAlpha: 0.72, shape: '#f1efe2', shapeAlpha: 0.1, starSize: 1 },
  light: { star: '#0f3d3a', mint: '#2f7d74', line: '#0f3d3a', lineAlpha: 0.8, shape: '#ffffff', shapeAlpha: 0.5, starSize: 1 },
};
