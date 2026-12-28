// A felled trunk cut into logs. The axe opens a notch where it hits. When it is through, the two parts spring away from each other, drop on the ground and stay there.
// Also the ring of paint that Gerda Holt puts round a tree: it lies on the trunk exactly as the trunk is, with its flat sides and bends.
import { THREE, V3, PI, TAU, clamp, lerp, smooth } from './core.js';
import { TREE } from './trees.js';
import { treeShape, hash, upright } from './country.js';
import { woodMat } from './woodtex.js';
import { WOOD } from './timber.js';
import { light } from './tex.js';
import { sfx } from './audio.js';
import { under } from './felled.js';

// ---------- the paint ----------
const PAINT = () => { if (PAINT.m) return PAINT.m; const m = PAINT.m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
  // a dry brush on rough bark: the bark shows through in streaks, more of it towards the edges
  m.onBeforeCompile = s => { s.vertexShader = 'attribute vec3 aE;varying vec3 vE;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvE=aE;'); s.fragmentShader = 'varying vec3 vE;float ph(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float pn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(ph(i),ph(i+vec2(1.,0.)),f.x),mix(ph(i+vec2(0.,1.)),ph(i+vec2(1.,1.)),f.x),f.y);}\n' + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n{vec2 q=vE.xy;float a=pn(q*vec2(46.,11.)),b=pn(q*vec2(120.,26.)+7.),c=pn(q*vec2(13.,60.)),n=a*.55+b*.45;if(n<.20+.34*smoothstep(.55,1.,abs(vE.z)))discard;diffuseColor.rgb*=mix(.62,1.12,smoothstep(.18,.8,n))*(.90+.16*c);}'); }; m.customProgramCacheKey = () => 'treepaint'; return m; };
// at(i, y): the corner i of n of the trunk at the height y, cen(y): its middle there, sy: how far the tree is stretched upwards, sd: no two are painted alike
function rings(at, cen, n, sy, sd) {
  const sub = light() ? 3 : 5, N = n * sub, P = [], C = [], E = [], I = [], red = new THREE.Color(0xc23a22), white = new THREE.Color(0xe8e2d2), h = (i, s) => hash(i, s, Math.floor(sd * 9973));
  [[1.38, white, .004], [1.5, red, .007]].forEach(([Y, col, off], k) => { const run = [0, 1, 2, 3].map(q => [h(q, 20 + k) * TAU, .02 + .055 * h(q, 30 + k)]), b = P.length / 3; for (let j = 0; j < 3; j++) for (let i = 0; i <= N; i++) { const q = i % N, a = q / N * TAU, w = .010 * Math.sin(3 * a + sd * 40 + k) + .007 * Math.sin(7 * a + sd * 90) + .007 * (h(q, 3 + k + j) - .5); let lo = -.066 + w; for (const [x, l] of run) { const d = Math.abs(Math.atan2(Math.sin(a - x), Math.cos(a - x))) * N / TAU; if (d < 1) lo -= l * (1 - d); } const hi = .064 + .010 * Math.sin(4 * a + sd * 70 + k * 2) + .006 * (h(q, 9 + k) - .5), y = (Y + lerp(lo, hi, j / 2)) / sy, i0 = Math.floor(q / sub), f = q / sub - i0, A = at(i0, y), B = at((i0 + 1) % n, y), m = cen(y), x = lerp(A[0], B[0], f), z = lerp(A[1], B[1], f), dx = x - m[0], dz = z - m[1], l = Math.hypot(dx, dz) || 1, v = .86 + .24 * h(q, 14 + k) * (j === 1 ? 1 : .8); P.push(x + dx / l * off, y, z + dz / l * off); C.push(col.r * v, col.g * v, col.b * v); E.push(i / N * TAU * l, y, j - 1); if (j < 2 && i < N) { const u = b + j * (N + 1) + i; I.push(u, u + 1, u + N + 1, u + 1, u + N + 2, u + N + 1); } } });
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(E, 3)); g.setIndex(I); g.computeVertexNormals(); const W = g.attributes.normal, R = N + 1; for (let r = 0; r < W.count / R; r++) { const a = r * R, b = a + N, x = W.getX(a) + W.getX(b), y = W.getY(a) + W.getY(b), z = W.getZ(a) + W.getZ(b), l = Math.hypot(x, y, z) || 1; W.setXYZ(a, x / l, y / l, z / l); W.setXYZ(b, x / l, y / l, z / l); }
  const e = new THREE.Mesh(g, PAINT()); e.receiveShadow = true; return e;
}
// Where the middle of the trunk is at a height
const middle = Q => { const tAt = y => { let a = 0, b = 1; for (let i = 0; i < 20; i++) { const m = (a + b) / 2; Q.cv.getPoint(m).y < y ? a = m : b = m; } return (a + b) / 2; }; return y => { const p = Q.cv.getPoint(tAt(y)); return [p.x, p.z]; }; };
// ... on a tree that stands. T: the tree, as country.js knows it
export function painted(T) {
  const Q = treeShape(T.k, T.v), X = Q.wood.attributes.position, n = light() ? 9 : T.k === 'giant' ? 20 : 13, sy = T.s * (.95 + T.c * .1), at = (i, y) => { let j = 0; while (j < 12 && X.getY((j + 1) * (n + 1) + i) < y) j++; const a = j * (n + 1) + i, b = a + n + 1, f = clamp((y - X.getY(a)) / (X.getY(b) - X.getY(a))); return [lerp(X.getX(a), X.getX(b), f), lerp(X.getZ(a), X.getZ(b), f)]; };
  // the corners of the trunk can run round it either way: the paint has to look outwards
  const c = middle(Q), y = 1.44 / sy, m = c(y), p = at(0, y), q = at(1, y), left = (p[0] - m[0]) * (q[1] - m[1]) - (p[1] - m[1]) * (q[0] - m[0]) > 0; const e = rings(left ? (i, h) => at((n - i) % n, h) : at, c, n, sy, T.c); upright(T, e); return e;
}

