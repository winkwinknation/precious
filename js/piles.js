// Wealth you can see: heaps of coin, stacked bars, ore, stones and finished pieces.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, noise3, quality } from './core.js';
import { METALS, MK, alloy } from './metal.js';
import { GEMS, meleeMaterial, meleeGeometry, gemMaterial, gemGeometry, setPlanes, polyhedron, roughPlanes, stoneMesh, cutFaces } from './gems.js';
import { DESIGNS, itemGroup } from './designs.js';
import { mat } from './tex.js'; import { isArms, armsSlot } from './arms.js';
import { thrift } from './clocks.js';
import { sfx } from './audio.js';

const O = new THREE.Object3D(), C = new THREE.Color();
export const CR = .023, CT = .0052; // coin radius and thickness
let cG = null, cM = null, mM = null, iG = null, iM = null;
function coinTex() { // struck relief as a normal map
  const n = 128, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.fillStyle = '#777'; x.fillRect(0, 0, n, n); x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(64, 64, 57, 0, 7); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#bbb'; x.setLineDash([3, 4]); x.beginPath(); x.arc(64, 64, 47, 0, 7); x.stroke(); x.setLineDash([]); x.fillStyle = '#e4e4e4'; x.beginPath(); x.moveTo(36, 84); x.lineTo(30, 46); x.lineTo(48, 62); x.lineTo(64, 34); x.lineTo(80, 62); x.lineTo(98, 46); x.lineTo(92, 84); x.closePath(); x.fill(); x.fillRect(36, 87, 56, 7); x.filter = 'blur(1px)'; x.drawImage(c, 0, 0); const h = x.getImageData(0, 0, n, n).data, o = new Uint8Array(n * n * 4), H = (i, j) => h[((j + n) % n * n + (i + n) % n) * 4] / 255; for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const dx = (H(i + 1, j) - H(i - 1, j)) * 2.2, dy = (H(i, j + 1) - H(i, j - 1)) * 2.2, l = Math.hypot(dx, dy, 1), k = ((n - 1 - j) * n + i) * 4; o[k] = 128 - dx / l * 127; o[k + 1] = 128 + dy / l * 127; o[k + 2] = 128 + 127 / l; o[k + 3] = 255; } const t = new THREE.DataTexture(o, n, n); t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true; return t;
}
// a bed of overlapping coins for the body of a heap, so gaps between the real ones still read as money
const wob = a => 1 + .05 * Math.sin(a * 5 + 1);
function bedTex() {
  const n = 1024, mk = () => { const c = document.createElement('canvas'); c.width = c.height = n; return [c, c.getContext('2d')]; }, [a, x] = mk(), [b, y] = mk(), r = RNG(12), R = n * CR / .34, rgb = (p, q, s) => 'rgb(' + (p | 0) + ',' + (q | 0) + ',' + (s | 0) + ')';
  x.fillStyle = '#4a2a08'; x.fillRect(0, 0, n, n); y.fillStyle = '#8080ff'; y.fillRect(0, 0, n, n);
  for (let i = 0; i < 900; i++) {
    const px = r() * n, py = r() * n, tx = (r() - .5) * .9, ty = (r() - .5) * .9, l = Math.hypot(tx, ty, 1), w = .62 + r() * .38, sq = .72 + r() * .28, an = r() * TAU;
    for (const ox of [-n, 0, n]) for (const oy of [-n, 0, n]) {
      const X = px + ox, Y = py + oy; if (X < -R * 1.2 || Y < -R * 1.2 || X > n + R * 1.2 || Y > n + R * 1.2) continue;
      x.fillStyle = 'rgba(24,10,0,.55)'; x.beginPath(); x.ellipse(X + 4, Y + 5, R * 1.04, R * sq * 1.04, an, 0, TAU); x.fill();
      x.fillStyle = rgb(255 * w, 208 * w, 118 * w); x.beginPath(); x.ellipse(X, Y, R, R * sq, an, 0, TAU); x.fill(); x.lineWidth = 5; x.strokeStyle = rgb(255 * w, 224 * w, 150 * w); x.stroke();
      y.fillStyle = rgb(128 + tx / l * 127, 128 + ty / l * 127, 128 + 127 / l); y.beginPath(); y.ellipse(X, Y, R, R * sq, an, 0, TAU); y.fill();
    }
  }
  const T = (c, s) => { const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; if (s) t.colorSpace = THREE.SRGBColorSpace; return t; }; return [T(a, 1), T(b, 0)];
}
export function coinKit() {
  if (cG) return; cG = new THREE.CylinderGeometry(CR, CR, CT, 12); cG.setIndex([...cG.index.array].slice(0, cG.index.count - 36)); cG.clearGroups(); const u = cG.attributes.uv; for (let i = 0; i < 26; i++) u.setXY(i, .5, .03); const nt = coinTex(); cM = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: .27, normalMap: nt, envMapIntensity: 1.25 }); const [ta, tb] = bedTex(); mM = new THREE.MeshStandardMaterial({ map: ta, normalMap: tb, metalness: 1, roughness: .34, envMapIntensity: 1.15 });
  const a = .078, b = .034, h = .036, k = .82, p = [], ix = [], q = (A, B, D, E) => { const n = p.length / 3; p.push(...A, ...B, ...D, ...E); ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }; const B0 = [[-a, 0, b], [a, 0, b], [a, 0, -b], [-a, 0, -b]], T = B0.map(v => [v[0] * (k + .08), h, v[2] * k]), T2 = B0.map(v => [v[0] * .8, h - .0035, v[2] * .62]); for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; q(B0[i], B0[j], T[j], T[i]); q(T[i], T[j], T2[j], T2[i]); } q(...T2); q(B0[3], B0[2], B0[1], B0[0]); iG = new THREE.BufferGeometry(); iG.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); iG.setIndex(ix); iG.computeVertexNormals(); iM = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .4, envMapIntensity: 2.1 });
}
export const heapR = m => .52 * Math.cbrt(m / 1000);
const prof = q => { q = clamp(q); return Math.pow(1 - Math.pow(q, 1.45), 1.15); };

