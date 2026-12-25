import { h, S, icon, av, win, T, mix } from '../lib/kit.js';

const C = T.c; const TINT = T.tint;
const sq = (ic, size = 58, bg = TINT, c = T.ct) => h('div', { style: { width: size, height: size, borderRadius: size * 0.3, background: bg, color: c, display: 'grid', placeItems: 'center', flex: 'none' } }, icon(ic, size * 0.58, 'currentColor', 2.2));

/* the same person, as four tools know them */
const BITS = [
  { ic: 'chat', from: 'Direct message', name: '@mira.makes', x: 96, y: 96, r: 0, body: () => h('div', { style: { background: 'var(--fill)', borderRadius: '6px 20px 20px 20px', padding: '16px 20px', fontSize: 26 } }, 'Hi! Is there still space in the spring group?') },
  { ic: 'form', from: 'Application form', name: 'Mira N.', x: 1040, y: 78, r: 0, body: () => h('div', { style: { fontSize: 25 } }, h('div.t2', {}, 'What do you need help with?'), h('div', { style: { fontWeight: 650, marginTop: 4 } }, 'Getting my first café clients')) },
  { ic: 'cal', from: 'Calendar', name: 'M. Novak', x: 140, y: 520, r: 0, body: () => h('div.row', { style: { gap: 14, fontSize: 26, background: 'var(--fill)', borderRadius: 16, padding: '16px 20px' } }, icon('phone', 32, T.ct), h('b', {}, 'Call'), h('span.t2', {}, 'Thursday, 4 pm')) },
  { ic: 'card', from: 'Payments', name: 'mira@example.com', x: 1010, y: 510, r: 0, body: () => h('div.row', { style: { justifyContent: 'space-between' } }, h('div.num', { style: { fontWeight: 850, fontSize: 56, letterSpacing: '-.03em', lineHeight: 1 } }, '$2,400'), h('span.pill.good', {}, 'Paid')) },
];

