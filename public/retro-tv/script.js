import { $, $$, calendly, clamp, contactForm, filmFile, films, player, reduced, theme, themeSwitch } from '/retro-tv/shared/kit.js';

const root = document.documentElement, still = reduced();
const swing = (el, turns, ms) => still || el.animate(turns.map((d) => ({ transform: `rotate(${d}deg)` })), { duration: ms, easing: 'ease-in-out' });
themeSwitch((e, b) => { theme.flip(); const lamp = $('.lamp svg'); if (lamp) swing(lamp, [0, 7, -5, 3, -1.5, 0], 1500); if (!b.matches('.lamp')) swing(b.firstElementChild, [0, 14, -9, 4, 0], 700); });

/* ── the drawing blinks now and then, and looks towards the pointer ── */
function alive(el) {
  let seen = false, asked = 0; const parts = $$('.me-head, .me-back', el), eyes = $$('.me-eye', el);
  new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(el);
  const blink = () => { if (seen && !document.hidden && el.closest('.is-on')) { el.classList.add('is-blinking'); setTimeout(() => el.classList.remove('is-blinking'), 130); } setTimeout(blink, 3000 + Math.random() * 3600); };
  setTimeout(blink, 2600);
  addEventListener('pointermove', (e) => {
    if (asked || !seen || e.pointerType === 'touch') return;
    asked = requestAnimationFrame(() => {
      asked = 0; const b = el.getBoundingClientRect(), x = clamp((e.clientX - b.left - b.width / 2) / innerWidth, -.6, .6), y = clamp((e.clientY - b.top - b.height * .28) / innerHeight, -.6, .6);
      for (const p of parts) p.style.transform = `rotate(${(x * 2.4).toFixed(2)}deg)`;
      for (const i of eyes) i.style.translate = `${(x * 8).toFixed(1)}px ${(y * 7).toFixed(1)}px`;
    });
  }, { passive: true });
}

/* ── the television on the front page ──────────────────────────────
   Wide: the room stands still and the words change in place. Narrow: the set stays at the top and the words scroll under it. */
function television(show) {
  root.classList.add('live');
  const wide = matchMedia('(min-width: 901px), (min-width: 700px) and (max-height: 560px)'), room = $('[data-room]', show), pics = $$('[data-pic]', show), words = $$('[data-ch]', show), keys = $$('[data-go]', show), things = $$('.thing', show);
  const osd = $('.osd', show), noise = $('.static', show), pen = noise.getContext('2d'), snow = pen.createImageData(96, 60), stopKey = $('[data-stop]', show), mark = $('#work');
  let on = -1, hush = 0, loud = null, from = 0, asked = 0;
  const step = () => innerHeight * .78, top = () => show.getBoundingClientRect().top + scrollY;

  /* a flick of static, about a fifth of a second */
  function flick() {
    const began = performance.now();
    requestAnimationFrame(function draw(now) {
      const t = (now - began) / 190; if (t > 1) { noise.style.opacity = 0; return; }
      for (let i = 0; i < snow.data.length; i += 4) { const y = (i / 384) | 0, v = Math.random() * 150 + (Math.abs(y - t * 60) < 7 ? 95 : 30); snow.data[i] = v + 12; snow.data[i + 1] = v + 4; snow.data[i + 2] = v - 10; snow.data[i + 3] = 255; }
      pen.putImageData(snow, 0, 0); noise.style.opacity = 1; requestAnimationFrame(draw);
    });
  }
  function hold() { for (const p of pics) if (p.dataset.film) p.toggleAttribute('data-hold', !!loud || +p.dataset.pic !== on); }
  function tune(n) {
    if (n === on) return; const before = on; on = n; show.dataset.on = n; stop();
    document.body.className = document.body.className.replace(/\bc\d\b/, `c${n}`); show.style.setProperty('--ch', n); show.classList.toggle('is-moved', n > 0);
    for (const p of pics) p.classList.toggle('is-on', +p.dataset.pic === n);
    for (const w of words) w.classList.toggle('is-on', +w.dataset.ch === n);
    for (const k of keys) k.setAttribute('aria-pressed', +k.dataset.go === n);
    things.forEach((t, i) => t.classList.toggle('is-on', i === n)); hold();
    if (before < 0) return;
    flick(); osd.textContent = n; osd.classList.add('is-on'); clearTimeout(hush); hush = setTimeout(() => osd.classList.remove('is-on'), 1300);
  }
  const spot = (n) => (wide.matches ? top() + n * step() : n ? words[n].getBoundingClientRect().top + scrollY - room.offsetHeight + 2 : 0);
  const go = (n) => scrollTo({ top: spot(n), behavior: 'instant' });
  function read() {
    asked = 0; root.classList.toggle('is-past', show.getBoundingClientRect().bottom < 90);
    if (loud && Math.abs(scrollY - from) > 70) stop();
    if (wide.matches) return tune(clamp(Math.round((scrollY - top()) / step()), 0, 8));
    const line = (room.getBoundingClientRect().bottom + innerHeight) / 2; tune(words.reduce((n, w, i) => (w.getBoundingClientRect().top < line ? i : n), 0));
  }
  /* "Work" in the menu leads to channel 1, wherever that is on this screen */
  function place() { if (wide.matches) { show.append(mark); mark.style.top = `${step() + 92}px`; } else { words[1].before(mark); mark.style.top = ''; } read(); }

  /* the film with sound, on this very set */
  function stop(back) {
    if (!loud) return; const { v, button } = loud; loud = null; v.pause(); v.removeAttribute('src'); v.load(); v.remove();
    show.classList.remove('is-loud'); stopKey.hidden = true; hold(); if (back) button.focus({ preventScroll: true });
  }
  function watch(button) {
    stop(); const v = Object.assign(document.createElement('video'), { src: filmFile(button.dataset.watch, '.mp4'), playsInline: true, className: 'loud' }); v.tabIndex = -1;
    v.addEventListener('ended', () => stop(true)); v.addEventListener('error', () => { if (loud?.v === v) stop(true); }); v.addEventListener('click', () => stop(true));
    loud = { v, button }; from = scrollY; noise.before(v); hold(); flick(); show.classList.add('is-loud'); stopKey.hidden = false; stopKey.focus({ preventScroll: true }); v.play().catch(() => {});
  }

  place(); films(show); if (location.hash === '#work') { go(1); addEventListener('load', () => go(1), { once: true }); }
  addEventListener('scroll', () => { asked ||= requestAnimationFrame(read); }, { passive: true }); addEventListener('resize', place);
  for (const k of keys) k.addEventListener('click', () => go(+k.dataset.go));
  $('[data-next]', show).addEventListener('click', () => go((on + 1) % 9)); stopKey.addEventListener('click', () => stop(true));
  for (const b of $$('[data-watch]', show)) b.addEventListener('click', () => watch(b));
  for (const a of $$('a[href$="#work"]')) a.addEventListener('click', (e) => { if (e.metaKey || e.ctrlKey || e.shiftKey) return; e.preventDefault(); history.pushState(null, '', '#work'); go(1); });
  $('[data-lines]', show).addEventListener('focusin', (e) => { const n = +e.target.closest('[data-ch]').dataset.ch; if (n !== on && wide.matches) go(n); });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') return stop(true);
    if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || show.getBoundingClientRect().bottom < innerHeight * .9) return;
    const n = /^[0-8]$/.test(e.key) ? +e.key : e.key === 'ArrowDown' && on < 8 ? on + 1 : e.key === 'ArrowUp' && on > 0 ? on - 1 : -1; if (n >= 0) { e.preventDefault(); go(n); }
  });
  alive($('.host-me', show));
}
const show = $('[data-show]');
if (show && !still) television(show);

