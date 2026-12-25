/**
 * Shruti's avatar, drawn in code: every shape is placed by hand, there is no photo in it.
 *
 *   npm run avatar
 *
 * It draws the picture, then hands it to scripts/portrait.mjs, which makes the files the site uses.
 * 0,0 is the point between the eyes.
 */
import { execFileSync } from "node:child_process";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import sharp from "sharp";

const C = {
  skin: "#d6a085", shade: "#ba7f66", deep: "#7a4434",
  hair: "#1d1315", hairMid: "#38262a", hairLight: "#5b4144",
  coat: "#3b3478", coatShade: "#2b2559", coatLine: "#6a60b8", top: "#f0e6da", topShade: "#cfc0ae", metal: "#e6bd7a",
};

const r = (n) => Math.round(n * 100) / 100;
/** Smooth line through points. A third value of 1 makes that point a corner. */
function S(p, closed = false, t = 0.5) {
  const n = p.length, at = (i) => closed ? p[(i + n) % n] : p[Math.max(0, Math.min(n - 1, i))];
  let d = `M${r(p[0][0])} ${r(p[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const a = at(i - 1), b = at(i), c = at(i + 1), e = at(i + 2), k = t / 3 * 2;
    const c1 = b[2] ? [b[0] + (c[0] - b[0]) / 3, b[1] + (c[1] - b[1]) / 3] : [b[0] + (c[0] - a[0]) * k / 2, b[1] + (c[1] - a[1]) * k / 2];
    const c2 = c[2] ? [c[0] - (c[0] - b[0]) / 3, c[1] - (c[1] - b[1]) / 3] : [c[0] - (e[0] - b[0]) * k / 2, c[1] - (e[1] - b[1]) * k / 2];
    d += `C${r(c1[0])} ${r(c1[1])} ${r(c2[0])} ${r(c2[1])} ${r(c[0])} ${r(c[1])}`;
  }
  return d + (closed ? "Z" : "");
}
const flip = (p) => p.map(([x, y, c]) => [-x, y, c]);
const both = (f) => f(1) + f(-1);
const side = (p, s) => s === 1 ? p : flip(p);
const P = (d, fill, more = "") => `<path d="${d}" fill="${fill}" ${more}/>`;
const L = (d, stroke, w, more = "") => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
/** A stroke that starts and ends thin. */
function taper(p, w, fill, more = "") {
  const dense = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 8; j++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)], u = j / 8;
    dense.push([0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u ** 3))); }
  dense.push(p[p.length - 1]);
  const up = [], dn = [];
  dense.forEach((q, i) => { const a = dense[Math.max(0, i - 1)], b = dense[Math.min(dense.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (dense.length - 1), h = w * Math.sin(Math.PI * u) ** 0.7 / 2;
    up.push([q[0] - (b[1] - a[1]) / l * h, q[1] + (b[0] - a[0]) / l * h]); dn.push([q[0] + (b[1] - a[1]) / l * h, q[1] - (b[0] - a[0]) / l * h]); });
  return P("M" + [...up, ...dn.reverse()].map((q) => `${r(q[0])} ${r(q[1])}`).join("L") + "Z", fill, more);
}

/** A lock of hair: a centre line, a width at each point, thin at the end. */
function lock(p, w, fill, more = "") {
  const d = []; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < 10; j++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], e = p[Math.min(p.length - 1, i + 2)], u = j / 10;
    d.push([...[0, 1].map((k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * u ** 3)), w[i] + (w[i + 1] - w[i]) * (u * u * (3 - 2 * u))]); }
  d.push([p.at(-1)[0], p.at(-1)[1], w.at(-1)]);
  const up = [], dn = [];
  d.forEach((q, i) => { const a = d[Math.max(0, i - 1)], b = d[Math.min(d.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, h = q[2] / 2, nx = (b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    up.push([q[0] - nx * h, q[1] + ny * h]); dn.push([q[0] + nx * h, q[1] - ny * h]); });
  return P("M" + [...up, ...dn.reverse()].map((q) => `${r(q[0])} ${r(q[1])}`).join("L") + "Z", fill, more);
}
const faceR = [[0, -186], [78, -174], [121, -112], [133, -40], [132.5, 10], [130, 56], [121, 100], [100, 139], [70, 168], [37, 189], [0, 196]];
const face = S([...faceR, ...flip(faceR.slice(1, -1)).reverse()], true);
const neck = S([[-70, 120], [-70, 200], [-78, 250], [-126, 290], [-110, 420], [0, 480], [110, 420], [126, 290], [78, 250], [70, 200], [70, 120]], true);

const backHair = S([[0, -216], [78, -203], [138, -146], [162, -66], [170, 30], [182, 130], [196, 230], [206, 330], [190, 430], [120, 470], [0, 380], [-130, 470], [-190, 420], [-200, 300], [-186, 180], [-176, 80], [-168, -20], [-158, -90], [-130, -152], [-74, -202]], true);
const capL = S([[-4, -217, 1], [-66, -208], [-126, -166], [-159, -92], [-171, -10], [-180, 70], [-184, 170], [-150, 200], [-134, 120], [-134, 40], [-131, -26], [-120, -74], [-90, -110], [-46, -126], [-2, -133, 1]], true);
const capR = S([[-4, -217, 1], [62, -210], [122, -170], [154, -100], [165, -20], [170, 50], [158, 40], [152, -8], [138, -40], [126, -70], [96, -108], [50, -126], [-2, -133, 1]], true);
const curtain = [ // the side in front of the shoulder, back to front. Each lock starts inside the hair above it.
  [[[-146, -90], [-161, 20], [-171, 140], [-187, 270], [-199, 390], [-182, 500], [-146, 580], [-112, 622]], [0, 26, 48, 70, 80, 66, 34, 0]],
  [[[-136, -40], [-138, 60], [-134, 180], [-122, 300], [-104, 410], [-98, 490], [-90, 556], [-62, 592]], [0, 16, 36, 52, 58, 48, 26, 0]],
  [[[-150, -60], [-158, 60], [-168, 190], [-184, 310], [-188, 420], [-164, 520], [-126, 588], [-88, 620]], [0, 26, 48, 64, 70, 58, 32, 0]],
  [[[-142, -30], [-146, 90], [-146, 210], [-146, 320], [-138, 430], [-128, 520], [-114, 590], [-84, 632]], [0, 20, 36, 48, 54, 44, 24, 0]],
  [[[-160, -30], [-170, 90], [-188, 220], [-212, 340], [-222, 440], [-204, 530], [-172, 590], [-150, 616]], [0, 10, 18, 26, 28, 24, 12, 0]],
  [[[-138, 40], [-134, 160], [-124, 280], [-106, 390], [-92, 474], [-86, 534], [-66, 574]], [0, 8, 16, 22, 22, 14, 0]],
];
/* ── clothes ── */
const body = S([[-80, 250, 1], [-140, 284], [-226, 316], [-290, 358], [-326, 430], [-350, 550], [-368, 690], [-380, 800, 1], [380, 800, 1], [368, 690], [350, 550], [326, 430], [290, 358], [226, 316], [140, 284], [80, 250, 1], [40, 320], [0, 334], [-40, 320]], true);
const top = S([[-116, 270, 1], [-66, 326], [0, 350], [66, 326], [116, 270, 1], [170, 800, 1], [-170, 800, 1]], true);
const coat = (s) => S(side([[82, 250, 1], [142, 284], [228, 316], [291, 358], [327, 430], [351, 550], [369, 690], [381, 800, 1], [16, 800, 1], [54, 690], [86, 560], [104, 440], [102, 340]], s), true);
const lapel = (s) => S(side([[82, 250, 1], [118, 262], [150, 288], [186, 372, 1], [160, 392, 1], [184, 418, 1], [160, 540], [96, 700], [48, 800, 1], [16, 800, 1], [54, 690], [86, 560], [104, 440], [102, 340]], s), true);

const defs = `<defs><clipPath id="cf"><path d="${face}"/></clipPath><clipPath id="cn"><path d="${neck}"/></clipPath><clipPath id="cb"><path d="${body}"/></clipPath><clipPath id="ct"><path d="${top}"/></clipPath><clipPath id="cL"><path d="${capL}"/></clipPath><clipPath id="cR"><path d="${capR}"/></clipPath></defs>`;
const wrap = (x) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-481 -301 962 1084" width="1540" height="1736">${defs}${x}</svg>`;
const T = (deg, x) => `<g transform="rotate(${deg} 0 230)">${x}</g>`;

const round = (s) => S(side([[16, 2], [20, -20], [40, -33], [66, -36], [94, -31], [112, -10], [111, 18], [96, 44], [67, 54], [38, 48], [20, 28]], s), true);
const specs = (col, w, tint = 0) => (tint ? both((s) => P(round(s), "#ffffff", `opacity="${tint}"`)) : "") + both((s) => L(round(s), col, w) + L(S(side([[111, -12], [126, -15], [147, -12]], s)), col, w)) + L("M-16.5 -5C-9 -15 9 -15 16.5 -5", col, w);

/* glasses, eyes, brows and a smile */
const features = ({ shade, deep, metal }) => `
  ${both((s) => `<ellipse cx="${84 * s}" cy="72" rx="24" ry="15" fill="#d8674f" opacity=".32"/>`)}
  ${both((s) => `<ellipse cx="${58 * s}" cy="3" rx="8.6" ry="11" fill="#1b1012"/><circle cx="${58 * s - 3}" cy="-1.5" r="2.8" fill="#fff"/>` + lock(side([[36, 0], [46, -11], [60, -15.5], [74, -12], [86, -4], [92, -9]], s), [1, 4, 5.4, 5, 3.4, 0], "#1b1012"))}
  ${both((s) => lock(side([[26, -44], [50, -51], [78, -53], [104, -41], [116, -31]], s), [6, 11, 10, 6, 0], "#231517"))}
  ${taper([[4, 28], [11, 56], [13, 64], [2, 70], [-9, 67]], 3.8, deep, 'opacity=".75"')}
  ${P(S([[-42, 104, 1], [-20, 110], [0, 112], [20, 110], [42, 104, 1], [30, 124], [14, 133], [0, 135], [-14, 133], [-30, 124]], true), "#7c2f2e")}${P(S([[-37, 106.5, 1], [0, 113], [37, 106.5, 1], [28, 117], [0, 122], [-28, 117]], true), "#fffaf5")}
  ${specs(metal, 4.6)}`;

function draw({ skin, shade, deep, hair, hairMid, hairLight, coat: cA, coatShade, coatLine, top: tA, topShade, metal }, tilt = 4) {
  const ring = (d, w) => L(d, metal, w);
  const long = curtain.map(([p, w], i) => lock(p, w, [hair, hair, hairMid, hair, hairMid, hair][i])).join("")
    + [[[[-156, -10], [-166, 120], [-186, 250], [-203, 370], [-194, 470], [-158, 560]], [0, 4, 8, 9, 7, 0]], [[[-142, 60], [-142, 190], [-138, 300], [-126, 410], [-114, 500], [-118, 570]], [0, 4, 7, 8, 6, 0]]].map(([p, w]) => lock(p, w, hairLight)).join("");
  const band = (s) => `<g clip-path="url(#${s === 1 ? "cR" : "cL"})">` + lock(side([[14, -178], [62, -166], [106, -128], [134, -76], [146, -20]], s).map(([x, y]) => [x - 3, y]), [0, 15, 20, 14, 0], hairMid) + lock(side([[14, -196], [66, -184], [114, -144], [144, -86], [156, -20]], s).map(([x, y]) => [x - 3, y]), [0, 5, 7, 5, 0], hairLight) + "</g>";
  return wrap(`${T(tilt, P(backHair, hair))}
  ${P(neck, skin)}<g clip-path="url(#cn)">${P(S([[-140, 100], [-86, 190], [-44, 236], [10, 256], [66, 238], [104, 200], [140, 100]], true), shade)}</g>
  <g transform="scale(.94 1)">${P(top, tA)}<g clip-path="url(#ct)">${P(S([[60, 320], [130, 270], [200, 500], [60, 800], [10, 800], [70, 640], [92, 470]], true), topShade)}</g>
  ${P(coat(-1), cA)}${P(coat(1), cA)}<g clip-path="url(#cb)">${P(S([[300, 360], [330, 430], [262, 540], [262, 800], [420, 800], [400, 360]], true), coatShade)}
  ${P(S([[186, 372, 1], [204, 404], [180, 560], [110, 720], [66, 804], [48, 800], [96, 700], [160, 540]], true), coatShade)}${P(S([[-150, 300], [-226, 330], [-236, 470], [-190, 640], [-120, 650], [-100, 480]], true), coatShade)}
  ${P(S([[-276, 420], [-262, 530], [-262, 660], [-272, 804], [-282, 804], [-274, 660], [-272, 530]], true), coatLine)}</g>
  ${P(lapel(-1), cA)}${P(lapel(1), cA)}${both((s) => L(S(side([[186, 372, 1], [160, 392, 1], [184, 418, 1]], s)), coatLine, 3) + L(S(side([[184, 418, 1], [160, 540], [96, 700], [48, 800, 1]], s)), coatLine, 2.4) + L(S(side([[82, 250, 1], [118, 262], [150, 288], [186, 372, 1]], s)), coatLine, 2.4))}</g>
  ${T(tilt, `${P(S([[128, -10], [142, -20], [153, -12], [155, 12], [149, 38], [140, 60], [128, 66]], true), shade)}${P(face, skin)}
   <g clip-path="url(#cf)">${P(S([[150, -140], [112, -70], [116, 20], [104, 100], [72, 150], [6, 198], [60, 230], [190, 180], [180, -60]], true), shade)}${P(S([[-150, -30], [-116, -52], [-80, -88], [-40, -110], [0, -116], [46, -110], [90, -86], [122, -48], [150, -26], [150, -200], [-150, -200]], true), shade)}</g>
   ${features({ shade, deep, metal, hair })}
   ${P(capR, hair)}${band(1)}${ring("M138 60c-13 5 -15 36 1 40c15 2 18 -30 5 -39", 4)}
   ${P(capL, hair)}${long}${band(-1)}`)}`);
}
const svg = draw(C);
const tmp = await mkdtemp(join(tmpdir(), "avatar-"));
try {
  await sharp(Buffer.from(svg)).png().toFile(join(tmp, "me.png"));
  execFileSync("node", [join(import.meta.dirname, "../../scripts/portrait.mjs"), join(tmp, "me.png")], { stdio: "inherit" });
} finally { await rm(tmp, { recursive: true, force: true }); }
