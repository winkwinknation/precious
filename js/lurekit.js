// The trees in the Still Wood that are not trees. Upright and quiet they look like every other one. When they are found out, the bark opens from top to bottom, and there are teeth behind it.
// Lure is the body: the top of the real tree on a trunk of skin (Maw from horror.js), roots that come out of the ground as arms, and one that comes up somewhere else. brain() is how it fights: it never takes a step.
import { THREE, V3, PI, TAU, clamp, lerp, smooth, damp, input } from './core.js';
import { light } from './tex.js';
import { MATS } from './world.js';
import { Maw, Limbs, hide, mats9 } from './horror.js';
import { grid } from './props.js';
import { star } from './beastkit.js';
import { barkOf } from './trees.js';
import { treeShape, upright } from './country.js';
import { sfx } from './audio.js';
import * as Mv from './moves.js';

const CUT = 2.5, H = 2.86, Y0 = -.22; // where the real tree begins, how high the other part is, and how deep it starts
const SKIN = { back: [1.62, 1.68, 1.74], dark: [1.0, 1.05, 1.12], belly: [1.35, 1.24, 1.18], raw: [2.5, .44, .42], gum: [1.9, .30, .30], deep: [.16, .016, .018] };
export const rootM = () => MATS.lureArm ||= hide(1, [1.75, 1.62, 1.60]);
const ARMS = [[.86, 1.0], [-.80, 1.05], [1.75, .95], [-1.82, .92], [2.75, 1.0], [-2.65, .95]];
const UP = V3(0, 1, 0), q0 = new THREE.Quaternion();

