// The engine room, the rules: steam and coal, what each machine can do, what you have taught it, and who buys what comes out.
// A machine only ever copies what you can already do by hand, and it stops at about 75. It works while you are up and about, one hour of the clock at a time (hour(), from game.js).
// The room is in engineroom.js, the machines in machines.js, the windows and Philo Sprake in works2.js, the parts you forge for them in parts.js.
// Under it is the cellar (cellar.js, machines2.js), with a drop hammer for the smithy, and a brass mill and an assembler for the clock workshop.
// The machines for wood stand in the shed next to the joinery (sawshed.js, shedwork.js). They have a small engine of their own, which burns shavings and off-cuts instead of coal.
import { BLENDS } from './blends.js'; import { prem9, S, DESIGNS, GEMS, ORDER, blends, castBy, skimmed, alloy, itemValue, upv, hardOf, room, changed, earn, lvOf, shutAt, wanted, known, roughValue, gemValue } from './state.js';
import { clamp } from './core.js';
import { fitCut, colourOf } from './gems.js';
import { mainSlots } from './designs.js';
import { hardness } from './arms.js';
import { brassFor, dialOf, handsOf, DIALS, SHAPES } from './clocks.js';
import * as Sw from './spellwork.js'; import { sk, gain, XP } from './skills.js';
import * as H from './herbs.js';
import { CASE } from './joins.js';
import { WOOD, WK, PERLOG, logs, logQ, takeLogs, addBoards, boards, dry as dryOf, useBoards, allBoards, room as rackMax, kiln, woodN } from './timber.js';

