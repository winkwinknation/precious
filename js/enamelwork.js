// Enamel: coloured glass, ground to powder and melted onto metal, in small cells between thin wires. Ten patterns.
// They sit on a piece exactly like filigree does (filwork.js: the same petals, the same map of heights), and a skin of glass lies between the wires.
// A finished piece carries it.em = { p: pattern, c: [three colours as css], n: the names of the shades } and it.sc.ena, how well it was done.
import { THREE, PI, TAU } from './core.js';
import { FPAT, EN9, arc, bez } from './filwork.js';

// ---------- the shapes of the cells, in a petal: x to the side, y from the middle (0) to the edge (1) ----------
const circ = (x, y, r, n = 20) => [...Array(n)].map((_, i) => [x + Math.cos(i / n * TAU) * r, y + Math.sin(i / n * TAU) * r]), shut = L => [...L, L[0]];
const mirror = (a, b, c, d, n = 14) => { const L = bez(a, b, c, d, n); return [...L, ...L.slice(1, -1).reverse().map(p => [-p[0], p[1]])]; }; // one side drawn, the other side the same
const leaf = (x0, y0, x1, y1, w, n = 10) => { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * w, ny = dx / l * w, L = []; for (let i = 0; i <= n; i++) { const t = i / n, q = Math.pow(Math.sin(t * PI), .8) * (1.15 - .4 * t); L.push([x0 + dx * t + nx * q, y0 + dy * t + ny * q]); } for (let i = n - 1; i > 0; i--) { const t = i / n, q = Math.pow(Math.sin(t * PI), .8) * (1.15 - .4 * t); L.push([x0 + dx * t - nx * q, y0 + dy * t - ny * q]); } return L; };
const dia = (x, y, a, b) => [[x, y - b], [x + a, y], [x, y + b], [x - a, y]], star = (x, y, r, k, n = 5) => [...Array(n * 2)].map((_, i) => { const a = i / (n * 2) * TAU + PI / 2, q = i % 2 ? r * k : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q]; });
const shell = (x, y, r) => [...arc(x, y, r, 0, PI, r * .95), ...bez([x - r, y], [x - r * .9, y - r * .6], [x - r * .3, y - r * .9], [x, y - r * 1.25], 6).slice(1), ...bez([x, y - r * 1.25], [x + r * .3, y - r * .9], [x + r * .9, y - r * .6], [x + r, y], 6).slice(1, -1)];
const curl = (x, y, k) => [...bez([-.24, -.16], [-.22, .26], [.16, .34], [.22, .02], 14), ...bez([.22, .02], [.20, -.14], [.02, -.12], [.05, .02], 8).slice(1), ...bez([.05, .02], [-.02, .10], [-.10, -.02], [-.24, -.16], 8).slice(1, -1)].map(p => [x + p[0] * k, y + p[1] * k]);
// C: the cells [colour 0 or 1, outline, 1 if it lies between two petals]. Whatever is left over is filled with colour 2. k: how much it adds
const P = (n, d, k, C, S = []) => ({ n, d, k, C, S });
export const EPAT = {
  dots: P('Dots', 'Large drops, with smaller ones between them.', .72, [[0, circ(0, .60, .17)], [1, circ(0, .20, .075, 14)], [1, circ(0, .84, .085, 14), 1]]),
  petal: P('Petals', 'One leaf inside another, all the way round.', .8, [[0, mirror([0, .06], [.30, .30], [.32, .66], [0, .95])], [1, mirror([0, .22], [.15, .38], [.16, .60], [0, .76], 10)]]),
  ray: P('Sun rays', 'Long rays and short ones. They’re pointed at both ends, and the wire has to be too.', .76, [[0, [[0, .96], [-.17, .52], [-.05, .05], [.05, .05], [.17, .52]]], [1, [[0, .92], [-.09, .56], [0, .20], [.09, .56]], 1]]),
  wave: P('Breakers', 'Every wave is just about to fall over.', .86, [[0, curl(0, .56, 1.15)], [1, curl(.02, .20, .42)]]),
  leaf: P('Olive branch', 'A thin stalk with three leaves on it.', .92, [[0, leaf(0, .30, 0, .93, .10)], [1, leaf(.03, .24, .25, .72, .075)], [1, leaf(-.03, .24, -.25, .72, .075)]], [[[0, .04], [0, .30]]]),
  scale: P('Fish scales', 'Three rows, and each one covers the gaps in the row below.', .95, [[0, shell(0, .76, .19)], [1, shell(0, .55, .13), 1], [0, shell(0, .27, .085)]]),
  check: P('Harlequin', 'Diamonds on their points, in two sizes.', .9, [[0, dia(0, .56, .17, .25)], [1, dia(0, .74, .105, .20), 1], [1, dia(0, .17, .05, .12)]]),
  star: P('Night sky', 'Large stars, and small ones where nobody expects them.', 1.05, [[0, star(0, .60, .25, .42)], [1, star(0, .80, .10, .45, 4), 1], [1, circ(0, .18, .055, 12)]]),
  flower: P('Meadow', 'Five round petals, a heart in the middle, and a leaf on either side.', 1.12, [...[0, 1, 2, 3, 4].map(i => [0, circ(Math.cos(i / 5 * TAU + PI / 2) * .155, .60 + Math.sin(i / 5 * TAU + PI / 2) * .155, .082, 14)]), [1, circ(0, .60, .062, 12)], [1, leaf(0, .30, 0, .88, .06), 1]], [[[0, .05], [0, .40]]]),
  feather: P('Peacock', 'An eye in every feather, and all of them look at you.', 1.2, [[0, mirror([0, .06], [.20, .24], [.40, .80], [0, .96])], [1, circ(0, .68, .15, 18)], [2, mirror([0, .56], [.10, .60], [.10, .78], [0, .78], 8)]]),
};
export const EFIRST = ['petal', 'ray', 'dots', 'wave'], ELATER = ['scale', 'leaf', 'check', 'star', 'flower', 'feather'];
for (const k in EPAT) { const p = EPAT[k]; FPAT['en:' + k] = { n: p.n, k: p.k, L: [0, 1], S: [...p.C.filter(c => !c[2]).map(c => shut(c[1])), ...p.S], H: p.C.filter(c => c[2]).map(c => shut(c[1])), G: [], en: 1 }; }
export const cells = p => EPAT[p].C;

