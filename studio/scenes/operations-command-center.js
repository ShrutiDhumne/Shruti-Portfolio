import { h, icon, av, win, T, mix } from '../lib/kit.js';

const APPS = [['chat', 'Team chat', '#7a3e7a', 14], ['mail', 'Email', '#cf4632', 23], ['send', 'Messages', '#2577c9', 9], ['phone', 'Calls', '#14804a', 3], ['cal', 'Calendar', '#b87400', 6]];
const MORE = [['form', 'Forms', '#5b46d0'], ['card', 'Payments', '#0b7580'], ['doc', 'Documents', '#4f6270'], ['users', 'CRM', '#b5316b']];
const MSGS = [
  { who: 'nora', n: 'Nora Quinn', m: 'Can you send the revised quote before Friday?', app: 0, ask: 1 },
  { who: 'owen', n: 'Owen Frost', m: 'Invoice 204: one line looks wrong', app: 1, ask: 1 },
  { who: 'talia', n: 'Talia Brooks', m: 'haha perfect, thanks!', app: 2, ask: 0 },
  { who: 'sam', n: 'Monday planning', m: 'You said you would share the venue list', app: 3, ask: 1 },
  { who: 'caleb', n: 'Caleb Stone', m: 'Following up. Are we booked for the 20th?', app: 0, ask: 1 },
];
const src = (i, size = 40) => h('div', { style: { width: size, height: size, borderRadius: size * 0.3, background: APPS[i][2], display: 'grid', placeItems: 'center', flex: 'none' } }, icon(APPS[i][0], size * 0.62, '#fff', 2.3));

