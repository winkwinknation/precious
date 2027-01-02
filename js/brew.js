// Your brewhouse at the harbour: the rules. What is in store, what is working in the tuns, how it ripens in the cellar, what it's worth, who has ordered some, and what comes of it when you try something of your own.
// The lists are in brewstuff.js, the rooms in brewroom.js, the work with your hands in brewwork.js, the pages in brewbook.js.
// S.bw: k: the day you heard of it, own: the day you bought it, nm: its name, up { what: how far }, st { what: { n, q } }, yc { yeast: { g: how many brews } }, kn { drink: { n, b: best, a: usually } }, cur: the brew that you are working on
//   t: [tuns: { k, n, sc, iq, y, at, L: hours, td: last day looked after, tq: [] }], c: [barrels: { id, k, n, q, r: how ripe, d }], b: [bottles, the same], br { n: barrels you own, o: how many of them you made }, gl: empty bottles, mk { drink: sold lately }, od: [orders], my { drinks of your own }
import { rankAny, S, changed, earn, pay, guildUp, guildOff, guildFour, prem9, guest9, grown9 } from './state.js';
import { clamp, lerp, RNG } from './core.js';
import { sk, gain, XP } from './skills.js';
import { foodK, home, now as awake } from './food.js';
import { STUFF, SK, BREW, BK, WT, UP, BATCH, TUNS, RACK, STARS, WANT, YEAST, MALT, MUGS, BOTTLES, PRICE } from './brewstuff.js';
export { PRICE, MUGS, BOTTLES };

export const bw = () => { const b = S.bw ||= {}; b.up ||= {}; b.st ||= {}; b.yc ||= {}; b.kn ||= {}; b.t ||= []; b.c ||= []; b.b ||= []; b.br ||= { n: 0, o: 0 }; b.gl ??= 0; b.mk ||= {}; b.od ||= []; b.my ||= {}; b.lb ||= {}; b.hn ||= {}; b.au ||= []; b.rep ||= 0; b.tm ??= now(); return b; };
export const own = () => !!S.bw?.own, known = () => !!S.bw?.k || own(), big = () => prem9('brew'), pupil = () => !own() && guest9('brew'), name = () => big() && S.bw.nm || (pupil() ? 'Hamish’s brewhouse' : own() && !big() ? S.hm === 'brew' ? 'Your vaults' : 'Your small brewhouse' : 'The old brewhouse');
export const now = () => S.day * 24 + S.hour, lv = k => S.bw?.up?.[k] || 0;
export const hooks = { price: null, friend: null, short: null, clock: null, learnt: [], filled: [], sold: [] };
export const def = k => BREW[k] || S.bw?.my?.[k];
// the small brewhouse on the Millstream (small.js) has one tun, and room for six barrels
export const batch = () => big() ? BATCH[lv('kettle')] : 3, tuns = () => big() ? TUNS[lv('tuns')] : 1, racks = () => big() ? RACK[lv('cellar')] : 6;
const id9 = () => (bw().ids = (bw().ids || 0) + 1);

// ---------- what you have in store ----------
export const have = k => S.bw?.st?.[k]?.n || 0;
export function put(k, n, q = .66) { const e = bw().st[k] ||= { n: 0, q }, t = e.n + n; e.q = (e.q * e.n + q * n) / t; e.n = t; changed('brew'); }
export function use(k, n) { const e = bw().st[k], m = Math.min(n, e?.n || 0), q = e?.q ?? .6; if (m) { e.n -= m; if (e.n < .01) delete bw().st[k]; } return q; }
export const costOf = k => Math.max(2, Math.round(STUFF[k].p * foodK() * (1 - .06 * sk('bbuy')) * (hooks.price?.(k) || 1) * guildOff('brew')));
export const sells = () => SK.filter(k => STUFF[k].s && (STUFF[k].r || 0) <= rankAny());
export function buyStuff(k, n = 1) { if (!pay(costOf(k) * n)) return false; put(k, n, .64); return true; }
// from your own barn, or out of your own larder. How many could come over
export const fromBarn = k => { const f = STUFF[k].f, e = f && S.fm?.own ? S.fm.st?.[f[0]] : null; return e ? Math.floor(e.n / f[1]) : 0; };
export const fromLarder = k => { const l = STUFF[k].l, e = l && S.ck ? home().l[l[0]] : null; return e ? Math.floor(e.n / l[1]) : 0; };
export function bring(k, n) {
  let got = 0; const f = STUFF[k].f, l = STUFF[k].l; let m = Math.min(n, fromBarn(k)); if (m) { const e = S.fm.st[f[0]], q = e.q; e.n -= m * f[1]; if (e.n < 1) delete S.fm.st[f[0]]; put(k, m, clamp(q + .10 + .05 * sk('both52'))); got += m; }
  m = Math.min(n - got, fromLarder(k)); if (m) { const L = home().l, e = L[l[0]], q = e.q; e.n -= m * l[1]; if (e.n < .01) delete L[l[0]]; put(k, m, clamp(q + .05)); got += m; } if (got) { changed('larder'); changed('farm'); } return got;
}

