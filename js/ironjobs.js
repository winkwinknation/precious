// The slate next to the door of the forge: who needs what made of iron. Nobody has to have a stall to earn their living at the anvil.
// S.smi.ord: [{ id, who, say, d: what, n: how many, q: at least, pay, due }], S.smi.odn: how many have been handed over
import { S, DESIGNS, itemValue, itemName, earn, changed } from './state.js';
import { clamp, RNG } from './core.js';
import { IRON, knows, count } from './ironware.js';
import { plan } from './smithing.js';
import { XP, gain } from './skills.js';
import { warm } from './folk.js';
import * as Rp from './repute.js';
import * as P from './panels.js';
import { btn, close, crowns, toast } from './ui.js';
import { sfx } from './audio.js';

let G = null; export const bind = g => { G = g; g.irons = slate; };
const WHO = [
  ['Gudrun Thwaite', 'The mare has lost one again. It’s the left one, at the back.', 'iwshoe'],
  ['The coalman', 'For my grey. He’s on the cobbles all day long.', 'iwshoe'],
  ['Dorcas Finch', 'For the aprons in the bakery. The old one came out of the wall.', 'iwhook'],
  ['Sister Agathe', 'So that people can hang up their coats next to the beds.', 'iwhook'],
  ['Brother Osmund', 'For the gate to the churchyard. It drags on the ground.', 'iwhinge'],
  ['The harbour office', 'For the door of the boat shed. The salt eats them.', 'iwhinge iwnails'],
  ['Anselm Birk', 'I’m out of nails again. The long ones, please.', 'iwnails'],
  ['A roofer from the Commons', 'Half of the slates in my street are loose since the storm.', 'iwnails'],
  ['A family on the Millstream', 'The shutter in the children’s room bangs all night.', 'iwhinge iwhook'],
  ['Alban Grice', 'For the sign over the shop. It hangs too low, and people hit their heads.', 'iwbrack'],
  ['Mina', 'For the lamp over the counter in the tea house.', 'iwbrack iwhook'],
  ['Roz Tarry', 'Ours is bent, and the fire in the taproom is a large one.', 'iwpoker'],
  ['Wilhelmina Ross', 'The old one is too short. I keep burning my fingers.', 'iwpoker'],
  ['A fisherman from the quay', 'It has to stay sharp for a whole day of cleaning fish.', 'iwknife'],
  ['Tobit Marl', 'For my wife. She says that a good one lasts for thirty years.', 'iwknife iwpan'],
  ['A couple with a new house', 'We’ve got a stove now, and nothing to put on it.', 'iwpan'],
];
const st = () => { const s = S.smi ||= {}; s.ord ||= []; return s; }, MANY = { iwshoe: 4, iwnails: 3, iwhook: 3, iwhinge: 2, iwbrack: 2 };
const homeStep = id => S.hm === 'smith' && !!S.hs?.smith?.st?.[id]; // what you have built at home (h_smith.js)
export const max = () => 3 + (homeStep('lamp') ? 1 : 0), fits = o => S.items.filter(i => i.design === o.d && !i.l9 && i.q >= o.q - .004).sort((a, b) => a.q - b.q);
function make(r) {
  const L = knows().filter(d => IRON[d] && WHO.some(w => w[2].split(' ').includes(d))), O = st().ord, free = L.filter(d => !O.some(o => o.d === d)), A = free.length ? free : L; if (!A.length) return null;
  const d = A[Math.floor(Math.pow(r(), .8) * A.length)], D = IRON[d], used = O.map(o => o.who), M = WHO.filter(w => w[2].split(' ').includes(d)), M2 = M.filter(w => !used.includes(w[0])), w = (M2.length ? M2 : M)[Math.floor(r() * (M2.length || M.length))], c = count();
  const n = 1 + Math.floor(r() * clamp(c / 6 + .5, 0, (MANY[d] || 1) - .01)), q = Math.round(Math.min(.82, .38 + .05 * D.rank + Math.min(.2, c * .007) + r() * .12) * 100) / 100, v = itemValue({ design: d, comp: { fe: 1 }, gems: [], skip: [], sc: {}, q: Math.max(.72, q), done: 1 });
  return { id: S.id++, who: w[0], say: w[1], d, n, q, pay: Math.max(14, Math.round(v * n * (1.3 + r() * .3) * (homeStep('hooks') ? 1.1 : 1))), due: S.day + 5 + n + D.rank };
}
export function refill(L) { if (!S.own.smithy && S.hm !== 'smith') return; const s = st(), r = RNG(557 + (s.odn || 0) * 7 + S.day * 13 + s.ord.length); s.ord = s.ord.filter(o => o.due >= S.day); let k = 0; while (s.ord.length < max() && k < 2) { const o = make(r); if (!o) break; s.ord.push(o); k++; } if (k && L && !S.seen.iords) { S.seen.iords = 1; L.push('Somebody has written on the slate next to the door of your forge what they need.'); } }
const wish = o => `${o.n > 1 ? `${['', '', 'Two', 'Three', 'Four'][o.n]} of them, each` : 'Has to be'} judged ${Math.round(o.q * 100)} or better`;
export function slate() {
  P.sheet('The slate', () => st().ord.length ? 'People write up what they need' : 'Nothing on it today', draw => { const L = st().ord; return [L.length ? P.rows(...L.map(o => { const M = fits(o), can = M.length >= o.n; return P.row(`${DESIGNS[o.d].name} for ${o.who}`, `“${o.say}” ${wish(o)}. Wanted by day ${o.due}.${o.n > 1 ? ` You have ${Math.min(M.length, o.n)} of ${o.n}.` : ''}`, null, can ? btn('Hand it over', () => { deliver(o); draw(); }, { pri: 1, note: crowns(o.pay) }) : btn('Make it', () => plan(o.d), { note: `Pays ${crowns(o.pay)}` })); })) : P.empty('No orders today. People come by every morning.')]; }, { size: 'mid' });
}
function deliver(o) {
  const L = fits(o).slice(0, o.n), s = st(), q = L.reduce((a, i) => a + i.q, 0) / L.length, name = itemName(L[0]); for (const it of L) G.take(it); s.ord = s.ord.filter(x => x !== o); s.odn = (s.odn || 0) + 1; earn(o.pay); sfx('coins', 8); gain(XP.order + XP.sold(o.pay)); S.stat.sold++; Rp.did('prompt', 1.2);
  S.rep.commons += 1; S.rep.renown += .4 + q; warm('sunniva', 1); (S.today ||= []).push([o.n > 1 ? `${o.n} × ${name}` : name, o.pay, `You made it for ${o.who}`]); toast(`${o.who} paid ${crowns(o.pay)}.`, 'good', 5000); changed('stock'); G.save();
}
void close;
