// The Lower Halls: where Dun Orrin made and kept its crown metal, and where one arm of the Maw once came up through the floor.
// Here is what the place looks like, the wheels that have to be turned, what is written on the walls, and the Captain. The way in and the favour that opens it are in dunbeam.js.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, look } from './core.js';
import { S } from './state.js';
import { light } from './tex.js';
import { Builder } from './world.js';
import { Halls, THEME } from './hallmap.js';
import { Fit } from './hallfit.js';
import { KIND } from './finds.js';
import { MAKE, DRESS } from './huskkit.js';
import { lathe } from './designs.js';
import { rod, W2, inside, mul } from './indoors.js';
import { mats9, Limbs, Maw, Eyes, erupt } from './horror.js';
import { dunMats, sign, SIGN_NAMES, PALE, BZ } from './dunstone.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';

THEME.lowhall = { st: [.80, .80, .76], fl: [.58, .60, .62], tr: PALE, cl: [.62, .63, .62], col: 0xffbd72, fire: [3.5, 2.3, 1.05], fog: [.010, .013, .020], pier: 8, m: { st: 'ashlar', tr: 'ashlar', cl: 'ashlar', fl: 'flag', in: 'marble', rf: 'ashlar', bm: 'ashlar' } };
MAKE.lowhall = { a: 'iron', ca: [.60, .64, .72], t: 'bronze', ct: [1.45, 1.2, .74], cl: [.07, .10, .20], eye: [5.6, 3.7, 1.2], css: 0xffc56a };
KIND.lowring = { rad: .5, solid: .36, say: 'Turn the wheel', name: 'A bronze wheel with six signs', tall: 1.3, r: 0 };
KIND.lowplate = { rad: .4, solid: 0, say: 'Look at the plate', name: 'A bronze plate', tall: 1.9, r: 0 };

const own = f => { const g = new THREE.Group(), b = new Builder(); f(b); b.build(g); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };

// ---------- what is written on the walls: the captain's reports, one on each floor ----------
export const LOWWALLS = [
  { t: 'The guardroom', p: ['WATCH LIST FOR THE LOWER HALLS. CAPTAIN: HALVARD KARR. TWELVE MEN AND WOMEN BY DAY, TWELVE BY NIGHT.', 'NOBODY TAKES CROWN METAL UP THE STAIRS WITHOUT A NOTE FROM THE ELDEST. THIS GOES FOR THE ELDEST AS WELL.'] },
  { t: 'The first report', p: ['THE FLOOR IN THE CROWN FORGE HAS CRACKED. THE SMITHS SAY THAT IT IS THE HEAT. I HAVE PUT MY HAND ON IT, AND IT IS COLD.', 'TWO BARS ARE MISSING. I HAVE KNOWN EVERYBODY WHO WORKS HERE FOR TWENTY YEARS, AND NONE OF THEM TOOK THEM.'] },
  { t: 'The second report', p: ['IT CAME THROUGH THE CRACK DURING THE NIGHT WATCH. IT IS AN ARM, AS THICK AS A MAN, AND IT HAS MOUTHS ALL THE WAY ALONG IT. IT DID NOT TOUCH ANYBODY UNTIL IT HAD EATEN ALL THE METAL IN THE ROOM.', 'WE CUT IT TWICE. IT GROWS BACK. ALL THE SMITHS ARE OUT, AND I HAVE COUNTED THEM MYSELF.'] },
  { t: 'The third report', p: ['I HAVE SENT THE WATCH UP. I TOLD THEM THAT I WOULD COME AFTER THEM, AND I THINK THEY KNEW.', 'SOMEBODY HAS TO KEEP IT BUSY WHILE THEY PUT THE BEAM ACROSS THE DOOR. IT GOES FOR WHOEVER WEARS THE MOST METAL. THAT IS ME.'] },
  { t: 'The last report', p: ['I CAN HEAR THE BEAM GOING ON. GOOD.', 'TELL MY DAUGHTER THAT HER BIRTHDAY PRESENT IS IN THE TOP DRAWER.', 'THE DOOR HELD.'] },
];
export const LOWMEET = 'These are the suits of the old watch, and they still walk their rounds. Wait for the golden star before one of them strikes, and hit it then. The other marks mean something else.';
export const LOWLORD = ['The Captain', 'He has held the door for three hundred years', 'His helmet falls off. There is no head under it, only teeth.', 1300];
export const LOWFALLEN = [
  'The arms let go of him one after another and slide back into the crack in the floor. What is left is a suit of armour that is much too heavy, and it finally sits down.',
  'There’s nobody in it any more. There hasn’t been for a very long time. But his right hand is still closed round the handle of the door.',
  'You pull the ring off the glove, because there’s somebody upstairs who should have it.',
];

