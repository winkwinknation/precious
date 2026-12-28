// How a felled tree comes to lie. It rests on top of the ground along its whole length, whatever the slope, goes past the trees and rocks in its way where it can, and its boughs bend along the ground.
import { THREE, V3, PI, clamp, lerp, smooth } from './core.js';
import { TREE } from './trees.js';
import { hash } from './country.js';

// The height a thing r thick lies on: the ground as you see it, or the water, where it floats
const ground = (F, x, z, r = 0) => { const h = F.top(x, z), w = F.def.water; return w ? Math.max(h, w.y - r * .9) : h; };
// ... with the ground to the left and right of it (n: which way is sideways)
export const under = (F, x, z, nx, nz, r) => Math.max(ground(F, x, z, r) + r, ground(F, x + nx * r * .7, z + nz * r * .7, r) + r * .71, ground(F, x - nx * r * .7, z - nz * r * .7, r) + r * .71) - .015;
// How far up the trunk is cut into logs, in the tree's own measure
export const cutTo = C => C.y0 + Math.min(C.Q.H * .62, C.Q.H * ((TREE[C.T.k].base ?? .42) + .24));

// Before it falls: which way it goes and how it will lie. HM: how high the cut is.
export function plan(F, C, HM) {
  const T = C.T, K = TREE[T.k], Q = C.Q, N = 44, sp = C.sp = [], v = V3(); C.g.updateMatrix(); let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; Q.cv.getPoint(m).y < HM / C.sy ? a = m : b = m; }
  const b0 = K.base ?? .3; for (let i = 0; i <= N; i++) { const t = lerp(a, 1, i / N); v.copy(Q.cv.getPoint(t)); const h = v.y / Q.H; v.applyMatrix4(C.g.matrix); sp.push({ x: v.x, y: v.y, z: v.z, r: lerp(Q.r, Q.r * (K.cone ? .1 : .16), t) * T.s, k: Math.min(.4, K.len * .1) * T.s * smooth(b0, b0 + .22, h) * (1 - .6 * smooth(.75, 1, h)), log: v.y < cutTo(C) * C.sy - HM }); }
  let best = null; for (let i = 0; i <= 60; i++) { if (i > 20 && best.c < 1.4) break; /* only out of deep water, or a thicket, does it turn further */ const d = (i % 2 ? 1 : -1) * Math.ceil(i / 2) * .07, c = inWay(F, C, (C.dir ?? C.face) + d) + Math.abs(d) * .4; if (!best || c < best.c - 1e-6) best = { c, a: (C.dir ?? C.face) + d }; if (!i && best.c === 0) break; }
  const R = C.rest = rest(F, C, best.a); R.a = best.a; R.block = best.c; R.hit = touch(F, C, best.a, HM); R.p = V3(T.x + R.dx * R.D, R.y, T.z + R.dz * R.D); R.q = new THREE.Quaternion().setFromAxisAngle(V3(R.dz, 0, -R.dx), R.th); return R;
}
const seen = (C, a) => { const dx = Math.sin(a), dz = Math.cos(a); return { dx, dz, S: C.sp.map(p => ({ u: p.y, a: p.x * dx + p.z * dz, b: p.x * dz - p.z * dx, r: p.r, k: p.k, log: p.log })) }; };
// How much stands in the way of a tree lying in direction a
function inWay(F, C, a) {
  const { dx, dz, S } = seen(C, a), T = C.T, G = F.solids, had = new Set(), w = F.def.water; let n = 0; for (let i = 2; i < S.length; i += 2) { const q = S[i], s = q.u + T.r * 1.3, x = T.x + dx * s + dz * q.b, z = T.z + dz * s - dx * q.b, L = G.g.get(Math.floor(x / G.cs) + ',' + Math.floor(z / G.cs)); if (L) for (const o of L) { if (o.off || o === T.box || had.has(o)) continue; const ex = x - o.x, ez = z - o.z, lx = Math.abs(ex * o.c - ez * o.s) - o.hx, lz = Math.abs(ex * o.s + ez * o.c) - o.hz; if (Math.hypot(Math.max(0, lx), Math.max(0, lz)) < q.r + .05) { had.add(o); n += q.log ? 4 : i > S.length * .85 ? .5 : 1.5; } } if (q.log && F.edge && Math.hypot(x, z) > F.edge) n += .6; if (q.log && w && F.H(x, z) < w.y - .45) n += .8; } return n;
}
// Where it comes to rest: it lies on the two highest places on either side of the middle of its weight
function rest(F, C, a) {
  const { dx, dz, S } = seen(C, a), T = C.T, D = T.r * 1.3 + .06, cm = S[S.length - 1].u * .42; let th = PI / 2, E; const lay = () => { const s = Math.sin(th), c = Math.cos(th); E = S.map(q => { const o = D + q.u * s + q.a * c; return under(F, T.x + dx * o + dz * q.b, T.z + dz * o - dx * q.b, dz, -dx, q.r) + q.k + q.a * s; }); };
  for (let n = 0; n < 6; n++) { lay(); let h = -1e9, m = 0; for (let i = 0; S[i].u <= cm; i++) for (let j = S.length - 1; S[j].u > cm; j--) { const k = (E[j] - E[i]) / (S[j].u - S[i].u), y = E[i] + k * (cm - S[i].u); if (y > h) { h = y; m = k; } } const t2 = Math.acos(clamp(m, -.9, .9)); th = n < 3 ? t2 : (th + t2) / 2; }
  lay(); const c = Math.cos(th); let y = -1e9; S.forEach((q, i) => { y = Math.max(y, E[i] - q.u * c); }); return { dx, dz, D, th, y };
}
// How far it can swing over, hanging on the stump, before it touches the ground
function touch(F, C, a, HM) {
  const { dx, dz, S } = seen(C, a), T = C.T, y0 = T.y + HM, on = th => { const s = Math.sin(th), c = Math.cos(th); for (const q of S) { const o = q.u * s + q.a * c; if (o < T.r * 1.6 + .3) continue; if (y0 + q.u * c - q.a * s < ground(F, T.x + dx * o + dz * q.b, T.z + dz * o - dx * q.b, q.r) + q.r + q.k * .5) return true; } return false; };
  let th = .4; while (th < 2.4 && !on(th)) th += .04; let lo = th - .04, hi = th; for (let i = 0; i < 5; i++) { const m = (lo + hi) / 2; on(m) ? hi = m : lo = m; } return Math.max(.3, lo);
}

