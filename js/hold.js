// What stands, hangs and lies about in a mine: what holds it up, what a blow does to it, and how it comes down.
// The rule: nothing that you can see in a mine is unbreakable, and nothing stays in the air once the rock that held it has been dug away.
// A thing is { k: kind, p: where it is fixed, up: hangs from the roof, caps: [[a, b, r]] (what a blow can hit), hold: points in the rock that carry it, need: share of them that must stay,
//   hp, rest: 1 drops to the new floor and stays there, tiny: 1 too small to stop a blow, parts: what it is drawn with, post: what you bump into, glow / lamp / wick: the light it gives }
import { THREE, V3, PI, TAU, clamp, lerp } from './core.js';
import { sfx } from './audio.js';
import { toast } from './ui.js';
import { loosen } from './pit.js';

const UP = V3(0, 1, 0), M4 = new THREE.Matrix4(), T4 = new THREE.Matrix4(), CO = new THREE.Color(), R = Math.random, rnd = k => (R() - .5) * k;
// hit, end: sounds. c: colour of the pieces. s: colour of the sparks (none: no sparks). soft: a sword goes through it as well
const KIND = {
  shroom: { hit: 'squelch', end: 'chop', sh: [1.3, .42, 1], c: [.50, .60, .58], s: [.5, 1.9, 1.5], soft: 1, dust: [.30, .42, .36] },
  thread: { hit: 'leaf', end: 'leaf', c: [.4, .5, .45], s: [.6, 1.8, 1.6], soft: 1 },
  root: { sh: [.4, .4, 2.2], hit: 'chop', end: 'snap', c: [.34, .16, .12], s: [2.2, .22, .12], soft: 1 },
  thorn: { sh: [.3, .3, 2.2], hit: 'chop', end: 'snap', c: [.30, .22, .13], soft: 1, dust: [.26, .22, .15] },
  twig: { sh: [.2, .2, 2], hit: 'leaf', end: 'snap', c: [.32, .24, .16], soft: 1 },
  bone: { sh: [.5, .45, 1.7], hit: 'knock', end: 'crack', c: [.86, .78, .62], soft: 1, dust: [.42, .38, .3] },
  iron: { sh: [.3, .3, 2], hit: 'clank', end: 'clank', c: [.42, .22, .13], s: [8, 4, 1], dust: [.34, .2, .12] },
  rust: { hit: 'pick', end: 'crack', c: [.5, .24, .13], dust: [.36, .2, .12] },
  ice: { sh: [.55, .5, 1.5], hit: 'chisel', end: 'gem', c: [.5, .72, .84], s: [1.3, 1.9, 2.4], soft: 1, dust: [.4, .48, .54] },
  glass: { sh: [.45, .45, 1.7], hit: 'chisel', end: 'gem', c: [.66, .62, .86], s: [1.6, 1.8, 2.4] },
  cord: { sh: [.2, .2, 2.4], hit: 'leaf', end: 'leaf', c: [.46, .36, .22], soft: 1 },
  timber: { sh: [.42, .3, 3], hit: 'chop', end: 'snap', c: [.42, .28, .17] },
  wood: { sh: [.42, .3, 2.4], hit: 'chop', end: 'snap', c: [.42, .28, .17] },
  stone: { hit: 'pick', end: 'rubble', c: null, s: [8, 4, 1] },
  wax: { sh: [.9, .5, 1.1], hit: 'thud', end: 'snap', c: [.60, .34, .10], s: [1.7, .9, .2], soft: 1, dust: [.42, .28, .12] },
  salt: { sh: [.8, .8, 1], hit: 'chisel', end: 'crack', c: [.95, .68, .62], s: [2.2, 1.4, 1.2], soft: 1, dust: [.5, .39, .36] },
};
const name = (m, k, v = 1) => { if (m.mute) return; try { sfx(k, v); } catch { /* a sound more or less */ } };

