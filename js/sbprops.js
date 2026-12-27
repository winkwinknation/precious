// The things that the clues of the Second Book hang on: a board with keys, a drying rack, a basket with rolls, a coil of rope, a hole in a wall, a loose floorboard.
// Each of them is built around its own place (lookat.js puts it there), with the front along local z.
import { THREE, V3, PI, TAU, RNG, lerp, noise3 } from './core.js';
import { light } from './tex.js';
import { grid, rbox } from './props.js';
import * as Room from './room.js';
import { rod, inside, W2 } from './room.js';
import { GREY, flatGlove, waxStump, MARKS, markMat } from './sbkit.js';

const mul = (c, k) => c.map(v => v * k), IR = [.80, .74, .68];
// a key that hangs from a nail at 0, 0
function key(b, x, y, z, k, seed, c = IR) {
  const r = RNG(seed), t = (r() - .5) * .16, L = .085 * k, R = .017 * k, w = .0038 * k; inside(b, x, y, z, 0, () => { b.geo('iron', new THREE.SphereGeometry(.0048, 7, 5), 0, .001, .006, { c: [.4, .36, .32] }); const p = (u, v) => [u * Math.cos(t) - v * Math.sin(t), u * Math.sin(t) + v * Math.cos(t), .006]; b.geo('iron', new THREE.TorusGeometry(R, w * .8, 5, light() ? 10 : 18), ...p(0, -R + .003), { c }); rod(b, 'iron', [p(0, -R * 2), p(0, -R * 2 - L)], w, { n: 1, k: 6, c }); for (let i = 0; i < 2; i++) { const q = p(.009 * k, -R * 2 - L + .008 * k + i * .013 * k); W2(b, 'iron', .017 * k, .007 * k, .004 * k, q[0], q[1], q[2], { c, r: .001 }); } });
}
// eighteen keys on a board in the chapel, and one that has a nail of its own
export function keyBoard(b) {
  const r = RNG(12), oak = [.88, .66, .47]; W2(b, 'oak', .80, .56, .024, 0, 0, .012, { c: oak, r: .006 }); for (const s of [-1, 1]) { W2(b, 'oak', .84, .036, .034, 0, s * .28, .017, { c: mul(oak, .8), r: .006 }); W2(b, 'oak', .036, .60, .034, s * .41, 0, .017, { c: mul(oak, .8), r: .006 }); }
  for (let j = 0; j < 3; j++) for (let i = 0; i < 6; i++) key(b, -.32 + i * .128, .215 - j * .175, .026, .8 + r() * .5, j * 6 + i + 2, r() < .25 ? [.66, .52, .30] : mul(IR, .8 + r() * .5));
  key(b, .62, .10, .004, .85, 91, [.66, .62, .58]); for (let i = 0; i < 7; i++) b.geo('wax', new THREE.SphereGeometry(.006 + r() * .006, 8, 6), .60 + (r() - .5) * .20, -.20 - r() * .24, .002, { s: [1, 1.2 + r() * 1.6, .35] });
}
// bandages and towels in front of the fire, and a pair of gloves between them
export function rack(b) {
  const c = [.74, .60, .44], W = .92, r = RNG(4); for (const s of [-1, 1]) { rod(b, 'oak', [[s * W / 2, 0, -.26], [s * W / 2, .98, .10]], .013, { n: 1, k: 6, c }); rod(b, 'oak', [[s * W / 2, 0, .30], [s * W / 2, .98, -.10]], .013, { n: 1, k: 6, c }); rod(b, 'oak', [[s * W / 2, .30, -.15], [s * W / 2, .30, .18]], .009, { n: 1, k: 6, c }); }
  const bar = (y, z) => rod(b, 'oak', [[-W / 2 - .03, y, z], [W / 2 + .03, y, z]], .010, { n: 1, k: 6, c }); bar(.97, .10); bar(.97, -.10); bar(.97, 0); bar(.56, .14); bar(.56, -.11);
  // a cloth over a bar: down in front and down behind, with folds
  const hang = (x, y, z, w, f, k, col, sd) => b.geo('soft', grid(light() ? 10 : 22, light() ? 8 : 18, (u, v) => { const t = v * (f + k) - f, a = Math.max(-1, Math.min(1, t / .02)), d = Math.abs(t), X = (u - .5) * w, F = (.010 * Math.sin(X * 34 + sd) + .012 * noise3(X * 6, d * 5, sd)) * Math.min(1, d * 6); return [x + X * (1 - .05 * d), y + .014 - Math.max(0, d - .015), z - a * (.013 + d * .02) + F, u, v, .86 + .14 * Math.cos(X * 34 + sd)]; }, { exact: 1 }), 0, 0, 0, { c: col, uvs: [w * 2, 1], ds: 1 });
  hang(-.27, .56, .14, .30, .34, .26, [.94, .92, .86], 1); hang(.22, .56, .14, .36, .40, .30, [.80, .86, .90], 4); hang(-.30, .97, .10, .20, .30, .10, [.95, .92, .84], 7); hang(.34, .97, .10, .15, .36, .10, [.96, .93, .86], 9);
  // the gloves lie flat on top
  for (const s of [-1, 1]) flatGlove(b, .02 + s * .075, .982, .02, s * .14, GREY, { m: s < 0 ? 1 : 0, v: s < 0 ? 0 : 1 }); for (let i = 0; i < 4; i++) rod(b, 'soft', [[.20 + i * .012, .985, -.02], [.27 + i * .01, .992, .03 + i * .01]], .0035, { n: 1, k: 5, c: [.56, .50, .70] }); void r;
}
// eight rolls, each of them with a mark
export function rolls(b) {
  Room.basket(b, 0, 0, 0, .21, .17); b.geo('soft', grid(14, 14, (u, v) => { const a = u * TAU, q = v * .235; return [Math.cos(a) * q, .125 + .055 * v * v + .010 * noise3(Math.cos(a) * 4, v * 5, 2) + (v > .9 ? .012 : 0), Math.sin(a) * q, u * 3, v, .8 + .2 * v]; }, { exact: 1, flip: 1 }), 0, 0, 0, { c: [.94, .90, .82], ds: 1 });
  for (let i = 0; i < 8; i++) { const a = i / 7 * TAU, q = i === 7 ? 0 : .125, y = i === 7 ? .205 : .172; inside(b, Math.cos(a) * q, y, Math.sin(a) * q, i * 1.7, () => { b.geo('soft', new THREE.SphereGeometry(.052, light() ? 10 : 18, light() ? 8 : 12), 0, 0, 0, { s: [1, .66, 1], c: [.80 - i % 3 * .05, .54 - i % 3 * .04, .28] }); b.geo(markMat(MARKS[i]), new THREE.CircleGeometry(.021, 16), 0, .0345, 0, { rx: -PI / 2 }); }); }
}
// thin rope with a knot at every yard
export function coil(b) { for (let j = 0; j < 2; j++) Room.rope(b, 0, j * .10, 0, .23 - j * .012, 6); for (let i = 0; i < 9; i++) { const a = i * 2.4, q = .23 - (i % 3) * .012; b.geo('soft', new THREE.SphereGeometry(.021, 8, 6), Math.cos(a) * q, .02 + (i % 6) * .034, Math.sin(a) * q, { c: [.62, .48, .30] }); } rod(b, 'soft', [[.20, .02, .08], [.34, .012, .16], [.42, .012, .06], [.56, .012, .12]], .011, { n: light() ? 8 : 18, k: 6, c: [.68, .54, .35] }); }
// one stone is missing. The wall is behind it, at local z = 0, and everybody looks along z
export function wallHole(b) {
  const st = [.80, .74, .64], r = RNG(8); inside(b, 0, 0, 0, PI, () => { b.geo('hole', new THREE.PlaneGeometry(.36, .25), 0, 0, .012); for (const [w, h, x, y] of [[.46, .09, .01, .165], [.42, .08, -.02, -.165], [.09, .27, -.22, 0], [.10, .25, .23, .01]]) b.geo('dress', rbox(w, h, .09, .018, 1), x, y, -.006, { c: mul(st, .86 + r() * .24), uvs: [.4, .4] }); b.geo('soft', grid(12, 6, (u, v) => { const X = (u - .5) * .34; return [X, -.112 + .008 * noise3(X * 20, v * 4, 1) - Math.max(0, v - .7) * .16 * (1 + .3 * Math.sin(X * 20)), .014 + v * .035, u, v, .5 + .5 * v]; }, { exact: 1, flip: 1 }), 0, 0, 0, { c: [.92, .90, .84], ds: 1 }); });
}
// st: 0 a board that somebody has taken out before, 1 the hole under it with the box
export function boards(b, st) {
  const c = [.44, .31, .22]; if (!st) { b.geo('oak', rbox(.62, .022, .15, .004, 1), 0, .012, 0, { rz: .012, c: mul(c, 1.18), uvs: [.8, .3] }); for (const s of [-1, 1]) { b.box('hole', s * .316, .002, 0, .010, .004, .16); for (const q of [-1, 1]) b.geo('iron', new THREE.SphereGeometry(.0065, 7, 5), s * .28, .024, q * .045, { c: [.42, .38, .34] }); } b.box('hole', 0, .002, .082, .64, .004, .010); b.box('hole', 0, .002, -.082, .64, .004, .010); return; }
  b.geo('oak', rbox(.62, .022, .15, .004, 1), .05, .012, .34, { ry: .16, c: mul(c, 1.18), uvs: [.8, .3] }); b.box('hole', 0, .003, 0, .66, .006, .30); for (const s of [-1, 1]) { W2(b, 'oak', .68, .016, .018, 0, .008, s * .155, { c: mul(c, .7), r: .003 }); W2(b, 'oak', .018, .016, .32, s * .335, .008, 0, { c: mul(c, .7), r: .003 }); }
  // black wood, and a hollow with nine sides in the lid
  W2(b, 'oak', .34, .09, .22, 0, .045, 0, { c: [.115, .10, .095], r: .008 }); W2(b, 'oak', .36, .022, .24, 0, .100, 0, { c: [.15, .13, .12], r: .006 }); b.geo('hole', new THREE.CylinderGeometry(.030, .030, .003, 9), 0, .112, 0); b.geo('brass', new THREE.TorusGeometry(.034, .004, 6, 9), 0, .112, 0, { rx: PI / 2 }); for (const s of [-1, 1]) for (const q of [-1, 1]) W2(b, 'brass', .040, .024, .040, s * .162, .101, q * .102, { r: .004 });
}
void lerp; void waxStump;
// Pip's kite, upside down: its copper tail has wound itself round a hook in the city wall. y = 0 is the ground, the wall is .2 behind
export function kite(b) {
  const red = [.62, .13, .10], cream = [.88, .80, .62], blue = [.16, .28, .46], tube = (m, P, r, c, n = 24) => b.geo(m, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => V3(...p))), n, r, 7), 0, 0, 0, { c, uvs: [.3, .1] });
  const L = .64, half = v => v < .37 ? .33 * v / .37 : .33 * (1 - v) / .63, wave = (X, v) => .05 * Math.cos(X * 4.6) * Math.sin(v * PI) + .006 * noise3(X * 14, v * 11, 2), T = (x, y, z) => { const a = .16; return [x * Math.cos(a) - (y - 2.74) * Math.sin(a), 2.74 + x * Math.sin(a) + (y - 2.74) * Math.cos(a), z]; };
  const at = (u, v) => { const X = (u - .5) * 2 * half(v); return T(X, 2.74 - (1 - v) * (L + .24), -.09 + wave(X, v)); };
  for (const [u0, u1, v0, v1, c] of [[0, .5, 0, .37, red], [.5, 1, 0, .37, cream], [0, .5, .37, 1, cream], [.5, 1, .37, 1, red]]) b.geo('soft', grid(10, 12, (u, v) => { const U = u0 + (u1 - u0) * u, W = v0 + (v1 - v0) * v; return [...at(U, W), U * .7, W, .86 + .14 * Math.sin(W * PI)]; }, { exact: 1, flip: 1 }), 0, 0, 0, { c, ds: 1 });
  const lift = (p, k = .008) => [p[0], p[1], p[2] + k]; tube('beam', [0, .25, .5, .75, 1].map(v => lift(at(.5, v))), .0065, [.86, .66, .42]); tube('beam', [0, .25, .5, .75, 1].map(u => lift(at(u, .37), .012)), .006, [.86, .66, .42]);
  for (const e of [[0, .37], [1, .37], [.5, 0], [.5, 1]]) b.geo('soft', new THREE.SphereGeometry(.014, 8, 6), ...lift(at(...e)), { c: blue });
  // the hook, with the wire three times round it
  b.geo('iron', rbox(.085, .085, .03, .008, 1), 0, 3.05, -.185, { uvs: [.2, .2] }); tube('iron', [[0, 3.05, -.2], [0, 3.05, -.08], [0, 3.045, 0], [0, 3.06, .045], [0, 3.10, .055]], .0115, [.9, .9, .9]);
  const W = [T(0, 2.74, -.085)]; for (let i = 0; i <= 30; i++) { const a = i / 30 * TAU * 3 + PI, r = .019; W.push([Math.cos(a) * r, 3.05 + Math.sin(a) * r, -.075 + i / 30 * .05]); } W.push([.05, 2.99, -.03], [.13, 2.84, -.05], [.22, 2.60, -.08], [.235, 2.36, -.095], [.30, 2.14, -.09], [.285, 1.94, -.10]);
  const C = new THREE.CatmullRomCurve3(W.map(p => V3(...p))), N = 9; for (let i = 0; i < N; i++) { const P = []; for (let k = 0; k <= 8; k++) P.push(C.getPoint((i + k / 8) / N).toArray()); tube('copper', P, .0062, i % 3 === 1 ? [.10, .08, .07] : [1, .82, .66], 40); }
  for (const [t, c] of [[.80, red], [.89, cream], [.985, blue]]) { const p = C.getPoint(t); for (const s of [-1, 1]) b.geo('soft', grid(5, 4, (u, v) => [p.x + s * u * .062, p.y + (v - .5) * (.018 + u * .058) - u * .012, p.z + .012 + .012 * Math.sin(u * 3), u * .1, v * .1, .8 + .2 * u], { exact: 1, flip: s > 0 }), 0, 0, 0, { c, ds: 1 }); b.geo('soft', new THREE.SphereGeometry(.012, 7, 5), p.x, p.y, p.z + .012, { c }); }
  const s = at(.5, .37); tube('soft', [lift(s, .02), [s[0] + .03, s[1] - .35, s[2] + .03], [s[0] - .02, s[1] - .72, s[2] - .02], [s[0] + .03, s[1] - 1.02, s[2] - .03]], .0032, [.92, .9, .84]);
}
