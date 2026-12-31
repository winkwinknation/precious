// The clockmaker's home: a narrow house on Linden Square, four metres wide and three floors high, with a winding stair in the middle. It grows upwards.
// Ground floor (y 0): the shop in front, the stair, the kitchen at the back with the door to the money. First floor (2.9): the workshop at the big window, the stores at the back. Under the roof (5.8): the bedroom, behind the glass face of the big clock.
import { THREE, RNG, PI, TAU, clamp } from './core.js';
import { S, VAULT } from './state.js';
import { MATS } from './world.js';
import { light } from './tex.js';
import { HOMES9 } from './abode.js';
import { did, LOOKS } from './steps9.js';

import { inside, W2, rod, mul, lathe, win, doorIn } from './indoors.js';
import * as Props from './props.js';
import * as Room from './room.js';
import * as Fu from './furn9.js';
import * as Ck from './clockroom.js';
import { small as mirror } from './you.js';
import { THING, thingOf } from './dwelling.js';
import * as P from './panels.js';
import { el, btn, close, toast } from './ui.js';
import { sfx } from './audio.js';
import { CLOCKS } from './clocks.js';

import { mat } from './tex.js';
// ---- walls9.js
const $walls9 = (() => {
// Walls, floors and stairs for the homes (h_*.js): straight walls with openings, floors with holes, round walls, winding stairs.





const R9 = PI / 180, tile = m => (MATS[m] || mat(m)).userData.T || 1, seg = () => light() ? 7.5 : 5;
// A straight wall from p to q ([x, z]), seen with p on the left. holes: [[from, to, y0, y1]], measured along the wall from p. o.a: how it is lit from corner to corner
function plane(b, m, p, q, y0, y1, holes = [], o = {}) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), ux = (q[0] - p[0]) / L, uz = (q[1] - p[1]) / L, cut = new Set([0, L]), at = (t, y) => [p[0] + ux * t, y, p[1] + uz * t]; for (const h of holes) for (const t of [h[0], h[1]]) if (t > 0 && t < L) cut.add(+t.toFixed(4)); const C = [...cut].sort((a, c) => a - c);
  for (let i = 0; i < C.length - 1; i++) { const a = C[i], c = C[i + 1], mid = (a + c) / 2; let P = [[y0, y1]]; for (const h of holes) if (mid > h[0] && mid < h[1]) P = P.flatMap(([e, f]) => [[e, Math.min(f, h[2])], [Math.max(e, h[3]), f]].filter(([k, l]) => l - k > .004)); for (const [e, f] of P) b.quad(m, at(a, e), at(c, e), at(c, f), at(a, f), { c: o.c, ao: o.ao ?? .8 }); }
}
// A floor or a ceiling (o.dn: seen from below). holes: { x, z, r } or { x0, z0, x1, z1 }
function slab(b, m, [x0, z0, x1, z1], y, holes = [], o = {}) {
  const s = o.dn ? 1 : -1, q = new THREE.Shape([[x0, z0], [x1, z0], [x1, z1], [x0, z1]].map(([x, z]) => new THREE.Vector2(x, z * s))), T = tile(m); for (const h of holes) { const e = new THREE.Path(); if (h.r) e.absarc(h.x, h.z * s, h.r, 0, TAU, false); else e.setFromPoints([[h.x0, h.z0], [h.x1, h.z0], [h.x1, h.z1], [h.x0, h.z1]].map(([x, z]) => new THREE.Vector2(x, z * s))); q.holes.push(e); }
  b.geo(m, new THREE.ShapeGeometry(q, 28), 0, y, 0, { rx: o.dn ? PI / 2 : -PI / 2, uvs: [1 / T, 1 / T], c: o.c });
}
// The edge of a round hole in a floor, and any other round wall that you look at from the inside
const well = (b, m, x, z, r, y0, y1, c) => b.geo(m, lathe([[r, y1], [r, y0]], 64), x, 0, z, { c, uvs: [Math.round(r * TAU / tile(m)), (y1 - y0) / tile(m)] });
// A flat shape that stands upright and looks to +z (ry turns it): for gables. pts: [[x, y]], holes: [{ x, y, r } or [[x, y]]]
function gable(b, m, pts, x, y, z, ry, holes = [], o = {}) { const q = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))), T = tile(m); for (const h of holes) { const e = new THREE.Path(); if (h.r) e.absarc(h.x, h.y, h.r, 0, TAU, false); else e.setFromPoints(h.map(p => new THREE.Vector2(...p))); q.holes.push(e); } b.geo(m, new THREE.ShapeGeometry(q, 32), x, y, z, { ry, uvs: [1 / T, 1 / T], c: o.c }); }

// Along the outer edges of a house, so that no sunlight gets in where two walls or a wall and the roof meet. L: [[p, q]], both [x, y, z]; nobody ever sees these
function seal(b, L, r = .13) { for (const [p, q] of L) { const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), n = d.length(), g = new THREE.CylinderGeometry(r, r, n + r, 6); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize())); b.geo('dark', g, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2, (p[2] + q[2]) / 2, { c: [.05, .05, .05] }); } }

// ---------- a winding stair through several floors ----------
// o: { x, z: its middle, r: how wide it is, a0: the angle at which you step on and off (0 south, 90 east, 180 north, 270 west), up: 1 or -1 (the way it turns), F: [the heights of the floors], flat: half the landing in degrees }
function spiral(o) {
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
      const e = sgn(s); r = Math.max(r, r0); if (r > rW) { if (lv && Math.abs(e) < flat + 9) s = clamp(e, -flat + 5, flat - 5); else r = r < o.r + .06 ? rW : o.r + .30; } set(); return r < o.r ? 1 : 0;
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
return { R9, seg, tile, plane, slab, well, gable, seal, spiral };
})();
const { plane, slab, well, gable, spiral, seal } = $walls9;

const K = 'clock', X0 = 1.6, X1 = 5.6, Z0 = -4, Z1 = 7.4, XM = 3.6, F1 = 2.9, F2 = 5.8, SL = .24, KNEE = .9, TOP = 3.4, has = id => did(K, id);
const WAL = [.95, 1.0, .86], GRN = [.17, .30, .25], OK = [.62, .44, .32], DK = [.40, .27, .19], IR = [.40, .40, .43], BR = [.92, .72, .38], FL = [.82, .66, .52], CREAM = [.92, .89, .78];
const SP = spiral({ x: 4.40, z: 1.2, r: 1.06, a0: 270, up: -1, F: [0, F1, F2] }), CL = { wood: [.80, .54, .38], fill: [.20, .34, .28], pm: 'painted', metal: IR };
// Places: against the west wall, the east wall, the south wall (the street) and the north wall. off: how far away from it
const Wst = (z, y = 0, off = .02) => [X0 + off, y, z, PI / 2], Est = (z, y = 0, off = .02) => [X1 - off, y, z, -PI / 2], Sth = (x, y = 0, off = .02) => [x, y, Z1 - off, PI], Nth = (x, y = 0, off = .02) => [x, y, Z0 + off, 0], LIFT = [3.86, -.62, .46];
const roofAt = x => F2 + KNEE + (TOP - KNEE) * (1 - Math.abs(x - XM) / 2), lvl = y => y > F1 + 1.4 ? 2 : y > 1.4 ? 1 : 0, ride = { on: 0, y: 0, to: 0, at: 0 };

function floor(x, z, y) { if (ride.on) return ride.y; if (y < 1 && z < Z0) return 0; const s = SP.floor(x, z, y); return s ?? [0, F1, F2][lvl(y)]; }
function keep(p, I) {
  if (ride.on) { p.x = LIFT[0]; p.z = LIFT[1]; return; } const y = p.y, l = lvl(y); if (l === 0 && p.z < -4 && I.vault) return;
  if (SP.keep(p, k => k === 1 && !has('first'))) return; const e = l === 2 ? .78 : .28; p.x = clamp(p.x, X0 + e, X1 - e); p.z = Math.min(p.z, Z1 - .28);
  if (l === 0 && I.vault && Math.abs(p.x - XM) < .62 && p.z < Z0 + .29) p.x = clamp(p.x, XM - .47, XM + .47); else p.z = Math.max(p.z, Z0 + .28);
  if (l === 1 && !has('first')) { p.x = Math.min(p.x, 3.05 + (p.z > .7 && p.z < 1.7 ? .5 : 0)); p.z = clamp(p.z, .15, 4.3); } // the rest is full of clocks
}
const hid = (c, p) => lvl(c.y - 1.5) !== (p.y > F2 - .06 ? 2 : p.y > F1 - .06 ? 1 : 0); // there's a floor in between

