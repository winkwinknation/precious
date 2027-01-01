// The two notice boards: one next to the entrance of the mine, and one by the iron lid. Small jobs that people pin up, three (or two) at a time, with new ones every few days.
// Nothing has to be accepted. Whatever is on the board counts as soon as you do it, and the money is waiting at the board.
import { THREE, V3, PI, TAU, RNG, lerp } from './core.js';
import { S, GEMS, METALS, canGo, roughValue, earn, changed, below, guildFour } from './state.js';
import { Builder } from './world.js'; import { light } from './tex.js';
import { rbox, canvas, tex } from './props.js'; import { FLOORS } from './lore.js';
import { el, btn, close, toast, crowns } from './ui.js';
import { sfx } from './audio.js';
import { gain, XP } from './skills.js';

import * as Still from './still.js';

let G = null, P = null, Kit = null, LEVELS = []; export const bind = (g, o) => { G = g; P = o.P; Kit = o.Kit; LEVELS = o.LEVELS; };
const EVERY = 3, KEEP = 9, ROOM = { up: 3, lid: 2 };
export const jb = () => Still.dm().jb ||= { up: [], lid: [], d: -99, n: 0, no: 0 };
export const open = b => b === 'up' ? !!S.seen.moves : below() > 0;
const base = l => 110 * Math.pow(LEVELS[l].rich, 1.9), five = v => Math.max(20, Math.round(v / (v > 2000 ? 50 : 10)) * (v > 2000 ? 50 : 10)), the = l => LEVELS[l].name.replace(/^The /, 'the '), an = w => (/^[aeiou]/i.test(w) ? 'an ' : 'a ') + w;

// ---------- who writes them, and what they write ----------
const UP = ['Nan Petrie, second shift', 'Cobb, third shift', 'Ida Marsh, the timber crew', 'Tom Sallow, the rope shed', 'Hester Pike, first shift', 'Young Amos, second shift', 'Mercy Holt, the lamp room', 'Old Jory, retired'], LID = ['Wren Thorne', 'Gil Harrow, who used to go down there', 'Bess Harrow', 'The night watch'];
const TXT = {
  stone: ['It\u2019s for my wife, for our twentieth. She knows about stones, so it can\u2019t be a small one.', 'My mother had one in a ring, and we had to sell it in the Hunger Winter. I\u2019d like to give her another.', 'I\u2019ve worked down here for thirty years and never kept a single one for myself. Now I want to.', 'I\u2019ve lost a bet, and I have to pay it in stones.', 'My daughter wants to be a jeweller. She can\u2019t learn it from glass.'],
  way: ['The company\u2019s map stops after the second corner, and the rest is a drawing of a duck. Please walk to the end of a few side ways, and we\u2019ll draw them in.', 'We want to know how far it goes on before we send a crew. You don\u2019t have to dig. Just walk to the end and have a look.', 'Three people got lost there last month. If we knew where the side ways ended, we could put up signs.'],
  tools: ['I put them down to tie my boot, and then the lamp went out and I ran. My father\u2019s hammer is in there.', 'Wrapped in brown canvas and tied up with string. I know which floor, but not where. It was dark.', 'I had to leave them behind when the bell rang. They\u2019re not worth much, but they\u2019re mine, and I can\u2019t work without them.'],
  ore: ['The assay office wants it fresh from the rock, and not the stuff that has been lying in the shed for a year.', 'We\u2019re casting a bell for the school, and we\u2019ve run a little short.', 'It\u2019s for a repair, and nobody will sell me such a small amount.'],
  split: ['The harbour wall needs mending. It has to be big blocks, split cleanly with wedges, and we\u2019ll come and get them ourselves.', 'We\u2019re building new steps for the chapel. Split the blocks along the vein, please. Rubble is no use to us.'],
};
// The ones with a name, down below. b: which kind. f: on which floor it lives, counted from the bottom.
const NAMED = {
  grub: [['The Bolster', 'It\u2019s the size of a bed, and it was lying in mine.'], ['Aunt Tilda', 'She ate my dinner, the box that it was in, and one of my gloves.'], ['The Plug', 'It got stuck in the passage. Now it isn\u2019t stuck any more, and it\u2019s angry.']],
  drone: [['The Fiddler', 'You can hear that one before you see it. It hums a third higher than the others.'], ['Old Needle', 'It has left its sting in two doors and a barrel.'], ['The Lodger', 'It has moved into our tool shed, and it won\u2019t let us in.']],
  crab: [['Mother Nettle', 'She\u2019s as big as a table, and she has taken two good lamps from me.'], ['The Doorkeeper', 'It sits in the middle of the way and lets nobody past. Not even other crabs.'], ['Old Barnabas', 'My grandfather already told me about that one. He was missing a finger.'], ['The Tax Collector', 'It takes something from everybody who walks by. It was my left boot.']],
  beetle: [['The Cart', 'If you hear a cart coming, and there are no rails, get out of the way.'], ['Grumbling Tom', 'You can hear him through the wall. He never stops.']],
  shard: [['Cold Harriet', 'She stands so still that I hung my coat on her.'], ['The Chandelier', 'It hangs there and looks very pretty, and then it comes down.']],
  root: [['Long Fingers', 'It had me by the ankle for as long as it takes to say a prayer. I said it twice.'], ['The Old Knot', 'Somebody has tied a ribbon round it. I\u2019d like to know who that was.']],
}, LIVES = { crab: [1, 2, 3, 4, 5], beetle: [3], shard: [4], root: [5] };

