// How a fight goes in a dungeon: stepping aside at the last moment, catching, shoving, winning back what you have just lost, and what the others do while you're busy with one of them.
// Which blows there are, and what they look like, is in moves.js. Everything in here only counts where m.hall is set. The mine, the forest and whoever rules out there have rules of their own.
import { V3, clamp, damp, lerp, input } from './core.js';
import { S } from './state.js';
import { el, toast } from './ui.js';
import { sfx, sfxAt } from './audio.js';
import { blow as pairs } from './pairs.js';
import { kit9 } from './tins.js';
import * as Mv from './moves.js'; import * as Kn from './foekin.js';

const rnd = Math.random, ang = a => Math.atan2(Math.sin(a), Math.cos(a)), CALM = ['stand', 'roam', 'chest', 'hide'], GONE = ['dead', 'sit', 'chest', 'tame', 'under', 'flee', 'hide', 'stand', 'roam'];
// What somebody has chosen in the settings. harm: how much a blow takes. sign: how long a sign stays. more: how many of them come at you at once. rest: how far you get better by yourself. firm: how hard they are to bring down
export const LV = [{ harm: .6, sign: 1.25, more: -1, rest: .5, firm: .85 }, { harm: 1, sign: 1, more: 0, rest: .35, firm: 1 }, { harm: 1.35, sign: .86, more: 1, rest: .2, firm: 1.15 }], lv = () => LV[Mv.opt.set().lvl ?? 1] || LV[1];
const first = (k, t, kind = 'good', ms = 6500) => { const n = S.seen['c9' + k] || 0; if (n || !Mv.tip(Math.min(ms, 6500))) return; S.seen['c9' + k] = 1; toast(t, kind, ms); }, key = (a, b) => input.touch ? a : b;
const clean = b => !b.gone && !b.hid && b.hp > 0 && !GONE.includes(b.st);

// ---------- how heavy somebody is, and how much it takes to bring them to their knees ----------
export const weight = b => b.big ? 3 : b.D?.wt ?? (b.k === 'mace' || b.k === 'mimic' ? 2 : b.tall ? 1 : b.k === 'lamp' ? 0 : (b.D?.hp || 90) < 55 ? 0 : (b.D?.hp || 90) > 125 ? 2 : 1);
/* somebody is holding a hand over it (a deep voice, a banner): very little gets through */ export const covered = (B, b) => b.cov9 > B.m.t ? .35 : 1, dim = (B, b) => (b.dim ?? 1) * covered(B, b) * (b.sfT > B.m.t ? b.sfK : 1); export const famOf = F => fam(F);
export const need = b => (b.big ? b.D?.semi ? 6 : 8 : b.D?.firm ?? [2, 3, 5][weight(b)]) * lv().firm * (1 + .15 * (b.downs || 0)) * (b.trd9 ? .75 : 1);
// It loses its footing a little. n: as much as n right answers
export function shake(B, b, n) { if (b.st === 'dead' || b.st === 'dazed' || b.hp <= 0) return false; const t = B.m.t; b.trd9 ??= Kn.tired(B.m, b); if (b.big && t < (b.firm || 0)) n *= .35; b.balN = need(b); b.bal = Math.min(b.balN, (b.bal || 0) + n); b.balT = t; if (b.bal < b.balN - .001) return false; down(B, b); return true; }
export function down(B, b, T) { b.D?.fell?.(B, b); if (!b.split9 && Kn.strips(B.m, b)) { b.split9 = 1; b.D?.split?.(B, b); }
  const m = B.m, F = B.F; B.wring?.(b); B.echo?.(b, B.o.heir?.('crane9') ? 1 : 0); Mv.eyesOut(b); Mv.unfloor(B, b); b.bal = 0; b.downs = (b.downs || 0) + 1; b.mv = null; b.op9 = null; b.hold9 = null; b.combo = 0; b.nx = null; b.held9 = 0; b.st = 'dazed'; b.t = 0; b.fresh = 1; b.cut = 0; b.v.gl?.scale.setScalar(0);
  b.dzT = T || (b.big ? 3.7 * (1 + .15 * m.K('hmore')) : 2.6) * (1 + .1 * m.K('ringing')) * (1 + .5 * ((F.W?.stun || 1) - 1)) * (B.o.heir?.('tongs9') ? 4 / 3 : 1); b.firm = m.t + b.dzT + (b.big ? 9 : 0); sfx('ring2'); sfx('boom2'); B.cry?.(b); B.spark(B.mid(b), 34, b.D?.c || [7, 6, 3.4], 5); m.kick = Math.max(m.kick || 0, .7); B.stop = m.t + .1; B.o.onDaze?.();
  first('down', `It’s on its knees. Now is the time for a heavy blow: ${key('hold Strike', 'hold the button down')}, and let go at the click.`);
}
// Something else has stunned it: a pot, a spell, the golem, a falling stone
export function daze(B, b, ch, full) { const F = B.F; if (b.st === 'dead' || b.hp <= 0) return; b.hp -= F.power(ch) * .6 * (F.hv ? 1.7 : 1) * (1 + .15 * B.m.K('hcount')); if (b.hp <= 0) return B.kill(b); if (b.st === 'dazed') return; if (!shake(B, b, full ? 99 : b.big ? 2.5 : 99)) { b.mv = null; Mv.unfloor(B, b); b.v.gl?.scale.setScalar(0); rest(b, 1.1); sfx('ring2'); B.cry?.(b); B.o.onDaze?.(); } }
const rest = (b, t) => { b.st = 'rest'; b.t = 0; b.restT = t; };
// It's open for a moment: the next blow counts for more. hv: and a heavy one for even more
export function open(B, b, k, s, o = {}) { const t = B.m.t, u = b.op9; if (u && u.until > t && u.k > k) { u.until = Math.max(u.until, t + s); return; } b.op9 = { k, hv: o.hv || 1, until: t + s, s, n: 0, once: o.once || 0 }; }
export const opening = (B, b) => b.op9 && b.op9.until > B.m.t ? b.op9 : null;

