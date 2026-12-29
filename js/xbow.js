// The crossbow down there: raising it, aiming, letting go, winding it up again, and the bolts, which stay where they hit until you pick them up.
// The mine asks it from three places: can() (is it worth taking out?), trigger() (instead of a swing), and pose() (how you hold it). What a bolt does to a creature is an ordinary blow (beasts.js), only from further away.
import { THREE, V3, PI, clamp, lerp, damp, smooth, input } from './core.js';
import { NUT, TIP, REST, WAT, lay, boltGeo, boltMat } from './bowkit.js';
import { hand, inHand } from './hands.js';
import { toast } from './ui.js';
import { sfx } from './audio.js'; import * as Xe from './xench.js'; import * as Long from './longbow.js';

export const FAR = 24, SPEED = 44; const GRAV = 5, Z = V3(0, 0, 1), UP = V3(0, 1, 0);
const its = m => m.o.fight?.arms?.w, sc = (m, k) => its(m)?.sc?.[k] ?? .6;
const st = m => m.xb ||= { load: 1, aim: 0, held: 0, was: 0, kick: 0, air: [], lie: [], t: 0 };
const isL = m => Long.isBow(its(m)?.design); // a bow of wood (longbow.js). In the mine it's in your hand before there are any animals
export const bolts = m => m.o.fight?.bolts?.() || 0;
// How long it takes to wind it: the lock decides. And how steady it is: the stock
export const windTime = m => m.beasts.F.W0.wind * (1.3 - .55 * sc(m, 'lock')) / (1 + m.K('w:haste')) * (1 - .04 * m.K('poise')), shake = m => 1.35 - .75 * sc(m, 'stock');

// Is there something that one would shoot at, right in front of you? Nobody wants to wait until it has come close
function sight(m) {
  const B = m.beasts, c = m.camera, d = m._xd ||= V3(); if (m.t < (m._xs || 0)) return m._xv; m._xs = m.t + .12; d.set(0, 0, -1).applyQuaternion(c.quaternion); m._xv = false;
  for (const b of B.L) { if (b.gone || b.hid || b.hp <= 0 || ['dead', 'under', 'tame', 'hide', 'flee'].includes(b.st)) continue; const v = B.mid(b).sub(c.position), l = v.length(); if (l > FAR - 4 || l < .5) continue; const off = Math.acos(clamp(v.dot(d) / l, -1, 1)); if (off > .035 + (.55 + b.r) / l) continue; if (B.see(b, c.position, FAR)) { m._xh = m.t + .9; break; } } return m._xv = m.t < (m._xh || 0);
}
// Without bolts you go back to the pick
export const can = m => bolts(m) > 0 || m.xb && m.xb.kick > .02;
export const wants = m => can(m) && sight(m);

// ---------- in your hands ----------
export function hold(m, P, g) { // g: the piece itself, an eighth of its size
  if (isL(m)) return Long.hold(m, P, g, st(m)); const X = st(m), Q = X.v = { P, g, L: {} }; g.traverse(o => { for (const k of ['string', 'string2', 'crank', 'nut']) if (o.userData[k]) Q.L[k] = o; }); const b = Q.bolt = new THREE.Mesh(boltGeo(), boltMat()); b.scale.setScalar(8); b.rotation.x = -PI / 2; b.position.set(0, NUT[1] + .10 + .316 * 8, NUT[2] - .01); inHand(b); g.add(b); X.load = 1; pull(m, 1);
  return [hand('r', P, [.012, -.075, -.052], [.40, -.42, .30]), hand('l', P, [-.004, .165, -.034], [-.30, -.50, .10])];
}
const A = V3(), B0 = V3(), C = V3(); function pull(m, u) { // u: 0 it has just been let go, 1 the nut has caught it
  const L = m.xb.v.L; if (!L.string) return; A.set(-TIP[0], TIP[1] - .16 * u, TIP[2]); B0.set(TIP[0], TIP[1] - .16 * u, TIP[2]); C.set(0, lerp(REST - .03, NUT[1] + .10, u), NUT[2] - .055); lay(L.string, A, C); lay(L.string2, C, B0);
}
export function pose(m, W, u, dn, bx, by, dt) { // u: how far it is out
  if (isL(m)) return Long.pose(m, st(m), W, bx, by, dt); const X = st(m), a = X.aim, wind = X.load < 1 ? smooth(0, .12, X.load) * (1 - smooth(.9, 1, X.load)) : 0, s = Math.sin(m.t * 1.7) * .0022 * shake(m), k = X.kick;
  W.position.set(lerp(.155, .0, a) + bx * (1 - a * .7) + s - wind * .09, lerp(-.205, -.118, a) + by * (1 - a * .7) - dn * .5 + wind * .035 + k * .012, lerp(-.34, -.27, a) + k * .055 - wind * .09);
  W.rotation.set(-PI / 2 + lerp(.05, .012, a) + k * .10 + wind * .34, wind * -.55, lerp(.055, 0, a) + wind * .30, 'XYZ'); const L = X.v?.L; if (!L) return; X.v.bolt.visible = X.load >= .93 && bolts(m) > 0; pull(m, X.load >= 1 ? 1 : smooth(.12, .86, X.load)); if (L.crank) L.crank.rotation.x = -2.1 - (X.load < 1 ? smooth(.1, .88, X.load) * PI * 2 * 4 : 0); if (L.nut) L.nut.rotation.x = X.load < .12 ? -1.2 * (1 - X.load / .12) : 0; void u; void dt;
}
const zoom = (m, v) => { const c = m.camera; if (Math.abs(c.zoom - v) > .0005) { c.zoom = v; c.updateProjectionMatrix(); } };

