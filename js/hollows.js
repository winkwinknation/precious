// Hollows: the old miners' game with stones that people play in the Copper Kettle. Two rows of six hollows, four stones in each.
// Pick a hollow of yours and drop its stones one by one, going round to the right. Whoever has more in the large one at the end wins.
import { S, earn, changed } from './state.js';
import { el, btn, toast, close, crowns } from './ui.js';
import { sfx } from './audio.js';
import { sheet, row, rows } from './panels.js';
import { warm } from './folk.js';
import { gain, XP } from './skills.js';
import { CAST } from './people.js';
import { KEEPN } from './folk.js';

export const fresh = () => [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0];
const mineSide = (i, w) => w ? i >= 7 && i <= 12 : i >= 0 && i <= 5, store = w => w ? 13 : 6, opp = i => 12 - i;
// w: 0 you, 1 the other. Returns { b, again, path, took }
export function play(b0, i, w) {
  const b = b0.slice(), path = []; let n = b[i], p = i; b[i] = 0; while (n) { p = (p + 1) % 14; if (p === store(1 - w)) continue; b[p]++; n--; path.push(p); }
  let took = 0; if (mineSide(p, w) && b[p] === 1 && b[opp(p)]) { took = b[opp(p)] + 1; b[store(w)] += took; b[p] = 0; b[opp(p)] = 0; } return { b, again: p === store(w), path, took, last: p };
}
export const moves = (b, w) => [...Array(6).keys()].map(i => i + (w ? 7 : 0)).filter(i => b[i]), over = b => !moves(b, 0).length || !moves(b, 1).length;
export const total = b => { const c = b.slice(); for (let i = 0; i < 6; i++) { c[6] += c[i]; c[i] = 0; c[13] += c[i + 7]; c[i + 7] = 0; } return c; };
const val = b => { const c = over(b) ? total(b) : b; return (c[13] - c[6]) * (over(b) ? 100 : 1) + .12 * (c.slice(7, 13).reduce((a, q) => a + q, 0) - c.slice(0, 6).reduce((a, q) => a + q, 0)); };
function seek(b, w, d, A, B) { if (!d || over(b)) return val(b); let best = w ? -1e9 : 1e9; for (const i of moves(b, w)) { const m = play(b, i, w), v = seek(m.b, m.again ? w : 1 - w, m.again ? d : d - 1, A, B); if (w) { if (v > best) best = v; if (v > A) A = v; } else { if (v < best) best = v; if (v < B) B = v; } if (B <= A) break; } return best; }
// depth: how far they look ahead. slip: how often they do not look at all
export function think(b, depth, slip = 0, r = Math.random) { const M = moves(b, 1); if (r() < slip) return M[Math.floor(r() * M.length)]; let best = -1e9, L = []; for (const i of M) { const m = play(b, i, 1), v = seek(m.b, m.again ? 1 : 0, depth, -1e9, 1e9); if (v > best + 1e-6) { best = v; L = [i]; } else if (Math.abs(v - best) < 1e-6) L.push(i); } return L[Math.floor(r() * L.length)]; }

// who plays, how well, and what they say
const FOES = [
  { k: 'josse', d: 0, s: .45, hi: 'I only know one rule: never hurry. It hasn\u2019t helped me so far, but it\u2019s very relaxing.', win: 'You\u2019ve beaten me fair and square. Osric used to beat me as well, every Thursday.', lose: 'Did I win? Are you sure? I\u2019ll have to tell somebody!' },
  { k: 'nettie', d: 0, s: .15, hi: 'I\u2019ve only got ten minutes, love, my nephew\u2019s minding the barrow. You start.', win: 'Well, that\u2019s that. Come and have a tart later, you\u2019ve earned it.', lose: 'I used to play with my mother. She cheated, so I had to learn quickly.' },
  { k: 'barnaby', d: 1, s: .05, hi: 'There\u2019s a book about this game in the library, in four volumes. I\u2019ve read the first three.', win: 'Hm. That opening isn\u2019t in any of the books. I\u2019ll have to write it down.', lose: 'You left the fourth hollow open. Volume two, page sixty. I can show you, if you like.' },
  { k: 'mina', d: 3, s: 0, hi: 'My grandmother taught me on a board just like this one. Take your time. The tea stays hot.', win: 'You saw that coming before I did. She would have liked you.', lose: 'You were looking at your own side. Look at mine next time.' },
  { k: 'hesper', d: 5, s: 0, hi: 'I should warn you, I count. I can\u2019t help it. Forty-eight stones, and I always know where they are.', win: 'Forty-eight stones, and you have the larger half. That hasn\u2019t happened to me for six years. Again, please. Not today, but soon.', lose: 'That was a good game. You were four moves away from it, if that\u2019s any comfort.' },
];
const H = () => { const c = S.hol ||= {}; c.w ||= {}; return c; }, rk = L => L[Math.min(5, S.rank || 0)], open = i => i === 0 || H().w[FOES[i - 1].k], pool = i => Math.round(rk([20, 60, 160, 420, 900, 1600]) * (1 + i * .4));
let G = null; export const bind = g => { G = g; }; export const best = () => H().all;
export const gives = () => H().all ? [['bid', .7], ['charm', .4]] : [];

