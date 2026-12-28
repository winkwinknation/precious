// Everything at a tree that is not the axe: the long saw, wedges, the hook, climbing, resin, bark, rods, and listening to the trunk. felling.js asks this file.
import { THREE, V3, PI, TAU, clamp, lerp, smooth, damp, input } from './core.js';
import { WOOD } from './timber.js';
import { hud, toast } from './ui.js';
import { sfx } from './audio.js';
import { light, mat } from './tex.js';
import { hand, aim as aimHands, inHand } from './hands.js';
import { itemGroup, m2 } from './designs.js';
import { alloy } from './metal.js';
import { ang, goes, way, words, Lane, Chart } from './treeread.js';

const HM = .74, RESIN = 26; // how many seconds a cup takes to fill
const wedgeGeo = () => { if (wedgeGeo.g) return wedgeGeo.g; const g = new THREE.BoxGeometry(.075, .05, .26), P = g.attributes.position; for (let i = 0; i < P.count; i++) if (P.getZ(i) < 0) { P.setY(i, P.getY(i) * .08); P.setX(i, P.getX(i) * .9); } g.computeVertexNormals(); g.userData.keep = 1; return wedgeGeo.g = g; };

export class Work {
  // N: the Felling that this belongs to. N.o.kit: { longsaw: { it, hard, pow }, wedges, loghook, irons, bknife }. N.o.lead: how much of all this you have been shown: 0 nothing, 1 what is in the way, 2 where it leans as well
  constructor(N) { this.N = N; this.F = N.F; this.run = 0; this.cups = []; this.lane = new Lane(N.F); this.chart = new Chart(); }
  get kit() { return this.N.o.kit || {}; } get lead() { return this.N.o.lead || 0; }
  has(k) { return this.kit[k] || null; }
  // Told once in a lifetime, and in a few words after that
  tell(k, long, short = '', kind = '', ms) { const T = this.N.o.told || (this.told ||= {}); if (!T[k]) { T[k] = 1; toast(long, kind, ms || Math.min(11000, 3200 + long.length * 42)); } else if (short) toast(short, kind, 3200); }

  // ---------- which tool ----------
  canSaw(k) { const s = this.has('longsaw'); return !!s && s.hard >= WOOD[k].hard - .001; }
  // The saw is for the cut from behind and for cutting a trunk up. The notch is always a matter for the axe
  get sawing() { const N = this.N, f = N.at; if (!f || this.axeOnly) return false; if (f.L) return this.canSaw(f.L.T.k) && f.L.r > .11; const C = f.T && N.cur?.T === f.T ? N.cur : null; return !!C && C.st === 1 && !C.wg && C.T.r > .13 && this.canSaw(f.T.k); }
  get two() { return !!this.has('longsaw'); }
  get hooking() { return !!this.N.at?.H && !!this.has('loghook'); }
  sawPow(r) { const s = this.has('longsaw'); return 1.42 * s.pow * (1 + .55 * clamp(r - .25, 0, .8)) * (1 + .09 * Math.min(5, this.run)) * (1 + .1 * (this.N.o.K?.('longpull') || 0)); }
  // Did this stroke follow the last one in good time?
  beat(good) { const t = this.F.t; this.run = good > .8 && t - (this.rt ?? -9) < 2.1 ? this.run + 1 : good > .8 ? 1 : 0; this.rt = t; }

