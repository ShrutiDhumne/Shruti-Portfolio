/** What moves on the night sky's pages. Everything rests as soon as nothing changes. */
import { $, $$, calendly, clamp, contactForm, films, player, reduced, smooth, theme, themeSwitch } from '/night-sky/shared/kit.js';
import { figures } from './stars.js';
import { COLORS, drawFigure, drawMap, drawStars, makeStars } from './sky.js';
import { aims } from './aims.js';

const scene = $('.scene'), top = $('.top');

/* the moon sets and the sun rises. On the front page the sky does it, elsewhere the page fades over. */
themeSwitch(() => { if (!scene && document.startViewTransition && !reduced()) document.startViewTransition(() => theme.flip()); else theme.flip(); });
films();
$$('[data-player]').forEach(player);
/* pressing play brings the whole picture into view, captions included */
for (const b of $$('[data-play]')) b.addEventListener('click', () => b.closest('[data-player]').scrollIntoView({ block: 'center', behavior: reduced() ? 'auto' : 'smooth' }));
/* the lens follows what the film is showing */
for (const box of $$('.lens [data-film]')) {
  const v = box.film, { at } = aims[box.dataset.film]; let i = -1;
  const look = () => { const n = Math.max(0, at.findLastIndex(([t]) => v.currentTime >= t)); if (n === i) return; v.style.transitionDuration = n < i ? '0s' : ''; i = n; v.style.setProperty('--x', at[n][1]); v.style.setProperty('--zoom', at[n][2] ?? 1.14); };
  v.addEventListener('timeupdate', look); look();
}
$$('[data-calendly]').forEach(calendly);
$$('[data-contact]').forEach((f) => contactForm(f, { onSent: () => launch(f) }));
document.addEventListener('call:booked', () => $('.state')?.setAttribute('data-booked', ''));

/** A shooting star from (x, y) to (x2, y2). */
function shoot(el, [x, y], [x2, y2], ms) {
  const a = `rotate(${Math.atan2(y2 - y, x2 - x)}rad)`, w = el.offsetWidth, at = (px, py, k) => `translate(${px - w}px, ${py}px) ${a} scaleX(${k})`;
  return el.animate([{ transform: at(x, y, 0.1), opacity: 0 }, { opacity: 1, offset: 0.18 }, { opacity: 1, offset: 0.6 }, { transform: at(x2, y2, 1), opacity: 0 }], { duration: ms, easing: 'cubic-bezier(.3,.1,.5,1)' }).finished.catch(() => {});
}
/** The message leaves: from the button, up and across the sky. */
async function launch(form) {
  if (reduced()) return;
  const b = $('[type=submit]', form).getBoundingClientRect(), i = document.createElement('i'); i.className = 'shoot'; document.body.append(i);
  await shoot(i, [b.right, b.top + b.height / 2], [Math.max(-60, b.left - innerWidth * 0.62), -40], 950); i.remove();
}

/* on a phone the menu makes room while you read down */
let lastY = scrollY;
addEventListener('scroll', () => { const d = scrollY - lastY; if (Math.abs(d) < 6) return; top.toggleAttribute('data-tucked', d > 0 && scrollY > 160); lastY = scrollY; }, { passive: true });

/* ── a project: every step lights a star and joins it to the last one ── */
for (const how of $$('.how')) {
  if (reduced()) break;
  const fig = $('.by-step', how), steps = $$('li', how), lines = $$('.f-line', fig), stars = $$('.f-star', fig); let at = -1;
  how.classList.add('stepping');
  const show = (n) => {
    if (n === at) return;
    let wait = 0; const last = n === steps.length - 1;
    for (const l of lines) { const on = +l.dataset.s <= n && n >= 0; if (on && !l.classList.contains('on')) l.style.setProperty('--w', wait++); l.classList.toggle('on', on); }
    const f = figures[$('.case-top .figure') ? location.pathname.split('/').filter(Boolean).pop() : ''], lit = new Set();
    lines.forEach((l, i) => { if (l.classList.contains('on')) f.lines[i].forEach((s) => lit.add(s)); });
    stars.forEach((s, i) => { s.classList.toggle('on', lit.has(i) || last || (s.dataset.step !== undefined && +s.dataset.step <= n)); s.classList.toggle('now', s.dataset.step !== undefined && +s.dataset.step === n); });
    steps.forEach((s, i) => { s.classList.toggle('on', i <= n); s.classList.toggle('now', i === n); });
    fig.classList.toggle('done', last); at = n;
  };
  const read = () => { const line = innerHeight * (innerWidth > innerHeight ? 0.56 : 0.72); let n = -1; steps.forEach((s, i) => { if ($('p', s).getBoundingClientRect().top < line) n = i; }); show(n); };
  let asked = 0; const later = () => { asked ||= requestAnimationFrame(() => { asked = 0; read(); }); };
  new IntersectionObserver(([e]) => { if (e.isIntersecting) { addEventListener('scroll', later, { passive: true }); read(); } else { removeEventListener('scroll', later); read(); } }, { rootMargin: '20% 0px' }).observe(how);
}

