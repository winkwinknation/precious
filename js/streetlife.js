// What moves in the streets besides the people who walk through: the carrier's wagon on the quay, dogs, hens, ducks on the water, children round the fountain,
// people who sit down for a while; and what the town hangs up from week to week, and on its two feast days along the canal.
import { THREE, V3, RNG, PI, TAU, lerp, clamp, damp, smooth } from './core.js';
import { light as LO } from './tex.js';
import { MATS, Builder } from './world.js';
import { inside, rod } from './room.js';
import * as To from './town.js'; import * as Sr from './street.js'; import * as Gr from './green.js';
import { extras, ground, mv } from './city.js'; import { Person, CROWD, ready, prepare } from './people.js';
import { Beast } from './herdkit.js'; import { S } from './state.js'; import { today } from './events.js'; import { cx, WY, POND } from './millplan.js'; import { sfx } from './audio.js';

const E = PI / 2, W = -PI / 2, mul = (c, k) => c.map(v => v * k), wrap = a => Math.atan2(Math.sin(a), Math.cos(a)), far = (p, q) => Math.hypot(p.x - q.x, p.z - q.z), rnd = Math.random;
const own = (g, f, o = {}) => { const b = new Builder(500); f(b); b.build(g, { noCast: ['leaf', 'bloom', ...(o.no || [])] }); g.traverse(m => { if (m.isMesh) m.userData.w9 = 1; }); return g; };