export default function build(k, s) {
    k.stills = [13.9, 16.7, 11.7];
    const { tl } = k;
    /* the apps someone checks every morning, and room for more */
    const W = 236; const GAP = 24; const X0 = (1600 - (5 * W + 4 * GAP)) / 2;
    const grp = h('div.abs', { style: { inset: '0' } }); k.add(grp);
    const card = ([ic, name, c, n], i, y) => {
      const count = n ? h('span.num', {}, '0') : null;
      const e = h('div.float', { style: { position: 'absolute', left: X0 + (i % 5) * (W + GAP), top: y, width: W, height: 236, padding: '26px 26px' } },
        h('div', { style: { width: 72, height: 72, borderRadius: 20, background: c, display: 'grid', placeItems: 'center' } }, icon(ic, 42, '#fff', 1.9)),
        h('div', { style: { fontWeight: 700, fontSize: 28, marginTop: 24 } }, name), h('div.t2', { style: { fontSize: 23, marginTop: 4 } }, n ? [count, ' waiting'] : 'Connected'));
      grp.append(e); if (n) k.count(count, s + 0.35 + i * 0.07, 0, n, { d: 0.9 }); return e;
    };
    const top = APPS.map((x, i) => card(x, i, 190)); const more = MORE.map((x, i) => card(x, i, 450));
    const plus = h('div.col', { style: { position: 'absolute', left: X0 + 4 * (W + GAP), top: 450, width: W, height: 236, borderRadius: 20, border: `2px dashed ${T.dark ? '#465261' : '#b4bfca'}`, alignItems: 'center', justifyContent: 'center', gap: 16, color: 'var(--t2)', fontWeight: 600, fontSize: 25 } }, icon('plus', 48, T.ct, 2), 'Connect an app'); grp.append(plus);
    k.show(top, s, { stagger: 0.07 });
    k.cap(s + 0.3, 'Five apps to check, *every morning*');
    k.say(0.6, 'm', "Every single morning I check chat, email, messages, calls and my calendar!", "Overwhelmed and stressed, the list getting faster and faster."); k.say(s + 1.2, 'm', "What if I missed something?", "Worried, quieter, almost to himself.");
    const p = s + 1.9; k.hold(s + 1.75);
    k.show(more, p + 0.2, { stagger: 0.12 }); k.show(plus, p + 0.75);
    tl.fromTo(grp, { y: 125 }, { y: 0, duration: 0.7, ease: 'power3.inOut' }, p);
    k.cap(p + 0.3, 'Connect them all, *and add more any time*');
    k.say(p, 'w', 'Put them all in one place! And when you start using another app, connect that one too.');
    k.hold(p + 1.7);

    /* they fold into one window */
    const a = p + 2.2; const tiles = [...top, ...more, plus];
    const w = win({ name: 'Operations Command Center', tabs: ['Inbox', 'Review', 'Tasks', 'Calendar'], right: av('hana', 48) });
    k.add(w.el); k.rise(w.el, a + 0.1); k.capOut(a - 0.05); k.sound(a + 0.1, 'rise');
    tiles.forEach((t, i) => tl.to(t, { y: -60, autoAlpha: 0, duration: 0.35, ease: 'power2.in' }, a + i * 0.015));
    const list = h('div.abs', { style: { left: 0, top: 0, width: 1360, bottom: 0 } }); w.body.append(list);
    const rows = MSGS.map((m, i) => {
      const tag = h(`span.pill.${m.ask ? 'warn' : ''}`, { style: { marginLeft: 'auto' } }, m.ask ? 'Waiting on you' : 'Nothing to do');
      const r = h('div.row', { style: { position: 'absolute', left: 24, right: 24, top: 18 + i * 134, height: 124, gap: 24, padding: '0 26px', borderRadius: 20, background: T.win, boxShadow: 'inset 0 -1px 0 var(--line)' } },
        h('div', { style: { position: 'relative', flex: 'none' } }, av(m.who, 80), h('div.abs', { style: { right: -16, bottom: -12, borderRadius: 11, boxShadow: '0 0 0 4px var(--win)' } }, src(m.app, 35))),
        h('div', {}, h('div', { style: { fontWeight: 750, fontSize: 30 } }, m.n), h('div.t2', { style: { fontSize: 27, marginTop: 3 } }, m.m)), tag);
      list.append(r); return { r, tag, m };
    });
    k.show(rows.map((r) => r.r), a + 0.55, { stagger: 0.08, x: -40, y: 0 });
    k.cap(a + 0.6, 'Now it’s *one list*'); k.say(a + 0.9, 'm', "But that’s still so many messages!", "Worried, feeling buried in work, sighing. Low voice."); k.hold(a + 1.9);

    /* it works out which ones are real requests */
    const b = a + 2.4;
    const beam = h('div.abs', { style: { left: 24, right: 24, top: 18, height: 124, borderRadius: 20, boxShadow: `inset 0 0 0 2px ${T.ct}`, background: `${T.c}1f` } }); list.append(beam);
    tl.fromTo(beam, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.15 }, b);
    rows.forEach((r, i) => { if (i) tl.to(beam, { y: i * 134, duration: 0.22, ease: 'power2.inOut' }, b + 0.12 + i * 0.34); k.pop(r.tag, b + 0.2 + i * 0.34); });
    tl.to(beam, { autoAlpha: 0, duration: 0.2 }, b + 2.0);
    tl.to(rows[2].r, { opacity: 0.38, duration: 0.3 }, b + 1.3);
    k.cap(b + 0.1, 'It marks *the real requests*'); k.say(b + 0.1, 'w', 'It reads them for you, and marks the ones where someone is waiting on you!'); k.hold(b + 2.15);

    /* you decide */
    const c = b + 3.0;
    k.click(c, rows[0].r, { dx: -240, d: 0.8 });
    tl.to(rows[0].r, { backgroundColor: T.tint, duration: 0.12 }, c);
    const sheet = h('div.float', { style: { position: 'absolute', right: 40, top: 40, width: 700, padding: '36px 40px 38px' } },
      h('div.row', { style: { gap: 12, color: T.ct, fontWeight: 750, fontSize: 25 } }, icon('spark', 32), 'Suggested task', h('span.pill.good', { style: { marginLeft: 'auto' } }, '94% sure')),
      h('div', { style: { fontWeight: 800, fontSize: 44, letterSpacing: '-.02em', lineHeight: 1.12, margin: '24px 0 24px' } }, 'Send Nora the revised quote'),
      h('div', { style: { background: 'var(--fill)', borderRadius: 18, padding: '22px 26px', fontSize: 27, color: 'var(--t2)' } }, h('div.row', { style: { gap: 12, fontSize: 23, marginBottom: 8 } }, src(0, 34), 'Team chat, 8:42'), '“Can you send the revised quote before Friday?”'),
      h('div.row', { style: { gap: 44, margin: '28px 0 32px' } }, ...[['Due', 'Friday'], ['For', 'You'], ['Client', 'Halden Studio']].map(([x, y]) => h('div', {}, h('div.label', {}, x), h('div', { style: { fontWeight: 700, fontSize: 29 } }, y)))));
    const yes = h('span.btn', { style: { background: T.c } }, icon('check', 32, '#fff', 2.6), 'Accept');
    sheet.append(h('div.row', { style: { gap: 16 } }, yes, h('span.btn.ghost', {}, 'Edit'), h('span.btn.ghost', {}, 'Not a task')));
    w.body.append(sheet);
    tl.fromTo(sheet, { autoAlpha: 0, x: 120, scale: 0.94, transformOrigin: '100% 30%' }, { autoAlpha: 1, x: 0, scale: 1, duration: 0.55, ease: 'power4.out' }, c + 0.15);
    tl.to(rows.map((r) => r.tag), { opacity: 0, duration: 0.2 }, c + 0.1);
    k.cap(c + 0.3, 'You say *yes or no*'); k.say(c - 0.75, 'm', "Wait, will it start making tasks by itself?", "Suspicious and a little alarmed."); k.say(c + 0.4, 'w', 'No. It suggests one, shows you the message it came from, and you decide!'); k.hold(c + 0.38, c + 1.6);
    const d = c + 2.5;
    k.click(d, yes, { d: 0.75 }); tl.to(yes, { scale: 0.94, duration: 0.08 }, d); tl.to(yes, { scale: 1, duration: 0.2 }, d + 0.08);

    /* it lands on the board */
    tl.set(w.tabs[0], { className: 'tab' }, d + 0.25); tl.set(w.tabs[2], { className: 'tab on' }, d + 0.25);
    k.hide(list, d + 0.2, { d: 0.25, y: 0 });
    const cols = [['Open', ['Check invoice 204', 'Share the venue list']], ['In progress', ['Pick a new printer']], ['Done', ['Book the photographer', 'Renew the domain', 'Reply to Priya']]];
    const board = h('div.abs', { style: { left: 32, right: 32, top: 28, bottom: 28, display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 22 } }); w.body.insertBefore(board, sheet);
    const ticket = (t, n, who, due) => h('div.panel', { style: { padding: '22px 24px', marginBottom: 16, minHeight: 142 } }, h('div.t3.num', { style: { fontSize: 21 } }, `#${n}`), h('div', { style: { fontWeight: 700, fontSize: 28, margin: '4px 0 14px', lineHeight: 1.2 } }, t), h('div.row', { style: { gap: 12, fontSize: 23, color: 'var(--t2)' } }, av(who, 38), due));
    let fresh; let num = 18;
    const who = ['sam', 'talia', 'arjun', 'leo', 'nora', 'caleb', 'ines'];
    const cc = cols.map(([title, items], ci) => {
      const col = h('div', { style: { background: 'var(--fill)', borderRadius: 22, padding: '20px 18px' } }, h('div', { style: { fontWeight: 750, fontSize: 27, margin: '2px 6px 18px' } }, title));
      if (ci === 0) { fresh = ticket('Send Nora the revised quote', 24, 'hana', 'Friday'); fresh.style.boxShadow = `0 0 0 3px ${T.ct}`; col.append(fresh); }
      items.forEach((t) => { col.append(ticket(t, num, who[num % 7], ['Thu', 'Mon', 'Tue'][ci])); num += 1; }); board.append(col); return col;
    });
    k.show(cc, d + 0.35, { stagger: 0.06 });
    tl.to(sheet, { x: -910, y: 28, scale: 0.44, autoAlpha: 0, duration: 0.55, ease: 'power3.inOut' }, d + 0.2);
    tl.fromTo(fresh, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, d + 0.68);
    k.cap(d + 0.5, 'On the board, with *a name and a date*'); k.say(d + 0.2, 'w', 'Say yes, and it’s on the board, with a name and a date!'); k.hold(d + 2.7);
    k.leave(d + 0.5);

    /* and the list goes quiet */
    const e = d + 3.0;
    tl.set(w.tabs[2], { className: 'tab' }, e); tl.set(w.tabs[0], { className: 'tab on' }, e);
    k.hide(board, e, { d: 0.22, y: 0 });
    tl.to(list, { autoAlpha: 1, y: 0, duration: 0.25 }, e + 0.2);
    tl.set(rows[0].r, { backgroundColor: T.win }, e); tl.set(rows.map((r) => r.tag), { opacity: 1 }, e);
    rows.forEach((r, i) => tl.to(r.r, { x: 900, autoAlpha: 0, duration: 0.42, ease: 'power3.in' }, e + 0.55 + i * 0.13));
    const clear = h('div.abs', { style: { inset: '0', display: 'grid', placeContent: 'center', justifyItems: 'center', gap: 26 } }, h('div', { style: { width: 190, height: 190, borderRadius: '50%', background: 'var(--good-bg)', display: 'grid', placeItems: 'center' } }, icon('check', 110, '#14804a', 2.6)), h('div', { style: { fontWeight: 800, fontSize: 50, letterSpacing: '-.02em' } }, 'Nobody is waiting on you'));
    w.body.append(clear); k.pop(clear, e + 1.4, { from: 0.8 });
    k.cap(e + 1.0, 'And the list is *clear*'); k.say(e + 0.2, 'm', "And when everything’s answered?", "Hopeful, starting to get excited."); k.say(e + 1.7, 'w', 'The list is empty! You can get on with your day.'); k.hold(e + 0.5, e + 2.8);
    return e + 3.0;
}
