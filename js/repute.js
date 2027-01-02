// Your name in town: how far it has travelled (renown), what each part of town thinks of you, what you are known for, and what people say to you in the street.
// Most of it is worked out from what you have done, so an old save has its good name from the first day. Only what fades or can be made good again is stored: S.op = { m, adj, t, k, ... }
import { trades$cameAs as cameAs } from './core.js';
import { S, has9, changed, below, commission, DESIGNS, GEMS as G9, room, tradeOf, repOf, buyerFor, itemValue, itemName } from './state.js';
import { el, modal, toast } from './ui.js';
import { sk } from './skills.js'; import { LEVELS } from './mine.js';
import { speak, speaking } from './voice.js'; import { best, going } from './asyou.js'; export { best };

let G = null; export const bind = g => { G = g; }; const LEVELS9 = i => LEVELS[i] ? LEVELS[i].name.replace(/^The /, 'the ') : 'the first level';
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), pick = L => L[Math.floor(Math.random() * L.length)];
export const op = () => { const o = S.op ||= {}; o.m ||= {}; o.adj ||= {}; o.t ||= start9(); o.k ||= []; S.cn ||= { orders: Math.min(30, Math.round((S.stat.sold || 0) * .06)), shop: S.own.shop ? Math.min(80, Math.round((S.stat.sold || 0) * .25)) : 0, big: Math.min(30, Math.round((S.stat.earned || 0) / 20000)) }; return o; };

// ---------- renown ----------
export const NAMES = [[0, 'Unknown'], [8, 'A name in the market'], [25, 'Sought after'], [60, 'Celebrated'], [120, 'Famous beyond the passes'], [260, 'Known in every port'], [520, 'Talked about at foreign courts'], [1000, 'A name that will last']];
export const fame = (r = S.rep.renown) => { let i = 0; while (i < NAMES.length - 1 && r >= NAMES[i + 1][0]) i++; return i; };
const FAME = { 5: 'Every fourth morning an order arrives from abroad. It pays a third more than one from the city, and there is plenty of time.', 6: 'Travellers come to Caldmere only because of you, and they pay more than other customers.', 7: 'There is something new to see on Market Square.' };

