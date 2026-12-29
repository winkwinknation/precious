// Low Alder, the rules: how you get there, what the village needs and what that changes, Hanne's counter, Sefa's handles, the charcoal heap, the evenings by the fire, the children's game and the two graves.
// The place itself is in alder.js, the people and their words are in alderfolk.js, the inn is in alderinn.js. Everything is kept in S.vl.
import { THREE, clamp } from './core.js';
import { extra, S, DESIGNS, alloy, changed, earn, pay, lvOf, itemName, itemValue } from './state.js';
import { Alder, PLANTS, HIDE, SEATS, H, link } from './alder.js';
import * as F from './alderfolk.js';
import { WOOD, woodN, logs, takeLogs, boards, useBoards } from './timber.js';
import { JOINS } from './joins.js';

import { isClock } from './clocks.js';
import { PICK } from './forage.js';
import { PLANT, addReag, addSeed } from './herbs.js';
import { FOLK, warm } from './folk.js';
import { outNow, opens } from './hours.js';
import { say } from './story.js';
import { CROWD } from './people.js';
import { sk, gain, XP } from './skills.js';
import { el, btn, toast, close, crowns, fmt, fade, placeTitle } from './ui.js';
import * as P from './panels.js';
import * as Wood from './woodland.js';
import * as Cuts from './cuts.js';
import * as Eng from './engine.js';

import * as Inn from './alderinn.js';

import { sfx } from './audio.js';

let G = null, makeJob = null; const vl = () => S.vl ||= {}, pr = k => !!S.vl?.pr?.[k], hr = () => S.hour % 24, eve = () => hr() >= 18.5 || hr() < 1;
export const save = () => { changed('own'); G.save(); }, known = () => !!S?.vl?.st, met = () => !!S?.vl?.hi;
export const count = () => Object.keys(S.vl?.pr || {}).length, level = () => { const n = count(); return n >= 9 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0; };
export const done = k => pr(k); export const told = i => !!S.vl?.tl?.includes(i);
const list = L => L.length < 2 ? L[0] || '' : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1];
// What the village does for your work in the forest. woodland.js asks for these
export const logsMore = () => !S?.vl ? 0 : (pr('bell') ? 2 : 0) + (pr('ferry') ? 3 : 0) + (lvOf('dagny') > 1 ? 1 : 0) + (S.vl.sup === S.day ? 1 : 0);
const key = it => it.heir ? 'h:' + it.heir : it.id;
export const fits = it => !!(it && !it.lent && S?.vl?.hdl?.[key(it)]);
// ---------- bows: what Sefa Lind asks for before she shows you (alderfolk.js) ----------
const ARR = 240, QUIV = 60, arrN = () => S.xb?.a || 0, addArr = n => { const x = S.xb ||= { n: 0, P: [] }; x.a = Math.min(QUIV, (x.a || 0) + n); };
export const bows = { step: () => !S.joins?.includes('wdlongbow') ? S.own.wood && (S.up.wsteam || 0) > 0 ? 1 : 0 : S.joins.includes('wdrecurve') ? 4 : (S.book?.wdlongbow || 0) >= .695 ? 3 : 2, can: () => boards('yew') >= 2, note: () => `She needs two boards of yew. You have ${boards('yew')}`,
  learn(k) { if (!k) { useBoards('yew', 2); addArr(12); } const d = k ? 'wdrecurve' : 'wdlongbow'; if (!S.joins.includes(d)) S.joins.push(d); warm('sefa', 8); gain(XP.favour); sfx('quest'); toast(k ? 'You can now make a bow with curled tips at the bench in the joinery.' : 'You can now make a longbow at the bench in the joinery, and arrows as well. Put it on like any other weapon.', 'good', 9000); changed('own'); G.save(); },
  arrowNote: () => arrN() + 12 > QUIV ? `You have ${arrN()}, and the quiver holds ${QUIV}` : `${crowns(ARR)}. You have ${arrN()}`, buy() { if (arrN() + 12 > QUIV) return toast(`You have ${arrN()} arrows, and the quiver only holds ${QUIV}.`, 'bad'); if (S.money < ARR) return toast('You can\u2019t afford that.', 'bad'); pay(ARR); addArr(12); sfx('coins', 3); toast(`You have ${arrN()} arrows now.`, 'good'); changed('stock'); } };
export const pow = it => !S?.vl ? 1 : (fits(it) ? 1.06 : 1) * (lvOf('sefa') > 2 ? 1.04 : 1) * (S.vl.nd === S.day ? 1.08 : 1);
export const finer = () => S?.vl?.rod ? .05 : 0;
export function rod() { vl().rod = S.day; gain(XP.rank); sfx('quest'); toast('Isolde Marrin\u2019s measuring rod. All the wood that you bring home is of better quality from now on.', 'good', 9000); save(); }

