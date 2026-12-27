// Weak spots in the rock. A blow of the pick can open a fine crack close by. Hit that one and the next opens, and at the third a whole slab comes down.
// Whoever just keeps digging never needs any of it: it is only slower.
import { THREE, V3, TAU, clamp, lerp, smooth, input } from './core.js'; import { sfx } from './audio.js'; import * as Hold from './hold.js';
const NEED = 3, LIFE = 7, WIDE = .8, DEEP = .5;
const MAT = {}; const look = () => MAT.m ||= new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4, side: THREE.DoubleSide });
// The face of the rock at p, looked for along n. null: there is none within reach
function face(m, p, n, r = .3) { const q = V3(); let a = null; for (let t = r; t >= -r; t -= .03) { q.copy(p).addScaledVector(n, t); if (m.d(q.x, q.y, q.z) > 0) { a = t; break; } } if (a === null || a === r) return null; let lo = a, hi = a + .03; for (let i = 0; i < 4; i++) { const k = (lo + hi) / 2; q.copy(p).addScaledVector(n, k); if (m.d(q.x, q.y, q.z) > 0) lo = k; else hi = k; } return p.clone().addScaledVector(n, hi); }
const normal = (m, p) => { const n = V3(); m.grad(p.x, p.y, p.z, n); return n.lengthSq() < 1e-8 ? null : n.normalize().negate(); };
const across = n => { const a = Math.abs(n.y) > .9 ? V3(1, 0, 0) : V3(0, 1, 0), u = V3().crossVectors(a, n).normalize(); return [u, V3().crossVectors(n, u)]; };
// The crack itself: a few branches that run over the rock. A pale edge where it is freshly broken, and a dark line in the middle
function crack(m, p, n, big) {
  const [u, v] = across(n), P = [], C = [], I = [], N = 5 + Math.round(big * 2), a0 = Math.random() * TAU;
  const strip = (L, w, c, up) => { const b = P.length / 3; L.forEach((q, i) => { const a = L[Math.max(0, i - 1)], z = L[Math.min(L.length - 1, i + 1)], s = V3().crossVectors(V3().subVectors(z.p, a.p), q.n).normalize(), k = w * (1 - .85 * i / (L.length - 1)); for (const e of [-1, 1]) { P.push(q.p.x + s.x * k * e + q.n.x * up, q.p.y + s.y * k * e + q.n.y * up, q.p.z + s.z * k * e + q.n.z * up); C.push(...c, 1 - .5 * i / (L.length - 1)); } if (i) { const o = b + i * 2; I.push(o - 2, o - 1, o, o - 1, o + 1, o); } }); };
  const run = (from, an, len, w) => { const L = [from], q = from.p.clone(); let a = an; const S = Math.max(3, Math.round(len / .035)); for (let i = 0; i < S; i++) { a += (Math.random() - .5) * 1.1; q.addScaledVector(u, Math.cos(a) * .035).addScaledVector(v, Math.sin(a) * .035); const f = face(m, q, n, .12); if (!f) break; q.copy(f); L.push({ p: f, n: normal(m, f) || n }); } if (L.length > 2) { strip(L, w, [.93, .88, .78], .007); strip(L, w * .42, [.02, .015, .01], .009); } return L; };
  const o = { p: p.clone(), n }; for (let i = 0; i < N; i++) { const a = a0 + i / N * TAU + (Math.random() - .5) * .6, L = run(o, a, lerp(.12, .26, Math.random()) * (1 + .5 * big), .0095); if (L.length > 4 && Math.random() < .6) run(L[Math.floor(L.length / 2)], a + (Math.random() < .5 ? -.8 : .8), .1, .006); }
  if (!I.length) return null; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 4)); g.setIndex(I); const me = new THREE.Mesh(g, look()); me.renderOrder = 2; return me;
}
const shut = m => { const c = m.cl; if (c?.spot) { m.scene.remove(c.spot.me); c.spot.me.geometry.dispose(); c.spot = null; } };
// A place for the next one: close to the last blow, in reach, in view, and rather where there is ore
function place(m, p, n) {
  const e = m.camera.position, f = V3(0, 0, -1).applyQuaternion(m.camera.quaternion), [u, v] = across(n); let best = null, top = -1;
  for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, r = lerp(.3, .62, Math.random()), q = p.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r), s = face(m, q, n, .6); if (!s || s.distanceTo(p) < .24) continue; const w = normal(m, s), d = V3().subVectors(s, e), l = d.length(); if (!w || l > 2.35 || l < .5) continue; d.divideScalar(l); if (d.dot(f) < .74 || w.dot(d) > -.25 || w.y > .8) continue; if (Hold.isFirm(m, s.x, s.y, s.z)) continue; let t = .1; for (; t < l - .12; t += .06) if (m.d(e.x + d.x * t, e.y + d.y * t, e.z + d.z * t) > 0) break; if (t < l - .12) continue; const ok = m.ore(s.x - w.x * .15, s.y - w.y * .15, s.z - w.z * .15) + Math.random() * .4; if (ok > top) { top = ok; best = { p: s, n: w }; } }
  return best;
}
function open(m, p, n) { shut(m); const c = m.cl, s = place(m, p, n); if (!s) return false; const me = crack(m, s.p, s.n, c.n / NEED); if (!me) return false; m.scene.add(me); c.spot = { ...s, me, t: 0 }; sfx('split', .7 + .2 * c.n); for (let i = 0; i < 5; i++) m.dust.add(s.p.x, s.p.y, s.p.z, s.n.x * .5 + (Math.random() - .5) * .4, s.n.y * .5, s.n.z * .5 + (Math.random() - .5) * .4, { life: .6, size: .03, size1: .16, c: [.6, .55, .48], a: .2, drag: 2.5 }); return true; }
// How close a blow at p came to the crack, 0 to 1. 1: on it
const wide = m => .17 * (input.touch ? 1.35 : 1) * (1 + .25 * m.K('weak'));
export const close = (m, p) => { const s = m.cl?.spot; return s ? clamp(1 - (s.p.distanceTo(p) - wide(m)) / .5) : 0; };
// A blow of the pick at h.p. true: the slab came down, and there is nothing left to dig there
export function blow(m, h) {
  const c = m.cl ||= { n: 0, cool: 0 }, s = c.spot; if (!s) return false; const k = close(m, h.p); if (k < 1) { sfx('hollow', k); return false; }
  c.n++; s.n9 = 1; sfx('split', 1 + .25 * c.n); m.did9 = (m.did9 || 0) + 1; for (let i = 0; i < 9; i++) m.sparks.add(s.p.x, s.p.y, s.p.z, s.n.x * 3 + (Math.random() - .5) * 4, s.n.y * 2 + Math.random() * 2.5, s.n.z * 3 + (Math.random() - .5) * 4, { life: .4, size: .016, c: [8, 6, 3], grav: 9 });
  if (c.n < NEED) { c.go = 1; return false; } slab(m, s); return true;
}
// After an ordinary blow: the next crack opens, or perhaps the first
export function after(m, p, n) { const c = m.cl ||= { n: 0, cool: 0 }; if (c.go) { c.go = 0; if (!open(m, p, n)) c.n = 0; return; } if (c.spot) { const f = face(m, c.spot.p, c.spot.n, .08); if (!f) { shut(m); c.n = 0; } return; } if (m.t < c.cool || Math.random() > .35 * (1 + .3 * m.K('weak'))) return; c.n = 0; open(m, p, n); }
function slab(m, s) {
  const c = m.cl, p = s.p.clone().addScaledVector(s.n, -DEEP * .35), n = s.n; shut(m); c.n = 0; c.cool = m.t + 2; const { got } = m.carve(p, WIDE, s.p, { n, k: WIDE / DEEP }); sfx('rubble'); sfx('slab'); m.kick = 1; (m.slabs = (m.slabs || 0) + 1); const [u, v] = across(n);
  for (let i = 0; i < 16; i++) { const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * WIDE * .8, q = s.p.clone().addScaledVector(u, Math.cos(a) * r).addScaledVector(v, Math.sin(a) * r).addScaledVector(n, .06); m.rock(q, n); const k = m.rkL[m.rkL.length - 1]; k.s = 1 + Math.random() * 2.2; k.v.multiplyScalar(.45); k.w *= .4; }
  for (let i = 0; i < 26; i++) { const a = Math.random() * TAU, r = Math.random() * WIDE; m.dust.add(s.p.x + u.x * Math.cos(a) * r + v.x * Math.sin(a) * r, s.p.y + u.y * Math.cos(a) * r + v.y * Math.sin(a) * r, s.p.z + u.z * Math.cos(a) * r + v.z * Math.sin(a) * r, n.x * .8 + (Math.random() - .5), .1 + Math.random() * .5, n.z * .8 + (Math.random() - .5), { life: 1.2 + Math.random() * 1.4, size: .16, size1: .9, c: [.3, .27, .24], a: .17, drag: 2 }); }
  m.spill(got, s.p, n, 1.1); m.finds.knock(s.p, 1); m.checkGems(); m.sweepAt(s.p, .7); m.o.onSlab?.(m.slabs);
}
export function tick(m, dt) { const c = m.cl, s = c?.spot; if (!s) return; s.t += dt; if (s.t > LIFE * (input.touch ? 1.3 : 1) || s.p.distanceTo(m.camera.position) > 4.5) { shut(m); c.n = 0; c.cool = m.t + 1; return; } const on = smooth(0, .25, s.t); s.me.visible = !m.off || on < 1; if (Math.random() < dt * 5) { const a = Math.random() * TAU, r = Math.random() * .12, [u, v] = across(s.n); m.sparks.add(s.p.x + u.x * Math.cos(a) * r + v.x * Math.sin(a) * r + s.n.x * .02, s.p.y + u.y * Math.cos(a) * r + v.y * Math.sin(a) * r + s.n.y * .02, s.p.z + u.z * Math.cos(a) * r + v.z * Math.sin(a) * r + s.n.z * .02, 0, 0, 0, { life: .45, size: .035, c: [2.6, 2.3, 1.8], fadeIn: .4 }); } }
export const gone = shut;
