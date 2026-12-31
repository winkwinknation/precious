// The people and golems who work at the brewhouse, in the room under its roof, and on the farm. Like those of the glassworks (glasscrew.js) they add their places to staff.js.
// What each of them is told is in p.task:
// brewh: c [what to brew], buy 1 = may order what is missing, sell 1 = takes ripe barrels to the taverns. still9: c [which potions], lim how many of each, buy, to 'shelf' = puts them out for customers
// fields: c [what to sow], '' whatever stood there before, tr 1 = picks the orchard, dung 1. barn: buy 1 = may order feed, bees 1. dairy: c [what to make]. cart9: all 1 = everything that you don't keep, od 1 = takes the orders along
import { S, changed, pay } from './state.js';
import * as C from './staff.js'; import * as GO from './golem.js';
import * as B from './brew.js'; import { BREW, STUFF, BOTTLES } from './brewstuff.js';
import * as P from './potion.js'; import { POT, PK as POTK } from './postuff.js';
import * as F from './farm.js'; import * as H from './livestock.js'; import { CROP, CK, LOT, nameOf } from './farmstuff.js';
import * as T9 from './tavern.js';
import { damp } from './skills.js';
import { clamp } from './core.js';

const low = t => t[0].toLowerCase() + t.slice(1), q9 = p => clamp(C.qual(p) + (Math.random() - .5) * .06, .2, .97);
// the clock stands still for you while they work, and you learn less from it than from your own hands
const quiet = f => { const a = B.hooks.clock, b = P.hooks.clock, d = damp.k; B.hooks.clock = P.hooks.clock = null; damp.k = .15; try { return f(); } finally { B.hooks.clock = a; P.hooks.clock = b; damp.k = d; } };
// what they make doesn't count as something that you know by heart
const mine = (K, k, f) => { const e = K[k], was = e && { n: e.n, b: e.b, a: e.a }, r = quiet(f); if (was && K[k]) Object.assign(K[k], was); return r; };
const farm = () => F.big(), house = () => F.lv('dairy') > 0 || F.lv('smoke') > 0 || F.lv('mill') > 0;

Object.assign(C.POST, {
  brewh: { n: 'The brewhouse', g: 'make', j: 'Brewer', own: B.own, d: 'Mashes, boils and presses, looks after the tuns, and fills the barrels.' },
  still9: { n: 'The potion room', g: 'make', j: 'Apothecary', own: P.own, d: 'Makes the potions that you have chosen, and fills them into your bottles.' },
  fields: { n: 'The fields of the farm', g: 'make', j: 'Farmhand', own: farm, d: 'Ploughs, sows, waters, weeds and harvests, one strip after the other.' },
  barn: { n: 'The animals of the farm', g: 'make', j: 'Herder', own: () => farm() && H.list().length + (S.fm.hv || []).length > 0, d: 'Feeds the animals, changes the straw, and brings in milk, eggs, wool and honey.' },
  dairy: { n: 'The dairy of the farm', g: 'make', j: 'Cheesemaker', own: () => farm() && house(), d: 'Makes butter and cheese, hangs up the ham, and runs the mill.' },
  cart9: { n: 'The cart to the market', g: 'make', j: 'Carter', own: () => farm() && F.tier() > 1, d: 'Takes what’s in your barn to the market in town, a little at a time, so that the prices stay up.' },
  scull: { n: 'The kitchen of your inn', g: 'out', j: 'Kitchen golem', gm: 1, own: T9.own, d: 'Washes up, scrubs the pots, peels, and keeps the fire going.' },
}); C.POSTS.push('brewh', 'still9', 'fields', 'barn', 'dairy', 'cart9', 'scull');
Object.assign(C.TRADE, { brewh: 'brew', still9: 'brew', fields: 'farm', barn: 'farm', dairy: 'farm', cart9: 'farm' });
Object.assign(C.GNAME, { brew: 'Brewers’ Guild', farm: 'Farmers’ Guild', cook: 'Cooks’ Guild' });

