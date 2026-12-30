// Four clockwork animals for the kitchen, the farm, the brewhouse and the glassworks: what they do for you, what they do at night, and who sends you the drawings. What they look like is in petrig.js.
import { clamp } from './core.js';
import { S, changed } from './state.js';
import { extra as townExtra } from './townlife.js';
import { ING } from './foodstuff.js';
import { gl, own as glassOwn, potCap, made as glassMade } from './glassworks.js';
import * as Gc from './glasscolour.js';
import * as Pets from './pets.js';
import * as F from './food.js';
import * as Fm from './farm.js';
import * as B from './brew.js';

const str = Pets.food9.str, who = k => Pets.out().find(p => p.design === k), nick = it => it.nm || `Your ${Pets.PETS9[it.design].n}`;
// how many points of a bonus each of them gives, from a badly made one to a perfect one
const GIVES = { hedgehog: q => [['taste', .8 + 1.4 * str(q)], ['fresh', .8 + 1.2 * str(q)]], goose: q => [['green', .8 + 1.4 * str(q)], ['herd', .6 + 1.2 * str(q)]], frog: q => [['yeast', .8 + 1.4 * str(q)], ['potent', .6 + 1.2 * str(q)]], salamander: q => [['glow', .8 + 1.4 * str(q)], ['gtouch', .6 + 1.2 * str(q)]] };
townExtra.push(['Clockwork animals', { gives: () => Pets.out().flatMap(p => GIVES[p.design]?.(p.q ?? .6) || []) }]);
const finds = q => 1 + Math.round(2 * str(q)), weeds = q => .10 + .20 * str(q), tends = q => .55 + .35 * str(q), drips = q => potCap() * (.01 + .03 * str(q)), pc = v => `${Math.round(v * 100)}%`;
Object.assign(Pets.food9.lines, {
  hedgehog: q => ['In the kitchen', 'What you cook tastes better, and it stays fresh for longer', `Goes out at night and brings you up to ${finds(q)} things that you can cook`],
  goose: q => ['On the farm', 'Everything grows better, and your animals are easier to keep', `Pulls up ${pc(weeds(q))} of the weeds on every strip, every night`],
  frog: q => ['In the brewhouse', 'The yeast is happier, and your potions are stronger', `Looks after one tun every night, about as well as somebody who gets ${pc(tends(q))}`],
  salamander: q => ['In the glassworks', 'The glass stays hot for longer, and your hands are steadier', 'Licks up what drips next to the pot, and puts it back in overnight'],
});

// ---------- at night ----------
const WILD = ['mushroom', 'chanterelle', 'cep', 'blackberry', 'raspberry', 'blueberry', 'hazelnut', 'walnut', 'chestnut', 'thyme', 'sage', 'parsley', 'garlic', 'apple'].filter(k => ING[k]), list = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`;
function night(L) {
  let p = who('hedgehog'); if (p && WILD.length && S.ck) { const n = finds(p.q ?? .6), h = Math.sin(S.day * 12.9898) * 43758.5453, k = WILD[Math.floor((h - Math.floor(h)) * WILD.length)]; F.add(F.home(), k, n, .75); L.push([`${nick(p)} was out all night. There ${n > 1 ? `are ${n} ${ING[k].n[1]}` : `is ${/^[aeiou]/.test(ING[k].n[0]) ? 'an' : 'a'} ${ING[k].n[0]}`} on the kitchen floor.`, 0]); }
  p = who('goose'); if (p && Fm.own()) { const w = weeds(p.q ?? .6); let n = 0; for (const q of [...(S.fm.f || []), ...(S.fm.g || [])]) if (q?.s === 3 && q.x > .04) { q.x = Math.max(0, q.x * (1 - w) - .02); n++; } if (n > 2 && S.day % 4 === 0) L.push([`${nick(p)} has been up and down your fields all night, and has pulled up a great many weeds.`, 0]); }
  p = who('frog'); if (p && B.own()) { const t = (S.bw.t || []).find(t => !B.ready(t) && t.td < S.day - 1) || (S.bw.t || []).find(t => !B.ready(t) && t.td < S.day); if (t) { t.td = Math.max(t.td, S.day - 1); t.tq.push(clamp(tends(p.q ?? .6))); if (S.day % 3 === 0) L.push([`${nick(p)} spent the night on the lid of a tun, and listened.`, 0]); } }
  p = who('salamander'); if (p && glassOwn()) { const g = gl(); if (g.lit && g.pot > 0 && g.pot < potCap()) { const n = Math.min(potCap() - g.pot, drips(p.q ?? .6)); Gc.pour(Gc.recipe(), n); g.pot = Math.round((g.pot + n) * 100) / 100; changed('stock'); } }
}

// ---------- the drawings ----------
const FROM = [
  ['hedgehog', () => (S.ck?.n || 0) >= 25, 'There’s a parcel from Leonie on the step. “Somebody sold me their grandmother’s cookbooks, and this fell out of the chapter on mushrooms. I think it’s a hedgehog. It’s got wheels in it, so I thought of you.” They’re the drawings for a clockwork animal.'],
  ['goose', () => Fm.own() && (S.fm.h || 0) >= 30, 'Posy Larkin has pushed something under your door. “Grandad always said that a goose is worth three farmhands, and that it only complains half as much. He had these drawings made after the last real one had bitten the vet. We never had the money for it.”'],
  ['frog', () => B.own() && (S.bw.nb || 0) >= 8, 'There’s a roll of paper from Matthias Kroll, tied up with string that smells of hops. “I’ve kept these for thirty years. In the old days there was a frog in every good cellar, and as long as it was singing, the beer was all right. This one won’t eat your flies, I’m afraid.”'],
  ['salamander', () => glassOwn() && glassMade() >= 18, 'Astrid Dorrit has left you a flat tin box. The lid’s black on the inside. “My father saw one in the furnace, when he was a boy. Nobody ever believed him, so he sat down and drew it. He says that you can have it, if you promise to put it back in the fire now and then.”'],
];
export function morning(L) {
  night(L); if (!S.own?.clocks) return; const f = S.pf9 ||= { d: 0 }; if (S.day < f.d) return; for (const [k, ok, t] of FROM) if (!(S.schem || []).includes(k) && ok()) { if (Pets.learn(k)) { f.d = S.day + 2; L.push([t, 0]); } return; } /* never two of them on the same morning */
}
export { WILD as wild9, FROM as from9 };
