// What a spell is, what it costs, how it is found, and where mana comes from. Rules only, no pictures. Casting: cast.js. The round house and the notebook: magic.js.
// S.mg: { key: day you were given the key, fix: { well, roof, win, hearth, lab }, home, sp: { id: 1 }, q: { id: how good the sign is }, eq, mana, max, well, wellMax, res: { id: { flame, light, sand, sign, cast } }, drops }
// Part two (the upper floor): ap: { bath: day }, up: day it was mended, tab: day the enchanting table moved, ask: [questions that have come up], slots: [spells for a fight]
import { S, changed, GEMS } from './state.js';
import { sk } from './skills.js';
import { DESIGNS } from './designs.js';
import { GEMW, hooks as wearHooks } from './wear.js';
import { SP2, QU2, ORDER } from './spells2.js';
import { SP3, QU3, ORDER3, FIELD } from './spells3.js';
import { X4, QU4, ORDER4 } from './xdata.js';
import { SP5, QU5, ORDER5, FIELD5 } from './spells5.js';
import { SP6, QU6, ORDER6B, FIELD6 } from './spells6.js';

export const EL = { ember: { n: 'Ember', c: [1, .42, .10] }, dawn: { n: 'Dawn', c: [1, .90, .62] }, root: { n: 'Root', c: [.36, .92, .24] }, tide: { n: 'Tide', c: [.18, .62, 1] }, moon: { n: 'Moon', c: [.58, .46, 1] }, storm: { n: 'Storm', c: [.30, .94, .96] } };
export const SP = {
  kindle: { n: 'Kindle', el: 'ember', k: 'M', cost: 3, cd: .5, b: 'Lights lamps, candles and fires from a distance. Look at one of them and cast it.', w: 'In the mine and in the round house. It also lights your own lamp again when something has put it out, and gets the furnace hot at once.' },
  glimmer: { n: 'Glimmer', el: 'dawn', k: 'M', cost: 8, cd: .6, b: 'A small light that floats beside you for four minutes. Cast it again, and it flies ahead to where you are looking.', w: 'In the mine, in the halls below it and in the forest.' },
  bolt: { n: 'Ember bolt', el: 'ember', k: 'F', cost: 9, cd: .75, b: 'A ball of embers that flies to where you are looking. Whatever it hits goes on burning for a few seconds.', w: 'In a fight. It is as strong as a good blow with your weapon, and it reaches much further. If it brings something down, you get five mana back.' },
  ...SP2, ...SP3, ...SP5, ...SP6, ...Object.fromEntries(ORDER4.map(k => [k, { n: X4[k].n, el: X4[k].e, k: 'X', cost: 0, cd: 0, b: X4[k].d, w: 'For the fourth circle of the enchanting table.' }])), // X: not a spell but an enchantment that was found in the same way
};
export const hooks = { xp: () => 0, xlearn: () => { } }, isX = k => SP[k]?.k === 'X'; // xench.js and enchant.js fill these in
// The places for a fight, the mine and the forest: four, more with skills. All other spells are cast where they belong.
export const field = k => !!SP[k] && 'FM'.includes(SP[k].k), places = () => 4 + (perk.places?.() || 0), perk = { places: () => sk('mfifth') + sk('msixth') };
export function slots() { const m = S.mg; if (!m) return []; if (!m.slots) m.slots = list().filter(field).slice(0, places()); return m.slots = m.slots.filter(knows).slice(0, places()); }
export function place(k, on = true) { const L = slots(), i = L.indexOf(k); if (!on) { if (i >= 0 && L.length > 1) { L.splice(i, 1); if (S.mg.eq === k) S.mg.eq = L[0]; } } else if (i < 0 && field(k)) { if (L.length >= places()) return false; L.push(k); } changed('spell'); return true; }
// the one that V casts out in the world
export const inHand = () => { const m = S.mg, L = slots(); return L.includes(m.eq) ? m.eq : L[0] || 'kindle'; };
export const mg = () => S.mg, begun = () => !!S.mg?.key, knows = k => !!S.mg?.sp?.[k], list = () => Object.keys(SP).filter(k => knows(k) && !isX(k)), power = k => (.8 + .35 * (S.mg?.q?.[k] ?? .7)) * (1 + wandFor(k)) * (1 + sk('w:spell'));
// The wand that you carry where a shield would go: every spell takes less mana, and the spells of its stones' elements are stronger
export const wandOf = it => { const w = it && DESIGNS[it.design]?.wand; if (!w) return null; const q = Math.min(1, .3 + .8 * (it.q || .5)), E = {}; for (const g of it.gems || []) { const e = GEMW[g.gem]?.[1]; if (e) E[e] = Math.min(w[1] * q, (E[e] || 0) + w[1] * q * (.5 + .5 * (g.quality || .6)) / Math.max(1, it.gems.length)); } return { save: w[0] * q, E }; };
export const wand = () => wandOf(S.worn?.shield?.it);
const wandFor = k => wand()?.E[SP[k].el] || 0;
wearHooks.wand = it => { const w = wandOf(it); return w ? [['Every spell takes', `${Math.round(w.save * 100)}% less mana`], ...Object.entries(w.E).map(([e, v]) => [`Spells of ${EL[e].n.toLowerCase()} are`, `${Math.round(v * 100)}% stronger`])] : []; };
export function begin() { S.mg ||= { key: S.day, fix: {}, sp: { kindle: 1 }, q: { kindle: .8 }, eq: 'kindle', mana: 60, max: 60, well: 0, wellMax: 500, res: {} }; changed('own'); return S.mg; }
// What a spell costs you: some skills make it cheaper
const SCHOOL = { mfire: ['ember', 'storm'], mice: ['tide', 'root'], mlight: ['dawn', 'moon'] };
export const gift = { ok: () => false, use() { }, hit: 0 }; // the Carriers' Seal: the first spell in every place costs nothing (cast.js)
export const price = k => { const s = SP[k]; gift.hit = 0; if (k === 'glimmer' && hooks.xp('xlamp')) return 0; if (gift.ok()) { gift.hit = 1; return 0; } let c = s.cost; for (const q in SCHOOL) if (sk(q) && SCHOOL[q].includes(s.el)) c *= .75; if (sk('mpurse') && 'CPH'.includes(s.k)) c *= .5; c *= 1 - (wand()?.save || 0); if (gift.low?.()) c *= .5; return Math.max(1, Math.round(c)); };
export const drain = (k, e) => e === 'sign' && sk('mschol') && knows(k) ? 0 : Math.round(QU[k].cost[e] * (1 - .12 * sk('mtry'))); // what an experiment takes out of the well
export const spend = n => { const m = S.mg; if (!m || m.mana < n) return false; if (!n && gift.hit) { gift.hit = 0; gift.use(); } m.mana = Math.max(0, m.mana - n); return true; };
export const gainMana = n => { const m = S.mg; if (m) m.mana = Math.min(m.max, m.mana + n); };
// ---------- the well ----------
// What a stone turns into: heavy, clear and rare ones give more, but small ones are worth it too. That is what they are for.
export const stoneMana = s => Math.max(1, Math.round((1 + .1 * sk('mstone')) * s.ct * (1.2 + .55 * Math.pow(GEMS[s.gem]?.price || 5, .38)) * (.6 + .4 * (s.clarity ?? .7)) * (s.cut ? .7 + .5 * (s.quality ?? .6) : 1)));
export const wellRoom = () => Math.max(0, Math.round(S.mg.wellMax - S.mg.well)), pour = n => { S.mg.well = Math.min(S.mg.wellMax, S.mg.well + n); };
export function drink() { const m = S.mg, n = Math.min(m.max - m.mana, m.well); m.mana += n; m.well -= n; changed('own'); return n; }

