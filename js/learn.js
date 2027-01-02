// How you learn a trade that isn't yours: somebody notices what you already do, or you ask them yourself. Then a day in their workshop, three small jobs for people in the town, and a small place of your own (small.js).
// S.lr[k] = { st, by, from, d, j, in }. st 1: they would like to see you. 2: the day in the workshop. 3: three small jobs, j is the one you are on. 4: you may rent the small place. 5: you have it. in: you may use their bench
import { S, DESIGNS, prem9, has9, guest9, changed, earn, priceParts, alloy, lvOf } from './state.js';
import { trades$TRADE as TRADE, trades$KEYS as KEYS, trades$cameAs as cameAs } from './core.js'; import { isHome } from './dwell.js';
import { WORDS } from './learnwords.js';
import { CAST } from './people.js';
import { say, chain, ASKERS, manners } from './story.js';
import { warm } from './folk.js';
import { el, btn, toast, close, crowns } from './ui.js';
import * as P from './panels.js';
import { gain, XP } from './skills.js';
import { sfx } from './audio.js';
import { hooks, RID, fit9, fitD } from './small.js';
import * as Joi from './joiner.js';
import * as Clk from './clockwork.js';
import * as Gla from './glassworks.js';
import * as Smi from './smithing.js'; import * as Ta from './tailoring.js'; import { folded } from './clothmesh.js'; import * as Ij from './ironjobs.js';
import { JOINS } from './joins.js';
import { boards, addBoards, WK } from './timber.js';
import { clocksIn, woodsIn, glassIn, armsIn, clothIn } from './state.js';
import { isIron } from './ironware.js';

import * as Pot from './potion.js';
import * as Pb from './pobook.js';
import { POT } from './postuff.js';
import { objOf } from './poroom.js';
import * as Bw from './brew.js';
import * as Bk from './brewbook.js';
import { BREW } from './brewstuff.js';
import { cask, hooks as Hall, place9 } from './brewroom.js';
import { Builder } from './world.js';
import { THREE } from './core.js';
import * as Tv from './tavern.js';
import * as Ib from './tavernbook.js';
import * as Lf from './tavernlife.js';
import { place9 as seats9 } from './tavernroom.js';
import * as Fm from './farm.js';
import * as Fb from './farmbook.js';
import * as Fo from './food.js';
import * as Wa from './wares.js';
import * as Ce from './cellars.js';
import * as Wr from './wrights.js';
import * as Wb from './waresbook.js';

let G = null; const lr = k => (S.lr ||= {})[k], st = k => lr(k)?.st || 0, who = k => TRADE[k].who, name = k => CAST[who(k)]?.n || '', first = k => name(k).split(' ')[0], put = (L, k) => { if (!L.includes(k)) L.push(k); };
const bar = (comp, m) => { if (!S.ingots.some(b => !b.ps && b.mass >= m - .05 && Object.keys(comp).every(c => (b.comp[c] || 0) > .3))) S.ingots.push({ comp: { ...comp }, mass: m, q: .7 }); }, plank = (w, n) => { if (WK.reduce((a, k) => a + boards(k), 0) < n) addBoards(w, n, .6, 0); };

