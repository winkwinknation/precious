// The four golems that come along with you: their heads, what they carry, and how they hold it. The body itself is in golemkit.js, what they do in a fight is in guards.js.
// In metres, looking towards +z, x to their left. Every tool has its own space, and the hands hold on to places in it.
import { THREE, V3, PI, TAU, clamp, lerp, smooth, damp } from './core.js';
import { light } from './tex.js';
import { rod, W2 } from './indoors.js';
import { shell } from './huskkit.js';
import { reach } from './smith.js';

export const GLOOK = {
  shield: { s: 1.10, w: 1.18, d: 1.14, sh: 1.20, arm: 1.20, hd: 'great' }, lancer: { s: 1.09, w: .96, d: .98, sh: 1.06, arm: 1.02, hd: 'crest' }, slinger: { s: 1.00, w: .90, d: .92, sh: .98, arm: .94, hd: 'hood' }, lamper: { s: 1.03, w: .98, d: 1.00, sh: .98, arm: .94, hd: 'lantern' },
};
export const GHEAD = {
  great: [[0, .094, .100], [.045, .116, .121], [.14, .125, .1285], [.215, .121, .1245], [.238, .104, .108], [.244, .002, .002]], crest: [[0, .078, .082], [.04, .108, .113], [.13, .123, .1265], [.205, .109, .113], [.252, .066, .070], [.270, .002, .002]],
  hood: [[0, .076, .080], [.04, .104, .110], [.13, .119, .1235], [.21, .106, .108], [.256, .060, .064], [.274, .002, .002]], lantern: [[0, .076, .080], [.04, .104, .110], [.13, .121, .1255], [.21, .104, .107], [.244, .062, .064], [.252, .002, .002]],
};
export const GLOWS = { lamper: [0, .296, 0, .021] }; // a light on the head: where it is, how large
const DK = [.10, .095, .09], IR = [.30, .29, .28], LE = [.30, .17, .10], RED = [.40, .045, .04], GRN = [.12, .17, .09], BLU = [.09, .15, .24];
const cone = (r, h, k = 6) => new THREE.ConeGeometry(r, h, k);