// ---------- the building ----------
function build(b, I) {
  const r = RNG(17), a1 = has('first'), a2 = has('roof'), dr = has('drawers'), fc = has('face'), lf = has('lift'), H1 = F1 - SL, H2 = F2 - SL; I.size = { w: 16, d: 18, h: 10 }; I.far9 = 1; Room.roomMats?.();
  const holeS = { x: SP.x, z: SP.z, r: SP.r + .03 }, holeL = { x0: LIFT[0] - LIFT[2], z0: LIFT[1] - LIFT[2], x1: LIFT[0] + LIFT[2], z1: LIFT[1] + LIFT[2] }, up = lf ? [holeS, holeL] : [holeS], all = [X0, Z0, X1, Z1];
  // floors and ceilings
  slab(b, 'flag', all, 0, [], { c: [.72, .68, .63] }); slab(b, 'wood', all, F1, up, { c: a1 ? FL : mul(FL, .72) }); slab(b, 'wood', all, F2, up, { c: a2 ? FL : mul(FL, .70) }); slab(b, 'wood', all, H1, up, { dn: 1, c: [.66, .56, .46] }); slab(b, 'wood', all, H2, up, { dn: 1, c: a1 ? [.66, .56, .46] : [.44, .37, .31] }); for (const y of [H1, H2]) { well(b, 'oak', SP.x, SP.z, SP.r + .03, y, y + SL, mul(OK, .8)); if (lf) for (const [p, q] of [[[holeL.x0, holeL.z1], [holeL.x0, holeL.z0]], [[holeL.x1, holeL.z0], [holeL.x1, holeL.z1]], [[holeL.x0, holeL.z0], [holeL.x1, holeL.z0]], [[holeL.x1, holeL.z1], [holeL.x0, holeL.z1]]]) plane(b, 'oak', p, q, y, y + SL, [], { c: mul(OK, .8) }); }
  for (const y of [H1, H2]) for (let i = 0; i < 9; i++) { const z = Z0 + .66 + i * 1.26, mid = Math.abs(z - SP.z) < SP.r + .1, li = lf && Math.abs(z - LIFT[1]) < .58, x1 = mid ? SP.x - SP.r - .08 : li ? LIFT[0] - LIFT[2] - .02 : X1; W2(b, 'oak', x1 - X0, .15, .15, (X0 + x1) / 2, y - .07, z, { c: DK, r: .014 }); if (li) W2(b, 'oak', X1 - LIFT[0] - LIFT[2] - .02, .15, .15, (X1 + LIFT[0] + LIFT[2] + .02) / 2, y - .07, z, { c: DK, r: .014 }); }
  // the walls of the two lower floors: painted boards below, plaster above
  const S1 = [[X1 - 5.25, X1 - 4.25, 0, 2.08], [X1 - 3.75, X1 - 1.85, 1.0, 2.36]], S2 = [[X1 - 4.65, X1 - 2.55, F1 + 1.02, F1 + 2.44]], N1 = [[XM - .74 - X0, XM + .74 - X0, 0, 2.25]], N2 = [[1.45, 2.55, F1 + 1.72, F1 + 2.46]]; if (has('yard')) N1.push([.18, 1.06, 0, 2.02]);
  const face = (p, q, y, h, H9, k = 1, plain) => { if (!plain) plane(b, 'painted', p, q, y, y + .92, H9, { c: mul(GRN, k) }); plane(b, 'plaster', p, q, plain ? y : y + .92, y + h, H9, { c: mul(WAL, k) }); };
  for (const [y, h, s, n, k] of [[0, H1, S1, N1, 1], [F1, H2 - F1, S2, N2, a1 ? 1 : .62]]) { face([X1, Z1], [X0, Z1], y, h, s.map(([p, q, e, f]) => [p, q, e, f]), k, !a1 && y > 1); face([X0, Z0], [X1, Z0], y, h, n, k, !a1 && y > 1); face([X0, Z1], [X0, Z0], y, h, [], k, !a1 && y > 1); face([X1, Z0], [X1, Z1], y, h, [], k, !a1 && y > 1); if (a1 || y < 1) for (const [x, e] of [[X0 + .012, 1], [X1 - .012, -1]]) { b.box('painted', x, y + .90, (Z0 + Z1) / 2, .024, .04, Z1 - Z0, { c: mul(GRN, .8) }); b.box('painted', x, y, (Z0 + Z1) / 2, .02, .10, Z1 - Z0, { c: mul(GRN, .7) }); void e; } }
  // the street: a door and a window for the shop, and the wide window over them
  inside(b, 4.75, 0, Z1, PI, () => doorIn(b, 0, .96, 2.05, { c: [.20, .32, .27], m: 'painted' })); I.spot('out', 4.75, 1.2, Z1 - .05, 'Out to Linden Square', 2.0); inside(b, 2.8, 1.0, Z1, PI, () => win(b, 0, 0, 1.9, 1.36, { d: .26, c: DK })); inside(b, XM, F1 + 1.02, Z1, PI, () => win(b, 0, 0, 2.1, 1.42, { d: .28, c: a1 ? DK : mul(DK, .7) })); inside(b, 3.6, F1 + 1.72, Z0, 0, () => win(b, 0, 0, 1.1, .74, { d: .28, c: DK }));
  if (!a1) for (const [x, y, w, a] of [[3.2, F1 + 1.5, 1.7, .16], [4.0, F1 + 2.0, 1.5, -.10], [3.5, F1 + 1.15, 1.3, .04]]) W2(b, 'wood', w, .17, .03, x, y, Z1 - .03, { rz: a, c: [.42, .34, .27] }); // boards that somebody has nailed over it
  // under the roof
  { const m = 'wood', c = a2 ? [.74, .58, .44] : [.46, .37, .29], g = [[-2, 0], [2, 0], [2, KNEE], [0, TOP], [-2, KNEE]], LR = Math.hypot(2, TOP - KNEE); plane(b, 'plaster', [X0, Z1], [X0, Z0], F2, F2 + KNEE, [], { c: mul(WAL, a2 ? 1 : .6) }); plane(b, 'plaster', [X1, Z0], [X1, Z1], F2, F2 + KNEE, [], { c: mul(WAL, a2 ? 1 : .6) });
    b.quad(m, [X0, F2 + KNEE, Z1], [X0, F2 + KNEE, Z0], [XM, F2 + TOP, Z0], [XM, F2 + TOP, Z1], { c }); b.quad(m, [X1, F2 + KNEE, Z0], [X1, F2 + KNEE, Z1], [XM, F2 + TOP, Z1], [XM, F2 + TOP, Z0], { c }); const an = Math.atan2(TOP - KNEE, 2); for (let i = 0; i < 9; i++) for (const s of [-1, 1]) { const z = Z0 + .16 + i * (Z1 - Z0 - .32) / 8; W2(b, 'oak', LR, .11, .10, XM + s * 1.0, F2 + (KNEE + TOP) / 2 - .05, z, { rz: -s * an, c: DK, r: .01 }); if (s > 0 && i % 2 === 0) W2(b, 'oak', 1.5, .10, .09, XM, F2 + 2.62, z, { c: DK, r: .01 }); } W2(b, 'oak', .14, .18, Z1 - Z0, XM, F2 + TOP - .09, (Z0 + Z1) / 2, { c: DK, r: .012 });
    const CR = 1.14, cy = 1.55; gable(b, 'plaster', g, XM, F2, Z1, PI, fc ? [{ x: 0, y: cy, r: CR }] : [[[-.5, 1.0], [.5, 1.0], [.5, 2.1], [-.5, 2.1]]], { c: mul(WAL, a2 ? 1 : .6) }); gable(b, 'plaster', g, XM, F2, Z0, 0, [{ x: 0, y: 2.72, r: .24 }], { c: mul(WAL, a2 ? 1 : .6) }); b.geo('daysky', new THREE.CircleGeometry(.24, 30), XM, F2 + 2.72, Z0 - .12, {}); inside(b, XM, F2 + 2.72, Z0, 0, () => { b.geo('oak', new THREE.TorusGeometry(.25, .03, 10, 40), 0, 0, 0, { c: DK }); for (const a of [0, 1]) W2(b, 'oak', .022, .48, .022, 0, 0, -.06, { rz: a * PI / 2, c: DK }); });
    if (fc) dialBig(b, I, XM, F2 + cy, Z1, CR); else inside(b, XM, F2 + 1.0, Z1, PI, () => win(b, 0, 0, 1.0, 1.1, { d: .26, c: a2 ? DK : mul(DK, .7) }));
  }
  { const e = .135, x0 = X0 - e, x1 = X1 + e, z0 = Z0 - e, z1 = Z1 + e, k = F2 + KNEE + .10, t = F2 + TOP + .16, L = []; for (const x of [x0, x1]) for (const z of [z0, z1]) L.push([[x, -.2, z], [x, k, z]], [[x, k, z], [XM, t, z]]); L.push([[XM, t, z0], [XM, t, z1]], [[x0, k, z0], [x0, k, z1]], [[x1, k, z0], [x1, k, z1]]); for (const y of [0, H1 + .12, H2 + .12]) L.push([[x0, y, z1], [x1, y, z1]], [[x1, y, z0], [x1, y, z1]], [[x0, y, z0], [x0, y, z1]], [[x0, y, z0], [x1, y, z0]]); seal(b, L.filter(([p]) => I.vault ? !(p[1] < .1 && p[2] < Z0) : 1)); }
  // the winding stair, and the clocks that hang next to it. None of them agrees with another
  SP.build(b, { W2, rod, inside }, { c: OK, steps: 14 }); I.pend9 = []; const CLK = [[1.5, .95, .17, 0], [2.02, 1.75, .12, 1], [1.28, 2.32, .13, 1], [.62, 1.65, .20, 0], [.92, 3.75, .15, 1], [1.62, 4.35, .19, 0], [.55, 4.72, .12, 1], [1.20, 5.10, .11, 1]]; CLK.forEach(([z, y, R, q], i) => wallClock(b, I, Est(z, y, .0), R, i, q)); for (const [z, y, R, i] of [[2.62, 2.18, .14, 9]]) wallClock(b, I, Wst(z, y, 0), R, i, 0);
  if (!dr) { for (const [z, y, R, i] of [[.35, 1.95, .15, 10], [2.05, 1.9, .13, 11]]) wallClock(b, I, Wst(z, y, 0), R, i, 1); } else drawers(b, r);
  // the chimney goes up through the whole house
  for (const [y0, y1, d] of [[1.98, H1, .74], [F1, H2, .46], [F2, roofAt(X1 - .25) + .5, .46]]) W2(b, 'brick', d, y1 - y0, 1.15, X1 - d / 2, (y0 + y1) / 2, -2.7, { c: [.78, .62, .54], r: .012 }); W2(b, 'oak', .84, .13, 1.45, X1 - .42, 1.97, -2.7, { c: OK, r: .014 }); if (a1) W2(b, 'oak', .52, .05, 1.24, X1 - .26, F1 + 1.3, -2.7, { c: OK, r: .01 });
  // ---------- the shop ----------
  counter(b, I, !a2); if (!a1) { bench0(b, I); jobs0(b, I); } else { showtable(b, r); }
  Room.rug(b, 4.1, 5.35, 1.5, 2.4, { look: 'green' }); for (const [x, z] of [[4.3, 4.6]]) I.lantern(b, x, 2.02, z, H1, 8, { day: .5 }); I.lantern(b, 2.55, 2.10, -1.5, H1, 9, { day: .7 }); I.lantern(b, 2.45, 2.12, 2.75, H1, 5, { day: .6, r: 7 });
  { const p = Est(3.55), th = thingOf(); if (th) inside(b, ...p, () => { I.pm9 = b.m.clone(); THING[th.k]?.(b, I); }); }
  // the back door
  if (has('yard')) { inside(b, X0 + .62, 0, Z0, 0, () => doorIn(b, 0, .86, 2.0, { c: [.20, .32, .27], m: 'painted' })); I.spot('yard9', X0 + .62, 1.2, Z0 + .05, 'Go out to the yard', 1.9); }
  // the door to the money: an iron door with a clockwork lock
  for (const s of [-1, 1]) W2(b, 'stone', .20, 2.3, .16, XM + s * .84, 1.15, Z0 + .03, { c: [.62, .60, .56], r: .016 }); W2(b, 'stone', 1.92, .20, .18, XM, 2.36, Z0 + .03, { c: [.64, .62, .58], r: .016 }); if (!I.vault) { inside(b, XM, 0, Z0 - .02, 0, () => { b.box('iron', 0, 0, 0, 1.46, 2.25, .08, { c: [.52, .52, .55] }); for (const y of [.25, 1.95]) W2(b, 'iron', 1.42, .10, .03, 0, y, .055, { c: IR, r: .006 }); b.geo('brass', new THREE.CylinderGeometry(.24, .24, .03, 40), 0, 1.15, .055, { rx: PI / 2, c: BR }); Ck.cog(b, 0, 1.15, .082, 28, .17, {}); Ck.cog(b, .20, 1.29, .080, 16, .09, {}); Ck.cog(b, -.17, .99, .080, 18, .10, {}); b.geo('brass', new THREE.TorusGeometry(.27, .016, 10, 44), 0, 1.15, .07, { c: BR }); for (let i = 0; i < 12; i++) W2(b, 'dark', .012, .04, .004, Math.sin(i * PI / 6) * .205, 1.15 + Math.cos(i * PI / 6) * .205, .073, { rz: -i * PI / 6, c: [.1, .1, .1], r: .001 }); }); I.spot('d9:money', XM, 1.2, Z0 + .1, 'Look at the iron door', 1.9); }
  // ---------- the first floor ----------
  if (a1) work(b, I); else mess(b, I, r);
  // ---------- under the roof ----------
  if (a2) bedroom(b, I); else { for (const [x, z, s] of [[2.6, 5.6, 1.2], [4.4, 6.1, 1], [2.7, -1.8, 1.1], [4.5, -2.6, 1.2], [3.9, 3.9, .8]]) inside(b, x, F2, z, s * 3, () => LOOKS.litter(b, 0, 4, r)); for (const [x, z] of [[2.9, 6.6], [4.4, -1.4]]) inside(b, x, F2, z, 1, () => LOOKS.clocks(b, 1, 4, r)); }
  I.lantern(b, 2.55, F1 + 2.1, 1.9, H2, 7, { day: .6 }); if (a2) I.lantern(b, XM, F2 + 2.02, 2.95, F2 + 2.6, 8, { day: .5 }); if (lf) lift(b, I);
}
// A clock on a wall: a round case, or a tall one with a pendulum that swings (live)
function wallClock(b, I, [x, y, z, ry], R, i, tall) {
  const C = [[.50, .33, .22], [.36, .25, .19], [.66, .46, .30], [.24, .16, .13]][i % 4], h = (i * 3.7 + 1.3) % 12; inside(b, x, y, z, ry, () => { if (tall) { W2(b, 'oak', R * 2.3, R * 5.0, .10, 0, -R * 1.2, .05, { c: C, r: .010 }); W2(b, 'oak', R * 2.6, .035, .13, 0, R * 1.32, .062, { c: mul(C, .85), r: .008 }); W2(b, 'oak', R * 2.5, .03, .12, 0, -R * 3.7, .058, { c: mul(C, .85), r: .008 }); W2(b, 'dark', R * 1.4, R * 2.1, .004, 0, -R * 2.35, .102, { c: [.05, .045, .04], r: .001 }); } else b.geo('oak', lathe([[0, 0], [R + .06, 0], [R + .065, .03], [R + .03, .055], [R, .04]], 40), 0, 0, 0, { rx: PI / 2, c: C }); Ck.dial(b, 0, 0, tall ? .102 : .045, R * .98, h); });
  if (tall) { const s = Math.sin(ry), c = Math.cos(ry); (I.pend9 ||= []).push({ x: x + s * .108, y: y - R * 1.35, z: z + c * .108, ry, l: R * 1.75, p: i * 1.3, w: 3.1 / Math.sqrt(R * 1.75 * 4), R: R * .30 }); }
}
// The counter in the shop. At the beginning you sleep underneath it
function counter(b, I, bed) {
  const x0 = X0 + .02, x1 = 3.72, z = 3.4, d = .64, w = x1 - x0, x = (x0 + x1) / 2, H = .96; W2(b, 'oak', w + .06, .05, d + .08, x, H, z, { c: OK, r: .012 }); W2(b, 'painted', w, H - .05, .05, x, (H - .05) / 2, z + d / 2 - .025, { c: GRN }); for (let i = 0; i < 4; i++) W2(b, 'painted', w / 4 - .10, .58, .02, x0 + (i + .5) * w / 4, .50, z + d / 2 + .006, { c: mul(GRN, 1.25), r: .008 }); W2(b, 'painted', .05, H - .05, d, x1 - .025, (H - .05) / 2, z, { c: GRN }); W2(b, 'oak', .05, H - .05, d, x0 + .025, (H - .05) / 2, z, { c: DK });
  if (bed) { W2(b, 'oak', w - .12, .10, d - .06, x, .12, z - .02, { c: DK, r: .01 }); W2(b, 'cloth', w - .20, .13, d - .10, x, .235, z - .02, { c: [.62, .58, .50], r: .05 }); W2(b, 'cloth', 1.22, .10, d - .05, x + .30, .325, z - .03, { c: [.10, .20, .18], r: .045 }); for (let i = 0; i < 3; i++) W2(b, 'cloth', .05, .004, d - .046, x - .10 + i * .36, .377, z - .03, { c: [.62, .54, .36], r: .001 }); W2(b, 'cloth', .40, .12, d - .16, x0 + .34, .35, z - .02, { c: [.80, .78, .70], r: .05 }); I.spot('bed', x + .1, .55, z - .30, 'Sleep until morning', 2.1); } else { W2(b, 'oak', w - .1, .03, d - .06, x, .48, z - .02, { c: DK }); for (let i = 0; i < 6; i++) W2(b, 'oak', .24, .20, .30, x0 + .24 + i * .34, .595, z - .03, { c: [[.66, .46, .30], [.42, .28, .2]][i % 2], r: .008 }); }
  b.solid(x, z, w, d + .06, { y0: -.1, y1: 1 }); Room.openBook(b, 2.75, H + .025, z - .02, .125, .19, PI); Room.inkwell(b, 2.42, H + .025, z - .08); I.spot('ledger', 2.75, H + .08, z, 'Open the ledger', 2.0); b.geo('brass', lathe([[0, 0], [.05, 0], [.05, .008], [.040, .030], [.018, .044], [0, .046]], 28), 3.45, H + .025, z + .1, { c: BR }); b.geo('brass', new THREE.SphereGeometry(.009, 10, 8), 3.45, H + .076, z + .1, { c: BR }); Props.candle(b, 2.05, H + .025, z - .1, .10);
}
// At the beginning you work in the shop, at a small table next to the window
function bench0(b, I) {
  inside(b, ...Wst(6.52, 0, 0), () => { const L = 1.62, D = .66; W2(b, 'oak', L, .06, D, 0, .83, D / 2 + .01, { c: [.80, .58, .42], r: .012 }); for (const x of [-.74, .74]) for (const z of [.07, .60]) W2(b, 'oak', .06, .80, .06, x, .40, z, { c: OK }); W2(b, 'oak', L - .16, .13, .03, 0, .735, .62, { c: mul(OK, .9) }); W2(b, 'oak', L - .2, .025, .5, 0, .22, .33, { c: DK }); Ck.turns(b, -.50, .86, .36, .2, 1); Ck.dome(b, -.10, .86, .16, .055, .15); Ck.cog(b, -.10, .905, .16, 28, .036, {}); W2(b, 'leather', .34, .006, .28, .12, .863, .38, { c: [.3, .42, .32] }); Ck.tray(b, .42, .86, .20, .24, .16, -.1, 14, 4); Room.pliers(b, .06, .868, .52, .7, { rx: PI / 2 }); Room.calipers(b, .30, .868, .50, .4, { rx: PI / 2 }); for (let i = 0; i < 5; i++) Room.jar(b, .60 + (i % 3) * .062, .86, .10 + Math.floor(i / 3) * .07, .024, .08 + (i % 3) * .012, [[.7, .5, .2], [.4, .42, .46], [.62, .2, .14], [.75, .66, .4], [.3, .34, .42]][i], { fill: .5 }); Props.candle(b, -.26, .86, .30, .12); });
  drawn(b, Wst(6.52, 1.62, .012)); b.solid(X0 + .35, 6.52, .7, 1.66, { y0: -.1, y1: 1 }); I.spot('bench', X0 + .42, 1.0, 6.45, 'Work at the bench', 2.1); I.spot('patterns', X0 + .1, 1.62, 6.52, 'Look through the patterns', 1.9); I.spot('brass', X0 + .5, .5, 7.05, 'Roll brass', 1.6); inside(b, ...Wst(7.0, .235, 0), () => { for (const [x, R] of [[-.1, .09], [.12, .07]]) b.geo('brass', new THREE.CylinderGeometry(R, R, .10, 30), x, R, .33, { rz: PI / 2, c: BR }); });
}
// Drawings of clockwork, pinned to a wall
function drawn(b, p) { inside(b, ...p, () => { W2(b, 'oak', 1.30, .82, .02, 0, 0, .010, { c: [.66, .48, .34], r: .004 }); const r = RNG(6); [[-.42, .12, .34, .46, .05], [.02, .06, .38, .52, -.03], [.42, .14, .30, .40, .06], [-.40, -.27, .24, .18, -.05], [.44, -.24, .26, .20, .03]].forEach(([x, y, w, h, a], i) => { W2(b, 'painted', w, h, .003, x, y, .023, { rz: a, c: [.88, .84, .70], r: .001 }); for (let k = 0; k < 3; k++) { const R = Math.min(w, h) * (.12 + r() * .16), X = x + (r() - .5) * w * .4, Y = y + (r() - .5) * h * .45; b.geo('painted', new THREE.TorusGeometry(R, .0022, 5, 34), X, Y, .0255, { c: [.16, .22, .30] }); b.geo('painted', new THREE.TorusGeometry(R * .22, .0018, 5, 18), X, Y, .0255, { c: [.16, .22, .30] }); for (let q = 0; q < 4; q++) W2(b, 'painted', .0022, R * 2, .001, X, Y, .0255, { rz: q * PI / 4 + i, c: [.30, .34, .40], r: .0004 }); } b.geo('brass', new THREE.SphereGeometry(.007, 8, 6), x, y + h * .45, .028, { c: BR }); }); }); }
function jobs0(b, I) { I.jobAt9 = [0, 1, 2, 3, 4, 5].map(i => [2.05 + i * .31, .965 + .02, Z1 - .17, PI]); W2(b, 'oak', 1.98, .04, .32, 2.8, .965, Z1 - .17, { c: OK, r: .008 }); for (const x of [2.05, 3.55]) Room.bracket(b, x, .945, Z1 - .01, PI, .24); I.spot('jobs', 2.8, 1.15, Z1 - .2, 'Clocks that want mending', 2.0); }
// Later there's a table in the shop with clocks on it that nobody may buy
function showtable(b, r) { inside(b, ...Wst(6.5, 0, 0), () => { const L = 1.5; W2(b, 'oak', L, .05, .52, 0, .80, .27, { c: OK, r: .01 }); W2(b, 'cloth', L - .3, .008, .53, 0, .830, .27, { c: [.10, .20, .18], r: .003 }); for (const x of [-.66, .66]) for (const z of [.06, .48]) b.geo('oak', lathe([[0, 0], [.022, 0], [.026, .06], [.018, .10], [.028, .40], [.020, .66], [.034, .72], [.034, .78], [0, .78]], 18), x, 0, z, { c: OK }); [[-.48, .30, .13], [-.08, .38, .16], [.40, .28, .12]].forEach(([x, h, R], i) => { W2(b, 'oak', R * 2.3, h, .16, x, .835 + h / 2, .25, { c: [[.52, .32, .20], [.20, .13, .10], [.62, .44, .28]][i], r: .018 }); b.geo('oak', new THREE.CylinderGeometry(R * 1.15, R * 1.15, .16, 34, 1, false, 0, PI), x, .835 + h, .25, { rx: PI / 2, rz: 0, ry: 0, c: [[.52, .32, .20], [.20, .13, .10], [.62, .44, .28]][i] }); Ck.dial(b, x, .835 + h * .82, .334, R * .86, 1.7 + i * 3.3); for (const s of [-1, 1]) b.geo('brass', new THREE.SphereGeometry(.014, 10, 8), x + s * R, .842, .32, { c: BR }); }); }); b.solid(X0 + .28, 6.5, .56, 1.5, { y0: -.1, y1: 1 }); void r; }
// Upstairs, before anybody has been up there: a hundred broken clocks, and what pigeons leave behind
function mess(b, I, r) {
  const L = LOOKS, y = F1; for (const [x, z, a, n] of [[2.35, 4.75, .9, 0], [3.1, 5.8, 1.7, 1], [4.6, 3.3, .4, 1], [3.75, 3.5, 2, 1], [4.4, 4.5, 3.1, 1], [2.3, 5.1, 1.2, 1], [3.4, 5.0, .2, 1], [2.5, 6.4, 2.2, 1], [3.9, 6.2, 1.1, 1], [5.0, 5.7, 2.7, 1], [2.4, -1.0, .8, 1], [3.6, -.6, 2.4, 1], [4.8, -1.3, 1.7, 1], [3.0, -2.4, 2.9, 1], [4.4, -3.1, .5, 1]]) inside(b, x, y, z, a, () => { L.clocks(b, 0, 4, r); if (n) inside(b, .12, .22, .06, 1.3, () => L.clocks(b, 1, 4, r)); });
  for (const [z, x, w, h, k] of [[4.9, X0, .62, 1.75, 0], [6.0, X0, .56, 1.60, 1], [-1.6, X0, .60, 1.80, 2], [-2.8, X0, .52, 1.55, 3]]) inside(b, x + .22, y, z, PI / 2 + (r() - .5) * .3, () => { const C = mul([.42, .29, .21], .8 + r() * .5); W2(b, 'oak', w * .74, h, .26, 0, h / 2, 0, { c: C, r: .014, rz: (r() - .5) * .10 }); W2(b, 'oak', w * .9, .34, .30, 0, h - .10, .01, { c: mul(C, 1.1), r: .014, rz: (r() - .5) * .10 }); Ck.dial(b, 0, h - .10, .168, .13, r() * 12); W2(b, 'dark', w * .34, h * .4, .006, 0, h * .42, .134, { c: [.04, .035, .03], r: .001 }); });
  for (const [x, z] of [[2.2, 3.2], [2.6, 2.3], [2.1, .7], [3.0, 3.9]]) inside(b, x, y, z, x * 9, () => L.litter(b, 1, 4, r)); for (let i = 0; i < 3; i++) pigeon(b, [1.86, 1.84, 4.35][i], F1 + [1.82, 1.67, 1.05][i], [4.9, 6.0, Z1 - .10][i], [1.2, 2.2, 3.6][i]); for (let i = 0; i < 16; i++) W2(b, 'painted', .03 + r() * .03, .002, .03 + r() * .04, 2 + r() * 1.1, F1 + .003, .5 + r() * 3.4, { ry: r() * 3, c: [.80, .80, .76], r: .0008 });
  I.spot('d9:mess', 3.3, F1 + .6, 4.6, 'Look at the clocks', 2.6);
}
const pigeon = (b, x, y, z, ry) => inside(b, x, y, z, ry, () => { const c = [.36, .39, .45]; b.geo('soft', new THREE.SphereGeometry(.075, 22, 16), 0, .115, 0, { s: [.78, .82, 1.35], rx: -.32, c }); b.geo('soft', new THREE.SphereGeometry(.036, 16, 12), 0, .215, .085, { c: [.26, .30, .38] }); b.geo('soft', new THREE.CylinderGeometry(.030, .050, .09, 14), 0, .175, .070, { rx: .35, c: [.22, .40, .38] }); b.geo('painted', new THREE.ConeGeometry(.007, .03, 8), 0, .212, .13, { rx: PI / 2 + .2, c: [.30, .26, .24] }); W2(b, 'soft', .05, .012, .11, 0, .085, -.13, { rx: .25, c: [.24, .26, .31], r: .005 }); for (const s of [-1, 1]) { b.geo('soft', new THREE.SphereGeometry(.06, 16, 10), s * .042, .12, -.02, { s: [.34, .62, 1.35], rx: -.28, c: [.44, .47, .53] }); rod(b, 'painted', [[s * .022, .06, .01], [s * .022, .004, .02]], .004, { c: [.62, .24, .20], n: 1, k: 6 }); b.geo('dark', new THREE.SphereGeometry(.005, 8, 6), s * .031, .222, .10, { c: [.05, .03, .02] }); } });
// The workshop on the first floor
function work(b, I) {
  const y = F1, was = b.solid; b.solid = () => { }; try { inside(b, XM, y, Z1 - .46, PI, () => inside(b, -Ck.BENCH[0], 0, -Ck.BENCH[1], 0, () => Ck.bench(b, I))); } finally { b.solid = was; } b.solid(XM, Z1 - .46, 2.95, .8, { y0: y - .1, y1: y + 1 }); I.spot('bench', XM, y + 1.0, Z1 - .5, 'Work at the bench', 2.1); Props.put(b, 'stool2', XM, y, Z1 - 1.35, {});
  // clocks that people have brought, on two long boards
  inside(b, ...Wst(5.0, y, 0), () => { for (const h of [.98, 1.42]) { W2(b, 'oak', 1.9, .035, .30, 0, h - .018, .15, { c: OK, r: .006 }); for (const s of [-.8, .8]) Room.bracket(b, s, h - .036, .01, 0, .22); } W2(b, 'painted', .7, .16, .012, 0, 1.92, .012, { c: GRN, r: .003 }); W2(b, 'brass', .60, .010, .004, 0, 1.92, .019, { c: BR, r: .001 }); }); I.jobAt9 = [...Array(8)].map((_, i) => [X0 + .16, y + (i < 4 ? .98 : 1.42), 5.72 - (i % 4) * .48, PI / 2]); I.spot('jobs', X0 + .2, y + 1.3, 5.0, 'Clocks that want mending', 2.1);
  // the rollers for the brass
  inside(b, ...Est(4.7, y, 0), () => { W2(b, 'oak', 1.5, .06, .62, 0, .82, .33, { c: [.80, .58, .42], r: .012 }); for (const x of [-.68, .68]) for (const z of [.07, .58]) W2(b, 'oak', .06, .8, .06, x, .4, z, { c: OK }); Ck.turns(b, -.44, .85, .34, 0, 1.1); for (const s of [-1, 1]) W2(b, 'iron', .05, .34, .20, .30 + s * .20, 1.02, .32, { c: IR, r: .01 }); for (const h of [.95, 1.075]) b.geo('steel', new THREE.CylinderGeometry(.055, .055, .36, 28), .30, h, .32, { rz: PI / 2, c: [.72, .74, .78] }); rod(b, 'iron', [[.55, 1.075, .32], [.62, 1.075, .32], [.62, 1.25, .32], [.72, 1.25, .32]], .012, { c: IR }); W2(b, 'brass', .26, .006, .52, .30, 1.012, .40, { c: BR, r: .001 }); for (const [x, R] of [[-.4, .11], [-.1, .09], [.2, .10]]) b.geo('brass', new THREE.CylinderGeometry(R, R, .12, 32), x, R, .33, { rz: PI / 2, c: BR }); }); b.solid(X1 - .34, 4.7, .66, 1.55, { y0: y - .1, y1: y + 1.2 }); I.spot('brass', X1 - .4, y + 1.0, 4.7, 'Roll brass', 1.9);
  drawn(b, Wst(3.35, y + 1.55, .012)); I.spot('patterns', X0 + .1, y + 1.55, 3.35, 'Look through the patterns', 1.9); Room.rug(b, 3.6, 4.2, 1.7, 1.9, { look: 'stripe', y }); I.lantern(b, 3.6, y + 2.02, 5.2, F2 - SL, 9, { day: .4 }); I.lantern(b, 3.0, y + 2.05, -2.2, F2 - SL, 8, { day: .7 });
  for (const [z, h, R, i, t] of [[3.2, 1.95, .16, 14, 1], [6.0, 1.75, .20, 15, 0]]) wallClock(b, I, Est(z, y + h, 0), R, i, t);
}
// The bedroom under the roof
function bedroom(b, I) {
  const y = F2, D9 = has('face'); inside(b, XM, y, 5.75, PI, () => Props.bed(b, { frame: () => Fu.FRAME.panel?.(b, { wood: CL.wood, metal: IR }), quilt: [.84, .96, .90], wool: [[.14, .26, .24], [.74, .66, .46]], tim: CL.wood })); b.solid(XM, 5.75, 1.02, 2.0, { y0: y - .1, y1: y + 1 }); I.spot('bed', XM, y + .75, 5.6, 'Sleep until morning', 2.3); Room.rug(b, 2.75, 5.4, .8, 1.7, { look: 'blue', y });
  W2(b, 'oak', .40, .46, .36, 4.42, y + .23, 4.86, { c: CL.wood, r: .01 }); Props.candle(b, 4.42, y + .46, 4.86, .10); inside(b, ...Nth(3.85, y, .0), () => Fu.wardrobe(b, CL, { clothes: [[.16, .30, .28], [.40, .30, .20], [.66, .60, .46]] })); inside(b, ...Nth(2.78, y, .0), () => { Fu.wash(b, CL, { towel: [.72, .64, .52] }); b.geo('oak', new THREE.TorusGeometry(1, .13, 12, 56).scale(.130, .175, .15), 0, 1.55, .018, { c: [.62, .42, .26] }); }); I.mirrors9.push(mirror(2.78, y + 1.55, Z0 + .036, 0, .22));
  inside(b, X0 + .25, y, 2.6, PI / 2, () => { Fu.chest(b, CL, { w: 1.0 }); }); Room.rug(b, 3.0, -1.6, 1.6, 1.6, { look: 'blue', y }); if (!D9) for (const s of [-1, 1]) for (let i = 0; i < 4; i++) W2(b, 'cloth', .07, 1.15, .045, XM + s * (.68 - i * .055), y + 1.58, Z1 - .06 - (i % 2) * .03, { c: mul([.10, .20, .18], .9 + .16 * (i % 2)), r: .016 });
}
// The wall of drawers: next to the stair, on two floors and a piece of the third
function drawers(b, r) {
  const z0 = .16, z1 = 2.24, n = light() ? 12 : 16, dz = (z1 - z0) / n; for (const [y0, y1] of [[.10, F1 - SL - .12], [F1 + .10, F2 - SL - .12], [F2 + .06, F2 + KNEE - .02]]) { W2(b, 'oak', .30, y1 - y0 + .10, z1 - z0 + .08, X0 + .15, (y0 + y1) / 2, (z0 + z1) / 2, { c: DK, r: .012 }); const m = Math.round((y1 - y0) / .125), dy = (y1 - y0) / m; for (let i = 0; i < n; i++) for (let k = 0; k < m; k++) { const out = r() < .05 ? .06 + r() * .06 : 0, c = mul([[.66, .46, .31], [.60, .42, .28], [.70, .50, .34]][Math.floor(r() * 3)], .9 + r() * .2), z = z0 + (i + .5) * dz, y = y0 + k * dy; b.box('oak', X0 + .305 + out / 2, y + .008, z, .014 + out, dy - .016, dz - .016, { c }); b.geo('brass', new THREE.OctahedronGeometry(.0095, 1), X0 + .322 + out, y + dy * .42, z, { c: BR }); if ((i + k) % 3 === 0) b.box('painted', X0 + .3135 + out, y + dy * .62, z, .002, .022, .05, { c: CREAM }); } }
}
// ---------- the big clock ----------
function dialBig(b, I, x, y, z, R) {
  inside(b, x, y, z, PI, () => { // seen from behind: the numbers are the wrong way round
    b.geo('daysky', new THREE.CircleGeometry(R + .02, 60), 0, 0, -.20, { c: [1.05, 1.02, .94] }); b.geo('stone', new THREE.TorusGeometry(R + .03, .055, 10, 72), 0, 0, 0, { c: [.60, .57, .52] }); for (const [q, w] of [[R - .03, .022], [R * .70, .014]]) b.geo('iron', new THREE.TorusGeometry(q, w, 8, 72), 0, 0, -.12, { c: [.16, .16, .17] }); for (let i = 0; i < 4; i++) W2(b, 'iron', .018, R * 1.94, .018, 0, 0, -.135, { rz: i * PI / 4, c: [.18, .18, .19], r: .004 });
    const N = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'], bar = (u, a, s) => W2(b, 'iron', .026, .24, .012, u, 0, 0, { rz: a, c: [.10, .10, .11], r: .003 }); N.forEach((t, i) => { const a = i * PI / 6; inside(b, 0, 0, -.12, 0, () => { const M = b.m.clone(); b.m = M.clone().multiply(new THREE.Matrix4().makeRotationZ(a)).multiply(new THREE.Matrix4().makeTranslation(0, R * .845, 0)); let u = -t.length * .024 - (t.includes('X') || t.includes('V') ? .02 : 0); [...t].reverse().forEach(ch => { if (ch === 'I') { bar(u + .02, 0); u += .052; } else if (ch === 'V') { bar(u + .022, .22); bar(u + .072, -.22); u += .10; } else { bar(u + .05, .36); bar(u + .05, -.36); u += .11; } }); b.m = M; }); }); for (let i = 0; i < 60; i++) if (i % 5) b.geo('iron', new THREE.BoxGeometry(.008, .034, .008), Math.sin(i * PI / 30) * (R - .055), Math.cos(i * PI / 30) * (R - .055), -.12, { rz: -i * PI / 30, c: [.12, .12, .13] });
    // the frame with the wheels
    for (const s of [-1, 1]) W2(b, 'iron', .05, 1.0, .05, s * .34, -.10, .32, { c: IR, r: .008 }); W2(b, 'iron', .74, .05, .05, 0, .40, .32, { c: IR, r: .008 }); W2(b, 'iron', .74, .05, .05, 0, -.58, .32, { c: IR, r: .008 }); for (const s of [-1, 1]) rod(b, 'iron', [[s * .34, -.58, .32], [s * .34, -.80, .10], [s * .34, -.98, -.02]], .02, { c: IR }); rod(b, 'iron', [[0, 0, -.16], [0, 0, .42]], .018, { c: IR, n: 1, k: 12 });
  });
  const mk = f => { const g = new THREE.Group(), e = new b.constructor(); f(e); e.build(g, {}); I.scene.add(g); return g; }, wh = (n, R9, th, dx, dy, dz, sp) => { const g = mk(e => { Ck.cog(e, 0, 0, 0, n, R9, { th, sp: 6 }); }); g.position.set(x - dx, y + dy, z - dz); g.rotation.y = PI; return { g, sp }; }; const hand = (L, w) => mk(e => { inside(e, 0, 0, 0, 0, () => { W2(e, 'iron', w, L, .010, 0, L / 2 - .08, 0, { c: [.10, .10, .11], r: .004 }); W2(e, 'iron', w * 1.9, L * .20, .010, 0, L * .60, 0, { c: [.10, .10, .11], r: .012 }); e.geo('iron', new THREE.CylinderGeometry(.045, .045, .02, 24), 0, 0, 0, { rx: PI / 2 }); }); });
  const h = hand(R * .60, .040), m = hand(R * .86, .026); for (const [g, d] of [[h, -.135], [m, -.150]]) { g.position.set(x, y, z - d); } I.dial9 = { h, m, w: [wh(48, .28, 1.4, 0, 0, .36, .10), wh(24, .14, 1.6, .30, .28, .36, -.20), wh(30, .175, 1.6, -.32, -.30, .36, -.16), wh(12, .07, 1.8, .20, -.30, .37, .40)] };
}
// ---------- the lift ----------
function lift(b, I) {
  const [x, z, h] = LIFT, T = F2 + 2.35; for (const s of [-1, 1]) for (const e of [-1, 1]) W2(b, 'oak', .065, T, .065, x + s * (h + .03), T / 2, z + e * (h + .03), { c: DK, r: .008 }); for (const s of [-1, 1]) { W2(b, 'oak', h * 2 + .12, .08, .08, x, T, z + s * (h + .03), { c: DK }); W2(b, 'oak', .08, .08, h * 2 + .12, x + s * (h + .03), T, z, { c: DK }); } for (const y of [0, F1, F2]) for (const q of [.45, .95]) { rod(b, 'iron', [[x + h + .03, y + q, z - h], [x + h + .03, y + q, z + h]], .013, { c: IR, n: 1 }); rod(b, 'iron', [[x - h, y + q, z - h - .03], [x + h, y + q, z - h - .03]], .013, { c: IR, n: 1 }); rod(b, 'iron', [[x - h, y + q, z + h + .03], [x + h, y + q, z + h + .03]], .013, { c: IR, n: 1 }); }
  b.geo('iron', new THREE.TorusGeometry(.17, .028, 10, 40), x, T - .02, z, { c: IR }); W2(b, 'iron', .035, .035, h * 2, x, T - .02, z, { c: IR }); const mk = f => { const g = new THREE.Group(), e = new b.constructor(); f(e); e.build(g, { noCast: ['glass'] }); I.scene.add(g); return g; };
  const cage = mk(e => { W2(e, 'oak', h * 2 - .06, .05, h * 2 - .06, 0, -.02, 0, { c: OK, r: .008 }); for (const s of [-1, 1]) for (const q of [-1, 1]) W2(e, 'oak', .045, 2.0, .045, s * (h - .07), 1.0, q * (h - .07), { c: OK, r: .008 }); W2(e, 'oak', h * 2 - .06, .05, h * 2 - .06, 0, 2.02, 0, { c: OK, r: .008 }); for (const [w, d, X, Z] of [[.03, h * 2 - .16, h - .07, 0], [h * 2 - .16, .03, 0, h - .07], [h * 2 - .16, .03, 0, -h + .07]]) { W2(e, 'painted', w, .80, d, X, .46, Z, { c: GRN, r: .006 }); W2(e, 'brass', w + .015, .03, d, X, .88, Z, { c: BR, r: .006 }); } e.geo('iron', new THREE.TorusGeometry(.05, .012, 8, 22), 0, 2.09, 0, { c: IR }); }), rope = mk(e => rod(e, 'wood', [[0, 0, 0], [0, 1, 0]], .012, { c: [.56, .44, .28], n: 1, k: 6 })), wt = mk(e => { e.geo('iron', lathe([[0, 0], [.085, 0], [.095, .02], [.095, .50], [.07, .54], [.02, .57], [0, .57]], 26), 0, 0, 0, { c: IR }); rod(e, 'wood', [[0, .56, 0], [0, 6.2, 0]], .010, { c: [.56, .44, .28], n: 1, k: 6 }); });
  cage.position.set(x, 0, z); wt.position.set(x + h + .16, 0, z); I.lift9 = { cage, rope, wt, y: ride.at || 0, T }; for (const y of [0, F1, F2]) I.spot('d9:lift', x - h, y + 1.1, z, 'Take the lift', 1.8);
  for (const y of [0, F1, F2]) b.solid(x, z, h * 2 + .16, h * 2 + .16, { y0: y - .1, y1: y + 2.2 });
}
function rideSheet(I) {
  const l = lvl(I.w.pos.y), N = ['Down to the shop', 'To the workshop', 'Up to the bedroom']; P.sheet('The lift', 'It runs on the weights of the big clock', () => [P.rows(...N.map((n, i) => i === l ? null : P.row(n, null, null, btn('Go', () => { close(true); const f = l * F1; ride.on = 1; ride.y = f; ride.from = f; ride.to = i * F1; ride.t = 0; ride.yaw = I.w.yaw; I.w.vel.set(0, 0, 0); sfx('winch'); }, { pri: 1 }))).filter(Boolean)), el('div', 'acts', btn('Stay here', () => close()))], { size: 'small' });
}

