/**
 * Renders the project films, their previews and the pictures, in light and dark.
 *
 *   node render.mjs                          everything (about half an hour)
 *   node render.mjs automatic-ads            just this one
 *   node render.mjs automatic-ads --sheet    a contact sheet, to check a scene quickly
 *   node render.mjs --theme=dark             only one theme (works with every mode)
 *   node render.mjs --voices                 speak new lines, then write times, captions and transcripts
 *   node render.mjs --sound                  mix the sound again and put it on films that already exist
 *   node render.mjs --pictures               only each film's three still pictures
 *   node render.mjs --serve                  then open http://localhost:4310/?scene=automatic-ads&play
 *
 * Needs ffmpeg (with libx264) and Google Chrome (or CHROME_PATH). Voices need a Mac.
 * It runs one job at a time on purpose.
 */
import { createServer } from 'node:http';
import { readFile, writeFile, mkdir, rename, rm, stat } from 'node:fs/promises';
import { spawn } from 'node:child_process';
import { extname, join, dirname, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';
import { tmpdir } from 'node:os';
import { chromium } from 'playwright-core';
import { films } from './scenes/index.js';
import { speak, mix } from './sound.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, '..', 'public', 'media');
const args = process.argv.slice(2);
const has = (f) => args.includes(`--${f}`);
const names = args.filter((a) => !a.startsWith('--'));
const themes = [args.find((a) => a.startsWith('--theme='))?.slice(8)].filter(Boolean); if (!themes.length) themes.push('light', 'dark');
const ids = names.length ? names : Object.keys(films);
const FPS = 30;

const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.json': 'application/json' };
const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  try {
    const file = join(HERE, path === '/' ? 'index.html' : path);
    const body = await readFile(file);
    res.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream', 'cache-control': 'no-store' }); res.end(body);
  } catch { res.writeHead(path.endsWith('index.json') || path.endsWith('favicon.ico') ? 204 : 404); res.end(); }
});
await new Promise((r) => server.listen(has('serve') ? 4310 : 0, '127.0.0.1', r));
const base = `http://127.0.0.1:${server.address().port}`;
if (has('serve')) { console.log(`${base}/?scene=${ids[0]}&theme=dark&play`); await new Promise(() => {}); }

const ff = (a, input) => new Promise((ok, no) => {
  const p = spawn('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-y', ...a], { stdio: [input ? 'pipe' : 'ignore', 'inherit', 'inherit'] });
  p.on('close', (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok())); if (input) input(p.stdin);
});

const browser = await chromium.launch({ ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : { channel: 'chrome' }), args: ['--force-color-profile=srgb', '--font-render-hinting=none'] });
async function open(query, scale, size = [1600, 1000]) {
  const page = await browser.newPage({ viewport: { width: size[0], height: size[1] }, deviceScaleFactor: scale });
  page.on('pageerror', (e) => console.error('  page error:', query, e.message)); page.on('console', (m) => { if (m.type() === 'error') console.error('  console:', query, m.text()); });
  await page.goto(`${base}/?${query}`); await page.waitForFunction(() => window.__ready, null, { timeout: 6000 });
  return page;
}
const shot = async (cdp, format = 'jpeg') => Buffer.from((await cdp.send('Page.captureScreenshot', { format, quality: format === 'jpeg' ? 96 : 84, optimizeForSpeed: format === 'jpeg' })).data, 'base64');
const ask = async (id, what) => { const page = await open(`scene=${id}`, 0.2); const v = await page.evaluate((w) => window[w], what); await page.close(); return v; };
/* the poster, then two more: seen at 1920 x 1200, without captions */
async function pictures(id, theme) {
  const page = await open(`scene=${id}&theme=${theme}`, 1.2); const cdp = await page.context().newCDPSession(page);
  for (const [i, t] of (await page.evaluate(() => window.__stills)).entries()) { await page.evaluate((x) => window.__seekPicture(x), t); await writeFile(join(OUT, i === 0 ? `${id}-${theme}.webp` : `${id}-${i}-${theme}.webp`), await shot(cdp, 'webp')); }
  await page.close();
}
const clock = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
await mkdir(OUT, { recursive: true });

