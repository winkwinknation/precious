// Armour on a body. The plates are drawn like clothes (figure.js) in the metal that you forged them from; the helmet is the one you made, and so are the stones: both sit on the bones and move along.
import { THREE, V3 } from './core.js';
import { S } from './state.js';
import { isArms, tone, parts } from './arms.js';
import { alloy } from './metal.js';
import { itemGroup, seatsOf, setStones, m2 } from './designs.js';
import { bones, helms, helmAt } from './figure.js';
const U = 8, KEYS = ['body', 'arms', 'hands', 'thighs', 'feet'], Y = V3(0, 1, 0), Z = V3(0, 0, 1);
export const wornSet = () => { const L = {}; for (const k of [...KEYS, 'head']) { const it = S.worn?.[k]?.it; if (it && isArms(it.design)) L[k] = it; } return L; };
const colour = it => tone(alloy(it.comp)).c, rim = it => it.trim ? tone(alloy(it.trim)).c : colour(it).map(v => v * .78);
// s: how somebody looks. Returns the same person in armour
export function suit(s, set) {
  if (![...KEYS, 'head'].some(k => set[k])) return s; const q = { ...s, arms: { c: {}, t: {} } }; delete q.cape; delete q.shawl; if (KEYS.some(k => set[k])) delete q.wear; /* plates go over something plain */ for (const k of KEYS) if (set[k]) { q.arms[k] = set[k].design; q.arms.c[k] = colour(set[k]); q.arms.t[k] = rim(set[k]); }
  if (set.head) { delete q.hat; q.arms.shut = set.head.design === 'kettle' ? 1 : 2; q.arms.helm = set.head.design; } return q;
}
// Where the eyes are inside each helmet, how wide it is, and how much room it needs above the head
const FIT = { kettle: { e: -.30, top: 1.22, up: .042, w: .012 }, sallet: { e: .315, top: 1.2, up: .022, w: .016, z: .006 }, crest: { e: .37, top: 1.26, up: .022, w: .018, z: .009 }, barbute: { e: .31, top: 1.36, up: .022, w: .018, z: .009 } };
for (const d in FIT) { let h = null; helms[d] = () => h ||= (() => { const v = [], I = []; for (const g of parts(d).parts) { const o = v.length / 3, A = g.attributes.position; for (let i = 0; i < A.count * 3; i++) v.push(A.array[i]); for (const i of g.index.array) I.push(i + o); } return { v: new Float32Array(v), I, F: FIT[d] }; })(); }
const rest = K => K.rest9 ||= (() => { const B = bones(K); B.L[0].updateMatrixWorld(true); return B.L.map(b => [b.name, b.matrixWorld.clone().invert()]); })();
export function hangOn(p, i, g) { const [n, m] = rest(p.K)[i]; g.updateMatrix(); g.applyMatrix4(m); p.b[n].add(g); }
export function helmet(p, it) {
  const F = FIT[it.design]; if (!F) return; const g = itemGroup(it), m = helmAt(F, p.K.hb); g.scale.set(...m.s); g.position.set(...m.p); g.traverse(o => { if (o.userData.strap) o.visible = false; }); hangOn(p, 3, g); return g;
}
// The place on the plates nearest to p, as far out as possible in the direction d
function onPlate(K, p, d, R) { const G = K.cloth[0], A = G.attributes.position, N = G.attributes.normal, X = G.attributes.aX, W = G.attributes.skinIndex, v = V3(), n = V3(); let best = -9, at = null; for (let i = 0; i < A.count; i++) { if (Math.round(X.getX(i) * 255) !== 4) continue; v.fromBufferAttribute(A, i).sub(p); const t = v.dot(d), l = Math.sqrt(Math.max(0, v.lengthSq() - t * t)); if (l > R) continue; n.fromBufferAttribute(N, i); if (n.dot(d) < .2) continue; const s = t - l * 1.6; if (s > best) { best = s; at = { p: v.clone().add(p), n: n.clone().normalize(), b: W.getX(i) }; } } return at; }
function stones(p, k, it) {
  if (!it.gems?.length) return; const K = p.K, J = K.J, main = seatsOf(it).filter(s => s.main), mid = (a, b, t) => V3(...J[a]).lerp(V3(...J[b]), t);
  main.forEach((s, i) => { const gem = it.gems[i]; if (!gem) return; const x = s.p[0], sd = x < 0 ? 'r' : 'l', o = V3(x < 0 ? -1 : 1, 0, 0); let at, d = Z.clone();
    if (k === 'body' && Math.abs(x) < 1.4) at = V3(x / U * 1.02, 1.29 + s.p[1] / U * 1.05, 0); else if (k === 'body' || k === 'arms') { at = V3(...J[sd + '-shoulder']); d = o.clone().add(V3(0, .5, .25)).normalize(); } else if (k === 'hands') { at = mid(sd + '-elbow', sd + '-hand', .80); d = o.clone().add(V3(0, 0, .35)).normalize(); } else if (k === 'thighs') at = mid(sd + '-upper-leg', sd + '-knee', .55); else at = V3(...J[sd + '-knee']);
    const q = onPlate(K, at, d, .05); if (!q) return; const a = Y.clone().applyQuaternion(s.q), b = Z.clone().applyQuaternion(s.q), ax = a.dot(d) > b.dot(d) ? a : b, r = Math.min(s.r, .17), g = new THREE.Group(), seat = { ...s, r, p: [0, 0, 0], q: new THREE.Quaternion().setFromUnitVectors(ax.normalize(), q.n).multiply(s.q) }; setStones(g, [seat], [gem], null); const ring = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * .16, 8, 24), m2(it.trim ? tone(alloy(it.trim)) : tone(alloy(it.comp)))); ring.quaternion.setFromUnitVectors(Z, q.n); ring.castShadow = true; g.add(ring); g.scale.setScalar(1 / U); g.position.copy(q.p).addScaledVector(q.n, .002); hangOn(p, q.b, g); });
}
// Everything that isn't cloth goes on afterwards
export function finish(p, set) { if (set.head) helmet(p, set.head); for (const k of KEYS) if (set[k]) stones(p, k, set[k]); return p; }
// What your own arms look like while you hold something: [r, g, b] of the metal on your hands and on your forearms, and whether you wear a padded sleeve
export const sleeves = () => { const s = wornSet(); return s.body || s.arms || s.hands ? { pad: 1, hand: s.hands ? colour(s.hands) : null, rim: s.hands ? rim(s.hands) : null, arm: s.arms?.design === 'armharness' ? colour(s.arms) : null } : null; };
