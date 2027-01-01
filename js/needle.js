// Embroidery: a drawing taken apart into single stitches, and where it lies on a garment.
// An entry of the library { id, k: 'e', n, T, M, L, D } is a drawing like a print (ownpat.js), only that every step ends with the stitch it is worked in, and that D says which way the threads lie (from the hoop, craft_stitch.js).
// A garment says g.e = [{ n: which drawing, at: where, z: how large (mm), x, y: pushed aside and up (mm), r: turned (degrees) }]. tailor.js measures the cloth, figure.js draws it with GLSL.
import { THREE, clamp, RNG } from './core.js';
import { ownpat$N as N, ownpat$LIB as LIB, ownpat$MIRROR as MIRROR, ownpat$STAMPS as STAMPS, ownpat$stamp as stamp, ownpat$unpack as unpack, ownpat$entry as entry, ownpat$ready as ready } from './core.js';

const { sin, cos, floor, round, hypot, PI } = Math;
export const GOLD = 0xdba53a, SILVER = 0xcfd6de; // thread with metal wound round it
export const STITCH = [['Satin stitch', 'Thread next to thread, until nothing of the cloth shows any more.'], ['Stem stitch', 'A thin cord. A shape only gets an outline.'], ['Chain stitch', 'Every loop holds the one before it. A shape only gets an outline.'], ['Running stitch', 'In and out again, with a gap every time. A shape only gets an outline.'], ['Knots', 'One small knot next to the other.'], ['Cross stitch', 'Small crosses, row by row.']];
export const of9 = op => op[[4, 4, 7, 7][op[0]]] ?? 0; // the stitch of a step
export const at = (m, x, y) => [m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]], inv = m => [m[0], m[2], m[1], m[3], -(m[0] * m[4] + m[1] * m[5]), -(m[2] * m[4] + m[3] * m[5])]; const open = new WeakMap();
// The line as the brush draws it, in short straight steps
const bend = P => { if (P.length < 3) return P; const Q = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const [a, b] = Q.at(-1), [c, d] = P[i], e = (c + P[i + 1][0]) / 2, f = (d + P[i + 1][1]) / 2, n = Math.min(24, Math.ceil((hypot(c - a, d - b) + hypot(e - c, f - d)) / .012)); for (let k = 1; k <= n; k++) { const t = k / n, u = 1 - t; Q.push([u * u * a + 2 * u * t * c + t * t * e, u * u * b + 2 * u * t * d + t * t * f]); } } Q.push(P.at(-1)); return Q; };
const dots = op => { let P = open.get(op); if (!P) { const q = typeof op[3] === 'string' ? unpack(op[3]) : op[3]; P = []; for (let i = 0; i + 1 < q.length; i += 2) P.push([q[i], q[i + 1]]); P = bend(P); if (typeof op[3] === 'string') open.set(op, P); } return P; };
let bd = null; const board = () => { if (!bd) { const c = document.createElement('canvas'); c.width = c.height = N; bd = c.getContext('2d', { willReadFrequently: true }); } return bd; };
// Letters stand in the middle of their place, h is half their height
export const letter = (x, op) => { x.translate(op[3], op[4]); x.rotate((op[6] || 0) * PI / 180); x.font = "600 100px Georgia, 'Times New Roman', serif"; x.textAlign = 'center'; x.textBaseline = 'alphabetic'; if ('letterSpacing' in x) x.letterSpacing = '7px'; /* so that they are stitched one by one */ const k = Math.min(op[5] / 36, .97 / Math.max(1, x.measureText(op[2]).width)); x.scale(k, k); x.fillText(op[2], 0, 35); };

