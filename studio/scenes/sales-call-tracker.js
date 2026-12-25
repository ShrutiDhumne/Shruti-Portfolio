import { h, S, icon, av, win, T, mix } from '../lib/kit.js';

const C = T.c; const TINT = T.tint;
const CALLS = [
  { t: '10:00', who: 'nora', n: 'Nora Quinn', by: 'talia', b: 'Talia', st: 'Follow-up', k: 'warn', why: 'Talked for 35 minutes' },
  { t: '11:30', who: 'caleb', n: 'Caleb Stone', by: 'leo', b: 'Leo', st: 'No-show', k: 'bad', why: 'Leo waited 10 minutes' },
  { t: '1:00', who: 'sam', n: 'Sam Orton', by: 'arjun', b: 'Arjun', st: 'Closed', k: 'good', why: 'Paid $2,400' },
  { t: '2:00', who: 'mira', n: 'Mira Novak', by: 'leo', b: 'Leo', st: 'Closed', k: 'good', why: 'Paid $2,400' },
  { t: '3:30', who: 'owen', n: 'Owen Frost', by: 'talia', b: 'Talia', st: 'Moved', k: '', why: 'Now Friday at 11:00' },
  { t: '5:00', who: 'ines', n: 'Ines Marsh', by: 'arjun', b: 'Arjun', st: 'No-show', k: 'bad', why: 'Nobody joined' },
];
const PROOF = [['cal', 'Calendar', 'Booked for 2:00'], ['laptop', 'Meeting room', 'Both in by 2:01'], ['mic', 'Recording', '42 minutes of talking'], ['card', 'Payments', '$2,400 at 2:51']];
const pillOf = (st, kind) => h(`span.pill${kind ? `.${kind}` : ''}`, { style: { height: 54, borderRadius: 27, fontSize: 27, padding: '0 24px', fontWeight: 750 } }, st);

