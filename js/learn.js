// How you learn a trade that isn't yours: somebody notices what you already do, or you ask them yourself. Then a day in their workshop, three small jobs for people in the town, and a small place of your own (small.js).
// S.lr[k] = { st, by, from, d, j, in }. st 1: they would like to see you. 2: the day in the workshop. 3: three small jobs, j is the one you are on. 4: you may rent the small place. 5: you have it. in: you may use their bench
import { S, DESIGNS, prem9, has9, guest9, changed, earn, priceParts, alloy, lvOf } from './state.js';
import { TRADE, KEYS, cameAs } from './trades.js'; import { isHome } from './dwell.js';
import { WORDS } from './learnwords.js';
import { CAST } from './people.js';
import { say, chain, ASKERS, manners } from './story.js';
import { warm } from './folk.js';
import { el, btn, toast, close, crowns } from './ui.js';
import * as P from './panels.js';
import { gain, XP } from './skills.js';
import { sfx } from './audio.js';
import { hooks, RID, fit9, fitD } from './small.js';
import * as Joi from './joiner.js';
import * as Clk from './clockwork.js';
import * as Gla from './glassworks.js';
import * as Smi from './smithing.js'; import * as Ij from './ironjobs.js';
import { JOINS } from './joins.js';
import { boards, addBoards, WK } from './timber.js';
import { clocksIn, woodsIn, glassIn, armsIn } from './state.js';
import { isIron } from './ironware.js';

import * as Pot from './potion.js';
import * as Pb from './pobook.js';
import { POT } from './postuff.js';
import { objOf } from './poroom.js';
import * as Bw from './brew.js';
import * as Bk from './brewbook.js';
import { BREW } from './brewstuff.js';
import { cask, hooks as Hall, place9 } from './brewroom.js';
import { Builder } from './world.js';
import { THREE } from './core.js';
import * as Tv from './tavern.js';
import * as Ib from './tavernbook.js';
import * as Lf from './tavernlife.js';
import { place9 as seats9 } from './tavernroom.js';
import * as Fm from './farm.js';
import * as Fb from './farmbook.js';
import * as Fo from './food.js';
import * as Wa from './wares.js';

import * as Wr from './wrights.js';


import { UP } from './state.js';
import { fmt } from './ui.js';
import * as X from './halls.js';
import * as Kit from './fightkit.js';
import * as Dv from './delve.js';
import { dressAtLid } from './dress.js';
import { DESIGNS as DESIGNS$cellars } from './designs.js';

import { thumb, craft as ui } from './ui.js';
import { WARE, HARB, kin } from './wares.js';
import * as W from './wares.js';
import { short } from './people.js';
import { V3, clamp, damp, input, PI, TAU } from './core.js';
import { mat } from './tex.js';
import { Job, JOB, work, shut } from './brewwork.js';
// ---- waresbook.js
const $waresbook = (() => {
// The pages of a merchant: today's prices, what is in the lock-up, the carts that are on the road. And talking a price down. The rules are in wares.js.

















// ---- loadwork.js
const $loadwork = (() => {
// Loading a cart with your own hands. Heavy things low down and over the axle, the same weight on both sides, and nothing on top of what breaks. The cart leans to the side that is too heavy.
// It is one more job for the hands in brewwork.js, and uses its base (Job).







// ---------- what the goods look like: one piece stands on y = 0 and is .30 wide ----------
let M = null; const mt = () => M ||= { wood: c => new THREE.MeshStandardMaterial({ map: mat('oak').map, color: new THREE.Color(...c).multiplyScalar(3.1), roughness: .8 }), cloth: c => new THREE.MeshStandardMaterial({ map: mat('cloth').map, color: new THREE.Color(...c).multiplyScalar(1.5), roughness: .95 }), iron: new THREE.MeshStandardMaterial({ color: 0x3a3a40, metalness: .7, roughness: .5 }), rope: new THREE.MeshStandardMaterial({ color: 0x6b4f2c, roughness: 1 }), brass: new THREE.MeshStandardMaterial({ color: 0xd0a850, metalness: 1, roughness: .3 }), of: {} };
const uv9 = (geo, u, v) => { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return geo; };
// a full sack: square and slumped at the bottom, with folds that run together at the string
const bag = () => { const g = new THREE.LatheGeometry([[0, 0], [.11, .003], [.142, .03], [.147, .10], [.136, .165], [.10, .205], [.045, .226], [.027, .236], [.036, .252], [.058, .272], [.052, .274], [0, .25]].map(p => new THREE.Vector2(...p)), 40), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), r = Math.hypot(x, z); if (r < .002) continue; const t = Math.atan2(z, x), low = clamp(1 - y / .2), top = clamp((y - .12) / .1), k = (1 + low * .10 * (Math.pow(Math.abs(Math.cos(2 * t)), .8) * -1 + .5)) * (1 + top * .15 * Math.sin(11 * t) + .025 * Math.sin(5 * t + y * 30)); a.setXYZ(i, x * k, y - .012 * top * (r < .09 ? Math.cos(t) : 0), z * k); } uv9(g, 2.4, 2); g.computeVertexNormals(); return g; };
const add = (g, geo, m, x = 0, y = 0, z = 0, r) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); if (r) q.rotation.set(...r); q.castShadow = q.receiveShadow = true; g.add(q); return q; }, box = (w, h, d) => uv9(new THREE.BoxGeometry(w, h, d), Math.max(w, d) * 1.1, .16);
const SIZE = { sack: [1, 1, .25], coil: [1, 1, .16], box: [1, 1, .22], barrel: [1, 1, .34], chest: [1, 1, .24], crate: [2, 1, .26], bale: [2, 1, .24] }; // cells along, cells across, how high
function goods(k) {
  const w = WARE[k], g = new THREE.Group(), s = w.sh, T = mt(), wood = T.of['w' + k] ||= T.wood(w.c), cl = T.of['c' + k] ||= T.cloth(w.c), H = SIZE[s][2];
  if (s === 'sack') { add(g, bag(), cl); add(g, new THREE.TorusGeometry(.030, .007, 6, 16), T.rope, 0, .232, 0, [PI / 2, 0, 0]); }
  else if (s === 'coil') { for (let i = 0; i < 4; i++) add(g, new THREE.TorusGeometry(.105 - .004 * (i % 2), .021, 8, 26), cl, 0, .022 + i * .036, 0, [PI / 2, 0, i]); add(g, box(.05, .16, .012), T.rope, .105, .08, 0); }
  else if (s === 'barrel') { add(g, new THREE.LatheGeometry([[0, 0], [.105, 0], [.125, .08], [.132, .17], [.125, .26], [.105, .34], [.098, .34], [.096, .325], [0, .325]].map(p => new THREE.Vector2(...p)), 24), wood); for (const [y, r] of [[.05, .121], [.12, .131], [.22, .131], [.29, .121]]) add(g, new THREE.CylinderGeometry(r, r, .018, 26, 1, true), T.iron, 0, y, 0); }
  else if (s === 'bale') { add(g, box(.54, H - .01, .26), cl, 0, H / 2, 0); for (const x of [-.16, .16]) add(g, box(.02, H, .272), T.rope, x, H / 2, 0); add(g, box(.552, .016, .016), T.rope, 0, H - .004, 0); }
  else if (s === 'chest') { add(g, box(.26, H - .05, .24), wood, 0, (H - .05) / 2, 0); add(g, box(.272, .05, .252), wood, 0, H - .025, 0); for (const x of [-.09, .09]) add(g, box(.02, H + .004, .256), T.iron, x, H / 2, 0); add(g, box(.04, .05, .01), T.brass, 0, H - .06, .125); }
  else { const L = s === 'crate' ? .56 : .26; for (let i = 0; i < 3; i++) for (const z of [-1, 1]) add(g, box(L, H / 3 - .012, .014), wood, 0, (i + .5) * H / 3, z * .125); for (const x of [-1, 1]) { add(g, box(.014, H - .01, .25), wood, x * (L / 2 - .008), H / 2, 0); for (const z of [-1, 1]) add(g, box(.03, H, .012), wood, x * (L / 2 - .02), H / 2, z * .136); } for (const z of [-1, 0, 1]) add(g, box(L, .012, .081), wood, 0, H - .012 + .001 * z, z * .0855); add(g, box(L - .02, .006, .24), T.of.dark ||= T.wood([.05, .035, .02]), 0, H - .022, 0); if (w.fr) add(g, box(.09, .11, .004), T.of.red ||= T.cloth([.55, .10, .07]), 0, H * .52, .1445); }
  return g;
}

