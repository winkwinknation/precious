// A bow of wood in your hands: you hold the button to draw it, and let go to shoot. What the arrow does afterwards is in xbow.js, because a bolt does the same.
// Which wood it is made of decides how hard it hits: not how hard the wood is, but how well it bends and comes back.
import { THREE, V3, PI, clamp, lerp, damp, smooth, input } from './core.js';
import { JOINS, wparts } from './joins.js';
import { WOOD } from './timber.js';
import { hand, inHand } from './hands.js';
import { lathe } from './shapes.js';
import { sfx } from './audio.js';

// on the same scale as the hardness of the metals (blowOf in arms.js)
const SPRING = { pine: .40, birch: .52, alder: .46, willow: .48, ash: 1.05, oak: .80, cherry: .74, bogoak: .85, larch: .98, ember: 1.0, yew: 1.72, holly: 1.18, walnut: 1.20, moon: 1.60, crown: 1.62, seapine: 1.28, cedar: 1.38, iron: 1.95, king: 1.84, frost: 2.16, rime: 2.24 };
export const springOf = k => { const D = WOOD[k]; if (!D || D.pal) return .3; return SPRING[k] ?? (SPRING[D.of] ? SPRING[D.of] * 1.04 : (D.hard || .6) * .92); };
export const SAYS = v => v < .6 ? 'It bends, but it doesn\u2019t come back very fast' : v < .95 ? 'It will do for a start' : v < 1.3 ? 'A good wood for a bow' : v < 1.8 ? 'A very good wood for a bow' : 'There is hardly a better wood for a bow';
// dmg, shot: as with the crossbow. wind: how long you need to draw it
export const BOWS = { wdlongbow: { dmg: .98, spd: .5, reach: 24, shell: 1.05, stun: 1, two: 1, bow: 1, long: 1, shot: 1.55, wind: 1.05, id: 'wdlongbow' }, wdrecurve: { dmg: 1.08, spd: .5, reach: 24, shell: 1.12, stun: 1.05, two: 1, bow: 1, long: 1, shot: 1.5, wind: .86, id: 'wdrecurve' } };
export const isBow = d => !!BOWS[d];
export const powOf = it => it.wi && JOINS[it.design]?.two ? springOf(it.wd) * .68 + springOf(it.wi) * .32 : springOf(it.wd);
export const blowOfBow = it => 19 * Math.pow(powOf(it), .62) * (.6 + .5 * clamp(it.q)) * BOWS[it.design].dmg;
export const linesOf = it => { const W = BOWS[it.design], n = v => String(Math.round(v * 10) / 10); return [['An arrow hits for', n(blowOfBow(it) * W.shot)], ['Drawn in', `${n(W.wind)} seconds`], ['Aim', it.q > .88 ? 'Very steady' : it.q > .7 ? 'Steady' : it.q > .5 ? 'A little shaky' : 'Shaky'], ['The wood', SAYS(powOf(it))], ['Needs', 'Both hands, and arrows']]; };

