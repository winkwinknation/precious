// Potions, the rules: what is in the jars, what comes of a mixture, how good it gets, how long it keeps, what it's worth, and who has ordered some.
// The lists are in postuff.js, the room under the roof in poroom.js, the work with your hands in powork.js, the pages in pobook.js, and what a potion does to you in pofx.js.
// S.po: own: the day you cleared the room out, up { what: how far }, st { ingredient: how many pinches }, pr { ingredient: 1 the strong property, 2 the weak one, 3 both }, kn { potion: { n, b: best, a: usually } }, hn { potion: a hint that you've been given }
//   cur: what you're working on { k, fr: { i, f, m }, w: [steps], s, q: [] , sh, co }, b: [bottles { id, k, n, q, d, sh, co }], gl { 'round:clear': empty ones }, gw: bottles that are coming from your glassworks, sf: [what stands in your shop], mk { potion: sold lately }, od: [orders], us { potion: how many on this trip }, fx: [what is working now]
import { rankAny, S, changed, earn, pay, guildUp, guildOff, guildFour, grown9 } from './state.js';
import { clamp, RNG } from './core.js';
import { sk, gain, XP } from './skills.js';
import { foodK, young, ck, have as larder, take as fromLarder, add as toLarder } from './food.js';
import { herbs, reags, takeHerb, addHerb, PLANT, REAG } from './herbs.js';
import { ING } from './foodstuff.js';
import { AX, IN, INK, POT, PK, ODDK, LEAVES, BOOKS, TOLD, SHAPE, GLASS, UP, CLEAR, BATCH, RACK, SHELF, TRAY, WANT } from './postuff.js';
export { CLEAR, TRAY };

export const po = () => { const p = S.po ||= {}; for (const k of ['up', 'st', 'pr', 'kn', 'hn', 'gl', 'mk', 'us', 'bk']) p[k] ||= {}; for (const k of ['b', 'sf', 'od', 'fx']) p[k] ||= []; p.tm ??= now(); return p; };
export const now = () => S.day * 24 + S.hour, own = () => !!S.po?.own, lv = k => S.po?.up?.[k] || 0;
export const hooks = { friend: null, short: null, clock: null, learnt: [], made: [], sold: [] };
export const batch = () => BATCH[lv('flask')], racks = () => RACK[lv('rack')], shelf = () => SHELF[lv('shelf')], bottles = () => (S.po?.b || []).reduce((a, b) => a + b.n, 0), room = () => Math.max(0, racks() - bottles());
const id9 = () => (po().ids = (po().ids || 0) + 1), any = L => L[Math.floor(Math.random() * L.length)];

// ---------- the jars ----------
export const nameOf = i => IN[i].n || (IN[i].from === 'h' ? PLANT[i].n : IN[i].from === 'r' ? REAG[i].n : ING[i].n);
export const have = i => { const f = IN[i].from; return Math.floor(f === 'h' ? herbs()[i]?.n || 0 : f === 'r' ? reags()[i] || 0 : f === 'f' ? larder(ck(), i) : S.po?.st?.[i] || 0); };
export function take(i, n) { const f = IN[i].from; if (f === 'h') takeHerb(i, n); else if (f === 'r') { reags()[i] -= n; if (reags()[i] <= 0) delete reags()[i]; } else if (f === 'f') fromLarder(ck(), i, n); else { po().st[i] -= n; if (po().st[i] <= 0) delete po().st[i]; } changed('potion'); }
export function put(i, n = 1) { if (IN[i].from === 'h') addHerb(i, n, .6); else po().st[i] = (po().st[i] || 0) + n; (po().sn ||= {})[i] = 1; changed('potion'); }
// what you've ever had in your hands. Only that is shown
export const seen = i => !!(S.po?.sn?.[i] || S.po?.pr?.[i] || have(i) > 0 || IN[i].b && IN[i].at !== 'foe');
// What the boy brings, if you write him a list: minerals and things from the shore, dried herbs, and later on what others bring up from below. It costs more than going yourself
export const orders = i => { const e = IN[i], r = rankAny(); return e.from === 'h' ? PLANT[i].t === 1 || PLANT[i].t === 2 && r > 1 : !!e.b && (e.at !== 'foe' || r > 1); };
export const costOf = i => Math.max(2, Math.round((IN[i].from === 'h' ? PLANT[i].p * 2.6 * young() : IN[i].b * foodK()) * (1 - .06 * sk('bbuy')) * guildOff('brew')));
export function buy(i, n) { if (!orders(i) || !pay(costOf(i) * n)) return false; put(i, n); return true; }