// ---------- what they can be asked to do ----------
// how hard something is, against what they can do
const hard = (p, l) => l - 1 <= C.tierMax(p) + .01, lvAt = l => C.lvFor(Math.max(0, l - 1));
export const DRINKS = () => B.kn9(), POTIONS = () => POTK.filter(P.knows), CROPS = () => CK.filter(k => F.canGrow(k) && (!CROP[k].hot || F.lv('green')));
export const MAKES = () => [...(F.lv('dairy') ? ['butter', 'cream', 'cheese', 'goatcheese', ...(F.lv('dairy') > 1 ? ['bluecheese'] : [])] : []), ...(F.lv('smoke') ? ['bacon', 'ham'] : []), ...(F.lv('mill') ? ['flour'] : [])];
const levelOf = (post, k) => post === 'brewh' ? B.def(k)?.l || 1 : post === 'still9' ? POT[k].l : post === 'fields' ? CROP[k].t : 1;
export const able = (p, k, post = p.post) => hard(p, levelOf(post, k)), from = (k, post) => lvAt(levelOf(post, k));
export const listFor = post => ({ brewh: DRINKS, still9: POTIONS, fields: CROPS, dairy: MAKES })[post]?.() || [];
export const nameFor = (post, k) => post === 'brewh' ? B.def(k).n : post === 'still9' ? POT[k].n : post === 'dairy' && k === 'flour' ? 'Flour' : nameOf(k);
const best = post => { const L = listFor(post).filter(k => levelOf(post, k) < 2); return L.slice(0, post === 'fields' ? 3 : 1); };
C.MORE.brewh = { first: () => ({ c: best('brewh'), buy: 1, sell: 0 }) }; C.MORE.still9 = { first: () => ({ c: best('still9'), lim: 9, buy: 1, to: 'rack' }) }; C.MORE.fields = { first: () => ({ c: [], tr: 1, dung: 1 }) };
C.MORE.barn = { first: () => ({ buy: 0, bees: 1 }) }; C.MORE.dairy = { first: () => ({ c: MAKES() }) }; C.MORE.cart9 = { first: () => ({ all: 0, od: 1 }) }; C.MORE.scull = { first: () => ({}) };
const chosen = (p, L) => (p.task.c || []).filter(k => L.includes(k) && able(p, k));

// ---------- the brewhouse ----------
C.JOBS.brewh = p => {
  const b = B.bw(), T = p.task, full = b.t.filter(t => B.ready(t));
  if (full.length && B.spare() > 0) return { h: 1, do() { const t = b.t.find(t => B.ready(t)); if (!t) return ''; const k = t.k, r = b.kn[k] ? mine(b.kn, k, () => B.empty(t, q9(p))) : quiet(() => B.empty(t, q9(p))); if (!r) return ''; p.n++; p.v += Math.round(r.n * B.MUGS * B.worth(r.k, r.q)); return `${r.n} barrels of ${low(B.def(r.k).n)}`; } };
  const u = b.t.find(t => B.canTend(t)); if (u) return { h: .3, do() { quiet(() => B.tended(u, q9(p))); return ''; } };
  if (T.sell) { const c = b.c.filter(c => c.n >= 1 && (B.def(c.k)?.a[0] || 0) * .9 <= c.r && B.demand(c.k) > .7 && !b.od.some(o => o.k === c.k)).sort((x, y) => B.demand(y.k) * B.worth(y.k, y.q, y.r) - B.demand(x.k) * B.worth(x.k, x.q, x.r))[0]; if (c) return { h: .9, do() { const n = B.def(c.k).n; if (!b.c.includes(c) || !quiet(() => B.sell(c, 1))) return ''; return `1 barrel of ${low(n)} to the taverns`; } }; }
  if (full.length) { if (T.buy && b.br.n < B.racks() && S.money > B.barrelCost() * 6) return { h: .4, do() { B.buyBarrels(Math.min(3, B.racks() - b.br.n)); return 'new barrels'; } }; return b.br.n < B.racks() ? 'There are no empty barrels' : 'There is no more room in the cellar'; }
  if (b.cur) return 'You have a brew on the go yourself'; const L = chosen(p, DRINKS()); if (!L.length) return 'Nobody has said what to brew'; let why = '';
  const stock = k => b.c.reduce((a, c) => a + (c.k === k ? c.n : 0), 0) + b.t.reduce((a, t) => a + (t.k === k ? t.n : 0), 0); for (const k of L.sort((x, y) => stock(x) - stock(y))) {
    let w = B.stop(k); if (w === 'Some of it is missing.') { for (const q of B.needs(k)) if (q.have < q.n) B.bring(q.k, Math.ceil(q.n - q.have)); w = B.stop(k); if (w === 'Some of it is missing.') { const M = B.needs(k).filter(q => q.have < q.n), c = M.reduce((a, q) => a + B.costOf(q.k) * Math.ceil(q.n - q.have), 0); if (T.buy && M.every(q => B.sells().includes(q.k)) && S.money > c) return { h: .5, do() { for (const q of B.needs(k)) if (q.have < q.n) B.buyStuff(q.k, Math.ceil(q.n - q.have)); return 'an order for the brewhouse'; } }; w = `There is not enough ${STUFF[M[0].k].n[1].replace(/^\w+ of /, '')}`; } }
    if (w) { why ||= w.replace(/\.$/, ''); continue; } return { h: 2 + .7 * (B.def(k).l || 1), do() { if (B.stop(k)) return ''; let r = null; mine(b.kn, k, () => { B.start(k); while (b.cur) r = B.step(q9(p)); }); p.n++; if (r?.n) { p.v += Math.round(r.n * B.MUGS * B.worth(r.k, r.q)); return `${r.n} barrels of ${low(B.def(k).n)}`; } return `a tun of ${low(B.def(k).n)}`; } };
  } return why || 'All the tuns are full';
};

