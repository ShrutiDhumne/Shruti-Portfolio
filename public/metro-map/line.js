/**
 * A line down a page. It is laid from the places marked data-stop, turns at 45 degrees like the map, and a train
 * keeps up with the reader. Used by the project pages and Experience.
 */
import { $, $$, clamp, lerp, reduced, smooth } from '/metro-map/shared/kit.js';
import { bend, cls } from './map.js';

const NS = 'http://www.w3.org/2000/svg', make = (tag, set) => { const e = document.createElementNS(NS, tag); for (const k in set) e.setAttribute(k, set[k]); return e; };

/** the same route, d to one side, so two lines can share a track */
function beside(points, d) {
  const n = points.slice(1).map((p, i) => { const x = p[0] - points[i][0], y = p[1] - points[i][1], l = Math.hypot(x, y); return [-y / l, x / l]; });
  return points.map((p, i) => { const a = n[Math.max(0, i - 1)], b = n[Math.min(n.length - 1, i)], k = d / (1 + a[0] * b[0] + a[1] * b[1]); return [p[0] + (a[0] + b[0]) * k, p[1] + (a[1] + b[1]) * k]; });
}
/** from a to b, both reached flat, with a slope at 45 degrees between them and an upright piece if there's no room */
function slope(a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], w = Math.abs(dx), h = Math.abs(dy), sx = Math.sign(dx), sy = Math.sign(dy);
  if (h <= w) return [a, [b[0] - sx * h, a[1]], b].filter((p, i, all) => !i || p[0] !== all[i - 1][0] || p[1] !== all[i - 1][1]).slice(0, 3);
  return [a, [a[0] + sx * w / 2, a[1] + sy * w / 2], [a[0] + sx * w / 2, b[1] - sy * w / 2], b];
}

/* where the line goes on each kind of page. at(el) gives the middle of an element's first line, in page units */
const ROUTES = {
  station({ W, off, at, root, wide }) {
    const plate = $('.nameplate', root), b = at(plate, 'box'), y0 = b.y + b.h / 2, x = b.x - (wide ? off : off - 44) + (wide ? 0 : -8), stops = [];
    const spine = wide ? b.x - off : at($('.rest', root), 'box').x + 44 - off - 0; const X = wide ? spine : 32;
    const points = [[W + 60, y0], [X + 80, y0], [X, y0 + 80]]; let now = X;
    for (const el of $$('[data-stop]', root)) { const p = at(el), to = wide && el.closest('[data-shift]') ? X - 46 : X; if (to !== now) { points.push([now, p.y - 100], [to, p.y - 54]); now = to; } stops.push({ x: now, y: p.y, kind: el.dataset.stop, key: p.y }); }
    points.push([now, stops.at(-1).y]); return { points, stops: [{ x: wide ? Math.min(W - 40, b.x + b.w + 70) : b.x + b.w * 0.4, y: y0, kind: 'hide', key: 0 }, ...stops], end: 'buffer', r: [0, 90, 90] };
  },
  career({ W, at, root, wide }) {
    const el = (s) => at($(s, root), 'box');
    if (innerWidth < 1100) { const stops = $$('[data-stop]', root).map((e) => { const p = at(e); return { x: 32, y: p.y, kind: e.dataset.stop, key: p.y }; }); return { points: [[32, stops[0].y - 60], [32, stops.at(-1).y]], stops, end: 'start', r: 10 }; }
    const y = (b) => b.y + 26, N = el('.now'), V = el('.veritas'), B = el('.btech'), D = el('.diploma'), wins = $$('.win', root).map((w) => at(w, 'box')), left = V.x - 44;
    const nx = N.x + 16, vx = V.x + 60, bx = B.x + 60, dx = D.x + 16, yb = y(B), ys = y(wins[0]);
    /* a clean slope if it nearly fits, by using up some of the flat pieces beside the stops */
    const short = Math.max(0, y(V) - y(N) - (nx - 60 - vx - 70)), give = short < 90 ? short / 2 : 0, down = slope([nx - 60 + give, y(N)], [vx + 70 - give, y(V)]);
    return { points: [[W + 60, y(N)], ...down, [left + 60, y(V)], [left, y(V) + 60], [left, yb - 60], [left + 60, yb], [dx, yb]], r: 60, end: 'start',
      stops: [{ x: nx, y: y(N), kind: '', key: 0 }, { x: vx, y: y(V), kind: '', key: y(V) + 60 }, { x: bx, y: yb, kind: '', key: yb }, { x: dx, y: yb, kind: '', key: yb + 170 }],
      branch: { id: 'ads', points: [[left, yb - 150], [left, ys - 60], [left + 60, ys], [wins[1].x + 16, ys]], stars: [[wins[0].x + 60, ys], [wins[1].x + 16, ys]] } };
  },
};

