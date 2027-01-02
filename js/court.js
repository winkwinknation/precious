// Going out with somebody: who you can ask, where you go together, and what comes of it. What people say is in courtlines.js, living together and children are in family.js.
// S.love: p { who: { h hearts, d points, last (the day you last went out), n (how often), st ('date', 'steady', 'home', 'told', 'ex'), at (the last places), sc { scene: day }, u { moment: 1 }, since, x (the day it ended) } }, on (whom you are with, and nobody else), home (who lives with you), ring, kids
import { rankAny, S, DESIGNS, lvOf, pay, earn, changed, room, itemName, commission, GEMS } from './state.js';
import { el, btn, toast, close, crowns, fade, talk, modal } from './ui.js';
import { sfx } from './audio.js';
import * as P from './panels.js';
import { FOLK, more, nm, TRIN } from './folk.js';
import { birthday } from './events.js';
import { manners, start9 } from './story.js';
import { CAST, Person, SKIN } from './people.js';
import { soft, say as sayStat, onYou } from './wear.js';
import { gain, level, need } from './skills.js';
import * as Town from './townlife.js';
import { away as rooms } from './indoors.js';
import { ground } from './city.js';
import { addBoards } from './timber.js';
import { WHOM, DATE } from './courtlines.js';
import { hasRoom } from './manor.js';

let G = null, D = null; // D: the evening that is going on right now
const wait = ms => new Promise(r => setTimeout(r, ms)), up1 = t => t[0].toUpperCase() + t.slice(1), anyOf = L => L[Math.floor(Math.random() * L.length)];
export const love = () => { const l = S.love ||= {}; l.p ||= {}; l.kids ||= []; return l; }, by = k => S.love?.p?.[k];
export const NEED = [0, 0, 12, 30, 55, 85], X = [0, .5, .8, 1.1, 1.6, 2.1]; // points for every heart, and how strong what they do for you is
const going = q => q && ['date', 'steady', 'home'].includes(q.st);
export const hearts = k => going(by(k)) ? by(k).h : 0, sweet = () => Object.keys(S?.love?.p || {}).filter(k => going(S.love.p[k])), partner = () => S?.love?.home || null;
export const WHO = Object.keys(WHOM), heartsOf = n => '\u2665'.repeat(n) + '\u2661'.repeat(5 - n);
// {n} {he} {him} {his} in a line
export const fill = (t, k) => { const f = CAST[k]?.f, W = { n: WHOM[k]?.n || nm(k), he: f ? 'she' : 'he', him: f ? 'her' : 'him', his: f ? 'her' : 'his' }; return t.replace(/\{(\w+)\}/g, (m, w) => { const q = W[w.toLowerCase()]; return q ? /^[A-Z]/.test(w) ? up1(q) : q : m; }); };

