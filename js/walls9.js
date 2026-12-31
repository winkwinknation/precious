// Walls, floors and stairs for the homes (h_*.js): straight walls with openings, floors with holes, round walls, winding stairs.
import { THREE, PI, TAU, clamp } from './core.js';
import { MATS } from './world.js';
import { mat, light } from './tex.js';
import { mul, lathe } from './indoors.js';

export const R9 = PI / 180, tile = m => (MATS[m] || mat(m)).userData.T || 1, seg = () => light() ? 7.5 : 5;
// A straight wall from p to q ([x, z]), seen with p on the left. holes: [[from, to, y0, y1]], measured along the wall from p. o.a: how it is lit from corner to corner
export function plane(b, m, p, q, y0, y1, holes = [], o = {}) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, cut = new Set([0, L]), at = (t, y) => [p[0] + ux * t, y, p[1] + uz * t]; for (const h of holes) for (const t of [h[0], h[1]]) if (t > 0 && t < L) cut.add(+t.toFixed(4)); const C = [...cut].sort((a, c) => a - c);
  for (let i = 0; i < C.length - 1; i++) { const a = C[i], c = C[i + 1], mid = (a + c) / 2; let P = [[y0, y1]]; for (const h of holes) if (mid > h[0] && mid < h[1]) P = P.flatMap(([e, f]) => [[e, Math.min(f, h[2])], [Math.max(e, h[3]), f]].filter(([k, l]) => l - k > .004)); for (const [e, f] of P) b.quad(m, at(a, e), at(c, e), at(c, f), at(a, f), { c: o.c, ao: o.ao ?? .8 }); }
}
// A floor or a ceiling (o.dn: seen from below). holes: { x, z, r } or { x0, z0, x1, z1 }
export function slab(b, m, [x0, z0, x1, z1], y, holes = [], o = {}) {
  const s = o.dn ? 1 : -1, q = new THREE.Shape([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => new THREE.Vector2(x, z * s))), T = tile(m); for (const h of holes) { const e = new THREE.Path(); if (h.r) e.absarc(h.x, h.z * s, h.r, 0, TAU, false); else e.setFromPoints([[h.x0, h.z0], [h.x1, h.z0], [h.x1, h.z1], [h.x0, h.z1]].map(([x, z]) => new THREE.Vector2(x, z * s))); q.holes.push(e); }
  b.geo(m, new THREE.ShapeGeometry(q, 28), 0, y, 0, { rx: o.dn ? PI / 2 : -PI / 2, uvs: [1 / T, 1 / T], c: o.c });
}
// The edge of a round hole in a floor, and any other round wall that you look at from the inside
export const well = (b, m, x, z, r, y0, y1, c) => b.geo(m, lathe([[r, y1], [r, y0]], 64), x, 0, z, { c, uvs: [Math.round(r * TAU / tile(m)), (y1 - y0) / tile(m)] });
// A flat shape that stands upright and looks to +z (ry turns it): for gables. pts: [[x, y]], holes: [{ x, y, r } or [[x, y]]]
export function gable(b, m, pts, x, y, z, ry, holes = [], o = {}) { const q = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), T = tile(m); for (const h of holes) { const e = new THREE.Path(); if (h.r) e.absarc(h.x, h.y, h.r, 0, TAU, false); else e.setFromPoints(h.map(p => new THREE.Vector2(...p))); q.holes.push(e); } b.geo(m, new THREE.ShapeGeometry(q, 32), x, y, z, { ry, uvs: [1 / T, 1 / T], c: o.c }); }

// Along the outer edges of a house, so that no sunlight gets in where two walls or a wall and the roof meet. L: [[p, q]], both [x, y, z]; nobody ever sees these
export function seal(b, L, r = .13) { for (const [p, q] of L) { const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = d.length(), g = new THREE.CylinderGeometry(r, r, n + r, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); b.geo('dark', g, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, { c: [.05, .05, .05] }); } }

