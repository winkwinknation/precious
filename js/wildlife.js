// What lives in the forest and doesn't want you there. The fighting itself is the same as under the iron lid (beasts.js, fight.js); here are the animals, where they are, and the weapon in your hand.
import { V3, THREE, PI, TAU, clamp, lerp, smooth, damp, input } from './core.js';
import { Beasts as Base, FOE } from './beasts.js';
import { animal, poseAnimal, cinderling, cinderShot } from './wildkit.js';
import { Mine, gemR } from './mine.js';
import { roughMesh, roughPlanes, polyhedron, volume } from './gems.js'; const scaleOf = (g, sd, ct) => gemR(ct) / Math.cbrt(volume(polyhedron(roughPlanes(g, sd))) * 3 / (4 * PI));
import { sfx, setFight } from './audio.js';
import { hud } from './ui.js';

Object.assign(FOE, { hog: { n: 'Barkhog', hp: 92, hit: 13, r: .5 }, wolf: { n: 'Thornwolf', hp: 66, hit: 10, r: .42 }, toad: { n: 'Mire toad', hp: 88, hit: 11, r: .5 }, cinder: { n: 'Cinderling', hp: 58, hit: 10, r: .4 }, stag: { n: 'The Old Stag', hp: 420, hit: 19, r: .8 } });
export const WILD = ['hog', 'wolf', 'toad', 'cinder', 'stag', 'root'];
// How many of each on one trip, for each part of the forest
export const LIVES = { near: {}, stand: { hog: 5 }, mere: { toad: 5, wolf: 2 }, burnt: { cinder: 5, hog: 3 }, dark: { wolf: 6, root: 3 }, heart: { wolf: 4, root: 3, cinder: 2 } };

