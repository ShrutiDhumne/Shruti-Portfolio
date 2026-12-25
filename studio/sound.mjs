/**
 * Everything you hear: the two voices, a quiet music bed and a few soft interface sounds.
 * The music and the sounds are made here from sine waves, so there is nothing to license.
 */
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, rm } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const VOICE = join(HERE, 'voice');
const RATE = 48000;
/* w explains, m asks. Hers is a voice that comes with the Mac. His is acted by a speech model that runs
   on this computer (lib/act.py): each line has a direction, and takes.json says which take was best. */
const VOICES = { w: { voice: 'com.apple.siri.natural.Riya', rate: 0.53, bright: 1.045 }, m: { speaker: 'aiden' } };
const PYTHON = process.env.VOICE_PYTHON ?? join(homedir(), '.cache/portfolio-voice/venv/bin/python');

const run = (cmd, args, input) => new Promise((ok, no) => {
  const p = spawn(cmd, args, { stdio: [input ? 'pipe' : 'ignore', 'pipe', 'pipe'] }); const out = []; let err = '';
  p.stdout.on('data', (d) => out.push(d)); p.stderr.on('data', (d) => { err += d; });
  p.on('close', (c) => (c ? no(new Error(`${cmd} ${c}: ${err.slice(-600)}`)) : ok({ out: Buffer.concat(out), err })));
  if (input) p.stdin.end(input);
});
const read = async (file, filter) => { const { out } = await run('ffmpeg', ['-hide_banner', '-loglevel', 'error', '-i', file, ...(filter ? ['-af', filter] : []), '-ac', '1', '-ar', String(RATE), '-f', 'f32le', '-']); return new Float32Array(out.buffer, out.byteOffset, out.length / 4).slice(); };
const index = () => readFile(join(VOICE, 'index.json'), 'utf8').then(JSON.parse).catch(() => ({}));

/* how loud the line is, 25 times a second, as digits 0 to 9: it moves the meter in the picture */
const levels = (v) => { const step = RATE / 25; let out = ''; for (let a = 0; a < v.length; a += step) { let e = 0; const b = Math.min(v.length, a + step); for (let i = a; i < b; i++) e += v[i] ** 2; out += Math.min(9, Math.round(Math.sqrt(e / (b - a)) * 42)); } return out; };

/** Speak any line that hasn't been spoken yet. lines: [[who, text, direction], …] */
export async function speak(lines) {
  await mkdir(VOICE, { recursive: true });
  const known = await index(); const todo = []; const takes = JSON.parse(await readFile(join(HERE, 'takes.json'), 'utf8'));
  for (const [who, text, how] of lines) {
    const v = VOICES[who]; const acted = v.speaker ? { how, seed: takes[text] ?? 1 } : {};
    const id = createHash('sha1').update(JSON.stringify([v, text, acted])).digest('hex').slice(0, 12);
    if (known[`${who}|${text}`]?.id !== id) todo.push({ who, text, id, ...v, ...acted, out: join(VOICE, `${id}.${v.speaker ? 'wav' : 'caf'}`) });
  }
  if (!todo.length) return 0;
  const list = join(VOICE, 'todo.json');
  /* one after the other: both are heavy */
  for (const [cmd, tool, some] of [['swift', 'speak.swift', todo.filter((x) => x.voice)], [PYTHON, 'act.py', todo.filter((x) => x.speaker)]]) {
    if (!some.length) continue;
    await writeFile(list, JSON.stringify(some));
    const { out } = await run(cmd, [join(HERE, 'lib', tool), list]);
    const bad = String(out).split('\n').filter((l) => /^(MISSING|TIMEOUT)/.test(l)); if (bad.length) throw new Error(bad.join('\n'));
  }
  for (const x of todo) {
    /* clean the ends, take out rumble, even out the level, add a little clarity */
    const clean = await read(x.out, `${x.bright ? `aresample=${RATE},asetrate=${RATE * x.bright},aresample=${RATE},` : ''}silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold=-48dB:start_silence=0.06,areverse,highpass=f=75,acompressor=threshold=-22dB:ratio=2.2:attack=6:release=140,treble=g=1.5:f=5200`);
    let sum = 0; let n = 0; let peak = 0;
    for (let i = 0; i + 960 <= clean.length; i += 960) { let e = 0; for (let j = i; j < i + 960; j++) { e += clean[j] ** 2; peak = Math.max(peak, Math.abs(clean[j])); } e /= 960; if (e > 1e-5) { sum += e; n++; } }
    const gain = Math.min(10 ** (-19 / 20) / Math.sqrt(sum / n), 0.98 / peak); for (let i = 0; i < clean.length; i++) clean[i] *= gain;
    await writeFile(join(VOICE, `${x.id}.f32`), Buffer.from(clean.buffer)); await rm(x.out);
    known[`${x.who}|${x.text}`] = { id: x.id, d: +(clean.length / RATE).toFixed(3), e: levels(clean) };
  }
  await writeFile(join(VOICE, 'index.json'), `${JSON.stringify(known, null, 1)}\n`); await rm(list);
  return todo.length;
}