/* ── front page ── */
if (scene) sky();
function sky() {
  const moving = !reduced(), canvas = $('.dome'), c = canvas.getContext('2d'), work = $('#work'), turn = $('.turn'), spot = $('.spot'), nights = $$('.night'), dots = $$('.dial button'), contact = $('#contact');
  const wheel = $('.wheel'), her = $('.her > div'), words = $('.hero-words'), tws = $('.twinkles'), ask = $('.contact-words'), first = $('.air-first'), hills = $$('.scene > .hill'), N = nights.length, slugs = nights.map((n) => n.dataset.slug), lens = nights.map((n) => $('[data-film]', n));
  let APART = 60, MOON = 96; // degrees between two projects, and from the moon to the first one
  let w, h, k, cx, cy, stars, size, D, lean, workTop, vh, day = theme.get() === 'light' ? 1 : 0, dayTo = day, u = null, on = null, raf = 0, last = 0, px = 0, py = 0, qx = 0, qy = 0;
  const joined = slugs.map(() => 0);

  function measure() {
    w = scene.clientWidth; h = scene.clientHeight; vh = turn.clientHeight; APART = w < h * 0.8 ? 25 : w < h * 1.2 ? 40 : 60; // a narrow screen shows less of the sky
    MOON = w <= 760 || w <= h ? 2 + (Math.asin(Math.min(1, (w / 2 + 0.85 * Math.min(0.76 * w, 0.37 * h)) / (0.76 * h))) * 180) / Math.PI : w < h * 1.2 ? 80 : 96; // just enough for it to be gone
    k = Math.min(devicePixelRatio || 1, 2, Math.sqrt(3.2e6 / (w * h)));
    canvas.width = Math.round(w * k); canvas.height = Math.round(h * k); cx = w * 0.49; cy = h * 1.5; workTop = work.offsetTop;
    if (moving) { const s = spot.getBoundingClientRect(), t = turn.getBoundingClientRect(); size = s.width; const x = s.left + s.width / 2 - cx, y = s.top - t.top + s.height / 2 - cy; D = Math.hypot(x, y); lean = (Math.atan2(x, -y) * 180) / Math.PI; }
    const R = Math.hypot(Math.max(cx, w - cx), cy) + 20;
    stars = makeStars({ count: Math.round((R * R) / 2500), R, avoid: moving ? slugs.map((_, i) => lean + i * APART) : [], d: D, room: (size ?? 0) * 0.6 });
  }

  /** Where the page has got to: -1 the moon, 0 to 7 the projects, 8 first light. */
  function target() {
    const y = scrollY - workTop, step = vh * 0.8;
    if (y <= 0) return smooth((y + workTop) / Math.max(1, workTop)) - 1;
    if (y >= vh * 6) return N - 1 + smooth((y - vh * 6) / (vh * 0.85));
    const t = y / step, i = Math.min(N - 1, Math.floor(t)); return Math.min(N - 1, i + smooth((t - i - 0.2) / 0.6));
  }
  const yOf = (i) => workTop + i * vh * 0.8;
  const turned = (v) => (v < 0 ? v * MOON : v * APART);

  const box = (el, much) => { if (much < 0.01) return null; const b = el.getBoundingClientRect(), t = canvas.getBoundingClientRect().top; return [b.left - 8, b.top - t - 6, b.right + 8, b.bottom - t + 6, much]; };
  function draw() {
    const near0 = clamp(Math.round(u ?? 0), 0, N - 1), calm = moving ? [box(words, 1 - smooth((u + 0.96) / 0.24)), u > -0.5 && box($('.night-words', nights[near0]), 1 - smooth((Math.abs(u - near0) - 0.1) / 0.25)), u > N - 1 && box(ask, 1)].filter(Boolean) : [box(words, 1)];
    c.setTransform(k, 0, 0, k, 0, 0); c.clearRect(0, 0, w, h); const angle = moving ? turned(u) : 0;
    for (const [colors, alpha] of [[COLORS.dark, 1 - day], [COLORS.light, day]]) {
      if (alpha < 0.01) continue; const light = colors === COLORS.light;
      if (light) drawMap(c, { cx, cy, R: h * 1.12, angle, alpha: 0.13 * alpha, color: colors.line });
      drawStars(c, stars, { cx, cy, angle, w, h, colors, calm, alpha: alpha * (light ? 0.5 : 1) });
      if (moving) for (let i = 0; i < N; i++) { const d = i - u; if (Math.abs(d) > 0.98) continue; const a = i * APART - angle, t = ((a + lean) * Math.PI) / 180; drawFigure(c, slugs[i], { x: cx + Math.sin(t) * D, y: cy - Math.cos(t) * D, size, turn: a, joined: smooth(joined[i]), alpha: alpha * (1 - clamp((Math.abs(d) - 0.55) / 0.4)), colors, line: Math.max(1.3, size / 250) }); }
    }
    if (!moving) return;
    wheel.style.transform = `rotate(${-Math.min(110, angle + MOON)}deg)`; // once the moon has set it stays down
    words.style.opacity = 1 - smooth((u + 0.96) / 0.24); tws.style.opacity = 1 - smooth((u + 1) / 0.1);
    const gone = clamp((u + 1) * 1.25); her.style.transform = `translateY(${(smooth(gone) * 108).toFixed(2)}%)`; her.style.visibility = gone >= 1 ? 'hidden' : '';
    first.style.opacity = smooth((u - (N - 1) - 0.1) / 0.8); ask.style.opacity = smooth((scrollY + vh * 0.56 - contact.offsetTop) / (vh * 0.36));
    const now = u > -0.12 && u < N - 1 + 0.2 ? (Math.abs(u - Math.round(u)) < 0.2 ? Math.round(u) : null) : null, near = clamp(Math.round(u), 0, N - 1);
    if (now !== on) { on = now; nights.forEach((n, i) => { n.toggleAttribute('data-on', i === on); n.toggleAttribute('data-gone', i < u && i !== on); lens[i].toggleAttribute('data-hold', i !== on); }); }
    turn.toggleAttribute('data-in', u > -0.3 && u < N - 0.7);
    dots.forEach((b, i) => { if ((i === near) !== b.hasAttribute('aria-current')) b.toggleAttribute('aria-current', i === near); });
    top.toggleAttribute('data-down', u > -0.93);
    const place = u > N - 0.5 ? 'contact' : u > -0.35 ? 'work' : ''; for (const a of $$('.top nav a[data-id]')) if ((a.dataset.id === place) !== a.hasAttribute('aria-current')) { if (a.dataset.id === place) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }
  }

  function frame(now) {
    const dt = Math.min(48, now - last) / 1000; last = now; raf = 0; let busy = false;
    const to = target(); if (Math.abs(to - u) > 2.4) u = to - Math.sign(to - u) * 1.3; // a far jump doesn't have to pass every project
    u += (to - u) * (1 - Math.exp(-dt * 9)); if (Math.abs(to - u) < 0.0004) u = to; else busy = true;
    for (let i = 0; i < N; i++) { const d = Math.abs(u - i), aim = d < 0.3 ? 1 : d > 0.85 ? 0 : joined[i], was = joined[i]; joined[i] = aim > was ? Math.min(1, was + dt / 1.25) : aim < was ? 0 : was; if (joined[i] !== aim) busy = true; }
    if (day !== dayTo) { day = dayTo > day ? Math.min(1, day + dt / 0.8) : Math.max(0, day - dt / 0.8); busy = true; }
    draw(); if (busy) wake();
  }
  function wake() { if (raf) return; if (performance.now() - last > 60) last = performance.now() - 16; raf = requestAnimationFrame(frame); }

  measure(); u = moving ? target() : -1; if (moving && u > -0.3) joined[clamp(Math.round(u), 0, N - 1)] = 1; draw();
  let sized = `${w}x${innerWidth > 760 ? h : 0}`; addEventListener('resize', () => { const s = `${scene.clientWidth}x${innerWidth > 760 ? scene.clientHeight : 0}`; if (s === sized) return; sized = s; measure(); draw(); wake(); });
  theme.on((t) => { dayTo = t === 'light' ? 1 : 0; if (!moving) { day = dayTo; draw(); } else wake(); });
  if (!moving) return;
  addEventListener('scroll', wake, { passive: true });
  document.fonts?.ready.then(() => { measure(); wake(); });

  /* going to a project: its dot, a link in the menu, or the Tab key */
  const go = (y, quick) => scrollTo({ top: y, behavior: quick || Math.abs(y - scrollY) > vh * 2.6 ? 'instant' : 'smooth' });
  const tag = $('.dial-name'), named = (b) => { // its name, outside the ring, level with the dot
    tag.toggleAttribute('data-on', !!b); if (!b) return;
    const d = b.closest('.dial').getBoundingClientRect(), r = b.getBoundingClientRect(); tag.textContent = b.getAttribute('aria-label'); tag.style.top = `${r.top + r.height / 2 - d.top}px`; tag.toggleAttribute('data-left', r.left + r.width / 2 < d.left + d.width * 0.4);
  };
  dots.forEach((b, i) => { b.addEventListener('click', () => go(yOf(i))); b.addEventListener('pointerenter', () => named(b)); b.addEventListener('pointerleave', () => named()); b.addEventListener('focus', () => { if (b.matches(':focus-visible')) named(b); }); b.addEventListener('blur', () => named()); });
  nights.forEach((n, i) => n.addEventListener('focusin', () => { if (on === i && Math.abs(target() - i) < 0.05) return; go(yOf(i), true); u = i; joined[i] = Math.max(joined[i], 0.4); draw(); wake(); }));
  ask.addEventListener('focusin', () => { if (scrollY < contact.offsetTop - vh * 0.2) go(contact.offsetTop, true); });
  document.addEventListener('click', (e) => { const a = e.target.closest?.('a[href*="#"]'); if (!a || a.pathname !== location.pathname || e.metaKey || e.ctrlKey) return; const to = { '#work': yOf(0), '#contact': contact.offsetTop }[a.hash]; if (to === undefined) return; e.preventDefault(); go(to); history.replaceState(null, '', a.hash); });

  /* Shruti looks at you, blinks, and the hills shift a little with the pointer */
  const head = $('.me-head', her), eyes = $$('.me-eye', her); let looking = 0;
  const look = () => { looking = 0; px += (qx - px) * 0.08; py += (qy - py) * 0.08; hills.forEach((x, i) => { x.style.transform = `translateX(${(-px * [5, 9, 14, 22][i]).toFixed(2)}px)`; }); head.style.transform = `translate(${(px * 5).toFixed(2)}px, ${(py * 3).toFixed(2)}px) rotate(${(px * 1.1).toFixed(3)}deg)`; for (const e of eyes) e.style.translate = `${(px * 4.2).toFixed(2)}px ${(py * 2.4).toFixed(2)}px`; if (Math.abs(qx - px) + Math.abs(qy - py) > 0.004) looking = requestAnimationFrame(look); };
  if (matchMedia('(hover: hover)').matches) addEventListener('pointermove', (e) => { if (u > -0.2) return; const b = her.getBoundingClientRect(); qx = clamp((e.clientX - b.left - b.width / 2) / (w * 0.5), -1, 1); qy = clamp((e.clientY - b.top - b.height * 0.28) / (h * 0.5), -1, 1); looking ||= requestAnimationFrame(look); }, { passive: true });
  const awake = () => !document.hidden && u < -0.55, after = (min, max, f) => setTimeout(() => { if (awake()) f(); after(min, max, f); }, min + Math.random() * (max - min));
  after(3600, 6200, () => { for (const e of eyes) e.animate([{ transform: 'none' }, { transform: 'scaleY(.06)' }, { transform: 'none' }], { duration: 170, easing: 'ease-in-out' }); });
  const tw = $$('.twinkles i'); let t = 0; after(900, 1700, () => { if (theme.get() === 'dark') tw[t++ % tw.length].animate([{ opacity: 0.25, transform: 'none' }, { opacity: 1, transform: 'scale(1.35) rotate(20deg)' }, { opacity: 0.25, transform: 'none' }], { duration: 1500, easing: 'ease-in-out' }); });
  after(9000, 15000, () => { if (theme.get() === 'dark') { const x = w * (0.3 + Math.random() * 0.35); shoot($('.shoot', scene), [x, h * 0.06], [x - w * 0.24, h * 0.34], 900); } });
}
