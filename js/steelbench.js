// Patterned metal: the page at the forge where you choose the two bars, what comes of it, and what Brokk Andvar teaches you for it.
// He lets you in on it once he has his family's sign back (S.dc.ps, waysin.js). The rules are in folded.js, the work at the anvil in craft_steel.js.
// S.pw: { k: { which pattern: the best one so far }, t: good ones altogether, d: patterns that Brokk has seen }
import { S, MK, alloy, changed, room, fullOf, upv, metalValue, stow } from './state.js'; import { tw } from './state.js';
import { blendOf } from './blends.js';
import * as Mixes from './mixes.js';
import { ARMS, hardness, metalName } from './arms.js';
import { folded$PATS as PATS, folded$PALL as PALL, folded$patOf as patOf, folded$patName as patName, folded$layers as layers, folded$psWork as psWork, folded$NMIN as NMIN } from './core.js';

import { el, btn, crowns, toast, close } from './ui.js';
import { sfx } from './audio.js';
import * as P from './panels.js';
import * as X from './skills.js';

import { THREE, V3, TAU, PI, clamp, lerp, smooth, damp, input, folded$twistOf as twistOf, folded$NMAX as NMAX } from './core.js';
import { workMaterial, addWork, folded, alloy as alloy$craft_steel } from './metal.js';
import { Macro, M, add, cyl } from './craft_smelt.js';
import { tool, grade } from './craft_bench.js';
import { Forge, Chart } from './craft_forge.js';
import { place } from './smithy.js';
import { rbox } from './props.js';
import { craft as ui } from './ui.js';
import { loop, stopLoops } from './audio.js';
// ---- craft_steel.js
const $craft_steel = (() => {
// Patterned metal at the anvil: seven strips on top of each other, into the fire until they weld, hammer them together, cut and fold, as often as you like; twist it or not; and then the acid brings the layers out.
// The rules (what the patterns are called, what they are worth) are in folded.js, the page that leads here is in steelbench.js.











const NU = 64, NV = 28, TOPY = 3, L0 = 2.3, H0 = .78, W0 = .82, L1 = 4.2, H1 = L0 * H0 / L1, NX = 40;
const TURN = new THREE.Quaternion().setFromRotationMatrix(new THREE.Matrix4().makeBasis(V3(0, 0, 1), V3(1, 0, 0), V3(0, 1, 0))), sg = (v, p) => Math.sign(v) * Math.pow(Math.abs(v), p);
// The bar. In its own measure it lies along y and its layers are flat in z, because that is how the pattern wants it (metal.js). TURN lays it along x with its layers level.
class Body {
  constructor(mat, work = [.42, 0, .1, 0]) {
    const g = this.geo = new THREE.BufferGeometry(), n = (NU + 1) * NV + 2, ix = [], c0 = n - 2, c1 = n - 1; this.P = new Float32Array(n * 3); for (let i = 0; i < NU; i++) for (let j = 0; j < NV; j++) { const a = i * NV + j, b = i * NV + (j + 1) % NV; ix.push(a, a + NV, b, b, a + NV, b + NV); } for (let j = 0; j < NV; j++) { const k = (j + 1) % NV; ix.push(c0, j, k, c1, NU * NV + k, NU * NV + j); }
    g.setAttribute('position', new THREE.BufferAttribute(this.P, 3)); g.setIndex(ix); addWork(g, work); this.K = new Float32Array(NU + 1); const m = this.mesh = new THREE.Mesh(g, mat); m.quaternion.copy(TURN); m.castShadow = m.receiveShadow = true; m.frustumCulled = false; this.shape({});
  }
  // l, w, h: length, width, height. tw: how many turns. K: how far each slice has been hammered down (it gets lower and longer)
  shape({ l = L0, w = W0, h = H0, tw = 0 }) {
    const P = this.P, K = this.K, Y = [0]; for (let i = 1; i <= NU; i++) Y.push(Y[i - 1] + l / NU * (1 + (L1 / L0 - 1) * (K[i] + K[i - 1]) / 2)); const all = this.len = Y[NU]; this.Y = Y;
    for (let i = 0; i <= NU; i++) { const f = 1 + (L1 / L0 - 1) * K[i], hh = h / f, e = Math.min(1, .72 + .28 * Math.sqrt(Math.min(i, NU - i) / 2)), a = tw * TAU * smooth(.04, .96, i / NU), c = Math.cos(a), s = Math.sin(a); for (let j = 0; j < NV; j++) { const t = (j + .5) / NV * TAU, x = sg(Math.cos(t), .34) * w / 2 * e * (1 + .05 * K[i]), z = sg(Math.sin(t), .34) * hh / 2 * e, q = (i * NV + j) * 3; P[q] = x * c - z * s; P[q + 1] = Y[i] - all / 2; P[q + 2] = x * s + z * c - (h - hh) / 2; } }
    for (const [c, i] of [[(NU + 1) * NV, 0], [(NU + 1) * NV + 1, NU]]) { let x = 0, z = 0; for (let j = 0; j < NV; j++) { x += P[(i * NV + j) * 3]; z += P[(i * NV + j) * 3 + 2]; } P[c * 3] = x / NV; P[c * 3 + 1] = P[i * NV * 3 + 1]; P[c * 3 + 2] = z / NV; } this.geo.attributes.position.needsUpdate = true; this.geo.computeVertexNormals(); this.h = h;
  }
}

class Steel extends Macro {
  // o: { al: the mixture, a, b: what the two bars are made of, s: seed, name, sk, power, describe({ q, n, w }), onDone({ q, n, w, s }), onCancel(started) }
  constructor(o) {
    super({ fov: 32 }); this.o = o; this.K = o.sk || (() => 0); this.score = { heat: [], weld: [] }; this.dofA = 8; this.n = 0; this.w = 0; this.v = .05; const A = alloy$craft_steel(o.a), B = alloy$craft_steel(o.b); this.Tw = clamp(Math.min(A.mp, B.mp) * .86, 560, 1240); this.A = A; this.B2 = B;
    this.mat = workMaterial(folded(o.al, this.ps(3, 0, .9), null, 1, 2.1), { lump: .04, ls: 2.2 }); this.mat.side = THREE.DoubleSide; this.sm = [A, B].map(al => { const m = workMaterial(al, { lump: .02, ls: 3 }); return m; }); this.body = new THREE.Group(); this.scene.add(this.body); this.bar = new Body(this.mat); this.bar.mesh.visible = false; this.body.add(this.bar.mesh);
    this.ham = tool('hammer'); this.ham.scale.setScalar(.7); this.scene.add(this.ham); this.names = ['Stack', 'Weld and fold', 'Twist', 'Etch']; ui.show('Patterned metal', o.name, this.names); this.step(0); this.sStack();
  }
  backdrop() { Forge.prototype.backdrop.call(this); }
  ps(n, w, q) { return { n: clamp(n, NMIN, NMAX), w, s: this.o.s, q, a: this.o.a, b: this.o.b }; }
  step(i) { this.si = i; ui.step(i); }
  btns(L = []) { ui.buttons([...L, { label: 'Put it down', fn: () => { if (!this.over) this.o.onCancel?.(this.began); } }]); }
  hot(v) { this.v = v; const u = v * this.Tw / .8 / 1300; this.mat.userData.u.uHot.value = u; for (const m of this.sm) m.userData.u.uHot.value = u; this.fire.intensity = smooth(.35, .9, v) * 6; }
  update(dt) { Forge.prototype.fireTick.call(this, dt); this.tick?.(dt); this.fire.position.set(this.body.position.x, this.body.position.y + 1.5, this.body.position.z); this.base(dt); }
  at(y = TOPY) { this.body.position.set(0, y, 0); }

  // ---------- the strips, one sort and then the other ----------
  sStack() {
    const G = this.strips = new THREE.Group(), n = 7, h = H0 / n, S = []; this.body.add(G); this.body.position.set(0, TOPY, 0); for (let i = 0; i < n; i++) { const g = addWork(rbox(L0 - .02 * (i % 3), h * .96, W0 - .015 * ((i * 5) % 3), .02), [.5, 0, .2, 0]), m = new THREE.Mesh(g, this.sm[i % 2]); m.castShadow = m.receiveShadow = true; m.position.set(0, h * (i + .5), 0); m.rotation.y = .02 * ((i * 7) % 3 - 1); G.add(m); S.push(m); m.visible = false; } this.ham.visible = false; this.cam([0, 6.6, 8.6], [0, 3.3, 0], 1); this.btns(); this.hot(.05); ui.hint('Seven strips on top of each other: one sort of metal, then the other.');
    let t = -.35, k = -1; this.tick = dt => { t += dt; for (let i = 0; i < n; i++) { const q = clamp((t - i * .24) / .3), m = S[i], s = i % 2 ? 1 : -1; m.visible = q > 0; m.position.set(s * 4 * (1 - q) ** 2, h * (i + .5) + 1.5 * (1 - q) ** 1.5, 0); if (q >= 1 && i > k) { k = i; sfx('clank'); } } if (t > n * .24 + .55) { this.step(1); this.heat(() => this.weld()); } };
  }

  // ---------- in the fire: hold to blow, let go when the colour is right ----------
  heat(then) {
    this.began = 1; const f = V3(...place('forge')), n = this.n, wide = (.125 - .012 * n) * (1 + .12 * this.K('coal')) + (input.touch ? .03 : 0), z = this.zone = [.8 - wide / 2, .8 + wide / 2], from = this.body.position.clone(), to = V3(f.x, f.y + .62, f.z + .35); const v0 = this.v, v1 = Math.min(v0, this.cool || v0); this.cool = 0; let t = 0, down = 0, was = 0, warned = 0; this.ham.visible = false; ui.clear(); this.mode = 'heat'; this.btns(); this.cam([f.x + 1.6, 7.6, f.z + 11], [f.x, 2.9, f.z]); sfx('hiss', .4); loop('fire', .55);
    ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to work the bellows. Let go as soon as it has welding heat, and it comes out of the fire.`);
    this.tick = dt => {
      t += dt; const q = smooth(0, 1, clamp(t / .7)); this.body.position.lerpVectors(from, to, q); this.body.position.y += Math.sin(q * PI) * 3; if (t < .7) return this.hot(lerp(v0, v1, q)); const on = input.down && this.armed; if (!input.down || t > 1.15) this.armed = 1; /* whoever still holds the button from hammering simply goes on with the bellows */ let v = this.v; const slow = lerp(.40, .17, smooth(.45, .74, v)); v += dt * (on ? slow * (n ? 1.15 : 1) : -.025 * (v > .3 ? 1 : -3)); this.blow = damp(this.blow || 0, on ? 1 : 0, 6, dt); if (on && !was) sfx('hiss', .25); down = on ? down + dt : 0;
      const over = clamp((v - z[1]) / .12); if (v > z[0] && Math.random() < dt * (8 + 80 * over)) this.spray(this.body.position.x + (Math.random() - .5) * 2, this.body.position.y + .7, this.body.position.z, 2 + over * 5, { v: 2.4, up: 2.6, c: [8, 6, 3], life: .5, size: .04 }); this.hot(v);
      ui.gauge('h', { label: 'Heat', v: v / 1.05, zone: [z[0] / 1.05, z[1] / 1.05], text: v < z[0] - .12 ? 'Not hot enough' : v < z[0] ? 'Nearly' : v <= z[1] ? 'Welding heat' : 'It’s burning' });
      const out = was && !on; was = on; if (out && v < z[0] - .1) { if (v > .5 && !warned) { warned = 1; ui.flash('Not hot enough yet', 'bad'); } return; }
      if (out || v >= 1.03) { const d = v < z[0] ? (z[0] - v) * 4.5 : v > z[1] ? (v - z[1]) * 4 : 0, s = clamp(1 - d); this.score.heat.push(s); ui.flash(s > .95 ? 'Just right' : v < z[0] ? 'A bit cold' : s > .5 ? 'A bit too hot' : 'Some of it has burned', s > .6 ? 'good' : 'bad'); this.blow = 0; loop('fire', 0); this.armed = 0; this.out(then); }
    };
  }
  out(then, y = TOPY) { const a = this.body.position.clone(); let t = 0; ui.clear(); this.mode = 'out'; this.cam([0, 7.4, 7.6], [0, 3.15, 0]); this.tick = dt => { t += dt; const q = smooth(0, 1, clamp(t / .62)); this.body.position.set(a.x * (1 - q), lerp(a.y, y, q) + Math.sin(q * PI) * 2.4, a.z * (1 - q)); if (q >= 1) then(); }; }

  // ---------- the hammer: every part of it has to be struck while it is hot ----------
  weld() {
    const B = this.bar, K = B.K, W = new Float32Array(NU + 1), H = this.ham, amt = (this.n ? .62 : .5) * Math.pow(this.o.power || 1, .3), z = this.zone; let an = 1, hx = 0, hit = 1, wild = 0, cold = 0, fin = 0, v0 = this.v, sent = 0; K.fill(0); this.mode = 'weld'; this.at(); H.visible = true; this.btns(); const ch = new Chart('Welded'); ui.hint('Strike it from end to end while it glows, until it holds everywhere.');
    this.probe = { W, x: i => B.Y[i] - B.len / 2, L: () => B.len };
    this.tick = dt => {
      const mx = clamp(input.x / (input.touch ? .62 : .5), -1, 1); hx = damp(hx, mx * B.len / 2, 22, dt); this.hot(Math.max(.2, this.v - dt * (.045 + .03 * this.v) / (1 + .3 * this.K('coal')))); const fk = clamp((this.v - .5) / .2); an += dt * 1.15; if ((input.press || input.down && an > .34) && an > .16 && !fin) { an = 0; hit = 0; }
      const w = an < .07 ? 1 - an / .07 : an < .1 ? 0 : clamp((an - .1) / .16); let i0 = 0; while (i0 < NU && B.Y[i0] - B.len / 2 < hx) i0++; const top = TOPY + B.h / (1 + (L1 / L0 - 1) * K[i0]); H.position.set(hx, top + 1.7 * w + .01, 0); H.rotation.z = -.5 * w;
      if (an >= .07 && !hit) { hit = 1; if (fk > .08) { if (this.strips) { this.strips.removeFromParent(); this.strips = null; B.mesh.visible = true; } let mv = 0; for (let i = 0; i <= NU; i++) { const d = (B.Y[i] - B.len / 2 - hx) / .62, g = Math.exp(-d * d) * amt * (.4 + .6 * fk), o = W[i]; W[i] = Math.min(1.4, o + g); mv += Math.min(1, W[i]) - Math.min(1, o); } if (mv < 1.5) wild++; for (let i = 0; i <= NU; i++) K[i] = Math.min(1, W[i]); B.shape({}); sfx('hammer', .74 + .1 * this.n); this.shake = .12; this.spray(hx, top, 0, 16 + fk * 26, { v: 4.6, c: [8 * fk + 1, 3.4 * fk, .7 * fk], life: .6, size: .045, fl: TOPY + .03 }); } else { cold++; sfx('dull'); } }
      let s = 0; for (let i = 0; i <= NU; i++) s += Math.min(1, W[i]); s /= NU + 1; ch.draw([...Array(NX)].map((_, i) => W[Math.round(i / (NX - 1) * NU)]), { max: 1.3, zone: [.9, 1.3], at: i0 / NU, col: v => v > .9 ? '#7fd9bf' : '#d9a441', t: Math.round(s * 100) + '%' }); ui.gauge('t', { label: 'Heat', v: this.v / 1.05, zone: [.56 / 1.05, 1], text: this.v > .56 ? 'Hot enough' : 'Too cold' });
      if (!fin && this.v < .52 && s < .955) { if (!sent) { sent = 1; ui.flash('Too cold: back into the fire', 'bad'); this.score.weld.push(clamp(.35 + .4 * s)); H.visible = false; const keep = W.slice(); return this.heat(() => { this.weld(); this.probe.W.set(keep); K.set(keep.map(q => Math.min(1, q))); B.shape({}); }); } }
      if (!fin && s >= .955) { fin = .001; const sc = clamp(1.06 - wild * .05 - cold * .08); this.score.weld.push(sc); ui.flash(sc > .82 ? 'It holds' : 'It holds, more or less', sc > .5 ? 'good' : 'bad'); void v0; void z; this.btns([]); }
      if (fin) { fin += dt; for (let i = 0; i <= NU; i++) K[i] = lerp(K[i], 1, 1 - Math.exp(-dt * 8)); B.shape({}); if (fin > .55) { H.visible = false; K.fill(1); B.shape({}); this.n < NMIN ? this.fold() : this.choose(); } }
    };
  }

  // ---------- cut it in the middle, and lay one half over the other ----------
  fold() {
    this.mode = 'fold'; ui.clear(); this.btns(); const B = this.bar, half = () => { const q = new Body(this.mat); q.K.fill(1); q.shape({ l: L0 / 2 }); return q; }, a = half(), b = half(), pv = new THREE.Group(), G = new THREE.Group(), ch = add(this.scene, rbox(.16, 1.1, W0 * 1.5, .03), M.steel(), 0, 0, 0), hd = add(ch, cyl(.09, .09, 2.6, 12), M.handle(), 0, .5, 1.9, PI / 2); hd.castShadow = true; this.body.add(G); G.visible = false; a.mesh.position.set(-L1 / 4, H1 / 2, 0); b.mesh.position.set(L1 / 4, -H1 / 2, 0); pv.position.set(0, H1, 0); pv.add(b.mesh); G.add(a.mesh, pv); for (const q of [a, b]) q.mesh.position.y += 0;
    ui.hint('Cut it in the middle, and fold one half over the other.'); this.cam([1.4, 6.4, 8.2], [0, 3.4, 0]); let t = 0, cut = 0, set = 0; const C = (q, h) => { q.geo.computeBoundingBox(); const bb = q.geo.boundingBox; return h - (bb.max.z + bb.min.z) / 2; }; a.mesh.position.y = C(a, H1 / 2); b.mesh.position.y = C(b, -H1 / 2);
    this.tick = dt => {
      t += dt; this.hot(Math.max(.62, this.v - dt * .1)); ch.position.set(0, TOPY + .62 + (t < .28 ? 2.2 * (1 - t / .28) : t < .42 ? H1 * .1 : 2.4 * smooth(.42, .8, t)), 0); if (t > .28 && !cut) { cut = 1; sfx('clank'); this.shake = .1; this.spray(0, TOPY + H1, 0, 26, { v: 3.6, c: [7, 3, .7], life: .5, size: .04, fl: TOPY }); B.mesh.visible = false; G.visible = true; }
      const q = smooth(0, 1, clamp((t - .5) / .55)); pv.rotation.z = PI * q; G.position.x = L1 / 4 * smooth(0, 1, clamp((t - .95) / .3)); if (q >= 1 && !set) { set = 1; sfx('hammer', .7); this.shake = .1; this.spray(-L1 / 4, TOPY + H1, 0, 18, { v: 3, c: [6, 2.4, .5], life: .5, size: .04, fl: TOPY }); }
      if (t > 1.35) { ch.removeFromParent(); G.removeFromParent(); B.K.fill(0); B.shape({}); B.mesh.visible = true; this.rest(); this.n++; this.look2(); this.cool = .46; this.heat(() => this.weld()); }
    };
  }
  rest() { this.bar.mesh.position.set(0, this.bar.h / 2, 0); } // it lies on the anvil
  look2() { const F = folded(this.o.al, this.ps(Math.max(2, this.n + 1), this.w, .9)).F; for (let i = 0; i < 3; i++) this.mat.userData.u['uF' + (i + 1)].value.setRGB(...F[i]); }
  choose() {
    this.mode = 'choose'; ui.clear(); this.cam([0, 6.8, 7.4], [0, 3.1, 0]); const n = this.n, more = n < NMAX; ui.hint(`${layers(n)} layers. ${more ? 'You can fold it once more: the lines get finer, but thin layers burn more easily.' : 'Finer than this they would run into each other.'}`);
    this.btns([...(more ? [{ label: `Fold it again: ${layers(n + 1)} layers`, key: 'F', code: 'KeyF', fn: () => this.fold() }] : []), { label: 'Twist it', key: 'T', code: 'KeyT', fn: () => { this.step(2); this.square(() => this.heat(() => this.twist())); } }, { label: 'Leave it straight', key: 'E', code: 'KeyE', pri: 1, fn: () => { this.score.twist = undefined; this.flat(); } }]); this.tick = dt => this.hot(Math.max(.3, this.v - dt * .02));
  }

  // ---------- one end in the vice, the wrench on the other, and round ----------
  square(then) { const B = this.bar; let t = 0; this.btns(); ui.hint(''); this.ham.visible = true; let k = 0; const c = L1 * W0 * H1 / 4.0, q0 = Math.sqrt(c); B.K.fill(0); this.tick = dt => { t += dt; const q = clamp(t / .9); B.shape({ l: lerp(L1, 4.0, q), w: lerp(W0, q0, q), h: lerp(H1, q0, q) }); this.rest(); const p = (t * 3.4) % 1; this.ham.position.set(lerp(-1.6, 1.6, q), TOPY + B.h + 1.2 * Math.abs(Math.cos(p * PI)), 0); if (Math.floor(t * 3.4) > k) { k++; sfx('hammer', .9); this.spray(this.ham.position.x, TOPY + B.h, 0, 10, { v: 3, c: [5, 2, .4], life: .4, size: .035, fl: TOPY }); } if (q >= 1) { this.ham.visible = false; this.sq = q0; then(); } }; }
  twist() {
    const B = this.bar, q0 = this.sq, Y = TOPY + 1.35, V = new THREE.Group(), T = new THREE.Group(); this.mode = 'twist'; this.at(Y - q0 / 2); this.rest(); this.scene.add(V, T); for (const s of [-1, 1]) add(V, rbox(.62, 1.15, .42, .05), M.steel(), -2.1, Y - .1, s * (q0 / 2 + .2)); add(V, rbox(.9, .8, 1.5, .08), M.iron(), -2.1, TOPY + .4, 0); add(V, cyl(.13, .13, 2.5, 16), M.steel(), -2.1, Y - .5, .5, PI / 2); add(V, cyl(.05, .05, 1.3, 10), M.steel(), -2.1, Y - .5, 1.72);
    T.position.set(1.95, Y, 0); for (const s of [-1, 1]) { add(T, rbox(.24, .16, q0 + .5, .04), M.steel(), 0, s * (q0 / 2 + .08), 0); add(T, rbox(.24, q0 + .3, .15, .04), M.steel(), 0, 0, s * (q0 / 2 + .075)); add(T, cyl(.075, .06, 1.9, 14), M.steel(), 0, 0, s * (q0 / 2 + 1.05), PI / 2); add(T, new THREE.SphereGeometry(.1, 16, 12), M.steel(), 0, 0, s * (q0 / 2 + 2.0)); }
    this.cam([1.2, 6.6, 9.2], [0, 4.1, 0]); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to turn the wrench. A little gives ribbons, a lot gives stars. Never turn it when it’s cold.`); let held = 0, om = 0, w = this.w, strain = this.strain || 0, over = 0, told = 0; const TN = 1.5, clear = () => { V.removeFromParent(); T.removeFromParent(); }, enough = () => { if (over) return; if (w < .1) return ui.flash('That’s hardly a twist at all', 'bad'); over = 1; clear(); this.w = Math.round(w * 20) / 20; this.score.twist = clamp(1 - strain * .55); ui.flash(this.score.twist > .8 ? 'Even all the way' : 'It has a few cracks', this.score.twist > .5 ? 'good' : 'bad'); this.at(); this.flat(w * TN); }, again = () => { if (over) return; over = 1; clear(); this.w = w; this.strain = strain; const y = this.body.position.y; void y; this.heat(() => this.twist()); };
    this.btns([{ label: 'That’s enough', key: 'E', code: 'KeyE', pri: 1, fn: enough }, { label: 'Back in the fire', key: 'R', code: 'KeyR', fn: again }]); this.probe = { w: () => w };
    this.tick = dt => {
      if (over) return; this.hot(Math.max(.2, this.v - dt * .058 / (1 + .3 * this.K('coal')))); const cold = this.v < .52, on = input.down && this.armed; if (!input.down || (held += dt) > .5) this.armed = 1; om = damp(om, on ? (cold ? .07 : .30) : 0, 7, dt); w = Math.min(1, w + om * dt); if (on && cold) { strain += dt; this.shake = .04; if (told < 1) { told = 1; ui.flash('It’s cracking: too cold', 'bad'); sfx('crack'); } } B.shape({ l: 4.0, w: q0, h: q0, tw: w * TN }); T.rotation.x = -w * TN * TAU; if (on && Math.random() < dt * 5) this.spray((Math.random() - .5) * 3, Y, 0, 2, { v: 1.4, c: [5, 2, .4], life: .5, size: .03, fl: TOPY });
      this.mat.userData.u.uF3.value.g = w; ui.gauge('w', { label: 'Twist', v: w, text: ['Straight', 'A little', 'A lot'][twistOf(w)] }); ui.gauge('t', { label: 'Heat', v: this.v / 1.05, zone: [.56 / 1.05, 1], text: cold ? 'Too cold' : 'Hot enough' }); if (w >= 1) enough();
    };
  }
  // Hammered out flat, ready to be etched
  flat(tw = 0) {
    this.mode = 'flat'; ui.clear(); this.btns(); ui.hint(''); const B = this.bar, sq = !!tw; let t = 0, k = 0; const a = sq ? { l: 4.0, w: this.sq, h: this.sq } : { l: L1, w: W0, h: H1 }, b = { l: 4.5, w: 1.05, h: .24 }; B.K.fill(0); this.ham.visible = true; this.cam([0, 6.8, 7.6], [0, 3.1, 0]); this.tick = dt => { t += dt; const q = smooth(0, 1, clamp(t / 1.1)); B.shape({ l: lerp(a.l, b.l, q), w: lerp(a.w, b.w, q), h: lerp(a.h, b.h, q), tw: tw * (1 - q) }); this.rest(); this.hot(Math.max(.3, this.v - dt * .1)); const p = t * 3.6, c = p % 1; this.ham.position.set([-1.5, .9, -.3, 1.6][Math.floor(p) % 4], TOPY + B.h + 1.5 * (1 - Math.abs(2 * c - 1) ** .5), 0); if (Math.floor(p) > k) { k++; sfx('hammer', .8); this.shake = .08; this.spray(this.ham.position.x, TOPY + B.h, 0, 12, { v: 3.4, c: [5, 2, .4], life: .5, size: .04, fl: TOPY }); } if (t > 1.25) { this.ham.visible = false; this.etch(); } };
  }

  // ---------- the acid ----------
  etch() {
    this.mode = 'etch'; this.step(3); ui.clear(); const ps = this.ps(this.n, this.w, .95), F = folded(this.o.al, ps).F, F0 = folded(this.o.al, ps, null, 0).F, m = this.em = workMaterial(folded(this.o.al, ps), { lump: .012, fs: 1 }); this.bar.mesh.visible = false; const E = new Body(m, [1, 0, .72, 0]); E.shape({ l: 4.5, w: 1.05, h: .24 }); this.armed = 0; const G = this.G = new THREE.Group(), T = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: 0x6a5140, roughness: .34 }), Y = TOPY; const W = []; this.scene.add(G); G.add(T); T.add(E.mesh); this.hot(.05); this.fire.intensity = 0;
    add(G, rbox(5.9, .16, 2.3, .06), st, 0, Y + .08, 0); for (const s of [-1, 1]) { add(G, rbox(5.9, 1.0, .17, .06), st, 0, Y + .5, s * 1.07); add(G, rbox(.17, 1.0, 2.3, .06), st, s * 2.87, Y + .5, 0); } const lq = add(G, new THREE.PlaneGeometry(5.6, 2.0), new THREE.MeshStandardMaterial({ color: 0x27331c, roughness: .05, metalness: .1, transparent: true, opacity: .74, depthWrite: false }), 0, Y + .74, 0, -PI / 2); lq.castShadow = false; for (const s of [-1, 1]) { const x = s * 1.95; add(T, new THREE.TorusGeometry(.60, .035, 10, 40), M.brass(), x, 0, 0, 0, PI / 2).scale.set(1, .30, 1); W.push(add(G, cyl(.03, .03, 7, 8), M.brass(), x, 0, 0)); }
    this.key.intensity = 5; this.cam([0, 8.8, 9.6], [0, 4.4, 0]); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to lower it into the acid. Let go to lift it out and look. Stop when the lines are crisp: too long, and the acid eats them away.`); let held = 0, e = 0, y = 0, over = 0, bub = 0; const hang = () => { for (const w of W) { const a = T.rotation.x, k = .60; w.position.set(w.position.x, T.position.y + 3.5 + Math.sin(a) * k + .02, -Math.cos(a) * k); } }; /* the wires hang from above, and hold it by the edge that is further away */ const z = [.70, .70 + .19 + .02 * this.K('even')], col = () => { const k = Math.pow(clamp(e / z[0]), .8), o = clamp((e - z[1]) / .4); for (let i = 0; i < 2; i++) m.userData.u['uF' + (i + 1)].value.setRGB(...F[i].map((v, j) => lerp(F0[i][j], v, k) * (1 - .5 * o))); m.userData.u.uPol.value = .72 - .5 * o; }; col();
    const done = () => { if (over) return; if (e < .3) return ui.flash('There’s hardly anything to see yet', 'bad'); over = 1; const d = e < z[0] ? z[0] - e : e > z[1] ? e - z[1] : 0; this.score.etch = clamp(1 - d * 2.3); ui.flash(this.score.etch > .82 ? 'Every line is there' : e < z[0] ? 'A bit pale' : 'The acid had it too long', this.score.etch > .5 ? 'good' : 'bad'); sfx('hiss', .5); this.after(.9, () => this.show()); }; this.btns([{ label: 'Wash it off', key: 'E', code: 'KeyE', pri: 1, fn: done }]); this.probe = { e: () => e, z }; T.position.y = Y + 2.4;
    this.tick = dt => { const on = input.down && this.armed && !over; if (!input.down || (held += dt) > .7) this.armed = 1; y = damp(y, on ? 1 : 0, 6, dt); T.position.y = lerp(Y + 2.35, Y + .4, y); T.rotation.x = .95 * (1 - y); hang(); if (y > .8) { e = Math.min(1.15, e + dt * .2); bub += dt * 26; while (bub > 1) { bub--; this.dust.add((Math.random() - .5) * 4.6, Y + .78, (Math.random() - .5) * 1.4, 0, .5 + Math.random() * .7, 0, { life: .7, size: .05, size1: .22, c: [.8, .9, .6], a: .2 }); } if (!this.fz) { this.fz = 1; loop('fire', .16); } } else if (this.fz) { this.fz = 0; loop('fire', 0); } col(); ui.gauge('e', { label: 'Etched', v: e / 1.15, zone: [z[0] / 1.15, z[1] / 1.15], text: e < .25 ? 'Nothing yet' : e < z[0] ? 'Coming' : e <= z[1] ? 'Crisp' : 'Too long' }); };
  }
  after(t, fn) { let k = t; const T = this.tick; void T; this.tick = dt => { k -= dt; if (k <= 0) fn(); }; }
  total() { const s = this.score, av = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : .5, h = av(s.heat), w = av(s.weld), t = s.twist ?? (h + w) / 2; this.av = { h, w }; return Math.round(clamp((.36 * h + .32 * w + .12 * t + .20 * (s.etch ?? .5)) * (1 + .02 * this.K('even'))) * 1000) / 1000; }
  show() {
    this.over = 1; stopLoops(); ui.clear(); ui.buttons([]); ui.hint(''); this.G?.removeFromParent(); const q = this.total(), ps = { n: this.n, w: this.w, s: this.o.s, q, a: this.o.a, b: this.o.b }, m = workMaterial(folded(this.o.al, ps), { lump: .012, fs: 1 }), B = new Body(m, [1, 0, .8, 0]), S = new THREE.Group(), T = new THREE.Group(), y = TOPY; this.key.intensity = 4.6; B.shape({ l: 4.2, w: 1.15, h: .3 }); T.add(B.mesh); S.add(T); T.position.y = y + 1.12; T.rotation.x = .72; this.scene.add(S); add(S, rbox(3.0, .16, 1.5, .06), M.handle(), 0, y + .08, 0); /* a small rest: two arms that it lies on, each with a lip at the lower end, on a post */ for (const s of [-1, 1]) { add(T, rbox(.13, .08, 1.24, .02), M.brass(), s * 1.05, -.19, .03); add(T, rbox(.13, .34, .08, .02), M.brass(), s * 1.05, -.06, .62); add(S, cyl(.055, .07, .86, 16), M.brass(), s * 1.05, y + .55, .13); } this.cam([0, 7.4, 8.2], [0, 4.1, 0]); let t = 0; this.tick = dt => { t += dt; S.rotation.y = .42 * Math.sin(t * .7); }; sfx(q > .8 ? 'quest' : 'good');
    this.probe = { q, ps }; const s = this.score, b = [['Heat', this.av.h], ['Weld', this.av.w], ...(s.twist !== undefined ? [['Twist', s.twist]] : []), ['Etching', s.etch]], d = this.o.describe?.({ q, n: this.n, w: this.w }) || ''; ui.step(9); setTimeout(() => { if (this.gone) return; ui.reveal({ name: `${patName(ps)}, ${layers(this.n)} layers`, grade: grade(q), bars: b.map(([n, v]) => [n, v ?? 0]), text: d, buttons: [{ label: 'Done', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone({ q, n: this.n, w: this.w, s: this.o.s }) }] }); }, 1300);
  }
  dispose() { this.gone = 1; this.scene.remove(this.set); super.dispose(); }
}
return { Steel };
})();
const { Steel } = $craft_steel;

let G = null; export const bind = g => { G = g; G.steel = open; }; const point = () => { tw().sp = (tw().sp || 0) + 1; };
export const on = () => !!S.dc?.ps, book = () => S.pw ||= { k: {}, t: 0, d: [] }, seen = () => Object.keys(S.pw?.k || {}).length;
const HEART = 5, LOSS = .94, GOOD = .7, heartQ = () => Math.min(.92, .8 + .015 * X.sk('coal') + .015 * X.sk('even')), C = { a: null, b: null, g: 0, h: -1 };
// Half of the one and half of the other. If that would be one of the special mixtures, take a little more of one of them: the layers stay layers, they don't become a mixture
export function halves(a, b) { const fa = alloy(a).f, fb = alloy(b).f; for (const d of [0, .04, -.04, .08, -.08, .12, -.12, .16, -.16]) { const s = .5 + d, c = {}; for (const k of MK) { const v = fa[k] * s + fb[k] * (1 - s); if (v > .0005) c[k] = Math.round(v * 1000) / 1000; } if (!blendOf(alloy(c, 1).f)) return { c, s }; } return null; }
const apart = (a, b) => { const fa = alloy(a).f, fb = alloy(b).f; return MK.reduce((t, k) => t + Math.abs(fa[k] - fb[k]), 0) >= .16; };
const tooHard = c => hardness(c) > upv('forge') + .001, short = c => metalName(c).toLowerCase(), r1 = v => Math.round(v * 10) / 10, seedOf = () => 1 + Math.floor(Math.random() * 96);
// What stands in the way of two bars, or ''
function why(a, b) { if (a === b) return 'It’s in it already'; if (b.ps) return 'It has a pattern already'; if (tooHard(b.comp)) return 'Your forge can’t work this yet'; if (!apart(a.comp, b.comp)) return 'It’s nearly the same metal'; const h = halves(a.comp, b.comp); if (!h) return 'They would run into each other'; const c = Mixes.badOf(h.c); return Mixes.knows(c) ? 'These two won’t hold together' : ''; }

export function open() {
  const K = P.kit; P.sheet('Patterned metal', () => seen() ? `Two bars, folded until you can’t count the layers. You have made ${seen()} of ${PALL} patterns` : 'Two bars, folded until you can’t count the layers', draw => {
    const bars = S.ingots, plain = bars.filter(b => !b.ps && !tooHard(b.comp)), f = book(); if (!plain.includes(C.a)) C.a = plain.slice().sort((x, y) => hardness(y.comp) - hardness(x.comp) || y.mass - x.mass)[0] || null; if (C.a && (!C.b || !bars.includes(C.b) || why(C.a, C.b))) C.b = plain.filter(b => !why(C.a, b)).sort((x, y) => hardness(y.comp) - hardness(x.comp) || y.mass - x.mass)[0] || null;
    const h = C.a && C.b ? halves(C.a.comp, C.b.comp) : null, most = h ? Math.floor(Math.min(C.a.mass / h.s, C.b.mass / (1 - h.s), Mixes.joint() / LOSS)) : 0, ok = h && most >= 20; if (ok) C.g = Math.min(most, Math.max(20, C.g || Math.min(most, 220))); const ga = ok ? r1(C.g * h.s) : 0, gb = ok ? r1(C.g - ga) : 0, out = Math.round(C.g * LOSS), frees = ok && (C.a.mass - ga < 1 || C.b.mass - gb < 1), full = room('ingot') < 1 && !frees, heart = f.t >= HEART;
    const known = Object.keys(f.k).map(Number); if (!known.includes(C.h)) C.h = known.sort((x, y) => f.k[y] - f.k[x])[0] ?? -1; const psOf = (id, q, s = 7) => ({ n: id % 4 + NMIN, w: [0, .35, .9][id >> 2], s, q, a: C.a.comp, b: C.b.comp }), go = () => ({ a: C.a, b: C.b, c: h.c, ga, gb, out });
    const cells = (cur, set, w) => P.grid(...bars.filter(b => !b.ps).map(b => { const no = w(b), c = P.kit.barCell(b, no ? null : () => { set(b); draw(); }, b === cur ? 'on' : no ? 'lock' : '', no || undefined); return c; }));
    return P.split(el('div', '', P.h4('One bar'), bars.some(b => !b.ps) ? cells(C.a, b => { if (b === C.b) C.b = C.a; C.a = b; }, b => b.ps ? 'It has a pattern already' : tooHard(b.comp) ? 'Your forge can’t work this yet' : '') : P.empty('No bars yet. Melt some ore at the furnace.'),
      C.a ? P.h4('The other one') : null, C.a ? cells(C.b, b => { C.b = b; }, b => why(C.a, b)) : null, ok ? P.h4('How much') : null, ok ? K.slider('Grams of metal', C.g, 20, most, 1, v => `${v} g, for a bar of ${Math.round(v * LOSS)}`, v => { C.g = v; }, draw) : null,
      P.h4(`Patterns, ${seen()} of ${PALL}`), seen() ? P.grid(...PATS.flat().map((n, id) => { const q = f.k[id]; return q === undefined ? K.cell(P.pic.blank?.() || el('div', 'noseal', '?'), 'Not found yet', `${layers(id % 4 + NMIN)} layers`, null, null, 'lock') : K.cell(P.pic.bar({ comp: h?.c || { fe: 1 }, mass: 100, q: 1, ps: C.a && C.b ? psOf(id, q) : { ...psIron, n: id % 4 + NMIN, w: [0, .35, .9][id >> 2] } }), n, `${layers(id % 4 + NMIN)} layers. Best: ${Math.round(q * 100)}`, null, heart ? () => { C.h = id; draw(); } : null, heart && id === C.h ? 'on' : ''); })) : el('p', 'note', 'How often you fold it and how far you twist it decides what you’ll see in the end. And no two bars ever look the same.')),
    el('div', '', ok ? el('div', 'bigpic', P.pic.item({ design: S.arms?.includes('sword') ? 'sword' : 'seax', comp: h.c, trim: { cu: .8, sn: .2 }, gems: [], skip: [], q: .9, sc: {}, ps: psOf(C.h >= 0 ? C.h : 1, .9) })) : null, el('div', 'bigv', ok ? `${metalName(C.a.comp)} and ${short(C.b.comp)}` : 'Two bars'), el('p', 'note', 'The harder one holds the edge and the softer one keeps it from breaking. Whatever you make out of it is worth more, hits harder and does more for you when you wear it. Jewellery can be made of it as well.'),
      ok ? K.stat('Takes', `${Math.round(ga)} g of the one, ${Math.round(gb)} g of the other`) : null, ok ? K.stat('Makes', `a bar of ${out} grams`) : null, ok ? K.stat('Workmanship is worth', `up to ${Math.round(100 * psWork({ n: 5, w: 1, q: 1 }))}% more`) : null, f.t ? K.stat('Good ones so far', String(f.t)) : null,
      el('div', 'acts', btn('Start work', () => begin(go(), draw), { pri: 1, key: 'E', code: 'KeyE', off: !ok || full }), heart && C.h >= 0 ? btn(`By heart: ${PATS.flat()[C.h]}, ${Math.round(heartQ() * 100)}`, () => { const o = go(); if (broke(o, draw)) return; close(true); finish(o, { q: heartQ(), n: C.h % 4 + NMIN, w: [0, .35, .9][C.h >> 2], s: seedOf() }, 1); }, { off: !ok || full }) : null),
      full ? el('p', 'warn', `${fullOf('ingot')}. Use up one of the two, or make room first.`) : !C.a ? el('p', 'warn', bars.length ? 'You need a bar that your forge can work and that has no pattern yet.' : 'You need two bars of different metals.') : !C.b ? el('p', 'warn', 'You need a second bar, of a different metal.') : null, heart ? null : el('p', 'note', f.t ? `After ${HEART - f.t} more good ${HEART - f.t > 1 ? 'ones' : 'one'} you’ll be able to do it by heart.` : 'After five good ones you’ll be able to do it by heart.'), el('div', 'acts', btn('Back to the plan', () => { close(true); G.goPlan(); }))));
  });
}
const psIron = { s: 7, q: .9, a: { fe: 1 }, b: { fe: .8, co: .2 } };
// Two metals that don't go together: you find that out with two small pieces
function broke(o, draw) { const c = Mixes.badOf(o.c); if (!c) return false; for (const b of [o.a, o.b]) b.mass = r1(b.mass - Math.min(5, b.mass)); S.ingots = S.ingots.filter(b => b.mass >= 1); S.slag = (S.slag || 0) + 10; Mixes.learn(c); sfx('crack'); toast(`You tried it with two small pieces first, five grams each. They came apart as soon as they were cold. ${c.why}`, 'bad', 9000); changed('stock'); C.b = null; draw(); return true; }
function begin(o, draw) {
  if (broke(o, draw)) return; close(true); const home = () => G.toRoom('smithy', 'forge'), s = seedOf(), A = alloy(o.a.comp), B = alloy(o.b.comp);
  G.stage(() => new Steel({ al: alloy(o.c), a: { ...o.a.comp }, b: { ...o.b.comp }, s, name: `${metalName(o.a.comp)} and ${short(o.b.comp)}`, sk: X.sk, power: upv('hammer') * (1 + .1 * X.sk('arm')) * (1 + X.sk('w:swift') + X.sk('w:haste')), describe: r => { const id = patOf(r), f = book(); return `A bar of ${o.out} grams. What you make out of it: the work is worth ${Math.round(100 * psWork(r))}% more.${f.k[id] === undefined ? ' You haven’t made this pattern before.' : ''}`; },
    onCancel: begun => { if (!begun) return home(); P.sheet('Put it down?', 'You keep both bars, but you will have to start this again.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Put it down', () => { close(true); home(); })), { size: 'small' }); }, onDone: r => finish(o, r) })); void A; void B;
}
function finish(o, r, heart) {
  const f = book(), id = patOf(r), nw = f.k[id] === undefined, q0 = (o.a.q * o.ga + o.b.q * o.gb) / (o.ga + o.gb), ps = { n: r.n, w: Math.round(r.w * 20) / 20, s: r.s, q: Math.round(r.q * 1000) / 1000, a: { ...o.a.comp }, b: { ...o.b.comp } };
  for (const [b, g] of [[o.a, o.ga], [o.b, o.gb]]) b.mass = r1(b.mass - g); S.ingots = S.ingots.filter(b => b.mass >= 1); S.ingots.push({ comp: o.c, mass: o.out, q: Math.round(Math.min(1, q0 * (.92 + .1 * r.q)) * 1000) / 1000, ps }); C.a = C.b = null; f.k[id] = Math.max(f.k[id] || 0, ps.q); const was = f.t; if (r.q >= GOOD) f.t++; S.stat.pats = (S.stat.pats || 0) + 1; X.gain(Math.round((heart ? 10 : 22 + 26 * r.q) + (nw ? 25 : 0))); G.clock(heart ? .4 : .7); changed('stock');
  const news = () => { if (nw) { const n = seen(); toast(n === PALL ? `${patName(ps)}. That was the last one: you have made all ${PALL} patterns.` : `A new pattern: ${patName(ps)}. That’s ${n} of ${PALL}.`, 'good', 7000); if (n === PALL) { X.gain(200); S.rep.renown += 8; changed('own'); } } if (was < HEART && f.t >= HEART) setTimeout(() => toast('You don’t have to think about it any more. From now on you can do the patterns that you know by heart.', 'good', 7000), 1500); };
  G.save(); if (heart) { sfx('good'); toast(`A patterned bar, ${o.out} grams: ${patName(ps)}, ${Math.round(ps.q * 100)}.`, 'good', 5000); news(); return open(); } return Promise.resolve(G.toRoom('smithy', 'forge')).then(news);
}
void metalValue; void crowns;

// ---------- what Brokk teaches ----------
// Six shapes that his family used to make. One for every new pattern that you bring him on something finished
export const TEACH = ['falchion', 'barbute', 'glaive', 'rapier', 'kite', 'flamberge'], next = () => TEACH.find(k => ARMS[k] && !S.arms.includes(k));
export const fitsBrokk = i => i.ps && !i.by && i.q >= .75 && i.ps.q >= GOOD && !book().d.includes(patOf(i.ps));
export function show(it) { const f = book(), k = next(); f.d.push(patOf(it.ps)); if (k) { S.arms.push(k); changed('buy'); } X.gain(40); changed('own'); return k; }
const SAYS = {
  falchion: ['Look at that. It goes round the knot like water round a stone. I could look at it all day.', 'My grandfather had a drawing that belongs to this kind of steel. A sword, but a short, broad one, for people who work in narrow places and have no patience. Take it with you. It has been in the drawer for long enough.'],
  barbute: ['Another one, and it\u2019s quite different! How does it know which way to go?', 'I found this for you. The pourers wore them at the big furnaces. Only your eyes and your mouth are free. You\u2019d be surprised how fond people are of their eyebrows.'],
  glaive: ['Don\u2019t say anything, I\u2019m counting the layers. ... No, I\u2019ve lost count. That\u2019s how it should be.', 'We used to have eight of these at the gate. The guards sharpened them every single evening for three hundred years, because there was nothing else to do. Now the blades are as thin as leaves. Somebody ought to make a new one.'],
  rapier: ['He holds it up against the lamp for a long time. \u201CI\u2019d have liked to show this to my father\u201D, he says.', 'This drawing is Orrin\u2019s own. His sister bet him a barrel of beer that nobody could make a blade longer than her arm and thinner than her thumb. She lost. She paid for the beer, and she wore the sword until she was ninety.'],
  kite: ['I keep telling my hands about the last one that you brought. They want to try it as well. They can\u2019t, but it\u2019s nice that they want to.', 'Here, a shield. There was one over the door of the great hall. The steel went into the gate when a hinge broke, and since then there has been one of painted wood up there. Nobody ever noticed. It was dark.'],
  flamberge: ['That makes six. My grandfather managed five in his whole life, and everybody told me that he was the best there ever was.', 'Then you should have this one, too. He called it the flame. It took him a whole winter, and nobody ever used it for anything. He said that it was enough to know that it could be done.'],
}, MORE = [['I thought that I\u2019d seen all of them by now. I\u2019m glad that I was wrong.', 'I haven\u2019t got any more drawings. But I\u2019ve got this, and it only gathers dust here. You\u2019ll know what to do with it.'], ['Put it here, under the lamp. Yes. That\u2019s a good one. That\u2019s a very good one.', 'Take a bit of ashsteel for it. No, take it. What would I do with it? I\u2019d only polish it.']];
// What he has to say about the piece, and what you get for it
export function present(it) { const k = show(it), n = book().d.length; if (k) return { L: SAYS[k], then: () => toast(`You can now make: ${ARMS[k].name.toLowerCase()}. ${ARMS[k].blurb}`, 'good', 8000) };
  if (n >= PALL) return { L: ['That\u2019s the last one, isn\u2019t it? All twelve. He only had names for the ones that he had seen, and he wrote the others down as question marks.', 'I\u2019m going to write them in now, with your name behind them. And maybe I\u2019ll leave a line free underneath. You never know.'], then: () => { point(); S.rep.renown += 10; changed('own'); toast('You have shown Brokk all twelve patterns. One more skill point for the smithy.', 'good', 8000); } };
  return { L: MORE[n % 2], then: () => { stow({ as: 150 }); toast('Brokk gives you 150 grams of ashsteel.', 'good', 5000); } }; }
export const topics = () => { const n = book().d.length; return { note: n >= PALL ? 'He has seen all twelve' : n ? `He has seen ${n} of ${PALL} patterns` : '', L: [...S.items, ...Object.values(S.worn || {}).map(w => w?.it).filter(Boolean)].filter(fitsBrokk), full: n >= PALL }; };