let bM; const blobMat = () => { if (bM) return bM; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 10, 32, 32, 32); g.addColorStop(0, 'rgba(0,0,0,.72)'); g.addColorStop(.45, 'rgba(0,0,0,.42)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return bM = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }; // soft shadow where a stack meets the floor
// One heap of coins. shape: {r} round heap whose radius follows the amount, or {w,d,h,cap} filling a chest.
export class CoinHeap {
  constructor(parent, x, y, z, shape) {
    coinKit(); this.s = shape; this.g = new THREE.Group(); this.g.position.set(x, y, z); parent.add(this.g); this.max = Math.min(shape.max || 12000, quality.level === 'low' ? 9000 : quality.level === 'medium' ? 50000 : 160000); this.cur = -1; this.I = new THREE.InstancedMesh(cG, cM, this.max); this.I.receiveShadow = true; /* a hundred thousand coins in the shadow pass cost more than all the rest of the room */ this.I.frustumCulled = false; this.I.count = 0; this.g.add(this.I);
    const r = RNG(Math.round(x * 97 + z * 31) + 7); this.k = new Float32Array(this.max * 6); for (let i = 0; i < this.max; i++) { this.k.set([shape.w ? r() : (i * .7548776662) % 1, shape.w ? r() * TAU : ((i * .5698402910) % 1) * TAU + r() * .05, r(), r(), r(), r()], i * 6); const t = r(), w = .82 + r() * .3; C.setRGB(1 * w, (.63 + t * .08) * w, (.19 + t * .08) * w); this.I.setColorAt(i, C); }
    { const g = new THREE.BufferGeometry(), p = [], uv = [], ix = [], N = 22, A = 48; if (shape.w) { /* in a chest the bed is as square as the chest is, and stops where the outermost coins do */ for (let i = 0; i <= N; i++) for (let j = 0; j <= N; j++) { const x = i / N * 2 - 1, z = j / N * 2 - 1, q = Math.max(Math.abs(x), Math.abs(z)); p.push(x, (1 - q * q) * .92, z); uv.push(x, -z); if (i < N && j < N) { const n = i * (N + 1) + j; ix.push(n, n + 1, n + N + 2, n, n + N + 2, n + N + 1); } } } else for (let i = 0; i <= N; i++) for (let j = 0; j <= A; j++) { const q = i / N, a = j / A * TAU; const W = shape.w ? 1 : wob(a); p.push(Math.cos(a) * q * W, prof(q), Math.sin(a) * q * W); uv.push(Math.cos(a) * q, -Math.sin(a) * q); if (i < N && j < A) { const n = i * (A + 1) + j; ix.push(n, n + 1, n + A + 1, n + 1, n + A + 2, n + A + 1); } } g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); g.computeVertexNormals(); const mt = mM.clone(); mt.map = mM.map.clone(); mt.normalMap = mM.normalMap.clone(); mt.map.needsUpdate = mt.normalMap.needsUpdate = true; this.mound = new THREE.Mesh(g, mt); } this.mound.receiveShadow = true; this.g.add(this.mound); if (!shape.w) { this.blob = new THREE.InstancedMesh(new THREE.CircleGeometry(CR * 2.1, 24).rotateX(-PI / 2), blobMat(), 16); this.blob.count = 0; this.blob.frustumCulled = false; this.blob.renderOrder = 1; this.g.add(this.blob); } this.n = -1; this.top = 0; this.set(0);
  }
  bed(x, z) { const m = this.mound.material; m.map.repeat.set(x / .34, z / .34); m.normalMap.repeat.copy(m.map.repeat); }
  height(r) { return r * .47; }
  par(m) { // shape of the heap for this many coins
    const s = this.s, P = this.P ||= {}; if (s.w) { const f = P.f = clamp(m / s.cap); P.lv = s.h * Math.min(1, f * 1.12); P.dm = s.dome * smooth(.35, 1, f); P.n = Math.min(this.max, m); const mw = s.w / 2 - .004, md = s.d / 2 - .004; this.mound.scale.set(mw, P.dm + .001, md); this.mound.position.y = P.lv - .012; this.mound.visible = f > .08; this.bed(mw, md); this.top = P.lv + P.dm; }
    else { const st = P.st = Math.min(m, s.stacks ?? 80), hp = m - st, R = P.R = this.R = hp > 0 ? heapR(Math.max(hp, 40)) : 0, h = P.h = this.height(R); this.mound.visible = hp > 250; this.mound.scale.set(R * .97, h * .97, R * .97); this.mound.position.y = -.006; this.bed(R, R); this.top = h; }
  }
  put(i) { // where coin i lies
    const s = this.s, P = this.P, k = this.k, o = i * 6; if (s.w) { const x = (k[o] * 2 - 1), z = (k[o + 2] * 2 - 1), q = Math.max(Math.abs(x), Math.abs(z)), dm = P.dm, y = P.lv + dm * (1 - q * q) * .92 + (k[o + 3] - .6) * .02; O.position.set(x * (s.w / 2 - CR), Math.max(.004, y * (P.n < 200 ? k[o + 4] * .9 + .1 : 1)), z * (s.d / 2 - CR)); O.rotation.set((k[o + 4] - .5) * 1 + z * dm * 1.6, k[o + 1], (k[o + 5] - .5) * 1 - x * dm * 1.6); }
    else if (i < P.st) { const R = P.R, c = Math.floor(i / 10), a = 2.3 + c * .42, q = (s.sr ?? .3) + (R > .3 ? R * .92 : 0) + (c % 2) * .06; O.position.set(Math.cos(a) * q + (k[o] - .5) * .004, CT / 2 + (i % 10) * CT * 1.02, Math.sin(a) * q + (k[o + 2] - .5) * .004); O.rotation.set(0, k[o + 1], 0); }
    else { const R = P.R, h = P.h, stray = k[o + 5] > .985, q = Math.sqrt(k[o]) * (stray ? 1.35 : 1.02), a = k[o + 1], y = h * prof(q), sl = q < 1 ? h * (prof(q + .04) - prof(q)) / (.04 * R) : 0, w = wob(a), t = q > 1 ? .04 : .55; O.position.set(Math.cos(a) * q * R * w, y + CT * .5 + (k[o + 2] - .35) * CT * (q > 1 ? 0 : 3), Math.sin(a) * q * R * w); O.rotation.set((k[o + 3] - .5) * t, 0, (k[o + 4] - .5) * t); O.quaternion.premultiply(QT.setFromAxisAngle(AX.set(-Math.sin(a), 0, Math.cos(a)), Math.atan(sl) * .9)); }
    O.updateMatrix(); const e = O.matrix.elements, ny = Math.min(1, Math.abs(e[5])), lo = CR * Math.sqrt(1 - ny * ny) + CT / 2 * ny; if (e[13] < lo) e[13] = lo; // the low edge of a tilted coin rests on the ground, never in it
    O.matrix.toArray(this.I.instanceMatrix.array, i * 16); if (this.blob && i < P.st && i % 10 === 0) { O.position.set(e[12], .0016, e[14]); O.rotation.set(0, 0, 0); O.updateMatrix(); this.blob.setMatrixAt(i / 10, O.matrix); this.blob.instanceMatrix.needsUpdate = true; }
  }
  set(m, snap) {
    m = Math.max(0, Math.floor(m)); if (m === this.n) return; const old = this.n, I = this.I, M = I.instanceMatrix; this.n = m; this.g.visible = m > 0; if (!m) { this.top = 0; I.count = 0; this.cur = -1; return; } this.par(m); const want = Math.min(this.max, m), a = I.count; I.count = want; if (this.blob) this.blob.count = Math.min(16, Math.ceil(Math.min(want, this.P.st) / 10));
    if (snap || old <= 0 || want < 3000) { for (let i = 0; i < want; i++) this.put(i); this.cur = -1; M.clearUpdateRanges(); M.addUpdateRange(0, want * 16); M.needsUpdate = true; return; }
    if (want > a) { for (let i = a; i < want; i++) this.put(i); M.addUpdateRange(a * 16, (want - a) * 16); M.needsUpdate = true; } if (this.cur >= 0) this.again = 1; else this.cur = 0;
  }
  land() { // a point on top of what is already there, and how high it is
    const s = this.s, P = this.P || {}, p = this.g.position, a = Math.random() * TAU, q = Math.sqrt(Math.random()); if (s.w) return [p.x + (Math.random() - .5) * s.w * .7, p.y + (P.lv || 0) + (P.dm || 0) * .5, p.z + (Math.random() - .5) * s.d * .7]; if (P.R > 0) { const u = q * .85; return [p.x + Math.cos(a) * u * P.R, p.y + P.h * prof(u) + CT, p.z + Math.sin(a) * u * P.R]; }
    const n = this.I.count; if (!n) return [p.x, p.y, p.z]; const c = Math.floor(Math.random() * Math.ceil(n / 10)), i = Math.min(n - 1, c * 10 + 9) * 16, M = this.I.instanceMatrix.array; return [p.x + M[i + 12], p.y + M[i + 13] + CT, p.z + M[i + 14]];
  }
  step(k = 5000) { // settle the rest of a big heap a slice at a time, so money coming in never causes a stutter
    if (this.cur < 0) return; const n = this.I.count, e = Math.min(n, this.cur + k), M = this.I.instanceMatrix; for (let i = this.cur; i < e; i++) this.put(i); if (e > this.cur) { M.addUpdateRange(this.cur * 16, (e - this.cur) * 16); M.needsUpdate = true; } this.cur = e >= n ? (this.again ? 0 : -1) : e; if (this.cur <= 0) this.again = 0;
  }
}
const QT = new THREE.Quaternion(), AX = V3();// Coins raining on to a heap when money comes in.
export class CoinRain {
  constructor(parent) { coinKit(); this.I = new THREE.InstancedMesh(cG, cM, 260); this.I.frustumCulled = false; this.I.castShadow = true; this.I.count = 0; for (let i = 0; i < 260; i++) this.I.setColorAt(i, C.setRGB(1, .66, .22)); parent.add(this.I); this.L = []; }
  drop(x, y0, z, up = 1.2) { if (this.L.length >= 260) return; this.L.push({ x, y: y0 + up + Math.random() * .5, z, vy: -.5, y0, rx: Math.random() * 6, rz: Math.random() * 6, w: 8 + Math.random() * 14, vx: 0, vz: 0, b: 0 }); }
  update(dt) { // each coin falls on to the heap, hops once or twice, lies flat and becomes part of it
    const L = this.L = this.L.filter(c => c.b < 3), flat = (a, k) => { const t = Math.round(a / PI) * PI; return a + (t - a) * k; }; L.forEach((c, i) => {
      c.vy -= 9.8 * dt; c.y += c.vy * dt; c.x += c.vx * dt; c.z += c.vz * dt; if (c.b) { const k = 1 - Math.exp(-dt * 16); c.rx = flat(c.rx, k); c.rz = flat(c.rz, k); } else { c.rx += c.w * dt; c.rz += c.w * .7 * dt; }
      const ny = Math.abs(Math.cos(c.rx) * Math.cos(c.rz)), lo = c.y0 + CR * Math.sqrt(Math.max(0, 1 - ny * ny)) + CT / 2; if (c.y < lo) { c.y = lo; if (c.vy < 0) { c.b++; if (Math.random() < .3) sfx('coin'); c.vy *= -.3; c.vx = (Math.random() - .5) * .12; c.vz = (Math.random() - .5) * .12; } }
      O.position.set(c.x, c.y, c.z); O.rotation.set(c.rx, 0, c.rz); O.scale.setScalar(1); O.updateMatrix(); this.I.setMatrixAt(i, O.matrix); }); this.I.count = L.length; this.I.instanceMatrix.needsUpdate = true;
  }
}
// Bars: slots is a function i -> {x,y,z,ry}
export class BarStack {
  constructor(parent, max, slot) { coinKit(); this.I = new THREE.InstancedMesh(iG, iM, max); this.I.castShadow = this.I.receiveShadow = true; this.I.frustumCulled = false; this.I.count = 0; this.max = max; this.slot = slot; for (let i = 0; i < max; i++) this.I.setColorAt(i, C.setRGB(1, 1, 1)); parent.add(this.I); }
  set(list) { const n = Math.min(this.max, list.length); for (let i = 0; i < n; i++) { const b = list[i], p = this.slot(i), k = clamp(.72 + b.mass / 260, .75, 1.3); O.position.set(p.x, p.y, p.z); O.rotation.set(0, (p.ry || 0) + (noise3(i * 1.7, 2, 0)) * .05, 0); O.scale.set(k, 1, k > 1.05 ? 1.05 : k); O.updateMatrix(); this.I.setMatrixAt(i, O.matrix); const al = alloy(b.comp); this.I.setColorAt(i, C.setRGB(...al.c)); } O.scale.setScalar(1); this.I.count = n; this.I.instanceMatrix.needsUpdate = true; this.I.instanceColor.needsUpdate = true; }
}
let rkG = null; const rock = () => { if (rkG) return rkG; const g = new THREE.IcosahedronGeometry(.05, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .55 * noise3(p.getX(i) * 31, p.getY(i) * 31, p.getZ(i) * 31); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k * .85, p.getZ(i) * k); } g.computeVertexNormals(); return rkG = g; };
export class OreHeap { // rock and bright metal, volume follows the grams
  constructor(parent, k, x, y, z, o) { this.o = o; this.g = new THREE.Group(); this.g.position.set(x, y, z); parent.add(this.g); const c = METALS[k].c; this.A = new THREE.InstancedMesh(rock(), mat('rock', { vc: false, rep: [.5, .5], color: new THREE.Color(.55 + c[0] * .3, .5 + c[1] * .3, .46 + c[2] * .3).getHex() }), 420); this.B = new THREE.InstancedMesh(rock(), new THREE.MeshStandardMaterial({ metalness: 1, roughness: .34, color: new THREE.Color(...c) }), 420); for (const I of [this.A, this.B]) { I.castShadow = I.receiveShadow = true; I.frustumCulled = false; this.g.add(I); } this.r = RNG(x * 100 + z * 10 + 3); this.k = [...Array(840)].map(() => [this.r(), this.r() * TAU, this.r(), this.r(), this.r()]); this.set(0); }
  set(g) { if (g === this.n) return; this.n = g; const o = this.o, f = clamp(g / o.full), cnt = g <= 0 ? 0 : Math.round(lerp(4, 420, Math.min(1, Math.pow(f, .7)))), R = Math.max(.07, o.r * Math.cbrt(f)), h = R * .62; let a = 0, b = 0; for (let i = 0; i < cnt; i++) { const [u, t, v, s, w] = this.k[i], q = Math.sqrt(u), W = o.box ? o.w - .078 * (.5 + s * .95) * (w < .36 ? .75 : 1) : o.w /* in a crate the big lumps keep further from the sides */, y = h * (1 - Math.pow(q, 1.5)) * (.35 + .65 * v); O.position.set(clamp(Math.cos(t) * q * R, -W, W), y + .02, clamp(Math.sin(t) * q * R, -W, W)); O.rotation.set(s * 6, t, w * 6); O.scale.setScalar(.5 + s * .95); O.updateMatrix(); if (w < .36) { O.scale.multiplyScalar(.75); O.updateMatrix(); this.B.setMatrixAt(b++, O.matrix); } else this.A.setMatrixAt(a++, O.matrix); } O.scale.setScalar(1); this.A.count = a; this.B.count = b; this.A.instanceMatrix.needsUpdate = this.B.instanceMatrix.needsUpdate = true; }
}
// Stones: cut ones sparkle in tray slots, rough ones are heaped in dishes
export class StoneSet {
  constructor(parent) { this.g = new THREE.Group(); parent.add(this.g); this.m = {}; }
  kit(gem, rough) { const k = gem + rough; if (this.m[k]) return this.m[k]; let g, m; if (rough) { const fs = polyhedron(roughPlanes(gem, 5)); fs.forEach(f => f.plane.f = .55); g = gemGeometry(fs); m = gemMaterial(gem, { bounces: 3, clarity: .85 }); setPlanes(m, fs); } else { g = meleeGeometry(); m = meleeMaterial(gem); } const I = new THREE.InstancedMesh(g, m, 420); I.frustumCulled = false; I.castShadow = true; I.count = 0; this.g.add(I); return this.m[k] = I; }
  set(cut, rough, cs, rs) { for (const k in this.m) this.m[k].count = 0; const put = (L, slot, ro) => L.forEach((s, i) => { const p = slot(i); if (!p) return; const I = this.kit(s.gem, ro); if (I.count >= 420) return; const z = (ro ? .0105 : .0098) * Math.cbrt(Math.max(.5, s.ct)) * (p.k || 1); O.position.set(p.x, p.y + z * (ro ? .55 : .5), p.z); O.rotation.set(ro ? s.seed % 7 : (noise3(i, 1, 1)) * .25, s.seed % 6, ro ? s.seed % 5 : noise3(i, 3, 1) * .25); O.scale.setScalar(z); O.updateMatrix(); I.setMatrixAt(I.count++, O.matrix); }); put(cut, cs, 0); put(rough, rs, 1); O.scale.setScalar(1); for (const k in this.m) this.m[k].instanceMatrix.needsUpdate = true; }
}
export const PSC = { Watch: .0165, Ring: .0165, Necklace: .024, Earrings: .019, Brooch: .02, Bracelet: .021, Tiara: .029, Crown: .033, Hair: .019, Keepsake: .02, Tableware: .02, Regalia: .026 };
let oakM = null; const woodM = () => oakM ||= mat('oak', { vc: false, rep: [1, 1], color: 0xa07a52 });
let vel = null; export const velvet = (c = 0x2a1020) => mat('velvet', { vc: false, rep: [3, 1], color: c });
// how tall the things that are not worn stand on a shelf, in metres
const TALL = { thimble: .07, bell: .13, queen: .14, bowl: .075, candlestick: .15, goblet: .145, perfume: .125, casket: .11, apple: .11, nightingale: .1, sceptre: .21, orb: .16, spoon: .15, cufflinks: .05, buckle: .11, mirror: .17, watch: .12, dagger: .2, hairpin: .13, comb: .11 }, BOX = {};
const boxOf = (id, p) => BOX[id] ||= (() => { p.updateMatrixWorld(true); return new THREE.Box3().setFromObject(p); })();
// a finished piece on a small stand
export function standFor(it, o = {}) {
  const D = DESIGNS[it.design], g = new THREE.Group(), p = itemGroup(it, { noChain: true }), B = boxOf(it.design, p), H = B.max.y - B.min.y, k = (TALL[it.design] ? TALL[it.design] / H : PSC[D.kind]) * (o.k || 1), v = velvet(o.c), up = D.axis === 'y'; p.scale.setScalar(k);
  const add = (geo, m, x, y, z, rx = 0) => { const e = new THREE.Mesh(geo, m); e.position.set(x, y, z); e.rotation.x = rx; e.castShadow = e.receiveShadow = true; g.add(e); return e; };
  if (isArms(it.design)) { // as large as life, eight units to a metre. A weapon hangs by its guard from two pegs, a shield leans, and the rest stands on a block
    const s = 1 / 8, a = armsSlot(it.design), o2 = woodM(); p.scale.setScalar(s); if (a === 'weapon') { p.rotation.z = PI / 2; p.position.set((B.max.y + B.min.y) / 2 * s, .11, -B.min.z * s * .2 + .02); for (const q of [-1, 1]) { const w = Math.min(.3, H * s * .3); add(new THREE.CylinderGeometry(.009, .012, .1, 10), o2, q * w, .05, 0); add(new THREE.BoxGeometry(.05, .014, .09), o2, q * w, .007, 0); } g.userData.long = H * s; }
    else if (a === 'shield') { p.rotation.x = -.2; p.position.set(0, -B.min.y * s * .98, .02); } else { const w = Math.max(.05, Math.min(.14, (B.max.x - B.min.x) * s * .3)); add(new THREE.CylinderGeometry(w, w * 1.1, .03, 24), o2, 0, .015, 0); add(new THREE.CylinderGeometry(w * .3, w * .34, H * s * .6, 14), o2, 0, H * s * .3, 0); p.position.y = .03 - B.min.y * s; p.rotation.y = .2; } p.traverse(e => { if (e.isMesh) e.castShadow = e.receiveShadow = true; }); g.add(p); return g; }
  if (D.clk && it.design !== 'ringwatch') { // clocks stand on their own feet on a flat block, those for the wall hang on a board, watches lean on an easel
    const wall = it.design === 'cuckoo' || it.design === 'regulator', w8 = D.kind === 'Watch', s = Math.min((w8 ? .095 : Math.min(.24, Math.max(.12, (D.real || .3) * .72))) / H, .26 / (B.max.x - B.min.x)) * (o.k || 1); p.scale.setScalar(s); p.traverse(e => { if (e.isMesh) e.castShadow = e.receiveShadow = true; }); thrift(p);
    const w = (B.max.x - B.min.x) * s, h = H * s, d = (B.max.z - B.min.z) * s, cx = (B.max.x + B.min.x) / 2 * s; if (wall || w8) { const a = -.2; add(new THREE.BoxGeometry(w * 1.2 + .012, h * 1.12 + .01, .012), v, 0, (h * .56 + .005) * Math.cos(a), -.02, a); add(new THREE.BoxGeometry(w * .5, .008, h * .42), v, 0, .004, -.02 - h * .16); const c = new THREE.Group(); c.position.set(0, .002, -.013); c.rotation.x = a; p.position.set(-cx, h * .04 - B.min.y * s, -B.min.z * s); c.add(p); g.add(c); return g; }
    add(new THREE.BoxGeometry(w * 1.08 + .008, .012, d * 1.1 + .008), v, 0, .006, 0); p.position.set(-cx, .012 - B.min.y * s, -(B.max.z + B.min.z) / 2 * s); g.add(p); return g; }
  if (D.kind === 'Ring' || D.kind === 'Bracelet' || it.design === 'ringwatch') { const h = (D.clk ? 2.15 : D.R) * k; add(new THREE.CylinderGeometry(h * .62, h * .8, .02, 20), v, 0, .01, 0); add(new THREE.CylinderGeometry(h * .34, h * .5, h * 1.1, 16), v, 0, h * .55, 0); p.position.y = h * 1.08 + .012; p.rotation.set(-.28, .45, 0); }
  else if (D.stand === 'neck') { const q = k * .82; p.scale.setScalar(q); add(new THREE.LatheGeometry([[0, -5], [3.7, -5], [3.75, -4.6], [3.3, -3.2], [2.75, -1.6], [2.5, -.2], [2.35, 1.6], [2.1, 2.3], [1.4, 2.65], [0, 2.7]].map(a => new THREE.Vector2(a[0] * q, a[1] * q)), 40), v, 0, 5 * q, 0); p.position.y = 5 * q; }
  else if (D.kind === 'Crown' || D.kind === 'Tiara') { const h = D.R * k, y = .07 + Math.max(0, -B.min.y - .6) * k; add(new THREE.CylinderGeometry(h * .84, h * 1.02, y, 32), v, 0, y / 2, 0); p.position.y = .07 - B.min.y * k; }
  else if (up) { const r = Math.max(B.max.x, -B.min.x) * k; add(new THREE.CylinderGeometry(r * 1.02 + .006, r * 1.08 + .01, .012, 36), v, 0, .006, 0); p.position.y = .012 - B.min.y * k; p.rotation.y = .3; }
  else { const w = (B.max.x - B.min.x) * k * 1.22 + .012, h = H * k * 1.16 + .012, a = -.22, c = (B.max.y + B.min.y) / 2 * k, d = Math.max(0, -B.min.z * k) + .007; add(new THREE.BoxGeometry(w, h, .012), v, 0, h / 2 * Math.cos(a) + .001, -.02, a); add(new THREE.BoxGeometry(w * .5, .008, h * .42), v, 0, .004, -.02 - h * .16); p.position.set(0, h / 2 * Math.cos(a) - c * Math.cos(a) - d * Math.sin(a) * 1, -.02 + d * Math.cos(a) - c * Math.sin(a)); p.rotation.x = a; }
  g.add(p); return g;
}
void lerp; void PI; void MK; void GEMS; void stoneMesh; void cutFaces; void vel;
