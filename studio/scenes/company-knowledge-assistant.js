import { h, S, icon, av, win, T, mix } from '../lib/kit.js';

const C = T.c; const TINT = T.tint;
const ASKERS = [
  { who: 'leo', q: 'What’s our refund rule?', x: 90, y: 110 },
  { who: 'talia', q: 'Do we do refunds?', x: 1510, y: 84, right: 1 },
  { who: 'sam', q: 'Refund policy??', x: 70, y: 400 },
  { who: 'ines', q: 'Quick one: refunds?', x: 1530, y: 380, right: 1 },
  { who: 'owen', q: 'How long do people have for a refund?', x: 360, y: 676 },
];

export default function build(k, s) {
    k.stills = [11.2, 15.3, 19.2];
    const { tl } = k;
    /* everyone asks the same thing */
    const boss = h('div', { style: { position: 'absolute', left: 690, top: 300, width: 220, textAlign: 'center' } }, av('hana', 220, { borderRadius: '50%', boxShadow: '0 0 0 10px var(--win), 0 40px 60px -20px rgba(20,32,48,.45)' }));
    k.add(boss); k.pop(boss, s - 0.05);
    const badge = h('div.num', { style: { position: 'absolute', left: 868, top: 288, width: 84, height: 84, borderRadius: '50%', background: C, color: '#fff', display: 'grid', placeItems: 'center', fontWeight: 850, fontSize: 46, boxShadow: '0 0 0 8px var(--bg)' } }, '1');
    k.add(badge); k.pop(badge, s + 0.45, { from: 0.1 });
    const asks = ASKERS.map((a, i) => {
      const bubble = h('div', { style: { background: T.win, borderRadius: 20, padding: '18px 26px 20px', fontWeight: 700, fontSize: 30, letterSpacing: '-.01em', boxShadow: '0 24px 44px -20px rgba(20,32,48,.45)', whiteSpace: 'nowrap' } }, a.q);
      const kids = [av(a.who, 104, { borderRadius: '50%', boxShadow: '0 0 0 6px var(--win)' }), bubble];
      const g = h('div.row', { style: { position: 'absolute', top: a.y, ...(a.right ? { right: 1600 - a.x } : { left: a.x }), gap: 18, alignItems: 'flex-end' } }, a.right ? kids.reverse() : kids);
      k.add(g); const t = s + 0.3 + i * 0.4;
      tl.fromTo(g, { autoAlpha: 0, scale: 0.92, y: 16, transformOrigin: a.right ? '100% 100%' : '0 100%' }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.5, ease: 'power3.out' }, t);
      if (i) k.call(t + 0.1, () => { badge.textContent = i + 1; }, () => { badge.textContent = i; });
      tl.to(boss, { keyframes: { y: [0, 5, 0] }, duration: 0.34, ease: 'power1.inOut' }, t + 0.08);
      return g;
    });
    k.cap(s + 0.4, 'Five people, *the same question*');
    k.say(0.7, 'm', "Five people asked me about refunds today. Five!", "Exasperated, overwhelmed, half laughing at how silly it is."); k.hold(s + 2.6);

    /* one place to ask */
    const a = s + 3.3;
    const w = win({ name: 'Company Knowledge', tabs: ['Ask', 'Pages', 'Open questions'], c: C, right: av('leo', 50) });
    k.add(w.el); k.rise(w.el, a); k.capOut(a - 0.1);
    asks.forEach((g, i) => { const e = ASKERS[i]; tl.to(g, { x: e.right ? 860 - e.x : 620 - e.x, y: 200 - e.y, scale: 0.2, autoAlpha: 0, duration: 0.5, ease: 'power3.in' }, a + i * 0.03); });
    tl.to([boss, badge], { autoAlpha: 0, scale: 0.7, duration: 0.3, ease: 'power2.in' }, a + 0.05);
    const q = h('span', {}); const caret = h('i', { style: { display: 'inline-block', width: 4, height: 42, background: C, marginLeft: 4, borderRadius: 2 } });
    const bar = h('div.row', { style: { position: 'absolute', left: 120, right: 120, top: 40, height: 104, borderRadius: 18, padding: '0 34px', gap: 24, background: T.win, boxShadow: `inset 0 0 0 2px ${T.ct}`, fontSize: 34, fontWeight: 650 } }, icon('search', 44, T.ct, 2.4), h('div.row', {}, q, caret)); w.body.append(bar);
    const Q1 = 'What’s our refund rule?'; const Q2 = 'Do we ship to Norway?';
    const typer = (t, text, d) => { const st = { n: 0 }; tl.fromTo(st, { n: 0 }, { n: text.length, duration: d, ease: 'none', immediateRender: false, onUpdate: () => { q.textContent = text.slice(0, Math.round(st.n)); } }, t); };
    typer(a + 0.75, Q1, 0.75);
    const words = (text, size, top) => { const box = h('div.abs', { style: { left: 124, right: 124, top, fontWeight: 780, fontSize: size, letterSpacing: '-.025em', lineHeight: 1.14 } }); const sp = text.split(' ').map((x) => { const e = h('span', { style: { display: 'inline-block', marginRight: '.24em' } }, x); box.append(e); return e; }); w.body.append(box); return { box, sp }; };
    const A1 = words('30 days from the first payment. After that, offer a pause instead.', 50, 200);
    tl.fromTo(A1.sp, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.055, ease: 'power2.out' }, a + 1.75);
    const chipRow = h('div.row', { style: { position: 'absolute', left: 124, top: 392, gap: 18 } }); w.body.append(chipRow);
    const chips = [['phone', 'Team call, 4 March'], ['file', 'Handbook, page 6'], ['chat', 'Support chat, 11 February']].map(([ic, t], i) => { const c = h('div.row', { style: { height: 72, padding: '0 24px 0 19px', gap: 12, borderRadius: 20, background: TINT, color: T.ct, fontWeight: 700, fontSize: 27 } }, icon(ic, 34, T.ct, 2.3), t); chipRow.append(c); return c; });
    k.pop(chips, a + 2.75, { stagger: 0.12, from: 0.8 });
    k.cap(a + 0.6, 'An answer, and *where it came from*');
    k.say(a + 0.2, 'w', 'Let them ask this instead! It answers, and it shows where the answer came from.'); k.say(a + 3.7, 'w', 'This part is from your team call in March!'); k.hold(a + 2.95, a + 4.9);
    const hov = a + 3.75; k.move(hov, chips[0], { d: 0.7 });
    tl.to(chips[0], { backgroundColor: C, color: '#ffffff', duration: 0.12 }, hov); tl.to(chips[0].querySelector('svg'), { stroke: '#ffffff', duration: 0.12 }, hov);
    const quote = h('div.row', { style: { position: 'absolute', left: 124, right: 124, top: 494, height: 164, borderRadius: 28, background: 'var(--fill)', padding: '0 34px', gap: 28 } }, av('hana', 96, { borderRadius: '50%' }), h('div', {}, h('div', { style: { fontWeight: 700, fontSize: 36, letterSpacing: '-.01em' } }, '“So we give people thirty days, then we offer the pause.”'), h('div.row.t2', { style: { gap: 10, fontSize: 27, marginTop: 8 } }, icon('play', 28, T.ct, 2.6), 'Hana, 12 minutes into the call')));
    w.body.append(quote); tl.fromTo(quote, { autoAlpha: 0, y: -26, scale: 0.96, transformOrigin: '12% 0' }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.4, ease: 'power3.out' }, hov + 0.12);

    /* it admits what it does not know */
    const b = a + 5.8; k.leave(b - 0.1);
    k.hide([A1.box, chipRow, quote], b, { d: 0.22 }); typer(b + 0.25, Q2, 0.6);
    const A2 = words('I don’t know yet.', 64, 226); tl.fromTo(A2.sp, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.3, stagger: 0.08, ease: 'power2.out' }, b + 1.15);
    const sub = h('div.t2', { style: { position: 'absolute', left: 126, top: 322, fontSize: 31 } }, 'Nobody has written this down.'); w.body.append(sub); k.show(sub, b + 1.6);
    const todo = h('div.row', { style: { position: 'absolute', left: 124, right: 124, top: 430, height: 176, borderRadius: 28, padding: '0 36px', gap: 30, boxShadow: `inset 0 0 0 2px ${T.line}` } }, h('div', { style: { width: 60, height: 60, borderRadius: 18, boxShadow: `inset 0 0 0 3px ${T.ct}`, flex: 'none' } }), h('div', {}, h('div', { style: { fontWeight: 750, fontSize: 38 } }, 'Do we ship to Norway?'), h('div.t2', { style: { fontSize: 29, marginTop: 2 } }, 'Added to the open questions')), h('div.row', { style: { marginLeft: 'auto', gap: 16, fontWeight: 650, fontSize: 29 } }, 'Waiting on Hana', av('hana', 72, { borderRadius: '50%' })));
    w.body.append(todo); k.show(todo, b + 2.0, { y: 70 });
    k.cap(b + 0.9, 'If it doesn’t know, *it says so*');
    k.say(b - 0.2, 'm', "Okay, but what if there’s no answer?", "A little worried and doubtful."); k.say(b + 1.2, 'w', 'It says so! And the question goes on a list for someone to answer.'); k.hold(b + 3.4);

    /* a new decision rewrites the page */
    const c = b + 4.1;
    tl.set(w.tabs[0], { className: 'tab' }, c); tl.set(w.tabs[1], { className: 'tab on' }, c);
    k.hide([A2.box, sub, todo, bar], c, { d: 0.22 });
    const doc = h('div.abs', { style: { left: 124, top: 60, width: 1112 } }); w.body.append(doc);
    const old = h('span', { style: { position: 'relative', display: 'inline-block' } }, '30 days'); const neu = h('span', { style: { display: 'inline-block', color: T.ct, whiteSpace: 'nowrap' } }, '45 days');
    const gap = h('span', { style: { display: 'inline-block', width: 0, overflow: 'visible', whiteSpace: 'nowrap', verticalAlign: 'baseline' } }, neu);
    doc.append(h('div.row', { style: { gap: 16, marginBottom: 26 } }, h('span.pill', { style: { background: TINT, color: T.ct } }, 'Money'), h('span.pill', {}, 'Page 6')), h('div', { style: { fontWeight: 820, fontSize: 66, letterSpacing: '-.035em', lineHeight: 1 } }, 'Refunds'), h('div', { style: { fontSize: 40, lineHeight: 1.5, marginTop: 30, fontWeight: 550, letterSpacing: '-.012em' } }, 'Money back within ', old, ' ', gap, h('br'), 'of the first payment. After that, offer a pause.'));
    k.show(doc, c + 0.24, { y: 30, d: 0.4 });
    const msg = h('div.float.row', { style: { position: 'absolute', left: 124, top: 494, padding: '26px 38px 26px 28px', gap: 24, borderRadius: 30 } }, av('hana', 100, { borderRadius: '50%' }), h('div', {}, h('div.t2', { style: { fontSize: 27, fontWeight: 600 } }, 'Hana in the team chat, just now'), h('div', { style: { fontWeight: 750, fontSize: 34, letterSpacing: '-.015em', marginTop: 2 } }, 'Decided: 45 days for refunds from today.')));
    w.body.append(msg); tl.fromTo(msg, { autoAlpha: 0, x: -160, scale: 0.9 }, { autoAlpha: 1, x: 0, scale: 1, duration: 0.55, ease: 'back.out(1.4)' }, c + 0.75);
    const ow = old.offsetWidth; const oh = old.offsetHeight; const nw = neu.offsetWidth;
    const st = S(`<svg viewBox="0 0 ${ow} ${oh}" width="${ow + 8}" height="${oh}" style="position:absolute;left:-4px;top:0;overflow:visible" preserveAspectRatio="none"><path d="M0 ${oh * 0.54}H${ow}" fill="none" stroke="${T.bad}" stroke-width="5" stroke-linecap="round"/></svg>`); old.append(st);
    k.gsap.set(st, { autoAlpha: 0 }); tl.set(st, { autoAlpha: 1 }, c + 1.7); k.draw(st.firstElementChild, c + 1.7, { d: 0.3, e: 'power2.in' });
    tl.to(gap, { width: nw + 14, duration: 0.4, ease: 'power3.inOut' }, c + 1.95); tl.fromTo(neu, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, c + 2.1);
    k.cap(c + 0.5, 'Decide something new, and *the page updates*');
    k.say(c + 0.5, 'm', "Oh no, we just changed refunds to forty five days!", "Worried, he just remembered something important. Low voice, talking quickly."); k.say(c + 2.2, 'w', 'Then the page changes too!'); k.hold(c + 1.6, c + 3.4);

    /* and people see what is theirs */
    const d = c + 4.0;
    k.hide([doc, msg], d, { d: 0.22 });
    const seg = h('div.row', { style: { position: 'absolute', left: 124, top: 48, height: 92, borderRadius: 18, background: 'var(--fill)', padding: 8 } }); w.body.append(seg);
    const thumb = h('div', { style: { position: 'absolute', left: 266, top: 8, width: 210, height: 76, borderRadius: 12, background: C } }); seg.append(h('span', { style: { width: 258, paddingLeft: 32, fontWeight: 650, fontSize: 32, color: 'var(--t2)' } }, 'Answer as'), thumb);
    const segs = ['Support', 'Owner'].map((t, i) => { const e = h('span', { style: { position: 'relative', width: 210, textAlign: 'center', fontWeight: 750, fontSize: 32, color: i ? T.t : '#ffffff' } }, t); seg.append(e); return e; });
    const pages = [['Refunds', 1], ['Price list', 1], ['Supplier contracts', 0], ['Salaries', 0]].map(([t, open], i) => {
      const lock = h('div', { style: { position: 'absolute', inset: '0', borderRadius: 28, background: 'var(--fill)', display: 'flex', alignItems: 'center', gap: 24, padding: '0 36px', color: 'var(--t2)' } }, icon('lock', 60, 'currentColor', 2.1), h('div', {}, h('div', { style: { fontWeight: 750, fontSize: 36 } }, 'Hidden'), h('div', { style: { fontSize: 27 } }, 'Support can’t see this')));
      const p = h('div', { style: { position: 'absolute', left: 124 + (i % 2) * 566, top: 190 + Math.floor(i / 2) * 226, width: 546, height: 204, borderRadius: 28, background: T.win, boxShadow: `inset 0 0 0 2px ${T.line}`, display: 'flex', alignItems: 'center', gap: 24, padding: '0 36px' } }, h('div', { style: { width: 92, height: 92, borderRadius: 26, background: TINT, display: 'grid', placeItems: 'center' } }, icon('file', 52, T.ct, 2.1)), h('div', { style: { fontWeight: 750, fontSize: 38, letterSpacing: '-.01em' } }, t), open ? null : lock);
      w.body.append(p); return { p, lock: open ? null : lock };
    });
    k.show(seg, d + 0.24); k.show(pages.map((p) => p.p), d + 0.32, { stagger: 0.06 });
    const f = d + 1.75; k.click(f, segs[1], { d: 0.8 });
    tl.to(thumb, { x: 210, duration: 0.35, ease: 'power3.inOut' }, f); tl.to(segs[0], { color: T.t, duration: 0.2 }, f + 0.08); tl.to(segs[1], { color: '#ffffff', duration: 0.2 }, f + 0.08);
    pages.filter((p) => p.lock).forEach((p, i) => { tl.to(p.lock, { autoAlpha: 0, scale: 1.06, duration: 0.25 }, f + 0.25 + i * 0.12); tl.fromTo(p.p, { scale: 1 }, { scale: 1.04, duration: 0.14, yoyo: true, repeat: 1, immediateRender: false }, f + 0.25 + i * 0.12); });
    k.cap(d + 0.4, 'People only see *what they should*');
    k.say(d - 0.1, 'm', "Hang on. Can everyone see everything?", "Alarmed and worried, lowering his voice."); k.say(d + 0.9, 'w', 'No! Support sees what support should see. You see the rest.'); k.hold(d + 0.88, d + 3.2);
    return d + 3.5;
}
