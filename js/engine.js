// The engine room, the rules: steam and coal, what each machine can do, what you have taught it, and who buys what comes out.
// A machine only ever copies what you can already do by hand, and it stops at about 75. It works while you are up and about, one hour of the clock at a time (hour(), from game.js).
// The room is in engineroom.js, the machines in machines.js, the windows and Philo Sprake in works2.js, the parts you forge for them in parts.js.
import { S, DESIGNS, GEMS, ORDER, itemValue, upv, hardOf, room, changed, earn, lvOf, shutAt, wanted, known, roughValue, gemValue } from './state.js';
import { clamp } from './core.js';
import { fitCut, colourOf } from './gems.js';
import { mainSlots } from './designs.js';
import { hardness } from './arms.js';
import { sk, gain, XP } from './skills.js';
import * as H from './herbs.js';

export const ROOMC = 60000; // what the engine room costs
// steam: how much of the boiler it takes. need: the parts you have to forge for it. h: hours for one bar, one stone, one ring
export const MACH = {
  pour: { n: 'The pourer', it: 'bars', steam: 1, cost: 30000, need: { dome: 1, cog: 1 }, h: [2, 1.2], slots: [1, 2], up: { cost: 60000, need: { dome: 1 }, hard: 1.15 }, d: 'It melts ore and pours it into bars, one after another, for as long as there is ore in the bins.', d2: 'Bars twice as heavy, poured nearly twice as fast, and room for one more card.' },
  till: { n: 'The gardener', it: 'sprigs', steam: 1, cost: 70000, need: { cog: 2, rod: 1 }, h: [.5, .2], slots: [0, 0], up: { cost: 90000, need: { cog: 2 }, hard: 1.15 }, d: 'It runs up and down between the beds on a brass rail. It waters, it weeds, it picks what is ripe, and it puts the same thing in again.', d2: 'It gets round the whole garden in half the time, and loses fewer seeds.' },
  lap: { n: 'The cutter', it: 'stones', steam: 2, cost: 180000, need: { cog: 2, rod: 1 }, h: [.8, .45], slots: [2, 4], up: { cost: 240000, need: { cog: 1, rod: 1 }, hard: 1.45 }, d: 'It cuts the small stones that pile up in the case, the ones that you never get round to. It will not touch a stone that somebody has ordered.', d2: 'It takes stones up to four and a half carats, works nearly twice as fast, and has room for two more cards.' },
  press: { n: 'The press', it: 'pieces', steam: 2, cost: 380000, need: { dome: 1, cog: 1, rod: 2 }, h: [.5, .28], slots: [2, 4], up: { cost: 420000, need: { dome: 1, rod: 1 }, hard: 1.45 }, d: 'It stamps out plain rings and studs from bars, and sets them with stones from the cutter. They go out on the tray in your shop.', d2: 'It works nearly twice as fast, has room for two more cards, and can make drops, pendants and rings with two stones.' },
}, IDS = Object.keys(MACH);
// Things that Philo can fit to a machine, two for each of them. The second one only goes on a Mark II.
export const FITS = {
  lid: { k: 'pour', n: 'A lid for the crucible', cost: 50000, d: 'The heat stays in, so the pourer burns only half as much coal.' },
  ladle: { k: 'pour', n: 'A second ladle', cost: 120000, two: 1, need: { rod: 1 }, d: 'When two of its cards have enough ore, it pours a bar of each at the same time.' },
  can: { k: 'till', n: 'A bigger watering can', cost: 60000, d: 'Whatever it waters stays wet twice as long.' },
  pouch: { k: 'till', n: 'A pouch for seeds', cost: 90000, two: 1, d: 'It fills the empty beds as well, with whichever seed you have the most of.' },
  dust: { k: 'lap', n: 'A dust jar', cost: 120000, d: 'What it grinds off a stone is not lost any more. It goes on your shelf as crushed stone.' },
  chips: { k: 'lap', n: 'A box for the chips', cost: 240000, two: 1, need: { rod: 1 }, d: 'It keeps the off-cuts, the way that you do yourself: tiny stones for halos and pav\u00e9.' },
  chute: { k: 'press', n: 'A scrap chute', cost: 160000, d: 'When the tray is full, the cheapest piece on it goes back into the pot, and makes room for a better one.' },
  dies: { k: 'press', n: 'Engraved dies', cost: 280000, two: 1, need: { cog: 1 }, d: 'No two pieces look quite the same. People take twice as long to tire of them, so the price falls half as fast.' },
};
// The boiler: how much steam it makes, and how much coal its bunker holds
export const BOIL = [null, { n: 'The old boiler', steam: 2, coal: 80 }, { n: 'A second drum', steam: 4, coal: 160, cost: 90000, need: { dome: 1, rod: 1 }, hard: 1.15, d: 'Twice as much steam, and a bigger bunker.' }, { n: 'The high-pressure boiler', steam: 5, coal: 300, cost: 280000, need: { dome: 2 }, hard: 1.45, d: 'Half as much steam again as two drums have any right to. Philo has drawn a line on the dial, and would like you to stay on this side of it.' }];
export const EXTRA = { stoke: { n: 'A standing order for coal', cost: 50000, d: 'A cart comes every morning and fills the bunker and the oil can. You still pay for what they hold.' }, glass: { n: 'A glass case for the tray', cost: 160000, d: 'It holds twice as much, twelve more pieces sell every day, and people pay a little more for things that they have to ask to see.' } };
const COALC = 40, OILC = 300, OILH = 40, OILMAX = 5; // one unit of coal is one unit of steam for an hour; a can of oil keeps one machine going for forty

