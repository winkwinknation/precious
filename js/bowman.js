// What a crossbow needs from the other benches: a stock from the joinery and a lock from the clock bench. And the bolts.
// The bow itself is forged like any other weapon (smithing.js, craft_forge.js). The parts lie in S.xb.P until they are used: { k: 'stock' | 'lock', q, wd, id }. S.xb.n: how many bolts you have.
import { S, DESIGNS, changed, barValue } from './state.js';
import { WOOD, WK, woodN, boards, peek } from './timber.js';
import { extraJobs, makeJob } from './joiner.js';
import { el, btn, toast, close, crowns } from './ui.js';
import { forgeable } from './arms.js';
import { gain, XP } from './skills.js';
import * as P from './panels.js';
import * as Clk from './clockwork.js';
import { sfx } from './audio.js';

let G = null; export const xb = () => S.xb ||= { n: 0, P: [] }, MAXB = 60, BOARDS = 3, SHEETS = 2, PLAIN = .45;
const COST = { stock: 900, lock: 1400 }, pct = q => Math.round(q * 100), knows = () => !!S.arms?.includes('crossbow');
export const best = k => xb().P.filter(p => p.k === k).sort((a, b) => b.q - a.q)[0] || null;
const add = (k, q, wd) => { xb().P.push({ k, q: Math.round(q * 1000) / 1000, ...(wd ? { wd } : {}), id: S.id++ }); changed('stock'); };
const pic = p => p.k === 'stock' ? P.pic.item({ design: 'wdstock', comp: {}, wd: p.wd, fin: 'oil', q: .8, sc: {}, gems: [] }) : P.pic.item({ design: 'xlock', comp: { cu: .7, zn: .3 }, trim: { cu: .7, zn: .3 }, q: .8, sc: {}, gems: [] });

const ones = k => { const n = xb().P.filter(p => p.k === k).length; return n ? `. ${n > 1 ? `${n} are` : 'One is'} waiting at the forge` : ''; };

// ---------- the stock ----------
function wood() { P.sheet('A stock for a crossbow', `Takes ${BOARDS} boards of one kind`, () => { const L = WK.filter(k => boards(k)); return [el('p', 'note', 'Any wood will do. It only changes how the crossbow looks. The better the stock is made, the steadier you can aim.'), L.length ? P.grid(...L.map(k => P.kit.cell(P.pic.item({ design: 'wdstock', comp: {}, wd: k, fin: 'oil', q: .8, sc: {}, gems: [] }), woodN(k), boards(k) < BOARDS ? `Only ${boards(k)} ${boards(k) === 1 ? 'board' : 'boards'}` : `${boards(k)} boards, judged ${pct(peek(k, BOARDS).q)}`, null, boards(k) < BOARDS ? null : () => { close(true); makeJob({ d: 'wdstock', wd: k, n: BOARDS, name: 'A stock for a crossbow', done: q => { add('stock', q, k); toast(`The stock is judged ${pct(q)}. It\u2019s waiting for you at the forge.`, 'good', 6000); } }); }, boards(k) < BOARDS ? 'lock' : ''))) : P.empty('You have no boards. Saw some logs first.')]; }, { size: 'mid' }); }
const stockJob = () => knows() ? [{ t: 'A stock for a crossbow', note: `Takes ${BOARDS} boards of any wood${ones('stock')}`, off: !WK.some(k => boards(k) >= BOARDS), go: wood }] : [];

// ---------- the lock ----------
const lockRow = () => { if (!knows()) return []; const c = Clk.clk(); return [P.rows(P.row('A lock and a winder', `Four wheels, a toothed bar and a crank. Takes ${SHEETS} sheets of brass, and you have ${c.br.n}. The better it is, the faster you can wind up the crossbow${ones('lock')}.`, null, btn('Begin', () => { if (c.br.n < SHEETS) return toast(`You need ${SHEETS} sheets of brass for this. You have ${c.br.n}.`, 'bad'); close(true); G.craft('house', { T: { design: 'xlock', steps: ['wheels', 'turn', 'train', 'polish'], name: 'A lock for a crossbow' }, done: q => { c.br.n -= SHEETS; add('lock', q); toast(`The lock is judged ${pct(q)}. It\u2019s waiting for you at the forge.`, 'good', 6000); G.save(); } }); }, { pri: 1, off: c.br.n < SHEETS })))]; };