// ---------- what's in them ----------
export const knownP = i => { const b = S.po?.pr?.[i] || 0, L = Object.keys(IN[i].p); return L.filter((_, j) => b & (1 << j)); }, props = i => Object.entries(IN[i].p);
const show = (i, j) => { const p = po().pr, b = p[i] || 0; if (b & (1 << j)) return false; p[i] = b | (1 << j); return true; };
// A pinch on the tongue. Gives back what you notice, and sometimes it does something to you
export function taste(i) { if (have(i) < 1) return null; const b = po().pr[i] || 0, L = Object.keys(IN[i].p), n = sk('ptaste') ? 2 : 1, out = []; take(i, 1); for (let j = 0; j < 2 && out.length < n; j++) if (!(b & (1 << j))) { show(i, j); out.push(L[j]); } po().tt = (po().tt || 0) + 1; gain(6); changed('potion'); return { L: out, odd: Math.random() < .14 ? any(ODDK.filter(k => !['none', 'flip'].includes(k))) : null }; }
export const vec = p => { const v = [0, 0, 0, 0, 0, 0, 0, 0]; for (const k in p) { const [i, s] = AX[k]; v[i] += s * p[k]; } return v; }, blend = m => { const v = [0, 0, 0, 0, 0, 0, 0, 0]; for (const i in m) vec(IN[i].p).forEach((x, j) => { v[j] += x * m[i]; }); return v; };
const len = v => Math.hypot(...v), cos = (a, b) => { const l = len(a) * len(b); return l ? a.reduce((s, x, i) => s + x * b[i], 0) / l : 0; };
const TV = {}; for (const k of PK) TV[k] = vec(POT[k].p);
// only what you know about a mixture, as far as you know it: [[property, how much]], and whether there's more to it
export const guess = m => { const v = [0, 0, 0, 0, 0, 0, 0, 0]; let q = 0; for (const i in m) { const K = knownP(i); for (const [p, n] of props(i)) if (K.includes(p)) { const [a, s] = AX[p]; v[a] += s * n * m[i]; } else q = 1; } const L = []; for (const p in AX) { const [a, s] = AX[p]; if (v[a] * s > 0) L.push([p, Math.abs(v[a])]); } return { L: L.sort((a, b) => b[1] - a[1]), q }; };
export const MIN = 3, MAX = 6, count = m => Object.values(m).reduce((a, b) => a + b, 0);
export const can9 = f => f !== 'd' || !!lv('drip');
const there = k => { const P = POT[k]; return !(P.s === 'guild' && !S.po?.gd) && !(P.s === 'story' && !S.po?.sy) && !(P.mg && !S.mg); };
// what a mixture turns into. fit: how well the amounts are chosen, from 0 to 1. near: it only wants another fire
export function match(m, f) { const v = blend(m); if (len(v) < 3) return { fit: 0 }; let k = null, c = 0, near = null, nc = 0; for (const p of PK) { if (!there(p)) continue; const e = cos(v, TV[p]); if (POT[p].f === f) { if (e > c) { c = e; k = p; } } else if (e > nc) { nc = e; near = p; } } if (c >= .86) return { k, fit: clamp((c - .82) / .12) }; return { fit: 0, close: c > .76 ? k : null, near: nc >= .88 ? near : null }; }