// ---------- sparks: one for every clean answer. With three of them a heavy blow becomes something else ----------
export function spark(F, n = 1) { const a = F.sp || 0; F.sp = clamp(a + n, 0, 3); if (F.sp > a) { sfx('glint', .6); if (F.sp === 3) { sfx('ignite'); first('sp3', `Three sparks. Your next heavy blow does something special: ${key('hold Strike', 'hold the button down')}, and let go at the click.`, 'good', 9000); } } }
export const FAM = { seax: 'quick', sword: 'sword', sabre: 'sabre', falchion: 'sabre', rapier: 'thrust', spear: 'thrust', axe: 'axe', feller: 'axe', broadax: 'axe', twinax: 'axe', mace: 'blunt', hammer: 'blunt', star: 'blunt', glaive: 'long', greatsword: 'long', flamberge: 'long' }, fam = F => F.W ? F.W.bow ? 'bow' : FAM[F.o.arms?.w?.design] || 'sword' : 'pick';

// ---------- when will it land, and would it get you at all? ----------
const AT = { front: .45, leap: .82, around: .3, pounce: .8, rings: .3, rain: .25, pools: .25, streak: .3, stone: .35, grab: .35, cone: .12, shots: .2, gaze: .35, call: 9 }, FAR = ['rings', 'rain', 'pools', 'streak', 'stone', 'shots', 'cone', 'gaze'];
function lands(b, D) { if (b.tall && !b.D) return (b.big ? .3 : .22) * .55; if (b.k === 'lamp') return .1 + D / 7; if (b.k === 'mimic') return .2; const M = b.mv?.M; if (!M) return .15; const len = M.len || .28, sh = M.sh || 'front'; if (sh === 'front' && M.cont) return clamp((D - (M.reach || 1.5) * .8) / (M.run || 6), .08 * len, len); return (sh === 'around' && M.lift ? .8 : sh === 'flurry' ? (M.at || [.2])[0] : AT[sh] ?? .4) * len; }
export const due = (b, D) => (b.st === 'wind' ? b.tell1 : 0) - b.t + lands(b, D);
export function threat(b, p) {
  const v = b.mv, M = v?.M; if (!M) return false; const dx = p.x - b.p.x, dz = p.z - b.p.z, D = Math.hypot(dx, dz), suit = b.tall && !b.D, K = suit ? b.B : M; if (!K) return false; if (v.at) return Math.hypot(p.x - v.at.x, p.z - v.at.z) < (M.reach || 2) + .5; const sh = suit ? 'front' : M.sh || 'front'; if (b.k === 'lamp' || FAR.includes(sh)) return D < 11; if (suit && !K.reach) return D < 9;
  const run = (K.run || 0) * (suit ? .16 * (b.big ? 1.3 : 1) : (M.len || .28) * (sh === 'leap' ? 1 : .85)); return D < (K.reach || 1.8) * (suit && !b.big ? b.s : 1) + run + .5 && (sh === 'around' || (K.ang || .9) > 3 || Math.abs(ang(Math.atan2(dx, dz) - b.yaw)) < (K.ang || .9) + .55);
}
const LATE = () => input.touch ? .46 : .4; export const LAST = () => input.touch ? .22 : .18;

// ---------- stepping aside ----------
// f, s: where to, as seen by you. Straight back is always only safe. Past it or to the side, and late enough, you come out beside it or behind it
export function step(F, f, s) {
  const m = F.m, B = m.beasts, w = m.w, d = F.dash, t = m.t, l = Math.hypot(d.x, d.z) || 1, ux = d.x / l, uz = d.z / l, la = 1 + .12 * m.K('la1'); let best = null; if (!B) return;
  for (const b of B.L) { const v = b.mv; if (!v || b.gone || b.hold9 && !b.hold9.rel || !(b.st !== 'wind' ? ['snap', 'charge', 'own'].includes(b.st) : b.t > b.tell0 - .1)) continue; const dx = b.p.x - w.pos.x, dz = b.p.z - w.pos.z, D = Math.hypot(dx, dz) || .01; if (D > 10) continue; v.step = 1; if ((v.a === 'step' || v.M?.sh === 'shots') && !v.aim9) v.aim9 = m.camera.position.clone(); /* it has made up its mind, and strikes where you were */ if (!threat(b, w.pos)) continue; const left = due(b, D), to = (ux * dx + uz * dz) / D, q = to < -.62 ? 0 : left <= LAST() * la ? 2 : left <= LATE() * la ? 1 : 0; if (q >= (v.sq ?? -1)) v.sq = q; if (!best || left < best.left) best = { b, q, left, D, to }; }
  // three times to the same side, and they notice
  const H = F.hab ||= { block: 0, side: 0, sg: 0, swing: 0, drink: 0, far: 0 }, sg = Math.abs(s) > Math.abs(f) ? Math.sign(s) : 0; if (sg && sg === H.sg) H.side = Math.min(4, H.side + 1); else H.side = sg ? 1 : H.side * .5; if (sg) H.sg = sg;
  const near = (() => { let n = null, nd = 2.5; const a = w.yaw; for (const b of B.L) { if (!clean(b) || Math.abs(b.p.y - w.pos.y) > 1.3) continue; const dx = b.p.x - w.pos.x, dz = b.p.z - w.pos.z, D = Math.hypot(dx, dz) || .01; if (D - b.r < nd - .4 && (-Math.sin(a) * dx - Math.cos(a) * dz) / D > .8) { nd = D - b.r + .4; n = b; } } return n; })();
  if (best && best.D < 3.9 && best.to > -.62 && best.left < .75) { const b = best.b, rx = w.pos.x - b.p.x, rz = w.pos.z - b.p.z, r = Math.hypot(rx, rz) || .01, side = (-rz * ux + rx * uz) / r; d.b9 = b; d.sg = Math.abs(side) > .12 ? Math.sign(side) : s ? -Math.sign(s) : b.side || 1; if (best.q) { d.t += best.q > 1 ? .07 : .03; F.as9 = { b, until: t + d.t + .35 }; if (best.q > 1) { d.x *= 1.2; d.z *= 1.2; } } } // round it, not away from it
  else if (f > .6 && Math.abs(s) < .62 && near && !(d.on && m.K('dashthru'))) { d.push = near; F.spend(5); } // with nothing in the air, a step straight at somebody is a shove
}
// Round whoever has just struck at you
export function curve(F) { const d = F.dash, w = F.m.w, b = d.b9, x = w.pos.x - b.p.x, z = w.pos.z - b.p.z, r = Math.hypot(x, z) || .01, v = Math.hypot(d.x, d.z), R = clamp(r, b.r + .8, 2.2); w.vel.x = -z / r * d.sg * v + x / r * (R - r) * 5; w.vel.z = x / r * d.sg * v + z / r * (R - r) * 5; }

