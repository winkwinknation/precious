// The big ones that don't live in a dungeon: under the iron lid and out in the forest. Their bodies and the oldest of their blows are where they always were (beasts.js, wildlife.js,
// ashkin.js, murkkin.js, swarm.js, thornkin.js, chasmkin.js, mawkin.js). Here is everything they have learnt since: ten more blows each, chains, feints, and what changes when a third of them is gone.
// It also gives everybody outside the dungeons the same means that the dungeon ones have (husks.js): rings, runners, pools, rolling stones, and things that come up out of the floor. Those follow the ground, because out here it isn't flat.
import { THREE, V3, PI, TAU, clamp, lerp, smooth, noise3 } from './core.js';
import { Builder } from './world.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';
import { Beasts } from './beasts.js';
import * as Mv from './moves.js';
import { Brain, need } from './foekit.js';
import { skin } from './foes1.js';
import { bone } from './foes2.js';
import { sweep } from './foes3.js';

const S = Math.sin, C = Math.cos, rnd = Math.random, MV = Mv.MV, ang = a => Math.atan2(S(a), C(a));
const HUE = { king: [1.6, 2.8, 5], stag: [1.8, 3.6, .8], oldeel: [6, 2.2, .5], lighter: [.9, 3.2, 3.8], mother: [5, 2.6, .4], therose: [4.6, .7, 1.5], bellwether: [4.4, 3.2, 1.1], themaw: [4.4, .6, .5] };
const DUST = { king: [.4, .34, .28], stag: [.25, .19, .11], oldeel: [.37, .36, .35], lighter: [.34, .44, .45], mother: [.42, .31, .16], therose: [.30, .25, .20], bellwether: [.34, .32, .29], themaw: [.34, .12, .11] };
const hue = b => HUE[b?.k] || [3, 2.4, 1.2], dst = b => DUST[b?.k] || [.4, .34, .28];

// ---------- what comes up out of the ground ----------
const SP = {}, up8 = {
  king(b) { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = i ? .20 : 0, l = i ? .45 + .3 * Math.abs(S(i * 2.1)) : 1.15, g = new THREE.ConeGeometry(.085 + .02 * S(i), .22, 6).translate(0, l + .10, 0), q = new THREE.CylinderGeometry(.085 + .02 * S(i), .11, l, 6).translate(0, l / 2, 0), o = { rx: C(a) * r * 1.9, rz: -S(a) * r * 1.9, ry: 0, c: [.55, .72, 1] }; b.geo('crys8', q, S(a) * r, -.05, C(a) * r, o); b.geo('crys8', g, S(a) * r, -.05, C(a) * r, o); } },
  stag(b) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + .3, k = .7 + .4 * Math.abs(S(i * 1.9)); sweep(b, 'oak', [[S(a) * .42, -.10, C(a) * .42], [S(a) * .30, .35 * k, C(a) * .30], [S(a + .7) * .14, .85 * k, C(a + .7) * .14], [S(a + 1.6) * .10, 1.35 * k, C(a + 1.6) * .10]], v => lerp(.075, .012, v), [.42, .33, .22], { n: 16, k: 8 }); } },
  oldeel(b) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, r = i ? .24 : 0, l = i ? .55 : 1.1; sweep(b, 'kbone', [[S(a) * r, -.1, C(a) * r], [S(a) * r * 1.5, l * .5, C(a) * r * 1.5], [S(a) * r * 1.2, l, C(a) * r * 1.2]], v => lerp(.10, .008, v), [.12, .11, .11], { n: 12, k: 7 }); } },
  lighter(b) { for (let i = 0; i < 4; i++) { const a = i / 4 * TAU, k = .8 + .3 * S(i * 2); sweep(b, 'kskin', [[S(a) * .2, -.2, C(a) * .2], [S(a) * .34, .5 * k, C(a) * .34], [S(a + .6) * .22, 1.1 * k, C(a + .6) * .22], [S(a + 1.4) * .34, 1.45 * k, C(a + 1.4) * .34]], v => lerp(.07, .022, v), [.20, .25, .26], { n: 16, k: 8 }); b.geo('glow8', new THREE.SphereGeometry(.055, 12, 9), S(a + 1.4) * .34, 1.47 * k, C(a + 1.4) * .34); } },
  mother(b) { for (let i = 0; i < 3; i++) { const a = i / 3 * TAU, k = 1 - i * .18; sweep(b, 'kskin', [[S(a) * .16, -.2, C(a) * .16], [S(a) * .30, .45 * k, C(a) * .30], [S(a + 1) * .20, .95 * k, C(a + 1) * .20], [S(a + 2) * .10, 1.3 * k, C(a + 2) * .10]], v => lerp(.13, .02, v) * (1 + .08 * S(v * 40)), [.52, .31, .13], { n: 22, k: 10 }); } },
  therose(b) { for (let i = 0; i < 5; i++) { const a = i / 5 * TAU, k = .75 + .35 * Math.abs(S(i * 2.3)), P = v => [S(a + v * 1.3) * (.34 - .22 * v), v * 1.35 * k - .1, C(a + v * 1.3) * (.34 - .22 * v)]; sweep(b, 'oak', [P(0), P(.35), P(.7), P(1)], v => lerp(.05, .010, v), [.30, .34, .16], { n: 16, k: 8 }); for (let j = 1; j < 7; j++) { const p = P(j / 7.5); b.geo('kbone', new THREE.ConeGeometry(.016, .11, 6).translate(0, .05, 0), ...p, { rz: -S(a + j) * 1.4, rx: C(a + j) * 1.4, c: [.42, .12, .10] }); } } },
  bellwether(b) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU, r = i ? .23 : 0, l = i ? .45 + .3 * Math.abs(S(i * 1.7)) : 1.05, g = new THREE.ConeGeometry(.15, l, 5, 3).translate(0, l / 2, 0), P = g.attributes.position; for (let j = 0; j < P.count; j++) P.setX(j, P.getX(j) + .03 * noise3(P.getX(j) * 9 + i, P.getY(j) * 5, 1)); g.computeVertexNormals(); b.geo('kbone', g, S(a) * r, -.06, C(a) * r, { rx: C(a) * r * 1.5, rz: -S(a) * r * 1.5, c: [.22, .21, .19] }); } },
  themaw(b) { bone(); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, r = i ? .26 : 0, l = i ? .5 + .2 * S(i * 2) : 1.0; sweep(b, 'kbone', [[S(a) * r, -.1, C(a) * r], [S(a) * r * 1.25, l * .55, C(a) * r * 1.25], [S(a) * r * .9, l, C(a) * r * .9]], v => lerp(.085, .006, v), [.62, .55, .40], { n: 12, k: 8 }); } },
};
const MATS8 = () => { skin(); bone(); need('crys8', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .14, metalness: .05, emissive: 0x16305c, flatShading: true })); need('hot8', () => new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 1.7, .4) })); need('wick8', () => new THREE.MeshBasicMaterial({ color: new THREE.Color(4.6, 3.2, 1.2) })); need('glow8', () => new THREE.MeshBasicMaterial({ color: new THREE.Color(1.6, 4.4, 5) })); };
const spike = k => { const f = up8[k] ? k : 'bellwether'; if (!SP[f]) { MATS8(); const b = new Builder(), g = new THREE.Group(); up8[f](b); b.build(g); SP[f] = g; } return SP[f].clone(); };

// ---------- the ground under all of that ----------
const NR = 48, ground = (m, x, y, z) => { const h = m.floorY(x, y + .8, z); return Number.isFinite(h) ? h : y; };
const nosee = (m, x, y, z) => m.d(x, y + .45, z) > -.05;
const stoneG = () => { const g = new THREE.IcosahedronGeometry(.44, 3), P = g.attributes.position, v = V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const e = 1 + .16 * noise3(v.x * 3.1, v.y * 3.1, v.z * 3.1) + .05 * noise3(v.x * 9, v.y * 9, v.z * 9); P.setXYZ(i, v.x * e, v.y * e, v.z * e); } g.computeVertexNormals(); return g; };
let sG = null, dG = null; const sM = {};

