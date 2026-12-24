// The save, the economy and everything that can be bought. No rendering in here.
import { clamp, RNG } from './core.js';
import { METALS, MK, DEEP, ores, alloy } from './metal.js';
import { GEMS, CUTS, gemValue } from './gems.js';
import { DESIGNS, meleeSlots, mainSlots } from './designs.js';
import { skipCost } from './judge.js';
import { CUSTOMERS } from './customers.js';

export const UP = {
  pick: { name: 'Pickaxe', who: 'bram', lv: [{ n: 'Worn pick', v: 1 }, { n: 'Steel pick', v: 1.7, cost: 180, d: 'Bites deeper. Needed for the Long Gallery.' }, { n: 'Tempered pick', v: 2.7, cost: 1500, d: 'Goes through hard rock. Needed for the Deep.' }, { n: 'Star-iron pick', v: 4, cost: 6500, d: 'Forged from a fallen star, or so Bram says. Needed for the Drowned Stair.' }, { n: 'Blue-steel pick', v: 5.5, cost: 20000, d: 'Rings like a bell. Needed for the Glass Halls.' }, { n: 'Ember-forged pick', v: 7.5, cost: 42000, d: 'Never quite cools down. Needed for the Ember Road.' }, { n: 'Nightsteel pick', v: 10, cost: 100000, d: 'Makes no sound at all. Needed for the Quiet.' }] },
  bag: { name: 'Mine bag', who: 'bram', lv: [{ n: 'Canvas bag', v: 160 }, { n: 'Leather pack', v: 340, cost: 90, d: 'Carries 340 grams.' }, { n: 'Framed pack', v: 760, cost: 750, d: 'Carries 760 grams.' }, { n: 'Ore cart hire', v: 1700, cost: 3200, d: 'A boy and a cart follow you. Carries 1,700 grams.' }, { n: 'Mule and wagon', v: 3600, cost: 14000, d: 'The mule is called Duchess. Carries 3,600 grams.' }] },
  lamp: { name: 'Lamp', who: 'bram', lv: [{ n: 'Tallow lamp', v: 1 }, { n: 'Oil lamp', v: 1.6, cost: 60, d: 'Half as bright again.' }, { n: 'Mirror lamp', v: 2.4, cost: 600, d: 'Throws light a long way down a gallery.' }, { n: 'Carbide lamp', v: 3.3, cost: 5000, d: 'White as noon. You will want it below the Deep.' }] },
  furnace: { name: 'Furnace', who: 'corwin', lv: [{ n: 'Clay furnace', v: 1220, k: 1 }, { n: 'Blast furnace', v: 1980, k: 1.4, cost: 1200, d: 'Hot enough for platinum and moonsilver, and melts everything faster.' }, { n: 'Twin-bellows furnace', v: 2400, k: 1.8, cost: 18000, d: 'Two sets of bellows and a firebrick throat. Hot enough for embergold.' }, { n: 'Star-coal furnace', v: 2900, k: 2.3, cost: 85000, d: 'Burns a coal that Corwin will not name. Hot enough for nightsteel.' }] },
  mould: { name: 'Ingot mould', who: 'corwin', lv: [{ n: 'Small mould', v: 70 }, { n: 'Large mould', v: 240, cost: 180, d: 'Casts up to 240 grams. A crown needs 130.' }] },
  hammer: { name: 'Hand tools', who: 'corwin', lv: [{ n: "Thale's old tools", v: 1 }, { n: 'Master hand tools', v: 1.35, cost: 280, d: 'Hammer, saw and files all work faster.' }, { n: "Guild master's set", v: 1.8, cost: 1800, d: 'The best steel in Caldmere.' }] },
  torch: { name: 'Torch', who: 'corwin', lv: [{ n: 'Hand torch', v: 2000, k: 1 }, { n: 'Twin-gas torch', v: 9999, k: 1.45, cost: 16000, d: 'The only flame that will join embergold or nightsteel. Heats every seam faster.' }] },
  wheel: { name: 'Cutting wheel', who: 'corwin', lv: [{ n: 'Copper wheel', v: 2 }, { n: 'Diamond-dust wheel', v: 3, cost: 1400, d: 'Cuts the hard stones from the Deep: ruby, diamond and their kind.' }, { n: 'Blue-steel wheel', v: 5, cost: 9500, d: 'For what comes out of the Drowned Stair, the Glass Halls and most of the Ember Road.' }, { n: 'Nightsteel wheel', v: 7, cost: 60000, d: 'There is no stone it will not cut.' }] },
  index: { name: 'Faceting head', who: 'corwin', lv: [{ n: 'Hand quill', v: 3 }, { n: 'Notched quill', v: 2, cost: 320, d: 'Two facets by hand in each row, then the stop is set.' }, { n: 'Indexed head', v: 1, cost: 1600, d: 'One facet by hand in each row, then the stop is set.' }] },
};
export const STORE = {
  coin: { name: 'Coin', unit: 'crowns', lv: [{ n: 'A corner of the floor', v: 400 }, { n: 'Oak chest', v: 1500, cost: 90, d: 'Holds the overflow from the corner.' }, { n: 'Iron-bound chests', v: 6000, cost: 700, d: 'Two of them, with good locks.' }, { n: 'The strongroom', v: 42000, cost: 3000, d: 'Opens the vault behind the back wall. Room for a proper heap.' }, { n: 'The great vault', v: 160000, cost: 26000, d: 'Digs the strongroom out to twice its depth.' }, { n: 'The bullion wall', v: 1000000, cost: 110000, d: 'The mint presses your spare coin into bars, a thousand crowns to each, and stacks them down the side of the vault.' }] },
  ingot: { name: 'Ingots', unit: 'bars', lv: [{ n: 'Bench end', v: 10 }, { n: 'Ingot rack', v: 40, cost: 110, d: 'Oak shelving for forty bars.' }, { n: 'Bullion pallets', v: 180, cost: 1600, d: 'Stack them high against the wall.' }] },
  ore: { name: 'Ore', unit: 'grams', lv: [{ n: 'A heap by the furnace', v: 500 }, { n: 'Ore bins', v: 2400, cost: 90, d: 'Four timber bins.' }, { n: 'Iron hoppers', v: 12000, cost: 900, d: 'More rock than you will ever need. Probably.' }] },
  gem: { name: 'Gemstones', unit: 'stones', lv: [{ n: 'Two felt trays', v: 16 }, { n: 'Gem cabinet', v: 60, cost: 140, d: 'Sixty lined compartments.' }, { n: 'Jewel cases', v: 240, cost: 1500, d: 'Glass-topped cases for a serious collection.' }] },
  piece: { name: 'Finished pieces', unit: 'pieces', lv: [{ n: 'A shelf', v: 6 }, { n: 'Display shelves', v: 22, cost: 130, d: 'Velvet stands along the east wall.' }, { n: 'Glass cabinets', v: 80, cost: 1400, d: 'Fit for a duchess to look through.' }] },
};
export const PERMIT = [0, 600, 3500, 11000, 28000, 60000, 150000];
export const STATION = {
  furnace: { n: 'Clay furnace', cost: 45, who: 'corwin', d: 'Melt ore into bars. A bar sells for about twice the ore that went into it, and a finished piece for many times more.' },
  bench: { n: "Goldsmith's bench", cost: 65, who: 'corwin', need: 'furnace', d: 'Anvil, mandrel, saw, torch and files. Turns bars into jewellery.' },
  graver: { n: 'Set of gravers', cost: 80, who: 'corwin', need: 'bench', d: 'Adds engraving. Until you own these, every piece goes out plain.' },
  lap: { n: 'Lapidary wheel', cost: 140, who: 'corwin', need: 'furnace', d: 'Cut your own rough into finished stones. A cut stone is worth several times the rough.' },
  draw: { n: 'Draw plate', cost: 130, who: 'corwin', need: 'bench', d: 'Pulls metal down into wire. For twisted, chained and filigree work.' },
  stakes: { n: 'Raising stakes', cost: 180, who: 'corwin', need: 'bench', d: 'Steel forms for hammering a flat disc into a hollow shape. For bells, bowls, goblets and anything else that has an inside.' },
  loupe: { n: "Setter's loupe", cost: 900, who: 'corwin', need: 'bench', d: 'Lets you set stones no bigger than a grain of rice, side by side. For whole rows and fields of small stones.' },
};
// Some pieces need a tool of their own before you can start.
const WIRE = ['twist', 'filigree', 'torc', 'charm', 'chandelier'], ROWS = ['eternity', 'dome', 'river', 'line', 'fantiara', 'imperial', 'orb', 'peacock'];
export const toolsFor = d => [DESIGNS[d].blank === 'raise' ? 'stakes' : '', WIRE.includes(d) ? 'draw' : '', ROWS.includes(d) ? 'loupe' : ''].filter(Boolean), lacks = d => toolsFor(d).find(t => !S.own[t]) || '';
// The Guild teaches the harder pieces only to people who have shown they can do the easier ones. Returns why not yet, or ''.
export const designLock = d => ({ 1: S.stat.made >= 4 ? '' : `Make four pieces of your own first. ${S.stat.made} of 4 done.`, 2: S.stat.made >= 10 ? '' : `Make ten pieces of your own first. ${S.stat.made} of 10 done.`, 3: S.rep.renown >= 40 ? '' : `For goldsmiths with a renown of 40. Yours is ${Math.round(S.rep.renown)}.`, 4: S.rep.renown >= 80 ? '' : `For goldsmiths with a renown of 80. Yours is ${Math.round(S.rep.renown)}.` })[DESIGNS[d].rank] || '';
export const known = k => !DEEP.includes(k) || S.ore[k] > 0 || S.bag.ore[k] > 0 || !!S.seen['m_' + k], metals = () => MK.filter(known); // metals you have met