export const ROOMC = 60000, CELLC = 60000, SHEDC = 30000; // what the engine room, the cellar and the saw shed cost
// steam: how much of the boiler it takes. need: the parts you have to forge for it. h: hours for one bar, one stone, one ring. at: where it stands, if that is not the engine room
export const MACH = {
  pour: { n: 'The pourer', it: 'bars', steam: 1, cost: 30000, need: { bend: 1, cog: 1 }, h: [2, 1.2], slots: [1, 2], up: { cost: 60000, need: { bend: 1 }, hard: 1.15 }, d: 'It melts ore and pours it into bars, one after another, for as long as there is ore in the bins.', d2: 'Bars twice as heavy, poured nearly twice as fast, and room for one more card.' },
  till: { n: 'The gardener', it: 'sprigs', steam: 1, cost: 70000, need: { cog: 2, rod: 1 }, h: [.5, .2], slots: [0, 0], up: { cost: 90000, need: { cog: 2 }, hard: 1.15 }, d: 'It runs up and down between the beds on a brass rail. It waters, it weeds, it picks what is ripe, and it puts the same thing in again.', d2: 'It gets round the whole garden in half the time, and loses fewer seeds.' },
  lap: { n: 'The cutter', it: 'stones', steam: 2, cost: 180000, need: { cog: 2, rod: 1 }, h: [.8, .45], slots: [2, 4], up: { cost: 240000, need: { cog: 1, rod: 1 }, hard: 1.45 }, d: 'It cuts the small stones that pile up in the case. It leaves out any stone that somebody has ordered.', d2: 'It takes stones up to four and a half carats, works nearly twice as fast, and has room for two more cards.' },
  press: { n: 'The press', it: 'pieces', steam: 2, cost: 380000, need: { bend: 1, cog: 1, rod: 2 }, h: [.5, .28], slots: [2, 4], up: { cost: 420000, need: { bend: 1, rod: 1 }, hard: 1.45 }, d: 'It stamps out plain rings and studs from bars, and sets them with stones from the cutter. They go out on the tray in your shop.', d2: 'It works nearly twice as fast, has room for two more cards, and can make drops, pendants and rings with two stones.' },
  drop: { n: 'The drop hammer', it: 'arms', at: 'cellar', steam: 2, cost: 140000, need: { bend: 1, rod: 2 }, h: [2.4, 1.4], slots: [2, 4], up: { cost: 200000, need: { cog: 1, rod: 1 }, hard: 1.45 }, d: 'It lifts a quarter of a ton of iron and lets it fall. It makes plain arms from bars of iron and bronze, and the city watch and the mining crews buy them.', d2: 'It strikes nearly twice as fast, has room for two more cards, takes blue steel as well, and can make swords, greaves and round shields.' },
  mill: { n: 'The brass mill', it: 'sheets', at: 'cellar', steam: 1, cost: 50000, need: { bend: 1, cog: 1 }, h: [1.5, .8], slots: [1, 1], up: { cost: 80000, need: { cog: 1 }, hard: 1.15 }, d: 'It melts copper and calamine together and rolls the brass into sheets, one after another. The assembler works with them, and so can you.', d2: 'It rolls nearly twice as fast, and the sheets are three points better.' },
  asm: { n: 'The assembler', it: 'clocks', at: 'cellar', steam: 2, cost: 200000, need: { cog: 3, rod: 1 }, h: [3, 1.8], slots: [2, 4], up: { cost: 280000, need: { cog: 2 }, hard: 1.45 }, d: 'It cuts the wheels, puts them on their arbors and closes the case. It makes plain clocks from bars and from the brass of the mill. Henrike sells them in her window.', d2: 'It works nearly twice as fast, has room for two more cards, and can make carriage clocks, mantel clocks and cuckoo clocks.' },
  rip: { n: 'The frame saw', it: 'boards', at: 'sawshed', steam: 0, cost: 30000, need: { cog: 1, rod: 1 }, h: [1.2, .7], slots: [1, 1], up: { cost: 45000, need: { rod: 1 }, hard: 1.15 }, d: 'Four blades in a frame that goes up and down. It takes logs from the yard, one after another, and turns them into boards.', d2: 'It saws nearly twice as fast, the boards are three points better, and it can take the hardest kinds of wood.' },
  dry: { n: 'The drying stove', it: 'loads', at: 'sawshed', steam: 0, cost: 24000, need: { bend: 1 }, h: [2.5, 1.4], slots: [0, 0], up: { cost: 40000, need: { bend: 1 }, hard: 1.15 }, d: 'A tight iron cupboard with warm air going round in it. Damp boards go in, and a few hours later they are dry.', d2: 'It takes twice as many boards at a time, and is done in half the time.' },
  spin: { n: 'The copying lathe', it: 'pieces', at: 'sawshed', steam: 0, cost: 38000, need: { cog: 2, rod: 1 }, h: [1.05, .65], slots: [2, 4], up: { cost: 60000, need: { cog: 1, rod: 1 }, hard: 1.45 }, d: 'A steel finger feels its way along a pattern, and a blade does the same thing to a piece of wood. It makes plain bowls, stools and pepper mills. Anselm sells them from a table by the gate, and the better the wood, the more people pay.', d2: 'It works nearly twice as fast, has room for two more cards, and can make candlesticks, lidded cups and walking sticks.' },
}, isWood = k => atOf(k) === 'sawshed', IDS = Object.keys(MACH), atOf = k => MACH[k].at || 'engine', idsAt = r => IDS.filter(k => atOf(k) === r);
// A machine that another file brings along (pressglass.js). hot9.lit(): is the furnace of the glassworks burning? That is what drives the one in there
export const pg = {}, hot9 = { lit: () => false }, isHot = k => atOf(k) === 'glassworks';
export function addMachine(k, M, o) { MACH[k] = M; IDS.push(k); could[k] = o.could; best[k] = o.best; QK[k] = o.qual; JOB[k] = o.job; Object.assign(FITS, o.fits); OUT[o.out[0]] = o.out[1]; OUTS.push(o.out[0]); GONE[o.out[0]] = o.out[2]; }
// Things that Philo can fit to a machine, two for each of them. The second one only goes on a Mark II.
export const FITS = {
  lid: { k: 'pour', n: 'A lid for the crucible', cost: 50000, d: 'The heat stays in, so the pourer burns only half as much coal.' },
  ladle: { k: 'pour', n: 'A second ladle', cost: 120000, two: 1, need: { rod: 1 }, d: 'When two of its cards have enough ore, it pours a bar of each at the same time.' },
  can: { k: 'till', n: 'A bigger watering can', cost: 60000, d: 'Whatever it waters stays wet twice as long.' },
  pouch: { k: 'till', n: 'A pouch for seeds', cost: 90000, two: 1, d: 'It fills the empty beds as well, with whichever seed you have the most of.' },
  dust: { k: 'lap', n: 'A dust jar', cost: 120000, d: 'What it grinds off a stone is not lost any more. It goes on your shelf as crushed stone.' },
  chips: { k: 'lap', n: 'A box for the chips', cost: 240000, two: 1, need: { rod: 1 }, d: 'It keeps the off-cuts, the way that you do yourself: tiny stones for halos and pav\u00e9.' },
  chute: { k: 'press', n: 'A scrap chute', cost: 160000, d: 'When the tray is full, the cheapest piece on it is melted down again to make room for a better one.' },
  dies: { k: 'press', n: 'Engraved dies', cost: 280000, two: 1, need: { cog: 1 }, d: 'No two pieces look quite the same. People take twice as long to tire of them, so the price falls half as fast.' },
  block: { k: 'drop', n: 'Blocks for roughing out', cost: 130000, need: { bend: 1 }, d: 'Twice a day, the hammer can do the first step of a piece of your own. You start at the forge with hardening, and the forging counts as 75.' },
  mark: { k: 'drop', n: 'The mark of the watch', cost: 220000, two: 1, need: { rod: 1 }, d: 'Every piece is tested and gets a stamp. The watch takes two more of them every day.' },
  hood: { k: 'mill', n: 'A hood over the crucible', cost: 50000, d: 'Less of the zinc goes up the chimney, so the mill needs a third less calamine.' },
  filings: { k: 'mill', n: 'A box for the filings', cost: 100000, two: 1, d: 'Whatever falls under the rollers goes back into the pot. Every fifth sheet costs nothing.' },
  head: { k: 'asm', n: 'A cutting head', cost: 150000, need: { cog: 1 }, d: 'Twice a day, the assembler can cut the wheels for a clock of your own. You start at the bench with the arbors, and the wheels count as 75.' },
  paint: { k: 'asm', n: 'Painted dials', cost: 240000, two: 1, d: 'The clocks have all kinds of faces and hands. One more of them sells every day, and the price falls half as fast.' },
  blade: { k: 'rip', n: 'Thinner blades', cost: 35000, d: 'Less of the wood turns into sawdust. Every second log gives one board more.' },
  sort: { k: 'rip', n: 'A second pair of rollers', cost: 55000, two: 1, need: { rod: 1 }, d: 'The log can\u2019t wander any more while it is being sawn. The boards are five points better.' },
  fan: { k: 'dry', n: 'A fan', cost: 25000, need: { cog: 1 }, d: 'The air goes round faster, and the boards are dry in two thirds of the time.' },
  vent: { k: 'dry', n: 'Flaps for the damp air', cost: 45000, two: 1, d: 'The boards dry evenly and hardly warp. They come out three points better than they went in.' },
  sand: { k: 'spin', n: 'A sanding belt', cost: 35000, need: { cog: 1 }, d: 'Whatever it makes is judged five points better.' },
  dye: { k: 'spin', n: 'Three tubs of stain', cost: 60000, two: 1, d: 'The things come in different colours. Three more of them sell every day, and the price falls half as fast.' },
};
// The boiler: how much steam it makes, and how much coal its bunker holds
export const BOIL = [null, { n: 'The old boiler', steam: 2, coal: 80 }, { n: 'A second drum', steam: 4, coal: 160, cost: 90000, need: { bend: 1, rod: 1 }, hard: 1.15, d: 'Twice as much steam, and a bigger bunker.' }, { n: 'The high-pressure boiler', steam: 5, coal: 300, cost: 280000, need: { bend: 2 }, hard: 1.45, d: 'It makes half as much steam again. Philo has marked the safe limit on the dial.' }, { n: 'A second boiler', steam: 8, coal: 480, cost: 320000, need: { bend: 2, rod: 1 }, hard: 1.45, at: 'cellar', d: 'It stands in the cellar and helps the one upstairs. Three more measures of steam, and a bunker of its own.' }];
export const boilNext = () => { const B = BOIL[eng().b + 1]; return B && (!B.at || S.own[B.at]) ? B : null; };
export const EXTRA = { stoke: { n: 'A standing order for coal', cost: 50000, d: 'A cart comes every morning and fills the bunker and the oil can. You still pay for what they hold.' }, glass: { n: 'A glass case for the tray', cost: 160000, d: 'It holds twice as much, twelve more pieces sell every day, and people pay a little more for things that they have to ask to see.' } };
const COALC = 40, OILC = 300, OILH = 40, OILMAX = 5; // one unit of coal is one unit of steam for an hour; a can of oil keeps one machine going for forty

