// Finding the special mixtures (blends.js): a drop on the tongs at the furnace, scraps of paper out of chests, what Corwin remembers, and the page in the ledger.
import { S, METALS, MK, known, alloy, changed, room, upk, skimmed, fire } from './state.js'; import { BLENDS, taste, clash, CLASH } from './blends.js';
import { el, btn, toast } from './ui.js'; import { sfx } from './audio.js'; import { gain } from './skills.js'; import * as Wear from './wear.js';
const IDS = Object.keys(BLENDS).filter(id => !BLENDS[id].dun), low = k => METALS[k].name.toLowerCase(), cap = t => t[0].toUpperCase() + t.slice(1);
/* orrin can only be made in the great forge under the mountain (dun.js), and no hint about it ever turns up anywhere else. fire.deep is set while you are there */
export const has = id => !!S.bl?.[id], tooCold = comp => { const b = alloy(comp).bl; return !!b && !!BLENDS[b].dun && !fire.deep; }, count = () => IDS.filter(has).length, all = IDS.length;
export const any = () => ['ro', 'ho', 'sy', 'be', 'pk', 'as', 'ls', 'ev'].some(known) || count() > 0; // nobody hears about them before the first of the new metals
export const parts = id => { const r = BLENDS[id].r; return Object.keys(r).sort((a, b) => r[b] - r[a]).map(k => `${Math.round(r[k] * 100)}% ${low(k)}`).join(', '); };
// What a mixture does when you wear it, in one line
export const does = id => { const p = Wear.partsOf({ design: 'bangle', comp: BLENDS[id].r, gems: [], q: .9, sc: {}, skip: [] }).find(p => p.bl); return p ? `In a bracelet: ${Wear.say(p.b, Wear.soft(p.b, p.v)).replace(/^./, c => c.toLowerCase())}.` : ''; };
export const nameNow = c => { const a = alloy(c); return a.bl && !has(a.bl) ? alloy(c, 1) : a; }; // the furnace doesn't tell you before you've tried it

export function discover(id) {
  if (has(id)) return false; (S.bl ||= {})[id] = S.day; const n = count(), B = BLENDS[id]; sfx('quest'); toast(`You’ve found a new mixture: ${B.n}. ${B.d}`, 'good', 9000); gain(60); (S.log ||= []).push(`Day ${S.day}. Found a new mixture: ${B.n}.`);
  if (!B.dun && (n === 8 || n === all)) setTimeout(() => toast(n === all ? 'You know every special mixture there is. What they do when you wear them is now 30% stronger.' : 'You’ve found half of the special mixtures. What they do when you wear them is now 15% stronger.', 'good', 9000), 4200); changed('stock'); changed('own'); changed('wear'); return true;
}
export const poured = comp => { const a = alloy(comp); if (a.bl) discover(a.bl); };