// ---------- what changes: furniture, hearth, stores ----------
function goods(g, b, I) {
  const a1 = has('first'), a2 = has('roof'); I.hearth9(g, b, Est(-2.7, 0, .64)); I.cook9(b, Wst(-2.98, 0, .34), Wst(-2.24, 0, .22), { H: F1 - SL });
  { const p = Est(3.55, 0, 0); inside(b, ...p, () => { Fu.desk(b, CL); }); I.sol(p, 0, .32, 1.14, .62); I.spot('desk9', X1 - .5, .95, 3.55, 'Sit down at your desk', 1.9); const th = thingOf(); if (th) I.spot('thing9', X1 - .1, 1.75, 3.55, th.t, 2.0); }
  if (a2) { I.sol(Nth(3.85, F2, .3), 0, 0, 1.2, .6, 2); I.sol(Nth(2.78, F2, .23), 0, 0, .66, .46); I.sol([X0 + .25, F2, 2.6, PI / 2], 0, 0, 1.0, .5); I.spot('wardrobe9', 3.85, F2 + 1.2, Z0 + .5, 'Open the wardrobe', 1.9); I.spot('mirror', 2.78, F2 + 1.45, Z0 + .2, 'Look in the mirror', 1.7); }
  else { inside(b, ...Est(4.88), () => Fu.wardrobe(b, CL, { clothes: [[.16, .30, .28], [.40, .30, .20], [.66, .60, .46]] })); I.sol(Est(4.88, 0, .3), 0, 0, 1.2, .6, 2); inside(b, ...Est(5.92), () => Fu.wash(b, CL, { towel: [.72, .64, .52] })); I.sol(Est(5.92, 0, .23), 0, 0, .66, .46); I.spot('wardrobe9', X1 - .5, 1.2, 4.88, 'Open the wardrobe', 1.9); I.spot('mirror', X1 - .2, 1.5, 5.92, 'Look in the mirror', 1.7); }
  // the clocks that people have brought to be mended
  (S.clk?.jobs || []).slice(0, I.jobAt9?.length || 0).forEach((j, i) => { try { const it = j.it, w = Ck.clockMesh(it, Math.min(1, .34 / Math.max(.05, CLOCKS[it.design]?.real || .3))), [x, y, z, ry] = I.jobAt9[i]; w.position.set(x, y, z); w.rotation.y = ry + (i % 2 ? .12 : -.10); g.add(w); } catch { } });
  if (S.st.ore > 0 || Object.values(S.ore).some(q => q > 0)) { const p = store().ore, n = a1 ? 8 : 5, m = a1 ? 3 : 5, w = n * .455 + .04, H = m * .5 + .02; inside(b, ...p, () => { for (const s of [-1, 1]) W2(b, 'oak', .05, H, .44, s * w / 2, H / 2, .23, { c: DK }); for (let i = 0; i <= m; i++) W2(b, 'oak', w, .03, .44, 0, i * .5 + .012, .23, { c: OK, r: .005 }); }); I.sol(p, 0, .23, w + .05, .46, 1.4); }
}
const store = () => {
  const a1 = has('first'), y1 = a1 ? F1 : 0; return {
    coin: [[X1 - .42, 0, -1.28, -PI / 2], /* an open lid needs room behind it: .49, .60 and .75 from the wall for the three sizes */ Wst(-1.52, 0, .49), Est(-.34, 0, .60), Wst(-.44, 0, .60), Wst(4.30, 0, .75)], bars: a1 ? Wst(-1.35, F1) : Nth(2.24), gem: a1 ? Wst(-2.95, F1, .04) : Wst(5.25, 0, .04),
    ore: a1 ? Nth(XM, F1) : Wst(1.2), oreSpot: a1 ? [XM, F1 + .9, Z0 + .4] : [X0 + .4, 1.0, 1.2], oreAt: i => { const n = a1 ? 8 : 5; return [(i % n - (n - 1) / 2) * .455, .03 + Math.floor(i / n) * .5, .23, 0, .60]; },
    piece: [[...Sth(2.8, a1 ? .95 : 1.36), 1.8, !a1 && 0], [...Wst(5.05, 1.50), 1.7], [...Wst(5.05, 1.92), 1.7], [...Wst(-1.0, 1.36), 1.7], [...Wst(-1.0, 1.78), 1.7], ...(a1 ? [[...Est(-1.05, F1 + 1.0), 1.7], [...Est(-1.05, F1 + 1.42), 1.7], [...Est(-1.05, F1 + 1.84), 1.7]] : [[...Wst(-1.0, 2.18), 1.7], [...Est(-.80, 1.40), 1.5], [...Est(-.80, 1.82), 1.5]])], y1,
  };
};