// ---------- the trigger ----------
export function trigger(m, dt) { // while it is in your hands. Hold to aim, let go to shoot
  const X = st(m), F = m.beasts.F, w = m.w, ok = !w.frozen && !F.out && (input.locked || input.lockFailed || input.touch || m.auto || m.force), down = input.down && ok; X.kick = damp(X.kick, 0, 9, dt);
  if (isL(m)) { if (down && !X.was && (m.close ?? 0) >= 5.5 && m.ray && !sight(m)) { const h = m.ray(2.8); if (h.hit || h.gem) { m.pk = 1; m.pkT = m.t + 4; m.wT = 0; return; } } if (down) m.wT = Math.max(m.wT || 0, m.t + 2.5); const u = Long.trigger(m, X, dt, ok, p => shoot(m, p)); X.aim = damp(X.aim, u, 8, dt); zoom(m, 1 + .20 * X.aim); return; }
  if (X.load < 1) { const was = X.load; X.load = Math.min(1, X.load + dt / windTime(m)); const n = Math.floor(X.load * 11); if (n !== X.cl && X.load > .1 && X.load < .9) { X.cl = n; sfx('tick', .5); } if (was < 1 && X.load >= 1) { sfx('snap', .5); if (X.soon) { X.soon = 0; if (!input.down) { shoot(m); return; } } } }
  if (down && !X.was && (m.close ?? 0) >= 5.5 && m.ray && !sight(m)) { const h = m.ray(2.8); if (h.hit || h.gem) { m.pk = 1; m.pkT = m.t + 4; m.wT = 0; return; } } /* a wall right in front of you, and nothing anywhere near: then you want to dig */
  if (down) { X.held += dt; X.was = 1; if (F.near || m.t < (m.wT || 0)) m.wT = Math.max(m.wT || 0, m.t + 1.5); } else if (X.was) { X.was = 0; if (ok) { if (X.load >= 1) shoot(m); else if (X.load > .6) X.soon = 1; } X.held = 0; } if (w.frozen) { X.was = 0; X.held = 0; }
  X.aim = damp(X.aim, down && X.load > .9 ? 1 : 0, down ? 11 : 7, dt); zoom(m, 1 + .24 * X.aim);
}
export function rest(m, dt) { const X = m.xb; if (!X) return; X.aim = damp(X.aim, 0, 9, dt); X.kick = damp(X.kick, 0, 9, dt); X.was = X.held = X.soon = X.draw = 0; zoom(m, 1 + .24 * (X.aim < .004 ? 0 : X.aim)); } // it is on your back
function shoot(m, pw) { // pw: a bow that is only half drawn shoots half as far
  const L = isL(m), X = st(m), o = m.o.fight; if (bolts(m) < 1) return; o.useBolt(); X.load = 0; X.kick = 1; X.cl = -1; m.kick = .28; m.wT = m.t + 3; const c = m.camera, d = V3(0, 0, -1).applyQuaternion(c.quaternion), r = L ? lerp(.045, .003, smooth(.2, 1, pw)) * (1.35 - .75 * (its(m)?.q ?? .6)) : lerp(.030, .0025, smooth(.05, .4, X.held)) * shake(m), a = Math.random() * PI * 2, q = Math.sqrt(Math.random()) * r, x = V3(1, 0, 0).applyQuaternion(c.quaternion), y = V3(0, 1, 0).applyQuaternion(c.quaternion); d.addScaledVector(x, Math.cos(a) * q).addScaledVector(y, Math.sin(a) * q).normalize();
  const g = L ? new THREE.Mesh(Long.arrowGeo(), Long.arrowMat()) : new THREE.Mesh(boltGeo(), boltMat()); g.castShadow = false; g.scale.setScalar(L ? 1 : 1.12); g.quaternion.setFromUnitVectors(Z, d); m.scene.add(g); const p = c.position.clone(); g.position.copy(p).addScaledVector(d, .5).addScaledVector(y, -.05); X.air.push({ g, p, v: d.clone().multiplyScalar(SPEED * (L ? .42 + .50 * pw : 1)), k: L ? .30 + .70 * pw : 1, t: 0, up: y.clone().multiplyScalar(-.05) }); sfx('snap'); sfx('swish'); sfx('dull', .6); if (bolts(m) < 1 && !X.told) { X.told = 1; toast(`That was your last ${L ? 'arrow' : 'bolt'}. The others are lying where they hit.`, '', 5000); }
}

