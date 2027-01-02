// Things in the city that arrive because of the player: better fittings for the stall and the shop, the later public works, and the trading ship at the quay.
import { trades$cameAs as cameAs } from './core.js'; import { S } from './state.js';
import { THREE, V3, RNG, PI, TAU, GLSL_NOISE } from './core.js';
import { Builder } from './world.js'; import { stoneMesh } from './gems.js';

const E = PI / 2, OAK = [.42, .3, .22];
// Where the pieces stand, for as many as there is room for: x, y, z and size.
export function place(w, N, i) {
  if (w === 'stall') { const L = { 8: [4, 4], 10: [5, 5], 12: [6, 6], 16: [6, 5, 5] }[N] || [4, 4]; let r = 0, j = i; while (r < L.length - 1 && j >= L[r]) j -= L[r++]; const n = L[r], sp = N < 9 ? .7 : 2.36 / Math.max(L[0] - 1, 1), lift = N < 9 ? 0 : r * .11; return [-10 + (j - (n - 1) / 2) * sp, (N < 9 ? .9 : .905) + lift, N < 9 ? (r ? 12.0 : 12.42) : 12.4 - r * (L.length > 2 ? .31 : .4), N < 9 ? 1.35 : N < 16 ? 1.22 : 1.12]; }
  const m = N / 2, q = i >> 1, side = i % 2 ? -1 : 1, L = { 8: [4, 4], 10: [5, 5], 12: [6, 6], 16: [6, 5, 5], 20: [5, 5, 5, 5] }[m] || [4, 4]; let r = 0, j = q; while (r < L.length - 1 && j >= L[r]) j -= L[r++]; const n = L[r], sp = 3.3 / Math.max(L[0] - 1, 1), k = m < 10 ? 2.9 : m < 12 ? 2.6 : m < 16 ? 2.3 : 2.05, two = L.length === 2; return [-18 + (r === 3 ? 3.5 : two ? 4.25 - r * .55 : 4.45 - r * .46), r === 3 ? 8.22 : 6.85 + r * (two ? .31 : .27), -91.6 + side * (3.35 + (j - (n - 1) / 2) * (N < 17 ? .85 : sp * .93)), k];
}
const rod = (b, m, a, c, r, o = {}, n = 5) => { const A = V3(...a), C = V3(...c), d = C.clone().sub(A), g = new THREE.CylinderGeometry(o.r1 ?? r, r, d.length(), n, 1, true); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d.normalize())); const p = A.add(C).multiplyScalar(.5); return b.geo(m, g, p.x, p.y, p.z, o); };

// ---------- the stall ----------
export { stallFit } from './stalls.js';
export const STALL_LAMPS = [V3(-11.47, 1.54, 12.86), V3(-8.53, 1.54, 12.86)];

// ---------- the shop on Guild Row ----------
export { shopFit } from './stalls.js';
export const SHOP_LAMPS = [V3(-12.38, 8.98, -97.1), V3(-12.38, 8.98, -86.1)];