// ---------- the bed of the cart: five cells long, three across, two high ----------
const NX = 5, NZ = 3, C = .34, K9 = 1.1;
class Load extends Job {
  start() {
    const { at: [x, z, ry], y } = this.I.cart9; this.y0 = y; this.cart = this.I.cart9.g; this.bed = new THREE.Group(); this.bed.position.set(0, y, .1); this.cart.add(this.bed); this.ry = ry; this.top = Array.from({ length: NX * NZ }, () => []); this.L = this.o.L.map(k => ({ k, w: WARE[k].w, sz: SIZE[WARE[k].sh] })); this.i = 0; this.turn = 0; this.placed = []; this.roll = this.pitch = 0;
    const c = Math.cos(ry), s = Math.sin(ry); this.view(V3(x - s * 1.25 + c * 1.45, y + 1.72, z - c * 1.25 - s * 1.45), V3(x, y + .02, z), 41); this.gh = new THREE.Mesh(new THREE.BoxGeometry(1, .012, 1), new THREE.MeshBasicMaterial({ color: 0x9fe08a, transparent: true, opacity: .5, depthWrite: false })); this.gh.visible = false; this.bed.add(this.gh); this.next();
  }
  btns() { return [this.cur && this.cur.sz[0] !== this.cur.sz[1] ? { label: 'Turn it', key: 'R', code: 'KeyR', fn: () => { this.turn ^= 1; sfx('click', .4); } } : null, this.placed?.length && this.cur ? { label: 'Take the last one off again', key: 'Z', code: 'KeyZ', fn: () => this.undo() } : null].filter(Boolean); }
  undo() { const p = this.placed.pop(); if (!p || !this.cur || this.over) return; for (const t of this.top) { const i = t.indexOf(p); if (i >= 0) t.splice(i, 1); } this.bed.remove(this.cur.m); this.bed.remove(p.m); this.i--; if (p.tp) this.topple--; if (this.placed.length) this.weigh(); else { this.lean = null; this.mx = this.mz = 0; } sfx('swish', .3); this.next(); }
  next() { const q = this.cur = this.L[this.i]; if (!q) return this.done9(); q.m = goods(q.k); q.m.scale.setScalar(K9); this.bed.add(q.m); q.m.position.set(0, .9, -.95); q.tp = 0; const w = WARE[q.k]; if (!this.room9(q)) setTimeout(() => !this.over && ui.flash('There’s no place left for it. Take something off again.', 'bad'), 400); ui.hint(`${w.n}. ${w.fr ? 'It breaks if anything stands on it.' : w.w > 2 ? 'Heavy. It belongs at the bottom, near the axle.' : w.w > 1 ? 'Not too heavy.' : 'Light.'} ${this.i ? '' : input.touch ? 'Slide your finger over the cart and let go.' : 'Choose a place on the cart and click.'}`); ui.gauge('n', { label: 'Loaded', v: this.i / this.L.length, text: `${this.i} of ${this.L.length}` }); this.redo?.(); }
  room9() { for (let x = 0; x <= NX; x++) for (let z = 0; z <= NZ; z++) if (this.foot(x, z, 0).ok || this.foot(x, z, 1).ok) return true; return false; }
  foot(cx, cz, tn) { const [a, b] = this.cur.sz, nx = tn ? b : a, nz = tn ? a : b, x0 = clamp(Math.round(cx - nx / 2), 0, NX - nx), z0 = clamp(Math.round(cz - nz / 2), 0, NZ - nz), S = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) S.push((x0 + i) + NX * (z0 + j)); const T = S.map(s => this.top[s]), lay = T[0].length, ok = lay < 2 && T.every(t => t.length === lay), h = ok ? Math.max(0, ...T.map(t => t.reduce((q, p) => q + p.sz[2] * K9, 0))) : 0; return { x: (x0 + nx / 2 - NX / 2) * C, z: (z0 + nz / 2 - NZ / 2) * C, nx, nz, S, ok, h, tn, under: [...new Set(T.flatMap(t => t.slice(-1)))] }; }
  step(dt) {
    this.base(dt); this.cart.rotation.z = this.roll = damp(this.roll, this.lean?.[0] || 0, 5, dt); this.cart.rotation.x = this.pitch = damp(this.pitch, this.lean?.[1] || 0, 5, dt); if (this.over || !this.cur) return;
    const p = this.on(this.y0 + .12); let f = null; if (p) { const q = this.cart.position, dx = p.x - q.x, dz = p.z - q.z, c = Math.cos(this.ry), s = Math.sin(this.ry), lx = dx * c - dz * s, lz = dx * s + dz * c - .1, cx = lz / C + NX / 2, cz = -lx / C + NZ / 2; if (cx > -1 && cx < NX + 1 && cz > -1 && cz < NZ + 1) { f = this.foot(cx, cz, this.turn); if (!f.ok && this.cur.sz[0] !== this.cur.sz[1]) { const e = this.foot(cx, cz, 1 - this.turn); if (e.ok) f = e; } } }
    // along the cart is z in its own space, across is x
    const m = this.cur.m, X = f ? -f.z : 0, Z = f ? f.x : 0; this.gh.visible = !!f && (!input.touch || input.down || this.was); if (f) { this.gh.position.set(X, f.h + .012, Z); this.gh.scale.set(f.nz * C - .02, 1, f.nx * C - .02); this.gh.material.color.set(f.ok ? 0x9fe08a : 0xe07a5a); } const T = f ? V3(X, f.h + .16, Z) : V3(0, .55, -1.0); m.position.lerp(T, 1 - Math.exp(-13 * dt)); m.rotation.y = damp(m.rotation.y, f && f.tn ? 0 : PI / 2, 14, dt);
    const rel = this.was && !input.down; this.was = input.down && this.free(); if (rel && f && f.ok) this.set9(f, X, Z); else if (rel && f && !f.ok) { sfx('clank', .3); ui.flash('It doesn’t stand firmly there.', 'bad'); }
  }
  set9(f, X, Z) {
    const q = this.cur, m = q.m, y0 = m.position.y; Object.assign(q, { X, Z, h: f.h }); for (const s of f.S) this.top[s].push(q); this.placed.push(q); this.cur = null; this.gh.visible = false; const bad = f.under.filter(u => WARE[u.k].fr); m.rotation.y = f.tn ? 0 : PI / 2;
    this.fly({ d: .16, f: k => { m.position.set(X, y0 + (f.h - y0) * k * k, Z); }, end: () => { sfx('knock', { sack: .2, bale: .2, coil: .15 }[WARE[q.k].sh] || .5); this.weigh(); if (bad.length) { for (const u of bad) u.broken = 1; this.crush = (this.crush || 0) + bad.length; sfx('crack', .6); ui.flash('Something has cracked underneath it.', 'bad'); } else if (f.under.some(u => u.w < q.w)) { q.tp = 1; this.topple = (this.topple || 0) + 1; ui.flash('That’s heavier than what it’s standing on.', 'bad'); } this.i++; this.fly({ d: .18, end: () => this.next() }); } });
  }
  weigh() { let W = 0, x = 0, z = 0; for (const q of this.placed) { W += q.w; x += q.w * q.X; z += q.w * q.Z; } const all = this.L.reduce((a, q) => a + q.w, 0), k = Math.min(1, W / all * 1.4); this.mx = x / W; this.mz = z / W; this.lean = [clamp(-this.mx * .85 * k, -.13, .13), clamp(this.mz * .45 * k, -.13, .13)]; const e = this.off(); ui.gauge('b', { label: 'Balance', v: 1 - e, text: e < .12 ? 'Steady' : Math.abs(this.mx) / .19 > Math.abs(this.mz) / .36 ? 'It leans to one side' : this.mz > 0 ? 'Too heavy at one end' : 'Too heavy at the other end' }); }
  off() { return clamp(Math.hypot((this.mx || 0) / .19, (this.mz || 0) / .36)); }
  done9() { ui.gauge('n', { label: 'Loaded', v: 1, text: `${this.L.length} of ${this.L.length}` }); const s = clamp(1.02 - .85 * this.off() - .13 * (this.crush || 0) - .06 * (this.topple || 0), .1, 1); ui.hint(''); sfx('rope' in sfx ? 'rope' : 'swish', .5); ui.flash(s > .9 ? 'It stands like a house.' : s > .7 ? 'That will get there.' : s > .45 ? 'It will rattle a bit.' : 'I wouldn’t want to drive behind it.', s > .7 ? 'good' : ''); this.end(s, 1.3); }
  drop() { super.drop?.(); if (this.bed) { this.cart.remove(this.bed); this.bed.traverse(o => o.geometry?.dispose?.()); } this.cart.rotation.set(0, this.ry, 0); }
}
JOB.load = Load;
// L: what is to be loaded, piece by piece. done(q): how well it was done
const loadCart = (I, L, o) => work(I, 'load', { n: 'Loading the cart', sub: o.sub || '', quit: () => { }, ...o, L, done: q => { shut(I); o.done(q); } });
void TAU;
return { SIZE, goods, loadCart };
})();
const { loadCart, goods } = $loadwork;

let G = null, tab = 'market', cur = null; const K = P.kit, nm = k => WARE[k].n.toLowerCase(), day = h => h < 20 ? `${Math.max(1, Math.round(h))} hours` : `${(h / 24).toFixed(1).replace('.0', '')} days`;
const pic = k => thumb('ware:' + k, () => goods(k), { y: .5, k: 1.3 });
const nick = k => k === 'roz' ? 'Roz' : short(k), word = u => u < .84 ? 'Very cheap today' : u < .95 ? 'A bit cheaper than usual' : u < 1.06 ? 'About what it always costs' : u < 1.17 ? 'A bit dearer than usual' : 'Very dear today';
const where = k => { const D = HARB.filter(p => W.taste(k, p) > 1).map(kin), C = HARB.filter(p => W.taste(k, p) < 1).map(kin), and = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L.at(-1) : L[0]; return `${D.length ? `They pay well for it in ${and(D)}. ` : ''}${C.length ? `It’s cheap in ${and(C)}.` : ''}`; };

