// The animals of the farm and what is made of what they give: the rules. What they look like is in herdkit.js, how they live on the pasture in herd.js, the hand work in herdwork.js, the pages in herdbook.js.
// S.fm.an: [{ id, k: kind, b: breed, n: name, a: age in days, m: mood, g: how much there is to milk, shear or collect, q: how good its stock is, v: its own pattern, s: 1 it stays, pt: the day it was last brushed }]
// S.fm.fd: feed in the racks, mu: barrows of dung in the straw, br: { kind: may have young }, yg: { kind: days until then }, hv: [how full each beehive is], ch9: cheeses, sm: what hangs in the smoke, bt: what the butcher sends back
// Nothing starves here. An animal with an empty rack eats grass, gives less, and lets you know what it thinks of you.
import { S, changed, pay, earn, guildOff } from './state.js';
import { RNG, clamp } from './core.js';
import { sk, gain } from './skills.js';
import * as F from './farm.js';
import { CROP, priceOf, nameOf } from './farmstuff.js';
import { ING } from './foodstuff.js';
import { foodK } from './food.js';

// up: where it lives. y: what it gives, amt: how much, per: hours until there's that much again, cap: how often that much can wait for you. eat: feed a day, mu: dung a day. grow: days until it's grown, kid: how many young ones at once, in: days between them
export const KIND = {
  hen: { n: 'Hens', one: 'hen', small: 'chick', up: 'hen', y: 'egg', amt: 12, per: 20, cap: 2, at: .4, cost: 45, eat: .3, mu: .04, grow: 3, kid: 3, in: 4, meat: { chicken: 1 } },
  duck: { n: 'Ducks', one: 'duck', small: 'duckling', up: 'hen', y: 'egg', amt: 7, by: ['down', 2], per: 20, cap: 2, at: .4, cost: 80, eat: .3, mu: .04, grow: 3, kid: 3, in: 4, meat: { duck: 1 } },
  pig: { n: 'Pigs', one: 'pig', small: 'piglet', up: 'sty', cost: 520, eat: 2, mu: .35, grow: 5, full: 8, kid: 3, in: 6, meat: { pork: 130, sausage: 60, lard: 70 } },
  sheep: { n: 'Sheep', one: 'sheep', small: 'lamb', up: 'fold', y: 'wool', amt: 46, per: 110, cap: 1, at: .95, cost: 380, eat: 1, mu: .12, graze: 1, grow: 4, kid: 1, in: 5, meat: { lamb: 40 } },
  goat: { n: 'Goats', one: 'goat', small: 'kid', up: 'fold', y: 'goatmilk', amt: 38, per: 20, cap: 1, at: .6, cost: 420, eat: 1, mu: .12, graze: 1, grow: 4, kid: 1, in: 5, meat: { lamb: 24 } },
  cow: { n: 'Cows', one: 'cow', small: 'calf', up: 'byre', y: 'milk', amt: 120, per: 20, cap: 1, at: .6, cost: 1600, eat: 3, mu: .5, graze: 1, grow: 5, kid: 1, in: 6, meat: { beef: 190 } },
  horse: { n: 'Horses', one: 'horse', small: 'foal', up: 'stable', cost: 6500, eat: 3, mu: .5, graze: 1, grow: 6, kid: 1, in: 9 },
};
export const KINDK = Object.keys(KIND), ROOM = { hen: [0, 6, 14], sty: [0, 4, 8], fold: [0, 6, 14], byre: [0, 3, 8], stable: [0, 1, 2] }, HOUSE9 = { hen: ['hen', 'duck'], sty: ['pig'], fold: ['sheep', 'goat'], byre: ['cow'], stable: ['horse'] };
// amt, q: gives more or better. eat: eats less. d: what Gudrun says about it
export const BREED = {
  hen: { white: { n: 'White hen', amt: 1.18, d: 'She lays more than any other, and she’s nervous about everything else.' }, red: { n: 'Red hen', calm: .08, d: 'Friendly. She’ll follow you around the yard.' }, barred: { n: 'Barred hen', q: .08, d: 'Fewer surprises, better eggs.' }, buff: { n: 'Buff hen', eat: .7, brood: 1, d: 'She eats little and loves sitting on eggs.' }, cock: { n: 'Cock', amt: 0, cock: 1, d: 'He doesn’t lay, of course. But without him there are no chicks.' } },
  duck: { white: { n: 'White duck', amt: 1.15, d: 'She lays nearly every day.' }, brown: { n: 'Brown duck', q: .06, d: 'She finds half of her food in the pond.', eat: .6 }, drake: { n: 'Drake', amt: 0, cock: 1, d: 'He’s only here for his looks, and for the ducklings.' } },
  pig: { pink: { n: 'Pink pig', meat: 1.12, d: 'It grows as fast as it eats.' }, saddle: { n: 'Saddleback', q: .10, d: 'Black, with a white belt. The best ham there is.' }, ginger: { n: 'Ginger pig', nose: 1, d: 'It has the best nose of them all. If there’s a truffle under your trees, it’ll know.' } },
  sheep: { white: { n: 'White sheep', amt: 1.18, d: 'More wool than sheep.' }, blackface: { n: 'Blackface', meat: 1.25, eat: .8, d: 'Tough. It would live on stones if it had to.' }, grey: { n: 'Horned grey', q: .12, d: 'The softest wool on this side of the river.' } },
  goat: { white: { n: 'White goat', amt: 1.18, d: 'Plenty of milk, and she knows how gates work.' }, alpine: { n: 'Alpine goat', q: .10, d: 'Her milk makes the best cheese.' }, pied: { n: 'Pied goat', calm: .10, eat: .8, d: 'Always in a good mood. Always on top of something.' } },
  cow: { friesian: { n: 'Black and white cow', amt: 1.18, d: 'She gives more milk than any other.' }, jersey: { n: 'Jersey', q: .12, amt: .92, d: 'Less milk, but it’s nearly cream.' }, hereford: { n: 'Hereford', meat: 1.3, amt: .85, d: 'Big and calm. More of a beef cow.' }, highland: { n: 'Highland cow', eat: .65, calm: .08, d: 'Rain, wind, snow, she doesn’t care. Eats what the others leave.' } },
  horse: { bay: { n: 'Bay', d: 'Steady in front of a plough.' }, dapple: { n: 'Dapple grey', d: 'Strong, and he knows that he’s handsome.' }, flaxen: { n: 'Flaxen chestnut', d: 'Patient with everybody.' }, black: { n: 'Black horse', d: 'He needs somebody who talks to him.' } },
};
const NAMES = {
  hen: ['Pepper', 'Biscuit', 'Speck', 'Mabel', 'Dot', 'Olive', 'Pearl', 'Queenie', 'Sparrow', 'Duchess', 'Crumb', 'Button', 'Clementine', 'Fidget', 'Poppy', 'Nutmeg', 'Saffron', 'Ruffle'], duck: ['Puddle', 'Admiral', 'Bubbles', 'Reed', 'Paddle', 'Minnow', 'Splash', 'Captain', 'Pond Lily', 'Drizzle'], pig: ['Truffles', 'Rosie', 'Hamlet', 'Bristle', 'Mudge', 'Bacchus', 'Peaches', 'Acorn', 'Dumpling', 'Turnip'],
  sheep: ['Cloud', 'Woolly', 'Snowball', 'Nimbus', 'Bramble', 'Thistle', 'Moss', 'Dandelion', 'Fleur', 'Mitten', 'Burr', 'Heather'], goat: ['Pickles', 'Trouble', 'Nettle', 'Gadget', 'Pebble', 'Cricket', 'Bandit', 'Tansy', 'Sorrow', 'Hopper'], cow: ['Buttercup', 'Daisy', 'Clover', 'Primrose', 'Marigold', 'Hazel', 'Juniper', 'Dolly', 'Fern', 'Bluebell', 'Meadow', 'Violet'], horse: ['Duke', 'Ember', 'Chestnut', 'Samson', 'Willow', 'Storm', 'Barley', 'Major'],
};
// how much feed is in one of them
export const FEED = { hay: .10, turnip: .11, oats: .14, barley: .14, corn: .13, sugarbeet: .11, beet: .12, carrot: .12, potato: .11, cabbage: .16, pumpkin: .20, pea: .12, apple: .12 };