// ---------- the thread that you follow ----------
export function step(t) { const v = vl(); if (t) v.tk = t; else if (!v.nm) delete v.tk; save(); }
export const active = () => {
  const v = S.vl, L = []; if (!v?.st) return L; if (!v.hi) return [{ t: 'A leaf on a board', s: 'Low Alder, the village on the other side of the river, needs somebody with an axe. The way there starts at the forest gate at Hollin End.', at: 'gerda' }];
  if (v.nm > 0 && v.nm < 7) L.push({ t: 'Two stones without names', s: v.nm === 6 ? 'Take the name board to the two graves in Low Alder. The village will come in the evening, from five o\u2019clock.' : v.tk || '', at: 'gerda' }); if (v.sticks && !pr('alders')) L.push({ t: 'Young alders for the bank', s: `Plant the six young alders along the river in Low Alder, where the sticks with the red rags are. ${Object.keys(v.al || {}).length} of 6 are in the ground.`, at: 'gerda' }); return L;
};

// ---------- what the village needs ----------
const pieces = (...d) => S.items.filter(i => d.includes(i.design)).sort((a, b) => itemValue(a) - itemValue(b)), bars = f => S.ingots.filter(b => !b.ps && b.mass >= 200 && f(b.comp)).sort((a, b) => a.mass - b.mass);
const isBr = c => alloy(c).name === 'Bronze', isFe = c => (c.fe || 0) >= .9, nB = (n, k) => `${n} boards of ${woodN(k).toLowerCase()}`, BIG = ['wdlow', 'wdbed', 'wdgrand'];
const bd = (k, n) => ({ t: `${nB(n, k)}. You have ${boards(k)}`, ok: boards(k) >= n, pay: () => useBoards(k, n) }), br = (n, f, t) => { const B = bars(f); return { t: `${t}. You have ${B.length}`, ok: B.length >= n, pay: () => { for (const b of B.slice(0, n)) S.ingots.splice(S.ingots.indexOf(b), 1); changed('stock'); } }; };
const pc = (n, t, ...d) => { const L = pieces(...d); return { t: `${t}. You have ${L.length}`, ok: L.length >= n, pay: () => L.slice(0, n).forEach(G.take) }; };
const one = (t, L, title) => ({ t: `${t}. You have ${L().length}`, ok: L().length > 0, ask: cb => G.choose(title, L(), cb), pay: it => G.take(it) });
export const NEED = {
  wood: { n: 'Fill the wood store', who: 'berit', d: 'It stands next to the green, and at the moment you can see right through it.', get: () => { const n = logs('birch') + logs('pine'); return [{ t: `20 logs of birch or pine, in any mixture. You have ${n}`, ok: n >= 20, pay: () => takeLogs('birch', 20 - takeLogs('pine', Math.min(20, logs('pine')))) }]; }, fx: 'Hanne Voll pays a tenth more for what you gather.' },
  roof: { n: 'Mend the roof of the inn', who: 'anders', d: 'Two holes, nine buckets, and a landlord who has stopped looking up.', get: () => [bd('pine', 16)], fx: 'A bed and supper at the Dry Boot cost you nothing any more.' },
  table: { n: 'A long table for the green', who: 'hanne', d: 'So that everybody can eat together. Make it at the bench in the joinery.', get: () => [pc(1, 'One table', 'wdtable'), pc(2, 'Two benches', 'wdbench')], fx: 'You make friends twice as fast on the evenings by the fire.' },
  bell: { n: 'A new bell for the ferry', who: 'dagny', d: 'You can hardly hear the old one, because it\u2019s a frying pan.', get: () => [br(1, isBr, 'One bar of bronze, 200 grams or more (at least 6 parts of copper in 10, the rest tin)')], fx: 'You can bring home 2 more logs from every trip.' },
  tree: { n: 'The children\u2019s tree house', who: 'mila', d: 'So far it is half a floor and a ladder, up in the old oak behind the village.', get: () => [bd('ash', 12), br(1, isFe, 'One bar of iron, 200 grams or more')], fx: 'The children hide something for you every other day.' },
  alders: { n: 'Young alders for the river bank', who: 'folke', d: 'The bank slips into the water a little more every spring. Alder roots would hold it.', get: () => [{ t: 'Your own two hands. Folke has six young trees waiting in pots', ok: true, pay: () => { } }], go: 'Take the young trees', fx: 'Folke Aas sends you honey and beeswax every fifth day.' },
  beds: { n: 'Beds for the inn', who: 'anders', lv: 1, d: 'His guests sleep on flour sacks. That may be why there are so few of them.', get: () => [pc(2, 'Two beds of any kind', ...BIG)], fx: 'After a night at the Dry Boot, your axe goes 8% deeper all day.' },
  clock: { n: 'A clock for the inn', who: 'anders', lv: 1, d: 'Nobody in Low Alder knows what time it is. The traders come when they like, or not at all.', get: () => [one('One clock of any kind', () => S.items.filter(i => isClock(i.design)).sort((a, b) => itemValue(a) - itemValue(b)), 'Which clock?')], fx: 'Hanne Voll pays more for the piece that she is looking for: 35% above its price instead of 25%.' },
  ferry: { n: 'A bigger ferry', who: 'dagny', lv: 1, d: 'Dagny could take a cart across, if she had a raft for it.', get: () => [bd('oak', 20), br(3, isFe, 'Three bars of iron, 200 grams or more each')], fx: 'You can bring home 3 more logs from every trip.' },
  queen: { n: 'A crown for the Alder Queen', who: 'hanne', lv: 1, d: 'Once a year, the youngest girl in the village is queen for an evening. The old crown was sold for flour.', get: () => [one('One circlet of any metal', () => pieces('circlet'), 'Which circlet?')], fx: 'The people of Low Alder plant trees in Gerda Holt\u2019s forest. The stretch that needs it most gets a little better every day.' },
};
export function needs(back) {
  P.sheet('What Low Alder needs', () => { const n = count(), L = level(), q = [3, 6, 9][L]; return `Finished so far: ${n}.${q ? ` The village has something for you when you have finished ${q}.` : ''}`; }, () => {
    const K = Object.keys(NEED), open = K.filter(k => !pr(k) && (NEED[k].lv || 0) <= level()), done = K.filter(pr), more = K.filter(k => !pr(k) && (NEED[k].lv || 0) > level()).length;
    return [el('div', 'rows', ...open.map(k => { const N = NEED[k], g = N.get(), going = k === 'alders' && S.vl.sticks; return el('div', 'row', el('div', '', el('b', '', N.n), el('small', '', N.d), ...(going ? [el('small', '', `They are yours. Plant them along the river, where the sticks with the red rags are. ${Object.keys(S.vl.al || {}).length} of 6 are in the ground.`)] : g.map(q => el('small', q.ok ? '' : 'want', q.t))), el('small', '', `What it brings: ${N.fx}`)), el('span'), going ? el('span') : btn(N.go || 'Give it to them', () => give(k), { pri: 1, off: !g.every(q => q.ok) })); })), open.length ? null : P.empty(more ? 'That is everything for now.' : 'There is nothing left to do. The village has everything that it needs.'), more ? el('p', 'note', 'When a few more of these are finished, people will think of other things.') : null,
      done.length ? el('div', 'rows', ...done.map(k => P.row(NEED[k].n, NEED[k].fx, 'Finished'))) : null, el('p', 'note', `Stories that you have heard by the fire: ${S.vl.tl?.length || 0} of ${F.TALES.length}.${eve() ? '' : ' They meet on the green at seven in the evening.'}`), back ? el('div', 'acts', btn('Back', () => { close(true); back(); })) : null];
  }, { size: 'mid' });
}
function give(k) {
  const N = NEED[k], g = N.get(); if (!g.every(q => q.ok)) return; if (k === 'alders') { vl().sticks = S.day; vl().al ||= {}; close(true); save(); toast('Six young alders. Plant them along the river, where the sticks with the red rags are.', 'good', 8000); return again(); }
  const fin = it => { close(true); g.forEach(q => q.pay(it)); finish(k); }, a = g.find(q => q.ask); if (a) { close(true); a.ask(fin); } else fin();
}
async function finish(k, at) { const v = vl(); (v.pr ||= {})[k] = S.day; gain(XP.favour); S.stat.favours = (S.stat.favours || 0) + 1; warm(NEED[k]?.who || 'berit', 8); warm('berit', 5); Inn.renew(); save(); await again(at); sfx('quest'); toast(NEED[k].fx, 'good', 9000); F.THANKS[k]?.(() => { }); }
// Something was built, so the place is set up anew around you
function again(at) { const w = G.cur?.w; return arriveAt(at || (G.mode === 'alder' && w ? [w.pos.x, w.pos.z, w.yaw, w.pitch] : 'land')); }

