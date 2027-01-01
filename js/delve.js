// Treasure hunting as a trade of its own: what a trip is worth, your rank down there, paid work, the old marks that you set into your own pieces, and the broken old pieces that you mend at the bench.
// halls.js calls it while you are down there. What marks and mending do to a price is in state.js (it.ok, it.old), the windows for them are in panels.js.
import { S, DESIGNS, changed, earn, guildUp, guildFour } from './state.js';
import { sk, gain, XP } from './skills.js';
import { el, btn, toast, close, crowns, fmt } from './ui.js';
import { sfx } from './audio.js';
import { mainSlots } from './designs.js';

export const oldN = o => { const n = DESIGNS[o.d].name.toLowerCase(); return DESIGNS[o.d].kind === 'Earrings' ? `pair of broken ${n}` : `broken ${n}`; };
let X = null, R = null; export const setup = x => { X = x; }; // R: the trip that you are on
const rnd = Math.random, one = L => L[Math.floor(rnd() * L.length)], pct = v => `${Math.round(v * 100)}%`, low = s => s[0].toLowerCase() + s.slice(1), NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];

// ---------- old marks. v: how much more a piece is worth with one on the back of it ----------
export const MARKS = {
  cellar9: { n: 'A soup token', v: .11, s: 'A small round piece of tin with a spoon on it. Whoever had one could sit down at the table.' },
  count: { n: 'A Counting House seal', v: .12, s: 'A flat silver seal with a pair of scales on it.' },
  baths: { n: 'A bath penny', v: .13, s: 'A copper penny with a toad on it. It was good for one bath and one towel.' },
  ferry: { n: 'A ferry token', v: .16, s: 'A brass token with a hole in it. One side says THERE, and the other side says BACK.' },
  salt9: { n: 'A pit token', v: .18, s: 'A round piece of brass with a number on it. Whoever went down took one along, and hung it back up in the evening. This one was never hung back up.' },
  tower9: { n: 'A small clock weight', v: .17, s: 'A brass weight in the shape of a pear. There is a number on it, and the number is a little too high.' },
  mill: { n: 'A miller\u2019s token', v: .12, s: 'A round token with four sails on it. It was worth a sack of flour once.' },
  choir: { n: 'A choir medal', v: .15, s: 'A small medal with a bell on it. Everybody who sang had one.' },
  lodge: { n: 'A lodge badge', v: .16, s: 'An oval badge. Somebody has scratched the name off it.' },
  oak: { n: 'An oak leaf in old silver', v: .17, s: 'A leaf no bigger than a fingernail, with every vein in it.' },
  roots: { n: 'A foreman\u2019s stud', v: .18, s: 'A heavy stud from a belt, worn smooth on one side.' },
  forge: { n: 'A stamp from the First Forge', v: .20, s: 'A hammer in a circle. It is the oldest maker\u2019s mark that anybody knows.' },
  road: { n: 'A carrier\u2019s badge', v: .22, s: 'A wheel with a number under it.' },
  grey: { n: 'A visiting card in silver', v: .24, s: 'It is as thin as paper. There is no name on it.' },
  other: { n: 'A mark from the old harbour', v: .26, s: 'An anchor, the wrong way round.' },
  stacks9: { n: 'A library stamp', v: .30, s: 'An O with a line through it. It says that this belongs to somebody, and that they’d like to have it back.' },
  lowhall: { n: 'A crown mark of Dun Orrin', v: .28, s: 'Three points and a line. They only put it on the best that they made.' },
  below: { n: 'A mark that nobody knows', v: .30, s: 'You have shown it to the museum, the Guild and the archive. They would all like to keep it.' },
};
export const markOf = id => MARKS[id] || MARKS.count, markV = id => (markOf(id).v + .03 * sk('dtale')) * (1 + sk('w:marksk')) * guildFour('delve'), marks = () => Object.keys(dv().mk).filter(k => dv().mk[k] > 0), places = () => 1 + (sk('both44') ? 1 : 0);
export function setMark(it, id) { const M = dv().mk; if (!(M[id] > 0) || (it.ok?.length || 0) >= places()) return false; M[id]--; (it.ok ||= []).push({ id, v: Math.round(markV(id) * 100) / 100 }); sfx('hammer'); setTimeout(() => sfx('stampit'), 260); changed('stock'); return true; }

