// The clock chamber at the top of the tower on Guild Row: the large movement in the middle, the four dials seen from behind, the weights, and what Matthias Tack left up here.
// What is missing from the movement, and whether it goes, comes from S.clk.tw (clockwork.js). Once it has been repaired it shows the time of the computer.
import { THREE, V3, RNG, PI, TAU, lerp, damp, smooth } from './core.js';
import { light } from './tex.js';
import { Builder, MATS, defMat } from './world.js';
import * as Room from './room.js';
import * as To from './town.js';
import { put } from './props.js';
import { shell, boards, beams, chair, mul, W2, rod, inside, lathe, rbox, canvas, tex, sky, OAK, DARK } from './indoors.js';
import { gear, scape, anchor, cmat } from './clocks.js';
import { S } from './state.js';
import { sfx } from './audio.js';

const W = 5.2, H = 4.7, DY = 2.72, DR = 1.12, STONE = [.62, .6, .56], ROM = ['XII', 'I', 'II', 'III', 'IIII', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI'];
export const tower = () => S.clk?.tw || {}, going = () => !!S.clk?.tower;
// What the tower clock shows: your own clock, once it goes, and a quarter past four until then
export const towerHour = () => { if (!going()) return 4.26; const d = new Date(); return d.getHours() + d.getMinutes() / 60 + d.getSeconds() / 3600; };

// The numerals the wrong way round, with the daylight coming through the milk glass
let MD = null; function backDial() {
  if (MD) return MD; const [c, x] = canvas(512, 512), r = RNG(8); const g = x.createRadialGradient(256, 210, 30, 256, 256, 260); g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#d9cfb8'); x.fillStyle = g; x.fillRect(0, 0, 512, 512); x.save(); x.translate(256, 256); x.scale(-1, 1);
  x.fillStyle = 'rgba(40,30,22,.82)'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 0; i < 60; i++) { x.save(); x.rotate(i / 60 * TAU); x.fillRect(i % 5 ? -2 : -4, -244, i % 5 ? 4 : 8, 17); x.restore(); } x.font = '700 58px Georgia, serif'; ROM.forEach((t, i) => { x.save(); x.rotate(i / 12 * TAU); x.translate(0, -192); x.scale(.82, 1); x.fillText(t, 0, 0); x.restore(); });
  x.strokeStyle = 'rgba(50,42,36,.9)'; x.lineWidth = 5; for (const q of [146, 226]) { x.beginPath(); x.arc(0, 0, q, 0, TAU); x.stroke(); } for (let i = 0; i < 12; i++) { x.save(); x.rotate((i + .5) / 12 * TAU); x.fillStyle = 'rgba(50,42,36,.9)'; x.fillRect(-2.5, -250, 5, 230); x.restore(); } x.restore(); for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(90,70,40,${r() * .07})`; x.beginPath(); x.arc(r() * 512, r() * 512, 3 + r() * 30, 0, TAU); x.fill(); }
  const t = tex(c, 1); return MD = new THREE.MeshBasicMaterial({ map: t }); }
const IRON = () => MATS.cast || cmat('steel'), green = [.16, .25, .2];

function building(b, I) {
  const h = H, r = RNG(33), hole = (x, y, w, hh) => ({ x, y, w, h: hh, c: DARK, lat: 1, frame: 0 });
  shell(b, I, { w: W, d: W, h, wall: 'ashlar', wc: STONE, dc: [.3, .22, .16], holes: { s: [{ x: -1.98, y: 0, w: .86, h: 2.0, door: 1, c: [.36, .26, .19] }], n: [hole(-1.95, 1.15, .42, 1.1), hole(1.95, 1.15, .42, 1.1)], e: [hole(1.95, 1.15, .42, 1.1)], w: [hole(-1.95, 1.15, .42, 1.1)] } });
  boards(b, 'wood', -W / 2, -W / 2, W / 2, W / 2, 0, [.66, .52, .4], { w: .21, seed: 14 }); beams(b, W, W, h, { gap: 1.05, c: [.3, .22, .17] });
  for (let i = 0; i < 4; i++) inside(b, 0, 0, 0, i * PI / 2, () => { b.geo('dress', new THREE.TorusGeometry(DR + .07, .1, 10, light() ? 28 : 64), 0, DY, -W / 2 + .03, { c: [.86, .83, .76], uvs: [8, .5] }); b.geo('iron', new THREE.TorusGeometry(DR, .02, 6, light() ? 28 : 64), 0, DY, -W / 2 + .1, { c: [.6, .6, .62] }); });
  // the frame that everything hangs in, on two beams
  for (const z of [-.36, .36]) W2(b, 'beam', 2.7, .2, .22, 0, .1, z, { c: [.46, .34, .26], r: .02 }); for (const x of [-.86, .86]) for (const z of [-.36, .36]) { b.geo('cast', lathe([[0, 0], [.07, 0], [.072, .03], [.045, .06], [.036, .12], [.04, .5], [.036, .98], [.05, 1.06], [.055, 1.1], [.03, 1.14], [.028, 1.18], [.05, 1.23], [.04, 1.28], [0, 1.3]], 18), x, .2, z, { c: green }); }
  for (const y of [.33, 1.26]) { for (const z of [-.36, .36]) W2(b, 'cast', 1.74, .07, .04, 0, y, z, { c: green, r: .01 }); for (const x of [-.86, .86]) W2(b, 'cast', .04, .07, .74, x, y, 0, { c: green, r: .01 }); } for (const x of [-.32, .3]) for (const z of [-.36, .36]) W2(b, 'cast', .05, .9, .032, x, .79, z, { c: green, r: .008 }); for (const x of [-.86, .86]) for (const z of [-.36, .36]) b.geo('brass', new THREE.SphereGeometry(.035, 14, 10), x, 1.53, z, {}); W2(b, 'brass', .34, .1, .008, 0, 1.26, .384, { c: [1, .86, .6], r: .004 }); b.solid(0, 0, 1.95, 1.0);
  // the barrels and the rods to the dials
  for (const [x, z] of [[-.58, 0], [.62, 0]]) { b.geo('oak', new THREE.CylinderGeometry(.13, .13, .5, 26), x, .66, z, { rx: PI / 2, c: [.62, .44, .32] }); for (const s of [-1, 1]) b.geo('iron', new THREE.CylinderGeometry(.15, .15, .02, 26), x, .66, z + s * .25, { rx: PI / 2 }); }
  b.geo('brass', lathe([[0, 0], [.1, 0], [.1, .16], [0, .16]], 20), 0, DY - .08, 0, { c: [1, .86, .6] }); rod(b, 'iron', [[0, 1.3, 0], [0, H, 0]], .012, { n: 1, k: 8 }); for (let i = 0; i < 4; i++) inside(b, 0, 0, 0, i * PI / 2, () => { rod(b, 'iron', [[0, H, -1.3], [0, DY + .04, -1.3]], .009, { n: 1, k: 6 }); b.geo('iron', new THREE.TorusGeometry(.032, .008, 6, 16), 0, DY, -1.3); });
  // the ropes over their pulleys and down through the floor, beside the wall
  for (const s of [-1, 1]) { const X = s * 2.12, Z = -.95; for (const x of [s * .6, X]) { b.geo('iron', new THREE.TorusGeometry(.09, .018, 8, 24), x, H - .3, Z * (x === X ? 1 : 0), {}); W2(b, 'iron', .02, .2, .05, x, H - .22, Z * (x === X ? 1 : 0), {}); } W2(b, 'oak', .5, .05, .5, X, .025, Z, { c: [.5, .37, .28] }); b.box('black', X, .051, Z, .3, .002, .3); for (const q of [-1, 1]) { W2(b, 'oak', .5, .07, .05, X, .08, Z + q * .22, { c: [.56, .42, .32] }); W2(b, 'oak', .05, .07, .5, X + q * .22, .08, Z, { c: [.56, .42, .32] }); } b.solid(X, Z, .52, .52); }
  // Matthias Tack's corner: a workbench with a vise, his book, his coat, a chair and a stove-lamp
  inside(b, -W / 2, 0, 1.15, PI / 2, () => { const c = [.5, .37, .28]; W2(b, 'oak', 1.5, .06, .6, 0, .82, .32, { c, r: .01 }); for (const x of [-.68, .68]) for (const z of [.1, .54]) W2(b, 'beam', .07, .8, .07, x, .4, z, { c: mul(c, .85) }); W2(b, 'oak', 1.4, .04, .5, 0, .2, .32, { c: mul(c, .8) }); Room.openBook(b, -.05, .852, .3, .16, .22, .12); Room.quill(b, .2, .852, .2, .5); Room.bottle(b, .27, .85, .16, .022, .07, [.1, .12, .2]); put(b, 'hammer', .5, .85, .34, { alt: () => { } }); for (let i = 0; i < 3; i++) b.geo('oak', lathe([[0, 0], [.03, 0], [.034, .02], [.02, .16], [.024, .2], [0, .2]], 12), -.62 + i * .1, .85, .18, { c: mul(OAK, .8 + i * .15) }); for (let i = 0; i < 9; i++) W2(b, 'leather', .05, .2 + (i * 3 % 4) * .012, .15, -.5 + i * .056, .33, .3, { c: [[.4, .2, .14], [.24, .3, .24], [.32, .24, .18]][i % 3], r: .004 }); b.solid(0, .32, 1.5, .62);
    W2(b, 'oak', .8, .09, .03, .05, 1.78, .02, { c: mul(c, .9) }); for (let i = 0; i < 4; i++) rod(b, 'iron', [[-.27 + i * .21, 1.78, .03], [-.27 + i * .21, 1.76, .1], [-.27 + i * .21, 1.8, .12]], .006, { n: 8 });
    // the coat, still on its hook
    b.geo('soft', lathe([[.02, 0], [.09, -.03], [.14, -.12], [.155, -.4], [.17, -.8], [.16, -.82], [.13, -.4], [.02, -.1]].reverse().map(p => [p[0], p[1] + .9]), 26), .36, .88, .13, { c: [.3, .31, .35], s: [1, 1, .55], uvs: [3, 3] }); b.geo('soft', new THREE.SphereGeometry(.11, 18, 10, 0, TAU, 0, PI / 2), -.27, 1.68, .12, { c: [.26, .24, .22], s: [1, .8, 1], uvs: [1, 1] }); b.geo('soft', new THREE.CylinderGeometry(.13, .135, .015, 24), -.27, 1.68, .13, { c: [.22, .2, .18] }); });
  chair(b, -1.35, 1.2, -PI / 2, { c: [.4, .29, .22], seat: [.36, .22, .16], h: .92 }); Room.lantern(b, -1.2, 2.35, -1.35, H - .17); Room.lantern(b, 1.25, 2.35, 1.3, H - .17);
  // marks on the wall: every five years he cut a small line
  inside(b, W / 2, 0, 1.55, -PI / 2, () => { for (let i = 0; i < 31; i++) { const g = Math.floor(i / 5), k = i % 5; b.box('black', -.42 + g * .17 + (k < 4 ? k * .028 : .042), 1.4 - (g > 5 ? 0 : 0), .003, .007, .12, .002, k === 4 ? { rz: 1.0, no: 'n' } : { no: 'n' }); } }); // thirty-one of them
  // a ladder up to the bell, with the hatch open
  { const x = 1.75, z = 1.72; b.box('black', x, H - .012, z, .74, .01, .74); for (const s of [-1, 1]) rod(b, 'oak', [[x + s * .2, 0, z - .55], [x + s * .2, H, z + .1]], .025, { n: 1, k: 8, c: [.55, .42, .32] }); for (let i = 1; i < 14; i++) { const t = i / 14; rod(b, 'oak', [[x - .2, t * H, z - .55 + t * .65], [x + .2, t * H, z - .55 + t * .65]], .015, { n: 1, k: 6, c: [.55, .42, .32] }); } rod(b, 'soft', [[x + .34, H, z + .1], [x + .33, 2.2, z + .11], [x + .35, 1.3, z + .1]], .013, { n: 10, c: [.75, .62, .44] }); b.solid(x, z - .3, .5, .6); }
  // odds and ends: a coil of old rope, an oil can, feathers and a nest on the ledge
  { const q = [2.0, -2.02]; for (let i = 0; i < 4; i++) b.geo('soft', new THREE.TorusGeometry(.24 - i * .012, .028, 8, 30), q[0] + (i % 2) * .012, .03 + i * .05, q[1], { rx: PI / 2, c: [.62, .5, .36], uvs: [9, 1] }); Room.basket(b, -2.05, 0, -2.0, .2, .3, {}); for (let i = 0; i < 26; i++) { const a = r() * TAU, k = .06 + r() * .07; rod(b, 'soft', [[1.95 + Math.cos(a) * k - W / 2 * 0, 1.17 + r() * .04, -W / 2 + .1 + Math.sin(a) * k * .6], [1.95 + Math.cos(a + 1.1) * k, 1.18 + r() * .05, -W / 2 + .1 + Math.sin(a + 1.1) * k * .6]], .004, { n: 1, k: 4, c: [.55, .45, .32] }); } for (const [x, z] of [[-.04, .02], [.035, -.02]]) b.geo('soft', new THREE.SphereGeometry(.018, 10, 8), 1.95 + x, 1.2, -W / 2 + .1 + z, { c: [1, .98, .92], s: [1, 1.2, 1] }); for (let i = 0; i < 7; i++) b.geo('page', new THREE.PlaneGeometry(.05, .012), 1.4 + r() * 1.0, .006 + i * .0004, -1.7 - r() * .7, { rx: -PI / 2, ry: 0, rz: r() * 6, c: [.8, .8, .84] }); }
  void To; void rbox; void V3; void lerp;
}

// ---------- what moves ----------
const me = (p, g, m, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
let RUST = null; const rust = () => RUST ||= new THREE.MeshStandardMaterial({ color: 0x6a3a20, roughness: .95, metalness: .3 });
function movement(I) {
  const g = I.rig = new THREE.Group(), T = tower(), R = I.R = { sp: [] }; I.scene.add(g); I.rigK = key(); const br = cmat('brass'), st = cmat('steel'), wheel = (n, r, x, y, z, v, m, sp = 6) => { const o = me(g, gear(n, r, { th: .035, sp, hub: r * .16 }), m || br, x, y, z); rodZ(g, x, y, z); R.sp.push([o, v]); return o; };
  const ok = T.wheels || going(); if (ok) { wheel(84, .34, -.58, .66, .3, 1); wheel(84, .34, .62, .66, .3, -.7); wheel(60, .24, 0, .94, .24, -3.2); } else for (const [x, a, b] of [[-.52, .5, .2], [.46, -.4, -.3]]) { const o = me(g, gear(84, .34, { th: .03, sp: 6, hub: .05 }), rust(), x, .37, .16); o.rotation.set(-1.05 + a * .3, b, a); } // what is left of them lies in the frame
  wheel(36, .15, -.24, 1.12, .16, 9, ok ? br : rust(), 5); wheel(30, .12, .34, 1.08, .2, -11, ok ? br : rust(), 5); const e = R.esc = me(g, scape(30, .14, { th: .02 }), ok ? st : rust(), -.02, 1.1, -.24); rodZ(g, -.02, 1.1, -.24); void e;
  R.anc = new THREE.Group(); R.anc.position.set(-.02, 1.1 + .175, -.24); g.add(R.anc); if (T.anchor || going()) me(R.anc, anchor(.14, .175, { th: .024, w: .02 }), st);
  // the pendulum: a wooden rod as long as a person, with an iron bob. It swings behind the frame
  R.pend = new THREE.Group(); R.pend.position.set(-.02, 1.5, -.56); g.add(R.pend); me(R.pend, new THREE.BoxGeometry(.035, 1.24, .014), new THREE.MeshStandardMaterial({ color: 0x5a3a26, roughness: .7 }), 0, -.6, 0); const bob = me(R.pend, new THREE.SphereGeometry(.17, 30, 18), IRON(), 0, -1.16, 0); bob.scale.set(1, 1, .34); me(g, new THREE.BoxGeometry(.16, .06, .3), IRON(), -.02, 1.52, -.44);
  // ropes and weights
  const ro = new THREE.MeshStandardMaterial({ color: 0xb09468, roughness: .95 }), line = p => { const c = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CurvePath().add ? path(p) : null, 24, .012, 6), ro); c.castShadow = true; g.add(c); }; for (const s of [-1, 1]) { const x = s < 0 ? -.58 : .62, X = s * 2.12; if (T.ropes || going()) { line([[x, .78, 0], [s * .69, H - .3, 0]]); line([[s * .6, H - .21, 0], [X, H - .21, -.95]]); line([[X + s * .09, H - .3, -.95], [X + s * .02, .06, -.95]]); for (let i = 0; i < 6; i++) { const q = new THREE.Mesh(new THREE.TorusGeometry(.142, .013, 6, 30), ro); q.position.set(x, .66, -.17 + i * .06); g.add(q); } } else line([[x, .55, .02], [x - s * .1, .34, .24], [x + s * .1, .03, .55], [x + s * .5, .02, .62]]); }
  // the hands, seen from behind, and the light in the dials
  R.hands = []; R.dial = []; for (let i = 0; i < 4; i++) { const q = new THREE.Group(); q.rotation.y = i * PI / 2; g.add(q); const d = new THREE.Mesh(new THREE.CircleGeometry(DR, 48), backDial()); d.position.set(0, DY, -W / 2 + .06); q.add(d); const L = [.66, .98].map((l, k) => { const h = new THREE.Mesh(new THREE.ShapeGeometry(new THREE.Shape([[-.03, -.16], [.03, -.16], [.034, l * .62], [.075, l * .72], [0, l], [-.075, l * .72], [-.034, l * .62]].map(p => new THREE.Vector2(...p)))), HANDM ||= new THREE.MeshBasicMaterial({ color: 0x2a221c, side: THREE.DoubleSide, transparent: true, opacity: .84 })); h.position.set(0, DY, -W / 2 + .075 + k * .008); q.add(h); return h; }); R.hands.push(L); const s = new THREE.Mesh(new THREE.CylinderGeometry(.011, .011, W / 2 - .1, 8), IRON()); s.rotation.x = PI / 2; s.position.set(0, DY, -W / 4); q.add(s); R.sp.push([s, 0]); }
}
let HANDM = null; const path = p => new THREE.CatmullRomCurve3(p.map(q => V3(...q)), false, 'catmullrom', p.length > 2 ? .4 : 0), rodZ = (g, x, y, z) => { const s = new THREE.Mesh(new THREE.CylinderGeometry(.013, .013, .72, 10), cmat('steel')); s.rotation.x = PI / 2; s.position.set(x, y, 0); void z; g.add(s); };
const key = () => { const T = tower(); return [T.wheels ? 1 : 0, T.anchor ? 1 : 0, T.ropes ? 1 : 0, going() ? 1 : 0].join(''); };
export const TOWER = {
  id: 'tower', n: 'The clock tower', at: [1.98, 1.95, .5], from: { city: [1.98, 1.95, .5], works: [0, 1.55, 0] }, sun: [-3, 7, -8], hemi: 1.05, hemiN: .4, sunK: 2.4, mood: { exposure: 1.08, bloom: .1, vig: .6, sat: 1.02 }, step: 'wood', noCast: [],
  build(b, I) { building(b, I); I.lamp(-1.2, 2.35, -1.35, 6, { f: 0 }); I.lamp(1.25, 2.35, 1.3, 6, { f: 0 }); I.spot('out', 1.98, 1.1, W / 2 - .05, 'Down to Guild Row', 1.9); I.spot('works', 0, 1.0, .3, () => going() ? 'Look after the tower clock' : 'The tower clock', 2.3); I.spot('book', -W / 2 + .3, .9, 1.1, 'The book on the bench', 1.8); I.spot('coat', -W / 2 + .1, 1.5, .78, 'An old coat', 1.6); I.spot('marks', W / 2 - .02, 1.45, 1.6, 'Marks on the wall', 1.6); I.spot('ladder', 1.75, 1.6, 1.45, 'The ladder to the bell', 1.5); I.spot('dial', 0, 2.3, -W / 2 + .1, 'Look out through the dial', 1.9); },
  people(I) { I.who('henrike', -.95, 1.35, 2.2, 'clasp', { r: 2.4, when: () => !!S.clk?.up }); },
  enter(I) { if (!I.rig || I.rigK !== key()) { if (I.rig) I.scene.remove(I.rig); movement(I); } },
  tick(I, dt = 1 / 60) {
    if (!I.R) return; if (I.rigK !== key()) { I.scene.remove(I.rig); movement(I); } const R = I.R, on = going(), h = towerHour(), n = I.night ?? 0; I.k = damp(I.k ?? (on ? 1 : 0), on ? 1 : 0, .8, dt); backDial().color.setRGB(lerp(1.7, .16, n), lerp(1.65, .19, n), lerp(1.5, .3, n));
    for (const [a, b] of R.hands) { a.rotation.z = (h % 12) / 12 * TAU; b.rotation.z = (h % 1) * TAU; } const t = I.t, T = 1.25, s = t / T, f = Math.floor(s); R.pend.rotation.z = .075 * I.k * Math.sin(t * PI / T); R.anc.rotation.z = .13 * I.k * Math.sin(t * PI / T); if (I.k > .5) { const q = f + smooth(0, .16, s % 1); for (const [o, v] of R.sp) if (v) o.rotation.z = v * q * .012; R.esc.rotation.z = -q * TAU / 60; if (f !== I.bt) { I.bt = f; sfx('tick', .55); } }
  },
};
// ---------- behind the work when it is done up here ----------
let SET = null; export function towerSet(hr) {
  sky(hr ?? S?.hour ?? 10); if (SET) return SET; Room.roomMats(); if (!MATS.lead) To.townMats?.(new Builder()); const b = new Builder(), z = -.62, top = .84, U = 20; To.wall(b.at(0, 0, z), 'ashlar', -3, 3, 0, 3.4, 0, [], STONE, { lo: .72, hi: .74 }); b.at(0, 0, 0); b.geo('dress', new THREE.TorusGeometry(.78, .07, 10, 64), 0, 1.62, z + .03, { c: [.86, .83, .76], uvs: [8, .5] }); W2(b, 'beam', 3.4, .12, .9, 0, top - .06, -.06, { c: [.5, .37, .28], r: .015 }); for (const x of [-.95, 1.0]) { b.geo('oak', lathe([[0, 0], [.03, 0], [.034, .02], [.02, .16], [.024, .2], [0, .2]], 14), x, top, -.42, { c: OAK }); } put(b, 'lantern', -.72, top, -.38, { s: .8, alt: () => { } }); for (let i = 0; i < 3; i++) b.geo('soft', new THREE.TorusGeometry(.13 - i * .008, .016, 8, 28), .74, top + .018 + i * .028, -.36, { rx: PI / 2, c: [.66, .54, .38], uvs: [9, 1] });
  const g = new THREE.Group(); b.build(g, {}); const d = new THREE.Mesh(new THREE.CircleGeometry(.76, 64), backDial()); d.position.set(0, 1.62, z + .035); g.add(d); backDial().color.setRGB(1.1, 1.05, .95); g.traverse(o => { if (o.isMesh) o.userData.keep = 1; }); g.scale.setScalar(U); g.position.set(0, -top * U, 0); void defMat; return SET = g;
}
