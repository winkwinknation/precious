// "The long table": the last story of the kitchen, the farm and the brewhouse. It needs all three of the long ones (bigtales.js), and it ends with a table on Market Square where everybody sits down.
// The table comes back every fourth week. S.tl9.f: sat the day you first sat down there
import { THREE, V3, PI, input, look } from './core.js';
import { light } from './tex.js';
import { S, changed } from './state.js';
import { Builder } from './world.js';
import { CAST, CROWD, GUESTS, Person, short } from './people.js';
import { ground, OFF9 } from './city.js';
import { shipIn } from './ship.js';
import { say, bye } from './story.js';
import { put, FLAME } from './props.js';
import * as Room from './room.js';
import { rod, lathe } from './indoors.js';
import { food } from './hearth.js';
import { cask } from './brewroom.js';
import { served, freeDish } from './dishkit.js';
import { extra as townExtra } from './townlife.js';
import * as F from './food.js';
import { modal, toast, close } from './ui.js';
import { sfx } from './audio.js';



import { TAU, lerp, smooth } from './core.js';
import { mat } from './tex.js';
import { grid } from './props.js';
import * as Props from './props.js';
import { prem9 } from './state.js';
import { TALK2 } from './folk.js';
import { ASKERS, topic } from './story.js';
import { OUT } from './hours.js';
import { rankOf } from './guilds.js';
import { ROOMS } from './rooms.js';
import { BREWHOUSE } from './brewroom.js';
import { STILLROOM } from './poroom.js';
import { INN } from './tavernroom.js';
import { W2 } from './indoors.js';
import * as B from './brew.js';
import * as Po from './potion.js';
import * as Fm from './farm.js';
import * as Tv from './tavern.js';
import * as P from './panels.js';
import { el, btn } from './ui.js';