// ---------- the parts of town ----------
export const PLACE = {
  commons: { n: 'The Commons', d: 'The market, the lanes, the infirmary', how: 'Fair prices, helping people, and paying for public works', p: ['People greet you in the street', 'Every third morning, somebody has put something aside for you', 'More people stop at your stall', 'Once a week there is a basket at your door'] },
  row: { n: 'Guild Row and the Terrace', d: 'The shops, the Guild, the playhouse, the auction house', how: 'Orders kept on time, good work in the shop window, and the Goldsmiths\u2019 Cup', p: ['The shops on Guild Row ask you for 2% less', 'Orders on your board pay 4% more', 'Every sixth day somebody wants to buy one of your best pieces, for a quarter more than it is worth', 'Room for one more order, and two more days for each of them'] },
  harbour: { n: 'The harbour', d: 'The quay, the ships, the lighthouse, the shore', how: 'Buying from the ships, and friends on the quay', more: () => S.own.glass ? ', and glass for the crews' : '', p: ['You hear three days in advance when the trading ship is coming in', 'Everything on the trading ship costs 5% less', 'They show you more stones from the hold than anybody else gets to see', 'Everything on the trading ship costs 10% less'] },
  yard: { n: 'The mine yard', d: 'The mine, the miners’ gate, the smithy', how: 'Jobs from the boards, deeper permits, and friends among the miners', p: ['Every morning, the miners tell you which level is good that day, and you find more there', 'They have sewn a new pocket onto your bag. There is 6% more room in it', 'You find twice as much extra on the good level', 'Every third morning, somebody has kept a rough stone for you'] },
  forest: { n: 'Hollin End and the forest', d: 'The village, the joinery, the forest gate', how: 'Orders from the joinery, planting trees, and friends in the village', p: ['You get 5% more for the logs you sell', 'They have built you a wider sledge. It takes two more logs', 'Somebody marks a good tree for you every morning. The wood of the first tree you fell that day is eight points better', 'Now and then, a tree gives you one more log'] },
};
export const LV = ['A stranger', 'Known', 'Welcome', 'A friend', 'One of us'], AT = [0, 12, 30, 55, 80];
const OF = { commons: 'josse tamsin dorcas nettie bettany wick agathe roz linnet osmund mina dilys posy alban gudrun nora', row: 'hesper corwin perpetua ysolde gaunt voss florian ottoline philippa aske cyprian elias oona barnaby henrike philo leonie', harbour: 'soraya odile marrow drake astrid tobit kester matthias adela', yard: 'bram wren sunniva merrin', forest: 'gerda anselm hobb marit lisbet lund nan alder' };
export const homeOf = k => Object.keys(OF).find(p => OF[p].split(' ').includes(k)) || null;
const pals = p => OF[p].split(' ').reduce((a, k) => a + (S.folk?.[k]?.lv || 0), 0), n9 = k => S.cn?.[k] || 0;
// What you have done there, added up. 60 is a good start, 100 is a lot
const SUM = {
  row: () => n9('orders') * 1.2 + n9('shop') * .35 + n9('big') * .5 + (S.stat.cups || 0) * 4 + Math.max(S.rank || 0, ...Object.values(S.gu || {}).map(q => q?.r || 0)) * 4 + pals('row') * 2.2,
  harbour: () => (S.mg?.abr?.n || 0) * 3 + n9('ship') * .8 + (S.gl?.dn || 0) * .9 + (S.civic?.lens ? 6 : 0) + (S.own.glass ? 6 : 0) + pals('harbour') * 4,
  yard: () => (S.dm?.jb?.n || 0) * 1.6 + (S.permit || 0) * 3 + below() * 2.5 + (S.own.smithy ? 4 : 0) + Math.min(14, (S.stat.mined || 0) / 40000) + pals('yard') * 5,
  forest: () => (S.wd?.dn || 0) * .8 + (S.fo?.sprout || 0) * .5 + Object.keys(S.fo?.grove?.t || {}).length * .8 + Object.keys(S.mn?.done || {}).length * 3 + (S.fo?.hi ? 4 : 0) + (S.own.wood ? 6 : 0) + pals('forest') * 3.4,
};
export const knows = p => p === 'commons' || p === 'row' ? !!(S.own.stall || S.own.shop) || S.day > 1 && (p === 'commons' || (S.stat.earned || 0) > 0) : p === 'harbour' ? S.day > 4 : p === 'yard' ? S.day > 2 : !!S.fo?.st;
export const opinion = p => clamp((p === 'commons' ? Math.min(100, S.rep.commons || 0) : 100 * (1 - Math.exp(-SUM[p]() * (1 + .1 * sk('rnames')) / 60))) + (op().adj[p] || 0), 0, 100);
export const level = p => { const v = opinion(p); let i = 0; while (i < 4 && v >= AT[i + 1]) i++; return i; };
// Somebody is pleased or annoyed. It fades by a point a day
export function mood(p, d) { const a = op().adj; if (d < 0) d *= 1 - .3 * sk('rlocal'); a[p] = clamp((a[p] || 0) + d, -30, 20); }