// ---------- talking the price down: whoever is selling has a reason to, and you have to find out what it is ----------
const SELLER = [
  { n: 'A skipper', say: ['The tide turns in an hour, and I’ve still got the whole hold full.', 'I’ve been lying here since Monday. I pay for every night at this quay.'], best: 0 }, { n: 'A carter', say: ['It’s good stuff. My brother makes it, and he knows what he’s doing.', 'Look at it, take it in your hand. You won’t find anything better this week.'], best: 1 },
  { n: 'A trader from Tamar', say: ['I’ve got thirty more of them outside. I don’t know who’s going to buy all that.', 'I always sell to the same people. I like it when I don’t have to look for somebody new.'], best: 2 }, { n: 'An old woman with a handcart', say: ['Everybody only ever asks me what it costs. Nobody asks how I am.', 'I’ve walked eleven miles with this. My feet have already gone home.'], best: 3 },
], HOW = [['Say that you’ll take it off the quay right away', 'Right now? You’d save me another night here. All right, I’ll come down a bit.'], ['Praise it, and ask how it was made', 'You’ve got an eye for it! For somebody who understands it, I’ll make a better price.'], ['Say that you’ll come back every week', 'Every week? Then let’s not argue about a few crowns.'], ['Offer them a chair and something hot to drink', 'That’s kind of you. Do you know what? Give me a bit less for it. You’re a good soul.']], NO = ['No. That’s the price, and it’s a fair one.', 'That’s what they all say. No, I’m sorry.', 'And what has that got to do with the price?'];
function haggle(k) {
  const i = (S.day * 7 + W.WK.indexOf(k) * 5) % SELLER.length, q = SELLER[i], who = { n: q.n, role: '', pitch: [.9, .95, 1.05, 1.1][i] }, done = (t, good) => { W.heard(k, good); if (good) { sfx('good'); gain(6); } G.say(who, t, [{ t: good ? 'Thank you' : 'As you like', fn: () => { close(true); book('market', k); } }]); }, L = [0, 1, 2, 3].filter(x => x !== (q.best + 1 + (S.day + i) % 3) % 4);
  close(true); G.say(who, q.say[S.day % 2], L.map(x => ({ t: HOW[x][0], fn: () => done(x === q.best ? HOW[x][1] : NO[(S.day + x) % 3], x === q.best) })));
}