// ---------- which step of the drawing can be seen where ----------
const MAPS = new WeakMap();
function shape(x, op, G, col) {
  x.fillStyle = x.strokeStyle = col; for (const g of G) {
    x.setTransform(g[0] * N, g[1] * N, g[2] * N, g[3] * N, g[4] * N, g[5] * N); if (op[0] === 2) { x.translate(op[3], op[4]); x.rotate((op[6] || 0) * PI / 180); x.scale(op[5], op[5]); x.fill(stamp(op[2]), typeof STAMPS[op[2]][1] === 'function' ? 'nonzero' : 'evenodd'); } else if (op[0] === 3) letter(x, op);
    else { const P = dots(op); x.lineCap = x.lineJoin = 'round'; x.lineWidth = Math.max(op[2], .009); x.beginPath(); x.moveTo(P[0][0], P[0][1]); if (P.length < 2) x.lineTo(P[0][0] + .0005, P[0][1]); for (let i = 1; i < P.length; i++) x.lineTo(P[i][0], P[i][1]); x.stroke(); }
  } x.setTransform(1, 0, 0, 1, 0, 0);
}
const form = (x, op, G) => { x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, N, N); shape(x, op, G, '#000'); return x.getImageData(0, 0, N, N).data; };
// Only its outline in one colour, for as long as the finger is still on it
export function plain(x, e, op) { if (op[0] === 1) return; x.globalCompositeOperation = op[1] < 0 ? 'destination-out' : 'source-over'; shape(x, op, op[0] === 3 ? [MIRROR[0][1][0]] : MIRROR[e.M || 0][1], op[1] < 0 ? '#000' : tint(op[1], .8)); x.globalCompositeOperation = 'source-over'; }
function flood(L, x, y, v) { const s = clamp(floor(y * N), 0, N - 1) * N + clamp(floor(x * N), 0, N - 1), a = L[s]; if (a === v || x < 0 || y < 0 || x >= 1 || y >= 1) return; const Q = [s]; L[s] = v; while (Q.length) { const p = Q.pop(), i = p % N; if (i && L[p - 1] === a) { L[p - 1] = v; Q.push(p - 1); } if (i < N - 1 && L[p + 1] === a) { L[p + 1] = v; Q.push(p + 1); } if (p >= N && L[p - N] === a) { L[p - N] = v; Q.push(p - N); } if (p < N * N - N && L[p + N] === a) { L[p + N] = v; Q.push(p + N); } } }
// For every dot the number of the step that lies on top there, -1 for bare cloth
export function areas(e) {
  let q = MAPS.get(e); const M = e.M || 0; if (q && (q.M !== M || q.n > e.L.length || q.n && q.last !== e.L[q.n - 1])) q = null; if (!q) MAPS.set(e, q = { M, n: 0, last: null, L: new Int16Array(N * N).fill(-1) });
  for (const G = MIRROR[M][1], L = q.L; q.n < e.L.length; q.n++) { const op = e.L[q.n], v = op[1] < 0 ? -1 : q.n; if (op[0] === 1) for (const g of G) { const [a, b] = at(g, op[2], op[3]); flood(L, a, b, v); } else { const A = form(board(), op, op[0] === 3 ? [MIRROR[0][1][0]] : G); /* nobody can read letters in a mirror */ for (let p = 0; p < L.length; p++) if (A[p * 4 + 3] > 110) L[p] = v; } q.last = op; }
  return q.L;
}
// The edge of a region as closed lines
export function rim(L, i) {
  const E = new Map(), W = N + 1, put = (a, b) => { const q = E.get(a); q ? q.push(b) : E.set(a, [b]); }, is = (x, y) => x >= 0 && y >= 0 && x < N && y < N && L[y * N + x] === i, O = [];
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { if (L[y * N + x] !== i) continue; const a = y * W + x; if (!is(x, y - 1)) put(a, a + 1); if (!is(x + 1, y)) put(a + 1, a + W + 1); if (!is(x, y + 1)) put(a + W + 1, a + W); if (!is(x - 1, y)) put(a + W, a); }
  while (E.size) { const s = E.keys().next().value, P = []; let c = s; do { P.push([c % W / N, floor(c / W) / N]); const q = E.get(c), n = q.pop(); if (!q.length) E.delete(c); c = n; } while (c !== s && E.has(c)); if (P.length < 14) continue; const n = P.length, k = 3, S = P.map((_, j) => { let x = 0, y = 0; for (let t = -k; t <= k; t++) { const p = P[(j + t + n) % n]; x += p[0]; y += p[1]; } return [x / (2 * k + 1), y / (2 * k + 1)]; }); S.push(S[0]); O.push(S); }
  return O;
}
// Goes along a line in even steps: f(x, y, direction x, direction y, how many steps so far)
export function walk(P, step, f) { let l = step * .5, k = 0; if (P.length < 2) return f(P[0][0], P[0][1], 1, 0, 0); for (let i = 1; i < P.length; i++) { const [a, b] = P[i - 1], [c, d] = P[i], m = hypot(c - a, d - b); if (m < 1e-6) continue; while (l <= m) { f(a + (c - a) * l / m, b + (d - b) * l / m, (c - a) / m, (d - b) / m, k++); l += step; } l -= m; } }
const calm = P => { let Q = P; for (let t = 0; t < 2; t++) Q = Q.map((p, i) => !i || i === Q.length - 1 ? p : [(Q[i - 1][0] + p[0] * 2 + Q[i + 1][0]) / 4, (Q[i - 1][1] + p[1] * 2 + Q[i + 1][1]) / 4]); return Q; };