// ---------- the carrier's wagon ----------
// round and round: along the quay, round by the tavern, back past the crane, round by the net maker
const WAY = [[-22, 70.3], [-8, 70.3], [4, 70.3], [16, 70.3], [26, 70.3], [31, 70.3], [35, 70.9], [38, 73.2], [38.2, 76.2], [35.6, 78], [32.8, 76.8], [31.4, 74.2], [28.4, 72.3], [23, 71.8], [14, 71.8], [4, 71.8], [-8, 71.8], [-20, 71.8], [-29, 71.9], [-33, 73], [-36.4, 74.6], [-39.8, 74.8], [-42.6, 73], [-43.2, 70.4], [-41.4, 68.3], [-38, 67.8], [-34, 69], [-29, 70.1]];
const STOPS = [[18, 70.3, 15], [-12, 71.8, 18], [-37, 74.7, 11]], TOW = 2.2, HALF = .82; // where he stops, and for how long; from the horse to the front axle, which turns with the shafts, and from there to the middle of the wagon
class Wagon {
  constructor(C) {
    this.C = C; const g = this.g = new THREE.Group(), lo = LO(), r = RNG(77), c = [.72, .54, .38], pt = [.10, .22, .20], re = [.46, .10, .07]; C.scene.add(g); this.cv = new THREE.CatmullRomCurve3(WAY.map(([x, z]) => V3(x, 0, z)), true, 'catmullrom', .5); this.L = this.cv.getLength(); this.cv.arcLengthDivisions = 600; this.s = .02; this.sp = 0; this.wait = 0; this.done = -1;
    this.stops = STOPS.map(([x, z, t]) => { let b = 0, bd = 1e9; for (let i = 0; i < 400; i++) { const p = this.cv.getPointAt(i / 400), d = Math.hypot(p.x - x, p.z - z); if (d < bd) { bd = d; b = i / 400; } } return [b, t]; });
    this.B = new Beast('horse', 'flaxen', { v: .3, size: 1.02 }); g.add(this.B.o); const body = this.body = new THREE.Group(), fr = this.fr = new THREE.Group(); g.add(body, fr);
    own(body, b => { // the box, open at the top, what is in it, and the seat
      for (let i = 0; i < 6; i++) b.box('wood', -.5 + i * .2, .62, 0, .19, .05, 2.5, { c: mul(c, .85 + (i % 3) * .1) }); for (const s of [-1, 1]) { for (const [y, h] of [[.68, .17], [.88, .15]]) b.box('painted', s * .62, y, 0, .035, h, 2.5, { c: pt }); for (const z of [-1.15, 0, 1.15]) b.box('oak', s * .65, .6, z, .05, .48, .06, { c }); b.box('painted', s * .645, 1.05, 0, .06, .035, 2.56, { c: re }); }
      for (const z of [-1.27, 1.27]) for (const y of [.68, .88]) b.box('painted', 0, y, z, 1.26, .16, .035, { c: pt }); b.box('oak', 0, .43, -.82, 1.0, .09, .1, { c }); for (const z of [-.82, .82]) for (const s of [-1, 1]) b.box('oak', s * .36, .5, z, .07, .14, .1, { c }); b.box('oak', 0, .5, 0, .1, .1, 2.0, { c });
      b.box('wood', 0, 1.18, 1.02, 1.24, .05, .36, { c }); for (const s of [-1, 1]) b.box('oak', s * .5, 1.05, 1.02, .06, .14, .3, { c }); b.box('wood', 0, .62, 1.47, 1.1, .045, .34, { c }); for (const s of [-1, 1]) b.box('oak', s * .4, .58, 1.4, .06, .05, .46, { c });
      for (const [x, z] of [[-.3, -.85], [.3, -.82], [-.3, -.15]]) Sr.barrel(b, x, z, .78, r() * 6, [1, .95, .9], .67); Sr.crate(b, .28, .67, -.1, .95, .1); Sr.crate(b, .3, 1.0, -.06, .8, -.2, [.92, .86, .78]); for (const [x, z, q] of [[-.3, .5, 1], [.2, .52, 1.05], [-.04, .62, .9]]) Sr.sack(b, x, .67 + (q === .9 ? .34 : 0), z, q, r); });
    own(fr, b => { // the front axle with its turntable, and the two shafts that the horse goes in
      b.cyl('iron', 0, .47, 0, .3, .3, .03, lo ? 12 : 22, { under: 1 }); b.box('oak', 0, .26, 0, 1.0, .09, .1, { c }); b.box('oak', 0, .35, 0, .5, .12, .12, { c }); b.box('oak', 0, .33, .36, .74, .07, .07, { c }); for (const s of [-1, 1]) { b.box('oak', s * .3, .33, .18, .06, .06, .4, { c }); rod(b, 'oak', [[s * .34, .36, .3], [s * .4, .66, .82], [s * .43, .94, 1.5], [s * .42, 1.02, 2.56]], .035, { n: lo ? 6 : 12, k: 7, c }); } });
    const wheel = R => own(new THREE.Group(), b => { for (const s of [-1, 1]) Sr.wheel(b, s * .7, 0, 0, R, E, mul(re, 1.5)); }); this.ax = [[body, -.82, .47], [fr, 0, .3]].map(([q, z, R]) => { const w = wheel(R); w.position.set(0, R, z); q.add(w); w.userData.R = R; return w; });
    const h = this.har = new THREE.Group(); this.B.b.body.add(h); const r0 = this.B.rest.body; h.position.set(-r0[0], -r0[1], -r0[2]); own(h, b => { const le = [.30, .17, .10], T2 = (x, y, z, R, t, o) => b.geo('leather', new THREE.TorusGeometry(R, t, lo ? 6 : 9, lo ? 14 : 26), x, y, z, { c: le, uvs: [5, .5], ...o }); T2(0, 1.30, .60, .285, .055, { rx: -.42, s: [.86, 1.24, 1] }); T2(0, 1.20, .12, .312, .02, { s: [.93, 1.14, 1] }); T2(0, 1.20, -.30, .315, .016, { s: [.95, 1.12, 1] });
      for (const s of [-1, 1]) { rod(b, 'leather', [[s * .27, 1.2, .56], [s * .335, 1.12, .1], [s * .36, 1.05, -.45], [s * .4, .98, -1.0]], .018, { n: 8, k: 5, c: le }); b.geo('gilt', new THREE.SphereGeometry(.03, 8, 6), s * .16, 1.62, .5); } rod(b, 'leather', [[0, 1.555, .1], [0, 1.56, -.35], [0, 1.52, -.72]], .016, { n: 6, k: 5, c: le }); });
    this.man = new Person({ ...CROWD[0], id: 0 }, g); this.man.act = 'sit'; this.man.perch = 1.205 - .515; this.k = 0; this.place(0); this.hits = [];
  }
  place(dt) {
    const p = this.cv.getPointAt(this.s % 1), t = this.cv.getTangentAt(this.s % 1), y = Math.atan2(t.x, t.z), o = this.B.o; o.position.set(p.x, ground(p.x, p.z), p.z); o.rotation.y = this.yaw = y; const fx = p.x - Math.sin(y) * TOW, fz = p.z - Math.cos(y) * TOW; // the front axle goes where the horse goes, and the back axle follows it
    if (this.w === undefined) { this.w = y; } else this.w = Math.atan2(fx - this.ax0.x, fz - this.ax0.z); const sx = Math.sin(this.w), sz = Math.cos(this.w); this.ax0 = { x: fx - sx * HALF * 2, z: fz - sz * HALF * 2 }; const b = this.body; b.position.set(fx - sx * HALF, ground(fx, fz), fz - sz * HALF); b.rotation.y = this.w; this.fr.position.set(fx, b.position.y, fz); this.fr.rotation.y = y; for (const a of this.ax) a.rotation.x += this.sp * dt / a.userData.R;
    this.man.place(b.position.x + Math.sin(this.w) * 1.0, b.position.y, b.position.z + Math.cos(this.w) * 1.0, this.w); this.man.root.rotation.y = this.w;
  }
  // what is in the way: circles along the horse and the wagon
  round() { const h = this.B.o.position, b = this.body.position, f = (p, y, d, r) => [p.x + Math.sin(y) * d, p.z + Math.cos(y) * d, r]; return [f(h, this.yaw, .75, .55), f(h, this.yaw, -.2, .62), f(h, this.yaw, -.9, .55), f(b, this.w, 1.5, .5), f(b, this.w, .75, .92), f(b, this.w, -.65, .95)]; }
  tick(C, dt, day) {
    const P = C.w.pos, d = far(this.body.position, P), on = day || (this.g.visible && d < 48); if (this.g.visible !== on) this.g.visible = on; if (!on) return; const show = d < 95; this.g.visible = true; if (!show && d > 130) { this.g.visible = false; return; }
    const hy = this.yaw, hp = this.B.o.position, ahead = (q, L, w) => { const x = q.x - hp.x, z = q.z - hp.z, u = x * Math.sin(hy) + z * Math.cos(hy), v = x * Math.cos(hy) - z * Math.sin(hy); return u > .2 && u < L && Math.abs(v) < w ? v || .01 : 0; }; let v = 1.05;
    if (ahead(P, 3.6, 1.15)) v = 0; for (const p of C.crowd || []) { if (p.abed) continue; const s = ahead(p.root.position, 5, 1.25); if (s) { p.root.position.x += Math.cos(hy) * Math.sign(s) * dt * 1.1; p.root.position.z -= Math.sin(hy) * Math.sign(s) * dt * 1.1; } }
    if (this.wait > 0) { this.wait -= dt; v = 0; } else for (const [i, [s, t]] of this.stops.entries()) if (this.done !== i && Math.abs(((this.s % 1) - s + 1.5) % 1 - .5) * this.L < .4) { this.wait = t; this.done = i; v = 0; }
    this.sp = damp(this.sp, v, v ? 1.2 : 3, dt); if (this.sp > .004) { this.s = (this.s + this.sp * dt / this.L) % 1; this.place(dt); } const near = d < 60; if (near) { this.nib = this.wait > 3 ? Math.sin(this.wait * .8) > .2 ? .32 : 0 : 0; this.B.lod(d); this.B.update(dt, { sp: this.sp, dn: this.nib, hy: v ? 0 : Math.sin(this.wait * .5) * .4 }); this.man.look = d < 6 ? C.camera.position : null; if (d < 45) this.man.update(dt); }
    if (this.sp > .3 && d < 22 && (this.cl = (this.cl || 0) - dt) < 0) { this.cl = .27 + rnd() * .05; sfx('tick', .16 * (1 - d / 22)); } // the hooves
    if (d < 7) for (const [x, z, r] of this.round()) { const q = Math.hypot(P.x - x, P.z - z), R = r + .3; if (q < R && q > .001) { P.x = x + (P.x - x) / q * R; P.z = z + (P.z - z) / q * R; } }
  }
}