// ---------- the people who teach, and what they have you make ----------
const T = {
  wood: { him: 'him', big: 'joinery', spot: 'bench', at: 'the joinery in Hollin End', bench: ['bench', 'lathe'], price: 400, trial: ['wdspoon', 'A wooden spoon'], jobs: [['wdcrate', 'An apple crate for Dorcas Finch'], ['wdboard', 'A bread board for Roz Tarry'], ['wdstool', 'A stool for the lighthouse']],
    met: () => !!Joi.wd().hi, say: () => Joi.TASK[0].say, plan: d => Joi.plan(d), know: d => Joi.learn(d), mat: d => plank(d === 'wdspoon' ? 'birch' : 'pine', Math.max(2, JOINS[d].boards || 1)), offer: () => Joi.offer(), mine: () => woodsIn(S.items),
    own() { S.own.wood = true; for (const d of ['wdspoon', 'wdboard', 'wdcrate', 'wdstool', 'wdmallet']) Joi.learn(d); const w = Joi.wd(); w.q = Math.max(1, w.q || 0); w.jd = 0; addBoards('birch', 4, .6, 0); addBoards('pine', 6, .55, 0); },
    about: 'A bench with a vice, a lathe that you work with your foot, two trestles for sawing logs, a rack for boards, a stove, and a strongbox under the shelf.', n: 'The house with the plane over the door', where: 'in Linden Square' },
  clock: { him: 'her', big: 'clocks', spot: 'bench', at: 'her workshop on Guild Row, next to the clock tower', bench: ['bench'], price: 1200, trial: ['drum', 'Your first clock'], jobs: [['openwatch', 'A watch for Tobit Marl'], ['openwatch', 'A watch for Sister Agathe'], ['drum', 'A clock for the reading room']],
    met: () => !!Clk.clk().hi, say: () => Clk.TASK[0].say, plan: d => Clk.plan(d), know: d => Clk.learn(d), mat: d => { if (Clk.clk().br.n < 2) Clk.addBrass(2 - Clk.clk().br.n, .62); bar({ cu: .65, zn: .35 }, Math.ceil(DESIGNS[d].mass * 1.15)); }, offer: () => Clk.offer(), mine: () => clocksIn(S.items),
    own() { S.own.clocks = true; for (const d of ['drum', 'openwatch']) Clk.learn(d); const c = Clk.clk(); c.q = Math.max(1, c.q || 0); c.zn += 60; Clk.addBrass(5, .62); c.jd = 0; bar({ cu: .65, zn: .35 }, 110); },
    about: 'A bench at the window with a lamp, a small lathe and a cutting engine, rolls for brass, a wall for the clocks that people bring you, a stove, and a strongbox.', n: 'The shop with the clock over the door', where: 'in Linden Square' },
  smith: { him: 'her', big: 'smithy', spot: 'forge', get at() { return !S || cameAs(S) === 'gold' ? 'the smithy next to your workshop' : 'the smithy in Tinker’s Lane'; }, bench: ['forge', 'forge2'], price: 900, trial: ['iwhook', 'A hook for an apron'], jobs: [['iwshoe', 'A shoe for Gudrun’s mare'], ['iwhinge', 'A hinge for the churchyard gate'], ['iwnails', 'A handful of nails for Anselm Birk']], take: 1,
    met: () => !!(Smi.smi().hi0 || Smi.smi().met), say: () => WORDS.smith.say, plan: d => Smi.plan(d), know: d => put(S.iw ||= [], d), mat: d => bar({ fe: 1 }, Math.ceil(DESIGNS[d].mass * 1.15)), offer: () => Smi.offer(), mine: () => S.items.filter(i => isIron(i.design)).concat(armsIn(S.items)),
    own() { S.own.smithy = true; for (const d of ['iwhook', 'iwshoe', 'iwhinge', 'iwnails']) put(S.iw ||= [], d); Smi.smi().q ||= 0; bar({ fe: 1 }, 260); G.dirty = true; },
    about: 'A brick forge with bellows, an anvil on an oak block, a water tub, a grindstone, racks for what you have made, and a strongbox by the wall.', n: 'The house with the anvil over the door', where: 'on the Millstream' },
  glass: { him: 'her', big: 'glassworks', spot: 'lamp', at: 'the shore, near the old glassworks', bench: ['lamp'], price: 1500, trial: ['glbead', 'A glass bead'], jobs: [['glbead', 'A green bead for Nettie'], ['glstripe', 'A striped bead for the Heron'], ['glowl', 'Two eyes for an owl']], take: 1,
    met: () => !!Gla.gl().hi, say: () => Gla.TASK[0].say.slice(0, 2), plan: d => Gla.plan(d), know: d => Gla.learn(d), mat: () => { }, offer: () => Gla.offer(), mine: () => glassIn(S.items),
    own() { S.own.glass = true; for (const d of ['glbead', 'glstripe', 'glowl']) Gla.learn(d); const g = Gla.gl(); g.q = Math.max(1, g.q || 0); g.jd = S.day; },
    about: 'A small furnace with one pot, a bench for the pipe, a table with a flame for beads, a cooling oven, shelves, and a strongbox.', n: 'The house with the glass over the door', where: 'on the Millstream' },
};
// Florian Ash teaches in his own way (tailoring.js): he doesn't need the three jobs in here. self: only the small place, and how you hear about it
T.cloth = { self: 1, him: 'him', big: 'tailor', spot: 'table', at: 'his shop on Guild Row', bench: [], price: 1400, what: 'A workshop for clothes', trial: ['clapron', 'An apron'], jobs: [['clapron', ''], ['clapron', ''], ['clapron', '']],
  met: () => true, say: () => [], plan: () => { }, know: d => Ta.learn(d), mat: () => { }, offer: null, mine: () => clothIn(S.items), own() { S.own.cloth = true; Ta.own9(); }, about: 'A long cutting table, a shelf for your cloth, a tall mirror, an order book, and a strongbox.', n: 'The room behind the tall windows', where: 'on the Millstream' };
// Three of them have no workshop where you could sit down next to them. They teach you in the small place itself, which belongs to them until you take it over (hers)
T.herb = { him: 'her', big: 'sm_herb', hers: 'Bettany’s herb shop', spot: 'mortar', at: 'her flower cart on Market Square', bench: ['mortar', 'flask', 'phial'], price: 600, trial: ['cough', 'Two bottles of cough syrup'], jobs: [['steady', 'Two bottles of steady hands for the playhouse'], ['heal', 'Two bottles of red draught for the infirmary'], ['cough', 'Two bottles of cough syrup for the choir']],
  met: () => true, say: () => WORDS.herb.say, go: () => { if (Pot.po().cur) return false; Pb.book('make', piece('herb')); return true; }, know: d => Pot.learn(d, 1), mat: d => { if (!Pot.po().cur) Pot.kit(d); }, offer: () => Pb.dusty(false),
  thing: d => `two bottles of ${POT[d].n.toLowerCase()}`, fits: (d, q) => Pot.of(d).filter(b => b.q >= q && b.n > 1), hand: b => Pot.draw(b, 2), worth: b => 2 * Pot.worth(b),
  mine: () => (S.po?.b || []).flatMap(b => Array.from({ length: Math.min(6, b.n) }, (_, i) => ({ id: `b${b.id}.${i}`, g9: () => objOf(b) }))),
  own() { Pot.begin(); Pot.kit('cough'); }, about: 'A long bench with a mortar and a flask, a chest with twenty-four small drawers, a shelf for your bottles, a stove, and a strongbox.', n: 'The house with the mortar over the door', where: 'in Linden Square' };
