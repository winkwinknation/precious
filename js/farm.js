// Your farm beyond Hollin End: the rules. What grows, how the soil and the water change, what is in the barn, what it sells for, and what has been built.
// What it looks like is in farmland.js, the work with your hands in farmwork.js, the pages in farmbook.js.
// S.fm: k: the day you heard of it, own: the day you bought it, nm: its name, f: [strips], g: [strips under glass], up { what: how far }, st { what: { n, q, d } } the barn, mk { what: how much was sold lately }, rep, h: harvests, ch { crop: how often }, od: [orders], tr: [days when each tree was picked]
// Nothing ever dies while you're away. A dry strip only grows more slowly, and what is ripe waits for you.
import { rankAny, S, changed, earn, pay, guildUp, guildOff, guildFour, prem9, guest9, grown9 } from './state.js';
import { clamp, lerp, RNG } from './core.js';
import { sk, gain } from './skills.js';
import { foodK, add as put, home, basket, room, inBasket, fresh } from './food.js';
import { ING } from './foodstuff.js';
import { CROP, CK, TIER, GOODS, LOT, UP, STORE, SOLD, STARS, WANT, TREES, PRICE, priceOf, nameOf } from './farmstuff.js';
export { PRICE };

export const fm = () => { const f = S.fm ||= {}; f.f ||= []; f.g ||= []; f.up ||= {}; f.st ||= {}; f.mk ||= {}; f.ch ||= {}; f.rep ||= 0; f.h ||= 0; f.od ||= []; f.keep ||= {}; f.t ??= now(); return f; };
// Gudrun's four strips just behind the gate (learn.js) are a farm as well, only without a house and a barn. big: the whole farm is yours, pupil: you're learning it on her land
export const own = () => !!S.fm?.own, big = () => prem9('farm'), pupil = () => !!S && !own() && guest9('farm'), here = () => own() || pupil(), known = () => !!S.fm?.k || own(), name = () => S.fm?.nm || 'The last farm';
export const now = () => S.day * 24 + S.hour, lv = k => S.fm?.up?.[k] || 0;
export const hooks = { friend: null, done: [], tick: [], store: [], can: null };

// ---------- the strips ----------
// s: 0 wild, 1 stubble or bare ground, 2 ploughed, 3 sown. g: how far it has grown, 0 to 1. w: how wet, x: how many weeds, n: how good the soil is, lf: the family that stood here last
// sq: how well it was sown. wa, xa: water and weeds on average while it grew
export const strip = (i, glass) => { const L = glass ? fm().g : fm().f; return L[i] ||= glass ? { s: 1, g: 0, w: .5, x: 0, n: .7 } : { s: 0, g: 0, w: .4, x: 0, n: .62 }; };
export const NF = () => big() ? 6 * (1 + lv('field')) : 4, all = () => { const L = []; if (!own()) return L; for (let i = 0; i < NF(); i++) L.push(strip(i)); if (lv('green')) for (let i = 0; i < 3; i++) L.push(strip(i, 1)); return L; };
export const tier = () => { const h = S.fm?.h || 0; let t = 1; while (t < 4 && h >= TIER[t + 1]) t++; return t; };
const larkOK = () => { const f = S.tl9?.f?.lark; return f === 2 || f === 1 && ![...fm().f, ...fm().g].some(q => q?.k === 'lark'); }; // the old wheat (bigtales.js): one strip at a time, until it's yours
export const canGrow = k => CROP[k].t <= tier() && (k !== 'lark' || larkOK());
export const stage = q => q.s < 3 ? -1 : q.g < .28 ? 0 : q.g < .78 ? 1 : 2, ripe = q => q.s === 3 && q.g >= 1;
const speed = (q, glass) => { const c = CROP[q.k]; return 1 / (c.d * 24) * (.5 + .5 * clamp(q.w * 2.2)) * (1 - .35 * q.x) * (glass || pupil() ? 2 : 1) * (1 + .06 * sk('fgrow') + .04 * sk('both50')); };
// time goes by, an hour at a time at most
export function tick() {
  if (!here()) return; const pup = pupil(), f = fm(), t = now(); let d = t - f.t; if (d <= 0) { f.t = Math.min(f.t, t); return; } if (d > 24 * 30) d = 24 * 30; f.t = t; const dry = .023 * (1 - .2 * sk('fwater')) * (1 - Math.min(.5, sk('w:rain'))), wd = .0125 * (1 - .2 * sk('fweed')), pipes = lv('well') > 1, spr = lv('sprink') > 0; /* the sprinklers start at six in the morning */
  const go = (q, glass, h) => { q.w = Math.max(spr && !glass ? .64 : pipes ? .34 : 0, q.w - dry * h * (glass ? .7 : 1)); if (q.s === 3) { q.x = Math.min(1, q.x + wd * h * (glass ? .4 : 1)); if (q.g < 1) { const g = speed(q, glass) * h; q.g = Math.min(1, q.g + g); q.wa = lerp(q.wa ?? .5, clamp(q.w * 1.6), clamp(g * 1.6)); q.xa = lerp(q.xa ?? 0, q.x, clamp(g * 1.6)); } } else if (q.s === 1) q.n = Math.min(.8, q.n + .0016 * h); };
  for (let n = Math.ceil(d); n > 0; n--) { const h = d / Math.ceil(d); f.f.forEach(q => q && (!pup || q.s < 3 || q.k === f.les) && go(q, 0, h)); f.g.forEach(q => q && go(q, 1, h)); } for (const k in f.mk) { f.mk[k] = Math.max(0, f.mk[k] - .035 * d); if (!f.mk[k]) delete f.mk[k]; }
  stand(d); for (const h of hooks.tick) h(d);
}
// green water: everything that's growing has h hours of good weather at once
export function rush(h) { const f = fm(); for (const [L, g] of [[f.f, 0], [f.g, 1]]) for (const q of L) if (q?.s === 3 && q.g < 1) q.g = Math.min(1, q.g + speed(q, g) * h); changed('farm'); }
// how long until it's ripe, in hours
export const left = (q, glass) => q.s === 3 && q.g < 1 ? (1 - q.g) / speed(q, glass) : 0;

