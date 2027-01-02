// Food: what is in your larder, how fresh it is, what you have eaten and what it does for you, which recipes you know, and what comes of it when you cook without one.
// The lists are in foodstuff.js, the work at the stove is in craft_cook.js, the windows are in kitchen.js.
import { rankAny, S, changed, pay, guildOff, guest9 } from './state.js';
import { ING, IK, DISH, DK, WAY } from './foodstuff.js';
import { extra as townExtra } from './townlife.js';
import { toast, thumb } from './ui.js';
import { sfx } from './audio.js';
import { gain, XP, sk } from './skills.js';
import { say as sayStat, soft } from './wear.js';
import { RNG, clamp } from './core.js';
import { hook as larder9 } from './larder.js';
import { whole } from './foodkit.js';
import { served, freeDish } from './dishkit.js';

let G = null; export const bind = g => { G = g; };
// l: ingredients { n, q: how good, d: the day they came in }, c: cooked food [{ r, q, n, d }], bk: the same two again, for the basket that goes with you
// k: recipes that you know { n: times cooked, b: your best }, fx: what you have eaten, tr: what you have tried without a recipe, ls: shopping list, hn: hints that you were given
const OLD = { stew: 'fishstew', pie: 'harbourpie', eel: 'eelmust', onion: 'onionsoup', lamb: 'lambrose', beans: 'beans', pudding: 'honeypud', crab: 'dresscrab', oyster: 'oysterice', hbread: 'cheesetoast', hchant: 'omelette', hberry: 'berrytart', hhoney: 'honeycake', htruffle: 'truffleegg' };
export const ck = () => {
  let c = S.ck; if (c?.bk) return c; c = S.ck ||= {}; c.l ||= {}; c.c ||= []; c.k ||= {}; c.fx ||= {}; c.tr ||= []; c.ls ||= {}; c.hn ||= {}; c.sh ||= {}; c.bk ||= { l: {}, c: [] }; c.n ||= 0; for (const r of DK) if (DISH[r].s === 'start') c.k[r] ||= { n: 0, b: 0 };
  if (S.meal && S.day <= S.meal.d) c.fx.meal = { r: OLD[S.meal.k] || 'beans', q: .8, e: S.meal.d * 18 + 16 }; delete S.meal; return c;
};
const lc = t => t[0].toLowerCase() + t.slice(1);

// ---------- time ----------
export const now = () => S.day * 18 + clamp(S.hour || 6, 6, 24) - 6; // only the hours that you are awake count
const until = e => { const d = Math.floor(e / 18), h = 6 + e % 18, H = Math.floor(h), t = `${H % 12 || 12}${h - H >= .5 ? ':30' : ''} ${H < 12 || H === 24 ? 'in the morning' : H < 18 ? 'in the afternoon' : 'in the evening'}`; return d === S.day ? `until ${t}` : d === S.day + 1 ? `until ${t} tomorrow` : `for ${d - S.day} days`; };

