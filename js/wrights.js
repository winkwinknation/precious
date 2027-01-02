// The seven people who make what stands in a workshop: locks, cabinets, hearths, barrels, pots, tools, and whole rooms.
// What they sell, how it is ordered and delivered, how they come to trust you, and what they say. Their shops are in wrightrooms.js.
// S.sh9: n = how many things you have bought from each of them, del = what is on order, wall = what you have given them in exchange, hi = who has met you, go = whose shop the compass leads to
import { prem9, has9, S, UP, STORE, SROOM, pay, changed, itemValue, itemName } from './state.js'; import * as Dw from './dwell.js';
import { isClock } from './clocks.js'; import { isArms } from './arms.js'; import { isWood } from './joins.js'; import { isGlass } from './glass.js'; import { colours } from './glasscolour.js';
import { CAST } from './people.js';
import { OUT, KEEPS } from './hours.js';
import { TALK2 } from './folk.js';
import { say, chain, topic, bye, start9 } from './story.js'; import { trades$cameAs as cameAs } from './core.js';
import { el, btn, fmt, close, toast } from './ui.js';
import { sfx } from './audio.js';
import * as P from './panels.js';
import * as Follow from './follow.js'; import { PLACES } from './city.js';

let G = null;
export const st = () => { const s = S.sh9 ||= {}; s.n ||= {}; s.del ||= []; s.wall ||= {}; s.hi ||= {}; s.told ||= {}; return s; };

// ---------- who makes what ----------
export const SHOPS = {
  lock: { by: 'sidonie', n: 'Sidonie Kilby', shop: 'Kilby\u2019s locks', what: 'Locks, chests and strongrooms', st: ['coin'], likes: 'clock', like: 'a clock' },
  fitter: { by: 'jasper', n: 'Jasper Sedge', shop: 'Sedge, cabinets and shelves', what: 'Racks, cabinets and shelves', st: ['ingot', 'gem', 'piece'], up: ['rack', 'mrack', 'dtab', 'crail', 'cstand', 'cwheel', 'cloom', 'choop'], sr: 1, likes: 'glass', like: 'something made of glass' },
  stove: { by: 'ulrike', n: 'Ulrike Harth', shop: 'Harth\u2019s hearths', what: 'Hearths, furnaces and ovens', up: ['furnace', 'forge', 'fbellow', 'pot', 'goven', 'dbed', 'ciron'], likes: 'arms', like: 'something that has been forged' },
  cooper: { by: 'hamish', n: 'Hamish Staveley', shop: 'Staveley\u2019s cooperage', what: 'Barrels, tubs, bins and carts', st: ['ore'], up: ['ftub', 'wsteam', 'mcart', 'mtwo', 'cvat'], likes: 'wood', like: 'something made of wood' },
  potter: { by: 'nerys', n: 'Nerys Cobbold', shop: 'Cobbold\u2019s pottery', what: 'Crucibles, moulds and pots', up: ['mould', 'gpot', 'gsmall', 'dflask'], likes: 'jewel', like: 'a piece of jewellery' },
  tools: { by: 'dorothea', n: 'Dorothea Whetstone', shop: 'Whetstone\u2019s tools', what: 'Tools for every trade', up: ['fanvil', 'fhammer', 'fstone', 'wsaw', 'wplane', 'wlathe', 'wchisel', 'cutter', 'lathe', 'timer', 'burin', 'gpipe', 'gtools', 'cshear', 'cneedle', 'cmach', 'cprint'], likes: 'arms', like: 'something that has been forged' },
  build: { by: 'gideon', n: 'Gideon Plumb', shop: 'Plumb, master builder', what: 'Roofs, cellars, barns, and houses to let', likes: 'wood', like: 'something made of wood' },
};
export const MAKER = {}, KEEPER = {}; for (const id in SHOPS) { const q = SHOPS[id]; KEEPER[q.by] = id; for (const k of q.up || []) MAKER['up:' + k] = id; for (const k of q.st || []) MAKER['st:' + k] = id; if (q.sr) MAKER.sr = id; }
// In which workshop a tool is of any use, and whether you have that workshop
const ROOMOF = { smithy: ['forge', 'fanvil', 'fhammer', 'fbellow', 'ftub', 'fstone'], joinery: ['wsaw', 'wplane', 'wlathe', 'wchisel', 'wsteam', 'rack'], clocks: ['cutter', 'lathe', 'timer', 'burin', 'pot'], glassworks: ['gpipe', 'gtools', 'gpot', 'goven', 'gsmall'], sm_trade: ['mrack', 'mcart', 'mtwo'], sm_delve: ['dtab', 'dbed', 'dflask'], sm_cloth: ['cshear', 'cneedle', 'cmach', 'ciron', 'cstand', 'crail', 'cwheel', 'cloom', 'cprint', 'cvat', 'choop'] };
const WHERE = { smithy: 'the smithy', joinery: 'the joinery', clocks: 'the clock workshop', glassworks: 'the glassworks', get sm_trade() { return S.hm === 'trade' ? 'your storehouse' : 'your lock-up'; }, sm_delve: 'your lantern house', get sm_cloth() { return S.hm === 'cloth' ? 'your house on the Millstream' : 'your workroom'; }, get home() { return Dw.nameOf(Dw.home()); } };
// Whoever isn't a goldsmith has a hearth at home too, and can put a furnace on it. Before that, a better furnace and bigger moulds are of no use to them
const hearth = () => !!S.own.furnace || Dw.thale(), USE = { furnace: hearth, mould: () => hearth() || prem9('smith') || prem9('clock') }, fits = k => USE[k] ? USE[k]() : mine(roomOf(k));
// Trades whose big workshop the seven work for: [trade, the big workshop (nothing: the first place is enough), who works there]
const FOR9 = { smithy: ['smith', 'smithy', 'smiths'], joinery: ['wood', 'joinery', 'joiners'], clocks: ['clock', 'clock workshop', 'clockmakers'], glassworks: ['glass', 'glassworks', 'glassblowers'], sm_trade: ['trade', '', 'merchants'], sm_delve: ['delve', '', 'delvers'], sm_cloth: ['cloth', '', 'clothmakers'] };
const list = (L, w = 'and') => L.join(', ').replace(/, ([^,]*)$/, ` ${w} $1`);
// what is waiting for you in a shop, apart from chests and shelves: all the tools and everything for the inn, the farm and so on
const wares = id => (SHOPS[id].up || []).filter(k => fits(k) && UP[k].lv[(S.up[k] || 0) + 1]).length + Object.values(HOMES).filter(h => h !== HOMES.home9 && h.own()).reduce((a, h) => a + h.keys().filter(k => h.by(k) === id).length, 0);
export const suits = () => { const L = ['tools', 'stove', 'fitter', 'cooper', 'potter']; return L.find(wares) || 'fitter'; }; // the shop that has something for you (firsts.js)
export const roomOf = k => Object.keys(ROOMOF).find(r => ROOMOF[r].includes(k)) || 'home';
const mine = r => r === 'home' || (r === 'joinery' ? prem9('wood') : r === 'glassworks' ? prem9('glass') : r === 'smithy' ? prem9('smith') : r === 'clocks' ? prem9('clock') : r === 'sm_trade' ? has9('trade') : r === 'sm_delve' ? has9('delve') : r === 'sm_cloth' ? !!S.own.cloth : !!S.own[r]);
const OLD = { smithy: 'sunniva', joinery: 'anselm', clocks: 'henrike', glassworks: 'astrid', sm_trade: 'gaunt', sm_delve: 'philippa', sm_cloth: 'florian', home: 'corwin' };
export const inShop = id => G?.mode === 'indoors' && G.cur?.def?.id === 'w' + id;

