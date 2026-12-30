// A walk in the forest. Every trip has a new map: clearings, paths between them, hills, water, trees. What stands in the clearings is in forestfit.js, what lives there in wildlife.js, the felling in felling.js.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, input } from './core.js';
import { Country, hash } from './country.js';
import { REG } from './regions.js';
import { TREE } from './trees.js'; import { treeShape } from './country.js';
import { Felling } from './felling.js';
import { painted } from './logcut.js'; import { read, windOf } from './treeread.js';
import { flat } from './felled.js';
import { MATS } from './world.js';
import { light } from './tex.js';
import { hud } from './ui.js';
import * as Fit from './forestfit.js'; import * as Bow from './xbow.js'; import { course, carve, water, HALF } from './brook.js'; import { Sky } from './skies.js'; import { loop } from './audio.js';   import { Tend } from './tending.js';
import * as Wild from './wildlife.js';
import { Mine } from './mine.js';  import { dress } from './snow.js';

import * as Cliffs from './cliffs.js';
import * as Walks from './walks.js';
import * as Ferns from './ferns.js';
import * as Winter from './winter.js';
import * as Stone from './stonewood.js';
import * as Still from './stillwood.js';
import './landmarks.js';
import * as Lay from './lay.js';

import { WOOD } from './timber.js';
import { fade } from './ui.js';
import { sfx } from './audio.js';

import { animal, poseAnimal } from './wildkit.js';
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
