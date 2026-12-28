// A walk in the forest. Every trip has a new map: clearings, paths between them, hills, water, trees. What stands in the clearings is in forestfit.js, what lives there in wildlife.js, the felling in felling.js.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, input } from './core.js';
import { Country, hash } from './country.js';
import { REG } from './regions.js';
import { TREE } from './trees.js';
import { Felling } from './felling.js';
import { painted } from './logcut.js';
import { flat } from './felled.js';
import { MATS } from './world.js';
import { light } from './tex.js';
import { hud } from './ui.js';
import * as Fit from './forestfit.js';
import * as Wild from './wildlife.js';
import { Mine } from './mine.js';

export const SIZE = 232, EDGE = 84, GN = 210; // the ground, how far you can go from the middle, the grid that knows how far the next path is
const pickW = (r, L) => { let k = r() * L.reduce((a, q) => a + q[1], 0); for (const q of L) if ((k -= q[1]) <= 0) return q; return L[L.length - 1]; };

// ---------- the map ----------
export function chart(reg, seed) {
  const R = REG[reg], r = RNG(seed * 193 + reg * 7 + 11), N = [{ x: 0, z: 76, r: 6, k: 'gate' }], E = [], used = new Set(); for (let i = 0; i < R.nodes; i++) { let best = null, bd = -1; for (let t = 0; t < 26; t++) { const a = r() * TAU, q = Math.sqrt(r()) * 70, x = Math.sin(a) * q, z = Math.cos(a) * q, d = Math.min(...N.map(n => Math.hypot(n.x - x, n.z - z))); if (d > bd && z < 66) { bd = d; best = { x, z }; } } N.push({ ...best, r: 5 + r() * 3.5 }); }
  const D = (a, b) => Math.hypot(N[a].x - N[b].x, N[a].z - N[b].z), inn = [0], out = N.map((_, i) => i).slice(1), link = (a, b) => { const k = a < b ? a + '-' + b : b + '-' + a; if (used.has(k)) return; used.add(k); E.push([a, b]); }; while (out.length) { let b = null; for (const i of inn) for (const j of out) { const d = D(i, j) * (i === 0 && inn.length > 1 ? 1.6 : 1); if (!b || d < b.d) b = { i, j, d }; } link(b.i, b.j); N[b.j].dep = (N[b.i].dep || 0) + 1; inn.push(b.j); out.splice(out.indexOf(b.j), 1); } for (let i = 1; i < N.length; i++) { const L = N.map((_, j) => j).filter(j => j !== i && j).sort((a, b) => D(i, a) - D(i, b)); if (r() < .4) link(i, L[1]); }
  const deg = N.map((_, i) => E.filter(e => e.includes(i)).length); N.forEach((n, i) => { n.i = i; n.end = deg[i] === 1; n.far = Math.hypot(n.x, n.z - 76); });
  const G = new Float32Array(GN * GN).fill(60), C = SIZE / GN, W = []; const mark = (x, z, w) => { const m = 12, i0 = Math.floor((x + SIZE / 2) / C), j0 = Math.floor((z + SIZE / 2) / C), s = Math.ceil(m / C); for (let j = Math.max(0, j0 - s); j <= Math.min(GN - 1, j0 + s); j++) for (let i = Math.max(0, i0 - s); i <= Math.min(GN - 1, i0 + s); i++) { const d = Math.max(0, Math.hypot((i + .5) * C - SIZE / 2 - x, (j + .5) * C - SIZE / 2 - z) - w); if (d < G[j * GN + i]) G[j * GN + i] = d; } };
  for (const [a, b] of E) { const A = N[a], B = N[b], l = D(a, b), nx = (B.z - A.z) / l, nz = -(B.x - A.x) / l, k = (r() - .5) * l * .34, k2 = (r() - .5) * l * .2, n = Math.ceil(l / 1.1), P = []; for (let i = 0; i <= n; i++) { const t = i / n, s = Math.sin(t * PI) * k + Math.sin(t * TAU) * k2 + noise3(t * 5, a * 3.1, b * 1.7) * 1.4 * Math.sin(t * PI); const x = lerp(A.x, B.x, t) + nx * s, z = lerp(A.z, B.z, t) + nz * s; P.push([x, z]); mark(x, z, .55); } W.push(P); }
  for (let z = 76; z < 100; z += 1.2) mark(Math.sin(z * .2) * .5, z, .6); for (const n of N) mark(n.x, n.z, n.r * .42);
  const far = (x, z) => { const u = clamp((x + SIZE / 2) / C - .5, 0, GN - 1.001), v = clamp((z + SIZE / 2) / C - .5, 0, GN - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GN + i; return (G[k] * (1 - a) + G[k + 1] * a) * (1 - b) + (G[k + GN] * (1 - a) + G[k + GN + 1] * a) * b; };
  const sx = seed % 97, hl = R.hill; // hills: broad ones everywhere, small ones away from the paths, and a bank all round
  const H0 = (x, z) => { const p = far(x, z), q = Math.hypot(x, z), big = noise3(x * .016 + sx, 1.7, z * .016) * hl + noise3(x * .041, sx + 3.1, z * .041) * hl * .32 * (.35 + .65 * smooth(1, 9, p)), sm = noise3(x * .19, 5.5, z * .19 + sx) * .34 * smooth(.2, 4, p); let h = big + sm; if (R.wet) { h = h * .55 + .62 - 1.5 * smooth(.32, -.25, noise3(x * .035 + 5, sx, z * .035)) * smooth(1.5, 7, p); h = lerp(Math.max(h, .22 + .1 * noise3(x * .3, 2, z * .3)), h, smooth(.6, 3.2, p)); } const gate = smooth(14, 0, Math.hypot(x, z - 78)); return lerp(h, R.wet ? .5 : 0, gate) + 10 * smooth(EDGE - 6, EDGE + 26, q) * (.75 + .5 * noise3(x * .05, 9, z * .05)) * smooth(2, 9, p + (z > 60 ? -3 : 0)); };
  for (const n of N) n.y = H0(n.x, n.z); const H = (x, z) => { let h = H0(x, z); for (const n of N) { const dx = x - n.x, dz = z - n.z, d = n.r + 3.5; if (n.i && dx * dx + dz * dz < d * d) h = lerp(h, n.y + (h - n.y) * .12, smooth(d, n.r * .75, Math.sqrt(dx * dx + dz * dz))); } if (I) { const d = Math.hypot(x - I.x, z - I.z); if (d < 13) { h = lerp(h, -1.15, smooth(12, 8.6, d)); h = lerp(h, .40 + .12 * noise3(x * .6, 3, z * .6), smooth(4.4, 2.9, d)); } } return h; }; // a clearing is nearly level
  // An island in the water, for those who can walk on it: as far from every path as possible
  let I = null; if (R.wet && isle.on()) { const q = RNG(seed * 31 + 9); let bd = 12.5; for (let i = 0; i < 260; i++) { const a = q() * TAU, l = Math.sqrt(q()) * (EDGE - 17), x = Math.sin(a) * l, z = Math.cos(a) * l, d = far(x, z); if (z < 58 && d > bd) { bd = d; I = { x, z }; } } }
  const P = (x, z, y) => { const p = far(x, z), e = .6, sl = Math.hypot(H(x + e, z) - H(x - e, z), H(x, z + e) - H(x, z - e)) / (2 * e), lf = R.leaves + .55 * noise3(x * .07, 4, z * .07 + sx) * .8; return [1 - smooth(.3, 1.7, p), clamp(lf), Math.max(smooth(.75, 1.25, sl), (R.rocks || 0) * smooth(.1, .5, noise3(x * .06, 8, z * .06))), R.wet ? smooth(.45, -.05, y) : 0]; };
  return { N, E, W, far, H, P, R, r, isle: I };
}
export const isle = { on: () => false }; // circle2.js knows when there is one

export class Forest extends Country {
  // o: { reg, seed, city, sk, axe, can(tree), onLogs, use, quick, fight, plants, ... } see trip() in woodland.js
  constructor(o) { super(o); this.edge = EDGE; this.K = o.sk || (() => 0); this.F = this.fell = new Felling(this, { axe: o.axe, K: this.K, tol: o.tol, can: t => o.can(t), onLogs: (t, n, q) => o.onLogs(t, n, q), onCrush: t => o.onCrush?.(t), active: () => !this.beasts?.F.near && !(this.bow && this.wOn) && !this.menu, onDown: t => this.beasts?.startle?.(t) }); this.kick = 0; this.shake = 0; this.leafFx = []; this.wild(o); if (o.fight) { this.beasts = new Wild.Beasts(this, o.fight); Wild.armed(this); } this.things?.ready?.(this); o.people?.(this); }
  // What the fighting needs to know about a place (beasts.js and fight.js were made for the mine)
  wild(o) { this.L = { under: 1, pow: o.pow || 1, eq: o.eq || 0, ore: [], gems: o.gems || [], ct: o.ct || [1, 4] }; this.sparks = this.fx; this.finds = { L: [], near: () => false, seals: [] }; this.nF = 1; this.start = V3(0, 0, 77); this.startYaw = 0; this.close = 9; const C = this.cells = new Map(); for (const t of this.trees) { const k = Math.floor(t.x / 4) + ',' + Math.floor(t.z / 4); let L = C.get(k); if (!L) C.set(k, L = []); L.push(t); } }
  floor(x, z) { const y = super.floor(x, z), W = this.def.water; return this.ice && W ? Math.max(y, W.y + .02) : y; } // with Frozen ground you walk on top of the water
  // How deep inside a trunk or in the water: below zero is free
  d(x, y, z) { if (Math.hypot(x, z) > EDGE - 2) return 1; const W = this.def.water; if (W && !this.ice && this.H(x, z) < W.y - .5) return 1; let b = 2.5; const i = Math.floor(x / 4), j = Math.floor(z / 4); for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) { const L = this.cells.get((i + a) + ',' + (j + c)); if (L) for (const t of L) if (!t.gone) b = Math.min(b, Math.hypot(t.x - x, t.z - z) - t.r * 1.1); } return -b; }
  floorY(x, y, z) { return this.floor(x, z); } depth(p) { return clamp(Math.hypot(p.x, p.z - 77) / 150); } nugget() { }
  gemFor(f, g) { return Mine.prototype.gemFor.call({ L: this.L, K: this.K, r: this.r, o: {}, big: () => 1 }, f, g); } gemBody(G, k) { return Mine.prototype.gemBody.call(this, G, k); } popGem(G, p, w) { Wild.gemOut(this, G, p, w); }
  axeOut() { return !!this.beasts && (!this.vWpn || this.bow && !this.wOn) && (this.beasts.F.near || this.t < (this.wT || 0)); }
  make(o) {
    const M = this.map = chart(o.reg, o.seed), R = M.R, r = RNG(o.seed * 7 + 5), T = [], F = [], c = 3.7, fit = this.fit = Fit.plan(M, o, r); this.stumps = []; const clear = (x, z, d) => M.N.some(n => Math.hypot(n.x - x, n.z - z) < n.r + d) || fit.some(f => Math.hypot(f.x - x, f.z - z) < f.r + d);
    for (let z = -EDGE; z < EDGE + 4; z += c) for (let x = -EDGE; x < EDGE; x += c) { const a = r(), b = r(), q = r(), px = x + a * c, pz = z + b * c, d = Math.hypot(px, pz); if (d > EDGE - 1) continue; const p = M.far(px, pz), thick = R.dens * (.55 + .9 * smooth(-.35, .4, noise3(px * .045, 2, pz * .045 + o.seed))) * (d > EDGE - 11 ? 1.9 : 1); if (q > thick || p < 1.55 || clear(px, pz, .4)) continue; const [k, , s0, s1] = pickW(r, R.trees), s = lerp(s0, s1, r()); if (k === 'giant' && (p < 4 || T.some(t => Math.hypot(t.x - px, t.z - pz) < 5))) continue; if (R.wet && M.H(px, pz) < (k === 'willow' || k === 'alder' ? -.45 : .1)) continue; T.push({ k, x: px, z: pz, s, a: r() * TAU }); }
    // the ones with a ring of paint: near the paths, not next to each other, and more of the good ones further in
    const L = T.map((t, i) => [i, M.far(t.x, t.z), r()]).filter(([i, p]) => p < 8.5 && R.marks.some(m => m[0] === T[i].k)).sort((a, b) => a[2] - b[2]), mk = this.marked = [], want = Math.round(R.num * (1 + (o.more || 0))); for (const pass of [7, 4.5]) for (const [i, p] of L) { if (mk.length >= want) break; const t = T[i]; if (t.mk || mk.some(q => Math.hypot(q.x - t.x, q.z - t.z) < pass) || p < 1.7) continue; if (r() > (R.marks.find(m => m[0] === t.k)[1]) / 5) continue; t.mk = 1; t.s *= 1.04; mk.push(t); }
    for (let i = 0; i < (light() ? 300 : 460); i++) { const a = r() * TAU, d = EDGE + 1 + Math.pow(r(), .8) * 27, k = pickW(r, R.trees.filter(q => q[0] !== 'giant')), x = Math.sin(a) * d, z = Math.cos(a) * d; if (Math.abs(x) < 3 && z > 0) continue; F.push({ k: k[0], x, z, s: lerp(k[2], k[3], r()) * 1.1, a: r() * TAU }); }
    return { size: SIZE, seg: 168, H: M.H, P: M.P, ground: R.ground, trees: T, far: F, under: R.under, dens: (x, z) => { if (flat(this, x, z)) return 0; const p = M.far(x, z); if (p < 9) { for (const t of mk) { const dx = x - t.x, dz = z - t.z; if (dx * dx + dz * dz < 2.6) return .06; } for (const f of fit) { const dx = x - f.x, dz = z - f.z; if (dx * dx + dz * dz < f.r * f.r) return 0; } for (const q of this.picks || []) { const dx = x - q.x, dz = z - q.z; if (dx * dx + dz * dz < .5) return 0; } } return R.grow * smooth(.5, 1.7, p) * (1 - .6 * smooth(EDGE + 2, EDGE + 14, Math.hypot(x, z))); }, water: R.water, fog: R.fog, fogH: R.fogH, fogC: R.fogC, sunK: R.sunK, hemiAdd: R.hemiAdd, hemiK: R.hemiK, envK: R.envK, dark: R.dark, mood: R.mood, lamps: fit.lamps, area: R.music, at: { start: [0, 77, 0] }, build: (b, me) => Fit.build(b, me, fit, M), bound: p => { const d = Math.hypot(p.x, p.z); if (d > EDGE && !(Math.abs(p.x) < 2 && p.z > 0)) { p.x *= EDGE / d; p.z *= EDGE / d; } if (p.z > 82) p.z = 82; } };
  }
  forest() { super.forest(); this.marked.forEach((t, i) => { t.mi = i; this.scene.add(t.paint = painted(t)); }); } // the rings of paint
  drop(t) { super.drop(t); if (t.paint) t.paint.visible = false; }
  regrowth(t, g) { this.stumps = this.stumps.filter(q => q !== g); this.scene.remove(g); if (t.paint) t.paint.visible = true; } // a tree that has grown again (cast5.js)
  enter(from) { super.enter(from); if (!from) { this.w.yaw = 0; } }
  leafFall(t, n, C) { const c = TREE[t.k].tint, g = [.10, .13, .05]; for (let i = 0; i < n * (light() ? .5 : 1); i++) { let x, y, z; if (C) { const k = .35 + Math.random() * .6, v = V3(0, C.Q.H * k, 0).add(V3((Math.random() - .5) * 3, 0, (Math.random() - .5) * 3)); C.g.localToWorld(v); ({ x, y, z } = v); } else { x = t.x + (Math.random() - .5) * 4; y = t.y + t.h * (.35 + Math.random() * .4); z = t.z + (Math.random() - .5) * 4; } const v = .8 + Math.random() * .6; this.dust.add(x, y, z, (Math.random() - .5) * .8, -.4, (Math.random() - .5) * .8, { life: 2.4 + Math.random() * 2.4, size: .05 + Math.random() * .045, c: [g[0] * c[0] * 2.6 * v, g[1] * c[1] * 2.6 * v, g[2] * c[2] * 2.6 * v], a: .95, grav: .5, drag: .9 }); } }
  before(dt) { this.beasts?.F.before(dt); this.speed = (this.held ?? 1) * (this.o.quick || 1); }
  live(dt) {
    this.fell.update(dt); if (this.beasts) { Wild.swing(this, dt); this.beasts.update(dt); this.beasts.F.update(dt); } Wild.flyTo(this, dt); this.things?.update?.(dt, this); const c = this.camera; if (this.kick > .001) { this.kick = damp(this.kick, 0, 10, dt); c.rotation.x += this.kick * .02; } if (this.shake > .001) { this.shake = damp(this.shake, 0, 4, dt); c.position.y += Math.sin(this.t * 50) * this.shake * .05; c.rotation.z += Math.sin(this.t * 43) * this.shake * .012; } this.motes(dt); this.o.tick?.(dt, this);
  }
  // light dust between the trees by day, glow-worms by night
  motes(dt) { const n = this.nightK, p = this.w.pos; if (Math.random() < dt * (light() ? 4 : 9)) { const a = Math.random() * TAU, d = 2 + Math.random() * 12, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = this.H(x, z) + .4 + Math.random() * 2.2; if (n > .5) this.fx.add(x, y, z, (Math.random() - .5) * .5, (Math.random() - .3) * .3, (Math.random() - .5) * .5, { life: 2.5 + Math.random() * 2, size: .03, c: [.7, 1.5, .4], a: .9, fadeIn: .4 }); else this.fx.add(x, y, z, .12, .03, .08, { life: 4, size: .012, c: [.9, .8, .5], a: .35, fadeIn: 1 }); } }
  busyHands() { return this.fell.busy && !this.beasts?.F.near; }
  armed() { return !!this.beasts?.F.near || !!(this.bow && this.wOn); }
  leave() { super.leave(); if (this.xb) Bow.leave(this); this.beasts?.F.leave(); }
}
void hash; void hud; void input; void MATS;
