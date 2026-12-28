// The High Walks: cedars so big that people built decks round their trunks, with ladders up to them and rope bridges from one to the next.
// Up there you take boughs as thick as other trees: tie the rope at the balance point, saw, and let the bough down without breaking it.
// site() is the map (see wilds.js), Live is everything that moves.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, input } from './core.js';
import { MATS } from './world.js';
import { light } from './tex.js';
import { rod, W2, rope, inside, lantern } from './room.js';
import { barkOf } from './trees.js';
import { treeShape } from './country.js';
import { woodMat } from './woodtex.js';
import { WOOD } from './timber.js';
import { sfx, loop } from './audio.js';
import { toast } from './ui.js';

export const HI = 9.6, DK = 3.45, CUT = .6, UP = 1.12, EL = .10; // how high the decks are, how far they reach from the middle of the trunk; how far from the trunk a bough is cut, how high above the deck, how much it rises
const ang = a => Math.atan2(Math.sin(a), Math.cos(a)), OLD = [.80, .72, .63], ROPE = [.74, .60, .40], BAL0 = 2.15;
const seg = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, k = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)); return Math.hypot(a.x + dx * k - x, a.z + dz * k - z); };
const side = (p, q, s) => Math.sign((q.x - p.x) * (s.z - p.z) - (q.z - p.z) * (s.x - p.x)), cross = (a, b, c, d) => side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);

// ---------- the map ----------
export function site(reg, seed, trait) {
  const r = RNG(seed * 47 + 29), G = [], L = [], n = trait === 'old' ? 7 : 6; let miss = 0;
  // the first one stands not far from the gate, and each of the others can be reached from the last one
  for (let t = 0; t < 900 && G.length < n; t++) {
    const p = G[G.length - 1]; let x, z; if (!p) { x = (r() < .5 ? -1 : 1) * (9 + r() * 9); z = 44 + r() * 8; } else { const a = PI + (r() - .5) * (miss > 60 ? TAU : 3.4), l = 13.8 + r() * 3.6; x = p.x + Math.sin(a) * l; z = p.z + Math.cos(a) * l; }
    const q = { x, z }; miss++; if (Math.hypot(x, z) > 60 || p && z > 52 || G.some(g => Math.hypot(g.x - x, g.z - z) < 13.4) || L.some(l => seg(x, z, G[l.a], G[l.b]) < 7) || p && G.some(g => g !== p && seg(g.x, g.z, p, q) < 6) || p && L.some(l => l.b !== p.i && cross(G[l.a], G[l.b], p, q))) continue;
    miss = 0; q.i = G.length; q.use = []; q.t0 = r() * TAU; if (p) L.push({ a: p.i, b: q.i }); G.push(q);
  }
  { let b = null; for (const p of G) for (const q of G) if (q.i > p.i + 1) { const l = Math.hypot(p.x - q.x, p.z - q.z); if (l < 21 && (!b || l < b.l) && !G.some(g => g !== p && g !== q && seg(g.x, g.z, p, q) < 6) && !L.some(k => k.a !== p.i && k.b !== p.i && k.a !== q.i && k.b !== q.i && cross(G[k.a], G[k.b], p, q))) b = { l, p, q }; } if (b) L.push({ a: b.p.i, b: b.q.i }); } // a way round
  for (const l of L) { const A = G[l.a], B = G[l.b]; l.an = Math.atan2(B.x - A.x, B.z - A.z); l.len = Math.hypot(B.x - A.x, B.z - A.z) - 2 * (DK - .1); A.use.push({ a: l.an, w: .19 }); B.use.push({ a: l.an + PI, w: .19 }); }
  // the best free side of a trunk for something that is w wide (to each side)
  const free = (g, w) => { let b = 0, bd = -9; for (let i = 0; i < 48; i++) { const a = g.t0 + i / 48 * TAU, d = Math.min(9, ...g.use.map(u => Math.abs(ang(u.a - a)) - u.w - w)); if (d > bd + 1e-6) { bd = d; b = a; } } return [b, bd]; };
  const last = G[G.length - 1], mid = G[Math.floor(G.length / 2)], B = [];
  { const [a] = free(last, .5); last.lo = a; last.use.push({ a, w: .52, open: 1 }); }
  for (const g of G) { const ladder = g === G[0] || g === mid || g === last, [a] = free(g, .16); if (ladder) g.la = a; else g.ra = a; g.use.push({ a, w: .15, open: 1 }); }
  const add = (g, a) => { B.push({ g, a: ang(a), i: B.length, id: 9200 + g.i * 2 + (B.some(b => b.g === g) ? 1 : 0), bal: BAL0 + r() * .7, v: r() < .5 ? 0 : 1 }); g.use.push({ a, w: .24, bough: 1 }); };
  for (const g of G) { const [a, d] = free(g, .24); if (d > .02) add(g, a); }
  { const g = G[Math.floor(r() * G.length)], b = B.find(q => q.g === g); if (b) for (const s of [1, -1]) { const a = b.a + s * .78, d = Math.min(...g.use.filter(u => !u.bough).map(u => Math.abs(ang(u.a - a)) - u.w - .24)); if (d > .02) { add(g, a); break; } } } // a second one next to the first
  const nearG = (x, z) => Math.min(...G.map(g => Math.hypot(g.x - x, g.z - z))), nearL = (x, z) => Math.min(...L.map(l => seg(x, z, G[l.a], G[l.b])));
  const X = {
    G, L, B, seed, raw: null, H: 30, R0: 1.75,
    // how thick a trunk is at the height y
    RT: (g, y) => X.R0 * (1 - .84 * Math.pow(clamp((y - g.gy) / X.H), .85)),
    // The decks lie nearly level, and never less than nine metres above the ground
    decks() { if (X.done) return; X.done = 1; for (const g of G) { g.gy = X.raw(g.x, g.z); g.y = g.gy + HI; } for (let k = 0; k < 30; k++) for (const l of L) { const a = G[l.a], b = G[l.b], d = a.y - b.y; if (Math.abs(d) > 1.0) { const m = (Math.abs(d) - 1.0) / 2 * Math.sign(d); a.y -= m; b.y += m; } } const up = Math.max(0, ...G.map(g => { let t = -99; for (let i = 0; i < 12; i++) t = Math.max(t, X.raw(g.x + Math.sin(i / 12 * TAU) * 4.6, g.z + Math.cos(i / 12 * TAU) * 4.6)); return t + 8.8 - g.y; })); for (const g of G) g.y += up; },
    nodes(N) { for (const g of G) if (g.la !== undefined) N.push({ x: g.x + Math.sin(g.la) * 6.6, z: g.z + Math.cos(g.la) * 6.6, r: 3.6, own: 1, g }); },
    ok: (x, z) => nearG(x, z) > 10.5,
    path(x, z) { for (let k = 0; k < 3; k++) for (const g of G) { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz) || 1; if (d < 3.4) { x = g.x + dx / d * 3.4; z = g.z + dz / d * 3.4; } } return [x, z]; },
    clear: (x, z) => nearG(x, z) > 7.2 && nearL(x, z) > 3.7, roomy: t => nearG(t.x, t.z) > 11 && nearL(t.x, t.z) > 8, wish: t => nearL(t.x, t.z) < 6 ? 1.8 : 1,
    trees() { return G.map(g => ({ id: 9300 + g.i, k: 'hicedar', x: g.x, z: g.z, s: 1, a: 0, no: 1 })); },
    // a tree that falls through a bridge or a deck: there is no room for it
    over(T, dx, dz, Q) { const q = { x: T.x + dx * Math.min(Q, 11), z: T.z + dz * Math.min(Q, 11) }, p = { x: T.x, z: T.z }; for (const l of L) if (cross(G[l.a], G[l.b], p, q)) return { k: 'wall', s: 3 }; for (const g of G) if (seg(g.x, g.z, p, { x: T.x + dx * Q, z: T.z + dz * Q }) < DK * .72) return { k: 'wall', s: 3 }; return null; },
    out(T) { let b = 0, bd = -1; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; if (X.over(T, Math.sin(a), Math.cos(a), T.h * .92)) continue; const d = nearG(T.x + Math.sin(a) * 9, T.z + Math.cos(a) * 9); if (d > bd) { bd = d; b = a; } } return b; },
    // how high a bridge hangs at t (0 to 1)
    sag: (l, t) => lerp(G[l.a].y, G[l.b].y, t) - l.len * .042 * 4 * t * (1 - t),
    lamps() { X.decks(); return X.lps = [last, G[0], mid].map((g, i) => { if (!i) return [g.x + Math.sin(g.lo) * 5.2, g.y + 1.95, g.z + Math.cos(g.lo) * 5.2, 15]; const a = g.use[0].a + .24; return [g.x + Math.sin(a) * 3.3, g.y + 1.32, g.z + Math.cos(a) * 3.3, 11]; }); },
    build(b, me) { build(b, me, X); },
  };
  return X;
}

