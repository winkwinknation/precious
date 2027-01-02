// What makes the old streets pleasant to stand in: the round pavement about the fountain, trees with seats, an avenue up Guild Row with the signs of the trades,
// tables outside the tea house and the tavern, a row of planes on the quay, and lanterns across the lanes.
// It goes into the town's own builder, so it is drawn together with the houses, and it has random numbers of its own, so nothing that stood there before moves.
import { THREE, V3, RNG, PI, TAU, lerp } from './core.js';
import { light as LO, mat } from './tex.js';
import { MATS, defMat } from './world.js';
import { inside, rod } from './room.js';
import { put, canvas, tex as ctex } from './props.js';
import * as To from './town.js'; import * as Sr from './street.js'; import * as Gr from './green.js';
import { late, townTrees, ground } from './city.js'; import { guildSheet } from './guildsigns.js';

const E = PI / 2, W = -PI / 2, mul = (c, k) => c.map(v => v * k), CR = [.86, .8, .68], UP = Array(4).fill([0, 1, 0]), T = m => (MATS[m] || mat(m)).userData.T || 1;
const flat = (b, m, P, c) => { const t = T(m); b.smooth(m, P, UP, P.map(p => [p[0] / t, -p[2] / t]), { c }); }; // four corners, the southern ones first or anticlockwise from above