export class Beasts extends Base {
  place() { const m = this.m, L = LIVES[m.map.R.id] || {}, more = 1 + .1 * m.K('spoor'); for (const k in L) { const n = Math.round(L[k] * more); for (let i = 0; i < n; i++) { const p = this.spot(); if (!p) continue; this.L.push(this.make(k, p)); if (k === 'wolf' && m.r() < .5 && i < n - 1) { const q = p.clone().add(V3(1.6, 0, 1.1)); q.y = m.H(q.x, q.z); if (m.d(q.x, q.y + .6, q.z) < -.4) { this.L.push(this.make(k, q)); i++; } } } } if (this.o.stag) { const N = m.map.N.filter(n => n.far > 90).sort((a, b) => b.far - a.far)[0] || m.map.N[m.map.N.length - 1]; let X = N.x, Z = N.z; /* next to whatever stands in the clearing, never in it */ for (let i = 0; i < 90; i++) { const a = i * 2.4, d = i * .09, x = N.x + Math.sin(a) * d, z = N.z + Math.cos(a) * d; if (m.d(x, m.H(x, z) + .6, z) > -1.2 || m.posts.some(o => Math.hypot(o.p.x - x, o.p.z - z) < o.r + 1.7)) continue; X = x; Z = z; break; } this.L.push(this.boss = this.make('stag', V3(X, m.H(X, Z), Z))); } }
  // Somewhere away from the gate, on dry land, not in a thicket and not on top of something else
  spot() { const m = this.m, r = m.r, N = m.map.N; for (let i = 0; i < 50; i++) { const n = N[1 + Math.floor(r() * (N.length - 1))], a = r() * TAU, d = r() < .5 ? r() * n.r : 4 + r() * 14, x = n.x + Math.sin(a) * d, z = n.z + Math.cos(a) * d, y = m.H(x, z); if (n.far < 32 || Math.hypot(x, z) > 76 || Math.hypot(x, z - 77) < 30 || (m.def.water && y < m.def.water.y + .05) || m.d(x, y + .6, z) > -.7 || m.posts.some(o => Math.hypot(o.p.x - x, o.p.z - z) < o.r + 1) || this.L.some(b => Math.hypot(b.p.x - x, b.p.z - z) < 6)) continue; return V3(x, y, z); } return null; }
  make(k, p) {
    if (k === 'root') { const b = super.make(k, p); return b; } const m = this.m, D = FOE[k], u = m.L.pow, f = m.depth(p), K = Math.pow, b = { k, name: D.n, p: p.clone(), home: p.clone(), yaw: m.r() * TAU, st: k === 'wolf' || k === 'toad' ? (m.r() < .5 ? 'hide' : 'roam') : k === 'stag' ? 'stand' : 'roam', t: m.r() * 3, ph: 0, amt: 0, up: 1, arm: 0, open: .1, lunge: 0, dz: 0, dead: 0, sd: m.r() * 99, f, max: D.hp * K(1.24, u - 1), hit: D.hit * K(1.13, u - 1), r: D.r, side: m.r() < .5 ? 1 : -1, stones: [], s: 1 }; b.hp = b.max; if (b.st === 'hide') b.up = 0;
    const S = { hog: 1.12, wolf: 1.08, toad: 1.05, stag: 1 }[k]; if (k === 'cinder') { b.v = cinderling(); b.fly = 1.45; b.brain = 'shard'; b.shot = cinderShot; b.shotC = [5, 1.6, .3]; } else { b.v = animal(k, S * (k === 'stag' ? 1 : .92 + m.r() * .16)); b.pose = poseAnimal; b.brain = k === 'hog' ? 'beetle' : k === 'stag' ? 'stag' : 'crab'; poseAnimal(b.v, { up: b.up }); }
    if (m.K('herd') && (k === 'hog' || k === 'wolf' || k === 'toad')) b.calm = 1; if (k === 'hog') { b.hard = .55; b.hide = 'Its hide is like bark and takes most of that. Wait for the flash of light, and hit it then. Or let it run into a tree.'; } if (k === 'wolf') { b.voice = 'growl'; b.fast = 1.25; } if (k === 'toad') b.voice = 'croak'; if (k === 'stag') { b.tall = 1; b.s = 1.05; b.hard = .8; b.big = 1; } b.v.g.position.copy(b.p); b.v.g.rotation.y = b.yaw; m.scene.add(b.v.g); return b;
  }
  mid(b) { return b.k === 'stag' ? b.p.clone().add(V3(0, 1.35, 0)) : b.v?.G && b.k !== 'root' ? b.p.clone().add(V3(0, b.v.G.neck[0] * .75, 0)) : super.mid(b); }
  // ---------- the Old Stag ----------
  stag(b, dt, { D, T, sees, q, k, P }) {
    const m = this.m, F = this.F; let low = 0, arm = 0, dz = 0, lunge = 0, open = .05; if (b.st === 'roam' || b.st === 'hide') b.st = 'stand';
    if (b.st === 'stand') { b.amt = damp(b.amt, 0, 5, dt); this.turn(b, T, D < 14 ? 1.6 : .2, dt); if (sees && D < (b.calm ? 0 : 7.5 * k * (this.o.heir?.('twigs') ? .5 : 1)) && this.see(b, P, 16)) { b.st = 'rise'; b.t = 0; sfx('bellow'); m.kick = .5; } }
    else if (b.st === 'rise') { arm = .8 * smooth(0, .5, b.t); this.turn(b, T, 4, dt); if (b.t > 1.2) { b.st = 'circle'; b.t = 0; b.wait = .9; } }
    else if (b.st === 'circle') { this.turn(b, T, 3.4, dt); const u = q.clone().normalize(), e = clamp((D - 5.2) * .8, -1.5, 1.8); if (!this.go(b, u.x * e + u.z * b.side * 1.1, u.z * e - u.x * b.side * 1.1, 2.4, dt)) { b.side *= -1; b.amt = damp(b.amt, 0, 8, dt); } if (Math.random() < dt * .25) b.side *= -1; if (b.t > b.wait && this.see(b, P, 14)) { b.st = 'wind'; b.t = 0; b.n = (b.n || 0) + 1; b.stomp = D < 3.4; b.tell0 = b.stomp ? .5 : .45; b.tell1 = b.tell0 + (b.stomp ? .5 : .58) * (1 + m.K('w:nerve')) * (1 + .06 * m.K('eyes')); b.flash = 0; } }
    else if (b.st === 'wind') { this.turn(b, T, b.t < b.tell0 ? 3.6 : .9, dt); b.amt = damp(b.amt, 0, 10, dt); if (b.stomp) arm = 1.15; else { low = 1; if (Math.random() < dt * 12) m.dust.add(b.p.x + Math.sin(b.yaw) * .4, b.p.y + .08, b.p.z + Math.cos(b.yaw) * .4, -Math.sin(b.yaw) * 2, .8, -Math.cos(b.yaw) * 2, { life: .8, size: .1, size1: .4, c: [.25, .18, .11], a: .4, drag: 2 }); } const on = b.t > b.tell0; if (on && !b.flash) { b.flash = 1; sfx('glint'); } this.glint(b, on); if (b.v.gl && on) b.v.gl.scale.setScalar(1.5); if (b.t > b.tell1) { b.st = b.stomp ? 'snap' : 'charge'; b.t = 0; b.hitDone = 0; this.glint(b, 0); sfx(b.stomp ? 'boom2' : 'charge'); } }
    else if (b.st === 'charge') { low = 1; this.turn(b, T, .75, dt); const x = Math.sin(b.yaw), z = Math.cos(b.yaw), p0 = b.p.clone(); if (!b.hitDone && D < 1.7 && Math.abs(Math.atan2(Math.sin(T - b.yaw), Math.cos(T - b.yaw))) < 1) { b.hitDone = 1; F.hurt(b.hit * 1.1, b.p, 1.9); } const ok = this.go(b, x, z, 8.4, dt) && Math.hypot(b.p.x - p0.x, b.p.z - p0.z) > 8.4 * dt * .5; b.amt = 1; if (!ok) { m.shake = .5; sfx('timber', .7); this.spark(this.mid(b), 14, [2, 3, .8]); b.st = 'dazed'; b.t = 0; b.dzT = 4; } else if (b.t > 1.35) { b.st = 'rest'; b.t = 0; b.restT = 1; } }
    else if (b.st === 'snap') { lunge = Math.sin(clamp(b.t / .3) * PI); if (!b.hitDone) { b.hitDone = 1; m.kick = Math.max(m.kick, 1); for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; m.dust.add(b.p.x + Math.cos(a) * .9, b.p.y + .1, b.p.z + Math.sin(a) * .9, Math.cos(a) * 5, .6, Math.sin(a) * 5, { life: .8, size: .15, size1: .7, c: [.24, .18, .11], a: .4, drag: 2.6 }); } if (D < 3.7 && m.w.ground) F.hurt(b.hit, b.p, 1.6); } if (b.t > .4) { b.st = 'rest'; b.t = 0; b.restT = .9; } }
    else if (b.st === 'rest') { b.amt = damp(b.amt, 0, 5, dt); if (b.t > b.restT) { b.st = 'circle'; b.t = 0; b.wait = (b.hp < b.max * .5 ? .4 : .9) + Math.random() * .9; } }
    else if (b.st === 'dazed') { dz = 1; low = .5; b.amt = damp(b.amt, 0, 6, dt); this.stars(b, 2); if (b.t > (b.dzT || 4)) { b.st = 'circle'; b.t = 0; b.wait = .5; } } else if (b.st === 'dead') { b.dead = Math.min(1, b.dead + dt * 1.6); if (b.t > 40) { b.gone = 1; m.scene.remove(b.v.g); return; } }
    b.low = damp(b.low || 0, low, 7, dt); b.arm = damp(b.arm, arm, 9, dt); b.lunge = damp(b.lunge, lunge, 24, dt); b.dz = damp(b.dz, dz, 7, dt); b.open = damp(b.open, b.st === 'rise' ? .7 : open, 10, dt); poseAnimal(b.v, { ph: b.ph * .5, amt: b.amt, low: b.low, arm: b.arm, lunge: b.lunge, dz: b.dz, open: b.open, dead: smooth(0, 1, b.dead), t: m.t + b.sd });
  }
  // Whoever hears a big tree come down runs away from it, and forgets about you
  startle(t) { for (const b of this.L) if (!b.gone && b.k !== 'stag' && b.k !== 'root' && Math.hypot(b.p.x - t.x, b.p.z - t.z) < 26 && (b.st === 'hide' || b.st === 'roam')) { b.st = 'roam'; b.t = 0; const a = Math.atan2(b.p.x - t.x, b.p.z - t.z); b.home.set(b.p.x + Math.sin(a) * 9, 0, b.p.z + Math.cos(a) * 9); b.goal = b.home.clone(); b.goalT = 5; b.idle = 0; } }
  leave() { this.F.leave(); this.tn = null; setFight(null); }
}

