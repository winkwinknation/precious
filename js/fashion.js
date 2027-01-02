// What people want to wear. When enough of them go about in something of yours that has one thing in common (a colour, stripes, a hood, your own pattern), everybody wants it for a while:
// they pay more for it, they ask for it in the order book, and every day a few more go past you in a copy that somebody else has made.
// S.cl9.fa: { k, v: what it is, from, end, cp: the copies that are worn in the street }. S.cl9.fp: what has been in fashion before, [[what, last day], ...]. S.cl9.fn: how often it has happened
import { S, rng, modish } from './state.js';
import { FAB, plain, toneOf } from './cloth.js';
import { ownpat$OWN as OWN, ownpat$looks as looks, ownpat$entry as entry } from './core.js';

export const HUE = { white: ['white', 'cream'], yellow: ['yellow', 'straw', 'amber'], red: ['red', 'dark red', 'raspberry'], pink: ['rose', 'pale pink', 'raspberry'], purple: ['purple', 'violet', 'lilac'], blue: ['dark blue', 'blue', 'pale blue'], 'dark blue': ['dark blue'], green: ['sea green', 'dark green', 'green', 'pale green', 'olive'], brown: ['brown', 'dark brown'], grey: ['pale grey', 'grey', 'dark grey'], black: ['black'], 'a dark colour': ['dark red', 'dark blue', 'dark green', 'dark brown', 'dark grey', 'black'] };
export const PT9 = { stripes: [1, 2, 3], checks: [4, 5, 8], dots: [6], flowers: [9, 10], stars: [13], 'a pattern': [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16] }, KR = { hood: ['a hood', ['hood']], stand: ['a standing collar', ['stand']], frill: ['a frill at the neck', ['frill', 'ruff']] };
export const main = g => [g.m, g.m2].filter(Boolean), nameOf = id => entry(id)?.n || '';
const COL = ['white', 'yellow', 'red', 'pink', 'purple', 'blue', 'green', 'brown', 'grey', 'black'], PTS = ['stripes', 'checks', 'dots', 'flowers', 'stars'];
const has = { // whether a piece has it. Of the colours only the one that you see first counts
  c: (g, v) => !!g.m && HUE[v].includes(toneOf(g.m.c)) && COL.find(c => HUE[c].includes(toneOf(g.m.c))) === v,
  p: (g, v) => main(g).some(m => PT9[v].includes(m.p || 0) || m.p === OWN && looks(m.d).includes(v)),
  o: (g, v) => main(g).some(m => m.p === OWN && m.d === v),
  k: (g, v) => KR[v][1].includes(g.c), hm: g => ['frill', 'frills'].includes(g.hm), sa: g => g.sa === 'belt',
};
const NEED = { c: 6, p: 4, o: 4, k: 4, hm: 4, sa: 4 }, DAYS = 9, BACK = 14;
// What is seen on people: the pieces that have been sold lately, and what those wear whom you know by name
const worn9 = () => { const q = S?.cl9; return q ? [...(q.on || []).filter(e => e.d > S.day - BACK), ...Object.values(q.np || {}).flatMap(L => L?.length ? [L.at(-1)] : []), ...[...(S.crew?.L || []), ...Object.values(S.inn?.people || {}).filter(p => p?.on)].flatMap(p => (p.wr || []).map(i => ({ g: i.wear })))].map(e => e.g) : []; };
const key = f => f.k + ':' + f.v, been = f => (S.cl9.fp || []).some(([k, d]) => k === key(f) && d > S.day - 25);
export function count() { const L = worn9(), out = [], add = (k, v) => { const n = L.filter(g => has[k](g, v)).length; if (n > 1) out.push({ k, v, n, need: NEED[k] }); }; for (const v of COL) add('c', v); for (const v of PTS) add('p', v); for (const v of Object.keys(KR)) add('k', v); add('hm', 1); add('sa', 1); for (const v of new Set(L.flatMap(g => main(g).filter(m => m.p === OWN && nameOf(m.d)).map(m => m.d)))) add('o', v); return out.filter(f => !been(f)).sort((a, b) => b.n / b.need - a.n / a.need || (b.k === 'o') - (a.k === 'o')); }

export const now = () => { const f = S?.cl9?.fa; return f && f.end >= S.day && !(f.k === 'o' && !nameOf(f.v)) ? f : null; };
const THING = { k: { hood: 'hoods', stand: 'standing collars', frill: 'frills at the neck' }, hm: 'frilled hems', sa: 'belts' };
export const thing = f => f.k === 'c' ? `${f.v} clothes` : f.k === 'p' ? f.v : f.k === 'o' ? `cloth like your “${nameOf(f.v)}”` : f.k === 'k' ? THING.k[f.v] : THING[f.k]; // as in: everybody wants ...
const copied = f => f.k === 'c' ? 'colours' : f.k === 'p' ? f.v : f.k === 'o' ? `“${nameOf(f.v)}”` : f.k === 'k' ? f.v === 'hood' ? 'hoods' : 'collars' : f.k === 'hm' ? 'hems' : 'belts';
export const inMode = g => { const f = now(); return !!f && !!g && has[f.k](g, f.v); };
modish.ok = inMode; // the price (state.js)
// The wish that goes into a new order, if this cut can have it at all
const CAN = { k: { hood: ['clcloak'], stand: ['cljacket', 'clshirt'], frill: ['clshirt'] }, hm: ['clskirt', 'cldress'], sa: ['cldress', 'clcoat'] };
const can = (f, d) => f.k === 'k' ? CAN.k[f.v].includes(d) : CAN[f.k] ? CAN[f.k].includes(d) : f.k === 'c' || d !== 'clapron';
export const wish = (d, r) => { const f = now(); return f && r() < .55 && can(f, d) ? [f.k, f.v] : null; };

