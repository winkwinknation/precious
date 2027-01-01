// Golems, the rules: what they are made of, how good they are, how much mana they need, how they learn, and what they do all day. The windows are in golemui.js, the bodies in golemkit.js.
// They do the same jobs as people, by the same functions (staff.js). They cost no wages. They need mana, and without it they sit down and wait.
// A golem is never better than whoever made it: never above the average of your own five best pieces in that craft.
// S.go: { hall: day, L: [golems], P: [parts on the shelf], id, made, pipe: day, eve: 1 }
import { S, DESIGNS, METALS, GEMS, changed, canGo, room as roomFor } from './state.js';
import { clamp } from './core.js';
import * as C from './staff.js';
import { hardness } from './arms.js';
import { isArms } from './arms.js'; import { isClock } from './clocks.js'; import { isWood } from './joins.js';
import { sk, gain, XP } from './skills.js';
import { LEVELS } from './mine.js';
import * as Eng from './engine.js';
import { plots, plot, reags, addReag, have, takeHerb } from './herbs.js';
import { knows } from './spells.js';

const { POST } = C, r3 = q => Math.round(clamp(q) * 1000) / 1000;
export const go = () => S.go ||= { hall: 0, L: [], P: [], id: 1, made: 0, pipe: 0 };
export const own = () => !!S?.go?.hall, all = () => S?.go?.L || [], PRICE = 3e6, PIPE = 1.5e6, BUILD = 150000, REFIT = [0, 0, 300000, 700000, 1400000], MAXL = 10, MAXN = 12;
export const byId = id => all().find(p => p.id === id), rom = g => ['', 'I', 'II', 'III', 'IV'][g];

// ---------- the eight kinds ----------
// posts: where it can work. w: what its word needs from the enchanting table: two elements and what else goes in. d: what it does. a: what people say about it
export const KIND = {
  tender: { n: 'Tender', posts: ['furnace', 'blow'], e: ['ember', 'dawn'], d: 'Looks after the furnace, and pours bars.', a: 'It isn’t afraid of the fire, and it never forgets the time.' },
  handler: { n: 'Handler', posts: ['bench', 'wheel', 'clocks', 'cutg', 'sew'], e: ['dawn', 'moon'], d: 'Has four arms, and does everything that needs quiet hands: at the jeweller’s bench, the cutting wheel, the clock bench or the cutting table.', a: 'Two of its hands hold the work, and the other two hold the tools.' },
  hammerer: { n: 'Hammerer', posts: ['smithy'], e: ['ember', 'root'], d: 'Forges weapons and armour in the smithy.', a: 'It hits the same spot every time.' },
  joiner: { n: 'Joiner', posts: ['joinery'], e: ['root', 'tide'], d: 'Saws, planes and builds in the joinery.', a: 'It keeps a pencil behind its ear, because Hugh does.' },
  woodward: { n: 'Woodward', posts: ['forest'], e: ['root', 'moon'], d: 'Fells trees and brings the logs to your yard.', a: 'Birds sit down on it when it stands still for long enough.' },
  clerk: { n: 'Clerk', posts: ['stall', 'shop', 'stand', 'armoury', 'show', 'gshow'], e: ['dawn', 'storm'], d: 'Looks after your customers at any of your counters.', a: 'It can’t speak, but it listens so well that hardly anybody notices.' },
  digger: { n: 'Digger', posts: ['dig'], e: ['root', 'storm'], d: 'Goes down into the mine by itself, and brings back ore and coal.', a: 'It wipes its feet before it comes in.' },
  steward: { n: 'Steward', posts: ['house'], e: ['tide', 'dawn'], d: 'Waters the garden, winds what has to be wound, and fills up the other golems.', a: 'It knows where everything is, and it puts things back.' },
  // The four that go with you (guards.js)
  shield: { n: 'Shieldbearer', guard: 1, posts: [], e: ['dawn', 'root'], d: 'Goes with you, and steps in front of you when something hits out at you.', a: 'It always walks on the side where the wall isn’t.' },
  lancer: { n: 'Lancer', guard: 1, posts: [], e: ['ember', 'storm'], d: 'Goes with you, and fights at your side with a lance.', a: 'It lowers its lance in front of every door, because of the lintel.' },
  slinger: { n: 'Slinger', guard: 1, posts: [], e: ['moon', 'storm'], d: 'Goes with you, stays behind you, and hits things from a distance.', a: 'It catches the stone again every time. You’ve never seen how.' },
  lamper: { n: 'Lamp-bearer', guard: 1, posts: [], e: ['tide', 'moon'], d: 'Goes with you, lights the way, and keeps you on your feet.', a: 'It holds the lantern a little higher whenever you look at something.' },
};
export const KINDS = Object.keys(KIND), kinds = () => KINDS.filter(k => (!KIND[k].guard || S.go?.gd) && (!KIND[k].if9 || KIND[k].if9() || S.go?.L?.some(p => p.k === k))); // which ones you know about
Object.assign(POST, { dig: { n: 'The mine', g: 'out', j: 'Digger', gm: 1, own: () => own(), d: 'Digs for ore in the parts of the mine that you have opened, and brings coal for the engine.' }, house: { n: 'The house and the garden', g: 'out', j: 'Steward', gm: 1, own: () => own(), d: 'Waters the beds every morning and every evening, and fills up the golems from the well.' } });

