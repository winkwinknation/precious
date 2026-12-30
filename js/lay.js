// The lie of the land in the six nearer parts of the forest: paths that have worn deep into the ground, rock faces you can walk round and stand on top of, log causeways through the Mere, and glades full of flowers.
// Which stretch has which is a fixed list (PLAN), because a stretch always stays the same. The old places people have left behind are in landmarks.js.
// site() gives what wilds.js describes. Nothing here moves.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, noise3 } from './core.js';
import { light } from './tex.js';
import { grid } from './props.js';
import { rod, W2 } from './room.js';
import { hash } from './country.js';
import { boulder, root, trunk, BK, KINDS } from './forestfit.js';
import * as Cuts from './cuts.js'; 

import { sfx } from './audio.js';
// ---- meadow.js
const $meadow = (() => {
// A glade full of flowers: every plant has a stem, leaves and petals of its own, they stand in drifts, and they move in the wind. By day there are butterflies.
// A kind of place like those in forestfit.js. Where it is: lay.js (glade, lawn).





const G1 = [.10, .19, .05], G2 = [.17, .28, .07], U = { t: { value: 0 }, w: { value: .3 } }; let M0 = null;
const matter = () => { if (M0) return M0; const m = M0 = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .82, side: THREE.DoubleSide }); m.onBeforeCompile = s => { s.uniforms.mt = U.t; s.uniforms.mw = U.w; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float mt, mw;').replace('#include <begin_vertex>', `#include <begin_vertex>
  { vec3 o = vec3(instanceMatrix[3].x, 0., instanceMatrix[3].z); float a = mt * 1.7 + o.x * .55 + o.z * .4, q = position.y * position.y * (.25 + 1.6 * mw); transformed.x += q * (sin(a) * .20 + sin(a * 2.7 + o.x) * .06); transformed.z += q * (cos(a * .8) * .14 + .05 * sin(a * 3.1 + o.z)); }`); s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', 'float faceDirection = 1.0; vec3 normal = normalize(vNormal); vec3 nonPerturbedNormal = normal;'); }; m.customProgramCacheKey = () => 'meadow'; return m; };

// ---------- one plant ----------
function plant(draw) {
  const P = [], N = [], C = [], up = [0, 1, 0], v = (p, c, n = up) => { P.push(...p); N.push(...n); C.push(...c); }, tri = (a, b, c, ca, cb = ca, cc = ca, n) => { v(a, ca, n); v(b, cb, n); v(c, cc, n); };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], mul = (c, k) => c.map(q => q * k);
  const K = {
    // a thin stem through these points, three sided
    stem(L, r = .006, c = G1) { for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1], q = r * (1 - i / L.length * .45), q1 = r * (1 - (i + 1) / L.length * .45); for (let j = 0; j < 3; j++) { const u = j / 3 * TAU, w = (j + 1) / 3 * TAU, n = [Math.cos(u + 1), .5, Math.sin(u + 1)], A = [a[0] + Math.cos(u) * q, a[1], a[2] + Math.sin(u) * q], B = [a[0] + Math.cos(w) * q, a[1], a[2] + Math.sin(w) * q], D = [b[0] + Math.cos(u) * q1, b[1], b[2] + Math.sin(u) * q1], E = [b[0] + Math.cos(w) * q1, b[1], b[2] + Math.sin(w) * q1]; tri(A, B, D, c, c, c, n); tri(B, E, D, c, c, c, n); } } },
    // a long leaf that bends over
    leaf(a, l, w, o = [0, 0, 0], bend = .5) { const s = Math.sin(a), c = Math.cos(a), at = (k, e) => [o[0] + s * l * k * (.35 + bend * k) + c * w * e, o[1] + l * k * (1 - bend * k * .75), o[2] + c * l * k * (.35 + bend * k) - s * w * e], n = [s * .4, .9, c * .4]; tri(at(0, -.4), at(0, .4), at(.5, -1), mul(G1, .7), mul(G1, .7), G2, n); tri(at(0, .4), at(.5, 1), at(.5, -1), mul(G1, .7), G2, G2, n); tri(at(.5, -1), at(.5, 1), at(1, 0), G2, G2, G1, n); },
    // petals around a point. d: which way the flower looks. cup: how far they stand up
    ring(p, d, n, R, w, cup, c0, c1, off = 0) { const D = V3(...d).normalize(), X = V3(0, 0, 1).cross(D); if (X.lengthSq() < .01) X.set(1, 0, 0); X.normalize(); const Y = V3().crossVectors(D, X), at = (a, r, h) => { const e = X.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(Y, Math.sin(a) * r).addScaledVector(D, h); return [p[0] + e.x, p[1] + e.y, p[2] + e.z]; }; for (let i = 0; i < n; i++) { const a = off + i / n * TAU, m = [D.x * .5 + Math.cos(a) * .15, .8, D.z * .5 + Math.sin(a) * .15], L = at(a - w, R * .62, cup * .55), Q = at(a + w, R * .62, cup * .55), T = at(a, R, cup); tri(p, L, T, c0, c1, c1, m); tri(p, T, Q, c0, c1, mul(c1, .9), m); } },
    // the middle of a flower
    eye(p, r, c, h = .5) { const n = 6; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU; tri([p[0], p[1] + r * h + .004, p[2]], [p[0] + Math.cos(b) * r, p[1] + .003, p[2] + Math.sin(b) * r], [p[0] + Math.cos(a) * r, p[1] + .003, p[2] + Math.sin(a) * r], c, mul(c, .7), mul(c, .7)); } },
    // a bell that hangs down, or stands off to one side
    bell(p, d, l, R, c0, c1, n = 6) { const D = V3(...d).normalize(), X = V3(.3, .2, 1).cross(D).normalize(), Y = V3().crossVectors(D, X), at = (a, r, h) => { const e = X.clone().multiplyScalar(Math.cos(a) * r).addScaledVector(Y, Math.sin(a) * r).addScaledVector(D, h); return [p[0] + e.x, p[1] + e.y, p[2] + e.z]; }; for (let i = 0; i < n; i++) { const a = i / n * TAU, b = (i + 1) / n * TAU, m = (a + b) / 2, e = X.clone().multiplyScalar(Math.cos(m)).addScaledVector(Y, Math.sin(m)), nn = [e.x, .45 + e.y * .5, e.z]; tri(p, at(a, R * .62, l * .55), at(b, R * .62, l * .55), c0, c1, c1, nn); tri(at(a, R * .62, l * .55), at(m, R, l), at(b, R * .62, l * .55), c1, mul(c1, 1.15), c1, nn); } },
  };
  draw(K, add); const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return g;
}
const KIND = {
  daisy: (c = [1.0, 1.0, .98]) => K => { K.stem([[0, 0, 0], [.012, .18, .006], [.004, .36, .018]]); K.leaf(.4, .15, .012, [0, 0, 0], .8); K.leaf(2.7, .13, .012, [0, 0, 0], .9); K.leaf(4.6, .16, .011, [0, 0, 0], .8); K.ring([.004, .362, .018], [.14, 1, .2], light() ? 9 : 13, .060, .21, .006, [.80, .80, .66], c); K.eye([.004, .364, .018], .017, [1.0, .66, .06]); },
  butter: (c = [1.0, .76, .05]) => K => { for (const [a, h, x] of [[.3, .34, .05], [2.6, .28, .07], [4.4, .22, .06]]) { const s = Math.sin(a) * x, t = Math.cos(a) * x; K.stem([[0, 0, 0], [s * .3, h * .55, t * .3], [s, h, t]], .005); K.ring([s, h, t], [s * 2, 1, t * 2], 5, .036, .52, .020, [.80, .58, .02], c); K.eye([s, h + .004, t], .009, [.72, .62, .10], .6); } K.leaf(1.2, .16, .022, [0, 0, 0], .9); K.leaf(3.6, .15, .024, [0, 0, 0], .9); },
  corn: (c = [.16, .28, .95]) => K => { for (const [a, h, x] of [[.9, .44, .03], [3.7, .34, .08]]) { const s = Math.sin(a) * x, t = Math.cos(a) * x; K.stem([[0, 0, 0], [s * .3, h * .55, t * .3], [s, h, t]], .005, [.26, .38, .20]); K.bell([s, h + .010, t], [0, -1, 0], .032, .012, [.30, .40, .20], [.24, .34, .16], 5); K.ring([s, h, t], [0, 1, 0], light() ? 7 : 9, .044, .24, .020, [.20, .10, .55], c, a); K.ring([s, h + .006, t], [0, 1, 0], 6, .020, .4, .016, [.36, .10, .55], [.42, .14, .72]); } K.leaf(.2, .26, .009, [0, .02, 0], .5); K.leaf(2.2, .24, .009, [0, .06, 0], .6); },
  camp: (c = [.96, .30, .52]) => K => { for (const [a, h, x] of [[.2, .50, .05], [2.3, .43, .09], [4.3, .37, .08]]) { const s = Math.sin(a) * x, t = Math.cos(a) * x; K.stem([[0, 0, 0], [s * .2, h * .6, t * .2], [s, h, t]], .005, [.32, .30, .16]); K.bell([s, h + .004, t], [0, -1, 0], .028, .011, [.46, .20, .20], [.38, .16, .18], 5); K.ring([s, h, t], [s * 4, 1, t * 4], 5, .038, .44, .006, [.98, .72, .80], c, a); } K.leaf(1.1, .17, .018, [0, .05, 0], .7); K.leaf(4.2, .16, .018, [0, .10, 0], .7); },
  // blue bells along a stem that bows over
  bell: (c = [.24, .28, .92]) => K => { K.stem([[0, 0, 0], [.004, .20, .01], [.03, .34, .02], [.085, .40, .03], [.135, .385, .035]], .006, [.24, .30, .20]); const B = [[.030, .335, .02, .034], [.056, .372, .055, .032], [.080, .395, .005, .030], [.106, .394, .05, .027], [.134, .382, .034, .024]]; for (const [x, y, z, q] of B) K.bell([x + .008, y, z], [.45, -1, .1], q * 1.35, q * .62, [.30, .30, .70], c, light() ? 5 : 6); for (const a of [.3, 1.9, 3.2, 4.9]) K.leaf(a, .24, .010, [0, 0, 0], .75); },
  // foxgloves, or fireweed with small flowers
  spire: (c = [.70, .16, .60], fire = 0) => K => { const h = fire ? .95 : 1.05; K.stem([[0, 0, 0], [.01, h * .5, .01], [.03, h * .82, 0], [.035, h, .005]], .0075, fire ? [.40, .20, .16] : G1); const n = light() ? 9 : 14; for (let i = 0; i < n; i++) { const k = i / (n - 1), y = lerp(h * .40, h * .97, k), a = fire ? i * 2.4 : (i % 2 ? .55 : -.55) + Math.sin(i * 7) * .3, q = lerp(1, .32, k), d = [Math.sin(a), fire ? .3 : -.45, Math.cos(a)]; const p = [.03 * k + .012 * Math.sin(a), y, .012 * Math.cos(a)]; if (fire) K.ring([p[0] + d[0] * .03 * q, p[1] + .01, p[2] + d[2] * .03 * q], d, 4, .036 * q, .5, .006, [.60, .10, .34], c, a); else K.bell(p, d, .068 * q, .030 * q, [.62, .24, .54], c, 5); } for (let i = 0; i < 5; i++) K.leaf(i * 2.4, fire ? .20 : .26, fire ? .015 : .046, [0, fire ? .10 + i * .07 : .01 + i * .02, 0], .9); },
};
const REGS = [
  [['daisy', 5], ['butter', 5], ['corn', 3], ['camp', 1.5]], [['bell', 7], ['camp', 2.5], ['daisy', 2]], [['butter', 4], ['camp', 5], ['bell', 2, [.62, .34, .86]]],
  [['spire', 5, [.92, .20, .62], 1], ['daisy', 2], ['butter', 2]], [['spire', 3], ['bell', 4], ['daisy', 2.5]], [['bell', 4, [.62, .70, 1.0]], ['daisy', 5], ['spire', 1.6, [.88, .82, .96]]],
];

// ---------- butterflies ----------
const WING = [[1.0, .97, .88], [1.0, .80, .16], [.30, .52, 1.0], [1.0, .46, .10]]; let WG = null;
const wing = () => { if (WG) return WG; const S = new THREE.Shape(); S.moveTo(0, -.004); S.bezierCurveTo(.012, .030, .046, .044, .050, .030); S.bezierCurveTo(.052, .012, .030, .002, .026, -.002); S.bezierCurveTo(.042, -.010, .036, -.036, .022, -.034); S.bezierCurveTo(.010, -.032, .002, -.016, 0, -.004); const g = new THREE.ShapeGeometry(S, 5).rotateX(-PI / 2), p = g.attributes.position, c = []; for (let i = 0; i < p.count; i++) { const r = Math.hypot(p.getX(i), p.getZ(i)), k = smooth(.036, .046, r); c.push(lerp(1, .18, k), lerp(1, .12, k), lerp(1, .10, k)); } g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3)); return WG = g; };

KINDS.meadow = {
  s: .1, w: [0, 0, 0, 0, 0, 0], n: 'a glade full of flowers',
  make({ me, f, g, reg }) {
    const L = REGS[reg] || REGS[0], R = f.R || 11, r = RNG(Math.floor(f.sd * 9999) + 5), n = light() ? 800 : 1750, sets = L.map(() => []); f.n9 = 0;
    for (let i = 0; i < n; i++) { const a = r() * TAU, q = Math.sqrt(r()) * (R + .8), x = Math.sin(a) * q, z = Math.cos(a) * q; if (noise3((x + f.x) * .30, 9, (z + f.z) * .30) < -.42 || r() < smooth(R - 2, R + 1, q)) continue; let k = 0, b = -9; L.forEach((l, j) => { const w = noise3((x + f.x) * .17, j * 7.3 + 2, (z + f.z) * .17) * 1.5 + Math.log(l[1]) * .34 + r() * .5; if (w > b) { b = w; k = j; } }); sets[k].push([x, z, r()]); }
    const O = new THREE.Object3D(), Q = new THREE.Color(); f.sets = sets.map((s, k) => { if (!s.length) return null; const [kd, , c, x] = L[k], m = new THREE.InstancedMesh(plant(KIND[kd](c, x)), matter(), s.length); s.forEach(([x, z, q], i) => { O.position.set(f.x + x, f.y + g(x, z) - .015, f.z + z); O.rotation.set((q - .5) * .16, q * 40, (q * 7 % 1 - .5) * .16); const h = .82 + .62 * (q * 13 % 1); O.scale.setScalar(h * (kd === 'spire' ? .9 : 1.15)); O.updateMatrix(); m.setMatrixAt(i, O.matrix); const v = .82 + .34 * (q * 29 % 1); m.setColorAt(i, Q.setRGB(v, v, v)); }); m.receiveShadow = true; m.computeBoundingSphere(); m.boundingSphere.radius += 1; me.scene.add(m); f.n9 += s.length; return m; });
    f.bf = Array.from({ length: light() ? 5 : 9 }, (_, i) => ({ c: WING[Math.floor(r() * WING.length)], a: r() * TAU, d: 2 + r() * (R - 3), s: .8 + r() * .7, h: .55 + r() * .5, v: .16 + r() * .2, i })); const m = f.fly = new THREE.InstancedMesh(wing(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .7, side: THREE.DoubleSide, emissive: 0x181614 }), f.bf.length * 2); m.frustumCulled = false; f.bf.forEach((q, i) => { for (const j of [0, 1]) m.setColorAt(i * 2 + j, Q.setRGB(...q.c)); }); me.scene.add(m); f.at = [0, g(0, 0) + .35, 0]; f.reach = 2.6;
  },
  label: f => f.got ? '' : 'Pick a bunch of flowers',
  use(F, f, A) { f.got = 1; sfx('snip'); A.bunch(); },
  tick(dt, F, f) {
    U.t.value = F.t; U.w.value = F.wind?.k || .3; const m = f.fly, on = (F.nightK || 0) < .35 && !((F.weather?.rain || 0) > .3); m.visible = on; if (!on) return; const O = f.O ||= [new THREE.Object3D(), new THREE.Object3D(), V3()], [B, W, L] = O, w = F.w.pos;
    f.bf.forEach((q, i) => { const t = F.t * q.v + q.i * 9, a = q.a + t + .8 * noise3(t * 1.3, q.i, 2), d = q.d * (1 + .35 * noise3(t * 1.1, 4, q.i)), x = f.x + Math.sin(a) * d, z = f.z + Math.cos(a) * d, y = F.H(x, z) + q.h + .32 * noise3(t * 2.6, q.i, 8) + .05 * Math.sin(F.t * 9 + q.i) + .7 * smooth(2.4, .6, Math.hypot(x - w.x, z - w.z)), P = q.p ||= V3(x, y, z); L.set(x - P.x, 0, z - P.z); if (L.lengthSq() > 1e-7) q.yaw = Math.atan2(L.x, L.z); P.set(x, y, z); B.position.copy(P); B.rotation.set(-.25, (q.yaw || 0) + PI, 0); B.scale.setScalar(q.s * 1.25); B.updateMatrix(); const k = Math.sin(F.t * (15 + q.i % 4) + q.i * 2) * .95 + .35; for (const j of [0, 1]) { W.rotation.set(0, 0, j ? -k : k); W.scale.set(j ? -1 : 1, 1, 1); W.updateMatrix(); m.setMatrixAt(i * 2 + j, W.matrix.premultiply(B.matrix)); } }); m.instanceMatrix.needsUpdate = true; void clamp; void dt;
  },
};
return {  };
})();

// S a sunken path, F a rock face, C a causeway, G a glade. The others are places (landmarks.js)
export const PLAN = [
  ['kiln', 'S G', '', 'F', 'S', 'S', 'stack', '', 'F', 'G', 'S', 'F'],
  ['keel', 'S', 'S', 'F G', 'F', 'S', '', 'S', 'F', 'shiptree G', '', 'F'],
  ['C', 'eelhut', 'C', 'C G', 'C', 'C', 'G', 'C', 'C', 'C', 'circle', 'C'],
  ['S', 'F', 'F', 'S', 'F G', 'F', 'bolt', 'S', 'S', '', 'F', 'warm'],
  ['lamps', 'S', 'S', 'S', 'yew', 'F', '', 'F', 'F G', 'S', 'S', 'F'],
  ['S', 'F', 'pool G', 'F', 'S', '', 'S', 'F', 'S', 'F', 'table', 'S G'],
];
export const KEY = ['S', 'F', 'C', 'G'], placeOf = (reg, i) => (PLAN[reg]?.[i] || '').split(' ').find(k => k && !KEY.includes(k)); // the old place on this stretch
const DEEP = [1.5, 1.7, 0, 1.6, 2.3, 1.9], TALL = [3.7, 4.2, 0, 4.4, 4.6, 5.0];
const FLOWER = [[['dandy', 7, 1, [1, 1, 1]], ['celan', 6, 1, [1, 1, .8]]], [['celan', 12, 1.25, [.62, .70, 2.1]], ['dandy', 2, 1, [1, 1, 1]]], [['celan', 9, 1.2, [1.5, 1.0, 1.7]]], [['heath', 6, 1.1, [.62, .34, .74]], ['dandy', 3, 1, [1.2, .7, .3]]], [['celan', 7, 1.2, [1.3, 1.35, 1.6]]], [['celan', 11, 1.3, [1.5, 1.45, 1.7]], ['dandy', 2, 1.1, [1.3, 1.3, 1.6]]]];

// A path with something special about it. at(x, z): [how far away it is, how strong it is there, how far along]
function lane(P, rA, rB) {
  const n = P.length, S = [0]; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; P.forEach(([x, z], i) => { if (i) S.push(S[i - 1] + Math.hypot(x - P[i - 1][0], z - P[i - 1][1])); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); });
  const L = S[n - 1], k = s => smooth(rA + .5, rA + 7.5, s) * smooth(L - rB - .5, L - rB - 7.5, s), O = [99, 0, 0], m = 7.5;
  const at = (x, z) => { O[0] = 99; O[1] = O[2] = 0; if (x < x0 - m || x > x1 + m || z < z0 - m || z > z1 + m) return O; let b = 1e9, q = 0; for (let i = 1; i < n; i++) { const ax = P[i - 1][0], az = P[i - 1][1], ex = P[i][0] - ax, ez = P[i][1] - az, t = clamp(((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez || 1)), dx = x - ax - ex * t, dz = z - az - ez * t, d = dx * dx + dz * dz; if (d < b) { b = d; q = S[i - 1] + (S[i] - S[i - 1]) * t; } } O[0] = Math.sqrt(b); O[1] = k(q); O[2] = q; return O; };
  const pt = s => { let i = 1; while (i < n - 1 && S[i] < s) i++; const t = clamp((s - S[i - 1]) / (S[i] - S[i - 1] || 1)), a = P[i - 1], c = P[i], l = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1; return [lerp(a[0], c[0], t), lerp(a[1], c[1], t), (c[0] - a[0]) / l, (c[1] - a[1]) / l]; }; // the place, and which way the path goes there
  return { P, L, at, pt, k, box: [x0 - m, x1 + m, z0 - m, z1 + m], a: rA, b: L - rB };
}

export function site(reg, seed, trait) {
  const cut = Math.round((seed - 101 - reg * 1000) / 37); if (reg > 5 || seed !== Cuts.seedOf(reg, cut)) return null; const W0 = (PLAN[reg][cut] || '').split(' ').filter(Boolean); if (!W0.length) return null;
  const has = k => W0.includes(k), lm = placeOf(reg, cut), r = RNG(seed * 47 + 29), sd = r() * 90, D = DEEP[reg], T = TALL[reg]; let ln = null, fc = null, gl = null;
  const wide = (x, z) => .32 * noise3(x * .23, sd, z * .23); // no two metres of a bank are alike
  // the rock: u along it, v into the hill. From in front it is a wall, from behind a slope
  const loc = (x, z) => { const dx = x - fc.x, dz = z - fc.z, u = dx * fc.ux + dz * fc.uz; return [u, dx * fc.vx + dz * fc.vz + bend(u)]; }, bend = u => .011 * u * u + .75 * noise3(u * .20 + sd, 2, 5), high = u => fc.H * smooth(fc.L, fc.L * .52, Math.abs(u)) * (.92 + .20 * noise3(u * .28, sd, 1)), spot = (u, v) => { const q = v - bend(u); return [fc.x + fc.ux * u + fc.vx * q, fc.z + fc.uz * u + fc.vz * q]; };
  const inBox = (x, z) => fc && Math.hypot(x - fc.x, z - fc.z) < fc.L + 20;
  // The old place: the ground there is level, and in some of them you stand on a floor
  const flat = (h, x, z, raw) => { if (!pl) return h; const d = Math.hypot(x - pl.x, z - pl.z); if (d > pl.r + 3) return h; X.lev ??= wet ? 0 : raw(pl.x, pl.z); if (lm === 'circle') return lerp(-.32, h, smooth(6.2, 8.8, d)); if (lm === 'eelhut') return lerp(-.36, h, smooth(4.4, 6.6, d)); h = lerp(X.lev, h, smooth(pl.r * .72, pl.r + 2.5, d)); if (lm === 'pool') h -= .52 * smooth(2.66, 1.3, d); return h; };
  const deck = (x, z) => { if (!pl || lm !== 'eelhut' && lm !== 'table') return null; const dx = x - pl.x, dz = z - pl.z; if (dx * dx + dz * dz > 42) return null; const c = Math.cos(pl.a), s = Math.sin(pl.a), u = dx * c - dz * s, v = dx * s + dz * c; if (lm === 'eelhut') return Math.abs(u) < 1.78 && Math.abs(v) < 1.6 || Math.abs(u) < .64 && v > 0 && v < 5.95 ? .28 : null; const d = Math.hypot(u, v); X.lev ??= X.raw(pl.x, pl.z); return d < 3.02 ? X.lev + .645 : Math.abs(u) < .66 && v > 0 && v < 4.25 ? X.lev + .645 * clamp((4.25 - v) / 1.15) : null; };
  let pl = null; const wet = reg === 2;
  const X = {
    reg, cut, lm, raw: null, posts: [], lit: 0, get place() { return pl; }, sd, get lane() { return ln; }, get face() { return fc; }, get glade() { return gl; }, loc, high, spot, bend,
    nodes(N) {
      const put = (R, o) => { let b = null, bd = -1; for (let i = 0; i < 60; i++) { const a = r() * TAU, q = 10 + Math.sqrt(r()) * 48, x = Math.sin(a) * q, z = Math.cos(a) * q, d = Math.min(...N.map(n => Math.hypot(n.x - x, n.z - z) - n.r)); if (z > 44 || Math.hypot(x, z - 77) > 118) continue; if (d > bd) { bd = d; b = { x, z }; } } if (b) N.push({ ...b, r: R, ...o }); };
      if (lm) put(KINDS[lm].room, { own: 1, lm }); if (has('G')) put(11, { own: 1, glade: 1 }); gl = N.find(n => n.glade) || null; pl = N.find(n => n.lm) || null;
    },
    ok: (x, z, m) => { if (!m) return true; if (ln) { const [d, k] = ln.at(x, z); if (k > .01 && d < 4.4) return false; } if (inBox(x, z)) { const [u, v] = loc(x, z); if (Math.abs(u) < fc.L + 1 && v > -3.5 && v < 3) return false; } return true; }, /* with m: may a stone lie there */
    // Once the paths are there
    paths({ N, E, W, far }) {
      X.N = N; if (pl) { /* it looks towards the path that comes to it */ const L = E.map((e, i) => e.includes(pl.i) ? W[i] : null).filter(Boolean).map(P => Math.hypot(P[0][0] - pl.x, P[0][1] - pl.z) < Math.hypot(P[P.length - 1][0] - pl.x, P[P.length - 1][1] - pl.z) ? P : [...P].reverse()).sort((a, b) => b.length - a.length), q = L[0]?.find(p => Math.hypot(p[0] - pl.x, p[1] - pl.z) > pl.r * .8) || [0, 77]; pl.a = Math.atan2(q[0] - pl.x, q[1] - pl.z); if (lm === 'lamps') { for (const P of L) { const n = P.length, S = lane(P, 0, 0); for (let s = pl.r + 1.5, k = 0; s < S.L - 5 && k < 4 && X.posts.length < 7; s += 8.2, k++) { const [x, z, dx, dz] = S.pt(s), o = 1.45 * (k % 2 ? 1 : -1); void n; if (X.posts.some(t => Math.hypot(t.x - x, t.z - z) < 6)) continue; X.posts.push({ x: x + dz * o, z: z - dx * o, a: Math.atan2(dx, dz) }); } } X.lit = X.posts.length - 1; } }
      if (has('S') || has('C')) { let best = null; E.forEach(([a, b], i) => { const A = N[a], B = N[b], P = W[i], q = lane(P, A.r, B.r), len = q.b - q.a; if (!a || !b || len < 17) return; let bad = 0; W.forEach((w, j) => { if (j !== i) for (const [x, z] of w) { const [d, k] = q.at(x, z); if (d < 5.6 && k > .12) bad++; } }); N.forEach((n, j) => { if (j !== a && j !== b) { const [d, k] = q.at(n.x, n.z); if (d < n.r + 4.5 && k > .05) bad += 9; } }); const s = Math.min(len, 40) - bad * 6 - (has('S') ? 0 : 0); if (bad < 3 && (!best || s > best.s)) best = { s, q, P }; }); if (best) { ln = best.q; ln.up = has('C'); } }
      if (has('F')) { let best = null; for (const L of [11.5, 9.5, 8]) { for (const n of N) { if (!n.i && n === N[0] || n.own) continue; for (let i = 0; i < 28; i++) { const a = i / 28 * TAU, vx = Math.sin(a), vz = Math.cos(a), ux = vz, uz = -vx, d0 = n.r + .9, x = n.x + vx * d0, z = n.z + vz * d0; let m = 9; for (let v = .5; v < 15 && m > 2.3; v += 2.4) for (let u = -L; u <= L; u += L / 4) { const X1 = x + ux * u + vx * v, Z1 = z + uz * u + vz * v; m = Math.min(m, far(X1, Z1)); if (Math.hypot(X1, Z1) > (v < 5 ? 74 : 86) || Math.hypot(X1, Z1 - 77) < 20) m = 0; } if (m > 2.3 && (!best || m > best.m)) best = { m, x, z, vx, vz, ux, uz, L, a, n }; } } if (best) break; } if (best) fc = { ...best, H: T * (best.L / 11.5) ** .5 }; }
    },
    ground(x, z, raw) { return deck(x, z) ?? X.bare(x, z, raw); },
    bare(x, z, raw = X.raw) { // the earth itself, without what people have built on it
      let h = flat(raw(x, z), x, z, raw);
      if (ln) { const [d, k] = ln.at(x, z); if (k > 0 && d < 7) { if (ln.up) { const c = clamp(h, .20, .34), e = d + wide(x, z); h = lerp(h, lerp(Math.min(e < 1.25 ? c : h, lerp(c, -.86, smooth(1.25, 2.9, e))), h, smooth(4.6, 7, d)), k); } else { const e = d + wide(x, z); h += -D * k * (1 - smooth(1.15, 2.95, e)) + .24 * k * smooth(2.6, 3.3, e) * smooth(6.6, 3.9, e); } } }
      if (inBox(x, z)) { const [u, v] = loc(x, z); if (Math.abs(u) < fc.L && v > -.2 && v < 17.5) h += high(u) * smooth(-.1, .8, v) * (1 - smooth(4, 17.5, v)); }
      return h;
    },
    // Where the ground is drawn finer: more than nothing inside, and how much deeper the rough one lies there
    fineAt(x, z) { let m = 0; if (ln) { const [d, , q] = ln.at(x, z); m = Math.max(m, Math.min(5.6 - d, q - ln.a + 3.6, ln.b + 3.6 - q)); } if (inBox(x, z)) { const [u, v] = loc(x, z); m = Math.max(m, Math.min(fc.L + 3.4 - Math.abs(u), v + 3.6, 5.0 - v)); } if (pl && lm === 'pool') m = Math.max(m, 5.6 - Math.hypot(x - pl.x, z - pl.z)); return m; },
    fine: (x, z) => X.fineAt(x, z) > .9,
    mesh(x, z) { const m = X.fineAt(x, z); if (m < 2.3) return X.bare(x, z); if (inBox(x, z)) { const [u, v] = loc(x, z); if (Math.min(fc.L + 1 - Math.abs(u), v + 1.3, 2.6 - v) > 0) return X.raw(x, z) - 1.1; } return X.bare(x, z) - (ln?.up ? .45 : .8); },
    look(A, x, z, y) {
      if (pl) { const d = Math.hypot(x - pl.x, z - pl.z); if (d < pl.r + 2) { if (wet) A[3] = Math.max(A[3], smooth(.10, -.1, X.bare(x, z))); else { const n = .5 + .5 * noise3(x * .5, 6, z * .5); A[0] *= lm === 'pool' ? smooth(5, 8, d) : lerp(1, .45 + .4 * n, smooth(pl.r, pl.r * .6, d)); if (reg === 3) { A[1] *= smooth(3, 7, d); A[0] = Math.max(A[0], .8 * smooth(6.5, 3.5, d + n)); } if (lm === 'pool') A[2] = Math.max(A[2], .7 * smooth(3.1, 2.5, d)); } } }
      if (ln) { const [d, k] = ln.at(x, z); if (k > .05 && d < 5) { const e = d + wide(x, z), bank = k * smooth(1.0, 1.6, e) * smooth(3.5, 2.9, e); if (ln.up) { A[3] = Math.max(A[3], smooth(.10, -.1, y)); A[2] *= 1 - k; } else { const n = .5 + .5 * noise3(x * .8, 4, z * .8); A[2] = lerp(A[2], reg > 2 ? .30 * n : .05, bank); A[0] = lerp(A[0], .50 + .35 * n, bank); A[1] = Math.max(A[1] * (1 - bank * .6), .85 * k * smooth(.7, 1.5, e) * smooth(1.9, 1.3, e)); } } }
      if (inBox(x, z)) { const [u, v] = loc(x, z), e = Math.abs(u) < fc.L ? Math.min(1, high(u) / 1.4) : 0; if (e > 0) { if (v > -.8 && v < 1.6) A[2] = Math.max(A[2], e * smooth(-.8, -.2, v) * smooth(1.6 + .6 * noise3(u, 1, v), .7, v)); else if (v >= 1.6 && v < 16) A[2] *= .25; } }
      if (gl) { const k = X.lawn(x, z); if (k > 0) { A[0] *= 1 - k; A[1] *= 1 - .85 * k; } }
      return A;
    },
    // The meadow in a glade: grass and flowers and no trodden earth. How much of a meadow it is here, from 0 to 1
    lawn: (x, z) => gl ? smooth(gl.r + 1.4, gl.r - .8, Math.hypot(x - gl.x, z - gl.z) + .9 * noise3(x * .35, sd, z * .35)) : 0,
    only: u => ['grass', 'tall', 'heath', 'dandy', 'celan'].includes(u[0]) ? u : [u[0], u[1], u[2], u[3], (x, z) => !(X.lawn(x, z) > .3)],
    clear(x, z) { if (X.posts.some(q => Math.hypot(q.x - x, q.z - z) < 1.5)) return false; if (ln) { const [d, k] = ln.at(x, z); if (k > .02 && d < (ln.up ? 1.9 : 3.35)) return false; } if (inBox(x, z)) { const [u, v] = loc(x, z); if (Math.abs(u) < fc.L + 1 && v > -2.0 && v < 2.0) return false; } return true; },
    // The trees that belong to an old place. Nobody ever fells them
    trees() { if (!pl || !KINDS[lm].tree) return []; const c = Math.cos(pl.a), s = Math.sin(pl.a); X.lev ??= X.raw(pl.x, pl.z); return KINDS[lm].tree.map((q, i) => ({ id: 9500 + i, k: q.k, s: q.s, a: i * 2.4, x: pl.x + q.x * c + q.z * s, z: pl.z - q.x * s + q.z * c, no: 1, ...(q.up ? { y: X.lev + q.up, air: 1 } : {}) })); },
    lamps: () => X.posts.filter((_, i) => i === X.lit).map(q => [q.x, X.ground0(q.x, q.z) + 2.95, q.z, 10]),
    // Trees that would come down across a drop, or on an old place, are never marked: nobody could get at the logs
    mayMark(t) { if (pl && Math.hypot(t.x - pl.x, t.z - pl.z) < pl.r + 8) return false; if (ln) { const [d, k] = ln.at(t.x, t.z); if (k > .02 && d < 13) return false; for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; if (ln.at(t.x + Math.sin(a) * 6.5, t.z + Math.cos(a) * 6.5)[0] < 5.5 && ln.at(t.x + Math.sin(a) * 6.5, t.z + Math.cos(a) * 6.5)[1] > .1) return false; } } if (inBox(t.x, t.z)) { const [u, v] = loc(t.x, t.z); if (Math.abs(u) < fc.L + 11 && v > -12.5 && v < 13) return false; } return true; },
    dens(x, z, p) { let g = 1; if (ln) { const [d, k] = ln.at(x, z); if (k > .1 && d < 3.4) g = ln.up ? (d < 1.35 ? 0 : 1.1) : d < 1.0 ? .1 : 1.5; } if (inBox(x, z)) { const [u, v] = loc(x, z); if (Math.abs(u) < fc.L && high(u) > .7 && v > -.7 && v < 1.0) return 0; } if (gl) { const d = Math.hypot(x - gl.x, z - gl.z); if (d < gl.r + 1.5) return 1.7; return g * 1.35; } return g; },
    under: has('G') ? FLOWER[reg].map(q => [...q, (x, z) => gl && Math.hypot(x - gl.x, z - gl.z) < gl.r + 1.2 * noise3(x * .4, sd, z * .4)]) : null,
    blocked(x, z) { if (!inBox(x, z)) return false; const [u, v] = loc(x, z); return Math.abs(u) < fc.L && high(u) > 1.2 && v > -.65 && v < .9; },
    // What there is to find there
    fits(out, add) { const N = X.N; if (gl) add({ k: 'meadow', x: gl.x, z: gl.z, a: 0, r: .1, R: gl.r, node: gl }); if (fc) { add({ k: 'crag', x: fc.x, z: fc.z, a: Math.atan2(-fc.vx, -fc.vz), r: .1, node: fc.n }); } if (ln && !ln.up) { const s = lerp(ln.a, ln.b, .42 + .2 * r()), side = r() < .5 ? -1 : 1, [x, z, dx, dz] = ln.pt(s), X1 = x + dz * side * 1.95, Z1 = z - dx * side * 1.95; add({ k: 'nook', x: X1, z: Z1, a: Math.atan2(-dz * side, dx * side), r: .1, node: N.reduce((a, n) => Math.hypot(n.x - x, n.z - z) < Math.hypot(a.x - x, a.z - z) ? n : a) }); } },
    build(b, me) { if (ln || fc || lm === 'pool') smoothGround(me, X); if (ln) (ln.up ? causeway : sunken)(b, me, X); if (fc) (reg === 3 ? columns : crag)(b, me, X); },
  };
  return X;
}

// ---------- the ground, drawn finer ----------
function smoothGround(F, X) {
  const st = light() ? .62 : .42, B = [1e9, -1e9, 1e9, -1e9], ln = X.lane, fc = X.face, take = (a, b, c, d) => { B[0] = Math.min(B[0], a); B[1] = Math.max(B[1], b); B[2] = Math.min(B[2], c); B[3] = Math.max(B[3], d); }; if (ln) take(...ln.box); if (fc) take(fc.x - fc.L - 7, fc.x + fc.L + 7, fc.z - fc.L - 7, fc.z + fc.L + 7); if (X.lm === 'pool') take(X.place.x - 6, X.place.x + 6, X.place.z - 6, X.place.z + 6);
  const n = Math.ceil((B[1] - B[0]) / st), m = Math.ceil((B[3] - B[2]) / st), id = new Int32Array((n + 1) * (m + 1)).fill(-1), P = [], Q = [], A = [], I = [], H = (x, z) => X.bare(x, z), e = .3;
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) { const x = B[0] + i * st, z = B[2] + j * st, k = X.fineAt(x, z); if (k <= 0) continue; const y = H(x, z), gx = (H(x + e, z) - H(x - e, z)) / (2 * e), gz = (H(x, z + e) - H(x, z - e)) / (2 * e), l = Math.hypot(gx, gz, 1); id[j * (n + 1) + i] = P.length / 3; P.push(x, y - .22 * smooth(1.0, .1, k) + .012, z); Q.push(-gx / l, 1 / l, -gz / l); A.push(...F.def.P(x, z, y)); }
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const a = id[j * (n + 1) + i], b = id[j * (n + 1) + i + 1], c = id[(j + 1) * (n + 1) + i], d = id[(j + 1) * (n + 1) + i + 1]; if (a < 0 || b < 0 || c < 0 || d < 0) continue; I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Q, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); const o = new THREE.Mesh(g, F.landM.material); o.receiveShadow = true; F.scene.add(o); X.patch = o;
}

// ---------- a sunken path ----------
const ROOT = [[.62, .56, .50], [.46, .36, .27], 0, [.16, .14, .13], [.40, .30, .22], [.62, .56, .48]], BARK = ['birch', 'oak', 'alder', 'burnt', 'yew', 'moon'];
function sunken(b, me, X) {
  const { lane: L, reg } = X, r = RNG(Math.floor(X.sd * 997) + 3), H = (x, z) => me.def.H(x, z), lo = light(), at = (s, o) => { const [x, z, dx, dz] = L.pt(s); return [x + dz * o, z - dx * o]; }; b.at(0, 0, 0, 0);
  // roots that hang out of the banks, where the rain has washed the earth away
  for (let s = L.a + 5; s < L.b - 5; s += (lo ? 2.2 : 1.25) * (.5 + r() * 1.1)) { const side = r() < .5 ? -1 : 1, k = L.k(s); if (k < .5) continue; const big = r() < .3, w0 = (r() - .5) * 2.4, end = big ? 1.1 : 1.5 + r() * 1.1, P = []; for (let j = 0; j < 7; j++) { const t = j / 6, o = side * lerp(3.4, end, t), [x, z] = at(s + w0 * t * t + (j ? (r() - .5) * .42 : 0), o); P.push([x, H(x, z) + (!j || j === 6 && !big ? -.10 : .02 + .05 * r()), z]); } const R = big ? .085 + .04 * r() : .028 + .03 * r(); root(b, P, R, ROOT[reg], s); if (big || r() < .5) { const q = P[2 + Math.floor(r() * 2)], [x1, z1] = [q[0] + (r() - .5) * .5, q[2] + (r() - .5) * .5], e = P[5], dx = (r() - .5) * 1.5, dz = (r() - .5) * 1.5, x2 = lerp(q[0], e[0], .8) + dx, z2 = lerp(q[2], e[2], .8) + dz; root(b, [q, [x1, H(x1, z1) + .03, z1], [(x1 + x2) / 2, H((x1 + x2) / 2, (z1 + z2) / 2) + .03, (z1 + z2) / 2], [x2, H(x2, z2) - .06, z2]], R * .6, ROOT[reg], s * 3); } }
  // stones that have come out of the bank
  for (let i = 0; i < (lo ? 7 : 14); i++) { const s = lerp(L.a + 4, L.b - 4, r()), o = (r() < .5 ? -1 : 1) * (1.15 + r() * 1.3), [x, z] = at(s, o), k = .10 + .22 * r() * r(); boulder(b, x, H(x, z) + k * .25, z, k, { s: [1.2, .75, 1], moss: reg === 3 ? .1 : .65, seed: i * 2.9 + X.sd }); }
  // an old trunk that has come down right across it. You can walk through underneath
  if (DEEP[reg] > 1.55) { const s = lerp(L.a, L.b, .5 + (r() - .5) * .16), q = .5 * (r() < .5 ? -1 : 1), R = .24, [x0, z0] = at(s - q * 2, -4.8), [x1, z1] = at(s, 0), [x2, z2] = at(s + q * 2, 4.4), ya = H(...at(s - q * 1.35, -3.3)) + R * .82, yb = H(...at(s + q * 1.45, 3.3)) + R * .68, g9 = (yb - ya) / 6.6, y0 = Math.max(ya - g9 * 1.5, H(x0, z0) + R * .3), y2 = Math.max(yb + g9 * 1.1, H(x2, z2) + R * .2), ym = (ya + yb) / 2; trunk(b, [[x0, y0, z0], [x1, ym + .02, z1], [x2, y2, z2]], R, R * .72, { bk: BARK[reg], moss: reg === 3 ? .1 : .9, seed: 5 + X.sd }); if (ym - R * 1.1 - H(x1, z1) < 1.74) b.solid(x1, z1, .5, 6.4, { ry: Math.atan2(x2 - x0, z2 - z0), y0: ym - R, y1: ym + R }); }
  // in the Old Dark the roots have grown right over it
  if (reg === 4) for (let i = 0; i < (lo ? 3 : 6); i++) { const s = lerp(L.a + 7, L.b - 7, (i + .3 + .4 * r()) / (lo ? 3 : 6)), P = [], y = Math.max(H(...at(s, -3)), H(...at(s, 3))); for (let j = 0; j <= 8; j++) { const t = j / 8, o = lerp(-3.3, 3.3, t), [x, z] = at(s + Math.sin(t * 5 + i) * .5, o); P.push([x, j === 0 || j === 8 ? H(x, z) - .12 : Math.max(H(x, z) + .06, y + .08 + .42 * Math.sin(t * PI) * (.6 + .5 * r())), z]); } root(b, P, .10 + .05 * r(), ROOT[4], i * 3.3); }
  // and in the Long Stand somebody has put sleepers under the wheels
  if (reg === 1) for (let s = L.a + 6; s < L.b - 6; s += .78) { if (r() < .22) continue; const [x, z, dx, dz] = L.pt(s); W2(b, 'oak', 1.5 + r() * .3, .10, .20, x, H(x, z) + .012, z, { ry: Math.atan2(dx, dz) + (r() - .5) * .16, rz: (r() - .5) * .04, c: [.55, .50, .44].map(c => c * (.8 + r() * .3)), r: .02 }); }
}

// ---------- a causeway of logs ----------
function causeway(b, me, X) {
  const { lane: L } = X, r = RNG(Math.floor(X.sd * 997) + 5), H = (x, z) => me.def.H(x, z), lo = light(); b.at(0, 0, 0, 0); let n = 0;
  for (let s = L.a + 1.5; s < L.b - 1.5; s += .205) { const [x, z, dx, dz] = L.pt(s), R = .085 + .022 * r(), w = 1.85 + r() * .35, q = (r() - .5) * .16, k = L.k(s); n++; if (k > .25 && r() < .035) continue; const y = H(x, z) + .012, bi = r() < .22, c = (bi ? .42 : .75) + r() * .4, m = r() < .4 || bi ? .5 : 0; b.geo(BK(bi ? 'birch' : 'alder'), new THREE.CylinderGeometry(R, R * .94, w, lo ? 6 : 9, 1, true), x + dz * q, y, z - dx * q, { rz: PI / 2, ry: Math.atan2(-dx, dz) + PI / 2 + (r() - .5) * .06, c: [c * (1 - m * .35), c, c * (1 - m * .5)], uvs: [1, 1] }); for (const e of [-1, 1]) { const o = q + e * w / 2; b.geo('rings', new THREE.CircleGeometry(R * .97, lo ? 6 : 9), x + dz * o, y, z - dx * o, { ry: Math.atan2(dz * e, -dx * e), c: [.62, .56, .46] }); } }
  // stakes that hold it, and a rope on one side
  const S = [], side = r() < .5 ? -1 : 1; for (let s = L.a + 3; s < L.b - 3; s += 2.6) for (const e of [-1, 1]) { const [x, z, dx, dz] = L.pt(s + e * .3), o = e * (1.16 + r() * .06), X1 = x + dz * o, Z1 = z - dx * o, tall = e === side ? .92 : .22 + r() * .2, y = H(x, z); rod(b, 'oak', [[X1, H(X1, Z1) - .25, Z1], [X1 + dz * e * .03, y + tall, Z1 - dx * e * .03]], .048, { n: 1, k: 7, c: [.44, .40, .34] }); if (e === side) S.push([X1 + dz * e * .03, y + tall - .09, Z1 - dx * e * .03]); }
  for (let i = 1; i < S.length; i++) { const a = S[i - 1], c = S[i]; rod(b, 'soft', [a, [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2 - .17, (a[2] + c[2]) / 2], c], .016, { n: 8, k: 5, c: [.62, .52, .36] }); }
}

// ---------- rock faces ----------
const MOSS = [.42, .62, .22], mixc = (a, c, t) => a.map((v, i) => lerp(v, c[i], clamp(t)));
// How far a piece of rock stands out, and its colour. s along it, y up
const ROCK = {
  // grey rock, broken into big pieces that all lie a little differently
  0: (s, y, sd) => { const X = s / 1.7 + .25 * noise3(s * .4, y * .4, sd), Y = y / 1.15 + s * .10 + .25 * noise3(s * .4 + 9, y * .4, sd), I = Math.floor(X), J = Math.floor(Y); let a = 9, b = 9, ci = 0, cj = 0, dx = 0, dy = 0; for (let i = I - 1; i < I + 2; i++) for (let j = J - 1; j < J + 2; j++) { const u = i + .1 + .8 * hash(i, j, 21) - X, v = j + .1 + .8 * hash(i, j, 22) - Y, d = Math.hypot(u, v); if (d < a) { b = a; a = d; ci = i; cj = j; dx = u; dy = v; } else if (d < b) b = d; } const h = hash(ci, cj, 23), e = b - a, t = dx * (hash(ci, cj, 24) - .5) + dy * (hash(ci, cj, 25) - .8); return [.10 + .42 * h + .62 * t + .07 * noise3(s * 1.5, y * 1.5, sd) + .03 * noise3(s * 5, y * 5, sd) - .16 * smooth(.10, 0, e), [1.22, 1.20, 1.14].map(c => c * (.80 + .30 * h) * lerp(.42, 1, smooth(0, .14, e)))]; },
  // warm sandstone in layers, and every layer weathers differently
  1: (s, y, sd) => { const t = y / .36 + .5 * noise3(s * .10, sd, 2), i = Math.floor(t), h = hash(i, 11, 3), e = Math.min(t - i, 1 - t + i); return [.06 + .34 * h + .16 * noise3(s * .5, y * .4, sd) + .05 * noise3(s * 2.4, y * 3, sd) - .06 * smooth(.16, 0, e), mixc([1.62, 1.24, .82], [1.25, .74, .46], h * .8).map(c => c * (.62 + .40 * smooth(0, .2, e)) * (.92 + .16 * noise3(s * .8, y * 5, sd)))]; },
  // dark slate that lies at an angle
  4: (s, y, sd) => { const t = (y * .92 + s * .30) / .24 + .6 * noise3(s * .2, y * .2, sd), i = Math.floor(t), h = hash(i, 17, 5), w = noise3(s * .7, y * .22, sd + 4); return [.04 + .36 * h * h + .24 * noise3(s * .34, y * .3, sd), mixc([.72, .80, .92], [.44, .48, .56], h).map(c => c * (1 + .25 * smooth(.25, .6, w)))]; },
  // white limestone, worn into flutes by the rain
  5: (s, y, sd) => { const q = Math.sin(s * 3.1 + 2.2 * noise3(s * .5, y * .16, sd)), n = noise3(s * .26, y * .3, sd); return [.18 + .20 * q * q + .34 * n + .07 * noise3(s * 2.2, y * 1.4, sd), mixc([1.90, 1.98, 1.96], [1.20, 1.28, 1.26], smooth(.5, .05, q * q)).map(c => c * (.94 + .12 * n))]; },
};
function crag(b, me, X) {
  const { face: f, reg, sd } = X, lo = light(), fn = ROCK[reg], r = RNG(Math.floor(sd * 997) + 9), H = (x, z) => me.def.H(x, z), raw = X.raw, nu = Math.round(2 * f.L / (lo ? .30 : .13)), nv = lo ? 18 : 42, P = V3(); b.at(0, 0, 0, 0);
  const foot = u => { const [x, z] = X.spot(u, -.35); return raw(x, z) - .35; }, head = u => { const [x, z] = X.spot(u, .95); return H(x, z); };
  b.geo('rock', grid(nu, nv, (p, q) => {
    const u = (p * 2 - 1) * (f.L - .05), k = X.high(u), y0 = foot(u), y1 = Math.max(y0 + .02, head(u)), e = clamp(k / 1.2), t = Math.min(1, q / .88), cap = clamp((q - .88) / .12), y = lerp(y0, y1 + .05, t), up = y - y0, R = fn(u, up, sd), cr = Math.exp(-(((u - .16 * Math.sin(up * 2.6)) / .17) ** 2)) * smooth(.45, .85, up) * smooth(2.35, 1.7, up), o = R[0] - .62 * cr, c = R[1].map(w => w * lerp(1, .10, cr)), v = lerp(lerp(-.22, .30, t), 1.75, cap) - o * e * (1 - .55 * smooth(.8, 1, t)) * (1 - cap) * smooth(0, .10, t + .04), [x, z] = X.spot(u, v), Y = cap ? lerp(y, H(x, z) - .10, cap) : y, m = clamp(smooth(.62, 1, q + .30 * noise3(u * .7, up * .8, sd)) * .9 + .55 * smooth(.35, .75, noise3(u * .5 + 7, up * .6, sd)) * (reg === 5 ? .5 : 1)); void P;
    return [x, Y, z, u * .42, up * .42 + cap * .62, mixc(c, MOSS, m * (reg === 1 ? .6 : .85)).map(w => w * lerp(.55, 1, smooth(0, .9, up)))];
  }, { exact: 1 }));
  // what has come down from it lies at its foot
  for (let i = 0; i < (lo ? 9 : 18); i++) { const u = (r() * 2 - 1) * f.L * .9, k = .12 + .42 * r() * r() * clamp(X.high(u) / 2), [x, z] = X.spot(u, -.75 - r() * 1.5 - k * .5), [, c] = fn(u, 1, sd); boulder(b, x, H(x, z) + k * .3, z, k, { s: [1.15, .8, 1], moss: .45, seed: i * 2.3 + sd, c: c.map(w => w * .95) }); if (k > .34) b.solid(x, z, k * 1.6, k * 1.5, { y0: H(x, z) - 1, y1: H(x, z) + k * .9 }); }
  wallOf(b, me, X); hanging(b, me, X, r); if (reg === 5) quartz(b, me, X, r);
}
// Nobody walks into it, and from behind you can stand right at the edge
function wallOf(b, me, X) { const f = X.face, st = 1.3; for (let u = -f.L + st; u < f.L - .5; u += st) { const k = X.high(u); if (k < 1.0) continue; const [x, z] = X.spot(u, .06), [x1, z1] = X.spot(u + .4, .06), y = X.raw(x, z); b.solid(x, z, st + .12, 1.0, { ry: Math.atan2(-(z1 - z), x1 - x), y0: y - 1, y1: y + k - .45 }); } }
// Roots that come over the edge, and hang down
function hanging(b, me, X, r) { const f = X.face, H = (x, z) => me.def.H(x, z); for (let i = 0; i < (light() ? 5 : 11); i++) { const u = (r() * 2 - 1) * f.L * .7, k = X.high(u); if (k < 1.6) continue; const l = k * (.25 + .5 * r()), P = [], [xa, za] = X.spot(u, 2.0), Y = H(...X.spot(u, 1.2)); P.push([xa, H(xa, za) - .1, za]); { const [x, z] = X.spot(u + .1, 1.3); P.push([x, H(x, z) + .06, z]); } for (let j = 0; j < 6; j++) { const t = j / 5, w = u + .35 * Math.sin(t * 4 + i) * t, y = t * l, o = ROCK[X.reg]?.(w, Math.max(.1, k - y), X.sd)[0] ?? .3, [x, z] = X.spot(w, j ? lerp(.12, -.12, t) - o - .03 : .42); P.push([x, Y + (j ? -.05 : .09) - y, z]); } root(b, P, .04 + .05 * r(), ROOT[X.reg], i * 1.7); } }
// Crystals in the cracks of the white rock
function quartz(b, me, X, r) { const f = X.face; for (let i = 0; i < 7; i++) { const u = (r() * 2 - 1) * f.L * .55, y = .5 + r() * 1.9, k = X.high(u); if (k < y + .9) continue; const [x0, z0] = X.spot(u, -.35), Y = X.raw(x0, z0) - .35 + y, o = ROCK[5](u, y, X.sd)[0]; for (let j = 0; j < 5; j++) { const h = .16 + .26 * r(), a = (r() - .5) * 1.5, c = (r() - .5) * 1.2, [x, z] = X.spot(u + (r() - .5) * .24, -.05 - o); b.geo('gem_', new THREE.CylinderGeometry(0, h * .20, h, 6).translate(0, h / 2, 0), x, Y + (r() - .5) * .22, z, { rx: PI / 2 * -f.vz * .8 + c * .4, rz: PI / 2 * f.vx * .8 + a * .4, ry: 0, c: [.80, .92, 1.15] }); } } }
// The Burnt Hill: six-sided columns, as if somebody had made them
function columns(b, me, X) {
  const { face: f, sd } = X, lo = light(), r = RNG(Math.floor(sd * 997) + 9), H = (x, z) => me.def.H(x, z), R = lo ? .42 : .33, dx = R * Math.sqrt(3), dz = R * 1.5; b.at(0, 0, 0, 0); const A = Math.atan2(f.vx, f.vz);
  for (let j = -1; j < 4; j++) for (let i = -Math.ceil(f.L / dx); i <= Math.ceil(f.L / dx); i++) { const u = (i + (j & 1) * .5) * dx, v = .55 + (j - 1.2) * dz; if (Math.abs(u) > f.L - .2 || !i && (j < 1)) continue; const k = X.high(u); if (k < .5) continue; const [x, z] = X.spot(u, v), y0 = X.raw(...X.spot(u, -.35)) - .4, Y = H(...X.spot(u, 1.3)), n = hash(i, j, 9), cut = j < 1 ? (j < 0 ? .12 + .62 * n : .60 + .45 * n) : 1 + .05 * n, h = Math.min(Y + .12 + .10 * n, y0 + .4 + k * cut) - y0; if (j < 0 && n < .32) continue; if (h < .3) continue; const c = .80 + .34 * hash(i, j, 4), g = new THREE.CylinderGeometry(R * .985, R * .985, h, 6, 1); const lean = (hash(i, j, 2) - .5) * .025; b.geo('rock', g, x, y0 + h / 2, z, { ry: A + PI / 6, rx: lean, c: [.40 * c, .37 * c, .37 * c], uvs: [1.6, h * .45] }); if (n > .74 && j < 2) b.geo('rock', new THREE.CylinderGeometry(R * .9, R * .975, .05, 6), x, y0 + h + .024, z, { ry: A + PI / 6, c: [.55, .42, .18], uvs: [.4, .4] }); }
  for (let i = 0; i < (lo ? 10 : 20); i++) { const u = (r() * 2 - 1) * f.L * .85, [x, z] = X.spot(u, -1.15 - r() * 1.7), h = .3 + r() * .7; if (X.high(u) < 1) continue; b.geo('rock', new THREE.CylinderGeometry(R * .9, R * .9, h, 6), x, H(x, z) + R * .55, z, { rz: PI / 2 + (r() - .5) * .3, ry: r() * TAU, c: [.34, .31, .31], uvs: [1.5, h * .5] }); if (h > .7) b.solid(x, z, .6, .6, { y0: H(x, z) - 1, y1: H(x, z) + .5 }); }
  wallOf(b, me, X);
}
