// What a crossbow is made of: the stock (joinery), the lock with its winder (clock bench), the bow itself (smithy), and the bolts.
// Eight units are a metre, as in arms.js. The bolt flies along +y, and the groove that it lies in looks along +z.
import { THREE, PI, TAU, V3, clamp, lerp, smooth } from './core.js';
import { mat } from './tex.js';
import { woodMat } from './woodtex.js';
import { finish, lathe, tube, xf, merge, ball, bar, Q } from './shapes.js';

export const TIP = [2.28, 1.72, .17], NUT = [0, .16, .27], REST = 1.74; // where the string is tied on, where it is caught, and where it lies when nothing is wound
const loft = (F, nu, nv) => { const pos = [], uv = [], idx = [], req = [], W = nv + 1; for (let i = 0; i <= nu; i++) for (let j = 0; j <= nv; j++) { pos.push(...F(i / nu, j / nv)); uv.push(0, 0); req.push(1); if (i < nu && j < nv) { const a = i * W + j; idx.push(a, a + W, a + 1, a + 1, a + W, a + W + 1); } } return finish(pos, uv, idx, req, [...Array(nu + 1)].map((_, i) => [i * W, i * W + nv])); };
const key = (L, t) => { let i = 1; while (i < L.length - 1 && L[i][0] < t) i++; const a = L[i - 1], b = L[i], u = smooth(0, 1, clamp((t - a[0]) / (b[0] - a[0]))); return a.slice(1).map((v, k) => lerp(v, b[k + 1], u)); };

// ---------- the bow ----------
export const PROD = {
  F(u, v) { const s = 2 * u - 1, k = Math.abs(s), a = v * TAU, c = Math.cos(a), q = Math.sin(a), e = Math.sqrt(clamp((1 - k) * 40 + .02)), hy = lerp(.115, .05, Math.pow(k, .8)) * e, hz = lerp(.205, .085, Math.pow(k, 1.2)) * e; return [2.36 * s, 2.36 - .62 * Math.pow(k, 2.1) + Math.sign(c) * Math.pow(Math.abs(c), .7) * hy, .12 + .05 * k + Math.sign(q) * Math.pow(Math.abs(q), .7) * hz]; },
  R(u, v) { const a = v * TAU, c = Math.cos(a), s = Math.sin(a); return [lerp(-1.05, 1.05, u), 2.2 + Math.sign(c) * Math.pow(Math.abs(c), .5) * .2, .12 + Math.sign(s) * Math.pow(Math.abs(s), .5) * .2]; },
  nu: 60, nv: 28, kind: 'loft', len: 4.7, at: [0, 2.2], ax: 'x',
};
export const prod = () => loft(PROD.F, 84, 24);

// ---------- the stock ----------
//      how far along, half as wide, half as high, how high the middle lies
const ST = [[0, .15, .40, -.24], [.05, .19, .44, -.24], [.20, .18, .35, -.19], [.33, .125, .185, -.06], [.40, .13, .19, -.05], [.49, .20, .27, -.075], [.62, .20, .265, -.075], [.72, .155, .19, .0], [.94, .15, .18, .01], [1, .145, .17, .02]], Y0 = -2.95, Y1 = 2.62;
let SG = null; export const stockGeo = () => SG ||= loft((u, v) => { const [hx, hz, z] = key(ST, u), a = v * TAU, c = Math.cos(a), s = Math.sin(a), e = Math.sqrt(clamp(Math.min(u, 1 - u) * 70)); return [Math.sign(c) * Math.pow(Math.abs(c), .62) * hx * e, lerp(Y0, Y1, u), z + Math.sign(s) * Math.pow(Math.abs(s), .55) * hz * e]; }, 90, 26);
// The same with its place in the tree, so that the grain runs along it. K: how many of the units of the wood go into one of ours
export const grained = (g, K = 1.75, o = [1.7, 11, .4]) => { const h = g.clone(), P = h.attributes.position, A = new Float32Array(P.count * 3); for (let i = 0; i < P.count; i++) { A[i * 3] = P.getX(i) * K + o[0]; A[i * 3 + 1] = P.getY(i) * K + o[1]; A[i * 3 + 2] = P.getZ(i) * K + o[2]; } h.setAttribute('aO', new THREE.BufferAttribute(A, 3)); return h; };
let GG = null; const stock = wd => new THREE.Mesh(GG ||= grained(stockGeo()), woodMat(wd || 'walnut', { fin: .7 }));

// ---------- the mounts, all of them of the second metal ----------
export const mounts = () => [
  tube([[.17, 2.5, .0], [.34, 2.72, -.02], [.40, 3.05, -.02], [.26, 3.34, -.02], [0, 3.42, -.02], [-.26, 3.34, -.02], [-.40, 3.05, -.02], [-.34, 2.72, -.02], [-.17, 2.5, .0]], .05, 60, 10), // where you put your foot
  bar(.40, .14, .44, 0, 2.18, .02), bar(.36, .10, .40, 0, 2.56, .02), ...[-1, 1].flatMap(s => [bar(.035, 1.05, .30, s * .205, .16, -.07), ball(s * .225, .52, -.07, .045, 10), ball(s * .225, -.22, -.07, .045, 10)]),
  tube([[0, .06, -.30], [0, -.16, -.47], [0, -.60, -.52], [0, -1.05, -.47], [0, -1.30, -.38]], .042, 34, 8), ball(0, -1.32, -.37, .06, 12), loft((u, v) => { const [k, y] = key([[0, 0, -.05], [.22, .84, -.05], [.40, .97, -.03], [.55, 1.02, .01], [.88, 1.03, .13], [.94, 1.0, .14], [1, .80, .14]], u), a = v * TAU, c = Math.cos(a), s = Math.sin(a); return [Math.sign(c) * Math.pow(Math.abs(c), .62) * .185 * k, Y0 + y, -.24 + Math.sign(s) * Math.pow(Math.abs(s), .55) * .435 * k]; }, 24, 30), // the plate at the back end, against your shoulder
];