// ---------- what each of them does for you ----------
export const PERK = { corwin: ['swift', 'steady'], florian: ['charm', 'price'], barnaby: ['learn', 'luck'], anselm: ['touch', 'time'], bram: ['dig', 'bag'], tamsin: ['first', 'order'], soraya: ['carat', 'bid'], henrike: ['wheel', 'night'], philippa: ['fame', 'clear'], roz: ['trip', 'tip'], hesper: ['keep', 'sale'] };
const force = k => X[hearts(k)] * (S.love?.wed?.k === k ? 1.45 : by(k)?.st === 'home' ? 1.2 : 1);
export const gives = () => sweet().flatMap(k => PERK[k].map(s => [s, force(k)]));
export const perkText = (k, x = force(k)) => PERK[k].map(s => sayStat(s, soft(s, x))).join('. ') + '.';
// What the one who lives with you leaves on the table, every third morning. Small things: r is your rank, from 0 to 4.
const G3 = (a, r) => a[Math.min(r, a.length - 1)], TREAT = {
  corwin: r => { if (room('ingot') < 1) return; S.ingots.push({ comp: { ag: 1 }, mass: G3([40, 60, 90, 120, 160], r), q: .84 }); return 'Corwin has cast a bar of silver for you before breakfast. It is very neat work.'; },
  florian: () => { if (S.orders.length > 8) return; const c = commission(Math.random, null, 1.25); c.sent = 1; S.orders.push(c); return `Florian has talked a customer of his into ordering from you: ${c.who}, for ${crowns(c.pay)}.`; },
  barnaby: () => { gain(need(level()) * .05); return 'Barnaby read to you over breakfast, about something that you needed to know.'; },
  anselm: r => { addBoards(anyOf(['cherry', 'walnut', 'oak']), G3([2, 2, 3, 4, 5], r), .88, 0); return 'Anselm has brought a few good boards home, and stacked them in your shed.'; },
  bram: r => { const m = anyOf(['cu', 'ag', r > 1 ? 'au' : 'ag']), g = G3([90, 140, 200, 280, 360], r); if (room('ore') < g) return; S.ore[m] += g; return 'Bram came home with his pockets full of ore. He says that it had fallen off a cart.'; },
  tamsin: r => { S.rep.commons = Math.min(100, (S.rep.commons || 0) + 1); S.rep.renown += G3([2, 3, 4, 6, 8], r); return 'Tamsin has been telling the whole Commons about your work.'; },
  soraya: r => { if (room('gem') < 1) return; const T = Math.max(1, Math.min(4, (S.permit || 0) + 1)), L = Object.keys(GEMS).filter(g => GEMS[g].tier <= T && GEMS[g].tier >= T - 1 && !GEMS[g].odd), gem = anyOf(L); S.rough.push({ gem, ct: 1.5 + Math.random() * (1 + r * .5), clarity: .7 + Math.random() * .2, seed: Math.floor(20 + Math.random() * 8000) }); return `Soraya has left a stone next to your cup. It is a rough ${GEMS[gem].name.toLowerCase()} from somewhere over the sea.`; },
  henrike: r => { const g = G3([60, 90, 130, 180, 240], r); if (room('ore') < g * 1.5) return; S.ore.cu += g; if (S.clocks?.length) S.clk = { ...S.clk, zn: Math.max(S.clk?.zn || 0, Math.min(4000, (S.clk?.zn || 0) + Math.round(g / 2))) }; return S.clocks?.length ? 'Henrike has brought you copper and calamine from the workshop, already weighed out for brass.' : 'Henrike has brought you some good copper from the workshop.'; },
  philippa: () => { const k = anyOf(Object.keys(TRIN)); S.trin[k] = (S.trin[k] || 0) + 1; return `Philippa has found ${TRIN[k].n[0].toLowerCase() + TRIN[k].n.slice(1)} in a cupboard at the museum. She thought that you might know somebody who would like it.`; },
  roz: () => { S.trin.cake = (S.trin.cake || 0) + 1; S.trin.cheese = (S.trin.cheese || 0) + 1; return 'Roz has packed you a cake and a cheese. \u201cFor you, or for somebody you like,\u201d says the note.'; },
  hesper: r => { const c = Math.round(Math.min(G3([60, 150, 400, 900, 1800], r), 20 + S.money * .008)); earn(c); return `Hesper has put some of your money to work, and there are ${crowns(c)} more than there were.`; },
};
export function morning(L) { const k = partner(), q = k && by(k); if (!q || S.day < (q.gd || 0)) return; q.gd = S.day + (S.love.wed ? 2 : 3); const t = TREAT[k](rankAny()); if (t) { L.push(t); changed('stock'); } }