// what is done on a strip. sc: how well, 0 to 1
export const TASKS = { clear: 'Clear', plough: 'Plough', sow: 'Sow', water: 'Water', weed: 'Weed', reap: 'Harvest', dung: 'Spread dung' };
export const task = (q, glass) => q.s === 0 ? 'clear' : q.s === 1 ? 'plough' : q.s === 2 ? 'sow' : ripe(q) ? 'reap' : q.x > .3 && q.g > .12 ? 'weed' : q.w < .55 ? 'water' : null;
export function done(q, t, sc, o = {}) {
  const f = fm(); let r = null;
  if (t === 'clear') { q.s = 1; q.x = 0; } else if (t === 'plough') { q.s = 2; q.pq = sc; q.x = 0; q.n = Math.min(1, q.n + .02); } else if (t === 'sow') { if (!o.paid && !pupil()) pay(Math.min(S.money, seedCost(o.k))); Object.assign(q, { s: 3, k: o.k, g: 0, sq: sc, wa: q.w, xa: 0, x: 0, dq: q.pq ?? .7 }); }
  else if (t === 'water') { q.w = Math.min(1, Math.max(q.w, .55 + .45 * sc)); } else if (t === 'weed') { q.x = Math.max(0, q.x * (1 - sc) - .05); } else if (t === 'dung') { q.n = Math.min(1, q.n + .28); }
  else if (t === 'reap') { const c = CROP[q.k], b = quality(q, sc), n = Math.round(c.y * yieldOf(q) * (.82 + .18 * sc) * (1 + .04 * lv('bees') + .05 * sk('fyield') + sk('w:green'))), k = q.k; r = { k, n, q: b, straw: c.f === 'grain' && k !== 'corn' ? Math.round(n * .35) : 0 }; if (sk('fbig') && Math.random() < .07 * sk('fbig') && ['pumpkin', 'cabbage', 'turnip', 'leek', 'beet', 'corn', 'sunflower'].includes(k)) { f.big = { k, kg: Math.round((k === 'pumpkin' ? 60 : 9) * (1 + Math.random() * 1.4)), d: S.day }; r.big = f.big; } store(k, n, b); if (r.straw) store('straw', r.straw, b); f.h++; f.ch[k] = (f.ch[k] || 0) + 1; f.best ||= {}; f.best[k] = Math.max(f.best[k] || 0, sc); q.n = clamp(q.n + (c.f === 'pea' ? .16 : -.12 * (1 - .22 * sk('fsoil'))) - (q.lf === c.f && c.f !== 'vine' && !c.re ? .10 : 0), .08, 1); q.lf = c.f; if (c.re) { q.g = c.re; q.x = Math.min(q.x, .3); q.wa = q.w; } else { q.s = 1; q.g = 0; delete q.k; } }
  if (r && pupil()) (f.in9 ||= []).push({ k: r.k, n: r.n, q: r.q }); for (const h of hooks.done) h(t, q, sc, r); changed('farm'); return r;
}
// ---------- on Gudrun's land. What stands on her four strips on the first day, and which of it is meant today (les) ----------
const grown = (k, o) => ({ s: 3, k, g: 1, w: .5, x: .05, wa: .82, xa: .1, sq: .76, pq: .76, dq: .76, n: .74, ...o }), HERS = [['potato', {}], ['carrot', { g: .86, w: .1, x: .9 }], ['wheat', {}], ['wheat', {}]];
export const lesson = i => { const f = fm(); return f.les === 'lettuce' ? i === 0 : HERS[i]?.[0] === f.les; };
export function kit(d) { const f = fm(); f.k ||= S.day; if (!f.les) { f.f = HERS.map(([k, o]) => grown(k, o)); f.in9 = []; f.t = now(); } f.les = d; if (HERS.some(q => q[0] === d) && !f.f.some(q => q.k === d)) { HERS.forEach(([k, o], i) => { if (k === d) { delete f.f[i].lf; Object.assign(f.f[i], grown(k, o)); } }); /* the same strips, because the field may be on the screen */ f.in9 = f.in9.filter(h => h.k !== d); } changed('farm'); }
export function begin() { const f = fm(); f.own = S.day; f.k ||= S.day; f.t = now(); f.st = {}; delete f.in9; f.les = 0; f.f = f.f.slice(0, 4); for (let i = 0; i < 4; i++) if (strip(i).s === 0) strip(i).s = 1; changed('farm'); }
export const yieldOf = q => .72 + .30 * q.n + .24 * (q.wa ?? .5) - .16 * (q.xa || 0);
// from 0 to 1: soil, water, weeds, how it was ploughed and sown, how it was brought in, and what stood there before
export const quality = (q, sc) => clamp(.20 + .17 * q.n + .20 * (q.wa ?? .5) + .11 * (1 - (q.xa || 0)) + .07 * (q.dq ?? .7) + .11 * (q.sq ?? .7) + .15 * sc + (q.lf && q.lf !== CROP[q.k].f ? .02 + .015 * sk('frot') : q.lf ? -.07 : 0) + (CROP[q.k].hot ? .01 * sk('fglass') : 0), .1, 1);
export const seedCost = k => k === 'lark' && S.tl9?.f?.lark === 1 && !fm().ch.lark ? 0 : Math.max(3, Math.round(CROP[k].y * priceOf(k) * .07 * (CROP[k].sd || 1) * foodK() * (1 - .15 * sk('fseed')) * guildOff('farm')));