// ---------- parts ----------
// k: which part. at: where it is made. n: what it is called. what: what it decides
export const PART = {
  plate: { d: 'gplate', n: 'Plates', n1: 'a set of plates', at: 'In the smithy', what: 'How strong it is. The metal decides its grade.', post: 'smithy' }, move: { d: 'gwork', n: 'Movement', n1: 'a movement', at: 'At the clock bench', what: 'How fast it works.', post: 'clocks' },
  arms: { d: 'wdgarms', n: 'Arms and hands', n1: 'a pair of arms', at: 'In the joinery', what: 'How well it works.', post: 'joinery' }, seat: { d: 'gseat', n: 'Setting for the heart', n1: 'a setting', at: 'At your jeweller’s bench', what: 'How little mana it needs.', post: 'bench' },
  word: { d: 'gword', n: 'Word', n1: 'a word', at: 'At the enchanting table', what: 'What it can do.', post: 'word' },
};
export const PK = Object.keys(PART), shelf = (k, w) => (S.go?.P || []).filter(p => p.k === k && (!w || p.w === w)).sort((a, b) => b.q - a.q);
export function addPart(k, q, o = {}) { const p = { id: go().id++, k, q: r3(q), ...o }; go().P.push(p); gain(XP.rank * .5); changed('golem'); return p; }
export const HARDG = [0, .6, .98, 1.45, 2.1], gradeOf = comp => { const h = hardness(comp) + .001; let g = 0; for (let i = 1; i < 5; i++) if (h >= HARDG[i]) g = i; return g; };
export const GRADE = ['', 'Copper or bronze', 'Black iron, or steel', 'Bonesilver, or something as hard', 'Heartiron'];
// The heart stone: how large it has to be for each grade
export const CARAT = [0, 5, 9, 14, 20], canHeart = (s, g = 1) => !s.keep && !s.heart && s.ct >= CARAT[g];
export const hearts = (g = 1) => S.stones.filter(s => canHeart(s, g)).sort((a, b) => b.ct * b.quality - a.ct * a.quality);
const GK = Object.keys(GEMS);
// What a golem is like. It comes from the kind of stone
export const NAT = {
  careful: ['Careful', 'It looks twice before it does anything. What it makes is judged a little higher, but it works more slowly.'], eager: ['Eager', 'It can’t wait to begin. It works faster, and needs a little more mana.'], curious: ['Curious', 'It wants to know how everything works, so it learns a third faster.'], stubborn: ['Stubborn', 'It doesn’t stop when it runs out of mana. It goes on at half speed.'],
  gentle: ['Gentle', 'People like to have it around. Everybody who works for you is happier.'], thrifty: ['Thrifty', 'It wastes nothing, and needs an eighth less mana.'], dreamy: ['Dreamy', 'It sometimes stops to look at things. Now and then it brings you something that it has found.'], proud: ['Proud', 'It wants people to see its work. What it makes sells for 4% more.'],
};
const NK = Object.keys(NAT); export const natOf = gem => NK[(GK.indexOf(gem) * 5 + 3) % NK.length];