export class Lure {
  // F: the forest, T: the tree it was, yaw: which way it looks first
  constructor(F, T, yaw = 0) {
    mats9(); this.F = F; this.T = T; const g = this.g = new THREE.Group(), r = T.r, lo = light(), Q = treeShape(T.k, T.v), tr = this.tree = new THREE.Group(); upright(T, tr); tr.position.set(0, 0, 0); tr.quaternion.premultiply(q0.setFromAxisAngle(UP, -yaw)); g.add(tr);
    const sy = tr.scale.y, bark = F.fell.clipped(barkOf(T.k), { a: { value: -9 }, b: { value: CUT / sy } }), w = new THREE.Mesh(Q.wood, bark); w.castShadow = w.receiveShadow = true; tr.add(w); this.own = [bark]; if (Q.leaf) { const l = new THREE.Mesh(Q.leaf, MATS.bough); l.castShadow = l.receiveShadow = true; tr.add(l); }
    // the trunk itself. It is a little thicker than the tree was: it had been holding its breath
    const B = this.B = new THREE.Group(); g.add(B); const M = this.maw = new Maw(B, { H, yc: Y0, sd: T.i % 7 + 2, nu: 22, nv: 36, bend: .012, lump: .085, wr: .55, c: SKIN, R: [[0, r * 2.3], [.06, r * 1.75], [.18, r * 1.34], [.44, r * 1.52], [.66, r * 1.36], [.86, r * 1.08], [1, r * .93]], W: [.15, .30, .66, .83], wide: 1.0, teeth: 18, rows: 2, L: .19, fat: 1.05, eyes: [[.62, .895, .040], [-.50, .925, .032], [1.35, .80, .034], [-1.22, .72, .040], [1.62, .55, .030]] });
    // what is left of the ring of paint
    { const K = M.sk.K, nu = M.nu, nv = M.nv; for (let j = 0; j <= nv; j++) { const y = Y0 + j / nv * H, red = Math.abs(y - 1.52) < .055, wh = Math.abs(y - 1.38) < .05; if (red || wh) for (let i = 0; i <= nu; i++) if (M.H[i] >= .47 && (i * 7 + j * 3) % 5) K.setXYZ(j * (nu + 1) + i, ...(red ? [1.9, .22, .12] : [2.7, 2.6, 2.4])); } }
    { /* where the bark has torn: strips of it stand off all the way round */ const n = lo ? 26 : 44, bm = barkOf(T.k), sd = T.i * 1.7, at = (u, v, d) => { const a = u * TAU, q = .10 + .20 * Math.abs(Math.sin(a * 2.5 + sd)) + .24 * Math.abs(Math.sin(a * 5.5 + sd * 2)) ** 2, y = CUT + .20 - v * (.20 + q), R = r * lerp(.56, .97, smooth(0, .45, v)) + .045 * v * v * (1 + Math.sin(a * 7 + sd)) + .012 - d; return [Math.cos(a) * R, y, Math.sin(a) * R, u * 2, y * .9, d ? [.5, .32, .28] : [1, 1, 1]]; }; for (const d of [0, .014]) { const e = new THREE.Mesh(grid(n, 7, (u, v) => at(u, v, d), { flip: d ? 1 : 0, loop: 1 }), bm); e.castShadow = !d; e.receiveShadow = true; B.add(e); } }
    const A = this.arms = new Limbs('hook', ARMS.length, g); A.m.material = rootM(); const S = this.sp = new Limbs('hook', 1, F.scene); S.m.material = rootM(); S.m.visible = false; this.sh = 0; this.o = { op: 0, up: 0, lash: 0, slam: 0, dz: 0 }; this.last = null; const gl = this.gl = new THREE.Sprite(star()); gl.scale.setScalar(0); g.add(gl); void lo;
  }
  // o: op how far the mouth is open, up how far the roots are out, lash -1 drawn back 1 through, slam the same for the blow on the ground, dz it reels, P where your eyes are
  pose(o, t) {
    const dt = this.last === null ? .02 : clamp(t - this.last, 0, .1); if (this.last !== null && dt < 1e-4) return; this.last = t; const s = this.o; for (const k in s) s[k] = damp(s[k], o[k] || 0, k === 'lash' || k === 'slam' ? (o[k] > 0 ? 15 : 7) : k === 'op' ? 14 : 5, dt);
    const g = this.g, P = o.P, x = P ? P.x - g.position.x : 0, y = P ? P.y - g.position.y : 1.5, z = P ? P.z - g.position.z : 4, c = Math.cos(g.rotation.y), n = Math.sin(g.rotation.y), E = [x * c - z * n, y, x * n + z * c]; this.maw.update(s.op * (1 + .05 * Math.sin(t * 7)), t, dt, E, { shut: s.dz > .4 ? .75 : o.shut || 0, chew: s.dz > .3 ? 0 : 1, br: .015 + .02 * s.up, gulp: o.gulp || 0 }); this.B.scale.set(lerp(.70, 1, s.up), 1, lerp(.70, 1, s.up));
    ARMS.forEach(([a0, k], i) => {
      const u = s.up, z9 = s.dz * u, w = Math.sin(t * 1.3 + i * 2.1), la = s.lash, sl = s.slam, a = a0 + .10 * w + la * (i % 2 ? 1.5 : 1.35) * (1 - .3 * Math.abs(sl)), R0 = .72 + .16 * (i % 3), sa = Math.sin(a0), ca = Math.cos(a0), sx = Math.sin(a), cx = Math.cos(a), h = (1.55 * k + .10 * w) * u, L = Math.abs(la), S = Math.max(0, sl), D = Math.max(0, -sl); // where the tip is: high and curled towards you, flat and far out, or down on the ground
      const tip = [sx * lerp(lerp(R0 + .25, 2.75, L), 3.05, S) + .10 * w, lerp(lerp(h, .85 * u, L), .10, S) + 1.15 * D * u - .5 * (1 - u), cx * lerp(lerp(R0 + .35, 2.75, L), 3.05, S)]; /* and when it reels, they lie about like ropes that somebody has dropped */ const fa = a0 + .5 * Math.sin(i * 2.3), mix = (p, x, y, z) => { if (z9 > .001) { p[0] = lerp(p[0], x, z9); p[1] = lerp(p[1], y, z9); p[2] = lerp(p[2], z, z9); } return p; }; mix(tip, Math.sin(fa) * 2.35, .05, Math.cos(fa) * 2.35); A3(this.arms, i, [sa * R0, -.34, ca * R0], mix([sa * (R0 + .32), h * .62 + .5 * D * u + .75 * S, ca * (R0 + .32)], sa * (R0 + .24), .40, ca * (R0 + .24)), mix([lerp(sa, sx, .6) * lerp(R0 + .75, 2.1, Math.max(L, S)), h * 1.05 + .9 * D * u + .35 * S, lerp(ca, cx, .6) * lerp(R0 + .75, 2.1, Math.max(L, S))], Math.sin(fa) * 1.62, .16, Math.cos(fa) * 1.62), tip, .085 * k * smooth(0, .25, u + .02), .10 * (1 - .6 * L), 1.6, 4, sa, 0, ca, dt, L + S > .4 ? 16 : 8);
    }); this.arms.done(); this.arms.m.visible = s.up > .02;
    // the one that comes up at another place
    if (this.sh > 0 || this.st) { const q = this.st; if (!q) { this.sp.m.visible = false; return; } q.t += dt; const e = q.t < .16 ? smooth(0, .16, q.t) : 1 - smooth(.55, 1.1, q.t), p = q.p, d = q.d; this.sp.m.visible = e > .01; A3(this.sp, 0, [p.x - d.x * .15, p.y - .4, p.z - d.z * .15], [p.x - d.x * .1, p.y + .8 * e, p.z - d.z * .1], [p.x + d.x * .1, p.y + 1.9 * e, p.z + d.z * .1], [p.x + d.x * .65 * e, p.y + 2.35 * e - .4, p.z + d.z * .65 * e], .12 * Math.max(.02, e), .06, 5, 4, -d.x, 0, -d.z, dt, 26); this.sp.done(); if (q.t > 1.1) { this.st = null; this.sh = 0; this.sp.m.visible = false; } }
  }
  // up it comes, at p
  spear(p, d) { this.sp.first.fill(1); this.st = { p: p.clone(), d, t: 0 }; this.sh = 1; }
  gone() { this.F.scene.remove(this.sp.m); this.F.scene.remove(this.g); for (const m of this.own) m.dispose(); }
}
const A3 = (L, i, a, b, c, d, r, amp, sp, k, nx, ny, nz, dt, q) => L.set(i, a, b, c, d, r, amp, sp, k, nx, ny, nz, dt, q);