// ---------- broken old pieces: which patterns they are, what they are made of, and how much more they are worth once they are whole again ----------
const T1 = ['trilogy', 'crownring', 'drops', 'starfall', 'brooch', 'medallion', 'compass', 'cluster', 'locketring', 'bangle', 'charm', 'buckle', 'signet', 'sunburst'], T2 = ['cocktail', 'clasp', 'scarab', 'cuff', 'tiara', 'circlet', 'chandelier', 'mirror', 'peacock', 'fivestone', 'serpent'], T3 = ['laurel', 'fantiara', 'asp', 'casket', 'dagger', 'peacock', 'tiara', 'radiant'], T4 = ['crown', 'radiant', 'imperial', 'sceptre', 'casket', 'dagger', 'fantiara', 'asp'];
const OLD = { cellar9: [T1, { cu: .5, ag: .5 }, .48], count: [T1, { au: .75, cu: .25 }, .5], mill: [T1, { au: .9, ag: .1 }, .5], choir: [T2, { ms: .5, ag: .5 }, .55], baths: [T1, { cu: .3, au: .7 }, .52], ferry: [T2, { ag: .6, bs: .4 }, .56], tower9: [T3, { au: .7, bs: .3 }, .6], salt9: [T3, { ro: .6, au: .4 }, .64], lodge: [T2, { bs: .5, ag: .5 }, .55], oak: [T2, { mg: .4, au: .6 }, .55], roots: [T3, { mg: .5, au: .5 }, .6], forge: [T3, { he: .15, au: .85 }, .6], road: [T3, { eg: .3, au: .7 }, .62], grey: [T4, { pt: .6, ms: .4 }, .65], other: [T4, { ms: .6, pt: .4 }, .65], stacks9: [T4, { au: .6, dk: .4 }, .72], lowhall: [T4, { ls: .2, au: .8 }, .7], below: [T4, { dk: .3, pt: .7 }, .7] };
export const fromOf = id => X?.HALL[id]?.n || 'the dungeons', mendV = o => (o.v + .08 * sk('dmend')) * (1 + sk('w:mendk')) * (X?.heir?.('sack9') ? 1.25 : 1);
export function newOld(id) { const [L, c, v] = OLD[id] || OLD.count, d = one(L.filter(k => DESIGNS[k] && mainSlots(k) > 0 && mainSlots(k) <= 6)); return { i: S.id++, d, c: { ...c }, v, from: id, day: S.day, pt: 1 + Math.floor(rnd() * 6) }; }
export const luck = { more: () => 1 }; // set in cellars.js
export function mendDone(it, o) { it.old = { v: Math.round(mendV(o) * 100) / 100, from: o.from }; const h = .03 * sk('dhand'); if (h) it.q = Math.min(1, Math.round((it.q + h) * 1000) / 1000); }
export function mended(o) { const d = dv(); d.old = d.old.filter(q => q !== o); d.done = (d.done || 0) + 1; }

// ---------- how far you have got ----------
const RANK = [[0, 'Newcomer'], [5, 'Stair walker'], [15, 'Treasure hunter'], [30, 'Pathfinder'], [50, 'Vault breaker'], [80, 'Deep walker'], [120, 'Night walker'], [170, 'Keybearer'], [230, 'Keeper of the deep places'], [300, 'Master of the deep places']], rankAt = n => { let r = 0; while (r < RANK.length - 1 && n >= RANK[r + 1][0]) r++; return r; };
export const dv = () => S.dv ||= { n: Object.values(S.hl?.deep || {}).reduce((a, v) => a + Math.min(12, v), 0), mk: {}, old: [], done: 0 }, rank = () => rankAt(dv().n), rankName = () => RANK[rank()][1];
export const nerve = () => !R ? 0 : Math.min(R.fl, R.id === 'below' ? 10 : 4) * (.10 + .03 * sk('ddeep')) + Math.min(R.clean * (.02 + .01 * sk('dclean')), .2 + .1 * sk('dclean'));
// What every coin down there is multiplied by. All of it adds up, so that none of it runs away
export const k = () => 1.35 * (1 + .04 * rank() + nerve() + .1 * sk('dfind') + (sk('dgold') ? .3 : 0));