// ---------- the place ----------
const vis = () => { const v = S.vl || {}, p = v.pr || {}, al = []; for (const i in v.al || {}) al[i] = S.day - v.al[i]; return { lv: level(), wood: p.wood, roof: p.roof, table: p.table, bell: p.bell, tree: p.tree, ferry: p.ferry, queen: p.queen, board: v.nm > 6, alders: al, sticks: v.sticks && !p.alders }; };
export const make = () => new Alder({ city: G.city, use, talking: () => G.city.talking, vis, people, tick, fire: () => eve() ? 'Sit down by the fire' : 'Look at the fireplace', shut: k => !outNow(k) });
const arriveAt = from => G.goTo('alder', make, from).then(() => { if (G.mode === 'alder') { place(G.cur, true); G.save(); } });
export function go(from) { return arriveAt(from || (met() || S.vl?.ride ? 'land' : 'start')).then(() => { if (!S.seen.alder) { S.seen.alder = 1; placeTitle('Low Alder', 'On the other side of the river'); } }); }
export const home = () => { close(true); return G.toHollin('forest'); };
// The first time you have to ring for the ferry
function ring(I) { if (I.come || I.ride) return; sfx('bell'); const over = () => { I.cross('dagny', () => { vl().ride = S.day; save(); I.ppl.dagny.home?.(); place(I, true); }); if (!S.vl?.ride) F.aboard(); }; I.ppl.dagny.on = true; I.fetch('dagny', () => S.vl?.ride ? over() : F.greet(over)); }