Object.assign(Beasts.prototype, {
  // a ring that runs outwards over the ground
  ring(x, y, z, hit, o = {}) {
    const m = this.m, by = this.src, c = hue(by), n = (NR + 1) * 3, g = new THREE.BufferGeometry(), I = []; for (let i = 0; i < NR; i++) for (let j = 0; j < 2; j++) { const a = i * 3 + j; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); }
    g.setIndex(I); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); const M = new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), e = new THREE.Mesh(g, M); e.frustumCulled = false; e.visible = false; m.scene.add(e);
    (this.waves ||= []).push({ g: e, M, x, y, z, r: .5, hit, v: o.v || 5.2, max: o.max || 7.5, t: -(o.wait || 0), by, c, h: new Float32Array(NR).fill(y), no: new Uint8Array(NR), n: 0 });
  },
  // a stone that rolls straight on
  roll(b, a, hit) { const m = this.m, c = dst(b), s = b.s || 1, x = b.p.x + S(a) * (b.r + .5), z = b.p.z + C(a) * (b.r + .5), g = new THREE.Mesh(sG ||= stoneG(), sM[b.k] ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(...c).multiplyScalar(.9), roughness: .94 })), q = new THREE.Group(); g.castShadow = true; q.add(g); q.rotation.y = a; q.position.set(x, b.p.y + .44, z); m.scene.add(q); (this.rolls ||= []).push({ g: q, o: g, a, v: 6.2 + .15 * s, hit, by: b, t: 0, c }); sfx('rumble'); },
  // under your feet, one where you are, one where you are going, and the others round about. The ground moves first
  root_(n, hit) {
    const m = this.m, p = m.w.pos, v = m.w.vel, by = this.src, c = hue(by); for (let i = 0; i < n; i++) { const a = rnd() * TAU, d = i ? 1.1 + rnd() * 1.6 : 0, x = p.x + (i === 1 ? v.x * .7 : S(a) * d), z = p.z + (i === 1 ? v.z * .7 : C(a) * d), y = ground(m, x, p.y, z); if (Math.abs(y - p.y) > .9 || nosee(m, x, y, z) || Math.hypot(x - by.p.x, z - by.p.z) < by.r + .5) continue;
      const M = new THREE.MeshBasicMaterial({ color: new THREE.Color(...c).multiplyScalar(.3), transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), g = new THREE.Mesh(lay(m, x, y, z, .74, .52), M); g.position.set(x, y + .07 + i * .004, z); m.scene.add(g); (this.thorn ||= []).push({ g, M, x, y, z, t: -.16 * i, hit, by, o: null }); } sfx('rumble');
  },
  // something hot, wet or sticky, and the patch that it leaves behind
  gob(b, a, v, hit) {
    const m = this.m, c = hue(b), s = new THREE.Mesh(dG ||= new THREE.SphereGeometry(.13, 14, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c) })), p = this.mid(b); s.position.copy(p); m.scene.add(s); const q = { m: s, v: V3(S(a) * v, 2.4, C(a) * v), life: 3, from: b, hit, c: c.map(x => x * .7), g: 6 };
    q.end = e => { s.material.dispose(); const y = ground(m, e.x, e.y, e.z); if (Math.abs(y - e.y) > 1.4 || (this.burns ||= []).length > 8) return; const M = new THREE.MeshBasicMaterial({ color: new THREE.Color(...c).multiplyScalar(.28), transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }), g = new THREE.Mesh(lay(m, e.x, y, e.z, .66, 0), M); g.position.set(e.x, y + .03 + this.burns.length * .003, e.z); m.scene.add(g); this.burns.push({ g, M, t: 0, life: 4.6, r: .66, hit: hit * .35, c, by: b }); }; this.shots.push(q);
  },
  streak: Brain.streak,

  // what is still on its way
  field9(dt) {
    const m = this.m, w = m.w, U = w.pos, F = this.F;
    if (this.waves?.length) this.waves = this.waves.filter(q => {
      q.t += dt; q.g.visible = q.t > 0; if (q.t <= 0) return true; if (!q.on) { q.on = 1; sfx('boom2'); m.kick = Math.max(m.kick || 0, .8); } q.r += q.v * dt; const k = q.r / q.max, P = q.g.geometry.attributes.position, K = q.g.geometry.attributes.color, hh = .46 * (1 - k * .5); q.n = (q.n + 1) % 2;
      for (let i = q.n; i < NR; i += 2) { if (q.no[i]) { q.h[i] = q.h[(i + (q.no[(i + 1) % NR] ? NR - 1 : 1)) % NR]; continue; } const a = i / NR * TAU, x = q.x + S(a) * q.r, z = q.z + C(a) * q.r, y = ground(m, x, q.h[i], z); if (Math.abs(y - q.h[i]) > .8 || nosee(m, x, y, z)) { q.no[i] = 1; continue; } q.h[i] = y + q.v * dt * .5 * (q.g0?.[i] || 0); if (q.y0) (q.g0 ||= new Float32Array(NR))[i] = clamp((y - q.y0[i]) / (q.v * dt * 2), -.8, .8); (q.y0 ||= new Float32Array(NR).fill(q.y))[i] = y; }
      for (let i = 0; i <= NR; i++) { const j = i % NR, a = i / NR * TAU, s = S(a), c = C(a), y = q.h[j] + .02, f = q.no[j] ? 0 : 1 - k * k; [[q.r - .34, y + .05, 0], [q.r, y + .04, 1], [q.r + .03, y + hh, 0]].forEach(([r, h, l], e) => { const n = i * 3 + e; P.setXYZ(n, q.x + s * r, h + .05, q.z + c * r); K.setXYZ(n, q.c[0] * l * f * .5, q.c[1] * l * f * .5, q.c[2] * l * f * .5); }); } P.needsUpdate = K.needsUpdate = true;
      for (let i = 0; i < 3; i++) { const j = Math.floor(rnd() * NR), a = j / NR * TAU; if (!q.no[j]) m.sparks.add(q.x + S(a) * q.r, q.h[j] + .06, q.z + C(a) * q.r, 0, 1 + rnd(), 0, { life: .4, size: .025, c: q.c }); }
      const d = Math.hypot(U.x - q.x, U.z - q.z), j = ((Math.round(Math.atan2(U.x - q.x, U.z - q.z) / TAU * NR) % NR) + NR) % NR; if (!q.done && !q.no[j] && Math.abs(d - q.r) < .34 && Math.abs(U.y - q.h[j]) < .42 && w.ground !== false) { q.done = 1; F.hurt(q.hit, V3(q.x, 0, q.z), .8, q.by); }
      if (q.r > q.max) { m.scene.remove(q.g); q.g.geometry.dispose(); q.M.dispose(); return false; } return true;
    });
    if (this.rolls?.length) this.rolls = this.rolls.filter(q => {
      q.t += dt; const p = q.g.position, x = p.x + S(q.a) * q.v * dt, z = p.z + C(q.a) * q.v * dt, y = ground(m, x, p.y - .44, z), fall = y < p.y - .44 - .7; if (nosee(m, x, p.y - .3, z) || q.t > 4 || fall) { for (let i = 0; i < 10; i++) m.dust.add(p.x, p.y, p.z, (rnd() - .5) * 2.4, rnd() * 1.6, (rnd() - .5) * 2.4, { life: .9, size: .14, size1: .6, c: q.c, a: .35, drag: 2 }); this.spark(p, 14, [5, 4, 2], 4); sfx('boom2'); sfx('rubble', .6); m.kick = Math.max(m.kick || 0, .5); m.scene.remove(q.g); return false; }
      p.set(x, y + .44, z); q.o.rotation.x += q.v / .44 * dt; if (rnd() < dt * 16) m.dust.add(x, y + .05, z, 0, .4, 0, { life: .7, size: .1, size1: .4, c: q.c, a: .25, drag: 2 }); if (!q.done && Math.hypot(U.x - x, U.z - z) < .72 && Math.abs(U.y - y) < .7) { q.done = 1; F.hurt(q.hit, V3(x - S(q.a), 0, z - C(q.a)), 1.3, q.by); } return true;
    });
    if (this.thorn?.length) this.thorn = this.thorn.filter(q => {
      q.t += dt; if (q.t < 0) return true; const T = .78, e = q.t - T; if (e < 0) { const k = q.t / T; q.M.opacity = .25 + .75 * k; q.g.scale.setScalar(1.12 - .12 * k); if (rnd() < dt * 26) m.dust.add(q.x + (rnd() - .5) * .9, q.y + .04, q.z + (rnd() - .5) * .9, 0, .6 + k, 0, { life: .5, size: .05, size1: .2, c: dst(q.by), a: .5 }); return true; }
      if (!q.o) { q.o = spike(q.by?.k); q.o.position.set(q.x, q.y - .03, q.z); q.o.rotation.y = rnd() * TAU; m.scene.add(q.o); q.g.visible = false; sfx(q.by?.k === 'king' ? 'glint' : q.by?.k === 'lighter' ? 'splash' : 'crack'); sfx('boom2'); m.kick = Math.max(m.kick || 0, .5); for (let i = 0; i < 12; i++) { const a = rnd() * TAU; m.dust.add(q.x, q.y + .1, q.z, C(a) * 1.6, 1.4 + rnd() * 1.4, S(a) * 1.6, { life: .7, size: .07, size1: .3, c: dst(q.by), a: .5, grav: 5 }); } if (Math.hypot(U.x - q.x, U.z - q.z) < .85 && Math.abs(U.y - q.y) < .8) F.hurt(q.hit, V3(q.x, 0, q.z), 1.1, q.by); }
      const k = smooth(0, .1, e) * smooth(1.7, 1.2, e); q.o.scale.set(.8 + .2 * k, Math.max(.01, k), .8 + .2 * k); if (e > 1.72) { m.scene.remove(q.o); m.scene.remove(q.g); q.g.geometry.dispose(); q.M.dispose(); return false; } return true;
    });
    if (this.burns?.length) this.burns = this.burns.filter(q => { q.t += dt; const k = smooth(0, .2, q.t) * smooth(q.life, q.life - .8, q.t), p = q.g.position; q.g.scale.setScalar(.01 + k); q.M.opacity = .55 + .25 * S(q.t * 7); if (rnd() < dt * 16 * k) m.sparks.add(p.x + (rnd() - .5) * q.r, p.y + .05, p.z + (rnd() - .5) * q.r, 0, .6 + rnd(), 0, { life: .7, size: .02, c: q.c }); if (k > .5 && Math.hypot(U.x - p.x, U.z - p.z) < q.r * .85 && Math.abs(U.y - p.y) < .5 && w.ground !== false && m.t > (this.bT || 0)) { this.bT = m.t + .7; F.hurt(q.hit, null, 0, q.by); } if (q.t > q.life) { m.scene.remove(q.g); q.g.geometry.dispose(); q.M.dispose(); return false; } return true; });
    if (this.strk?.length) { for (const s of this.strk) { s.y = ground(m, s.x, s.y, s.z); s.g.position.y = s.y - .3; } Brain.extra.call(this, dt); }
  },
  // when it leaves off, or you do
  clear9() { const m = this.m; for (const k of ['waves', 'rolls', 'thorn', 'burns', 'strk']) { for (const q of this[k] || []) { m.scene.remove(q.g); if (q.o?.isGroup) m.scene.remove(q.o); } this[k] = []; } },

  // ---------- a third of it is gone ----------
  lord9(b) { if (!WILD[b.k]) return; const sh = SHOT8[b.k]; if (sh && !b.shot) { b.shot = sh; b.shotC ||= hue(b).map(x => x * .7); } b.lord9 = 1; b.phase = 1; b.f0 = b.fast || 1; const l = WILD[b.k].life || 1; b.max *= l; b.hp *= l; },
  grow9(b) {
    if (b.phase > 1 && b.hp > b.max * .98) { b.phase = 1; b.fast = b.f0; b.fc9 = 0; } if (b.phase > 2 || b.hp <= 0 || b.hp > b.max * (b.phase > 1 ? .33 : .66) || b.bud || b.mv || !QUIET.has(b.st) || this.F.out) return; const W = WILD[b.k], n = ++b.phase, m = this.m; b.fast = (b.fast || 1) * 1.07; b.fc9 = W.at[n - 2]; b.wait = Math.min(b.wait || 0, .2); sfx(W.snd); m.kick = Math.max(m.kick || 0, .8); this.spark(this.mid(b), 30, hue(b), 5); toast(W.say[n - 2], 'bad', 4200);
  },
});
// what they throw, spit or shake off. All of them point upwards, because that is the way they fly
const pack = (k, f) => () => { if (!SP['s' + k]) { MATS8(); const b = new Builder(), g = new THREE.Group(); f(b); b.build(g); SP['s' + k] = g; } return SP['s' + k].clone(); };
const SHOT8 = {
  oldeel: pack('oldeel', b => { const g = new THREE.IcosahedronGeometry(.10, 2), P = g.attributes.position, v = V3(); for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); const e = 1 + .25 * noise3(v.x * 14, v.y * 14, v.z * 14); P.setXYZ(i, v.x * e, v.y * e * 1.3, v.z * e); } g.computeVertexNormals(); b.geo('hot8', g, 0, 0, 0); }),
  lighter: pack('lighter', b => { b.geo('wick8', new THREE.SphereGeometry(.085, 16, 12), 0, .02, 0, { s: [1, 1.35, 1] }); sweep(b, 'kskin', [[0, -.05, 0], [.03, -.16, .01], [-.02, -.28, 0]], v => lerp(.022, .006, v), [.20, .25, .26], { n: 10, k: 7 }); }),
  mother: pack('mother', b => { for (let i = 0; i < 5; i++) b.geo('kskin', new THREE.SphereGeometry(.062 - .006 * Math.abs(i - 1.5), 14, 10), .012 * S(i * 2), .10 - i * .055, 0, { s: [1, .75, 1], c: i ? [.30, .22, .12] : [.20, .08, .03] }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; b.geo('kbone', new THREE.ConeGeometry(.010, .06, 6).translate(0, .03, 0), S(a) * .028, .13, C(a) * .028, { rx: C(a) * .35, rz: -S(a) * .35, c: [.22, .16, .08] }); } }),
  themaw: pack('themaw', b => { sweep(b, 'kbone', [[0, -.16, 0], [.012, 0, 0], [0, .20, .02]], v => lerp(.052, .005, v * v), [.26, .22, .15], { n: 14, k: 10 }); b.geo('kskin', new THREE.SphereGeometry(.05, 12, 9), 0, -.16, 0, { s: [1, .6, 1], c: [.34, .08, .07] }); }),
};
const QUIET = new Set(['circle', 'rest', 'act', 'come', 'under']);
// a ring, or a disc, that lies on the ground the way the ground is
function lay(m, x, y, z, R, r0) { const N = 28, P = [], I = []; for (let i = 0; i <= N; i++) { const a = i / N * TAU, s = S(a), c = C(a); for (const r of [r0, R]) { const px = s * r, pz = c * r; P.push(px, clamp(ground(m, x + px, y, z + pz) - y, -.3, .3), pz); } if (i < N) { const a0 = i * 2; I.push(a0, a0 + 1, a0 + 2, a0 + 2, a0 + 1, a0 + 3); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setIndex(I); return g; }

// ---------- a blow that is wherever its head is ----------
Mv.SHAPES.head8 = (B, b, e, len, M, c, dt) => { void dt; if (b.hitDone || e < .42) return; b.hitDone = 1; const U = B.m.w.pos, x = b.p.x + b.hd.x, z = b.p.z + b.hd.z; sfx('thud'); B.m.kick = Math.max(B.m.kick || 0, .6); B.splash?.(V3(x, b.p.y, z), 20); if (Math.hypot(U.x - x, U.z - z) < M.reach && Math.abs(U.y + .5 - b.p.y - b.hd.y) < 1.7) B.F.hurt(b.hit * (M.hit || 1), b.p, M.push || 1.4, b); void c; };

// what they leave behind: a piece (heirs.js), and something for the enchanting table (herbs.js). halls.js hands it over
export const W8 = { down: null, of: { king: ['king8', 'kingchalk'], stag: ['stag8', 'oldvelvet'], mother: ['moth8', 'blackhoney'], oldeel: ['eel8', 'ashscale'], lighter: ['light8', 'wickfat'], therose: ['rose8', 'roseoil'], bellwether: ['bell8', 'bellrust'], themaw: ['maw8', 'mawpearl'] } };

// ---------- who they are ----------
export const WILD = {
  king: { snd: 'rumble', life: 3.4, at: ['grow', 'quake'], say: ['It shakes itself, and stones grow out of the floor wherever a leg comes down.', 'There is a crack right across its shell. It’s much quicker without the weight.'] },
  stag: { snd: 'bellow', life: 2, at: ['rooted', 'wave'], say: ['He puts his head down and bellows, and the ground under you answers.', 'He isn’t running away. He is only making more room.'] },
  oldeel: { snd: 'shriek', life: 1.45, at: ['geyser', 'heat'], say: ['The ash has begun to boil.', 'Something is glowing between its scales now, all the way down.'] },
  lighter: { snd: 'shriek', life: 1.9, at: ['drops', 'flood'], say: ['One of its lamps goes out for good. The others get brighter.', 'All of the water in the cave leans towards it.'] },
  mother: { snd: 'shriek', life: 2, at: ['below', 'heave'], say: ['Something is moving underneath the wax.', 'She pulls the whole nest up behind her.'] },
  therose: { snd: 'creak', life: 1.15, at: ['row', 'leaf'], say: ['Its roots have let go of the wall. They have noticed where you are.', 'It’s losing its petals, and every one of them has an edge.'] },
  bellwether: { snd: 'bell', life: 1.35, at: ['fall', 'quake'], say: ['He rings, and a piece of the ceiling comes loose.', 'The bell has a crack in it. He doesn’t seem to mind.'] },
  themaw: { snd: 'roar', life: 1.3, at: ['teeth', 'beat'], say: ['There are teeth in the floor as well. There probably always were.', 'You can hear its heart now. It’s behind you.'] },
};
const add = (k, L) => { Object.assign(MV[k], L); }, link = (k, id, o) => Object.assign(MV[k][id], o);

link('king', 'hook', { nx: 'hook2', nxc: .6 }); link('king', 'rush', { fe: .3, r: [2.4, 8.5] });
add('king', {
  hook2: { n: 'The other claw', a: 'guard', t: [.34, .42], reach: 2.8, ang: 1.15, run: 3, len: .28, rest: 1, nx: 'clap', nxp: 2, nxc: .5, body: { y: -.8, b: .2 }, go: { y: .7 }, pose: { arm: .7, open: .5 }, goPose: { arm: .6, open: 1, lunge: 1 }, how: 'It turns to the other side at once. It has two of them, after all.' },
  clap: { n: 'Both claws', a: 'step', w: 2.2, r: [0, 3.6], t: [.62, .46], reach: 3.0, ang: .75, run: 2.6, len: .3, rest: 1.2, hit: 1.25, push: 1.6, fe: .3, snd: 'snap2', body: { b: .35, p: -.2 }, go: { p: .1 }, pose: { arm: 1.2, open: 1, up: 1.1 }, goPose: { arm: .5, open: 0, lunge: 1 }, how: 'It lifts both claws, and holds them far apart.' },
  whirl: { n: 'Round and round', a: 'back', w: 2, r: [0, 3.4], t: [.6, .55], sh: 'around', reach: 3.4, spin: 11, len: .55, rest: 1.3, push: 1.8, cd: 7, snd: 'gust', pose: { arm: 1, open: 1, up: .6 }, goPose: { arm: 1.2, up: .9, open: .4 }, how: 'It stretches both claws out to the sides and pulls in its legs.' },
  grow: { n: 'Stones out of the floor', a: 'step', w: 2.2, r: [1.5, 8.9], t: [.7, .5], sh: 'rain', num: 3, len: .5, rest: 1.1, hit: .8, cd: 9, snd: 'rumble', pose: { arm: 0, open: .1, low: 1, up: .45 }, goPose: { up: .9, arm: .5 }, how: 'It presses its belly against the floor. Keep moving.' },
  dig: { n: 'A rock that comes nearer', a: 'step', w: 2.4, ph: 2, r: [2.2, 8.9], t: [.7, .5], sh: 'pounce', reach: 2.1, lift: .25, len: .8, rest: 1.4, hit: 1.25, maxd: 7, cd: 8, snd: 'rubble', pose: { up: 0, arm: 0, open: 0, low: 1 }, goPose: { up: .05, arm: 0, open: 0 }, how: 'It folds up its legs until it looks like a stone again. Stones don’t slide.' },
  pebble: { n: 'It throws a stone', a: 'step', w: 2, r: [3.2, 8.9], t: [.55, .46], sh: 'stone', num: 1, len: .4, rest: 1, hit: .9, cd: 5, snd: 'rubble', pose: { arm: .9, open: 0, up: .8 }, goPose: { arm: .4, open: 1, lunge: .8 }, how: 'One claw shuts round something on the floor.' },
  quake: { n: 'With its whole weight', a: 'step', w: 2, ph: 2, r: [0, 7], t: [.7, .5], sh: 'rings', num: 1, more: 3, max: 8, len: .5, rest: 1.25, hit: .7, cd: 8, pose: { up: 1.35, arm: .8, open: .2 }, goPose: { up: .3, arm: .1 }, how: 'It stands on the tips of all its legs. Jump when the ring gets to you.' },
  kick: { n: 'The back legs', a: 'guard', back: 1, w: 5, r: [0, 3], t: [.36, .46], sh: 'around', reach: 2.7, len: .34, rest: .95, push: 1.8, pose: { up: 1.1, low: .4 }, goPose: { up: .7 }, how: 'You’re behind it, and its back legs begin to feel about for you.' },
  sip: { n: 'It has seen the bottle', a: 'step', drink: 1, w: 1.2, r: [2, 8.9], t: [.24, .46], sh: 'streak', v: 10, wd: 1.1, len: .4, rest: 1, hit: .85, c: [1.6, 2.6, 4], dc: [.4, .36, .32], snd: 'rubble', pose: { arm: 1, open: 0 }, goPose: { arm: .2, lunge: .8 }, how: 'You take a sip, and it slams one claw into the floor.' },
});

link('stag', 'toss', { nx: 'sweep', nxc: .5 }); link('stag', 'sweep', { nx: 'quick', nxp: 2, nxc: .5 });
add('stag', {
  quick: { n: 'A short one', a: 'hit', w: 2.4, r: [0, 3], t: [.26, .48], reach: 2.5, ang: .8, run: 3, len: .26, rest: .9, pose: { low: .8 }, goPose: { low: .2, arm: .3, lunge: .8 }, how: 'He only nods.' },
  again: { n: 'And back again', a: 'step', w: 2.4, ph: 2, r: [3, 13], t: [.4, .5], reach: 1.9, ang: 1, run: 10, len: 1.05, cont: 1, rest: 1.25, hit: 1.1, push: 1.9, shake: 1, nx: 'again', nxp: 3, nxc: .45, nxr: 13, cd: 4, snd: 'charge', body: { b: .3 }, pose: { low: 1 }, goPose: { low: 1 }, how: 'He turns round on the spot, with his head still down.' },
  bound: { n: 'Right over it', a: 'step', w: 2.2, r: [3, 9.5], t: [.6, .48], sh: 'pounce', reach: 2.2, lift: 1.9, len: .8, rest: 1.25, hit: 1.2, maxd: 9, cd: 6, snd: 'gust', body: { l: -.12 }, pose: { low: .4, arm: .1 }, goPose: { arm: .9, low: 0 }, how: 'His back legs bend. He’s going to land where you are now.' },
  rooted: { n: 'What he is standing on', a: 'step', w: 2.2, ph: 2, r: [1.5, 12], t: [.75, .5], sh: 'rain', num: 4, len: .5, rest: 1.15, hit: .8, cd: 9, snd: 'bellow', pose: { low: -.1, arm: .5, open: .9 }, goPose: { arm: 0, open: .9, low: .3 }, how: 'He lifts his head and bellows, and the leaves on the ground begin to move.' },
  call: { n: 'The call', a: 'back', w: 1.8, r: [0, 4.6], t: [.8, .6], sh: 'around', reach: 4.5, len: .45, rest: 1.3, hit: .85, push: 2.6, cd: 10, snd: 'bellow', pose: { open: 1, low: -.2, arm: .2 }, goPose: { open: 1, low: .1 }, how: 'He takes a breath that doesn’t seem to end.' },
  drum: { n: 'Hoof after hoof', a: 'guard', w: 2.2, r: [0, 3.4], t: [.5, .46], sh: 'flurry', at: [.15, .45, .78], reach: 2.7, ang: .9, run: 3, len: 1.0, rest: 1.25, hit: .5, cd: 5, snd: 'thud', pose: { arm: 1 }, goPose: { arm: .45, lunge: .6 }, how: 'He goes up a little way and stays there. Three blows, and he comes after you.' },
  hind: { n: 'Hind legs', a: 'guard', back: 1, w: 5, r: [0, 3.2], t: [.36, .46], sh: 'around', reach: 2.8, len: .34, rest: 1, push: 2.4, body: { p: .12 }, go: { p: .3 }, pose: { low: .8 }, goPose: { low: 1 }, how: 'You’re behind him. Nobody should ever stand behind him.' },
  wave: { n: 'A crack in the ground', a: 'step', w: 2.2, ph: 3, r: [2, 13], t: [.55, .48], sh: 'streak', num: 3, wide: .45, v: 11, wd: 1.1, len: .45, rest: 1.2, hit: .85, cd: 7, c: [1.6, 3.2, .8], dc: [.26, .2, .12], snd: 'timber', pose: { arm: 1.2 }, goPose: { arm: 0, lunge: .8 }, how: 'He goes up on his back legs, with his front hooves together.' },
  sip: { n: 'No picnics', a: 'step', drink: 1, w: 1.2, r: [2, 13], t: [.24, .46], sh: 'streak', v: 12, wd: 1.1, len: .4, rest: 1, hit: .85, c: [1.6, 3.2, .8], dc: [.26, .2, .12], snd: 'thud', pose: { arm: .7 }, goPose: { arm: 0 }, how: 'You take a sip, and he stamps on the ground.' },
});

const near8 = (B, b) => b.goal && Math.hypot(B.m.w.pos.x - b.p.x, B.m.w.pos.z - b.p.z) < 3.4;
add('oldeel', {
  snap8: { n: 'From the side', a: 'guard', w: 2.8, r: [0, 9], if: near8, t: [.46, .46], reach: 3.3, ang: 1.2, len: .32, rest: 1.15, nx: 'back8', nxc: .55, snd: 'gnash', body: { y: .9 }, go: { y: -.7 }, pose: { up: .95, open: .5, bite: 0 }, goPose: { up: .7, open: .1, bite: 1 }, how: 'Its neck bends to one side, and its mouth is only half open.' },
  back8: { n: 'And the other way', a: 'guard', t: [.32, .44], reach: 3.3, ang: 1.3, len: .30, rest: 1.25, nx: 'tower', nxp: 3, nxc: .5, snd: 'gnash', body: { y: -.9 }, go: { y: .7 }, pose: { up: .95, open: .7, bite: 0 }, goPose: { up: .7, open: .1, bite: 1 }, how: 'It doesn’t go down again. It’s still up, and leans the other way.' },
  tower: { n: 'As high as it goes', a: 'step', w: 2.6, r: [0, 9], if: near8, t: [.72, .48], reach: 3.6, ang: .5, len: .32, rest: 1.45, hit: 1.25, push: 1.8, fe: .3, snd: 'boom2', body: { b: .35, l: .2 }, go: { b: -.3 }, pose: { up: 1.25, open: .2, bite: 0 }, goPose: { up: .3, open: .2, bite: 1 }, how: 'It stands straight up, and there is always more of it.' },
  geyser: { n: 'Under the ash', a: 'step', w: 2.4, r: [0, 10], t: [.7, .5], sh: 'rain', num: 4, len: .5, rest: 1.2, hit: .8, cd: 8, snd: 'rumble', pose: { up: .4, open: .1 }, goPose: { up: .7, open: .9 }, how: 'It goes halfway down and shakes. The ash begins to jump. Keep moving.' },
  spit: { n: 'Cinders', a: 'step', w: 2.4, r: [3.2, 10], t: [.55, .46], sh: 'shots', fan: 3, len: .34, rest: 1.1, hit: .6, cd: 4, snd: 'burst', pose: { up: 1, open: .1 }, goPose: { up: .9, open: 1.1 }, how: 'It has something in its mouth, and you can see it glowing through its cheeks.' },
  wave: { n: 'It swims towards you', a: 'step', w: 2.4, r: [3.2, 10], t: [.6, .48], sh: 'streak', num: 1, more: 2, wide: .4, v: 9, wd: 1.4, len: .5, rest: 1.2, hit: .9, cd: 5, c: [3.4, 1.4, .4], dc: [.37, .36, .35], snd: 'slither', pose: { up: .15, open: 0 }, goPose: { up: .5, open: .6 }, how: 'It pushes its head into the ash, and the ash piles up in front of it.' },
  heat: { n: 'What it breathes', a: 'back', w: 2.4, ph: 2, r: [0, 9], if: near8, t: [.75, .52], sh: 'cone', reach: 4.6, ang: .5, num: 4, fire: 1, turn: .55, len: 1.1, rest: 1.5, hit: .5, cd: 9, y: .9, snd: 'steam', pose: { up: 1, open: .1, bite: 0 }, goPose: { up: .8, open: 1.1, bite: .35 }, how: 'It draws in the air, and the gills on its neck stand up. Get out of the way, or get behind it.' },
  coil: { n: 'All the way round you', a: 'step', w: 2.2, ph: 2, r: [0, 9], if: near8, t: [.7, .5], sh: 'rings', num: 2, gap: .7, more: 3, max: 7.5, len: .5, rest: 1.35, hit: .65, cd: 9, spin: 7, snd2: 'boom2', pose: { up: .5, open: .2 }, goPose: { up: .3, open: .6 }, how: 'It begins to turn round and round. Jump, and jump again.' },
  hold: { n: 'It swallows', a: 'step', w: 2.2, ph: 2, r: [0, 9], if: near8, t: [.62, .5], sh: 'grab', reach: 3.0, ang: .7, hold: 1.0, len: .6, rest: 1.4, hit: 1.1, cd: 12, snd: 'gnash', snd2: 'gurgle', pose: { up: .8, open: 1.2, bite: 0 }, goPose: { up: .6, open: 1.2, bite: .9 }, how: 'Its mouth opens so far that you can’t see its head any more.' },
  sip: { n: 'It felt that', a: 'step', drink: 1, w: 1.4, r: [0, 10], t: [.24, .46], sh: 'streak', v: 11, wd: 1.1, len: .4, rest: 1, hit: .85, c: [3.4, 1.4, .4], dc: [.37, .36, .35], snd: 'burst', pose: { up: .6, open: .6 }, goPose: { up: .3, open: .9 }, how: 'You take a sip, and the ash comes towards you.' },
});

add('lighter', {
  nod: { n: 'It nods', a: 'guard', w: 2.8, r: [0, 20], t: [.42, .5], sh: 'head8', reach: 1.35, len: .34, rest: 1.0, nx: 'nod2', nxc: .6, nxr: 20, snd: 'gnash', pose: { f: .4, h: 2.3, open: .35 }, goPose: { hit: 1, open: .1 }, how: 'Its head goes back only a little, and its mouth stays nearly shut.' },
  nod2: { n: 'And nods again', a: 'guard', t: [.34, .48], sh: 'head8', reach: 1.35, len: .34, rest: 1.15, nx: 'smash', nxp: 2, nxc: .5, nxr: 20, snd: 'gnash', pose: { f: .9, h: 2.0, sd: .8, open: .5 }, goPose: { hit: 1, open: .1 }, how: 'It lifts its head off the floor, and doesn’t take it away.' },
  smash: { n: 'With its forehead', a: 'step', w: 2.6, r: [0, 20], t: [.72, .55], sh: 'head8', reach: 1.75, len: .36, rest: 1.5, hit: 1.25, push: 2, fe: .3, snd: 'boom2', pose: { f: .2, h: 3.3, open: .05, lamp: 1.3 }, goPose: { hit: 1, open: 0 }, how: 'Its head goes up as far as the roof lets it, and its mouth is shut.' },
  lamps: { n: 'A handful of light', a: 'step', w: 2.2, r: [2, 20], t: [.6, .5], sh: 'shots', fan: 4, len: .36, rest: 1.1, hit: .55, cd: 5, snd: 'ignite', pose: { f: -.4, h: 2.7, lamp: 2.2, open: .1 }, goPose: { f: .6, h: 2.3, lamp: .5, open: .8 }, how: 'Its lamps get brighter and brighter, and begin to swing.' },
  drops: { n: 'What stands in the water', a: 'step', w: 2.2, r: [0, 20], t: [.75, .52], sh: 'rain', num: 4, len: .5, rest: 1.2, hit: .8, cd: 9, snd: 'slither', pose: { f: .6, h: .9, lamp: .4, open: .1 }, goPose: { f: .3, h: 2.4, lamp: 1.4, open: .8 }, how: 'It holds its head close to the water, and small lights go on round your feet.' },
  flood: { n: 'The water comes back', a: 'step', w: 2.2, ph: 2, r: [0, 20], t: [.8, .52], sh: 'rings', num: 2, gap: .8, more: 3, max: 9, len: .5, rest: 1.35, hit: .65, cd: 9, snd: 'surf', snd2: 'splash', pose: { f: .2, h: 3.1, open: .2 }, goPose: { f: .8, h: .5, open: .9 }, how: 'It heaves itself up out of the pool. The water will want to go somewhere. Jump.' },
  oil: { n: 'Lamp oil', a: 'step', w: 2.2, r: [2.5, 20], t: [.58, .48], sh: 'pools', num: 2, wide: .4, len: .4, rest: 1.1, hit: .6, cd: 7, snd: 'gurgle', pose: { f: -.2, h: 2.6, open: .2 }, goPose: { f: .9, h: 1.9, open: 1 }, how: 'It swallows several times, the wrong way round.' },
  breath: { n: 'It breathes out', a: 'back', w: 2, ph: 2, r: [0, 5], t: [.8, .58], sh: 'around', reach: 4.9, len: .45, rest: 1.4, hit: .9, push: 2.8, fx: 'water', cd: 9, snd: 'roar', pose: { f: -.3, h: 2.6, open: .1, lamp: .4 }, goPose: { f: .6, h: 1.7, open: 1, lamp: 1.6 }, how: 'All the lamps lean towards it, as if there were a wind.' },
  sip: { n: 'It heard the cork', a: 'step', drink: 1, w: 1.3, r: [0, 20], t: [.26, .48], sh: 'head8', reach: 1.4, len: .32, rest: 1.1, hit: 1, snd: 'gnash', pose: { f: .6, h: 2.0, open: .8 }, goPose: { hit: 1, open: .2 }, how: 'You take a sip, and its head turns round at once.' },
});

add('mother', {
  round: { n: 'All the way round', a: 'guard', w: 2.6, r: [0, 4.9], t: [.55, .5], reach: 4.6, ang: 2, len: .4, rest: 1.05, push: 1.6, nx: 'round2', nxc: .5, snd: 'swish', pose: { lift: 1, sw: 1 }, goPose: { lift: 0, slam: 1, sw: -1 }, how: 'One of her arms goes far out to the side, and low.' },
  round2: { n: 'And back', a: 'guard', t: [.36, .46], reach: 4.6, ang: 2, len: .38, rest: 1.15, push: 1.6, snd: 'swish', pose: { lift: 1, sw: -1 }, goPose: { lift: 0, slam: 1, sw: 1 }, how: 'The same arm. It hasn’t gone back to the others yet.' },
  honey: { n: 'Hot wax', a: 'step', w: 2.2, r: [2.5, 13], t: [.55, .48], sh: 'pools', num: 2, wide: .36, len: .4, rest: 1.05, hit: .6, cd: 6, snd: 'gurgle', pose: { open: .1, up: 1.1 }, goPose: { open: 1.2, up: .8 }, how: 'Her throat gets thicker, a long way down. Don’t stand where it lands.' },
  swarm: { n: 'All at once', a: 'step', w: 2.2, r: [3.5, 13], t: [.6, .48], sh: 'shots', fan: 5, len: .36, rest: 1.05, hit: .5, cd: 5, snd: 'shriek', pose: { open: .2, heave: 1 }, goPose: { open: 1.4, heave: .3 }, how: 'She shakes herself, and the humming goes up and up.' },
  below: { n: 'Under the wax', a: 'step', w: 2.4, r: [1.5, 13], t: [.72, .5], sh: 'rain', num: 4, len: .5, rest: 1.15, hit: .8, cd: 8, snd: 'squelch', pose: { up: .5, open: .1, heave: .4 }, goPose: { up: .8, open: .6 }, how: 'She sinks down, and something runs along under the floor.' },
  heave: { n: 'The whole nest', a: 'step', w: 2.2, ph: 2, r: [0, 9], t: [.8, .52], sh: 'rings', num: 1, more: 3, max: 9, len: .5, rest: 1.35, hit: .7, cd: 9, pose: { up: 1.3, heave: 1, open: .2 }, goPose: { up: .4, heave: 0, open: .8 }, how: 'She pulls herself up as high as the wax lets her. Jump when it comes.' },
  hold: { n: 'She wants to keep you', a: 'step', w: 2.2, ph: 2, r: [0, 4.6], t: [.62, .5], sh: 'grab', reach: 4.2, ang: .8, hold: 1.1, len: .6, rest: 1.4, hit: 1.1, cd: 11, snd: 'swish', snd2: 'squelch', pose: { lift: .7, open: .5 }, goPose: { lift: 0, slam: .8, open: 1.2 }, how: 'One arm comes towards you quite slowly, with the tip curled up.' },
  beat: { n: 'One after the other', a: 'guard', w: 2.2, r: [0, 4.4], t: [.52, .46], sh: 'flurry', at: [.14, .42, .72], reach: 4.2, ang: .9, len: 1.05, rest: 1.3, hit: .5, cd: 6, snd: 'swish', pose: { lift: 1 }, goPose: { lift: 0, slam: 1, bt: 1 }, how: 'She counts, or that’s what it looks like. Three blows, and all of them are for you.' },
  behind: { n: 'She has more of them', a: 'back', back: 1, w: 5, r: [0, 4], t: [.42, .48], sh: 'around', reach: 3.9, len: .36, rest: 1, push: 1.8, pose: { up: .7, heave: .5 }, goPose: { up: 1.1 }, how: 'You’re behind her, and there are arms there as well.' },
  sip: { n: 'It smells sweet', a: 'step', drink: 1, w: 1.3, r: [1.5, 13], t: [.26, .46], sh: 'streak', v: 11, wd: 1.1, len: .4, rest: 1, hit: .85, c: [4, 2.2, .4], dc: [.45, .33, .16], snd: 'squelch', pose: { open: .4 }, goPose: { open: 1.2 }, how: 'You take a sip, and all of her arms stop moving.' },
});

link('therose', 'slam', { w: .7, cd: 9 }); link('therose', 'bite', { nx: 'bite2', nxc: .6 }); link('therose', 'sweep', { w: .7, cd: 8, nx: 'slam', nxp: 2, nxc: .4 });
add('therose', {
  bite2: { n: 'And the rest of it', a: 'guard', t: [.34, .5], reach: 3.3, ang: .9, len: .32, rest: 1.15, snd: 'gnash', nx: 'sweep', nxp: 3, nxc: .5, pose: { hy: 2.1, hz: .2, pi: 0, open: .9 }, goPose: { hy: 1.2, hz: 99, pi: .3, open: .3, fast: 1 }, how: 'It hasn’t shut its mouth properly yet, and goes back only halfway.' },
  root: { n: 'Its other end', a: 'step', w: 2.4, r: [2, 16], t: [.7, .52], sh: 'rain', num: 4, len: .5, rest: 1.1, hit: .8, cd: 8, snd: 'rumble', pose: { hy: 1.5, hz: .2, pi: .5, open: .2 }, goPose: { hy: 2.2, hz: .3, pi: 0, open: .9 }, how: 'It bows down to its own roots. Keep moving.' },
  row: { n: 'A hedge', a: 'step', w: 2.2, r: [3, 16], t: [.58, .5], sh: 'streak', num: 1, more: 2, wide: .42, v: 9.5, wd: 1.3, len: .45, rest: 1.1, hit: .9, cd: 6, c: [3.6, .8, 1.2], dc: [.28, .24, .16], snd: 'slither', pose: { sl: 1, hy: 1.9, hz: .2 }, goPose: { sl: 0, dn: 1, fast: 1 }, how: 'It puts both arms on the floor and pushes.' },
  seeds: { n: 'Seeds', a: 'step', w: 2.2, r: [3, 14], t: [.55, .5], sh: 'pools', num: 3, wide: .34, len: .4, rest: 1.05, hit: .6, cd: 7, snd: 'burst', pose: { hy: 1.8, hz: 0, pi: -.6, open: .1 }, goPose: { hy: 2.3, hz: .6, pi: .1, open: 1.1, fast: 1 }, how: 'It leans back with its flower shut. Wherever they land, they burn.' },
  breath: { n: 'Its scent', a: 'back', w: 2.2, ph: 2, r: [0, 5], t: [.8, .56], sh: 'cone', reach: 4.8, ang: .52, num: 4, turn: .5, len: 1.1, rest: 1.45, hit: .48, cd: 9, y: 1.4, c: [.44, .10, .14], al: .5, snd: 'gust', pose: { hy: 2.2, hz: 0, pi: -.3, open: 1.2 }, goPose: { hy: 1.7, hz: .7, pi: .2, open: 1.2 }, how: 'You notice that it smells of apples. Get away from in front of it.' },
  ring: { n: 'Rings in the moss', a: 'step', w: 2, ph: 2, r: [0, 9], t: [.75, .52], sh: 'rings', num: 2, gap: .75, more: 3, max: 9, len: .5, rest: 1.3, hit: .65, cd: 9, snd: 'creak', pose: { hy: 2.6, hz: .1, pi: 0, sl: .6 }, goPose: { hy: 1.3, hz: .6, pi: .6, dn: .8, fast: 1 }, how: 'It pulls all of its roots tight. Jump when the moss jumps.' },
  hold: { n: 'It doesn’t let go', a: 'step', w: 2, ph: 2, r: [0, 3.8], t: [.6, .52], sh: 'grab', reach: 3.4, ang: .7, hold: 1.0, len: .6, rest: 1.4, hit: 1.1, cd: 11, snd: 'slither', snd2: 'squelch', pose: { hy: 2.4, hz: -.1, open: 1.2, sl: .5 }, goPose: { hy: 1.1, hz: 99, pi: .4, open: 1.1, fast: 1 }, how: 'It opens as wide as it can, and its arms come round from both sides.' },
  leaf: { n: 'Petals', a: 'step', w: 2.4, ph: 3, r: [0, 16], t: [.62, .5], sh: 'shots', fan: 7, len: .4, rest: 1.2, hit: .5, cd: 6, snd: 'gust', pose: { hy: 2.3, hz: .2, pi: 0, open: .3 }, goPose: { hy: 2.2, hz: .5, open: 1.2, fast: 1 }, how: 'It turns slowly, like a skirt. The petals are loose.' },
  behind: { n: 'Thorns', a: 'back', back: 1, w: 5, r: [0, 4], t: [.42, .5], sh: 'around', reach: 3.7, len: .36, rest: 1, push: 1.8, pose: { bk: 1, sa: -1.6 }, goPose: { sw: 1, sa: 1.6, fast: 1 }, how: 'You’re behind it. A plant doesn’t have a back.' },
  sip: { n: 'It’s thirsty too', a: 'step', drink: 1, w: 1.3, r: [1.5, 16], t: [.26, .48], sh: 'streak', v: 11, wd: 1.1, len: .4, rest: 1, hit: .85, c: [3.6, .8, 1.2], dc: [.28, .24, .16], snd: 'slither', pose: { hy: 2, open: .4 }, goPose: { hy: 1.8, open: 1 }, how: 'You take a sip, and it turns its flower towards the bottle.' },
});

link('bellwether', 'butt', { nx: 'hook', nxc: .5 }); link('bellwether', 'hook', { nx: 'butt2', nxp: 2, nxc: .5 });
add('bellwether', {
  butt2: { n: 'Not finished yet', a: 'guard', t: [.32, .44], reach: 2.5, ang: .95, run: 7, len: .30, rest: 1.1, push: 2.4, snd: 'growl', body: { b: .25 }, pose: { low: .9, back: .6, open: .02 }, goPose: { go: 1, low: .5, lunge: 1, back: 0 }, how: 'His head goes down again before it was properly up.' },
  jump: { n: 'As goats do', a: 'step', w: 2.4, r: [2.8, 8.5], t: [.58, .48], sh: 'pounce', reach: 2.1, lift: 1.7, len: .72, rest: 1.3, hit: 1.2, maxd: 7, cd: 6, snd: 'gust', body: { l: -.12 }, pose: { low: .5, back: .8 }, goPose: { go: 1, rear: .7, low: .1 }, how: 'All four of his feet come together in one place.' },
  fall: { n: 'Loose stones', a: 'step', w: 2.2, r: [1.5, 9.5], t: [.7, .52], sh: 'rain', num: 4, len: .5, rest: 1.15, hit: .8, cd: 8, snd: 'bell', pose: { rear: .6, ring: .8 }, goPose: { go: 1, rear: 0, low: .5, ring: .3 }, how: 'He rings once, and listens to what answers. Don’t stand still.' },
  crack: { n: 'It runs through the bridge', a: 'step', w: 2.2, r: [2, 9.5], t: [.55, .48], sh: 'streak', num: 1, v: 11, wd: 1.1, len: .4, rest: 1.05, hit: .9, cd: 5, c: [3.6, 2.6, 1], dc: [.32, .30, .28], snd: 'crack', pose: { rear: .8 }, goPose: { go: 1, rear: 0, low: .6 }, how: 'He lifts one hoof, only one, and looks at you.' },
  knock: { n: 'Three knocks', a: 'guard', w: 2.2, r: [0, 3.4], t: [.5, .46], sh: 'flurry', at: [.14, .44, .76], reach: 2.6, ang: .9, run: 3.6, len: 1.0, rest: 1.3, hit: .5, cd: 6, snd: 'knock', pose: { low: .7, back: .4 }, goPose: { go: 1, low: .5, lunge: .8 }, how: 'He nods, as if he wanted to be let in. He knocks three times.' },
  quake: { n: 'Both front hooves', a: 'step', w: 2, ph: 2, r: [0, 7], t: [.72, .5], sh: 'rings', num: 1, more: 3, max: 7.5, len: .5, rest: 1.25, hit: .7, cd: 8, snd: 'growl', pose: { rear: 1.1 }, goPose: { go: 1, rear: 0, low: .5 }, how: 'He stands up on his back legs and waits. Jump when the ring gets to you.' },
  toll: { n: 'You feel it in your teeth', a: 'back', w: 2, ph: 2, r: [0, 5], t: [.75, .56], sh: 'cone', reach: 4.8, ang: .55, num: 3, turn: .5, len: .95, rest: 1.35, hit: .45, push: 1.6, cd: 9, y: .7, c: [.62, .54, .40], al: .3, snd: 'bell', pose: { back: .8, ring: .3 }, goPose: { go: 1, ring: 1, open: .9 }, how: 'The bell hangs quite still, and so does he.' },
  kick: { n: 'Without looking', a: 'guard', back: 1, w: 5, r: [0, 3], t: [.34, .46], sh: 'around', reach: 2.6, len: .32, rest: 1, push: 2.4, body: { p: .1 }, go: { p: .28 }, pose: { low: .7 }, goPose: { go: 1, low: .9 }, how: 'You’re behind him, and he puts his weight on his front legs.' },
  sip: { n: 'He didn’t ring for that', a: 'step', drink: 1, w: 1.3, r: [1.5, 9.5], t: [.24, .46], sh: 'streak', v: 12, wd: 1.1, len: .4, rest: 1, hit: .85, c: [3.6, 2.6, 1], dc: [.32, .30, .28], snd: 'bell', pose: { rear: .5 }, goPose: { go: 1, rear: 0 }, how: 'You take a sip, and the bell rings once.' },
});

link('themaw', 'tongue', { nx: 'tongue2', nxc: .5, nxr: 9 });
add('themaw', {
  tongue2: { n: 'It has missed something', a: 'guard', t: [.36, .5], reach: 8.6, ang: 1.5, len: .30, rest: 1.15, snd: 'swish', pose: { open: 1, tg: .7 }, goPose: { go: 1, open: 1.1, tg: 1.02 }, how: 'The tongue goes back only halfway.' },
  lick: { n: 'It tastes you', a: 'guard', w: 2.2, r: [0, 9], t: [.52, .5], sh: 'flurry', at: [.14, .44, .76], reach: 8.4, ang: 1.5, len: 1.0, rest: 1.3, hit: .5, cd: 6, snd: 'slither', pose: { open: .9, tg: .6 }, goPose: { go: 1, open: 1.05, tg: 1.0 }, how: 'The tongue moves from one side to the other. Three times.' },
  acid: { n: 'What it had for breakfast', a: 'step', w: 2.3, r: [2, 9], t: [.6, .5], sh: 'pools', num: 3, wide: .36, len: .4, rest: 1.05, hit: .6, cd: 6, snd: 'gurgle', pose: { open: .1, puff: 1.2 }, goPose: { go: 1, open: 1.1, puff: -.3 }, how: 'It holds something in its cheeks. Don’t stand where it lands.' },
  teeth: { n: 'More teeth', a: 'step', w: 2.4, r: [0, 9], t: [.7, .52], sh: 'rain', num: 5, len: .5, rest: 1.15, hit: .8, cd: 8, snd: 'gnash', pose: { open: .3, puff: .4 }, goPose: { go: 1, open: .02, punch: .3 }, how: 'It grinds its teeth, and the floor does the same. Keep moving.' },
  gulp: { n: 'It has you', a: 'step', w: 2.2, ph: 2, r: [1.5, 9], t: [.62, .52], sh: 'grab', reach: 8.2, ang: 1.5, hold: 1.2, len: .6, rest: 1.45, hit: 1.15, cd: 12, snd: 'swish', snd2: 'squelch', pose: { open: 1.2, tg: .5 }, goPose: { go: 1, open: 1.25, tg: 1.0 }, how: 'The tongue lies quite flat on the floor, and the tip points at your feet.' },
  bile: { n: 'It can’t keep it in', a: 'step', w: 2.2, r: [2, 9], t: [.58, .5], sh: 'streak', num: 1, more: 2, wide: .5, v: 10, wd: 1.3, len: .45, rest: 1.1, hit: .9, cd: 6, c: [3.6, 1.2, .5], dc: [.36, .14, .12], snd: 'gurgle', pose: { open: .05, puff: .9 }, goPose: { go: 1, open: .9, puff: 0 }, how: 'Its lips are shut, and something is running out between them.' },
  belch: { n: 'It isn’t sorry', a: 'back', w: 2, ph: 2, r: [0, 5.2], t: [.78, .58], sh: 'cone', reach: 5, ang: .8, num: 5, len: 1.0, rest: 1.4, hit: .48, push: 1.4, cd: 9, y: 1.2, c: [.36, .24, .12], al: .5, snd: 'croak', pose: { open: .05, puff: 1.5 }, goPose: { go: 1, open: 1.2, puff: -.2, roar: .6 }, how: 'It gets rounder and rounder. You don’t want to be near it when it stops.' },
  beat: { n: 'Its heart', a: 'step', w: 2, ph: 2, r: [0, 9], t: [.75, .52], sh: 'rings', num: 2, gap: .6, more: 3, max: 10, len: .5, rest: 1.35, hit: .65, cd: 9, snd: 'heart', snd2: 'heart', pose: { open: .4, puff: .8 }, goPose: { go: 1, open: .5, puff: 0 }, how: 'The floor goes up and down, once. Jump the next time.' },
  bones: { n: 'Bones', a: 'step', w: 2.2, r: [2.5, 9], t: [.55, .48], sh: 'shots', fan: 5, len: .36, rest: 1.05, hit: .5, cd: 5, snd: 'burst', pose: { open: .15, puff: .8 }, goPose: { go: 1, open: 1.1, puff: -.2 }, how: 'You hear something rattle behind its teeth.' },
  sip: { n: 'It would like some, too', a: 'guard', drink: 1, w: 1.3, r: [0, 9], t: [.26, .48], reach: 8.6, ang: 1.5, len: .28, rest: 1.05, hit: .9, snd: 'swish', pose: { open: 1, tg: .8 }, goPose: { go: 1, open: 1.1, tg: 1.02 }, how: 'You take a sip, and the tongue is already on its way.' },
});
void PI; void ang;