const barrel = c => { const b = new Builder(), g = new THREE.Group(); cask(b, 0, 0, 0, .29, .74, c); b.build(g, {}); return g; };
T.brew = { him: 'him', big: 'sm_brew', hers: 'Hamish’s brewhouse', what: 'A small brewhouse', spot: 'kettle', at: 'his cooperage on the Millstream', bench: ['kettle', 'mash', 'mix', 'tun:0', 'book'], price: 800, trial: ['ale', 'Your first barrel of small ale'], jobs: [['lemon', 'A barrel of lemonade for the harbour children'], ['ale', 'A barrel of small ale for the old mill'], ['palea', 'A barrel of pale ale for the boatyard']],
  met: () => !!S.wr?.cooper, say: () => WORDS.brew.say, go: id => { const b = Bw.bw(); if (b.cur || b.t.length || id === 'book') return false; Bk.book('brew', piece('brew')); return true; }, know: d => Bw.learn(d, 1), mat: d => Bw.kit(d), offer: () => Bk.forSale(),
  thing: d => `a barrel of ${BREW[d].n.toLowerCase()}`, fits: (d, q) => (S.bw?.c || []).filter(c => c.k === d && c.q >= q && c.n > 0), hand: () => { S.bw.c = []; S.bw.t = []; }, /* he keeps the rest of the brew, the malt was his */ worth: c => Bw.MUGS * Bw.worth(c.k, c.q, c.r),
  wait: d => { const t = (S.bw?.t || []).find(t => t.k === d); return t ? Bw.ready(t) ? `${BREW[d].n} is ready in Hamish’s tun. Fill it into barrels.` : `${BREW[d].n} is working in Hamish’s tun. It needs about ${Math.max(1, Math.round(Bw.leftH(t)))} more hours.` : ''; },
  mine: () => (S.bw?.c || []).flatMap(c => Array.from({ length: c.n }, (_, i) => ({ id: `c${c.id}.${i}`, g9: () => barrel([.55 - .04 * (i % 3), .37, .23]) }))), keep: () => Bk.book('cellar'),
  own() { Bw.begin(); }, about: 'A copper, a mash tun, one tun to let it work in, a tub for lemonade, a rack for six barrels, and a strongbox.', n: 'The house with the tankard over the door', where: 'on the Millstream' };
const BOWLS = { vegsoup: 'three bowls of vegetable soup', pancake: 'three plates of pancakes', guests5: 'five guests', guests10: 'ten guests' };
T.inn = { him: 'her', big: 'sm_inn', hers: 'Roz’s cookshop', what: 'A small cookshop', spot: 'cook', at: 'the Drowned Lantern', bench: ['cook', 'board', 'hobs', 'tap', 'coldbox', 'sink', 'hatch', 'bin', 'tab'], price: 900, trial: ['vegsoup', 'Your first pot of soup'], jobs: [['guests5', 'Five guests at Roz’s two tables'], ['pancake', 'Pancakes for the crew of the night boat'], ['guests10', 'Ten guests without any help']],
  met: () => true, say: () => WORDS.inn.say, go: id => { Ib.use(id); return true; }, know: () => { }, mat: d => Tv.kit(d), offer: () => Ib.forSale(), thing: d => BOWLS[d],
  fits: (d, q) => { if (Tv.party(d)) return Tv.served() >= Tv.party(d) ? [{ g: 1 }] : []; const L = (S.inn?.c || []).filter(c => c.r === d && c.q >= q && !c.nm); return L.reduce((a, c) => a + c.n, 0) >= 3 ? [{ r: d }] : []; }, hand: it => { const q = Tv.inn(); if (it.g) q.gj = 0; else q.c = q.c.filter(c => c.r !== it.r); }, worth: it => it.g ? 3 * Tv.priceOf('vegsoup') : 3 * Tv.priceOf(it.r),
  tell: (d, ok) => !Tv.party(d) ? null : ok ? 'Tell Roz how it went.' : `Look after ${BOWLS[d]} in Roz’s cookshop. ${Tv.served() || 'None'} so far. People come in between eleven in the morning and eleven at night.`,
  mine: () => [], own() { Tv.begin(); }, about: 'Two tables, two stools at the counter, a range with two rings, two casks, a sink and a strongbox.', n: 'The house with the bed over the door', where: 'in Linden Square' };
const LAND = { potato: 'a strip of potatoes', lettuce: 'a strip of lettuce', carrot: 'a strip of carrots', wheat: 'two strips of wheat' }, MANY = { potato: 'potatoes', lettuce: 'lettuce', carrot: 'carrots', wheat: 'wheat' };
T.farm = { him: 'her', big: 'sm_farm', hers: 'Gudrun’s store', what: 'Four strips of land, and a store', spot: 'cart', at: 'Grice and Thwaite, on Market Square', bench: ['cart'], price: 500, trial: ['potato', 'A strip of potatoes'], jobs: [['lettuce', 'Lettuce for the Drowned Lantern'], ['carrot', 'Carrots for the infirmary'], ['wheat', 'Two strips of wheat before the rain']],
  met: () => true, say: () => WORDS.farm.say, start: () => G.toFarm('cart'), go: () => { G.toFarm('cart'); return true; }, know: () => { }, mat: d => { Fm.kit(d); if (G.mode === 'farm') for (const e of G.cur.beds || []) G.cur.show(e); }, offer: () => P.note('The last farm', ['The board at the gate says what the whole farm costs. The barn, the house and the other fields go with it, and your four strips stay yours.']), thing: d => LAND[d],
  fits: (d, q) => { const L = (S.fm?.in9 || []).filter(h => h.k === d && h.q >= q); return L.length >= (d === 'wheat' ? 2 : 1) ? [L[0]] : []; }, hand: it => { const f = Fm.fm(); f.st = {}; f.in9 = []; if (st('farm') === 2) Fo.add(Fo.home(), 'potato', 12, .75); }, worth: it => it.n * Fm.worth(it.k, it.q) * .4,
  tell: (d, ok) => { if (ok) return `Tell Gudrun Thwaite that ${LAND[d]} ${d === 'wheat' ? 'are' : 'is'} in.`; const q = S.fm?.f?.[{ potato: 0, lettuce: 0, carrot: 1 }[d] ?? (S.fm?.f?.[2]?.k === 'wheat' ? 2 : 3)], t = q && Fm.task(q); return `${{ clear: 'Cut down the brambles', plough: 'Plough the empty strip', sow: `Sow the ${MANY[d]}`, water: `Water the ${MANY[d]}`, weed: `Weed the ${MANY[d]}`, reap: `Bring in ${LAND[d]}` }[t] || `Bring in ${LAND[d]}`}. Gudrun’s land is behind the gate of the old Larkin farm. The cart at the back of her store in Linden Square takes you there.`; },
  wait: d => { const q = (S.fm?.f || []).find(q => q?.k === d); return q && q.g < 1 && !Fm.task(q) ? `The ${MANY[d]} ${d === 'carrot' || d === 'potato' ? 'are' : 'is'} growing. It takes about ${Math.max(1, Math.round(Fm.left(q)))} more hours.` : ''; },
  mine: () => [], own() { Fm.begin(); }, about: 'Four strips just behind the gate of the Larkin farm, a cart that goes there and back, a store with a rack for crates, a chest of seeds, and a strongbox.', n: 'The house with the wheat over the door', where: 'in Linden Square' };