/* ── the music bed ───────────────────────────────────────────────── */
const hz = (n) => 440 * 2 ** ((n - 69) / 12);
/* four calm progressions: [bass note, chord notes] per bar */
const MOODS = [
  { bpm: 84, bars: [[38, [57, 62, 66, 69]], [35, [57, 62, 66, 71]], [31, [59, 62, 66, 69]], [33, [57, 61, 64, 71]]], steps: [0, 2, 1, 3, 2, 1, 3, 2] },
  { bpm: 78, bars: [[36, [55, 60, 64, 71]], [33, [55, 60, 64, 67]], [29, [57, 60, 64, 67]], [31, [55, 59, 62, 69]]], steps: [0, 1, 3, 2, 1, 3, 2, 1] },
  { bpm: 90, bars: [[33, [57, 60, 64, 71]], [29, [57, 60, 65, 69]], [36, [55, 60, 64, 67]], [31, [55, 59, 62, 69]]], steps: [0, 3, 1, 2, 3, 1, 2, 3] },
  { bpm: 82, bars: [[41, [57, 60, 65, 69]], [36, [55, 60, 64, 67]], [38, [57, 62, 65, 69]], [34, [58, 62, 65, 69]]], steps: [0, 1, 2, 3, 2, 1, 2, 3] },
];
function music(seconds, mood) {
  const n = Math.ceil(seconds * RATE); const L = new Float32Array(n); const R = new Float32Array(n); const wetL = new Float32Array(n); const wetR = new Float32Array(n);
  const { bpm, bars, steps } = MOODS[mood % MOODS.length]; const beat = 60 / bpm; const bar = beat * 4;
  const note = (at, len, f, amp, pan, attack, release, colour, wet) => {
    const a = Math.floor(at * RATE); const b = Math.min(n, Math.floor((at + len + release) * RATE)); const gl = amp * Math.cos((pan + 1) * Math.PI / 4); const gr = amp * Math.sin((pan + 1) * Math.PI / 4);
    for (let i = Math.max(0, a); i < b; i++) {
      const t = (i - a) / RATE; const e = Math.min(1, t / attack) * (t > len ? Math.max(0, 1 - (t - len) / release) ** 2 : 1); const s = colour(t, f) * e;
      L[i] += s * gl; R[i] += s * gr; wetL[i] += s * gl * wet; wetR[i] += s * gr * wet;
    }
  };
  const pad = (t, f) => { const w = 2 * Math.PI * f * t; return Math.sin(w) + 0.5 * Math.sin(w * 1.003 + 1) + 0.5 * Math.sin(w * 0.997 + 2) + 0.18 * Math.sin(2 * w) * (1 + 0.4 * Math.sin(t * 1.7)); };
  const keys = (t, f) => { const w = 2 * Math.PI * f * t; return Math.sin(w + 1.1 * Math.exp(-t * 7) * Math.sin(w * 2)) * Math.exp(-t * 2.6) + 0.12 * Math.sin(w * 4) * Math.exp(-t * 14); };
  const bass = (t, f) => { const w = 2 * Math.PI * f * t; return (Math.sin(w) + 0.25 * Math.sin(2 * w)) * Math.exp(-t * 0.7); };
  for (let b = 0; b * bar < seconds; b++) {
    const [low, chord] = bars[b % bars.length]; const at = b * bar; const lift = b > 0 ? 1 : 0.6;
    chord.forEach((c, i) => note(at, bar * 0.94, hz(c - 12), 0.055, (i - 1.5) * 0.4, 0.7, 1.1, pad, 0.5));
    if (b > 0) { note(at, beat * 1.7, hz(low), 0.16, 0, 0.02, 0.5, bass, 0); note(at + beat * 2.5, beat * 1.1, hz(low), 0.11, 0, 0.02, 0.4, bass, 0); }
    steps.forEach((s, i) => { if ((b * 8 + i) % 5 !== 3) note(at + i * beat / 2 + (i % 2) * 0.012, beat * 0.9, hz(chord[s] + (i === 4 ? 12 : 0)), 0.085 * lift * (i % 2 ? 0.7 : 1), Math.sin(i * 2.1) * 0.5, 0.006, 0.5, keys, 0.9); });
  }
  /* a small room: four combs a side, slightly different lengths, softened */
  const room = (src, dst, sizes) => { for (const size of sizes) { const buf = new Float32Array(size); let p = 0; let soft = 0; for (let i = 0; i < n; i++) { const o = buf[p]; soft += 0.35 * (o - soft); buf[p] = src[i] + soft * 0.8; dst[i] += o * 0.12; p = (p + 1) % size; } } };
  room(wetL, L, [1687, 1933, 2251, 2543]); room(wetR, R, [1741, 1997, 2203, 2609]);
  return [L, R];
}