// ---------- what you are known for ----------
export const TRAIT = {
  fair: { n: 'Fair prices', d: 'More people stop to look at what you sell' }, tough: { n: 'Drives a hard bargain', d: 'Customers offer you 3% more from the start' }, giving: { n: 'Generous', d: 'Everything you do for people counts for a tenth more with them' },
  prompt: { n: 'Always on time', d: 'Orders on your board pay 5% more' }, late: { n: 'Keeps people waiting', d: 'Orders on your board pay 5% less', bad: 1 }, deep: { n: 'Never afraid to go deeper', d: 'At auctions, people go 3% further for your work' }, brave: { n: 'Fights what others run from', d: 'At auctions, people go 3% further for your work' },
  gold: { n: 'The finest jewellery', d: 'Customers pay 3% more for jewellery' }, steel: { n: 'The finest blades', d: 'Customers pay 3% more for arms and armour' }, clock: { n: 'The finest clocks', d: 'Customers pay 3% more for clocks' }, wood: { n: 'The finest furniture', d: 'Customers pay 3% more for everything made of wood' }, glass: { n: 'The finest glass', d: 'Customers pay 3% more for everything made of glass' },
};
const STICK = 10, most = () => 3 + (sk('rfour') ? 1 : 0);
function start9() { const b = S.book || {}, n = f => Object.keys(b).filter(d => DESIGNS[d] && b[d] >= .85 && f(d)).length, t = {}; for (const k of ['gold', 'steel', 'clock', 'wood', 'glass']) t[k] = Math.min(18, n(d => tradeOf(d) === k) * 1.6); t.deep = Math.min(16, below() * 1.4 + (S.permit || 0)); t.brave = Math.min(16, Object.keys(S.hl?.own || {}).length * 1.5); return t; }
export function did(k, n = 1) { const o = op(); if (!TRAIT[k]) return; o.t[k] = clamp((o.t[k] || 0) + n, 0, 30); if (k === 'prompt') o.t.late = Math.max(0, (o.t.late || 0) - n); if (k === 'late') o.t.prompt = Math.max(0, (o.t.prompt || 0) - n * 1.4); if (k === 'fair') o.t.tough = Math.max(0, (o.t.tough || 0) - n * .6); if (k === 'tough') o.t.fair = Math.max(0, (o.t.fair || 0) - n * .6); }
const stuck = () => { const o = op(), L = Object.keys(TRAIT).filter(k => (o.t[k] || 0) >= (o.k.includes(k) ? STICK * .7 : STICK)).sort((a, b) => o.t[b] - o.t[a]); return L.slice(0, most()); };

// ---------- what the rest of the game asks and tells ----------
export const count = (k, n = 1) => { const c = S.cn ||= {}; c[k] = (c[k] || 0) + n; };
export const orderK = () => 1 + (repOf('row', 2) ? .04 : 0) + (S.op?.k?.includes('prompt') ? .05 : 0) - (S.op?.k?.includes('late') ? .05 : 0);
export const goodK = l => S.op?.good !== l || !repOf('yard', 1) ? 1 : repOf('yard', 3) ? 1.24 : 1.12;
export function made(it) { if (it.q >= .85) did(tradeOf(it.design), it.q >= .93 ? 2 : 1.3); }
export function sold(it, v, w) { if (w === 'shop' || w === 'armoury' || w === 'show') count('shop'); if (v >= 400) count('big'); if (it.q >= .8) did(tradeOf(it.design), .4); }
// Every sixth day, somebody comes who wants the best piece you have
export function special(w, inPerson) { const o = S.op; if (!repOf('row', 3) || !o.buy || o.buy !== S.day || !S[w]?.length || !['stall', 'shop'].includes(w)) return null; const it = [...S[w]].sort((a, b) => itemValue(b) - itemValue(a))[0], b = buyerFor([it], Math.random, w, 1.25); if (!b) return null; o.buy = 0; if (inPerson) toast(`This one has come especially for your best piece, the ${itemName(it).toLowerCase()}.`, 'good', 6000); return b; }