// ---------- what you have ----------
export const eng = () => S.eng ||= { b: 1, coal: 0, oil: 0, m: {}, parts: [], dr: {}, card: { pour: {}, lap: {}, press: {} }, tray: [], n: {}, x: {}, q: 0, up: 0, sold: { d: 0, n: 0, v: 0, k: {} }, last: null };
export const own = () => !!S.own.engine, mc = k => eng().m[k], lvOfM = k => (mc(k)?.lv || 1) - 1, lit = () => !!eng().fire;
export const steamMax = () => BOIL[eng().b].steam + sk('gcap'), steamUsed = () => IDS.reduce((a, k) => a + (mc(k)?.on ? MACH[k].steam : 0), 0), coalMax = () => BOIL[eng().b].coal, oilMax = OILH * OILMAX;
export const has = f => { const F = FITS[f]; return mc(F.k)?.f?.includes(f) ? 1 : 0; }, fitsOf = k => Object.keys(FITS).filter(f => FITS[f].k === k), burnOf = k => MACH[k].steam * burn() * (k === 'pour' && has('lid') ? .5 : 1), burnAll = () => IDS.reduce((a, k) => a + (mc(k)?.on ? burnOf(k) : 0), 0);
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
export function boiler() { const E = eng(), B = BOIL[E.b + 1], c = price(B?.cost || 0); if (!B || missing(B.need, B.hard).length || S.money < c) return false; S.money -= c; spend(B.need, B.hard); E.b++; changed('money'); changed('engine'); return true; }
export function extra(k) { const c = price(EXTRA[k].cost); if (eng().x[k] || S.money < c) return false; S.money -= c; eng().x[k] = 1; changed('money'); changed('engine'); return true; }

