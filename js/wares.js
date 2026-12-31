// Buying and selling goods: the rules. What there is, what it costs today, what they pay for it in the other harbours, the carts that are on the road, and who in town needs something.
// The pages are in waresbook.js, loading the cart by hand in loadwork.js, the room in small.js.
// S.mw: own: the day you took it over, st { ware: { n, c: what you paid for each } }, pr: everything you have earned with it so far (it opens the dearer goods), up { what: how far }, mk { ware: how much you have bought (+) or sold (-) lately }, go [carts], ak { d, L: who needs what today }, hg { ware: day, off }, n: carts sent, best: how well you've loaded one
import { S, changed, pay, earn, prem9, guest9 } from './state.js';
import { RNG, clamp } from './core.js';
import { IDS, PORT } from './ports.js';

const W = (n, u, t, w, p, sh, c, o = {}) => ({ n, u, t, w, p, sh, c, ...o });
// n: name, u: one of them, t: from which step on, w: how heavy (1 to 3), p: what it usually costs, sh: what it looks like, c: colour, fr: it breaks
export const WARE = {
  salt: W('Salt', 'sack', 1, 3, 14, 'sack', [.34, .22, .11]), rope: W('Rope', 'coil', 1, 2, 19, 'coil', [.20, .125, .055]), candle: W('Candles', 'box', 1, 1, 17, 'box', [.62, .50, .34], { fr: 1 }), soap: W('Soap', 'box', 1, 2, 15, 'box', [.50, .46, .36]), fish: W('Dried fish', 'barrel', 1, 3, 16, 'barrel', [.44, .36, .28]), crock: W('Crockery', 'crate', 1, 2, 24, 'crate', [.52, .38, .25], { fr: 1 }),
  oil: W('Lamp oil', 'barrel', 2, 3, 62, 'barrel', [.34, .28, .18]), linen: W('Linen', 'bale', 2, 2, 78, 'bale', [.30, .27, .20]), tea: W('Tea', 'chest', 2, 1, 96, 'chest', [.42, .24, .14]), paper: W('Paper', 'crate', 2, 2, 58, 'crate', [.60, .50, .36]),
  wool: W('Fine wool cloth', 'bale', 3, 2, 320, 'bale', [.065, .09, .15]), pepper: W('Pepper', 'chest', 3, 1, 390, 'chest', [.24, .16, .10]), wine: W('Wine', 'barrel', 3, 3, 340, 'barrel', [.36, .14, .12]), pane: W('Window glass', 'crate', 3, 3, 290, 'crate', [.46, .50, .44], { fr: 1 }),
  silk: W('Silk', 'bale', 4, 1, 2700, 'bale', [.62, .16, .20]), fur: W('Furs', 'bale', 4, 2, 2400, 'bale', [.32, .22, .14]), indigo: W('Blue dye', 'chest', 4, 1, 3000, 'chest', [.07, .09, .19]),
  rose: W('Rose oil', 'chest', 5, 1, 4300, 'chest', [.52, .22, .26], { fr: 1 }), carpet: W('Carpets', 'bale', 5, 3, 4900, 'bale', [.44, .12, .10]), scope: W('Telescopes', 'crate', 5, 2, 5600, 'crate', [.48, .36, .16], { fr: 1 }),
};
export const WK = Object.keys(WARE), MANY = { box: 'boxes' }, unit = (k, n) => n === 1 ? WARE[k].u : MANY[WARE[k].u] || WARE[k].u + 's', count = (k, n) => `${n.toLocaleString('en-US')} ${unit(k, n)} of ${WARE[k].n.toLowerCase()}`;
const STEP = [0, 0, 700, 8000, 70000, 600000]; // what you must have earned with trading until the next goods are offered to you
const CAP = [24, 60, 140, 320], LOAD = [8, 14, 22, 34, 50];
export const HARB = IDS.slice(0, 5);
const hash = t => [...t].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 99991, 7);

export const mw = () => { const m = S.mw ||= {}; m.st ||= {}; m.mk ||= {}; m.go ||= []; m.hg ||= {}; m.pr ||= 0; m.n ||= 0; m.t ??= now(); return m; };
export const own = () => !!S.mw?.own, pupil = () => !!S && !own() && guest9('trade'), lv = k => S.up?.[{ rack: 'mrack', cart: 'mcart', second: 'mtwo' }[k]] || 0, now = () => S.day * 24 + S.hour;
const at9 = id => S.hm === 'trade' && !!(S.hs?.trade?.st?.[id] || S.hs?.trade?.y && (id === 'racks' || id === 'gate')); // what your own storehouse is good for (h_trade.js)
export const cap = () => Math.round(CAP[lv('rack')] * (S.gr9?.trade ? 2 : 1) * (at9('racks') ? 1.25 : 1)), /* the warehouse at the harbour (grand.js) */ load = () => LOAD[lv('cart')], full = () => Object.values(S.mw?.st || {}).reduce((a, e) => a + e.n, 0), have = k => S.mw?.st?.[k]?.n || 0;
export const step = () => { let t = 1; while (t < 5 && (S.mw?.pr || 0) >= STEP[t + 1]) t++; return t; }, nextStep = () => step() < 5 ? STEP[step() + 1] : 0, goods = () => WK.filter(k => WARE[k].t <= step());