// Where everybody is. day: x, z, yaw, act, height above the ground
const DAY = { dagny: [2.1, 35.2, .4, 'idle'], berit: [-2.4, -14.2, 0, 'sit', .7], hanne: [14.5, 12.9, -1.57, 'clasp'], sefa: [23.9, -13.1, 2.5, 'tend'], folke: [-34.8, -18.4, .5, 'behind'], runa: [36.9, -24.6, 1.2, 'hips'], evert: [41.2, -33.0, 2.6, 'behind'], mila: [-4.0, -35.2, .8, 'hips'], nils: [-7.9, -34.8, .4, 'idle'] };
const SEAT = { dagny: 0, berit: 1, folke: 2, hanne: 4, runa: 5, evert: 6 }, ME = 3, STAND = { sefa: [-3.8, 3.1, 'fold'], anders: [0, 7.9, 'clasp'], mila: [2.8, 6.3, 'idle'], nils: [-2.8, 6.3, 'idle'] }, FIREP = [0, 4];
const spotOf = (I, k, night) => { if (night) { if (k in SEAT) { const [x, z, a, y] = I.seatAt(SEAT[k]); return [x, z, a, 'sit', y]; } const q = STAND[k]; return q && [q[0], q[1], Math.atan2(FIREP[0] - q[0], FIREP[1] - q[1]), q[2]]; } return DAY[k]; };
const atFire = () => hr() >= 19 && hr() < 23, grave = () => S.vl?.gv, there = k => k === 'anders' ? atFire() : k === 'mila' || k === 'nils' ? hr() >= 8 && hr() < 21.5 : k === 'dagny' && !S.vl?.ride ? false : outNow(k);
function people(I) {
  for (const k of ['dagny', 'berit', 'hanne', 'sefa', 'folke', 'runa', 'evert', 'mila', 'nils', 'anders']) { const q = spotOf(I, k, k === 'anders'); I.who(k, q[0], q[1], q[2], q[3], { y: q[4], turn: q[3] === 'sit' ? 0 : undefined, when: () => k === 'dagny' && (I.come || I.ride) ? true : there(k) }); }
  if (level() > 1) { I.who('v1', -12.6, -16.4, .5, 'work', { mute: 1, spec: CROWD[3], when: () => hr() >= 8 && hr() < 19 }); I.who('v2', 11.6, -19.8, -.4, 'clasp', { mute: 1, spec: CROWD[6], when: () => hr() >= 9 && hr() < 20 }); }
  I.spot('home', 0, 1.0, 40.4, 2.9, 'Take the ferry back to the forest gate'); I.spot('home', 0, 1.6, 83.6, 3, 'Go back to the forest gate'); const h = hunt(); if (h !== null) { const [x, z, y] = HIDE[h], Y = H(x, z), g = tin(); g.position.set(x, Y, z); g.rotation.y = x; I.dyn.add(g); I.tin = g; I.spot('tin', x, Y + y, z, 2.2, 'Open the children\u2019s tin'); }
}
const tin = () => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0x9a3324, metalness: .55, roughness: .42 }), l = new THREE.MeshStandardMaterial({ color: 0xd8b45a, metalness: .7, roughness: .35 }), a = new THREE.Mesh(new THREE.CylinderGeometry(.13, .13, .16, 28), m), b = new THREE.Mesh(new THREE.CylinderGeometry(.136, .136, .035, 28), l); a.position.y = .08; b.position.y = .172; g.add(a, b); g.traverse(o => { o.castShadow = o.receiveShadow = true; }); return g; };
// People go to the fire in the evening and home again afterwards. Nobody jumps while you are looking
function place(I, all) {
  const n = atFire(), p = I.w.pos; for (const k in I.ppl) { if (!(k in DAY) || I.come || I.ride || I.gv) continue; const q = I.ppl[k], s = spotOf(I, k, n); if (!s || q.nt === n && !all || !all && (Math.hypot(q.x - p.x, q.z - p.z) < 26 || Math.hypot(s[0] - p.x, s[1] - p.z) < 26)) continue; set(I, k, s); q.nt = n; }
}
function set(I, k, [x, z, a, act, y]) { const q = I.ppl[k]; Object.assign(q, { x, z, yaw: a, act, y, turn: act === 'sit' ? 0 : undefined }); if (q.p) { q.p.place(x, y ?? I.floor(x, z), z, a); q.p.act = act; q.p.update(.5); } }
let tT = 0; function tick(dt, I) { if ((tT -= dt) < 0) { tT = 1.5; place(I); } }

function use(id, i, I = G.cur) {
  const v = vl(); if (id.startsWith('sb:')) return G.sbUse(id, 'alder'); if (/^m[23]:/.test(id)) return G.mgUse(id, 'alder'); if (id.startsWith('npc:')) return G.talkTo(id.slice(4)); if (id === 'home') return home(); if (id === 'bell') return ring(I); if (id === 'fire') return fire(I); if (id === 'inn') return Inn.enter(); if (id === 'shop') return outNow('hanne') && !atFire() ? G.talkTo('hanne') : toast(atFire() ? 'Hanne is over by the fire.' : `The shop is shut. Hanne opens it again at ${opens('hanne')}.`, '', 5000); if (id === 'bank') return plant(i, I); if (id === 'tin') return open(I); if (id === 'graves') return graves(I);
  if (id === 'stone') { const n = !v.stone; v.stone ||= S.day; save(); return P.note('The old stone', ['A trunk lies across the road here, and behind it the road goes on into the trees. Nobody has walked on it for a long time.', 'The stone next to it is as tall as you are. There\u2019s a mark on it: a young tree inside a ring. It\u2019s the same mark that you\u2019ve seen on other stones in the forest.', ...(n ? ['Perhaps Berit Skog knows what it means.'] : [])]); }
  if (id.startsWith('d:')) { const k = id.slice(2); if (k === 'home1' || k === 'home2') return level() > 1 ? toast('Somebody is singing in there, and a pan is hissing. You don\u2019t want to disturb them.', '', 5000) : P.note('An empty house', ['The shutters are nailed down, and grass is growing on the doorstep. Somebody has drawn a line on the door frame for every birthday of a child. The last one is nine years old.']); const who = k === 'dahl' ? 'runa' : k, name = { hanne: 'Hanne', berit: 'Berit', sefa: 'Sefa', runa: 'Runa', folke: 'Folke', dagny: 'Dagny' }[who]; sfx('step', 'wood'); return toast(atFire() ? `Nobody answers. ${name} is over by the fire.` : outNow(who) ? `Nobody answers. ${name} must be somewhere outside.` : `It\u2019s dark behind the window. ${name} is asleep.`, '', 4600); }
}
function plant(i, I) { const v = vl(); if (v.al?.[i] !== undefined || !v.sticks) return; (v.al ||= {})[i] = S.day; sfx('dig'); G.clock(.3); const n = Object.keys(v.al).length; gain(6); void I; if (n >= PLANTS.length) { delete v.sticks; return finish('alders'); } toast(`You tread the earth down. ${n} of ${PLANTS.length} are in the ground.`, 'good', 3600); save(); return again(); }