// ---------- animals that go where they like ----------
// spot: [x, z, how far they go]; ok: is the way there clear?
class Roamer {
  constructor(C, kind, breed, spot, o = {}) { this.C = C; this.k = kind; this.o = o; this.c = spot; this.B = new Beast(kind, breed, { v: o.v ?? rnd(), size: o.size || 1 }); C.scene.add(this.B.o); const a = rnd() * TAU, d = rnd() * spot[2] * .7, x = spot[0] + Math.cos(a) * d, z = spot[1] + Math.sin(a) * d; this.B.o.position.set(x, this.y(x, z), z); this.yaw = rnd() * TAU; this.t = rnd() * 4; this.w = {}; this.sp = 0; }
  y(x, z) { return this.o.y ? this.o.y(x, z) : ground(x, z); }
  aim(x, z, v) { const p = this.B.o.position; if (!this.o.free && !this.C.clear(p.x, p.z, x, z, .16)) return false; this.to = [x, z]; this.v = v; return true; }
  tick(dt, day) {
    const o = this.B.o, p = o.position, P = this.C.w.pos, d = far(p, P), bird = this.B.K.bird, K = this.B.K; const on = day || o.visible && d < 26; if (!on || d > (bird ? 46 : 70)) { o.visible = false; return; } o.visible = true; let want = 0;
    if (bird && !this.o.water && d < 1.7 && !this.run) { const a = Math.atan2(p.x - P.x, p.z - P.z) + (rnd() - .5); this.run = 1.1; for (const k of [0, .8, -.8, 1.6, -1.6]) if (this.aim(p.x + Math.sin(a + k) * 2.4, p.z + Math.cos(a + k) * 2.4, 1.9)) break; sfx('cluck', .5); } if (this.run) { this.run = Math.max(0, this.run - dt); if (!this.run) this.run = 0; }
    if (this.k === 'dog' && d < 3.2 && d > .9 && !this.run) { this.to = null; this.t = Math.max(this.t, .8); this.face = Math.atan2(P.x - p.x, P.z - p.z); this.w = { hp: .3, pet: d < 1.8 ? 1 : .4 }; }
    if (this.to) { const dx = this.to[0] - p.x, dz = this.to[1] - p.z, q = Math.hypot(dx, dz); this.face = Math.atan2(dx, dz); want = this.v * (.15 + .85 * smooth(-.1, .8, Math.cos(wrap(this.face - this.yaw)))); if (q < Math.max(.12, this.v * .12)) { this.to = null; this.rest(); } }
    else if ((this.t -= dt) < 0) { const [X, Z, R] = this.c, a = rnd() * TAU, r = Math.sqrt(rnd()) * R; if (this.o.next ? !this.o.next(this) : !this.aim(X + Math.cos(a) * r, Z + Math.sin(a) * r * (this.o.rz || 1), K.spd * (.8 + rnd() * .5) * (this.o.fast || 1))) this.t = .4; else this.w = {}; }
    this.sp = damp(this.sp, want, 5, dt); if (this.face !== undefined) this.yaw += clamp(wrap(this.face - this.yaw), -1, 1) * Math.min(1, dt * (bird ? 4.5 : 4)); p.x += Math.sin(this.yaw) * this.sp * dt; p.z += Math.cos(this.yaw) * this.sp * dt; p.y = this.y(p.x, p.z) + (this.o.water ? Math.sin(this.B.t * 1.7) * .008 : 0); o.rotation.y = this.yaw; this.B.lod(d); if (d < 34) this.B.update(dt, { ...this.w, sp: this.o.water ? Math.min(.12, this.sp) : this.sp, flap: this.run > .3 ? 1 : 0 });
  }
  rest() { const q = rnd(); if (this.k === 'dog') { this.t = 3 + rnd() * 9; this.w = q < .4 ? { dn: .9 } : q < .7 ? { lie: 1 } : { hy: rnd() - .5 }; if (this.w.lie) this.t += 14; } else if (this.o.water) { this.t = rnd() * 5; this.w = q < .3 ? { dn: .8 } : q < .4 ? { flap: 1 } : { hy: rnd() - .5 }; if (this.w.flap) this.t = .8; } else { this.t = 1 + rnd() * 4; this.w = q < .75 ? { dn: 1, chew: 1 } : { hy: rnd() * 1.2 - .6 }; } }
}
// dogs trot from corner to corner along the ways that people take
const DOGWAY = { market: [[-18.4, 18], [0, 19], [-20.6, -4], [-9.4, -20.5], [-7.7, -12], [-8, 5], [7, 4], [12, -24], [21, -20], [20, 18], [0, 32]], quay: [[0, 70], [-26, 73.4], [-10, 78.6], [6, 79], [24, 73.6], [0, 58], [-46, 71]], mill: [[69, -44], [72.5, -57.5], [83.6, -57.5], [72.7, -70], [73.3, -76.5], [83.4, -76.5], [88.6, -83], [90.5, -99], [79.8, -99]] };
const trot = L => q => { const p = q.B.o.position, c = L.filter(([x, z]) => { const d = Math.hypot(x - p.x, z - p.z); return d > 2 && d < 26; }); for (let i = 0; i < 5 && c.length; i++) { const [x, z] = c[Math.floor(rnd() * c.length)]; if (q.aim(x + (rnd() - .5) * 1.6, z + (rnd() - .5) * 1.6, 1.25 + rnd() * .7)) return true; } return false; };