// ---------- how good they are ----------
const CAP = [0, .80, .86, .91, .95], SPEED = [0, 1.3, 1.8, 2.4, 3.2], DAY = [0, 25, 40, 60, 90];
const avg5 = L => { const T = L.filter(q => q > 0).sort((a, b) => b - a).slice(0, 5); while (T.length < 5) T.push(Math.min(.62, (T.at(-1) || .62))); return T.reduce((a, b) => a + b, 0) / 5; };
// The average of your own five best in that craft
export const MAKER = {}; // post: () => how good you have been at it, for places from other files (foodcrew.js)
export function maker(post) { const B = S.book || {}, by = f => avg5(Object.keys(B).filter(d => DESIGNS[d] && f(d)).map(d => B[d])); return MAKER[post] ? avg5(MAKER[post]()) : post === 'furnace' ? avg5(Object.values(S.pr || {})) : post === 'wheel' ? avg5(Object.values(S.cq || {})) : post === 'smithy' ? by(isArms) : post === 'clocks' ? by(isClock) : post === 'joinery' ? by(isWood) : post === 'blow' ? by(d => DESIGNS[d].glass && !DESIGNS[d].cold) : post === 'cutg' ? avg5(Object.values(S.gl?.ck || {}).map(q => q.q || 0)) : post === 'bench' ? by(d => !isArms(d) && !isClock(d) && !DESIGNS[d].apart) : 1; }
export const IMP = { // your own spells, pressed into the silver of a golem. k: which kinds can use it
  quick: { d: 'It works 12% faster.', sp: .12, gd: 'Everything it does comes round 12% sooner.' },
  edge: { gd: 'Whatever it hits goes on burning for three seconds.' }, shard: { gd: 'Whatever it hits is a third slower for three seconds.' }, spark: { gd: 'Its blows jump over to a second enemy, with half the force.' }, skin: { gd: 'Blows do a fifth less harm to it.' }, mendl: { gd: 'It gives you a third more life each time.', gk: ['lamper'] }, hearth: { d: 'It works 8% faster, and people like to be near it.', sp: .08, nice: 1 }, eye: { d: 'What it makes is judged a point and a half better.', q: .015, k: ['tender', 'handler', 'hammerer', 'joiner'] }, warm: { d: 'It wastes less: every piece takes a tenth less metal.', save: .1, k: ['handler', 'hammerer'] },
  wind: { d: 'It needs 15% less mana.', m: .15, gd: 'It needs 15% less mana.' }, dream: { d: 'It learns while it stands still at night.', night: 1, gd: 'It learns while it stands still at night.' }, nightw: { d: 'It goes on working until ten in the evening.', late: 2 }, soothe: { d: 'People who work for you are happier.', nice: 2 },
  mood: { d: 'It sells a tenth more often.', often: .1, k: ['clerk'] }, true: { d: 'It gets 3% more for everything.', price: .03, k: ['clerk'] }, strong: { d: 'It carries a third more.', load: .34, k: ['digger', 'woodward'] }, rock: { d: 'Every few days it brings you a rough gem.', gem: 1, k: ['digger'] }, thumb: { d: 'It picks a few sprigs whenever it has been out.', herb: 1, k: ['steward', 'woodward'] },
};
export const places = p => [3, 6, 9].filter(l => p.lv >= l).length + (p.lv >= 9 ? sk('ofourth') : 0), imps = p => p.im || [], canImp = (p, k) => IMP[k] && knows(k) && !imps(p).includes(k) && (KIND[p.k].guard ? !!IMP[k].gd && !(p.k === 'lamper' && ['edge', 'shard', 'spark'].includes(k)) && (!IMP[k].gk || IMP[k].gk.includes(p.k)) : !!IMP[k].d && (!IMP[k].k || IMP[k].k.includes(p.k))), impD = (p, k) => KIND[p.k].guard ? IMP[k].gd : IMP[k].d;
const imp = (p, f) => (p.ey ? f === 'sp' ? .03 + .04 * p.ey.q : f === 'q' ? .008 * p.ey.q : 0 : 0) + imps(p).reduce((a, k) => a + (IMP[k]?.[f] || 0), 0) * (1 + .5 * sk('odeep')), has = (p, n) => p.nat === n;
export const qcap = p => CAP[p.g] - .12 * (1 - p.pt.arms.q) - .05 * (1 - (p.lv - 1) / (MAXL - 1)) + (has(p, 'careful') ? .015 : 0) + imp(p, 'q'), qual = p => clamp(Math.min(qcap(p), maker(p.post) + .01 * sk('opride')), .4, .97);
export const leader = p => p.lead && S.crew?.L.find(q => q.id === p.lead && q.leads?.includes(p.id)) || null;
export const speed = p => SPEED[p.g] * (.82 + .2 * p.pt.move.q) * (1 + .02 * (p.lv - 1)) * (leader(p) && C.here(leader(p)) ? 1.2 : 1) * (1 + .05 * sk('ojoint')) * (1 + imp(p, 'sp')) * (has(p, 'eager') ? 1.07 : has(p, 'careful') ? .95 : 1) * (p.mana > 0 ? 1 : .5);
export const perDay = p => DAY[p.g] * (1.14 - .28 * p.pt.seat.q) * (1 - .07 * sk('othrift')) * (1 - sk('w:gol')) * (1 - Math.min(.4, imp(p, 'm'))) * (has(p, 'eager') ? 1.08 : has(p, 'thrifty') ? .88 : 1);
export const maxOf = p => Math.round((60 + 12 * Math.pow(p.pt.heart.ct, .75) + 36 * (p.g - 1)) * (.8 + .3 * p.pt.heart.quality) * (1 + .15 * sk('oheart')));
export const tidy = p => { p.max = maxOf(p); p.mana = clamp(p.mana ?? p.max, 0, p.max); p.hand = Math.min(10, Math.round(p.g * 1.8 + p.lv * .4)); p.pace = Math.min(10, p.g * 2); p.trade = Math.min(10, 2 + p.g * 2 + (p.lv > 5 ? 1 : 0)); return p; };
export const awake = p => p.mana > 0 || has(p, 'stubborn'), days = p => p.mana / Math.max(1, perDay(p));
export const seller = p => ({ p, often: (1 + .07 * p.trade + .02 * p.pace) * (1 + imp(p, 'often')) * (sk('csell') ? 1.2 : 1), price: clamp(.80 + .017 * p.trade + imp(p, 'price'), .8, 1.05), kind: has(p, 'gentle') ? 1.3 : 1 });
export const tier = p => p.g, hoursOn = p => 13 + (sk('onight') ? 2 : 0) + imp(p, 'late');
export const nice = () => all().reduce((a, p) => a + (has(p, 'gentle') ? 2 : 0) + imp(p, 'nice'), 0) + (sk('both41') ? Math.min(4, all().length) : 0); // how much happier people are