// ---------- trust ----------
export const trust = id => { const n = st().n[id] || 0; return n >= 5 ? 2 : n >= 2 ? 1 : 0; }, off = id => [1, .95, .9][trust(id)];
const bought = id => { const s = st(); s.n[id] = (s.n[id] || 0) + 1; };
const nights = (id, lv) => lv < 2 ? 0 : Math.max(1, lv - trust(id));
const inDays = n => n <= 0 ? 'this morning' : n === 1 ? 'tomorrow morning' : n === 2 ? 'the morning after next' : `in ${n} days`;
export const ordered = k => st().del.find(d => d.k === k);

// ---------- a piece in exchange ----------
const kindOf = it => isClock(it.design) ? 'clock' : isArms(it.design) ? 'arms' : isWood(it.design) ? 'wood' : isGlass(it.design) ? 'glass' : it.wear ? 'cloth' : 'jewel', GOODQ = .595, wallMax = 6;
const swaps = () => (S.items || []).filter(i => (i.q || 0) >= GOODQ && !i.keep).sort((a, b) => itemValue(a) - itemValue(b));

// ---------- the rows on the tool pages ----------
const round = v => v >= 1000 ? Math.round(v / 10) * 10 : Math.round(v), lower = t => t.replace(/^[A-Z](?!hale|oren|enrike)/, c => c.toLowerCase());
function order(id, k, lv, draw) { const s = st(), n = nights(id, lv), u = UP[k]; bought(id); if (!n) { S.up[k] = lv; G.dirty = true; changed('own'); sfx('coins', 6); toast(`${u.lv[lv].n}: yours. It\u2019s waiting for you in ${WHERE[roomOf(k)]}.`, 'good', 6000); } else { s.del.push({ k, lv, day: S.day + n, id }); sfx('coins', 8); toast(`Ordered. ${u.lv[lv].n} will be in ${WHERE[roomOf(k)]} ${inDays(n)}.`, 'good', 7000); } G.save(); draw?.(); }
function swap(id, k, lv, cost, draw) {
  const q = SHOPS[id], L = swaps(), u = UP[k].lv[lv]; P.sheet(u.n, `${q.n} only makes these in exchange`, d2 => { void d2; return [
    el('p', 'note', `Something that you have made yourself, judged 60 or better. It doesn\u2019t matter what it is, and it will stay here in the shop where everybody can see it. For ${q.like} the price goes down by another tenth.`),
    L.length ? P.grid(...L.slice(0, 24).map(i => { const fav = kindOf(i) === q.likes, c = round(cost * (fav ? .9 : 1)); return P.itemCell(i, () => { if (!pay(c)) return toast(`For that you need ${fmt(c)} crowns.`, 'bad'); G.take(i); const w = st().wall[id] ||= []; w.push({ ...i }); if (w.length > wallMax) w.shift(); order(id, k, lv); G.cur?.wall9?.(); close(true); open(id); }, '', c); })) : P.empty('At the moment you have nothing of your own that is judged 60 or better.'),
    el('div', 'acts', P.buy(round(cost * 1.25), () => { order(id, k, lv); close(true); open(id); }, { t: `Without anything in exchange, ${fmt(round(cost * 1.25))}` }), btn('Back', () => { close(true); open(id); draw?.(); }))]; }, { size: 'mid' });
}
// Called by upRows in panels.js for every tool that one of the seven makes. price: what it costs with your friends' discounts
const MANY = ['cshear', 'cneedle', 'cprint', 'wchisel', 'gtools']; // names that stand for several things
export function row(k, price, draw, miss) {
  const id = MAKER['up:' + k]; if (!id) return null; const q = SHOPS[id], u = UP[k], l = S.up[k] || 0, n = u.lv[l + 1]; if (!n) return null;
  const have = miss ? '' : ` You have: ${lower(u.lv[l].n)}.`, o = ordered(k); if (o) return P.row(n.n, `${n.d}${have}`, null, el('span', 'has', `On order, ${inDays(o.day - S.day)}`));
  if (!inShop(id)) return P.row(n.n, `${n.d}${have} ${q.n} makes these.`, null, btn('Show me the way', () => lead(id)));
  const lv = l + 1, c = round(price * off(id)), first = lv > 2 && !(st().n[id] > 0), t = lv < 2 ? `In the window. You can have ${MANY.includes(k) ? 'them' : 'it'} today.` : `Made to order. Ready ${inDays(nights(id, lv))}.`;
  return P.row(n.n, `${n.d}${have} ${first ? `${q.n.split(' ')[0]} only makes these for people who have bought something here before.` : t}${miss || ''}`, null, lv > 2 ? btn(`From ${fmt(round(c * .9))}`, () => swap(id, k, lv, c, draw), { off: first || !!miss }) : P.buy(c, () => order(id, k, lv, draw), { off: !!miss, t: lv < 2 ? undefined : `Order, ${fmt(c)}` }));
}
// The same for chests, racks, bins and shelves: only the way to the shop. In the shop itself the usual button stays
export const stRow = k => { const id = MAKER['st:' + k]; return !id || inShop(id) ? null : btn('Show me the way', () => lead(id)); }, stNote = k => { const id = MAKER['st:' + k]; return !id || inShop(id) ? '' : ` ${SHOPS[id].n} makes these.`; };
export const srRow = () => inShop(MAKER.sr) ? null : btn('Show me the way', () => lead(MAKER.sr)), srNote = () => inShop(MAKER.sr) ? '' : ` ${SHOPS[MAKER.sr].n} puts them up for you.`;
export const stBought = k => { const id = MAKER[k === 'sr' ? 'sr' : 'st:' + k]; if (id) bought(id); }, stPrice = (k, c) => { const id = MAKER[k === 'sr' ? 'sr' : 'st:' + k]; return id && inShop(id) ? round(c * off(id)) : c; };

