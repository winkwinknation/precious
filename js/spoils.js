// Armour and weapons that somebody else has worn before you: what people have left behind in the dungeons, and what Philippa Orme buys from the ones who come back up.
// This is how you get dressed if you haven't got a smithy of your own. It does its work, but nobody pays much for it, and a good smith can always make something better.
// S.sp9: got: how many you have found, dry: chances since the last one, shop { d: day, p: how deep you had been, L: [pieces] }
import { S, changed, itemName, itemValue, earn, armsOver, bagUsed } from './state.js';
import { el, btn, toast, crowns, close, modal } from './ui.js';
import { ARMS, armsSlot, metalName, blowOf, plateOf } from './arms.js';
import { worn, put, armsLines, two } from './wear.js';
import { sfx } from './audio.js';
import * as P from './panels.js';
import * as Kit from './fightkit.js';

const rnd = Math.random, one = L => L[Math.floor(rnd() * L.length)], st = () => { const s = S.sp9 ||= {}; s.got ||= 0; s.dry ||= 0; return s; };
// How strong the place is, what things are made of there, how well they've kept, and how fine the shapes are
const TIER = [[1.3, { cu: .88, sn: .12 }, .42, .62, 0], [2.05, { fe: 1 }, .45, .68, 1], [3.0, { fe: .86, co: .14 }, .50, .74, 2], [4.32, { bs: 1 }, .50, .74, 2], [5.8, { dk: 1 }, .46, .68, 3], [7.2, { dk: 1 }, .64, .84, 3], [99, { he: 1 }, .60, .80, 4]];
const SHAPE = {
  weapon: ['seax spear axe', 'axe sword mace', 'mace sabre sword hammer', 'hammer star falchion rapier', 'glaive greatsword rapier star'],
  head: ['kettle', 'kettle', 'sallet', 'sallet barbute', 'barbute crest'], body: ['coat', 'coat', 'coat cuirass', 'cuirass', 'cuirass winged'], arms: ['spaulders', 'spaulders', 'spaulders armharness', 'armharness', 'armharness'],
  hands: ['mittens', 'mittens', 'mittens gaunts', 'gaunts', 'gaunts'], thighs: ['cuisses', 'cuisses', 'cuisses', 'cuisses', 'cuisses'], feet: ['greaves', 'greaves', 'greaves sabatons', 'sabatons', 'sabatons'], shield: ['buckler', 'buckler round', 'round', 'round heater', 'heater kite'],
};
const SLOTS = Object.keys(SHAPE), WORTH = { weapon: 1.35, body: 1.5, shield: 1, head: 1, arms: .9, thighs: .75, feet: .8, hands: .6 }, WAS = ['Dented', 'Scratched', 'Old', 'Well-worn', 'Mended'];
const SAID = {
  weapon: ['There’s some rust on it, but it has been looked after for a long time.', 'Somebody has wrapped new leather round the handle, not very long ago.'], head: ['Somebody has scratched two letters into the inside of it.', 'The lining is still good.'],
  body: ['You have to let the straps out a little, and then it fits.', 'One of the plates has been hammered flat again, and not badly.'], arms: ['The straps are new. Everything else is a good deal older.'], hands: ['They’re stiff, but you can still hold something in them.'],
  thighs: ['One of the buckles has been mended with string, and it holds.'], feet: ['They’ve been oiled. Somebody meant to come back for them.'], shield: ['It has a good many dents in it, but nothing is loose.'],
};
const low = s => s.replace(/^./, c => c.toLowerCase()), held = s => s === 'weapon' || s === 'shield', PAIR = ['mittens', 'gaunts', 'spaulders', 'cuisses', 'greaves', 'sabatons'], a9 = it => { const n = low(it.nm); return (PAIR.includes(it.design) ? 'a pair of ' : /^[aeo]/.test(n) ? 'an ' : 'a ') + n; };
export const power = it => { const A = ARMS[it?.design]; if (!A) return 0; return A.w ? blowOf(it) * (.5 + .5 * (A.w.spd || 1)) : plateOf(it) + (A.block || 0) * 22; };
const best = s => Math.max(0, ...[worn()[s]?.it, ...S.items.filter(i => ARMS[i.design] && armsSlot(i.design) === s)].filter(Boolean).map(power));
function make(p, s) {
  const T = TIER.find(t => p < t[0]), d = one(SHAPE[s][T[4]].split(' ')), q = T[2] + rnd() * (T[3] - T[2]), n = `${metalName(T[1])} ${ARMS[d].name}`.toLowerCase();
  return { id: S.id++, design: d, comp: { ...T[1] }, q: Math.round(Math.min(.95, q + .04 * (S.sk?.p_gear || 0)) * 100) / 100, wt: ARMS[d].mass, gems: [], skip: [], by: 'an unknown maker', nm: `${one(WAS)} ${n}`, wn9: 1, day: S.day };
}
// A shield is no use to somebody who needs both hands for a weapon, unless there's another one on their back
const both = () => { const a = worn().weapon?.it, b = worn().weapon2?.it; return !!a && two(a.design) && !(b && !two(b.design)); };
// Something that's of use to you: for a place where you have nothing yet, or better than what you have. Nothing at all if there's no such thing down here
function choose(p, no = []) {
  const L = SLOTS.filter(s => !no.includes(s) && !(s === 'shield' && both())).map(s => [s, best(s)]); for (let i = 0; i < 14 && L.length; i++) { const W = L.map(([, b]) => b ? 1 : 3.2), sum = W.reduce((a, b) => a + b, 0); let r = rnd() * sum, k = 0; while (k < W.length - 1 && (r -= W[k]) > 0) k++; const it = make(p, L[k][0]); if (power(it) > L[k][1] * (two(it.design) && worn().shield?.it ? 1.3 : 1.07)) return it; } // for a weapon that costs you your shield it has to be a good deal better
  return null;
}
const HOW = { champ: .5, semi: .7, boss: .85, vault: .34, coffer: .18, iron: .08 }, FIRST = ['head', 'shield', 'body'];
// Somebody has fallen, or a chest has been opened. Returns what it says about it, in the middle of a sentence
export function drop(k, m, p) {
  const c = HOW[k]; if (!c || window.nosp9) return ''; const s = st(), early = s.got < FIRST.length && m.hall?.id === 'cellar9' && !best(FIRST[s.got]) && !(FIRST[s.got] === 'shield' && both()), sure = early && (k === 'vault' || k === 'semi' || k === 'boss'); // the first three come early: a helmet, a shield, and something for your chest
  if (!sure && rnd() > (c + .05 * s.dry * (c > .1 ? 1 : .2)) * (S.own?.smithy ? .4 : 1)) { s.dry++; return ''; } const it = sure ? make(p, FIRST[s.got]) : choose(p); if (!it) return ''; s.got++; s.dry = 0; S.items.push(it); changed('stock'); show(it, m); return a9(it);
}
function show(it, m) { let n = 0; const go = () => { if (!S.items.includes(it) || n++ > 400) return; if (m.w.frozen || m.beasts?.F.near > 0 || m.beasts?.F.out || modal()) return void setTimeout(go, 500); sheet(it, m); }; setTimeout(go, 1500); }
const lines = it => armsLines(it).map(([a, b]) => `${a}: ${b[0].toLowerCase()}${b.slice(1)}`).join('. ') + '.';
// Is there room for one more, at home or in the bag? It has already been counted
const noRoom = m => armsOver() > 9 || armsOver() > 0 && bagUsed() > (m?.o?.bag?.cap ?? 1e9);
function sheet(it, m) {
  const s = armsSlot(it.design), was = worn()[s]?.it, said = one(SAID[s]); sfx('set');
  P.sheet(itemName(it), 'Somebody left it down here', () => [el('div', 'wnow', P.pic.item(it), el('div', '', el('b', '', said), ...armsLines(it).map(q => el('span', '', q.join(': '))), el('small', '', was ? `${itemName(was)}, which you${held(s) ? '’re carrying' : ' have on'} now: ${low(lines(was))}` : s === 'weapon' ? 'Your hands are empty at the moment.' : s === 'shield' ? 'You haven’t got a shield at the moment.' : 'You’re wearing nothing there at the moment.'))), el('p', 'note', two(it.design) && worn().shield?.it && !worn().weapon2?.it ? 'It needs both hands. If you take it, your shield goes back to your things.' : s === 'shield' && both() ? 'You need both hands for your weapon. If you put the shield on, the weapon goes back to your things.' : 'Nobody would pay much for it, because it’s old. But it does its work.'), armsOver() ? el('p', 'note', noRoom(m) ? 'You have no place left for it at home, and your bag is full as well.' : 'You have no place left for it at home, so it will take up room in your bag.') : null,
    el('div', 'acts', btn(s === 'weapon' ? 'Take it in your hand' : 'Put it on', () => { close(true); wear(it, s, m); }, { pri: 1, key: 'E', code: 'KeyE' }), noRoom(m) ? btn('Leave it here', () => { close(true); S.items = S.items.filter(i => i !== it); changed('stock'); sfx('dull'); }) : btn('Keep it for later', () => { close(true); toast(armsOver() ? 'It’s in your bag now, and it stays there until you have a place for it at home.' : 'It’s with your things now. You can put it on before you go down.', '', 4200); }))].filter(Boolean), { size: 'small' });
}
function wear(it, s, m) { const was = put(it, s); changed('wear'); sfx('clank'); try { m?.rearm?.(Kit.arms(m)); } catch (e) { void e; } toast(`You’re ${held(s) ? 'carrying' : 'wearing'} it now.${was ? ` ${itemName(was)} goes into your bag.` : ''}`, 'good', 3200); }

