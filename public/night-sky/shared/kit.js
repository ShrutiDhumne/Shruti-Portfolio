/**
 * What every design does the same way: dark and light, the films, the contact form and Calendly.
 * How any of it looks is up to each design's own style.css.
 *
 *   import { theme, films, player, contactForm, calendly, reduced } from '/night-sky/shared/kit.js';
 */
const root = document.documentElement;
const quiet = matchMedia('(prefers-reduced-motion: reduce)');
/** true when the visitor asked their computer for less movement */
export const reduced = () => quiet.matches;
export const $ = (s, el = document) => el.querySelector(s);
export const $$ = (s, el = document) => [...el.querySelectorAll(s)];
export const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
export const smooth = (x) => { const t = clamp(x); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;

/* ── dark and light ──────────────────────────────────────────────
   Always opens dark. Light lasts until the page is loaded again. */
const watchers = new Set();
export const theme = {
  get: () => (root.dataset.theme === 'light' ? 'light' : 'dark'),
  set(next) { if (next === theme.get()) return; root.dataset.theme = next; for (const f of watchers) f(next); },
  flip() { theme.set(theme.get() === 'dark' ? 'light' : 'dark'); },
  /** runs now and after every change */
  on(f) { watchers.add(f); f(theme.get()); return () => watchers.delete(f); },
};
/** Any button with data-theme-switch. Its label always says what pressing it does. */
export function themeSwitch(press = () => theme.flip()) {
  for (const b of $$('[data-theme-switch]')) b.addEventListener('click', (e) => press(e, b));
  theme.on((t) => { for (const b of $$('[data-theme-switch]')) b.setAttribute('aria-label', t === 'dark' ? 'Switch to light' : 'Switch to dark'); });
}

/* ── films ─────────────────────────────────────────────────────── */
const MEDIA = root.dataset.media; // where this design's films are
const ONE = root.dataset.films === 'one'; // one film for both dark and light
export const filmFile = (slug, end) => `${MEDIA}/${slug}${ONE ? '' : `-${theme.get()}`}${end}`;

/**
 * Silent previews: <div data-film="slug">, with the still picture inside.
 * Nothing downloads until the preview is on screen, and it stops as soon as it isn't.
 * To hold one back, set data-hold on it; take it off to let it play.
 */
export function films(scope = document) {
  for (const box of $$('[data-film]', scope)) {
    if (box.film) continue;
    const v = Object.assign(document.createElement('video'), { muted: true, loop: true, playsInline: true, preload: 'none', tabIndex: -1 });
    v.setAttribute('aria-hidden', 'true'); v.muted = true; box.append(v); box.film = v;
    let seen = false;
    const run = () => {
      if (!seen || reduced() || box.hasAttribute('data-hold') || document.hidden) { v.pause(); return; }
      const src = filmFile(box.dataset.film, '-loop.mp4');
      if (v.dataset.src !== src) { const at = v.currentTime; v.dataset.src = src; v.src = src; if (at) v.addEventListener('loadedmetadata', () => { v.currentTime = at; }, { once: true }); }
      v.play().catch(() => {});
    };
    v.addEventListener('playing', () => box.setAttribute('data-playing', ''));
    new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }, { threshold: 0.25 }).observe(box);
    new MutationObserver(run).observe(box, { attributes: true, attributeFilter: ['data-hold'] });
    quiet.addEventListener('change', run); document.addEventListener('visibilitychange', run);
    theme.on(() => { if (v.dataset.src && v.dataset.src !== filmFile(box.dataset.film, '-loop.mp4')) box.removeAttribute('data-playing'); run(); });
  }
}

/**
 * The film with sound: <div data-player="slug"><video …></video><button data-play>…</button></div>
 * Changing theme swaps the file and carries on from the same second.
 * Sends "film:play", "film:pause" and "film:end" from the box, so the design can react.
 */
export function player(box) {
  const v = $('video', box), start = $('[data-play]', box), slug = box.dataset.player;
  const tell = (what) => box.dispatchEvent(new CustomEvent(`film:${what}`, { bubbles: true }));
  start?.addEventListener('click', () => { v.play().catch(() => {}); v.focus({ preventScroll: true }); });
  v.addEventListener('play', () => { box.setAttribute('data-started', ''); tell('play'); });
  v.addEventListener('pause', () => tell('pause')); v.addEventListener('ended', () => tell('end'));
  theme.on(() => {
    const src = filmFile(slug, '.mp4'); v.poster = filmFile(slug, '.webp');
    if (v.dataset.src === src) return;
    v.dataset.src = src;
    if (v.getAttribute('src') === src) return;
    const at = v.currentTime, going = !v.paused && !v.ended; v.src = src;
    if (!at && !going) return;
    v.preload = 'auto';
    v.addEventListener('loadedmetadata', () => { v.currentTime = at; if (going) v.play().catch(() => {}); }, { once: true }); v.load();
  });
  return v;
}