// ---------- the stillroom, the brewhouse, the inn and the farm ----------
// They have lists of their own. Each of their books signs in here: HOMES[h] = { n: for what, own(), keys(): what can be built next, by(k): which shop, or null, row(k, draw) }
export const HOMES = {}, lets = [];
export const via = (id, acts) => !id || inShop(id) ? acts() : btn('Show me the way', () => lead(id));
export const viaNote = id => !id || inShop(id) ? '' : ` ${SHOPS[id].n} ${id === 'build' ? 'builds' : 'makes'} this.`;
export const cut = (id, c) => id && inShop(id) ? round(c * off(id)) : c;
// build() takes the whole price; whoever is one of the regulars gets the rest back
export function deal(id, c, build) { const d = c - cut(id, c); if (S.money + d < c) return false; S.money += d; if (!build()) { S.money -= d; return false; } if (id && inShop(id)) bought(id); G.dirty = true; return true; }
export const done9 = (id, t) => toast(inShop(id) ? `Agreed: ${lower(t)}. ${first(id)} ${id === 'build' ? 'sends two people over straight away. It\u2019ll be finished before you\u2019re back.' : 'has everything brought over. It\u2019ll be there before you are.'}` : `${t}. It\u2019s finished.`, 'good', 6000);

// ---------- the way there ----------
export const active = () => { const id = S.sh9?.go; return id && SHOPS[id] ? [{ t: `To ${SHOPS[id].n}`, s: `${SHOPS[id].what}. Open from eight in the morning until seven in the evening.`, at: SHOPS[id].by }] : []; };
export function lead(id) { const s = st(); if (S.q.pin?.src !== 'wright') s.was = S.q.pin ? { ...S.q.pin } : 0; s.go = id; const q = Follow.tasks().find(t => t.src === 'wright'); if (q) Follow.pick(q); close(true); toast(`The compass leads you to ${SHOPS[id].n}.`, '', 5000); }
export const arrive = id => { const s = st(); if (s.go === id) { delete s.go; if (S.q.pin?.src === 'wright') { Follow.pick(null); if (s.was) S.q.pin = s.was; } delete s.was; } };
// the last thing you gave them, on their shelf
export const gift = id => { const L = st().wall[id] || [], it = L[L.length - 1]; if (!it) return toast(`${first(id)} keeps this shelf for things that customers have made themselves and given in exchange.`, '', 6000); toast(`${itemName(it)}, judged ${Math.round(it.q * 100)}. ${first(id)} dusts it every morning.`, '', 6000); };

