// What the second nine enchantments of the fourth circle do in a fight: the weapon that comes back, the ring of fire, the ice, the plant that heals you, and being overlooked. Their words are in xdata2.js. How strong each of them is: xp() in xench.js.
import { THREE, V3, TAU, clamp, smooth, input, renderer } from './core.js';
import { xp } from './xench.js';
import { itemGroup } from './designs.js';
import { el, toast } from './ui.js';
import { sfx } from './audio.js';

export const hooks = { flare: null }; // cast.js: the ring of fire that runs outwards
const T = c => c.t || 0, boss = b => b.k === 'king' || b.boss || b.big, planted = b => b.k === 'root' || b.fixed, CALM = ['hide', 'roam', 'tame'], OFF = ['dead', 'under', 'flee'];
const foes = c => c.beasts.L.filter(b => !b.gone && b.hp > 0 && !OFF.includes(b.st) && !CALM.includes(b.st)), trip = F => F.o.once || F;
export const GAP = 5, FAR = 9, ICE = 5, FIRE = 3;
const hand = c => { const C = c.camera, d = V3(0, 0, -1).applyQuaternion(C.quaternion), r = V3(1, 0, 0).applyQuaternion(C.quaternion); return C.position.clone().addScaledVector(d, .55).addScaledVector(r, .26).add(V3(0, -.24, 0)); };
const floorAt = (c, x, y, z) => { const v = c.floorY ? c.floorY(x, y, z) : c.floor?.(x, z); return Number.isFinite(v) && Math.abs(v - y) < 1.6 ? v : null; };
const ready = (c, o) => { try { renderer.compile(o, c.camera, c.scene); } catch (e) { /* then it happens when it is first seen */ } };

let A = null, veil = null; // A: what belongs to the place where you are fighting
function rig(c) {
  const F = c.beasts.F; if (A?.F === F) return A; if (A) dim(0); A = { c, F, n: 0, ice: [], slip: 0, ready: 0 }; if (xp('xback') && F.W && !F.W0.bow && c.vWpn) weapon(c); if (xp('xslip')) for (let i = 0; i < 3; i++) sheet(c); if (xp('xherb') && !trip(F).herbX) plant(c);
  F.onHit = b => { const p = xp('xtenth'); if (!p || A?.F !== F || A.busy) return; if (++A.n < 10) return; A.n = 0; hooks.flare?.(c, F.power(false) * p, FIRE); void b; };
  return A;
}