// ---------- putting things in ----------
// A point in the rock, looked for from p along a direction, or simply to where the rock gets thicker
export function grip(m, p, dir, far = .6) {
  const q = p.clone(), n = V3(); for (let t = 0; t <= far; t += .05) { if (m.d(q.x, q.y, q.z) > .05) return q; if (dir) q.addScaledVector(dir, .05); else { m.grad(q.x, q.y, q.z, n); if (n.lengthSq() < 1e-6) return null; q.addScaledVector(n.normalize(), .05); } } return m.d(q.x, q.y, q.z) > 0 ? q : null;
}
export function add(m, q) {
  q.hold = (q.hold || [grip(m, q.p, q.up ? UP : V3(0, -1, 0))]).filter(Boolean); q.parts ||= []; const c = q.caps ||= [[q.p.clone(), q.p.clone().add(V3(0, (q.up ? -1 : 1) * (q.h || .3), 0)), q.r || .1]]; measure(q); (m.stuff ||= []).push(q); void c; return q;
}
function measure(q) { const lo = V3(1e9, 1e9, 1e9), hi = V3(-1e9, -1e9, -1e9); for (const [a, b] of q.caps) for (const v of [a, b]) { lo.min(v); hi.max(v); } q.mid = lo.clone().add(hi).multiplyScalar(.5); q.len = lo.distanceTo(hi) / 2 + Math.max(...q.caps.map(c => c[2])); q.low = lo.y; q.top = hi.y; }
// a rests on every one of L, until the last of them has gone
export const rest = (a, L) => { a.by = L; for (const q of L) (q.sup ||= []).push(a); };
// Rock that can't be dug, because the way out, or something that can't fall, stands on it
export const firm = (m, a, b, r) => (m.firm ||= []).push({ a: a.clone(), b: (b || a).clone(), r });
export function isFirm(m, x, y, z, e = 0) { for (const f of m.firm || []) { const ex = f.b.x - f.a.x, ey = f.b.y - f.a.y, ez = f.b.z - f.a.z, t = clamp(((x - f.a.x) * ex + (y - f.a.y) * ey + (z - f.a.z) * ez) / (ex * ex + ey * ey + ez * ez || 1)); if ((x - f.a.x - ex * t) ** 2 + (y - f.a.y - ey * t) ** 2 + (z - f.a.z - ez * t) ** 2 < (f.r + e) ** 2) return true; } return false; }