const DOWN = { first: 'what you’ve found', piece: 'the old piece', deep: 'the second floor', door: 'the third floor' };
T.delve = { him: 'her', big: 'sm_delve', hers: 'Philippa’s lantern house', what: 'A house with a shaft in the floor', spot: 'hatch', at: 'the museum', bench: ['hatch', 'arms', 'maps'], price: 700, trial: ['first', 'The first cellar'], jobs: [['piece', 'Something old and broken'], ['deep', 'The second floor'], ['door', 'The third floor']],
  met: () => true, say: () => WORDS.delve.say, go: id => { Ce.use(id); return true; }, know: () => { }, mat: d => Ce.kit(d), offer: null, thing: d => DOWN[d],
  fits: d => Ce.did(d) ? [{ d }] : [], hand: it => { S.dl9.pay = it.d === 'piece' ? Ce.give() : 0; }, worth: it => it.d === 'piece' ? 60 + (S.dl9.pay || Ce.quote()) : { deep: 110, door: 200 }[it.d] || 0,
  tell: (d, ok) => ok ? d === 'piece' ? 'Bring Philippa the old piece that you’ve found.' : 'Tell Philippa how it went.' : { first: 'Climb down the shaft in Philippa’s lantern house, look around on the first floor, and come back up on your own feet with something in your purse.', piece: 'Find something old and broken in the cellars. It lies in chests and in cupboards.', deep: 'Go down to the second floor of the old cellars, and come back up on your own feet.', door: 'Go down to the third floor of the old cellars, and come back up on your own feet.' }[d],
  mine: () => [], own() { Ce.begin(); }, about: 'A shaft with a winch, a rack for what you take with you, a table for maps and old things, a bed, and a strongbox.', n: 'The house with the lantern over the door', where: 'on the Millstream' };
const DEALS = { load: 'a cart for Sarn', salt: 'eight sacks of salt', trip: 'a cart to another harbour', gain: 'forty crowns' };
T.trade = { him: 'him', big: 'sm_trade', hers: 'Gaunt’s lock-up', what: 'A lock-up with a cart', spot: 'cart', at: 'the auction house', bench: ['cart', 'prices', 'goods', 'wish'], price: 1000, trial: ['load', 'A cart for Sarn'], jobs: [['salt', 'Eight sacks of salt'], ['trip', 'A cart to another harbour'], ['gain', 'Forty crowns out of two hundred']],
  met: () => true, say: () => WORDS.trade.say, go: id => { Wb.use(id); return true; }, know: () => { }, mat: d => Wa.kit(d), offer: null, thing: d => DEALS[d],
  fits: d => { const m = S.mw || {}; return ({ load: (m.tr || 0) > .44, salt: (m.sold9 || 0) >= 8 || Wa.gained() > 24, trip: !!m.last && m.les === 'trip', gain: Wa.gained() >= 40 })[d] ? [{ d }] : []; }, hand: it => { const m = Wa.mw(); if (it.d === 'gain') { S.money = Math.max(0, S.money - Math.min(200, S.money)); m.ln = 0; } m.tr = 0; }, worth: it => ({ salt: 40, trip: 60, gain: 120 })[it.d] || 0,
  tell: (d, ok) => ok ? 'Tell Lucian Gaunt how it went.' : { load: 'Load the cart that stands in Gaunt’s lock-up in Linden Square, so that nothing breaks and it doesn’t lean over.', salt: `Sell the eight sacks of salt from Gaunt’s lock-up in Linden Square to people who need some. ${S.mw?.sold9 || 'None'} so far.`, trip: S.mw?.go?.length ? `The cart is on its way to ${Wa.kin(S.mw.go[0].to)}. It will be back in about ${Math.max(1, Math.round(S.mw.go[0].t - Wa.now()))} hours.` : `Send what’s in Gaunt’s lock-up to a harbour where they’re short of it, ${Wa.kin(Wa.HARB[1])} for example.`, gain: `Buy cheap and sell dear with Gaunt’s two hundred crowns, until you’ve made forty. So far it’s ${Math.max(0, Wa.gained())}.` }[d],
  mine: () => [], own() { Wa.begin(); }, about: 'A rack for twenty-four pieces, a book with the prices of the day, a pair of scales, a cart with a carter, and a strongbox.', n: 'The house with the scales over the door', where: 'in Linden Square' };