// ---------- shoving ----------
export function push(F) {
  const d = F.dash, b = d.push, m = F.m, w = m.w, B = m.beasts, t = m.t; if (!clean(b)) { d.push = null; return; } const dx = b.p.x - w.pos.x, dz = b.p.z - w.pos.z, D = Math.hypot(dx, dz) || .01; if (D > b.r + .85) return; d.push = null; d.t = Math.min(d.t, .05); const k = weight(b), x = dx / D, z = dz / D, arm = F.arm, sh = arm?.block ? m.K('sd2') ? 1.875 : 1.25 : 1; if (t - (b.shT ?? -99) > 6) b.shN = 0; b.shT = t; const n = b.shN = (b.shN || 0) + 1;
  m.kick = Math.max(m.kick || 0, .5); sfx(arm?.block ? 'shell' : 'thud'); sfx('thud'); m.dust.add(b.p.x, b.p.y + .9, b.p.z, x, .4, z, { life: .6, size: .2, size1: .7, c: [.5, .46, .4], a: .3, drag: 2 });
  if (n > 2 || k > 2 || b.D?.rock || b.mv && b.mv.a !== 'hit' && b.st !== 'wind' || b.mv && b.mv.a !== 'hit' && b.t > b.tell0) { w.vel.x -= x * 5; w.vel.z -= z * 5; F.next = Math.max(F.next, t + .5); shake(B, b, .15); if (k > 2) first('shB', 'That one is too heavy for you to shove.', '', 3600); else if (n > 2) first('sh3', 'It has seen that coming. Nobody falls for the same shove three times in a row.', '', 4500); return; }
  wake(B, b); if (k < 2 || b.st === 'circle' || b.st === 'rest') { if (b.st !== 'dazed') { b.mv = null; Mv.unfloor(B, b); b.v.gl?.scale.setScalar(0); rest(b, k ? .75 : .95); } } fling(B, b, [3, 2.2, .9][k] * sh * (n > 1 ? .6 : 1), x, z, { by: 'you' }); if (m.K('both60')) F.next = 0; b.jolt = 1; b.hp -= F.power(false) * .22 * dim(B, b); if (b.hp <= 0) return B.kill(b); shake(B, b, k ? .35 : .5);
  first('sh1', 'You can shove them with a step straight at them. Into a wall, off an edge or into one of their friends it hurts them far more.');
}
const wake = (B, b) => { if (b.st === 'stand' || b.st === 'roam' || b.st === 'hide') B.wake(b); };
// Somebody flies backwards, until something is in the way
export function fling(B, b, d, x, z, o = {}) { const k = weight(b); d *= [1.2, 1, .55, .3][k] * (b.D?.push ?? 1) * (B.m.r9?.wind?.(x, z) ?? 1); if (d < .08) return; b.kb = { x, z, v: d / .24, t: .3, o, k }; }
function flung(B, b, dt) {
  const K = b.kb, m = B.m; if ((K.t -= dt) <= 0 || b.gone) { b.kb = null; return; } const v = K.v * clamp(K.t / .18), R = b.r * .85, nx = b.p.x + K.x * v * dt, nz = b.p.z + K.z * v * dt, y = m.floorY(nx, b.p.y + .7, nz), drop = b.p.y - y;
  if (m.d(nx + K.x * R, b.p.y + .6, nz + K.z * R) > -.1 && !(drop > .5 && drop < 4)) return slam(B, b, 'wall'); const post = m.posts?.find(o => Math.abs(o.p.y - b.p.y) < 1.5 && Math.hypot(o.p.x - nx, o.p.z - nz) < o.r + b.r * .7); if (post) { const g = post.hit9?.(B, b); return slam(B, b, g || 'post', post); }
  const e = B.L.find(e => e !== b && clean(e) && Math.hypot(e.p.x - nx, e.p.z - nz) < e.r + b.r && Math.abs(e.p.y - b.p.y) < 1.3); if (e) return slam(B, b, 'foe', e);
  if (drop > 4) { b.kb = null; return; } b.p.x = nx; b.p.z = nz; if (drop > .5 && !b.fly) { b.p.y = y; b.fall9 = drop; b.fv9 = 0; b.kb = null; return; } b.p.y = y; const p = peril(B, b); if (p) { b.kb = null; p(B, b); }
}
// Whatever in a room hurts you hurts them as well. Each dungeon says what there is: m.peril9 = [(x, y, z) => what happens, or nothing]
export function peril(B, b) { for (const f of B.m.peril9 || []) { const q = f(b.p.x, b.p.y, b.p.z, b); if (q) return q; } return null; }
export function hurt(B, b, d) { b.hp -= d * dim(B, b); b.jolt = 1; if (b.hp <= 0) B.kill(b); }
function slam(B, b, what, e) {
  const K = b.kb, m = B.m, F = B.F, q = B.mid(b); b.kb = null; if (K.v < 3.2) return; sfx('boom2'); sfx(what === 'foe' ? 'thud' : 'rubble'); m.kick = Math.max(m.kick || 0, .6); for (let i = 0; i < 14; i++) m.dust.add(q.x, q.y - .4 + rnd() * .8, q.z, (rnd() - .5) * 2 - K.x, rnd() * 1.2, (rnd() - .5) * 2 - K.z, { life: 1, size: .14, size1: .6, c: [.46, .42, .36], a: .35, drag: 2 }); B.spark(q, 12, [5, 4, 2], 4);
  if (K.o.by !== 'foe') b.seen = m.t; const wl = 1 + .3 * m.K('wl1'); b.hp -= F.power(false) * .9 * wl * dim(B, b); b.jolt = 1; if (what === 'foe' && e) { e.jolt = 1; e.hp -= F.power(false) * .6 * wl * dim(B, e); if (e.hp <= 0) B.kill(e); else { if (weight(e) <= Math.max(1, K.k) && e.st !== 'dazed' && e.st !== 'snap') { e.mv = null; Mv.unfloor(B, e); e.v.gl?.scale.setScalar(0); rest(e, .8); } shake(B, e, .6); } }
  if (b.hp <= 0) return B.kill(b); if (b.st !== 'dazed') { rest(b, 1.5); open(B, b, 1.5, 1.5); } shake(B, b, 1); F.slamN = (F.slamN || 0) + 1; B.o.onSlam?.(b, what);
}