// ---------- one trip ----------
export function enter(id, f, on) { if (!on || !R) { R = { id, fl: 0, clean: 0, marks: [], olds: [], did: {}, n: 0 }; jobs(); } else { R.fl++; job('deep', id, R.fl + 1, 1); } R.id = id; R.f = f; R.hp = null; R.m = null; }
// The end of a floor: counts once, whichever way you go on from there
export function floor() { if (!R || R.did[R.f]) return; R.did[R.f] = 1; R.n++; const a = rank(); dv().n++; const b = rank(); if (b > a) X.later(() => { sfx('quest'); S.rep.renown += 2 * b; gain(XP.rank * .3); const pt = b % 3 === 0; if (pt) { S.tw ||= {}; S.tw.sp = (S.tw.sp || 0) + 1; } toast(`${RANK[b][1]}. Everything that you find in the dungeons is worth ${4 * b}% more from now on.${pt ? ' You have one more skill point.' : ''}`, 'good', 9000); }, 1500, 1); }
let tt = 0; const ASLEEP = ['stand', 'roam', 'hide', 'sit', 'dead', 'chest', 'tame'];
export function tick(m, dt) {
  tt += dt; if (tt < .2 || !R || !m.rooms) return; tt = 0; const B = m.beasts, F = B.F, L = B.L; if (R.m !== m) { R.m = m; R.hp = F.hp; for (const q of m.rooms) q.foes9 = L.filter(b => b.R === q && !b.gone && b.hp > 0).length; }
  if (F.hp < R.hp - .5) { for (const b of L) if (b.R && !ASLEEP.includes(b.st)) b.R.hurt9 = 1; const q = m.roomAt?.(m.w.pos); if (q) q.hurt9 = 1; } R.hp = F.hp; if (F.out) return;
  for (const q of m.rooms) { if (q.kind === 'secret' && q.seen && !q.hid9) { q.hid9 = 1; job('hid', R.id, 1); } if (q.cl9 || !q.seen || q.foes9 < 2 || L.some(b => b.R === q && !b.gone && b.hp > 0)) continue; q.cl9 = 1; if (q.hurt9) continue; const a = nerve(); R.clean++; job('clean', R.id, R.clean, 1); const g = nerve() - a; sfx('ring2', .35); const n = S.seen.clean9 = (S.seen.clean9 || 0) + 1; if (g > .001) toast(n < 4 ? `Not a scratch. Everything else that you find on this trip is worth ${pct(g)} more.` : `Not a scratch. ${pct(nerve())} more for everything.`, 'good', n < 4 ? 4500 : 2200); }
}
const putMark = (id, n = 1) => { const d = dv(); d.mk[id] = (d.mk[id] || 0) + n; for (let i = 0; i < n; i++) R?.marks.push(id); job('marks', id, n); if (!S.seen.mark9) { S.seen.mark9 = 1; X.later(() => toast('An old mark. When you are home, open one of your finished pieces on the shelves and set the mark into the back of it. The piece is worth more then.', 'good', 11000), 3500); } }, putOld = id => { const o = newOld(id); dv().old.push(o); R?.olds.push(o); if (!S.seen.old9) { S.seen.old9 = 1; X.later(() => toast('A broken old piece. You can mend it at your workbench, with stones of your own, and sell it for more than a new one.', 'good', 11000), 3500); } return o; };
const MP = { flask9: .1, figure9: .1, pellet9: .05, pocket9: .08, dark9: .05, nest9: .1, case9: .08, load9: .1, vault: .38, safe9: .22, heap9: .08, coffer: .1, iron: .07, holes9: .06, grain9: .04, oven9: .04, tub9: .04, locker9: .12, box: .02, champ: .3, semi: 1, boss: 1, foe: .008 }, OP = { flask9: .05, figure9: .05, pellet9: .04, pocket9: .06, dark9: .03, nest9: .05, case9: .05, load9: .05, vault: .22, safe9: .14, heap9: .06, coffer: .05, iron: .03, tub9: .02, locker9: .08, champ: .14, semi: .6, boss: 1, foe: .002 };
function roll(k, id, sure) { const T = [], b = 1 + .6 * nerve(), f = (sk('dstory') ? 1.35 : 1) * b; if (sure || rnd() < (MP[k] || 0) * (1 + .15 * sk('dmark')) * f) { putMark(id); T.push(low(markOf(id).n)); } if (rnd() < (OP[k] || 0) * (sure ? 2 : 1) * f * luck.more(id)) T.push(`a ${oldN(putOld(id))}`); return T; }
// Something was opened. u: what a floor like this one counts in
export function find(k, f, m, out, u) {
  const id = m.hall.id; if (!R) return; if (k === 'vault') { R.vault = (R.vault || 0) + 1; job('vault', id, 1); }
  if (sk('both43') && m.roomAt(f.p)?.kind === 'secret' && out.coins) { const c = X.coin(out.coins, null, m, 1); out.text.push(`the same again, ${crowns(c)}`); }
  out.text.push(...roll(k, id, k === 'vault' && sk('dvault'))); if (['box', 'iron', 'coffer'].includes(k) && rnd() < .07 * sk('dlining')) { const c = X.coin(u * 1.8, null, m), T = rnd() < .3 ? roll('champ', id) : []; out.text.push(`under the lining ${crowns(c)}`, ...T); }
  if (k === 'vault' && sk('dpick')) X.later(() => pickOne(id, m, u), 1700);
}