// ---------- what moves: the nut, the string, and the winder with its handle ----------
const cylX = (r, w, p, n = 26) => xf(lathe([[0, -w / 2], [r * .92, -w / 2], [r, -w / 2 + .015], [r, w / 2 - .015], [r * .92, w / 2], [0, w / 2]], n), p, Q(1, 0, 0));
const STEEL = () => mat2.s ||= new THREE.MeshStandardMaterial({ color: 0xaab0b8, metalness: 1, roughness: .26 }), BRASS = () => mat2.b ||= new THREE.MeshStandardMaterial({ color: 0xc79a4a, metalness: 1, roughness: .24 }), HEMP = () => mat2.h ||= new THREE.MeshStandardMaterial({ color: 0xcdbb93, metalness: 0, roughness: .9 }), mat2 = {};
const cord = (a, b, r = .026) => { const d = b.clone().sub(a), g = new THREE.CylinderGeometry(r, r, 1, 8), m = new THREE.Mesh(g, HEMP()); lay(m, a, b, d); return m; };
export function lay(m, a, b, d = b.clone().sub(a)) { m.position.copy(a).addScaledVector(d, .5); m.scale.set(1, d.length(), 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.normalize()); }
let CG = null, XG = null; const crankG = () => CG ||= merge([cylX(.05, .30, [.13, 0, 0]), xf(tube([[0, 0, 0], [0, .28, 0], [0, .52, 0]], .042, 12, 8), [.27, 0, 0]), cylX(.06, .28, [.42, .52, 0]), ball(.57, .52, 0, .072, 12)]);
const caseG = () => XG ||= merge([cylX(.26, .16, [.30, 0, 0], 34), cylX(.20, .05, [.40, 0, 0], 34), ...[0, 1, 2, 3, 4, 5].map(i => ball(.39, Math.cos(i / 6 * TAU) * .225, Math.sin(i / 6 * TAU) * .225, .022, 8)), bar(.07, 1.02, .07, .235, .66, .10)]);
export const WAT = [0, -.52, -.05]; // where the winder sits
export function extra(g, it) {
  const add = (m, n) => { m.castShadow = m.receiveShadow = true; if (n) m.userData[n] = 1; g.add(m); return m; }; add(stock(it?.xw), 'stock'); add(new THREE.Mesh(bar(.075, 1.96, .030, 0, 1.27, .194), mat('leather', { vc: false, rep: [1, 1], color: 0xe8dcc0 })));
  add(new THREE.Mesh(xf(cylX(.115, .15, [0, 0, 0], 22), [NUT[0], NUT[1], NUT[2] - .07]), STEEL()), 'nut'); const w = add(new THREE.Mesh(caseG(), BRASS()), 'winder'), c = add(new THREE.Mesh(crankG(), STEEL()), 'crank'); w.position.set(...WAT); c.position.set(WAT[0] + .28, WAT[1], WAT[2]); c.rotation.x = -2.1;
  const L = V3(-TIP[0], TIP[1], TIP[2]), R = V3(TIP[0], TIP[1], TIP[2]), M = V3(0, REST - .03, NUT[2] - .055); add(cord(L, M), 'string'); add(cord(M, R), 'string2');
}

// ---------- the bolts ----------
let BG = null; const paint = (g, c) => { g = g.index ? g.toNonIndexed() : g; const m = g.attributes.position.count, B = new Float32Array(m * 3); for (let i = 0; i < m; i++) { B[i * 3] = c[0]; B[i * 3 + 1] = c[1]; B[i * 3 + 2] = c[2]; } g.setAttribute('color', new THREE.BufferAttribute(B, 3)); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'color'].includes(k)) g.deleteAttribute(k); return g; };
// In metres, with the point at 0 and the shaft behind it along -z ... it flies towards +z
export function boltGeo() {
  if (BG) return BG; const L = [], put = (g, c) => { g.computeVertexNormals(); L.push(paint(g, c)); }, sh = new THREE.CylinderGeometry(.0058, .0052, .27, 10); sh.rotateX(PI / 2); sh.translate(0, 0, -.185); put(sh, [.74, .58, .34]); const hd = new THREE.CylinderGeometry(0, .0125, .062, 4); hd.rotateX(PI / 2); hd.translate(0, 0, -.031); put(hd, [.50, .52, .56]); const so = new THREE.CylinderGeometry(.0076, .0064, .03, 10); so.rotateX(PI / 2); so.translate(0, 0, -.072); put(so, [.30, .31, .34]);
  for (let i = 0; i < 3; i++) { const f = new THREE.BoxGeometry(.0012, .017, .062); f.translate(0, .0135, -.282); f.rotateZ(i / 3 * TAU); put(f, i ? [.72, .66, .54] : [.55, .12, .08]); }
  const n = L.reduce((a, g) => a + g.attributes.position.count, 0), G = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'color']) { const A = new Float32Array(n * 3); let o = 0; for (const g of L) { A.set(g.attributes[k].array, o); o += g.attributes[k].array.length; } G.setAttribute(k, new THREE.BufferAttribute(A, 3)); } return BG = G;
}
let BM = null; export const boltMat = () => BM ||= Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .55, metalness: .25 }), { userData: { keep: 1 } });