// ---------- the evenings by the fire ----------
const wait = async (h, then) => { close(true); await fade(true); G.clock(h - hr()); await fade(false); return then?.(); };
function next() { const v = vl(), T = F.TALES; for (let i = 0; i < T.length; i++) if (!told(i) && (!T[i].when || T[i].when()) && !(v.fd === S.day)) return i; return -1; }
async function fire(I) {
  if (!eve() || hr() < 19 && hr() >= 1) return P.note('The fireplace on the green', ['Seven benches stand round a ring of stones. There are fresh logs in it, but it isn\u2019t lit yet.', 'They meet here at seven in the evening. Whoever wants to can sit down with them.'], () => wait(19.05, () => arriveAt('fire').then(() => G.mode === 'alder' && fire(G.cur))), 'Wait until seven');
  if (!atFire()) return toast('It has burned down to the embers, and everybody has gone home.', '', 4600); await fade(true); place(I, true); I.sit(ME); await fade(false); const i = next(), v = vl();
  if (i < 0) return sitting(I, v.fd === S.day ? 'There won\u2019t be another story tonight. They talk about the weather, and about Folke\u2019s goat.' : 'You\u2019ve heard all of their stories by now. Tonight Anders is telling the one about the boot again, and nobody stops him.');
  F.TALES[i].f(() => { (v.tl ||= []).push(i); v.fd = S.day; const k = pr('table') ? 2 : 1; for (const q of ['berit', 'dagny', 'hanne', 'sefa']) warm(q, 3 * k); gain(XP.favour * .5); G.clock(.6); save(); sitting(I, `You\u2019ve heard ${v.tl.length} of their ${F.TALES.length} stories.`); });
}
function sitting(I, t) { const up = () => { close(true); I.up(); }; P.sheet('By the fire', 'Somebody passes you a mug of something hot', () => [el('p', '', t), el('p', 'note', 'They tell one story every evening.'), el('div', 'acts', btn('Get up', up, { pri: 1, key: 'E', code: 'KeyE' }), S.vl?.ha || pr('roof') ? btn('Go to bed at the Dry Boot', () => { up(); Inn.enter('bed'); }) : null)], { size: 'small', noClose: true }); }

// ---------- the two graves ----------
function graves(I) {
  const v = vl(), n = v.nm || 0; if (n > 6) return P.note('Harald Moe and Ivo Lund', ['There are fresh flowers in front of the board. Somebody has tied a red scarf round one of the posts.']); if (n === 6) return hr() >= 17 && hr() < 23 ? burial(I) : P.note('The name board', ['You\u2019ve brought the board with you. Everybody in the village wants to be there when it\u2019s put up. They\u2019ll come from five o\u2019clock.'], () => wait(18, () => arriveAt('graves').then(() => G.mode === 'alder' && burial(G.cur))), 'Wait until the evening');
  if (!n && v.hi) { v.nm = 1; step('There are two stones without names by the river in Low Alder. Perhaps Berit Skog knows who is buried there.'); } return P.note('Two stones by the river', ['Two graves, side by side, under a willow. The grass is cut, and there are fresh flowers in a jam jar.', 'There are no names on the stones.']);
}
async function burial(I) {
  const v = vl(); await fade(true); const W = [['berit', -16.2, 34.4], ['dagny', -20.2, 34.6], ['folke', -14.6, 32.8], ['hanne', -15.0, 30.9], ['runa', -21.6, 32.8], ['evert', -22.0, 31.0]]; I.gv = 1; for (const [k, x, z] of W) set(I, k, [x, z, Math.atan2(-18 - x, 32 - z), k === 'evert' ? 'behind' : 'clasp']); const g = S.fo?.wilm ? ['gerda', 'wilm'] : ['gerda']; g.forEach((k, i) => I.who(k, -18.7 + i * 1.3, 35.4, Math.PI, 'clasp', {})); I.folk(); for (const k of W.map(q => q[0]).concat(g)) if (I.ppl[k].p) I.ppl[k].p.root.visible = true; I.w.pos.set(-17.6, I.floor(-17.6, 37.4), 37.4); I.w.yaw = 0; I.w.pitch = -.1; I.w.vel.set(0, 0, 0); await fade(false);
  F.evening(async () => { v.nm = 7; delete v.tk; (v.pr ||= {}).board = S.day; gain(XP.rank); warm('berit', 20); warm('dagny', 20); warm('gerda', 14); G.clock(.8); save(); sfx('quest'); await arriveAt('graves'); toast('The road to Low Alder is open again, for everybody.', 'good', 8000); });
}
NEED.board = { n: 'The name board', who: 'berit', lv: 9, d: '', get: () => [], fx: 'Two graves by the river have their names back.' };
const boardJob = () => S.vl?.nm !== 5 ? [] : [{ t: 'The name board for Low Alder', note: `For the two graves. 4 boards of oak. You have ${boards('oak')}`, off: boards('oak') < 4, go: () => makeJob({ d: 'wdname', wd: 'oak', n: 4, name: 'The name board', done: () => { vl().nm = 6; save(); toast('The board is finished. Take it to the two graves in Low Alder.', 'good', 8000); } }) }];

