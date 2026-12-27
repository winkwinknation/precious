// The house without a number, on the terrace to the right of the big stairs. And drain(): takes the colour out of something that is standing there, and lets it come back.
import { THREE, V3, RNG, PI, TAU, lerp, noise3 } from './core.js';
import { light } from './tex.js';
import { MATS, defMat } from './world.js';
import { grid, rbox } from './props.js';
import { rod, inside } from './room.js';
import { turn as lathe } from './town.js';
import * as To from './town.js';
import * as Gr from './green.js';
import { mass, tall } from './build.js';
import { own } from './roadkit.js';
import { W2 } from './indoors.js';

const mul = (c, k) => c.map(v => v * k), STONE = [1.0, .93, .80], TRIM = [1.06, 1.0, .90], BLUE = [.10, .24, .42], POTC = [.80, .42, .28];
// ---------- colour that comes and goes ----------
// k.value: 1 no colour, 0 all of it. The materials are copied, so that nothing else in the room changes
export function drain(root, k, only) {
  const M = new Map(); root.traverse(o => { if (!o.isMesh) return; const f = m => { if (!m || m.isShaderMaterial || only && !only(m, o)) return m; if (M.has(m)) return M.get(m); const n = m.clone(), was = m.onBeforeCompile, key = m.customProgramCacheKey?.bind(m); n.onBeforeCompile = (s, r) => { was?.call(m, s, r); s.uniforms.uDrain = k; s.fragmentShader = s.fragmentShader.replace('void main() {', 'uniform float uDrain;\nvoid main() {').replace('#include <tonemapping_fragment>', '{float dY=dot(gl_FragColor.rgb,vec3(.21,.72,.07));gl_FragColor.rgb=mix(gl_FragColor.rgb,vec3(.97,1.,1.03)*dY,uDrain);}\n#include <tonemapping_fragment>'); }; n.customProgramCacheKey = () => (key?.() || '') + '|drain'; n.userData = m.userData; M.set(m, n); return n; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); }); return root;
}

