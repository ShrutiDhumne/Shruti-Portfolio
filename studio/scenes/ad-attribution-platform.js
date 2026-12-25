import { h, S, icon, av, win, T, mix } from '../lib/kit.js';

const ADS = [
  { n: 'Latte art in 30 seconds', a: '#ffb199', said: 41, real: 12, roas: 0.6 },
  { n: 'Barista reel', a: '#9ed8c0', said: 36, real: 52, roas: 3.1 },
  { n: 'Free bean guide', a: '#a9c8ff', said: 22, real: 19, roas: 1.4 },
  { n: 'Why I quit my job', a: '#ffd36b', said: 9, real: 38, roas: 4.2 },
];
const COLS = '1fr 176px 236px 196px 150px';

export default function build(k, s) {
    k.stills = [6.7, 12.3, 15.8];
    const { tl } = k;
    const w = win({ name: 'Ad Attribution', tabs: ['Campaigns', 'Ads', 'Paths'], on: 1, c: T.ct, right: h('span.pill', {}, icon('cal', 26), 'Last 7 days') });
    k.add(w.el); k.rise(w.el, s - 0.25);

    /* ── the ads table ── */
    const table = h('div', { style: { position: 'absolute', inset: '0', padding: '14px 32px' } });
    const head = h('div.label', { style: { display: 'grid', gridTemplateColumns: COLS, height: 84, alignItems: 'center' } }, h('span', {}, 'Ad'), ...['Spend', 'Platform says', 'Really sold', 'Return'].map((x) => h('span', { style: { textAlign: 'right' } }, x)));
    table.append(head);
    const hiSaid = h('div.abs', { style: { left: 906, top: 14, width: 256, height: 640, borderRadius: 20, background: T.badBg } });
    const hiReal = h('div.abs', { style: { left: 1160, top: 14, width: 204 - 18, height: 640, borderRadius: 20, background: T.tint } });
    hiSaid.style.left = '760px'; hiReal.style.left = '1010px';
    w.body.append(hiSaid, hiReal, table);
    const rows = ADS.map((ad, i) => {
      const said = h('span.num', { style: { textAlign: 'right', fontWeight: 600, fontSize: 32 } }, String(ad.said));
      const real = h('span.num', { style: { textAlign: 'right', fontWeight: 800, fontSize: 36 } }, '0');
      const ro = h(`span.pill.${ad.roas >= 2 ? 'good' : ad.roas >= 1 ? 'warn' : 'bad'}`, { class: 'num' }, `${ad.roas.toFixed(1)}×`);
      const r = h('div', { style: { display: 'grid', gridTemplateColumns: COLS, height: 132, alignItems: 'center', borderTop: '1px solid var(--line)', position: 'absolute', left: 32, right: 32, top: 98 + i * 132 } },
        h('div.row', { style: { gap: 20 } }, h('div', { style: { width: 86, height: 86, borderRadius: 18, background: ad.a, display: 'grid', placeItems: 'center', flex: 'none' } }, icon('play', 36, T.t)), h('div', {}, h('div', { style: { fontWeight: 700, fontSize: 30 } }, ad.n), h('div.t3', { style: { fontSize: 22 } }, 'Home barista course'))),
        h('span.num.t2', { style: { textAlign: 'right' } }, `$${[940, 820, 660, 440][i]}`), said, real, h('span', { style: { textAlign: 'right' } }, ro));
      table.append(r); return { r, said, real, ro, ad };
    });
    k.show(rows.map((r) => r.r), s + 0.25, { stagger: 0.08 });
    k.cap(s + 0.5, 'The ad platform *says 41*');
    k.say(0.7, 'm', "Wait, the ad platform says this ad made forty one sales?", "Worried and confused, as if the numbers can't be right. A little fast, voice rising at the end."); k.hold(s + 1.9);
    tl.fromTo(hiSaid, { autoAlpha: 0, scaleY: 0, transformOrigin: '50% 0' }, { autoAlpha: 1, scaleY: 1, duration: 0.5, ease: 'power3.out' }, s + 0.8);
    tl.fromTo(hiReal, { autoAlpha: 0, scaleY: 0, transformOrigin: '50% 0' }, { autoAlpha: 1, scaleY: 1, duration: 0.5, ease: 'power3.out' }, s + 2.5);
    tl.to(hiSaid, { autoAlpha: 0, duration: 0.3 }, s + 2.5);
    k.cap(s + 2.5, 'The payments *say 12*');
    k.say(s + 2.3, 'w', 'Your payments say twelve.'); k.hold(s + 4.0);
    rows.forEach((r, i) => { k.count(r.real, s + 2.7 + i * 0.1, 0, r.ad.real, { d: 0.8 }); k.pop(r.ro, s + 3.2 + i * 0.1); tl.fromTo(r.real, { opacity: 0 }, { opacity: 1, duration: 0.2 }, s + 2.7 + i * 0.1); });

    /* ── one buyer's journey ── */
    const j0 = s + 5.0;
    const pick = rows[1].r;
    k.click(j0, pick, { dx: -330, d: 0.8 });
    tl.to(pick, { backgroundColor: T.tint, duration: 0.15 }, j0);
    tl.to([hiReal, head], { autoAlpha: 0, duration: 0.25 }, j0 + 0.2);
    tl.to(rows.filter((_, i) => i !== 1).map((r) => r.r), { autoAlpha: 0, y: 20, duration: 0.3, stagger: 0.03, ease: 'power2.in' }, j0 + 0.15);
    tl.to(pick, { y: -(98 + 132) + 10, backgroundColor: T.win, borderTopColor: 'transparent', duration: 0.6, ease: 'power3.inOut' }, j0 + 0.35);

    const jr = h('div', { style: { position: 'absolute', left: 32, right: 32, top: 158, bottom: 24, borderRadius: 24, background: 'var(--fill)' } }); w.body.append(jr);
    k.show(jr, j0 + 0.7, { y: 40 });
    const who = h('div.row', { style: { position: 'absolute', left: 34, top: 28, gap: 18 } }, av('mira', 84), h('div', {}, h('div', { style: { fontWeight: 800, fontSize: 34 } }, 'Mira Novak'), h('div.t2', { style: { fontSize: 24 } }, 'One of 52 buyers')));
    jr.append(who);
    const same = h('span.pill.good', { style: { position: 'absolute', right: 34, top: 46 } }, icon('check', 26), 'Same email, same person'); jr.append(same);
    const X = [110, 370, 630, 890, 1150]; const Y = 262;
    const wire = S(`<svg class="abs" style="left:0;top:0;overflow:visible" width="1296" height="500"><path d="M${X[0]} ${Y}H${X[4]}" stroke="${T.ct}" stroke-width="8" fill="none" stroke-linecap="round"/></svg>`); jr.append(wire);
    const STEPS = [['mobile', 'Saw the ad', 'Mon 9:14'], ['mobile', 'Opened the page', 'Mon 9:15'], ['mail', 'Left an email', 'Mon 9:21'], ['laptop', 'Came back', 'Wed 20:02'], ['card', 'Paid $49', 'Wed 20:09']];
    const nodes = STEPS.map(([ic, a, b], i) => {
      const last = i === 4;
      const n = h('div.abs', { style: { left: X[i] - 115, top: Y - 48, width: 230, textAlign: 'center' } },
        h('div', { style: { width: 96, height: 96, borderRadius: '50%', margin: '0 auto 20px', background: last ? '#14804a' : T.win, color: last ? '#fff' : T.ct, display: 'grid', placeItems: 'center', boxShadow: `0 0 0 6px ${last ? '#14804a' : T.ct}` } }, icon(ic, 44)),
        h('div', { style: { fontWeight: 750, fontSize: 27 } }, a), h('div.t3.num', { style: { fontSize: 23, marginTop: 4 } }, b));
      jr.append(n); return n;
    });
    k.draw(wire.firstElementChild, j0 + 1.1, { d: 2.1, e: 'none' });
    nodes.forEach((n, i) => k.pop(n, j0 + 1.05 + i * 0.52));
    k.pop(same, j0 + 2.75);
    k.cap(j0 + 0.9, 'One buyer, two devices, *one journey*');
    k.say(j0 - 0.75, 'm', "Only twelve? Oh no. How can you tell?", "Shocked and worried. Says 'only twelve' in disbelief, then sinks on 'oh no'."); k.say(j0 + 0.7, 'w', 'It follows each buyer! Mira clicked on her phone on Monday, and paid on her laptop on Wednesday.'); k.say(j0 + 3.6, 'w', 'Same email, so it’s one person!'); k.hold(j0 + 0.45, j0 + 3.5, j0 + 4.2);

    /* ── paths ── */
    const p0 = j0 + 5.2;
    k.click(p0, w.tabs[2], { d: 0.7 });
    tl.set(w.tabs[1], { className: 'tab' }, p0 + 0.08); tl.set(w.tabs[2], { className: 'tab on' }, p0 + 0.08);
    k.hide([jr, pick], p0 + 0.08, { d: 0.25 });
    k.cap(p0 + 0.35, 'See *which page* leads to a payment');
    k.say(p0 - 0.5, 'm', "Oh, that’s clever! So which page should I send people to?", "Suddenly excited and relieved, smiling, eager to hear more."); k.say(p0 + 1.4, 'w', 'The first page! Seventy eight percent of sales came through it.'); k.hold(p0 + 2.7, p0 + 3.3);
    const L = [['Barista reel', 70, 150, '#9ed8c0'], ['Why I quit my job', 262, 118, '#ffd36b'], ['Free bean guide', 422, 84, '#a9c8ff'], ['Latte art', 548, 70, '#ffb199']];
    const flow = (x1, y1, x2, y2, hh, c) => { const m = (x1 + x2) / 2; return `<path d="M${x1} ${y1} C${m} ${y1} ${m} ${y2} ${x2} ${y2} v${hh} C${m} ${y2 + hh} ${m} ${y1 + hh} ${x1} ${y1 + hh}z" fill="${c}" opacity=".62"/>`; };
    const sankey = S(`<svg class="abs" style="left:0;top:0" width="1360" height="702" font-family="Geist">
      <defs><clipPath id="wipe"><rect id="wipeR" x="0" y="0" width="0" height="702"/></clipPath></defs>
      <g clip-path="url(#wipe)">
      ${flow(330, 70, 600, 110, 90, L[0][3])}${flow(330, 160, 600, 408, 60, L[0][3])}${flow(330, 262, 600, 200, 100, L[1][3])}${flow(330, 362, 600, 468, 18, L[1][3])}${flow(330, 422, 600, 300, 44, L[2][3])}${flow(330, 466, 600, 486, 40, L[2][3])}${flow(330, 548, 600, 526, 70, L[3][3])}
      ${flow(628, 110, 960, 190, 190, T.ct)}${flow(628, 408, 960, 380, 52, T.ct)}
      </g></svg>`);
    w.body.append(sankey);
    const block = (x, y, hh, c, t, sub, right) => h('div.abs', { style: { left: x, top: y } }, h('div', { style: { width: 28, height: hh, borderRadius: 9, background: c } }), h('div.abs', { style: { top: Math.max(0, hh / 2 - 34), ...(right ? { left: 46 } : { right: 46, textAlign: 'right' }), whiteSpace: 'nowrap' } }, h('div', { style: { fontWeight: 750, fontSize: 28 } }, t), h('div.t2.num', { style: { fontSize: 24 } }, sub)));
    const bl = [...L.map(([t, y, hh, c], i) => block(302, y, hh, c, t, ['1,204 visits', '988 visits', '640 visits', '512 visits'][i])), block(600, 110, 234, '#5d6b7a', 'Page A', '', true), block(600, 408, 188, '#5d6b7a', 'Page B', '', true), block(960, 190, 242, '#14804a', 'Paid', '', true)];
    const pct = [h('div.abs', { style: { left: 1140, top: 250, width: 210 } }, h('div.num', { style: { fontWeight: 850, fontSize: 78, letterSpacing: '-.03em', lineHeight: 1 } }, '78%'), h('div.t2', { style: { fontSize: 25, marginTop: 8 } }, 'of sales came through page A'))];
    bl.forEach((b) => w.body.append(b)); pct.forEach((b) => w.body.append(b));
    k.show(bl.slice(0, 4), p0 + 0.35, { x: -30, y: 0, stagger: 0.05 });
    tl.fromTo(sankey.querySelector('#wipeR'), { attr: { width: 330 } }, { attr: { width: 990 }, duration: 1.5, ease: 'power2.inOut' }, p0 + 0.6);
    tl.fromTo(sankey, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.1 }, p0 + 0.5);
    k.show(bl.slice(4, 6), p0 + 1.0, { y: 0 }); k.show(bl[6], p0 + 1.7, { y: 0 }); k.pop(pct[0], p0 + 2.0);

    /* ── ranked by what they really earn ── */
    const r0 = p0 + 4.3;
    k.click(r0, w.tabs[1], { d: 0.7 });
    tl.set(w.tabs[2], { className: 'tab' }, r0 + 0.08); tl.set(w.tabs[1], { className: 'tab on' }, r0 + 0.08);
    k.hide([sankey, ...bl, ...pct], r0 + 0.08, { d: 0.22 });
    k.cap(r0 + 0.35, 'So you know *what to keep*');
    k.say(r0 - 0.4, 'm', "Okay, so which ones do I keep?", "Eager and curious, leaning in, a little impatient."); k.say(r0 + 1.3, 'w', 'Keep these two! They bring in three to four times what they cost. This one loses money.'); k.say(r0 + 2.7, 'm', "Ha! Then that one goes!", "Amused and relieved, a low chuckle in his voice."); k.hold(r0 + 2.4, r0 + 3.0);
    tl.to(pick, { autoAlpha: 1, y: 0, borderTopColor: T.line, duration: 0.01 }, r0 + 0.3);
    tl.to(head, { autoAlpha: 1, duration: 0.3 }, r0 + 0.3);
    tl.to(rows.map((r) => r.r), { autoAlpha: 1, y: 0, duration: 0.35, stagger: 0.03 }, r0 + 0.3);
    const order = [3, 1, 2, 0];
    order.forEach((idx, pos) => tl.to(rows[idx].r, { y: (pos - idx) * 132, duration: 0.8, ease: 'power3.inOut' }, r0 + 1.0));
    tl.fromTo([rows[3].r, rows[1].r], { backgroundColor: T.win }, { backgroundColor: T.goodBg, duration: 0.3, immediateRender: false }, r0 + 1.75);
    tl.to(rows[0].r, { opacity: 0.4, duration: 0.3 }, r0 + 1.75);
    k.leave(r0 + 0.9);
    return r0 + 3.2;
}