// ---------- the room under the roof ----------
C.JOBS.still9 = p => {
  const o = P.po(), T = p.task, SH = () => P.shelf() > P.onShelf(); if (T.to === 'shelf' && SH()) { const b = (o.b || []).filter(b => b.k !== 'odd' && (T.c || []).includes(b.k) && P.total(b.k) > 2).sort((x, y) => P.worth(y) - P.worth(x))[0]; if (b) return { h: .15, do() { P.toShelf(b); return ''; } }; }
  if (o.cur) return 'You have a potion on the fire yourself'; const L = chosen(p, POTIONS()); if (!L.length) return 'Nobody has said which potions to make'; if (P.room() < 1) return 'There is no more room for bottles';
  if (P.empties() < P.batch()) { if (T.buy && S.money > P.phial() * 12) return { h: .3, do() { P.buyGlass(12); return 'empty bottles'; } }; if (!P.empties()) return 'There are no empty bottles'; }
  const g = Object.keys(o.gl).sort((a, b) => o.gl[b] - o.gl[a])[0]; let why = ''; for (const k of L.sort((x, y) => P.total(x) - P.total(y))) {
    if (P.total(k) >= (T.lim || 9)) { why ||= 'There are as many bottles as you asked for'; continue; } if (!P.can9(POT[k].f)) { why ||= 'You need the glass coil for that'; continue; }
    if (!P.enough(k)) { const M = P.needs(k).filter(([i, n]) => P.have(i) < n), c = M.reduce((a, [i, n]) => a + P.costOf(i) * (n - P.have(i)), 0); if (T.buy && M.every(([i]) => P.orders(i)) && S.money > c) return { h: .4, do() { for (const [i, n] of P.needs(k)) if (P.have(i) < n) P.buy(i, n - P.have(i)); return 'an order for the potion room'; } }; why = `There is no more ${low(P.nameOf(M[0][0]))}`; continue; }
    return { h: 1.6 + .6 * POT[k].l, do() { let r = null; mine(o.kn, k, () => { if (!P.start(k, null, g)) return; while (o.cur) r = P.step(q9(p)); }); if (!r) return ''; p.n++; p.v += Math.round(r.n * P.worth(r.b)); return `${r.n} bottles of ${low(POT[k].n)}`; } };
  } return why;
};