// ---------- a blow ----------
// How far along the ray o + d t it comes within r of the line from a to b. -1: it doesn't.
const _u = V3(), _w = V3();
function cross(o, d, a, b, r, max) {
  _u.copy(b).sub(a); _w.copy(o).sub(a); const B = d.dot(_u), C = _u.lengthSq(), D = d.dot(_w), E = _u.dot(_w), q = C - B * B; let s = q > 1e-6 ? clamp((E - B * D) / q) : 0, t = s * B - D; if (t < 0) { t = 0; s = clamp(E / (C || 1)); } if (t > max) { t = max; s = clamp((E + t * B) / (C || 1)); }
  const x = _w.x + d.x * t - _u.x * s, y = _w.y + d.y * t - _u.y * s, z = _w.z + d.z * t - _u.z * s, l = x * x + y * y + z * z; return l > r * r ? -1 : Math.max(.05, t - Math.sqrt(r * r - l) * .7);
}
export function aimAt(m, o, d, max, tiny = 0) {
  let b = null; for (const q of m.stuff || []) { if (q.gone || q.drop || !q.tiny !== !tiny) continue; const dx = q.mid.x - o.x, dy = q.mid.y - o.y, dz = q.mid.z - o.z, far = max + q.len; if (dx * dx + dy * dy + dz * dz > far * far) continue; for (const [A, B, r] of q.caps) { const t = cross(o, d, A, B, r + (tiny ? .07 : .025), max); if (t >= 0 && (!b || t < b.t)) b = { q, t }; } } return b;
}
// Whatever is too small to stop a blow is simply taken along by it
export function brush(m, o, d, max) { for (let i = 0; i < 6; i++) { const h = aimAt(m, o, d, max, 1); if (!h) return; down(m, h.q, 0, d); } }
export function sweep(m, p, rad) { let n = 0; for (const q of m.stuff || []) if (q.tiny && !q.gone && !q.drop && q.mid.distanceToSquared(p) < (rad + q.len) ** 2) { down(m, q); n++; } return n; }
export const cuts = q => !!KIND[q.k].soft;
// hard: how much of a blow it is. One at least breaks a small thing at once.
export function blow(m, h, d, hard, ch) {
  const q = h.q, K = KIND[q.k], p = m.camera.position.clone().addScaledVector(d, h.t); q.hp = (q.hp ?? 1) - hard; m.kick = ch ? .15 : .5; name(m, K.hit, .8); if (q.k !== 'shroom' && q.k !== 'thread') name(m, ch ? 'chisel' : 'pick', .3); if (q.hp <= 0) return down(m, q, 0, d);
  bits(m, q, p, ch ? 2 : 5, .8); puff(m, q, p, 5, .3); if (!q.b0) q.b0 = 1; shakeIt(m, q);
}
function tint(m, K) { if (!K.c) return null; const t = m.L.tint || [1, 1, 1]; return K.c.map((v, i) => clamp(v / Math.max(.12, t[i]), 0, 3)); }
function bits(m, q, p, n, big = 1, spread = .1) { if (m.mute) return; const K = KIND[q.k], c1 = tint(m, K), up = V3(0, q.up ? -.3 : 1, 0), f = V3(); for (let i = 0; i < n; i++) { const c = q.col && R() < .5 ? tint(m, { c: q.col }) : c1; f.set(p.x + rnd(spread), p.y + rnd(spread), p.z + rnd(spread)); m.rock(f, up, c); const k = m.rkL[m.rkL.length - 1]; k.s *= big; k.v.multiplyScalar(.75); if (K.sh) { const e = .7 + R() * .6; k.sh = [K.sh[0] * e, K.sh[1] / e, K.sh[2] * (.6 + R() * .8)]; } } if (K.s) for (let i = 0; i < n; i++) m.sparks.add(p.x + rnd(spread), p.y + rnd(spread), p.z + rnd(spread), rnd(2.4), R() * 1.8, rnd(2.4), { life: q.k === 'shroom' || q.k === 'root' ? 1.4 : .45, size: q.k === 'shroom' ? .02 : .014, c: K.s, grav: q.k === 'shroom' ? .6 : 7 }); }
function puff(m, q, p, n, size) { if (m.mute) return; const c = KIND[q.k].dust || [.28, .25, .22]; for (let i = 0; i < n; i++) m.dust.add(p.x + rnd(.2), p.y + rnd(.2), p.z + rnd(.2), rnd(1.2), R() * .6, rnd(1.2), { life: .8 + R() * 1.1, size: .1, size1: .3 + size, c, a: .15, drag: 2.4 }); }

