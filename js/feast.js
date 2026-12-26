// The long table in the hall of Hollin House, for the evening when everybody comes (homecoming.js): the cloth, the soup, the bread and the candles.
import { THREE, RNG, PI, TAU, clamp, lerp, smooth, noise3 } from './core.js';
import { Builder } from './world.js';
import * as Props from './props.js';
import { W2, lathe, grid, mul, DARK } from './indoors.js';

const LINEN = [.6, .57, .5], CRUST = [.72, .44, .2], POT = [.62, .4, .28];
// A round loaf with a cross cut into it, or a long one with slashes. It is darker where the oven was hotter.
function loaf(b, x, y, z, r, ry, long, sd) {
  const L = long ? 2.1 : 1, H = r * (long ? .78 : .72); b.geo('soft', grid(long ? 40 : 34, 20, (u, v) => {
    const a = u * TAU, t = v * PI / 2, R = Math.cos(t), X = Math.cos(a) * R, Z = Math.sin(a) * R, n = noise3(X * 3 + sd, Z * 3, sd) * .05; let cut = 0; if (long) for (const q of [-.55, -.18, .18, .55]) cut = Math.max(cut, smooth(.12, .02, Math.abs(X - q - Z * .25)) * smooth(.9, .4, Math.abs(Z))); else cut = Math.max(smooth(.13, .02, Math.abs(X)), smooth(.13, .02, Math.abs(Z))) * smooth(.85, .5, Math.hypot(X, Z));
    const h = Math.pow(Math.sin(t), .8), c = lerp(.62, 1.12, h) + n * 3, w = cut * .9; return [X * r * L * (1 + n), h * H * (1 - cut * .16) + .004, Z * r * (1 + n), u * 2, v, [CRUST[0] * c + w * .22, CRUST[1] * c + w * .3, CRUST[2] * c + w * .32]]; }, { loop: 1, flip: 1 }), x, y, z, { ry });
}
const bowl = (b, x, y, z, k, soup) => { b.geo('clay', lathe([[0, .003], [.036, .003], [.04, .01], [.068, .03], [.082, .056], [.084, .058], [.08, .059], [.066, .036], [0, .02]].map(p => [p[0] * k, p[1] * k]), 28), x, y, z, { c: POT }); if (soup) b.geo('clay', new THREE.CircleGeometry(.073 * k, 24), x, y + .046 * k, z, { rx: -PI / 2, c: [.78, .5, .2] }); };
const spoon = (b, x, y, z, ry) => { b.geo('wood', new THREE.SphereGeometry(.02, 12, 8), x, y + .008, z, { s: [1, .3, 1.35], ry, c: [.8, .6, .4] }); W2(b, 'wood', .009, .006, .13, x + Math.sin(ry) * .085, y + .008, z + Math.cos(ry) * .085, { ry, r: .003, c: [.8, .6, .4] }); };