export const LIST = Object.keys(T), BY = Object.fromEntries(LIST.map(k => [who(k), k])), BIG = Object.fromEntries(LIST.map(k => [T[k].big, k]));
const step = k => st(k) === 2 ? T[k].trial : st(k) === 3 ? T[k].jobs[Math.min(2, lr(k).j || 0)] : null, piece = k => step(k)?.[0], bareq = k => st(k) === 2 ? .445 : .395, fits = k => T[k].fits ? piece(k) ? T[k].fits(piece(k), bareq(k)) : [] : S.items.filter(i => i.design === piece(k) && i.q >= bareq(k) && !i.l9).sort((x, y) => priceParts(x).total - priceParts(y).total), thing = (d, k) => T[k].thing ? T[k].thing(d) : DESIGNS[d].name.toLowerCase(), hand = (k, it) => T[k].hand ? T[k].hand(it) : G.take(it), worth = (k, it) => (T[k].worth ? T[k].worth(it) : priceParts(it).total) || 0;

// ---------- how it begins ----------
const HAVE = { gold: () => !!S.own.bench && S.stat.made > 3, mine: () => cameAs(S) === 'mine', delve: () => !!S.gu?.delve?.st || cameAs(S) === 'delve', trade: () => cameAs(S) === 'trade' || (S.gu?.trade?.r || 0) > 1 }, have = k => HAVE[k] ? HAVE[k]() : has9(k) || cameAs(S) === k;
// What they have noticed about you: the trade that you came with, and then the others in turn, so that two teachers don't both talk about the same thing
const seen = k => { if (T[k].self) return cameAs(S); const n = q => Object.values(S.lr || {}).filter(l => l.from === q).length; return [...new Set([cameAs(S), ...KEYS])].filter(q => q !== k && WORDS[k].see[q] && have(q)).sort((a, b) => n(a) - n(b))[0] || null; };
const ORDER = {
  gold: 'clock cloth glass trade smith wood delve inn herb brew farm', mine: 'smith delve wood glass trade clock inn cloth herb brew farm', clock: 'smith glass cloth trade wood herb inn brew delve farm', smith: 'wood delve clock glass trade cloth inn brew herb farm', wood: 'smith farm clock cloth glass trade inn brew herb delve', glass: 'clock herb cloth brew trade smith wood inn delve farm',
  herb: 'glass farm cloth brew inn trade wood smith clock delve', trade: 'cloth wood glass inn clock smith brew farm herb delve', brew: 'inn farm wood herb cloth glass trade smith clock delve', inn: 'farm brew herb cloth trade wood glass smith clock delve', farm: 'inn brew herb cloth wood smith trade glass clock delve', delve: 'smith trade herb glass clock wood cloth inn brew farm', cloth: 'trade clock glass farm inn wood herb smith brew delve',
};
const fresh = q => S.day - q.d <= 5;
export function morning(L) {
  Wa.morning(L); const A = Object.values(S.lr ||= {}); if (S.day < 3 || A.some(q => q.st === 2 || q.st === 3 || q.st === 1 && fresh(q)) || S.day - (S.lrd || 0) < 3 || (S.stat.made || 0) < 4 + 9 * A.length && S.day - (S.lrd || 0) < 6) return;
  const k = [...new Set([...ORDER[cameAs(S)].split(' '), ...LIST])].find(q => T[q] && !has9(q) && !st(q)), f = k && seen(k); if (!f) return; S.lrd = S.day; S.lr[k] = { st: 1, by: 'seen', from: f, d: S.day }; L.push(`There was a note under your door. “${WORDS[k].note}”`); changed('own');
}
// Whoever keeps buying what a trade makes is sooner or later asked why
export const need = k => { if (!T[k]?.met() || !WORDS[k]?.need || has9(k) || st(k)) return; const N = S.lrn ||= {}; if (N[k + 'd'] === S.day) return; N[k + 'd'] = S.day; N[k] = (N[k] || 0) + 1; if (N[k] >= 3) { S.lr[k] = { st: 1, by: 'need', d: S.day }; changed('own'); } };

