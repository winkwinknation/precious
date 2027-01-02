// The seven people who make what stands in a workshop: locks, cabinets, hearths, barrels, pots, tools, and whole rooms.
// What they sell, how it is ordered and delivered, how they come to trust you, and what they say. Their shops are in wrightrooms.js.
// S.sh9: n = how many things you have bought from each of them, del = what is on order, wall = what you have given them in exchange, hi = who has met you, go = whose shop the compass leads to
import { prem9, has9, S, UP, STORE, SROOM, pay, changed, itemValue, itemName } from './state.js'; import * as Dw from './dwell.js';
import { isClock } from './clocks.js'; import { isArms } from './arms.js'; import { isWood } from './joins.js'; import { isGlass } from './glass.js'; import { colours } from './glasscolour.js';
import { CAST } from './people.js';
import { OUT, KEEPS } from './hours.js';
import { TALK2 } from './folk.js';
import { say, chain, topic, bye } from './story.js';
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
    hi: ['Good morning. Would you close the door behind you, please? Not because of the cold. I like to hear it shut.', 'There, that\u2019s how a door should sound. I\u2019m Sidonie Kilby. I make the locks in this town, and the chests that go with them. If you keep your money under the floor, you\u2019ve come to the right person, and rather late.'],
    day: ['Good day to you. You\u2019ve left your key in the door at home. No, I can\u2019t know that. But you did just feel for it.', 'Come in. I\u2019m listening to a lock from the council. It\u2019s got a cough.', 'Hello again. Everything still where you put it?'],
    ask: [['Ask how she got into locks', 'My father caught burglars. For thirty years he brought their tools home and put them on the kitchen table, and I was allowed to play with them. By the time I was nine I could open every door in our street. He thought about that for a while, and then he found me a master.'], ['Ask whether anybody can open her locks', 'I can. That\u2019s why I don\u2019t sell a lock until I\u2019ve tried for a whole day. If it takes me less than an hour, I melt it down.']],
    t1: ['You\u2019ve bought from me before, so I\u2019ll tell you something that I don\u2019t tell everybody. The lock is never the weak part. It\u2019s the hinge. Everybody looks at the lock, and the hinge is held by two screws.', 'I use six, and I file the heads off. You\u2019ll pay a little less from now on. I like customers who come back because they want to, and not because something is missing.'],
    t2: ['There was one man that my father never caught. He opened eleven houses in one winter, took nothing, and left every door standing wide open. People were beside themselves.', 'I met him, much later. He was a locksmith. He said that he\u2019d only wanted to show them. I learned everything from him that my first master didn\u2019t know. Don\u2019t tell anybody at the watch.'],
  },
  jasper: {
    hi: ['Don\u2019t lean on that one, it\u2019s still wet! Sorry. Hello. Jasper Sedge. I build whatever has to hold something.', 'Tell me how much you\u2019ve got and I\u2019ll tell you how much shelf you need. People always say half. So I ask, and then I double it, and then they come back a year later anyway.'],
    day: ['Hello! Stand there for a moment, would you? ... One metre eleven. That\u2019s where a shelf should be for you. Thank you.', 'Morning. I\u2019ve got sawdust in my tea again. It isn\u2019t bad, it\u2019s cherry.', 'Come in. What\u2019s lying on the floor at your place this time?'],
    ask: [['Ask what makes a good shelf', 'That you don\u2019t see it. You look at the things on it and you think, how tidy. If somebody comes in and says what a lovely shelf, I\u2019ve made a mistake somewhere.'], ['Ask what he does with the glass doors', 'I love them, and I\u2019m terrible at them. Wood moves, glass doesn\u2019t. I\u2019ve broken more panes than all the boys in this street together. If you ever make something out of glass, bring it here. I\u2019d just like to have some in the shop that\u2019s still in one piece.']],
    t1: ['You know what I like about you? You put things on your shelves. I went to see one that I\u2019d built for a man on Guild Row, four metres of walnut, and he had a hat on it. One hat.', 'You\u2019ll get everything a bit cheaper from now on. And if something wobbles, I\u2019ll come by. It won\u2019t wobble, though.'],
    t2: ['I talk to the wood while I work. You\u2019ll have noticed. My wife used to say that it was the only conversation in which I ever let the other one finish.', 'She drew all this, you know. The whole shop. I build it, she saw it. It\u2019s seven years now. When I don\u2019t know how to go on with something, I turn the drawing over, and very often she\u2019s written something on the back.'],
  },
  ulrike: {
    hi: ['In or out, but shut the door, I\u2019m trying to find out where it draws! ... In. Good. Ulrike Harth. If it burns and it\u2019s supposed to, I built it.', 'Furnaces, forges, ovens. I don\u2019t do candles. What do you want to make hot, and how hot?'],
    day: ['Hello! Have I got soot on my face? Which side? Then it\u2019s the other one today.', 'Warm in here, isn\u2019t it? I\u2019ve got four fires going. One\u2019s for work, and three are because I like it.', 'Ah, it\u2019s you. Is it smoking? No? Then what did I do right?'],
    ask: [['Ask what makes a fire hot', 'Air. Everybody brings me more coal. You can put a whole mountain of coal on it, and it\u2019ll just lie there and sulk. Give it air from below and get out of the way.'], ['Ask how she learned this', 'From my gran. She had one oven for a street of twenty houses, and every day at four they all came with their dough. She could tell from the smell whose bread it was. I still build every oven as if twenty houses were waiting for it.']],
    t1: ['You look after your fires. I can tell. I came past your chimney on Tuesday, and the smoke was nearly white.', 'Most people let them choke for half a year and then they tell me that I built them badly. From now on you\u2019ll pay less here. Call it a prize for sweeping.'],
    t2: ['I\u2019ll tell you why I shout. I was in a cellar when a boiler went. I was nineteen, it was somebody else\u2019s work, and he\u2019d saved money on the rivets. I haven\u2019t heard much on this side since then.', 'Two of us came out, and four of us had gone in. So now I put twice as many rivets in as anybody needs, and I tell everybody about it very loudly. Now you know. Have a pear, they\u2019re from the oven.'],
  },
  hamish: {
    hi: ['Hm? Oh! Come round to this side, love, that ear\u2019s only for decoration. Hamish Staveley. Barrels.', 'Barrels, tubs, bins, butts and buckets. If it\u2019s round and it mustn\u2019t leak, that\u2019s me. If it\u2019s square, you want young Jasper.'],
    day: ['Hello, hello! I was just singing. Did you hear it? Then I\u2019m sorry.', 'Come in. Mind the hoops. They roll.', 'Good day! Knock on that one there. Go on. Hear that? That one\u2019s going to be good.'],
    ask: [['Ask how he keeps a barrel from leaking', 'I don\u2019t. The barrel does that itself. You fill it with water, and on the first day it leaks like a basket, and you go to bed and you don\u2019t worry. On the second day the wood has swollen, and it\u2019s tight. Half of my trade is not worrying on the first day.'], ['Ask what he is singing', 'It\u2019s got forty-one verses, one for every blow round the hoop. If I get to the end and the hoop\u2019s still loose, I\u2019ve left one out. I usually leave out the one about the bishop.']],
    t1: ['I\u2019ve been meaning to say. You carry a tub by the bottom and not by the hoop. Nobody taught you that, did they? You just looked at it first.', 'That\u2019s worth something to me. I\u2019ll take a bit off for you from now on. Don\u2019t tell the Three Barrels, they\u2019ll want it too.'],
    t2: ['My boy went to sea. On the Harrier, as the ship\u2019s cooper. You need one on board for the water. He writes to me. He writes very small, to save the postage, and I need two pairs of glasses.', 'He wrote that at night, below deck, he knocks on the barrels, to hear whether they\u2019re still full. And when he comes to one of mine, he knows straight away. He says that they sound like home. ... Anyway. You wanted a tub.'],
  },
  nerys: {
    hi: ['One moment. If I stop now, it\u2019ll be an ashtray. ... No. It is an ashtray. Hello. I\u2019m Nerys.', 'Crucibles, moulds, pots for people who melt things. I also do cups. Everybody tells me I should do more cups.'],
    day: ['Hello. Don\u2019t shake hands with me. You\u2019ll see why.', 'Three out of forty cracked last night. That\u2019s a good night. I had a glass of wine because of it.', 'Oh, good, somebody who isn\u2019t here for a vase.'],
    ask: [['Ask why a crucible doesn\u2019t melt', 'It does. Just later than what\u2019s in it. That\u2019s the whole secret, and I\u2019ve been paid for it for fifteen years.'], ['Ask what she does with the broken ones', 'I grind them up and put them into the next ones. A pot that\u2019s been through the fire once is much harder to frighten. The best crucibles I have are about half old failures. So am I, probably.']],
    t1: ['You\u2019ve brought none of them back. That\u2019s rare. Most people throw cold metal into a hot pot, and then they stand here with two halves and look at me.', 'I\u2019ve written you down in the good book. That means that you pay less, and that I give you the ones from the middle of the kiln.'],
    t2: ['Do you want to see the first one I ever made? It\u2019s the thing that holds the door open. I was six. It\u2019s supposed to be a horse.', 'My mother fired it with everything else, between two dinner services for the palace, and she told the steward that it was a new kind of doorstop. He ordered one. Somewhere up there in the palace there\u2019s a second horse that looks just as bad. I think about that when I\u2019m having a bad day.'],
  },
  dorothea: {
    hi: ['Good morning. Please don\u2019t touch the ones on the left with your bare hands. They rust when somebody looks at them.', 'Dorothea Whetstone. I make tools. For which trade do you need one? And please be exact. The last one said that he needed something roughly this long, and I had to go outside for a while.'],
    day: ['Good day. You\u2019ve got a cut on your thumb. That was a blunt tool. A sharp one goes where you want it to.', 'Hello. I\u2019m just measuring something for the third time. It\u2019s still right. That always makes me suspicious.', 'Come in. What are you working on? No, don\u2019t tell me what it\u2019s for. Tell me how hard it is.'],
    ask: [['Ask how she can make tools for so many trades', 'They\u2019re all the same three things. Something hard, something to hold it by, and an angle. The smith, the joiner and the clockmaker would each hit you if you told them that. I wouldn\u2019t tell them.'], ['Ask how to look after a tool', 'Wipe it, oil it, and hang it up. In that order, every evening, also when you\u2019re tired. Especially when you\u2019re tired. I\u2019ve seen chisels that were older than this town, and I\u2019ve seen new ones that had only had one bad winter.']],
    t1: ['I\u2019ve looked at the one that you brought back for sharpening. You\u2019ve been turning it round, so that both corners wear down the same. I didn\u2019t tell you to do that.', 'I\u2019m going to say something that I\u2019ve said to four people so far: you can have my tools for less. You\u2019re not going to ruin them.'],
    t2: ['Do you see the old gauge up there, over the door? It belonged to the master who trained me. When I\u2019d finished my first plane, he measured it, and he didn\u2019t say anything. He only turned the gauge round and showed me that it was off by a hair. The gauge, not the plane.', 'He\u2019d been measuring wrong for eleven years, and nobody had dared to tell him. He gave it to me on that same evening. I keep it up there so that I don\u2019t forget to let people tell me things.'],
  },
  gideon: {
    hi: ['Could you stand still for a moment? ... Thank you. It\u2019s the floor. Somebody has to stand on that side, or the table rolls away.', 'Gideon Plumb. I used to build ships, and now I build houses. It\u2019s the same work, only that nobody\u2019s seasick while I\u2019m doing it. What would you like to have more of? Roof, cellar, or doors?'],
    day: ['Good day. Do you see that crack up there? It\u2019s eleven years old, and it\u2019s only grown by the width of a hair. I\u2019m very fond of it.', 'Come in, come in. I\u2019m drawing a barn. Whatever I draw, people want it a bit bigger in the end.', 'Ah, good, a pair of eyes. Look out of the window. Is the chimney on the Assay House straight? ... No, I don\u2019t think so either.'],
    ask: [['Ask why he stopped building ships', 'You build a ship for two years. You know every plank in it. Then somebody breaks a bottle on it, and it sails away. A house stays where it is. I can go past on Sundays and see how it\u2019s doing.'], ['Ask what he has against goats', 'Nothing at all! I had one. Her name was Duchess. She ate the contracts for a whole street, and then she got up on the roof to digest them. Since then it says \u201cno goats\u201d on every slip that I write. I miss her very much.']],
    t1: ['I went past your place yesterday and knocked on the wall. Don\u2019t worry, I do that with everything I\u2019ve built. I knock, I listen, and then I go away again.', 'It sounds good. You\u2019d be surprised how many people hang a whole ham from a beam that was meant for a lamp. You don\u2019t. So you\u2019ll pay a bit less from now on.'],
    t2: ['Do you like the view from up here? My father built the wall that holds all this up. He worked down at the bottom for nine years, laying the big stones, and he never once saw the bay from the top. When it was finished, his knees were finished as well.', 'So I carried him up the stairs. It took me half an hour. He sat down on the first bench and looked at it for a long time, and then he said: \u201cThe third lamp post is crooked.\u201d It is. I\u2019ve never had it put right.'],
  },
};
const first = id => SHOPS[id].n.split(' ')[0];
for (const id in SHOPS) { const k = SHOPS[id].by; TALK2[k] = () => { const W = WORDS[k], s = st(), back = TALK2[k], t = trust(id), told = s.told[id] || 0; if (!s.hi[id]) { s.hi[id] = S.day; return chain(k, W.hi, back, 1); } if (t > told) { s.told[id] = told + 1; return chain(k, told ? W.t2 : W.t1, () => { toast(told ? `${first(id)} gives you a tenth off everything now.` : `${first(id)} gives you a twentieth off everything now.`, 'good', 6000); G.save(); back(); }, 1); }
  return say(k, W.day[S.day % W.day.length], [{ t: 'See what there is', note: SHOPS[id].what, fn: () => { close(true); open(id); } }, ...W.ask.map(([a, b]) => topic(k, a, b, back)), bye()]); }; }

export function bind(g) { G = g; P.makers.row = row; P.makers.st = stRow; P.makers.stNote = stNote; P.makers.price = stPrice; P.makers.bought = stBought; P.makers.sr = srRow; P.makers.srNote = srNote; P.makers.at = () => Object.keys(SHOPS).find(inShop); P.makers.back = () => { const id = P.makers.at(); return id ? el('div', 'acts', btn('Back', () => { close(true); open(id); })) : null; }; P.makers.map = () => Object.keys(SHOPS).filter(id => PLACES['w' + id]).map(id => { const p = PLACES['w' + id], s = Math.sin(p[2]), c = Math.cos(p[2]); return ['w' + id, SHOPS[id].shop, p[0] - s * 4.5, p[1] - c * 4.5, p]; }); for (const id in SHOPS) P.makers.keeper['w' + id] = SHOPS[id].by; }