import { rankAny, earn, tw as cityTw } from './state.js';
import { FIRST } from './story.js';
import { warm } from './folk.js';
import { mood, homeOf } from './repute.js';
import { gain, XP } from './skills.js';
import { extra as looks } from './lookat.js';
import { DISH } from './foodstuff.js';
import * as Ls from './livestock.js';
import { crowns } from './ui.js';
// ---- foodtales.js
const $foodtales = (() => {
// Stories about cooking, brewing, potions and the farm. Here is what makes them go on, and the small ones: one after the other, with a few days between them.
// The long ones are in bigtales.js, and the last one, for all three together, is in longtable.js. All of them are kept in T.
// State: S.tl9 = { r: { id: { k: step, a: parts done, w: wait until this day } }, d: { id: day it was over }, l: [[day, words for the morning]], n: day when the next small one may begin, g: the same for the long ones, f: what was decided }



















let G = null; const bind = g => { G = g; };
const st = () => { const t = S.tl9 ||= {}; t.r ||= {}; t.d ||= {}; t.l ||= []; t.f ||= {}; return t; };
const point = () => { cityTw().sp = (cityTw().sp || 0) + 1; };

// ---------- how a story goes on ----------
// T[id] = { t: title, gate(), hint: words for the morning, p: [steps], end(), later: [days, words], small: 1 }
// A step is one of these. All of them can have s: what the ledger says, at: where to go, go(): when it begins, id: a name for it
//   { who, q, say: [...], opts: [{ t, say, fn }] }     somebody tells you something. A line is a text, or { somebody else: text }
//   { who, q, need: {...} or [...], w, no, pay, say }  somebody wants something from you
//   { in: room, p: [x, y, z], label, t, x: [...] }     something to look at
//   { ok: () => bool }                                 something that you do elsewhere
//   { wait: days, m: words for the morning }
//   { of: [steps], s }                                 several of the first two kinds, in any order
const T = {};
const cur = id => T[id].p[st().r[id].k];
const met = k => !!S?.folk?.[k]?.met;
const run = id => !!S?.tl9?.r?.[id], done = id => !!S?.tl9?.d?.[id], at = (id, n) => run(id) && T[id].p[S.tl9.r[id].k]?.id === n && !S.tl9.r[id].w;
function start(id) { st().r[id] = { k: 0 }; enter(id); }
function enter(id) { const r = st().r[id], p = cur(id); if (!p) return finish(id); r.a = 0; delete r.w; if (p.wait) r.w = S.day + p.wait; p.go?.(); changed('own'); G.save(); }
function next(id) { const r = st().r[id]; if (!r) return; sfx('quest'); if (!cur(id).wait) gain(XP.favour * .4); r.k++; enter(id); }
function finish(id) { const t = st(), q = T[id]; delete t.r[id]; t.d[id] = S.day; if (q.small) t.n = S.day + 3; else t.g = S.day + 2; q.end?.(); if (q.later) t.l.push([S.day + q.later[0], q.later[1]]); gain(XP.favour); S.rep.renown += q.small ? 2 : 6; changed('own'); G.save(); }

// ---------- what somebody wants from you ----------
// d: a dish, i: something from the larder, b: a drink (a barrel, or bot: one bottle or mug), p: a potion, f: from the barn. n: how many, q: how good
const kinds = n => [].concat(n.b), dishes = n => [F.home(), F.basket()].flatMap(t => t.c.filter(c => c.r === n.d && c.q >= (n.q || 0) - .004).map(c => [t, c]));
const casks = n => (S.bw?.c || []).filter(c => kinds(n).includes(c.k) && c.q >= (n.q || 0) - .004 && c.n >= (n.bot ? .1 : 1)), flasks = n => n.bot ? (S.bw?.b || []).filter(c => kinds(n).includes(c.k) && c.q >= (n.q || 0) - .004 && c.n > 0) : [];
const have = n => Array.isArray(n) ? n.every(q => have(q)) : (n.d ? dishes(n).reduce((a, [, c]) => a + c.n, 0) : n.i ? Math.floor(F.have(F.home(), n.i) + F.have(F.basket(), n.i)) : n.b ? n.bot ? (flasks(n).length || casks(n).length ? n.n || 1 : 0) : casks(n).reduce((a, c) => a + Math.floor(c.n), 0) : n.p ? Po.total(n.p) : n.f ? Fm.count(n.f) : n.cow ? Ls.left('byre') : 0) >= (n.n || 1);
function use(n) { // takes it away, and says what it was worth
  if (Array.isArray(n)) return n.reduce((a, q) => a + use(q), 0); let m = n.n || 1, v = 0; const K = F.foodK();
  if (n.d) for (const [t, c] of dishes(n).sort((a, b) => a[1].q - b[1].q)) { const k = Math.min(m, c.n); if (k > 0) { v += k * DISH[n.d].v * K * (.35 + .8 * c.q); F.lose(t, c, k); m -= k; } }
  if (n.i) for (const t of [F.home(), F.basket()]) { const k = Math.min(m, Math.floor(F.have(t, n.i))); if (k > 0) { F.take(t, n.i, k); m -= k; v += k * 3 * K; } }
  if (n.b) { if (n.bot) { const f = flasks(n)[0], c = f || casks(n)[0]; v = B.worth(c.k, c.q, c.r || 0); B.pour(c, !!f); } else for (const c of [...casks(n)].sort((a, b) => a.q - b.q)) { const k = Math.min(m, Math.floor(c.n)); if (k > 0) { v += k * B.MUGS * B.worth(c.k, c.q, c.r); c.n -= k; m -= k; if (c.n <= 0) S.bw.c.splice(S.bw.c.indexOf(c), 1); } } changed('brew'); }
  if (n.p) for (; m > 0; m--) { const b = Po.of(n.p).at(-1); if (!b) break; v += Po.worth(b); Po.draw(b); }
  if (n.f) { v = m * Fm.worth(n.f); Fm.take(n.f, m); }
  changed('own'); return v;
}

// ---------- talking ----------
const lines = (who, L) => (typeof L === 'function' ? L() : L).flatMap(q => typeof q === 'string' ? [[who, q]] : Object.entries(q).flatMap(([w, t]) => [].concat(t).map(x => [w, x])));
function talk(who, L, end, on) { const A = lines(who, L); let i = 0; const go = () => { const [w, t] = A[i++], last = i === A.length; say(w, t, [{ t: last && !on ? 'Goodbye' : 'Go on', fn: () => last ? (G.close(), end?.()) : go() }]); }; go(); }
const parts = (p, r) => p.of ? p.of.map((q, i) => [q, i]).filter(([, i]) => !((r.a || 0) & 1 << i)) : [[p, -1]];
function over(id, i, p) { p.fn?.(); if (i < 0) return next(id); const r = st().r[id]; r.a = (r.a || 0) | 1 << i; if (r.a === (1 << cur(id).of.length) - 1) return next(id); sfx('good'); gain(XP.favour * .15); changed('own'); G.save(); }
function speak(id, p, i) {
  const end = () => over(id, i, p); if (!p.opts) return talk(p.who, p.say, end); const L = lines(p.who, p.say), [w, t] = L.pop();
  const ask = () => say(w, t, p.opts.map(o => ({ t: o.t, note: o.note, fn: () => { o.fn?.(); talk(p.who, o.say, end); } }))); if (L.length) talk(p.who, L.map(([a, b]) => ({ [a]: b })), ask, 1); else ask();
}
function give(id, p, i) { const v = use(p.need); warm(p.who, 9); const h = homeOf(p.who); if (h) mood(h, 1); if (p.pay) { const c = Math.max(20, Math.round(v * p.pay)); const q = p.fn; p = { ...p, fn: () => { q?.(); earn(c); sfx('coins', 5); toast(`${crowns(c)} from ${CAST[p.who].n}.`, 'good', 5000); } }; } speak(id, p, i); }
const asks = w => {
  if (!S?.tl9 || !w || typeof w !== 'string') return []; const o = [];
  for (const id in st().r) { const r = S.tl9.r[id], c = T[id] && cur(id); if (!c || r.w || c.wait) continue; for (const [p, i] of parts(c, r)) { if (p.who !== w || p.when && !p.when()) continue; const ok = !p.need || have(p.need); o.push({ t: ok ? typeof p.q === 'function' ? p.q() : p.q : p.q9 || 'Ask again what’s needed', note: p.need ? p.w : 'New', fn: () => ok ? p.need ? give(id, p, i) : speak(id, p, i) : say(w, p.no, [{ t: 'Something else', fn: () => G.talkTo(w) }, bye()]) }); } }
  return o;
}; ASKERS.push(asks); FIRST.push(asks);

// ---------- places, and what happens by itself ----------
looks.push(place => { if (!S?.tl9) return []; const o = []; for (const id in S.tl9.r) { const r = S.tl9.r[id], p = T[id] && cur(id); if (p?.in === place && !r.w && (!p.when || p.when())) o.push({ id: 'f9:' + id, p: p.p, r: p.r || 2.4, label: p.label, prop: p.prop }); } return o; });
function room(id) { if (!id.startsWith?.('f9:')) return false; const k = id.slice(3), p = run(k) && cur(k); if (!p?.in) return false; sfx('page'); if (p.use) { p.use(() => next(k)); return true; } P.note(p.t, typeof p.x === 'function' ? p.x() : p.x, () => { p.fn?.(); next(k); }, p.btn || 'Go on'); return true; }
let T0 = 0; function tick(dt) { if ((T0 += dt) < .7 || !S?.tl9) return; T0 = 0; for (const id in S.tl9.r) { const r = S.tl9.r[id], p = T[id] && cur(id); if (p?.ok && !r.w && p.ok()) { p.fn?.(); next(id); } } }
function active() { if (!S?.tl9) return []; const o = []; for (const id in S.tl9.r) { const r = S.tl9.r[id], c = T[id] && cur(id); if (!c || r.w || c.wait) continue; const L = parts(c, r), p = L[0]?.[0] || c, s = typeof c.s === 'function' ? c.s(r) : c.s || p.s || ''; o.push({ id: 'f9:' + id, t: T[id].t, s: p.need && !c.of ? `${s} Needed: ${p.w[0].toLowerCase()}${p.w.slice(1)}.` : s, at: c.at || p.at || p.who || p.in, got: p.need && !c.of && have(p.need) ? 'all' : 0, to: p.who }); } return o; }

const cooks = () => F.cooks() && (S.ck?.n || 0) >= 3, ready = () => cooks() || B.own() || Fm.own();
function morning(L) {
  if (!ready() && !S.tl9) return; const t = st(); for (const q of t.l.filter(q => q[0] <= S.day)) L.push(q[1]); t.l = t.l.filter(q => q[0] > S.day);
  for (const id of Object.keys(t.r)) { const r = t.r[id], p = T[id] && cur(id); if (r.w && S.day >= r.w) { const m = typeof p.m === 'function' ? p.m() : p.m; if (m) L.push(m); r.k++; enter(id); } }
  if (S.day >= (t.g ||= S.day + 1)) { const id = Object.keys(T).find(k => !T[k].small && !t.r[k] && !t.d[k] && T[k].gate()); if (id) { t.g = S.day + 3; start(id); L.push(T[id].hint); } }
  if (S.day >= (t.n ||= S.day + 2) && !Object.keys(t.r).some(k => T[k]?.small)) { const Q = Object.keys(T).filter(k => T[k].small && !t.d[k] && T[k].gate()), id = Q[S.day % 3] || Q[0]; if (id) { start(id); L.push(T[id].hint); } }
}

// ---------- the small ones ----------
const kd = (...L) => L.every(r => F.knows(r)) && cooks(), kb = k => B.own() && B.knows(k), kp = k => Po.own() && Po.knows(k), small = (id, o) => { T[id] = { small: 1, ...o }; };
small('shift', { t: 'Lunch for the early shift', gate: () => kd('pasty'), hint: 'Bram Tolliver has sent word from the mine. “Nothing has happened. But the whole shift is in a bad mood, and they won’t tell you why unless you ask.”', p: [
  { who: 'bram', q: 'Ask about the bad mood', s: 'Ask Bram Tolliver what’s wrong with the early shift.', say: ['The lunch basket went down the shaft this morning. The rope was fine, the handle wasn’t. It was twenty years old, that handle.', 'Nobody was standing under it. But there are six people down there now who’ve had nothing since five o’clock, and they’ve stopped singing. I don’t like it when they stop singing.', 'Could you make them some pasties? You can hold them by the crust with dirty hands, and then you throw the crust away.'] },
  { who: 'bram', q: 'Bring the pasties', need: { d: 'pasty', n: 6 }, w: 'Six miner’s pasties', s: 'The early shift has lost its lunch.', no: 'Six pasties. They don’t have to be pretty. Nobody’s going to look at them for long.', pay: 1.6, say: ['They’re still warm! Quick, into the cage with them, and this time I’m going down with the basket myself.', 'Do you hear that? That’s the second verse already.'] }], later: [2, 'The miners have nailed the old basket handle over the gate of the mine. Somebody has painted a sentence under it: “It held for twenty years, and then it was lunchtime.”'] });
small('shortest', { t: 'The shortest day', gate: () => kd('bread') && met('josse'), hint: 'Josse Bellwether was at your door this morning with a tin box under his arm. He waited for a while, and then he went on to his lamps.', p: [
  { who: 'josse', q: 'Ask about the tin box', s: 'Ask Josse Bellwether about his tin box.', fn: () => F.learn('saffronbun'), say: ['My mother baked saffron buns on the shortest day of the year. They were as yellow as a lamp. She said that you need one more on that day.', 'I found her recipe last night, in the tin with the spare wicks. I can’t bake. I can’t even read it, because she wrote it very small, to save ink.', 'Would you have a go? It doesn’t have to be the shortest day. At my age you don’t wait for things like that.'] },
  { who: 'josse', q: 'Bring the saffron buns', need: { d: 'saffronbun', n: 4 }, w: 'Four saffron buns', s: 'Josse Bellwether would like to taste his mother’s saffron buns again.', no: 'Saffron buns, four of them. You’ll need saffron. Alban Grice keeps it in the smallest drawer that he has.', pay: 1.2, say: ['That’s the colour! And a raisin in the middle. She always said that the raisin is the match.', 'I’ll take one round with me tonight, and I’ll eat it under the last lamp. The other three are for people who have a dark corner in front of their door.'] }], later: [1, 'Three people in Tinker’s Lane found a yellow bun on their window sill this morning. Nobody knows where they came from. Josse Bellwether says that he hasn’t seen anything.'] });
small('regent', { t: 'The pie that was never served', gate: () => kd('bread') && rankAny() >= 2 && (S.ck.n || 0) >= 25, hint: 'Philippa Orme has sent you a card from the museum. “The glass over the old menu has broken, and something has turned up behind it. Bring an apron.”', p: [
  { who: 'philippa', q: 'Ask what was behind the menu', s: 'Philippa Orme has found something behind an old menu in the museum.', fn: () => F.learn('regentpie'), say: ['We’ve had the menu of the last great dinner at the palace on the wall for years. Yesterday the glass broke, and there was a second sheet behind it.', 'It’s the recipe for the Regent’s pie, and the cook wrote it down himself! Under it, it says: “If anybody finds this, I’m in Halm, and I’m not coming back. It was the cat.”', 'The council is coming to look at the new cases, and I’d promised them something special before I knew what it would be. Would you bake that pie for them?'] },
  { who: 'philippa', q: 'Bring the Regent’s pie', need: { d: 'regentpie', n: 2, q: .5 }, w: 'Two portions of the Regent’s pie, judged 50 or better', s: 'Philippa Orme has promised the council a pie that nobody has eaten for eighty years.', no: 'The Regent’s pie. I know that it’s difficult. If it were easy, somebody would have eaten it in the last eighty years.', pay: 2, say: ['Look at that crust! It’s so even that I’d like to put a number on it.', 'I’m keeping one slice back for the museum. No, not for a case. For me, when they’ve all gone home.'] }], later: [1, 'The Caldmere Courier writes: “Eighty years late, the Regent’s pie has been served. The council asked for more. There was a second slice, but it couldn’t be found. The keeper of the museum says that it was the cat.”'] });
small('voice', { t: 'The first night', gate: () => kp('honeyv'), hint: 'Ottoline Vane has written to you on the back of a playbill. “Come at once. And please don’t ask my leading man anything, because he can’t answer.”', p: [
  { who: 'ottoline', q: 'Ask about the leading man', s: 'Ottoline Vane needs help before the first night.', say: ['My leading man has lost his voice! He opens his mouth, and it sounds like a door that needs oil. And tomorrow is the first night!', 'He’s tried onions, he’s tried hot stones, and he’s tried not talking, which was the hardest for him. People say that you know a drink that brings a voice back. Could you make him one?'] },
  { who: 'ottoline', q: 'Give her the honey voice', need: { p: 'honeyv' }, w: 'A bottle of honey voice', s: 'The leading man at the playhouse has lost his voice.', no: 'It should make his voice as smooth as honey. If it only makes him croak a little less, I’ll have to play the prince myself, and I’m too old for that sword.', pay: 1.8, say: ['He’s had it. Listen! That’s him, up there on the stage. He’s only reading out what to do if there’s a fire, and I’ve got goose pimples.', 'If I gave it to the whole company, would they all sound like that? No. That would be dreadful. Who would the audience listen to?'] }], later: [2, 'There were nineteen curtain calls at the playhouse last night. The leading man thanked everybody. It took him three quarters of an hour, and people stayed for it.'] });
small('snowday', { t: 'Snow for the ward', gate: () => kp('snow'), hint: 'Sister Agathe has asked whether you’ve got a moment today. “It’s nothing medical. Two children have fallen out.”', p: [
  { who: 'agathe', q: 'Ask about the two children', s: 'Ask Sister Agathe about the two children on the ward.', say: ['There’s a girl on the ward who came in on a ship from Tamar. She’s nearly well again. The boy in the next bed has been telling her about snow for a week, and she’s never seen any.', 'He says that it falls from the sky, that it doesn’t make a sound, and that you can build a man out of it. She thinks he’s making fun of her. They’ve stopped speaking.', 'I’d take her up to the mountains if I could. But I’ve heard that you can make a potion that lets it snow in a room. Could you bring me one?'] },
  { who: 'agathe', q: 'Give her the winter in a glass', need: { p: 'snow' }, w: 'A bottle of winter in a glass', s: 'A girl on the ward has never seen snow, and doesn’t believe in it.', no: 'A little snow, if you can. It doesn’t have to lie for long. It only has to fall.', pay: 1.3, say: ['It’s snowing on the ward. It’s snowing on my linen! I ought to say something about that, and I’m not going to.', 'She’s standing on her bed and catching it with her hands. And the boy’s lying there with his arms folded, and he says “You see?” to everybody.'] }], later: [1, 'There’s a very small snowman on the window sill of the infirmary, on the inside. Sister Agathe has put a bowl under it.'] });
small('lodger', { t: 'Somebody is eating the library', gate: () => kp('squeak'), hint: 'Barnaby from the library has left you a book on your step. One corner of it is missing, and there’s a slip of paper inside: “This is the ninth.”', p: [
  { who: 'barnaby', q: 'Ask about the corners', s: 'Ask Barnaby about the book with the missing corner.', say: ['Somebody’s eating the library. It only happens at night, only on the bottom shelves, and only at the corners. I put out some cheese, and it wasn’t touched. I think it’s a mouse, and I think it only wants books.', 'I don’t want to harm it. I’d just like to talk to it. But when I kneel down and say something, it goes quiet, and then I’m a man who talks to a skirting board.'] },
  { who: 'barnaby', q: 'Give him the mouse whisper', need: { p: 'squeak' }, w: 'A bottle of mouse whisper', s: 'Barnaby would like to have a word with a mouse.', no: 'I’ve read everything that we have about mice. It’s a lot, and none of it was written by one. I’d need something that lets me speak to her.', pay: 1.4, say: ['Your health! ... Oh. Is that me? How high that is! Excuse me, madam? Yes, I can wait.', 'She says that she isn’t eating the books. She’s building a nest, and it’s the glue that she wants. She doesn’t think much of the stories.', 'We’ve come to an agreement. She gets the almanacs from before the flood. Nobody has asked for those in sixty years.'] }], later: [1, 'There’s a new sign in the library, on the bottom of the last shelf. It’s two inches above the floor, and very small. It says “Reserved”.'] });
small('thirst', { t: 'Thirst', gate: () => kb('gingerb') && !!S.own.glass, hint: 'Something is standing on your doorstep: a vase from the glassworks. It has two bottoms and no opening. The label says “Please come and see me. Astrid Dorrit.”', p: [
  { who: 'astrid', q: 'Ask about the vase', s: 'Ask Astrid Dorrit about the vase with two bottoms.', say: ['We drink eleven jugs of water a day at the furnace, because it’s so hot. And yesterday one of the blowers had a beer with his lunch. After that he made this. It’s very well made.', 'So there’s no more beer. But if I only give them water, they’ll look at me like dogs in the rain. Could you brew something that tastes strong, but has no alcohol in it?'] },
  { who: 'astrid', q: 'Bring the ginger beer', need: { b: 'gingerb', n: 1 }, w: 'A barrel of ginger beer', s: 'The glassblowers need something to drink that isn’t beer and isn’t water.', no: 'Ginger beer would be the thing. A whole barrel, they’re thirsty people.', pay: 1.6, say: ['Ooh, that goes up your nose! That’s exactly what they need. Nobody falls asleep after that.', 'You can keep the vase, by the way. I’ve heard that two bottoms are lucky. I heard it from him, but still.'] }], later: [2, 'The barrel from the glassworks is back, and it’s empty. Somebody has burnt a word into the lid with a hot iron: “Again.”'] });
small('plate', { t: 'The empty plate', gate: () => kd('crabcake') && met('kester'), hint: 'Kester Doyle didn’t shout this morning when he sold his fish. People on the quay noticed.', p: [
  { who: 'kester', q: 'Ask why he’s so quiet', s: 'Kester Doyle is quiet today. Ask him about it.', say: ['It’s seven years this week. My brother, you know about that. We lay a plate for him at home every year, and everybody tells a story about him. It isn’t as sad as it sounds.', 'Mum always made crab cakes for it, because he could eat nine of them. But her hands aren’t good any more. I can catch a crab, but what I do to it after that is a crime.'] },
  { who: 'kester', q: 'Bring the crab cakes', need: { d: 'crabcake', n: 4 }, w: 'Four crab cakes', s: 'Kester Doyle’s family lays a plate for his brother, and there’s nobody to make the crab cakes.', no: 'Four would be enough. One each, and one for the plate.', pay: 1, say: ['They smell right. They smell exactly right. I’m not going to cry, I’ve got fish to sell.', 'Nobody touches the one on his plate. And in the morning it’s gone, because of the gulls. We never shut that window. That was his idea, when we were small.'], fn: () => F.pocket('crab', 2) }], later: [1, 'Kester Doyle left a bucket in front of your door before sunrise. It has a lid on it with a stone on top, and a note: “From Mum. She says that they were like hers, and she’s never said that to anybody.”'] });
small('hearts', { t: 'Eight hearts', gate: () => kd('gingerbread'), hint: 'Nettie Marsh is standing at her barrow with a bag of icing sugar and nothing to put it on.', p: [
  { who: 'nettie', q: 'Ask what the icing sugar is for', s: 'Nettie Marsh has icing sugar, and nothing to put it on.', say: ['It’s for gingerbread hearts, with names on them. The baker who made them for me has moved to Halm, and he’s taken the tin with him. And I’ve got eight orders!', 'There’s one man who’s been here twice already. He wants one that says “Sorry”, and I don’t think that he can wait much longer.', 'I’ll do the writing. I’ve got a very good hand with sugar. I only need something to write on.'] },
  { who: 'nettie', q: 'Bring the gingerbread', need: { d: 'gingerbread', n: 8 }, w: 'Eight pieces of gingerbread', s: 'Nettie Marsh has eight orders for gingerbread hearts.', no: 'Eight of them. And if one breaks, it doesn’t matter. There’s always somebody who needs a broken one.', pay: 1.7, say: ['Eight! And they’re all the same size. The other ones always had one fat side, and people fought over it.', 'I’m doing “Sorry” first. In extra large letters, so that you can read it from across the street.'] }], later: [1, 'A man and a woman walked through the Commons last night, and they were sharing a gingerbread heart. The half in his hand said “Sor”. They looked very happy.'] });
small('dry', { t: 'A dark glass', gate: () => kb('rootb'), hint: 'Roz has asked you to look in at the Drowned Lantern. “It’s not for me. It’s for the corner by the fire. And don’t make a fuss about it.”', p: [
  { who: 'thorne', q: 'Ask him how he is', s: 'Isaac Thorne is sitting in his corner at the Drowned Lantern. Ask him how he is.', say: ['Keep your voice down. I haven’t had a drink for nineteen days.', 'I don’t miss the drink itself. I miss having a glass in front of me. If you sit in here without one, everybody asks if you’re ill. And if it’s milk, they ask twice.', 'Can you make something that looks like a dark beer, with a proper head on it, and is nothing of the kind? Roz would pour it for me and not say a word. She offered.'] },
  { who: 'thorne', q: 'Tell him that there’s root beer', need: { b: 'rootb', n: 1 }, w: 'A barrel of root beer', s: 'Isaac Thorne would like something that looks like a dark beer and isn’t one.', no: 'Dark, with foam on it. A barrel would last me for a while. I’m not in a hurry. Well, I am, but only in the evenings.', pay: 1.3, say: ['Look at that. As black as a boot. Nobody’s going to ask me anything.', '... It’s good, too. Well. It’ll be twenty days tomorrow.'] }], later: [21, 'Isaac Thorne is still sitting in his corner at the Drowned Lantern every evening, with a dark glass in front of him. Roz has started to make a small chalk mark behind the bar for each day. There are forty of them now.'] });
small('parcel', { t: 'Three jars for Sarn', gate: () => kd('jam'), hint: 'Hesper Quill has left a wooden box in front of your workshop. It’s empty, there’s straw in it, and it’s got three round holes, side by side.', p: [
  { who: 'hesper', q: 'Ask about the wooden box', s: 'Hesper Quill has left you a box with three round holes. Ask her about it.', say: ['My sister lives in Sarn, and she’s written to me. It’s a long letter, and there’s only one thing in it: they don’t have any decent jam over there.', 'A cake wouldn’t survive four weeks at sea. A pie would, but you wouldn’t want to open the parcel.', 'Three jars of jam would be just right. Could you make them for me?'] },
  { who: 'hesper', q: 'Bring the three jars', need: { d: 'jam', n: 3 }, w: 'Three jars of jam', s: 'Hesper Quill wants to send her sister something that survives four weeks at sea.', no: 'Three jars of jam. Any fruit. She’d complain about all of them.', pay: 1.8, say: ['Good colour, and there’s no water on top. If it were gold, I’d stamp it.', 'I’ll wrap them in the thick paper that keeps the light out. In two months she’ll write back that the second one was better than the third.'] }], later: [9, 'Hesper Quill has had a letter from her sister in Sarn. It only says “More.” Hesper has put it up on the wall next to her scales, and says that it’s the nicest letter she’s ever had from her.'] });
small('lime', { t: 'The old lime tree', gate: () => kp('green9'), hint: 'Bettany Reeve’s flower cart wasn’t in its place this morning. It’s been standing behind the chapel since sunrise, next to the old lime tree.', p: [
  { who: 'bettany', q: 'Ask about the lime tree', s: 'Ask Bettany Reeve about the old lime tree behind the chapel.', say: ['That tree’s older than the chapel. And this year there’s one branch with leaves on it, one! I’ve talked to it, I’ve dug good earth in, and I’ve even sung to it.', 'The council wants to cut it down next week. They say that it’s a danger. It’s never done anything to anybody!'] },
  { who: 'bettany', q: 'Give her the green water', need: { p: 'green9' }, w: 'A bottle of green water', s: 'The old lime tree behind the chapel is dying.', no: 'People say that you make a water that plants drink like children drink lemonade. That’s what it needs.', pay: 1.3, say: ['All of it, right down at the roots. There. Now we’ll see. I’m not going to look every five minutes.', '... I’m going to look every ten minutes.'] }], later: [2, 'The lime tree behind the chapel is green, every single branch of it, and it happened overnight. Mr Pell from the council stood in front of it for a long time with a sheet of paper in his hand. Then he folded the paper up very small.'] });
small('breakfast', { t: 'A secret breakfast', gate: () => cooks(), hint: 'Pip Wick has asked you three times since yesterday how hot a pan has to be. He says that it’s for a friend.', p: [
  { who: 'wick', q: 'Ask who the friend is', s: 'Pip Wick wants to know how hot a pan has to be. Ask him why.', say: ['All right, but you mustn’t tell anybody. You know the lady in Lantern Street, the one who knew my mum? It’s her birthday tomorrow, and I’m going to make her pancakes!', 'I’ve practised it in my head. I need three eggs, and milk, and two cups of flour, and some honey. I’ve already got a pan. It’s from the harbour, but I’ve washed it.'] },
  { who: 'wick', q: 'Give him what he needs', need: [{ i: 'egg', n: 3 }, { i: 'milk', n: 1 }, { i: 'flour', n: 2 }, { i: 'honey', n: 1 }], w: 'Three eggs, milk, two cups of flour and honey', s: 'Pip Wick wants to make pancakes for somebody.', no: 'Three eggs, and milk, and two cups of flour, and honey! I’d buy it myself, but then Dorcas would ask, and I can’t lie to Dorcas.', say: ['One, two, three. Three eggs! Do I put the shells in as well?', '... I knew that. I only wanted to see if you know it.'] }], later: [1, 'Pip Wick was at your door before sunrise. There were nine pancakes. One of them is on the ceiling, and the cat got one. The lady in Lantern Street ate the other seven, and then she told him about his mum for two hours.'] });
small('kettle', { t: 'Eight bowls', gate: () => kd('vegsoup'), hint: 'There was no smoke over the Commons Hall this morning. Tamsin Reeve is standing in front of the door, and she’s counting people.', p: [
  { who: 'tamsin', q: 'Ask why there’s no smoke', s: 'Ask Tamsin Reeve what’s going on at the Commons Hall.', say: ['The stove’s given up. The smith is coming the day after tomorrow. But there are eight people in there tonight who were counting on something hot.', 'I’m not asking for charity. There’s some money in the box. I’m asking you because you’re the only one I know with a pot that’s big enough.'] },
  { who: 'tamsin', q: 'Bring the soup', need: { d: 'vegsoup', n: 8 }, w: 'Eight bowls of vegetable soup', s: 'The stove in the Commons Hall has given up, and eight people were counting on something hot.', no: 'Vegetable soup, eight bowls. Whatever you’ve got in the house. Nobody here is going to ask what’s in it.', pay: 1, say: ['That’s eight bowls, and a ninth if I pour carefully. And I always pour carefully.', 'They asked me what you’d like for it. I said that you’d like your pot back. So they’ve washed it. Three times.'], fn: () => mood('commons', 2) }], later: [2, 'The stove in the Commons Hall is working again. Somebody has scratched a line into the new iron, down where you can’t see it: “In between there was soup.”'] });
small('oncemore', { t: 'What colour it is', gate: () => kp('cat'), hint: 'Perpetua has asked you to come by. “There’s something that I’d like to look at, and I need somebody who can keep quiet for five minutes.”', p: [
  { who: 'perpetua', q: 'Ask what she’d like to look at', s: 'Perpetua would like to look at something once more.', say: ['I’ve got a stone at home that I haven’t seen for six years. I know where it is, and I know every edge of it with my thumb. But I don’t know its colour any more. I’ve told everybody that it’s green.', 'My second husband gave it to me. He wasn’t a man of many words, so I’ve always thought that he was trying to tell me something with that stone.', 'Adela Kroll used to make a potion for the lamplighter, so that he could see in the dark. My eyes are mostly dark now. So I thought that it might work for me, too.'] },
  { who: 'perpetua', q: 'Give her the cat’s eyes', need: { p: 'cat' }, w: 'A bottle of cat’s eyes', s: 'Perpetua doesn’t know the colour of her stone any more.', no: 'It was for seeing in the dark, and there were glowcaps in it. The whole staircase smelled of wet leaves when she made it.', pay: 1, say: ['Oh! It’s like when somebody draws a curtain. You’ve got a stain on your sleeve. So that’s what you look like! I’d imagined you with a bigger nose.', '... It’s blue. All these years I’ve said that it’s green, and it’s blue. It’s like the sea on the day when we met. You silly man, why didn’t you say something?', 'It’s going again. That’s all right. I’ve got it now.'] }], later: [1, 'Perpetua is wearing a ring today that nobody has ever seen on her. When people ask what kind of green that is, she laughs.'] });
small('vintage', { t: 'No label', gate: () => B.own() && ['elderw', 'plumw', 'berrym', 'wine', 'white'].some(k => B.knows(k)) && rankAny() >= 1, hint: 'Lucian Gaunt told the whole auction house last night that nobody in this town can pour him a wine that he doesn’t know.', p: [
  { who: 'gaunt', q: 'Ask whether that’s true, about the wine', s: 'Lucian Gaunt says that he knows every wine there is.', say: ['I can tell you the hill, the year, and what the farmer had for lunch. It’s a gift. Nobody in this town can pour me a wine that I don’t know.', 'You’re smiling. Then bring me something without a label! If I can’t name it, I’ll pay you what the best bottle in my cellar is worth.'] },
  { who: 'gaunt', q: 'Pour him a glass of your own', need: { b: ['elderw', 'plumw', 'berrym', 'wine', 'white'], bot: 1 }, w: 'Any wine or mead that you’ve made yourself', s: 'Lucian Gaunt has promised a good price for a wine that he can’t name.', no: 'I’m waiting. I’ve rinsed my mouth, and I’ve had nothing but bread since noon.', pay: 60, say: ['Ah. Yes. A slope that faces south. Chalk, old vines, and a dry summer. That’s a Varno, from the year of the two comets. There are four bottles left of it in the whole world.', '... What do you mean, you made it yourself? In a barrel? In the harbour?', 'Here’s your money. And if anybody asks you, it was a Varno.'] }], later: [2, 'There’s a wine on the list at the auction house that nobody has ever heard of: “Harbour slope, unknown year, very rare.” Lucian Gaunt won’t say where he got it.'] });
small('deepcut', { t: 'Nine days of rain', gate: () => kd('beefstew') && !!S.folk?.berit?.met, hint: 'It has rained in the forest for nine days. Berit Skog has sent a boy with a message from Low Alder: “They’re all well. They’re just very wet, and they’re not talking to each other any more.”', p: [
  { who: 'berit', q: 'Ask about the crew in the forest', s: 'Berit Skog’s crew has been in the rain for nine days. Ask her about it.', say: ['Six of my people are up in the woods, and their fire won’t burn. They’re living on bread that you could build a wall with.', 'I could call them back. But then they’d say that the rain has won, and nobody here wants to be the one who says that. A pot of beef stew would keep them going.'] },
  { who: 'berit', q: 'Bring the beef stew', need: { d: 'beefstew', n: 6 }, w: 'Six portions of beef stew', s: 'Six people are sitting in the rain in the forest, with a fire that won’t burn.', no: 'Beef stew, for six. And if you put in more potatoes than usual, nobody up there will write to the Courier about it.', pay: 1.6, say: ['You have to wrap the pot in straw, then it stays hot until the evening. My grandmother carried soup up there like that.', '... You’ve already done it. Good. Then I’ve got nothing to say.'] }], later: [2, 'The cart from the forest has brought your pot back. There’s a new wooden spoon in it, carved out of birch, and it says “More potatoes” on the handle.'] });
small('cask', { t: 'A cask needs a name', gate: () => ['strong', 'porter', 'stout', 'oatst', 'smoke'].some(k => kb(k)), hint: 'Soraya Venn has had an empty place chalked out on the deck of the Heron. It’s round, and it’s as big as a barrel.', p: [
  { who: 'soraya', q: 'Ask about the empty place', s: 'Ask Soraya Venn about the empty place on the deck of the Heron.', say: ['It’s for a cask. I’m sailing north soon, and up there the crew stands on deck all night, with ice on their gloves. In the morning they get a mug of something dark, and it has to be good.', 'I’ve got one rule. No cask comes on board without a name. When it has a name, the crew looks after it, and nobody helps himself to it at night.'] },
  { who: 'soraya', q: 'Bring a barrel of dark beer', need: { b: ['strong', 'porter', 'stout', 'oatst', 'smoke'], n: 1 }, w: 'A barrel of strong or dark beer', s: 'The Heron is going north, and the crew needs something dark for the mornings.', no: 'Something dark, something strong, or both. A whole barrel. The sea will shake it, so don’t bring me anything that’s easily offended.', pay: 1.7, say: ['That’s a good one. It smells of a kitchen in winter. Now, what’s it called?'], opts: [
    { t: 'Patience', say: ['Patience. My first mate could use some of that. We’ll give it to him in a mug.'], fn: () => { st().f.cask = 'Patience'; } }, { t: 'Grumble', say: ['Grumble! Good. Then at least one of us is allowed to.'], fn: () => { st().f.cask = 'Grumble'; } }, { t: 'Aunt Hedda', say: ['Every ship should have an aunt on board. They’ll behave themselves. And they’ll say thank you.'], fn: () => { st().f.cask = 'Aunt Hedda'; } }] },
  { wait: 6, m: () => `The Heron is back from the north. “${st().f.cask || 'Patience'}” stands empty on the quay, and the whole crew has signed the lid. Under the names it says: “We’d go again.”` }] });
small('countess', { t: 'Countess', gate: () => Fm.own() && Ls.space('byre') > 0 && met('gudrun') /* the byre is built */, hint: 'Gudrun Thwaite has asked you how much grass you’ve got. She said that it was a general question.', p: [
  { who: 'gudrun', q: 'Ask why she wants to know about the grass', s: 'Gudrun Thwaite wants to know how much grass you’ve got. Ask her why.', say: ['I’ve got a cow called Countess, up at my brother’s place. She walked at the front of the herd for fifteen summers, with the bell round her neck, and all the others just followed her.', 'Now my brother says that she hardly gives any milk, and eats enough for two. He’s a practical man. I’m practical as well, I sell cheese. But I’m not THAT practical.', 'You’ve got grass. She only needs a corner of it.'] },
  { who: 'gudrun', q: 'Take Countess in', q9: 'Talk about Countess', when: () => 1, need: { cow: 1 }, w: 'A free place in your byre', s: 'Gudrun Thwaite is looking for a place for an old cow with a bell.', no: 'There’s no room in your byre at the moment. It doesn’t matter, she’s not in a hurry. She’s never been in a hurry in her life.', say: ['She’ll want to go through the gate first. Let her. She thinks that it’s her job, and she’s right.', 'Here’s her bell. When you can’t hear it any more in the evening, that means that everybody’s home.'], fn: () => { Ls.make('cow', 0, { n: 'Countess', a: 40, q: .62, m: .8, g: .2, s: 1, old: 1 }); changed('farm'); } }], later: [2, 'Your cows went out to the meadow in single file this morning. Nobody taught them that. Countess was at the front.'] });
small('table', { t: 'The first of everything', gate: () => Fm.own() && ['pumpkin', 'potato', 'carrot'].every(k => (S.fm.ch?.[k] || 0) > 0), hint: 'Osmund has carried a long table out of the chapel this morning, and scrubbed it. Then he carried it back in. There’s nothing on it.', p: [
  { who: 'osmund', q: 'Ask about the long table', s: 'Ask Osmund about the table in the chapel.', say: ['We used to have a table at the front of the chapel, with the first of everything that had grown. Nobody has brought anything for nine years. I’ve put the table out every time anyway.', 'It’s not for anybody in heaven, if that’s what you’re wondering. It’s for people to look at. When you’ve been hungry once, you like to see a full table.', 'And on Sunday, everybody takes something home. That’s the best part of it.'] },
  { who: 'osmund', q: 'Bring the first of everything', need: [{ f: 'pumpkin', n: 5 }, { f: 'potato', n: 40 }, { f: 'carrot', n: 40 }], w: 'Five pumpkins, forty potatoes and forty carrots from your barn', s: 'There’s an empty table in the chapel.', no: 'Pumpkins look good, you can see them from the last row. Potatoes and carrots, too. Whatever comes out of your own ground.', say: ['Put the pumpkins at the front. Yes, like that. ... You know, I’ve given a sermon about this table every year. This year I don’t think I’ll need to say much.', 'I can’t pay you for it. But everybody in here will know whose field it came from.'], fn: () => { S.rep.renown += 6; } }], later: [3, 'On Sunday the chapel was full to the last row, and afterwards everybody walked home with something under their arm. One old man carried a pumpkin through the whole town, and he showed it to everybody he met.'] });
return { bind, st, point, T, met, at, done, run, start, next, have, use, talk, room, tick, active, morning };
})();
const { T, st, at, done, point } = $foodtales;
const { run, met, next, bind: bind9, room: room$bigtales, tick: tick9, morning: morning9, active: active$bigtales } = $foodtales;
// ---- bigtales.js
const $bigtales = (() => {
// The three long stories: "Eleven ounces" (the farm), "The ninth" (the brewhouse) and "The half card" (your inn). What makes them go on is in foodtales.js.
// S.tl9.f: lark 1 the seed from the tin, 2 it's yours for good; told Posy knows who kept it; page Alban has seen the farm book; letter which sentence Tobit wrote; ten you have seen the lamp answer; ear you can cook by ear




























let G = null; const bind = g => { G = g; bind9(g); };

const pick = (...L) => L[S.day % L.length], strips = () => [...(S.fm?.f || []), ...(S.fm?.g || [])].filter(Boolean), gold = (t, ms = 9000) => toast(t, 'good', ms);

// ---------- Eleven ounces ----------
const eleven = () => (S.fm?.ch?.lark || 0) > 0;
T.seed = {
  t: 'Eleven ounces', gate: () => Fm.own() && met('alban') && (S.fm.h || 0) >= 6 && (S.fm.ch?.wheat || 0) > 0,
  hint: 'There was a note from Alban Grice in your bag of flour. “When it suits you, and when the shop is empty. Please don’t say anything to Gudrun. It’s nothing bad. At least I don’t think that it is.”',
  p: [
    { who: 'alban', q: 'Ask about his note', s: 'Alban Grice wants to tell you something, and Gudrun isn’t supposed to hear it.', fn: () => { st().f.lark = 1; }, say: [
      'Thank you for coming. Wait a moment. ... No, she’s out at the back. Do you see the tea tin up there, behind the others? The one with “Not for sale” on it?',
      'There’s no tea in it. There are eleven ounces of wheat in there. I put them in on the last day of the Hunger Winter, and I haven’t opened it since.',
      'You know that I weighed out the flour that winter. And that on the last day eleven people got two ounces instead of three. I’ve always said that I was short. That isn’t true. I had eleven ounces left. I’d put them in my pocket.',
      'It was lark wheat. It used to grow on all the fields out there, with a red beard, and as tall as a man. Old Larkin sold his seed to the city that winter, all of it, so that there would be bread. We put it through the mill. And on the last day I had my hand in the last sack, and I thought: when this is gone, it’s gone for ever.',
      'If I’d put it on the scales, everybody would have had three ounces. I’ve thought about that every day for nine years. I still don’t know if I’m a thief.',
      'Seed doesn’t keep for ever. I don’t even know if it’s still alive. But you’ve got a field. Would you try it?'] },
    { id: 'sow', at: 'farm', s: 'Sow the wheat from Alban Grice’s tin on one strip of your farm. It’s on the list when you sow, and it doesn’t cost you anything.', ok: () => eleven() || strips().some(q => q.k === 'lark') },
    { id: 'grow', at: 'farm', s: 'The lark wheat is in the ground. Give it water, keep the weeds away, and bring it in when it’s ripe.', ok: eleven },
    { who: 'posy', q: 'Ask why she’s staring at your sleeve', s: 'Posy Larkin saw you when you came down the lane with the sheaves, and she dropped a whole basket. Talk to her.', say: [
      'Is that lark wheat? There’s a piece of it on your sleeve, with the red beard still on it. I saw it when you came down the lane, and I dropped all my onions.',
      'My grandad grew it on every field he had. I used to hide in it when I was six, because it was so tall that nobody could see me from the house. He sold all his seed in the Hunger Winter, and I thought that it was gone for ever. Where did you get it?'], opts: [
      { t: 'Tell her who kept it', fn: () => { st().f.told = 1; }, say: ['From Alban? Alban Grice, who counts the raisins? He had it all this time?', 'I’m not going to say anything to him. I wouldn’t know what. I’d only start crying, and then he’d start tidying his tins.'] },
      { t: 'Say that somebody kept it, and doesn’t want to be named', say: ['So somebody kept it. ... Then please tell them that it’s growing in a field again, and that it’s taller than I am.', 'You don’t have to say who it is. I’ll work it out. There aren’t that many people in this town who can keep a secret for nine years.'] }] },
    { who: 'alban', q: 'Show him an ear of the wheat', s: 'Alban Grice doesn’t know yet that the wheat came up.', fn: () => F.learn('larkbread'), say: [
      'Is that the lark wheat? May I? ... Yes. It smells exactly the way I remember it.',
      'So the seed was still alive, after nine years in a tea tin.',
      'Now I’d like to put something right. Eleven people got an ounce too little that day, so each of them should get a small loaf of lark bread. This is how my mother made it: lark flour, salt and nothing else. If your mill isn’t turning, bring me the grain, I’ve still got a hand mill.',
      'When you’ve baked them, come to me first. I know all eleven of them. I’ve always known where they live.'] },
    { who: 'alban', q: 'Put the eleven loaves on the counter', need: { d: 'larkbread', n: 11 }, w: 'Eleven loaves of lark bread', s: 'Grind the lark wheat, in your windmill or with Alban Grice’s hand mill, and bake eleven small loaves.', no: 'Eleven loaves. Only flour and salt, please, nothing else. I want them to taste the way they used to.', say: [
      'Eleven. No, they don’t have to go on the scales. I can see it.',
      'You take these six, and I’ll take the other five. I’ve been putting a little extra in these people’s bags for nine years, and they think that I can’t count. It’s time that I said something.',
      'Just tell them that it’s the missing ounce. They’ll know. People remember that day.'] },
    { s: r => { const L = ['Dorcas Finch', 'Josse Bellwether', 'Perpetua', 'Nettie Marsh', 'Sister Agathe', 'Kester Doyle'].filter((_, i) => !((r.a || 0) & 1 << i)); return `Take the small loaves round. ${L.length > 1 ? 'Still waiting for theirs' : 'Only one is left'}: ${L.join(', ')}.`; }, of: [
      { who: 'dorcas', q: 'Give her the missing ounce', say: ['The missing ounce? ... I’d been baking with bark for eleven weeks. On the last day I got two ounces, and I thought, so that’s it, now there really is nothing left. I didn’t even go home. I sat down on the steps of the Guild Hall.', 'And the next morning the Heron came in. I’ve never told anybody that I gave up one day too early. ... Is that lark wheat? I’d know that crust with my eyes shut.'] },
      { who: 'josse', q: 'Give him the missing ounce', say: ['Two ounces, yes, I remember that. I thought that the scales were wrong. Everybody was so tired by then.', 'Do you know what I did with them? I gave them to the Tanner children, they were standing behind me. I was seventy-two, and I’d had plenty to eat in my life. So he doesn’t owe me anything. But I’ll eat it. Oh yes, I’ll eat it.'] },
      { who: 'perpetua', q: 'Give her the missing ounce', say: ['Two ounces! I complained about it, in front of everybody. I said that I’d write to the council.', 'I had a cupboard full of silver at home, and nothing to put on it. I was so ashamed the next day that I sold it, all of it. ... Would you cut me a slice? A thin one. No. Thicker.'] },
      { who: 'nettie', q: 'Give her the missing ounce', say: ['I didn’t notice, you know. I can’t read a pair of scales. Somebody told me later, and then I was angry for about a year.', 'And then I noticed that there was always a bit too much tea in my bag. I thought that he was sweet on me! Well. Tell him that it’s all right. And that it’s a pity.'] },
      { who: 'agathe', q: 'Give her the missing ounce', say: ['Up here everything went into one pot. So it wasn’t my ounce, it was the ward’s. There were thirty-one people.', 'Nobody died that night. I’ve got it in my book. I’ll go across tomorrow and show him the page. I think he’s been wanting to know that for nine years.'] },
      { who: 'kester', q: 'Give him the missing ounce', say: ['I was only a boy. My brother went to fetch it for all of us, and when he came home he said that he’d eaten some of it on the way. We didn’t speak to him for two days.', 'So that’s what it was. He’d got less, and he didn’t want us to know. ... Nobody could ever have told me that. I’m going to take this home to Mum. Right now.'] }] },
    { who: 'alban', q: 'Ask how it went', s: 'Alban Grice has been to the other five. Ask him how it went.', say: [
      'I went to all of them. I had a sentence ready. I’d learned it by heart, and I never got to the end of it.',
      'One of them laughed. One of them had forgotten all about it. And one old man got angry, and he was right. Then he broke the loaf in two and gave me half of it, because he said that I looked as if I needed it.',
      'And this morning Sister Agathe came over with a page from her book. I had to close the shop for ten minutes. Gudrun told the customers that we were counting the stock.',
      'There’s one person left that I can’t say sorry to, and that’s old Larkin. It was his wheat, and he’s dead now.'] },
    { in: 'farmhouse', p: [-.4, 1.05, .1], r: 2.8, label: 'Open the drawer that’s always been stuck', at: 'farm', s: 'There’s a drawer in the kitchen table of your farmhouse that’s always been stuck. Perhaps the dry weather has helped.', t: 'The farm book', btn: 'Take the page to Posy', x: [
      'It opens now, if you pull at it with both hands. There’s a farm book in it. The writing is large and heavy, and it’s all about the weather, the calves, and what nails cost.',
      'The last page that has been used is from the end of the Hunger Winter.',
      '“Sold the seed. All of it. It’s bread now, and that’s right.”',
      '“Alban Grice kept eleven ounces back. I saw him put them in his pocket. Good. I won’t tell him that I know. He’d only worry.”'] },
    { who: 'posy', q: 'Show her the page', s: 'Show Posy Larkin what her grandfather wrote in his farm book.', say: [
      'That’s his writing! He always pressed so hard that you could read it from the back.',
      'So he knew. He was standing in that queue, and he saw Alban do it. And then he went home and wrote “Good”.',
      'What do we do now? It says that Alban shouldn’t know. But I think Grandad only wrote that because he didn’t want him to worry, and he’s been worrying anyway.'], opts: [
      { t: 'Show it to Alban', fn: () => { st().f.page = 1; }, say: ['Yes. You do it, you found it. I’ll stand outside by the apples and pretend that I’m looking at the apples.'] },
      { t: 'Put it back in the drawer', fn: () => { st().f.page = 0; }, say: ['All right, then it goes back in the drawer, and we won’t tell him. You know it, and I know it, and Grandad knew it. That’s enough.'] }] },
    { who: 'alban', q: () => st().f.page ? 'Show him the page from the farm book' : 'Tell him that you’re going to sow it again', s: 'Go and see Alban Grice once more.', say: () => st().f.page ? [
      'He saw it? He was right there in front of the scales, and he saw it. He said “Thank you, Alban”, and he went home. All these years I’ve thought that he didn’t look at me because he despised me.',
      '“Good.” He wrote “Good”. ... Would you mind if I sat down for a moment? You can lean on the scales. Just this once.'] : [
      'You’re going to sow it again? Every year? ... Then I can take the label off the tin.',
      'You know, for nine years I’ve been waiting for somebody to walk in here and shout at me. And now the whole shop smells of bread. I think I’ll leave the door open today.'] }],
  end() { st().f.lark = 2; point(); gold('From now on you can sow lark wheat whenever you like. It’s worth a good deal more than other wheat. And you have learned enough for one more skill point.'); },
  later: [3, 'There are eleven small loaves in the window of the bakery, and a sign that Dorcas Finch wrote herself: “Lark bread. Only while there’s flour. Please don’t ask for the weight.”'],
};
// a mill for whoever hasn't got one
ASKERS.push(w => { const n = w === 'alban' && S?.tl9?.f?.lark && S.fm?.own && !Fm.lv('mill') ? Math.min(600, Fm.count('lark')) : 0; return n >= 10 ? [{ t: 'Let him grind your lark wheat', note: `${n} cups of it`, fn: () => { const q = S.fm.st.lark?.q ?? .7; Fm.take('lark', n); F.add(F.home(), 'larkf', Math.round(n * 1.2), Math.min(1, q * .8 + .2)); sfx('grind'); changed('larder'); toast(`${Math.round(n * 1.2)} cups of lark flour are in your larder.`, 'good', 5000); say('alban', 'Hold the bag open. ... Do you hear how light it runs? The other kind rattles.', [{ t: 'Something else', fn: () => G.talkTo('alban') }, bye()]); } }] : []; });

// ---------- The ninth ----------
const KNOW = [['marigold', 'Marigold'], ['mint', 'Mint'], ['honey', 'Honey'], ['worm', 'Wormwood'], ['ginger', 'Ginger'], ['lavender', 'Lavender'], ['glowcap', 'Glowcap']];
function whatsIn(ok) { // three drops on a spoon
  const on = new Set(); let miss = 0;
  P.sheet('One drop on a spoon', 'What did Adela Kroll put into this bottle?', draw => [
    el('p', 'note', 'It smells of something orange that has been hanging in the sun for a whole summer. It’s sweet, and it stays on the spoon. And when you think that it’s over, it bites, right at the back of your tongue.'),
    el('div', 'chips', KNOW.map(([k, n]) => btn(n, () => { on.has(k) ? on.delete(k) : on.size < 3 && on.add(k); sfx('click'); draw(); }, { cls: on.has(k) ? 'on' : '' }))),
    el('p', 'note', miss ? ['', 'You mix it in a saucer and hold it next to hers. It isn’t the same. One of the three is wrong, or two.', 'Still not right. Hers is the colour of a lamp behind a curtain. Nothing green goes in there, and nothing that glows.'][Math.min(2, miss)] : `Choose three. ${on.size} of 3 so far.`),
    el('div', 'acts', btn('Mix them', () => { if (['marigold', 'honey', 'ginger'].every(k => on.has(k))) { close(true); sfx('done'); Po.po().sy = 1; Po.learn('hearthw'); ok(); } else { miss++; on.clear(); sfx('squelch'); draw(); } }, { pri: 1, off: on.size < 3 }))], { size: 'small' });
}
const bottled = o => ({ b: 'ninth', bot: 1, q: .5, ...o });
T.ninth = {
  t: 'The ninth', gate: () => B.big() && prem9('herb') && rankOf('brew') > 0 && (S.po.done || Object.keys(S.po.kn || {}).length) > 2,
  hint: 'The wind turned last night, and the old flue in the room under the roof howled like a dog. This morning there’s a brick lying on the floor up there.',
  p: [
    { in: 'stillroom', at: 'brewhouse', p: [-4.74, 1.09, -2.36], r: 2.6, label: 'Look behind the loose brick', s: 'A brick has come out of the left-hand flue, in the room under the roof of your brewhouse.', t: 'Behind the flue', btn: 'Take the bottle', x: [
      'There’s a hole behind it, as big as a loaf of bread. It’s dry in there, and warm, because the smoke from the brewhouse goes past it.',
      'Three round marks are in the dust. Two of them are empty. On the third one stands a small bottle, tied up with green thread.',
      'The label is in Adela Kroll’s handwriting, without a single dot or stroke: “For T. When the spring is cold.”'] },
    { who: 'perpetua', q: 'Ask who T. could be', s: 'The bottle was meant for somebody whose name begins with a T. Dame Perpetua once spent a whole winter washing bottles for Adela Kroll. Perhaps she knows who it is.', say: [
      'T? Read that to me again. ... “When the spring is cold.” Oh, Adela, you old goose.',
      'After my second husband died, I couldn’t stand being at home. So I washed bottles for Adela, for a whole winter. At ten every evening she stopped working, went to the window, and looked across at the lighthouse. She said that she was checking the time. But there’s no clock on the lighthouse.',
      'So I don’t think that the T stands for anybody in the brewhouse. I think it’s Tobit Gull, the lighthouse keeper. Take the bottle to him.'] },
    { who: 'tobit', q: 'Give him the bottle', s: 'Dame Perpetua thinks that the bottle was for the lighthouse keeper.', say: [
      'For T. ... Where did you find that?',
      'Adela left me two bottles before this one. We had two cold springs, and both times there was a bottle on my step in the morning, without a name on it. I drank it, and it warmed me right through. I asked everybody in the harbour who it was from. I never thought of asking upstairs in the brewhouse.',
      'I’ll tell you something, and you can laugh if you like. At ten every evening I cover the lamp twice, only for a second. It was a way of saying good night to the last window on the quay that still had a light in it. And one evening somebody in that window did the same, with a candle. It was Adela.',
      'We did that for six years. In the daytime we said good morning, and we talked about the weather. And then she moved up the coast to her niece.',
      'I still cover the lamp, every evening at ten. And every spring I’ve polished the copper in your brewhouse, because she once said that somebody ought to. ... This bottle is eleven years old. I don’t want to drink it before I know what it is. Could you find out what’s in it?'] },
    { in: 'stillroom', at: 'brewhouse', p: [-.75, 1.15, -2.2], r: 2.4, label: 'Find out what’s in Adela’s bottle', s: 'Take a drop out of Adela’s bottle at the bench in the potion room, and find out what’s in it.', use: ok => whatsIn(ok) },
    { who: 'tobit', q: 'Give him a new bottle', need: { p: 'hearthw' }, w: 'A bottle of something warm', s: 'Make a fresh bottle of Adela’s “something warm”, and take it to Tobit Gull.', no: 'Take your time. I’ve been waiting for eleven years, and I didn’t even know it.', say: [
      'That’s it. That’s exactly how it tasted, and it warms you right through. ... She must have been fond of me, all those years. And I’ve got the strongest lamp on the whole coast, and I didn’t see it.',
      'I ought to write to her. I’ve written something in my logbook every night for thirty years, and it’s always wind and weather. I don’t know how you write anything else. What would you put?'], opts: [
      { t: '“The lamp still blinks at ten.”', fn: () => { st().f.letter = 0; }, say: ['Yes, that’s good. I’ve always written far too much, and then I never sent it.', 'But I can’t send one sentence all by itself. That would look bare. Something should go with it. Ask Matthias what she likes. He’s her brother, he must know something about her.'] },
      { t: '“Somebody has polished the copper.”', fn: () => { st().f.letter = 1; }, say: ['She’ll know who it was. Nobody else polishes the underside.', 'But I can’t send one sentence all by itself. That would look bare. Something should go with it. Ask Matthias what she likes. He’s her brother, he must know something about her.'] },
      { t: '“It’s been a cold spring. For eleven years.”', fn: () => { st().f.letter = 2; }, say: ['That’s weather. I can write that. ... It isn’t weather at all, is it? No. Good.', 'But I can’t send one sentence all by itself. That would look bare. Something should go with it. Ask Matthias what she likes. He’s her brother, he must know something about her.'] }] },
    { who: 'matthias', q: 'Ask what his sister likes', s: 'Tobit Gull has written one sentence to Adela Kroll, and he’d like to send something with it. Ask Matthias what his sister likes.', fn: () => B.learn('ninth'), say: [
      'What she likes? She likes being right.',
      'What does she like? Wait, hand me that box under the chair. Adela tasted every beer that I ever made, and she wrote a mark out of ten on a slip of paper. There are three thousand slips in here, and not one of them has more than an eight on it. I’ve read the numbers a hundred times, but I’ve never turned the slips over.',
      'Read me the last one. It’s from the morning when she left. ... “Eight. It’s good and dark, and it’s lonely. It needs something warm under it.” That was on the back? I’ve been sitting on that for eleven years!',
      'My dark beer, and that stuff of hers with the ginger, in one kettle. We lived in the same house for sixty years, and neither of us ever had that idea. ... Well, don’t just stand there. Go and brew it!'] },
    { who: 'matthias', q: 'Let him taste it', need: bottled(), w: 'A mug of the ninth, judged 50 or better', s: 'Brew the drink that Adela Kroll wrote on the back of a slip of paper, and let Matthias taste it.', no: 'Dark malt, honey, ginger. And take your time with the yeast. She’ll notice if you didn’t.', say: [
      'Hm. ... Hm.',
      'I’m not going to say anything about this. That’s her job. Fill a bottle and give it to Soraya Venn, with the letter. And wrap it up well. My sister reads the wrapping, too.'] },
    { who: 'soraya', q: 'Give her the bottle and the letter', s: 'Soraya Venn’s Heron goes up the coast. Give her the letter for Adela Kroll, and a bottle of the ninth.', need: bottled(), w: 'A bottle of the ninth, judged 50 or better', no: 'For Adela Kroll? I’ll gladly take it. You’ve got the letter, but where’s the bottle?', say: [
      'For Adela Kroll? I know the house. There are cabbages in front of it, in a straight line, and there’s always one missing.',
      'It’ll be there in two days. I’ll stay until she’s read the letter, and then I’ll bring you her answer.'] },
    { wait: 4, m: 'The Heron came in at first light. Somebody got off with one bag and a walking stick, went straight across the quay to your brewhouse, and walked up the stairs without asking anybody.' },
    { id: 'home', who: 'adela', at: 'brewhouse', q: 'Ask whether she got the letter', s: 'Somebody is in the room under the roof of your brewhouse.', say: [
      'I got the letter, yes. There was one sentence in it, and a bottle with it. I drank a glass first, because I was too nervous to open the letter.',
      'You’ve moved the mortar. ... No, leave it. It’s better there. I had it on the wrong side for forty years.',
      'Where’s my brother? Is he downstairs in that chair, pretending to be asleep? ... Give me your arm. These stairs were never this steep.'] },
    { id: 'both', who: 'matthias', q: 'Stay, and listen to the two of them', at: 'brewhouse', s: 'Adela and Matthias Kroll are in the brewhouse, in the same room. That hasn’t happened for eleven years.', say: [
      { adela: 'You’re sitting in the draught.' }, 'I’ve been sitting in the draught for eleven years. You took the key with you.', { adela: 'I left the key with Agathe. You only had to ask for it.' }, 'I don’t ask.',
      { adela: 'No. You don’t. ... Pour me a glass of that. The dark one.' }, 'It isn’t only mine. There’s something of yours in it.', { adela: 'I know what’s in it. Be quiet, I’m tasting.' },
      { adela: '... Give me a piece of paper.' }, 'What does it say? I haven’t got my glasses. What does it SAY?', { adela: 'Nine.' }, 'And why isn’t it a ten?', { adela: 'Because then you’d stop.' }] },
    { id: 'ten', at: 'brewhouse', s: 'Adela Kroll wants to know whether the lamp still blinks at ten. Be on the quay in front of the brewhouse at ten in the evening.', ok: () => !!st().f.ten },
    { who: 'tobit', q: 'Ask how he is', s: 'Go and see Tobit Gull. He looks as if he hadn’t slept, and as if he didn’t mind.', say: [
      'She came over in the morning with a jar of cabbage, because you don’t come with empty hands. We talked about the weather. For three hours.',
      'She’s going back up the coast when the beans are ripe, and then she’s coming here again. She says that my stairs are too steep, and that somebody ought to put up a railing. I’ve already started on it.'] }],
  end() { point(); gold('Adela Kroll is often in the potion room from now on, and she keeps an eye on what you do. And you have learned enough for one more skill point.'); },
  later: [4, 'There’s a slip of paper on the lid of your biggest barrel this morning. “Seven. You were in a hurry.” It’s signed with an A, without a stroke through it.'],
};
townExtra.push(['Adela Kroll', { gives: () => done('ninth') ? [['potent', 1.5], ['yeast', 1]] : [] }]);

// ---------- The half card ----------
const port = () => !!shipIn();
T.card = {
  t: 'The half card', gate: () => prem9('inn') && Tv.stars() > 0 && F.cooks(),
  hint: 'When you wiped the chalkboard in your inn last night, something slipped down behind it. You heard it land on the floor.',
  p: [
    { in: 'myinn', p: [2.62, .12, 1.55], r: 2.4, label: 'Pick up what fell down behind the board', s: 'Something has fallen down behind the chalkboard in your inn.', t: 'Half a card', btn: 'Take it with you', x: [
      'It’s half of a recipe card. Somebody has torn it down the middle, very carefully.',
      '“STEW FOR BAD D...” is at the top, and below it are the beginnings of the lines. “Shin of b...” “Three big on...” “Brown it until you think that it’s too d...”',
      'The last line is almost complete: “Salt: ask N...” On the back there’s only a letter, a W.'] },
    { who: 'roz', q: 'Show her half a card', s: 'Somebody who has poured beer in this town for a long time might know whose card that is.', say: [
      'That’s Nora’s writing. Nora Tull! It was her house, the one that you’ve got now. For twenty-six years.',
      'One night she cooked for a full house, wiped down the tables, and turned the sign round. She never opened again. Nobody knows why. I went over there three times with a cake, and she said that she was tired.',
      'She sews for the playhouse now. She’s up there every day with pins in her mouth. I think she likes the pins, because then nobody asks her anything.'] },
    { who: 'nora', at: 'theatre', q: 'Show her half a card', s: 'Nora Tull used to run your inn. Now she sews costumes at the playhouse.', say: [
      'Where did you find that? ... Behind the board. Yes, I put it there myself. I didn’t want to have to look at it every day.',
      'I don’t cook any more. Please don’t ask me about it. Everybody asked me about it, for a whole winter.',
      'The other half belongs to my son. He tore it himself, when he was nineteen and went to Belmare. So that neither of us could make it without the other, he said. He’s the cook on the Magpie. You can ask him. He talks more than I do.'] },
    { who: 'cook', q: 'Show him half a card', s: 'Nora Tull’s son has the other half of the card. He’s the cook on the Magpie, and he’s on the quay when the ship is in port.', say: [
      'That’s the other half of mine! I’ve got it here, look. I keep it at the back of my cookbook, with the pages about Juno.',
      'You’ve been in the house? What does it look like? ... I haven’t crossed Market Square for six years. I always get as far as the fountain.',
      'I’ll tell you what I did. I’d told the crew about that stew every night since Halm. We came in, all of us, and the house was full. I had one spoon of it, and I stood up and shouted, “Who’s put the sea in this?” Everybody laughed. I laughed. She laughed, too.',
      'When we came back in the spring, the shutters were closed. I wrote to her. She writes back every time, and it’s always about the weather.',
      'Take my half. Put them together. And if it tastes like it used to, don’t tell me, or I’ll have to go and see for myself.'] },
    { who: 'nora', at: 'theatre', q: 'Show her both halves', s: 'You have both halves of the card now. Only the salt is missing. Go back to Nora Tull.', say: [
      'He’s kept it? In his cookbook? ... With the pages about the girl?',
      '“Salt: ask Nora.” And now you’d like to know how much. I can’t tell you.',
      'I’d had a fever, the autumn before. It wasn’t a bad one. But when it was over, coffee was hot water. Roses, smoke, onions, it was all gone. I haven’t tasted anything since then.',
      'I cooked like that for four months. From memory, and from watching people’s faces. Nobody noticed. And then my own boy stood up and shouted. He was right. I must have salted it twice, and I hadn’t tasted it.',
      'I never told him. He would have stayed at home. He would have given up his ship for my pans.'] },
    { who: 'nora', at: 'theatre', q: 'Ask how she cooked without tasting', s: 'Nora Tull cooked for four months without tasting anything. Ask her how she did it.', fn: () => { st().f.ear = 1; F.learn('badstew'); }, say: [
      'By ear. You don’t have to taste an onion, it tells you. First it hisses, then it sings, and when it goes quiet, you have as long as it takes to say your own name.',
      'It’s the same with meat. And a stew that’s done sounds like somebody who’s walking slowly up the stairs. I’d forgotten that I know all that.',
      'Cook it. For the salt, take as much as fits into the hollow of your hand, and then put half of it back. And come and fetch me when it’s done. I’m not promising anything.'] },
    { who: 'nora', at: 'theatre', q: 'Tell her that the stew is ready', need: { d: 'badstew', n: 3, q: .45 }, w: 'Three portions of stew for bad days, judged 45 or better', s: 'Cook Nora Tull’s stew, for three people.', no: 'Three portions, please. I don’t want to come all that way for an empty pot.', say: [
      'Then I’d better take my apron. No, not that one, that belongs to a murderess in the second act.',
      'Tonight? ... All right. Tonight, in the kitchen. Tell him that he only has to come as far as the back door. The rest I’ll do.'] },
    { who: 'cook', q: 'Tell him what she never told him', s: 'Tell Wilmot Tull why the stew was full of sea. He’s on the quay when the Magpie is in port.', say: [
      '... She couldn’t taste it?',
      'She was standing there, and everybody laughed, and she laughed as well, and she couldn’t TASTE it?',
      'Juno! Take the beans off the stove. I’m going ashore.'] },
    { id: 'three', who: 'nora', at: 'myinn', q: 'Sit down with the two of them', s: 'Nora and Wilmot Tull are in the kitchen of your inn.', say: [
      { cook: 'I’m late.' }, 'Six years. The stew’s still warm.', { cook: 'You should have told me.' }, 'You should have tasted it a second time. ... Come here. Hold your ear over the pot. What do you hear?',
      { cook: 'Somebody who’s walking up the stairs.' }, 'Slowly?', { cook: 'Slowly.' }, 'Then it’s done. Taste it, and tell me what it needs. And don’t be polite.', { cook: '... Salt.' }, 'How much?',
      { cook: 'Give me your hand. That much. Can you feel it? That’s how much.' }, 'So that’s what it weighs. ... Well, what are you waiting for? There are three plates on the table.'] }],
  end() { point(); gold('Nora Tull comes to your kitchen on Thursday evenings from now on. You have learned to cook by ear, and that makes everything that you cook a little better. And you have learned enough for one more skill point.', 11000); },
  later: [2, 'There’s a new line on the chalkboard in your inn, and it isn’t in your handwriting: “Thursdays: stew for bad days. Good days are fine, too.”'],
};
townExtra.push(['By ear', { gives: () => S?.tl9?.f?.ear ? [['taste', 1.5]] : [] }]);

// ---------- the two new people ----------
Object.assign(CAST, {
  adela: { hs: 'bun', fx: { 'head-oval': .7, 'cheek-bones-incr': .7, 'nose-scale-vert-incr': .5, 'nose-hump-incr': .4, 'chin-width-decr': .3, 'mouth-angles-up': .2, 'eye-scale-incr': .2 }, smile: .08, n: 'Adela Kroll', role: 'She mixed medicine here for forty years', f: 1, skin: 0, hair: 0xe2ded4, style: 'bun', age: 1, w: .92, out: 'robe', c1: 0x2f4a44, c2: 0x2c2a30, c3: 0xe0d8c4, shawl: 0x7a8a6a, act: 'behind', h: .96, eye: 0x4a6a5a, pitch: .97 },
  nora: { hs: 'bun', fx: { 'head-round': .6, 'cheek-volume-incr': .6, 'nose-volume-incr': .3, 'chin-width-incr': .4, 'neck-double-incr': .4, 'mouth-angles-up': .3 }, smile: .16, n: 'Nora Tull', role: 'She sews the costumes', f: 1, skin: 1, hair: 0x8f8880, style: 'bun', age: .85, w: 1.06, belly: .35, out: 'dress', c1: 0x5a4658, c2: 0x4a3a4a, c3: 0xcabfa8, act: 'fold', h: .99, eye: 0x5a4a3a, pitch: .93 },
});
OUT.adela = [6, 24]; OUT.nora = [8, 23];
const people = (def, f) => { const p = def.people; def.people = function (I) { p?.call(def, I); f(I); }; };
const upHere = () => at('ninth', 'home') || !at('ninth', 'both') && (done('ninth') || at('ninth', 'ten') || run('ninth') && !!st().f.ten) && (S.day % 4 !== 3 || !done('ninth')) && S.hour >= 7 && S.hour < 22.5;
const evening = () => S.day % 7 === 4 && S.hour >= 16 && S.hour < 23, atWork = () => !at('card', 'three') && !(done('card') && evening());
{ // the flue from the kettles downstairs goes up through the corner; there's a hole behind one of the bricks
  const b0 = STILLROOM.build, t0 = STILLROOM.tick, X = -4.74, F = -2.42, H = [1.02, 1.17, .125]; STILLROOM.build = function (b, I) {
    b0.call(STILLROOM, b, I); const c = [.86, .74, .66], bx = (x0, x1, y0, y1, z0, z1) => b.box('brick', (x0 + x1) / 2, y0, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, { c }), L = X - .44, R = X + .44, B = -3.2; bx(L, R, 0, H[0], B, F); bx(L, R, H[1], 2.6, B, F); bx(L, X - H[2], H[0], H[1], B, F); bx(X + H[2], R, H[0], H[1], B, F); bx(X - H[2], X + H[2], H[0], H[1], B, F - .24); W2(b, 'dress', .98, .07, .06, X, .035, F + .02, { c: [.8, .74, .66], r: .01 }); b.solid(X, (B + F) / 2, .92, .82);
    I.brick9 = new THREE.Mesh(new THREE.BoxGeometry(H[2] * 2 - .012, H[1] - H[0] - .012, .1), mat('brick', { rep: [.3, .16], vc: false })); I.scene.add(I.brick9); const g = I.bott9 = new THREE.Group(), gl = new THREE.MeshPhysicalMaterial({ color: 0x3a2410, roughness: .15, transparent: true, opacity: .85 }), th = new THREE.MeshStandardMaterial({ color: 0x1c5a30, roughness: .8 }), y0 = H[0]; for (const [m, r0, r1, h, y] of [[gl, .028, .028, .06, .03], [gl, .010, .028, .018, .069], [gl, .010, .010, .022, .088], [th, .0125, .0125, .008, .084]]) { const q = new THREE.Mesh(new THREE.CylinderGeometry(r0, r1, h, 20), m); q.position.y = y; g.add(q); } g.position.set(X + .05, y0, F - .09); I.scene.add(g); I.br9 = null;
  };
  STILLROOM.tick = function (I, dt) { t0?.call(STILLROOM, I, dt); if (!I.brick9) return; const r = run('ninth'), out = !!r || done('ninth'), k = out ? 1 : 0; if (I.br9 !== k) { I.br9 = k; if (out) { I.brick9.position.set(X + .30, .055, F + .30); I.brick9.rotation.set(0, .5, 0); } else { I.brick9.position.set(X, (H[0] + H[1]) / 2, F - .044); I.brick9.rotation.set(0, 0, 0); } } I.bott9.visible = !!r && r.k === 0; };
}
people(STILLROOM, I => { I.who('adela', 1.15, -1.2, -.5, 'behind', { r: 2.8, lim: 1, when: upHere }); });
people(BREWHOUSE, I => { I.who('adela', 3.62, 3.1, .85, 'behind', { r: 2.4, lim: .8, when: () => at('ninth', 'both') }); });
people(INN, I => { I.who('nora', 5.9, -1.35, PI / 2, 'fold', { r: 2.5, lim: .8, when: () => at('card', 'three') || done('card') && evening() }); I.who('cook', 5.75, -.35, PI / 2 + .35, 'clasp', { r: 2.2, lim: .8, when: () => at('card', 'three') || done('card') && evening() && port() && S.hour >= 19 }); });
// a costume on a hanger: shoulders, a waist, and a skirt or a coat that falls in folds
function costume(b, m, x, y, z, c, o = {}) {
  const H = o.h || 1.15, fl = o.fl || .30, U = 40, V = 14; b.geo(m, grid(U, V, (u, v) => { const a = u * TAU, w = v < .06 ? lerp(.05, .20, v / .06) : v < .4 ? lerp(.20, o.w || .15, smooth(.06, .4, v)) : lerp(o.w || .15, fl, smooth(.4, 1, v)), f = 1 + Math.max(0, v - .35) * .28 * Math.sin(a * (o.n || 9) + v * 2); return [Math.sin(a) * w * f, y - v * H - (v < .06 ? 0 : Math.abs(Math.sin(a)) * .05 * (1 - v)), Math.cos(a) * w * .42 * f + .012 * Math.sin(v * 9), u * 2, v * 2]; }), x, 0, z, { c, ry: PI / 2, ds: 1 });
  for (const s of [-1, 1]) b.geo(m, grid(12, 8, (u, v) => { const a = u * TAU, r = lerp(.062, .05 + (o.sl || 0), v); return [Math.sin(a) * r + s * (.17 + .07 * v), y - .05 - v * .56, Math.cos(a) * r + .03 * Math.sin(v * 3), u, v]; }), x, 0, z, { c: c.map(q => q * .9), ry: PI / 2, ds: 1 });
  if (o.trim) b.geo('gilt', new THREE.TorusGeometry(o.w || .15, .012, 8, 36), x, y - H * .4, z, { rx: PI / 2, s: [.46, 1.03, 1.6] }); rod(b, 'iron', [[x, y + .0, z], [x, y + .07, z], [x, y + .10, z + .02]], .005, { c: [.3, .3, .3] });
}
{ // her corner in the foyer of the playhouse: a table with a coat on it, a candle, and three costumes on a rail
  const D = ROOMS.theatre, b0 = D.build; D.build = function (b, I) {
    b0.call(D, b, I); const x = -5.95, z = 5.55, T = .76; Room.table(b, x, z, .74, 1.4, T, { c: [.62, .42, .26] }); b.solid(x, z, .78, 1.44);
    b.geo('velvet', grid(26, 26, (u, v) => { const X = (u - .5) * .62, Z = (v - .5) * .78, e = Math.min(u, 1 - u, v, 1 - v), over = Math.max(0, X - .282); return [X - over * .9, .004 + Math.min(1, e * 9) * (.020 + .013 * Math.sin(X * 23 + Z * 9) + .010 * Math.sin(Z * 31 - X * 12)) - over * 3.2, Z, u * 1.6, v * 2]; }, { flip: 1 }), x + .10, T, z + .12, { c: [.42, .05, .08], ds: 1 });
    b.cyl('cloth', x - .16, T, z - .5, .045, .05, .045, 16, { c: [.72, .22, .2] }); for (let i = 0; i < 7; i++) rod(b, 'steel', [[x - .16 + Math.cos(i * 2.4) * .026, T + .04, z - .5 + Math.sin(i * 2.4) * .026], [x - .16 + Math.cos(i * 2.4) * .034, T + .075, z - .5 + Math.sin(i * 2.4) * .034]], .0012, {});
    for (let i = 0; i < 5; i++) { const X = x + .02 + i * .058, Z = z - .56 + (i % 2) * .03; b.cyl('wood', X, T, Z, .017, .017, .004, 12, { c: [.7, .5, .3] }); b.cyl('cloth', X, T + .004, Z, .0135, .0135, .036, 12, { c: [[.7, .12, .12], [.12, .24, .6], [.75, .55, .16], [.12, .36, .18], [.8, .78, .72]][i] }); b.cyl('wood', X, T + .04, Z, .017, .017, .004, 12, { c: [.7, .5, .3] }); }
    Props.candle(b, x - .22, T, z - .28, .13); I.lamp(x - .22, T + .17, z - .28, 2.2, { r: 5, day: .8 });
    const X = -6.02, Z = 3.85; for (const s of [-1, 1]) { rod(b, 'wood', [[X, .03, Z + s * .74], [X, 1.72, Z + s * .74]], .018, { c: [.55, .36, .22] }); W2(b, 'wood', .42, .04, .06, X, .02, Z + s * .74, { c: [.55, .36, .22], r: .01 }); } rod(b, 'wood', [[X, 1.7, Z - .80], [X, 1.7, Z + .80]], .014, { c: [.55, .36, .22] }); b.solid(X, Z, .44, 1.6);
    costume(b, 'velvet', X, 1.60, Z - .48, [.06, .10, .32], { h: 1.30, fl: .33, w: .13, trim: 1 }); costume(b, 'velvet', X, 1.60, Z, [.42, .30, .07], { h: 1.0, fl: .25, w: .17, n: 6, sl: .03 }); costume(b, 'velvet', X, 1.60, Z + .48, [.30, .04, .06], { h: 1.36, fl: .30, w: .15, n: 8, sl: .05, trim: 1 });
  };
  people(D, I => { I.who('nora', -5.1, 5.25, 1.15, 'fold', { r: 2.8, lim: 1, when: atWork }); });
}
TALK2.adela = () => {
  const back = TALK2.adela, first = !S.seen.adela9; S.seen.adela9 ||= S.day;
  say('adela', first ? 'So you’re the one with the good handwriting on the jars. I’m Adela Kroll. I had this room before you did.' : pick('Don’t stop working because of me. I like people who go on working.', 'I’ve had a look at your bottles. The tall ones lean to the left. So do I, these days.', 'Your jars are in the wrong order. I’ve left them like that. It’s your order now.', 'I opened the window for a bit. It’s stopped sticking. In forty years I never got it to do that.'), [
    topic('adela', 'Ask how long she’s staying', 'Until the beans are ripe up there. Then my niece needs me, or so she says. And after that I’ll come back. There’s a ship, and I know the captain.', back),
    topic('adela', 'Ask what you could do better', () => pick('You stir too fast. Everybody does. Slowly is right, and even slower is better. It took me twenty years to believe that.', 'Crush the hard things on their own, before the soft ones. If you put everything in at once, the soft ones hide behind the hard ones.', 'Write down what went wrong, every time. Then you won’t do it twice.', 'Write down what went wrong. What went right you’ll remember anyway.'), back),
    ...(done('ninth') ? [topic('adela', 'Ask about Matthias', 'He’s brewed more beer than there is water in the harbour, and he’s never once asked me whether I liked it. He only ever asked why it wasn’t a ten.', back), topic('adela', 'Ask about Tobit', 'We talk about the weather. You wouldn’t believe how much weather there is.', back)] : []), bye()]);
};
TALK2.nora = () => {
  const back = TALK2.nora, first = !S.seen.nora9, inn = G.cur?.def?.id === 'myinn'; S.seen.nora9 ||= S.day;
  say('nora', inn ? pick('Go on, don’t mind me. Your onions are nearly there. ... Now.', 'I only came to listen. The range draws better than it did in my day.', 'There was a hook here for the big ladle. You’ve moved it to the right place. I never got round to it.') : first ? 'Mind the pins. There’s one on that stool, and I don’t know where the other four are.' : pick('This coat has died on that stage two hundred times. It needs a new lining.', 'Ottoline wants a pair of wings by Friday. Real ones, she says. I told her to bring me a goose.', 'If you have to tear a costume, tear it along the seam. I tell them that every night, and nobody listens.'), [
    ...(inn ? [topic('nora', 'Ask how it sounds', () => pick('Good. It’s bubbling from the edge, not from the middle. Then nothing burns.', 'A bit loud. Take it off the heat until you can hear the clock again.', 'It sounds just right. Leave it alone for another five minutes.'), back)] : [topic('nora', 'Ask what she’s sewing', 'A coat for a king. It has to look as if it had cost a fortune, and it has to come off in four seconds, because he’s a beggar after that.', back)]),
    ...(done('card') ? [topic('nora', 'Ask about Wilmot', 'He writes to me from every harbour now, and it isn’t about the weather any more. He writes down what everything tastes like. Pages and pages! I read them at breakfast.', back)] : []), bye()]);
};

// ---------- ten in the evening on the quay ----------
let K = null; const LAMP = [53, 13.9, 80], WIN = [55.92, 3.12, 62.16];
const glowTex = () => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,246,216,1)'); g.addColorStop(.18, 'rgba(255,214,130,.75)'); g.addColorStop(.5, 'rgba(255,170,70,.18)'); g.addColorStop(1, 'rgba(255,150,50,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); };
const lamp9 = () => K?.t || 0;
function blink(dt) {
  const C = G.city, tell = at('ninth', 'ten'), on = G.mode === 'city' && C?.scene && (tell || done('ninth') || run('ninth') && !!st().f.ten), w = C?.w;
  if (!K) {
    if (!on || S.hour < 21.995 || S.hour > 22.12 || S.seen.ten9 === S.day || G.busy || Math.hypot(w.pos.x - 54, w.pos.z - 68) > 42) return; S.seen.ten9 = S.day; const t = glowTex(), m = s => { const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, fog: false })); q.scale.setScalar(s); C.scene.add(q); return q; };
    K = { a: m(8), b: m(1.5), c: m(.32), t: 0, tex: t, L: [], tell }; K.a.position.set(...LAMP); K.b.position.set(...WIN); K.c.position.set(WIN[0], WIN[1], WIN[2] + .02);
    const p = new THREE.Vector3(); C.scene.traverse(q => { if (q.isMesh && q.visible && [].concat(q.material).some(x => x.blending === THREE.AdditiveBlending) && Math.hypot((q.getWorldPosition(p), p.x) - LAMP[0], p.z - LAMP[2]) < 3 && p.y > 9) K.L.push(q); });
  }
  K.t += dt; const t = K.t, dark = (p, q) => t > p && t < q, end = t > 12 || !on, off = dark(3, 3.7) || dark(4.6, 5.3), out = dark(8, 8.7) || dark(9.6, 10.3); K.a.material.opacity = off ? 0 : Math.min(1, t / 1.6); for (const q of K.L) q.visible = !off; for (const q of [K.b, K.c]) q.material.opacity = out ? 0 : Math.min(1, t) * (.9 + .1 * Math.sin(t * 11)); if (t > 3 && !K.s) { K.s = 1; sfx('bell'); }
  if (K.tell && !end) { w.frozen = true; const q = t < 6 ? LAMP : WIN, p = C.camera.position, x = q[0] - p.x, y = q[1] - p.y, z = q[2] - p.z, da = Math.atan2(-x, -z) - w.yaw, k = 1 - Math.exp(-dt * 2.6); w.yaw += Math.atan2(Math.sin(da), Math.cos(da)) * k; w.pitch += (Math.min(1.1, Math.atan2(y, Math.hypot(x, z))) - w.pitch) * k; }
  if (end) { for (const q of [K.a, K.b, K.c]) { q.removeFromParent(); q.material.dispose(); } for (const q of K.L) q.visible = true; K.tex.dispose(); const f = K.tell; K = null; if (on && f) { st().f.ten = S.day; P.note('Ten o’clock', ['The lamp on the lighthouse went dark twice, for a second each time.', 'And upstairs in your brewhouse, somebody took a candle away from the window, twice.', 'Nobody else on the quay looked up.'], null, 'Go home'); } }
}function tick(dt) { if (!S) return; tick9(dt); if (S.tl9) blink(dt); }
function morning(L) { morning9(L); }
void next;
return { bind, room: room$bigtales, active: active$bigtales, lamp9, tick, morning };
})();
const Big = $bigtales;