// ---------- the look ----------
// Where they came through: a hole in the wall, a rim of something that is not stone, and what fell out of it
function burst(g, seed, lo) {
  const b = new Builder(0), r = RNG(seed), st = THEME.lowhall.m.st, n = lo ? 9 : 14, Y = .78, Z = -.104, P = []; for (let i = 0; i < n; i++) { const a = i / n * TAU, d = .20 + r() * .10; P.push([Math.cos(a) * d * 1.2, Math.sin(a) * d]); }
  b.geo('black', new THREE.ShapeGeometry(new THREE.Shape(P.map(p => new THREE.Vector2(p[0], p[1])))), 0, Y, Z);
  const rim = (k, w, sh) => { const U = lo ? 40 : 84, q = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(P.map(p => V3(p[0] * k, p[1] * k, 0)), true), U, w, lo ? 6 : 9, true), a = q.attributes.position, m = (lo ? 6 : 9) + 1; for (let i = 0; i < a.count; i++) { const u = Math.floor(i / m) % U / U * TAU, v = 1 + .34 * Math.sin(u * 9 + sh) * Math.sin(u * 4 + sh * 2) + .22 * Math.sin(u * 17 + sh * 3); const X = a.getX(i), y = a.getY(i), l = Math.hypot(X, y) || 1, d = (Math.sin(u * 13 + sh) * .014 + (v - 1) * w * .8); a.setXYZ(i, X + X / l * d, y + y / l * d, a.getZ(i) * v); } q.computeVertexNormals(); return q; };
  b.geo('nmeat', rim(1.0, .056, seed), 0, Y, Z, { s: [1, 1, .8], c: [.40, .13, .12] }); b.geo('nmeat', rim(.82, .040, seed + 2), 0, Y, Z - .006, { s: [1, 1, .8], c: [.24, .06, .06] });
  P.forEach(([x, y], i) => { if (i % 3 !== 1) b.geo(st, new THREE.IcosahedronGeometry(.075 + r() * .05, 0), x * 1.42, Y + y * 1.42, Z - .012, { s: [1.1, .8, .55], rx: r() * 3, ry: r() * 3, rz: r() * 3, c: [.72, .68, .62] }); });
  for (let i = 0; i < 6; i++) { const a = (i + r() * .7) / 6 * TAU, c = Math.cos(a), s = Math.sin(a), l = .52 + r() * .26, w = .028, k = r() * .3 - .15, sh = new THREE.Shape([[c * .24 - s * w, s * .24 + c * w], [c * .24 + s * w, s * .24 - c * w], [c * l - s * k, s * l * .8 + c * k]].map(q => new THREE.Vector2(q[0], q[1]))); if (Y + s * l < .46) continue; b.geo('black', new THREE.ShapeGeometry(sh), 0, Y, Z - .012 + i * .0004); }
  for (let i = 0; i < (lo ? 4 : 9); i++) { const z = .10 + r() * .55, q = .035 + r() * .065; b.geo(st, new THREE.IcosahedronGeometry(q, 0), (r() - .5) * .95, q * .5, z, { s: [1.2, .75, 1], ry: r() * 6, rx: r() * .5, c: [.70, .66, .60] }); }
  b.build(g, {});
}export class LowHalls extends Halls {
  raise() { dunMats(); mats9(); this.nests = []; super.raise(); this.grow(); }
  puzzleKind(k) { return k === 'chimes' ? 'rings' : k; }
  get puzzles() { return PUZ; }
  sayOf(f) { if (f.held && this.finds.kind === 'rings') return 'Barred. The wheels show the wrong signs'; return PUZ[this.finds.kind]?.say?.(this, this.pz, f); }
  useOf(f) { const F = this.finds; if (f.held && F.kind === 'rings') { sfx('dull'); toast('The bars don’t move. There are three bronze plates on the wall behind the chest, and three wheels in the room.', '', 6500); return true; } return PUZ[F.kind]?.use(this, F, this.pz, f) || false; }
  // What stands about: every floor was used for something else
  furnish(b, q, W, N) {
    const f = this.hall.floor || 1, r = this.r, k = q.kind;
    if (k === 'boss') { W(1.8, .2, p => this.rack(b, p), 4); this.chains(b, q, 6); return; }
    if (f === 1) { W(1.8, .2, p => this.rack(b, p), N - 1); W(1.7, .5, p => this.bench(b, p), 2); if (k === 'study') W(1.5, .75, p => this.desk(b, p), 1); }
    else if (f === 2) { W(1.9, .55, p => this.moulds(b, p), k === 'store' || k === 'study' ? 3 : 2); W(1.9, .24, p => this.shelf(b, p, 1.8), 1); W(.8, .5, p => this.pile(b, p), 1); }
    else if (f === 3) { W(1.2, .8, p => this.anvil(b, p), 1); W(1.8, .2, p => this.rack(b, p), 1); W(1.9, .55, p => this.moulds(b, p), 1); if (k === 'hall' || r() < .4) this.channel(b, q); this.chains(b, q, 4); }
    else { W(1.9, .24, p => this.shelf(b, p, 1.8), N - 1); W(1.6, .45, p => this.strongbox(b, p), 2); W(1.5, .75, p => this.desk(b, p), 1); }
  }
  // a stone table with the moulds that they cast the crowns in
  moulds(b, p) {
    const T = this.T, r = this.r; W2(b, T.m.tr, 1.8, .10, .74, 0, .80, 0, { c: T.tr, r: .02 }); for (const s of [-1, 1]) W2(b, T.m.st, .18, .75, .6, s * .70, .375, 0, { c: mul(T.st, .85), r: .02 });
    for (let i = 0; i < 3; i++) { const x = -.56 + i * .56, R = .15 + r() * .03; b.geo('limestone', lathe([[0, .85], [R + .06, .85], [R + .065, .93], [R + .02, .945], [R, .905], [R - .05, .905], [R - .07, .945], [0, .945]], light() ? 14 : 28), x, 0, (r() - .5) * .12, { c: [.62, .56, .48] }); if (r() < .4) b.geo('bronze', new THREE.TorusGeometry(R - .025, .016, 7, light() ? 16 : 30), x, .925, 0, { rx: PI / 2, c: [1.2, .95, .6] }); }
    for (const s of [-.5, .5]) { const v = V3(s, 0, 0).applyAxisAngle(V3(0, 1, 0), p.ry); this.solid(p.x + v.x, p.z + v.z, p.y, .42); }
  }
  strongbox(b, p) {
    const T = this.T; W2(b, 'iron', 1.3, .82, .62, 0, .41, 0, { c: [.52, .52, .55], r: .03 }); W2(b, T.m.tr, 1.4, .08, .70, 0, .86, 0, { c: mul(T.tr, .85), r: .02 }); for (const x of [-.45, 0, .45]) W2(b, 'bronze', .09, .84, .02, x, .42, .315, { c: mul(BZ, 1.1), r: .006 }); sign(b, 5, 0, .46, .335, .26, { c: [1.1, .9, .6] });
    for (const s of [-.35, .35]) { const v = V3(s, 0, 0).applyAxisAngle(V3(0, 1, 0), p.ry); this.solid(p.x + v.x, p.z + v.z, p.y, .40); }
  }
  // instead of cloth: a bronze shield on the wall with one of the six signs
  banner(b, q) { const r = this.r; for (let i = 0; i < 2; i++) { const p = this.byWall(q, 1.1, .1); if (!p) continue; inside(b, p.x, q.y, p.z, p.ry, () => { const y = Math.min(q.sp || 3, 3.4) - 1.05; b.geo('bronze', lathe([[0, .05], [.30, .045], [.42, .02], [.46, .035], [.48, 0], [0, 0]], light() ? 20 : 40), 0, y, -.08, { rx: PI / 2, c: [.72, .60, .42] }); sign(b, Math.floor(r() * 6), 0, y, -.02, .52, { c: [1.3, 1.05, .66] }); }); } }
  // From the third floor on something has found its way in, between the stones
  grow() {
    const f = this.hall.floor || 1; if (f < 3) return; const lo = light(), want = this.hall.boss ? 5 : f === 3 ? 3 : 5;
    for (const q of this.rooms) { if (this.nests.length >= want) break; if (!['hall', 'store', 'guard', 'study', 'boss', 'end'].includes(q.kind)) continue; for (let i = 0; i < (q.kind === 'boss' ? 4 : 1); i++) { const p = this.byWall(q, 1.0, .12); if (!p) continue; const g = new THREE.Group(); g.position.set(p.x, q.y, p.z); g.rotation.y = p.ry; this.scene.add(g); burst(g, 11 + this.nests.length * 7 + f * 31, lo); const n = lo ? 3 : 5, L = new Limbs(this.nests.length % 2 ? 'suck' : 'hook', n, g); this.nests.push({ g, L, n, p: V3(p.x, q.y + .6, p.z), sd: this.r() * 9 }); } }
  }
  stir(dt) {
    const t = this.t, c = this.camera.position; for (const N of this.nests) { const D = N.p.distanceTo(c); N.g.visible = D < 17; if (!N.g.visible) continue; const near = smooth(5, 1.5, D); // they feel for whoever comes near, and they can't quite reach
      for (let i = 0; i < N.n; i++) { const a = (i - (N.n - 1) / 2) * .36, w = Math.sin(t * .9 + i * 1.7 + N.sd), x = Math.sin(a), L = .55 + .22 * ((i * 7) % 5) / 4 + .35 * near; N.L.set(i, [x * .16, .70 + .08 * (i % 3), -.26], [x * .40, .98 + .14 * w, .14 + .1 * near], [x * .85 + .10 * w, .74 + .20 * Math.sin(t * .7 + i), .30 + L * .4], [x * 1.05 + .16 * w, .22 + .22 * (1 + Math.sin(t * 1.1 + i * 2.2)), .34 + L * .7], .060, .06, 1.8, 6, x, .5, .3, dt, 6); } N.L.done(); }
    PUZ[this.finds.kind]?.tick?.(this, this.finds, this.pz, dt, t);
    // the arms that held him up go back down into the crack
    const b = this.beasts?.boss; if (b?.k === 'halvard' && b.st === 'dead' && !this.gone9) { this.gone9 = 1; this.back9 = [0, 1, 2].map(i => { const e = erupt(), a = i * 2.1; e.position.set(b.p.x + Math.sin(a) * .7, b.p.y - .03, b.p.z + Math.cos(a) * .7); this.scene.add(e); return { e, t: .9 }; }); }
    if (this.back9) { for (const q of this.back9) { q.t += dt; q.e.tick(q.t, dt); if (q.t > 3.1) { this.scene.remove(q.e); q.end = 1; } } this.back9 = this.back9.filter(q => !q.end); if (!this.back9.length) this.back9 = null; }
  }
  enter() { super.enter(); Object.assign(look, { exposure: 1.36, bloom: .13, vig: .8, fogD: .020, sat: 1.04 }); }
}