// ---------- the right answer, and what it opens ----------
// moves.js, right(): you did what helps. Each sign has a reward of its own
export function answered(B, b, v, ch) {
  const a = v?.caught ? 'guard' : v?.a || 'hit', F = B.F, m = B.m, w = m.w, q = B.mid(b), dx = b.p.x - w.pos.x, dz = b.p.z - w.pos.z, D = Math.hypot(dx, dz) || 1, jm = Kn.jam(m, b); if (b.st === 'dead') return;
  if (a === 'step') return paid(B, b, v); F.rested?.(12);
  if (a === 'back') { b.r9 = Math.max(b.r9 || 0, b.big ? 1.9 : 2.2); if (jm) b.r9 += jm; open(B, b, 1.1, (b.big ? 2.1 : 2.4) + jm, { hv: 1.5 }); shake(B, b, .5); sfx('thud'); first('back', `It’s stuck for a moment. That’s long enough for a heavy blow, or for a drink.`); return; }
  sfx('ring2'); sfx('thud'); B.cry?.(b); Mv.eyesOut(b); Mv.unfloor(B, b); b.v.gl?.scale.setScalar(0); B.spark(q, 30, [7, 6, 3.4], 5); B.wring?.(b); B.echo?.(b, B.o.heir?.('crane9') ? 1 : 0); B.o.onDaze?.(); m.kick = .5; spark(F); b.combo = 0; b.nx = null; b.mv = null; b.hold9 = null;
  if (a === 'hit') { b.hp -= F.power(ch) * (F.hv ? 1.7 : .95) * dim(B, b) * (1 + .15 * m.K('hcount')) * (ch ? 1 : Kn.deal(B, b, { fm: fam(F), hv: !!F.hv, know: Mv.edge(b.k) > 1, fit: SKIN[fam(F)]?.[skin(b)] || 1, D, reach: F.reach })); B.stop = m.t + .07; rally(F, .6); if (b.hp <= 0) return B.kill(b); rest(b, (b.big ? 1.2 : 1.05) + jm); fling(B, b, b.big ? 1.6 : 2.6, dx / D, dz / D, { by: 'you' }); open(B, b, 1.5, 1.3 + jm); if (!shake(B, b, 1)) first('star', 'You were quicker. It flies backwards, and your next blow counts for more.'); return; }
  // caught on your shield, or on a blow of your own
  b.hp -= F.power(false) * .35 * dim(B, b); if (b.hp <= 0) return B.kill(b); rest(b, (b.big ? 1.35 : 1.6) + jm); open(B, b, 2.5, 1.6 + jm, { once: 1 }); if (m.K('sd3') && v?.caught) F.ct9 = m.t + 4; b.ctN = (b.ctN || 0) + 1; const n = b.big ? 4 : weight(b) > 1 ? 3 : 2; if (b.ctN >= n && !b.broke9 && v.id) broke(B, b, v.id); if (!shake(B, b, 1.25)) first('ring', 'You caught it, and its arm is flung open. Strike back now: that one blow counts for more than two.');
}
// It has hit your shield once too often
function broke(B, b, id) { b.broke9 = id; const T = Mv.MV[b.k] || {}, left = Object.keys(T).filter(k => k !== id && T[k].r && T[k].r[0] < 2.5).length; if (b.D?.broke) b.D.broke(B, b, id); else if (!b.big) { if (left) (b.cd ||= {})[id] = 1e9; b.hit *= .8; } sfx('crack'); sfx('snap2'); sfx('shatter'); B.spark(B.mid(b), 30, [6, 6, 7], 6); first('broke', 'Something on it has broken. It can’t do that blow any more.'); }
// A step that came at the right moment. Early is safe and nothing more
function paid(B, b, v) { if (v.paid || v.sq === undefined) return; v.paid = 1; const F = B.F, q = v.sq || 0, t = B.m.t; if (q && FAR.includes(v.M?.sh)) { F.rested?.(10); if (q > 1) spark(F); return; } if (!q) { F.rested?.(4); first('early', 'That was safe. The later you step aside, the more it gets you: wait until the blow is nearly there.', '', 7500); return; } const jm = Kn.jam(B.m, b); b.r9 = Math.max(b.r9 || 0, (q > 1 ? .55 : .3) + jm); if (q > 1) { B.slow = Math.max(B.slow || 0, t + .32); spark(F); sfx('glint'); sfx('swish'); open(B, b, 2, 1.9 + jm); shake(B, b, 1); F.rested?.(14); first('last', 'At the very last moment! You’re behind it now, and your next blow counts twice.'); } else { open(B, b, 1.6, 1.7 + jm); shake(B, b, .6); F.rested?.(10); first('late', 'Well timed. You’re right beside it, and your next blow counts for more.'); } }
// While a blow is coming down: if it has just gone past you, you don't have to wait until it has finished
export function passing(B, b) { const v = b.mv; if (!v || v.a !== 'step' || !v.step || v.paid || v.hurt || !b.hitDone) return; const sh = v.M?.sh; if (sh === 'flurry' || sh === 'cone') return; paid(B, b, v); }