// ---------- children, round and round the fountain ----------
class Kids {
  constructor(C) { this.C = C; this.L = []; this.t = 0; this.it = 0; }
  add(s, x, z) { const p = new Person(s, this.C.scene); p.place(x, ground(x, z), z, 0); p.v = 2.1; p.rest = rnd() * 2; this.L.push(p); }
  tick(dt, day) {
    const C = this.C, P = C.w.pos, on = day && S.hour > 9 && S.hour < 18.6; for (const [i, p] of this.L.entries()) { const q = p.root.position, d = far(q, P); if (p.off9 === undefined ? !on : p.off9 !== !on && d > 30) p.off9 = !on; if (p.off9 || d > 70) { p.root.visible = false; continue; } p.root.visible = true;
      if (p.goto) { if (mv(p, dt, p.goto[0], p.goto[1], p.v) || (p.lim -= dt) < 0) { p.goto = null; p.rest = this.it === i ? .3 + rnd() : rnd() * 3.2; p.act = rnd() < .4 ? 'hips' : 'idle'; if (this.it === i && rnd() < .5) this.it = (i + 1) % this.L.length; } } else { p.sp = damp(p.sp, 0, 8, dt); if ((p.rest -= dt) < 0) { const o = this.L[(i + 1) % this.L.length].root.position, a0 = Math.atan2(q.z + 4, q.x), a = this.it === i ? Math.atan2(o.z + 4, o.x) : a0 + (rnd() < .5 ? -1 : 1) * (.5 + rnd()), r = 5.6 + rnd() * 3.4, x = Math.cos(a) * r, z = -4 + Math.sin(a) * r; if (Math.abs(wrap(a - a0)) < 1.6 && C.clear(q.x, q.z, x, z, .3)) { p.goto = [x, z]; p.lim = 6; p.v = 1.7 + rnd() * .8; p.act = 'idle'; } else p.rest = .15; } }
      const near = Math.hypot(P.x - q.x, P.z - q.z); if (near < .6 && near > .01) { q.x += (q.x - P.x) / near * dt * 2; q.z += (q.z - P.z) / near * dt * 2; } if (d < 50) { p.look = !p.goto && d < 5 ? C.camera.position : null; p.update(dt); } }
  }
}

