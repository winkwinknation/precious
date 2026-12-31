// What you do in the infirmary, in the Copper Kettle and at the top of the lighthouse. The rooms are in rooms5.js, the game with the stones in hollows.js.
// S.ward: { n: sprigs given, d: the day, g: { herb: n } today, sat: the day, sn: how often }. S.kett: { d, i: the blend, n, heard: the day, hn }.
// S.lmp: { d: the last evening you helped, n, sea: the day, log }
import { RNG } from './core.js';
import { rankAny, S, pay, earn, changed, lvOf, RANKS } from './state.js'; import * as Gu from './guilds.js';
import { gain, XP } from './skills.js';
import { el, btn, toast, close, crowns } from './ui.js';
import { sfx } from './audio.js';
import { sheet, row, rows, note } from './panels.js';
import { FOLK, KEEPN, TALK2, warm } from './folk.js';
import { OUT, KEEPS, outNow } from './hours.js';
import { say, bye, topic } from './story.js';
import { soft, say as sayStat } from './wear.js';
import { PLANT, have, takeHerb, herbs } from './herbs.js';
import { shipIn, lastDay } from './ship.js';
import * as Events from './events.js';
import { LEVELS } from './mine.js';
import * as Town from './townlife.js';

import { INFIRMARY, LAMPROOM } from './rooms5.js';
import { sleeper } from './family.js';