export function feast() {
  const b = new Builder(), r = RNG(80), G = new THREE.Group(), L = 3.0, D = .92, T = .76, flames = [];
  for (const s of [-1, 1]) for (const x of [-1.2, 0, 1.2]) { W2(b, 'wood', .08, T - .06, .08, x, (T - .06) / 2, s * .3, { c: DARK, r: .008 }); } W2(b, 'wood', L - .1, .05, D - .1, 0, T - .03, 0, { c: DARK, r: .01 });
  // the cloth: flat on top, and in folds all the way round
  b.geo('soft', grid(30, 10, (u, v) => [(u - .5) * L, T + .002 + noise3(u * 9, v * 4, 2) * .0025, (v - .5) * D, u * 6, v * 2]), 0, 0, 0, { c: LINEN }); const P = 2 * (L + D), at = d => { d = (d % P + P) % P; if (d < L) return [d - L / 2, D / 2, 0, 1]; d -= L; if (d < D) return [L / 2, D / 2 - d, 1, 0]; d -= D; if (d < L) return [L / 2 - d, -D / 2, 0, -1]; return [-L / 2, d - L - D / 2, -1, 0]; };
  b.geo('soft', grid(210, 9, (u, v) => { const d = u * P, [x, z, nx, nz] = at(d), k = smooth(0, .5, v), w = k * (.018 + .022 * Math.sin(d * 13 + noise3(d, 0, 4) * 3) + .012 * Math.sin(d * 29)), corner = k * .03; return [x + nx * (w + corner), T + .002 - v * (.27 + .02 * noise3(d * 2, 1, 7)), z + nz * (w + corner), d * 2, v * .6, .86 + w * 5]; }, { exact: 1 }), 0, 0, 0, { c: LINEN });
  const y = T + .005;
  // two pots of soup, one at each end, and a ladle in each
  for (const s of [-1, 1]) { const x = s * .92; b.geo('iron', lathe([[0, .012], [.1, .01], [.15, .05], [.165, .12], [.155, .18], [.165, .186], [.158, .192], [.146, .18], [.15, .12], [0, .1]], 34), x, y, 0, { c: [.5, .48, .46] }); b.geo('clay', new THREE.CircleGeometry(.149, 34), x, y + .158, 0, { rx: -PI / 2, c: [.8, .5, .2] }); for (let i = 0; i < 9; i++) { const a = r() * TAU, q = r() * .11; b.geo('soft', new THREE.SphereGeometry(.011 + r() * .008, 8, 6), x + Math.cos(a) * q, y + .158, Math.sin(a) * q, { s: [1, .5, 1], c: i % 3 ? [.85, .45, .16] : [.4, .56, .22] }); } W2(b, 'wood', .016, .3, .012, x + s * .075, y + .29, .03, { rz: -s * .5, r: .005, c: [.7, .5, .32] }); for (const q of [-1, 1]) b.geo('iron', new THREE.TorusGeometry(.03, .006, 8, 16, PI), x, y + .15, q * .162, { rx: q * PI / 2, c: [.45, .43, .42] }); }
  // bread
  for (const [x, z, R, a, lg] of [[-.42, -.2, .105, .4, 0], [-.2, -.24, .098, 1.1, 0], [-.31, -.03, .1, 0, 0], [.42, .22, .07, .5, 1], [.38, .06, .068, .32, 1], [.62, -.27, .1, 2, 0]]) loaf(b, x, y, z, R, a, lg, x * 9 + 3); b.geo('wood', new THREE.BoxGeometry(.44, .02, .26), -.02, y + .01, .27, { ry: .14, c: [.72, .52, .34] });
  { const x = -.1, z = .26; loaf(b, x, y + .02, z, .085, .3, 0, 5); for (let i = 0; i < 4; i++) b.geo('soft', new THREE.CylinderGeometry(.062, .066, .014, 20), x + .13 + i * .021, y + .035 + i * .002, z - .01 + i * .006, { rz: PI / 2 - .55, ry: .2, s: [1, 1, .82], c: [.95, .84, .62] }); }
  // cheese with a wedge gone, apples in a dish
  b.geo('wax', new THREE.CylinderGeometry(.11, .112, .07, 40, 1, false, .6, TAU - .8), .16, y + .037, -.26, { c: [.95, .76, .36] }); for (const a of [.6, .6 + TAU - .8]) b.geo('soft', new THREE.PlaneGeometry(.11, .07), .16 + Math.sin(a) * .055, y + .037, -.26 + Math.cos(a) * .055, { ry: a - PI / 2 + (a > 3 ? PI : 0), c: [1, .88, .56] });
  b.geo('clay', lathe([[0, .004], [.07, .004], [.13, .035], [.16, .05], [.162, .056], [.13, .044], [.07, .014], [0, .012]], 34), -.62, y, .17, { c: [.7, .74, .72] }); for (let i = 0; i < 8; i++) { const a = i / 7 * TAU, q = i < 7 ? .075 : 0; b.geo('wax', lathe([[0, .006], [.018, .001], [.034, .016], [.037, .034], [.028, .055], [.012, .062], [0, .052]], 16), -.62 + Math.cos(a) * q, y + (i < 7 ? .018 : .058), .17 + Math.sin(a) * q, { ry: a, rz: (r() - .5) * .5, c: i % 3 ? [.78, .16, .1] : [.7, .62, .2] }); }
  // bowls, spoons and mugs along both sides
  for (const s of [-1, 1]) for (const [i, x] of [-1.3, -.66, -.18, .3, .72, 1.28].entries()) { if (s > 0 && (i === 2 || i === 3)) continue; const X = x + (r() - .5) * .08, Z = s * (.36 + r() * .03); bowl(b, X, y, Z, .92, (i + s) % 3 > 0); spoon(b, X + .1, y, Z - .03, s * .4 + r()); if (i % 2) Props.mug(b, X - .13, y, Z - s * .05, [[.55, .4, .3], [.4, .5, .52], [.78, .7, .56]][i % 3], { ry: r() * 6 }); }
  // candles down the middle, and a jug with holly in it
  for (const [i, x] of [-1.28, -.05, 1.28].entries()) { const h = .1 + .03 * (i % 2); Props.candle(b, x, y, -.02, h, { seed: i + 2, ry: i }); flames.push([x, y + .022 + h, -.02]); }
  b.geo('clay', lathe([[0, .003], [.045, .003], [.06, .04], [.055, .1], [.036, .14], [.042, .17], [.037, .172], [.031, .14], [0, .13]], 30), .16, y, .02, { c: [.36, .46, .56] }); for (let i = 0; i < 26; i++) { const a = r() * TAU, e = .25 + r() * .9, l = .1 + r() * .11, X = .16 + Math.cos(a) * Math.sin(e) * l, Y = y + .16 + Math.cos(e) * l, Z = .02 + Math.sin(a) * Math.sin(e) * l; b.geo('soft', grid(6, 2, (u, v) => { const w = (v - .5) * .034 * Math.sin(PI * clamp(u * .94 + .03)) * (1 + .45 * Math.sin(u * 22)); return [w, u * .075, .012 * Math.sin(u * 3) + Math.abs(v - .5) * .012, u, v]; }), X, Y - .03, Z, { ry: -a + PI / 2, rx: -e * .8, c: mul([.12, .3, .13], .8 + r() * .6), ds: 1 }); if (i % 3 === 0) b.geo('wax', new THREE.SphereGeometry(.0085, 10, 8), X, Y, Z, { c: [.8, .08, .06] }); }
  b.build(G, {}); G.userData.fl = flames.map(([x, Y, z]) => { const f = Props.FLAME(); f.position.set(x, Y, z); f.scale.setScalar(1.5); G.add(f); return f; }); G.userData.box = [L, D]; void lerp; return G;
}