// ---------- recipes ----------
export const knows = k => !!S.po?.kn?.[k], known = () => PK.filter(knows), openly = () => PK.filter(k => POT[k].s !== 'hid' && there(k)), hidden = () => PK.filter(k => POT[k].s === 'hid');
export function learn(k, quiet) { if (knows(k)) return false; po().kn[k] = { n: 0, b: 0, a: 0 }; delete po().hn[k]; for (const i in POT[k].r) { po().sn ||= {}; po().sn[i] = 1; } gain(XP.page); changed('potion'); for (const f of hooks.learnt) f(k, quiet); return true; }
export { BOOKS, TOLD }; export const PAGES = () => PK.filter(k => POT[k].s === 'find' && there(k) && !knows(k)), book = b => { if (po().bk[b.k] || !pay(Math.round(b.p))) return false; po().bk[b.k] = 1; for (const k of b.r) learn(k, 1); sk('ptaste'); changed('potion'); return true; };
// a loose page out of an old chest: a recipe, or a hint about one that nobody has written down
export function page() { const L = PAGES(), H = hidden().filter(k => !knows(k) && !po().hn[k]); if (H.length && (!L.length || Math.random() < .35)) { const k = any(H); po().hn[k] = 1; changed('potion'); return { hn: k }; } if (!L.length) return null; const k = any(L); learn(k, 1); return { k }; }
export const HEART = () => 3 - sk('bheart'), byHeart = k => (S.po?.kn?.[k]?.n || 0) >= HEART(), heartQ = k => { const e = S.po.kn[k]; return clamp(Math.max(.5, (e.a || .6) * .97) + .015 * sk('bheart'), .5, .95); };
export const mult = () => batch() > 4 ? 2 : 1, needs = k => Object.entries(POT[k].r).map(([i, n]) => [i, n * mult()]), enough = k => needs(k).every(([i, n]) => have(i) >= n);

// ---------- glass ----------
export const key = (s, c) => s + ':' + c, empty = k => S.po?.gl?.[k] || 0, empties = () => Object.values(S.po?.gl || {}).reduce((a, b) => a + b, 0), phial = () => Math.max(2, Math.round(3.2 * foodK()));
export function buyGlass(n) { if (!pay(phial() * n)) return false; hooks.need?.('glass'); po().gl['round:clear'] = empty('round:clear') + n; changed('potion'); return true; }
export const blow = (s, c) => { po().gw = { s, c, n: TRAY, d: S.day }; changed('potion'); };
export const size = f => batch() + sk('pmore') + (f === 'd' && lv('drip') > 1 ? 1 : 0);

// ---------- the work ----------
// k: a recipe. fr: something of your own, { i: what's in it, f: how }. g: the glass, 'round:clear'
export function start(k, fr, g) {
  const p = po(), f = k ? POT[k].f : fr.f, m = k ? Object.fromEntries(needs(k)) : Object.fromEntries(Object.entries(fr.i).map(([i, n]) => [i, n * mult()])), n = Math.min(size(f), empty(g), Math.max(1, room())); if (n < 1) return false; for (const i in m) if (have(i) < m[i]) return false; for (const i in m) take(i, m[i]);
  p.gl[g] -= n; if (p.gl[g] <= 0) delete p.gl[g]; const [sh, co] = g.split(':'), r = k ? { k, fit: 1 } : match(fr.i, f); if (k) r.fit = clamp((cos(blend(POT[k].r), TV[k]) - .82) / .12);
  p.cur = { k: k || null, fr: k ? null : { i: { ...fr.i }, f }, i: k ? { ...POT[k].r } : { ...fr.i }, f, r, w: ['grind', 'heat', ...(f === 'd' ? ['drip'] : []), 'phial'], s: 0, q: [], sh, co, n }; changed('potion'); return true;
}
export function step(q) { const c = po().cur; if (!c) return null; c.q.push(clamp(q)); c.s++; if (c.s < c.w.length) { changed('potion'); return null; } return finish(c); }
export const whole = (k, g) => { if (!start(k, null, g)) return null; const q = heartQ(k); let r = null; while (po().cur) r = step(q); return r; };
function finish(c) {
  const p = po(), W = c.w.map(w => ({ grind: .8, heat: 1.6, drip: 1.2, phial: .7 })[w]), hand = c.q.reduce((a, q, i) => a + q * W[i], 0) / W.reduce((a, b) => a + b, 0), T = POT[c.r.k]; p.cur = null; p.nb = (p.nb || 0) + 1; hooks.clock?.(T && T.l > 3 ? .8 : .6);
  const news = []; for (const i in c.i) { if (c.fr) for (let j = 0; j < (sk('ptaste') > 1 ? 2 : 1); j++) { const L = Object.keys(IN[i].p); for (let n = 0; n < 2; n++) if (show(i, n)) { news.push([i, L[n]]); break; } } }
  const note = (k, o) => { if (c.fr) p.lg = [{ i: c.i, f: c.f, k, o }, ...(p.lg || []).filter(e => e.f !== c.f || JSON.stringify(Object.entries(e.i).sort()) !== JSON.stringify(Object.entries(c.i).sort()))].slice(0, 24); };
  if (!T) { let h = 7; for (const i of Object.keys(c.i).sort()) for (const s of i + c.i[i] + c.f) h = (h * 31 + s.charCodeAt(0)) >>> 0; const o = ODDK[h % ODDK.length], b = add({ k: 'odd', o, n: c.n, q: hand, d: S.day, sh: c.sh, co: c.co }); p.od9 ||= {}; note(null, o); gain(10); changed('potion'); return { odd: o, b, n: c.n, news, close: c.r.close, near: c.r.near }; }
  const k = c.r.k, fresh = !knows(k); note(k); if (fresh) { learn(k, 1); gain(XP.newDesign); } const e = p.kn[k], q = clamp(.70 * hand + .30 * c.r.fit - .025 * (T.l - 1) + .012 * Math.min(4, e.n) + .02 + (sk('both54') && Object.keys(c.i).some(i => IN[i].from === 'h') ? .03 : 0), .05, 1); e.n++; e.b = Math.max(e.b, q); e.a = e.a ? e.a * .6 + q * .4 : q; const b = add({ k, n: c.n, q, d: S.day, sh: c.sh, co: c.co }); gain(Math.round((10 + 9 * T.l) * (.6 + .6 * q))); for (const f of hooks.made) f(k, q, c.n); changed('potion'); return { k, q, b, n: c.n, fresh: fresh && !!c.fr, news, first: e.n === 1 };
}
export function stop() { const c = po().cur; po().cur = null; if (c && c.s < 1) for (const i in c.i) { if (IN[i].from === 'r') reags()[i] = (reags()[i] || 0) + c.i[i] * mult(); else if (IN[i].from === 'f') { /* it's been cut up, and it's gone */ } else put(i, c.i[i] * mult()); } if (c) po().gl[key(c.sh, c.co)] = empty(key(c.sh, c.co)) + c.n; changed('potion'); }

