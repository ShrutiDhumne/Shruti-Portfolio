/**
 * The network map. One drawing, used by the pages, the moving map and the films.
 * 0,0 is Shruti's interchange in the middle. Everything turns at 45 degrees.
 *
 * The map is true: a project sits on the line for the kind of work it does, and on the ring if it uses AI.
 */
export const R = 620; // the ring line
export const HUB = 320; // Shruti's station
export const LINE = 26; // how thick a line is
const q = R * Math.SQRT1_2;

/** Lines to follow, in words. */
export const LINES = [
  { id: 'sales', name: 'Sales' },
  { id: 'team', name: 'Team' },
  { id: 'ads', name: 'Ads' },
  { id: 'ring', name: 'Uses AI' },
];

/** A line's class name on the pages. Ad blockers hide anything called "ads". */
export const cls = (id) => (id === 'ads' ? 'gold' : id);

/** side: where the name goes on the map. The order is the order of the ride. */
export const STOPS = [
  { slug: 'sales-call-tracker', x: -q, y: -q, on: ['sales', 'ring'], side: 'nw', name: ['Sales Call', 'Tracker'] },
  { slug: 'operations-command-center', x: q, y: -q, on: ['team', 'ring'], side: 'ne', name: ['Operations', 'Command Center'] },
  { slug: 'customer-journey-portal', x: R, y: 0, on: ['sales', 'ring'], side: 'e-up', name: ['Customer', 'Journey Portal'] },
  { slug: 'ad-attribution-platform', x: 1000, y: 0, on: ['sales', 'ads'], side: 'n', name: ['Ad Attribution', 'Platform'] },
  { slug: 'automatic-ads', x: q, y: q, on: ['ads', 'ring'], side: 'se', name: ['Automatic Ads'] },
  { slug: 'company-knowledge-assistant', x: -q, y: q, on: ['team', 'ring'], side: 'w', name: ['Company Knowledge', 'Assistant'] },
  { slug: 'coach-scheduling-portal', x: -900, y: 570, on: ['team'], side: 's', name: ['Coach Scheduling', 'Portal'] },
  { slug: 'compliance-screening-system', x: -1390, y: 570, on: ['team'], side: 's', name: ['Compliance', 'Screening System'] },
];
export const stopOf = (slug) => STOPS.find((s) => s.slug === slug);

/** A path through points, with every corner rounded. r can be a list, one for each corner. */
export function bend(points, r = 110, start = 'M') {
  const f = (n) => Math.round(n * 10) / 10;
  let d = `${start}${f(points[0][0])} ${f(points[0][1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [a, b, c] = [points[i - 1], points[i], points[i + 1]];
    const la = Math.hypot(a[0] - b[0], a[1] - b[1]), lc = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.min((Array.isArray(r) ? r[i] ?? 22 : r), la * 0.5, lc * 0.5);
    const p = [b[0] + ((a[0] - b[0]) / la) * k, b[1] + ((a[1] - b[1]) / la) * k], n = [b[0] + ((c[0] - b[0]) / lc) * k, b[1] + ((c[1] - b[1]) / lc) * k];
    d += `L${f(p[0])} ${f(p[1])}Q${f(b[0])} ${f(b[1])} ${f(n[0])} ${f(n[1])}`;
  }
  const e = points[points.length - 1]; return `${d}L${f(e[0])} ${f(e[1])}`;
}

const adsEast = [[q, q], [850, q], [1000, q - 150], [1000, 0]];
const teamWest = [[-q, q], [-570, 570], [-1640, 570], [-1760, 690], [-1760, 2600]];
/** on the still map the team line stops at a buffer, because nothing carries it on */
export const TEAM_STILL = bend([[0, 0], ...teamWest.slice(0, 4), [-1760, 960]], 120), BUFFER = 'M-1808 960h96';
/** What is painted, from the bottom up. The lines start in the middle, so they can grow out of it. */
export const PATHS = [
  { id: 'ring', d: `M${-q} ${-q}A${R} ${R} 0 0 1 ${q} ${q}A${R} ${R} 0 0 1 ${-q} ${-q}` },
  { id: 'sales', d: bend([[0, 0], [-q, -q]]) }, { id: 'sales', d: bend([[0, 0], [1000, 0]]) },
  { id: 'team', d: bend([[0, 0], [q, -q]]) }, { id: 'team', d: bend([[0, 0], ...teamWest], 120) },
  { id: 'ads', d: bend([[0, 0], [q, q]]) }, { id: 'ads', d: bend(adsEast, 130) },
];
/** The end of the line: the other three come in from the right and run down beside the Team line, 46 apart. */
export const GAP = 46;
export const APPROACH = ['sales', 'ads', 'ring'].map((id, i) => {
  const k = i + 1, x = -1760 + k * GAP, y = 1130 + k * GAP, c = 190 - k * GAP * 0.586;
  return { id, d: bend([[600, y], [x + c, y], [x, y + c], [x, 2600]], 90) };
});
/** Water, as on every city map. */
export const RIVER = bend([[-430, -3200], [-430, -930], [-790, -570], [-790, 230], [-300, 720], [330, 720], [930, 1320], [930, 12000]], 230);
export const RIVER_WIDTH = 150;

/** The ride: from the interchange to every stop, then off to the last one. */
export const LEGS = [
  bend([[0, 0], [-q, -q]]),
  `M${-q} ${-q}A${R} ${R} 0 0 1 ${q} ${-q}`,
  `M${q} ${-q}A${R} ${R} 0 0 1 ${R} 0`,
  bend([[R, 0], [1000, 0]]),
  bend([...adsEast].reverse()),
  `M${q} ${q}A${R} ${R} 0 0 1 ${-q} ${q}`,
  bend([[-q, q], [-570, 570], [-900, 570]], 120),
  bend([[-900, 570], [-1390, 570]]),
  bend([[-1390, 570], [-1640, 570], [-1760, 690], [-1760, 1500]], 120),
];