// ---------- the stitches ----------
// Which of the mirrored sides a place belongs to, so that the threads are mirrored as well
export const home = (M, x, y) => { if (!M) return 0; if (M === 1) return x < .5 ? 0 : 1; if (M === 2) return (x < .5 ? 0 : 1) + (y < .5 ? 0 : 2); const a = (Math.atan2(y - .5, x - .5) / (2 * PI) + 1) % 1; return M === 3 ? floor(a * 3) % 3 : M === 4 ? floor(a * 6) % 6 : floor(a * 8) % 8; };
const lean = op => op[0] === 2 || op[0] === 3 ? -.95 + (op[6] || 0) * PI / 180 : -.7;
export const GRID = 24, NONE = 'z'; // D: one letter for each of 24 by 24 places, a to p for sixteen directions
export const angle = (D, x, y) => { const c = D?.charCodeAt(clamp(floor(y * GRID), 0, GRID - 1) * GRID + clamp(floor(x * GRID), 0, GRID - 1)) - 97; return c >= 0 && c < 16 ? c / 16 * PI : null; };
export const TW = .0088, LT = .088; // how thick a thread is, and how long a stitch
// Everything as single stitches, seven numbers each: from x, y to x, y, how thick, which step, and 1 for a knot
export function stitches(e) {
  const L = areas(e), M = e.M || 0, G = MIRROR[M][1], I = G.map(inv), R = RNG(31), o = [], F = new Map(), J = e.L.map(op => op[1] < 0 ? -1 : of9(op)), seen = new Uint8Array(e.L.length), D = e.D, hand = new Int32Array(e.L.length), lab = (x, y) => x < 0 || y < 0 || x >= 1 || y >= 1 ? -1 : L[floor(y * N) * N + floor(x * N)];
  if (D) for (let p = 0; p < L.length; p++) if (L[p] >= 0 && J[L[p]] === 0) hand[L[p]] += angle(D, (p % N + .5) / N, (floor(p / N) + .5) / N) === null ? -1 : 2; // worked by hand in the hoop, and the threads lie the way the hand went
  for (let p = 0; p < L.length; p++) { const i = L[p]; if (i < 0) continue; seen[i] = 1; if (J[i] !== 0 || hand[i] > 0 || e.L[i][0] === 0) continue; const x = (p % N + .5) / N, y = (floor(p / N) + .5) / N, h = e.L[i][0] === 3 ? 0 : home(M, x, y), [u, v] = at(I[h], x, y), a = lean(e.L[i]), c = cos(a), s = sin(a), k = i * 65536 + h * 4096 + floor((c * v - s * u) / TW) + 1500; let A = F.get(k); if (!A) F.set(k, A = []); A.push(c * u + s * v); }
  for (const [k, A] of F) { A.sort((a, b) => a - b); const i = floor(k / 65536), g = G[k >> 12 & 15], r = ((k & 4095) - 1499.5) * TW, a = lean(e.L[i]), c = cos(a), s = sin(a), run = (t, z) => { if (z - t < .006) return; t -= .003; z += .003; let l = LT * (.4 + .7 * R()); while (t < z) { const n = Math.min(z, t + l); o.push(...at(g, c * t - s * r, s * t + c * r), ...at(g, c * n - s * r, s * n + c * r), TW * 1.25, i, 0); if (n >= z) break; t = n - .007; l = LT * (.75 + .5 * R()); } }; let t0 = A[0], z = A[0]; for (const t of A) { if (t - z > .012) { run(t0, z); t0 = t; } z = t; } run(t0, z); }
  if (D) for (let y = 0; y < 1; y += .0178) for (let x = 0; x < 1; x += .0178) { const a = x + R() * .0178, b = y + R() * .0178, i = lab(a, b); if (i < 0 || J[i] !== 0 || hand[i] <= 0) continue; const t = angle(D, a, b) ?? lean(e.L[i]), c = cos(t), s = sin(t), m = LT * (.38 + .2 * R()), P = []; for (const g of [-1, 1]) { let l = 0; while (l < m && lab(a + c * g * (l + .004), b + s * g * (l + .004)) === i) l += .004; P.push(a + c * g * l, b + s * g * l); } if (hypot(P[0] - P[2], P[1] - P[3]) > .007) o.push(...P, TW * 1.3, i, 0); }
  e.L.forEach((op, i) => {
    const s = J[i]; if (s < 0 || !seen[i] || s === 0 && (op[0] !== 0 || hand[i] > 0)) return; const own = op[0] === 0, W = own ? op[2] : 0, ok = (x, y) => lab(x, y) === i, put = (a, b, c, d, w, k = 0) => o.push(a, b, c, d, w, i, k), lines = own ? G.map(g => calm(dots(op)).map(p => at(g, p[0], p[1]))) : s < 4 ? rim(L, i) : [];
    if (s === 0) for (const P of lines) walk(P, TW * .95, (x, y, u, v) => { if (!ok(x, y)) return; const a = -v * .95 + u * .31, b = u * .95 + v * .31, E = []; for (const g of [-1, 1]) { let l = 0; while (l < W / 2 && ok(x + a * g * (l + .003), y + b * g * (l + .003))) l += .003; E.push(x + a * g * l, y + b * g * l); } put(...E, TW * 1.25); });
    else if (s === 5) { const g = .036; for (let y = g / 2; y < 1; y += g) for (let x = g / 2; x < 1; x += g) if (ok(x, y)) { const h = g * .44; put(x - h, y + h, x + h, y - h, .0125); put(x - h, y - h, x + h, y + h, .0125); } }
    else if (s === 4) { if (own && W < .05) { const r = clamp(W * .55, .010, .017); for (const P of lines) walk(P, r * 2.5, (x, y) => ok(x, y) && put(x, y, x, y, r, 1)); } else { const g = .036; let j = 0; for (let y = g * .4; y < 1; y += g * .87, j++) for (let x = j & 1 ? g * .9 : g * .4; x < 1; x += g) { const a = x + (R() - .5) * .008, b = y + (R() - .5) * .008; if (ok(a, b)) put(a, b, a, b, .0145, 1); } } }
    else { const n = own ? Math.max(1, round(W / .024)) : 1; for (const P of lines) for (let k = 0; k < n; k++) { const d = n > 1 ? ((k + .5) / n - .5) * W : 0, go = (st, f) => walk(P, st, (x, y, u, v) => { const a = x - v * d, b = y + u * d; if (!own || ok(a, b)) f(a, b, u, v); });
      if (s === 1) go(.0185, (x, y, u, v) => { const c = u * .97 - v * .22, q = v * .97 + u * .22; put(x - c * .0205, y - q * .0205, x + c * .0205, y + q * .0205, .0135); }); else if (s === 3) go(.046, (x, y, u, v) => put(x - u * .0145, y - v * .0145, x + u * .0145, y + v * .0145, .0125));
      else go(.033, (x, y, u, v) => { for (const g of [-1, 1]) { const mx = x - v * g * .0105, my = y + u * g * .0105; put(x - u * .019, y - v * .019, mx, my, .0085); put(mx, my, x + u * .019, y + v * .019, .0085); } }); } }
  }); return Float32Array.from(o);
}
const INFO = new WeakMap();
// How much of its square is covered, how many colours there are, and how much of it is gold and silver
export function info(e) { let q = INFO.get(e); if (q && q.L === e.L.length && q.M === e.M) return q; const S = stitches(e), C = new Map(); let a = 0; for (let i = 0; i < S.length; i += 7) { const w = S[i + 6] ? PI * S[i + 4] ** 2 : hypot(S[i + 2] - S[i], S[i + 3] - S[i + 1]) * S[i + 4] / 1.3, c = e.L[S[i + 5]][1]; a += w; C.set(c, (C.get(c) || 0) + w); } INFO.set(e, q = { L: e.L.length, M: e.M, cover: Math.min(1, a), cols: [...C].sort((x, y) => y[1] - x[1]).map(x => x[0]), au: a ? (C.get(GOLD) || 0) / a : 0, ag: a ? (C.get(SILVER) || 0) / a : 0 }); return q; }