// ---------- the crown ----------
const own = g => { const q = g.clone(); q.userData = {}; return q; };
// Every bough and every spray of leaves that would end up under the ground is laid on top of it (L: by how much it is lifted). Those on the part that is cut into logs break off (B: the place where they grew).
export function crown(F, C) {
  const T = C.T, K = TREE[T.k], R = C.rest, top = cutTo(C), M = new THREE.Matrix4().compose(R.p, R.q, V3(1, 1, 1)).multiply(C.g.matrix), up = V3(0, 1, 0).applyMatrix3(new THREE.Matrix3().setFromMatrix4(M).invert()), v = V3(), w = V3(), off = []; C.up = up; C.top = top;
  { const g = C.wood.geometry = own(C.wood.geometry), P = g.attributes.position, n = P.count, L = new Float32Array(n), B = new Array(n).fill(null); let k = 1; const same = (i, j) => Math.abs(P.getX(i) - P.getX(j)) + Math.abs(P.getY(i) - P.getY(j)) + Math.abs(P.getZ(i) - P.getZ(j)) < 1e-5; while (k < 40 && !same(0, k)) k++; let i = (k + 1) * 15, gone = null; while (i < n) { let m = 3; while (m < 12 && i + m < n && !same(i, i + m)) m++; for (let q = 0; q < 7; q++) { const s = i + q * (m + 1); if (s + m >= n) break; v.set(0, 0, 0); for (let j = 0; j < m; j++) v.add(w.fromBufferAttribute(P, s + j)); v.multiplyScalar(1 / m); if (q === 0 && (m > 4 || K.cone)) { gone = v.y < top + .05 ? v.clone() : null; if (!K.cone) off.push(gone); } const r = w.fromBufferAttribute(P, s).distanceTo(v) * T.s; v.applyMatrix4(M); const l = Math.max(0, ground(F, v.x, v.z) + r * .7 - v.y); for (let j = 0; j <= m; j++) { L[s + j] = l; B[s + j] = gone; } } i += 7 * (m + 1); } C.cw = { g, P, O: P.array.slice(), L, B }; }
  if (C.leaf) { const g = C.leaf.geometry = own(C.leaf.geometry), P = g.attributes.position, n = P.count, L = new Float32Array(n), B = new Array(n).fill(null), nq = n / 4, per = off.length && !K.cone ? (nq / (off.length * (2 + K.sub) + 1)) * (2 + K.sub) : 0; for (let q = 0; q < nq; q++) { let lo = 1e9; const c = V3(), s = q * 4; for (let j = 0; j < 4; j++) { v.fromBufferAttribute(P, s + j); c.addScaledVector(v, .25); v.applyMatrix4(M); lo = Math.min(lo, v.y); } let b = per ? off[Math.floor(q / per)] || null : c.y < top + .5 ? V3(0, c.y, 0) : null; if (!b && c.y < top + .25) b = c.clone(); v.copy(c).applyMatrix4(M); const h = hash(q, 5, T.i), z = v.y - lo, d = ground(F, v.x, v.z) - lo; if (!b && d > 1.3 + z && h < .45) b = c.clone(); const l = Math.max(0, d - z * .3 + h * .12); for (let j = 0; j < 4; j++) { L[s + j] = l; B[s + j] = b; } } C.cl = { g, P, O: P.array.slice(), L, B }; }
}
// k: how far the boughs are pressed up by the ground, j: how far the broken ones are gone
export function bend(C, k, j = 0) { const u = C.up; for (const q of [C.cw, C.cl]) if (q) { const { P, O, L, B } = q, A = P.array; for (let i = 0, n = L.length; i < n; i++) { const l = L[i] * k, b = B[i]; if (!l && !(b && j)) continue; const t = i * 3; let x = O[t] + u.x * l, y = O[t + 1] + u.y * l, z = O[t + 2] + u.z * l; if (b && j) { x += (b.x - x) * j; y += (b.y - y) * j; z += (b.z - z) * j; } A[t] = x; A[t + 1] = y; A[t + 2] = z; } P.needsUpdate = true; } }
// It lies still: what broke off is not drawn any more
export function trim(C) { for (const q of [C.cw, C.cl]) if (q) { const I = q.g.index.array, out = []; for (let i = 0; i < I.length; i += 3) if (!q.B[I[i]]) out.push(I[i], I[i + 1], I[i + 2]); q.g.setIndex(out); q.O = q.L = q.B = null; } C.cw = C.cl = null; }
// What you walk into: boxes along the trunk. A thin one you step over.
export function block(F, C) { const R = C.rest, T = C.T, S = C.sp, M = new THREE.Matrix4().compose(R.p, R.q, V3(1, 1, 1)), at = i => V3(S[i].x, S[i].y, S[i].z).applyMatrix4(M), out = [], st = 6; void T; for (let i = 0; i + st < S.length && S[i].r > .12; i += st) { const p = at(i), q = at(i + st), dx = q.x - p.x, dz = q.z - p.z, l = Math.hypot(dx, dz); out.push(F.solids.add({ x: (p.x + q.x) / 2, z: (p.z + q.z) / 2, hx: S[i].r * .85, hz: l / 2, a: Math.atan2(dx, dz), y0: -99, y1: Math.max(p.y, q.y) + S[i].r * .9 })); } const e = at(S.length - 1); (F.flat ||= []).push({ x: R.p.x, z: R.p.z, dx: e.x - R.p.x, dz: e.z - R.p.z, r: T.r + .3 }); return out; }
// Nothing grows where a trunk lies or has lain
export const flat = (F, x, z) => { if (F.flat) for (const q of F.flat) { const ex = x - q.x, ez = z - q.z, t = clamp((ex * q.dx + ez * q.dz) / (q.dx * q.dx + q.dz * q.dz)); if (Math.hypot(ex - q.dx * t, ez - q.dz * t) < q.r) return true; } return false; };
