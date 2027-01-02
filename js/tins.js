// Salves out of the plants beyond rare. Wren makes them at the head of the shaft, one tin from one sprig. Each one heals, and then does something else for a while.
// S.nt.fs: { plant: how many tins }, S.nt.fu: the one that you use first. The ordinary tins are in nether.js, and how healing works is in fight.js.
import { S, changed } from './state.js';
import { herbs, takeHerb, FAB, PLANT } from './herbs.js';
import { el, btn, toast } from './ui.js';
import { sfx } from './audio.js';
import { sk } from './skills.js';

// h: how much it heals, as a share of an ordinary tin. all: all of it. t: for how many seconds the rest lasts
export const TIN = {
  mistlily: { n: 'Mist salve', h: 1, t: 30, d: 'For half a minute, you keep on healing.', on: 'It’s cool, and it goes on healing you.' },
  eclipse: { n: 'Night salve', h: 1, t: 9, d: 'Everything around you slows down for nine seconds.', on: 'It gets very quiet, and everything around you slows down.' },
  lightning: { n: 'Storm salve', h: 1, t: 30, d: 'For half a minute, you hit a third harder.', on: 'Your hands are tingling. You hit a third harder now.' },
  coalblossom: { n: 'Ash salve', h: 1, t: 60, d: 'The next three blows hardly hurt you.', on: 'Your skin is grey and as hard as a brick. The next three blows hardly hurt you.' },
  firstfern: { n: 'Bark salve', h: 1, t: 40, d: 'For forty seconds, everything hurts you a third less.', on: 'Your skin feels like bark. Everything hurts you a third less.' },
  beacon: { n: 'Harbour salve', h: 1, t: 30, d: 'For half a minute, you can step aside as often as you like.', on: 'You feel as light as a feather. You can step aside as often as you like.' },
  phoenix: { n: 'Phoenix salve', all: 1, t: 0, d: 'It heals you completely. If you go down on this trip, you get up again, once.', on: 'It’s as hot as a fire, but it doesn’t burn. If you go down now, you’ll get up again.' },
  drownstar: { n: 'Star salve', all: 1, t: 14, d: 'It heals you completely. Everything around you slows down for fourteen seconds, and you get 60 mana back.', on: 'There’s a small star in front of your eyes, and everything around you slows down.' },
  goldbough: { n: 'Golden salve', all: 1, t: 60, d: 'It heals you completely, and for a minute everything hurts you half as much.', on: 'Your skin shines like gold. Everything hurts you half as much.' },
  cloud: { n: 'Thunder salve', all: 1, t: 60, d: 'It heals you completely, and for a minute you hit half as hard again.', on: 'There’s thunder in your ears. You hit half as hard again.' },
};
export const hooks = { hang: null }; // fightkit.js: a new kind goes on the belt, if there is a place left
const box = () => { const n = S.nt ||= { lv: 0, salve: 0, k: {}, free: 0, lost: 0 }; return n.fs ||= {}; }, small = k => TIN[k].n[0].toLowerCase() + TIN[k].n.slice(1);
export const tins = () => S.nt?.fs ? Object.values(S.nt.fs).reduce((a, b) => a + b, 0) : 0, MAXT = () => 3 + sk('pouch'), list = () => FAB.filter(k => S.nt?.fs?.[k] > 0), can = () => FAB.filter(k => (herbs()[k]?.n || 0) > 0);
export const kinds = () => S.nt?.fs ? list() : [];
// Which one is used next: the one you chose, or nothing when you want the ordinary ones first
export const first = () => { const k = S.nt?.fu; return k && S.nt.fs?.[k] > 0 ? k : null; };
export const next = plain => first() || (plain > 0 ? null : list()[0] || null);
export function make(k) { if (tins() >= MAXT() || !herbs()[k]) return false; takeHerb(k, 1); box()[k] = (box()[k] || 0) + 1; S.nt.fu ||= k; hooks.hang?.(k); changed('garden'); return true; }
export function spend(k) { const b = box(); if (!b[k]) return false; if (--b[k] <= 0) { delete b[k]; if (S.nt.fu === k) S.nt.fu = ''; } changed('wear'); return true; }
// What it does to you. F: you, in a fight. v: what an ordinary tin would heal
export function rub(F, k, v, mana) {
  const T = TIN[k], m = F.m, t = m.t; F.mend = { t: 0, v: T.all ? F.max : v * T.h }; F.tin = { k, t: t + T.t }; if (k === 'eclipse' || k === 'drownstar') { if (m.beasts) m.beasts.slow = Math.max(m.beasts.slow || 0, t + T.t); } if (k === 'drownstar') mana?.(60); if (k === 'coalblossom') { F.skin = 3; F.skinT = t + T.t; } if (k === 'phoenix') (F.o.once || F).phx = 1; if (k === 'beacon') F.next = 0; toast(`${T.n}. ${T.on}`, 'good', 5000); sfx('good');
}
export const on = (F, ...L) => !!F.tin && F.tin.t > F.m.t && L.includes(F.tin.k);
export const harm = F => on(F, 'goldbough') ? .5 : on(F, 'firstfern') ? .67 : 1, blow = F => on(F, 'cloud') ? 1.5 : on(F, 'lightning') ? 1.33 : 1;
// what potions do in a fight: pofx.js puts it in here, and fightkit.js, fight.js and beasts.js use it
export const kit9 = { kinds: () => [], n: () => 0, name: () => '', about: null, best: null, pic: null, ball: null, use: null, burst: null, col: () => [4, 4, 4], oil: null, hit: null, soft: () => 1, blow: () => 1, sour: () => 1, fell: null };

// ---------- at the head of the shaft ----------
// P: the windows. Nothing at all until you have had one of these plants
export function rows(P, draw) {
  const L = can(), H = list(), n = tins(), M = MAXT(); if (!L.length && !H.length) return [];
  return [P.h4('Salves from your best plants'), el('p', 'note', `One sprig makes one tin. You have ${n} of the ${M} that you can carry. In the dungeons they hang on your belt, and you choose one there. ${H.length ? 'Under the iron lid and in the forest you use this one first:' : ''}`), H.length ? el('div', 'chips', btn('Ordinary salve first', () => { S.nt.fu = ''; draw(); }, { cls: first() ? '' : 'on' }), H.map(k => btn(`${TIN[k].n} first, ${S.nt.fs[k]}`, () => { S.nt.fu = k; draw(); }, { cls: first() === k ? 'on' : '' }))) : null, P.rows(...H.filter(k => !L.includes(k)).map(k => P.row(`${TIN[k].n}, ${S.nt.fs[k]}`, `${TIN[k].h ? 'It heals as much as an ordinary tin. ' : ''}${TIN[k].d}`, null, el('span'))), ...L.map(k => P.row(`${TIN[k].n}${S.nt.fs?.[k] ? `, ${S.nt.fs[k]}` : ''}`, `${TIN[k].h ? 'It heals as much as an ordinary tin. ' : ''}${TIN[k].d} You have ${herbs()[k].n} ${herbs()[k].n === 1 ? 'sprig' : 'sprigs'} of ${PLANT[k].n.toLowerCase()}.`, null, btn('Make one', () => { if (!make(k)) return; sfx('leaf'); draw(); }, { pri: 1, off: n >= M, note: n >= M ? 'You can’t carry any more' : '' }))))].filter(Boolean);
}
void small;
