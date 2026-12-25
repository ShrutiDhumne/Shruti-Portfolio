import { h, S, icon, av, win, T } from '../lib/kit.js';

const FIRST = 'Ada Bram Cleo Dario Edda Finn Greta Hugo Iris Jonas Kaya Lena Milo Nadia Otis Petra Quinn Rosa Silas Tess Uma Viktor Wren Yara Zane Asa Birgit Cato Dora Emil Flora Gil Hedy Ivo'.split(' ');
const LAST = 'Alder Birch Calloway Dunn Ellery Fenwick Garrow Hale Ivers Jessop Kerr Lowell Marsh Nash Orton Pryce Rook Sable Thorne Underhill Vance Wilde Yates Zeller'.split(' ');
const NAMES = FIRST.map((f, i) => `${f} ${LAST[(i * 7 + 3) % LAST.length]}`);
const JOBS = ['Nurse', 'Driver', 'Care worker', 'Front desk'];
const clock = (m) => `${Math.floor(m / 60)}:${String(Math.floor(m % 60)).padStart(2, '0')}`;

export default function build(k, s) {
  const { tl } = k; k.stills = [8.2, 11.7, 14.9];
  const w = win({ name: 'Compliance Screening', tabs: ['Monthly run', 'Files', 'Staff'], right: h('span', { style: { color: 'var(--t)' } }, 'March') });
  k.add(w.el); k.rise(w.el, s - 0.25);
  const tab = (t, i) => w.tabs.forEach((e, j) => tl.set(e, { className: j === i ? 'tab on' : 'tab' }, t));

  /* the run: a clock on the left, names on the right */
  const run = h('div.abs', { style: { inset: '0' } }); w.body.append(run);
  const now = h('div.num', { style: { fontWeight: 700, fontSize: 104, letterSpacing: '-.05em', lineHeight: 1 } }, '5:59');
  const state = h('span.pill', { style: { marginTop: 26 } }, h('span', {}, 'Waiting'));
  const done = h('span.num', {}, '0'); const bar = h('i', { style: { display: 'block', height: '100%', borderRadius: 5, background: T.c, transformOrigin: '0 50%' } });
  const left = h('div.abs', { style: { left: 0, top: 0, bottom: 0, width: 470, padding: '44px 44px', borderRight: '1px solid var(--line)' } },
    h('div.label', { style: { marginBottom: 14 } }, '1 March'), now, state,
    h('div', { style: { position: 'absolute', left: 44, right: 44, bottom: 46 } }, h('div.row', { style: { alignItems: 'baseline', gap: 10 } }, h('span', { style: { fontWeight: 700, fontSize: 52, letterSpacing: '-.035em' } }, done), h('span.t2', {}, 'of 2,000 checked')), h('div', { style: { height: 10, borderRadius: 5, background: 'var(--fill)', marginTop: 18, overflow: 'hidden' } }, bar)));
  const RH = 78; const VIS = 9; const N = NAMES.length;
  const roll = h('div.abs', { style: { left: 0, right: 0, top: 0 } });
  const right = h('div', { style: { position: 'absolute', left: 470, right: 0, top: 0, bottom: 0, overflow: 'hidden' } }, roll); run.append(left, right);
  const ticks = NAMES.map((n, i) => {
    const ok = h('span.pill.good', { style: { position: 'absolute', right: 0, top: 0 } }, icon('check', 24, 'currentColor', 2.8), 'Clear'); const wait = h('span.pill', { style: { position: 'absolute', right: 0, top: 0 } }, 'Queued');
    roll.append(h('div.row', { style: { height: RH, margin: '0 40px', borderBottom: '1px solid var(--line)', gap: 24 } }, h('span', { style: { fontWeight: 600, width: 330 } }, n), h('span.t2', { style: { fontSize: 24 } }, JOBS[(i * 5) % 4]), h('div', { style: { position: 'relative', marginLeft: 'auto', height: 40, width: 130 } }, wait, ok)));
    return { ok, wait };
  });
  k.gsap.set(ticks.map((x) => x.ok), { autoAlpha: 0 }); k.gsap.set(bar, { scaleX: 0 });
  k.show([left, right], s + 0.2, { stagger: 0.1 });
  k.cap(s + 0.5, 'Two thousand names, *every month*');
  k.say(0.7, 'm', "We have to check two thousand names against a government list. Every single month!", "Stressed and exasperated, voice rising on 'every single month', really feeling the weight of it.");
  const go = s + 2.1; k.hold(s + 1.9);
  k.call(go, () => { now.textContent = '6:00'; state.className = 'pill good'; state.firstChild.textContent = 'Running'; }, () => { now.textContent = '5:59'; state.className = 'pill'; state.firstChild.textContent = 'Waiting'; });
  tl.fromTo(state, { scale: 1 }, { scale: 1.07, duration: 0.14, yoyo: true, repeat: 1, transformOrigin: '0 50%', immediateRender: false }, go);
  k.sound(go, 'soft'); k.cap(go + 0.1, 'It starts by itself, *at six in the morning*');
  k.say(go, 'w', 'On the first, at six in the morning, it starts all by itself!'); k.hold(go + 0.9);

  const g = go + 1.2; const D = 3.4;
  k.say(g + 0.3, 'w', 'It looks up every name, one at a time.'); k.cap(g + 0.4, 'Every name, *one at a time*');
  tl.to(roll, { y: -(N - VIS) * RH, duration: D, ease: 'power1.inOut' }, g);
  const at = (i) => { const p = i / (N - 1); return p < 0.5 ? Math.sqrt(p / 2) : 1 - Math.sqrt((1 - p) / 2); };
  ticks.forEach((x, i) => { tl.to(x.wait, { autoAlpha: 0, duration: 0.08 }, g + at(i) * D); tl.fromTo(x.ok, { autoAlpha: 0, x: 10 }, { autoAlpha: 1, x: 0, duration: 0.2, immediateRender: false }, g + at(i) * D + 0.04); });
  k.count(done, g, 0, 2000, { d: D + 0.1, e: 'power1.inOut' }); tl.to(bar, { scaleX: 1, duration: D + 0.1, ease: 'power1.inOut' }, g);
  const m = { v: 360 }; tl.to(m, { v: 435, duration: D + 0.1, ease: 'power1.inOut', onUpdate: () => { if (m.v > 360.01) now.textContent = clock(m.v); } }, g);

  /* the files */
  const b = g + D + 0.6; tab(b, 1); k.hide(run, b, { d: 0.22, y: 0 }); k.hold(b - 0.15);
  const files = h('div.abs', { style: { inset: '0', padding: '30px 40px' } }); w.body.append(files); k.show(files, b + 0.2, { y: 0, d: 0.2 });
  files.append(h('div.row', { style: { gap: 18, marginBottom: 24 } }, icon('folder', 44, T.ct), h('span', { style: { fontWeight: 700, fontSize: 32, letterSpacing: '-.02em' } }, 'March checks'), h('span.t2', { style: { marginLeft: 'auto' } }, '2,000 files')));
  const grid = h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 } }); files.append(grid);
  const docs = NAMES.slice(0, 12).map((n) => { const d = h('div.panel', { style: { height: 172, padding: '22px 22px' } }, h('div.row', { style: { justifyContent: 'space-between' } }, h('div', { style: { width: 50, height: 60, borderRadius: 9, background: T.tint, color: T.ct, display: 'grid', placeItems: 'center', fontWeight: 700, fontSize: 17 } }, 'PDF'), icon('check', 30, T.good, 2.6)), h('div', { style: { fontWeight: 600, fontSize: 24, marginTop: 18, whiteSpace: 'nowrap' } }, n)); grid.append(d); return d; });
  k.show(docs, b + 0.35, { stagger: 0.06, y: 24 });
  k.cap(b + 0.4, 'A PDF for *every person*');
  k.say(b - 0.05, 'm', "Okay, but how do I prove we checked?", "Anxious, worried about getting in trouble."); k.say(b + 1.0, 'w', 'There’s a PDF for every person, in a folder for that month!'); k.hold(b + 1.6);

  /* the staff board */
  const c = b + 2.8; tab(c, 2); k.hide(files, c, { d: 0.22, y: 0 }); k.hold(c - 0.15);
  const R = [['nora', 'Nora Quinn', 'Nurse', 1], ['sam', 'Sam Orton', 'Driver', 1], ['ines', 'Ines Marsh', 'Care worker', 0], ['arjun', 'Arjun Vale', 'Front desk', 1], ['owen', 'Owen Frost', 'Care worker', 1]];
  const G = '84px 1fr 1fr 360px'; const board = h('div.abs', { style: { inset: '0' } }); w.body.append(board); k.show(board, c + 0.2, { y: 0, d: 0.2 });
  board.append(h('div.label', { style: { display: 'grid', gridTemplateColumns: G, position: 'absolute', left: 40, right: 40, top: 14, height: 62, alignItems: 'center' } }, h('span'), h('span', {}, 'Name'), h('span', {}, 'Job'), h('span', {}, 'Last checked')));
  const big = { position: 'absolute', left: 0, height: 48, fontSize: 25 };
  R.forEach(([id, n, job, worked], i) => {
    const old = h('span.pill', { style: big }, '1 February'); const neu = worked ? h('span.pill.good', { style: big }, icon('check', 26, 'currentColor', 2.8), '1 March') : h('span.pill.warn', { style: big }, '1 February, to retry');
    const r = h('div', { style: { display: 'grid', gridTemplateColumns: G, alignItems: 'center', position: 'absolute', left: 40, right: 40, top: 76 + i * 118, height: 118, borderTop: '1px solid var(--line)' } }, av(id, 58), h('span', { style: { fontWeight: 600, fontSize: 29 } }, n), h('span.t2', {}, job), h('div', { style: { position: 'relative', height: 48 } }, old, neu)); board.append(r);
    const t = c + 0.9 + i * 0.16; tl.to(old, { autoAlpha: 0, y: -14, duration: 0.18 }, t); tl.fromTo(neu, { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }, t + 0.12);
  });
  k.cap(c + 0.5, 'It only says checked *when it was checked*');
  k.say(c - 0.05, 'm', "And what if one of them fails?", "Nervous, expecting the worst."); k.say(c + 1.2, 'w', 'That person’s record stays as it was. It never says checked when it wasn’t!'); k.hold(c + 2.1);

  /* the folder lands in chat */
  const d = c + 3.0;
  const note = h('div.float.row', { style: { position: 'absolute', left: 400, top: 330, width: 800, height: 190, padding: '0 40px', gap: 30 } }, h('div', { style: { width: 100, height: 100, borderRadius: 26, background: T.c, display: 'grid', placeItems: 'center', flex: 'none' } }, icon('folder', 58, '#fff', 1.9)), h('div', {}, h('div', { style: { fontWeight: 700, fontSize: 36, letterSpacing: '-.025em' } }, 'March checks are done'), h('div.t2', { style: { marginTop: 6 } }, 'Here’s the folder. ', h('span', { style: { color: T.ct, fontWeight: 600 } }, 'Open it'))), h('div.num.t2', { style: { position: 'absolute', right: 32, top: 26, fontSize: 24 } }, '7:15'));
  k.add(note); tl.to(w.el, { opacity: 0.3, duration: 0.4 }, d); tl.fromTo(note, { autoAlpha: 0, y: 60, scale: 0.96 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.55, ease: 'power4.out' }, d + 0.05); k.sound(d + 0.1, 'soft');
  k.cap(d + 0.2, 'And the folder is *in your chat*');
  k.say(d + 0.2, 'w', 'And by quarter past seven, the folder is in your chat!'); k.hold(d + 1.6);
  return d + 2.0;
}