// ---------- what you have ----------
export const eng = () => { const E = S.eng ||= { b: 1, coal: 0, oil: 0, m: {}, parts: [], dr: {}, card: { pour: {}, lap: {}, press: {} }, tray: [], n: {}, x: {}, q: 0, up: 0, sold: { d: 0, n: 0, v: 0, k: {} }, last: null }; if (!E.crate) { E.crate = []; E.shelf = []; E.brass = { n: 0, q: 0 }; E.so = {}; Object.assign(E.card, { drop: {}, mill: {}, asm: {} }); } if (!E.turn) { E.turn = []; E.chip = 0; Object.assign(E.card, { rip: {}, spin: {} }); } if (!E.gcr) { E.gcr = []; E.card.glp = {}; } return E; };
// The little engine in the shed burns what is left over. Sawing gives more than the saw needs, and a log on the fire helps when there is nothing else
export const CHIPS = 60, LOGCHIP = 12, addChips = n => { const E = eng(); E.chip = clamp(E.chip + n, 0, CHIPS); }, burnW = () => sk('both37') ? .5 : 1, feedLog = () => { const k = WK.filter(q => logs(q)).sort((a, b) => WOOD[a].v - WOOD[b].v)[0]; if (!k || eng().chip > CHIPS - 4) return ''; takeLogs(k, 1); addChips(LOGCHIP); changed('stock'); changed('engine'); return k; }, cheapLog = () => WK.filter(q => logs(q)).sort((a, b) => WOOD[a].v - WOOD[b].v)[0] || '';
const cold = k => isWood(k) ? eng().chip <= 0 : isHot(k) ? !hot9.lit() : eng().coal <= 0;
export const own = () => !!S.own.engine, mc = k => eng().m[k], lvOfM = k => (mc(k)?.lv || 1) - 1, lit = () => !!eng().fire;
export const steamMax = () => BOIL[eng().b].steam + sk('gcap'), steamWith = L => L.reduce((a, k) => a + MACH[k].steam, 0) - (sk('hlean') && L.some(k => atOf(k) === 'cellar') ? 1 : 0), steamOn = () => IDS.filter(k => mc(k)?.on), steamUsed = () => steamWith(steamOn()), steamFor = k => steamWith([...steamOn().filter(q => q !== k), k]) /* with this one running as well */, coalMax = () => BOIL[eng().b].coal, oilMax = OILH * OILMAX;
export const has = f => { const F = FITS[f]; return mc(F.k)?.f?.includes(f) ? 1 : 0; }, fitsOf = k => Object.keys(FITS).filter(f => FITS[f].k === k), burnOf = k => MACH[k].steam * burn() * (k === 'pour' && has('lid') ? .5 : 1) * (atOf(k) === 'cellar' ? 1 - .12 * sk('hcoal') : 1) * (Sw.lasts('coal') ? .5 : 1), burnAll = () => IDS.reduce((a, k) => a + (mc(k)?.on ? burnOf(k) : 0), 0);
export const price = c => lvOf('philo') > 0 ? Math.round(c * .9 / 100) * 100 : c;
const free = () => lvOf('philo') > 3; // like family: he stokes it himself, out of his own pocket
export const fuel = () => { const E = eng(), c = Math.max(0, Math.ceil(coalMax() - E.coal)), o = Math.max(0, Math.ceil((oilMax - E.oil) / OILH - .05)); return { coal: c, oil: o, cost: free() ? 0 : c * COALC + o * OILC }; };
// Coal that you dig yourself comes up with the cart. What does not fit in the bunker lies in the yard, up to twice as much again, and is shovelled in when there is room.
export const heapMax = () => coalMax() * 2, shovel = () => { const E = eng(), n = Math.min(E.heap || 0, coalMax() - E.coal); if (n > 0) { E.heap -= n; E.coal += n; } };
export function addCoal(n) { const E = eng(); if ((E.heap || 0) >= heapMax()) return false; E.heap = (E.heap || 0) + n; E.dug = (E.dug || 0) + n; shovel(); return true; }
export function fill() { const E = eng(), f = fuel(); if (S.money < f.cost) return false; S.money = Math.round(S.money - f.cost); E.coal = coalMax(); E.oil = oilMax; changed('money'); changed('engine'); return true; }
export const burn = () => (1 - .12 * sk('gfeed')) * (lvOf('philo') > 1 ? .75 : 1); // coal for each unit of steam, an hour

// ---------- parts from the forge ----------
export const partHard = p => hardness(p.comp) , partsOf = (d, hard = 0) => eng().parts.filter(p => p.d === d && partHard(p) >= hard - .001).sort((a, b) => b.q - a.q);
export const missing = (need, hard = 0) => Object.entries(need).filter(([d, n]) => partsOf(d, hard).length < n).map(([d, n]) => [d, n - partsOf(d, hard).length]);
function spend(need, hard) { const E = eng(), L = []; for (const d in need) L.push(...partsOf(d, hard).slice(0, need[d])); E.parts = E.parts.filter(p => !L.includes(p)); return L.reduce((a, p) => a + p.q, 0) / (L.length || 1); }
export const fit = d => { const L = partsOf(d), p = L[L.length - 1]; eng().parts = eng().parts.filter(q => q !== p); return p; }; // fit: the plainest one goes
export const canBuild = k => !mc(k) && !!eng().dr[k];
export function build(k) { const M = MACH[k], c = price(M.cost); if (!canBuild(k) || missing(M.need).length || S.money < c) return false; S.money -= c; eng().m[k] = { lv: 1, on: 0, tr: spend(M.need, 0), p: 0, pace: 1, c: [] }; changed('money'); changed('engine'); return true; }
export function upgrade(k) { const m = mc(k), U = MACH[k].up, c = price(U.cost); if (!m || m.lv > 1 || missing(U.need, U.hard).length || S.money < c) return false; S.money -= c; m.tr = Math.max(m.tr, (m.tr + spend(U.need, U.hard)) / 2); m.lv = 2; changed('money'); changed('engine'); return true; }
export function addFit(f) { const F = FITS[f], m = mc(F.k), c = price(F.cost); if (!m || has(f) || (F.two && m.lv < 2) || missing(F.need || {}, F.hard).length || S.money < c) return false; S.money -= c; if (F.need) spend(F.need, F.hard); (m.f ||= []).push(f); changed('money'); changed('engine'); return true; }
export function boiler() { const E = eng(), B = boilNext(), c = price(B?.cost || 0); if (!B || missing(B.need, B.hard).length || S.money < c) return false; S.money -= c; spend(B.need, B.hard); E.b++; changed('money'); changed('engine'); return true; }
export function extra(k) { const c = price(EXTRA[k].cost); if (eng().x[k] || S.money < c) return false; S.money -= c; eng().x[k] = 1; changed('money'); changed('engine'); return true; }