let G = null; export const bind = g => { G = g; Big.bind(g); };
export const room = id => Big.room(id), active = () => Big.active();

T.long = {
  t: 'The long table', gate: () => done('seed') && done('ninth') && done('card'),
  hint: 'A note from Tamsin Reeve was under your door. “Do you know what day it was on Tuesday? No? Nobody does. That’s what I’d like to talk to you about.”',
  p: [
    { who: 'tamsin', q: 'Ask what day it was on Tuesday', s: 'Tamsin Reeve of the Commons wants to talk to you about a day that everybody has forgotten.', say: [
      'On Tuesday nine years ago, the Heron came in with the grain. That was the end of the Hunger Winter, and nobody has ever said a word about it. There’s no bell for it, and no stone.',
      'I’ve asked around. Everybody thinks that they’re the only one who did something wrong that winter. This one sold a ring, that one hid a potato, and Alban ... well, you know about Alban.',
      'And now there’s lark bread in the bakery, and Nora Tull is cooking again, and people have begun to talk. You did that. So I thought we should all sit down together. One table, right across Market Square, and no speeches.',
      'I’ve got the permission. Mr Pell wrote “no objection”, and underlined it. What I haven’t got is a table.'] },
    { s: r => { const L = ['Anselm Birk in Hollin End, about the tables', 'Josse Bellwether, about the lanterns', 'Roz at the Drowned Lantern, about a big pot', 'Dame Perpetua, about the spoons', 'Soraya Venn, about the bell'].filter((_, i) => !((r.a || 0) & 1 << i)); return `Ask around for the long table. Still to ask: ${L.join('; ')}.`; }, of: [
      { who: 'anselm', q: 'Ask for a table that’s twelve yards long', say: ['Twelve yards? Nobody has a room for that. ... Oh. Outside. For all of them.', 'I’ve got boards that have been drying up there for nine years. I bought them the week after the Heron came in, and I never knew what for. I’ll bring them down on the cart. Trestles, too. And benches, because on a bench there’s always room for one more.'] },
      { who: 'josse', q: 'Ask for lanterns', say: ['I’ve got seven lanterns that still burn properly. I’ll hang them low, so that people can see each other’s faces.', 'And I’m going to put one at the end of the table, where nobody’s sitting. That one’s for the people who died that winter. There are quite a few of them.'] },
      { who: 'roz', q: 'Ask for the big pot', say: ['My mother’s pot? It’s under the stairs. She gave out soup from it every morning that winter. At first there were turnips in it, and later it was mostly hot water. People still came every day, because it was better than sitting at home alone.', 'Nobody has cooked in it since. I’ll scrub it tonight. It’s about time that somebody made a proper soup in it again.'] },
      { who: 'perpetua', q: 'Ask for spoons', say: ['Spoons! I had seventy-two of them, with a crest. I told you what became of those. No, my dear, you can’t have any spoons from me.', 'Tell everybody to bring their own spoon. Some people are going to be nervous, and then it helps to have something to hold on to.'] },
      { who: 'soraya', q: 'Ask for the ship’s bell', say: ['When we came in that morning, I thought that somebody would cheer. There were three hundred people on the quay, and nobody made a sound. They were staring at the ropes, because they were afraid that one of them would break.', 'I’ll bring the ship’s bell, and I’ll ring it once when the food is on the table. I’m not going to say much. ... Well, perhaps one sentence.'] }] },
    { who: 'tamsin', q: 'Bring the food for the long table', need: [{ d: 'larkbread', n: 6 }, { d: 'badstew', n: 6, q: .4 }, { b: 'ninth', n: 1, q: .4 }], w: 'Six loaves of lark bread, six portions of stew for bad days, and a barrel of the ninth', s: 'The tables, the lanterns and the bell are ready. Now something has to go on the table: a bread, a stew and a beer that wouldn’t be there without you.', no: 'Six loaves, six portions of Nora’s stew, and a barrel of the dark one. Everybody’s bringing something, but those three have to be there.', say: [
      'Put it down there. ... No, not there, that’s where the barrel’s going. Oh, it smells good!',
      'Everybody’s coming. I asked forty people, and nobody asked me what it was for. Go home and wash your hands. We’re starting at six, on the square, and you’re sitting in the middle.'] },
    { id: 'eve', at: 'myinn', s: 'The long table is standing on Market Square, in front of the fountain, between six and eleven in the evening. There’s a place for you in the middle.', ok: () => !!st().f.sat }],
  end() { point(); toast('The long table will be back every fourth week, and there’s always a place for you. From now on you do everything a little better in the kitchen, in the fields and in the brewhouse. And you have learned enough for one more skill point.', 'good', 12000); },
  later: [1, 'Somebody has scrubbed Market Square clean. Only one thing has been left there, on the edge of the fountain: a silver spoon with a crest on it, and a piece of paper. “I believe that this is yours, Perpetua. I bought it from a man who had bought it from a man. J. B.”'],
};
townExtra.push(['A place at the long table', { gives: () => S?.tl9?.d?.long ? [['taste', 1], ['green', 1], ['yeast', 1]] : [] }]);