// ---------- recipes ----------
export const knows = k => !!S.bw?.kn?.[k], kn9 = () => [...BK, ...Object.keys(S.bw?.my || {})].filter(knows);
export function learn(k, quiet) { const b = bw(); if (b.kn[k]) return false; b.kn[k] = { n: 0, b: 0, a: 0 }; delete b.hn[k]; gain(XP.page); for (const f of hooks.learnt) f(k, quiet); changed('recipes'); return true; }
export const TOLD = { bitter: ['roz', 1], spruceb: ['berit', 0], cider: ['nan', 0], elderw: ['perpetua', 1], mead: ['dilys', 1], plumb: ['josse', 2], elderl: ['mina', 1] };
export const BOOKS = [
  { k: 'year', n: 'The Brewer’s Year', by: 'Matthias Kroll', p: 260, r: ['wheat', 'stout', 'wine', 'white', 'gingerb'], d: 'Every month has a chapter, and every chapter begins with the words “First, clean everything.”' },
  { k: 'patient', n: 'For Patient People', by: 'Matthias Kroll', p: 1500, r: ['lager', 'perry', 'gin', 'brandy'], rk: 2, d: 'He wrote it thirty years after the first one. It’s twice as long, and there’s much more waiting in it.' },
];
export const PAGES = BK.filter(k => BREW[k].s === 'find');
export function page() { const L = PAGES.filter(k => !knows(k)); if (!L.length) return null; const k = L[Math.floor(Math.random() * L.length)]; learn(k); return k; }
export const HEART = 3, byHeart = k => (S.bw?.kn?.[k]?.n || 0) >= HEART - sk('bheart');

