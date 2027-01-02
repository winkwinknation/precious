// A home of any shape, in which you live and work. Every trade has a house of its own (h_delve.js, h_clock.js ...), and this is what they share:
// the money, the stores, the board, the cat, what your friends gave you, and the six steps in which a home grows (steps9.js).
// It is a room like any other in town (indoors.js), and it borrows from Osric Thale's workshop (workshop.js) how coins, bars, ore and stones are drawn.
// The money room always lies at the same place: x .75 to 8.75, north of z -4.4, its floor at y 0. Each house is laid out so that there is a way to its door.
import { THREE, V3, PI, clamp, lerp, noise3, input, upClose, envFromScene } from './core.js';
import { Indoors, inside, W2, flames } from './indoors.js';
import * as Hearth from './hearth.js';
import { put as put9 } from './steps9.js';
import { Workshop, matsInit } from './workshop.js'; import { shelf as bookShelf, AT9 } from './libwing.js';
import { S, STORE, VAULT, DEEPV, BULLION, MINT, MK, METALS, DEEP, used } from './state.js';
import { CoinSea, HEAP, stage } from './coinsea.js';
import { home, big } from './dwell.js';
import { setArea, loop } from './audio.js';
import { mat, light } from './tex.js';
import { UNDER } from './metal.js';
import { ROOMS } from './rooms.js';
import { MATS, Builder } from './world.js';
import { M, add, cyl } from './craft_smelt.js';
import * as Props from './props.js';
import * as Room from './room.js';
import { CoinHeap, CoinRain, BarStack, OreHeap, StoneSet, velvet, veil } from './piles.js';
import { hud } from './ui.js';
import { bare } from './core.js';
import { trades$TRADE as TRADE } from './core.js';
import { hooks } from './small.js';
import { itemGroup } from './designs.js';

export const ores9 = () => MK.filter(k => !UNDER.includes(k) && !DEEP.includes(k) || S.seen['m_' + k] || S.ore[k] > 0);
export const rid9 = k => (HOMES9[k]?.alone ? 'h9_' : 'sm_') + k; // the farmer has a store on the square (sm_farm) and a house of their own
export const BIG9 = {}; // the rooms behind the big workshops (h_big.js), in the same way as HOMES9
import * as Larder from './larder.js';
export const HOMES9 = {}; // k: { build(b, I), floor, keep(p, I), store, at, from, sun, lamps, steps, ... }
const W9 = Workshop.prototype, rb = (x, y, z) => Props.rbox(x, y, z, Math.min(.007, x * .3, y * .3, z * .3), 1);
const OAKM = () => mat('oak', { vc: false, rep: [1.1, 1.1], color: 0xd6d8d4 }), DARKM = () => mat('oak', { vc: false, rep: [1.1, 1.1], color: 0x8a8c88 }), SKID = () => mat('wood', { vc: false, rep: [.56, .56], color: 0xeeeae2 });
const turnY = (x, z, a) => [x * Math.cos(a) + z * Math.sin(a), -x * Math.sin(a) + z * Math.cos(a)];