// ---------- there and back ----------
// The weapon itself, a second time: the one in your hand is drawn in front of everything, and this one has to go behind pillars
function weapon(c) { const m = itemGroup(A.F.o.arms.w, {}), G = new THREE.Group(), S = new THREE.Group(), B = new THREE.Box3().setFromObject(m), k = 1 / 8; m.position.copy(B.getCenter(V3())).multiplyScalar(-1); S.add(m); S.scale.setScalar(k); G.add(S); m.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = false; }); c.scene.add(G); ready(c, G); G.visible = false; return A.wpn = G; }
// You strike, and nothing is within reach. d: where you look. True when the weapon is on its way
export function toss(c, d) {
  const B = c.beasts, F = B?.F, p = F ? xp('xback') : 0; if (!p || !F.W || F.W0.bow || !c.vWpn || F.out || F.block) return false; const a = rig(c); if (a.fl) return true; if (T(c) < a.ready) return false;
  const o = c.camera.position, R = F.W.reach || 2.45; let best = null, bs = input.touch ? .90 : .94; for (const b of foes(c)) { const v = B.mid(b).sub(o), l = v.length(); if (l < R * .8 || l > FAR) continue; const k = v.dot(d) / l; if (k > bs && B.see(b, o, FAR + 1)) { bs = k; best = b; } } if (!best) return false;
  const G = a.wpn || weapon(c); G.position.copy(hand(c)); G.visible = true; a.fl = { b: best, t: 0, out: 1, p, goal: B.mid(best), dir: d.clone() }; sfx('swish'); return true;
}
function fly(c, a, dt) {
  const q = a.fl, G = a.wpn, B = c.beasts, F = B.F; q.t += dt; const live = !q.b.gone && q.b.hp > 0; if (q.out && live) q.goal = B.mid(q.b); const goal = q.out ? q.goal : hand(c), v = goal.clone().sub(G.position), l = v.length(), s = (q.out ? 17 : 20) * dt; if (l > .01) q.dir.copy(v).multiplyScalar(1 / l);
  if (l <= s + (q.out ? .2 : .3)) { G.position.copy(goal); if (q.out) { q.out = 0; if (live) { F.tossK = .8 * q.p; try { B.strike({ b: q.b, t: 0 }, false); } finally { F.tossK = 0; } } } else { a.fl = null; a.ready = T(c) + GAP; G.visible = false; c.vWpn.visible = true; c.did = true; if (c.sw !== undefined) c.sw = 9; if (F.fs !== undefined) F.fs = 9; sfx('ring2', .5); return; } } else G.position.addScaledVector(v, s / l); if (q.out && q.t > 1.5) q.out = 0;
  const y = V3(0, 1, 0), x = V3().crossVectors(q.dir, y).normalize(); if (!(x.lengthSq() > .5)) x.set(1, 0, 0); G.quaternion.setFromAxisAngle(x, -q.t * 21).multiply(new THREE.Quaternion().setFromUnitVectors(V3(0, 0, 1), x)); if (c.sparks && Math.random() < dt * 50) c.sparks.add(G.position.x, G.position.y, G.position.z, (Math.random() - .5) * .4, (Math.random() - .5) * .4, (Math.random() - .5) * .4, { life: .35, size: .011, c: [2, 5, 6] });
  c.vWpn.visible = false; c.did = true; if (c.sw !== undefined) c.sw = .02; if (F.fs !== undefined) { F.fs = .02; F.did = 1; } // your hand is empty until it is back
}

