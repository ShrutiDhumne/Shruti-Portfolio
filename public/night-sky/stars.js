/**
 * The eight constellations, one per project. The pages, the turning sky and the films all draw from here.
 * Coordinates run about -170 to 170 in both directions, with y going down.
 *
 * stars: [x, y, size]   lines: pairs of stars, in the order they get joined   shape: the thing itself, drawn faintly behind
 * steps: one star for each step under "How it works", in drawing order   tilt: how far the figure leans, in degrees
 */
const loop = (a, b) => [...Array.from({ length: b - a }, (_, i) => [a + i, a + i + 1]), [b, a]];
const chain = (...p) => p.slice(1).map((x, i) => [p[i], x]);

export const figures = {
  /* a telephone receiver */
  'sales-call-tracker': {
    what: 'a telephone receiver', tilt: -38,
    stars: [[-152, 62, 4.4], [-164, 4, 2.6], [-120, -70, 3.2], [-44, -104, 4.4], [44, -104, 2.8], [120, -70, 3.2], [164, 4, 4.6], [152, 62, 3], [84, 72, 2.6], [72, 12, 4.2], [40, -50, 2.4], [-40, -50, 2.4], [-72, 12, 4.2], [-84, 72, 2.8]],
    lines: loop(0, 13), steps: [0, 3, 6, 9, 12],
    shape: 'M-158 58C-176 8 -158 -52 -112 -82C-64 -113 64 -113 112 -82C158 -52 176 8 158 58C153 74 141 82 126 80L90 76C73 73 63 58 66 40C69 16 60 -30 40 -43C20 -53 -20 -53 -40 -43C-60 -30 -69 16 -66 40C-63 58 -73 73 -90 76L-126 80C-141 82 -153 74 -158 58Z',
  },
  /* a megaphone, sounding */
  'ad-attribution-platform': {
    what: 'a megaphone', tilt: -14,
    stars: [[-150, -28, 4.2], [-66, -40, 2.8], [82, -114, 4.8], [104, 2, 2.6], [82, 118, 4.8], [-66, 46, 2.8], [-150, 34, 4], [-84, 128, 3], [-38, 128, 3], [-30, 62, 2.4], [130, -56, 2.4], [164, -76, 3.2], [142, 2, 2.4], [182, 2, 3.6], [130, 60, 2.4], [164, 80, 3.2]],
    lines: [...chain(0, 1, 2, 3, 4, 5, 6, 0), [1, 5], ...chain(5, 7, 8, 9), [10, 11], [12, 13], [14, 15]], steps: [0, 2, 4, 6],
    shape: 'M-146 -34L-66 -44L76 -120C92 -128 108 -116 108 -98L108 102C108 120 92 132 76 124L-66 50L-146 40C-156 38 -162 32 -162 24V-18C-162 -26 -156 -32 -146 -34ZM-88 54L-28 66L-30 122C-31 132 -36 138 -46 138H-76C-86 138 -91 132 -91 122Z',
  },
  /* a bell */
  'operations-command-center': {
    what: 'a bell', tilt: 11,
    stars: [[0, -146, 4.4], [58, -100, 2.8], [88, -24, 4.4], [98, 44, 2.6], [134, 96, 4.6], [-134, 96, 4.6], [-98, 44, 2.6], [-88, -24, 4.4], [-58, -100, 2.8], [-32, 120, 2.6], [0, 146, 4], [32, 120, 2.6]],
    lines: [...loop(0, 8), [9, 10], [10, 11]], steps: [0, 2, 4, 5, 7],
    shape: 'M0 -150C12 -150 20 -142 20 -130V-122C64 -110 92 -70 92 -22C92 38 106 60 134 84C144 94 138 106 124 106H-124C-138 106 -144 94 -134 84C-106 60 -92 38 -92 -22C-92 -70 -64 -110 -20 -122V-130C-20 -142 -12 -150 0 -150ZM-36 118H36C32 138 18 150 0 150C-18 150 -32 138 -36 118Z',
  },
  /* a winding road that ends at a flag */
  'customer-journey-portal': {
    what: 'a winding road to a flag', tilt: 0,
    stars: [[-156, 142, 4.6], [-66, 146, 2.6], [30, 134, 3], [104, 92, 4.4], [72, 44, 2.6], [-14, 26, 4.2], [-88, -4, 2.8], [-84, -52, 4.4], [-16, -72, 2.6], [58, -74, 3.4], [58, -170, 4.6], [146, -140, 4], [58, -110, 2.8]],
    lines: chain(0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 12, 10, 11, 12), steps: [0, 3, 5, 7, 10],
    road: 'M-166 144C-70 154 40 148 92 108C132 76 92 44 -14 28C-70 20 -112 -2 -98 -38C-88 -66 -30 -74 58 -74', roadWidth: 34,
    shape: 'M52 -176H64V-70H52ZM64 -174L156 -140L64 -106Z',
  },
  /* an open book */
  'company-knowledge-assistant': {
    what: 'an open book', tilt: -5,
    stars: [[0, -64, 4.4], [-66, -98, 2.6], [-160, -88, 4.6], [-160, 84, 4.4], [-66, 74, 2.6], [0, 108, 4.4], [66, 74, 2.6], [160, 84, 4.4], [160, -88, 4.6], [66, -98, 2.6], [-124, -44, 2], [-44, -44, 2], [-124, 2, 2], [-44, 4, 2], [44, -44, 2], [124, -44, 2], [44, 4, 2], [124, 2, 2]],
    lines: [...loop(0, 9), [0, 5], [10, 11], [12, 13], [14, 15], [16, 17]], steps: [0, 2, 3, 5, 7],
    shape: 'M0 -66C-40 -102 -108 -110 -158 -96C-164 -94 -168 -90 -168 -84V82C-168 90 -162 94 -154 92C-106 80 -42 82 0 116C42 82 106 80 154 92C162 94 168 90 168 82V-84C168 -90 164 -94 158 -96C108 -110 40 -102 0 -66Z',
  },
  /* a calendar page */
  'coach-scheduling-portal': {
    what: 'a calendar page', tilt: 6,
    stars: [[-128, -98, 4.4], [128, -98, 4.4], [128, 126, 4.6], [-128, 126, 4.4], [-128, -40, 2.8], [128, -40, 2.8], [-62, -98, 2.4], [-62, -142, 3.4], [62, -98, 2.4], [62, -142, 3.4], [-68, 12, 2.8], [0, 12, 2.8], [68, 12, 4.4], [-68, 72, 2.8], [0, 72, 2.8], [68, 72, 2.8]],
    lines: [[6, 7], [8, 9], [0, 1], [1, 2], [2, 3], [3, 0], [4, 5], [10, 11], [11, 12]], steps: [7, 1, 2, 3, 12],
    shape: 'M-122 -106H122C132 -106 138 -100 138 -90V124C138 134 132 140 122 140H-122C-132 140 -138 134 -138 124V-90C-138 -100 -132 -106 -122 -106ZM-70 -150H-54V-106H-70ZM54 -150H70V-106H54Z',
  },
  /* a clapperboard with a play sign */
  'automatic-ads': {
    what: 'a clapperboard', tilt: -4,
    stars: [[-140, -22, 4.6], [140, -22, 4.4], [140, 128, 4.6], [-140, 128, 4.4], [-152, -66, 3], [112, -158, 4.4], [126, -116, 2.8], [-66, -96, 2], [-92, -38, 2], [22, -127, 2], [-6, -68, 2], [-34, 14, 3.2], [48, 54, 4.4], [-34, 94, 3.2]],
    lines: [[0, 4], [4, 7], [7, 9], [9, 5], [5, 6], [6, 10], [10, 8], [8, 0], [7, 8], [9, 10], [0, 1], [1, 2], [2, 3], [3, 0], [11, 12], [12, 13], [13, 11]], steps: [5, 1, 3, 12],
    shape: 'M-138 -28H138C146 -28 150 -24 150 -16V126C150 134 146 138 138 138H-138C-146 138 -150 134 -150 126V-16C-150 -24 -146 -28 -138 -28ZM-164 -70L108 -167C114 -169 119 -167 121 -161L133 -124C135 -118 132 -113 127 -111L-144 -14Z',
  },
  /* a magnifying glass with a tick in it */
  'compliance-screening-system': {
    what: 'a magnifying glass', tilt: 0,
    stars: [[-30, -140, 4.4], [48, -108, 2.8], [80, -32, 4.4], [48, 44, 3.4], [-30, 76, 4.4], [-108, 44, 2.8], [-140, -32, 4.4], [-108, -108, 2.8], [88, 104, 2.4], [148, 144, 4.8], [-80, -30, 2.8], [-42, 10, 4.2], [26, -72, 2.8]],
    lines: [...loop(0, 7), [3, 8], [8, 9], [10, 11], [11, 12]], steps: [0, 2, 4, 6, 11],
    shape: 'M-30 -152A120 120 0 1 1 -30.1 -152ZM42 58L60 40L158 128C170 140 170 152 160 162C150 172 138 172 126 160Z',
  },
};

