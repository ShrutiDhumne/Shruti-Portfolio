import { h, S, icon, win, T } from '../lib/kit.js';
import { INK, mug, steam } from '../lib/art.js';

const button = (x, y, z) => `<g transform="translate(${x} ${y}) scale(${z})"><rect x="-82" y="-27" width="164" height="54" rx="14" fill="${INK}"/><text x="0" y="9" text-anchor="middle" font-family="Geist" font-weight="600" font-size="24" fill="#fff">Shop now</text></g>`;
const SCENES = [
  { line: 'Cold again?', bg: '#a9c3de', dark: '#7d9dbf', art: (w, hh) => mug(w / 2 - 8, hh / 2 + 14, 1.1, '#fff') },
  { line: 'This one stays hot.', bg: '#eac27a', dark: '#cf9b45', art: (w, hh) => steam(w / 2 - 4, hh / 2 - 64, 0.85) + mug(w / 2 - 8, hh / 2 + 26, 1.1, '#b5316b') },
  { line: 'Get yours today.', bg: '#a5cfba', dark: '#74ab91', art: (w, hh) => (w > 320 ? mug(116, hh / 2 + 6, 0.92, '#fff') + button(252, hh / 2 + 6, 0.8) : mug(w / 2 - 8, hh / 2 - 20, 1.1, '#fff') + button(w / 2, hh / 2 + 130, 1.1)) },
];
let gid = 0;
const frame = (i, w, hh) => { const id = `g${gid += 1}`; return S(`<svg viewBox="0 0 ${w} ${hh}" width="${w}" height="${hh}" style="display:block"><defs><radialGradient id="${id}" cy=".42"><stop offset="0" stop-color="${SCENES[i].bg}"/><stop offset="1" stop-color="${SCENES[i].dark}"/></radialGradient></defs><rect width="${w}" height="${hh}" fill="url(#${id})"/><ellipse cx="${w / 2}" cy="${hh * 0.86}" rx="${w * 0.36}" ry="12" fill="#000" opacity=".1"/>${SCENES[i].art(w, hh)}</svg>`); };
const TONES = [['#a9c3de', '#fff'], ['#eac27a', '#b5316b'], ['#a5cfba', '#fff'], ['#cdbfe6', '#5b46d0'], ['#e8b8a2', '#c44d17'], ['#d5d9de', '#1f6fd1']];