// ---------- three wheels, and three plates that say what they should show ----------
export const PUZ = {
  rings: {
    place(F, q, at, yaw) {
      const m = F.m, r = m.r, Z = m.pz = { want: [0, 1, 2].map(() => Math.floor(r() * 6)) }; Z.at = [...Z.want]; const n = Math.max(2, (m.hall.f > 2 ? 5 : 4) - m.K('hsolve')); for (let i = 0; i < n; i++) { const k = (i + Math.floor(r() * 2)) % 3; for (const j of [k, (k + 1) % 3]) Z.at[j] = (Z.at[j] + 5) % 6; } if (Z.at.every((v, i) => v === Z.want[i])) for (const j of [0, 1]) Z.at[j] = (Z.at[j] + 5) % 6; // it was right once, and somebody has turned it: so it can always be put right again
      Z.W = [-1, 0, 1].map((s, i) => { const [x, z] = at(s * 1.75, .55 + .35 * Math.abs(s)); m.keep(q, x, z, .7); return F.put('lowring', x, z, q.y, yaw, { q, n: i, pz: 1 }); });
      const d = Math.abs(Math.cos(yaw)) > .5 ? q.hz : q.hx; Z.P = [-1, 0, 1].map((s, i) => { const [x, z] = at(s * .92, -d + .06); return F.put('lowplate', x, z, q.y, yaw, { q, n: i, want: Z.want[i], pz: 1, thin: 1 }); });
    },
    say(m, Z, f) { return f.k === 'lowring' ? `Turn the wheel (it shows ${SIGN_NAMES[Z.at[f.n]]})` : f.k === 'lowplate' ? `This plate shows ${SIGN_NAMES[f.want]}` : undefined; },
    use(m, F, Z, f) {
      if (f.k === 'lowplate') { sfx('tick'); toast(`The ${['left', 'middle', 'right'][f.n]} plate shows ${SIGN_NAMES[f.want]}. The ${['left', 'middle', 'right'][f.n]} wheel shows ${SIGN_NAMES[Z.at[f.n]]}.`, '', 5000); return true; } if (f.k !== 'lowring') return false;
      for (const j of [f.n, (f.n + 1) % 3]) { Z.at[j] = (Z.at[j] + 1) % 6; Z.W[j].sp = (Z.W[j].sp || 0) + 1; } sfx('winch'); setTimeout(() => sfx('set', .7), 380); if (!Z.told) { Z.told = 1; toast(`The ${['middle', 'right', 'left'][f.n]} wheel has turned as well.`, '', 4200); } if (Z.at.every((v, i) => v === Z.want[i])) setTimeout(() => F.solve(), 900); return true;
    },
    tick(m, F, Z, dt) { if (!Z) return; Z.W.forEach((w, i) => { if (!w.wh) return; w.a = damp(w.a || 0, (w.sp || 0) * TAU / 6, 5, dt); w.wh.rotation.x = w.a; const on = Z.at[i] === Z.want[i]; if (w.lm) w.lm.material.color.setRGB(...(on ? [3.6, 2.3, .9] : [.05, .04, .03])); }); },
  },
};
// The wheel lies on its side like a drum, and the sign that counts is the one that looks at you
Fit.prototype.lowring = function (g, f) {
  const T = this.m.T, Z = this.m.pz, lo = light(); g.add(own(b => { W2(b, T.m.tr, .92, .16, .62, 0, .08, 0, { c: T.tr, r: .03 }); for (const s of [-1, 1]) { W2(b, T.m.st, .12, 1.12, .34, s * .36, .72, 0, { c: T.st, r: .02 }); b.geo('bronze', lathe([[0, .02], [.05, .02], [.06, 0], [.075, 0], [.075, -.04], [0, -.04]].reverse(), 14), s * .43, .98, 0, { rz: -s * PI / 2, c: BZ }); } }));
  const w = f.wh = new THREE.Group(); w.position.set(0, .98, 0); g.add(w); w.add(own(b => { const R = .30; b.geo('bronze', new THREE.CylinderGeometry(R, R, .54, 6, 1).rotateZ(PI / 2).rotateX(PI / 6), 0, 0, 0, { c: [.62, .50, .34] }); for (const s of [-1, 1]) b.geo('bronze', new THREE.TorusGeometry(R + .02, .022, 7, lo ? 18 : 36), s * .27, 0, 0, { ry: PI / 2, c: mul(BZ, 1.1) }); }));
  for (let i = 0; i < 6; i++) { const e = new THREE.Group(), k = (Z.at[f.n] - i + 6) % 6; void k; e.rotation.x = -((i - Z.at[f.n]) * TAU / 6); e.add(own(b => sign(b, i, 0, 0, .268, .24, { c: [1.5, 1.2, .75] }))); w.add(e); }
  const L = f.lm = new THREE.Mesh(new THREE.SphereGeometry(.035, 12, 9), new THREE.MeshBasicMaterial({ color: 0x0a0806 })); L.position.set(0, 1.42, 0); g.add(L); g.add(own(b => { W2(b, T.m.tr, .84, .08, .30, 0, 1.33, 0, { c: T.tr, r: .02 }); b.geo('bronze', new THREE.TorusGeometry(.045, .010, 6, 18), 0, 1.385, 0, { rx: PI / 2, c: BZ }); }));
};
Fit.prototype.lowplate = function (g, f) { g.rotation.y = f.yaw; g.add(own(b => { b.geo('bronze', lathe([[0, .04], [.24, .036], [.29, .012], [.32, .026], [.335, 0], [0, 0]], light() ? 20 : 38), 0, 1.92, 0, { rx: PI / 2, c: [.72, .58, .38] }); sign(b, f.want, 0, 1.92, .046, .36, { c: [1.6, 1.3, .8] }); })); };

