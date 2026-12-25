import gsap from 'gsap';
import { T, mix } from './theme.js';
export { T, mix };

/* ── DOM ─────────────────────────────────────────────────────────── */
export function h(tag, props = {}, ...kids) {
  const [name, ...cls] = tag.split('.');
  const el = document.createElement(name || 'div');
  if (cls.length) el.className = cls.join(' ');
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === 'style') {
      for (const [p, val] of Object.entries(v)) {
        if (p.startsWith('--')) el.style.setProperty(p, val);
        else if (p === 'fontWeight') el.style.fontWeight = val >= 780 ? 640 : val >= 700 ? 600 : val >= 600 ? 540 : val; // scenes were drawn for a heavier face
        else el.style[p] = typeof val === 'number' && !/^(opacity|zIndex|fontWeight|flex|lineHeight|order|gridColumn|gridRow)$/.test(p) ? `${val}px` : val;
      }
    } else if (k === 'html') el.innerHTML = v;
    else if (k === 'class') el.className = `${el.className} ${v}`.trim();
    else el.setAttribute(k, v);
  }
  for (const kid of kids.flat(Infinity)) if (kid != null && kid !== false) el.append(kid.nodeType ? kid : document.createTextNode(kid));
  return el;
}
export const S = (markup, style = {}) => { const d = h('div', { html: markup, style }); return d.firstElementChild; };

/* ── icons: one stroke set, drawn on 24px ────────────────────────── */
const P = {
  search: '<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  check: '<path d="m5 12.5 4.6 4.6L19.5 7"/>',
  x: '<path d="M6 6l12 12M18 6 6 18"/>',
  chat: '<path d="M4 6.5A2.5 2.5 0 0 1 6.5 4h11A2.5 2.5 0 0 1 20 6.5v7a2.5 2.5 0 0 1-2.5 2.5H11l-4.5 4v-4A2.5 2.5 0 0 1 4 13.5z"/>',
  mail: '<rect x="3.5" y="5.5" width="17" height="13" rx="2.5"/><path d="m4.5 7.5 7.5 6 7.5-6"/>',
  send: '<path d="M20.5 4 3.5 11l6.5 2.5L12.5 20z"/><path d="m10 13.5 4-4"/>',
  mic: '<rect x="9" y="3.5" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0 0 13 0M12 18v3"/>',
  cal: '<rect x="4" y="5.5" width="16" height="14.5" rx="2.5"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/>',
  phone: '<path d="M6.5 4h3l1.5 4-2 1.5a11 11 0 0 0 5.500 5.500L16 13l4 1.500v3A2.500 2.500 0 0 1 17.500 20 13.500 13.500 0 0 1 4 6.500 2.500 2.500 0 0 1 6.500 4z"/>',
  card: '<rect x="3.5" y="6" width="17" height="12.500" rx="2.500"/><path d="M3.500 10.500h17M7 15h3"/>',
  form: '<rect x="5" y="3.500" width="14" height="17" rx="2.500"/><path d="M8.500 8.500h7M8.500 12h7M8.500 15.500h4"/>',
  file: '<path d="M6 5.500A2 2 0 0 1 8 3.500h6l4.500 4.500v10.500a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2z"/><path d="M13.500 3.500V8.500h5"/>',
  folder: '<path d="M3.500 7.500a2 2 0 0 1 2-2h4l2 2.500h7a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  lock: '<rect x="5.500" y="10.500" width="13" height="9.500" rx="2.500"/><path d="M8.500 10.500V8a3.500 3.500 0 0 1 7 0v2.500"/>',
  up: '<path d="M12 19V6M6.500 11.500 12 6l5.500 5.500"/>', down: '<path d="M12 5v13M6.500 12.500 12 18l5.500-5.500"/>',
  right: '<path d="M5 12h13M12.500 6.500 18 12l-5.500 5.500"/>',
  spark: '<path d="M12 3.500c.8 4.900 3.600 7.700 8.500 8.500-4.900.8-7.700 3.600-8.500 8.500-.8-4.900-3.600-7.700-8.500-8.500 4.900-.8 7.700-3.600 8.500-8.500z"/>',
  laptop: '<rect x="5" y="5" width="14" height="10" rx="2"/><path d="M3 18.500h18"/>',
  mobile: '<rect x="7" y="3" width="10" height="18" rx="2.500"/><path d="M11 18h2"/>',
  play: '<path d="M8 5.500v13l10.500-6.500z"/>', refresh: '<path d="M19.500 12a7.500 7.500 0 1 1-2.200-5.300M19.500 4v4h-4"/>',
  user: '<circle cx="12" cy="8.500" r="4"/><path d="M4.500 20a7.500 7.500 0 0 1 15 0"/>',
  bell: '<path d="M6.500 10a5.500 5.500 0 0 1 11 0c0 5 2 6.500 2 6.500h-15s2-1.500 2-6.500M10 19.500a2.200 2.200 0 0 0 4 0"/>',
  cart: '<path d="M4 5h2.500l2 10h9l2-7H7.200"/><circle cx="10" cy="19" r="1.300"/><circle cx="16.500" cy="19" r="1.300"/>',
  plus: '<path d="M12 5v14M5 12h14"/>', clock: '<circle cx="12" cy="12" r="8"/><path d="M12 7.500v5l3 2"/>',
  doc: '<rect x="5" y="3.500" width="14" height="17" rx="2.500"/><path d="M9 8.500h6M9 12.500h6M9 16.500h3"/>', db: '<ellipse cx="12" cy="6.500" rx="7" ry="3"/><path d="M5 6.500v11c0 1.700 3.100 3 7 3s7-1.300 7-3v-11M5 12c0 1.700 3.100 3 7 3s7-1.300 7-3"/>',
  users: '<circle cx="9" cy="9" r="3.500"/><path d="M3 19.500a6 6 0 0 1 12 0M15.500 6a3.200 3.200 0 0 1 0 6.200M17.500 14.200a6 6 0 0 1 3.500 5.300"/>', video: '<rect x="3.500" y="6.500" width="12" height="11" rx="2.500"/><path d="m15.500 10.500 5-3v9l-5-3"/>',
  table: '<rect x="4" y="5" width="16" height="14" rx="2.500"/><path d="M4 10h16M4 14.500h16M10 10v9"/>',
};
export const icon = (name, size = 30, color = 'currentColor', w = 2.1) =>
  S(`<svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" style="flex:none;display:block">${P[name]}</svg>`);