// ---------- what you have taught them ----------
// A card is punched from something that you have done well yourself. It keeps twelve points less than your best, and never more than 72.
export const CARDC = 500, CAP = .72, BEST = .8;
export const SIMPLE = ['band', 'promise', 'solitaire', 'signet', 'studs', 'hoops'], SIMPLE2 = ['drops', 'teardrop', 'lovers'];
const best = { pour: n => S.pr?.[n] || 0, lap: c => (S.cn?.[c] || 0) >= 5 ? Math.max(S.cq?.[c] || 0, 0) : 0, press: d => S.book?.[d] || 0 };
export const recipes = () => ORDER.filter(o => o.n !== 'steel' && (o.n === 'blue steel' ? S.own.smithy : o.ok()) && Object.keys(o.c).every(known));
export const lessons = k => (k === 'pour' ? recipes().map(o => o.n) : k === 'lap' ? S.cuts.filter(c => c !== 'heart') : [...SIMPLE, ...(lvOfM('press') ? SIMPLE2 : [])].filter(d => S.designs.includes(d))).map(id => ({ id, best: best[k](id), card: eng().card[k][id] || 0, ok: best[k](id) >= BEST - .0001 }));
export const whyNot = (k, id) => k === 'pour' ? `Pour a bar of ${id} judged ${Math.round(BEST * 100)} or better, and it will have seen how.` : k === 'lap' ? (S.cn?.[id] || 0) < 5 ? `Cut five of these by hand first. ${Math.min(5, S.cn?.[id] || 0)} of 5.` : `Cut one that is judged ${Math.round(BEST * 100)} or better.` : `Make one that is judged ${Math.round(BEST * 100)} or better.`;
export const cardQ = b => Math.round(Math.min(CAP, b - .12) * 100) / 100;
export function punch(k, id) { const b = best[k](id), q = cardQ(b), E = eng(); if (b < BEST - .0001 || q <= (E.card[k][id] || 0) || S.money < CARDC) return false; S.money -= CARDC; const first = !E.card[k][id]; E.card[k][id] = q; const m = mc(k); if (first && m && m.c.length < slotsOf(k)) m.c.push(id); changed('money'); changed('engine'); return true; }
export const slotsOf = k => MACH[k].slots[lvOfM(k)] + (MACH[k].slots[0] ? sk('gslot') : 0);
// what you remember of your own work: called when something is finished by hand
export function learnt(kind, id, q) { const T = kind === 'pour' ? S.pr ||= {} : S.cq ||= {}; if (q > (T[id] || 0)) T[id] = Math.round(q * 1000) / 1000; }
export const nameOf = c => { const o = ORDER.filter(o => o.n !== 'steel').find(o => { const K = new Set([...Object.keys(o.c), ...Object.keys(c)]); return [...K].every(m => Math.abs((o.c[m] || 0) - (c[m] || 0)) < .075); }); return o?.n || ''; }; // which of the named metals a bar is
// Games from before there were machines: what is lying about in the workshop shows what you can do.
export function remember() { if (S.pr && S.cq) return; const all = [...S.items, ...(S.stall || []), ...(S.shop || []), ...(S.stand || []), ...(S.armoury || []), ...Object.values(S.worn || {}).map(w => w?.it).filter(Boolean)]; S.pr ||= {}; S.cq ||= {}; for (const b of S.ingots) if (!b.mb && nameOf(b.comp)) learnt('pour', nameOf(b.comp), b.q); for (const it of all) { const n = nameOf(it.comp); if (n && it.sc?.ingot) learnt('pour', n, it.sc.ingot); for (const g of it.gems || []) if (g.cut) learnt('lap', g.cut, g.quality || 0); } for (const g of S.stones) if (!g.mm && g.cut) learnt('lap', g.cut, g.quality || 0); for (const c in S.cn || {}) if (S.cn[c] >= 10 && !(S.cq[c] >= BEST)) S.cq[c] = .82; }

