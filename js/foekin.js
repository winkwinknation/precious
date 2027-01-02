// Which family an enemy belongs to, and what your skills in the dungeons make of every blow: yours and theirs. The skills themselves are in skills.js.
// Only core things are imported in here, because clash.js, fight.js, beasts.js, rules9.js and skills.js all read it.
import { S } from './state.js';

// ---------- families ----------
const L9 = {
  vermin: 'crat9 louse9 web9 bat9x olm9 puff9 fatr9 rat9 strawrat gull gnaw9 crab beetle moth king',
  goblin: 'gob9 gobs9 gobp9 lostk9',
  armour: 'sword mace spear wallp9 xpost9 crown9x halvard',
  staff: 'porter bellman cash9 ring9 bath9 cond9 twos9 prentice points9 steward auditor smith miller foreman lodger twin9',
  cloth: 'ledger redl9 towel hatbat hatst coat9 danc9 pwolf9 scro9 quil9 inkb9 prat9 flour thrower sackb9 moths9 robe9x tome9 index9 parc9',
  water: 'singer bass9 cantor hermit bellcrab drip eel9 sponge vapour toad9 barrelcrab angler9 anchor buoy9 kelp9 seah9 puddle9 dbell9 eell9 brolly9x net9 tide soap tadpole fry',
  wood: 'sickles wolf9 pecker burl bill9 stag9 nutc9 pupp9 brush9 jack9 chairs9 mbox9 trunk9 longc9 ropehand scarecrow warden gate9 quarter mimic',
  stone: 'shard9 stat9 column9 slag9 ember9 cheval9 pony9 button9 shard',
  clock: 'cogw9 sprin9 wind9 pend9 vane9 hamm9 press9 copy9 vent9 bkend9 rlamp9 signal9 trol9 blow9 bellow9 tong9 cutl9 snuff9 change boiler cuckoo9 mantis9 collection',
  dark: 'mawl arml blind9 mole9 lure9 boots9 fogtwin tooth9 root lamp',
}, OF = {}; for (const f in L9) for (const k of L9[f].split(' ')) OF[k] = f;
export const FAMILIES = Object.keys(L9);
const SK = { plate: 'armour', shell: 'armour', wood: 'wood', stone: 'stone', cloth: 'cloth' }, MT = { iron: 'clock', metal: 'clock', wood: 'wood', cloth: 'cloth', water: 'water', stone: 'stone' };
export const kin9 = b => OF[b?.k] || SK[b?.D?.skin] || MT[b?.D?.mat] || (b?.tall && !b.D ? 'armour' : 'dark');
export const listed = k => !!OF[k];
// Have you ever beaten one of them? Until then the skill against them isn't shown
export const met9 = f => { const K = S?.nt?.k || {}; for (const k in K) if (K[k] > 0 && OF[k] === f) return true; return false; };
const ID = { vermin: 'fv', goblin: 'fg', armour: 'fa', staff: 'fs', cloth: 'fc', water: 'fw', wood: 'ft', stone: 'fr', clock: 'fm', dark: 'fd' };

// ---------- the dungeons, and who is in charge of them ----------
const LORD = { cellar9: 'lostk9', count: 'steward', choir: 'cantor', baths: 'toad9', ferry: 'angler9', salt9: 'button9', tower9: 'mantis9', forge: 'smith', mill: 'miller', oak: 'warden', roots: 'foreman', lodge: 'lodger', road: 'quarter', grey: 'collection', other: 'tide', stacks9: 'tome9', lowhall: 'halvard' };
export const done = id => !!(LORD[id] && S?.hl?.won?.[LORD[id]]), lords = () => { const W = S?.hl?.won; let n = 0; if (W) for (const id in LORD) if (W[LORD[id]]) n++; return n; }; // each of them is worth a skill point (skills.js)
// Have you found the way in? Until then nobody tells you that there's a skill for it
export const way9 = id => { const H = S?.hl; return !!(H && (H.op?.[id] || H.deep?.[id] || (id === 'below' ? H.won?.smith : H.won?.[LORD[id]]))); };