// ---------- the evening ----------
const X = -2.4, Z = 7.7, L = 11.6, H = .775, SEAT = .515, GAP = .92;
const again = (d = S.day) => { const f = S.tl9?.f?.sat; return !!f && !!S.tl9.d.long && d > f && (d - f) % 28 === 0; }, today = () => at('long', 'eve') || !!S.tl9?.f?.sat && S.tl9.f.sat === S.day || again(), open = () => today() && S.hour >= 17.5 && S.hour < 23.2;
const NORTH = () => ['barnaby', 'philippa', 'bram', 'astrid', 'tobit', 'adela', 'matthias', 'nora', shipIn() ? 'cook' : 'anselm', 'roz', 'kester', 'osmund'], SOUTH = ['wick', 'bettany', 'nettie', 'agathe', 'josse', null, null, 'perpetua', 'alban', 'gudrun', 'posy', 'dorcas'], LESS = ['barnaby', 'philippa', 'osmund', 'bettany', 'bram', 'astrid'];
// what they say when you walk past
const PASS = {
  barnaby: 'I’ve brought a fork by mistake. It’s going surprisingly well.', philippa: 'Somebody ought to write all of this down. I’ve decided that it isn’t going to be me, not tonight.', bram: 'The early shift is over by the barrel. They said that a bench is too soft for them.', astrid: 'I wanted to make a glass for everybody, but Roz wouldn’t let me. She says that clay cups don’t break so easily.',
  tobit: 'I’ve left the lamp on. Everybody who’s out there tonight can see where we are.', adela: 'Sit down, you’re letting the stew get cold.', matthias: 'They’re drinking it! I’ve been watching. Nobody has left any.', nora: 'Listen to them! Nobody’s talking about the weather. They’re really talking to each other.', cook: 'I put the salt in, and my mother tasted it. Don’t tell anybody that it took us four attempts.', anselm: 'It doesn’t wobble. I went round three times with a glass of water, and it doesn’t wobble anywhere.', roz: 'Look, my mother’s pot is empty! And this time it’s empty because everybody has had enough to eat.', kester: 'Mum’s over there by the fountain, with Dad’s spoon. She came down the hill for this, on foot.', osmund: 'I was going to say a prayer. Then I saw that they were all holding hands under the table anyway, to keep warm.',
  wick: 'I’ve had three bowls! Nobody’s counting. I asked.', bettany: 'The flowers are only cornflowers. They grow by themselves, between the wheat.', nettie: 'I’m sitting next to Agathe, and she’s told me a joke. I didn’t know that she had any.', agathe: 'Nobody here needs me tonight. Do you know how rare that is?', josse: 'I hung them low, you see? Look at the faces.', perpetua: 'I can’t see a thing, my dear, but I can hear that everybody’s chewing.', alban: 'I haven’t weighed anything all day. It’s a very strange feeling.', gudrun: 'Alban has laughed twice tonight! I’m going to write that on the wall of my cold room.', posy: 'Grandad would have sat right at the end, and pretended that he only came because of the horse.', dorcas: 'I cut the bread thick. If anybody complains, they can come to me.', tamsin: 'Your place is in the middle. No, you can’t stand at the edge. I’ve known you long enough.', soraya: 'I’ve still got half a crew over at the barrel. They’re telling people that it was their idea.',
};
// what's said when you sit down for the first time
const SAID = [
  ['soraya', 'Nine years ago I came in here with four hundred sacks of grain, and nobody cheered. I was a bit offended, to be honest. Now I know that you were thinking of everybody who hadn’t lived to see it. ... That was my sentence. Eat, before it gets cold.'],
  ['josse', 'There’s a lantern at the end there, where nobody’s sitting. That’s for everybody who isn’t here. My Annis would have said that it’s too close to the bread.'],
  ['perpetua', 'Whose spoon is that? Give it to me. ... That’s my crest! That’s one of MY spoons! No, don’t give it back. Who’s got it? Dorcas? Then it’s exactly where it should be.'],
  ['alban', 'I’ve counted the guests twice, just for fun. And nobody has asked me to weigh anything!'],
  ['matthias', 'My sister has had two glasses of my beer, and she hasn’t written down a single mistake.'],
  ['adela', 'I left my paper at home. On purpose.'],
  ['nora', 'Shh, listen. Do you hear how they’re all talking? That’s how I know that the food is good.'],
  ['tamsin', 'That’s that, then. In four weeks, same place? ... I’m not asking you. I’ve already written it on the board.']];
