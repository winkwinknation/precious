// Metal shapes shared by every design: bands, plates, turned parts, tubes, stone seats and claws.
import { THREE, PI, TAU, clamp, smooth, V3 } from './core.js';

export const spow = (x, p) => Math.sign(x) * Math.pow(Math.abs(x), p);
export function finish(pos, uv, idx, req, seam) { // seam: list of [a,b] duplicated vertices whose normals must match
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeVertexNormals();
  const n = g.attributes.normal.array; for (const [a, b] of seam || []) { const x = n[a * 3] + n[b * 3], y = n[a * 3 + 1] + n[b * 3 + 1], z = n[a * 3 + 2] + n[b * 3 + 2], l = Math.hypot(x, y, z) || 1; for (const q of [a, b]) { n[q * 3] = x / l; n[q * 3 + 1] = y / l; n[q * 3 + 2] = z / l; } }
  g.userData.req = new Float32Array(req); return g;
}
// Loop of metal. prof(a) -> {w,t,o}: width, thickness, radial offset at angle a (0 = front/top). axis 'z' ring, 'y' crown.
export function band(R, prof, o = {}) {
  const { nu = 200, nv = 28, axis = 'z', arc = TAU, rep = 10, pw = .55, turn = 0 } = o, pos = [], uv = [], idx = [], req = [], seam = [], full = arc > TAU - .01;
  for (let i = 0; i <= nu; i++) {
    const a = (i / nu - .5) * arc, p = prof(a), s = Math.sin(a + turn), c = Math.cos(a + turn), cap = full ? 1 : Math.sqrt(clamp((1 - Math.abs(i / nu * 2 - 1)) * nu / 5));
    for (let j = 0; j <= nv; j++) {
      const f = j / nv * TAU, cf = Math.cos(f), r = R + (p.o || 0) + spow(cf, pw) * p.t / 2 * cap, z = spow(Math.sin(f), pw) * p.w / 2 * cap + (p.z || 0);
      if (axis === 'z') pos.push(r * s, r * c, z); else pos.push(r * s, z, r * c); uv.push(i / nu * rep, cf > .25 ? (z - (p.z || 0)) / p.w + .5 : 0); req.push(cf > .1 ? 1 : 0);
      if (i < nu && j < nv) { const q = i * (nv + 1) + j; const T = [q, q + 1, q + nv + 1, q + 1, q + nv + 2, q + nv + 1]; idx.push(...(axis === 'z' ? T : [T[0], T[2], T[1], T[3], T[5], T[4]])); }
    } seam.push([i * (nv + 1), i * (nv + 1) + nv]);
  }
  if (full) for (let j = 0; j <= nv; j++) seam.push([j, nu * (nv + 1) + j]); return finish(pos, uv, idx, req, seam);
}
// Star-shaped plate in the XY plane facing +Z. r(a): outline, h(s,a): front height 0..1, th: thickness
export function plate(r, th, h, o = {}) {
  const { ns = 20, na = 144, rep = 12, vmap } = o, pos = [], uv = [], idx = [], req = [], seam = [], L = [];
  for (let i = 0; i <= ns; i++) L.push([Math.pow(i / ns, .85) * .97, 1]); L.push([.995, .55], [.995, .2], [.97, 0]); for (let i = 3; i >= 0; i--) L.push([i / 4, 0]);
  L.forEach(([s, k], i) => { for (let j = 0; j <= na; j++) { const a = j / na * TAU, R = r(a) * s; pos.push(Math.cos(a) * R, Math.sin(a) * R, k === 1 ? th * (.35 + .65 * h(s, a)) : th * .35 * k); uv.push(j / na * rep, k === 1 ? (vmap ? vmap(s) : s) : 0); req.push(k > 0 ? 1 : 0); if (i < L.length - 1 && j < na) { const q = i * (na + 1) + j; idx.push(q, q + na + 1, q + 1, q + 1, q + na + 1, q + na + 2); } } seam.push([i * (na + 1), i * (na + 1) + na]); });
  return finish(pos, uv, idx, req, seam);
}
export function lathe(pts, n = 40, outer = 99) { // [[r,y],...] around Y
  const g = new THREE.LatheGeometry(pts.map(p => new THREE.Vector2(Math.max(.0001, p[0]), p[1])), n); g.userData.req = new Float32Array(g.attributes.position.count).map((_, i) => i % pts.length < outer ? 1 : 0); const uv = g.attributes.uv.array; for (let i = 1; i < uv.length; i += 2) uv[i] = 0; return g;
}
export function tube(pts, r, n = 24, m = 10, closed) { const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p)), closed), g = new THREE.TubeGeometry(c, n, r, m, closed); g.userData.req = new Float32Array(g.attributes.position.count).fill(.5); const uv = g.attributes.uv.array; uv.fill(0); return g; }
export function xf(g, p = [0, 0, 0], q = null, s = 1) { const m = new THREE.Matrix4().compose(V3(...p), q || new THREE.Quaternion(), typeof s === 'number' ? V3(s, s, s) : V3(...s)); const r = g.userData.req; g.applyMatrix4(m); g.userData.req = r; return g; }
export function merge(list) {
  let nv = 0, ni = 0; for (const g of list) { nv += g.attributes.position.count; ni += g.index ? g.index.count : g.attributes.position.count; } const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), U = new Float32Array(nv * 2), R = new Float32Array(nv), I = new Uint32Array(ni), part = new Uint8Array(nv); let v = 0, k = 0;
  list.forEach((g, gi) => { const c = g.attributes.position.count; P.set(g.attributes.position.array, v * 3); N.set(g.attributes.normal.array, v * 3); if (g.attributes.uv) U.set(g.attributes.uv.array, v * 2); if (g.userData.req) R.set(g.userData.req, v); else R.fill(1, v, v + c); part.fill(gi, v, v + c); if (g.index) for (let i = 0; i < g.index.count; i++) I[k++] = g.index.array[i] + v; else for (let i = 0; i < c; i++) I[k++] = i + v; v += c; });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData.req = R; g.userData.part = part; return g;
}
export const Q = (x, y, z) => new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), V3(x, y, z).normalize());
export const FRONT = Q(0, 0, 1), UP = new THREE.Quaternion();
export const gauss = (a, w) => Math.exp(-a * a / (w * w));

