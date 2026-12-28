// The Fern Valley: warm ground, hot springs, steam that comes out of holes in the earth, and a growth so fast that you can watch it.
// Creepers hold the marked trees and pull them to their side, ferns close over the paths behind you, and you can rest in the warm water.
// site() is the map (see wilds.js), Live is everything that moves.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, noise3 } from './core.js';
import { light, maps } from './tex.js';
import { MATS } from './world.js';
import { rod, W2 } from './room.js';
import { grid } from './props.js';
import { quadGeo, limbs } from './green.js';
import { boulder } from './forestfit.js';
import { sfx, loop } from './audio.js';
import { toast, fade } from './ui.js';

const LIP = .10, DEEP = .62, SINTER = [1.65, 1.50, 1.22], OLD = [.62, .56, .48], BACK = 60, SHUT = 32; // BACK, SHUT: how many seconds until a creeper and a fern have grown back
const ang = a => Math.atan2(Math.sin(a), Math.cos(a));

// ---------- the map ----------
export function site(reg, seed, trait) {
  const r = RNG(seed * 61 + 17), PL = [], W = [], n = trait === 'steep' ? 2 : 3;
  for (let t = 0; t < 900 && PL.length < n; t++) { const a = r() * TAU, q = 14 + Math.sqrt(r()) * 46, x = Math.sin(a) * q, z = Math.cos(a) * q; if (z > 48 || Math.hypot(x, z - 77) < 30 || PL.some(p => Math.hypot(p.x - x, p.z - z) < 32)) continue; PL.push({ x, z, r: 2.25 + r() * .75, sd: r() * 40, i: PL.length }); }
  // how far it is to the edge of the nearest pool; less than nothing: you are in it
  const edge = (p, a) => p.r * (1 + .20 * noise3(Math.sin(a) * 1.1 + p.sd, Math.cos(a) * 1.1, p.sd)), near = (x, z) => { let d = 1e9, b = null; for (const p of PL) { const e = Math.hypot(x - p.x, z - p.z) - edge(p, Math.atan2(x - p.x, z - p.z)); if (e < d) { d = e; b = p; } } return [d, b]; };
  const bed = e => e < 0 ? .02 - DEEP * smooth(0, -1.25, e) : LIP * smooth(0, .14, e) + .02 * (1 - smooth(0, .14, e)); // from the middle of a pool out to its rim
  const X = {
    PL, W, V: [], TH: [], seed, raw: null, edge, near, bed,
    level: p => p.y ??= X.raw(p.x, p.z),
    nodes(N) { for (const p of PL) N.push({ x: p.x, z: p.z, r: p.r + 3.2, own: 1, pool: p }); },
    ok: (x, z) => near(x, z)[0] > 13,
    path(x, z) { for (const p of PL) { const dx = x - p.x, dz = z - p.z, d = Math.hypot(dx, dz) || 1e-3, R = p.r * 1.2 + 1.35; if (d < R) { x = p.x + dx / d * R; z = p.z + dz / d * R; } } W.push([x, z]); return [x, z]; },
    ground(x, z, raw) { const h = raw(x, z), [e, p] = near(x, z); if (!p || e > 3.4) return h; const Y = X.level(p); return e < .45 ? Y + bed(e) : lerp(Y + LIP, h, smooth(.45, 3.4, e)); },
    mesh(x, z) { const [e, p] = near(x, z); if (!p || e > 1.7) return X.ground(x, z, X.raw); return X.ground(x, z, X.raw) - .85 * smooth(1.6, .5, e); }, // the basin is a piece of its own
    look(A, x, z) { const e = near(x, z)[0]; if (e < 3) { A[2] = Math.max(A[2], .9 * smooth(2.6, .9, e + .7 * noise3(x * .9, 3, z * .9))); A[1] *= smooth(.8, 2.6, e); } return A; },
    // Where the steam comes out and where the ferns close. It is worked out once the paths are there
    fix() {
      if (X.fixed) return; X.fixed = 1; const q = RNG(seed * 7 + 3), far = (x, z, L, d) => L.every(p => Math.hypot(p.x - x, p.z - z) > d);
      for (let t = 0; t < 500 && X.V.length < 6 && W.length; t++) { const i = Math.floor(q() * (W.length - 1)), [ax, az] = W[i], [bx, bz] = W[i + 1], l = Math.hypot(bx - ax, bz - az); if (l > 6 || l < .01) continue; const s = q() < .5 ? -1 : 1, d = 1.75 + q() * .8, x = ax + (bz - az) / l * s * d, z = az - (bx - ax) / l * s * d; if (z > 58 || Math.hypot(x, z) > 72 || near(x, z)[0] < 4 || !far(x, z, X.V, 15) || W.some(w => Math.hypot(w[0] - x, w[1] - z) < 1.55)) continue; X.V.push({ x, z, T: 8 + q() * 5, t: q() * 8, i: X.V.length }); }
      for (let t = 0; t < 500 && X.TH.length < (trait === 'thick' ? 15 : trait === 'glade' ? 7 : 11) && W.length; t++) { const [x, z] = W[Math.floor(q() * W.length)]; if (z > 56 || Math.hypot(x, z) > 74 || near(x, z)[0] < 4.5 || !far(x, z, X.V, 4) || !far(x, z, X.TH, 9.5)) continue; X.TH.push({ x, z, i: X.TH.length }); }
    },
    clear(x, z) { X.fix(); return near(x, z)[0] > 1.9 && X.V.every(v => Math.hypot(v.x - x, v.z - z) > 1.7); },
    dens(x, z) { X.fix(); const e = near(x, z)[0]; if (e < .55 || X.V.some(v => Math.hypot(v.x - x, v.z - z) < 1.15)) return 0; return e < 3 ? .8 : 1.15; },
    blocked: (x, z) => near(x, z)[0] < -.1,
    build(b, me) { build(b, me, X); },
  };
  return X;
}

