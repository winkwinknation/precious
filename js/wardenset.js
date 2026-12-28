// The place at the end of the quay where the Warden is built: a stone platform in the water, a gangway, the largest crane that the town has ever had, and a barge that brings everything.
// warden.js says when it is there, craft_hoist.js works the crane.
import { THREE, V3, RNG, PI, TAU, clamp, lerp } from './core.js';
import { light } from './tex.js';
import { rod, W2, mul } from './indoors.js';
import { rbox, grid } from './props.js';
import { lathe } from './designs.js';
import { own, bx } from './roadkit.js';
import { mats } from './wardenkit.js';
import { SEA } from './sea.js';

export const PY = -1.16, AT = [78.6, PY, 71.5, -PI / 2]; // the top of the platform, and where the Warden sits: x, y, z, which way it looks
export const STAGE = [68, 62.6, 85.4, 81.4], GANG = [57.6, 70.0, 68.6, 73.2], RAMP = [57.8, 60.8]; // x0, z0, x1, z1: where you can walk
const MAST = [83.6, 80.0], REACH = 10.05, HEAD = 18.4, TIP = 17.0, HEEL = 2.4;
export const CRANE = { x: MAST[0], z: MAST[1], reach: REACH, tip: PY + TIP, over: Math.atan2(AT[2] - MAST[1], AT[0] - MAST[0]), barge: Math.atan2(8.2, -5.9) }; // the angle over the Warden's lap, and over the barge
const ASH = [.86, .82, .74], OAK = [.80, .92, .86], OLD = [.50, .56, .54], IR = [.62, .62, .66], ROPE = [.66, .54, .36];