// ---------- a brew ----------
// what goes into n barrels
export const scale = (i, n) => Object.fromEntries(Object.entries(i).map(([k, a]) => [k, Math.max(1, Math.ceil(a * n / 6 * (['fruit'].includes(STUFF[k].g) && lv('press') > 1 ? .8 : 1) - .01))]));
export const needs = (k, n = size(k)) => Object.entries(scale(def(k).i, n)).map(([s, a]) => ({ k: s, n: a, have: have(s) }));
// for spirits: which barrels go into the still
export const wash = k => (S.bw?.c || []).filter(c => def(k).of?.includes(c.k) && c.n > 0).sort((a, b) => b.n - a.n);
export const YIELD = () => .34 + .06 * (lv('still') > 1 ? 1 : 0) + .02 * sk('bstill');
// why it can't be brewed now, or null
export function stop(k) {
  const D = def(k), W = D.w; if (S.bw.cur) return 'You’re still in the middle of another brew.'; if (W.includes('press') && !lv('press')) return 'You need a press for it.'; if (W.includes('still') && !lv('still')) return 'You need a still for it.'; if (D.y === 'lager' && !lv('ice')) return 'It only works in an ice cellar.'; if (D.y && !S.bw.yc[D.y]) return `You don’t have any ${YEAST[D.y].n.toLowerCase()}.`;
  if (D.of && !wash(k).length) return 'There’s nothing in the cellar that you could distil for it.'; if (W.includes('yeast') && S.bw.t.length >= tuns()) return 'All your tuns are full.'; if (needs(k).some(q => q.have < q.n)) return 'Some of it is missing.'; if (!W.includes('yeast') && spare() < 1) return 'You don’t have an empty barrel.'; return null;
}
// how many barrels it will be. What doesn't go into a tun needs its barrels at once
export const size = k => { const D = def(k), w = D.of ? wash(k)[0] : null; return w ? Math.min(w.n, batch()) : D.w.includes('yeast') || D.of ? batch() : Math.min(batch(), Math.max(1, spare())); };
export const sizeFree = (t, w) => t === 'spirit' ? Math.min(batch(), w?.n || batch()) : t === 'soft' ? Math.min(batch(), Math.max(1, spare())) : batch();
export function start(k, free = null) {
  const b = bw(), D = free || def(k), n = free ? sizeFree(free.t, free.wash) : size(k); let iq = 0, m = 0; for (const [s, a] of Object.entries(scale(D.i, n))) { iq += use(s, a) * a; m += a; } let of = null;
  if (D.of || D.t === 'spirit') { const w = free?.wash || wash(k)[0]; of = w.k; iq += w.q * n; m += n; w.n -= n; if (w.n <= 0) b.c.splice(b.c.indexOf(w), 1); }
  b.cur = { k, n: of ? Math.max(1, Math.round(n * YIELD())) : n, w: [...D.w, ...(D.w.includes('yeast') ? [] : ['fill'])], s: 0, sc: [], iq: m ? iq / m : .7, y: D.y || null, of, ...(free ? { fr: { t: D.t, i: D.i, y: D.y, fit: D.fit || null } } : {}) }; changed('brew'); return b.cur;
}
const homeStep = id => S.hm === 'brew' && !!S.hs?.brew?.st?.[id]; // what you have built at home (h_brew.js)
export const HOURS = { mash: .9, boil: .8, press: .7, mix: .4, yeast: .2, still: 1.2, fill: .4, malt: .8, tend: .12 };
// one step of it is done. Gives back what comes next, or null
export function step(q) {
  const b = bw(), c = b.cur, w = c.w[c.s]; c.sc.push([w, clamp(q)]); c.s++; hooks.clock?.(HOURS[w] * (1 - .1 * sk('bfast')));
  if (w === 'yeast') { const D = c.fr ? c.fr.d || resolve(c) : def(c.k), y = b.yc[c.y] ||= { g: 0 }; y.g++; b.t.push({ id: id9(), p: freeTun(), k: c.k, n: c.n, sc: c.sc, iq: c.iq, y: c.y, at: now(), L: D.d * 24 * (1 - .06 * sk('bquick')) * (homeStep('cask') ? .9 : 1), td: S.day, tq: [], ...(c.fr ? { fr: c.fr } : {}) }); b.cur = null; changed('brew'); return null; }
  if (c.s >= c.w.length) { b.cur = null; const r = finish(c, c.sc, []); changed('brew'); return r; } changed('brew'); return c.w[c.s];
}
export const freeTun = () => { let i = 0; while (S.bw.t.some(t => t.p === i)) i++; return i; };
export const drop = () => { S.bw.cur = null; changed('brew'); };
// how good it has turned out
export function judge(sc, iq, y, tq = [], L = 0) {
  const all = sc.slice(); if (L > 1) { const n = Math.max(1, Math.round(L / 24) - 1), a = tq.reduce((x, v) => x + v, 0); all.push(['tend', (a + .55 * Math.max(0, n - tq.length)) / Math.max(n, tq.length)]); }
  let w = 0, s = 0; for (const [k, q] of all) { w += WT[k]; s += WT[k] * q; } const hand = s / w; return clamp(hand * (.74 + .26 * iq) + Math.min(.05, (S.bw?.yc?.[y]?.g || 0) * .004) + (lv('ice') ? .02 : 0) + (homeStep('channel') ? .02 : 0) + .01 * sk('btaste') + sk('w:yeast') + .5 * sk('w:touch'), .08, 1);
}
export const ready = t => now() - t.at >= t.L, leftH = t => Math.max(0, t.L - (now() - t.at)), canTend = t => !ready(t) && t.td < S.day;
// Where a brew is and when it is done, in words. People went looking for their beer after the last step, because nothing said that it stays in the tun
export const dueSay = t => { const T = Math.ceil(t.at + t.L), d = Math.floor(T / 24), h = T % 24; return ready(t) ? 'now' : `${d === S.day ? 'today' : d === S.day + 1 ? 'tomorrow' : `on day ${d}`}, about ${h}:00`; };
export const says = t => { const D = def(t.k); return [D ? D.n : 'Your own', ready(t) ? 'done!' : `done on day ${Math.floor(Math.ceil(t.at + t.L) / 24)}`]; }; // what stands on the slate
const nm9 = q => { const D = def(q.k); return D ? 'The ' + D.n.toLowerCase() : 'Your own brew'; }, whose = () => pupil() ? 'Hamish’s tun' : tuns() > 1 ? 'its tun' : 'the tun';
export const AT9 = { mash: 'the mash tun', boil: 'the copper', press: 'the press', mix: 'the tub', still: 'the still', yeast: 'the tun' };
export const tunSay = t => ready(t) ? `${nm9(t)} is done. Go to ${whose()} and fill it into barrels.` : `${nm9(t)} is working in ${whose()}. It will be done ${dueSay(t)}.`;
// what has to be done next, for the note at the top of the screen. k: only this drink
export function next9(k) { const b = S.bw; if (!b) return ''; if (b.cur) return `${nm9(b.cur)} isn’t finished yet. Go on at ${AT9[b.cur.w[b.cur.s]]}.`; const t = b.t.filter(t => !k || t.k === k).sort((x, y) => leftH(x) - leftH(y))[0]; return !t ? '' : tunSay(t) + (canTend(t) ? ' If you look after it there once a day, it turns out better.' : ''); }
export function tended(t, q) { t.td = S.day; t.tq.push(clamp(q)); hooks.clock?.(HOURS.tend); gain(6); changed('brew'); }
// into the barrels
export const used = () => (S.bw?.c || []).reduce((a, c) => a + c.n, 0), spare = () => Math.max(0, Math.min(racks(), bw().br.n) - used());
function finish(c, sc, tq, L = 0) {
  const b = bw(); let k = c.k, found = null, mine = null; if (c.fr) { const R = c.fr.d || resolve(c); if (R.fit) { k = R.fit; found = !knows(k) ? k : null; if (found) learn(k, 1); } else { k = R.id; mine = R; } } const q = judge(sc, c.iq, c.y, tq, L), hand = sc.reduce((a, [w, v]) => a + WT[w] * v, 0) / sc.reduce((a, [w]) => a + WT[w], 0), e = b.kn[k]; if (e) { e.n++; e.b = Math.max(e.b, q); e.a = e.a ? lerp(e.a, hand, .4) : hand; }
  const n = Math.min(c.n, spare()), lot = { id: id9(), k, n, q, r: 0, d: S.day }; const same = b.c.find(o => o.k === k && o.d === S.day && Math.abs(o.q - q) < .03); if (n) { if (same) { same.q = (same.q * same.n + q * n) / (same.n + n); same.n += n; } else b.c.push(lot); } b.mug = (b.mug || 0) + n * MUGS; b.nb = (b.nb || 0) + 1; gain((26 + 11 * (def(k)?.l || 2)) * (.4 + q)); for (const f of hooks.filled) f(k, q, n); return { k, q, n, lost: c.n - n, found, mine, lot: same || lot };
}
export function empty(t, q) { const b = bw(), i = b.t.indexOf(t); if (i < 0) return null; const n = Math.min(t.n, spare()); if (n < 1) return null; hooks.clock?.(HOURS.fill); const r = finish({ ...t, n }, [...t.sc, ['fill', clamp(q)]], t.tq, t.L); /* what there's no barrel for stays in the tun */ if (t.n > n) { t.n -= n; r.left = t.n; if (r.found || r.mine) { t.k = r.k; delete t.fr; } } else b.t.splice(i, 1); changed('brew'); return r; }
export const heartQ = k => clamp((S.bw.kn[k].a || .7) - .05 + .015 * sk('bheart'), .4, .95);
// everything in one go, without thinking about it
export function whole(k) { const q = heartQ(k); let r = start(k); while (S.bw.cur) r = step(q); return r; }