// ---------- what is delivered ----------
export function morning(L) {
  const s = S.sh9; if (!s?.del?.length) return; const now = s.del.filter(d => d.day <= S.day); if (!now.length) return; s.del = s.del.filter(d => d.day > S.day);
  for (const d of now) { S.up[d.k] = Math.max(S.up[d.k] || 0, d.lv); L.push(`${SHOPS[d.id]?.n || 'Somebody'} has delivered: ${lower(UP[d.k].lv[d.lv].n)}. You\u2019ll find ${MANY.includes(d.k) ? 'them' : 'it'} in ${WHERE[roomOf(d.k)]}.`); } G.dirty = true; changed('own');
}

// ---------- the shop itself ----------
const STN = { coin: ['For your money', 'Chests, a strongroom, and what comes after that'], ingot: ['For your bars', 'Racks and pallets'], gem: ['For your stones', 'Trays, drawers and cabinets'], piece: ['For finished pieces', 'Shelves and glass cases'], ore: ['For your ore', 'Bins and hoppers'] };
export function open(id) {
  const q = SHOPS[id], T = () => ['', 'You know each other by now: a twentieth off everything', 'You\u2019re one of the regulars here: a tenth off everything'][trust(id)];
  P.sheet(q.shop, () => T() || q.what, draw => { const out = [], by = {}; for (const k of q.up || []) if (fits(k)) (by[roomOf(k)] ||= []).push(k);
    for (const k of q.st || []) { const lv = S.st[k], n = STORE[k].lv[lv + 1]; out.push(P.row(STN[k][0], n ? `${STN[k][1]}. Next: ${lower(n.n)}.` : 'You already have the best there is.', null, btn('Look at it', () => P.storage(k)))); }
    if (q.sr) for (const [y, r, t] of [['arms', 'smithy', 'Racks for weapons and armour'], ['clock', 'clocks', 'Shelves for clocks'], ['wood', 'joinery', 'Shelves for things made of wood'], ['glass', 'glassworks', 'Shelves for glass']]) if (mine(r)) { const n = SROOM[(S.sr?.[y] || 0) + 1]; out.push(P.row(t, n ? `For the storeroom behind ${WHERE[r]}. Next: ${lower(n.n)}.` : 'There is no wall left to put a shelf on.', null, btn('Look at it', () => G.shelf9(r)))); }
    const L = out.length ? [P.rows(...out)] : [], heads = {}; for (const r in by) { const R = by[r].filter(k => !(k === 'wsteam' && !S.up.wsteam && (S.stat.wood || 0) < 8) && !(k === 'gsmall' && !colours())); if (R.length) (heads[WHERE[r]] ||= []).push(P.kit.upRows(R, draw, G.need9?.(r) || {}, OLD[r])); } for (const h in heads) L.push(P.h4(`For ${h}`), ...heads[h]); // your home and your trade may be the same place
    for (const h of Object.values(HOMES)) if (h.own()) { const R = h.keys().filter(k => h.by(k) === id); if (R.length) L.push(P.h4(`For ${h.n}`), P.rows(...R.map(k => h.row(k, draw)))); }
    if (id === 'build') { const R = lets.flatMap(f => f(draw)); L.push(P.h4('To let and for sale'), R.length ? P.rows(...R) : el('p', 'note', 'There\u2019s nothing on the board that would be right for you at the moment. When you learn a trade, your teacher will tell you which house is free.')); }
    const f = first(id), none = !L.length, no = [...new Set((q.up || []).map(roomOf))].filter(r => r !== 'home' && !mine(r)), nh = Object.keys(HOMES).filter(h => !HOMES[h].own() && HOMES[h].for?.includes(id)), does = id === 'build' ? 'builds' : 'makes things', P2 = t => L.push(el('p', 'note', t));
    if (none) P2('There\u2019s nothing here for you at the moment.');
    if (id === 'stove' && !hearth() && (has9('smith') || has9('clock') || Dw.home() === 'mine')) P2(`${f} also has better furnaces, for people who melt their own ore. Corwin Ashe in Tinker\u2019s Lane sells the first small one.`);
    const big = [...no.filter(r => FOR9[r][1] && has9(FOR9[r][0])).map(r => FOR9[r][1]), ...nh.filter(h => has9(h)).map(h => HOMES[h].n.replace(/^the /, ''))]; if (big.length) P2(`${f} ${none ? '' : 'also '}${does} for the big ${list(big, 'and the big')}. You can have those once ${big.length > 1 ? 'they\u2019re' : 'it\u2019s'} yours.`); // you have the trade, but only the small place
    const other = no.filter(r => !has9(FOR9[r][0])).map(r => FOR9[r][2]), oh = nh.filter(h => !has9(h)); if (other.length) P2(`${f} ${none && !big.length ? '' : 'also '}${does} for ${list(other)}. You haven\u2019t learned ${other.length > 1 ? 'those trades' : 'that trade'} yet.`); else if (oh.length) P2(`${f} also ${does} for people who have ${list(oh.map(h => HOMES[h].a), 'or')}.`);
    return L; }, { size: 'mid' });
}