// ---------- the children's game ----------
export function hunt() { const v = S.vl; if (!v?.hi || !pr('tree') || v.tin === S.day || (S.day - v.pr.tree) % 2) return null; return (S.day * 7 + (S.day >> 2) * 3) % HIDE.length; }
function open(I) {
  if (hunt() === null) return; const v = vl(), r = Math.random(), T = Object.keys(WOOD).filter(k => !WOOD[k].of && WOOD[k].reg <= Math.min(4, 1 + level())), n = 40 + Math.round(Math.random() * 60) * (1 + level()); v.tin = S.day; v.tins = (v.tins || 0) + 1; sfx('set'); sfx('coins', 3); I.unspot('tin'); if (I.tin) I.tin.visible = false; let t = '';
  if (r < .4) { const k = T[Math.floor(Math.random() * T.length)]; const s = (S.fo ||= {}).seeds ||= {}; s[k] = (s[k] || 0) + 2; t = `two seeds of ${woodN(k).toLowerCase()}`; } else if (r < .7) { addReag('wax', 1); t = 'a lump of beeswax'; } else { const L = Object.keys(PLANT).filter(k => PLANT[k].t === (Math.random() < .25 ? 3 : 2)), k = L[Math.floor(Math.random() * L.length)] || 'iris'; addSeed(k); t = `a packet of ${PLANT[k].n.toLowerCase()} seed`; }
  earn(n); gain(12); save(); P.note('The children\u2019s tin', [`Inside there\u2019s ${t}, ${n} crowns in very small coins, and a drawing. The drawing shows you, with an axe that\u2019s bigger than you are.`]);
}