// ---------- trying something ----------
// how far two mixtures are apart: 0 the same, 1 nothing in common
const apart = (a, b) => { let d = 0, s = 0; const A = Object.values(a).reduce((x, v) => x + v, 0) || 1, B = Object.values(b).reduce((x, v) => x + v, 0) || 1; for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) { const u = (a[k] || 0) / A, v = (b[k] || 0) / B; d += Math.abs(u - v); s += u + v; } return d / s; };
export const FREE = { beer: ['mash', 'boil', 'yeast'], fruit: ['press', 'yeast'], mead: ['mix', 'yeast'], soft: ['mix'], spirit: ['still'] };
const kind = t => t === 'fruit' ? ['cider', 'wine'] : [t];
export function near(t, i, y, of) { const L = BK.filter(k => BREW[k].s !== 'story' && kind(t).includes(BREW[k].t) && (t !== 'spirit' || BREW[k].of.includes(of))).map(k => [k, t === 'spirit' && !Object.keys(BREW[k].i).length ? Object.keys(i).length ? .5 : 0 : apart(i, BREW[k].i) + (BREW[k].y !== y && t !== 'spirit' && t !== 'soft' ? .3 : 0)]).sort((a, b) => a[1] - b[1]); return L[0] || null; }
// what would come of it. d: what it is, found or your own
export function tryOut(t, i, y, washLot) {
  const N = near(t, i, y, washLot?.k), n = Object.values(i).reduce((a, v) => a + v, 0), G = g => Object.entries(i).reduce((a, [k, v]) => a + (STUFF[k].g === g ? v : 0), 0), malt = G('malt') + .4 * G('grain'), sweet = G('sweet') + G('fruit') * .5, hop = G('hop'), herb = G('herb'); if (N && N[1] <= .13) return { fit: N[0], w: BREW[N[0]].w, t: BREW[N[0]].t, y, i };
  let s = .62, why = ''; if (t === 'beer') { if (malt < 1.5) { s = .12; why = 'There was hardly any malt in it. The yeast found nothing to eat.'; } else { const r = (hop + .5 * herb) / malt; s = .9 - Math.min(.55, Math.abs(r - .6) * .8); why = r > 1.1 ? 'It’s so bitter that it hurts.' : r < .2 ? 'It’s sweet and sticky. There’s nothing to balance it.' : ''; if (G('grain') > malt * .5) { s -= .2; why ||= 'Raw grain doesn’t give much. It should have been malted first.'; } } }
  else if (t === 'fruit') { if (G('fruit') < 2) { s = .15; why = 'There was hardly any juice in it.'; } else { s = .8 - Math.min(.4, G('sweet') / n * .6) - Math.min(.4, herb / n * 1.1) - (malt || hop ? .3 : 0); why = malt || hop ? 'Grain and fruit in the same press. It didn’t do either of them any good.' : herb / n > .4 ? 'All that you can taste is the spice.' : ''; } }
  else if (t === 'mead') { if (i.honey) { const r = i.honey / n; s = .82 - Math.abs(r - .65) * .7 - (malt || hop ? .15 : 0); why = r < .4 ? 'You can hardly taste the honey.' : ''; } else { s = .14; why = 'There’s no honey in it. That’s the one thing that mead needs.'; } }
  else if (t === 'soft') { if (!G('sweet')) { s = .3; why = 'It’s so sour that your ears move.'; } else { const r = G('sweet') / n; s = .84 - Math.abs(r - .3) * 1.1 - (malt || hop ? .3 : 0); why = r > .55 ? 'It’s nothing but sweet.' : ''; } } else { s = .74 - Math.max(0, n - 4) * .08; }
  if (i.chili > 1) { s -= .25; why = 'You put a drop on your tongue, and have to sit down for a while.'; } s = clamp(s, .06, .92); const col = [0, 1, 2].map(j => Object.entries(i).reduce((a, [k, v]) => a + STUFF[k].c[j] * v * (STUFF[k].g === 'hop' ? .2 : 1), 0) / Math.max(1, n)), rich = Object.entries(i).reduce((a, [k, v]) => a + STUFF[k].p * v, 0) / 6, kinds = Object.keys(i).length, v = Math.round((5 + rich * .10 + kinds * 1.1) * (t === 'spirit' ? 3 : t === 'mead' ? 1.35 : t === 'fruit' ? 1.35 : 1) * (.35 + .85 * s) * 10) / 10;
  return { fit: null, own: 1, s, why, bad: s < .35, t: t === 'fruit' ? 'wine' : t, w: t === 'fruit' ? ['press', 'yeast'] : FREE[t], i, y, v, col: t === 'spirit' ? [.86, .84, .78] : t === 'beer' ? col.map(c => c * .8) : col, foam: t === 'beer' ? 1 : 0, close: N && N[1] < .36 ? N[0] : null };
}
// a hint about what is missing, when you're close to something that you don't know yet
export function hint(k, i) { const W = BREW[k].i, a = Object.values(i).reduce((x, v) => x + v, 0) || 1, b = Object.values(W).reduce((x, v) => x + v, 0) || 1; let best = null; for (const s of new Set([...Object.keys(i), ...Object.keys(W)])) { const d = (W[s] || 0) / b - (i[s] || 0) / a; if (!best || Math.abs(d) > Math.abs(best[1])) best = [s, d]; } if (!best) return null; const n = STUFF[best[0]].n[1].replace(/^\w+ of /, ''); return !(i[best[0]]) ? { t: `Something is missing. What if there was ${{ herb: 'a herb or a spice', hop: 'some hops', sweet: 'something sweet', fruit: 'fruit', malt: 'another kind of malt', grain: 'some grain' }[STUFF[best[0]].g]} in it?`, k } : { t: best[1] > 0 ? `You nearly have something here. It wants more ${n}.` : `You nearly have something here. There’s too much ${n.replace(/^./, c => c)} in it.`, k }; }
const EFF = { beer: ['mighty', 'dig', 'trip', 'bag'], wine: ['steady', 'charm', 'keen'], mead: ['guard', 'luck', 'heat'], spirit: ['mighty', 'heat', 'guard'], soft: ['swift', 'foot', 'calm'] };
function resolve(c) { const f = c.fr; if (f.d) return f.d; const R = tryOut({ cider: 'fruit', wine: 'fruit' }[f.t] || f.t, f.i, f.y, c.of ? { k: c.of } : null); if (R.fit) return f.d = { fit: R.fit, d: BREW[R.fit].d }; const id = 'my' + id9(), h = Object.keys(f.i).join('').length, E = EFF[R.t] || EFF.beer, D = { n: 'Something of your own', p: 'mugs of it', t: R.t, l: 3, i: f.i, y: f.y, d: R.t === 'beer' ? 2 : R.t === 'soft' || R.t === 'spirit' ? 0 : 3, v: R.v, col: R.col, foam: R.foam, a: R.t === 'spirit' || R.t === 'wine' || R.t === 'mead' ? [8, .3, 0] : [2, .06, 9], e: [[E[h % E.length], R.s * 1.3]], h: 9, s: 'own', d9: 'You made this up yourself.', w: R.w, al: R.t !== 'soft', g: R.t === 'spirit' ? 'shot' : R.t === 'wine' || R.t === 'mead' ? 'wine' : undefined, my: 1, S: R.s, ...(c.of ? { of: [c.of] } : {}) }; bw().my[id] = D; bw().kn[id] = { n: 0, b: 0, a: 0 }; return f.d = { id, d: D.d, why: R.why, bad: R.bad, s: R.s, close: R.close }; }
export const forget = k => { const b = bw(); delete b.my[k]; delete b.kn[k]; b.c = b.c.filter(c => c.k !== k); b.b = b.b.filter(c => c.k !== k); changed('brew'); };

