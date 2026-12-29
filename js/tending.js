// What you give back to the forest: a young tree next to a stump, and the few trees that you may mark with your own paint.
import { THREE, V3, TAU, clamp, smooth, lerp } from './core.js';
import { treeShape } from './country.js';
import { barkOf } from './trees.js';
import { MATS } from './world.js';
import { WOOD } from './timber.js';
import { painted } from './logcut.js';
import { read } from './treeread.js';
import { sfx } from './audio.js';

// A small tree of its own, for as long as the place is open. Next time it is one of the others
export function sapling(k, s, v = 0) { const Q = treeShape(k, v), g = new THREE.Group(), w = new THREE.Mesh(Q.wood, barkOf(k)); w.castShadow = w.receiveShadow = true; g.add(w); if (Q.leaf) { const l = new THREE.Mesh(Q.leaf, MATS.bough); l.castShadow = l.receiveShadow = true; g.add(l); } g.scale.setScalar(s); return g; }
export const soil = (F, x, y, z, n = 26) => { for (let i = 0; i < n; i++) { const a = Math.random() * TAU, v = .4 + Math.random() * 1.1; F.dust.add(x, y + .05, z, Math.sin(a) * v, .8 + Math.random() * 1.6, Math.cos(a) * v, { life: .7, size: .03 + Math.random() * .03, c: [.13, .09, .06], a: 1, grav: 6 }); } };
const name = k => (WOOD[k]?.n || 'tree').toLowerCase();

export class Tend {
  // o: { young: how many young trees you have with you, paint: how many trees you may mark, marks: kinds, can(tree) -> '' when your axe is good enough, onPlant(tree), onPaint(tree) }
  constructor(F, o) { this.F = F; this.o = o; this.up = []; this.t = 0; this.q = null; this.done = new Set(); this.p = V3(0, -99, 0); F.hot.push({ id: 'tend', i: 0, r: 2.7, p: () => this.p, label: () => this.words() }); }
  words() { const q = this.q, o = this.o; return !q || this.F.beasts?.F.near ? '' : q.plant ? `Plant a young ${name(q.k)} here (${o.young} left)` : `Mark this ${name(q.k)} with your own paint (${o.paint} left)`; }
  look() {
    const F = this.F, p = F.w.pos, o = this.o; let q = null, bd = 2.5; if (o.young > 0) { for (const g of F.stumps) { const T = g.userData.T; if (!T || T.id === undefined || T.own || !T.gone || this.done.has(T.id)) continue; const d = Math.hypot(T.x - p.x, T.z - p.z); if (d < bd) { bd = d; q = { plant: 1, k: T.k, id: T.id, x: T.x, z: T.z, a: T.a, s: T.s / (T.big ? 1.685 : 1), y: T.y + .6 }; } } for (const T of F.map.old) { if (T.own || T.g?.s > 0 || this.done.has(T.id)) continue; const d = Math.hypot(T.x - p.x, T.z - p.z); if (d < bd) { bd = d; q = { plant: 1, k: T.k, id: T.id, x: T.x, z: T.z, a: T.a, s: T.s, y: F.H(T.x, T.z) + .5 }; } } }
    if (!q && o.paint > 0 && !F.fell.at) { const c = Math.sin(F.w.yaw), e = Math.cos(F.w.yaw); let b = 1.7; for (const T of F.trees) { if (T.gone || T.mk || T.own || T.no || T.young < .8 || !o.marks.includes(T.k)) continue; const x = T.x - p.x, z = T.z - p.z, d = Math.hypot(x, z) - T.r; if (d > b || -(x * c + z * e) < .75 * Math.hypot(x, z) || o.can(T)) continue; b = d; const l = Math.hypot(x, z); q = { T, k: T.k, x: T.x - x / l * T.r, z: T.z - z / l * T.r, y: T.y + 1.45 }; } }
    this.q = q; if (q) this.p.set(q.x, q.y, q.z); else this.p.y = -99;
  }
  use() {
    const q = this.q, F = this.F, o = this.o; if (!q) return; if (q.plant) { o.young--; this.done.add(q.id); const x = q.x + Math.sin(q.a), z = q.z + Math.cos(q.a), y = F.H(x, z), g = sapling(q.k, .001); g.position.set(x, y - .02, z); g.rotation.y = q.a; F.scene.add(g); this.up.push({ g, t: 0, s: q.s * .12 }); soil(F, x, y, z); sfx('dig'); o.onPlant(q); }
    else { const T = q.T; o.paint--; T.mk = 1; T.mi = F.marked.length; F.marked.push(T); read(F, T, { ...F.o, lean: 0 }); F.scene.add(T.paint = painted(T)); F.lod(true); sfx('leaf'); o.onPaint(T); } this.look();
  }
  update(dt) { if ((this.t -= dt) < 0) { this.t = .15; this.look(); } for (const u of this.up) if (u.t < 1) { u.t = Math.min(1, u.t + dt * 1.6); u.g.scale.setScalar(Math.max(.001, u.s * smooth(0, 1, u.t) * (1 + .12 * Math.sin(u.t * 3.14)))); } }
}
void clamp; void lerp;