const n = (v) => Math.round(v * 10) / 10;
/** The step each line belongs to: the one whose star it leads to. Lines after the last step's star finish the figure with it. */
export function lineSteps(f) {
  let at = -1; const last = f.steps.length - 1;
  return f.lines.map(([a, b]) => {
    if (f.steps[at + 1] === a) at++;
    const step = Math.min(at + 1, last);
    if (f.steps[at + 1] === b) at++;
    return step;
  });
}
/** One constellation as SVG. Lines carry --i (their turn) and data-s (their step), stars data-step when they stand for one. */
export function figure(slug, { cls = '', label = '' } = {}) {
  const f = figures[slug], ls = lineSteps(f), total = f.lines.length;
  return `<svg class="figure ${cls}" viewBox="-200 -200 400 400" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}><g transform="rotate(${f.tilt})">${f.road ? `<path class="f-road" d="${f.road}" stroke-width="${f.roadWidth}"/>` : ''}<path class="f-shape" d="${f.shape}"/>${f.lines.map(([a, b], i) => `<path class="f-line" pathLength="1" style="--i:${i};--n:${total}" data-s="${ls[i]}" d="M${n(f.stars[a][0])} ${n(f.stars[a][1])}L${n(f.stars[b][0])} ${n(f.stars[b][1])}"/>`).join('')}${f.stars.map(([x, y, r], i) => `<circle class="f-star" cx="${n(x)}" cy="${n(y)}" r="${r}"${f.steps.includes(i) ? ` data-step="${f.steps.indexOf(i)}"` : ''}/>`).join('')}</g></svg>`;
}