// ---------- the public works ----------
// The great lens: two long arms of light, going round all night.
export function beams() {
  const g = new THREE.Group(), u = { k: { value: 0 } }, m = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 p,n,v;void main(){p=position;vec4 w=modelViewMatrix*vec4(position,1.);n=normalize(normalMatrix*normal);v=normalize(-w.xyz);gl_Position=projectionMatrix*w;}', fragmentShader: 'varying vec3 p,n,v;uniform float k;void main(){float l=clamp(p.z/120.,0.,1.);float e=pow(abs(dot(normalize(n),normalize(v))),1.6);gl_FragColor=vec4(vec3(1.,.8,.46)*e*k*.34*pow(1.-l,1.7)*smoothstep(0.,.02,l),1.);}' });
  for (const s of [0, 1]) { const c = new THREE.CylinderGeometry(9, .7, 120, 28, 1, true); c.translate(0, 60, 0); c.rotateX(PI / 2); const e = new THREE.Mesh(c, m); e.rotation.y = s * PI; e.frustumCulled = false; e.renderOrder = 4; g.add(e); }
  g.position.set(53, 13.9, 80); g.userData.k = u.k; return g;
}
export const BED = [[-14.5, -1.5], [14.2, -9.5], [-15.5, -22.5], [14.4, 2.6]]; // where the blossom trees stand in the square
// Four blossom trees in round stone beds, with a bench round each. leaf: the leaf cards and the bark that every tree is made of (city.js).
export function garden(leaf) {
  const g = new THREE.Group(), b = new Builder(), s = [.86, .83, .78]; BED.forEach(([x, z], i) => { b.at(x, 0, z, i); b.cyl('ashlar', 0, 0, 0, 1.0, .96, .42, 24, { c: s, nocap: 1 }); b.cyl('ashlar', 0, .42, 0, 1.06, 1.06, .07, 24, { c: s, under: 1 }); b.cyl('grass', 0, .44, 0, .9, .82, .12, 20, { c: [.7, .9, .6] }); for (let k = 0; k < 12; k++) { const a = k / 12 * TAU; b.box('wood', Math.cos(a) * 1.3, .4, Math.sin(a) * 1.3, .2, .045, .66, { ry: -a, c: [.62, .44, .3] }); if (k % 2) b.box('iron', Math.cos(a) * 1.3, 0, Math.sin(a) * 1.3, .05, .4, .05, { ry: -a }); } const r = RNG(i + 3); for (let k = 0; k < 40; k++) { const a = r() * TAU, d = 1 + r() * 2.2; b.box('cloth', Math.cos(a) * d, .014, Math.sin(a) * d, .05, .003, .04, { ry: a, c: [1, .74, .82], no: 'b' }); } }); b.build(g);
  const A = new THREE.InstancedMesh(leaf.g, leaf.m, 4), B = new THREE.InstancedMesh(leaf.t, leaf.b, 4), O = new THREE.Object3D(); BED.forEach(([x, z], i) => { O.position.set(x, .4, z); O.rotation.y = i * 1.9; O.scale.setScalar(.82 + i * .05); O.updateMatrix(); A.setMatrixAt(i, O.matrix); B.setMatrixAt(i, O.matrix); A.setColorAt(i, new THREE.Color(...[[1.5, .72, .92], [1.55, .92, 1.08], [1.45, .62, .82], [1.6, 1.05, 1.2]][i])); }); A.castShadow = B.castShadow = A.receiveShadow = true; A.computeBoundingSphere(); B.computeBoundingSphere(); g.add(A, B); return g;
}
// The bronze ring on Market Square, for the workshop in Tinker's Lane. It is there once your name is one that will last (repute.js)
export const RING = [7.2, -13.2];
function brass() { const c = document.createElement('canvas'); c.width = 640; c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#7a5626'; g.fillRect(0, 0, 640, 256); g.strokeStyle = '#e8c680'; g.lineWidth = 5; g.strokeRect(14, 14, 612, 228); g.fillStyle = '#f6deA4'; g.textAlign = 'center'; g.font = '600 46px "Alegreya SC", Georgia, serif'; const own9 = cameAs(S) !== 'gold' && S.me?.s; g.fillText(own9 ? [S.me.f || S.me.n || '', own9].filter(Boolean).join(' ') : 'The Workshop', 320, own9 ? 112 : 84, 570); if (!own9) g.fillText('in Tinker’s Lane', 320, 138); g.font = '500 32px "Alegreya SC", Georgia, serif'; g.fillText('with thanks from Caldmere', 320, 200); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
export function ring() {
  const g = new THREE.Group(), b = new Builder(), c = [.93, .9, .84]; b.at(RING[0], 0, RING[1], .35);
  b.cyl('ashlar', 0, 0, 0, 1.25, 1.2, .16, 8, { c: [.8, .77, .72] }); b.cyl('ashlar', 0, .16, 0, .98, .95, .16, 8, { c: [.84, .81, .76] }); b.cyl('marble', 0, .32, 0, .7, .6, .95, 8, { c, nocap: 1 }); b.cyl('marble', 0, 1.27, 0, .74, .74, .1, 8, { c, under: 1 }); b.cyl('gilt', 0, 1.37, 0, .34, .26, .1, 20);
  // the ring itself stands upright, and people have rubbed it bright at the bottom
  const y = 2.1, R = .62, pts = []; for (let i = 0; i <= 16; i++) { const a = i / 16 * TAU; pts.push(new THREE.Vector2(R + Math.cos(a) * .075 * (Math.cos(a) < 0 ? .45 : 1), Math.sin(a) * .13)); } const sh = new THREE.LatheGeometry(pts, 56); sh.rotateX(PI / 2); b.geo('gilt', sh, 0, y, 0);
  b.cyl('gilt', 0, y + R - .02, 0, .15, .26, .16, 24); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, x = Math.cos(a), z = Math.sin(a); rod(b, 'gilt', [x * .2, y + R + .05, z * .2], [x * .37, y + R + .4, z * .37], .035, { r1: .024 }, 8); b.geo('gilt', new THREE.SphereGeometry(.036, 10, 8), x * .355, y + R + .415, z * .355); } b.build(g);
  const s = stoneMesh({ gem: 'aquamarine', cut: 'brilliant', clarity: 1, seed: 11, ct: 9, cr: 1 }); s.geometry.computeBoundingBox(); const bb = s.geometry.boundingBox, k = .7 / (bb.max.x - bb.min.x); s.scale.setScalar(k); const o = new THREE.Group(); o.position.set(RING[0], y + R + .37 - bb.max.y * k * .35, RING[1]); o.add(s); g.add(o);
  const p = new THREE.Mesh(new THREE.PlaneGeometry(.45, .18), new THREE.MeshStandardMaterial({ map: brass(), metalness: .55, roughness: .42 })), a = .35 - PI / 8; p.position.set(RING[0] + Math.sin(a) * .606, .86, RING[1] + Math.cos(a) * .606); p.rotation.set(-.097, a, 0, 'YXZ'); g.add(p); return g;
}
export const COLUMN = [0, -146];
// The miners' column: a name for every year, and a lamp at the top that is never put out.
export function column() {
  const g = new THREE.Group(), b = new Builder(), c = [.95, .92, .87]; b.at(COLUMN[0], 13, COLUMN[1]); for (let i = 0; i < 3; i++) b.box('ashlar', 0, i * .2, 0, 4.4 - i * .8, .2, 4.4 - i * .8, { c: [.8, .77, .72] }); b.box('marble', 0, .6, 0, 1.9, 1.7, 1.9, { c }); b.box('gilt', 0, 2.3, 0, 2.1, .08, 2.1); b.box('marble', 0, 2.38, 0, 2, .14, 2, { c }); for (const [x, z, r] of [[0, .96, 0], [0, -.96, PI], [.96, 0, E], [-.96, 0, -E]]) b.box('gilt', x, .95, z, 1.3, 1, .03, { ry: r });
  b.cyl('marble', 0, 2.52, 0, .82, .74, .3, 28, { c }); b.cyl('marble', 0, 2.82, 0, .66, .54, 9, 28, { c, nocap: 1 }); { const P = []; for (let i = 0; i <= 90; i++) { const t = i / 90, a = t * TAU * 4, r = .665 - .12 * t; P.push(V3(Math.cos(a) * r, 2.95 + t * 8.6, Math.sin(a) * r)); } b.geo('gilt', new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 220, .035, 6)); } b.cyl('marble', 0, 11.82, 0, .56, .95, .4, 28, { c, under: 1 }); b.box('marble', 0, 12.22, 0, 1.9, .18, 1.9, { c }); for (const q of [-.85, .85]) { b.box('gilt', q, 12.4, 0, .05, .5, 1.75); b.box('gilt', 0, 12.4, q, 1.75, .5, .05); }
  b.cyl('gilt', 0, 12.4, 0, .42, .34, .16, 12); b.cyl('lampg', 0, 12.56, 0, .28, .36, .85, 8); for (let i = 0; i < 8; i++) b.box('gilt', Math.cos(i * TAU / 8) * .37, 12.54, Math.sin(i * TAU / 8) * .37, .035, .9, .035); b.cyl('gilt', 0, 13.42, 0, .5, .08, .42, 12, { under: 1 }); b.geo('gilt', new THREE.SphereGeometry(.11, 14, 10), 0, 13.9, 0); b.build(g); return g;
}
export const COLUMN_LAMP = V3(0, 25.9, -146);

export { magpie, berth, sway, BERTH, patience, rowboat } from './tradeship.js';
void GLSL_NOISE; void OAK;