// ---------- putting up new ones ----------
const can = b => LEVELS.map((_, i) => i).filter(i => !!LEVELS[i].under === (b === 'lid') && canGo(i) && S.up.pick >= LEVELS[i].pick).sort((a, c) => (LEVELS[a].eq ?? a) - (LEVELS[c].eq ?? c)), floors = l => LEVELS[l].side.length, late = L => L[Math.max(0, L.length - 1 - Math.floor(Math.pow(Math.random(), 1.6) * Math.min(4, L.length)))], any = L => L[Math.floor(Math.random() * L.length)];
function draft(b, now) {
  const L = can(b); if (!L.length) return null; const l = late(L), D = LEVELS[l], q = { id: ++jb().no, l, due: S.day + KEEP, n: 0, who: any((b === 'lid' ? LID : UP).filter(w => !now.some(j => j.who === w))) || any(UP) }, busy = k => now.some(j => j.k === k), K = b === 'lid' ? ['beast', 'tools', 'beast'] : ['stone', 'way', 'tools', 'ore', 'split'], k = q.k = any(K.filter(x => !busy(x))) || any(K);
  if (k === 'stone') { q.g = any(D.gems.slice(0, 5))[0]; q.ct = Math.round(lerp(D.ct[0], D.ct[1], .22 + .26 * Math.random()) * 2) / 2; q.pay = five(roughValue({ gem: q.g, ct: q.ct, clarity: .72, col: .5, seed: 1 }) * 1.7 + base(l) * .4); }
  else if (k === 'way') { q.need = 3 + Math.floor(Math.random() * 3); q.pay = five(base(l) * (.5 + .18 * q.need)); } else if (k === 'tools') { q.f = Math.min(floors(l) - 1, Math.floor(Math.random() * (b === 'lid' ? 3 : 4))); q.pay = five(base(l) * (1 + .15 * q.f)); }
  else if (k === 'ore') { q.m = any(D.ore.slice(0, 2))[0]; q.need = 40 + 20 * Math.floor(Math.random() * 4); q.pay = five(METALS[q.m].price * q.need * 1.8 + base(l) * .35); } else if (k === 'split') { q.need = 2; q.pay = five(base(l) * 1.25); }
  else { const B = D.hive ? ['grub', 'drone'] : Object.keys(LIVES).filter(x => LIVES[x].includes(D.under)), t = any(B), used = now.map(j => j.nm), N = NAMED[t].filter(x => !used.includes(x[0])); if (!N.length) return null; const [nm, tx] = any(N); q.b = t; q.nm = nm; q.t = tx; q.f = Math.min(floors(l) - 1, 1 + Math.floor(Math.random() * 3)); q.pay = five(base(l) * 2.1); }
  q.t ||= any(TXT[k]); return q;
}
export function fresh(city) {
  const j = jb(); let new_ = 0; for (const b of ['up', 'lid']) { if (!open(b) || !can(b).length) continue; j[b] = j[b].filter(q => q.done || q.due >= S.day); if (S.day - (j['d' + b] ?? -99) < EVERY) continue; j['d' + b] = S.day; for (let i = 0; i < 6 && j[b].filter(q => !q.done).length < ROOM[b]; i++) { const q = draft(b, j[b]); if (q) { j[b].push(q); new_++; } } } if (new_) pins(city); return new_;
}