// ---------- the book ----------
const TABS = () => W.pupil() && W.mw().les === 'load' ? [['road', 'Carts']] : [['market', 'Prices today'], ['wish', 'Who needs what'], ['store', 'In the lock-up'], ['road', 'Carts']];
function book(t, k) {
  if (t) tab = t; if (k) cur = k; if (!TABS().some(q => q[0] === tab)) tab = TABS()[0][0]; W.tick();
  P.sheet(W.own() ? 'Your lock-up' : 'Gaunt’s lock-up', () => `${W.full()} of ${W.cap()} in the store. ${crowns(S.money)}.`, draw => [el('div', 'chips', TABS().map(([id, n]) => btn(n, () => { tab = id; cur = null; draw(); }, { pri: id === tab }))), ...{ market, store, wish, road }[tab](draw)], { size: 'wide' });
}
function side(k, draw) {
  const n = W.have(k), e = S.mw.st[k], most = Math.max(0, W.most(k)), five = Math.min(5, most), u = W.usual(k), buy = m => { const [x, c] = W.buy(k, m); sfx('coin'); toast(`${W.count(k, x)} for ${crowns(c)}.`); draw(); }, sell = m => { const c = W.sell(k, m); sfx('coins'); toast(`Sold for ${crowns(c)}.`, 'good'); draw(); };
  return el('div', 'gside', el('div', 'bigpic', pic(k)), P.h4(WARE[k].n), P.rows(P.row('Today', word(u), crowns(W.buyAt(k))), P.row('In other harbours', where(k) || 'Much the same as here.'), n ? P.row('You have', `You paid about ${crowns(Math.round(e.c))} for each`, fmt(n)) : null),
    el('div', 'acts', btn(`Buy one (${crowns(W.buyAt(k))})`, () => buy(1), { off: !most }), five > 1 ? btn(`Buy ${five}`, () => buy(five), { pri: 1 }) : null, most > 5 ? btn(`Buy ${most}`, () => buy(most)) : null, W.asked(k) ? null : btn('Haggle', () => haggle(k))), n ? el('div', 'acts', btn(`Sell one (${crowns(W.sellAt(k))})`, () => sell(1)), n > 1 ? btn(`Sell all ${n} (${crowns(W.worth(k, n))})`, () => sell(n), { pri: 1 }) : null) : null);
}
const market = draw => { const L = W.goods(), nx = W.nextStep(); return [P.split(el('div', '', P.grid(...L.map(k => K.cell(pic(k), WARE[k].n, `${fmt(W.buyAt(k))} crowns`, W.have(k) ? String(W.have(k)) : null, () => { cur = k; draw(); }, k === cur ? 'on' : ''))), nx ? el('p', 'note', `Once you’ve earned ${crowns(nx)} with trading, people will offer you dearer goods. So far it’s ${crowns(Math.floor(S.mw.pr))}.`) : null), cur && L.includes(cur) ? side(cur, draw) : el('div', 'gside', P.empty('Choose something to buy or sell it. The prices change every day.')))]; };
const more = draw => W.own() ? [P.h4('More room, and better carts'), P.kit.upRows(['mrack', 'mcart', 'mtwo'].filter(k => k !== 'mtwo' || W.step() > 2), draw, {}, 'gaunt')] : [];
const store = draw => { const L = Object.keys(S.mw.st); return [...things(L, draw), ...more(draw)]; }, things = (L, draw) => { return L.length ? [P.split(P.grid(...L.map(k => K.cell(pic(k), WARE[k].n, `${S.mw.st[k].n} ${W.unit(k, S.mw.st[k].n)}`, null, () => { cur = k; draw(); }, k === cur ? 'on' : ''))), cur && S.mw.st[cur] ? side(cur, draw) : el('div', 'gside', P.empty('Choose something to sell it.')))] : [P.empty('The lock-up is empty.')]; };
const wish = draw => { const L = W.asks(); return L.length ? [el('p', 'note', 'They pay more than the market, but only today.'), P.rows(...L.map(q => P.row(`${W.count(q.k, q.n)} for ${nick(q.w)}`, `You have ${W.have(q.k)}.`, crowns(W.askPay(q)), btn('Bring it over', () => { const c = W.bring(q); if (c) { sfx('coins'); warm?.(q.w, 1); toast(`${nick(q.w)} pays ${crowns(c)}.`, 'good'); } draw(); }, { off: W.have(q.k) < q.n, pri: W.have(q.k) >= q.n }))))] : [P.empty('Nobody needs anything today. Ask again tomorrow.')]; };
const road = draw => {
  const m = S.mw, now = W.now(), A = m.go.map(e => P.row(`A cart to ${kin(e.to)}`, e.L.map(([k, n]) => W.count(k, n)).join(', ') + '.', `Back in ${day(e.t - now)}`)), l = m.last, les = W.pupil() && m.les === 'load'; if (les) return [el('p', 'note', 'Gaunt’s carter is waiting behind the house. He wants to be on the road to Sarn before noon.'), el('div', 'acts', btn('Load the cart', () => trial(), { pri: 1 }))];
  return [A.length ? P.rows(...A) : null, l ? P.rows(P.row(`The last cart, from ${kin(l.to)}`, `It brought back ${brought(l)}. ${l.q > .85 ? 'Everything arrived in one piece.' : l.q > .6 ? 'Some of it was a bit crushed.' : 'A lot of it was broken.'}`, sum9(l))) : null, W.busy() ? el('p', 'note', W.lv('second') ? 'Both your carts are on the road. When one of them is back, you can send it off again.' : 'Your carter is on the road. When he’s back, you can send him off again.') : W.full() ? P.rows(...HARB.map(p => P.row(kin(p), `There and back in ${day(W.hours(p))}. ${Object.keys(m.st).some(k => W.taste(k, p) > 1) ? `They’re short of ${Object.keys(m.st).filter(k => W.taste(k, p) > 1).map(nm).join(' and ')} there.` : 'They aren’t short of anything that you have.'}`, null, btn('Load for ' + kin(p), () => plan(p))))) : P.empty('There’s nothing in the lock-up that you could send.')].filter(Boolean);
};
// what goes on the cart, and what comes back
function plan(p) {
  const L = {}; let back = null, left = W.load(); for (const k of Object.keys(S.mw.st).sort((a, b) => W.taste(b, p) - W.taste(a, p))) { if (W.taste(k, p) < 1) continue; const n = Math.min(left, W.have(k)); if (n) { L[k] = n; left -= n; } } const sum = () => Object.values(L).reduce((a, n) => a + n, 0);
  P.sheet(`A cart to ${kin(p)}`, () => `${sum()} of ${W.load()} on the cart. There and back in ${day(W.hours(p))}.`, draw => [P.h4('What you send'), P.rows(...Object.keys(S.mw.st).map(k => P.row(WARE[k].n, `Here you’d get ${crowns(W.sellAt(k))}, there about ${crowns(Math.round(W.portAt(k, p) * .9))}.`, `${L[k] || 0} of ${W.have(k)}`, el('div', 'acts', btn('Less', () => { L[k] = Math.max(0, (L[k] || 0) - 1); draw(); }, { off: !L[k] }), btn('More', () => { L[k] = (L[k] || 0) + 1; draw(); }, { off: sum() >= W.load() || (L[k] || 0) >= W.have(k) }))))), P.h4('What the carter buys there with the money'), el('div', 'chips', btn('Nothing, only bring the money', () => { back = null; draw(); }, { pri: !back }), W.goods().filter(k => W.taste(k, p) < 1).map(k => btn(`${WARE[k].n} (${crowns(Math.round(W.portAt(k, p)))}, here ${crowns(W.sellAt(k))})`, () => { back = k; draw(); }, { pri: back === k }))), el('div', 'acts', btn('Load the cart', () => { const A = Object.entries(L).filter(([, n]) => n); close(true); load(A, q => { const e = W.send(p, A, q, back); if (!e) return; gain(10); toast(`The cart is on its way to ${kin(p)}. It will be back in ${day(W.hours(p))}.`, 'good', 6000); G.save(); }); }, { pri: 1, off: !sum() }), btn('Back', () => book('road')))], { size: 'wide' });
}
// at most twelve pieces go through your hands. When there are more, each of them stands for several
function load(A, done) { const all = A.flatMap(([k, n]) => Array(n).fill(k)), n = Math.min(12, all.length), L = Array.from({ length: n }, (_, i) => all[Math.floor((i + .5) * all.length / n)]), m = S.mw; loadCart(G.cur, L, { heart: m.n > 4 ? Math.min(.92, (m.sum || 0) / m.n) : 0, done }); }
const trial = () => { close(true); loadCart(G.cur, ['soap', 'candle', 'salt', 'crock', 'fish', 'salt', 'crock', 'rope', 'fish', 'salt'], { sub: 'For Lucian Gaunt', done: q => { S.mw.tr = q; changed('own'); toast(q > .44 ? 'The carter nods and climbs up. Go and tell Gaunt.' : 'The carter shakes his head and takes everything down again. Try it once more.', q > .44 ? 'good' : 'bad', 6000); } }); };
function use(id) { if (id === 'prices') book('market'); else if (id === 'goods') book('store'); else if (id === 'wish') book('wish'); else if (id === 'cart') book('road'); }
// what lies on the rack in the room
function stock9(I) {
  const hi = S.up?.mrack ? 5 : 3, MX = hi * 8, st = Object.entries(S.mw?.st || {}).sort((a, b) => b[1].n - a[1].n), key = hi + st.map(([k, e]) => k + e.n).join(); if (I.sw9 === key) return; I.sw9 = key; if (I.gw9) { I.scene.remove(I.gw9); I.gw9.traverse(o => o.geometry?.dispose?.()); I.gw9 = null; } const g = I.gw9 = new THREE.Group(); let i = 0; for (const [k, e] of st) for (let n = 0; n < Math.min(Math.ceil(e.n / (W.cap() / MX)), 12) && i < MX; n++) { const wide = ['crate', 'bale'].includes(WARE[k].sh); if (wide && i % 8 === 7) i++; if (i >= MX) break; const m = goods(k), c = i % 8 + (wide ? .5 : 0); m.position.set(-3.62, [.235, .835, 1.455, 1.935, 2.38][Math.floor(i / 8)], -1.32 + c * .4); m.rotation.y = PI2; g.add(m); i += wide ? 2 : 1; } I.scene.add(g);
}
const brought = l => [l.left > 0 ? crowns(l.left) : '', l.n ? W.count(l.back, l.n) : ''].filter(Boolean).join(' and ') || 'nothing at all', sum9 = l => { const v = Math.round(l.gain + (l.home || 0)); return `About ${crowns(Math.abs(v))} ${v < 0 ? 'lost' : 'earned'}`; };
const PI2 = Math.PI / 2; void Builder;
function bind(g) { G = g; W.hooks.home.push(r => { sfx('coins'); toast(`Your cart is back from ${kin(r.to)}, with ${brought(r)}.`, r.gain + r.home >= 0 ? 'good' : 'bad', 6000); }); }
return { pic, book, use, stock9, bind };
})();
const Wb = $waresbook;
// ---- cellars.js
const $cellars = (() => {
// The delver's own place: the lantern house on the Millstream with a shaft in the floor, and the old cellars underneath it.
// What you find down there that is old and broken can be sold as it is, to people who collect such things. The hall itself is in halls.js (cellar9), the room in small.js.
// S.dl9: own: the day you took it over, les: what Philippa has asked for, last { f, v, ok, n }: how the last trip down there went, sold: how many old things have gone to collectors



 





let G = null; const ID = 'cellar9';
const st = () => { const s = S.dl9 ||= {}; s.sold ||= 0; return s; };
const own = () => !!S.dl9?.own, pupil = () => !!S && !own() && guest9('delve');
const lv = k => S.up?.[k] || 0, olds = () => S.dv?.old || [];

// ---------- selling what is broken, as it is ----------
const K9 = [1, 1.5, 2.1], unitOf = id => X.HALL[id]?.u?.[0] || 5200;
const priceOf = o => Math.max(30, Math.round(unitOf(o.from) * 5.5 * (.8 + (o.v || .5) * .4) * K9[lv('dtab')]));
const WHO = ['a retired captain who has a whole room full of them', 'a lady in the Crown who never says what she wants them for', 'a schoolmaster from Tamar', 'two brothers who can’t agree on anything else', 'somebody who writes very long letters and never comes themself'];
function sell(o) { const c = priceOf(o); S.dv.old = olds().filter(q => q !== o); st().sold++; earn(c, 'found'); changed('own'); return c; }

// ---------- the table with the maps ----------
function maps() {
  const H = X.hl(), d = H.deep?.[ID] || 0, h = X.HALL[ID]; P.sheet(own() ? 'Your lantern house' : 'Philippa’s lantern house', 'What’s down there, and what you’ve brought up', draw => {
    const L = olds(), l = st().last; return [P.h4('The old cellars'), P.rows(P.row(d ? `You’ve been to floor ${d} of ${h.floors}.` : 'You haven’t been down there yet.', d ? d < h.floors ? 'It gets harder further down, and there’s more to find.' : 'You’ve seen all of it. But the cellars are never quite the same twice.' : 'Climb down through the shaft in the middle of the room.', null, l ? el('span', '', l.ok ? `Last time: ${crowns(l.v)}` : 'Last time you were carried out') : null)),
      P.h4('Old and broken things'), L.length ? P.rows(...L.slice(0, 12).map(o => P.row(Dv.oldN(o).replace(/^./, c => c.toUpperCase()), `From ${X.HALL[o.from]?.n.replace(/^The /, 'the ') || 'the old halls'}. A goldsmith could mend it. A collector takes it as it is.`, crowns(priceOf(o)), btn('Sell it', () => { const c = sell(o); sfx('coins'); toast(`Sold to ${WHO[st().sold % WHO.length]}, for ${crowns(c)}.`, 'good', 5000); draw(); }, { pri: 1, off: pupil() && st().les === 'piece' })))) : P.empty('You haven’t got any at the moment. They lie in chests, and in places where nobody has looked for a long time.'), L.length > 1 && !pupil() ? el('div', 'acts', btn(`Sell all ${L.length}, ${crowns(L.reduce((a, o) => a + priceOf(o), 0))}`, () => { let c = 0; for (const o of [...L]) c += sell(o); sfx('coins', 8); toast(`Sold for ${crowns(c)}.`, 'good'); draw(); })) : null,
      ...(own() ? [P.h4('For the house'), P.kit.upRows(['dtab', 'dbed', 'dflask'], draw, {}, 'philippa')] : [])];
  }, { size: 'mid' });
}
function use(id) { if (id === 'hatch') { X.unlock(ID); X.enter(ID); } else if (id === 'arms') S.q.f.sw9 ? dressAtLid(() => close(true)) : Kit.rackSword(P, close, () => G?.save?.()); else if (id === 'maps') maps(); }

// ---------- with Philippa Orme ----------
function kit(d) { const s = st(); if (s.les === d) return; s.les = d; s.pay = 0; s.last = null; X.unlock(ID); const n = S.nt ||= {}; n.salve = Math.max(n.salve || 0, 2); changed('own'); }
const newest = () => olds().filter(o => o.from === ID).at(-1);
const did = d => { const l = S.dl9?.last; return d === 'piece' ? !!newest() : !!l?.ok && l.f >= { first: 1, deep: 2, door: 3 }[d] && (d !== 'first' || l.v > 0); };
const quote = () => { const o = newest(); return o ? priceOf(o) : 0; };
function give() { const o = newest(); if (!o) return 0; const c = priceOf(o); S.dv.old = olds().filter(q => q !== o); return c; }
function begin() { const s = st(); s.own = S.day; s.les = 0; X.unlock(ID); changed('own'); }
const more = id => id === ID && S.dl9?.les === 'piece' && pupil() ? 7 : 1; // while she's waiting for one, there is one
function bind(g) { G = g; X.ends.push((r, v) => { if (r?.id === ID) { st().last = { f: r.f, v, ok: !r.ko, n: S.day }; S.dl9.fl = (S.dl9.fl || 0) + r.f; } }); Dv.luck.more = more; void G; void fmt; void UP; void DESIGNS$cellars; }
return { ID, st, own, pupil, priceOf, maps, use, kit, newest, did, quote, give, begin, more, bind };
})();
const Ce = $cellars;

let G = null; const lr = k => (S.lr ||= {})[k], st = k => lr(k)?.st || 0, who = k => TRADE[k].who, name = k => CAST[who(k)]?.n || '', first = k => name(k).split(' ')[0], put = (L, k) => { if (!L.includes(k)) L.push(k); };
const bar = (comp, m) => { if (!S.ingots.some(b => !b.ps && b.mass >= m - .05 && Object.keys(comp).every(c => (b.comp[c] || 0) > .3))) S.ingots.push({ comp: { ...comp }, mass: m, q: .7 }); }, plank = (w, n) => { if (WK.reduce((a, k) => a + boards(k), 0) < n) addBoards(w, n, .6, 0); };