// ---------- the larder, and the basket ----------
export const home = () => ck(), basket = () => ck().bk;
export const ROOM = [12, 18, 26, 36], room = () => ROOM[ck().bs || 0] + 4 * sk('kbask'), inBasket = () => Object.values(basket().l).reduce((a, q) => a + q.n, 0) + basket().c.reduce((a, q) => a + q.n, 0);
// what you have picked in the forest is kept somewhere else (S.fd), and counts as well. A comb of honey is eight spoons
const FD = { chanterelle: ['chant', 1], blackberry: ['berry', 1], honey: ['honey', 8], truffle: ['truffle', 1], samphire: ['samph', 1], ginger: ['ginger', 1], cloudberry: ['cloudb', 1], char: ['icefish', 1], pricklypear: ['pear', 1], hazelnut: ['nut', 1] };
export const out9 = { wild: 0 }; // 1: you are cooking in the forest, and have what you have picked there with you
export const cooks = () => !!(S.own?.stove || S.mn?.done?.mkitchen || (S.up?.camp || 0) >= 3 || S.inn?.own || guest9('inn'));
export const pocket = (k, n, q = .8) => add(inBasket() + n <= room() ? basket() : home(), k, n, q); // what you find on the way
const wild = (st, k) => (st === S.ck || out9.wild) && FD[k] ? Math.floor((S.fd?.[FD[k][0]] || 0) * FD[k][1]) : 0;
export const have = (st, k) => (st.l[k]?.n || 0) + wild(st, k); larder9.have = have;
export const keeps = (k, st) => ING[k].k * (st === S.ck ? [1, 1.5, 2.5][ck().ice || 0] : 1) * (1 + sk('w:fresh') + .15 * sk('kkeep'));
export const fresh = (k, d, st = S.ck) => { const K = keeps(k, st), a = S.day - d; return !K || a <= K ? 1 : Math.max(.35, 1 - .65 * (a - K) / (K * 2)); };
export const freshOf = (st, k) => st.l[k] ? fresh(k, st.l[k].d, st) : 1;
export const FRESH = f => f > .97 ? 'Fresh' : f > .75 ? 'Past its best' : f > .5 ? 'Wilting' : 'Old';
export function add(st, k, n = 1, q = .7, d = S.day) { const e = st.l[k] ||= { n: 0, q, d }, t = e.n + n; e.q = (e.q * e.n + q * n) / t; e.d = Math.round((e.d * e.n + d * n) / t); e.n = t; S.seen['f_' + k] = 1; }
// takes n of them, and says how good they were, from 0 to 1
export function take(st, k, n = 1) { const e = st.l[k], m = Math.min(n, e?.n || 0); let q = 0; if (m) { q += m * (.55 + .45 * e.q) * freshOf(st, k); e.n -= m; if (e.n < .001) delete st.l[k]; } let r = n - m; if (r > 0 && wild(st, k)) { const [f, c] = FD[k], w = Math.ceil(r / c); S.fd[f] = Math.max(0, S.fd[f] - w); const back = w * c - r; if (back > 0) add(st, k, back, .9); q += r * .96; r = 0; } return n - r ? q / (n - r) : 0; }
// '@fruit' means anything of that kind: what you have most of
export const fits = (g, k) => g === '@veg' ? ['veg', 'root'].includes(ING[k].g) : ING[k].g === g.slice(1);
export const pickFor = (st, g, n, not = [], want) => { const L = IK.filter(k => fits(g, k) && !not.includes(k) && have(st, k) >= n && (k !== 'truffle' || g !== '@fungus')); return want && L.includes(want) ? want : L.sort((a, b) => ING[a].p - ING[b].p)[0]; };
// everything that a dish needs, m times: [{ k, n, have, g }]
export const needs = (r, st = home(), m = 1, sw = {}) => { const L = [], used = []; for (const [k, n] of Object.entries(DISH[r].i)) { const kk = k[0] === '@' ? pickFor(st, k, n * m, [...used, ...Object.keys(DISH[r].i)], sw[k]) : k; if (kk) used.push(kk); L.push({ k: kk, g: k[0] === '@' ? k : null, n: n * m, have: kk ? have(st, kk) : 0 }); } return L; };
export const can = (r, st, m) => needs(r, st, m).every(q => q.k && q.have >= q.n);
export const ANY = { '@fruit': 'fruit', '@veg': 'vegetables', '@root': 'root vegetables', '@meat': 'meat', '@fungus': 'mushrooms', '@fish': 'fish' };
export const many = (k, n) => `${n === 1 ? 'a' + (/^[aeiou]/.test(ING[k].n[0]) ? 'n' : '') : n} ${ING[k].n[n === 1 ? 0 : 1]}`;
export const list = L => L.length < 2 ? L[0] || '' : L.slice(0, -1).join(', ') + ' and ' + L.at(-1);

// ---------- cooked food ----------
export const dfresh = c => { const D = DISH[c.r], a = S.day - c.d, K = D?.keep ? 0 : D?.pk ? 3 : 1; return !K || a <= K ? 1 : Math.max(.5, 1 - .14 * (a - K)); };
export const nameOf = c => c.nm || DISH[c.r]?.n || 'Something';
export function made(st, r, q, n, o = {}) { const mk = DISH[r]?.mk; if (mk && !o.keep) { add(st, mk[0], mk[1] * n, q); return null; } const e = st.c.find(c => c.r === r && c.d === S.day && Math.abs(c.q - q) < .04 && c.nm === o.nm && c.bo === o.bo); if (e) { e.q = (e.q * e.n + q * n) / (e.n + n); e.n += n; return e; } const c = { r, q, n, d: S.day, ...o }; st.c.push(c); return c; }
export const portions = r => ({ meal: 2, snack: 3, drink: 2 })[DISH[r]?.t || 'meal'];
export const lose = (st, c, n = 1) => { c.n -= n; if (c.n <= 0) st.c.splice(st.c.indexOf(c), 1); };