function pickOne(id, m, u) { const take = fn => { close(true); sfx('coins', 5); fn(); }, w = `The shelf above the chest is coming off the wall. There are four boxes on it, and you can catch one of them.`; X.P.sheet('Only one of them', w, () => [X.P.rows(X.P.row('The one that rattles', 'It sounds like coins.', null, btn('Catch it', () => take(() => toast(`${crowns(X.coin(u * 4, m.w.pos.clone(), m))}.`, 'coin', 3500)))), X.P.row('The heavy one', 'It is small, and it weighs as much as a brick.', null, btn('Catch it', () => take(() => X.gem(m, 1.8)))), X.P.row('The flat one', 'It is the kind of box that jewellery comes in.', null, btn('Catch it', () => take(() => toast(`A ${oldN(putOld(id))}. You can mend that.`, 'good', 4500)))), X.P.row('The one with the wax seal', 'Something small is sliding about in it.', null, btn('Catch it', () => take(() => { putMark(id, 2); toast(`${markOf(id).n}, and another one just like it.`, 'good', 4500); }))))], { size: 'mid' }); }
// Somebody was beaten. w: 'foe', 'champ', 'semi' or 'boss'
export function foe(w, b, p, m, u) {
  if (!R) return; const id = m.hall.id, T = []; if (w === 'champ') { job('champ', id, 1); if (sk('dchamp')) { X.coin(u * .75 * sk('dchamp'), p, m); T.push(...roll('champ', id)); } } if (w === 'semi' && !m.beasts.F.drN) job('semi', id, 1); if (w === 'boss') { putMark(id); T.push(low(markOf(id).n)); if (sk('dcap')) { const c = X.coin(X.purse() * .25, p, m, 1); if (c) toast(`A quarter more on top of everything in your purse: ${crowns(c)}.`, 'coin', 6000); } } T.push(...roll(w, id)); if (!T.length) return; const n = T.reduce((a, t) => (a[t] = (a[t] || 0) + 1, a), {}), L = Object.keys(n).map(t => n[t] > 1 ? `${t}, twice` : t), s = L.join(' and '); setTimeout(() => toast(`${s[0].toUpperCase()}${s.slice(1)}.`, 'good', 4500), w === 'foe' ? 300 : 1500);
}
export const ko = () => { if (R) R.ko = 1; };
// What the window at the stair says about it
export const line = () => { const v = nerve(); if (!R) return ''; const L = []; if (R.fl) L.push(`have come down ${NUM[R.fl] || R.fl} ${R.fl > 1 ? 'floors' : 'floor'} in one go`); if (R.clean) L.push(`cleared ${NUM[R.clean] || R.clean} ${R.clean > 1 ? 'rooms' : 'room'} without a scratch`); return `${L.length ? `You ${L.join(' and ')}, so everything that you find is worth ${pct(v)} more. ` : ''}If you go on without a break, it will be ${pct(v + (R.fl < (R.id === 'below' ? 10 : 4) ? .10 + .03 * sk('ddeep') : 0))} more on the next floor. You lose that when you go up.`; };