// ---------- your weapon out here ----------
// The same grip and the same blows as in the mine. Whoever has no weapon uses the axe.
export const armed = F => {
  const v = F.vHand = new THREE.Group(); F.camera.add(v); v.position.set(.02, -.05, .02); F.vPick = new THREE.Group(); F.L.under = F.L.under || 1; Mine.prototype.arming.call(F, v); v.traverse(o => { o.castShadow = o.receiveShadow = false; o.frustumCulled = false; }); F.fs = 1; F.beat = 0; if (F.vWpn) F.vWpn.visible = false; if (F.vShd) F.vShd.visible = false;
};
export function swing(F, dt) {
  const B = F.beasts, Q = B.F, W = Q.W, w = F.w, K = F.K, dur = .52 / (W?.spd || 1) * (1 - .04 * K('poise')) / (1 + K('w:haste')); F.fs = Math.min(9, F.fs + dt); const dn = input.down && !w.frozen && !Q.block && !Q.out && (input.locked || input.lockFailed || input.touch || F.force), on = Q.near > 0 || F.t < (F.wT || 0);
  if (dn && F.fs > dur && Q.near) { F.fs = 0; F.did = 0; F.beat++; F.wT = F.t + 2.5; if (!W) F.fell.strike(); sfx('swish'); }
  if (!F.did && F.fs > dur * .42) { F.did = 1; if (F.fs < dur + .1) { const c = F.camera, d = (F._sd ||= V3()).set(0, 0, -1).applyQuaternion(c.quaternion), h = B.aim(c.position, d, W?.reach || 2.35); if (h) { F.wT = F.t + 2.5; B.strike(h, 0); } } }
  const f = clamp(F.fs / dur), bx = Math.cos(w.bob) * .012 * w.bobAmt, by = Math.abs(Math.sin(w.bob)) * .014 * w.bobAmt; F.pk = 0; Mine.prototype.armUp.call(F, dt, false, f < .42 ? smooth(0, .42, f) : 1 - smooth(.42, 1, f), f, bx, by); return on;
}
export const gemOut = (F, G, p, wait = 0) => { const m = roughMesh(G.gem, G.seed, { bounces: 3, glow: .1, clarity: .9, col: G.col }); m.scale.setScalar(scaleOf(G.gem, G.seed, G.ct) * 1.5); m.position.copy(p); F.scene.add(m); (F.bits ||= []).push({ m, t: -wait, v: V3((Math.random() - .5) * 1.6, 2.4, (Math.random() - .5) * 1.6), got: () => F.o.onGem?.(G) }); };
// Something that jumps out and comes to you
export function flyTo(F, dt) { if (!F.bits?.length) return; const c = F.camera.position; F.bits = F.bits.filter(b => { b.t += dt; if (b.t < 0) return true; const p = b.m.position; if (b.t < .9) { b.v.y -= 7 * dt; p.addScaledVector(b.v, dt); const y = F.floor(p.x, p.z) + .06; if (p.y < y) { p.y = y; b.v.multiplyScalar(.3); } } else { const d = V3(c.x, c.y - .4, c.z).sub(p), l = d.length(); p.addScaledVector(d.normalize(), dt * (4 + b.t * 8)); if (l < .4) { F.scene.remove(b.m); sfx('tick'); b.got?.(); return false; } } b.m.rotation.x += dt * 5; b.m.rotation.y += dt * 4; return true; }); }
void hud; void lerp;
