// The kit bag: what you take down the mine with you. S.dm is everything that belongs to the newer parts of the mine.
// S.dm.kit { wedges: 2, ... } is what you own, S.dm.pack ['wedges', ...] what goes into the pockets. A pocket holds one kind of thing, and fills itself up again before every trip.
import { S, upv, changed, deal, guildOff } from './state.js'; import { sk } from './skills.js';
import { el, btn, toast } from './ui.js';
import * as P from './panels.js';
import { sfx } from './audio.js';
export const dm = () => { const d = S.dm ||= {}; d.kit ||= {}; d.pack ||= []; return d; };
export const TIME = 300; const FULL = 24; // the most you can own of one kind, and how long the oil and the pasty last, in seconds
export const KIND = {
  wedges: { n: 'Iron wedges', stack: 1, cost: 140, one: 'a set of wedges', many: q => `${q} sets of wedges`, d: 'Five wedges. With these you can open a big block along its vein, or a cracked wall with a hollow behind it. You get them back if you do it well.', own: { t: 'Forge a set, 100 g iron', ok: () => S.own.smithy, can: () => S.ore.fe >= 100, pay: () => { S.ore.fe -= 100; } } },
  powder: { n: 'Blasting powder', stack: 3, cost: 90, one: 'one charge of powder', many: q => `${q} charges of powder`, d: 'Blows a big hole in the rock. A pocket holds three charges.', own: { t: 'Mix one, 12 coal', ok: () => S.own.engine, can: () => (S.eng?.heap || 0) >= 12, pay: () => { S.eng.heap -= 12; } } },
  oil: { n: 'Bright oil', stack: 2, cost: 45, one: 'a flask of bright oil', many: q => `${q} flasks of bright oil`, use: 'Pour it in', d: 'Your lamp is half as bright again for five minutes. A pocket holds two flasks.' },
  food: { n: 'Miner\u2019s pasty', stack: 2, cost: 30, one: 'a pasty', many: q => `${q} pasties`, use: 'Eat it', d: 'You dig a fifth faster for five minutes. A pocket holds two.' },
};
export const open = () => S.permit >= 1 || S.up.pick >= 1 || !!S.seen.wedges, pockets = () => upv('kit') || 2, own = k => dm().kit[k] || 0, packed = () => dm().pack.filter(k => KIND[k]).slice(0, pockets()), more = { n: () => 0 }, /* what a clockwork tortoise carries on top of it (pets.js) */ stack = k => KIND[k].stack + more.n(), inBag = k => packed().includes(k) ? Math.min(own(k), stack(k)) : 0;
const count = (k, n) => n === 1 ? KIND[k].one : KIND[k].many(n), join = L => L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}` : L[0];
export const line = () => { const L = packed().filter(k => inBag(k)).map(k => count(k, inBag(k))); return L.length ? `You are taking ${join(L)}.` : 'There is nothing in it. Wedges and powder would come in handy.'; };
// What a trip knows of it (m.o.kit)
export function take() { const L = {}; for (const k in KIND) L[k] = inBag(k); return { L, n: k => L[k] || 0, use(k) { if (!(L[k] > 0)) return false; if (Math.random() < sk('w:kitx')) { setTimeout(() => toast('That one isn\u2019t used up. You still have it in your bag.', 'good', 3000), 900); return true; } L[k]--; dm().kit[k] = Math.max(0, own(k) - 1); changed('kit'); return true; }, back(k) { L[k] = (L[k] || 0) + 1; dm().kit[k] = own(k) + 1; changed('kit'); }, first: !own('wedges') && !S.seen.wedges && !S.stat.blocks, /* the set that lies in front of the first block */ gift() { add('wedges'); L.wedges = (L.wedges || 0) + 1; } }; }
// Down in the camp: the pockets again, out of what you own. dry: only whether there is anything to do
export function refill(K, dry) { let n = 0; for (const k in KIND) { const q = inBag(k); if (q > (K?.L[k] || 0)) { n++; if (!dry) K.L[k] = q; } } if (n && !dry) changed('kit'); return n > 0; }
export const add = (k, n = 1) => { const d = dm(); d.kit[k] = Math.min(FULL, own(k) + n); if (!d.pack.includes(k) && packed().length < pockets()) d.pack.push(k); changed('kit'); };
// ---------- packing ----------
export function sheet(back) {
  P.sheet('Your kit bag', () => `${packed().length} of ${pockets()} pockets in use`, draw => {
    const d = dm(), L = Object.keys(KIND).map(k => { const K = KIND[k], n = own(k), on = packed().includes(k), full = packed().length >= pockets(), c = Math.round(deal('bram', K.cost) * Math.min(1, guildOff('delve') / guildOff('mine'))), A = [n ? btn(on ? 'Leave it here' : 'Pack it', () => { if (on) d.pack = packed().filter(q => q !== k); else d.pack = [...packed(), k]; sfx('tick'); changed('kit'); draw(); }, { off: !on && full, pri: !on }) : null, K.own?.ok() ? btn(K.own.t, () => { K.own.pay(); add(k); sfx('clank', .5); draw(); }, { off: !K.own.can() || n >= FULL }) : null, P.buy(c, () => { add(k); draw(); }, { off: n >= FULL })].filter(Boolean); if (n) A[A.length - 1].classList.remove('pri'); return P.row(K.n, `${K.d} ${n ? `You own ${n}${on ? `, and ${n > stack(k) ? `${stack(k) > 1 ? `${stack(k)} of them are` : 'one of them is'}` : n > 1 ? 'they are' : 'it is'} in your bag` : ''}.` : 'You have none.'}`, null, el('div', 'acts kit', ...A)); });
    return [el('p', 'note', 'Whatever you pack goes down the mine with you, and the pockets fill themselves up again before every trip. Bram sells it all, and a bag with more pockets too.'), P.rows(...L), back ? el('div', 'acts', btn('Go on to the mine', back, { pri: 1, key: 'E', code: 'KeyE' })) : null];
  }, { size: 'mid' });
}
export const row = back => open() ? P.row('Your kit bag', line(), null, btn('Open', () => sheet(back))) : null;
// ---------- in the mine ----------
// The things in it that you can use straight from the bag (panels.js bag())
export function bagRows(m, draw) {
  const K = m?.o?.kit; if (!K?.L) return []; const L = Object.keys(KIND).filter(k => K.n(k)); if (!L.length) return []; return [P.h4('In your kit bag'), P.rows(...L.map(k => P.row(KIND[k].n, k === 'wedges' ? 'Set them in a big block with a vein running through it, or in a wall that is cracked from top to bottom.' : k === 'powder' ? m.hall ? 'Not in here.' : 'Look at the rock from close by, and light the fuse.' : left(m, k) ? `Lasts for another ${mins(left(m, k))}.` : KIND[k].d.split('.')[0] + '.', String(K.n(k)), KIND[k].use ? btn(KIND[k].use, () => { eat(m, k); draw(); }) : null)))];
}
const T = { oil: 'oilT', food: 'fedT' }; export const left = (m, k) => Math.max(0, (m[T[k]] || 0) - m.t); const mins = s => s > 90 ? `${Math.round(s / 60)} minutes` : s > 50 ? 'minute' : `${Math.ceil(s)} seconds`;
export function eat(m, k) { if (!m.o.kit.use(k)) return; m[T[k]] = Math.max(m.t, m[T[k]] || 0) + TIME; sfx(k === 'oil' ? 'ignite' : 'leaf'); toast(k === 'oil' ? 'The flame turns white, and suddenly you can see to the end of the gallery.' : 'Beef, turnip and a lot of pepper. You could dig all day.', 'good', 4200); }