// ---------- learning ----------
export const needX = l => Math.round(9 * 1.38 ** l);
export function learn(p, n) { if (p.lv >= MAXL) return; p.x = (p.x || 0) + n * (has(p, 'curious') ? 1.33 : 1) * (S.go.free ? 1.1 : 1) * (leader(p) ? 1.5 : 1); while (p.lv < MAXL && p.x >= needX(p.lv)) { p.x -= needX(p.lv); p.lv++; tidy(p); hooks.up(p); } if (p.lv >= MAXL) p.x = 0; }
export const hooks = { up: () => { }, did: () => { }, found: () => { } };
// It watches you: whenever you finish something with your own hands
export function watched(kind) { if (kind === 'clocks' && sk('both40')) for (const p of all()) if (p.post !== kind && awake(p)) learn(p, 1); for (const p of all()) if (p.post === kind && awake(p) && C.here(p)) learn(p, 1.5 + 1.5 * sk('owatch')); }

// ---------- where they work ----------
export const posts = p => KIND[p.k].posts.filter(k => POST[k].own());
// Whoever stands there already: a person has to make room first (golemui.js asks), another golem goes home
export function send(p, post) { if (post && !KIND[p.k].posts.includes(post)) return; if (post) { const q = C.at(post); if (q && q !== p) { p.post = null; C.aside(q, post); } } p.post = post || null; p.p = 0; p.why = ''; if (post) p.task = C.first(post); if (!post) unlead(p); changed('crew'); changed('golem'); }
export const maxLead = () => 2 + sk('ofore'), leads = q => (q.leads || []).map(byId).filter(Boolean);
export function lead(q, p) { if (leads(q).length >= maxLead()) return false; const o = leader(p); if (o) o.leads = o.leads.filter(i => i !== p.id); q.post = null; q.p = 0; (q.leads ||= []).push(p.id); p.lead = q.id; changed('crew'); changed('golem'); return true; }
export function unlead(p) { const q = leader(p); if (q) { q.leads = q.leads.filter(i => i !== p.id); if (!q.leads.length) delete q.leads; } delete p.lead; }
// Where a golem of this kind can go when it is new: the first place where nobody is
export const freePost = p => posts(p).find(k => !C.at(k)) || null;