// ---------- the platform ----------
const platform = b => {
  const r = RNG(14), [x0, z0, x1, z1] = [STAGE[0] - .7, STAGE[1] - .7, STAGE[2] + .7, STAGE[3] + .7], n = light() ? 5 : 9, m = light() ? 5 : 9, H = 4.6;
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
  const [X, Z] = MAST; for (const a of [0, PI / 2]) b.geo('oak', rbox(5.0, .42, .5, .05, 1), X, PY + .22 + a * .26, Z, { ry: a + .5, c: OLD }); b.geo('oak', new THREE.CylinderGeometry(.27, .44, HEAD, light() ? 12 : 22), X, PY + HEAD / 2, Z, { c: OAK }); for (const y of [.9, 1.9, 6, 10, 14, 17.9]) b.geo('iron', new THREE.CylinderGeometry(1, 1, .16, light() ? 14 : 24, 1, true), X, PY + y, Z, { s: [lerp(.46, .29, y / HEAD), 1, lerp(.46, .29, y / HEAD)], c: IR }); b.geo('gilt', new THREE.SphereGeometry(.3, 14, 10), X, PY + HEAD + .2, Z, { c: [1, .8, .42] });
  for (const [gx, gz] of [[STAGE[2] + .3, STAGE[1] - .2], [STAGE[2] + .3, STAGE[3] + .3], [STAGE[0] - .2, STAGE[3] + .3]]) { rod(b, 'soft', [[X, PY + HEAD - .4, Z], [gx, PY + .1, gz]], .035, { n: 1, k: 5, c: ROPE }); b.geo('iron', new THREE.TorusGeometry(.14, .035, 6, 14), gx, PY + .12, gz, { c: IR }); }
};
const boom = b => { // points along +x
  const L = Math.hypot(REACH - .5, TIP - HEEL), a = Math.atan2(TIP - HEEL, REACH - .5); b.geo('oak', new THREE.CylinderGeometry(.17, .30, L, light() ? 10 : 18), .5 + (REACH - .5) / 2, HEEL + (TIP - HEEL) / 2, 0, { rz: a - PI / 2, c: mul(OAK, 1.08) }); for (const t of [.02, .25, .5, .75, .98]) b.geo('iron', new THREE.CylinderGeometry(1, 1, .14, 16, 1, true), lerp(.5, REACH, t), lerp(HEEL, TIP, t), 0, { rz: a - PI / 2, s: [lerp(.32, .19, t), 1, lerp(.32, .19, t)], c: IR }); W2(b, 'iron', 1.1, .3, 1.1, 0, HEEL - .1, 0, { c: IR, r: .06 }); for (const z of [-.12, .12]) rod(b, 'soft', [[0, HEAD - .2, z * .5], [REACH - .1, TIP + .05, z]], .028, { n: 1, k: 5, c: ROPE });
  b.geo('iron', new THREE.TorusGeometry(.24, .07, 8, 22), REACH, TIP - .28, 0, { c: IR }); for (const z of [-.14, .14]) W2(b, 'iron', .1, .62, .05, REACH, TIP - .12, z, { c: IR, r: .01 }); rod(b, 'soft', [[REACH - .24, TIP - .25, 0], [.7, HEEL + .5, .3], [0, 1.2, .9]], .026, { n: 2, k: 5, c: ROPE });
};
const hook = b => { b.geo('iron', lathe([[0, .52], [.16, .5], [.2, .38], [.2, .2], [.14, .08], [0, .06]].reverse(), 18), 0, 0, 0, { c: IR }); rod(b, 'iron', [[0, .1, 0], [0, -.12, 0], [.14, -.3, 0], [.05, -.46, 0], [-.14, -.4, 0], [-.17, -.24, 0]], .05, { n: 16, k: 8, c: IR }); };
// the winch: a drum in a frame, with a large wheel to turn. It looks along +z
const winchF = b => { for (const x of [-.62, .62]) { for (const z of [-.5, .5]) rod(b, 'oak', [[x, 0, z], [x, 1.2, 0]], .085, { n: 1, k: 8, c: OAK }); W2(b, 'oak', .2, .16, 1.5, x, .08, 0, { c: OLD, r: .02 }); } W2(b, 'oak', 1.5, .16, .2, 0, .08, -.6, { c: OLD, r: .02 }); };
const winchW = b => { b.geo('oak', new THREE.CylinderGeometry(.19, .19, 1.2, 16).rotateZ(PI / 2), 0, 0, 0, { c: OAK }); b.geo('soft', new THREE.CylinderGeometry(.235, .235, .72, 16).rotateZ(PI / 2), 0, 0, 0, { c: ROPE }); for (let i = 0; i < 9; i++) b.geo('soft', new THREE.TorusGeometry(.235, .035, 5, 18), -.32 + i * .08, 0, 0, { ry: PI / 2, c: mul(ROPE, .9 + (i % 2) * .14) }); };
export const wheelR = .82; const wheel = b => { b.geo('oak', new THREE.TorusGeometry(wheelR, .055, 10, 44), 0, 0, 0, { c: OAK }); b.geo('iron', new THREE.TorusGeometry(wheelR + .05, .016, 6, 44), 0, 0, 0, { c: IR }); for (let i = 0; i < 4; i++) { const a = i / 4 * PI; rod(b, 'oak', [[Math.cos(a) * wheelR, Math.sin(a) * wheelR, 0], [-Math.cos(a) * wheelR, -Math.sin(a) * wheelR, 0]], .035, { n: 1, k: 8, c: mul(OAK, .9) }); } for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, c = Math.cos(a), s = Math.sin(a); rod(b, 'oak', [[c * wheelR, s * wheelR, 0], [c * (wheelR + .22), s * (wheelR + .22), 0]], .032, { n: 1, k: 8, c: mul(OAK, 1.1) }); } b.geo('iron', new THREE.CylinderGeometry(.13, .13, .16, 18).rotateX(PI / 2), 0, 0, 0, { c: IR }); };
const hull = b => { const n = light() ? 10 : 18; b.geo('oak', grid(n, 6, (u, v) => { const x = lerp(-5.4, 5.4, u), k = Math.min(1, (1 - Math.abs(u * 2 - 1)) * 5 + .25), a = v * PI, w = 2.7 * Math.pow(k, .3); return [x, .35 - Math.pow(Math.sin(a), .55) * 1.25, -Math.cos(a) * w, u * 7, v * 4, .7]; }, { exact: 1, flip: 1 }), 0, 0, 0, { c: OLD, ds: 1 }); for (let i = 0; i < 22; i++) W2(b, 'oak', .46, .09, 5.0, -5.0 + i * .476, .30, 0, { c: mul(OAK, .6 + ((i * 7) % 5) * .08), r: .01 }); for (const z of [-2.62, 2.62]) W2(b, 'oak', 10.4, .2, .16, 0, .42, z, { c: OLD, r: .03 }); for (const x of [-4.8, 4.8]) for (const z of [-2.2, 2.2]) b.geo('iron', new THREE.CylinderGeometry(.1, .13, .5, 12), x, .55, z, { c: IR }); };