// ---------- as a picture ----------
const tint = (c, k) => `rgb(${[16, 8, 0].map(h => Math.min(255, round((c >> h & 255) * k))).join(',')})`;
LIB.letter = letter;
LIB.sew = (x, e) => {
  const S = stitches(e), L = areas(e), R = RNG(5), P = x.createImageData(N, N), D = P.data; for (let p = 0; p < L.length; p++) { const i = L[p]; if (i < 0 || of9(e.L[i]) || e.L[i][1] < 0 || L[p - 1] !== i || L[p + 1] !== i || L[p - N] !== i || L[p + N] !== i) continue; const c = e.L[i][1], o = p * 4; D[o] = (c >> 16 & 255) * .62; D[o + 1] = (c >> 8 & 255) * .62; D[o + 2] = (c & 255) * .62; D[o + 3] = 255; }
  x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.putImageData(P, 0, 0); x.lineCap = 'round'; for (let i = 0; i < S.length; i += 7) { const c = e.L[S[i + 5]][1], a = S[i] * N, b = S[i + 1] * N, d = S[i + 2] * N, f = S[i + 3] * N, w = S[i + 4] * N;
    if (S[i + 6]) { for (const [r, k, q] of [[1.15, .5, .3], [.95, .95, 0], [.45, 1.28, -.3]]) { x.fillStyle = tint(c, k); x.beginPath(); x.arc(a + q * w, b + q * w, w * r, 0, 7); x.fill(); } continue; }
    const t = Math.atan2(f - b, d - a), k = .90 + .16 * R() + .15 * cos(2 * (t - .9)), line = (q, z, h) => { x.strokeStyle = tint(c, q); x.lineWidth = z; x.beginPath(); x.moveTo(a + h, b + h); x.lineTo(d + h, f + h); x.stroke(); }; line(k * .60, w * 1.12 + .5, .25); line(k * 1.12, w * .62, -.2); }
};