export default function build(k, s) {
    k.stills = [10.5, 16.9, 20.9];
    const { tl } = k;
    /* four strangers */
    const cards = BITS.map((b, i) => {
      const c = h('div.float', { style: { position: 'absolute', left: b.x, top: b.y, width: 440, padding: '24px 26px 26px' } },
        h('div.row', { style: { gap: 16, marginBottom: 18 } }, sq(b.ic), h('div', {}, h('div.label', { style: { fontSize: 21 } }, b.from), h('div', { style: { fontWeight: 800, fontSize: 31, letterSpacing: '-.01em' } }, b.name))), b.body());
      k.add(c); tl.fromTo(c, { autoAlpha: 0, scale: 0.94, y: 50 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.6, ease: 'power3.out' }, s + 0.1 + i * 0.16);
      return c;
    });
    const who = h('div', { style: { position: 'absolute', left: 710, top: 330, width: 180, height: 180, borderRadius: '50%', background: T.win, display: 'grid', placeItems: 'center', boxShadow: '0 24px 50px -18px rgba(20,32,48,.4)' } }, h('div', { style: { fontWeight: 850, fontSize: 112, lineHeight: 1, color: 'var(--t)' } }, '?'));
    k.add(who); k.pop(who, s + 0.75);
    k.cap(s + 0.4, 'Four tools, four names. *Same person?*');
    k.say(0.7, 'm', "I’ve got a message, a form, a call and a payment! Is that four people?", "Confused and overwhelmed, talking fast, worried he has lost track."); k.hold(s + 1.6);

    /* one thread through all of them */
    const thread = S(`<svg class="abs" style="left:0;top:0;overflow:visible" width="1600" height="1000"><path d="M534 214 C 660 330, 900 40, 1042 186 C 1000 330, 920 440, 1014 604 C 900 770, 690 760, 578 606 C 560 500, 620 430, 706 420" fill="none" stroke="${T.ct}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`);
    k.world.append(thread); k.draw(thread.firstElementChild, s + 1.9, { d: 1.45, e: 'power1.inOut' });
    const pins = [[534, 214], [1042, 186], [1014, 604], [578, 606]].map(([x, y]) => { const p = h('div', { style: { position: 'absolute', left: x - 17, top: y - 17, width: 34, height: 34, borderRadius: '50%', background: 'var(--t)', boxShadow: 'inset 0 0 0 5px var(--ct), inset 0 0 0 20px var(--win)' } }); k.add(p); return p; });
    k.pop(pins, s + 1.0, { stagger: 0.08, from: 0.1 });
    const me = av('mira', 180, { borderRadius: '50%', position: 'absolute', left: 710, top: 330, boxShadow: `0 0 0 6px ${T.ct}` }); k.add(me);
    k.pop(me, s + 3.2, { from: 0.3, b: 2.4 }); tl.to(who, { autoAlpha: 0, duration: 0.1 }, s + 3.3);
    BITS.forEach((b, i) => tl.to(cards[i], { scale: 1.03, duration: 0.18, yoyo: true, repeat: 1 }, s + 2.05 + [0, 0.5, 1.15, 0.85][i]));
    k.cap(s + 3.1, '*Same person*');
    k.say(s + 1.9, 'w', 'Nope! It’s one person. Mira!'); k.hold(s + 3.9);

    /* pulled into one page */
    const a = s + 4.35;
    const w = win({ name: 'Customer Journey', tabs: ['Overview', 'People', 'Sales', 'Calls'], on: 1, c: C, right: av('leo', 50) });
    k.add(w.el); k.rise(w.el, a); k.capOut(a - 0.1);
    tl.to([thread, ...pins], { autoAlpha: 0, duration: 0.2 }, a - 0.1);
    BITS.forEach((b, i) => tl.to(cards[i], { x: 190 - b.x, y: 420 + i * 60 - b.y, scale: 0.2, autoAlpha: 0, duration: 0.55, ease: 'power3.in' }, a - 0.1 + i * 0.04));
    tl.to(me, { x: 168 - 710 + -30, y: 190 - 330 - 30, scale: 0.66, duration: 0.8, ease: 'power3.inOut' }, a - 0.05); tl.to(me, { autoAlpha: 0, duration: 0.1 }, a + 0.72);

    const page = h('div.abs', { style: { inset: '0' } }); w.body.append(page);
    const left = h('div.abs', { style: { left: 40, top: 40, width: 430 } }, h('div.row', { style: { gap: 22, marginBottom: 34 } }, av('mira', 120, { borderRadius: '50%' }), h('div', {}, h('div', { style: { fontWeight: 800, fontSize: 40, letterSpacing: '-.02em', whiteSpace: 'nowrap' } }, 'Mira Novak'), h('span.pill.good', { style: { marginTop: 8 } }, 'Customer'))), h('div.label', { style: { marginBottom: 12 } }, 'Known as'));
    const ids = BITS.map((b) => { const r = h('div.row', { style: { gap: 16, height: 78, borderTop: '1px solid var(--line)', fontWeight: 650, fontSize: 27 } }, sq(b.ic, 48), b.name, h('span', { style: { marginLeft: 'auto', color: 'var(--good)' } }, icon('check', 32, 'currentColor', 2.8))); left.append(r); return r; });
    page.append(left);
    k.show(ids, a + 0.75, { stagger: 0.09, x: -40, y: 0 });
    const right = h('div', { style: { position: 'absolute', left: 520, right: 0, top: 0, bottom: 0, background: 'var(--fill)', padding: '40px 44px' } }); page.append(right);
    const rail = S(`<svg class="abs" style="left:66px;top:62px;overflow:visible" width="10" height="560"><path d="M5 0V516" stroke="${C}" stroke-width="7" stroke-linecap="round"/></svg>`); right.append(rail);
    k.draw(rail.firstElementChild, a + 1.0, { d: 1.5, e: 'none' });
    const claim = h('span.btn', { style: { background: C, height: 58, fontSize: 25 } }, 'Whose sale?');
    const EV = [['chat', '2 Mar', 'First message', '“Hi! Is there still space?”'], ['form', '3 Mar', 'Sent an application', 'Wants her first café clients'], ['phone', '5 Mar', 'Call with Leo', '42 minutes, recorded'], ['card', '6 Mar', 'Paid $2,400', 'In full']];
    const evs = EV.map(([ic, d, t, sub], i) => {
      const last = i === 3;
      const e = h('div.row', { style: { position: 'absolute', left: 44, right: 40, top: 32 + i * 160, height: 124, gap: 26 } },
        h('div', { style: { width: 54, height: 54, borderRadius: '50%', background: last ? '#14804a' : T.win, color: last ? '#fff' : T.ct, boxShadow: `0 0 0 3px ${last ? '#14804a' : T.ct}`, display: 'grid', placeItems: 'center', flex: 'none' } }, icon(ic, 30, 'currentColor', 2.4)),
        h('div.panel.row', { style: { flex: 1, height: 124, padding: '0 28px', gap: 20 } }, h('div', {}, h('div', { style: { fontWeight: 750, fontSize: 31 } }, t), h('div.t2', { style: { fontSize: 25, marginTop: 2 } }, sub)), last ? h('div', { style: { marginLeft: 'auto' } }, claim) : h('div.t2.num', { style: { marginLeft: 'auto', fontWeight: 650, fontSize: 25 } }, d)));
      right.append(e); return e;
    });
    evs.forEach((e, i) => k.show(e, a + 0.95 + i * 0.4, { x: 60, y: 0 }));
    k.cap(a + 0.6, 'One person, *one story*');
    k.say(a + 0.5, 'w', 'Here’s her whole story, from the first message to the money!'); k.hold(a + 2.9);

    /* the sale, with its proof */
    const b = a + 4.0;
    k.click(b, claim, { d: 0.9 }); tl.to(claim, { scale: 0.94, duration: 0.08 }, b); tl.to(claim, { scale: 1, duration: 0.2 }, b + 0.08);
    const ok = h('span.btn', { style: { background: '#14804a', width: 500, marginTop: 24 } }, icon('check', 32, '#fff', 2.8), 'It’s Leo’s sale');
    const proof = h('div.float', { style: { position: 'absolute', left: 760, top: 58, width: 560, padding: '28px 30px 28px' } },
      h('div.row', { style: { gap: 18, marginBottom: 20 } }, av('leo', 76), h('div', {}, h('div', { style: { fontWeight: 800, fontSize: 34 } }, 'Leo says it’s his'), h('div.t2', { style: { fontSize: 25 } }, 'Here’s what backs it up'))),
      ...[['chat', 'He sent the first reply', '2 Mar'], ['phone', 'He took the call', '5 Mar'], ['card', 'Paid one day later', '6 Mar']].map(([ic, t, d]) => h('div.row', { style: { gap: 16, height: 74, borderTop: '1px solid var(--line)', fontWeight: 650, fontSize: 27 } }, sq(ic, 46), t, h('span.t2.num', { style: { marginLeft: 'auto', fontWeight: 550 } }, d))), ok);
    page.append(proof);
    tl.fromTo(proof, { autoAlpha: 0, scale: 0.86, y: 40, transformOrigin: '85% 100%' }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(1.5)' }, b + 0.12);
    k.cap(b + 0.25, 'Every sale comes with *proof*');
    k.say(b - 0.7, 'm', "Oh, wow! So whose sale is it?", "Impressed and happy, then curious. Relaxed, warm voice."); k.say(b + 0.5, 'w', 'Leo’s! He sent the first reply, he took the call, and she paid a day later.'); k.hold(b + 1.6);
    const c = b + 2.5; k.click(c, ok, { d: 0.75 }); tl.to(ok, { scale: 0.95, duration: 0.08 }, c); tl.to(ok, { scale: 1, duration: 0.2 }, c + 0.08);

    /* the whole month */
    const d = c + 0.75;
    tl.set(w.tabs[1], { className: 'tab' }, d); tl.set(w.tabs[0], { className: 'tab on' }, d); k.leave(d);
    k.hide(page, d, { d: 0.22, y: 0 });
    const over = h('div.abs', { style: { inset: '0' } }); w.body.append(over); k.show(over, d + 0.2, { y: 0, d: 0.2 });
    const N = [['Messages', 1240, 470], ['Applications', 512, 330], ['Calls booked', 148, 212], ['Showed up', 96, 156], ['Paid', 31, 96]];
    const CX = 36; const CW = 258; const MID = 420;
    const shape = N.map(([, , hh], i) => { const n = N[i + 1]?.[2] ?? hh; const x = CX + i * CW; const x2 = x + CW - 8; const last = i === 4; return `<path d="M${x} ${MID - hh / 2} C${x + 130} ${MID - hh / 2} ${x2 - 110} ${MID - n / 2} ${x2} ${MID - n / 2} V${MID + n / 2} C${x2 - 110} ${MID + n / 2} ${x + 130} ${MID + hh / 2} ${x} ${MID + hh / 2}z" fill="${last ? '#14804a' : C}" opacity="${last ? 1 : 1 - i * 0.17}"/>`; }).join('');
    const funnel = S(`<svg class="abs" style="left:0;top:0" width="1360" height="702"><defs><clipPath id="fw"><rect id="fwR" x="0" y="0" width="0" height="702"/></clipPath></defs><g clip-path="url(#fw)">${shape}</g></svg>`); over.append(funnel);
    tl.fromTo(funnel.querySelector('#fwR'), { attr: { width: 0 } }, { attr: { width: 1360 }, duration: 1.5, ease: 'power2.inOut' }, d + 0.3);
    const heads = N.map(([t, n], i) => { const v = h('div.num', { style: { fontWeight: 850, fontSize: 56, letterSpacing: '-.03em', lineHeight: 1 } }, '0'); const e = h('div.abs', { style: { left: CX + 4 + i * CW, top: 44 } }, v, h('div.t2', { style: { fontWeight: 600, fontSize: 26, marginTop: 8 } }, t)); over.append(e); k.count(v, d + 0.4 + i * 0.22, 0, n, { d: 0.9 }); return e; });
    heads.forEach((e, i) => k.show(e, d + 0.35 + i * 0.22));
    k.cap(d + 0.4, 'The whole month, *counted for you*');
    k.say(d - 0.1, 'm', "And can I see the whole month?", "Excited, eager for more."); k.say(d + 1.2, 'w', 'Twelve hundred and forty messages came in! Thirty one people paid. And you can see where the rest dropped off.'); k.hold(d + 1.1, d + 2.9);

    /* an honest second pair of ears */
    const e = d + 3.5;
    tl.set(w.tabs[0], { className: 'tab' }, e); tl.set(w.tabs[3], { className: 'tab on' }, e);
    k.hide(over, e, { d: 0.22, y: 0 });
    const call = h('div.abs', { style: { inset: '0' } }); w.body.append(call); k.show(call, e + 0.24, { y: 0, d: 0.2 });
    const R = 118; const L = 2 * Math.PI * R;
    const ring = S(`<svg class="abs" style="left:60px;top:60px" width="280" height="280"><circle cx="140" cy="140" r="${R}" fill="none" stroke="var(--fill)" stroke-width="26"/><circle id="arc" cx="140" cy="140" r="${R}" fill="none" stroke="${C}" stroke-width="26" stroke-linecap="round" stroke-dasharray="${L} ${L}" transform="rotate(-90 140 140)"/></svg>`); call.append(ring);
    tl.fromTo(ring.querySelector('#arc'), { strokeDashoffset: L }, { strokeDashoffset: L * 0.2, duration: 1.1, ease: 'power3.out' }, e + 0.35);
    const sc = h('span', {}, '0'); k.count(sc, e + 0.35, 0, 24, { d: 1.1 });
    call.append(h('div.abs.num', { style: { left: 60, top: 148, width: 280, textAlign: 'center', fontWeight: 850, fontSize: 88, letterSpacing: '-.04em', lineHeight: 1 } }, sc), h('div.abs.t2', { style: { left: 60, top: 236, width: 280, textAlign: 'center', fontWeight: 600, fontSize: 26 } }, 'out of 30'));
    call.append(h('div.abs', { style: { left: 60, top: 372, width: 280, textAlign: 'center' } }, h('div', { style: { fontWeight: 800, fontSize: 32 } }, 'Leo and Mira'), h('div.t2', { style: { fontSize: 25, marginTop: 4 } }, '5 Mar, 42 minutes')));
    const CR = [['Opening', 5], ['Good questions', 5], ['Listening', 4], ['Explaining the offer', 3], ['Handling doubts', 4], ['A clear next step', 3]];
    CR.forEach(([t, n], i) => {
      const dots = [0, 1, 2, 3, 4].map((j) => h('div', { style: { width: 62, height: 20, borderRadius: 10, background: j < n ? C : 'var(--line)' } }));
      const r = h('div.row', { style: { position: 'absolute', left: 420, right: 60, top: 46 + i * 66, height: 60 } }, h('span', { style: { fontWeight: 650, fontSize: 29, width: 380 } }, t), h('div.row', { style: { gap: 10 } }, dots), h('span.num', { style: { marginLeft: 'auto', fontWeight: 800, fontSize: 31 } }, n)); call.append(r);
      k.show(r, e + 0.4 + i * 0.09, { x: 40, y: 0 }); tl.fromTo(dots.slice(0, n), { scaleX: 0, transformOrigin: '0 50%' }, { scaleX: 1, duration: 0.3, stagger: 0.05, ease: 'power3.out' }, e + 0.6 + i * 0.09);
    });
    const note = h('div.row', { style: { position: 'absolute', left: 60, right: 60, bottom: 44, height: 168, borderRadius: 24, background: TINT, padding: '0 34px', gap: 28 } }, h('div.row', { style: { gap: 12, height: 66, padding: '0 24px 0 18px', borderRadius: 33, background: C, color: '#fff', fontWeight: 750, fontSize: 27, flex: 'none' } }, icon('play', 32, '#fff', 2.4), h('span.num', {}, '12:40')), h('div', {}, h('div', { style: { fontWeight: 750, fontSize: 32 } }, '“I need to talk to my partner first.”'), h('div', { style: { fontSize: 27, color: T.t2, marginTop: 6 } }, 'Next time, ask what they’d want to know, and answer it there.')));
    call.append(note); k.show(note, e + 1.35, { y: 60 });
    k.cap(e + 0.4, 'And an honest look at *every call*');
    k.say(e - 0.1, 'm', "And the call, was it any good?", "Curious but a little nervous about the answer."); k.say(e + 0.9, 'w', 'Twenty four out of thirty! And it shows the exact moment he could have handled better.'); k.say(e + 3.4, 'm', "Ooh, that I want to hear!", "Very excited, delighted, laughing a little."); k.hold(e + 0.85, e + 2.6, e + 3.7);
    return e + 3.9;
}