// ---------- the questions, and how they are answered ----------
// ex: the experiments. Each one costs mana from the well. sign: the line that you draw, from -1 to 1. page: what the notebook says about it
export const QU = {
  glimmer: {
    q: 'Can there be light without a flame?', el: 'dawn', ex: ['light', 'sand'], cost: { light: 25, sand: 20, sign: 15 },
    page: ['“The candles are finished, and the chandler is closed until Thursday, so I’m sitting in the dark again. I can light anything that has a wick. But what do I do if I only want the light, and not the fire?”', '“I took the light of a lamp apart on the table with the mirrors. There are three colours in it. When all three of them met again in the crystal, it went on shining for a moment, although I had already put out the lamp!”', '“It’s only a moment, though. It needs something to hold on to. I’ll ask the sand tomorrow.”'],
    got: { light: 'Element: Dawn. The three colours have to come together again in one place.', sand: 'Figure: a net. It holds the light together.' },
    fig: [4, 0, 1], sign: [[-.92, -.12], [-.62, .42], [-.08, .78], [.50, .60], [.72, .06], [.42, -.46], [-.12, -.56], [-.44, -.20], [-.30, .22], [.08, .30], [.28, .02], [.04, -.16]],
    first: ['It leaves your hand like a soap bubble, and stays in the air next to your shoulder. It gives as much light as a good lantern, and it isn’t even warm.', 'Then it goes for a walk. It looks into the fireplace, flies once round the well, and comes back to you. You didn’t tell it to do that.'],
  },
  bolt: {
    q: 'Which way does the flame take?', el: 'ember', ex: ['flame', 'sand'], cost: { flame: 25, sand: 20, sign: 15 },
    page: ['“When I look at a candle, it lights up. So the flame gets from me to the candle, but I’ve never seen it on the way. It must be somewhere in between!”', '“I’ve been at the burner all day. When the flame on the spoon has exactly the same colour as the one that jumps, the one that jumps gets slower. I could really see it. It’s as big as a cherry.”', '“I’ve also burned a hole in the curtain. From now on I’ll point it at the fireplace.”'],
    got: { flame: 'Element: Ember. A lot of red salt, some yellow, and only a pinch of white.', sand: 'Figure: a star with eight points. It gives the flame a direction.' },
    salts: ['red', 'yellow', 'blue', 'white'], goal: [5, 3, 0, 1], fig: [1, 5, -1], sign: [[-.86, -.72], [-.52, -.20], [-.66, .30], [-.26, .80], [.02, .30], [-.10, -.18], [.18, -.52], [.50, -.20], [.34, .24], [.58, .52], [.94, .78]],
    first: ['For a moment you hold something in your hand that looks like a glowing cherry. Then it’s on its way, with a sound like a match, and it goes into the fireplace.', 'The flames shoot up into the chimney with a roar, and all the jars on the shelves rattle. There’s a brown spot on your sleeve now. You’d better hold your arm out straight the next time.'],
  },
};
// The questions of the upper floor cost a little more. Each of them comes up on a morning (upstairs.js), and then it is in S.mg.ask
const COST2 = { flame: 25, light: 25, sand: 20, bath: 40, still: 40, stars: 35, wheel: 40, scales: 40, sign: 25 };
for (const k of ORDER) QU[k] = { ...QU2[k], up: 1, cost: Object.fromEntries([...QU2[k].ex, 'sign'].map(e => [e, COST2[e]])) };
// and those of the second circle even more, but nothing for what you do outside the round house
const COST3 = { flame: 40, light: 40, sand: 35, bath: 60, still: 60, stars: 55, wheel: 60, scales: 60, sign: 40 };
for (const k of ORDER3) QU[k] = { ...QU3[k], up: 2, cost: Object.fromEntries([...QU3[k].ex, 'sign'].map(e => [e, COST3[e] || 0])) };
// and the ones for the fourth circle of the table, which are not spells
const COST4 = { flame: 55, light: 55, sand: 50, bath: 80, still: 80, stars: 75, wheel: 80, scales: 80, sign: 60 };
const COST5 = { flame: 80, light: 80, sand: 75, bath: 120, still: 120, stars: 110, wheel: 120, scales: 120, sign: 90 };
for (const k of ORDER4) QU[k] = { ...QU4[k], up: 3, cost: Object.fromEntries([...QU4[k].ex, 'sign'].map(e => [e, (QU4[k].late ? COST5 : COST4)[e]])) };
// and the third circle, from the second rank on. That is what the bigger wells are for
for (const k of ORDER5) QU[k] = { ...QU5[k], up: 4, cost: Object.fromEntries([...QU5[k].ex, 'sign'].map(e => [e, COST5[e] || 0])) };
// and the fourth circle, from the third rank on. A well of full depth holds enough for two or three of these questions
const COST6 = { flame: 160, light: 160, sand: 150, bath: 240, still: 240, stars: 220, wheel: 240, scales: 240, sign: 200 };
for (const k of ORDER6B) QU[k] = { ...QU6[k], up: 5, cost: Object.fromEntries([...QU6[k].ex, 'sign'].map(e => [e, COST6[e] || 0])) };
Object.assign(FIELD, FIELD5, FIELD6);
export { ORDER, ORDER3, ORDER4, ORDER5, ORDER6B, FIELD };
// The spells of the fourth circle work once a day, and twice for a mage of the fourth rank. S.mg.o4: { d: day, k: { id: how often } }
export const daily = k => !!SP[k]?.big, left = k => daily(k) ? Math.max(0, ((S.mg?.rank || 0) > 3 ? 2 : 1) - (S.mg?.o4?.d === S.day ? S.mg.o4.k[k] || 0 : 0)) : 99;
export function used(k) { if (!daily(k)) return; const m = S.mg; if (m.o4?.d !== S.day) m.o4 = { d: S.day, k: {} }; m.o4.k[k] = (m.o4.k[k] || 0) + 1; }
export const AP = { flame: 'Flame bench', light: 'Light table', sand: 'Sand plate', bath: 'Crystal bath', still: 'Still', stars: 'Star frame', wheel: 'Spark wheel', scales: 'Floating scales', sign: 'Writing the sign', ...Object.fromEntries(Object.keys(FIELD).map(k => [k, FIELD[k].n])) };
export const asked = k => !QU[k].up || !!S.mg?.ask?.includes(k);
export const res = k => S.mg.res[k] ||= {}, open = () => Object.keys(QU).filter(k => !knows(k) && asked(k)), answered = k => QU[k].ex.every(e => res(k)[e]), written = k => !!res(k).sign;
export const strength = k => { const r = res(k), L = QU[k].ex.map(e => r[e] || .6); return Math.min(1, .7 * (r.sign || .6) + .3 * L.reduce((a, b) => a + b, 0) / L.length); };
export function learn(k) { const m = S.mg; m.sp[k] = 1; m.q[k] = Math.round(strength(k) * 100) / 100; if (isX(k)) { hooks.xlearn(k); changed('own'); return; } m.eq = k; if (field(k)) place(k); changed('own'); }