// ---------- what you have taught them ----------
// A card is punched from something that you have done well yourself. It keeps twelve points less than your best, and never more than 72.
export const CARDC = 500, CAP = .72, BEST = .8;
export const SIMPLE = ['band', 'promise', 'solitaire', 'signet', 'studs', 'hoops'], SIMPLE2 = ['drops', 'teardrop', 'lovers'];
const best = { pour: n => S.pr?.[n] || 0, lap: c => (S.cn?.[c] || 0) >= 5 ? Math.max(S.cq?.[c] || 0, 0) : 0, press: d => S.book?.[d] || 0, drop: d => S.book?.[d] || 0, mill: () => S.clk?.bq || 0, asm: d => S.book?.[d] || 0, rip: () => S.wd?.bq || 0, spin: d => S.book?.[d] || 0 };
// What the hammer and the assembler can make at all, and what only a Mark II can. IRON: what the hammer can shape
export const SPIN1 = ['wdbowl', 'wdstool', 'wdmill'], SPIN2 = ['wdsticks', 'wdcup', 'wdstaff'];
export const ARMS1 = ['seax', 'kettle', 'mittens', 'buckler', 'spear', 'axe'], ARMS2 = ['sword', 'greaves', 'round'], TICK1 = ['drum', 'lantern', 'openwatch'], TICK2 = ['carriage', 'mantel', 'cuckoo'], iron = () => ['black iron', 'bronze', ...(lvOfM('drop') ? ['blue steel'] : [])], LEAST = .6;
const could = { drop: () => [...ARMS1, ...(lvOfM('drop') ? ARMS2 : [])].filter(d => S.arms?.includes(d)), asm: () => [...TICK1, ...(lvOfM('asm') ? TICK2 : [])].filter(d => S.clocks?.includes(d)), mill: () => prem9('clock') ? ['brass'] : [], rip: () => S.own.wood ? ['boards'] : [], dry: () => [], spin: () => [...SPIN1, ...(lvOfM('spin') ? SPIN2 : [])].filter(d => S.joins?.includes(d)) };
export const recipes = () => [...ORDER.filter(o => o.n !== 'steel' && (o.n === 'blue steel' ? S.own.smithy : o.ok()) && Object.keys(o.c).every(known)), ...blends()];
export const lessons = k => (could[k] ? could[k]() : k === 'pour' ? recipes().map(o => o.n) : k === 'lap' ? S.cuts.filter(c => c !== 'heart') : [...SIMPLE, ...(lvOfM('press') ? SIMPLE2 : [])].filter(d => S.designs.includes(d))).map(id => ({ id, best: best[k](id), card: eng().card[k][id] || 0, ok: best[k](id) >= BEST - .0001 }));
export const whyNot = (k, id) => k === 'pour' ? `Pour a bar of ${id} judged ${Math.round(BEST * 100)} or better by hand first.` : k === 'lap' ? (S.cn?.[id] || 0) < 5 ? `Cut five of these by hand first. ${Math.min(5, S.cn?.[id] || 0)} of 5.` : `Cut one that is judged ${Math.round(BEST * 100)} or better.` : k === 'rip' ? `Saw logs by hand, judged ${Math.round(BEST * 100)} or better.` : k === 'mill' ? `Make a batch of brass that is judged ${Math.round(BEST * 100)} or better.` : `Make one that is judged ${Math.round(BEST * 100)} or better.`;
export const cardQ = b => Math.round(Math.min(CAP, b - .12) * 100) / 100;
export function punch(k, id) { const b = best[k](id), q = cardQ(b), E = eng(); if (b < BEST - .0001 || q <= (E.card[k][id] || 0) || S.money < CARDC) return false; S.money -= CARDC; const first = !E.card[k][id]; E.card[k][id] = q; const m = mc(k); if (first && m && m.c.length < slotsOf(k)) m.c.push(id); changed('money'); changed('engine'); return true; }
export const slotsOf = k => MACH[k].slots[lvOfM(k)] + (k === 'drop' || k === 'asm' ? sk('hslot') : k === 'mill' || k === 'rip' ? 0 : MACH[k].slots[0] ? sk('gslot') : 0);
// what you remember of your own work: called when something is finished by hand
export function learnt(kind, id, q) { const T = kind === 'pour' ? S.pr ||= {} : S.cq ||= {}; if (q > (T[id] || 0)) T[id] = Math.round(q * 1000) / 1000; }
export const nameOf = c => { const bl = alloy(c).bl; if (bl) return S.bl?.[bl] ? BLENDS[bl].n.toLowerCase() : ''; const o = ORDER.filter(o => o.n !== 'steel').find(o => { const K = new Set([...Object.keys(o.c), ...Object.keys(c)]); return [...K].every(m => Math.abs((o.c[m] || 0) - (c[m] || 0)) < .075); }); return o?.n || ''; }; // which of the named metals a bar is
// Games from before there were machines: what is lying about in the workshop shows what you can do.
export function remember() { if (S.pr && S.cq) return; const all = [...S.items, ...(S.stall || []), ...(S.shop || []), ...(S.stand || []), ...(S.armoury || []), ...(S.show || []), ...(S.gshow || []), ...Object.values(S.worn || {}).map(w => w?.it).filter(Boolean)]; S.pr ||= {}; S.cq ||= {}; for (const b of S.ingots) if (!b.mb && nameOf(b.comp)) learnt('pour', nameOf(b.comp), b.q); for (const it of all) { const n = nameOf(it.comp); if (n && it.sc?.ingot) learnt('pour', n, it.sc.ingot); for (const g of it.gems || []) if (g.cut) learnt('lap', g.cut, g.quality || 0); } for (const g of S.stones) if (!g.mm && g.cut) learnt('lap', g.cut, g.quality || 0); for (const c in S.cn || {}) if (S.cn[c] >= 10 && !(S.cq[c] >= BEST)) S.cq[c] = .82; }

// ---------- how well and how fast ----------
export const PACE = [{ n: 'Careful', d: 'Three points better, but a third slower' }, { n: 'Steady', d: 'As it was taught' }, { n: 'Flat out', d: 'Half as fast again, but ten points worse' }];
const PQ = [.03, 0, -.1], PV = [.68, 1, 1.5];
const QK = { drop: () => .02 * sk('hhot') + .06 * sk('hknow'), mill: () => .03 * (sk('hsheet') + lvOfM('mill')), asm: () => .06 * sk('hknow'), rip: () => .03 * lvOfM('rip') + .05 * has('sort'), spin: () => .05 * has('sand') };
// Down in the cellar: skills for each machine, a warm anvil, and the animals that you leave at home
export const helpers = () => Math.max(0, (S.pets?.length || 0) - (S.worn?.pet ? 1 : 0)), warmUntil = () => eng().hot || 0, warm = () => { if (own()) eng().hot = H.abs() + 2; };
const RK = k => isWood(k) ? (1 + .08 * sk('gwood')) * (k === 'dry' && has('fan') ? 1.5 : 1) : atOf(k) !== 'cellar' ? 1 : (1 + .08 * ({ drop: sk('hblow'), asm: sk('hhand') }[k] || 0)) * (k === 'drop' && sk('both27') && H.abs() < warmUntil() ? 2 : 1) * (sk('both28') ? 1 + Math.min(.15, .03 * helpers()) : 1);
export const qual = (k, c) => clamp(c + PQ[mc(k)?.pace ?? 1] + .01 * sk('gcard') + (lvOf('philo') > 2 ? .02 : 0) + (QK[k]?.() || 0)), rate = k => { const m = mc(k); return PV[k === 'till' || k === 'dry' ? 1 : m.pace] * (.88 + .24 * m.tr) * (1 + .07 * sk('gquick')) * (eng().oil > 0 ? 1 : .5) * (sk('gday') && watched() ? 4 / 3 : 1) * RK(k); }, hoursFor = k => MACH[k].h[lvOfM(k)] / rate(k);
export const visit = () => { eng().seen = H.abs(); }, watched = () => H.abs() - (eng().seen ?? -99) < 4;