export function ghead(b, hd, { P, D, T, E, nail, tor, lo }) {
  if (hd === 'great') { // flat on top, with a cross in front
    W2(b, 'gplate', .013, .118, .010, 0, .064, .1245, { r: .003, c: T }); W2(b, 'gplate', .176, .014, .012, 0, .186, .1185, { r: .004, c: T }); W2(b, 'gplate', .013, .040, .010, 0, .206, .1220, { r: .003, c: T }); E(b, [.236, .107, .111], .007);
    for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) nail(b, s * (.030 + i * .017), .030 + j * .018, .1185 - .0045 * i, .0038, DK);
  }
  if (hd === 'crest') { // a brush of red hair from the forehead to the neck
    const N = lo ? 15 : 30, at = i => { const a = lerp(-.62, 2.35, i / N); return [a, .118 + Math.cos(a) * .148, -Math.sin(a) * .124]; };
    for (let i = 0; i <= N; i++) { const [a, y, z] = at(i), h = .070 + .028 * Math.sin(i / N * PI); for (const s of lo ? [0] : [-1, 1]) b.geo('gsoft', cone(.0088, h, 5), s * .0060, y + Math.cos(a) * h * .46, z - Math.sin(a) * h * .46, { rx: -a, rz: s * .07, s: [1, 1, 1.5], c: RED.map(v => v * (.82 + .30 * ((i * 7 + s) % 3) / 2)) }); }
    rod(b, 'gplate', [...Array(9)].map((_, i) => { const [, y, z] = at(i / 8 * N); return [0, y, z]; }), .0095, { n: 18, k: 7, c: T }); for (const s of [-1, 1]) W2(b, 'gplate', .010, .066, .058, s * .106, .046, .056, { r: .004, c: P, ry: s * .30 });
  }
  if (hd === 'hood') { // a hood of green cloth, and a scarf
    b.geo('gsoft', shell([[-.040, .132, .128, -.012], [.03, .133, .134, -.008], [.13, .134, .137, -.008], [.205, .124, .126, -.010], [.262, .082, .088, -.020], [.296, .034, .038, -.036], [.304, .002, .002, -.040]], { a0: .86, a1: TAU - .86, n: lo ? 16 : 30, soft: 1 }), 0, 0, 0, { c: GRN });
    rod(b, 'gsoft', [...Array(11)].map((_, i) => { const a = i / 10 * PI; return [Math.cos(a) * .101, .060 + Math.sin(a) * .162, .092 - .030 * Math.sin(a) ** 3]; }), .0085, { n: 24, k: 6, c: GRN.map(v => v * 1.35) }); b.geo('gsoft', new THREE.TorusGeometry(.092, .026, 8, lo ? 16 : 28), 0, -.020, 0, { rx: PI / 2, s: [1, 1, .8], c: GRN.map(v => v * .8) });
  }
  if (hd === 'lantern') { // a little lantern on top of the head
    b.geo('gplate', new THREE.CylinderGeometry(.040, .046, .010, 18), 0, .256, 0, { c: T }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + .3; rod(b, 'gplate', [[Math.cos(a) * .034, .258, Math.sin(a) * .034], [Math.cos(a) * .034, .334, Math.sin(a) * .034]], .0032, { n: 1, k: 5, c: T }); } b.geo('gplate', new THREE.CylinderGeometry(.018, .046, .024, 18), 0, .345, 0, { c: P }); b.geo('gplate', new THREE.TorusGeometry(.012, .0026, 5, 16), 0, .368, 0, { c: T }); void D; void tor;
  }
}
export function gextra(add, kind, { P, D, T, nail, wd, lo, w, d, L, apron }) {
  if (kind === 'shield') { // more iron on the shoulders than anybody else
    for (const s of ['L', 'R']) add('ua' + s, 'p', b => { const q = s === 'L' ? 1 : -1, A = L.arm; for (let i = 0; i < 2; i++) b.geo('gplate', shell([[-.150 + i * .040, (.092 - i * .002) * A, (.092 - i * .002) * A], [-.104 + i * .040, (.090 - i * .002) * A, (.090 - i * .002) * A]], { n: lo ? 14 : 24 }), q * .010, 0, 0, { c: i ? P : D }); b.geo('gplate', shell([[.040, .070, .080], [.090, .064, .078], [.150, .056, .074]], { a0: q > 0 ? .5 : PI + .5, a1: q > 0 ? PI - .5 : TAU - .5, n: 12, soft: 1 }), q * .020, 0, 0, { c: P }); });
    add('hips', 'p', b => { for (const s of [-1, 1]) for (let i = 0; i < 2; i++) W2(b, 'gplate', .118, .125, .012, s * .078, -.110 - i * .100, .150 * d + .014 + i * .010, { r: .010, c: i ? P : D, rx: -.10 }); });
  }
  if (kind === 'lancer') { add('uaL', 'p', b => { b.geo('gplate', new THREE.CylinderGeometry(.098, .098, .010, 30), .100, .012, 0, { rz: PI / 2, c: P }); b.geo('gplate', new THREE.TorusGeometry(.098, .0065, 6, 34), .100, .012, 0, { ry: PI / 2, c: T }); b.geo('gplate', new THREE.SphereGeometry(.032, 16, 10, 0, TAU, 0, PI / 2), .104, .012, 0, { rz: -PI / 2, c: T }); }); add('hips', 'p', b => apron(b, .088, .50, .178 * d, RED, lo)); }
  if (kind === 'slinger') { add('hips', 'p', b => { const x = .182 * w; b.geo('gsoft', new THREE.SphereGeometry(.070, lo ? 12 : 20, lo ? 8 : 14), x, -.075, .015, { s: [.62, 1.05, .95], c: LE }); W2(b, 'gsoft', .012, .070, .110, x + .030, -.045, .015, { r: .005, c: LE.map(v => v * .75), rz: -.22 }); nail(b, x + .044, -.072, .015, .009); }); add('hips', 'p', b => apron(b, .120, .30, .178 * d, GRN, lo)); }
  if (kind === 'lamper') { add('hips', 'p', b => { apron(b, .112, .56, .178 * d, BLU, lo); W2(b, 'gsoft', .120, .010, .004, 0, -.462, .206 * d + .012, { r: .001, c: [.62, .46, .16] }); }); add('hips', 'p', b => { const x = -.186 * w; b.geo('gplate', new THREE.CylinderGeometry(.026, .034, .070, 16), x, -.070, .02, { c: T }); b.geo('gplate', new THREE.CylinderGeometry(.009, .012, .030, 10), x, -.022, .02, { c: T }); }); }
  void IR; void wd;
}