export default function build(k, s) {
    k.stills = [9.6, 20.3, 23.9];
    const { tl } = k;
    const w = win({ name: 'Sales Call Tracker', tabs: ['Today', 'Reports', 'Team'], c: C, right: h('span', { style: { fontWeight: 750, color: 'var(--t)' } }, 'Thursday, 5 March') });
    k.add(w.el); k.rise(w.el, s - 0.25);
    const tab = (t, i) => { w.tabs.forEach((e, j) => tl.set(e, { className: j === i ? 'tab on' : 'tab' }, t)); };

    /* six calls, no answers */
    const list = h('div.abs', { style: { inset: '0' } }); w.body.append(list);
    const rows = CALLS.map((c, i) => {
      const q = h('div', { style: { position: 'absolute', right: 0, top: 24, width: 56, height: 56, borderRadius: '50%', background: 'var(--fill)', color: 'var(--t3)', display: 'grid', placeItems: 'center', fontWeight: 850, fontSize: 32 } }, '?');
      const why = h('span.t2', { style: { fontSize: 27, whiteSpace: 'nowrap' } }, c.why); const pill = pillOf(c.st, c.k);
      const res = h('div.row', { style: { position: 'absolute', right: 0, top: 0, height: 104, gap: 24 } }, why, h('div', { style: { width: 176, display: 'flex', justifyContent: 'flex-end' } }, pill));
      const r = h('div.row', { style: { position: 'absolute', left: 36, right: 36, top: 14 + i * 113, height: 104, borderTop: i ? '1px solid var(--line)' : 'none', gap: 22 } }, h('span.num', { style: { width: 108, fontWeight: 800, fontSize: 33 } }, c.t), av(c.who, 72, { borderRadius: '50%' }), h('span', { style: { fontWeight: 750, fontSize: 31, width: 236 } }, c.n), av(c.by, 46, { borderRadius: '50%' }), h('span.t2', { style: { fontSize: 27, marginLeft: -8 } }, `with ${c.b}`), h('div', { style: { position: 'relative', marginLeft: 'auto', width: 560, height: 104 } }, q, res));
      list.append(r); return { r, q, why, pill, res };
    });
    k.show(rows.map((r) => r.r), s + 0.25, { stagger: 0.07 }); k.pop(rows.map((r) => r.q), s + 0.7, { stagger: 0.07 });
    rows.forEach((r) => k.gsap.set([r.why, r.pill], { autoAlpha: 0 }));
    k.cap(s + 0.5, 'Six sales calls. *Who turned up?*');
    k.say(0.7, 'm', "We had six sales calls today, and I have no idea who turned up!", "Stressed and worried, a little embarrassed, talking fast."); k.say(s + 0.9, 'w', 'No need to ask around! Here’s the whole day.'); k.hold(s + 1.9);

    /* the evidence for one of them */
    const a = s + 2.9;
    k.click(a, rows[3].r, { dx: -300, d: 0.8 }); tl.to(rows[3].r, { backgroundColor: TINT, duration: 0.1 }, a);
    tl.to(list, { opacity: 0.16, duration: 0.3 }, a + 0.12);
    const tiles = PROOF.map(([ic, src, find]) => {
      const ok = h('div', { style: { position: 'absolute', right: 20, top: 20, width: 46, height: 46, borderRadius: '50%', background: '#14804a', display: 'grid', placeItems: 'center' } }, icon('check', 30, '#fff', 3.2));
      const e = h('div', { style: { position: 'relative', height: 244, borderRadius: 28, background: 'var(--fill)', padding: '24px 24px' } }, h('div', { style: { width: 72, height: 72, borderRadius: 22, background: T.win, color: T.ct, display: 'grid', placeItems: 'center', boxShadow: '0 0 0 1px var(--line)' } }, icon(ic, 42)), h('div.t2', { style: { fontWeight: 600, fontSize: 25, marginTop: 18 } }, src), h('div', { style: { fontWeight: 780, fontSize: 31, lineHeight: 1.12, letterSpacing: '-.015em', marginTop: 4 } }, find), ok);
      return { e, ok };
    });
    const file = h('div.float', { style: { position: 'absolute', left: 90, top: 78, width: 1180, height: 510, borderRadius: 40, padding: '46px 46px' } }, h('div.row', { style: { gap: 26, marginBottom: 38 } }, av('mira', 124, { borderRadius: '50%' }), h('div', {}, h('div', { style: { fontWeight: 820, fontSize: 52, letterSpacing: '-.025em' } }, 'Mira Novak'), h('div.t2', { style: { fontSize: 31 } }, '2:00 with Leo'))), h('div', { style: { display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 18 } }, tiles.map((t) => t.e)));
    w.body.append(file); tl.fromTo(file, { autoAlpha: 0, y: 120, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.5, ease: 'power4.out' }, a + 0.15);
    tiles.forEach((t, i) => { k.show(t.e, a + 0.55 + i * 0.36, { y: 40 }); k.pop(t.ok, a + 0.85 + i * 0.36, { from: 0.2, b: 2.6 }); });
    k.cap(a + 0.35, 'It looks for *proof*');
    k.say(a - 0.6, 'm', "Oh, nice! How does it know all that?", "Impressed and excited, curious."); k.say(a + 0.3, 'w', 'It checks the calendar, the meeting room, the recording and the payment.'); k.hold(a - 0.95, a + 2.55);
    const v = a + 2.65;
    const stamp = h('div', { style: { position: 'absolute', right: 46, top: 56, padding: '14px 30px 18px', borderRadius: 20, border: `5px solid ${T.good}`, color: T.good, background: T.goodBg, fontWeight: 850, fontSize: 58, letterSpacing: '-.03em', lineHeight: 1 } }, 'Closed'); file.append(stamp);
    tl.fromTo(stamp, { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(1.6)' }, v);
    k.cap(v + 0.15, 'Then it says *what happened*');
    k.say(v, 'w', 'Mira joined, talked for forty two minutes, and paid! So that call is closed.'); k.hold(v + 1.2);

    /* every row gets an answer and a reason */
    const b = v + 2.0; k.leave(b - 0.6);
    tl.to(file, { autoAlpha: 0, y: 90, duration: 0.3, ease: 'power2.in' }, b); tl.to(list, { opacity: 1, duration: 0.3 }, b + 0.15); tl.to(rows[3].r, { backgroundColor: T.win, duration: 0.2 }, b + 0.2);
    rows.forEach((r, i) => { const t = b + 0.4 + i * 0.17; tl.to(r.q, { autoAlpha: 0, scale: 0.3, duration: 0.16 }, t); tl.fromTo(r.pill, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)', immediateRender: false }, t + 0.1); tl.fromTo(r.why, { autoAlpha: 0, x: 24 }, { autoAlpha: 1, x: 0, duration: 0.35, ease: 'power3.out', immediateRender: false }, t + 0.16); });
    k.cap(b + 0.45, 'Every call gets *an answer and a reason*');
    k.say(b - 0.3, 'm', "Really? Every call gets that?", "Surprised and hopeful, getting excited."); k.say(b + 0.5, 'w', 'Every single one! Closed, moved or no-show, with the reason next to it.'); k.hold(b + 2.4);

    /* a person has the last word */
    const c = b + 3.4; const last = rows[5];
    k.click(c, last.pill, { d: 0.85 });
    const say = h('span', {}); const opts = ['Closed', 'Follow-up', 'Moved', 'No-show'].map((t) => h('span', { style: { height: 64, padding: '0 25px', borderRadius: 32, display: 'grid', placeItems: 'center', whiteSpace: 'nowrap', fontWeight: 750, fontSize: 28, background: 'var(--fill)', color: 'var(--t)' } }, t));
    const save = h('span.btn', { style: { background: C, height: 66 } }, 'Save');
    const pop = h('div.float', { style: { position: 'absolute', right: 36, top: 214, width: 694, padding: '30px 32px 32px', borderRadius: 32 } }, h('div', { style: { fontWeight: 800, fontSize: 36, letterSpacing: '-.02em', marginBottom: 20 } }, 'What really happened?'), h('div.row', { style: { gap: 10, marginBottom: 20 } }, opts), h('div.row', { style: { gap: 14 } }, h('div', { style: { flex: 1, height: 66, borderRadius: 18, boxShadow: 'inset 0 0 0 2px var(--line)', display: 'flex', alignItems: 'center', padding: '0 22px', fontSize: 27 } }, say), save));
    list.append(pop); tl.fromTo(pop, { autoAlpha: 0, scale: 0.86, transformOrigin: '90% 100%' }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(1.6)' }, c + 0.1);
    k.click(c + 0.95, opts[2], { d: 0.55 }); tl.to(opts[2], { backgroundColor: C, color: '#ffffff', duration: 0.12 }, c + 0.95);
    k.type(say, c + 1.15, 'She rang to move it', { d: 0.65 });
    k.click(c + 2.35, save, { d: 0.5 }); tl.to(save, { scale: 0.94, duration: 0.08 }, c + 2.35); tl.to(save, { scale: 1, duration: 0.15 }, c + 2.43); k.hide(pop, c + 2.5, { d: 0.2, y: 10 });
    k.call(c + 2.6, () => { last.pill.textContent = 'Moved'; last.pill.className = 'pill'; last.why.textContent = 'She rang to move it, says Hana'; }, () => { last.pill.textContent = 'No-show'; last.pill.className = 'pill bad'; last.why.textContent = 'Nobody joined'; });
    tl.fromTo(last.pill, { scale: 0.7 }, { scale: 1, duration: 0.4, ease: 'back.out(2.4)', immediateRender: false }, c + 2.6); tl.fromTo(last.r, { backgroundColor: T.win }, { backgroundColor: TINT, duration: 0.2, immediateRender: false }, c + 2.6);
    k.cap(c + 0.3, 'If it’s wrong, *a person fixes it*');
    k.say(c - 0.4, 'm', "But what if it gets one wrong?", "Worried, doubtful."); k.say(c + 0.5, 'w', 'You change it and say why. It keeps your name on the change.'); k.hold(c + 3.3);

    /* the daily report, checked */
    const d = c + 3.75; tab(d, 1); k.leave(d); k.hide(list, d, { d: 0.22, y: 0 });
    const reps = h('div.abs', { style: { inset: '0', background: 'var(--fill)' } }); w.body.append(reps); k.show(reps, d + 0.2, { y: 0, d: 0.2 });
    const sheet = (x, title, sub, vals, face) => { const cells = vals.map(([a1, b1, bad]) => { const val = h('span.num', { style: { position: 'relative', marginLeft: 'auto', fontWeight: 850, fontSize: 52, letterSpacing: '-.03em', color: bad ? 'var(--bad)' : 'var(--t)' } }, b1); const r = h('div.row', { style: { height: 112, borderTop: '2px solid var(--line)', fontWeight: 650, fontSize: 32 } }, a1, val); return { r, val }; }); const e = h('div.panel', { style: { position: 'absolute', left: x, top: 40, width: 612, height: 486, borderRadius: 32, padding: '34px 40px' } }, h('div.row', { style: { gap: 20, marginBottom: 24 } }, face, h('div', {}, h('div', { style: { fontWeight: 820, fontSize: 38, letterSpacing: '-.02em' } }, title), h('div.t2', { style: { fontSize: 27 } }, sub))), cells.map((x1) => x1.r)); reps.append(e); return { e, cells }; };
    const A = sheet(48, 'Leo’s report', 'Typed at 6:10', [['Calls held', '2', 1], ['Closed', '1'], ['Cash', '$2,400']], av('leo', 88, { borderRadius: '50%' }));
    const B = sheet(700, 'The proof', 'From calls and payments', [['Calls held', '1'], ['Closed', '1'], ['Cash', '$2,400']], h('div', { style: { width: 88, height: 88, borderRadius: 28, background: C, display: 'grid', placeItems: 'center' } }, icon('search', 50, '#fff', 2.5)));
    k.show(A.e, d + 0.3, { x: -60, y: 0 }); k.show(B.e, d + 0.45, { x: 60, y: 0 });
    const loop = S('<svg style="position:absolute;left:-46px;top:-24px;overflow:visible" width="130" height="116"><path d="M96 14C52-8 6 16 6 56s46 58 84 42 42-66 6-86S30 2 14 26" fill="none" stroke="#d8452b" stroke-width="9" stroke-linecap="round"/></svg>'); A.cells[0].val.append(loop); k.draw(loop.firstElementChild, d + 1.15, { d: 0.5 });
    const note = h('div.row', { style: { position: 'absolute', left: 48, right: 48, top: 556, height: 104, borderRadius: 28, background: 'var(--bad-bg)', color: T.bad, padding: '0 32px', gap: 22, fontWeight: 720, fontSize: 32 } }, av('caleb', 66, { borderRadius: '50%' }), 'Caleb never joined the 11:30, so that’s one call held.'); reps.append(note); k.show(note, d + 1.55, { y: 40 });
    k.cap(d + 0.45, 'It even checks *the daily reports*');
    k.say(d + 0.1, 'm', "And the report my team types every evening?", "Doubtful, a bit worried about what it will show."); k.say(d + 1.1, 'w', 'It checks that too! Leo typed two calls held. Only one happened.'); k.hold(d + 0.95, d + 2.7);

    /* one set of numbers */
    const e = d + 3.7; tab(e, 2); k.hide(reps, e, { d: 0.22, y: 0 });
    const team = h('div.abs', { style: { inset: '0' } }); w.body.append(team); k.show(team, e + 0.22, { y: 0, d: 0.2 });
    [['Booked', 42, (n) => `${Math.round(n)}`, ''], ['Showed up', 31, (n) => `${Math.round(n)}`, '74%'], ['Closed', 9, (n) => `${Math.round(n)}`, '29%'], ['Cash in', 21600, (n) => `$${Math.round(n).toLocaleString('en-US')}`, '']].forEach(([t, n, f, sub], i) => { const val = h('span.num', {}, '0'); const kpi = h('div.abs', { style: { left: 44 + [0, 262, 610, 900][i], top: 40 } }, h('div.row', { style: { gap: 16, alignItems: 'baseline' } }, h('div', { style: { fontWeight: 850, fontSize: 86, letterSpacing: '-.04em', lineHeight: 1 } }, val), sub ? h('span.pill.good', { style: { alignSelf: 'center' } }, sub) : null), h('div.t2', { style: { fontWeight: 600, fontSize: 29, marginTop: 6 } }, t)); team.append(kpi); k.show(kpi, e + 0.32 + i * 0.08); k.count(val, e + 0.35 + i * 0.08, 0, n, { d: 1, f }); });
    [['leo', 'Leo', 9600, '11 of 14 showed'], ['talia', 'Talia', 7200, '11 of 15 showed'], ['arjun', 'Arjun', 4800, '9 of 13 showed']].forEach(([id, n, cash, sub], i) => { const bar = h('div', { style: { position: 'absolute', left: 0, top: 0, bottom: 0, width: `${(cash / 9600) * 100}%`, borderRadius: 20, background: C, opacity: [1, 0.72, 0.5][i], transformOrigin: '0 50%' } }); const r = h('div.row', { style: { position: 'absolute', left: 44, right: 44, top: 226 + i * 150, height: 122, gap: 24 } }, av(id, 92, { borderRadius: '50%' }), h('div', { style: { width: 250 } }, h('div', { style: { fontWeight: 780, fontSize: 35 } }, n), h('div.t2', { style: { fontSize: 26 } }, sub)), h('div', { style: { position: 'relative', flex: 1, height: 78 } }, bar), h('span.num', { style: { width: 150, textAlign: 'right', fontWeight: 820, fontSize: 38, letterSpacing: '-.02em' } }, `$${cash.toLocaleString('en-US')}`)); team.append(r); k.show(r, e + 0.5 + i * 0.12); tl.fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: 'power3.out' }, e + 0.7 + i * 0.12); });
    k.cap(e + 0.45, 'One set of numbers for *everyone*');
    k.say(e + 0.4, 'w', 'So everyone works from the same numbers!'); k.say(e + 2.4, 'm', "Oh, I love it! No more arguing!", "Happy and relieved, a warm laugh in his voice, relaxed."); k.hold(e + 2.3, e + 3.1);
    return e + 3.4;
}