// ---------- at the forge ----------
const bar60 = () => S.ingots.filter(b => !b.ps && forgeable(b.comp) && b.mass >= 60).sort((a, b) => barValue(a) / a.mass - barValue(b) / b.mass || a.mass - b.mass)[0];
function rows(C, draw) {
  const K = P.kit, one = (k, t, d, where) => { const L = xb().P.filter(p => p.k === k).sort((a, b) => b.q - a.q); return [P.h4(t), el('p', 'note', d), L.length ? P.grid(...L.map(p => K.cell(pic(p), k === 'stock' ? woodN(p.wd) : 'Lock and winder', `Judged ${pct(p.q)}`, null, () => { C[k] = p; draw(); }, C[k]?.id === p.id ? 'on' : ''))) : null, P.rows(P.row(k === 'stock' ? 'A plain stock' : 'A plain lock', `Judged ${pct(PLAIN)}. ${where}`, null, P.buy(COST[k], () => { add(k, PLAIN, k === 'stock' ? 'oak' : 0); C[k] = xb().P.at(-1); draw(); })))]; };
  return [...one('stock', 'The stock', 'The better it is, the steadier you can aim.', S.own.wood ? 'You can make a better one yourself: ask for it at the slate in the joinery.' : 'With a joinery of your own you could make a better one yourself.'), ...one('lock', 'The lock and the winder', 'The better they are, the faster you can wind it up again.', S.own.clocks ? 'You can make a better one yourself at the clock bench.' : 'With a clock workshop of your own you could make a better one yourself.'), P.h4('Bolts'), quiver(draw)];
}
// Bolts are quick work, so there is no craft to go through
export function quiver(draw) { const b = bar60(), n = xb().n, full = n + 10 > MAXB; return P.rows(P.row(`You have ${n} ${n === 1 ? 'bolt' : 'bolts'}`, full ? `The quiver holds ${MAXB}.` : 'Ten of them take 60 grams of anything that is hard enough for arms, and half an hour. After a fight you can pick most of them up again.', null, el('span', 'two', btn('Make ten', () => { const q = bar60(); if (!q) return; q.mass = Math.round((q.mass - 60) * 10) / 10; if (q.mass < 1) S.ingots = S.ingots.filter(i => i !== q); xb().n += 10; sfx('clank'); setTimeout(() => sfx('hiss'), 350); gain(XP.melt ? XP.melt * .2 : 4); G.clock(.5); changed('stock'); draw(); }, { pri: 1, off: !b || full, note: b ? `From your cheapest bar` : 'No bar is hard enough' }), P.buy(500, () => { xb().n += 10; changed('stock'); draw(); }, { off: full, t: 'Buy ten, 500' })))); }
const ready = C => !!C.stock && !!C.lock, pick = C => { for (const k of ['stock', 'lock']) if (!C[k] || !xb().P.some(p => p.id === C[k].id)) C[k] = best(k); };
// The crossbow is finished: the two parts are in it now. The first one comes with a few bolts
function spent(d) { xb().P = xb().P.filter(p => p.id !== d.stock?.id && p.id !== d.lock?.id); if (!xb().got) { xb().got = 1; xb().n = Math.max(xb().n, 10); toast('Sunniva has made you ten bolts for it. You can make more at the forge.', 'good', 7000); } }

export const bind = g => { G = g; g.bow = { rows, ready, pick, spent, lockRow, best, quiver }; extraJobs.push(stockJob); };
void DESIGNS; void WOOD; void crowns;
