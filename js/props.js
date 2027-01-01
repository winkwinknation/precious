// Soft, turned and worn things for the rooms: bedding, rugs, boots, books, candles. Everything goes into a Builder, so it all merges.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, noise3, quality } from './core.js';
import { mat, sheet, light } from './tex.js';
import { pack } from './core.js';
import { MATS, defMat } from './world.js';
import { lathe } from './designs.js';

// A rosette of pleated ribbon with two tails, which is what the winner of a contest gets. About one unit wide
export function rosette(c = 0xb02a2a, c2 = 0xf0e2c0) {
  const g = new THREE.Group(), n = light() ? 40 : 76, M = q => new THREE.MeshStandardMaterial({ color: q, roughness: .62, side: 2, flatShading: true }), m1 = M(c), m2 = M(c2), ring = (r0, r1, z, a, m) => { const P = [], I = []; for (let i = 0; i <= n; i++) { const t = i / n * TAU, o = i % 2 ? a : -a; P.push(Math.cos(t) * r0, Math.sin(t) * r0, z + o * .4, Math.cos(t) * r1, Math.sin(t) * r1, z - .02 + o); if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setIndex(I); G.computeVertexNormals(); const q = new THREE.Mesh(G, m); q.castShadow = q.receiveShadow = true; g.add(q); };
  for (const s of [-1, 1]) { const T = new THREE.PlaneGeometry(.19, .95, 2, 10), p = T.attributes.position; for (let i = 0; i < p.count; i++) { const y = p.getY(i), v = .5 - y / .95; p.setXYZ(i, p.getX(i) + s * v * .24, y - .52 + (v > .97 && Math.abs(p.getX(i)) > .05 ? -.07 : 0), -.03 + .022 * Math.sin(v * 9 + s)); } T.computeVertexNormals(); const q = new THREE.Mesh(T, s < 0 ? m1 : m2); q.castShadow = true; g.add(q); }
  ring(.18, .50, .02, .026, m1); ring(.09, .33, .07, .02, m2); const b = new THREE.Mesh(new THREE.SphereGeometry(.13, 22, 12).scale(1, 1, .42), new THREE.MeshStandardMaterial({ color: 0xd9a94a, metalness: 1, roughness: .28 })); b.position.z = .09; b.castShadow = true; g.add(b); return g;
}
// ---------- scanned things ----------
// Barrels, chairs, tools, fruit: every one is a shape in a pack, and they all wear the same sheet, so they merge like everything else.
const SHAPE = {};
export function unpack(p, k) { const s = p.meta.shapes[k], o = p.at(k), n = s.n, P = new Uint16Array(p.buf, o, n * 3), U = new Uint16Array(p.buf, o + n * 6, n * 2), I = s.big ? new Uint32Array(p.buf.slice(o + n * 10, o + n * 10 + s.i * 4)) : new Uint16Array(p.buf, o + n * 10, s.i), N = new Int8Array(p.buf, o + n * 10 + s.i * (s.big ? 4 : 2), n * 3), a = new Float32Array(n * 3), b = new Float32Array(n * 3), c = new Float32Array(n * 2); for (let i = 0; i < n * 3; i++) { const j = i % 3; a[i] = s.lo[j] + P[i] / 65535 * (s.hi[j] - s.lo[j]); b[i] = N[i] / 127; } for (let i = 0; i < n * 2; i++) c[i] = U[i] / 65535; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(a, 3)); g.setAttribute('normal', new THREE.BufferAttribute(b, 3)); g.setAttribute('uv', new THREE.BufferAttribute(c, 2)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.userData = { lo: s.lo, hi: s.hi, w: s.hi[0] - s.lo[0], h: s.hi[1] - s.lo[1], d: s.hi[2] - s.lo[2] }; return g; }
// The broom lost its thin handle when its shape was made smaller for the pack: here it gets it back, with the wood that is still on its sheet
function handle(g) {
  const S = 10, Y = [.13, .56, 1.0, 1.4, 1.434, 1.442], R = [.0128, .0126, .0124, .0122, .0095, .003], A = g.attributes, n0 = A.position.count, P = [...A.position.array], N = [...A.normal.array], U = [...A.uv.array], I = [...g.index.array], u = y => lerp(.4300, .3760, Math.abs(((y - .56) / .44 % 2 + 3) % 2 - 1));
  Y.forEach((y, j) => { for (let i = 0; i <= S; i++) { const a = i / S * TAU, x = Math.sin(a), z = Math.cos(a), t = j > 3 ? .7 : 0; P.push(x * R[j], y, z * R[j]); N.push(x * (1 - t), t, z * (1 - t)); U.push(u(y), lerp(.377, .434, i / S)); if (i < S && j < Y.length - 1) { const q = n0 + j * (S + 1) + i, w = q + S + 1; I.push(q, q + 1, w, q + 1, w + 1, w); } } });
  const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); o.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N), 3)); o.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(U), 2)); o.setIndex(new THREE.BufferAttribute(new Uint16Array(I), 1)); o.userData = g.userData; return o;
}
export async function loadProps() { const p = await pack(light() ? 'props_s' : 'props'); if (!p) return false; for (const k in p.meta.shapes) SHAPE[k] = unpack(p, k); for (const k of ['broom', 'broom~']) if (SHAPE[k]) SHAPE[k] = handle(SHAPE[k]); for (const k of ['bucket~', 'lantern~']) delete SHAPE[k]; /* their handles got lost in the small version, too */ const t = await sheet(p); defMat('prop', new THREE.MeshStandardMaterial({ map: t.map, normalMap: t.normalMap, roughnessMap: t.orm, metalnessMap: t.orm, roughness: 1, metalness: 1, vertexColors: true })); p.drop(); return true; }
export const has = k => !!SHAPE[k], shape = (k, lo) => SHAPE[k + '~'] && (lo || light()) ? SHAPE[k + '~'] : SHAPE[k];
// Stand a scanned thing somewhere. o: rx ry rz, s (size), c (tint), lo (the light version, for the street). Without the pack, alt() draws the old simple one.
export function put(b, k, x, y, z, o = {}) { const g = shape(k, o.lo); if (!g) { o.alt?.(); return null; } if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); b.geo('prop', g, x, y, z, o); return g.userData; }
export const propMesh = (k, lo) => { const g = shape(k, lo); if (!g) return null; if (!g.attributes.color) g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(g.attributes.position.count * 3).fill(1), 3)); const m = new THREE.Mesh(g, MATS.prop); m.castShadow = m.receiveShadow = true; return m; };