// ---------- what stands there ----------
function build(b, me, X) {
  X.fix(); const lo = light(), r = RNG(X.seed * 5 + 9), H = (x, z) => me.def.H(x, z), mix = (a, c, t) => a.map((v, i) => lerp(v, c[i], clamp(t))), tone = (k = 1) => { const q = k * (.8 + r() * .36); return OLD.map(c => c * q); };
  for (const p of X.PL) {
    const Y = X.level(p), nu = lo ? 40 : 72, nv = lo ? 16 : 26;
    // the basin: white and yellow stone that the water has left behind, and deep blue-green in the middle
    b.geo('rock', grid(nu, nv, (u, v) => { const a = u * TAU, E = X.edge(p, a), d = v * (E + 1.15), e = d - E, x = Math.sin(a) * d, z = Math.cos(a) * d, w = noise3(x * 1.7 + p.sd, 2, z * 1.7), y = e < .45 ? X.bed(e) : lerp(LIP, H(p.x + x, p.z + z) - Y - .16, smooth(.42, 1.1, e)); const st = .5 + .5 * Math.sin(e * 19 + w * 3), c = e < 0 ? mix(mix(SINTER, [.62, 1.35, 1.22], smooth(-.12, -.6, e)), [.08, .62, .70], smooth(-.5, -1.35, e)) : mix(mix(SINTER, [1.50, .86, .30], .60 * st * smooth(.5, .05, e)), [.42, .40, .32], smooth(.3, 1.0, e + .25 * w)); return [x, y + (e > 0 && e < .6 ? .016 * w : 0), z, u * 9, d * .55, c.map(k => k * (.88 + .2 * w))]; }, { loop: 1 }), p.x, Y, p.z);

    // stones round it, with a gap where you go in
    const gap = p.gap = r() * TAU; for (let i = 0; i < (lo ? 9 : 15); i++) { const a = i / (lo ? 9 : 15) * TAU + r() * .3; if (Math.abs(ang(a - gap)) < .75) continue; const s = .16 + .30 * r() * r() + .06, d = X.edge(p, a) + .42 + s * .7 + r() * .3, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d; boulder(b, x, H(x, z) + s * .22, z, s, { s: [1.15, .75, 1], moss: .85, seed: i * 3.7 + p.sd, c: [.40, .39, .34] }); if (s > .3) b.solid(x, z, s * 1.5, s * 1.4, { y0: Y - 1, y1: Y + s * .8 }); }
    // a few boards to step on, and a bench for the clothes
    for (let i = 0; i < 4; i++) { const d = X.edge(p, gap) + .28 + i * .27, x = p.x + Math.sin(gap) * d, z = p.z + Math.cos(gap) * d; W2(b, 'oak', 1.05 + r() * .12, .05, .23, x, Math.max(H(x, z), Y + LIP) + .035, z, { ry: gap + (r() - .5) * .05, c: tone(), r: .012 }); }
    { const a = gap + .72, d = X.edge(p, a) + 1.45, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, y = H(x, z), c = Math.cos(a), s = Math.sin(a), q = (u, v) => [x + c * u + s * v, z - s * u + c * v]; W2(b, 'oak', 1.25, .055, .34, x, y + .44, z, { ry: a, c: tone(1.05), r: .014 }); for (const u of [-.48, .48]) { const [px, pz] = q(u, 0); W2(b, 'oak', .07, .44, .28, px, y + .20, pz, { ry: a, c: tone(.85), r: .01 }); } b.solid(x, z, 1.25, .36, { ry: a, y0: y - 1, y1: y + .5 }); const [tx, tz] = q(-.3, 0); for (let i = 0; i < 3; i++) W2(b, 'soft', .34 - i * .02, .045, .24, tx, y + .492 + i * .046, tz, { ry: a + (r() - .5) * .16, c: [[.86, .80, .68], [.52, .62, .55], [.80, .70, .52]][i], r: .02 }); }
  }
  // the holes where the steam comes out
  for (const v of X.V) { const y = v.y = H(v.x, v.z), s = r() * 9; b.geo('rock', grid(lo ? 16 : 28, lo ? 9 : 14, (u, t) => { const a = u * TAU, w = noise3(Math.sin(a) * 1.6 + s, t * 2, Math.cos(a) * 1.6), P = [[.95, -.22], [.74, .02], [.46, .22], [.28, .38], [.20, .43], [.145, .40], [.12, .20], [.10, -.1]], k = (t = 1 - t, t) * (P.length - 1), i = Math.min(P.length - 2, Math.floor(k)), R = lerp(P[i][0], P[i + 1][0], k - i) * (1 + .16 * w * (t < .6 ? 1 : .3)), h = lerp(P[i][1], P[i + 1][1], k - i); return [Math.sin(a) * R, h + .03 * w, Math.cos(a) * R, u * 3, t * 1.3, mix([.34, .31, .24], t > .72 ? [.05, .045, .04] : SINTER, t > .72 ? smooth(.70, .84, t) : smooth(.1, .5, t + .2 * w))]; }, { loop: 1 }), v.x, y, v.z); for (let i = 0; i < 4; i++) { const a = r() * TAU, q = .07 + .10 * r(), d = .75 + .3 * r(); boulder(b, v.x + Math.sin(a) * d, y + q * .3, v.z + Math.cos(a) * d, q, { moss: .2, seed: i + s, c: [.62, .56, .44] }); } b.solid(v.x, v.z, .5, .5, { y0: y - 1, y1: y + .42 }); }
}