// ---------- the morning ----------
export function morning(L) {
  const o = op(), r = seeded(S.day * 97 + 5);
  for (const k in o.t) o.t[k] = Math.round(o.t[k] * .97 * 100) / 100; for (const p in o.adj) o.adj[p] = Math.abs(o.adj[p]) <= 1 ? 0 : o.adj[p] - Math.sign(o.adj[p]);
  const now = stuck(), fresh = now.filter(k => !o.k.includes(k)); o.k = now; if (fresh.length && o.on) L.push(`In town, people say this about you now: \u201c${fresh.map(k => TRAIT[k].n).join('\u201d and \u201c')}\u201d.`);
  for (const p in PLACE) { if (!knows(p)) continue; const l = level(p), had = o.m[p] || 0; if (l > had) { o.m[p] = l; if (o.on) L.push(`${PLACE[p].n}: ${['', 'people there know you now', 'you\u2019re welcome there now', 'they see you as a friend now', 'they say that you\u2019re one of them'][l]}. ${PLACE[p].p[l - 1]}.`); } }
  const f = fame(); if (f > (o.f ?? f)) { if (FAME[f]) L.push(`${NAMES[f][1]}: that is what your name has become. ${FAME[f]}`); if (f === 7) changed('own'); } o.f = f; o.on = 1;
  const has = p => o.m[p] || 0, T = ['tea', 'sweets', 'candle', 'cake', 'cheese', 'wine'];
  if (has('commons') > 1 && S.day % 3 === 1) { const t = T[Math.floor(r() * T.length)]; S.trin[t] = (S.trin[t] || 0) + 1; L.push(`Somebody from the market has put ${{ tea: 'a packet of tea', sweets: 'a bag of sweets', candle: 'a candle', cake: 'a cake', cheese: 'a piece of cheese', wine: 'a bottle of wine' }[t]} aside for you.`); }
  if (has('commons') > 3 && S.day % 7 === 3) { for (const t of ['cake', 'wine', 'tea']) S.trin[t] = (S.trin[t] || 0) + 1; L.push('There is a basket at your door, with a cake, a bottle of wine and some tea in it. There is no name on it.'); }
  if (has('yard') > 0) { const T = Object.keys(S.deep || {}).map(Number); o.good = T.length ? T[Math.floor(r() * T.length)] : 0; L.push(`The miners say that there is good ore in ${LEVELS9(o.good)} today.`); }
  if (has('yard') > 3 && S.day % 3 === 0) { const T = roughFor(r); if (T) L.push(T); }
  if (f > 4 && S.day % 4 === 2 && S.own.bench && S.orders.length < 7) { const c = commission(r, null, 1.34); c.who = pick(ABROAD); c.due = Math.max(c.due, S.day + 9); c.sent = 1; S.orders.push(c); L.push(`An order has come by ship. ${c.who} would like something from you. It is on your board.`); }
  o.buy = has('row') > 2 && S.day % 6 === 4 ? S.day : 0;
  if (!S.seen.repute) { S.seen.repute = 1; if (S.stat.sold > 3) L.push('People have begun to talk about you. In the ledger, under Standing, you can read what each part of town thinks of you, and what you are known for.'); }
}
const ABROAD = ['A merchant from Tamar', 'The governor of Sarn', 'A lady in Varno', 'The port master of Tamar', 'A collector from Sarn', 'The abbot of Varno'];
// A rough stone that somebody in the mine yard has kept for you
function roughFor(r) { const L = Object.keys(G9).filter(g => G9[g].tier && G9[g].tier <= Math.min(7, S.permit + 1) && G9[g].tier >= Math.max(1, S.permit - 1) && !G9[g].by && !G9[g].far); if (!L.length || room('gem') < 1) return ''; const gem = L[Math.floor(r() * L.length)], ct = Math.round((3 + r() * 4) * 10) / 10; S.rough.push({ gem, ct, clarity: Math.round((.72 + r() * .2) * 100) / 100, seed: 20 + Math.floor(r() * 9000) }); return `One of the miners has kept a stone for you: a rough ${G9[gem].name.toLowerCase()}, ${ct.toFixed(1)} carats.`; }
const seeded = a => () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };


// ---------- what strangers say to you in the street ----------
// ok: when it is true. Everything that is said is about something that has really happened. w: how gladly it is said
const F = () => fame(), K = k => op().k.includes(k), M = p => op().m[p] || 0, night = () => S.hour >= 20 || S.hour < 5, morn = () => S.hour < 11;
export const HAIL = [
  { t: 'You’re the one from Tinker’s Lane, aren’t you? Somebody told me about you.', ok: () => F() === 1 && cameAs(S) === 'gold', w: 2 }, { t: 'Is it true that you do everything yourself? Even the digging?', ok: () => F() > 0 && F() < 4 },
  { t: 'My sister bought something from you. She hasn’t taken it off since.', ok: () => S.stat.sold > 15 && best() === 'gold' }, { t: 'I walked past your stall yesterday. I’m still thinking about it.', ok: () => S.own.stall && S.stat.sold > 8 },
  { t: 'There’s light in your window until very late, you know. We can see it from our kitchen.', ok: () => F() > 1 },
  { t: 'Look, that’s the goldsmith! No, don’t point.', ok: () => F() > 2 && best() === 'gold', w: 2 }, { t: 'I told my brother that I’d seen you, and he didn’t believe me.', ok: () => F() > 3 }, { t: 'I’ve come all the way from the coast, and the first person I meet is you!', ok: () => F() > 4, w: 2 },
  { t: 'They talk about you in Tamar, did you know that? I heard it from a sailor.', ok: () => F() > 4, w: 2 }, { t: 'My little girl wants to be a goldsmith now. She’s started digging in the garden.', ok: () => F() > 5, w: 2 }, { t: 'When I’m old, I’m going to tell people that I used to say good morning to you.', ok: () => F() > 6, w: 2 },
  { t: 'Your shop looks lovely. I always walk home that way now.', ok: () => S.own.shop, w: 1.4 }, { t: 'I nearly bought something in your shop last week. I’m coming back when I’ve been paid.', ok: () => S.own.shop },
  { t: 'I can hear the hammer from your smithy in the mornings. I like it. It sounds as if somebody is getting things done.', ok: () => S.own.smithy }, { t: 'The clock on the tower was exactly right this morning. That was you, wasn’t it?', ok: () => S.clk?.tower, w: 1.6 },
  { t: 'I sat on one of your chairs yesterday, at my cousin’s. I didn’t want to get up again.', ok: () => (S.stat.wood || 0) > 10 }, { t: 'There’s smoke over the glassworks again. I ran up to the wall to have a look.', ok: () => S.gl?.lit, w: 2 }, { t: 'We drink out of your glasses at home. Only on Sundays, though.', ok: () => (S.gl?.dn || 0) > 5 },
  { t: 'Somebody told me that there are lights on at Hollin House. I thought they were making it up.', ok: () => S.mn?.own, w: 1.6 }, { t: 'I saw the crown. I queued for two hours, and it was worth it.', ok: () => S.q?.f?.crownQ, w: 1.6 }, { t: 'You won the Cup! I had two crowns on you. Thank you very much.', ok: () => S.stat.cups > 0, w: 1.5 },
  { t: 'My husband says that you go further down than the miners do. Please be careful.', ok: () => below() > 1 }, { t: 'You smell of the mine, if you don’t mind my saying so.', ok: () => S.permit > 1, w: .6 },
  { t: 'Were you really down there, in the dungeons? What does it look like?', ok: () => S.hl?.runs > 0, w: 1.4 }, { t: 'I heard that you’ve got books at home that nobody else has read for a hundred years.', ok: () => Object.keys(S.bk?.own || {}).length > 6 },
  { t: 'I’ve told everybody that your prices are fair. You’re welcome.', ok: () => K('fair'), w: 2.4 }, { t: 'My neighbour paid less than she had expected. That never happens on this market!', ok: () => K('fair'), w: 2 },
  { t: 'I like your work, but I’m not going to haggle with you. I’ve heard how that ends.', ok: () => K('tough'), w: 2.4 }, { t: 'My uncle tried to beat you down on the price. He came home very quiet.', ok: () => K('tough'), w: 2 },
  { t: 'You gave a ring away for nothing, they say. Is that true? That’s lovely.', ok: () => K('giving'), w: 2.4 }, { t: 'People say that you’ve got a good heart. I thought that somebody should tell you.', ok: () => K('giving'), w: 2 },
  { t: 'You promised it for Thursday, and it was there on Thursday. My father nearly fell off his chair.', ok: () => K('prompt'), w: 2.4 }, { t: 'If only the carpenters were as punctual as you are.', ok: () => K('prompt'), w: 2 },
  { t: 'My aunt is still waiting for something that she ordered from you. She asks about it every day.', ok: () => K('late'), w: 2.6 }, { t: 'Is it finished yet? No? I was only asking for a friend.', ok: () => K('late'), w: 2.2 },
  { t: 'You were down there again, weren’t you? I can see it by your boots.', ok: () => K('deep'), w: 2 }, { t: 'The miners drink to your health now. And they don’t do that for everybody.', ok: () => K('deep') || M('yard') > 2, w: 1.8 },
  { t: 'I heard that something with a lot of teeth came at you, and you just stood there!', ok: () => K('brave'), w: 2 }, { t: 'My boys play at being you. One of them always has to be the monster.', ok: () => K('brave'), w: 2 },
  { t: 'They say that nobody makes finer rings than you. I’ve been looking at mine all morning.', ok: () => K('gold'), w: 2 }, { t: 'My sergeant wants one of your swords. He talks about nothing else.', ok: () => K('steel'), w: 2 }, { t: 'We set our clock by yours now.', ok: () => K('clock'), w: 2 },
  { t: 'My mother has put your cabinet in the front room. Nobody is allowed to open it.', ok: () => K('wood'), w: 2 }, { t: 'I held one of your glasses up to the sun, and there was a green spot on the wall. I looked at it for quite a while.', ok: () => K('glass'), w: 2 },
  { t: 'If you ever need a hand with anything, just knock. We live over there, the blue door.', ok: () => M('commons') > 2, w: 1.6 }, { t: 'You’re one of us now. My grandmother said so, and she decides.', ok: () => M('commons') > 3, w: 2 },
 { t: 'Have you been to the baker’s yet? The good loaves are nearly gone.', ok: () => morn(), w: .6 },
];
// what anybody can say, and what only somebody older would say
export const HAILB = [
  { t: 'You’re up late. So am I. Good night!', ok: () => night(), w: .8 },
  { t: 'Good morning!', ok: () => morn() && F() > 0 },
  { t: 'Good evening to you.', ok: () => night() && F() > 0 },
  { t: 'Good day, goldsmith.', ok: () => !night() && F() > 0 && best() === 'gold' },
  { t: 'We all wondered who would take over that old workshop. I’m glad it was you.', ok: () => F() > 1 },
  { t: 'I lit a lamp last night, and I thought of what you did for this town. That’s all. Have a good day.', ok: () => Object.keys(S.civic || {}).length > 2, w: 1.5 },
  { t: 'Thank you for the new things in the town. I know that it was you who paid for them.', ok: () => Object.keys(S.civic || {}).length > 0, w: 1.3 }
];
export const HAILO = [
  { t: 'It’s going to rain later. I can feel it in my knee.', ok: () => true, w: .5 },
  { t: 'When I was young, this street was full of workshops. It’s nice to hear a hammer here again.', ok: () => F() > 0 && ['gold', 'smith'].includes(best()) },
  { t: 'My back isn’t what it was. But I still walk past your window every morning, just to see what’s new.', ok: () => F() > 1, w: 1.4 },
  { t: 'I’ve seen four goldsmiths come and go in this town. You’re the first one who says good morning.', ok: () => F() > 2 && best() === 'gold', w: 1.4 }
];
export const HAILT = { // the same for the other trades: whatever you're best known for
  smith: ['You made the hinges for our gate. It closes by itself now.', 'I could hear your hammer from my bed this morning. I don’t mind. I had to get up anyway.', 'Good day, smith.'],
  wood: ['We’ve got one of your bread boards at home. Nobody is allowed to cut on it.', 'You always smell of fresh wood. It’s nice.', 'Good day, joiner.'],
  clock: ['Excuse me, what time is it? You must know, if anybody does.', 'Our clock has been right ever since you looked at it.', 'Good day, clockmaker.'],
  glass: ['We only drink from your glasses on Sundays. Nobody has dropped one yet.', 'I saw your fire last night, all the way from the bridge.', 'Good day, glassblower.'],
  herb: ['That syrup of yours helped. He slept through the whole night, and so did I.', 'Do you have something for a sore throat? No, I’ll come to the shop. Don’t let me keep you.', 'Good day. You’re the one with the herb shop, aren’t you?'],
  trade: ['You’re the one with the cart, aren’t you? What have you got this week?', 'They say that you pay fair prices. I’ll remember that when I clear out the attic.', 'Good day. Have you bought anything nice?'],
  brew: ['We had your ale on Saturday. My father asked for a second one, and he never does that.', 'The whole street smells of malt when you’re brewing. I open the window on purpose.', 'Good day, brewer.'],
  inn: ['I’m still thinking about that soup. Will there be some tomorrow?', 'We wanted to eat at your place yesterday, but it was full. We’ll come earlier next time.', 'What’s on the table today? No, don’t tell me. I’ll come and see.'],
  farm: ['Those potatoes were good. My children ate them without being told to.', 'Do you think it’s going to rain? You must know, you work out there.', 'Good day. How’s the field?'],
  delve: ['You’re the one who goes down into the old cellars, aren’t you? I wouldn’t, not for any money.', 'My son wants to go down there with you. If he asks you, please say no.', 'I’m glad to see you up here, and in one piece.'],
  cloth: ['You’re the one who makes the clothes, aren’t you? My wife stops in front of your windows every time, and I have to wait.', 'I’ve never seen so many colours in this town. I like it.', 'Somebody at the market had such a beautiful sleeve. I walked behind them all the way to the bridge, just to look at it. That was yours, wasn’t it?'],
  mine: ['You’ve got dust on your face. You’ve come straight from the mine, haven’t you?', 'My grandfather worked in the Old Adit. When he came home, he wanted soup, and he didn’t want to talk.', 'Good day, miner.'],
};