function invite(k) {
  const W = WORDS[k], l = lr(k), p = who(k), L = l?.by === 'seen' && l.from ? [W.see[l.from], ...W.ask.slice(1)] : l?.by === 'need' ? [W.need, ...W.ask.slice(1)] : [...W.ask]; if (l) l.told = 1; const last = L.pop(), ask = () => say(p, last, [{ t: 'Start right away', fn: () => begin(k) }, { t: 'Say that you will come back another day', fn: () => { G.close(); (S.lr[k] ||= { st: 1, by: 'asked', d: S.day }).told = 1; G.save(); } }]);
  L.length ? chain(p, L, ask, 1) : ask();
}
const give = k => { const d = piece(k); T[k].know(d); T[k].mat(d); changed('stock'); };
function begin(k) {
  const l = S.lr[k] = { ...(lr(k) || { by: 'asked' }), st: 2, d: S.day, in: 1, told: 1 }; give(k); sfx('quest'); changed('own'); (S.log ||= []).push(`Day ${S.day}. ${name(k)} let you use ${T[k].him === 'him' ? 'his' : 'her'} ${useOf(k)} for the first time.`); void l;
  chain(who(k), WORDS[k].go, () => { G.save(); if (T[k].start) T[k].start(); else if (G.cur?.def?.id !== T[k].big) G.toRoom(T[k].big, T[k].spot); });
}
// ---------- showing what you have made ----------
function shown(k, it) {
  const l = lr(k), W = WORDS[k], p = who(k); if (l.st === 2) return chain(p, T[k].say(), () => {
    if (T[k].take || T[k].hand) hand(k, it); else it.l9 = 1; /* the first one is yours to keep */ l.st = 3; l.j = 0; warm(p, 8); gain(XP.favour); sfx('quest'); if (W.got) toast(W.got, 'good', 8000); if (k === 'wood') { Joi.learn('wdstool'); Joi.learn('wdmallet'); Joi.wd().q = Math.max(1, Joi.wd().q || 0); } if (k === 'clock') { Clk.learn('openwatch'); Clk.clk().q = Math.max(1, Clk.clk().q || 0); } if (k === 'glass') Gla.gl().q = Math.max(1, Gla.gl().q || 0); changed('own'); G.save(); job(k); }, 1);
  const pay = Math.max(20 + 5 * l.j, Math.round(worth(k, it) * .9)); chain(p, [W.jobs[l.j].b], () => {
    hand(k, it); earn(pay); toast(`${first(k)} gives you ${crowns(pay)}.`, 'good', 6000); warm(p, 6); gain(XP.favour); sfx('coin'); l.j++; if (l.j < 3) { changed('own'); G.save(); return job(k); }
    l.st = 4; changed('own'); G.save(); chain(p, W.own, () => { sfx('quest'); toast(`${T[k].n} ${T[k].where} is to let. You can go on using ${first(k)}’s ${useOf(k)} until then.`, 'good', 9000); G.save(); }); }, 1);
}
// What they let you use, and what they give you for a job. Not everybody has a bench
const USE = { trade: 'lock-up', delve: 'lantern house', inn: 'kitchen', farm: 'land', brew: 'copper', smith: 'forge' }, useOf = k => USE[k] || 'bench';
const GIVE = { trade: 'You have the cart and some goods to begin with.', delve: 'There are two salves on the shelf for you.', farm: 'You have the seed and everything you need for it.' };
const job = k => { give(k); chain(who(k), WORDS[k].jobs[lr(k).j].a, () => { toast(`${step(k)[1]}. ${GIVE[k] || `You have ${T[k].fits ? 'the recipe' : 'the pattern'} and everything you need for it.`}`, 'good', 7000); G.save(); }); };
const show = k => { const L = fits(k); L.length > 1 && !T[k].fits ? G.choose('Which one?', L, it => shown(k, it)) : shown(k, L[0]); };
function options(k) {
  if (prem9(k) || T[k].self && st(k) < 4) return []; const s = st(k), W = WORDS[k], him = T[k].him, p = who(k); if (S.sm?.[k]) return !T[k].offer ? [] : [{ t: 'Ask about the big workshop', note: `What it would cost to work here with ${him}`, fn: () => { G.close(); T[k].offer(); } }]; if (has9(k)) return [];
  if (s < 2) return [{ t: W.q, note: 'A day in the workshop. It costs nothing', fn: () => invite(k) }];
  if (s === 4 && T[k].hers) return [{ t: 'Say that you would like to take it over', note: `${crowns(T[k].price)} for the key`, fn: () => { G.close(); rent(k); } }];
  if (s === 4) return [{ t: 'Ask about the small house again', note: `${crowns(T[k].price)} for the key`, fn: () => chain(p, [W.own[1]], () => G.story.talkTo(p)) }];
  const L = fits(k), d = piece(k); return [L.length ? { t: T[k].tell?.(d, 1) ? `Tell ${him} how it went` : `${T[k].fits ? 'Give' : 'Show'} ${him} the ${thing(d, k).replace(/^an? /, '')}`, note: step(k)[1], fn: () => show(k) } : { t: s === 2 ? 'Ask how it’s done again' : 'Ask about the job again', note: step(k)[1], fn: () => { give(k); chain(p, s === 2 ? [W.how] : W.jobs[lr(k).j].a, () => { }); } }];
}
export const active = () => LIST.flatMap(k => {
  const l = lr(k), s = l?.st || 0, B = T[k], p = who(k), n = name(k); if (!s || s === 5 || has9(k)) return []; if (B.self && s < 4 && S.cl9?.hi) return []; if (s === 1) return l.by === 'asked' || !fresh(l) ? [] : [{ t: l.by === 'need' ? 'Something about your shopping' : 'A note under the door', s: `${n} would like to talk to you. You will find ${B.him} at ${B.at}.`, at: p }];
  if (s === 4) return [{ t: 'A small place of your own', s: B.hers ? `You can take over ${B.hers} for ${crowns(B.price)}.` : `${B.n} ${B.where} is to let for ${crowns(B.price)}.`, at: B.hers ? p : RID(k) }]; const where = B.hers ? `in ${B.hers}` : `at ${first(k)}’s bench`; const d = piece(k), ok = fits(k).length, wait = !ok && B.wait?.(d); return [wait ? { t: s === 2 ? `A day with ${n}` : `Three small jobs, ${l.j + 1} of 3`, s: wait, at: RID(k) } : { t: s === 2 ? `A day with ${n}` : `Three small jobs, ${l.j + 1} of 3`, s: B.tell?.(d, !!ok) || (ok ? `${B.fits ? 'Give' : 'Show'} ${n} the ${thing(d, k).replace(/^an? /, '')}.` : s === 2 ? `Make this ${where}: ${thing(d, k)}, judged 45 or better. Then show it to ${B.him}.` : `${step(k)[1]}. Make this ${where}: ${thing(d, k)}, judged 40 or better.`), at: B.hers && !ok ? RID(k) : p }];
});
export const wantsYou = p => { const k = BY[p]; return !!k && !has9(k) && (st(k) === 1 && fresh(lr(k)) && lr(k).by !== 'asked' && !lr(k).told || st(k) > 1 && st(k) < 4 && fits(k).length > 0); };