// ---------- what each of them does next: a job, or the reason why there is none ----------
const oreFor = (o, g) => Math.min(g, ...Object.entries(o.c).map(([m, f]) => S.ore[m] / f)), waste = () => 1 / (.86 + .05 * sk('gpour'));
export const barG = () => Math.min(upv('mould'), lvOfM('pour') ? 240 : 120), LIMS = [5, 10, 20, 50, 9999];
// How big a stone the cutter takes: what it can hold, or less if you say so. Three carats, until you do.
export const lapMax = () => (lvOfM('lap') ? 4.5 : 3.5) + .5 * sk('gsmall'), lapLim = () => Math.min(lapMax(), mc('lap')?.max || 3), CTS = [1, 2, 3, 4, 5];
let no = {}; // stones that none of the cards is any good for, so that they are not measured again every hour
// Bars of one metal for the hammer, the lightest first, until there are g grams. It welds them together. It leaves out what is judged under 60: Sunniva insists on that.
const mine1 = (m, b) => m.all ? !b.star && !b.ps : b.mb, thin = () => sk('both29') ? .9 : 1;
function stack(m, g) { const by = {}; let bad = 0; for (const b of S.ingots) { const n = nameOf(b.comp); if (!mine1(m, b) || !iron().includes(n) || m.met && m.met !== n) continue; if (b.q < LEAST - .0005) { bad = 1; continue; } (by[n] ||= []).push(b); } for (const L of Object.values(by).sort((a, b) => b.length - a.length)) { L.sort((a, b) => a.mass - b.mass); const one = L.find(b => b.mass >= g); if (one) return { L: [one], q: one.q, comp: one.comp }; let t = 0, q = 0; const T = []; for (const b of L) { const u = Math.min(b.mass, g - t); T.push(b); q += b.q * u; t += u; if (t >= g - .05) return { L: T, q: q / t, comp: b.comp }; } } return bad ? 'The bars that it has are judged under 60, and it doesn\u2019t take those' : ''; }
const eat = (b, g) => { b.mass = Math.round((b.mass - g) * 10) / 10; if (b.mass < 2) S.ingots.splice(S.ingots.indexOf(b), 1); }, lucky = () => Math.random() < .1 * sk('hjob') ? .1 : 0, r3 = q => Math.round(clamp(q) * 1000) / 1000;
export const BRASS = { cu: 200 / 6, zn: 100 / 6 }, SHEETS = [6, 12, 24, 48], brassAt = () => { const k = 1 - .08 * sk('hroll'); return { cu: BRASS.cu * k, zn: BRASS.zn * k * (has('hood') ? 2 / 3 : 1) }; };
const JOB = {
  pour() {
    const m = mc('pour'), L = m.c.map(castBy).filter(Boolean); if (!L.length) return 'It has no card in it'; if (room('ingot') < 1) return 'There is no more room for bars'; let why = 'It is out of ore', first = null; const bar1 = (o, g) => { for (const k in o.c) S.ore[k] = Math.max(0, S.ore[k] - g * o.c[k]); const q = qual('pour', eng().card.pour[o.n]); S.ingots.push({ comp: { ...o.c }, mass: Math.round(g / waste()), q, mb: 1 }); skimmed(g); learn(XP.melt(q)); };
    for (const o of L) { const have = S.ingots.filter(b => b.mb && nameOf(b.comp) === o.n).length; if (have >= (m.lim || 10)) { why = 'You have as many bars as you asked for'; continue; } const g = oreFor(o, barG() * waste()); if (g < 40) continue; if (first || !has('ladle')) { const a = first || o; return { do() { bar1(a, oreFor(a, barG() * waste())); if (a === o) return `a bar of ${a.n}`; const g2 = oreFor(o, barG() * waste()); if (g2 < 40 || room('ingot') < 1) return `a bar of ${a.n}`; bar1(o, g2); eng().n.pour = (eng().n.pour || 0) + 1; return `a bar of ${a.n} and a bar of ${o.n}`; } }; } first = o; } if (first) return { do() { bar1(first, oreFor(first, barG() * waste())); return `a bar of ${first.n}`; } }; return why;
  },
  lap() {
    const m = mc('lap'), C = m.c.filter(c => S.cuts.includes(c)); if (!C.length) return 'It has no card in it'; const lim = lapLim(), cards = C.map(c => c + qual('lap', eng().card.lap[c])).join(); let soft = 0;
    for (const s of S.rough.filter(s => !s.heart && !s.keep && s.ct <= lim + .001 && !wanted(s.gem)).sort((a, b) => a.ct - b.ct)) { if (hardOf(s.gem) > upv('wheel')) { soft = 1; continue; } const key = s.gem + s.seed + '|' + s.ct; if (no[key] === cards) continue; let b = null, bv = roughValue(s) * 1.05; for (const c of C) { const ct = Math.max(.1, Math.round(s.ct * fitCut(s.gem, s.seed, c, s.ch).keep * 97) / 100), q = { gem: s.gem, cut: c, ct, clarity: s.clarity, quality: qual('lap', eng().card.lap[c]), col: colourOf(s), seed: s.seed, ...(s.cr ? { cr: s.cr } : {}), mm: 1 }, v = gemValue(q); if (v > bv) { bv = v; b = q; } } if (!b) { no[key] = cards; continue; }
      return { do() { S.rough.splice(S.rough.indexOf(s), 1); S.stones.push(b); if (has('dust')) S.dust[s.gem] = Math.round(((S.dust[s.gem] || 0) + Math.max(0, s.ct - b.ct)) * 10) / 10; if (has('chips')) S.melee[s.gem] = (S.melee[s.gem] || 0) + 1 + Math.floor(Math.random() * (1 + s.ct)); learn(XP.cut(b.quality, GEMS[b.gem].hard || GEMS[b.gem].tier)); return `a ${b.ct.toFixed(2)} carat ${GEMS[b.gem].name.toLowerCase()}`; } }; } return soft ? 'What is left is too hard for your wheel' : `There are no stones left of ${lim} carats or less that are worth cutting`; /* */
  },
  press() {
    const m = mc('press'), E = eng(); if (!m.c.length) return 'It has no card in it'; if (E.tray.length >= trayMax() && !(has('chute') && E.tray.length)) return 'The tray in your shop is full'; let why = 'It has no bars to work with'; const low = E.tray.length >= trayMax() ? Math.min(...E.tray.map(i => trayV(i))) * 1.05 : 0; m.i = (m.i || 0) % m.c.length;
    for (let j = 0; j < m.c.length; j++) { const d = m.c[(m.i + j) % m.c.length], D = DESIGNS[d], n = mainSlots(d), bar = S.ingots.filter(b => mine1(m, b) && b.mass >= D.mass && (!m.met || nameOf(b.comp) === m.met)).sort((a, b) => a.mass - b.mass)[0]; if (!bar) continue; const G = n ? pick(n) : []; if (!G) { why = 'It is waiting for stones from the cutter'; continue; } const make = () => ({ design: d, comp: { ...bar.comp }, gems: G, skip: [], q: Math.round((qual('press', E.card.press[d]) * .85 + bar.q * .15) * 1000) / 1000, mm: 1 }); if (low && trayV(make()) <= low) { why = 'The tray is full, and there is nothing better to put on it'; continue; }
      return { do() { const it = make(), q = it.q; it.id = S.id++; it.day = S.day; m.i = (m.i + j + 1) % m.c.length; if (!(Math.random() < .1 * sk('gsave'))) { bar.mass = Math.round((bar.mass - D.mass * 1.05) * 10) / 10; if (bar.mass < 2) S.ingots.splice(S.ingots.indexOf(bar), 1); } S.stones = S.stones.filter(s => !G.includes(s)); if (E.tray.length >= trayMax()) scrap(E.tray.reduce((a, b) => trayV(b) < trayV(a) ? b : a)); E.tray.push(it); learn(XP.make(d, q)); return `a ${D.name.toLowerCase()}`; } }; } return why;
  },
  drop() {
    const m = mc('drop'), E = eng(), C = m.c; if (!C.length) return 'It has no card in it'; if (E.crate.length >= OUT.crate.max()) return 'The crate is full'; let why = ''; m.i = (m.i || 0) % C.length;
    for (let j = 0; j < C.length; j++) { const d = C[(m.i + j) % C.length], D = DESIGNS[d], g = D.mass * thin(), T = stack(m, g); if (typeof T === 'string') { why ||= T; continue; }
      return { do() { m.i = (m.i + j + 1) % C.length; let left = g * 1.05; for (const b of T.L) { const u = Math.min(b.mass, left); left -= u; eat(b, u); } const it = { design: d, comp: { ...T.comp }, gems: [], skip: [], q: r3(qual('drop', E.card.drop[d]) * .8 + T.q * .2 + lucky()), mm: 1, id: S.id++, day: S.day }; E.crate.push(it); learn(XP.make(d, it.q)); return `a ${D.name.toLowerCase()}`; } }; } return why || `It has no bars of ${lvOfM('drop') ? 'iron, bronze or blue steel' : 'iron or bronze'} left`;
  },
  mill() {
    const m = mc('mill'), E = eng(), B = E.brass; if (!m.c.length) return 'It has no card in it'; if (B.n >= (m.lim || 12)) return 'There are as many sheets as you asked for'; const N = brassAt(), free = has('filings') && (m.fr || 0) >= 4; if (!free) { if (S.ore.cu < N.cu) return 'It is out of copper ore'; if ((S.clk?.zn || 0) < N.zn) return 'It is out of calamine'; }
    return { do() { if (free) m.fr = 0; else { S.ore.cu = Math.max(0, S.ore.cu - N.cu); S.clk.zn = Math.max(0, Math.round((S.clk.zn - N.zn) * 10) / 10); m.fr = (m.fr || 0) + 1; } const q = qual('mill', E.card.mill.brass); B.q = r3((B.n * B.q + q) / (B.n + 1)); B.n++; learn(XP.melt(q) * .3); return 'a sheet of brass'; } };
  },
  asm() {
    const m = mc('asm'), E = eng(), C = m.c; if (!C.length) return 'It has no card in it'; if (E.shelf.length >= OUT.shelf.max()) return 'The shelf is full'; let why = 'It has no bars for the cases'; m.i = (m.i || 0) % C.length;
    for (let j = 0; j < C.length; j++) { const d = C[(m.i + j) % C.length], D = DESIGNS[d], need = brassFor(d), g = D.mass * thin(), bar = S.ingots.filter(b => mine1(m, b) && b.mass >= g && (!m.met || nameOf(b.comp) === m.met)).sort((a, b) => a.mass - b.mass)[0]; if (!bar) continue; if (E.brass.n < need) { why = 'It is waiting for brass from the mill'; continue; } const box = CASE[d]?.plain || 0; if (S.money < box) { why = 'There is no money for a wooden case from the joiner'; continue; }
      return { do() { m.i = (m.i + j + 1) % C.length; if (box) { S.money -= box; changed('money'); } const bq = E.brass.q; if (!(Math.random() < .1 * sk('hsave'))) E.brass.n -= need; const it = { design: d, comp: { ...bar.comp }, gems: [], skip: [], q: r3(qual('asm', E.card.asm[d]) * .75 + bq * .15 + bar.q * .1 + lucky()), mm: 1, id: S.id++, day: S.day }; eat(bar, g * 1.05); if (has('paint')) { const any = L => L[Math.floor(Math.random() * L.length)]; if (dialOf(d)) { it.dl = any(Object.keys(DIALS)); it.ar = Math.random() < .5; } if (handsOf(d)) it.hs = any(Object.keys(SHAPES)); } E.shelf.push(it); learn(XP.make(d, it.q)); return `a ${D.name.toLowerCase()}`; } }; } return why;
  },
  till() {
    if (!H.mine()) return 'You have no garden for it to work in'; H.growOn(); const n = H.plots(); let wait = 0;
    for (let i = 0; i < n; i++) { const p = H.plot(i); if (p.k && p.g >= 1 && !H.fabled(p.k) && !H.stay(i)) return { do() { const k = p.k, was = H.seeds()[k] || 0, cap = (.62 + .06 * sk('gleaf') + .04 * lvOfM('till') - .34) / .5; p.c = Math.min(p.c || 0, (p.n || 1) * cap); const r = H.reap(i); if (!H.plot(i).k && (H.seeds()[k] || 0) > 0 && (was || (H.seeds()[k] || 0))) H.sow(i, k); if (sk('gleaf') > 1 || lvOfM('till')) { const q = H.plot(i); if (q.k) q.w = 1; } return `${r.n} sprigs of ${H.PLANT[k].n.toLowerCase()}`; }, k: i }; if (!p.k && has('pouch')) { const s = Object.entries(H.seeds()).filter(([k, n]) => H.PLANT[k] && n > 0 && !H.fabled(k) && !H.crowd(i, k)).sort((a, b) => b[1] - a[1])[0]; if (s) return { do() { H.sow(i, s[0]); return ''; }, k: i, small: 1 }; } if (H.dry(p)) return { do() { p.w = 1 + has('can'); changed('garden'); return ''; }, k: i, small: 1 }; if (p.d) return { do() { p.d = 0; changed('garden'); return ''; }, k: i, small: 1 }; if (p.k) wait = 1; }
    return wait ? 'Everything is watered and growing' : 'There is nothing planted for it to look after';
  },
};
// ---------- the shed next to the joinery ----------
export const BLIMS = [12, 24, 48, 96, 9999], ripHard = () => lvOfM('rip') ? 9 : 1.3, loadOf = () => lvOfM('dry') ? 20 : 10, CHEAP = 20; // CHEAP: up to this much a board, the lathe helps itself to any wood that there is
Object.assign(JOB, {
  rip() {
    const m = mc('rip'); if (!m.c.length) return 'It has no card in it'; const L = WK.filter(k => logs(k) && !(m.no || []).includes(k)).sort((a, b) => boards(a) - boards(b)); if (!L.length) return WK.some(k => logs(k)) ? 'There is nothing in the yard that you want it to saw' : 'There are no logs in the yard'; if (rackMax() - allBoards() < PERLOG + 1) return 'There is no more room on the racks'; let why = '';
    for (const k of L) { if (WOOD[k].hard > ripHard()) { why = 'What is left is too hard for its blades'; continue; } if (boards(k) >= (m.lim || 24)) { why = 'There are as many boards as you asked for'; continue; }
      return { do() { const q0 = logQ(k), n = PERLOG * (1 + .08 * sk('wyield')) + .5 * has('blade') + (m.fr || 0), b = Math.floor(n + 1e-6); m.fr = n - b; takeLogs(k, 1); addBoards(k, b, r3(qual('rip', eng().card.rip.boards) * .75 + q0 * .25), 1); addChips(2.4); S.stat.boards = (S.stat.boards || 0) + b; learn(XP.melt(.6) * .5); return `${b} boards of ${woodN(k).toLowerCase()}`; } }; } return why;
  },
  dry() { if (!(S.wd?.wet || []).length) return 'All the boards are dry'; return { do() { const r = kiln(loadOf(), .03 * has('vent') + .02 * sk('gstove')); eng().dryN = (eng().dryN || 0) + r.n; return `${r.n} boards of ${woodN(r.k).toLowerCase()}`; } }; },
  spin() {
    const m = mc('spin'), E = eng(), C = m.c; if (!C.length) return 'It has no card in it'; if (E.turn.length >= OUT.turn.max()) return 'The table by the gate is full'; let why = ''; m.i = (m.i || 0) % C.length;
    for (let j = 0; j < C.length; j++) { const d = C[(m.i + j) % C.length], D = DESIGNS[d], n = D.boards, k = m.met ? dryOf(m.met) >= n ? m.met : '' : WK.filter(q => WOOD[q].v <= CHEAP && dryOf(q) >= n).sort((a, b) => dryOf(b) - dryOf(a))[0]; if (!k) { why = m.met ? `It has no dry boards of ${woodN(m.met).toLowerCase()} left` : 'It has no dry boards of any cheap wood left'; continue; }
      return { do() { m.i = (m.i + j + 1) % C.length; const u = useBoards(k, n), it = { design: d, comp: { cu: .66, zn: .34 }, wd: k, fin: has('dye') ? ['oil', 'honey', 'red', 'dark'][Math.floor(Math.random() * 4)] : 'oil', gems: [], skip: [], q: r3(qual('spin', E.card.spin[d]) * .8 + u.q * .2 + lucky()), mm: 1, id: S.id++, day: S.day, sc: { finish: .6 }, ...(D.two ? { wi: 'birch' } : {}) }; addChips(1); E.turn.push(it); learn(XP.make(d, it.q)); return `a ${D.name.toLowerCase()}`; } }; } return why;
  },
});
// n stones from the cutter: the smallest ones, and all of the same kind and cut if it takes more than one
function pick(n) { const L = S.stones.filter(s => s.mm && !s.keep).sort((a, b) => a.ct - b.ct); if (n === 1) return L.length ? [L[0]] : null; const by = {}; for (const s of L) (by[s.gem + s.cut] ||= []).push(s); const T = Object.values(by).filter(a => a.length >= n).sort((a, b) => a[0].ct - b[0].ct)[0]; return T ? T.slice(0, n) : null; }
const learn = x => { const r = sk('gmate'), E = eng(); if (!r) return; if (E.xd !== S.day) { E.xd = S.day; E.xg = 0; } const g = Math.min(x * .04, 60 * r - E.xg); if (g > 0) { E.xg += g; gain(g); } }; // never more than so much in a day
export const nextJob = k => JOB[k](), status = k => { const m = mc(k); if (!m) return ''; if (isWood(k)) { if (!m.on) return 'It has no steam'; if (eng().chip <= 0) return 'The little engine has nothing left to burn'; const j = JOB[k](); return typeof j === 'string' ? j : ''; } if (isHot(k)) { if (!m.on) return 'It is standing still'; if (!hot9.lit()) return 'The furnace is cold'; const j = JOB[k](); return typeof j === 'string' ? j : ''; } if (!lit()) return 'The boiler is cold'; if (!m.on) return 'It has no steam'; if (eng().coal <= 0) return 'The fire is out. It needs coal'; const j = JOB[k](); return typeof j === 'string' ? j : ''; }, busy = k => !!mc(k)?.on && !status(k);