// ---------- shapes that are used again and again ----------
let GE = null; function shapes() {
  if (GE) return GE; const lo = light(), r = RNG(77), keep = g => { g.userData.keep = 1; return g; }, stems = [], leaves = [];
  // a creeper: from the ground (0, 0, 0) up to the trunk (0, 1, 1)
  for (let v = 0; v < 3; v++) { const P = [V3(.02, -.07, -.05), V3(0, .05, .03), V3((r() - .5) * .10, .26, .24), V3((r() - .5) * .12, .60, .58), V3((r() - .5) * .06, .88, .86), V3(0, 1.0, 1.0)], Q = P.map((p, i) => p.clone().add(V3(.035 * Math.sin(i * 2.2 + v), .02 * Math.cos(i * 1.7), .03 * Math.cos(i * 2.6 + v)))), cv = new THREE.CatmullRomCurve3(P), q = quadGeo(); stems.push(keep(limbs([{ pts: P, r0: .026, r1: .017, k: lo ? 6 : 9, foot: .8 }, { pts: Q, r0: .012, r1: .009, k: 5 }])));
    for (let i = 0; i < (lo ? 24 : 54); i++) { const t = .02 + .97 * i / (lo ? 23 : 53), p = cv.getPoint(t), a = r() * TAU, d = V3(Math.cos(a), .35 * (r() - .3), Math.sin(a)).normalize(), l = .060 + .050 * r(), s = V3(-d.z, (r() - .5) * .6, d.x).normalize(), k = .7 + .55 * r(), red = r() < .12; q.add(red ? 'leaf1' : 'ivy1', p.addScaledVector(d, l * .8), d.clone().multiplyScalar(l), s.multiplyScalar(l * .8), V3(d.x * .5, .85, d.z * .5).normalize(), red ? [1.5 * k, .42 * k, .16 * k] : [.62 * k, .98 * k, .36 * k]); } leaves.push(keep(q.geo())); }
  // the part that is wound round the trunk, for one that is .38 thick
  const C = [], cv = []; for (let i = 0; i <= 30; i++) { const t = i / 30, a = t * TAU * 1.45; C.push(V3(Math.sin(a) * .40, t * .62, Math.cos(a) * .40)); cv.push(a); } const coil = keep(limbs([{ pts: C, r0: .034, r1: .012, k: lo ? 6 : 8, foot: 0 }])), cq = quadGeo(); for (let i = 0; i < (lo ? 10 : 22); i++) { const t = r(), a = t * TAU * 1.45, d = V3(Math.sin(a), .1, Math.cos(a)), l = .09 + .05 * r(), k = .7 + .5 * r(), s = V3(Math.cos(a), (r() - .5) * .7, -Math.sin(a)).normalize(); cq.add('ivy1', V3(d.x * .47, t * .62, d.z * .47), s.multiplyScalar(l), V3(0, 1, 0).multiplyScalar(l * .8), d, [.60 * k, .95 * k, .36 * k]); }
  // a fern that reaches up to your chest
  const fq = quadGeo(), n = lo ? 8 : 13; for (const [m, up, l, v] of [[n, .85, 1, 1], [Math.round(n * .7), .30, 1.05, .78], [4, 1.9, .55, 1.3]]) for (let i = 0; i < m; i++) { const a = i / m * TAU + r() * .4 + up, q = l * (1.05 + .4 * r()), d = V3(Math.cos(a), up, Math.sin(a)).normalize(), s = V3(-Math.sin(a), (r() - .5) * .3, Math.cos(a)).normalize(), nn = V3(-Math.cos(a) * .4, 1, -Math.sin(a) * .4).normalize(), k = v * (.8 + .35 * r()), c = [.62 * k, 1.02 * k, .40 * k], d2 = d.clone().add(V3(0, -.8, 0)).normalize(), O = V3(0, .02, 0); fq.add('fern', O.clone().addScaledVector(d, q * .32), d.clone().multiplyScalar(q * .34), s.clone().multiplyScalar(q * .24), nn, c); fq.add('fern', O.clone().addScaledVector(d, q * .60).addScaledVector(d2, q * .20), d2.clone().multiplyScalar(q * .30), s.clone().multiplyScalar(q * .19), nn, c.map(x => x * .92)); }
  return GE = { stems, leaves, coil, coilL: keep(cq.geo()), fern: keep(fq.geo()) };
}
const poolM = () => MATS.hotwater ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(.05, .30, .31), transparent: true, opacity: .60, roughness: .07, metalness: 0, envMapIntensity: .85, normalMap: maps('water')?.normalMap || null });
const stemM = () => MATS.creeper ||= new THREE.MeshStandardMaterial({ color: new THREE.Color(.42, .40, .20), roughness: .95, map: maps('bark').map, normalMap: maps('bark').normalMap, envMapIntensity: .5 });