const K = {}; const kit = (k, f) => (K[k] ||= own(f)).clone();
export class Yard {
  // work: is it still being built? If not, only the platform, the stone seat and the gangway are left
  constructor(work = 1) {
    mats(); const g = this.g = new THREE.Group(); g.add(kit('platform', platform), kit('seat', seat), kit('gang', gang)); this.work = work; if (!work) return; g.add(kit('mess', mess), kit('mast', mast)); const j = this.jib = new THREE.Group(); j.position.set(MAST[0], PY, MAST[1]); j.add(kit('boom', boom)); g.add(j); this.hook = kit('hook', hook); g.add(this.hook);
    this.rope = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, 1, 7), this.rm = new THREE.MeshStandardMaterial({ color: 0x8a7048, roughness: .95 })); this.rope.castShadow = true; g.add(this.rope); const w = this.winch = new THREE.Group(); g.add(w); w.position.set(75.4, PY, 80.0); w.rotation.y = -PI / 2; w.add(kit('winchF', winchF)); const d = this.drum = new THREE.Group(); d.position.y = 1.14; w.add(d); d.add(kit('winchW', winchW)); const q = this.wheel = new THREE.Group(); q.position.set(0, 1.14, -.0); w.add(q); const h = kit('wheel', wheel); h.rotation.y = PI / 2; h.position.x = -.86; q.add(h);
    this.barge = kit('hull', hull); this.barge.position.set(CRANE.x + Math.cos(CRANE.barge) * REACH, SEA + .35, CRANE.z + Math.sin(CRANE.barge) * REACH); this.barge.rotation.y = .06; g.add(this.barge); this.set(CRANE.over + .55, 5);
  }
  // a: the angle of the boom. len: how much rope is out. sx, sz: how far the hook has swung out
  set(a, len, sx = 0, sz = 0) { this.a = a; this.len = len; const R = this.reach ||= REACH; this.jib.rotation.y = -a; this.jib.scale.x = R / REACH; const x = CRANE.x + Math.cos(a) * R, z = CRANE.z + Math.sin(a) * R, y = CRANE.tip - .45, X = x + sx, Z = z + sz, Y = y - Math.sqrt(Math.max(.1, len * len - sx * sx - sz * sz)); this.hook.position.set(X, Y, Z); const d = (this.dv ||= V3()).set(X - x, Y + .5 - y, Z - z), L = d.length(); this.rope.scale.y = L; this.rope.position.set((X + x) / 2, (Y + .5 + y) / 2, (Z + z) / 2); this.rope.quaternion.setFromUnitVectors(V3(0, -1, 0), d.normalize()); return this.hook.position; }
  turn(a) { this.wheel.rotation.x = a; this.drum.rotation.x = a; }
  tick(t) { if (!this.work) return; this.barge.position.y = SEA + .35 + .05 * Math.sin(t * .8); this.barge.rotation.z = .012 * Math.sin(t * .63); }
}
export const SOLID = work => { const S = [{ x: AT[0] + 1.0, z: AT[2], hx: 1.9, hz: 2.4 }, { x: AT[0] - 3.9, z: AT[2] + 1.05, hx: 1.3, hz: .65 }, { x: AT[0] - 3.9, z: AT[2] - 1.05, hx: 1.3, hz: .65 }]; if (work) S.push({ x: MAST[0], z: MAST[1], hx: 1.3, hz: 1.3 }, { x: 75.4, z: 80.0, hx: .8, hz: 1.2 }, { x: 72.4, z: 64.4, hx: 2.3, hz: .7 }, { x: 70.6, z: 79.8, hx: 1.0, hz: .9 }, { x: 83.8, z: 70.4, hx: .7, hz: 3.2 }); return S; };
// how high the ground is there, for city.js FLOOR
export const floorAt = (x, z) => x < RAMP[0] ? undefined : x > STAGE[0] - .7 && z > STAGE[1] - .7 && z < STAGE[3] + .7 ? PY : z > 69.7 && z < 73.5 ? PY - .34 * (1 - clamp((x - RAMP[0]) / (RAMP[1] - RAMP[0]))) : undefined;