// ---------- the cellar ----------
export const tick = () => { if (!own()) return; const b = bw(), t = now(); let d = t - b.tm; b.tm = t; if (d <= 0) return; d = Math.min(d, 24 * 60) / 24; const sp = (lv('cellar') > 2 ? 1.25 : 1) * (1 + sk('w:cellar') + .08 * sk('bage')) * (1 + .22 * (b.br.n ? b.br.o / b.br.n : 0)); for (const c of b.c) c.r += d * sp; for (const c of b.b) c.r += d * sp * (def(c.k)?.a[2] ? 0 : .6); for (const k in b.mk) { b.mk[k] = Math.max(0, b.mk[k] - .84 * d); if (!b.mk[k]) delete b.mk[k]; } };
// how much better, or worse, it is for having lain there
export function ageK(k, r) { const a = def(k)?.a || [0, 0, 0], g = a[1] * (1 + .10 * sk('bdeep')); if (a[2] && r > a[2]) return Math.max(.55, 1 + g - .06 * (r - a[2])); if (!a[0]) return 1; const x = clamp(r / a[0]); return 1 + g * (1 - (1 - x) * (1 - x)); }
export const ageSay = c => { const a = def(c.k).a; if (a[2] && c.r > a[2]) return 'Past its best'; if (a[2] && c.r > a[2] - 1.5) return 'Drink it soon'; if (!a[0] || a[1] < .05) return 'Ready to drink'; return c.r >= a[0] ? a[1] > .3 ? 'At its best' : 'Ready to drink' : c.r > a[0] * .5 ? 'Getting better' : a[1] > .3 ? 'Still young' : 'Ready to drink'; };
export const Q = q => .35 + .80 * q + (q >= .9 ? .22 : 0);
export const stars = () => { const r = S.bw?.rep || 0; let s = 0; while (s < 5 && r >= STARS[s + 1]) s++; return s; }, renown = n => { const a = stars(); bw().rep = Math.max(0, bw().rep + n); return stars() > a; };
// what a mug of it brings
export const worth = (k, q, r = 0) => (def(k)?.v || 5) * foodK() * Q(q) * ageK(k, r) * (1 + .05 * stars()) * (1 + .04 * sk('bsell')) * (S.bw?.lb?.[k] ? 1.05 : 1) * guildUp('brew');
/* a town that has had enough lemonade doesn't want apple juice either */ const near9 = k => { const t = def(k)?.t, m = S.bw?.mk || {}; let s = 0; for (const q in m) if (q !== k && def(q)?.t === t) s += m[q]; return s * .3; }, LOW = .18;
export const demand = k => Math.max(LOW, 1 - .12 * ((S.bw?.mk?.[k] || 0) + near9(k)));
export function offer(c, n, bot) { const per = (bot ? 1.25 * 1.18 : MUGS) * worth(c.k, c.q, c.r), one = bot ? BOTTLES * 6 : 6; let m = (bw().mk[c.k] || 0) + near9(c.k), s = 0, l = n; while (l > 0) { const x = Math.min(l, one / 6); s += x * per * Math.max(LOW, 1 - .12 * m); m += x / one; l -= x; } return Math.round(s); }
export const out = (c, n, bot) => { const L = bot ? bw().b : bw().c; c.n -= n; if (c.n <= 0) L.splice(L.indexOf(c), 1); };
export function sell(c, n, bot) { n = Math.min(n, c.n); if (n < 1) return 0; let p = offer(c, n, bot); const one = bot ? BOTTLES * 6 : 6, k = c.k, top = sk('bcap') && c.q >= .9 ? 2 : 1; if (top > 1 && bw().cp !== S.day) { bw().cp = S.day; p += Math.round(offer(c, bot ? Math.min(12, n) : 1, bot) * .5); } out(c, n, bot); bw().mk[k] = (bw().mk[k] || 0) + n / one; renown(top * n / one * (c.q - .4) * 9 * (def(k).l * .25 + .75)); earn(p, 'brew'); bw().inc = (bw().inc || 0) + p; for (const f of hooks.sold) f(k, n, p); changed('brew'); return p; }
// the ship takes a little at a good price, whenever it's in
export const SHIPS = 6; export const shipLeft = id => { const s = bw().sh; return !id ? 0 : s?.id === id ? s.n : SHIPS + 2 * stars(); };
export const shipPays = c => Math.round(MUGS * worth(c.k, c.q, c.r) * 1.35);
export function toShip(c, n, id) { n = Math.min(n, c.n, shipLeft(id)); if (n < 1) return 0; const p = shipPays(c) * n; bw().sh = { id, n: shipLeft(id) - n }; const q = c.q; out(c, n); renown(n * q * 1.5); earn(p, 'brew'); bw().inc = (bw().inc || 0) + p; changed('brew'); return p; }
// out of a barrel and into bottles
export function bottle(c, n, q = 1) { n = Math.min(n, c.n, Math.floor(bw().gl / BOTTLES)); if (n < 1) return 0; bw().gl -= n * BOTTLES; const b = bw().b, e = b.find(o => o.k === c.k && Math.abs(o.q - c.q) < .02 && Math.abs(o.r - c.r) < 1), m = Math.round(n * BOTTLES * (.9 + .1 * q)); if (e) { e.r = (e.r * e.n + c.r * m) / (e.n + m); e.n += m; } else b.push({ id: id9(), k: c.k, n: m, q: c.q, r: c.r, d: c.d }); out(c, n); hooks.clock?.(.25); changed('brew'); return m; }
// barrels and bottles that you buy, or make
export const barrelCost = () => Math.round(46 * foodK()), glassCost = () => Math.round(1.6 * foodK() * BOTTLES);
export function buyBarrels(n) { if (!pay(barrelCost() * n)) return false; hooks.need?.('wood'); bw().br.n += n; changed('brew'); return true; }
export const madeBarrel = n => { const b = bw().br; b.n += n; b.o += n; changed('brew'); };
export function buyGlass() { if (!pay(glassCost())) return false; hooks.need?.('glass'); bw().gl += BOTTLES; changed('brew'); return true; }