// ---------- what hangs on the lamp posts ----------
const POSTS = [[-20, 16], [20, 21], [-24, -9], [23, -20], [-13, -27], [13, -27], [-6.8, 3], [6.8, 3], [-6.8, -11], [6.8, -11], [-8, 64], [9, 64], [-40, 66], [36, 66], [-4.4, 28], [4.4, 38], [-4.4, 50], [-11.4, -50], [11.4, -50], [-11.4, -66], [11.4, -66], [-11.4, -84], [11.4, -84], [-11.4, -100], [11.4, -100], [38.6, -5.2], [38.6, 7], [60.4, -5], [58.6, 6.9]];
export const week = () => Math.floor(((S.day || 1) - 1) / 7) % 4;
function wreaths(g, q) { // 0 blossom, 1 summer ribbons and roses, 2 the harvest, 3 fir and red bows
  const r = RNG(900 + q), lo = LO(); own(g, b => { for (const [x, z] of POSTS) { const y = ground(x, z); b.at(x, y, z, r() * TAU); const n = lo ? 6 : 11, Y = 2.02; for (let i = 0; i < n; i++) { const a = i / n * TAU, c = Math.cos(a), s = Math.sin(a), k = q === 0 ? (i % 2 ? 'rose' : 'leaf1') : q === 1 ? (i % 3 ? 'leaf2' : 'rose') : q === 2 ? 'grass' : 'leaf1', col = q === 0 ? [1.5, 1.25, 1.35] : q === 1 ? [1.1, 1.1, 1] : q === 2 ? [2.3, 1.55, .6] : [.42, .62, .46]; Gr.card(b, k, c * .1, Y + s * .015 - (q === 2 ? .3 : 0), s * .1, { mid: q === 2 ? 0 : 1, s: q === 2 ? .85 : .36, ry: Math.atan2(c, s), rx: q === 2 ? -.18 : -.2, rz: q === 2 ? 0 : r() * TAU, c: mul(col, .85 + r() * .3), lo: .8, n: [c * .7, .7, s * .7] }); }
      if (q !== 2) { const bow = [[.95, .62, .72], [.24, .42, .68], 0, [.62, .05, .06]][q]; for (const s of [-1, 1]) { b.geo('soft', new THREE.TorusGeometry(.062, .02, 5, 10), s * .068, Y - .02, .17, { c: bow, s: [1, .72, .8], rz: s * .3 }); b.geo('soft', new THREE.BoxGeometry(.04, .26, .008), s * .045, Y - .19, .165, { c: mul(bow, .9), rz: s * .16 }); } b.geo('soft', new THREE.SphereGeometry(.028, 8, 6), 0, Y - .02, .185, { c: bow }); }
      else { b.geo('soft', new THREE.TorusGeometry(.1, .018, 5, 14), 0, Y + .02, 0, { rx: E, c: [.55, .12, .06] }); for (let i = 0; i < 3; i++) { const a = i * 1.9 + r(), R = .15 + r() * .07; b.geo('soft', new THREE.SphereGeometry(1, lo ? 9 : 16, lo ? 6 : 10), Math.cos(a) * .36, R * .72, Math.sin(a) * .36, { s: [R, R * .76, R], c: mul([.92, .36, .07], .8 + r() * .35) }); b.cyl('wood', Math.cos(a) * .36, R * 1.4, Math.sin(a) * .36, .02, .014, .07, 6, { c: [.4, .42, .2] }); } } } }); return g;
}
// lanterns that people have set on the water, on Lantern Night
class Floats {
  constructor(C) { const n = this.n = LO() ? 26 : 54, g = this.g = new THREE.Group(); g.visible = false; C.scene.add(g); this.m = new THREE.InstancedMesh(new THREE.CylinderGeometry(.12, .1, .2, 6), new THREE.MeshBasicMaterial(), n); this.f = new THREE.InstancedMesh(new THREE.CylinderGeometry(.19, .15, .04, 8), new THREE.MeshStandardMaterial({ color: 0x5a4028, roughness: .8 }), n); this.L = [...Array(n)].map((_, i) => ({ z: lerp(-32.6, -122, i / n), o: (rnd() - .5) * 3, a: rnd() * TAU })); const c = new THREE.Color(); for (let i = 0; i < n; i++) { const h = [[2.4, 1.2, .42], [2.4, .86, .4], [2.4, 1.6, .7]][i % 3]; this.m.setColorAt(i, c.setRGB(h[0] * .62, h[1] * .62, h[2] * .62)); } this.m.frustumCulled = this.f.frustumCulled = false; g.add(this.m, this.f); this.O = new THREE.Object3D(); }
  tick(C, dt) { const O = this.O; this.L.forEach((q, i) => { q.z += dt * .16; if (q.z > -32.4) q.z = -122; const t = C.t + q.a, x = cx(q.z) + q.o + Math.sin(t * .3) * .16, k = smooth(-32.4, -34, q.z) * smooth(-122, -119, q.z); O.position.set(x, WY + .13 + Math.sin(t * 1.3) * .012, q.z); O.rotation.set(Math.sin(t) * .05, t * .2, Math.cos(t * .8) * .05); O.scale.setScalar(Math.max(.001, k)); O.updateMatrix(); this.m.setMatrixAt(i, O.matrix); O.position.y -= .11; O.updateMatrix(); this.f.setMatrixAt(i, O.matrix); }); this.m.instanceMatrix.needsUpdate = this.f.instanceMatrix.needsUpdate = true; }
}