// ---------- eating ----------
export const goodDay = () => !!sk('kcap') && S.ck?.gd === S.day; // you have cooked something very good today
export const amount = q => (.6 + .6 * clamp(q)) * (1 + .08 * sk('kstrong') + (goodDay() ? .10 : 0)), hoursFor = (r, q) => Math.round((DISH[r].h * (.7 + .5 * clamp(q)) * (1 + .10 * sk('klast'))) * 2) / 2;
export const effect = (r, q = .7, x = null) => (x || DISH[r]?.e || []).map(([b, v]) => sayStat(b, soft(b, v * amount(q))));
export const active = () => { const f = ck().fx, t = now(), L = []; for (const k in f) if (f[k].e > t) L.push({ slot: k, ...f[k] }); else delete f[k]; return L; };
export const gives = () => !S ? [] : active().flatMap(f => (f.x || DISH[f.r]?.e || []).map(([b, v]) => [b, v * amount(f.q) * (f.m || 1)]));
export const SLOT = { meal: 'Meal', snack: 'Snack', drink: 'Drink' };
export const hooks = { ate: [], made: [], learnt: [] }; // other files join in here
// q: how good it is. quiet: whoever calls says something about it
export function eat(r, q, o = {}) {
  const D = DISH[r], c = ck(); if (!D) return false; c.fx[D.t] = { r, q, e: now() + hoursFor(r, q), m: 1 + sk('w:feast') }; c.eaten = (c.eaten || 0) + 1; (c.had ||= {})[r] = (c.had[r] || 0) + 1; changed('wear'); sfx(D.t === 'drink' ? 'drink' : 'leaf'); if (!o.quiet) toast(`${D.n}. ${line9(r, q)} It lasts ${until(c.fx[D.t].e)}.`, 'good', 7000); for (const f of hooks.ate) f(r, q, o); return true;
}
export const line9 = (r, q, x) => effect(r, q, x).map(t => /[.!?]$/.test(t) ? t : t + '.').join(' ');
export const sayFx = f => `${line9(f.r, f.q, f.x)} It lasts ${until(f.e)}.`, fxName = f => f.n || DISH[f.r].n;
townExtra.push(['Food', { gives }]);

// ---------- recipes ----------
export const knows = r => !!ck().k[r], known = () => DK.filter(knows), openly = () => DK.filter(r => DISH[r].s !== 'hidden').length;
export function learn(r, how = '') { const c = ck(); if (c.k[r]) return false; c.k[r] = { n: 0, b: 0 }; delete c.hn[r]; gain(XP.page); sfx('page'); toast(`New recipe: ${lc(DISH[r].n)}.${how ? ' ' + how : ''}`, 'good', 7000); changed('recipes'); for (const f of hooks.learnt) f(r); return true; }
// who tells you what, and how well you have to know them (folk.js)
export const TELLS = { bread: ['dorcas', 0], honeycake: ['dilys', 1], onionsoup: ['roz', 1], fishstew: ['roz', 2], beans: ['bram', 0], grillherring: ['tobit', 0], hotchoc: ['mina', 1], chickensoup: ['agathe', 1], lambrose: ['tamsin', 1], beetsoup: ['yrsa', 0], applepie: ['nan', 1], porkplum: ['hanne', 1], honeypud: ['roz', 3] };
// the old recipes that somebody wrote down and lost
export const PAGES = DK.filter(r => DISH[r].s === 'find');
export function page(where) { const L = PAGES.filter(r => !knows(r)); if (!L.length) return null; const r = L[Math.floor(Math.random() * L.length)]; learn(r, where || ''); return r; }
export const BOOKS = [
  { k: 'plain', n: 'Plain Cooking', by: 'A Housekeeper', p: 60, r: ['omelette', 'peasoup', 'ryebread', 'scones'], d: 'A thin book with a greasy cover. Somebody has written “more butter” in it, eleven times.' },
  { k: 'sunday', n: 'The Sunday Table', by: 'Honor Pettifer', p: 220, r: ['beefstew', 'roastchicken', 'shepherd', 'dumpling', 'tomatosoup'], d: 'Big pans, long evenings, and what to do with the bones.' },
  { k: 'jars', n: 'Jars and Pastry', by: 'Honor Pettifer', p: 420, r: ['berrytart', 'pickles', 'jam'], d: 'How to keep a summer in a cupboard.' },
  { k: 'guests', n: 'When There Are Guests', by: 'A. de Merrow', p: 1600, r: ['risotto', 'rabbitmus', 'salmondill', 'lemontart'], d: 'Written by a cook who only ever worked in large houses, and didn’t enjoy it.' },
];
export const readBook = b => { const L = b.r.filter(r => !knows(r)); (ck().bks ||= {})[b.k] = 1; for (const r of L) { ck().k[r] = { n: 0, b: 0 }; delete ck().hn[r]; } gain(XP.page); sfx('page'); changed('recipes'); toast(`Now you know how to make ${list(L.map(r => lc(DISH[r].n)))}.`, 'good', 8000); for (const r of L) for (const f of hooks.learnt) f(r); };
// one is enough for a good cook who has done it often: by heart
export const HEART = 3, heartAt = () => HEART - sk('kheart'), byHeart = r => (ck().k[r]?.n || 0) >= heartAt();
// the dish is done
export const skill9 = () => sk('w:taste') + .5 * sk('w:touch') + .01 * sk('ktaste'); // what you wear and know, on top of how well it went
export function finish(st, r, q, n, o = {}) {
  const c = ck(), e = c.k[r]; c.n += 1; if (e) { e.n += 1; e.b = Math.max(e.b, q); } if (q >= .9) c.gd = S.day; const p = Math.max(1, Math.round(portions(r) * n)) + (Math.random() < .15 * sk('kport') ? 1 : 0), it = made(st, r, q, p, o); gain((14 + 9 * (DISH[r]?.l || 1)) * (.4 + q) * (o.heart ? .35 : 1)); changed('larder'); for (const f of hooks.made) f(r, q, p, o); return { it, p };
}