// ---------- Hanne Voll's counter ----------
const foodK = () => (1 + .1 * sk('basket')) * 1.1 * (pr('wood') ? 1.1 : 1) * (lvOf('hanne') > 0 ? 1.05 : 1), TREES = [['birch', 'pine', 'ash', 'oak'], ['alder', 'cherry', 'larch'], ['ember'], ['yew', 'holly', 'walnut']];
let tab = 'sell'; export function shop(back) {
  const pick = d => { const L = Object.keys(PLANT).filter(k => PLANT[k].t === 1 || PLANT[k].t === 2 || PLANT[k].t === 3 && level() > 1); return [0, 1, 2, 3].map(i => L[(S.day * 5 + i * 7 + d) % L.length]).filter((k, i, a) => a.indexOf(k) === i); }, price = k => [0, 40, 160, 620][PLANT[k].t], buy = (p, f, draw) => { if (S.money < p) return toast(`That costs ${crowns(p)}. You have ${crowns(S.money)}.`, 'bad'); S.money -= p; changed('money'); f(); sfx('coins', 2); save(); draw(); };
  P.sheet('Hanne Voll\u2019s shop', 'Everything that somebody in Low Alder can spare', draw => { const fd = Object.entries(S.fd || {}).filter(q => q[1] > 0 && PICK[q[0]]?.p), one = k => Math.round(PICK[k].p * foodK()), sd = (S.fo ||= {}).seeds ||= {};
    return [P.kit.tabs([['sell', 'Sell'], ['tree', 'Tree seeds'], ['garden', 'For your garden'], ...(extra.bk?.offer('village', Math.floor(S.day / 4), 2, 1).length ? [['book', 'Books']] : [])], tab, k => { tab = k; draw(); }), tab === 'book' ? P.rows(...extra.bk.offer('village', Math.floor(S.day / 4), 2, 1).map(id => extra.bk.forSale(id, extra.bk.price(id, .9), draw))) : tab === 'sell' ? fd.length ? P.rows(...fd.map(([k, n]) => P.row(PICK[k].n, `You have ${n}. She pays ${fmt(one(k))} each`, null, btn(`Sell all, ${fmt(one(k) * n)}`, () => { earn(one(k) * n); sfx('coins', 3); S.fd[k] = 0; save(); draw(); }, { pri: 1 })))) : P.empty('You haven\u2019t gathered anything that she could sell on.') : tab === 'tree' ? P.rows(...[...TREES.slice(0, level() + 1).flat(), ...(level() > 2 ? ['moon', 'seapine', 'cedar', 'iron', 'king', 'frost', 'rime'].filter(k => WOOD[k]?.reg < Wood.opened()) : [])].map(k => { const p = 50 + 100 * WOOD[k].reg + WOOD[k].v * 2; return P.row(woodN(k), `For your grove, or for a stretch of the forest. You have ${sd[k] || 0}`, null, btn(fmt(p), () => buy(p, () => { sd[k] = (sd[k] || 0) + 1; }, draw), { off: S.money < p })); })) : P.rows(...pick(0).map(k => P.row(PLANT[k].n, `A packet of seed. You have ${S.seed?.[k] || 0}`, null, btn(fmt(price(k)), () => buy(price(k), () => addSeed(k), draw), { off: S.money < price(k) }))), P.row('Beeswax', 'For enchanting. From Folke\u2019s hives', null, btn(fmt(40), () => buy(40, () => addReag('wax'), draw), { off: S.money < 40 }))),
      el('div', 'acts', btn('Back', () => { close(true); back?.(); }))]; }, { size: 'mid' });
}
// Every day she is looking for one piece made of wood, one that you know how to make
export function wanted() { const v = vl(), L = Object.keys(JOINS).filter(k => S.joins?.includes(k) && JOINS[k].kind !== 'Job' && !JOINS[k].secret && !/Furniture/.test(JOINS[k].kind)).sort(); if (!L.length) return null; const d = L[(S.day * 11 + 3) % L.length]; return { d, name: JOINS[d].name, got: v.wt === S.day }; }
export function wish(back) {
  const w = wanted(), k = pr('clock') ? 1.35 : 1.25; if (!w) return back(); if (w.got) return say('hanne', 'I\u2019ve got everything I need for today. Ask me again tomorrow!', [{ t: 'Something else', fn: back }]); const L = pieces(w.d).reverse();
  P.sheet(`Hanne is looking for: ${w.name}`, `She pays ${Math.round(k * 100 - 100)}% more than it is worth, for one piece a day`, () => [L.length ? P.grid(...L.map(it => P.itemCell(it, () => { const p = Math.round(itemValue(it) * k); close(true); G.take(it); earn(p); S.stat.sold = (S.stat.sold || 0) + 1; vl().wt = S.day; gain(XP.sold(p)); warm('hanne', 3); sfx('coins', 5); toast(`Hanne Voll gives you ${crowns(p)} for ${itemName(it).toLowerCase()}.`, 'good', 5000); save(); back(); }, '', Math.round(itemValue(it) * k)))) : P.empty('You haven\u2019t got one with you. You can make it at the bench in the joinery.'), el('div', 'acts', btn('Back', () => { close(true); back(); }))], { size: 'mid' });
}
// ---------- Sefa Lind's handles ----------
const handleP = () => lvOf('sefa') > 1 ? 0 : 180;
export const handleNote = () => { const a = Wood.axeIt(); return a.lent ? 'That axe belongs to Gerda. You need one of your own' : fits(a) ? 'Your axe already has one' : `A log of ash${handleP() ? ` and ${crowns(handleP())}` : ''}. Your axe goes 6% deeper`; };
export function handle(back) { const a = Wood.axeIt(), p = handleP(), bk = [{ t: 'Something else', fn: back }]; if (a.lent) return say('sefa', 'That\u2019s Gerda Holt\u2019s axe. Her father made that handle. I\u2019m not touching it.', bk); if (fits(a)) return say('sefa', 'That one\u2019s mine already. Look, it still fits.', bk); if (logs('ash') < 1) return say('sefa', 'I need a log of ash for it. You haven\u2019t got one.', bk); if (S.money < p) return say('sefa', 'It costs a hundred and eighty. The work takes me a whole day.', bk); takeLogs('ash', 1); S.money -= p; changed('money'); (vl().hdl ||= {})[key(a)] = S.day; gain(XP.favour * .5); sfx('saw'); G.clock(1); save(); say('sefa', 'Hold it. No, let it hang. ... Good. That\u2019s your arm now.', [{ t: 'Something else', fn: back }]); toast('A handle that fits. This axe goes 6% deeper from now on.', 'good', 6000); }
// ---------- charcoal ----------
const CHEAP = () => Object.keys(WOOD).filter(k => WOOD[k].v <= 10 && logs(k) > 0).sort((a, b) => WOOD[a].v - WOOD[b].v), nCheap = () => CHEAP().reduce((a, k) => a + logs(k), 0);
export const burnNote = () => { const h = S.vl?.heap; return !Eng.own() ? 'Only useful if you own a steam engine' : h ? `Ready on day ${h.d}` : '10 logs and 40 crowns'; };
export function burn(back) {
  const bk = [{ t: 'Something else', fn: back }], h = vl().heap; if (!Eng.own()) return say('runa', 'What would you do with it? You haven\u2019t got a boiler, have you? Come back when you\u2019ve got something to heat.', bk); if (h) return say('runa', 'It isn\u2019t ready yet. If you open it too early, you\u2019ve got nothing but a big mess.', bk);
  P.sheet('Charcoal', 'They take birch, pine, willow, ash, alder and oak, the cheapest logs first', () => [el('p', '', `You have ${nCheap()} logs of these. 10 of them make 60 pieces of charcoal for your boiler. It takes two days, and they bring it to your door.`), el('div', 'acts', ...[10, 20].map(n => btn(`${n} logs, ${crowns(4 * n)}`, () => { let m = n; for (const k of CHEAP()) if (m > 0) m -= takeLogs(k, m); S.money -= 4 * n; changed('money'); vl().heap = { d: S.day + 2, n: n * 6 }; sfx('coins', 2); save(); close(true); say('runa', 'Good. We\u2019ll start tonight. If it smells funny in the village, that\u2019s you.', bk); }, { pri: n === 10, off: nCheap() < n || S.money < 4 * n })), btn('Back', () => { close(true); back(); }))], { size: 'small' });
}
// ---------- the inn: supper ----------
export const supNote = () => S.vl?.sup === S.day ? 'You have already eaten today' : `${pr('roof') ? 'It costs you nothing' : '12 crowns'}. You can bring home one more log today`;
export function supper(back) { const v = vl(), p = pr('roof') ? 0 : 12, bk = [{ t: 'Something else', fn: back }]; if (v.sup === S.day) return say('anders', 'You\u2019ve had your supper! If you eat any more, you won\u2019t fit through the door.', bk); if (S.money < p) return say('anders', 'Twelve crowns, or you wash the dishes. ... No, I\u2019m only joking. Come back when you\u2019ve got it.', bk); S.money -= p; changed('money'); v.sup = S.day; G.clock(.6); warm('hanne', 1); save(); say('anders', 'There you go. Careful, it\u2019s hot. And there\u2019s something swimming in it, but that\u2019s supposed to be there.', bk); }
export const BED = () => pr('roof') ? 0 : 25;
export function sleep(back) { const p = BED(); if (S.money < p) return toast(`A bed costs ${crowns(p)}.`, 'bad'); G.rest({ wake: () => { S.money -= p; changed('money'); if (pr('beds')) { S.vl.nd = S.day; return 'You slept at the Dry Boot, in a proper bed. Your axe goes 8% deeper today.'; } return pr('roof') ? 'You slept at the Dry Boot. It was dry.' : 'You slept at the Dry Boot. It dripped into the bucket all night, but not onto you.'; } }); void back; }

