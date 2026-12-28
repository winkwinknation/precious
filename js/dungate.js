// The smooth wall at the bottom of the Great Drop: six signs in the rock, and behind it the gate of the lost city.
// This file finds a place for it and builds it. What it says and does is in dun.js, which fills in `wire`.
import { THREE, V3, PI, TAU } from './core.js';
import { Builder } from './world.js';
import * as D from './dunstone.js';
import * as Hold from './hold.js';

export const wire = { on: () => false, open: () => false, slot: () => false, say: () => '', act: () => { } };
const W = 4.4, HH = 4.5;

// the flattest piece of wall that has level ground in front of it and nothing else close by
function place(m, K) {
  let best = null, bs = -1e9; const y = K.bot, away = [K.fall?.p, K.chest?.p || K.chest, K.old?.p || K.old, K.ring?.p].filter(q => q && q.x !== undefined); for (let i = 0; i < 48; i++) {
    const a = i / 48 * TAU, c = Math.cos(a), s = Math.sin(a), hit = (e, h) => { const ca = Math.cos(a + e), sa = Math.sin(a + e); for (let d = 3; d < K.R + 4; d += .2) if (m.d(K.c.x + ca * d, y + h, K.c.z + sa * d) > 0) return d; return 99; }, L = [hit(0, 1.2), hit(.2, 1.2), hit(-.2, 1.2), hit(0, 2.8), hit(.15, 2.8), hit(-.15, 2.8)], lo = Math.min(...L), hi = Math.max(...L); if (hi > 20 || lo < 4.5) continue;
    const g = [1, 2, 3].map(q => m.floorY(K.c.x + c * (lo - q), y + 1.6, K.c.z + s * (lo - q))), rough = Math.max(...g) - Math.min(...g), off = Math.abs(g[0] - y); if (off > 1.1 || rough > .9) continue; const p = V3(K.c.x + c * lo, g[0], K.c.z + s * lo), near = Math.min(6, ...away.map(q => Math.hypot(q.x - p.x, q.z - p.z))), v = near * 1.4 - (hi - lo) * 1.2 - rough * 2 - off; if (v > bs) { bs = v; best = { p, a, lo, hi, y: Math.min(...g) }; }
  } return best;
}
function look(m, K, q) {
  D.dunMats(); const GR = D.mul(D.GREY, .36), PA = D.mul(D.PALE, .34), BZ = D.mul(D.BZ, .6), b = new Builder(0), g = new THREE.Group(), open = wire.open(), slot = wire.slot(); b.at(0, 0, 0, 0); D.archWall(b, 'ashlar', W, HH, 2.3, 1.75, 2.4, { c: GR, top: 1, sides: 1 }); D.arch(b, 'stone', 2.3, 1.75, .42, 2.62, { c: PA, seed: 5 }); for (const s of [-1, 1]) b.box('stone', s * (W / 2 - .16), 0, 0, .36, HH + .1, 2.6, { c: GR, no: 'b' }); D.course(b, 0, HH - .3, 1.2, W, .34, .22, { c: PA }); D.frieze(b, 0, HH - .62, 1.214, W - .8, .5, { c: PA }); b.box('stone', 0, -.4, 1.0, W, .5, 1.5, { c: D.mul(GR, .8), no: 'b' });
  if (open) { b.box('black', 0, .1, -1.1, 2.4, 3, .05); for (const s of [-1, 1]) b.box('verdi', s * 1.1, .1, -.3, .14, 2.7, 1.5, { c: [.3, .27, .22] }); }
  else { b.box('stone', 0, .08, .78, 2.36, 2.95, .36, { c: D.mul(GR, .92) }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + PI / 2, x = Math.cos(a) * .66, y = 1.55 + Math.sin(a) * .72; b.geo('stone', new THREE.CylinderGeometry(.25, .27, .06, 28), x, y, .97, { rx: PI / 2, c: PA }); D.sign(b, i, x, y, 1.008, .36); } if (slot) { b.box('black', 0, 1.43, .955, .62, .24, .02); for (const [x, y, w, h] of [[0, 1.69, .72, .05], [0, 1.41, .72, .05]]) b.box('bronze_', x, y, .97, w, h, .05, { c: BZ }); b.geo('glow_gate', new THREE.SphereGeometry(.03, 8, 6), .12, 1.55, .962); } else b.geo('bronze_', new THREE.TorusGeometry(.17, .03, 8, 28), 0, 1.55, .97, { c: BZ }); }
  b.build(g); g.position.set(q.p.x - Math.cos(q.a) * -.62, q.y - .06, q.p.z - Math.sin(q.a) * -.62); g.rotation.y = Math.atan2(-Math.cos(q.a), -Math.sin(q.a)); m.scene.add(g); return g;
}
export function tick(m, K) {
  if (K.gate === undefined && wire.on() && m.w.pos.y < K.bot + 26) { const q = place(m, K); K.gate = q ? { q } : 0; if (!q) return; const u = V3(-Math.cos(q.a), 0, -Math.sin(q.a)), side = V3(-u.z, 0, u.x), at = (x, y, z) => V3(q.p.x, q.y + y, q.p.z).addScaledVector(side, x).addScaledVector(u, z); for (const x of [-1.5, 0, 1.5]) Hold.firm(m, at(x, .3, -.7), at(x, 4.4, -.7), 1.5); K.gate.G = look(m, K, q); const p = at(0, 1.5, .7); (m.fix ||= []).push(K.gate.fx = { p, rad: 2.9, any: () => 1, say: () => wire.say(), act: () => wire.act(m) }); }
}
// it looks different now
export function redo(m) { const K = m?.drop; if (!K?.gate?.G) return; m.scene.remove(K.gate.G); K.gate.G.traverse(o => { if (o.isMesh) o.geometry.dispose(); }); K.gate.G = look(m, K, K.gate.q); }