// ---------- shapes ----------
// A sheet of points: f(u, v) gives [x, y, z, uv in metres (2), shade or colour]. Faces up when u runs along x and v along z.
export function grid(nu, nv, f, o = {}) {
  if (!o.exact && /phone|low/.test(quality.id)) { nu = Math.ceil(nu * .62); nv = Math.ceil(nv * .62); }
  const n = (nu + 1) * (nv + 1), P = new Float32Array(n * 3), U = new Float32Array(n * 2), K = new Float32Array(n * 3), I = []; let k = 0;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++, k++) { const q = f(i / nu, j / nv), c = q[5] ?? 1; P[k * 3] = q[0]; P[k * 3 + 1] = q[1]; P[k * 3 + 2] = q[2]; U[k * 2] = q[3]; U[k * 2 + 1] = q[4]; for (let e = 0; e < 3; e++) K[k * 3 + e] = c.length ? c[e] : c; }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; o.flip ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('color', new THREE.BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals();
  if (o.loop) { const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, s = [0, 1, 2].map(e => N.array[a * 3 + e] + N.array[b * 3 + e]), l = Math.hypot(...s) || 1; for (let e = 0; e < 3; e++) N.array[a * 3 + e] = N.array[b * 3 + e] = s[e] / l; } }
  return g;
}
// A box with worn, rounded edges. The grain runs along the longest side.
export function rbox(w, h, d, r = .008, k = 2) {
  const n = 2 * k + 1, g = new THREE.BoxGeometry(w, h, d, n, n, n), P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, H = [w / 2, h / 2, d / 2], L = [w, h, d], p = [0, 0, 0], q = [0, 0, 0], F = (n + 1) * (n + 1); r = Math.min(r, H[0] * .98, H[1] * .98, H[2] * .98);
  for (let i = 0; i < P.count; i++) {
    let l = 0; for (let e = 0; e < 3; e++) { const v = P.array[i * 3 + e], t = Math.round((v / L[e] + .5) * n), c = t <= k ? -H[e] + r * t / k : H[e] - r * (n - t) / k, m = clamp(c, -H[e] + r, H[e] - r); p[e] = m; q[e] = c - m; l += q[e] * q[e]; } l = Math.sqrt(l) || 1;
    for (let e = 0; e < 3; e++) { N.array[i * 3 + e] = q[e] / l; P.array[i * 3 + e] = p[e] + q[e] / l * r; }
    const f = Math.floor(i / F) >> 1, [a, b] = f === 0 ? [2, 1] : f === 1 ? [0, 2] : [0, 1], [u, v] = L[a] > L[b] ? [b, a] : [a, b]; U.setXY(i, P.array[i * 3 + u] + f * .37, P.array[i * 3 + v] + f * .21);
  }
  return g;
}
// A tube along points, with its own width and height at each: [x, y, z, half width, half height]
function loft(pts, nu, nv, o = {}) {
  const C = new THREE.CatmullRomCurve3(pts.map(p => V3(p[0], p[1], p[2]))), R = t => { const q = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(q)), f = q - i, k = f * f * (3 - 2 * f); return [lerp(pts[i][3], pts[i + 1][3], k), lerp(pts[i][4], pts[i + 1][4], k)]; }, len = C.getLength(), X = V3(1, 0, 0), T = V3(), N = V3(), Q = V3();
  return grid(nu, nv, (u, v) => { C.getPoint(v, Q); C.getTangent(v, T); N.crossVectors(X, T).normalize(); const [a, b] = R(v), t = u * TAU, x = Math.cos(t) * a, y = Math.sin(t) * b; let py = Q.y + N.y * y; if (o.floor !== undefined) py = Math.max(o.floor, py); const e = o.wrinkle ? o.wrinkle(u, v) : 0; return [Q.x + x * (1 + e), py, Q.z + N.z * y * (1 + e), u * TAU * .05, v * len, o.shade?.(u, v) ?? 1]; }, { loop: 1, flip: o.flip });
}