export function choose() {
  sheet('Hollows', 'The old game with stones that the miners play in their break. Four stones in every hollow, and you start.', () => [rows(...FOES.map((f, i) => { const c = CAST[f.k], on = open(i), n = H().w[f.k] || 0; return on ? row(c.n, n ? `You have won ${n === 1 ? 'once' : n + ' times'}.` : ['Not very difficult.', 'Quicker than you would think.', 'Has read about it.', 'Thinks three moves ahead.', 'Nobody has beaten her for six years.'][i], null, btn('Sit down', () => game(i), { pri: !n })) : row('Somebody else', `Will play against you when you have beaten ${CAST[FOES[i - 1].k].n}.`); })), el('p', 'note', 'Choose one of your hollows in the lower row, and its stones are dropped one after the other, to the right, into your own large hollow as well, but never into the other one. If the last stone lands in your large hollow, it is your turn again. If it lands in an empty hollow of yours, you take it and everything opposite.')], { size: 'mid' });
}
export function game(i) {
  const f = FOES[i], c = CAST[f.k], C = [['#c2283a', '#ff8a8a'], ['#2a56c0', '#9ab8ff'], ['#1f8a4c', '#90e8b0'], ['#d09a20', '#ffe49a'], ['#8a48b8', '#d8a8ff'], ['#d8d8e0', '#ffffff']]; let b = fresh(), turn = 0, busy = false, msg = f.hi, hot = -1, done = false, live = true;
  const spot = n => { const g = el('div', 'hs'); const m = Math.min(n, 15); for (let q = 0; q < m; q++) { const s = el('i'), a = q * 2.4, r = m < 2 ? 0 : Math.sqrt(q + .4) / Math.sqrt(m) * 33, k = C[(q * 7 + n) % 6]; s.style.cssText = `left:${50 + Math.cos(a) * r}%;top:${50 + Math.sin(a) * r}%;background:radial-gradient(circle at 35% 30%,${k[1]},${k[0]} 60%)`; g.append(s); } g.append(el('b', '', String(n))); return g; };
  const nap = ms => new Promise(r => setTimeout(r, ms)); let draw = null;
  async function sow(k, w) { busy = true; const m = play(b, k, w), q = b.slice(); q[k] = 0; b = q; hot = k; draw(); await nap(170); for (const p of m.path) { if (!live) return; b = b.slice(); b[p]++; hot = p; sfx('gem', .7 + p * .03); draw(); await nap(150); } if (m.took) { msg = w ? `${c.n.split(' ')[0]} takes ${m.took} stones.` : `You take ${m.took} stones.`; sfx('coins', 3); await nap(260); } b = m.b; hot = -1; busy = false; turn = m.again ? w : 1 - w; if (over(b)) return end(); if (m.again && !m.took) msg = w ? `${c.n.split(' ')[0]} goes again.` : 'The last one was in your large hollow. Go again.'; else if (!m.took) msg = turn ? '' : 'Your turn.'; draw(); if (turn) reply(); }
  async function reply() { busy = true; draw(); await nap(620); if (live) sow(think(b, f.d, f.s), 1); }
  function end() {
    b = total(b); done = true; const me = b[6], it = b[13], won = me > it; msg = won ? f.win : me === it ? 'Twenty-four each. That almost never happens!' : f.lose; const h = H();
    if (won) { const first = !h.w[f.k], paid = first || h.day !== S.day; h.w[f.k] = (h.w[f.k] || 0) + 1; if (paid) { const v = Math.round(pool(i) * (first ? 3 : 1)); earn(v); toast(first ? `There is a plate for the winner, and everybody in the room puts something on it: ${crowns(v)}.` : `The plate for the winner: ${crowns(v)}.`, 'coin', 6000); h.day = S.day; } warm(f.k, first ? 12 : 3); warm('mina', 2); gain(XP.favour * .15); if (!h.all && FOES.every(q => h.w[q.k])) { h.all = S.day; S.rep.renown += 12; setTimeout(() => toast('You have beaten everybody in the Copper Kettle. Your name is on the board over the counter now, and people think twice before they bid against you.', 'good', 9000), 900); } sfx('quest'); } else sfx('page'); changed('wear'); draw(); G.save();
  }
  sheet('Hollows', `You and ${c.n}`, d => {
    draw = d; const pit = k => { const me = k < 6, ok = me && !turn && !busy && !done && b[k] > 0, q = el(ok ? 'button' : 'div', 'hol' + (hot === k ? ' hot' : '') + (ok ? ' ok' : ''), spot(b[k])); if (ok) { q.onclick = () => sow(k, 0); q.setAttribute('aria-label', `Hollow ${k + 1}, ${b[k]} stones`); } return q; }, big = k => el('div', 'hol big' + (hot === k ? ' hot' : ''), spot(b[k]), el('span', '', k === 6 ? 'You' : c.n.split(' ')[0]));
    return [el('div', 'hboard', big(13), el('div', 'hrows', el('div', 'hrow', ...[12, 11, 10, 9, 8, 7].map(pit)), el('div', 'hrow', ...[0, 1, 2, 3, 4, 5].map(pit))), big(6)), el('p', 'note hmsg', msg || `${c.n.split(' ')[0]} is thinking.`), done ? el('div', 'acts', btn('Play again', () => { b = fresh(); turn = 0; busy = done = false; hot = -1; msg = 'Your turn.'; draw(); }, { pri: 1 }), btn('Get up', () => { live = false; close(); })) : null].filter(Boolean);
  }, { size: 'wide', onClose: () => { live = false; } });
}
void changed; void KEEPN;