const OWN9 = () => (HAILT[best()] || []).map((t, i) => ({ t, ok: () => i === 0 ? (S.stat.sold || 0) > 6 || S.stat.earned > 400 : i === 1 ? S.day > 3 : !night(), w: 2 }));
const OLD = s => (s.age ?? .4) > .7 || s.beard === 2, VOICE = s => 'pool:' + (s.f ? OLD(s) ? 'ow1' : 'yw2' : OLD(s) ? 'om2' : 'mm2');
let wait = 26, box = null, who = null, left = 0, said = [];
// Called every frame while you are walking through the town
export function tick(dt) {
  if (left > 0) { left -= dt; if (who) { who.look = G.city.camera.position; who.wait = Math.max(who.wait || 0, .3); if (left > 1.2) who.talk = Math.max(who.talk || 0, .2); } if (left <= 0 || G.mode !== 'city' || modal()) { box?.classList.remove('on'); if (who) who.look = null; who = null; left = 0; } return; }
  if (G.mode !== 'city' || G.busy || modal() || G.sv || speaking() || !going()) return; if ((wait -= dt) > 0) return; wait = 1.2;
  const C = G.city, P = C.w.pos, y = C.w.yaw, p = (C.crowd || []).find(p => { if (p.goal || p.temp || p.watch || p.abed || p.s.guard || (p.s.h || 1) < .8 || !p.root.visible) return false; const q = p.root.position, dx = q.x - P.x, dz = q.z - P.z, d = Math.hypot(dx, dz); return d < 3.4 && d > .8 && (-Math.sin(y) * dx - Math.cos(y) * dz) / d > .45; }); if (!p) return;
  const L = [...OWN9(), ...HAILB, ...OLD(p.s) ? HAILO : HAIL].filter(h => !said.includes(h.t) && h.ok()); if (!L.length) { said = []; wait = 60; return; } let k = Math.random() * L.reduce((a, h) => a + (h.w || 1), 0), i = 0; while (i < L.length - 1 && (k -= L[i].w || 1) > 0) i++; const h = L[i]; said = [h.t, ...said].slice(0, 24);
  const tips = sk('rtip'), o9 = op(); if (tips && (o9.tip?.d !== S.day || o9.tip.n < tips) && Math.random() < .6) { if (o9.tip?.d !== S.day) o9.tip = { d: S.day, n: 0 }; o9.tip.n++; const g = pick(['tea', 'sweets', 'candle', 'cheese']); S.trin[g] = (S.trin[g] || 0) + 1; setTimeout(() => toast(`They pressed ${{ tea: 'a packet of tea', sweets: 'a bag of sweets', candle: 'a candle', cheese: 'a piece of cheese' }[g]} into your hand.`, 'good', 5000), 1800); }
  if (!box) { document.body.append(box = el('div', 'hail')); setInterval(() => { if (modal()) box.classList.remove('on'); }, 150); } box.textContent = `“${h.t}”`; box.classList.add('on'); who = p; p.talk = 1; left = 2.6 + h.t.length * .055; speak('', h.t, { v: VOICE(p.s) }); wait = 110 + Math.random() * 90;
}