// ---------- copies ----------
const DYE = { white: [0xf1ece0, 0xe4d9c0], yellow: [0xc79a3a, 0xd9b65a], red: [0x8f2d22, 0x641c22], pink: [0xc26a70, 0xd9a3a0], purple: [0x5e3a62, 0x7d6590], blue: [0x38639a, 0x27365c, 0x7f9dbd], green: [0x24483c, 0x4f6b3c, 0x7c9a72], brown: [0x7a5233, 0x47301f], grey: [0x6c6a68, 0x9a9894], black: [0x17161a] };
function copy(f, r) {
  const one = A => A[Math.floor(r() * A.length)], L = (f.k === 'k' ? CAN.k[f.v] : CAN[f.k]) || ['clskirt', 'cldress', 'cldress', 'clshirt', 'clvest', 'clskirt'], g = plain(one(L)); g.m.f = g.t === 'cloak' || g.t === 'coat' || g.t === 'jacket' ? 'wool' : one(['linen', 'cotton', 'wool']); g.m.c = one(DYE[f.k === 'c' ? f.v : one(['red', 'blue', 'green', 'brown', 'purple', 'yellow', 'white'])]);
  if (f.k === 'p') { g.m.p = one(PT9[f.v]); g.m.d = [0xf1ece0, 0xe4d9c0].includes(g.m.c) ? 0x27365c : 0xf1ece0; g.m.s = 3; } if (f.k === 'o') g.m = { f: FAB[g.m.f] ? g.m.f : 'cotton', c: 0xf1ece0, p: OWN, d: f.v, s: 3 }; if (f.k === 'k') g.c = KR[f.v][1][0]; if (f.k === 'hm') g.hm = 'frill'; if (f.k === 'sa') g.sa = 'belt';
  return { g, cp: 1, d: S.day };
}
export const copies = () => now()?.cp || [];
export const copySay = () => { const f = now(); return f ? `That isn’t one of yours. Somebody has copied your ${copied(f)}.` : ''; };

// ---------- every morning ----------
export function morning(L) {
  const q = S.cl9; if (!q || q.fd === S.day) return; q.fd = S.day; const r = rng(907 + S.day * 13), f = q.fa;
  if (f && !now()) { if (!(f.k === 'o' && !nameOf(f.v))) L?.push(`Hardly anybody asks for ${thing(f)} any more. The fashion has moved on.`); (q.fp ||= []).push([key(f), S.day]); if (q.fp.length > 12) q.fp.shift(); delete q.fa; q.fw = S.day + 3; return; }
  if (f) { for (let i = 0; i < 2 && f.cp.length < 8; i++) f.cp.push(copy(f, r)); return; }
  if (q.fw > S.day) return; const b = count()[0]; if (!b || b.n < b.need) return;
  q.fa = { k: b.k, v: b.v, from: S.day, end: S.day + DAYS - 1, cp: [] }; q.fa.cp.push(copy(q.fa, r)); q.fn = (q.fn || 0) + 1; S.rep.renown += 4; S.stat.fash9 = (S.stat.fash9 || 0) + 1; (S.log ||= []).push(`Day ${S.day}. Half the town wanted ${thing(q.fa)}, and it started with you.`);
  L?.push(`Everybody in town wants ${thing(q.fa)} now, and it started with your work. Until day ${q.fa.end} they pay more for it.`);
}
// What the lead wears on the stage is what everybody wants the next morning (stage.js). Only one fashion at a time
export function start(g) {
  const q = S.cl9; if (!q || now() || !g) return null; const ow = main(g).find(m => m.p === OWN && nameOf(m.d)), p = PTS.find(v => has.p(g, v)), k = Object.keys(KR).find(v => has.k(g, v)), c = COL.find(v => has.c(g, v)), f = ow ? { k: 'o', v: ow.d } : p ? { k: 'p', v: p } : k ? { k: 'k', v: k } : c ? { k: 'c', v: c } : null; if (!f) return null;
  q.fa = { ...f, from: S.day, end: S.day + DAYS, cp: [] }; q.fa.cp.push(copy(q.fa, rng(911 + S.day * 13))); q.fn = (q.fn || 0) + 1; delete q.fw; S.stat.fash9 = (S.stat.fash9 || 0) + 1; return thing(q.fa);
}
// A line for the order book and for the cutting table
export function line() {
  if (!S?.cl9?.hi) return ''; const f = now(); if (f) return `In fashion until day ${f.end}: ${thing(f)}. It started with you, and people pay more for it.`; if (S.cl9.fw > S.day) return '';
  const b = count()[0]; if (!b) return ''; const m = b.need - b.n, w = ['One', 'Two', 'Three', 'Four'][m - 1]; return m < 1 ? `You can see ${thing(b)} everywhere in town. Tomorrow everybody will want that.` : `In town, ${b.n} people are wearing ${b.k === 'o' ? `your “${nameOf(b.v)}”` : `${thing(b)} that you’ve made`}. ${w} more, and everybody will want that.`;
}