// A seat for a stone: cone collar. Local: +Y out, girdle at y=0.
export const collet = (r) => lathe([[r * .5, -r * .95], [r * .62, -r * .95], [r * 1.0, -r * .22], [r * 1.02, -r * .08], [r * .93, -r * .1], [r * .55, -r * .82], [r * .5, -r * .95]], 36, 4);
export const bezel = (r) => lathe([[r * .8, -r * .8], [r * 1.12, -r * .8], [r * 1.16, -r * .1], [r * 1.1, r * .1], [r * .98, r * .14], [r * .98, -r * .1], [r * .8, -r * .6]], 28, 5);
export function prongGeo(r, k, thick = .11) {
  const t = r * thick, y1 = r * .16, tip = r * .42; const b = k * 1.25, L = tip;
  const pts = [[r * .62, -r * .9, 0], [r * .9, -r * .35, 0], [r * 1.07, 0, 0], [r * 1.09 - Math.sin(b) * L * .32, y1 + Math.cos(b) * L * .35, 0], [r * 1.09 - Math.sin(b) * L * .95, y1 + Math.cos(b * .9) * L * .85, 0]].map(p => V3(...p));
  const g = tube(pts, t, 18, 8); const s = new THREE.SphereGeometry(t * 1.18, 10, 8); s.translate(pts[4].x, pts[4].y, pts[4].z); return merge([g, s]);
}
export const rad = { // outlines
  tear: a => { const y = Math.sin(a), x = Math.cos(a); return 1.75 * (1 + .55 * Math.pow(Math.max(0, y), 6)) * (1 - .06 * x * x); },
  sun: a => 1.9 + .75 * Math.pow(Math.abs(Math.cos(a * 6)), .8) * (Math.cos(a * 6) > 0 ? 1 : .55),
  leaf: a => 1.15 / Math.pow(Math.pow(Math.abs(Math.cos(a)), 1.25) + Math.pow(Math.abs(Math.sin(a)) * .56, 1.25), 1 / 1.25),
  flower: a => 1.55 + .85 * Math.pow(Math.abs(Math.cos(a * 3)), .7),
  fleur: a => { const s = Math.sin(a), c = Math.abs(Math.cos(a)); return .42 + .52 * Math.pow(Math.max(0, s), 5) + .3 * gauss(c - 1, .3) * (s > -.4 ? 1 : .4) + .3 * Math.pow(Math.max(0, -s), 3); },
  spade: a => { const s = Math.sin(a); return .34 + .34 * Math.pow(Math.max(0, s), 4) + .26 * Math.pow(Math.max(0, -s), 3); },
};
export const curveTo = (g, R, a0) => { // wrap an XY plate onto a cylinder around Y at angle a0
  const p = g.attributes.position.array, n = g.attributes.normal.array; for (let i = 0; i < p.length; i += 3) { const a = a0 + p[i] / R, r = R + p[i + 2], s = Math.sin(a), c = Math.cos(a); p[i] = r * s; p[i + 2] = r * c; const nx = n[i], nz = n[i + 2]; n[i] = nx * c + nz * s; n[i + 2] = -nx * s + nz * c; } return g;
};
export const dome = (s) => Math.sqrt(Math.max(0, 1 - s * s * .9));