// ---------- the fields ----------
const HF = { clear: 1.2, plough: .9, sow: .55, water: .22, weed: .45, reap: 1, dung: .4 }, tool = t => t === 'plough' ? F.lv('steam') ? .15 : [1, .8, .45][F.lv('plough')] : t === 'sow' ? F.lv('drill') ? .3 : 1 : t === 'water' ? F.lv('well') ? .6 : 1 : t === 'reap' ? [1, .85, .7][F.lv('scythe')] : 1;
// nothing has been said, and nothing ever grew there: something simple
const easy = (p, q, glass) => CROPS().filter(k => !!CROP[k].hot === !!glass && able(p, k) && CROP[k].f !== q.lf && S.money > F.seedCost(k)).sort((a, b) => F.all().filter(s => s.k === a).length - F.all().filter(s => s.k === b).length)[0] || null;
function crop(p, q, glass) { const L = chosen(p, CROPS()).filter(k => glass || !CROP[k].hot); if (!L.length) return q.lk && F.canGrow(q.lk) && able(p, q.lk) && (glass || !CROP[q.lk].hot) && !(p.task.c || []).length ? q.lk : (p.task.c || []).length ? null : easy(p, q, glass); const H9 = glass ? L.filter(k => CROP[k].hot) : [], A = H9.length ? H9 : L, R = A.filter(k => CROP[k].f !== q.lf), on = k => F.all().filter(s => s.k === k).length; return (R.length ? R : A).sort((a, b) => on(a) - on(b) || F.count(a) / LOT(a) - F.count(b) / LOT(b))[0]; }
C.JOBS.fields = p => {
  const T = p.task, f = F.fm(), all = F.all(), n = F.NF(), G = i => i >= n ? 1 : 0; let why = ''; const J = []; all.forEach((q, i) => { const t = F.task(q, G(i)); if (t) J.push([q, t, G(i)]); });
  const go = (t, f) => J.filter(j => j[1] === t).map(j => f(j)).find(Boolean) || null, mk = (q, t, o, say) => ({ h: HF[t] * tool(t), do() { if (F.task(q, o.g) !== t && t !== 'dung') return ''; const r = quiet(() => F.done(q, t, q9(p), o)); p.n++; return say(r) || ''; } });
  const reap = go('reap', ([q, t, g]) => F.full() > F.cap() - 40 ? (why = 'The barn is full', null) : mk(q, t, { g }, r => { p.v += Math.round(r.n * F.worth(r.k, r.q)); return `${r.n} ${low(nameOf(r.k))}`; })); if (reap) return reap;
  for (const t of ['water', 'weed']) { const j = go(t, ([q, , g]) => mk(q, t, { g }, () => '')); if (j) return j; }
  if (T.tr && F.lv('orchard') && F.full() < F.cap() - 40) for (let i = 0; i < 12; i++) if (F.treeRipe(i)) return { h: .5, do() { if (!F.treeRipe(i)) return ''; const r = quiet(() => F.pickTree(i, q9(p))); return `${r.n} ${low(nameOf(r.k))}`; } };
  if (T.dung) { const q = all.find((q, i) => !G(i) && q.s < 3 && q.s > 0 && q.n < .55); if (q && F.count('dung')) return { h: HF.dung, do() { if (!F.take('dung', 1)) return ''; F.done(q, 'dung', q9(p), {}); return ''; } }; }
  const sow = go('sow', ([q, t, g]) => { const k = crop(p, q, g); if (!k) { why ||= 'Nobody has said what to sow'; return null; } if (S.money < F.seedCost(k)) { why = 'There is no money for seed'; return null; } return mk(q, t, { k, g }, () => `a strip of ${low(nameOf(k))} sown`); }); if (sow) return sow;
  const pl = go('plough', ([q, t, g]) => (crop(p, q, g) ? mk(q, t, { g }, () => '') : (why ||= 'Nobody has said what to sow', null))) || go('clear', ([q, t, g]) => mk(q, t, { g }, () => 'a wild strip cleared')); if (pl) return pl;
  void f; return why || 'Everything is growing, and nothing needs doing';
};

