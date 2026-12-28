// When two schools meet: a spell leaves a trace on whatever it hits, for a few seconds. If a spell of another school hits it then, something happens that neither of them does alone.
// Fifteen pairs, found by trying. What you have found is in S.mg.pr, and the notebook shows it.
import { V3, TAU } from './core.js';
import { S, changed } from './state.js';
import { sk } from './skills.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';

const ORD = ['ember', 'dawn', 'root', 'tide', 'moon', 'storm'], T = c => c.t || 0, boss = b => b.k === 'king' || b.boss || b.big, planted = b => b.k === 'root' || b.fixed;
export const pairKey = (a, b) => ORD.indexOf(a) < ORD.indexOf(b) ? `${a}+${b}` : `${b}+${a}`;
// n: what the notebook calls it, d: what it says about it, s: what you read when you see it for the first time
export const PAIRS = {
  'ember+dawn': { n: 'Wildfire', d: 'Light carries the fire along. Everybody who stands close by begins to burn as well.', s: 'The light has taken the fire along, and now the others are burning, too.' },
  'ember+root': { n: 'Dry wood', d: 'Roots are the best thing that can happen to a fire. It burns twice as hot, and for twice as long.', s: 'The roots catch fire at once. That burns twice as hot!' },
  'ember+tide': { n: 'Steam', d: 'Fire and water make a cloud of steam. Nobody in it can see anything for a while.', s: 'There’s a loud hiss, and everything disappears in a cloud of steam.' },
  'ember+moon': { n: 'All at once', d: 'The moon makes time go faster for a flame. It burns down in a moment, and all of the harm is done at once.', s: 'The flames race over it. It has burned down in a single moment.' },
  'ember+storm': { n: 'Thunderclap', d: 'Fire and lightning in the same place. You should be standing somewhere else.', s: 'There’s a bang, and it throws everybody apart.' },
  'dawn+root': { n: 'Spring', d: 'Where the light falls on a root, something begins to grow. It does you good, too.', s: 'Small white flowers open on the roots, and your wounds hurt a little less.' },
  'dawn+tide': { n: 'Rainbow', d: 'Every drop of water in the air becomes a small lamp. They’re dazzled, and they forget to look after themselves.', s: 'Every drop in the air lights up in a different colour. It doesn’t know where to look any more.' },
  'dawn+moon': { n: 'Its own shadow', d: 'It sees its own shadow for the first time, is frightened, and hits out at it. Nobody can miss a shadow without hitting a wall.', s: 'It has seen its own shadow, and it hits out at it with all its strength.' },
  'dawn+storm': { n: 'Sheet lightning', d: 'The lightning finds its way along the light and jumps to two more of them.', s: 'The lightning runs along the light and jumps to the next ones.' },
  'root+tide': { n: 'Thirst', d: 'Roots that get water grow quickly. They hold everything that stands nearby.', s: 'The roots drink, and suddenly they’re everywhere.' },
  'root+moon': { n: 'Statue', d: 'It turns to stone for a few seconds. It isn’t hard stone, though, and every blow does more harm.', s: 'It has turned grey and stiff, like a statue. The stone looks brittle.' },
  'root+storm': { n: 'Struck tree', d: 'Lightning loves everything that has roots. It strikes with double strength.', s: 'The lightning goes into the roots and comes back up. That was twice as strong!' },
  'tide+moon': { n: 'Frozen through', d: 'It freezes from the inside. The next blow with your weapon breaks the ice, and most of what’s in it.', s: 'It’s frozen through and through. Hit it now!' },
  'tide+storm': { n: 'Wet feet', d: 'Water carries lightning to everybody who’s standing in it.', s: 'The lightning runs through the water to all the others.' },
  'moon+storm': { n: 'Two gusts', d: 'The wind blows, and then the same wind blows again. It flies twice as far.', s: 'The wind has caught it, and then the same wind catches it a second time.' },
};
export const found = () => Object.keys(PAIRS).filter(k => S.mg?.pr?.[k]);

let H = null; export const wirePairs = h => { H = h; }; // from cast5.js: arc(c, a, b, wait), roots(c, b, s), shove(c, b, x, z, v), gain(n), pop(c, p, element, element, r)
const strong = () => 1 + .25 * sk('mansw');
export function harm(c, b, n) { const B = c.beasts; if (b.gone || b.hp <= 0) return; if (b.st === 'hide' || b.st === 'roam') B.wake(b); b.hp -= n * 1.3 /* moves.js, MORE */ * (b.dim ?? 1) * weak(b, T(c)) * (boss(b) ? .8 : 1); b.jolt = 1; if (b.hp <= 0) { B.kill(b); H.gain(5); } }
// How much more a creature takes at the moment. Blows with a weapon also break the ice
export const weak = (b, t) => b.frail > t ? 1.3 : 1;
export function blow(b, t, W) { let k = weak(b, t); if (b.iced > t) { b.iced = 0; b.cold = 0; k *= boss(b) ? 1.7 : 2.5; sfx('shatter'); } else if (b.cold > t && W?.stun > 1) k *= 1.25; /* a hammer on something that's cold and stiff */ return k; }