// ---------- coming down ----------
const hideI = (I, i) => { I.setMatrixAt(i, M4.makeScale(0, 0, 0)); I.instanceMatrix.needsUpdate = true; };
// Take it out of the big meshes, and make a thing of its own of it (g), or leave nothing (no g)
function take(m, q, g) {
  const o = g && g.position; for (const P of q.parts) {
    if (P.o) { if (g) { if (P.o !== g) { P.o.parent?.remove(P.o); if (m.cart === P.o) m.cart = { position: q.p }; P.o.position.sub(o); g.add(P.o); P.o.visible = true; m.cull = m.cull.filter(e => e[0] !== P.o); } } else { P.o.visible = false; P.o.parent?.remove(P.o); } continue; }
    if (P.I) { if (g) { P.I.getMatrixAt(P.i, M4); const I = new THREE.InstancedMesh(P.I.geometry, P.I.material, 1); I.setMatrixAt(0, T4.makeTranslation(-o.x, -o.y, -o.z).multiply(M4)); if (P.I.instanceColor) { P.I.getColorAt(P.i, CO); I.setColorAt(0, CO); } I.frustumCulled = false; I.receiveShadow = true; I.renderOrder = P.I.renderOrder; g.add(I); } hideI(P.I, P.i); continue; }
    const me = P.b.me?.[P.k]; if (!me) continue; const G = me.geometry, A = G.attributes, X = G.index.array, V = A.position.array, n = P.e - P.s;
    if (g) { const I = []; for (let i = 0; i < X.length; i += 3) if (X[i] >= P.s && X[i] < P.e && X[i + 1] >= P.s && X[i + 1] < P.e && X[i + 2] >= P.s && X[i + 2] < P.e) I.push(X[i] - P.s, X[i + 1] - P.s, X[i + 2] - P.s); const N = new THREE.BufferGeometry(); for (const k in A) { const w = A[k].itemSize; N.setAttribute(k, new THREE.BufferAttribute(A[k].array.slice(P.s * w, P.e * w), w)); } const W = N.attributes.position.array; for (let i = 0; i < W.length; i += 3) { W[i] -= o.x; W[i + 1] -= o.y; W[i + 2] -= o.z; } N.setIndex(I); const c = new THREE.Mesh(N, me.material); c.castShadow = me.castShadow; c.receiveShadow = true; c.renderOrder = me.renderOrder; c.userData.own = 1; g.add(c); }
    if (P.w) stump(q, P, V); else { const x = V[P.s * 3], y = V[P.s * 3 + 1], z = V[P.s * 3 + 2]; for (let i = P.s; i < P.e; i++) { V[i * 3] = x; V[i * 3 + 1] = y; V[i * 3 + 2] = z; } } A.position.addUpdateRange(P.s * 3, n * 3); A.position.needsUpdate = true;
  }
}
// A piece cut out of something long: the two ends that stay close up to a blunt point
function stump(q, P, V) {
  const w = P.w, N = (P.e - P.s) / w, at = r => { const c = V3(); for (let j = 0; j < w - 1; j++) { const i = (P.s + r * w + j) * 3; c.x += V[i]; c.y += V[i + 1]; c.z += V[i + 2]; } return c.multiplyScalar(1 / (w - 1)); }, set = (r, c) => { for (let j = 0; j < w; j++) { const i = (P.s + r * w + j) * 3; V[i] = c.x; V[i + 1] = c.y; V[i + 2] = c.z; } };
  const a = at(0), b = at(N - 1), d = b.clone().sub(a).normalize(), i0 = P.s * 3, i1 = (P.e - 1) * 3, ra = Math.hypot(V[i0] - a.x, V[i0 + 1] - a.y, V[i0 + 2] - a.z), rb = Math.hypot(V[i1] - b.x, V[i1 + 1] - b.y, V[i1 + 2] - b.z), A = a.clone().addScaledVector(d, ra * .7), B = b.clone().addScaledVector(d, -rb * .7), none = !q.prev || q.prev.gone, last = !q.next || q.next.gone, h = Math.floor(N / 2);
  for (let r = 1; r < N - 1; r++) set(r, r < h ? (none ? a : A) : (last ? b : B)); if (none) set(0, a); if (last) set(N - 1, b);
}
function lightsOff(m, q) { // q.sup: things that rest on this one
  if (q.sup) { q.gone = 1; for (const o of q.sup) if (!o.gone && !o.drop && o.by.every(x => x.gone) && !o.hold.some(h => m.d(h.x, h.y, h.z) > -.02)) down(m, o, 1); }
  if (q.post) { const i = (m.posts || []).indexOf(q.post); if (i >= 0) m.posts.splice(i, 1); q.post = null; } if (q.glow) { const i = (m.glowP || []).indexOf(q.glow); if (i >= 0) m.glowP.splice(i, 1); q.glow = null; }
  const out = p => { const i = m.lampP.indexOf(p); if (i >= 0) m.lampP.splice(i, 1); const F = m.flameM; if (F && p.fi !== undefined) { hideI(F.f, p.fi); hideI(F.g, p.fi); F.p.geometry.attributes.position.setXYZ(p.fi, 0, -999, 0); F.p.geometry.attributes.position.needsUpdate = true; } name(m, 'snuff', .6); };
  if (q.lamp) { out(q.lamp); q.lamp = null; } if (q.wick) { const w = q.wick; q.wick = null; w.hide?.(); const i = m.lampP.indexOf(w.p); if (i >= 0) m.lampP.splice(i, 1); if (m.wicks) m.wicks = m.wicks.filter(o => o !== w); }
}
// It breaks, or it falls. dug: the rock under it (or over it) has gone. d: the way the blow went
export function down(m, q, dug, d) {
  if (q.gone || q.drop) return; const base = q.p, tall = q.top - q.low; if (q.tiny || (!q.up && !dug && tall < .7)) return burst(m, q, null);
  const fl = m.floorY(q.mid.x, q.up ? q.low + .05 : base.y + .15, q.mid.z), gap = q.up ? Math.max(0, q.low - fl) : base.y - fl;
  if (dug && !q.up && (q.rest || (!q.lay && q.k !== 'timber')) && gap > .03 && gap < 1.7) { const g = body(m, q); q.drop = 1; (m.falling ||= []).push({ q, g, how: 'drop', v: 0, y: 0, to: gap }); return; } // it goes down with the floor, and there it stands again
  if (dug && !q.up && gap <= .03 && (q.rest || (!q.lay && q.k !== 'timber'))) { q.hold = [grip(m, base, V3(0, -1, 0), 1)].filter(Boolean); return; }
  lightsOff(m, q); const g = body(m, q); q.gone = 1; const a = R() * TAU, dir = q.way ? q.way.clone().multiplyScalar((d ? d.dot(q.way) : R() - .5) < 0 ? -1 : 1) : d ? V3(d.x, 0, d.z).normalize() : V3(Math.cos(a), 0, Math.sin(a)), ax = V3(dir.z, 0, -dir.x); (m.falling ||= []).push(q.up || q.k === 'root' || q.k === 'glass' || q.lay ? { q, g, how: 'fall', v: 0, y: 0, to: Math.max(.05, Math.min(gap || q.low - m.floorY(q.mid.x, q.mid.y, q.mid.z), 9)), ax, w: rnd(1.6) } : { q, g, how: 'tilt', a: 0, w: .5, ax, h: tall });
  if (q.k === 'timber') name(m, 'creak');
}
function body(m, q) { let g = q.g; if (g) return g; g = q.g = new THREE.Group(); g.position.copy(q.up || q.lay || q.k === 'root' || q.k === 'glass' ? q.mid : q.p); m.scene.add(g); take(m, q, g); q.parts = [{ o: g }]; m.cull.push([g, g.position, 3, { body: q }]); return g; }
function burst(m, q, L) { // L: the line that it lies along when it breaks
  if (!q.gone) { lightsOff(m, q); q.gone = 1; } if (!m.mute) q.loot?.(m, q); const K = KIND[q.k], caps = L || q.caps, big = clamp(q.len, .15, 1.6), n = q.tiny ? 2 : Math.round(clamp(4 + q.len * 9, 5, 20)), v = V3();
  for (let i = 0; i < n; i++) { const [a, b, r] = caps[i % caps.length]; v.copy(a).lerp(b, R()); bits(m, q, v, 1, .55 + big * .5, r); if (i % 2 === 0 && !q.tiny) puff(m, q, v, 2, .3 + big * .3); } name(m, K.end, q.tiny ? .3 : 1); if (q.k === 'iron' || q.k === 'timber') name(m, 'rubble', .6); if (q.g) { m.scene.remove(q.g); q.g.traverse(o => { if (o.userData.own) o.geometry.dispose(); if (o.isInstancedMesh) o.dispose(); }); q.g = null; } else take(m, q, null); q.parts = [];
}
const _q = V3();
export function tick(m, dt) {
  const F = m.falling; if (m.shk?.length) m.shk = m.shk.filter(s => { s.t += dt; const e = s.t < .25 && !s.q.gone && !s.q.drop, k = e ? Math.sin(s.t * 60) * (1 - s.t / .25) * .02 : 0; s.o.position.x = s.x + k; return e; }); if (!F?.length) return; let n = 0;
  for (const f of F) { const q = f.q, g = f.g;
    if (f.how === 'tilt') { // it leans over, slowly at first, and then all at once
      f.w += dt * (1.2 + 7 * Math.sin(f.a)); f.a += f.w * dt; g.quaternion.setFromAxisAngle(f.ax, f.a); _q.set(0, f.h * .94, 0).applyQuaternion(g.quaternion).add(g.position); if (f.a > 1.5 || (f.a > .25 && m.d(_q.x, _q.y, _q.z) > .02)) { f.end = 1; const L = q.caps.map(([a, b, r]) => [a, b].map(v => v.clone().sub(g.position).applyQuaternion(g.quaternion).add(g.position)).concat(r)); burst(m, q, L); if (!m.mute) m.kick = Math.max(m.kick || 0, clamp(q.len * .4, 0, .5) * (m.w.pos.distanceTo(g.position) < 6 ? 1 : 0)); } continue; }
    f.v += 9.8 * dt; const s = Math.min(f.v * dt, f.to - f.y); f.y += s; g.position.y -= s; if (f.w) g.rotateOnWorldAxis(f.ax, f.w * dt); if (f.y < f.to - .001) continue; f.end = 1;
    if (f.how === 'fall') { const L = q.caps.map(([a, b, r]) => [a, b].map(v => v.clone().add(V3(0, -f.y, 0))).concat(r)); burst(m, q, L); continue; }
    n++; q.drop = 0; for (const [a, b] of q.caps) { a.y -= f.y; if (b !== a) b.y -= f.y; } if (!q.caps.some(c => c[0] === q.p || c[1] === q.p)) q.p.y -= f.y; if (q.post && q.post.p !== q.p) q.post.p.y -= f.y; if (q.glow) q.glow.y -= f.y; q.hold = [grip(m, q.p, V3(0, -1, 0), 1)].filter(Boolean); measure(q); puff(m, q, q.p, 6, .3); name(m, q.k === 'iron' ? 'clank' : 'rubble', .5); }
  m.falling = F.filter(f => !f.end); m.cull = m.cull.filter(c => !(c[3]?.body && !c[3].body.g)); void n;
}
function shakeIt(m, q) { const o = q.g; if (!o) return; (m.shk ||= []).push({ q, o, t: 0, x: o.position.x }); }