// ---------- the people ----------
Object.assign(CAST, {
  sidonie: { hs: 'braidbun', n: 'Sidonie Kilby', role: 'Locksmith', skin: 0, hair: 0x8a857c, style: 'bun', f: 1, age: .72, w: .9, out: 'apron', c1: 0x2f3a48, c2: 0x2a2c33, c3: 0x4e5a68, apC: 0x6a5140, act: 'clasp', h: .97, eye: 0x5a6a70, pitch: .98, fx: { 'head-oval': .4, 'cheek-bones-incr': .5, 'nose-scale-horiz-decr': .4, 'cheek-volume-decr': .3 } },
  jasper: { hs: 'short1', n: 'Jasper Sedge', role: 'Cabinet maker', skin: 1, hair: 0x3a2a1e, style: 'short', tash: 1, age: .48, w: .95, out: 'apron', c1: 0x6a5238, c2: 0x3b3128, c3: 0x8a7350, apC: 0xb59a72, act: 'idle', h: 1.04, eye: 0x5a4028, pitch: 1.02, fx: { 'head-oval': .4, 'neck-scale-horiz-decr': .2 } },
  ulrike: { hs: 'braidbun', n: 'Ulrike Harth', role: 'Stove builder', skin: 1, hair: 0x7a3a1e, style: 'bun', f: 1, age: .58, w: 1.14, out: 'apron', c1: 0x7a3326, c2: 0x33292a, c3: 0x9a5a3e, apC: 0x4a3a30, act: 'hips', h: 1.0, eye: 0x4a5a3a, pitch: .94, fx: { 'head-round': .5, 'cheek-volume-incr': .5 } },
  hamish: { hs: 'crop', n: 'Hamish Staveley', role: 'Cooper', skin: 0, hair: 0xc8c2b4, style: 'short', beard: 2, tash: 1, age: .8, w: 1.1, out: 'apron', c1: 0x465a3c, c2: 0x38332a, c3: 0x6a7a58, apC: 0x7a5a3c, act: 'clasp', h: .99, eye: 0x4a6a80, pitch: .92, fx: { 'nose-volume-incr': .5, 'cheek-volume-incr': .3 } },
  nerys: { hs: 'bob', n: 'Nerys Cobbold', role: 'Potter', skin: 2, hair: 0x1e1814, style: 'bun', f: 1, age: .38, w: .92, out: 'apron', c1: 0x5a6a72, c2: 0x3a3a40, c3: 0x8a9aa0, apC: 0xc8b8a0, act: 'idle', h: .98, eye: 0x3a2a1c, pitch: 1.0, fx: { 'head-oval': .4, 'eye-scale-incr': .2 } },
  dorothea: { hs: 'braid', n: 'Dorothea Whetstone', role: 'Toolmaker', skin: 0, hair: 0x5a4a3a, style: 'bun', f: 1, age: .45, w: .94, out: 'apron', c1: 0x3a3f46, c2: 0x2c2e32, c3: 0x5c646c, apC: 0x8a5a34, act: 'clasp', h: 1.02, eye: 0x6a7a80, pitch: 1.02, fx: { 'head-rectangular': .3, 'cheek-bones-incr': .3 } },
  gideon: { hs: 'crop', n: 'Gideon Plumb', role: 'Master builder', skin: 1, hair: 0x9a8e80, style: 'short', beard: 1, tash: 1, age: .66, w: 1.12, out: 'waist', c1: 0x2f4656, c2: 0x3a332a, c3: 0x8a7a5c, act: 'idle', h: 1.07, eye: 0x4a6272, pitch: .9, fx: { 'head-square': .4, 'nose-scale-horiz-incr': .3, 'cheek-bones-incr': .3 } },
});
for (const id in SHOPS) { const q = SHOPS[id]; OUT[q.by] = [8, 19]; KEEPS[q.by] = q.shop; }