/* ── soft interface sounds ───────────────────────────────────────── */
const SOUNDS = {
  click: [0.05, (t) => (Math.sin(2 * Math.PI * 1900 * t) * 0.5 + (Math.random() * 2 - 1) * 0.35) * Math.exp(-t * 130), 0.16],
  soft: [0.7, (t) => (Math.sin(2 * Math.PI * 880 * t) + 0.5 * Math.sin(2 * Math.PI * 1318.5 * Math.max(0, t - 0.07)) * (t > 0.07 ? 1 : 0)) * Math.exp(-t * 7) * Math.min(1, t / 0.004), 0.09],
  low: [0.5, (t) => (Math.sin(2 * Math.PI * 311 * t) + 0.6 * Math.sin(2 * Math.PI * 233 * Math.max(0, t - 0.1)) * (t > 0.1 ? 1 : 0)) * Math.exp(-t * 8) * Math.min(1, t / 0.006), 0.11],
  rise: [0.8, (() => { let s = 0; return (t) => { const e = Math.sin(Math.min(1, t / 0.8) * Math.PI) ** 2; s += (0.02 + 0.1 * t) * (Math.random() * 2 - 1 - s); return s * e * 2.2; }; })(), 0.11],
  end: [2.2, (t) => [587.33, 739.99, 880, 1108.73].reduce((a, f, i) => { const x = t - i * 0.07; return x < 0 ? a : a + Math.sin(2 * Math.PI * f * x) * Math.exp(-x * 2.2) * Math.min(1, x / 0.005); }, 0), 0.05],
};

/** Mix one film's sound and write it as an AAC file at -16 LUFS. */
export async function mix({ lines, sounds, duration, mood }, file) {
  const n = Math.ceil(duration * RATE); const known = await index(); const [L, R] = music(duration, mood);
  const talk = new Float32Array(n);
  for (const l of lines) {
    const raw = await readFile(join(VOICE, `${known[`${l.who}|${l.text}`].id}.f32`)); const v = new Float32Array(raw.buffer.slice(raw.byteOffset, raw.byteOffset + raw.length));
    const a = Math.round(l.start * RATE); for (let i = 0; i < v.length && a + i < n; i++) talk[a + i] += v[i];
  }
  /* the music steps back while someone speaks, and fades at both ends */
  let env = 0; const out = Buffer.alloc(n * 8); let rms = 0; for (let i = 0; i < n; i++) rms += L[i] ** 2 + R[i] ** 2; const level = 10 ** (-37 / 20) / Math.sqrt(rms / (2 * n));
  const fx = new Float32Array(n); for (const s of sounds) { const [len, f, amp] = SOUNDS[s.kind]; const a = Math.round(s.t * RATE); for (let i = 0; i < len * RATE && a + i < n; i++) fx[a + i] += f(i / RATE) * amp; }
  for (let i = 0; i < n; i++) {
    const x = Math.abs(talk[i]); env += (x > env ? 0.002 : 0.00004) * (x - env); const duck = 1 + 0.75 * (1 - Math.min(1, env / 0.03)); const t = i / RATE; const fade = Math.min(1, t / 0.8) * Math.min(1, Math.max(0, (duration - t) / 1.6));
    out.writeFloatLE(talk[i] + fx[i] * 0.55 * fade + L[i] * level * duck * fade, i * 8); out.writeFloatLE(talk[i] + fx[i] * 0.55 * fade + R[i] * level * duck * fade, i * 8 + 4);
  }
  const src = ['-hide_banner', '-nostats', '-f', 'f32le', '-ar', String(RATE), '-ac', '2', '-i', '-'];
  const { err } = await run('ffmpeg', [...src, '-af', 'loudnorm=I=-16:TP=-2:LRA=11:print_format=json', '-f', 'null', '-'], out);
  const m = JSON.parse(err.slice(err.lastIndexOf('{'), err.lastIndexOf('}') + 1));
  await run('ffmpeg', [...src, '-y', '-af', `loudnorm=I=-16:TP=-2:LRA=11:measured_I=${m.input_i}:measured_TP=${m.input_tp}:measured_LRA=${m.input_lra}:measured_thresh=${m.input_thresh}:offset=${m.target_offset}:linear=true,aresample=${RATE}`, '-c:a', 'aac', '-b:a', '128k', file], out);
}