// ---------- somebody has dug, round p ----------
export function check(m, p, rad) {
  let n = loosen(m, p, rad + .8); for (const q of m.stuff || []) { if (q.gone || q.drop || !q.hold.length || q.mid.distanceToSquared(p) > (q.len + rad * 1.3 + .7) ** 2) continue; let c = 0; for (const h of q.hold) if (m.d(h.x, h.y, h.z) > -.02) c++; if (c >= Math.max(1, Math.ceil(q.hold.length * (q.need ?? .5)))) continue; if (q.by?.some(o => !o.gone)) continue; down(m, q, 1); n++; }
  for (const q of m.rkL || []) if (q.st && q.p.distanceToSquared(p) < (rad + .5) ** 2) { q.st = 0; q.v.set(0, 0, 0); } return n; // bits that lay there fall as well
}
// Gone already when you come back to a level that a keystone holds, and whatever has nothing to stand on after that (still.js). Without a sound: m.mute
export function vanish(m, q) { if (q.gone) return; lightsOff(m, q); q.gone = 1; q.drop = 0; if (q.g) { m.scene.remove(q.g); q.g = null; } else take(m, q, null); q.parts = []; m.falling = m.falling?.filter(f => f.q !== q); }
export const settle = m => check(m, m.start, 1e3);
let told = 0; export function refuse(m, p, n) { m.clank(p, n); if (m.t < told && told - m.t < 9) return; told = m.t + 8; toast('That part holds everything up here, so you leave it alone. Dig a little further along.', '', 3600); }
void lerp; void PI;