// ---------- time ----------
// f: how much of an hour's work gets done (less than one at night, when nobody is looking)
export function hour(f = 1, h = S.hour) {
  if (!own() || !lit() && !S.own.shed && !mc('glp')) return; const E = eng(), fire = lit(); if (f === 1) E.up = Math.min(20, (E.up || 0) + 1);
  for (const k of IDS) { const m = mc(k); if (!m?.on || cold(k) || !fire && !isWood(k) && !isHot(k)) continue; let t = f, did = 0, guard = 0; while (t > 1e-6 && guard++ < 40) { const j = JOB[k](); if (typeof j === 'string') { m.p = 0; break; } const need = hoursFor(k) * (j.small ? .4 : 1), left = Math.max(0, need - (m.p || 0)); if (left > t) { m.p = (m.p || 0) + t; did += t; t = 0; break; } did += left; t -= left; m.p = 0; const s = j.do(); if (!j.small) { E.n[k] = (E.n[k] || 0) + 1; if (s) m.did = s; } } if (did > 0) { if (isWood(k)) addChips(-did * burnW()); else if (!isHot(k)) E.coal = Math.max(0, E.coal - did * burnOf(k)); E.oil = Math.max(0, E.oil - did / (1 + .4 * sk('goil'))); m.t = (m.t || 0) + did; } }
  shovel(); if (f === 1) sell(h); changed('stock'); changed('engine');
}
// While you sleep: nothing, unless you know how to run a night shift. Never more than half as long as you were up, so that sleeping all day gets nobody anywhere.
export function night() { if (!own()) return; const E = eng(), n = Math.min(8, Math.floor((E.up || 0) / 2)); E.up = 0; if (Sw.watched()) { for (let i = 0; i < 8; i++) hour(.75); return; } if (sk('gnight')) for (let i = 0; i < n; i++) hour(.5); }