// ---------- small things far away ----------
// What lies in a shop window or on a stall is made of dozens of pieces. From across the town nobody can tell, so it isn't drawn there. This goes by layers, because others switch the same things on and off by `visible`
const SEEN = new WeakMap(), BX = new THREE.Box3(), SP = new THREE.Sphere();
function trifles(C) { const P = C.w.pos; let k = 4; for (const g of C.scene.children) { if (!g.isGroup || g.userData.live || !g.visible) continue; let q = SEEN.get(g); if (!q || q.kids !== g.children.length) { if (k-- < 0) continue; let n = 0; g.traverse(m => { if (m.isMesh) n++; }); BX.setFromObject(g); q = { kids: g.children.length, n, r: 99, off: V3(), far: q?.far || false }; if (!BX.isEmpty()) { BX.getBoundingSphere(SP); q.r = SP.radius; q.off.copy(SP.center).sub(g.position); } SEEN.set(g, q); if (q.far) q.far = null; } if (q.n < 5 || q.r > 6.5) continue; const d = Math.hypot(g.position.x + q.off.x - P.x, g.position.z + q.off.z - P.z), f = d > (q.far ? 54 : 60); if (f !== q.far) { q.far = f; g.traverse(m => { if (m.isMesh) m.layers.set(f ? 31 : 0); }); } } }