// ---------- the barn ----------
export const cap = () => big() ? STORE[lv('barn')] : 4000, full = () => Object.values(fm().st).reduce((a, e) => a + e.n, 0);
export function store(k, n, q = .7) { const f = fm(); n = Math.min(Math.round(n), Math.max(0, cap() - full())); if (n <= 0) return 0; const e = f.st[k] ||= { n: 0, q, d: S.day }, t = e.n + n; e.q = (e.q * e.n + q * n) / t; e.d = Math.round((e.d * e.n + S.day * n) / t); e.n = t; return n; }
export function take(k, n) { const e = fm().st[k], m = Math.min(n, e?.n || 0); if (m) { e.n -= m; if (e.n < 1) delete fm().st[k]; } return m; }
export const count = k => S.fm?.st?.[k]?.n || 0; export const put9 = (k, n) => { const e = (fm().st[k] ||= { n: 0, q: .7, d: S.day }); e.n += n; }; // something that you have taken out and bring back
// how fresh: what keeps for ever in the larder also does here; the big barn is cooler
export const freshOf = k => { const e = fm().st[k]; if (!e || !ING[k] || !ING[k].k) return 1; const old = (S.day - e.d) / (lv('barn') > 2 ? 4 : 2); return Math.max(.5, fresh(k, S.day - Math.max(0, old), home())); };
const Q = q => .35 + .80 * q + (q >= .9 ? .22 : 0);
export const demand = k => Math.max(.45, 1 - .11 * (S.fm?.mk?.[k] || 0));
export const stars = () => { const r = S.fm?.rep || 0; let s = 0; while (s < 5 && r >= STARS[s + 1]) s++; return s; };
// what one of them is worth at the market. at: how good
export const worth = (k, at = fm().st[k]?.q ?? .7) => priceOf(k) * foodK() * Q(at) * freshOf(k) * (1 + .06 * stars()) * (1 + .04 * sk('fsell') + (sk('fcap') && S.fm?.gd === S.day ? .10 : 0)) * (hooks.price?.(k) || 1) * guildUp('farm');
// n of them sold at once: the price goes down as they go
export function offer(k, n) { const c = LOT(k), p = worth(k); let m = fm().mk[k] || 0, sum = 0, l = n; while (l > 0) { const s = Math.min(l, c / 4); sum += s * p * Math.max(.45, 1 - .11 * m); m += s / c; l -= s; } return Math.round(sum); }
export function sell(k, n) { n = Math.min(n, count(k)); if (n < 1) return 0; const c = offer(k, n), q = fm().st[k].q; take(k, n); fm().mk[k] = (fm().mk[k] || 0) + n / LOT(k); renown(n / LOT(k) * (q - .45) * 8); earn(c, 'farm'); fm().inc = (fm().inc || 0) + c; changed('farm'); return c; }
export const renown = n => { const f = fm(), a = stars(); f.rep = Math.max(0, f.rep + n); return stars() > a; };
// into your larder at home, into the basket, or into the kitchen of your inn
export const MILLED = k => CROP[k]?.to && !ING[k] ? CROP[k].to : null;
export function toLarder(k, n) { const kk = ING[k] ? k : null; if (!kk) return 0; const q = fm().st[k]?.q ?? .7, m = take(k, n); if (m) put(home(), kk, m, Math.min(1, q + .08 + .06 * sk('both49'))); changed('farm'); return m; }
export function toBasket(k, n) { if (!ING[k]) return 0; const q = fm().st[k]?.q ?? .7, m = take(k, Math.min(n, Math.max(0, room() - inBasket()))); if (m) put(basket(), k, m, Math.min(1, q + .08 + .06 * sk('both49'))); return m; }
// somebody else's mill keeps one bag in eight. Your own (livestock.js) keeps nothing
export function milled(k, n) { const to = MILLED(k); if (!to) return 0; const q = fm().st[k]?.q ?? .7, m = take(k, n), out = Math.round(m * (to === 'sugar' ? .5 : .85) * (lv('mill') ? 1 : .875)); if (out) put(home(), to, out, Math.min(1, q + .05)); changed('farm'); return out; }

