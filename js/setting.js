// How a stone is held. Every collar, rim and claw is built around the stone that sits in it: its carats, its outline and the slope of its facets.
// A design only says where a stone goes and what holds it (hold). fit() then works out how large each stone is there, and turns it the right way round.
import { THREE, PI, TAU, V3, clamp, lerp } from './core.js';
import { cutFaces, facesOf, volume } from './gems.js';
import { finish, merge, ball, vine, Q } from './shapes.js';

const NA = 48, BIG = 5; // points round an outline; the weight in carats at which a stone fills the room its design has for it
// ---------- the shape of a stone ----------
const solids = new WeakMap();
function solid(faces) { // measured in the stone's own space, where the outline is about 1 across the radius
  let o = solids.get(faces); if (o) return o; const P = faces.map(f => f.plane), up = P.filter(p => p.n[1] > .02), dn = P.filter(p => p.n[1] < -.02); let dep = 0; for (const f of faces) for (const v of f.poly) dep = Math.max(dep, -v[1]);
  const top = (x, z) => { let y = 9; for (const p of up) { const v = (p.d - p.n[0] * x - p.n[2] * z) / p.n[1]; if (v < y) y = v; } return y; }, bot = (x, z) => { let y = -9; for (const p of dn) { const v = (p.d - p.n[0] * x - p.n[2] * z) / p.n[1]; if (v > y) y = v; } return y; };
  const at = a => { const c = Math.cos(a), s = Math.sin(a); let best = 0; for (const y of [0, .03, -.03, .07, -.07, .12, -.12]) { let m = 9; for (const p of P) { const q = p.n[0] * c + p.n[2] * s, d = p.d - p.n[1] * y; if (q > 1e-4) { if (d / q < m) m = d / q; } else if (d < 0) m = 0; } if (m > best) best = m; } return best; };
  solids.set(faces, o = { top, bot, at, dep }); return o;
}
const plans = {};
function plan(cut) { // where round the outline to take points: evenly, but exactly on every corner
  if (plans[cut]) return plans[cut]; const f = cutFaces(cut), F = solid(f), n = 720, r = [...Array(n)].map((_, i) => F.at(i / n * TAU)), pt = i => { const j = (i + n) % n, a = j / n * TAU; return [Math.cos(a) * r[j], Math.sin(a) * r[j]]; }, A = [...Array(NA)].map((_, i) => i / NA * TAU), used = new Set();
  for (let i = 0; i < n; i++) { let hi = 1; for (let k = -8; k <= 8; k++) if (r[(i + k + n) % n] > r[i] + 1e-7) hi = 0; if (!hi || r[(i + n - 1) % n] === r[i]) continue; const p = pt(i - 8), q = pt(i), s = pt(i + 8), t = Math.atan2(s[1] - q[1], s[0] - q[0]) - Math.atan2(q[1] - p[1], q[0] - p[0]); if (Math.abs(Math.atan2(Math.sin(t), Math.cos(t))) < .5) continue; const a = i / n * TAU; let j = Math.round(a / TAU * NA) % NA; if (used.has(j)) j = (j + 1) % NA; used.add(j); A[j] = a > A[j] + PI ? a - TAU : a; }
  return plans[cut] = { A, vol: volume(f) };
}
function edge(h) { // the outline of the stone at its real size, with the way out at every point
  if (h.E) return h.E; const X = [], Z = [], NX = [], NZ = [], M = [], A = h.A; for (const a of A) { const r = h.F.at(a) * h.k; X.push(Math.cos(a) * r); Z.push(Math.sin(a) * r); }
  for (let i = 0; i < NA; i++) { const p = (i + NA - 1) % NA, n = (i + 1) % NA, ax = X[i] - X[p], az = Z[i] - Z[p], bx = X[n] - X[i], bz = Z[n] - Z[i], la = Math.hypot(ax, az) || 1, lb = Math.hypot(bx, bz) || 1; let x = az / la + bz / lb, z = -ax / la - bx / lb; const l = Math.hypot(x, z) || 1; NX.push(x / l); NZ.push(z / l); M.push(Math.min(1.35, 2 / l)); }
  return h.E = { X, Z, NX, NZ, M };
}
const soften = h => h.E1 ||= (E => ({ ...E, X: ease(E.X), Z: ease(E.Z), NX: ease(E.NX), NZ: ease(E.NZ), M: ease(E.M) }))(edge(h)); // the same outline with its corners eased, for a shelf and the small stones on it
const ease = L => { for (let k = 0; k < 5; k++) L = L.map((v, i) => (L[(i + NA - 1) % NA] + 2 * v + L[(i + 1) % NA]) / 4); return L; };
// ---------- metal ----------
// Rows of points from the middle of the base, up the outside, over the edge and down inside. put(scale of the outline, distance out from it, height).
const KIND = {
  bezel(h, put) { // a plain rim. c: 0 stands open, 1 is rubbed down over the edge of the stone
    const { k, r0, b, c, F } = h, t = wall(h), hi = i => F.top(h.E.X[i] / k * .95, h.E.Z[i] / k * .95) * k, ed = i => F.top(h.E.X[i] / k * .995, h.E.Z[i] / k * .995) * k; void r0;
    put(.76, 0, -b, 0); put(1, t * .72, -b, 1); put(1, t * .98, -b * .86, 1); put(1, t, -.1 * k, 1); put(1, t * lerp(1, .86, c), i => lerp(.2 * k, ed(i) - .01 * k, c), 1); put(1, t * lerp(.78, .4, c), i => lerp(.29 * k, ed(i) + .055 * k, c), 1); put(lerp(1, .985, c), t * lerp(.3, 0, c), i => lerp(.29 * k, ed(i) + .06 * k, c), 1); put(lerp(1.006, .95, c), 0, i => lerp(.24 * k, hi(i) + .012 * k, c), 1); put(lerp(1.006, .965, c), 0, -.03 * k, 0); put(.76, 0, -b * .78, 0);
  },
  collet(h, put) { // an open cone that the claws stand on
    const { k, b, F } = h, y = i => F.bot(h.E.X[i] / k * .93, h.E.Z[i] / k * .93) * k, w = foot(h);
    put(w * .8, 0, -b, 0); put(w, 0, -b, 1); put(lerp(w, 1, .5), 0, i => lerp(-b, y(i) - .13 * k, .5), 1); put(1, 0, i => y(i) - .13 * k, 1); put(1, .025 * k, i => y(i) + .02 * k, 1); put(.93, 0, i => y(i) - .005 * k, 0); put(w * .88, 0, i => Math.min(-b * .86, y(i) - .1 * k), 0);
  },
  rail(h, put, o) { for (const [d, y] of o.rows) put(1, d * (h.w || 1), y * (h.w || 1), 1, 1); }, // a shelf round the stone, for a ring of small ones
  low(h, put) { const t = .55 * thick(h); for (const [c, s] of [[-1, 0], [-.7, -1], [.7, -1], [1.05, -.6], [1.05, .9], [.6, 1.4], [-.7, 1.4], [-1, 1], [-1, 0]]) put(foot(h), c * t, -h.b + (s + 1) * t, .5); }, // an open basket: a ring at the foot, a finer one half way up, and struts between them
  high(h, put) { const t = .62 * thick(h), [s, y] = cone(h, .6); for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU - PI / 2; put(s, Math.cos(a) * t, y + Math.sin(a) * t, .5); } },
  gallery(h, put, o) { for (let i = 0; i <= 8; i++) { const a = i / 8 * TAU - PI / 2, [s, y] = cone(h, .3); put(s, Math.cos(a) * o.t, y + Math.sin(a) * o.t, .5); } },
};
const wall = h => .06 * h.r0 + .09 * h.k, foot = h => .56 * (.5 * h.r0 + .5 * h.k) / h.k, thick = h => .088 * (.45 * h.r0 + .55 * h.k); // rim, base of the cone, claw
const cone = (h, f) => [lerp(foot(h), 1, f), lerp(-h.b, h.F.bot(0.66, .66) * h.k - .13 * h.k, f)]; // a point on the slope between the foot and the seat
function struts(h) { // always eight, so that the number of points never changes: the ones that are not needed shrink to nothing
  const L = [], n = h.claws?.length ?? h.prongs ?? 4, A = h.claws || even(n), t = .62 * thick(h), [s, y] = cone(h, .62), w = foot(h); for (let i = 0; i < 8; i++) { const a = A[i] ?? 0, r = h.F.at(a) * h.k, x = Math.cos(a) * r, z = Math.sin(a) * r; L.push(vine([V3(x * w, -h.b + t, z * w), V3(x * (w + s) / 2, (y - h.b) / 2, z * (w + s) / 2), V3(x * s, y, z * s)], () => i < n ? t : 0, 4, 6)); if (i >= n) L[i].attributes.position.array.fill(0); }
  const g = merge(L), u = { req: g.userData.req }; g.applyMatrix4(new THREE.Matrix4().compose(V3(...h.p), h.q, V3(1, 1, 1))); g.userData = u; return g;
}
function make(kind, h, o = {}) {
  if (kind === 'struts') return struts(h);
  if (kind === 'ride') { const g = o.geo.clone(); g.userData = { req: o.geo.userData.req }; if (h.rode) { const d = V3(...o.dir), v = V3(...h.p).sub(V3(...h.p0)).addScaledVector(d, reach(h, d) - h.r0 * 1.15); g.translate(v.x, v.y, v.z); } return g; } // something that hangs from the edge of the stone
  const E0 = edge(h), pos = [], uv = [], idx = [], req = [], seam = [], N = NA + 1; let row = 0, E = E0;
  KIND[kind](h, (s, d, y, q, soft) => { E = soft ? soften(h) : E0; for (let j = 0; j <= NA; j++) { const i = j % NA, e = d * E.M[i]; pos.push(E.X[i] * s + E.NX[i] * e, typeof y === 'function' ? y(i) : y, E.Z[i] * s + E.NZ[i] * e); uv.push(0, 0); req.push(q); } seam.push([row * N, row * N + NA]); row++; }, o);
  for (let r = 0; r < row - 1; r++) for (let j = 0; j < NA; j++) { const q = r * N + j; idx.push(q, q + N, q + 1, q + 1, q + N, q + N + 1); }
  const g = finish(pos, uv, idx, req, seam), u = g.userData; g.applyMatrix4(new THREE.Matrix4().compose(V3(...h.p), h.q, V3(1, 1, 1))); g.userData = u; return g;
}
const base = s => ({ ...s, F: solid(cutFaces('brilliant')), A: plan('brilliant').A, k: s.r, r0: s.r, b: (s.bez ? .8 : .95) * s.r, c: 1, w: 1, p0: s.p });
// Metal that belongs to a stone. kind: bezel or collet (what the slot asks for), rail, gallery, or ride (geo is carried along by the edge of the stone, in direction dir).
export function hold(s, kind = s.bez ? 'bezel' : s.main ? 'basket' : 'collet', o = {}) { if (kind === 'basket') return merge(['low', 'high', 'struts'].map(k => hold(s, k))); const g = make(kind, base(s), o); if (s.main || s.round) g.userData.holds = [{ s, kind, o, at: 0, n: g.attributes.position.count }]; return g; }
// The rim or the cone of a stone whose place is known already (fit), as a piece of its own
export const held = h => make(h.bez ? 'bezel' : 'collet', h);
// How far the holder reaches from the middle of the stone, in a direction given in the world of the piece
function reach(h, dir) { const v = V3(dir.x ?? dir[0], dir.y ?? dir[1], dir.z ?? dir[2]).applyQuaternion(h.q.clone().invert()); return h.F.at(Math.atan2(v.z, v.x)) * h.k + (h.bez ? wall(h) : .03 * h.r0); }

