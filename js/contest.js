// The contests of the guilds. Five days after every Goldsmiths' Cup, one of the guilds that have come back invites the whole town: a forging match, a race of clockwork animals, a flower show, a treasure hunt and so on.
// It is always a day with nothing else going on, and every guild gets its turn. Nothing happens if you don't go: the same contest comes round again.
// State: S.ct = { d: day of your last entry, q: { number: guild }, l: { guild: number of its last contest }, w: { guild: how often you have won }, b: { guild: your best }, h: the treasure hunt while it is on }
import { THREE, V3, RNG, PI, clamp } from './core.js';
import { S, DESIGNS, changed, earn, armsIn } from './state.js';
import { ASKERS, say, bye } from './story.js';
import { GUILD, KEYS, rankOf } from './guilds.js';
import { scene, home5, NEW5 } from './guilds2.js';
import { mood, homeOf } from './repute.js';
import { warm } from './folk.js';
import { gain, XP } from './skills.js';
import { con } from './events.js';
import { saleDay } from './hours.js';
import * as H from './herbs.js';
import { picPlant } from './yard.js';
import * as P from './panels.js';
import * as Follow from './follow.js';
import { el, btn, crowns, toast, panel, close } from './ui.js';
import { sfx } from './audio.js';
import { Builder } from './world.js';

let G = null;
const ct = () => { const c = S.ct ||= {}; c.q ||= {}; c.l ||= {}; c.w ||= {}; c.b ||= {}; return c; };
const lvl = k => clamp(rankOf(k), 1, 5), lin = (r, a, b) => a + (b - a) * (r - 1) / 4, later = (f, ms = 700) => setTimeout(f, ms), plur = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
export const homeTo = k => NEW5.includes(k) ? home5(k) : G.toRoom(GUILD[k].room, k === 'smith' ? 'forge' : 'bench');

// ---------- the calendar ----------
const clash = d => saleDay(d) || d % 10 === 0 || d % 10 === 8 || d % 7 === 6 || d % 14 === 10; // a sale, the Small Council, the Cup, Market Day, Lantern Night
export const dayOf = n => { const b = n * 10 + 3; return [0, 1, -1, 2, -2].map(q => b + q).find(d => !clash(d)) ?? b; };
// Whose turn it is: the guild that has waited longest
function turn(n) { const c = ct(); if (c.q[n]) return c.q[n]; const L = KEYS.filter(k => rankOf(k) > 0); if (!L.length) return null; const k = [...L].sort((a, b) => (c.l[a] ?? -1) - (c.l[b] ?? -1) || KEYS.indexOf(a) - KEYS.indexOf(b))[0]; c.q[n] = k; c.l[k] = n; for (const i in c.q) if (+i < n - 2) delete c.q[i]; return k; }
export const on = (d = S.day) => { const n = Math.floor(d / 10); if (d < S.day || dayOf(n) !== d) return null; const m = Math.floor(S.day / 10); if (n > m && dayOf(m) >= S.day) turn(m); return turn(n); };

