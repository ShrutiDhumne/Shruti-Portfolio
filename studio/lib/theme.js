/* One set of colours per theme. Scenes read T; the CSS reads the same values as variables. */
const LIGHT = { bg: '#eceff3', win: '#ffffff', t: '#14181d', t2: '#5a6572', t3: '#87929e', line: '#e4e8ed', fill: '#f4f6f8', good: '#11794a', goodBg: '#e1f5ea', bad: '#c0361e', badBg: '#fce9e4', warn: '#8a5a00', warnBg: '#fbf0d6', shade: 'rgba(20,32,48,.30)', edge: 'rgba(20,32,48,.08)', skel: '#dfe4ea' };
const DARK = { bg: '#0c0f13', win: '#14181e', t: '#eceff3', t2: '#9da8b4', t3: '#6f7a87', line: '#262d36', fill: '#1b2028', good: '#55cf92', goodBg: '#153426', bad: '#ff917b', badBg: '#3b1f19', warn: '#ecba57', warnBg: '#372b14', shade: 'rgba(0,0,0,.65)', edge: 'rgba(255,255,255,.09)', skel: '#2b323c' };
export const T = { dark: false, ...LIGHT };

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
export const mix = (a, b, p) => { const x = rgb(a); const y = rgb(b); return `#${x.map((v, i) => Math.round(v * p + y[i] * (1 - p)).toString(16).padStart(2, '0')).join('')}`; };

/** c: solid accent (white text sits on it) · ct: accent for text and lines · tint: a wash of it */
export function setTheme(name, accent) {
  Object.assign(T, name === 'dark' ? DARK : LIGHT, { dark: name === 'dark', c: accent });
  T.ct = T.dark ? mix(accent, '#ffffff', 0.58) : accent;
  T.tint = T.dark ? mix(accent, T.win, 0.26) : mix(accent, '#ffffff', 0.1);
  for (const [k, v] of Object.entries(T)) if (typeof v === 'string') document.documentElement.style.setProperty(`--${k.replace(/[A-Z]/g, (m) => `-${m.toLowerCase()}`)}`, v);
  document.documentElement.dataset.theme = name;
}