// ---------- what they carry ----------
// own(f): one group out of a builder. wd: the wood of their arms. M: the light of the heart
export function tool(kind, { plate: P, trim: T, own, wd, M, H }) {
  const g = new THREE.Group(), lo = light(), D = P.map(v => v * .72), glow = (r, x, y, z, disc) => { const m = new THREE.Mesh(disc ? new THREE.CircleGeometry(r, 26) : new THREE.SphereGeometry(r, 14, 10), M); m.position.set(x, y, z); g.add(m); return m; }, halo = (s, x, y, z) => { const h = new THREE.Sprite(H); h.scale.setScalar(s); h.position.set(x, y, z); g.add(h); return h; };
  if (kind === 'shield') { // y = 0 is the lower end. It is bent a little, like a roof tile
    const W = .315, HH = 1.16, wide = v => W * (v < .30 ? lerp(.34, 1, Math.sin(v / .30 * PI / 2)) : 1 - .05 * smooth(.8, 1, v)), top = u => HH - .040 * u * u, at = (u, v, o = 0) => { const y = v * top(u), x = u * wide(v); return [x, y, .055 - .105 * (x / W) ** 2 + .022 * Math.sin(v * PI) + o]; };
    g.add(own(b => {
      const nu = lo ? 12 : 22, nv = lo ? 14 : 26, face = (o, c, lim = 1) => { const G = new THREE.BufferGeometry(), p = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) p.push(...at((i / nu * 2 - 1) * lim, lerp((1 - lim) * .5 + .0, 1 - (1 - lim) * .28, j / nv), o)); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, q = a + nu + 1; I.push(a, a + 1, q, a + 1, q + 1, q); } G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(p.flatMap((v, i) => i % 3 === 2 ? [] : [v * 3]), 2)); G.setIndex(I); G.computeVertexNormals(); b.geo('gplate', G, 0, 0, 0, { c }); };
      face(0, P); face(-.014, D); face(.004, D.map(v => v * .8), .80); const ring = (lim, o, r, c) => { const Q = []; const v0 = (1 - lim) * .5, v1 = 1 - (1 - lim) * .28; for (let i = 0; i <= 12; i++) Q.push(at(lim, lerp(v0, v1, i / 12), o)); for (let i = 1; i <= 8; i++) Q.push(at(lerp(lim, -lim, i / 8), v1, o)); for (let i = 1; i <= 12; i++) Q.push(at(-lim, lerp(v1, v0, i / 12), o)); for (let i = 1; i < 6; i++) Q.push(at(lerp(-lim, lim, i / 6), v0, o)); Q.push(at(lim, v0, o)); rod(b, 'gplate', Q, r, { n: lo ? 60 : 130, k: 7, c }); }; ring(1, -.007, .0125, T); ring(.80, .005, .0055, T);
      rod(b, 'gplate', [...Array(8)].map((_, i) => at(0, .06 + i / 7 * .28, .006)), .009, { n: 10, k: 6, c: T }); rod(b, 'gplate', [...Array(5)].map((_, i) => at(0, .74 + i / 4 * .22, .006)), .009, { n: 8, k: 6, c: T }); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) { const q = at(s * .90, .22 + i * .148, .004); b.geo('gplate', new THREE.SphereGeometry(.0088, 10, 8), ...q, { c: T }); }
      const e = at(0, .54, .010); b.geo('gplate', new THREE.TorusGeometry(.092, .010, 8, 36), ...e, { c: T }); b.geo('gplate', new THREE.CircleGeometry(.090, 30), e[0], e[1], e[2] + .001, { c: D.map(v => v * .6) });
      { const x = 0, y = e[1] - .046, z = e[2] + .006, C = [[.015, 0], [.018, .006], [.034, .030], [.042, .062], [.043, .082]].map(q => new THREE.Vector2(...q)); b.geo('gplate', new THREE.LatheGeometry(C, 22), x, y, z, { s: [1, 1, .32], c: T }); b.geo('gplate', new THREE.TorusGeometry(.043, .0035, 5, 24), x, y + .082, z, { rx: PI / 2, s: [1, .32, 1], c: T }); } // the little cup of the first carriers
      for (const y of [.62, .74]) rod(b, 'gsoft', [[-.10, y, -.012], [0, y, -.060], [.10, y, -.012]], .011, { n: 10, k: 6, c: LE }); rod(b, 'gplate', [[-.125, .68, .012], [0, .68, -.046], [.125, .68, .012]], .010, { n: 10, k: 7, c: IR });
    })); for (const [u, v] of [[0, .93]]) { const q = at(u, v, .012); glow(.017, q[0], q[1], q[2], 1); }
  }
  if (kind === 'lancer') { // the fist closes at y = 0
    g.add(own(b => { rod(b, wd, [[0, -.98, 0], [0, .20, 0], [0, 1.16, 0]], .0165, { n: 2, k: lo ? 7 : 11 }); b.geo('gplate', cone(.0165, .075, 10), 0, -1.015, 0, { rx: PI, c: IR }); b.geo('gplate', new THREE.CylinderGeometry(.021, .021, .030, 14), 0, -.970, 0, { c: T }); for (const y of [-.10, .10]) b.geo('gsoft', new THREE.CylinderGeometry(.0195, .0195, .13, 12), 0, y, 0, { c: LE });
      b.geo('gplate', new THREE.CylinderGeometry(.013, .024, .115, 14), 0, 1.200, 0, { c: P }); b.geo('gplate', new THREE.TorusGeometry(.022, .005, 6, 18), 0, 1.150, 0, { rx: PI / 2, c: T }); rod(b, 'gplate', [[-.066, 1.262, 0], [-.030, 1.232, 0], [.030, 1.232, 0], [.066, 1.262, 0]], .0075, { n: 12, k: 6, c: T });
      { const G = new THREE.BufferGeometry(), O = [[0, 1.250, .0], [.036, 1.330, 0], [.027, 1.440, 0], [0, 1.590, 0], [-.027, 1.440, 0], [-.036, 1.330, 0]], p = [], F = V3(0, 1.36, .0105), K = V3(0, 1.36, -.0105); for (let i = 0; i < 6; i++) { const a = O[i], q = O[(i + 1) % 6]; p.push(...a, ...q, F.x, F.y, F.z, ...q, ...a, K.x, K.y, K.z); } G.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); G.setAttribute('uv', new THREE.Float32BufferAttribute(p.flatMap((v, i) => i % 3 === 2 ? [] : [v * 4]), 2)); G.computeVertexNormals(); b.geo('gplate', G, 0, 0, 0, { c: P.map(v => Math.min(1, v * 1.25)) }); } }));
    const n = lo ? 7 : 13, F = new THREE.PlaneGeometry(.30, .135, n, 3); F.translate(.165, 0, 0); const q = F.attributes.position; for (let i = 0; i < q.count; i++) q.setY(i, q.getY(i) * (1 - .78 * clamp(q.getX(i) / .315))); const f = new THREE.Mesh(F, new THREE.MeshStandardMaterial({ color: 0x9a1a14, roughness: .9, side: THREE.DoubleSide })); f.position.y = 1.055; f.castShadow = true; g.add(f); g.userData.flag = { f, x: Float32Array.from(q.array) }; g.userData.mine = [f];
  }
  if (kind === 'slinger') { // hangs down from y = 0
    g.add(own(b => { for (const s of [-1, 1]) rod(b, 'gsoft', [[0, .02, 0], [s * .014, -.16, 0], [s * .030, -.352, 0]], .0042, { n: 8, k: 5, c: LE }); b.geo('gsoft', new THREE.SphereGeometry(.040, 14, 8, 0, TAU, PI / 2, PI / 2), 0, -.352, 0, { s: [1, .85, .72], c: LE.map(v => v * .8) }); b.geo('gplate', new THREE.TorusGeometry(.012, .0032, 6, 16), 0, .024, 0, { ry: PI / 2, c: T }); })); g.userData.ball = [glow(.0245, 0, -.356, 0), halo(.26, 0, -.356, 0)];
  }
  if (kind === 'lamper') { // a shepherd’s staff with a lantern on its hook
    g.add(own(b => { rod(b, wd, [[0, -1.0, 0], [0, .10, 0], [0, .72, 0]], .0165, { n: 2, k: lo ? 7 : 11 }); b.geo('gplate', new THREE.CylinderGeometry(.021, .018, .055, 14), 0, -.985, 0, { c: T }); b.geo('gplate', new THREE.CylinderGeometry(.020, .020, .040, 14), 0, .715, 0, { c: T }); rod(b, 'gplate', [[0, .72, 0], [0, .84, .004], [0, .925, .060], [0, .930, .130], [0, .880, .172], [0, .845, .160]], .0085, { n: 26, k: 8, c: IR }); b.geo('gsoft', new THREE.CylinderGeometry(.0195, .0195, .15, 12), 0, 0, 0, { c: LE });
      const y = .845, z = .165; b.geo('gplate', new THREE.TorusGeometry(.016, .003, 5, 18), 0, y - .010, z, { c: IR }); b.geo('gplate', cone(.066, .050, lo ? 6 : 6), 0, y - .050, z, { c: P }); for (const e of [-.080, -.232]) b.geo('gplate', new THREE.CylinderGeometry(.062, .062, .010, 6), 0, y + e, z, { c: T }); b.geo('gplate', new THREE.CylinderGeometry(.040, .054, .020, 6), 0, y - .246, z, { c: P }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + PI / 6; rod(b, 'gplate', [[Math.sin(a) * .056, y - .080, z + Math.cos(a) * .056], [Math.sin(a) * .056, y - .232, z + Math.cos(a) * .056]], .0036, { n: 1, k: 5, c: T }); } }));
    const gl = new THREE.Mesh(new THREE.CylinderGeometry(.050, .050, .144, 6, 1, true), new THREE.MeshBasicMaterial({ color: M.color, transparent: true, opacity: .16, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })); gl.position.set(0, .845 - .156, .165); g.add(gl); g.userData.mine = [gl]; g.userData.core = [glow(.026, 0, .845 - .158, .165), halo(.62, 0, .845 - .158, .165)]; g.userData.at = V3(0, .845 - .158, .165);
  }
  return g;
}