export const fs = () => { const f = F.fm(); f.an ||= []; f.fd ??= 0; f.mu ??= 0; f.br ||= {}; f.yg ||= {}; f.hv ||= []; f.ch9 ||= []; f.sm ||= []; f.bt ||= []; f.nw ||= []; f.fk ||= { hay: 1, turnip: 1, oats: 1 }; f.nx ||= 1; return f; };
export const hooks = { born: null, gone: null };
export const list = k => (S.fm?.an || []).filter(a => !k || a.k === k), house = u => list().filter(a => KIND[a.k].up === u), space = u => ROOM[u][F.lv(u)] || 0, left = u => space(u) - house(u).length, byId = i => list().find(a => a.id === i);
export const br = a => BREED[a.k][a.b], adult = a => a.a >= KIND[a.k].grow, stock = q => 1 + Math.min(4, Math.floor(q * 5)), horse = () => list('horse').some(adult);
export const need = () => list().reduce((n, a) => n + KIND[a.k].eat * (br(a).eat || 1) * (adult(a) ? 1 : .5), 0) * (1 - .1 * sk('fcare')), rack = () => Math.max(6, need() * (F.lv('silo') ? 12 : 3)), dirty = () => (S.fm?.mu || 0) > 8;
export const size = a => { const K = KIND[a.k], t = clamp(a.a / (K.full || K.grow)), s0 = { hen: 1, duck: 1, pig: .34, sheep: .48, goat: .46, cow: .52, horse: .56 }[a.k]; return s0 + (1 - s0) * t * (2 - t) * 1; };