/* ── contact form ────────────────────────────────────────────────
   Every message goes into Shruti's Google Form "Portfolio website: new message", which keeps it and
   emails Shruti. The numbers are the form's own names for its questions. */
const FORM_URL = 'https://docs.google.com/forms/d/e/1FAIpQLSe9rC5iSlKPuyXQWCJjp5znVkvXCqtCyPKq1jzg_cemPcJn1A/formResponse';
const QUESTIONS = { name: 'entry.798613429', email: 'entry.1802663072', company: 'entry.2006936176', need: 'entry.1763640961', message: 'entry.813681520' };
function wrong(v) {
  const e = {}, email = v.email.trim(), message = v.message.trim();
  if (!v.name.trim()) e.name = 'Please tell me your name.';
  if (!email) e.email = 'I need an email to reply to.'; else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) e.email = 'That doesn’t look like a full email address.';
  if (!message) e.message = 'Tell me a bit about what you need.'; else if (message.length < 10) e.message = 'A little more detail would help.';
  return e;
}
/**
 * <form data-contact> made with fields() in html.mjs, a [data-sent] panel after it, and a [data-failed] line inside it.
 * onSent runs after the message has gone, before the thank-you shows; it may return a promise (an animation).
 */
export function contactForm(form, { onSent } = {}) {
  const sent = $('[data-sent]', form.parentElement), failed = $('[data-failed]', form), send = $('[type=submit]', form), label = send.textContent;
  const values = () => Object.fromEntries(Object.keys(QUESTIONS).map((k) => [k, form.elements[k]?.value ?? '']));
  const show = (k, text) => { const i = form.elements[k], p = $(`[data-err="${k}"]`, form); if (!i || !p) return; p.textContent = text ?? ''; p.hidden = !text; i.toggleAttribute('aria-invalid', !!text); if (text) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', p.id); } else i.removeAttribute('aria-describedby'); };
  form.noValidate = true;
  form.addEventListener('input', (e) => show(e.target.name));
  form.addEventListener('submit', async (e) => {
    e.preventDefault(); if (form.hasAttribute('data-sending')) return;
    const v = values(), bad = wrong(v); for (const k of ['name', 'email', 'message']) show(k, bad[k]);
    const first = ['name', 'email', 'message'].find((k) => bad[k]); if (first) { form.elements[first].focus(); return; }
    form.setAttribute('data-sending', ''); send.disabled = true; send.textContent = 'Sending'; failed.hidden = true;
    try {
      if (!form.elements.botcheck?.value) { // a bot fills in the hidden field: say yes, send nothing
        const body = new URLSearchParams(); for (const k in QUESTIONS) body.set(QUESTIONS[k], v[k].trim());
        await fetch(FORM_URL, { method: 'POST', mode: 'no-cors', body });
      }
      await onSent?.(form, v); form.hidden = true; sent.hidden = false; $('h2,h3', sent)?.focus(); form.reset();
    } catch {
      /* the same message is one click away in their own email app */
      const a = $('a', failed), to = a.dataset.mail; a.href = `mailto:${to}?subject=${encodeURIComponent(v.need || 'A message from your site')}&body=${encodeURIComponent([v.message, '', v.name, v.company].join('\n').trim())}`; failed.hidden = false;
    }
    form.removeAttribute('data-sending'); send.disabled = false; send.textContent = label;
  });
  $('[data-again]', sent)?.addEventListener('click', () => { sent.hidden = true; form.hidden = false; form.elements.name.focus(); });
}

/* ── Calendly ────────────────────────────────────────────────────
   Shruti's own Calendly page inside the site. It has no dark version, so style.css turns its colours round in the dark.
   [data-calendly] gets data-ready when it's open, data-slow when it can't be reached, data-booked after a booking. */
const CALENDLY = 'https://calendly.com';
export function calendly(box) {
  const f = document.createElement('iframe'); f.title = box.dataset.title;
  f.src = `${box.dataset.calendly}?embed_domain=${encodeURIComponent(location.host)}&embed_type=Inline&hide_event_type_details=1`;
  box.append(f);
  addEventListener('message', (e) => {
    if (e.origin !== CALENDLY || e.source !== f.contentWindow) return;
    const { event, payload } = e.data ?? {};
    if (event === 'calendly.page_height') { const h = parseInt(payload?.height, 10); if (h) box.style.minHeight = `${Math.max(h, 700)}px`; } // so it never needs a scroll bar of its own
    if (event === 'calendly.event_type_viewed') box.setAttribute('data-ready', '');
    if (event === 'calendly.event_scheduled') { box.setAttribute('data-booked', ''); box.dispatchEvent(new CustomEvent('call:booked', { bubbles: true })); }
    if (/date_and_time_selected|event_scheduled/.test(event) && box.getBoundingClientRect().top < 68) box.scrollIntoView({ block: 'start' });
  });
  setTimeout(() => { if (!box.hasAttribute('data-ready')) box.setAttribute('data-slow', ''); }, 10_000);
}