// ---------- what doesn't go together ----------
export const knows = c => c && !!S.blc?.[c.id], both = c => c.a ? `${METALS[c.a].name} and ${low(c.b)}` : 'Five metals or more';
export function learn(c) { if (knows(c)) return false; (S.blc ||= {})[c.id] = S.day; changed('own'); return true; }
export const badOf = comp => clash(alloy(comp).f);
export const warn = comp => { const c = badOf(comp); return knows(c) ? `${both(c)} don’t go together. This bar would break.` : ''; };
// A whole bar has broken: a third of it can be saved, and the rest is slag
export function ruined(r, c) { const back = {}; for (const k of MK) if (r.comp[k]) { back[k] = r.mass * r.comp[k] / 3; S.ore[k] += back[k]; } const sl = Math.round(r.mass * 2 / 3); S.slag = (S.slag || 0) + sl; learn(c); toast(`The bar is ruined. You save ${Math.round(r.mass / 3)} grams of the metal, and the rest is ${sl} grams of slag. ${both(c)} don’t go together, and that’s in your ledger now.`, 'bad', 10000); changed('stock'); }
export { skimmed }; export const FLUX = 10, GLASS = 60;
// What can be done with slag. o: { on, set } the slag that goes on top of the next melt
export function slag(o, draw, toggle) {
  const n = Math.floor(S.slag || 0); if (!n && !S.stat.slag && !S.blc) return []; const full = room('gem') < 1;
  return [el('h4', '', `Slag: ${n} grams`), el('p', 'note', 'Ground up and scattered on a melt, it soaks up the dirt. And if you let it cool down slowly, over a whole night’s embers, it turns into glass that you can cut like a stone.'), toggle(`Scatter ${FLUX} grams on this melt: less to skim off, and a better bar`, o.on && n >= FLUX, v => { o.on = v && n >= FLUX; draw(); }),
    el('div', 'tabs', btn(`Make slag glass, ${GLASS} grams`, () => { S.slag -= GLASS; S.stat.slag = (S.stat.slag || 0) + 1; const s = { gem: 'slagglass', ct: Math.round((4 + Math.random() * 6) * 10) / 10, clarity: Math.round((.62 + Math.random() * .34) * 100) / 100, seed: Math.floor(20 + Math.random() * 9000) }; S.rough.push(s); sfx('gem'); toast(`The slag has turned into glass, ${s.ct.toFixed(1)} carats of it. It’s with your rough stones.`, 'good', 6000); changed('stock'); draw(); }, { off: n < GLASS || full }), full ? el('small', '', 'There is no room for another rough stone.') : null)];
}
// How much fits into one bar: the mould holds so much new ore, and bars go on top of it
export const joint = () => upk('mould').j;
// Bars of the same metal that could be one bar. pick(list)
export function join(bars, pick) { const M = new Map(); for (const b of S.ingots) { if (b.ps) continue; const a = alloy(b.comp); M.has(a.key) ? M.get(a.key).L.push(b) : M.set(a.key, { n: nameNow(b.comp).name, L: [b] }); } const L = [...M.values()].filter(q => q.L.length > 1); if (!L.length) return null; const mx = joint(); return el('div', 'tabs', ...L.slice(0, 8).map(q => { const P = []; let m = 0; for (const b of q.L.slice().sort((a, b) => a.mass - b.mass)) if (m + b.mass <= mx) { P.push(b); m += b.mass; } const on = P.length > 1 && P.every(b => bars.has(b)); return btn(`${q.n.split(',')[0]}: ${P.length} bars into one, ${Math.round(m)} g`, () => pick(on ? [] : P), { off: P.length < 2, cls: on ? 'on' : '' }); })); }

// A test bar: ten grams of what is on the scales. g: the ore on it, bars: the bars on it, c: all of it together
export const TEST = 10;
export function drop(g, bars, c) {
  const m = MK.reduce((a, k) => a + c[k], 0); if (m < TEST) return; const f = alloy(c).f; for (const k of MK) if (g[k]) { const t = g[k] / m * TEST; S.ore[k] = Math.max(0, S.ore[k] - t); g[k] = Math.min(g[k], Math.floor(S.ore[k])); } for (const b of bars) b.mass = Math.round((b.mass - b.mass / m * TEST) * 10) / 10; S.ingots = S.ingots.filter(b => b.mass >= 1); for (const b of bars) if (b.mass < 1 && bars.delete) bars.delete(b); sfx('hiss');
  const t = taste(f, id => has(id) || BLENDS[id].dun && !fire.deep), cl = clash(f); let w = 'It’s an ordinary bar. There’s nothing special about it.', good = 0;
  if (cl) { learn(cl); S.slag = (S.slag || 0) + TEST; sfx('crack'); w = `It breaks as soon as it’s cold. ${cl.why}`; good = -1; }
  else if (t?.hit) { if (discover(t.hit)) { w = `This is it: ${BLENDS[t.hit].n.toLowerCase()}!`; good = 3; } else { w = `That’s ${BLENDS[t.hit].n.toLowerCase()}. You know that one.`; good = 3; } }
  else if (t?.near) { const B = BLENDS[t.id], odd = t.r > .045 && MK.filter(k => !(k in B.r) && f[k] > 0).sort((a, b) => f[b] - f[a])[0], M = low(t.k); good = 3 - t.near;
    w = odd && t.near < 3 ? `A pattern begins to form in it, and then it falls apart. The ${low(odd)} doesn’t belong in there.` : t.near === 1 ? `There’s a pattern on one side of it, and the other side is plain. You’re very close. It wants a little ${t.much ? 'less' : 'more'} ${M}.` : t.near === 2 ? 'It shimmers when you turn it. There’s something in this, but the amounts aren’t right.' : 'Something moved in it while it was cooling down, and then it was gone. These metals like each other, but not in these amounts.'; }
  else if (t?.miss) w = 'It took a long time to set, as if it were waiting for something. There’s a metal missing from it.';
  const F = {}; for (const k of MK) if (f[k] >= .005) F[k] = Math.round(f[k] * 100) / 100; S.blt = [{ f: F, w, good }, ...(S.blt || []).filter(q => JSON.stringify(q.f) !== JSON.stringify(F))].slice(0, 6); return S.blt[0];
}