/* ── people: made-up names, shown as initials ────────────────────── */
const FOLK = { nora: ['NQ', '#2f6fd0'], sam: ['SO', '#b7562b'], ines: ['IM', '#8a4b9e'], leo: ['LB', '#1f7a59'], hana: ['HK', '#6a55c8'], arjun: ['AV', '#22609e'], mira: ['MN', '#b23c5a'], owen: ['OF', '#4f6270'], talia: ['TR', '#14827a'], caleb: ['CS', '#95691a'] };
export const av = (id, size = 60, extra = {}) => {
  const [txt, c] = FOLK[id]; const { borderRadius, ...rest } = extra;
  return h('div.av', { style: { width: size, height: size, fontSize: size * 0.36, background: T.dark ? mix(c, T.win, 0.42) : mix(c, '#ffffff', 0.16), color: T.dark ? mix(c, '#ffffff', 0.42) : mix(c, '#000000', 0.88), ...rest } }, txt);
};

/* ── a marker stroke that looks drawn, not ruled ─────────────────── */
export const markerPath = (w, y, seed = 1) => {
  const r = (n) => ((Math.sin(seed * 91.7 + n * 47.3) + 1) / 2 - 0.5);
  return `M0 ${y + 7 + r(1) * 5} C ${w * 0.22} ${y - 6 + r(2) * 6}, ${w * 0.42} ${y + 9 + r(3) * 7}, ${w * 0.6} ${y - 1 + r(4) * 6} S ${w * 0.88} ${y - 7 + r(5) * 6}, ${w} ${y - 5 + r(6) * 7}`;
};