// ---------- on the garment ----------
// The cloth knows four measures for every place, in mm: across from the middle of its side, up from the chest (down the arm, up the leg), round the whole garment, and up from the hem.
// The second one also tells the sides apart, which lie 4 metres from each other. 0 the front, 1 the back, 2 and 3 the arms, 4 and 5 the legs
export const SIDE = 4000, BARE = [0, -32000, 0, 32000];
const arms = g => ['shirt', 'dress', 'jacket', 'coat'].includes(g.t) && g.s !== 'none' && (g.sl ?? 1.95) > .9, is = (...L) => g => L.includes(g.t), pair = (a, x, y, m = 0, y1) => [[a, x, y, m, 1, y1], [a, -x, y, m, -1, y1]], two = (a, x, y, m = 0, y1) => [[a, x, y, m, 1, y1], [a + 1, -x, y, m, -1, y1]];
const front = g => g.t === 'cloak' ? [-1180, 60] : g.t === 'vest' ? [-270, lerp9(70, -130, g.nd ?? .6)] : g.t === 'shirt' ? [-400, 110] : [g.t === 'coat' ? -235 - 420 * (g.l ?? .5) : -300, g.c === 'lapel' || g.c === 'shawl' ? lerp9(30, -130, g.nd ?? .5) : 90], lerp9 = (a, b, t) => a + (b - a) * t;
// n: what people call it, z: how large it is to begin with, of: which garments have such a place, at(g, size): where that is: [side, across, up, 0 from the chest 1 from the hem 2 a band all the way round 3 a band upwards, turned over, where the band ends]
export const PLACES = {
  left: { n: 'Left of the chest', z: 75, mv: 1, of: is('shirt', 'dress', 'vest', 'jacket', 'coat'), at: () => [[0, 82, 0, 0, 1]] },
  right: { n: 'Right of the chest', z: 75, mv: 1, of: is('shirt', 'dress', 'vest', 'jacket', 'coat'), at: () => [[0, -82, 0, 0, 1]] },
  both: { n: 'On both sides', z: 85, mv: 1, of: is('shirt', 'dress', 'vest', 'jacket', 'coat'), at: () => pair(0, 82, 0) },
  mid: { n: 'In the middle', z: 130, mv: 1, of: is('shirt', 'dress'), at: () => [[0, 0, -25, 0, 1]] },
  bib: { n: 'On the bib', z: 120, mv: 1, of: g => g.t === 'apron' && g.bib !== 0, at: () => [[0, 0, -70, 0, 1]] },
  back: { n: 'On the back', z: 200, mv: 1, of: is('shirt', 'dress', 'vest', 'jacket', 'coat', 'cloak'), at: g => [[1, 0, g.t === 'cloak' ? -180 : -20, 0, 1]] },
  low: { n: 'At the front, above the hem', z: 160, mv: 1, of: is('skirt', 'dress', 'apron'), at: (g, z) => [[0, 0, z * .5 + 50, 1, 1]] },
  lowside: { n: 'On one side, above the hem', z: 180, mv: 1, of: is('skirt', 'dress', 'coat'), at: (g, z) => [[0, 190, z * .5 + 50, 1, 1]] },
  lowtwo: { n: 'On both sides, above the hem', z: 130, mv: 1, of: is('apron', 'coat', 'jacket', 'skirt', 'dress'), at: (g, z) => pair(0, g.t === 'apron' ? 130 : 170, z * .5 + 40, 1) },
  hem: { n: 'All the way round the hem', z: 80, band: 1, of: g => ['skirt', 'dress', 'apron', 'coat', 'jacket', 'cloak'].includes(g.t) || g.t === 'shirt' && !!g.out, at: (g, z) => [0, 1].map(s => [s, 0, z * .5 + 14, 2, 1]) },
  edge: { n: 'Down the front', z: 55, band: 1, of: is('shirt', 'vest', 'jacket', 'coat', 'cloak'), at: (g, z) => pair(0, z * .5 + (g.t === 'cloak' ? 12 : g.b === 'double' ? 62 : 22), front(g)[0], 3, front(g)[1]) },
  arm: { n: 'On both sleeves', z: 80, mv: 1, of: arms, at: () => two(2, 0, -190) },
  cuff: { n: 'Round the cuffs', z: 45, band: 1, of: arms, at: (g, z) => { const c = g.t === 'shirt' ? g.cf !== 0 && 46 : g.t === 'dress' ? g.cf && 52 : 0; return two(2, 0, z * .5 + (c ? z <= c ? 5 : c + 18 : 10), 2); } }, // on a cuff if it fits there, and otherwise above it
  legs: { n: 'On both legs', z: 110, mv: 1, of: is('trousers'), at: () => two(4, 5, -250) },
  leg: { n: 'On one leg', z: 130, mv: 1, of: is('trousers'), at: () => [[4, 5, -250, 0, 1]] },
  seam: { n: 'Down the outer side', z: 50, band: 1, of: is('trousers'), at: g => two(4, 140, (g.l ?? 1) < .5 ? -380 : -760, 3, -60) },
  ends: { n: 'Round the end of the legs', z: 50, band: 1, of: is('trousers'), at: (g, z) => two(4, 0, z * .5 + 10, 2) },
  fold: { n: '', z: 90, of: () => 0, at: () => [[0, 0, 0, 0, 1]] }, // on top of a piece that lies folded on a shelf
};
// From where you see it best: how high the eye looks (1 is as high as the eyes), how wide the view is, and how far whoever wears it has to turn
const LOWER = { skirt: .13, dress: .13, apron: .28, coat: .30, jacket: .54, cloak: .18, shirt: .54 }, SEE = { back: [.74, 32, PI], arm: [.76, 27, 1.15], cuff: [.54, 25, .9], legs: [.44, 34, 0], leg: [.44, 30, .35], seam: [.30, 46, 1.35], ends: [.08, 32, .2], edge: [.60, 40, 0], bib: [.70, 28, 0], lowside: [0, 34, .5] };
export const seeOf = (g, at) => { const s = SEE[at]; return ['low', 'lowside', 'lowtwo', 'hem'].includes(at) ? [LOWER[g.t] || .3, at === 'hem' ? 46 : 36, s ? s[2] : 0] : s || [.78, 27, .1]; };
export const placesOf = g => Object.keys(PLACES).filter(k => PLACES[k].of(g));
// Whatever is left over from a garment that looked different before is not sewn on
export const worn = g => (g.e || []).filter(q => entry(q.n) && (q.at === 'fold' || PLACES[q.at]?.of(g))).slice(0, 3);
export const bandOf = (g, a) => worn(g).find(q => PLACES[q.at].at(g, q.z).some(p => p[3] === 2 && p[0] === a))?.z || 0; // how long one piece of the band is there
// How often a border is there, and what all of it together comes to: how many square centimetres are covered, how much of that with gold and silver, and about how many stitches
const ROUND = { skirt: g => 1500 + 2100 * (g.f ?? .5), dress: g => 1500 + 2100 * (g.f ?? .5), apron: () => 750, coat: g => 1300 + 1300 * (g.f ?? .4), cloak: g => 1900 + 1700 * (g.f ?? .5) };
const often = (g, q) => { const p = PLACES[q.at], P = p.at(g, q.z); return p.band ? Math.max(P.length, round((q.at === 'hem' ? ROUND[g.t]?.(g) || 1250 : q.at === 'cuff' ? 540 : q.at === 'ends' ? 720 + 600 * (g.f ?? .3) : P.reduce((a, e) => a + e[5] - e[2], 0)) / q.z)) : P.length; };
export const sizeOf = (g, q) => info(entry(q.n)).cover * (q.z / 10) ** 2 * often(g, q);
export function sewn(g) { const o = { a: 0, au: 0, ag: 0, n: 0 }; if (!g.e?.length) return o; for (const q of worn(g)) { const f = info(entry(q.n)), a = sizeOf(g, q); o.a += a; o.au += a * f.au; o.ag += a * f.ag; } o.n = round(o.a * 4.2) * 10; return o; }
const COLS = 18, ROWS = 256, tab = new Float32Array(COLS * ROWS * 4), tt = new THREE.DataTexture(tab, COLS, ROWS, THREE.RGBAFormat, THREE.FloatType), rows = new Map(); tt.needsUpdate = true; export const EMT = { value: tt };
// Gives a garment its line in the table where the cloth looks up what is on it. 0: nothing
export function line9(g) {
  const W = worn(g); if (!W.length) return 0; const key = JSON.stringify([g.t, g.n, g.nd, g.c, g.l, g.b, W]); let r = W[0].live ? ROWS - 1 : rows.get(key); if (W[0].live) rows.delete(key); /* what is being tried on at the moment has a line of its own */ else if (r) rows.delete(key); else if (rows.size < ROWS - 2) r = rows.size + 1; else { const k = rows.keys().next().value; r = rows.get(k); rows.delete(k); } if (!W[0].live) rows.set(key, r);
  const o = r * COLS * 4, was = tab.slice(o, o + COLS * 4); tab.fill(0, o, o + COLS * 4); let i = 0; for (const q of W) { const f = info(entry(q.n)), m = (f.au > 0 ? 1 : 0) + (f.ag > 0 ? 2 : 0), a = (q.r || 0) * PI / 180; for (const [s, x, y, mode, flip, y1] of PLACES[q.at].at(g, q.z)) { if (i > 5) break; const free = mode < 2; tab.set([ready(q.n), s, x + (free ? flip * (q.x || 0) : 0), y + (free ? q.y || 0 : 0), q.z, flip, mode, mode === 3 ? Math.max(1, floor((y1 - y) / q.z)) * q.z : 0, free ? cos(a) : 1, free ? sin(a) : 0, m, 0], o + i++ * 12); } }
  if (was.some((v, k) => v !== tab[o + k])) tt.needsUpdate = true; return r;
}
export const GLSL = `
uniform highp sampler2D tE;varying highp vec4 vE;float gE=0.,gM=0.;
void emb9(int row,inout vec3 g,inout vec3 n){vec4 X=dFdx(vE),Y=dFdy(vE);if(vE.y<-30000.)return;float sd=floor((vE.y+2000.)/4000.),up=vE.y-sd*4000.;
 for(int i=0;i<6;i++){vec4 a=texelFetch(tE,ivec2(i*3,row),0);if(a.x<.5)break;if(abs(sd-a.y)>.25)continue;vec4 b=texelFetch(tE,ivec2(i*3+1,row),0),c=texelFetch(tE,ivec2(i*3+2,row),0);vec2 q,qx,qy;
  if(b.z<.5){q=vec2(vE.x-a.z,up-a.w);qx=X.xy;qy=Y.xy;}else if(b.z<1.5){q=vec2(vE.x-a.z,vE.w-a.w);qx=X.xw;qy=Y.xw;}else if(b.z<2.5){q=vec2((fract(vE.z/b.x+.5)-.5)*b.x,vE.w-a.w);qx=X.zw;qy=Y.zw;}
  else{float l=up-a.w;if(l<0.||l>b.w)continue;q=vec2((fract(l/b.x)-.5)*b.x,(vE.x-a.z)*-b.y);qx=vec2(X.y,-X.x*b.y);qy=vec2(Y.y,-Y.x*b.y);}
  if(b.z<2.5){q.x*=b.y;qx.x*=b.y;qy.x*=b.y;mat2 R=mat2(c.x,-c.y,c.y,c.x);q=R*q;qx=R*qx;qy=R*qy;}
  vec2 p=vec2(q.x,-q.y)/b.x+.5;if(p.x<.003||p.y<.003||p.x>.997||p.y>.997)continue;vec2 gx=vec2(qx.x,-qx.y)/b.x,gy=vec2(qy.x,-qy.y)/b.x;vec4 o=textureGrad(tP,vec3(p,a.x),gx,gy);if(o.a<.01)continue;
  float nr=1.-smoothstep(.006,.016,max(length(gx),length(gy)));if(nr>.01){const vec3 w=vec3(.5,.7,.4);float e=.0047,h=o.a*.7+dot(o.rgb,w);vec4 o1=textureGrad(tP,vec3(p+vec2(e,0.),a.x),gx,gy),o2=textureGrad(tP,vec3(p+vec2(0.,e),a.x),gx,gy);vec2 d=vec2(h-o1.a*.7-dot(o1.rgb,w),o2.a*.7+dot(o2.rgb,w)-h);if(b.z<2.5){d=vec2(c.x*d.x-c.y*d.y,c.y*d.x+c.x*d.y);d.x*=b.y;}else d=vec2(-d.y*b.y,d.x);n.xy=mix(n.xy,n.xy*.2,o.a)+d*1.5*nr;}
  float mt=0.;if(c.z>.5){vec3 m=o.rgb/max(o.a,.01);m/=max(.001,max(m.r,max(m.g,m.b)));if(mod(c.z,2.)>.5)mt=1.-smoothstep(.10,.22,distance(m,vec3(1.,.531,.059)));if(c.z>1.5)mt=max(mt,1.-smoothstep(.05,.10,distance(m,vec3(.855,.92,1.))));}
  g=g*(1.-o.a)+o.rgb*(1.+mt*.7);gE=mix(gE,1.,o.a);gM=mix(gM,mt,o.a);}}
`;