if (has('voices')) {
  const lines = []; for (const id of ids) lines.push(...(await ask(id, '__say')));
  console.log(`${await speak(lines)} new lines spoken`);
  const file = join(HERE, '..', 'src', 'content', 'clips.json'); const clips = names.length ? JSON.parse(await readFile(file, 'utf8')) : {};
  for (const id of ids) {
    const info = await ask(id, '__info'); clips[id] = info;
    await writeFile(join(OUT, `${id}.vtt`), `WEBVTT\n\n${info.lines.map(([a, b, who, text]) => `${clock(a)} --> ${clock(b + 0.15)}\n<v ${who === 'm' ? 'Manager' : 'Guide'}>${text}`).join('\n\n')}\n`);
    console.log(id, `${info.duration.toFixed(1)}s`, info.duration > 60 ? 'TOO LONG' : '');
  }
  await writeFile(file, `${JSON.stringify(clips, null, 1)}\n`);
} else if (has('pictures')) {
  for (const id of ids) for (const theme of themes) { await pictures(id, theme); console.log(id, theme, 'pictures'); }
} else if (has('sheet')) {
  for (const id of ids) for (const theme of themes) {
    const page = await open(`scene=${id}&theme=${theme}`, +(process.env.SCALE ?? 0.4)); const cdp = await page.context().newCDPSession(page);
    const dur = await page.evaluate(() => window.__duration); const n = +(process.env.N ?? 24); const from = +(process.env.FROM ?? 0); const to = +(process.env.TO ?? dur); const cols = +(process.env.COLS ?? 4);
    await ff(['-f', 'image2pipe', '-framerate', '1', '-c:v', 'mjpeg', '-i', '-', '-vf', `tile=${cols}x${Math.ceil(n / cols)}:padding=6`, '-frames:v', '1', join(process.env.SHEETS ?? tmpdir(), `${id}-${theme}.jpg`)], async (s) => {
      for (let i = 0; i < n; i++) { await page.evaluate((t) => window.__seek(t), from + ((to - from) * (i + 0.5)) / n); s.write(await shot(cdp)); } s.end();
    });
    console.log(id, theme, `${dur.toFixed(1)}s`); await page.close();
  }
} else if (has('sound')) {
  for (const id of ids) {
    const audio = join(tmpdir(), `${id}.m4a`); await mix(await ask(id, '__sound'), audio);
    for (const theme of themes) { const file = join(OUT, `${id}-${theme}.mp4`); await ff(['-i', file, '-i', audio, '-map', '0:v', '-map', '1:a', '-c', 'copy', '-shortest', '-movflags', '+faststart', `${file}.new.mp4`]); await rename(`${file}.new.mp4`, file); }
    await rm(audio); console.log(id, 'sound');
  }
} else {
  for (const id of ids) {
    const audio = join(tmpdir(), `${id}.m4a`); await mix(await ask(id, '__sound'), audio);
    for (const theme of themes) {
      const began = Date.now();
      const page = await open(`scene=${id}&theme=${theme}`, 1); const cdp = await page.context().newCDPSession(page);
      const info = await page.evaluate(() => window.__info); const frames = Math.round(info.duration * FPS); const file = join(OUT, `${id}-${theme}.mp4`); const loop = join(OUT, `${id}-${theme}-loop.mp4`);
      const colour = ['-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-color_range', 'tv', '-movflags', '+faststart', '-threads', '3'];
      await ff(['-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-', '-i', audio, '-map', '0:v', '-map', '1:a', '-vf', 'scale=1600:1000:out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '22', '-tune', 'animation', ...colour, '-c:a', 'copy', '-shortest', file], async (s) => {
        let last = null; let at = -1;
        for (let f = 0; f < frames; f++) {
          await page.evaluate((t) => window.__seek(t), f / FPS); last = await shot(cdp); at = f;
          if (!s.write(last)) await new Promise((r) => s.once('drain', r));
        }
        if (at >= 0) s.write(last); s.end();
      });
      await ff(['-ss', String(info.from), '-to', String(info.to), '-i', file, '-an', '-vf', 'scale=960:600:flags=lanczos', '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-tune', 'animation', '-g', '60', ...colour, loop]);
      await page.close(); await pictures(id, theme);
      const mb = async (f) => `${((await stat(f)).size / 1e6).toFixed(1)}MB`;
      console.log(id, theme, `${info.duration}s`, await mb(file), await mb(loop), `in ${((Date.now() - began) / 1000).toFixed(0)}s`);
    }
    await rm(audio);
  }
}
await browser.close(); server.close();