// ---------- the colours between the wires, as one long stripe that repeats: across a plate once for every petal, along a band once for every two ----------
const sub = L => { const o = []; for (let i = 0; i < L.length; i++) { const a = L[i], b = L[(i + 1) % L.length], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / .05)); for (let j = 0; j < n; j++) o.push([a[0] + (b[0] - a[0]) * j / n, a[1] + (b[1] - a[1]) * j / n]); } return o; };
function fillCell(x, L, css, W, H, a = 1) { // one cell: the colour, fine lines in the metal below it that shine through, and a darker edge where the glass is thicker
  x.save(); x.beginPath(); L.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.fillStyle = css; x.fill(); x.clip(); const g = x.createLinearGradient(0, 0, W * .4, H); g.addColorStop(0, 'rgba(255,255,255,.20)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.16)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
  x.strokeStyle = `rgba(255,255,255,${.10 * a})`; x.lineWidth = 1.2; for (let i = -10; i < 40; i++) { x.beginPath(); for (let y = 0; y <= H; y += 16) { const X = i * W / 26 + Math.sin(y / H * 9 + i * .5) * W * .018 + y * .10; y ? x.lineTo(X, y) : x.moveTo(X, y); } x.stroke(); }
  x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = W * .035; x.strokeStyle = 'rgba(0,0,0,.30)'; x.lineWidth = W * .022; x.beginPath(); L.forEach((p, i) => i ? x.lineTo(p[0], p[1]) : x.moveTo(p[0], p[1])); x.closePath(); x.stroke(); x.restore();
}
function stripe(p, c, band) {
  const E = EPAT[p], cv = document.createElement('canvas'), W = cv.width = band ? 512 : 384, H = cv.height = band ? 256 : 512, x = cv.getContext('2d'), all = [[0, 0], [W, 0], [W, H], [0, H]]; fillCell(x, all, c[2], W, H, 1.4);
  if (band) { const at = (i, q, m) => [(i + m + q[0] / .62) / 2 * W, (i & 1 ? q[1] : 1 - q[1]) * H]; for (const [k, L, half] of E.C) for (let i = -2; i < 4; i++) fillCell(x, sub(L).map(q => at(i, q, half ? 1 : .5)), c[k], W, H); }
  else { const at = (i, q) => { const r = .2 + q[1] * .8, s = q[0] * .8; return [(Math.atan2(s, r) / (PI / 4) + .5 + i) * W, (1 - Math.hypot(s, r)) * H]; }; for (const [k, L, half] of E.C) for (let i = -1; i < 3; i++) fillCell(x, sub(L).map(q => at(i - (half ? .5 : 0), q)), c[k], W, H); fillCell(x, [[0, H * .8], [W, H * .8], [W, H], [0, H]], c[1], W, H); }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8; return t;
}
const mats = new Map();
export function skinOf(em, band) { const k = em.p + '|' + em.c.join('|') + (band ? 'b' : 'd'); let m = mats.get(k); if (!m) { m = new THREE.MeshPhysicalMaterial({ map: stripe(em.p, em.c, band), roughness: .16, metalness: .22, clearcoat: 1, clearcoatRoughness: .035, envMapIntensity: 1.15 }); m.userData.keep = 1; mats.set(k, m); if (mats.size > 60) mats.delete(mats.keys().next().value); } return m; }

// ---------- the skin of glass itself: a fine net over the piece, a hair lower than the wires ----------
EN9.fill = (f, point, { num, y0, H, R, rad, lo }) => {
  const band = f.t === 'band', na = band ? num * (lo ? 8 : 16) : lo ? 96 : 208, nr = band ? lo ? 8 : 16 : lo ? 16 : 34, V = [], N = [], U = [], I = [], id = new Int32Array((na + 1) * (nr + 1)).fill(-1), up = rad * .8; let n = 0;
  for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const a = i / na * TAU, e = j / nr, r = e * (y0 + H), q = band ? point(a, (e - .5) * H, .06) : point(Math.sin(a) * r, Math.cos(a) * r, .06); if (!q) continue; id[j * (na + 1) + i] = n++; V.push(q.q.x + q.n.x * up, q.q.y + q.n.y * up, q.q.z + q.n.z * up); N.push(q.n.x, q.n.y, q.n.z); U.push(band ? a / (TAU / num) / 2 : a / (PI / 4) + .5, band ? e : e); }
  for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const a = id[j * (na + 1) + i], b = id[j * (na + 1) + i + 1], c = id[(j + 1) * (na + 1) + i], d = id[(j + 1) * (na + 1) + i + 1]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; const e1 = [V[b * 3] - V[a * 3], V[b * 3 + 1] - V[a * 3 + 1], V[b * 3 + 2] - V[a * 3 + 2]], e2 = [V[c * 3] - V[a * 3], V[c * 3 + 1] - V[a * 3 + 1], V[c * 3 + 2] - V[a * 3 + 2]], x = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]], s = j || band ? x[0] * N[a * 3] + x[1] * N[a * 3 + 1] + x[2] * N[a * 3 + 2] : -1; if (s > 0) I.push(a, b, c, b, d, c); else I.push(a, c, b, b, c, d); }
  void R; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.userData.keep = 1; g.userData.band = band; return g;
};