// ---------- your blow ----------
const BLADE = ['quick', 'sword', 'sabre', 'long'], POINT = ['thrust', 'bow'], AXE = ['axe', 'pick'], near = (F, r = 7) => { let n = 0; const p = F.m.w.pos; for (const b of F.m.beasts?.L || []) if (!b.gone && !b.hid && b.hp > 0 && !['dead', 'sit', 'chest', 'tame', 'under', 'flee', 'hide', 'stand', 'roam', 'dazed'].includes(b.st) && Math.hypot(b.p.x - p.x, b.p.z - p.z) < r) n++; return n; };
// How much more a blow of yours does. Everything is added up first, so "8% more" and "10% more" are 18%. Then come the few things that count on their own
// o: { fm: the kind of weapon, hv: a heavy one, back: from behind, calm: it hasn't noticed you, ms: a special move, know: you know all its blows, fit: how well the weapon suits it, D: how far away it is, reach }
export function deal(B, b, o) {
  const m = B.m, F = B.F, K = m.K, t = m.t, f = kin9(b), i = ID[f], P = m.hall, n = S.nt?.k?.[b.k] || 0; let k = 1, x = 1; F.fm9 = o.fm;
  k += .08 * K(i + '1'); if (o.know) k += .05 * K('fn1'); if (o.fit > 1.04) k += .05 * K('fn2'); if (b.champ) k += .06 * K('fn4'); if (b.big) k += .04 * K('fn5'); if (n >= 20) k += .1 * K('fncap'); if (b.hp < b.max / 3) k += .12 * K('fn7'); if (F.fall9 > t) { k += .25 * K('fn6'); F.fall9 = 0; }
  const bl = BLADE.includes(o.fm), pt = POINT.includes(o.fm), ax = AXE.includes(o.fm); k += .06 * K(bl ? 'sb1' : pt ? 'sp1' : ax ? 'sx1' : 'sh1');
  const W = F.rw9 ||= { b: null, n: 0 }; if (W.b !== b) { W.b = b; W.n = 0; } W.n++; if (bl) k += .05 * Math.min(5, W.n - 1) * K('sb2'); if (pt && o.D > (o.fm === 'bow' ? 6 : (o.reach || 2.6) * .72)) k += .2 * K('sp2');
  if (o.ms) k += .15 * K('sk3'); if (o.calm) k += .15 * K('am1'); if (o.back && o.hv) k += .15 * K('both61'); if (F.ct9 > t) { k += .25 * K('sd3'); F.ct9 = 0; } const h = F.hp / F.max; if (h < 1 / 3) k += .2 * K('lw1'); else if (h > .75) k += .1 * K('hi1');
  if (P) { if (done(P.id)) k += .04 * K('p_own'); if (K('p_cap')) k += .01 * lords(); } if (b.crk9) k += .15;
  if (f === 'cloth' && K('fc2') && W.n % 3 === 0) { x = 2; m.dust?.add(b.p.x, b.p.y + 1, b.p.z, 0, .6, 0, { life: .9, size: .1, size1: .5, c: [.8, .76, .66], a: .4, drag: 2 }); }
  if (bl && o.hv && K('sb3') && !b.big && b.hp < b.max * .2) x = 30; return k * x;
}
// Before the blow: a hard shell that breaks at once. And how much of a shell counts against an axe
export function crack(B, b) { if (b.split9 || !B.m.K('fr2') || kin9(b) !== 'stone') return; b.split9 = 1; b.D?.split?.(B, b); if (b.crq) b.crq = 9; }
export const shell = (m, fm, hard) => AXE.includes(fm) && m.K('sx2') ? hard + (1 - hard) * .3 : hard;
// After it. q: what clash.js can do with somebody
export function landed(B, b, o, q) {
  const m = B.m, K = m.K, f = kin9(b); if (b.hp <= 0) return; if (o.fm === 'bow' && !b.big && K('sp3')) slow(B, b, .45, 2.5); if (!o.hv) return; if (f === 'water' && K('fw2')) slow(B, b, .5, 3); if (f === 'wood' && K('ft2')) b.crk9 = 1;
  if (o.fm === 'blunt' && K('sh2')) for (const e of B.L) if (e !== b && q.clean(e) && Math.hypot(e.p.x - b.p.x, e.p.z - b.p.z) < 2.4 && Math.abs(e.p.y - b.p.y) < 1.5) q.shake(B, e, .5);
  if (o.fm === 'thrust' && !b.big && b.st !== 'dazed' && K('sp3')) slow(B, b, .9, 1.3);
}
const slow = (B, b, k, s) => { const t = B.m.t; if (b.cold > t && b.ck > k) return; b.cold = Math.max(b.cold > t ? b.cold : 0, t + s); b.ck = k; };
export const around = (B, k, s, r) => { const p = B.m.w.pos; for (const b of B.L) if (!b.gone && b.hp > 0 && b.st !== 'dead' && Math.hypot(b.p.x - p.x, b.p.z - p.z) < r) slow(B, b, k, s); };
export const tips = (m, fm) => fm === 'blunt' ? 1 + .15 * m.K('sh3') : 1; // how soon they go down on their knees
export const tired = (m, b) => m.K('fs2') && kin9(b) === 'staff' ? 1 : 0, strips = (m, b) => m.K('fa2') && kin9(b) === 'armour', jam = (m, b) => m.K('fm2') && kin9(b) === 'clock' ? 1 : 0;