// ---------- time ----------
F.hooks.tick.push(h => { const f = S.fm; if (!f.an?.length && !f.hv?.length) return; fs(); for (let n = Math.ceil(h / 6); n > 0; n--) step9(f, h / Math.ceil(h / 6)); });
function step9(f, h) {
  const d = h / 24, e = need() * d; if (F.lv('silo') && f.fd < need() * 6) fill(); const have = e > 0 ? Math.min(1, f.fd / e) : 1; f.fd = Math.max(0, f.fd - e * have); let mu = 0;
  for (const a of f.an) { const K = KIND[a.k], B = br(a), T = clamp((have > .6 ? .74 : K.graze ? .50 : .36) + (B.calm || 0) + .05 * sk('fcare') - (f.mu > 8 ? .12 : 0)), r = a.m > T ? .16 * (1 - .2 * sk('fcare')) : .45; a.m += (T - a.m) * Math.min(1, r * d); a.a += d * (.4 + .6 * have) * (1 + .2 * sk('fyoung')); mu += K.mu * d * (adult(a) ? 1 : .4); if (K.y && adult(a) && B.amt !== 0) a.g = Math.min(K.cap, (a.g || 0) + h / K.per * (have > .5 ? 1 : K.graze ? .6 : .35)); }
  f.mu = Math.min(16, f.mu + mu); for (let i = 0; i < f.hv.length; i++) f.hv[i] = Math.min(1, f.hv[i] + h / 84 * (1 + .12 * sk('fbee')));
  for (const k of KINDK) { if (!f.br[k] || left(KIND[k].up) < 1) continue; const L = list(k).filter(a => adult(a) && a.m > .6), K = KIND[k]; if (L.length < 2 || ['hen', 'duck'].includes(k) && !L.some(a => br(a).cock)) continue; f.yg[k] = (f.yg[k] || 0) + d * (1 + .25 * sk('fyoung') + (L.some(a => br(a).brood) ? .25 : 0)); if (f.yg[k] >= K.in) { f.yg[k] = 0; born(k, L); } }
}
const pickName = k => { const L = NAMES[k].filter(n => !list().some(a => a.n === n)); return L.length ? L[Math.floor(Math.random() * L.length)] : NAMES[k][Math.floor(Math.random() * NAMES[k].length)] + ' ' + (2 + Math.floor(Math.random() * 8)); };
export function make(k, b, o = {}) { const f = fs(), a = { id: f.nx++, k, b, n: pickName(k), a: KIND[k].grow + 1, m: .6, g: 0, q: .5, v: Math.random(), ...o }; f.an.push(a); return a; }
function born(k, L) { const K = KIND[k], n = Math.min(left(K.up), 1 + Math.floor(Math.random() * K.kid)), P = [...L].sort((a, b) => b.m + b.q - a.m - a.q), hens = P.filter(a => !br(a).cock), p = hens[0] || P[0], r = P.find(a => a !== p && (br(a).cock || !['hen', 'duck'].includes(k))) || P[1], N = []; for (let i = 0; i < n; i++) { const bird = K.up === 'hen', from = bird ? Math.random() < .14 ? r : hens[Math.floor(Math.random() * hens.length)] || p : Math.random() < .5 ? p : r; N.push(make(k, from.b, { a: 0, m: .8, q: clamp((p.q + r.q) / 2 + (Math.random() - .35) * .2 + .02 * sk('fyoung'), .1, 1) })); } fs().nw.push(n > 1 ? `${n} ${K.small === 'kid' ? 'kids' : K.small === 'calf' ? 'calves' : K.small + 's'} have come into the world on your farm.` : `${p.n} has a ${K.small}. ${N[0].n} is still a bit wobbly on ${N[0].v < .5 ? 'her' : 'his'} legs.`); gain(15); hooks.born?.(N); changed('farm'); }