// ---------- what they ask for, in a line ----------
const title = q => q.k === 'stone' ? `${an(GEMS[q.g].name.toLowerCase())} of ${q.ct} carats or more`.replace(/^./, c => c.toUpperCase()) : q.k === 'way' ? `The ends of ${['', '', 'two', 'three', 'four', 'five'][q.need]} side ways` : q.k === 'tools' ? 'A bundle of lost tools' : q.k === 'ore' ? `${q.need} grams of ${METALS[q.m].name.toLowerCase()} ore` : q.k === 'split' ? 'Two big blocks, split cleanly' : q.nm;
const where = q => q.k === 'stone' || q.k === 'ore' ? `There is some in ${the(q.l)}` : q.k === 'split' ? 'On any level' : q.k === 'way' ? `In ${the(q.l)}` : `In ${the(q.l)}, ${q.f ? `on the floor called ${FLOORS[q.l][q.f - 1][0]}` : 'on the first floor'}`;
const stones = q => [...S.rough, ...S.bag.gems].filter(s => s.gem === q.g && s.ct >= q.ct - .001 && !s.sh && !s.heart).sort((a, b) => roughValue(a) - roughValue(b)), hasOre = q => S.ore[q.m] + S.bag.ore[q.m];
const state = q => q.done ? 'Done. The money is waiting.' : q.k === 'stone' ? (stones(q).length ? 'You have one.' : `${where(q)}.`) : q.k === 'ore' ? `${where(q)}. You have ${Math.floor(hasOre(q))} grams.` : q.need ? `${where(q)}.${q.n ? ` ${q.n} of ${q.need} so far.` : ''}` : `${where(q)}.`;
const all = () => [...jb().up, ...jb().lid];