// ---------- how well and how fast ----------
export const PACE = [{ n: 'Careful', d: 'Three points better, but a third slower' }, { n: 'Steady', d: 'As it was taught' }, { n: 'Flat out', d: 'Half as fast again, but ten points worse' }];
const PQ = [.03, 0, -.1], PV = [.68, 1, 1.5];
export const qual = (k, c) => clamp(c + PQ[mc(k)?.pace ?? 1] + .01 * sk('gcard') + (lvOf('philo') > 2 ? .02 : 0)), rate = k => { const m = mc(k); return PV[k === 'till' ? 1 : m.pace] * (.88 + .24 * m.tr) * (1 + .07 * sk('gquick')) * (eng().oil > 0 ? 1 : .5) * (sk('gday') && watched() ? 4 / 3 : 1); }, hoursFor = k => MACH[k].h[lvOfM(k)] / rate(k);
export const visit = () => { eng().seen = H.abs(); }, watched = () => H.abs() - (eng().seen ?? -99) < 4;

// ---------- what each of them does next: a job, or the reason why there is none ----------
const oreFor = (o, g) => Math.min(g, ...Object.entries(o.c).map(([m, f]) => S.ore[m] / f)), waste = () => 1 / (.86 + .05 * sk('gpour'));
export const barG = () => Math.min(upv('mould'), lvOfM('pour') ? 240 : 120), LIMS = [5, 10, 20, 50, 9999];
// How big a stone the cutter takes: what it can hold, or less if you say so. Three carats, until you do.
export const lapMax = () => (lvOfM('lap') ? 4.5 : 3.5) + .5 * sk('gsmall'), lapLim = () => Math.min(lapMax(), mc('lap')?.max || 3), CTS = [1, 2, 3, 4, 5];
let no = {}; // stones that none of the cards is any good for, so that they are not measured again every hour
const JOB = {
  pour() {
    const m = mc('pour'), L = m.c.map(n => ORDER.find(o => o.n === n)).filter(Boolean); if (!L.length) return 'It has no card in it'; if (room('ingot') < 1) return 'There is no more room for bars'; let why = 'It is out of ore', first = null; const bar1 = (o, g) => { for (const k in o.c) S.ore[k] = Math.max(0, S.ore[k] - g * o.c[k]); const q = qual('pour', eng().card.pour[o.n]); S.ingots.push({ comp: { ...o.c }, mass: Math.round(g / waste()), q, mb: 1 }); learn(XP.melt(q)); };
    for (const o of L) { const have = S.ingots.filter(b => b.mb && nameOf(b.comp) === o.n).length; if (have >= (m.lim || 10)) { why = 'You have as many bars as you asked for'; continue; } const g = oreFor(o, barG() * waste()); if (g < 40) continue; if (first || !has('ladle')) { const a = first || o; return { do() { bar1(a, oreFor(a, barG() * waste())); if (a === o) return `a bar of ${a.n}`; const g2 = oreFor(o, barG() * waste()); if (g2 < 40 || room('ingot') < 1) return `a bar of ${a.n}`; bar1(o, g2); eng().n.pour = (eng().n.pour || 0) + 1; return `a bar of ${a.n} and a bar of ${o.n}`; } }; } first = o; } if (first) return { do() { bar1(first, oreFor(first, barG() * waste())); return `a bar of ${first.n}`; } }; return why;
  },
  lap() {
    const m = mc('lap'), C = m.c.filter(c => S.cuts.includes(c)); if (!C.length) return 'It has no card in it'; const lim = lapLim(), cards = C.map(c => c + qual('lap', eng().card.lap[c])).join(); let soft = 0;
    for (const s of S.rough.filter(s => !s.heart && !s.keep && s.ct <= lim + .001 && !wanted(s.gem)).sort((a, b) => a.ct - b.ct)) { if (hardOf(s.gem) > upv('wheel')) { soft = 1; continue; } const key = s.gem + s.seed + '|' + s.ct; if (no[key] === cards) continue; let b = null, bv = roughValue(s) * 1.05; for (const c of C) { const ct = Math.max(.1, Math.round(s.ct * fitCut(s.gem, s.seed, c, s.ch).keep * 97) / 100), q = { gem: s.gem, cut: c, ct, clarity: s.clarity, quality: qual('lap', eng().card.lap[c]), col: colourOf(s), seed: s.seed, ...(s.cr ? { cr: s.cr } : {}), mm: 1 }, v = gemValue(q); if (v > bv) { bv = v; b = q; } } if (!b) { no[key] = cards; continue; }
      return { do() { S.rough.splice(S.rough.indexOf(s), 1); S.stones.push(b); if (has('dust')) S.dust[s.gem] = Math.round(((S.dust[s.gem] || 0) + Math.max(0, s.ct - b.ct)) * 10) / 10; if (has('chips')) S.melee[s.gem] = (S.melee[s.gem] || 0) + 1 + Math.floor(Math.random() * (1 + s.ct)); learn(XP.cut(b.quality, GEMS[b.gem].tier)); return `a ${b.ct.toFixed(2)} carat ${GEMS[b.gem].name.toLowerCase()}`; } }; } return soft ? 'What is left is too hard for your wheel' : `There are no stones left of ${lim} carats or less that are worth cutting`; /* */
  },
  press() {
    const m = mc('press'), E = eng(); if (!m.c.length) return 'It has no card in it'; if (E.tray.length >= trayMax() && !(has('chute') && E.tray.length)) return 'The tray in your shop is full'; let why = 'It has no bars to work with'; const low = E.tray.length >= trayMax() ? Math.min(...E.tray.map(i => trayV(i))) * 1.05 : 0; m.i = (m.i || 0) % m.c.length;
    for (let j = 0; j < m.c.length; j++) { const d = m.c[(m.i + j) % m.c.length], D = DESIGNS[d], n = mainSlots(d), bar = S.ingots.filter(b => (m.all ? !b.star : b.mb) && b.mass >= D.mass && (!m.met || nameOf(b.comp) === m.met)).sort((a, b) => a.mass - b.mass)[0]; if (!bar) continue; const G = n ? pick(n) : []; if (!G) { why = 'It is waiting for stones from the cutter'; continue; } const make = () => ({ design: d, comp: { ...bar.comp }, gems: G, skip: [], q: Math.round((qual('press', E.card.press[d]) * .85 + bar.q * .15) * 1000) / 1000, mm: 1 }); if (low && trayV(make()) <= low) { why = 'The tray is full, and it has nothing better to put on it'; continue; }
      return { do() { const it = make(), q = it.q; it.id = S.id++; it.day = S.day; m.i = (m.i + j + 1) % m.c.length; if (!(Math.random() < .1 * sk('gsave'))) { bar.mass = Math.round((bar.mass - D.mass * 1.05) * 10) / 10; if (bar.mass < 2) S.ingots.splice(S.ingots.indexOf(bar), 1); } S.stones = S.stones.filter(s => !G.includes(s)); if (E.tray.length >= trayMax()) scrap(E.tray.reduce((a, b) => trayV(b) < trayV(a) ? b : a)); E.tray.push(it); learn(XP.make(d, q)); return `a ${D.name.toLowerCase()}`; } }; } return why;
  },
  till() {
    if (!H.mine()) return 'You have no garden for it to work in'; H.growOn(); const n = H.plots(); let wait = 0;
    for (let i = 0; i < n; i++) { const p = H.plot(i); if (p.k && p.g >= 1) return { do() { const k = p.k, was = H.seeds()[k] || 0, cap = (.62 + .06 * sk('gleaf') + .04 * lvOfM('till') - .34) / .5; p.c = Math.min(p.c || 0, (p.n || 1) * cap); const r = H.reap(i); if (!H.plot(i).k && (H.seeds()[k] || 0) > 0 && (was || (H.seeds()[k] || 0))) H.sow(i, k); if (sk('gleaf') > 1 || lvOfM('till')) { const q = H.plot(i); if (q.k) q.w = 1; } return `${r.n} sprigs of ${H.PLANT[k].n.toLowerCase()}`; }, k: i }; if (!p.k && has('pouch')) { const s = Object.entries(H.seeds()).filter(([k, n]) => H.PLANT[k] && n > 0).sort((a, b) => b[1] - a[1])[0]; if (s) return { do() { H.sow(i, s[0]); return ''; }, k: i, small: 1 }; } if (H.dry(p)) return { do() { p.w = 1 + has('can'); changed('garden'); return ''; }, k: i, small: 1 }; if (p.d) return { do() { p.d = 0; changed('garden'); return ''; }, k: i, small: 1 }; if (p.k) wait = 1; }
    return wait ? 'Everything is watered and growing' : 'There is nothing planted for it to look after';
  },
};
// n stones from the cutter: the smallest ones, and all of the same kind and cut if it takes more than one
function pick(n) { const L = S.stones.filter(s => s.mm && !s.keep).sort((a, b) => a.ct - b.ct); if (n === 1) return L.length ? [L[0]] : null; const by = {}; for (const s of L) (by[s.gem + s.cut] ||= []).push(s); const T = Object.values(by).filter(a => a.length >= n).sort((a, b) => a[0].ct - b[0].ct)[0]; return T ? T.slice(0, n) : null; }
const learn = x => { const r = sk('gmate'), E = eng(); if (!r) return; if (E.xd !== S.day) { E.xd = S.day; E.xg = 0; } const g = Math.min(x * .04, 60 * r - E.xg); if (g > 0) { E.xg += g; gain(g); } }; // never more than so much in a day
export const nextJob = k => JOB[k](), status = k => { const m = mc(k); if (!m) return ''; if (!lit()) return 'The boiler is cold'; if (!m.on) return 'It has no steam'; if (eng().coal <= 0) return 'The fire is out. It needs coal'; const j = JOB[k](); return typeof j === 'string' ? j : ''; }, busy = k => !!mc(k)?.on && !status(k);