// ---------- what you hit ----------
const SKIN = { // how each kind of weapon gets on with what's on the outside
  quick: { soft: 1.25, shell: .8, plate: .8, wood: .9, stone: .75, cloth: 1.2 }, sword: { soft: 1.1, shell: .9, plate: .9, wood: 1, stone: .8, cloth: 1.1 }, sabre: { soft: 1.2, shell: 1, plate: .85, wood: 1, stone: .8, cloth: 1.2 }, thrust: { soft: 1.1, shell: 1, plate: 1.15, wood: .85, stone: .8, cloth: .85 }, axe: { soft: 1.05, shell: 1.1, plate: .95, wood: 1.3, stone: .9, cloth: 1 }, blunt: { soft: .9, shell: 1.3, plate: 1.2, wood: 1, stone: 1.3, cloth: .75 }, long: { soft: 1.1, shell: .95, plate: 1, wood: 1.05, stone: .85, cloth: 1.15 }, pick: { stone: 1.2, shell: 1.1 }, bow: { soft: 1.1, cloth: .9, stone: .8 },
};
export const skin = b => b.D?.skin || (b.flesh || b.sea ? 'soft' : b.wood ? 'wood' : b.tall || b.k === 'lamp' ? 'plate' : b.D?.mat === 'iron' ? 'plate' : b.k === 'mimic' ? 'wood' : 'soft');
// Your blow has landed. Gives back part of what the last hit took
export function rally(F, k) { if (!(F.pale > .3)) return; const v = Math.min(F.pale, (F.pale * k + F.max * .006) * (1 + .2 * F.m.K('pa1'))); F.pale -= v; F.hp = Math.min(F.max, F.hp + v); F.palT = Math.max(F.palT || 0, F.m.t + 1); }
export function hit(B, h, ch) {
  const m = B.m, F = B.F, t = m.t, b = h.b, q = B.mid(b), H = k => B.o.heir?.(k), w = m.w; F.last = Math.max(F.last, t - 3); F.foe = b; b.seen = t; const calm = h.calm || CALM.includes(b.st); if (b.st === 'hide' || b.st === 'roam' || b.st === 'stand') { B.wake(b); if (!ch) b.st0 = 1; }
  if (b.st === 'wind' && b.t > b.tell0 && Mv.answer(b) === 'hit') { if (ch || b.mv.busyN !== F.blN) { if (!ch && H('hands')) { b.burn = 3; b.burnV = F.power(false) * .6 / 12; } if (!ch) F.lnd = 1; Mv.right(B, b, b.mv, ch); if (!ch) { F.flashed(); F.onHit?.(b); } return; } first('busy', 'You were already swinging when the star lit up, so your blow doesn’t stop it. Wait for the star, and then strike.', '', 7000); }
  if (F.hv && !ch) Kn.crack(B, b); const dz = b.st === 'dazed', O = dz ? null : opening(B, b), W = ch ? null : F.W, R = F.R, hv = !!F.hv && !ch, fm = ch ? 'pick' : fam(F), back = Math.cos(Math.atan2(w.pos.x - b.p.x, w.pos.z - b.p.z) - b.yaw) < -.3, hard = dz || O || b.split9 ? 0 : b.st === 'rest' && b.hard ? (1 + b.hard) / 2 : b.hard || 0, ms = hv && F.mst; let k = dz ? 1.7 : O ? O.k * (hv ? O.hv : 1) : 1;
  if (hard) k *= Math.min(.95, Kn.shell(m, fm, hard) * (W?.shell || 1) * (hv ? 1.3 * (R?.sh || 1) : 1)); if (!ch && !dz && !calm && back) k *= fm === 'quick' ? 1.6 : 1.2; if (calm && !ch && !H('dusk')) k *= b.big ? 1.6 : 3; k *= (SKIN[fm]?.[skin(b)] || 1) * (dz ? 1 + .06 * m.K('finish') : 1) * (ch ? 1 : F.hk || 1) * (dz && hv && b.fresh ? 1.5 * (R?.op || 1) * (1 + .15 * m.K('bopen')) : 1) * Mv.edge(b.k) * dim(B, b) * (b.sour ? kit9.sour(b) : 1) * (ch ? 1 : pairs(b, t, W)) * (ch ? 1 : m.r9?.hit?.(b, hv) ?? 1) * (ch ? 1 : Kn.deal(B, b, { fm, hv, back: back && !dz, calm, ms, know: Mv.edge(b.k) > 1, fit: SKIN[fm]?.[skin(b)] || 1, D: Math.hypot(b.p.x - w.pos.x, b.p.z - w.pos.z), reach: F.reach })); const grd9 = b.big && !dz && !O && !calm && b.st !== 'rest' ? b.D?.semi ? .7 : .6 : 1; if (grd9 < 1 && !ch) { k *= grd9; if ((b.gdN = (b.gdN || 0) + 1) === 8) first('gd', 'The big ones are always on their guard. Whatever you do to them counts for far more while they’re getting over a blow of their own, or after you’ve answered one.', '', 9000); } const dmg = F.power(ch) * k * (.9 + rnd() * .2) * B.trick(b, ch, calm) * (ch ? 1 : B.own9(b)), big = dz && b.fresh || O && !O.n || calm;
  b.hp -= dmg; B.hitAt = t; if (!ch) rally(F, dz || O ? .8 : hv ? .4 : b.st === 'rest' ? .2 : .1); if (hv) { sfx('boom2'); B.stop = t + .06; } if (!ch && big) { B.stop = t + .1; sfx('snap2'); B.spark(q, 26, calm ? [3, 5, 7] : [7, 5, 2], 6); } if (dz && hv && b.fresh) { b.fresh = 0; B.stop = t + .12; m.shake = Math.max(m.shake || 0, .22); } if (calm && !ch && !b.big) first('calm', 'It never saw you coming. A first blow like that counts three times. Cover your lamp, and they notice you later.'); if (O) { O.n++; if (O.once) b.op9 = null; else O.k = 1 + (O.k - 1) * .35; }
  if (hv) { Mv.around(B, b, dmg); if (ms) master(B, b, dmg, ms); } else if (!ch && R?.ar && !R.all) sweep(B, b, dmg * .5, R.ar, .25); // the long ones catch whoever stands beside it even with a light blow
  if (!ch) { F.lnd = 1; F.onHit?.(b); F.landed?.(); const H9 = F.hab; if (H9) H9.swing = Math.min(9, H9.swing + 1); } if (!ch && (F.edge > t || H('hands'))) { b.burn = 3; b.burnV = dmg / (F.edge > t ? 8 : 12); } if (!ch) kit9.oil?.(F, b, dmg); b.jolt = 1;
  const soft = !hard; sfx(b.flesh ? 'squelch' : b.wood ? soft ? 'chop' : 'knock' : b.iron ? soft ? 'anvil' : 'shell' : soft ? 'thud' : 'shell', b.wood ? .9 : .5); m.kick = Math.max(m.kick || 0, soft ? .4 : .55); B.spark(q, soft ? 12 : 7, b.sea ? [.35, 1.5, 1.6] : b.flesh ? [.9, .05, .05] : soft ? [1.6, .9, .5] : [6, 4, 1.6]); m.dust.add(q.x, q.y, q.z, 0, .4, 0, { life: .7, size: .12, size1: .5, c: [.4, .36, .3], a: .2, drag: 2 }); if (b.hp <= 0) return B.kill(b); if (!ch) Kn.landed(B, b, { fm, hv }, { clean, shake });
  if (!dz && !ch) { const wt = weight(b), dx = b.p.x - w.pos.x, dz9 = b.p.z - w.pos.z, l = Math.hypot(dx, dz9) || 1; if (!b.kb && wt < 2 && b.st !== 'snap') fling(B, b, hv ? .8 : .16, dx / l, dz9 / l, { by: 'you' }); if (hv && wt < 2 && (b.st === 'circle' || b.st === 'rise' || b.st === 'wind' && b.t < b.tell0 && !b.hold9)) { b.mv = null; Mv.unfloor(B, b); b.v.gl?.scale.setScalar(0); b.combo = 0; rest(b, .6); } shake(B, b, (hv ? .32 * (R?.sg || 1) : .07 * (R?.sg || 1)) * (W?.stun || 1) * (m.K('both14') ? 1.2 : 1) * (O ? 1.5 : 1) * Kn.tips(m, fm)); }
  if (hard && !m.o.quiet && !B.told) { B.told = 1; toast(b.hide || 'Most of that is stopped. Find out what opens it, or hit it from another side.', '', 6500); }
}
// Everybody else in front of you
function sweep(B, b, dmg, r, cos) { const U = B.m.w.pos, y = B.m.w.yaw; for (const e of B.L) { if (e === b || !clean(e)) continue; const x = e.p.x - U.x, z = e.p.z - U.z, l = Math.hypot(x, z); if (l > r + e.r || Math.abs(e.p.y - U.y) > 1.6 || l > .6 && (-Math.sin(y) * x - Math.cos(y) * z) / l < cos) continue; e.seen = B.m.t; B.spark(B.mid(e), 8, [6, 4, 1.6], 4); hurt(B, e, dmg); } }