// ---------- the board, when you read it ----------
function paid(b, q) {
  const j = jb(), p9 = Math.round(q.pay * guildFour('mine')); j[b] = j[b].filter(x => x !== q); j.n++; if (b === 'lid') j.nl = (j.nl || 0) + 1; G.petDues?.(); earn(p9); gain(XP.favour * (.6 + .12 * (LEVELS[q.l].eq ?? q.l))); if (b === 'up') S.rep.commons += 1; else S.rep.renown += 1.2; sfx('coins'); let more = ''; if (j.n % 4 === 0) { const k = b === 'lid' ? 'salve' : any(['powder', 'wedges']), n = k === 'powder' ? 2 : 1; if (k === 'salve') { S.nt.salve = (S.nt.salve || 0) + 1; more = ' Somebody has put a tin of salve next to the money.'; } else { Kit.add(k, n); more = k === 'powder' ? ' Somebody has put two charges of powder next to the money.' : ' Somebody has put a set of wedges next to the money.'; } } toast(`${crowns(p9)} from ${q.who.split(',')[0]}.${more}`, 'good', more ? 7000 : 4000); changed('stock'); pins(); G.save?.();
}
export function show(b, back) { if (G?.shut9?.('board')) return;
  fresh(); P.sheet(b === 'lid' ? 'The board by the lid' : 'The notice board', b === 'lid' ? 'Pinned up by people who would rather not go down again' : 'Small jobs from the people who work here', draw => {
    const j = jb(), L = j[b], left = Math.max(1, EVERY - (S.day - (j['d' + b] ?? S.day)));
    const give = q => { if (q.done) return btn(`Take ${crowns(q.pay)}`, () => { paid(b, q); draw(); }, { pri: 1 }); if (q.k === 'stone') { const s = stones(q)[0]; return btn('Hand it over', () => { S.rough = S.rough.filter(x => x !== s); S.bag.gems = S.bag.gems.filter(x => x !== s); paid(b, q); draw(); }, { off: !s, note: s ? `Your ${s.ct.toFixed(1)} carat one` : '' }); } if (q.k === 'ore') return btn('Hand it over', () => { let n = q.need; const a = Math.min(n, S.bag.ore[q.m]); S.bag.ore[q.m] -= a; n -= a; S.ore[q.m] = Math.max(0, S.ore[q.m] - n); paid(b, q); draw(); }, { off: hasOre(q) < q.need }); return null; };
    return [L.length ? el('div', 'rows jobs', ...L.map(q => el('div', 'row', el('div', '', el('b', '', title(q)), el('p', 'jobt', `\u201c${q.t}\u201d`), el('small', '', q.who + '.'), el('small', q.done || q.k === 'stone' && stones(q).length || q.k === 'ore' && hasOre(q) >= q.need ? 'has' : 'want', state(q)), q.done ? null : el('small', '', q.due - S.day < 1 ? 'It comes down tonight.' : `It comes down in ${q.due - S.day} ${q.due - S.day > 1 ? 'days' : 'day'}.`)), el('span', 'v', crowns(q.pay)), give(q)))) : el('p', '', 'There\u2019s nothing on it at the moment, just a lot of holes from old nails.'), el('p', 'note', `New ones go up in ${left > 1 ? left + ' days' : 'a day'}.`), back ? el('div', 'acts', btn('Back', () => { close(true); back(); })) : null];
  }, { size: 'mid' });
}
export const row = (b, back) => { if (!open(b)) return null; fresh(); const L = jb()[b], d = L.filter(q => q.done).length, r = P.row(b === 'lid' ? 'The board by the lid' : 'The notice board', L.length ? `${L.map(title).join(', ')}.` : 'There\u2019s nothing on it at the moment.', null, btn('Read it', () => { close(true); show(b, back); })); if (d) r.firstChild.append(el('small', 'has', d > 1 ? `${d} jobs are done, and the money is waiting.` : 'One job is done, and the money is waiting.')); return r; };
// For the list of quests in the ledger
export const active = () => ['up', 'lid'].flatMap(b => open(b) ? jb()[b].map(q => ({ id: 'j' + q.id, t: title(q), s: q.done ? `It\u2019s done. ${b === 'lid' ? 'At the board by the iron lid' : 'At the notice board next to the mine'}, ${crowns(q.pay)} are waiting for you.` : `${state(q)} ${crowns(q.pay)} from ${q.who.split(',')[0]}.`, at: b === 'lid' ? 'lid' : 'mine' })) : []);