// ---------- cloth ----------
export const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
// Paints on a sheet of its own and blurs that once. Never set a blur and then paint many shapes: each of them is blurred by itself, and thousands of those bring a browser down.
let SHEET = null; export const soft = (x, px, draw) => { const p = 12, w = x.canvas.width + p * 2, h = x.canvas.height + p * 2; if (!SHEET || SHEET[0].width !== w || SHEET[0].height !== h) SHEET = canvas(w, h); const [c, y] = SHEET; y.setTransform(1, 0, 0, 1, 0, 0); y.clearRect(0, 0, w, h); y.setTransform(1, 0, 0, 1, p, p); draw(y); x.save(); x.filter = `blur(${px}px)`; x.drawImage(c, -p, -p); x.restore(); };
export const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t; };
const RAG = ['#8e3b32', '#34506b', '#b98a3c', '#7d8a63', '#e2d5ba', '#6b4a35', '#a8674c', '#4f6d74', '#c9b48c', '#5b3a44'];
// Patchwork: every square is a scrap of some other dress or shirt, sewn down by hand.
function patchwork(nx, ny) {
  const W = 1024, H = Math.round(W * ny / nx / 64) * 64, [c, x] = canvas(W, H), [b, y] = canvas(W, H), r = RNG(77), a = W / nx, e = H / ny; y.fillStyle = '#9a9a9a'; y.fillRect(0, 0, W, H); let last = -1;
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
    let k; do k = Math.floor(r() * RAG.length); while (k === last); last = k; const X = i * a, Y = j * e, ink = k === 4 || k === 8 ? RAG[Math.floor(r() * 4)] : r() < .6 ? '#e8dcc2' : RAG[(k + 3) % 10], kind = Math.floor(r() * 6); x.save(); x.beginPath(); x.rect(X, Y, a + 1, e + 1); x.clip(); x.fillStyle = RAG[k]; x.fillRect(X, Y, a + 1, e + 1); x.fillStyle = x.strokeStyle = ink; x.globalAlpha = .62;
    if (kind === 1) for (let q = 0; q < 6; q++) { x.globalAlpha = .28; x.fillRect(X + q * a / 6, Y, a / 12, e); x.fillRect(X, Y + q * e / 6, a, e / 12); }
    if (kind === 2) for (let q = 0; q < 8; q++) for (let w = 0; w < 8; w++) { x.beginPath(); x.arc(X + (q + (w % 2) * .5 + .25) * a / 8, Y + (w + .5) * e / 8, 2.4, 0, 7); x.fill(); }
    if (kind === 3) for (let q = 0; q < 9; q++) x.fillRect(X + q * a / 9, Y, q % 3 ? 1.5 : 4, e);
    if (kind === 4) for (let q = 0; q < 5; q++) for (let w = 0; w < 5; w++) { const u = X + (q + (w % 2) * .5 + .3) * a / 5, v = Y + (w + .5) * e / 5; x.lineWidth = 1.4; x.beginPath(); x.moveTo(u, v + 6); x.quadraticCurveTo(u + 2, v, u, v - 4); x.stroke(); for (const s of [-1, 1]) { x.beginPath(); x.ellipse(u + s * 3.4, v + 1, 3, 1.5, s * .7, 0, 7); x.fill(); } x.beginPath(); x.arc(u, v - 5, 2.2, 0, 7); x.fill(); }
    x.restore();
    for (let q = 0; q < 260; q++) { x.fillStyle = `rgba(${r() < .5 ? '255,244,220' : '40,26,18'},${r() * .07})`; x.fillRect(X + r() * a, Y + r() * e, 1 + r() * 14, 1.2); x.fillRect(X + r() * a, Y + r() * e, 1.2, 1 + r() * 14); }
    const sh = x.createRadialGradient(X + a / 2, Y + e / 2, a * .2, X + a / 2, Y + e / 2, a * .74); sh.addColorStop(0, 'rgba(255,240,214,.10)'); sh.addColorStop(1, 'rgba(30,16,8,.34)'); x.fillStyle = sh; x.fillRect(X, Y, a, e);
    y.save(); y.filter = 'blur(5px)'; y.strokeStyle = '#1c1c1c'; y.lineWidth = 9; y.strokeRect(X, Y, a, e); y.restore(); y.strokeStyle = '#303030'; y.lineWidth = 2; y.strokeRect(X, Y, a, e);
    const st = (g, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.setLineDash([7, 6]); g.strokeRect(X + 9, Y + 9, a - 18, e - 18); g.setLineDash([]); }; st(y, '#3a3a3a', 4); st(x, 'rgba(240,228,200,.85)', 1.8); x.strokeStyle = 'rgba(24,14,8,.55)'; x.lineWidth = 1.6; x.strokeRect(X, Y, a, e);
  }
  const im = y.getImageData(0, 0, W, H), d = im.data; for (let i = 0; i < d.length; i += 4) { const p = i >> 2, u = p % W, v = (p / W) | 0, n = ((u >> 1) + (v >> 1)) % 2 * 10 + r() * 14; d[i] = d[i + 1] = d[i + 2] = clamp(d[i] + n, 0, 255); } y.putImageData(im, 0, 0);
  return new THREE.MeshStandardMaterial({ map: tex(c, 1), bumpMap: tex(b), bumpScale: 1.6, roughness: .95, side: THREE.DoubleSide, vertexColors: true, envMapIntensity: .8 });
}
function ticking() { const [c, x] = canvas(256, 64), r = RNG(5); x.fillStyle = '#d9cdb2'; x.fillRect(0, 0, 256, 64); x.fillStyle = '#5f7288'; for (let i = 0; i < 8; i++) { x.fillRect(i * 32 + 8, 0, 9, 64); x.fillRect(i * 32 + 21, 0, 2, 64); } for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${r() < .5 ? '255,248,230' : '50,36,24'},.08)`; x.fillRect(r() * 256, r() * 64, 1 + r() * 8, 1); } const t = tex(c, 1); return new THREE.MeshStandardMaterial({ map: t, roughness: .95, vertexColors: true }); }
export function softMats() { if (MATS.soft) return; defMat('soft', mat('cloth', { side: THREE.DoubleSide }), .8); defMat('quilt', patchwork(8, 8)); defMat('tick', ticking()); defMat('wax', new THREE.MeshStandardMaterial({ color: 0xe9dcb8, roughness: .45, vertexColors: true })); defMat('clay', new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .34, vertexColors: true })); defMat('page', new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .9, vertexColors: true })); }
const LINEN = [.93, .88, .79], CL = 1 / .8;

// Cloth lying on a bed and hanging down its sides. top: height of the bed, hw: half its width, out: how far above it this layer lies.
function drape(b, m, { hw, top, r = .05, L = .04, R = .2, z0, z1, out = .006, fold = 0, puff = 0, cell = .16, wave = .02, nu = 90, nv = 80, c = [1, 1, 1], uv, seed = 0, hem = .02 }) {
  const arc = r * PI / 2, F = 2 * (hw - r), W = L + arc + F + arc + R, len = Math.abs(z1 - z0), rf = .013, back = fold, Lz = len + (fold ? PI * rf + back : 0);
  const at = (s, z) => { // point on the bed, and which way is out
    const hang = R * (1 + hem / R * noise3(z * 5, seed, 3)); if (s < L) return [-hw, top - r - (L - s), -1, 0, 0]; s -= L; if (s < arc) { const a = s / r; return [-hw + r - Math.cos(a) * r, top - r + Math.sin(a) * r, -Math.cos(a), Math.sin(a), 0]; } s -= arc; if (s < F) return [-hw + r + s, top, 0, 1, 0]; s -= F; if (s < arc) { const a = s / r; return [hw - r + Math.sin(a) * r, top - r + Math.cos(a) * r, Math.sin(a), Math.cos(a), 0]; } s = (s - arc) / R; return [hw, top - r - s * hang, 1, 0, s]; };
  const g = part => grid(nu, part ? 18 : nv, (u, v) => {
    let q = part ? len + PI * rf * .5 + v * (PI * rf * .5 + back) : v * (len + (fold ? PI * rf * .5 : 0)), z, o = out; const dir = Math.sign(z1 - z0); if (q <= len) z = z0 + dir * q; else if (q < len + PI * rf) { const a = (q - len) / rf; z = z1 + dir * Math.sin(a) * rf; o += rf * (1 - Math.cos(a)); } else { const e = q - len - PI * rf; z = z1 - dir * e; o += 2 * rf - smooth(back - .02, back, e) * rf * 1.5; }
    const s = u * W, [x, y, nx, ny, h] = at(s, z), lie = ny > .5 ? 1 : 0; o += puff * Math.sqrt(Math.abs(Math.sin(s / cell * PI) * Math.sin(z / cell * PI))) + .006 * noise3(s * 7 + seed, z * 7, 1) * (1 - h) + .004 * noise3(s * 22, z * 16 + seed, 2) * lie; const w = Math.sin(z * 26 + Math.sin(z * 9 + seed) * 1.6 + h * 1.2); o += h * wave * (w * .5 + .7);
    const dip = lie * .016 * Math.exp(-((x / .24) ** 2)); return [x + nx * o, y + ny * o - dip, z, uv ? u * uv[0] : s, uv ? (z - Math.min(z0, z1)) / len * uv[1] : z, c.map(k => k * (1 - h * .22 * (.5 - w * .5)))];
  }, { flip: z1 < z0 ? 1 : 0 });
  b.geo(m, g(0), 0, 0, 0, { uvs: uv ? [1, 1] : [CL * 7, CL * 7] }); if (fold) b.geo('soft', g(1), 0, 0, 0, { uvs: [CL * 7, CL * 7], c: uv ? [.86, .8, .68] : [1, 1, 1] });
}
// A feather pillow in a linen case: corners stand out, the seams gather, and there is a hollow where a head has been.
export function pillow(b, x, y, z, w, d, h, o = {}) {
  const sd = o.seed ?? 0, f = side => (u, v) => {
    const a = u * 2 - 1, e = v * 2 - 1, X = a * w / 2 * (1 - .1 * (1 - e * e)), Z = e * d / 2 * (1 - .12 * (1 - a * a)), k = Math.pow(Math.max(0, (1 - Math.abs(a) ** 2.5) * (1 - Math.abs(e) ** 2.5)), .6), ed = Math.min(w / 2 * (1 - Math.abs(a)), d / 2 * (1 - Math.abs(e))); let t = h / 2 * k;
    const cx = w / 2 - Math.abs(X), cz = d / 2 - Math.abs(Z), cr = Math.hypot(cx, cz), th = Math.atan2(cz, cx); t += k * (.02 * Math.sin(th * 9 + sd) * Math.exp(-cr / .13) + .008 * Math.sin((Math.abs(a) > Math.abs(e) ? Z : X) * 95 + sd) * Math.exp(-ed / .035)) + k * .016 * noise3(X * 7 + sd, Z * 9, side);
    if (side > 0) t -= (o.dent ?? .05) * Math.exp(-(((X - .02) / (w * .24)) ** 2) - (((Z + .01) / (d * .27)) ** 2)) * k; else t *= .55; return [X, side * t, Z, X, Z, LINEN.map(q => q * (.86 + .14 * smooth(0, .03, ed)))];
  }; for (const s of [1, -1]) b.geo('soft', grid(48, 34, f(s), { flip: s < 0 }), x, y, z, { rx: o.rx, ry: o.ry, uvs: [CL * 7, CL * 7], c: o.c });
}
// Woollen blanket, folded twice, with a fringe.
export function foldedBlanket(b, x, y, z, w, d, n, C, o = {}) {
  const t = .024, r = RNG(o.seed ?? 9); for (let i = 0; i < n; i++) { const ox = (r() - .5) * .014, oz = (r() - .5) * .018, ww = w * (1 - i * .012); b.geo('soft', grid(56, 40, (u, v) => { const a = u * TAU, e = v * 2 - 1, c = Math.cos(a), s = Math.sin(a), px = Math.sign(c) * Math.pow(Math.abs(c), .22), Z = px * d / 2, X = e * ww / 2, sag = -.007 * (i + 1) / n * Math.pow(Math.abs(e), 3), y2 = Math.sign(s) * Math.pow(Math.abs(s), .72) * t / 2 * (1 - .18 * Math.abs(px) ** 6); const st = Math.abs(((Math.abs(X) - .23) % .5) - 0) < .012 || Math.abs(Math.abs(X) - .27) < .004 || Math.abs(Math.abs(X) - .19) < .004; return [X + ox, y2 + sag * 1 + .004 * noise3(X * 8, Z * 9, i * 3), Z + oz, u * d * 2.2, X, (st ? C[1] : C[0]).map(k => k * (.92 + .16 * noise3(X * 30, Z * 30, i)))]; }, { loop: 1 }), x, y + t * (i + .5) * .94, z, { ry: o.ry, uvs: [CL * 1.6, CL * 1.6] }); }
  for (let i = 0; i < 34; i++) for (const s of [-1, 1]) { const q = (i + .5) / 34 - .5, X = s * w / 2, Z = q * d * .96, c = Math.cos(o.ry || 0), n2 = Math.sin(o.ry || 0); b.geo('soft', new THREE.CylinderGeometry(.0022, .0034, .045, 5), x + (X + s * .018) * c + Z * n2, y + t * .6 + (r() - .5) * .006, z - (X + s * .018) * n2 + Z * c, { rz: s * (1.25 + r() * .3), ry: o.ry, c: C[1], uvs: [.05, .05] }); }
}
// An oval rug plaited out of rags.
export function ragRug(b, x, z, a, c, o = {}) {
  const N = 11, r = RNG(o.seed ?? 21), H = i => new THREE.Color(RAG[i]), S = [...Array(N)].map(() => { const n = 3 + Math.floor(r() * 4), L = [...Array(n)].map(() => [r(), Math.floor(r() * RAG.length)]).sort((p, q) => p[0] - q[0]); return t => { let k = L[n - 1][1]; for (const [p, i] of L) if (t >= p) k = i; return H(k); }; });
  b.geo('soft', grid(180, N * 5, (u, v) => { const k = v * N, i = Math.min(N - 1, Math.floor(k)), f = k - i, t = u * TAU, R = v, wob = 1 + .012 * noise3(Math.cos(t) * 2, Math.sin(t) * 2, i), X = Math.cos(t) * a * R * wob, Z = Math.sin(t) * (c - a * (1 - R)) * wob, plait = Math.abs(Math.sin(t * (14 + i * 7) + i + (f - .5) * 2.4)), hump = Math.pow(Math.sin(f * PI), .6), col = S[i](u); return [X, .003 + .013 * hump * (.62 + .38 * plait), Z, X, Z, [col.r, col.g, col.b].map(q => q * (.45 + .55 * hump) * (.72 + .36 * plait))]; }, { loop: 1, flip: 1, exact: 1 }), x, 0, z, { ry: o.ry, uvs: [CL * 1.5, CL * 1.5] });
}
// Something heavy on a peg.
export function hangCloak(b, x, y, z, ry, len, wide, c, o = {}) {
  const sd = o.seed ?? 0; b.geo('soft', grid(72, 44, (u, v) => { const e = u * 2 - 1, W = lerp(.05, wide, Math.pow(v, .62)), k = smooth(0, .35, v), f = Math.sin(e * 11 + Math.sin(v * 3 + sd) * .9 + sd), X = e * W / 2 + f * .008 * k, Z = .03 + .055 * Math.sqrt(Math.max(0, 1 - e * e)) * (.4 + .6 * k) + f * .02 * k + .006 * noise3(X * 12, v * 9, sd); return [X, -v * len * (1 - .05 * e * e) + .012 * Math.sin(e * 9 + sd) * v, Math.max(.012, Z), X, v * len, c.map(q => q * (.74 + .3 * (f * .5 + .5)))]; }), x, y, z, { ry, uvs: [CL * 6, CL * 6] });
}

// ---------- wood, clay, leather ----------
// A turned post: rings of [radius, height]
export const turned = (b, x, z, L, c, y = 0) => { const top = L[L.length - 1][1]; b.geo('beam', lathe(L.map(p => [p[0], p[1]]), 18), x, y, z, { c, uvs: [.22, top / 1.2] }); };
export const W = (b, m, w, h, d, x, y, z, o = {}) => { const T = m === 'beam' ? 1.2 : m === 'wood' ? 1.6 : 1; b.geo(m, rbox(w, h, d, o.r ?? .007), x, y, z, { ...o, uvs: [1 / T, 1 / T] }); };
export function book(b, x, y, z, w, d, h, c, o = {}) {
  const M = new THREE.Matrix4().copy(b.m), q = new THREE.Matrix4().compose(V3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), V3(1, 1, 1)); b.m.multiply(q); b.nm.setFromMatrix4(b.m);
  for (const s of [0, 1]) b.geo('leather', rbox(w, .005, d, .002, 1), 0, s ? h - .0025 : .0025, 0, { c, uvs: [2, 2] }); b.geo('leather', rbox(.007, h, d, .003, 1), -w / 2 + .002, h / 2, 0, { c: c.map(k => k * .85), uvs: [2, 2] }); for (const e of [-.32, -.1, .12, .34]) b.geo('leather', rbox(.004, h * .96, .006, .0018, 1), -w / 2 - .002, h / 2, e * d, { c: c.map(k => k * 1.1), uvs: [2, 2] });
  const n = Math.max(4, Math.round(h / .0026)); for (let i = 0; i < n; i++) b.geo('page', new THREE.BoxGeometry(w - .012 - (i % 3) * .0012, (h - .011) / n * .9, d - .01 - (i % 2) * .0014), .003, .0055 + (i + .5) * (h - .011) / n, 0, { c: i % 2 ? [.6, .52, .38] : [.72, .64, .49] }); b.m.copy(M); b.nm.setFromMatrix4(b.m);
}
export function boot(b, x, z, ry, o = {}) {
  const c = o.c || [1.15, 1.2, 1.25], M = new THREE.Matrix4().copy(b.m); b.m.multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx || 0, ry, o.rz || 0)).setPosition(x, o.y || 0, z)); b.nm.setFromMatrix4(b.m);
  const P = [[0, .275, -.012, .05, .056], [.002, .2, -.006, .047, .05], [0, .135, -.008, .04, .046], [0, .074, -.002, .044, .054], [0, .058, .066, .045, .037], [0, .046, .135, .046, .032], [0, .038, .185, .036, .026], [0, .034, .212, .003, .004]], wr = (u, v) => .05 * Math.sin(v * 46) * smooth(.16, .3, v) * (1 - smooth(.42, .56, v)) + .03 * noise3(u * 6, v * 9, 4);
  b.geo('leather', loft(P, 28, 46, { floor: .016, wrinkle: wr, shade: (u, v) => .72 + .3 * smooth(0, .5, v) }), 0, 0, 0, { c, uvs: [3.4, 3.4] }); b.geo('dark', new THREE.CircleGeometry(.046, 20), 0, .262, -.011, { rx: -PI / 2 }); b.geo('leather', new THREE.TorusGeometry(.05, .0042, 6, 24), 0, .276, -.012, { rx: PI / 2, c: c.map(k => k * .8), s: [1, 1.1, 1], uvs: [1, 1] });
  const sh = new THREE.Shape(), O = [[-.03, -.058], [.03, -.058], [.036, -.02], [.034, .03], [.047, .1], [.047, .15], [.034, .2], [0, .222], [-.034, .2], [-.047, .15], [-.047, .1], [-.034, .03], [-.036, -.02]]; sh.splineThru ? 0 : 0; sh.moveTo(...O[0]); sh.lineTo(...O[1]); sh.splineThru(O.slice(2).map(p => new THREE.Vector2(...p))); const so = new THREE.ExtrudeGeometry(sh, { depth: .012, bevelSize: .002, bevelThickness: .002, bevelSegments: 2, curveSegments: 8 }); b.geo('leather', so, 0, .016, 0, { rx: PI / 2, s: [1, 1, -1].map(Math.abs), c: [.3, .24, .2], uvs: [3, 3], ry: 0 });
  for (let i = 0; i < 5; i++) { const t = i / 4, y = lerp(.105, .205, t), zz = lerp(.052, .046, t); for (const s of [-1, 1]) b.geo('leather', new THREE.CylinderGeometry(.0018, .0018, .034, 5), 0, y, zz, { rz: PI / 2 + s * .5, c: [.35, .27, .2], uvs: [.2, .2] }); } b.m.copy(M); b.nm.setFromMatrix4(b.m);
}
export function mug(b, x, y, z, c, o = {}) { const k = o.s || 1; b.geo('clay', lathe([[0, .002], [.03, .002], [.034, .008], [.036, .05], [.0345, .084], [.0365, .09], [.034, .091], [.0315, .084], [.032, .02], [0, .014]].map(p => [p[0] * k, p[1] * k]), 28), x, y, z, { c }); const a = o.ry || 0; b.geo('clay', new THREE.TorusGeometry(.022 * k, .0052 * k, 8, 18, PI * 1.1), x + Math.cos(a) * .034 * k, y + .048 * k, z - Math.sin(a) * .034 * k, { ry: a, rz: -PI * .55, c }); }
// A chamberstick with a candle that has burnt down. Returns where the flame goes.
export function candle(b, x, y, z, h = .07, o = {}) {
  b.geo('brass', lathe([[0, .003], [.05, .003], [.062, .012], [.066, .013], [.066, .010], [.052, 0], [0, 0]].reverse(), 32), x, y, z, { uvs: [2, .4] }); b.geo('brass', lathe([[.013, .003], [.016, .008], [.0135, .02], [.017, .026], [.0125, .026]], 20), x, y, z, { uvs: [1, .3] }); const a = o.ry ?? .6; b.geo('brass', new THREE.TorusGeometry(.016, .003, 7, 18), x + Math.cos(a) * .08, y + .014, z - Math.sin(a) * .08, { ry: a, uvs: [1, 1] });
  const r = RNG(o.seed ?? 4), R = .0112; b.geo('wax', grid(26, 14, (u, v) => { const t = u * TAU, drip = .0022 * Math.pow(Math.max(0, Math.sin(t * 2 + 1 + v)), 3) + .0014 * Math.pow(Math.max(0, Math.sin(t * 5 + 2)), 4) * smooth(.2, .8, v), q = R + drip; return [Math.cos(t) * q, .02 + v * h - (v > .99 ? .0016 * Math.sin(t + .6) : 0), Math.sin(t) * q, u, v]; }, { loop: 1 }), x, y, z); b.geo('wax', new THREE.CircleGeometry(R + .0006, 20), x, y + .0195 + h, z, { rx: -PI / 2, c: [1, .95, .82] }); for (let i = 0; i < 4; i++) { const t = r() * TAU; b.geo('wax', new THREE.SphereGeometry(.0045 + r() * .003, 10, 7), x + Math.cos(t) * .021, y + .006, z + Math.sin(t) * .021, { s: [1.3, .4, 1.1] }); } b.geo('dark', new THREE.CylinderGeometry(.0009, .0012, .011, 5), x, y + .025 + h, z, { rz: .15 }); return V3(x, y + .036 + h, z);
}

// ---------- the bed ----------
// Local space: middle of the bed on the floor, +x is the room side, +z the head.
export function bed(b, o = {}) { // o.frame draws another frame (furn9.js), o.quilt and o.wool are colours
  softMats(); const tim = o.tim || [.98, .74, .54], dk = tim.map(k => k * .84), HW = .43, TOP = .565;
  if (o.frame) o.frame(); else { for (const s of [-1, 1]) { // posts: square where the rails go in, turned above
    W(b, 'beam', .075, .34, .075, s * .47, .25, .9, { c: tim, r: .01 }); W(b, 'beam', .075, .34, .075, s * .47, .25, -.9, { c: tim, r: .01 }); turned(b, s * .47, .9, [[.022, 0], [.034, .012], [.03, .05], [.026, .08], [0, .08]], tim); turned(b, s * .47, -.9, [[.022, 0], [.034, .012], [.03, .05], [.026, .08], [0, .08]], tim);
    turned(b, s * .47, .9, [[.034, .415], [.038, .425], [.038, .437], [.026, .45], [.03, .52], [.033, .62], [.029, .74], [.024, .8], [.036, .812], [.036, .826], [.02, .838], [.018, .85], [.034, .875], [.041, .905], [.036, .935], [.018, .952], [.012, .966], [0, .97]], tim); turned(b, s * .47, -.9, [[.034, .415], [.038, .425], [.038, .437], [.025, .45], [.03, .5], [.026, .56], [.036, .572], [.036, .584], [.018, .596], [.034, .62], [.039, .645], [.033, .672], [.014, .69], [0, .695]], tim); W(b, 'beam', .04, .15, 1.75, s * .47, .33, 0, { c: dk, r: .009 });
  }
  { const sh = new THREE.Shape(); sh.moveTo(-.45, 0); sh.lineTo(-.45, .3); sh.bezierCurveTo(-.36, .3, -.33, .36, -.24, .38); sh.bezierCurveTo(-.16, .4, -.13, .47, 0, .47); sh.bezierCurveTo(.13, .47, .16, .4, .24, .38); sh.bezierCurveTo(.33, .36, .36, .3, .45, .3); sh.lineTo(.45, 0); const h = new THREE.Path(); h.moveTo(0, .335); h.bezierCurveTo(-.05, .39, -.075, .4, -.055, .428); h.bezierCurveTo(-.035, .448, -.01, .438, 0, .415); h.bezierCurveTo(.01, .438, .035, .448, .055, .428); h.bezierCurveTo(.075, .4, .05, .39, 0, .335); sh.holes.push(h); const g = new THREE.ExtrudeGeometry(sh, { depth: .02, bevelSize: .005, bevelThickness: .005, bevelSegments: 3, curveSegments: 14 }), U = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, P.getY(i), P.getX(i)); b.geo('beam', g, 0, .48, .8815, { c: tim, uvs: [1 / 1.2, 1 / 1.2] }); for (const y of [.52, .74]) W(b, 'beam', .88, .035, .034, 0, y, .8885, { c: dk, r: .008 }); } // headboard, with a heart cut out
  W(b, 'beam', .88, .06, .038, 0, .53, -.9, { c: tim, r: .01 }); W(b, 'beam', .88, .07, .038, 0, .33, -.9, { c: dk, r: .01 }); for (let i = 0; i < 7; i++) turned(b, (i - 3) * .117, -.9, [[.008, .36], [.013, .375], [.009, .39], [.0145, .43], [.009, .47], [.013, .485], [.008, .5]], tim); }
  { const g = rbox(.9, .19, 1.74, .055, 4), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); U.setXY(i, (Math.abs(g.attributes.normal.getX(i)) > .7 ? z : x) * 2.6, y * 4 + z * .5); P.setXYZ(i, x + .008 * noise3(z * 7, y * 9, 1) * Math.sign(x), y + .01 * noise3(x * 5, z * 5, 2), z); } b.geo('tick', g, 0, .432, 0); } // straw mattress in striped ticking
  drape(b, 'soft', { hw: .503, top: TOP - .008, L: .02, R: .1, r: .075, z0: .1, z1: .852, out: .004, wave: .008, nu: 60, nv: 40, c: LINEN, seed: 5, hem: .008 });
  drape(b, 'quilt', { hw: .51, top: TOP, L: .05, R: .24, r: .08, z0: -.852, z1: .36, out: .012, fold: .17, puff: .009, cell: 1.4 / 8, wave: .03, nu: 104, nv: 96, uv: [1, 1], seed: 2, hem: .03, c: o.quilt || [1, 1, 1] });
  pillow(b, .0, TOP + .062, .655, .8, .34, .15, { rx: -.12, seed: 3, dent: .02, c: [.8, .84, .9] }); pillow(b, .02, TOP + .125, .565, .7, .46, .25, { rx: -.3, ry: .07, seed: 1, dent: .034 });
  foldedBlanket(b, .0, TOP + .02, -.6, .84, .32, 3, o.wool || [[.13, .24, .25], [.78, .7, .54]], { ry: .05 });
  // kept underneath: a box, and what every room had
  W(b, 'wood', .3, .16, .5, .28, .082, -.35, { c: [.7, .55, .42], r: .008 }); W(b, 'wood', .32, .025, .52, .28, .172, -.35, { c: [.8, .62, .46], r: .006 }); b.geo('iron', new THREE.TorusGeometry(.03, .005, 6, 16, PI), .443, .1, -.35, { ry: PI / 2, rz: PI, uvs: [1, 1] }); b.geo('clay', lathe([[0, .004], [.07, .004], [.075, .012], [.105, .05], [.112, .09], [.098, .125], [.112, .138], [.115, .143], [.108, .144], [.092, .128], [.104, .09], [.09, .04], [0, .02]], 36), .25, 0, .42, { c: [.86, .87, .84] }); b.geo('clay', new THREE.TorusGeometry(.028, .007, 8, 18, PI), .358, .085, .42, { rz: -PI / 2, c: [.86, .87, .84] });
}
// A three-legged stool for a night table, with what you would leave on it. Returns the place of the flame.
export function nightStool(b) {
  softMats(); const c = [.95, .72, .52]; b.geo('wood', lathe([[0, .462], [.15, .462], [.166, .468], [.172, .48], [.168, .494], [.155, .5], [0, .5]], 36), 0, 0, 0, { c, uvs: [.6, .25] }); for (let i = 0; i < 3; i++) { const a = i * TAU / 3 + .5, L = .47; b.geo('beam', new THREE.CylinderGeometry(.0165, .0125, L, 12), Math.cos(a) * .135, L / 2 - .001, Math.sin(a) * .135, { rz: Math.cos(a) * .15, rx: -Math.sin(a) * .15, c, uvs: [.1, .4] }); }
  book(b, -.045, .5, .03, .135, .195, .034, [.62, .3, .24], { ry: .35 }); book(b, -.04, .534, .035, .115, .165, .024, [.32, .42, .4], { ry: -.12 }); mug(b, .09, .5, .075, [.36, .47, .5], { ry: -.6 }); return candle(b, .07, .5, -.065, .062, { ry: 2.4 });
}
// Pegs on the wall: a cloak, a cap and a satchel. Local +z points into the room.
export function pegs(b) {
  softMats(); W(b, 'beam', .86, .09, .024, 0, 0, .012, { c: [.9, .68, .5], r: .006 }); for (const x of [-.32, -.05, .22, .36]) { b.geo('beam', lathe([[.009, 0], [.009, .05], [.016, .062], [.017, .07], [.011, .078], [0, .079]], 14), x, -.005, .02, { rx: PI / 2 - .25, c: [.95, .72, .52], uvs: [.1, .1] }); }
  hangCloak(b, -.32, .0, .012, 0, .98, .44, [.2, .26, .2], { seed: 1 }); // the satchel, on its strap
  const lt = [.8, .58, .42]; for (const s of [-1, 1]) for (const fl of [0, 1]) b.geo('leather', grid(4, 24, (u, v) => { const t = Math.sin(v * PI * .5); return [s * (.012 + .088 * t) + (u - .5) * .004, -.01 - v * .34, .058 + (u - .5) * .022 - .02 * v, u * .02, v * .34]; }, { flip: fl }), .1 + .12, 0, 0, { c: lt, uvs: [3, 3] }); b.geo('leather', rbox(.21, .17, .055, .018, 3), .22, -.43, .042, { c: lt, uvs: [2.4, 2.4] }); b.geo('leather', grid(20, 14, (u, v) => { const X = (u - .5) * .214, e = .115 - .03 * Math.pow(Math.abs(u * 2 - 1), 2.4) - 0; return [X, -v * e, .034 * Math.min(1, v * 6 + .15) + .002, u * .2, v * .13]; }), .22, -.342, .042, { c: lt.map(k => k * .9), uvs: [2.4, 2.4] }); b.geo('brass', rbox(.02, .026, .006, .002, 1), .22, -.452, .08, { uvs: [1, 1] });
}
export const FLAME = () => { const g = lathe([[0, 0], [.0038, .004], [.0052, .010], [.0042, .018], [.002, .027], [0, .034]], 14), m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 3.6, 1.1) })); m.castShadow = false; return m; };