// ---------- time ----------
// f: how much of an hour's work gets done (less than one at night, when nobody is looking)
export function hour(f = 1, h = S.hour) {
  if (!own() || !lit()) return; const E = eng(); if (f === 1) E.up = Math.min(20, (E.up || 0) + 1);
  for (const k of IDS) { const m = mc(k); if (!m?.on || E.coal <= 0) continue; let t = f, did = 0, guard = 0; while (t > 1e-6 && guard++ < 40) { const j = JOB[k](); if (typeof j === 'string') { m.p = 0; break; } const need = hoursFor(k) * (j.small ? .4 : 1), left = Math.max(0, need - (m.p || 0)); if (left > t) { m.p = (m.p || 0) + t; did += t; t = 0; break; } did += left; t -= left; m.p = 0; const s = j.do(); if (!j.small) { E.n[k] = (E.n[k] || 0) + 1; if (s) m.did = s; } } if (did > 0) { E.coal = Math.max(0, E.coal - did * burnOf(k)); E.oil = Math.max(0, E.oil - did / (1 + .4 * sk('goil'))); m.t = (m.t || 0) + did; } }
  shovel(); if (f === 1) sell(h); changed('stock'); changed('engine');
}
// While you sleep: nothing, unless you know how to run a night shift. Never more than half as long as you were up, so that sleeping all day gets nobody anywhere.
export function night() { if (!own()) return; const E = eng(), n = Math.min(8, Math.floor((E.up || 0) / 2)); E.up = 0; if (sk('gnight')) for (let i = 0; i < n; i++) hour(.5); }