  // ---------- the tools in your hands ----------
  model(k, up) { const M = this.M ||= {}, id = k + (up ? 1 : ''); if (M[id]) return M[id]; const it = this.has(k).it, G = new THREE.Group(), m = inHand(itemGroup(it, {})); m.scale.multiplyScalar(1 / 8); G.add(m); let H; if (k === 'longsaw') { m.rotation.z = PI / 2; m.position.x = .5625; /* it lies along x, teeth down, one handle in front of you */ H = up ? [hand('r', G, [.595, .045, 0], [.7, -.8, -1]), hand('l', G, [.595, -.075, 0], [.3, -.8, -1])] : [hand('r', G, [.595, .045, 0], [.5, -.62, .5]), hand('l', G, [.595, -.075, 0], [-.4, -.7, .55])]; } else { m.position.y = .06; H = [hand('r', G, [0, -.05, 0], [.42, -.5, .06]), hand('l', G, [0, -.32, 0], [-.2, -.6, .04])]; } this.F.camera.add(G); G.traverse(e => { e.castShadow = e.receiveShadow = false; e.frustumCulled = false; }); G.visible = false; if (up) for (const h of H) { /* it is a long way from there to your shoulder */ const a = h.f.ax.clone().normalize(), L = 1.5, e = [a.x, a.y, a.z], R = [0, 1, 2].map(i => [0, 1, 2].map(j => (i === j ? 1 : 0) + L * e[i] * e[j])), S = h.arm.children[1], P = S.geometry.attributes.position; let s0 = 9; for (let i = 0; i < P.count; i++) s0 = Math.min(s0, P.getX(i) * e[0] + P.getY(i) * e[1] + P.getZ(i) * e[2]); /* it grows from the cuff outwards, so that it stays on the glove */ S.matrixAutoUpdate = false; S.matrix.set(...R[0], -L * s0 * e[0], ...R[1], -L * s0 * e[1], ...R[2], -L * s0 * e[2], 0, 0, 0, 1); } return M[id] = { G, H, a: 0 }; }
  // The saw lies in the cut and moves with your pull. It is placed in the world and not in front of your eyes
  poses(dt) {
    const N = this.N, F = this.F, c = F.camera, f = N.at; if (this.two) { const on = this.sawing, up = on ? !f.L : !!this.sUp; if (this.sUp !== up && this.sUp !== undefined) { const o = this.model('longsaw', this.sUp); o.a = 0; o.G.visible = false; } this.sUp = up; const S = this.model('longsaw', up); S.a = damp(S.a, on ? 1 : 0, 12, dt); S.G.visible = S.a > .04; if (on) { const pull = N.on ? Math.min(1, N.ch / this.rate) : 0; this.ph = damp(this.ph || 0, N.on ? pull : 0, N.on ? 30 : 13, dt); const X = this._x ||= V3(), Y = this._y ||= V3(), Z = this._z ||= V3(), p = this._p ||= V3(), R = this._m ||= new THREE.Matrix4();
        if (f.L) { /* across a trunk on the ground, teeth down, towards you */ const m = f.m, A = c.position; X.set(A.x - m.p.x, 0, A.z - m.p.z).normalize(); Y.set(0, 1, 0); p.copy(m.p); p.y += m.r * f.L.T.s * (1 - 2 * clamp(1 - m.hp)) + .055; p.addScaledVector(X, -.12 + .34 * this.ph); }
        else { /* level, in the cut behind the tree, the teeth away from you */ const C = N.cur, T = C.T, a = C.face + PI; Y.set(Math.sin(a), 0, Math.cos(a)); X.set(Math.cos(a), 0, -Math.sin(a)); if (X.dot(this._r ||= V3().set(1, 0, 0).applyQuaternion(c.quaternion)) < 0) X.negate(); this._r = null; p.set(T.x + (T.tx || 0) * .8, T.y + HM + .05, T.z + (T.tz || 0) * .8).addScaledVector(Y, C.R * T.s - C.d2 * T.s + .055).addScaledVector(X, -.10 + .34 * this.ph); }
        Z.crossVectors(X, Y); R.makeBasis(X, Y, Z).setPosition(p); c.updateMatrixWorld(true); R.premultiply(c.matrixWorldInverse.copy(c.matrixWorld).invert()); R.decompose(S.G.position, S.G.quaternion, this._s ||= V3()); } S.G.position.y -= on ? 0 : dt * 1.5; if (S.G.visible) { if (up) { S.G.updateMatrix(); S.H.forEach((h, i) => { h.e.set(.595, h.g.position.y, 0).applyMatrix4(S.G.matrix); h.e.x += i ? -.10 : .10; h.e.y -= .46; h.e.z += .20; }); } aimHands(S.H, c); } }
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
  line(T, C) { const s = this.line0(T, C), g = this.F.gale; return g && this.lead ? `${s}. ${g.say(this.N.o.K?.('gusts') || this.N.o.gusts)}` : s; }
  line0(T, C) { if (!this.lead || !this.G) return ''; const W = C?.st || this.N.o.K?.('plumb') || this.lead < 2 ? this.real : this.plain, G = this.G; if (W.k === 'wall') return '. There is no room for it on that side'; if (this.lead > 1 && G.against && !this.has('wedges') && !T.rope) return '. It wants to fall the other way'; if (W.k === 'sea') return W.full ? '. It would go over the edge, and the boat is full' : '. It would go over the edge'; if (W.k === 'hang') return `. It would catch on the ${WOOD[W.t.k]?.n.toLowerCase() || 'tree'} there`; if (W.k === 'hard') return W.fit ? '. Something is standing in the way' : '. It would come down on stone'; return this.lead > 1 && G.fwd && !C?.st ? '. It leans this way, so cut the notch deeper' : ''; }

  // ---------- each kind of wood has a way of its own ----------
  // Called with every blow. Returns how much of it goes into the wood
  own(T, C, good) {
    const F = this.F, k = T.k; if (k === 'ember') { C.heat = (C.heat || 0) + (this.sawing ? .16 : .27) * (F.weather?.rain > .5 ? .55 : 1); if (C.heat > 1) { C.heat = .72; F.shake = Math.max(F.shake || 0, .4); sfx('ignite'); for (let i = 0; i < 26; i++) { const a = Math.random() * TAU; F.fx.add(T.x + Math.sin(a) * T.r, T.y + HM, T.z + Math.cos(a) * T.r, Math.sin(a) * 3, 1 + Math.random() * 3, Math.cos(a) * 3, { life: .8, size: .03, c: [6, 2, .4], a: 1, grav: 6 }); } this.N.o.onBurn?.(); C.sum -= .5; this.tell('ember2', 'Emberwood gets hotter with every blow, and now it has spat fire at you. Wait until the glow in the cut has gone, and then go on.', 'It was too hot. Let it cool down.', 'bad'); return .25; } if (C.heat > .55) this.tell('ember', 'The cut is starting to glow. Emberwood gets hot when you work on it. Stop now and then and let it cool.'); }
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
  tap(C, good) { const w = C.wg; w.n += .35 + .75 * good; sfx('wedge', 300 + 240 * clamp(w.n / w.need)); this.F.kick = .3; this.drive(C); if (Math.random() < .5) sfx('creak'); return w.n >= w.need; }

  // ---------- a tree that hangs in another one ----------
  // The place where you work on it: a little way up the trunk from the stump
  hold(C) { return C.piv.localToWorld((this._h ||= V3()).set(0, .62, 0)); }
  loose(C, good) { const h = C.hung, K = this.has('loghook'), T = C.T; if (K) { h.hook = 1; h.wk += (.12 + .24 * good) * K.pow / (.55 + T.r * 1.3); h.turn = (h.turn || 0) + .10; C.g.rotateY(.07); sfx('creak'); sfx('knock'); } else { h.wk += (.05 + .11 * good) * this.N.o.axe.pow / (.6 + T.r * 1.5); sfx(good > .55 ? 'chop' : 'chop0', .8); this.N.chips(this.hold(C), Math.random() * TAU, WOOD[T.k], 9); } this.F.kick = .3; this.F.leafFall?.(T, 5); return h.wk >= 1; }

  // ---------- one more thing to do at a tree ----------
  ask(f) {
    const N = this.N, F = this.F; if (this.up) return this.up.k < 1 ? null : this.high(); if (N.falling || !f) return null; const T = f.T, L = f.L, C = T && N.cur?.T === T ? N.cur : null;
    if (L && L.T.k === 'birch' && !L.peel && !L.got && this.has('bknife')) return { t: 'Peel off the bark', go: () => this.peel(L) };
    if (!T || C) return null; if (T.cup) { const c = T.cup; return F.t - c.t > RESIN ? { t: 'Take the resin', go: () => this.takeCup(T) } : null; }
    if (!T.tapped && (T.k === 'pine' || T.k === 'larch') && this.has('bknife')) return { t: 'Open the bark for resin', go: () => this.tapTree(T, f.h.a) }; if (T.k === 'willow' && !T.rods && this.has('bknife')) return { t: 'Cut the young rods and leave the tree', go: () => this.rods(T) };
    if (!T.kn && this.lead > 1) return { t: 'Knock on it', go: () => this.knock(T) }; if (this.has('irons') && !T.climbed && T.h > 7) return { t: 'Climb up', go: () => this.climb(T, f.h.a) }; return null;
  }
  // The sound tells you what is inside
  knock(T) { T.kn = 1; const F = this.F; sfx('hollow', T.rot ? 1 : T.fig ? .02 : .32); setTimeout(() => F.scene && sfx('hollow', T.rot ? .95 : T.fig ? 0 : .3), 260); const w = words(F, T, F.w.yaw); if (T.rot) { this.tell('rot', `It sounds hollow. The middle has rotted away, so there is less wood in it, but something may be living or hidden in there. ${w}`, `It sounds hollow. ${w}`); this.N.o.onKnock?.(T); } else if (T.fig) { this.tell('fig', `It rings, clear and high. There is rare grain in this one: ${WOOD[T.fig].n.toLowerCase()}. It only stays whole if you cut carefully and the tree comes down well. ${w}`, `It rings. That is ${WOOD[T.fig].n.toLowerCase()}. ${w}`, 'good'); this.N.o.onKnock?.(T); } else this.tell('sound', `It sounds firm, all the way through. ${w}`, `Firm all the way through. ${w}`); }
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
void light; void hud; void ang; void input;