// ---------- the animals ----------
C.JOBS.barn = p => {
  const T = p.task, f = H.fs(), L = H.list(), nd = H.need(); if (L.length && f.fd < nd) { if (H.canFill()) return { h: .3, do() { H.fill(); return ''; } }; if (T.buy && f.fd < nd * .5 && S.money > H.sackCost()) return { h: .3, do() { return H.sack() ? 'feed from the merchant' : ''; } }; }
  const R = L.filter(H.ready), room = F.full() < F.cap() - 30, mil = F.lv('milker'); if (R.length && room) { const a = R[0], y = H.KIND[a.k].y, A = R.filter(b => H.KIND[b.k].y === y).slice(0, y === 'egg' ? 14 : mil && /milk/.test(y) ? 8 : 1); return { h: y === 'egg' ? .35 : y === 'wool' ? .5 : mil ? .4 : .35, do() { let n = 0; for (const a of A) if (H.ready(a)) { const r = quiet(() => H.give(a, q9(p))); n += r.n; p.v += Math.round(r.n * F.worth(r.k, r.q)); } p.n++; return n ? `${n} ${low(nameOf(y))}` : ''; } }; }
  if (f.mu > 4) return { h: .6, do() { quiet(() => H.muck(q9(p))); return ''; } };
  if (T.bees && room) { const i = f.hv.findIndex(v => v > .9); if (i >= 0) return { h: .5, do() { const r = quiet(() => H.honey(i, q9(p))); p.n++; return `${r.n} honey`; } }; }
  const B9 = L.filter(a => a.pt !== S.day && !['hen', 'duck'].includes(a.k)).slice(0, 3); if (B9.length) return { h: .3 * B9.length, do() { for (const a of B9) quiet(() => H.pet(a, q9(p))); return ''; } };
  return L.length && f.fd < nd * .5 ? 'There is no feed left' : R.length ? 'The barn is full' : 'All the animals have been seen to';
};

// ---------- the dairy, the smokehouse, the mill ----------
C.JOBS.dairy = p => {
  const f = H.fs(), T = p.task, room = F.full() < F.cap() - 60; if (!room) return 'The barn is full'; const c = f.ch9.find(H.ripe9), s = f.sm.find(H.smoked); if (c) return { h: .2, do() { const n = H.fetch9(c); return n ? `${n} ${low(nameOf(c.k))}` : ''; } }; if (s) return { h: .2, do() { const n = H.unhook(s); return n ? `${n} ${low(nameOf(s.k))}` : ''; } };
  const L = (T.c || []).filter(k => MAKES().includes(k)); if (!L.length) return 'Nobody has said what to make'; const held = k => f.od.reduce((a, o) => a + (o.k === k ? o.n : 0), 0), R = [];
  for (const k of L) { if (k === 'flour') { const g = Object.keys(H.GRIST).filter(g => !f.keep[g] && F.count(g) - held(g) >= 60).sort((a, b) => F.count(b) - F.count(a))[0]; if (g) R.push([k, F.lv('mill') ? 1 : 0, () => { const r = H.grind(g, Math.min(200, F.count(g) - held(g)), q9(p)); return r; }, F.count(g)]); } else if (H.SMOKE[k]) { if (f.sm.length < 3 && F.count('pork') - held('pork') >= 40) R.push([k, .6, () => { H.smoke(k, 160, q9(p)); return null; }, F.count('pork')]); } else { const M = H.MAKE[k], n = Math.min(H.batch(), F.count(M.from) - held(M.from)); if (n >= Math.min(60, H.batch() * .4) && (!M.d || f.ch9.length < H.shelves())) R.push([k, 1.6, () => { const r = H.make9(k, n, q9(p)); return M.d ? null : r; }, F.count(k)]); } }
  if (!R.length) return 'There is not enough milk, pork or corn in the barn'; const last = p.lk9; R.sort((a, b) => (a[0] === last) - (b[0] === last)); const [k, h, go] = R[0]; return { h, do() { p.lk9 = k; const r = quiet(go); p.n++; if (r?.n) { p.v += Math.round(r.n * F.worth(k === 'flour' ? 'flour' : k, r.q)); return `${r.n} ${k === 'flour' ? 'flour' : low(nameOf(k))}`; } return H.SMOKE[k] ? 'pork into the smoke' : 'cheese onto the shelf'; } };
};