// ---------- what Philippa has ----------
// p: how strong the deepest place is that you have been to, u: what the money is like there
const price = (it, u) => Math.max(40, Math.round(Math.min(u * 22 * WORTH[armsSlot(it.design)] * (.55 + it.q), 1.15 * itemValue({ ...it, wn9: 0 })) / 5) * 5); // never more than a new one costs
const spare = () => S.items.filter(i => i.wn9), back = it => Math.max(5, itemValue(it));
function stock(p) { const s = st(), o = s.shop; if (o && S.day < o.d + 3 && p < o.p + .5) return o.L; const L = []; for (let i = 0; i < 4; i++) { const it = choose(p, L.map(q => armsSlot(q.design))); if (it) L.push(it); } s.shop = { d: S.day, p, L }; return L; }
export function rows(draw, p, u) {
  const L = stock(p); return [P.h4('From other people who go down there'), el('p', 'note', 'Philippa buys armour and weapons from people who’ve come back up and have had enough. She has something else every three days.'),
    L.length ? P.rows(...L.map(it => { const c = price(it, u), s = armsSlot(it.design), was = worn()[s]?.it; return P.row(itemName(it), `${lines(it)} ${was ? `What you have now: ${low(itemName(was))}.` : 'You have nothing there at the moment.'}`, c, btn('Buy it', () => { if (S.money < c) return; S.money -= c; changed('buy'); const o = st().shop; o.L = o.L.filter(q => q !== it); S.items.push(it); changed('stock'); wear(it, s); draw(); }, { off: S.money < c })); })) : P.empty('There’s nothing here at the moment that’s better than what you have.'), spare().length ? P.rows(P.row('What you’ve found and aren’t wearing', spare().map(i => low(itemName(i))).slice(0, 6).join(', ').replace(/^./, c => c.toUpperCase()) + '.', crowns(spare().reduce((a, i) => a + back(i), 0)), btn('Sell it all', () => { const L = spare(), c = L.reduce((a, i) => a + back(i), 0); S.items = S.items.filter(i => !i.wn9); earn(c); changed('stock'); sfx('coins'); toast(`Philippa gives you ${crowns(c)} for it.`, 'good'); draw(); }))) : null];
}