// ---------- where it stands ----------
export const AT = [39.7, 13, -120.6], SIZE = { w: 13.2, d: 9.4, h: 13.2 };
// from the house to the town: x to the right when you stand in front of it and look at it, z towards you
export const spot = (x, y, z) => [AT[0] - z, AT[1] + y, AT[2] + x];
export const DOOR = spot(0, 1.9, SIZE.d / 2 + .1), POST = spot(2.45, 1.40, SIZE.d / 2 + 1.05), BUTT = spot(-2.25, 1.0, SIZE.d / 2 + .75), POTS = [...Array(5)].map((_, i) => spot(-6.05 + i * .62, .82, SIZE.d / 2 + .46)), FRONT = [AT[0] - SIZE.d / 2 - 4.6, AT[2], -PI / 2];
export const SOLID = [{ x: AT[0], z: AT[2], hx: SIZE.d / 2 + .1, hz: SIZE.w / 2 + .1 }, (([x, , z]) => ({ x, z, hx: 1.05, hz: 1.75 }))(spot(0, 0, SIZE.d / 2 + .9)), (([x, , z]) => ({ x, z, hx: .42, hz: .42 }))(spot(-2.25, 0, SIZE.d / 2 + .75)), (([x, , z]) => ({ x, z, hx: .34, hz: 1.7 }))(spot(-4.81, 0, SIZE.d / 2 + .42)), (([x, , z]) => ({ x, z, hx: .24, hz: .28 }))(spot(2.45, 0, SIZE.d / 2 + 1.05))];
export function front() {
  if (!MATS.gwater) defMat('gwater', new THREE.MeshStandardMaterial({ color: 0x1b2a30, roughness: .04, metalness: .2, envMapIntensity: 2.2 })); const { w, d, h } = SIZE, D = d / 2, r = RNG(1111), K = { r, g: 'ashlar' }, lo = light();
  const g = own(b => {
    To.townMats(b); mass(b, r, 'ashlar', w, h, d, STONE, { e: TRIM, bands: [4.65, 8.75], pl: .7 });
    // windows on all four sides. Nobody ever lights a lamp behind them
    const X = [-5.1, -2.72, 0, 2.72, 5.1], face = (W, xs, f) => { for (const x of xs) { if (f && Math.abs(x) < 1) { } else tall(b, K, x, 1.25, W, 1.22, 2.55, 0, { c: TRIM }); tall(b, K, x, 5.25, W, 1.22, 2.65, 0, { c: TRIM }); tall(b, K, x, 9.35, W, 1.14, 2.2, 0, { c: TRIM }); } };
    face(D, X, 1); inside(b, 0, 0, 0, PI, () => face(D, X)); for (const s of [-1, 1]) inside(b, 0, 0, 0, s * PI / 2, () => face(w / 2, [-2.6, 0, 2.6]));
    // three steps, two pairs of columns, and a balcony on top of them
    for (let i = 0; i < 3; i++) To.slab(b, 0, i * .21 - (i ? 0 : .2), D + 1.0 - i * .30, 3.5 - i * .34, i ? .21 : .41, 2.0 - i * .60 + (i === 2 ? .3 : 0), mul(TRIM, .82 + i * .04));
    for (const s of [-1, 1]) { for (const z of [D + .28, D + 1.18]) b.geo('dress', lathe([[.24, 0], [.24, .10], [.20, .14], [.21, .20], [.17, .26], [.165, 1.6], [.145, 2.86], [.17, 2.90], [.17, 2.96], [.22, 3.02], [.22, 3.10], [0, 3.10]], lo ? 12 : 22), s * 1.36, .62, z, { c: TRIM }); }
    W2(b, 'dress', 3.35, .30, 1.42, 0, 3.87, D + .68, { c: TRIM, r: .02 }); W2(b, 'dress', 3.60, .12, 1.60, 0, 4.08, D + .74, { c: mul(TRIM, 1.03), r: .02 }); { const y = 4.14, B = (x, z) => b.geo('dress', lathe([[.055, 0], [.055, .05], [.03, .10], [.06, .24], [.028, .44], [.05, .50], [0, .50]], lo ? 7 : 10), x, y, z, { c: TRIM }); for (let i = 0; i < 12; i++) B(-1.55 + i * .282, D + 1.42); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) B(s * 1.62, D + .28 + i * .30); W2(b, 'dress', 3.44, .10, .17, 0, y + .55, D + 1.42, { c: TRIM, r: .012 }); for (const s of [-1, 1]) W2(b, 'dress', .17, .10, 1.36, s * 1.62, y + .55, D + .74, { c: TRIM, r: .012 }); }
    // the door: two leaves, a fanlight, and no handle anywhere
    W2(b, 'hole', 1.86, 3.10, .04, 0, 2.17, D + .02, {}); for (const s of [-1, 1]) { W2(b, 'painted', .86, 2.42, .09, s * .435, 1.84, D + .06, { c: BLUE, r: .008 }); for (const [y, H] of [[1.16, .72], [2.22, 1.10]]) { W2(b, 'painted', .60, H, .04, s * .435, y, D + .115, { c: mul(BLUE, 1.25), r: .014 }); W2(b, 'painted', .44, H - .16, .03, s * .435, y, D + .135, { c: mul(BLUE, .92), r: .012 }); } } W2(b, 'painted', 1.80, .10, .12, 0, 3.10, D + .07, { c: mul(BLUE, .9), r: .01 }); To.pane(b, 0, 3.15, D + .06, 1.66, .52, 0, 0, .3, {}); for (const x of [-.42, 0, .42]) W2(b, 'painted', .035, .54, .05, x, 3.40, D + .08, { c: BLUE });
    for (const s of [-1, 1]) W2(b, 'dress', .24, 3.22, .20, s * 1.04, 2.22, D + .08, { c: TRIM, r: .016 }); W2(b, 'dress', 2.44, .26, .24, 0, 3.80, D + .10, { c: TRIM, r: .02 });
    // the letter box, which has not been emptied for forty years
    inside(b, 2.45, 1.30, D + .95, 0, () => { To.slab(b, 0, -1.32, .10, .46, .16, .34, TRIM); W2(b, 'iron', .10, 1.0, .10, 0, -.72, .10, { r: .02 }); W2(b, 'brass', .40, .52, .20, 0, 0, .10, { r: .03, c: [.9, .78, .5] }); W2(b, 'brass', .46, .05, .26, 0, .27, .12, { r: .015 }); W2(b, 'hole', .30, .035, .02, 0, .15, .202, {}); for (let i = 0; i < 6; i++) { const a = (i - 2.5) * .13; b.geo('page', rbox(.20, .13, .006, .002, 1), (i - 2.5) * .035, .20 + (i % 3) * .018, .225 + (i % 2) * .02, { rz: a, rx: -.35 - (i % 3) * .14, c: [[1, .96, .86], [.96, .90, .76], [.86, .92, .98]][i % 3] }); } });
    // the rain barrel
    inside(b, -2.25, 0, D + .75, 0, () => { b.geo('oak', lathe([[0, .04], [.30, .04], [.36, .30], [.385, .52], [.36, .78], [.315, 1.0], [.285, 1.0], [.30, .88], [.30, .84]], lo ? 14 : 24), 0, 0, 0, { c: [.62, .46, .32], ds: 1 }); for (const [y, R] of [[.16, .335], [.40, .382], [.66, .380], [.92, .335]]) b.geo('iron', new THREE.TorusGeometry(R, .014, 6, lo ? 18 : 30), 0, y, 0, { rx: PI / 2, s: [1, 1, 1.9] }); b.geo('gwater', new THREE.CircleGeometry(.30, 26), 0, .90, 0, { rx: -PI / 2 }); rod(b, 'lead', [[-.10, 13.0, -.62], [-.10, 1.75, -.62], [-.06, 1.45, -.48], [0, 1.22, -.16]], .055, { n: lo ? 8 : 20, k: 8 }); });
    // five flower pots on a stone bench
    inside(b, -4.81, 0, D + .42, 0, () => { To.slab(b, 0, .36, 0, 3.3, .12, .52, TRIM); for (const s of [-1, 1]) To.slab(b, s * 1.25, -.05, 0, .26, .42, .40, mul(TRIM, .9)); for (let i = 0; i < 5; i++) { const x = (i - 2) * .62; b.geo('brick', lathe([[0, 0], [.105, 0], [.145, .20], [.165, .20], [.168, .255], [.140, .255], [.130, .22], [0, .215]], lo ? 12 : 20), x, .48, .04, { c: mul(POTC, .9 + (i * 7 % 4) * .06) }); const n = lo ? 2 : 4; for (let j = 0; j < n; j++) Gr.card(b, 'pot' + (1 + (i + j) % 3), x, .66, .04, { s: .62, ry: j * PI / n + i, flip: j % 2, c: [.72, .72, .66], n: [0, .85, .5] }); } });
    // the roof: slate up to a flat top with an iron rail, and four chimneys that never smoke
    { const y0 = h - .02, H = 2.7, e = .30, a = w / 2 + e, c = D + e, a1 = w / 2 - 1.7, c1 = D - 1.7, q = (A, B, C, E, L) => { const n = lo ? 5 : 11; for (let j = 0; j < n; j++) { const t0 = j / n, t1 = (j + 1) / n, P = (p, t, o) => [lerp(p[0][0], p[1][0], t) + 0, lerp(y0, y0 + H, t) + o, lerp(p[0][1], p[1][1], t)], k = .84 + .24 * noise3(j * .8, L, 2); b.quad('slate', P(A, t0, .05), P(B, t0, .05), P(B, t1, 0), P(A, t1, 0), { c: mul([.86, .88, .94], k), uv: [[0, t0 * 1.2], [L / 3, t0 * 1.2], [L / 3, t1 * 1.2], [0, t1 * 1.2]] }); } void C; void E; };
      q([[-a, c], [-a1, c1]], [[a, c], [a1, c1]], 0, 0, w); q([[a, -c], [a1, -c1]], [[-a, -c], [-a1, -c1]], 0, 0, w); q([[a, c], [a1, c1]], [[a, -c], [a1, -c1]], 0, 0, d); q([[-a, -c], [-a1, -c1]], [[-a, c], [-a1, c1]], 0, 0, d); W2(b, 'lead', a1 * 2 + .3, .14, c1 * 2 + .3, 0, y0 + H + .03, 0, { r: .03 }); for (const s of [-1, 1]) for (const t of [-1, 1]) rod(b, 'lead', [[s * a, y0 + .06, t * c], [s * a1, y0 + H + .06, t * c1]], .075, { n: 1, k: 7 });
      const y1 = y0 + H + .10; for (const [x0, z0, x1, z1, n] of [[-a1, c1, a1, c1, 30], [-a1, -c1, a1, -c1, 30], [-a1, -c1, -a1, c1, 18], [a1, -c1, a1, c1, 18]]) { rod(b, 'iron', [[x0, y1 + .30, z0], [x1, y1 + .30, z1]], .018, { n: 1, k: 5 }); if (!lo) for (let i = 0; i <= n; i++) { const x = lerp(x0, x1, i / n), z = lerp(z0, z1, i / n); rod(b, 'iron', [[x, y1, z], [x, y1 + .46, z]], .010, { n: 1, k: 4 }); } }
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) To.stack(b, K, sx * (w / 2 - 1.15), sz * 1.5, h, h + 4.5, { w: .96, d: .62, m: 'ashlar', c: STONE });
      // round windows in the roof
      for (const x of [-3.3, 0, 3.3]) { const z = D - .62, y = h + .10; W2(b, 'dress', 1.30, 1.34, .86, x, y + .72, z, { c: TRIM, r: .03 }); b.geo('lead', new THREE.CylinderGeometry(.74, .74, 1.04, lo ? 14 : 26, 1, false, -PI / 2, PI), x, y + 1.32, z, { rx: 0, rz: 0, ry: 0, s: [1, .001, 1] }); b.geo('lead', new THREE.CylinderGeometry(.72, .72, .98, lo ? 14 : 26, 1, false, PI / 2, PI), x, y + 1.30, z - .02, { rx: PI / 2, s: [1, 1, .52] }); b.geo('dress', new THREE.TorusGeometry(.40, .075, 8, lo ? 18 : 32), x, y + .78, z + .44, { c: TRIM }); To.pane(b, x, y + .40, z + .441, .76, .76, 0, 0, .4, { arch: .38 }); for (const t of [0, PI / 2]) b.geo('dress', rbox(.76, .04, .04, .008, 1), x, y + .78, z + .46, { rz: t, c: TRIM }); } }
  }); g.position.set(...AT); g.rotation.y = -PI / 2; void V3; void TAU; void grid; return g;
}