// ---------- down there ----------
function done(q) { if (q.done) return; q.done = S.day; sfx('good'); toast(`${title(q)}: done. The money is waiting at the board.`, 'good', 6000); G.save?.(); }
// Called when a level is ready: what somebody has lost there, and who lives there
export function enter(m, live) { // live: the creatures come a little later than the rock
  const l = m.o.level; m.jobs ||= []; if (!m.keepable || m.hall || !S?.dm?.jb) return; const L = all().filter(q => !q.done && q.l === l);
  for (const q of L) { const r = RNG(q.id * 977 + S.day * 31 + 5);
    if (!live && q.k === 'tools') { const f = m.finds.late('bundle', q.f, r); if (f) { f.take = () => { q.got = 1; done(q); }; m.jobs.push({ q, n: 'The bundle', at: () => f.gone ? null : f.o.position }); } }
    if (live && q.k === 'beast' && m.beasts) { const p = m.beasts.spot(q.f) || m.beasts.spot(q.f, 1); if (!p) continue; const b = m.beasts.make(q.b, p); Object.assign(b, { name: q.nm, job: q.id, max: b.max * 2.5, hit: b.hit * 1.2, r: b.r * 1.25 }); b.hp = b.max; b.v.g.scale.multiplyScalar(1.34); m.beasts.L.push(b); m.jobs.push({ q, n: q.nm, at: () => b.dead || ['dead', 'flee'].includes(b.st) || b.hp <= 0 ? null : b.p }); } }
}
let tw = 0; export function tick(m, dt) { if ((tw -= dt) > 0 || !m.jobs || !m.w) return; tw = .35; const p = m.w.pos, L = all().filter(q => q.k === 'way' && !q.done && q.l === m.o.level); if (!L.length) return; for (const e of m.ends || []) if (!e.was && Math.abs(e.p.y - p.y - 1) < 3 && Math.hypot(e.p.x - p.x, e.p.z - p.z) < Math.max(2.6, e.s.r + .9) + (m.pw?.eye || 0)) { e.was = 1; for (const q of L) { q.n = Math.min(q.need, q.n + 1); if (q.n >= q.need) done(q); else { sfx('scribble'); toast(`The end of a side way. That makes ${q.n} of ${q.need} for the board.`, 'good', 4000); } } } }
export const mark = (m, put, far) => { for (const j of m.jobs || []) { const p = j.at(); if (!p || j.q.done || Math.abs(p.y - m.w.pos.y) > 4.5) continue; const d = far(p); if (d < 42) put(p, `${j.n}, ${Math.round(d)} m`, 1); } };
// A block that was split, or a creature that is dead (or has run away without its stone)
export function split() { for (const q of all()) if (q.k === 'split' && !q.done) { q.n++; if (q.n >= q.need) done(q); } }
export function slain(b, m) { if (!b?.job) return; const q = all().find(x => x.id === b.job); if (!q || q.done) return; done(q); const c = m.beasts.mid(b); for (let i = 0; i < 2; i++) m.popGem(m.beasts.stone(Math.min(1, (b.f || .5) + .2), 1.35), c, .2 + i * .15); }