// ---------- black ice ----------
let IT = null; const RINGS = 7, SEG = 34, IR = 1.25;
function iceTex() {
  if (IT) return IT; const n = 256, k = document.createElement('canvas'); k.width = k.height = n; const x = k.getContext('2d'), g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(206,232,244,.55)'); g.addColorStop(.72, 'rgba(188,222,240,.50)'); g.addColorStop(.92, 'rgba(226,244,252,.62)'); g.addColorStop(1, 'rgba(226,244,252,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); let z = 7; const r = () => (z = (z * 16807) % 2147483647) / 2147483647; x.lineCap = 'round';
  for (let i = 0; i < 17; i++) { let a = i / 17 * TAU + r() * .3, px = n / 2 + (r() - .5) * 20, py = n / 2 + (r() - .5) * 20; for (let s = 0; s < 9; s++) { const l = 9 + r() * 7, qx = px + Math.cos(a) * l, qy = py + Math.sin(a) * l; x.strokeStyle = `rgba(255,255,255,${.62 - s * .05})`; x.lineWidth = 1.7 - s * .13; x.beginPath(); x.moveTo(px, py); x.lineTo(qx, qy); x.stroke(); for (const u of [-1, 1]) { const b = a + u * (.8 + r() * .4), m = 5 + r() * 8; x.lineWidth = .8; x.beginPath(); x.moveTo(qx, qy); x.lineTo(qx + Math.cos(b) * m, qy + Math.sin(b) * m); x.stroke(); } px = qx; py = qy; a += (r() - .5) * .5; } }
  IT = new THREE.CanvasTexture(k); IT.colorSpace = THREE.SRGBColorSpace; IT.anisotropy = 4; return IT;
}
function sheet(c) {
  const g = new THREE.BufferGeometry(), U = [], I = [], N = 1 + RINGS * SEG; U.push(.5, .5); for (let r = 1; r <= RINGS; r++) for (let i = 0; i < SEG; i++) { const a = i / SEG * TAU, q = r / RINGS / 2; U.push(.5 + Math.cos(a) * q, .5 + Math.sin(a) * q); const at = (e, j) => e ? 1 + (e - 1) * SEG + j % SEG : 0; if (r === 1) I.push(0, at(1, i + 1), at(1, i)); else I.push(at(r - 1, i), at(r - 1, i + 1), at(r, i), at(r - 1, i + 1), at(r, i + 1), at(r, i)); }
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const M = new THREE.MeshStandardMaterial({ map: iceTex(), color: 0x64808f, transparent: true, opacity: 0, roughness: .16, metalness: 0, envMapIntensity: .8, depthWrite: false }); M.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace('#include <fog_vertex>', `#include <fog_vertex>
  { vec4 e = projectionMatrix * vec4(mvPosition.xyz * (1. - .16 / max(.4, length(mvPosition.xyz))), 1.); gl_Position.z = e.z / e.w * gl_Position.w; }`); }; M.customProgramCacheKey = () => 'xice'; /* it lies on rough ground: for the depth it is a hand's breadth nearer than it is */ const m = new THREE.Mesh(g, M); m.frustumCulled = false; m.receiveShadow = true; m.renderOrder = 3; c.scene.add(m); ready(c, m); m.visible = false; const q = { m, left: 0, p: V3() }; A.ice.push(q); return q;
}
function freeze(c, a) {
  const q = a.ice.find(i => i.left <= 0) || (a.ice.length < 3 ? sheet(c) : a.ice.reduce((x, y) => x.left < y.left ? x : y)), w = c.w.pos, P = q.m.geometry.attributes.position, N = q.m.geometry.attributes.normal; q.p.copy(w); q.left = ICE; q.t = 0; const y0 = floorAt(c, w.x, w.y + .4, w.z) ?? w.y; P.setXYZ(0, w.x, y0 + .025, w.z); let k = 1; const last = Array(SEG).fill(y0);
  for (let r = 1; r <= RINGS; r++) for (let i = 0; i < SEG; i++, k++) { const an = i / SEG * TAU, R = IR * r / RINGS * (r === RINGS ? .92 + .12 * Math.sin(i * 2.3) : 1), x = w.x + Math.cos(an) * R, z = w.z + Math.sin(an) * R; let y = floorAt(c, x, last[i] + .5, z); if (y === null || Math.abs(y - last[i]) > .35 || (typeof c.d === 'function' && c.d(x, y + .25, z) > 0)) y = last[i]; last[i] = y; P.setXYZ(k, x, y + .03, z); }
  P.needsUpdate = true; q.m.geometry.computeVertexNormals(); N.needsUpdate = true; q.m.visible = true; sfx('glint', .5); sfx('shatter', .16); for (let i = 0; i < 16; i++) { const an = Math.random() * TAU, R = Math.random() * IR; c.sparks?.add(w.x + Math.cos(an) * R, y0 + .05, w.z + Math.sin(an) * R, 0, .5 + Math.random() * .5, 0, { life: .5, size: .011, c: [2.4, 3.6, 4.4], grav: 2 }); }
}
function chill(c, a, dt) {
  const p = xp('xslip'), t = T(c); for (const q of a.ice) {
    if (q.left <= 0) continue; q.left -= dt; q.t += dt; if (q.left <= 0) { q.m.visible = false; continue; } q.m.material.opacity = .82 * smooth(0, .22, q.t) * smooth(0, 1.1, q.left);
    for (const b of foes(c)) { const l = Math.hypot(b.p.x - q.p.x, b.p.z - q.p.z); if (l > IR + (b.r || .4) * .4 || Math.abs(b.p.y - q.p.y) > 1.1 || b.fly > .5 || planted(b)) continue; b.cold = Math.max(b.cold || 0, t + .4); b.ck = Math.max(b.cold > t + .4 ? b.ck || 0 : 0, clamp(.5 * p, 0, .6) * (boss(b) ? .5 : 1)); if (!boss(b) && t > a.slip && ['charge', 'come', 'dive'].includes(b.st)) { a.slip = t + 8; c.beasts.daze(b, 1); sfx('thud'); if (!a.told) { a.told = 1; toast('It slips on the ice and falls over.', 'good', 2800); } } }
  }
}