// ---------- how it fights ----------
const earth = (m, p, n, k = 1) => { for (let i = 0; i < n * (light() ? .6 : 1); i++) { const a = Math.random() * TAU, r = Math.random() * .8 * k; m.dust.add(p.x + Math.cos(a) * r, p.y + .1, p.z + Math.sin(a) * r, (Math.random() - .5) * 3 * k, 1 + Math.random() * 3 * k, (Math.random() - .5) * 3 * k, { life: .9, size: .08, size1: .5, c: [.26, .20, .18], a: .5, grav: 4, drag: 1.4 }); } };
export function brain(B, b, dt, { D, T, sees, P }) {
  const m = B.m, F = B.F, U = m.w.pos, v = b.v, o = { up: 1, op: .22, lash: 0, slam: 0, dz: 0, P }; if (b.gp) Object.assign(o, b.gp); void sees;
  if (b.st === 'rise') { o.op = b.t > .35 ? 1 : 0; o.up = smooth(.1, .8, b.t); B.turn(b, T, 1.2, dt); if (b.t < .7 && Math.random() < dt * 40) earth(m, b.p, 3); if (!b.roar && b.t > .35) { b.roar = 1; sfx('squelch', 1.2); sfx('growl', 1); m.kick = .6; } if (b.t > 1.15) { b.st = 'circle'; b.t = 0; b.wait = b.quick ? .15 : .7; } }
  else if (b.st === 'roam' || b.st === 'hide') { /* it waits until you come close again, and looks like a tree if you don't look twice */ o.up = 0; o.op = 0; o.shut = 1; b.st = 'roam'; if (D < 4.4 && b.t > 1.2) { b.st = 'rise'; b.t = 0; b.roar = 0; b.quick = 1; } }
  else if (b.st === 'circle') { B.turn(b, T, 2.6, dt); if (D > 9) { if ((b.far = (b.far || 0) + dt) > 3.5) { b.far = 0; b.st = 'roam'; b.t = 0; sfx('creak', .6); } } else b.far = 0; if (b.t > b.wait && B.busy() < 2) { if (D < 3.15 && Mv.start(B, b, D)) { /* it has chosen */ } else if (D < 6.8 && (D > 2.7 || Math.random() < dt * .6) && m.w.ground) { b.tp = V3(U.x, m.floorY(U.x, U.y + .8, U.z), U.z); b.st = 'mark'; b.t = 0; Mv.tag(B, b, 'spear'); b.tell0 = 0; b.kT = .92 * (input.touch ? 1.12 : 1); sfx('rumble', .8); } } }
  else if (b.st === 'mark') { B.turn(b, T, 1.4, dt); o.op = .5; const p = b.tp; Mv.floor(B, b, p.x, p.y, p.z, 1.05, b.t / b.kT, 'step'); if (Math.random() < dt * 50) { const a = Math.random() * TAU, r = .5 + Math.random() * .5; m.dust.add(p.x + Math.cos(a) * r, p.y + .06, p.z + Math.sin(a) * r, 0, .7 + Math.random(), 0, { life: .5, size: .06, size1: .28, c: [.30, .22, .20], a: .45, drag: 2 }); } m.kick = Math.max(m.kick, .08); if (b.t > b.kT) { b.st = 'burst'; b.t = 0; Mv.unfloor(B, b); sfx('burst'); earth(m, p, 26, 1); const dx = U.x - p.x, dz = U.z - p.z, l = Math.hypot(dx, dz); v.spear(p, l > .05 ? V3(dx / l, 0, dz / l) : V3(Math.sin(b.yaw), 0, Math.cos(b.yaw))); if (l < 1.05 && Math.abs(U.y - p.y) < 1.8) F.hurt(b.hit * .95, b.p, 1.4); } }
  else if (b.st === 'burst') { if (b.t > .5) { b.st = 'rest'; b.t = 0; b.restT = .8; } }
  else if (b.st === 'rest') { o.op = .35; if (b.t > (b.restT || .8)) { b.st = 'circle'; b.t = 0; b.wait = .35 + Math.random() * .9 - (b.hp < b.max * .4 ? .25 : 0); } }
  else if (b.st === 'dazed') { o.dz = 1; o.op = .85; B.stars(b, 1.6); if (b.t > (b.dzT || 3)) { b.st = 'circle'; b.t = 0; b.wait = .5; } }
  else if (b.st === 'dead') { /* whatever holds it down there pulls it in */ o.dz = b.t < .8 ? 1 : 0; o.op = b.t < .8 ? 1 : 0; o.up = 1 - smooth(1.0, 1.6, b.t); const k = Math.max(0, b.t - .9); if (k > 0) { if (!b.sunk) { b.sunk = 1; b.y0 = b.p.y; sfx('rumble', 1.4); sfx('timber', .8); } b.p.y = b.y0 - 3.2 * k * k; m.shake = Math.max(m.shake || 0, .18); if (Math.random() < dt * 60) earth(m, V3(b.p.x, b.y0, b.p.z), 3, 1.2); if (Math.random() < dt * 14) m.leafFall?.(b.T, 5); } if (k > 2.7) { b.gone = 1; v.gone(); return; } }
  v.pose(o, m.t);
}