// ---------- the slate ----------
export const slots = () => 2 + (homeStep('wall') ? 1 : 0) + (stars() > 1 ? 1 : 0) + (stars() > 3 ? 1 : 0) + (lv('front') > 1 ? 1 : 0) + sk('border');
export const pays = o => Math.round(o.n * MUGS * def(o.k).v * foodK() * Q(.8) * WANT[o.w].m * (1 + .05 * stars()) * (1 + .06 * sk('borpay')) * (lv('front') > 1 ? 1.05 : 1) * guildFour('brew'));
export const first9 = () => fresh(1);
function fresh(sure) { const b = bw(), r = RNG(S.day * 811 + 17); b.od = b.od.filter(o => o.d >= S.day); if (b.od.length >= slots() || r() < .2 && !sure) return null; const W = Object.keys(WANT).filter(w => !b.od.some(o => o.w === w) && WANT[w].w.some(knows)); if (!W.length) return null; const w = W[Math.floor(r() * W.length)], K = WANT[w].w.filter(knows), k = K[Math.floor(r() * K.length)], [lo, hi] = WANT[w].b, o = { w, k, n: Math.round((lo + r() * (hi - lo)) * (batch() / 6 * .5 + .5)), d: S.day + 5 + Math.ceil(def(k).d + (def(k).a[0] || 0) * .3) }; b.od.push(o); return o; }
export const fitFor = o => (S.bw?.c || []).filter(c => c.k === o.k).sort((a, b) => a.q * ageK(a.k, a.r) - b.q * ageK(b.k, b.r));
export function deliver(o) { const b = bw(), L = fitFor(o), t = L.reduce((a, c) => a + c.n, 0); if (t < o.n) return 0; let n = o.n, q = 0; for (const c of L.slice().reverse()) { const m = Math.min(n, c.n); if (!m) continue; q += m * Math.min(1.25, c.q * ageK(c.k, c.r)); n -= m; out(c, m); } q /= o.n; const p = Math.round(pays(o) * clamp(Q(q) / Q(.8), .5, 1.6)); b.od.splice(b.od.indexOf(o), 1); b.done = (b.done || 0) + 1; renown(5 + 9 * q); earn(p, 'brew'); b.inc = (b.inc || 0) + p; gain(24); hooks.friend?.(o.w); changed('brew'); return p; }