// ---------- the nine contests ----------
// n: its name. d: what is written on the noticeboard. o: what you ask. how: how it works. say: what they tell you when you win, come second or third, or come last. riv: the others. hi: more is better. rv: how well one of them does (x 0..1). tx: how it is written on the list
const el9 = d => H.RINGOF[Math.floor(d / 10) % 6], KN9 = [0, 8, 7, 7, 11, 10], hm = v => { const h = Math.floor(v + .001), m = Math.round((v - h) * 60); return `${h ? plur(h, 'hour') : ''}${h && m ? ' ' : ''}${m || !h ? plur(m, 'minute') : ''}`; }, mine9 = i => !i.by && !DESIGNS[i.design].apart, bloom = () => H.gd().own ? [...Array(H.plots()).keys()].filter(i => { const p = H.plot(i); return p.k && p.g >= 1; }) : [];
export const K = {
  smith: { n: 'The forging match', d: () => 'Bring a weapon or a piece of armour that you made yourself. Whoever gets the most blows out of it wins.', o: 'Ask about the forging match', riv: ['Dunstan Crake', 'Rufus Marl', 'Jorun Ness'], hi: 1, rv: (r, x) => Math.round(lin(r, 1.6, 3.2) + x * 2.2), tx: v => plur(v, 'blow'),
    how: 'Everybody brings one piece that they made themselves, and it goes on the block. Then comes one blow after another, up to six. A blow that’s too soft doesn’t count, and a blow that’s too hard ends it. Whoever has the most good blows wins. Don’t worry about your piece, we’ll put it right again afterwards.',
    say: ['Did you hear how quiet they were at the end? Nobody in here breathed. That was very good work, and you can tell people that I said so.', 'That was close! One or two blows more and you’d have had it. Go and drink something, you’ve gone all red.', 'That’s how it goes sometimes. You raised it a bit too far, that’s all. Everybody in this room has done that, me included.'],
    no: () => armsIn(S.items).some(mine9) ? null : 'You need a piece of your own work with you' },
  clock: { n: 'The clockwork race', d: () => 'Four clockwork animals, one long table, and three windings each. If you haven’t got an animal of your own, you’ll be lent one.', o: 'Ask about the clockwork race', riv: ['Caspar Penrose', 'Philo Sprake', 'Ines Calloway'], hi: 1, tx: v => v,
    how: 'It’s a long table with four lanes, and everybody enters one animal. They run as far as the spring lasts, and then you wind them up again. Three times in all. It isn’t about the animal, it’s about how well you wind it. Too little and it crawls, too much and the spring slips.',
    say: ['I had my eyes shut for the last part. Did you see Caspar’s face? He’s been practising with that thing since the spring. Congratulations!', 'Oh, that was exciting! It was so close at the second post. Next time you’ll have them.', 'Well, somebody has to come in last, and yours was the one that everybody wanted to pick up afterwards. Come again next time, won’t you?'] },
  wood: { n: 'The longest shaving', d: () => 'One board, one plane, and three tries. Whoever takes off the longest shaving in one piece wins.', o: 'Ask about the longest shaving', riv: ['Per Lund', 'Hobb Latch', 'Tobias Crane'], hi: 1, rv: (r, x) => Math.min(3.3, lin(r, .9, 1.8) + x * 1.1), tx: v => `${v.toFixed(1)} metres`,
    how: 'You get a board and a plane, and then you walk. The shaving has to come off in one piece. Where the wood is dark you press harder, and where it’s light you let it run. Three tries, and the longest one counts. It sounds easy. That’s what everybody thinks.',
    say: ['Look at that. You could wrap a present in it. I’ll hang it over the door, and it can stay there until somebody makes a longer one.', 'That’s a very nice shaving. Somebody had a longer one, and now they’ll talk about it all evening. You’ll have to listen to it, I’m afraid.', 'It tore in the dark part, didn’t it? It always does. Take a board home and practise, I’ve got plenty.'] },
  glass: { n: 'The largest bubble', d: () => 'One gather of glass and one breath after another. Whoever blows the largest bubble wins, as long as it’s still there at the end.', o: 'Ask about the largest bubble', riv: ['Ivar Holm', 'Ludo Pym', 'Joren Falk'], hi: 1, rv: (r, x) => lin(r, 38, 50) + x * 13, tx: v => `${Math.round(v)} centimetres`,
    how: 'Everybody gets the same amount of glass, and then you blow. It gets bigger, and it gets thinner, and when you see colours on it like on a soap bubble, you’re nearly at the end. You have to stop before it does. If it bursts, only a third of it counts, and you’ve got glass in your hair.',
    say: ['I didn’t dare to move. Did you see the whole window in it, with the sky and everything? My father would have closed the works for the day and taken you to lunch.', 'That was beautiful. The one that won was bigger, but it wasn’t as round as yours. That isn’t what counts, I know. I’m only saying.', 'Oh well. It’s only glass, we’ll melt it again. Next time you’ll know a bit better when to stop.'] },
  mine: { n: 'Knocking for hollows', d: () => 'Somewhere in the wall there’s a hollow place. Whoever finds it with the fewest holes wins.', o: 'Ask about the knocking contest', riv: ['Dilys Pike', 'Isaac Thorne', 'Rolf Tanner'], rv: (r, x) => Math.min(KN9[r] + 1, Math.ceil(KN9[r] * (1.02 - .55 * x))), tx: (v, r) => v > KN9[r] ? 'Didn’t find it' : plur(v, 'hole'),
    how: 'We’ve picked a wall that nobody has touched. You knock, you listen, and when you think that you’ve got it, you drill. Whoever needs the fewest holes wins. You can knock as often as you like, that’s free. It’s only the drills that cost something.',
    say: ['Straight into it! Thorne says that he heard it too, but he always says that. The purse is yours.', 'Not bad at all. Somebody was quicker, that’s all. Give it time, your ears will get there.', 'That wall has beaten better people than us. Have a beer, they’re on the guild today.'] },
  forest: { n: 'Felling to a peg', d: () => 'There’s a peg in the ground and a tree next to it. Whoever puts the tree closest to the peg wins.', o: 'Ask about the felling contest', riv: ['Marit Voll', 'Wilm Holt', 'Per Lund'], rv: (r, x) => lin(r, .5, .18) + (1 - x) * lin(r, 1.0, .5), tx: v => v < .25 ? 'On the peg' : `${v.toFixed(1)} metres off`,
    how: 'Everybody gets a tree that has to come down anyway, and a peg to aim for. You set the notch, you wait for the wind, and you saw. Then we measure. The closest one wins, and there’s no arguing with the tape.',
    say: ['I had to look for the peg. It’s under there somewhere. That was as good as anything I’ve seen out here, and I’ve been here for a long time.', 'A good clean fall. Somebody was closer, by about the length of my arm. Come back for the next one.', 'It went its own way, didn’t it? Nobody was standing there, that’s the main thing. The next tree won’t know about this one.'] },
  garden: { n: 'The flower show', d: d => `Three bowls from your own garden, all in bloom. This time the judges are looking for plants of the ${H.EL[el9(d)].n.toLowerCase()}.`, o: 'Ask about the flower show', riv: ['Sister Agathe', 'Dorcas Finch', 'Folke Aas'], hi: 1, rv: (r, x) => lin(r, 50, 70) + x * 22, tx: v => plur(Math.round(v), 'point'),
    how: () => `You bring three plants that are in bloom, and they go on the long table with everybody else’s. Rare ones count for more, and so do healthy ones, and three different ones are better than three times the same. And there’s a theme! This time it’s the ${H.EL[el9(S.day)].n.toLowerCase()}, so plants of that kind get a few points extra. You get everything back afterwards, of course.`,
    say: ['Did you see the judge? He went back to yours twice! And then he wanted to know what you feed them. I’m so happy for you!', 'They looked lovely next to each other. The judge took a long time over it, and I think that it was very close.', 'I liked yours best, for what it’s worth. But I’m not allowed to be a judge, because I always like all of them.'],
    no: () => bloom().length >= 3 ? null : 'You need three plants in bloom in your garden' },
  delve: { n: 'The treasure hunt', d: () => 'Four little boxes, somewhere in the city, and a riddle in each of them. Whoever is quickest wins.', o: 'Ask about the treasure hunt', riv: ['Brother Osmund', 'Merrin Ash', 'Pip Wick'], rv: (r, x) => lin(r, 3.3, 2.3) + (1 - x) * lin(r, 2.6, 1.9), tx: v => hm(v),
    how: 'I’ve hidden four little boxes in the city, all of them outdoors, on a post with a red ribbon. I’ll give you the first riddle, and it tells you where the first box is. The next one is in the box, and so on. The clock starts when you open this envelope, and it stops at the fourth box. It’s how my father taught me to look for things.',
    say: ['You were so quick! I’d only just sat down. Those riddles took me a whole week, you know. I’ll have to make harder ones.', 'Very good! There was somebody who was a bit quicker. It’s the third one, everybody gets stuck on the third one.', 'You found all four, and that’s what I care about. My father once needed two days for one of these. He said that he’d never seen so much of the city.'],
    no: () => S.hour >= 16 ? 'It’s too late to start now' : null },
  trade: { n: 'The auctioneers’ match', d: () => 'The same lots and the same room for everybody. Whoever gets the most out of it wins.', o: 'Ask about the auctioneers’ match', riv: ['Nettie Marsh', 'Leonie Pagett', 'Rafe Hallet'], hi: 1, rv: (r, x) => lin(r, 60, 76) + x * 20, tx: v => `${Math.round(v)}% of what was in the room`,
    how: 'Everybody gets a turn on the rostrum, with the same lots and the same people in front of them. I know what each of them has in their pocket, because I asked them beforehand. Afterwards I add it up. Whoever has left the least in the room is the winner.',
    say: ['My compliments. There was hardly a coin left in the room. If you ever get tired of making things, I’d have a rostrum for you.', 'Very respectable. Somebody got a little more out of them, but not by much. You were a touch quick with the hammer, if I may say so.', 'They’ve all gone home with money in their pockets, I’m afraid. Watch their hands, not their faces. The hands give it away.'] },
};
export const nameOn = (d = S.day) => { const k = on(d); return k ? K[k].n : ''; };
Object.assign(con, { on: d => !!on(d), n: nameOn, d: d => { const k = on(d); return k ? `${K[k].d(d)} From nine until six, ask ${GUILD[k].name}.` : ''; } });