// ---------- what they give ----------
export const ready = a => { const K = KIND[a.k]; return !!K.y && adult(a) && br(a).amt !== 0 && a.g >= K.at; };
export const goodness = (a, sc = .8) => clamp(.20 + .28 * a.m + .30 * a.q + .20 * sc + (br(a).q || 0) + .03 * sk('fmilk'));
export function give(a, sc) { const K = KIND[a.k], B = br(a), n = Math.max(1, Math.round(K.amt * Math.min(a.g, K.cap) * (B.amt || 1) * (.5 + .6 * a.m) * (1 + .06 * sk('fmilk') + sk('w:herd')) * (.86 + .14 * sc))), q = goodness(a, sc), r = { k: K.y, n: F.store(K.y, n, q), want: n, q }; if (K.by) r.by = [K.by[0], F.store(K.by[0], Math.round(K.by[1] * Math.min(a.g, 2)), q)]; a.g = 0; F.fm().an9 = (F.fm().an9 || 0) + 1; changed('farm'); return r; }
export function pet(a, sc = .8) { const first = a.pt !== S.day; a.pt = S.day; a.m = clamp(a.m + (first ? .10 + .10 * sc : .01)); if (first) gain(2); changed('farm'); return first; }
export const moodWord = m => m > .86 ? 'Very happy' : m > .68 ? 'Content' : m > .5 ? 'All right' : m > .34 ? 'Bored and a bit hungry' : 'Hungry, and cross with you';

// ---------- buying, selling, the butcher ----------
export const price = (k, q, a) => Math.round(KIND[k].cost * Math.sqrt(foodK()) * (.7 + .6 * q) * (a < KIND[k].grow ? .5 : 1) * guildOff('farm') / 5) * 5;
export function offers() { const f = fs(); if (f.of?.d === S.day) return f.of.L; const r = RNG(S.day * 613 + 77), L = []; for (const k of KINDK) { if (!F.lv(KIND[k].up)) continue; const B = Object.keys(BREED[k]); for (let i = 0, n = k === 'hen' ? 3 : k === 'horse' ? 1 : 2; i < n; i++) { const b = B[Math.floor(r() * B.length)], q = .25 + .5 * r() * r() + .08 * F.stars() * r(), a = k === 'pig' || r() < .3 ? KIND[k].grow * (.1 + .4 * r()) : KIND[k].grow + 1 + r() * 6; L.push({ k, b, q: clamp(q), a, v: r() }); } if (['hen', 'duck'].includes(k) && !list(k).some(a => br(a).cock) && !L.some(o => o.k === k && BREED[k][o.b].cock)) L.push({ k, b: k === 'hen' ? 'cock' : 'drake', q: .5, a: 9, v: r() }); } f.of = { d: S.day, L }; return L; }
export function buy(o) { const u = KIND[o.k].up; if (left(u) < 1 || !pay(price(o.k, o.q, o.a))) return null; const f = fs(); f.of.L.splice(f.of.L.indexOf(o), 1); const a = make(o.k, o.b, { q: o.q, a: o.a, v: o.v, m: .55, g: .3 }); if (list().length === 1 && f.fd < 3) f.fd = 4; hooks.born?.([a]); changed('farm'); return a; }
export const back = a => Math.round(price(a.k, a.q, a.a) * .6 * (.6 + .5 * a.m));
const gone = a => { const f = fs(); f.an.splice(f.an.indexOf(a), 1); hooks.gone?.(a); };
export function sell(a) { if (a.s) return 0; const c = back(a); gone(a); earn(c, 'farm'); F.fm().inc = (F.fm().inc || 0) + c; changed('farm'); return c; }
export const meat = a => { const K = KIND[a.k]; if (!K.meat) return null; const w = clamp(a.a / (K.full || K.grow), .15, 1) * (.72 + .30 * a.m) * (br(a).meat || 1) * (1 + .08 * sk('fbutch')); return Object.entries(K.meat).map(([k, n]) => [k, Math.max(1, Math.round(n * w))]); };
export function butcher(a) { if (a.s) return null; const M = meat(a), q = clamp(.34 + .26 * a.m + .32 * a.q + (br(a).q || 0) + .03 * sk('fbutch')); gone(a); fs().bt.push({ L: M, q, n: a.n }); changed('farm'); return M; }