// ---------- waybread ----------
function plant(c) {
  const P = [], K = [], I = [], put = (L, col, two) => { const n = P.length / 3; for (const v of L) { P.push(...v); K.push(...col); } for (let i = 1; i < L.length - 1; i++) { I.push(n, n + i, n + i + 1); if (two) I.push(n, n + i + 1, n + i); } };
  const leaf = (a, l, w, up, col) => { const R = [], N = 7; for (let i = 0; i <= N; i++) { const u = i / N, r = l * u, y = up * Math.sin(u * 2.4) * l, h = w * Math.sin(Math.PI * Math.min(1, u * .94 + .06)) ** .8; R.push([r, y, h, y + h * .35]); } for (let i = 0; i < N; i++) { const [r0, y0, h0, e0] = R[i], [r1, y1, h1, e1] = R[i + 1], f = (r, y, s) => [Math.cos(a) * r - Math.sin(a) * s, y, Math.sin(a) * r + Math.cos(a) * s], sh = q => col.map(x => x * q); put([f(r0, y0, 0), f(r1, y1, 0), f(r1, e1, h1), f(r0, e0, h0)], sh(1), 1); put([f(r0, y0, 0), f(r0, e0, -h0), f(r1, e1, -h1), f(r1, y1, 0)], sh(.86), 1); } };
  for (let i = 0; i < 3; i++) leaf(i * TAU / 3 + .4, .30, .105, .42, [.07, .26, .055]); for (let i = 0; i < 3; i++) leaf(i * TAU / 3 + 1.45, .19, .07, .62, [.10, .34, .08]);
  const st = .34; for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, b = (i + 1) / 5 * TAU, r = .009; put([[Math.cos(a) * r, 0, Math.sin(a) * r], [Math.cos(a) * r, st, Math.sin(a) * r], [Math.cos(b) * r, st, Math.sin(b) * r], [Math.cos(b) * r, 0, Math.sin(b) * r]], [.16, .40, .12], 1); }
  for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, f = (r, s, y) => [Math.cos(a) * r - Math.sin(a) * s, st + y, Math.sin(a) * r + Math.cos(a) * s]; put([f(.008, 0, 0), f(.045, .030, .016), f(.082, .026, .024), f(.098, 0, .022), f(.082, -.026, .024), f(.045, -.030, .016)], [.95, .95, .90], 1); } put(Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * TAU) * .026, st + .014, Math.sin(i / 8 * TAU) * .026]), [.95, .66, .12], 1);
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, side: THREE.DoubleSide, emissive: 0x2c4a1c, emissiveIntensity: .32 })); m.frustumCulled = false; c.scene.add(m); ready(c, m); m.visible = false; return A.herb = { m, left: 0 };
}
function grow(c, a) {
  const F = a.F, U = trip(F), w = c.w.pos; let h = a.herb;
  if (!U.herbX && !F.out && F.hp > 0 && F.hp < F.max * .5 && c.w.ground !== false && xp('xherb')) {
    const y = c.w.yaw; for (const e of [.5, -.5, 1.1, -1.1, 0, 1.8, -1.8, 2.6]) { const x = w.x - Math.sin(y + e) * 1.5, z = w.z - Math.cos(y + e) * 1.5, f = floorAt(c, x, w.y + .5, z); if (f === null || Math.abs(f - w.y) > .6 || (typeof c.d === 'function' && c.d(x, f + .3, z) > -.18)) continue; h ||= plant(c); U.herbX = 1; h.left = 45; h.t = 0; h.m.position.set(x, f, z); h.m.rotation.y = Math.random() * TAU; h.m.visible = true; h.m.scale.setScalar(.01); sfx('leaf'); toast('Something green is growing next to you. Walk over to it.', 'good', 4200); break; }
  }
  if (!h || h.left <= 0) return; return (dt) => {
    h.t += dt; h.left -= dt; h.m.scale.setScalar(Math.max(.01, 1.25 * smooth(0, .9, h.t) * smooth(0, .8, h.left))); h.m.rotation.z = Math.sin(h.t * 1.7) * .04; const p = h.m.position; if (Math.random() < dt * 9) { const an = Math.random() * TAU; c.sparks?.add(p.x + Math.cos(an) * .18, p.y + .1, p.z + Math.sin(an) * .18, 0, .5, 0, { life: 1, size: .010, c: [1.8, 3.4, 1] }); }
    if (h.left > .8 && h.t > .6 && !F.mend && Math.hypot(p.x - w.x, p.z - w.z) < 1.0 && Math.abs(p.y - w.y) < 1.4) { h.left = .4; F.mend = { t: 0, v: F.max * .4 * xp('xherb') }; sfx('leaf'); sfx('good'); toast('It smells of a meadow, and you feel a lot better.', 'good', 3000); for (let i = 0; i < 24; i++) { const an = Math.random() * TAU; c.sparks?.add(p.x + Math.cos(an) * .2, p.y + .3, p.z + Math.sin(an) * .2, Math.cos(an) * .6, .9 + Math.random(), Math.sin(an) * .6, { life: .9, size: .013, c: [1.8, 4, 1.2] }); } } if (h.left <= 0) h.m.visible = false;
  };
}