// ---------- prices ----------
// They go up and down slowly, so that it's worth waiting for a good day. Every harbour has its own weather
const wave = (seed, d) => { const x = d / 2.3 + seed % 97, i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f), r = n => RNG(n * 911 + seed)() * 2 - 1; return r(i) * (1 - u) + r(i + 1) * u; };
// what they make there (cheap) and what they haven't got (dear)
export const taste = (k, port) => { const q = (WK.indexOf(k) * 3 + HARB.indexOf(port) * 5) % 7; return q < 2 ? .78 : q < 4 ? 1.3 : 1; };
export const price = (k, d = S.day) => WARE[k].p * (1 + .24 * wave(hash(k), d)) * clamp(1 + .022 * (S.mw?.mk?.[k] || 0) * 8 / load(), .55, 1.5);
export const usual = k => price(k) / WARE[k].p, portAt = (k, port, d = S.day) => WARE[k].p * taste(k, port) * (1 + .20 * wave(hash(k + port), d));
const off = k => S.mw?.hg?.[k]?.d === S.day ? S.mw.hg[k].off : 0;
export const buyAt = k => Math.max(1, Math.round(price(k) * 1.04 * (1 - off(k)))), sellAt = k => Math.max(1, Math.round(price(k) * .9));
export function put(k, n, c) { const m = mw(); n = Math.min(n, Math.max(0, cap() - full())); if (n < 1) return 0; const e = m.st[k] ||= { n: 0, c }; e.c = (e.c * e.n + c * n) / (e.n + n); e.n += n; return n; }
export function take(k, n) { const e = mw().st[k], m = Math.min(n, e?.n || 0); if (m) { e.n -= m; if (e.n < 1) delete mw().st[k]; } return m; }
const won = v => { mw().pr = Math.max(0, mw().pr + v); };
// as many as there is room and money for
export const most = k => Math.min(cap() - full(), Math.floor(S.money / buyAt(k)), 2 * load());
export function buy(k, n) { let c = 0, m = 0; for (; m < n; m++) { const p = buyAt(k); if (cap() - full() < 1 || S.money < p) break; pay(p); put(k, 1, p); c += p; mw().mk[k] = (mw().mk[k] || 0) + 1; } changed('own'); return [m, c]; }
export const worth = (k, n) => { const m = mw(), was = m.mk[k] || 0; let c = 0; for (let i = 0; i < n; i++) { c += sellAt(k); m.mk[k] = (m.mk[k] || 0) - 1; } m.mk[k] = was; if (!was) delete m.mk[k]; return c; };
export function sell(k, n) { n = Math.min(n, have(k)); if (!n) return 0; const paid = mw().st[k].c * n, c = worth(k, n); take(k, n); mw().mk[k] = (mw().mk[k] || 0) - n; earn(c, 'trade'); won(c - paid); mw().tot = (mw().tot || 0) + n; changed('own'); return c; }
export const heard = (k, good) => { mw().hg[k] = { d: S.day, off: good ? .12 : -.03 }; }, asked = k => mw().hg[k]?.d === S.day;

// ---------- who needs something today ----------
const WANT = { dorcas: ['salt', 'crock', 'tea', 'paper'], roz: ['salt', 'fish', 'soap', 'wine', 'candle'], agathe: ['soap', 'candle', 'linen', 'oil'], tobit: ['rope', 'oil', 'fish', 'scope'], mina: ['tea', 'crock', 'linen', 'silk'], hamish: ['rope', 'oil'], alban: ['salt', 'pepper', 'tea', 'fish'], juno: ['candle', 'linen', 'wool', 'silk'], leonie: ['paper', 'candle', 'pane'], nerys: ['oil', 'paper', 'indigo'], voss: ['wine', 'carpet', 'silk', 'fur'], oona: ['paper', 'pane', 'scope'], soraya: ['pepper', 'rose', 'indigo', 'carpet'] };
export function asks() {
  const m = mw(); if (m.ak?.d === S.day) return m.ak.L; const r = RNG(S.day * 389 + 17), G = goods(), L = []; for (let i = 0; i < 40 && L.length < (S.gr9?.trade ? 5 : 3) + (at9('stove') ? 1 : 0); i++) { const P = Object.keys(WANT), w = P[Math.floor(r() * P.length)], K = WANT[w].filter(k => G.includes(k)); if (!K.length || L.some(q => q.w === w)) continue; const k = K[Math.floor(r() * K.length)]; if (L.some(q => q.k === k)) continue; L.push({ w, k, n: Math.max(1, Math.round(load() * (.25 + .3 * r()))), m: 1.12 + .22 * r() }); }
  if (pupil() && m.les === 'salt') L.splice(0, 3, { w: 'dorcas', k: 'salt', n: 3, m: 1.3 }, { w: 'roz', k: 'salt', n: 3, m: 1.25 }, { w: 'alban', k: 'salt', n: 2, m: 1.2 }); m.ak = { d: S.day, L }; return L;
}
export const askPay = q => Math.round(q.n * WARE[q.k].p * Math.max(1, usual(q.k)) * q.m * (at9('office') ? 1.1 : 1));
export function bring(q) { if (have(q.k) < q.n) return 0; const paid = mw().st[q.k].c * q.n, c = askPay(q); take(q.k, q.n); mw().ak.L = mw().ak.L.filter(x => x !== q); earn(c, 'trade'); won(c - paid); mw().sold9 = (mw().sold9 || 0) + q.n; mw().tot = (mw().tot || 0) + q.n; changed('own'); return c; }

