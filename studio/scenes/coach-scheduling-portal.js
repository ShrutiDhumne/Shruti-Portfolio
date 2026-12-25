import { h, icon, av, win, T, mix } from '../lib/kit.js';

const tone = (c) => (T.dark ? [mix(c, '#ffffff', 0.55), mix(c, T.win, 0.28)] : [c, mix(c, '#ffffff', 0.12)]);
const TYPES = { call: ['Live call', ...tone('#2f6fd0')], post: ['Post', ...tone('#b26a00')], qa: ['Q&A', ...tone('#8a3fa0')] };
const TURN = ['leo', 'talia', 'arjun', 'ines'];

export default function build(k, s) {
    k.stills = [7.9, 12.3, 17.9];
    const { tl } = k;
    const w = win({ name: 'Coach Scheduling', tabs: ['Schedule', 'My dates', 'Pattern'], c: T.c, right: h('span', { style: { fontWeight: 750, color: 'var(--t)' } }, 'March') });
    k.add(w.el); k.rise(w.el, s - 0.25);
    const CW = 132; const CH = 118; const L = 30; const TOP = 66;
    const grid = h('div.abs', { style: { left: 0, top: 0, width: 990, bottom: 0 } }); w.body.append(grid);
    ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].forEach((d, i) => grid.append(h('div.label.abs', { style: { left: L + i * CW, top: 20, width: CW, textAlign: 'center' } }, d)));
    const cells = [];
    for (let r = 0; r < 5; r++) for (let c = 0; c < 7; c++) {
      const n = r * 7 + c + 1; const inMonth = n <= 31;
      const cell = h('div.abs', { style: { left: L + c * CW + 5, top: TOP + r * CH + 5, width: CW - 10, height: CH - 10, borderRadius: 16, background: inMonth ? 'var(--fill)' : 'transparent', boxShadow: inMonth ? 'none' : 'inset 0 0 0 2px var(--fill)' } }, h('div.num.t3', { style: { position: 'absolute', left: 13, top: 8, fontSize: 20, fontWeight: 650 } }, inMonth ? n : n - 31));
      grid.append(cell); cells.push({ cell, r, c, n, inMonth });
    }
    k.show(cells.map((c) => c.cell), s + 0.2, { stagger: 0.008, d: 0.4 });

    /* the pattern */
    const side = h('div.abs', { style: { right: 28, top: 28, width: 326 } }); w.body.append(side);
    side.append(h('div', { style: { fontWeight: 800, fontSize: 32, marginBottom: 18 } }, 'Pattern'));
    const lines = [['call', 'Tue and Thu, 7 pm', 'Take turns'], ['post', 'Mon, Wed and Fri', 'Take turns'], ['qa', 'Saturday, 11 am', 'Always Hana']].map(([t, a, b]) => {
      const e = h('div', { style: { background: TYPES[t][2], borderRadius: 20, padding: '20px 22px', marginBottom: 14 } }, h('div', { style: { fontWeight: 800, fontSize: 28, color: TYPES[t][1] } }, TYPES[t][0]), h('div', { style: { fontSize: 25, marginTop: 4 } }, a), h('div.t2', { style: { fontSize: 23, marginTop: 2 } }, b)); side.append(e); return e;
    });
    const fill = h('span.btn', { style: { background: T.c, width: 326, marginTop: 8, height: 72 } }, 'Fill March'); side.append(fill);
    k.show(lines, s + 0.6, { x: 50, y: 0, stagger: 0.16 }); k.show(fill, s + 1.2);
    k.cap(s + 0.6, 'Set the pattern *once*');
    k.say(0.7, 'm', "Every single month, I message every coach and beg them for dates!", "Tired and frustrated, close to giving up, but still funny about it."); k.say(s + 0.7, 'w', 'Set the pattern once! Live calls on Tuesdays and Thursdays, and coaches take turns.'); k.hold(s + 1.75);

    /* the month fills, everyone in turn */
    const a = s + 2.6;
    k.click(a, fill, { d: 0.8 }); tl.to(fill, { scale: 0.95, duration: 0.08 }, a); tl.to(fill, { scale: 1, duration: 0.2 }, a + 0.08);
    let ci = 0; let pi = 1; const chips = [];
    cells.filter((c) => c.inMonth).forEach((c) => {
      const t = [1, 3].includes(c.c) ? 'call' : [0, 2, 4].includes(c.c) ? 'post' : c.c === 5 ? 'qa' : null; if (!t) return;
      const who = t === 'qa' ? 'hana' : t === 'call' ? TURN[ci++ % 4] : TURN[pi++ % 4];
      const face = av(who, 40, { borderRadius: '50%' });
      const chip = h('div.row', { style: { position: 'absolute', left: 8, right: 8, bottom: 8, height: 60, borderRadius: 13, background: TYPES[t][2], color: TYPES[t][1], gap: 7, padding: '0 6px', fontWeight: 750, fontSize: 21, letterSpacing: '-.01em' } }, face, h('span', {}, { call: 'Call', post: 'Post', qa: 'Q&A' }[t]));
      c.cell.append(chip); chips.push({ chip, face, who, t, ...c });
    });
    chips.forEach((c, i) => tl.fromTo(c.chip, { autoAlpha: 0, scale: 0.8, y: -14 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.4, ease: 'power3.out' }, a + 0.2 + i * 0.055));
    k.cap(a + 0.35, 'It fills the month, *everyone in turn*');
    k.say(a - 0.1, 'w', 'One click, and March is full!'); k.hold(a + 2.4);

    /* a coach answers on their phone */
    const b = a + 3.3; const mine = chips.filter((c) => c.who === 'leo').slice(0, 3);
    const phone = h('div', { style: { position: 'absolute', left: 1130, top: 90, width: 384, height: 770, borderRadius: 62, background: '#0c0f13', padding: 14, boxShadow: '0 50px 80px -30px rgba(20,32,48,.7)' } });
    const scr = h('div', { style: { position: 'absolute', inset: '14px', borderRadius: 50, background: T.win, overflow: 'hidden', padding: '66px 24px 20px' } }, h('div', { style: { position: 'absolute', left: '50%', top: 16, width: 112, height: 32, marginLeft: -56, borderRadius: 20, background: '#0c0f13' } }), h('div.row', { style: { gap: 14, marginBottom: 22 } }, av('leo', 58), h('div', {}, h('div', { style: { fontWeight: 800, fontSize: 30 } }, 'Hi Leo'), h('div.t2', { style: { fontSize: 23 } }, '3 new dates'))));
    phone.append(scr); k.add(phone);
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    const asks = mine.map((c, i) => {
      const y = h('span', { style: { flex: 1, height: 58, borderRadius: 15, background: T.c, color: '#fff', display: 'grid', placeItems: 'center' } }, icon('check', 32, '#fff', 2.8)); const n = h('span', { style: { flex: 1, height: 58, borderRadius: 15, boxShadow: 'inset 0 0 0 2px var(--line)', display: 'grid', placeItems: 'center' } }, icon('x', 30, 'var(--t2)', 2.6));
      const btns = h('div.row', { style: { gap: 10, marginTop: 14 } }, y, n);
      const said = h('div.pill', { class: i === 2 ? 'bad' : 'good', style: { position: 'absolute', left: 20, bottom: 18, height: 50 } }, icon(i === 2 ? 'x' : 'check', 26, 'currentColor', 2.8), i === 2 ? 'Can’t make it' : 'See you there');
      const card = h('div.panel', { style: { position: 'relative', padding: '16px 20px 18px', marginBottom: 14, height: 168 } }, h('div', { style: { fontWeight: 750, fontSize: 27 } }, `${days[c.c]} ${c.n}`), h('div.t2', { style: { fontSize: 23 } }, c.t === 'call' ? 'Live call, 7 pm' : 'Post, any time'), btns, said);
      scr.append(card); tl.set(said, { autoAlpha: 0 }, 0); return { y, n, btns, said };
    });
    tl.fromTo(phone, { autoAlpha: 1, y: 1000, rotation: 0 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, ease: 'power4.out' }, b);
    k.cap(b + 0.2, 'Coaches say *yes or no*');
    k.say(b - 0.5, 'm', "Wow, that was quick! And what about the coaches?", "Impressed and excited, then curious."); k.say(b + 0.5, 'w', 'They see their dates on their phone, and say yes or no!'); k.hold(b + 0.42, b + 3.3);
    [b + 1.3, b + 1.95, b + 2.75].forEach((t, i) => {
      const x = asks[i]; k.click(t, i === 2 ? x.n : x.y, { d: i ? 0.45 : 0.9 });
      tl.to(x.btns, { autoAlpha: 0, duration: 0.12 }, t + 0.06); tl.fromTo(x.said, { autoAlpha: 0, scale: 0.7 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'back.out(2.4)', immediateRender: false }, t + 0.12);
      const c = mine[i];
      if (i < 2) { tl.to(c.chip, { backgroundColor: T.c, color: '#ffffff', duration: 0.25 }, t + 0.2); tl.fromTo(c.chip, { scale: 1 }, { scale: 1.12, duration: 0.14, yoyo: true, repeat: 1, immediateRender: false }, t + 0.2); }
      else tl.to(c.chip, { backgroundColor: T.badBg, color: T.bad, boxShadow: '0 0 0 4px #d8452b', duration: 0.25 }, t + 0.2);
    });

    /* a no finds the next free coach */
    const c = b + 4.1; const gone = mine[2];
    tl.to(phone, { y: 1000, duration: 0.55, ease: 'power3.in' }, c - 0.45);
    k.zoom(c, gone.cell, 1.55, { d: 0.8, dx: -240, dy: 20 });
    const next = 'talia';
    const pick = h('span.btn', { style: { background: T.c, height: 52, fontSize: 22, padding: '0 20px', borderRadius: 13 } }, 'Ask her');
    const tip = h('div.float', { style: { position: 'absolute', left: L + gone.c * CW + CW + 8, top: Math.min(420, TOP + gone.r * CH - 34), width: 490, padding: '20px 22px', zIndex: 5 } }, h('div.label', { style: { marginBottom: 14, fontSize: 21 } }, 'Next in turn, and free that day'), h('div.row', { style: { gap: 14 } }, av(next, 62), h('div', { style: { flex: 1 } }, h('div', { style: { fontWeight: 800, fontSize: 27 } }, 'Talia'), h('div.t2', { style: { fontSize: 21, whiteSpace: 'nowrap' } }, 'Last call: 12 days ago')), pick));
    grid.append(tip); grid.style.zIndex = 3; k.pop(tip, c + 0.6, { from: 0.85 });
    tl.to(side, { autoAlpha: 0, duration: 0.25 }, c + 0.3);
    k.cap(c + 0.2, 'A no finds *the next free coach*');
    k.say(c - 0.45, 'm', "Uh oh. Leo can’t make this one!", "Worried, heart sinking, something just went wrong."); k.say(c + 0.9, 'w', 'So it finds who is next, and free that day. Talia!'); k.hold(c + 1.3);
    const d = c + 2.3; k.click(d, pick, { d: 0.8 });
    k.hide(tip, d + 0.1, { d: 0.2 });
    const swap = av(next, 40, { borderRadius: '50%', position: 'absolute', left: 6, top: 10 }); gone.chip.append(swap);
    tl.fromTo(swap, { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2.2)' }, d + 0.2);
    tl.to(gone.chip, { backgroundColor: T.c, color: '#fff', boxShadow: '0 0 0 0 #d8452b', duration: 0.25 }, d + 0.25);

    /* everyone's own calendar */
    const e = d + 1.0; k.wide(e, { d: 0.8 }); k.leave(e);
    tl.to(chips.filter((x) => !mine.includes(x)).map((x) => x.chip), { backgroundColor: T.c, color: '#ffffff', duration: 0.3, stagger: 0.035 }, e + 0.35);
    const own = h('div.abs', { style: { right: 28, top: 28, width: 326 } }, h('div', { style: { fontWeight: 800, fontSize: 32, marginBottom: 18 } }, 'In their calendars')); w.body.append(own);
    const folks = [['leo', 'Leo'], ['talia', 'Talia'], ['arjun', 'Arjun'], ['ines', 'Ines'], ['hana', 'Hana']].map(([id, n]) => { const r = h('div.row.panel', { style: { gap: 16, padding: '14px 18px', marginBottom: 12, height: 88 } }, av(id, 58), h('span', { style: { fontWeight: 700 } }, n), h('span', { style: { marginLeft: 'auto', color: T.c } }, icon('cal', 36))); own.append(r); return r; });
    k.show(own, e + 0.4, { y: 0 }); k.show(folks, e + 0.5, { x: 50, y: 0, stagger: 0.1 });
    k.cap(e + 0.5, 'And it’s in everyone’s *own calendar*');
    k.say(e - 0.1, 'm', "But I still have to update everyone’s calendar, right?", "Worried and weary, expecting bad news."); k.say(e + 1.5, 'w', 'Already done! Every coach has it in their own.'); k.hold(e + 1.45, e + 2.6);
    return e + 2.8;
}