// ---------- the stand at the road ----------
const OPENH = [7, 19];
function stand(d) { const f = fm(), l = lv('stand'); if (!l) return; let h = 0, t = now() - d; for (let i = 0; i < Math.ceil(d); i++) { const x = (t + i) % 24; if (x >= OPENH[0] && x < OPENH[1]) h += d / Math.ceil(d); } let v = SOLD[l] * foodK() * h * (1 + .08 * stars() + .25 * sk('both51')), got = 0; const L = Object.keys(f.st).filter(k => !f.keep[k] && !['hay', 'straw', 'dung'].includes(k)).sort(() => Math.random() - .5); for (const k of L) { if (v <= 0) break; const p = worth(k) * 1.3, n = Math.min(f.st[k].n, Math.floor(v / p / Math.max(1, L.length * .5)) + 1), q = f.st[k].q; take(k, n); v -= n * p; got += n * p; renown(n / LOT(k) * (q - .45) * 6); } if (got) f.box = Math.round((f.box || 0) + got); }
export const emptyBox = () => { const f = fm(), n = f.box || 0; if (!n) return 0; f.box = 0; earn(n, 'farm'); f.inc = (f.inc || 0) + n; changed('farm'); return n; };

// ---------- the slate at the gate ----------
export const slots = () => 2 + sk('forder') + (stars() > 2 ? 1 : 0);
export const pays = o => Math.round(o.n * priceOf(o.k) * foodK() * Q(.8) * (WANT[o.w]?.m || 1.5) * (1 + .06 * stars()) * (1 + .06 * sk('forpay')) * (o.x || 1) * guildFour('farm'));
export const first9 = () => fresh9(1);
function fresh9(sure) { const f = fm(), r = RNG(S.day * 977 + 31); f.od = f.od.filter(o => o.d >= S.day); if (f.od.length >= slots() || r() < .25 && !sure) return null; const can = k => CROP[k] ? canGrow(k) && (!CROP[k].hot || lv('green')) : TREES[k] ? lv('orchard') : k === 'straw' ? f.h > 3 : !!hooks.can?.(k), W = Object.keys(WANT).filter(w => !f.od.some(o => o.w === w) && WANT[w].w.some(can)); if (!W.length) return null; const w = W[Math.floor(r() * W.length)], K = WANT[w].w.filter(can), k = K[Math.floor(r() * K.length)], y = CROP[k]?.y || (TREES[k] ? TREES[k].y * 3 : LOT(k) * .5), o = { w, k, n: (v => v < 20 ? Math.max(2, Math.round(v)) : Math.round(v / 10) * 10)(y * (.35 + .5 * r()) * (WANT[w].big || 1)), d: S.day + 5 + Math.ceil(CROP[k]?.d || 4), x: 1 }; f.od.push(o); return o; }
export function deliver(o) { const f = fm(), e = f.st[o.k]; if (!e || e.n < o.n) return 0; const q = e.q, c = Math.round(pays(o) * (.55 + .45 * clamp(Q(q) / Q(.8), 0, 1.4))); take(o.k, o.n); f.od.splice(f.od.indexOf(o), 1); f.done = (f.done || 0) + 1; renown(4 + 8 * q); earn(c, 'farm'); f.inc = (f.inc || 0) + c; gain(20); hooks.friend?.(o.w); changed('farm'); return c; }

