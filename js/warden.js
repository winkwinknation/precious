// The Warden of Caldmere: what the ninth wall means, what is lying in the harbour, and how the whole town builds the parts that were never made.
// Favours: ninth9, then frame, then hands, move, lamp, face, heart and word in any order, and great, which goes from the first part to the last evening.
// The figure is in wardenkit.js, the place where it is built in wardenset.js, the crane in craft_hoist.js, the last evening in craft_wake.js, the town under the water in tide.js.
import { THREE, V3, RNG, PI, TAU, clamp, lerp } from './core.js';
import { S, GEMS, changed, itemName, gemValue, pay } from './state.js';
import { SIDE, start as begin, advance } from './errands.js';
import { btn, el, toast, close, crowns } from './ui.js';
import { sfx } from './audio.js';
import { note, sheet, rows, row, kit, tiles, empty } from './panels.js';
import * as Sw from './spellwork.js';
import { SP, spend } from './spells.js';
import * as Look from './lookat.js';
import * as Up from './upstairs.js';
import { more } from './folk.js';
import { ARMS } from './arms.js';
import { isClock } from './clocks.js';
import { isWood } from './joins.js';
import { Person, CROWD } from './people.js';
import { Z, FLOOR, ground } from './city.js';
import { canvas, tex } from './props.js';
import { W2, rod } from './indoors.js';
import { Gaze } from './craft_field4.js';
import { statue } from './wardenkit.js';


import { own as own_ } from './roadkit.js';

import { CISTERN } from './rooms8.js';
import { chair } from './indoors.js';
import { FOUNT } from './sbtown.js';
import { hooks as wearing } from './wear.js';
import * as Town from './townlife.js';

import { smooth, damp, noise3, input } from './core.js';
import { craft as ui } from './ui.js';
import { loop, hum, setArea } from './audio.js';
import { light as light$craft_wake } from './tex.js';
import { mats as houseMats, doll, vase } from './housekit.js';
import { held } from './craft_field.js';

import { Warden } from './wardenkit.js';
import { SEA } from './sea.js';
import { own as own$craft_wake } from './roadkit.js';
import { lathe } from './designs.js';

import { look, Particles } from './core.js';
import { stopLoops } from './audio.js';
import { CAST } from './people.js';
import { HY } from './wardenkit.js';

import { own as own$craft_hoist } from './roadkit.js';

import { light as light$wardenset } from './tex.js';
import { mul } from './indoors.js';
import { rbox, grid } from './props.js';
import { own as own$wardenset, bx } from './roadkit.js';
import { mats as mats$wardenset } from './wardenkit.js';
// ---- wardenset.js
const $wardenset = (() => {
// The place at the end of the quay where the Warden is built: a stone platform in the water, a gangway, the largest crane that the town has ever had, and a barge that brings everything.
// warden.js says when it is there, craft_hoist.js works the crane.









const PY = -1.16, AT = [78.6, PY, 71.5, -PI / 2]; // the top of the platform, and where the Warden sits: x, y, z, which way it looks
const STAGE = [68, 62.6, 85.4, 81.4], GANG = [57.6, 70.0, 68.6, 73.2], RAMP = [57.8, 60.8]; // x0, z0, x1, z1: where you can walk
const MAST = [83.6, 80.0], REACH = 10.05, HEAD = 18.4, TIP = 17.0, HEEL = 2.4;
const CRANE = { x: MAST[0], z: MAST[1], reach: REACH, tip: PY + TIP, over: Math.atan2(AT[2] - MAST[1], AT[0] - MAST[0]), barge: Math.atan2(8.2, -5.9) }; // the angle over the Warden's lap, and over the barge
const ASH = [.86, .82, .74], OAK = [.80, .92, .86], OLD = [.50, .56, .54], IR = [.62, .62, .66], ROPE = [.66, .54, .36];

// ---------- the platform ----------
const platform = b => {
  const r = RNG(14), [x0, z0, x1, z1] = [STAGE[0] - .7, STAGE[1] - .7, STAGE[2] + .7, STAGE[3] + .7], n = light$wardenset() ? 5 : 9, m = light$wardenset() ? 5 : 9, H = 4.6;
  const W = (x1 - x0) / n, D = (z1 - z0) / m; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const e = i === 0 || j === 0 || i === n - 1 || j === m - 1, k = .84 + r() * .24; W2(b, 'ashlar', W - .02, .42, D - .02, x0 + (i + .5) * W, PY - .21 + (e ? .0 : -.012 * r()), z0 + (j + .5) * D, { c: mul(ASH, k), r: .03 }); }
  for (const [X, Z, w, d] of [[(x0 + x1) / 2, z0 + .15, x1 - x0, .3], [(x0 + x1) / 2, z1 - .15, x1 - x0, .3], [x0 + .15, (z0 + z1) / 2, .3, z1 - z0], [x1 - .15, (z0 + z1) / 2, .3, z1 - z0]]) bx(b, 'ashlar', X, PY - .42 - H / 2, Z, w, H, d, { c: mul(ASH, .72) });
  // green under the water line, iron rings, and fenders of old rope
  for (const [X, Z, w, d] of [[(x0 + x1) / 2, z0, x1 - x0 + .04, .04], [(x0 + x1) / 2, z1, x1 - x0 + .04, .04], [x0, (z0 + z1) / 2, .04, z1 - z0 + .04]]) bx(b, 'soft', X, SEA + .06, Z, w, .5, d, { c: [.12, .17, .08] });
  for (let i = 0; i < 4; i++) { b.geo('soft', new THREE.TorusGeometry(.34, .11, 8, 18), x0 - .08, PY - .9, lerp(z0 + 2, z1 - 2, i / 3), { ry: PI / 2, c: mul(ROPE, .6) }); b.geo('soft', new THREE.TorusGeometry(.34, .11, 8, 18), lerp(x0 + 2, x1 - 2, i / 3), PY - .9, z1 + .08, { c: mul(ROPE, .6) }); }
};
const seat = b => { // three courses of large blocks
  const [X, , Z] = AT, r = RNG(5); for (let j = 0; j < 3; j++) { const w = 4.7 - j * .22, d = 3.7 - j * .18, n = j % 2 ? 3 : 2; for (let i = 0; i < n; i++) W2(b, 'ashlar', d, 1, w / n - .02, X + 1.0, PY + .5 + j, Z - w / 2 + (i + .5) * w / n, { c: mul(ASH, .86 + r() * .2), r: .05 }); }
};
const gang = b => { // planks over the edge of the quay
  const [x0, z0, x1, z1] = [57.8, 69.7, 67.6, 73.5], r = RNG(3), y = x => PY - .34 * (1 - clamp((x - RAMP[0]) / (RAMP[1] - RAMP[0]))); for (const z of [z0 + .3, (z0 + z1) / 2, z1 - .3]) { rod(b, 'oak', [[RAMP[1] - .2, PY - .20, z], [x1 + .2, PY - .20, z]], .13, { n: 1, k: 8, c: OLD }); } const n = 34; for (let i = 0; i < n; i++) { const x = lerp(x0 + .1, x1, (i + .5) / n), a = Math.atan2(y(x + .05) - y(x - .05), .1); b.geo('oak', rbox((x1 - x0) / n - .015, .07, z1 - z0 + (r() - .5) * .14, .012, 1), x, y(x) - .035, (z0 + z1) / 2, { rz: a, c: mul(OAK, .72 + r() * .4) }); }
  for (const z of [z0 + .05, z1 - .05]) { for (let i = 0; i < 4; i++) { const x = lerp(62.6, 67.3, i / 3); rod(b, 'oak', [[x, PY - .3, z], [x, PY + .98, z]], .055, { n: 1, k: 7, c: OLD }); } rod(b, 'soft', [...Array(13)].map((_, i) => { const t = i / 12 * 3, f = t % 1; return [lerp(62.6, 67.3, t / 3), PY + .92 - .15 * Math.sin(f * PI), z]; }), .022, { n: 26, k: 5, c: ROPE }); } for (const x of [63.8, 66.6]) for (const z of [z0 + .3, z1 - .3]) rod(b, 'oak', [[x, PY - .3, z], [x, PY - 4.8, z]], .15, { n: 1, k: 8, c: mul(OLD, .7) });
};
// what lies about while the work goes on
const mess = b => { const r = RNG(21); for (let i = 0; i < 7; i++) W2(b, 'oak', 4.4, .12, .26, 72.4 + (i % 2) * .1, PY + .06 + Math.floor(i / 4) * .125, 64.0 + (i % 4) * .3, { c: mul(OAK, .7 + r() * .4), r: .01 }); for (const [x, z, s] of [[70.2, 79.4, 1], [71.1, 79.9, .8], [70.5, 80.3, .7]]) W2(b, 'oak', s, s * .8, s, x, PY + s * .4, z, { ry: r() * 1.2, c: mul(OAK, .6 + r() * .3), r: .03 }); for (let i = 0; i < 3; i++) b.geo('soft', new THREE.TorusGeometry(.42, .065, 6, 22), 83.4, PY + .07 + i * .12, 65.4, { rx: PI / 2, c: mul(ROPE, .9 + i * .06) });
  // the steam box in which the ribs are bent, on its little stove
  W2(b, 'oak', 1.0, .7, 6.0, 83.8, PY + 1.35, 70.4, { c: OLD, r: .04 }); for (const z of [68, 70.4, 72.8]) W2(b, 'iron', 1.06, .76, .1, 83.8, PY + 1.35, z, { c: IR, r: .02 }); for (const z of [68.4, 72.4]) W2(b, 'brick', .9, 1.0, .9, 83.8, PY + .5, z, { c: [.9, .6, .5], r: .03 }); };

// ---------- the crane: a mast that is held by ropes, and a boom that turns round it ----------
const mast = b => {
  const [X, Z] = MAST; for (const a of [0, PI / 2]) b.geo('oak', rbox(5.0, .42, .5, .05, 1), X, PY + .22 + a * .26, Z, { ry: a + .5, c: OLD }); b.geo('oak', new THREE.CylinderGeometry(.27, .44, HEAD, light$wardenset() ? 12 : 22), X, PY + HEAD / 2, Z, { c: OAK }); for (const y of [.9, 1.9, 6, 10, 14, 17.9]) b.geo('iron', new THREE.CylinderGeometry(1, 1, .16, light$wardenset() ? 14 : 24, 1, true), X, PY + y, Z, { s: [lerp(.46, .29, y / HEAD), 1, lerp(.46, .29, y / HEAD)], c: IR }); b.geo('gilt', new THREE.SphereGeometry(.3, 14, 10), X, PY + HEAD + .2, Z, { c: [1, .8, .42] });
  for (const [gx, gz] of [[STAGE[2] + .3, STAGE[1] - .2], [STAGE[2] + .3, STAGE[3] + .3], [STAGE[0] - .2, STAGE[3] + .3]]) { rod(b, 'soft', [[X, PY + HEAD - .4, Z], [gx, PY + .1, gz]], .035, { n: 1, k: 5, c: ROPE }); b.geo('iron', new THREE.TorusGeometry(.14, .035, 6, 14), gx, PY + .12, gz, { c: IR }); }
};
const boom = b => { // points along +x
  const L = Math.hypot(REACH - .5, TIP - HEEL), a = Math.atan2(TIP - HEEL, REACH - .5); b.geo('oak', new THREE.CylinderGeometry(.17, .30, L, light$wardenset() ? 10 : 18), .5 + (REACH - .5) / 2, HEEL + (TIP - HEEL) / 2, 0, { rz: a - PI / 2, c: mul(OAK, 1.08) }); for (const t of [.02, .25, .5, .75, .98]) b.geo('iron', new THREE.CylinderGeometry(1, 1, .14, 16, 1, true), lerp(.5, REACH, t), lerp(HEEL, TIP, t), 0, { rz: a - PI / 2, s: [lerp(.32, .19, t), 1, lerp(.32, .19, t)], c: IR }); W2(b, 'iron', 1.1, .3, 1.1, 0, HEEL - .1, 0, { c: IR, r: .06 }); for (const z of [-.12, .12]) rod(b, 'soft', [[0, HEAD - .2, z * .5], [REACH - .1, TIP + .05, z]], .028, { n: 1, k: 5, c: ROPE });
  b.geo('iron', new THREE.TorusGeometry(.24, .07, 8, 22), REACH, TIP - .28, 0, { c: IR }); for (const z of [-.14, .14]) W2(b, 'iron', .1, .62, .05, REACH, TIP - .12, z, { c: IR, r: .01 }); rod(b, 'soft', [[REACH - .24, TIP - .25, 0], [.7, HEEL + .5, .3], [0, 1.2, .9]], .026, { n: 2, k: 5, c: ROPE });
};
const hook = b => { b.geo('iron', lathe([[0, .52], [.16, .5], [.2, .38], [.2, .2], [.14, .08], [0, .06]].reverse(), 18), 0, 0, 0, { c: IR }); rod(b, 'iron', [[0, .1, 0], [0, -.12, 0], [.14, -.3, 0], [.05, -.46, 0], [-.14, -.4, 0], [-.17, -.24, 0]], .05, { n: 16, k: 8, c: IR }); };
// the winch: a drum in a frame, with a large wheel to turn. It looks along +z
const winchF = b => { for (const x of [-.62, .62]) { for (const z of [-.5, .5]) rod(b, 'oak', [[x, 0, z], [x, 1.2, 0]], .085, { n: 1, k: 8, c: OAK }); W2(b, 'oak', .2, .16, 1.5, x, .08, 0, { c: OLD, r: .02 }); } W2(b, 'oak', 1.5, .16, .2, 0, .08, -.6, { c: OLD, r: .02 }); };
const winchW = b => { b.geo('oak', new THREE.CylinderGeometry(.19, .19, 1.2, 16).rotateZ(PI / 2), 0, 0, 0, { c: OAK }); b.geo('soft', new THREE.CylinderGeometry(.235, .235, .72, 16).rotateZ(PI / 2), 0, 0, 0, { c: ROPE }); for (let i = 0; i < 9; i++) b.geo('soft', new THREE.TorusGeometry(.235, .035, 5, 18), -.32 + i * .08, 0, 0, { ry: PI / 2, c: mul(ROPE, .9 + (i % 2) * .14) }); };
const wheelR = .82; const wheel = b => { b.geo('oak', new THREE.TorusGeometry(wheelR, .055, 10, 44), 0, 0, 0, { c: OAK }); b.geo('iron', new THREE.TorusGeometry(wheelR + .05, .016, 6, 44), 0, 0, 0, { c: IR }); for (let i = 0; i < 4; i++) { const a = i / 4 * PI; rod(b, 'oak', [[Math.cos(a) * wheelR, Math.sin(a) * wheelR, 0], [-Math.cos(a) * wheelR, -Math.sin(a) * wheelR, 0]], .035, { n: 1, k: 8, c: mul(OAK, .9) }); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = Math.cos(a), s = Math.sin(a); rod(b, 'oak', [[c * wheelR, s * wheelR, 0], [c * (wheelR + .22), s * (wheelR + .22), 0]], .032, { n: 1, k: 8, c: mul(OAK, 1.1) }); } b.geo('iron', new THREE.CylinderGeometry(.13, .13, .16, 18).rotateX(PI / 2), 0, 0, 0, { c: IR }); };
const hull = b => { const n = light$wardenset() ? 10 : 18; b.geo('oak', grid(n, 6, (u, v) => { const x = lerp(-5.4, 5.4, u), k = Math.min(1, (1 - Math.abs(u * 2 - 1)) * 5 + .25), a = v * PI, w = 2.7 * Math.pow(k, .3); return [x, .35 - Math.pow(Math.sin(a), .55) * 1.25, -Math.cos(a) * w, u * 7, v * 4, .7]; }, { exact: 1, flip: 1 }), 0, 0, 0, { c: OLD, ds: 1 }); for (let i = 0; i < 22; i++) W2(b, 'oak', .46, .09, 5.0, -5.0 + i * .476, .30, 0, { c: mul(OAK, .6 + ((i * 7) % 5) * .08), r: .01 }); for (const z of [-2.62, 2.62]) W2(b, 'oak', 10.4, .2, .16, 0, .42, z, { c: OLD, r: .03 }); for (const x of [-4.8, 4.8]) for (const z of [-2.2, 2.2]) b.geo('iron', new THREE.CylinderGeometry(.1, .13, .5, 12), x, .55, z, { c: IR }); };

const K = {}; const kit = (k, f) => (K[k] ||= own$wardenset(f)).clone();
class Yard {
  // work: is it still being built? If not, only the platform, the stone seat and the gangway are left
  constructor(work = 1) {
    mats$wardenset(); const g = this.g = new THREE.Group(); g.add(kit('platform', platform), kit('seat', seat), kit('gang', gang)); this.work = work; if (!work) return; g.add(kit('mess', mess), kit('mast', mast)); const j = this.jib = new THREE.Group(); j.position.set(MAST[0], PY, MAST[1]); j.add(kit('boom', boom)); g.add(j); this.hook = kit('hook', hook); g.add(this.hook);
    this.rope = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, 1, 7), this.rm = new THREE.MeshStandardMaterial({ color: 0x8a7048, roughness: .95 })); this.rope.castShadow = true; g.add(this.rope); const w = this.winch = new THREE.Group(); g.add(w); w.position.set(75.4, PY, 80.0); w.rotation.y = -PI / 2; w.add(kit('winchF', winchF)); const d = this.drum = new THREE.Group(); d.position.y = 1.14; w.add(d); d.add(kit('winchW', winchW)); const q = this.wheel = new THREE.Group(); q.position.set(0, 1.14, -.0); w.add(q); const h = kit('wheel', wheel); h.rotation.y = PI / 2; h.position.x = -.86; q.add(h);
    this.barge = kit('hull', hull); this.barge.position.set(CRANE.x + Math.cos(CRANE.barge) * REACH, SEA + .35, CRANE.z + Math.sin(CRANE.barge) * REACH); this.barge.rotation.y = .06; g.add(this.barge); this.set(CRANE.over + .55, 5);
  }
  // a: the angle of the boom. len: how much rope is out. sx, sz: how far the hook has swung out
  set(a, len, sx = 0, sz = 0) { this.a = a; this.len = len; const R = this.reach ||= REACH; this.jib.rotation.y = -a; this.jib.scale.x = R / REACH; const x = CRANE.x + Math.cos(a) * R, z = CRANE.z + Math.sin(a) * R, y = CRANE.tip - .45, X = x + sx, Z = z + sz, Y = y - Math.sqrt(Math.max(.1, len * len - sx * sx - sz * sz)); this.hook.position.set(X, Y, Z); const d = (this.dv ||= V3()).set(X - x, Y + .5 - y, Z - z), L = d.length(); this.rope.scale.y = L; this.rope.position.set((X + x) / 2, (Y + .5 + y) / 2, (Z + z) / 2); this.rope.quaternion.setFromUnitVectors(V3(0, -1, 0), d.normalize()); return this.hook.position; }
  turn(a) { this.wheel.rotation.x = a; this.drum.rotation.x = a; }
  tick(t) { if (!this.work) return; this.barge.position.y = SEA + .35 + .05 * Math.sin(t * .8); this.barge.rotation.z = .012 * Math.sin(t * .63); }
}
const SOLID = work => { const S = [{ x: AT[0] + 1.0, z: AT[2], hx: 1.9, hz: 2.4 }, { x: AT[0] - 3.9, z: AT[2] + 1.05, hx: 1.3, hz: .65 }, { x: AT[0] - 3.9, z: AT[2] - 1.05, hx: 1.3, hz: .65 }]; if (work) S.push({ x: MAST[0], z: MAST[1], hx: 1.3, hz: 1.3 }, { x: 75.4, z: 80.0, hx: .8, hz: 1.2 }, { x: 72.4, z: 64.4, hx: 2.3, hz: .7 }, { x: 70.6, z: 79.8, hx: 1.0, hz: .9 }, { x: 83.8, z: 70.4, hx: .7, hz: 3.2 }); return S; };
// how high the ground is there, for city.js FLOOR
const floorAt = (x, z) => x < RAMP[0] ? undefined : x > STAGE[0] - .7 && z > STAGE[1] - .7 && z < STAGE[3] + .7 ? PY : z > 69.7 && z < 73.5 ? PY - .34 * (1 - clamp((x - RAMP[0]) / (RAMP[1] - RAMP[0]))) : undefined;
return { AT, PY, GANG, RAMP, STAGE, CRANE, wheelR, Yard, SOLID, floorAt };
})();
const { Yard, SOLID, STAGE, GANG, AT, PY, floorAt } = $wardenset;
const { CRANE } = $wardenset;
// ---- craft_hoist.js
const $craft_hoist = (() => {
// At the crane: wind the load up from the barge, swing it round over the Warden, wait until it hangs still, and let it down into its place.
// It happens in the town itself. The town goes on by itself in the meantime, only the camera and your hands are somewhere else.












const G0 = 15, ROPE = [.66, .54, .36], DECK = -2.28;
const SAY = { legs: 'the legs', frame: 'the ribs', hands: 'the hands', move: 'the movement', lamp: 'the lamp', face: 'the head', heart: 'the heart', word: 'the ring with the names' };
// The town, while a scene is going on in it. Its own camera and the person who walks about in it are not needed for the moment
class InTown {
  constructor(city, stand) { this.city = city; this.scene = city.scene; this.camera = new THREE.PerspectiveCamera(46, innerWidth / innerHeight, .08, city.camera.far); this.t = 0; const w = city.w; this.was = [w.pos.clone(), w.yaw, w.pitch]; w.pos.set(...stand); this.cp = V3(); this.cl = V3(); this.look = V3(); this.ease = 2.6; this.shake = 0; this.folk = []; this.fov = 46; this.hot0 = city.hot; city.hot = []; this.sparks = new Particles(this.scene, 500, true); this.dust = new Particles(this.scene, 500, false); }
  people(L) { for (const [k, x, z, yaw, act] of L) { const p = new Person(typeof k === 'string' ? CAST[k] : k, this.scene); p.place(x, ground(x, z), z, yaw); p.act = act; this.folk.push(p); } }
  cam(p, l, fov, snap) { this.cp.set(...p); this.cl.set(...l); if (fov) this.fov = fov; if (snap) { this.camera.position.copy(this.cp); this.look.copy(this.cl); this.camera.fov = this.fov; this.camera.updateProjectionMatrix(); } }
  town(dt) { // the town goes on, and gets nothing of what you are doing
    this.t += dt; const c = this.city, I = input, K = ['k', 'hit', 'dx', 'dy', 'down', 'press', 'release', 'ax', 'ay', 'wheel'], was = K.map(k => I[k]); I.k = {}; I.hit = {}; I.dx = I.dy = I.ax = I.ay = I.wheel = 0; I.down = I.press = I.release = false; c.w.frozen = true; c.update(dt); K.forEach((k, i) => { I[k] = was[i]; });
    const k = 1 - Math.exp(-this.ease * dt); this.camera.position.lerp(this.cp, k); this.look.lerp(this.cl, k); if (Math.abs(this.camera.fov - this.fov) > .02) { this.camera.fov = damp(this.camera.fov, this.fov, this.ease, dt); this.camera.updateProjectionMatrix(); } if (this.shake > .002) { this.shake *= Math.exp(-dt * 5); this.camera.position.x += (Math.random() - .5) * this.shake; this.camera.position.y += (Math.random() - .5) * this.shake; }
    this.camera.lookAt(this.look); this.camera.updateMatrixWorld(); c.dome?.position.copy(this.camera.position); for (const p of this.folk) p.update(dt); this.sparks.update(dt); this.dust.update(dt); look.dof = 0;
  }
  puff(x, y, z, n, w = 1, c = [.62, .58, .5]) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.3, q = Math.random() * w; this.dust.add(x + Math.cos(a) * q, y, z + Math.sin(a) * q, Math.cos(a) * .9, .3 + Math.random() * .7, Math.sin(a) * .9, { life: 1 + Math.random(), size: .2, size1: 1.0, c, a: .22, drag: 1.4, fadeIn: .1 }); } }
  leave() { const c = this.city, w = c.w; w.pos.copy(this.was[0]); w.yaw = this.was[1]; w.pitch = this.was[2]; w.frozen = false; c.hot = this.hot0; for (const p of this.folk) { p.root.removeFromParent(); p.dispose?.(); } for (const q of [this.sparks, this.dust]) { q.o.removeFromParent(); q.g.dispose(); q.m.dispose(); } stopLoops(); ui.hide(); }
}