export class Abode extends Indoors {
  constructor(k, use, more = {}) {
    matsInit(); const bg = big() && BIG9[k], H = bg || HOMES9[k], id9 = bg ? 'b9_' + k : rid9(k);
    let me = null; super({ ...(H.alone ? {} : ROOMS['sm_' + k]), ...H, id: id9, build: (b, I) => { I.H = H; I.k = k; I.more = more; I.bx = 0; I.nx = 0; I.mirrors9 = []; I.walls = []; I.stS = []; I.vault = S.st.coin >= VAULT && !!S.hqv?.['h_' + k]; I.deep = I.vault && S.st.coin >= DEEPV; I.Z1 = I.deep ? -21 : -12.8; H.build(b, I); if (H.guest && !H.guest.out && !bg) { /* whoever waits for you on your first day */ const [x, y, z, a = .3] = H.guest.wait || H.guest.stand; I.who(TRADE[k].who, x, z, a, 'idle', { y, r: 2.8, when: () => I.mt9 ??= !!hooks.meet?.(k) }); } if (H.board) board(b, ...H.board); if (I.vault) { W9.buildVault.call(I, b); const top = (x, z) => 2.4 + Math.sqrt(Math.max(0, 1 - ((x - 4.75) / 4) ** 2)) * 1.7; for (const [x, y, z, k] of [[1.3, 2.36, -9, 7], [8.2, 2.36, -9, 7], [4.75, 3.3, -8, 12], ...(I.deep ? [[4.75, 3.56, -13.4, 15], [4.75, 3.56, -18.6, 14]] : [])]) I.lantern(b, x, y, z, top(x), k, { day: 1, r: 10 }); } } }, { id: id9, use: id => id.startsWith('dive') ? me.sea?.dive() : use(id), k: 'h_' + k, home: 1, has: ['ore', 'ingot', 'gem', 'piece'], talking: () => null, ...more }); me = this;
    const s = this.scene; if (H.mid) { const q = new THREE.Group(); q.position.set(...H.mid); s.remove(this.sun, this.sun.target); q.add(this.sun, this.sun.target); s.add(q); } this.rain = new CoinRain(s); this.notes = new THREE.Group(); s.add(this.notes); if (H.board) { /* the notes are written for the board in the workshop, at .55, 1.625, 3.94, which looks north */ const [x, y, z, a] = H.board, r = a - PI, [u, v] = turnY(.55, 3.94, r); this.notes.position.set(x - u, y - 1.625, z - v); this.notes.rotation.y = r; this.spot('orders', x + Math.sin(a) * .05, y, z + Math.cos(a) * .05, 2.1, 'Read the order board'); } this.shown = S.seen.coin ?? 0; this.pourT = 0; this.stations(); this.refresh(true); this.shine(-1); this.bake();
  }
  // Both ways of saying it: (id, x, y, z, label, r) as in every room, and (id, x, y, z, r, label) as in the workshop
  spot(id, x, y, z, a, b) { const n = typeof a === 'number', label = n ? b : a, r = n ? a : b ?? 2.2; this.hot = this.hot.filter(h => h.id !== id); const f = this.fr; if (f) { const [u, v] = turnY(x, z, f[3]); x = f[0] + u; y += f[1]; z = f[2] + v; } this.hot.push({ id, p: V3(x, y, z), r, label }); }
  // Something that was made for one place in the workshop, put somewhere else. from: [x, z, the way it faces there], to: [x, y, z, the way it faces here]
  move(g, from, to, f) { const a = to[3] - from[2], [u, v] = turnY(from[0], from[1], a), q = new THREE.Group(); q.position.set(to[0] - u, to[1], to[2] - v); q.rotation.y = a; g.add(q); const was = this.fr; this.fr = [q.position.x, q.position.y, q.position.z, a]; try { f(q); } finally { this.fr = was; } return q; }
  sol(at, x, z, w, d, h = 1.2) { const [u, v] = turnY(x, z, at[3] || 0), q = { x: at[0] + u, z: at[2] + v, hx: w / 2, hz: d / 2, a: at[3] || 0, y0: at[1] - .2, y1: at[1] + h }; this.solids.add(q); this.stS.push(q); }
  // ---------- everything that changes with what you own ----------
  stations() {
    const s = this.scene; if (this.stG) { s.remove(this.stG); this.stG.traverse(o => { if (o.isMesh && !o.userData.keep && o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); }); } this.stS.forEach(q => q.off = 1); this.stS = []; this.oreS = null;
    const g = this.stG = new THREE.Group(), b = this.sb = new Builder(), H = this.H; s.add(g); this.cosy = [6, 25, 70].filter(n => S.stat.sold >= n).length; const was = b.solid; b.solid = (x, z, w, d, o = {}) => { const q = { x, z, hx: w / 2, hz: d / 2, y0: o.y0 ?? -9, y1: o.y1 ?? 9 }; this.solids.add(q); this.stS.push(q); }; this.part('the furniture', () => H.goods?.(g, b, this)); b.solid = was; this.part('the store', () => this.floorStore(g)); this.part('what stands about in here', () => put9(this));
    if (H.keeps) this.part('what your friends have given you', () => this.move(g, [-4.98, 2.92, PI / 2], H.keeps, q => W9.keeps.call(this, q))); if (H.cat) this.part('the cat', () => this.move(g, [-4.3, 2.42, 0], H.cat, q => W9.cat.call(this, q))); b.build(g, { noCast: ['glass'] });
  }
  floorStore(g) {
    const T = typeof this.H.store === 'function' ? this.H.store(this) : this.H.store, b = this.sb, here = (S.hq || '') === this.o.k, st = here ? S.st : { ...S.st, coin: Math.min(1, S.st.coin) }, V = this.vault, plank = OAKM(), dark = DARKM(), skid = SKID(), lv = i => STORE.coin.lv[i].v, C = this.cont = [];
    const at = (p, f) => { const q = new THREE.Group(); q.position.set(p[0], p[1], p[2]); q.rotation.y = p[3] || 0; g.add(q); f(q); return q; }, mk = (p, sh, cap, y = 0) => at(p, q => C.push({ x: p[0], y: p[1] + y, z: p[2], cap, h: new CoinHeap(q, 0, y, 0, sh) }));
    // coin: a heap in the corner, then the chests, then the money room
    this.vHeap = null; mk(T.coin[0], { r: 1, max: 700, sr: .28 }, 400); this.sol(T.coin[0], 0, 0, .7, .7, .6);
    const chest = (p, w, d, h, iron) => inside(b, p[0], p[1], p[2], (p[3] || 0) + PI / 2, () => W9.chest.call(this, g, 0, 0, w, d, h, iron)); // the chest looks to the west by itself
    if (st.coin >= 1) { const p = T.coin[1]; chest(p, .86, .52, .42); mk(p, { w: .8, d: .47, h: .33, dome: .2, cap: 1100, max: 1600 }, 1100, .03); this.sol(p, 0, 0, .95, .6, .7); }
    if (st.coin >= 2) for (const p of [T.coin[2], T.coin[3]]) { chest(p, 1.02, .62, .5, 1); mk(p, { w: .96, d: .57, h: .42, dome: .26, cap: 2250, max: 2600 }, 2250, .03); this.sol(p, 0, 0, 1.1, .7, .8); }
    if (st.coin >= 3) { const p = T.coin[4]; chest(p, 1.16, .8, .62, 1); mk(p, { w: 1.1, d: .75, h: .54, dome: .34, cap: 12000, max: 4400 }, 12000, .03); this.sol(p, 0, 0, 1.22, .9, .9); }
    this.moneyRoom(g, st, C, lv);
    // bars: only for somebody who has any
    const bar = this.bars = { set() { } }; void bar; const useBars = st.ingot > 0 || S.ingots.length > 0; if (useBars) { const P = [], p = T.bars; const q0 = at(T.barAt ? [0, 0, 0] : p, q => {
      if (T.barAt) P.push(...T.barAt(st.ingot));
      else if (st.ingot === 0) { add(q, rb(.62, .3, .5), skid, 0, .15, .28); for (let i = 0; i < 10; i++) P.push({ x: -.17 + (i % 5 % 2) * .19 + (i > 4 ? .04 : 0), y: .3 + (i > 4 ? .036 : 0), z: .11 + Math.floor(i % 5 / 2) * .1 }); this.sol(p, 0, .28, .7, .6, .5); }
      else if (st.ingot < 3) { const n = st.ingot > 1 ? 8 : 5, per = st.ingot > 1 ? 12 : 8, h = n * .3; for (const x of [-.55, .55]) add(q, rb(.06, h, .4), plank, x, h / 2, .22); for (let i = 0; i < n; i++) add(q, rb(1.1, .03, .4), plank, 0, .16 + i * .3, .22); for (let i = 0; i < n * per; i++) { const s = i % per, l = Math.floor(s / 4); P.push({ x: -.38 + (s % 4) * .25, y: .175 + Math.floor(i / per) * .3 + l * .036, z: .26 + l * .01, ry: PI / 2 }); } this.sol(p, 0, .22, 1.2, .45, 2); }
      else { add(q, rb(1.15, .1, .95), skid, 0, .05, .52); [[6, 9], [6, 8], [5, 8], [4, 8], [4, 5], [3, 4], [1, 4]].forEach(([a, c], k) => { for (let i = 0; i < a * c; i++) P.push({ x: (i % a - (a - 1) / 2) * .172, y: .1 + k * .0365, z: .52 + (Math.floor(i / a) - (c - 1) / 2) * .086 }); }); this.sol(p, 0, .52, 1.2, 1, .6); } }), n0 = P.length;
      const n = V ? st.ingot > 4 ? 6 : st.ingot > 3 ? 2 : 0 : 0, R = []; for (let i = 0; i < n; i++) { const z = -6.32 - i * 1.07; add(g, rb(.9, .1, 1.02), skid, 7.95, .05, z); [[6, 9], [5, 9], [5, 7], [4, 5], [3, 3], [2, 1]].forEach(([a, c], k) => { for (let j = 0; j < a * c; j++) R.push({ x: 7.95 + (Math.floor(j / a) - (c - 1) / 2) * .086, y: .1 + k * .0365, z: z + (j % a - (a - 1) / 2) * .172, ry: PI / 2 }); }); } if (n) { this.sol([7.95, 0, -6.32 - (n - 1) * .535, 0], 0, 0, .95, n * 1.07); this.spot('v:bars', 7.95, .5, -6.6, 2.1, 'Count the bars'); }
      const A = new BarStack(q0, n0, i => P[i]), B = R.length ? new BarStack(g, R.length, i => R[i]) : null; this.bars = { set(L) { A.set(L.slice(0, n0)); B?.set(L.slice(n0)); } }; const [u, v] = turnY(0, .3, p[3] || 0), s = T.barSpot || [p[0] + u, p[1] + .7, p[2] + v]; this.spot('bars', s[0], s[1], s[2], 2, s[3] || 'Count the bars'); } else this.hot = this.hot.filter(h => h.id !== 'bars');
    // ore: a bin for every metal that you have met. In the same bins everywhere, but each house has its own place for them
    const useOre = st.ore > 0 || MK.some(k => S.ore[k] > 0); this.ores = Object.fromEntries(MK.map(k => [k, { set() { } }])); if (useOre) { const o = st.ore, h = [0, .34, .48, .62, .62, .62][o], up = o ? h - .34 : 0, p = T.ore, per = T.oreRow || 4, L = ores9(); at(p, q => L.forEach((k, i) => {
      const small = UNDER.includes(k), c = i % per, r = Math.floor(i / per), [x, y, z, a, s = 1] = T.oreAt?.(i, L.length, o) || [(c - (per - 1) / 2) * .72, 0, .36 + r * .68, 0]; if (o) inside(b, p[0], p[1], p[2], p[3] || 0, () => inside(b, x, y, z, a, () => { if (s !== 1) b.m = b.m.clone().multiply(new THREE.Matrix4().makeScale(s, s, s)); Room.bin(b, 0, 0, h, .68, .64, up, METALS[k].c.map(v => v * 1.5)); })); let Q = q, [X9, Y9, Z9] = [x, y + up, z]; if (s !== 1) { Q = new THREE.Group(); Q.position.set(x, y, z); Q.scale.setScalar(s); q.add(Q); [X9, Y9, Z9] = [0, up, 0]; } this.ores[k] = new OreHeap(Q, k, X9, Y9, Z9, { box: o > 0, full: [300, 1000, 2400, 4000, 9000, 24000][o] * (small ? .6 : 1), r: [.32, .46, .52, .6, .6, .6][o], w: o ? .293 : .5 }); if (!T.oreAt) this.sol(p, x, z, o ? .72 : .5, o ? .68 : .5, .8); if (!o && !T.oreAt) (this.oreS ||= {})[k] = this.stS[this.stS.length - 1];
    })); const [u, v] = turnY(0, .4, p[3] || 0), s = T.oreSpot || [p[0] + u, p[1] + .5, p[2] + v]; this.spot('ore', s[0], s[1], s[2], 2.2, s[3] || 'Look over the ore'); } else this.hot = this.hot.filter(h => h.id !== 'ore');
    // stones: felt trays on a table of their own
    const useGem = st.gem > 0 || S.rough.length + S.stones.length > 0; this.stones = { set() { }, m: {} }; if (useGem) { const p = T.gem, v = velvet(0x162022), tc = [], tr = []; const q0 = at(p, q => { const tray = (L, x, z, y = .8) => { add(q, rb(.36, .025, .27), dark, x, y + .0125, z); add(q, rb(.33, .012, .24), v, x, y + .022, z); L.push([x, y + .029, z]); };
        T.gemTable?.(q, b, p) ?? (add(q, rb(1.8, .05, .74), plank, 0, .775, .38), [-.82, .82].forEach(x => [.08, .68].forEach(z => add(q, rb(.07, .75, .07), dark, x, .375, z)))); this.sol(p, 0, .38, 1.8, .74, 1); tray(tc, -.63, .54); tray(st.gem ? tc : tr, -.21, .54); if (st.gem >= 1) { tray(tc, .21, .54); for (const x of [-.63, -.21, .21]) tray(tr, x, .2); } if (st.gem >= 2) { tray(tc, .63, .54); tray(tr, .63, .2); }
        if (st.gem >= 3) { for (let i = 0; i < 4; i++) tray(i % 2 ? tr : tc, -.63 + i * .42, .2, .96); add(q, rb(1.75, .02, .34), dark, 0, .95, .2); for (const x of [-.85, .85]) add(q, rb(.03, .15, .3), M.brass(), x, .875, .2); } });
      const wt = [], wr = []; if (V && st.gem >= 4) { const X = 6.6, zt = -4.88, tr9 = (L, x, z, y = .8) => { add(g, rb(.36, .025, .27), dark, x, y + .0125, z); add(g, rb(.33, .012, .24), v, x, y + .022, z); L.push([x, y + .029, z]); }; add(g, rb(3.4, .05, .8), plank, X, .775, zt); for (const x of [-1.6, 0, 1.6]) for (const q of [-.32, .32]) add(g, rb(.08, .75, .08), dark, X + x, .375, zt + q); for (let i = 0; i < 8; i++) { const x = X - 1.44 + i * .411; tr9(wt, x, zt - .17); tr9(wr, x, zt + .19); if (st.gem >= 5) tr9(wt, x, zt + .2, 1.06); } if (st.gem >= 5) { add(g, rb(3.36, .02, .32), dark, X, 1.05, zt + .2); for (const x of [-1.67, -.57, .57, 1.67]) add(g, rb(.025, .24, .28), M.brass(), X + x, .92, zt + .2); } this.sol([X, 0, zt, 0], 0, 0, 3.45, .85); this.spot('v:gems', 6.4, .9, zt, 2.1, 'Look over the stones'); }
      const lay = (L, per, w, dx, dz, dy) => i => { const n = L.length * per, l = Math.floor(i / n), k = i % n, t = L[Math.floor(k / per)], j = k % per, o = l ? .022 : 0; return { x: t[0] + (j % w - (w - 1) / 2) * dx + o * (l % 2 ? 1 : -1), y: t[1] + l * dy, z: t[2] + (Math.floor(j / w) - 1) * dz + o * (l % 3 - 1) }; }; const A = new StoneSet(q0), B = wt.length ? new StoneSet(g) : null, f = [tc, 15, 5, .065, .075, .011], r = [tr, 12, 4, .08, .07, .015], nc = B ? tc.length * 15 : 1e9, nr = B ? tr.length * 12 : 1e9; this.stones = { m: A.m, set: (c, q) => { A.set(c.slice(0, nc), q.slice(0, nr), lay(...f), lay(...r)); B?.set(c.slice(nc), q.slice(nr), lay(wt, 15, 5, .065, .075, .011), lay(wr, 12, 4, .08, .07, .015)); } }; const [u, w] = turnY(0, .4, p[3] || 0); this.spot('gems', p[0] + u, p[1] + .85, p[2] + w, 1.9, 'Look over the stones'); } else this.hot = this.hot.filter(h => h.id !== 'gems');
    // finished pieces: rows of boards, each home has them somewhere else. [x, y, z, ry, length], in the order in which they are bought
    const L = this.pSlots = [], nR = [1, 3, 5, 8, 8, 8][st.piece]; const PC = typeof T.piece === 'function' ? T.piece(this) : T.piece; PC.slice(0, nR).forEach(([x, y, z, ry, len, bare9]) => { if (!bare9) at([x, y, z, ry], q => { add(q, rb(len, .035, .3), plank, 0, -.018, .15); for (const e of [-1, 1]) add(q, rb(.03, .03, .24), M.iron(), e * (len / 2 - .12), -.05, .13); }); const n = Math.max(1, Math.floor(len / .2)); for (let i = 0; i < n; i++) { const [u, v] = turnY((i - (n - 1) / 2) * (len - .14) / n, .16, ry); L.push({ x: x + u, y, z: z + v, ry }); } });
    if (V && st.piece >= 4) { const zc = -8.95, len = 6.5; add(g, rb(.42, .4, len), dark, 1.07, .2, zc); for (let k = 0; k < 4; k++) { const y = .56 + k * .43; add(g, rb(.36, .03, len), plank, 1.08, y, zc); for (let i = 0; i < 22; i++) L.push({ x: 1.13, y: y + .016, z: -5.9 - i * .29, ry: PI / 2 }); } for (const q of [-1, 0, 1]) add(g, rb(.34, 1.5, .03), plank, 1.07, 1.15, zc + q * (len / 2 - .015)); this.sol([1.05, 0, zc, 0], 0, 0, .6, len + .05, 3); this.spot('v:pieces', 1.2, 1.2, -7.2, 2.1, 'Look over your finished pieces'); if (st.piece >= 5) for (let k = 0; k < 3; k++) { const y = 1.02 + k * .43; add(g, rb(.32, .03, len), plank, 8.56, y, zc); for (const q of [-3, -1, 1, 3]) add(g, rb(.26, .03, .03), M.iron(), 8.58, y - .03, zc + q); for (let i = 0; i < 21; i++) L.push({ x: 8.5, y: y + .016, z: -5.95 - i * .3, ry: -PI / 2 }); } }
    this.pcs = new THREE.Group(); g.add(this.pcs); { const [x, y, z] = PC[0]; this.spot('pieces', x, y + .1, z, 2, 'Look over your finished pieces'); } { const p = T.coin[st.coin ? 1 : 0]; this.spot('coin', p[0], p[1] + .4, p[2], 2.1, 'Look at the coin'); }
  }
  // The money room. Its places never change, or the sea of coins would lie in the wall (coinsea.js)
  moneyRoom(g, st, C, lv) {
    if (!this.vault) return; const plank = OAKM(), dark = DARKM(), box = (x, y, z) => rb(x, y, z), sol = (x, z, w, d) => this.sol([x, 0, z, 0], 0, 0, w, d, 3);
    if (this.deep) { const q = HEAP[st.coin >= BULLION ? 1 : 0]; if (this.sea?.cap !== q) { this.sea?.dispose(); this.sea = new CoinSea(this, q); } g.add(this.sea.g); C.push({ x: 4.75, y: 0, z: -15, cap: q, h: this.sea }); this.sea.board = stage(add, g, box, cyl, plank, dark, M.iron(), sol); }
    else { const q = lv(VAULT) - lv(VAULT - 1), z = -8.7, h = new CoinHeap(g, 4.75, 0, z, { r: 1, max: q, stacks: 100 }); C.push(this.vHeap = { x: 4.75, y: 0, z, cap: q, h }); h.I.castShadow = false; this.spot('v:coin', 4.75, .4, z + 1.9, 2.4, 'Look at the coin'); }
    if (st.coin < BULLION) return; const zb = this.Z1 + .2;
    const wall = (n, y0, each) => { const B = new BarStack(g, n, i => ({ x: 1.347 + (i % 40) * .1745, y: y0 + Math.floor(i / 80) * .0368, z: zb + Math.floor(i % 80 / 40) * .086 })); B.set(Array.from({ length: n }, () => ({ comp: { au: 1 }, mass: 88 }))); B.I.count = 0; C.push({ x: 4.75, y: y0 + .2, z: zb, cap: n * each, h: { R: .4, top: .1, step() { }, land: () => [1.5 + Math.random() * 6.5, y0 + Math.ceil(B.I.count / 80) * .0368, zb + .05 * Math.random()], set(q) { B.I.count = Math.min(n, Math.ceil(q / each)); this.top = .5; } } }); };
    const ledge = y => { add(g, box(7.5, .08, .42), plank, 4.75, y - .04, this.Z1 + .21); for (let i = 0; i < 6; i++) { const x = 1.35 + i * 1.36; add(g, box(.05, .05, .4), M.iron(), x, y - .105, this.Z1 + .2); add(g, box(.05, .3, .05), M.iron(), x, y - .23, this.Z1 + .025); const k = add(g, box(.035, .42, .035), M.iron(), x, y - .24, this.Z1 + .18); k.rotation.x = .82; } };
    ledge(1.86); wall(880, 1.86, 1000); if (st.coin >= MINT) { ledge(2.42); wall(860, 2.42, 5000); } sol(4.75, this.Z1, 7.2, .6);
  }
  // the stand with your armour or your clothes
  form() { const p = this.H.form, was = this.formK; if (!p) return; W9.form.call(this); if (was === this.formK) return; const g = this.formG; g.position.set(p[0], p[1], p[2]); g.rotation.y = p[3]; this.spot('dress', p[0], p[1] + 1.25, p[2], 2.2, 'Choose what to wear'); /* you walk round it and its little table, not through them */ for (const s of this.fmS || []) s.off = 1; const tx = this.formTx ?? .4 * (p[4] || 1), [u, v] = turnY(tx, .08, p[3]); this.fmS = [[p[0], p[2], .17], [p[0] + u, p[2] + v, .15]].map(([x, z, h]) => ({ x, z, hx: h, hz: h, a: p[3], y0: p[1] - .1, y1: p[1] + 1.75 })); for (const s of this.fmS) this.solids.add(s); }
  fillGoods() { this.form(); const b9 = this.H.books || AT9[this.def.id] || (/^b9_/.test(this.def.id) ? null : AT9[this.k]); if (b9) this.part('the books', () => bookShelf(this, b9)); this.H.fill?.(this); this.own9(); }
  // What you have made in your own trade (glass, clocks, weapons), where everybody can see it. H.mine: [[x, y, z, the way it faces, length, how many, how high, 1: it hangs from there, how deep, how far from the wall]]
  own9() {
    const R = typeof this.H.mine === 'function' ? this.H.mine(this) : this.H.mine; if (!R) return; const L = (hooks.mine[this.k]?.() || []).filter(this.H.mineIf || (() => true)).slice(-R.reduce((n, q) => n + q[5], 0)), key = R.length + '|' + L.map(i => i.id).join(); if (this.ow9k === key) return; this.ow9k = key; if (this.ow9) { this.scene.remove(this.ow9); this.ow9.traverse(o => o.geometry?.dispose?.()); }
    const G9 = this.ow9 = new THREE.Group(), B = new THREE.Box3(), v = V3(0, 0, 0); this.scene.add(G9); if (this.H.keep9 !== 0) this.hot = this.hot.filter(h => h.id !== 'keep'); if (!L.length) return; let i = 0;
    for (const [x, y, z, ry, len, n, h = .4, hang, dp = .30, dz = .15] of R) { const q = new THREE.Group(); q.position.set(x, y, z); q.rotation.y = ry; G9.add(q); for (let k = 0; k < n && i < L.length; k++, i++) { const it = L[L.length - 1 - i]; let m; try { m = it.g9 ? it.g9() : itemGroup(it); } catch { continue; } const e = new THREE.Group(); e.add(m); B.setFromObject(e); B.getSize(v); if (hang && v.y > v.x * 1.7) m.rotation.z += PI; m.scale.multiplyScalar(Math.min(1, (len / n - .03) / Math.max(v.x, .001), Math.min(h, this.H.mineH?.(it) ?? h) / Math.max(v.y, .001), dp / Math.max(v.z, .001))); e.updateMatrixWorld(true); B.setFromObject(e); B.getCenter(v); m.position.x -= v.x; m.position.z -= v.z; m.position.y -= hang ? B.max.y : B.min.y; e.position.set(-len / 2 + (k + .5) * len / n, 0, hang ? 0 : dz); q.add(e); } }
    if (this.H.keep9 !== 0) { const [x, y, z] = this.H.keep9 || R[0]; this.spot('keep', x, y + (R[0][7] ? -.3 : .15), z, 'What you have made', 2.0); }
  }
  fillJars() { }
  part(n, f, d) { return W9.part.call(this, n, f, d); }
  fill(m) { W9.fill.call(this, m); }
  refresh(snap) { W9.refresh.call(this, snap); }
  rebuild() { this.stations(); this.refresh(); this.bake(); }
  bake() { bare(this.scene); this.want = 1; if (this.on) this.photo(); }
  photo() { this.on = 1; if (!this.want) return; this.want = 0; bare(this.scene); this.fill(this.shown); this.envR?.dispose?.(); this.envR = envFromScene(this.scene, 128, V3(...this.H.eye9)); this.envK = this.nk; this.scene.environment = this.envR.pmrem; this.scene.environmentIntensity = this.H.env ?? 1; }
  time() { this.light(true); }
  // ---------- light ----------
  // A home may have as many lamps as it likes, but only a few of them are really shining: the ones that count most where you stand. The number of lights never changes, so nothing has to be made ready again
  lamp(x, y, z, k = 6, o = {}) { const q = { x, y: y + .06, z, k, r: o.r || 9, c: Array.isArray(o.c) ? o.c : [1, .79, .55], day: o.day ?? .45, fire: o.fire || 0, on: 1, i: (this.lam9 ||= []).length }; this.lam9.push(q); if (o.f !== 0) this.flame(x, y, z, o.f || 1.7); return q; }
  lantern(b, x, y, z, top, k = 6, o = {}) { Room.lantern(b, x, y, z, top); return this.lamp(x, y, z, k, o); }
  shine(dt) {
    const L = this.lam9 || [], c = this.w.pos, n = light() ? 6 : 12; if (!this.pool9) { this.pool9 = [...Array(n)].map(() => { const l = new THREE.PointLight(0xffffff, 0, 9, 1.6); l.position.set(0, -50, 0); this.scene.add(l); return { l, q: null, w: 0 }; }); }
    const nk = this.night ?? 0; for (const q of L) { const dy = q.y - c.y - 1.4, d = (q.x - c.x) ** 2 + dy * dy * 1.7 + (q.z - c.z) ** 2; q.v = q.on ? q.k * lerp(q.day, 1, nk) / (3 + d) * (this.pool9.some(p => p.q === q && !p.out) ? 1.25 : 1) : 0; } const want = [...L].filter(q => q.v > 0).sort((a, b) => b.v - a.v).slice(0, this.pool9.length);
    for (const p of this.pool9) { p.out = !p.q || !want.includes(p.q); if (p.out) { p.w = dt < 0 ? 0 : Math.max(0, p.w - dt * 2.6); if (p.w === 0) { const q = want.find(e => !this.pool9.some(o => o.q === e)); p.q = q || null; if (q) { p.out = false; p.l.position.set(q.x, q.y, q.z); p.l.distance = q.r; p.l.color.setRGB(...q.c); } } } if (!p.out && p.q) p.w = dt < 0 ? 1 : Math.min(1, p.w + dt * 2.6); const q = p.q; p.l.intensity = q ? q.k * lerp(q.day, 1, nk) * p.w * (q.fire ? .82 + .3 * noise3(this.t * 4.4, q.i * 7, 2) : .93 + .1 * noise3(this.t * 5, q.i * 9, 0)) : 0; }
  }
  // ---------- things that every home has, wherever they stand ----------
  // The hearth: an open fire, until somebody puts a furnace on it. at: [x, y, z, the way it faces]
  hearth9(g, b, at) {
    const own = S.own, [x, y, z, a] = at, T = (u, h, v) => { const [p, q] = turnY(u, v, a); return [x + p, y + h, z + q]; }; inside(b, x, y, z, a, () => { Room.hearth(b); if (this.H.mantel !== 0) Room.mantel(b, Math.max(1, this.cosy)); Room.poker(b, 1.12, .03, .37, .3, { rz: .12 }); }); this.sol(at, 0, 0, 2.1, 1.25, 1.1); this.fl9 = null; this.fireAt = T(0, .57, .05); const n = S.up.furnace, L = (this.lam9 || []).find(q => q.hearth) || this.lamp(0, 0, 0, 13, { f: 0, r: 11, c: [1, .61, .34], day: .8, fire: 1 }); L.hearth = 1; [L.x, L.y, L.z] = T(.1, .72, .95);
    if (own.furnace) { const f = new THREE.Group(); f.position.set(...T(0, .88, .02)); f.rotation.y = a; g.add(f); const c = Room.furnace(f, M, add, n); this.coal = c.bed; this.coals = c.coal; add(f, cyl(.12, .09, .16, 28), new THREE.MeshStandardMaterial({ color: 0x4a3d36, roughness: .85 }), .1, .56, .02); inside(b, x, y, z, a, () => { Room.bellows(b, .9, .885, .35, -.12, .84); Room.tongs(b, -.96, .895, .30, .5, { rx: -PI / 2 + .02 }); }); this.coalC = n > 2 ? [2.2, 2.6, 4.6] : null; L.k = 5; }
    else { this.coal = this.coals = null; L.k = 13; const F = flames(); this.fl9 = [...Array(5)].map((_, i) => { const m = new THREE.Mesh(F.g, F.m); m.position.set(...T((i - 2) * .10, .90, .13 + (i % 2 ? .04 : -.04))); m.renderOrder = 4; m.userData.keep = 1; g.add(m); return m; }); inside(b, x, y, z, a, () => { for (const [u, v, r, q] of [[-.15, .05, .055, .4], [.15, .07, .060, -.5], [-.02, .17, .050, 1.4]]) Room.log(b, u, .93, v, r, .46, { ry: q }); }); }
    const p = T(0, 1.25, .25); this.spot('furnace', ...p, 2.4, own.furnace ? 'Work the furnace' : 'Look at the fire');
  }
  // The stove and the larder. H: how high the pipe goes
  cook9(b, at, lat, o = {}) {
    this.hot = this.hot.filter(h => h.id !== 'stove' && h.id !== 'larder'); const p = (q, d, h) => { const [u, v] = turnY(0, d, q[3]); return [q[0] + u, q[1] + h, q[2] + v]; }; if (!S.own.stove) { inside(b, ...at, () => Props.put(b, 'barrel', 0, 0, 0, { ry: .7, s: .92 })); this.sol(at, 0, 0, .7, .7); return; }
    const lv = S.up.stove || 1, w = Hearth.WIDE[lv]; const ws = b.solid; b.solid = null; /* the solids are added below, and they end at the height of the thing */ Hearth.stove(b, at[0], at[2], at[3], lv, { y: at[1], H: o.H || 2.9, pipe: o.pipe ?? -1 }); this.sol(at, 0, 0, w + .06, .6, 1); this.spot('stove', ...p(at, .2, .95), 1.8, 'Cook'); Larder.none(this); if (lat && lv < 3) { Larder.put(this, b, lat, { w: o.lw || .6 }); this.sol(lat, 0, 0, o.lw || .6, .42, 1.6); this.spot('larder', ...p(lat, .26, 1.0), 1.7, 'Your larder'); } b.solid = ws;
  }
  // The bed, or anything else that is made facing +z, together with what it blocks: [w, d, offset to the front]
  stand(b, at, f, w, d, o = {}) { inside(b, at[0], at[1], at[2], at[3], () => f(b)); if (w) this.sol(at, 0, o.dz || 0, w, d, o.h || 1.2); }
  glow(dt) {
    const t = this.t, C = this.camera.position; if (this.fl9) this.fl9.forEach((m, k) => { const h = (.30 + .13 * noise3(t * 3.3, k * 3.7, 1)) * (k === 2 ? 1.3 : 1); m.scale.set(.20 + .03 * noise3(t * 4, k, 2), h, .20); m.rotation.y = Math.atan2(C.x - m.position.x, C.z - m.position.z); });
    if (this.coal) { const k = .85 + .3 * noise3(t * 3, 0, 0), c = this.coalC || [3.4, k, .18]; this.coal.material.color.setRGB(c[0] * k * .8, c[1] * k * .8, c[2] * k * .8); this.coals?.material.color.setRGB(...(this.coalC ? [2.2 * k, 2.8 * k, 3 * k] : [1.9 * k, 1.5 * k, k])); }
    const F = this.fireAt; if (F) { if (Math.random() < dt * 7) this.sparks.add(F[0] + (Math.random() - .5) * .35, F[1] + .45, F[2] + (Math.random() - .5) * .3, (Math.random() - .5) * .15, .6 + Math.random() * .7, .1, { life: .9, size: .010, c: [6, 2.4, .5], drag: .5 }); loop('fire', .16 * clamp(1.5 - Math.hypot(F[0] - C.x, F[1] - C.y, F[2] - C.z) / 7)); }
  }
  // ---------- being in it ----------
  enter(from) {
    if (typeof from === 'string') from = from.replace(/^w:/, ''); if (from === 'home9') from = 'door'; if (typeof from === 'string' && from.startsWith('wr:')) from = 'wr'; super.enter(from); const a = this.H.from?.[from] || this.H.at, w = this.w; w.pos.y = a[4] || 0; w.ground = true; setArea(this.H.area || 'craft'); this.refresh(true); this.pourT = 0;
  }
  inCoin() { return !!this.sea?.on && !this.sea.p.cut; }
  collide(w) {
    const p = w.pos, H = this.H; H.keep?.(p, this, w); this.solids.collide(w); H.keep?.(p, this, w); this.speed = 1;
    if (p.y < 1.5 && p.z < -4) { /* through the door of the money room, and in it */ if (p.z > -4.36) p.x = clamp(p.x, 3.13, 4.07); else { p.x = clamp(p.x, 1.03, 8.47); p.z = Math.max(p.z, this.Z1 + .28); if (p.z > -4.63 && (p.x < 3.13 || p.x > 4.07)) p.z = -4.63; } }
    if (this.deep && p.z < -5 && p.y < 3) this.sea.keep(w); const h = this.vHeap; if (h?.n > 250 && p.y < 2) push9(p, h.x, h.z, (h.h.R || 0) * .86 + .2); if (this.guest && Math.abs(this.guest.y - p.y) < 1.5) push9(p, this.guest.x, this.guest.z, .55);
  }
  aim() {
    if (this.sea?.on) return null; const c = this.camera, d = V3(0, 0, -1).applyQuaternion(c.quaternion), at = h => typeof h.p === 'function' ? h.p() : h.p; let best = null, bs = .66;
    const near = this.hot.filter(h => { const p = at(h); return p.distanceTo(c.position) < h.r + 1.2 && Math.abs(p.y - c.position.y) < (h.dy || 2.1) && !this.H.hid?.(c.position, p, this, h); });
    for (const h of near) { const v = at(h).clone().sub(c.position), l = v.length(); if (l > h.r + .3) continue; const s = v.dot(d) / l - l * .03 + (h.who ? .04 : 0); if (s > bs) { bs = s; best = h; } } return best || upClose(near, c, d);
  }
  walk9(dt) { if (this.sea?.on) this.sea.play(dt); else { const p = this.w.pos, c = this.H.curl?.(p, this), a = c ? Math.atan2(p.x - c[0], p.z - c[1]) : 0; this.w.update(dt, this); if (c && this.H.curl(p, this)) { /* on a winding stair the view turns along with you: you only have to walk on */ let d = Math.atan2(p.x - c[0], p.z - c[1]) - a; d = Math.atan2(Math.sin(d), Math.cos(d)); if (Math.abs(d) < .3) this.w.yaw += d; } this.w.apply(this.camera); } this.sea?.update(dt); }
  update(dt) { Larder.tick(this, dt); W9.pour.call(this, dt); this.shine(dt); this.glow(dt); super.update(dt); this.H.live?.(this, dt); this.tickGuest?.(dt); if (this.H.mine && (this.ow9t = (this.ow9t || 0) - dt) < 0) { this.ow9t = 1.5; this.own9(); } if (this.vHeap) { this.camera.updateMatrixWorld(); veil(this.vHeap, this.camera); } }
  leave() { if (this.sea?.on) this.sea.end(this.w); this.on = 0; if ((S.hq || '') === this.o.k) S.seen.coin = Math.round(this.shown); super.leave(); }
  dispose() { if (this.gone9) return; this.gone9 = 1; this.sea?.dispose?.(); this.leak9?.dispose(); super.dispose(); super.free(); }
}
const push9 = (p, x, z, r) => { const dx = p.x - x, dz = p.z - z, d = Math.hypot(dx, dz); if (d < r && d > .01) { p.x = x + dx / d * r; p.z = z + dz / d * r; } };
// The board for the orders, for every home that wants the usual one. The notes hang themselves on it
export function board(b, x, y, z, ry) { inside(b, x, y, z, ry, () => { W2(b, 'oak', .8, .95, .03, 0, 0, .018, { c: [1.5, 1.55, 1.45] }); for (const q of [-1, 1]) { W2(b, 'oak', .05, 1.03, .05, q * .42, 0, .025, { c: [.62, .64, .62] }); W2(b, 'oak', .92, .05, .055, 0, q * .49, .025, { c: [.62, .64, .62] }); } }); }
// Do you live in a house of this kind, and which work room is it at the same time?
export const here9 = k => !!HOMES9[k] && home() === k && !big();
export const make = (k, use, more) => (big() ? BIG9[k] : HOMES9[k]) ? new Abode(k, use, more) : null;
void noise3; void input; void hud; void MATS; void used; void PI;