export function pageLine(root) {
  const svg = make('svg', { class: 'wires', 'aria-hidden': 'true' }); root.prepend(svg);
  const lines = root.dataset.line.split(' '), route = ROUTES[root.dataset.route]; let path, stops = [], marks = [], cars = [], len = 0, pos = null, raf = 0, last = 0, keys = [];

  function lay() {
    const o = root.getBoundingClientRect(), W = root.clientWidth, wide = innerWidth >= 1000, off = parseFloat(getComputedStyle(root).getPropertyValue('--off'));
    const at = (el, what) => { const b = el.getBoundingClientRect(), y = b.top - o.top, x = b.left - o.left; if (what === 'box') return { x, y, w: b.width, h: b.height }; const cs = getComputedStyle(el), lh = parseFloat(cs.lineHeight) || 28; return { x, y: y + parseFloat(cs.paddingTop) + lh / 2 }; };
    const r = route({ W, off, at, root, wide }); r.points = r.points.filter((p, i, all) => !i || Math.hypot(p[0] - all[i - 1][0], p[1] - all[i - 1][1]) > 1); const two = lines.length > 1, gap = wide ? 9 : 6; svg.replaceChildren(); svg.classList.toggle('narrow', !wide); const g = (p) => bend(p, r.r);
    if (r.branch) svg.append(make('path', { class: `wire wide ${cls(r.branch.id)}`, d: g(r.branch.points) }));
    lines.forEach((id, i) => svg.append(make('path', { class: `wire ${cls(id)}${two ? '' : ' wide'}`, d: g(two ? beside(r.points, i ? gap : -gap) : r.points) })));
    path = make('path', { d: g(r.points) }); len = path.getTotalLength();
    const e = r.points.at(-1), f = r.points.at(-2), flat = Math.abs(e[1] - f[1]) < 1; if (r.end === 'buffer') svg.append(make('path', { class: 'buffer', d: flat ? `M${e[0]} ${e[1] - 28}v56` : `M${e[0] - 28} ${e[1] + 34}h56` }), ...lines.map((id, i) => make('path', { class: `wire ${cls(id)}${two ? '' : ' wide'}`, d: `M${e[0] + (two ? (i ? -gap : gap) : 0)} ${e[1] - 2}v32` })));
    /* how far along each stop is */
    const pts = []; for (let s = 0; s <= len; s += 5) pts.push(path.getPointAtLength(s)); let from = 0;
    stops = r.stops.map((s) => { let best = from, bd = 1e9; for (let i = from; i < pts.length; i++) { const d = Math.hypot(pts[i].x - s.x, pts[i].y - s.y); if (d < bd) { bd = d; best = i; } } from = best; return { ...s, s: best * 5 }; });
    const long = wide ? 24 : 19; marks = stops.map((s) => { if (s.kind === 'hide') return null; const m = make('g', {}); const p = path.getPointAtLength(Math.max(0, s.s - 4)), q = path.getPointAtLength(Math.min(len, s.s + 4)), upright = Math.abs(q.y - p.y) > Math.abs(q.x - p.x) || s.s >= len - 6 && !flat;
      if (/^\d$/.test(s.kind)) { m.append(make('circle', { class: 'at', cx: s.x, cy: s.y, r: wide ? 20 : 17 })); const t = make('text', { x: s.x, y: s.y + 6.600 }); t.textContent = s.kind; m.append(t); } else if (s.kind === 'star') m.append(make('circle', { class: 'at', cx: s.x, cy: s.y, r: 17 }), make('path', { d: star(s.x, s.y, 11), fill: '#0b1440' })); else if (two) m.append(make('rect', { class: 'at', x: s.x - (upright ? long : 14), y: s.y - (upright ? 14 : long), width: upright ? long * 2 : 28, height: upright ? 28 : long * 2, rx: 14 })); else m.append(make('circle', { class: 'at', cx: s.x, cy: s.y, r: 16 }));
      return m; });
    cars = [0, 1, 2].map((i) => { const c = make('g', {}); c.innerHTML = `<path class="car" d="M-24 -17H${i ? '24Q30 -17 30 -11V11Q30 17 24 17' : '14Q30 -17 30 0T14 17'}H-24Q-30 17 -30 11V-11Q-30 -17 -24 -17z"/><path class="glass" d="M-19 -7h9v14h-9zM-5 -7h9v14h-9z${i ? 'M9 -7h9v14h-9z' : ''}"/>${i ? '' : '<path class="lamp" d="M18 -9h5v6h-5zM18 3h5v6h-5z"/>'}`; return c; });
    if (r.branch) for (const [x, y] of r.branch.stars) { const m = make('g', {}); m.append(make('circle', { class: 'at', cx: x, cy: y, r: 21 }), make('path', { d: star(x, y, 13), fill: '#0b1440' })); marks.push(m); }
    svg.append(...marks.filter(Boolean), ...cars);
    /* the reader's place on the page, turned into a place on the line */
    const top = o.top + scrollY, eye = innerHeight * 0.46, max = document.documentElement.scrollHeight - innerHeight + eye - top, k = stops.map((s, i) => (i ? s.key : eye - top)); for (let i = k.length - 1; i >= 0; i--) k[i] = Math.min(k[i], max - (k.length - 1 - i) * 24); keys = stops.map((s, i) => [k[i], s.s]);
    if (pos === null) pos = goal(); draw();
  }
  function goal() { if (reduced()) return stops[0].s; const y = scrollY + innerHeight * 0.46 - (root.getBoundingClientRect().top + scrollY); let i = 0; while (i < keys.length - 2 && y > keys[i + 1][0]) i++; const [a, b] = [keys[i], keys[i + 1] ?? keys[i]]; return lerp(a[1], b[1], smooth((y - a[0]) / Math.max(1, b[0] - a[0]))); }
  function draw() {
    cars.forEach((c, i) => { const s = pos - 34 - i * 66 - 14, a = path.getPointAtLength(clamp(s - 22, 0, len)), b = path.getPointAtLength(clamp(s + 22, 0, len)); c.style.display = s < 24 ? 'none' : ''; c.setAttribute('transform', `translate(${((a.x + b.x) / 2).toFixed(1)} ${((a.y + b.y) / 2).toFixed(1)}) rotate(${(Math.atan2(b.y - a.y, b.x - a.x) * 57.29578).toFixed(1)})`); });
    let here = -1; stops.forEach((s, i) => { if (s.s <= pos + 30) here = i; }); stops.forEach((s, i) => $('.at', marks[i] ?? svg)?.classList.toggle('on', !!marks[i] && i === here));
  }
  function tick(now) { raf = 0; const dt = Math.min(0.05, (now - (last || now - 16)) / 1000), to = goal(), gap = to - pos; last = now; pos = Math.abs(gap) < 0.4 ? to : pos + clamp(gap * (1 - Math.exp(-dt * 7)), -dt * 2600, dt * 2600); draw(); if (pos !== to) raf = requestAnimationFrame(tick); else last = 0; }
  const wake = () => { if (!raf && path) raf = requestAnimationFrame(tick); };
  lay(); document.fonts.ready.then(lay); new ResizeObserver(() => lay()).observe(root); addEventListener('scroll', wake, { passive: true }); addEventListener('resize', lay);
}
const star = (x, y, r) => `${Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.45 : r; return `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; }).join('')}z`;
