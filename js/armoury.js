// Where arms are sold: the stand in the mine yard, and the armoury in what used to be Garrow's on the Mine Road. Four fittings each, and the real pieces on show in both.
import { THREE, V3, RNG, PI, TAU, lerp, noise3 } from './core.js';
import { light as LO } from './tex.js';
import { Builder } from './world.js';
import { rod } from './room.js';
import { W2, lathe, grid, mul } from './indoors.js';
import { put } from './props.js';
import * as To from './town.js';
import { crate, barrel } from './street.js';
import { itemGroup, hollow } from './designs.js';
import { standFor } from './piles.js';
import { armsSlot } from './arms.js';

const K8 = 1 / 8, OAK = [.62, .47, .35], DK = [.44, .32, .24], CREAM = [.84, .76, .6], RED = [.36, .06, .05], GREEN = [.1, .2, .17];
// The stand's own ground: its front looks at the road, which is local +z.
export const PITCH = { x: -117, z: 9.2, y: 5, ry: PI };
const SL = (x, z, hx, hz) => ({ x: PITCH.x - x, z: PITCH.z - z, hx, hz });
export const PITCH_SOLIDS = [SL(0, 0, 1.25, .42), SL(2.33, -.05, .85, .45), SL(-2.35, 0, .95, .35)], EXTRA_SOLIDS = [SL(4.6, 1.1, .35, .35), SL(-3.7, 1.8, .3, .3), SL(3.7, 1.8, .3, .3)];
const P2 = (x, z) => [PITCH.x - x, PITCH.z - z]; // local to world, turned half round

// ---------- one piece, as it is shown ----------
const BX = {}; const box = (id, p) => BX[id] ||= (() => { p.updateMatrixWorld(true); return new THREE.Box3().setFromObject(p); })();
const WD = {}; const peg = () => WD.m ||= new THREE.MeshStandardMaterial({ color: 0x5a4230, roughness: .75 });
const add = (g, geo, x, y, z, rx = 0) => { const e = new THREE.Mesh(geo, peg()); e.position.set(x, y, z); e.rotation.x = rx; e.castShadow = e.receiveShadow = true; g.add(e); };
// how: 'up' upright in a rack, 'wall' flat on two pegs, 'post' on a wooden post this high, 'top' on a block. The foot, or the wall, is at 0
export function shown(it, how, h = 0) {
  if (how === 'top') return standFor(it, {}); const g = new THREE.Group(), p = itemGroup(it, { noChain: true }), B = box(it.design, p); p.scale.setScalar(K8); p.traverse(e => { if (e.isMesh) e.castShadow = e.receiveShadow = true; });
  if (how === 'up') { p.position.set(0, -B.min.y * K8, 0); g.add(p); return g; }
  if (how === 'wall') { const H = (B.max.y - B.min.y) * K8, q = Math.min(.32, H * .28); p.rotation.z = PI / 2; p.position.set((B.max.y + B.min.y) / 2 * K8, 0, -B.min.z * K8 + .035); g.add(p); for (const s of [-1, 1]) add(g, new THREE.CylinderGeometry(.009, .011, .13, 8), s * q, -.032, .06, PI / 2); return g; }
  if (how === 'lean') { p.rotation.x = -.2; p.position.set(0, -B.min.y * K8 * .98, 0); g.add(p); return g; }
  // post: a turned pole with a cross foot
  add(g, new THREE.CylinderGeometry(.026, .032, h + (B.max.y - B.min.y) * K8 * .55, 12), 0, (h + (B.max.y - B.min.y) * K8 * .55) / 2, 0); for (const r of [0, PI / 2]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.4, .045, .05), peg()); e.position.y = .023; e.rotation.y = r; e.castShadow = true; g.add(e); } p.position.y = h - B.min.y * K8; g.add(p); return g;
}
const lenOf = it => { const p = BX[it.design]; return p ? (p.max.y - p.min.y) * K8 : 1; };
const kind = it => { const a = armsSlot(it.design); return it.design === 'crossbow' ? 'xbow' : a === 'axe' || ['longsaw', 'loghook'].includes(it.design) ? 'weapon' : a === 'weapon' || a === 'shield' || a === 'body' ? a : 'small'; };