// ---------- taking part ----------
ASKERS.push(w => { const k = on(); if (!k || GUILD[k].who !== w) return []; const c = ct(), h = S.hour, no = c.h ? 'You’re still looking for the boxes' : c.d === S.day ? 'You’ve already had your turn today' : h < 9 || h >= 18 ? 'Today, from nine until six' : K[k].no?.() || null; return [{ t: K[k].o, note: no || 'Today', off: !!no, fn: () => intro(k) }]; });
function intro(k) { const A = GUILD[k], T = K[k]; say(A.who, typeof T.how === 'function' ? T.how() : T.how, [{ t: 'Take part', fn: () => enter(k) }, { t: 'Something else', fn: () => G.talkTo(A.who) }, bye('Maybe later')]); }
const begin = () => { ct().d = S.day; S.stat.contests = (S.stat.contests || 0) + 1; G.save(); };
export const own9 = {}; // contests that somebody else looks after (foodguild.js): own9[guild](o, begin, finish)
export async function enter(k) {
  const r = lvl(k), T = K[k], o = { r, title: T.n, sub: `The Guild of ${GUILD[k].s}`, onCancel: () => homeTo(k) };
  if (k === 'smith') return G.pick('Which piece goes on the block?', 'piece', armsIn(S.items).filter(mine9), async it => { G.close(); const M = await import('./craft_trial.js'); begin(); G.stage(() => new M.Strike({ ...o, it, name: T.n, blows: 6, sway: r / 6, w: clamp(.135 - .012 * r + .10 * (it.q - .7), .06, .16), onDone: q => { const n = q.n ?? 0; finish(k, n); } }), 'smithy'); }, 'It will be as good as new afterwards, whatever happens.');
  if (own9[k]) return own9[k](o, begin, finish); if (k === 'garden') return choose(o);
  if (k === 'delve') return hunt();
  const pets = k === 'clock' ? [...(S.pets || [])] : [], go = async it => { begin(); const M = await import('./craft_contest.js');
    if (k === 'clock') { const R = RNG(S.day * 71 + 3), D = ['cat', 'beetle', 'tortoise', 'mouse', 'hound', 'owl'].filter(d => d !== it?.design), C = [{ cu: .65, zn: .35 }, { fe: 1 }, { ag: 1 }, { cu: .9, sn: .1 }], a = Math.floor(R() * 6), kk = [lin(r, .36, .80), lin(r, .24, .62), lin(r, .12, .46)].sort(() => R() - .5); return G.stage(() => new M.Race({ ...o, it, rivals: T.riv.map((n, i) => ({ n, d: D[(a + i * 2) % D.length], k: kk[i], c: C[(a + i) % 4] })), onDone: q => finish(k, q.t, q.order) }), 'clocks'); }
    if (k === 'wood') return G.stage(() => new M.Shave({ ...o, wd: 'pine', onDone: q => finish(k, q.v) }), 'joinery');
    return G.stage(() => new M.Bubble({ ...o, onDone: q => finish(k, q.v) }), 'glassworks'); };
  if (k === 'clock' && pets.length) return G.choose('Which animal is going to run?', pets, it => { G.close(); go(it); });
  if (!NEW5.includes(k)) return go(null);
  begin(); scene(k, r, o.sub, (ok, q) => finish(k, k === 'mine' ? (ok ? KN9[r] - q.left : KN9[r] + 1) : k === 'forest' ? q.err : (q.share || 0) * 100), T.n);
}
const BY = ['First place', 'Second place', 'Third place', 'Fourth place'];
// v: how well you did. order: the names in order, if the scene has already decided that
function finish(k, v, order, A9) {
  const c = ct(), A = GUILD[k], T = K[k], r = lvl(k), L = order ? order.map(n => ({ n, me: n === 'You', v: '' })) : A9 || [{ n: 'You', me: 1, v }, ...others(k)].sort((a, b) => (T.hi ? b.v - a.v : a.v - b.v) || (a.me ? -1 : 1)), p = L.findIndex(q => q.me), purse = Math.min(3000, Math.round((90 + S.rep.renown * 7) / 10) * 10), won = Math.round(purse * [1, .5, .25, 0][p]);
  if (order) L[p].v = v; if (won) earn(won); S.rep.renown += [6, 3, 1, 0][p]; const h = homeOf(A.who); if (h) mood(h, [3, 2, 1, .5][p]); warm(A.who, [6, 4, 3, 2][p]); const first = !p && !c.w[k]; gain(XP.favour * (first ? 3 : [1.6, 1.2, 1, .6][p])); if (!p) c.w[k] = (c.w[k] || 0) + 1; if (typeof v === 'number') { const b = c.b[k]; c.b[k] = b === undefined ? v : T.hi ? Math.max(b, v) : Math.min(b, v); } c.last = { k, p, d: S.day };
  (S.log ||= []).push(`Day ${S.day}. ${['Won', 'Came second in', 'Came third in', 'Came last in'][p]} a contest of the ${A.s}: ${T.n.toLowerCase()}.`); changed('stock'); changed('own'); G.save();
  const list = () => { sfx(p < 1 ? 'done' : p < 3 ? 'coins' : 'page', 12); panel(T.n, BY[p], el('div', '', el('div', 'rows', L.map((q, i) => el('div', 'row' + (q.me ? ' me' : ''), el('div', '', el('b', '', `${i + 1}. ${q.me ? 'You' : q.n}`)), el('span', 'v', q.v === '' ? '' : T.tx(q.v, r)), el('span')))), el('p', 'note', won ? `You win ${crowns(won)}.${first ? ` And your ribbon is pinned to the banner of the ${A.s} in the Guild Hall.` : ''}` : 'No prize this time, but a lot of people saw you.'), el('div', 'acts', btn('Done', () => close(), { pri: 1, key: 'E', code: 'KeyE' }))), { size: 'small' }); };
  return Promise.resolve(homeTo(k)).then(() => later(() => say(A.who, T.say[!p ? 0 : p < 3 ? 1 : 2], [{ t: 'Look at the list', fn: () => { G.close(); list(); } }])));
}
// How the other three did: one good, one middling, one not so good, and always the same ones on the same day
function others(k) { const T = K[k], r = lvl(k), R = RNG(S.day * 613 + KEYS.indexOf(k) * 17), o = [0, 1, 2].sort(() => R() - .5); return T.riv.map((n, i) => ({ n, v: T.rv(r, (o[i] + R()) / 3) })); }