// ---------- mana ----------
export function pour(p, n) { const g = Math.max(0, Math.min(n, p.max - p.mana)); p.mana += g; changed('golem'); return g; }
export function fillWell(L = all()) { const m = S.mg; let t = 0; for (const p of L.slice().sort((a, b) => days(a) - days(b))) { if (p.away > S.day) continue; const n = Math.min(m.well || 0, p.max - p.mana); if (n < 1) continue; p.mana += n; m.well -= n; t += n; } if (t) { changed('golem'); changed('own'); } return Math.round(t); }
export const lack = (L = all()) => Math.round(L.reduce((a, p) => a + p.max - p.mana, 0)), useDay = () => Math.round(all().filter(p => p.post).reduce((a, p) => a + perDay(p), 0));

// ---------- the two jobs that only golems have ----------
const OREH = { cu: .3, ag: .3, au: .3, pt: .7, ms: .9, eg: 1.2, dk: 1.8, fe: .9, sn: .3, co: 1.1, mg: .9, bs: 1.4, ri: 1.8, he: 2.2, ro: .4, ho: 1, sy: 1.5, be: 1.6, pk: 1.75, as: 1.95, ls: 1.8, ev: 2 };
export const digs = p => { const K = new Set(); LEVELS.forEach((l, i) => { if (canGo(i)) for (const [m] of l.ore || []) if (METALS[m]?.price && S.ore[m] !== undefined) K.add(m); }); const hard = [0, 1.05, 1.25, 1.9, 9][p.g]; return [...K].filter(m => (OREH[m] ?? 1) <= hard).sort((a, b) => METALS[b].price - METALS[a].price); };
export const perTrip = (p, m) => Math.round(260 * Math.pow(METALS[m].price, -.42) * (1 + imp(p, 'load')) / 10) * 10; // grams in three hours of a beginner
C.JOBS.dig = p => { const L = digs(p), T = p.task || {}, coal = T.coal !== 0 && Eng.own() && (Eng.eng().heap || 0) < Eng.heapMax() - 20, m = T.ore && L.includes(T.ore) ? T.ore : L[0]; p.alt = !p.alt; if (coal && (T.ore === 'coal' || !p.alt)) return { h: 3, do() { const n = Math.round(14 * (1 + imp(p, 'load'))); Eng.addCoal(n); p.n++; changed('stock'); return `${n} lumps of coal`; } }; if (T.ore === 'coal') return 'The coal heap is full'; const M = m; if (!M) return 'It is not strong enough for any of the rock down there'; const free = roomFor('ore'); if (free < 60) return 'The bins for the ore are full'; return { h: 3, do() { const g = Math.min(free, perTrip(p, M)); S.ore[M] = Math.round(((S.ore[M] || 0) + g) * 10) / 10; p.n++; if (imp(p, 'gem') && Math.random() < .10) hooks.found(p, 'gem'); changed('stock'); return `${g} grams of ${METALS[M].name.toLowerCase()} ore`; } }; };
C.JOBS.house = p => ({ h: p.rd === S.day ? 8 : 1.5, do() { const one = p.rd !== S.day; p.rd = S.day; let n = 0, f = 0; if (S.gd?.own) for (let i = 0; i < plots(); i++) { const q = plot(i); if (q.k && (q.w || 0) < .8) { q.w = 1; n++; } } const N = [0, 3, 5, 8, 12][p.g], L = all().filter(g => g !== p && g.max - g.mana > 8).sort((a, b) => days(a) - days(b)).slice(0, N); f = L.length ? fillWell(L) : 0; hooks.house?.(p); p.n++; changed('garden'); const G = `${L.length} ${L.length > 1 ? 'golems' : 'golem'} filled up`; return !one ? '' : f && n ? `the garden watered, and ${G}` : f ? G : n ? 'the garden watered' : ''; } });
export const oreN = m => METALS[m].name;