// ---------- out of sight ----------
function dim(k) { if (!veil) { if (!k) return; veil = el('div', 'xfade'); document.getElementById('ui')?.before(veil); } veil.style.opacity = k.toFixed(2); }
function fade(c, a) {
  const F = a.F, B = c.beasts, U = trip(F), t = T(c); if (!U.fadeX && !F.out && F.hp > 0 && F.hp < F.max * .2 && foes(c).length) { const p = xp('xfade'); if (p) { U.fadeX = 1; a.fade = { t0: t, end: t + 5 * p }; F.safe = Math.max(F.safe, t + .5); sfx('charge', .4); sfx('swish', .6); toast('All of a sudden, nothing seems to see you any more. Get away from here!', 'good', 4200); } }
  const q = a.fade; if (!q) return; if (t > q.end) { a.fade = null; dim(0); toast('They can see you again.', '', 2200); return; } dim(smooth(0, .4, t - q.t0) * smooth(0, .7, q.end - t)); B.quiet = Math.max(B.quiet || 0, t + .3); for (const b of foes(c)) { if (planted(b)) continue; if (boss(b)) { b.cold = Math.max(b.cold || 0, t + .4); b.ck = Math.max(b.ck || 0, .55); } else if (b.st !== 'dazed') { b.st = 'roam'; b.t = 0; b.lost = 0; } }
}

// ---------- good company ----------
export function warmth(c, p) { const k = xp('xwarmth'); if (!k || !p || !c?.w || p.distanceTo(c.w.pos) > 6) return 1; for (let i = 0; i < 5; i++) c.sparks?.add(p.x + (Math.random() - .5) * .4, p.y + .3 + Math.random() * .5, p.z + (Math.random() - .5) * .4, 0, .7, 0, { life: .5, size: .010, c: [6, 2.4, .7] }); return 1 + .25 * k; }

// Every frame, wherever there is something to fight
export function tick(c, dt) {
  const B = c?.beasts; if (!B?.F) { if (A) { dim(0); A = null; } return; } const a = rig(c), F = a.F; if (a.fl) fly(c, a, dt);
  if (a.n === 9 && xp('xtenth') && c.wOn && Math.random() < dt * 34) { const h = hand(c); c.sparks?.add(h.x + (Math.random() - .5) * .12, h.y + .1 + Math.random() * .3, h.z + (Math.random() - .5) * .12, 0, .5, 0, { life: .4, size: .008, c: [7, 3, .7] }); } // the next one is the tenth
  if (F.dash && !a.dash && xp('xslip')) freeze(c, a); a.dash = !!F.dash; if (a.ice.length) chill(c, a, dt); grow(c, a)?.(dt); fade(c, a);
}
