import { $, $$, calendly, clamp, contactForm, films, lerp, player, reduced, smooth, theme, themeSwitch } from '/metro-map/shared/kit.js';

const root = document.documentElement;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/* night and day: the other map slides over this one */
themeSwitch(() => { if (document.startViewTransition && !reduced()) document.startViewTransition(() => theme.flip()); else theme.flip(); });
films();
$$('[data-player]').forEach(player);
$$('[data-calendly]').forEach(calendly);
/* when a message has gone, a train takes the form away */
$$('[data-contact]').forEach((f) => contactForm(f, { onSent: async () => { if (reduced()) return; f.setAttribute('data-leaving', ''); await wait(1050); f.removeAttribute('data-leaving'); } }));

/* ── the menu: a train that stops where you are ── */
const strip = $('.strip-in'), stripTrain = $('.strip-train'); let stripAt = null;
function moveStrip(id, slide = true) {
  const a = $(`[data-at="${id}"]`, strip); if (!a) return;
  if (id !== stripAt && $('[data-ride]')) for (const x of $$('a', strip)) { if (x === a) x.setAttribute('aria-current', id === 'home' ? 'page' : 'true'); else x.removeAttribute('aria-current'); }
  stripAt = id; stripTrain.toggleAttribute('data-go', slide && !reduced()); stripTrain.style.transform = `translateX(${a.offsetLeft + a.offsetWidth / 2}px)`; stripTrain.setAttribute('data-on', '');
}
{ /* coming from another page, the train rides on from the stop it was at */
  const now = $('[aria-current]', strip)?.dataset.at ?? 'home'; let was = null; try { was = sessionStorage.getItem('stop'); sessionStorage.setItem('stop', now); } catch { /* private window */ }
  document.fonts.ready.then(() => { if (was && was !== now && !$('[data-ride]')) { moveStrip(was, false); requestAnimationFrame(() => requestAnimationFrame(() => moveStrip(now))); } else moveStrip(stripAt ?? now, false); });
  addEventListener('resize', () => moveStrip(stripAt ?? now, false));
}

/* ── Shruti blinks, and looks where you point ── */
const face = $('.hub .me');
if (face && !reduced()) {
  let seen = true; new IntersectionObserver(([e]) => { seen = e.isIntersecting; }).observe(face);
  (async () => { for (;;) { await wait(2600 + Math.random() * 3600); if (!seen || document.hidden) continue; face.setAttribute('data-blink', ''); await wait(120); face.removeAttribute('data-blink'); } })();
  const head = $('.me-head', face), eyes = $$('.me-eye', face); let due = false, mx = 0, my = 0;
  addEventListener('pointermove', (e) => { mx = e.clientX; my = e.clientY; if (due || !seen || e.pointerType === 'touch') return; due = true; requestAnimationFrame(() => { due = false; const b = face.getBoundingClientRect(); const x = clamp((mx - b.left - b.width / 2) / (innerWidth * 0.5), -1, 1), y = clamp((my - b.top - b.height * 0.28) / (innerHeight * 0.6), -1, 1); for (const i of eyes) i.style.translate = `${(x * 5).toFixed(1)}px ${(y * 3).toFixed(1)}px`; head.setAttribute('transform', `rotate(${(x * 1.6).toFixed(2)} 0 230)`); }); }, { passive: true });
}

/* ── the departure board: letters on flaps, which turn once when the page opens and again when a call is booked ── */
const board = $('[data-board]');
if (board) {
  const spell = (li, text, wait0) => { let n = 0; const words = text.split(' ').map((w) => { const s = document.createElement('span'); for (const c of w) { const f = document.createElement('i'); f.className = 'flap'; f.textContent = c; f.style.fontStyle = 'normal'; if (!reduced()) { f.classList.add('turn'); f.style.animationDelay = `${wait0 + n++ * 22}ms`; } s.append(f); } return s; }); const f = document.createElement('div'); f.className = 'flaps'; f.setAttribute('aria-hidden', 'true'); f.append(...words); const say = document.createElement('span'); say.className = 'sr'; say.textContent = text; li.replaceChildren(say, f); };
  $$('li', board).forEach((li, i) => spell(li, li.textContent, 150 + i * 260));
  /* the message takes over all three rows, so nothing on the page moves; it's read out once, whole, from the last one */
  document.addEventListener('call:booked', () => { const said = $('.state', board).dataset.booked.split('|'); board.setAttribute('data-done', ''); $$('li', board).forEach((li, i) => { spell(li, said[i], i * 180); $('.sr', li).textContent = i < 2 ? '' : said.join(' '); }); });
}

if ($('[data-line]')) import('./line.js').then((m) => $$('[data-line]').forEach(m.pageLine));
if ($('[data-ride]')) import('./ride.js').then((m) => m.start({ moveStrip }));