// ---------- asking ----------
const MAX = 3, alone = () => !S.love?.on;
const canAsk = k => { const q = by(k); return !going(q) && q?.st !== 'told' && alone() && lvOf(k) >= 3 && (!q?.x || S.day >= q.x + 10); };
export const start = k => { love().p[k] = { h: 1, d: by(k)?.d ? 6 : 0, last: 0, n: 0, st: 'date', at: [], sc: {}, u: {}, since: S.day }; changed('wear'); };
const face = k => () => (['indoors', 'hollin', 'alder', 'forest', 'shore'].includes(G.mode) ? G.cur.ppl?.[k]?.p : G.city.npc?.[k])?.headPos();
function askOut(k) {
  if (sweet().length >= MAX) return G.say(k, 'I\u2019d like that. But don\u2019t you already see rather a lot of people? Ask me again when you\u2019ve made up your mind.', [{ t: 'Goodbye', fn: () => close() }]);
  start(k); sfx('quest'); (S.log ||= []).push(`Day ${S.day}. You asked ${CAST[k].n} to go out with you, and the answer was yes.`); G.save();
  G.say(k, WHOM[k].yes[0], [{ t: 'Where shall we go?', fn: () => where(k) }, { t: 'I\u2019ll come by and pick you up', note: 'Another time', fn: () => close() }]); toast(`${WHOM[k].n}: ${perkText(k)}`, 'good', 9000);
}
export const told = (k, t, fn) => ({ t, fn });
function options(k) {
  const q = by(k), o = [], H = fill('{him}', k); if (canAsk(k)) o.push({ t: q?.x ? `Ask ${H} whether you could try again` : `Ask ${H} to go out with you`, note: sweet().length ? 'You are seeing somebody else as well' : '', fn: () => askOut(k) });
  if (!going(q)) return o; const no = q.last === S.day; o.push({ t: 'Go out together', note: no ? 'You have already been out today' : `${heartsOf(q.h)}`, off: no, fn: () => where(k) });
  if (q.h > 4 && q.st === 'steady') o.push({ t: `Ask ${H} to live with you`, note: lacks() ? 'You are not ready for that yet' : 'You need the ring for this', fn: () => propose(k) });
  if (q.st !== 'home') o.push({ t: 'Say that you would rather just be friends', fn: () => part(k) }); return o;
}
function part(k) {
  const go = () => { const q = by(k); q.st = 'ex'; q.x = S.day; q.h = 0; if (S.love.on === k) S.love.on = null; changed('wear'); G.save(); G.say(k, WHOM[k].bye, [{ t: 'Goodbye', fn: () => close() }]); };
  P.sheet('Just friends?', fill('You would stop going out with {n}, and lose what {he} does for you. You would stay friends', k), () => el('div', 'acts', btn('Yes, tell ' + fill('{him}', k), go), btn('No', () => close(), { pri: 1 })), { size: 'small' });
}
// Whoever you did not choose says so the next time you meet
export function settle(k) { const l = love(); l.on = k; (l.nw ||= {}).steady = S.day; by(k).st = 'steady'; for (const q in l.p) if (q !== k && going(l.p[q])) l.p[q].st = 'told'; changed('wear'); }

// ---------- where to? ----------
const early = q => Math.max(0, q.h[0] - S.hour), late = q => S.hour >= q.h[1], O = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'], oc = h => `${O[h % 12]} ${h < 12 ? 'in the morning' : h < 18 ? 'in the afternoon' : 'in the evening'}`;
export function where(k) {
  const q = by(k), pl = WHOM[k].pl, knows = id => (q.k ||= {})[id];
  P.sheet(fill('Going out with {n}', k), `${heartsOf(q.h)}  It takes about two hours. Once a day`, () => [P.rows(...Object.entries(DATE).map(([id, d]) => { const ok = !d.ok || d.ok(S), shut = late(d), e = early(d), recent = q.at.includes(id), like = knows(id) ? [`{He} doesn\u2019t like it much there`, '', '{He} loves it there'][(pl[id] || 0) + 1] : '';
    return P.row(d.n, fill(ok ? `${d.d}${like ? ` ${like}.` : ''}${recent ? ' You were there only the other day.' : ''}` : d.no + '.', k), d.c ? crowns(d.c) : 'free', btn('Go', () => go(k, id), { pri: ok && !shut && S.money >= d.c, off: !ok || shut || S.money < d.c, note: !ok ? '' : shut ? 'Too late for today' : S.money < d.c ? 'You can\u2019t afford it' : e > .1 ? `Meet at ${oc(d.h[0])}` : '' })); }))], { size: 'mid' });
}