// ---------- where everything goes ----------
// The stand: weapons in the rack, small things on the trestle, shields against the cloth, and body armour on posts.
function layStand(L) {
  const Z = { rack: [], top: [], cloth: [], post: [] }, cap = { rack: 12, top: 5, cloth: 3, post: 6 }, want = { weapon: ['rack'], small: ['top', 'post'], shield: ['cloth', 'top', 'post'], xbow: ['cloth', 'rack'], body: ['post', 'top'] }, out = [];
  for (const it of L) { const z = want[kind(it)].find(z => Z[z].length < cap[z]); if (z) Z[z].push(it); }
  Z.rack.forEach((it, i) => { const b = i > 5 ? 1 : 0; out.push({ it, how: 'up', p: [1.72 + (i % 6) * .25 + b * .12, .16, .06 - b * .3], r: kind(it) === 'xbow' ? [0, 1.2, 0] : [-.06, 0, 0] }); });
  Z.top.forEach((it, i) => { const n = Z.top.length, w = armsSlot(it.design) === 'shield'; out.push({ it, how: w ? 'lean' : 'top', p: [(i - (n - 1) / 2) * Math.min(.48, 2 / n), .862, .06], r: [0, 0, 0] }); });
  Z.cloth.forEach((it, i) => { const n = Z.cloth.length; out.push({ it, how: kind(it) === 'xbow' ? 'top' : 'lean', p: [(i - (n - 1) / 2) * .8, .03, .5], r: [0, 0, 0] }); });
  Z.post.forEach((it, i) => { const b = i > 2 ? 1 : 0; out.push({ it, how: 'post', h: b ? 1.0 : .7, p: [-1.72 - (i % 3) * .62 - b * .3, 0, .22 - b * .62], r: [0, .12, 0] }); });
  return out;
}
// The armoury, two windows: weapons lie on pegs along the back, everything else stands in two rows.
const DEEP = 1.3, SILL = .74;
function layArms(L, A) {
  const out = [], zf = A.d / 2, zb = zf - DEEP, B = A.bays, W = B.map(b => b.w - .42), R = B.map(() => [0, 0, 0]), up = B.map(() => 0), fl = B.map(() => ({ front: 0, back: 0 })); let n = 0;
  const wp = L.filter(i => kind(i) === 'weapon').sort((a, b) => lenOf(b) - lenOf(a)), rest = L.filter(i => kind(i) !== 'weapon'), rows = B.map(() => [[], [], []]), RY = [2.1, 1.88, 1.66];
  wp.forEach((it, i) => { const l = lenOf(it) + .08; for (let k = 0; k < 2; k++) { const w = (i + k) % B.length, r = R[w].findIndex(q => q + l < W[w]); if (r >= 0) { rows[w][r].push(it); R[w][r] += l; return; } } const w = i % B.length; if (up[w] < 6) { const s = up[w] % 2 ? 1 : -1, j = up[w] >> 1; out.push({ it, how: 'up', p: [B[w].x + s * (W[w] / 2 - .1 - j * .13), SILL + .02, zf - .42 - j * .22], r: [-.05, 0, 0] }); up[w]++; } });
  rows.forEach((q, w) => q.forEach((r, j) => { const t = R[w][j], gap = (W[w] - t) / (r.length + 1); let x = B[w].x - W[w] / 2 + gap; for (const it of r) { const l = lenOf(it) + .08; out.push({ it, how: 'wall', p: [x + l / 2, RY[j], zb + .03], r: [0, 0, 0] }); x += l + gap; } }));
  const put1 = (it, w, row) => { const i = fl[w][row]++, k = [0, 3, 1, 2][i], x = B[w].x + (k - 1.5) * (W[w] - .1) / 4; out.push({ it, how: armsSlot(it.design) === 'shield' ? 'lean' : 'top', p: [x, SILL + (row === 'back' ? .3 : .02), row === 'back' ? zb + .36 : zf - .42], r: [0, B[w].x < 0 ? .1 : -.1, 0] }); };
  for (const it of rest) { const big = kind(it) !== 'small', O = big ? ['back', 'front'] : ['front', 'back']; let ok = 0; for (const row of O) { for (let k = 0; k < 2 && !ok; k++) { const w = (n + k) % B.length; if (fl[w][row] < 4) { put1(it, w, row); ok = 1; } } if (ok) break; } n++; }
  return out;
}
// Puts the pieces out. was: what stood there before, so that nothing is built twice
export function goods(w, L, A, was) {
  const g = new THREE.Group(), keep = new Map(); for (const it of L) if (!BX[it.design]) box(it.design, itemGroup(it, { noChain: true }));
  if (w === 'stand') { g.position.set(PITCH.x, PITCH.y, PITCH.z); g.rotation.y = PITCH.ry; } else { g.position.set(A.x, A.y0, A.z); g.rotation.y = A.ry; }
  for (const q of w === 'stand' ? layStand(L) : layArms(L, A)) { const k = q.how + (q.h || ''), o = was?.get(q.it), m = o?.k === k ? o.m : shown(q.it, q.how, q.h); keep.set(q.it, { k, m, x: q.p[0] }); m.position.set(...q.p); m.rotation.set(...q.r); g.add(m); } return { g, keep };
}