// ---------- the cart ----------
C.JOBS.cart9 = p => {
  const f = F.fm(), T = p.task; if (T.od) { const o = f.od.find(o => F.count(o.k) >= o.n), b = !o && B.own() && B.bw().od.find(o => B.fitFor(o).reduce((a, c) => a + c.n, 0) >= o.n); if (o) return { h: 1, do() { const v = quiet(() => F.deliver(o)); p.v += v || 0; p.n++; return v ? `an order of ${low(nameOf(o.k))} delivered` : ''; } }; if (b) return { h: 1, do() { const v = quiet(() => B.deliver(b)); p.v += v || 0; p.n++; return v ? `an order of ${low(B.def(b.k).n)} delivered` : ''; } }; }
  const fed = H.list().length ? H.need() * 6 : 0, held = k => f.od.reduce((a, o) => a + (o.k === k ? o.n : 0), 0) + (T.all ? 0 : LOT(k)) + (H.FEED[k] && f.fk?.[k] && fed ? Math.ceil(fed / H.FEED[k] / Object.keys(f.fk).length) : 0);
  const L = Object.keys(f.st).filter(k => !f.keep[k] && !['straw', 'dung', 'hay'].includes(k)).map(k => { const n = Math.min(Math.round(LOT(k) / 2), f.st[k].n - held(k)); return { k, n, v: n * F.worth(k) * F.demand(k) }; }).filter(o => o.n >= Math.max(1, LOT(o.k) / 8) && F.demand(o.k) > .62).sort((a, b) => b.v - a.v), o = L[0]; if (!o) return Object.keys(f.st).length ? 'The market has had enough of what is in your barn' : 'The barn is empty';
  return { h: 1.1 * (H.horse() ? .75 : 1), do() { const v = quiet(() => F.sell(o.k, o.n)); p.v += v; p.n++; return v ? `${o.n} ${low(nameOf(o.k))} to the market` : ''; } };
};

// ---------- golems ----------
C.JOBS.scull = p => ({ h: 2, do() { p.n++; changed('own'); return ''; } });
Object.assign(GO.KIND, {
  brewer: { n: 'Brewer', posts: ['brewh', 'still9'], e: ['tide', 'storm'], d: 'Works in the brewhouse, or makes potions under its roof.', a: 'It hums while it stirs. It’s always the same note, and the yeast seems to like it.' },
  farmer: { n: 'Farmhand', posts: ['fields', 'barn', 'dairy', 'cart9'], e: ['ember', 'moon'], d: 'Works on your farm: in the fields, with the animals, in the dairy or with the cart.', a: 'The hens sit on its shoulders in the evening. It waits until they’re asleep before it moves.' },
  scullion: { n: 'Scullion', posts: ['scull'], e: ['ember', 'tide'], d: 'Washes up in your inn, and helps the cooks.', a: 'It has never broken a plate. It has bent a few spoons.' },
}); GO.KINDS.push('brewer', 'farmer', 'scullion');
const vals = (o, f) => Object.values(o || {}).map(f).filter(q => q > 0);
Object.assign(GO.MAKER, { brewh: () => vals(S.bw?.kn, e => e.b), still9: () => vals(S.po?.kn, e => e.b), fields: () => vals(S.fm?.best, q => q), barn: () => vals(S.fm?.best, q => q), dairy: () => vals(S.fm?.best, q => q) });
// The golem in the kitchen of the inn: how much it helps, 0 without one
export const scullion = () => { const p = C.at9('scull'); return p && C.here(p) ? GO.speed(p) : 0; };
T9.hooks.golem = scullion;
void BREW; void BOTTLES; void pay;