// ---------- an hour, and the morning ----------
export function hour(f = 1, h = S.hour) {
  if (!own()) return; const t = h % 24; for (const p of all()) {
    if (KIND[p.k].guard && !p.dmg && (p.hl ?? 1) < 1) p.hl = Math.min(1, p.hl + .09 * f);
    if (imp(p, 'night') && (t >= 22 || t < 6)) learn(p, .25 * f); if (!p.post || p.away > S.day || !POST[p.post].own()) continue; const end = 7 + hoursOn(p); if (t < 7 || t >= end || !awake(p)) { if (!awake(p)) p.why = 'It has run out of mana'; continue; }
    const busy = C.work(p, f); p.mana = Math.max(0, p.mana - perDay(p) / 13 * f * (busy ? 1 : .2)); if (busy) learn(p, .55 * f); if (p.mana <= 0 && !has(p, 'stubborn') && !p.low) { p.low = 1; hooks.low?.(p); } if (p.mana > p.max * .3) p.low = 0;
  }
}
const FOUND = ['a round white pebble', 'a snail shell', 'a button', 'the feather of a jay', 'a leaf that is red on one side', 'a rusty key', 'a marble', 'a chestnut'];
export function morning(L) {
  if (!own()) return; if (go().pipe) fillWell(); const made = [], low = [], idle = [];
  for (const p of all()) { if (p.back && p.back <= S.day) p.back = 0; if (p.did?.length) { made.push([p.nm, C.tally(p.did)]); p.did = []; } else if (p.why && p.post && p.mana > 0) idle.push([p.nm, p.why]); if (p.post && days(p) < 1) low.push(p.nm); if (has(p, 'dreamy') && S.day % 5 === p.day % 5 && S.day > p.day) hooks.gift?.(p, FOUND[(S.day + p.day) % FOUND.length], L); }
  if (made.length) L.push(`Your golems have been busy. ${made.map(q => `${q[0]}: ${q[1]}`).join('. ')}.`); for (const q of idle.slice(0, 2)) L.push(`${q[0]} had nothing to do: ${q[1][0].toLowerCase()}${q[1].slice(1)}.`);
  if (low.length) L.push(`${low.join(' and ')} ${low.length > 1 ? 'have' : 'has'} less than a day’s mana left. You can fill ${low.length > 1 ? 'them' : 'it'} up in the golem hall.`);
}