// ---------- three sparks and a heavy blow ----------
export const MS = { quick: ['Three cuts', 'Three cuts, one right after the other.'], sword: ['The wide cut', 'Cuts everybody in front of you, and throws them back.'], sabre: ['Straight through', 'You cut right through it, and stand behind it afterwards.'], thrust: ['The long thrust', 'Reaches much further, and pins it where it stands.'], axe: ['The splitter', 'Goes through any shell or shield, and it stays broken.'], blunt: ['The hammer fall', 'Shakes the floor. Everybody round you is thrown back.'], long: ['The full circle', 'Hits everybody round you.'], pick: ['The splitter', 'Goes through any shell or shield, and it stays broken.'], bow: ['The heavy shot', 'The next shot hits far harder.'] };
function master(B, b, dmg, f) {
  const m = B.m, F = B.F, w = m.w, t = m.t, L = B.L.filter(e => clean(e)), at = e => Math.hypot(e.p.x - w.pos.x, e.p.z - w.pos.z), away = (e, d) => { const x = e.p.x - w.pos.x, z = e.p.z - w.pos.z, l = Math.hypot(x, z) || 1; fling(B, e, d, x / l, z / l, { by: 'you' }); }; F.sp = 0; F.mst = 0; if (m.K('stcap')) Kn.around(B, .5, 3, 8); sfx('quest'); sfx('boom2'); B.stop = t + .14; m.shake = Math.max(m.shake || 0, .3); for (let i = 0; i < 40; i++) { const a = i / 40 * 6.283; m.sparks.add(b.p.x + Math.cos(a) * .3, b.p.y + 1, b.p.z + Math.sin(a) * .3, Math.cos(a) * 5, 1.5, Math.sin(a) * 5, { life: .7, size: .026, c: [8, 6, 2.4] }); }
  if (f === 'quick') { for (let i = 1; i < 4; i++) setTimeout(() => { if (b.hp > 0 && !b.gone && b.st !== 'dead') { sfx('swish'); sfx('squelch', .4); B.spark(B.mid(b), 14, [7, 5, 2.4], 5); hurt(B, b, dmg * .34); } }, i * 75); }
  else if (f === 'sword') { sweep(B, b, dmg * .8, 3.2, .1); for (const e of L) if (at(e) < 3.4) { away(e, 2); if (weight(e) < 3 && e.st !== 'dazed') { e.mv = null; Mv.unfloor(B, e); rest(e, .9); } } }
  else if (f === 'sabre') { const x = b.p.x - w.pos.x, z = b.p.z - w.pos.z, l = Math.hypot(x, z) || 1; F.dash = { x: x / l * 13, z: z / l * 13, t: .24, on: 1, was: L, thru: 1 }; F.safe = Math.max(F.safe, t + .5); open(B, b, 1.6, 2); }
  else if (f === 'thrust') { if (b.st !== 'dazed') { b.mv = null; Mv.unfloor(B, b); rest(b, b.big ? 1.6 : 2.6); } open(B, b, 1.4, 2.4); }
  else if (f === 'axe' || f === 'pick') { b.split9 = 1; b.D?.split?.(B, b); hurt(B, b, dmg * .35); sfx('crack'); sfx('shatter'); }
  else if (f === 'blunt') { for (const e of L) if (at(e) < 3.6) { away(e, 2.6); shake(B, e, 2); if (e !== b) hurt(B, e, dmg * .4); } m.kick = 1.4; sfx('rubble'); }
  else if (f === 'long') { for (const e of L) if (e !== b && at(e) < 3.7) { hurt(B, e, dmg * .85); away(e, 1.5); } }
  B.o.onMaster?.(f);
}

// ---------- who may strike now ----------
const seen = (w, b, k = .6) => { const dx = b.p.x - w.pos.x, dz = b.p.z - w.pos.z, l = Math.hypot(dx, dz) || 1; return (-Math.sin(w.yaw) * dx - Math.cos(w.yaw) * dz) / l > k; }, busy = b => b.st === 'wind' || b.st === 'snap' || b.st === 'charge' || b.st === 'own';
export const many = B => { const P = B.m.hall, f = P.floor || 1, n = P.floors || 5; return Math.max(1, (f <= n * .45 ? 2 : 3) + lv().more); };
export function may(B, b) {
  const F = B.F, m = B.m, t = m.t, w = m.w; if (F.out || b.no9 > t) return false; if (b.big) return t - F.last > .25; if (B.hush9 > t) return false; const pack = b.D?.pack || b.D?.swarm || B.all9 > t; let n = 0, out = 0; for (const e of B.L) { if (e === b || e.gone || !busy(e) || e.p.distanceTo(w.pos) > 15) continue; n++; if (!seen(w, e)) out++; if (e.st === 'wind' && e.t < (pack ? .18 : .34) && !e.big) return false; } // never two in the same moment
  return n < many(B) + (pack ? 1 : 0) && !(out && !seen(w, b)) && t - F.last > (pack ? .35 : .55);
}
// Nobody stands in a queue: each of them looks for a side of its own, and whoever has to wait keeps a step further off
export function spread(B, b, R) { if (b.big) return R; const w = B.m.w.pos, a = Math.atan2(b.p.x - w.x, b.p.z - w.z); let d = 9, n = 0; for (const e of B.L) { if (e === b || !clean(e) || e.fly || e.p.distanceTo(w) > 8) continue; n++; const q = ang(Math.atan2(e.p.x - w.x, e.p.z - w.z) - a); if (Math.abs(q) < Math.abs(d)) d = q; } if (n && Math.abs(d) < 1 && B.m.t > (b.sdT || 0)) b.side = d > 0 ? 1 : -1; return n && b.t < b.wait + .2 && !b.D?.keen ? R + .7 : R; }
// One of them has seen you, and tells the others in the room
export function alarm(B, b) { if (b.big || b.D?.mute) return; const t = B.m.t; for (const e of B.L) if (e !== b && !e.gone && !e.big && (e.st === 'stand' || e.st === 'roam') && !e.calm9 && !e.deaf9 && e.R === b.R && e.p.distanceTo(b.p) < 9) (B.late9 ||= []).push([t + .2 + rnd() * .7, e]); }