export let S = null; const subs = []; export const onChange = f => subs.push(f); export const changed = k => subs.forEach(f => f(k));
export function fresh() {
  return { v: 1, day: 1, hour: 7.5, money: 24, debt: 180, mark: 'M', ore: { ...ores(), cu: 40, ag: 34 }, bag: { ore: ores(), gems: [] }, ingots: [], rough: [{ gem: 'garnet', ct: 3.4, clarity: .82, seed: 21 }], stones: [], melee: {}, items: [], stall: [], shop: [], up: { pick: 0, bag: 0, lamp: 0, furnace: 0, mould: 0, hammer: 0, index: 0, torch: 0, wheel: 0 }, st: { coin: 0, ingot: 0, ore: 0, gem: 0, piece: 0 }, designs: ['band', 'solitaire'], cuts: ['rose', 'step'], permit: 0, own: { furnace: false, bench: false, graver: false, lap: false, draw: false, stakes: false, loupe: false, stall: false, shop: false }, rep: { renown: 0, guild: 0, commons: 0 }, civic: {}, q: { id: 'arrive', f: {}, done: [] }, orders: [], sold: [], stat: { mined: 0, melted: 0, cut: 0, made: 0, sold: 0, earned: 0, best: 0 }, tut: {}, folk: {}, trin: {}, sq: {}, ev: { seen: [], next: 3 }, fash: null, cup: null, shops: {}, mineSeed: 3, seen: {}, pos: null, id: 1 };
}
const KEY = 'precious.save.'; export const slots = { store: null };
try { localStorage.setItem('precious.t', '1'); localStorage.removeItem('precious.t'); slots.store = localStorage; } catch { slots.store = null; }
let mem = {}; export const load = n => { try { const t = mem[n] || (slots.store ? slots.store.getItem(KEY + n) : null); if (!t) return null; const s = JSON.parse(t); return s && s.v === 1 ? s : null; } catch { return null; } };
export function save(n = 'auto') { if (!S) return; S.when = Date.now(); const t = JSON.stringify(S); try { if (slots.store) { slots.store.setItem(KEY + n, t); delete mem[n]; } else mem[n] = t; } catch { mem[n] = t; } save.cloud?.(n, t); }
export function putRaw(n, t) { try { if (slots.store) slots.store.setItem(KEY + n, t); else mem[n] = t; } catch { mem[n] = t; } }
export function erase(n) { try { slots.store?.removeItem(KEY + n); } catch { } delete mem[n]; }
export function start(s) { const f = fresh(); S = s ? { ...f, ...s, up: { ...f.up, ...s.up }, st: { ...f.st, ...s.st }, rep: { ...f.rep, ...s.rep }, own: { ...f.own, ...s.own }, stat: { ...f.stat, ...s.stat }, melee: typeof s.melee === 'object' ? s.melee : {}, ore: { ...ores(), ...s.ore }, bag: { gems: s.bag?.gems || [], ore: { ...ores(), ...s.bag?.ore } } } : f; if (s && !s.folk) befriend(); if (s && s.up?.wheel === undefined && S.permit >= 2) S.up.wheel = 1; { const q = S.q.f, know = c => { if (!S.cuts.includes(c)) S.cuts.push(c); }; if (q.pendant) know('oval'); if ([0, 1, 2, 3, 4].every(i => q['page' + i])) know('star'); } changed('load'); return S; }