// ---------- a length of the trunk ----------
const DEEP = .92, SLOPE = 2.3, SAWN = 14; // how far through the axe goes before the rest breaks, how steep the notch is
class Length {
  // from a to b in the tree's own measure. up: which way is up now that it lies. stub: the end of the crown, which goes on behind it
  constructor(C, a, b, rAt, mid, up, stub) {
    const N = this.N = light() ? 14 : 22, R0 = rAt(a), R1 = rAt(b), z = [0, .07, .15, .24, .34, .45], Y = this.Y = []; if (stub) for (const q of [...z, 1]) Y.push(lerp(a, b, q)); else { for (const q of z) Y.push(a + q * R0); const y0 = Y[5], y1 = b - z[5] * R1; for (let i = 1; i < 5; i++) Y.push(lerp(y0, y1, i / 5)); for (const q of [...z].reverse()) Y.push(b - q * R1); }
    Object.assign(this, { a, b, R0, R1, rAt, up, stub, C, na: 0, nb: 0, len: b - a, cen: Y.map(mid), rad: Y.map(rAt), g: new THREE.Group() }); const n = Y.length * (N + 1), U = new Float32Array(n * 2), I = [], g = this.side = new THREE.BufferGeometry(), wr = Math.max(1, Math.round(C.Q.r * 5)); for (let j = 0; j < Y.length; j++) for (let i = 0; i <= N; i++) { const k = j * (N + 1) + i; U[k * 2] = (i / N + up / TAU + .5) * wr; U[k * 2 + 1] = Y[j] * .9; if (i < N && j < Y.length - 1) I.push(k, k + 1, k + N + 1, k + 1, k + N + 2, k + N + 1); }
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('aC', new THREE.BufferAttribute(new Float32Array(n), 1)); g.setIndex(I); const add = (q, m) => { const e = new THREE.Mesh(q, m); e.castShadow = e.receiveShadow = true; this.g.add(e); return e; }; add(g, C.band.material); const wood = woodMat(C.T.fig || C.T.k, { K: 12, fin: 0 }); this.caps = (stub ? [-1] : [-1, 1]).map(d => { const q = new THREE.BufferGeometry(), x = [], K = 4; q.setAttribute('position', new THREE.BufferAttribute(new Float32Array((1 + K * N) * 3), 3)); for (let i = 0; i < N; i++) { const m = (i + 1) % N; d > 0 ? x.push(0, 1 + i, 1 + m) : x.push(0, 1 + m, 1 + i); for (let r = 0; r < K - 1; r++) { const a1 = 1 + r * N + i, b1 = 1 + r * N + m, c1 = a1 + N, d1 = b1 + N; d > 0 ? x.push(a1, c1, b1, b1, c1, d1) : x.push(a1, b1, c1, b1, d1, c1); } } q.setIndex(x); add(q, wood); return { q, d }; }); this.shape();
  }
  // na, nb: how deep the notch at either end is, 0 to 1
  shape() {
    const { N, Y, rad, up, na, nb, R0, R1, a, b, side, cen, C } = this, P = side.attributes.position, K = side.attributes.aC, sd = C.T.i, lim = (n, R, q) => n > 0 ? R * (1 - n * DEEP) + q * (C.sawn ? SAWN : SLOPE) : 9, rr = (i, j) => { const f = up + PI + i / N * TAU, c = Math.cos(f - up), r = rad[j]; if (c < .05) return r; return Math.min(r, Math.max(.05 * r, (Math.min(lim(na, R0, Y[j] - a), lim(nb, R1, b - Y[j])) + (hash(i % N, j, sd) - .5) * .03 * r) / c)); };
    for (let j = 0; j < Y.length; j++) for (let i = 0; i <= N; i++) { const k = j * (N + 1) + i, f = up + PI + (i % N) / N * TAU, r = rr(i % N, j); P.setXYZ(k, cen[j][0] + Math.sin(f) * r, Y[j], cen[j][1] + Math.cos(f) * r); K.setX(k, rad[j] - r); } P.needsUpdate = K.needsUpdate = true; side.computeVertexNormals(); const W = side.attributes.normal; for (let j = 0; j < Y.length; j++) { const p = j * (N + 1), q = p + N, x = W.getX(p) + W.getX(q), y = W.getY(p) + W.getY(q), z = W.getZ(p) + W.getZ(q), l = Math.hypot(x, y, z) || 1; W.setXYZ(p, x / l, y / l, z / l); W.setXYZ(q, x / l, y / l, z / l); }
    for (const { q, d } of this.caps) { const j = d > 0 ? Y.length - 1 : 0, A = q.attributes.position, [cx, cz] = cen[j], R = d > 0 ? R1 : R0, n = d > 0 ? nb : na; A.setXYZ(0, cx, Y[j], cz); for (let r = 1; r <= 4; r++) for (let i = 0; i < N; i++) { const f = up + PI + i / N * TAU, l = rr(i, j) * r / 4; A.setXYZ((r - 1) * N + i + 1, cx + Math.sin(f) * l, Y[j] + (r < 4 ? d * n * R * .16 * (hash(i * 3 + r, d + 2, sd) - .35) * (1 - .4 * Math.cos(f - up)) : 0), cz + Math.cos(f) * l); } A.needsUpdate = true; q.computeVertexNormals(); q.computeBoundingSphere(); } side.computeBoundingSphere();
  }
  world(y) { const m = this.Y.reduce((k, v, j) => Math.abs(v - y) < Math.abs(this.Y[k] - y) ? j : k, 0); return this.g.localToWorld(V3(this.cen[m][0], y, this.cen[m][1])); }
}