// ---------- bottles ----------
function add(b) { const L = po().b, e = L.find(o => o.k === b.k && o.o === b.o && o.sh === b.sh && o.co === b.co && Math.abs(o.q - b.q) < .03 && Math.abs(o.d - b.d) < 2); if (e) { e.q = (e.q * e.n + b.q * b.n) / (e.n + b.n); e.n += b.n; return e; } b.id = id9(); L.push(b); return b; }
export const keeps = b => Math.round(12 * (SHAPE[b.sh]?.keep || 1) * (GLASS[b.co]?.keep || 1) * (1 + .3 * sk('pkeep')) * (S.hm === 'herb' && S.hs?.herb?.st?.cool ? 1.25 : 1)), age = b => S.day - b.d, fresh = b => { const o = age(b) - keeps(b); return o <= 0 ? 1 : Math.max(.5, 1 - .05 * o); };
export const freshSay = b => { const l = keeps(b) - age(b); return l > 0 ? l === 1 ? 'Keeps its strength until tomorrow' : `Keeps its strength for ${l} more days` : `Old, ${Math.round(fresh(b) * 100)}% of its strength is left`; };
// how strongly it works. 1 is what the book says
export const power = b => (.62 + .46 * b.q + (b.q >= .9 ? .05 : 0)) * fresh(b) * (1 + (SHAPE[b.sh]?.k || 0) + (GLASS[b.co]?.k || 0) + (POT[b.k]?.u === 'throw' || POT[b.k]?.u === 'blade' ? GLASS[b.co]?.thr || 0 : 0) + .04 * sk('pstrong') + (sk('both55') && (b.sh !== 'round' || b.co !== 'clear') ? .05 : 0) + sk('w:potent'));
export const of = k => (S.po?.b || []).filter(b => b.k === k && b.n > 0).sort((a, b) => power(b) - power(a)), total = k => of(k).reduce((a, b) => a + b.n, 0);
export function draw(b, n = 1) { b.n -= n; const L = po().b; if (b.n <= 0) L.splice(L.indexOf(b), 1); changed('potion'); }
// on your belt: a few of each kind for every trip (fightkit.js)
export const CARRY = () => 3 + sk('pcarry'), left = k => { const L = of(k); if (!L.length) return 0; const most = CARRY() + (L.some(b => b.sh === 'flat') ? 2 : 0) - (S.po.us?.[k] || 0); return Math.max(0, Math.min(total(k), most)); };
export function sip(k) { const b = of(k)[0]; if (!b || left(k) < 1) return null; po().us[k] = (po().us[k] || 0) + 1; const c = { ...b }; if (sk('pcap') && po().cp !== S.day) { po().cp = S.day; c.free = 1; } else draw(b); return c; }
export const belt = () => PK.filter(k => POT[k].g === 'fight' && !POT[k].hr && total(k) > 0);
export const home = () => { if (S?.po && Object.keys(S.po.us || {}).length) S.po.us = {}; };