// ---------- what they say ----------
// hi: the first time. day: on other days. ask: [what you ask, what they answer]. t1, t2: what they tell you once they know you. wait: when something of yours is on order
export const WORDS = {
  sidonie: {
    hi: ['Good morning. Would you close the door behind you, please? I like to hear that it shuts properly.', 'I’m Sidonie Kilby. I make the locks in this town, and the chests that go with them. If you still keep your money under the floor at home, I can sell you something safer.'],
    day: ['Good day to you! I hope you locked your door at home.', 'Come in. I’m repairing a lock for the council. It sticks when the weather is damp.', 'Hello again. Is everything at home still where you put it?'],
    ask: [['Ask how she got into locks', 'My father caught burglars. For thirty years he brought their tools home, and I was allowed to play with them. When I was nine, I could open every door in our street. So he found me a master who taught me how to make locks.'], ['Ask whether anybody can open her locks', 'I can. That’s why I test every lock for a whole day before I sell it. If I get it open in less than an hour, I melt it down and start again.']],
    t1: ['You’ve bought from me before, so I’ll give you some advice. A burglar doesn’t break the lock. He breaks the hinge, because most hinges are only held by two screws.', 'I use six screws, and I file the heads off, so that nobody can turn them. You’ll pay a little less here from now on. I like it when customers come back.'],
    t2: ['There was one man my father never caught. In one winter he opened eleven houses. He didn’t take anything, but he left every door standing wide open, and people were terrified.', 'I met him many years later. He was a locksmith, and he’d only wanted to show people how bad their locks were. He taught me everything that my first master didn’t know. Please don’t tell anybody at the watch.'],
  },
  jasper: {
    hi: ['Don’t lean on that shelf, please, it’s still wet! Sorry. Hello. I’m Jasper Sedge. I build shelves, cupboards and racks.', 'Tell me how much you want to store, and I’ll tell you how much shelf you need. Most people buy too little, and a year later they’re back here.'],
    day: ['Hello! Stand still for a moment, would you? I’d like to measure you. ... One metre eleven. That’s the right height for your shelves. Thank you.', 'Morning. I’ve got sawdust in my tea again. I’m used to it by now.', 'Come in. What do you need to get off the floor this time?'],
    ask: [['Ask what makes a good shelf', 'It should be strong, and it shouldn’t draw attention to itself. You’re supposed to look at the things on it, and not at the shelf. If people only praise my shelf, I’ve made it too fancy.'], ['Ask what he does with the glass doors', 'I love them, but I’m bad at making them. Wood moves a little when the weather changes, and glass doesn’t, so the panes crack. I’ve broken a lot of them. If you ever make something out of glass, please bring it here. I’d like to have some in the shop that’s still in one piece.']],
    t1: ['I like it that you really use your shelves. I once built four metres of walnut for a man on Guild Row. When I went to see it later, there was one hat on it.', 'You’ll get everything a bit cheaper from now on. And if something ever wobbles, tell me, and I’ll come and fix it.'],
    t2: ['You’ll have noticed that I talk to the wood while I work. My wife used to laugh at me for that. She said that the wood was the only one I ever listened to.', 'She designed this whole shop. She drew it, and I built it. She died seven years ago. When I don’t know how to go on with a piece, I take out her drawings. Very often she’s written something useful on the back.'],
  },
  ulrike: {
    hi: ['Come in and shut the door, please! I’m trying to find out where the draught comes from. ... Good, thank you. I’m Ulrike Harth.', 'I build furnaces, forges and ovens. What do you want to heat, and how hot does it have to get?'],
    day: ['Hello! Have I got soot on my face? ... I thought so. I always do.', 'It’s warm in here, isn’t it? I’ve got four fires going. I only need one of them for work, but I like it this way.', 'Ah, it’s you. Is one of your stoves smoking, or would you like to buy something?'],
    ask: [['Ask what makes a fire hot', 'Air. Most people think that they need more coal, but without air, coal hardly burns at all. So let the air in from below, and don’t block its way.'], ['Ask how she learned this', 'My gran taught me. She had one oven for a street of twenty houses, and every day at four they all came with their dough. She could tell by the smell whose bread it was. I still build every oven as if twenty houses needed it.']],
    t1: ['You look after your fires, I can tell. I came past your chimney on Tuesday, and the smoke was nearly white. That means that it’s burning well.', 'Most people never sweep their stoves, and then they tell me that I built them badly. You do it properly, so you’ll pay less here from now on.'],
    t2: ['I’ll tell you why I always talk so loudly. When I was nineteen, I was in a cellar when a boiler exploded. Somebody else had built it, and he’d saved money on the rivets. I’ve hardly heard anything with this ear since then.', 'Four of us were down there, and only two of us came out. So now I use twice as many rivets as anybody needs, and I tell everybody why. Have a pear. I baked them in the oven this morning.'],
  },
  hamish: {
    hi: ['Hm? Oh! Could you come round to this side, love? I can’t hear anything with the other ear. I’m Hamish Staveley, and I make barrels.', 'I make tubs, bins and buckets as well. If it’s round and it mustn’t leak, you’ve come to the right place. If you need a cupboard or a shelf, go to young Jasper.'], hi9: ['Hello, love! So you’ve come to see my workshop. Come round to this side, you know that I can’t hear anything with the other ear.', 'This is where I make my barrels, and tubs, bins and buckets as well. Have a look round. If you need a cupboard or a shelf, go to young Jasper.'], /* for somebody who already knows him */
    day: ['Hello, hello! I was just singing. I hope you didn’t hear it.', 'Come in, love. Mind the hoops on the floor. They roll away when you step on them.', 'Good day! Knock on that barrel for me, would you? ... Do you hear that? It’s going to be a good one.'],
    ask: [['Ask how he keeps a barrel from leaking', 'The wood does that by itself. You fill a new barrel with water, and on the first day it leaks everywhere. Then the wood swells, and on the second day it’s tight. You only have to be patient, and not worry on the first day.'], ['Ask what he is singing', 'It’s an old song with forty-one verses. You sing one for every blow on the hoop. If I get to the end and the hoop’s still loose, I’ve left out a verse. It’s usually the one about the bishop.']],
    t1: ['Do you know what I’ve noticed? You carry a tub by the bottom, and not by the hoop. That’s the right way to do it, and hardly anybody knows that.', 'My tubs last longer that way, and I like that. So you’ll pay a bit less from now on. Don’t tell the people at the Three Barrels, or they’ll want it too.'],
    t2: ['My son went to sea, love. He’s the cooper on a ship called the Harrier, and he looks after the water barrels. He writes to me. He writes very small to save postage, so I need two pairs of glasses to read it.', 'He wrote that he goes below deck at night and knocks on the barrels, to hear whether they’re still full. He always knows which ones are mine. He says that they sound like home. ... Anyway. What did you want to buy?'],
  },
  nerys: {
    hi: ['One moment, please. I have to finish this cup first. ... Oh no. Now it’s an ashtray. Hello, I’m Nerys.', 'I’m a potter. I make crucibles and moulds for people who melt things. I make cups as well. Everybody tells me that I should make more of them.'],
    day: ['Hello! I won’t shake your hand, mine are covered in clay.', 'Only three out of forty pots cracked in the kiln last night. That’s a good night for me, so I had a glass of wine.', 'Oh, it’s you, good! Everybody else today has asked me for a vase.'],
    ask: [['Ask why a crucible doesn\u2019t melt', 'It does melt, but it needs much more heat than the metal inside it. That’s all there is to it, and people have been paying me for it for fifteen years.'], ['Ask what she does with the broken ones', 'I grind them up and mix them into the new clay. A pot made from that doesn’t crack so easily in the fire. In my best crucibles, about half of the clay comes from broken ones. I like that.']],
    t1: ['You’ve never brought me back a broken crucible. That’s rare. Most people put cold metal into a hot one. Then it cracks, and they blame me.', 'You’ll pay less from now on, because you’re careful with them. And I’ll give you the ones from the middle of the kiln. Those are the best.'],
    t2: ['Do you want to see the first thing I ever made? It’s over there, it holds the door open. I was six. It’s supposed to be a horse.', 'My mother put it in the kiln together with some plates for the palace. The steward asked her what it was, and she told him that it was a new kind of doorstop. He ordered one! So there’s a second ugly horse somewhere in the palace. I think of it when I’m having a bad day.'],
  },
  dorothea: {
    hi: ['Good morning. Please don’t touch the tools on the left with your bare hands. They rust very easily.', 'I’m Dorothea Whetstone, and I make tools. Which trade do you need one for? Please be exact. My last customer only told me that it should be about this long.'],
    day: ['Good day. You’ve got a cut on your thumb. That was a blunt tool, wasn’t it? A sharp one doesn’t slip.', 'Hello. I’m measuring this for the third time. It was right the first two times, but I like to be sure.', 'Come in. What are you working on? If you tell me how hard the material is, I can tell you which tool you need.'],
    ask: [['Ask how she can make tools for so many trades', 'Most tools work in the same way. You need something hard, a good handle, and the right angle. A smith and a clockmaker would never agree with me about that, but I make tools for both of them.'], ['Ask how to look after a tool', 'Wipe it, oil it, and hang it up. Do that every evening, even when you’re tired. I’ve seen chisels that were older than this town. I’ve also seen new ones that were ruined after one winter.']],
    t1: ['I’ve looked at the tool that you brought back for sharpening. You turn it round now and then, so that both corners wear down evenly. I never told you to do that, and most people don’t think of it.', 'You can have my tools for less from now on. I’ve only said that to four people so far. I know that you’ll look after them.'],
    t2: ['Do you see the old gauge up there, over the door? It belonged to the master who trained me. When I’d finished my first plane, he measured it, and it didn’t fit. He looked at it for a long time. Then he showed me that my plane was right, and that his gauge was off by a hair.', 'He’d been measuring wrong for eleven years. Other people had noticed it, but nobody had dared to tell him. He gave me the gauge that same evening. I keep it up there so that I don’t forget to let people tell me when I’m wrong.'],
  },
  gideon: {
    hi: ['Could you stand on that side of the room for a moment? ... Thank you. The floor isn’t level, and my table rolls away if nobody stands there.', 'I’m Gideon Plumb. I used to build ships, and now I build houses. What would you like to have more of? I can build you a bigger roof, a cellar, or new rooms.'],
    day: ['Good day. Do you see that crack in the ceiling? It’s eleven years old, and it has hardly grown at all. So I don’t worry about it.', 'Come in, come in. I\u2019m drawing a barn. Whatever I draw, people want it a bit bigger in the end.', 'Ah, good, you’ve got better eyes than I have. Look out of the window. Is the chimney on the Assay House straight? ... No, I don’t think so either.'],
    ask: [['Ask why he stopped building ships', 'Because I never saw my ships again. You build one for two years, and you know every plank in it. Then it sails away. A house stays where it is. I can walk past it on Sundays and see how it’s doing.'], ['Ask what he has against goats', 'Nothing at all! I had one, and her name was Duchess. One day she ate the contracts for a whole street, and then she climbed onto the roof. Since then I write “no goats” on every contract. I miss her very much, though.']],
    t1: ['I went past your place yesterday and knocked on the wall. Don’t worry, I do that with everything I’ve built. I can hear whether it’s still sound.', 'Yours is fine. You’d be surprised how many people hang a whole ham from a beam that was only meant for a lamp. You look after your house, so you’ll pay a bit less from now on.'],
    t2: ['Do you like the view from up here? My father helped to build the wall that holds all this up. He worked down at the bottom for nine years, laying the big stones, and he never once saw the bay from the top. When the wall was finished, his knees were ruined.', 'So I carried him up the stairs. It took me half an hour. He sat down on the first bench and looked out for a long time, and then he said: “The third lamp post is crooked.” He was right. I’ve never had it straightened, because it reminds me of him.'],
  },
};
const first = id => SHOPS[id].n.split(' ')[0];
for (const id in SHOPS) { const k = SHOPS[id].by; TALK2[k] = () => { const W = WORDS[k], s = st(), back = TALK2[k], t = trust(id), told = s.told[id] || 0; if (!s.hi[id]) { s.hi[id] = S.day; return chain(k, W.hi9 && start9.nw?.() && cameAs(S) === 'brew' ? W.hi9 : W.hi, back, 1); } if (t > told) { s.told[id] = told + 1; return chain(k, told ? W.t2 : W.t1, () => { toast(told ? `${first(id)} gives you a tenth off everything now.` : `${first(id)} gives you a twentieth off everything now.`, 'good', 6000); G.save(); back(); }, 1); }
  return say(k, W.day[S.day % W.day.length], [{ t: 'See what there is', note: SHOPS[id].what, fn: () => { close(true); open(id); } }, ...W.ask.map(([a, b]) => topic(k, a, b, back)), bye()]); }; }

export function bind(g) { G = g; P.makers.row = row; P.makers.st = stRow; P.makers.stNote = stNote; P.makers.price = stPrice; P.makers.bought = stBought; P.makers.sr = srRow; P.makers.srNote = srNote; P.makers.at = () => Object.keys(SHOPS).find(inShop); P.makers.back = () => { const id = P.makers.at(); return id ? el('div', 'acts', btn('Back', () => { close(true); open(id); })) : null; }; P.makers.map = () => Object.keys(SHOPS).filter(id => PLACES['w' + id]).map(id => { const p = PLACES['w' + id], s = Math.sin(p[2]), c = Math.cos(p[2]); return ['w' + id, SHOPS[id].shop, p[0] - s * 4.5, p[1] - c * 4.5, p]; }); for (const id in SHOPS) P.makers.keeper['w' + id] = SHOPS[id].by; }