// ---------- shops ----------
// young: somebody who has hardly earned anything yet sells to neighbours, for small change. It's over after about 9,000 crowns, or as a Journeyman
export const young = () => rankAny() > 1 ? 1 : Math.min(1, Math.max(.1, Math.sqrt((S?.stat?.earned || 0) / 9000))), foodK = () => [.5, .75, 1.15, 1.8, 2.9, 4.8][Math.min(5, rankAny())] * young(); // the town pays more, and asks for more, the better known you are
export const SELLS = {
  market: { n: 'Posy Larkin', sub: 'Vegetables, fruit and herbs. It all came in on a cart this morning', s: 'm' }, grocer: { n: 'Alban Grice', sub: 'Flour, sugar, spices, and a very old set of scales', s: 'g' }, butcher: { n: 'Gudrun Thwaite', sub: 'Meat, milk, butter and cheese', s: 'd' }, harbour: { n: 'Kester Doyle', sub: 'Whatever was in the nets this morning', s: 'h' },
  bakery: { n: 'Dorcas Finch', sub: 'Bread, still warm', s: 'b' }, ship: { n: 'From the hold', sub: 'Things that don’t grow here', s: 'i', q: .82 }, village: { n: 'From the forest', sub: 'What people in Low Alder have picked, and what they have shot', s: 'w', q: .85, not: ['truffle', 'char', 'cloudberry', 'pricklypear'] },
};
const seed = (w, k) => RNG((S.day * 131 + w.length * 977 + [...(w + k)].reduce((a, c) => (a * 33 + c.charCodeAt(0)) % 99991, 7)) >>> 0);
export const counter = w => { const s = SELLS[w], sh = ck().sh; if (sh.d !== S.day) { for (const k in sh) delete sh[k]; sh.d = S.day; } const got = sh[w] ||= {}; return IK.filter(k => ING[k].s.includes(s.s) && !s.not?.includes(k)).map(k => { const r = seed(w, k), here = r() < (ING[k].k ? .82 : .96) || w === 'bakery', n = Math.round((ING[k].k ? 6 : 14) + r() * 10), deal = r() < .1 ? .7 : .9 + r() * .25; return here ? { k, n: Math.max(0, n - (got[k] || 0)), p: Math.max(1, Math.round(ING[k].p * foodK() * deal * friend(w)[0] * (1 - .05 * sk('kbuy')) * guildOff('cook') * 10) / 10), q: clamp((s.q || .62) + r() * .24 + friend(w)[1]), deal: deal < .75 } : null; }).filter(Boolean); };
export const cost = (o, n) => Math.max(1, Math.ceil(o.p * n));
const friend = w => hooks.friend?.(w) || [1, 0]; // somebody you know sells it to you: [price, how much better]
export function buyIt(w, o, n) { n = Math.min(n, o.n); if (n < 1) return false; if (!pay(cost(o, n))) { toast('You don’t have enough money for it.', 'bad'); return false; } add(home(), o.k, n, o.q); hooks.need?.('farm'); const g = ck().sh[w]; g[o.k] = (g[o.k] || 0) + n; const ls = ck().ls; if (ls[o.k]) { ls[o.k] -= n; if (ls[o.k] <= 0) delete ls[o.k]; } sfx('coins', 2); changed('larder'); return true; }
// what you still have to buy for a dish goes on the list
export const onList = (r, m = 1) => { const ls = ck().ls; let n = 0; for (const q of needs(r, home(), m)) { if (!q.k) { const k = IK.filter(k => fits(q.g, k) && /[mdgh]/.test(ING[k].s)).sort((a, b) => ING[a].p - ING[b].p)[0]; ls[k] = Math.max(ls[k] || 0, q.n); n++; } else if (q.have < q.n) { ls[q.k] = Math.max(ls[q.k] || 0, q.n - q.have); n++; } } changed('larder'); return n; };
export const listOf = () => Object.entries(ck().ls);