// ---------- the flower show ----------
const care = p => p.n > 0 ? clamp((p.c || 0) / p.n / .85) : .8, worth = (p, e) => [0, 16, 20, 24, 27][H.PLANT[p.k].t] * (.72 + .28 * care(p)) * (p.d ? .85 : 1) + (H.PLANT[p.k].e === e ? 5 : 0);
function choose(o) {
  const e = el9(S.day), pick = new Set(), L = bloom(); P.sheet('Three bowls for the show', `The theme: plants of the ${H.EL[e].n.toLowerCase()}`, draw => [el('p', 'note', 'Choose three plants. They will be back in your garden this evening.'), P.grid(...L.map(i => { const p = H.plot(i), Q = H.PLANT[p.k], c = P.kit.cell(picPlant(p.k, 1), Q.n, `${H.EL[Q.e].n}, ${H.TN[Q.t].toLowerCase()}${p.d ? ', full of weeds' : care(p) > .9 ? ', very healthy' : ''}`, null, () => { if (pick.has(i)) pick.delete(i); else if (pick.size < 3) pick.add(i); sfx('leaf'); draw(); }, pick.has(i) ? 'on' : ''); return c; })), el('div', 'acts', btn(`Take ${pick.size === 3 ? 'them' : `${pick.size} of 3`} to the show`, async () => {
    if (pick.size < 3) return; G.close(); begin(); const mine = [...pick].map(i => H.plot(i)), pts = mine.reduce((a, p) => a + worth(p, e), 0) + (new Set(mine.map(p => p.k)).size - 1) * 2, R = RNG(S.day * 17 + 5), KS = Object.keys(H.PLANT).filter(k => H.PLANT[k].t <= Math.min(3, 1 + Math.ceil(o.r / 2))), riv = others('garden').map(q => ({ ...q, L: [0, 1, 2].map(() => ({ k: KS[Math.floor(R() * KS.length)], g: 1 })) })), A = [riv[0], { n: 'You', me: 1, L: mine.map(p => ({ k: p.k, g: 1 })) }, riv[1], riv[2]]; let res = null; const M = await import('./craft_contest.js');
    G.stage(() => new M.Show({ ...o, A, judge: t => { A[1].v = pts + 10 * t; res = [...A].sort((a, b) => b.v - a.v || (a.me ? -1 : 1)); return A.indexOf(res[0]); }, onDone: () => finish('garden', A[1].v, null, res) }), 'guildhall');
  }, { pri: 1, off: pick.size < 3 }))], { size: 'mid' });
}