// ---------- round houses ----------
// Everything about a round house is given as an angle (0 south, 90 east, 180 north, 270 west) and a distance from its middle
export function round9(CX, CZ) {
  const at = (deg, r, y = 0) => [CX + Math.sin(deg * R9) * r, y, CZ + Math.cos(deg * R9) * r];
  // a round wall from y0 to y1, seen from inside, or from outside (out). holes: [{ deg, half, y0, y1 }]
  function drum(b, m, R, y0, y1, o = {}) {
    const from = o.a0 ?? 0, to = o.a1 ?? 360, H9 = o.holes || [], cut = new Set([from, to]); for (let a = from; a < to; a += seg()) cut.add(+a.toFixed(3)); for (const h of H9) for (const e of [h.deg - h.half, h.deg + h.half]) for (const q of [e - 360, e, e + 360]) if (q > from && q < to) cut.add(+q.toFixed(3)); const L = [...cut].sort((a, c) => a - c), T = tile(m), sg = o.out ? 1 : -1, col = o.c || [1, 1, 1], sh = o.sh || (() => 1);
    for (let i = 0; i < L.length - 1; i++) {
      const a = L[i], c = L[i + 1], mid = (a + c) / 2; if (c - a < .01) continue; let P9 = [[y0, y1]]; for (const h of H9) if (Math.abs(((mid - h.deg + 540) % 360) - 180) < h.half) P9 = P9.flatMap(([p, q]) => [[p, Math.min(q, h.y0)], [Math.max(p, h.y1), q]].filter(([e, f]) => f - e > .004));
      for (const [p, q] of P9) for (let y = p; y < q - .001;) { const n = Math.min(q, y + 1.4), [e, f] = o.out ? [a, c] : [c, a], k = [sh(y), sh(y), sh(n), sh(n)]; b.smooth(m, [at(e, R, y), at(f, R, y), at(f, R, n), at(e, R, n)], [e, f, f, e].map(d => [sg * Math.sin(d * R9), 0, sg * Math.cos(d * R9)]), [[e, y], [f, y], [f, n], [e, n]].map(([d, h]) => [d * R9 * R / T * -sg, h / T]), { cs: k.map(v => mul(col, v)) }); y = n; }
    }
  }
  // a flat ring, or a part of one. dn: seen from below. holes: [{ x, z, r }]
  function disc(b, m, r0, r1, y, o = {}) {
    if (o.holes) { const s = o.dn ? 1 : -1, q = new THREE.Shape(), T = tile(m); q.absarc(CX, CZ * s, r1, 0, TAU, false); if (r0 > .01) { const e = new THREE.Path(); e.absarc(CX, CZ * s, r0, 0, TAU, false); q.holes.push(e); } for (const h of o.holes) { const e = new THREE.Path(); e.absarc(h.x, h.z * s, h.r, 0, TAU, false); q.holes.push(e); } b.geo(m, new THREE.ShapeGeometry(q, 48), 0, y, 0, { rx: o.dn ? PI / 2 : -PI / 2, uvs: [1 / T, 1 / T], c: o.c }); return; }
    const a0 = o.a0 ?? 0, a1 = o.a1 ?? 360, n = Math.max(1, Math.round((a1 - a0) / seg())), T = tile(m), c = o.c || [1, 1, 1]; for (let i = 0; i < n; i++) { const e = a0 + (a1 - a0) * i / n, f = a0 + (a1 - a0) * (i + 1) / n, Q = o.dn ? [at(e, r0, y), at(f, r0, y), at(f, r1, y), at(e, r1, y)] : [at(e, r1, y), at(f, r1, y), at(f, r0, y), at(e, r0, y)]; b.smooth(m, Q, Q.map(() => [0, o.dn ? -1 : 1, 0]), Q.map(q => [q[0] / T, q[2] / T]), { c }); }
  }
  return { at, drum, disc };
}
// ---------- a winding stair through several floors ----------
// o: { x, z: its middle, r: how wide it is, a0: the angle at which you step on and off (0 south, 90 east, 180 north, 270 west), up: 1 or -1 (the way it turns), F: [the heights of the floors], flat: half the landing in degrees }
export function spiral(o) {
  const FL = o.F, flat = o.flat || 26, run = 360 - 2 * flat, n = FL.length, up = o.up || 1, rP = o.post || .10, rW = o.r - .22, r0 = rP + .26;
  const sOf = (dx, dz) => ((Math.atan2(dx, dz) / R9 - o.a0) * up % 360 + 360) % 360, th = s => (o.a0 + up * s) * R9, sgn = s => s > 180 ? s - 360 : s; // how far round you are, and back again
  const heights = s => { const L = []; for (let k = 0; k < n; k++) { if (s <= flat || s >= 360 - flat) L.push([FL[k], k, 0]); else if (k < n - 1) L.push([FL[k] + (FL[k + 1] - FL[k]) * (s - flat) / run, k, 1]); } return L; };
  return {
    ...o, sOf, th, heights, over: (x, z) => Math.hypot(x - o.x, z - o.z) < o.r + .02,
    // how high the floor is at a place on the stair, for somebody who is at height y. null: next to the stair
    floor(x, z, y) { const dx = x - o.x, dz = z - o.z; if (Math.hypot(dx, dz) > o.r + .02) return null; let g = -99; for (const [h] of heights(sOf(dx, dz))) if (h <= y + .5 && h > g) g = h; return g < -90 ? null : g; },
    // keeps somebody on the stair, or out of it. stop(k): the way up from floor k is closed. Returns 1 if they are on it
    keep(p, stop) {
      const dx = p.x - o.x, dz = p.z - o.z; let r = Math.hypot(dx, dz) || .001; if (r > o.r + .30) return 0; let s = sOf(dx, dz); const set = () => { const a = th(s); p.x = o.x + Math.sin(a) * r; p.z = o.z + Math.cos(a) * r; }, lv = FL.some(h => Math.abs(h - p.y) < .14);
      if (r < o.r + .04) { let best = null; for (const q of heights(s)) if (!best || Math.abs(q[0] - p.y) < Math.abs(best[0] - p.y)) best = q; if (!best || Math.abs(best[0] - p.y) > .6) s = s < 180 ? flat - 1 : 361 - flat; else if (best[2] && stop?.(best[1]) && s < 180) s = flat - 1; }
      // walking against the post leads you on to the steps, walking against the side leads you round to where they begin
      const e = sgn(s), k = FL.findIndex(h => Math.abs(h - p.y) < .14); if (r < r0 && Math.abs(e) < flat) s += (k === 0 ? stop?.(0) ? 0 : 1 : k === n - 1 ? -1 : 0) * (r0 - r) / r0 * ((k ? e > 0 : e < 0) ? 90 : 75);
      r = Math.max(r, r0); if (r > rW) { if (lv && Math.abs(e) < flat + 9) s = clamp(e, -flat + 5, flat - 5); else { if (lv && r >= o.r + .06 && Math.abs(e) < flat + 70) s = e - Math.sign(e) * Math.min(Math.abs(e), (o.r + .30 - r) / o.r * 50); r = r < o.r + .06 ? rW : o.r + .30; } } set(); return r < o.r ? 1 : 0;
    },
    // is somebody walking round on it? Then the view turns along with the stair (abode.js)
    curl(p) { const dx = p.x - o.x, dz = p.z - o.z, r = Math.hypot(dx, dz); if (r > o.r - .1) return null; const s = sOf(dx, dz); return s > flat - 4 && s < 364 - flat ? [o.x, o.z] : null; },
    // the steps, the post, the railing. m: what the steps are made of, c: their colour, rail: the colour of the railing
    build(b, { W2, rod, inside }, { m = 'oak', c = [.62, .47, .33], rail = [.40, .40, .43], top = 1.0, steps = 14 } = {}) {
      const y1 = FL.at(-1), pt = (s, r, y) => [o.x + Math.sin(th(s)) * r, y, o.z + Math.cos(th(s)) * r], IR = { c: rail, n: 2, k: 7 }; b.geo(m, new THREE.CylinderGeometry(rP, rP, y1 + top, light() ? 18 : 28), o.x, (y1 + top) / 2, o.z, { c: mul(c, .82) }); b.geo(m, new THREE.SphereGeometry(rP * 1.15, 20, 14), o.x, y1 + top + .05, o.z, { c });
      for (let k = 0; k < n - 1; k++) {
        const H = FL[k + 1] - FL[k], d = run / steps; for (let i = 0; i < steps - 1; i++) { const s0 = flat + i * d - 1.5, s1 = flat + (i + 1) * d, y = FL[k] + (i + 1) * H / steps, sh = new THREE.Shape(), A = s => [Math.sin(s * R9) * (o.r - .03), Math.cos(s * R9) * (o.r - .03)]; sh.moveTo(Math.sin(s0 * R9) * rP * .8, Math.cos(s0 * R9) * rP * .8); for (let q = 0; q <= 4; q++) sh.lineTo(...A(s0 + (s1 - s0) * q / 4)); sh.lineTo(Math.sin(s1 * R9) * rP * .8, Math.cos(s1 * R9) * rP * .8); const g = new THREE.ExtrudeGeometry(sh, { depth: .045, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 1 }); if (up > 0) g.scale(1, 1, 1); inside(b, o.x, y, o.z, o.a0 * R9, () => b.geo(m, up > 0 ? g : flip(g), 0, 0, 0, { rx: PI / 2, c: mul(c, .92 + .05 * (i % 3)), s: 1 })); const e = pt((s0 + s1) / 2, o.r - .055, y); rod(b, 'iron', [e, [e[0], y + .83, e[2]]], .010, { c: rail, n: 1, k: 6 }); }
        const L = []; for (let s = flat; s <= 360 - flat + .1; s += 8) L.push(pt(s, o.r - .055, FL[k] + H * (s - flat) / run + .95)); rod(b, m === 'stone' ? 'iron' : m, L, .024, { c: mul(c, .9), n: 2, k: 8 });
      }
      // round the hole on the upper floors, with a gap where you step off
      for (let k = 1; k < n; k++) { const L = [], R = o.r + .05, last = k === n - 1; for (let s = flat; s <= 360 - flat + .1; s += 9) L.push(pt(s, R, FL[k] + .95)); rod(b, m === 'stone' ? 'iron' : m, L, .026, { c: mul(c, .9), n: 2, k: 8 }); for (let s = flat; s <= 360 - flat + .1; s += 12) { const e = pt(s, R, FL[k]); rod(b, 'iron', [e, [e[0], FL[k] + .95, e[2]]], .009, { c: rail, n: 1, k: 6 }); } for (const s of [flat, 360 - flat]) { const e = pt(s, R, FL[k]); W2(b, m === 'stone' ? 'iron' : m, .07, 1.05, .07, e[0], FL[k] + .525, e[2], { c, ry: th(s), r: .012 }); } if (last) { const A = pt(flat + 3, rP, 0), B = pt(flat + 3, R, 0); rod(b, m === 'stone' ? 'iron' : m, [[A[0], FL[k] + .95, A[2]], [B[0], FL[k] + .95, B[2]]], .022, { c: mul(c, .9), n: 1 }); } }
      { const s = -flat, e = pt(s, o.r + .02, 0); W2(b, m === 'stone' ? 'iron' : m, .08, 1.1, .08, e[0], .55, e[2], { c, ry: th(s), r: .014 }); } void IR;
    },
  };
}
// The same shape for a stair that turns the other way
function flip(g) { const q = g.index ? g.toNonIndexed() : g, P = q.attributes.position, N = q.attributes.normal, U = q.attributes.uv; for (let i = 0; i < P.count; i += 3) { for (let k = 0; k < 3; k++) { P.setX(i + k, -P.getX(i + k)); N.setX(i + k, -N.getX(i + k)); } for (const A of [P, N, U]) for (let c = 0; c < A.itemSize; c++) { const a = A.array[(i + 1) * A.itemSize + c]; A.array[(i + 1) * A.itemSize + c] = A.array[(i + 2) * A.itemSize + c]; A.array[(i + 2) * A.itemSize + c] = a; } } return q; }