// ---------- somebody has fallen ----------
export function fell(B, b) {
  const m = B.m, F = B.F, K = m.K; if (!F || b.k === 'lamp' || b.fel9) return; b.fel9 = 1; if (K('fn6')) F.fall9 = m.t + 3; if (F.foe === b || F.rw9?.b === b) { if (F.fm9 === 'axe' && K('sx3')) F.heal(F.max * .04); } if (b.champ && K('p_sip') && m.hall && F.sips < (F.sipX || 3)) F.sips++;
  if (K('fv2') && kin9(b) === 'vermin') for (const e of B.L) if (e !== b && !e.gone && e.hp > 0 && !e.big && kin9(e) === 'vermin' && !['dead', 'dazed', 'snap', 'stand', 'roam', 'hide', 'chest', 'sit', 'under', 'flee', 'tame'].includes(e.st) && Math.hypot(e.p.x - b.p.x, e.p.z - b.p.z) < 5) { e.mv = null; e.combo = 0; e.v.gl?.scale.setScalar(0); e.st = 'rest'; e.t = 0; e.restT = 1.1; }
}

// ---------- what hits you ----------
export function take(m, b) {
  const K = m.K, F = m.beasts?.F; let k = 1; if (!F) return 1; if (!b?.k) return m.hall ? trap(m) : 1; /* nobody did it: a trap */ if (kin9(b) === 'dark') k *= 1 - .2 * K('fd2'); const n = S.nt?.k?.[b.k] || 0; if (!n && !b.big) k *= 1 - .25 * K('fn8'); if (n >= 20) k *= 1 - .2 * K('fncap'); if (b.big) k *= 1 - .1 * K('fn10');
  if (K('cr1') && near(F) >= 3) k *= 1 - .06 * K('cr1'); return k * deep(m);
}
const deep = m => { const P = m.hall, K = m.K; if (!P) return 1; let k = 1; if (K('p_deep') && P.floors < 99 && P.floor >= P.floors - 1) k *= 1 - .05 * K('p_deep'); if (K('p_cap')) k *= 1 - .01 * lords(); return k; };
export const trap = m => (1 - .12 * m.K('p_trap')) * deep(m);

// ---------- a floor begins ----------
export function begin(m) {
  const F = m.beasts?.F, P = m.hall, K = m.K; if (!F || !P) return ''; if (K('sk2')) F.sp = Math.max(F.sp || 0, 1); if (P.id === 'cellar9' && K('pl_cellar9')) for (const q of m.rooms) if (q.kind !== 'secret') q.seen = 1;
  if (P.id === 'below' && K('pl_below') && P.floor % 5 === 0) { F.hp = F.max; return 'You’ve rested on the stairs, and you’re in full health again.'; } return '';
}
// The rooms next to the one you're in
export const next = (m, q) => { if (!m.K('p_next') || q.nx9) return; q.nx9 = 1; for (const l of m.links || []) { if (l.hide && !l.bar?.open) continue; const o = l.a === q ? l.b : l.b === q ? l.a : null; if (o && o.kind !== 'secret') o.seen = 1; } };
// Whoever is in charge has just seen you
export const meets = (m, b) => { const F = m.beasts?.F; if (!F || b.mt9) return; b.mt9 = 1; if (m.K('p_boss')) b.hp -= b.max * .04 * m.K('p_boss'); if (m.K('p_rule')) F.sips = Math.max(F.sips, F.sipX || 3); };