class Hoist extends InTown {
  // o: { city, yard, k: which part, mien, cols, fig: what is there already, folk, ease, text, onDone(q), onCancel }
  constructor(o) {
    super(o.city, [66, PY, 70.4]); this.o = o; const Y = this.Y = o.yard, k = o.k, ez = o.ease || 0; this.w = statue({ parts: [k], mien: o.mien, cols: o.cols }, {}); const m = this.w.out, box = new THREE.Box3().setFromObject(m), ctr = box.getCenter(V3()); this.w.wake = 0; this.w.tick = 0; this.w.glow = 0; this.w.names = 0; this.w.lampK = 0; this.w.update(.01); this.low = box.min.y;
    // what it hangs on, and where the hook has to be in the end
    const top = this.top = box.max.y + (k === 'word' ? 1.7 : k === 'lamp' ? .35 : k === 'hands' ? 2.3 : 1.15), L = this.load = new THREE.Group(); L.rotation.y = AT[3]; L.add(m); L.add(own$craft_hoist(b => {
      const hx = (box.max.x - box.min.x) / 2, hz = (box.max.z - box.min.z) / 2, hook = [ctr.x, top + .1, ctr.z], rope = (p, q) => rod(b, 'soft', [p, q], .032, { n: 1, k: 5, c: ROPE }), solid = []; m.updateMatrixWorld(true); m.traverseVisible(o => { if (o.isMesh && !o.isInstancedMesh && !o.material.transparent) solid.push(o); });
      // every rope ends on the thing itself: the highest point of it inside a piece of the plan (x, z from -1 to 1)
      const v = V3(), high = L2 => { const best = L2.map(() => null); for (const o of solid) { const q = o.geometry.attributes.position; for (let i = 0; i < q.count; i++) { v.fromBufferAttribute(q, i).applyMatrix4(o.matrixWorld); const x = (v.x - ctr.x) / hx, z = (v.z - ctr.z) / hz; L2.forEach((f, j) => { if ((!best[j] || v.y > best[j][1]) && f(x, z)) best[j] = [v.x, v.y, v.z]; }); } } return best.filter(Boolean).map(([x, y, z]) => [x, y - .02, z]); };
      const four = (x0, z0, x1 = 2, z1 = 2) => [[1, 1], [-1, 1], [1, -1], [-1, -1]].map(([s, t]) => (x, z) => x * s > x0 && z * t > z0 && x * s < x1 && z * t < z1);
      if (k === 'lamp') rope(hook, [ctr.x, box.max.y - .1, ctr.z]); else if (k === 'frame') high([x => x > .6, x => x < -.6]).forEach(q => rope(hook, q)); else if (k === 'legs') high(four(.3, .35)).forEach(q => rope(hook, q)); else if (k === 'word') high(four(.58, .58)).forEach(q => rope(hook, q)); else if (k === 'heart' || k === 'move') high(four(.18, .1)).forEach(q => rope(hook, q)); else if (k === 'hands') { const y = box.max.y + .95; rod(b, 'oak', [[ctr.x - hx, y, ctr.z], [ctr.x + hx, y, ctr.z]], .11, { n: 1, k: 9, c: [.8, .64, .46] }); for (const s of [-1, 1]) rope(hook, [ctr.x + s * hx * .9, y + .1, ctr.z]); high(four(.5, .3)).forEach(q => rope([q[0], y - .08, ctr.z], q)); }
      else { const ray = new THREE.Raycaster(); for (const [s, t] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) { const x = ctr.x + s * hx * .55, z = ctr.z + t * hz * .4; ray.set(V3(x, box.max.y + 1, z), V3(0, -1, 0)); const q = ray.intersectObjects(solid, false)[0]; rope(hook, [x, q ? q.point.y - .02 : box.max.y - .1, z]); } }
    })); this.scene.add(L); this.an = V3(ctr.x, top, ctr.z).applyAxisAngle(V3(0, 1, 0), AT[3]);
    const F = this.F = V3(AT[0], PY, AT[2]).add(this.an), dx = F.x - CRANE.x, dz = F.z - CRANE.z; Y.reach = Math.hypot(dx, dz); this.a1 = Math.atan2(dz, dx); while (this.a1 < 0) this.a1 += Math.PI * 2; this.a0 = CRANE.barge; this.L1 = CRANE.tip - .45 - F.y; // the angle and the length of the rope when it sits
    const y0 = k === 'legs' ? -10.2 : DECK - this.low; this.L0 = CRANE.tip - .45 - (y0 + this.an.y); this.Lh = this.L1 - (k === 'legs' ? 2.0 : 2.3); this.len = this.L0; this.a = this.a0; this.v = 0; this.sx = this.sz = this.vx = this.vz = 0; this.ta = this.a0; this.turns = 0; this.need = 4.2 * (1 - .35 * ez); this.tol = .42 * (1 + ez); this.miss = 0; this.calm = 1; this.ph = 'lift'; this.drop = 0; this.rock = 0;
    this.mark = own$craft_hoist(b => { b.geo('gilt', new THREE.TorusGeometry(.95, .05, 6, 44), 0, 0, 0, { rx: Math.PI / 2, c: [1.2, .9, .5] }); for (let i = 0; i < 4; i++) { const a = i / 4 * Math.PI * 2; rod(b, 'gilt', [[Math.cos(a) * 1.05, 0, Math.sin(a) * 1.05], [Math.cos(a) * 1.5, 0, Math.sin(a) * 1.5]], .045, { n: 1, k: 5, c: [1.2, .9, .5] }); } }); this.mark.position.set(F.x, F.y + .55, F.z); this.mark.visible = false; this.scene.add(this.mark); this.people(o.folk || []); this.place(); loop('water');
    ui.show('At the crane', SAY[k][0].toUpperCase() + SAY[k].slice(1), ['Wind it up', 'Swing it round', 'Let it down']); ui.step(0); this.quit(); ui.hint(`${held()} on the wheel and turn it round and round`); this.cam([74.0, PY + 2.15, 76.0], [76.3, PY + 2.1, 84], 54, true); sfx('winch', .5);
  }
  quit(more = []) { ui.buttons([...more, { label: 'Leave it', key: 'Esc', code: 'Escape', fn: () => { sfx('click'); this.o.onCancel(); } }]); }
  place() { const h = this.Y.set(this.a, this.len, this.sx, this.sz); this.load.position.copy(h).sub(this.an); this.load.rotation.z = clamp(this.sx * .02, -.08, .08); this.load.rotation.x = clamp(this.sz * .02, -.08, .08); this.Y.turn(this.turns * Math.PI * 2 * .9); }
  // the load on its rope: whatever the boom does, it follows a little later
  swing(dt, ax, az) { const L = Math.max(3, this.len), g = G0 / L, w = .10 * noise3(this.t * .35, 3, 1), c = .42; const N = 3, h = dt / N; for (let i = 0; i < N; i++) { this.vx += (-g * this.sx - c * this.vx - ax + w) * h; this.vz += (-g * this.sz - c * this.vz - az + w * .6) * h; this.sx += this.vx * h; this.sz += this.vz * h; } const R = L * .3, d = Math.hypot(this.sx, this.sz); if (d > R) { this.sx *= R / d; this.sz *= R / d; } this.amp = Math.hypot(this.sx, this.sz) + .55 * Math.hypot(this.vx, this.vz); }
  boom(dt, max) { const R = this.Y.reach, v0 = this.v, a0 = this.a; this.v = clamp(this.v + clamp((this.ta - this.a) * 6 - this.v * 3.4, -.5, .5) * dt, -max, max); this.a += this.v * dt; const at = (this.v - v0) / Math.max(dt, .001) * R, ac = this.v * this.v * R; void a0; return [-Math.sin(this.a) * at - Math.cos(this.a) * ac, Math.cos(this.a) * at - Math.sin(this.a) * ac]; }
  update(dt) {
    dt = Math.min(dt, .05); const I = input, F = this.F; this.w.update(dt); this.o.fig?.update(dt); this.Y.tick(this.t);
    if (this.ph === 'lift') {
      const c = this.Y.wheel.getWorldPosition(V3()).add(V3(0, 0, .86 - 1.72)).project(this.camera), as = innerWidth / innerHeight, a = Math.atan2(I.y - c.y, (I.x - c.x) * as), r = Math.hypot(I.y - c.y, (I.x - c.x) * as); let d = 0; if (I.down && r > .05 && this.pa !== undefined && !I.press) { d = a - this.pa; d -= Math.round(d / (Math.PI * 2)) * Math.PI * 2; d = clamp(d, -.6, .6); } this.pa = I.down ? a : undefined; if (Math.abs(d) > .002) { this.dir ||= -Math.sign(d); const u = Math.max(0, -d * this.dir) / (Math.PI * 2) * clamp(1.2 - (this.fast || 0) * .3, .4, 1); this.turns += u; this.fast = damp(this.fast || 0, u / dt, 4, dt); } else this.fast = damp(this.fast || 0, 0, 4, dt);
      const n = Math.floor(this.turns * 8); if (n !== this.tn) { this.tn = n; sfx(n % 4 ? 'tick' : 'winch', .6); } const u = clamp(this.turns / this.need), L = lerp(this.L0, this.Lh, u); if (u > .02 && !this.up) { this.up = 1; this.vx = .35; if (this.o.k === 'legs') sfx('splash'); } this.len = damp(this.len, L, 5, dt); this.swing(dt, 0, 0); ui.gauge('up', { label: 'Height', v: u, text: `${Math.max(0, (this.L0 - this.len)).toFixed(1)} m` }); this.wet(dt); const e = smooth(.35, 1, u); this.cam([74.0, PY + 2.15 + .3 * e, 76.0], [76.3, PY + 2.1 + 1.9 * e, 84]);
      if (u >= 1) { this.ph = 'swing'; ui.clear(); ui.step(1); sfx('clank'); this.ease = 1.5; this.cam([56.2, 5.6, 65.4], [77.4, 6.9, 77.6], innerWidth / innerHeight > 1.9 ? 42 : 48); this.mark.visible = true; ui.hint(`${held()} and move to the left to swing the boom round. The load follows a little later, so go slowly at the end`); }
    } else if (this.ph === 'swing') {
      if (I.down && !I.press && this.px !== undefined) this.ta = clamp(this.ta + (this.px - I.x) * (this.a1 - this.a0) * .95, this.a0 - .1, this.a1 + .35); this.px = I.x; this.len = damp(this.len, this.Lh, 2.2, dt); const [ax, az] = this.boom(dt, .34); this.swing(dt, ax, az); this.wet(dt); const off = (this.a1 - this.a) * this.Y.reach, near = Math.abs(off) < 1.3; this.creak(dt);
      ui.gauge('off', { label: 'Over the mark', v: clamp(.5 - off / 24), zone: [.47, .53], text: Math.abs(off) < .3 ? 'Right over it' : `${Math.abs(off).toFixed(1)} m` }); ui.gauge('sw', { label: 'How far it swings', v: clamp(this.amp / 3.2), zone: [0, .22], text: `${this.amp.toFixed(1)} m` });
      if (near !== this.near) { this.near = near; this.quit(near ? [{ label: 'Let it down', pri: 1, key: 'E', code: 'KeyE', fn: () => this.down() }] : []); if (near) ui.hint('Now it’s over the mark. Wait until it hangs quietly, and then let it down'); }
    } else if (this.ph === 'lower') {
      if (I.down && !I.press && this.px !== undefined) this.ta = clamp(this.ta + (this.px - I.x) * .34, this.a1 - .3, this.a1 + .3); this.px = I.x; const [ax, az] = this.boom(dt, .12); this.swing(dt, ax, az); this.drop = damp(this.drop, I.down ? 1.9 : 0, I.down ? .9 : 5, dt); this.len = Math.min(this.L1, this.len + this.drop * dt); const rest = this.L1 - this.len, h = this.Y.hook.position, d = Math.hypot(h.x - F.x, h.z - F.z), off = (this.a1 - this.a) * this.Y.reach; if (this.drop > .1 && (this.ck = (this.ck || 0) + dt * this.drop * 3) > 1) { this.ck = 0; sfx('tick', .5); }
      ui.gauge('off', { label: 'Over the mark', v: clamp(.5 - off / 5), zone: [.5 - this.tol / 5, .5 + this.tol / 5], text: Math.abs(off) < this.tol ? 'Good' : off > 0 ? 'Further left' : 'Further right' }); ui.gauge('sw', { label: 'How far it swings', v: clamp(this.amp / 2), zone: [0, .22], text: `${this.amp.toFixed(1)} m` }); ui.gauge('up', { label: 'Still to go', v: clamp(rest / 2.4), text: `${rest.toFixed(1)} m` });
      if (rest <= .002) { if (d <= this.tol) this.sit(d); else { this.miss++; sfx('thud'); sfx('clank'); this.shake = .10; this.puff(F.x, F.y - this.top + this.low, F.z, 8); this.len = this.L1 - 1.1; this.drop = 0; this.vx += (Math.random() - .5) * .5; ui.flash('It’s sitting on the edge', 'bad'); ui.hint('It didn’t fit in. Move it over the mark, wait until it hangs quietly, and let it down again'); } }
    } else if (this.ph === 'set') { const e = this.t - this.t1; this.sx = damp(this.sx, 0, 7, dt); this.sz = damp(this.sz, 0, 7, dt); this.a = damp(this.a, this.a1, 7, dt); this.shine(e); if (e > 1.4 && !this.said) { this.said = 1; this.loose = 1; } if (e > 3.4 && !this.end) { this.end = 1; this.was = [V3(67.4, PY, 71.6), -Math.PI / 2, .34]; /* you stand in front of it, and look up at it */ this.o.onDone(this.q); } }
    if (this.loose) { this.lh = damp(this.lh ?? this.len, this.L1 - 4, .8, dt); this.Y.set(this.a, this.lh); this.load.position.copy(F).sub(this.an); this.load.rotation.set(0, AT[3], 0); this.load.children[1].visible = false; } else this.place(); this.mark.position.y = this.Y.hook.position.y; this.mark.rotation.y = this.t * .4; this.mark.scale.setScalar(1 + .05 * Math.sin(this.t * 3)); this.town(dt);
  }
  down() { this.ph = 'lower'; ui.step(2); this.px = undefined; this.quit(); sfx('click'); const F = this.F, y = F.y - this.top + (this.low + this.top) / 2; this.ease = 1.7; const D = { frame: 15, legs: 15, hands: 12, lamp: 11, face: 11 }[this.o.k] || 10; this.cam([F.x - D, y + 3.2, F.z - D * .62], [F.x, y + .7, F.z], 46); ui.hint(`${held()} to let the rope out. Move to the left or right to keep the load over the mark, and let go to stop`); }
  sit(d) { const soft = 1 - clamp((this.drop - .8) / 1.1), al = 1 - d / this.tol; this.q = clamp(.45 + .3 * al + .25 * soft - .08 * this.miss, .2, 1); this.ph = 'set'; this.t1 = this.t; this.mark.visible = false; ui.clear(); ui.buttons([]); ui.hint(''); sfx('boom'); sfx('ring2', .8); setTimeout(() => { sfx('clank'); sfx('done'); }, 500); this.shake = .05 + .12 * (1 - soft); const F = this.F; this.puff(F.x, F.y - this.top + this.low + .2, F.z, 18, 1.6); ui.flash(this.q > .9 ? 'Perfect' : this.q > .7 ? 'It sits' : 'It’s in', 'good'); for (const p of this.folk) p.act = p.i0 ? p.act : 'raise'; }
  shine(e) { const w = this.w, k = this.o.k, f = smooth(.6, 1.2, e) * (1 - smooth(2.6, 3.4, e)); if (k === 'heart') w.glow = f; if (k === 'move') w.tick = f * 1.5; if (k === 'lamp') w.lampK = f * .5; if (k === 'word') w.names = f; if (k === 'face') w.wake = f > .4 ? .5 : 0; }
  creak(dt) { this.cr = (this.cr || 0) + dt * (Math.abs(this.v) * 3 + this.amp * .12); if (this.cr > 1) { this.cr = 0; sfx('creak', .5); } }
  wet(dt) { if (this.o.k !== 'legs' || this.t > 40) return; const p = this.load.position; for (let i = 0; i < 3; i++) if (Math.random() < dt * 40) this.dust.add(p.x + (Math.random() - .5) * 2.6, p.y + 1 + Math.random() * 3, p.z + (Math.random() - .5) * 3, 0, -.5, 0, { life: .9, size: .07, size1: .05, c: [.7, .8, .86], a: .5, grav: 7 }); }
  dispose() { this.load.removeFromParent(); this.mark.removeFromParent(); this.Y.reach = 0; this.Y.set(CRANE.over + .55, 5); this.leave(); void S; void HY; }
}
return { InTown, Hoist };
})();
const { Hoist } = $craft_hoist;
const { InTown } = $craft_hoist;
// ---- craft_wake.js
const $craft_wake = (() => {
// The last evening at the end of the quay. First you give the Warden your mana, then you find the beat of its heart, and then you stand back.
// It gets up, takes its lamp, walks into the sea and lights it. Afterwards: the figure that stands out there for good (Out), and the people at the dry fountain (Line).

















const NEED = 80, SEAT = [36, SEA - 7.35, 118, PI]; // where it stands in the end: up to its waist in the water, and it looks at the town
const vb = V3(), vc = V3();
// what wakes up with each beat
const BEAT = [
  ['legs', 'Its knees crack, and dust comes out of them.', 'creak'],
  ['frame', 'The ribs are moving. It’s breathing!', 'timber'],
  ['hands', 'The fingers open, one after the other.', 'clank'],
  ['move', 'The big wheel in its chest begins to turn.', 'winch'],
  ['lamp', 'Something flickers in the lamp, and goes out again.', 'glint'],
  ['face', 'It lifts its head a little.', 'creak'],
  ['word', 'All the names on the ring light up at once.', 'ring2'],
  ['heart', 'Now the heart is beating by itself.', 'boom']];
const NEAR = [['oona', 70.5, 68.1], ['osmund', 71.7, 66.7], ['tobit', 71.7, 75.9], ['agathe', 70.3, 75.3], ['wick', 72.4, 68.2], ['linnet', 71.0, 64.9], ['aske', 69.2, 66.7], ['dorcas', 69.7, 77.0], ['gerda', 72.3, 78.1], ['cyprian', 72.7, 65.0], ['josse', 68.7, 64.8], ['bram', 70.7, 79.0], ['henrike', 69.0, 78.9], ['anselm', 72.5, 80.2], ['sunniva', 70.0, 80.6], ['corwin', 69.7, 63.5], ['hesper', 72.6, 63.4], ['dilys', 68.7, 75.9]];

// ---------- things for the hands ----------
let GLOW = null; const glow = (c, s) => { if (!GLOW) { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, 3.2).toFixed(4)})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); GLOW = new THREE.CanvasTexture(k); } const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(...c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); q.scale.setScalar(s); return q; };
let FL = null; const lantern = () => { const g = own$craft_wake(b => { for (const y of [-.27, -.07]) b.geo('iron', new THREE.CylinderGeometry(.072, .080, .024, 14), 0, y, 0, { c: [.5, .46, .42] }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; rod(b, 'iron', [[Math.cos(a) * .066, -.26, Math.sin(a) * .066], [Math.cos(a) * .066, -.08, Math.sin(a) * .066]], .005, { n: 1, k: 5, c: [.5, .46, .42] }); } b.geo('iron', new THREE.TorusGeometry(.045, .006, 6, 16), 0, -.02, 0, { c: [.5, .46, .42] }); }), f = new THREE.Mesh(new THREE.CylinderGeometry(.046, .052, .15, 10), FL ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, .8) })); f.position.y = -.17; g.add(f); const l = glow([1.3, .82, .36], .8); l.position.y = -.17; g.add(l); return g; };