// ---------- friends ----------
// How well somebody knows you: points, and the level you have reached with them. Levels come one at a time, each with something to say (folk.js).
export const TIER = [0, 15, 50, 110, 200], TIERN = ['A stranger', 'An acquaintance', 'A friend', 'A good friend', 'Like family'], lvOf = k => S?.folk?.[k]?.lv || 0;
function befriend() { const q = S.q.f, P = { josse: (q.askband ? 6 : 0) + (q.band ? 24 : 0), hesper: S.debt <= 0 ? 12 : 0, corwin: S.own.bench ? 10 : 0, bram: q.bram ? 8 : 0, tamsin: (S.own.stall ? 8 : 0) + Object.keys(S.civic).length * 8, perpetua: q.pendant ? 34 : 0, ysolde: q.master ? 34 : 0, voss: q.voss ? 14 : 0, wick: S.own.stall ? 8 : 0 }; for (const k in P) if (P[k]) S.folk[k] = { p: P[k], lv: 0, met: 1 }; } // a game from before there were friendships: remember what you already did for people
const OFF = { bram: [1, .9], corwin: [1, 1, .9, .8], ysolde: [1, 1, .9, .8], tamsin: [1, 1, 1, .85], nettie: [1, .8] }; export const deal = (who, c) => { const L = OFF[who]; return Math.round(c * (L ? L[Math.min(L.length - 1, lvOf(who))] : 1)); };
export const permitCost = i => Math.round(PERMIT[i] * (lvOf('voss') > 1 ? .5 : 1)), shutAt = () => 20 + (S.civic.lamps ? 2 : 0) + (lvOf('josse') > 1 ? 1 : 0), houseCut = () => lvOf('gaunt') > 0 ? .05 : .08, grainK = () => lvOf('hesper') > 2 ? 1.12 : 1.28;
// What everybody wants this week: one kind of piece, one metal or one gem.
const FT = { kind: (it, k) => DESIGNS[it.design].kind === k, gem: (it, k) => !!it.gems?.length && it.gems.every(g => g.gem === k), metal: (it, k) => (it.comp[k] || 0) >= .5 }; export const inFash = (it, f = S.fash) => !!f && FT[f.t](it, f.k), fashK = it => inFash(it) ? (lvOf('florian') > 1 ? 1.3 : 1.2) : 1;