// ---------- the tray ----------
export const trayMax = () => eng().x.glass ? 120 : 60, want = () => 24 + (lvOfM('press') ? 12 : 0) + (eng().x.glass ? 12 : 0) + 4 * sk('gtray') + (eng().end ? 8 : 0) + (sk('both19') && eng().served === S.day ? 8 : 0);
// People pay less for what a machine made, and less again when they have seen the same one all day.
// And hardly anybody spends a fortune on something that lies on a tray: the dearer it is, the more they want to have it off the price.
const TOP = 6000, low = v => TOP * (1 - Math.exp(-v / TOP));
export const trayV = (it, n = 0) => Math.max(2, Math.round(low(itemValue(it) * (.68 + .04 * sk('gpolish') + (eng().x.glass ? .05 : 0))) * Math.max(has('dies') ? .8 : .6, 1 - (has('dies') ? .0125 : .025) * n))), sells = () => S.own.shop || S.own.stall;
export function sell(h = S.hour) {
  if (!own()) return; const E = eng(), T = E.sold.d === S.day ? E.sold : E.sold = { d: S.day, n: 0, v: 0, k: {} }, last = Math.floor(shutAt()); if (!sells() || h < 9 || h > last || !E.tray.length) return; const n = (want() - T.n) / Math.max(1, last - h + 1); let k = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0), v = 0;
  while (k-- > 0 && E.tray.length) { const it = E.tray.reduce((a, b) => trayV(b, T.k[b.design] || 0) > trayV(a, T.k[a.design] || 0) ? b : a); E.tray.splice(E.tray.indexOf(it), 1); const p = trayV(it, T.k[it.design] || 0); T.k[it.design] = (T.k[it.design] || 0) + 1; T.n++; T.v += p; v += p; } if (v) { earn(v, 'tray'); E.took = (E.took || 0) + v; E.gone = (E.gone || 0); }
}
// Everything on the tray goes back into the pot: ore in the bins, stones in the case, as far as there is room.
function scrap(it) { const E = eng(), g = Math.min(DESIGNS[it.design].mass, Math.max(0, room('ore'))); E.tray.splice(E.tray.indexOf(it), 1); for (const m in it.comp) S.ore[m] = (S.ore[m] || 0) + g * it.comp[m]; for (const s of it.gems) if (room('gem') >= 1) S.stones.push(s); }
export function melt() { for (const it of [...eng().tray]) scrap(it); changed('stock'); changed('engine'); }
export function morning(L) {
  if (!own()) return; const E = eng(), T = E.sold; if (T?.d === S.day - 1 && T.n) { E.gone = (E.gone || 0) + T.n; E.last = { n: T.n, v: T.v }; L.push(`${T.n > 1 ? `${T.n} pieces` : 'One piece'} went from the tray yesterday, for ${T.v.toLocaleString('en-US')} crowns.`); } else E.last = null;
  if (E.x.stoke && lit()) { const f = fuel(); if (f.coal > coalMax() * .3 || f.oil > 2) { if (fill()) { if (f.cost) L.push(`The coal cart has been. That was ${f.cost.toLocaleString('en-US')} crowns.`); } else L.push('The coal cart has been, and it has gone away again. You did not have enough coin.'); } } else if (lit() && steamUsed() && E.coal < 12) L.push('The boiler is nearly out of coal.');
}
// ---------- parts, from the forge ----------
export const HARDW = h => h > 1.4 ? 'in bonesilver, or anything harder' : h > 1 ? 'in blue steel, embergold, or anything harder' : '';
export const addPart = it => { eng().parts.push({ d: it.design, comp: it.comp, q: it.q }); changed('engine'); };
// What parts are still wanted for the next thing that you could build: [what for, how many, how hard]
export const wants = d => { const E = eng(), L = []; for (const k of IDS) { const M = MACH[k], m = mc(k); if (!m && E.dr[k] && M.need[d]) L.push([M.n, M.need[d], 0]); else if (m?.lv === 1 && M.up.need[d]) L.push([`${M.n}, Mark II`, M.up.need[d], M.up.hard]); } for (const F of Object.values(FITS)) { const m = mc(F.k); if (m && F.need?.[d] && (!F.two || m.lv > 1) && !m.f?.includes(Object.keys(FITS).find(f => FITS[f] === F))) L.push([F.n, F.need[d], 0]); } const B = BOIL[E.b + 1]; if (B?.need[d]) L.push([B.n, B.need[d], B.hard]); return L; };