// ---------- all of it ----------
const SIT = [[-20, 83.8, 0, 4], [-1, 0, 0, 1]]; void SIT;
export const Life = {};
extras.push({
  make(C) {
    this.C = C; Life.C = C; const lo = LO(); this.wag = Life.wag = new Wagon(C); this.R = Life.R = []; const add = (...a) => { const q = new Roamer(C, ...a); this.R.push(q); return q; };
    add('dog', 'collie', [-8, 5, 3], { v: .2, next: trot(DOGWAY.market) }); add('dog', 'collie', [0, 72, 3], { v: .8, size: .9, next: trot(DOGWAY.quay) }); if (!lo) add('dog', 'collie', [72, -60, 2], { v: .5, size: 1.05, next: trot(DOGWAY.mill) });
    for (const [i, k] of (lo ? ['red', 'white', 'cock'] : ['red', 'white', 'barred', 'buff', 'cock']).entries()) add('hen', k, [87.6, -72.6, 3.4], { v: i * .2, rz: .7 }); for (const [i, k] of (lo ? ['buff', 'red'] : ['buff', 'red', 'white', 'barred']).entries()) add('hen', k, [-55.6, 44.2, 2.6], { v: i * .25 });
    const wet = { free: 1, water: 1, y: () => WY - .115, fast: 1.1 }; for (const [i, k] of (lo ? ['drake', 'brown', 'white'] : ['drake', 'brown', 'white', 'brown', 'white', 'drake']).entries()) add('duck', k, [POND.x, POND.z + 1.5, 6.4], { ...wet, v: i * .16, rz: .7 }); for (const [i, k] of ['drake', 'brown'].entries()) add('duck', k, [cx(-68), -68, 4], { ...wet, v: i * .3, next: q => { const z = clamp(q.B.o.position.z + (rnd() - .5) * 9, -84, -61); return q.aim(cx(z) + (rnd() - .5) * 2.6, z, .3); } });
    this.kids = Life.kids = new Kids(C); const boy = { skin: 1, age: 0, w: .84, out: 'waist', c3: 0xd4c8a8, smile: .6, crowd: 1 }, girl = { f: 1, skin: 1, age: 0, w: .86, out: 'dress', c3: 0xf0e2c8, smile: .6, crowd: 1 }; this.kq = [{ ...boy, h: .69, hs: 'messy', c1: 0x3f5a3a, c2: 0x5a4632, hair: 0x8a4a22, seed: 12 }, { ...girl, h: .66, hs: 'braid', hair: 0x9a6a34, c1: 0x4a6a8a, c2: 0x5a7c9c, seed: 11 }, ...(lo ? [] : [{ ...boy, skin: 3, h: .62, hs: 'short', c1: 0x8a4a2a, c2: 0x3a3c44, hair: 0x1c1410, seed: 31 }])]; this.wr = null; this.wk = -1; this.fl = new Floats(C); this.T = 0;
    /* somebody on the seat by the sea, somebody under the lime tree, a pair on the terrace */ const seat = (i, x, z, a, o = {}) => { const p = new Person(CROWD[i], C.scene); p.act = o.act || 'sit'; if (!o.act) p.perch = .455 - .515; p.place(x, ground(x, z), z, a); C.keep.push(p); }; const s = C.pretty?.seats?.[1]; if (s) seat(4, s[0] + .1, s[1] + .06, 0); seat(3, 53 + 1.42, 1.5, E); (C.pretty?.stalls || []).forEach(([x, z, a], i) => seat(i ? 8 : 5, x, z, a, { act: i ? 'clasp' : 'hips' })); if (!lo) { seat(1, 41.3, -32.55, 0); seat(2, 40.7, -32.55, 0); }
  },
  tick(C, dt) {
    dt = Math.min(dt, .1); const day = S.hour > 6.4 && S.hour < 19.7; if ((this.T -= dt) < 0) { this.T = .7; trifles(C); const w = week(); if (w !== this.wk && (!C.live || this.wk < 0 || !this.wr)) { this.wr?.traverse(m => m.geometry?.dispose()); this.wr?.removeFromParent(); this.wr = wreaths(new THREE.Group(), w); C.scene.add(this.wr); this.wk = w; } this.fl.g.visible = !!today('lantern') && (S.hour >= 17.5 || S.hour < 2) && C.w.pos.x > 40 && C.w.pos.z < -20; if (this.kq.length) { const s = this.kq[0]; if (!ready(s)) prepare(s); else { this.kq.shift(); const a = this.kq.length * 2.1 + .5; this.kids.add(s, Math.cos(a) * 7.2, -4 + Math.sin(a) * 7.2); } } }
    this.wag.tick(C, dt, day); for (const q of this.R) q.tick(dt, day || q.o.water); this.kids.tick(dt, day); if (this.fl.g.visible) this.fl.tick(C, dt);
  }
});
void To; void MATS; void W; void clamp;