// ---------- feed and dung ----------
export function fill(max = 1e9) { const f = fs(), use = {}; let want = Math.min(max, rack() - f.fd); for (const k of Object.keys(FEED).filter(k => f.fk[k] && !f.keep[k] && F.count(k)).sort((a, b) => priceOf(a) / FEED[a] - priceOf(b) / FEED[b])) { if (want <= .01) break; const n = F.take(k, Math.ceil(want / FEED[k])); f.fd += n * FEED[k]; want -= n * FEED[k]; use[k] = n; } f.fd = Math.min(rack(), f.fd); return use; }
export const canFill = () => { const f = fs(); return rack() - f.fd > .5 && Object.keys(FEED).some(k => f.fk[k] && !f.keep[k] && F.count(k)); };
export const sackCost = () => Math.round(Math.max(4, rack() - fs().fd) * 11 * foodK() * (1 - .1 * sk('fseed')));
export function sack() { if (!pay(sackCost())) return false; fs().fd = rack(); changed('farm'); return true; }
export function muck(sc = .8) { const f = fs(), n = Math.floor(f.mu * (.8 + .2 * sc)); f.mu = 0; if (n) F.store('dung', n, .7); for (const a of f.an) a.m = clamp(a.m + .05); changed('farm'); return n; }

// ---------- bees ----------
export const hives = () => [0, 3, 8][F.lv('bees')], syncHives = () => { const f = fs(); while (f.hv.length < hives()) f.hv.push(.55 + Math.random() * .4); };
export function honey(i, sc) { const f = fs(), v = f.hv[i], n = Math.round(50 * v * (1 + .10 * sk('fbee') + sk('w:herd')) * (.8 + .2 * sc)), q = clamp(.46 + .36 * sc + .05 * sk('fbee')); f.hv[i] = 0; const m = F.store('honey', n, q), w = F.store('beeswax', Math.round(8 * v), q); changed('farm'); return { k: 'honey', n: m, q, w }; }

// ---------- the dairy ----------
// from: what goes in, per 10 of it: out. d: days until it's ripe
export const MAKE = {
  butter: { from: 'milk', out: 9, d: 0, how: 'churn', t: 'Ready at once.' }, cream: { from: 'milk', out: 6, d: 0, how: 'churn', t: 'Ready at once.' }, cheese: { from: 'milk', out: 6.5, d: 2, how: 'curd', t: 'Two days to ripen, and better after four or five.' }, goatcheese: { from: 'goatmilk', out: 6, d: 1, how: 'curd', t: 'One day on the shelf.' }, bluecheese: { from: 'milk', out: 4.6, d: 4, how: 'curd', l: 2, t: 'Four days in the cellar.' },
};
export const batch = () => [0, 140, 420][F.lv('dairy')], shelves = () => [0, 3, 9][F.lv('dairy')];
export function make9(k, n, sc) { const M = MAKE[k], f = fs(), q0 = f.st[M.from]?.q ?? .7, m = F.take(M.from, Math.min(n, batch())); if (!m) return null; const q = clamp(.12 + .5 * q0 + .30 * sc + .05 * sk('fdairy') + .04), o = Math.max(1, Math.round(m / 10 * M.out * (1 + .05 * sk('fdairy')))); if (!M.d) { const r = { k, n: F.store(k, o, q), q }; changed('farm'); return r; } f.ch9.push({ k, n: o, q, t: F.now() }); changed('farm'); return { k, n: o, q, wait: M.d }; }
export const ripe9 = c => (F.now() - c.t) / 24 >= MAKE[c.k].d, qNow = c => clamp(c.q + Math.min(.14, Math.max(0, (F.now() - c.t) / 24 - MAKE[c.k].d) * .035));
export function fetch9(c) { const f = fs(), i = f.ch9.indexOf(c); if (i < 0 || !ripe9(c)) return 0; const n = F.store(c.k, c.n, qNow(c)); if (!n) return 0; f.ch9.splice(i, 1); changed('farm'); return n; }