// ---------- building ----------
export const nextUp = k => UP[k].lv[lv(k)] || null;
export const upCost = (k, wood) => { const u = nextUp(k); return u ? Math.round(u[1] * (wood ? .66 : 1) * (lv(k) ? 1 : hooks.cheap?.(k) || 1)) : 0; };
export function build(k, wood) { if (!pay(upCost(k, wood))) return false; const f = fm(); f.up[k] = lv(k) + 1; if (k === 'orchard') f.tr = Array(12).fill(S.day - 4); changed('farm'); return true; }
export function buy() { if (!pay(PRICE)) return false; const f = fm(), had = own(); tick(); f.own = S.day; f.k ||= S.day; f.t = now(); if (had) grown9('farm'); else { f.f = []; f.st = {}; } f.les = 0; delete f.in9; for (let i = 0; i < 6; i++) strip(i); changed('farm'); return true; }

// ---------- the orchard ----------
export const treeKind = i => ['apple', 'pear', 'cherry', 'plum'][Math.floor(i / 3)], treeRipe = i => lv('orchard') && S.day - (fm().tr?.[i] ?? S.day) >= TREES[treeKind(i)].d;
export function pickTree(i, sc = .8) { const k = treeKind(i), n = Math.round(TREES[k].y * (.7 + .4 * sc) * (1 + .08 * lv('bees') + .2 * sk('forch') + sk('w:green'))); fm().tr[i] = S.day; const m = store(k, n, clamp(.55 + .4 * sc)); changed('farm'); return { k, n: m }; }

// ---------- every morning ----------
export function morning(L) {
  if (pupil()) return tick(); if (!own()) { if (!known() && S.day >= 3 && rankAny() >= 1 && !S.seen.farm9) { S.seen.farm9 = S.day; fm().k = S.day; L.push('A note in round handwriting has been pushed under the door. “My grandparents’ farm is for sale. It’s the last one on the road, out past Hollin End. I’m not saying that you should buy it. I’m only saying that somebody should. The gate isn’t locked, have a look. Posy Larkin.”'); } return; }
  const f = fm(); tick(); if (RNG(S.day * 53 + 7)() < .24) { for (const q of f.f) if (q) q.w = Math.max(q.w, .85); L.push('It rained in the night. Out on the farm, everything is wet.'); }
  const n = all().filter(ripe).length; if (n) L.push(n === 1 ? `One strip on your farm is ripe: ${nameOf(all().find(ripe).k).toLowerCase()}.` : `${n} strips on your farm are ripe.`); const o = fresh9(); if (o) L.push(`${hooks.short?.(o.w) || 'Somebody'} has written on the slate ${big() ? 'at your farm gate' : 'in your farm store'}: ${o.n} ${nameOf(o.k).toLowerCase()}.`); if (f.box > 0) L.push(`There are ${f.box.toLocaleString('en-US')} crowns in the box at the farm stand.`); if (full() > cap() * .96) L.push(big() ? 'The barn on your farm is full. Sell something, or carry something home.' : 'Your farm store in Linden Square is full. Sell something, or carry something home.');
}
void GOODS; void CK;