// The trunk as it lies, cut up in thought: n lengths, and behind the last one the beginning of the crown. Returns { U, marks }
export function lengths(F, C, y1, top, n, mk) {
  const T = C.T, Q = C.Q, tAt = y => { let a = 0, b = 1; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; Q.cv.getPoint(m).y < y ? a = m : b = m; } return (a + b) / 2; }, rAt = y => lerp(Q.r, Q.r * (TREE[T.k].cone ? .1 : .16), tAt(y)), mid = middle(Q), v = V3(0, 1, 0).applyMatrix3(new THREE.Matrix3().setFromMatrix4(C.g.matrixWorld).invert()), up = Math.atan2(v.x, v.z), U = [], marks = [], stub = rAt(top) * .55 + .03;
  for (let i = 0; i <= n; i++) { const L = i < n ? new Length(C, lerp(y1, top, i / n), lerp(y1, top, (i + 1) / n), rAt, mid, up) : new Length(C, top, top + stub, rAt, mid, up, 1); C.g.add(L.g); U.push(L); if (i === n) break; const b = L.b, c = mid(b), e = new THREE.Mesh(new THREE.TorusGeometry(rAt(b) * 1.03 + .006, .008 / T.s, 6, 40).rotateX(PI / 2), mk); e.position.set(c[0], b, c[1]); e.renderOrder = 6; L.g.add(e); marks.push({ y: b, r: rAt(b), p: C.g.localToWorld(V3(c[0], b, c[1])), hp: 1, i, rq: 1, e }); }
  if (C.nk) for (const e of C.nk) { e.visible = true; U[0].g.add(e); } C.clip.a.value = -9; C.clip.b.value = top + stub; if (C.paint) { C.paint.geometry.dispose(); C.g.remove(C.paint); C.paint = null; const N = 24, w = up; void w; U[0].g.add(rings((i, y) => { const f = i / N * TAU, r = rAt(y), c = mid(y); return [c[0] + Math.sin(f) * r, c[1] + Math.cos(f) * r]; }, mid, N, C.sy, T.c)); }
  return { U, marks };
}
// The axe has gone a bit further in at mark m
export function notch(L, m) { const d = clamp(1 - m.hp), a = L.U[m.i], b = L.U[m.i + 1]; a.nb = b.na = d; a.shape(); b.shape(); }

