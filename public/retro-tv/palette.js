/**
 * One colour family per channel. The pages and the films both read it.
 * eve / day: wall, lower panel, floor, rug. light: what the screen throws into the room.
 * band: four neighbouring stripes, dark to light. solid: the film's colour, deep enough for white words.
 */
export const CHANNELS = [
  { slug: '', eve: ['#14434e', '#0f3640', '#0a2730', '#1b5560'], day: ['#8ac7c2', '#71b2ad', '#f0dcb6', '#e58a4e'], ink: '#12323a', light: '#f0b45a', band: ['#b7452a', '#e0752f', '#f2b134', '#f8dfae'], solid: '#b7452a' },
  { slug: 'sales-call-tracker', eve: ['#124a39', '#0d3b2d', '#092a20', '#1b6049'], day: ['#96caa7', '#7db792', '#f0e0bd', '#2f8a67'], ink: '#0f3527', light: '#5cc596', band: ['#0f6a4e', '#2f9468', '#8dbf5a', '#f2cf63'], solid: '#0f7a5a' },
  { slug: 'ad-attribution-platform', eve: ['#6f4109', '#5a3407', '#3f2404', '#8b5510'], day: ['#f4c165', '#e6ab44', '#f6e5c2', '#c86f2c'], ink: '#452a05', light: '#ffc45c', band: ['#9a4a12', '#cf6f16', '#eea02b', '#f8d583'], solid: '#a86000' },
  { slug: 'operations-command-center', eve: ['#17407b', '#123364', '#0c2549', '#21539a'], day: ['#97bdea', '#7ea9de', '#efe0c4', '#2f63ad'], ink: '#0f2b55', light: '#7fb4ff', band: ['#1b4f9c', '#2f79c9', '#55a9d6', '#a9dcd6'], solid: '#1f66c2' },
  { slug: 'customer-journey-portal', eve: ['#6c2b11', '#58220c', '#3f1808', '#8a3a19'], day: ['#f3a884', '#e79168', '#f6e2c6', '#b8481d'], ink: '#4c1b08', light: '#ff9a63', band: ['#9c3415', '#cf5620', '#ee8a34', '#f8c667'], solid: '#bd4a16' },
  { slug: 'company-knowledge-assistant', eve: ['#3c2f88', '#312571', '#231a54', '#5043a6'], day: ['#bcafef', '#a697e4', '#f0e0c8', '#5a49b8'], ink: '#271d5e', light: '#ab9bff', band: ['#46359f', '#7a50b5', '#c2629f', '#f0a07a'], solid: '#5b46d0' },
  { slug: 'coach-scheduling-portal', eve: ['#0c4c54', '#093e45', '#062c32', '#14646d'], day: ['#83c7ca', '#6bb3b7', '#f2dfba', '#d9743a'], ink: '#0a373d', light: '#5fd0d4', band: ['#0b6a74', '#1f9593', '#7cc4a0', '#f1dc8c'], solid: '#0b7580' },
  { slug: 'automatic-ads', eve: ['#6c1f45', '#591838', '#401028', '#8b2d5b'], day: ['#f0a6c2', '#e38dad', '#f6e2cd', '#a92a60'], ink: '#4e1230', light: '#ff8fb8', band: ['#8f2355', '#c23c62', '#ea6f55', '#f7b45e'], solid: '#b5316b' },
  { slug: 'compliance-screening-system', eve: ['#385310', '#2d440b', '#1f3007', '#4c6e1a'], day: ['#bdd284', '#a9c16c', '#f2e4c0', '#5f8a22'], ink: '#263a08', light: '#b8dc6a', band: ['#466f10', '#7a9a1f', '#bdb834', '#f3d968'], solid: '#4c7a12' },
];

/** The same colours as CSS classes .c0 to .c8. */
export const paletteCss = () => CHANNELS.map((c, i) => {
  const vars = ([wall, panel, floor, rug]) => `--wall:${wall};--panel:${panel};--floor:${floor};--rug:${rug};--glow:${c.light};`;
  const band = c.band.map((b, n) => `--b${n + 1}:${b};`).join('');
  return `.c${i}{${vars(c.eve)}${band}--solid:${c.solid};--ink:${c.ink};--text:#fbf0da;--soft:#e6d8bd}\n:root[data-theme="light"] .c${i}{${vars(c.day)}--text:${c.ink};--soft:${c.ink}}`;
}).join('\n') + '\n';