// ---------- everything that moves ----------
export class Live {
  constructor(F, X) {
    X.fix(); this.F = F; this.X = X; this.t = 0; this.S = []; this.slow = 1; this.out = 0; this.r = RNG(X.seed + 91);
    for (const p of X.PL) { const n = 48, P = [0, 0, 0], N = [0, 1, 0], I = [], U = [0, 0]; for (let i = 0; i < n; i++) { const a = i / n * TAU, d = X.edge(p, a) + .05; P.push(Math.sin(a) * d, 0, Math.cos(a) * d); N.push(0, 1, 0); U.push(Math.sin(a) * d * .3, Math.cos(a) * d * .3); I.push(0, 1 + i, 1 + (i + 1) % n); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); const m = new THREE.Mesh(g, poolM()); m.position.set(p.x, X.level(p) - .035, p.z); m.renderOrder = 2; F.scene.add(m); }
    for (const p of X.PL) { const a = p.gap ?? 0, d = X.edge(p, a) + .3, Y = X.level(p); F.spot('x:rest', p.x + Math.sin(a) * d, Y + .55, p.z + Math.cos(a) * d, 2.5, () => p.used || this.busy ? '' : 'Rest in the warm water', p.i); const b = a - .85, e = X.edge(p, b) + .5; F.spot('x:earth', p.x + Math.sin(b) * e, Y + .25, p.z + Math.cos(b) * e, 2.3, () => p.dug || this.busy ? '' : 'Fill a bag with the warm earth', p.i); }
    const gone = F.o.gone || {}; for (const T of F.marked) if (!T.own && !T.gone && !gone[T.id]) this.bind(T); this.ferns();
  }
  get busy() { return !!this.out; }
  ask() { return null; }
  // ---------- the creepers ----------
  bind(T) {
    const F = this.F, X = this.X, r = RNG(X.seed * 3 + (T.id ?? T.i) * 7), G = shapes(), a0 = r() * TAU; for (let i = 0; i < 3; i++) {
      let a = a0 + (i - 1) * (.52 + .16 * r()), d = 2.1 + T.r + r() * .8, ok = 0; for (let k = 0; k < 6 && !ok; k++) { const x = T.x + Math.sin(a) * d, z = T.z + Math.cos(a) * d; ok = X.near(x, z)[0] > .8 && !F.trees.some(t => t !== T && !t.gone && Math.hypot(t.x - x, t.z - z) < t.r + .3); if (!ok) d -= .22; } if (!ok || d < T.r + .8) continue;
      const h = 2.15 + i * .42 + r() * .2, x = T.x + Math.sin(a) * d, z = T.z + Math.cos(a) * d, y = F.H(x, z), R = T.r * lerp(1, .30, clamp(h / T.h)), hx = T.x + (T.tx || 0) * h + Math.sin(a) * R * .9, hz = T.z + (T.tz || 0) * h + Math.cos(a) * R * .9, hy = T.y + h, g = new THREE.Group(), v = Math.floor(r() * 3), L = Math.hypot(hx - x, hz - z), e = new THREE.Mesh(G.stems[v], stemM()), l = new THREE.Mesh(G.leaves[v], MATS.bough), c = new THREE.Group(), q = new THREE.Mesh(G.coil, stemM()), w = new THREE.Mesh(G.coilL, MATS.bough); g.add(e, l); c.add(q, w); g.position.set(x, y, z); g.rotation.y = Math.atan2(hx - x, hz - z); const s = { T, a, x, y, z, i: this.S.length, g, c, sc: [(hy - y + L) / 2, hy - y, L], k: 1, on: 1, t: 0 }; g.scale.set(...s.sc); c.position.set(T.x + (T.tx || 0) * h, hy - .14, T.z + (T.tz || 0) * h); c.rotation.y = a; c.scale.set(R / .38, 1, R / .38); for (const m of [e, l, q, w]) m.castShadow = m.receiveShadow = true; F.scene.add(g, c); this.S.push(s);
      F.spot('x:vine', lerp(x, hx, .34), lerp(y, hy, .34), lerp(z, hz, .34), 2.4, () => s.on && s.k > .5 && !T.gone && !this.busy ? this.word(s) : '', s.i);
    }
  }
  held(T) { return this.S.filter(s => s.T === T && s.on && s.k > .6); }
  word(s) { const n = this.held(s.T).length; return `Cut the creeper${n > 1 ? `, ${n} are holding this tree` : ''}`; }
  // what they do to the way it leans (treeread.js), and what it costs if you don't cut them (felling.js)
  pull(T) { let x = 0, z = 0; for (const s of this.S) if (s.T === T && s.on && s.k > .6) { x += Math.sin(s.a) * .34; z += Math.cos(s.a) * .34; } return [x, z]; }
  tear(T) { const n = T.held || 0; if (n) this.tell('tear', `${n > 1 ? `${n} creepers were` : 'One creeper was'} still holding on to it, and tore whole strips out of the trunk. Cut them before you fell the tree.`, 'The creepers have torn strips out of the trunk.', 'bad'); return n * .07; }
  tell(k, long, short, c) { const t = this.F.o.told; if (t[k]) { if (short) toast(short, c, 3600); return; } t[k] = 1; toast(long, c, 7500); }
  bits(p, n, c = [.16, .30, .08]) { for (let i = 0; i < n * (light() ? .6 : 1); i++) { const v = .7 + Math.random() * .7; this.F.dust.add(p[0] + (Math.random() - .5) * .7, p[1] + (Math.random() - .3) * .7, p[2] + (Math.random() - .5) * .7, (Math.random() - .5) * 1.8, .6 + Math.random() * 1.6, (Math.random() - .5) * 1.8, { life: .9 + Math.random() * .9, size: .025 + Math.random() * .035, c: c.map(q => q * v), a: 1, grav: 3.4, drag: 1.4 }); } }
  cut(s) { if (!s.on) return; s.on = 0; s.t = 0; sfx('snip'); sfx('chop0', .7); sfx('leaf'); this.F.kick = .16; this.bits([lerp(s.x, s.T.x, .3), s.y + s.sc[1] * .34, lerp(s.z, s.T.z, .3)], 16); const n = this.held(s.T).length; if (!n) this.tell('vine', 'That was the last one. The tree is free now, but they grow back in about a minute.', 'The tree is free.', 'good'); }
  // something in front of you that has to be cut, also while you are working on the tree
  near() { const w = this.F.w, p = w.pos, fx = -Math.sin(w.yaw), fz = -Math.cos(w.yaw); let b = null, bd = 1.5; for (const s of this.S) { if (!s.on || s.k < .6 || s.T.gone) continue; const x = lerp(s.x, s.T.x, .36) - p.x, z = lerp(s.z, s.T.z, .36) - p.z, d = Math.hypot(x, z), c = (x * fx + z * fz) / (d || 1); if (d < 2.1 && c > .55 && d * (1.7 - c) < bd) { bd = d * (1.7 - c); b = s; } } return b && !this.busy ? { t: this.word(b), go: () => this.cut(b) } : null; }
  vines(dt) {
    const F = this.F, p = F.w.pos, C = F.fell.falling; if (C && !C.vn) { C.vn = 1; const L = this.held(C.T); C.T.held = L.length; if (L.length) { sfx('crack', 1); sfx('leaf'); } for (const s of this.S) if (s.T === C.T) { if (s.on && s.k > .6) this.bits([lerp(s.x, s.T.x, .5), s.y + 1.4, lerp(s.z, s.T.z, .5)], 14); s.dead = 1; s.on = 0; s.t = 0; } }
    for (const s of this.S) {
      if (s.off) continue; const far = Math.hypot(s.x - p.x, s.z - p.z) > 46; s.t += dt; if (s.T.gone && !s.dead) { s.dead = 1; s.on = 0; s.t = 0; } if (!s.on && !s.dead && s.t > BACK * (1 + .35 * F.K('shears'))) { s.on = 1; s.t = 0; if (!far && Math.hypot(s.x - p.x, s.z - p.z) < 9) { sfx('creak', .4); this.tell('regrow', 'Did you see that? The creeper is growing back while you watch.', '', ''); } }
      const k0 = s.k; s.k = clamp(s.k + (s.on ? dt / 5 : -dt / .45)); if (s.dead && s.k <= 0) { s.off = 1; F.scene.remove(s.g, s.c); continue; } const v = !far && s.k > .01; if (s.g.visible !== v) s.g.visible = s.c.visible = v; if (!v || s.k === k0) continue; if (s.on) { const e = smooth(0, .8, s.k); s.g.scale.set(s.sc[0] * (.5 + .5 * e), s.sc[1] * e, s.sc[2] * e); s.c.scale.y = Math.max(.01, smooth(.7, 1, s.k)); s.c.visible = s.k > .7; } else { s.g.scale.set(s.sc[0] * (.35 + .65 * s.k), s.sc[1] * s.k * s.k, s.sc[2] * (.55 + .45 * s.k)); s.c.scale.y = Math.max(.01, s.k); }
    }
    // the first time you come near a tree that is held
    if (!F.o.told.vines) { const s = this.S.find(q => q.on && Math.hypot(q.T.x - p.x, q.T.z - p.z) < 6); if (s) this.tell('vines', 'Creepers hold on to this tree. They pull it to their side when it falls, and they tear the wood. Cut them first, and then be quick, because they grow back.', ''); }
  }
  // ---------- the ferns that close over the paths ----------
  ferns() {
    const F = this.F, X = this.X, G = shapes(), m = this.per = light() ? 7 : 12, n = X.TH.length * m; if (!n) return; const M = this.fm = new THREE.InstancedMesh(G.fern, MATS.bough, n), r = this.r; M.castShadow = !light(); M.receiveShadow = true; M.frustumCulled = false; F.scene.add(M);
    for (const q of X.TH) { q.y = F.H(q.x, q.z); q.k = .75 + .25 * r(); q.t = 99; q.on = 1; q.P = Array.from({ length: m }, (_, i) => { const a = i * 2.4 + r(), d = .25 + 1.25 * Math.sqrt((i + .3) / m), x = q.x + Math.sin(a) * d, z = q.z + Math.cos(a) * d; return [x, F.H(x, z) - .03, z, r() * TAU, .80 + r() * .5]; }); this.put(q); F.spot('x:way', q.x, q.y + .85, q.z, 2.5, () => q.k > .55 && !this.busy ? 'Cut a way through the ferns' : '', q.i); }
  }
  put(q) { const d = this._o ||= new THREE.Object3D(); q.P.forEach(([x, y, z, a, s], j) => { d.position.set(x, y, z); d.rotation.set(0, a, 0); const e = s * Math.max(.10, q.k); d.scale.set(e * (.55 + .45 * q.k), e, e * (.55 + .45 * q.k)); d.updateMatrix(); this.fm.setMatrixAt(q.i * this.per + j, d.matrix); }); this.fm.instanceMatrix.needsUpdate = true; }
  close(dt) { const p = this.F.w.pos; let k = 0; for (const q of this.X.TH) { q.t += dt; const d = Math.hypot(q.x - p.x, q.z - p.z), k0 = q.k; if (q.on) { if (q.k < 1 && (d > 1.6 || q.t < 2)) q.k = Math.min(1, q.k + dt / 7); } else { q.k = Math.max(.06, q.k - dt / .22); if (q.t > SHUT) { q.on = 1; q.t = 0; if (d < 12) sfx('leaf', .5); } } if (q.k !== k0) this.put(q); k = Math.max(k, smooth(1.7, .7, d) * smooth(.3, .9, q.k)); } if (k > .3 && Math.hypot(this.F.w.vel.x, this.F.w.vel.z) > .5 && (this.rT = (this.rT || 0) - dt) < 0) { this.rT = .55; sfx('leaf', .5); } this.slow = 1 - .58 * k; }
  // ---------- the steam ----------
  puff(v, k) { const D = this.F.dust, day = .25 + .75 * (1 - this.F.nightK), a = Math.random() * TAU, s = .06 + .10 * k; D.add(v.x + Math.sin(a) * s, v.y + .42, v.z + Math.cos(a) * s, (Math.random() - .5) * (.25 + .9 * k), .5 + 6.6 * k * (.7 + .5 * Math.random()), (Math.random() - .5) * (.25 + .9 * k), { life: 1.3 + 1.1 * Math.random(), size: .10 + .10 * k, size1: .55 + 1.2 * k, c: [.86 * day, .88 * day, .86 * day], a: .16 + .20 * k, grav: -.35, drag: .9 + 1.3 * k, fadeIn: .1 }); }
  steam(dt) {
    const F = this.F, p = F.w.pos; for (const v of this.X.V) {
      v.t += dt; const d = Math.hypot(v.x - p.x, v.z - p.z); if (d > 48) { if (v.t > v.T + 3) { v.t = 0; v.st = 0; } continue; } const vol = clamp(1.15 - d / 22); if (v.t < v.T) { if (Math.random() < dt * 3) this.puff(v, 0); continue; }
      if (v.t < v.T + 1.7) { if (!v.st) { v.st = 1; if (vol > .05) sfx('hiss', vol); if (d < 5) this.tell('vent', 'There is a hiss, and then a cloud of hot steam. When you hear a hole in the ground hiss, step back. An animal that stands there won\u2019t know that.', ''); } if (Math.random() < dt * 26) this.puff(v, .16 + .1 * Math.random()); continue; }
      if (v.t < v.T + 3) { if (v.st < 2) { v.st = 2; if (vol > .05) { sfx('steam', vol); sfx('gust', vol); } if (d < 9) F.shake = Math.max(F.shake || 0, .10); this.scald(v); } const n = dt * (light() ? 46 : 90); for (let i = 0; i < Math.floor(n + Math.random()); i++) this.puff(v, .75 + .25 * Math.random()); continue; }
      v.t = 0; v.st = 0;
    }
  }
  scald(v) {
    const F = this.F, p = F.w.pos, B = F.beasts, d = Math.hypot(v.x - p.x, v.z - p.z); if (d < 1.5 && Math.abs(p.y - v.y) < 2) { const k = 4.6 / (d || 1); F.w.vel.x += (p.x - v.x) * k; F.w.vel.z += (p.z - v.z) * k; F.kick = .9; if (B?.F) B.F.hurt(9, null); else sfx('hurt'); this.tell('hot', 'The steam is boiling hot! You\u2019ll hear a hiss before it comes.', 'The steam has caught you.', 'bad'); }
    if (B) for (const b of B.L) { if (b.gone || b.st === 'dead' || b.st === 'flee' || b.big || Math.hypot(b.p.x - v.x, b.p.z - v.z) > 1.8) continue; b.hp -= b.max * .38; b.jolt = 1; sfx('growl', .7); if (b.hp <= 0) B.kill(b); else { b.st = 'rest'; b.t = 0; b.restT = 2.2; b.seen = F.t; } }
  }
  // steam over the pools and over the brook
  warm(dt) { const F = this.F, p = F.w.pos, day = .25 + .75 * (1 - F.nightK); let n = 99; for (const q of this.X.PL) { const d = Math.hypot(q.x - p.x, q.z - p.z); n = Math.min(n, d); if (d < 34 && Math.random() < dt * (light() ? 3.5 : 7)) { const a = Math.random() * TAU, s = Math.sqrt(Math.random()) * q.r * .9; F.dust.add(q.x + Math.sin(a) * s, q.y + .02, q.z + Math.cos(a) * s, (Math.random() - .5) * .16, .28 + Math.random() * .3, (Math.random() - .5) * .16, { life: 3 + Math.random() * 2.4, size: .28, size1: 1.35, c: [.86 * day, .90 * day, .88 * day], a: .13, grav: -.03, drag: .3, fadeIn: .5 }); } } if ((this.lT = (this.lT || 0) - dt) < 0) { this.lT = .25; loop('boil', .5 * smooth(9, 2.5, n)); }
    const Q = F.map.B?.P; if (Q && Math.random() < dt * (light() ? 2 : 5)) { const q = Q[Math.floor(Math.random() * Q.length)]; if (Math.hypot(q[0] - p.x, q[1] - p.z) < 26) F.dust.add(q[0] + (Math.random() - .5) * 2.4, q[2] + .02, q[1] + (Math.random() - .5) * 2.4, .05, .25, .03, { life: 3.4, size: .25, size1: 1.2, c: [.84 * day, .88 * day, .86 * day], a: .085, grav: -.02, drag: .3, fadeIn: .5 }); } }
  // ---------- what you can do ----------
  use(id, i) {
    if (this.busy) return; const F = this.F, X = this.X; if (id === 'vine') return this.cut(this.S[i]);
    if (id === 'way') { const q = X.TH[i]; if (!q || q.k < .5) return; q.on = 0; q.t = 0; sfx('swish'); sfx('leaf'); sfx('snip'); F.kick = .14; this.bits([q.x, q.y + .6, q.z], 34, [.20, .38, .10]); this.tell('ferns', 'The way is open again, but not for long. In about half a minute the ferns will have closed it.', ''); if (!q.found) { q.found = 1; F.o.onFern?.(q.x, q.z); } return; }
    if (id === 'earth') { const p = X.PL[i]; if (p.dug) return; p.dug = 1; sfx('dig'); return F.o.onEarth?.(); }
    if (id === 'rest') return this.rest(X.PL[i]);
  }
  async rest(p) { if (p.used || this.out) return; if (this.F.beasts?.F.near) return toast('Not while something is hunting you.', 'bad', 3000); this.out = 1; p.used = 1; const F = this.F, w = F.w; w.frozen = true; sfx('plunge', .35); await fade(true); await new Promise(r => setTimeout(r, 900)); if (F.gone || !F.scene) return; F.o.onRest?.(); const a = p.gap || 0, d = this.X.edge(p, a) + .75; w.pos.set(p.x + Math.sin(a) * d, F.H(p.x + Math.sin(a) * d, p.z + Math.cos(a) * d), p.z + Math.cos(a) * d); w.vel.set(0, 0, 0); w.yaw = a + PI; w.frozen = false; this.out = 0; F.lod?.(true); await fade(false); }
  // ---------- every moment ----------
  update(dt) { this.t += dt; this.vines(dt); if (this.fm) this.close(dt); this.steam(dt); this.warm(dt); }
  leave() { loop('boil', 0); }
}
void rod; void THREE;