// ---------- what has grown into the armour ----------
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
DRESS.lowhall = (v, w, o) => {
  const J = v.J, f = S?.hl?.deep?.lowhall || 1; let last = null; const step = t => { const dt = last === null ? .02 : clamp(t - last, 0, .1); last = t; return dt; };
  if (!o.boss) { // on the lower floors one in three of the watch has company
    if (f < 3 || (o.sd || 0) % 3) return; const L = new Limbs('thin', 3, J.chest); v.grown = p => { if ((p.D || 0) > 15 || p.t === undefined) return; const t = p.t, dt = step(t), wind = p.wind || 0, cut = p.cut || 0; for (let i = 0; i < 3; i++) { const e = i - 1, y = Math.sin(t * 1.9 + i * 2.1); L.set(i, [e * .07, .50, -.02], [e * .24, .74 + .05 * y, -.08], [e * .38 + .06 * y, .70 + .25 * wind, .10], [e * .44 + .08 * y, .48 + .10 * y + .35 * wind, .26 + .3 * cut], .026, .05, 2.4, 6, e, .6, -.2, dt, 8); } L.done(); }; return;
  }
  // The Captain. His left arm is gone, and something else is holding him up
  const lo = light(); J.shL.visible = false; v.lost = 'shL'; const C = J.chest, split = new THREE.Group(); split.position.set(0, .20, .085); C.add(split);
  const maw = new Maw(split, { H: .50, yc: -.25, R: [[0, .01], [.14, .10], [.40, .150], [.62, .155], [.86, .10], [1, .01]], W: [.05, .22, .82, .96], teeth: 13, rows: lo ? 2 : 3, L: .085, fat: .8, wide: 1.1, sd: 5, nu: 19, nv: 26, lump: .14, bend: .02 });
  const top = new THREE.Group(); top.position.set(0, .66, .02); C.add(top); const maw2 = new Maw(top, { H: .40, yc: -.12, R: [[0, .07], [.2, .095], [.5, .125], [.8, .11], [1, .02]], W: [.10, .28, .84, .97], teeth: 11, rows: 2, L: .075, fat: .8, wide: 1.2, sd: 8, nu: 17, nv: 22, lump: .16, bend: .04 }); top.visible = false;
  const arm = new Limbs('club', 1, C), cloak = new Limbs('suck', lo ? 5 : 8, C), ey = new Eyes(lo ? 4 : 7, C); let op = 0, off = 0, hv = 0, hy = 0;
  v.grown = p => {
    if (p.t === undefined) return; /* the very first pose, before there is a clock */ const t = p.t, dt = step(t), { up = 1, rdy = 0, wind = 0, cut = 0, low = 0, dz = 0, half = 0, style = 'slash' } = p, wide = clamp((.08 + .04 * Math.sin(t * 1.6)) * up + .10 * rdy + (style === 'thrust' || style === 'slash' ? .95 : .55) * wind + .3 * cut + .5 * dz + .25 * half, 0, 1.05); op = damp(op, wide, 8, dt); maw.update(op, t, dt, [0, .2, 4], { chew: 1, br: .03 });
    // the helmet comes off at half of his strength, and rolls away
    if (half && !off) { off = 1; const h = J.head.shape; if (h) { const W = v.helm = new THREE.Group(); h.updateMatrixWorld(true); const s = V3(); h.matrixWorld.decompose(W.position, W.quaternion, s); W.scale.copy(s); h.parent.remove(h); h.position.set(0, 0, 0); h.rotation.set(0, 0, 0); W.add(h); v.g.parent?.add(W); J.head.shape = null; hv = 2.2; hy = v.g.position.y + .16 * v.g.scale.x; sfx('shell'); } }
    if (off) { top.visible = true; maw2.update(clamp(.25 + .7 * wind + .3 * cut + .06 * Math.sin(t * 2.3), 0, 1), t, dt, [0, .5, 4], { chew: 1, br: .05 }); const W = v.helm; if (W && !W.still) { hv -= 9.8 * dt; W.position.y += hv * dt; W.position.x += .8 * dt; W.rotation.z -= 5 * dt; if (W.position.y < hy) { W.position.y = hy; if (hv < -1.2) { hv *= -.32; sfx('shell', .6); } else W.still = 1; } } }
    const s = Math.sin(t * 1.1), sw = style === 'sweep', sm = style === 'smash', id = [[.46, .42, .06], [.62, .02, .22], [.48, -.42 + .05 * s, .42]], rd = [[.52, .62, .06], [.80, .52 + .06 * s, .30], [.62, .16 + .08 * s, .62]], wd = sw ? [[.62, .62, -.20], [1.05, .62, -.35], [1.35, .30, -.10]] : sm ? [[.44, .95, -.10], [.58, 1.35, .0], [.30, 1.55, .30]] : [[.55, .60, -.22], [.72, .55, -.45], [.45, .45, -.20]], ct = sw ? [[.30, .42, .55], [-.10, .20, 1.25], [-.85, .02, 1.15]] : sm ? [[.38, .60, .50], [.28, .15, 1.05], [.12, -.75, 1.30]] : [[.30, .50, .60], [.14, .34, 1.25], [0, .20, 1.95]];
    const P = id.map((q, k) => mix3(mix3(mix3(q, rd[k], rdy), wd[k], wind), ct[k], cut)); arm.set(0, [.19, .45, .0], ...P, .075, .04 * (1 - cut), 2.1, 6, 1, .5, -.2, dt, cut > .3 ? 24 : 8); arm.done();
    const n = cloak.n; for (let i = 0; i < n; i++) { const a = lerp(-1.15, 1.15, i / (n - 1)), x = Math.sin(a), w = Math.sin(t * .9 + i * 1.8), k = half ? .35 : 0; cloak.set(i, [x * .16, .42, -.13], [x * .42, .46 + .1 * w + k, -.38 - .1 * wind], [x * .62 + .08 * w, -.10 + .25 * wind + k, -.46 + .06 * w], [x * .74 + .12 * w, -.62 + .10 * w + .5 * wind + k - .2 * low, -.34 + .15 * Math.cos(a) + .2 * cut], .048, .07, 1.9 + 1.6 * rdy, 7, x, .3, -.8, dt, 7); } cloak.done();
    const m = ey.m.count; for (let i = 0; i < m; i++) { const a = -1.3 + i * 2.6 / (m - 1), x = Math.sin(a), z = Math.cos(a); ey.put(i, x * .185, .50 + .03 * ((i * 5) % 3), .02 + z * .10, .020 + .008 * (i % 3), x, .3, z, [0, .5, 4], up < .4 ? 1 : dz * .6, dt, t + i * 5); } ey.done();
  };
};