// ---------- the evening itself ----------
// Only one conversation is open at a time, and each of these waits for its answer.
const put = (name, role, text, opts, pitch) => new Promise(r => { talk(name, role, text, opts.map((o, i) => ({ t: o, fn: () => r(i) })), { pitch, quiet: !pitch, onClose: () => { G.face = null; r(-1); } }); if (D?.p) G.face = () => D?.p?.headPos(); });
const says = (t, o = ['Go on']) => put(CAST[D.k].n, '', fill(t, D.k), o, CAST[D.k].pitch || 1), tells = (t, o = ['Go on']) => put(DATE[D.id].t || DATE[D.id].n, '', fill(t, D.k), o.map(q => fill(q, D.k)), 0);
const mix = L => { const a = [...L]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
rooms.hide = k => D?.k === k; // while somebody is out with you, they are not at work
const trip = d => ({ city: () => G.toCity([...d.me, 0]), room: () => G.toRoom(d.id), garden: () => G.toGarden(), hollin: () => G.toHollin([...d.me, 0]), shop: () => G.toShop('thale') })[d.at]();
// called as soon as the new place is there, and before anybody can see it
export function arrived(cur) {
  if (!D || D.p || !cur?.scene) return; const d = DATE[D.id], w = cur.w, y = (x, z) => d.at === 'city' ? ground(x, z) : cur.floor?.(x, z) ?? 0, [x, z] = d.me, [a, b] = d.them;
  w.pos.set(x, y(x, z), z); w.vel.set(0, 0, 0); w.yaw = Math.atan2(x - a, z - b); w.pitch = -.03; const p = D.p = new Person(CAST[D.k], cur.scene); p.place(a, y(a, b), b, Math.atan2(x - a, z - b)); p.act = 'clasp'; p.update(.5); D.cur = cur; glow(p, d.at === 'room' || d.at === 'shop' ? .065 : .03);
  if (d.at === 'city') { const n = G.city.npc?.[D.k]; if (n) { n.trip = null; n.place(-420, 0, 420, 0); } }
}
// A little light on the face, so that you can see who you are talking to by candlelight
const glow = (p, k) => { for (const q of p.own || []) if (q.emissive) q.emissive.setHex(SKIN[p.s.skin ?? 0]).multiplyScalar(k); };
export function tick(dt) { if (!D?.p || G.cur !== D.cur) return; const { p, cur } = D; p.look = cur.camera.position; p.talk = document.querySelector('.talk .opts:empty') && D.voice ? .3 : 0; p.update(dt); }
async function go(k, id) {
  if (D || G.busy) return; const d = DATE[id], q = by(k); if (late(d) || !pay(d.c)) return; close(true); const e = early(d); if (e) G.clock(e);
  D = { k, id, got: 0 }; q.last = S.day; q.n++; try { await trip(d); if (!D.p) arrived(G.cur); while (modal()) await wait(150); /* a note that comes up there the first time */ await evening(k, id, q); } catch (er) { console.error(er); } await home(k, q);
}
const LAST = { good: ['You take the long way home, and neither of you says that it is the long way.', 'You walk {him} to {his} door. {He} turns round on the step once more, and nearly drops the key.', '{n} says goodnight, walks off, comes back and says it again.', 'You stay much longer than you had meant to. When you leave, the lamps are already being turned down.'], fine: ['You walk back together as far as the corner. It has been a nice evening.', '{n} thanks you for the evening, and means it.', 'You say goodnight. {He} waves from the end of the street.'], poor: ['You say goodnight a bit early. It will go better next time.', '{n} says thank you, politely, and goes home. It wasn\u2019t your best evening.'] };
const DAY = { good: ['You take the long way back, and neither of you says that it is the long way.', '{n} says goodbye, walks off, comes back and says it again.', 'Both of you should have been back at work half an hour ago.'], fine: ['You walk back together as far as the corner. It has been nice.', '{n} thanks you, and means it.', '{He} waves once more before {he} turns the corner.'], poor: ['{n} says thank you, politely, and goes back to work. It will go better next time.', 'You say goodbye a bit early. It has gone better before.'], kiss: ['Before {he} goes back to work, {n} kisses you. Then {he} looks as if {he} were more surprised about it than you are.', '{n} kisses you goodbye, and it takes a while.', '{He} holds on to your hand until the last possible moment.', 'You kiss goodbye at the corner, until somebody walks past and coughs.'] };
const KISS = ['Before {he} goes in, {n} kisses you. Then {he} looks as if {he} were more surprised about it than you are.', '{n} kisses you goodnight, and it takes a while.', '{He} holds on to your hand until the last possible moment.', 'You kiss goodnight under the lamp by {his} door, until somebody opens a window and coughs.'];
// The lines that belong to a new heart
const SCENE = { 2: 's2', 3: 's3', 4: 'steady', 5: 'love' };
async function evening(k, id, q) {
  const day = S.hour < 18, E = day ? DAY : LAST, kiss = day ? DAY.kiss : KISS, end = [day ? 'See you soon' : 'Goodnight'], d = DATE[id], W = WHOM[k], taste = W.pl[id] || 0, again = q.at.includes(id), bd = birthday(k); (q.k ||= {})[id] = 1; D.voice = 1;
  D.got += (taste > 0 ? 5 : taste < 0 ? 0 : 3) - (again ? 2 : 0) + (bd ? 4 : 0);
  await says(bd ? 'You remembered that it\u2019s my birthday! I didn\u2019t think that anybody would.' : again ? 'Here again? It\u2019s nice, but next time I\u2019d like to see something else with you.' : W.go[taste > 0 ? 0 : taste < 0 ? 2 : 1]);
  const answer = async (A, line) => { const L = mix(A), i = await line(L.map(a => fill(a[0], k))), a = L[Math.max(0, i)], t = W.tr[a[1]] || 0; D.got += t > 0 ? 4 : t < 0 ? 0 : 2; return [a, t]; };
  // something happens, and you both do something about it
  const M = d.M.map((m, i) => [m, `${id}${i}`]).filter(m => !q.u[m[1]]), [m, key] = M.length ? M[0] : [anyOf(d.M), '']; if (key) q.u[key] = 1; const moment = async ([t, A]) => { D.voice = 0; const [a, s] = await answer(A, o => tells(t, o)); await tells(a[2]); D.voice = 1; await says(anyOf(s > 0 ? W.up : s < 0 ? W.no : W.ok)); };
  await moment(m);
  // and then they ask you something, as long as they have something to ask
  const nx = q.n % 2 ? W.ask.findIndex((a, i) => !q.u['a' + i] && !(/Thale, I mean/.test(a[0]) && start9.here?.() === false)) : -1; if (nx >= 0) { q.u['a' + nx] = 1; const [t, A] = W.ask[nx], [a] = await answer(A, o => says(t, o)); D.voice = 0; await tells(a[2]); }
  else { const m2 = d.M.find((x, i) => x !== m && !q.u[id + i]) || d.M.find(x => x !== m); q.u[id + d.M.indexOf(m2)] = 1; await moment(m2); }
  const cap = q.h < 5 ? NEED[q.h + 1] + 6 : 200; q.d = Math.min(cap, q.d + Math.max(0, D.got)); const next = q.h < 5 && q.d >= NEED[q.h + 1] ? q.h + 1 : 0; D.voice = 1;
  if (!next) { D.voice = 0; return void await tells(anyOf(q.h > 2 && D.got > 7 ? kiss : D.got > 9 ? E.good : D.got > 5 ? E.fine : E.poor), end); }
  if (next < 4) { for (const t of W[SCENE[next]]) await says(t); q.h = next; D.up = 1; D.voice = 0; return void await tells(anyOf(next > 2 ? kiss : E.good), end); }
  if (next === 4) { const i = await says(W.steady, ['Yes. Only you', 'Give me a little more time']); if (i !== 0) return void await says('Of course. Take the time you need. I\u2019ll ask you again.', end); settle(k); q.h = 4; D.up = 1; D.voice = 0; return void await tells(anyOf(kiss), end); }
  for (const t of W.love) await says(t); const i = await tells('{n} looks at you, and waits.', ['\u201cI love you, too.\u201d', 'Kiss {him}']); q.h = 5; D.up = 1; await tells(i === 1 ? 'You kiss, and for quite a while nobody says anything at all. Then you say it as well.' : 'You say it. It is easier than you had thought. {n} laughs, and wipes {his} eyes, and says that {he} knew.', end);
}
async function home(k, q) {
  const was = D; close(true); G.busy = true; await fade(true); q.at = [D.id, ...q.at].slice(0, 2); const d = DATE[D.id]; if (D.p) { glow(D.p, 0); D.p.dispose(); } D = null; G.face = null; G.clock(d.long || 2); G.cur?.folk?.(true); G.cur?.light?.(true); await fade(false); G.busy = false;
  if (was.up) { changed('wear'); sfx('quest'); toast(`${heartsOf(q.h)}  ${fill(['', '', '{n} is very fond of you.', '{n} is in love with you, and is trying not to show it.', 'You and {n} are together now.', '{n} loves you.'][q.h], k)}`, 'good', 8000); toast(`${WHOM[k].n}: ${perkText(k)}`, 'good', 10000); (S.log ||= []).push(`Day ${S.day}. ${fill(['', '', 'You and {n} have grown fond of each other.', '{n} told you something that {he} had never told anybody.', 'You and {n} are together.', '{n} told you that {he} loves you.'][q.h], k)}`); if (q.h === 5) setTimeout(() => toast(fill(`You could ask {n} to live with you at Hollin House. ${lacks() || ''}`, k), '', 11000), 1500); }
  else toast(was.got > 9 ? `A lovely time. You have grown closer.` : was.got > 5 ? 'That was nice.' : 'It could have gone better, but you got a little closer.', 'good', 5000);
  G.save();
}
// While you are out, a present counts for the heart as well
export const present = (k, n, s) => { const q = by(k); if (!going(q) || q.h > 4 || s < 1) return; q.d = Math.min(NEED[q.h + 1] + 6, q.d + n * .3); };

// ---------- moving in ----------
const bed = () => S.mn?.put?.sui1, fine = i => DESIGNS[i.design]?.kind === 'Ring' && !i.by && i.q >= .8 && !onYou(i), ringsOf = () => (S.items || []).filter(fine);
export const lacks = () => { const L = []; if (!hasRoom('msuite')) L.push(S.mn?.own ? 'finish the large bedroom behind the gallery' : 'have a house with a large bedroom'); else if (!bed()) L.push('put a four-poster bed into the large bedroom'); return L.length ? `First you have to ${L.join(', and ')}.` : ''; };
function propose(k) {
  const no = lacks(); if (no) return G.say(k, k === 'henrike' || k === 'philippa' ? 'With you? All the time? I\u2019d love to. But where would we live? I can\u2019t imagine us both in the room over your workshop.' : 'Live together? I\u2019d like that very much. But where? There\u2019s hardly room for one person over your workshop.', [{ t: 'I\u2019ll find us somewhere', note: no, fn: () => close() }]);
  const L = ringsOf(); if (!L.length) return P.note('A ring', ['You don\u2019t want to ask that with empty hands. It should be a ring, and it should be one that you have made yourself.', 'A good one, judged 80 or better. It has to be in your store, not on your own finger or in the shop window.'], null, 'All right');
  G.choose(fill('Which ring is for {n}?', k), L, it => { G.take(it); const l = love(); l.ring = { n: itemName(it), q: it.q, k }; l.home = k; l.on = k; (l.nw ||= {}).home = S.day; by(k).st = 'home'; by(k).in = S.day; by(k).gd = S.day + 2; changed('wear'); sfx('quest'); (S.log ||= []).push(`Day ${S.day}. ${CAST[k].n} moved into Hollin House.`); G.save();
    G.say(k, WHOM[k].move, [{ t: 'Take ' + fill('{his} hand', k), fn: () => P.note(fill('{n} is moving in', k), [fill('Two days later there is a cart in the drive, and most of the lane has come along to carry things. It is done in an hour, and then nobody wants to go home.', k), fill('From now on {n} lives with you at Hollin House. During the day {he} goes to work as always. In the mornings, in the evenings and at night you will find {him} at home.', k), hasRoom('mnurs') ? 'There is a small room next to yours. Maybe you should talk about that some time.' : 'There is another small room behind yours. It must have been a child\u2019s room once.'], null, 'Welcome home') }]); toast(`${WHOM[k].n}: ${perkText(k)}`, 'good', 10000); });
}

// ---------- for the ledger, the journal and the rest ----------
export function active() {
  const L = []; for (const k of sweet()) { const q = by(k); if (q.st === 'steady' && q.h > 4) { const no = lacks(); L.push({ t: fill('A home for two', k), at: !no && ringsOf().length ? k : undefined, s: no ? fill(`{n} would like to live with you. ${no}`, k) : ringsOf().length ? fill('You have a ring that’s beautiful enough. Ask {n} to live with you.', k) : fill('The room is ready. Make a ring that is judged 80 or better, and ask {n} to live with you.', k) }); } } return L;
}
export function line(k) { // under a name in the list of people
  const q = by(k); if (!WHOM[k]) return null; if (going(q)) return el('small', 'has love', `${heartsOf(q.h)} ${S.love.wed?.k === k ? 'Married to you.' : q.st === 'home' ? `${S.love.eng ? 'You are engaged. ' : ''}Lives with you at Hollin House.` : q.st === 'steady' ? 'You are together.' : `You are going out${q.last === S.day ? '' : '. You could do something together today'}.`} ${perkText(k)}`);
  if (!alone() || q?.st === 'told') return null; const l = lvOf(k); return l < 1 ? null : el('small', '', l < 3 ? fill('Once {he} is a close friend, you could ask {him} to go out with you.', k) : fill(`You could ask {him} to go out with you. ${up1(perkText(k, X[1]))}`, k));
}
export const inside = () => !!D;
export function bind(g) {
  G = g; for (const k of WHO) { const was = more[k]; more[k] = () => [...(was?.() || []), ...options(k)]; }
  manners.push(k => { const q = by(k); if (q?.st !== 'told') return false; q.st = 'ex'; q.x = S.day; q.h = 0; G.save(); G.say(k, `I\u2019ve heard about you and ${WHOM[S.love.on]?.n || 'somebody else'}. ${WHOM[k].bye}`, [{ t: 'Goodbye', fn: () => close() }]); return true; });
  Town.extra.push(['Somebody close to you', { gives }]);
}
void FOLK; void face;