// ---------- the treasure hunt ----------
// x, z: where the box stands, ry: which way it looks. t: the riddle. w: the part of town, which somebody lets slip after a while
export const BOX = [
  { x: 2.6, z: -74.6, ry: 0, t: 'It has four faces and no mouth, and you can still hear it all over the city.', w: 'on Guild Row' },
  { x: 63.1, z: 53.2, ry: 0, t: 'Look for the man who made kings what they are. He’s been lying down for quite a while now.', w: 'by the chapel' },
  { x: -25.2, z: -146.2, ry: 0, t: 'It’s made of rings, and nobody can wear them. It stands in a garden and looks up at the sky.', w: 'up at the palace' },
  { x: 37.0, z: -123.6, ry: PI, t: 'Stand here and you’re higher than all the chimneys. There’s a railing, so that you don’t join them.', w: 'up at the palace' },
  { x: -101.0, z: -9.0, ry: 0, t: 'Everybody who comes back up puts a stone on it. It has been growing for two hundred years.', w: 'by the mine' },
  { x: -26.6, z: 86.4, ry: 0, t: 'People used to wait here for a boat that only came at night. Now only the boards are waiting.', w: 'down at the harbour' },
  { x: -48.4, z: 79.4, ry: 0, t: 'It’s round, it’s near the water, and people went in dirty and came out clean.', w: 'down at the harbour' },
  { x: 48.6, z: 75.0, ry: 0, t: 'It’s up all night, it blinks at everybody, and it doesn’t like fog.', w: 'at the end of the harbour' },
  { x: -9.2, z: -28.6, ry: 0, t: 'It’s a fountain, but you won’t get your feet wet in it.', w: 'behind the Market Square' },
  { x: 11.0, z: 7.0, ry: 0, t: 'Everybody reads it, and nobody takes it home. It knows what’s going to happen next week.', w: 'on the Market Square' },
];
const now = () => S.day * 24 + S.hour, box9 = () => { const h = S.ct?.h; return h ? BOX[h.L[h.i]] : null; };
function hunt() {
  const c = ct(), R = RNG(S.day * 91 + 7), L = BOX.map((_, i) => i).sort(() => R() - .5), P9 = []; for (const i of L) { if (P9.length < 4 && !P9.some(j => BOX[j].w === BOX[i].w)) P9.push(i); } begin(); c.h = { t0: now(), at: now(), i: 0, L: P9, pin: S.q.pin || null }; Follow.pick({ src: 'contest', t: K.delve.n, at: 'riddle', id: 'hunt' }); paper(); G.save();
}
const NTH = ['The first riddle', 'The second riddle', 'The third riddle', 'The last riddle'];
function paper() { const h = S.ct.h; sfx('page'); panel(NTH[h.i], K.delve.n, el('div', '', el('p', 'big', `“${box9().t}”`), el('p', 'note', 'Look for a little box on a post, with a red ribbon on it. The riddle stays at the top of your screen.'), el('div', 'acts', btn('Off you go', () => close(), { pri: 1, key: 'E', code: 'KeyE' }))), { size: 'small' }); }
function unpin(h) { if (S.q.pin?.src === 'contest') { if (h.pin) S.q.pin = h.pin; else delete S.q.pin; } }
export function open() {
  const c = ct(), h = c.h; if (!h) return; G.city.unspot('hunt'); sfx('lid'); h.i++; h.at = now(); if (h.i < h.L.length) { place(); G.save(); return later(paper, 350); }
  const t = now() - h.t0; unpin(h); delete c.h; place(); toast(`That was the last box. It took you ${hm(t)}.`, 'good', 5000); later(() => finish('delve', t), 900);
}
let box = null, key = '';
function model() {
  const b = new Builder(), g = new THREE.Group(); b.cyl('wood', 0, 0, 0, .035, .045, 1.0, 10, { c: [.42, .30, .2] }); b.box('wood', 0, 1.0, 0, .30, .20, .22, { c: [.74, .52, .33] }); b.box('wood', 0, 1.2, 0, .34, .03, .26, { c: [.40, .27, .17] }); b.box('brass', 0, 1.09, .112, .05, .05, .012, {});
  b.box('cloth', 0, .995, .1135, .045, .235, .004, { c: [.85, .05, .05] }); b.box('cloth', 0, 1.231, 0, .045, .004, .262, { c: [.85, .05, .05] }); b.box('cloth', 0, .995, -.1135, .045, .235, .004, { c: [.85, .05, .05] }); for (const s of [-1, 1]) b.geo('cloth', new THREE.TorusGeometry(.05, .014, 6, 18).scale(1.3, .8, 1), s * .065, 1.262, 0, { c: [.85, .05, .05] }); b.build(g, {}); return g;
}
export function place() {
  const q = box9(), C = G.city, k = q ? S.ct.h.i + ':' + S.ct.h.L[S.ct.h.i] : ''; if (!C) return; if (k === key && (!q || box?.parent)) return; key = k; box?.removeFromParent(); C.unspot('hunt'); if (!q) { box = null; return; }
  box = model(); const y = C.groundAt(q.x, q.z); box.position.set(q.x, y, q.z); box.rotation.y = q.ry; C.scene.add(box); C.spot('hunt', V3(q.x, y + 1.1, q.z), 2.2, 'Open the little box');
}
export function tick() { if (S.ct?.h) { if (Math.floor(S.ct.h.t0 / 24) !== S.day) return stopHunt(); place(); } else if (key) place(); }
function stopHunt() { const c = ct(), h = c.h; if (!h) return; unpin(h); delete c.h; place(); }

export function morning(L) { const c = S.ct; if (c?.h && Math.floor(c.h.t0 / 24) !== S.day) { stopHunt(); L.push('The treasure hunt is over, and Philippa Orme has brought the boxes back in. There will be another one.'); } }
export function active() {
  const c = S.ct, h = c?.h, o = []; if (h) { const w = now() - h.at; o.push({ id: 'hunt', t: `${K.delve.n}, box ${h.i + 1} of 4`, s: `“${box9().t}”${w > 1.3 ? ` Somebody saw people looking for it ${box9().w}.` : ''}`, at: 'riddle' }); } const k = on(); if (k && !h && c?.d !== S.day && S.hour < 18) o.push({ id: 'contest', t: K[k].n, s: `Today, from nine until six. Ask ${GUILD[k].name} at ${GUILD[k].at}.`, at: GUILD[k].who }); return o;
}
export const wins = k => S.ct?.w?.[k] || 0;
export const bind = g => { G = g; };