// ---------- blows that wait, and blows that never come ----------
// D.bluff: how often it only pretends. M.hb [from, to]: how long it can hold a blow back. It comes down when you move, or when it's tired of waiting
export function begun(B, b, M, quick) { b.hold9 = M.hb && !quick ? { t: 0, max: lerp(M.hb[0], M.hb[1], rnd()), at: B.m.t, rel: 0 } : null; const k = Mv.know(b.k, b.mv?.id), met = k[0] + k[1] > 0; b.bluff9 = !quick && met && !b.again9 && rnd() < (b.D?.bluff ?? (b.tall && !b.big ? .1 : 0)) * (lv().sign > 1 ? .4 : 1) ? 1 : 0; b.again9 = 0; }
export function waiting(B, b, dt) {
  const H = b.hold9, F = B.F, t = B.m.t; if (H && !H.rel && b.t >= b.tell0 - .02) { H.t += dt; b.t = b.tell0 - .02; b.jolt = Math.max(b.jolt || 0, .12); if (!H.go && (F.step0 > H.at + b.tell0 * .5 || F.block && F.blockT > H.at + .1)) H.go = t + (F.block ? .12 : .32); /* a shield that goes up tempts it. So does a step */ if (H.t > H.max || H.go && t > H.go) { H.rel = 1; if (b.mv) b.mv.step = 0; } return; }
  if (b.bluff9 && b.t >= b.tell0 - .03) { b.bluff9 = 0; b.again9 = 1; b.mv = null; Mv.unfloor(B, b); b.st = 'circle'; b.t = 0; b.wait = .1 + rnd() * .3; b.v.gl?.scale.setScalar(0); b.combo = 0; }
}
export const quick9 = b => b.again9 ? .72 : 0;
// What they have noticed about you: 0 to 1
export function habit(F, k) { const H = F.hab; return !H ? 0 : k === 'side' ? clamp((H.side - 1) / 2) : k === 'swing' ? clamp((H.swing - 3) / 4) : k === 'block' ? clamp(H.block / 2.2) : k === 'drink' ? F.drink > F.m.t ? 1 : 0 : k === 'far' ? clamp(H.far / 4) : 0; }

// ---------- what a blow does to you ----------
const HARM = { hit: .95, guard: 1.05, step: 1.5, back: 1.55 };
export const harm = (F, mv) => (HARM[mv?.a] || 1) * lv().harm;
export const most = F => F.max * .45;
export function took(F, d, an, b) {
  const t = F.m.t, A = F.arm, red = an === 'step' || an === 'back'; F.pale = Math.min(F.max - F.hp, (F.pale || 0) * .5 + d * clamp(.5 + (A?.less || 0) * .35, .5, .66)); F.palT = t + 3.6; buzz(red ? 45 : 22);
  if (red && F.sp > 0 && !F.m.K('sk1')) { F.sp--; sfx('snuff', .5); } if (red && F.mend && F.mend.t < 0) { F.mend = null; F.drink = 0; F.sips++; sfx('glint', .3); first('sip', 'The blow has knocked the flask away from your mouth. Nothing is spilt, but you have to drink again. Wait for a better moment.', 'bad', 7000); }
  if (b) arc(F, b.p, red ? 'red' : 'pain', .7);
}
// The catch: a shield that goes up and down all the time doesn't catch anything
export const raised = (F, t) => t - (F.blkOff ?? -9) < .42 ? t - .31 : t;

// ---------- a sign that you can't see ----------
let AR = null; const SIG = { hit: '#ffd65c', guard: '#ffffff', step: '#ff4a38', back: '#b070ff', red: '#ff3a2c', pain: '#ffb09a' };
function arc(F, p, kind, s) { if (!AR) { AR = [0, 1, 2].map(() => { const e = el('div', 'arc9'); document.getElementById('ui')?.before(e); return { e, until: 0, p: null }; }); } const t = F.m.t, A = AR.find(a => a.until <= t) || AR.sort((a, b) => a.until - b.until)[0]; A.p = p; A.until = t + s; A.s = s; A.e.style.setProperty('--c', SIG[kind] || '#fff'); A.m = F.m; }
function arcs(F) { if (!AR) return; const w = F.m.w, t = F.m.t; for (const A of AR) { const on = A.until > t && A.m === F.m && !F.out; if (!on) { if (A.v) { A.v = 0; A.e.style.opacity = 0; } continue; } const a = ang(Math.atan2(-(A.p.x - w.pos.x), -(A.p.z - w.pos.z)) - w.yaw); A.v = 1; A.e.style.opacity = clamp((A.until - t) / .25).toFixed(2); A.e.style.transform = `translate(-50%,-50%) rotate(${(-a * 57.296).toFixed(1)}deg)`; } }
export const hint = (B, b) => { arc(B.F, b.p, 'red', .9); sfxAt('glint', clamp(-Math.sin(ang(Math.atan2(-(b.p.x - B.m.w.pos.x), -(b.p.z - B.m.w.pos.z)) - B.m.w.yaw)) * 1.1, -1, 1)); buzz(30); }; // somebody has just jumped out at you
export const buzz = ms => { if (!input.touch || Mv.opt.set().buzz === 0) return; try { navigator.vibrate?.(ms); } catch { } };
// A sign has just lit up: if it's out of sight, you get told where
export function warn(B, b) { const w = B.m.w, F = B.F, v = b.mv; if (v) v.busyN = !B.m.did && B.m.sw < .6 && !F.heavy?.on && !F.W?.bow ? (F.blN || 0) + 1 : 0; if (!threat(b, w.pos) && !b.big) return; const a = ang(Math.atan2(-(b.p.x - w.pos.x), -(b.p.z - w.pos.z)) - w.yaw); if (Math.abs(a) < .72) return; arc(F, b.p, v?.a || 'hit', Math.max(.5, b.tell1 - b.t + .25)); sfxAt('glint', clamp(-Math.sin(a) * 1.1, -1, 1)); buzz(16); }

