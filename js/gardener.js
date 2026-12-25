// The clockwork gardener, out in the garden: a pair of brass rails along both gravel paths, and the figure that rolls up and down on them.
// What it really gets done is worked out by the clock (engine.js). This is only what you see of it.
import { THREE, PI, RNG, clamp, lerp, damp, noise3 } from './core.js';
import { Builder } from './world.js';
import { rod, W2 } from './room.js';
import * as M from './machines.js';
import * as Eng from './engine.js';
import { plots, plot, dry, PER, mine } from './herbs.js';
import { sfx } from './audio.js';

const PX = 3.83, Z0 = -1.95, Z1 = 2.9, R = .5, ZX = Z1 + R, GAUGE = .22;
export const away = () => { const m = Eng.eng().m.till; return !!(Eng.own() && m?.on && Eng.lit() && Eng.eng().coal > 0 && mine()); };
// The way, as one long line: down the right-hand path, across in front of the beds, and up the left-hand one
const LINE = (() => { const L = [], add = (x, z) => L.push([x, z]); for (let i = 0; i <= 12; i++) add(PX, lerp(Z0, Z1, i / 12)); for (let i = 1; i <= 7; i++) { const a = i / 7 * PI / 2; add(PX - R + Math.cos(a) * R, Z1 + Math.sin(a) * R); } for (let i = 1; i <= 14; i++) add(lerp(PX - R, R - PX, i / 14), ZX); for (let i = 1; i <= 7; i++) { const a = PI / 2 + i / 7 * PI / 2; add(R - PX + Math.cos(a) * R, Z1 + Math.sin(a) * R); } for (let i = 1; i <= 12; i++) add(-PX, lerp(Z1, Z0, i / 12)); let s = 0; return L.map((p, i) => { if (i) s += Math.hypot(p[0] - L[i - 1][0], p[1] - L[i - 1][1]); return [...p, s]; }); })(), LEN = LINE[LINE.length - 1][2];
const where = s => { s = clamp(s, 0, LEN); let i = 1; while (i < LINE.length - 1 && LINE[i][2] < s) i++; const a = LINE[i - 1], b = LINE[i], k = (s - a[2]) / (b[2] - a[2]); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), Math.atan2(b[0] - a[0], b[1] - a[1])]; };

function rails() {
  const b = new Builder(), g = new THREE.Group(), r = RNG(2); for (const s of [-1, 1]) rod(b, 'brass', LINE.map(([x, z], i) => { const a = where(LINE[i][2])[2]; return [x + Math.cos(a) * GAUGE * s, .042, z - Math.sin(a) * GAUGE * s]; }), .011, { n: 150, k: 7, ten: .4 });
  for (let s = .1; s < LEN; s += .42) { const [x, z, a] = where(s); W2(b, 'wood', .58, .03, .09, x, .016, z, { ry: a + (r() - .5) * .04, c: [.62, .5, .4], r: .008 }); } for (const s of [0, LEN]) { const [x, z] = where(s); W2(b, 'iron', .56, .12, .05, x, .07, z - .06, { r: .01 }); } b.build(g); return g;
}

