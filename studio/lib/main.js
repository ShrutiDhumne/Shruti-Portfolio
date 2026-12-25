import { setTheme } from './theme.js';

const q = new URLSearchParams(location.search);
const id = q.get('scene') ?? 'sales-call-tracker';
const theme = q.get('theme') ?? 'dark';
const stage = document.getElementById('stage');

await Promise.all(['400 20px Geist', '600 40px Geist'].map((f) => document.fonts.load(f)));
await document.fonts.ready;

const meta = await import('../scenes/index.js').then((m) => m.films[id]);
setTheme(theme, meta.accent);
const { createKit } = await import('./kit.js');
const { default: build } = await import(`../scenes/${id}.js`);
const k = createKit(stage, meta);
const spoken = await fetch('/voice/index.json').then((r) => (r.status === 200 ? r.json() : {})).catch(() => ({}));
k.voice = Object.fromEntries(Object.entries(spoken).map(([key, x]) => [key, x.d])); k.levels = Object.fromEntries(Object.entries(spoken).map(([key, x]) => [key, x.e]));
const start = k.open(meta.name, meta.line);
const endAt = build(k, start);
const f = k.finish(k.end(endAt, meta.name, meta.result));
window.__duration = f.duration; window.__seek = f.seek; window.__seekPicture = f.seekPicture; window.__stills = k.stills ?? [6];
window.__info = { duration: +f.duration.toFixed(2), from: +f.toFilm(start + 0.35).toFixed(2), to: +f.toFilm(endAt - 0.1).toFixed(2), captions: f.captions, lines: f.lines.map((l) => [l.start, +(l.start + l.d).toFixed(2), l.who, l.text]) };
window.__say = f.lines.map((l) => [l.who, l.text, l.how]);
window.__sound = { lines: f.lines, sounds: f.sounds, duration: f.duration, mood: meta.mood };
await document.fonts.ready;

if (q.has('play')) {
  let t0 = null;
  const loop = (n) => { t0 ??= n; window.__seek(((n - t0) / 1000) % window.__duration); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
} else if (q.has('t')) window.__seek(+q.get('t'));
window.__ready = true;