// ---------- the page in the ledger ----------
export function page(K9) {
  const f = fame(), nx = NAMES[f + 1], o = op(), bar = v => { const i = el('i'); i.style.width = clamp(v) * 100 + '%'; return el('div', 'meter', i); }, out = [], low = t => t.charAt(0).toLowerCase() + t.slice(1);
  out.push(K9.h4('How far your name has travelled'), el('div', 'repbox', el('div', 'hrow', el('b', '', NAMES[f][1]), el('span', 'v', nx ? `Renown ${Math.round(S.rep.renown)} of ${nx[0]}` : `Renown ${Math.round(S.rep.renown)}`)), bar(nx ? (S.rep.renown - NAMES[f][0]) / (nx[0] - NAMES[f][0]) : 1), el('small', '', `Renown brings richer customers and better orders, and makes people bid higher for your work.${[5, 6, 7].filter(i => i <= f).map(i => ' ' + FAME[i]).join('')}`)));
  out.push(K9.h4('What people say about you'), o.k.length ? el('div', 'repgrid', o.k.map(k => el('div', 'repbox' + (TRAIT[k].bad ? ' bad' : ''), el('b', '', TRAIT[k].n), el('small', '', TRAIT[k].d + '.')))) : el('p', 'note', 'Nothing in particular yet. They notice how you work: whether your prices are fair, whether you finish things on time, and what you’re best at.'));
  out.push(K9.h4('What each part of town thinks of you'), el('div', 'repgrid', Object.keys(PLACE).filter(knows).map(p => { const q = PLACE[p], v = opinion(p), best = o.m[p] || 0; return el('div', 'repbox', el('div', 'hrow', el('b', '', q.n), el('span', 'v', LV[level(p)])), bar(v / 100), el('small', '', `${q.d}. What counts: ${low(q.how)}${q.more?.() || ''}.`), ...q.p.slice(0, best).map(t => el('small', 'has', t + '.')), best < 4 ? el('small', 'nxt', `As ${['', 'somebody they know', 'a welcome guest', 'a friend', 'one of them'][best + 1]}: ${low(q.p[best])}.`) : null); })), Object.keys(PLACE).some(p => !knows(p)) ? el('p', 'note', Object.keys(PLACE).some(knows) ? 'You haven’t met the people from the other parts yet. Once you have, you’ll read here what they think of you as well.' : 'You’re new here, and nobody in town knows you yet. Once they do, you’ll read here what they think of you.') : null);
  return out;
}