// g: the garden it is in
export function step(g, dt) {
  const m = Eng.eng().m.till; if (!Eng.own() || !m) { if (g.bot) { g.scene.remove(g.bot.g, g.bot.r); g.bot = null; } return; } let B = g.bot; if (!B || B.lv !== m.lv + '' + (m.f || '')) { if (B) g.scene.remove(B.g, B.r); B = g.bot = { lv: m.lv + '' + (m.f || ''), m: M.gardener(m.lv, m.f), r: B?.r || rails(), s: LEN * .3, v: 0, wait: 1, act: '', ry: 0, k: 0, can: 0, work: 0 }; B.g = B.m.g; g.scene.add(B.g, B.r); }
  const on = away(); B.g.visible = on; if (!on) return; const sp = m.lv > 1 ? 1.05 : .62;
  if (B.act) { B.wait -= dt; if (B.wait <= 0) { B.act = ''; B.wait = .6 + Math.random() * 2; B.to = null; } }
  else if (B.to == null) { B.wait -= dt; if (B.wait <= 0) { const L = [], D = []; for (let i = 0; i < plots(); i++) { const p = plot(i); if (!p.k) continue; D.push([i, 'look']); if (dry(p)) L.push([i, 'can']); else if (p.d || p.g >= 1) L.push([i, 'work']); } const A = L.length ? L : D, T = A[Math.floor(Math.random() * A.length)]; if (!T) { B.to = Math.random() * LEN; B.job = null; } else { const q = g.plots[T[0]]; if (!q) B.to = LEN / 2; else { B.to = q.X > 0 ? q.Z - Z0 : LEN - (q.Z - Z0); B.job = [T[0], T[1]]; } } } }
  else { const d = B.to - B.s, w = Math.sign(d) * Math.min(sp, Math.abs(d) * 2 + .04); B.v = damp(B.v, w, 4, dt); B.s = clamp(B.s + B.v * dt, 0, LEN); if (Math.abs(d) < .03) { B.v = 0; B.act = B.job?.[1] || 'look'; B.wait = B.act === 'look' ? 1.2 + Math.random() * 2 : 3 + Math.random() * 2; } }
  const [x, z, a] = where(B.s), q = B.job && g.plots[B.job[0]], turn = B.act && q ? Math.atan2(q.X - x, q.Z - z) : a + (B.v < -.02 || (B.v <= .02 && B.back) ? PI : 0); if (Math.abs(B.v) > .02) B.back = B.v < 0; const dl = Math.atan2(Math.sin(turn - B.ry), Math.cos(turn - B.ry)); B.ry += dl * Math.min(1, dt * 3.4); B.can = damp(B.can, B.act === 'can' ? 1 : 0, 4, dt); B.work = damp(B.work, B.act === 'work' ? 1 : B.act === 'can' ? .4 : 0, 4, dt);
  B.g.position.set(x, .05, z); B.g.rotation.y = B.ry; B.m.tick(dt, g.t, 1, { go: Math.abs(B.v) * 1.3, work: B.work, can: B.can });
  const fx = Math.sin(B.ry), fz = Math.cos(B.ry), lx = -fz * .23, lz = fx * .23; if (B.can > .8 && q) { q.sp = Math.min(1, (q.sp || 0) + dt * .5); for (let i = 0; i < 2; i++) { const o = [x + fx * .62 + lx, .52, z + fz * .62 + lz], T = [q.X + (Math.random() - .5) * .3 - fx * .1, .4, q.Z + (Math.random() - .5) * .4], t = .26; g.drops.add(o[0], o[1], o[2], (T[0] - o[0]) / t, (T[1] - o[1]) / t + 4.9 * t, (T[2] - o[2]) / t, { life: t, size: .009, c: [.7, .85, 1], a: .55, grav: 9.8 }); } }
  // a little steam from the chimney on its back
  if (Math.random() < dt * 5) { const bx = x - fx * .2 - fz * -.08, bz = z - fz * .2 - fx * .08; g.fx.add(bx, 1.16, bz, noise3(g.t, 1, 0) * .1, .35, noise3(g.t, 4, 0) * .1, { life: 1.2, size: .05, size1: .2, c: [.2, .2, .21], a: .22, drag: 1 }); }
  // it does not run over your feet
  const w = g.w.pos, dx = w.x - x, dz = w.z - z, D = Math.hypot(dx, dz); B.near = D; if (D < .55 && D > .001) { w.x = x + dx / D * .55; w.z = z + dz / D * .55; } if (D < 4 && Math.abs(B.v) > .1 && (B.tk = (B.tk || 0) + Math.abs(B.v) * dt) > .42) { B.tk = 0; if (D < 2.5) sfx('tick'); }
}