// ---------- in the air, in the wall, and on the ground ----------
const floor = (m, p) => m.floorY(p.x, p.y + .25, p.z);
function drop(m, g, p, d) { m.xb.lie.push({ g, p: p.clone(), v: V3(d.x * -.8, .9, d.z * -.8), st: 0, t: 0, s: (Math.random() - .5) * 9 }); }
const breaks = (m, k) => !Xe.xp('xback') && Math.random() < k;
export function tick(m, dt) {
  const X = m.xb; if (!X || !X.air.length && !X.lie.length) return; const B = m.beasts, F = B?.F;
  X.air = X.air.filter(q => {
    q.t += dt; q.v.y -= GRAV * dt; const l = q.v.length() * dt, d = q.v.clone().normalize(), n = Math.max(1, Math.ceil(l / .16)), s = l / n; let end = null;
    for (let i = 0; i < n && !end; i++) {
      const h = q.p.distanceTo(m.w.pos) < FAR + 1 ? B?.aim(q.p, d, s) : null, th = m.finds?.hitBy?.(q.p, d, s + .05); if (h && F && !F.out) { F.tossK = (F.W0?.shot || 2.5) * (q.k ?? 1); F.hv = (q.k ?? 1) > .7 ? 1 : 0; F.hk = 1; F.R = null; /* a bolt counts as a heavy blow (moves.js) */ const b = h.b, hp = b?.hp; try { B.strike({ ...h, t: 0 }, false); } finally { F.tossK = 0; F.hv = 0; } if (b) b.hunt = m.t + 12; /* from further away than it can see, it comes all the same */ q.p.addScaledVector(d, Math.max(0, h.t)); end = b && breaks(m, hp !== b.hp ? .22 : .35) ? 'gone' : 'drop'; break; }
      if (th && th.t < s + .1 && th.f.k !== 'coin' && th.f.hp) { m.finds.strike(th.f, false); q.p.addScaledVector(d, Math.max(0, th.t - .1)); end = 'drop'; break; }
      q.p.addScaledVector(d, s); if (m.d(q.p.x, q.p.y, q.p.z) > .02) { end = breaks(m, .14) ? 'snap' : 'stick'; }
    }
    if (end === 'stick') { let k = 0; while (k++ < 12 && m.d(q.p.x, q.p.y, q.p.z) > -.01) q.p.addScaledVector(d, -.025); q.p.addScaledVector(d, .055); q.g.position.copy(q.p).addScaledVector(d, .085); q.g.quaternion.setFromUnitVectors(Z, d); X.lie.push({ g: q.g, p: q.p.clone(), d, st: 1, t: 0 }); sfx('thud', .7); sfx('pick', .25); for (let i = 0; i < 9; i++) m.sparks?.add?.(q.p.x, q.p.y, q.p.z, -d.x * 2 + (Math.random() - .5) * 2, Math.random() * 2, -d.z * 2 + (Math.random() - .5) * 2, { life: .35, size: .012, c: [3, 2.4, 1.4], grav: 8 }); return false; }
    if (end === 'snap' || end === 'gone') { m.scene.remove(q.g); if (end === 'snap') { sfx('snap', .7); for (let i = 0; i < 12; i++) m.dust?.add?.(q.p.x, q.p.y, q.p.z, (Math.random() - .5) * 1.4, Math.random(), (Math.random() - .5) * 1.4, { life: .7, size: .03, size1: .1, c: [.42, .34, .24], a: .3, drag: 2 }); } return false; }
    if (end === 'drop') { q.p.addScaledVector(d, -.25); drop(m, q.g, q.p, d); return false; }
    if (q.t > 2.2) { drop(m, q.g, q.p, d); return false; } const k = Math.min(1, q.t * 9); q.g.position.copy(q.p).addScaledVector(q.up, 1 - k); q.g.quaternion.setFromUnitVectors(Z, d); return true;
  });
  const w = m.w.pos; X.lie = X.lie.filter(q => {
    q.t += dt; if (q.t > .7 && !q.fl && Xe.xp('xback')) { q.fl = 1; q.st = 3; } if (q.st === 3) { /* There and back: it comes by itself */ const v = V3(w.x, w.y + 1.1, w.z).sub(q.p), l = v.length(); q.p.addScaledVector(v.normalize(), Math.min(l, dt * 20)); q.g.position.copy(q.p); q.g.quaternion.setFromUnitVectors(Z, v); if (l < .9) { m.scene.remove(q.g); m.o.fight.getBolt(); X.told = 0; sfx('tick', .5); return false; } return true; }
    if (q.st === 1) { /* in the wall. It falls when the rock round it is dug away, or when nobody could ever reach it */ if (q.t > (q.next || .5)) { q.next = q.t + .4; const y = q.y0 ??= floor(m, q.p); if (m.d(q.p.x + q.d.x * .04, q.p.y + q.d.y * .04, q.p.z + q.d.z * .04) < -.03 || q.p.y - y > 2.3 && q.t > 1.6) { q.st = 0; q.t = 0; q.v = V3(-q.d.x * .9, 0, -q.d.z * .9); q.s = 5; } } }
    else if (q.st === 0) { q.v.y -= 11 * dt; const nx = q.p.x + q.v.x * dt, nz = q.p.z + q.v.z * dt; if (m.d(nx, q.p.y, nz) < -.06) { q.p.x = nx; q.p.z = nz; } else { q.v.x *= -.3; q.v.z *= -.3; } q.p.y += q.v.y * dt; q.a = (q.a || 0) + q.s * dt; q.g.rotation.set(q.a, q.a * .4, 0); const y = floor(m, q.p); if (q.p.y < y + .03 || q.t > 6) { q.p.y = y + .016; q.st = 2; sfx('tick', .5); const a = Math.random() * PI * 2; q.g.quaternion.setFromUnitVectors(Z, V3(Math.cos(a), 0, Math.sin(a))); } q.g.position.copy(q.p); if (q.st === 2) { const f = V3(0, 0, 1).applyQuaternion(q.g.quaternion); q.g.position.addScaledVector(f, .16); } }
    else if (q.t > (q.next || 0)) { q.next = q.t + .5; const y = floor(m, q.p); if (y < q.p.y - .12) { q.st = 0; q.t = 0; q.v = V3(); q.s = 2; } }
    const dx = q.p.x - w.x, dz = q.p.z - w.z, near = q.st === 1 ? 1.35 : 1.15; if (q.t > .35 && Math.hypot(dx, dz) < near && Math.abs(q.p.y - w.y - (q.st === 1 ? 1 : 0)) < 1.7 && !F?.out) { m.scene.remove(q.g); m.o.fight.getBolt(); X.told = 0; sfx('leaf', .8); sfx('tick', .4); return false; } return true;
  });
}
// They come home with you if you go up while some of them still lie close by
export function leave(m) { zoom(m, 1); const X = m.xb; if (!X) return; const w = m.w.pos; for (const q of X.lie) if (q.p.distanceTo(w) < 9) m.o.fight?.getBolt?.(); X.lie = []; X.air = []; void UP; }