import { CAST } from './people.js';
// ---- hollows.js
const $hollows = (() => {
// Hollows: the old miners' game with stones that people play in the Copper Kettle. Two rows of six hollows, four stones in each.
// Pick a hollow of yours and drop its stones one by one, going round to the right. Whoever has more in the large one at the end wins.









const fresh = () => [4, 4, 4, 4, 4, 4, 0, 4, 4, 4, 4, 4, 4, 0];
const mineSide = (i, w) => w ? i >= 7 && i <= 12 : i >= 0 && i <= 5, store = w => w ? 13 : 6, opp = i => 12 - i;
// w: 0 you, 1 the other. Returns { b, again, path, took }
function play(b0, i, w) {
  const b = b0.slice(), path = []; let n = b[i], p = i; b[i] = 0; while (n) { p = (p + 1) % 14; if (p === store(1 - w)) continue; b[p]++; n--; path.push(p); }
  let took = 0; if (mineSide(p, w) && b[p] === 1 && b[opp(p)]) { took = b[opp(p)] + 1; b[store(w)] += took; b[p] = 0; b[opp(p)] = 0; } return { b, again: p === store(w), path, took, last: p };
}
const moves = (b, w) => [...Array(6).keys()].map(i => i + (w ? 7 : 0)).filter(i => b[i]), over = b => !moves(b, 0).length || !moves(b, 1).length;
const total = b => { const c = b.slice(); for (let i = 0; i < 6; i++) { c[6] += c[i]; c[i] = 0; c[13] += c[i + 7]; c[i + 7] = 0; } return c; };
const val = b => { const c = over(b) ? total(b) : b; return (c[13] - c[6]) * (over(b) ? 100 : 1) + .12 * (c.slice(7, 13).reduce((a, q) => a + q, 0) - c.slice(0, 6).reduce((a, q) => a + q, 0)); };
function seek(b, w, d, A, B) { if (!d || over(b)) return val(b); let best = w ? -1e9 : 1e9; for (const i of moves(b, w)) { const m = play(b, i, w), v = seek(m.b, m.again ? w : 1 - w, m.again ? d : d - 1, A, B); if (w) { if (v > best) best = v; if (v > A) A = v; } else { if (v < best) best = v; if (v < B) B = v; } if (B <= A) break; } return best; }
// depth: how far they look ahead. slip: how often they do not look at all
function think(b, depth, slip = 0, r = Math.random) { const M = moves(b, 1); if (r() < slip) return M[Math.floor(r() * M.length)]; let best = -1e9, L = []; for (const i of M) { const m = play(b, i, 1), v = seek(m.b, m.again ? 1 : 0, depth, -1e9, 1e9); if (v > best + 1e-6) { best = v; L = [i]; } else if (Math.abs(v - best) < 1e-6) L.push(i); } return L[Math.floor(r() * L.length)]; }

// who plays, how well, and what they say
const FOES = [
  { k: 'josse', d: 0, s: .45, hi: 'I only know one rule: never hurry. It hasn\u2019t helped me so far, but it\u2019s very relaxing.', win: 'You\u2019ve beaten me fair and square. Osric used to beat me as well, every Thursday.', lose: 'Did I win? Are you sure? I\u2019ll have to tell somebody!' },
  { k: 'nettie', d: 0, s: .15, hi: 'I\u2019ve only got ten minutes, love, my nephew\u2019s minding the barrow. You start.', win: 'Well, that\u2019s that. Come and have a tart later, you\u2019ve earned it.', lose: 'I used to play with my mother. She cheated, so I had to learn quickly.' },
  { k: 'barnaby', d: 1, s: .05, hi: 'There\u2019s a book about this game in the library, in four volumes. I\u2019ve read the first three.', win: 'Hm. That opening isn\u2019t in any of the books. I\u2019ll have to write it down.', lose: 'You left the fourth hollow open. Volume two, page sixty. I can show you, if you like.' },
  { k: 'mina', d: 3, s: 0, hi: 'My grandmother taught me on a board just like this one. Take your time. The tea stays hot.', win: 'You saw that coming before I did. She would have liked you.', lose: 'You were looking at your own side. Look at mine next time.' },
  { k: 'hesper', d: 5, s: 0, hi: 'I should warn you, I count. I can\u2019t help it. Forty-eight stones, and I always know where they are.', win: 'Forty-eight stones, and you have the larger half. That hasn\u2019t happened to me for six years. Again, please. Not today, but soon.', lose: 'That was a good game. You were four moves away from it, if that\u2019s any comfort.' },
];
const H = () => { const c = S.hol ||= {}; c.w ||= {}; return c; }, rk = L => L[Math.min(5, rankAny())], open = i => i === 0 || H().w[FOES[i - 1].k], pool = i => Math.round(rk([20, 60, 160, 420, 900, 1600]) * (1 + i * .4));
let G = null; const bind = g => { G = g; }; const best = () => H().all;
const gives = () => H().all ? [['bid', .7], ['charm', .4]] : [];

function choose() {
  sheet('Hollows', 'The old game with stones that the miners play in their break. Four stones in every hollow, and you start.', () => [rows(...FOES.map((f, i) => { const c = CAST[f.k], on = open(i), n = H().w[f.k] || 0; return on ? row(c.n, n ? `You have won ${n === 1 ? 'once' : n + ' times'}.` : ['Not very difficult.', 'Quicker than you would think.', 'Has read about it.', 'Thinks three moves ahead.', 'Nobody has beaten her for six years.'][i], null, btn('Sit down', () => game(i), { pri: !n })) : row('Somebody else', `Will play against you when you have beaten ${CAST[FOES[i - 1].k].n}.`); })), el('p', 'note', 'Choose one of your hollows in the lower row, and its stones are dropped one after the other, to the right, into your own large hollow as well, but never into the other one. If the last stone lands in your large hollow, it is your turn again. If it lands in an empty hollow of yours, you take it and everything opposite.')], { size: 'mid' });
}
function game(i) {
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
return { fresh, play, moves, over, total, think, bind, best, gives, choose, game };
})();
const Hollows = $hollows;

let G = null; const rk = L => L[Math.min(5, rankAny())], hr = () => S.hour % 24;
export const more = {}; // [who]: () => things to talk about, for the quests (tales.js)
const extra = k => (more[k]?.() || []);

// ---------- the infirmary ----------
const W = () => { const c = S.ward ||= {}; c.g ||= {}; return c; };
const NEED = { marigold: 'for cuts that don\u2019t want to close', chamomile: 'for people who can\u2019t sleep', comfrey: 'for bruises and broken bones', mint: 'for bad stomachs', lavender: 'to put under the pillows', holly: 'against the fever', lily: 'for a weak heart', trumpet: 'against the cough', mandrake: 'against pain, a very small piece', iris: 'to clean wounds with' };
const wanted = () => { const K = Object.keys(NEED).filter(k => PLANT[k] && (PLANT[k].t === 1 || lvOf('agathe') > 1)), r = RNG(S.day * 53 + 11), L = []; while (L.length < 2) { const k = K[Math.floor(r() * K.length)]; if (!L.includes(k)) L.push(k); } return L; };
const WARDP = [[12, 'Agathe has shown you how to put out a burn before it hurts. Your furnace doesn\u2019t scare you any more.', 'heat', .7], [36, 'You know which salve is for which hand now, and yours are quieter for it.', 'steady', .7], [80, 'There is a small brass plate with your name on it next to the door of the ward. People read it while they wait.', 'charm', .7]];
export const wardGives = () => WARDP.filter(q => (S.ward?.n || 0) >= q[0]).map(q => [q[2], q[3]]);
function shelf() {
  const c = W(); if (c.d !== S.day) { c.d = S.day; c.g = {}; } const next = WARDP.find(q => (c.n || 0) < q[0]);
  sheet('The medicine shelf', 'Agathe writes down every morning what she is running out of', draw => [rows(...wanted().map(k => { const n = have(k), g = c.g[k] || 0, left = 3 - g; return row(PLANT[k].n, `${NEED[k][0].toUpperCase()}${NEED[k].slice(1)}. ${left > 0 ? n ? `You have ${n} ${n === 1 ? 'sprig' : 'sprigs'}, and she could use ${left}.` : 'You have none. It grows in a garden, and in the forest.' : 'That is enough for today.'}`, null, left > 0 ? btn(n > 1 && left > 1 ? `Give ${Math.min(n, left)}` : 'Give one', () => { const m = Math.min(n, left), was = c.n || 0; takeHerb(k, m); c.g[k] = g + m; c.n = was + m; S.rep.commons = Math.min(100, (S.rep.commons || 0) + m * .5); warm('agathe', m); sfx('page'); const p = WARDP.find(q => was < q[0] && c.n >= q[0]); if (p) { changed('wear'); sfx('quest'); toast(p[1] + ' ' + sayStat(p[2], soft(p[2], p[3])) + '.', 'good', 9000); } G.save(); draw(); }, { pri: 1, off: !n }) : el('span', 'tag', 'Thank you')); })), el('p', 'note', `${c.n ? `You have brought ${c.n} ${c.n === 1 ? 'sprig' : 'sprigs'} so far.` : 'Whatever you bring is used the same day.'}${next ? ` At ${next[0]}, Agathe wants to show you something.` : ''}`)], { size: 'mid' });
}
const SICK = [
  ['A carter with a broken leg', 'He fell off his own cart, and the horse went home without him. He says that he has never seen it so pleased with itself.', 'He asks whether you could look after it on Sunday. It turns out that he only wants you to say hello to it.'],
  ['A girl with a bandage over one eye', 'She got a splinter in it, and she isn\u2019t allowed to read for a week. So you read to her, three chapters, and she corrects you twice.'],
  ['An old net maker', 'His hands don\u2019t close any more. He shows you how to tie eleven different knots by telling you what your fingers should do, and gets impatient when they don\u2019t.'],
  ['A miner with a cough', 'He has worked on the first floor for twenty years. He wants to know what it is like further down, and you have to tell him everything, even the smell.'],
  ['Two brothers with the same fever', 'They lie next to each other and argue about whose turn it is with the window. You move one of the beds, and it is quiet for the first time since Tuesday.'],
  ['A woman who washes for half of Lantern Street', 'She scalded her arm. She is worried about the sheets of eleven families, so you write down which bundle belongs to whom.'],
  ['A boy who has swallowed a button', 'He is very proud of it. It was a brass one, from his father\u2019s good coat. The whole ward is waiting for it.'],
  ['A sailor from Tamar', 'He doesn\u2019t speak your language, and you don\u2019t speak his. He draws his house for you, and the tree next to it, and four children in front of it, in a row.'],
  ['A man who asks you for the time', 'He asks you again after five minutes, and then again. It doesn\u2019t bother him that he forgets. He is happy every time that somebody knows it.'],
  ['A baker\u2019s boy with a burnt hand', 'You show him your own scars. He counts nineteen. He says that you must be either very good at your work or very bad.'],
  ['Somebody\u2019s grandmother', 'She knew Osric Thale when he was seven. She says that he took her good spoons apart to find out how they were made, and never managed to put them together again.'],
  ['A roofer', 'He talks about the city from above. He knows which chimneys are cracked, and who has a garden on the roof, and where the cats meet.'],
];
function sit() {
  const c = W(); if (c.sat === S.day) return toast('You have already sat here today. Let them sleep.', '', 4000); if (hr() > 20 || hr() < 7) return toast('Most of them are asleep.', '', 4000);
  const q = SICK[(c.sn || 0) % SICK.length]; c.sat = S.day; c.sn = (c.sn || 0) + 1; G.clock(.5); S.rep.commons = Math.min(100, (S.rep.commons || 0) + 1); warm('agathe', 2); const gift = c.sn % 4 === 0 ? ['tea', 'sweets', 'candle', 'scarf'][c.sn / 4 % 4] : null; if (gift) S.trin[gift] = (S.trin[gift] || 0) + 1; G.save();
  note(q[0], [...q.slice(1), gift ? `When you get up, somebody presses ${{ tea: 'a tin of tea', sweets: 'a bag of sweets', candle: 'a box of candles', scarf: 'a woollen scarf' }[gift]} into your hand. They have been collecting for it.` : null].filter(Boolean), null, 'Get up');
}

// ---------- the Copper Kettle ----------
Object.assign(FOLK, {
  mina: { bd: 24, at: 'The Copper Kettle, on the market', love: ['tea', 'music', 'd:teapot', 'novel'], like: ['cake', 'sweets', 'posy', 'm:cu', 'candle'], hate: ['wine', 'pipe'],
    g: ['Oh! Sit down, sit down. This one is on the house, and the next one, too. Thank you.', 'How did you know? It goes on the shelf over there, where everybody can see it.', 'That\u2019s nice of you. Thank you.', 'Hm. I\u2019ll find somebody who likes it. Don\u2019t look so worried, I\u2019m not cross.'],
    up: { 1: ['You take it without sugar, and you hold the cup with both hands. I know that about everybody, it\u2019s my trade.', 'From now on you pay what my family pays. That\u2019s half.'], 2: ['My grandmother came here from Sarn with one kettle and nine tins. The kettle is the one behind me. She walked, because the ship cost too much.', 'I\u2019ve started to make yours a little stronger. You look as if you need it.'], 3: ['People tell me things, because I\u2019ve got a cloth in my hand, and they think that I\u2019m busy. I\u2019ve never passed anything on. But I can tell you who is looking for something, if you ask me.', 'And if you want to sell a piece, say that Mina has seen it. That helps with the older ladies.'], 4: ['I\u2019ve thought about closing, you know. In the winter before you came I had days with three customers. Then the shop in the lane opened again, and people came to have a look at you, and afterwards they came in here to talk about you.', 'So. This is the tenth tin. My grandmother left a space for it on the shelf, and she never told me what was supposed to go in it. I think that it\u2019s yours.'] },
    perk: { 1: 'A cup in the Copper Kettle costs you half', 2: 'Her tea is a quarter stronger', 3: 'She puts in a good word for you: customers pay a little more' } },
});
Object.assign(KEEPN, { mina: 'Mina\u2019s tenth tin' }); Object.assign(OUT, { mina: [7, 22] }); Object.assign(KEEPS, { mina: 'The Copper Kettle', agathe: KEEPS.agathe || 'The infirmary', tobit: KEEPS.tobit || 'The lighthouse' });
const BLEND = [
  ['Harbour smoke', 'Black tea that has been hung up over a fire of ship\u2019s timber. It smells of tar, and it gets you through a long shift.', 'dig', 'trip'], ['Sarn gold', 'The one that her grandmother walked here with. People drink it before they talk about money.', 'price', 'charm'], ['Miller\u2019s mint', 'Mint and lemon balm from the river. It wakes up your feet.', 'foot', 'swift'], ['Night shift', 'So strong that the spoon stands up in it. The pilots drink it.', 'keen', 'lamp'],
  ['Old monk', 'Brother Osmund\u2019s recipe, with honey. You get very quiet, and your hands do, too.', 'steady', 'touch'], ['Winter rose', 'Rose hips and dried apple. Lucky, they say, if you find the clove in it.', 'luck', 'clear'], ['Cinder', 'Ginger, pepper, and something that she won\u2019t tell you. It is hot in two different ways.', 'heat', 'pour'], ['Reed and lemon', 'Pale and sour. Cutters drink it because it keeps the eyes clear.', 'wheel', 'carat'], ['Porter\u2019s breakfast', 'With milk, with butter, and with salt. It isn\u2019t for everybody.', 'bag', 'coin'],
];
const K = () => S.kett ||= {}, had = () => K().d === S.day, price = () => K().free ? 0 : Math.round(rk([5, 9, 20, 46, 100, 210]) * (lvOf('mina') > 0 ? .5 : 1)), str = () => .85 * (lvOf('mina') > 1 ? 1.25 : 1);
const card = () => { const r = RNG(S.day * 91 + 3), L = []; while (L.length < (lvOf('mina') > 2 ? 4 : 3)) { const i = Math.floor(r() * BLEND.length); if (!L.includes(i)) L.push(i); } return L; };
export const teaGives = () => [...(had() ? BLEND[K().i].slice(2).map(s => [s, str()]) : []), ...(lvOf('mina') > 2 ? [['price', .4]] : [])];
function order() {
  if (!outNow('mina')) return toast('The kettle is cold. Mina is in bed.', '', 4000);
  sheet('What is in the kettle today', `One cup a day, ${price() ? crowns(price()) : 'free for you'}. It lasts until you go to bed`, () => [rows(...card().map(i => { const [n, d, a, z] = BLEND[i], on = had() && K().i === i; return row(n, `${d} ${sayStat(a, soft(a, str()))}, and ${sayStat(z, soft(z, str())).replace(/^./, c => c.toLowerCase())}.`, null, on ? el('span', 'tag', 'You had this') : btn('Have a cup', () => { if (!pay(price())) return; const k = K(); k.d = S.day; k.i = i; k.n = (k.n || 0) + 1; warm('mina', 1); sfx('splash'); changed('wear'); close(true); toast(['She pours it from very high up, and doesn\u2019t spill a drop.', 'It is too hot to drink, so you hold the cup for a while and look at the people.', 'You drink it at the counter. She puts a biscuit next to it, and says nothing about it.'][k.n % 3], 'good', 5000); G.save(); }, { pri: !had(), off: had() || S.money < price() })); })), el('div', 'acts', btn('Something to eat with it', () => G.eatOut?.('kettle', order)))], { size: 'mid' });
}
// what they talk about at the next table. The first few are true today
function talkOf() {
  const L = [], ship = shipIn(), t = S.hour < 18 ? 0 : 1; try { L.push(['Two ladies with very good gloves', `\u201c${Events.fashText()}\u201d, says one of them. The other one says that she has known that for a week.`]); } catch { /* nothing in fashion yet */ } try { const l = Events.richLevel(); if (LEVELS[l]) L.push(['Three miners on their day off', `They argue about where it is worth digging at the moment. In the end they agree on ${LEVELS[l].name}. Then they notice that you are listening, and talk about the weather.`]); } catch { /* the mine is not open yet */ }
  if (ship > 0) L.push(['A sailor with a very large bun', lastDay() ? 'He has to be back on the Magpie tonight. They sail in the morning, he says, and he hasn\u2019t bought anything for his mother yet.' : 'He is from the Magpie. She stays for a while longer, he says, and the captain is in a good mood, so people should go and buy something.']); void t;
  const O = [['Two porters', 'One of them has carried a wardrobe up five flights of stairs, to the wrong house. The other one wants to know what the wardrobe looked like, because he has carried it down again.'], ['A nurse from the infirmary', 'She says that there are four people on the ward this month who have been found walking about in their sleep, a long way from their beds. All of them were walking in the same direction.'], ['A girl who is learning to be a glazier', 'She has broken seven panes this week. Her master says that he broke eleven in his first week, but she has asked his wife, and it was four.'], ['An old couple', 'They don\u2019t say anything for a quarter of an hour. Then he pushes his biscuit over to her side of the table, and she gives him hers.'], ['Two people from Tinker\u2019s Lane', '\u201cAnd I\u2019m telling you that there was a light in the window.\u201d \u201cNobody has lived there since the Hunger Winter.\u201d \u201cThat\u2019s what I\u2019m saying.\u201d'], ['A clerk from the council', 'He tells everybody that he isn\u2019t allowed to talk about it. Then he talks about it. It is about the price of turnips.'], ['A man with ink on his nose', 'He is writing a play. A goldsmith comes home after nine years. He asks you whether that sounds believable.'], ['Two roofers', 'From up there you can see a lamp in the observatory every night, they say, even when there are clouds. What is he looking at when there are clouds?'], ['Somebody\u2019s aunt', 'She has bought a ring with your mark on it, very cheaply, from a man on the quay. She shows it to her friend. From here you can\u2019t see much of it, but the mark is on the wrong side.']];
  return L[S.day % Math.max(1, L.length * 2)] || O[(K().hn || 0) % O.length];
}
function listen() { const k = K(); if (k.heard === S.day) return toast('You have already sat here today, and the tables around you have changed the subject.', '', 4500); const q = talkOf(); k.heard = S.day; k.hn = (k.hn || 0) + 1; G.clock(.25); warm('mina', 1); G.save(); note(q[0], ['You sit down with your back to them, and look at the menu for a long time.', q[1]], null, 'Get up'); }
TALK2.mina = () => {
  const back = TALK2.mina, c = K(), met = c.met; c.met = 1; const P = ['There you are. The table by the fire is free.', 'Sit down, sit down. You look like somebody who hasn\u2019t eaten since breakfast.', 'It\u2019s been quiet today. I\u2019ve polished the kettle twice.', 'Careful with that chair, the left one. It has opinions.', 'You\u2019ve got gold dust in your eyebrows again. No, leave it, it suits you.'];
  say('mina', !met ? 'Good morning! You\u2019re the one from Tinker\u2019s Lane, aren\u2019t you? I\u2019m Mina. Everybody in here has been talking about you for weeks, so it\u2019s nice to see what you really look like. What can I get you?' : P[S.day % 5], [
    ...extra('mina'), topic('mina', 'Ask about the kettle', 'My grandmother carried it on her back, all the way from Sarn. Eleven weeks. There\u2019s a dent on this side, that was a bear. She always said that it was a bear. My mother said it was a gatepost.', back), topic('mina', 'Ask about the board with the stones', 'Hollows. The miners invented it, down there in their breaks, with holes in the rock and whatever was lying around. I\u2019ve got the only board in town with real stones in it. They\u2019re not worth much, but they\u2019re pretty. Sit down, somebody will play with you.', back), topic('mina', 'Ask who else comes here', 'Everybody, sooner or later. Hesper comes in on Tuesdays and counts her change. Barnaby reads at the table and forgets his tea. Even Voss used to come, a long time ago, before he had servants to make it for him. He took three sugars. You wouldn\u2019t think that.', back), bye()]);
};

// ---------- the lamp ----------
const L0 = () => S.lmp ||= {}, dusk = () => { const h = hr(); return h >= 18 && h < 23; };
export const lampGives = () => { const c = S.lmp; return c?.d >= S.day - 1 && c.d ? [['trip', .7], ['lamp', .7]] : []; };
export const hook = { works: null, turns: () => false }; // Henrike's story (tales.js) has something to say about the clockwork
function works() {
  if (hook.works?.()) return; const c = L0(); if (!dusk()) return note('The lamp', [S.civic?.lens ? 'A lens as tall as a child, made of a hundred and four pieces of glass, and in the middle of it a flame that isn\u2019t larger than your hand.' : 'A flame that isn\u2019t much larger than your hand, behind four panes of ordinary window glass. The council has a drawing of a proper lens for it, and no money.', hook.turns() ? 'Under it the clockwork ticks along, very slowly, and the whole thing turns as if it weighed nothing.' : 'It stands on a ring of brass, with a crank. Tobit turns it by hand, all evening, once round in twenty seconds. There is a small door in the base with nothing behind it but dust and four holes for screws. Something was supposed to go in there.']);
  if (c.d === S.day) return toast('It is burning already, and Tobit has written down the time.', '', 4000); c.d = S.day; c.n = (c.n || 0) + 1; warm('tobit', 4); S.rep.commons = Math.min(100, (S.rep.commons || 0) + .5); G.clock(.2); sfx('ignite'); changed('wear'); G.save();
  toast(c.n === 1 ? 'Tobit trims the wick and hands you the match. \u201cGo on. I\u2019ve done it sixteen thousand times, I can spare one.\u201d The flame is small. The light goes nine miles.' : ['You trim, he lights. By now you hardly need to say anything.', 'Far out on the water somebody lowers a lamp and raises it again. Tobit raises his cup.', 'It catches at once. \u201cGood oil\u201d, says Tobit. He says that every evening.'][c.n % 3], 'good', 7000);
}
function telescope() {
  const c = L0(), h = hr(), night = h > 20.4 || h < 5, ship = shipIn(), r = RNG(S.day * 17 + 5), D = [['Whales', 'Two of them, a long way out. One is much smaller than the other, and it stays very close.'], ['Fishing boats', 'Fourteen of them, and every one has a cloud of gulls over it. On the last one somebody is being sick.'], ['The market', 'If you turn it round, you can see the whole city. Dorcas is chasing a dog across the square. The dog has a loaf. The dog is winning.'], ['The rocks', 'There is a seal lying on the flat one. It looks back at you as if it had a telescope as well.'], ['Your own roof', 'There is a tile missing over the workshop. You had no idea. You also had no idea how many cats there are up there.'], ['The mountain', 'From here you can see the mine from the side, and how small the hole is that everybody goes into.']], N = [['Lights on the water', 'Somebody is fishing with a lamp, far out. It goes up and down with the waves, so slowly that you stop thinking.'], ['Stars', 'There are many more of them in this thing than there are above the city. One of them is orange. Tobit says that it has always been there, and that it is his.'], ['The windows of the city', 'You count the ones that are still lit. Forty-one. While you are counting, two of them go out.']];
  const q = ship > 0 && !c.ship2 ? ['The Magpie', lastDay() ? 'They are carrying the last barrels on board. She will be gone in the morning.' : 'She is lying at the quay with her sails tied up. From here you can read the price list on the gangway.'] : (night ? N : D)[Math.floor(r() * (night ? N : D).length)]; if (c.sea !== S.day) { c.sea = S.day; c.sn = (c.sn || 0) + 1; warm('tobit', 1); G.save(); } note(q[0], ['You put your eye to the brass and turn the ring until it is sharp.', q[1]], null, 'Put it down');
}
const LOG = [
  ['The first page', 'First night. The old keeper died on Monday, and they asked me because I live nearest. Lit the lamp at ten past six. It is only for a week.'], ['Page 9', 'Second week. They have not found anybody else. She says that it does not matter, we can get married in the spring just as well.'], ['Page 71', 'Wind from the north-west, eleven ships in, none out. She came up here with soup. It is too far for her, with the stairs.'], ['Page 420', 'Fog for six days. I rang the bell by hand, every two minutes, and slept standing up. Nobody was lost.'], ['Page 1,902', 'She married the cooper today. It was a fine wedding, they say. I could see the lanterns in the yard from up here, and I kept the lamp a little higher than usual.'],
  ['Page 6,300', 'At eight in the evening somebody held a lamp up in the clock tower, three times. I held mine down and up again, three times. I do not know who it was. Tomorrow I will look again.'], ['Page 6,301', 'He did it again. It is the new clock keeper. Now I know that there are two of us.'], ['Page 13,040', 'The clock tower stayed dark. I waited until midnight.'], ['Page 13,041', 'Dark.'], ['Page 13,042', 'They say that he forgot to wind it. I have had thirty-one years of evenings with that man, and he has never forgotten anything.'],
];
function log(i = 0) { const q = LOG[i], c = L0(); if (i === LOG.length - 1 && !c.log) { c.log = 1; warm('tobit', 6); } sheet('The log book of the lighthouse', q[0], () => [el('div', 'letter', el('p', '', q[1])), el('div', 'acts', i ? btn('Turn back', () => log(i - 1)) : null, i < LOG.length - 1 ? btn('Turn the page', () => { sfx('page'); log(i + 1); }, { pri: 1, key: 'E', code: 'KeyE' }) : btn('Close the book', () => close(), { pri: 1 }))], { size: 'small' }); }

// ---------- the Assay House: nine coins, and one of them is false ----------
const A0 = () => S.asy ||= {};
const coinPay = () => rk([12, 30, 80, 210, 460, 800]);
export const assayGives = () => (S.asy?.w || 0) >= 5 ? [['price', .4], ['coin', .5]] : [];
function coins() {
  const c = A0(); if (c.d === S.day) return toast('One tray a day, says Hesper. Otherwise you would never get anything else done.', '', 4500); if (!outNow('hesper')) return;
  const r = RNG(S.day * 419 + 7), bad = Math.floor(r() * 9), heavy = r() < .4, w = heavy ? 1 : -1; let L = Array(9).fill(0), used = 0, seen = [], say0 = `Nine crowns, and one of them is false. It is a little ${heavy ? 'heavier' : 'lighter'} than the others. You may use the scales twice.`, pick = false;
  sheet('Nine coins', 'Hesper\u2019s father did this with everybody who wanted to work here', draw => {
    const put = i => { if (pick) { c.d = S.day; c.n = (c.n || 0) + 1; const ok = i === bad; if (ok) { c.w = (c.w || 0) + 1; earn(coinPay()); warm('hesper', 4); S.rep.guild += 1; sfx('coins', 5); } else { warm('hesper', 1); sfx('page'); } changed('wear'); G.save(); close(true); return note(ok ? 'That is the one' : 'That one is real', ok ? [`Hesper drops it on the stone. It doesn\u2019t ring, it goes clack. \u201cExactly\u201d, she says, and she pays you ${crowns(coinPay())}, which is what the Assay House gives for every false coin.`, c.w === 5 ? 'That was your fifth. \u201cYou don\u2019t need the scales any more, do you?\u201d, says Hesper. She is right. Your fingers know it before you do.' : null].filter(Boolean) : [`Hesper drops it on the stone, and it rings like a bell. The false one was number ${bad + 1}. \u201cThree against three\u201d, she says. \u201cStart with three against three. Then you only have three left to think about.\u201d`], null, 'All right'); } L[i] = L[i] === 0 ? 1 : L[i] === 1 ? 2 : 0; sfx('coin'); draw(); };
    const coin = i => { const b = el('button', 'ncoin' + (pick ? ' pick' : ''), String(i + 1)); b.onclick = () => put(i); b.setAttribute('aria-label', `Coin ${i + 1}`); return b; }, on = k => [...Array(9).keys()].filter(i => L[i] === k), a = on(1), z = on(2);
    const weigh = () => { const f = q => q.length + (q.includes(bad) ? .1 * w : 0), d = f(a) - f(z); used++; const t = Math.abs(d) < 1e-6 ? 'they balance' : d > 0 ? 'the left side goes down' : 'the right side goes down'; seen.push(`${a.map(i => i + 1).join(', ')} against ${z.map(i => i + 1).join(', ')}: ${t}.`); say0 = `${t[0].toUpperCase()}${t.slice(1)}.`; sfx('clank', .3); L = Array(9).fill(0); if (used === 2) pick = true; draw(); };
    return [el('p', 'note', pick ? 'Which one is false?' : say0), pick ? el('div', 'ntray', ...[...Array(9).keys()].map(coin)) : el('div', 'nscale', el('div', 'npan', el('small', '', 'Left'), ...a.map(coin)), el('div', 'npan', el('small', '', 'Right'), ...z.map(coin))), pick ? null : el('div', 'ntray', ...on(0).map(coin)), seen.length ? el('p', 'note', seen.map((q, i) => `${i ? 'Second' : 'First'}: ${q}`).join(' ')) : el('p', 'note', 'Touch a coin to put it on the left side, again for the right side, and again to take it off.'), el('div', 'acts', pick ? null : btn(used ? 'Weigh again' : 'Weigh', weigh, { pri: 1, off: !a.length || a.length !== z.length, note: a.length !== z.length ? 'The same number on both sides' : '' }), pick ? null : btn('I know which one it is', () => { pick = true; draw(); }))].filter(Boolean);
  }, { size: 'mid' });
}
function vaultLook() { if (extra('vault').length) return extra('vault')[0].fn(); note('The strong room', ['The door is as thick as your arm, and it is older than the house. They built the house around it.', 'There are two keys. Hesper has one of them on a chain around her neck. The other one is in the palace, in a box, and nobody knows where the key to the box is.', S.money > 20000 ? 'She lets you look inside for a moment. It is much tidier than you expected, and it smells of old paper.' : '']); }

// ---------- the Guild Hall ----------
const LESSON = [
  ['An apprentice shows you a ring with a black line across the back. \u201cIt opened again when I bent it.\u201d', [['The seam was dirty when you soldered it', 1], ['You polished it for too long'], ['The metal was too pure']]],
  ['A garnet with a chipped edge. \u201cI pressed harder, so that I would be done sooner.\u201d', [['Press less, and turn the wheel faster', 1], ['Use more water, and press harder still'], ['Garnets always chip, take another one']]],
  ['A silver cup with small holes in it, like bread. \u201cI poured it as soon as it was liquid.\u201d', [['It has to be hotter before you pour, and the scum has to come off', 1], ['It has to stand in the cold before you pour'], ['Silver should not be poured at all']]],
  ['A brooch that nobody wants to buy. The front shines like a mirror. You turn it round.', [['Finish the back as well', 1], ['Add another stone in front'], ['Ask for less money']]],
  ['\u201cThis stone wobbles in its claws, and I\u2019ve already pressed them down twice.\u201d', [['The seat is too large for it. Cut a new one', 1], ['Put a drop of glue under it'], ['Press them down a third time']]],
  ['A wheel for a clock. It jams once in every turn, always in the same place.', [['One tooth is wider than the others', 1], ['The spring is too strong'], ['It needs more oil']]],
  ['Two boards that have come apart along the glue. The edges are shiny.', [['They were not planed flat before you glued them', 1], ['Too little varnish'], ['The nails were too short']]],
  ['\u201cI cut it in the best shape there is, and it lost half its weight.\u201d It was a long, flat stone, and now it is a round one.', [['Look at the stone first, and then choose the cut', 1], ['Round is always right, that\u2019s the price of it'], ['Cut it smaller, then it looks heavier']]],
  ['A knife that bent the first time it was used. \u201cI let it cool down slowly, next to the fire, so that it wouldn\u2019t be shocked.\u201d', [['Quench it while it is red', 1], ['Leave it by the fire for longer'], ['Make it thicker']]],
  ['A necklace that always turns over, so that people see the clasp in front.', [['The pendant is too light for the chain', 1], ['The chain is too short'], ['The clasp should be gold']]],
  ['A customer brought back a pair of earrings. \u201cShe says that they hurt, but they are exactly like the drawing.\u201d', [['Weigh them. They are too heavy to wear', 1], ['Tell her that beauty hurts'], ['Make the drawing larger']]],
  ['\u201cHow do you know when a piece is finished?\u201d, asks the youngest one.', [['When you\u2019d be glad to put your own name on it', 1], ['When it is paid for'], ['When there is no room left for another stone']]],
];
const GL = () => S.gld ||= {}; export const guildGives = () => { const n = S.gld?.r || 0; return n >= 12 ? [['learn', 1.1], ['order', .5]] : n >= 5 ? [['learn', .7]] : []; };
function teach() {
  const c = GL(), h = hr(); if (h < 8 || h >= 18) return toast('The benches are empty. They come at eight, and leave at six.', '', 4000); if (c.d === S.day) return toast('They have enough to do for today.', '', 4000);
  const q = LESSON[(c.n || 0) % LESSON.length], r = RNG(S.day * 7 + 3), O = q[1].slice().sort(() => r() - .5); G.say({ n: 'The apprentices' }, q[0], O.map(([t, ok]) => ({ t, fn: () => { c.d = S.day; c.n = (c.n || 0) + 1; G.clock(.4); if (ok) { c.r = (c.r || 0) + 1; S.rep.guild += 1.5; warm('ysolde', 3); gain(XP.favour * .22); sfx('quest'); changed('wear'); } else sfx('page'); G.say({ n: 'The apprentices' }, ok ? ['Everybody bends over the table. Then there is a long \u201cooh\u201d, and somebody starts to write it down.', 'They try it straight away. It works, and they look at you as if you had done a trick.', 'Ysolde stands behind you. She doesn\u2019t say anything, but she nods.'][c.n % 3] + (c.r === 5 ? ' Five times now they have learned something from you, and you have learned something, too.' : c.r === 12 ? ' There is a chair at this table with your name on it now. It is only chalk, but it is there.' : '') : `They try it. It doesn\u2019t work. \u201cPerhaps it\u2019s rather this\u201d, says the youngest one: \u201c${q[1].find(z => z[1])[0]}.\u201d The youngest one is right, and everybody is very polite about it.`, [{ t: 'Good', fn: () => { G.close(); G.save(); } }]); } })));
}
function cupcase() { const n = S.stat?.cups || 0; note('The cups', [n ? `The Goldsmiths\u2019 Cup, every tenth day. ${n === 1 ? 'One of the gold ones is' : `${n} of the gold ones are`} yours. ${n > 10 ? 'There is only room for ten of them.' : 'Your name is engraved on the foot, and somebody dusts it.'}` : 'The Goldsmiths\u2019 Cup, every tenth day. The gold shelves in the middle are empty. The winner of the last few years has taken his with him, says the clerk, because he didn\u2019t trust the lock.', `The next one is for this: ${Events.theme(Math.ceil(S.day / 10) * 10).n.toLowerCase()}. You enter with Ysolde Marchetti, on the day itself.`]); }
function roll() { const L = RANKS; note('The roll of the Guild', ['Every master and every journeyman for two hundred years, one line for each of them. Some of the hands are so careful that they look printed.', S.q?.f?.end ? 'Osric Thale, Master. There is a line through his name, very straight, drawn with a ruler. Below it somebody has written the name again.' : 'Osric Thale, Master. There is a line through his name, very straight, drawn with a ruler.', S.rank > 0 ? `And on the last page that has anything on it, in fresh ink, there is your own. ${L[S.rank] ? `It says: ${L[S.rank]}.` : ''}` : 'The last page is empty.']); }

export function bind(g) {  G = g; Hollows.bind(g); INFIRMARY.sleeper = sleeper; LAMPROOM.turns = () => true; LAMPROOM.lit = () => { const h = hr(); return S.lmp?.d === S.day && h >= 18 || h >= 19.3 || h < 6; };
  Object.assign(Town.WHOSE, { infirmary: 'agathe', teahouse: 'mina', assay: 'hesper', guildhall: 'ysolde' }); Town.annex.assay = { arrive: () => { }, use: id => { if (id === 'coins') coins(); else if (id === 'vault') vaultLook(); } }; Town.annex.guildhall = { arrive: () => { }, use: id => { if (id === 'teach') teach(); else if (id === 'cups') cupcase(); else if (id === 'roll') roll(); else if (id === 'strong') Gu.strongUse('door'); } }; Town.annex.guildrolls = { arrive: () => { }, use: id => Gu.strongUse(id) }; Town.annex.infirmary = { arrive: () => { }, use: id => { if (id === 'herbs') shelf(); else if (id === 'sick') sit(); }, door: () => { if (S.civic?.infirmary) return false; note('St Orrin\u2019s Infirmary', ['There are boards in front of the windows, and part of the roof has come down. You can hear that somebody is moving beds around inside.', 'Sister Agathe has a tent on the quay for the time being. The council decides about the money for the roof.']); return true; } };
  Town.annex.teahouse = { arrive: () => { }, use: id => { if (id === 'tea') order(); else if (id === 'pits') Hollows.choose(); else if (id === 'hear') listen(); } }; Town.annex.lamproom = { arrive: () => { }, use: id => { if (id === 'works') works(); else if (id === 'glass') telescope(); else if (id === 'log') log(); } };
  Town.extra.push(['The infirmary', { gives: wardGives }], ['The Copper Kettle', { gives: () => [...teaGives(), ...Hollows.gives()] }], ['The lighthouse', { gives: lampGives }], ['The Assay House', { gives: assayGives }], ['The Guild Hall', { gives: guildGives }]);
}
void herbs;