const near = (c, b, r) => { const B = c.beasts, m = B.mid(b); return B.L.filter(q => q !== b && H.foe(q) && q.st !== 'hide' && B.mid(q).distanceTo(m) < r); };
const puff = (c, p, n, r, k, a) => { for (let i = 0; i < n; i++) { const q = Math.random() * TAU, s = Math.random() * r; c.dust?.add(p.x + Math.cos(q) * s, p.y - .4 + Math.random() * .9, p.z + Math.sin(q) * s, Math.cos(q) * .5, .3 + Math.random() * .7, Math.sin(q) * .5, { life: 1.3 + Math.random() * .8, size: .22, size1: 1.0, c: k, a, drag: 1.4, fadeIn: .1 }); } };
const stars = (c, p, n, v, k, o = {}) => { for (let i = 0; i < n; i++) c.sparks?.add(p.x, p.y, p.z, (Math.random() - .5) * v, Math.random() * v * .8, (Math.random() - .5) * v, { life: .5 + Math.random() * .4, size: .016, c: typeof k === 'function' ? k(i) : k, grav: 4, ...o }); };
const still = (c, b, s) => { if (planted(b)) return; if (boss(b)) { b.cold = Math.max(b.cold || 0, T(c) + s); b.ck = Math.max(b.ck || 0, .5); return; } b.st = 'rest'; b.t = 0; b.restT = s; };
const stiff = (c, b, s, k) => { if (planted(b)) return; b.cold = T(c) + s; b.ck = boss(b) ? k : 1; };
const DO = {
  'ember+dawn'(c, b, p) { const m = c.beasts.mid(b); for (const q of near(c, b, 5.5)) { q.burnV = Math.max(q.burn > 0 ? q.burnV : 0, p * .13); q.burn = 4; stars(c, c.beasts.mid(q), 14, 3, [8, 3.2, .7]); } b.burn = Math.max(b.burn || 0, 4); b.burnV = Math.max(b.burnV || 0, p * .13); stars(c, m, 26, 6, [8, 4.4, 1.2]); sfx('ignite'); sfx('burst', .5); },
  'ember+root'(c, b, p) { b.burnV = Math.max(b.burnV || 0, p * .10) * 2; b.burn = 6; const m = c.beasts.mid(b); stars(c, m, 34, 4, [8, 3, .5], { grav: -1 }); sfx('ignite'); sfx('burst', .7); },
  'ember+tide'(c, b) { const m = c.beasts.mid(b); puff(c, m, 46, 2.6, [.86, .88, .90], .34); sfx('hiss'); for (const q of [b, ...near(c, b, 4.5)]) still(c, q, 2.4 * strong()); },
  'ember+moon'(c, b, p) { const n = (b.burnV || 0) * Math.max(0, b.burn || 0) * 1.5 + p * .45; b.burn = 0; stars(c, c.beasts.mid(b), 40, 6, [9, 6, 3], { life: .35 }); sfx('burst'); sfx('tick'); harm(c, b, n); },
  'ember+storm'(c, b, p) { const m = c.beasts.mid(b).clone(); stars(c, m, 50, 9, [9, 5, 2]); puff(c, m, 16, 1, [.30, .27, .24], .4); sfx('boom2'); sfx('burst'); if (c.kick !== undefined) c.kick = Math.max(c.kick, .5); for (const q of near(c, b, 3.4)) { harm(c, q, p * .6); const v = q.p.clone().sub(b.p), l = Math.hypot(v.x, v.z) || 1; if (!planted(q)) H.shove(c, q, v.x / l, v.z / l, boss(q) ? 3 : 8); } harm(c, b, p * .75); },
  'dawn+root'(c, b, p) { const F = c.beasts.F, m = c.beasts.mid(b), C = c.camera.position; F.heal(F.max * .07 * strong()); stars(c, m, 26, 3, i => i % 3 ? [2.2, 3.4, 1.2] : [4, 4, 3.4], { grav: -.6, life: 1.1 }); for (let i = 0; i < 18; i++) { const a = Math.random() * TAU; c.sparks?.add(C.x + Math.cos(a) * .6, C.y - 1 + Math.random() * .4, C.z + Math.sin(a) * .6, 0, .6, 0, { life: 1, size: .011, c: [2, 3.6, 1.4] }); } sfx('leaf'); sfx('glint'); void p; },
  'dawn+tide'(c, b) { const m = c.beasts.mid(b), C = [[5, 1, 1], [5, 3, .6], [4, 4.4, .8], [.9, 4.4, 1.2], [.8, 2, 5], [3, 1, 5]]; stars(c, m, 60, 4, i => C[i % 6], { life: 1.2, grav: .8 }); sfx('glint'); sfx('ring2', .4); still(c, b, 2.6); b.frail = T(c) + 5 * strong(); },
  'dawn+moon'(c, b, p) { const m = c.beasts.mid(b); puff(c, m, 14, .7, [.05, .04, .09], .6); sfx('swish'); setTimeout(() => { if (b.gone || b.hp <= 0) return; sfx('thud'); b.jolt = 1; still(c, b, 1.5); harm(c, b, p * .8); }, 260); },
  'dawn+storm'(c, b, p) { const m = c.beasts.mid(b).clone(); near(c, b, 8).slice(0, 2).forEach((q, i) => { const e = c.beasts.mid(q).clone(); H.arc(c, m, e, .06 + i * .07); stars(c, e, 12, 4, [6, 8, 7]); harm(c, q, p * .65); }); harm(c, b, p * .25); sfx('zap'); },
  'root+tide'(c, b) { for (const q of [b, ...near(c, b, 4)].slice(0, 5)) { if (planted(q)) continue; const s = (boss(q) ? 1.6 : 3.6) * strong(); q.cold = T(c) + s; q.ck = boss(q) ? .8 : 1; q.held = q.cold; H.roots(c, q, s); } sfx('wood'); sfx('drip'); },
  'root+moon'(c, b) { stiff(c, b, 4 * strong(), .6); b.frail = T(c) + 4.5 * strong(); const m = c.beasts.mid(b); puff(c, m, 20, .8, [.52, .52, .55], .45); sfx('rubble', .7); sfx('shell', .5); },
  'root+storm'(c, b, p) { const m = c.beasts.mid(b).clone(); H.arc(c, V3(m.x + .3, m.y + 2.6, m.z), V3(m.x, m.y - .7, m.z), 0); H.arc(c, V3(m.x - .2, m.y - .8, m.z + .3), m, .09); stars(c, m, 34, 6, [4, 8, 7]); sfx('zap'); sfx('boom', .8); if (c.kick !== undefined) c.kick = Math.max(c.kick, .3); harm(c, b, p * 1.0); },
  'tide+moon'(c, b) { const s = 3.6 * strong(); stiff(c, b, s, .75); b.iced = T(c) + s; const m = c.beasts.mid(b); stars(c, m, 40, 2, [1.6, 3.6, 5.4], { life: 1.2, grav: 1 }); sfx('glint'); sfx('shatter', .4); },
  'tide+storm'(c, b, p) { const m = c.beasts.mid(b).clone(); near(c, b, 6.5).slice(0, 3).forEach((q, i) => { const e = c.beasts.mid(q).clone(); H.arc(c, m, e, i * .04); stars(c, e, 14, 4, [3, 7, 9]); harm(c, q, p * .6); }); H.arc(c, V3(m.x, m.y - .7, m.z + .4), m, 0); harm(c, b, p * .5); sfx('zap'); sfx('splash', .5); },
  'moon+storm'(c, b, p) { if (planted(b)) return harm(c, b, p * .6); const C = c.camera.position, v = b.p.clone().sub(C), l = Math.hypot(v.x, v.z) || 1, go = () => { if (!b.gone && b.hp > 0) H.shove(c, b, v.x / l, v.z / l, boss(b) ? 6 : 13); }; sfx('swish'); go(); setTimeout(() => { sfx('swish'); go(); }, 440); harm(c, b, p * .3); },
};
// A trace that only waits, without setting anything off
export const mark = (c, b, e, s = 6) => { if (!b.gone && b.hp > 0) (b.mk ||= {})[e] = T(c) + s; };
// A spell of the school e has hit b. p: how strong a blow of yours is
export function touch(c, b, e, p) {
  if (!b || b.gone || b.hp <= 0 || !H) return null; const t = T(c), M = b.mk ||= {}; let o = null; for (const k in M) if (k !== e && M[k] > t && (!o || M[k] > M[o])) o = k;
  if (!o || b.mkT > t) { M[e] = t + 6; return null; } delete M[o]; delete M[e]; b.mkT = t + 1; const K = pairKey(o, e); H.pop?.(c, c.beasts.mid(b).clone(), o, e, b.r || .45); DO[K](c, b, p * (['ember+tide', 'root+moon', 'root+tide', 'tide+moon', 'dawn+tide', 'dawn+root'].includes(K) ? 1 : strong()));
  const m = S.mg; if (m && !m.pr?.[K]) { (m.pr ||= {})[K] = S.day; changed('own'); const n = found().length; setTimeout(() => toast(`${PAIRS[K].s} ${n === 15 ? 'That was the last of the fifteen. They’re all in your notebook now.' : `You’ll find “${PAIRS[K].n}” in your notebook now, under What goes together.`}`, 'good', 8000), 700); } return K;
}