// ---------- building ----------
// What still has to be there before the hoist can start. w: the kind you want
export const NEEDR = { wax: 2, resin: 1 }, ROOT = 'fingerroot';
export function missing(w) { const L = []; for (const k of PK) if (!shelf(k, k === 'word' ? w : null).length) L.push(k); if (!hearts(1).length) L.push('heart'); if (!have(ROOT)) L.push('root'); for (const r in NEEDR) if ((reags()[r] || 0) < NEEDR[r]) L.push(r); return L; }
export const room = () => MAXN - all().length;
// c: { w: kind, plate, move, arms, seat, word: parts, heart: stone }
export function create(c, q, name) { const g = go(), use = p => { g.P = g.P.filter(o => o !== p); return p; }; const pt = {}; for (const k of PK) { const p = use(c[k]); pt[k] = { q: p.q, ...(p.comp ? { comp: p.comp } : {}), ...(p.wd ? { wd: p.wd } : {}) }; } const s = c.heart; S.stones = S.stones.filter(o => o !== s); pt.heart = { gem: s.gem, ct: s.ct, quality: s.quality, cut: s.cut, clarity: s.clarity, seed: s.seed, col: s.col }; takeHerb(ROOT, 1); for (const r in NEEDR) addReag(r, -NEEDR[r]);
  for (const k of ['plate', 'move', 'arms', 'seat']) pt[k].q = r3(pt[k].q * .8 + q * .2); /* how you put it together counts for a fifth */ const p = { id: 'g' + g.id++, gm: 1, k: c.w, nm: name, g: Math.max(1, gradeOf(pt.plate.comp)), lv: 1, x: 0, pk: [], post: null, task: {}, p: 0, n: 0, v: 0, did: [], why: '', day: S.day, mood: 60, nat: natOf(s.gem), pt, im: [], q }; while (p.g > 1 && s.ct < CARAT[p.g]) p.g--; tidy(p); p.mana = p.max; g.L.push(p); g.made++; name1(p); changed('golem'); changed('stock'); return p; }
// New plates of a harder metal. The stone may have to be larger, too
export const refitOf = p => { const P = shelf('plate').filter(q => gradeOf(q.comp) > p.g); return P.sort((a, b) => gradeOf(b.comp) - gradeOf(a.comp))[0] || null; };
export function refit(p, part, stone) { const g = go(); let to = gradeOf(part.comp); if (stone) { S.stones = S.stones.filter(o => o !== stone); const was = p.pt.heart; S.stones.push({ id: S.id++, gem: was.gem, ct: was.ct, quality: was.quality, cut: was.cut, clarity: was.clarity, seed: was.seed, col: was.col }); p.pt.heart = { gem: stone.gem, ct: stone.ct, quality: stone.quality, cut: stone.cut, clarity: stone.clarity, seed: stone.seed, col: stone.col }; } g.P = g.P.filter(o => o !== part); p.pt.plate = { q: part.q, comp: part.comp }; p.g = to; tidy(p); changed('golem'); changed('stock'); return p; }
// Golems are in the list of names, so that everything that says who sold or made something finds them. They are not in the list of people who look for work
export function name1(p) { Object.defineProperty(C.WHO, p.id, { configurable: true, enumerable: false, value: { get n() { return p.nm; }, gm: 1, k: KIND[p.k].posts[0], t: [], b: '', l: {} } }); }
export function wake() { if (S?.go) for (const p of all()) { name1(p); p.pk ||= []; tidy(p); } }
C.GM.of = { list: all, qual, speed, seller, tier, nice, load: (p, n) => Math.round(n * (1 + (p.g - 1) * .34) * (1 + imp(p, 'load'))), free: q => { for (const p of leads(q)) delete p.lead; delete q.leads; }, save: p => 1 - imp(p, 'save'), here: p => !(p.away > S.day) && awake(p), proud: p => has(p, 'proud') ? 1.04 : 1 };
export const chooseTask = (p, q) => { Object.assign(p.task, q); p.p = 0; p.why = ''; changed('golem'); };
// is it at its work now, and has it stopped for the night
export const asleep = p => !((h => h >= 7 && h < 7 + hoursOn(p))(S.hour % 24)), busyNow = p => awake(p) && !asleep(p) && !!p.post && C.busy(p);