// ---------- how large, and which way round ----------
function room(b) { // how much larger than drawn a stone may be before it meets its neighbours, and how high the metal under it comes
  if (b.room) return b.room; const S = b.slots, M = [], floor = [], P = b.geo.attributes.position.array, H = b.geo.userData.holds || [], skip = new Uint8Array(P.length / 3); for (const h of H) skip.fill(1, h.at, h.at + h.n);
  S.forEach((s, i) => { if (!s.main) return; let m = s.max ? s.max / s.r : 1.5; S.forEach((t, j) => { if (j === i || t.round) return; const d = Math.hypot(t.p[0] - s.p[0], t.p[1] - s.p[1], t.p[2] - s.p[2]), e = s.bez ? 1.15 : 1.04; m = Math.min(m, t.main ? d / (s.r + t.r) / e : (d - t.r * 1.08) / (s.r * e)); }); M[i] = Math.max(1, m / 1.1);
    const iq = s.q.clone().invert(), v = V3(); let y = -s.r * .95; for (let k = 0; k < P.length; k += 3) { if (skip[k / 3]) continue; v.set(P[k] - s.p[0], P[k + 1] - s.p[1], P[k + 2] - s.p[2]); if (v.lengthSq() > s.r * s.r * 1.2) continue; v.applyQuaternion(iq); if (Math.hypot(v.x, v.z) < s.r * .55 && v.y > y && v.y < s.r * .6) y = v.y; } floor[i] = y; });
  return b.room = { M, floor, skin: S.map((s, i) => s.on && s.main && s.bez ? around3(b, s, skip) : null) };
}
// Settings on something rounded, like the face of an animal: points all over the metal near one, seen from its middle
function around3(b, s, skip) {
  const P = b.geo.attributes.position.array, I = b.geo.index.array, L = [], R = s.r * 3.4, near = i => Math.hypot(P[i * 3] - s.p[0], P[i * 3 + 1] - s.p[1], P[i * 3 + 2] - s.p[2]) < R; for (let t = 0; t < I.length; t += 3) { const q = [I[t], I[t + 1], I[t + 2]]; if (skip[q[0]] || !q.some(near)) continue; const [A, B, C] = q.map(i => V3(P[i * 3] - s.p[0], P[i * 3 + 1] - s.p[1], P[i * 3 + 2] - s.p[2])), n = Math.min(10, Math.max(1, Math.ceil(Math.max(A.distanceTo(B), B.distanceTo(C), C.distanceTo(A)) / (s.r * .2)))); for (let u = 0; u <= n; u++) for (let v = 0; v <= n - u; v++) L.push(V3().addScaledVector(A, 1 - (u + v) / n).addScaledVector(B, u / n).addScaledVector(C, v / n)); } return L;
}
// How far such a setting has to come out so that no metal covers the stone, and how deep its rim has to go so that there is no gap under it: [out, depth]
function snug(h, L) {
  const k = h.k, w = wall(h), iq = h.q.clone().invert(), n = 96, R = [...Array(n)].map((_, i) => h.F.at(i / n * TAU) * k), low = new Float32Array(24).fill(-99), v = V3(); let out = -99; for (const p of L) { v.copy(p).applyQuaternion(iq); if (v.y < -h.r0 * 2) continue; const d = Math.hypot(v.x, v.z), a = (Math.atan2(v.z, v.x) + TAU) / TAU % 1, r = R[Math.round(a * n) % n]; if (d > r + w * 1.2) continue; if (d < r * .9) out = Math.max(out, v.y - h.F.top(v.x / k, v.z / k) * k + .08 * k); else { out = Math.max(out, v.y + .05 * k); const j = Math.floor(a * 24) % 24; low[j] = Math.max(low[j], v.y); } }
  if (out < -98) return null; out = clamp(out, -h.r0, h.r0 * 1.6); const m = Math.min(...low.filter(y => y > -98), out); return [out, clamp(out - m + .2 * k, .4 * k, h.r0 * 2.6)];
}
const DOWN = new Set(['kite', 'trillion', 'penta', 'trine', 'shield', 'bullet']), X1 = V3(1, 0, 0), Y1 = V3(0, 1, 0), Z1 = V3(0, 0, 1); void X1;
// The slots of a design with these stones in them. Each main slot comes back with the size (r), place (p) and turn (q) that its stone has there.
export function fit(b, D, gems = []) {
  const S = b.slots, R = room(b), out = S.map(s => ({ ...s })), V0 = plan('brilliant').vol; let n = 0;
  out.forEach((h, i) => { if (!h.main) return; const st = gems[n++], cut = st?.cut || 'brilliant', pl = plan(cut); Object.assign(h, base(S[i])); if (!st) return; h.cut = cut; h.F = solid(facesOf(st)); h.A = pl.A;
    if (st.ct) { const x = Math.cbrt(st.ct / BIG), f = x <= 1 ? x : Math.min(1.16, 1 + .35 * (x - 1)); h.k = h.r0 * Math.max(.36, R.M[i] * f * clamp(Math.cbrt(V0 / pl.vol), .85, 1.3)); }
    const W = D.kind === 'Ring' && !h.along ? Z1 : D.kind === 'Bracelet' || h.along ? null : DOWN.has(cut) ? Y1.clone().negate() : Y1; if (W) { const l = W.clone().applyQuaternion(h.q.clone().invert()); if (Math.hypot(l.x, l.z) > .3) h.q = h.q.clone().multiply(new THREE.Quaternion().setFromAxisAngle(Y1, Math.atan2(-l.z, l.x))); } });
  for (let t = 0; t < 3; t++) out.forEach((h, i) => { if (h.main && h.cut) out.forEach((g, j) => { if (j === i || g.round || (g.main && j < i)) return; const d = V3(...g.p).sub(V3(...h.p)), L = d.length() * .985; d.normalize(); const a = reach(h, d), c = g.main ? reach(g, d.clone().negate()) : g.r * 1.05; if (a + c <= L) return; const w = h.bez ? wall(h) : .03 * h.r0, fix = w + (g.main ? (g.bez ? wall(g) : .03 * g.r0) : c), f = Math.max(.5, (L - fix) / (a + c - fix)); h.k *= f; if (g.main) g.k *= f; }); });
  out.forEach((h, i) => { if (!h.main) return; const s = S[i], up = Y1.clone().applyQuaternion(s.q), r = h.r0, k = h.k, b0 = h.b; let dy = k >= r ? Math.max(0, h.F.dep * k * (h.bez ? .9 : 1.02) - b0) + .15 * (k - r) : Math.max(-(r - k) * .9, Math.min(.35 * r, R.floor[i] + (h.bez ? .32 : .42) * k)); if (!h.cut) dy = 0; const sn = h.cut && R.skin[i] ? snug(h, R.skin[i]) : null; if (sn && s.lie !== undefined && sn[0] < s.lie) { sn[1] += s.lie - sn[0]; sn[0] = s.lie; } /* on a plate that is not part of the body */ if (sn) dy = sn[0]; h.dy = dy; h.b = sn ? sn[1] : b0 + dy; const p = V3(...s.p).addScaledVector(up, dy); if (h.hang) { const d = V3(...h.hang); p.addScaledVector(d, r * (h.bez ? 1.15 : 1.03) - reach(h, d)); } h.p = p.toArray(); h.r = k; h.rode = 1; h.claws = h.prongs && !h.bez ? clawsOf(h.cut || 'brilliant', h.prongs, h.F) : []; });
  const G = new Map(); out.forEach(h => { if (h.round) { const l = G.get(h.round.of) || []; l.push(h); G.set(h.round.of, l); } }); for (const [i, L] of G) around(out[i], L); return out;
}
function around(m, L) { // small stones laid along the outline of the large one
  const E = soften(m), o = L[0].round, r0 = L[0].r; let r = r0, P, C; for (let t = 0; t < 4; t++) { const w = o.gap * (r / r0) + r; P = E.X.map((x, i) => [x + E.NX[i] * w * E.M[i], E.Z[i] + E.NZ[i] * w * E.M[i]]); C = [0]; for (let i = 0; i < NA; i++) { const a = P[i], b = P[(i + 1) % NA]; C.push(C[i] + Math.hypot(b[0] - a[0], b[1] - a[1])); } r = Math.min(r0 * 1.2, C[NA] / L.length * .46); }
  m.w = r / r0; L.forEach((h, j) => { const d = j / L.length * C[NA]; let i = 0; while (i < NA - 1 && C[i + 1] < d) i++; const f = (d - C[i]) / (C[i + 1] - C[i] || 1), a = P[i], b = P[(i + 1) % NA], n = (i + 1) % NA, nx = lerp(E.NX[i], E.NX[n], f), nz = lerp(E.NZ[i], E.NZ[n], f), v = V3(lerp(a[0], b[0], f), o.y * m.w, lerp(a[1], b[1], f)).applyQuaternion(m.q).add(V3(...m.p)); Object.assign(h, base({ ...h, r }), { p: v.toArray(), q: m.q.clone().multiply(Q(nx * (o.tilt || 0), 1, nz * (o.tilt || 0))), moved: 1 }); });
}
// ---------- claws ----------
const turn = L => L.map(d => d * PI / 180), even = n => [...Array(n)].map((_, i) => (i + .5) / n * TAU), BOX = new Set(['step', 'asscher', 'radiant', 'cushion', 'table', 'princess', 'baguette', 'scissor', 'flanders', 'ceylon', 'sugarloaf']);
function clawsOf(cut, n, F) { // corners first: a claw belongs where a stone would chip
  if (BOX.has(cut)) { const c = Math.atan2(F.at(PI / 2), F.at(0)), L = [c, PI - c, PI + c, TAU - c]; return (n < 6 ? L : n < 8 ? [...L, PI / 2, PI * 1.5] : [...L, 0, PI / 2, PI, PI * 1.5]).sort((a, b) => a - b); }
  if (cut === 'oval') return even(n).map(t => { const a = Math.atan2(Math.sin(t) * .74, Math.cos(t)); return a < 0 ? a + TAU : a; }).sort((a, b) => a - b);
  if (cut === 'marquise') return turn(n < 5 ? [0, 90, 180, 270] : n < 8 ? [0, 48, 132, 180, 228, 312] : [0, 35, 90, 145, 180, 215, 270, 325]); if (cut === 'pear' || cut === 'briolette') return turn(n < 5 ? [0, 105, 180, 255] : n < 6 ? [0, 78, 145, 215, 282] : [0, 62, 118, 180, 242, 298]);
  if (cut === 'trillion') return turn(n < 6 ? [0, 120, 240] : [0, 60, 120, 180, 240, 300]); if (cut === 'hexagon') return turn(n < 5 ? [30, 150, 210, 330] : [30, 90, 150, 210, 270, 330]); if (cut === 'penta') return turn([36, 108, 180, 252, 324]); if (cut === 'kite') return turn([0, 100.3, 180, 259.7]);
  if (cut === 'lozenge') return turn(n < 6 ? [0, 90, 180, 270] : [0, 48, 132, 180, 228, 312]); if (cut === 'trine') return turn(n < 6 ? [0, 120, 240] : [0, 60, 120, 180, 240, 300]); if (cut === 'bullet') return turn(n < 5 ? [0, 153, 207] : [0, 48, 153, 207, 312]); if (cut === 'trapeze') return turn(n < 6 ? [49, 114.7, 245.3, 311] : [0, 49, 114.7, 180, 245.3, 311]);
  if (cut === 'shield') return turn(n < 5 ? [0, 136.7, 223.3] : [0, 81, 136.7, 223.3, 279]); if (cut === 'fan') return turn(n < 5 ? [46, 180, 314] : [0, 46, 180, 314]); if (cut === 'barrel') return turn(n < 6 ? [22, 158, 202, 338] : [22, 90, 158, 202, 270, 338]);
  if (cut === 'halfmoon') return turn(n < 6 ? [38, 108.8, 251.2, 322] : [0, 55, 108.8, 180, 251.2, 305]); return even(n);
}
// One claw, in the space of its slot. a: where round the stone, c: 0 standing open, 1 pushed down over the edge
export function clawGeo(h, a, c = 1) {
  const F = h.F, k = h.k, o = b => { const r = F.at(b) * k; return [Math.cos(b) * r, Math.sin(b) * r]; }, [x, z] = o(a), p = o(a - .09), q = o(a + .09); let nx = q[1] - p[1], nz = p[0] - q[0]; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; const t = thick(h), top = (u, v) => F.top(u / k, v / k) * k, ye = top(x * .985, z * .985), L = Math.min(.27 * k, Math.hypot(x, z) * .5), w = foot(h), ys = F.bot(x / k * .93, z / k * .93) * k - .13 * k;
  const at = (s, d, y) => V3(x * s + nx * d, y, z * s + nz * d), tip = at(1, -L, 0); tip.y = top(tip.x, tip.z) + t * .7; const E = at(1, t * 1.25, ye + L * 1.3).lerp(tip, c).add(V3(nx, .8, nz).multiplyScalar(Math.sin(c * PI) * .1 * k)), pts = [at(w, t * .1, -h.b * .97), at(lerp(w, 1, .6), t * .25, lerp(-h.b, ys, .6)), at(1, t * .78, Math.min(-.02 * k, ye * .5)), at(1, t, ye + L * .5).lerp(at(1, t * .5, ye + t * .72), c), E];
  const g = merge([vine(pts, u => t * (1 - .16 * u), 18, 8), ball(E.x, E.y, E.z, t * .98, 10)]); g.userData.tip = at(1, t, ye + t).toArray(); return g;
}