// ---------- through ----------
const AX = V3(), Q0 = new THREE.Quaternion(), Q1 = new THREE.Quaternion();
// What stands in the way of a log at c, lying in direction d
function free(F, L, c, dx, dz, h, r) { const G = F.solids, own = new Set([L.T.box, ...L.box, ...L.parts.map(p => p.box)]); for (let i = -2; i <= 2; i++) { const x = c.x + dx * h * i / 2, z = c.z + dz * h * i / 2, B = G.g.get(Math.floor(x / G.cs) + ',' + Math.floor(z / G.cs)); if (B) for (const o of B) { if (o.off || own.has(o)) continue; const ex = x - o.x, ez = z - o.z, lx = Math.abs(ex * o.c - ez * o.s) - o.hx, lz = Math.abs(ex * o.s + ez * o.c) - o.hz; if (Math.hypot(Math.max(0, lx), Math.max(0, lz)) < r + .04) return false; } } return true; }
// us: the lengths that hang together. so: how far it goes to the side, al: along, yaw: how far it turns, hop: how fast it jumps up
function send(F, L, us, o) {
  const T = L.T, A = us[0].world(us[0].a), B = us[us.length - 1].world(us[us.length - 1].b), c = A.clone().add(B).multiplyScalar(.5), d = B.clone().sub(A), len = d.length(), h = len / 2; d.normalize(); const ha = Math.atan2(d.x, d.z), r0 = us[0].R0 * T.s, r1 = us[us.length - 1].R1 * T.s, r = Math.max(r0, r1);
  let c1 = null, a1 = ha; o.k = 0; for (const k of [1, .6, .3, 0]) { a1 = ha + o.yaw * k; const x = c.x + Math.cos(ha) * o.so * k + Math.sin(ha) * o.al, z = c.z - Math.sin(ha) * o.so * k + Math.cos(ha) * o.al; c1 = V3(x, 0, z); if (free(F, L, c1, Math.sin(a1), Math.cos(a1), h, r)) { o.k = k; break; } }
  // it comes to rest on the two highest places on either side of its middle
  const dx = Math.sin(a1), dz = Math.cos(a1), S = Array.from({ length: 9 }, (_, i) => { const s = (i / 8 - .5) * len * .96; return { s, e: under(F, c1.x + dx * s, c1.z + dz * s, dz, -dx, lerp(r0, r1, i / 8)) }; }); let hi = -1e9, m = 0; for (let i = 0; i < 4; i++) for (let j = 5; j < 9; j++) { const k = (S[j].e - S[i].e) / (S[j].s - S[i].s), y = S[i].e - k * S[i].s; if (y > hi) { hi = y; m = k; } } m = clamp(m, -1.2, 1.2); let y = -1e9; for (const q of S) y = Math.max(y, q.e - m * q.s); c1.y = y; const n = Math.hypot(1, m), d1 = V3(dx / n, m / n, dz / n);
  const g = new THREE.Group(); g.position.copy(c); F.scene.add(g); g.updateMatrixWorld(true); for (const u of us) g.attach(u.g); const roll = clamp(o.so * o.k / Math.max(.12, r), -1, 1) * .5, q = new THREE.Quaternion().setFromUnitVectors(d, d1); let v = o.hop; const G = 9.8, need = c1.y - c.y; if (v * v < 2 * G * need) v = Math.sqrt(2 * G * need) + .3; const t = (v + Math.sqrt(Math.max(0, v * v - 2 * G * need))) / G, P = { us, g, c, c1, q, roll, d1, v, T: Math.max(.12, t), t: 0, r, h, a: a1 }; L.parts.push(P); return P;
}
const drop = (F, L, P) => { if (P.box) P.box.off = 1; P.box = null; L.parts.splice(L.parts.indexOf(P), 1); };
// The cut at mark m is through
export function part(F, L, m) {
  const { U, marks: M, n } = L, i = m.i; let s = i, e = i + 1; while (s > 0 && !M[s - 1].cut) s--; while (e < n && !M[e].cut) e++; const left = U.slice(s, i + 1), right = U.slice(i + 1, e + 1), crown = e === n, w = F.w.pos, was = L.parts.find(p => p.us.includes(U[i])); if (was) drop(F, L, was); for (const u of [U[i], U[i + 1]]) u.shape();
  const p = m.p, A = left[0].world(left[0].a), dx = p.x - A.x, dz = p.z - A.z, l = Math.hypot(dx, dz) || 1, ha = Math.atan2(dx, dz), px = Math.cos(ha), pz = -Math.sin(ha), side = (w.x - p.x) * px + (w.z - p.z) * pz > 0 ? -1 : 1, mL = left.reduce((q, u) => q + u.len, 0), mR = right.reduce((q, u) => q + u.len, 0) + (crown ? left[0].len * 1.6 : 0), far = .36 + .7 * m.r * L.T.s, first = s === 0, out = [];
  // the boxes that kept you out of the trunk go where the wood goes
  for (const b of L.box) { const t = ((b.x - A.x) * dx + (b.z - A.z) * dz) / l; if (t > -.6 && t < mL * L.C.sy + .1 && left[0].g.parent === L.C.g) b.off = 1; }
  // the lighter part is thrown away from you, the heavier one kicks back and drops
  const light1 = mL <= mR; out.push(send(F, L, left, light1 ? { so: side * far, al: first ? .02 : -.05, yaw: side * .40, hop: 2 } : { so: -side * .04, al: first ? 0 : -.07, yaw: -side * .02, hop: .55 }));
  if (!crown) out.push(send(F, L, right, light1 ? { so: -side * .04, al: .08, yaw: side * .02, hop: .55 } : { so: side * far, al: .08, yaw: -side * .40, hop: 2 })); else { const C = L.C; C.kick = { t: 0, p: C.piv.position.clone(), q: C.piv.quaternion.clone(), x: dx / l * (light1 ? .16 : .40), z: dz / l * (light1 ? .16 : .40), h: light1 ? .05 : .12, a: side * (light1 ? .012 : .03) }; }
  if (was) F.scene.remove(was.g); sfx('crack'); sfx('timber', .55); F.shake = Math.max(F.shake || 0, .28); const W = WOOD[L.T.k], K = light() ? 16 : 34; for (let k = 0; k < K; k++) { const a = Math.random() * TAU, v = .8 + Math.random() * 2.6, q = .75 + Math.random() * .5; F.dust.add(p.x + (Math.random() - .5) * m.r, p.y + (Math.random() - .2) * m.r, p.z + (Math.random() - .5) * m.r, Math.sin(a) * v, 1.4 + Math.random() * 2.8, Math.cos(a) * v, { life: .6 + Math.random() * .6, size: .02 + Math.random() * .045, c: W.c0.map(z => z * q), a: 1, grav: 9.8, drag: .5 }); }
}
// ---------- every moment ----------
export function tick(F, L, dt) {
  const C = L.C; let moved = 0; if (C.kick) { const k = C.kick; k.t = Math.min(1, k.t + dt * 2.4); const e = 1 - (1 - k.t) ** 3; C.piv.position.set(k.p.x + k.x * e, k.p.y + Math.sin(k.t * PI) * k.h, k.p.z + k.z * e); C.piv.quaternion.setFromAxisAngle(AX.set(0, 1, 0), k.a * e).multiply(k.q); moved = 1; if (k.t >= 1) C.kick = null; }
  for (const P of L.parts) { if (P.t > 9) continue; moved = 1; P.t += dt; const f = clamp(P.t / P.T), e = f < 1 ? f * .88 : .88 + .12 * (1 - Math.exp(-(P.t - P.T) * 9)), g = P.g; g.position.x = lerp(P.c.x, P.c1.x, e); g.position.z = lerp(P.c.z, P.c1.z, e); const u = P.t - P.T, bo = Math.min(.05, P.v * .022), bt = .17; g.position.y = u < 0 ? P.c.y + P.v * P.t - 4.9 * P.t * P.t : P.c1.y + (u < bt ? 4 * bo * (u / bt) * (1 - u / bt) : 0); const sw = u > 0 ? .07 * Math.sin(u * 11) * Math.exp(-u * 5) : 0; Q0.identity().slerp(P.q, u > 0 ? 1 : smooth(0, 1, f)); Q1.setFromAxisAngle(P.d1, -(P.roll * e + sw)); g.quaternion.copy(Q1).multiply(Q0);
    if (u >= 0 && !P.hit) { P.hit = 1; const v = clamp(P.h * P.r * 5, .3, 1.1); sfx('thud'); sfx('knock', .5 * v); F.shake = Math.max(F.shake || 0, .16 * v + .05); const n = light() ? 6 : 14; for (let i = 0; i < n; i++) { const s = (Math.random() * 2 - 1) * P.h, z = Math.random() < .5 ? -1 : 1, x = P.c1.x + Math.sin(P.a) * s, y = P.c1.z + Math.cos(P.a) * s; F.dust.add(x, P.c1.y - P.r * .8, y, Math.cos(P.a) * z * (.4 + Math.random() * .9), .3 + Math.random() * .6, -Math.sin(P.a) * z * (.4 + Math.random() * .9), { life: .5 + Math.random() * .6, size: .05 + Math.random() * .07, c: [.10, .08, .05], a: .5, grav: 1.5, drag: 2 }); } }
    if (u > 1) { P.t = 10; g.position.copy(P.c1); g.quaternion.setFromAxisAngle(P.d1, -P.roll).multiply(P.q); if (P.r > .12 && !L.done) P.box = F.solids.add({ x: P.c1.x, z: P.c1.z, hx: P.r * .85, hz: P.h, a: P.a, y0: -99, y1: P.c1.y + P.r * .9 }); const k = P.h; (F.flat ||= []).push({ x: P.c1.x - Math.sin(P.a) * k, z: P.c1.z - Math.cos(P.a) * k, dx: Math.sin(P.a) * 2 * k, dz: Math.cos(P.a) * 2 * k, r: P.r + .12 }); F.carpet?.(true); } }
  if (moved) for (const m of L.marks) if (!m.cut) { m.e.updateWorldMatrix(true, false); m.p.setFromMatrixPosition(m.e.matrixWorld); }
}
// The logs are taken away. k: 1 to 0
export function shrink(L, k, dt) { const T = L.T; for (const P of L.parts) { P.g.position.y -= dt * .5; for (const u of P.us) u.g.scale.set(T.s * k, L.C.sy, T.s * k); } }
export function gone(F, L) { for (const P of [...L.parts]) { if (P.box) P.box.off = 1; P.g.traverse(o => { if (o.isMesh && !o.geometry.userData.keep) o.geometry.dispose(); }); F.scene.remove(P.g); } L.parts = []; }