const AFTER = [
  ['josse', 'I’ve hung the lanterns a little lower this time. It’s cosier like that.'], ['dorcas', 'Three people have asked me for the recipe. I told them that it’s only flour and salt. But the seed for this wheat spent nine years in a tea tin.'], ['perpetua', 'I’ve got another one of my spoons next to me tonight. At this rate I’ll have met them all by the time I’m a hundred.'], ['tobit', 'Adela has brought her cabbage again. I’m beginning to like it. Don’t tell her.'], ['alban', 'I closed the shop an hour early for this. Gudrun has already told everybody.'], ['nora', 'I’ve had a letter from Wilmot! It’s raining in Sarn, and he says that the beans there are nothing special. I read it out to the whole table.'], ['roz', 'Somebody asked me tonight what this is all about. A boy, seven years old. He’d never heard of it. I thought that was the best thing I’d heard all day.']];

const CLAY = [[.30, .22, .15], [.20, .26, .30], [.42, .36, .27], [.22, .14, .10]], BOWL = () => lathe([[0, 0], [.036, 0], [.038, .005], [.058, .018], [.070, .036], [.074, .054], [.070, .054], [.064, .036], [.050, .020], [0, .012]], 28), MUG = () => lathe([[0, 0], [.034, 0], [.037, .006], [.038, .05], [.036, .092], [.0325, .092], [.033, .05], [.031, .012], [0, .010]], 24);
let N = null; const gy = () => ground(X, Z), sx = i => X + (i - 5.5) * GAP;
function build(C) {
  const b = new Builder(), y = gy(), g = new THREE.Group(), lo = light(), WD = [.72, .54, .38], r = i => { const v = Math.sin(i * 91.7) * 4371.3; return v - Math.floor(v); };
  // boards on trestles, with a long strip of linen, and a bench on each side
  for (let i = 0; i < 4; i++) for (let q = 0; q < 3; q++) { const l = L / 3; b.box('oak', X - L / 2 + l * (q + .5), y + H - .04, Z - .36 + i * .24, l - .006, .04, .236, { c: WD.map(v => v * (.86 + .26 * r(i * 3 + q))) }); }
  for (let q = 0; q < 6; q++) { const x = X - L / 2 + .5 + q * (L - 1) / 5; b.box('oak', x, y + H - .115, Z, .08, .075, .86, { c: WD }); for (const s of [-1, 1]) { rod(b, 'oak', [[x - .03, y + H - .1, Z + s * .12], [x - .20, y, Z + s * .36]], .024, { c: WD }); rod(b, 'oak', [[x + .03, y + H - .1, Z + s * .12], [x + .20, y, Z + s * .36]], .024, { c: WD }); } }
  b.box('cloth', X, y + H, Z, L - .5, .004, .40, { c: [.50, .46, .38] }); for (const s of [-1, 1]) for (let q = 0; q < 3; q++) { const l = L / 3, x = X - L / 2 + l * (q + .5); b.box('oak', x, y + SEAT - .045, Z + s * .80, l - .02, .045, .30, { c: WD.map(v => v * (.8 + .2 * r(q + 40 + s))) }); for (const e of [-1, 1]) for (const f of [-1, 1]) rod(b, 'oak', [[x + e * (l / 2 - .35), y + SEAT - .04, Z + s * .80 + f * .07], [x + e * (l / 2 - .28), y, Z + s * .80 + f * .13]], .021, { c: WD }); }
  // what's on it: a bowl, a mug and a spoon for everybody, bread, and a jar of cornflowers here and there
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { if (s > 0 && i === 5) continue; const x = s > 0 && i === 6 ? X : sx(i), z = Z + s * .30, e = r(i * 2 + s) - .5; const cc = CLAY[Math.floor(r(i * 5 + s) * 4)], hot = !lo && (s < 0 ? i === 5 || i === 6 : i === 6), y0 = y + H + .004 * (Math.abs(z - Z) < .2 ? 1 : 0); if (!hot) { b.geo('enamel', BOWL(), x, y0, z, { c: cc, ds: 1 }); b.cyl('leather', x, y0 + .036, z, .062, .062, .003, 18, { c: [.24, .10, .035] }); for (let k = 0; k < 5; k++) b.geo('cloth', new THREE.IcosahedronGeometry(.010, 1), x + Math.cos(k * 2.4 + e) * .012 * (1 + k * .7), y0 + .040, z + Math.sin(k * 2.4 + e) * .012 * (1 + k * .7), { s: [1.2, .6, 1], c: k % 2 ? [.62, .24, .04] : [.20, .08, .03] }); }
    { const X1 = x + .16, Z1 = z - s * (.04 + .06 * e), c2 = CLAY[Math.floor(r(i * 7 + s * 3) * 4)], a = e * 5; b.geo('enamel', MUG(), X1, y0, Z1, { c: c2, ds: 1 }); b.geo('enamel', new THREE.TorusGeometry(.026, .0055, 8, 18, PI), X1 + Math.sin(a) * .037, y0 + .052, Z1 + Math.cos(a) * .037, { ry: a - PI / 2, rz: -PI / 2, c: c2 }); b.cyl('cloth', X1, y0 + .078, Z1, .033, .033, .004, 16, { c: [.62, .50, .34] }); }
    { const m = i === 11 && s > 0 ? 'steel' : 'oak', c = [1.25, .92, .62], A = e * .5, sx9 = x - .115; rod(b, m, [[sx9 + Math.sin(A) * .075, y0 + .007, z + Math.cos(A) * .075], [sx9 - Math.sin(A) * .04, y0 + .006, z - Math.cos(A) * .04]], .0042, { c }); b.geo(m, new THREE.SphereGeometry(.018, 14, 8), sx9 - Math.sin(A) * .058, y0 + .007, z - Math.cos(A) * .058, { s: [.8, .32, 1.25], ry: A, c }); } }
  for (let i = 0; i < 7; i++) { const x = X - 4.9 + i * 1.62; food(b, 'loaf', x, y + H + .004, Z + (i % 2 ? .06 : -.05), 1.05, .4 + i, {}); if (i % 2) { const X0 = x + .56, y0 = y + H + .004; b.geo('enamel', MUG(), X0, y0, Z, { c: CLAY[i % 4], ds: 1, s: 1.15 }); for (let k = 0; k < 11; k++) { const a = k * 2.4, q = .012 + .052 * Math.sqrt((k + .5) / 11), X1 = X0 + Math.cos(a) * q, Z1 = Z + Math.sin(a) * q, y1 = y0 + .20 - q * .9 + .03 * r(k * 3 + i); rod(b, 'cloth', [[X0 + Math.cos(a) * .014, y0 + .05, Z + Math.sin(a) * .014], [X1, y1, Z1]], .0021, { c: [.12, .24, .07] }); b.geo('cloth', new THREE.CylinderGeometry(.0175, .005, .012, 9, 1), X1, y1 + .006, Z1, { c: [.05, .10, .52], ds: 1, rx: Math.sin(a) * .5, rz: -Math.cos(a) * .5 }); b.geo('cloth', new THREE.SphereGeometry(.007, 8, 6), X1 + Math.cos(a) * .003, y1 + .013, Z1 + Math.sin(a) * .003, { c: [.12, .05, .30] }); } } }
  // the big pot, on a stool of its own; the barrel; the lantern for those who aren't there
  { const x = X + L / 2 + .95, z = Z - 1.7; b.cyl('oak', x, y, z, .30, .34, .34, 20, { c: WD }); b.geo('cast', new THREE.SphereGeometry(.34, 36, 20, 0, PI * 2, PI * .30, PI * .70), x, y + .62, z, { s: [1, .86, 1], c: [.10, .10, .11], ds: 1 }); b.geo('cast', new THREE.TorusGeometry(.275, .022, 10, 40), x, y + .79, z, { rx: PI / 2, c: [.10, .10, .11] }); b.cyl('leather', x, y + .40, z, .215, .215, .004, 28, { c: [.24, .10, .035] }); rod(b, 'cast', [[x - .27, y + .79, z], [x - .22, y + 1.0, z], [x, y + 1.10, z], [x + .22, y + 1.0, z], [x + .27, y + .79, z]], .010, { c: [.1, .1, .11] }); }
  { const x = X + L / 2 + 1.2, z = Z + 1.6; for (const s of [-1, 1]) b.box('oak', x, y, z + s * .2, .74, .42, .09, { c: WD }); b.at(x, y + .72, z, PI / 2); b.geo('oak', new THREE.CylinderGeometry(.01, .01, .01, 6), 0, 0, 0); b.at(0, 0, 0, 0); cask(b, x, y + .74, z, .31, .82, [.52, .34, .20]); }
  put(b, 'lantern', X - L / 2 + .26, y + H, Z, { s: .9 }); const fl = []; const flame = (x, Y, z, s) => { const f = FLAME(); f.scale.setScalar(s); f.position.set(x, Y, z); g.add(f); fl.push(f); }; flame(X - L / 2 + .26, y + H + .13, Z, 1.5);
  // Josse's lanterns, low over the table on a rope between two poles
  const P0 = X - L / 2 - 1.1, P1 = X + L / 2 + .5, top = y + 3.05, sag = x => top - .55 * (1 - ((x - (P0 + P1) / 2) / ((P1 - P0) / 2)) ** 2); for (const x of [P0, P1]) { rod(b, 'oak', [[x, y, Z], [x, top + .12, Z]], .045, { c: WD }); for (const a of [0, PI / 2, PI, -PI / 2]) rod(b, 'oak', [[x, y + .55, Z], [x + Math.cos(a) * .42, y + .02, Z + Math.sin(a) * .42]], .026, { c: WD }); }
  rod(b, 'wood', Array.from({ length: 25 }, (_, i) => { const x = P0 + (P1 - P0) * i / 24; return [x, sag(x), Z]; }), .009, { c: [.62, .50, .34] }); const lamps = []; for (let i = 0; i < 7; i++) { const x = P0 + (P1 - P0) * (i + .5) / 7, Y = sag(x) - .34; Room.lantern(b, x, Y, Z, sag(x)); flame(x, Y - .05, Z, 1.25); if (i % 2 || i === 0 || i === 6) lamps.push(Object.assign(V3(x, Y - .12, Z), { dim: .62 })); }
  b.build(g, {}); const near = []; if (!lo) for (const [x, z] of [[sx(5), Z - .30], [sx(6), Z - .30], [X, Z + .30]]) { const d = served('badstew'); d.scale.setScalar(.01); d.position.set(x, y + H, z); d.traverse(q => { q.castShadow = false; }); g.add(d); near.push(d); } // near: the ones that you see from close by
  C.scene.add(g); const S9 = [[X, Z, L / 2, .48], [X, Z - .80, L / 2, .17], [X - L / 4 - .3, Z + .80, L / 4 - .35, .17], [X + L / 4 + .3, Z + .80, L / 4 - .35, .17], [X + L / 2 + .95, Z - 1.7, .34, .34], [X + L / 2 + 1.2, Z + 1.6, .4, .4], [P0, Z, .1, .1], [P1, Z, .1, .1]].map(([x, z, hx, hz]) => C.solids.add({ x, z, hx, hz, a: 0, y0: -99, y1: 99 }));
  C.lit('long', 1, lamps); N = { C, g, fl, near, S: S9, P: {}, Q: [], t: 0, w: 0 };
  const low = k => lo && LESS.includes(k); NORTH().forEach((k, i) => { if (k && !low(k)) N.Q.push([k, sx(i), Z - .82, 0, 1]); }); SOUTH.forEach((k, i) => { if (k && !low(k)) N.Q.push([k, sx(i) + (i < 6 ? -.12 : .12), Z + .82, PI, 1]); }); N.Q.push(['tamsin', X + L / 2 + .55, Z - .55, -PI / 2 - .3, 0], ['soraya', X + L / 2 + .75, Z + .45, -PI / 2 + .25, 0]); [[5, -1.3, 2.3, .9], [0, X + L / 2 + 2.2, Z + 1.2, -1.7], [1, -.4, 2.9, -2.3], [3, 1.1, 2.2, -1.2], [2, X + L / 2 + 2.1, Z + 2.3, -2.4], [6, X + L / 2 + 1.3, Z + 2.9, 2.9]].slice(0, lo ? 2 : 6).forEach(([i, x, z, a]) => N.Q.push(['x' + i, x, z, a, 0, i === 5 ? { ...GUESTS[1], skin: CAST.kester.skin } : CROWD[i]]) /* 5: Kester's mum */); N.Q.sort((a, b) => Math.abs(a[1] - X) - Math.abs(b[1] - X)); for (const [k, , , , , c] of N.Q) if (!c) OFF9.add(k); C.folk(true);
  C.spot('lt:sit', V3(X, y + .72, Z + .72), 2.5, 'Sit down in your place');
}
function clear() { if (!N) return; const { C, g, P, near } = N; if (N.seat) up(); C.scene.remove(g); g.traverse(q => { if (q.isMesh) q.geometry.dispose(); }); for (const d of near) freeDish?.(d); for (const k in P) { P[k].dispose(); C.unspot('lt:' + k); OFF9.delete(k); } OFF9.clear(); for (const q of N.S) q.off = true; C.unspot('lt:sit'); C.unspot('lt:up'); C.lit('long', 0, []); N = null; C.folk(true); }
// one person after the other, so that nothing stops while they arrive
function arrive() { const [k, x, z, yaw, sit, spec] = N.Q.shift(), p = new Person(spec || CAST[k], N.C.scene); p.place(x, gy(), z, yaw); p.act = sit ? (N.Q.length % 3 ? 'eat' : 'sit') : 'clasp'; if (k === 'wick') p.perch = .06; p.sit9 = sit; N.P[k] = p; if (!spec) N.C.spot('lt:' + k, () => p.headPos(), 1.9, 'Talk to ' + short(k)); }
const talk = (k, t, o) => { N.say = k; say(k, t, o, { at: () => N?.P[k]?.headPos() }); };
export function city(id) {
  if (!id.startsWith?.('lt:') || !N) return false; const k = id.slice(3); if (k === 'sit') sit(); else if (k === 'up') up(); else if (PASS[k]) talk(k, PASS[k], [bye()]); return true;
}
function sit() {
  const w = N.C.w; N.seat = { sp: w.speed, run: w.run, eye: w.eye, x: w.pos.x, z: w.pos.z }; w.speed = w.run = 0; w.eye = 1.17; w.pos.set(X, w.pos.y, Z + .80); w.vel?.set(0, 0, 0); w.yaw = 0; w.pitch = -.10; sfx('cloth'); N.C.unspot('lt:sit'); N.C.spot('lt:up', V3(X, gy() + H, Z + .12), 1.6, 'Get up'); N.up = 0;
  const first = !st().f.sat, L9 = first ? SAID.filter(([k]) => N.P[k]) : [AFTER[Math.floor(S.day / 28) % AFTER.length]].filter(([k]) => N.P[k]); let i = 0; if (first) { sfx('bell'); }
  const go = () => { const q = L9[i++]; if (!q) return over(first); talk(q[0], q[1], [{ t: i < L9.length ? 'Go on' : 'Eat', fn: go }]); }; setTimeout(() => N?.seat && go(), first ? 1600 : 500);
}
function over(first) { close(true); N.say = null; if (first) st().f.sat = S.day; const f = st().f; if (f.ate !== S.day) { f.ate = S.day; F.eat('badstew', .95); S.rep.renown += 1; } changed('own'); G.save(); }
function up() { const w = N.C.w, q = N.seat; if (!q) return; N.seat = null; w.speed = q.sp; w.run = q.run; w.eye = q.eye; w.pos.set(X, w.pos.y, Z + 1.55); N.C.unspot('lt:up'); N.C.spot('lt:sit', V3(X, gy() + .72, Z + .72), 2.5, 'Sit down in your place'); }
const H9 = V3();
export function tick(dt) {
  Big.tick(dt); if (!S?.tl9) return; const C = G.city, here = G.mode === 'city' && C?.scene && !G.busy, on = open();
  if (N && (!on || N.C !== C)) { if (!here || !modal()) clear(); return; } if (!N) { if (on && here && C.npc) build(C); return; } if (!here) return;
  N.t += dt; if (N.Q.length && (N.w -= dt) < 0) { N.w = .10; arrive(); } const c = C.camera.position, m = modal(); if (!m) N.say = null; const sp = N.say && N.P[N.say]?.headPos();
  for (const k in N.P) { const p = N.P[k], q = p.root.position, d = Math.hypot(q.x - c.x, q.z - c.z); p.root.visible = d < 60; if (d > 34) continue; if (N.say === k) p.talk = .3; p.look = N.say === k || !sp && d < 2.2 ? c : sp || H9.set(q.x + Math.sin(N.t * .31 + q.x * 7) * 1.4, q.y + 1.12, Z + (q.z < Z ? .9 : -.9)); p.update(dt); }
  if (N.seat) { const w = C.w; w.pos.x = X; w.pos.z = Z + .80; const k = input.k; if (!m) N.up += dt; if (!m && N.up > .6 && (k.KeyW || k.KeyS || k.KeyA || k.KeyD || k.ArrowUp || k.ArrowDown || k.ArrowLeft || k.ArrowRight || Math.hypot(input.ax || 0, input.ay || 0) > .5)) up(); }
}
export function morning(L) { if (N) clear(); Big.morning(L); if (S?.tl9 && again()) L.push('The long table is standing on Market Square again tonight, from six o’clock. Bring a spoon.'); }
export const state9 = () => N; void look;