// ---------- the stand ----------
const bar = (b, m, w, h, d, x, y, z, c, o = {}) => W2(b, m, w, h, d, x, y, z, { c, ...o });
const tz = (b, A, B, w, c, m) => To.timberZ(b, ...A, ...B, w, c, m);
function clothOver(b, L, d, c1, c2) { // canvas over a ridge, sagging between the poles
  const n = 14, H = u => 2.92 - .05 * Math.sin(u * PI), lo = LO(); for (let i = 0; i < n; i++) for (const s of [-1, 1]) b.geo('cloth', grid(lo ? 2 : 4, lo ? 4 : 9, (u, v) => { const U = (i + u) / n, x = (U - .5) * L, sag = .11 * Math.sin(v * PI) * (.6 + .4 * Math.sin(U * PI * 2) ** 2); return [x, lerp(H(U), 2.24, v) - sag, s * v * d, U * L, v * 1.6, .9 + .1 * Math.sin(U * PI * 4)]; }, { exact: 1, flip: s > 0 ? 1 : 0 }), 0, 0, 0, { c: i % 2 ? c1 : c2, uvs: [1, 1] });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) b.geo('cloth', grid(6, 2, (u, v) => { const x = ((i + u) / n - .5) * L; return [x, 2.245 - v * (.13 + .07 * Math.sin(u * PI)), s * (d + .004), u, v * .2, .85]; }, { exact: 1, flip: s > 0 ? 1 : 0 }), 0, 0, 0, { c: i % 2 ? c1 : c2 });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) b.geo('cloth', grid(6, 2, (u, v) => { const x = ((i + u) / n - .5) * L; return [x, 2.245 - v * (.13 + .07 * Math.sin(u * PI)), s * (d - .004), u, v * .2, .5]; }, { exact: 1, flip: s > 0 ? 0 : 1 }), 0, 0, 0, { c: i % 2 ? c1 : c2 });
  for (let i = 0; i < n; i++) for (const s of [-1, 1]) b.geo('cloth', grid(2, lo ? 4 : 9, (u, v) => { const U = (i + u) / n, x = (U - .5) * L, sag = .11 * Math.sin(v * PI) * (.6 + .4 * Math.sin(U * PI * 2) ** 2); return [x, lerp(H(U), 2.24, v) - sag - .012, s * v * d, U * L, v * 1.6, .55]; }, { exact: 1, flip: s > 0 ? 0 : 1 }), 0, 0, 0, { c: i % 2 ? c1 : c2, uvs: [1, 1] });
}
function brazier(g, b, x, z) {
  for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; rod(b, 'iron', [[x + Math.cos(a) * .3, 0, z + Math.sin(a) * .3], [x + Math.cos(a) * .14, .5, z + Math.sin(a) * .14], [x + Math.cos(a) * .21, .82, z + Math.sin(a) * .21]], .014, { n: 6 }); }
  b.geo('iron', lathe([[0, .56], [.15, .58], [.17, .6], [.14, .6], [0, .59]], 20), x, 0, z); for (const [y, r] of [[.62, .17], [.74, .2], [.88, .235]]) b.geo('iron', new THREE.TorusGeometry(r, .011, 6, 28), x, y, z, { rx: PI / 2 }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rod(b, 'iron', [[x + Math.cos(a) * .165, .59, z + Math.sin(a) * .165], [x + Math.cos(a) * .235, .9, z + Math.sin(a) * .235]], .007, { n: 1, k: 5 }); }
  const r = RNG(Math.round(x * 97 + z * 13) + 900); for (let i = 0; i < 34; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .17; b.geo('coal', new THREE.IcosahedronGeometry(.035 + r() * .025, 0), x + Math.cos(a) * q, .66 + r() * .17, z + Math.sin(a) * q, { ry: r() * 6, rx: r() * 6 }); }
  const I = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(.036, 0), WD.hot ||= new THREE.MeshStandardMaterial({ color: 0x1a0a06, roughness: .9, emissive: 0xff4a0c, emissiveIntensity: 1.7 }), 26), O = new THREE.Object3D(), [X, Z] = P2(x, z); for (let i = 0; i < 26; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .17; O.position.set(X + Math.cos(a) * q, PITCH.y + .72 + r() * .15, Z + Math.sin(a) * q); O.rotation.set(r() * 6, r() * 6, 0); O.scale.setScalar(.7 + r() * .7); O.updateMatrix(); I.setMatrixAt(i, O.matrix); I.setColorAt(i, new THREE.Color().setScalar(.6 + r() * .6)); } I.computeBoundingSphere(); g.add(I);
}
function strawMan(b, x, z) {
  const S = [.86, .68, .36], r = RNG(77), tuft = (px, py, pz, dx, dy, n = 16, L = .16) => { for (let i = 0; i < (LO() ? n >> 1 : n); i++) { const a = r() * TAU, q = r() * .05, k = .7 + r() * .6; rod(b, 'soft', [[px, py + Math.cos(a) * q * Math.abs(dx), pz + Math.sin(a) * q], [px + dx * L * k + (dx ? 0 : Math.cos(a) * .07), py + dy * L * k + Math.cos(a) * .05 * Math.abs(dx), pz + Math.sin(a) * .08]], .004, { n: 1, k: 4, c: mul(S, .7 + r() * .5) }); } };
  tz(b, [x, 0, z], [x, 1.62, z], .09, DK); tz(b, [x - .5, .04, z], [x + .5, .04, z], .09, DK); tz(b, [x, .04, z - .4], [x, .04, z + .4], .09, DK); tz(b, [x - .72, 1.34, z], [x + .72, 1.34, z], .06, DK);
  b.geo('soft', lathe([[.05, 0], [.17, .02], [.2, .14], [.185, .3], [.22, .46], [.2, .58], [.1, .64], [.05, .65]], 24), x, .78, z, { c: [.62, .5, .33], s: [1.05, 1, .8], uvs: [4, 4] }); for (const y of [.95, 1.12]) b.geo('rope', new THREE.TorusGeometry(.2, .012, 6, 28), x, y, z, { rx: PI / 2, s: [1.03, .8, 1], c: [.7, .56, .36] });
  for (const s of [-1, 1]) { b.geo('soft', lathe([[.045, 0], [.075, .03], [.08, .2], [.06, .44], [.05, .46]], 14), x + s * .2, 1.34, z, { rz: -s * PI / 2, c: [.62, .5, .33], uvs: [4, 4] }); tuft(x + s * .64, 1.34, z, s, 0); }
  b.geo('soft', new THREE.SphereGeometry(.125, 20, 14), x, 1.6, z, { s: [.95, 1.12, .95], c: [.7, .57, .38], uvs: [4, 4] }); tuft(x, .8, z, 0, -1, 26, .2); tuft(x, 1.47, z, 0, -1, 14, .08); for (const s of [-1, 1]) for (const e of [-.7, .7]) W2(b, 'black', .05, .009, .006, x + s * .045, 1.63, z + .113, { rz: e, ry: s * .3 });
  b.geo('iron', lathe([[.255, 0], [.26, .006], [.16, .035], [.142, .05], [.138, .12], [.1, .19], [.03, .215], [0, .218]], 28), x + .01, 1.66, z, { rz: -.14, c: [.8, .8, .82] }); for (const [q, c, o] of [[.13, [.85, .8, .68], 0], [.095, [.6, .08, .06], .004], [.06, [.85, .8, .68], .008], [.028, [.6, .08, .06], .012]]) b.geo('painted', new THREE.CylinderGeometry(q, q, .012, 26), x, 1.18, z + .172 + o, { rx: PI / 2 - .04, c }); for (let i = 0; i < 9; i++) W2(b, 'dark', .006, .05 + r() * .09, .004, x + (r() - .5) * .22, .95 + r() * .36, z + .19, { rz: (r() - .5) * 2.4 });
}
export function banner(b, x, y, z, w, h, c1, c2, s = 1) { // hangs from a bar, cut in a swallowtail, with crossed swords on it
  for (const f of [1, -1]) { b.geo('cloth', grid(LO() ? 6 : 14, LO() ? 8 : 20, (u, v) => { const X = (u - .5) * w, tail = v > .82 ? (v - .82) / .18 * (1 - Math.abs(u - .5) * 2) * .2 * h : 0; return [X, -v * h + tail, .03 * Math.sin(v * 5 + u * 3) * v + f * .003, u * w, v * h, .82 + .18 * Math.sin(u * 9 + v * 4)]; }, { exact: 1, flip: f > 0 ? 1 : 0 }), x, y, z, { c: f > 0 ? c1 : mul(c1, .8), uvs: [1.2, 1.2] }); }
  rod(b, 'gilt', [[x - w / 2 - .06, y + .01, z], [x + w / 2 + .06, y + .01, z]], .014, { n: 1, k: 8 }); for (const q of [-1, 1]) b.geo('gilt', new THREE.SphereGeometry(.03, 12, 10), x + q * (w / 2 + .07), y + .01, z); swords(b, x, y - h * .42, z + .045, w * .82 * s, c2);
}
export function swords(b, x, y, z, s, c) { for (const q of [-1, 1]) { const a = q * .62, sn = Math.sin(a), cs = Math.cos(a), at = (u, v) => [x + (u * cs - v * sn) * s, y + (u * sn + v * cs) * s]; const P = (m, w, h, u, v) => { const [X, Y] = at(u, v); W2(b, m, w * s, h * s, .012, X, Y, z + q * .007, { rz: a, r: .003, ...(m === 'gilt' ? {} : { c }) }); }; P('painted', .06, .82, 0, .12); P('gilt', .3, .045, 0, -.3); P('gilt', .045, .16, 0, -.4); P('gilt', .08, .06, 0, -.5); } }
export function standFit(l, name, signMat) {
  const g = new THREE.Group(), b = new Builder(), at = () => b.at(PITCH.x, PITCH.y, PITCH.z, PITCH.ry), lo = LO(); at(); const plate = (t, w, h, x, y, z, o) => { const m = signMat(t, o), s = new THREE.Mesh(new THREE.BoxGeometry(w, h, .024), [m, m, m, m, m, m]), [X, Z] = P2(x, z); s.position.set(X, PITCH.y + y, Z); s.rotation.y = PITCH.ry; s.castShadow = true; g.add(s); };
  if (l < 0) { for (const x of [-1.6, 1.6]) for (const z of [-.8, .8]) { b.geo('soil', new THREE.TorusGeometry(.13, .05, 6, 18), x, .025, z, { rx: PI / 2, c: [.6, .53, .46] }); b.geo('dark', new THREE.CircleGeometry(.1, 18), x, .035, z, { rx: -PI / 2 }); } tz(b, [0, 0, .7], [0, 1.15, .72], .07, DK); plate('Pitch to let', .72, .18, 0, .98, .772, { bg: '#5a4a38', fg: '#d8c8a8' }); b.build(g); return g; }
  // the trestle: two pairs of legs, boards, and a cloth that hangs down at the front
  for (const x of [-.95, .95]) { for (const s of [-1, 1]) { tz(b, [x, 0, s * .3], [x, .8, s * .12], .06, DK); } bar(b, 'oak', .06, .06, .62, x, .79, 0, DK); bar(b, 'oak', .04, .05, .42, x, .3, 0, DK); } bar(b, 'oak', 1.9, .05, .05, 0, .3, 0, DK); for (let i = 0; i < 4; i++) bar(b, 'wood', 2.4 - (i % 2) * .03, .035, .168, 0, .838, (i - 1.5) * .172, mul([.86, .68, .5], .88 + (i * 7 % 4) * .06));
  const cl = l > 2 ? RED : l > 0 ? GREEN : [.42, .26, .15]; b.geo('soft', grid(lo ? 20 : 60, lo ? 6 : 14, (u, v) => { const x = (u - .5) * 2.36, k = Math.max(0, v - .5) * 2; return v < .5 ? [x, .86, lerp(-.3, .36, v * 2), x, v * .6, 1] : [x, .86 - .78 * k - .02 * Math.sin(u * 13) * k, .365 + .035 * Math.sin(u * 34) * k * k, x, .4 + k * .78, .8 + .2 * Math.sin(u * 34 + .5)]; }, { exact: 1, flip: 1 }), 0, 0, 0, { c: cl, uvs: [1.4, 1.4] });
  if (l > 1) rod(b, 'gilt', [...Array(30)].map((_, i) => [(i / 29 - .5) * 2.36, .095 - .02 * Math.sin(i / 29 * 13), .37 + .035 * Math.sin(i / 29 * 34)]), .008, { n: 58, k: 5 });
  // the rack: two trestles with a notched rail, front and back
  for (const x of [1.55, 3.12]) { tz(b, [x, 0, .36], [x, 1.0, -.1], .065, DK); tz(b, [x, 0, -.52], [x, 1.0, -.1], .065, DK); bar(b, 'oak', .05, .06, .7, x, .15, -.08, DK); } bar(b, 'oak', 1.66, .05, .16, 2.335, .13, .06, OAK); bar(b, 'oak', 1.66, .05, .16, 2.335, .13, -.24, OAK); bar(b, 'oak', 1.66, .06, .05, 2.335, .84, -.02, OAK); bar(b, 'oak', 1.66, .06, .05, 2.335, .84, -.3, OAK); for (let i = 0; i < 6; i++) for (const s of [-1, 1]) rod(b, 'oak', [[1.72 + i * .25 + s * .055, .85, 0], [1.72 + i * .25 + s * .052, .87, .1]], .01, { n: 1, k: 6, c: mul(OAK, 1.2) });
  crate(b, 1.0, 0, -.95, .5, .4); barrel(b, -1.5, -1.1, .85, .3); put(b, 'jug', .95, .5, -.95, { s: 1, alt: () => { } });
  if (l === 0) plate(name.toUpperCase(), 1.0, .25, 0, .58, .4, { bg: '#4a3a2c', fg: '#e0c890' });
  if (l > 0) { // four poles and a ridge, with ropes to pegs in the ground
    const L = 7.2; for (const x of [-3.45, 0, 3.45]) for (const s of [-1, 1]) { if (!x && s > 0) continue; tz(b, [x, 0, s * 1.42], [x, 2.24, s * 1.42], .075, OAK); } for (const s of [-1, 1]) tz(b, [-3.6, 2.22, s * 1.42], [3.6, 2.22, s * 1.42], .06, OAK); for (const x of [-3.45, 3.45]) { tz(b, [x, 2.22, -1.42], [x, 2.88, 0], .055, OAK); tz(b, [x, 2.22, 1.42], [x, 2.88, 0], .055, OAK); tz(b, [x, 2.22, 0], [x, 2.88, 0], .055, OAK); tz(b, [x, 2.2, -1.42], [x, 2.2, 1.42], .055, OAK); } tz(b, [-3.6, 2.88, 0], [3.6, 2.88, 0], .06, OAK);
    clothOver(b, L, 1.5, l > 2 ? RED : [.3, .36, .28], CREAM); for (const x of [-3.5, 3.5]) for (const s of [-1, 1]) { const q = Math.sign(x); rod(b, 'rope', [[x, 2.2, s * 1.44], [x + q * .45, 1.0, s * 1.8], [x + q * .8, .04, s * 2.1]], .009, { n: 8, k: 5, c: [.72, .6, .42] }); tz(b, [x + q * .78, -.05, s * 2.06], [x + q * .9, .2, s * 2.16], .04, DK); }
    plate(name.toUpperCase() + (l > 1 ? '|ARMS & ARMOUR' : ''), l > 1 ? 1.9 : 1.5, l > 1 ? .475 : .375, 0, 1.94, 1.49, { bg: l > 2 ? '#5a1414' : '#22332c', fg: '#e8c060' }); for (const x of [-.6, .6]) rod(b, 'iron', [[x, 2.22, 1.45], [x, 2.1, 1.488]], .006, { n: 1, k: 5 }); }
  if (l > 1) { brazier(g, b, -3.7, 1.8); brazier(g, b, 3.7, 1.8); strawMan(b, 4.6, 1.1); }
  if (l > 2) { // cloth walls at the back and the sides, and a pole with a banner
    const n = 16; for (let i = 0; i < n; i++) for (const f of [0, 1]) b.geo('cloth', grid(4, 6, (u, v) => { const x = ((i + u) / n - .5) * 6.9; return [x, lerp(2.2, .12, v), -1.46 + .03 * Math.sin(x * 7) * (.3 + v) + (f ? -.004 : .004), x, v * 2, (f ? .6 : .85) + .1 * Math.sin(x * 7)]; }, { exact: 1, flip: f }), 0, 0, 0, { c: i % 2 ? RED : CREAM }); for (const x of [-3.45, 3.45]) for (let i = 0; i < 4; i++) for (const f of [0, 1]) b.geo('cloth', grid(4, 6, (u, v) => { const z = -1.42 + (i + u) / 4 * 1.7; return [x + .025 * Math.sin(z * 8) * (.3 + v) + (f ? .004 : -.004), lerp(2.2, .12, v), z, z, v * 2, (f ? .85 : .65) + .1 * Math.sin(z * 8)]; }, { exact: 1, flip: f }), 0, 0, 0, { c: i % 2 ? RED : CREAM });
    tz(b, [-4.3, 0, -.6], [-4.3, 6.6, -.6], .1, OAK); b.geo('gilt', new THREE.SphereGeometry(.09, 16, 12), -4.3, 6.7, -.6); tz(b, [-4.35, 6.2, -.55], [-3.1, 6.2, -.55], .05, OAK); banner(b, -3.62, 6.12, -.55, 1.0, 2.5, RED, [.9, .86, .74]); const wood = [RED, CREAM, GREEN]; for (let i = 0; i < 15; i++) { const u = i / 14, x = lerp(-3.4, 3.4, u); if (Math.abs(x) < 1.05) continue; const y = 2.2 - .0 - Math.sin(u * PI * 3) ** 2 * .1 - .02; b.tri('cloth', [x - .11, y, 1.56], [x, y - .24, 1.57], [x + .11, y, 1.56], { c: wood[i % 3] }); b.tri('cloth', [x + .11, y, 1.555], [x, y - .24, 1.565], [x - .11, y, 1.555], { c: mul(wood[i % 3], .7) }); }
  }
  b.build(g); return g;
}
export const standLamps = l => l > 1 ? [V3(...[P2(-3.7, 1.8)[0], PITCH.y + 1.2, P2(-3.7, 1.8)[1]]), V3(P2(3.7, 1.8)[0], PITCH.y + 1.2, P2(3.7, 1.8)[1])] : [V3(P2(0, .3)[0], PITCH.y + 1.9, P2(0, .3)[1])];