// ---------- the smokehouse ----------
export const SMOKE = { ham: { from: 'pork', out: 11, d: 2 }, bacon: { from: 'pork', out: 25, d: 1.5 } };
export function smoke(k, n, sc = .8) { const M = SMOKE[k], f = fs(), q0 = f.st[M.from]?.q ?? .7; if (f.sm.length > 2) return 0; const m = F.take(M.from, Math.min(n, 160)); if (!m) return 0; f.sm.push({ k, n: Math.round(m / 10 * M.out), q: clamp(.16 + .55 * q0 + .26 * sc + .03 * sk('fbutch')), t: F.now() }); changed('farm'); return m; }
export const smoked = c => (F.now() - c.t) / 24 >= SMOKE[c.k].d;
export function unhook(c) { const f = fs(); if (!smoked(c)) return 0; const n = F.store(c.k, c.n, c.q); if (!n) return 0; f.sm.splice(f.sm.indexOf(c), 1); changed('farm'); return n; }

// ---------- the mill ----------
export const GRIST = { wheat: 1.35, lark: 1.35, rye: 1.2, corn: 1.15, oats: 1.1, barley: 1.1 };
export function grind(k, n, sc) { const q = S.fm.st[k]?.q ?? .7, m = F.take(k, n); if (!m) return null; const o = Math.round(m * GRIST[k]), q9 = clamp(.10 + .5 * q + .42 * sc), out = k === 'lark' ? 'larkf' : 'flour', r = { k: out, n: F.store(out, o, q9), q: q9 }; changed('farm'); return r; }

F.hooks.can = k => k === 'egg' ? list('hen').length + list('duck').length > 1 : k === 'milk' || k === 'cream' || k === 'butter' || k === 'cheese' ? list('cow').some(adult) && (k === 'milk' || F.lv('dairy') > 0) : k === 'goatcheese' ? list('goat').some(adult) && F.lv('dairy') > 0 : k === 'bluecheese' ? list('cow').some(adult) && F.lv('dairy') > 1 : k === 'honey' || k === 'beeswax' ? F.lv('bees') > 0 : k === 'wool' ? list('sheep').some(adult) : k === 'sausage' ? list('pig').length > 0 : k === 'ham' || k === 'bacon' ? list('pig').length > 0 && F.lv('smoke') > 0 : k === 'chicken' ? list('hen').length > 3 : k === 'truffle' ? list('pig').some(a => br(a).nose && adult(a)) : false;
F.hooks.price = () => horse() ? 1.06 : 1;

// ---------- every morning ----------
export function morning(L) {
  if (!F.own()) return; const f = fs(); syncHives(); for (const b of f.bt) { const s = b.L.map(([k, n]) => { const m = F.store(k, n, b.q); return `${m} ${ING[k].n[m === 1 ? 0 : 1]}`; }); L.push(`The butcher’s boy has brought back what became of ${b.n}: ${s.join(', ')}. It’s in the barn.`); } f.bt = [];
  for (const t of f.nw.splice(0).slice(0, 3)) L.push(t); const P = list('pig').filter(a => adult(a) && a.m > .5); let tr = 0; for (const a of P) if (Math.random() < (br(a).nose ? .30 : .05) * (F.lv('orchard') ? 1.4 : 1)) tr += br(a).nose ? 1 + Math.floor(Math.random() * 3) : 1; if (tr) { const n = F.store('truffle', tr, .6 + Math.random() * .35); if (n) L.push(`${(P.find(a => br(a).nose) || P[0]).n} has been digging under the trees and found ${n === 1 ? 'a truffle' : `${n} truffles`}. You got there just in time.`); }
  const c = list('cow').filter(ready).length, g = list('goat').filter(ready).length, e = list().filter(a => KIND[a.k].y === 'egg' && ready(a)).length, w = list('sheep').filter(ready).length, T = []; if (c) T.push(c === 1 ? 'the cow wants to be milked' : `${c} cows want to be milked`); if (g) T.push(g === 1 ? 'the goat wants to be milked' : `${g} goats want to be milked`); if (e) T.push('there are eggs in the nests'); if (w) T.push(w === 1 ? 'a sheep is ready to be shorn' : `${w} sheep are ready to be shorn`); const h = f.hv.filter(v => v > .9).length; if (h) T.push(h === 1 ? 'a beehive is full' : `${h} beehives are full`); if (T.length) L.push('On your farm, ' + (T.length > 1 ? T.slice(0, -1).join(', ') + ' and ' + T.at(-1) : T[0]) + '.'); if (f.an.length && f.fd < need() * .5) L.push('The racks on your farm are nearly empty. The animals are eating grass, and they’re not happy about it.');
}
void CROP; void nameOf;