export const upv = k => UP[k].lv[S.up[k]].v, upk = k => UP[k].lv[S.up[k]];
export const cap = k => STORE[k].lv[S.st[k]].v;
export const used = k => k === 'coin' ? Math.min(S.money, cap('coin')) : k === 'ingot' ? S.ingots.length : k === 'ore' ? MK.reduce((a, m) => a + S.ore[m], 0) : k === 'gem' ? S.rough.length + S.stones.length : S.items.length;
export const held = () => Math.max(0, Math.floor(S.money - cap('coin'))); // coin kept at the Assay House
export const room = k => cap(k) - used(k);
export function pay(n) { if (S.money + 1e-6 < n) return false; S.money = Math.round(S.money - n); changed('money'); return true; }
export function earn(n, why) { S.money = Math.round(S.money + n); if (why !== 'loan') S.stat.earned += Math.round(n); changed('money'); }
export const bagUsed = () => MK.reduce((a, m) => a + S.bag.ore[m], 0) + S.bag.gems.length * 6;
// unload the mine bag into the workshop, as far as there is room. Returns what is left behind in the bag.
export function unload() { const got = { ore: {}, gems: 0 }; let r = room('ore'); for (const m of ['dk', 'eg', 'ms', 'pt', 'au', 'ag', 'cu']) { const g = Math.min(S.bag.ore[m], Math.max(0, r)); if (g > 0) { S.ore[m] += g; S.bag.ore[m] -= g; r -= g; got.ore[m] = g; if (DEEP.includes(m) && !S.seen['m_' + m]) { S.seen['m_' + m] = 1; got.first = m; } } } while (S.bag.gems.length && room('gem') > 0) { S.rough.push(S.bag.gems.shift()); got.gems++; } changed('stock'); return got; }