// ---------- the arrow. The tip looks along +z, and it is as far in front of the middle as that of a bolt ----------
let AG = null, AM = null;
export const arrowMat = () => AM ||= Object.assign(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .6, metalness: .1, side: THREE.DoubleSide }), { userData: { keep: 1 } });
export function arrowGeo() {
  if (AG) return AG; const P = [], N = [], C = [], put = (g, c, m) => { const h = (g.index ? g.toNonIndexed() : g.clone()); if (m) h.applyMatrix4(m); P.push(...h.attributes.position.array); N.push(...h.attributes.normal.array); for (let i = 0; i < h.attributes.position.count; i++) C.push(...c); }, rx = new THREE.Matrix4().makeRotationX(PI / 2);
  put(new THREE.CylinderGeometry(.0036, .0036, .66, 7).translate(0, -.20, 0), [.62, .44, .25], rx); put(lathe([[.0036, .118], [.0068, .128], [.0012, .168], [0, .170]], 8), [.42, .43, .45], rx); put(new THREE.CylinderGeometry(.0046, .0044, .016, 7).translate(0, -.528, 0), [.14, .10, .08], rx);
  for (let i = 0; i < 3; i++) { const a = i / 3 * PI * 2 + PI / 2, c = Math.cos(a), s = Math.sin(a), q = (r, z) => [c * r, s * r, z], A = q(.003, -.505), B = q(.0165, -.500), D = q(.0125, -.425), E = q(.003, -.400), nn = [-s, c, 0]; for (const t of [[A, B, D], [A, D, E]]) for (const v of t) { P.push(...v); N.push(...nn); C.push(...(i ? [.82, .78, .70] : [.62, .16, .12])); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.userData.keep = 1; return AG = g;
}

// ---------- in your hands ----------
const K = .60, UP = V3(0, 1, 0), A = V3(), B = V3(), D = V3();
//      where the string leaves the bow, top and bottom, and where it lies when nobody pulls
const STR = { wdlongbow: [[1.800, -.006], [.018, -.006]], wdrecurve: [[1.292, -.012], [.128, -.012]] }, GRIP = { wdlongbow: [.91, .177], wdrecurve: [.71, .108] };
const lay = (m, a, b, r) => { D.copy(b).sub(a); m.position.copy(a).addScaledVector(D, .5); m.scale.set(r, D.length(), r); m.quaternion.setFromUnitVectors(UP, D.normalize()); };
export function hold(m, P, g, X) { // g: the piece itself. The bow looks away from you, so the whole of it is turned round
  const id = m.o.fight.arms.w.design, W = wparts(id), G = GRIP[id], s = K / W.U, at = (y, z) => V3(0, (y - G[0]) * K, -(z - G[1]) * K), T = new THREE.Group(); P.add(T);
  g.scale.setScalar(s); g.rotation.y = PI; g.position.set(0, (W.c[1] - G[0]) * K, -(W.c[2] - G[1]) * K); T.add(g); g.traverse(o => { if (o.isMesh && !Array.isArray(o.material) && o.material.color?.getHex?.() === 0xa88a5c) o.visible = false; });
  const sm = new THREE.MeshStandardMaterial({ color: 0xd8c8a0, roughness: .9 }), sg = new THREE.CylinderGeometry(1, 1, 1, 6), S = [0, 1].map(() => { const e = inHand(new THREE.Mesh(sg, sm)); P.add(e); return e; }), a = inHand(new THREE.Mesh(arrowGeo(), arrowMat())); a.scale.setScalar(K); a.rotation.y = PI; P.add(a); const Q = new THREE.Group(); P.add(Q);
  X.v = { P, g, T, S, a, Q, top: at(...STR[id][0]), bot: at(...STR[id][1]), L: {} }; X.load = 1; X.draw = 0; bend(X, 0); return [hand('l', P, [.004, -.004, .016], [-.34, -.52, .34]), hand('r', Q, [.006, -.006, .020], [.36, -.30, .42])];
}
// u: how far it is drawn. The ends come back a little, and the string goes from both of them to your fingers
function bend(X, u) { const v = X.v; v.T.scale.set(1, 1 - .045 * u, 1 + .30 * u); A.copy(v.top); A.y *= 1 - .045 * u; A.z *= 1 + .30 * u; B.copy(v.bot); B.y *= 1 - .045 * u; B.z *= 1 + .30 * u; const rest = v.top.z, z = rest + .46 * K * u, M = v.m ||= V3(); M.set(.0, .012, z); lay(v.S[0], A, M, .0011); lay(v.S[1], B, M, .0011); v.Q.position.copy(M); v.a.position.set(.013 * (1 - u * .4), .016, z - .535 * K); }
export function pose(m, X, W, bx, by, dt) {
  const a = X.up = damp(X.up ?? 0, X.draw > .02 || X.kick > .3 ? 1 : X.wake > m.t ? .55 : .2, 9, dt), u = smooth(0, 1, X.draw), k = X.kick, s = Math.sin(m.t * 2.1) * .0030 * (X.draw > .95 ? 1 + (X.held - 1) * .5 : .5), low = 1 - a;
  W.position.set(lerp(-.112, -.20, low) + bx * (1 - a * .6) + s, lerp(-.075, -.30, low) + by * (1 - a * .6) + s * .7, lerp(-.60, -.56, low) - k * .03); W.rotation.set(lerp(0, -.20, low) + k * .05, lerp(-.02, .30, low), lerp(-.27, -.72, low), 'XYZ'); bend(X, u - k * .10 * Math.sin(m.t * 60)); const v = X.v; v.a.visible = X.load > .55 && (m.o.fight?.bolts?.() || 0) > 0;
}
// Hold to draw, let go to shoot. Only a little drawn, it goes back to rest without a shot
export function trigger(m, X, dt, ok, shoot) {
  const W = m.beasts.F.W0, down = input.down && ok, none = !((m.o.fight?.bolts?.() || 0) > 0); if (X.load < 1) { X.load = Math.min(1, X.load + dt / .42); if (X.load >= 1) sfx('tick', .35); }
  if (down && !none) { X.was = 1; X.held += dt; X.wake = m.t + 4; if (X.load >= 1) { const d0 = X.draw; X.draw = Math.min(1, X.draw + dt / (W.wind / (1 + m.K('w:haste')) * (1 - .04 * m.K('poise')))); if (d0 < .04 && X.draw >= .04) sfx('creak', .35); if (d0 < 1 && X.draw >= 1) { sfx('tick', .7); X.held = 1; } } }
  else { if (X.was) { X.was = 0; if (ok && X.draw > .22) { const p = X.draw; X.draw = 0; shoot(p); } X.held = 0; } X.draw = Math.max(0, X.draw - dt * 5); }
  return X.draw;
}
void clamp;
