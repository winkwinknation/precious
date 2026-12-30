// What lies in the wine cellar of Hollin House. It is cool and even down there, so that everything which gets better with age gets better faster than in the brewhouse.
// You bring barrels and bottles over from the brewhouse and take them back when you want to sell them, and whatever lies here can go on the table when you have guests (dinner.js). Without a brewhouse you can still buy a case of wine.
// S.mn.cel: c barrels { k, n, q, r: how many days old, m, id }, b bottles { k, n, q, r }, tm: when it was last looked at. The room is in manorcellar.js
import { clamp } from './core.js';
import { S, pay, changed } from './state.js';
import { el, btn, fmt, crowns, close, toast } from './ui.js';
import { sfx } from './audio.js';
import { sk } from './skills.js';
import * as P from './panels.js';
import * as B from './brew.js';
import * as BB from './brewbook.js';
import * as F from './food.js';
import { cask, chalkOn } from './brewroom.js';
import { own as ROOM9 } from './manorcellar.js';
import * as Manor from './manor.js';

let G = null; const K = P.kit, id9 = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6), pct = q => Math.round(q * 100), many = (n, a) => `${n} ${n === 1 ? a : a + 's'}`;
export const open = () => !!S.mn?.done?.mcellar, stage = () => open() ? Manor.stageOf('mcellar') : 0, casks = () => [0, 6, 9, 12][stage()], racks = () => [0, 72, 120, 180][stage()], faster = () => [1, 1.5, 1.75, 2][stage()];
export const cel = () => { const c = (S.mn ||= {}).cel ||= { c: [], b: [] }; c.tm ??= B.now(); return c; };
const sum = L => L.reduce((a, c) => a + c.n, 0);
export function tick() { if (!open() || !S.mn.cel) return; const c = cel(), t = B.now(), d = Math.min(t - c.tm, 24 * 60) / 24; c.tm = t; if (d <= 0) return; const sp = faster() * (1 + sk('w:cellar') + .08 * sk('bage')); for (const q of c.c) q.r += d * sp; for (const q of c.b) q.r += d * sp * (B.def(q.k)?.a[2] ? 0 : .75); }
// Bottles of the same kind, about as good and about as old, lie together
const lay = (L, c, n, bot) => { const e = L.find(o => o.k === c.k && Math.abs(o.q - c.q) < .02 && Math.abs(o.r - c.r) < 1 && (bot || !o.m && !c.m)); if (e) { e.r = (e.r * e.n + c.r * n) / (e.n + n); e.n += n; } else L.push({ ...c, id: id9(), n }); };
const off = (L, c, n) => { c.n -= n; if (c.n < 1) L.splice(L.indexOf(c), 1); };
function down(c, bot) { // from the brewhouse into the cellar
  const M = cel(), b = B.bw(), n = Math.min(c.n, bot ? racks() - sum(M.b) : casks() - sum(M.c)); if (n < 1) return toast(bot ? 'The shelves are full.' : 'There is no room for another barrel.', 'bad'); lay(bot ? M.b : M.c, c, n, bot); off(bot ? b.b : b.c, c, n); if (!bot) { b.br.n = Math.max(0, b.br.n - n); b.br.o = Math.min(b.br.o || 0, b.br.n); } sfx(bot ? 'chisel' : 'set', .5); changed('brew'); G.save?.();
}
function up(c, bot) { // and back again
  const M = cel(), b = B.bw(); let n = c.n; if (!bot) { n = Math.min(n, B.racks() - B.used()); if (n < 1) return toast('The cellar of the brewhouse is full.', 'bad'); b.br.n += n; } lay(bot ? b.b : b.c, c, n, bot); off(bot ? M.b : M.c, c, n); sfx(bot ? 'chisel' : 'set', .5); changed('brew'); G.save?.();
}
// One glass out of a lot in the cellar. A barrel that is empty goes back to the brewhouse
export function pour(c, bot) { const M = cel(), r = { k: c.k, q: clamp(c.q * Math.min(1.25, B.ageK(c.k, c.r))) }; if (bot) off(M.b, c, 1); else { c.m = (c.m || 0) + 1; if (c.m >= B.MUGS) { c.m = 0; off(M.c, c, 1); if (B.own()) B.bw().br.n++; } } changed('brew'); return r; }
export const all = () => [...cel().b.map(c => ({ c, bot: 1, at: 'here' })), ...cel().c.map(c => ({ c, bot: 0, at: 'here' }))];