// ---------- shapes for the second book of designs ----------
const plainUv = (g, req = .5) => { g.attributes.uv.array.fill(0); g.userData.req = new Float32Array(g.attributes.position.count).fill(req); return g; };
export const ball = (x, y, z, r, n = 14, s) => { const g = new THREE.SphereGeometry(r, n, Math.max(6, Math.round(n * .7))); if (s) g.scale(...s); g.translate(x, y, z); return plainUv(g); };
export const bar = (w, h, d, x = 0, y = 0, z = 0) => { const g = new THREE.BoxGeometry(w, h, d); g.translate(x, y, z); return plainUv(g); };
export const hoop = (R, r, p, q, nu = 36, nv = 8) => xf(plainUv(new THREE.TorusGeometry(R, r, nv, nu)), p, q);
// Outline seen from the origin, from any list of points. smooth rounds the corners.
export function poly(pts, smooth) {
  let L = pts; if (smooth) L = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], 0)), true, 'catmullrom', smooth).getPoints(300).map(p => [p.x, p.y]);
  const N = 1440, T = new Float32Array(N + 1); for (let i = 0; i < N; i++) { const a = i / N * TAU, c = Math.cos(a), s = Math.sin(a); let m = 0; for (let k = 0; k < L.length; k++) { const p = L[k], q = L[(k + 1) % L.length], dx = q[0] - p[0], dy = q[1] - p[1], d = c * dy - s * dx; if (Math.abs(d) < 1e-9) continue; const t = (p[0] * dy - p[1] * dx) / d, u = (p[0] * s - p[1] * c) / d; if (t > m && u > -1e-6 && u < 1 + 1e-6) m = t; } T[i] = m || .2; } T[N] = T[0];
  return a => { const x = ((a / TAU) % 1 + 1) % 1 * N, i = Math.floor(x); return T[i] + (T[i + 1] - T[i]) * (x - i); };
}
export const sym = R => [...R, ...R.filter(p => p[0] > 1e-6).reverse().map(p => [-p[0], p[1]])]; // right half, listed from top to bottom
export const HEART = [...Array(60)].map((_, i) => { const t = i / 60 * TAU; return [16 * Math.sin(t) ** 3 / 17, (13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t) + 1.5) / 17]; });
export const scaled = (r, k) => a => r(a) * k;
export const starPts = (n, R, r) => [...Array(n * 2)].map((_, i) => { const a = PI / 2 + i / n * PI, q = i % 2 ? r : typeof R === 'function' ? R(i / 2) : R; return [Math.cos(a) * q, Math.sin(a) * q]; });
export const box4 = (w, h, n = 7) => a => 1 / Math.pow(Math.pow(Math.abs(Math.cos(a)) / w, n) + Math.pow(Math.abs(Math.sin(a)) / h, n), 1 / n);
// The inside (from o.inner on, or before o.outer) needs no filing.
// A wall carried around Y. lv: [[scale, y], ...] from the middle of the base, up the outside, over the rim and down inside. eng: [i0, i1] is the part a graver can reach.
export function loft(r, lv, o = {}) {
  const { na = 72, rep = 12, eng, sm = 0 } = o, f = typeof r === 'number' ? () => r : r; let L = lv, E = eng;
  if (sm) { const c = new THREE.SplineCurve(lv.map(p => new THREE.Vector2(p[0], p[1]))); L = c.getPoints((lv.length - 1) * sm).map(p => [Math.max(0, p.x), p.y]); if (E) E = [E[0] * sm, E[1] * sm]; }
  const pos = [], uv = [], idx = [], req = [], seam = []; L.forEach(([s, y], i) => { for (let j = 0; j <= na; j++) { const a = j / na * TAU, R = f(a) * Math.max(s, .0005); pos.push(Math.sin(a) * R, y, Math.cos(a) * R); const e = E && i >= E[0] && i <= E[1]; uv.push(j / na * rep, e ? .02 + .96 * (i - E[0]) / (E[1] - E[0]) : 0); req.push((o.inner !== undefined && i >= o.inner * (sm || 1)) || (o.outer !== undefined && i < o.outer * (sm || 1)) ? 0 : 1); if (i < L.length - 1 && j < na) { const q = i * (na + 1) + j; idx.push(q, q + 1, q + na + 1, q + 1, q + na + 2, q + na + 1); } } seam.push([i * (na + 1), i * (na + 1) + na]); });
  return finish(pos, uv, idx, req, seam);
}
// A tube whose thickness changes along its length: stems, tails, necks, tines.
export function vine(pts, rf, n = 60, m = 10, rep = 0) {
  const c = new THREE.CatmullRomCurve3(pts.map(p => p.isVector3 ? p : V3(...p))), g = new THREE.TubeGeometry(c, n, 1, m, false), P = g.attributes.position, q = V3(), v = V3(), U = g.attributes.uv.array; for (let i = 0; i <= n; i++) { c.getPointAt(i / n, q); const r = Math.max(.002, rf(i / n)); for (let j = 0; j <= m; j++) { const k = i * (m + 1) + j; v.fromBufferAttribute(P, k).sub(q).multiplyScalar(r).add(q); P.setXYZ(k, v.x, v.y, v.z); U[k * 2] = i / n * rep; U[k * 2 + 1] = rep ? .02 + .96 * (1 - Math.abs(j / m * 2 - 1)) : 0; } } g.userData.req = new Float32Array(P.count).fill(rep ? .9 : .5); return g;
}
// Twisted wires laid in a circle. axis 'z' for rings, 'y' for things worn flat.
export function rope(R, off, r, strands, tw, o = {}) {
  const { axis = 'z', arc = TAU, seg = 280, m = 7 } = o, full = arc > TAU - .01, G = []; for (let s = 0; s < strands; s++) { const P = [], N = Math.round(tw * 9); for (let i = 0; i < N + (full ? 0 : 1); i++) { const a = (i / N - .5) * arc, ph = i / N * tw * TAU + s / strands * TAU, q = R + Math.cos(ph) * off, z = Math.sin(ph) * off; P.push(axis === 'z' ? [Math.sin(a) * q, Math.cos(a) * q, z] : [Math.sin(a) * q, z, Math.cos(a) * q]); } G.push(tube(P, r, seg, m, full)); } return merge(G);
}
export const bend = (g, f) => { const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const q = f(p.getX(i), p.getY(i), p.getZ(i)); p.setXYZ(i, ...q); } const u = g.userData; g.computeVertexNormals(); g.userData = u; return g; };
export const LIFT = new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), V3(0, 1, 0)); // turns a plate to face upwards
export const roll = a => new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), a);