/* ── the kit handed to every scene ───────────────────────────────── */
export function createKit(stage, meta) {
  const glow = h('div.glow'); stage.append(glow);
  const world = h('div.world'); const front = h('div', { style: { position: 'absolute', inset: '0', pointerEvents: 'none' } });
  stage.append(world, front);
  const tl = gsap.timeline(); const cam = gsap.timeline(); const cur = gsap.timeline();
  const camE = []; const curE = [];
  gsap.set(world, { x: 0, y: 0, scale: 1, transformOrigin: '0 0' });

  const k = { tl, world, front, gsap, stage };
  /* a small meter that moves with whoever is speaking */
  const bars = Array.from({ length: 5 }, () => h('i')); const meter = h('div.meter', {}, bars); front.append(meter); gsap.set(meter, { autoAlpha: 0 });

  k.add = (el, parent = world) => { parent.append(el); return el; };
  k.show = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, y: o.y ?? 26, x: o.x ?? 0, scale: o.s ?? 1 }, { autoAlpha: 1, y: 0, x: 0, scale: 1, duration: o.d ?? 0.55, ease: o.e ?? 'power3.out', stagger: o.stagger ?? 0 }, t);
  k.rise = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 1, y: o.y ?? 960 }, { autoAlpha: 1, y: 0, duration: o.d ?? 0.95, ease: o.e ?? 'power4.out' }, t);
  k.hide = (el, t, o = {}) => tl.to(el, { autoAlpha: 0, y: o.y ?? -18, x: o.x ?? 0, scale: o.s ?? 1, duration: o.d ?? 0.35, ease: o.e ?? 'power2.in', stagger: o.stagger ?? 0 }, t);
  k.to = (el, t, vars) => tl.to(el, vars, t);
  k.fromTo = (el, t, a, b) => tl.fromTo(el, a, b, t);
  k.pop = (el, t, o = {}) => tl.fromTo(el, { autoAlpha: 0, scale: o.from ?? 0.6 }, { autoAlpha: 1, scale: 1, duration: o.d ?? 0.5, ease: `back.out(${o.b ?? 1.8})`, stagger: o.stagger ?? 0 }, t);
  k.count = (el, t, from, to, o = {}) => {
    const s = { v: from }; const f = o.f ?? ((v) => Math.round(v).toLocaleString('en-US')); el.textContent = f(from);
    tl.to(s, { v: to, duration: o.d ?? 1, ease: o.e ?? 'power2.out', onUpdate: () => { el.textContent = f(s.v); } }, t);
  };
  k.type = (el, t, text, o = {}) => {
    const s = { n: 0 }; el.textContent = o.keep ? text : '';
    tl.to(s, { n: text.length, duration: o.d ?? text.length * 0.035, ease: 'none', onUpdate: () => { el.textContent = text.slice(0, Math.round(s.n)); } }, t);
  };
  k.draw = (path, t, o = {}) => {
    const L = path.getTotalLength ? path.getTotalLength() : 1000; path.style.strokeDasharray = `${L} ${L}`;
    gsap.set(path, { autoAlpha: 0 }); tl.set(path, { autoAlpha: 1 }, t); // a round line end would show as a dot before its turn
    tl.fromTo(path, { strokeDashoffset: L }, { strokeDashoffset: 0, duration: o.d ?? 0.8, ease: o.e ?? 'power2.inOut' }, t);
  };
  k.call = (t, fn, undo) => { const s = { v: 0 }; let on = false; tl.to(s, { v: 1, duration: 0.001, onUpdate: () => { const n = s.v >= 1; if (n !== on) { on = n; (n ? fn : undo ?? (() => {}))(); } } }, t); };

  /* when the camera is close the window runs under the caption, so the caption gets its own strip */
  const strip = h('div.strip'); front.append(strip); gsap.set(strip, { yPercent: 105 });
  k.strip = (t, on) => tl.to(strip, { yPercent: on ? 0 : 105, duration: 0.5, ease: on ? 'power3.out' : 'power3.in' }, t);

  /* captions: [t, 'text with *one* marked phrase'] */
  let lastCap = null; k.caps = [];
  k.cap = (t, text) => {
    k.caps.push([+t.toFixed(2), text.replaceAll('*', '')]);
    const c = h('div.cap');
    text.split('*').forEach((part, i) => c.append(i % 2 ? h('mark', {}, part) : h('span', {}, part)));
    front.append(c);
    if (lastCap) tl.to(lastCap, { autoAlpha: 0, y: -14, duration: 0.2, ease: 'power2.in' }, t - 0.2);
    tl.fromTo(c, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.45, ease: 'power3.out' }, t);
    lastCap = c;
  };
  k.capOut = (t) => { if (lastCap) tl.to(lastCap, { autoAlpha: 0, y: -14, duration: 0.2, ease: 'power2.in' }, t); lastCap = null; };

  /* the conversation: who speaks, and the earliest moment they may start.
     k.hold(t) marks a settled moment where the picture can wait for the voices. */
  k.lines = []; k.holds = []; k.sounds = [];
  /* his lines end with a direction in plain words, like "Worried, talking fast". It's acted, never shown. */
  k.say = (t, who, text, how) => k.lines.push({ t, who, text, how });
  k.hold = (...ts) => k.holds.push(...ts);
  k.sound = (t, kind) => k.sounds.push({ t, kind });

  const words = (text) => text.split(' ').map((w, i, all) => h('span.clip', { style: { display: 'inline-block' } }, h('span', {}, w + (i < all.length - 1 ? ' ' : ''))));
  const titleCard = (name, line, mark) => {
    const nm = h('div.nm', {}, words(name)); const rs = h('div.rs', {}, line); const tile = mark ? h('i') : null;
    const box = h('div.title', {}, tile, nm, rs); front.append(box);
    nm.style.fontSize = `${96 * Math.min(1, 1360 / Math.max(1360, nm.scrollWidth))}px`;
    return { box, tile, letters: [...nm.querySelectorAll('.clip > span')], rs };
  };
  k.open = (name, line) => {
    const c = titleCard(name, line, true); const t = 0.15;
    tl.fromTo(c.tile, { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'power3.out' }, t);
    tl.fromTo(c.letters, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: 'power4.out', stagger: 0.07 }, t + 0.1);
    tl.fromTo(c.rs, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.55, ease: 'power3.out' }, t + 0.45);
    tl.to(c.box, { autoAlpha: 0, y: -40, duration: 0.4, ease: 'power2.in' }, 2.15);
    k.sound(2.25, 'rise'); tl.to(meter, { autoAlpha: 1, duration: 0.4 }, 2.6);
    return 2.5;
  };
  k.end = (t, name, line) => {
    k.capOut(t - 0.1); k.leave(t); tl.to(meter, { autoAlpha: 0, duration: 0.3 }, t - 0.1);
    const c = titleCard(name, line, false);
    tl.to(world, { autoAlpha: 0, duration: 0.3, ease: 'power2.in' }, t);
    tl.fromTo(c.letters, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: 'power4.out', stagger: 0.06 }, t + 0.2);
    tl.fromTo(c.rs, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' }, t + 0.5);
    k.sound(t + 0.2, 'end'); k.hold(t + 1.6);
    tl.to(c.box, { autoAlpha: 0, duration: 0.4, ease: 'power2.in' }, t + 2.7);
    return t + 3.1;
  };

  /* camera and pointer are resolved last, from where things really are */
  k.zoom = (t, el, scale, o = {}) => { camE.push({ t, el, scale, d: o.d ?? 0.9, dx: o.dx ?? 0, dy: o.dy ?? 0 }); k.strip(t + 0.1, true); };
  k.wide = (t, o = {}) => { camE.push({ t, el: null, scale: 1, d: o.d ?? 0.9, dx: 0, dy: 0 }); k.strip(t + 0.15, false); };
  k.move = (t, el, o = {}) => curE.push({ t, el, d: o.d ?? 0.7, click: !!o.click, dx: o.dx ?? 0, dy: o.dy ?? 0, off: false });
  k.click = (t, el, o = {}) => k.move(t, el, { ...o, click: true });
  k.leave = (t) => curE.push({ t, off: true });

  k.finish = (duration) => {
    tl.pause();
    camE.sort((a, b) => a.t - b.t); curE.sort((a, b) => a.t - b.t);
    for (const e of camE) {
      let x = 0; let y = 0;
      if (e.el) {
        tl.seek(e.t + e.d, false); gsap.set(world, { x: 0, y: 0, scale: 1 });
        const r = e.el.getBoundingClientRect(); const s0 = stage.getBoundingClientRect();
        x = 800 - e.scale * (r.left - s0.left + r.width / 2) + e.dx; y = 440 - e.scale * (r.top - s0.top + r.height / 2) + e.dy;
        x = Math.min(0, Math.max(1600 - 1600 * e.scale, x)); y = Math.min(40, Math.max(1000 - 1000 * e.scale - 90, y));
      }
      cam.to(world, { x, y, scale: e.scale, duration: e.d, ease: 'power3.inOut' }, e.t);
    }
    cam.pause();
    if (curE.some((e) => !e.off)) {
      const c = S('<svg class="cursor" viewBox="0 0 46 46"><path d="M7 4.500 L7 36 L15.500 28.500 L21 41 L27.500 38.200 L22 26 L33.500 25.500 Z" fill="#0c0f13" stroke="#fff" stroke-width="3" stroke-linejoin="round"/></svg>');
      front.append(c); gsap.set(c, { x: 1250, y: 1040, autoAlpha: 0 });
      for (const e of curE) {
        if (e.off) { cur.to(c, { autoAlpha: 0, duration: 0.25 }, e.t); continue; }
        tl.seek(e.t, false); cam.seek(e.t, false);
        const r = e.el.getBoundingClientRect(); const s0 = stage.getBoundingClientRect();
        const x = r.left - s0.left + r.width / 2 + e.dx; const y = r.top - s0.top + r.height / 2 + e.dy;
        cur.to(c, { autoAlpha: 1, duration: 0.2 }, e.t - e.d);
        cur.to(c, { x, duration: e.d, ease: 'power2.inOut' }, e.t - e.d);
        cur.to(c, { y, duration: e.d, ease: 'sine.inOut' }, e.t - e.d);
        if (e.click) {
          k.sound(e.t, 'click');
          const ring = h('div.ring'); front.append(ring);
          cur.to(c, { scale: 0.8, duration: 0.09, ease: 'power2.out' }, e.t); cur.to(c, { scale: 1, duration: 0.22, ease: 'back.out(3)' }, e.t + 0.09);
          cur.set(ring, { x, y }, 0); cur.fromTo(ring, { opacity: 0.4, scale: 0.2 }, { opacity: 0, scale: 1, duration: 0.5, ease: 'power2.out', immediateRender: false }, e.t + 0.03);
        }
      }
    }
    const master = gsap.timeline({ paused: true });
    for (const part of [tl, cam, cur]) { part.seek(0, false); part.paused(false); master.add(part, 0); }
    master.seek(0, false);

    /* Work out when each line is spoken. If the voices need longer than the picture
       gives them, the picture waits at the hold point before the next line. */
    const dur = k.voice ?? {}; const waits = []; let out = 0; let free = 0; let prev = 0; let who = null;
    const spoken = [...k.lines].sort((a, b) => a.t - b.t).map((l) => {
      const natural = out + (l.t - prev); const gap = who === null ? 0 : who === l.who ? 0.22 : 0.34;
      const start = Math.max(natural, free + gap); const extra = start - natural;
      if (extra > 0.001) { const inside = k.holds.filter((x) => x > prev + 0.05 && x < l.t); waits.push({ at: inside.length ? inside[inside.length - 1] : l.t - 0.02, len: extra }); }
      const d = dur[`${l.who}|${l.text}`] ?? l.text.split(' ').length * 0.36 + 0.2;
      out = start; prev = l.t; free = start + d; who = l.who;
      return { ...l, start: +start.toFixed(3), d: +d.toFixed(3) };
    });
    const tail = free + 0.7 - (out + (duration - prev)); if (tail > 0) waits.push({ at: k.holds.filter((x) => x > prev).pop() ?? duration - 0.5, len: tail });
    waits.sort((a, b) => a.at - b.at);
    const toFilm = (t) => t + waits.reduce((n, w) => n + (w.at < t ? w.len : 0), 0);
    const toPicture = (f) => { let t = f; for (const w of waits) { if (t <= w.at) break; t = Math.max(w.at, t - w.len); } return t; };
    const total = duration + waits.reduce((n, w) => n + w.len, 0);
    const drift = (f) => gsap.set(glow, { x: Math.sin(f * 0.22) * 260, y: Math.cos(f * 0.17) * 60, scale: 1 + Math.sin(f * 0.13) * 0.06 });
    const level = (f) => { const l = spoken.find((x) => f >= x.start && f < x.start + x.d); const e = l && k.levels?.[`${l.who}|${l.text}`]; if (!e) return 0; const i = (f - l.start) * 25; const a = Math.floor(i); return (+(e[a] ?? 0) * (1 - i + a) + +(e[a + 1] ?? 0) * (i - a)) / 9; };
    const speak = (f) => { const last = spoken.findLast((l) => f >= l.start); meter.style.color = last?.who === 'm' ? T.t2 : T.ct; bars.forEach((b, i) => { b.style.transform = `scaleY(${0.14 + 0.86 * level(f - Math.abs(i - 2) * 0.05) * [0.6, 0.85, 1, 0.8, 0.55][i]})`; }); };
    return {
      duration: total, toFilm, lines: spoken, waits,
      captions: k.caps.map(([t, x]) => [+toFilm(t).toFixed(2), x]),
      sounds: k.sounds.map((x) => ({ kind: x.kind, t: +toFilm(x.t).toFixed(3) })),
      seek: (f) => { master.seek(toPicture(f), false); drift(f); speak(f); },
      seekPicture: (t) => { stage.classList.add('plain'); master.seek(t, false); drift(t); }, // stills leave out the captions and pointer
    };
  };
  return k;
}

/* ── shared product pieces ───────────────────────────────────────── */
export function win({ x = 120, y = 70, w = 1360, h: hh = 780, name, tabs = [], on = 0, right }) {
  const tabEls = tabs.map((t, i) => h(`div.tab${i === on ? '.on' : ''}`, {}, t));
  const bar = h('div.bar', {}, h('div.logo', {}, h('i'), name), tabEls, h('div.sp'), right);
  const body = h('div', { style: { position: 'absolute', left: 0, right: 0, top: 78, bottom: 0, overflow: 'hidden' } });
  const el = h('div.win', { style: { left: x, top: y, width: w, height: hh } }, bar, body);
  return { el, body, bar, tabs: tabEls };
}
export { gsap };