// ---------- crowns ----------
const Q = q => .40 + .74 * q + (q >= .9 ? .2 : 0);
export const worth = b => b.k === 'odd' ? 14 * foodK() * (sk('podd') ? 4 : 1) : POT[b.k].v * foodK() * Q(b.q) * (.4 + .6 * fresh(b)) * (1 + (GLASS[b.co]?.pay || 0) + (lv('seal') ? .07 : 0) + .05 * sk('psell')) * guildUp('brew');
export const demand = k => Math.max(.2, 1 - .075 * ((S.po?.mk?.[k] || 0) + PK.reduce((a, q) => a + (q !== k && POT[q]?.g === POT[k]?.g ? S.po?.mk?.[q] || 0 : 0), 0) * .22));
export const offer = (b, n) => { let s = 0; const m = po().mk, was = m[b.k] || 0; for (let i = 0; i < n; i++) { s += worth(b) * demand(b.k); m[b.k] = (m[b.k] || 0) + 1; } if (was) m[b.k] = was; else delete m[b.k]; return Math.round(s); };
function took(k, n, p) { const o = po(); if (k !== 'odd') o.mk[k] = (o.mk[k] || 0) + n; earn(p, 'potion'); o.inc = (o.inc || 0) + p; for (const f of hooks.sold) f(k, n, p); }
export function sell(b, n) { n = Math.min(n, b.n); if (n < 1) return 0; const p = offer(b, n); draw(b, n); took(b.k, n, p); XP.sold && gain(Math.round(3 * n)); changed('potion'); return p; }
// the shelf in your shop: people take one now and then
export const onShelf = () => po().sf.length; export function toShelf(b) { if (onShelf() >= shelf() || b.k === 'odd') return false; po().sf.push({ k: b.k, q: b.q, d: b.d, sh: b.sh, co: b.co, n: 1 }); draw(b); return true; }
export const backAll = () => { for (const b of po().sf.splice(0)) add({ ...b }); changed('potion'); };
// ---------- orders ----------
export const slots = () => 2 + (lv('shelf') > 0 ? 1 : 0) + ((S.po?.done || 0) > 11 ? 1 : 0), pays = o => Math.round(o.n * POT[o.k].v * foodK() * Q(.8) * WANT[o.w].m * (1 + .05 * sk('psell')) * guildFour('brew'));
export const first9 = () => fresh9(1);
function fresh9(sure) { const p = po(), r = RNG(S.day * 733 + 29); p.od = p.od.filter(o => o.d >= S.day); if (p.od.length >= slots() || r() < .3 && !sure) return null; const W = Object.keys(WANT).filter(w => !p.od.some(o => o.w === w) && Object.keys(WANT[w].w).some(knows)); if (!W.length) return null; const w = W[Math.floor(r() * W.length)], K = Object.keys(WANT[w].w).filter(knows), k = K[Math.floor(r() * K.length)], [lo, hi] = WANT[w].b, o = { w, k, n: lo + Math.floor(r() * (hi - lo + 1)), d: S.day + 5 }; p.od.push(o); return o; }
export function deliver(o) { const L = of(o.k).reverse(), t = L.reduce((a, b) => a + b.n, 0); if (t < o.n) return 0; let n = o.n, q = 0; for (const b of L) { const m = Math.min(n, b.n); if (!m) continue; q += m * b.q * fresh(b); n -= m; draw(b, m); } q /= o.n; const v = Math.round(pays(o) * clamp(Q(q) / Q(.8), .5, 1.5)); po().od.splice(po().od.indexOf(o), 1); po().done = (po().done || 0) + 1; took(o.k, 0, v); gain(24); hooks.friend?.(o.w); changed('potion'); return v; }