const NZ = `float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}`;
// The light of its lamp on the water: small glints between the lamp and whoever is looking at it
function glade(tone) {
  const G = new THREE.PlaneGeometry(1, 1, 1, 1); G.rotateX(-PI / 2); G.translate(0, 0, .5); const u = { t: { value: 0 }, k: { value: 0 }, L: { value: 40 }, c: { value: new THREE.Color(2.2 * tone[0], 1.5 * tone[1], .80 * tone[2]) } };
  const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q;uniform float L;void main(){q=vec2(position.x*16.,position.z*L);vec4 p=modelViewMatrix*vec4(position.x*16.,position.y,position.z*L,1.);gl_Position=projectionMatrix*p;}', fragmentShader: `varying vec2 q;uniform float t,k,L;uniform vec3 c;${NZ}void main(){float n=vn(vec2(q.x*1.15+.5*sin(q.y*.9+t*.7),q.y*3.3-t*.8))*.55+vn(vec2(q.x*2.9+7.,q.y*6.7+t*1.3))*.55;float w=1.0+.05*q.y,a=smoothstep(.62,.90,n)*exp(-q.x*q.x/(w*w*2.2))*smoothstep(0.,2.5,q.y)*pow(1.-q.y/L,1.3);gl_FragColor=vec4(c*a*k,1.);}` })); m.renderOrder = 2; m.frustumCulled = false; m.userData.u = u; return m;
}
// Foam around whatever stands in the water
function foam() {
  const G = new THREE.PlaneGeometry(13, 13); G.rotateX(-PI / 2); const u = { t: { value: 0 }, k: { value: 0 }, w: { value: 2.2 }, day: { value: 1 } }; const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform float t,k,w,day;${NZ}void main(){float r=length(q*vec2(1.,1.25)),n=vn(q*1.5+vec2(t*.3,-t*.2))*.55+vn(q*4.1-vec2(t*.4,t*.1))*.45;float e=(r-w)/1.5,a=smoothstep(.44,.66,n+.30*exp(-e*e*3.)-.12*max(0.,e))*exp(-max(0.,e)*max(0.,e)*1.6)*smoothstep(-1.4,-.2,e);float rp=.5+.5*sin(r*3.1-t*2.4+n*2.);a+=.16*rp*rp*rp*exp(-abs(r-w-2.)*.9)*n;gl_FragColor=vec4(vec3(.62,.70,.74)*mix(.16,.9,day),clamp(a,0.,1.)*k);}` })); m.renderOrder = 1; m.userData.u = u; return m;
}

// ---------- the evening ----------
class Wake extends InTown {
  // o: { city, fig: the figure that sits there by day, looks: mien, cols, lens, ease, onCancel, onDone }
  constructor(o) {
    super(o.city, [67.4, PY, 71.6]); this.o = o; const w = this.w = new Warden(o.looks); w.g.position.set(AT[0], PY, AT[2]); w.g.rotation.y = AT[3]; if (o.fig) o.fig.out.visible = false; this.scene.add(w.g); w.wake = 0; w.tick = .3; w.glow = .1; w.names = 0; w.lampK = 0; this.q = { sit: 1, ph: 0, amt: 0, yaw: 0, pitch: .04, lift: 0, hold: 0, lean: 0, wave: 0, open: 0 }; this.kick = 0;
    this.stars = this.scene.children.filter(m => m.isSprite && m.visible); this.stars.forEach(m => { m.userData.sc = m.scale.x; m.scale.setScalar(0); }); this.pool = (this.city.pool || []).map(l => [l, l.distance, l.decay]);
    const lo = this.lo = light$craft_wake(); this.who = new Set(NEAR.map(n => n[0])); this.people(NEAR.slice(0, lo ? 9 : 18).map(([k, x, z]) => [k, x, z, Math.atan2(AT[0] - x, AT[2] - z), 'idle'])); const r = RNG(23), n = lo ? 7 : 24, P = []; for (let i = 0, t = 0; i < n && t < 500; t++) { const x = lerp(44, 60.4, Math.pow(r(), .7)), z = lerp(63.5, 85, r()); if (Math.hypot(x - 53, z - 80) < 4.4 || Math.hypot(x - 47.6, z - 74.6) < 1.6 || [[57.4, 64.6], [58.4, 78.6], [60.2, 83.8]].some(q => Math.hypot(q[0] - x, q[1] - z) < 2) || P.some(q => Math.hypot(q[1] - x, q[2] - z) < .95) || this.blocked(x, z)) continue; P.push([CROWD[(i * 7 + 3) % CROWD.length], x, z, Math.atan2(AT[0] - x, AT[2] - z), i % 5 === 1 ? 'clasp' : i % 7 === 2 ? 'fold' : 'idle']); i++; }
    this.people(P); this.folk.forEach((p, i) => { p.i0 = i; p.y1 = p.yaw; if (i % 4 === 1 || i === 2) p.give(lantern(), { hang: 1 }); });
    this.give = 0; this.n = 0; this.bt = .4; this.miss = 0; this.ph = 'give'; this.off = 0; const rg = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.35, .6), transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); this.ring = new THREE.Mesh(new THREE.RingGeometry(.965, 1, 72), rg); this.mark = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 72), rg.clone()); for (const m of [this.ring, this.mark]) { m.renderOrder = 9; this.scene.add(m); }
    this.fo = foam(); this.fo.material.uniforms.day.value = .35; this.scene.add(this.fo); this.w.pose(this.q); this.w.g.updateMatrixWorld(true); this.H = w.ht.getWorldPosition(V3()); this.home(true); loop('water'); setArea('wake');
    ui.show('The last evening', 'The Warden of Caldmere', ['Give it your mana', 'Find the beat of its heart', 'Stand back']); ui.step(0); ui.buttons([{ label: 'Not yet', key: 'Esc', code: 'Escape', fn: () => { sfx('click'); this.o.onCancel(); } }]); ui.hint(`${held()} on the heart, and let your mana flow into it`); this.cap = el('div', 'oldcap', ''); document.getElementById('ui').append(this.cap);
  }
  blocked(x, z) { const p = { pos: V3(x, ground(x, z), z), vel: V3() }; try { this.city.solids.collide(Object.assign(Object.create(this.city.w), { pos: p.pos, vel: p.vel })); } catch { return false; } return Math.hypot(p.pos.x - x, p.pos.z - z) > .02; }
  home(snap) { this.cam([64.2, PY + 2.35, 72.0], [77.0, PY + 6.5, 71.5], 56, snap); }
  // The lamps of the town lend their light: to the lanterns in front of it, to its heart and to its lamp. No new lights, so nothing has to be prepared again
  lights() {
    const P = this.pool, n = P.length, w = this.w, set = (i, x, y, z, k, d, c, r, g, b) => { const l = P[i]?.[0]; if (!l) return; l.position.set(x, y, z); l.intensity = k; l.distance = d; l.decay = c; l.color.setRGB(r, g, b); }, f = 1 + .05 * noise3(this.t * 3, 0, 0), K = w.lampK, q = this.out;
    const H = w.ht.getWorldPosition(vb), o = w.ht.userData.tone, fx = Math.sin(w.g.rotation.y), fz = Math.cos(w.g.rotation.y), hx = H.x + fx * 1.9, hz = H.z + fz * 1.9, hy = H.y; const [t0, t1, t2] = w.tone, L = w.lp.localToWorld(vc.set(0, 1.13, 0)), a = q ? [[31, .9, 82.6], [44, .9, 82.6]] : [[67.6, PY + 3.4, 66.4], [67.6, PY + 3.4, 76.8]];
    const warm = (i, p, k) => set(i, ...p, k * f, 32, .7, 1, .62, .30), heart = i => set(i, hx, hy, hz, 7 * (w.beat || 0), 15, 1.1, lerp(1, o.r, .5), lerp(.72, o.g, .5), lerp(.45, o.b, .5)), lamp = i => set(i, L.x + fx * 1.2, L.y, L.z + fz * 1.2, 46 * K, 90, .75, 1 * t0, .74 * t1, .42 * t2);
    if (n < 5) { warm(0, q ? [37, 1.2, 82] : [67.4, PY + 3.6, 71.5], q ? 3 : 9); heart(1); lamp(2); } else { warm(0, a[0], q ? 2.6 : 6.5); warm(1, a[1], q ? 2.6 : 6.5); heart(2); lamp(3); warm(4, q ? [37, 2, 74] : [55, 2.6, 71], 3); set(5, 0, -50, 0, 0, 5, 1, 1, 1, 1); }
  }
  say(t) { if (!t) return this.cap.classList.remove('on'); this.cap.textContent = t; this.cap.classList.add('on'); }
  // where the finger or the mouse points, as deep in the picture as the heart
  aim() { const C = this.camera, d = vb.set(input.x, input.y, .5).unproject(C).sub(C.position).normalize(), f = C.getWorldDirection(vc), k = V3().subVectors(this.H, C.position).dot(f) / d.dot(f); return V3().copy(C.position).addScaledVector(d, k); }
  update(dt) {
    dt = Math.min(dt, .05); const w = this.w, q = this.q; this.kick *= Math.exp(-dt * 4);
    if (this.ph === 'give') this.pour(dt); else if (this.ph === 'beat') this.pulse(dt); else this.show(dt);
    w.pose({ ...q, lean: q.lean + (this.n > 1 ? .012 * Math.sin(this.t * 1.1) : 0), pitch: q.pitch + .02 * this.kick }); w.update(dt); { const p = w.g.position, u = this.fo.userData.u, y = SEA - p.y; this.fo.position.set(p.x, SEA + .07, p.z); u.t.value = this.t; u.k.value = smooth(.3, 1.5, y); u.w.value = lerp(1.5, 2.25, smooth(4, 7, y)); }
    const h = this.eyes(); for (const p of this.folk) { p.look = h; const a = Math.atan2(h.x - p.root.position.x, h.z - p.root.position.z), d = Math.atan2(Math.sin(a - p.yaw), Math.cos(a - p.yaw)); if (Math.abs(d) > .5) p.slow = 1; if (p.slow) { p.yaw = p.root.rotation.y = p.yaw + d * (1 - Math.exp(-2.2 * dt)); if (Math.abs(d) < .06) p.slow = 0; } }
    this.town(dt); this.lights(); for (const k of this.who) { const n = this.city.npc?.[k]; if (n) n.root.visible = false; }
  }
  eyes() { return this.w.J.head.localToWorld((this.hv ||= V3()).set(0, 1.1, 1.0)); }
  // ---------- the mana ----------
  pour(dt) {
    const I = input, ez = this.o.ease || 0, H = this.H, C = this.camera, on = I.down && (I.y > -.72 || I.x > -.55), A = (.45 + .95 * this.give) * (1 - .4 * ez), T = this.aim(), rt = V3(1, 0, 0).applyQuaternion(C.quaternion); T.addScaledVector(rt, A * 1.5 * noise3(this.t * .8, 1.3, 0)); T.y += A * 1.3 * noise3(this.t * .8, 7.1, 0); const d = T.distanceTo(H), hit = on && d < 1.15 * (1 + .4 * ez); this.flow = damp(this.flow || 0, on ? 1 : 0, 6, dt);
    if (this.flow > .1) { const a = V3(0, -.62, -1.1).applyQuaternion(C.quaternion).add(C.position); for (let i = 0, n = this.lo ? 2 : 4; i < n; i++) if (Math.random() < this.flow) { const L = .62 + Math.random() * .12, s = .10 + .10 * Math.random(), j = () => (Math.random() - .5) * .5, e = V3(T.x + j(), T.y + j(), T.z + j()), k = Math.random() * .10; this.sparks.add(a.x + (e.x - a.x) * k, a.y + (e.y - a.y) * k, a.z + (e.z - a.z) * k, (e.x - a.x) / L, (e.y - a.y) / L + 1.2, (e.z - a.z) / L, { life: L * (1 - k), grav: 3.6, size: s * .55, size1: s * 1.5, c: [.42, .72, 1.25], a: .75 }); } if (hit && Math.random() < dt * 30) { const a2 = Math.random() * TAU; this.sparks.add(H.x - .9, H.y, H.z, -1.2, Math.sin(a2) * 1.6, Math.cos(a2) * 1.6, { life: .6, size: .16, size1: .02, c: [1.4, .95, .45], a: .9, drag: 2 }); } }
    if (hit) { this.give = Math.min(1, this.give + dt / (9 - 2 * ez)); this.off = 0; } else if (on) this.off += dt; hum(this.flow * (hit ? .55 : .25), 110 + 110 * this.give); this.w.glow = .1 + .75 * this.give; ui.gauge('m', { label: 'Your mana', v: 1 - this.give, text: `${Math.round((S.mg?.mana || NEED) - NEED * this.give)}` }); if (this.off > 1.2 && !this.told) { this.told = 1; ui.hint('It’s flowing past. The light sways, so follow it and keep it on the heart'); } if (hit && this.told && this.give > .3) ui.hint('The more you give, the more it sways');
    if (this.give >= 1) { hum(0); ui.clear(); this.ph = 'beat'; ui.step(1); ui.buttons([]); this.bt = -1.2; sfx('charge'); sfx('heart', .6); ui.flash('It’s warm', 'good'); ui.hint(`A ring closes around the heart. ${input.touch ? 'Tap' : 'Click'} at the moment when it touches it`); }
  }
  // ---------- the heart ----------
  pulse(dt) {
    const I = input, ez = this.o.ease || 0, per = lerp(1.95, 1.35, this.n / 8) * (1 + .14 * Math.min(3, this.miss)), lead = Math.min(1.15, per * .72), tol = .17 * (1 + .5 * ez) * (1 + .15 * Math.min(3, this.miss)), b0 = this.bt; this.bt += dt; const u = clamp((this.bt - per + lead) / lead), on = this.bt > per - lead && !this.lock; this.ease = 2.6;
    for (const m of [this.ring, this.mark]) { m.position.copy(this.H).addScaledVector(V3().subVectors(this.camera.position, this.H).normalize(), 1.2); m.quaternion.copy(this.camera.quaternion); } this.ring.scale.setScalar(lerp(4.6, 1.16, u) - (this.bt > per ? (this.bt - per) * 1.5 : 0)); this.ring.material.opacity = on ? smooth(0, .3, u) * .95 : 0; this.mark.scale.setScalar(1.16); this.mark.material.opacity = damp(this.mark.material.opacity, .34 + this.kick * .6, 8, dt);
    if (b0 < per && this.bt >= per) sfx('heart', .5 + .05 * this.n); this.w.glow = .75 + .25 * Math.exp(-Math.pow((this.bt - per) * 6, 2));
    if ((I.press || I.hit.Space || I.hit.KeyE) && !this.lock && this.bt > 0) { const d = Math.abs(this.bt - per); if (d < tol) return this.hit(d < tol * .45); if (on) { this.lock = 1; this.miss++; sfx('dull', .4); ui.flash(this.bt < per ? 'Too early' : 'Too late', 'bad'); } }
    if (this.bt > per + tol) { if (!this.lock) this.idle = (this.idle || 0) + 1; this.lock = 0; this.bt = tol; if (this.idle === 3) ui.hint(`Listen to it. ${input.touch ? 'Tap' : 'Click'} when the ring touches the heart`); }
    ui.gauge('b', { label: 'Awake', v: this.n / 8, text: `${this.n} of 8` });
  }
  hit(top) {
    const [k, t, s] = BEAT[this.n], w = this.w, F = V3(...[AT[0], PY, AT[2]]); this.n++; this.miss = 0; this.idle = 0; this.bt = 0; this.kick = 1; sfx('boom2', .55); sfx(s, .8); this.shake = .03 + .01 * this.n; ui.flash(top ? 'Exactly' : 'Good', 'good'); ui.hint(t);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; this.sparks.add(this.H.x - .8, this.H.y + Math.sin(a) * 1.1, this.H.z + Math.cos(a) * 1.1, -.4, Math.sin(a) * 3.2, Math.cos(a) * 3.2, { life: .7, size: .14, size1: .02, c: [1.5, 1.0, .45], a: .9, drag: 2.5 }); }
    if (k === 'legs') { this.puff(F.x - 3.6, PY + 3.4, F.z - 1, 10, .7); this.puff(F.x - 3.6, PY + 3.4, F.z + 1, 10, .7); } if (k === 'frame') this.puff(F.x - 1, PY + 5.2, F.z, 12, 1.8); if (k === 'hands') this.op = 1; if (k === 'move') w.tick = 1; if (k === 'lamp') { w.lampK = .22; setTimeout(() => { if (!this.gone) w.lampK = .06; }, 260); setTimeout(() => { if (!this.gone) w.lampK = .16; }, 420); setTimeout(() => { if (!this.gone && this.ph === 'beat') w.lampK = 0; }, 640); } if (k === 'face') this.q.pitch = -.06; if (k === 'word') w.names = 1; if (k === 'heart') w.glow = 1.1;
    if (this.op) this.q.open = 1; if (this.n >= 8) { this.ph = 'show'; this.mark.visible = this.ring.visible = false; ui.clear(); ui.step(2); this.i = -1; this.e = 0; setTimeout(() => { if (!this.gone && this.i < 0) this.next(); }, 2400); }
  }
  // ---------- and then it gets up ----------
  next(to) {
    const L = this.shots ||= this.plan(); this.i = to ?? this.i + 1; const s = L[this.i]; if (!s) return; this.e = 0; this.s = s; this.seen = {}; if (this.i === 0) { ui.hint(''); ui.show('', '', []); ui.buttons([{ label: 'Skip', key: 'Esc', code: 'Escape', fn: () => { sfx('click'); this.last(); } }]); } ui.hint(''); if (this.i > 0) { this.w.wake = 1; this.q.open = 0; } if (this.i > 3) this.q.sit = 0; if (this.i > 4) { this.q.hold = 1; this.q.lean = 0; } s.on?.(); this.say(s.cap || '');
  }
  once(k, t, f) { if (this.e >= t && !this.seen[k]) { this.seen[k] = 1; f(); } }
  show(dt) { const s = this.s; if (!s) { if (this.op) this.q.open = damp(this.q.open, 0, 1.5, dt); return; } this.e += dt; s.run?.(this.e, dt); if (this.e >= s.d && this.i < this.shots.length - 1) this.next(); }
  walk(dt, v) { const q = this.q, s0 = Math.sin(q.ph); q.ph += v / 6.4 * PI * dt; const s1 = Math.sin(q.ph); if ((s0 > .92 && s1 <= .92) || (s0 < -.92 && s1 >= -.92)) this.step(); }
  step() { const p = this.w.g.position, d = this.camera.position.distanceTo(p), k = clamp(1.4 - d / 60, .12, 1); if (p.y > PY - 1.2) { sfx('boom', .8 * k); sfx('creak', .5 * k); this.shake = .13 * k; this.puff(p.x, PY + .1, p.z, 9, 1.4); } else { sfx('splash', .9 * k); sfx('boom', .35 * k); this.splash(p.x, p.z, 1); } }
  splash(x, z, k) { for (let i = 0, n = this.lo ? 24 : 80; i < n; i++) { const a = Math.random() * TAU, v = 1.5 + Math.random() * 3; this.dust.add(x + Math.cos(a) * 1.8, SEA + .3, z + Math.sin(a) * 1.8, Math.cos(a) * v, (2 + Math.random() * 4.5) * k, Math.sin(a) * v, { life: .9 + Math.random() * .6, size: .09 + .08 * Math.random(), size1: .28, c: [.34, .42, .48], a: .30, grav: 9, drag: .4 }); } }
  line() { // everybody runs to the edge of the quay
    this.out = 1;
    const n = this.folk.length, r = RNG(5); this.folk.forEach((p, i) => { const row = i % 3, x = 24.5 + (i + .5 + (r() - .5) * .5) / n * 27, z = 85.2 - row * 1.25 - r() * .4; p.place(x, ground(x, z), z, 0); p.slow = 0; }); this.city.w.pos.set(38, ground(38, 78), 78);
  }
  plan() {
    const w = this.w, q = this.q, g = w.g, sea = () => { g.position.set(...SEAT); };
    return [
      { d: 4.6, cap: 'Nobody says a word. You can only hear the water, and a slow ticking from high up.', on: () => { this.ease = 1.1; this.cam([66.2, PY + 2.1, 71.7], [77.4, PY + 8.0, 71.5], 54); hum(0); }, run: (e, dt) => { q.open = damp(q.open, 0, 1.2, dt); } },
      { d: 7.4, cap: 'Then it opens its eyes. It looks at the lighthouse first, then at the ships, and then down at all of you.', on: () => { this.ease = 2; this.cam([68.0, PY + 9.6, 69.3], [77.2, PY + 11.0, 71.5], 36, true); }, run: (e, dt) => { this.once('a', 1.5, () => { w.wake = 1; sfx('glint'); sfx('ring2', .5); }); q.yaw = damp(q.yaw, e < 2.6 ? 0 : e < 4.1 ? -.55 : e < 5.5 ? .5 : 0, 2.4, dt); q.pitch = damp(q.pitch, e < 5.5 ? -.04 : .36, 2.2, dt); this.once('b', 2.6, () => sfx('creak', .5)); this.once('c', 4.1, () => sfx('creak', .5)); this.once('d', 5.5, () => sfx('creak', .6)); } },
      { d: 4.6, cap: '“It’s looking at me!” whispers Pip Wick.', on: () => { this.ease = .7; this.cam([73.2, PY + 5.0, 72.6], [68.6, PY + .9, 69.4], 54, true); this.cam([73.5, PY + 3.2, 73.0], [71.7, PY + 1.05, 68.0], 42); const p = this.folk[4]; if (p) p.act = 'raise', p.hold = 1; } },
      { d: 8.6, cap: 'It puts its hands on its knees, and it stands up. It isn’t in a hurry.', on: () => { this.ease = 1.3; this.cam([57.8, 1.0, 65.0], [78, 5.2, 71.6], 54, true); this.cam([56.9, .7, 64.4], [77.6, 7.4, 71.6], 56); if (this.folk[4]) this.folk[4].act = 'idle'; }, run: (e, dt) => { q.sit = 1 - smooth(.9, 6.6, e); q.pitch = damp(q.pitch, .05, 1, dt); if (e > .8 && e < 6.8 && (this.ck = (this.ck || 0) + dt) > .62) { this.ck = 0; sfx(['creak', 'timber', 'winch', 'creak'][Math.floor(e * 2) % 4], .7); this.shake = .05; if (!this.lo || Math.random() < .5) this.puff(AT[0] - 1, PY + 3 + e, AT[2], 6, 1.6); } this.once('up', 6.6, () => { sfx('boom', .9); this.shake = .12; this.puff(AT[0] - 1.5, PY + .1, AT[2], 26, 3); }); } },
      { d: 7.8, cap: 'It bends down for its lamp, the way that somebody does who’s going to work.', on: () => { this.ease = 1.2; this.cam([58.4, .4, 78.6], [78, 7.0, 71.6], 58, true); }, run: (e, dt) => { q.hold = smooth(.3, 3.1, e); q.lean = .30 * Math.sin(clamp((e - .2) / 3.0) * PI); this.once('l', 1.7, () => { sfx('clank', .8); sfx('ring', .5); }); const u = smooth(3.4, 7.4, e); g.rotation.y = AT[3] * (1 - u); q.amt = .42 * Math.sin(clamp((e - 3.4) / 4.0) * PI); if (e > 3.4) this.walk(dt, 2.6); } },
      { d: 10.4, cap: 'It walks past the end of the platform and straight into the sea.', on: () => { this.ease = 1.6; this.cam([60.2, .9, 83.8], [77.6, 6.6, 76], 56, true); g.rotation.y = 0; }, run: (e, dt) => { const p = g.position; q.amt = damp(q.amt, 1, 1.6, dt); this.walk(dt, 3.3); p.z += 3.3 * q.amt * dt; p.y = lerp(PY, SEAT[1], smooth(80.6, 98.5, p.z)); this.cl.set(lerp(77.6, 76, clamp(e / 9)), p.y + 8.4, p.z); if (p.z > 82.6 && !this.wet1) { this.wet1 = 1; sfx('splash'); sfx('rumble', .5); for (let i = 0; i < 3; i++) this.splash(p.x + (i - 1) * 1.6, p.z + 1.6, 1.5); } } },
      { d: 10.6, cap: '', on: () => { this.line(); this.ease = .5; this.cam([30.6, .95, 74.4], [42, 3.6, 114], 36, true); this.cam([30.6, .95, 75.2], [36.0, 3.6, SEAT[2]], 33); g.position.set(56, SEAT[1], 105); }, run: (e, dt) => { const p = g.position, u = clamp(e / 7.2), dx = SEAT[0] - 56, dz = SEAT[2] - 105; q.amt = damp(q.amt, u < .97 ? .8 : 0, 1.8, dt); p.x = lerp(56, SEAT[0], u); p.z = lerp(105, SEAT[2], u); if (u < .97) this.walk(dt, 3.3); const a = Math.atan2(dx, dz) + TAU; g.rotation.y = lerp(a, PI, smooth(6.6, 10.0, e)); this.once('c', 7.6, () => this.say('Out there it stops, up to its waist in the water, and turns round to the town.')); } },
      { d: 11.5, cap: '', on: () => { sea(); g.rotation.y = PI; setArea('wake2'); }, run: (e, dt) => { q.amt = damp(q.amt, 0, 3, dt); q.lift = smooth(.3, 3.4, e); this.once('u', .5, () => { sfx('creak', .4); this.splash(SEAT[0], SEAT[2] - 2, .5); }); this.once('i', 4.0, () => this.lit()); if (this.on1) w.lampK = damp(w.lampK, 1, 1.5, dt); this.once('t', 4.6, () => this.say('And then it lights its lamp.')); this.once('p', 5.4, () => { loop('crowd', .5); sfx('bell'); this.folk.forEach((p, i) => { if (i % 2) { p.act = 'raise'; p.hold = 1; } }); }); this.once('q', 7.4, () => sfx('bell')); } },
      { d: 6.4, cap: 'People are laughing and crying, and some of them do both at once.', on: () => { this.ease = .7; this.cam([44.6, 1.35, 90.4], [35, -.2, 83.4], 46, true); this.cam([42.2, 1.2, 90.2], [33, -.2, 83.6], 44); } },
      { d: 1e9, cap: 'You can see it from almost every window in the town.', on: () => { this.lit(); this.final(); w.lampK = 1; this.ease = .22; this.cam([-7, 21, 34], [25, 3.4, 104], 44, true); this.cam([-2, 24, 28], [25, 3.4, 104], 44); ui.buttons([]); }, run: (e, dt) => { this.once('b', 3.6, () => ui.buttons([{ label: 'Go on', pri: 1, key: 'E', code: 'KeyE', fn: () => { if (this.fin) return; this.fin = 1; sfx('click'); const z = 80.7; this.was = [V3(35.2, ground(35.2, z), z), PI + .02, .05]; this.o.onDone({ folk: this.folk.splice(0), who: [...this.who] }); } }])); } }];
  }
  lit() { if (this.on1) return; this.on1 = 1; sfx('ignite'); sfx('ring', .7); }
  final() { const w = this.w, q = this.q; w.g.position.set(...SEAT); w.g.rotation.y = PI; Object.assign(q, { sit: 0, amt: 0, yaw: 0, pitch: .06, lift: 1, hold: 1, lean: 0, wave: 0, open: 0 }); w.wake = 1; w.tick = 1; w.names = 1; w.glow = 1; }
  last() { if (!this.out) this.line(); setArea('wake2'); this.next(this.shots.length - 1); }
  dispose() { this.gone = 1; hum(0); this.cap.remove(); this.stars.forEach(m => m.scale.setScalar(m.userData.sc)); for (const [l, d, c] of this.pool) { l.distance = d; l.decay = c; } for (const o of [this.w.g, this.ring, this.mark, this.fo]) o?.removeFromParent(); if (this.o.fig) this.o.fig.out.visible = true; for (const k of this.who) { const n = this.city.npc?.[k]; if (n) n.root.visible = true; } this.city.folk?.(true); this.leave(); }
}

// ---------- afterwards: it stands in the sea ----------
// By day it holds the lamp down and looks out for ships, at night the lamp burns. Between midnight and four in the morning it walks along the coast and back
class Out {
  constructor(city, looks) { this.c = city; const w = this.w = statue(looks, { sit: 0, hold: 1, lift: 1, pitch: .06 }); this.g = w.out; w.wake = 1; w.tick = 1; w.names = 1; w.glow = .8; w.lampK = 0; this.g.traverse(m => { if (m.isMesh) m.receiveShadow = false; }); this.gl = glade(looks.lens || [1, 1, 1]); this.fo = foam(); this.fo.material.uniforms.k.value = 1; city.scene.add(this.g, this.gl, this.fo); this.t = 0; const u = this.u0 = city.update; city.update = dt => { u.call(city, dt); this.shine(this.x ?? SEAT[0]); }; /* the town hands out its lights first */ }
  at(h) { h %= 24; const u = h < 4 ? h / 4 : 0, k = (1 - Math.cos(u * TAU)) / 2, X = lerp(SEAT[0], -62, k), go = u > .015 && u < .985 ? Math.sin(u * TAU) : 0; return [X, clamp(-go * 3, -1, 1)]; }
  tick(dt, hour) { this.t += dt; const t = this.t, [x, go] = this.at(hour), g = this.g, h = hour % 24, on = h >= 19.5 || h < 6; this.go = damp(this.go ?? go, go, .5, dt); const m = Math.abs(this.go); g.position.set(x, SEAT[1] + .10 * m * Math.sin(t * 2.2) + .05 * Math.sin(t * .5), SEAT[2]); g.rotation.set(0, PI - this.go * 1.15, .022 * m * Math.sin(t * 1.1)); this.w.lampK = damp(this.w.lampK, on ? 1 : 0, 1, dt); this.w.update(dt); const C = this.c.camera.position, d = Math.hypot(C.x - x, C.z - SEAT[2]), u = this.gl.userData.u; this.gl.position.set(x, SEA + .12, SEAT[2]); this.gl.rotation.y = Math.atan2(C.x - x, C.z - SEAT[2]); u.L.value = clamp(d * .8, 8, 90); u.t.value = t; u.k.value = this.w.lampK; this.gl.visible = this.w.lampK > .02; const f = this.fo.userData.u; this.fo.position.set(x, SEA + .07, SEAT[2]); f.t.value = t; f.day.value = h > 6.5 && h < 18.5 ? 1 : .3; this.x = x; }
  // one of the six lights of the town belongs to its lamp while you are down at the harbour
  shine(x) { const l = this.c.pool?.[5]; if (!l) return; const p = this.c.w.pos, on = this.w.lampK > .05 && p.z > 58 && Math.abs(p.x - x) < 90; if (!on) { if (this.mine) { this.mine = 0; l.distance = 15; l.decay = 1.5; l.intensity = 0; } return; } this.mine = 1; const g = this.g.rotation.y, L = this.w.lp.localToWorld(vc.set(0, 1.13, 0)), [r, q, b] = this.w.tone; l.position.set(L.x + Math.sin(g) * 1.3, L.y, L.z + Math.cos(g) * 1.3); l.distance = 90; l.decay = .8; l.intensity = 40 * this.w.lampK; l.color.setRGB(r, .74 * q, .42 * b); }
  remove() { this.c.update = this.u0; for (const o of [this.g, this.gl, this.fo]) o.removeFromParent(); this.g.traverse(m => { if (m.isMesh && m.parent === this.g) m.geometry.dispose(); }); for (const o of [this.gl, this.fo]) { o.geometry.dispose(); o.material.dispose(); } }
}

// ---------- the last picture: the dry fountain in the morning, and everybody who has brought something ----------
const WD = [.62, .46, .32], THINGS = [
  b => { b.geo('oak', lathe([[0, -.30], [.13, -.30], [.17, -.20], [.18, -.12], [.165, -.12], [.15, -.19], [.11, -.28], [0, -.28]], 18), 0, 0, 0, { c: [.72, .56, .36] }); rod(b, 'oak', [[-.17, -.13, 0], [-.10, -.02, 0], [.10, -.02, 0], [.17, -.13, 0]], .011, { n: 14, k: 7, c: [.62, .48, .32] }); for (const [x, z, s] of [[-.06, .03, 1], [.07, -.03, .9], [.01, .07, .8]]) b.geo('wax', new THREE.SphereGeometry(.068 * s, 12, 8), x, -.13, z, { s: [1.15, .72, 1], c: [.95, .62, .30] }); }, // rolls in a basket
  b => vase(b, 0, -.12, 0, RNG(3), 1.05),
  b => doll(b, 0, -.16, 0, .95, RNG(8)),
  b => { W2(b, 'oak', .035, .15, .05, 0, -.06, 0, { c: WD, r: .012 }); W2(b, 'oak', .15, .05, .06, 0, .03, 0, { c: [.70, .40, .26], r: .02 }); for (const x of [-.055, .055]) for (const z of [-.02, .02]) rod(b, 'oak', [[x, .02, z], [x * 1.25, -.09, z * 1.2]], .010, { n: 1, k: 6, c: [.70, .40, .26] }); rod(b, 'oak', [[.06, .04, 0], [.10, .12, 0]], .022, { n: 2, k: 8, c: [.70, .40, .26] }); W2(b, 'oak', .06, .032, .032, .125, .125, 0, { c: [.70, .40, .26], r: .01, rz: -.3 }); }, // a wooden horse
  b => { W2(b, 'oak', .13, .21, .09, 0, .06, 0, { c: [.44, .28, .18], r: .012 }); W2(b, 'oak', .16, .02, .11, 0, -.05, 0, { c: [.44, .28, .18], r: .005 }); b.geo('page', new THREE.CircleGeometry(.05, 24), 0, .08, .0465, { c: [.95, .93, .86] }); b.geo('brass', new THREE.TorusGeometry(.052, .006, 7, 28), 0, .08, .047); rod(b, 'iron', [[0, .08, .049], [0, .115, .049]], .0025, { n: 1, k: 4 }); rod(b, 'iron', [[0, .08, .049], [.022, .07, .049]], .003, { n: 1, k: 4 }); }, // a small clock
  b => { rod(b, 'oak', [[0, -.10, 0], [0, .34, 0]], .009, { n: 1, k: 6, c: WD }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; b.geo('cloth', new THREE.BoxGeometry(.13, .075, .003), Math.cos(a) * .075, .33 + Math.sin(a) * .075, .02, { rz: a, rx: .35, c: [[.8, .3, .25], [.9, .75, .35], [.3, .5, .55], [.85, .8, .7]][i] }); } }, // a windmill for a child
  b => { for (const s of [-1, 1]) { b.geo('leather', lathe([[0, -.27], [.045, -.27], [.047, -.21], [.040, -.12], [.048, -.02], [.043, -.02], [0, -.10]], 14), s * .055, 0, 0, { c: [.62, .40, .26] }); W2(b, 'leather', .085, .055, .19, s * .055, -.255, .055, { c: [.62, .40, .26], r: .025 }); } }, // new boots
  b => { W2(b, 'cloth', .30, .05, .20, 0, .035, .04, { c: [.45, .52, .62], r: .02 }); W2(b, 'cloth', .29, .05, .19, .005, .085, .04, { c: [.80, .72, .56], r: .02 }); W2(b, 'cloth', .295, .035, .195, 0, .128, .04, { c: [.66, .32, .28], r: .015 }); }]; // three blankets
const HANG = new Set([0, 6]), FLAT = new Set([7]);
class Line extends InTown {
  // o: { city, x, z: the fountain, onDone }
  constructor(o) {
    super(o.city, [o.x + 10, ground(o.x + 10, o.z + 9), o.z + 9]); this.o = o; houseMats(); const n = this.n = light$craft_wake() ? 10 : 18, r = RNG(31), P = []; for (let i = 0; i < n; i++) { const x = o.x + 1.5 + i * 1.12 + (r() - .5) * .22, z = o.z + 1.75 + (r() - .5) * .34 + .5 * Math.sin(i * .5); P.push([CROWD[(i * 7 + 2) % CROWD.length], x, z, -PI / 2 + (r() - .5) * .5, 'idle']); } P[0][3] = -PI * .82; this.people(P);
    this.folk.forEach((p, i) => { const k = i % THINGS.length; p.give(own$craft_wake(THINGS[k]), HANG.has(k) ? { hang: 1 } : FLAT.has(k) ? { flat: 1 } : {}); if (!HANG.has(k)) { p.act = 'raise'; p.hold = .42; } p.look = i ? V3(o.x, 1.5, o.z + .6) : V3(o.x, 1.1, o.z); }); this.cap = el('div', 'oldcap', ''); document.getElementById('ui').append(this.cap); ui.show('', '', []); ui.buttons([]); loop('crowd', .25); setArea('wake2');
    this.ease = .9; this.y0 = ground(o.x + 4, o.z + 2); this.i = -1; this.next();
  }
  next() { const o = this.o, y = this.y0, T = ['It’s ten in the morning, and there’s a line in front of the dry fountain. It goes right across the square.', 'A girl has a wooden horse with her, and one of its legs is longer than the others. A baker has brought rolls. An old man is holding a clock that he has been working on since the winter.', 'All of them want to know the same thing: is this where you bring something that you’ve made?'], C = [[[o.x + 9.5, y + 2.1, o.z + 9.5], [o.x + 5.2, y + 1.2, o.z + 1.2], 46], [[o.x + 7.8, y + 1.55, o.z + 4.9], [o.x + 5.6, y + 1.1, o.z + 1.7], 40], [[o.x + 1.3, y + 1.6, o.z + 5.2], [o.x + 1.0, y + 1.15, o.z + 1.2], 44]]; this.i++; if (this.i > 2) { if (!this.fin) { this.fin = 1; o.onDone(); } return; } this.cam(...C[this.i], this.i === 0); this.e = 0; this.cap.textContent = T[this.i]; this.cap.classList.add('on'); ui.buttons([]); }
  update(dt) { dt = Math.min(dt, .05); const e0 = this.e; this.e += dt; if (e0 < 2.2 && this.e >= 2.2) ui.buttons([{ label: this.i < 2 ? 'Go on' : 'Go to them', pri: 1, key: 'E', code: 'KeyE', fn: () => { sfx('click'); this.next(); } }]); this.town(dt); }
  dispose() { this.cap.remove(); this.leave(); }
}
return { NEED, SEAT, Wake, Out, Line };
})();
const { Wake, Out, Line } = $craft_wake;

let G = null, go = null; const M3 = 3e6, FULL = 40, WAKE = 80;
const st = () => S.mg.wd ||= { has: {}, rdy: {}, in: {} }, at = (id, n) => S.sq?.[id] === n, gone = id => S.sq?.[id] === 'done', from = (id, n) => gone(id) || S.sq?.[id] >= n, has = k => !!S.mg?.wd?.has[k], own = i => !i.by && !i.heart, night = () => S.hour % 24 >= 22 || S.hour % 24 < 4;
const point = (t, n = 1) => { S.mg.pt = (S.mg.pt || 0) + n; setTimeout(() => toast(t, 'good', 8000), 1800); };
function cast(k) { if (!Sw.has(k)) { sfx('dull'); toast(`You would need a spell for that. It’s called ${SP[k].n}.`, 'bad', 5000); return false; } if (Sw.cast(k)) return true; sfx('bad'); toast(`You need ${Sw.cost(k)} mana for ${SP[k].n}, and you have ${Math.floor(S.mg?.mana || 0)}.`, 'bad', 4200); return false; }
export const PARTS = ['frame', 'hands', 'move', 'lamp', 'face', 'heart', 'word'];
const P = {
  legs: { n: 'The legs', it: 'legs' }, frame: { n: 'The ribs', who: 'Anselm Birk', job: 'Anselm Birk is building the ribs', a: 'about the ribs' }, hands: { n: 'The hands', who: 'Sunniva Garrow', job: 'Sunniva Garrow is making the hands', a: 'about the hands' }, move: { n: 'The movement', who: 'Henrike Tack', job: 'Henrike Tack is building the movement', a: 'about the movement' }, lamp: { n: 'The lamp', who: 'Tobit Gull', job: 'Cyprian Vale is grinding the glass for the lamp', a: 'about the lamp' }, face: { n: 'The head', who: 'Princess Linnet', job: 'Linnet is working on the face', a: 'about the face' }, heart: { n: 'The heart', who: 'Brother Osmund', job: 'The stones for the heart are being set', a: 'about the heart' }, word: { n: 'The ring with the names', who: 'Thaddeus Aske', job: 'The names are being engraved', a: 'about the word on the ring' } };
const money = (at, s, opt, back, k) => ({ at, s, opt, back, bring: { ok: () => S.money >= M3, use: () => pay(M3) }, need: () => `You need ${crowns(M3)}`, ...(k ? { then: () => tomorrow(k) } : {}) });
const tomorrow = k => { st().rdy[k] = S.day + 1; toast(`${P[k].job}. It will be on the barge at the end of the quay tomorrow morning.`, 'good', 7000); };
const lift = k => ({ at: 'm8:crane', s: () => ready(k) ? `${P[k].n} ${/s$/.test(P[k].n) && k !== 'word' ? 'are' : 'is'} on the barge at the end of the quay. Lift ${/s$/.test(P[k].n) && k !== 'word' ? 'them' : 'it'} into place with the crane.` : `${P[k].job}. It will be on the barge at the end of the quay tomorrow morning.`, then: () => { point(`${P[k].n} of the Warden ${/s$/.test(P[k].n) && k !== 'word' ? 'are' : 'is'} in place. You get a skill point.`); } });
const ready = k => (S.mg?.wd?.rdy[k] || 1e9) <= S.day;
const kept = k => x => { st().in[k] = itemName(x); };

// ---------- the favours ----------
Object.assign(SIDE, {
  ninth9: {
    who: 'aske', t: 'Nine red crosses', first: 1, ok: () => gone('eve3') && S.mg?.rank >= 3, opt: 'Ask him about the plan on his desk', ask: ['Good, you’re here! When you opened that jar on the square, the colours came back in my old papers, too. There’s a red ink that nobody has been able to see for I don’t know how long. Look at this.', 'It’s a plan of all the tunnels under the town, from the time before the water broke in. There are nine red crosses on it, and next to each of them somebody has written the same two words: WRONG WAY.', 'I can’t find anything about it in my books. But Philippa Orme has copied everything that’s written on the walls of the dungeons. Would you take the plan to the museum and ask her whether it means anything to her?'],
    steps: [
      { at: 'philippa', s: 'Show Philippa Orme at the museum the old plan with the nine red crosses.', opt: 'Show her the plan with the red crosses', back: ['Nine places where they could take the wrong way! That’s written on one of the walls in the Drowned Choir. Wait, I’ve got the copy here somewhere.', '“All the lamps went out. We could hear people climbing in the dark, and there are nine places where they could take the wrong way. So we sang as loudly as we could.” That was the miners’ choir. Three hundred and six people followed the voices, and got out.', 'But your plan is older than that. Do you see this drawing in the corner? It’s a figure with a lamp in its hand, and the houses next to it only come up to its knees. I think that they wanted to put it down there, so that nobody could get lost.', 'There’s an arrow next to it, and it points to the rocks behind the lighthouse. You should ask Tobit Gull. He knows every stone out there.'] },
      { at: 'tobit', s: 'Ask Tobit Gull at the lighthouse about the rocks that are marked on the old plan.', opt: 'Ask him what’s lying behind the lighthouse', back: ['Right there? That’s where my nets always get caught. When the water’s clear you can see something black down there, as long as a ship. My father told me that it was a wreck.', 'It isn’t one. I went down there on a rope once, when I was twenty. I put my hand on it, and it was a knee.', 'I’ve never told anybody about that, because who would believe me? But you’ve got that spell for the water. Would you try it at the end of the quay, right behind the lighthouse? I’d really like to know what it is.'] },
      { at: 'm8:water', s: () => `Go to the end of the quay, behind the lighthouse, and cast ${SP.water.n}.` },
      { at: 'oona', s: 'Tell Oona Merrit what’s lying in the harbour.', opt: 'Tell her what the water has shown you', back: ['So it’s a carrier, like the ones on the old road, but it’s taller than the church. And it was never supposed to carry anything for the mountain. It was for the people.', 'They only got as far as the legs, and then the water came. And afterwards there was nobody left who knew how to go on with it. I keep thinking about that.', 'You know half of the people in this town, and most of them can make something. If everybody makes one piece of it, we could finish it. I’ve talked to the others, and they all want to help.', 'First it has to be pulled out, and that’s the expensive part. The harbour office says that we need a platform in the water and the largest crane that anybody has ever built here. They’ve left the drawings at the end of the quay. I’m afraid that it costs three million crowns.'] },
      { at: 'm8:buy', s: `Look at the drawings at the end of the quay, and pay for the platform and the crane (${crowns(M3)}).` },
      { at: 'm8:crane', s: () => built() ? 'The platform and the crane are ready. Pull the old carrier out of the harbour.' : 'They’re building the platform at the end of the quay. It will be ready tomorrow morning.' }],
    warm: { aske: 16, oona: 16, tobit: 20, philippa: 12 }, rep: { commons: 4 },
  },
  frame: {
    who: 'anselm', t: 'Ribs as long as a boat', first: 1, ok: () => gone('ninth9'), opt: 'Ask him about the ribs', ask: ['I’ve been down there three times with my folding rule. Those legs have been lying in salt water for a thousand years, and I still can’t get the blade of a knife into the joints!', 'It needs a chest now, and two arms. I’ve worked it out: thirty-two staves, twelve hoops, and ribs as long as a fishing boat. I can bend them, if I get a big steam box and four people who are strong enough.', 'The oak would have to come from Gerda. She won’t be happy about it, so it’s better if you ask her. And then I’d like to have something from you as well, but I’ll tell you about that when the wood is here.'],
    steps: [
      { at: 'gerda', s: 'Ask Gerda Holt in Hollin’s End for the oak.', opt: 'Ask her for the oak', back: ['For the big one in the harbour? I was there when you pulled it out. I held one of the ropes.', 'There are eleven oaks lying up by the Mere. The storm brought them down two winters ago, and I’ve never had enough people to fetch them. The others I’ll choose myself, and I’m going to plant two new ones for each of them.', 'The carts and the horses are what costs so much, and the road, because I’ll have to mend it afterwards. It comes to three million crowns. I’ve written everything down for you, so that you can check it.'] },
      money('gerda', `Bring Gerda Holt ${crowns(M3)} for the oak, the carts and the new trees.`, `Give her the ${crowns(M3)}`, ['Good. Then the first carts will go out tomorrow at five in the morning.', 'Tell Anselm that the oaks from the Mere are shorter than the others, but the wood is harder. He should use them for the shoulders.']),
      { at: 'anselm', s: 'Bring Anselm Birk something made of wood that you have made yourself, of 80 quality or better.', opt: 'Give him something for the chest', take: ['piece', i => own(i) && isWood(i.design) && i.q >= .8], need: 'You have nothing made of wood that is good enough', mark: kept('frame'), back: ['Ah, there you are! The wood’s here, and it’s beautiful. We’ll be working all night.', 'Is that for me? Good. You see, there’s a small space behind the ribs, and nobody will ever see it again once the chest is closed. My old master always put something into a place like that, something that he’d made himself. He never told the customers.', 'This is going to go in there. The rest of it will be on the barge tomorrow morning. Will you lift it up? I’d like to stand next to it when it goes in.'], then: () => tomorrow('frame') },
      lift('frame')],
    warm: { anselm: 24, gerda: 20 }, rep: { commons: 3 },
  },
  hands: {
    who: 'sunniva', t: 'Eight times as large', first: 1, ok: () => has('frame'), opt: 'Ask her about the hands', ask: ['I’ve heard that it’s going to have hands. Who’s making them? I’d like to do it, and I don’t think that there’s anybody else in this town who can.', 'I’ve made armour all my life, and every glove was for somebody who wanted to hold a sword. I’m seventy-one. I’d like to make one pair that’s for holding a lamp.', 'Every finger is going to be as long as my arm. I need a pattern that I can measure, and I want it to be one of yours. Make me a pair of gauntlets, as well as you can, and I’ll make everything eight times as large.'],
    steps: [
      { at: 'sunniva', s: 'Make a pair of gauntlets of 80 quality or better, and give them to Sunniva Garrow as a pattern.', opt: 'Give her a pair of gauntlets', take: ['piece', i => own(i) && ARMS[i.design]?.kind === 'Gauntlets' && i.q >= .8], need: 'You have no gauntlets that are good enough', mark: kept('hands'), back: ['Let me see. The thumb’s good. Most people put the thumb in the wrong place, and then you can’t hold anything properly.', 'I’m going to take them apart and draw every single plate. I’m sorry, but you won’t get them back.', 'And now I have to talk to you about money. I need bronze for the fingers and steel for the pins, and more charcoal than I’ve ever used in a whole year. It comes to three million crowns.'] },
      money('sunniva', `Bring Sunniva Garrow ${crowns(M3)} for bronze, steel and charcoal.`, `Give her the ${crowns(M3)}`, ['Thank you. I’ve asked young Corwin from Tinker’s Lane to help me with the hammering. He’s a lot stronger than he looks.', 'We’ll start right now, and we’ll go on until they’re finished. You’ll hear us, I’m afraid. Come to the harbour tomorrow morning.'], 'hands'),
      lift('hands')],
    warm: { sunniva: 26, corwin: 8 }, rep: { renown: 3 },
  },
  move: {
    who: 'henrike', t: 'A clock that counts steps', first: 1, ok: () => has('frame'), opt: 'Ask her about the movement', ask: ['I’ve been up all night! I’ve worked out how far it has to lift its knee, and how heavy the leg is. The spring for that would have to be as long as Lantern Street!', 'You’ll wake it up with your magic, I know that. But something has to tell the legs whose turn it is. If both of them want to go first, it will fall flat into the harbour, with the lamp and everything.', 'I can do the wheels and the spring. But in the middle there’s a clock that counts the steps. It’s only an ordinary clock, but it has to be a very good one. I’d like it to be one of yours.'],
    steps: [
      { at: 'henrike', s: 'Make a clock of 80 quality or better, and give it to Henrike Tack.', opt: 'Give her a clock for the movement', take: ['piece', i => own(i) && isClock(i.design) && i.q >= .8], need: 'You have no clock that is good enough', mark: kept('move'), back: ['Oh, listen to that! It’s perfectly even. I’ll put it right in the middle, where all the big wheels meet.', 'I’ve asked four different people what the brass would cost, and the lowest price was three million crowns. I didn’t dare to tell you yesterday. Do you think that we can do it?'] },
      money('henrike', `Bring Henrike Tack ${crowns(M3)} for the brass.`, `Give her the ${crowns(M3)}`, ['All of it? Just like that? Thank you! I’m going to cast the first wheel tonight.', 'Would you please tell the people at the harbour that they mustn’t step on anything tomorrow? There are eleven hundred parts, and I’ve only got one of each.'], 'move'),
      lift('move')],
    warm: { henrike: 26 }, rep: { commons: 3 },
  },
  lamp: {
    who: 'tobit', t: 'Rings of glass', first: 1, ok: () => has('frame'), opt: 'Ask him about the lamp', ask: ['I’ve been thinking about it ever since we pulled it out. It was supposed to have a lamp, wasn’t it? And I know a thing or two about lamps.', 'I’ve still got the old lantern in my shed, the one that was up on the tower in my grandfather’s time. It has a copper roof, and it’s nearly twice as tall as I am. I’ve kept it clean all these years, although nobody needs it.', 'The only thing that’s missing is the lens. Cyprian Vale grinds his own, up at the observatory. Would you ask him about it? He’s always very kind to me, but I only ever understand half of what he says.'],
    steps: [
      { at: 'cyprian', s: 'Ask Cyprian Vale at the observatory about a lens for a very large lamp. He is there in the evening.', opt: 'Ask him about a lens for a very large lamp', back: ['How large? Three metres? I’ve been waiting for fifty years for somebody to ask me that! Sit down, sit down.', 'A flame sends its light everywhere, you see. Half of it goes up to the gulls, and the other half goes down to the fish. But if you put rings of glass around it, they catch all of that and send it out over the sea. I can grind the rings.', 'All of the light goes through one point, right in the middle, and I’d like to have a real stone there. It has to be large and very clear, and cut as well as you can. And think about the colour, because the lamp will always have a little of it!'] },
      { at: 'cyprian', s: 'Give Cyprian Vale a cut stone for the middle of the lens: 3 carats or more, cut quality 85 or better, and lightly included at the very most. The light of the lamp will take on a little of its colour.', opt: 'Give him a stone for the lens', take: ['stone', q => q.ct >= 3 && q.quality >= .85 && q.clarity >= .7], need: 'You have no stone that is large, clear and well cut', mark: q => { st().lens = q.gem; st().in.lamp = GEMS[q.gem].name.toLowerCase(); }, back: ['Look at that! You can see the moon through it, and it’s upside down!', 'I’ll start with the rings tonight. The glass for them has to come from across the sea. Tobit has got the bill, the poor man. I think he’s afraid to show it to you.'] },
      money('tobit', `Bring Tobit Gull ${crowns(M3)} for the glass.`, `Give him the ${crowns(M3)} for the glass`, ['He’s told you about the bill? I didn’t know how to say it. Three million crowns, for glass! I’ve counted the zeros again and again.', 'Thank you. The ship is already in, and I’m going to carry every single ring myself. Cyprian says that he’ll have it finished by tomorrow morning.'], 'lamp'),
      lift('lamp')],
    warm: { tobit: 22, cyprian: 22 }, rep: { commons: 3 },
  },
  face: {
    who: 'linnet', t: 'Two hundred drawings', first: 1, ok: () => has('frame'), opt: 'Ask her about the face', ask: ['I can see it from my window, did you know that? I wave at it every evening, although it hasn’t got a head yet.', 'The children from the school in Lantern Street have drawn faces for it. There are more than two hundred of them! I’ve hung them all up in the council chamber, and the council has to walk past them every morning.', 'I’d like to engrave it myself. I’ve been learning it since the winter, but I’ve only ever worked on spoons. Could I borrow a piece that you’ve engraved? I’d like to see how deep the lines have to be.'],
    steps: [
      { at: 'linnet', s: 'Give Princess Linnet a piece of yours that you have engraved.', opt: 'Give her an engraved piece', take: ['piece', i => own(i) && i.eg], need: 'You have no piece that you have engraved yourself', mark: kept('face'), back: ['Oh, that’s so fine! May I keep it? I know that I said borrow.', 'I’ve got permission from the council, but they won’t give me any money for it. It has to be thick copper, because of the wind out there. They say that it costs three million crowns. I’m so sorry that I have to ask you.'] },
      money('linnet', `Bring Princess Linnet ${crowns(M3)} for the copper.`, `Give her the ${crowns(M3)}`, ['Thank you! I’ll make it up to you one day, I promise.', 'And now you have to help me, because I just can’t decide. I’ve put the three best drawings on the board over there. Which face should it have?']),
      { at: 'm8:faces', s: 'Look at the three drawings on the board next to Princess Linnet, and choose a face.', then: () => tomorrow('face') },
      lift('face')],
    warm: { linnet: 26, wick: 8 }, rep: { renown: 4 },
  },
  heart: {
    who: 'osmund', t: 'Stones that nobody needs', first: 1, ok: () => has('frame'), opt: 'Ask him about the heart', ask: ['People have been leaving things on the platform, have you seen that? A button, a wooden spoon, a baby’s shoe. They’d like to give it something, and they don’t know where to put it.', 'So I’ve carried an old chest over there, the one where we used to keep the candles. I thought that it could be for the heart.', 'You must have a lot of stones that you don’t need any more. I mean the very first ones that you ever cut, for example, the crooked ones. I’m sure you still remember what you were thinking of at the time. Put those in. I don’t think that they have to be good ones.'],
    steps: [
      { at: 'm8:chest', s: () => `Put cut stones that you no longer need into the chest on the platform at the end of the quay. ${Math.round(clamp((S.mg?.wd?.pts || 0) / FULL) * 100)}% of it is full.`, then: () => tomorrow('heart') },
      lift('heart')],
    warm: { osmund: 22, agathe: 12 }, rep: { commons: 5 },
  },
  word: {
    who: 'aske', t: 'What the forty are singing', first: 1, ok: () => has('frame'), opt: 'Ask him about the word on the ring', ask: ['I’ve read everything again that we have about the old carriers. There was always a word on them somewhere, so that they knew what they were there for. On the ones that you met on the old road it says: BRING IT DOWN SAFELY.', 'This one never got a word. There’s an empty ring for it on the plan, round the neck, and I can’t find a single line about what they wanted to write on it.', 'But Tobit told me something yesterday. On quiet nights he hears people singing, out there under the water. He only told me because he knew that I wouldn’t laugh. You should talk to him.'],
    steps: [
      { at: 'tobit', s: 'Ask Tobit Gull about the singing that he hears at night.', opt: 'Ask him about the singing', back: ['Thaddeus told you? Well, it’s true. I hear it when there’s no wind, after ten. I don’t think that it’s a song. It sounds as if a lot of people were calling something, one after the other, and they never stop.', 'My father heard it, too. He said that it was the choir from the old mine, and that they’d promised to go on singing until somebody gave them an answer. I always thought that he’d made it up.', 'You can hear it best on the old steps in the harbour wall, next to the small boats. And look at the lights in the water while you’re there. I’ve counted them. There are more lights down there than there are up here.'] },
      { at: 'm8:step', s: () => `Go down the old steps in the harbour wall, next to the small fishing boats, after ten at night, and cast ${SP.water.n}.` },
      { at: 'm8:step', s: 'The forty singers of the old choir are somewhere in the Other Caldmere. Find out what they are singing, and tell them what they want to know. The way in is at the old steps in the harbour wall.' },
      { at: 'aske', s: 'Tell Thaddeus Aske at the archive what the forty were singing.', opt: 'Tell him what they were singing', back: ['Names? For a thousand years? Only names?', 'I see. If it’s dark, and you don’t know which way to go, and somebody calls your own name... Yes. I’d go there, too.', 'Then I know what has to stand on the ring. I’ve got the register here, with everybody who lives in Caldmere. It’ll have to be very small writing. Sunniva has already worked out what the gold would cost, and it’s three million crowns.'] },
      money('aske', `Bring Thaddeus Aske ${crowns(M3)} for the gold.`, `Give him the ${crowns(M3)}`, ['Thank you. I’ll sit next to her tonight and read the names out, and she’ll engrave them.', 'We’ve agreed on the alphabet, so that nobody feels left out. You’re on it as well, of course. I hope that you don’t mind.'], 'word'),
      lift('word')],
    warm: { aske: 24, tobit: 12 }, rep: { renown: 5 },
  },
  great: {
    who: 'oona', own: 1, t: 'The Warden of Caldmere', steps: [
      { at: 'm8:plan', s: () => { const w = PARTS.filter(k => S.sq[k] === undefined && SIDE[k].ok()), n = PARTS.filter(k => !has(k)).length; return w.length ? `The Warden still needs ${n === 1 ? 'one part' : `${['', '', 'two', 'three', 'four', 'five', 'six', 'seven'][n]} parts`}. ${w.map(k => `Ask ${P[k].who} ${P[k].a}.`).join(' ')}` : 'Everybody is working on the parts that are still missing. The plan on the platform at the end of the quay shows you how far they are.'; } },
      { at: 'oona', s: 'All the parts of the Warden are in their places. Tell Oona Merrit.', opt: 'Tell her that it’s finished', back: ['All of it? I’ve been down there every day, and I’ve only ever looked at what was still missing.', 'I’ve talked to the others. We’d like to do it at night, because of the lamp. Come to the platform after ten. I’ll tell Nettie Marsh, and then the whole town will know by noon.', 'You’ll have to wake it up. Bring as much mana as you can carry. And put on something warm, the wind out there goes through everything.'] },
      { at: 'm8:wake', s: `Go to the platform at the end of the quay after ten at night, and wake the Warden. You need at least ${WAKE} mana.` },
      { at: 'm8:chair', s: 'Oona Merrit has asked you to come down to the round room behind the dry fountain, in the daytime. There is something that she wants to show you.' }],
    warm: { oona: 30 }, rep: { renown: 12, commons: 12 },
  },
});

// ---------- the place at the end of the quay ----------
const built = () => (S.mg?.wd?.on || 1e9) <= S.day, up = () => !!S.mg?.wd?.up; // up: it stands in the sea
export const cols = () => { const c = S.mg?.wd?.cols || {}; const L = Object.entries(c).sort((a, b) => b[1] - a[1]).slice(0, 9).map(([k]) => parseInt(GEMS[k].css.slice(1), 16)); return L.length ? L : undefined; };
export const light = () => { const t = GEMS[S.mg?.wd?.lens]?.tint; if (!t) return [1, 1, 1]; const m = Math.max(...t); return t.map(v => lerp(1, v / m, .5)); };
export const looks = () => ({ mien: S.mg?.wd?.mien || 0, cols: cols(), lens: light() });
const T = { c: null, y: null, f: null, k: '', s: [], w: [], on: false, o: null };
FLOOR.push((x, z) => T.on ? floorAt(x, z) : undefined);
export const yard = () => T;
function site(c, dt) {
  if (T.c !== c) { T.c = c; T.y = T.f = T.o = T.stay = null; T.k = ''; T.s = []; T.w = []; } const on = built(); T.on = on; if (!on) { if (T.y) { T.y.g.visible = false; if (T.f) T.f.out.visible = false; T.s.forEach(s => { s.off = 1; }); delete Z.wstage; delete Z.wgang; T.k = ''; } return; }
  if (up() && !G.busy) { const k = [S.mg.wd.mien, S.mg.wd.lens].join('|'); if (!T.o || T.ok !== k) { T.o?.remove(); T.ok = k; T.o = new Out(c, { ...looks(), have: Object.fromEntries(PARTS.map(q => [q, 1])) }); } } T.o?.tick(dt, S.hour); if (T.stay) stayed(c, dt);
  const H = up() ? [] : Object.keys(st().has).filter(k => st().has[k]), work = from('great', 2) ? 0 : 1, key = /* they take the crane down before the last evening */ [work, H.join(), S.mg.wd.mien, S.mg.wd.lens].join('|');
  if (key !== T.k && !G.busy) { const w0 = T.y?.work; T.k = key; if (!T.y || w0 !== work) { T.y?.g.removeFromParent(); T.y = new Yard(work); c.scene.add(T.y.g); T.s.forEach(s => { s.off = 1; }); T.s = SOLID(work).map(s => ({ y0: -9, y1: 99, a: 0, ...s })); T.s.forEach(s => c.solids.add(s)); } if (T.f) { T.f.out.removeFromParent(); T.f.out.traverse(m => { if (m.isMesh && m.parent === T.f.out) m.geometry.dispose(); }); T.f = null; } if (H.length) { const f = T.f = statue({ parts: H, ...looks() }, {}); f.wake = 0; f.tick = has('move') ? .3 : 0; f.glow = has('heart') ? .3 : 0; f.names = 0; f.lampK = 0; f.out.position.set(AT[0], PY, AT[2]); f.out.rotation.y = AT[3]; c.scene.add(f.out); f.update(.01); } }
  Z.wstage = STAGE; Z.wgang = GANG; const p = c.w.pos, near = p.z > 24 && p.x > -62, d = Math.hypot(p.x - AT[0], p.z - AT[2]); T.y.g.visible = near; if (T.f) T.f.out.visible = near; if (!near) return; if (d < 90) { T.y.tick(c.t); T.f?.update(dt); } hands(c, d, dt);
}
// two carpenters and somebody who carries things, in the daytime
const CREW = [[2, 71.9, 65.6, PI, 'work'], [12, 80.6, 66.3, 2.2, 'craft'], [7, 72.6, 78.4, -1.2, 'browse']];
function hands(c, d, dt) {
  const on = !from('great', 1) && !G.busy && d < 60 && S.hour >= 7 && S.hour < 19; if (on && !T.w.length) T.w = CREW.map(([i, x, z, yaw, act]) => { const q = new Person(CROWD[i % CROWD.length], c.scene); q.place(x, ground(x, z), z, yaw); q.act = act; return q; }); T.hit = (T.hit || 0) - dt;
  for (const q of T.w) { q.root.visible = on; if (on) { q.look = d < 9 ? c.camera.position : null; q.update(dt); } } if (on && d < 30 && T.hit < 0) { T.hit = 1.4 + Math.random() * 3; sfx(['timber', 'tap9', 'saw', 'clank'][Math.floor(Math.random() * 4)], .22); }
}

// ---------- things to look at ----------
const board = (w, h, draw, ry = 0) => { // an easel with a sheet of paper on it. It looks along +z
  const OK = [.80, .92, .86], g = own_(b => { for (const x of [-1, 1]) rod(b, 'oak', [[x * (w / 2 - .06), 0, .12], [x * (w / 2 - .16), h + .92, -.06]], .028, { n: 1, k: 7, c: OK }); rod(b, 'oak', [[0, 0, -.62], [0, h + .7, -.08]], .024, { n: 1, k: 7, c: OK }); W2(b, 'oak', w + .06, .05, .10, 0, .72, .09, { c: OK, r: .01 }); }); g.rotation.y = ry;
  const [c, x] = canvas(Math.round(512 * w / Math.max(w, h)), Math.round(512 * h / Math.max(w, h))); draw(x, c.width, c.height); const t = tex(c), m = new THREE.Mesh(new THREE.BoxGeometry(w, h, .018), [0, 0, 0, 0, 1, 0].map(k => new THREE.MeshStandardMaterial(k ? { map: t, roughness: .9 } : { color: 0x8a7a60, roughness: .9 }))); m.position.set(0, .76 + h / 2, .035); m.rotation.x = -.095; m.castShadow = m.receiveShadow = true; g.add(m); return g;
};
const paper = (x, w, h, c = '#d9c9a0') => { const r = RNG(4); x.fillStyle = c; x.fillRect(0, 0, w, h); for (let i = 0; i < 240; i++) { x.fillStyle = `rgba(90,62,24,${r() * .05})`; x.beginPath(); x.arc(r() * w, r() * h, r() * w * .09, 0, TAU); x.fill(); } };
// the figure as somebody has drawn it on the plan. What is in place already has been filled in
export function sketch(x, w, h, on = () => 1) {
  const u = h / 17.6, X = v => w / 2 + v * u, Y = v => h - .6 * u - v * u, ink = 'rgba(52,34,18,.85)', part = (k, f) => { x.beginPath(); f(); x.lineWidth = Math.max(1.2, u * .07); x.strokeStyle = ink; x.setLineDash(on(k) ? [] : [u * .22, u * .16]); if (on(k)) { x.fillStyle = k === 'heart' ? 'rgba(190,60,60,.7)' : k === 'lamp' ? 'rgba(236,180,70,.75)' : 'rgba(150,96,44,.42)'; x.fill(); } x.stroke(); x.setLineDash([]); }; const box = (a, b, c, d, r = .3) => x.roundRect(X(a), Y(b + d), c * u, d * u, r * u);
  part('legs', () => { for (const s of [-1, 1]) { box(s * 1.05 - .62, 3.6, 1.24, 3.3, .5); box(s * 1.05 - .56, .75, 1.12, 2.8, .4); box(s * 1.05 - .75, 0, 1.5, .75, .3); } box(-1.8, 6.7, 3.6, 1.2, .5); }); part('frame', () => { x.moveTo(X(-1.6), Y(7.9)); x.bezierCurveTo(X(-2.7), Y(9.5), X(-2.6), Y(12), X(-1.4), Y(12.6)); x.lineTo(X(1.4), Y(12.6)); x.bezierCurveTo(X(2.6), Y(12), X(2.7), Y(9.5), X(1.6), Y(7.9)); x.closePath(); for (const s of [-1, 1]) { x.moveTo(X(s * 2.1), Y(12.5)); x.lineTo(X(s * 3.5), Y(12.2)); x.lineTo(X(s * 3.6), Y(6.9)); x.lineTo(X(s * 2.7), Y(6.9)); x.lineTo(X(s * 2.6), Y(11)); x.closePath(); } }); part('hands', () => { for (const s of [-1, 1]) box(s * 3.15 - .5, 5.2, 1.0, 1.6, .35); }); part('face', () => { box(-1.0, 13.0, 2.0, 2.2, .7); x.moveTo(X(-1.7), Y(15.1)); x.lineTo(X(1.7), Y(15.1)); x.lineTo(X(0), Y(16.7)); x.closePath(); }); part('word', () => { x.ellipse(X(0), Y(12.8), 1.9 * u, .38 * u, 0, 0, TAU); }); part('heart', () => { x.arc(X(0), Y(11.1), .62 * u, 0, TAU); }); part('move', () => { x.arc(X(0), Y(9.4), .58 * u, 0, TAU); x.moveTo(X(.25), Y(9.4)); x.arc(X(0), Y(9.4), .25 * u, 0, TAU); }); part('lamp', () => { box(4.2, .1, 1.6, 2.5, .15); x.moveTo(X(4.0), Y(2.6)); x.lineTo(X(6.0), Y(2.6)); x.lineTo(X(5.0), Y(3.5)); x.closePath(); });
}
const plan = (x, w, h) => { paper(x, w, h); sketch(x, w * .92, h * .95, has); x.fillStyle = 'rgba(52,34,18,.8)'; x.font = `${Math.round(h * .042)}px Georgia, serif`; x.textAlign = 'left'; x.fillText('THE', w * .05, h * .075); x.fillText('WARDEN', w * .05, h * .125); };
// three drawings by children, with crayons
export function crayon(x, i, w, h) {
  const r = RNG(31 + i * 7), C = [['#b4622a', '#3c5a8a', '#6b4a2a'], ['#c8782e', '#a83a3a', '#40603a'], ['#a8562c', '#5a4a86', '#7a5a20']][i], L = (P2, c, lw) => { for (let k = 0; k < 3; k++) { x.beginPath(); P2.forEach(([a, b], j) => { const X = (a + (r() - .5) * .016) * w, Y = (b + (r() - .5) * .016) * h; j ? x.lineTo(X, Y) : x.moveTo(X, Y); }); x.strokeStyle = c; x.globalAlpha = .55; x.lineWidth = lw * w / 200; x.lineCap = x.lineJoin = 'round'; x.stroke(); } x.globalAlpha = 1; }, ring = (cx, cy, rx, ry, a0 = 0, a1 = TAU, n = 26) => [...Array(n + 1)].map((_, k) => { const a = lerp(a0, a1, k / n); return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]; });
  x.fillStyle = ['#efe8d6', '#f1ead2', '#ece6da'][i]; x.fillRect(0, 0, w, h); x.save(); x.globalAlpha = .5; for (let k = 0; k < 46; k++) { const y = .30 + k * .0125, q = Math.sqrt(Math.max(0, 1 - ((y - .56) / .30) ** 2)) * .26; L([[.5 - q, y], [.5 + q, y + (r() - .5) * .03]], C[0], 2.2); } x.restore(); L(ring(.5, .56, .27, .31), C[2], 4); for (let k = 0; k < 9; k++) L([[.5 - .30 + k * .012, .30 - k * .021], [.5 + .30 - k * .012, .30 - k * .021]], '#c0683a', 5); L([[.17, .31], [.5, .07], [.83, .31], [.17, .31]], C[2], 4.5);
  const eye = (cx, cy, s) => { L(ring(cx, cy, .062 * s, .062 * s), C[2], 4); x.fillStyle = '#e8b83a'; x.beginPath(); x.arc(cx * w, cy * h, .046 * s * w, 0, TAU); x.fill(); x.fillStyle = '#2a1c10'; x.beginPath(); x.arc(cx * w, cy * h, .016 * s * w, 0, TAU); x.fill(); }; eye(.39, .50, i === 2 ? 1.05 : 1); eye(.61, .50, i === 2 ? 1.25 : 1); if (i === 0) { L([[.32, .415], [.45, .415]], C[2], 5); L([[.55, .415], [.68, .415]], C[2], 5); L([[.42, .73], [.58, .73]], C[1], 5); } if (i === 1) { L(ring(.39, .455, .07, .05, PI * 1.1, PI * 1.9, 10), C[2], 5); L(ring(.61, .455, .07, .05, PI * 1.1, PI * 1.9, 10), C[2], 5); L(ring(.5, .67, .13, .10, .15 * PI, .85 * PI, 14), C[1], 6); } if (i === 2) { L([[.32, .43], [.45, .425]], C[2], 5); L(ring(.615, .40, .08, .055, PI * 1.05, PI * 1.9, 10), C[2], 6); L(ring(.5, .73, .035, .028), C[1], 5); }
  x.fillStyle = C[1]; x.font = `${Math.round(w * .085)}px "Comic Sans MS", "Segoe Print", cursive`; x.textAlign = 'center'; x.fillText(['EMMET', 'ROSA + ILSE', 'MIA'][i], w / 2, h * .965);
}
const three = (x, w, h) => { x.fillStyle = '#6a5238'; x.fillRect(0, 0, w, h); for (let i = 0; i < 3; i++) { const k = w * .30, H = h * .86, [c, y] = canvas(200, 260); crayon(y, i, 200, 260); x.save(); x.translate(w * (.18 + i * .32), h * .5); x.rotate((i - 1) * -.04); x.drawImage(c, -k / 2, -H / 2, k, H); x.fillStyle = '#b03028'; x.beginPath(); x.arc(0, -H * .47, w * .008, 0, TAU); x.fill(); x.restore(); } };
const chest = b => { const O = [.70, .80, .74], I = [.6, .6, .64], f = clamp((S.mg?.wd?.pts || 0) / FULL); W2(b, 'oak', 1.1, .06, .62, 0, .05, 0, { c: O, r: .01 }); for (const z of [-.29, .29]) W2(b, 'oak', 1.1, .5, .05, 0, .3, z, { c: O, r: .012 }); for (const x of [-.53, .53]) W2(b, 'oak', .05, .5, .56, x, .3, 0, { c: O, r: .012 }); for (const x of [-.36, .36]) for (const z of [-.32, .32]) W2(b, 'iron', .07, .54, .02, x, .3, z, { c: I, r: .004 }); W2(b, 'oak', 1.12, .06, .64, 0, .80, -.52, { c: O, r: .015, rx: 1.25 }); if (f > 0) { const r = RNG(9), L = Object.entries(S.mg.wd.cols || {}), n = Math.round(20 + 90 * f); if (L.length) for (let i = 0; i < n; i++) { const c = new THREE.Color(GEMS[L[i % L.length][0]].css), s = .018 + r() * .022; b.geo('glass', new THREE.OctahedronGeometry(s, 1), (r() - .5) * .94, .1 + f * .36 * (.75 + r() * .3), (r() - .5) * .46, { rx: r() * 3, ry: r() * 3, c: [c.r * 1.3, c.g * 1.3, c.b * 1.3] }); } } };
const STEPS = [-40, 87.2], steps = b => { const A = [.80, .78, .72]; for (let i = 0; i < 7; i++) W2(b, 'ashlar', 1.9, 1.4, .36, 0, .16 - i * .235 - .7, .82 + i * .33, { c: i > 4 ? [.30, .36, .24] : A, r: .02 }); for (const x of [-1.02, 1.02]) W2(b, 'ashlar', .16, 2.2, 2.5, x, -1.25, 1.86, { c: [.66, .64, .58], r: .02 }); rod(b, 'iron', [[-1.02, .1, .7], [-1.02, 1.0, .7], [-1.02, .1, 2.2], [-1.02, -.5, 2.9]], .025, { n: 18, k: 7, c: [.6, .6, .64] }); };
Look.extra.push(w => {
  if (!S?.sq || !S.mg) return []; const L = []; if (w === 'cistern' && (from('great', 3)) && (S.mg.wd?.up || 1e9) < S.day) L.push({ id: 'm8:chair', p: [TEN[0], .95, TEN[1]], r: 1.9, bare: !open10(), label: 'Look at the new chair', prop: b => { chair(b, 0, 0, TEN[2], { y: -.95, c: [1.34, 1.50, 1.22], h: 1.06, seat: [.40, .50, .46] }); b.at(0, -.95, 0, TEN[2]); W2(b, 'oak', .17, .17, .016, 0, .86, -.315, { c: [1.5, 1.68, 1.4], r: .005 }); W2(b, 'oak', .15, .15, .012, 0, .86, -.272, { c: [1.5, 1.68, 1.4], r: .004 }); b.at(0, 0, 0, 0); } }); if (w !== 'city') return L;
  if (at('ninth9', 2)) L.push({ id: 'm8:water', p: [59.8, null, 74.2, 1.2], r: 3, label: Sw.has('water') ? `Cast ${SP.water.n} (${Sw.cost('water')} mana)` : 'Look into the water' });
  if (at('ninth9', 4)) L.push({ id: 'm8:buy', p: [58.4, null, 67.8, 1.35], r: 2.6, label: 'Look at the drawings', prop: () => board(.9, 1.1, plan, -PI / 2) });
  if (built() && !up()) {
    const k = hot(); if (k) L.push({ id: 'm8:crane', p: [73.4, null, 79.4, 1.2], r: 3, label: ready(k) || k === 'legs' ? `Work the crane: ${P[k].n.toLowerCase()}` : P[k].job });
    if (!from('great', 1)) L.push({ id: 'm8:plan', p: [69.4, null, 68.3, 1.35], r: 2.3, bare: !at('great', 0), label: 'Look at the plan', prop: () => board(.9, 1.1, plan, -PI / 4) });
    if (at('heart', 0)) L.push({ id: 'm8:chest', p: [71.4, null, 76.2, .7], r: 2.4, label: 'Put stones into the chest', prop: b => { chest(b); } });
    if (at('great', 2)) L.push({ id: 'm8:wake', p: [70.2, null, 71.6, 1.3], r: 3, label: night() ? 'Wake the Warden' : 'Wait here until ten in the evening' });
  }
  if (at('face', 2)) L.push({ id: 'm8:faces', p: [32.4, null, -143.4, 1.5], r: 2.6, label: 'Look at the three drawings', prop: () => board(1.7, .9, three, -PI / 2 + .5) });
  if (from('word', 1)) L.push({ id: 'm8:step', p: [STEPS[0], null, STEPS[1], .9], r: 2.4, bare: !at('word', 1) && !at('word', 2), prop: b => { steps(b); }, label: at('word', 1) && !night() ? 'Wait here until ten in the evening' : at('word', 1) ? `Cast ${SP.water?.n} (${Sw.cost('water')} mana)` : 'Go down into the Other Caldmere' });
  return L;
});
// what is waiting at the crane: what has come already first, and then what will come tomorrow
const hot = () => at('ninth9', 5) ? 'legs' : ['frame', ...PARTS.slice(1)].filter(k => stepOf(k)?.at === 'm8:crane').sort((a, b) => ready(b) - ready(a))[0];
const stepOf = id => typeof S.sq[id] === 'number' ? SIDE[id].steps[S.sq[id]] : null;

export function use(id) {
  if (!id.startsWith('m8:')) return false; const k = id.slice(3);
  if (k === 'water') look1();
  else if (k === 'buy') sheet('A platform and a crane', 'The harbour office has left the drawings here', () => [picture(plan, 230, 280), el('p', '', 'It takes forty people one night to build the platform, and the mast of the crane is a whole tree. When it’s finished, you can walk out to it over a gangway.'), rows(row('Platform, gangway and crane', 'Material and wages', crowns(M3), null)), el('div', 'acts', btn('Pay for it', () => { if (G.busy || !pay(M3)) return; close(true); st().on = S.day + 1; sfx('coins', 14); advance('ninth9', ['You hold the pen for a moment before you sign. The man from the harbour office blows on the ink and folds up the paper.', '“We’ll work through the night,” he says. “Come back tomorrow morning. And bring somebody who’s good with ropes.”'], 'At the end of the quay'); }, { pri: 1, off: S.money < M3, note: S.money < M3 ? `You have ${crowns(S.money)}` : '' }), btn('Not yet', () => close()))], { size: 'small' });
  else if (k === 'crane') crane();
  else if (k === 'plan') board7();
  else if (k === 'chest') fill();
  else if (k === 'faces') faces();
  else if (k === 'step') down();
  else if (k === 'wake') { if (!night()) G.waitFor(((22 - S.hour) % 24 + 24) % 24 + .02); else if ((S.mg.mana || 0) < WAKE) { sfx('bad'); toast(`You need at least ${WAKE} mana for this, and you have ${Math.floor(S.mg.mana)}.`, 'bad', 5000); } else evening(); }
  else if (k === 'chair') tenth();
  return true;
}
// ---------- the last evening ----------
function evening() {
  if (T.c !== G.cur) return; const ez = Up.hooks.ease?.() || 0;
  G.over(() => new Wake({ city: G.cur, fig: T.f, looks: looks(), ease: ez, onCancel: () => G.back(), onDone: crowd => { st().up = S.day; rank4(1); G.save(); stay(crowd); G.back().then(() => { G.clock(1); changed('own'); changed('wear'); advance('great', ['Nobody wants to go home. They’re all standing on the quay and looking out at the light, and every now and then somebody waves.', '“Two hundred and fourteen people have worked on it,” says Oona. “I’ve counted them. And nine hundred years ago there were just as many of them on the beach, and they never got to see this.”', 'Then she takes hold of your arm. “We’ve voted, and it didn’t take long. You’re a mage of the fourth circle now. There has never been one before you, so Thaddeus had to think up a name for it. Come down to us tomorrow, when it’s light. I’ve got something to show you.”'], 'The quay'); setTimeout(told4, 1500); }); } }));
}
// everybody stays there until the next morning, and looks at the light
function stay({ folk, who }) { const c = T.c; T.stay = { folk, who, d: S.day, S: folk.map(p => { const q = p.root.position, s = { x: q.x, z: q.z, hx: .24, hz: .24, a: 0, y0: -9, y1: 9 }; c.solids.add(s); return s; }) }; folk.forEach((p, i) => { p.act = i % 4 === 1 || i === 2 ? 'idle' : ['idle', 'clasp', 'fold', 'idle', 'behind'][i % 5]; }); }
function stayed(c, dt) { const q = T.stay, e = T.o?.g.position; if (S.day !== q.d || S.hour > 29.6) { for (const p of q.folk) { p.root.removeFromParent(); p.dispose?.(); } q.S.forEach(s => { s.off = 1; }); for (const k of q.who) if (c.npc?.[k]) c.npc[k].root.visible = true; c.folk?.(true); T.stay = null; return; } const P = c.w.pos, near = Math.hypot(P.x - 38, P.z - 84) < 90; for (const p of q.folk) { p.root.visible = near; if (near) { const h = p.root.position; p.look = Math.hypot(P.x - h.x, P.z - h.z) < 1.6 ? c.camera.position : e ? (T.lv ||= V3()).set(e.x, 5, e.z) : null; p.update(dt); } } for (const k of q.who) if (c.npc?.[k]) c.npc[k].root.visible = false; }
const told4 = () => { sfx('quest'); toast('You are a mage of the fourth circle now. You can hold twenty more mana, you can cast each of the biggest spells twice a day, and you get two skill points.', 'good', 11000); };
export function rank4(quiet) { if (S.mg.rank < 4) S.mg.pt = (S.mg.pt || 0) + 2; S.mg.rank = 4; Up.max(); S.mg.mana = S.mg.max; changed('own'); Up.hooks.rank?.(4); if (!quiet) { told4(); G.save(); } }
// ---------- the tenth chair ----------
const TEN = [-1.12, 3.36, PI - .32], open10 = () => at('great', 3) && S.day > (S.mg.wd.up || 0) && S.hour >= 7 && S.hour < 19;
{ const was = CISTERN.meet; CISTERN.meet = k => open10() || !!was?.(k); }
function tenth() {
  if (!at('great', 3)) { sfx('knock', .4); return void toast('The tenth chair. There’s no sign on it yet.', '', 3600); }
  if (!open10()) { sfx('dull', .4); return void toast('Oona wanted to show you something here in the daytime. Come back in the morning.', '', 4600); }
  note('A new chair', ['There’s a tenth chair in the round room. It’s made of new oak, and Anselm Birk has carried it down the stairs himself.', 'You look for the little sign on its back. It’s there, but there’s nothing on it.', '“It’s for whoever comes next,” says Oona. “We don’t know who that is, so we’ve left it empty. Osric waited for eleven years, and I don’t want anybody to wait that long again.”', '“And now please come upstairs with me. There’s something going on at the fountain, and I don’t know what I should say to them.”'], () => { G.toCity([FOUNT.x + 5.2, FOUNT.z + 5.6, .75]).then?.(() => { G.over(() => new Line({ city: G.cur, x: FOUNT.x, z: FOUNT.z, onDone: () => G.back().then(() => { G.clock(3); advance('great', ['You talk to every one of them, and it takes the whole morning. Then you open the iron door beside the fountain, and they go down the stairs one after the other, with their vases and dolls and clocks.', 'Oona stands at the bottom and counts them. When she gets to forty, she sends Dorcas home for more rolls, and Anselm for more chairs.'], 'The dry fountain'); }) })); }); }, 'Go upstairs');
}
// what the lamp is good for: more ships find the harbour. It counts together with everything else (wear.js)
Town.extra.push(['The lamp in the harbour', { gives: () => up() ? [['ship', 4], ['order', 1.5]] : [] }]); void wearing;
const picture = (f, w, h) => { const c = document.createElement('canvas'); c.width = w * 2; c.height = h * 2; f(c.getContext('2d'), w * 2, h * 2); c.style.cssText = `width:${w}px;max-width:100%;height:auto;display:block;margin:0 auto 10px;border-radius:3px`; return c; };
function look1() {
  if (!cast('water')) return; sfx('drip'); G.over(() => new Gaze({ n: 'The end of the quay', pics: ['carrier', 'carrier2'], text: ['The quay is gone, and there’s only a beach with wooden huts. Hundreds of people are working on something enormous. It has two legs, and somebody is sitting on one of its knees, eating a piece of bread.', 'Now it’s night. The water is everywhere, and all the lamps have gone out. The people are coming out of the mountain, one after another, holding on to each other’s coats. Behind them the black legs slide into the sea, and nobody turns round.'], onCancel: () => { S.mg.mana = Math.min(S.mg.max, S.mg.mana + Sw.cost('water')); G.back(); }, onDone: () => G.back().then(() => { G.clock(.25); advance('ninth9', ['The picture is gone, and the water is green again. But now that you know what you’re looking for, you can see it: a long, black shape, deep down between the rocks.', 'It isn’t a wreck. It’s a carrier, as tall as the lighthouse, and they never got further than its legs.', '“I knew it,” says Tobit Gull behind you. He has taken off his hat. “It was a knee.”'], 'What the water has seen'); }) }));
}
// ---------- the crane ----------
const FOLK = { legs: [['tobit', 70.4, 67.0, 1.1, 'behind'], ['gerda', 71.0, 77.0, 1.9, 'idle'], ['oona', 69.6, 68.4, 1.1, 'clasp']], frame: [['anselm', 71.0, 67.6, 1.2, 'fold'], ['gerda', 70.6, 76.6, 1.9, 'idle']], hands: [['sunniva', 71.0, 67.6, 1.2, 'fold'], ['corwin', 70.2, 76.2, 1.8, 'idle']], move: [['henrike', 71.0, 67.6, 1.2, 'clasp'], ['anselm', 70.2, 76.6, 1.8, 'fold']], lamp: [['tobit', 71.4, 76.9, 1.7, 'clasp'], ['cyprian', 70.4, 67.0, 1.2, 'raise']], face: [['linnet', 71.0, 67.6, 1.2, 'clasp'], ['wick', 70.2, 69.0, 1.2, 'idle']], heart: [['osmund', 71.0, 67.6, 1.2, 'clasp'], ['agathe', 70.0, 76.2, 1.8, 'idle']], word: [['aske', 71.0, 67.6, 1.2, 'clasp'], ['sunniva', 70.2, 76.4, 1.8, 'fold'], ['oona', 69.4, 68.8, 1.2, 'idle']] };
const AFTER = {
  legs: ['It’s black, and it shines like wet stone. The water runs out of its joints for a long time. There are shells on its shins, and a small crab climbs down from one of the feet and walks away.', 'Tobit Gull puts his hand on the left knee and leaves it there for a long time. “I was twenty,” he says.', '“Right,” says Oona Merrit, and rolls up her sleeves. “Seven parts. Thaddeus has drawn it all on a plan. Anselm wants to make the ribs, and nobody can do anything before those are in. You’d better talk to him first.”'],
  frame: ['The chest settles down on the hips with a deep sound, as if somebody had closed the door of a very large house. Anselm Birk walks round it twice and puts his hand on every joint.', '“It fits,” he says. “A thousand years, and it fits!” Then he has to sit down on a crate for a moment.', 'Now there’s room for all the other parts. The plan on the platform shows you who wants to make them.'],
  hands: ['The hands sink down onto the knees, and all ten fingers click into their places. Sunniva Garrow goes from one to the next and bends every one of them.', '“They can pick up an egg,” she says to Corwin. “I’ve tried it, with one finger and the thumb. I needed eleven eggs before I got it right.”'],
  move: ['The wheels slide in behind the round window, and something goes click. Then it’s quiet. Henrike Tack is holding her breath.', 'Tick. You count to one. Tick. “It’s going!” shouts Henrike. “Did you hear that? It’s your clock, it’s right in the middle!”'],
  lamp: ['Tobit Gull has brought a cloth. He wipes every pane once more, although there’s nothing on them.', '“When I was small I was allowed to sit next to it in the evening,” he says. “I never thought that I’d see it lit again.”'],
  face: ['The head turns a little in the wind on its way down, as if it were looking for somebody. Then it sits, and it looks out over the roofs of the town.', 'Nobody on the platform says anything. “Hello,” says Linnet, and then she goes red, because everybody is looking at her.'],
  heart: ['As soon as the stones are in their place they begin to glow, very faintly, and each of them in its own colour. You can still recognise a lot of them.', '“Is it supposed to do that already?” asks Brother Osmund. You tell him that you don’t know. “Good,” he says. “Then I’m not the only one.”'],
  word: ['The ring comes down over the hat and settles on the shoulders. For a moment the names light up, one after another, all the way round.', 'Thaddeus Aske follows them with his finger. “There I am,” he says very quietly, and he gives his glasses to Oona, so that she can look for herself, too.'] };
function crane() {
  const k = hot(); if (!k) return; if (k !== 'legs' && !ready(k)) { sfx('dull', .5); return toast(`${P[k].job}. It will be on the barge tomorrow morning.`, '', 5000); } if (!T.y || T.c !== G.cur) return;
  G.over(() => new Hoist({ city: G.cur, yard: T.y, k, fig: T.f, folk: FOLK[k], ease: Up.hooks.ease?.() || 0, ...looks(), onCancel: () => G.back(), onDone: q => { st().has[k] = 1; st().rdy[k] = Math.min(st().rdy[k] || S.day, S.day); (st().w ||= {})[k] = Math.round(q * 100); G.back().then(() => { G.clock(1); changed('own'); G.save(); advance(k === 'legs' ? 'ninth9' : k, AFTER[k], P[k].n); }); } }));
}
SIDE.ninth9.steps[5].then = () => { st().has.legs = 1; point('The old carrier is out of the water. You get a skill point.'); begin('great'); };
// ---------- the plan ----------
function board7() {
  const s = k => has(k) ? 'In its place' : ready(k) ? 'On the barge. Lift it up with the crane' : S.mg.wd.rdy[k] ? `${P[k].job}. It will be here tomorrow morning` : S.sq[k] !== undefined ? [].concat(typeof stepOf(k)?.s === 'function' ? stepOf(k).s() : stepOf(k)?.s || '')[0] : SIDE[k].ok() ? `Ask ${P[k].who} ${P[k].a}` : 'The ribs have to be there first';
  sheet('The Warden of Caldmere', `${PARTS.filter(has).length} of 7 parts are in their places`, () => [picture(plan, 240, 293), rows(...PARTS.map(k => { const r = row(P[k].n, s(k), has(k) ? '✓' : null, null); return r; })), el('div', 'acts', btn('Close', () => close(), { pri: 1 }))], { size: 'mid' });
}
// ---------- the three drawings ----------
function faces() {
  const N = [['The calm one', ['“The calm one,” says Linnet. “A boy called Emmet drew it. He told me that it’s the face his grandfather makes when there’s a thunderstorm.”']], ['The one that smiles', ['“The one that smiles! That’s from two sisters, Rosa and Ilse. They had a big fight over the mouth, and then they both drew half of it.”']], ['The one with the eyebrow', ['“The one with the eyebrow? I was hoping that you’d choose that one! Mia is five. She says that it has just heard something, and that it wants to know what it was.”']]];
  sheet('Three drawings', 'Which face should the Warden have?', () => [el('div', 'grid', ...N.map(([n, said], i) => kit.cell(picture((x, w, h) => crayon(x, i, w, h), 150, 195), n, '', null, () => { st().mien = i; close(true); sfx('page'); advance('face', [...said, 'She takes the drawing down and rolls it up very carefully. “I’ll start tonight. The council has given me the old armoury to work in, and I’m not going to sleep before it’s finished.”'], 'Princess Linnet'); })))], { size: 'mid' });
}
// ---------- the chest for the heart ----------
const worth = q => 1 + q.ct * .5, spaced = e => { e.style.marginBottom = '14px'; return e; }; let undo = [];
function give(L) { const w = st(); for (const q of L) { const i = S.stones.indexOf(q); if (i < 0) continue; S.stones.splice(i, 1); w.pts = (w.pts || 0) + worth(q); (w.cols ||= {})[q.gem] = (w.cols[q.gem] || 0) + worth(q); w.n = (w.n || 0) + 1; } sfx('gem'); changed('stock'); }
function fill() {
  undo = []; sheet('A chest for the heart', 'Every stone that you put in will be part of the Warden’s heart, and it will never come out again', draw => {
    const f = clamp((st().pts || 0) / FULL), L = S.stones.filter(q => !q.heart).sort((a, b) => gemValue(a) - gemValue(b)), bar = el('i'); bar.style.width = Math.round(f * 100) + '%'; const m = el('div', 'meter', bar);
    if (f >= 1) return [el('p', '', `The chest is full. There are ${st().n} stones in it.`), m, el('div', 'acts', btn('Close the lid', () => { close(true); sfx('lid'); advance('heart', ['You close the lid, and a little light still comes out through the keyhole.', 'Brother Osmund has asked a few people with steady hands to come to the chapel tonight. They’re going to tie every single stone in with golden wire. “Tomorrow it’ll be on the barge,” he says. “Sister Agathe has already counted the needles.”'], 'The chest for the heart'); }, { pri: 1 }))];
    return [el('p', '', 'Large stones fill it faster than small ones. It doesn’t matter how good they are.'), el('p', 'note', `${Math.round(f * 100)}% full`), m, L.length ? spaced(el('div', 'acts', btn('Put in the ten cheapest ones', () => { give(L.slice(0, 10)); draw(); }, { off: L.length < 2, note: `Worth ${crowns(L.slice(0, 10).reduce((a, q) => a + gemValue(q), 0))}` }))) : empty('You have no cut stones at the moment.'), tiles(...L.slice(0, 80).map(q => kit.stoneCell(q, () => { give([q]); draw(); })))];
  }, { size: 'big' });
}
// ---------- the steps in the harbour wall ----------
function down() {
  if (at('word', 1)) { if (!night()) return G.waitFor(((22 - S.hour) % 24 + 24) % 24 + .02); if (!cast('water')) return; sfx('drip'); (S.hl ||= { op: {}, deep: {}, own: {}, tab: {}, won: {}, dry: {}, n: 0, runs: 0, purse: 0 }).op.other = 1; return advance('word', ['The water becomes as smooth as a mirror. You can see the quay in it, and the lighthouse, and all the houses behind you, upside down. The windows are lit, and people are moving behind the curtains.', 'You turn round. The houses on the quay are dark, and everybody is asleep.', 'And there’s the singing. It’s very quiet, and it’s coming from down there. You put your foot on the next step, and it isn’t cold. You put your foot on the one after that, and suddenly you’re not going down any more. You’re going up.'], 'The old steps'); }
  go?.();
}
SIDE.word.steps[1].then = () => { setTimeout(() => go?.(), 300); };
// what the last floor of the Other Caldmere leaves behind (tide.js)
export const sung = () => { if (at('word', 2)) advance('word', ['The water has let go of the harbour, and it’s quiet. Forty people are standing on the quay, in old-fashioned coats, and all of them are looking at you.', '“You came from up there,” says the oldest of them. “Then you can tell us. We’ve called every name that we knew, over and over again, so that they’d know where to go. Did everybody get out?”', 'You tell them that three hundred and six people came out of the mountain that day, and that Tam was the last. You tell them that there’s a town up there now, and that some of the children in it have the same names.', 'Nobody says anything. Then a very old man in the back row laughs out loud, and he sings one last name. It’s his own, and he’s a little out of tune.'], 'The forty'); };

// ---------- the watch over it all ----------
let tn = 0, said = 0;
function onward() { const q = S.sq; if (gone('ninth9') && q.great === undefined) return begin('great'); if (q.ninth9 === 'done') st().has.legs = 1; for (const k of PARTS) if (q[k] === 'done') st().has[k] = 1; if (at('great', 0) && PARTS.every(has)) advance('great', ['That was the last one. You take two steps back, and then ten more, because it doesn’t fit into your eyes otherwise.', 'It’s sitting there with its hands on its knees and the lamp beside its foot, as if it were waiting for somebody to tell it that it may get up.'], 'The Warden of Caldmere'); }
export function tick(dt) {
  if (!G || !S?.sq || !S.mg?.key) return; const c = G.cur; if (G.mode === 'city' && c?.w && c.solids && (!G.busy || T.c !== c)) site(c, dt); if (G.mode === 'city' && !G.busy && (tn += dt) > 3) { tn = 0; if (S.sq.ninth9 === 'done' && !document.querySelector('.panel, .talk')) onward(); } void said;
}
export function morning(L) {
  const w = S.mg?.wd; if (!w) return; if (w.up && S.mg.rank < 4) rank4(); /* the game was closed too early */ if (w.up && S.day === w.up + 1) L.push('Four ships came into the harbour before sunrise. One of the captains says that they saw the light from thirty miles away.'); if (w.on === S.day) L.push('The platform and the crane at the end of the quay are ready. They hammered all night long.'); for (const k of PARTS) if (w.rdy[k] === S.day && !w.has[k]) L.push(`The barge is at the end of the quay, with something large on it: ${P[k].n.toLowerCase()} of the Warden.`);
}
// what people say about it while it is being built, and afterwards
const WORDS = {
  bram: ['Two of my men have asked me for a day off, so that they can carry planks over there. I gave them two days.', 'I look for it every evening when we come up from the mine. As long as I can see that lamp, I know where home is.'], dorcas: ['I bake for the people on the platform now, forty loaves every morning. They don’t want to go home at night!', 'My window looks out on the harbour. I say good night to it before I close the shutters.'], nettie: ['Have you seen the knees on it, love? I could put my whole stall on one of them.', 'My little niece isn’t afraid of the dark any more. She says that it’s looking after us.'],
  wick: ['I was up on its foot yesterday, and nobody told me off! Miss Tack says I can push the big wheel once, when it’s finished.', 'It waved at me last night! Nobody believes me, but it did.'], corwin: ['I’ve helped Mrs Garrow with one of the fingers. I’ve never seen anybody hammer like that. She didn’t stop once.', 'I still go down to the quay sometimes and look at its left hand. The third plate on the thumb is mine.'], hesper: ['I have looked at the bills. I have to tell you that they are all correct. I’ve never seen that before with a project of this size.', 'I had worked out that it would never pay for itself. But eleven more ships have come into this harbour every month since then, and I’ve had to correct my figures.'],
  tamsin: ['Half the people in the Commons Hall are working down there. Nobody’s paying them for it. They go there after work and stay until it gets dark.', 'We’ve had letters from three other towns. They all want to know whether we’d help them to build one.'], agathe: ['I’ve had four crushed thumbs since yesterday, and every one of them wanted to go straight back to the harbour.', 'My patients can see the lamp from their beds. They sleep better, and so do I.'], josse: ['I walk my last round past the platform now. It’s good to see somebody that size sitting so quietly.', 'It lights its lamp a few minutes before I light mine. When I see it burning, I know that it’s time to go.'],
  gaunt: ['A gentleman from abroad wants to buy it. I’ve told him that it isn’t for sale, and now he’s offering twice as much.', 'I sold a painting of it last week, for nine thousand crowns. I should have asked for more.'], philippa: ['I’ve hung the old plan up in the museum. People stand in front of it, and then they go straight down to the harbour.', 'I’ve started a new page for it in the catalogue. There’s a line for the name of the maker, and I’ve written down two hundred and fourteen so far.'], ysolde: ['Three guilds are working on one piece, and nobody has complained to me yet. I’ve been the master of this Guild for twenty years, and that has never happened before.', 'Every apprentice in this house has to go down there once and look at the joints. I’ve put it into the rules.'] };
{ const was = more['*']; more['*'] = k => [...(was?.(k) || []), ...(WORDS[k] && has('frame') ? [{ t: 'Ask about the Warden', fn: () => G.say(k, WORDS[k][up() ? 1 : 0], [{ t: 'Goodbye', fn: () => G.close() }]) }] : [])]; }
export function bind(g, f) {
  G = g; go = f; const pn = g.placeName, N = { 'm8:step': 'The old steps in the harbour wall', 'm8:faces': 'The palace garden' }; g.placeName = id => N[id] || (String(id).startsWith('m8:') ? 'The end of the quay' : pn?.(id)); void lerp; void spend; void note; void V3;
}