// ---------- the six steps ----------
const left = () => Math.max(0, (S.clk?.fixed || 0) - (S.clk?.fx9 || 0)), need = n => ({ n, one: 'customer who owes you a favour', many: 'customers who owe you a favour', have: left, take: k => { S.clk.fx9 = (S.clk.fx9 || 0) + k; }, how: 'You get one for every clock that you mend for somebody.' });
const J = (x, y, z, kind, t, n, o = {}) => ({ at: [x, y, z, o.a ?? 0], kind, t, n, ...o }), steps = [
  { id: 'first', n: 'The first floor', look: 'Look at all the clocks', at: [2.7, F1 + 1.0, 3.6], r: 2.6, need: need(2),
    d: 'Nobody has been up here for years except the pigeons. There are a hundred broken clocks on the floor, and behind the boards there’s a window that’s almost as wide as the house. If you clear it all out, you can work up here, in proper light. The shop downstairs gets some space, and so do your stores.',
    jobs: [J(2.75, F1, 3.6, 'clocks', 'Carry the clocks downstairs', 5), J(2.2, F1, 2.3, 'litter', 'Sweep up after the pigeons', 4), J(2.2, F1, .8, 'clocks', 'Sort the clocks', 5), J(2.75, F1, 4.25, 'glass', 'Put glass in the window', 5, { a: PI })], done: ['There’s light on the first floor for the first time in years. Your bench stands at the big window, and you can see the whole square from it.', 'The pigeons sit on the roof opposite, and look offended.'] },
  { id: 'roof', n: 'A bed under the roof', look: 'Look around under the roof', at: [3.1, F2 + 1.0, 2.9], r: 2.8, need: need(2),
    d: 'Above the workshop there’s only the roof. It’s dry, and you can stand up in the middle. With new boards and a bed there, you don’t have to sleep under the counter any more. A fifth more of everything fits into your stores then.',
    jobs: [J(3.2, F2, 3.4, 'planks', 'Lay new boards', 5), J(2.7, F2, -.5, 'litter', 'Sweep the floor', 4), J(3.0, F2, 5.0, 'planks', 'Put the bed together', 5), J(4.3, F2, -1.6, 'clocks', 'Carry the last clocks out', 4)], done: ['You have a bed under the roof now, with a window at your feet.', 'When the clocks strike twelve downstairs, one after the other, you can count along up here.'] },
  { id: 'drawers', n: 'The wall of drawers', look: 'Look at the bare wall', at: [X0 + .1, 1.3, 1.6], need: need(3),
    d: 'A clock has two hundred parts, and most of yours lie about in cigar boxes. A wall of small drawers next to the stair, through all the floors, with a label on every one: then you find whatever you need without going up and down. For every clock that you mend, people pay a tenth more, because it’s ready sooner.',
    jobs: [J(2.5, 0, 1.2, 'planks', 'Build the frame', 5), J(2.45, 0, 2.7, 'planks', 'Glue the drawers', 5), J(2.45, F1, 1.2, 'planks', 'Build the frame upstairs', 5), J(2.5, F1, 2.5, 'gears', 'Sort the wheels', 5, { a: PI / 2 })], done: ['Four hundred small drawers, and a label on every third one. You’ll get to the others.', 'Your clocks are ready sooner now, and people pay you a tenth more for it.'] },
  { id: 'yard', n: 'The back door', look: 'Knock on the wall', at: [X0 + .62, 1.2, Z0 + .1], r: 2.0, need: need(3),
    d: 'Behind the kitchen there’s a small yard that belongs to the house, and no way to get there except over the wall. You break a door through, and then you have four beds of your own, and an old glasshouse.',
    jobs: [J(2.25, 0, Z0 + .55, 'rubble', 'Break through the wall', 5), J(2.9, 0, -2.6, 'planks', 'Cut the frame', 4), J(X0 + .62, 0, Z0 + .10, 'hang', 'Hang the door', 4, { cross: [0, .012, 1.0] })], done: ['The door is in. Behind it there’s a yard: four beds, brambles, and an old glasshouse that still has most of its panes.'] },
  { id: 'face', n: 'The glass clock', look: 'Look at the gable', at: [XM, F2 + 1.7, Z1 - .1], r: 3.0, need: need(4),
    d: 'The gable towards the square is made of thin boards. There’s room in it for a clock of glass, more than two metres across, with your bed right behind it. Everybody in Linden Square will look up at it, and bring you their own clocks: there’s always one more waiting for you then.',
    jobs: [J(2.7, F2, 6.5, 'glass', 'Fit the panes together', 6, { a: PI }), J(4.45, F2, 6.4, 'gears', 'Fit the wheels together', 5, { a: PI }), J(3.0, F2, 4.2, 'planks', 'Build the frame', 4), J(2.6, F2, 2.9, 'gears', 'Oil the wheels', 4, { a: PI / 2 })], done: ['The hands are moving. In the morning the sun comes through the numbers, and they walk across your blanket until about ten.', 'People in the square set their watches by you now. There’s always one more clock waiting to be mended.'] },
  { id: 'lift', n: 'The small lift', look: 'Look up at the beams', at: [LIFT[0], 1.7, LIFT[1]], need: need(5),
    d: 'The big clock has weights as heavy as you are, and they go down through the whole house once a week. That’s enough for a small lift: from the shop to the workshop to your bed, without a single stair.',
    jobs: [J(3.2, 0, -1.3, 'planks', 'Build the cage', 5), J(3.0, F1, -.7, 'planks', 'Cut through the floor', 5), J(2.9, F2, -.6, 'gears', 'Fit the pulleys', 5, { a: PI / 2 }), J(3.2, 0, .1, 'gears', 'Hang the weights', 4, { a: PI / 2 })], done: ['It creaks, it’s slow, and it smells of oil. You wouldn’t want to be without it.'] },
];