// ---------- paid work: three jobs, new ones every three days ----------
const WHO = ['The museum', 'The town archive', 'The harbour office', 'The Guild', 'A collector on the hill', 'Wren Thorne'], JOB = {
  clean: { n: () => 2 + Math.floor(rnd() * 3), w: n => 3 * n, t: n => `Clear ${NUM[n]} rooms without a scratch, in one trip` },
  champ: { g: 1, n: () => 1, w: () => 9, t: () => 'Beat a champion' },
  vault: { n: () => 2, w: () => 13, t: () => 'Open two treasuries' },
  marks: { n: () => 2, w: () => 14, t: () => 'Find two old marks. You can keep them' },
  semi: { g: 1, n: () => 1, w: () => 15, t: (n, h) => `Beat ${low(X.nameOf(h.semi)).replace(/^the /, 'the ')} without drinking from your flask on that floor`, ok: (h, id) => h.semi && X.hl().won[h.semi] },
  hid: { g: 1, n: () => 1, w: () => 10, t: () => 'Find a hidden room' },
  deep: { n: () => 3, w: () => 13, t: () => 'Go down three floors in one trip', ok: h => h.floors > 2 },
};
// They pay by how far down you have been in there, up to the third floor: nobody gives a beginner what the third floor is worth for two rooms of the first
const fair = (id, k, n) => { const h = X.HALL[id], f = Math.max(1, Math.min(3, h.floors, X.hl().deep?.[id] || 1)); return Math.max(10, Math.round(X.unit(h, f) * JOB[k].w(n) * 1.35 / 5) * 5); };
export function jobs() {
  const d = dv(), J = d.jobs, L = Object.keys(X.HALL).filter(id => X.isOpen(id)); if (J && !J.b) { J.b = 1; for (const q of J.L) if (!q.ok && X.HALL[q.h] && JOB[q.k]) q.pay = Math.min(q.pay, fair(q.h, q.k, q.n)); } if (J && S.day < J.d + 3 && J.L.length) return J.L; if (!L.length) return []; if (J?.L.some(j => j.ok)) return J.L; const out = [], used = []; for (let i = 0, t = 0; out.length < 3 + (sk('djobs') ? 1 : 0) && t < 60; t++) { const id = one(L), h = X.HALL[id], q = one(Object.keys(JOB)), T = JOB[q]; if (used.includes(q) || T.g && !X.grown(id) || T.ok && !T.ok(h, id) || t < 40 && L.length > out.length && out.some(j => j.h === id)) continue; used.push(q); const n = T.n(); out.push({ k: q, h: id, n, have: 0, by: one(WHO), pay: fair(id, q, n) }); i++; }
  d.jobs = { d: S.day, L: out, b: 1 }; return out;
}
const say = j => JOB[j.k].t(j.n, X.HALL[j.h]), payFor = j => Math.round(j.pay * guildUp('delve') * (1 + sk('w:jobk')) * (1 + .04 * rank()) * (1 + .25 * sk('djobs')));
function job(q, id, v, set) { for (const j of dv().jobs?.L || []) { if (j.k !== q || j.h !== id || j.ok) continue; j.have = Math.min(j.n, set ? Math.max(j.have, v) : j.have + v); if (j.have >= j.n) { j.ok = 1; sfx('quest'); toast(`Done: ${low(say(j))}. You get ${crowns(payFor(j))} for it when you are back up.`, 'good', 6000); } } }
// For the window at the door
export function board(id) {
  const P = X.P, n = dv().n, r = rank(), nx = RANK[r + 1], M = marks(), L = jobs(), o = dv().old.length; return [L.length ? P.h4('Paid work down there') : null, L.length ? P.rows(...L.map(j => P.row(say(j), `${X.HALL[j.h].n}. ${j.by} pays for it.${j.n > 1 && j.have ? ` ${NUM[j.have][0].toUpperCase()}${NUM[j.have].slice(1)} of ${NUM[j.n]} so far.` : ''}`, payFor(j)))) : null, L.length ? el('p', 'note', 'You don\u2019t have to ask anybody. Do it, come back up, and you get the money. There are new jobs every three days.') : null,
    P.h4(RANK[r][1]), el('p', 'note', `You have been through ${n} ${n === 1 ? 'floor' : 'floors'} of the dungeons.${r ? ` Everything that you find down there is worth ${4 * r}% more.` : ''}${nx ? ` After ${nx[0] - n} more you are a ${nx[1].toLowerCase()}.` : ''}${M.length ? ` You have ${M.reduce((a, q) => a + dv().mk[q], 0)} old marks at home that you haven\u2019t used yet.` : ''}${o ? ` ${o === 1 ? 'One old piece is' : `${o} old pieces are`} waiting to be mended at your workbench.` : ''}`)].filter(Boolean);
}
// You are up again. v: the coins, name: where you were
export function back(v, name, plain) {
  const q = R; R = null; const J = dv().jobs, done = (J?.L || []).filter(j => j.ok), sum = done.reduce((a, j) => a + payFor(j), 0), pays = done.map(j => [say(j), j.by, payFor(j)]), g = S.bag.gems.length; if (done.length) { J.L = J.L.filter(j => !j.ok); earn(sum); } if (!q || !X) { plain?.(); return; } const bare = !q.marks.length && !q.olds.length && !q.n && !pays.length; if (bare) { plain?.(); return; } if (q.ko) { plain?.(); if (sum) setTimeout(() => toast(`${crowns(sum)} for the paid work that you did down there.`, 'coin', 6000), 2600); return; }
  X.later(() => { const P = X.P, M = {}; for (const id of q.marks) M[id] = (M[id] || 0) + 1; sfx('coins', 12); const r = rank(), nx = RANK[r + 1], n = dv().n; P.sheet('What you brought back', name, () => [P.rows(...[v ? P.row('Coins', q.fl || q.clean ? 'More of them, because you stayed down there and took care.' : '', v) : null, g ? P.row('Stones', 'They are in your bag, until you put them away.', null, el('span', '', String(g))) : null, ...Object.keys(M).map(id => P.row(markOf(id).n, `${markOf(id).s} A piece with this on the back is worth ${pct(markV(id))} more.`, null, el('span', '', M[id] > 1 ? `${M[id]} of them` : ''))), ...q.olds.map(o => P.row(`A ${oldN(o)}`, `Mend it at your workbench${mainSlots(o.d) ? `, with ${NUM[mainSlots(o.d)]} ${mainSlots(o.d) > 1 ? 'stones' : 'stone'} of your own` : ''}. It is worth ${pct(mendV(o))} more than a new one.`, null, el('span'))), ...pays.map(([t, by, c]) => P.row(t, `${by} keeps the promise.`, c))].filter(Boolean)), el('p', 'note', `${RANK[r][1]}, ${n} ${n === 1 ? 'floor' : 'floors'}.${nx ? ` ${nx[0] - n} more until you are a ${nx[1].toLowerCase()}.` : ''}`), el('div', 'acts', btn('Good', () => close(true), { pri: 1 }))], { size: 'mid' }); }, 900, 1);
}
void fmt;