export default function build(k, s) {
  const { tl } = k; k.stills = [12.7, 17.8, 20.6];
  const w = win({ name: 'Automatic Ads', tabs: ['Brief', 'Scenes', 'Finished ad', 'Queue'] });
  k.add(w.el); k.rise(w.el, s - 0.25);
  const tab = (t, i) => w.tabs.forEach((e, j) => tl.set(e, { className: j === i ? 'tab on' : 'tab' }, t));

  /* the brief */
  const brief = h('div.abs', { style: { left: 280, top: 40, width: 800 } }); w.body.append(brief);
  const L3 = [['What are you selling?', 'A mug that keeps coffee hot'], ['How should it feel?', 'Warm, a little funny'], ['How long?', '20 seconds']];
  const vals = L3.map(() => h('span', {}));
  const fields = L3.map(([a], i) => h('div', { style: { marginBottom: 24 } }, h('div.label', { style: { marginBottom: 10 } }, a), h('div.row', { style: { height: 76, borderRadius: 14, boxShadow: 'inset 0 0 0 2px var(--line)', padding: '0 24px', fontWeight: 600, fontSize: 29 } }, vals[i])));
  const make = h('span.btn', { style: { width: 220 } }, 'Make the ad');
  brief.append(h('div', { style: { fontWeight: 700, fontSize: 40, letterSpacing: '-.03em', marginBottom: 28 } }, 'New ad'), ...fields, make);
  k.show([...brief.children], s + 0.2, { stagger: 0.07 });
  L3.forEach(([, v], i) => k.type(vals[i], s + 0.75 + i * 0.55, v, { d: 0.5 }));
  k.cap(s + 0.5, 'It starts with *three lines*');
  k.say(0.7, 'm', "I need a new video ad by tomorrow, and all I have is three lines!", "Stressed and worried, running out of time, talking fast."); k.say(s + 1.0, 'w', 'That’s enough! What you’re selling, how it should feel, and how long.'); k.hold(s + 2.5);
  const a = s + 3.5; k.click(a, make, { d: 0.7 });

  /* the script becomes three scenes */
  tab(a + 0.15, 1); k.hide(brief, a + 0.12, { d: 0.22, y: 0 }); k.leave(a + 0.5);
  const cards = SCENES.map((sc, i) => {
    const f = frame(i, 400, 300); const pct = h('span.num', {}, 'Writing'); const pill = h('span.pill', { style: { marginLeft: 'auto' } }, pct); const words = h('span', {});
    const art = h('div.abs', { style: { inset: '0' } }, f); const fill = h('i', { style: { display: 'block', height: '100%', borderRadius: 4, background: T.c, transformOrigin: '0 50%' } });
    const c = h('div.panel', { style: { position: 'absolute', left: 34 + i * 438, top: 40, width: 416, padding: 8 } }, h('div', { style: { position: 'relative', height: 300, borderRadius: 11, overflow: 'hidden', background: 'var(--fill)' } }, art), h('div', { style: { padding: '22px 14px 18px' } }, h('div.row', {}, h('span.t2', { style: { fontSize: 23 } }, `Scene ${i + 1}`), pill), h('div', { style: { fontWeight: 600, fontSize: 29, height: 40, marginTop: 14, letterSpacing: '-.015em' } }, words), h('div', { style: { height: 8, borderRadius: 4, background: 'var(--fill)', marginTop: 20, overflow: 'hidden' } }, fill)));
    w.body.append(c); k.gsap.set(art, { clipPath: 'inset(0% 100% 0% 0%)' }); k.gsap.set(fill, { scaleX: 0 });
    return { c, art, pct, pill, words, fill, sc };
  });
  k.show(cards.map((x) => x.c), a + 0.35, { stagger: 0.1 });
  cards.forEach((x, i) => k.type(x.words, a + 0.8 + i * 0.4, x.sc.line, { d: 0.45 }));
  k.cap(a + 0.6, 'It writes *the script*'); k.say(a + 0.5, 'w', 'It writes the script and splits it into scenes.'); k.hold(a + 2.1);

  const g = a + 2.4;
  const grow = (i, t, from, to, d) => { const st = { v: from }; tl.fromTo(st, { v: from }, { v: to, duration: d, ease: 'none', immediateRender: false, onUpdate: () => { cards[i].art.style.clipPath = `inset(0% ${100 - st.v}% 0% 0%)`; cards[i].fill.style.transform = `scaleX(${st.v / 100})`; cards[i].pct.textContent = st.v >= 100 ? 'Ready' : st.v > 0 ? `${Math.round(st.v)}%` : 'Writing'; cards[i].pill.className = st.v >= 100 ? 'pill good' : 'pill'; } }, t); };
  grow(0, g, 0, 100, 1.5); grow(2, g + 0.2, 0, 100, 2.6); grow(1, g + 0.1, 0, 64, 1.2); const bad = g + 1.35;
  k.cap(g + 0.1, 'Then it makes *every scene*'); k.say(g, 'w', 'Then it makes every scene!');
  k.call(bad, () => { cards[1].pct.textContent = 'Stopped'; cards[1].pill.className = 'pill bad'; }, () => { cards[1].pct.textContent = '64%'; cards[1].pill.className = 'pill'; }); k.sound(bad, 'low');
  k.say(bad + 0.1, 'm', "Oh no! One of the scenes just failed!", "Worried and alarmed, something went wrong at the worst moment. Low voice."); k.say(bad + 1.5, 'w', 'It picks up where it left off! The others don’t have to wait.'); k.hold(bad + 1.45);
  grow(1, bad + 1.6, 64, 100, 1.0); k.cap(bad + 1.6, 'If one stops, it *carries on from there*'); k.hold(bad + 2.8);

  /* voice, then the finished ad */
  const v = bad + 3.1;
  const wave = h('div.panel.row', { style: { position: 'absolute', left: 34, right: 34, bottom: 28, height: 104, padding: '0 28px', gap: 24 } }, icon('mic', 40, T.ct), h('span', { style: { fontWeight: 600, width: 100 } }, 'Voice'), h('div.row', { style: { gap: 7, flex: 1, height: 70 } }, Array.from({ length: 78 }, (_, i) => h('div', { style: { width: 7, height: 10 + 54 * Math.abs(Math.sin(i * 0.9) * Math.cos(i * 0.23)), borderRadius: 4, background: T.c } }))));
  w.body.append(wave); k.show(wave, v, { y: 40 }); tl.fromTo([...wave.lastChild.children], { scaleY: 0.1, opacity: 0.4 }, { scaleY: 1, opacity: 1, duration: 0.25, stagger: 0.015 }, v + 0.3);
  k.cap(v + 0.1, 'Adds a voice, and *cuts it together*'); k.say(v, 'w', 'It adds a voice and cuts it all together!'); k.hold(v + 1.8);
  const o = v + 2.1; tab(o, 2); k.hide([...cards.map((x) => x.c), wave], o, { d: 0.25, y: 0 });
  const PW = 286; const PH = 616;
  const fr = SCENES.map((sc, i) => h('div.abs', { style: { inset: '0' } }, frame(i, PW, PH), h('div.abs', { style: { left: 0, right: 0, top: 78, textAlign: 'center', fontWeight: 700, fontSize: 34, lineHeight: 1.1, letterSpacing: '-.03em', padding: '0 24px', color: INK } }, sc.line)));
  const segs = [0, 1, 2].map(() => h('i', { style: { display: 'block', height: '100%', borderRadius: 4, background: '#fff', transformOrigin: '0 50%' } }));
  const phone = h('div', { style: { position: 'absolute', left: 525, top: 30, width: PW + 24, height: PH + 24, borderRadius: 50, background: '#0c0f13', padding: 12, boxShadow: '0 0 0 1px var(--line), 0 30px 60px -24px var(--shade)' } }, h('div', { style: { position: 'relative', width: PW, height: PH, borderRadius: 39, overflow: 'hidden' } }, fr, h('div.row', { style: { position: 'absolute', left: 26, right: 26, top: 26, gap: 8 } }, segs.map((x) => h('div', { style: { flex: 1, height: 6, borderRadius: 3, background: 'rgba(12,15,19,.25)', overflow: 'hidden' } }, x)))));
  w.body.append(phone); k.gsap.set(fr.slice(1), { autoAlpha: 0 }); k.gsap.set(segs, { scaleX: 0 });
  k.show(phone, o + 0.2, { y: 60, d: 0.6 });
  [0, 1, 2].forEach((i) => { const t = o + 0.6 + i * 0.95; if (i) tl.to(fr[i], { autoAlpha: 1, duration: 0.25 }, t); tl.to(segs[i], { scaleX: 1, duration: 0.95, ease: 'none' }, t); });
  k.cap(o + 0.4, 'And that’s *a finished ad*'); k.say(o + 0.3, 'm', "No way! Is that really my new ad?", "Amazed and thrilled, can hardly believe it, smiling."); k.say(o + 1.4, 'w', 'It is! The finished ad is all yours.');

  /* and more than a hundred at once */
  const z = o + 3.7; k.hold(z - 0.15); tab(z, 3); k.hide(phone, z, { d: 0.22, y: 0 });
  const q = h('div.abs', { style: { left: 34, right: 34, top: 30 } }); w.body.append(q);
  const n = h('span.num', {}, '0'); q.append(h('div.row', { style: { gap: 12, marginBottom: 24 } }, h('span', { style: { fontWeight: 700, fontSize: 32, letterSpacing: '-.02em' } }, 'In progress'), h('span.pill.good', {}, n)));
  const COLS = 16; const cells = Array.from({ length: COLS * 7 }, (_, i) => { const [bg, fg] = TONES[(i * 5 + Math.floor(i / COLS) * 2) % 6]; const f = h('i', { style: { display: 'block', height: '100%', borderRadius: 3, background: T.c, transformOrigin: '0 50%' } }); const e = h('div', { style: { width: 68, height: 76, borderRadius: 11, background: 'var(--fill)', padding: 5 } }, h('div', { style: { height: 54, borderRadius: 7, overflow: 'hidden', background: bg } }, S(`<svg viewBox="0 0 58 54" width="58" height="54" style="display:block">${mug(26, 28, 0.24, fg)}</svg>`)), h('div', { style: { height: 5, borderRadius: 3, background: 'var(--line)', marginTop: 5, overflow: 'hidden' } }, f)); return { e, f, i }; });
  q.append(h('div', { style: { display: 'grid', gridTemplateColumns: `repeat(${COLS}, 68px)`, justifyContent: 'space-between', rowGap: 10 } }, cells.map((x) => x.e)));
  k.show(q, z + 0.2, { y: 0, d: 0.15 }); tl.fromTo(cells.map((x) => x.e), { autoAlpha: 0, scale: 0.8 }, { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.009, ease: 'power2.out' }, z + 0.25); k.count(n, z + 0.25, 0, COLS * 7, { d: 1.2 });
  cells.forEach(({ f, i }) => tl.fromTo(f, { scaleX: 0.06 + ((i * 37) % 50) / 100 }, { scaleX: 0.55 + ((i * 53) % 45) / 100, duration: 2.4, ease: 'none' }, z + 0.3));
  k.cap(z + 0.5, 'And *more than a hundred* at the same time'); k.say(z + 0.4, 'w', 'And more than a hundred can be in progress at the same time!'); k.hold(z + 2.7);
  return z + 2.9;
}