// ---------- a head start for your own work ----------
// The hammer can do the first step at the forge for you, and the assembler can cut the wheels for a clock. k: drop or asm. Returns how good it will be and how often it can still do it today, or null if it cannot do it at all.
export const START = { drop: 'block', asm: 'head' }, startMax = k => 2 + sk(k === 'drop' ? 'hblank' : 'hwheel');
export function headStart(k) { const m = own() && START[k] && mc(k); if (!m || !has(START[k])) return null; const E = eng(), T = E.st?.d === S.day ? E.st : { d: S.day }, left = startMax(k) - (T[k] || 0), why = !lit() || E.coal <= 0 ? 'The boiler is cold' : !m.on ? `${MACH[k].n} has no steam` : left < 1 ? 'It has done enough for you today' : ''; return { q: sk('hfine') ? .85 : .75, left, why }; }
export function useStart(k) { const E = eng(); if (E.st?.d !== S.day) E.st = { d: S.day }; E.st[k] = (E.st[k] || 0) + 1; changed('engine'); }

// ---------- the tray, the crate and the shelf ----------
export const trayMax = () => eng().x.glass ? 120 : 60, want = () => 24 + (lvOfM('press') ? 12 : 0) + (eng().x.glass ? 12 : 0) + 4 * sk('gtray') + (eng().end ? 8 : 0) + (sk('both19') && eng().served === S.day ? 8 : 0);
// People pay less for what a machine made, and less again when they have seen the same one all day.
// And hardly anybody spends a fortune on something that lies on a tray: the dearer it is, the more they want to have it off the price.
const sells = () => S.own.shop || S.own.stall, soft = [.8, .5], hard = [.6, 1]; // how far the price can fall, and how fast
// k: the machine that fills it. top: see above. cut: what people pay for it. by: how much less for each one of a kind. want: how many go in a day. to: the last hour. The watch and the mining crews have no money for anything special, and nor have the people who buy a plain clock.
export const OUT = {
  tray: { k: 'press', max: trayMax, want, top: 6000, cut: () => .68 + .04 * sk('gpolish') + (eng().x.glass ? .05 : 0), by: .025, fall: () => has('dies') ? soft : hard, open: sells, to: () => Math.floor(shutAt()) },
  crate: { k: 'drop', max: () => 16, want: () => 4 + 2 * has('mark') + sk('hcrate') + (eng().endA ? 1 : 0), top: 1300, cut: () => .46 * (1 + .06 * sk('hkeep')), by: .06, fall: () => hard, open: () => true, to: () => 18 },
  shelf: { k: 'asm', max: () => 12, want: () => 3 + has('paint') + sk('hshelf') + (eng().endB ? 1 : 0), top: 1300, cut: () => .56 * (1 + .06 * sk('hface')), by: .06, fall: () => has('paint') ? soft : hard, open: () => true, to: () => 18 },
  turn: { k: 'spin', max: () => 18, want: () => 9 + 3 * has('dye') + 2 * sk('gturn') + (eng().endC ? 2 : 0), top: 900, cut: () => .56, by: .045, fall: () => has('dye') ? soft : hard, open: () => true, to: () => 18 },
}, OUTS = Object.keys(OUT);
export const goV = (o, it, n = 0) => { const O = OUT[o], [least, f] = O.fall(); return Math.max(2, Math.round(O.top * (1 - Math.exp(-itemValue(it) * O.cut() / O.top)) * Math.max(least, 1 - O.by * f * n))); }, trayV = (it, n = 0) => goV('tray', it, n), soldOf = o => { const E = eng(), T = o === 'tray' ? E.sold : E.so[o]; return T?.d === S.day ? T : o === 'tray' ? E.sold = { d: S.day, n: 0, v: 0, k: {} } : E.so[o] = { d: S.day, n: 0, v: 0, k: {} }; };
export function sell(h = S.hour) {
  if (!own()) return; const E = eng(); let v = 0;
  for (const o of OUTS) { const O = OUT[o], L = E[o], T = soldOf(o), last = O.to(); if (!L.length || !O.open() || h < 9 || h > last) continue; const n = (O.want() - T.n) / Math.max(1, last - h + 1), at = it => goV(o, it, T.k[it.design] || 0); let k = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0); while (k-- > 0 && L.length) { const it = L.reduce((a, b) => at(b) > at(a) ? b : a), p = at(it); L.splice(L.indexOf(it), 1); T.k[it.design] = (T.k[it.design] || 0) + 1; T.n++; T.v += p; v += p; } }
  if (v) { earn(v, 'tray'); E.took = (E.took || 0) + v; }
}
// Everything on the tray goes back into the pot: ore in the bins, stones in the case, as far as there is room.
function scrap(it, o = 'tray') { const L = eng()[o], g = Math.min(DESIGNS[it.design].mass, Math.max(0, room('ore'))); L.splice(L.indexOf(it), 1); for (const m in it.comp) S.ore[m] = (S.ore[m] || 0) + g * it.comp[m]; for (const s of it.gems) if (room('gem') >= 1) S.stones.push(s); }
export function melt(o = 'tray') { if (MACH[OUT[o].k].remelt) MACH[OUT[o].k].remelt(); else if (o === 'turn') { const E = eng(); addChips(E.turn.reduce((a, i) => a + DESIGNS[i.design].boards * 3, 0)); E.turn = []; } else for (const it of [...eng()[o]]) scrap(it, o); changed('stock'); changed('engine'); }
const GONE = { tray: n => `${n > 1 ? `${n} pieces` : 'one piece'} from the tray`, crate: n => `${n > 1 ? `${n} pieces` : 'one piece'} from the crate`, shelf: n => `${n > 1 ? `${n} clocks` : 'one clock'} from the shelf`, turn: n => `${n > 1 ? `${n} wooden things` : 'one wooden thing'} from the table by the gate` };
export function morning(L) {
  if (!own()) return; const E = eng(), Y = OUTS.map(o => [o, o === 'tray' ? E.sold : E.so[o]]).filter(([, T]) => T?.d === S.day - 1 && T.n), v = Y.reduce((a, [, T]) => a + T.v, 0), crowns = `${v.toLocaleString('en-US')} crowns`; E.last = null; E.la = {}; for (const [o, T] of Y) { if (o === 'tray') { E.gone = (E.gone || 0) + T.n; E.last = { n: T.n, v: T.v }; } else { E.la[o] = { n: T.n, v: T.v }; (E.go ||= {})[o] = (E.go[o] || 0) + T.n; } }
  if (Y.length) { const P = Y.map(([o, T]) => GONE[o](T.n)), t = P.length > 1 ? `${P.slice(0, -1).join(', ')} and ${P.at(-1)}` : P[0]; L.push(Y.length === 1 && Y[0][0] === 'tray' ? `${E.last.n > 1 ? `${E.last.n} pieces` : 'One piece'} went from the tray yesterday, for ${crowns}.` : `Your machines sold ${t} yesterday, for ${crowns}${Y.length > 1 ? ' in all' : ''}.`); }
  if (E.x.stoke && lit()) { const f = fuel(); if (f.coal > coalMax() * .3 || f.oil > 2) { if (fill()) { if (f.cost) L.push(`The coal cart has been. That was ${f.cost.toLocaleString('en-US')} crowns.`); } else L.push('The coal cart came, but you didn\u2019t have enough coin, so it drove away again.'); } } else if (lit() && steamUsed() && E.coal < 12) L.push('The boiler is nearly out of coal.');
}
// ---------- parts, from the forge ----------
export const HARDW = h => h > 1.4 ? 'in bonesilver, or anything harder' : h > 1 ? 'in blue steel, embergold, or anything harder' : '';
export const addPart = it => { eng().parts.push({ d: it.design, comp: it.comp, q: it.q }); changed('engine'); };
// What parts are still wanted for the next thing that you could build: [what for, how many, how hard]
export const wants = d => { const E = eng(), L = []; for (const k of IDS) { const M = MACH[k], m = mc(k); if (!m && E.dr[k] && M.need[d]) L.push([M.n, M.need[d], 0]); else if (m?.lv === 1 && M.up.need[d]) L.push([`${M.n}, Mark II`, M.up.need[d], M.up.hard]); } for (const F of Object.values(FITS)) { const m = mc(F.k); if (m && F.need?.[d] && (!F.two || m.lv > 1) && !m.f?.includes(Object.keys(FITS).find(f => FITS[f] === F))) L.push([F.n, F.need[d], 0]); } const B = boilNext(); if (B?.need[d]) L.push([B.n, B.need[d], B.hard]); return L; };