// ---------- pieces ----------
// a ring of paving, from radius a to radius e
function ringOf(b, m, cx, cz, y, a, e, n, c, f = () => 1) { for (let i = 0; i < n; i++) { const u = i / n * TAU, v = (i + 1) / n * TAU, p = (q, r) => [cx + Math.cos(q) * r, y, cz + Math.sin(q) * r]; flat(b, m, [p(v, e), p(u, e), p(u, a), p(v, a)], mul(c, f(i))); } }
// a tree in a round kerb with a bench all the way round. o.bare: only the kerb
function treeSeat(b, x, y, z, s, k, r, o = {}) {
  b.at(x, y, z); const lo = LO(), n = lo ? 14 : 26, R = o.R || 1.0; townTrees.push([x, z, s, k, y]); b.cyl('dress', 0, 0, 0, R + .1, R + .06, .34, n, { c: CR, nocap: 1 }); b.cyl('dress', 0, .33, 0, R + .07, R + .07, .012, n, { c: mul(CR, 1.04) }); b.cyl('soil', 0, .3, 0, R - .06, R - .06, .05, n, { c: [.6, .5, .4] });
  if (!o.bare) for (let i = 0; i < 10; i++) inside(b, 0, 0, 0, i / 10 * TAU, () => { for (const [q, w] of [[1.3, .84], [1.47, .95], [1.64, 1.06]]) b.box('wood', 0, .44, q, w, .045, .14, { c: mul([.8, .62, .45], .9 + (i % 3) * .07) }); b.box('oak', .42, 0, 1.36, .07, .44, .4, { c: [.5, .4, .3] }); });
  for (let i = 0; i < (lo ? 12 : 26); i++) { const a = r() * TAU, q = (.42 + r() * .42) * R; Gr.tuft(b, Math.cos(a) * q, .33, Math.sin(a) * q, r, .65 + r() * .3, r() < .5 ? pick(r, ['pot1', 'pot3', 'dandy']) : null, 2.2); }
  b.solid(0, 0, o.bare ? R * 2.1 : 3.3, o.bare ? R * 2.1 : 3.3); b.at(0, 0, 0);
}
const pick = (r, L) => L[Math.floor(r() * L.length)];
// a tree in a square bed along a street, with a low iron rail
function treeBed(b, x, y, z, s, k, r, w = 1.5) {
  b.at(x, y, z); const h = w / 2, lo = LO(); townTrees.push([x, z, s, k, y]); for (const [X, Z, sx, sz] of [[0, h, w + .22, .22], [0, -h, w + .22, .22], [h, 0, .22, w - .22], [-h, 0, .22, w - .22]]) To.slab(b, X, 0, Z, sx, .16, sz, CR); b.box('soil', 0, .02, 0, w - .2, .1, w - .2, { c: [.6, .5, .4], no: 'b' });
  if (!lo) { for (const [X, Z] of [[h, h], [h, -h], [-h, h], [-h, -h]]) { b.cyl('iron', X, .15, Z, .022, .018, .34, 6); b.geo('iron', new THREE.SphereGeometry(.035, 8, 6), X, .51, Z); } rod(b, 'iron', [[h, .42, h], [h, .42, -h], [-h, .42, -h], [-h, .42, h], [h, .42, h]], .011, { n: 4, k: 4, line: 1 }); }
  for (let i = 0; i < (lo ? 7 : 16); i++) Gr.tuft(b, (r() - .5) * (w - .4), .1, (r() - .5) * (w - .4), r, .6 + r() * .3, r() < .55 ? pick(r, ['pot1', 'pot2', 'pot3']) : null, 2.2); b.solid(0, 0, w + .2, w + .2); b.at(0, 0, 0);
}
// a round stone tub full of flowers
function tub(b, x, y, z, r, R = .5) {
  b.at(x, y, z, r() * 6); const n = LO() ? 10 : 20; b.cyl('dress', 0, 0, 0, R * .62, R * .56, .1, n, { c: CR, nocap: 1 }); b.cyl('dress', 0, .1, 0, R * .56, R * .98, .36, n, { c: mul(CR, .95), nocap: 1 }); b.cyl('dress', 0, .46, 0, R * 1.04, R * 1.04, .08, n, { c: CR, under: 1 }); b.cyl('soil', 0, .53, 0, R * .9, R * .9, .015, n, { c: [.5, .42, .34] });
  const kind = 'pot' + (1 + Math.floor(r() * 3)); for (let i = 0; i < (LO() ? 6 : 13); i++) { const a = i * 2.4, q = Math.sqrt(i / 13) * R * .82; Gr.card(b, i % 4 === 3 ? 'pot' + (1 + i % 3) : kind, Math.cos(a) * q, .5, Math.sin(a) * q, { s: (.62 + r() * .22) * (R / .5) ** .5, ry: a, rx: .12, flip: r() < .5, lo: .7, c: mul([1, 1, 1], .85 + r() * .3), n: [Math.cos(a) * .4, .85, Math.sin(a) * .4] }); } b.solid(0, 0, R * 1.9, R * 1.9); b.at(0, 0, 0);
}
// a small round table with two chairs, and a striped parasol
function cafe(b, x, y, z, a, r, c1, c2, shade = 1) {
  b.at(x, y, z, a); const lo = LO(), fe = [.5, .52, .5]; b.cyl('iron', 0, 0, 0, .23, .05, .05, 14); b.cyl('iron', 0, .04, 0, .028, .028, .68, 8); b.cyl('oak', 0, .71, 0, .4, .4, .035, lo ? 14 : 24, { c: [.8, .62, .46], under: 1 }); for (const s of [-1, 1]) inside(b, s * .72, 0, (r() - .5) * .16, -s * E + (r() - .5) * .3, () => { b.cyl('wood', 0, .43, 0, .2, .2, .035, lo ? 10 : 18, { c: [.72, .54, .4], under: 1 }); for (const q of [-1, 1]) { rod(b, 'iron', [[q * .13, .43, .12], [q * .17, 0, .17]], .011, { n: 1, k: 5 }); rod(b, 'iron', [[q * .17, 0, -.18], [q * .14, .45, -.14], [q * .16, .86, -.2]], .011, { n: 4, k: 5, line: 1 }); } rod(b, 'iron', [[-.16, .86, -.2], [0, .93, -.22], [.16, .86, -.2]], .012, { n: lo ? 2 : 6, k: 5 }); for (const q of [-.06, .06]) rod(b, 'iron', [[q, .44, -.16], [q, .9, -.215]], .007, { n: 1, k: 4 }); });
  put(b, 'jug', -.08, .745, .1, { s: .8, lo: 1, ry: r() * 6, c: [.95, .92, .86] }); put(b, 'bowl', .16, .745, -.1, { s: .75, lo: 1, c: [.9, .94, .98] }); void fe;
  if (shade) { b.cyl('oak', 0, .74, 0, .022, .02, 1.72, 8, { c: [.7, .52, .38] }); const n = lo ? 8 : 16, R = 1.28, y0 = 2.06, y1 = 2.5, t = T('cloth'), P = (u, q, Y) => [Math.cos(u) * q, Y, Math.sin(u) * q]; for (let i = 0; i < n; i++) { const u = i / n * TAU, v = (i + 1) / n * TAU, c = Math.floor(i * 8 / n) % 2 ? c1 : c2, m = (u + v) / 2, N = [Math.cos(m) * .33, .94, Math.sin(m) * .33], uv = [[0, 0], [R * .5 / t, 0], [R * .25 / t, R / t], [R * .25 / t, R / t]], A = [P(v, R, y0), P(u, R, y0), P(u, .02, y1), P(v, .02, y1)]; b.smooth('cloth', A, Array(4).fill(N), uv, { c }); b.smooth('cloth', [A[1], A[0], A[3], A[2]].map(p => [p[0], p[1] - .008, p[2]]), Array(4).fill(N.map(q => -q)), uv, { c: mul(c, .6) }); const F = [P(v, R * 1.005, y0 - .16), P(u, R * 1.005, y0 - .16), P(u, R, y0), P(v, R, y0)], M = [Math.cos(m), .1, Math.sin(m)]; b.smooth('cloth', F, Array(4).fill(M), uv, { c }); b.smooth('cloth', [F[1], F[0], F[3], F[2]].map(p => [p[0] * .995, p[1], p[2] * .995]), Array(4).fill([-M[0], 0, -M[2]]), uv, { c: mul(c, .6) }); } b.geo('gilt', new THREE.SphereGeometry(.035, 8, 6), 0, 2.52, 0); }
  b.solid(0, 0, 1.9, .8); b.at(0, 0, 0);
}
// a line with paper lanterns from A to B
const HUE = [[1, .56, .2], [1, .36, .18], [1, .76, .36], [.98, .46, .34]];
function lanterns(b, A, B, sag, n, i0 = 0, e = 0) { // e: how much further from the ends the first and the last one hang
  const at = t => [lerp(A[0], B[0], t), lerp(A[1], B[1], t) - Math.sin(t * PI) * sag, lerp(A[2], B[2], t)], lo = LO(); rod(b, 'soft', [...Array(9)].map((_, i) => at(i / 8)), .007, { n: lo ? 8 : 16, k: 4, c: [.34, .28, .22] });
  for (let i = 0; i < n; i++) { const [x, y, z] = at((i + 1 + e) / (n + 1 + 2 * e)), s = .85 + ((i * 7 + i0) % 3) * .14; b.geo('plamp', new THREE.SphereGeometry(.15, lo ? 10 : 16, lo ? 7 : 11), x, y - .24 * s, z, { s: [s, s * 1.14, s], c: HUE[(i + i0) % 4], uvs: [1, 1] }); for (const q of [-.075, -.405]) b.cyl('wood', x, y + q * s - .012, z, .055 * s, .055 * s, .024, 8, { c: [.24, .18, .13], under: 1 }); }
}
// a post with the signs of two trades
function signPost(b, x, y, z, a, i) {
  b.at(x, y, z, a); b.cyl('dress', 0, 0, 0, .24, .2, .3, 8, { c: CR, flat: 1 }); b.cyl('iron', 0, .3, 0, .05, .04, 3.3, LO() ? 7 : 12); b.geo('gilt', new THREE.SphereGeometry(.085, 12, 8), 0, 3.67, 0); b.cyl('iron', 0, .62, 0, .075, .075, .06, 10, { under: 1 }); for (const s of [0, 1]) inside(b, 0, 0, 0, s ? W : E, () => To.hangSign(b, 0, 2.5, .03, i + s, .8, { m: 'guilds', rows: 6 })); b.solid(0, 0, .4, .4); b.at(0, 0, 0);
}