const CASE = ['wine', 'white'], costs = k => Math.round(12 * 3.1 * B.def(k).v * F.foodK() * .92);
function buy(k) { if (racks() - sum(cel().b) < 12) return toast('There is no room for twelve more bottles.', 'bad'); if (!pay(costs(k))) return toast('You don’t have enough money for that.', 'bad'); lay(cel().b, { k, q: .7, r: 3, d: S.day }, 12, 1); sfx('coins', 5); changed('brew'); G.save?.(); }
const line = (name, d, pic, b) => el('div', 'row pr wi', pic, el('div', '', el('b', '', name), el('small', '', d)), b);
const row = (c, bot, here, draw) => { const D = B.def(c.k), a = D.a; return line(`${D.n}, ${many(c.n, bot ? 'bottle' : 'barrel')}`, `Judged ${pct(c.q)}, ${many(Math.floor(c.r), 'day')} old. ${B.ageSay(c)}.${a[0] && a[1] > .1 && c.r < a[0] ? ` At its best after ${a[0]}.` : ''}`, BB.pic(c.k), el('div', 'acts', here ? btn('Take a glass', () => { if (!F.ck().fx || typeof F.ck().fx !== 'object') F.ck().fx = {}; const r = pour(c, bot); BB.drunk(r); draw(); }) : null, btn(here ? 'Take it back' : 'Bring it here', () => { (here ? up : down)(c, bot); draw(); }, { pri: !here, off: here && !B.own() }))); };
let tab = 'b';
export function book(t) {
  if (t) tab = t; tick(); B.tick(); P.sheet('The wine cellar', () => `Everything ages ${['', 'half as fast again', 'three quarters faster', 'twice as fast'][stage()]} as in the brewhouse`.replace('faster as', 'faster than'), draw => {
    const M = cel(), bot = tab === 'b', L = bot ? M.b : M.c, W = B.own() ? (bot ? S.bw.b : S.bw.c).filter(c => c.n > 0) : [];
    return [K.tabs([['b', 'Bottles'], ['c', 'Barrels']], tab, k => { tab = k; draw(); }), K.stat('Room for', bot ? `${sum(M.b)} of ${racks()} bottles` : `${sum(M.c)} of ${casks()} barrels`), P.h4('Down here'), L.length ? P.rows(...L.slice().sort((a, b) => b.r - a.r).map(c => row(c, bot, 1, draw))) : P.empty(bot ? 'The shelves are empty.' : 'The cradles are empty.'),
      B.own() ? P.h4('In the brewhouse') : null, B.own() ? W.length ? P.rows(...W.map(c => row(c, bot, 0, draw))) : P.empty(bot ? 'There are no bottles there. You fill them in the cellar of the brewhouse.' : 'There are no full barrels there.') : null,
      bot ? P.h4('From the wine merchant') : null, bot ? P.rows(...CASE.map(k => line(`A case of ${B.def(k).n.toLowerCase()}`, 'Twelve bottles, judged 70 and three days old. For your guests, and not for selling: you would lose money on it.', BB.pic(k), btn(`${fmt(costs(k))} cr`, () => { buy(k); draw(); }, { off: S.money < costs(k) })))) : null,
      stage() < 3 ? el('p', 'note', 'A table and something to sit on would make this place better, and then there is room for more.') : null];
  }, { size: 'mid' });
}
// What stands behind the last loose stone when the cellar is finished
export function gift() { lay(cel().b, { k: 'wine', q: .96, r: 60, d: 0 }, 1, 1); changed('brew'); }
export function use(id) { if (id === 'cel:c') return book('c'), true; if (id === 'cel:b') return book('b'), true; return false; }
export function bind(g) {
  G = g; ROOM9.cask = cask; ROOM9.chalk = chalkOn; ROOM9.def = B.def; ROOM9.say = k => { const M = S.mn?.cel, n = sum(M?.[k] || []); return k === 'c' ? n ? `Your barrels (${n})` : 'Cradles for barrels' : n ? `Your bottles (${n})` : 'Shelves for bottles'; };
  Manor.later.use ||= {}; Manor.later.use['cel:c'] = () => book('c'); Manor.later.use['cel:b'] = () => book('b'); Manor.later.cellar = gift;
}
void crowns; void close;