// ---------- your own glass ----------
// one mug or glass out of a barrel or a bottle: you drink it, or take it along
export function pour(c, bot) { if (bot) { c.n -= 1; if (c.n <= 0) bw().b.splice(bw().b.indexOf(c), 1); } else { c.m = (c.m || 0) + 1; if (c.m >= MUGS) { c.m = 0; out(c, 1); } } changed('brew'); return { k: c.k, q: clamp(c.q * Math.min(1.25, ageK(c.k, c.r))) }; }
export const hoursOf = (k, q) => Math.round(def(k).h * (.7 + .5 * q) * (1 + .15 * sk('blast9')) * 2) / 2;

// ---------- the auction ----------
export function toAuction(c, n) { n = Math.min(n, c.n); bw().au.push({ k: c.k, n, q: c.q, r: c.r, d: S.day }); out(c, n, 1); changed('brew'); }
export function auctioned() { const b = bw(), L = b.au; if (!L.length) return []; b.au = []; return L.map(a => { const old = def(a.k).a[0] >= 6 ? clamp(a.r / def(a.k).a[0], 0, 1.6) : .1, f = 1 + .25 * Math.random() + old * (.35 + .55 * Math.random()), p = Math.round(a.n * 1.25 * worth(a.k, a.q, a.r) * 1.1 * f); earn(p, 'auction'); b.inc = (b.inc || 0) + p; renown(a.n / 24 * a.q * 6); return { ...a, p, f }; }); }