// ---------- the people who teach, and what they have you make ----------
const T = {
  wood: { him: 'him', big: 'joinery', spot: 'bench', at: 'the joinery in Hollin End', bench: ['bench', 'lathe'], price: 400, trial: ['wdspoon', 'A wooden spoon'], jobs: [['wdcrate', 'An apple crate for Dorcas Finch'], ['wdboard', 'A bread board for Roz Tarry'], ['wdstool', 'A stool for the lighthouse']],
    met: () => !!Joi.wd().hi, say: () => Joi.TASK[0].say, plan: d => Joi.plan(d), know: d => Joi.learn(d), mat: d => plank(d === 'wdspoon' ? 'birch' : 'pine', Math.max(2, JOINS[d].boards || 1)), offer: () => Joi.offer(), mine: () => woodsIn(S.items),
    own() { S.own.wood = true; for (const d of ['wdspoon', 'wdboard', 'wdcrate', 'wdstool', 'wdmallet']) Joi.learn(d); const w = Joi.wd(); w.q = Math.max(1, w.q || 0); w.jd = 0; addBoards('birch', 4, .6, 0); addBoards('pine', 6, .55, 0); },
    about: 'A bench with a vice, a lathe that you work with your foot, two trestles for sawing logs, a rack for boards, a stove, and a strongbox under the shelf.', n: 'The house with the plane over the door', where: 'in Linden Square' },
  clock: { him: 'her', big: 'clocks', spot: 'bench', at: 'her workshop on Guild Row, next to the clock tower', bench: ['bench'], price: 1200, trial: ['drum', 'Your first clock'], jobs: [['openwatch', 'A watch for Tobit Marl'], ['openwatch', 'A watch for Sister Agathe'], ['drum', 'A clock for the reading room']],
    met: () => !!Clk.clk().hi, say: () => Clk.TASK[0].say, plan: d => Clk.plan(d), know: d => Clk.learn(d), mat: d => { if (Clk.clk().br.n < 2) Clk.addBrass(2 - Clk.clk().br.n, .62); bar({ cu: .65, zn: .35 }, Math.ceil(DESIGNS[d].mass * 1.15)); }, offer: () => Clk.offer(), mine: () => clocksIn(S.items),
    own() { S.own.clocks = true; for (const d of ['drum', 'openwatch']) Clk.learn(d); const c = Clk.clk(); c.q = Math.max(1, c.q || 0); c.zn += 60; Clk.addBrass(5, .62); c.jd = 0; bar({ cu: .65, zn: .35 }, 110); },
    about: 'A bench at the window with a lamp, a small lathe and a cutting engine, rolls for brass, a wall for the clocks that people bring you, a stove, and a strongbox.', n: 'The shop with the clock over the door', where: 'in Linden Square' },
  smith: { him: 'her', big: 'smithy', spot: 'forge', at: 'the smithy next to your workshop', bench: ['forge', 'forge2'], price: 900, trial: ['iwhook', 'A hook for an apron'], jobs: [['iwshoe', 'A shoe for Gudrun’s mare'], ['iwhinge', 'A hinge for the churchyard gate'], ['iwnails', 'A handful of nails for Anselm Birk']], take: 1,
    met: () => !!(Smi.smi().hi0 || Smi.smi().met), say: () => WORDS.smith.say, plan: d => Smi.plan(d), know: d => put(S.iw ||= [], d), mat: d => bar({ fe: 1 }, Math.ceil(DESIGNS[d].mass * 1.15)), offer: () => Smi.offer(), mine: () => S.items.filter(i => isIron(i.design)).concat(armsIn(S.items)),
    own() { S.own.smithy = true; for (const d of ['iwhook', 'iwshoe', 'iwhinge', 'iwnails']) put(S.iw ||= [], d); Smi.smi().q ||= 0; bar({ fe: 1 }, 260); G.dirty = true; },
    about: 'A brick forge with bellows, an anvil on an oak block, a water tub, a grindstone, racks for what you have made, and a strongbox by the wall.', n: 'The house with the anvil over the door', where: 'on the Millstream' },
  glass: { him: 'her', big: 'glassworks', spot: 'lamp', at: 'the shore, near the old glassworks', bench: ['lamp'], price: 1500, trial: ['glbead', 'A glass bead'], jobs: [['glbead', 'A green bead for Nettie'], ['glstripe', 'A striped bead for the Heron'], ['glowl', 'Two eyes for an owl']], take: 1,
    met: () => !!Gla.gl().hi, say: () => Gla.TASK[0].say.slice(0, 2), plan: d => Gla.plan(d), know: d => Gla.learn(d), mat: () => { }, offer: () => Gla.offer(), mine: () => glassIn(S.items),
    own() { S.own.glass = true; for (const d of ['glbead', 'glstripe', 'glowl']) Gla.learn(d); const g = Gla.gl(); g.q = Math.max(1, g.q || 0); g.jd = S.day; },
    about: 'A small furnace with one pot, a bench for the pipe, a table with a flame for beads, a cooling oven, shelves, and a strongbox.', n: 'The house with the glass over the door', where: 'on the Millstream' },
};
// Three of them have no workshop where you could sit down next to them. They teach you in the small place itself, which belongs to them until you take it over (hers)
T.herb = { him: 'her', big: 'sm_herb', hers: 'Bettany’s herb shop', spot: 'mortar', at: 'her flower cart on Market Square', bench: ['mortar', 'flask', 'phial'], price: 600, trial: ['cough', 'Two bottles of cough syrup'], jobs: [['steady', 'Two bottles of steady hands for the playhouse'], ['heal', 'Two bottles of red draught for the infirmary'], ['cough', 'Two bottles of cough syrup for the choir']],
  met: () => true, say: () => WORDS.herb.say, go: () => { if (Pot.po().cur) return false; Pb.book('make', piece('herb')); return true; }, know: d => Pot.learn(d, 1), mat: d => { if (!Pot.po().cur) Pot.kit(d); }, offer: () => Pb.dusty(false),
  thing: d => `two bottles of ${POT[d].n.toLowerCase()}`, fits: (d, q) => Pot.of(d).filter(b => b.q >= q && b.n > 1), hand: b => Pot.draw(b, 2), worth: b => 2 * Pot.worth(b),
  mine: () => (S.po?.b || []).flatMap(b => Array.from({ length: Math.min(6, b.n) }, (_, i) => ({ id: `b${b.id}.${i}`, g9: () => objOf(b) }))),
  own() { Pot.begin(); Pot.kit('cough'); }, about: 'A long bench with a mortar and a flask, a chest with twenty-four small drawers, a shelf for your bottles, a stove, and a strongbox.', n: 'The house with the mortar over the door', where: 'in Linden Square' };
const barrel = c => { const b = new Builder(), g = new THREE.Group(); cask(b, 0, 0, 0, .29, .74, c); b.build(g, {}); return g; };
T.brew = { him: 'him', big: 'sm_brew', hers: 'Hamish’s brewhouse', what: 'A small brewhouse', spot: 'kettle', at: 'his cooperage on the Millstream', bench: ['kettle', 'mash', 'mix', 'tun:0', 'book'], price: 800, trial: ['ale', 'Your first barrel of small ale'], jobs: [['lemon', 'A barrel of lemonade for the harbour children'], ['ale', 'A barrel of small ale for the old mill'], ['palea', 'A barrel of pale ale for the boatyard']],
  met: () => !!S.wr?.cooper, say: () => WORDS.brew.say, go: id => { const b = Bw.bw(); if (b.cur || b.t.length || id === 'book') return false; Bk.book('brew', piece('brew')); return true; }, know: d => Bw.learn(d, 1), mat: d => Bw.kit(d), offer: () => Bk.forSale(),
  thing: d => `a barrel of ${BREW[d].n.toLowerCase()}`, fits: (d, q) => (S.bw?.c || []).filter(c => c.k === d && c.q >= q && c.n > 0), hand: () => { S.bw.c = []; S.bw.t = []; }, /* he keeps the rest of the brew, the malt was his */ worth: c => Bw.MUGS * Bw.worth(c.k, c.q, c.r),
  wait: d => { const t = (S.bw?.t || []).find(t => t.k === d); return t ? Bw.ready(t) ? `${BREW[d].n} is ready in Hamish’s tun. Fill it into barrels.` : `${BREW[d].n} is working in Hamish’s tun. It needs about ${Math.max(1, Math.round(Bw.leftH(t)))} more hours.` : ''; },
  mine: () => (S.bw?.c || []).flatMap(c => Array.from({ length: c.n }, (_, i) => ({ id: `c${c.id}.${i}`, g9: () => barrel([.55 - .04 * (i % 3), .37, .23]) }))), keep: () => Bk.book('cellar'),
  own() { Bw.begin(); }, about: 'A copper, a mash tun, one tun to let it work in, a tub for lemonade, a rack for six barrels, and a strongbox.', n: 'The house with the tankard over the door', where: 'on the Millstream' };
const BOWLS = { vegsoup: 'three bowls of vegetable soup', pancake: 'three plates of pancakes', guests5: 'five guests', guests10: 'ten guests' };
T.inn = { him: 'her', big: 'sm_inn', hers: 'Roz’s cookshop', what: 'A small cookshop', spot: 'cook', at: 'the Drowned Lantern', bench: ['cook', 'board', 'hobs', 'tap', 'coldbox', 'sink', 'hatch', 'bin', 'tab'], price: 900, trial: ['vegsoup', 'Your first pot of soup'], jobs: [['guests5', 'Five guests at Roz’s two tables'], ['pancake', 'Pancakes for the crew of the night boat'], ['guests10', 'Ten guests without any help']],
  met: () => true, say: () => WORDS.inn.say, go: id => { Ib.use(id); return true; }, know: () => { }, mat: d => Tv.kit(d), offer: () => Ib.forSale(), thing: d => BOWLS[d],
  fits: (d, q) => { if (Tv.party(d)) return Tv.served() >= Tv.party(d) ? [{ g: 1 }] : []; const L = (S.inn?.c || []).filter(c => c.r === d && c.q >= q && !c.nm); return L.reduce((a, c) => a + c.n, 0) >= 3 ? [{ r: d }] : []; }, hand: it => { const q = Tv.inn(); if (it.g) q.gj = 0; else q.c = q.c.filter(c => c.r !== it.r); }, worth: it => it.g ? 3 * Tv.priceOf('vegsoup') : 3 * Tv.priceOf(it.r),
  tell: (d, ok) => !Tv.party(d) ? null : ok ? 'Tell Roz how it went.' : `Look after ${BOWLS[d]} in Roz’s cookshop. ${Tv.served() || 'None'} so far. People come in between eleven in the morning and eleven at night.`,
  mine: () => [], own() { Tv.begin(); }, about: 'Two tables, two stools at the counter, a range with two rings, two casks, a sink and a strongbox.', n: 'The house with the bed over the door', where: 'in Linden Square' };