// ---------- in the workshop of the person who teaches you: the bench is yours for now, the rest isn't ----------
let through = 0; const THEIRS = ['tools', 'gtools', 'patterns', 'jobs', 'slate', 'rack', 'saw', 'shelf', 'brass', 'pot', 'oven', 'mix', 'colour', 'stand', 'stand1', 'stand2', 'engine', 'box', 'keep', 'jars', 'notes', 'crates', 'seeds'];
export function room(id, I, go) {
  const k = BIG[I?.def?.id]; if (through || !k || !guest9(k) || prem9(k) || id === 'out' || id === 'city' || id.startsWith('npc:')) return false; if (T[k].go && T[k].bench.includes(id.startsWith('tab:') ? 'tab' : id) && piece(k)) return T[k].go(id); if (T[k].bench.includes(id) && piece(k)) { if (!T[k].fits && !DESIGNS[piece(k)]) return false; T[k].plan(piece(k)); return true; } if (T[k].bench.includes(id)) return false;
  if (THEIRS.includes(id)) { toast(['tools', 'gtools', 'patterns'].includes(id) ? `That belongs to ${name(k)}. You can buy tools and patterns when you have a place of your own.` : `That belongs to ${name(k)}. The ${{ forge: 'forge', lamp: 'small flame', kettle: 'copper', hatch: 'kitchen', cart: 'cart' }[T[k].spot] || 'bench'} is free for you.`, '', 4500); return true; }
  if (T[k].hers) return false; const l = lr(k); through = 1; l.in = 0; try { go(); } finally { l.in = 1; through = 0; } return true;
}

// ---------- the small place ----------
const cost = k => T[k].price;
function rent(k) { const B = T[k]; P.sheet(B.hers || 'To let', `${B.n} ${B.where}`, () => [el('p', 'note', B.hers ? WORDS[k].key : 'There’s a slip of paper behind the glass, in square handwriting: “Dry, warm, and the roof is new. Put the money in the box and take the key from the hook. No subletting and no goats. G. Plumb.”'), P.rows(P.row(B.what || 'A small workshop', B.about, null, P.buy(cost(k), () => take(k), { t: `Take the key, ${cost(k).toLocaleString('en-US')}` }))), el('p', 'note', 'You pay once. Your money and everything in your stores is there for you as well, wherever you work.')], { size: 'mid' }); }
// The first people come on the very day that you open
const OPEN = { wood: () => Joi.refill(), clock: () => Clk.refill(), smith: () => Ij.refill(), glass: () => Gla.refill(), herb: () => Pot.first9(), brew: () => Bw.first9(), farm: () => Fm.first9() };
function take(k) { (S.sm ||= {})[k] = 1; T[k].own(); OPEN[k]?.(); const l = S.lr[k]; l.st = 5; l.in = 0; l.d = S.day; gain(XP.rank); sfx('done'); changed('own'); changed('stock'); close(true); (S.log ||= []).push(`Day ${S.day}. You rented ${B9(k)}.`); toast('The key is a bit stiff, but it turns.', 'good', 5000); G.city?.refresh?.(); G.save(); if (G.cur?.def?.id !== RID(k)) G.toRoom(RID(k)); }
// Whoever came to Caldmere with this trade has the small place from the first day on (starts.js)
export function given(k) { (S.sm ||= {})[k] = 1; T[k].own(); OPEN[k]?.(); (S.lr ||= {})[k] = { st: 5, by: 'self', d: S.day, j: 3, in: 0 }; }
export const RID9 = RID, fits9 = (k, d, q = .3) => T[k].fits ? T[k].fits(d, q) : S.items.filter(i => i.design === d && i.q >= q && !i.l9), hand9 = (k, it) => T[k].hand ? T[k].hand(it) : G.take(it);
const B9 = k => T[k].n[0].toLowerCase() + T[k].n.slice(1) + ' ' + T[k].where;
hooks.name = k => S.sm?.[k] || isHome(k) ? `Go into your ${isHome(k) && { clock: 'narrow house', glass: 'round house', brew: 'vaults', wood: 'ship', trade: 'storehouse', cloth: 'house' }[k] || { wood: 'woodworking shop', clock: 'clock shop', smith: 'forge', glass: 'glass house', herb: 'herb shop', brew: 'small brewhouse', inn: 'cookshop', farm: 'farm store', trade: 'lock-up', delve: 'lantern house', cloth: 'workshop for clothes' }[k] || 'workshop'}` : T[k].hers && !prem9(k) ? guest9(k) ? `Go into ${T[k].hers}` : `${T[k].hers}. Look in at the window` : st(k) === 4 ? 'To let. Have a look at it' : 'Look in at the window';
hooks.taught = k => guest9(k) && !has9(k);
hooks.door = k => { if (S.sm?.[k] || isHome(k) || T[k].hers && guest9(k) && !has9(k)) return false; if (T[k].hers && !prem9(k)) { P.note(T[k].hers, WORDS[k].window); return true; } if (st(k) === 4) { rent(k); return true; } prem9(k) ? P.note(T[k].n, ['Somebody else works in here now. You can see a jacket on the hook and half a sandwich on the bench.', 'They wave at you through the window.']) : P.note(T[k].n, ['The room behind the window is empty. It has been swept, and there’s a key on a hook next to the door.', `There’s a card in the window. “To let, but only to somebody who has learned the trade. G. Plumb.” Somebody has written underneath it: “Then learn it! Ask ${name(k)}, at ${T[k].at.replace(/^her /, 'the ')}.”`]); return true; };
const small = { wood: s => Joi.use(s), clock: s => Clk.use(s), smith: s => Smi.use(s), glass: s => Gla.use(s), herb: s => Pb.use(s, G.cur), brew: s => Bk.use(s, G.cur), inn: s => Ib.use(s), farm: s => Fb.store9(s), trade: s => Wb.use(s), delve: s => Ce.use(s), cloth: s => Ta.use9(s) };
for (const k of LIST) { hooks.mine[k] = k === 'cloth' ? () => clothIn(S.items).map(i => ({ id: i.id, g9: () => folded(i) })) : () => T[k].mine(); hooks.use[k] = s => s === 'slate' && k === 'smith' ? Ij.slate() : s === 'slate' && k === 'herb' ? Pb.book('orders') : s === 'box' ? strongbox(k) : s === 'keep' ? T[k].keep ? T[k].keep() : keep(k) : small[k](s); }
hooks.enter.farm = hooks.tick.farm = I => Fb.stock9(I); hooks.enter.delve = hooks.tick.delve = I => { fitD(I); if (I.sw9) I.sw9.visible = !S.q.f.sw9; }; hooks.enter.trade = I => { Wa.tick(); fit9(I); Wb.stock9(I); }; hooks.tick.trade = I => { fit9(I); Wb.stock9(I); };
hooks.enter.inn = I => { seats9(I.H ? 2 : 1); Lf.start(I); }; hooks.tick.inn = (I, dt) => I.life?.tick(dt); hooks.leave.inn = I => { I.life?.leave(); I.life = null; };
hooks.enter.brew = (I, f) => { place9(1); Hall.enter?.(I, f); }; hooks.tick.brew = (I, dt) => Hall.tick?.(I, dt); hooks.leave.brew = I => Hall.leave?.(I);
T.herb.keep = () => Pb.book('bottles'); hooks.enter.herb = I => Pb.enter(I); hooks.leave.herb = I => Pb.leave(I);
function keep(k) { P.sheet('What you have made here', () => { const n = T[k].mine().length; return n ? `${n} ${n === 1 ? 'piece' : 'pieces'} on the shelves` : 'The shelves are still empty'; }, () => { const L = T[k].mine(); return [L.length ? P.grid(...L.map(i => P.itemCell(i, () => P.item(i, () => keep(k))))) : P.empty('Whatever you make here stands on these shelves until you sell it or put it out at your stall.')]; }, { size: 'mid' }); }
function strongbox(k) { const M = S.ingots.reduce((a, b) => a + b.mass, 0), ore = Object.values(S.ore).reduce((a, b) => a + (+b || 0), 0), bd = WK.reduce((a, w) => a + boards(w), 0); P.sheet('The strongbox', `${crowns(Math.floor(S.money))}`, () => [P.rows(P.row('Metal', `${S.ingots.length} ${S.ingots.length === 1 ? 'bar' : 'bars'}, ${Math.round(M)} grams. ${Math.round(ore)} grams of ore`), P.row('Stones', `${S.stones.length} cut, ${S.rough.length} rough`), bd ? P.row('Wood', `${bd} ${bd === 1 ? 'board' : 'boards'}`) : null, P.row('Finished pieces', `${S.items.length}`)), el('p', 'note', 'A runner from the Counting House carries it back and forth, so you always have the same money and the same stores in each of your workshops.'), el('div', 'acts', btn('Look at what you have made', () => { close(true); keep(k); }), btn('Close', () => close()))], { size: 'small' }); }