// ---------- how they hold it ----------
// q.st: rest, walk, fight or down. q.go1: 1 at the moment of a blow and falling to 0. Everything runs through one list of numbers that is blended, so nothing ever jumps.
// [0-2] where the tool is, [3-5] how it is turned (x, y, z), [6-8] left hand in the space of the tool, [9-11] right hand, [12] how much the left hand holds on, [13] the right one, [14] twist of the body, [15] lean forward
const Q = {
  shield: { rest: [0, 0, .40, -.05, 0, 0, .13, 1.155, .012, -.13, 1.155, .012, 1, 1, 0, .05], walk: [.335, .26, .125, 0, .95, .03, 0, .68, -.055, 0, .68, -.055, 1, 0, 0, .03], fight: [.05, .20, .47, -.02, .08, 0, .055, .68, -.050, -.090, .62, -.040, 1, 1, .10, .14], down: [0, 0, .46, -.10, 0, 0, .10, .66, -.05, -.10, .66, -.05, 1, 1, 0, .16] },
  lancer: { rest: [-.43, 1.04, .15, 0, 0, 0, 0, .3, 0, 0, 0, 0, 0, 1, 0, 0], walk: [-.40, 1.10, .13, .10, 0, .02, 0, .3, 0, 0, 0, 0, 0, 1, 0, 0], fight: [-.17, 1.07, -.03, 1.62, 0, -.07, 0, .37, 0, 0, 0, 0, 1, 1, -.50, .10], down: [-.40, 1.04, .22, .02, 0, 0, 0, .3, 0, 0, 0, 0, 0, 1, 0, .26] },
  slinger: { rest: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0], walk: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .03], fight: [-.36, 1.56, .12, 0, 0, 0, .58, -.16, .36, 0, 0, 0, 1, 1, -.30, .02], down: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, .28] },
  lamper: { rest: [-.42, 1.02, .17, 0, .25, 0, 0, .3, 0, 0, 0, 0, 0, 1, 0, 0], walk: [-.40, 1.08, .16, .07, .15, .02, 0, .3, 0, 0, 0, 0, 0, 1, 0, 0], fight: [-.33, 1.12, .33, .10, .30, 0, 0, .22, 0, 0, 0, 0, 0, 1, -.10, .06], down: [-.40, 1.02, .24, 0, .2, 0, 0, .3, 0, 0, 0, 0, 0, 1, 0, .26] },
};
const HOLD = { shield: [V3(1, 0, 0), V3(0, 1, 0)], lancer: [V3(0, 1, 0), V3(0, 1, 0)], slinger: [V3(0, 1, 0), V3(0, 1, 0)], lamper: [V3(0, 1, 0), V3(0, 1, 0)] }, qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), qc = new THREE.Quaternion(), qd = new THREE.Quaternion(), T1 = V3(), H1 = V3(), M4 = new THREE.Matrix4(), OUTL = V3(.75, -.55, -.35), OUTR = V3(-.75, -.55, -.35);
const bump = (a, p, w) => a > 0 ? smooth(p - w, p, a) * smooth(p + w, p, a) : 0;
export function stance(q, dt) {
  const k = q.go.k, b = q.b, S = Q[k], st = q.on < .5 ? 'down' : q.st || (q.sp > .25 ? 'walk' : 'rest'), P = S[st], V = q.pose ||= P.slice(), f = Math.min(1, dt * (st === 'fight' ? 9 : 5.5)); for (let i = 0; i < 16; i++) V[i] += (P[i] - V[i]) * f;
  q.kn = damp(q.kn || 0, st === 'down' ? 1 : 0, 4, dt); if (q.blow > 0) q.blow = Math.max(0, q.blow - dt / (q.blowT || .7)); const a = q.blow > 0 ? 1 - q.blow : 0, W = V.slice(), t = q.t; q.whirl = (q.whirl || 0) + dt * (a > 0 && a < .70 ? 17 : 3.2);
  // the blow: back a little, and then forward
  if (a > 0 && k === 'shield') { const e = bump(a, .42, .30); W[2] += .27 * e - .09 * bump(a, .12, .12); W[15] += .22 * e; W[1] += .03 * e; } if (q.jolt > 0) { q.jolt = Math.max(0, q.jolt - dt * 4.5); if (k === 'shield') { W[2] -= .07 * q.jolt; W[3] -= .10 * q.jolt; } W[15] -= .10 * q.jolt; }
  if (a > 0 && k === 'lancer') { const e = bump(a, .40, .26); W[2] += .47 * e - .15 * bump(a, .13, .13); W[7] -= .33 * e; W[14] += .62 * e; W[15] += .24 * e; } if (k === 'lancer' && st === 'fight') { W[1] += .012 * Math.sin(t * 2.6); W[3] += .012 * Math.sin(t * 2.1); }
  if (k === 'slinger' && V[13] > .02) { const up = a > 0 ? smooth(0, .12, a) * smooth(.80, .70, a) : 0, th = bump(a, .82, .14); W[0] += .10 * up + .16 * th; W[1] += .50 * up - .10 * th; W[2] += -.10 * up + .34 * th; W[15] += .20 * th; W[14] += .45 * th; }
  if (k === 'lamper' && a > 0) { const e = smooth(0, .25, a) * smooth(1, .7, a); W[1] += .30 * e; W[2] += .04 * e; W[3] -= .08 * e; W[8] = .30 * e; }
  // kneeling
  const kn = smooth(0, 1, q.kn); if (kn > .001) { b.hips.position.y -= .425 * kn; for (const [n, x] of [['thL', -1.46], ['shL', 1.50], ['ftL', -.04], ['thR', .12], ['shR', 1.46], ['ftR', .55]]) b[n].rotation.x = lerp(b[n].rotation.x, x, kn); if (k !== 'shield') W[1] = Math.max(W[1] - .06 * kn, k === 'slinger' ? 0 : .99); }
  b.spine.rotation.y += W[14] * .55; b.chest.rotation.y += W[14] * .45; b.spine.rotation.x += W[15] * .6; b.chest.rotation.x += W[15] * .4; b.head.rotation.y -= W[14] * .8;
  const g = q.tool; if (k === 'slinger') { const w = V[13], ua = b.uaR, fa = b.faR; qa.copy(ua.quaternion); qb.copy(fa.quaternion); if (w > .01) { T1.set(W[0], W[1], W[2]); H1.set(.25, .25, 1); reach(q, 'R', T1, H1, OUTR); ua.quaternion.slerpQuaternions(qa, qc.copy(ua.quaternion), w); fa.quaternion.slerpQuaternions(qb, qd.copy(fa.quaternion), w); }
    if (V[12] > .01) { const wl = V[12]; qa.copy(b.uaL.quaternion); qb.copy(b.faL.quaternion); reach(q, 'L', T1.set(.20, 1.40, .50), H1.set(0, 1, .2), OUTL); b.uaL.quaternion.slerpQuaternions(qa, qc.copy(b.uaL.quaternion), wl); b.faL.quaternion.slerpQuaternions(qb, qd.copy(b.faL.quaternion), wl); } q.grip = 1; q.grip2 = .25;
    hand(q, 'R', g.position); /* it hangs from the hand, or flies round over the head */ const fly = a > 0 && a < .78 ? smooth(0, .10, a) : 0, sw = .10 * Math.sin(t * 2.1) + .16 * clamp(q.sp / 1.4) * Math.sin(q.ph), x = Math.cos(q.whirl), z = Math.sin(q.whirl); T1.set(lerp(sw * .4, x, fly), lerp(-1, .16, fly), lerp(-sw, z, fly)).normalize(); g.quaternion.setFromUnitVectors(H1.set(0, -1, 0), T1); const on = !(a > .74) && !(q.empty > 0); if (q.empty > 0) q.empty -= dt; if (a > .74 && q.blow > 0) q.empty = .45; for (const m of g.userData.ball) m.visible = on && q.on > .5; return; }
  g.position.set(W[0], W[1], W[2]); g.rotation.set(W[3], W[4], W[5], 'YXZ'); if (st === 'walk' && k !== 'shield') g.position.y += .012 * Math.abs(Math.cos(q.ph)); g.updateMatrix(); q.root.updateMatrix();
  const one = (s, i, w, out, h) => { const ua = b['ua' + s], fa = b['fa' + s]; if (w < .01) return; qa.copy(ua.quaternion); qb.copy(fa.quaternion); T1.set(W[i], W[i + 1], W[i + 2]).applyMatrix4(g.matrix); H1.copy(h).applyQuaternion(g.quaternion); reach(q, s, T1, H1, out); if (w < .99) { ua.quaternion.slerpQuaternions(qa, qc.copy(ua.quaternion), w); fa.quaternion.slerpQuaternions(qb, qd.copy(fa.quaternion), w); } };
  const top = k === 'shield' ? clamp((W[7] - .72) / .3) : 1, hh = k === 'shield' ? H1.clone().set(top, 1 - top, 0).normalize() : HOLD[k][1]; one('L', 6, k === 'lamper' ? 0 : V[12], OUTL, k === 'shield' ? hh.clone() : hh); one('R', 9, V[13], OUTR, k === 'shield' ? hh.clone().multiplyScalar(top > .5 ? 1 : 1) : hh); q.grip = V[13] > .4 || k === 'lamper' ? 1 : 0; q.grip2 = V[12] > .4 ? 1 : 0;
  const F = g.userData.flag; if (F) { const p = F.f.geometry.attributes.position, u = W[3]; for (let i = 0; i < p.count; i++) { const x = F.x[i * 3], y = F.x[i * 3 + 1], e = clamp(x / .3); p.setXYZ(i, x * (1 - .06 * e), y - .10 * e * e * (u > .8 ? 0 : 1), .040 * e * Math.sin(t * 5.2 - x * 17)); } p.needsUpdate = true; F.f.rotation.set(u > .8 ? 0 : 0, u > .8 ? PI / 2 : 2.4, u > .8 ? 0 : 0); if (u > .8) for (let i = 0; i < p.count; i++) { const x = F.x[i * 3], e = clamp(x / .3); p.setX(i, x * (1 - .06 * e)); } }
  const C = g.userData.core; if (C) { const e = q.on * (1 + (a > 0 ? 1.4 * bump(a, .45, .4) : 0)); C[1].scale.setScalar(.62 * (.94 + .06 * Math.sin(t * 7.3)) * e + .001); }
}
// where the fist is, in the space of the whole figure
export function hand(q, s, out) { const b = q.b, G = s === 'R' ? q.G : q.G2; for (const n of ['hips', 'spine', 'chest', 'ua' + s, 'fa' + s]) b[n].updateMatrix(); M4.multiplyMatrices(b.hips.matrix, b.spine.matrix).multiply(b.chest.matrix).multiply(b['ua' + s].matrix).multiply(b['fa' + s].matrix); return out.copy(G.p).applyMatrix4(M4); }