const LAND = { potato: 'a strip of potatoes', lettuce: 'a strip of lettuce', carrot: 'a strip of carrots', wheat: 'two strips of wheat' }, MANY = { potato: 'potatoes', lettuce: 'lettuce', carrot: 'carrots', wheat: 'wheat' };
T.farm = { him: 'her', big: 'sm_farm', hers: 'Gudrun’s store', what: 'Four strips of land, and a store', spot: 'cart', at: 'Grice and Thwaite, on Market Square', bench: ['cart'], price: 500, trial: ['potato', 'A strip of potatoes'], jobs: [['lettuce', 'Lettuce for the Drowned Lantern'], ['carrot', 'Carrots for the infirmary'], ['wheat', 'Two strips of wheat before the rain']],
  met: () => true, say: () => WORDS.farm.say, start: () => G.toFarm('cart'), go: () => { G.toFarm('cart'); return true; }, know: () => { }, mat: d => { Fm.kit(d); if (G.mode === 'farm') for (const e of G.cur.beds || []) G.cur.show(e); }, offer: () => P.note('The last farm', ['The board at the gate says what the whole farm costs. The barn, the house and the other fields go with it, and your four strips stay yours.']), thing: d => LAND[d],
  fits: (d, q) => { const L = (S.fm?.in9 || []).filter(h => h.k === d && h.q >= q); return L.length >= (d === 'wheat' ? 2 : 1) ? [L[0]] : []; }, hand: it => { const f = Fm.fm(); f.st = {}; f.in9 = []; if (st('farm') === 2) Fo.add(Fo.home(), 'potato', 12, .75); }, worth: it => it.n * Fm.worth(it.k, it.q) * .4,
  tell: (d, ok) => { if (ok) return `Tell Gudrun Thwaite that ${LAND[d]} ${d === 'wheat' ? 'are' : 'is'} in.`; const q = S.fm?.f?.[{ potato: 0, lettuce: 0, carrot: 1 }[d] ?? (S.fm?.f?.[2]?.k === 'wheat' ? 2 : 3)], t = q && Fm.task(q); return `${{ clear: 'Cut down the brambles', plough: 'Plough the empty strip', sow: `Sow the ${MANY[d]}`, water: `Water the ${MANY[d]}`, weed: `Weed the ${MANY[d]}`, reap: `Bring in ${LAND[d]}` }[t] || `Bring in ${LAND[d]}`}. Gudrun’s land is behind the gate of the old Larkin farm. The cart at the back of her store in Linden Square takes you there.`; },
  wait: d => { const q = (S.fm?.f || []).find(q => q?.k === d); return q && q.g < 1 && !Fm.task(q) ? `The ${MANY[d]} ${d === 'carrot' || d === 'potato' ? 'are' : 'is'} growing. It takes about ${Math.max(1, Math.round(Fm.left(q)))} more hours.` : ''; },
  mine: () => [], own() { Fm.begin(); }, about: 'Four strips just behind the gate of the Larkin farm, a cart that goes there and back, a store with a rack for crates, a chest of seeds, and a strongbox.', n: 'The house with the wheat over the door', where: 'in Linden Square' };
const DOWN = { first: 'what you’ve found', piece: 'the old piece', deep: 'the second floor', door: 'the third floor' };
T.delve = { him: 'her', big: 'sm_delve', hers: 'Philippa’s lantern house', what: 'A house with a shaft in the floor', spot: 'hatch', at: 'the museum', bench: ['hatch', 'arms', 'maps'], price: 700, trial: ['first', 'The first cellar'], jobs: [['piece', 'Something old and broken'], ['deep', 'The second floor'], ['door', 'The third floor']],
  met: () => true, say: () => WORDS.delve.say, go: id => { Ce.use(id); return true; }, know: () => { }, mat: d => Ce.kit(d), offer: null, thing: d => DOWN[d],
  fits: d => Ce.did(d) ? [{ d }] : [], hand: it => { S.dl9.pay = it.d === 'piece' ? Ce.give() : 0; }, worth: it => it.d === 'piece' ? 60 + (S.dl9.pay || Ce.quote()) : { deep: 110, door: 200 }[it.d] || 0,
  tell: (d, ok) => ok ? d === 'piece' ? 'Bring Philippa the old piece that you’ve found.' : 'Tell Philippa how it went.' : { first: 'Climb down the shaft in Philippa’s lantern house, look around on the first floor, and come back up on your own feet with something in your purse.', piece: 'Find something old and broken in the cellars. It lies in chests and in cupboards.', deep: 'Go down to the second floor of the old cellars, and come back up on your own feet.', door: 'Go down to the third floor of the old cellars, and come back up on your own feet.' }[d],
  mine: () => [], own() { Ce.begin(); }, about: 'A shaft with a winch, a rack for what you take with you, a table for maps and old things, a bed, and a strongbox.', n: 'The house with the lantern over the door', where: 'on the Millstream' };
const DEALS = { load: 'a cart for Sarn', salt: 'eight sacks of salt', trip: 'a cart to another harbour', gain: 'forty crowns' };
T.trade = { him: 'him', big: 'sm_trade', hers: 'Gaunt’s lock-up', what: 'A lock-up with a cart', spot: 'cart', at: 'the auction house', bench: ['cart', 'prices', 'goods', 'wish'], price: 1000, trial: ['load', 'A cart for Sarn'], jobs: [['salt', 'Eight sacks of salt'], ['trip', 'A cart to another harbour'], ['gain', 'Forty crowns out of two hundred']],
  met: () => true, say: () => WORDS.trade.say, go: id => { Wb.use(id); return true; }, know: () => { }, mat: d => Wa.kit(d), offer: null, thing: d => DEALS[d],
  fits: d => { const m = S.mw || {}; return ({ load: (m.tr || 0) > .44, salt: (m.sold9 || 0) >= 8 || Wa.gained() > 24, trip: !!m.last && m.les === 'trip', gain: Wa.gained() >= 40 })[d] ? [{ d }] : []; }, hand: it => { const m = Wa.mw(); if (it.d === 'gain') { S.money = Math.max(0, S.money - Math.min(200, S.money)); m.ln = 0; } m.tr = 0; }, worth: it => ({ salt: 40, trip: 60, gain: 120 })[it.d] || 0,
  tell: (d, ok) => ok ? 'Tell Lucian Gaunt how it went.' : { load: 'Load the cart that stands in Gaunt’s lock-up in Linden Square, so that nothing breaks and it doesn’t lean over.', salt: `Sell the eight sacks of salt from Gaunt’s lock-up in Linden Square to people who need some. ${S.mw?.sold9 || 'None'} so far.`, trip: S.mw?.go?.length ? `The cart is on its way to ${Wa.kin(S.mw.go[0].to)}. It will be back in about ${Math.max(1, Math.round(S.mw.go[0].t - Wa.now()))} hours.` : `Send what’s in Gaunt’s lock-up to a harbour where they’re short of it, ${Wa.kin(Wa.HARB[1])} for example.`, gain: `Buy cheap and sell dear with Gaunt’s two hundred crowns, until you’ve made forty. So far it’s ${Math.max(0, Wa.gained())}.` }[d],
  mine: () => [], own() { Wa.begin(); }, about: 'A rack for twenty-four pieces, a book with the prices of the day, a pair of scales, a cart with a carter, and a strongbox.', n: 'The house with the scales over the door', where: 'in Linden Square' };
export const LIST = Object.keys(T), BY = Object.fromEntries(LIST.map(k => [who(k), k])), BIG = Object.fromEntries(LIST.map(k => [T[k].big, k]));
const step = k => st(k) === 2 ? T[k].trial : st(k) === 3 ? T[k].jobs[Math.min(2, lr(k).j || 0)] : null, piece = k => step(k)?.[0], bareq = k => st(k) === 2 ? .445 : .395, fits = k => T[k].fits ? piece(k) ? T[k].fits(piece(k), bareq(k)) : [] : S.items.filter(i => i.design === piece(k) && i.q >= bareq(k) && !i.l9).sort((x, y) => priceParts(x).total - priceParts(y).total), thing = (d, k) => T[k].thing ? T[k].thing(d) : DESIGNS[d].name.toLowerCase(), hand = (k, it) => T[k].hand ? T[k].hand(it) : G.take(it), worth = (k, it) => (T[k].worth ? T[k].worth(it) : priceParts(it).total) || 0;

