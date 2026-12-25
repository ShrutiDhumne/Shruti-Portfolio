/**
 * The ride. The whole map is drawn on one canvas behind the page; scrolling drives a train along it and the
 * camera goes with it. It draws only while something moves. Small screens and people who ask for less movement
 * get the still map and a plain list instead.
 *
 * Places are counted in stops: 0 is the whole map, 1 to 8 are the projects, 9 is the end of the line.
 */
import { $, $$, clamp, lerp, smooth, theme } from '/metro-map/shared/kit.js';
import { APPROACH, cls, LEGS, LINE, PATHS, R, RIVER, RIVER_WIDTH, STOPS } from './map.js';

const root = document.documentElement, STEP = 0.8; // of a screen, per stop
const wide = matchMedia('(min-width: 1000px) and (min-height: 600px)'), calm = matchMedia('(prefers-reduced-motion: reduce)');
const out = (t) => 1 - (1 - clamp(t)) ** 3;
const pathOf = (d) => { const p = document.createElementNS('http://www.w3.org/2000/svg', 'path'); p.setAttribute('d', d); return p; };

export function start({ moveStrip }) {
  const ride = $('[data-ride]'), view = $('.view', ride), canvas = $('canvas', view), ctx = canvas.getContext('2d', { alpha: false }), hub = $('.hub', view), names = $('.names', view), nameEls = $$('a', names), key = $('.key', view);
  const top = $('.ride-top', ride), stops = $$('.stop', ride), signs = $$('.sign', ride), contact = $('#contact'), work = $('#work');
  const lines = [...PATHS, ...APPROACH].map((p) => ({ ...p, p2: new Path2D(p.d), len: pathOf(p.d).getTotalLength(), late: APPROACH.includes(p) })), river = new Path2D(RIVER);
  const legs = LEGS.map((d) => { const p = pathOf(d); return { p, len: p.getTotalLength() }; }); let sum = 0; for (const l of legs) { l.from = sum; sum += l.len; }
  const circle = pathOf(PATHS[0].d), circleLen = circle.getTotalLength(), team = pathOf(PATHS[4].d);
  const world = [[0, 0], ...STOPS.map((s) => [s.x, s.y])];
  /* a small copy of the line, to jump along it */
  const strip = document.createElement('nav'); strip.className = 'dots'; strip.setAttribute('aria-label', 'Go to a project'); top.append(strip);
  const dots = STOPS.map((s, i) => { const a = document.createElement('a'), t = document.createElement('span'); a.href = `#stop-${s.slug}`; a.className = cls(s.on[0]); t.className = 'sr'; t.textContent = $('h3', stops[i]).textContent; a.append(t); strip.append(a); return a; });

  let on = false, W = 0, H = 0, dpr = 1, y0 = 0, hero = { x: 0, y: 0, z: 0.45 }, dock = { x: 150, y: 400 }, C = {};
  let pos = 0, goal = 0, raf = 0, last = 0, born = 0, shown = -1, over = 0, area = '';

  /* colours come from the stylesheet, so both themes stay in one place */
  const probe = document.createElement('i'); probe.hidden = true; document.body.append(probe);
  const colours = () => { for (const k of ['ground', 'water', 'sales', 'team', 'ads', 'ring', 'edge', 'go', 'deep']) { probe.style.color = `var(--${k})`; C[k] = getComputedStyle(probe).color; } };

  function measure() {
    W = innerWidth; H = innerHeight; dpr = Math.min(devicePixelRatio || 1, 2); canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); y0 = ride.getBoundingClientRect().top + scrollY;
    /* the same sums as --m, --cx and --cy in style.css, so the still map and this one are in the same place */
    const bar = 78, z = Math.min((H - 76 - bar - 54) / (2 * R), (W * 0.375 - 70) / 1000); hero = { x: W * 0.625, y: 70 + (H - bar - 70) / 2 - 6, z };
    const g = parseFloat(getComputedStyle(signs[0]).left); dock = { x: g - 112, y: H / 2 };
  }
  const where = () => { const y = scrollY - y0; return clamp(y < H ? y / H : 1 + (y - H) / (STEP * H), 0, 9); };
  /* at each stop the train waits a little before it moves on */
  const settle = (p) => { if (p < 1) return smooth((p - 0.06) / 0.86); const i = Math.floor(p); return i + smooth((p - i - 0.24) / 0.52); };
  const scrollFor = (n) => y0 + (n < 1 ? 0 : H + (n - 1) * STEP * H);

  /* a point on the whole route, d units along it */
  function along(d) { d = clamp(d, 0, sum); let i = legs.length - 1; while (i > 0 && legs[i].from > d) i--; return legs[i].p.getPointAtLength(d - legs[i].from); }
  function camera(p) {
    if (p <= 1) { const t = p; const f = [lerp(0, world[1][0], t), lerp(0, world[1][1], t)]; return { f, x: lerp(hero.x, dock.x, t), y: lerp(hero.y, dock.y, t), z: Math.exp(lerp(Math.log(hero.z), 0, t)) }; }
    const i = Math.min(Math.floor(p), 8), t = p - i, l = legs[i], q = l.p.getPointAtLength(l.len * t); return { f: [q.x, q.y], x: dock.x, y: dock.y, z: 1 - Math.sin(Math.PI * t) * clamp(l.len / 3000, 0.06, 0.34) };
  }

  function car(d, first, at) {
    const a = at(d - 27), b = at(d + 27); ctx.save(); ctx.translate((a.x + b.x) / 2, (a.y + b.y) / 2); ctx.rotate(Math.atan2(b.y - a.y, b.x - a.x));
    ctx.beginPath(); ctx.roundRect(-30, -21, 60, 42, first ? [9, 20, 20, 9] : 9); ctx.fillStyle = '#fff'; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.edge; ctx.stroke();
    ctx.fillStyle = '#1733b8'; for (const x of first ? [-19, -4] : [-19, -4, 11]) ctx.fillRect(x, -9, 10, 18); if (first) { ctx.fillStyle = '#ffb000'; ctx.fillRect(18, -11, 5, 7); ctx.fillRect(18, 4, 5, 7); }
    ctx.restore();
  }
  const train = (head, at, cars = 3) => { for (let i = cars - 1; i >= 0; i--) if (head - i * 66 - 57 > 0) car(head - 30 - i * 66, i === 0, at); };

  function draw(now) {
    const p = pos, cam = camera(p), z = cam.z, age = born ? (now - born) / 1000 : 0, X = (x) => cam.x + (x - cam.f[0]) * z, Y = (y) => cam.y + (y - cam.f[1]) * z;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = C.ground; ctx.fillRect(0, 0, W, H);
    ctx.setTransform(dpr * z, 0, 0, dpr * z, dpr * (cam.x - cam.f[0] * z), dpr * (cam.y - cam.f[1] * z));
    ctx.lineWidth = RIVER_WIDTH; ctx.strokeStyle = C.water; ctx.stroke(river);
    ctx.lineWidth = LINE; for (const l of lines) { if (l.late && p < 7.5) continue; ctx.strokeStyle = C[l.id]; const g = out((age - 0.15) / 1.5); if (g < 1) { ctx.setLineDash([l.len * g, l.len]); } ctx.stroke(l.p2); ctx.setLineDash([]); }
    /* other trains, on the first screen only: they roll for a while, then wait where they are */
    if (p < 0.98) { const t = Math.min(age, 26); if (age > 1.3) { const s = smooth((t - 1.3) / 3) * 0.5 + Math.max(0, t - 2.8) * 0.055; const ringAt = (d) => circle.getPointAtLength(((d % circleLen) + circleLen) % circleLen); train(circleLen * (0.12 + s * 0.9) + 200, ringAt, 2); train(1250 + s * 900, (d) => team.getPointAtLength(d), 2); } }
    const i = clamp(Math.floor(p), 0, 8), head = legs[i].from + legs[i].len * (p - i) - (p < 1 ? lerp(0, 46, p) : 46); if (p > 0.02) train(head, along);
    STOPS.forEach((s, n) => { const pop = age < 3 ? smooth((age - 0.7 - n * 0.09) / 0.3) : 1; if (pop <= 0) return; const here = shown === n + 1 || over === n + 1, r = (s.on.length > 1 ? 33 : 28) * pop * (here ? 1.15 : 1); ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, 7); ctx.fillStyle = here ? C.go : '#fff'; ctx.fill(); ctx.lineWidth = 11 * pop; ctx.strokeStyle = C.edge; ctx.stroke(); });

    const k = lerp(1, 0.46, smooth(p * 1.3)), show = smooth((age - 0.05) / 0.45); hub.style.transform = `translate(${X(0).toFixed(2)}px, ${Y(0).toFixed(2)}px) scale(${(z * k * (0.9 + 0.1 * show)).toFixed(4)})`; hub.style.visibility = p < 1.99 || (p > 6 && p < 7) ? '' : 'hidden';
    names.style.setProperty('--r', `${(33 * z).toFixed(1)}px`); nameEls.forEach((a, n) => { const s = STOPS[n], x = X(s.x), y = Y(s.y), near = x > -120 && x < W + 120 && y > -60 && y < H - 60; a.toggleAttribute('data-on', near && age > 1 + n * 0.09 && shown < 0); if (near) a.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`; });
  }

  function state() {
    const n = Math.round(pos), at = n >= 1 && n <= 8 && Math.abs(pos - n) < 0.17 ? n : -1;
    if (at !== shown) { shown = at; stops.forEach((s, i) => { s.toggleAttribute('data-on', i + 1 === at); $('[data-film]', s).toggleAttribute('data-hold', i + 1 !== at); }); }
    const near = clamp(n, 1, 8); dots.forEach((d, i) => (pos > 0.6 && i + 1 === near ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current')));
    top.toggleAttribute('data-on', pos > 0.8 && pos < 8.5); key.toggleAttribute('data-off', pos > 0.12); names.inert = pos > 0.3;
  }
  const place = () => { const mid = innerHeight * 0.5, c = contact.getBoundingClientRect(), w = work.getBoundingClientRect(); const now = c.top < mid ? 'contact' : w.top < mid ? 'work' : 'home'; if (now !== area) { moveStrip(now, area !== ''); area = now; } };

  function tick(now) {
    raf = 0; if (!on) return; const dt = Math.min(0.05, (now - (last || now)) / 1000 || 0.016); last = now;
    goal = settle(where()); const gap = goal - pos, far = Math.abs(gap); pos = far < 0.0006 ? goal : pos + clamp(gap * (1 - Math.exp(-dt * 9)), -dt * 4.2, dt * 4.2);
    state(); draw(now);
    const age = (now - born) / 1000, rolling = pos < 0.05 && age < 26 && !document.hidden;
    if (pos !== goal) raf = requestAnimationFrame(tick); else if (age < 2.9) raf = requestAnimationFrame(tick); else if (rolling) raf = setTimeout(() => { raf = requestAnimationFrame(tick); }, 24); else last = 0;
  }
  const wake = () => { if (on && !raf) raf = requestAnimationFrame(tick); };
  const go = (n, quick = false) => { scrollTo({ top: scrollFor(n), behavior: 'instant' }); if (quick) pos = settle(where()); wake(); };

  function set() {
    const want = wide.matches && !calm.matches; if (want === on) { if (on) { measure(); goal = settle(where()); wake(); } return; }
    const keep = $$('.stop', ride).findIndex((s) => { const b = s.getBoundingClientRect(); return b.top < innerHeight * 0.5 && b.bottom > innerHeight * 0.5; });
    on = want; root.classList.toggle('riding', on);
    if (!on) { hub.style.transform = hub.style.visibility = ''; names.style.removeProperty('--r'); nameEls.forEach((a) => { a.style.transform = ''; }); names.inert = false; stops.forEach((s) => $('[data-film]', s).removeAttribute('data-hold')); return; }
    measure(); if (keep >= 0) go(keep + 1, true); pos = goal = settle(where()); wake();
  }

  colours(); theme.on(() => { colours(); if (on) { state(); draw(performance.now()); } });
  set(); born = performance.now() - (scrollY > 40 ? 9e4 : 0);
  wide.addEventListener('change', set); calm.addEventListener('change', set); addEventListener('resize', () => { set(); }); addEventListener('scroll', () => { place(); wake(); }, { passive: true }); addEventListener('load', () => { set(); place(); });
  document.addEventListener('visibilitychange', wake); place();

  /* pointing at a name lights its station */
  nameEls.forEach((a, i) => { for (const [e, n] of [['pointerenter', i + 1], ['pointerleave', 0], ['focus', i + 1], ['blur', 0]]) a.addEventListener(e, () => { over = n; wake(); }); });

  /* a link to a stop: the train runs there */
  const stopFrom = (hash) => STOPS.findIndex((s) => `#stop-${s.slug}` === hash) + 1;
  document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href*="#"]'); if (!on || !a || a.pathname !== location.pathname) return; const n = a.hash === '#work' ? 1 : stopFrom(a.hash); if (!n) return; e.preventDefault(); history.replaceState(null, '', a.hash); go(n); });
  const byHash = () => { const n = stopFrom(location.hash); if (n && on) go(n, true); }; addEventListener('hashchange', byHash); byHash();
  /* moving through the projects with the keyboard moves the train too */
  stops.forEach((s, i) => s.addEventListener('focusin', () => { if (on && Math.round(settle(where())) !== i + 1) go(i + 1); }));
  dots.forEach((d) => d.addEventListener('focus', () => { if (on && where() < 0.9) go(1); }));
}
