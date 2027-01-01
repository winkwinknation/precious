// A walk in the forest. Every trip has a new map: clearings, paths between them, hills, water, trees. What stands in the clearings is in forestfit.js, what lives there in wildlife.js, the felling in felling.js.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, input } from './core.js';
import { Country, hash } from './country.js';
import { regions$REG as REG } from './core.js';
import { TREE } from './trees.js'; import { treeShape } from './country.js';

import { painted } from './logcut.js'; import { read, windOf } from './treeread.js';
import { flat } from './felled.js';
import { MATS } from './world.js';
import { light } from './tex.js';
import { hud } from './ui.js';
import * as Fit from './forestfit.js'; import * as Bow from './xbow.js'; import { course, carve, water, HALF } from './brook.js'; import { Sky } from './skies.js'; import { loop } from './audio.js';   import { Tend } from './tending.js';
import * as Wild from './wildlife.js';
import { Mine } from './mine.js';  import { dress } from './snow.js';






import * as Still from './stillwood.js';
import './landmarks.js';
import * as Lay from './lay.js';

import { WOOD } from './timber.js';
import { fade } from './ui.js';
import { sfx } from './audio.js';

import { animal, poseAnimal } from './wildkit.js';

import { maps } from './tex.js';
import { rod, W2 } from './room.js';
import { grid } from './props.js';
import { quadGeo, limbs } from './green.js';
import { boulder } from './forestfit.js';
import { toast } from './ui.js';

import { uTime } from './core.js';
import { Builder } from './world.js';
import { noise } from './tex.js';
import { sea, Afar } from './sea.js';
import { boat } from './marks.js';
import { rope } from './room.js';
import { Person, CAST } from './people.js';

import { inside, lantern } from './room.js';
import { barkOf } from './trees.js';
import { woodMat } from './woodtex.js';

import { Prints, Breath, aurora, tonight, snowy, ROOF } from './snow.js';
import { S } from './state.js';

import { mat } from './tex.js';
import { trunk } from './forestfit.js';
import { part, tick as logsMove } from './logcut.js';
import { strata$layer as layer, strata$hard as hard } from './core.js';
import { FOS, outline, plate, face, rimMat } from './fossils.js';

import { renderer } from './core.js';
import { upright } from './country.js';
import { inHand, hand, aim as aimHands, nearSide, heldAt, pickaxe } from './hands.js';
import { itemGroup, m2 } from './designs.js';
import { plan, crown, bend, trim, block, cutTo } from './felled.js';
import { lengths, notch, shrink, gone } from './logcut.js';
import { goes, way, ang as ang$treework, words, Lane, Chart } from './treeread.js';
import { alloy } from './metal.js';
// ---- felling.js
const $felling = (() => {
// Felling a tree by hand. First a notch on the side where it should fall, then the cut from behind, then it goes over, and you cut the trunk into logs where the marks are.
// Hold the button to lift the axe, and let go when the ring closes. Hit the mark. The wood opens where you hit it.




















// ---- treework.js
const $treework = (() => {
// Everything at a tree that is not the axe: the long saw, wedges, the hook, climbing, resin, bark, rods, and listening to the trunk. felling.js asks this file.










const HM = .74, RESIN = 26; // how many seconds a cup takes to fill
const wedgeGeo = () => { if (wedgeGeo.g) return wedgeGeo.g; const g = new THREE.BoxGeometry(.075, .05, .26), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) < 0) { P.setY(i, P.getY(i) * .08); P.setX(i, P.getX(i) * .9); } g.computeVertexNormals(); g.userData.keep = 1; return wedgeGeo.g = g; };

class Work {
  // N: the Felling that this belongs to. N.o.kit: { longsaw: { it, hard, pow }, wedges, loghook, irons, bknife }. N.o.lead: how much of all this you have been shown: 0 nothing, 1 what is in the way, 2 where it leans as well
  constructor(N) { this.N = N; this.F = N.F; this.run = 0; this.cups = []; this.lane = new Lane(N.F); this.chart = new Chart(); }
  get kit() { return this.N.o.kit || {}; } get lead() { return this.N.o.lead || 0; }
  has(k) { return this.kit[k] || null; }
  // Told once in a lifetime, and in a few words after that
  tell(k, long, short = '', kind = '', ms) { const T = this.N.o.told || (this.told ||= {}); if (!T[k]) { T[k] = 1; toast(long, kind, ms || Math.min(11000, 3200 + long.length * 42)); } else if (short) toast(short, kind, 3200); }

  // ---------- which tool ----------
  canSaw(k) { const s = this.has('longsaw'); return !!s && s.hard >= WOOD[k].hard - .001; }
  // The saw is for the cut from behind and for cutting a trunk up. The notch is always a matter for the axe
  get sawing() { const N = this.N, f = N.at; if (!f || this.axeOnly || f.L?.pk) return false; if (f.L) return this.canSaw(f.L.T.k) && f.L.r > .11; const C = f.T && N.cur?.T === f.T ? N.cur : null; return !!C && C.st === 1 && !C.wg && C.T.r > .13 && this.canSaw(f.T.k); }
  get two() { return !!this.has('longsaw'); }
  get hooking() { return !!this.N.at?.H && !!this.has('loghook'); }
  sawPow(r) { const s = this.has('longsaw'); return 1.42 * s.pow * (1 + .55 * clamp(r - .25, 0, .8)) * (1 + .09 * Math.min(5, this.run)) * (1 + .1 * (this.N.o.K?.('longpull') || 0)) * (this.mate?.on ? 1.5 : 1); }
  // Did this stroke follow the last one in good time?
  beat(good) { const t = this.F.t; this.run = good > .8 && t - (this.rt ?? -9) < 2.1 ? this.run + 1 : good > .8 ? 1 : 0; this.rt = t; }

  // ---------- the tools in your hands ----------
  model(k, up) { const M = this.M ||= {}, id = k + (up ? 1 : ''); if (M[id]) return M[id]; const it = this.has(k).it, G = new THREE.Group(), m = inHand(itemGroup(it, {})); m.scale.multiplyScalar(1 / 8); G.add(m); let H; if (k === 'longsaw') { m.rotation.z = PI / 2; m.position.x = .5625; /* it lies along x, teeth down, one handle in front of you */ H = up ? [hand('r', G, [.595, .045, 0], [.7, -.8, -1]), hand('l', G, [.595, -.075, 0], [.3, -.8, -1])] : [hand('r', G, [.595, .045, 0], [.5, -.62, .5]), hand('l', G, [.595, -.075, 0], [-.4, -.7, .55])]; } else { m.position.y = .06; H = [hand('r', G, [0, -.05, 0], [.42, -.5, .06]), hand('l', G, [0, -.32, 0], [-.2, -.6, .04])]; } this.F.camera.add(G); G.traverse(e => { e.castShadow = e.receiveShadow = false; e.frustumCulled = false; }); G.visible = false; this.sw0 ||= m.scale.y; G.userData.m = m; if (up) for (const h of H) { /* it is a long way from there to your shoulder */ const a = h.f.ax.clone().normalize(), L = 1.5, e = [a.x, a.y, a.z], R = [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) + L * e[i] * e[j])), S = h.arm.children[1], P = S.geometry.attributes.position; let s0 = 9; for (let i = 0; i < P.count; i++) s0 = Math.min(s0, P.getX(i) * e[0] + P.getY(i) * e[1] + P.getZ(i) * e[2]); /* it grows from the cuff outwards, so that it stays on the glove */ S.matrixAutoUpdate = false; S.matrix.set(...R[0], -L * s0 * e[0], ...R[1], -L * s0 * e[1], ...R[2], -L * s0 * e[2], 0, 0, 0, 1); } return M[id] = { G, H, a: 0 }; }
  // The saw lies in the cut and moves with your pull. It is placed in the world and not in front of your eyes
  poses(dt) {
    const N = this.N, F = this.F, c = F.camera, f = N.at; if (this.two) { const on = this.sawing, up = on ? !f.L : !!this.sUp; if (this.sUp !== up && this.sUp !== undefined) { const o = this.model('longsaw', this.sUp); o.a = 0; o.G.visible = false; } this.sUp = up; const S = this.model('longsaw', up); S.a = damp(S.a, on ? 1 : 0, 12, dt); S.G.visible = S.a > .04; if (on) { const pull = N.on ? Math.min(1, N.ch / this.rate) : 0; this.ph = damp(this.ph || 0, N.on ? pull : 0, N.on ? 30 : 13, dt); const X = this._x ||= V3(), Y = this._y ||= V3(), Z = this._z ||= V3(), p = this._p ||= V3(), R = this._m ||= new THREE.Matrix4();
        if (f.L) { /* across a trunk on the ground, teeth down, towards you */ const m = f.m, A = c.position; X.set(A.x - m.p.x, 0, A.z - m.p.z).normalize(); Y.set(0, 1, 0); p.copy(m.p); p.y += m.r * f.L.T.s * (1 - 2 * clamp(1 - m.hp)) + .055; p.addScaledVector(X, -.12 + .34 * this.ph); }
        else { /* level, in the cut behind the tree, the teeth away from you */ const C = N.cur, T = C.T, a = C.face + PI; Y.set(Math.sin(a), 0, Math.cos(a)); X.set(Math.cos(a), 0, -Math.sin(a)); if (X.dot(this._r ||= V3().set(1, 0, 0).applyQuaternion(c.quaternion)) < 0) X.negate(); this._r = null; p.set(T.x + (T.tx || 0) * .8, T.y + HM + .05, T.z + (T.tz || 0) * .8).addScaledVector(Y, C.R * T.s - C.d2 * T.s + .055).addScaledVector(X, -.10 + .34 * this.ph); }
        { const q = this.mate?.on ? Math.max(1, ((f.L ? f.m.r * f.L.T.s : N.cur.R * N.cur.T.s) * 2 + .78) / 1.125) : 1, W = this.saw ||= { p: V3(), X: V3(), Y: V3() }; this.sl = damp(this.sl || 1, q, 7, dt); S.G.userData.m.scale.y = this.sw0 * this.sl; W.p.copy(p); W.X.copy(X); W.Y.copy(Y); W.ph = this.ph; W.far = .5625 - 1.1575 * this.sl; W.up = up; W.t = F.t; } Z.crossVectors(X, Y); R.makeBasis(X, Y, Z).setPosition(p); c.updateMatrixWorld(true); R.premultiply(c.matrixWorldInverse.copy(c.matrixWorld).invert()); R.decompose(S.G.position, S.G.quaternion, this._s ||= V3()); } S.G.position.y -= on ? 0 : dt * 1.5; if (S.G.visible) { if (up) { S.G.updateMatrix(); S.H.forEach((h, i) => { h.e.set(.595, h.g.position.y, 0).applyMatrix4(S.G.matrix); h.e.x += i ? -.10 : .10; h.e.y -= .46; h.e.z += .20; }); } aimHands(S.H, c); } }
    if (this.has('loghook')) { const S = this.model('loghook'), on = this.hooking; S.a = damp(S.a, on ? 1 : 0, 10, dt); S.G.visible = S.a > .04; if (S.G.visible) { const k = N.on ? Math.min(1, N.ch / this.rate) : 0; this.hk = damp(this.hk || 0, k, 14, dt); S.G.position.set(.20 + .05 * this.hk, -.30 - (1 - S.a) * .6 - .06 * this.hk, -.62 + .20 * this.hk); S.G.rotation.set(-.95 + .5 * this.hk, .25, -.35 - .25 * this.hk); aimHands(S.H, c); } }
  }
  get rate() { return (this.sawing ? .5 : this.hooking ? .8 : .62) * (1 + .1 * (this.N.o.K?.('axeease') || 0)); }

  // ---------- what it will hit ----------
  opts(T) { return { wedges: !!this.has('wedges'), rope: !!T.rope }; }
  look(f) {
    const N = this.N, F = this.F; if (!this.lead || !f?.T || N.falling || this.up) return; const T = f.T; if (!this.said1) { this.said1 = 1; this.tell('lane', 'The strip of light on the ground shows where this tree will come down. Green is clear. Yellow brushes past other crowns, orange is hard ground, and red gets stuck in another tree. Walk round it until you like what you see, and cut the notch there.'); } if (this.lead > 1 && !this.said2 && this.said1 < F.t - 14 && T.ln?.k > .4) { this.said2 = 1; this.tell('lean', 'Look at the small drawing. The pale arrow shows which way the tree leans, together with its crown and the wind. It drifts that way when it falls.'); } if (this.said1 === 1) this.said1 = F.t; if (T.big) this.tell('old', 'This is a very old one. There are more logs in it than in three others, but it takes a while, and it needs a lot of room.'); const C1 = 0, C = N.cur?.T === T ? N.cur : null, face = C?.face ?? f.h.a, key = T.i + '|' + face.toFixed(1) + (T.rope ? 'r' : '') + (this.has('wedges') ? 'w' : '') + (F.gale?.ver || ''); if (key !== this.wk) { this.wk = key; const G = this.G = goes(F, T, face, this.opts(T)); this.real = way(F, T, G.against && !this.has('wedges') ? G.p.a : G.a); this.plain = way(F, T, face); }
    const know = this.lead < 2 || C && C.st > 0 || N.o.K?.('plumb'), G = this.G, W = know ? this.real : this.plain, a = !know ? face : G.against && !this.has('wedges') ? G.p.a : G.a; this.lane.show(T, a, W); this.chart.show(F, T, F.w.yaw, face, know ? { ...G, a } : { ...G, a: face }, W, { pull: this.lead > 1 && !T.rope });
  }
  // What to say about it under the ring
  line(T, C) { const s = this.line0(T, C) + (this.F.spc?.say?.(T, C) || ''), g = this.F.gale; return g && this.lead ? `${s}. ${g.say(this.N.o.K?.('gusts') || this.N.o.gusts)}` : s; }
  line0(T, C) { if (!this.lead || !this.G) return ''; const W = C?.st || this.N.o.K?.('plumb') || this.lead < 2 ? this.real : this.plain, G = this.G; if (W.k === 'wall') return '. There is no room for it on that side'; if (this.lead > 1 && G.against && !this.has('wedges') && !T.rope) return '. It wants to fall the other way'; if (W.k === 'sea') return W.full ? '. It would go over the edge, and the boat is full' : '. It would go over the edge'; if (W.k === 'hang') return `. It would catch on the ${WOOD[W.t.k]?.n.toLowerCase() || 'tree'} there`; if (W.k === 'hard') return W.fit ? '. Something is standing in the way' : '. It would come down on stone'; return this.lead > 1 && G.fwd && !C?.st ? '. It leans this way, so cut the notch deeper' : ''; }

  // ---------- each kind of wood has a way of its own ----------
  // Called with every blow. Returns how much of it goes into the wood
  own(T, C, good) {
    const F = this.F, k = T.k; if (k === 'ember') { C.heat = (C.heat || 0) + (this.sawing ? .16 : .27) * (F.weather?.rain > .5 ? .55 : 1); if (C.heat > 1) { C.heat = .72; F.shake = Math.max(F.shake || 0, .4); sfx('ignite'); for (let i = 0; i < 26; i++) { const a = Math.random() * TAU; F.fx.add(T.x + Math.sin(a) * T.r, T.y + HM, T.z + Math.cos(a) * T.r, Math.sin(a) * 3, 1 + Math.random() * 3, Math.cos(a) * 3, { life: .8, size: .03, c: [6, 2, .4], a: 1, grav: 6 }); } this.N.o.onBurn?.(); C.sum -= .5; this.tell('ember2', 'Emberwood gets hotter with every blow, and now it has spat fire at you. Wait until the glow in the cut has gone, and then go on.', 'It was too hot. Let it cool down.', 'bad'); return .25; } if (C.heat > .55) this.tell('ember', 'The cut is starting to glow. Emberwood gets hot when you work on it. Stop now and then and let it cool.'); }
    if (F.spc?.strain) { const q = F.spc.strain(T, C, good, this.sawing); if (q !== 1) return q; } /* frozen right through (winter.js) */
    if (k === 'moon') { const n = F.nightK > .5; if (!n) this.tell('moon', 'Moonash is hard as stone by day. After dark it opens, and then the axe goes into it like into any other tree.'); return n ? 1.35 : .62; }
    return 1;
  }
  // Where the mark is, seen round the trunk: in a yew the grain winds, and the mark goes with it
  twist(T, n) { return T.k === 'yew' ? [.34, -.12, .22, -.36, .05][n % 5] : T.k === 'holly' ? [.12, -.14][n % 2] : 0; }
  heat(dt) { const C = this.N.cur; if (!C || !C.heat) return; C.heat = Math.max(0, C.heat - dt * .17); if (C.heat > .35 && Math.random() < dt * 26 * C.heat) { const a = C.st ? C.face + PI : C.face, T = C.T; this.F.fx.add(T.x + Math.sin(a) * T.r * .9, T.y + HM, T.z + Math.cos(a) * T.r * .9, (Math.random() - .5) * .5, .4 + Math.random() * .7, (Math.random() - .5) * .5, { life: .5 + Math.random() * .5, size: .012 + .012 * C.heat, c: [5, 1.7, .3], a: 1, grav: -.4 }); } }

  // ---------- wedges ----------
  wedge(C) { const F = this.F, K = this.has('wedges'), g = new THREE.Group(), m = m2(alloy(K.it.comp)); C.wg = { n: 0, need: (1.6 + 4.2 * C.go.p.k * (.7 + C.T.r)) / K.pow, g, L: [] }; for (const o of [-.42, 0, .42]) { const e = new THREE.Mesh(wedgeGeo(), m); e.castShadow = true; g.add(e); C.wg.L.push({ e, o }); } F.scene.add(g); this.drive(C); sfx('clank', .6); this.tell('wedge', 'It is sitting back on the cut, because it leans away from the notch. Drive the wedges in, and they will lift it over.', 'It sits back. Drive the wedges in.'); }
  drive(C) { const T = C.T, w = C.wg, k = clamp(w.n / w.need), R = C.R * T.s; w.L.forEach(({ e, o }, i) => { const a = C.face + PI + o, d = R + .10 - .15 * clamp(k * 1.5 - (i === 1 ? 0 : .25)); e.position.set(T.x + (T.tx || 0) * .8 + Math.sin(a) * d, T.y + HM + .045, T.z + (T.tz || 0) * .8 + Math.cos(a) * d); e.rotation.set(0, a, 0); }); const q = this._q ||= new THREE.Quaternion(); q.setFromAxisAngle(this._a ||= V3(), 0); this._a.set(Math.cos(C.face), 0, -Math.sin(C.face)); q.setFromAxisAngle(this._a, .028 * k); C.g.quaternion.copy(C.q00 ||= C.g.quaternion.clone()).premultiply(q); }
  // returns true when it goes over
  tap(C, good) { const w = C.wg; w.n += (.35 + .75 * good) * (this.F.o.wedgeK?.() || 1); sfx('wedge', 300 + 240 * clamp(w.n / w.need)); this.F.kick = .3; this.drive(C); if (Math.random() < .5) sfx('creak'); return w.n >= w.need; }

  // ---------- a tree that hangs in another one ----------
  // The place where you work on it: a little way up the trunk from the stump
  hold(C) { return C.piv.localToWorld((this._h ||= V3()).set(0, .62, 0)); }
  loose(C, good) { const h = C.hung, K = this.has('loghook'), T = C.T; if (K) { h.hook = 1; h.wk += (.12 + .24 * good) * K.pow / (.55 + T.r * 1.3); h.turn = (h.turn || 0) + .10; C.g.rotateY(.07); sfx('creak'); sfx('knock'); } else { h.wk += (.05 + .11 * good) * this.N.o.axe.pow / (.6 + T.r * 1.5); sfx(good > .55 ? 'chop' : 'chop0', .8); this.N.chips(this.hold(C), Math.random() * TAU, WOOD[T.k], 9); } this.F.kick = .3; this.F.leafFall?.(T, 5); return h.wk >= 1; }

  // ---------- one more thing to do at a tree ----------
  ask(f) {
    const N = this.N, F = this.F; if (this.up) return this.up.k < 1 ? null : this.high(); if (N.falling || !f) return null; const T = f.T, L = f.L, C = T && N.cur?.T === T ? N.cur : null;
    if (L && L.T.k === 'birch' && !L.peel && !L.got && this.has('bknife')) return { t: 'Peel off the bark', go: () => this.peel(L) };
    if (!T || C || F.spc?.crust?.(T)) return null; if (T.cup) { const c = T.cup; return F.t - c.t > RESIN ? { t: 'Take the resin', go: () => this.takeCup(T) } : null; }
    if (!T.tapped && (T.k === 'pine' || T.k === 'larch') && this.has('bknife')) return { t: 'Open the bark for resin', go: () => this.tapTree(T, f.h.a) }; if (T.k === 'willow' && !T.rods && this.has('bknife')) return { t: 'Cut the young rods and leave the tree', go: () => this.rods(T) };
    if (!T.kn && this.lead > 1) return { t: 'Knock on it', go: () => this.knock(T) }; if (this.has('irons') && !T.climbed && T.h > 7) return { t: 'Climb up', go: () => this.climb(T, f.h.a) }; return null;
  }
  // The sound tells you what is inside
  knock(T) { T.kn = 1; const F = this.F; if (F.spc?.knock?.(T)) return; sfx('hollow', T.rot ? 1 : T.fig ? .02 : .32); setTimeout(() => F.scene && sfx('hollow', T.rot ? .95 : T.fig ? 0 : .3), 260); const w = words(F, T, F.w.yaw); if (T.rot) { this.tell('rot', `It sounds hollow. The middle has rotted away, so there is less wood in it, but something may be living or hidden in there. ${w}`, `It sounds hollow. ${w}`); this.N.o.onKnock?.(T); } else if (T.fig) { this.tell('fig', `It rings, clear and high. There is rare grain in this one: ${WOOD[T.fig].n.toLowerCase()}. It only stays whole if you cut carefully and the tree comes down well. ${w}`, `It rings. That is ${WOOD[T.fig].n.toLowerCase()}. ${w}`, 'good'); this.N.o.onKnock?.(T); } else this.tell('sound', `It sounds firm, all the way through. ${w}`, `Firm all the way through. ${w}`); }
  tapTree(T, a) { T.tapped = 1; const F = this.F, g = new THREE.Group(), r = T.r + .012, y = 1.04, cup = new THREE.Mesh(new THREE.CylinderGeometry(.055, .042, .10, 18, 1, true), mat('tin', { vc: false }) || mat('iron', { vc: false })), bot = new THREE.Mesh(new THREE.CircleGeometry(.043, 18).rotateX(PI / 2), cup.material), res = new THREE.Mesh(new THREE.CircleGeometry(.05, 18).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0xd98a1e, roughness: .12, emissive: 0x3a1a02 })), cut = new THREE.MeshStandardMaterial({ color: 0xe0a860, roughness: .5 }); cup.material = cup.material.clone(); cup.material.side = THREE.DoubleSide; for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.BoxGeometry(.016, .17, .012), cut); e.position.set(s * .052, .155, -.045); e.rotation.z = s * -.72; g.add(e); } bot.position.y = -.05; res.position.y = -.045; g.add(cup, bot, res); g.position.set(T.x + (T.tx || 0) * y + Math.sin(a) * (r + .045), T.y + y, T.z + (T.tz || 0) * y + Math.cos(a) * (r + .045)); g.rotation.y = a; F.scene.add(g); T.cup = { g, res, t: F.t }; this.cups.push(T); sfx('chisel'); this.tell('resin', 'The resin runs slowly. Work on another tree, and come back for the cup in half a minute, before you cut this one down.', 'The cup is filling.'); }
  takeCup(T) { this.F.scene.remove(T.cup.g); T.cup = null; this.cups = this.cups.filter(q => q !== T); sfx('good'); this.N.o.onSide?.('resin', T); }
  peel(L) { L.peel = 1; const m = this.pm ||= (() => { const q = new THREE.MeshStandardMaterial({ color: 0xc08a52, roughness: .72 }); q.userData.keep = 1; return q; })(); L.U.forEach(u => { if (!u.stub) u.g.children[0].material = m; }); sfx('shave', 1.2); sfx('leaf'); const p = L.marks[0].p; for (let i = 0; i < 16; i++) this.F.dust.add(p.x, p.y + .1, p.z, (Math.random() - .5) * 2, 1.2 + Math.random(), (Math.random() - .5) * 2, { life: .9, size: .05, c: [.8, .78, .72], a: 1, grav: 5 }); this.N.o.onSide?.('bark', L.T); }
  rods(T) { T.rods = 1; T.done = 1; if (T.paint) T.paint.visible = false; this.F.leafFall?.(T, 26); sfx('snip'); sfx('leaf'); this.N.o.onSide?.('rods', T); }

  // ---------- going up ----------
  climb(T, a) { const F = this.F, w = F.w; T.climbed = 1; const top = clamp(T.h * .34, 2.4, 6.5); this.up = { T, a, k: 0, top, n: 0, p: w.pos.clone() }; w.vel.set(0, 0, 0); sfx('clank'); this.tell('climb', 'You go up step by step, with the rope round the trunk.'); }
  high() { const U = this.up, T = U.T; if (U.down) return null; if (!T.rope && this.lead > 1) return { t: 'Tie the rope here', go: () => { T.rope = 1; sfx('creak'); this.rope(T, U); this.wk = ''; this.tell('rope', 'Now it falls where you pull it, whichever way it leans.', 'The rope is tied.', 'good'); } }; if (!U.got) return { t: 'Look round up here', go: () => { U.got = 1; sfx('leaf'); this.N.o.onTop?.(T); } }; return { t: 'Climb down', go: () => { U.down = 1; sfx('clank'); } }; }
  rope(T, U) { const F = this.F, y = U.top + 1.1, a = U.a + .5, m = mat('rope', { vc: false }) || mat('leather', { vc: false }), x0 = T.x + (T.tx || 0) * y, z0 = T.z + (T.tz || 0) * y, r = T.r * .8, P = []; for (let i = 0; i <= 10; i++) { const t = i / 10, o = r + .02 + t * t * .9, h = lerp(T.y + y, F.top(T.x + Math.sin(a) * (r + 1), T.z + Math.cos(a) * (r + 1)) + .03, Math.pow(t, .8)); P.push(V3(lerp(x0, T.x, t) + Math.sin(a) * o, h, lerp(z0, T.z, t) + Math.cos(a) * o)); } const g = new THREE.Group(), e = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P), 30, .014, 6), m), k = new THREE.Mesh(new THREE.TorusGeometry(r + .012, .016, 6, 26).rotateX(PI / 2), m); k.position.set(x0, T.y + y, z0); g.add(e, k); F.scene.add(g); T.ropeG = g; }
  rise(dt) {
    const U = this.up; if (!U) return; const F = this.F, w = F.w, c = F.camera, T = U.T; U.k = clamp(U.k + (U.down ? -1.5 : 1) * dt / (.45 * U.top + .4)); const s = Math.floor(U.k * U.top * 1.6); if (s !== U.s) { U.s = s; if (U.k > 0 && U.k < 1) sfx('knock', .6); } w.pos.copy(U.p); w.vel.set(0, 0, 0); const h = U.top * smooth(0, 1, U.k), sway = Math.sin(U.k * U.top * 5) * .03 * (U.k < 1 ? 1 : 0), x0 = T.x + (T.tx || 0) * h, z0 = T.z + (T.tz || 0) * h, r = T.r + .42; const k = smooth(0, .15, U.k); c.position.x = lerp(c.position.x, x0 + Math.sin(U.a) * r + Math.cos(U.a) * sway, k); c.position.z = lerp(c.position.z, z0 + Math.cos(U.a) * r - Math.sin(U.a) * sway, k); c.position.y += h; c.updateMatrixWorld(true); if (U.down && U.k <= 0) { this.up = null; w.pos.copy(U.p); }
  }

  // ---------- every moment ----------
  update(dt) { this.heat(dt); this.lane.update(dt); this.chart.update(dt); for (const T of this.cups) { const c = T.cup, k = clamp((this.F.t - c.t) / RESIN); c.res.position.y = -.045 + .075 * k; if (k >= 1 && !c.full) { c.full = 1; if (Math.hypot(T.x - this.F.w.pos.x, T.z - this.F.w.pos.z) < 30) sfx('drip'); } } }
  leave() { this.chart.gone(); }
  drop(C) { const T = C.T; if (T.ropeG) { this.F.scene.remove(T.ropeG); T.ropeG = null; } if (T.cup) this.takeCup(T); }
}
void light; void hud; void ang$treework; void input;
return { Work };
})();
const { Work } = $treework;

const NA = 60, NY = 30, Y0 = .22, Y1 = 1.28, HM = .74, ang = a => Math.atan2(Math.sin(a), Math.cos(a));
const glow = (c, a) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: a, depthTest: false, depthWrite: false, side: THREE.DoubleSide, fog: false });

// Where the axe is, seen from your eyes: p the upper hand, q which way the edge and the haft point
const AT = { rest: { p: V3(.27, -.30, -.55), q: heldAt([-.5, 0, -.87], [-.26, .935, -.24]) }, up: { p: V3(.34, -.20, -.52), q: heldAt([-.6, .1, -.8], [.42, .86, -.05]) }, tree: { p: V3(.22, -.21, -.74), q: heldAt([-.72, -.66, 0], [-.27, .36, -.9]) }, log: { p: V3(.16, -.20, -.72), q: heldAt([-.15, -1, 0], [-.2, .28, -.94]) } };

class Felling {
  // F: the forest. o: { axe: what the axe can do, see axeOf() in woodland.js, K(skill), onLogs(tree, n, q), onTry(tree) }
  constructor(F, o) {
    this.F = F; this.o = o; this.cur = null; this.lying = []; this.stuck = []; this.ch = 0; this.sw = 1; this.cool = 0; this.beat = 0; const g = this.ui = new THREE.Group(); g.visible = false; F.scene.add(g); this.r0 = new THREE.Mesh(new THREE.RingGeometry(.86, 1, 40), glow([1.6, 1.35, .7], .85)); this.r1 = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 48), glow([2.4, 2.2, 1.6], .9)); this.dot = new THREE.Mesh(new THREE.CircleGeometry(.13, 20), glow([2.2, 1.7, .8], .9)); g.add(this.r0, this.r1, this.dot); g.traverse(e => { e.renderOrder = 20; }); this.hold(); this.X = new Work(this);
  }
  // ---------- the axe in your hands ----------
  hold() { const v = this.vm = new THREE.Group(); this.F.camera.add(v); v.position.set(.02, -.05, .02); const P = this.P = new THREE.Group(); v.add(P); const m = inHand(itemGroup(this.o.axe.it, {})); m.scale.multiplyScalar(1 / 8); m.position.y = .12; nearSide(m); P.add(m); this.F.vAxe = P; P.userData.m = m; /* the burning edge asks for it */ if (this.F.map?.R.id === 'stonewood') { const k = pickaxe(this.F.o.pickLv || 0); k.rotation.y = -PI / 2; k.position.y = .11; k.scale.setScalar(.92); k.visible = false; P.add(k); this.pk = k; } this.hands = [hand('r', P, [0, .02, 0], [.42, -.5, .06]), hand('l', P, [0, -.2, 0], [-.2, -.6, .04])]; v.traverse(e => { e.castShadow = false; e.receiveShadow = false; e.frustumCulled = false; }); this.up = 0; }
  pose(dt, show) {
    this.up = damp(this.up, show ? 1 : 0, 9, dt); this.P.visible = this.up > .03; if (this.pk) { if (this.at) this.pkOn = !!this.F.spc?.pick?.(this.at); this.pk.visible = !!this.pkOn; this.P.userData.m.visible = !this.pkOn; } const w = this.F.w, b = w.bobAmt, bx = Math.cos(w.bob) * .012 * b, by = -Math.abs(Math.sin(w.bob)) * .014 * b, l = smooth(0, 1, this.lift || 0), s = this.sw, p = this.P.position, q = this.P.quaternion;
    // from the shoulder into the wood, a moment there, and back
    const go = (A, B, k) => { p.lerpVectors(A.p, B.p, k); q.slerpQuaternions(A.q, B.q, k); }; if (s >= 1) go(AT.rest, AT.up, l); else if (s < 0) go(AT.rest, AT.up, (this.l0 || 0) * smooth(-.3, 0, s)); else { const H = this.low ? AT.log : AT.tree, k = Math.min(1, s / .26), b = smooth(.44, 1, s), f = this._f ||= { p: V3(), q: new THREE.Quaternion() }, g = this._g ||= { p: V3(), q: new THREE.Quaternion() }; go(AT.rest, AT.up, l); g.p.copy(p); g.q.copy(q); go(AT.rest, AT.up, smooth(0, 1, this.l0 || 0)); f.p.copy(p); f.q.copy(q); go(f, H, k * k); f.p.copy(p); f.q.copy(q); go(f, g, b); }
    p.x += bx; p.y += by - (1 - this.up) * .6; aimHands(this.hands, this.F.camera);
  }
  // A blow at something that is not a tree
  strike() { this.sw = -.3; this.l0 = .75; this.low = 0; }
  // ---------- which tree ----------
  ray() { const c = this.F.camera, d = this._d ||= V3(); d.set(0, 0, -1).applyQuaternion(c.quaternion); return { o: c.position, d }; }
  // Where the look meets an upright trunk: { t, y, a } or null
  trunk(T, max = 2.5) { const h = this.meet(T, max, .8); return h && T.tx !== undefined ? this.meet(T, max, clamp(h.y, 0, 2)) || h : h; }
  meet(T, max, y0) { const { o, d } = this.ray(), x = o.x - T.x - (T.tx || 0) * y0, z = o.z - T.z - (T.tz || 0) * y0, R = T.r * .97, A = d.x * d.x + d.z * d.z, B = 2 * (x * d.x + z * d.z), C = x * x + z * z - R * R, q = B * B - 4 * A * C; if (q < 0 || A < 1e-5) return null; const t = (-B - Math.sqrt(q)) / (2 * A); if (t < 0 || t > max) return null; const y = o.y + d.y * t - T.y; return { t, y, a: Math.atan2(x + d.x * t, z + d.z * t) }; }
  find() {
    const F = this.F, p = F.w.pos; let best = null; for (const T of F.marked) { if (T.gone && this.cur?.T !== T) continue; const e = Math.hypot(T.x - p.x, T.z - p.z); if (e > 3) continue; const h = this.trunk(T, 2.3 + T.r * .4); if (h && h.y > .1 && h.y < 1.9 && (!best || h.t < best.h.t)) best = { T, h }; } if (best) return best; const { o, d } = this.ray(); if (!this.falling) for (const C of this.stuck) { const v = V3().copy(this.X.hold(C)).sub(o), t = v.dot(d); if (t > 0 && t < 2.9 && v.addScaledVector(d, -t).length() < .42 + C.T.r) return { H: C, t }; }
    for (const L of F.spc?.logs ? this.lying.concat(F.spc.logs) : this.lying) { if (L.done) continue; for (const m of L.marks) if (!m.cut) { const v = V3().copy(m.p).sub(o), t = v.dot(d); if (t < 0 || t > 2.9) continue; const e = v.addScaledVector(d, -t).length(); if (e < .34 + L.r * .7 && (!best || e < best.e)) best = { L, m, e, t }; } } return best;
  }
  // ---------- a trunk that can be cut into ----------
  open(T) {
    const F = this.F, Q = treeShape(T.k, T.v), rn = 14, tAt = y => { let a = 0, b = .5; for (let i = 0; i < 22; i++) { const m = (a + b) / 2; Q.cv.getPoint(m).y < y ? a = m : b = m; } return (a + b) / 2; }, rAt = y => { const t = tAt(y) * rn, i = Math.floor(t), R = j => lerp(Q.r, Q.r * .16, j / rn) * (j === 0 ? 1.5 : 1); return lerp(R(i), R(i + 1), t - i); };
    const g = new THREE.Group(); upright(T, g); F.scene.add(g); const sy = g.scale.y, y0 = Y0 / sy, y1 = Y1 / sy, clip = { a: { value: y0 }, b: { value: y1 } };
    const bk = barkOf(T.k), bm = this.clipped(bk, clip), wood = new THREE.Mesh(Q.wood, bm), leaf = Q.leaf ? new THREE.Mesh(Q.leaf, MATS.bough) : null; g.add(wood); if (leaf) g.add(leaf); for (const e of [wood, leaf]) if (e) { e.castShadow = e.receiveShadow = true; }
    const paint = T.paint ? new THREE.Mesh(T.paint.geometry.clone(), T.paint.material) : null; if (paint) { paint.receiveShadow = true; g.add(paint); }
    const C = { T, g, wood, leaf, paint, Q, sy, y0, y1, clip, rAt, face: null, back: null, d1: 0, d2: 0, n: 0, sum: 0, st: 0, my: HM, R: rAt(HM / sy) }; C.rho = new Float32Array((NA + 1) * (NY + 1)); C.cen = []; /* the trunk has flat sides: follow them */ const kn = light() ? 9 : T.k === 'giant' ? 20 : 13, wp = Q.wood.attributes.position, v0 = kn + 1, c1 = Q.cv.getPoint(1 / rn), a0 = Math.atan2(wp.getX(v0) - c1.x, wp.getZ(v0) - c1.z); for (let j = 0; j <= NY; j++) { const y = lerp(y0, y1, j / NY), p = Q.cv.getPoint(tAt(y)); C.cen.push([p.x, p.z]); for (let i = 0; i <= NA; i++) { const w = TAU / kn, u = ((i / NA * TAU - a0) % w + w) % w; C.rho[j * (NA + 1) + i] = rAt(y) * Math.cos(w / 2) / Math.cos(u - w / 2) + .001; } } C.org = C.rho.slice(); F.spc?.opened?.(C); this.band(C); F.drop(T); T.box.off = 0; F.lod(true); return this.cur = C;
  }
  clipped(bk, clip) { const m = bk.clone(), was = bk.onBeforeCompile; m.color = bk.color; m.onBeforeCompile = (s, r) => { was?.call(bk, s, r); s.uniforms.uCa = clip.a; s.uniforms.uCb = clip.b; s.vertexShader = 'varying float vCy;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvCy=position.y;'); s.fragmentShader = 'uniform float uCa,uCb;varying float vCy;\n' + s.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\nif(vCy>uCa+.006&&vCy<uCb-.006)discard;'); }; m.customProgramCacheKey = () => 'clip' + (bk.customProgramCacheKey?.() || ''); return m; }
  band(C) {
    const g = new THREE.BufferGeometry(), n = (NA + 1) * (NY + 1), P = new Float32Array(n * 3), U = new Float32Array(n * 2), K = new Float32Array(n), I = []; for (let j = 0; j <= NY; j++) for (let i = 0; i <= NA; i++) { const k = j * (NA + 1) + i; U[k * 2] = i / NA * Math.max(1, Math.round(C.Q.r * 5)); U[k * 2 + 1] = lerp(C.y0, C.y1, j / NY) * .9; if (i < NA && j < NY) { const a = k, b = k + NA + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } } g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('aC', new THREE.BufferAttribute(K, 1)); g.setIndex(I); const W = WOOD[C.T.k] || WOOD.oak, bk = barkOf(C.T.k), m = bk.clone(), was = bk.onBeforeCompile; m.color = bk.color;
    m.onBeforeCompile = (s, r) => { was?.call(bk, s, r); s.uniforms.uA = { value: new THREE.Color(...W.c0) }; s.uniforms.uB = { value: new THREE.Color(...W.c1) }; s.vertexShader = 'attribute float aC;varying float vC;varying vec3 vL;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvC=aC;vL=position;'); s.fragmentShader = 'uniform vec3 uA,uB;varying float vC;varying vec3 vL;\n' + s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n{float r=length(vL.xz)*46.,f=fract(r),l=smoothstep(.1,.85,f)*(1.-smoothstep(.93,1.,f)),e=fract(sin(dot(floor(vL.xz*90.),vec2(12.9,78.2)))*437.5),fb=fract(sin(dot(floor(vL.xz*34.),vec2(41.3,17.9)))*91.7);vec3 w=mix(uA,uB,l*.5)*(1.02+.16*e+.16*fb)*(.94+.1*sin(vL.y*310.+e*6.));w=mix(uB*.7,w,smoothstep(.0,.012,vC-.006));diffuseColor.rgb=mix(diffuseColor.rgb,w,smoothstep(.003,.007,vC));}'); }; if (W.pal) { const was9 = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { was9(s, r); s.uniforms.uP = { value: W.pal.map(q => new THREE.Color(...q)) }; s.fragmentShader = 'uniform vec3 uP[4];\n' + s.fragmentShader.replace('w=mix(uB*.7,w,', '{float b=length(vL.xz+.012*sin(vL.yx*40.+vL.zz*55.))*17.5+.35*sin(vL.y*17.+vL.x*30.),i=floor(b),q=b-i;vec3 A=uP[int(mod(i*3.,4.))],B=uP[int(mod(i*3.+3.,4.))];w=mix(A,B,smoothstep(.36,.62,q))*(.80+.22*e)+.30*smoothstep(.12,.0,abs(q-.5));}w=mix(uB*.7,w,'); }; } m.customProgramCacheKey = () => (W.pal ? 'bandstone' : 'band') + (bk.customProgramCacheKey?.() || '');
    C.band = new THREE.Mesh(g, m); C.band.castShadow = C.band.receiveShadow = true; C.g.add(C.band); this.shapeBand(C);
  }
  shapeBand(C) { const P = C.band.geometry.attributes.position, K = C.band.geometry.attributes.aC; for (let j = 0; j <= NY; j++) { const y = lerp(C.y0, C.y1, j / NY), [cx, cz] = C.cen[j]; for (let i = 0; i <= NA; i++) { const k = j * (NA + 1) + i, a = i / NA * TAU, r = C.rho[k]; P.setXYZ(k, cx + Math.sin(a) * r, y, cz + Math.cos(a) * r); K.setX(k, C.org[k] - r); } } P.needsUpdate = K.needsUpdate = true; const g = C.band.geometry; g.computeVertexNormals(); const N = g.attributes.normal; for (let j = 0; j <= NY; j++) { const a = j * (NA + 1), b = a + NA; const x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  // Takes wood away: a flat-faced notch looking towards angle a (in the tree's own turn), dep deep, highest and lowest edge sloping
  carve(C, a, h, dep, up = .75, dn = 1.5) { const al = a - (C.T.a || 0); for (let j = 0; j <= NY; j++) { const y = lerp(C.y0, C.y1, j / NY), q = y - h / C.sy, lim = C.R - dep + (q > 0 ? q * up : -q * dn), [cx, cz] = C.cen[j]; void cx; void cz; for (let i = 0; i <= NA; i++) { const k = j * (NA + 1) + i, c = Math.cos(i / NA * TAU - al); if (c < .05) continue; const m = lim / c + (hash(i % NA, j, C.T.i) - .5) * .004 * C.R / .2; if (C.rho[k] > m) C.rho[k] = Math.max(.004, m); } } this.shapeBand(C); }
  // ---------- a blow ----------
  get need() { return this.cur; }
  no(T) { return T.fk ? '' : this.o.can(T); } // what only looks like a tree is never too hard
  blow(T, L, h, m, pw, H) {
    const F = this.F, ax = this.o.axe, o = V3(), X = this.X, saw = X.sawing, lead = X.lead; this.sw = saw || X.hooking ? 1 : 0; this.beat++; if (H) { if (X.loose(H, pw)) this.free(H); return; } if (L) return this.buck(L, m, pw, saw); if (F.spc?.first?.(T, h, pw)) return;
    const W = WOOD[T.k], C = this.cur?.T === T ? this.cur : this.open(T); if (this.cur !== C) { this.cur = C; X.run = 0; } if (C.face === null) { C.face = Math.atan2(F.w.pos.x - T.x, F.w.pos.z - T.z); X.wk = ''; } C.go = goes(F, T, C.face, X.opts(T)); if (C.st === 0 && C.d1 >= .36 * 2 * C.R && Math.abs(ang(h.a - C.face - PI)) < 1.32) { C.st = 1; C.ma = 0; C.my = HM + .05; } const front = C.st === 0;
    const A = front ? C.face : C.face + PI, off = Math.abs(ang(h.a - A)); if (!front && off > 1.32) { sfx('dull'); toast('Go round to the other side of the tree first. It falls towards the notch, so don\u2019t stand there.', '', 4200); this.sw = 1; this.lift = this.l0; return; } if (front && off > 1.1) { if (C.d1 < .12) C.face = h.a; }
    const offM = Math.abs(ang(h.a - A - (saw ? 0 : C.ma || 0))), acc = saw ? 1 : clamp(1.25 - (Math.abs(h.y - C.my) + offM * T.r * .7) / .22), good = pw * (.45 + .55 * acc); if (C.wg) { C.n++; C.sum += good; if (X.tap(C, good)) this.over(C, 1); return; } if (saw) X.beat(pw); const D = 2 * C.R, nn = this.strokes(T), deep = lead > 1 && C.go.fwd ? .5 : .36, st = (front ? .36 * D : .5 * D) / (front ? nn[0] : nn[1]) * (.35 + .85 * good) * (good > .9 ? 1.18 : 1) * (saw ? X.sawPow(T.r) / ax.pow : 1) * X.own(T, C, good); C.n++; C.sum += good; if (front) C.d1 += st; else C.d2 += st; const v = clamp(st / (D * .12), .4, 1.2);
    if (saw) { C.sawn2 = (C.sawn2 || 0) + 1; sfx('saw', v, this.beat % 2); } else sfx(good > .55 ? 'chop' : 'chop0', v); this.carve(C, A, front ? HM - .02 : HM + .06, front ? C.d1 : C.d2, saw ? 7 : front ? .95 : .5, saw ? 7 : front ? .45 : .9); C.ma = saw ? 0 : X.twist(T, this.beat); C.my = saw ? HM + .05 : (front ? HM : HM + .05) + (this.beat % 2 ? 1 : -.7) * clamp(.05 + (front ? C.d1 : C.d2) * .35, .05, .16); C.shk = (.012 + .012 * good) * (saw ? .4 : 1); F.kick = saw ? .08 : .35;
    o.set(T.x + Math.sin(h.a) * T.r, T.y + (saw ? HM + .05 : h.y), T.z + Math.cos(h.a) * T.r); this.chips(o, h.a, W, saw ? 5 : 9 + Math.round(good * 12), saw); if (good > .9) { sfx('tick'); this.praise = 1; } if (Math.random() < .7) F.leafFall?.(T, 3 + good * 5);
    if (C.shat) return this.fall(C, { a: C.go.a }); /* frozen, and broken like glass */
    if (front && C.d1 >= .36 * D && C.d1 < deep * D && !C.dpt) { C.dpt = 1; X.tell('deep', 'It leans the way you want it to fall, and that pulls hard on the trunk. Cut the notch deeper before you go round, or the wood splits.', 'It leans this way. Cut the notch deeper.'); }
    if (front && C.d1 >= deep * D) { C.st = 1; C.ma = 0; C.my = HM + .05; sfx('good'); if (!this.told1) { this.told1 = 1; toast('That\u2019s the notch. Now go round and cut from the other side, and it will fall away from you.', 'good', 6000); } } else if (!front && C.d2 >= .5 * D) this.over(C); this.o.onHit?.(T, good);
  }
  // Cut through: does it go, and which way? wedged: the wedges have lifted it
  over(C, wedged) {
    const X = this.X, G = C.go; if (X.lead < 2) return this.fall(C); if (G.against && !wedged && X.has('wedges')) return X.wedge(C); if (G.against && !wedged) { X.tell('back', 'It\u2019s coming back over the cut! It leans away from the notch, and nothing holds it up. Get out of the way!', 'It\u2019s coming back at you!', 'bad'); return this.fall(C, { a: G.p.a, wrong: 1 }); }
    this.fall(C, { a: G.a, split: G.fwd && C.d1 < .46 * 2 * C.R });
  }
  // A tree that hung in another one has come loose. It goes on falling, past what held it
  free(C) { const F = this.F, T = C.T, H = C.hung; this.stuck = this.stuck.filter(q => q !== C); T.hangs = 0; let a = C.a0; C.land = null; for (const d of [.25, -.25, .45, -.45, .7, -.7, 1, -1, 1.35, -1.35]) { const W = way(F, T, C.a0 + d); if (W.k !== 'hang') { a = C.a0 + d; C.land = W; break; } } C.dir = a; const R = plan(F, C, HM); crown(F, C); H.free = 1; C.end = Math.max(R.hit, C.th + .05); C.tb = C.th; C.v = .35; C.st = 2; this.falling = C; sfx('creak'); sfx('swish'); }
  // How many good strokes each side takes: thick and hard wood takes more, a good axe fewer
  strokes(T) { const W = WOOD[T.k], n = (2.4 + 9.5 * T.r) * (1 + .32 * W.hard) / this.o.axe.pow; return [Math.max(1.6, n * .9), Math.max(2, n * 1.15)]; }
  chips(p, a, W, n, dust) { if (dust) { for (let i = 0; i < n * 3; i++) this.F.dust.add(p.x + (Math.random() - .5) * .3, p.y, p.z + (Math.random() - .5) * .3, Math.sin(a) * .5 + (Math.random() - .5) * .6, .1, Math.cos(a) * .5 + (Math.random() - .5) * .6, { life: .7, size: .012 + Math.random() * .012, c: W.c0.map(q => q * 1.1), a: .9, grav: 5, drag: 1.5 }); return; } const F = this.F, s = light() ? .6 : 1; for (let i = 0; i < n * s; i++) { const b = a + (Math.random() - .5) * 1.6, v = 1.2 + Math.random() * 2.6, k = .75 + Math.random() * .5; F.dust.add(p.x, p.y + (Math.random() - .5) * .06, p.z, Math.sin(b) * v, 1 + Math.random() * 2.2, Math.cos(b) * v, { life: .5 + Math.random() * .5, size: .018 + Math.random() * .035, c: W.c0.map(q => q * k), a: 1, grav: 9.8, drag: .6 }); } }
  // ---------- timber ----------
  fall(C, o = {}) {
    const F = this.F, T = C.T, lead = this.X.lead; let a = C.dir = o.a ?? C.face, W = lead ? way(F, T, a) : null; if (W?.k === 'wall') { /* on a ledge there is only one way */ a = C.dir = F.map.X.out(T); W = way(F, T, a); o = { ...o, wrong: 1, split: 0 }; this.X.tell('wall', 'It hits the rock and comes back at you! In a place like this a tree can only fall outwards, so cut the notch on the side of the sea.', 'It hits the rock and comes back.', 'bad'); } const dx = Math.sin(a), dz = Math.cos(a), piv = new THREE.Group(); piv.position.set(T.x, T.y + HM, T.z); F.scene.add(piv); this.stump(C); C.clip.a.value = -9; C.clip.b.value = C.y1; piv.attach(C.g); /* the band stays with the part that goes over, its lower half with the stump */ C.band.visible = false; this.neck(C);
    C.piv = piv; T.box.off = 0; T.box.y1 = T.y + HM; /* the stump stays in your way */ this.X.drop(C); C.brush = W?.brush || 0; C.wrong = o.wrong; C.split = o.split; C.land = W; C.a0 = a; C.tb = .2; let R = null; if (W?.k === 'sea') { C.st = 2; C.a0 = a; this.cur = null; this.o.onFall?.(T); sfx('creak'); this.X.tell('sea', 'It goes over the edge. A boat from Low Alder waits down there, pulls the trunk out of the water and takes it straight to your yard. The boatman keeps one log in four.', '', 'good'); return F.spc.take(C); } if (W?.k === 'hang') { C.hung = { t: W.t, th: clamp(Math.asin(clamp(W.al / (T.h * .92), 0, .98)) + .12, .3, 1.3), wk: 0 }; } else { R = plan(F, C, HM); crown(F, C); }
    let hang = 0; if (!W) for (const t of F.trees) { if (t === T || t.gone) continue; const x = t.x - T.x, z = t.z - T.z, al = x * dx + z * dz, si = Math.abs(x * dz - z * dx); if (al > 1.5 && al < T.h * .75 && si < .9 + t.r) hang++; } C.hang = hang; C.th = .015; C.v = o.wrong ? .012 : .05; C.end = R ? R.hit : 9; if (o.split) { sfx('crack', 1.4); this.X.tell('split', 'The trunk has split from the cut upwards. It leant this way, and the notch was not deep enough.', 'It has split.', 'bad'); } C.ax = V3(dz, 0, -dx); C.st = 2; this.cur = null; this.falling = C; sfx('creak'); this.o.onFall?.(T);
  }
  // What is left standing: the lower part of the trunk with its cut face
  stump(C) { const T = C.T, F = this.F, k = T.k, g = new THREE.Group(); g.position.copy(C.g.position); g.quaternion.copy(C.g.quaternion); g.scale.copy(C.g.scale); F.scene.add(g); const lo = { a: { value: C.y0 }, b: { value: 999 } }, w = new THREE.Mesh(C.Q.wood, this.clipped(barkOf(k), lo)); w.castShadow = w.receiveShadow = true; g.add(w); const hj = Math.round((HM / C.sy - C.y0) / (C.y1 - C.y0) * NY), G = this.lathe(C, 0, hj, 1); const b = new THREE.Mesh(G.side, C.band.material); b.castShadow = b.receiveShadow = true; g.add(b); const c = new THREE.Mesh(G.cap, woodMat(k, { K: 12, fin: 0 })); c.receiveShadow = true; g.add(c); C.stump = g; g.userData.T = T; F.stumps.push(g); }
  neck(C) { const hj = Math.round((HM / C.sy - C.y0) / (C.y1 - C.y0) * NY), G = this.lathe(C, hj, NY, -1), b = new THREE.Mesh(G.side, C.band.material), c = new THREE.Mesh(G.cap, woodMat(C.T.k, { K: 12, fin: 0 })); b.castShadow = true; C.g.add(b, c); C.nk = [b, c]; }
  // A slice of the band between two rows, and the face that closes it. up: the face looks up (1) or down (-1)
  lathe(C, j0, j1, up) { const P = [], U = [], K = [], I = [], W = NA + 1, S = C.band.geometry, Q = S.attributes.position, V = S.attributes.uv, A = S.attributes.aC; for (let j = j0; j <= j1; j++) for (let i = 0; i <= NA; i++) { const k = j * W + i, n = (j - j0) * W + i; P.push(Q.getX(k), Q.getY(k), Q.getZ(k)); U.push(V.getX(k), V.getY(k)); K.push(A.getX(k)); if (i < NA && j < j1) I.push(n, n + 1, n + W, n + 1, n + W + 1, n + W); } const s = new THREE.BufferGeometry(); s.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); s.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); s.setAttribute('aC', new THREE.Float32BufferAttribute(K, 1)); s.setIndex(I); s.computeVertexNormals();
    const j = up > 0 ? j1 : j0, y = lerp(C.y0, C.y1, j / NY), [cx, cz] = C.cen[j], p = [], x = [], R = 5; p.push(cx, y, cz); for (let q = 1; q <= R; q++) for (let i = 0; i < NA; i++) { const a = i / NA * TAU, r = C.rho[j * W + i] * q / R; p.push(cx + Math.sin(a) * r, y + (hash(i, q, C.T.i) - .5) * .03 * (q / R) * Math.min(1, C.R * 4), cz + Math.cos(a) * r); } for (let i = 0; i < NA; i++) { const n = (i + 1) % NA; up > 0 ? x.push(0, 1 + i, 1 + n) : x.push(0, 1 + n, 1 + i); for (let q = 0; q < R - 1; q++) { const a = 1 + q * NA + i, b = 1 + q * NA + n, c = a + NA, d = b + NA; up > 0 ? x.push(a, c, b, b, c, d) : x.push(a, b, c, b, d, c); } } const c = new THREE.BufferGeometry(); c.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); c.setIndex(x); c.computeVertexNormals(); return { side: s, cap: c }; }
  tumble(dt) {
    const C = this.falling, F = this.F; if (!C) return; const R = C.rest;
    if (C.set !== undefined) { /* the butt slips off the stump, and the trunk comes to rest along the ground */ const k = C.set = Math.min(1, C.set + dt / C.setT), e = k < .72 ? (k / .72) ** 2 : 1 - .06 * Math.sin((k - .72) / .28 * PI); C.piv.position.lerpVectors(C.p0, R.p, e); C.piv.quaternion.slerpQuaternions(C.q0, R.q, e); bend(C, 1, smooth(0, .85, k)); if (k >= .72 && !C.thud) { C.thud = 1; sfx('dull'); F.shake = Math.max(F.shake || 0, .22); } if (k >= 1) { C.piv.position.copy(R.p); C.piv.quaternion.copy(R.q); trim(C); this.falling = null; } return; }
    C.v += dt * (2.6 * Math.sin(C.th) + .05) * (1 - .12 * C.v); C.th += C.v * dt; const E = C.end, aa = R ? C.a0 + ang(R.a - C.a0) * smooth(C.tb, Math.max(C.tb + .3, Math.min(1.2, E)), C.th) : C.a0; if (C.hung && !C.hung.free && C.th >= C.hung.th) { C.th = C.hung.th; C.piv.quaternion.setFromAxisAngle(C.ax.set(Math.cos(aa), 0, -Math.sin(aa)), C.th); C.st = 3; C.T.hangs = 1; this.falling = null; this.stuck.push(C); sfx('timber', .5); sfx('creak'); F.shake = Math.max(F.shake || 0, .25); F.leafFall?.(C.T, 24, C); this.X.tell('hang', this.X.has('loghook') ? 'It has caught on another tree. Go to the lower end and roll it off with the hook. Hold to pull, and let go when the ring closes.' : 'It has caught on another tree. Go to the lower end and chop until it slides off. A log hook from the forge would do this much faster, and with less damage.', 'It has caught on another tree.', 'bad'); return; } C.ax.set(Math.cos(aa), 0, -Math.sin(aa)); if (C.th < E) { C.piv.quaternion.setFromAxisAngle(C.ax, C.th); if (C.th > E - .55) bend(C, smooth(E - .55, E, C.th)); if (Math.random() < dt * 30 * C.v) F.leafFall?.(C.T, 2, C); if (C.th > .5 && !C.w) { C.w = 1; sfx('swish'); } const p = F.w.pos, x = p.x - C.T.x, z = p.z - C.T.z, al = x * C.ax.z * -1 + z * C.ax.x, si = Math.abs(x * C.ax.x + z * C.ax.z); if (!C.ouch && C.th > E - .22 && al > .4 && al < C.T.h * .9 && si < .7) { C.ouch = 1; this.o.onCrush?.(C.T); } return; }
    C.th = E; C.piv.quaternion.setFromAxisAngle(C.ax, E); const v = clamp(C.T.r * 4, .5, 1.4), p0 = C.p0 = C.piv.position.clone(), q0 = C.q0 = C.piv.quaternion.clone(); sfx('timber', v); F.shake = .5 * v; bend(C, 1); C.piv.position.copy(R.p); C.piv.quaternion.copy(R.q); this.lie(C); C.piv.position.copy(p0); C.piv.quaternion.copy(q0); C.set = 0; C.setT = .34 + .2 * clamp(p0.y - R.p.y);
  }
  // ---------- the trunk on the ground, and where to cut it ----------
  lie(C) {
    const T = C.T, F = this.F, X = this.X, W = C.land, hard = W?.k === 'hard' && W.soft < .3; let q = C.sum / Math.max(1, C.n), n = this.logsOf(T); if (C.hung) q -= C.hung.hook ? .04 : .12; if (C.wrong) q -= .08; if (C.split) { q -= .2; n = Math.max(1, n - 1); } if (hard) q -= ['walnut', 'cherry', 'holly'].includes(T.k) ? .2 : .1; if (T.rot) { q -= .12; n = Math.max(1, n - 1); } q -= Math.min(.06, (C.brush || 0) * .02); if (C.sawn2 > 2) q += .03; if (T.held) q -= F.spc?.tear?.(T) || 0; if (C.shat) { q -= .22; n = Math.max(1, Math.floor(n * .55)); } C.clean = X.lead > 0 && !T.held && !C.shat && !C.hung && !C.wrong && !C.split && !hard && !W?.lost && (C.brush || 0) < 2; if (C.clean) { q += .06; if (X.lead > 1 && T.c * 53 % 1 < .3) n++; } if (T.fig && q < .7) { C.lost = T.fig; T.fig = null; } C.sawn = !X.axeOnly && X.canSaw(T.k) && T.r > .11 ? 1 : 0; C.g.updateWorldMatrix(true, true); const { U, marks } = lengths(F, C, C.y1, cutTo(C), n, this.mk ||= glow([2.2, 1.5, .5], .75));
    this.lying.push({ C, T, marks, U, parts: [], n, q: clamp(q - (C.hang ? .12 : 0)), r: T.r, got: 0, sum: 0, box: block(F, C) }); F.carpet?.(true); if (F.spc?.drums?.(this.lying[this.lying.length - 1])) { if (C.leaf) F.leafFall?.(T, 26, C); this.o.onDown?.(T, C); return; } if (C.hang && !this.told3) { this.told3 = 1; toast('It scraped along another tree on the way down, so some of the wood has split. Look for a gap before you cut the notch.', '', 6000); } else if (!this.told2) { this.told2 = 1; toast('Now cut the trunk into logs. The marks show you where.', 'good', 5000); }
    if (hard && !C.hung) X.tell('hard', W.fit ? 'It came down on something that stood in the way, and the trunk has cracked. Look where it will land before you cut the notch.' : 'It came down on bare stone, and the trunk has cracked. Look for soft ground.', 'It has cracked on the hard ground.', 'bad'); else if (C.lost) X.tell('lost', `There was rare grain in this one, but the trunk has torn, and it\u2019s only good for ordinary boards now. Cut the next one more carefully.`, 'The rare grain in it has torn.', 'bad'); else if (C.clean && X.lead > 1) X.tell('clean', 'That was a clean fall. It hit nothing on the way down, so the wood is as good as it can be.', '', 'good');
    if (C.leaf) F.leafFall?.(T, 26, C); this.o.onDown?.(T, C); if (T.rot) this.o.onHollow?.(T, C);
  }
  logsOf(T) { if (WOOD[T.k]?.pal) return clamp(Math.round(T.h * .37 * (.75 + T.r * 1.1)), 2, T.big ? 9 : 6); if (T.big) return clamp(Math.round(T.h * .34 * (.75 + T.r * 1.1)), 6, 12); return clamp(Math.round(T.h * .22 * (.75 + T.r * 1.1)), 1, 5); }
  buck(L, m, pw, saw) { if (L.B) return this.F.spc.hew(L, m, pw, saw); /* a bough high up (walks.js) */ const F = this.F, W = WOOD[L.T.k], good = pw, X = this.X; if (saw) { X.beat(pw); this.sw = 1; } m.hp -= (.3 + .5 * good) * (saw ? X.sawPow(L.r) : this.o.axe.pow) / (1 + W.hard * .35) / (.55 + L.r * 1.9); m.rq = Math.min(m.rq, .5 + .5 * good); L.sum += good; L.k = (L.k || 0) + 1; if (saw) sfx('saw', 1, this.beat % 2); else sfx(good > .55 ? 'chop' : 'chop0', .8); this.chips(m.p, Math.random() * TAU, W, saw ? 4 : 10, saw); F.kick = saw ? .06 : .3; L.C.sawn = saw ? 1 : 0; notch(L, m); if (m.hp > 0) return; m.cut = 1; m.e.visible = false; L.got++; part(F, L, m); if (L.marks.every(q => q.cut)) { L.done = 1; for (const b of L.box) b.off = 1; for (const P of L.parts) if (P.box) P.box.off = 1; const q = clamp(L.q * .7 + L.sum / L.k * .3), n = L.n; L.C.away = 3.4; this.o.onLogs(L.T, n, q, L.T.fig || L.T.k); } }
  // ---------- every moment ----------
  update(dt) {
    const F = this.F; this.cool -= dt; this.sw = Math.min(1, this.sw + dt * 2.7); this.tumble(dt); for (const L of this.lying) { const C = L.C; logsMove(F, L, dt); if (C.away !== undefined) { C.away -= dt; if (C.away < 1) { const k = Math.max(.001, C.away); C.g.scale.set(L.T.s * k, C.sy, L.T.s * k); C.piv.position.y -= dt * .5; shrink(L, k, dt); } if (C.away <= 0) { gone(F, L); this.clear(C); L.C = null; } } } this.lying = this.lying.filter(L => L.C);
    const C = this.cur; if (C && C.shk > 0) { C.shk = Math.max(0, C.shk - dt * .05); C.g.position.x = C.T.x + Math.sin(F.t * 60) * C.shk * .12; }
    this.X.rise(dt); if (F.t - (this.swT || 0) > .3 && this.X.two && (input.hit.KeyF || input.wheel)) { this.swT = F.t; this.X.axeOnly = !this.X.axeOnly; sfx('set'); toast(this.X.axeOnly ? 'You work with the axe only.' : 'You take the saw for everything except the notch.', '', 2400); }
    const canA = this.o.active?.() !== false && !this.X.up, f = canA && !F.w.frozen ? this.find() : null; this.at = f; this.X.update(dt); this.X.look(f); const dn = input.down && (input.locked || input.lockFailed || input.touch || this.force), T = f?.T, no = T && this.no(T); this.pose(dt, canA && (f || this.near()) && !this.X.sawing && !this.X.hooking || this.F.axeOut?.()); this.X.poses(dt);
    if (f && !no) {
      if (dn && this.cool <= 0 && this.sw > .55) { if (!this.on) { this.on = 1; this.ch = 0; } this.ch += dt; } const rate = this.X.rate, c = this.ch / rate, k = c < 1 ? c : 1 - Math.min(.55, (c - 1) * .8), ok = clamp(1 - Math.max(0, Math.abs(k - 1) - (this.o.tol || 0)) * 2.1); this.lift = this.on ? Math.min(1, c * 1.3) : damp(this.lift || 0, 0, 12, dt);
      if (this.on && !dn) { this.on = 0; this.l0 = this.lift; this.low = !!f.L; this.lift = 0; const pw = c < .3 ? .22 : ok; this.cool = .12; this.blow(T, f.L, f.h, f.m, pw, f.H); if (pw > .92 && !this.said) { this.said = 1; } } this.ring(f, this.on ? k : 0, ok);
    } else { this.on = 0; this.ch = 0; this.lift = damp(this.lift || 0, 0, 10, dt); this.ui.visible = false; if (no && dn && !this.wasDn) { sfx('dull'); toast(no, 'bad', 4200); } } this.wasDn = dn; this.hint(f, no);
  }
  near() { const p = this.F.w.pos; return this.F.marked.some(T => !T.gone || this.cur?.T === T ? Math.hypot(T.x - p.x, T.z - p.z) < 4.2 : false) || this.stuck.some(C => Math.hypot(C.T.x - p.x, C.T.z - p.z) < 3.4) || (this.F.spc?.logs ? this.lying.concat(this.F.spc.logs) : this.lying).some(L => !L.done && L.marks.some(m => !m.cut && m.p.distanceTo(p) < 4.6)); }
  hint(f, no) { let s = ''; const X = this.X, own = !no && this.F.spc?.hint?.(f); if (own) s = own; else if (X.up) s = X.up.k >= 1 && !X.up.down ? 'You are up in the tree' : ''; else if (f?.H) s = `${X.has('loghook') ? 'Roll it off with the hook' : 'Chop until it slides off'}, ${Math.min(99, Math.round(f.H.hung.wk * 100))}%`; else if (f?.T && !no) { const C = this.cur?.T === f.T ? this.cur : null, W = WOOD[f.T.k]; s = !C ? `${W.n}. ${input.touch ? 'Hold Chop' : 'Hold the left button'} to lift the axe, and let go when the ring closes${X.line(f.T, C)}` : C.st === 0 ? `Notch ${Math.min(100, Math.round(C.d1 / ((X.lead > 1 && C.go?.fwd ? .5 : .36) * 2 * C.R) * 100))}%${X.line(f.T, C)}` : Math.abs(ang(f.h.a - C.face - PI)) > 1.32 ? `Now from the other side${X.line(f.T, C)}` : C.wg ? `Drive the wedges in, ${Math.min(99, Math.round(C.wg.n / C.wg.need * 100))}%` : `Back cut ${Math.min(100, Math.round(C.d2 / (.5 * 2 * C.R) * 100))}%${X.run > 2 && X.sawing ? `, ${X.run} strokes in a row` : ''}`; } else if (f?.L) s = 'Cut it here'; if (s !== this.hs) { this.hs = s; hud.sub(s); } }
  ring(f, k, ok) { const g = this.ui, cam = this.F.camera; g.visible = true; const p = this._p ||= V3(), at = this.F.spc?.mark?.(f); let R = .062; if (at === false) { g.visible = false; return; } if (at) p.copy(at); else if (f.T) { const C = this.cur?.T === f.T ? this.cur : null, T = f.T, A0 = C ? (C.st ? C.face + PI : C.face ?? f.h.a) : f.h.a, y = C ? C.my ?? HM : HM, off = Math.abs(ang(f.h.a - A0)), A = A0 + (C?.ma || 0); if (C) C.my ??= HM; if (C && off > 1.4) { g.visible = false; return; } p.set(T.x + (T.tx || 0) * y + Math.sin(A) * (T.r + .03), T.y + y, T.z + (T.tz || 0) * y + Math.cos(A) * (T.r + .03)); } else if (f.H) { p.copy(this.X.hold(f.H)); R = .08; } else { p.copy(f.m.p); R = .075; } g.position.copy(p); g.quaternion.copy(cam.quaternion); this.r0.scale.setScalar(R); this.dot.scale.setScalar(R); const on = k > 0; this.r1.visible = on; this.r1.scale.setScalar(R * (1 + (1 - k) * 2.6)); const c = this.r1.material.color; ok > .9 ? c.setRGB(.6, 3, 1.1) : c.setRGB(2.4, 2.1, 1.4); this.r0.material.color.copy(ok > .9 && on ? c : this._c0 ||= new THREE.Color(1.6, 1.3, .6)); if (f.T && this.F.spc?.hum && this.cur?.T === f.T && this.F.spc.hum(this.cur) > 0) this.r0.material.color.setRGB(.3, 1.1, 2.6); /* it is still ringing */ }
  clear(C) { C.piv.traverse(o => { if (o.isMesh && !o.geometry.userData.keep) o.geometry.dispose(); }); this.F.scene.remove(C.piv); C.piv.clear(); }
  get busy() { return !!(this.on || this.at && !(this.at.T && this.no(this.at.T))); }
}
void renderer; void smooth;
return { Felling };
})();
const { Felling } = $felling;
// ---- stonewood.js
const $stonewood = (() => {
// The Stone Wood: a dry valley where the water has carried stone into the trees for longer than anybody can count. Every trunk has a crust of stone round its foot that has to come off first.
// When a tree comes down it breaks into drums by itself: on sand they stay whole, on rock they don't. Some of them have opal in the middle. And there are slabs of slate with something inside.
// site() is the map (see wilds.js), Live is everything that moves.
















const ang = a => Math.atan2(Math.sin(a), Math.cos(a)), DEEP = 3.7, FAR = 53, LOG = .74, CLIFF = 11.4; // how deep the dry river bed is, how far out it lies, how thick the trunk across it is, and where the rock wall behind it begins

// ---------- the map ----------
function site(reg, seed, trait) {
  const r = RNG(seed * 53 + 11), ga = PI + (r() - .5) * 2.3, S = Math.sin(ga), C = Math.cos(ga), cx = S * FAR, cz = C * FAR, wb = r() * 9;
  // across the river bed: u along it, v from the middle of the valley outwards
  const loc = (x, z) => { const a = x - cx, b = z - cz; return [a * C - b * S, a * S + b * C]; }, at = (u, v) => [cx + u * C + v * S, cz - u * S + v * C], mid = u => .7 * Math.sin(u * .28 + wb), inBed = (u, v) => Math.abs(u) < 19 && Math.abs(v) < 5 ? smooth(3.6, 1.7, Math.abs(v - mid(u))) * smooth(17.5, 8.5, Math.abs(u)) : 0;
  let y0 = null, made = 0; const X = {
    seed, ga, at, loc, raw: null, far: null, PI_: [], SP: [], RW: [], FS: [], inBed,
    level() { return y0 ??= X.raw(...at(0, -6)); },
    nodes(N) { X.N = N; const [x, z] = at(0, -9); N.push({ x, z, r: 4, own: 1, log: 1 }); },
    ok: (x, z, d = 0) => { const [u, v] = loc(x, z); return !(Math.abs(u) < 20 + d * .3 && v > -9.5 - d * .3); },
    path(x, z) { const [u, v] = loc(x, z); return Math.abs(u) < 22 && v > -6.5 ? at(u, -6.5) : [x, z]; },
    ground(x, z, raw) {
      let h = raw(x, z); const f = X.far ? X.far(x, z) : 9, q = 1.7, k = h / q, i = Math.floor(k), w = .85 * smooth(2.2, 7, f); if (w > 0 && h > -9) h = lerp(h, q * (i + smooth(.28, .72, k - i)), w); /* the soft layers have been washed out, so the hills have steps */
      const [u, v] = loc(x, z), e = smooth(24, 17, Math.abs(u)) * smooth(-11, -6.5, v) * smooth(24, 14, v); if (e > 0) { const y = X.level(); h = lerp(h, y + .16 * noise3(x * .22, 3, z * .22), e); h += 5.0 * smooth(CLIFF, CLIFF + 1.1, v + .5 * noise3(u * .4, 1, wb) - 1.5 * smooth(7.4, 5.6, Math.abs(u))) * smooth(13, 8, Math.abs(u)) * e; h -= DEEP * inBed(u, v); } return h;
    },
    mesh(x, z) { const h = X.ground(x, z, X.raw), [u, v] = loc(x, z); return h - 1.5 * smooth(17.6, 15.8, Math.abs(u)) * smooth(-5.2, -4.0, v) * smooth(5.2, 4.0, v); },
    fine: (x, z) => { const [u, v] = loc(x, z); return Math.abs(u) < 19.4 && Math.abs(v) < 7; },
    sand(x, z) { X.fix(); let k = 0; const n = .17 * noise3(x * .35, 4, z * .35) + .06 * noise3(x * 1.3, 2, z * 1.3); for (const s of X.SP) { const a = x - s.x, b = z - s.z; if (Math.abs(a) > 9 || Math.abs(b) > 9) continue; const d = Math.hypot((a * s.c - b * s.s) / s.rx, (a * s.s + b * s.c) / s.rz); k = Math.max(k, smooth(1.03, .84, d + n)); } const [u, v] = loc(x, z), q = inBed(u, v); return Math.max(k, smooth(.80, .97, q)); },
    look(A, x, z) { const e = .5, sl = Math.hypot(X.ground0(x + e, z) - X.ground0(x - e, z), X.ground0(x, z + e) - X.ground0(x, z - e)) / (2 * e), s = X.sand(x, z), [u, v] = loc(x, z), q = Math.abs(u) < 19 ? inBed(u, v) : 0; A[2] = Math.max(A[2], smooth(.36, .66, sl)) * (1 - s * .9); if (q > .05 && q < .9) A[2] = Math.max(A[2], smooth(.05, .25, q) * smooth(.97, .85, q)); A[1] = s; A[0] *= 1 - s * .7; return A; },
    // pillars, sand, drums of trees that fell long ago, slabs: all of it is put down once, in the same places every time
    fix() {
      if (made || !X.far) return; made = 1; const q = RNG(seed * 7 + 3), free = (x, z, m) => { const [u, v] = loc(x, z); return Math.hypot(x, z) < 73 && X.far(x, z) > m && !(Math.abs(u) < 22 && v > -10) && !(Math.abs(x) < 9 && z > 58); }, put = (n, t, f) => { for (let i = 0, k = 0; i < t && k < n; i++) { const a = q() * TAU, d = Math.sqrt(q()) * 72; if (f(Math.sin(a) * d, Math.cos(a) * d)) k++; } };
      put(11, 900, (x, z) => { const R = .9 + q() * 1.0; if (!free(x, z, R + 1.7) || X.far(x, z) > 11 || X.PI_.some(p => Math.hypot(p.x - x, p.z - z) < 13)) return 0; X.PI_.push({ x, z, r: R, h: 3.4 + R * 2.1 + q() * 1.8, sd: q() * 90 }); return 1; });
      put(22, 1500, (x, z) => { if (!free(x, z, 1) || X.SP.some(p => Math.hypot(p.x - x, p.z - z) < 9.5) || X.PI_.some(p => Math.hypot(p.x - x, p.z - z) < p.r + 3.5)) return 0; const a = q() * PI; X.SP.push({ x, z, rx: 4.4 + q() * 2.4, rz: 3.5 + q() * 1.6, s: Math.sin(a), c: Math.cos(a) }); return 1; });
      put(8, 900, (x, z) => { const a = q() * TAU, n = 3 + Math.floor(q() * 3), R = .24 + q() * .16, L = []; let d = 0; for (let i = 0; i < n; i++) { const l = .32 + q() * .55; L.push([d + l / 2, l]); d += l + .05 + q() * .16; } const G = L.map(([s, l]) => ({ x: x + Math.sin(a) * (s - d / 2) + (q() - .5) * .1, z: z + Math.cos(a) * (s - d / 2) + (q() - .5) * .1, l, r: R * (1 - .10 * s / d) * (.95 + q() * .1), a: a + (q() - .5) * .12, k: 0, t: q() })); if (G.some(g => !free(g.x, g.z, 1.5)) || X.PI_.some(p => Math.hypot(p.x - x, p.z - z) < p.r + d / 2 + .8) || X.RW.some(g => Math.hypot(g.x - x, g.z - z) < 9)) return 0; X.RW.push(...G); return 1; });
      for (const [u, v, k] of [[-9.4, .2, 1], [6.8, -.5, 0], [-3.9, 1.0, 0]]) { const [x, z] = at(u, mid(u) + v * .5); X.RW.push({ x, z, l: .7 + .3 * k, r: .34, a: q() * TAU, k, t: q() }); }
      const F2 = [[-6.6, -.7], [3.6, .8], [-4.2, 9.3]].map(([u, v]) => [...at(u, v < 5 ? mid(u) + v : v), 1]), P = [...X.PI_].sort((a, b) => X.far(a.x, a.z) - X.far(b.x, b.z)).slice(0, 3); for (const p of P) { let b = null; for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, x = p.x + Math.sin(a) * (p.r + 1.15), z = p.z + Math.cos(a) * (p.r + 1.15), f = X.far(x, z); if (f > .9 && (!b || f < b[2])) b = [x, z, f]; } if (b) F2.push(b); } F2.forEach(([x, z], i) => X.FS.push({ x, z, a: q() * TAU, i }));
    },
    clear(x, z, t) { X.fix(); const [u, v] = loc(x, z), m = t ? .4 : 0; return !(Math.abs(u) < 19 && v > -7.5) && X.PI_.every(p => Math.hypot(p.x - x, p.z - z) > p.r + 1.3 + m) && X.RW.every(p => Math.hypot(p.x - x, p.z - z) > p.r + .9) && X.FS.every(p => Math.hypot(p.x - x, p.z - z) > 1.5) && X.sand(x, z) < .6; },
    // the best trees to mark are those that can reach some sand
    wish(t) { X.fix(); let d = 99; for (const s of X.SP) d = Math.min(d, Math.hypot(s.x - t.x, s.z - t.z)); return d > 3.4 && d < 8.2 ? .32 : 1.6; },
    dens(x, z) { const H = X.ground0, k = H ? Math.hypot(H(x + .45, z) - H(x - .45, z), H(x, z + .45) - H(x, z - .45)) / .9 : 0; /* nothing grows on a steep wall */ return (1 - .92 * X.sand(x, z)) * smooth(1.0, .5, k); }, calm: (x, z) => !!X.desk && Math.hypot(x - X.desk.x, z - X.desk.z) < 14, /* no animal comes to the camp */
    blocked: (x, z) => { const [u, v] = loc(x, z); return Math.abs(u) < 21 && v > -5; },
    // what a trunk comes down on: sand holds all of it together, and rock none
    bed(T, dx, dz) { const L = T.h * .66; let s = 0, n = 0; for (let q = 1.2; q < L; q += .45) { const x = T.x + dx * q, z = T.z + dz * q; n++; if (X.PI_.some(p => Math.hypot(p.x - x, p.z - z) < p.r + .35)) return { k: 'rock', lost: 9 }; if (X.sand(x, z) > .45) s++; } const k = s / Math.max(1, n); return k > .66 ? { k: 'free', lost: 0 } : k > .30 ? { k: 'part', lost: 1 } : { k: 'rock', lost: 2 }; },
    build(b, me, M) { X.ground0 = M.H; build(b, me, X); },
  };
  void trait; void reg; return X;
}

// ---------- what stands there ----------
const tan = (y, k = 1) => layer(y, k);
// A pillar that wind and water have left: hard layers stick out, soft ones are worn away, and a hard stone lies on top like a hat
function pillar(b, p, y) {
  const lo = light(), n = lo ? 18 : 34, m = lo ? 26 : 56, at = (a, v) => { const h = -.6 + v * (p.h + .6), Y = y + h, w = hard(Y), t = h / p.h, wst = 1.16 - .52 * smooth(0, .82, t) + .16 * smooth(.80, .97, t); return p.r * wst * (.80 + .26 * w) * (1 + .13 * noise3(Math.sin(a) * 1.4 + p.sd, h * .35, Math.cos(a) * 1.4) + .035 * noise3(Math.sin(a) * 5, h * 2.2 + p.sd, Math.cos(a) * 5)); };
  b.geo('rock', grid(n, m, (u, v) => { const a = u * TAU, R = at(a, v), h = -.6 + v * (p.h + .6); return [Math.sin(a) * R, h, Math.cos(a) * R, u * Math.max(2, Math.round(p.r * 4)), h * .5, tan(y + h, .94 + .12 * noise3(a * 2, h * 6, p.sd))]; }, { loop: 1, flip: 1 }), p.x, y, p.z);
  const R = p.r * 1.02; boulder(b, p.x + .12 * R * Math.sin(p.sd), y + p.h + R * .20, p.z + .12 * R * Math.cos(p.sd), R, { s: [1.12, .42, 1.02], moss: 0, seed: p.sd, c: [.74, .48, .36] }); b.solid(p.x, p.z, p.r * 1.75, p.r * 1.75, { y0: y - 2, y1: y + p.h });
  for (let i = 0; i < (lo ? 4 : 9); i++) { const a = p.sd + i * 2.4, d = p.r * (1.15 + .5 * ((i * .37) % 1)), k = .08 + .13 * ((i * .61 + p.sd) % 1); boulder(b, p.x + Math.sin(a) * d, y + k * .35, p.z + Math.cos(a) * d, k, { s: [1.2, .7, 1], moss: 0, seed: i + p.sd, c: tan(y + i * .8, .9) }); }
}
// A pile of slates, one on top of the other. The uppermost can be opened (Live)
const HEAP = 5, TH = .085; const slab = (i, j) => outline(i * 7 + j * 3 + 1, .50 - .035 * j, .38 - .025 * j);
function heap(b, s, y) { for (let j = 0; j < HEAP - 1; j++) b.geo('rock', plate(slab(s.i, j), TH, j, .5, .38), s.x + .05 * Math.sin(j * 2.1 + s.i), y - .06 + j * TH, s.z + .05 * Math.cos(j * 2.7), { ry: s.a + (j * .5 + s.i) % 1.1 - .5, c: [.60, .50, .40].map(k => k * (.8 + .32 * ((j * .43 + s.i * .29) % 1))) }); b.solid(s.x, s.z, .82, .62, { ry: s.a, y0: y - 1, y1: y + HEAP * TH - .06 }); s.y = y - .06 + (HEAP - 1) * TH; for (let i = 0; i < 5; i++) { const a = i * 1.7 + s.i, d = .66 + .16 * (i % 3); b.geo('rock', plate(outline(i + s.i * 5, .13, .09, 8), .03, i, .13, .09), s.x + Math.sin(a) * d, y - .005, s.z + Math.cos(a) * d, { ry: a * 3, c: [.56, .47, .38] }); } }
// The rock wall behind the river bed, and the animal in it: a neck as long as a cart with its horses
function wall(b, y) {
  const lo = light(), surf = (x, h) => -h * .13 + .10 * noise3(x * .6, h * .6, 2) + .05 * noise3(x * 2, h * 2, 7) + .12 * (hard(y + h) - .5), W = 6.6, H = 5.7, BR = [.36, .25, .17];
  b.geo('rock', grid(lo ? 44 : 96, lo ? 24 : 52, (u, v) => { const s = u * 2 - 1, e = Math.pow(Math.abs(s), 6), t = Math.pow(v, 7), h = -.4 + (H + .4) * Math.min(1, v * 1.08) * (1 - .30 * e), x = s * W * (1 - .05 * e), z = surf(x, h) - 2.6 * smooth(.80, 1, Math.abs(s)) - 1.7 * t; return [x, h + .15 * noise3(x * .9, 5, 1) * v, z, x * .4, h * .4, tan(y + h, .95 + .14 * noise3(x * 1.4, h * 3, 4))]; }, { flip: 1 }), 0, 0, 0);
  const cv = new THREE.CatmullRomCurve3([[-5.0, .85], [-3.7, .95], [-2.3, 1.5], [-.9, 2.15], [.5, 2.35], [1.6, 2.95], [2.5, 3.85], [3.5, 4.35], [4.4, 4.1], [5.0, 3.45]].map(q => V3(q[0], q[1], 0))), put = (x, h, d = 0) => [x, h, surf(x, h) + d], bone = (x, h, rx, ry, rz, a, k = 1) => b.geo('bone', new THREE.SphereGeometry(1, lo ? 7 : 11, lo ? 5 : 8).scale(rx, ry, rz), ...put(x, h, .035), { rz: a, c: BR.map(q => q * k) });
  const n = 62; for (let i = 0; i <= n; i++) { const t = i / n, p = cv.getPoint(t), T = cv.getTangent(t), a = Math.atan2(T.y, T.x), f = Math.sin(PI * clamp((t + .10) / 1.1)) ** 1.1, R = .045 + .085 * f * (t < .55 ? 1 : 1 - .75 * (t - .55) / .45); bone(p.x, p.y, .060, R, .075, a, .9 + .25 * ((i * 7) % 5) / 5); const l = R * (t < .6 ? 2.0 : 1.3); b.geo('bone', new THREE.ConeGeometry(.028, l, 5).translate(0, l / 2 + R * .6, 0), ...put(p.x, p.y, .03), { rz: a + .25, c: BR }); }
  for (let i = 0; i < 15; i++) { const t = .30 + i * .0155, p = cv.getPoint(t), L = 1.24 * Math.sin(PI * (.20 + .66 * i / 14)), x1 = p.x - .20 - .03 * i; rod(b, 'bone', [put(p.x, p.y - .06, .05), put(p.x - .10, p.y - L * .42, .10), put(x1 + .05, p.y - L * .82, .07), put(x1 + .20, p.y - L, .03)], .026, { c: BR.map(q => q * (.9 + .3 * (i % 3) / 2)), k: 6 }); }
  for (const [x, h, a, L] of [[.55, 1.95, -.95, 1], [1.05, 2.1, -.25, .92], [-2.2, 1.15, -1.75, .84], [-1.7, 1.35, -1.05, .78]]) { const D = [Math.cos(a), Math.sin(a)], N = [-D[1], D[0]], P = (d, o) => put(x + D[0] * d * L + N[0] * o * L, h + D[1] * d * L + N[1] * o * L, .04); rod(b, 'bone', [P(0, 0), P(.24, .01), P(.48, 0)], .062 * L, { c: BR, k: 8 }); for (let j = 0; j < 5; j++) for (let i = 0; i < 6 - Math.abs(j - 2); i++) { const d = .58 + i * .135, o = (j - 2) * (.075 + .012 * i) * (1 - .06 * i); bone(x + D[0] * d * L + N[0] * o * L, h + D[1] * d * L + N[1] * o * L, .058 * L, .030 * L, .04, a, .85 + .25 * ((i + j) % 2)); } }
  const [sx, sh] = [5.15, 3.16], a = -.95; b.geo('bone', new THREE.SphereGeometry(1, 16, 10).scale(.34, .135, .11), ...put(sx + .10, sh - .10, .05), { rz: a, c: BR }); b.geo('bone', new THREE.SphereGeometry(1, 14, 8).scale(.33, .055, .08), ...put(sx - .06, sh - .27, .05), { rz: a - .20, c: BR }); b.geo('soft', new THREE.SphereGeometry(.05, 10, 8).scale(1.2, 1, .7), ...put(sx + .04, sh + .02, .145), { c: [.05, .035, .025] }); for (let i = 0; i < 11; i++) b.geo('bone', new THREE.ConeGeometry(.014, .10, 5), ...put(sx + .02 + i * .026, sh - .13 - i * .035, .09), { rz: a + PI * (i % 2) + .3, c: [.62, .50, .36] });
}
function build(b, me, X) {
  X.fix(); const H = X.ground0, r = RNG(X.seed * 5 + 1), OLD = [.62, .54, .44], tone = (k = 1) => { const q = k * (.8 + r() * .36); return OLD.map(c => c * q); }, Y = X.level(), ry = X.ga + PI; for (const p of X.PI_) pillar(b, p, H(p.x, p.z)); for (const s of X.FS) heap(b, s, H(s.x, s.z));
  { const [x, z] = X.at(0, CLIFF - .25); inside(b, x, Y, z, ry, () => { wall(b, Y); b.solid(0, -.9, 13, 1.5, { y0: -1, y1: 6 }); }); X.bone = { x: X.at(-.4, CLIFF - 1.2)[0], z: X.at(-.4, CLIFF - 1.2)[1], y: Y + 1.7 }; }
  // the trunk across the river bed
  { const P = [-6.1, -3, 0, 3, 6.0].map((v, i) => { const [x, z] = X.at(.1 * Math.sin(i * 2), v); return [x, Y - LOG + .13 + (i === 4 ? .05 : 0), z]; }); trunk(b, P, LOG, LOG * .93, { bk: 'agate', moss: 0, seed: 9, ends: 0 }); X.logEnd = P[4]; }
  // where Miss Orme works: a sheet on four poles, a table, crates and a lantern
  { const [x, z] = X.at(5.6, -8.6), a = X.ga + PI - .5, y = H(x, z); X.desk = { x: x + Math.sin(a) * -.55, z: z + Math.cos(a) * -.55, a, y }; inside(b, x, y, z, a, () => {
    const g = (u, v) => H(...(() => { const c = Math.cos(a), s = Math.sin(a); return [x + u * c + v * s, z - u * s + v * c]; })()) - y; for (const [u, v, h] of [[-1.7, -1.3, 2.05], [1.7, -1.3, 2.05], [-1.7, 1.3, 2.45], [1.7, 1.3, 2.45]]) { rod(b, 'oak', [[u, g(u, v) - .3, v], [u, h + .06, v]], .034, { c: tone(.9), k: 7, n: 1 }); const e = Math.sign(u), f = Math.sign(v); rod(b, 'soft', [[u, h, v], [u + e * .9, g(u + e * .9, v + f * .7) + .02, v + f * .7]], .008, { c: [.6, .52, .38], k: 5, n: 1 }); rod(b, 'oak', [[u + e * .9, g(u + e * .9, v + f * .7) + .14, v + f * .7], [u + e * .84, g(u + e * .9, v + f * .7) - .2, v + f * .66]], .018, { c: tone(.7), k: 5, n: 1 }); }
    for (const s of [0, 1]) b.geo('soft', grid(24, 18, (u, v) => { const X1 = (u - .5) * 3.6, Z1 = (v - .5) * 2.8, sag = .16 * Math.sin(u * PI) * Math.sin(v * PI) + .02 * noise3(u * 5, v * 5, 2); return [X1, 2.08 + (Z1 + 1.3) / 2.6 * .40 - sag - s * .008, Z1, u * 3, v * 2.4, [.80, .72, .56].map(k => k * (.86 + .16 * noise3(u * 7, v * 7, 1)))]; }, { flip: s ? 0 : 1 }), 0, 0, 0);
    W2(b, 'oak', 1.9, .045, .78, 0, .80, .15, { c: tone(1.05), r: .008 }); for (const u of [-.72, .72]) for (const s of [-1, 1]) rod(b, 'oak', [[u, g(u, .15) - .05, .15 + s * .32], [u, .78, .15 - s * .20]], .024, { c: tone(.8), k: 6, n: 1 }); b.solid(0, .15, 1.95, .8, { y0: 0, y1: .84 });
    for (const [u, v, s, k] of [[-.62, .20, 3, 1], [-.05, .30, 8, .8], [.30, .05, 11, .6]]) b.geo('rock', plate(outline(s, .20 * k, .15 * k, 10), .03, s, .2, .15), u, .823, v, { ry: s, c: [.62, .52, .41] }); W2(b, 'soft', .24, .035, .17, .72, .84, .02, { c: [.34, .12, .10], ry: .3, r: .005 }); W2(b, 'soft', .30, .004, .22, .70, .826, .34, { c: [.92, .86, .72], ry: -.2, r: .001 }); rod(b, 'iron', [[.52, .835, .42], [.36, .835, .50]], .009, { c: [.4, .4, .4], k: 6 }); b.cyl('tin', -.86, .87, .40, .045, .038, .09, 14);
    for (const [u, v, w, h, t] of [[-1.25, -.85, .62, .42, .2], [-.52, -.95, .54, .36, -.1], [-1.2, -.84, .46, .32, -.25]]) { const q = t === -.25 ? .42 : 0; W2(b, 'oak', w, h, .44, u, g(u, v) + q + h / 2, v, { ry: t, c: tone(.95), r: .008 }); for (const s of [-1, 1]) W2(b, 'oak', .05, h + .01, .46, u + s * w * .36 * Math.cos(t), g(u, v) + q + h / 2, v - s * w * .36 * Math.sin(t), { ry: t, c: tone(.75), r: .004 }); } b.solid(-.95, -.9, 1.3, .55, { y0: 0, y1: .8 }); W2(b, 'oak', .36, .05, .36, .45, .46, -.62, { c: tone(1), r: .01 }); for (const s of [-1, 1]) for (const e of [-1, 1]) rod(b, 'oak', [[.45 + s * .14, .44, -.62 + e * .14], [.45 + s * .18, g(.45, -.62) - .02, -.62 + e * .18]], .015, { c: tone(.8), k: 6, n: 1 }); lantern(b, 1.2, 1.72, 1.15, 2.42);
  }); }
  void me;
}

// ---------- opal ----------
let OM = null; function opal() { // colours that change when you walk past
  if (OM) return OM; const m = OM = new THREE.MeshStandardMaterial({ color: new THREE.Color(.62, .78, .80), roughness: .12, envMapIntensity: 1.5, side: THREE.DoubleSide }); m.userData.keep = 1; m.userData.dry = 1; m.onBeforeCompile = s => { s.vertexShader = 'varying vec3 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=position;'); s.fragmentShader = `varying vec3 vQ;float oh(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}\n` + s.fragmentShader.replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
  {vec3 p=vQ*38.,b=vec3(0.);float d=9.,id=0.;for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++)for(int k=-1;k<=1;k++){vec3 c=floor(p)+vec3(float(i),float(j),float(k));float h=oh(c),e=distance(p,c+vec3(h,oh(c+7.),oh(c+13.)));if(e<d){d=e;id=h;}}
   vec3 v=normalize(vViewPosition);float a=dot(v,normalize(vec3(id-.5,oh(vec3(id*91.))-.5,.35))),q=pow(max(0.,sin(a*9.+id*6.28)),3.);vec3 hu=.5+.5*cos(6.283*(id*1.3+a*1.1+vec3(0.,.33,.67)));diffuseColor.rgb=mix(diffuseColor.rgb*.75,hu,q*.55);totalEmissiveRadiance+=hu*q*.55+vec3(.01,.05,.06);}`); }; m.customProgramCacheKey = () => 'woodopal'; return m;
}
// ... as a patch on a flat face: like the light in the middle of a stone, never quite round
const patch = (R, sd) => { const p = [0, 0, 0], x = [], n = 26; for (let i = 0; i < n; i++) { const a = i / n * TAU, q = R * (.72 + .34 * noise3(Math.sin(a) * 1.7 + sd, Math.cos(a) * 1.7, sd)); p.push(Math.sin(a) * q, 0, Math.cos(a) * q); x.push(0, 1 + i, 1 + (i + 1) % n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); return g; };
// ---------- drums and pieces of them ----------
const KEEP = {}, keep = (k, f) => { const id = k + light(); if (!KEEP[id]) { KEEP[id] = f(); for (const g of [].concat(KEEP[id])) g.userData.keep = 1; } return KEEP[id]; };
const bump = (a, y, sd) => 1 + .07 * noise3(Math.sin(a) * 1.8 + sd, y * 2, Math.cos(a) * 1.8) + .025 * noise3(Math.sin(a) * 7, y * 7 + sd, Math.cos(a) * 7);
// one that has lain there for a long time: radius 1, from -.5 to .5. Returns [the side, both ends]
const drumGeo = sd => keep('drum' + sd, () => { const n = light() ? 16 : 30, side = grid(n, 6, (u, v) => { const a = u * TAU, y = v - .5, e = 1 - .05 * smooth(.42, .5, Math.abs(y)), R = bump(a, 0, sd) * e; return [Math.sin(a) * R, y, Math.cos(a) * R, u * 3, y * 1.4]; }, { loop: 1, flip: 1 }), p = [], x = []; for (const s of [-1, 1]) { const i0 = p.length / 3; p.push(0, s * .5, 0); for (let q = 1; q <= 4; q++) for (let i = 0; i < n; i++) { const a = i / n * TAU, R = bump(a, 0, sd) * .95 * q / 4; p.push(Math.sin(a) * R, s * (.5 + .02 * (noise3(Math.sin(a) * R * 3, sd, Math.cos(a) * R * 3)) * (q < 4 ? 1 : 0)), Math.cos(a) * R); } for (let i = 0; i < n; i++) { const m = (i + 1) % n; s > 0 ? x.push(i0, i0 + 1 + i, i0 + 1 + m) : x.push(i0, i0 + 1 + m, i0 + 1 + i); for (let q = 0; q < 3; q++) { const a = i0 + 1 + q * n + i, b = i0 + 1 + q * n + m, c = a + n, d = b + n; s > 0 ? x.push(a, c, b, b, c, d) : x.push(a, b, c, b, d, c); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); return [side, g]; });
// a wedge out of a drum, for one that has broken: radius 1, .6 high
const wedge = i => keep('wedge' + i, () => { const a0 = 0, a1 = .8 + .35 * (i % 3), n = 6, s = new THREE.Shape(); s.moveTo(.04, .02); for (let j = 0; j <= n; j++) { const a = lerp(a0, a1, j / n), R = 1 - .05 * ((j * 3 + i) % 3); s.lineTo(Math.cos(a) * R, Math.sin(a) * R); } s.closePath(); const g = new THREE.ExtrudeGeometry(s, { depth: .45 + .2 * (i % 2), bevelEnabled: true, bevelSize: .02, bevelThickness: .02, bevelSegments: 1, steps: 1 }); return g; });
// half of a drum that has been split along the grain: radius 1, 1 long along y, flat side to +z. Returns [round side, flat side with both ends]
const halfGeo = () => keep('half', () => { const n = light() ? 10 : 18, side = grid(n, 4, (u, v) => { const a = PI / 2 + u * PI, R = bump(a, 0, 5), y = v - .5; return [Math.sin(a) * R, y, Math.cos(a) * R, u * 1.5, y * 1.4]; }, { exact: 1, flip: 1 }), p = [], x = [], N = 10, M = 5; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const u = i / N * 2 - 1, y = j / M - .5, e = Math.abs(u) === 1 ? 0 : 1, R = bump(u > 0 ? PI / 2 : -PI / 2, 0, 5); p.push(u * R, y, e * .045 * noise3(u * 2.4, y * 3, 6)); if (i < N && j < M) { const a = j * (N + 1) + i; x.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); } } for (const s of [-1, 1]) { const i0 = p.length / 3; p.push(0, s * .5, 0); for (let i = 0; i <= n; i++) { const a = PI / 2 + i / n * PI, R = bump(a, 0, 5); p.push(Math.sin(a) * R, s * .5, Math.cos(a) * R); if (i < n) s > 0 ? x.push(i0, i0 + 1 + i, i0 + 2 + i) : x.push(i0, i0 + 2 + i, i0 + 1 + i); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(x); g.computeVertexNormals(); return [side, g]; });
const shadow = m => { m.castShadow = m.receiveShadow = true; return m; }, UP = V3(0, 1, 0), stony = T => !!WOOD[T.k]?.pal && !T.own && !T.mine;
const seamM = () => MATS.seam_ ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(.030, .018, .012), side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });

class Live {
  constructor(F, X) {
    this.F = F; this.X = X; this.t = 0; this.D = []; this.logs = []; this.fly = []; this.auto = []; this.busy = false; F.scene.add(this.bedLand()); this.old(); this.slabs();
    { const e = X.logEnd, m = shadow(new THREE.Mesh(drumGeo(9)[1], woodMat('agate', { K: 4.6, fin: 1 }))); m.scale.set(LOG * .96, .2, LOG * .96); m.position.set(e[0], e[1], e[2]); m.quaternion.setFromUnitVectors(UP, V3(Math.sin(X.ga), 0, Math.cos(X.ga))); m.position.addScaledVector(V3(Math.sin(X.ga), 0, Math.cos(X.ga)), -.085); F.scene.add(m); }
    { const q = X.bone; F.spot('x:bone', q.x, q.y, q.z, 4.2, () => 'Look at the bones', 0); }
  }
  get act() { return this.F.fell?.pkOn ? 'Strike' : ''; }
  // the river bed is a piece of ground of its own, because the big one is too coarse for it
  bedLand() { const X = this.X, F = this.F, lo = light(), nu = lo ? 52 : 98, nv = lo ? 20 : 38, P = [], A = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = -19 + 38 * i / nu, v = -6.6 + 13.2 * j / nv, [x, z] = X.at(u, v), ed = i === 0 || j === 0 || i === nu || j === nv ? .30 : 0, y = X.ground0(x, z); P.push(x, y - ed, z); A.push(...F.def.P(x, z, y)); if (i < nu && j < nv) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(Math.floor(P.length / 6)) < 0) { g.setIndex(I.map((_, k) => I[k - k % 3 + [0, 2, 1][k % 3]])); g.computeVertexNormals(); } const m = new THREE.Mesh(g, F.landM.material); m.receiveShadow = true; m.userData.dry = 1; return m; }
  // You can walk over on the trunk
  deck(x, z, y) { const [u, v] = this.X.loc(x, z); if (Math.abs(u) > .60 || v < -6 || v > 6.05) return; const h = this.X.level() + .14 - .30 * u * u; return y > h - .9 ? h : undefined; }
  tell(k, long, short, c) { const t = this.F.o.told; if (t[k]) { if (short) toast(short, c, 2800); return; } t[k] = 1; toast(long, c, 8000); }

  // ---------- drums that have been lying there ----------
  old() {
    const F = this.F, X = this.X, m = new THREE.Matrix4(), q = new THREE.Quaternion(), q2 = new THREE.Quaternion(), sets = {}; X.RW.forEach((d, i) => { (sets[(d.k ? 'opalw' : 'agate') + i % 2] ||= []).push(d); d.i = i; });
    for (const id in sets) { const L = sets[id], k = id.slice(0, -1), [a, b] = drumGeo(+id.slice(-1) + 1), S = shadow(new THREE.InstancedMesh(a, barkOf(k), L.length)), E = shadow(new THREE.InstancedMesh(b, woodMat(k, { K: 4.4, fin: .8, off: [1.3 + +id.slice(-1), .4, .7] }), L.length)); L.forEach((d, i) => { const y = X.ground0(d.x, d.z), e = .06, dx = Math.sin(d.a), dz = Math.cos(d.a), sl = Math.atan2(X.ground0(d.x + dx * d.l / 2, d.z + dz * d.l / 2) - X.ground0(d.x - dx * d.l / 2, d.z - dz * d.l / 2), d.l); q.setFromUnitVectors(UP, V3(dx * Math.cos(sl), Math.sin(sl), dz * Math.cos(sl)).normalize()); q2.setFromAxisAngle(UP, d.t * TAU); q.multiply(q2); m.compose(V3(d.x, y + d.r * (1 - .34), d.z), q, V3(d.r, d.l, d.r)); S.setMatrixAt(i, m); E.setMatrixAt(i, m); d.S = S; d.E = E; d.n = i; d.y = y; d.wood = k; const p = V3(d.x, y + d.r * .8, d.z); d.box = F.solids.add({ x: d.x, z: d.z, hx: d.r * .85, hz: d.l / 2, a: d.a, y0: -99, y1: y + d.r * 1.5 }); this.logs.push({ B: 1, pk: 1, od: d, T: { k }, r: d.r, done: 0, marks: [{ p, cut: 0, hp: 1, i: 0 }] }); void e; }); for (const I of [S, E]) { I.computeBoundingSphere(); I.instanceMatrix.needsUpdate = true; F.scene.add(I); } }
  }
  // ---------- slabs ----------
  slabs() { const F = this.F; for (const s of this.X.FS) { if (F.o.slabbed?.(s.i)) { s.got = 1; continue; } s.k = F.o.slabKind?.(s.i) || 'fern'; const O = slab(s.i, HEAP - 1), g = new THREE.Group(), M = MATS.rockslab_ ||= new THREE.MeshStandardMaterial({ map: mat('rock').map, normalMap: mat('rock').normalMap, color: new THREE.Color(.60, .50, .40), roughness: .95 }); g.position.set(s.x, s.y, s.z); g.rotation.y = s.a + .2; const lo = shadow(new THREE.Mesh(plate(O, .042, 1, .36, .27), [M, M, rimMat()])), hi = new THREE.Group(), up = shadow(new THREE.Mesh(plate(O, .042, 2, .36, .27), [M, M, rimMat()])), zb = Math.min(...O.map(q => q[1])); hi.position.set(0, .042, zb); up.position.z = -zb; hi.add(up); g.add(lo, hi); F.scene.add(g); Object.assign(s, { g, lo, up, hi, hp: 1, sum: 0, n: 0, L: { B: 1, pk: 1, slab: s, T: { k: 'agate' }, r: .16, done: 0, marks: [{ p: V3(s.x, s.y + .06, s.z), cut: 0, hp: 1, i: 0 }] } }); this.logs.push(s.L); } }

  // ---------- the crust ----------
  // round the foot of every marked tree: five plates, each with a crack in it
  rad(T, y) { return T.r * lerp(1.06, .7, clamp(y / 4)) * (1 + .34 * smooth(.30, -.1, y)); }
  crusty(T) {
    const r = RNG(T.i * 13 + 7), F = this.F, lo = light(), g = new THREE.Group(), n = T.big ? 7 : 5, w = Array.from({ length: n }, () => .8 + .45 * r()), sum = w.reduce((a, b) => a + b, 0), P = [], th = .055 + .05 * clamp(T.r * 1.6), pos = (b, y, R) => [(T.tx || 0) * y + Math.sin(b) * R, y, (T.tz || 0) * y + Math.cos(b) * R]; let a = r() * TAU; g.position.set(T.x, T.y, T.z);
    for (let i = 0; i < n; i++) { const a0 = a + .02, a1 = a += w[i] / sum * TAU, am = (a0 + a1) / 2, top = 1.08 + .17 * r(), sy = .58 + .34 * r(), sa = am + (r() - .5) * .34 * (a1 - a0), surf = (b, y, k = 1) => this.rad(T, y) + k * th * (.80 + .34 * noise3(Math.sin(b) * 3 + T.i, y * 2.6, Math.cos(b) * 3) + .16 * noise3(Math.sin(b) * 11, y * 9 + T.i, Math.cos(b) * 11)), nu = lo ? 9 : 16, nv = lo ? 9 : 16, c = V3(...pos(am, .60, this.rad(T, .6) + th * .5));
      const geo = grid(nu + 2, nv + 2, (u, v) => { const i1 = Math.round(u * (nu + 2)), j1 = Math.round(v * (nv + 2)), e = i1 === 0 || i1 === nu + 2 || j1 === nv + 2, U = clamp((i1 - 1) / nu), V = clamp((j1 - 1) / nv), jag = .012 * Math.sin(V * 23 + i) + .018 * noise3(V * 6, i, T.i), b = lerp(a0, a1 - .02, U) + (U < .01 || U > .99 ? jag / T.r * .5 : 0), y = -.10 + (top + .1) * V + (V > .99 ? .09 * noise3(U * 4, i, T.i + 3) : 0), R = e ? this.rad(T, y) - .02 : surf(b, y, .55 + .45 * Math.min(1, Math.min(U, 1 - U) * 7, (1 - V) * 7)), q = pos(b, y, R), s = tan(T.y + y * 2.6 + 3, (e ? 1.1 : 1.85) + .40 * noise3(q[0] * 9, y * 9, q[2] * 9)); return [q[0] - c.x, q[1] - c.y, q[2] - c.z, b * T.r * 1.6, y * .8, s]; }, { exact: 0, flip: 1 }), m = shadow(new THREE.Mesh(geo, mat('rock'))); m.position.copy(c); g.add(m);
      // the crack: one long line down the plate, and short ones that run away from the weak spot
      const Q = [], I = [], cut = [], line = (b, y, d, L, w0) => { let bx = b, by = y, i0 = -1, s = 0; const m1 = Math.max(4, Math.round(L / .045)); for (let j = 0; j <= m1; j++) { const w = w0 * (1 - .8 * j / m1) + .0012, R = surf(bx, by) + .004, nx = Math.cos(d), ny = -Math.sin(d), p0 = pos(bx + nx * w / R, by + ny * w, R), p1 = pos(bx - nx * w / R, by - ny * w, R); Q.push(...p0.map((v, k) => v - c.getComponent(k)), ...p1.map((v, k) => v - c.getComponent(k))); const k = Q.length / 3 - 2; if (i0 >= 0) I.push(i0, i0 + 1, k, i0 + 1, k + 1, k); i0 = k; s += .045; d += (r() - .5) * .85; bx += Math.sin(d) * .045 / R; by += Math.cos(d) * .045; if (by > top - .06 || by < .02 || bx < a0 + .04 || bx > a1 - .06) break; } void s; };
      line(sa, sy, 0, top - sy, .0080); line(sa, sy, PI, sy, .0080); cut.push(I.length); for (const d of [1.1, -1.25, 2.2, -2.3]) line(sa, sy, d, .15 + .08 * r(), .0062); cut.push(I.length); for (const d of [.55, -.6, 1.6, -1.75, 2.7]) line(sa, sy, d, .34 + .2 * r(), .0075); cut.push(I.length); const k = new THREE.BufferGeometry(); k.setAttribute('position', new THREE.Float32BufferAttribute(Q, 3)); k.setIndex(I); k.setDrawRange(0, cut[1]); const ck = new THREE.Mesh(k, seamM()); m.add(ck); P.push({ a0, a1, am, sa, sy, R: surf(sa, sy), hp: 1, m, ck, cut, c, off: 0 }); }
    // what comes to light under it
    const kd = T.fig || T.k, sl = shadow(new THREE.Mesh(grid(lo ? 20 : 36, 8, (u, v) => { const b = u * TAU, y = -.05 + v * 1.18 + (v > .99 ? .05 * noise3(Math.sin(b) * 3, T.i, Math.cos(b) * 3) : 0), R = this.rad(T, y) * 1.012 + .004 * (v > .99 ? -4 : 1); return [...pos(b, y, R), u * 4, v]; }, { loop: 1, flip: 1 }), woodMat(kd, { K: 9, fin: .75 }))); g.add(sl); F.scene.add(g); T.rd = { g, P, left: n, n, sl }; T.rd.pos = pos;
  }
  crust(T) { return !!T?.rd && T.rd.left > 0; }
  // the plate you are looking at, or the next one that is still on
  plateAt(T, a) { return T.rd.P.find(p => Math.abs(ang(a - p.am)) <= (p.a1 - p.a0) / 2 + .03); }
  // Where the ring goes: on the weak spot
  mark(f) { if (!f?.T || !this.crust(f.T)) return null; const T = f.T, p = this.plateAt(T, f.h.a); if (!p || p.off) return false; return (this._v ||= V3()).set(T.x + (T.tx || 0) * p.sy + Math.sin(p.sa) * (p.R + .02), T.y + p.sy, T.z + (T.tz || 0) * p.sy + Math.cos(p.sa) * (p.R + .02)); }
  // Which tool: for all this you need the pickaxe
  pick(f) { return !!f && (!!f.T && this.crust(f.T) || !!f.L?.pk); }
  // Called before every blow at a tree. true: it went into the stone, and not into the wood
  first(T, h, pw) {
    if (!this.crust(T)) return false; const F = this.F, p = this.plateAt(T, h.a); if (!p || p.off) { sfx('dull'); this.tell('bare', 'This side is bare already. Walk round the tree to the next plate of stone.', 'Bare already. Go round to the next plate.', ''); return true; }
    const e = Math.hypot(ang(h.a - p.sa) * T.r, (h.y - p.sy) * .8), acc = clamp(1.3 - e / .13), d = pw * (.20 + .86 * acc) * (F.o.pickPow || 1); p.hp -= d; const q = V3(T.x + Math.sin(h.a) * (T.r + .06), T.y + h.y, T.z + Math.cos(h.a) * (T.r + .06)); this.grit(q, h.a, 5 + Math.round(d * 14)); F.kick = .3; sfx(d > .6 ? 'crack' : 'clank', .6 + .4 * d); sfx('tick'); if (pw > .9 && acc > .8) F.fell.praise = 1; if (acc < .35 && pw > .5) this.tell('seam', 'The stone hardly notices that. Look for the crack in each plate, and hit it where the crack is widest.', '', ''); if (p.hp > 0) { p.ck.geometry.setDrawRange(0, p.hp < .62 ? p.cut[2] : p.cut[1]); return true; }
    p.off = 1; T.rd.left--; this.shed(T, p); sfx('shatter'); sfx('dull'); F.o.onCrust?.(T, T.rd.left); if (!T.rd.left) { sfx('good'); this.tell('core', 'That was the last one. Look at the wood under it. Now you can work with the axe, like on any other tree. But where you let it fall matters here: it breaks when it comes down, and only sand is soft enough to keep the pieces whole.', 'The stone is off. Now take the axe.', 'good'); } return true;
  }
  grit(p, a, n) { const F = this.F; for (let i = 0; i < n * (light() ? .6 : 1); i++) { const b = a + (Math.random() - .5) * 1.8, v = 1 + Math.random() * 2.4, c = tan(Math.random() * 9, .5); F.dust.add(p.x, p.y + (Math.random() - .5) * .08, p.z, Math.sin(b) * v, .6 + Math.random() * 1.8, Math.cos(b) * v, { life: .5 + Math.random() * .5, size: .014 + Math.random() * .026, c, a: 1, grav: 9.8, drag: .6 }); } for (let i = 0; i < 3; i++) F.dust.add(p.x, p.y, p.z, Math.sin(a) * .5 + (Math.random() - .5) * .5, .2, Math.cos(a) * .5 + (Math.random() - .5) * .5, { life: .9, size: .05, size1: .35, c: [.42, .36, .28], a: .22, grav: .1, drag: 2 }); }
  // the plate comes off and falls on its back in front of the tree
  shed(T, p) { const F = this.F, m = p.m, n = V3(Math.sin(p.am), 0, Math.cos(p.am)), w = V3(); T.rd.g.updateMatrixWorld(true); m.getWorldPosition(w); const out = T.r + .42 + .22 * ((p.am * 7 + T.i) % 1 + 1) % 1, x = T.x + n.x * out, z = T.z + n.z * out, y = F.top(x, z), e = .3, up = V3(F.top(x - e, z) - F.top(x + e, z), 2 * e, F.top(x, z - e) - F.top(x, z + e)).normalize(); F.scene.attach(m); this.fly.push({ m, a: w, b: V3(x, y + .045, z), q0: m.quaternion.clone(), q1: new THREE.Quaternion().setFromUnitVectors(n, up).multiply(new THREE.Quaternion().setFromAxisAngle(n, (p.sa - p.am) * 3)), t: 0, T: .46 + .1 * w.y * 0, n }); }

  // ---------- it comes down ----------
  // the notch opens in the coloured wood, so there is no bark there (felling.js)
  opened(C) { const T = C.T; if (!T.rd) return; T.rd.g.visible = true; const g = T.rd.sl.geometry, p = g.attributes.position; /* only its foot stays, and that belongs to the stump */ for (let i = 0; i < p.count; i++) if (p.getY(i) > .24) { p.setY(i, .24); } p.needsUpdate = true; g.computeVertexNormals(); for (let i = 0; i < C.org.length; i++) C.org[i] += .012; }
  say(T, C) { if (!stony(T)) return ''; const W = this.F.fell.X.real || {}; if (!this.F.fell.X.lead) return ''; void C; return W.k === 'free' ? '. It would come down on sand' : W.k === 'part' ? '. Not all of it would come down on sand' : W.k === 'rock' ? '. It would come down on hard ground' : ''; }
  hint(f) {
    if (f?.T && this.crust(f.T)) { const n = f.T.rd.left, p = this.plateAt(f.T, f.h.a); return !p || p.off ? `Bare already. ${n > 1 ? `${n} more plates` : 'One more plate'} on the other side` : `${WOOD[f.T.k].n}. Knock off the stone, ${f.T.rd.n - n} of ${f.T.rd.n}`; }
    if (f?.L?.slab) return 'A slab of slate. Hit the edge to open it'; if (f?.L?.od) return 'It has been lying here for ages'; if (f?.L?.dr) return f.L.dr.opal ? 'Something is shining in it. Hit it to split it' : 'Hit it to split it open'; return null;
  }
  strain(T, C, good) { if (stony(T)) sfx('tick'); void C; void good; return 1; }
  // It lies there. Now it falls apart by itself (felling.js calls this instead of letting you cut it up)
  drums(L) { if (!stony(L.T)) return false; for (const m of L.marks) m.e.visible = false; this.auto.push({ L, i: 0, t: .02, done: 0 }); return true; }
  break(dt) {
    const F = this.F; this.auto = this.auto.filter(A => { const L = A.L; if (F.fell.falling === L.C) return true; if ((A.t -= dt) > 0) return true; if (A.i < L.marks.length) { if (!A.i) { sfx('shatter'); sfx('timber', .8); F.shake = Math.max(F.shake || 0, .5); this.glass(L.C); } const m = L.marks[A.i++]; m.hp = 0; m.cut = 1; m.e.visible = false; L.got++; part(F, L, m); sfx('crack', .9); this.grit(m.p, Math.random() * TAU, 9); A.t = .07 + Math.random() * .05; return true; } if (L.parts.some(p => p.t < 10)) return true; this.settle(L); return false; });
  }
  // every leaf is a thin piece of stone
  glass(C) { const F = this.F, T = C.T, a = C.dir ?? C.a0, day = .25 + .75 * (1 - F.nightK), c = T.k === 'opalw' ? [.62, .80, .86] : [.95, .55, .20]; sfx('icebell', 900, .8); sfx('icebell', 1310, .6); for (let i = 0; i < (light() ? 60 : 150); i++) { const s = T.h * (.35 + .55 * Math.random()), o = (Math.random() - .5) * 2.6, x = T.x + Math.sin(a) * s + Math.cos(a) * o, z = T.z + Math.cos(a) * s - Math.sin(a) * o; F.dust.add(x, F.top(x, z) + .2 + Math.random() * .9, z, (Math.random() - .5) * 2.4, 1 + Math.random() * 2.6, (Math.random() - .5) * 2.4, { life: .7 + Math.random() * .8, size: .02 + Math.random() * .04, c: c.map(v => v * day * (.6 + Math.random() * .8)), a: 1, grav: 7, drag: .7 }); } }
  settle(L) {
    const F = this.F, T = L.T, C = L.C, W = C.land || {}, stub = L.U[L.U.length - 1], R = L.parts.filter(p => !p.us.includes(stub)), n = R.length, hurt = C.wrong || C.split ? 1 : 0, lost = clamp((W.k === 'free' ? 0 : W.k === 'part' ? 1 : W.lost > 2 ? n - 1 : Math.ceil(n / 2)) + hurt - (W.k === 'free' ? 0 : F.o.K?.('brushbed') || 0), 0, n - (n > 1 ? 1 : 0)), r = RNG(T.i * 31 + (F.o.seed || 1)), bad = new Set(); while (bad.size < lost) bad.add(Math.floor(r() * n)); const G = { T, L, q: L.q, kind: T.fig || T.k, all: [], got: 0, n };
    R.forEach((P, i) => { L.parts.splice(L.parts.indexOf(P), 1); const D = { P, G, T, r: P.r, h: P.h, c: P.c1, a: P.a, opal: !bad.has(i) && r() < .30 + (F.o.opalMore || 0), hp: 1 }; if (bad.has(i)) return this.crumble(D); D.L = { B: 1, pk: 1, dr: D, T, r: P.r, done: 0, marks: [{ p: P.c1.clone(), cut: 0, hp: 1, i: 0 }] }; G.all.push(D); this.D.push(D); this.logs.push(D.L); if (D.opal) this.shine(D); });
    L.done = 1; for (const b of L.box) b.off = 1; C.away = 3.4; F.o.onDrums?.(T, n - lost, lost, G.all.some(d => d.opal)); const w = lost ? `${lost > 1 ? `${lost} of the ${n} pieces have` : `One of the ${n} pieces has`} broken to bits.` : n > 1 ? `All ${n} pieces are still whole.` : 'It is still whole.'; if (G.all.some(d => d.opal)) this.tell('glint', `${w} And something is shining in ${G.all.filter(d => d.opal).length > 1 ? 'some' : 'one'} of them. If you load it, it\u2019s a log like the others. If you split it open, you get what\u2019s inside, but the wood is gone.`, `${w} There\u2019s opal in ${G.all.filter(d => d.opal).length > 1 ? 'some' : 'one'} of them.`, 'good'); else toast(lost > n / 2 ? `${w} Look for sand before you cut the next one.` : w, lost ? '' : 'good', 4200);
  }
  // opal in both ends of a drum
  shine(D) { for (const u of D.P.us) for (const [j, s] of [[u.Y.length - 1, 1], [0, -1]]) { const m = new THREE.Mesh(patch(u.rad[j] * .50, D.T.i + j), opal()); m.position.set(u.cen[j][0] + u.rad[j] * .12, u.Y[j] + s * .006, u.cen[j][1]); if (s < 0) m.rotation.x = PI; u.g.add(m); } }
  away(D) { D.gone = 1; D.L && (D.L.done = 1); if (D.P.box) D.P.box.off = 1; this.D = this.D.filter(d => d !== D); this.logs = this.logs.filter(l => l !== D.L); }
  // one that has broken: five pieces of it lie where it was
  bits(x, z, r, k, n = 6, y1 = null) { const F = this.F, M = woodMat(k, { K: 4.4, ax: 'z', fin: .8 }); for (let i = 0; i < n; i++) { const a = i / n * TAU + Math.random(), d = r * (.5 + Math.random() * 1.1), s = r * (.55 + Math.random() * .4), X = x + Math.sin(a) * d, Z = z + Math.cos(a) * d, m = shadow(new THREE.Mesh(wedge(i % 6), M)); m.scale.setScalar(s); m.rotation.set(-PI / 2 + (Math.random() - .5) * .5, (Math.random() - .5) * .5, Math.random() * TAU); m.position.set(X, F.top(X, Z) + .01, Z); m.userData.dry = 1; F.scene.add(m); } void y1; }
  crumble(D) { const F = this.F, P = D.P; if (P.box) P.box.off = 1; P.g.traverse(o => { if (o.isMesh && !o.geometry.userData.keep) o.geometry.dispose(); }); F.scene.remove(P.g); this.bits(D.c.x, D.c.z, D.r, D.G.kind, 7); this.grit(D.c, 0, 16); sfx('shatter'); }
  // ---------- blows at what lies on the ground ----------
  hew(L, m, pw) {
    const F = this.F, p = m.p; F.kick = .3; sfx(pw > .6 ? 'crack' : 'clank', .5 + .5 * pw); this.grit(p, Math.random() * TAU, 6 + Math.round(pw * 8)); if (L.slab) return this.open(L.slab, pw);
    m.hp -= (.16 + .50 * pw) * (F.o.pickPow || 1); if (m.hp > 0) return; L.done = 1; this.logs = this.logs.filter(l => l !== L); if (L.od) { const d = L.od, z = new THREE.Matrix4().makeScale(0, 0, 0); for (const I of [d.S, d.E]) { I.setMatrixAt(d.n, z); I.instanceMatrix.needsUpdate = true; } d.box.off = 1; this.bits(d.x, d.z, d.r, d.wood, 6); sfx('shatter'); return F.o.onOld?.(d); }
    const D = L.dr, k = D.G.kind; this.away(D); D.G.got++; D.P.g.traverse(o => { if (o.isMesh && !o.geometry.userData.keep) o.geometry.dispose(); }); F.scene.remove(D.P.g); const [a, b] = halfGeo(), sd = Math.sin(D.a), cd = Math.cos(D.a), W = woodMat(k, { K: 4.4, fin: .9 }); for (const s of [-1, 1]) { const g = new THREE.Group(), x = D.c.x + cd * s * D.r * 1.10, z = D.c.z - sd * s * D.r * 1.10, B = new THREE.Matrix4().makeBasis(V3(cd * s, .16, -sd * s).normalize(), V3(-sd * s, 0, -cd * s), V3(-.16 * cd * s, 1, .16 * sd * s).normalize()); g.add(shadow(new THREE.Mesh(a, barkOf(D.T.k))), shadow(new THREE.Mesh(b, W))); if (D.opal) { const o = new THREE.Mesh(patch(.42, D.T.i + s), opal()); o.rotation.x = PI / 2; o.scale.set(1, 1, 1.5); o.position.z = .05; g.add(o); } g.scale.set(D.r, 2 * D.h, D.r); g.quaternion.setFromRotationMatrix(B); g.position.set(x, F.top(x, z) + D.r * .60, z); g.userData.dry = 1; F.scene.add(g); } sfx('shatter'); F.shake = Math.max(F.shake || 0, .25); F.o.onSplit?.(D, D.opal);
  }
  open(s, pw) { s.hp -= .10 + .36 * pw; s.sum += pw; s.n++; s.g.position.x = s.x + (Math.random() - .5) * .012; if (s.hp > 0) return; s.L.done = 1; this.logs = this.logs.filter(l => l !== s.L); s.clean = s.sum / s.n > .72; s.up.material = [s.up.material[0], face(s.k, 1), rimMat()]; s.lo.material = [face(s.k), s.lo.material[1], rimMat()]; s.t = 0; sfx('creak'); sfx('good'); }
  // ---------- what you can do with your hands ----------
  near() {
    const F = this.F, p = F.w.pos; let b = null; const c = F.camera, d = this._d ||= V3(); d.set(0, 0, -1).applyQuaternion(c.quaternion); const see = (x, y, z, m) => { const X = x - c.position.x, Y = y - c.position.y, Z = z - c.position.z, l = Math.hypot(X, Y, Z), k = (X * d.x + Y * d.y + Z * d.z) / l; return Math.hypot(x - p.x, z - p.z) < m && k > .80 ? k : 0; };
    for (const s of this.X.FS) if (s.t >= 1 && !s.got && see(s.x, s.y, s.z, 2.6)) return { t: 'Take it with you', go: () => this.take9(s) }; for (const D of this.D) { const k = see(D.c.x, D.c.y, D.c.z, 2.7 + D.h * .5); if (k && (!b || k > b.k)) b = { D, k }; } if (!b) return null; const D = b.D, room = F.o.room?.() ?? 9; if (room <= 0) return { t: 'The sledge is full', go: () => toast('The sledge is full. Take what you have back to the lodge first.', 'bad', 4200) }; if (D.opal) return { t: 'Load it, with the opal in it', go: () => this.load([D]) }; const L = D.G.all.filter(q => !q.gone && !q.opal).slice(0, room); return { t: L.length > 1 ? `Load all ${L.length}` : 'Load it', go: () => this.load(L) };
  }
  load(L) { const G = L[0].G, first = !G.first; G.first = 1; for (const D of L) { this.away(D); G.got++; this.fly.push({ D, t: 0, T: .42, a: D.P.g.position.clone() }); } sfx('thud'); sfx('knock'); this.F.o.onDrumLoad?.(G.T, L.length, G.q, G.kind, first); }
  take9(s) { s.got = 1; sfx('set'); this.fly.push({ s, t: 0, T: .4, a: s.g.position.clone() }); this.F.o.onSlab?.(s.i, s.k, s.clean); }
  use(id) { if (id === 'bone') this.F.o.onBones?.(); }
  // ---------- every moment ----------
  update(dt) {
    this.t += dt; const F = this.F, p = F.w.pos; if (!this.ready) { this.ready = 1; for (const T of F.marked) if (stony(T) && !T.gone && !T.rd) this.crusty(T); } this.break(dt);
    if ((this.vt = (this.vt || 0) - dt) < 0) { this.vt = .4; for (const T of F.marked) if (T.rd) T.rd.g.visible = Math.hypot(T.x - p.x, T.z - p.z) < 60; }
    this.fly = this.fly.filter(f => { f.t += dt; if (f.D || f.s) { const g = f.D ? f.D.P.g : f.s.g, k = clamp(f.t / f.T); g.position.set(lerp(f.a.x, p.x, k * .8), f.a.y + Math.sin(k * PI) * .45 + .3 * k, lerp(f.a.z, p.z, k * .8)); g.scale.setScalar(Math.max(.01, 1 - k * k)); if (k < 1) return true; g.traverse(o => { if (o.isMesh && !o.geometry.userData.keep) o.geometry.dispose(); }); F.scene.remove(g); return false; } const k = clamp(f.t / f.T); f.m.position.lerpVectors(f.a, f.b, k); f.m.position.y = lerp(f.a.y, f.b.y, k * k) + .10 * Math.sin(k * PI); f.m.quaternion.slerpQuaternions(f.q0, f.q1, smooth(0, 1, k)); if (k < 1) return true; sfx('thud'); this.grit(f.b, Math.atan2(f.n.x, f.n.z), 10); F.shake = Math.max(F.shake || 0, .10); return false; });
    for (const s of this.X.FS) if (s.t !== undefined && s.t < 1) { s.t = Math.min(1, s.t + dt / .9); const k = s.t, e = k < .8 ? (k / .8) ** 2 : 1 - .03 * Math.sin((k - .8) / .2 * PI); s.hi.rotation.x = -(PI - .10) * e; if (k >= 1) { sfx('thud'); if (!F.o.told.slab) { F.o.told.slab = 1; toast(`${FOS[s.k].n}. ${FOS[s.k].d}`, 'good', 6000); } else toast(`${FOS[s.k].n}.`, 'good', 3000); } }
    for (const D of this.D) if (D.opal && Math.random() < dt * 2.2 && Math.hypot(D.c.x - p.x, D.c.z - p.z) < 22) { const s = Math.random() < .5 ? -1 : 1, h = D.h * s; F.fx.add(D.c.x + Math.sin(D.a) * h, D.c.y + (Math.random() - .5) * D.r * .7, D.c.z + Math.cos(D.a) * h, 0, .05, 0, { life: .7, size: .03, c: [[.5, 2.6, 2.4], [2.6, 1.0, .4], [1.0, 1.4, 3.2]][Math.floor(Math.random() * 3)], a: 1, grav: 0 }); }
    if (Math.random() < dt * 1.3) { const a = Math.random() * TAU, d = 6 + Math.random() * 16, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, day = .3 + .7 * (1 - F.nightK); if (this.X.sand(x, z) > .5) for (let i = 0; i < 5; i++) F.dust.add(x + Math.random() * .6, F.H(x, z) + .05, z + Math.random() * .6, 1.4 + Math.random() * .7, .10 + Math.random() * .16, .5, { life: 1.8, size: .08, size1: .7, c: [.62 * day, .52 * day, .38 * day], a: .10, grav: 0, drag: .4, fadeIn: .2 }); }
  }
  leave() { }
}
void rod; void logsMove; void W2;
return { site, opal, Live };
})();
const Stone = $stonewood;
// ---- winter.js
const $winter = (() => {
// The Winter Wood: a mountain that never thaws. The trees are frozen right through and ring when you hit them, there is a lake with things in the ice,
// and a run of hard snow goes from the top down to the gate. You sit on the sledge with your load and steer it home.
// site() is the map (see wilds.js), Live is everything that moves.













const UP = 21, HW = 1.75, DP = .90, BL = 3.0, DS = .5, ICE = .035, ang = a => Math.atan2(Math.sin(a), Math.cos(a)); // how high the mountain is, half the width of the run, how deep it is, how wide its banks are
const RING = 1.3, SWEET = .55; // how long a frozen trunk rings, and how long the good moment after that lasts

// ---------- the map ----------
function site(reg, seed, trait) {
  const r = RNG(seed * 71 + 5), sd = r() < .5 ? -1 : 1, w = () => (r() - .5) * 6, C = [[sd * 28, -65], [sd * 25, -57], [-sd * (27 + w()), -31 + w() * .5], [sd * (25 + w()), -3 + w() * .5], [-sd * (21 + w()), 25], [-sd * 4, 41], [sd * 7.2, 52], [sd * 7.6, 66]];
  // the run as a line of points, half a metre from one to the next
  const cv = new THREE.CatmullRomCurve3(C.map(q => V3(q[0], 0, q[1])), false, 'centripetal'), L = cv.getLength(), n = Math.floor(L / DS), P = cv.getSpacedPoints(n).map(q => [q.x, q.z]), T = P.map((_, i) => { const a = P[Math.max(0, i - 1)], b = P[Math.min(n, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; });
  const GR = 240, G = new Int16Array(GR * GR).fill(-1), D9 = new Float32Array(GR * GR).fill(99); P.forEach(([x, z], k) => { const i0 = Math.floor(x + 120), j0 = Math.floor(z + 120); for (let j = Math.max(0, j0 - 9); j <= Math.min(GR - 1, j0 + 9); j++) for (let i = Math.max(0, i0 - 9); i <= Math.min(GR - 1, i0 + 9); i++) { const d = Math.hypot(i + .5 - 120 - x, j + .5 - 120 - z), q = j * GR + i; if (d < D9[q]) { D9[q] = d; G[q] = k; } } });
  // [how far to the right of the middle (seen on the way down), how far along], or null when it is far away
  const near = (x, z) => { const i = Math.floor(x + 120), j = Math.floor(z + 120); if (i < 0 || j < 0 || i >= GR || j >= GR) return null; let k = G[j * GR + i]; if (k < 0) return null; let b = 1e9; for (let a = Math.max(0, k - 4); a <= Math.min(n, k + 4); a++) { const d = (P[a][0] - x) ** 2 + (P[a][1] - z) ** 2; if (d < b) { b = d; k = a; } } const [tx, tz] = T[k], dx = x - P[k][0], dz = z - P[k][1], al = dx * tx + dz * tz; if (k === 0 && al < -HW || k === n && al > HW) return null; return [dx * -tz + dz * tx, k * DS + al]; };
  // the lake: away from the run and not right at the gate
  let K = null; { let bd = -1; for (let t = 0; t < 500; t++) { const a = r() * TAU, q = 12 + Math.sqrt(r()) * 44, x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > 40) continue; let d = 60; for (let i = 0; i < P.length; i += 6) d = Math.min(d, Math.hypot(P[i][0] - x, P[i][1] - z)); if (d > bd) { bd = d; K = { x, z, r: 8.8, sd: r() * 40, i: 0 }; } } K.r = clamp(bd - 5.5, 6.4, 10.5); }
  const shore = a => K.r * (1 + .17 * noise3(Math.sin(a) * 1.2 + K.sd, Math.cos(a) * 1.2, K.sd)), edge = (x, z) => { const dx = x - K.x, dz = z - K.z, d = Math.hypot(dx, dz); return d > K.r * 1.2 + 14 ? 14 : d - shore(Math.atan2(dx, dz)); };
  const hut = { x: sd * 28 - sd * 8.2, z: -64.5, r: 4.6 }, rise = z => { const t = clamp((60 - z) / 122); return UP * lerp(t, smooth(0, 1, t), .45); };
  let Y = null, lk = null; const FL = [], base = (x, z) => { let h = rise(z), e = 0; for (const f of FL) { const d = Math.hypot(x - f.x, z - f.z); if (d < f.r + 5.5) { const k = smooth(f.r + 5.5, f.r * .7, d); if (k > e) { e = k; h = lerp(rise(z), rise(f.z), k); } } } return X.raw(x, z) + h; };
  const X = {
    P, T, L: n * DS, n, near, edge, shore, K, hut, sd, seed, raw: null, N: null, OB: [], BE: [], FZ: [], up: rise,
    // the height of the floor of the run: always downhill, with three humps that you fly over
    floor(s) { if (!Y) { const h = P.map(([x, z]) => base(x, z)), m = 14; Y = h.map((_, i) => { let a = 0, c = 0; for (let j = Math.max(0, i - m); j <= Math.min(n, i + m); j++) { a += h[j]; c++; } return a / c - DP * .55; }); for (let i = 1; i <= n; i++) Y[i] = Math.min(Y[i], Y[i - 1] - .006); X.JU = [.30, .56, .80].map(k => k * n * DS); for (let i = 0; i <= n; i++) for (const j of X.JU) { const d = i * DS - j; Y[i] += d < 0 ? .62 * smooth(-5.5, -.1, d) : .62 * smooth(2.4, .2, d); } } const u = clamp(s / DS, 0, n - .001), i = Math.floor(u); return lerp(Y[i], Y[i + 1], u - i); },
    level() { return lk ??= X.raw(K.x, K.z) + rise(K.z) - .2; },
    nodes(N) { X.N = N; N.push({ x: K.x, z: K.z, r: K.r + 2.6, own: 1, lake: K }, { x: hut.x, z: hut.z, r: hut.r, own: 1, hut: 1 }); },
    ok: (x, z, d = 0) => { const q = near(x, z); return (!q || Math.abs(q[0]) > HW + (d || 5.5)) && edge(x, z) > (d || 9) && Math.hypot(x - hut.x, z - hut.z) > 9; },
    path(x, z) { const e = edge(x, z); if (e < 1.5) { const a = Math.atan2(x - K.x, z - K.z), R = shore(a) + 1.5; x = K.x + Math.sin(a) * R; z = K.z + Math.cos(a) * R; } return [x, z]; },
    ground(x, z, raw) {
      if (!FL.length && X.N) for (const q of X.N) if (!q.lake) FL.push({ x: q.x, z: q.z, r: q.k === 'gate' ? 9 : q.r }); let h = base(x, z); const e = edge(x, z); if (e < 7) { const y = X.level(); h = e < 0 ? y : lerp(y + .06 * smooth(0, .5, e), h, smooth(.3, 7, e)); }
      const q = near(x, z); if (q) { const d = Math.abs(q[0]); if (d < HW + BL) { const y = X.floor(q[1]), u = d / HW, t = y + (u < 1 ? DP * u * u : DP + .10 * Math.sin(clamp((d - HW) / 1.1) * PI)), a = smooth(-1.5, 3, q[1]) * smooth(X.L + 1.5, X.L - 5, q[1]); h = lerp(h, d < HW ? t : lerp(t, h, smooth(HW + .5, HW + BL, d)), a); } } return h;
    },
    mesh(x, z) { const h = X.ground(x, z), q = near(x, z), e = edge(x, z); let k = 0; if (q && q[1] > 0 && q[1] < X.L) k = 1.3 * smooth(HW + BL - .5, HW + .7, Math.abs(q[0])); if (e < 2.8) k = Math.max(k, 1.2 * smooth(2.7, 1.2, e)); return h - k; },
    fine: (x, z) => { const q = near(x, z); return q && Math.abs(q[0]) < HW + BL || edge(x, z) < 3; },
    look(A, x, z) { const q = near(x, z), e = edge(x, z); if (q && Math.abs(q[0]) < HW + BL) { const d = Math.abs(q[0]); A[0] *= smooth(HW - .3, HW + .8, d); A[1] = 0; A[2] *= smooth(HW, HW + 1.5, d); A[3] = Math.max(A[3], .85 * smooth(HW * .95, HW * .2, d + .22 * noise3(x * .7, 2, z * .7))); } if (e < 3) { A[2] *= smooth(.5, 3, e); A[1] = 0; } return A; },
    fix() {
      if (X.fixed) return; X.fixed = 1; const q = RNG(seed * 7 + 9); X.floor(0); let s = 26, o = 0; while (s < X.L - 26) { const u = (q() - .5) * 2 * (HW - .55); if (X.JU.every(j => s < j - 3 || s > j + 13)) X.OB.push({ s, u, r: .30 + q() * .12, k: q() < .55 ? 'rock' : 'stump', i: o++ }); s += 11 + q() * (trait === 'easy' ? 14 : 9); }
      for (let i = 0; i < 5; i++) { const s0 = X.L * (.14 + .175 * i) + (q() - .5) * 8; let u = (q() - .5) * 2.1; const ob = X.OB.find(b => Math.abs(b.s - s0) < 3.5); if (ob) u = ob.u > 0 ? -.75 : .75; X.BE.push({ s: s0, u, i }); }
      const a0 = q() * TAU, W = ['box', 'lantern', 'boot', 'saw', 'fish', 'bottle', 'fiddle'].sort(() => q() - .5); for (let i = 0; i < 4; i++) { const a = a0 + i * 1.57 + q() * .6, d = K.r * (.28 + .42 * q()); X.FZ.push({ x: K.x + Math.sin(a) * d, z: K.z + Math.cos(a) * d, k: i === 0 ? 'box' : W[i], a: q() * TAU, i }); }
    },
    at(s, u, h = 0) { const v = clamp(s / DS, 0, n - .001), i = Math.floor(v), f = v - i, x = lerp(P[i][0], P[i + 1][0], f), z = lerp(P[i][1], P[i + 1][1], f), tx = lerp(T[i][0], T[i + 1][0], f), tz = lerp(T[i][1], T[i + 1][1], f), l = Math.hypot(tx, tz) || 1; return { x: x - tz / l * u, z: z + tx / l * u, y: X.floor(s) + DP * (u / HW) ** 2 + h, tx: tx / l, tz: tz / l }; },
    clear: (x, z) => { const q = near(x, z); return !(q && Math.abs(q[0]) < HW + 1.5) && edge(x, z) > 1.3 && Math.hypot(x - hut.x, z - hut.z) > 5.4 && Math.hypot(x - P[0][0], z - P[0][1]) > 5; },
    calm: (x, z) => !!X.hut && Math.hypot(x - X.hut.x, z - X.hut.z) < 11, dens: (x, z) => { const q = near(x, z); return q && Math.abs(q[0]) < HW + .5 || edge(x, z) < .5 ? 0 : 1; },
    lamps() { const h = hut, y = X.ground(h.x, h.z), a = Math.atan2(P[3][0] - h.x, P[3][1] - h.z); return [[h.x + Math.sin(a) * 1.2, y + 1.9, h.z + Math.cos(a) * 1.2, 13]]; },
    build(b, me) { build(b, me, X); },
  };
  return X;
}

// ---------- what stands there ----------
function build(b, me, X) {
  X.fix(); const lo = light(), r = RNG(X.seed * 5 + 9), H = (x, z) => me.def.H(x, z), OLD = [.62, .54, .44], tone = (k = 1) => { const q = k * (.8 + r() * .36); return OLD.map(c => c * q); }, IRON = [.30, .29, .28];
  for (const o of X.OB) { const q = X.at(o.s, o.u); if (o.k === 'rock') boulder(b, q.x, q.y + o.r * .25, q.z, o.r * 1.05, { s: [1.05, 1, .95], moss: 0, seed: o.i * 2.3, c: [.36, .38, .40] }); else { b.geo('pine', grid(lo ? 12 : 20, 5, (u, v) => { const a = u * TAU, R = o.r * (.82 + .5 * (1 - v) ** 3 + .06 * noise3(Math.sin(a) * 3, v * 2, Math.cos(a) * 3 + o.i)); return [Math.sin(a) * R, -.1 + v * .52, Math.cos(a) * R, u * 2, v * .5, [.52, .42, .36]]; }, { loop: 1 }), q.x, q.y, q.z); b.geo('oak', new THREE.CylinderGeometry(o.r * .80, o.r * .80, .02, lo ? 12 : 20), q.x, q.y + .425, q.z, { c: [1.0, .82, .58] }); } b.solid(q.x, q.z, o.r * 1.6, o.r * 1.6, { y0: q.y - 1, y1: q.y + o.r * 1.1 }); }
  // the bells: two posts, a rope from one to the other, and the bell hangs over the place where you should be
  for (const e of X.BE) { const q = X.at(e.s, 0), hy = q.y + 2.35, nx = -q.tz, nz = q.tx, A = [-1, 1].map(s => { const d = s * (HW + .75), x = q.x + nx * d, z = q.z + nz * d, y = H(x, z); rod(b, 'oak', [[x, y - .4, z], [x, hy + .12, z]], .055, { c: tone(.85), k: 8, n: 1 }); b.solid(x, z, .14, .14, { y0: y - 1, y1: hy }); b.geo('soft', new THREE.PlaneGeometry(.30, .20), x + q.tx * .17, hy - .10, z + q.tz * .17, { ry: Math.atan2(-q.tz, q.tx), c: s > 0 ? [.62, .10, .08] : [.82, .74, .58], ds: 1 }); return V3(x, hy, z); }), c = q.x + nx * e.u, d = q.z + nz * e.u; e.p = V3(c, hy - .34, d); const m = V3(c, hy - .16, d); rope(b, A[0], m, .06, .011); rope(b, m, A[1], .06, .011); }
  // the hut: three walls of round logs, a roof with a lot of snow on it, and a stove. It is open towards the run
  { const h = X.hut, y = H(h.x, h.z), a = Math.atan2(X.P[3][0] - h.x, X.P[3][1] - h.z); h.a = a; h.y = y; ROOF.value.set(h.x, y + 2.1, h.z, 0); inside(b, h.x, y, h.z, a, () => {
    for (let i = 0; i < 12; i++) W2(b, 'oak', 3.9, .06, .262, 0, .03, -1.45 + i * .27, { c: tone(.95), r: .008 }); W2(b, 'stone', 4.1, .5, 3.4, 0, -.24, .02, { c: [.5, .5, .5], r: .03 });
    const log = (p, q, c = 1) => rod(b, 'pine', [p, q], .098, { c: tone(1.0 * c), k: lo ? 8 : 12, n: 1 }); for (let i = 0; i < 11; i++) { const v = .13 + i * .188, e = i % 2 ? .22 : .16; log([-1.95 - e, v, -1.45], [1.95 + e, v, -1.45]); for (const s of [-1, 1]) log([s * 1.95, v + .09, -1.62 - (i % 2 ? .08 : 0)], [s * 1.95, v + .09, 1.55 + (i % 2 ? .1 : 0)]); } for (const s of [-1, 1]) W2(b, 'oak', .16, 2.36, .16, s * 1.95, 1.18, 1.55, { c: tone(.8) }); W2(b, 'oak', 4.3, .2, .16, 0, 2.30, 1.55, { c: tone(.8) });
    for (let i = 0; i < 5; i++) { const v = 2.24 + i * .188, e = Math.min(1.95, (3.22 - v) / .4954 - .06); log([-e, v, -1.45], [e, v, -1.45]); } { const h = new THREE.Shape(); h.moveTo(-1.98, 2.10); h.lineTo(1.98, 2.10); h.lineTo(1.98, 2.27); h.lineTo(0, 3.25); h.lineTo(-1.98, 2.27); h.closePath(); b.geo('oak', new THREE.ExtrudeGeometry(h, { depth: .05, bevelEnabled: false }), 0, 0, -1.475, { c: tone(.55) }); } /* boards behind the short logs, so that no snow blows in under the roof */
    const sl = .46, top = 3.30, hw = 2.75; for (const s of [-1, 1]) { b.geo('oak', new THREE.BoxGeometry(hw / Math.cos(sl), .06, 3.9), s * hw / 2, top - hw / 2 * Math.tan(sl), .08, { rz: -s * sl, c: tone(.7) }); b.geo('rock', grid(lo ? 14 : 26, lo ? 10 : 18, (u, v) => { const x = (u * hw * 1.04 - .02), z = -1.98 + v * 4.1, e = Math.min(1, Math.min(u, 1 - u) * 9, Math.min(v, 1 - v) * 9), t = .30 * Math.sqrt(Math.max(0, e)) * (.85 + .25 * noise3(x * 1.3 + s, 4, z * 1.1)); return [s * x, top + .03 - x * Math.tan(sl) + t * Math.cos(sl), z + .08, x, z, [2.0, 2.15, 2.35]]; }, { flip: s < 0 ? 1 : 0 }), 0, 0, 0); } for (let i = 0; i < 9; i++) { const l = .10 + r() * .26, s = i % 2 ? 1 : -1; b.geo('pane', new THREE.ConeGeometry(.018 + r() * .012, l, 6).rotateX(PI), s * (hw + .02), top - hw * Math.tan(sl) - l / 2, -1.6 + i * .42, { c: [.8, .9, 1] }); }
    // the stove, its pipe, and wood next to it
    const sx = -1.25, sz = -.85; b.geo('iron', new THREE.CylinderGeometry(.27, .29, .66, lo ? 12 : 22), sx, .50, sz, { c: IRON }); b.geo('iron', new THREE.CylinderGeometry(.31, .31, .04, lo ? 12 : 22), sx, .85, sz, { c: IRON }); for (let i = 0; i < 3; i++) { const q = i / 3 * TAU; rod(b, 'iron', [[sx + Math.sin(q) * .2, .06, sz + Math.cos(q) * .2], [sx + Math.sin(q) * .2, .2, sz + Math.cos(q) * .2]], .022, { c: IRON, k: 6, n: 1 }); } rod(b, 'iron', [[sx, .86, sz], [sx, 3.75, sz]], .066, { c: IRON, k: lo ? 8 : 14, n: 1 }); b.geo('iron', new THREE.ConeGeometry(.13, .10, 14), sx, 3.82, sz, { c: IRON }); W2(b, 'iron', .20, .16, .03, sx, .48, sz + .28, { c: [.2, .2, .2] }); b.geo('ember', new THREE.PlaneGeometry(.13, .035), sx, .43, sz + .297, {}); b.solid(sx, sz, .66, .66, { y0: 0, y1: 1.2 });
    for (let i = 0; i < 9; i++) { const c = i % 3, v = Math.floor(i / 3); b.geo('pine', new THREE.CylinderGeometry(.06, .06, .5, 9), -.62 + c * .125 + (v % 2) * .06, .12 + v * .108, -1.12, { rx: PI / 2, c: tone(1.1) }); } b.solid(-.5, -1.12, .5, .5, { y0: 0, y1: .5 });
    W2(b, 'oak', 1.5, .05, .38, .95, .47, -1.1, { c: tone(1.05), r: .014 }); for (const x of [.35, 1.55]) W2(b, 'oak', .07, .45, .30, x, .24, -1.1, { c: tone(.85) }); b.solid(.95, -1.1, 1.5, .4, { y0: 0, y1: .55 }); W2(b, 'soft', .9, .04, .34, .95, .515, -1.1, { c: [.52, .20, .16], r: .02 }); for (let i = 0; i < 3; i++) rod(b, 'iron', [[.4 + i * .42, 1.62, -1.35], [.4 + i * .42, 1.56, -1.25], [.4 + i * .42, 1.62, -1.22]], .012, { c: IRON, k: 5 }); W2(b, 'soft', .30, .66, .10, .82, 1.24, -1.24, { c: [.20, .26, .30], r: .05 }); lantern(b, 0, 2.05, .55, 2.55);
    for (const [q, s] of [[-1.95, -1], [1.95, 1]]) { b.solid(q, 0, .24, 3.2, { y0: 0, y1: 2.4 }); void s; } b.solid(0, -1.45, 4.0, .24, { y0: 0, y1: 2.6 });
  }); }
  // down at the end: a buffer of snow and spruce boughs, a crane for the logs, and the sign
  { const e = X.at(X.L - .5, 0), f = X.at(X.L - 5, 0), nx = -f.tz, nz = f.tx; for (let i = 0; i < 7; i++) { const u = (i - 3) * .62, x = e.x + e.tx * 1.6 - e.tz * u, z = e.z + e.tz * 1.6 + e.tx * u; boulder(b, x, H(x, z) + .16, z, .46 + r() * .12, { s: [1.1, .8, 1], moss: 0, seed: i * 1.9, c: [1.9, 2.05, 2.25] }); } const x = f.x + nx * (HW + 1.6) * X.sd, z = f.z + nz * (HW + 1.6) * X.sd, y = H(x, z), a = Math.atan2(f.x - x, f.z - z); X.dock = { x, z, y, a }; rod(b, 'oak', [[x, y - .5, z], [x, y + 3.1, z]], .10, { c: tone(.8), k: 10, n: 1 }); rod(b, 'oak', [[x, y + 2.9, z], [x + Math.sin(a) * 2.6, y + 3.25, z + Math.cos(a) * 2.6]], .075, { c: tone(.8), k: 8, n: 1 }); rod(b, 'oak', [[x, y + 1.9, z], [x + Math.sin(a) * 1.4, y + 3.0, z + Math.cos(a) * 1.4]], .05, { c: tone(.75), k: 7, n: 1 }); b.solid(x, z, .26, .26, { y0: y - 1, y1: y + 3 }); const tx = x + Math.sin(a) * 2.5, tz = z + Math.cos(a) * 2.5; rod(b, 'soft', [[tx, y + 3.2, tz], [tx, y + 1.95, tz]], .012, { c: [.42, .33, .2], k: 5, n: 1 }); b.geo('iron', new THREE.TorusGeometry(.09, .016, 6, 14, 4.4), tx, y + 1.87, tz, { c: IRON }); }
}

// ---------- things that move ----------
// One board of it, flat and then bent up and back over itself at the front
function board(x, w, th, n) {
  const at = l => { if (l < 1.75) return [0, -1.15 + l, 0]; const a = (l - 1.75) / .30; return [.30 * (1 - Math.cos(a)), .60 + .30 * Math.sin(a), a]; }, P = [], U = [], I = [], R = [[-w / 2, 0], [w / 2, 0], [w / 2, th], [-w / 2, th]]; // the upper side first: seen from behind, left to right
  for (let f = 0; f < 4; f++) { const A = R[f], B = R[(f + 1) % 4]; for (let i = 0; i <= n; i++) { const l = i / n * 2.52, [y, z, a] = at(l), q = P.length / 3; for (const [u, d] of [A, B]) { const h = th - d; P.push(x - u, y + Math.cos(a) * h, z - Math.sin(a) * h); U.push(u + d, l * .5); } if (i < n) I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
  for (const [i, s] of [[0, 0], [n, 1]]) { const [y, z, a] = at(i / n * 2.52), q = P.length / 3; for (const [u, d] of R) { const h = th - d; P.push(x - u, y + Math.cos(a) * h, z - Math.sin(a) * h); U.push(u, d); } s ? I.push(q, q + 2, q + 1, q, q + 3, q + 2) : I.push(q, q + 1, q + 2, q, q + 2, q + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g;
}
// The sledge: long boards that are bent up at the front, runners, and a load tied on behind you. +z is the way it goes
function toboggan() {
  const g = new THREE.Group(), b = new Builder(24), lo = light(), c = () => [1.02, .80, .52].map(k => k * (.86 + Math.random() * .2)); for (let i = 0; i < 5; i++) b.geo('oak', board(-.24 + i * .12, .108, .018, lo ? 18 : 34), 0, .052, 0, { c: c() });
  for (const z of [-1.0, -.35, .3]) W2(b, 'oak', .62, .034, .05, 0, .080, z, { c: c(), r: .008 }); for (const s of [-1, 1]) { rod(b, 'oak', [[s * .315, .13, -1.12], [s * .315, .13, .30], [s * .31, .24, .62], [s * .29, .56, .70]], .016, { c: c(), k: 7 }); for (const z of [-1.0, -.35, .3]) W2(b, 'oak', .03, .07, .03, s * .315, .105, z, { c: c() }); rod(b, 'soft', [[s * .27, .62, .70], [s * .16, .50, .36], [s * .10, .44, .06]], .008, { c: [.46, .36, .20], k: 5 }); } b.build(g); g.traverse(e => { if (e.isMesh) { e.castShadow = e.receiveShadow = true; e.userData.dry = 1; } }); return g;
}
const FROZEN = { // [what it looks like through the ice]
  box: b => { W2(b, 'oak', .46, .26, .30, 0, 0, 0, { c: [.42, .30, .20], r: .02 }); for (const x of [-.15, .15]) W2(b, 'iron', .035, .275, .315, x, 0, 0, { c: [.35, .33, .31] }); },
  lantern: b => { b.geo('iron', new THREE.CylinderGeometry(.075, .09, .05, 12), 0, 0, -.12, { rx: PI / 2, c: [.4, .34, .22] }); b.geo('copper', new THREE.CylinderGeometry(.06, .06, .16, 12), 0, 0, 0, { rx: PI / 2, c: [.9, .66, .32] }); b.geo('iron', new THREE.ConeGeometry(.085, .08, 12), 0, 0, .13, { rx: PI / 2, c: [.4, .34, .22] }); b.geo('iron', new THREE.TorusGeometry(.06, .008, 5, 16), 0, 0, .20, { rx: PI / 2, c: [.35, .33, .30] }); },
  boot: b => { b.geo('soft', new THREE.CylinderGeometry(.062, .056, .26, 12), 0, 0, -.06, { rx: PI / 2, c: [.22, .13, .08] }); b.geo('soft', new THREE.SphereGeometry(.062, 12, 8).scale(1.9, .9, .95), .08, 0, .08, { c: [.20, .12, .07] }); W2(b, 'soft', .26, .11, .02, .06, 0, .135, { c: [.08, .06, .05] }); },
  saw: b => { W2(b, 'steel', .62, .01, .12, 0, 0, 0, { c: [.8, .8, .82], r: .002 }); W2(b, 'oak', .15, .03, .14, -.36, 0, 0, { c: [.5, .34, .2], r: .012 }); },
  fish: b => { b.geo('steel', new THREE.SphereGeometry(.075, 14, 10).scale(3.2, .55, 1), 0, 0, 0, { c: [.62, .74, .72] }); b.geo('steel', new THREE.ConeGeometry(.085, .16, 8).scale(1, 1, .25).rotateZ(PI / 2), -.27, 0, 0, { rx: PI / 2, c: [.5, .62, .60] }); },
  bottle: b => { b.geo('pane', new THREE.CylinderGeometry(.052, .052, .20, 14), 0, 0, -.04, { rx: PI / 2, c: [.16, .42, .22] }); b.geo('pane', new THREE.CylinderGeometry(.018, .040, .11, 12), 0, 0, .11, { rx: PI / 2, c: [.16, .42, .22] }); b.geo('soft', new THREE.CylinderGeometry(.019, .019, .035, 10), 0, 0, .18, { rx: PI / 2, c: [.62, .44, .26] }); },
  fiddle: b => { for (const [z, R] of [[-.09, .115], [.09, .092]]) b.geo('oak', new THREE.CylinderGeometry(R, R, .05, 20), 0, 0, z, { c: [.72, .32, .12] }); W2(b, 'oak', .12, .048, .12, 0, 0, 0, { c: [.70, .31, .12] }); W2(b, 'oak', .035, .025, .30, 0, .012, .30, { c: [.10, .07, .05], r: .006 }); },
};
let ICEM = null; function iceMat() { // clear ice with white cracks and a little snow on it
  if (ICEM) return ICEM; const n = light() ? 512 : 1024, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'), r = RNG(83), k = n / 512; x.fillStyle = 'rgba(70,116,136,.30)'; x.fillRect(0, 0, n, n); for (let i = 0; i < 60; i++) { const a = r() * n, b = r() * n, R = (20 + r() * 70) * k, g = x.createRadialGradient(a, b, 0, a, b, R), q = r() < .45; g.addColorStop(0, q ? 'rgba(190,206,220,.40)' : 'rgba(30,66,84,.22)'); g.addColorStop(1, q ? 'rgba(190,206,220,0)' : 'rgba(30,66,84,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); }
  const crack = (a, b, t, l, w) => { x.lineWidth = w * k; x.strokeStyle = `rgba(214,228,238,${.25 + r() * .4})`; x.beginPath(); x.moveTo(a, b); while (l > 0) { t += (r() - .5) * .55; const d = (8 + r() * 14) * k; a += Math.cos(t) * d; b += Math.sin(t) * d; l -= d; x.lineTo(a, b); if (r() < .10 && w > .7) { x.stroke(); crack(a, b, t + (r() < .5 ? .8 : -.8), l * .5, w * .6); x.lineWidth = w * k; x.beginPath(); x.moveTo(a, b); } } x.stroke(); }; for (let i = 0; i < 9; i++) crack(r() * n, r() * n, r() * 7, (120 + r() * 300) * k, .35 + r() * .8); for (let i = 0; i < 420; i++) { x.fillStyle = `rgba(240,250,255,${.1 + r() * .35})`; x.beginPath(); x.arc(r() * n, r() * n, (.4 + r() * 1.6) * k, 0, 7); x.fill(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.MirroredRepeatWrapping; return ICEM = new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .10, metalness: 0, envMapIntensity: .75, depthWrite: false });
}

class Live {
  constructor(F, X) {
    X.fix(); this.F = F; this.X = X; this.t = 0; this.ride = null; this.job = null; this.hot = 0; this.best = F.o.best; const s = F.scene;
    s.add(this.ribbon(), this.beach()); this.ice(); F.scene.add(this.au = aurora()); this.glow = new THREE.HemisphereLight(new THREE.Color(.34, 1, .66), new THREE.Color(.12, .25, .30), 0); s.add(this.glow); this.breath = new Breath(F); this.prints = new Prints(F, (x, z) => { const q = X.near(x, z); return X.edge(x, z) > .3 && !(q && Math.abs(q[0]) < HW * .7) && !(Math.hypot(x - X.hut.x, z - X.hut.z) < 2.2); });
    const c = X.at(.9, 0); this.sl = toboggan(); this.lg = new THREE.Group(); this.sl.add(this.lg); s.add(this.sl); this.home(); this.bells();
    F.spot('x:go', c.x, c.y + .55, c.z, 3.0, () => this.busy ? '' : this.across() ? 'A trunk lies across the run' : F.o.loadN?.() ? `Ride down with ${F.o.loadN()} ${F.o.loadN() > 1 ? 'logs' : 'log'}` : 'Ride down', 0); { const h = X.hut, x = h.x + Math.cos(h.a) * -1.25 + Math.sin(h.a) * -.85, z = h.z - Math.sin(h.a) * -1.25 + Math.cos(h.a) * -.85; this.pipe = V3(x, h.y + 3.9, z); F.spot('x:warm', x, h.y + .85, z, 2.4, () => this.busy || this.hot > 8 ? '' : 'Hold the axe against the stove', 0); }
    { const d = X.dock; F.spot('x:pull', d.x, d.y + 1.3, d.z, 3.2, () => this.busy ? '' : 'Let the pony pull you up again', 0); }
  }
  get busy() { return !!this.ride || !!this.job; }
  ask() { return null; }
  get act() { return this.ride ? 'Brake' : ''; }
  get slow() { return 1; }
  // the run and the shore are pieces of ground of their own, because the big one is too coarse for them. They use its material, so nobody sees where one ends
  land(P, nu, nv, loopU) { const g = new THREE.BufferGeometry(), A = [], I = [], F = this.F, D = F.def; for (let i = 0; i < P.length; i += 3) A.push(...D.P(P[i], P[i + 2], P[i + 1])); for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, b, a + 1, a + 1, b, b + 1); } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(Math.floor(P.length / 6)) < 0) { g.setIndex(I.map((_, k) => I[k - k % 3 + [0, 2, 1][k % 3]])); g.computeVertexNormals(); } if (loopU) { const N = g.attributes.normal; for (let j = 0; j <= nv; j++) { const a = j * (nu + 1), b = a + nu, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z) || 1; N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } } const m = new THREE.Mesh(g, F.landM.material); m.receiveShadow = true; m.userData.dry = 1; return m; }
  ribbon() { const X = this.X, lo = light(), U0 = lo ? [0, .10, .20, .29, .37, .45, .53, .62, .74, .88, 1] : [0, .05, .10, .15, .20, .25, .30, .34, .38, .42, .46, .50, .55, .60, .66, .73, .82, .91, 1], U = [...U0.slice(1).reverse().map(v => -v), ...U0], W = HW + BL, st = lo ? 1.0 : .6, m = Math.ceil(X.L / st), P = []; for (let j = 0; j <= m; j++) { const s = Math.min(X.L - .02, j * st); for (const u of U) { const q = X.at(s, u * W), e = Math.abs(u) === 1; P.push(q.x, X.ground(q.x, q.z) - (e ? .30 : 0), q.z); } } return this.land(P, U.length - 1, m); }
  beach() { const X = this.X, K = X.K, nu = light() ? 48 : 90, E = [-1.1, -.35, 0, .35, .8, 1.4, 2.1, 2.9], P = []; E.forEach((e, j) => { for (let i = 0; i <= nu; i++) { const a = i / nu * TAU, d = X.shore(a) + e, x = K.x + Math.sin(a) * d, z = K.z + Math.cos(a) * d; P.push(x, X.ground(x, z) - (e < 0 ? .5 * smooth(0, -1.1, e) : j === E.length - 1 ? .28 : 0), z); } }); return this.land(P, nu, E.length - 1, 1); }
  // ---------- the lake ----------
  ice() {
    const F = this.F, X = this.X, K = X.K, Y = X.level(), n = light() ? 48 : 90, ring = (dy, k, off) => { const P = [0, dy, 0], U = [.5, .5], N = [0, 1, 0], I = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU, d = (X.shore(a) + off) * k; P.push(Math.sin(a) * d, dy, Math.cos(a) * d); U.push(.5 + Math.sin(a) * d / 14, .5 + Math.cos(a) * d / 14); N.push(0, 1, 0); if (i < n) I.push(0, 1 + i, 2 + i); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); return g; };
    const deep = new THREE.Mesh(ring(-.75, 1, .2), MATS.lakebed ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(.010, .030, .042), roughness: 1, envMapIntensity: .2 })), top = this.iceM = new THREE.Mesh(ring(.012, 1, .10), iceMat()); for (const m of [deep, top]) { m.position.set(K.x, Y, K.z); m.userData.dry = 1; F.scene.add(m); } top.renderOrder = 2; top.receiveShadow = true;
    for (const f of X.FZ) { const g = new THREE.Group(), b = new Builder(24); FROZEN[f.k](b); b.build(g); g.traverse(e => { if (e.isMesh) e.userData.dry = 1; }); g.position.set(f.x, Y - (f.k === 'box' ? .11 : .035), f.z); g.rotation.set(.16, f.a, .14); /* one corner of it sticks out of the ice */ F.scene.add(g); f.g = g; if (F.o.iced?.(f.i)) { g.visible = false; f.got = 1; continue; } F.spot('x:ice', f.x, Y + .05, f.z, 2.7, () => f.got || this.busy ? '' : 'Hack it out of the ice', f.i); }
  }
  on(p) { return this.X.edge(p.x, p.z) < -.15 && Math.abs(p.y - this.X.level()) < .4; }
  chop(dt) { const J = this.job, F = this.F, w = F.w, f = J.f, Y = this.X.level(); w.vel.x *= .6; w.vel.z *= .6; const dx = f.x - w.pos.x, dz = f.z - w.pos.z; w.yaw += ang(Math.atan2(-dx, -dz) - w.yaw) * Math.min(1, dt * 7); w.pitch = damp(w.pitch, -Math.atan2(1.5, Math.hypot(dx, dz)), 6, dt); if ((J.t -= dt) > 0) return; J.t = .46; J.n++; F.fell.sw = 0; F.fell.low = 1; F.fell.l0 = .9; sfx(J.n > 3 ? 'crack' : 'tick'); sfx('chop0', .9); F.kick = .3; for (let i = 0; i < 14; i++) { const a = Math.random() * TAU, v = 1 + Math.random() * 2; F.dust.add(f.x, Y + .04, f.z, Math.sin(a) * v, 1.2 + Math.random() * 2, Math.cos(a) * v, { life: .7, size: .02 + Math.random() * .035, c: [.70, .86, .95], a: .95, grav: 9 }); } if (J.n < 5) return; this.job = null; f.got = 1; f.g.visible = false; const h = new THREE.Mesh(new THREE.CircleGeometry(.36, 11).rotateX(-PI / 2), MATS.icehole ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(.02, .05, .07), roughness: .08, envMapIntensity: 1.2, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); h.position.set(f.x, Y + .017, f.z); h.renderOrder = 3; F.scene.add(h); F.o.onIce?.(f.k, f.i); }
  // ---------- frozen trunks ----------
  frozen(T) { return !T.own && (T.k === 'frost' || T.k === 'rime') && !T.mine; }
  // how much it is still ringing, 1 to 0
  hum(C) { return C?.rt ? clamp(1 - (this.F.t - C.rt) / this.len()) : 0; }
  len() { return RING * (1 - .14 * this.F.K('stillhand')) * (this.hot > 0 ? .62 : 1); }
  // Called with every blow (treework.js): what part of it goes into the wood
  strain(T, C, good, saw) {
    const F = this.F; if (!this.frozen(T)) return 1; if (!C.fz) { C.fz = 1; C.str = 0; this.shed(T); } if (saw) return .55; const e = C.rt ? F.t - C.rt : 99, L = this.len(), k = e / L; let m = 1; if (this.hot > 0) this.hot--;
    if (k < 1) { const a = (.10 + .30 * (1 - k)) * (1 - .2 * F.K('stillhand')) * (this.hot > 0 ? .6 : 1) * (.5 + .5 * good); C.str += a; m = .8; sfx('crack', .5 + a * 2); this.cracks(T, C); this.tell('ring', 'You hit it while it was still ringing, and now there are white cracks in it. Wait until the light has gone out and the tree is quiet. Then hit it again.', C.str > .6 ? 'One more like that, and it breaks to pieces.' : 'It was still ringing.', 'bad'); }
    else if (e < L + SWEET && C.rt) { m = 1.4; C.str = Math.max(0, C.str - .05); F.fell.praise = 1; sfx('tick'); this.run9 = (this.run9 || 0) + 1; if (this.run9 === 2) this.tell('sweet', 'That was exactly the right moment. If you hit it just as it goes quiet, the blow goes much deeper.', '', 'good'); }
    C.rt = F.t; sfx('icebell', 560 - 260 * clamp(T.r * 2), L); this.wave(T, C); if (C.str >= 1) { C.shat = 1; sfx('shatter'); F.shake = Math.max(F.shake || 0, .6); this.burst(T, 60); this.tell('shat', 'It has broken like glass. Only about half of it can still be used. Hit frozen wood only when it\u2019s quiet, or take the long saw, which doesn\u2019t make it ring.', 'It has broken like glass.', 'bad'); } return m;
  }
  tell(k, long, short, c) { const t = this.F.o.told; if (t[k]) { if (short) toast(short, c, 2600); return; } t[k] = 1; toast(long, c, 8000); }
  // the snow comes down on you with the first blow
  shed(T) { const F = this.F, n = light() ? 70 : 150, day = .3 + .7 * (1 - F.nightK); sfx('leaf'); sfx('dull', .5); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, d = .3 + Math.random() * 2.1, y = T.y + 2.2 + Math.random() * T.h * .45; F.dust.add(T.x + Math.sin(a) * d, y, T.z + Math.cos(a) * d, (Math.random() - .5) * .8, -.5 - Math.random() * 2.2, (Math.random() - .5) * .8, { life: 1.5 + Math.random() * 1.6, size: .05 + Math.random() * .16, size1: .22 + Math.random() * .25, c: [.78 * day, .84 * day, .90 * day], a: .55, grav: 2.6, drag: .5 }); } this.tell('shed', 'There was half a winter up there, and it has come down your neck.', '', ''); }
  // two rings of light run away from the place you have hit
  wave(T, C) { if (!C.wv) { const g = MATS.wvG ||= Object.assign(new THREE.TorusGeometry(1, .035, 5, 40).rotateX(PI / 2), { userData: { keep: 1 } }); C.wv = [0, 1].map(() => { const m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(.8, 2.1, 3), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); m.userData.dry = 1; m.frustumCulled = false; this.F.scene.add(m); return m; }); (this.WV ||= []).push(C); } }
  waves(dt) { void dt; const L = this.WV; if (!L?.length) return; for (const C of L) { const T = C.T, k = this.hum(C), off = C.gone9 || T.gone && this.F.fell.cur?.T !== T; C.wv.forEach((m, i) => { m.visible = k > 0 && !off; if (!m.visible) return; const e = 1 - k, y = clamp(.74 + (i ? -1 : 1) * (e * (i ? .75 : 4.2)), .06, T.h * .5), R = T.r * lerp(1.12, .5, clamp(y / T.h)) + .02; m.position.set(T.x + (T.tx || 0) * y, T.y + y, T.z + (T.tz || 0) * y); m.scale.set(R, 1 + k, R); const v = k * k; m.material.color.setRGB(.8 * v, 2.1 * v, 3.1 * v); }); if (off) { C.wv.forEach(m => { this.F.scene.remove(m); m.material.dispose(); }); C.dead9 = 1; } } this.WV = L.filter(C => !C.dead9); }
  // white cracks that go up from the cut. They get longer the more it has had to bear
  cracks(T, C) {
    if (!C.ck) { const r = RNG(T.i * 7 + 3), P = [], I = [], U = []; for (let q = 0; q < 6; q++) { let a = r() * TAU, y = .5 + r() * .5, up = q % 3 ? 1 : -1; for (let i = 0; i < 12; i++) { const w = .011 * (1 - i / 12), R = T.r * lerp(1.06, .7, clamp(y / 4)) + .006, n = P.length / 3; for (const s of [-1, 1]) { const b = a + s * w / R; P.push(T.x + (T.tx || 0) * y + Math.sin(b) * R, T.y + y, T.z + (T.tz || 0) * y + Math.cos(b) * R); } if (i) { I.push(n - 2, n - 1, n, n - 1, n + 1, n); U.push((q % 2) * .1 + i / 12); } a += (r() - .5) * .30; y = Math.max(.04, y + up * (.07 + r() * .10)); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); const O = U.map((u, i) => [u, I.slice(i * 6, i * 6 + 6)]).sort((a, b) => a[0] - b[0]); g.setIndex(O.flatMap(o => o[1])); C.ck = new THREE.Mesh(g, MATS.icecrack ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(.82, .95, 1.1), side: THREE.DoubleSide })); C.ck.userData.dry = 1; this.F.scene.add(C.ck); (this.CK ||= []).push(C); } C.ck.geometry.setDrawRange(0, Math.floor(clamp(C.str) * C.ck.geometry.index.count / 6) * 6);
  }
  burst(T, n) { const F = this.F, day = .4 + .6 * (1 - F.nightK); for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = 1.5 + Math.random() * 4; F.dust.add(T.x + Math.sin(a) * T.r, T.y + .3 + Math.random() * 1.6, T.z + Math.cos(a) * T.r, Math.sin(a) * v, 1 + Math.random() * 3, Math.cos(a) * v, { life: .8 + Math.random() * .7, size: .02 + Math.random() * .05, c: [.72 * day, .88 * day, 1.0 * day], a: 1, grav: 8, drag: .5 }); } }
  // what the hint under the ring says
  say(T, C) { if (!this.frozen(T) || !C?.fz || this.F.fell.X.sawing) return ''; const h = this.hum(C), s = C.str > .04 ? `, cracks ${Math.round(clamp(C.str) * 100)}%` : ''; return `. ${h > 0 ? 'It is ringing' : 'It is quiet'}${s}`; }
  // ---------- the ride ----------
  home() { const q = this.X.at(.9, 0); this.sl.position.set(q.x, q.y, q.z); this.sl.rotation.set(0, Math.atan2(q.tx, q.tz), 0); this.load(); }
  // the logs on it, so that you see what you take with you
  load() { const L = this.F.o.loads?.() || [], g = this.lg, key = L.map(q => q.join()).join(); if (key === this.lk) return; this.lk = key; g.clear(); const A = []; for (const [k, n] of L) for (let i = 0; i < n; i++) A.push(k); const m = Math.min(9, A.length), Q = [[0, 0], [1, 0], [2, 0], [.5, 1], [1.5, 1], [0, 0, 1], [1, 0, 1], [2, 0, 1], [1, 2]]; for (let i = 0; i < m; i++) { const k = A[Math.floor(i / m * A.length)], [a, h, b] = Q[i], e = new THREE.Mesh(MATS.lgG ||= Object.assign(new THREE.CylinderGeometry(.092, .098, .82, light() ? 10 : 16).rotateX(PI / 2), { userData: { keep: 1 } }), [MATS['lb' + k] ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(...(WOOD[k]?.c1 || [.3, .2, .1])).multiplyScalar(.62), roughness: .95 }), woodMat(k, { K: 12, fin: 0 }), woodMat(k, { K: 12, fin: 0 })]); e.position.set((a - 1) * .20, .19 + h * .168, b ? -1.62 : -.74); e.rotation.z = i * 2.1; e.castShadow = e.receiveShadow = true; e.userData.dry = 1; g.add(e); } }
  bells() { const b0 = new THREE.LatheGeometry([[.0, .15], [.035, .148], [.055, .12], [.062, .05], [.085, .0], [.078, -.004], [.05, .04], [0, .12]].map(q => new THREE.Vector2(...q)), light() ? 14 : 24); for (const e of this.X.BE) { const g = e.g = new THREE.Group(), m = new THREE.Mesh(b0, MATS.bellm ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(.95, .66, .26), metalness: 1, roughness: .28 })), c = new THREE.Mesh(new THREE.SphereGeometry(.017, 8, 6), MATS.bellm); m.position.y = -.02; c.position.y = -.03; m.castShadow = true; g.add(m, c); g.position.copy(e.p).y += .05; for (const q of [m, c]) q.userData.dry = 1; this.F.scene.add(g); e.w = 0; } }
  across() { const F = this.F, X = this.X, D = F.fell; for (const C of [...D.lying.map(l => l.C), D.falling, ...D.stuck]) { if (!C) continue; const T = C.T, a = C.dir ?? C.a0 ?? 0; for (let s = 1; s < T.h * .85; s += .7) { const q = X.near(T.x + Math.sin(a) * s, T.z + Math.cos(a) * s); if (q && Math.abs(q[0]) < HW + .3) return true; } } return false; }
  use(id, i) {
    if (this.busy) return; const F = this.F, X = this.X; if (id === 'ice') { const f = X.FZ[i]; if (f && !f.got) this.job = { f, t: .1, n: 0 }; return; } if (id === 'warm') { this.hot = 24; sfx('hiss'); sfx('fire'); toast('You hold the axe head against the stove until it smokes. For the next two dozen blows the trees will ring for a much shorter time.', 'good', 6000); return; }
    if (id === 'pull') return this.lift(); if (id !== 'go') return; if (this.across()) return toast('One of your trees lies across the run. Cut it up and load it first.', 'bad', 4200); this.load(); const w = F.w; this.ride = { s: .9, v: 2.2, u: 0, uv: 0, h: 0, vh: 0, t: 0, lost: 0, bells: 0, y0: X.floor(.9), yaw: null, from: F.camera.position.clone(), k: 0 }; for (const o of X.OB) o.hit = 0; for (const e of X.BE) e.rung = 0; w.vel.set(0, 0, 0); hud.sub(''); sfx('skit'); this.tell('ride', input.touch ? 'Steer with the left stick. Lean into the bends, keep away from rocks and stumps, and ride under the bells.' : 'Steer with A and D, and brake with S. Lean into the bends, keep away from rocks and stumps, and ride under the bells.', '');
  }
  async lift() { const F = this.F, X = this.X, w = F.w; this.job = { k: 'lift' }; w.frozen = true; sfx('rope'); await fade(true); await new Promise(r => setTimeout(r, 700)); if (F.gone || !F.scene) return; const q = X.at(2.4, -HW * 2.0 * 1); w.pos.set(q.x, F.H(q.x, q.z), q.z); w.vel.set(0, 0, 0); w.yaw = Math.atan2(-(X.hut.x - q.x), -(X.hut.z - q.z)); this.home(); this.job = null; w.frozen = false; F.o.onLift?.(); F.lod?.(true); F.carpet?.(true); await fade(false); }
  steer(dt) {
    const F = this.F, X = this.X, R = this.ride, w = F.w, c = F.camera, k = input.k; R.t += dt; R.k = Math.min(1, R.k + dt / .5); const q0 = X.at(R.s, R.u), s = R.end ? 0 : clamp((k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + (input.ax || 0), -1, 1), br = !R.end && (k.KeyS || k.ArrowDown || input.ay < -.6 || input.touch && input.down) ? 1 : 0, g = (X.floor(R.s - .7) - X.floor(R.s + .7)) / 1.4, a = X.at(R.s - .8, 0), b = X.at(R.s + .8, 0), kap = ang(Math.atan2(b.tz, b.tx) - Math.atan2(a.tz, a.tx)) / 1.6, air = R.h > .03;
    // what pushes you to the side: your own weight, the bend, and the bank that wants you back in the middle
    if (!air) { R.uv += (s * (7.5 + .25 * R.v) * (1 + .12 * F.K('runner')) - R.v * R.v * kap * .82 - 9.8 * 2 * DP * R.u / (HW * HW) * .62) * dt; R.uv *= Math.exp(-dt * 2.0); } R.u += R.uv * dt; if (Math.abs(R.u) > HW * 1.0) { R.u = Math.sign(R.u) * HW; R.uv *= -.15; R.v *= 1 - .9 * dt; if ((R.sc = (R.sc || 0) - dt) < 0) { R.sc = .2; sfx('skit', .8); } this.spray(q0, Math.sign(R.u), 3); }
    R.v += (9.8 * g * 1.25 - .12 - .0052 * R.v * R.v * (1 - .1 * F.K('runner')) - br * 5.5) * dt; if (R.end) R.v = Math.max(0, R.v - 7 * dt); else R.v = Math.max(1.4, R.v); const y1 = X.floor(R.s), old = R.s; R.s = Math.min(X.L - 1.2, R.s + R.v * dt); const y2 = X.floor(R.s); /* off the hump you fly on */ const fy = (y2 - y1) / Math.max(dt, .001); if (air || fy < R.pf - 3.2 * dt * 60 * .05 && R.v > 6 && R.pf > -.2) { if (!air) { R.vh = Math.max(0, R.pf) + 1.0; R.h = .035; R.y = y1; sfx('gust', .5); } R.vh -= 11 * dt; R.y = (R.y ?? y1) + R.vh * dt; R.h = R.y - y2; if (R.h <= .02) { R.h = 0; if (R.vh < -1.4) { sfx('dull'); F.kick = .7; this.spray(q0, 1, 8); this.spray(q0, -1, 8); } } } R.pf = fy;
    for (const o of X.OB) if (!o.hit && R.h < .30 && old < o.s && R.s >= o.s - .35 && Math.abs(R.u - o.u) < o.r + .30) { o.hit = 1; R.v *= .32; R.uv += Math.sign(R.u - o.u || 1) * 2.2; F.shake = .7; F.kick = 1.2; sfx('timber', .8); sfx('knock'); this.spray(q0, 1, 14); R.lost++; F.o.onBump?.(R.lost); }
    for (const e of X.BE) if (!e.rung && old < e.s && R.s >= e.s) { e.rung = Math.abs(R.u - e.u) < .62 ? 1 : -1; e.w = e.rung > 0 ? 1 : .12; if (e.rung > 0) { R.bells++; sfx('bell', 420 + 60 * R.bells); F.o.onBell?.(R.bells); } }
    const q = X.at(R.s, R.u, R.h), sl = 2 * DP * R.u / (HW * HW), P = Math.atan2(y1 - y2, Math.max(.001, R.s - old)); this.sl.position.set(q.x, q.y, q.z); const Y = Math.atan2(q.tx, q.tz) - R.uv * .05; this.sl.rotation.set(air ? damp(this.sl.rotation.x, -.06, 4, dt) : damp(this.sl.rotation.x, P, 14, dt), Y, -Math.atan(sl) * .8, 'YXZ'); if ((R.sp = (R.sp || 0) - dt * R.v) < 0 && !air) { R.sp = 1.1; this.spray(q, Math.sign(R.uv || 1), 1 + Math.round(Math.abs(R.uv) * 1.6)); } loop('wind', clamp(R.v / 11) * 1.1); if ((R.ss = (R.ss || 0) - dt) < 0 && !air) { R.ss = .32; sfx('skit', .10 + .03 * R.v); }
    const yw = Math.atan2(-q.tx, -q.tz); if (R.yaw === null) R.yaw = yw; w.yaw += ang(yw - R.yaw); R.yaw = yw; w.yaw += ang(yw - w.yaw) * Math.min(1, dt * (R.t < 1 ? 5 : 1.4)); w.pitch = damp(w.pitch, -P * .75 - .10, 2.4, dt); w.pos.set(q.x, F.H(q.x, q.z), q.z); w.vel.set(0, 0, 0); w.bobAmt = 0; const e = smooth(0, 1, R.k), bk = .30; c.position.set(lerp(R.from.x, q.x - q.tx * bk, e), lerp(R.from.y, q.y + 1.02, e), lerp(R.from.z, q.z - q.tz * bk, e)); c.rotation.set(w.pitch, w.yaw, (Math.atan(sl) * .55 - s * .05) * e, 'YXZ'); if (!air && R.v > 3) c.position.y += (Math.random() - .5) * .0016 * R.v; const fv = 66 + 9 * smooth(5, 12, R.v); if (Math.abs(c.fov - fv) > .1) { c.fov = damp(c.fov, fv, 3, dt); c.updateProjectionMatrix(); } c.updateMatrixWorld(true); F.dome.position.copy(c.position);
    const sub = `${Math.round(R.v * 3.6)} km/h${R.lost ? `, ${R.lost} lost` : ''}${R.bells ? `, ${R.bells} of 5 bells` : ''}`; if (R.sub !== sub) { R.sub = sub; hud.sub(sub); } if (!R.end && R.s > X.L - 7) { R.end = 1; R.T = R.t; } if (R.end && (R.v < .2 || R.s >= X.L - 1.25)) this.stop();
  }
  stop() { const F = this.F, X = this.X, R = this.ride, w = F.w, c = F.camera; this.ride = null; loop('wind', 0); hud.sub(''); c.fov = 66; c.updateProjectionMatrix(); const d = X.dock, x = d.x + Math.sin(d.a) * .9, z = d.z + Math.cos(d.a) * .9; w.pos.set(x, F.H(x, z), z); w.vel.set(0, 0, 0); sfx('dull'); F.lod?.(true); F.carpet?.(true); F.o.onRun?.({ t: R.T || R.t, lost: R.lost, bells: R.bells }); this.lk = null; this.load(); }
  spray(q, s, n) { const F = this.F, day = .3 + .7 * (1 - F.nightK); for (let i = 0; i < n * (light() ? .6 : 1); i++) F.dust.add(q.x - q.tz * s * .3, q.y + .06, q.z + q.tx * s * .3, -q.tz * s * (1 + Math.random() * 2) + q.tx * 2, .8 + Math.random() * 1.6, q.tx * s * (1 + Math.random() * 2) + q.tz * 2, { life: .5 + Math.random() * .5, size: .05, size1: .22, c: [.80 * day, .86 * day, .93 * day], a: .5, grav: 5, drag: 1.2 }); }
  // ---------- every moment ----------
  update(dt) {
    this.t += dt; const F = this.F, w = F.w, p = w.pos; if (this.ride) this.steer(dt); else if (this.job) { if (this.job.f) this.chop(dt); } else if ((this.lT = (this.lT || 0) - dt) < 0) { this.lT = 1; this.load(); }
    // on the ice your feet go on when you want to stop
    const on = !this.ride && this.on(p); w.grip = on ? 1.15 : 0; if (on && !this.was && Math.hypot(w.vel.x, w.vel.z) > 1) { sfx('skit', .7); this.tell('slip', 'The ice carries you, but it doesn\u2019t let you stop. There are things frozen into it. You can see them if you look down.', ''); } this.was = on; if (on && Math.random() < dt * .10) sfx('creak', .5);
    this.waves(dt); if (this.CK) this.CK = this.CK.filter(C => { if (C.T.gone && F.fell.cur?.T !== C.T) { F.scene.remove(C.ck); C.ck.geometry.dispose(); return false; } return true; });
    for (const e of this.X.BE) if (e.w > .004) { e.w *= Math.exp(-dt * .9); e.g.rotation.x = Math.sin(this.t * 9 + e.i) * e.w * .8; }
    if (Math.random() < dt * 5 && Math.hypot(this.pipe.x - p.x, this.pipe.z - p.z) < 60) { const d = .25 + .75 * (1 - F.nightK); F.dust.add(this.pipe.x, this.pipe.y, this.pipe.z, .1, .7, .05, { life: 3.4, size: .10, size1: .8, c: [.44 * d, .45 * d, .47 * d], a: .20, grav: -.08, drag: .25, fadeIn: .2 }); }
    if (!this.ride) this.breath.update(dt); this.sky(dt);
    if (this.hot > 0 && Math.random() < dt * 5) { const c = F.camera; const d = V3(.30, -.18, -.7).applyMatrix4(c.matrixWorld); F.dust.add(d.x, d.y, d.z, 0, .3, 0, { life: .7, size: .02, size1: .09, c: [.7, .74, .78], a: .16, grav: -.2, drag: 1 }); }
  }
  // the northern lights: on some clear nights, and stronger every now and then
  sky(dt) { const F = this.F, n = smooth(.55, .95, F.nightK), k = n * (F.o.aurora ?? tonight(S.day) ? 1 : 0) * (1 - clamp(F.weather?.grey || 0)); this.ak = damp(this.ak ?? k, k, .4, dt); const v = this.ak * (.72 + .28 * Math.sin(this.t * .11)); this.au.visible = v > .01; if (this.au.visible) { this.au.material.uniforms.uK.value = v; this.au.position.copy(F.camera.position); if (!this.told9 && v > .5) { this.told9 = 1; F.o.onAurora?.(); } } this.glow.intensity = v * .20; F.north = v; }
  leave() { loop('wind', 0); this.F.camera.fov = 66; this.F.w.grip = 0; }
}
void snowy; void ICE;
return { site, Live };
})();
const Winter = $winter;
// ---- walks.js
const $walks = (() => {
// The High Walks: cedars so big that people built decks round their trunks, with ladders up to them and rope bridges from one to the next.
// Up there you take boughs as thick as other trees: tie the rope at the balance point, saw, and let the bough down without breaking it.
// site() is the map (see wilds.js), Live is everything that moves.











const HI = 9.6, DK = 3.45, CUT = .6, UP = 1.12, EL = .10; // how high the decks are, how far they reach from the middle of the trunk; how far from the trunk a bough is cut, how high above the deck, how much it rises
const ang = a => Math.atan2(Math.sin(a), Math.cos(a)), OLD = [.80, .72, .63], ROPE = [.74, .60, .40], BAL0 = 2.15;
const seg = (x, z, a, b) => { const dx = b.x - a.x, dz = b.z - a.z, k = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)); return Math.hypot(a.x + dx * k - x, a.z + dz * k - z); };
const side = (p, q, s) => Math.sign((q.x - p.x) * (s.z - p.z) - (q.z - p.z) * (s.x - p.x)), cross = (a, b, c, d) => side(a, b, c) !== side(a, b, d) && side(c, d, a) !== side(c, d, b);

// ---------- the map ----------
function site(reg, seed, trait) {
  const r = RNG(seed * 47 + 29), G = [], L = [], n = trait === 'old' ? 7 : 6; let miss = 0;
  // the first one stands not far from the gate, and each of the others can be reached from the last one
  for (let t = 0; t < 900 && G.length < n; t++) {
    const p = G[G.length - 1]; let x, z; if (!p) { x = (r() < .5 ? -1 : 1) * (9 + r() * 9); z = 44 + r() * 8; } else { const a = PI + (r() - .5) * (miss > 60 ? TAU : 3.4), l = 13.8 + r() * 3.6; x = p.x + Math.sin(a) * l; z = p.z + Math.cos(a) * l; }
    const q = { x, z }; miss++; if (Math.hypot(x, z) > 60 || p && z > 52 || G.some(g => Math.hypot(g.x - x, g.z - z) < 13.4) || L.some(l => seg(x, z, G[l.a], G[l.b]) < 7) || p && G.some(g => g !== p && seg(g.x, g.z, p, q) < 6) || p && L.some(l => l.b !== p.i && cross(G[l.a], G[l.b], p, q))) continue;
    miss = 0; q.i = G.length; q.use = []; q.t0 = r() * TAU; if (p) L.push({ a: p.i, b: q.i }); G.push(q);
  }
  { let b = null; for (const p of G) for (const q of G) if (q.i > p.i + 1) { const l = Math.hypot(p.x - q.x, p.z - q.z); if (l < 21 && (!b || l < b.l) && !G.some(g => g !== p && g !== q && seg(g.x, g.z, p, q) < 6) && !L.some(k => k.a !== p.i && k.b !== p.i && k.a !== q.i && k.b !== q.i && cross(G[k.a], G[k.b], p, q))) b = { l, p, q }; } if (b) L.push({ a: b.p.i, b: b.q.i }); } // a way round
  for (const l of L) { const A = G[l.a], B = G[l.b]; l.an = Math.atan2(B.x - A.x, B.z - A.z); l.len = Math.hypot(B.x - A.x, B.z - A.z) - 2 * (DK - .1); A.use.push({ a: l.an, w: .19 }); B.use.push({ a: l.an + PI, w: .19 }); }
  // the best free side of a trunk for something that is w wide (to each side)
  const free = (g, w) => { let b = 0, bd = -9; for (let i = 0; i < 48; i++) { const a = g.t0 + i / 48 * TAU, d = Math.min(9, ...g.use.map(u => Math.abs(ang(u.a - a)) - u.w - w)); if (d > bd + 1e-6) { bd = d; b = a; } } return [b, bd]; };
  const last = G[G.length - 1], mid = G[Math.floor(G.length / 2)], B = [];
  { const [a] = free(last, .5); last.lo = a; last.use.push({ a, w: .52, open: 1 }); }
  for (const g of G) { const ladder = g === G[0] || g === mid || g === last, [a] = free(g, .16); if (ladder) g.la = a; else g.ra = a; g.use.push({ a, w: .15, open: 1 }); }
  const add = (g, a) => { B.push({ g, a: ang(a), i: B.length, id: 9200 + g.i * 2 + (B.some(b => b.g === g) ? 1 : 0), bal: BAL0 + r() * .7, v: r() < .5 ? 0 : 1 }); g.use.push({ a, w: .24, bough: 1 }); };
  for (const g of G) { const [a, d] = free(g, .24); if (d > .02) add(g, a); }
  { const g = G[Math.floor(r() * G.length)], b = B.find(q => q.g === g); if (b) for (const s of [1, -1]) { const a = b.a + s * .78, d = Math.min(...g.use.filter(u => !u.bough).map(u => Math.abs(ang(u.a - a)) - u.w - .24)); if (d > .02) { add(g, a); break; } } } // a second one next to the first
  const nearG = (x, z) => Math.min(...G.map(g => Math.hypot(g.x - x, g.z - z))), nearL = (x, z) => Math.min(...L.map(l => seg(x, z, G[l.a], G[l.b])));
  const X = {
    G, L, B, seed, raw: null, H: 30, R0: 1.75,
    // how thick a trunk is at the height y
    RT: (g, y) => X.R0 * (1 - .84 * Math.pow(clamp((y - g.gy) / X.H), .85)),
    // The decks lie nearly level, and never less than nine metres above the ground
    decks() { if (X.done) return; X.done = 1; for (const g of G) { g.gy = X.raw(g.x, g.z); g.y = g.gy + HI; } for (let k = 0; k < 30; k++) for (const l of L) { const a = G[l.a], b = G[l.b], d = a.y - b.y; if (Math.abs(d) > 1.0) { const m = (Math.abs(d) - 1.0) / 2 * Math.sign(d); a.y -= m; b.y += m; } } const up = Math.max(0, ...G.map(g => { let t = -99; for (let i = 0; i < 12; i++) t = Math.max(t, X.raw(g.x + Math.sin(i / 12 * TAU) * 4.6, g.z + Math.cos(i / 12 * TAU) * 4.6)); return t + 8.8 - g.y; })); for (const g of G) g.y += up; },
    nodes(N) { for (const g of G) if (g.la !== undefined) N.push({ x: g.x + Math.sin(g.la) * 6.6, z: g.z + Math.cos(g.la) * 6.6, r: 3.6, own: 1, g }); },
    ok: (x, z) => nearG(x, z) > 10.5,
    path(x, z) { for (let k = 0; k < 3; k++) for (const g of G) { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz) || 1; if (d < 3.4) { x = g.x + dx / d * 3.4; z = g.z + dz / d * 3.4; } } return [x, z]; },
    clear: (x, z) => nearG(x, z) > 7.2 && nearL(x, z) > 3.7, roomy: t => nearG(t.x, t.z) > 11 && nearL(t.x, t.z) > 8, wish: t => nearL(t.x, t.z) < 6 ? 1.8 : 1,
    trees() { return G.map(g => ({ id: 9300 + g.i, k: 'hicedar', x: g.x, z: g.z, s: 1, a: 0, no: 1 })); },
    // a tree that falls through a bridge or a deck: there is no room for it
    over(T, dx, dz, Q) { const q = { x: T.x + dx * Math.min(Q, 11), z: T.z + dz * Math.min(Q, 11) }, p = { x: T.x, z: T.z }; for (const l of L) if (cross(G[l.a], G[l.b], p, q)) return { k: 'wall', s: 3 }; for (const g of G) if (seg(g.x, g.z, p, { x: T.x + dx * Q, z: T.z + dz * Q }) < DK * .72) return { k: 'wall', s: 3 }; return null; },
    out(T) { let b = 0, bd = -1; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU; if (X.over(T, Math.sin(a), Math.cos(a), T.h * .92)) continue; const d = nearG(T.x + Math.sin(a) * 9, T.z + Math.cos(a) * 9); if (d > bd) { bd = d; b = a; } } return b; },
    // how high a bridge hangs at t (0 to 1)
    sag: (l, t) => lerp(G[l.a].y, G[l.b].y, t) - l.len * .042 * 4 * t * (1 - t),
    lamps() { X.decks(); return X.lps = [last, G[0], mid].map((g, i) => { if (!i) return [g.x + Math.sin(g.lo) * 5.2, g.y + 1.95, g.z + Math.cos(g.lo) * 5.2, 15]; const a = g.use[0].a + .24; return [g.x + Math.sin(a) * 3.3, g.y + 1.32, g.z + Math.cos(a) * 3.3, 11]; }); },
    build(b, me) { build(b, me, X); },
  };
  return X;
}

// ---------- what stands there ----------
function build(b, me, X) {
  X.decks(); const { G, L, B } = X, lo = light(), r = RNG(X.seed * 3 + 5), V = (g, a, q, y) => [g.x + Math.sin(a) * q, y, g.z + Math.cos(a) * q], tone = (k = 1) => { const q = k * (.80 + r() * .36); return OLD.map((c, i) => c * q * (i === 2 ? .94 + r() * .1 : 1)); }, H = (x, z) => me.def.H(x, z);
  const cord = (pts, R = .016) => rod(b, 'soft', pts, R, { c: ROPE, k: lo ? 4 : 5, n: Math.max(4, pts.length * 2) }), dip = (p, q, d, n = 3) => { const out = []; for (let i = 0; i <= n; i++) { const t = i / n; out.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t) - d * 4 * t * (1 - t), lerp(p[2], q[2], t)]); } return out; };
  const knob = (p, R, c) => b.geo('oak', new THREE.SphereGeometry(R * 1.02, lo ? 6 : 9, 4, 0, TAU, 0, PI / 2), p[0], p[1] - .003, p[2], { s: [1, .5, 1], c }); // the end of a pole isn't hollow
  for (const g of G) {
    const y = g.y, R = X.RT(g, y) - .05, w = (DK - R) / 5;
    // eight sides, five boards deep, on beams that are braced against the trunk
    for (let k = 0; k < 8; k++) {
      const A = g.t0 + k * PI / 4, C = A + PI / 8; for (let j = 0; j < 5; j++) { const q = R + (j + .5) * w; W2(b, 'oak', 2 * (q + w * .2) * Math.tan(PI / 8) + .03, .05, w - .012, ...V(g, A, q, y - .025 - (k % 2) * .005), { ry: A, c: tone(), r: .008 }); }
      W2(b, 'oak', .15, .20, DK - R + .42, ...V(g, C, (DK + R) / 2 + .02, y - .155), { ry: C, c: tone(.8) }); rod(b, 'oak', [V(g, C, X.RT(g, y - 2.5) - .04, y - 2.5), V(g, C, DK - .35, y - .24)], .072, { c: tone(.78), k: lo ? 6 : 8, n: 1 });
    }
    for (const d of [.42, 2.45]) for (let i = 0; i < 3; i++) b.geo('soft', new THREE.TorusGeometry(X.RT(g, y - d) + .02, .032, lo ? 4 : 6, lo ? 18 : 30), g.x, y - d - .06 * i, g.z, { rx: PI / 2, c: ROPE.map(c => c * .8) });
    // the rail: posts and two ropes, with a gap wherever something leads off
    const U = g.use.filter(u => !u.bough).map(u => ({ a: ((u.a % TAU) + TAU) % TAU, w: u.w })).sort((p, q) => p.a - q.a), post = a => { const c = tone(.9); rod(b, 'oak', [V(g, a, DK - .07, y - .26), V(g, a, DK - .07, y + 1.06)], .036, { c, k: 6, n: 1 }); knob(V(g, a, DK - .07, y + 1.06), .036, c); };
    U.forEach((u, i) => { const v = U[(i + 1) % U.length], a0 = u.a + u.w; let a1 = v.a - v.w; while (a1 < a0 - .001) a1 += TAU; if (a1 - a0 > TAU - .02) a1 -= TAU; const m = Math.max(1, Math.round((a1 - a0) / .34)); if (a1 - a0 < .05) { post((a0 + a1) / 2); return; } for (let j = 0; j <= m; j++) { const a = lerp(a0, a1, j / m); post(a); if (j < m) for (const h of [.52, .98]) cord(dip(V(g, a, DK - .07, y + h), V(g, lerp(a0, a1, (j + 1) / m), DK - .07, y + h), .035)); } });
    if (g.la !== undefined) ladder(g, g.la); else line(g, g.ra);
  }
  // ---- ladders, and the ropes to slide down on
  function ladder(g, a) { const f = V(g, a, 4.55, 0), y0 = H(f[0], f[2]), t = V(g, a, DK - .02, g.y + 1.05), c = Math.cos(a), s = Math.sin(a), n = Math.floor((g.y - y0) / .32); for (const k of [-.25, .25]) { const q = tone(.95); rod(b, 'oak', [[f[0] + c * k, y0 - .1, f[2] - s * k], [t[0] + c * k, t[1], t[2] - s * k]], .042, { c: q, k: lo ? 6 : 8, n: 2 }); knob([t[0] + c * k, t[1], t[2] - s * k], .042, q); } for (let i = 1; i <= n; i++) { const q = i * .32 / (g.y + 1.05 - y0), x = lerp(f[0], t[0], q), z = lerp(f[2], t[2], q); rod(b, 'oak', [[x + c * .25, y0 + i * .32, z - s * .25], [x - c * .25, y0 + i * .32, z + s * .25]], .021, { c: tone(1.1), k: 5, n: 1 }); } b.solid(f[0], f[2], .62, .2, { ry: a, y0: y0 - 1, y1: y0 + 2.4 }); g.foot = V3(...V(g, a, 5.3, 0)); g.foot.y = H(g.foot.x, g.foot.z); g.top = V3(...V(g, a, 2.55, g.y)); g.rung = [V3(f[0], y0, f[2]), V3(...V(g, a, DK + .1, g.y))]; }
  function line(g, a) { const y = g.y, p = V(g, a + .15, DK - .1, y); { const q = tone(.9); rod(b, 'oak', [[p[0], y - .3, p[2]], [p[0], y + 2.6, p[2]]], .062, { c: q, k: 8, n: 1 }); knob([p[0], y + 2.6, p[2]], .062, q); } const e = V(g, a, 4.15, y + 2.5); rod(b, 'oak', [[p[0], y + 2.5, p[2]], e], .052, { c: tone(.9), k: 7, n: 1 }); rod(b, 'oak', [[p[0], y + 1.8, p[2]], [lerp(p[0], e[0], .55), y + 2.47, lerp(p[2], e[2], .55)]], .034, { c: tone(.8), k: 6, n: 1 }); const gy = H(e[0], e[2]); cord([[e[0], y + 2.55, e[2]], [e[0] + .03, y - 2, e[2]], [e[0] - .03, lerp(gy, y, .4), e[2] + .03], [e[0], gy + .1, e[2]]], .021); b.geo('soft', new THREE.TorusGeometry(.066, .02, 6, 14), e[0], y + 2.5, e[2], { ry: a, c: ROPE }); rope(b, e[0] + .1, gy, e[2] + .1, .22, 4); g.hang = V3(e[0], y, e[2]); g.low = V3(...V(g, a, 4.9, 0)); g.low.y = H(g.low.x, g.low.z); }
  // ---- the bridges
  for (const l of L) {
    const A = G[l.a], C = l.an, c = Math.cos(C), s = Math.sin(C), Q = (t, v, h) => { const q = DK - .1 + l.len * t; return [A.x + s * q + c * v, X.sag(l, t) + h, A.z + c * q - s * v]; }, n = Math.round(l.len / .27), hand = t => 1.0 - .30 * 4 * t * (1 - t) * .5;
    for (let i = 0; i < n; i++) { const t = (i + .5) / n; if (i > 1 && i < n - 2 && r() < .035) continue; const sl = (X.sag(l, t + .02) - X.sag(l, t - .02)) / (.04 * l.len); inside(b, ...Q(t, (r() - .5) * .05, -.022), C + (r() - .5) * .07, () => W2(b, 'oak', 1.12 + r() * .12, .036, .215, 0, 0, 0, { rx: -Math.atan(sl), c: tone(1.02), r: .006 })); }
    const pts = (v, h, m = lo ? 8 : 12) => Array.from({ length: m + 1 }, (_, i) => Q(i / m, v, typeof h === 'function' ? h(i / m) : h)); for (const v of [-.47, .47]) cord(pts(v, -.062), .021); for (const v of [-.60, .60]) { cord(pts(v, hand), .019); const m = Math.round(l.len / (lo ? 1.5 : .85)); for (let i = 1; i < m; i++) { const t = i / m, p = Q(t, v, hand(t)), q = Q(t + (i % 2 ? .4 : -.4) / m * .5, v * .80, -.05); rod(b, 'soft', [p, q], .009, { c: ROPE, k: 4, n: 1 }); } }
  }
  // ---- where the boughs are: a beam above, with a wheel for the rope at its end
  for (const q of B) { const g = q.g, y = g.y + 4.3, a = q.a, R = X.RT(g, y) - .06; q.pr = X.RT(g, g.y + UP) + CUT + q.bal; const e = q.pr + .28; W2(b, 'oak', .17, .19, e - R, ...V(g, a, (e + R) / 2, y), { ry: a, c: tone(.85) }); rod(b, 'oak', [V(g, a, X.RT(g, y - 1.5) - .05, y - 1.5), V(g, a, lerp(R, e, .56), y - .08)], .06, { c: tone(.8), k: 7, n: 1 }); q.pul = V3(...V(g, a, q.pr, y - .22)); b.geo('oak', new THREE.CylinderGeometry(.13, .13, .055, lo ? 12 : 20), q.pul.x, q.pul.y, q.pul.z, { rz: PI / 2, ry: a, c: tone(.7) }); b.geo('iron', new THREE.TorusGeometry(.15, .013, 6, 20), q.pul.x, q.pul.y + .02, q.pul.z, { ry: a + PI / 2 }); const k = a + .30, z = X.RT(g, g.y + 1.2); q.cleat = V3(...V(g, k, z + .06, g.y + 1.2)); cord([[q.pul.x, q.pul.y + .13, q.pul.z], V(g, a + .06, X.RT(g, y - .1) + .1, y - .12), V(g, k, X.RT(g, y - 1) + .07, y - 1.0), [q.cleat.x, q.cleat.y, q.cleat.z]], .017); rod(b, 'iron', [V(g, k - .06, z + .05, g.y + 1.2), V(g, k + .06, z + .05, g.y + 1.2)], .018, { k: 6, n: 1 }); inside(b, ...V(g, k, z + .10, g.y + 1.02), k, () => { for (let i = 0; i < 3; i++) b.geo('soft', new THREE.TorusGeometry(.15 - i * .008, .016, 6, 20), 0, -.05, .02 * i, { s: [.75, 1.3, 1], c: ROPE }); }); }
  // ---- the lanterns on the decks
  X.lps.forEach(([x, y, z], i) => { if (i) lantern(b, x, y, z, y + .16); }); for (const i of [1, 2]) { const [x, y, z] = X.lps[i], g = i === 1 ? G[0] : G[Math.floor(G.length / 2)]; rod(b, 'oak', [[x, g.y - .2, z], [x, y + .44, z]], .034, { c: tone(.8), k: 6, n: 1 }); }
  loft(b, X, G[G.length - 1], tone, r, lo);
}
// The loft of the cone pickers: a floor of its own at the side of the last deck, with a roof over it
function loft(b, X, g, tone, r, lo) {
  inside(b, g.x, g.y, g.z, g.lo, () => {
    const y = 0; for (let i = 0; i < 9; i++) W2(b, 'oak', 3.72, .05, .408, 0, y - .032, 3.52 + i * .42, { c: tone(), r: .008 }); for (const s of [-1, 1]) { W2(b, 'oak', .17, .22, 6.0, s * 1.5, y - .17, 4.1, { c: tone(.8) }); rod(b, 'oak', [[s * .75, y - 3.3, .92], [s * 1.5, y - .28, 5.5]], .085, { c: tone(.78), k: 8, n: 1 }); for (const [z, h] of [[3.95, 2.3], [6.95, 2.3]]) W2(b, 'oak', .13, h, .13, s * 1.72, y + h / 2, z, { c: tone(.85) }); }
    // the roof, with shingles in rows
    const sl = .44, rows = 6, hw = 2.32, top = 3.28; for (const s of [-1, 1]) for (let i = 0; i < rows; i++) { const t = (i + .5) / rows, x = s * hw * (1 - t), n = lo ? 6 : 11; for (let j = 0; j < n; j++) W2(b, 'oak', hw / rows / Math.cos(sl) + .10, .026, 3.7 / n - .012, x, top - hw * Math.tan(sl) * (1 - t) + .012 * i + (j % 2) * .006, 5.42 + (j - (n - 1) / 2) * 3.7 / n, { rz: -s * sl, c: tone(.72), r: .004 }); } W2(b, 'oak', .20, .09, 3.8, 0, top + .06, 5.42, { c: tone(.7) }); for (const z of [3.95, 6.95]) { W2(b, 'oak', 3.6, .13, .12, 0, y + 2.28, z, { c: tone(.8) }); W2(b, 'oak', .10, .92, .10, 0, y + 2.76, z, { c: tone(.8) }); }
    // the back wall with a window that looks out over the forest, and low walls at the sides
    const plank = (x, y0, y1) => W2(b, 'oak', .268, y1 - y0, .04, x, (y0 + y1) / 2, 6.97, { c: tone(.95), r: .006 }); for (let i = 0; i < 13; i++) { const x = -1.68 + i * .28; if (Math.abs(x) < .72) { plank(x, 0, .98); plank(x, 1.94, 2.24); } else plank(x, 0, 2.24); } W2(b, 'oak', 1.66, .05, .20, 0, y + .99, 6.93, { c: tone(1.05) }); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) W2(b, 'oak', .035, .245, 3.0, s * 1.73, y + .13 + i * .26, 5.45, { c: tone(.95), r: .006 });
    // shelves with baskets full of cones
    const basket = (x, h, z, q = .17) => { b.geo('soft', new THREE.CylinderGeometry(q, q * .78, .17, lo ? 10 : 16, 1, true), x, h + .085, z, { c: [.30, .19, .085], ds: 1, uvs: [3, 1] }); b.geo('soft', new THREE.TorusGeometry(q, .013, 5, lo ? 12 : 20), x, h + .17, z, { rx: PI / 2, c: [.38, .25, .12] }); b.geo('soft', new THREE.CylinderGeometry(q * .78, q * .78, .01, 12), x, h + .008, z, { c: [.40, .28, .15] }); const c = r() < .5 ? [.40, .24, .12] : [.52, .33, .17]; for (let i = 0; i < (lo ? 6 : 13); i++) { const a = r() * TAU, d = Math.sqrt(r()) * q * .72; b.geo('soft', new THREE.SphereGeometry(.036, 7, 5), x + Math.sin(a) * d, h + .11 + r() * .07, z + Math.cos(a) * d, { s: [.8, 1.5, .8], rx: r() * 3, rz: r() * 3, c: c.map(k => k * (.7 + r() * .6)) }); } };
    for (const h of [.55, 1.05]) W2(b, 'oak', .42, .035, 2.1, -1.48, y + h, 5.55, { c: tone(1.05) }); for (const z of [4.56, 6.5]) W2(b, 'oak', .40, 1.1, .045, -1.48, y + .55, z, { c: tone(.95) }); [[.57, 4.86], [.57, 5.35], [.57, 5.86], [1.07, 5.0], [1.07, 5.95]].forEach(([h, z]) => basket(-1.48, y + h, z)); basket(-1.42, 0, 5.1, .22); basket(-1.42, 0, 5.75, .22); b.solid(-1.48, 5.55, .46, 2.1, { y0: 0, y1: 1.2 });
    // a table with the book, and a stool
    W2(b, 'oak', .62, .04, 1.05, 1.32, y + .76, 5.9, { c: tone(1.1), r: .012 }); for (const x of [1.08, 1.56]) for (const z of [5.46, 6.34]) W2(b, 'oak', .05, .74, .05, x, y + .37, z, { c: tone(.9) }); b.solid(1.32, 5.9, .66, 1.1, { y0: 0, y1: 1 }); W2(b, 'oak', .24, .018, .34, 1.28, y + .79, 5.86, { ry: .3, c: [.36, .16, .10], r: .004 }); for (const s of [-1, 1]) W2(b, 'soft', .108, .022, .31, 1.28 + s * .056 * Math.cos(.3), y + .81, 5.86 - s * .056 * Math.sin(.3), { ry: .3, rz: -s * .10, c: [.93, .88, .74], r: .003 }); basket(1.40, y + .78, 6.24, .10); b.geo('oak', new THREE.CylinderGeometry(.17, .15, .045, 16), .78, y + .46, 5.95, { c: tone(1) }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .4; rod(b, 'oak', [[.78 + Math.sin(a) * .09, y + .45, 5.95 + Math.cos(a) * .09], [.78 + Math.sin(a) * .16, y, 5.95 + Math.cos(a) * .16]], .018, { c: tone(.9), k: 6, n: 1 }); }
    // the spyglass in the window, on a fork
    rod(b, 'iron', [[0, y + 1.0, 6.9], [0, y + 1.24, 6.9]], .014, { k: 6, n: 1 }); for (const [z0, z1, q] of [[6.42, 6.80, .026], [6.78, 7.08, .032], [7.05, 7.30, .038]]) rod(b, 'copper', [[0, y + 1.29 - (z0 - 6.42) * .06, z0], [0, y + 1.29 - (z1 - 6.42) * .06, z1]], q, { k: lo ? 8 : 14, n: 1, c: [1.1, .86, .46] });
    // bunches of twigs under the roof
    for (let i = 0; i < 5; i++) { const x = -1.2 + i * .52; if (Math.abs(x) < .2) continue; rod(b, 'soft', [[x, y + 2.24, 3.98], [x, y + 2.02, 3.98]], .006, { c: ROPE, k: 4, n: 1 }); for (let j = 0; j < 6; j++) rod(b, 'soft', [[x, y + 2.05, 3.98], [x + (r() - .5) * .14, y + 1.72 - r() * .08, 3.98 + (r() - .5) * .14]], .008, { c: [.30, .36, .16].map(k => k * (.7 + r() * .6)), k: 4, n: 1 }); }
    lantern(b, 0, y + 1.95, 5.2, top - .12);
  });
}

// ---------- everything that moves ----------
const span = (m, A, B) => { const d = V3().subVectors(B, A), l = d.length() || .001; m.position.copy(A).addScaledVector(d, .5); m.scale.set(1, l, 1); m.quaternion.setFromUnitVectors(V3(0, 1, 0), d.multiplyScalar(1 / l)); };
const ringGeo = (R, y0, y1, c, sd) => { const n = 26, P = [], C = [], I = [], U = []; for (let j = 0; j < 2; j++) for (let i = 0; i <= n; i++) { const a = i / n * TAU, y = (j ? y1 : y0) + (j ? 1 : -1) * .012 * noise3(Math.sin(a) * 3, sd + j * 5, Math.cos(a) * 3), k = .82 + .25 * noise3(a * 4, sd, j); P.push(Math.sin(a) * R, y, Math.cos(a) * R); C.push(c[0] * k, c[1] * k, c[2] * k); U.push(i / n, j); if (!j && i < n) I.push(i, i + 1, i + n + 1, i + 1, i + n + 2, i + n + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals(); return g; };
const limbR = y => .29 * (1 - .84 * Math.pow(clamp(y / 6.2), .85)); // how thick a bough is, y metres from the cut
const PAGES = [
  ['\u201cThere are four of us now: Grete, old Hanno, the boy Veit and me. Veit and I climb, and the others sort.\u201d', '\u201cA good cone is closed and feels heavy in your hand. If it rattles, somebody has been there before you, usually a squirrel.\u201d'],
  ['\u201cIsolde Marrin came up the ladder herself today, in her good shoes. She wanted to see how we tell one tree from another.\u201d', '\u201cShe stayed until it was dark, and ate bread and onions with us. Hanno has decided that he would jump off the deck for her, if she asked.\u201d'],
  ['\u201cShe doesn\u2019t want as many seeds as possible. She wants some of every kind, and only from trees that were already here when our grandparents\u2019 grandparents were children.\u201d', '\u201cShe has a list, and she\u2019s very strict about it. When I ask her what the rows are for, she talks about something else.\u201d'],
  ['\u201cVeit has found a beautiful tree down in the valley. It\u2019s as straight as a candle, and there isn\u2019t one dead bough on it.\u201d', '\u201cHe went up, and he came down again much faster. He says there isn\u2019t a single nest in it. And he says that the bark was warm.\u201d'],
  ['\u201cWe brought her a sack of cones from Veit\u2019s tree. She cut one open with her knife, and there was nothing in it. She cut open another one, and another one. All of them were empty.\u201d', '\u201cShe burned the whole sack behind the lodge. She stood there until there was nothing left of it, and she didn\u2019t say a word.\u201d'],
  ['\u201cWe have a new rule. Before you climb a tree you don\u2019t know, you knock on it. If it sounds like wood, you may go up.\u201d', '\u201cIf it doesn\u2019t sound like anything at all, you go home. And you don\u2019t turn round on the way, she said. I asked her why, and she only looked at me.\u201d'],
  ['\u201cHanno has counted. We have enough for two hundred rows, and she has paid us twice what we agreed on.\u201d', '\u201cI asked her once more what it\u2019s all for. For ships, she said. She said it so quickly that I knew that it wasn\u2019t true.\u201d'],
];
class Live {
  constructor(F, X) {
    this.F = F; this.X = X; this.t = 0; this.logs = []; this.W = []; this.ride = null; this.job = null; this.up = false; const o = F.o;
    for (const g of X.G) { if (g.la !== undefined) { const p = g.rung[0], q = g.rung[1]; F.spot('x:up', p.x, p.y + 1.35, p.z, 2.7, () => this.busy || this.up ? '' : 'Climb the ladder', g.i); F.spot('x:down', q.x, q.y + .55, q.z, 2.3, () => this.busy || !this.up ? '' : 'Climb down the ladder', g.i); } else F.spot('x:slide', g.hang.x, g.y + 1.2, g.hang.z, 2.6, () => this.busy || !this.up ? '' : 'Slide down the rope', g.i); }
    { const g = X.G[X.G.length - 1], P = (x, y, z) => V3(g.x + Math.cos(g.lo) * x + Math.sin(g.lo) * z, g.y + y, g.z - Math.sin(g.lo) * x + Math.cos(g.lo) * z), a = P(1.28, .82, 5.86), b = P(-1.45, .75, 5.4), c = P(0, 1.27, 6.7); this.loft = g; F.spot('x:book', a.x, a.y, a.z, 2.1, () => this.up && !this.busy ? 'Read the cone pickers\u2019 book' : '', 0); F.spot('x:cones', b.x, b.y, b.z, 2.1, () => this.up && !this.busy && !this.picked ? 'Look through the cones' : '', 0); F.spot('x:view', c.x, c.y, c.z, 2.2, () => this.up && !this.busy && !F.viewed ? 'Look through the spyglass' : '', 0); }
    const gone = o.gone || {}; for (const q of X.B) this.bough(q, gone[q.id] && gone[q.id].s < .85);
  }
  get busy() { return !!this.ride || !!this.job; }
  get act() { return this.job?.k === 'lower' ? 'Rope' : ''; } // what the big button on a phone says
  // ---------- one bough ----------
  bough(q, old) {
    const F = this.F, X = this.X, g = q.g, R = X.RT(g, g.y + UP), s = Math.sin(q.a), c = Math.cos(q.a), dir = V3(s * Math.cos(EL), Math.sin(EL), c * Math.cos(EL)), at = V3(g.x + s * R, g.y + UP, g.z + c * R).addScaledVector(dir, CUT), Q = V3(0, 1, 0), quat = new THREE.Quaternion().setFromUnitVectors(Q, dir), bark = barkOf('hicedar'), end = woodMat('cedar', { K: 12, fin: 0 }), lo = light(), mk = (geo, mat, par) => { const e = new THREE.Mesh(geo, mat); e.castShadow = e.receiveShadow = true; par.add(e); return e; };
    const stub = new THREE.Group(); stub.position.copy(at); stub.quaternion.copy(quat); F.scene.add(stub); mk(new THREE.CylinderGeometry(.29, .34, CUT + .4, lo ? 12 : 18, 2, true).translate(0, -(CUT + .4) / 2, 0), bark, stub); mk(new THREE.CircleGeometry(.29, lo ? 14 : 22).rotateX(-PI / 2), end, stub);
    if (old) { F.solids.add({ x: g.x + s * (R + .3), z: g.z + c * (R + .3), hx: .26, hz: .32, a: q.a, y0: g.y + .5, y1: g.y + 1.7 }); return; } // somebody has already taken this one
    const paint = MATS.ringpaint ||= new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .8, side: THREE.DoubleSide }), T = treeShape('hibough', q.v), M = new THREE.Group(); mk(ringGeo(.297, -.085, -.004, [.62, .06, .04], q.i), paint, stub); M.position.copy(at); M.quaternion.copy(quat); F.scene.add(M); mk(T.wood, bark, M).geometry.userData.keep = 1; const leaf = mk(T.leaf, MATS.bough, M); leaf.geometry.userData.keep = 1; mk(new THREE.CircleGeometry(.29, lo ? 14 : 22).rotateX(PI / 2), end, M); mk(ringGeo(.297, .004, .085, [.82, .80, .74], q.i + 3), paint, M); mk(ringGeo(limbR(q.bal) + .012, q.bal - .05, q.bal + .05, [.90, .88, .82], q.i + 7), paint, M);
    const cord = MATS.liverope ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(...ROPE), roughness: .95 }), line = new THREE.Mesh(new THREE.CylinderGeometry(.017, .017, 1, 6, 1), cord), loop = new THREE.Mesh(new THREE.TorusGeometry(1, .075, 7, 22).rotateX(PI / 2), cord); line.castShadow = true; F.scene.add(line); loop.visible = false; M.add(loop); span(line, q.pul, V3(q.pul.x, q.pul.y - 2.05, q.pul.z));
    const L = { B: 1, q, g, M, stub, line, loop, dir, at, quat, T: { k: 'cedar', r: .29, s: 1, h: 6, id: q.id, x: at.x, z: at.z, c0: Math.random() < .10 * (F.o.fig ? 1 + F.o.fig * 4 : 1) }, r: .29, marks: [{ p: at.clone(), r: .29, hp: 1, rq: 1, i: 0, cut: 0, e: { visible: false } }], C: {}, st: 'up', sum: 0, k: 0, done: 0, tie: 0, off: 0, n: 3, ql: .92 };
    L.box = F.solids.add({ x: g.x + s * (R + DK) / 2, z: g.z + c * (R + DK) / 2, hx: .30, hz: (DK - R) / 2, a: q.a, y0: g.y + .5, y1: g.y + 1.8 }); const p = at.clone().addScaledVector(dir, 1.35); L.spot = F.spot('x:tie', p.x, p.y, p.z, 2.7, () => !this.busy && L.st === 'up' && !L.tie ? 'Tie the rope to the bough' : '', q.i); this.logs.push(L); this.W.push(L); return L;
  }
  // The saw or the axe goes into it (felling.js hands it over)
  hew(L, m, pw, saw) {
    const F = this.F, N = F.fell, X = N.X, W = WOOD.cedar; if (saw) { X.beat(pw); N.sw = 1; } if (!L.tie && !L.warn) { L.warn = 1; sfx('dull'); toast('Nothing is holding this bough yet. Tie the rope to it first. If you cut it like this, it crashes down and most of it breaks.', 'bad', 7000); return; }
    m.hp -= (.3 + .5 * pw) * (saw ? X.sawPow(L.r) : N.o.axe.pow) / (1 + W.hard * .35) / (.55 + L.r * 1.9); L.sum += pw; L.k++; sfx(saw ? 'saw' : pw > .55 ? 'chop' : 'chop0', saw ? 1 : .8, N.beat % 2); N.chips(m.p, L.q.a + PI / 2, W, saw ? 4 : 10, saw); F.kick = saw ? .06 : .3; this.needles(L, 2);
    const k = clamp(1 - m.hp) * (L.tie ? .03 : .07); L.M.quaternion.copy(L.quat).premultiply(new THREE.Quaternion().setFromAxisAngle(V3(Math.cos(L.q.a), 0, -Math.sin(L.q.a)), k)); if (m.hp < .3 && !L.crk) { L.crk = 1; sfx('creak'); } if (m.hp > 0) return;
    m.cut = 1; L.done = 1; this.logs = this.logs.filter(q => q !== L); sfx('timber', .7); F.shake = .22; F.fell.o.onDown?.(L.T, { a0: L.q.a }); L.ql = .70 + .26 * clamp(L.sum / Math.max(1, L.k)); const g = L.g, R = this.X.RT(g, g.y + UP), a = L.q.a; L.box.off = 1; F.solids.add({ x: g.x + Math.sin(a) * (R + .3), z: g.z + Math.cos(a) * (R + .3), hx: .26, hz: .32, a, y0: g.y + .5, y1: g.y + 1.7 });
    if (L.tie) { L.st = 'hang'; const P = this.knot(L); this.job = { k: 'lower', L, t: 0, v: 0, h: 0, p0: P, h0: L.q.pul.y - P.y, tilt: 0, tv: 0, at: F.w.pos.clone(), hot: 0 }; F.w.vel.set(0, 0, 0); if (!F.o.told.lower) { F.o.told.lower = 1; toast(input.touch ? 'It hangs on the rope. Hold Rope to let it down, and let go to brake. Set it down gently.' : 'It hangs on the rope. Hold the left button or E to let it down, and let go to brake. Set it down gently.', 'good', 8000); } } else { L.st = 'fall'; L.vy = 0; L.w = 0; }
  }
  knot(L) { return V3(0, L.ts ?? L.q.bal, 0).applyQuaternion(L.M.quaternion).add(L.M.position); }
  needles(L, n) { for (let i = 0; i < n * (light() ? 1 : 2); i++) { const p = V3((Math.random() - .5) * 1.6, 2.4 + Math.random() * 3.4, (Math.random() - .5) * 1.6).applyQuaternion(L.M.quaternion).add(L.M.position), v = .7 + Math.random() * .6; this.F.dust.add(p.x, p.y, p.z, (Math.random() - .5) * .7, -.4, (Math.random() - .5) * .7, { life: 2.6 + Math.random() * 2, size: .03 + Math.random() * .03, c: [.12 * v, .20 * v, .08 * v], a: .95, grav: .6, drag: .9 }); } }
  // ---------- what you can do ----------
  ask() {
    const J = this.job; if (!J) return null; if (J.k === 'tie') return { t: 'Tie it here', go: () => this.tied() }; if (J.st === 'down') return null; const m = Math.max(0, J.left ?? 9); return { t: J.hot > .1 ? 'Too fast! Let go!' : `${input.touch ? 'Hold Rope' : 'Hold the left button'} to let it down, ${m < 1.5 ? 'nearly there' : Math.round(m) + ' m to go'}`, go: () => { } };
  }
  tied() { const J = this.job, L = J.L; this.job = null; L.tie = 1; L.ts = J.s; L.off = J.s - L.q.bal; const d = Math.abs(L.off); sfx('rope'); sfx(d < .22 ? 'good' : 'knock'); L.loop.position.y = J.s; toast(d < .22 ? 'The rope sits exactly at the balance point. Now cut the bough at the ring of paint.' : d < .6 ? 'That isn\u2019t quite the balance point, but it\u2019ll hold. Now cut the bough at the ring of paint.' : 'That\u2019s a long way from the balance point. The bough will tip over when you cut through it.', d < .22 ? 'good' : d < .6 ? '' : 'bad', 5200); }
  use(id, i) {
    const F = this.F, X = this.X, w = F.w; if (this.busy) return; const g = X.G[i], go = (L, T, o = {}) => { this.ride = { c: new THREE.CatmullRomCurve3(L, false, 'catmullrom', .2), t: 0, T, at: w.pos.clone(), to: L[L.length - 1], s: 0, ...o }; w.vel.set(0, 0, 0); };
    if (id === 'up' || id === 'down') { const [a, b] = g.rung, out = V3(Math.sin(g.la), 0, Math.cos(g.la)).multiplyScalar(.42), P = [a.clone().add(out), b.clone().add(out), g.top.clone()]; if (id === 'down') { P.reverse(); P.push(g.foot.clone()); } go([w.pos.clone(), ...P], (g.y - a.y) / (id === 'up' ? 2.5 : 3.2) + .9, { yaw: g.la, step: 1 }); return; }
    if (id === 'slide') { const h = g.hang, y = g.low.y; go([w.pos.clone(), V3(h.x, g.y + .1, h.z), V3(h.x, lerp(y, g.y, .5), h.z), V3(h.x, y + .5, h.z), g.low.clone()], 2.7, { slide: 1 }); sfx('rope'); return; }
    if (id === 'tie') { const L = this.W.find(q => q.q.i === i); if (!L || L.tie) return; const no = F.o.can(L.T); if (no) return toast(no, 'bad', 4200); this.job = { k: 'tie', L, t: 0, s: .9, at: w.pos.clone() }; L.loop.visible = true; sfx('rope'); if (!F.o.told.tie) { F.o.told.tie = 1; toast('The loop slides along the bough. The white ring shows where the bough is as heavy on one side as on the other. Tie the rope there.', '', 7500); } return; }
    if (id === 'load') { const L = this.W.find(q => q.q.i === i); if (!L || L.st !== 'down') return; const no = F.o.can(L.T); if (no) return toast(no, 'bad', 4200); if ((F.o.room?.() ?? 9) < 1) return toast('The sledge is full. Take what you have back to the lodge first. The bough stays where it is.', 'bad', 5200); L.st = 'load'; L.lt = 0; L.bx && (L.bx.off = 1); return; }
    if (id === 'book') return F.o.onBook?.(PAGES); if (id === 'cones') { this.picked = 1; sfx('leaf'); return F.o.onCones?.(); }
    if (id === 'view') { F.viewed = 1; sfx('tick'); const n = F.marked.filter(t => !t.gone && !t.no).length, b = this.W.filter(L => L.st === 'up').length; toast(`From up here you can see every ring of paint. ${n > 1 ? `${n} trees` : n ? 'One tree' : 'No trees'}${b ? ` and ${b > 1 ? `${b} boughs` : 'one bough'}` : ''}. The compass shows you the way to them now.`, 'good', 6500); }
  }
  // ---------- where you can walk up there ----------
  // y: how high you are. Comes back undefined when there is nothing under your feet but the ground
  deck(x, z, y) { const X = this.X; let h; const on = v => { if (y > v - 1.3 && (h === undefined || v > h)) h = v; }; for (const g of X.G) { const dx = x - g.x, dz = z - g.z, d = Math.hypot(dx, dz); if (d < DK + .1) on(g.y); if (g.lo !== undefined && d < 8.4) { const s = Math.sin(g.lo), c = Math.cos(g.lo), u = dx * c - dz * s, v = dx * s + dz * c; if (Math.abs(u) < 1.9 && v > 2 && v < 7.2) on(g.y); } } for (const l of X.L) { const A = X.G[l.a], s = Math.sin(l.an), c = Math.cos(l.an), dx = x - A.x, dz = z - A.z, u = dx * c - dz * s, v = dx * s + dz * c - (DK - .1); if (Math.abs(u) < .8 && v > -.3 && v < l.len + .3) on(X.sag(l, clamp(v / l.len))); } return h; }
  // The rails hold you: whoever is up there stays on the decks and bridges
  bound(p) {
    if (!this.up || this.ride) return false; const X = this.X, m = .34; let bd = 1e9, bx = 0, bz = 0; const at = (d, x, z) => { if (d < bd) { bd = d; bx = x; bz = z; } };
    for (const g of X.G) { const dx = p.x - g.x, dz = p.z - g.z, d = Math.hypot(dx, dz) || 1, R = DK - m; if (d <= R) return true; if (d < 9) at(d - R, g.x + dx / d * R, g.z + dz / d * R); if (g.lo !== undefined && d < 10) { const s = Math.sin(g.lo), c = Math.cos(g.lo), u = dx * c - dz * s, v = dx * s + dz * c, U = clamp(u, -1.4, 1.4), W = clamp(v, 2.4, 6.6); if (u === U && v === W) return true; at(Math.hypot(u - U, v - W), g.x + c * U + s * W, g.z - s * U + c * W); } }
    for (const l of X.L) { const A = X.G[l.a], s = Math.sin(l.an), c = Math.cos(l.an), dx = p.x - A.x, dz = p.z - A.z, u = dx * c - dz * s, v = dx * s + dz * c, U = clamp(u, -.30, .30), W = clamp(v, DK - .8, DK - .2 + l.len + .7); if (u === U && v === W) { this.on = l; return true; } at(Math.hypot(u - U, v - W), A.x + c * U + s * W, A.z - s * U + c * W); }
    if (bd < 1e8) { p.x = bx; p.z = bz; } return true;
  }
  // ---------- every moment ----------
  update(dt) {
    this.t += dt; const F = this.F, X = this.X, w = F.w, p = w.pos, c = F.camera; this.up = !!this.ride || p.y > F.H(p.x, p.z) + 4 && this.deck(p.x, p.z, p.y) !== undefined; F.high = this.up;
    if ((this.lT = (this.lT || 0) - dt) < 0) { this.lT = .25; loop('wind', this.up ? .26 : .05); if (this.up && Math.random() < .03) sfx('creak'); }
    // the bridges give way a little under your feet
    { const l = this.on, v = Math.hypot(w.vel.x, w.vel.z); this.sway = damp(this.sway || 0, l && v > .5 ? 1 : 0, 3, dt); if (l && v > .5 && (this.crT = (this.crT || 0) - dt) < 0) { this.crT = .5 + Math.random() * .7; sfx(Math.random() < .6 ? 'creak' : 'knock', .35); } if (this.sway > .01) { c.rotation.z += Math.sin(this.t * 2.3) * .016 * this.sway; c.position.y += Math.sin(this.t * 4.1) * .028 * this.sway; } this.on = null; }
    const R = this.ride; if (R) {
      R.t = Math.min(1, R.t + dt / R.T); const k = R.slide ? R.t * R.t * (1.7 - .7 * R.t) : lerp(R.t, R.t < .5 ? 2 * R.t * R.t : 1 - 2 * (1 - R.t) ** 2, .35), q = R.c.getPoint(k); p.copy(R.at); w.vel.set(0, 0, 0); if (R.yaw !== undefined && R.t < .4) w.yaw += ang(R.yaw - w.yaw) * Math.min(1, dt * 3.5); const s = Math.floor(R.t * R.T * 2.6); if (R.step && s !== R.s) { R.s = s; sfx(s % 2 ? 'knock' : 'step', s % 2 ? .3 : 'wood'); } c.position.set(q.x, q.y + 1.6 - (R.slide ? .35 * Math.sin(R.t * PI) : 0) + (R.step ? .03 * Math.sin(R.t * R.T * 8) : 0), q.z); c.updateMatrixWorld(true); F.dome.position.copy(c.position);
      if (R.t >= 1) { p.copy(R.to); const h = this.deck(p.x, p.z, p.y + .3); p.y = h ?? F.H(p.x, p.z); w.ground = true; this.ride = null; if (R.slide) { sfx('dull'); F.kick = .5; } F.lod?.(true); } return;
    }
    const J = this.job; if (J) { p.copy(J.at); w.vel.set(0, 0, 0); if (J.k === 'tie') this.tying(J, dt); else this.lower(J, dt); }
    for (const L of this.W) { if (L.r0 && L.r0.t < 1) { const q = L.r0; q.t = Math.min(1, q.t + dt / .32); const e = q.t * q.t; L.M.position.lerpVectors(q.p, q.P, e); L.M.quaternion.slerpQuaternions(q.q, q.Q, e); } if (L.st === 'fall') this.crash(L, dt); else if (L.st === 'load') this.loading(L, dt); }
  }
  tying(J, dt) { const L = J.L, w = this.F.w; J.t += dt; const k = J.t * .36 % 2, u = k < 1 ? k : 2 - k; J.s = lerp(.45, 4.3, u); L.loop.position.y = J.s; const R = limbR(J.s) + .035; L.loop.scale.set(R, R * 1.0, R); span(L.line, L.q.pul, this.knot({ ...L, ts: J.s })); this.look(this.knot({ ...L, ts: L.q.bal }), dt, 5); void w; }
  // turns your head towards something, from where the camera is
  look(q, dt, k = 4) { const w = this.F.w, c = this.F.camera.position, dx = q.x - c.x, dy = q.y - c.y, dz = q.z - c.z; w.yaw += ang(Math.atan2(-dx, -dz) - w.yaw) * Math.min(1, dt * k); w.pitch = clamp(damp(w.pitch, Math.atan2(dy, Math.hypot(dx, dz)), k, dt), -1.4, 1.2); }
  lower(J, dt) {
    const F = this.F, L = J.L, q = L.q, c = F.camera, a = q.a, g = L.g, K = F.K; J.t += dt; const lean = smooth(.9, 2.0, J.t) * (J.st === 'down' ? 1 - smooth(.5, 1.3, J.dt = (J.dt || 0) + dt) : 1), sd = J.sd ||= ang(Math.atan2(J.at.x - g.x, J.at.z - g.z) - a) < 0 ? -1 : 1, e = V3(g.x + Math.sin(a + .34 * sd) * (DK + .42), g.y + 1.46, g.z + Math.cos(a + .34 * sd) * (DK + .42)); /* you lean out over the rail, on the side where you stand */ c.position.lerp(e, lean); this.look(this.knot(L), dt, J.st === 'down' ? 1 : 5); F.dome.position.copy(c.position);
    if (J.st === 'down') { if (J.dt > 1.3) this.job = null; return; }
    const on = input.k.KeyE || input.down && (input.locked || input.lockFailed || input.touch || F.fell.force); J.v = on ? Math.min(6, J.v + dt * 2.9) : Math.max(0, J.v - dt * (5.2 + 2.6 * K('brake'))); J.hot = damp(J.hot, J.v > 3.6 ? 1 : 0, 6, dt); if (J.v > .3 && (J.sT = (J.sT || 0) - dt * J.v) < 0) { J.sT = .9; sfx('rope', clamp(J.v / 4, .2, 1)); } else if (J.v < .1 && J.t > 1 && Math.random() < dt * .7) sfx('creak'); if (Math.random() < dt * 5) this.needles(L, 1);
    // it swings out under the wheel, tips as far as the knot is off the middle, and turns round slowly on the way down
    const want = clamp(L.off * -.95, -1.15, 1.15) + EL * .4; J.tv += (-(J.tilt - want) * 9 - J.tv * 1.5) * dt; J.tilt += J.tv * dt; const under = smooth(0, 1.1, J.t), sw = Math.exp(-J.t * .5) * Math.sin(J.t * 2.4) * .22, x = lerp(J.p0.x, q.pul.x, under) + Math.sin(a) * sw, z = lerp(J.p0.z, q.pul.z, under) + Math.cos(a) * sw, gy = F.H(x, z); J.h += J.v * dt; const turn = smooth(1.5, 6, J.h) * PI / 2, el = lerp(EL, 0, under) + J.tilt, y = q.pul.y - J.h0 - J.h - .10 * under, d = V3(Math.sin(a + turn) * Math.cos(el), Math.sin(el), Math.cos(a + turn) * Math.cos(el)), rs = limbR(L.ts), low = y - Math.max(0, Math.sin(-el) * (6 - L.ts), Math.sin(el) * L.ts) - .27; J.left = low - gy; L.M.quaternion.setFromUnitVectors(V3(0, 1, 0), d); L.M.position.set(x, y, z).addScaledVector(d, -L.ts); void rs; span(L.line, q.pul, this.knot(L)); if (low > gy) return;
    const v = J.v, n = V3(); void n; let t, k, s = ''; if (v < 1.15) { t = 'The bough lies down on the moss without a sound.'; k = .05; s = 'good'; } else if (v < 2.6) { t = 'It touches the ground. That was well done.'; k = 0; s = 'good'; } else if (v < 4) { t = 'It hits the ground hard, and something in it cracks.'; k = -.12; s = 'bad'; } else { t = 'The rope runs through your hands, and the bough smashes into the ground.'; k = -.28; s = 'bad'; L.n--; }
    if (Math.abs(L.off) > .6) k -= .05; L.ql = clamp(L.ql + k - Math.min(.06, Math.abs(L.off) * .06), .1, 1); toast(`${t} Climb down and load it on the sledge.`, s, 5200); sfx(v > 2.6 ? 'timber' : 'dull', v > 2.6 ? 1 : .7); F.shake = v > 2.6 ? .3 : .06; J.st = 'down'; J.dt = 0; this.rest(L, a + turn);
  }
  // It lies along the ground from now on, and can be loaded
  rest(L, a) {
    const F = this.F, M = L.M, P = this.knot(L), dx = Math.sin(a), dz = Math.cos(a), H = s => F.H(P.x + dx * s, P.z + dz * s), s0 = -L.ts, s1 = 5 - L.ts, el = Math.atan2(H(s1) + .10 - H(s0) - .29, s1 - s0), d = V3(dx * Math.cos(el), Math.sin(el), dz * Math.cos(el)), b = V3(P.x + dx * s0, H(s0) + .27, P.z + dz * s0), Q = new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), d);
    L.r0 = { p: M.position.clone(), q: M.quaternion.clone(), P: b, Q, t: 0 }; span(L.line, L.q.pul, V3(L.q.pul.x, L.q.pul.y - 2.05, L.q.pul.z)); L.loop.visible = false; const m = V3(0, 1.5, 0).applyQuaternion(Q).add(b); L.st = 'down'; L.bx = F.solids.add({ x: m.x, z: m.z, hx: .22, hz: 1.6, a, y0: m.y - 1, y1: m.y + .35 }); F.spot('x:load', m.x, m.y + .15, m.z, 2.9, () => L.st === 'down' && !this.up && !this.busy ? `Cut up the bough and load it, ${L.n} ${L.n > 1 ? 'logs' : 'log'}` : '', L.q.i);
    for (let i = 0; i < 26; i++) { const s = Math.random() * 5; F.dust.add(b.x + dx * s + (Math.random() - .5), b.y - .1, b.z + dz * s + (Math.random() - .5), (Math.random() - .5) * 1.2, .5 + Math.random(), (Math.random() - .5) * 1.2, { life: 1.1 + Math.random(), size: .12, size1: .5, c: [.42, .38, .30], a: .28, grav: .6, drag: 2 }); }
  }
  // Nobody has tied it: it goes down by itself, tip first
  crash(L, dt) { const F = this.F, M = L.M; L.vy += 9.8 * dt; L.w = Math.min(1.5, L.w + dt * 1.1); M.position.y -= L.vy * dt; M.position.addScaledVector(V3(Math.sin(L.q.a), 0, Math.cos(L.q.a)), dt * 1.3); M.quaternion.premultiply(new THREE.Quaternion().setFromAxisAngle(V3(Math.cos(L.q.a), 0, -Math.sin(L.q.a)), L.w * dt)); this.needles(L, 2); const t = V3(0, 5, 0).applyQuaternion(M.quaternion).add(M.position); if (Math.min(t.y - F.H(t.x, t.z), M.position.y - F.H(M.position.x, M.position.z)) > .2) return; L.ts = 2; L.ql = clamp(L.ql - .34, .1, 1); L.n = 1; sfx('timber', 1.2); sfx('crack'); F.shake = .5; this.rest(L, L.q.a); toast('The bough has smashed on the ground. There is one good log left in it.', 'bad', 5200); }
  loading(L, dt) { const F = this.F, k0 = L.lt; L.lt += dt; if (Math.floor(L.lt * 3) !== Math.floor(k0 * 3)) { sfx(this.F.fell.X.has('longsaw') ? 'saw' : 'chop', .8); this.needles(L, 4); } const k = smooth(.7, 1.5, L.lt); L.M.scale.setScalar(Math.max(.001, 1 - k)); if (L.lt < 1.5) return; L.st = 'gone'; F.scene.remove(L.M); F.o.onLogs(L.T, L.n + (F.o.boughs || 0), L.ql, L.T.c0 && L.ql > .7 ? 'clawcedar' : undefined); }
  leave() { loop('wind', 0); }
}
return { CUT, DK, EL, HI, UP, site, PAGES, Live };
})();
const Walks = $walks;
// ---- cliffs.js
const $cliffs = (() => {
// The Cliff Pines: the part of the forest that ends at the sea. The land drops 20 metres, the wind comes in gusts and turns, and a trunk that goes over the edge is fished out by a boat.
// site() is the map (see wilds.js), Live is everything that moves.











const SEA = -20, DEEP = 28, LW = 5.6, LH = 4.8; // the height of the water, how far down the rock goes, how far a ledge sticks out and half of how long it is
const ang = a => Math.atan2(Math.sin(a), Math.cos(a));
// The shape of the cliff seen from the side: [how far out, how far down]
const PROF = [[0, 0], [.10, .10], [.24, .5], [.42, 1.6], [.64, 3.4], [.88, 6], [1.15, 9], [1.6, 13], [2.2, 17], [3.0, 20.5], [4.4, 24], [6.5, DEEP]];
const table = (a, b) => v => { for (let i = 1; i < PROF.length; i++) if (v < PROF[i][a]) { const p = PROF[i - 1], q = PROF[i]; return lerp(p[b], q[b], clamp((v - p[a]) / (q[a] - p[a]))); } return PROF[PROF.length - 1][b]; };
const downAt = table(0, 1), outAt = table(1, 0);

// ---------- the map ----------
function site(reg, seed, trait) {
  const r = RNG(seed * 61 + 23), side = r() < .5 ? -1 : 1, sd = r() * 90, turn = r() < .5 ? -1 : 1;
  // where the edge is, for every z. Beyond the forest the coast comes forward on one side and goes back on the other
  const cx = z => side * (38 + 7 * noise3(z * .021 + sd, 1.3, 4) + 2.6 * noise3(z * .075 + sd, 7, 2) + 36 * smooth(100, 260, z * turn) - 24 * smooth(100, 240, -z * turn)), d = (x, z) => side * (cx(z) - x); // d: how far inland
  const led = []; { let z = 42 - r() * 8; const n = trait === 'glade' ? 3 : r() < .55 ? 3 : 2; for (let i = 0; i < n; i++) { led.push({ i, z, dep: 6 + r() * 1.7 }); z -= 28 + r() * 7; } }
  const mark = { z: clamp(led[led.length - 1].z - 24 - r() * 6, -62, 20) }; // the fire basket
  const Q = [0, 0], at = z => { let k = 0, w = 0, y = 0; for (const l of led) { const e = Math.abs(z - l.z), g = 1 / (1 + e * e); k = Math.max(k, smooth(LH + 1.8, LH - .4, e)); w += g; y += g * l.dep; } Q[0] = k; Q[1] = y / w; return Q; };
  const drop = (o, z) => { const [k, dep] = at(z), o0 = outAt(dep), W = LW * k; return o <= o0 ? downAt(o) : o <= o0 + W ? dep : downAt(o - W); };
  const X = {
    side, cx, d, led, mark, at, raw: null,
    nodes(N) { for (const l of led) N.push(l.n = { x: cx(l.z) - side * 7, z: l.z, r: 4.6, own: 1, led: l }); N.push(mark.n = { x: cx(mark.z) - side * 7.5, z: mark.z, r: 4.6, own: 1, mark: 1 }); },
    ok: (x, z, m = 11) => d(x, z) > m, path(x, z) { const e = d(x, z); return e < 4.8 ? [cx(z) - side * 4.8, z] : [x, z]; }, bank: (x, z) => smooth(5, 30, d(x, z)),
    ground(x, z, raw) { X.raw = raw; const o = -d(x, z); return o <= 0 ? raw(x, z) : raw(cx(z), z) - drop(o, z); }, rim: z => X.raw(cx(z), z), mesh: (x, z) => d(x, z) < 3.2 ? SEA - 26 : X.raw(x, z),
    look(A, x, z, y) { const e = d(x, z); if (e < 1.1) { const o = -e, [k, dep] = at(z), o0 = outAt(dep), shelf = o > o0 + .3 && o < o0 + LW * k - .3 && k > .5; if (shelf) { A[1] = .3 * (.5 + .5 * noise3(x * .5, 3, z * .5)); A[2] = smooth(.25, .7, noise3(x * .4, 8, z * .4)) * .8; A[0] = 0; } else if (e < .5) A[2] = Math.max(A[2], smooth(.55, .05, e)); A[3] = Math.max(A[3], smooth(SEA + 3.2, SEA + .4, y)); } return A; },
    clear: (x, z) => { const e = d(x, z); return e > 6.8 || e > 1.9 && !led.some(l => Math.abs(z - l.z) < 9); }, wish: t => d(t.x, t.z) < 6 ? .15 : 1, blocked: (x, z) => d(x, z) < 1.4,
    // the crown points inland, and so does the trunk
    stand(t) { if (t.k === 'seapine' || t.k === 'heathpine') t.a = (side > 0 ? PI : 0) + (r() - .5) * 1.1 + (t.led ? PI : 0); return t; },
    lean(T, h) { if (T.led || T.rim) return { a: side * PI / 2 + (h(42) - .5) * .7, k: .42 + .3 * h(41) }; const e = d(T.x, T.z); return e < 34 ? { a: -side * PI / 2 + (h(42) - .5) * 1.3, k: lerp(.55, .2, clamp(e / 34)) * (.6 + .8 * h(41)) } : null; },
    // one or two on every ledge, and nobody else can get at them
    trees(o) { const out = [], q = RNG(seed * 17 + 3); for (const l of led) { const n = q() < .5 ? 2 : 1, o0 = outAt(l.dep); for (let j = 0; j < n; j++) { const z = l.z + (n > 1 ? (j ? 2.5 : -2.3) : (q() - .5) * 2.4) + (q() - .5) * .5, x = cx(z) + side * (o0 + 2.5 + (q() - .5) * .5), id = 9000 + l.i * 4 + j, t = { id, k: 'seapine', x, z, s: .74 + q() * .2, a: 0, led: l }, g = o.gone?.[id]; if (g) { if (g.s <= .5) continue; t.s *= g.s; t.young = g.s; } out.push(t); } }
      for (let i = 0, n = 0; i < 60 && n < 5; i++) { const z = -64 + q() * 118, e = 2.3 + q() * 1.5, x = cx(z) - side * e, id = 9100 + n, s = .80 + q() * .28; if (led.some(l => Math.abs(z - l.z) < 10) || Math.abs(z - mark.z) < 6 || Math.hypot(x, z) > 76 || out.some(t => Math.hypot(t.x - x, t.z - z) < 7)) continue; n++; const t = { id, k: 'seapine', x, z, s, a: 0, rim: 1 }, g = o.gone?.[id]; if (g) { if (g.s <= .5) continue; t.s *= g.s; t.young = g.s; } out.push(t); }
      return out; },
    dens(x, z) { const o = -d(x, z); if (o < -.25) return 1; const [k, dep] = at(z), o0 = outAt(dep); return k > .96 && o > o0 + .5 && o < o0 + LW - .5 ? .7 : 0; },
    fine: (x, z) => d(x, z) < 6.4, out: () => side * PI / 2, // fine: the ground is drawn exactly as high as H says
    // Is there an edge on the way down? The heavy half of the trunk has to be over it. wall: a tree on a ledge falls against the rock
    over(T, dx, dz, L) { const y0 = T.y; for (let s = .5; s < L * .68; s += .4) { const x = T.x + dx * s, z = T.z + dz * s; if (d(x, z) > .3) { if (T.led && s < L * .6) return { k: 'wall', s }; continue; } const y = X.ground(x, z, X.raw); if (T.led && y > y0 + 2.5 || !T.led && at(z)[0] > .1) return { k: 'wall', s }; if (y < y0 - 4.5) return { k: 'sea', s }; } return T.led ? { k: 'wall', s: 2 } : null; },
    build(b, me) { build(b, me, X); },
  };
  return X;
}

// ---------- what stands there ----------
const OLD = [.62, .56, .50];
function build(b, me, X) {
  const { side, cx, led, mark } = X, H = (x, z) => me.def.H(x, z);
  // a post with an iron ring for every ledge, and the rope that goes over the edge
  for (const l of led) {
    const z = l.z + 2.9 * (l.i % 2 ? 1 : -1), P = (o, y) => [cx(z) + side * o, y, z], x = cx(z) - side * 1.5, y = H(x, z), Y = X.rim(z), fl = Y - l.dep; l.post = V3(x, y, z); l.foot = V3(cx(z) + side * (outAt(l.dep) + 1.25), 0, z); l.foot.y = H(l.foot.x, z);
    W2(b, 'oak', .20, 1.15, .20, x, y + .40, z, { c: OLD, r: .03, rz: side * .10 }); for (const q of [-1, 1]) boulder(b, x + q * .16, y + .04, z + q * .22, .26, { s: [1, .7, 1], moss: .3, seed: l.i + q }); b.solid(x, z, .26, .26, { y0: y - 1, y1: y + 1 }); b.geo('iron', new THREE.TorusGeometry(.075, .014, 7, 22), x + side * .10, y + .70, z, { ry: PI / 2 });
    rod(b, 'soft', [[x + side * .11, y + .64, z], P(-.55, Y + .16), P(.02, Y + .045), P(.42, Y - .55), P(.98, Y - 2.4), P(1.16, Y - l.dep * .7), [l.foot.x - side * .06, fl + .5, z], [l.foot.x + side * .1, fl + .03, z + .12]], .021, { n: 40, k: 7, c: [.74, .60, .40] }); rope(b, l.foot.x + side * .2, l.foot.y, z + .28, .19, 4, {});
    for (let i = 0; i < 5; i++) { const a = i * 1.9 + l.i, zz = l.z + (i - 2) * 1.9, k = .2 + .16 * (a % 1), xx = cx(zz) + side * (outAt(l.dep) + .35 + .12 * (i % 2)); if (Math.abs(zz - z) < .8) continue; boulder(b, xx, H(xx + side * .25, zz) + k * .3, zz, k, { s: [1.1, .8, 1], moss: .4, seed: a * 3 }); }
  }
  // the fire basket for the ships, on a heap of stones
  { const x = mark.x = mark.n.x + side * 3.1, z = mark.z, y = mark.y = H(x, z); for (let j = 0; j < 4; j++) for (let i = 0, n = 9 - j * 2; i < n; i++) { const a = i / n * TAU + j, R = .86 - j * .19; boulder(b, x + Math.cos(a) * R, y + .12 + j * .27, z + Math.sin(a) * R, .27, { s: [1.25, .72, 1.05], moss: .2 + .2 * (i % 2), seed: i * 3.3 + j }); } boulder(b, x, y + .7, z, .5, { s: [1.1, 1, 1.1], moss: .2, seed: 5 }); b.solid(x, z, 1.7, 1.7, { y0: y - 1, y1: y + 2.4 });
    rod(b, 'iron', [[x, y + .9, z], [x, y + 1.55, z]], .045, { c: [.5, .46, .44] }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rod(b, 'iron', [[x + Math.cos(a) * .10, y + 1.50, z + Math.sin(a) * .10], [x + Math.cos(a) * .27, y + 1.68, z + Math.sin(a) * .27], [x + Math.cos(a) * .36, y + 2.05, z + Math.sin(a) * .36], [x + Math.cos(a) * .40, y + 2.32, z + Math.sin(a) * .40]], .013, { n: 9, k: 5, c: [.5, .46, .44] }); } for (const [h, R] of [[1.80, .315], [2.08, .37], [2.31, .405]]) b.geo('iron', new THREE.TorusGeometry(R, .014, 6, 34).rotateX(PI / 2), x, y + h, z, { c: [.5, .46, .44] });
    for (let i = 0; i < 7; i++) { const a = i * 2.4, R = .07 + .1 * (i % 3); rod(b, 'char_', [[x + Math.cos(a) * R - .2 * Math.sin(a), y + 1.68 + i * .055, z + Math.sin(a) * R + .2 * Math.cos(a)], [x + Math.cos(a) * R + .2 * Math.sin(a), y + 1.72 + i * .06, z + Math.sin(a) * R - .2 * Math.cos(a)]], .035, { n: 1, k: 7 }); } }
}
// The cliff itself, finer than the rest of the ground, and rocks that stand out in the water
function face(F, X) {
  const lo = light(), { side, cx, at, raw } = X, zs = []; for (let z = 0, st = lo ? 1.5 : .85; z < 430; z += z < 102 ? st : st * (1 + (z - 102) * .06)) { zs.push(z); if (z) zs.unshift(-z); }
  const inl = [-6, -4.6, -3.4, -2.4, -1.5, -.85, -.4, -.14, 0], nu = lo ? 6 : 11, ns = lo ? 5 : 9, nl = lo ? 9 : 17, C = inl.length + nu + ns + nl, P = [], A = [], I = [], sd = cx(3) * 1.7, tmp = [0, 0, 0, 0];
  for (let k = 0; k < zs.length; k++) {
    const z = zs[k], x0 = cx(z), Y = raw(x0, z), [kk, dep] = at(z), o0 = outAt(dep), W = LW * kk, wide = 1 + 9 * smooth(98, 135, Math.abs(z)), put = (o, y, rock, wet) => { P.push(x0 + side * o, y, z); A.push(0, 0, rock, wet); };
    inl.forEach((o, i) => { const O = o * wide, x = x0 + side * O, y = raw(x, z); P.push(x, y + (i === 0 ? -.16 : .025), z); const a = F.def.P(x, z, y); A.push(...a); });
    // rock: broad ribs and gullies, small lumps, and layers that stick out a little
    const rough = (dn, k1) => { const n = .95 * noise3(z * .16 + sd, dn * .12, 3) + .42 * noise3(z * .55, dn * .42, 9) + .16 * noise3(z * 1.6, dn * 1.3, 5), l = dn * .42 + .5 * noise3(z * .09, 2, dn * .1), s = Math.abs(l % 1 - .5) * 2; return (n + .26 * smooth(.35, .75, s)) * k1; }, wetAt = y => smooth(SEA + 3.0, SEA + .5, y);
    for (let i = 1; i <= nu; i++) { const dn = dep * Math.pow(i / nu, 1.25), q = rough(dn, smooth(.1, 2.2, dn)); put(outAt(dn) + lerp(q, -Math.abs(q) * .45, kk), Y - dn, 1, 0); }
    for (let i = 1; i <= ns; i++) { const o = o0 + W * i / ns, x = x0 + side * o; F.def.P(x, z, Y - dep).forEach((v, j) => { tmp[j] = v; }); const e = i / ns; P.push(x, Y - dep + (i === ns ? -.05 : 0) + .03 * noise3(x, 1, z) * kk, z); A.push(kk > .5 ? tmp[0] : 0, kk > .5 ? tmp[1] : 0, kk > .5 && e < .93 ? tmp[2] : 1, 0); }
    for (let i = 1; i <= nl; i++) { const dn = lerp(dep, DEEP, Math.pow(i / nl, 1.08)), y = Y - dn, q = rough(dn, lerp(1, smooth(0, 2.4, dn - dep), kk)); put(outAt(dn) + W + q * (1 + .5 * smooth(12, 22, dn)), Math.min(y, Y - dep - .02), 1, wetAt(y)); }
    if (k) for (let j = 0; j < C - 1; j++) { const a = (k - 1) * C + j, b = k * C + j; side > 0 ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // stacks
  const r = RNG(Math.floor(sd * 1000) + 5), S = X.stacks = []; for (let i = 0, n = lo ? 4 : 7; i < n; i++) { const z = -96 + 192 * (i + r() * .8) / n, big = i % 3 === 1, R = big ? 3.4 + r() * 1.6 : 1.1 + r() * 1.5, h = big ? 11 + r() * 8 : 1 + r() * 4.5, x = cx(z) + side * (12 + R + r() * 20 + (big ? 6 : 0)); if (S.some(q => Math.hypot(q.x - x, q.z - z) < q.R + R + 4)) continue; S.push({ x, z, R: R * 1.5 }); rock(P, A, I, x, z, R, h, i * 7.3 + sd, lo); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, F.landM.material); m.receiveShadow = m.castShadow = true; m.frustumCulled = false; F.scene.add(m); return m;
}
function rock(P, A, I, x, z, R, h, sd, lo) {
  const nu = lo ? 16 : 30, nv = lo ? 12 : 24, b = P.length / 3, y0 = SEA - 4, H = h + 4; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, a = i / nu * TAU, X = Math.cos(a), Z = Math.sin(a), wall = Math.min(1, v / .8), cap = clamp((v - .8) / .2), y = y0 + H * (wall * (1 - .05 * 0) + 0) + cap * .5 * Math.sin(cap * PI * .5), n = .34 * noise3(X * 1.1 + sd, wall * H * .10, Z * 1.1) + .14 * noise3(X * 2.9 + sd, wall * H * .35, Z * 2.9) + .05 * noise3(X * 7, wall * H, Z * 7 + sd), t = wall * H * .42 + .4 * noise3(X, 2, Z), s = .07 * smooth(.35, .75, Math.abs(t % 1 - .5) * 2), q = R * (1.32 - .5 * wall + .12 * Math.sin(wall * 5) + n + s) * Math.sqrt(1 - cap * cap * .9999); P.push(x + X * q, y + cap * .3 * noise3(X * q * .7 + sd, 1, Z * q * .7), z + Z * q); A.push(0, .2, h > 8 ? 1 - .95 * smooth(.35, .6, cap) : 1, smooth(SEA + 2.6, SEA + .4, y)); if (i < nu && j < nv) { const k = b + j * (nu + 1) + i; I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } }
}
// White water at the foot of the rock, where the waves run up and fall back
function surf(X) {
  const lo = light(), { side, cx, at } = X, P = [], U = [], I = [], W = 5, st = lo ? 2.4 : 1.3; let k = 0; const row = (x, z, nx, nz) => { for (let j = 0; j <= W; j++) { const o = -1.6 + j / W * 6.4; P.push(x + nx * o, SEA + .07, z + nz * o); U.push(j / W, k); } if (k) for (let j = 0; j < W; j++) { const a = (k - 1) * (W + 1) + j, b = a + W + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } k++; };
  for (let z = -230; z <= 230; z += st) { const [kk, dep] = at(z), Y = X.rim(z), o = outAt(Y - SEA) + LW * kk; void dep; row(cx(z) + side * o, z, side, 0); }
  const n0 = k; void n0; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0xdfe9ea, roughness: .9, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); m.onBeforeCompile = s => { s.uniforms.uT = uTime; s.uniforms.uN = { value: noise() }; s.vertexShader = 'varying vec2 vQ;varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv;vW=position;'); s.fragmentShader = 'uniform sampler2D uN;uniform float uT;varying vec2 vQ;varying vec3 vW;\n' + s.fragmentShader.replace('#include <map_fragment>', '{vec2 q=vW.xz;float a=texture2D(uN,q*.10+vec2(0.,uT*.02)).b,b=texture2D(uN,q*.37-vec2(uT*.03,0.)).g,c=texture2D(uN,q*.021+uT*.004).r,w=.5+.5*sin(uT*.75+c*11.);float reach=mix(.30,.95,w);float e=1.-smoothstep(reach*.55,reach,vQ.x);float l=smoothstep(.40,.60,a*.55+b*.5+.10*w);float al=e*mix(l,1.,smoothstep(.42,.12,vQ.x)*.55);diffuseColor.a=al*.9;}'); }; m.customProgramCacheKey = () => 'surf'; const o = new THREE.Mesh(g, m); o.renderOrder = 3; o.receiveShadow = true; o.frustumCulled = false; return o;
}

// ---------- the wind ----------
// It pushes in from the sea, drops, comes back over the land, drops again. a: where it blows to, k: how hard, left: until it changes
class Gale {
  constructor(X) { this.in = -X.side * PI / 2; this.st = 0; this.left = 3 + Math.random() * 3; this.k = .4; this.a = this.in; this.go = .6; }
  update(dt, sky) {
    if ((this.left -= dt) < 0) { this.st = (this.st + 1) % 4; const f = { clear: .60, wind: 1, rain: .75, fog: .34 }[sky] ?? .6; this.left = [5 + Math.random() * 2.4, 2 + Math.random(), 3.8 + Math.random() * 1.6, 2 + Math.random()][this.st]; this.go = this.st % 2 ? .03 : f * (this.st ? .85 : 1); this.want = this.st === 2 ? this.in + PI : this.in; }
    this.k = damp(this.k, this.go, 1.9, dt); if (this.k < .12 && this.want !== undefined) this.a = this.want; this.ver = Math.round(this.k * 14) + (this.a === this.in ? 'i' : 'o');
  }
  say(secs) { return (this.k < .16 ? 'The wind has dropped' : this.a === this.in ? 'Wind from the sea' : 'Wind from the land') + (secs ? `, ${Math.max(1, Math.ceil(this.left))} s` : ''); }
}

// ---------- everything that moves ----------
Object.assign(CAST, { oarsman: { hs: 'crop', fx: { 'head-square': .5, 'nose-volume-incr': .4, 'cheek-bones-incr': .5 }, smile: .1, n: 'The boatman', role: 'Fishes trunks out of the sea', skin: 2, hair: 0x5a4a3a, style: 'short', beard: 1, tash: 1, age: .6, w: 1.08, out: 'waist', c1: 0x2c4a5c, c2: 0x33302a, c3: 0xcfc6ae, hat: 'cap', hatC: 0x26303a, act: 'sit', h: 1.0, eye: 0x4a6a86, pitch: .84 } });
const A = V3(), B = V3();
class Live {
  constructor(F, X) {
    this.F = F; this.X = X; this.t = 0; this.falls = []; this.kept = []; this.owe = 0; this.left = F.o.boat ?? 12; F.gale = new Gale(X); this.mesh = face(F, X);
    const city = F.city, wt = city.wt; const s = this.sea = sea(F.def.H, wt, city.su, { y: SEA, x0: X.side > 0 ? 0 : -300, z0: -150, w: 300 }); F.scene.add(s, this.surf = surf(X));
    const g = this.far = new THREE.Group(); g.rotation.y = X.side * PI / 2; g.position.set(X.side * -34, SEA + 3, 0); F.scene.add(g); this.afar = new Afar(g); this.boats(); this.wreck();
    for (const l of X.led) { const p = l.post, q = l.foot; F.spot('x:down', p.x, p.y + .75, p.z, 2.2, () => this.ride || this.out ? '' : 'Climb down the rope', l.i); F.spot('x:up', q.x - X.side * .3, q.y + 1.25, q.z, 2.2, () => this.ride || this.out ? '' : 'Climb up the rope', l.i); }
    const m = X.mark; F.spot('x:fire', m.x, m.y + 1.9, m.z, 3.2, () => m.lit ? '' : 'Light the fire basket, two logs', 0); this.lamp = F.lampL.find(q => Math.hypot(q.position.x - m.x, q.position.z - m.z) < 1); if (this.lamp) this.lamp.userData.k = 0;
  }
  // ---------- the boat ----------
  boats() {
    const F = this.F, X = this.X, b = new Builder(), g = this.boat = new THREE.Group(), r = RNG(5); boat(b, 5.4, [.30, .46, .50], r, 0); b.build(g); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); F.scene.add(g); const z = X.led[0].z - 15, x = X.cx(z) + X.side * 15; this.moor = V3(x, SEA - .1, z); this.pos = this.moor.clone(); this.yaw = 0; this.sp = 0; g.position.copy(this.pos); g.rotation.order = 'YXZ';
    this.oars = [-1, 1].map(q => { const o = new Builder(), h = new THREE.Group(); rod(o, 'oak', [[0, 0, -.55 * q], [0, 0, 1.75 * q]], .028, { n: 1, k: 7, c: [.76, .60, .42] }); W2(o, 'oak', .16, .022, .52, 0, 0, 1.95 * q, { c: [.76, .60, .42], r: .008 }); o.build(h); h.position.set(.15, .78, q * .86); g.add(h); h.traverse(e => { e.castShadow = true; }); return h; }); this.man = new Person(CAST.oarsman, g); this.man.act = 'sit'; this.man.place(-.32, -.03, 0, -PI / 2); this.man.update(.3);
  }
  // Down in the surf lie the ribs of a ship that nobody lit a fire for
  wreck() {
    const X = this.X, b = new Builder(), g = this.hull = new THREE.Group(), r = RNG(77), C = [.40, .36, .32], N = 11; for (let i = 0; i < N; i++) { const z = -6 + i * 1.15, e = Math.sin(clamp((i + .8) / N) * PI), w = .5 + 1.9 * Math.pow(e, .6); for (const s of [-1, 1]) { const top = (s > 0 ? .9 : 2.1) * (.55 + .6 * r()), P = [[0, -1.0, z], [s * w * .55, -.92, z], [s * w * .93, -.2, z + .03], [s * w * 1.02, .7 * top, z + .05], [s * w * (.98 - .1 * r()), top, z + .1 * (r() - .5)]]; rod(b, 'oak', P, .085, { n: 14, k: 7, c: C.map(v => v * (.8 + .4 * r())) }); } }
    rod(b, 'oak', [[0, -1.02, -7.0], [0, -1.05, 0], [0, -.95, 6.3], [0, .3, 7.4], [0, 2.1, 7.9]], .15, { n: 26, k: 8, c: C }); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, z = -4.4 + i * 1.1, y = -.35 + .42 * (i % 4); W2(b, 'oak', .05, .24, 2.1 + 1.5 * r(), s * (1.98 - .16 * Math.abs(y)) * (.75 + .3 * Math.sin((z + 6) / 12.6 * PI)), y, z, { c: C.map(v => v * (.75 + .4 * r())), r: .01, ry: -s * .10 * (z / 5), rz: s * .10 }); } b.build(g); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); const z = clamp(X.mark.z + 13, -50, 44); g.position.set(X.cx(z) + X.side * 13.5, SEA + .25, z); g.rotation.set(.08, X.side * .5 + PI, .30); this.F.scene.add(g);
  }
  row(dt) {
    const g = this.boat, T = this.falls.find(q => q.ph === 3 && !q.tow && !q.lost), H = this.falls.find(q => q.tow === 1), P = this.pos; let to = null, near = 1.2; if (this.tie > 0) { this.tie -= dt; if (this.tie <= 0) this.got(this.tied); } else if (H) to = this.moor; else if (T) { to = A.set(T.mx - this.X.side * -2.3, 0, T.mz); near = .9; } else if (P.distanceTo(this.moor) > 1.4) to = this.moor;
    let v = 0; if (to) { const dx = to.x - P.x, dz = to.z - P.z, l = Math.hypot(dx, dz), a = Math.atan2(-dz, dx), e = ang(a - this.yaw); this.yaw += clamp(e, -1, 1) * dt * 1.3; v = Math.min(H ? 2.9 : 4.4, l * .8 + .4) * clamp(1.15 - Math.abs(e)); if (l < near) { v = 0; if (H) { H.tow = 2; H.end = 7; } else if (T && !this.tie) { this.tied = T; this.tie = 1.6; sfx('creak'); } } } this.tie = Math.max(0, this.tie || 0); this.sp = damp(this.sp, v, 1.6, dt); P.x += Math.cos(this.yaw) * this.sp * dt; P.z -= Math.sin(this.yaw) * this.sp * dt;
    const t = this.t; g.position.set(P.x, SEA - .1 + .10 * Math.sin(t * .9) + .05 * Math.sin(t * 1.7), P.z); g.rotation.set(.045 * Math.sin(t * .8), this.yaw, .03 * Math.sin(t * 1.1 + 1)); const k = clamp(this.sp / 2.4), ph = this.oph = (this.oph || 0) + dt * (1.4 + this.sp * .55) * k; this.oars.forEach((o, i) => { const q = i ? 1 : -1; o.rotation.set(q * (.23 + .16 * Math.cos(ph * 2.4) * k), q * -(.45 * Math.sin(ph * 2.4) * k + (1 - k) * .9), 0); }); if (this.F.w.pos.distanceTo(g.position) < 70) { this.man.b.spine && 0; this.man.update(dt); }
    if (H) { const dx = Math.cos(this.yaw), dz = -Math.sin(this.yaw); H.tx = P.x - dx * 6.6; H.tz = P.z - dz * 6.6; }
  }
  got(q) { if (!q || q.tow) return; q.tow = 1; this.pay(q); }
  pay(q) { if (q.paid) return; q.paid = 1; const C = q.C, T = C.T; let n = q.n; if (!T.led) { this.owe += n * (this.F.o.share ?? .25); const c = Math.floor(this.owe + .001); this.owe -= c; n = Math.max(1, n - c); } n = Math.min(n, Math.max(0, this.left)); this.left -= n; this.F.o.onSeaLogs?.(T, n, q.q, T.fig || T.k, this.left); }
  // ---------- a trunk goes over the edge ----------
  take(C) {
    const F = this.F, T = C.T, N = F.fell, Z = C.land, a = C.a0, dx = Math.sin(a), dz = Math.cos(a); let q = C.sum / Math.max(1, C.n), n = N.logsOf(T); if (C.wrong) q -= .08; if (C.split) { q -= .2; n = Math.max(1, n - 1); } if (T.rot) { q -= .12; n = Math.max(1, n - 1); } q -= Math.min(.06, (C.brush || 0) * .02); if (!C.wrong && !C.split && (C.brush || 0) < 2) q += .06; if (T.fig && q < .7) { C.lost = T.fig; T.fig = null; }
    const s0 = Z.s, x = T.x + dx * s0, z = T.z + dz * s0, e = { C, a, dx, dz, n, q: clamp(q), th: .015, v: .05, s: 0, py: C.piv.position.y, rimS: s0, rimY: T.led ? T.y : this.X.rim(z), ph: 0, w: .3, vo: .3, vy: 0, L: T.h * .92, lost: Z.full ? 1 : 0, mx: x, mz: z }; void x; this.falls.push(e); F.fell.o.onDown?.(T, C);
  }
  tumble(q, dt) {
    const F = this.F, C = q.C, g = C.piv, T = C.T; if (q.ph === 0) { q.v += dt * (2.6 * Math.sin(q.th) + .05) * (1 - .12 * q.v); q.th += q.v * dt; const hit = Math.min(1.95, PI / 2 + Math.atan2(q.py - q.rimY - T.r, Math.max(.4, q.rimS))); if (q.th > .5 && !C.w) { C.w = 1; sfx('swish'); } if (Math.random() < dt * 24 * q.v) F.leafFall?.(T, 2, C); if (q.th >= hit) { q.th = hit; q.ph = 1; q.w = .22; sfx('timber', .8); F.shake = .35; } }
    else if (q.ph === 1) { q.w += dt * 1.5; q.vo += dt * (1.6 + q.vo * 1.2); q.th += q.w * dt; q.s += q.vo * dt; const e = Math.max(.05, q.rimS - q.s), y = q.rimY + T.r * .9 - e / Math.tan(q.th); q.vy = clamp((y - q.py) / dt, -3, 4); q.py = y; if (Math.random() < dt * 18) sfx('creak'); if (q.s >= q.rimS - .1 || q.th > 2.45) { q.ph = 2; q.vo = Math.max(q.vo, 2.2); sfx('swish'); } }
    else if (q.ph === 2) { const mid = q.py + Math.cos(q.th) * q.L * .45, tip = q.py + Math.cos(q.th) * q.L; if (tip < SEA && !q.wet) { q.wet = 1; this.splash(q, 1); } const u = smooth(SEA + .6, SEA - 1.2, mid); q.vy += dt * (-9.8 + 21 * u); q.vy *= Math.exp(-dt * 2.6 * u); q.vo *= Math.exp(-dt * (.15 + 1.6 * u)); q.w = damp(q.w, u > .2 ? 0 : 1.15, 1.6, dt); q.th += q.w * dt; if (u > 0) q.th = damp(q.th, PI / 2, .9 * u, dt); else q.th = Math.min(q.th, 2.85); q.s += q.vo * dt; q.py += q.vy * dt; if (q.wet && u > .3 && Math.abs(q.th - PI / 2) < .14 && Math.abs(q.vy) < .7) { q.ph = 3; q.y3 = q.py; q.th3 = q.th; q.t3 = 0; q.px = T.x + q.dx * q.s; q.pz = T.z + q.dz * q.s; q.ya = q.a; if (q.lost) toast('The boat is full, so nobody pulls this one out. The tide takes it.', 'bad', 5200); } }
    else { q.t3 += dt; const e = smooth(0, 2.4, q.t3), bob = .10 * Math.sin(this.t * .9 + q.px) + .05 * Math.sin(this.t * 1.7), L = q.L * .45; q.py = lerp(q.y3, SEA + .02, e) + bob * e; q.th = lerp(q.th3, PI / 2 + .02 * Math.sin(this.t * .8), e); if (q.tow === 1) { const dx = this.pos.x - q.px, dz = this.pos.z - q.pz, l = Math.hypot(dx, dz) || 1, want = Math.atan2(-dx, -dz), R = 3.4; q.ya += ang(want - q.ya) * Math.min(1, dt * 1.1); if (l > R) { q.px += dx / l * (l - R) * Math.min(1, dt * 2.4); q.pz += dz / l * (l - R) * Math.min(1, dt * 2.4); } } if (q.lost) { q.px += this.X.side * dt * .5; if (q.t3 > 16) q.y3 = SEA, q.sink = 1; } if (q.tow === 2 && (q.end -= dt) < 0) q.sink = 1; if (q.sink) { q.dn = (q.dn || 0) + dt * .5; q.py -= q.dn; if (q.dn > 1.5) q.gone = 1; } q.mx = q.px + Math.sin(q.ya) * L * .3; q.mz = q.pz + Math.cos(q.ya) * L * .3; g.position.set(q.px, q.py, q.pz); g.quaternion.setFromAxisAngle(B.set(Math.cos(q.ya), 0, -Math.sin(q.ya)), q.th); this.roll(q); return; }
    g.position.set(T.x + q.dx * q.s, q.py, T.z + q.dz * q.s); g.quaternion.setFromAxisAngle(B.set(q.dz, 0, -q.dx), q.th);
  }
  roll(q) { void q; }
  splash(q, k) { const F = this.F, T = q.C.T, l = Math.sin(q.th) * q.L, x = T.x + q.dx * (q.s + l), z = T.z + q.dz * (q.s + l), far = F.w.pos.distanceTo(A.set(x, SEA, z)); sfx('plunge', clamp(26 / far, .25, 1)); for (let i = 0; i < (light() ? 40 : 90); i++) { const a = Math.random() * TAU, v = Math.random() * 3.4 * k; F.dust.add(x + Math.sin(a) * .8, SEA + .1, z + Math.cos(a) * .8, Math.sin(a) * v, 4 + Math.random() * 7 * k, Math.cos(a) * v, { life: 1 + Math.random() * 1.1, size: .12, size1: .5, c: [.80, .87, .88], a: .75, grav: 9.8, drag: .3 }); } }
  // ---------- you ----------
  get busy() { return !!(this.ride || this.out); }
  ask() { return null; }
  use(id, i) {
    const F = this.F, X = this.X; if (this.busy) return; if (id === 'down' || id === 'up') { const l = X.led[i], z = l.post.z, P = (o, y) => V3(X.cx(z) + X.side * o, y, z), Y = X.rim(z), top = P(-1.0, Y), L = [F.w.pos.clone(), top, P(.55, Y - .15), P(1.45, Y - 1.4), P(1.62, Y - l.dep * .6), V3(l.foot.x + X.side * .35, l.foot.y, z)]; if (id === 'up') { L.shift(); L.reverse(); L[0] = F.w.pos.clone(); L.push(P(-1.9, F.H(X.cx(z) - X.side * 1.9, z))); L[L.length - 1].z += .7; } this.ride = { c: new THREE.CatmullRomCurve3(L), t: 0, T: (l.dep + 2.4) / (id === 'down' ? 2.5 : 1.8), to: L[L.length - 1], at: F.w.pos.clone(), s: 0 }; F.w.vel.set(0, 0, 0); sfx('rope'); return; }
    if (id === 'fire') { const m = X.mark; if (m.lit) return; if (!F.o.burn?.(2)) return; m.lit = 1; m.t = 0; sfx('ignite'); F.fires.push({ x: m.x, y: m.y + 1.95, z: m.z }, { x: m.x, y: m.y + 2.15, z: m.z }); if (this.lamp) this.lamp.userData.k = 26; toast('The basket catches at once. On a clear day the smoke can be seen for ten miles, and at night the fire.', 'good', 6000); }
  }
  async fell() { // off the edge
    if (this.out) return; this.out = 1; const F = this.F, X = this.X, w = F.w, p = w.pos.clone(); w.frozen = true; sfx('swish'); await fade(true); sfx('plunge', .9); let b = null, bd = 1e9; for (const L of F.map.W) for (const q of L) { const e = Math.hypot(q[0] - p.x, q[1] - p.z); if (e < bd && X.d(q[0], q[1]) > 4) { bd = e; b = q; } } b ||= [0, 74]; await new Promise(r => setTimeout(r, 700)); w.vel.set(0, 0, 0); w.pos.set(b[0], F.floor(b[0], b[1]), b[1]); w.yaw = -X.side * PI / 2 * -1 + PI; w.pitch = -.04; w.frozen = false; this.out = 0; F.lod?.(true); F.carpet?.(true); F.o.onSea?.(); await fade(false);
  }
  update(dt) {
    this.t += dt; const F = this.F, X = this.X, w = F.w, p = w.pos, G = F.gale; G.update(dt, F.weather?.k); F.wind.a = G.a; F.wind.k = G.k; const o = -X.d(p.x, p.z), near = smooth(46, 4, -o), [kk, dep] = X.at(p.z);
    if ((this.lT = (this.lT || 0) - dt) < 0) { this.lT = .2; loop('wind', .10 + .62 * G.k); loop('lap', .85 * near); if (near > .2 && Math.random() < .10 * near) sfx('surf', near * (.5 + .5 * Math.random())); if (F.nightK < .5 && Math.random() < .018 * (.3 + near)) sfx('gull', .3 + .7 * near); }
    this.afar.update(this.t + 400, F.nightK); this.row(dt); this.ram(dt); for (const q of this.falls) this.tumble(q, dt); if (this.falls.some(q => q.gone)) { for (const q of this.falls) if (q.gone) F.fell.clear(q.C); this.falls = this.falls.filter(q => !q.gone); }
    // what the gusts carry with them
    if (G.k > .22 && Math.random() < dt * 26 * G.k * (light() ? .5 : 1)) { const a = G.a + PI + (Math.random() - .5) * 2.0, d = 4 + Math.random() * 9, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, v = 6 + 5 * G.k, y = Math.max(p.y - 1, F.H(x, z)) + .3 + Math.random() * 3, day = .2 + .8 * (1 - F.nightK); F.dust.add(x, y, z, Math.sin(G.a) * v, .3 * (Math.random() - .4), Math.cos(G.a) * v, { life: 1.5 + Math.random(), size: .012 + Math.random() * .02, c: Math.random() < .5 ? [.86 * day, .84 * day, .74 * day] : [.34 * day, .30 * day, .14 * day], a: .8, grav: .2, fadeIn: .2 }); }
    // spray at the foot of the cliff
    if (near > .1 && Math.random() < dt * 5) { const z = p.z + (Math.random() - .5) * 70, x = X.cx(z) + X.side * (outAt(X.rim(z) - SEA) + LW * X.at(z)[0] + .4); for (let i = 0; i < 9; i++) F.dust.add(x + X.side * Math.random(), SEA + .1, z + (Math.random() - .5) * 2.4, X.side * (.3 + Math.random()), 2.2 + Math.random() * 3.2, (Math.random() - .5) * 1.2, { life: .9 + Math.random() * .6, size: .2, size1: .7, c: [.80, .86, .87], a: .5 * (.2 + .8 * (1 - F.nightK)), grav: 7, drag: .5 }); }
    { const m = X.mark; if (m.lit && !m.told && (m.t += dt) > 16) { m.told = 1; sfx('bell2'); toast('A ship a long way out rings its bell. It has seen your fire.', 'good', 5200); setTimeout(() => F.scene && !F.gone && F.o.onBeacon?.(), 9000); } }
    // on the rope
    const R = this.ride; if (R) { R.t = Math.min(1, R.t + dt / R.T); const e = R.t < .5 ? 2 * R.t * R.t : 1 - 2 * (1 - R.t) ** 2, q = R.c.getPoint(lerp(R.t, e, .4)); p.copy(R.at); w.vel.set(0, 0, 0); const c = F.camera, s = Math.floor(R.t * R.T * 1.7); if (s !== R.s) { R.s = s; sfx(s % 2 ? 'knock' : 'step', s % 2 ? .4 : 'stone'); } c.position.set(q.x, q.y + 1.6 - .5 * Math.sin(R.t * PI), q.z + .05 * Math.sin(R.t * R.T * 5)); c.updateMatrixWorld(true); F.dome.position.copy(c.position); if (R.t >= 1) { p.copy(R.to); p.y = F.floor(p.x, p.z); this.ride = null; this.say1(); } return; }
    // over the edge, or down onto a ledge
    if (o > .25 && !this.out) { const Y = X.rim(p.z), on = kk > .93 && o < outAt(dep) + LW - .1; if (!on && p.y < Y - 2.6 || p.y < Y - dep - 1.4) this.fell(); else if (on && p.y < Y - 2.4 && w.vel.y < -6) this.hard = 1; } if (this.hard && w.ground && !this.out) { this.hard = 0; F.kick = 1; sfx('hurt'); const Q = F.beasts?.F; if (Q) Q.hurt(12, null); toast('You land hard on a ledge. There is a rope here to climb back up.', 'bad', 4600); }
  }
  // A ram that charges at somebody who stands with their back to the sea can't stop in time. It is a good swimmer
  ram(dt) { const F = this.F, X = this.X, B = F.beasts; if (!B) return; for (const b of B.L) { if (b.k !== 'cliffram') continue; const p = b.p; if (!b.off) { if (b.st !== 'charge' || X.d(p.x, p.z) > 3.1 || Math.sin(b.yaw) * X.side < .3) continue; b.off = 1; b.st = 'off'; b.vy = 0; b.ot = 0; b.sp = 7.4; }
    b.ot += dt; const x = Math.sin(b.yaw), z = Math.cos(b.yaw), g = F.w.pos, D = Math.hypot(g.x - p.x, g.z - p.z); if (b.off === 1) { if (!b.hitDone && D < 1.3 && Math.abs(g.y - p.y) < 1.2) { b.hitDone = 1; B.F.hurt(b.hit, p, 1.9); } p.x += x * b.sp * dt; p.z += z * b.sp * dt; const y = X.ground(p.x, p.z, X.raw); if (X.d(p.x, p.z) > .15) p.y = y; else { b.off = 2; sfx('bleat'); } b.pose?.(b.v, { ph: b.ph += dt * 13, amt: 1, low: .8, t: this.t }); }
    else if (b.off === 2) { b.vy -= 11 * dt; p.y += b.vy * dt; p.x += x * 4.6 * dt; p.z += z * 4.6 * dt; b.pose?.(b.v, { ph: b.ph += dt * 22, amt: 1, low: 0, open: .8, t: this.t }); if (p.y < SEA - .3) { b.off = 3; b.ot = 0; b.vy = 0; const far = g.distanceTo(p); sfx('plunge', clamp(18 / far, .2, .8)); for (let i = 0; i < 40; i++) { const a = Math.random() * TAU; F.dust.add(p.x, SEA + .1, p.z, Math.sin(a) * 1.8, 3 + Math.random() * 4, Math.cos(a) * 1.8, { life: 1.1, size: .1, size1: .4, c: [.80, .87, .88], a: .7, grav: 9.8 }); } if (!b.told) { b.told = 1; B.o.onBeast?.('cliffram', 'fall', b); const T = F.o.told || {}; toast(T.ram ? 'Another one that takes the long way home.' : 'The ram comes up again, snorts, and swims away along the coast with its nose in the air. It has done this before.', 'good', 5200); T.ram = 1; } } }
    else { const want = X.side > 0 ? (p.z > 0 ? 0 : PI) : (p.z > 0 ? 0 : PI); b.yaw += ang(want - b.yaw) * Math.min(1, dt); p.x += (Math.sin(b.yaw) + X.side * .35 * smooth(5, 0, b.ot)) * 1.3 * dt; p.z += Math.cos(b.yaw) * 1.3 * dt; p.y = damp(p.y, SEA - .74 + .05 * Math.sin(this.t * 2.2), 3, dt); b.pose?.(b.v, { ph: b.ph += dt * 6, amt: .8, low: 0, arm: .22, t: this.t }); if (b.ot > 26) { b.gone = 1; F.scene.remove(b.v.g); } }
    b.v.g.position.copy(p); b.v.g.rotation.y = b.yaw; } }
  say1() { const F = this.F, T = F.o.told || {}; if (!T.ledge && F.w.pos.y < this.X.rim(F.w.pos.z) - 3) { T.ledge = 1; toast('A tree on a ledge can only fall outwards. The boat gets all of it, and the boatman takes nothing for these, because nobody else dares to come down here.', '', 9000); } }
  leave() { this.F.gone = 1; for (const q of this.falls) if (!q.lost) this.pay(q); loop('lap', 0); }
  // the lane over the edge goes on straight, instead of down the rock
  lane(T, y, s, W) { return W.k === 'sea' ? Math.max(y, T.y - .35 - s * .03) : y; }
}
return { DEEP, LH, LW, SEA, site, Live };
})();
const Cliffs = $cliffs;
// ---- ferns.js
const $ferns = (() => {
// The Fern Valley: warm ground, hot springs, steam that comes out of holes in the earth, and a growth so fast that you can watch it.
// Creepers hold the marked trees and pull them to their side, ferns close over the paths behind you, and you can rest in the warm water.
// site() is the map (see wilds.js), Live is everything that moves.










const LIP = .10, DEEP = .62, SINTER = [1.65, 1.50, 1.22], OLD = [.62, .56, .48], BACK = 60, SHUT = 32; // BACK, SHUT: how many seconds until a creeper and a fern have grown back
const ang = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- the map ----------
function site(reg, seed, trait) {
  const r = RNG(seed * 61 + 17), PL = [], W = [], n = trait === 'steep' ? 2 : 3;
  for (let t = 0; t < 900 && PL.length < n; t++) { const a = r() * TAU, q = 14 + Math.sqrt(r()) * 46, x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > 48 || Math.hypot(x, z - 77) < 30 || PL.some(p => Math.hypot(p.x - x, p.z - z) < 32)) continue; PL.push({ x, z, r: 2.25 + r() * .75, sd: r() * 40, i: PL.length }); }
  // how far it is to the edge of the nearest pool; less than nothing: you are in it
  const edge = (p, a) => p.r * (1 + .20 * noise3(Math.sin(a) * 1.1 + p.sd, Math.cos(a) * 1.1, p.sd)), near = (x, z) => { let d = 1e9, b = null; for (const p of PL) { const e = Math.hypot(x - p.x, z - p.z) - edge(p, Math.atan2(x - p.x, z - p.z)); if (e < d) { d = e; b = p; } } return [d, b]; };
  const bed = e => e < 0 ? .02 - DEEP * smooth(0, -1.25, e) : LIP * smooth(0, .14, e) + .02 * (1 - smooth(0, .14, e)); // from the middle of a pool out to its rim
  const X = {
    PL, W, V: [], TH: [], seed, raw: null, edge, near, bed,
    level: p => p.y ??= X.raw(p.x, p.z),
    nodes(N) { for (const p of PL) N.push({ x: p.x, z: p.z, r: p.r + 3.2, own: 1, pool: p }); },
    ok: (x, z) => near(x, z)[0] > 13,
    path(x, z) { for (const p of PL) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1e-3, R = p.r * 1.2 + 1.35; if (d < R) { x = p.x + dx / d * R; z = p.z + dz / d * R; } } W.push([x, z]); return [x, z]; },
    ground(x, z, raw) { const h = raw(x, z), [e, p] = near(x, z); if (!p || e > 3.4) return h; const Y = X.level(p); return e < .45 ? Y + bed(e) : lerp(Y + LIP, h, smooth(.45, 3.4, e)); },
    mesh(x, z) { const [e, p] = near(x, z); if (!p || e > 1.7) return X.ground(x, z, X.raw); return X.ground(x, z, X.raw) - .85 * smooth(1.6, .5, e); }, // the basin is a piece of its own
    look(A, x, z) { const e = near(x, z)[0]; if (e < 3) { A[2] = Math.max(A[2], .9 * smooth(2.6, .9, e + .7 * noise3(x * .9, 3, z * .9))); A[1] *= smooth(.8, 2.6, e); } return A; },
    // Where the steam comes out and where the ferns close. It is worked out once the paths are there
    fix() {
      if (X.fixed) return; X.fixed = 1; const q = RNG(seed * 7 + 3), far = (x, z, L, d) => L.every(p => Math.hypot(p.x - x, p.z - z) > d);
      for (let t = 0; t < 500 && X.V.length < 6 && W.length; t++) { const i = Math.floor(q() * (W.length - 1)), [ax, az] = W[i], [bx, bz] = W[i + 1], l = Math.hypot(bx - ax, bz - az); if (l > 6 || l < .01) continue; const s = q() < .5 ? -1 : 1, d = 1.75 + q() * .8, x = ax + (bz - az) / l * s * d, z = az - (bx - ax) / l * s * d; if (z > 58 || Math.hypot(x, z) > 72 || near(x, z)[0] < 4 || !far(x, z, X.V, 15) || W.some(w => Math.hypot(w[0] - x, w[1] - z) < 1.55)) continue; X.V.push({ x, z, T: 8 + q() * 5, t: q() * 8, i: X.V.length }); }
      for (let t = 0; t < 500 && X.TH.length < (trait === 'thick' ? 15 : trait === 'glade' ? 7 : 11) && W.length; t++) { const [x, z] = W[Math.floor(q() * W.length)]; if (z > 56 || Math.hypot(x, z) > 74 || near(x, z)[0] < 4.5 || !far(x, z, X.V, 4) || !far(x, z, X.TH, 9.5)) continue; X.TH.push({ x, z, i: X.TH.length }); }
    },
    clear(x, z) { X.fix(); return near(x, z)[0] > 1.9 && X.V.every(v => Math.hypot(v.x - x, v.z - z) > 1.7); },
    dens(x, z) { X.fix(); const e = near(x, z)[0]; if (e < .55 || X.V.some(v => Math.hypot(v.x - x, v.z - z) < 1.15)) return 0; return e < 3 ? .8 : 1.15; },
    blocked: (x, z) => near(x, z)[0] < -.1,
    build(b, me) { build(b, me, X); },
  };
  return X;
}

// ---------- what stands there ----------
function build(b, me, X) {
  X.fix(); const lo = light(), r = RNG(X.seed * 5 + 9), H = (x, z) => me.def.H(x, z), mix = (a, c, t) => a.map((v, i) => lerp(v, c[i], clamp(t))), tone = (k = 1) => { const q = k * (.8 + r() * .36); return OLD.map(c => c * q); };
  for (const p of X.PL) {
    const Y = X.level(p), nu = lo ? 40 : 72, nv = lo ? 16 : 26;
    // the basin: white and yellow stone that the water has left behind, and deep blue-green in the middle
    b.geo('rock', grid(nu, nv, (u, v) => { const a = u * TAU, E = X.edge(p, a), d = v * (E + 1.15), e = d - E, x = Math.sin(a) * d, z = Math.cos(a) * d, w = noise3(x * 1.7 + p.sd, 2, z * 1.7), y = e < .45 ? X.bed(e) : lerp(LIP, H(p.x + x, p.z + z) - Y - .16, smooth(.42, 1.1, e)); const st = .5 + .5 * Math.sin(e * 19 + w * 3), c = e < 0 ? mix(mix(SINTER, [.62, 1.35, 1.22], smooth(-.12, -.6, e)), [.08, .62, .70], smooth(-.5, -1.35, e)) : mix(mix(SINTER, [1.50, .86, .30], .60 * st * smooth(.5, .05, e)), [.42, .40, .32], smooth(.3, 1.0, e + .25 * w)); return [x, y + (e > 0 && e < .6 ? .016 * w : 0), z, u * 9, d * .55, c.map(k => k * (.88 + .2 * w))]; }, { loop: 1 }), p.x, Y, p.z);

    // stones round it, with a gap where you go in
    const gap = p.gap = r() * TAU; for (let i = 0; i < (lo ? 9 : 15); i++) { const a = i / (lo ? 9 : 15) * TAU + r() * .3; if (Math.abs(ang(a - gap)) < .75) continue; const s = .16 + .30 * r() * r() + .06, d = X.edge(p, a) + .42 + s * .7 + r() * .3, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; boulder(b, x, H(x, z) + s * .22, z, s, { s: [1.15, .75, 1], moss: .85, seed: i * 3.7 + p.sd, c: [.40, .39, .34] }); if (s > .3) b.solid(x, z, s * 1.5, s * 1.4, { y0: Y - 1, y1: Y + s * .8 }); }
    // a few boards to step on, and a bench for the clothes
    for (let i = 0; i < 4; i++) { const d = X.edge(p, gap) + .28 + i * .27, x = p.x + Math.sin(gap) * d, z = p.z + Math.cos(gap) * d; W2(b, 'oak', 1.05 + r() * .12, .05, .23, x, Math.max(H(x, z), Y + LIP) + .035, z, { ry: gap + (r() - .5) * .05, c: tone(), r: .012 }); }
    { const a = gap + .72, d = X.edge(p, a) + 1.45, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = H(x, z), c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + c * u + s * v, z - s * u + c * v]; W2(b, 'oak', 1.25, .055, .34, x, y + .44, z, { ry: a, c: tone(1.05), r: .014 }); for (const u of [-.48, .48]) { const [px, pz] = q(u, 0); W2(b, 'oak', .07, .44, .28, px, y + .20, pz, { ry: a, c: tone(.85), r: .01 }); } b.solid(x, z, 1.25, .36, { ry: a, y0: y - 1, y1: y + .5 }); const [tx, tz] = q(-.3, 0); for (let i = 0; i < 3; i++) W2(b, 'soft', .34 - i * .02, .045, .24, tx, y + .492 + i * .046, tz, { ry: a + (r() - .5) * .16, c: [[.86, .80, .68], [.52, .62, .55], [.80, .70, .52]][i], r: .02 }); }
  }
  // the holes where the steam comes out
  for (const v of X.V) { const y = v.y = H(v.x, v.z), s = r() * 9; b.geo('rock', grid(lo ? 16 : 28, lo ? 9 : 14, (u, t) => { const a = u * TAU, w = noise3(Math.sin(a) * 1.6 + s, t * 2, Math.cos(a) * 1.6), P = [[.95, -.22], [.74, .02], [.46, .22], [.28, .38], [.20, .43], [.145, .40], [.12, .20], [.10, -.1]], k = (t = 1 - t, t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), R = lerp(P[i][0], P[i + 1][0], k - i) * (1 + .16 * w * (t < .6 ? 1 : .3)), h = lerp(P[i][1], P[i + 1][1], k - i); return [Math.sin(a) * R, h + .03 * w, Math.cos(a) * R, u * 3, t * 1.3, mix([.34, .31, .24], t > .72 ? [.05, .045, .04] : SINTER, t > .72 ? smooth(.70, .84, t) : smooth(.1, .5, t + .2 * w))]; }, { loop: 1 }), v.x, y, v.z); for (let i = 0; i < 4; i++) { const a = r() * TAU, q = .07 + .10 * r(), d = .75 + .3 * r(); boulder(b, v.x + Math.sin(a) * d, y + q * .3, v.z + Math.cos(a) * d, q, { moss: .2, seed: i + s, c: [.62, .56, .44] }); } b.solid(v.x, v.z, .5, .5, { y0: y - 1, y1: y + .42 }); }
}

// ---------- shapes that are used again and again ----------
let GE = null; function shapes() {
  if (GE) return GE; const lo = light(), r = RNG(77), keep = g => { g.userData.keep = 1; return g; }, stems = [], leaves = [];
  // a creeper: from the ground (0, 0, 0) up to the trunk (0, 1, 1)
  for (let v = 0; v < 3; v++) { const P = [V3(.02, -.07, -.05), V3(0, .05, .03), V3((r() - .5) * .10, .26, .24), V3((r() - .5) * .12, .60, .58), V3((r() - .5) * .06, .88, .86), V3(0, 1.0, 1.0)], Q = P.map((p, i) => p.clone().add(V3(.035 * Math.sin(i * 2.2 + v), .02 * Math.cos(i * 1.7), .03 * Math.cos(i * 2.6 + v)))), cv = new THREE.CatmullRomCurve3(P), q = quadGeo(); stems.push(keep(limbs([{ pts: P, r0: .026, r1: .017, k: lo ? 6 : 9, foot: .8 }, { pts: Q, r0: .012, r1: .009, k: 5 }])));
    for (let i = 0; i < (lo ? 24 : 54); i++) { const t = .02 + .97 * i / (lo ? 23 : 53), p = cv.getPoint(t), a = r() * TAU, d = V3(Math.cos(a), .35 * (r() - .3), Math.sin(a)).normalize(), l = .060 + .050 * r(), s = V3(-d.z, (r() - .5) * .6, d.x).normalize(), k = .7 + .55 * r(), red = r() < .12; q.add(red ? 'leaf1' : 'ivy1', p.addScaledVector(d, l * .8), d.clone().multiplyScalar(l), s.multiplyScalar(l * .8), V3(d.x * .5, .85, d.z * .5).normalize(), red ? [1.5 * k, .42 * k, .16 * k] : [.62 * k, .98 * k, .36 * k]); } leaves.push(keep(q.geo())); }
  // the part that is wound round the trunk, for one that is .38 thick
  const C = [], cv = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = t * TAU * 1.45; C.push(V3(Math.sin(a) * .40, t * .62, Math.cos(a) * .40)); cv.push(a); } const coil = keep(limbs([{ pts: C, r0: .034, r1: .012, k: lo ? 6 : 8, foot: 0 }])), cq = quadGeo(); for (let i = 0; i < (lo ? 10 : 22); i++) { const t = r(), a = t * TAU * 1.45, d = V3(Math.sin(a), .1, Math.cos(a)), l = .09 + .05 * r(), k = .7 + .5 * r(), s = V3(Math.cos(a), (r() - .5) * .7, -Math.sin(a)).normalize(); cq.add('ivy1', V3(d.x * .47, t * .62, d.z * .47), s.multiplyScalar(l), V3(0, 1, 0).multiplyScalar(l * .8), d, [.60 * k, .95 * k, .36 * k]); }
  // a fern that reaches up to your chest
  const fq = quadGeo(), n = lo ? 8 : 13; for (const [m, up, l, v] of [[n, .85, 1, 1], [Math.round(n * .7), .30, 1.05, .78], [4, 1.9, .55, 1.3]]) for (let i = 0; i < m; i++) { const a = i / m * TAU + r() * .4 + up, q = l * (1.05 + .4 * r()), d = V3(Math.cos(a), up, Math.sin(a)).normalize(), s = V3(-Math.sin(a), (r() - .5) * .3, Math.cos(a)).normalize(), nn = V3(-Math.cos(a) * .4, 1, -Math.sin(a) * .4).normalize(), k = v * (.8 + .35 * r()), c = [.62 * k, 1.02 * k, .40 * k], d2 = d.clone().add(V3(0, -.8, 0)).normalize(), O = V3(0, .02, 0); fq.add('fern', O.clone().addScaledVector(d, q * .32), d.clone().multiplyScalar(q * .34), s.clone().multiplyScalar(q * .24), nn, c); fq.add('fern', O.clone().addScaledVector(d, q * .60).addScaledVector(d2, q * .20), d2.clone().multiplyScalar(q * .30), s.clone().multiplyScalar(q * .19), nn, c.map(x => x * .92)); }
  return GE = { stems, leaves, coil, coilL: keep(cq.geo()), fern: keep(fq.geo()) };
}
const poolM = () => MATS.hotwater ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(.05, .30, .31), transparent: true, opacity: .60, roughness: .07, metalness: 0, envMapIntensity: .85, normalMap: maps('water')?.normalMap || null });
const stemM = () => MATS.creeper ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(.42, .40, .20), roughness: .95, map: maps('bark').map, normalMap: maps('bark').normalMap, envMapIntensity: .5 });

// ---------- everything that moves ----------
class Live {
  constructor(F, X) {
    X.fix(); this.F = F; this.X = X; this.t = 0; this.S = []; this.slow = 1; this.out = 0; this.r = RNG(X.seed + 91);
    for (const p of X.PL) { const n = 48, P = [0, 0, 0], N = [0, 1, 0], I = [], U = [0, 0]; for (let i = 0; i < n; i++) { const a = i / n * TAU, d = X.edge(p, a) + .05; P.push(Math.sin(a) * d, 0, Math.cos(a) * d); N.push(0, 1, 0); U.push(Math.sin(a) * d * .3, Math.cos(a) * d * .3); I.push(0, 1 + i, 1 + (i + 1) % n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, poolM()); m.position.set(p.x, X.level(p) - .035, p.z); m.renderOrder = 2; F.scene.add(m); }
    for (const p of X.PL) { const a = p.gap ?? 0, d = X.edge(p, a) + .3, Y = X.level(p); F.spot('x:rest', p.x + Math.sin(a) * d, Y + .55, p.z + Math.cos(a) * d, 2.5, () => p.used || this.busy ? '' : 'Rest in the warm water', p.i); const b = a - .85, e = X.edge(p, b) + .5; F.spot('x:earth', p.x + Math.sin(b) * e, Y + .25, p.z + Math.cos(b) * e, 2.3, () => p.dug || this.busy ? '' : 'Fill a bag with the warm earth', p.i); }
    const gone = F.o.gone || {}; for (const T of F.marked) if (!T.own && !T.gone && !gone[T.id]) this.bind(T); this.ferns();
  }
  get busy() { return !!this.out; }
  ask() { return null; }
  // ---------- the creepers ----------
  bind(T) {
    const F = this.F, X = this.X, r = RNG(X.seed * 3 + (T.id ?? T.i) * 7), G = shapes(), a0 = r() * TAU; for (let i = 0; i < 3; i++) {
      let a = a0 + (i - 1) * (.52 + .16 * r()), d = 2.1 + T.r + r() * .8, ok = 0; for (let k = 0; k < 6 && !ok; k++) { const x = T.x + Math.sin(a) * d, z = T.z + Math.cos(a) * d; ok = X.near(x, z)[0] > .8 && !F.trees.some(t => t !== T && !t.gone && Math.hypot(t.x - x, t.z - z) < t.r + .3); if (!ok) d -= .22; } if (!ok || d < T.r + .8) continue;
      const h = 2.15 + i * .42 + r() * .2, x = T.x + Math.sin(a) * d, z = T.z + Math.cos(a) * d, y = F.H(x, z), R = T.r * lerp(1, .30, clamp(h / T.h)), hx = T.x + (T.tx || 0) * h + Math.sin(a) * R * .9, hz = T.z + (T.tz || 0) * h + Math.cos(a) * R * .9, hy = T.y + h, g = new THREE.Group(), v = Math.floor(r() * 3), L = Math.hypot(hx - x, hz - z), e = new THREE.Mesh(G.stems[v], stemM()), l = new THREE.Mesh(G.leaves[v], MATS.bough), c = new THREE.Group(), q = new THREE.Mesh(G.coil, stemM()), w = new THREE.Mesh(G.coilL, MATS.bough); g.add(e, l); c.add(q, w); g.position.set(x, y, z); g.rotation.y = Math.atan2(hx - x, hz - z); const s = { T, a, x, y, z, i: this.S.length, g, c, sc: [(hy - y + L) / 2, hy - y, L], k: 1, on: 1, t: 0 }; g.scale.set(...s.sc); c.position.set(T.x + (T.tx || 0) * h, hy - .14, T.z + (T.tz || 0) * h); c.rotation.y = a; c.scale.set(R / .38, 1, R / .38); for (const m of [e, l, q, w]) m.castShadow = m.receiveShadow = true; F.scene.add(g, c); this.S.push(s);
      F.spot('x:vine', lerp(x, hx, .34), lerp(y, hy, .34), lerp(z, hz, .34), 2.4, () => s.on && s.k > .5 && !T.gone && !this.busy ? this.word(s) : '', s.i);
    }
  }
  held(T) { return this.S.filter(s => s.T === T && s.on && s.k > .6); }
  word(s) { const n = this.held(s.T).length; return `Cut the creeper${n > 1 ? `, ${n} are holding this tree` : ''}`; }
  // what they do to the way it leans (treeread.js), and what it costs if you don't cut them (felling.js)
  pull(T) { let x = 0, z = 0; for (const s of this.S) if (s.T === T && s.on && s.k > .6) { x += Math.sin(s.a) * .34; z += Math.cos(s.a) * .34; } return [x, z]; }
  tear(T) { const n = T.held || 0; if (n) this.tell('tear', `${n > 1 ? `${n} creepers were` : 'One creeper was'} still holding on to it, and tore whole strips out of the trunk. Cut them before you fell the tree.`, 'The creepers have torn strips out of the trunk.', 'bad'); return n * .07; }
  tell(k, long, short, c) { const t = this.F.o.told; if (t[k]) { if (short) toast(short, c, 3600); return; } t[k] = 1; toast(long, c, 7500); }
  bits(p, n, c = [.16, .30, .08]) { for (let i = 0; i < n * (light() ? .6 : 1); i++) { const v = .7 + Math.random() * .7; this.F.dust.add(p[0] + (Math.random() - .5) * .7, p[1] + (Math.random() - .3) * .7, p[2] + (Math.random() - .5) * .7, (Math.random() - .5) * 1.8, .6 + Math.random() * 1.6, (Math.random() - .5) * 1.8, { life: .9 + Math.random() * .9, size: .025 + Math.random() * .035, c: c.map(q => q * v), a: 1, grav: 3.4, drag: 1.4 }); } }
  cut(s) { if (!s.on) return; s.on = 0; s.t = 0; sfx('snip'); sfx('chop0', .7); sfx('leaf'); this.F.kick = .16; this.bits([lerp(s.x, s.T.x, .3), s.y + s.sc[1] * .34, lerp(s.z, s.T.z, .3)], 16); const n = this.held(s.T).length; if (!n) this.tell('vine', 'That was the last one. The tree is free now, but they grow back in about a minute.', 'The tree is free.', 'good'); }
  // something in front of you that has to be cut, also while you are working on the tree
  near() { const w = this.F.w, p = w.pos, fx = -Math.sin(w.yaw), fz = -Math.cos(w.yaw); let b = null, bd = 1.5; for (const s of this.S) { if (!s.on || s.k < .6 || s.T.gone) continue; const x = lerp(s.x, s.T.x, .36) - p.x, z = lerp(s.z, s.T.z, .36) - p.z, d = Math.hypot(x, z), c = (x * fx + z * fz) / (d || 1); if (d < 2.1 && c > .55 && d * (1.7 - c) < bd) { bd = d * (1.7 - c); b = s; } } return b && !this.busy ? { t: this.word(b), go: () => this.cut(b) } : null; }
  vines(dt) {
    const F = this.F, p = F.w.pos, C = F.fell.falling; if (C && !C.vn) { C.vn = 1; const L = this.held(C.T); C.T.held = L.length; if (L.length) { sfx('crack', 1); sfx('leaf'); } for (const s of this.S) if (s.T === C.T) { if (s.on && s.k > .6) this.bits([lerp(s.x, s.T.x, .5), s.y + 1.4, lerp(s.z, s.T.z, .5)], 14); s.dead = 1; s.on = 0; s.t = 0; } }
    for (const s of this.S) {
      if (s.off) continue; const far = Math.hypot(s.x - p.x, s.z - p.z) > 46; s.t += dt; if (s.T.gone && !s.dead) { s.dead = 1; s.on = 0; s.t = 0; } if (!s.on && !s.dead && s.t > BACK * (1 + .35 * F.K('shears'))) { s.on = 1; s.t = 0; if (!far && Math.hypot(s.x - p.x, s.z - p.z) < 9) { sfx('creak', .4); this.tell('regrow', 'Did you see that? The creeper is growing back while you watch.', '', ''); } }
      const k0 = s.k; s.k = clamp(s.k + (s.on ? dt / 5 : -dt / .45)); if (s.dead && s.k <= 0) { s.off = 1; F.scene.remove(s.g, s.c); continue; } const v = !far && s.k > .01; if (s.g.visible !== v) s.g.visible = s.c.visible = v; if (!v || s.k === k0) continue; if (s.on) { const e = smooth(0, .8, s.k); s.g.scale.set(s.sc[0] * (.5 + .5 * e), s.sc[1] * e, s.sc[2] * e); s.c.scale.y = Math.max(.01, smooth(.7, 1, s.k)); s.c.visible = s.k > .7; } else { s.g.scale.set(s.sc[0] * (.35 + .65 * s.k), s.sc[1] * s.k * s.k, s.sc[2] * (.55 + .45 * s.k)); s.c.scale.y = Math.max(.01, s.k); }
    }
    // the first time you come near a tree that is held
    if (!F.o.told.vines) { const s = this.S.find(q => q.on && Math.hypot(q.T.x - p.x, q.T.z - p.z) < 6); if (s) this.tell('vines', 'Creepers hold on to this tree. They pull it to their side when it falls, and they tear the wood. Cut them first, and then be quick, because they grow back.', ''); }
  }
  // ---------- the ferns that close over the paths ----------
  ferns() {
    const F = this.F, X = this.X, G = shapes(), m = this.per = light() ? 7 : 12, n = X.TH.length * m; if (!n) return; const M = this.fm = new THREE.InstancedMesh(G.fern, MATS.bough, n), r = this.r; M.castShadow = !light(); M.receiveShadow = true; M.frustumCulled = false; F.scene.add(M);
    for (const q of X.TH) { q.y = F.H(q.x, q.z); q.k = .75 + .25 * r(); q.t = 99; q.on = 1; q.P = Array.from({ length: m }, (_, i) => { const a = i * 2.4 + r(), d = .25 + 1.25 * Math.sqrt((i + .3) / m), x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d; return [x, F.H(x, z) - .03, z, r() * TAU, .80 + r() * .5]; }); this.put(q); F.spot('x:way', q.x, q.y + .85, q.z, 2.5, () => q.k > .55 && !this.busy ? 'Cut a way through the ferns' : '', q.i); }
  }
  put(q) { const d = this._o ||= new THREE.Object3D(); q.P.forEach(([x, y, z, a, s], j) => { d.position.set(x, y, z); d.rotation.set(0, a, 0); const e = s * Math.max(.10, q.k); d.scale.set(e * (.55 + .45 * q.k), e, e * (.55 + .45 * q.k)); d.updateMatrix(); this.fm.setMatrixAt(q.i * this.per + j, d.matrix); }); this.fm.instanceMatrix.needsUpdate = true; }
  close(dt) { const p = this.F.w.pos; let k = 0; for (const q of this.X.TH) { q.t += dt; const d = Math.hypot(q.x - p.x, q.z - p.z), k0 = q.k; if (q.on) { if (q.k < 1 && (d > 1.6 || q.t < 2)) q.k = Math.min(1, q.k + dt / 7); } else { q.k = Math.max(.06, q.k - dt / .22); if (q.t > SHUT) { q.on = 1; q.t = 0; if (d < 12) sfx('leaf', .5); } } if (q.k !== k0) this.put(q); k = Math.max(k, smooth(1.7, .7, d) * smooth(.3, .9, q.k)); } if (k > .3 && Math.hypot(this.F.w.vel.x, this.F.w.vel.z) > .5 && (this.rT = (this.rT || 0) - dt) < 0) { this.rT = .55; sfx('leaf', .5); } this.slow = 1 - .58 * k; }
  // ---------- the steam ----------
  puff(v, k) { const D = this.F.dust, day = .25 + .75 * (1 - this.F.nightK), a = Math.random() * TAU, s = .06 + .10 * k; D.add(v.x + Math.sin(a) * s, v.y + .42, v.z + Math.cos(a) * s, (Math.random() - .5) * (.25 + .9 * k), .5 + 6.6 * k * (.7 + .5 * Math.random()), (Math.random() - .5) * (.25 + .9 * k), { life: 1.3 + 1.1 * Math.random(), size: .10 + .10 * k, size1: .55 + 1.2 * k, c: [.86 * day, .88 * day, .86 * day], a: .16 + .20 * k, grav: -.35, drag: .9 + 1.3 * k, fadeIn: .1 }); }
  steam(dt) {
    const F = this.F, p = F.w.pos; for (const v of this.X.V) {
      v.t += dt; const d = Math.hypot(v.x - p.x, v.z - p.z); if (d > 48) { if (v.t > v.T + 3) { v.t = 0; v.st = 0; } continue; } const vol = clamp(1.15 - d / 22); if (v.t < v.T) { if (Math.random() < dt * 3) this.puff(v, 0); continue; }
      if (v.t < v.T + 1.7) { if (!v.st) { v.st = 1; if (vol > .05) sfx('hiss', vol); if (d < 5) this.tell('vent', 'There is a hiss, and then a cloud of hot steam. When you hear a hole in the ground hiss, step back. An animal that stands there won\u2019t know that.', ''); } if (Math.random() < dt * 26) this.puff(v, .16 + .1 * Math.random()); continue; }
      if (v.t < v.T + 3) { if (v.st < 2) { v.st = 2; if (vol > .05) { sfx('steam', vol); sfx('gust', vol); } if (d < 9) F.shake = Math.max(F.shake || 0, .10); this.scald(v); } const n = dt * (light() ? 46 : 90); for (let i = 0; i < Math.floor(n + Math.random()); i++) this.puff(v, .75 + .25 * Math.random()); continue; }
      v.t = 0; v.st = 0;
    }
  }
  scald(v) {
    const F = this.F, p = F.w.pos, B = F.beasts, d = Math.hypot(v.x - p.x, v.z - p.z); if (d < 1.5 && Math.abs(p.y - v.y) < 2) { const k = 4.6 / (d || 1); F.w.vel.x += (p.x - v.x) * k; F.w.vel.z += (p.z - v.z) * k; F.kick = .9; if (B?.F) B.F.hurt(9, null); else sfx('hurt'); this.tell('hot', 'The steam is boiling hot! You\u2019ll hear a hiss before it comes.', 'The steam has caught you.', 'bad'); }
    if (B) for (const b of B.L) { if (b.gone || b.st === 'dead' || b.st === 'flee' || b.big || Math.hypot(b.p.x - v.x, b.p.z - v.z) > 1.8) continue; b.hp -= b.max * .38; b.jolt = 1; sfx('growl', .7); if (b.hp <= 0) B.kill(b); else { b.st = 'rest'; b.t = 0; b.restT = 2.2; b.seen = F.t; } }
  }
  // steam over the pools and over the brook
  warm(dt) { const F = this.F, p = F.w.pos, day = .25 + .75 * (1 - F.nightK); let n = 99; for (const q of this.X.PL) { const d = Math.hypot(q.x - p.x, q.z - p.z); n = Math.min(n, d); if (d < 34 && Math.random() < dt * (light() ? 3.5 : 7)) { const a = Math.random() * TAU, s = Math.sqrt(Math.random()) * q.r * .9; F.dust.add(q.x + Math.sin(a) * s, q.y + .02, q.z + Math.cos(a) * s, (Math.random() - .5) * .16, .28 + Math.random() * .3, (Math.random() - .5) * .16, { life: 3 + Math.random() * 2.4, size: .28, size1: 1.35, c: [.86 * day, .90 * day, .88 * day], a: .13, grav: -.03, drag: .3, fadeIn: .5 }); } } if ((this.lT = (this.lT || 0) - dt) < 0) { this.lT = .25; loop('boil', .5 * smooth(9, 2.5, n)); }
    const Q = F.map.B?.P; if (Q && Math.random() < dt * (light() ? 2 : 5)) { const q = Q[Math.floor(Math.random() * Q.length)]; if (Math.hypot(q[0] - p.x, q[1] - p.z) < 26) F.dust.add(q[0] + (Math.random() - .5) * 2.4, q[2] + .02, q[1] + (Math.random() - .5) * 2.4, .05, .25, .03, { life: 3.4, size: .25, size1: 1.2, c: [.84 * day, .88 * day, .86 * day], a: .085, grav: -.02, drag: .3, fadeIn: .5 }); } }
  // ---------- what you can do ----------
  use(id, i) {
    if (this.busy) return; const F = this.F, X = this.X; if (id === 'vine') return this.cut(this.S[i]);
    if (id === 'way') { const q = X.TH[i]; if (!q || q.k < .5) return; q.on = 0; q.t = 0; sfx('swish'); sfx('leaf'); sfx('snip'); F.kick = .14; this.bits([q.x, q.y + .6, q.z], 34, [.20, .38, .10]); this.tell('ferns', 'The way is open again, but not for long. In about half a minute the ferns will have closed it.', ''); if (!q.found) { q.found = 1; F.o.onFern?.(q.x, q.z); } return; }
    if (id === 'earth') { const p = X.PL[i]; if (p.dug) return; p.dug = 1; sfx('dig'); return F.o.onEarth?.(); }
    if (id === 'rest') return this.rest(X.PL[i]);
  }
  async rest(p) { if (p.used || this.out) return; if (this.F.beasts?.F.near) return toast('Not while something is hunting you.', 'bad', 3000); this.out = 1; p.used = 1; const F = this.F, w = F.w; w.frozen = true; sfx('plunge', .35); await fade(true); await new Promise(r => setTimeout(r, 900)); if (F.gone || !F.scene) return; F.o.onRest?.(); const a = p.gap || 0, d = this.X.edge(p, a) + .75; w.pos.set(p.x + Math.sin(a) * d, F.H(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d), p.z + Math.cos(a) * d); w.vel.set(0, 0, 0); w.yaw = a + PI; w.frozen = false; this.out = 0; F.lod?.(true); await fade(false); }
  // ---------- every moment ----------
  update(dt) { this.t += dt; this.vines(dt); if (this.fm) this.close(dt); this.steam(dt); this.warm(dt); }
  leave() { loop('boil', 0); }
}
void rod; void THREE;
return { site, Live };
})();
const Ferns = $ferns;
// ---- fauna.js
const $fauna = (() => {
// The animals that only want to be left alone: deer in a hidden glade, hares, squirrels on the trunks, and the birds that fly up when a tree comes down. Their bodies are in wildkit.js.
// Hoof prints lead from the path to the place where the deer lie, and there is always something to find there.






let WING = null; const wing = () => WING ||= (() => { const b = new THREE.SphereGeometry(.045, 8, 6).scale(.8, .75, 2.1), w = new THREE.BufferGeometry(); w.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, .05, 0, 0, -.06, .13, 0, -.05, .13, 0, .045, .30, 0, -.075], 3)); w.setIndex([0, 1, 2, 0, 2, 3, 3, 2, 4]); w.computeVertexNormals(); return { b, w, m: new THREE.MeshStandardMaterial({ color: 0x1c1816, roughness: .9, side: THREE.DoubleSide }) }; })();
let HOOF = null; const hoof = () => { if (HOOF) return HOOF; const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); x.filter = 'blur(1.5px)'; x.fillStyle = '#fff'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(32 + s * 11, 32, 8.5, 23, s * .16, 0, TAU); x.fill(); } const t = new THREE.CanvasTexture(c); return HOOF = new THREE.MeshStandardMaterial({ color: 0x120c07, alphaMap: t, transparent: true, opacity: .85, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }); };
const UP = V3(0, 1, 0), M4 = new THREE.Matrix4(), A = V3(), B = V3();

class Fauna {
  // o: { deer: how likely a herd is, hares, squirrels, soft: how close they let you come, finds: [what lies in the glade] }
  constructor(F, o) {
    this.F = F; this.L = []; this.birds = []; this.soft = o.soft || 1; this.fT = 20 + Math.random() * 30; this.last = F.w.pos.clone(); this.v = 0; const r = this.r = RNG((F.o.vis || 1) * 17 + 3), lo = light();
    const P = r() < o.deer ? this.glade() : null; if (P) { this.lair = P; const n = lo ? 3 : 3 + Math.floor(r() * 2); for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .8, d = 1.6 + r() * 1.7, k = i ? 'deer' : 'buck', x = P.x + Math.sin(a) * d, z = P.z + Math.cos(a) * d; this.put(k, x, z, i === n - 1 && n > 2 ? .64 : .92 + r() * .14); } this.tracks(P); (o.finds || []).forEach((k, i) => { const a = i * 2.2 + r(), d = .5 + r() * 1.2; Fit.addPick(F, k, P.x + Math.sin(a) * d, P.z + Math.cos(a) * d, r() * TAU); }); }
    for (let i = 0; i < (lo ? Math.min(1, o.hares) : o.hares); i++) { const p = this.free(1.4, 8); if (p) this.put('hare', p.x, p.z, .9 + r() * .2); }
    const T = F.trees.filter(t => !t.mk && !t.young && t.r > .13 && F.map.far(t.x, t.z) < 7 && t.k !== 'burnt' && Math.hypot(t.x, t.z - 77) > 16); for (let i = 0; i < (lo ? Math.min(1, o.squirrels) : o.squirrels) && T.length; i++) { const t = T.splice(Math.floor(r() * T.length), 1)[0], b = this.put('squirrel', t.x, t.z, 1); b.tree = t; b.a = r() * TAU; b.h = .25 + r() * 1.3; b.st = 'cling'; }
  }
  put(k, x, z, s) { const F = this.F, v = animal(k, s), b = { k, v, p: V3(x, F.floor(x, z), z), yaw: this.r() * TAU, st: 'graze', t: this.r() * 5, ph: this.r() * 9, amt: 0, gz: 0, s, w: 3 + this.r() * 5, sd: this.r() * 50 }; v.gl.visible = false; v.g.position.copy(b.p); v.g.rotation.y = b.yaw; F.scene.add(v.g); this.L.push(b); return b; }
  // Somewhere between a and b metres away from the next path, dry, level and with nothing in the way
  free(a, b, room = 1.2) { const F = this.F, M = F.map, r = this.r; for (let i = 0; i < 60; i++) { const q = r() * TAU, d = Math.sqrt(r()) * 72, x = Math.sin(q) * d, z = Math.cos(q) * d, p = M.far(x, z); if (p < a || p > b || Math.hypot(x, z - 77) < 26 || F.d(x, .6, z) > -room || M.R.wet && M.H(x, z) < .15 || M.B && M.B.at(x, z)[0] < 4 || F.posts?.some(o => Math.hypot(o.p.x - x, o.p.z - z) < o.r + 2)) continue; if (Math.hypot(M.H(x + .8, z) - M.H(x - .8, z), M.H(x, z + .8) - M.H(x, z - .8)) / 1.6 > .4) continue; return { x, z, p }; } return null; }
  glade() { let b = null, bs = -1; for (let i = 0; i < 14; i++) { const p = this.free(8, 24, 1); if (!p) continue; const s = -this.F.d(p.x, .6, p.z) + p.p * .08; if (s > bs) { bs = s; b = p; } } return b; }
  // From the nearest point of a path straight to the glade, one hoof after the other
  tracks(P) {
    const F = this.F, M = F.map; let b = null, bd = 1e9; for (const W of M.W) for (const q of W) { const d = Math.hypot(q[0] - P.x, q[1] - P.z); if (d < bd) { bd = d; b = q; } } if (!b) return; const ux = (P.x - b[0]) / bd, uz = (P.z - b[1]) / bd, n = Math.min(90, Math.floor((bd + 1) / .5)), I = new THREE.InstancedMesh(new THREE.PlaneGeometry(.125, .175).rotateX(-PI / 2), hoof(), n * 2), O = new THREE.Object3D(); let m = 0; for (let j = 0; j < 2; j++) for (let i = 0; i < n; i++) { const d = i * .5 - 1 + j * .23, w = Math.sin(d * .42 + j * 2) * .5 + (j ? .55 : -.2), s = i % 2 ? .09 : -.09, x = b[0] + ux * d + uz * (w + s), z = b[1] + uz * d - ux * (w + s); if (F.d(x, .5, z) > -.1 || F.def.water && F.H(x, z) < F.def.water.y) continue; const e = .2, y = F.top(x, z); A.set(F.top(x - e, z) - F.top(x + e, z), 2 * e, F.top(x, z - e) - F.top(x, z + e)).normalize(); O.position.set(x, y, z).addScaledVector(A, .012); O.quaternion.setFromUnitVectors(UP, A).multiply(new THREE.Quaternion().setFromAxisAngle(UP, Math.atan2(ux, uz) + Math.cos(d * .42 + j * 2) * .2)); O.updateMatrix(); I.setMatrixAt(m++, O.matrix); } I.count = m; I.receiveShadow = true; I.frustumCulled = false; I.renderOrder = 1; F.scene.add(I); F.fauna = this; this.path = { x: b[0], z: b[1] };
  }
  startle(t) { const p = this.F.w.pos; this.fly(t.x, t.y + t.h * .7, t.z, light() ? 5 : 9); for (const b of this.L) if (!b.gone && Math.hypot(b.p.x - t.x, b.p.z - t.z) < 48) this.flee(b, t.x, t.z); void p; }
  flee(b, x, z) { if (b.st === 'run' || b.gone) return; if (b.k === 'squirrel') { b.st = 'climb'; return; } b.st = 'run'; b.t = 0; b.dir = Math.atan2(b.p.x - x, b.p.z - z) + (Math.random() - .5) * .7; b.lag = Math.random() * .3; }
  fly(x, y, z, n) { const W = wing(); sfx('wings'); for (let i = 0; i < n; i++) { const g = new THREE.Group(), l = new THREE.Mesh(W.w, W.m), r = new THREE.Mesh(W.w, W.m); r.scale.x = -1; g.add(new THREE.Mesh(W.b, W.m), l, r); g.position.set(x + (Math.random() - .5) * 2.4, y + (Math.random() - .5) * 2, z + (Math.random() - .5) * 2.4); const a = Math.random() * TAU, v = 5 + Math.random() * 2.5; this.F.scene.add(g); this.birds.push({ g, l, r, v: V3(Math.sin(a) * v, 2.2 + Math.random() * 1.8, Math.cos(a) * v), t: -Math.random() * .4, ph: Math.random() * 9, w: 15 + Math.random() * 5 }); } }
  update(dt) {
    const F = this.F, p = F.w.pos, fog = F.weather?.fog || 0; this.v = damp(this.v, Math.hypot(p.x - this.last.x, p.z - this.last.z) / Math.max(dt, .001), 6, dt); this.last.copy(p); const loud = (this.v > 3.8 ? 1.5 : this.v < .4 ? .6 : this.v < 1.9 ? .74 : 1) * this.soft * (1 - .35 * fog);
    for (const b of this.L) {
      if (b.gone) continue; const x = p.x - b.p.x, z = p.z - b.p.z, D = Math.hypot(x, z), v = b.v; b.t += dt; if (D > 62 && b.st !== 'run') { v.g.visible = false; continue; } v.g.visible = true;
      if (b.k === 'squirrel') { this.squirrel(b, dt, D, x, z, loud); continue; }
      const R = (b.k === 'hare' ? 6.5 : 11) * loud; let low = 0, look = 0;
      if (b.st === 'run') {
        if (b.t < b.lag) look = 1; else { const sp = b.k === 'hare' ? 6.4 : 7.8; for (let i = 0; i < 5; i++) { const q = b.dir + [0, .5, -.5, 1.1, -1.1][i], X = b.p.x + Math.sin(q) * 2, Z = b.p.z + Math.cos(q) * 2; if (F.d(X, .6, Z) < -.35 && !(F.def.water && F.H(X, Z) < F.def.water.y - .3)) { b.dir = i ? lerp(b.dir, q, .5) : q; break; } if (i === 4) b.dir += PI * .7 * dt * 6; } b.p.x += Math.sin(b.dir) * sp * dt; b.p.z += Math.cos(b.dir) * sp * dt; b.yaw += Math.atan2(Math.sin(b.dir - b.yaw), Math.cos(b.dir - b.yaw)) * Math.min(1, dt * 9); b.amt = damp(b.amt, b.k === 'hare' ? 1 : 1.7, 9, dt); b.ph += dt * (b.k === 'hare' ? 15 : 11.5); if (Math.random() < dt * 12) F.dust.add(b.p.x, b.p.y + .06, b.p.z, 0, .5, 0, { life: .5, size: .05, size1: .2, c: [.22, .17, .10], a: .35, drag: 2 }); }
        if (b.k === 'hare' ? b.t > 2.4 && D > 16 : D > 58 || b.t > 9) { if (b.k === 'hare') { b.st = 'graze'; b.t = 0; } else { b.gone = 1; F.scene.remove(v.g); continue; } }
      } else if (D < R) { if (b.k !== 'hare') { for (const o of this.L) if (o.k === 'deer' || o.k === 'buck') this.flee(o, p.x, p.z); sfx('leaf'); } else this.flee(b, p.x, p.z); }
      else if (D < R * 1.75) { look = 1; const a = Math.atan2(x, z); b.yaw += Math.atan2(Math.sin(a - b.yaw), Math.cos(a - b.yaw)) * Math.min(1, dt * 1.1); b.amt = damp(b.amt, 0, 6, dt); }
      else { if (b.st === 'walk') { const X = b.p.x + Math.sin(b.yaw) * .8, Z = b.p.z + Math.cos(b.yaw) * .8; if (b.t > 1.8 || F.d(X, .6, Z) > -.45) { b.st = 'graze'; b.t = 0; b.w = 4 + Math.random() * 6; } else { b.p.x += Math.sin(b.yaw) * .55 * b.s * dt; b.p.z += Math.cos(b.yaw) * .55 * b.s * dt; b.amt = damp(b.amt, .9, 5, dt); b.ph += dt * 4.4; } } else { b.amt = damp(b.amt, 0, 5, dt); low = b.t % 7 < 5 ? 1 : 0; if (b.t > b.w) { b.st = 'walk'; b.t = 0; const home = this.lair && b.k !== 'hare' && Math.hypot(b.p.x - this.lair.x, b.p.z - this.lair.z) > 3.4; b.yaw = home ? Math.atan2(this.lair.x - b.p.x, this.lair.z - b.p.z) : b.yaw + (Math.random() - .5) * 2.2; } } }
      const g = F.floor(b.p.x, b.p.z); b.p.y = Math.abs(g - b.p.y) > 1 ? g : damp(b.p.y, g, 16, dt); b.gz = damp(b.gz, low, 3, dt); b.up = damp(b.up || 0, look, 5, dt); const run = b.st === 'run' && b.t > b.lag && b.k !== 'hare'; v.g.position.set(b.p.x, b.p.y + (run ? .26 * b.s * Math.max(0, Math.sin(b.ph * .5)) : 0), b.p.z); v.g.rotation.y = b.yaw; poseAnimal(v, { ph: b.ph, amt: b.amt * (run ? 1 : 1), open: 0, t: F.t + b.sd }); if (b.k !== 'hare') { v.head.rotation.x += 1.62 * b.gz - .10 * b.up + (run ? .22 : 0); v.tail.rotation.x = run ? -1.7 : 0; if (b.gz > .8) v.jaw.rotation.x = .10 + .08 * Math.sin(F.t * 9 + b.sd); }
    }
    if ((this.fT -= dt) < 0) { this.fT = 30 + Math.random() * 45; if (F.nightK < .5 && (F.weather?.rain || 0) < .5) { const a = Math.random() * TAU; this.fly(p.x + Math.sin(a) * 26, F.H(p.x, p.z) + 13, p.z + Math.cos(a) * 26, 3 + Math.floor(Math.random() * 4)); } else if (F.nightK > .6) sfx('owl'); }
    for (const q of this.birds) { q.t += dt; if (q.t < 0) continue; const g = q.g; g.position.addScaledVector(q.v, dt); q.v.y = damp(q.v.y, .9, .4, dt); g.rotation.set(-.18, Math.atan2(q.v.x, q.v.z), 0, 'YXZ'); const f = Math.sin(q.t * q.w + q.ph) * .85 + .1; q.l.rotation.z = f; q.r.rotation.z = -f; if (q.t > 9) { q.gone = 1; F.scene.remove(g); } } this.birds = this.birds.filter(q => !q.gone);
  }
  // Head up on a trunk. When you come near it runs round to the other side and up into the leaves
  squirrel(b, dt, D, x, z, loud) {
    const T = b.tree, v = b.v; if (T.gone) { b.gone = 1; this.F.scene.remove(v.g); return; } if (D < 7.5 * loud && b.st === 'cling') { b.st = 'climb'; sfx('leaf'); } if (b.st === 'climb') { const far = Math.atan2(-x, -z), e = Math.atan2(Math.sin(far - b.a), Math.cos(far - b.a)); b.a += clamp(e, -1, 1) * dt * 2.6; b.h += dt * 2.7; b.amt = damp(b.amt, 1, 9, dt); b.ph += dt * 21; if (b.h > T.h * .62) { b.st = 'top'; b.t = 0; } } else if (b.st === 'top') { v.g.visible = false; if (b.t > 14 && D > 13) { b.st = 'down'; } return; } else if (b.st === 'down') { b.h -= dt * 1.4; b.amt = damp(b.amt, .8, 9, dt); b.ph += dt * 14; if (D < 8) b.st = 'climb'; if (b.h < .9) b.st = 'cling'; } else { b.amt = damp(b.amt, 0, 9, dt); if (b.t > b.w) { b.t = 0; b.w = 1.5 + Math.random() * 4; b.a += (Math.random() - .5) * .5; } }
    const R = T.r * lerp(1.12, .74, clamp(b.h / T.h)) + .012; v.g.position.set(T.x + Math.sin(b.a) * R, T.y + b.h, T.z + Math.cos(b.a) * R); A.set(Math.sin(b.a), 0, Math.cos(b.a)); B.set(0, b.st === 'down' ? -1 : 1, 0); M4.makeBasis(new THREE.Vector3().crossVectors(A, B), A, B); v.g.quaternion.setFromRotationMatrix(M4); poseAnimal(v, { ph: b.ph, amt: b.amt * .7, open: 0, t: this.F.t * 1.6 + b.sd }); v.tail.rotation.x = .25 * Math.sin(this.F.t * 5 + b.sd) - .15;
  }
}
void smooth;
return { Fauna };
})();
const { Fauna } = $fauna;
// ---- longlog.js
const $longlog = (() => {
// A trunk that comes home in one piece: a stream carries it down to the river, or the horses pull it out to the gate. Big tables are made of trunks like that (joins2.js, 'also').






const Z = V3(0, 0, 1), MIN = 3; // logs that have to be in it
const ends = L => { const m = L.marks[L.marks.length - 1].p; return [L.C.g.localToWorld(V3(0, L.C.y1, 0)), m]; };
const whole = L => !!L && !L.B && !L.done && !L.got && !!L.marks?.length && L.n >= MIN && !!L.C?.g && !L.C.split && !L.C.shat && !WOOD[L.T.k]?.nog && !L.marks.some(m => m.hp < 1);
// Is the water close enough to roll it in?
const bank = (F, L) => { const B = F.map.B; if (!B) return 1e9; const [a, b] = ends(L); let d = 1e9; for (let i = 0; i <= 4; i++) d = Math.min(d, B.at(lerp(a.x, b.x, i / 4), lerp(a.z, b.z, i / 4))[0] - HALF); return d; }, wet = (F, L) => bank(F, L) < (F.o.long.far?.() ? 20 : 9);
function ask(F) {
  const L = F.fell.at?.L, o = F.o.long; if (!o || !whole(L) || !o.use()) return null; const w = wet(F, L); if (!w && !o.horses(L.n)) return null; const full = o.full();
  return { t: w ? 'Roll the whole trunk into the stream' : (o.who?.() ? 'Let the stag take the whole trunk' : 'Let the horses take the whole trunk'), go: () => { if (full) return o.say(full); !w ? pull(F, L) : bank(F, L) < 2.6 ? float(F, L) : roll(F, L); } };
}
function off(F, L) { L.done = 1; F.fell.lying = F.fell.lying.filter(q => q !== L); for (const b of L.box || []) b.off = 1; for (const m of L.marks) { m.cut = 1; m.e.visible = false; } if (L.C.wood) L.C.wood.visible = false; if (L.C.leaf) { F.leafFall?.(L.T, 26, L.C); L.C.leaf.visible = false; } for (const q of [L.C.cw, L.C.cl]) if (q?.g) q.g.visible = false; }
async function pull(F, L) { F.menu = 1; await fade(true); sfx('rope'); setTimeout(() => sfx('clank'), 350); setTimeout(() => sfx('creak'), 800); off(F, L); F.fell.clear(L.C); L.C = null; F.o.long.got(L, 0); setTimeout(async () => { await fade(false); F.menu = 0; }, 1500); }
// From further away it goes over poles, bit by bit, and there may be trees in between: so you only see the end of it
async function roll(F, L) { F.menu = 1; await fade(true); sfx('creak'); setTimeout(() => sfx('knock'), 380); setTimeout(() => sfx('creak'), 760); setTimeout(() => sfx('plunge'), 1350); float(F, L, 1); setTimeout(async () => { await fade(false); F.menu = 0; }, 1500); }
function float(F, L, far) {
  const [a, b] = ends(L), P = F.map.B.P, m = a.clone().lerp(b, .5), W = new THREE.Group(), d = b.clone().sub(a), len = d.length(); W.position.copy(m); W.quaternion.setFromUnitVectors(Z, d.normalize()); F.scene.add(W); W.updateMatrixWorld(true); off(F, L); W.attach(L.C.piv);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); let n = 0, best = 1e9; P.forEach((p, i) => { const e = Math.hypot(p[0] - m.x, p[1] - m.z); if (e < best) { best = e; n = i; } });
  (F.long ||= []).push({ L, W, S, P, len, r: L.T.r, s: S[n], v: 0, t: 0, p0: W.position.clone(), q0: W.quaternion.clone(), flip: 0 }); if (far) { const q = F.long[F.long.length - 1]; q.t = ROLL; q.in = 1; q.s = Math.min(q.s, S[S.length - 1] - len); } else { sfx('rope'); sfx('creak'); } F.o.long.got(L, far ? 2 : 1);
}
const at = (q, s, o) => { const S = q.S, P = q.P; s = clamp(s, 0, S[S.length - 1] - .001); let i = 0; while (i < S.length - 2 && S[i + 1] < s) i++; const k = (s - S[i]) / Math.max(.001, S[i + 1] - S[i]); return o.set(lerp(P[i][0], P[i + 1][0], k), lerp(P[i][2], P[i + 1][2], k), lerp(P[i][1], P[i + 1][1], k)); };
const A = V3(), B = V3(), D = V3(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), ROLL = 1.7;
function tick(F, dt) {
  if (!F.long?.length) return; F.long = F.long.filter(q => {
    q.t += dt; const h = q.len / 2; if (q.t > ROLL) { q.v = Math.min(2.6, q.v + dt * 1.1); q.s += q.v * dt; }
    at(q, q.s - h, A); at(q, q.s + h, B); const bob = Math.sin(q.t * 2.1) * .025; A.y += bob; B.y -= bob;
    /* it scrapes over the stepping stones */ let la = 0, lb = 0; const ex = B.x - A.x, ez = B.z - A.z, e2 = ex * ex + ez * ez || 1; for (const [x, z, y] of F.map.steps || []) { const u = ((x - A.x) * ex + (z - A.z) * ez) / e2; if (u < -.12 || u > 1.12) continue; const v = clamp(u), n = Math.hypot(x - A.x - ex * v, z - A.z - ez * v); if (n > .5 + q.r) continue; const up = y + q.r * 1.25 - lerp(A.y, B.y, v); if (up > 0) { la = Math.max(la, up * (1.25 - v)); lb = Math.max(lb, up * (.25 + v)); } } q.la = lerp(q.la || 0, la, 1 - Math.exp(-7 * dt)); q.lb = lerp(q.lb || 0, lb, 1 - Math.exp(-7 * dt)); if (la + lb > .1 && !q.sc) { q.sc = 1; sfx('creak', .5); } else if (la + lb < .01) q.sc = 0; A.y += q.la; B.y += q.lb; D.copy(B).sub(A).normalize(); if (!q.flip) { /* the end that is closer goes first */ q.flip = V3(0, 0, 1).applyQuaternion(q.q0).dot(D) < 0 ? -1 : 1; } Q.setFromUnitVectors(Z, D.multiplyScalar(q.flip)); A.lerp(B, .5); A.y += .05 - q.r * .30; R.setFromAxisAngle(Z, Math.sin(q.t * .7) * .25); Q.multiply(R);
    if (q.t < ROLL) { const k = smooth(0, 1, q.t / ROLL), e = k * k; q.W.position.lerpVectors(q.p0, A, e); q.W.position.y = Math.max(q.W.position.y, lerp(F.H(q.W.position.x, q.W.position.z) + q.r, A.y, smooth(.75, 1, k))); q.W.quaternion.slerpQuaternions(q.q0, Q, e); R.setFromAxisAngle(Z, e * q.p0.distanceTo(A) / Math.max(.1, q.r) * .9 * (1 - smooth(.7, 1, k))); q.W.quaternion.multiply(R); }
    else { q.W.position.copy(A); q.W.quaternion.copy(Q); if (!q.in) { q.in = 1; sfx('plunge'); F.shake = .15; for (let i = 0; i < 46; i++) { const u = (Math.random() - .5) * q.len, x = A.x + D.x * u, z = A.z + D.z * u; F.dust.add(x, A.y + .15, z, (Math.random() - .5) * 2.6, 1.6 + Math.random() * 2.2, (Math.random() - .5) * 2.6, { life: .9, size: .03 + Math.random() * .05, c: [.55, .62, .66], a: .8, grav: 7 }); } } }
    if (q.s - h < q.S[q.S.length - 1] - 1 && q.t < 60) return true; q.W.traverse(o => { if (o.isMesh && !o.geometry.userData.keep) o.geometry.dispose(); }); F.scene.remove(q.W); return false;
  });
}
return { ends, ask, float, tick };
})();
const Whole = $longlog;
// ---- wilds.js
const $wilds = (() => {
// The parts of the forest behind the Heartwood each have something that no other part has. Every one of them is a file of its own, and forest.js asks here for it.
// site(reg, seed, trait) gives what is different about the map. All of this may be missing:
//   nodes(N, r) clearings that have to be there, ok(x, z, d) whether there may be one, path(x, z) moves a path, bank(x, z) how much of the hills at the rim is left, ground(x, z, raw) the height, mesh(x, z) the height that is drawn, look(A, x, z, y) what the ground is made of,
//   clear(x, z, t) whether a tree may stand there, wish(t) how much Gerda wants to mark it, stand(t) how it stands, lean(T, h) which way it leans, trees(o) more trees, dens(x, z) how much grows there, paths(M) is called once the paths are there, mayMark(t) whether Gerda may mark a tree, under more plants, fits(out, add) more places, top(x, z) the height as you see it, over(T, dx, dz, L) what is at the end of a fall, build(b, me, M), blocked(x, z) for animals
// Live is what moves and what you can do there: update(dt), use(id, i), busy, ask(), take(C) a trunk that does not come to lie on the ground, leave()






  // the six nearer parts: only a different lie of the land, and old places

const SPEC = { near: Lay, stand: Lay, mere: Lay, burnt: Lay, dark: Lay, heart: Lay, cliff: Cliffs, walks: Walks, fern: Ferns, winter: Winter, stonewood: Stone, still: Still };
return { SPEC };
})();
const { SPEC } = $wilds;

export const SIZE = 232, EDGE = 84, GN = 210; // the ground, how far you can go from the middle, the grid that knows how far the next path is
const pickW = (r, L) => { let k = r() * L.reduce((a, q) => a + q[1], 0); for (const q of L) if ((k -= q[1]) <= 0) return q; return L[L.length - 1]; };

// What makes one stretch different from the next (cuts.js has the words for it). hill, up: how steep. num: marked trees more or fewer. dens: how close the trees stand. lean: how crooked. wreck: trees that lie about already. old: how many giants. lives: animals
export const TR = { grove: { hill: .3, bare: 1, lean: .3 }, easy: { hill: .6 }, steep: { up: 3.5 }, storm: { lean: 1.7, wreck: 1 }, old: { old: 2, num: -.2 }, thick: { dens: 1.35, num: .3 }, glade: { dens: .6, num: -.15 }, brook: {}, wild: { lives: 1.6 }, rare: {} };
// ---------- the map ----------
export function chart(reg, seed, trait) {
  const R = REG[reg], r = RNG(seed * 193 + reg * 7 + 11), N = [{ x: 0, z: 76, r: 6, k: 'gate' }], E = [], used = new Set(), bare = TR[trait]?.bare, X = !bare && SPEC[R.id]?.site?.(reg, seed, trait) || null; if (bare) N.push({ x: 0, z: 46, r: 18.5 }); X?.nodes?.(N, r); for (let i = 0; i < (bare ? 0 : R.nodes); i++) { let best = null, bd = -1; for (let t = 0; t < 26; t++) { const a = r() * TAU, q = Math.sqrt(r()) * 70, x = Math.sin(a) * q, z = Math.cos(a) * q, d = Math.min(...N.map(n => Math.hypot(n.x - x, n.z - z))); if (d > bd && z < 66 && (!X?.ok || X.ok(x, z))) { bd = d; best = { x, z }; } } if (best) N.push({ ...best, r: 5 + r() * 3.5 }); }
  const D = (a, b) => Math.hypot(N[a].x - N[b].x, N[a].z - N[b].z), inn = [0], out = N.map((_, i) => i).slice(1), link = (a, b) => { const k = a < b ? a + '-' + b : b + '-' + a; if (used.has(k)) return; used.add(k); E.push([a, b]); }; while (out.length) { let b = null; for (const i of inn) for (const j of out) { const d = D(i, j) * (i === 0 && inn.length > 1 ? 1.6 : 1); if (!b || d < b.d) b = { i, j, d }; } link(b.i, b.j); N[b.j].dep = (N[b.i].dep || 0) + 1; inn.push(b.j); out.splice(out.indexOf(b.j), 1); } for (let i = 1; i < N.length; i++) { const L = N.map((_, j) => j).filter(j => j !== i && j).sort((a, b) => D(i, a) - D(i, b)); if (r() < .4 && L.length > 1) link(i, L[1]); }
  const deg = N.map((_, i) => E.filter(e => e.includes(i)).length); N.forEach((n, i) => { n.i = i; n.end = deg[i] === 1; n.far = Math.hypot(n.x, n.z - 76); });
  const G = new Float32Array(GN * GN).fill(60), C = SIZE / GN, W = []; const mark = (x, z, w) => { const m = 12, i0 = Math.floor((x + SIZE / 2) / C), j0 = Math.floor((z + SIZE / 2) / C), s = Math.ceil(m / C); for (let j = Math.max(0, j0 - s); j <= Math.min(GN - 1, j0 + s); j++) for (let i = Math.max(0, i0 - s); i <= Math.min(GN - 1, i0 + s); i++) { const d = Math.max(0, Math.hypot((i + .5) * C - SIZE / 2 - x, (j + .5) * C - SIZE / 2 - z) - w); if (d < G[j * GN + i]) G[j * GN + i] = d; } };
  for (const [a, b] of E) { const A = N[a], B = N[b], l = D(a, b), nx = (B.z - A.z) / l, nz = -(B.x - A.x) / l, k = (r() - .5) * l * .34, k2 = (r() - .5) * l * .2, n = Math.ceil(l / 1.1), P = []; for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin(t * PI) * k + Math.sin(t * TAU) * k2 + noise3(t * 5, a * 3.1, b * 1.7) * 1.4 * Math.sin(t * PI); let x = lerp(A.x, B.x, t) + nx * s, z = lerp(A.z, B.z, t) + nz * s; if (X?.path) [x, z] = X.path(x, z); P.push([x, z]); mark(x, z, .55); } W.push(P); }
  for (let z = 76; z < 100; z += 1.2) mark(Math.sin(z * .2) * .5, z, .6); for (const n of N) mark(n.x, n.z, n.r * .42);
  const far = (x, z) => { const u = clamp((x + SIZE / 2) / C - .5, 0, GN - 1.001), v = clamp((z + SIZE / 2) / C - .5, 0, GN - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GN + i; return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + GN] * (1 - a) + G[k + GN + 1] * a) * b; };
  X?.paths?.({ N, E, W, far }); const sx = seed % 97, tr = TR[trait] || {}, hl = R.hill * (tr.hill || 1) + (tr.up || 0); // hills: broad ones everywhere, small ones away from the paths, and a bank all round
  const H0 = (x, z) => { const p = far(x, z), q = Math.hypot(x, z), big = noise3(x * .016 + sx, 1.7, z * .016) * hl + noise3(x * .041, sx + 3.1, z * .041) * hl * .32 * (.35 + .65 * smooth(1, 9, p)), sm = noise3(x * .19, 5.5, z * .19 + sx) * .34 * smooth(.2, 4, p); let h = big + sm; if (R.wet) { h = h * .55 + .62 - 1.5 * smooth(.32, -.25, noise3(x * .035 + 5, sx, z * .035)) * smooth(1.5, 7, p); h = lerp(Math.max(h, .22 + .1 * noise3(x * .3, 2, z * .3)), h, smooth(.6, 3.2, p)); } const gate = smooth(14, 0, Math.hypot(x, z - 78)); return lerp(h, R.wet ? .5 : 0, gate) + 10 * (X?.bank ? X.bank(x, z) : 1) * smooth(EDGE - 6, EDGE + 26, q) * (.75 + .5 * noise3(x * .05, 9, z * .05)) * smooth(2, 9, p + (z > 60 ? -3 : 0)); };
  const B = (trait === 'brook' || R.stream && !bare) && !R.wet ? course({ N, W }, H0, seed, SIZE, GN) : null; for (const n of N) n.y = H0(n.x, n.z); const H1 = (x, z) => { let h = H0(x, z); for (const n of N) { const dx = x - n.x, dz = z - n.z, d = n.r + 3.5; if (n.i && dx * dx + dz * dz < d * d) h = lerp(h, n.y + (h - n.y) * .12, smooth(d, n.r * .75, Math.sqrt(dx * dx + dz * dz))); } if (I) { const d = Math.hypot(x - I.x, z - I.z); if (d < 13) { h = lerp(h, -1.15, smooth(12, 8.6, d)); h = lerp(h, .40 + .12 * noise3(x * .6, 3, z * .6), smooth(4.4, 2.9, d)); } } return B ? carve(B, x, z, h) : h; }, H = X?.ground ? (x, z) => X.ground(x, z, H1) : H1; if (X) { X.raw = H1; X.far = far; X.ground0 = H; } // a clearing is nearly level
  // An island in the water, for those who can walk on it: as far from every path as possible
  let I = null; if (R.wet && isle.on()) { const q = RNG(seed * 31 + 9); let bd = 12.5; for (let i = 0; i < 260; i++) { const a = q() * TAU, l = Math.sqrt(q()) * (EDGE - 17), x = Math.sin(a) * l, z = Math.cos(a) * l, d = far(x, z); if (z < 58 && d > bd) { bd = d; I = { x, z }; } } }
  const P = (x, z, y) => { const p = far(x, z), e = .6, sl = Math.hypot(H(x + e, z) - H(x - e, z), H(x, z + e) - H(x, z - e)) / (2 * e), lf = R.leaves + .55 * noise3(x * .07, 4, z * .07 + sx) * .8, w = B ? B.at(x, z)[0] : 60, A = [(1 - smooth(.3, 1.7, p)) * smooth(HALF - .2, HALF + .7, w), clamp(lf) * smooth(HALF, HALF + 1, w), Math.max(smooth(.75, 1.25, sl), (R.rocks || 0) * smooth(.1, .5, noise3(x * .06, 8, z * .06)), .8 * smooth(HALF + .7, HALF - .4, w)), R.wet ? smooth(.45, -.05, y) : smooth(HALF + 1.4, HALF, w)]; return X?.look ? X.look(A, x, z, y) : A; };
  return { N, E, W, far, H, P, R, r, isle: I, B, X, old: [], steps: [] };
}
export const isle = { on: () => false }; // circle2.js knows when there is one

// What grows in the place of a felled tree stands next to the old stump
export const beside = t => { t.x += Math.sin(t.a) * 1.0; t.z += Math.cos(t.a) * 1.0; return t; };

export class Forest extends Country {
  // o: { reg, seed, city, sk, axe, can(tree), onLogs, use, quick, fight, plants, ... } see trip() in woodland.js
  constructor(o) { super(o); this.edge = EDGE; this.K = o.sk || (() => 0); this.F = this.fell = new Felling(this, { axe: o.axe, K: this.K, tol: o.tol, can: t => t.done ? 'You have taken what you need from this one. Leave it to grow.' : o.can(t), kit: o.kit, lead: o.lead, told: o.told, onSide: o.onSide, onKnock: o.onKnock, onTop: o.onTop, onBurn: () => o.onBurn?.(), onHollow: o.onHollow, onLogs: (t, n, q, k) => o.onLogs(t, n, q, k), onCrush: t => o.onCrush?.(t), active: () => !this.beasts?.F.near && !(this.bow && this.wOn) && !this.menu && !this.spc?.busy, onDown: (t, C) => { const e = C?.land || C, a = C?.dir ?? C?.a0 ?? 0, l = t.h * .95, X = t.x + Math.sin(a) * l, Z = t.z + Math.cos(a) * l; void e; if (Math.hypot(X, Z) > EDGE - 5) (this.outs ||= []).push([t.x, t.z, X, Z]); this.beasts?.startle?.(t); this.fauna?.startle(t); o.onFell?.(t); } }); this.kick = 0; this.shake = 0; this.leafFx = []; if (this.map.B) this.scene.add(this.flow = water(this.map.B)); windOf(this); { const L = this.map.X && SPEC[this.map.R.id].Live; if (L) this.spc = new L(this, this.map.X); else if (o.spc) this.spc = o.spc(this); } /* what only this part has */ if (this.def.snow) dress(this.scene, [this.landM, this.dome, this.pic, this.spc?.iceM]); this.weather = new Sky(this, o.reg); this.wild(o); if (o.fight) { this.beasts = new Wild.Beasts(this, o.fight); Wild.armed(this); } this.things?.ready?.(this); if (o.fauna) this.fauna = new Fauna(this, o.fauna); if (o.tend) this.tend = new Tend(this, o.tend); o.people?.(this); }
  // What the fighting needs to know about a place (beasts.js and fight.js were made for the mine)
  wild(o) { this.L = { under: 1, pow: o.pow || 1, eq: o.eq || 0, ore: [], gems: o.gems || [], ct: o.ct || [1, 4] }; this.sparks = this.fx; this.finds = { L: [], near: () => false, seals: [] }; this.nF = 1; this.start = V3(0, 0, 77); this.startYaw = 0; this.close = 9; const C = this.cells = new Map(); for (const t of this.trees) { const k = Math.floor(t.x / 4) + ',' + Math.floor(t.z / 4); let L = C.get(k); if (!L) C.set(k, L = []); L.push(t); } }
  light(force) { super.light(force); this.weather?.shade(); }
  floor(x, z) { let y = super.floor(x, z); const W = this.def.water; if (this.map?.B) for (const q of this.map.steps) if ((q[0] - x) ** 2 + (q[1] - z) ** 2 < .3) y = Math.max(y, q[2]); return this.ice && W ? Math.max(y, W.y + .02) : y; } // with Frozen ground you walk on top of the water
  stand(x, z, y) { return this.spc?.deck?.(x, z, y ?? this.w.pos.y) ?? this.floor(x, z); } // what you stand on: in the High Walks that can be a deck high above the ground
  top(x, z) { return this.map?.X?.fine?.(x, z) ? this.H(x, z) : super.top(x, z); }
  // How deep inside a trunk or in the water: below zero is free
  /* a trunk that has come down over the edge: beside it you can go further out */
  past(x, z) { for (const q of this.outs || []) { const dx = q[2] - q[0], dz = q[3] - q[1], k = clamp(((x - q[0]) * dx + (z - q[1]) * dz) / (dx * dx + dz * dz || 1)); if (Math.hypot(q[0] + dx * k - x, q[1] + dz * k - z) < 3.4) return true; } return false; }
  d(x, y, z) { if (Math.hypot(x, z) > EDGE - 2 && !this.past(x, z) || this.map.X?.blocked?.(x, z)) return 1; const W = this.def.water; if (W && !this.ice && this.H(x, z) < W.y - .5) return 1; let b = 2.5; const i = Math.floor(x / 4), j = Math.floor(z / 4); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const L = this.cells.get((i + a) + ',' + (j + c)); if (L) for (const t of L) if (!t.gone) b = Math.min(b, Math.hypot(t.x - x, t.z - z) - t.r * 1.1); } return -b; }
  floorY(x, y, z) { return this.floor(x, z); } depth(p) { return clamp(Math.hypot(p.x, p.z - 77) / 150); } nugget() { }
  gemFor(f, g) { return Mine.prototype.gemFor.call({ L: this.L, K: this.K, r: this.r, o: {}, big: () => 1 }, f, g); } gemBody(G, k) { return Mine.prototype.gemBody.call(this, G, k); } popGem(G, p, w) { Wild.gemOut(this, G, p, w); }
  axeOut() { return !!this.beasts && (!this.vWpn || this.bow && !this.wOn) && (this.beasts.F.near || this.t < (this.wT || 0)); }
  make(o) {
    const tr = this.trait = TR[o.trait] || {}, M = this.map = chart(o.reg, o.seed, o.trait), R = M.R, r = RNG((o.vis || o.seed) * 7 + 5), T = [], all = [], F = [], c = 3.7, gone = o.gone || {}, fit = this.fit = Fit.plan(M, o, r); o.lean ??= tr.lean; this.stumps = []; const clear = (x, z, d) => M.N.some(n => Math.hypot(n.x - x, n.z - z) < n.r + d) || fit.some(f => Math.hypot(f.x - x, f.z - z) < f.r + d);
    // every square of the ground has its own dice, so that a tree is the same one on every visit, whatever stands in the clearings this time
    for (let j = 0, z = -EDGE; z < EDGE + 4; z += c, j++) for (let i = 0, x = -EDGE; x < EDGE; x += c, i++) { const id = j * 64 + i, r = RNG(o.seed * 4099 + id * 7919), a = r(), b = r(), q = r(), px = x + a * c, pz = z + b * c, d = Math.hypot(px, pz); if (d > EDGE - 1) continue; const p = M.far(px, pz), thick = R.dens * (tr.dens || 1) * (.55 + .9 * smooth(-.35, .4, noise3(px * .045, 2, pz * .045 + o.seed))) * (d > EDGE - 11 ? 1.9 : 1); if (q > thick || p < 1.55 || M.B && M.B.at(px, pz)[0] < HALF + 1 || M.X?.clear && !M.X.clear(px, pz)) continue; const [k, , s0, s1] = pickW(r, R.trees), s = lerp(s0, s1, r()); if (k === 'giant' && (p < 4 || all.some(t => Math.hypot(t.x - px, t.z - pz) < 5))) continue; if (R.wet && M.H(px, pz) < (k === 'willow' || k === 'alder' ? -.45 : .1)) continue; const t = { id, k, x: px, z: pz, s, a: r() * TAU }, g = gone[id]; M.X?.stand?.(t); all.push(t); if (clear(px, pz, .4)) continue; if (g) { if (g.s < .5) M.old.push({ id, k, x: px, z: pz, a: t.a, s, r: treeShape(k, 0).r * s, days: g.days, own: g.own, g }); if (g.s <= 0) continue; beside(t); t.s *= g.s; t.young = g.s; } T.push(t); }
    // the ones with a ring of paint: near the paths, not next to each other, and more of the good ones further in
    /* only a tree that you can get at from two opposite sides, with dry feet, is ever marked */
    const wet = R.water ? R.water.y - .42 : -99, rad = t => treeShape(t.k, 0).r * t.s, foot = (t, a) => { const l = 1.25 + rad(t), x = t.x + Math.sin(a) * l, z = t.z + Math.cos(a) * l; return Math.hypot(x, z) < EDGE - 2.6 && M.H(x, z) > wet && !M.X?.blocked?.(x, z) && !T.some(q => q !== t && Math.abs(q.x - x) < 1.2 && Math.abs(q.z - z) < 1.2 && Math.hypot(q.x - x, q.z - z) < rad(q) * 1.1 + .34); }, room = t => { let n = 0; for (let i = 0; i < 6 && n < 2; i++) { const a = i / 6 * PI; if (foot(t, a) && foot(t, a + PI)) n++; } return n > 1; };
    const mk = this.marked = [], fits = t => !(t.young < .8) && R.marks.some(m => m[0] === t.k) && (M.X?.mayMark?.(t) ?? true) && room(t), old = tr.old || (o.old ? 1 : 0);
    if (old) { /* some of them are far older than the rest, and nothing has ever grown right next to them */ for (const [t] of T.filter(t => fits(t) && !t.young && t.k !== 'willow' && Math.hypot(t.x, t.z - 77) > 24 && !clear(t.x, t.z, 1.6) && (M.X?.roomy?.(t) ?? true)).map(t => [t, M.far(t.x, t.z), hash(t.id, 91, o.seed)]).filter(q => q[1] > 2.6 && q[1] < 8.5).sort((a, b) => a[2] - b[2])) { if (mk.length >= old) break; if (mk.some(q => Math.hypot(q.x - t.x, q.z - t.z) < 18)) continue; t.mk = 1; t.s *= 1.685; t.big = 1; mk.push(t); for (let i = T.length - 1; i >= 0; i--) if (!T[i].mk && Math.hypot(T[i].x - t.x, T[i].z - t.z) < 4.4) T.splice(i, 1); } this.old = mk[0]; }
    const L = T.filter(t => !t.mk && fits(t)).map(t => [t, M.far(t.x, t.z), r() * (M.X?.wish?.(t) ?? 1)]).filter(q => q[1] < 8.5).sort((a, b) => a[2] - b[2]), want = tr.bare ? 0 : Math.min(R.most || 99, Math.round(R.num * (1 + (o.more || 0) + (tr.num || 0)))); for (const pass of [7, 4.5]) for (const [t, p] of L) { if (mk.length >= want) break; if (t.mk || mk.some(q => Math.hypot(q.x - t.x, q.z - t.z) < pass) || p < 1.7) continue; if (r() > (R.marks.find(m => m[0] === t.k)[1]) / 5) continue; t.mk = 1; t.s *= 1.04; mk.push(t); }
    const own = M.X?.trees?.(o) || []; if (own.length) for (let i = T.length; i--;) if (own.some(t => Math.hypot(t.x - T[i].x, t.z - T[i].z) < 2.6)) { const [q] = T.splice(i, 1), j = mk.indexOf(q); if (j >= 0) mk.splice(j, 1); if (this.old === q) this.old = mk.find(t => t.big); } /* room for them */
    for (const t of own) { M.X.stand?.(t); T.push(t); if (!(t.young < .8) && !t.no) { t.mk = 1; mk.push(t); } }
    for (const t of o.extra?.(M) || []) { for (let i = T.length; i--;) if (Math.hypot(t.x - T[i].x, t.z - T[i].z) < 3.4) { const [q] = T.splice(i, 1), j = mk.indexOf(q); if (j >= 0) mk.splice(j, 1); } T.push(t); t.mk = 1; mk.push(t); } // one that doesn't belong here (stilltale.js)
    for (const t of o.own || []) { const q = { ...t }; T.push(q); if (q.ripe) { q.mk = 1; mk.push(q); } } // what you have planted in your own grove
    for (let i = 0, r = RNG(o.seed * 3 + 1); i < (light() ? 300 : 460); i++) { const a = r() * TAU, d = EDGE + 1 + Math.pow(r(), .8) * 27, k = pickW(r, R.trees.filter(q => q[0] !== 'giant')), x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 3 && z > 0 || M.B && M.B.at(x, z)[0] < HALF + 1 || M.X?.clear && !M.X.clear(x, z)) continue; F.push({ k: k[0], x, z, s: lerp(k[2], k[3], r()) * 1.1, a: r() * TAU }); }
    if (M.X?.stand) for (const t of F) M.X.stand(t); if (M.X?.lamps) fit.lamps.splice(1, 0, ...M.X.lamps()); return { size: SIZE, seg: 168, H: M.H, Hm: M.X?.mesh, lean: M.X?.side ? -M.X.side : 1, P: M.P, ground: R.ground, snow: R.snow, trees: T, far: F, under: M.X?.under ? [...(M.X.only ? R.under.map(M.X.only) : R.under), ...M.X.under] : R.under, still: 1, gone: (x, z) => flat(this, x, z) || !!this.spc?.bare?.(x, z), dens: (x, z) => { if (M.B && M.B.at(x, z)[0] < HALF + .1) return 0; const p = M.far(x, z); if (p < 9) { for (const t of mk) { const dx = x - t.x, dz = z - t.z; if (dx * dx + dz * dz < 2.6) return .06; } for (const f of fit) { const dx = x - f.x, dz = z - f.z; if (dx * dx + dz * dz < f.r * f.r) return 0; } for (const q of this.picks || []) { const dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz < .5) return 0; } } const g0 = M.X?.dens ? M.X.dens(x, z, p) : 1; return g0 * R.grow * Math.max(smooth(.5, 1.7, p), M.X?.lawn?.(x, z) || 0) * (1 - .6 * smooth(EDGE + 2, EDGE + 14, Math.hypot(x, z))); }, water: R.water, wade: M.B ? (x, z) => M.B.at(x, z)[0] < HALF && !M.steps.some(q => (q[0] - x) ** 2 + (q[1] - z) ** 2 < .3) : null, fog: R.fog, fogH: R.fogH, fogC: R.fogC, sunK: R.sunK, hemiAdd: R.hemiAdd, hemiK: R.hemiK, envK: R.envK, dark: R.dark, mood: R.mood, lamps: fit.lamps, area: M.X?.song?.(this.o.still) || R.music, at: { start: [0, 77, 0] }, build: (b, me) => { b.dry = !!R.ground.sand; Fit.build(b, me, fit, M); M.X?.build?.(b, me, M); }, bound: p => { if (this.spc?.bound?.(p)) return; if (this.outs && this.past(p.x, p.z)) return; const d = Math.hypot(p.x, p.z); if (d > EDGE && !(Math.abs(p.x) < 2 && p.z > 0)) { p.x *= EDGE / d; p.z *= EDGE / d; } if (p.z > 82) p.z = 82; } };
  }
  forest() { super.forest(); this.marked.forEach((t, i) => { t.mi = i; read(this, t, this.o); this.scene.add(t.paint = painted(t)); }); } // the rings of paint
  extra() { return this.spc?.busy ? this.spc.ask() : this.spc?.near?.() || this.fell.X.ask(this.fell.at) || Whole.ask(this); } // what else there is to do at the tree in front of you
  drop(t) { super.drop(t); if (t.paint) t.paint.visible = false; }
  regrowth(t, g) { this.o.onBack?.(t); this.stumps = this.stumps.filter(q => q !== g); this.scene.remove(g); if (t.paint) t.paint.visible = true; } // a tree that has grown again (cast5.js)
  enter(from) { super.enter(from); if (!from) { this.w.yaw = 0; } }
  // what comes down from a tree in the Winter Wood is snow
  powder(t, n, C) { const d = .3 + .7 * (1 - this.nightK); for (let i = 0; i < n * (light() ? .7 : 1.6); i++) { let x, y, z; if (C) { const v = V3((Math.random() - .5) * 3, C.Q.H * (.35 + Math.random() * .6), (Math.random() - .5) * 3); C.g.localToWorld(v); ({ x, y, z } = v); } else { x = t.x + (Math.random() - .5) * 3; y = t.y + t.h * (.25 + Math.random() * .4); z = t.z + (Math.random() - .5) * 3; } this.dust.add(x, y, z, (Math.random() - .5) * .6, -.6 - Math.random(), (Math.random() - .5) * .6, { life: 1.4 + Math.random() * 1.4, size: .05 + Math.random() * .10, size1: .3, c: [.76 * d, .82 * d, .89 * d], a: .45, grav: 1.8, drag: .7 }); } }
  leafFall(t, n, C) { if (this.def.snow) return this.powder(t, n, C); const c = TREE[t.k].tint, g = [.10, .13, .05]; for (let i = 0; i < n * (light() ? .5 : 1); i++) { let x, y, z; if (C) { const k = .35 + Math.random() * .6, v = V3(0, C.Q.H * k, 0).add(V3((Math.random() - .5) * 3, 0, (Math.random() - .5) * 3)); C.g.localToWorld(v); ({ x, y, z } = v); } else { x = t.x + (Math.random() - .5) * 4; y = t.y + t.h * (.35 + Math.random() * .4); z = t.z + (Math.random() - .5) * 4; } const v = .8 + Math.random() * .6; this.dust.add(x, y, z, (Math.random() - .5) * .8, -.4, (Math.random() - .5) * .8, { life: 2.4 + Math.random() * 2.4, size: .05 + Math.random() * .045, c: [g[0] * c[0] * 2.6 * v, g[1] * c[1] * 2.6 * v, g[2] * c[2] * 2.6 * v], a: .95, grav: .5, drag: .9 }); } }
  before(dt) { this.beasts?.F.before(dt); this.speed = (this.held ?? 1) * (this.o.quick || 1) * (this.spc?.slow ?? 1); if (this.chill > 0) { this.chill -= dt; this.speed *= .60; if (Math.random() < dt * 12) { const c = this.camera, d = V3((Math.random() - .5) * .9, -.35, -.8).applyMatrix4(c.matrixWorld); this.fx.add(d.x, d.y, d.z, 0, .25, 0, { life: .8, size: .008, c: [2, 2.8, 3.6], a: .8 }); } } }
  live(dt) {
    this.fell.update(dt); Whole.tick(this, dt); this.weather.update(dt); this.spc?.update(dt); this.fauna?.update(dt); this.tend?.update(dt); if (this.map.B && (this.bT = (this.bT || 0) - dt) < 0) { this.bT = .25; const p = this.w.pos; loop('water', 2.2 * smooth(17, 2, this.map.B.at(p.x, p.z)[0])); } if (this.beasts) { Wild.swing(this, dt); this.beasts.update(dt); this.beasts.F.update(dt); } Wild.flyTo(this, dt); this.things?.update?.(dt, this); const c = this.camera; if (this.kick > .001) { this.kick = damp(this.kick, 0, 10, dt); c.rotation.x += this.kick * .02; } if (this.shake > .001) { this.shake = damp(this.shake, 0, 4, dt); c.position.y += Math.sin(this.t * 50) * this.shake * .05; c.rotation.z += Math.sin(this.t * 43) * this.shake * .012; } this.motes(dt); this.o.tick?.(dt, this);
  }
  // light dust between the trees by day, glow-worms by night
  motes(dt) { const n = this.nightK, p = this.w.pos; if (this.weather.k === 'still') { /* specks that hang in the air and stay there */ if (Math.random() < dt * (light() ? 4 : 10)) { const a = Math.random() * TAU, d = 1.5 + Math.random() * 10, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; this.fx.add(x, this.H(x, z) + .3 + Math.random() * 2.3, z, 0, 0, 0, { life: 7, size: .010, c: n > .5 ? [.5, .55, .7] : [.9, .88, .86], a: .42, fadeIn: 1.4 }); } return; } if (this.def.snow) { /* ice in the air, on a clear day */ if (n < .5 && this.weather.grey < .3 && Math.random() < dt * (light() ? 7 : 18)) { const a = Math.random() * TAU, d = 1.5 + Math.random() * 7, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; this.fx.add(x, this.H(x, z) + .5 + Math.random() * 2.4, z, .05, -.12, .03, { life: 1.6 + Math.random(), size: .006 + Math.random() * .006, c: [2.4, 2.8, 3.4], a: .9, fadeIn: .4 }); } return; } if (Math.random() < dt * (light() ? 4 : 9)) { const a = Math.random() * TAU, d = 2 + Math.random() * 12, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = this.H(x, z) + .4 + Math.random() * 2.2; if (n > .5) this.fx.add(x, y, z, (Math.random() - .5) * .5, (Math.random() - .3) * .3, (Math.random() - .5) * .5, { life: 2.5 + Math.random() * 2, size: .03, c: [.7, 1.5, .4], a: .9, fadeIn: .4 }); else this.fx.add(x, y, z, Math.sin(windOf(this).a) * (.06 + .4 * this.wind.k), .03, Math.cos(this.wind.a) * (.06 + .4 * this.wind.k), { life: 4, size: .012, c: [.9, .8, .5], a: .35, fadeIn: 1 }); } }
  busyHands() { return !!this.spc?.busy || (this.fell.busy || !!this.fell.X.up) && !this.beasts?.F.near; }
  armed() { return !!this.beasts?.F.near || !!(this.bow && this.wOn); }
  leave() { super.leave(); this.spc?.leave?.(); this.fell.X.leave(); if (this.xb) Bow.leave(this); this.beasts?.F.leave(); }
}
void hash; void hud; void input; void MATS;