// ---------- how it begins ----------
const HAVE = { gold: () => !!S.own.bench && S.stat.made > 3, mine: () => cameAs(S) === 'mine', delve: () => !!S.gu?.delve?.st || cameAs(S) === 'delve', trade: () => cameAs(S) === 'trade' || (S.gu?.trade?.r || 0) > 1 }, have = k => HAVE[k] ? HAVE[k]() : has9(k) || cameAs(S) === k;
// What they have noticed about you: the trade that you came with, and then the others in turn, so that two teachers don't both talk about the same thing
const seen = k => { const n = q => Object.values(S.lr || {}).filter(l => l.from === q).length; return [...new Set([cameAs(S), ...KEYS])].filter(q => q !== k && WORDS[k].see[q] && have(q)).sort((a, b) => n(a) - n(b))[0] || null; };
const ORDER = {
  gold: 'clock glass trade smith wood delve inn herb brew farm', mine: 'smith delve wood glass trade clock inn herb brew farm', clock: 'smith glass trade wood herb inn brew delve farm', smith: 'wood delve clock glass trade inn brew herb farm', wood: 'smith farm clock glass trade inn brew herb delve', glass: 'clock herb brew trade smith wood inn delve farm',
  herb: 'glass farm brew inn trade wood smith clock delve', trade: 'wood glass inn clock smith brew farm herb delve', brew: 'inn farm wood herb glass trade smith clock delve', inn: 'farm brew herb trade wood glass smith clock delve', farm: 'inn brew herb wood smith trade glass clock delve', delve: 'smith trade herb glass clock wood inn brew farm',
};
const fresh = q => S.day - q.d <= 5;
export function morning(L) {
  Wa.morning(L); const A = Object.values(S.lr ||= {}); if (S.day < 3 || A.some(q => q.st === 2 || q.st === 3 || q.st === 1 && fresh(q)) || S.day - (S.lrd || 0) < 3 || (S.stat.made || 0) < 4 + 9 * A.length && S.day - (S.lrd || 0) < 6) return;
  const k = [...new Set([...ORDER[cameAs(S)].split(' '), ...LIST])].find(q => T[q] && !has9(q) && !st(q)), f = k && seen(k); if (!f) return; S.lrd = S.day; S.lr[k] = { st: 1, by: 'seen', from: f, d: S.day }; L.push(`There was a note under your door. “${WORDS[k].note}”`); changed('own');
}
// Whoever keeps buying what a trade makes is sooner or later asked why
export const need = k => { if (!T[k]?.met() || !WORDS[k]?.need || has9(k) || st(k)) return; const N = S.lrn ||= {}; if (N[k + 'd'] === S.day) return; N[k + 'd'] = S.day; N[k] = (N[k] || 0) + 1; if (N[k] >= 3) { S.lr[k] = { st: 1, by: 'need', d: S.day }; changed('own'); } };

function invite(k) {
  const W = WORDS[k], l = lr(k), p = who(k), L = l?.by === 'seen' && l.from ? [W.see[l.from], ...W.ask.slice(1)] : l?.by === 'need' ? [W.need, ...W.ask.slice(1)] : [...W.ask]; if (l) l.told = 1; const last = L.pop(), ask = () => say(p, last, [{ t: 'Start right away', fn: () => begin(k) }, { t: 'Say that you will come back another day', fn: () => { G.close(); (S.lr[k] ||= { st: 1, by: 'asked', d: S.day }).told = 1; G.save(); } }]);
  L.length ? chain(p, L, ask, 1) : ask();
}
const give = k => { const d = piece(k); T[k].know(d); T[k].mat(d); changed('stock'); };
function begin(k) {
  const l = S.lr[k] = { ...(lr(k) || { by: 'asked' }), st: 2, d: S.day, in: 1, told: 1 }; give(k); sfx('quest'); changed('own'); (S.log ||= []).push(`Day ${S.day}. ${name(k)} let you use ${T[k].him === 'him' ? 'his' : 'her'} ${useOf(k)} for the first time.`); void l;
  chain(who(k), WORDS[k].go, () => { G.save(); if (T[k].start) T[k].start(); else if (G.cur?.def?.id !== T[k].big) G.toRoom(T[k].big, T[k].spot); });
}
// ---------- showing what you have made ----------
function shown(k, it) {
  const l = lr(k), W = WORDS[k], p = who(k); if (l.st === 2) return chain(p, T[k].say(), () => {
    if (T[k].take || T[k].hand) hand(k, it); else it.l9 = 1; /* the first one is yours to keep */ l.st = 3; l.j = 0; warm(p, 8); gain(XP.favour); sfx('quest'); if (W.got) toast(W.got, 'good', 8000); if (k === 'wood') { Joi.learn('wdstool'); Joi.learn('wdmallet'); Joi.wd().q = Math.max(1, Joi.wd().q || 0); } if (k === 'clock') { Clk.learn('openwatch'); Clk.clk().q = Math.max(1, Clk.clk().q || 0); } if (k === 'glass') Gla.gl().q = Math.max(1, Gla.gl().q || 0); changed('own'); G.save(); job(k); }, 1);
  const pay = Math.max(20 + 5 * l.j, Math.round(worth(k, it) * .9)); chain(p, [W.jobs[l.j].b], () => {
    hand(k, it); earn(pay); toast(`${first(k)} gives you ${crowns(pay)}.`, 'good', 6000); warm(p, 6); gain(XP.favour); sfx('coin'); l.j++; if (l.j < 3) { changed('own'); G.save(); return job(k); }
    l.st = 4; changed('own'); G.save(); chain(p, W.own, () => { sfx('quest'); toast(`${T[k].n} ${T[k].where} is to let. You can go on using ${first(k)}’s ${useOf(k)} until then.`, 'good', 9000); G.save(); }); }, 1);
}
// What they let you use, and what they give you for a job. Not everybody has a bench
const USE = { trade: 'lock-up', delve: 'lantern house', inn: 'kitchen', farm: 'land', brew: 'copper', smith: 'forge' }, useOf = k => USE[k] || 'bench';
const GIVE = { trade: 'You have the cart and some goods to begin with.', delve: 'There are two salves on the shelf for you.', farm: 'You have the seed and everything you need for it.' };
const job = k => { give(k); chain(who(k), WORDS[k].jobs[lr(k).j].a, () => { toast(`${step(k)[1]}. ${GIVE[k] || `You have ${T[k].fits ? 'the recipe' : 'the pattern'} and everything you need for it.`}`, 'good', 7000); G.save(); }); };
const show = k => { const L = fits(k); L.length > 1 && !T[k].fits ? G.choose('Which one?', L, it => shown(k, it)) : shown(k, L[0]); };
function options(k) {
  if (prem9(k)) return []; const s = st(k), W = WORDS[k], him = T[k].him, p = who(k); if (S.sm?.[k]) return !T[k].offer ? [] : [{ t: 'Ask about the big workshop', note: `What it would cost to work here with ${him}`, fn: () => { G.close(); T[k].offer(); } }]; if (has9(k)) return [];
  if (s < 2) return [{ t: W.q, note: 'A day in the workshop. It costs nothing', fn: () => invite(k) }];
  if (s === 4 && T[k].hers) return [{ t: 'Say that you would like to take it over', note: `${crowns(T[k].price)} for the key`, fn: () => { G.close(); rent(k); } }];
  if (s === 4) return [{ t: 'Ask about the small house again', note: `${crowns(T[k].price)} for the key`, fn: () => chain(p, [W.own[1]], () => G.story.talkTo(p)) }];
  const L = fits(k), d = piece(k); return [L.length ? { t: T[k].tell?.(d, 1) ? `Tell ${him} how it went` : `${T[k].fits ? 'Give' : 'Show'} ${him} the ${thing(d, k).replace(/^an? /, '')}`, note: step(k)[1], fn: () => show(k) } : { t: s === 2 ? 'Ask how it’s done again' : 'Ask about the job again', note: step(k)[1], fn: () => { give(k); chain(p, s === 2 ? [W.how] : W.jobs[lr(k).j].a, () => { }); } }];
}
export const active = () => LIST.flatMap(k => {
  const l = lr(k), s = l?.st || 0, B = T[k], p = who(k), n = name(k); if (!s || s === 5 || has9(k)) return []; if (s === 1) return l.by === 'asked' || !fresh(l) ? [] : [{ t: l.by === 'need' ? 'Something about your shopping' : 'A note under the door', s: `${n} would like to talk to you. You will find ${B.him} at ${B.at}.`, at: p }];
  if (s === 4) return [{ t: 'A small place of your own', s: B.hers ? `You can take over ${B.hers} for ${crowns(B.price)}.` : `${B.n} ${B.where} is to let for ${crowns(B.price)}.`, at: B.hers ? p : RID(k) }]; const where = B.hers ? `in ${B.hers}` : `at ${first(k)}’s bench`; const d = piece(k), ok = fits(k).length, wait = !ok && B.wait?.(d); return [wait ? { t: s === 2 ? `A day with ${n}` : `Three small jobs, ${l.j + 1} of 3`, s: wait, at: RID(k) } : { t: s === 2 ? `A day with ${n}` : `Three small jobs, ${l.j + 1} of 3`, s: B.tell?.(d, !!ok) || (ok ? `${B.fits ? 'Give' : 'Show'} ${n} the ${thing(d, k).replace(/^an? /, '')}.` : s === 2 ? `Make this ${where}: ${thing(d, k)}, judged 45 or better. Then show it to ${B.him}.` : `${step(k)[1]}. Make this ${where}: ${thing(d, k)}, judged 40 or better.`), at: B.hers && !ok ? RID(k) : p }];
});
export const wantsYou = p => { const k = BY[p]; return !!k && !has9(k) && (st(k) === 1 && fresh(lr(k)) && lr(k).by !== 'asked' && !lr(k).told || st(k) > 1 && st(k) < 4 && fits(k).length > 0); };