// ---------- building ----------
export const nextUp = k => UP[k].lv[lv(k)] || null, upCost = (k, wood) => { const u = nextUp(k); return u ? Math.round(u[1] * (wood ? .7 : 1)) : 0; };
export function build(k, wood) { if (!pay(upCost(k, wood))) return false; po().up[k] = lv(k) + 1; changed('potion'); return true; }
export function clear(wood) { if (!pay(Math.round(CLEAR * (wood ? .7 : 1)))) return false; grown9('herb'); if (own()) { changed('potion'); changed('own'); return true; } return begin(); }
// what lies ready for you on the first day, in the small shop as well
export function begin() { const p = po(); p.own = S.day; p.tm = now(); p.gl['round:clear'] = empty('round:clear') + 9; for (const k of PK) if (POT[k].s === 'start') learn(k, 1); for (const [i, n] of [['brim', 6], ['chalk', 6], ['oyster', 3]]) put(i, n); put('marigold', 4); put('comfrey', 4); put('chamomile', 4); for (const k of ['heal', 'fire9', 'steady']) for (const i in POT[k].r) po().pr[i] = 1; changed('potion'); return true; }

// ---------- from below, and from the shore ----------
// something in the mine or in the forest has gone down. Gives back what it left, if you know what that's good for
export function dropped(k) { const e = LEAVES[k]; if (!own() || !e || Math.random() > e[1]) return null; const n = e[1] === 1 ? 3 : 1; put(e[0], n); return [e[0], n]; }
export const ORES = INK.filter(i => IN[i].at === 'ore'), BEACH = INK.filter(i => IN[i].at === 'shore');

// ---------- time ----------
export function tick() {
  if (!own()) return; const p = po(), t = now(); let h = t - p.tm; if (h < 0) { p.tm = t; return; } if (h < 1) return; const n = Math.min(72, Math.floor(h)); for (let i = 0; i < n; i++) { const at = ((p.tm + i) % 24 + 24) % 24; for (const k in p.mk) { p.mk[k] -= .16; if (p.mk[k] <= 0) delete p.mk[k]; } if (p.sf.length && at >= 9 && at < 19 && Math.random() < .42) { const j = Math.floor(Math.random() * p.sf.length), b = p.sf[j], v = Math.round(worth(b) * 1.12 * demand(b.k)); p.sf.splice(j, 1); took(b.k, .6, v); p.ss ||= [0, 0]; p.ss[0]++; p.ss[1] += v; } } p.tm += n; changed('potion');
}
// everything for one batch of k, if it isn't there yet (learn.js)
export function kit(k) { learn(k, 1); for (const [i, n] of needs(k)) { const m = n - have(i); if (m > 0) IN[i].from === 'f' ? toLarder(ck(), i, m, .7) : IN[i].from === 'r' ? reags()[i] = (reags()[i] || 0) + m : put(i, m); } if (empty('round:clear') < size(POT[k].f)) po().gl['round:clear'] = size(POT[k].f); changed('potion'); changed('larder'); }
export function morning(L) {
  if (!own()) return; for (const k of PK) if (POT[k].s === 'start' && !knows(k)) learn(k, 1); tick(); const p = po(); if (p.gw && p.gw.d < S.day) { const g = p.gw, k = key(g.s, g.c); p.gl[k] = empty(k) + g.n; delete p.gw; L.push(`${g.n} empty bottles for your potions have come from your glassworks: ${SHAPE[g.s].n.toLowerCase()}, ${GLASS[g.c].n.toLowerCase()} glass.`); }
  if (p.ss?.[0]) { L.push(`${p.ss[0] === 1 ? 'One potion' : `${p.ss[0]} potions`} went from the shelf in your shop, for ${p.ss[1].toLocaleString('en-US')} crowns.`); p.ss = [0, 0]; }
  const o = fresh9(); if (o) L.push(`${WANT[o.w].n} would like ${o.n} ${o.n === 1 ? 'bottle' : 'bottles'} of ${POT[o.k].n.toLowerCase()} from your stillroom.`);
}
