// The houses on both sides of the workshop, as you see them from Tinker's Lane, and how you buy them. To the west: the ore house and the counting house (inside: nextdoor.js).
// To the east: the smithy, and the engine room behind the next front. Once a house is yours it has a sign, and you can go straight in.
import { THREE, V3 } from './core.js';
import { M } from './craft_smelt.js';
import { S, NEXT, nextN, nextFor, roomFor, STORE, changed } from './state.js';
import { PLACES } from './city.js';
import { Builder } from './world.js';
import { wallLamp } from './build.js';
import { el, toast, close, fmt } from './ui.js';
import * as P from './panels.js'; import { start9 } from './story.js'; import { trades$cameAs as cameAs } from './core.js';

let G = null;
const SIGN = { next: 'THE ORE HOUSE', next2: 'THE COUNTING HOUSE', smithy: 'THE SMITHY', engine: 'THE ENGINE HOUSE' }, INK = { bg: '#3a2c22', fg: '#b89a5c', frame: 0 }; // painted like the sign on the workshop
const INTO = { next: 'Go into the ore house', next2: 'Go into the counting house', smithy: 'Go into the smithy', engine: 'Go into the engine room' };

// Two houses on each side. They aren't part of the city's own geometry: each side is one small set that is put up again when something in it has become yours. Until then a house looks the way it always did.
// Once it is yours the masons do it up like the workshop: the same timber, plaster, shutters and stone, the same height, one long roof, and no gap left between them.
const SIDES = [['next2', 'next'], ['smithy', 'engine']];
// Whoever didn't begin in the workshop next door comes to Sunniva through her own door in the lane, whether the smithy belongs to them or not
const hers = k => k === 'smithy' && !!S && !S.own?.[k] && cameAs(S) !== 'gold';
// The row of houses (build.js) only says where each of them stands
export function nextPlan(C, k, a, seed) { (C.nxP ||= {})[k] = { a, seed }; const [x, z, w, d] = a; C.b.at(0, 0, 0, 0); C.b.solid(x, z, w + .1, d + .1); }
function front(C, k) {
  const { a: [x, z, w, d, o], seed } = C.nxP[k], own = !!S.own[k], H = C.home, hs = C.hs; C.hs = [];
  if (!own) C.house(x, z, 0, w, d, { ...o, seed, out: 0 });
  else { const l = k === 'smithy' ? H.x + 5 : x - w / 2 - .002, r = k === 'next' ? H.x - 5 : x + w / 2 + .002, K = H.K; C.house((l + r) / 2, H.z, 0, r - l - .004, 8, { like: K, wc: K.wc, g: 'rubble', style: 'tim', sh: K.sh, tim: K.tim, rc: K.rc, roof: K.roof, rh: H.h.rh, fl: 2, front: false, plain: 1, oriel: 0, gate: 0, bk: o.bk, door: o.jd, dc: [.06, .15, .13], ends: [0, 0], seed, out: 0 }); }
  const h = C.hs[0] || { x, z, d, w, ry: 0, y0: 0, door: 0, dw: 1.1 }; C.hs = hs; /* a house without a door of its own still gets its lamp in the middle */ const b = C.b, X = h.x + h.door, zf = h.d / 2, q = h.door + h.dw > h.w / 2 - .2 ? -1 : 1; b.at(h.x, h.y0, h.z, h.ry); wallLamp(C, h.door - q * 1.0, 1.9, zf + .02);
  const n = own || hers(k) ? C.sign(SIGN[k], h.door + q * h.dw, 2.72, zf + (h.J ? h.J + .24 : .1), 2.3, INK) : null; if (n) { const fr = (w, a, x, y) => { const e = new THREE.Mesh(new THREE.BoxGeometry(w, a, .1), M.wood()); e.position.set(x, y, 0); e.castShadow = true; n.add(e); }; for (const s of [-1, 1]) { fr(2.4, .05, 0, s * .3125); fr(.05, .575, s * 1.175, 0); } }
  const s = !own && NEXT.some(e => e.id === k) ? C.sign('TO BE SOLD', h.door, 1.58, zf - .12, .94, { bg: '#e9ddc2', fg: '#6a2418', frame: 0 }) : null; b.at(0, 0, 0, 0); PLACES[k] = [X, h.z + zf + 1.0, 0]; C.nx[k] = { s, p: V3(X, h.y0 + 1.25, h.z + zf + .05) };
}
function side(C, i) {
  const L = SIDES[i].filter(k => C.nxP?.[k]), key = L.map(k => S?.own?.[k] ? 1 : hers(k) ? 2 : 0).join(''), was = (C.nxG ||= [])[i]; if (!L.length || !C.home || was?.key === key) return; if (was) { C.scene.remove(was.g); was.g.traverse(o => o.geometry?.dispose()); }
  const g = new THREE.Group(), keep = [C.b, C.scene, C.chim], b = new Builder(500); b.mats = C.b.mats; C.b = b; C.scene = g; C.chim = []; try { for (const k of L) front(C, k); b.build(g, { noCast: ['pane', 'hole', 'mirror', 'signs'] }); } finally { [C.b, C.scene, C.chim] = keep; } C.scene.add(g); C.nxG[i] = { g, key }; g.updateMatrixWorld(true);
}
export function nextStreet(C) { C.nx = {}; for (const i of [0, 1]) side(C, i); }
export function nextSync(C) {
  nextSides(C); for (const k in C.nx || {}) { const q = C.nx[k], own = !!S.own[k], i = NEXT.findIndex(e => e.id === k), sale = !own && i >= 0 && nextFor() === i; if (q.s) q.s.visible = sale; if (own || sale || hers(k)) C.spot('nx:' + k, q.p, 2.6, own || hers(k) ? INTO[k] : 'Read the board on the door'); else C.unspot('nx:' + k); }
}
export const street = []; // other houses that change once they are yours (tavernbook.js)
const nextSides = C => { for (const i of [0, 1]) side(C, i); for (const f of street) f(C); };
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
const far = () => P.note('To be sold', ['There’s a card in the window. The house is dry and empty, and it’s only sold together with the workshop next to it.']);
export const use = k => S.own[k] || hers(k) ? k === 'smithy' ? G.toRoom('smithy', 'city') : k === 'engine' ? G.toRoom('engine', 'lane') : G.toShop(k) : start9.here?.() === false ? far() : forSale();