// Hints. Only for mixtures that you have all the metals for.
const open = () => IDS.filter(id => !has(id) && !(S.blh || []).includes(id) && Object.keys(BLENDS[id].r).every(known));
export const more = () => open().length;
export function hint(from) { const L = open(); if (!any() || !L.length) return null; const id = L.sort((a, b) => Object.keys(BLENDS[a].r).length - Object.keys(BLENDS[b].r).length)[0]; (S.blh ||= []).push(id); sfx('page'); toast(`${from} “${BLENDS[id].q}” It’s in your ledger now, with the metal.`, 'good', 9000); changed('own'); return id; }
export function scrap(m, f) { if (!any() || !['iron', 'cache', 'coffer', 'vault', 'cask'].includes(f.k)) return; if (!open().length || m.rnd() > (f.k === 'iron' ? .3 : .6)) return; setTimeout(() => hint('There’s a scrap of paper at the bottom of the chest. Somebody who poured metal has written on it:'), 1600); }
// Corwin has Thale's old notebooks, and finds you something in them once a day
export function corwin(draw) { if (!any()) return []; const n = open().length, wait = S.bld === S.day; return [el('h4', '', 'Mixtures'), el('div', 'rows', el('div', 'row', el('div', '', el('b', '', 'Thale’s notebooks'), el('small', '', 'Osric Thale tried to mix everything with everything, and he wrote it all down in riddles so that nobody could copy it. Corwin still has the notebooks.')), el('span'), n ? btn(wait ? 'Tomorrow' : 'Look for something', () => { S.bld = S.day; hint('Corwin turns a few pages and reads:'); draw(); }, { off: wait }) : el('span', '', 'Nothing new for you')))]; }

// At the furnace: what the last drops did
export const tries = () => (S.blt || []).length ? [el('h4', '', 'Your last test bars'), el('div', 'rows', ...S.blt.slice(0, 4).map(q => el('div', 'row', el('div', '', el('b', '', Object.keys(q.f).sort((a, b) => q.f[b] - q.f[a]).map(k => `${Math.round(q.f[k] * 100)}% ${low(k)}`).join(', ')), el('small', '', q.w)))))] : [];
// The page in the ledger. pic(id): a picture of a bar
export function page(pic) {
  if (!any()) return []; const L = IDS.filter(has), H = (S.blh || []).filter(id => !has(id)), left = all - L.length - H.length, O = Object.keys(BLENDS).filter(id => BLENDS[id].dun && has(id));
  return [el('h4', '', `Special mixtures: ${L.length} of ${all}`), el('p', 'note', 'Some metals make something new when you mix them in the right amounts. It looks different, it’s worth more, and it does something of its own when you wear it. Others don’t go together at all, and break. Pour a small test bar at the furnace before you risk a whole one.'),
    ...(L.length ? [el('div', 'grid', ...L.map(id => el('div', 'cell', pic(id), el('b', '', BLENDS[id].n), el('small', '', `${cap(parts(id))}. ${does(id)}`))))] : []),
    ...(O.length ? [el('h4', '', 'The metal of Dun Orrin'), el('div', 'grid', ...O.map(id => el('div', 'cell', pic(id), el('b', '', BLENDS[id].n), el('small', '', `${cap(parts(id))}. It can only be melted in the great furnace. ${does(id)}`))))] : []), ...(H.length ? [el('h4', '', 'What somebody wrote down'), el('div', 'rows', ...H.map(id => el('div', 'row', el('div', '', el('small', '', `“${BLENDS[id].q}”`)))))] : []), ...(left ? [el('p', 'note', `${H.length || L.length ? `There are ${left} more that you know nothing about yet.` : 'You know nothing about any of them yet.'} Corwin has some old notebooks, and there may be a scrap of paper in a chest.`)] : []), ...(Object.keys(S.blc || {}).length ? [el('h4', '', 'What doesn’t go together'), el('div', 'rows', ...[...CLASH.map(([a, b, why]) => ({ id: a + '+' + b, a, b, why })), { id: 'many', why: 'Four metals in one bar are the most that hold together.' }].filter(knows).map(c => el('div', 'row', el('div', '', el('b', '', both(c)), el('small', '', c.why)))))] : [])];
}