// ---------- building ----------
export const nextUp = k => UP[k].lv[lv(k)] || null, upCost = (k, wood) => { const u = nextUp(k); return u ? Math.round(u[1] * (wood ? .7 : 1)) : 0; };
export function build(k, wood) { if (!pay(upCost(k, wood))) return false; bw().up[k] = lv(k) + 1; changed('brew'); return true; }
// everything for one brew of k, if it isn't there yet (learn.js)
export function kit(k) { const b = bw(); b.k ||= S.day; learn(k, 1); if (!b.cur && !b.t.some(t => t.k === k)) for (const q of needs(k)) if (q.have < q.n) put(q.k, q.n - q.have, .66); if (def(k).y) b.yc[def(k).y] ||= { g: 0 }; b.br.n = Math.max(b.br.n, Math.min(6, used() + 3)); changed('brew'); }
export function begin() { const b = bw(); b.own = S.day; b.k ||= S.day; b.tm = now(); b.br.n = Math.max(6, b.br.n); b.yc.ale ||= { g: 0 }; for (const k of BK) if (BREW[k].s === 'start') b.kn[k] ||= { n: 0, b: 0, a: 0 }; put('pale', 2, .66); put('hops', 2, .66); changed('brew'); }
export function buy() { if (!pay(PRICE)) return false; const b = bw(), was = own(); grown9('brew'); if (was) { b.own = S.day; b.br.n += 6; b.gl += 24; changed('brew'); changed('own'); return true; } b.own = S.day; b.k ||= S.day; b.tm = now(); b.br = { n: 12, o: 0 }; b.gl = 24; b.yc = { ale: { g: 0 } }; for (const k of BK) if (BREW[k].s === 'start') b.kn[k] ||= { n: 0, b: 0, a: 0 }; put('pale', 5, .66); put('hops', 3, .66); changed('brew'); return true; }

// ---------- malt ----------
export function malted(k, n, q) { const [g] = MALT[k]; const iq = use(g, n); put(k, n, clamp(.25 + .35 * iq + .5 * q)); gain(10 + n * 2); hooks.clock?.(HOURS.malt); changed('brew'); }

// ---------- every morning ----------
export function morning(L, sale) {
  if (!own()) { if (!known() && S.day >= 5 && rankAny() >= 1 && S.debt <= 0 && !S.seen.brew9) { S.seen.brew9 = S.day; bw().k = S.day; L.push('There’s a letter from the lighthouse. “The old brewhouse is for sale, the one with the tall chimney, at the end of the row. It hasn’t smelled of malt down here for eleven years, and the whole harbour misses it. The key is with me. Tobit Gull.”'); } return; }
  tick(); const b = bw(), rd = b.t.filter(t => ready(t) && !t.tl); for (const t of rd) t.tl = 1; if (rd.length) L.push(rd.length === 1 ? `The ${def(rd[0].k)?.n.toLowerCase() || 'brew'} in one of your tuns is done. Go to the tun and fill it into barrels.` : `The brews in ${rd.length} of your tuns are done. Go to the tuns and fill them into barrels.`); const o = fresh(); if (o) L.push(`${hooks.short?.(o.w) || WANT[o.w].n} would like ${o.n} ${o.n === 1 ? 'barrel' : 'barrels'} of ${def(o.k).n.toLowerCase()} from your brewhouse.`);
  if (sale) for (const a of auctioned()) L.push(`${a.n} bottles of your ${def(a.k).n.toLowerCase()} went under the hammer at the auction house, for ${a.p.toLocaleString('en-US')} crowns.`);
}
void awake; void lerp;