// ---------- the boards themselves ----------
// Where they stand: x, z, the ground, and which way they look
export const PLACE = { up: { x: -121.6, z: 4.5, y: 5, a: PI + .22, id: 'jobs:up' }, lid: { x: -120.6, z: -14.4, y: 5, a: .62, id: 'jobs:lid' } };
export const SOLID = Object.values(PLACE).map(p => ({ x: p.x, z: p.z, hx: .8, hz: .14, a: p.a, y0: -99, y1: 99 }));
let city = null; const PAP = [];
// The board of the Miners (guilds2.js): a beam with the lamps and a large nail, next to Bram. Once their chest has been opened, the board with the hooks hangs from it again. Eleven hooks on it stay empty for good
const TOK = { x: -114.8, z: 3.4, y: 5, a: 1.02, g: null, d: null, key: '' }, GONE = [0, 4, 9, 13, 14, 18, 21, 24, 26, 30, 31], TB = [.42, .33, .20], TN = [1.25, 1.02, .55]; SOLID.push({ x: TOK.x, z: TOK.z, hx: 1.05, hz: .13, a: TOK.a, y0: -99, y1: 99 });
const mineG = () => S?.gu?.mine || {}; export const tokenOut = () => { const g = mineG(); if (!g.r) return false; g.mm ??= S.stat.mined; return S.stat.mined > g.mm + 1; }; // you have been down there since you hung it up
function beam9(G1) {
  const b = new Builder(), r = RNG(77), OLD = [.40, .33, .27], T = (w, h, d, x, y, z, c, rz = 0) => b.geo('wood', rbox(w, h, d, .008, 1), x, y, z, { c: c.map(v => v * (.84 + r() * .32)), rz, uvs: [Math.max(w, d) * .9, h * 1.2] });
  for (const s of [-1, 1]) { b.geo('bark', new THREE.CylinderGeometry(.062, .074, 2.5, light9(8, 14)), s * 1.02, 1.12, 0, { c: OLD, uvs: [.5, 2] }); T(.055, .56, .055, s * .85, 2.03, 0, OLD, s * .78); b.geo('stone', rbox(.28, .14, .28, .03, 1), s * 1.02, .03, 0, { c: [.40, .37, .33], ry: r() }); } T(2.5, .14, .12, 0, 2.32, 0, OLD);
  b.geo('iron', new THREE.CylinderGeometry(.011, .011, .13, 10).rotateX(PI / 2), 0, 2.31, .10, { c: [.3, .29, .28] }); b.geo('iron', new THREE.CylinderGeometry(.024, .021, .010, 14).rotateX(PI / 2), 0, 2.31, .168, { c: [.34, .32, .3] });
  // miners' lamps on their hooks, two on each side of the nail
  for (const x of [-.78, -.59, .61, .79]) { const y = 2.05 + r() * .02; b.geo('iron', new THREE.TorusGeometry(.030, .004, 6, light9(10, 18)), x, y + .135, .10, { c: [.4, .38, .36] }); b.geo('iron', new THREE.CylinderGeometry(.004, .004, .10, 6).rotateX(PI / 2), x, y + .168, .07, { c: [.4, .38, .36] }); b.geo('brass', new THREE.CylinderGeometry(.044, .048, .052, light9(12, 22)), x, y - .085, .10, { c: [.72, .58, .36] }); b.geo('brass', new THREE.CylinderGeometry(.018, .046, .040, light9(12, 22)), x, y + .082, .10, { c: [.72, .58, .36] }); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; b.geo('iron', new THREE.CylinderGeometry(.0028, .0028, .125, 5), x + Math.cos(a) * .038, y, .10 + Math.sin(a) * .038, { c: [.4, .38, .36] }); } b.geo('cloth', new THREE.CylinderGeometry(.026, .026, .118, light9(10, 18)), x, y, .10, { c: [.95, .86, .66] }); }
  b.build(G1);
}
const light9 = (a, z) => light() ? a : z;
function tokens() {
  const g = mineG(), out = tokenOut(), up = (g.st || 0) >= 4, key = up ? `${g.st >= 6 ? 1 : 0}${out ? 1 : 0}` : ''; if (city) city.spot('tokens', V3(TOK.x, TOK.y + 1.5, TOK.z), 2.5, () => (mineG().st || 0) < 4 ? 'Look at the nail' : tokenOut() ? 'Hang up your token' : 'Look at the board'); if (!TOK.g || TOK.key === key) return; TOK.key = key; if (TOK.d) { TOK.d.traverse(o => o.geometry?.dispose()); TOK.d.removeFromParent(); TOK.d = null; } if (!up) return;
  const b = new Builder(), r = RNG(41), D = TOK.d = new THREE.Group(), OAK = [.46, .33, .23], y0 = 1.50; for (let i = 0; i < 3; i++) b.geo('wood', rbox(1.12, .262, .028, .006, 1), 0, y0 + (i - 1) * .266, .10, { c: OAK.map(v => v * (.86 + r() * .3)), uvs: [1, .3] }); for (const s of [-1, 1]) b.geo('wood', rbox(.06, .80, .022, .005, 1), s * .48, y0, .076, { c: OAK.map(v => v * .7), uvs: [.1, .8] });
  for (const s of [-1, 1]) { const x = s * .46, y = y0 + .40, L = Math.hypot(x, 2.30 - y); b.geo('cloth', new THREE.CylinderGeometry(.006, .006, L, 6), x / 2, (y + 2.30) / 2, .118, { rz: Math.atan2(x, 2.30 - y), c: [.5, .42, .3] }); b.geo('iron', new THREE.TorusGeometry(.012, .003, 6, 12), x, y - .006, .118, { c: [.3, .29, .28] }); }
  for (let i = 0; i < 33; i++) { const x = -.465 + (i % 11) * .093, y = y0 + .285 - Math.floor(i / 11) * .262, you = i === 27, dil = i === 1; b.geo('iron', new THREE.CylinderGeometry(.0032, .0032, .024, 6).rotateX(PI / 2), x, y, .124, { c: [.42, .4, .38] }); b.geo('iron', new THREE.TorusGeometry(.0075, .0027, 6, 10, PI * 1.25).rotateY(PI / 2), x, y - .0015, .138, { c: [.42, .4, .38], rx: 0 });
    if (GONE.includes(i) || (you || dil) && g.st < 6 || you && out) continue; const nu = you || dil || i === 21 - 1, tilt = (r() - .5) * .22; b.geo('brass', new THREE.TorusGeometry(.0085, .0022, 6, 14), x, y - .010, .139, { c: nu ? TN : TB, rz: tilt }); b.geo('brass', new THREE.CylinderGeometry(.029, .029, .005, light9(16, 28)).rotateX(PI / 2), x + Math.sin(tilt) * .04, y - .048, .137, { c: nu ? TN : TB.map(v => v * (.8 + r() * .4)), rz: tilt }); b.geo('brass', new THREE.TorusGeometry(.0245, .0018, 6, light9(16, 28)), x + Math.sin(tilt) * .04, y - .048, .1398, { c: nu ? TN : TB, rz: tilt }); }
  b.build(D); TOK.g.add(D);
}
function paper(q, w, h) {
  const [c, x] = canvas(256, Math.round(256 * h / w)), H = c.height, r = RNG(q.id * 31 + 7); x.fillStyle = ['#e2d3ae', '#d9c79c', '#e6dcc2'][q.id % 3]; x.fillRect(0, 0, 256, H); for (let i = 0; i < 130; i++) { x.fillStyle = `rgba(110,74,30,${r() * .07})`; x.beginPath(); x.arc(r() * 256, r() * H, r() * 20, 0, TAU); x.fill(); } x.fillStyle = '#33261a'; x.textAlign = 'center'; const wrap = (t, font, y, lh, max) => { x.font = font; let l = ''; const L = []; for (const w of t.split(' ')) { if (x.measureText(l + ' ' + w).width > 214 && l) { L.push(l); l = w; } else l = l ? l + ' ' + w : w; } L.push(l); L.slice(0, max).forEach((s, i) => x.fillText(s, 128, y + i * lh)); return y + Math.min(L.length, max) * lh; };
  let y = wrap(title(q), '700 32px "Alegreya", serif', 52, 34, 3); y = wrap(q.t, 'italic 400 21px "Alegreya", serif', y + 6, 24, Math.floor((H - y - 66) / 24)); x.font = '700 30px "Alegreya", serif'; x.fillText(crowns(q.pay), 128, H - 22); if (q.done) { x.save(); x.translate(128, H * .5); x.rotate(-.3); x.strokeStyle = x.fillStyle = 'rgba(150,38,26,.86)'; x.lineWidth = 6; x.font = '700 52px "Alegreya", serif'; x.strokeRect(-82, -42, 164, 62); x.fillText('DONE', 0, 6); x.restore(); } const t = tex(c, true); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
}
export function build() { // both of them, as one group for the city
  const g = new THREE.Group(), OAK = [.50, .39, .30], OLD = [.40, .33, .27], IR = [.16, .16, .17]; for (const k in PLACE) { const p = PLACE[k], b = new Builder(), r = RNG(k.length * 17 + 3), G1 = new THREE.Group(); G1.position.set(p.x, p.y, p.z); G1.rotation.y = p.a; const T = (w, h, d, x, y, z, c, ry = 0, rz = 0) => b.geo('wood', rbox(w, h, d, .008, 1), x, y, z, { c: c.map(v => v * (.82 + r() * .36)), ry, rz, uvs: [Math.max(w, d) * .9, h * 1.2] });
    for (const s of [-1, 1]) { b.geo('bark', new THREE.CylinderGeometry(.058, .068, 2.5, 12), s * .74, 1.15, 0, { c: OLD, uvs: [.5, 2] }); T(.05, .54, .05, s * .575, 2.112, .02, OLD, 0, s * .8); b.geo('stone', rbox(.26, .14, .26, .03, 1), s * .74, .03, 0, { c: [.40, .37, .33], ry: r() }); }
    for (let i = 0; i < 6; i++) T(1.42, .158, .032, 0, .92 + i * .163, .055 + r() * .004, OAK, 0, (r() - .5) * .006); for (const s of [-1, 1]) T(.07, 1.02, .03, s * .55, 1.33, .026, OLD); T(1.6, .05, .06, 0, .83, .07, OLD); T(1.6, .05, .06, 0, 1.845, .07, OLD);
    for (const [z, a] of [[.17, .52], [-.11, -.52]]) for (let i = 0; i < 8; i++) { const q = rbox(.232, .022, .40, .005, 1); q.rotateX(a); b.geo('wood', q, -.81 + i * .2315, 2.42 + (r() - .5) * .008, z, { c: OLD.map(v => v * (.66 + r() * .4)), uvs: [.3, .5] }); } T(1.92, .035, .10, 0, 2.528, .028, OLD); T(1.7, .06, .05, 0, 2.31, .02, OLD);
    for (let i = 0; i < 9; i++) b.geo('iron', new THREE.SphereGeometry(.008, 8, 6), -.6 + r() * 1.2, 1.0 + r() * .72, .076, { c: IR }); b.build(G1); g.add(G1); p.g = G1; }
  { const G1 = TOK.g = new THREE.Group(); G1.position.set(TOK.x, TOK.y, TOK.z); G1.rotation.y = TOK.a; TOK.key = '-'; TOK.d = null; beam9(G1); g.add(G1); }
  return g;
}
export function pins(c) { // the sheets of paper, and whether there is anything to read
  city = c || city; if (!city) return; tokens(); for (const o of PAP) { o.parent?.remove(o); o.geometry?.dispose(); o.material?.map?.dispose?.(); o.material?.dispose?.(); } PAP.length = 0;
  for (const k in PLACE) { const p = PLACE[k]; if (!p.g) continue; if (!open(k)) { city.unspot(p.id); continue; } city.spot(p.id, V3(p.x, p.y + 1.45, p.z), 2.7, 'Read the notice board'); jb()[k].slice(0, 4).forEach((q, i, L) => { const w = .36, h = .46, r = RNG(q.id * 13 + 1), o = new THREE.Mesh(new THREE.PlaneGeometry(w, h, 6, 8), new THREE.MeshStandardMaterial({ map: paper(q, w, h), roughness: .95, side: THREE.DoubleSide, envMapIntensity: .8 })), A = o.geometry.attributes.position; for (let v = 0; v < A.count; v++) { const x = A.getX(v) / w * 2, y = A.getY(v) / h * 2; A.setZ(v, .012 * Math.max(0, -y) ** 2 * (1 + .6 * x * (r() < 2 ? 1 : 0)) + .003); } o.geometry.computeVertexNormals(); o.position.set((i - (L.length - 1) / 2) * .43, 1.36 + (i % 2 ? .06 : -.05), .078); o.rotation.z = (r() - .5) * .14; o.receiveShadow = true; p.g.add(o); PAP.push(o); const n = new THREE.Mesh(new THREE.SphereGeometry(.010, 10, 8), new THREE.MeshStandardMaterial({ color: 0x3a3a3e, metalness: .9, roughness: .4 })); n.position.set(o.position.x, o.position.y + h * .43, .084); p.g.add(n); PAP.push(n); }); }
}