// ---------- the home ----------
let IM = null, BM = null; const M4 = new THREE.Matrix4(), Q4 = new THREE.Quaternion(), E4 = new THREE.Euler(), V4 = new THREE.Vector3(), O4 = new THREE.Vector3(1, 1, 1);
HOMES9[K] = {
  n: 'Your narrow house', sub: 'Four metres wide, and none of the clocks agree', floor, keep, hid, build, goods, store, steps, mid: [XM, 3.2, 3], dustY: .2, eye9: [2.9, F1 + 1.7, 3.3], area: 'craft', step: 'wood',
  curl: p => ride.on ? null : SP.curl(p), sun: [2.2, 10.5, 15], sw: 2.4, sunK: 6.5, hemi: 1.5, hemiN: .42, env: .95, mood: { exposure: 1.2, bloom: .08, vig: .45, sat: 1.04 }, noCast: ['daysky', 'glass'], view: 0,
  at: [4.75, 6.4, 0, -.05, 0], from: { out: [4.75, 6.6, 0, -.05, 0], door: [4.75, 6.6, 0, -.05, 0], get bed() { return has('roof') ? [2.65, 5.2, -PI / 2 + .4, -.2, F2] : [2.8, 2.72, PI, -.25, 0]; }, get mirror() { return has('roof') ? [2.78, -3.1, 0, 0, F2] : [4.6, 5.92, -PI / 2, 0, 0]; }, furnace: [3.7, -2.4, -PI / 2, -.12, 0], stove: [2.75, -2.98, PI / 2, -.42, 0], yard9: [2.3, -3.2, PI, -.05, 0], get bench() { return has('first') ? [XM, 6.1, PI, -.25, F1] : [2.7, 6.45, PI / 2, -.3, 0]; }, get jobs() { return has('first') ? [2.7, 5.0, PI / 2, -.1, F1] : [2.9, 6.5, PI, -.25, 0]; }, get wr() { return has('first') ? [2.7, -.2, 0, -.05, F1] : [4.75, 6.6, 0, -.05, 0]; } },
  board: [X0 + .012, 1.62, 2.68, PI / 2], get keeps() { return has('first') ? [X1 - .02, F1, 6.15, -PI / 2] : [X0 + .02, 0, 1.2, PI / 2]; }, get cat() { return has('roof') ? [XM + .1, F2, 6.35, PI] : [3.3, .42, 3.4, 0]; }, get form() { return has('roof') ? [4.5, F2, -2.0, -PI / 2 - .3] : [5.24, 0, 2.62, -PI / 2]; }, guest: { door: [4.75, 0, 6.75, PI], stand: [4.2, 0, 4.7] },
  use(id, I) {
    if (id === 'd9:money') { P.note('The iron door', ['It has a lock like a clock, and nobody knows any more at what time it opens.', 'Sidonie Voss at the bank knows somebody who can deal with that. It’s the fourth size of your coin storage.']); return true; }
    if (id === 'd9:mess') { P.note('A hundred broken clocks', ['The last clockmaker in this house never threw anything away. He never finished anything either, by the look of it.', 'Two pigeons are sitting on a grandfather clock, and look at you as if you should knock first.']); return true; } if (id === 'd9:lift') { ride.on || rideSheet(I); return true; } return false;
  },
  live(I, dt) {
    const p = I.w.pos, t = I.t || 0, L = I.pend9 || []; if (L.length) { if (!I.pg9) { BM ||= new THREE.MeshStandardMaterial({ color: 0xd8a850, metalness: 1, roughness: .3 }); const a = new THREE.CylinderGeometry(.003, .003, 1, 6).translate(0, -.5, 0), c = new THREE.SphereGeometry(1, 16, 10); I.pg9 = [a, c].map(q => { const m = new THREE.InstancedMesh(q, BM, L.length); m.frustumCulled = false; I.scene.add(m); return m; }); } L.forEach((q, i) => { const a = Math.sin(t * q.w + q.p) * .16; Q4.setFromEuler(E4.set(0, q.ry, 0, 'YXZ')); const e = new THREE.Quaternion().setFromAxisAngle(V4.set(0, 0, 1), a); Q4.multiply(e); M4.compose(V4.set(q.x, q.y, q.z), Q4, O4.set(1, q.l, 1)); I.pg9[0].setMatrixAt(i, M4); const s = Math.sin(a) * q.l, d = Math.cos(a) * q.l; M4.compose(V4.set(q.x + Math.cos(q.ry) * s, q.y - d, q.z - Math.sin(q.ry) * s), Q4, O4.set(q.R, q.R, q.R * .3)); I.pg9[1].setMatrixAt(i, M4); }); for (const m of I.pg9) m.instanceMatrix.needsUpdate = true; }
    const D = I.dial9; if (D) { const h = S.hour ?? 10; D.h.rotation.z = -h / 12 * TAU; D.m.rotation.z = -(h % 1) * TAU; for (const w of D.w) w.g.rotation.z += w.sp * dt; } const T = I.lift9; if (T) { if (ride.on) { ride.t += dt / (Math.abs(ride.to - ride.from) / 1.25); const k = clamp(ride.t), e = k * k * (3 - 2 * k); ride.y = ride.from + (ride.to - ride.from) * e; p.y = ride.y; if (k >= 1) { ride.on = 0; ride.at = ride.to; p.x = LIFT[0] - LIFT[2] - .46; p.y = ride.to; sfx('thud'); } T.y = ride.y; } T.cage.position.y = T.y + .02; T.rope.position.set(LIFT[0], T.y + 2.1, LIFT[1]); T.rope.scale.y = Math.max(.01, T.T - T.y - 2.1); T.wt.position.y = (F2 - T.y) * .78 + .3; }
    if (Math.random() < dt * .9) sfx('tick', .10);
  },
  leave() { ride.on = 0; ride.at = 0; },
};
void VAULT; void MATS; void toast;