// ---------- how soon they notice you ----------
// With your lamp covered they see you later, and when you run they hear you sooner. ear: from this near they notice you even from behind
export const notice = m => (m.off ? m.K('p_lamp') ? .35 : .55 : 1) * (Math.hypot(m.w.vel.x, m.w.vel.z) > m.w.speed * 1.15 ? 1.2 : 1);
export const ear = m => { const v = Math.hypot(m.w.vel.x, m.w.vel.z); return (v > m.w.speed * 1.15 ? 4.4 : v > .6 ? 2.5 : 1.4) * (m.off ? m.K('p_lamp') ? .45 : .8 : 1); };
// Somebody behind a pillar can't be hit by what's in the air
export const behind = (m, p) => m.rooms.some(q => q.pil?.length && Math.abs(p.x - q.x) < q.hx + .5 && Math.abs(p.z - q.z) < q.hz + .5 && p.y > q.y - .5 && p.y < q.y + q.h && q.pil.some(([x, z]) => Math.hypot(x - p.x, z - p.z) < .34));
// Runs into something of its own accord, or something falls on it
export function knocked(B, b, t, msg) { b.held9 = 0; b.kb = null; if (b.big && B.m.t < (b.firm || 0)) { b.mv = null; Mv.unfloor(B, b); b.v.gl?.scale.setScalar(0); rest(b, 1.7); open(B, b, 1.5, 1.7); sfx('boom2'); sfx('thud'); B.m.kick = Math.max(B.m.kick || 0, .6); return; } down(B, b, t); if (msg) toast(msg, 'good', 4200); }
// It ran into a wall or a pillar: that hurts it far more than you could
export const bump = (B, b) => { const q = B.mid(b), m = B.m; sfx('boom2'); sfx('rubble'); m.kick = Math.max(m.kick || 0, .6); B.spark(q, 14, [5, 4, 2], 4); if (b.mv) b.mv.wall = 1; b.r9 = Math.max(b.r9 || 0, .8); open(B, b, 1.5, 2.2); hurt(B, b, B.F.power(false) * .8); if (b.hp > 0) { if (b.D?.bumped) b.D.bumped(B, b); else shake(B, b, b.big ? 1 : 1.5); } };
// On to the next blow, and you had the right answer to the one before
export const chain = (B, b, v) => { if (v.a === 'step') paid(B, b, v); else shake(B, b, .5); };
// On a computer your view turns along when you step round somebody, as long as you don't pull it somewhere else. On a phone it does that anyway
export function assist(F, dt) { const A = F.as9; if (!A) return; const w = F.m.w; if (F.m.t > A.until || !clean(A.b) || !input.touch && Math.abs(input.dx) > 14) { F.as9 = null; return; } if (F.lock === A.b) return; w.yaw += ang(Math.atan2(-(A.b.p.x - w.pos.x), -(A.b.p.z - w.pos.z)) - w.yaw) * (1 - Math.exp(-dt * 6.5)); }
// How long a sign stays. Nobody gets a star for free by hammering away any more, so it stays a little longer
export const sign = M => lv().sign * (M?.a === 'hit' ? 1.15 : 1);

// ---------- every moment ----------
export function tick(B, dt) {
  const F = B.F, m = B.m, t = m.t; if (B.late9?.length) B.late9 = B.late9.filter(q => { if (t < q[0]) return true; const e = q[1]; if (!e.gone && (e.st === 'stand' || e.st === 'roam')) { e.echo9 = 1; B.wake(e); } return false; });
  for (const b of B.L) { if (b.gone) continue; if (b.kb) flung(B, b, dt); if (b.fall9 > 0) { b.fv9 += 15 * dt; b.fall9 = Math.max(0, b.fall9 - b.fv9 * dt); b.hop = b.fall9; if (!b.fall9) { b.kb = { x: 0, z: 0, v: 5, t: 0, o: {}, k: weight(b) }; slam(B, b, 'drop'); } } if (b.bal > 0 && t - (b.balT || 0) > 4 && b.st !== 'dazed') b.bal = Math.max(0, b.bal - dt * .3); b.balN = need(b); if (b.r9 && b.st === 'rest') { b.restT += b.r9; b.r9 = 0; if (b.op9) b.op9.until = Math.max(b.op9.until, t + Math.min(b.restT, 2.4) * .85); } if (b.hp > 0 && opening(B, b) && rnd() < dt * 34) { const q = B.mid(b), a = rnd() * 6.283, r = b.r * .9; m.sparks.add(q.x + Math.cos(a) * r, q.y + (rnd() - .4) * .9 * (b.s || 1), q.z + Math.sin(a) * r, 0, .5, 0, { life: .45, size: .022, c: [7, 5.4, 1.8] }); } }
  const H = F.hab ||= { block: 0, side: 0, sg: 0, swing: 0, drink: 0, far: 0 }, e = Math.exp(-dt / 6); H.swing *= Math.exp(-dt / 2.2); H.side *= e; H.block = F.block ? Math.min(4, H.block + dt) : H.block * Math.exp(-dt / 1.6); H.far = F.near && F.close > 5.5 ? Math.min(6, H.far + dt) : H.far * e;
  if (F.pale > 0) { if (t > F.palT) F.pale = Math.max(0, F.pale - dt * F.max * .22); F.pale = Math.min(F.pale, F.max - F.hp); } arcs(F);
}
export function leave() { if (AR) for (const A of AR) { A.until = 0; A.v = 0; A.e.style.opacity = 0; } }
Object.assign(Mv.C9, { sign, warn, chain, answered, shake, fam, bump }); void damp; void V3;