// ---------- what stands there ----------
function build(b, me, X) {
  X.decks(); const { G, L, B } = X, lo = light(), r = RNG(X.seed * 3 + 5), V = (g, a, q, y) => [g.x + Math.sin(a) * q, y, g.z + Math.cos(a) * q], tone = (k = 1) => { const q = k * (.80 + r() * .36); return OLD.map((c, i) => c * q * (i === 2 ? .94 + r() * .1 : 1)); }, H = (x, z) => me.def.H(x, z);
  const cord = (pts, R = .016) => rod(b, 'soft', pts, R, { c: ROPE, k: lo ? 4 : 5, n: Math.max(4, pts.length * 2) }), dip = (p, q, d, n = 3) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t) - d * 4 * t * (1 - t), lerp(p[2], q[2], t)]); } return out; };
  const knob = (p, R, c) => b.geo('oak', new THREE.SphereGeometry(R * 1.02, lo ? 6 : 9, 4, 0, TAU, 0, PI / 2), p[0], p[1] - .003, p[2], { s: [1, .5, 1], c }); // the end of a pole isn't hollow
  for (const g of G) {
    const y = g.y, R = X.RT(g, y) - .05, w = (DK - R) / 5;
    // eight sides, five boards deep, on beams that are braced against the trunk
    for (let k = 0; k < 8; k++) {
      const A = g.t0 + k * PI / 4, C = A + PI / 8; for (let j = 0; j < 5; j++) { const q = R + (j + .5) * w; W2(b, 'oak', 2 * (q + w * .2) * Math.tan(PI / 8) + .03, .05, w - .012, ...V(g, A, q, y - .025 - (k % 2) * .005), { ry: A, c: tone(), r: .008 }); }
      W2(b, 'oak', .15, .20, DK - R + .42, ...V(g, C, (DK + R) / 2 + .02, y - .155), { ry: C, c: tone(.8) }); rod(b, 'oak', [V(g, C, X.RT(g, y - 2.5) - .04, y - 2.5), V(g, C, DK - .35, y - .24)], .072, { c: tone(.78), k: lo ? 6 : 8, n: 1 });
    }
    for (const d of [.42, 2.45]) for (let i = 0; i < 3; i++) b.geo('soft', new THREE.TorusGeometry(X.RT(g, y - d) + .02, .032, lo ? 4 : 6, lo ? 18 : 30), g.x, y - d - .06 * i, g.z, { rx: PI / 2, c: ROPE.map(c => c * .8) });
    // the rail: posts and two ropes, with a gap wherever something leads off
    const U = g.use.filter(u => !u.bough).map(u => ({ a: ((u.a % TAU) + TAU) % TAU, w: u.w })).sort((p, q) => p.a - q.a), post = a => { const c = tone(.9); rod(b, 'oak', [V(g, a, DK - .07, y - .26), V(g, a, DK - .07, y + 1.06)], .036, { c, k: 6, n: 1 }); knob(V(g, a, DK - .07, y + 1.06), .036, c); };
    U.forEach((u, i) => { const v = U[(i + 1) % U.length], a0 = u.a + u.w; let a1 = v.a - v.w; while (a1 < a0 - .001) a1 += TAU; if (a1 - a0 > TAU - .02) a1 -= TAU; const m = Math.max(1, Math.round((a1 - a0) / .34)); if (a1 - a0 < .05) { post((a0 + a1) / 2); return; } for (let j = 0; j <= m; j++) { const a = lerp(a0, a1, j / m); post(a); if (j < m) for (const h of [.52, .98]) cord(dip(V(g, a, DK - .07, y + h), V(g, lerp(a0, a1, (j + 1) / m), DK - .07, y + h), .035)); } });
    if (g.la !== undefined) ladder(g, g.la); else line(g, g.ra);
  }
  // ---- ladders, and the ropes to slide down on
  function ladder(g, a) { const f = V(g, a, 4.55, 0), y0 = H(f[0], f[2]), t = V(g, a, DK - .02, g.y + 1.05), c = Math.cos(a), s = Math.sin(a), n = Math.floor((g.y - y0) / .32); for (const k of [-.25, .25]) { const q = tone(.95); rod(b, 'oak', [[f[0] + c * k, y0 - .1, f[2] - s * k], [t[0] + c * k, t[1], t[2] - s * k]], .042, { c: q, k: lo ? 6 : 8, n: 2 }); knob([t[0] + c * k, t[1], t[2] - s * k], .042, q); } for (let i = 1; i <= n; i++) { const q = i * .32 / (g.y + 1.05 - y0), x = lerp(f[0], t[0], q), z = lerp(f[2], t[2], q); rod(b, 'oak', [[x + c * .25, y0 + i * .32, z - s * .25], [x - c * .25, y0 + i * .32, z + s * .25]], .021, { c: tone(1.1), k: 5, n: 1 }); } b.solid(f[0], f[2], .62, .2, { ry: a, y0: y0 - 1, y1: y0 + 2.4 }); g.foot = V3(...V(g, a, 5.3, 0)); g.foot.y = H(g.foot.x, g.foot.z); g.top = V3(...V(g, a, 2.55, g.y)); g.rung = [V3(f[0], y0, f[2]), V3(...V(g, a, DK + .1, g.y))]; }
  function line(g, a) { const y = g.y, p = V(g, a + .15, DK - .1, y); { const q = tone(.9); rod(b, 'oak', [[p[0], y - .3, p[2]], [p[0], y + 2.6, p[2]]], .062, { c: q, k: 8, n: 1 }); knob([p[0], y + 2.6, p[2]], .062, q); } const e = V(g, a, 4.15, y + 2.5); rod(b, 'oak', [[p[0], y + 2.5, p[2]], e], .052, { c: tone(.9), k: 7, n: 1 }); rod(b, 'oak', [[p[0], y + 1.8, p[2]], [lerp(p[0], e[0], .55), y + 2.47, lerp(p[2], e[2], .55)]], .034, { c: tone(.8), k: 6, n: 1 }); const gy = H(e[0], e[2]); cord([[e[0], y + 2.55, e[2]], [e[0] + .03, y - 2, e[2]], [e[0] - .03, lerp(gy, y, .4), e[2] + .03], [e[0], gy + .1, e[2]]], .021); b.geo('soft', new THREE.TorusGeometry(.066, .02, 6, 14), e[0], y + 2.5, e[2], { ry: a, c: ROPE }); rope(b, e[0] + .1, gy, e[2] + .1, .22, 4); g.hang = V3(e[0], y, e[2]); g.low = V3(...V(g, a, 4.9, 0)); g.low.y = H(g.low.x, g.low.z); }
  // ---- the bridges
  for (const l of L) {
    const A = G[l.a], C = l.an, c = Math.cos(C), s = Math.sin(C), Q = (t, v, h) => { const q = DK - .1 + l.len * t; return [A.x + s * q + c * v, X.sag(l, t) + h, A.z + c * q - s * v]; }, n = Math.round(l.len / .27), hand = t => 1.0 - .30 * 4 * t * (1 - t) * .5;
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (i > 1 && i < n - 2 && r() < .035) continue; const sl = (X.sag(l, t + .02) - X.sag(l, t - .02)) / (.04 * l.len); inside(b, ...Q(t, (r() - .5) * .05, -.022), C + (r() - .5) * .07, () => W2(b, 'oak', 1.12 + r() * .12, .036, .215, 0, 0, 0, { rx: -Math.atan(sl), c: tone(1.02), r: .006 })); }
    const pts = (v, h, m = lo ? 8 : 12) => Array.from({ length: m + 1 }, (_, i) => Q(i / m, v, typeof h === 'function' ? h(i / m) : h)); for (const v of [-.47, .47]) cord(pts(v, -.062), .021); for (const v of [-.60, .60]) { cord(pts(v, hand), .019); const m = Math.round(l.len / (lo ? 1.5 : .85)); for (let i = 1; i < m; i++) { const t = i / m, p = Q(t, v, hand(t)), q = Q(t + (i % 2 ? .4 : -.4) / m * .5, v * .80, -.05); rod(b, 'soft', [p, q], .009, { c: ROPE, k: 4, n: 1 }); } }
  }
  // ---- where the boughs are: a beam above, with a wheel for the rope at its end
  for (const q of B) { const g = q.g, y = g.y + 4.3, a = q.a, R = X.RT(g, y) - .06; q.pr = X.RT(g, g.y + UP) + CUT + q.bal; const e = q.pr + .28; W2(b, 'oak', .17, .19, e - R, ...V(g, a, (e + R) / 2, y), { ry: a, c: tone(.85) }); rod(b, 'oak', [V(g, a, X.RT(g, y - 1.5) - .05, y - 1.5), V(g, a, lerp(R, e, .56), y - .08)], .06, { c: tone(.8), k: 7, n: 1 }); q.pul = V3(...V(g, a, q.pr, y - .22)); b.geo('oak', new THREE.CylinderGeometry(.13, .13, .055, lo ? 12 : 20), q.pul.x, q.pul.y, q.pul.z, { rz: PI / 2, ry: a, c: tone(.7) }); b.geo('iron', new THREE.TorusGeometry(.15, .013, 6, 20), q.pul.x, q.pul.y + .02, q.pul.z, { ry: a + PI / 2 }); const k = a + .30, z = X.RT(g, g.y + 1.2); q.cleat = V3(...V(g, k, z + .06, g.y + 1.2)); cord([[q.pul.x, q.pul.y + .13, q.pul.z], V(g, a + .06, X.RT(g, y - .1) + .1, y - .12), V(g, k, X.RT(g, y - 1) + .07, y - 1.0), [q.cleat.x, q.cleat.y, q.cleat.z]], .017); rod(b, 'iron', [V(g, k - .06, z + .05, g.y + 1.2), V(g, k + .06, z + .05, g.y + 1.2)], .018, { k: 6, n: 1 }); inside(b, ...V(g, k, z + .10, g.y + 1.02), k, () => { for (let i = 0; i < 3; i++) b.geo('soft', new THREE.TorusGeometry(.15 - i * .008, .016, 6, 20), 0, -.05, .02 * i, { s: [.75, 1.3, 1], c: ROPE }); }); }
  // ---- the lanterns on the decks
  X.lps.forEach(([x, y, z], i) => { if (i) lantern(b, x, y, z, y + .16); }); for (const i of [1, 2]) { const [x, y, z] = X.lps[i], g = i === 1 ? G[0] : G[Math.floor(G.length / 2)]; rod(b, 'oak', [[x, g.y - .2, z], [x, y + .44, z]], .034, { c: tone(.8), k: 6, n: 1 }); }
  loft(b, X, G[G.length - 1], tone, r, lo);
}
// The loft of the cone pickers: a floor of its own at the side of the last deck, with a roof over it
function loft(b, X, g, tone, r, lo) {
  inside(b, g.x, g.y, g.z, g.lo, () => {
    const y = 0; for (let i = 0; i < 9; i++) W2(b, 'oak', 3.72, .05, .408, 0, y - .032, 3.52 + i * .42, { c: tone(), r: .008 }); for (const s of [-1, 1]) { W2(b, 'oak', .17, .22, 6.0, s * 1.5, y - .17, 4.1, { c: tone(.8) }); rod(b, 'oak', [[s * .75, y - 3.3, .92], [s * 1.5, y - .28, 5.5]], .085, { c: tone(.78), k: 8, n: 1 }); for (const [z, h] of [[3.95, 2.3], [6.95, 2.3]]) W2(b, 'oak', .13, h, .13, s * 1.72, y + h / 2, z, { c: tone(.85) }); }
    // the roof, with shingles in rows
    const sl = .44, rows = 6, hw = 2.32, top = 3.28; for (const s of [-1, 1]) for (let i = 0; i < rows; i++) { const t = (i + .5) / rows, x = s * hw * (1 - t), n = lo ? 6 : 11; for (let j = 0; j < n; j++) W2(b, 'oak', hw / rows / Math.cos(sl) + .10, .026, 3.7 / n - .012, x, top - hw * Math.tan(sl) * (1 - t) + .012 * i + (j % 2) * .006, 5.42 + (j - (n - 1) / 2) * 3.7 / n, { rz: -s * sl, c: tone(.72), r: .004 }); } W2(b, 'oak', .20, .09, 3.8, 0, top + .06, 5.42, { c: tone(.7) }); for (const z of [3.95, 6.95]) { W2(b, 'oak', 3.6, .13, .12, 0, y + 2.28, z, { c: tone(.8) }); W2(b, 'oak', .10, .92, .10, 0, y + 2.76, z, { c: tone(.8) }); }
    // the back wall with a window that looks out over the forest, and low walls at the sides
    const plank = (x, y0, y1) => W2(b, 'oak', .268, y1 - y0, .04, x, (y0 + y1) / 2, 6.97, { c: tone(.95), r: .006 }); for (let i = 0; i < 13; i++) { const x = -1.68 + i * .28; if (Math.abs(x) < .72) { plank(x, 0, .98); plank(x, 1.94, 2.24); } else plank(x, 0, 2.24); } W2(b, 'oak', 1.66, .05, .20, 0, y + .99, 6.93, { c: tone(1.05) }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) W2(b, 'oak', .035, .245, 3.0, s * 1.73, y + .13 + i * .26, 5.45, { c: tone(.95), r: .006 });
    // shelves with baskets full of cones
    const basket = (x, h, z, q = .17) => { b.geo('soft', new THREE.CylinderGeometry(q, q * .78, .17, lo ? 10 : 16, 1, true), x, h + .085, z, { c: [.30, .19, .085], ds: 1, uvs: [3, 1] }); b.geo('soft', new THREE.TorusGeometry(q, .013, 5, lo ? 12 : 20), x, h + .17, z, { rx: PI / 2, c: [.38, .25, .12] }); b.geo('soft', new THREE.CylinderGeometry(q * .78, q * .78, .01, 12), x, h + .008, z, { c: [.40, .28, .15] }); const c = r() < .5 ? [.40, .24, .12] : [.52, .33, .17]; for (let i = 0; i < (lo ? 6 : 13); i++) { const a = r() * TAU, d = Math.sqrt(r()) * q * .72; b.geo('soft', new THREE.SphereGeometry(.036, 7, 5), x + Math.sin(a) * d, h + .11 + r() * .07, z + Math.cos(a) * d, { s: [.8, 1.5, .8], rx: r() * 3, rz: r() * 3, c: c.map(k => k * (.7 + r() * .6)) }); } };
    for (const h of [.55, 1.05]) W2(b, 'oak', .42, .035, 2.1, -1.48, y + h, 5.55, { c: tone(1.05) }); for (const z of [4.56, 6.5]) W2(b, 'oak', .40, 1.1, .045, -1.48, y + .55, z, { c: tone(.95) }); [[.57, 4.86], [.57, 5.35], [.57, 5.86], [1.07, 5.0], [1.07, 5.95]].forEach(([h, z]) => basket(-1.48, y + h, z)); basket(-1.42, 0, 5.1, .22); basket(-1.42, 0, 5.75, .22); b.solid(-1.48, 5.55, .46, 2.1, { y0: 0, y1: 1.2 });
    // a table with the book, and a stool
    W2(b, 'oak', .62, .04, 1.05, 1.32, y + .76, 5.9, { c: tone(1.1), r: .012 }); for (const x of [1.08, 1.56]) for (const z of [5.46, 6.34]) W2(b, 'oak', .05, .74, .05, x, y + .37, z, { c: tone(.9) }); b.solid(1.32, 5.9, .66, 1.1, { y0: 0, y1: 1 }); W2(b, 'oak', .24, .018, .34, 1.28, y + .79, 5.86, { ry: .3, c: [.36, .16, .10], r: .004 }); for (const s of [-1, 1]) W2(b, 'soft', .108, .022, .31, 1.28 + s * .056 * Math.cos(.3), y + .81, 5.86 - s * .056 * Math.sin(.3), { ry: .3, rz: -s * .10, c: [.93, .88, .74], r: .003 }); basket(1.40, y + .78, 6.24, .10); b.geo('oak', new THREE.CylinderGeometry(.17, .15, .045, 16), .78, y + .46, 5.95, { c: tone(1) }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; rod(b, 'oak', [[.78 + Math.sin(a) * .09, y + .45, 5.95 + Math.cos(a) * .09], [.78 + Math.sin(a) * .16, y, 5.95 + Math.cos(a) * .16]], .018, { c: tone(.9), k: 6, n: 1 }); }
    // the spyglass in the window, on a fork
    rod(b, 'iron', [[0, y + 1.0, 6.9], [0, y + 1.24, 6.9]], .014, { k: 6, n: 1 }); for (const [z0, z1, q] of [[6.42, 6.80, .026], [6.78, 7.08, .032], [7.05, 7.30, .038]]) rod(b, 'copper', [[0, y + 1.29 - (z0 - 6.42) * .06, z0], [0, y + 1.29 - (z1 - 6.42) * .06, z1]], q, { k: lo ? 8 : 14, n: 1, c: [1.1, .86, .46] });
    // bunches of twigs under the roof
    for (let i = 0; i < 5; i++) { const x = -1.2 + i * .52; if (Math.abs(x) < .2) continue; rod(b, 'soft', [[x, y + 2.24, 3.98], [x, y + 2.02, 3.98]], .006, { c: ROPE, k: 4, n: 1 }); for (let j = 0; j < 6; j++) rod(b, 'soft', [[x, y + 2.05, 3.98], [x + (r() - .5) * .14, y + 1.72 - r() * .08, 3.98 + (r() - .5) * .14]], .008, { c: [.30, .36, .16].map(k => k * (.7 + r() * .6)), k: 4, n: 1 }); }
    lantern(b, 0, y + 1.95, 5.2, top - .12);
  });
}