// ---------- signposts ----------
const WAYS = ['Market Square', 'Linden Square', 'Guild Row', 'The Quay', 'The Millstream', 'Millstream Park', 'The Overlook', 'Miners’ Road', 'Tinker’s Lane', 'The Palace', 'The Lighthouse', 'The Museum'];
function waySheet() {
  if (MATS.ways) return; const n = WAYS.length, H = 80, [c, x] = canvas(512, 1024), r = RNG(61); x.fillStyle = '#e9ddc0'; x.fillRect(0, 0, 512, 1024); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < .5 ? '120,90,50' : '255,250,235'},${r() * .06})`; x.fillRect(r() * 512, r() * 1024, 30 + r() * 160, 1 + r() * 2); }
  WAYS.forEach((t, i) => { x.fillStyle = '#2a2018'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = 50; do x.font = `700 ${s--}px "Alegreya Sans", Georgia, sans-serif`; while (x.measureText(t).width > 430); x.fillText(t, 256, i * H + H / 2 + 3); }); MATS.ways || defMat('ways', new THREE.MeshStandardMaterial({ map: ctex(c, true), roughness: .8, vertexColors: true })); void n;
}
// L: [[name, where it is: x, z], …], the top one first
function fingerpost(b, x, y, z, L) {
  waySheet(); b.at(x, y, z); b.cyl('dress', 0, 0, 0, .26, .22, .22, 8, { c: CR, flat: 1 }); b.cyl('oak', 0, .2, 0, .065, .055, 2.86, LO() ? 8 : 14, { c: [.62, .46, .34] }); b.geo('gilt', new THREE.SphereGeometry(.075, 12, 8), 0, 3.11, 0);
  L.forEach(([t, X, Z], i) => { const a = Math.atan2(-(Z - z), X - x), Y = 2.68 - i * .27, w = 1.12, h = .2, k = WAYS.indexOf(t), v1 = 1 - (k * 80 + 6) / 1024, v0 = 1 - (k * 80 + 74) / 1024; inside(b, 0, Y, 0, a, () => { b.box('oak', w / 2 + .03, 0, 0, w, h, .034, { c: [.9, .82, .68] }); /* the pointed end */ const g = new THREE.CylinderGeometry(h / Math.SQRT2, h / Math.SQRT2, .034, 4, 1); g.rotateY(PI / 4); g.rotateX(E); g.scale(.62, 1, 1); b.geo('oak', g, w + .03, h / 2, 0, { c: [.9, .82, .68], uvs: [.3, .3] });
    for (const s of [1, -1]) { const q = .0185 * s, A = [.06, .008, q], B = [w + .02, .008, q], C2 = [w + .02, h - .008, q], D = [.06, h - .008, q]; b.smooth('ways', s > 0 ? [A, B, C2, D] : [B, A, D, C2], Array(4).fill([0, 0, s]), [[0, v0], [1, v0], [1, v1], [0, v1]], { c: [1, 1, 1] }); } }); }); b.solid(0, 0, .42, .42); b.at(0, 0, 0);
}

// ---------- where it all goes ----------
late.push(C => {
  const b = C.b, r = RNG(8200), free = (L, R, n, f) => { const got = []; for (const [x, z, ...q] of L) { if (got.length >= n) break; if (!C.free(x, z, R) || got.some(p => Math.hypot(p[0] - x, p[1] - z) < R * 2.2)) continue; got.push([x, z]); f(x, ground(x, z), z, ...q); } return got; };
  defMat('plamp', new THREE.MeshBasicMaterial({ color: 0x808080, vertexColors: true })); guildSheet();
  C.pretty = {}; const P = C.pretty;
  // Market Square: a round pavement of slabs about the fountain, with eight rays
  { const cx = 0, cz = -4, y = .019, n = LO() ? 32 : 64, tone = i => .93 + .1 * ((i * 37 % 7) / 7); ringOf(b, 'dress', cx, cz, y + .004, 3.7, 4.2, n, [.9, .84, .73], tone); ringOf(b, 'flag', cx, cz, y, 4.2, 10.4, n, [1.04, 1.0, .93]); ringOf(b, 'dress', cx, cz, y + .004, 10.4, 11, n, [.9, .84, .73], tone); ringOf(b, 'flag', cx, cz, y, 11, 11.9, n, [.82, .76, .7]); ringOf(b, 'dress', cx, cz, y + .004, 11.9, 12.1, n, [.86, .8, .7], tone);
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU, dx = Math.cos(a), dz = Math.sin(a), w = .2, p = (q, s) => [cx + dx * q - dz * s * w, y + .008, cz + dz * q + dx * s * w]; flat(b, 'dress', [p(10.4, 1), p(10.4, -1), p(4.2, -1), p(4.2, 1)], [.9, .84, .73]); } }
  // trees with a seat round them, tubs of flowers between the rays
  P.trees = free([[-12.8, 7.6, 1.15, 3], [13, 7.4, 1.1, 4], [12.4, -16, 1.15, 3], [-11.6, -16.6, 1.1, 4], [-14.4, 9.4, 1.15, 3], [14.8, 4.2, 1.1, 4], [15, 0, 1.1, 4], [10.6, -18.4, 1.15, 3], [-13.6, -20.4, 1.1, 4], [-21, 6.4, 1, 3], [21.6, 1.4, 1, 4], [4.4, -23.6, 1, 3], [-4.6, -24, 1, 4]], 1.95, 5, (x, y, z, s, k) => treeSeat(b, x, y, z, s, k, r));
  P.tubs = free([...Array(16)].map((_, i) => { const a = (i + .5) / 16 * TAU; return [Math.cos(a) * 11.6, -4 + Math.sin(a) * 11.6]; }), .72, 9, (x, y, z) => tub(b, x, y, z, r, .55));
  free([[-6.2, 23.6], [6.2, 23.6], [-25, -17], [25, -14.4], [-25, 9.4], [24.4, 9.2], [-8, -28.4], [8, -28.4], [-6.6, -28.4], [6.6, -28.4]], .7, 6, (x, y, z) => tub(b, x, y, z, r, .62));
  // the tea house puts tables out, and so does the tavern on the quay
  P.cafe = free([[14.2, 20.7], [11.4, 20.6], [8.8, 20.7], [23.6, 20.4], [14.2, 21.1], [11.2, 21.2], [8.4, 21.2], [24, 21]], 1.05, 3, (x, y, z) => cafe(b, x, y, z, (r() - .5) * .5, r, [.62, .12, .1], [.82, .76, .64]));
  P.tav = free([[22.4, 66.6], [16.2, 66.8], [22.8, 67.6], [16.6, 67.8], [23.6, 66.2], [10.4, 66.6]], 1.05, 2, (x, y, z) => cafe(b, x, y, z, (r() - .5) * .5, r, [.09, .2, .3], [.82, .78, .68]));
  // Guild Row: an avenue on both sides of the middle way, benches between the trees, and the trades on posts
  for (const s of [-1, 1]) { P['av' + s] = free([[s * 5.3, -57, 1, 3], [s * 5.3, -64, 1.05, 4], [s * 5.3, -71, 1, 3], [s * 5.3, -89.4, 1, 4], [s * 5.3, -96, 1.05, 3]], 1.05, 5, (x, y, z, k, q) => treeBed(b, x, y, z, k, q, r)); }
  let sg = 0; P.posts = free([[-5.3, -60.5], [5.3, -60.5], [-5.3, -67.5], [5.3, -67.5], [-5.3, -92.7], [5.3, -92.7]], .45, 6, (x, y, z) => signPost(b, x, y, z, 0, sg++ * 2));
  free([[-3.9, -61, E], [3.9, -61, W], [-3.9, -68, E], [3.9, -68, W], [-3.9, -93, E], [3.9, -93, W]], .8, 6, (x, y, z, a) => { b.at(x, y, z, a); put(b, 'bench', 0, 0, 0, { alt: () => b.box('wood', 0, .42, 0, 1.2, .05, .4) }); b.solid(0, 0, 1.3, .5); b.at(0, 0, 0); });
  free([[-4.7, -84.9], [4.7, -84.9], [-4.7, -75.1], [4.7, -75.1]], .8, 4, (x, y, z) => tub(b, x, y, z, r, .72)); free([[-11.6, -56.6], [11.6, -57.4], [-11.6, -74.4], [11.6, -72.8], [-11.6, -97.4], [11.6, -96], [-11.6, -105], [11.6, -108]], .65, 6, (x, y, z) => tub(b, x, y, z, r, .55));
  // the quay: planes along the road, seats that look out to sea, tubs by the doors
  P.quay = free([[-54, 74.8, 1.05, 4], [-27.6, 74.9, 1.05, 4], [-19.6, 74.6, 1.1, 3], [-7, 74.8, 1.05, 4], [6, 74.8, 1.1, 3], [16, 75, 1.05, 4], [24.4, 76.2, 1.05, 3], [44.6, 78.4, 1, 3], [-12, 74.8, 1, 4], [11, 75, 1, 3]], 1.25, 7, (x, y, z, s, k) => treeBed(b, x, y, z, s, k, r, 1.7));
  P.seats = free([[-38, 83.6], [-20, 83.8], [13.4, 83.8], [29.6, 83.4], [45.6, 83.6], [-48.6, 80], [-32.4, 84]], .95, 5, (x, y, z) => { b.at(x, y, z, 0); put(b, 'bench', 0, 0, 0, { alt: () => b.box('wood', 0, .42, 0, 1.2, .05, .4) }); b.solid(0, 0, 1.3, .5); b.at(0, 0, 0); });
  free([[-46, 65.6], [-38, 65.4], [-20, 65.2], [5.6, 65.2], [-5.6, 65.2], [33, 65.6], [44, 65.6], [30, 65.4]], .65, 5, (x, y, z) => tub(b, x, y, z, r, .55));
  // the terrace in front of the palace looks out over the town
  free([-42, -34, -26, -18, -11, 11, 18, 26, 34, 42].map(x => [x, -114.7]), .7, 10, (x, y, z) => tub(b, x, y, z, r, .62)); free([-38, -30, -22, -14.5, 14.5, 22, 30, 38].map(x => [x, -115.2]), .85, 8, (x, y, z) => { b.at(x, y, z, 0); put(b, 'bench', 0, 0, 0, { alt: () => b.box('wood', 0, .42, 0, 1.2, .05, .4) }); b.solid(0, 0, 1.3, .5); b.at(0, 0, 0); }); free([[-30, -121.4, 1, 3], [30, -121.4, 1, 4], [-39, -121.4, 1.05, 4], [39, -121.4, 1.05, 3]], 1.4, 4, (x, y, z, s, k) => treeBed(b, x, y, z, s, k, r, 1.7));
  // two sellers on Linden Square
  P.stalls = [['pots', [.1, .2, .3], [.62, .54, .4], [[57.7, 1], [57.5, .6], [57.5, 1.6]], 0], ['bread', [.42, .14, .06], [.62, .54, .4], [[61.4, .9], [61.2, .6], [61.2, 1.4]], PI]].map(([g, c1, c2, L, a]) => { const q = free(L, 1.5, 1, (x, y, z) => { b.at(x, y, z, a); Sr.stall(b, c1, c2, g, r); b.solid(0, .1, 3, 1.7); b.at(0, 0, 0); })[0]; return q && [q[0] - Math.sin(a) * .86 + Math.cos(a) * .34, q[1] - Math.cos(a) * .86 - Math.sin(a) * .34, a]; }).filter(Boolean);
  // the ways to go, where they part
  const G = { m: [0, 14], l: [46, 1], g: [0, -46], q: [0, 70], s: [71, -54], p: [71, -118], o: [58, -37], r: [-60, 0], t: [-30, 44], c: [0, -140], h: [53, 80], u: [12, -105] }, one = (L, W2) => free(L, .5, 1, (x, y, z) => fingerpost(b, x, y, z, W2.map(([t, k]) => [t, ...G[k]])));
  P.ways = [one([[20.4, 3.6], [21.6, 5], [19.4, 4.6], [23, 6]], [['Linden Square', 'l'], ['The Millstream', 's'], ['The Quay', 'q'], ['Guild Row', 'g']]), one([[-22, 2.6], [-22.6, 4], [-23.4, 5], [-19.4, 1]], [['Miners’ Road', 'r'], ['Guild Row', 'g'], ['Tinker’s Lane', 't'], ['The Quay', 'q']]), one([[66.4, -5.4], [66.2, 4.2], [65.4, 8.4], [66.6, -8]], [['The Millstream', 's'], ['The Overlook', 'o'], ['Market Square', 'm']]), one([[70.4, -62.6], [70.6, -64.8], [70.2, -60], [71, -67]], [['Millstream Park', 'p'], ['Linden Square', 'l'], ['The Overlook', 'o']]),
    one([[8.4, -47.8], [9.4, -48.6], [10.2, -47.4], [11.4, -49]], [['The Overlook', 'o'], ['The Millstream', 's'], ['The Palace', 'c'], ['Market Square', 'm']]), one([[3.6, 66.8], [-3.6, 66.8], [4.6, 67.4], [6.8, 66.8]], [['Market Square', 'm'], ['Tinker’s Lane', 't'], ['The Lighthouse', 'h']]), one([[4.4, -108.4], [-4.4, -108.4], [6.4, -107.6]], [['The Palace', 'c'], ['The Museum', 'u'], ['Market Square', 'm']])];
  // lanterns over the lanes
  let i = 0; for (const x of [-9.4, -20.6, -26, -32, -38.4, -51]) lanterns(b, [x - .5, 4.9, 41.15], [x + .6, 5.1, 46.85], .5, 4, i++); for (const z of [25.6, 32.8, 43.6, 55.4, 59.6]) lanterns(b, [-4.9, 5.2, z], [4.9, 5.3, z + .3], .75, 7, i++); for (const x of [28.6, 33.6]) lanterns(b, [x, 4.3, -1.6], [x + .3, 4.4, 3.8], .4, 4, i++); for (const z of [-60.5, -67.5, -92.7]) lanterns(b, [-5.3, 9.62, z + .07], [5.3, 9.62, z + .07], .5, 8, i++, .7); /* beside the signs on these posts, not through them */ for (const x of [9.6, 14.4]) lanterns(b, [x, 4.9, 41.2], [x + .4, 5, 46.8], .5, 4, i++);
});