/* ── the menu keeps the key of where you are pressed, on the front page too ── */
if (show) {
  const keyOf = (id) => $(`.bank a[href$="#${id}"]`), reached = (id) => $(`#${id}`).getBoundingClientRect().top < innerHeight / 2; let asked = 0;
  const press = () => {
    asked = 0; const at = reached('contact') ? 'contact' : (show.dataset.on ? +show.dataset.on > 0 : reached('work')) ? 'work' : '';
    for (const id of ['work', 'contact']) id === at ? keyOf(id).setAttribute('aria-current', 'location') : keyOf(id).removeAttribute('aria-current');
  };
  press(); addEventListener('scroll', () => { asked ||= requestAnimationFrame(press); }, { passive: true }); addEventListener('resize', press);
}

/* ── a project: its frames switch on one after the other ── */
if (!still) {
  const lit = new IntersectionObserver((all) => all.filter((e) => e.isIntersecting).forEach((e, i) => { lit.unobserve(e.target); e.target.style.setProperty('--wait', `${i * 140}ms`); e.target.classList.add('is-lit'); }), { threshold: .3 });
  $$('.frame').forEach((f) => { f.classList.add('is-dark'); lit.observe(f); });
}
$$('[data-player]').forEach((box) => { const v = player(box); v.controls = false; box.addEventListener('film:play', () => { v.controls = true; }, { once: true }); for (const [what, is] of [['play', true], ['pause', false], ['end', false]]) box.addEventListener(`film:${what}`, () => box.closest('.telly').classList.toggle('is-playing', is)); });

/* ── the guide: a picked programme lights up in the list ── */
$$('.guide a').forEach((a) => a.addEventListener('click', () => { $$('.entry').forEach((x) => x.classList.toggle('is-picked', `#${x.id}` === a.hash)); $$('.guide a').forEach((x) => x.toggleAttribute('data-picked', x === a)); }));

/* ── the postcard: a postmark lands on it, and it slides off the table ── */
$$('[data-contact]').forEach((form) => contactForm(form, {
  async onSent() {
    if (still) return; const mark = $('.postmark', form);
    await mark.animate([{ opacity: 0, transform: 'rotate(-14deg) scale(2.2)' }, { opacity: 1, transform: 'rotate(-14deg) scale(1)' }], { duration: 260, easing: 'cubic-bezier(.3,.9,.4,1)', fill: 'forwards' }).finished; await new Promise((r) => setTimeout(r, 420));
    await form.animate([{ transform: getComputedStyle(form).transform }, { transform: 'translate(-26px, 6px) rotate(-2deg)', offset: .22 }, { transform: 'translate(120vw, -90px) rotate(12deg)' }], { duration: 820, easing: 'cubic-bezier(.6,0,.7,.4)' }).finished; mark.getAnimations().forEach((a) => a.cancel());
  },
}));

$$('[data-calendly]').forEach((box) => { calendly(box); box.addEventListener('call:booked', () => { $('[data-onair]').classList.add('is-on'); $('[data-state]').textContent = 'You’re booked. Calendly is emailing you the details.'; }); });