// ---------- everything that moves ----------
const span = (m, A, B) => { const d = V3().subVectors(B, A), l = d.length() || .001; m.position.copy(A).addScaledVector(d, .5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.multiplyScalar(1 / l)); };
const ringGeo = (R, y0, y1, c, sd) => { const n = 26, P = [], C = [], I = [], U = []; for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, y = (j ? y1 : y0) + (j ? 1 : -1) * .012 * noise3(Math.sin(a) * 3, sd + j * 5, Math.cos(a) * 3), k = .82 + .25 * noise3(a * 4, sd, j); P.push(Math.sin(a) * R, y, Math.cos(a) * R); C.push(c[0] * k, c[1] * k, c[2] * k); U.push(i / n, j); if (!j && i < n) I.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
const limbR = y => .29 * (1 - .84 * Math.pow(clamp(y / 6.2), .85)); // how thick a bough is, y metres from the cut
export const PAGES = [
  ['\u201cThere are four of us now: Grete, old Hanno, the boy Veit and me. Veit and I climb, and the others sort.\u201d', '\u201cA good cone is closed and feels heavy in your hand. If it rattles, somebody has been there before you, usually a squirrel.\u201d'],
  ['\u201cIsolde Marrin came up the ladder herself today, in her good shoes. She wanted to see how we tell one tree from another.\u201d', '\u201cShe stayed until it was dark, and ate bread and onions with us. Hanno has decided that he would jump off the deck for her, if she asked.\u201d'],
  ['\u201cShe doesn\u2019t want as many seeds as possible. She wants some of every kind, and only from trees that were already here when our grandparents\u2019 grandparents were children.\u201d', '\u201cShe has a list, and she\u2019s very strict about it. When I ask her what the rows are for, she talks about something else.\u201d'],
  ['\u201cVeit has found a beautiful tree down in the valley. It\u2019s as straight as a candle, and there isn\u2019t one dead bough on it.\u201d', '\u201cHe went up, and he came down again much faster. He says there isn\u2019t a single nest in it. And he says that the bark was warm.\u201d'],
  ['\u201cWe brought her a sack of cones from Veit\u2019s tree. She cut one open with her knife, and there was nothing in it. She cut open another one, and another one. All of them were empty.\u201d', '\u201cShe burned the whole sack behind the lodge. She stood there until there was nothing left of it, and she didn\u2019t say a word.\u201d'],
  ['\u201cWe have a new rule. Before you climb a tree you don\u2019t know, you knock on it. If it sounds like wood, you may go up.\u201d', '\u201cIf it doesn\u2019t sound like anything at all, you go home. And you don\u2019t turn round on the way, she said. I asked her why, and she only looked at me.\u201d'],
  ['\u201cHanno has counted. We have enough for two hundred rows, and she has paid us twice what we agreed on.\u201d', '\u201cI asked her once more what it\u2019s all for. For ships, she said. She said it so quickly that I knew that it wasn\u2019t true.\u201d'],
];
export class Live {
  constructor(F, X) {
    this.F = F; this.X = X; this.t = 0; this.logs = []; this.W = []; this.ride = null; this.job = null; this.up = false; const o = F.o;
    for (const g of X.G) { if (g.la !== undefined) { const p = g.rung[0], q = g.rung[1]; F.spot('x:up', p.x, p.y + 1.35, p.z, 2.7, () => this.busy || this.up ? '' : 'Climb the ladder', g.i); F.spot('x:down', q.x, q.y + .55, q.z, 2.3, () => this.busy || !this.up ? '' : 'Climb down the ladder', g.i); } else F.spot('x:slide', g.hang.x, g.y + 1.2, g.hang.z, 2.6, () => this.busy || !this.up ? '' : 'Slide down the rope', g.i); }
    { const g = X.G[X.G.length - 1], P = (x, y, z) => V3(g.x + Math.cos(g.lo) * x + Math.sin(g.lo) * z, g.y + y, g.z - Math.sin(g.lo) * x + Math.cos(g.lo) * z), a = P(1.28, .82, 5.86), b = P(-1.45, .75, 5.4), c = P(0, 1.27, 6.7); this.loft = g; F.spot('x:book', a.x, a.y, a.z, 2.1, () => this.up && !this.busy ? 'Read the cone pickers\u2019 book' : '', 0); F.spot('x:cones', b.x, b.y, b.z, 2.1, () => this.up && !this.busy && !this.picked ? 'Look through the cones' : '', 0); F.spot('x:view', c.x, c.y, c.z, 2.2, () => this.up && !this.busy && !F.viewed ? 'Look through the spyglass' : '', 0); }
    const gone = o.gone || {}; for (const q of X.B) this.bough(q, gone[q.id] && gone[q.id].s < .85);
  }
  get busy() { return !!this.ride || !!this.job; }
  get act() { return this.job?.k === 'lower' ? 'Rope' : ''; } // what the big button on a phone says
  // ---------- one bough ----------
  bough(q, old) {
    const F = this.F, X = this.X, g = q.g, R = X.RT(g, g.y + UP), s = Math.sin(q.a), c = Math.cos(q.a), dir = V3(s * Math.cos(EL), Math.sin(EL), c * Math.cos(EL)), at = V3(g.x + s * R, g.y + UP, g.z + c * R).addScaledVector(dir, CUT), Q = V3(0, 1, 0), quat = new THREE.Quaternion().setFromUnitVectors(Q, dir), bark = barkOf('hicedar'), end = woodMat('cedar', { K: 12, fin: 0 }), lo = light(), mk = (geo, mat, par) => { const e = new THREE.Mesh(geo, mat); e.castShadow = e.receiveShadow = true; par.add(e); return e; };
    const stub = new THREE.Group(); stub.position.copy(at); stub.quaternion.copy(quat); F.scene.add(stub); mk(new THREE.CylinderGeometry(.29, .34, CUT + .4, lo ? 12 : 18, 2, true).translate(0, -(CUT + .4) / 2, 0), bark, stub); mk(new THREE.CircleGeometry(.29, lo ? 14 : 22).rotateX(-PI / 2), end, stub);
    if (old) { F.solids.add({ x: g.x + s * (R + .3), z: g.z + c * (R + .3), hx: .26, hz: .32, a: q.a, y0: g.y + .5, y1: g.y + 1.7 }); return; } // somebody has already taken this one
    const paint = MATS.ringpaint ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), T = treeShape('hibough', q.v), M = new THREE.Group(); mk(ringGeo(.297, -.085, -.004, [.62, .06, .04], q.i), paint, stub); M.position.copy(at); M.quaternion.copy(quat); F.scene.add(M); mk(T.wood, bark, M).geometry.userData.keep = 1; const leaf = mk(T.leaf, MATS.bough, M); leaf.geometry.userData.keep = 1; mk(new THREE.CircleGeometry(.29, lo ? 14 : 22).rotateX(PI / 2), end, M); mk(ringGeo(.297, .004, .085, [.82, .80, .74], q.i + 3), paint, M); mk(ringGeo(limbR(q.bal) + .012, q.bal - .05, q.bal + .05, [.90, .88, .82], q.i + 7), paint, M);
    const cord = MATS.liverope ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(...ROPE), roughness: .95 }), line = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, 1, 6, 1), cord), loop = new THREE.Mesh(new THREE.TorusGeometry(1, .075, 7, 22).rotateX(PI / 2), cord); line.castShadow = true; F.scene.add(line); loop.visible = false; M.add(loop); span(line, q.pul, V3(q.pul.x, q.pul.y - 2.05, q.pul.z));
    const L = { B: 1, q, g, M, stub, line, loop, dir, at, quat, T: { k: 'cedar', r: .29, s: 1, h: 6, id: q.id, x: at.x, z: at.z, c0: Math.random() < .10 * (F.o.fig ? 1 + F.o.fig * 4 : 1) }, r: .29, marks: [{ p: at.clone(), r: .29, hp: 1, rq: 1, i: 0, cut: 0, e: { visible: false } }], C: {}, st: 'up', sum: 0, k: 0, done: 0, tie: 0, off: 0, n: 3, ql: .92 };
    L.box = F.solids.add({ x: g.x + s * (R + DK) / 2, z: g.z + c * (R + DK) / 2, hx: .30, hz: (DK - R) / 2, a: q.a, y0: g.y + .5, y1: g.y + 1.8 }); const p = at.clone().addScaledVector(dir, 1.35); L.spot = F.spot('x:tie', p.x, p.y, p.z, 2.7, () => !this.busy && L.st === 'up' && !L.tie ? 'Tie the rope to the bough' : '', q.i); this.logs.push(L); this.W.push(L); return L;
  }
  // The saw or the axe goes into it (felling.js hands it over)
  hew(L, m, pw, saw) {
    const F = this.F, N = F.fell, X = N.X, W = WOOD.cedar; if (saw) { X.beat(pw); N.sw = 1; } if (!L.tie && !L.warn) { L.warn = 1; sfx('dull'); toast('Nothing is holding this bough yet. Tie the rope to it first. If you cut it like this, it crashes down and most of it breaks.', 'bad', 7000); return; }
    m.hp -= (.3 + .5 * pw) * (saw ? X.sawPow(L.r) : N.o.axe.pow) / (1 + W.hard * .35) / (.55 + L.r * 1.9); L.sum += pw; L.k++; sfx(saw ? 'saw' : pw > .55 ? 'chop' : 'chop0', saw ? 1 : .8, N.beat % 2); N.chips(m.p, L.q.a + PI / 2, W, saw ? 4 : 10, saw); F.kick = saw ? .06 : .3; this.needles(L, 2);
    const k = clamp(1 - m.hp) * (L.tie ? .03 : .07); L.M.quaternion.copy(L.quat).premultiply(new THREE.Quaternion().setFromAxisAngle(V3(Math.cos(L.q.a), 0, -Math.sin(L.q.a)), k)); if (m.hp < .3 && !L.crk) { L.crk = 1; sfx('creak'); } if (m.hp > 0) return;
    m.cut = 1; L.done = 1; this.logs = this.logs.filter(q => q !== L); sfx('timber', .7); F.shake = .22; F.fell.o.onDown?.(L.T, { a0: L.q.a }); L.ql = .70 + .26 * clamp(L.sum / Math.max(1, L.k)); const g = L.g, R = this.X.RT(g, g.y + UP), a = L.q.a; L.box.off = 1; F.solids.add({ x: g.x + Math.sin(a) * (R + .3), z: g.z + Math.cos(a) * (R + .3), hx: .26, hz: .32, a, y0: g.y + .5, y1: g.y + 1.7 });
    if (L.tie) { L.st = 'hang'; const P = this.knot(L); this.job = { k: 'lower', L, t: 0, v: 0, h: 0, p0: P, h0: L.q.pul.y - P.y, tilt: 0, tv: 0, at: F.w.pos.clone(), hot: 0 }; F.w.vel.set(0, 0, 0); if (!F.o.told.lower) { F.o.told.lower = 1; toast(input.touch ? 'It hangs on the rope. Hold Rope to let it down, and let go to brake. Set it down gently.' : 'It hangs on the rope. Hold the left button or E to let it down, and let go to brake. Set it down gently.', 'good', 8000); } } else { L.st = 'fall'; L.vy = 0; L.w = 0; }
  }
  knot(L) { return V3(0, L.ts ?? L.q.bal, 0).applyQuaternion(L.M.quaternion).add(L.M.position); }
  needles(L, n) { for (let i = 0; i < n * (light() ? 1 : 2); i++) { const p = V3((Math.random() - .5) * 1.6, 2.4 + Math.random() * 3.4, (Math.random() - .5) * 1.6).applyQuaternion(L.M.quaternion).add(L.M.position), v = .7 + Math.random() * .6; this.F.dust.add(p.x, p.y, p.z, (Math.random() - .5) * .7, -.4, (Math.random() - .5) * .7, { life: 2.6 + Math.random() * 2, size: .03 + Math.random() * .03, c: [.12 * v, .20 * v, .08 * v], a: .95, grav: .6, drag: .9 }); } }
  // ---------- what you can do ----------
  ask() {
    const J = this.job; if (!J) return null; if (J.k === 'tie') return { t: 'Tie it here', go: () => this.tied() }; if (J.st === 'down') return null; const m = Math.max(0, J.left ?? 9); return { t: J.hot > .1 ? 'Too fast! Let go!' : `${input.touch ? 'Hold Rope' : 'Hold the left button'} to let it down, ${m < 1.5 ? 'nearly there' : Math.round(m) + ' m to go'}`, go: () => { } };
  }
  tied() { const J = this.job, L = J.L; this.job = null; L.tie = 1; L.ts = J.s; L.off = J.s - L.q.bal; const d = Math.abs(L.off); sfx('rope'); sfx(d < .22 ? 'good' : 'knock'); L.loop.position.y = J.s; toast(d < .22 ? 'The rope sits exactly at the balance point. Now cut the bough at the ring of paint.' : d < .6 ? 'That isn\u2019t quite the balance point, but it\u2019ll hold. Now cut the bough at the ring of paint.' : 'That\u2019s a long way from the balance point. The bough will tip over when you cut through it.', d < .22 ? 'good' : d < .6 ? '' : 'bad', 5200); }
  use(id, i) {
    const F = this.F, X = this.X, w = F.w; if (this.busy) return; const g = X.G[i], go = (L, T, o = {}) => { this.ride = { c: new THREE.CatmullRomCurve3(L, false, 'catmullrom', .2), t: 0, T, at: w.pos.clone(), to: L[L.length - 1], s: 0, ...o }; w.vel.set(0, 0, 0); };
    if (id === 'up' || id === 'down') { const [a, b] = g.rung, out = V3(Math.sin(g.la), 0, Math.cos(g.la)).multiplyScalar(.42), P = [a.clone().add(out), b.clone().add(out), g.top.clone()]; if (id === 'down') { P.reverse(); P.push(g.foot.clone()); } go([w.pos.clone(), ...P], (g.y - a.y) / (id === 'up' ? 2.5 : 3.2) + .9, { yaw: g.la, step: 1 }); return; }
    if (id === 'slide') { const h = g.hang, y = g.low.y; go([w.pos.clone(), V3(h.x, g.y + .1, h.z), V3(h.x, lerp(y, g.y, .5), h.z), V3(h.x, y + .5, h.z), g.low.clone()], 2.7, { slide: 1 }); sfx('rope'); return; }
    if (id === 'tie') { const L = this.W.find(q => q.q.i === i); if (!L || L.tie) return; const no = F.o.can(L.T); if (no) return toast(no, 'bad', 4200); this.job = { k: 'tie', L, t: 0, s: .9, at: w.pos.clone() }; L.loop.visible = true; sfx('rope'); if (!F.o.told.tie) { F.o.told.tie = 1; toast('The loop slides along the bough. The white ring shows where the bough is as heavy on one side as on the other. Tie the rope there.', '', 7500); } return; }
    if (id === 'load') { const L = this.W.find(q => q.q.i === i); if (!L || L.st !== 'down') return; const no = F.o.can(L.T); if (no) return toast(no, 'bad', 4200); if ((F.o.room?.() ?? 9) < 1) return toast('The sledge is full. Take what you have back to the lodge first. The bough stays where it is.', 'bad', 5200); L.st = 'load'; L.lt = 0; L.bx && (L.bx.off = 1); return; }
    if (id === 'book') return F.o.onBook?.(PAGES); if (id === 'cones') { this.picked = 1; sfx('leaf'); return F.o.onCones?.(); }
    if (id === 'view') { F.viewed = 1; sfx('tick'); const n = F.marked.filter(t => !t.gone && !t.no).length, b = this.W.filter(L => L.st === 'up').length; toast(`From up here you can see every ring of paint. ${n > 1 ? `${n} trees` : n ? 'One tree' : 'No trees'}${b ? ` and ${b > 1 ? `${b} boughs` : 'one bough'}` : ''}. The compass shows you the way to them now.`, 'good', 6500); }
  }
  // ---------- where you can walk up there ----------
  // y: how high you are. Comes back undefined when there is nothing under your feet but the ground
  deck(x, z, y) { const X = this.X; let h; const on = v => { if (y > v - 1.3 && (h === undefined || v > h)) h = v; }; for (const g of X.G) { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz); if (d < DK + .1) on(g.y); if (g.lo !== undefined && d < 8.4) { const s = Math.sin(g.lo), c = Math.cos(g.lo), u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u) < 1.9 && v > 2 && v < 7.2) on(g.y); } } for (const l of X.L) { const A = X.G[l.a], s = Math.sin(l.an), c = Math.cos(l.an), dx = x - A.x, dz = z - A.z, u = dx * c - dz * s, v = dx * s + dz * c - (DK - .1); if (Math.abs(u) < .8 && v > -.3 && v < l.len + .3) on(X.sag(l, clamp(v / l.len))); } return h; }
  // The rails hold you: whoever is up there stays on the decks and bridges
  bound(p) {
    if (!this.up || this.ride) return false; const X = this.X, m = .34; let bd = 1e9, bx = 0, bz = 0; const at = (d, x, z) => { if (d < bd) { bd = d; bx = x; bz = z; } };
    for (const g of X.G) { const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz) || 1, R = DK - m; if (d <= R) return true; if (d < 9) at(d - R, g.x + dx / d * R, g.z + dz / d * R); if (g.lo !== undefined && d < 10) { const s = Math.sin(g.lo), c = Math.cos(g.lo), u = dx * c - dz * s, v = dx * s + dz * c, U = clamp(u, -1.4, 1.4), W = clamp(v, 2.4, 6.6); if (u === U && v === W) return true; at(Math.hypot(u - U, v - W), g.x + c * U + s * W, g.z - s * U + c * W); } }
    for (const l of X.L) { const A = X.G[l.a], s = Math.sin(l.an), c = Math.cos(l.an), dx = p.x - A.x, dz = p.z - A.z, u = dx * c - dz * s, v = dx * s + dz * c, U = clamp(u, -.30, .30), W = clamp(v, DK - .8, DK - .2 + l.len + .7); if (u === U && v === W) { this.on = l; return true; } at(Math.hypot(u - U, v - W), A.x + c * U + s * W, A.z - s * U + c * W); }
    if (bd < 1e8) { p.x = bx; p.z = bz; } return true;
  }
  // ---------- every moment ----------
  update(dt) {
    this.t += dt; const F = this.F, X = this.X, w = F.w, p = w.pos, c = F.camera; this.up = !!this.ride || p.y > F.H(p.x, p.z) + 4 && this.deck(p.x, p.z, p.y) !== undefined; F.high = this.up;
    if ((this.lT = (this.lT || 0) - dt) < 0) { this.lT = .25; loop('wind', this.up ? .26 : .05); if (this.up && Math.random() < .03) sfx('creak'); }
    // the bridges give way a little under your feet
    { const l = this.on, v = Math.hypot(w.vel.x, w.vel.z); this.sway = damp(this.sway || 0, l && v > .5 ? 1 : 0, 3, dt); if (l && v > .5 && (this.crT = (this.crT || 0) - dt) < 0) { this.crT = .5 + Math.random() * .7; sfx(Math.random() < .6 ? 'creak' : 'knock', .35); } if (this.sway > .01) { c.rotation.z += Math.sin(this.t * 2.3) * .016 * this.sway; c.position.y += Math.sin(this.t * 4.1) * .028 * this.sway; } this.on = null; }
    const R = this.ride; if (R) {
      R.t = Math.min(1, R.t + dt / R.T); const k = R.slide ? R.t * R.t * (1.7 - .7 * R.t) : lerp(R.t, R.t < .5 ? 2 * R.t * R.t : 1 - 2 * (1 - R.t) ** 2, .35), q = R.c.getPoint(k); p.copy(R.at); w.vel.set(0, 0, 0); if (R.yaw !== undefined && R.t < .4) w.yaw += ang(R.yaw - w.yaw) * Math.min(1, dt * 3.5); const s = Math.floor(R.t * R.T * 2.6); if (R.step && s !== R.s) { R.s = s; sfx(s % 2 ? 'knock' : 'step', s % 2 ? .3 : 'wood'); } c.position.set(q.x, q.y + 1.6 - (R.slide ? .35 * Math.sin(R.t * PI) : 0) + (R.step ? .03 * Math.sin(R.t * R.T * 8) : 0), q.z); c.updateMatrixWorld(true); F.dome.position.copy(c.position);
      if (R.t >= 1) { p.copy(R.to); const h = this.deck(p.x, p.z, p.y + .3); p.y = h ?? F.H(p.x, p.z); w.ground = true; this.ride = null; if (R.slide) { sfx('dull'); F.kick = .5; } F.lod?.(true); } return;
    }
    const J = this.job; if (J) { p.copy(J.at); w.vel.set(0, 0, 0); if (J.k === 'tie') this.tying(J, dt); else this.lower(J, dt); }
    for (const L of this.W) { if (L.r0 && L.r0.t < 1) { const q = L.r0; q.t = Math.min(1, q.t + dt / .32); const e = q.t * q.t; L.M.position.lerpVectors(q.p, q.P, e); L.M.quaternion.slerpQuaternions(q.q, q.Q, e); } if (L.st === 'fall') this.crash(L, dt); else if (L.st === 'load') this.loading(L, dt); }
  }
  tying(J, dt) { const L = J.L, w = this.F.w; J.t += dt; const k = J.t * .36 % 2, u = k < 1 ? k : 2 - k; J.s = lerp(.45, 4.3, u); L.loop.position.y = J.s; const R = limbR(J.s) + .035; L.loop.scale.set(R, R * 1.0, R); span(L.line, L.q.pul, this.knot({ ...L, ts: J.s })); this.look(this.knot({ ...L, ts: L.q.bal }), dt, 5); void w; }
  // turns your head towards something, from where the camera is
  look(q, dt, k = 4) { const w = this.F.w, c = this.F.camera.position, dx = q.x - c.x, dy = q.y - c.y, dz = q.z - c.z; w.yaw += ang(Math.atan2(-dx, -dz) - w.yaw) * Math.min(1, dt * k); w.pitch = clamp(damp(w.pitch, Math.atan2(dy, Math.hypot(dx, dz)), k, dt), -1.4, 1.2); }
  lower(J, dt) {
    const F = this.F, L = J.L, q = L.q, c = F.camera, a = q.a, g = L.g, K = F.K; J.t += dt; const lean = smooth(.9, 2.0, J.t) * (J.st === 'down' ? 1 - smooth(.5, 1.3, J.dt = (J.dt || 0) + dt) : 1), sd = J.sd ||= ang(Math.atan2(J.at.x - g.x, J.at.z - g.z) - a) < 0 ? -1 : 1, e = V3(g.x + Math.sin(a + .34 * sd) * (DK + .42), g.y + 1.46, g.z + Math.cos(a + .34 * sd) * (DK + .42)); /* you lean out over the rail, on the side where you stand */ c.position.lerp(e, lean); this.look(this.knot(L), dt, J.st === 'down' ? 1 : 5); F.dome.position.copy(c.position);
    if (J.st === 'down') { if (J.dt > 1.3) this.job = null; return; }
    const on = input.k.KeyE || input.down && (input.locked || input.lockFailed || input.touch || F.fell.force); J.v = on ? Math.min(6, J.v + dt * 2.9) : Math.max(0, J.v - dt * (5.2 + 2.6 * K('brake'))); J.hot = damp(J.hot, J.v > 3.6 ? 1 : 0, 6, dt); if (J.v > .3 && (J.sT = (J.sT || 0) - dt * J.v) < 0) { J.sT = .9; sfx('rope', clamp(J.v / 4, .2, 1)); } else if (J.v < .1 && J.t > 1 && Math.random() < dt * .7) sfx('creak'); if (Math.random() < dt * 5) this.needles(L, 1);
    // it swings out under the wheel, tips as far as the knot is off the middle, and turns round slowly on the way down
    const want = clamp(L.off * -.95, -1.15, 1.15) + EL * .4; J.tv += (-(J.tilt - want) * 9 - J.tv * 1.5) * dt; J.tilt += J.tv * dt; const under = smooth(0, 1.1, J.t), sw = Math.exp(-J.t * .5) * Math.sin(J.t * 2.4) * .22, x = lerp(J.p0.x, q.pul.x, under) + Math.sin(a) * sw, z = lerp(J.p0.z, q.pul.z, under) + Math.cos(a) * sw, gy = F.H(x, z); J.h += J.v * dt; const turn = smooth(1.5, 6, J.h) * PI / 2, el = lerp(EL, 0, under) + J.tilt, y = q.pul.y - J.h0 - J.h - .10 * under, d = V3(Math.sin(a + turn) * Math.cos(el), Math.sin(el), Math.cos(a + turn) * Math.cos(el)), rs = limbR(L.ts), low = y - Math.max(0, Math.sin(-el) * (6 - L.ts), Math.sin(el) * L.ts) - .27; J.left = low - gy; L.M.quaternion.setFromUnitVectors(V3(0, 1, 0), d); L.M.position.set(x, y, z).addScaledVector(d, -L.ts); void rs; span(L.line, q.pul, this.knot(L)); if (low > gy) return;
    const v = J.v, n = V3(); void n; let t, k, s = ''; if (v < 1.15) { t = 'The bough lies down on the moss without a sound.'; k = .05; s = 'good'; } else if (v < 2.6) { t = 'It touches the ground. That was well done.'; k = 0; s = 'good'; } else if (v < 4) { t = 'It hits the ground hard, and something in it cracks.'; k = -.12; s = 'bad'; } else { t = 'The rope runs through your hands, and the bough smashes into the ground.'; k = -.28; s = 'bad'; L.n--; }
    if (Math.abs(L.off) > .6) k -= .05; L.ql = clamp(L.ql + k - Math.min(.06, Math.abs(L.off) * .06), .1, 1); toast(`${t} Climb down and load it on the sledge.`, s, 5200); sfx(v > 2.6 ? 'timber' : 'dull', v > 2.6 ? 1 : .7); F.shake = v > 2.6 ? .3 : .06; J.st = 'down'; J.dt = 0; this.rest(L, a + turn);
  }
  // It lies along the ground from now on, and can be loaded
  rest(L, a) {
    const F = this.F, M = L.M, P = this.knot(L), dx = Math.sin(a), dz = Math.cos(a), H = s => F.H(P.x + dx * s, P.z + dz * s), s0 = -L.ts, s1 = 5 - L.ts, el = Math.atan2(H(s1) + .10 - H(s0) - .29, s1 - s0), d = V3(dx * Math.cos(el), Math.sin(el), dz * Math.cos(el)), b = V3(P.x + dx * s0, H(s0) + .27, P.z + dz * s0), Q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d);
    L.r0 = { p: M.position.clone(), q: M.quaternion.clone(), P: b, Q, t: 0 }; span(L.line, L.q.pul, V3(L.q.pul.x, L.q.pul.y - 2.05, L.q.pul.z)); L.loop.visible = false; const m = V3(0, 1.5, 0).applyQuaternion(Q).add(b); L.st = 'down'; L.bx = F.solids.add({ x: m.x, z: m.z, hx: .22, hz: 1.6, a, y0: m.y - 1, y1: m.y + .35 }); F.spot('x:load', m.x, m.y + .15, m.z, 2.9, () => L.st === 'down' && !this.up && !this.busy ? `Cut up the bough and load it, ${L.n} ${L.n > 1 ? 'logs' : 'log'}` : '', L.q.i);
    for (let i = 0; i < 26; i++) { const s = Math.random() * 5; F.dust.add(b.x + dx * s + (Math.random() - .5), b.y - .1, b.z + dz * s + (Math.random() - .5), (Math.random() - .5) * 1.2, .5 + Math.random(), (Math.random() - .5) * 1.2, { life: 1.1 + Math.random(), size: .12, size1: .5, c: [.42, .38, .30], a: .28, grav: .6, drag: 2 }); }
  }
  // Nobody has tied it: it goes down by itself, tip first
  crash(L, dt) { const F = this.F, M = L.M; L.vy += 9.8 * dt; L.w = Math.min(1.5, L.w + dt * 1.1); M.position.y -= L.vy * dt; M.position.addScaledVector(V3(Math.sin(L.q.a), 0, Math.cos(L.q.a)), dt * 1.3); M.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V3(Math.cos(L.q.a), 0, -Math.sin(L.q.a)), L.w * dt)); this.needles(L, 2); const t = V3(0, 5, 0).applyQuaternion(M.quaternion).add(M.position); if (Math.min(t.y - F.H(t.x, t.z), M.position.y - F.H(M.position.x, M.position.z)) > .2) return; L.ts = 2; L.ql = clamp(L.ql - .34, .1, 1); L.n = 1; sfx('timber', 1.2); sfx('crack'); F.shake = .5; this.rest(L, L.q.a); toast('The bough has smashed on the ground. There is one good log left in it.', 'bad', 5200); }
  loading(L, dt) { const F = this.F, k0 = L.lt; L.lt += dt; if (Math.floor(L.lt * 3) !== Math.floor(k0 * 3)) { sfx(this.F.fell.X.has('longsaw') ? 'saw' : 'chop', .8); this.needles(L, 4); } const k = smooth(.7, 1.5, L.lt); L.M.scale.setScalar(Math.max(.001, 1 - k)); if (L.lt < 1.5) return; L.st = 'gone'; F.scene.remove(L.M); F.o.onLogs(L.T, L.n + (F.o.boughs || 0), L.ql, L.T.c0 && L.ql > .7 ? 'clawcedar' : undefined); }
  leave() { loop('wind', 0); }
}