// ---------- the armoury ----------
// A small painted shield, parted down the middle
export function esc(b, x, y, z, s, c1, c2) {
  const hw = v => v < .38 ? .42 : .42 * Math.pow(Math.max(0, 1 - Math.pow((v - .38) / .62, 1.9)), .62); for (const q of [-1, 1]) b.geo('painted', grid(LO() ? 4 : 8, LO() ? 8 : 16, (u, v) => { const X = q * u * hw(v); return [X * s, (.5 - v) * s, .07 * s * (1 - X * X * 4), u, v, .8 + .2 * (1 - Math.abs(X))]; }, { exact: 1, flip: q > 0 ? 0 : 1 }), x, y, z, { c: q > 0 ? c1 : c2 });
  const E = []; for (let i = 0; i <= 14; i++) E.push([x - hw(i / 14) * s, y + (.5 - i / 14) * s, z + .03 * s]); const F = E.map(p => [2 * x - p[0], p[1], p[2]]).reverse(); rod(b, 'gilt', [...E, ...F.slice(1), E[0]], .016 * s + .004, { n: 60, k: 6, ten: .1 });
}
export function armsFit(l, A, name, signMat) {
  const g = new THREE.Group(), b = new Builder(), lo = LO(), zf = A.d / 2, zb = zf - DEEP, at = () => b.at(A.x, A.y0, A.z, A.ry); at(); const face = (t, w, h, x, y, z, o) => { const m = signMat(t, o), s = new THREE.Mesh(new THREE.BoxGeometry(w, h, .02), [m, m, m, m, m, m]), c = Math.cos(A.ry), n = Math.sin(A.ry); s.position.set(A.x + x * c + z * n, A.y0 + y, A.z - x * n + z * c); s.rotation.y = A.ry; g.add(s); };
  if (l < 0) { // whitewashed from the inside, by somebody in a hurry
    for (const B of A.bays) { const w = B.w - .42; b.geo('page', grid(lo ? 12 : 40, lo ? 10 : 30, (u, v) => { const k = noise3(u * 9 + B.x, v * 2.2, 1) * .5 + noise3(u * 26, v * 5 + B.x, 4) * .5; return [B.x + (u - .5) * w, SILL + (1 - v) * 1.68, zf - .092, u, v, .62 + .3 * k]; }, { exact: 1 }), 0, 0, 0, { c: [.62, .61, .55] }); } face('G A R R O W', 3.2, .36, A.door, 2.7, zf + .115, { bg: '#3a1814', fg: '#4a261f', s: 80 }); face('To let', .5, .125, A.door, 1.62, zf - .13, { bg: '#c9ba92', fg: '#3a2c20' }); b.build(g); return g; }
  A.bays.forEach((B, k) => { // each window is a small room of its own: boards, a step at the back, and a cloth
    const w = B.w - .42, W = w + .1, N = lo ? 4 : 9, H = 2.5, cl = l > 2 ? RED : l > 0 ? [.09, .16, .15] : [.3, .25, .2]; for (let i = 0; i < N; i++) bar(b, 'oak', W / N - .006, H - .6, .03, B.x + (i + .5 - N / 2) * W / N, .6 + (H - .6) / 2, zb, mul(OAK, 1.15 + (i * 5 % 4) * .1)); for (const s of [-1, 1]) bar(b, 'oak', .03, H - .6, DEEP, B.x + s * W / 2, .6 + (H - .6) / 2, zf - DEEP / 2 - .1, mul(OAK, 1.1)); bar(b, 'oak', W, .03, DEEP, B.x, H, zf - DEEP / 2 - .1, mul(OAK, .5)); bar(b, 'oak', W, .03, DEEP, B.x, SILL - .012, zf - DEEP / 2 - .1, mul(OAK, .7));
    b.geo('soft', grid(lo ? 10 : 30, lo ? 10 : 26, (u, v) => { const x = (u - .5) * (w - .06), e = .003 * noise3(u * 9, v * 9, k), q = v; let y, z; if (q < .38) { z = zb + .03 + q / .38 * .56; y = SILL + .285; } else if (q < .5) { z = zb + .592 + .01 * Math.sin(u * 40); y = SILL + .285 - (q - .38) / .12 * .275; } else { z = lerp(zb + .6, zf - .14, (q - .5) / .5); y = SILL + .008; } return [B.x + x, y + e, z, x, q * 1.6, q > .38 && q < .52 ? .75 : 1]; }, { exact: 1, flip: 1 }), 0, 0, 0, { c: cl, uvs: [1.5, 1.5] }); rod(b, 'gilt', [[B.x - w / 2 + .03, SILL + .29, zb + .6], [B.x + w / 2 - .03, SILL + .29, zb + .6]], .007, { n: 1, k: 6 });
    { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, 1.68), WD.glass ||= new THREE.MeshStandardMaterial({ color: 0x5a6870, roughness: .06, transparent: true, opacity: .07, envMapIntensity: .7, depthWrite: false })), z = zf - .075; m.position.set(A.x + B.x * Math.cos(A.ry) + z * Math.sin(A.ry), A.y0 + SILL + .84, A.z - B.x * Math.sin(A.ry) + z * Math.cos(A.ry)); m.rotation.y = A.ry; g.add(m); }
    if (l > 0) for (const s of [-1, 1]) put(b, 'lantern', B.x + s * (w / 2 - .22), 2.1, zf - .5, { s: .8, alt: () => { } });
  });
  // the name, on the board over the windows, and an iron sign with crossed swords
  face(l > 1 ? `GARROW & ${name.toUpperCase()}` : `GARROW|& ${name.toUpperCase()}`, l > 1 ? 4.4 : 3, l > 1 ? .36 : .37, A.door, 2.7, zf + .115, { bg: '#2c100d', fg: '#e8c060', s: l > 1 ? 84 : 62 });
  { const x = A.door + A.dw / 2 + .06, z = zf + .16; rod(b, 'iron', [[x, 2.36, z - .06], [x, 2.36, z + .72]], .014, { n: 1, k: 8 }); rod(b, 'iron', [[x, 1.98, z - .06], [x, 2.16, z + .2], [x, 2.35, z + .42]], .01, { n: 8, k: 6 }); void lo; for (const q of [.24, .56]) rod(b, 'iron', [[x, 2.35, z + q], [x, 2.26, z + q]], .006, { n: 1, k: 5 }); b.at(A.x + x * Math.cos(A.ry) + (z + .4) * Math.sin(A.ry), A.y0, A.z - x * Math.sin(A.ry) + (z + .4) * Math.cos(A.ry), A.ry + PI / 2); for (const f of [0, 1]) { if (f) b.at(A.x + x * Math.cos(A.ry) + (z + .4) * Math.sin(A.ry), A.y0, A.z - x * Math.sin(A.ry) + (z + .4) * Math.cos(A.ry), A.ry - PI / 2); esc(b, 0, 2.0, .012, .52, RED, l > 1 ? [.86, .7, .3] : CREAM); swords(b, 0, 2.03, .06, .3, [.75, .77, .8]); } at(); }
  { const x = A.door - A.dw / 2 - .02, z = zf + .12; rod(b, 'iron', [[x, 2.3, z - .05], [x, 2.34, z + .1], [x, 2.28, z + .22]], .009, { n: 8, k: 6 }); b.geo('gilt', lathe(hollow([[.088, 0], [.09, .008], [.07, .04], [.055, .09], [.045, .13], [.02, .15], [0, .152]]), 24), x, 2.1, z + .22); rod(b, 'iron', [[x, 2.244, z + .22], [x, 2.09, z + .22]], .004, { n: 1, k: 5 }); b.geo('iron', new THREE.SphereGeometry(.016, 10, 8), x, 2.09, z + .22); rod(b, 'rope', [[x, 2.09, z + .22], [x + .01, 1.72, z + .22]], .005, { n: 2, k: 5, c: [.8, .7, .5] }); } // the bell
  if (l > 0) for (const s of [-1, 1]) { const x = s * (A.w / 2 - .16), z = zf + .2; rod(b, 'iron', [[x, 2.2, z - .14], [x, 2.3, z + .04], [x, 2.22, z + .16]], .012, { n: 8, k: 6 }); put(b, 'lantern', x, 1.86, z + .16, { s: 1, alt: () => b.box('lampg', x, 1.9, z + .16, .14, .22, .14) }); }
  if (l > 1) { const C = [[RED, CREAM], [[.1, .16, .3], [.86, .7, .3]], [GREEN, CREAM], [[.86, .7, .3], RED], [[.1, .1, .12], [.75, .77, .8]], [CREAM, [.1, .16, .3]], [RED, [.1, .1, .12]]], y = A.H0 + .47, n = 7; for (let i = 0; i < n; i++) esc(b, (i - 3) * (A.w - 1) / (n - 1), y, zf + A.J + .1, .62, ...C[i]); }
  if (l > 2) { for (const s of [-1, 1]) { banner(b, s * (A.w / 2 - .55), A.H0 + 2.55, zf + A.J + .42, .8, 1.9, RED, [.9, .86, .74]); rod(b, 'iron', [[s * (A.w / 2 - .55), A.H0 + 2.56, zf + A.J], [s * (A.w / 2 - .55), A.H0 + 2.56, zf + A.J + .42]], .018, { n: 1, k: 8 }); To.slab(b, A.door + s * 1.06, 0, zf + .55, .52, .42, .52, [.95, .9, .8]); b.geo('iron', lathe([[0, 0], [.13, 0], [.14, .03], [.1, .06], [.055, .12], [.05, .2], [.09, .26], [.1, .3], [0, .3]], 26), A.door + s * 1.06, .42, zf + .55); put(b, 'lion', A.door + s * 1.06, .7, zf + .55, { s: 1, ry: 0, alt: () => { } }); } b.geo('soft', grid(8, 16, (u, v) => [A.door + (u - .5) * 1.2, .022 + .004 * noise3(u * 6, v * 8, 2), zf + .1 + v * 2.1, u, v * 2, 1 - .25 * (Math.abs(u - .5) > .42 ? 1 : 0)], { exact: 1, flip: 1 }), 0, 0, 0, { c: RED, uvs: [2, 2] }); }
  b.build(g); return g;
}
export const armsLamps = (l, A) => { const w = (x, y, z) => V3(A.x + x * Math.cos(A.ry) + z * Math.sin(A.ry), A.y0 + y, A.z - x * Math.sin(A.ry) + z * Math.cos(A.ry)); return [...A.bays.map(B => w(B.x, 2.2, A.d / 2 - .35)), ...(l > 0 ? [w(A.door, 2.3, A.d / 2 + .9)] : [])]; };