// ---------- as a small picture ----------
export function drawEn(cv, p, c, wire = '#e8c088') {
  const x = cv.getContext('2d'), W = cv.width, R = W * .47, E = EPAT[p]; x.clearRect(0, 0, W, W); x.save(); x.translate(W / 2, W / 2); x.lineJoin = 'round'; x.fillStyle = c[2]; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); x.strokeStyle = wire; x.lineWidth = Math.max(1, W / 85);
  for (const [k, L, half] of E.C) for (let i = 0; i < 8; i++) { const a = (i + (half ? .5 : 0)) * PI / 4; x.beginPath(); L.forEach((q, j) => { const r = (.2 + q[1] * .8) * R, s = q[0] * .8 * R, X = Math.sin(a) * r + Math.cos(a) * s, Y = -(Math.cos(a) * r - Math.sin(a) * s); j ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.closePath(); x.fillStyle = c[k]; x.fill(); x.stroke(); }
  x.fillStyle = c[1]; x.beginPath(); x.arc(0, 0, R * .2, 0, TAU); x.fill(); x.stroke(); x.beginPath(); x.arc(0, 0, R, 0, TAU); x.stroke(); const g = x.createRadialGradient(-R * .4, -R * .5, 0, -R * .4, -R * .5, R * 1.1); g.addColorStop(0, 'rgba(255,255,255,.35)'); g.addColorStop(.4, 'rgba(255,255,255,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, R, 0, TAU); x.fill(); x.restore(); return cv;
}