// ---------- values ----------
export const metalValue = (comp, g) => { let v = 0; for (const m of MK) v += (comp[m] || 0) * METALS[m].price; return v * g; };
// Raw rock is the poorest way to sell anything, and the rarer the metal the smaller the share of its price, so a bigger bag never beats the bench.
export const RAW = { cu: .3, ag: .3, au: .13, pt: .11, ms: .085, eg: .06, dk: .045 }, WORK = 2.4, oreValue = (k, g) => METALS[k].price * g * RAW[k];
// How much an intricate piece lifts the stones and metal in it. A plain ring: nothing. A tiara: more than half again. A crown: nearly double.
export const lift = d => 1 + .2 * Math.log2(Math.max(1, DESIGNS[d].base / 40));
export const barValue = b => MK.reduce((a, m) => a + oreValue(m, (b.comp[m] || 0) * b.mass), 0) * (1.6 + .5 * b.q);
export const MELEE = 1.6;
export const stonesValue = it => (it.gems || []).reduce((a, g) => a + gemValue(g), 0);
// Small stones are off-cuts from the wheel. Set, each is worth about three times what Hesper pays for it loose, and a ring of them round a large stone lifts that stone by up to a quarter.
export function priceParts(it) { // what a finished piece is worth, and why: stones and metal at their own value, moved up or down by the workmanship, plus the work itself
  const D = DESIGNS[it.design], al = alloy(it.comp), k = (.4 + 1.35 * Math.pow(clamp(it.q), 1.7)) * skipCost(it), match = DESIGNS[it.design].kind === 'Earrings' && it.gems?.length === 2 && it.gems[0].gem === it.gems[1].gem ? 1.2 : 1;
  const up = lift(it.design), rare = Math.pow(Math.max(1, metalValue(it.comp, 1) / 4.2), .45), ns = it.melee && !(it.skip || []).includes('melee') ? meleeSlots(it.design) : 0, stones = Math.round(stonesValue(it) * (.5 + .95 * k) * match * up * (1 + Math.min(.25, ns * .015)) + ns * Math.max(3.2, GEMS[it.melee]?.price * .16 || 0) * k * up), metal = Math.round(metalValue(it.comp, D.mass) * (.6 + .55 * k) * up), work = Math.max(1, Math.round(D.base * WORK * rare * (.5 + .5 * al.grade / 2) * (it.pat ? 1.18 : 1) * (lvOf('ysolde') > 2 ? 1.08 : 1) * k)); if (it.won) return { stones: Math.round(stones * 1.12), metal: Math.round(metal * 1.12), work: Math.round(work * 1.12), total: Math.max(3, Math.round((stones + metal + work) * 1.12)) }; return { stones, metal, work, total: Math.max(3, stones + metal + work) };
}
export const itemValue = it => priceParts(it).total; // fair price of a finished piece
export const itemName = it => { const D = DESIGNS[it.design], al = alloy(it.comp), g = it.gems?.length ? [...new Set(it.gems.map(x => GEMS[x.gem].name))] : []; const a = al.name.split(',')[0]; return (g.length === 1 ? g[0] + ' ' : g.length > 1 ? 'Jewelled ' : a + ' ') + (g.length ? D.name.toLowerCase() : D.name.toLowerCase()); };
export const stoneName = s => `${s.ct.toFixed(2)} ct ${GEMS[s.gem].name.toLowerCase()}`;
// Cuts are learned, not all bought. Returns why you cannot learn one yet, or '' when the Guild will teach it.
export const cutLock = c => ({ asscher: S.stat.cut >= 3 ? '' : `Cut three stones of your own first. ${Math.min(3, S.stat.cut)} of 3 done.`, doublerose: 'Nobody teaches this one. Cut enough rose cuts, and you might see it for yourself.', euro: 'The Guild shows it only to people who have won the Goldsmiths\u2019 Cup.', penta: 'Nobody has seen this one in daylight.', ...(CUTS[c].need ? { [c]: S.stat.cut >= CUTS[c].need ? '' : `Cut ${CUTS[c].need} stones of your own first. ${S.stat.cut} of ${CUTS[c].need} done.` } : {}), brilliant: S.own.shop ? '' : 'Taught only to people who keep a shop on Guild Row.', oval: 'Somebody on Guild Row still has Thale\u2019s drawing of this one.', star: 'No living cutter knows this one.', perpetua: 'Dame Perpetua has worn one for sixty years. She would only explain it to a friend.', odile: c === 'pear' ? 'Odile Brandt, on Guild Row, used to teach this one.' : 'Odile Brandt invented it. She has never shown it to anybody.', tobit: 'It means a little boat. Tobit Gull at the lighthouse has a drawing.', soraya: 'Cut in ports a long way from here. Captain Venn has seen it done.', linnet: 'Only ever cut for the royal house.' })[CUTS[c].friend || c] || '';
export const roughValue = s => gemValue({ ...s, cut: null });

