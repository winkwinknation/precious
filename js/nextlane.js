// The houses on both sides of the workshop, as you see them from Tinker's Lane, and how you buy them. To the west: the ore house and the counting house (inside: nextdoor.js).
// To the east: the smithy, and the engine room behind the next front. Once a house is yours it has a sign, and you can go straight in.
import { THREE, V3 } from './core.js';
import { M } from './craft_smelt.js';
import { S, NEXT, nextN, nextFor, roomFor, STORE, changed } from './state.js';
import { PLACES } from './city.js';
import { wallLamp } from './build.js';
import { el, toast, close, fmt } from './ui.js';
import * as P from './panels.js';

let G = null;
const SIGN = { next: ['THE ORE HOUSE', '#2f3a2c', '#d8c48a'], next2: ['THE COUNTING HOUSE', '#3a2430', '#e0c48c'], smithy: ['THE SMITHY', '#26282c', '#d8a860'], engine: ['THE ENGINE HOUSE', '#4a221a', '#e2c078'] };
const INTO = { next: 'Go into the ore house', next2: 'Go into the counting house', smithy: 'Go into the smithy', engine: 'Go into the engine room' };

// Finds the four fronts among the houses that have been built, and gives each a lamp, a sign and, for the two that are sold, a board on the door. Runs before the city's geometry is put together.
export function nextStreet(C) {
  const at = (x0, x1, dir) => (C.hs || []).filter(h => Math.abs(h.z - 37) < 1 && !h.sign && h.x > x0 && h.x < x1).sort((a, c) => dir * (a.x - c.x)), W = at(-61, -39.6, -1), E = at(-29, -13, 1), L = { next: W[0], next2: W[1], smithy: E[0], engine: E[1] }, b = C.b; C.nx = {};
  for (const k in L) { const h = L[k]; if (!h) continue; h.nx = k; /* nobody else lives there (doors.js) */ const X = h.x + h.door, zf = h.d / 2, q = h.door + h.dw > h.w / 2 - .2 ? -1 : 1, [t, bg, fg] = SIGN[k];
    b.at(h.x, h.y0, h.z, h.ry); wallLamp(C, h.door - q * 1.0, 1.9, zf + .02); const n = C.sign(t, h.door + q * h.dw, 2.72, zf + (h.J ? h.J + .2 : .1), 2.3, { bg, fg, frame: 0 }), fr = (w, a, x, y) => { const e = new THREE.Mesh(new THREE.BoxGeometry(w, a, .1), M.wood()); e.position.set(x, y, 0); e.castShadow = true; n.add(e); }; for (const s of [-1, 1]) { fr(2.4, .05, 0, s * .3125); fr(.05, .575, s * 1.175, 0); }
    const s = NEXT.some(e => e.id === k) ? C.sign('TO BE SOLD', h.door, 1.58, zf - .12, .94, { bg: '#e9ddc2', fg: '#6a2418', frame: 0 }) : null; b.at(0, 0, 0, 0); PLACES[k] = [X, h.z + zf + 1.0, 0]; C.nx[k] = { n, s, p: V3(X, h.y0 + 1.25, h.z + zf + .05) }; }
}
export function nextSync(C) {
  for (const k in C.nx || {}) { const q = C.nx[k], own = !!S.own[k], i = NEXT.findIndex(e => e.id === k), sale = !own && i >= 0 && nextFor() === i; q.n.visible = own; if (q.s) q.s.visible = sale; if (own || sale) C.spot('nx:' + k, q.p, 2.6, own ? INTO[k] : 'Read the board on the door'); else C.unspot('nx:' + k); }
}

// ---------- buying ----------
const TEXT = [
  ['The house next door to yours', ['A cooper lived here until last winter. The ground floor is one big room with a stone floor, because he needed the space for his barrels.', 'The masons will knock a way through from your workshop, where your bed is now, and carry your bed next door. All your ore moves in there too. Every metal gets a bin of its own, with its name on it.']],
  ['The house beyond the ore house', ['Two sisters who used to make sails have moved down to the harbour. They\u2019ve left the house empty and very clean.', 'The wall between the two houses comes out. Your bars get shelves of their own, sorted by metal, and there\u2019s a cabinet with a drawer for every kind of stone. There are two long tables for sorting, and more shelves for what you\u2019ve made.']],
];
const NAMES = { ore: 'ore', ingot: 'bars', gem: 'stones', piece: 'finished pieces' };
const gains = i => { const was = NEXT[i - 1]?.x || {}, L = Object.keys(NEXT[i].x).filter(k => NEXT[i].x[k] > (was[k] || 1)), t = L.map(k => NAMES[k]), k = NEXT[i].x[L[0]] / (was[L[0]] || 1); return `${k === 2 ? 'Twice' : 'Two and a half times'} as much room for ${t.length > 1 ? t.slice(0, -1).join(', ') + ' and ' + t[t.length - 1] : t[0]}.`; };
const take = i => { const q = NEXT[i]; S.own[q.id] = true; (S.log ||= []).push(`Day ${S.day}. You bought ${i ? 'the counting house' : 'the ore house'}, next to your workshop in Tinker\u2019s Lane.`); changed('own'); G.openNext(q.id); toast(i ? 'The wall is down. The counting house is yours.' : 'There\u2019s a way through now. The ore house is yours.', 'good', 6000); };
export function forSale(i = nextFor()) {
  const q = NEXT[i]; if (!q || S.own[q.id]) return; P.sheet('To be sold', TEXT[i][0], () => [...TEXT[i][1].map(t => el('p', 'note', t)), P.rows(P.row(i ? 'The counting house' : 'The ore house', gains(i), null, P.buy(q.cost, () => take(i)))), S.debt > 0 ? el('p', 'warn', 'The council won\u2019t sell you a house as long as you still owe money for the workshop.') : null], { size: 'mid' });
}
// The line in the sheets for your ore, bars, stones and pieces: what the next house would bring
export function nextRow(k) {
  const n = nextN(), now = NEXT[n - 1]?.x[k] || 1, i = NEXT.findIndex((q, j) => j >= n && (q.x[k] || 1) > now); if (i < 0 || nextFor() < 0) return null; const q = NEXT[i], room = Math.round(roomFor(k, S.st[k]) / now * q.x[k]), wait = i > n;
  return P.rows(P.row(i ? 'The house beyond the ore house' : 'The house next door', `${i ? 'You could take the wall out and put up shelves and cabinets.' : 'You could knock a way through and give every metal a bin of its own.'} Room for ${fmt(room)} ${STORE[k].unit}, with what you have now.${wait ? ' You need the house next door first.' : ''}`, null, P.buy(q.cost, () => take(i), { off: wait || S.debt > 0 })));
}
export const bind = g => { G = g; G.nextRow = nextRow;
  // The workshop is built again with one house more, like it is for the strongroom
  G.openNext = id => { close(true); G.shop = null; if (G.mode === 'shop') { G.mode = 'x'; const old = G.cur; G.cur = { leave: () => old.leave(), dispose() { } }; } return G.toShop(id); };
};
export const use = k => S.own[k] ? k === 'smithy' ? G.toRoom('smithy', 'city') : k === 'engine' ? G.toRoom('engine', 'lane') : G.toShop(k) : forSale();