// ---------- carts and ships ----------
export const hours = port => Math.round((18 + 9 * HARB.indexOf(port)) * (at9('gate') ? .75 : 1)), FREIGHT = .06, busy = () => mw().go.length >= 1 + lv('second');
// L: [[ware, how many]], q: how well it was loaded, back: what they should buy with the money, or null
export function send(port, L, q, back) {
  const m = mw(), G = []; for (const [k, n] of L) { const c = m.st[k]?.c || 0, x = take(k, n); if (x) G.push([k, x, c]); } if (!G.length) return null; const e = { to: port, t0: now(), t: now() + hours(port), L: G, q: +q.toFixed(3), back: back || 0 }; m.go.push(e); m.n++; m.best = Math.max(m.best || 0, q); m.sum = (m.sum || 0) + q; changed('own'); return e;
}
// what comes back: money, and perhaps goods
export function result(e, d = Math.floor(e.t / 24)) { const k9 = .76 + .24 * e.q; let v = 0, c = 0; for (const [k, n, p] of e.L) { v += n * portAt(k, e.to, d) * .96 * k9 * (WARE[k].fr ? .88 + .12 * e.q : 1); c += n * p; } const fr = v * FREIGHT; let left = v - fr, n = 0, p = 0; if (e.back) { p = portAt(e.back, e.to, d); n = Math.min(load(), Math.floor(left / p)); left -= n * p; } return { v, c, fr, left: Math.round(left), n, p, gain: v - fr - c }; }
export const hooks = { home: [] };
export function tick() {
  if (!S?.mw || !own() && !pupil()) return; const m = mw(), t = now(), d = Math.max(0, t - m.t); m.t = t; if (d) for (const k in m.mk) { m.mk[k] *= Math.exp(-d / 30); if (Math.abs(m.mk[k]) < .3) delete m.mk[k]; }
  for (const e of m.go.filter(e => e.t <= t)) { const r = result(e); m.go.splice(m.go.indexOf(e), 1); if (r.left > 0) earn(r.left, 'trade'); let n = 0; if (r.n) { n = put(e.back, r.n, r.p); if (n < r.n) earn(Math.round((r.n - n) * r.p), 'trade'); } won(r.gain); m.tot = (m.tot || 0) + e.L.reduce((a, [, x]) => a + x, 0); m.last = { ...e, ...r, n, d: S.day, home: n ? n * sellAt(e.back) - n * r.p : 0 }; (m.log ||= []).unshift(m.last); m.log.length = Math.min(8, m.log.length); for (const h of hooks.home) h(m.last); changed('own'); }
}
export const kin = port => PORT[port].n;
export function morning(L) { if (!own()) return; tick(); const A = asks().filter(q => have(q.k) >= q.n); if (A.length) L.push(`Somebody in town needs ${count(A[0].k, A[0].n)} today, and you’ve got them in your ${S.hm === 'trade' ? 'storehouse' : 'lock-up'}.`); }

// ---------- with Lucian Gaunt ----------
export function kit(d) {
  const m = mw(); if (m.les === d) return; m.les = d; m.ak = null; m.base = m.pr; m.sold9 = 0; if (d === 'salt') { m.st = {}; put('salt', 8, 14); } if (d === 'trip') { m.st = {}; const P = HARB[1], L = ['candle', 'rope', 'soap', 'crock', 'salt', 'fish'].sort((a, b) => taste(b, P) - taste(a, P)).slice(0, 2); for (const k of L) put(k, 4, WARE[k].p); m.last = null; } if (d === 'gain') { let c = 0; for (const k of Object.keys(m.st)) c += worth(k, m.st[k].n); m.st = {}; earn(200 + c); m.ln = 200; } changed('own');
}
export const gained = () => Math.round((S.mw?.pr || 0) - (S.mw?.base || 0));
export function begin() { const m = mw(); m.own = S.day; m.les = 0; m.ak = null; m.st = {}; m.go = []; m.pr = 0; put('salt', 4, 14); put('candle', 3, 17); changed('own'); }
void prem9;