// ---------- every morning ----------
export function morning(L) {
  const v = S?.vl; if (!v?.hi) return; if (v.heap && S.day >= v.heap.d) { const n = v.heap.n; if (Eng.own() && Eng.addCoal(n)) L.push(`Runa and Evert Dahl have brought you ${n} pieces of charcoal for your boiler.`); else { v.heap.d = S.day + 1; L.push('The charcoal from Low Alder is ready, but there is no room for it in your coal store. The Dahls will try again tomorrow.'); } if (v.heap.d <= S.day) delete v.heap; }
  if (pr('alders') && (S.day - v.pr.alders) % 5 === 4) { (S.fd ||= {}).honey = (S.fd.honey || 0) + 1; addReag('wax', 1); L.push('A parcel from Folke Aas: a jar of honey, and some beeswax.'); }
  if (lvOf('berit') > 1 && S.day % 5 === 2) { const T = Object.keys(WOOD).filter(k => !WOOD[k].of && WOOD[k].reg <= Math.min(3, Wood.opened())), k = T[Math.floor(Math.random() * T.length)], s = (S.fo ||= {}).seeds ||= {}; s[k] = (s[k] || 0) + 1; L.push(`The children from Low Alder have left a seed on your doorstep, wrapped in a leaf. It\u2019s ${woodN(k).toLowerCase()}.`); }
  if (lvOf('hanne') > 2 && S.day % 7 === 3) { const K = Object.keys(PLANT).filter(k => PLANT[k].t === (Math.random() < .3 ? 4 : 3)), k = K[Math.floor(Math.random() * K.length)]; if (k) { addSeed(k); L.push(`Hanne Voll has put a packet of seed aside for you: ${PLANT[k].n.toLowerCase()}.`); } }
  if (pr('queen')) { const r = [...Array(Math.max(1, Wood.opened() + 1)).keys()].map(i => [i, Math.min(...[...Array(Cuts.COUNT).keys()].filter(c => Cuts.visits(i, c)).map(c => Cuts.health(i, c)), 100)]).sort((a, b) => a[1] - b[1])[0]; if (r) Cuts.heal(r[0], 1); }
}
// Gerda tells you about the board
export const calls = () => !S.vl?.st && (S.fo?.reg || 0) >= 2 && (S.fo?.q || 0) >= 4;
export const sticks = () => !!S.vl?.sticks;
export const called = () => { vl().st = S.day; sfx('quest'); toast('You can go to Low Alder from the forest gate now.', 'good', 7000); save(); };
export const line = () => { const v = S.vl; return !v?.hi ? 'A village on the other side of the river. They need somebody with an axe' : `A village on the other side of the river. ${count()} of ${Object.keys(NEED).length} things finished${hunt() !== null ? '. The children have hidden something' : ''}`; };
export const gerda = back => F.gerda(back);
export function bind(g, Joiner, Town) { G = g; makeJob = Joiner.makeJob; F.people(); link(() => S.hour % 24, () => !!document.querySelector('.talk, .panel')); Joiner.extraJobs.push(boardJob); Inn.bind(g, { BED, sleep, level }, Town); g.toAlder = go; Object.assign(NEED.board, { lv: 99 }); }
void DESIGNS; void FOLK; void clamp; void SEATS;