// ---------- in the workshop of the person who teaches you: the bench is yours for now, the rest isn't ----------
let through = 0; const THEIRS = ['tools', 'gtools', 'patterns', 'jobs', 'slate', 'rack', 'saw', 'shelf', 'brass', 'pot', 'oven', 'mix', 'colour', 'stand', 'stand1', 'stand2', 'engine', 'box', 'keep', 'jars', 'notes', 'crates', 'seeds'];
export function room(id, I, go) {
  const k = BIG[I?.def?.id]; if (through || !k || !guest9(k) || prem9(k) || id === 'out' || id === 'city' || id.startsWith('npc:')) return false; if (T[k].go && T[k].bench.includes(id.startsWith('tab:') ? 'tab' : id) && piece(k)) return T[k].go(id); if (T[k].bench.includes(id) && piece(k)) { if (!T[k].fits && !DESIGNS[piece(k)]) return false; T[k].plan(piece(k)); return true; } if (T[k].bench.includes(id)) return false;
  if (THEIRS.includes(id)) { toast(['tools', 'gtools', 'patterns'].includes(id) ? `That belongs to ${name(k)}. You can buy tools and patterns when you have a place of your own.` : `That belongs to ${name(k)}. The ${{ forge: 'forge', lamp: 'small flame', kettle: 'copper', hatch: 'kitchen', cart: 'cart' }[T[k].spot] || 'bench'} is free for you.`, '', 4500); return true; }
  if (T[k].hers) return false; const l = lr(k); through = 1; l.in = 0; try { go(); } finally { l.in = 1; through = 0; } return true;
}

// ---------- the small place ----------
const cost = k => T[k].price;
function rent(k) { const B = T[k]; P.sheet(B.hers || 'To let', `${B.n} ${B.where}`, () => [el('p', 'note', B.hers ? WORDS[k].key : 'There’s a slip of paper behind the glass, in square handwriting: “Dry, warm, and the roof is new. Put the money in the box and take the key from the hook. No subletting and no goats. G. Plumb.”'), P.rows(P.row(B.what || 'A small workshop', B.about, null, P.buy(cost(k), () => take(k), { t: `Take the key, ${cost(k).toLocaleString('en-US')}` }))), el('p', 'note', 'You pay once. Your money and everything in your stores is there for you as well, wherever you work.')], { size: 'mid' }); }
// The first people come on the very day that you open
const OPEN = { wood: () => Joi.refill(), clock: () => Clk.refill(), smith: () => Ij.refill(), glass: () => Gla.refill(), herb: () => Pot.first9(), brew: () => Bw.first9(), farm: () => Fm.first9() };
function take(k) { (S.sm ||= {})[k] = 1; T[k].own(); OPEN[k]?.(); const l = S.lr[k]; l.st = 5; l.in = 0; l.d = S.day; gain(XP.rank); sfx('done'); changed('own'); changed('stock'); close(true); (S.log ||= []).push(`Day ${S.day}. You rented ${B9(k)}.`); toast('The key is a bit stiff, but it turns.', 'good', 5000); G.city?.refresh?.(); G.save(); if (G.cur?.def?.id !== RID(k)) G.toRoom(RID(k)); }
// Whoever came to Caldmere with this trade has the small place from the first day on (starts.js)
export function given(k) { (S.sm ||= {})[k] = 1; T[k].own(); OPEN[k]?.(); (S.lr ||= {})[k] = { st: 5, by: 'self', d: S.day, j: 3, in: 0 }; }
export const RID9 = RID, fits9 = (k, d, q = .3) => T[k].fits ? T[k].fits(d, q) : S.items.filter(i => i.design === d && i.q >= q && !i.l9), hand9 = (k, it) => T[k].hand ? T[k].hand(it) : G.take(it);
const B9 = k => T[k].n[0].toLowerCase() + T[k].n.slice(1) + ' ' + T[k].where;
hooks.name = k => S.sm?.[k] || isHome(k) ? `Go into your ${{ wood: 'woodworking shop', clock: 'clock shop', smith: 'forge', glass: 'glass house', herb: 'herb shop', brew: 'small brewhouse', inn: 'cookshop', farm: 'farm store', trade: 'lock-up', delve: 'lantern house' }[k] || 'workshop'}` : T[k].hers && !prem9(k) ? guest9(k) ? `Go into ${T[k].hers}` : `${T[k].hers}. Look in at the window` : st(k) === 4 ? 'To let. Have a look at it' : 'Look in at the window';
hooks.taught = k => guest9(k) && !has9(k);
hooks.door = k => { if (S.sm?.[k] || isHome(k) || T[k].hers && guest9(k) && !has9(k)) return false; if (T[k].hers && !prem9(k)) { P.note(T[k].hers, WORDS[k].window); return true; } if (st(k) === 4) { rent(k); return true; } prem9(k) ? P.note(T[k].n, ['Somebody else works in here now. You can see a jacket on the hook and half a sandwich on the bench.', 'They wave at you through the window.']) : P.note(T[k].n, ['The room behind the window is empty. It has been swept, and there’s a key on a hook next to the door.', `There’s a card in the window. “To let, but only to somebody who has learned the trade. G. Plumb.” Somebody has written underneath it: “Then learn it! Ask ${name(k)}, at ${T[k].at.replace(/^her /, 'the ')}.”`]); return true; };
const small = { wood: s => Joi.use(s), clock: s => Clk.use(s), smith: s => Smi.use(s), glass: s => Gla.use(s), herb: s => Pb.use(s, G.cur), brew: s => Bk.use(s, G.cur), inn: s => Ib.use(s), farm: s => Fb.store9(s), trade: s => Wb.use(s), delve: s => Ce.use(s) };
for (const k of LIST) { hooks.mine[k] = () => T[k].mine(); hooks.use[k] = s => s === 'slate' && k === 'smith' ? Ij.slate() : s === 'slate' && k === 'herb' ? Pb.book('orders') : s === 'box' ? strongbox(k) : s === 'keep' ? T[k].keep ? T[k].keep() : keep(k) : small[k](s); }
hooks.enter.farm = hooks.tick.farm = I => Fb.stock9(I); hooks.enter.delve = hooks.tick.delve = I => { fitD(I); if (I.sw9) I.sw9.visible = !S.q.f.sw9; }; hooks.enter.trade = I => { Wa.tick(); fit9(I); Wb.stock9(I); }; hooks.tick.trade = I => { fit9(I); Wb.stock9(I); };
hooks.enter.inn = I => { seats9(1); Lf.start(I); }; hooks.tick.inn = (I, dt) => I.life?.tick(dt); hooks.leave.inn = I => { I.life?.leave(); I.life = null; };
hooks.enter.brew = (I, f) => { place9(1); Hall.enter?.(I, f); }; hooks.tick.brew = (I, dt) => Hall.tick?.(I, dt); hooks.leave.brew = I => Hall.leave?.(I);
T.herb.keep = () => Pb.book('bottles'); hooks.enter.herb = I => Pb.enter(I); hooks.leave.herb = I => Pb.leave(I);
function keep(k) { P.sheet('What you have made here', () => { const n = T[k].mine().length; return n ? `${n} ${n === 1 ? 'piece' : 'pieces'} on the shelves` : 'The shelves are still empty'; }, () => { const L = T[k].mine(); return [L.length ? P.grid(...L.map(i => P.itemCell(i, () => P.item(i, () => keep(k))))) : P.empty('Whatever you make here stands on these shelves until you sell it or put it out at your stall.')]; }, { size: 'mid' }); }
function strongbox(k) { const M = S.ingots.reduce((a, b) => a + b.mass, 0), ore = Object.values(S.ore).reduce((a, b) => a + (+b || 0), 0), bd = WK.reduce((a, w) => a + boards(w), 0); P.sheet('The strongbox', `${crowns(Math.floor(S.money))}`, () => [P.rows(P.row('Metal', `${S.ingots.length} ${S.ingots.length === 1 ? 'bar' : 'bars'}, ${Math.round(M)} grams. ${Math.round(ore)} grams of ore`), P.row('Stones', `${S.stones.length} cut, ${S.rough.length} rough`), bd ? P.row('Wood', `${bd} ${bd === 1 ? 'board' : 'boards'}`) : null, P.row('Finished pieces', `${S.items.length}`)), el('p', 'note', 'A runner from the Counting House carries it back and forth, so you always have the same money and the same stores in each of your workshops.'), el('div', 'acts', btn('Look at what you have made', () => { close(true); keep(k); }), btn('Close', () => close()))], { size: 'small' }); }

export function bind(g) {
  G = g; Ij.bind(g); Ce.bind(g); Wb.bind(g); setInterval(() => { if (S?.mw?.go?.length && !g.cur?.play) Wa.tick(); }, 4000); ASKERS.push(p => BY[p] ? options(BY[p]) : []); manners.push(p => { if (p === 'philippa') need('delve'); if (p === 'henrike') need('clock'); const k = BY[p], l = k && lr(k); if (!l || l.st !== 1 || l.told || l.by === 'asked' || has9(k) || !T[k].met()) return false; invite(k); return true; });
  Wr.lets.push(() => LIST.filter(k => st(k) === 4 && !T[k].hers && !S.sm?.[k]).map(k => P.row(T[k].n, `${T[k].where[0].toUpperCase() + T[k].where.slice(1)}. ${T[k].about}`, crowns(cost(k)), btn('Look at the contract', () => { close(true); rent(k); }, { pri: 1 }))));
  g.lessons = cards; g.needs = need; Bw.hooks.need = need; Pot.hooks.need = need; Fo.hooks.need = need;
}
// The board in the Commons Hall: whoever would like to teach somebody
export function cards() { G.saw9?.('board'); const L = LIST.filter(k => !has9(k) && st(k) < 2); P.sheet('Somebody to learn from', 'Cards from people who would like to show you what they do', () => [L.length ? P.rows(...L.map(k => P.row(TRADE[k].n, `“${WORDS[k].card}”`, null, btn('Take the card', () => { close(true); S.lr[k] = { ...(lr(k) || {}), st: 1, by: 'board', d: S.day }; sfx('page'); changed('own'); toast(`${name(k)} is waiting for somebody at ${T[k].at}.`, 'good', 7000); G.save(); }, { pri: 1 })))) : P.empty('There are no cards on this side of the board at the moment.'), el('div', 'acts', btn('Close', () => close()))], { size: 'mid' }); }
void alloy; void lvOf;