// ---------- putting it together ----------
export function regrip(geo, holds, S0, S1, only) { // write the holders for these stones over the ones that the design was drawn with. The number of points never changes.
  for (const t of holds) { const h = S1[S0.indexOf(t.s)]; if (!h || !(h.rode || h.moved) || (only && h !== only)) continue; const g = make(t.kind, h, t.o); geo.attributes.position.array.set(g.attributes.position.array, t.at * 3); geo.attributes.normal.array.set(g.attributes.normal.array, t.at * 3); g.dispose(); } geo.attributes.position.needsUpdate = geo.attributes.normal.needsUpdate = true; return geo;
}
export const holders = (holds, S0, S1) => holds.length ? merge(holds.map(t => make(t.kind, S1[S0.indexOf(t.s)], t.o))) : null;
export const clawsFor = S1 => { const L = S1.flatMap(h => (h.claws || []).map(a => { const g = clawGeo(h, a); return g.applyMatrix4(new THREE.Matrix4().compose(V3(...h.p), h.q, V3(1, 1, 1))); })); return L.length ? merge(L) : null; };
export function without(geo, holds) { // the piece without its holders
  if (!holds.length) return geo; const skip = new Uint8Array(geo.attributes.position.count); for (const h of holds) skip.fill(1, h.at, h.at + h.n); const I = geo.index.array, L = []; for (let i = 0; i < I.length; i += 3) if (!skip[I[i]]) L.push(I[i], I[i + 1], I[i + 2]); geo.setIndex(new THREE.BufferAttribute(new Uint32Array(L), 1)); return geo;
}
// How large a stone is on the cutting wheel, next to one of about two carats
export const wheelSize = (ct, cut) => clamp(Math.cbrt(ct * plan('brilliant').vol / plan(cut).vol / 2.2), .56, 1.55);
