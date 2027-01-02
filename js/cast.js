// Casting: V casts the spell that you have ready, X takes the next one. On a phone there is one round button: tap to cast, hold to change.
// It works in the mine, in the halls, in the forest and in the round house. What a spell is and what it costs is in spells.js.
import { THREE, V3, RNG, PI, clamp, lerp, damp, smooth, noise3, input } from './core.js';
import { S, changed } from './state.js';
import { SP, EL, QU, begun, knows, list, power, spend, gainMana, price, gift, hooks as awake } from './spells.js'; import { heir } from './heirs.js';
import { sk } from './skills.js';
import { hud, toast } from './ui.js';
import { DO2, wire, tick2, show, shardHit, splinter, running, fury } from './cast2.js';
import { DO3, tick3, running3, wire3, coat3 } from './cast3.js';

import { DO6, tick6, running6, wire6 } from './cast6.js';
import { touch } from './pairs.js'; import { hooks as act } from './xact.js';
import { hooks as fight } from './fight.js';
import { slots, inHand, daily, left, used } from './spells.js';
import { sfx } from './audio.js';

import { TAU } from './core.js';
import { light } from './tex.js';
import { Arc, aimed } from './cast2.js';
import { tex as tex$cast5, soft, sprite, ground, youTex, rootsAt } from './cast3.js';
import { mark, wirePairs } from './pairs.js';
// ---- cast5.js
const $cast5 = (() => {
// What the spells of the third circle do in a fight, down the mine and in the forest. Casting itself is in cast.js, the circles before this one in cast2.js and cast3.js.
// Every spell is a function (place, state) that gives back what has to happen, or null when there is nothing to use it on.










let H = null, FS = null; const wire5 = h => { H = h; };
const T = c => c.t || 0, boss = b => b.k === 'king' || b.boss || b.big, planted = b => b.k === 'root' || b.fixed, nobody = t => { toast(t, '', 3000); return null; }, long = () => 1 + .25 * sk('mfuse');
const hurt = (c, b, n) => { const B = c.beasts; if (b.st === 'hide' || b.st === 'roam') B.wake(b); B.F.foe = b; b.seen = T(c); b.hp -= n * 1.3 * fury(c) * (b.dim ?? 1) * (boss(b) ? .8 : 1); b.jolt = 1; if (b.hp <= 0) { B.kill(b); H.gain(5); return true; } return false; };
const flat = C => { const d = H.dirOf(C); d.y = 0; return d.lengthSq() < 1e-4 ? V3(0, 0, -1) : d.normalize(); }, fl = (c, x, y, z) => { const v = c.floorY ? c.floorY(x, y, z) : y; return isFinite(v) && Math.abs(v - y) < 4 ? v : null; };
const floorAt = (c, x, z, y) => fl(c, x, y + .7, z) ?? y, foes = c => (c.beasts?.L || []).filter(b => H.foe(b) && b.st !== 'hide'), rest = (b, s) => { if (planted(b) || boss(b) || b.st === 'dazed') return; b.st = 'rest'; b.t = 0; b.restT = s; };
const zap = (c, f, a, b, wait = 0) => { const L = f.arc5 ||= [0, 1, 2, 3, 4, 5].map(() => new Arc(c)), q = L[f.an5 = ((f.an5 || 0) + 1) % L.length]; q.fire(a, b, wait); };
const stars = (c, p, n, v, k, o = {}) => { for (let i = 0; i < n; i++) c.sparks?.add(p.x, p.y, p.z, (Math.random() - .5) * v, Math.random() * v * .7, (Math.random() - .5) * v, { life: .4 + Math.random() * .4, size: .015, c: k, grav: 5, ...o }); };
wirePairs({ foe: b => H.foe(b), gain: n => H.gain(n), arc: (c, a, b, w) => FS && zap(c, FS, a, b, w), roots: (c, b, s) => FS && rootsAt(c, FS, b, s), shove: (c, b, x, z, v) => { if (FS) (FS.shove ||= []).push({ b, x, z, v, t: 0 }); }, pop: (c, p, a, b, r) => FS && pop(c, FS, p, a, b, r) });
// Two schools have met: two rings of light in their colours, one after the other
const ringTex = () => tex$cast5('ring5', 256, (x, n) => { const r = RNG(21), c = n / 2; x.lineCap = 'round'; for (let i = 0; i < 260; i++) { const a = r() * TAU, l = .06 + r() * r() * .30, e = .80 + (r() - .5) * .10; const p = (e - l) * c, q = Math.min(.985, e + r() * .10) * c, g = x.createLinearGradient(c + Math.cos(a) * p, c + Math.sin(a) * p, c + Math.cos(a) * q, c + Math.sin(a) * q); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.75, `rgba(255,255,255,${.25 + r() * .5})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.strokeStyle = g; x.lineWidth = .8 + r() * 2.4; x.beginPath(); x.moveTo(c + Math.cos(a) * p, c + Math.sin(a) * p); x.lineTo(c + Math.cos(a) * q, c + Math.sin(a) * q); x.stroke(); } });
function pop(c, f, p, a, b, r) { const L = f.pops ||= [...Array(6)].map((_, i) => ({ s: sprite(c, i % 3 ? ringTex() : tex$cast5('soft', 128, soft()), { depthTest: false, blending: THREE.AdditiveBlending }), t: 9 })), n = (f.popN = ((f.popN || 0) + 1) % 2) * 3; [[a, 0, .5], [a, .0, 1], [b, .13, 1.25]].forEach(([e, w, z], i) => { const q = L[n + i], k = EL[e].c; q.t = -w; q.r = (1.5 + r) * z; q.g = i ? 0 : 1; q.s.position.copy(p); q.s.material.rotation = Math.random() * TAU; q.s.renderOrder = 28; if (i) q.s.material.color.setRGB(k[0] * 3, k[1] * 3, k[2] * 3); else { const m = EL[b].c; q.s.material.color.setRGB(k[0] + m[0] + .6, k[1] + m[1] + .6, k[2] + m[2] + .6); } }); }
function tickPops(f, dt) { for (const q of f.pops) { if (q.t > .7) { q.s.visible = false; continue; } q.t += dt; if (q.t < 0) continue; const k = clamp(q.t / .6), e = 1 - (1 - k) * (1 - k) * (1 - k); q.s.visible = true; q.s.scale.setScalar(q.r * (q.g ? 1.2 + .6 * e : .3 + 1.9 * e)); q.s.material.opacity = q.g ? .9 * (1 - k) * (1 - k) : .85 * (1 - k); } }
// Frozen through: splinters of ice around it, for as long as it lasts
let CG = null; const NC = 9; function tickIced(c, f) {
  const L = (c.beasts?.L || []).filter(b => b.iced && !b.gone && b.hp > 0), t = T(c); for (const b of L) if (b.iced < t) { b.iced = 0; b.icS = 0; stars(c, c.beasts.mid(b), 24, 3, [1.8, 3.6, 5], { grav: 7 }); sfx('shatter', .4); } const M = f.icM; if (!L.length && !M?.count) return; CG ||= new THREE.ConeGeometry(.17, 1, 5, 1).translate(0, .42, 0);
  const m = M || (f.icM = (() => { const q = new THREE.InstancedMesh(CG, new THREE.MeshStandardMaterial({ color: 0xaedcf2, emissive: 0x1c4258, roughness: .12, metalness: .1, envMapIntensity: 2, transparent: true, opacity: .62, depthWrite: false, flatShading: true }), NC * 4); q.frustumCulled = false; q.count = 0; q.renderOrder = 6; c.scene.add(q); return q; })()), O = f.o5 ||= new THREE.Object3D(); let n = 0;
  for (const b of L.slice(0, 4)) { if (!(b.iced > t)) continue; b.icS = Math.min(1, (b.icS || 0) + .12); const R = (b.r || .45), z = clamp(R / .45, .8, 2.4), h = b.tall ? 1.9 * (b.s || 1) : .95 * z; for (let i = 0; i < NC; i++) { const a = i * 2.4 + b.p.x, w = R * (.55 + .5 * (i * .37 % 1)); O.position.set(b.p.x + Math.cos(a) * w, b.p.y - .05, b.p.z + Math.sin(a) * w); O.rotation.set(Math.sin(a) * (.15 + .35 * (i % 3) / 2), a, -Math.cos(a) * (.15 + .35 * (i % 3) / 2)); O.scale.set(z * 1.1, Math.max(.01, h * (.55 + .5 * (i * .61 % 1)) * b.icS), z * 1.1); O.updateMatrix(); m.setMatrixAt(n++, O.matrix); } } m.count = n; m.instanceMatrix.needsUpdate = true;
}

// ---------- a straight ray of light that always faces you ----------
class Beam {
  constructor(c, r, g, b) { const q = this.g = new THREE.BufferGeometry(); this.P = new Float32Array(12); q.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); q.setAttribute('uv', new THREE.BufferAttribute(new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), 2)); q.setIndex([0, 1, 2, 1, 3, 2]); this.m = new THREE.Mesh(q, new THREE.MeshBasicMaterial({ map: tex$cast5('beam', 64, (x, n) => { const g = x.createLinearGradient(0, 0, n, 0); for (const [p, a] of [[0, 0], [.3, .12], [.46, .8], [.5, 1], [.54, .8], [.7, .12], [1, 0]]) g.addColorStop(p, `rgba(255,255,255,${a})`); x.fillStyle = g; x.fillRect(0, 0, n, n); }), color: new THREE.Color(r, g, b), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, fog: false })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 12; c.scene.add(this.m); this.t = 9; }
  fire(a, b, wait = 0, w = .055) { this.a = a.clone(); this.b = b.clone(); this.t = -wait; this.w = w; }
  tick(dt, C) { const m = this.m; if (this.t > .5) { m.visible = false; return; } this.t += dt; if (this.t < 0) return; m.visible = true; m.material.opacity = smooth(0, .03, this.t) * (1 - smooth(.16, .5, this.t)); const { a, b, P } = this, d = b.clone().sub(a), e = V3(), w = V3(); let n = 0; for (const p of [a, b]) { e.copy(C.position).sub(p); const D = clamp(e.length(), .5, 12); w.copy(d).cross(e).normalize().multiplyScalar(this.w * (.5 + .16 * D)); P[n++] = p.x + w.x; P[n++] = p.y + w.y; P[n++] = p.z + w.z; P[n++] = p.x - w.x; P[n++] = p.y - w.y; P[n++] = p.z - w.z; } this.g.attributes.position.needsUpdate = true; }
}

// ---------- the spells ----------
const NF = 48, RR = 2.5;
// A band of fire that stands on whatever ground there is. Two of them, one a little inside the other, so that it has depth
const FIRE = `uniform float t, k; varying vec2 v; varying float o; float h(vec2 p) { return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
float n(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); float w = 24.; return mix(mix(h(vec2(mod(i.x, w), i.y)), h(vec2(mod(i.x + 1., w), i.y)), f.x), mix(h(vec2(mod(i.x, w), i.y + 1.)), h(vec2(mod(i.x + 1., w), i.y + 1.)), f.x), f.y); }
void main() { float y = v.y, a = n(vec2(v.x * 48., y * 1.6 - t * 2.3)) * .6 + n(vec2(v.x * 96. + y, y * 3.4 - t * 3.9)) * .4, s = .42 + .30 * n(vec2(v.x * 24., t * 1.3)); float f = a * 1.15 + s - y * 1.35, e = smoothstep(.34, .80, f) * smoothstep(-.03, .22, y) * (1. - smoothstep(.80, 1., y)); float c = smoothstep(.55, 1.15, f + (1. - y) * .16);
gl_FragColor = vec4(mix(vec3(1.7, .24, .03), vec3(2.7, 1.25, .30), c), e * k * o * .85); }`;
function fireRig(c, f) {
  if (f.fire) return f.fire; const mk = r => { const g = new THREE.BufferGeometry(), N = (NF + 1) * 2, U = [], I = []; for (let i = 0; i <= NF; i++) { U.push(i / NF, 0, i / NF, 1); if (i < NF) { const a = i * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('off', new THREE.BufferAttribute(new Float32Array(N).fill(1), 1).setUsage(THREE.DynamicDrawUsage)); g.setIndex(I); const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, k: { value: 0 } }, vertexShader: 'attribute float off; varying vec2 v; varying float o; void main() { v = uv; o = off; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }', fragmentShader: FIRE, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); m.frustumCulled = false; m.renderOrder = 11; c.scene.add(m); return { m, r }; };
  return f.fire = { B: [mk(RR), mk(RR - .22)], Y: Array(NF).fill(null), O: Array(NF).fill(1) };
}
const DO5 = {
  ringf(c, f) {
    const B = c.beasts; if (!B) return nobody('There’s nothing in here that you’d have to keep away from you.'); if (f.ring?.left > 6) return nobody('The ring is still burning.');
    return () => { fireRig(c, f).Y.fill(null); f.ring = { left: 10 * power('ringf') * long(), t: 0, i: 0 }; sfx('ignite'); sfx('burst', .6); if (c.kick !== undefined) c.kick = Math.max(c.kick, .2); };
  },
  rise(c, f) {
    const F = c.beasts?.F; if (!F) return nobody('There’s nothing in here that could bring you down.'); const U = F.o.once || F; if (U.up5) return nobody('You have had your second chance for this trip.'); if (U.phx) return nobody('The flame is still there, under your ribs.');
    return () => { U.phx = power('rise'); sfx('ignite', .7); sfx('heart'); toast('A small flame settles down under your ribs and stays there.', 'good', 3200); const p = c.camera.position; for (let i = 0; i < 40; i++) { const a = Math.random() * TAU, r = .5 + Math.random() * .5; c.sparks?.add(p.x + Math.cos(a) * r, p.y - 1.2 + Math.random() * .6, p.z + Math.sin(a) * r, -Math.cos(a) * .5, .7 + Math.random() * .6, -Math.sin(a) * .5, { life: 1.1, size: .014, c: [7, 2.8, .7] }); } };
  },
  prism(c, f) {
    const B = c.beasts, b = aimed(c, 24); if (!B) return nobody('There’s nothing in here that you’d need it for.'); if (!b) return nobody('The light needs something to fall on. Look at one of them.');
    return () => {
      const C = c.camera, a = H.hand(C), m = B.mid(b).clone(), d = m.clone().sub(a).normalize(), S = m.clone().addScaledVector(d, -Math.min(1.3, a.distanceTo(m) * .4)), side = V3(-d.z, 0, d.x).normalize(), p = power('prism'), P = B.F.power(false) * p; f.beam ||= [new Beam(c, 7, 6.6, 5.4), new Beam(c, 1, 7, 1.6), new Beam(c, 8, .9, .7), new Beam(c, 1, 2.4, 9)];
      const O = foes(c).filter(q => q !== b && B.mid(q).distanceTo(m) < 10 && H.clear(c, m, B.mid(q))).sort((x, y) => B.mid(x).distanceTo(m) - B.mid(y).distanceTo(m)).slice(0, 2); f.beam[0].fire(a, S, 0, .08); f.beam[1].fire(S, m, .03); sfx('glint'); sfx('ring2', .5); sfx('zap', .25); stars(c, S, 10, 2, [5, 5, 5], { life: .3 });
      [2, 3].forEach((i, j) => { const q = O[j], e = q ? B.mid(q).clone() : m, S2 = q ? S : S.clone().addScaledVector(side, j ? .34 : -.34); if (!q) f.beam[i].fire(S2, e, .06); else f.beam[i].fire(S, e, .06 + j * .05); stars(c, e, 12, 3, j ? [1, 2.5, 8] : [8, 1.4, 1]); if (q) { hurt(c, q, P * .7); touch(c, q, 'dawn', P); } }); stars(c, m, 16, 4, [2, 8, 2.4]); hurt(c, b, P * (1 + .3 * (2 - O.length))); touch(c, b, 'dawn', P);
    };
  },
  spikes(c, f) {
    return () => {
      const C = c.camera, d = flat(C), w = c.w.pos, L = []; let y = w.y; const eye = V3(w.x, w.y + .7, w.z), max = Math.min(9.2, H.ray(c, eye, d, 10)); for (let l = 1.1; l < max; l += .9) { const x = w.x + d.x * l, z = w.z + d.z * l, g = fl(c, x, y + .8, z); if (g === null || Math.abs(g - y) > 1.3) break; y = g; L.push({ x, y, z, t: -L.length * .055, a: Math.random() * TAU }); } if (!L.length) L.push({ x: w.x + d.x * .9, y: w.y, z: w.z + d.z * .9, t: 0, a: 1 }); f.spk = { L, hit: new Set(), P: c.beasts ? c.beasts.F.power(false) * power('spikes') : 0 }; spikeRig(c, f); sfx('rubble', .8); sfx('charge', .4);
    };
  },
  under(c, f) {
    const B = c.beasts; if (!B?.L?.length) return nobody('There’s nothing in here that you’d have to pull anywhere.'); const a = aimed(c, 14); return () => { const p = a ? a.p.clone() : ground(c, 12); p.y = floorAt(c, p.x, p.z, p.y); f.whirl = { p, t: 0, n: 0, dur: 2.6, P: B.F.power(false) * power('under'), k: power('under'), got: new Set() }; whirlRig(c, f, p); sfx('splash'); sfx('swish', .6); };
  },
  mstep(c, f) {
    const w = c.w, C = c.camera; if (!w || typeof c.d !== 'function') return nobody('There isn’t enough room for it in here.'); const at = landing(c, 7 * Math.min(1.15, power('mstep'))); if (!at) return nobody('There’s no room to stand over there.');
    return () => {
      const from = w.pos.clone(), B = c.beasts; w.pos.copy(at); w.vel.set(0, 0, 0); c.sy = undefined; f.step5 = { t: 0, fov: C.fov }; sfx('swish'); sfx('glint', .6); for (let i = 0; i < 34; i++) { const k = i / 34; c.sparks?.add(lerp(from.x, at.x, k) + (Math.random() - .5) * .3, lerp(from.y, at.y, k) + .4 + Math.random() * 1.1, lerp(from.z, at.z, k) + (Math.random() - .5) * .3, 0, .1, 0, { life: .5 + k * .4, size: .013, c: [2.2, 1.7, 5] }); }
      if (B && !(f.lure && f.lure.t > T(c))) { const near = foes(c).filter(b => b.p.distanceTo(from) < 7); if (near.length) { B.lure = { p: from, t: T(c) + 2.2 * power('mstep') * long(), n: 1, jolt: 0 }; f.lure = B.lure; f.you ||= sprite(c, youTex(), { color: new THREE.Color(.62, .55, 1.35), blending: THREE.AdditiveBlending, center: undefined }); for (const b of near) mark(c, b, 'moon', 4); } }
    };
  },
  rod(c, f) {
    const B = c.beasts; if (!B) return nobody('It would only strike the furniture in here.');
    return () => { const p = ground(c, 5); p.y = floorAt(c, p.x, p.z, p.y); const R = f.rod ||= rodRig(c); R.g.position.copy(p); R.g.visible = true; R.p = p; R.left = 15 * power('rod') * long(); R.n = .5; R.t = 0; sfx('anvil', .4); sfx('zap', .6); stars(c, p, 16, 3, [6, 4, 2]); };
  },
  fetch(c, f) {
    if (!c.carve || !c.gems) return nobody('It’s only worth it in the mine, where there’s something lying around.'); if ((c.fetchT || 0) > T(c) + 15) return nobody('Everything is flying into your bag already.');
    return () => { c.fetchT = T(c) + 90 * power('fetch') * long(); f.fetch = 1; f.fq = 0; sfx('zap', .5); sfx('charge', .5); toast('Your sleeves crackle. Everything loose begins to lean towards you.', 'good', 3200); };
  },
  regrow(c, f) {
    const Q = c.fell; if (!Q || !c.trees) return nobody('It needs a stump that remembers its tree.'); const w = c.w.pos, d = flat(c.camera); let b = null, bs = 9; for (const g of c.stumps || []) { const t = g.userData.T; if (!t || !t.gone) continue; const x = t.x - w.x, z = t.z - w.z, l = Math.hypot(x, z); if (l < 5 && (l < 1.2 || (x * d.x + z * d.z) / l > .55) && l < bs) { bs = l; b = g; } }
    if (!b) return nobody('Stand in front of a stump that you’ve made yourself.'); if (c.regrown > 1) return nobody('The forest has done that for you twice today. That’s enough.'); if (Q.lying.some(L => L.T === b.userData.T && !L.done)) return nobody('Its trunk is still lying there. Cut it into logs first.'); if (bs < .9 + b.userData.T.r) return nobody('Take a step back, or it’ll grow right through you.');
    return () => { const t = b.userData.T; c.regrown = (c.regrown || 0) + 1; f.grow = { t: 0, T: t, g: b, s: t.s, k: .05 }; sfx('leaf'); sfx('creak'); toast('The stump shakes itself.', 'good', 2400); };
  },
};

// The band of fire around p, R metres away. now: which of its pieces look for the ground in this frame
function band(c, f, p, R, k, h, t, now) {
  const W = fireRig(c, f); for (let i = 0; i < NF; i++) { if (W.Y[i] !== null && !now(i)) continue; const a = i / NF * TAU, x = p.x + Math.cos(a) * R, z = p.z + Math.sin(a) * R, y = fl(c, x, p.y + .8, z), no = y === null || (typeof c.d === 'function' && c.d(x, (y ?? p.y) + .35, z) > 0); W.O[i] = no ? 0 : 1; W.Y[i] = W.Y[i] === null || no ? y ?? p.y : lerp(W.Y[i], y, .5); }
  W.B.forEach((q, n) => { const g = q.m.geometry, P = g.attributes.position, O = g.attributes.off, r = R - n * .22; for (let i = 0; i <= NF; i++) { const j = i % NF, a = i / NF * TAU, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r, y = W.Y[j] - .04; P.setXYZ(i * 2, x, y, z); P.setXYZ(i * 2 + 1, x, y + h * (n ? .72 : 1) * Math.min(1, k * 1.4), z); O.setX(i * 2, W.O[j]); O.setX(i * 2 + 1, W.O[j]); } P.needsUpdate = O.needsUpdate = true; q.m.visible = k > .01; q.m.material.uniforms.t.value = t + n * 7.3; q.m.material.uniforms.k.value = k; });
}
// Where you can stand, as far as possible in the direction in which you are looking. Null: nowhere
function landing(c, max) {
  const w = c.w.pos, d = flat(c.camera), l0 = Math.min(max, H.ray(c, V3(w.x, w.y + 1.1, w.z), d, max + .5) - .45), free = (x, y, z) => { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; for (const h of [.5, 1.0, 1.45]) if (c.d(x + Math.cos(a) * .3, y + h, z + Math.sin(a) * .3) > -.02) return false; } return true; }, room = (x, y, z) => { if (!c.solids) return true; const q = V3(x, y, z); try { c.solids.collide?.(q, .34); } catch (e) { return true; } return Math.hypot(q.x - x, q.z - z) < .06; };
  for (let l = l0; l > 1.4; l -= .25) { const x = w.x + d.x * l, z = w.z + d.z * l, y = c.floorY(x, w.y + 1.0, z); if (!isFinite(y) || y > w.y + 1.3 || y < w.y - 3.2) continue; if (free(x, y, z) && room(x, y, z)) return V3(x, y + .02, z); } return null;
}

// ---------- stones that come out of the ground ----------
let SG = null, SM = null; const NS = 11 * 5;
function spikeRig(c, f) { if (f.spkM) return f.spkM; SG ||= (() => { const g = new THREE.ConeGeometry(.17, 1, 6, 4).translate(0, .5, 0), p = g.attributes.position, r = RNG(11), k = []; for (let i = 0; i < p.count; i++) { const y = p.getY(i), n = .8 + .4 * Math.sin(p.getX(i) * 40 + y * 9) * .5 + r() * .08; p.setX(i, p.getX(i) * n + y * y * .06); p.setZ(i, p.getZ(i) * n); const v = .35 + .75 * y; k.push(v, v * .96, v * .9); } g.setAttribute('color', new THREE.Float32BufferAttribute(k, 3)); g.computeVertexNormals(); return g; })(); SM ||= new THREE.MeshStandardMaterial({ color: 0x4d473f, roughness: .95, envMapIntensity: .5, vertexColors: true, flatShading: true }); const m = f.spkM = new THREE.InstancedMesh(SG, SM, NS); m.count = 0; m.frustumCulled = false; c.scene.add(m); return m; }
function tickSpikes(c, f, dt) {
  const S = f.spk, m = f.spkM, O = f.o5 ||= new THREE.Object3D(); let n = 0, on = 0; for (const [j, q] of S.L.entries()) { const was = q.t; q.t += dt; if (q.t < 1.9) on = 1; if (q.t < 0) continue; if (was < 0 || !q.go) { q.go = 1; sfx(j % 2 ? 'shard' : 'rubble', .35); for (let i = 0; i < 7; i++) c.dust?.add(q.x + (Math.random() - .5) * .5, q.y + .1, q.z + (Math.random() - .5) * .5, (Math.random() - .5) * 1.4, .8 + Math.random() * 1.4, (Math.random() - .5) * 1.4, { life: .8, size: .07, size1: .4, c: [.42, .37, .3], a: .32, drag: 2 }); if (c.kick !== undefined) c.kick = Math.max(c.kick, .12); if (c.beasts) for (const b of foes(c)) { if (S.hit.has(b) || Math.abs(b.p.y - q.y) > 2.6 || Math.hypot(b.p.x - q.x, b.p.z - q.z) > .75 + (b.r || .4) * .8) continue; S.hit.add(b); stars(c, c.beasts.mid(b), 12, 3, [2.4, 2, 1.4]); sfx('thud', .7); hurt(c, b, S.P * 1.25); rest(b, 1); touch(c, b, 'root', S.P); } }
    const k = Math.min(1, q.t / .09) * (1 - smooth(1.3, 1.9, q.t)), sw = smooth(0, S.L.length, j); if (k <= 0) continue; for (let i = 0; i < 5; i++) { const a = q.a + i * 1.257, r = i ? .20 + .10 * (i % 2) : 0, h = (i ? .55 + .22 * (i * .7 % 1) : 1.05) * (.8 + .5 * sw), w = i ? .8 : 1.25; O.position.set(q.x + Math.cos(a) * r, q.y - .12 - h * .25 * (1 - k), q.z + Math.sin(a) * r); O.rotation.set(Math.sin(a) * r * 1.3, a, -Math.cos(a) * r * 1.3); O.scale.set(w, Math.max(.001, h * k), w); O.updateMatrix(); if (n < NS) m.setMatrixAt(n++, O.matrix); } }
  m.count = n; m.instanceMatrix.needsUpdate = true; if (!on) { f.spk = null; m.count = 0; }
}

// ---------- the whirl of water: it lies on whatever ground there is ----------
const WR = 9, WA = 36, WD = 2.7; const waterTex = () => { const t = tex$cast5('whirl', 256, (x, n) => { const r = RNG(9); x.clearRect(0, 0, n, n); for (let i = 0; i < 90; i++) { const v = r() * n, w = 2 + r() * 7, a = .10 + r() * .30, l = n * (.3 + r() * .7), u = r() * n; x.strokeStyle = r() < .3 ? `rgba(235,250,255,${a * 1.5})` : `rgba(130,190,220,${a})`; x.lineWidth = w * .5; x.lineCap = 'round'; for (const o of [-n, 0]) { x.beginPath(); x.moveTo(u + o, v); x.bezierCurveTo(u + o + l * .3, v + 5, u + o + l * .7, v - 5, u + o + l, v + 2); x.stroke(); } } }); t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
function whirlRig(c, f, p) {
  const W = f.whM ||= (() => { const g = new THREE.BufferGeometry(), N = (WR + 1) * (WA + 1), U = [], I = [], K = []; for (let i = 0; i <= WR; i++) for (let j = 0; j <= WA; j++) { const r = i / WR, a = j / WA; U.push(a * 4 + r * 1.5, r * 1.4); K.push(1, 1, 1, i === WR ? 0 : r < .12 ? .9 : 1 - .35 * r); if (i < WR && j < WA) { const n = i * (WA + 1) + j; I.push(n, n + 1, n + WA + 1, n + 1, n + WA + 2, n + WA + 1); } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3).map((_, i) => i % 3 === 1 ? 1 : 0), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('color', new THREE.Float32BufferAttribute(K, 4)); g.setIndex(I); const mk = (o, r) => { const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, roughness: .12, envMapIntensity: 1.6, polygonOffset: true, polygonOffsetFactor: -2, ...o })); m.frustumCulled = false; m.renderOrder = r; m.visible = false; c.scene.add(m); return m; }; return { g, a: mk({ color: 0x16384a }, 3), b: mk({ map: waterTex(), color: 0xbfe6f4, emissive: 0x123040, emissiveMap: waterTex() }, 4) }; })();
  const P = W.g.attributes.position, h0 = p.y; for (let i = 0; i <= WR; i++) for (let j = 0; j <= WA; j++) { const r = i / WR * WD, a = j / WA * TAU, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; let y = i ? fl(c, x, h0 + .6, z) ?? h0 : h0; y = clamp(y, h0 - .5, h0 + .5); P.setXYZ(i * (WA + 1) + j, x, y + .05 - .05 * Math.exp(-r * r * 3), z); } P.needsUpdate = true; W.g.computeBoundingSphere(); W.a.visible = W.b.visible = true; W.a.material.opacity = W.b.material.opacity = 0;
}
function tickWhirl(c, f, dt) {
  const Q = f.whirl, W = f.whM, B = c.beasts, was = Q.t; Q.t += dt; const k = smooth(0, .35, Q.t) * (1 - smooth(Q.dur, Q.dur + .7, Q.t)); W.a.material.opacity = .72 * k; W.b.material.opacity = .95 * k; const M = W.b.material.map; M.offset.x -= dt * 1.5; M.offset.y -= dt * .5;
  if (Math.random() < dt * 60) { const a = Math.random() * TAU, r = .6 + Math.random() * 2; c.sparks?.add(Q.p.x + Math.cos(a) * r, Q.p.y + .1, Q.p.z + Math.sin(a) * r, -Math.sin(a) * 2 - Math.cos(a), .5 + Math.random(), Math.cos(a) * 2 - Math.sin(a), { life: .5, size: .014, c: [1.4, 2.6, 3.4], grav: 5 }); } if ((Q.n -= dt) <= 0) { Q.n = .55; sfx('splash', .3); }
  if (Q.t < Q.dur) { for (const b of foes(c)) { const x = Q.p.x - b.p.x, z = Q.p.z - b.p.z, l = Math.hypot(x, z); if (l > 5.2 || Math.abs(b.p.y - Q.p.y) > 2.6 || planted(b)) continue; if (!Q.got.has(b)) { Q.got.add(b); if (b.st === 'roam') B.wake(b); hurt(c, b, Q.P * .35); touch(c, b, 'tide', Q.P); if (b.hp <= 0) continue; } if (boss(b)) { b.cold = Math.max(b.cold || 0, T(c) + .4); b.ck = Math.max(b.ck || 0, .5); continue; } if (b.st !== 'dazed') { b.st = 'rest'; b.t = 0; b.restT = .5; } if (l > .45 + (b.r || .4) * .5) { const s = 4.6 * Q.k * Math.min(1, l / 1.4); B.go(b, x / l - z / l * .5, z / l + x / l * .5, s, dt); } b.yaw += dt * 3; } }
  else if (was < Q.dur) { sfx('splash'); sfx('boom', .3); stars(c, V3(Q.p.x, Q.p.y + .2, Q.p.z), 40, 5, [1.6, 3, 4], { grav: 8 }); for (const b of Q.got) if (H.foe(b) && Math.hypot(b.p.x - Q.p.x, b.p.z - Q.p.z) < 2.4) { hurt(c, b, Q.P * .45); if (b.hp > 0) { rest(b, 1.1); mark(c, b, 'tide'); } } }
  if (Q.t > Q.dur + .7) { f.whirl = null; W.a.visible = W.b.visible = false; }
}

// ---------- the copper staff ----------
let RG = null; function rodRig(c) { RG ||= { a: new THREE.CylinderGeometry(.013, .02, 1.7, 10).translate(0, .85, 0), b: new THREE.SphereGeometry(.055, 18, 12), t: new THREE.TorusGeometry(.05, .010, 8, 22).rotateX(PI / 2), m: new THREE.MeshStandardMaterial({ color: 0xc8784a, metalness: 1, roughness: .26, envMapIntensity: 1.5 }) }; const g = new THREE.Group(); g.add(new THREE.Mesh(RG.a, RG.m)); const b = new THREE.Mesh(RG.b, RG.m); b.position.y = 1.74; g.add(b); for (let i = 0; i < 4; i++) { const t = new THREE.Mesh(RG.t, RG.m); t.position.y = 1.36 + i * .075; t.scale.setScalar(1 - i * .12); g.add(t); } const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex$cast5('soft', 128, soft()), color: new THREE.Color(.8, 2.6, 2.9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.y = 1.74; s.scale.setScalar(.6); g.add(s); c.scene.add(g); return { g, s }; }
function tickRod(c, f, dt) {
  const R = f.rod; R.left -= dt; R.t += dt; R.g.scale.set(1, Math.min(1, R.t * 5), 1); R.s.material.opacity = .25 + .35 * Math.random(); if (Math.random() < dt * 9) c.sparks?.add(R.p.x + (Math.random() - .5) * .12, R.p.y + 1.74, R.p.z + (Math.random() - .5) * .12, (Math.random() - .5) * .8, (Math.random() - .5) * .8, (Math.random() - .5) * .8, { life: .25, size: .009, c: [2, 6, 7] });
  if ((R.n -= dt) <= 0) { const B = c.beasts, a = V3(R.p.x, R.p.y + 1.74, R.p.z), L = foes(c).map(b => [b, B.mid(b).distanceTo(a)]).filter(q => q[1] < 8).sort((x, y) => x[1] - y[1]), q = L.find(([b]) => H.clear(c, a, B.mid(b))); if (!q) R.n = .3; else { R.n = 1.15; const m = B.mid(q[0]).clone(), P = B.F.power(false) * power('rod'); zap(c, f, a, m); stars(c, m, 12, 4, [3, 8, 9]); sfx('zap', .6); f.zz = .2; if (f.arc3) f.arc3[0].a ||= a; if (!planted(q[0])) { q[0].cold = Math.max(q[0].cold || 0, T(c) + .4); q[0].ck = Math.max(q[0].ck || 0, .5); } hurt(c, q[0], P * .42); touch(c, q[0], 'storm', P); } }
  if (R.left <= 0) { R.g.visible = false; f.rod = null; f.rodOff = R; stars(c, V3(R.p.x, R.p.y + 1.2, R.p.z), 14, 2, [5, 3, 1.6]); sfx('clank', .4); toast('The staff has done its work and is only copper again.', '', 2200); R.g.removeFromParent(); }
}

function tick5(dt, c, f) {
  FS = f; const B = c.beasts, C = c.camera, t = T(c), w = c.w?.pos;
  if (f.arc5) for (const a of f.arc5) a.tick(dt, C); if (f.beam) for (const a of f.beam) a.tick(dt, C);
  if (f.flare) { // every tenth blow: a ring of fire runs outwards from where you stood
    const q = f.flare; q.t += dt; const R = .5 + (q.R - .5) * Math.sqrt(clamp(q.t / .5)), k = smooth(0, .07, q.t) * smooth(0, .3, .78 - q.t), W = fireRig(c, f); if (!f.ring) { if (!q.on) { q.on = 1; W.Y.fill(null); } q.i = ((q.i || 0) + 1) % 3; band(c, f, q.p, R, k, .6, t, i => i % 3 === q.i); } for (let i = 0; i < 3; i++) { const a = Math.random() * TAU; c.sparks?.add(q.p.x + Math.cos(a) * R, q.p.y + .15 + Math.random() * .3, q.p.z + Math.sin(a) * R, Math.cos(a) * 1.4, .8 + Math.random(), Math.sin(a) * 1.4, { life: .6, size: .012, c: [7, 2.8, .6] }); }
    if (B) for (const b of foes(c)) { if (q.had.has(b) || Math.abs(b.p.y - q.p.y) > 2 || Math.hypot(b.p.x - q.p.x, b.p.z - q.p.z) > R + (b.r || .4) * .6) continue; q.had.add(b); b.burnV = Math.max(b.burn > 0 ? b.burnV : 0, q.P * .1); b.burn = 3; stars(c, B.mid(b), 12, 3, [8, 3, .6]); hurt(c, b, q.P * .4); touch(c, b, 'ember', q.P); } if (q.t > .78) { f.flare = null; if (!f.ring) for (const e of f.fire.B) e.m.visible = false; }
  }
  if (f.ring) {
    const R = f.ring; R.t += dt; R.left -= dt; const k = smooth(0, .5, R.t) * smooth(0, .8, R.left), W = fireRig(c, f), step = 4; R.i = (R.i + 1) % step;
    band(c, f, w, RR * (.55 + .45 * smooth(0, .5, R.t)), k, .72, t, i => i % step === R.i); if (Math.random() < dt * 28) { const i = Math.floor(Math.random() * NF), a = i / NF * TAU; if (W.O[i]) c.sparks?.add(w.x + Math.cos(a) * RR, W.Y[i] + .3 + Math.random() * .3, w.z + Math.sin(a) * RR, (Math.random() - .5) * .3, .9 + Math.random() * .7, (Math.random() - .5) * .3, { life: .8, size: .010, c: [7, 2.6, .5] }); }
    if (B && k > .5) for (const b of foes(c)) { if (b.rgT > t || Math.abs(b.p.y - w.y) > 2) continue; const x = b.p.x - w.x, z = b.p.z - w.z, l = Math.hypot(x, z) || 1; if (Math.abs(l - RR) > .4 + (b.r || .4) * .5) continue; b.rgT = t + 2.4; const P = B.F.power(false) * power('ringf'); b.burnV = Math.max(b.burn > 0 ? b.burnV : 0, P * .13); b.burn = 4; sfx('ignite', .6); stars(c, B.mid(b), 14, 3, [8, 3, .6]); hurt(c, b, P * .35); touch(c, b, 'ember', P); if (b.hp > 0 && !boss(b) && !planted(b)) { rest(b, 1.0); (f.shove ||= []).push({ b, x: x / l, z: z / l, v: 6, t: 0 }); } }
    if (R.left <= 0) { f.ring = null; for (const q of f.fire.B) q.m.visible = false; const L = H.lightOf(c, 1); if (L) L.intensity = 0; } else { const L = H.lightOf(c, 1); if (L && !(f.shots?.length) && !(f.zz > 0) && !(f.zap > 0)) { L.position.set(w.x, w.y + .5, w.z); L.color.setHex(0xff8a3c); L.intensity = 8 * k * (.85 + .3 * Math.random()); } }
  }
  if (f.blast) {
    const Q = f.blast, was = Q.t; Q.t += dt; if (!was) { sfx('burst'); sfx('ignite'); sfx('boom2', .7); if (c.kick !== undefined) c.kick = .6; for (let i = 0; i < 120; i++) { const a = Math.random() * TAU, v = 4 + Math.random() * 5; c.sparks?.add(Q.p.x, Q.p.y + .4 + Math.random() * .8, Q.p.z, Math.cos(a) * v, Math.random() * 2.6, Math.sin(a) * v, { life: .6 + Math.random() * .5, size: .026, c: [8, 3 + Math.random() * 2, .7], drag: 1.6 }); } if (B) for (const b of foes(c)) { if (b.p.distanceTo(Q.p) > 5.4) continue; const P = B.F.power(false) * Q.v; b.burnV = Math.max(b.burn > 0 ? b.burnV : 0, P * .18); b.burn = 5; if (!planted(b)) { rest(b, 2); const x = b.p.x - Q.p.x, z = b.p.z - Q.p.z, l = Math.hypot(x, z) || 1; (f.shove ||= []).push({ b, x: x / l, z: z / l, v: boss(b) ? 4 : 9, t: 0 }); } hurt(c, b, P * .9); } f.fs ||= sprite(c, tex$cast5('soft', 128, soft(1, 1)), { depthTest: false, blending: THREE.AdditiveBlending, color: new THREE.Color(6, 5.4, 4) }); }
    const L = H.lightOf(c, 1); if (L) { L.position.set(Q.p.x, Q.p.y + 1.2, Q.p.z); L.color.setHex(0xff9a4c); L.intensity = 60 * Math.max(0, 1 - Q.t / 1.1); } f.ring = null; { const e = clamp(Q.t / 1.1); band(c, f, Q.p, .5 + 5.2 * (1 - (1 - e) * (1 - e)), smooth(0, .08, Q.t) * (1 - smooth(.6, 1.1, Q.t)), 1.5 - .6 * e, t * 1.5, () => true); } if (Q.t > 1.1) { f.blast = null; for (const q of f.fire.B) q.m.visible = false; }
  }
  if (f.pops) tickPops(f, dt); tickIced(c, f);
  if (f.spk) tickSpikes(c, f, dt); if (f.whirl) tickWhirl(c, f, dt); if (f.rod) tickRod(c, f, dt);
  if (f.step5) { const q = f.step5; q.t += dt; C.fov = q.fov + 16 * Math.exp(-q.t * 9) * (1 - smooth(.3, .5, q.t)); if (q.t > .5) { C.fov = q.fov; f.step5 = null; } C.updateProjectionMatrix(); }
  if (f.fetch) {
    if (c.fetchT > t) { if (Math.random() < dt * 12) { const a = Math.random() * TAU, r = 1 + Math.random() * 1.6, p = C.position; c.sparks?.add(p.x + Math.cos(a) * r, p.y - 1.2 + Math.random(), p.z + Math.sin(a) * r, -Math.cos(a) * 2.4, .7, -Math.sin(a) * 2.4, { life: .45, size: .009, c: [2, 6, 7] }); } if ((f.fq -= dt) <= 0) { f.fq = .22; gather(c, f); } }
    else { f.fetch = 0; toast('Your sleeves have stopped crackling.', '', 2200); }
  }
  if (f.grow) { const q = f.grow, t0 = q.T; q.t += dt; const k = smooth(0, 1, clamp(q.t / 2.6)), n = Math.round(k * 26); if (n !== q.n) { q.n = n; if (!q.on && k > .04) { q.on = 1; q.g.visible = false; t0.gone = 0; } if (q.on) { t0.s = q.s * Math.max(.06, k); c.lod(true); } if (n % 6 === 0) sfx(n % 12 ? 'leaf' : 'wood', .5); } if (Math.random() < dt * 40) { const a = Math.random() * TAU, r = .4 + Math.random() * .7; c.sparks?.add(t0.x + Math.cos(a) * r, t0.y + Math.random() * 3 * k, t0.z + Math.sin(a) * r, 0, .8, 0, { life: .9, size: .013, c: [1.4, 3.6, .8] }); } if (q.t > 2.6) { t0.s = q.s; t0.gone = 0; if (t0.box) t0.box.off = 0; c.regrowth?.(t0, q.g); c.lod(true); f.grow = null; sfx('good'); toast(c.regrown > 1 ? 'There it stands again. That was the second one today.' : 'There it stands again, exactly as tall as it was.', 'good', 3200); } }
}
// Fetch: what is lying around, and what hardly holds on any more
function gather(c, f) {
  const p = c.w.pos, C = c.camera.position; let n = 0; const line = (x, y, z, k) => { for (let i = 0; i < 6; i++) { const q = i / 6; c.sparks?.add(lerp(x, C.x, q), lerp(y, C.y - .4, q), lerp(z, C.z, q), 0, 0, 0, { life: .15 + q * .25, size: .011, c: k }); } };
  const M = c.finds?.moss; if (M) for (let i = 0; i < M.length && n < 1; i++) { const q = M[i]; if (q.gone || Math.hypot(q[0] - p.x, q[2] - p.z) > 3.6 || Math.abs(q[1] - p.y) > 2) continue; c.finds.pluck(i); line(q[0], q[1] + .1, q[2], [1, 5, 4]); n++; }
  if (n < 1) for (const q of c.loose || []) { if (q.gone || !q.c || q.r < .045 || q.r > .19 || q.up || Math.abs(q.c.y - p.y) > 2 || Math.hypot(q.c.x - p.x, q.c.z - p.z) > 3.2 || c.d(q.c.x, q.c.y, q.c.z) > q.r) continue; q.hp = 0; c.crush(q, 0); line(q.c.x, q.c.y, q.c.z, [2, 6, 7]); n++; break; }
  for (const G of c.gems || []) { if (G.state || G.deep || G.heart || G.p.distanceTo(C) > 4) continue; if ((G.ex = c.open(G.p, .3)) > .44 || c.open(G.p, G.r * 1.1) > .66) { c.free(G); line(G.p.x, G.p.y, G.p.z, [3, 7, 8]); break; } } void f;
}
function running5(c, f) {
  const L = [], t = T(c || {}), s = (k, v) => L.push(`${SP[k].n}, ${Math.max(1, Math.ceil(v / 5) * 5)} s`); if (f?.ring) L.push(`${SP.ringf.n}, ${Math.ceil(f.ring.left)} s`); if (f?.rod) L.push(`${SP.rod.n}, ${Math.ceil(f.rod.left)} s`); if ((c?.fetchT || 0) > t) s('fetch', c.fetchT - t); const F = c?.beasts?.F, U = F && (F.o.once || F); if (U?.phx) L.push(SP.rise.n); return L;
}
return { wire5, DO5, tick5, running5 };
})();
const { DO5, tick5, running5, wire5 } = $cast5;

let G = null, FX = null, cd = 0, last = null; export const bind = g => { G = g; G.castNow = now; };
export const hooks = { cast: null }; // magic.js wants to know what you have cast in the round house
const where = () => { const c = G?.cur; return !c?.camera || G.busy ? null : G.mode === 'mine' || G.mode === 'forest' ? G.mode : G.mode === 'indoors' && home(c) ? 'round' : null; }, home = c => c?.def?.id === 'round' || c?.def?.id === 'round2';
// in the round house V casts whatever you have ready, out in the world only what has one of the four places
const ready = () => where() === 'round' ? (knows(S.mg.eq) ? S.mg.eq : 'kindle') : inHand();
let xh = 0; const numb = () => where() !== 'mine' || input.k.KeyX; /* down in the mine and in the dungeons the numbers belong to what is within reach (hotbar.js), and X has to be held down for a spell */ export const now = () => { const m = S?.mg; if (!m?.key || !where() || (where() === 'round' && !G.cur.magic)) return null; const k = ready(), s = SP[k]; return { k, n: s.n, v: Math.floor(m.mana), m: m.max, cost: price(k), more: slots().length > 1, x: where() === 'mine' ? 1 : 0, L: where() !== 'round' && slots().length > 1 ? slots().map((q, i) => [q, i + 3, q === k ? 1 : 0]) : [], on: FX ? [...running(G.cur, FX), ...running3(G.cur, FX), ...running5(G.cur, FX), ...running6(G.cur, FX)] : [] }; };
export const signOf = k => QU[k]?.sign || SP[k].sign || KSIGN; const KSIGN = [[-.02, -.86], [-.52, -.34], [-.30, .22], [.02, .90], [.20, .36], [.10, -.06], [.46, .10], [.52, -.40], [.06, -.60]];

// ---------- what it is drawn with: made once for every place ----------
const TX = {}, tex = (k, f, n = 128) => TX[k] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const glow = () => tex('glow', (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.10, 'rgba(255,255,255,.75)'); g.addColorStop(.32, 'rgba(255,255,255,.20)'); g.addColorStop(.7, 'rgba(255,255,255,.03)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });
export const signTex = k => tex('s_' + k, (x, n) => { const P = new THREE.CatmullRomCurve3(signOf(k).map(([a, b]) => V3(n / 2 + a * n * .38, n / 2 - b * n * .38, 0)), false, 'centripetal').getSpacedPoints(120); x.lineCap = x.lineJoin = 'round'; for (const [w, a] of [[26, .05], [16, .09], [9, .22], [4.5, 1]]) { x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = w; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); } }, 256);
const add = (map, o = {}) => new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, ...o });
function rig(c) {
  if (FX?.c === c) return FX; FX = { c, jobs: [], shots: [], fl: 0 }; const mk = (m, r) => { const s = new THREE.Sprite(m); s.visible = false; s.renderOrder = r; s.frustumCulled = false; c.scene.add(s); return s; };
  FX.sign = mk(add(null, { depthTest: false }), 30); FX.hand = mk(add(glow(), { depthTest: false }), 29); FX.g0 = mk(add(glow()), 8); FX.g1 = mk(add(glow()), 9); FX.pool = [0, 1, 2].map(() => [mk(add(glow()), 8), mk(add(glow()), 9)]); return FX;
}
act.flare = (c, P, R) => { const f = rig(c); f.flare = { t: 0, P, R, p: c.w.pos.clone(), had: new Set() }; sfx('ignite'); sfx('burst', .5); if (c.kick !== undefined) c.kick = Math.max(c.kick, .25); }; // every tenth blow (xact.js)
const dirOf = C => V3(0, 0, -1).applyQuaternion(C.quaternion), room = home, solid = (c, p) => typeof c.d === 'function' && (c.d(p.x, p.y, p.z) > 0 || (G.mode === 'forest' && p.y < c.floorY(p.x, p.y, p.z) + .03));
// how far you can see in a straight line
function ray(c, from, d, max) { const p = from.clone(); for (let t = 0; t < max; t += .15) { p.addScaledVector(d, .15); if (solid(c, p) || (room(c) && (Math.hypot(p.x, p.z) > 4.4 || p.y > 3.2 || p.y < .05))) return t; } return max; }
const clear = (c, a, b) => { const v = b.clone().sub(a), l = v.length(); return l < .8 || ray(c, a, v.multiplyScalar(1 / l), l - .5) >= l - .65; };
// Light for a spell is borrowed from the lamps that are furthest away, so that nothing has to be built anew while you play
const lightOf = (c, i) => c.spellL ? c.spellL[i] : c.castL || c.glim;

// ---------- the three spells ----------
export const wickNear = (c, max = 16, tight) => { const C = c.camera, d = dirOf(C); let b = null, bs = tight ?? (input.touch ? .945 : .966); for (const q of c.wicks || []) { if (q.on) continue; const v = q.p.clone().sub(C.position), l = v.length(); if (l > max) continue; const s = v.dot(d) / l + (l < 3 ? .04 : 0); if (s > bs && clear(c, C.position, q.p)) { bs = s; b = q; } } return b; };
const DO = {
  kindle(c, f) {
    const C = c.camera, w = wickNear(c); if (w) return () => { const a = hand(C), l = a.distanceTo(w.p); f.jobs.push({ t: 0, dur: .10 + l * .022, a, b: w.p, c: EL.ember.c, done: () => { w.on = 1; sfx('ignite', .8); w.light?.(c); } }); };
    if (c.snuffed) return () => { c.snuffed = 0; c.off = false; sfx('ignite'); toast('Your lamp is burning again.', 'good', 2600); };
    toast(room(c) ? 'There’s nothing there that you could light.' : 'There’s nothing there that you could light. Look at an old lamp that has gone out.', '', 3200); return null;
  },
  glimmer(c, f) {
    const g = f.gl, C = c.camera; if (g && g.left > 15) return () => { if (g.at) { g.at = null; sfx('chirp', .35); } else { const d = dirOf(C), l = ray(c, C.position, d, 28); g.at = C.position.clone().addScaledVector(d, Math.max(.6, l - .7)); sfx('chirp', .5); } return 0; };
    const life = awake.xp('xlamp') ? 1e9 : 240 * power('glimmer'); return () => { if (g) { g.left = life; return; } f.gl = { left: life, p: hand(C), at: null, t: 0 }; sfx('glint'); sfx('chirp', .5); };
  },
  bolt: (c, f) => shoot(c, f, 'bolt'), shard: (c, f) => shoot(c, f, 'shard'), ...DO2, ...DO3, ...DO5, ...DO6,
};

function shoot(c, f, k) {
    const C = c.camera, d = dirOf(C), a = hand(C), B = c.beasts; let to = C.position.clone().addScaledVector(d, Math.max(1.5, ray(c, C.position, d, 34))), bs = input.touch ? .975 : .992;
    if (B) for (const b of B.L) { if (!seen(b)) continue; const m = B.mid(b), v = m.clone().sub(C.position), l = v.length(); if (l > 22) continue; const s = v.dot(d) / l + (l < 4 ? .012 : 0); if (s > bs && clear(c, C.position, m)) { bs = s; to = m; } }
    if (c.boltTo && k === 'bolt') to = c.boltTo.clone(); return () => { const q = f.pool.find(p => !p.on) || f.pool[0], ice = k === 'shard'; q.on = 1; if (ice && !q[2]) { q[2] = splinter(); q[2].visible = false; c.scene.add(q[2]); } f.shots.push({ k, p: a, v: to.sub(a).normalize().multiplyScalar(ice ? 25 : 17), t: 0, q }); sfx(ice ? 'glint' : 'ignite'); sfx('swish', .7); if (c.kick !== undefined) c.kick = Math.max(c.kick, .12); };
}
const hand = C => V3(-.24, -.17, -.62).applyQuaternion(C.quaternion).add(C.position), foe = b => !b.gone && b.hp > 0 && !['dead', 'flee', 'tame', 'under', 'stand', 'chest'].includes(b.st), seen = b => foe(b) && !(b.st === 'hide' && b.up < .2);
export function cast() {
  const c = G.cur, m = S.mg; if (!m?.key) return false; if (!where()) { if (cd <= 0) { cd = 1.5; toast(G.mode === 'city' ? 'Not out here, where everybody can see it.' : 'There’s nothing to use it on in here.', '', 2600); } return false; } if (cd > 0 || (room(c) && !c.magic)) return false;
  const k = ready(), s = SP[k], f = rig(c); if (daily(k) && !room(c) && !left(k)) { cd = 1; sfx('dull'); toast(`${s.n} takes a whole night to come back to you. You can cast it again tomorrow.`, '', 3600); return false; } const fn = room(c) && !['kindle', 'glimmer', 'bolt', 'shard', 'spark', 'push'].includes(k) ? show(k, c) : DO[k](c, f); if (!fn) { cd = .5; return false; } if (m.mana < price(k) && !(k === 'glimmer' && f.gl?.left > 15)) { sfx('bad'); cd = .4; toast('You haven’t got enough mana for that.', 'bad', 2600); return false; }
  if (fn() !== 0) spend(price(k)); if (!room(c)) used(k); cd = s.cd * (sk('mquick') ? .67 : 1); if (sk('mtwin') && ['bolt', 'shard', 'spark', 'push'].includes(k) && !room(c) && (c.t || 0) - (f.tw ?? -99) > 25 && c.beasts?.L.some(b => seen(b))) { f.tw = c.t || 0; f.again = { k, t: .32 }; } f.fl = 1; f.k = k; if (c.beasts?.F) c.beasts.F.castT = (c.t || 0) + 8; hooks.cast?.(k, c); return true;
}
export function coat(dt, col) { const c = G.cur; if (!c?.scene || room(c) || !c.camera) return; coat3(c, rig(c), dt, col); }
// the same thing out of a bottle (pofx.js): it costs no mana, and you don't have to know the spell. sec: for how long
export function gulp(k, sec) { const c = G.cur; if (!where() || room(c)) return false; const f = rig(c), fn = DO[k](c, f); if (!fn) return false; fn(); if (k === 'rock' && f.rock) f.rock.left = sec; if (k === 'quiet') { f.quiet = sec; if (c.beasts) c.beasts.quiet = (c.t || 0) + sec; } return true; }
export function next() { const L = slots(), m = S.mg; if (!m || L.length < 2) return; take(L[(L.indexOf(ready()) + 1) % L.length]); }
export function take(k) { const m = S.mg; if (!k || m.eq === k) return; m.eq = k; sfx('tick'); changed('spell'); if (where()) toast(SP[k].n, '', 1400); }

function hit(c, b, B) { // a bolt has arrived
  const F = B.F, mid = B.mid(b), dz = b.st === 'dazed', shell = !(dz || b.st === 'rest' || !(b.stones?.length && (b.k === 'crab' || b.k === 'king')) && b.k !== 'beetle' && !b.hard), n = F.power(false) * 1.1 * power('bolt') * (dz ? 1.6 : shell ? .7 : 1) * fury(c) * (b.dim ?? 1) * (b.k === 'king' || b.boss || b.big ? .8 : 1);
  if (b.st === 'hide' || b.st === 'roam') B.wake(b); F.foe = b; b.seen = c.t; b.hp -= n * 1.3; b.jolt = 1; b.burnV = Math.max(b.burn > 0 ? b.burnV : 0, n * .1); b.burn = 3; sfx('burst', .7); sfx(b.flesh ? 'squelch' : 'thud', .7); B.spark(mid, 26, [9, 3.4, .7], 5); if (b.hp <= 0) { B.kill(b); gainMana(sk('mbound') ? 10 : 5); } else touch(c, b, 'ember', F.power(false));
}
fight.mana = n => gainMana(n);
gift.ok = () => !!G && (G.mode === 'mine' || G.mode === 'forest') && !G.busy && !G.cur.gift1 && heir('seal'); gift.use = () => { G.cur.gift1 = 1; }; gift.low = () => { const F = G && (G.mode === 'mine' || G.mode === 'forest') && G.cur.beasts?.F; return !!F && F.hp < F.max / 3 && heir('horse'); };
fight.heirs = () => Object.keys(S.hl?.own || {}).length; fight.rise = (m, p) => { rig(m).blast = { t: 0, p: m.w.pos.clone(), v: p }; }; // Phoenix: it works on the next floor, too
for (const w of [wire, wire3, wire5, wire6]) w({ dirOf: C => dirOf(C), hand: C => hand(C), ray: (...a) => ray(...a), clear: (...a) => clear(...a), foe: b => foe(b), seen: b => seen(b), room: c => room(c), lightOf: (...a) => lightOf(...a), gain: n => gainMana(n * (sk('mbound') ? 2 : 1)) });
const chips = (c, p) => { for (let i = 0; i < 20; i++) c.sparks?.add(p.x, p.y, p.z, (Math.random() - .5) * 3, Math.random() * 2.4, (Math.random() - .5) * 3, { life: .5 + Math.random() * .3, size: .016, c: [1.4, 3.2, 4.6], grav: 8 }); };
function burst(c, p) { for (let i = 0; i < 22; i++) c.sparks?.add(p.x, p.y, p.z, (Math.random() - .5) * 4, Math.random() * 3, (Math.random() - .5) * 4, { life: .5 + Math.random() * .3, size: .022, c: [8, 3, .6], grav: 7 }); }

// ---------- every frame ----------
let lastW = null;
export function tick(dt, busy) {
  const m = S?.mg; if (!m?.key) { hud.mana?.(null); if (FX) { if (FX.c !== G.cur) FX = null; else tick2(dt, FX.c, FX); } return; } { const h = S.hour; if (last !== null && h !== last) { let d = h - last; if (d < 0) d += 24; if (d < 12) gainMana(d * (G.mode === 'mine' ? .8 : 5)); } last = h; }
  cd = Math.max(0, cd - dt); const w = where(), c = G.cur; hud.mana?.(!busy && !input.touch ? now() : null); if (!busy && !G.busy) { if (input.hit.KeyX) xh = 1; for (let i = 0; i < 6; i++) if (input.hit['Digit' + (i + 3)] && where() && numb()) { xh = 0; if (slots()[i]) take(slots()[i]); } if (xh && !input.k.KeyX) { xh = 0; next(); } if (input.hit.KeyV) cast(); } if (w !== lastW) { if (w && w !== 'round' && !(lastW && lastW !== 'round') && sk('mres')) gainMana(20); lastW = w; } if (!w) { FX = null; return; } if (FX && FX.c !== c) { const g = FX.gl; FX = null; if (g) rig(c).gl = { ...g, at: null, p: c.camera.position.clone() }; } if (c.wicks?.some(q => !q.on && q.tell) && !busy) hint(c, dt); const f = FX; if (!f) return; const C = c.camera, t = c.t || 0; tick2(dt, c, f); tick3(dt, c, f); tick5(dt, c, f); tick6(dt, c, f); if (f.again && (f.again.t -= dt) <= 0) { const k = f.again.k; f.again = null; DO[k](c, f)?.(); }
  // the sign stands in the air in front of you for a moment
  if (f.fl > 0) { f.fl = Math.max(0, f.fl - dt * 2.1); const e = 1 - f.fl, s = f.sign; s.visible = f.fl > 0; if (s.material.map !== signTex(f.k)) { s.material.map = signTex(f.k); s.material.needsUpdate = true; } s.position.copy(V3(-.16, -.09, -.8).applyQuaternion(C.quaternion)).add(C.position); s.scale.setScalar(lerp(.20, .34, smooth(0, .8, e))); s.material.opacity = smooth(0, .12, e) * (1 - smooth(.35, 1, e)); s.material.color.setRGB(...EL[SP[f.k].el].c.map(v => v * 2.4)); f.hand.visible = f.fl > .5; f.hand.position.copy(hand(C)); f.hand.scale.setScalar(.34 * f.fl); f.hand.material.opacity = f.fl * .7; f.hand.material.color.copy(s.material.color); }
  for (const j of f.jobs) { j.t += dt; const k = clamp(j.t / j.dur); for (let i = 0; i < 4; i++) { const q = j.a.clone().lerp(j.b, clamp(k - Math.random() * .12)); c.sparks?.add(q.x, q.y, q.z, (Math.random() - .5) * .3, (Math.random() - .3) * .4, (Math.random() - .5) * .3, { life: .35, size: .016, c: [8, 3.4, .8] }); } if (k >= 1) { j.end = 1; j.done(); } } if (f.jobs.length) f.jobs = f.jobs.filter(j => !j.end);
  for (const s of f.shots) { s.t += dt; const n = 5, B = c.beasts; for (let i = 0; i < n && !s.end; i++) { s.p.addScaledVector(s.v, dt / n); if (B) for (const b of B.L) if (foe(b) && s.p.distanceTo(B.mid(b)) < Math.max(.5, (b.r || .4) + .3)) { s.k === 'shard' ? shardHit(c, b, B) : hit(c, b, B); s.end = 1; break; } if (!s.end && (solid(c, s.p) || s.t > 2 || (room(c) && Math.hypot(s.p.x, s.p.z) > 4.4))) { s.end = 1; if (s.k === 'shard') { chips(c, s.p); sfx('shatter', .5); } else { burst(c, s.p); sfx('burst', .4); } c.onBolt?.(s.p); } } if (s.k === 'shard') { const [o, i, m] = s.q, L = lightOf(c, 1); m.visible = o.visible = !s.end; i.visible = false; m.position.copy(s.p); m.lookAt(s.p.x + s.v.x, s.p.y + s.v.y, s.p.z + s.v.z); o.position.copy(s.p); o.scale.setScalar(.6); o.material.opacity = .6; o.material.color.setRGB(.3, .9, 1.9); c.sparks?.add(s.p.x, s.p.y, s.p.z, (Math.random() - .5) * .4, -.2, (Math.random() - .5) * .4, { life: .5, size: .012, c: [1.2, 2.8, 4.2] }); if (L) { L.position.copy(s.p); L.color.setHex(0x7fc8ff); L.intensity = s.end ? 0 : 9; f.lit1 = L; } if (s.end) s.q.on = 0; continue; } const [o, i] = s.q; o.visible = i.visible = !s.end; o.position.copy(s.p); i.position.copy(s.p); const k = .9 + .2 * Math.sin(s.t * 40); o.scale.setScalar(.95 * k); i.scale.setScalar(.30); o.material.opacity = .8; o.material.color.setRGB(2.4, .72, .12); i.material.opacity = 1; i.material.color.setRGB(6, 3.4, 1.4); for (let n = 0; n < 2; n++) c.sparks?.add(s.p.x, s.p.y, s.p.z, (Math.random() - .5) * .8, (Math.random() - .3) * .8, (Math.random() - .5) * .8, { life: .45, size: .02, c: [7, 2.4, .5], grav: 2 }); const L = lightOf(c, 1); if (L) { L.position.copy(s.p); L.color.setHex(0xff8a3c); L.intensity = s.end ? 0 : 13; f.lit1 = L; } if (s.end) s.q.on = 0; } if (f.shots.length) { f.shots = f.shots.filter(s => !s.end); if (!f.shots.length && f.lit1 && f.lit1 === c.castL) f.lit1.intensity = 0; }
  const g = f.gl; if (g) {
    g.t += dt; g.left -= dt; const d = dirOf(C), side = V3(1, 0, 0).applyQuaternion(C.quaternion), tg = g.at ? g.at.clone() : C.position.clone().addScaledVector(d, 1.25).addScaledVector(side, .62).add(V3(0, .34, 0)); if (!g.at) { const v = tg.clone().sub(C.position), l = v.length(); v.multiplyScalar(1 / l); tg.copy(C.position).addScaledVector(v, Math.min(l, Math.max(.35, ray(c, C.position, v, l + .3) - .2))); } tg.x += .10 * noise3(g.t * .7, 1, 0); tg.y += .09 * noise3(g.t * .8, 5, 0); tg.z += .10 * noise3(g.t * .7, 9, 0); const k = 1 - Math.exp(-(g.at ? 3.2 : 4.5) * dt); g.p.lerp(tg, k);
    const e = Math.min(1, g.t * 2.5) * smooth(0, 3, g.left) * (g.left < 12 ? .8 + .2 * Math.sin(g.t * 9) : 1), q = power('glimmer'), L = lightOf(c, 0); f.g0.visible = f.g1.visible = true; f.g0.position.copy(g.p); f.g1.position.copy(g.p); f.g0.scale.setScalar((g.at ? .9 : .42) * (.95 + .08 * Math.sin(g.t * 3.1))); f.g1.scale.setScalar(g.at ? .22 : .11); f.g0.material.color.setRGB(1.1, .92, .58); f.g1.material.color.setRGB(4, 3.6, 2.8); f.g0.material.opacity = .55 * e; f.g1.material.opacity = e; if (L) { L.position.copy(g.p); L.color.setHex(0xffe6b4); const far = 1 + .35 * awake.xp('xlamp'); L.intensity = (room(c) ? 5 : g.at ? 17 : 12) * q * e * far; L.distance = room(c) ? 9 : 17 * far; f.lit0 = L; } if (Math.random() < dt * 5) c.sparks?.add(g.p.x, g.p.y, g.p.z, (Math.random() - .5) * .2, -.08, (Math.random() - .5) * .2, { life: 1.1, size: .008, c: [3, 2.7, 1.8] });
    if (g.left <= 0) { f.gl = null; f.g0.visible = f.g1.visible = false; if (L) { L.intensity = 0; if (c.lamps) L.distance = 11; } toast('Your light has gone out.', '', 2400); }
  }
}
export const glim = () => FX?.gl || null;

// ---------- three old lamps on every trip down the mine that somebody forgot to light ----------
export function lamps(m, S1, hang) { const L = m.coldP; m.wicks = []; if (!L?.length) return; const r = RNG((m.o.seed || 1) * 7 + 5), n = L.length; for (let i = 0; i < 3 && n; i++) { const q = L[Math.min(n - 1, Math.floor((i + .15 + r() * .7) / 3 * n))]; if (!q || q.used) continue; q.used = 1; if (q.fr) S1.prop(q.fr, () => hang(S1, q.p, .34)); else hang(S1, q.p, .34); const w = { p: q.p, on: 0, tell: 1, light: c => lit(c, q.p) }; m.wicks.push(w); if (q.fr) q.fr.wick = w; } }
export function flames(m) { for (const w of m.wicks || []) { const f = new THREE.Mesh(FG ||= new THREE.SphereGeometry(.012, 8, 8).scale(1, 2.5, 1), FM ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 7, 2) })), h = new THREE.Sprite(add(glow(), { opacity: .5, color: new THREE.Color(.9, .4, .11) })); f.position.copy(w.p); h.position.copy(w.p); h.scale.setScalar(1.5); f.visible = h.visible = false; f.castShadow = false; m.scene.add(f, h); w.see = () => { f.visible = h.visible = true; }; w.hide = () => { f.visible = h.visible = false; }; } }
let FG = null, FM = null;
function lit(m, p) { const w = m.wicks.find(q => q.p === p); w.see?.(); m.lampP.push(p); const g = m.gemFor(m.depth(p), null, false); g.ct = Math.max(.4, Math.round(g.ct * 4) / 10); m.popGem(g, p.clone().add(V3(0, -.12, 0)), .15); const k = S.mg.lamps = (S.mg.lamps || 0) + 1; if (k === 1) toast('Something falls out of the lamp. Somebody has hidden a stone in there!', 'good', 5200); if (m.wicks.every(q => q.on)) { gainMana(10); sfx('quest'); toast('All the old lamps on this level are burning again. It gives you ten mana.', 'good', 5200); } }
let ht = 0; function hint(c, dt) { if ((ht -= dt) > 0 || (S.mg.lh || 0) > 2) return; ht = .5; const w = wickNear(c, 12, .90); if (!w || w.told) return; w.told = 1; S.mg.lh = (S.mg.lh || 0) + 1; toast(`There’s an old lamp up there that isn’t burning. ${input.touch ? 'Look at it and tap Kindle.' : 'Look at it and press V.'}`, '', 6000); }
void PI; void damp;