// ---------- people who buy ----------
export const BUYERS = CUSTOMERS;
const words = it => { const D = DESIGNS[it.design]; return ['k:' + D.kind, 'd:' + it.design, ...MK.filter(m => (it.comp[m] || 0) >= .5).map(m => 'm:' + m), ...(it.gems || []).map(g => 'g:' + g.gem), ...(it.gems?.length ? [] : ['plain']), ...(it.q >= .85 ? ['fine'] : [])]; };
export const suits = (it, like) => words(it).some(w => like.includes(w)); // is this the sort of thing they were looking for?
export const payers = (v, where) => { const ren = S.rep.renown; return BUYERS.filter(b => b.max * (where === 'shop' ? 2.7 : lvOf('tamsin') > 1 ? 1.9 : 1.5) * (1 + ren / 120) > v * .8 && (!b.at || b.at === where) && !(b.floor && v < b.max * b.floor) && (b.max < 700 || ren > 14 || where === 'shop')); }; // who could afford it there
let lately = []; // no two customers alike in a row
export function buyerFor(items, r, where) { // someone walks up and wants one of these
  if (!items.length) return null; const ren = S.rep.renown, night = S.hour >= 18; for (let i = 0; i < 14; i++) {
    const it = items[Math.floor(r() * items.length)], v = Math.round(itemValue(it) * fashK(it)), B = payers(v, where).filter(b => (!b.night || night) && (b.ren || 0) <= ren + (where === 'shop' ? 10 : 0) && (b.way !== 'small' || v < b.max * 2.6) && !(b.way === 'gift' && items.length < 2)), F = B.filter(b => !lately.includes(b.n)), P = F.length ? F : B; if (!P.length) continue;
    const W = P.map(b => (suits(it, b.like) ? 2.6 : 1) * (b.max > 700 && ren > 30 ? 1.3 : 1)); let k = r() * W.reduce((a, w) => a + w, 0), j = 0; while (j < P.length - 1 && (k -= W[j]) > 0) j++; const b = P[j], hit = suits(it, b.like); lately = [b.n, ...lately].slice(0, 9);
    const w = b.way, top = v * b.p * (hit ? 1.1 : 1) * (1.0 + r() * .28) * (w === 'soft' ? 1.12 : w === 'hard' ? .94 : 1) * (1 + Math.min(.35, ren / 300)), open = w === 'soft' ? .7 + r() * .12 : w === 'hard' ? .5 + r() * .1 : w === 'quick' ? .84 + r() * .08 : .62 + r() * .14; return { b, it, v, hit, top: Math.round(top), offer: Math.round(top * open), tries: 0 };
  } return null;
}const ORDER = [ // what people ask for by name, and when you could make it
  { n: 'silver', c: { ag: 1 }, ok: () => 1, is: c => (c.ag || 0) >= .8 }, { n: 'yellow gold', c: { au: .75, cu: .25 }, ok: () => 1, is: c => (c.au || 0) >= .5 && (c.pt || 0) < .1 && !c.eg && !c.dk && !c.ms }, { n: 'platinum', c: { pt: 1 }, ok: () => S.up.furnace > 0, is: c => (c.pt || 0) >= .8 },
  { n: 'moonsilver', c: { ms: 1 }, ok: () => S.up.furnace > 0 && known('ms'), is: c => (c.ms || 0) >= .8 }, { n: 'embergold', c: { eg: 1 }, ok: () => S.up.furnace > 1 && S.up.torch > 0 && known('eg'), is: c => (c.eg || 0) >= .8 }, { n: 'nightsteel', c: { dk: 1 }, ok: () => S.up.furnace > 2 && S.up.torch > 0 && known('dk'), is: c => (c.dk || 0) >= .8 },
];
export function commission(r, fk) { // a named order on the board
  const D = Object.values(DESIGNS).filter(d => S.designs.includes(d.id) && d.kind !== 'Crown' && !lacks(d.id)), d = D[Math.floor(r() * D.length)], tier = Math.min(S.permit + 1, S.own.lap ? upv('wheel') : 2), G = Object.keys(GEMS).filter(k => GEMS[k].tier <= tier && GEMS[k].tier >= tier - 3), M = ORDER.filter(m => m.ok()), m = M[Math.floor(r() * M.length)], n = mainSlots(d.id), gem = n ? G[Math.floor(r() * G.length)] : null, q = clamp(.45 + S.rep.renown / 160 + r() * .2, .4, .85), names = ['Orla Fenwick', 'Tobias Crane', 'Madam Ferrante', 'Captain Ruiz', 'Ines Calloway', 'Old Pettibone', 'Sister Agathe', 'Lord Harrowgate', 'Wilhelmina Sands', 'Dario Vance', 'Hedda Vane', 'Rufus Marl', 'Beatrix Lund', 'Cosimo Fell', 'Mrs Oake', 'Anselm Pray', 'Lettice Crowe', 'Doctor Hale', 'Jonas Quarry', 'Philippa Dunn'];
  const each = gem ? GEMS[gem].price * Math.pow(2.2, 1.35) * (1 + (n - 1) * .7) : 0, base = metalValue(m.c, d.mass) * lift(d.id) + d.base * WORK * Math.pow(Math.max(1, metalValue(m.c, 1) / 4.2), .45) * 1.4 + each * 1.7 * lift(d.id);
  const pal = !fk && lvOf('voss') > 2 && r() < .2, k = (pal ? 1.5 : 1) * (lvOf('perpetua') > 2 ? 1.15 : 1); return { id: S.id++, who: fk ? fk.n : pal ? 'The palace' : names[Math.floor(r() * names.length)], ...(fk ? { fk: fk.k } : {}), design: d.id, metal: m.n, gem, q: Math.round(q * 100) / 100, stone: Math.round(each * 1.4), pay: Math.round(base * k * (1.1 + r() * .35) * (.75 + .75 * q)), due: S.day + 4 + Math.floor(r() * 4) + (lvOf('agathe') > 2 ? 2 : 0) };
}
export const fits = (o, it) => it.design === o.design && (ORDER.find(m => m.n === o.metal) || ORDER[1]).is(it.comp) && (!o.gem || it.gems?.every(g => g.gem === o.gem)) && it.q >= o.q - .005;
export const rng = (k = 0) => RNG(S.day * 7919 + k * 131 + 17);
export { METALS, MK, DEEP, alloy, GEMS, CUTS, gemValue, DESIGNS };