// ---------- without a recipe ----------
const TASTE = { s: 'something sweet', a: 'something sour', t: 'something salty', r: 'something rich', h: 'something hot', e: 'something earthy', n: 'something fresh', b: 'something bitter' };
export const waysOf = r => { const w = DISH[r].w, L = ['dough', 'oven', 'pot', 'pan', 'fire'].filter(k => w.includes(k)); return L.length ? L : ['cold']; };
const SEAS = ['salt', 'pepperc'], RAW = ['potato', 'flour', 'larkf', 'rye', 'cornmeal', 'rice', 'barley', 'beef', 'pork', 'chicken', 'duck', 'lamb', 'rabbit', 'venison', 'sausage', 'bacon', 'mussel', 'cod', 'herring', 'crab', 'shrimp', 'egg', 'bean', 'chestnut', 'palecap', 'glowcap', 'lard'];
// L: { ingredient: how many }, way: one of WAY. Says what comes of it, before anybody has cooked it
export function judge(L, way) {
  const K = Object.keys(L); let near = null;
  for (const r of DK) { const D = DISH[r]; if (D.s === 'guild' || D.s === 'story') continue; const free = new Set(K), E = Object.entries(D.i); let hit = 0, few = 0; const miss = []; for (const [k, n] of E.sort((a, b) => (a[0][0] === '@') - (b[0][0] === '@'))) { const kk = k[0] === '@' ? [...free].find(q => fits(k, q)) : free.has(k) ? k : null; if (kk) { free.delete(kk); hit++; if (L[kk] < n) few++; } else miss.push(k); } const over = [...free].filter(k => !SEAS.includes(k)).length, w = waysOf(r).includes(way);
    if (!miss.length && !over && w) return few ? { o: 'few', r } : { o: 'hit', r }; const sc = hit / E.length - over * .18 + (w ? .05 : 0); if (hit >= 2 && sc >= .55 && over < 2 && (!near || sc > near.sc)) near = { sc, r, miss, w, over }; }
  const t = K.map(k => ING[k].x).join(''), g = K.map(k => ING[k].g), is = (...q) => K.some(k => q.includes(k)), G9 = (...q) => g.some(k => q.includes(k)), sweet = is('sugar', 'honey', 'cocoa', 'vanilla', 'cinnamon'); let bad = 0; const why = [];
  const no = (n, w) => { bad += n; why.push(w); };
  if (G9('fish') && (sweet || G9('fruit') && !is('lemon', 'orange'))) no(2, 'Fish and sweet things don’t like each other.'); if (is('cocoa') && (G9('fish') || is('garlic', 'cabbage', 'mustard', 'cucumber'))) no(3, 'Not everything gets better with cocoa.'); if (is('mustard', 'garlic', 'onion', 'leek') && sweet && !G9('meat')) no(1, 'That was too sweet for onions, and too much onion for a pudding.'); if (K.length > 5) no(1, 'There was too much in it, and you couldn’t taste any of it.');
  if (way === 'fire' && G9('dairy', 'grain', 'leaf', 'sweet') && !is('loaf', 'cheese')) no(3, 'Half of it ran into the fire, and the other half caught fire.'); if (way === 'cold' && K.some(k => RAW.includes(k))) no(3, 'You really can’t eat that raw.'); if (way === 'oven' && is('milk', 'tea') && !G9('grain', 'egg')) no(1, 'Most of it boiled over.'); if (way === 'pan' && is('milk', 'tea', 'cocoa', 'sugar') && !is('flour', 'egg')) no(2, 'It burned before it was hot.'); if (!G9('root', 'veg', 'meat', 'fish', 'grain', 'dairy', 'egg', 'fungus', 'fruit', 'nut')) no(2, 'Spices on their own aren’t a meal.');
  const good = +G9('fat') + +G9('herb') + +G9('spice') + +/t/.test(t) + +/a/.test(t) + (G9('meat', 'fish', 'egg', 'fungus') ? 1 : 0) + (G9('root', 'veg', 'fruit') ? 1 : 0); const o = bad >= 3 ? 'ruin' : bad === 2 ? 'odd' : good >= 3 && !bad ? 'ok' : 'dull'; let hint = '';
  if (near && o !== 'ruin') { const D = DISH[near.r]; if (!near.miss.length && !near.over) hint = 'Those are the right things. It has to be cooked in another way.'; else if (near.miss.length) { const m = near.miss[0], q = m[0] === '@' ? ANY[m] : null, x = q || (ING[m].x ? TASTE[ING[m].x[0]] : 'something to hold it together'); hint = !near.over && sk('kfind') > 1 ? `It’s nearly something. What’s missing is ${near.miss.map(m => m[0] === '@' ? ANY[m] : lc(ING[m].n[1])).join(' and ')}.` : near.over ? 'Part of it is very good. One thing in it doesn’t belong there.' : `It’s nearly something. It’s still missing ${x}${near.miss.length > 1 ? ', and maybe one more thing' : ''}.`; } else hint = 'It would be very good, if you left one thing out.'; void D; }
  return { o, hint, near: near?.r, why: why[0] };
}
// 'odd' food does something to you for a while. Nothing that hurts, and nothing that stays
export const ODD = { hic: ['You have the hiccups.', 'The hiccups are gone.'], loud: ['Your stomach is making a speech.', 'Your stomach has nothing more to say.'], warm: ['Your ears are glowing. You can feel it.', 'Your ears have calmed down.'] };
export const oddly = () => { const K = Object.keys(ODD), k = K[Math.floor(Math.random() * K.length)], c = ck(); c.odd = { k, e: now() + 2 }; toast(ODD[k][0], 'bad', 6000); };
let oddT = 9; export function tick(dt) { const o = S.ck?.odd; if (!o || (oddT -= dt) > 0) return; oddT = 11 + Math.random() * 16; if (now() > o.e) { toast(ODD[o.k][1], '', 4000); delete S.ck.odd; return; } if (o.k === 'hic') { sfx('pop', .5); const w = G?.cur?.w || G?.cur; if (w && typeof w.pitch === 'number') w.pitch += .035; } else if (o.k === 'loud') sfx('creak', .5); }
export const tried = (L, way) => ck().tr.find(t => t.w === way && t.i.length === Object.keys(L).length && t.i.every(k => L[k]));
export const note = (L, way, o, r, hint) => { const t = tried(L, way), i = Object.keys(L); if (t) Object.assign(t, { o, r, h: hint }); else { ck().tr.unshift({ i, w: way, o, r, h: hint }); if (ck().tr.length > 60) ck().tr.pop(); } };
export { WAY };

// ---------- what is in it? (after eating something good somewhere) ----------
// The things that are in it, and others that might be
export const guessFor = r => { const r0 = RNG(r.length * 71 + r.charCodeAt(0) * 13 + r.charCodeAt(1)), T = Object.keys(DISH[r].i).filter(k => k[0] !== '@'), gs = T.map(k => ING[k].g), N = IK.filter(k => !T.includes(k) && ING[k].p < 25 && !['palecap', 'glowcap', 'char'].includes(k)); const near = N.filter(k => gs.includes(ING[k].g)); const L = [...T]; while (L.length < Math.max(9, T.length + 4)) { const P = L.length < T.length + 4 ? near : N, k = P[Math.floor(r0() * P.length)]; if (k && !L.includes(k)) L.push(k); } return L.map(k => [r0(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]); };

// ---------- pictures for the windows ----------
const free = g => freeDish(g);
export const pic = k => thumb('fk' + k, () => whole(k), { k: 1.3, y: 1.5, dim: .62, free }), dpic = r => thumb('dk' + r, () => served(r), { k: 1.5, y: 2.1, dim: .62, free });