export function bind(g) {
  G = g; Ij.bind(g); Ce.bind(g); Wb.bind(g); setInterval(() => { if (S?.mw?.go?.length && !g.cur?.play) Wa.tick(); }, 4000); ASKERS.push(p => BY[p] ? options(BY[p]) : []); manners.push(p => { if (p === 'philippa') need('delve'); if (p === 'henrike') need('clock'); const k = BY[p], l = k && lr(k); if (!l || l.st !== 1 || l.told || l.by === 'asked' || has9(k) || !T[k].met()) return false; if (T[k].self) { l.told = 1; return false; } invite(k); return true; });
  Wr.lets.push(() => LIST.filter(k => st(k) === 4 && !T[k].hers && !S.sm?.[k]).map(k => P.row(T[k].n, `${T[k].where[0].toUpperCase() + T[k].where.slice(1)}. ${T[k].about}`, crowns(cost(k)), btn('Look at the contract', () => { close(true); rent(k); }, { pri: 1 }))));
  g.lessons = cards; g.needs = need; Bw.hooks.need = need; Pot.hooks.need = need; Fo.hooks.need = need;
}
// The board in the Commons Hall: whoever would like to teach somebody
export function cards() { G.saw9?.('board'); const L = LIST.filter(k => !has9(k) && st(k) < 2); P.sheet('Somebody to learn from', 'Cards from people who would like to show you what they do', () => [L.length ? P.rows(...L.map(k => P.row(TRADE[k].n, `“${WORDS[k].card}”`, null, btn('Take the card', () => { close(true); S.lr[k] = { ...(lr(k) || {}), st: 1, by: 'board', d: S.day }; sfx('page'); changed('own'); toast(`${name(k)} is waiting for somebody at ${T[k].at}.`, 'good', 7000); G.save(); }, { pri: 1 })))) : P.empty('There are no cards on this side of the board at the moment.'), el('div', 'acts', btn('Close', () => close()))], { size: 'mid' }); }
void alloy; void lvOf;