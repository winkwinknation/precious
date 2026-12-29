// What the dungeons have in common since they grew: side wings with a sign at the fork, walled-up rooms, a place to rest in front of every boss, bars that shut, champions, the purse that you dropped, lifts that stay open, and water that somebody can let in or out.
// Where the rooms are comes from hallmap.js, which asks here for more of them. What stands in the new rooms is in chambers.js. Windows and money belong to halls.js, which hands them over in bind().
import { THREE, V3, PI, TAU, clamp, lerp, smooth, damp, pick, input } from './core.js';
import { light } from './tex.js';
import { MATS, Builder, defMat } from './world.js';
import { KIND } from './finds.js';
import { waterMaterial } from './mine.js';
import { grid, rbox, put, book, foldedBlanket, mug, softMats } from './props.js';
import { lathe } from './designs.js';
import { rod, W2, inside, mul } from './indoors.js';
import { toast, fade } from './ui.js';
import { sfx } from './audio.js';
import * as Kit from './fightkit.js';

let API = null; export const bind = a => { API = a; }; export const api = () => API;
export const own = (g, f) => { const b = new Builder(); f(b); b.build(g); return g; };
const CW = 1.15, CS = 2.05, CR = .95, HEAD = CS + CR, SIDE = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] }, RY = { n: 0, s: PI, e: -PI / 2, w: PI / 2 };

// ---------- things that you can do something with ----------
// ACT[k] = { say(m, f), use(m, f), hit(m, f, ch), tick(m, f, dt) }. Whatever hallfit.js doesn't know itself, it looks up here
export const ACT = {}, BUILD = {}, ROOM = {}; let proto = null; export const onto = P => { proto = P; Object.assign(P, BUILD); };
export const RULE = {}, PUZ = {}, OWN = {}; // what goes with the rule of a dungeon, its puzzles, and which of them it has (chambers.js)
export function kind(k, K, act, build) { KIND[k] = { rad: .5, solid: 0, say: act?.use ? 'Look at it' : '', name: '', tall: 1, r: 0, act, ...K }; ACT[k] = act; BUILD[k] = build; if (proto) proto[k] = build; }
export const busy = m => m.beasts?.L.some(b => !b.gone && !['dead', 'sit', 'stand', 'roam', 'chest', 'hide', 'tame'].includes(b.st) && b.p.distanceTo(m.w.pos) < 16);
const glow = (m, x, y, z, k, col) => { const p = V3(x, y, z); p.k = k; p.col = col; m.lampP.push(p); return p; };
export const at = (f, u, v) => { const c = Math.cos(f.yaw), s = Math.sin(f.yaw); return [f.p.x + c * u + s * v, f.p.z - s * u + c * v]; }; // u to its right, v out in front of it

// ---------- which rooms a floor has besides the usual ones ----------
// sign: what lies at the fork. rooms: from the fork to the end of the wing
const WING = { beasts: { sign: 'claw', rooms: th => [pick(Math.random, ['guard', 'store']), 'den'] }, riddle: { sign: 'chalk', rooms: () => ['study', 'puzzle'] }, folk: { sign: 'crumbs', rooms: th => [pick(Math.random, FOLKR[th] || ['camp9'])] }, work: { sign: 'oil', rooms: th => [pick(Math.random, WORKR[th] || ['store'])] } };
export const FOLKR = {}, WORKR = {}, SIDER = {}; // which dungeon has which rooms (chambers.js)
export const GROWN = new Set(); // the dungeons that have been done anew
export function plan(id, f, H, big, small) {
  const o = { wings: [], rest: 0, court: 0, secret: 0, side: [], id }; if (!GROWN.has(id)) return null; const R = Math.random;
  if (big) { o.rest = 1; o.secret = R() < .5 ? 1 : 0; o.wings = [R() < .5 ? 'beasts' : 'riddle']; return o; }
  const W = ['beasts', 'riddle', 'work', 'folk'].sort(() => R() - .5); if (f === 1 && !(H.met ||= {})[id]) { W.splice(W.indexOf('folk'), 1); W.unshift('folk'); } o.wings = W.slice(0, 2); if (small) { o.court = o.rest = 1; o.wings = W.slice(0, 1); } o.secret = R() < .62 ? 1 : 0; const S = SIDER[id] || []; if (S.length) o.side = [pick(R, S), ...(R() < .5 ? [pick(R, S)] : [])]; if (f % 2 === 0 && !H.lift?.[id]?.includes(f)) o.lift = 1; return o;
}
export const size = q => ROOM[q.kind]?.size, special = k => !!ROOM[k];
// More rooms, before the ordinary ones take the space. h: what hallmap.js has at hand
export function wings(m, h) {
  const { r, R, G, N, add, join } = h, P = m.hall.grow; if (!P) return; const free = (x, z) => x >= 0 && z >= 0 && x < N && z < N && !G.has(x + ',' + z);
  for (const t of P.wings) { const W = WING[t], K = W.rooms(m.hall.th); for (let i = 0; i < 60; i++) {
    const main = R.filter(q => q.main && !['boss', 'end', 'court', 'rest'].includes(q.kind) && q.deg < 3 && !q.fork), a = main[Math.floor(r() * main.length)]; if (!a) break; const C = [], seen = new Set(); let x = a.gx, z = a.gz; for (const k9 of K) { const D = Object.keys(SIDE).filter(k => free(x + SIDE[k][0], z + SIDE[k][1]) && !seen.has((x + SIDE[k][0]) + ',' + (z + SIDE[k][1]))); if (!D.length) break; const k = pick(r, D); x += SIDE[k][0]; z += SIDE[k][1]; seen.add(x + ',' + z); C.push([x, z, k, k9]); } if (C.length < K.length) continue;
    let q = a; a.fork = 1; C.forEach(([X, Z, k, k9], j) => { const n = add(X, Z, { kind: k9, wing: t }), l = join(q, n, k); if (!j) { l.sign = W.sign; l.from = a; } q = n; }); break; } }
  for (const k9 of [...P.side, ...(P.lift ? ['lift'] : [])]) for (let i = 0; i < 40; i++) { const L = R.filter(q => !['boss', 'end', 'court', 'rest', 'start'].includes(q.kind) && !q.wing && q.deg < 3), a = L[Math.floor(r() * L.length)]; if (!a) break; const D = Object.keys(SIDE).filter(k => free(a.gx + SIDE[k][0], a.gz + SIDE[k][1])); if (!D.length) continue; const k = pick(r, D); join(a, add(a.gx + SIDE[k][0], a.gz + SIDE[k][1], { kind: k9, wing: 'side' }), k); break; }
}
// A room that isn't on any plan, behind a wall that only looks like one
export function hidden(m, h) { const { r, R, G, N, add, join } = h, P = m.hall.grow; if (!P?.secret) return; for (let i = 0; i < 60; i++) { const L = R.filter(q => !['boss', 'court', 'rest', 'start', 'treasury', 'secret'].includes(q.kind)), a = L[Math.floor(r() * L.length)]; if (!a) return; const D = Object.keys(SIDE).filter(k => { const x = a.gx + SIDE[k][0], z = a.gz + SIDE[k][1]; return x >= 0 && z >= 0 && x < N && z < N && !G.has(x + ',' + z); }); if (!D.length) continue; const k = pick(r, D), l = join(a, add(a.gx + SIDE[k][0], a.gz + SIDE[k][1], { kind: 'secret', wing: 'hide' }), k); l.hide = 1; return; } }

// ---------- everything that has to stand somewhere, before the furniture does ----------
const mouth = (m, q, l) => { const a = l.a === q, u = a ? l.p0 : l.p1, s = a ? l.s : -l.s; return { x: l.z ? l.c : u, z: l.z ? u : l.c, dx: l.z ? 0 : s, dz: l.z ? s : 0 }; }; // where a passage leaves this room, and which way it goes from there
export function fill(fit) {
  const m = fit.m, P = m.hall, r = m.r, H = API?.hl() || {}; m.gates9 = []; if (!P.grow) return; for (const q of m.rooms) ROOM[q.kind]?.fill?.(fit, q, m, r); RULE[P.th]?.(fit, m, r); API?.place?.(fit, m, r);
  for (const l of m.links) {
    if (l.sign) { const q = l.from, d = mouth(m, q, l); fit.put('sign9', d.x - d.dx * .95, d.z - d.dz * .95, q.y, Math.atan2(-d.dx, -d.dz), { t: l.sign, q, thin: 1 }); }
    if (l.hide) { const q = l.a.kind === 'secret' ? l.b : l.a, d = mouth(m, q, l), bar = { x: d.x + d.dx * .3, z: d.z + d.dz * .3, hx: l.z ? 1.3 : .3, hz: l.z ? .3 : 1.3, y: q.y }; l.bar = bar; m.bars.push(bar); m.wall9 = fit.put('false9', d.x, d.z, q.y, Math.atan2(-d.dx, -d.dz), { bar, l, thin: 1 }); }
  }
  // bars that shut behind you when something big wakes up
  for (const q of m.rooms) if (q.kind === 'boss' || q.kind === 'court') { const L = m.links.filter(l => l.a === q || l.b === q).map(l => { const d = mouth(m, q, l), bar = { x: d.x + d.dx * .55, z: d.z + d.dz * .55, hx: l.z ? 1.2 : .14, hz: l.z ? .14 : 1.2, y: q.y, open: 1 }; m.bars.push(bar); return fit.put('grille9', bar.x, bar.z, q.y, l.z ? 0 : PI / 2, { bar, thin: 1, k9: 0 }); }); m.gates9.push({ q, L }); }
  const D = H.drop?.[P.id]; if (D && D.f === P.floor) { const L = m.rooms.filter(q => ['hall', 'guard', 'store', 'study'].includes(q.kind)), q = pick(r, L); if (q) for (let i = 0; i < 40; i++) { const x = q.x + (r() * 2 - 1) * (q.hx - 1), z = q.z + (r() * 2 - 1) * (q.hz - 1); if (!m.free(q, x, z, .5)) continue; fit.put('purse9', x, z, q.y, r() * 6, { v: D.v, old: 1 }); m.keep(q, x, z, .4); break; } }
}
export function dress(m, b, q, W) { const R = ROOM[q.kind]; if (!R) return false; b.at(0, 0, 0, 0); R.dress?.(m, b, q, W, m.r); homely?.(m, b, q, W); return !R.more; }
let homely = null; export const furnish = f => { homely = f; }; // the small things that stand about (chambers.js)

// ---------- signs at a fork ----------
const SAY = { claw: ['Look at the scratches', { count: 'There are deep scratches in the floor, and they all lead this way. Something heavy has been dragged along here, and more than once.', choir: 'The floor is wet here, and there are scratches in it, as if from claws. They all lead this way.', mill: 'Bits of straw, and long cuts in the boards. They all lead this way.', baths: 'Wet prints on the tiles, much too large for a foot, and the water in them is still warm. They all lead this way.', ferry: 'Something with a great many claws has gone along these planks, and it has gone this way every time.' }], chalk: ['Look at the chalk', 'Somebody has written numbers on the floor with chalk, and crossed most of them out again. The last line says: I GIVE UP.'], crumbs: ['Look at the crumbs', 'Breadcrumbs, and they\u2019re fresh. It smells of soup here.'], oil: ['Look at the stain', { count: 'Oil has dripped onto the floor. You can hear something ticking further along.', choir: 'It\u2019s wet here, and rusty. You can hear water running through a pipe.', mill: 'There is axle grease on the floor. You can hear a chain, swinging to and fro.', baths: 'There is coal dust on the tiles. You can hear something boiling further along.', ferry: 'There is coal dust on the planks. You can hear somebody shovelling.' }] };
kind('sign9', { rad: .7, tall: .2, small: 1, name: 'Something on the floor' }, { say: (m, f) => f.read ? '' : SAY[f.t][0], use(m, f) { f.read = 1; sfx('tick'); const t = SAY[f.t][1]; toast(t[m.hall.th] || (typeof t === 'string' ? t : Object.values(t)[0]), '', 7000); } }, function (g, f, r) {
  own(g, b => { const C = [.86, .84, .78], line = (x, z, l, w, ry, c, h = .003) => b.box('plaster', x, .004, z, l, h, w, { ry, c, no: 'b' });
    if (f.t === 'claw') { for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) { const x = -.42 + i * .3 + r() * .06 + j * .05, z = -.15 - j * .28 + r() * .1; b.box('black', x, .003, z, .018 + r() * .01, .003, .24 + r() * .1, { ry: .12 + r() * .1, no: 'b' }); } const q = this.m.hall.th === 'mill' ? 'straw' : null; for (let i = 0; i < 7; i++) b.box(q && MATS[q] ? q : 'iron', (r() - .5) * 1.1, .012, (r() - .5) * .8, .03 + r() * .09, .006, .012, { ry: r() * 6, c: q ? [.8, .66, .36] : [.6, .5, .45] }); }
    if (f.t === 'chalk') { for (let j = 0; j < 4; j++) { let x = -.5; while (x < .42) { const w = .05 + r() * .08; line(x + w / 2, -.4 + j * .2, w, .014, (r() - .5) * .5, C); if (r() < .5) line(x + w / 2, -.4 + j * .2, w * .8, .012, PI / 2 + (r() - .5) * .4, C); x += w + .05; } if (j < 3) line(-.04, -.4 + j * .2, .98, .012, (r() - .5) * .08, C, .005); } b.geo('plaster', new THREE.CylinderGeometry(.012, .014, .06, 7).rotateZ(PI / 2), .5, .014, .3, { ry: .7, c: C }); }
    if (f.t === 'crumbs') { for (let i = 0; i < 26; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .5, s = .008 + r() * .018; b.geo('plaster', new THREE.IcosahedronGeometry(s, 0), Math.cos(a) * q, s * .6, Math.sin(a) * q - .1, { ry: r() * 6, c: [.72, .52, .3] }); } mug(b, .42, 0, .12, [.7, .5, .36]); put(b, 'bread', -.38, 0, .2, { s: .7, ry: 1.2, alt: () => { } }); }
    if (f.t === 'oil') { b.geo('black', new THREE.CircleGeometry(.3, 22).rotateX(-PI / 2).scale(1, 1, .7), .05, .003, 0, {}); for (let i = 0; i < 9; i++) b.geo('black', new THREE.CircleGeometry(.02 + r() * .04, 10).rotateX(-PI / 2), (r() - .5) * 1, .003, -.2 - r() * .5, {}); b.geo('iron', new THREE.TorusGeometry(.09, .022, 7, 16).rotateX(PI / 2), -.35, .022, .15, { c: [.6, .5, .42] }); } });
});

// ---------- a wall that only looks like one ----------
kind('false9', { rad: .7, tall: 1.1, name: 'A walled-up arch' }, {
  say: (m, f) => f.done ? '' : m.o.heir?.('lens9') || m.K('hsense') || f.known ? 'Push against the stones' : f.near > 1.2 ? 'There is a draught here' : '',
  use(m, f) { f.known = 1; sfx('hollow'); if ((f.push = (f.push || 0) + 1) < 3) { m.kick = .15; toast(f.push === 1 ? 'It moves a little. Behind it sounds hollow.' : 'Once more.', '', 2400); return; } open(m, f); },
  hit(m, f) { if (f.done) return; f.known = 1; f.push = (f.push || 0) + 1; sfx('hollow'); sfx('rubble', .4); m.kick = .3; if (f.push > 2) open(m, f); else toast('That sounded hollow.', 'good', 2000); },
  tick(m, f, dt) { if (f.done) { if (f.k9 < 1) { f.k9 = Math.min(1, f.k9 + dt / 1.1); f.slab.position.y = -(HEAD + .2) * f.k9 * f.k9; f.slab.visible = f.k9 < 1; } return; } const d = Math.hypot(m.w.pos.x - f.p.x, m.w.pos.z - f.p.z); f.near = d < 1.7 ? (f.near || 0) + dt : 0; if (d < 7 && Math.random() < dt * 6) { const [x, z] = at(f, (Math.random() - .5) * 1.8, .5 + Math.random() * .4); m.dust.add(x, f.p.y + .2 + Math.random() * 2, z, Math.sin(f.yaw) * -.35, .02, Math.cos(f.yaw) * -.35, { life: 1.6, size: .012, size1: .01, c: [.8, .76, .66], a: .7, fadeIn: .3 }); } },
}, function (g, f) { const m = this.m, T = m.T; f.k9 = 0; f.slab = new THREE.Group(); g.add(f.slab); own(f.slab, b => { b.quad(T.m.st, [-CW - .06, 0, -.05], [CW + .06, 0, -.05], [CW + .06, HEAD + .05, -.05], [-CW - .06, HEAD + .05, -.05], { c: mul(T.st, .9), ao: .6 }); m.fake?.(b, CW + .05, -.05); const n = 22; for (let i = 0; i < n; i++) { const a = PI - i / n * PI, e = PI - (i + 1) / n * PI, X = q => [Math.cos(q) * CW, CS + Math.sin(q) * CR]; const [x0, y0] = X(a), [x1, y1] = X(e); rod(b, 'black', [[x0, y0, -.048], [x1, y1, -.048]], .012, { n: 1, k: 4 }); } for (const s of [-1, 1]) rod(b, 'black', [[s * CW, .02, -.048], [s * CW, CS, -.048]], .012, { n: 1, k: 4 }); let y = .5; const r = m.r; for (let i = 0; i < 5; i++) { rod(b, 'black', [[-.7 + r() * 1.2, y, -.047], [-.5 + r() * 1.2, y + .28, -.047], [-.6 + r() * 1.3, y + .5, -.047]], .005, { n: 2, k: 4 }); y += .42; } }); });
function open(m, f) { f.done = 1; f.bar.open = 1; f.l.seen9 = 1; sfx('boom2'); sfx('rubble'); sfx('rumble'); m.kick = .5; for (let i = 0; i < 46; i++) { const [x, z] = at(f, (Math.random() - .5) * 2, .1); m.dust.add(x, f.p.y + Math.random() * 2.6, z, (Math.random() - .5) * .8, .1, (Math.random() - .5) * .8, { life: 1.8, size: .1, size1: .7, c: [.46, .4, .33], a: .32, drag: 1.6 }); } toast('The stones go down into the floor. There is a room behind them.', 'good', 4200); API.found?.('secret', m); }

// ---------- bars ----------
kind('grille9', { rad: .1 }, { say: () => '', tick(m, f, dt) { const to = f.bar.open ? 0 : 1; if (f.k9 === to) return; f.k9 = clamp(f.k9 + (to ? dt / .45 : -dt / 1.2)); f.bars.position.y = -(HEAD + .1) * (1 - f.k9); f.bars.visible = f.k9 > 0; } }, function (g, f) { const c = this.m.T.tr; f.bars = new THREE.Group(); f.bars.visible = false; f.bars.position.y = -HEAD - .1; g.add(f.bars); own(f.bars, b => { for (let i = 0; i < 9; i++) { const x = -1.04 + i * .26, h = CS + Math.sqrt(Math.max(0, 1 - (x / CW) ** 2)) * CR - .06; rod(b, 'iron', [[x, 0, 0], [x, h, 0]], .024, { n: 1, k: 8, c: [.75, .68, .62] }); b.geo('iron', new THREE.ConeGeometry(.045, .16, 6), x, h - .02, 0, { c: [.8, .72, .66] }); } for (const y of [.5, 1.35, 2.1]) W2(b, 'iron', 2.2, .07, .035, 0, y, 0, { r: .008, c: [.8, .72, .66] }); }); void c; });
export function shut(m, G) { for (const f of G.L) if (f.bar.open) { f.bar.open = 0; } if (!G.shut) { G.shut = 1; sfx('winch'); setTimeout(() => sfx('boom2'), 380); } }
export function lift(m, G) { for (const f of G.L) f.bar.open = 1; if (G.shut) { G.shut = 0; sfx('winch'); } }

// ---------- a place to rest, in front of every boss door ----------
ROOM.rest = { size: [3.7, 3.5, 3.9], fill(fit, q, m, r) {
  const p = m.byWall(q, 2.2, .62) || { x: q.x, z: q.z, ry: 0 }; m.rest9 = fit.put('rest9', p.x, p.z, q.y, p.ry, { q }); const s = m.byWall(q, 1, .3); if (s && m.hall.boss) m.stone9 = fit.put('stone9', s.x, s.z, q.y, s.ry, { q });
}, dress(m, b, q) { m.banner(b, q); } };
kind('rest9', { rad: 1, solid: .78, tall: .6, name: 'A bench by a stove' }, {
  say: m => busy(m) ? 'Not while something is after you' : 'Sit down and rest',
  use(m) { if (busy(m) || m.resting) return; rest(m); },
  tick(m, f, dt) { if (f.ember) f.ember.material.color.setRGB(3.4 + .7 * Math.sin(m.t * 7), 1.3 + .3 * Math.sin(m.t * 9 + 1), .3); if (Math.random() < dt * 2 && f.p.distanceTo(m.w.pos) < 11) { const [x, z] = at(f, -.72, .02); m.dust.add(x, f.p.y + 1.35, z, .02, .22, 0, { life: 2.4, size: .05, size1: .24, c: [.7, .7, .7], a: .12, fadeIn: .3 }); } },
}, function (g, f) {
  const m = this.m, T = m.T; softMats(); own(g, b => {
    // an iron stove with a pipe that goes into the wall, and a kettle on it
    b.geo('iron', lathe([[0, .16], [.2, .16], [.24, .2], [.25, .46], [.23, .72], [.26, .75], [.26, .79], [0, .8]], light() ? 16 : 28), -.72, 0, 0, { c: [.6, .55, .52] }); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU + .5; rod(b, 'iron', [[-.72 + Math.cos(a) * .17, .2, Math.sin(a) * .17], [-.72 + Math.cos(a) * .22, 0, Math.sin(a) * .22]], .02, { c: [.6, .55, .5] }); } rod(b, 'iron', [[-.72, .78, -.1], [-.72, 1.5, -.1], [-.72, 1.7, -.22], [-.72, 1.75, -.62]], .055, { n: 10, k: 10, c: [.5, .46, .44] }); W2(b, 'iron', .2, .16, .02, -.72, .46, .245, { r: .01, c: [.8, .7, .62] });
    b.geo('copper', lathe([[0, .8], [.1, .8], [.125, .84], [.12, .92], [.07, .98], [.05, .985], [.05, 1.0], [.012, 1.01], [.014, 1.03], [0, 1.035]], 22), -.70, 0, .03, { c: [.95, .8, .7] }); rod(b, 'copper', [[-.6, .87, .06], [-.53, .92, .09], [-.5, .97, .1]], .014, { n: 6, k: 7 }); rod(b, 'iron', [[-.79, .95, .03], [-.79, 1.08, .03], [-.61, 1.08, .03], [-.61, .95, .03]], .007, { n: 12, k: 5 });
    // the bench, with a folded blanket and a cushion that somebody has sat on a lot
    W2(b, 'oak', 1.3, .06, .46, .42, .43, .02, { r: .014, c: [.72, .56, .42] }); for (const s of [-1, 1]) W2(b, 'oak', .07, .4, .4, .42 + s * .52, .2, .02, { r: .012, c: [.6, .46, .34] }); W2(b, 'oak', 1.3, .3, .035, .42, .82, -.24, { r: .012, rx: -.1, c: [.68, .52, .38] }); for (const s of [-1, 1]) W2(b, 'oak', .06, .5, .05, .42 + s * .55, .66, -.22, { r: .01, rx: -.1, c: [.6, .46, .34] }); foldedBlanket(b, .78, .46, .02, .4, .34, 4, [[.30, .11, .08], [.42, .30, .18]], { seed: 5 }); mug(b, .14, .46, .1, [.6, .66, .7]); });
  const E = f.ember = new THREE.Mesh(new THREE.PlaneGeometry(.13, .09), new THREE.MeshBasicMaterial({ color: 0xff7a22 })); E.position.set(-.72, .46, .257); g.add(E); const [x, z] = at(f, -.6, .8); glow(m, x, f.p.y + .9, z, 1.1, 0xffa45a);
});
export async function rest(m, quiet) {
  m.resting = 1; const F = m.beasts?.F; if (!quiet) { m.w.frozen = true; await fade(true); sfx('page'); await new Promise(r => setTimeout(r, 900)); } if (F) { F.hp = F.max; F.st = F.stM; F.winded = 0; Kit.fill(F, m.o.heir?.('loaf9') ? 1 : 0); F.freeS = 0; } m.freeS = 0; if (!quiet) { API.clock(.12); m.w.frozen = false; fade(false); toast('You sit by the stove for a while. Your flask is full, and nothing hurts any more.', 'good', 4500); API.found?.('rest', m); } m.resting = 0;
}
// ---------- the stone with a name on it: once more, but harder ----------
kind('stone9', { rad: .5, solid: .3, tall: 1, name: 'A stone with a name on it' }, { say: () => 'Read the stone', use: m => API.stone(m) }, function (g) { const T = this.m.T; own(g, b => { b.geo(T.m.in, rbox(.74, 1.25, .16, .05, 2), 0, .66, 0, { c: mul(T.tr, .8) }); W2(b, T.m.tr, .96, .14, .34, 0, .07, 0, { r: .03, c: mul(T.tr, .7) }); for (let j = 0; j < 4; j++) { let x = -.26; while (x < .24) { const w = .03 + this.m.r() * .07; b.box('black', x + w / 2, 1.0 - j * .13, .0815, w, .035, .002, {}); x += w + .025; } } for (let i = 0; i < 3; i++) b.geo('bronze', new THREE.TorusGeometry(.045, .01, 7, 18), -.16 + i * .16, .36, .085, {}); }); });

// ---------- the purse that you dropped ----------
kind('purse9', { rad: .5, tall: .12, small: 1, name: 'Your purse' }, { say: () => 'Pick up your purse', use(m, f) { f.done = f.gone = 1; f.o.visible = false; sfx('coins', 10); API.refund(f.v, f.old); } }, function (g) { own(g, b => { b.geo('leather', lathe([[0, 0], [.09, .005], [.13, .05], [.12, .1], [.06, .15], [.045, .165], [.075, .2], [.05, .19], [0, .17]], 18), 0, 0, 0, { s: [1.1, .8, 1], rz: .25, c: [.75, .5, .34] }); b.geo('brass', new THREE.TorusGeometry(.05, .007, 6, 18).rotateX(PI / 2), -.03, .13, 0, { rz: .25 }); for (let i = 0; i < 9; i++) b.geo('gold', new THREE.CylinderGeometry(.022, .022, .005, 12), .12 + (i * .37 % 1) * .16, .004 + (i % 3) * .005, (i * .61 % 1 - .5) * .26, { rx: (i % 3) * .1 }); }); glow(this.m, g.position.x, g.position.y + .5, g.position.z, .35, 0xffd080); });

// ---------- letters and other things that somebody left ----------
kind('note9', { rad: .4, tall: .75, small: 1, name: 'A piece of paper' }, { say: () => 'Read it', use(m, f) { f.done = 1; if (f.sheet) f.sheet.visible = false; API.note(m, f.id9); } }, function (g, f, r) { const S = f.sheet = new THREE.Group(); g.add(S); own(g, b => { if (f.on) return; W2(b, 'oak', .5, .04, .36, 0, .7, 0, { r: .01, c: [.62, .47, .34] }); for (const x of [-1, 1]) for (const z of [-1, 1]) W2(b, 'oak', .035, .7, .035, x * .2, .35, z * .13, { r: .006, c: [.55, .42, .3] }); mug(b, .16, .72, -.08, [.62, .5, .4]); }); own(S, b => { b.geo('page', new THREE.PlaneGeometry(.17, .23).rotateX(-PI / 2), -.02, .7235 + (f.on || 0), .02, { ry: .3, c: [.94, .88, .72] }); b.geo('page', new THREE.PlaneGeometry(.16, .22).rotateX(-PI / 2), .03, .7215 + (f.on || 0), 0, { ry: -.25, c: [.88, .82, .66] }); for (let j = 0; j < 7; j++) b.box('black', -.02 + Math.sin(.3) * (-.07 + j * .024), .7245 + (f.on || 0), .02 + Math.cos(.3) * (-.07 + j * .024), .1 + r() * .03, .0006, .006, { ry: .3 }); }); glow(this.m, f.p.x, f.p.y + 1.3, f.p.z, .3, 0xffd9a0); });

// ---------- somebody who doesn't want to kill you ----------
kind('folk9', { rad: .6, solid: .34, tall: 1.4, name: 'Somebody' }, { say: (m, f) => API.folkSay(f), use: (m, f) => API.folk(m, f), tick(m, f, dt) { const p = f.who; if (!p) return; const d = f.p.distanceTo(m.w.pos); p.root.visible = d < 24; if (d > 24) return; const a = Math.atan2(m.w.pos.x - f.p.x, m.w.pos.z - f.p.z); if (d < 4) { let q = a - p.root.rotation.y; q = Math.atan2(Math.sin(q), Math.cos(q)); if (Math.abs(q) > .7 && f.turn !== 0) p.root.rotation.y += q * Math.min(1, dt * 2.4); p.look = m.camera.position; } else p.look = null; p.update(dt); p.detail?.(d < 4.5 ? 0 : d < 10 ? 1 : 2); } }, function (g, f) { const p = f.who = API.person(f.id9, this.m.scene); p.place(f.p.x, f.p.y, f.p.z, f.yaw); });

// ---------- a goods lift: once it runs, you can start there next time ----------
ROOM.lift = { size: [3.4, 3.4, 4], fill(fit, q, m) { m.keep(q, q.x, q.z, 1.2); fit.put('lift9', q.x, q.z, q.y, 0, { q }); }, dress(m, b, q, W) { W(.8, .45, p => { put(b, 'crate', 0, 0, 0, { s: .8, ry: 1, c: [.55, .52, .5], alt: () => { } }); m.solid(p.x, p.z, q.y, .34); }, 2); m.rubble(b, q); } };
kind('lift9', { rad: 1, solid: .95, tall: 1, name: 'A goods lift' }, { say: (m, f) => f.done ? '' : 'Let the lift down', use(m, f) { f.done = 1; f.t9 = m.t; sfx('winch'); setTimeout(() => sfx('winch'), 700); setTimeout(() => sfx('boom2'), 1500); API.lift(m); }, tick(m, f, dt) { if (f.t9 !== undefined) f.cage.position.y = Math.max(0, 1.4 - Math.max(0, m.t - f.t9 - .2) * 1.05); if (f.wheel && f.t9 !== undefined && m.t - f.t9 < 1.6) f.wheel.rotation.z += dt * 5; } }, function (g, f) {
  const T = this.m.T, H = (f.q.sp || 3.6) - .1; own(g, b => { for (const x of [-1, 1]) for (const z of [-1, 1]) W2(b, 'oak', .1, H, .1, x * .82, H / 2, z * .82, { r: .012, c: [.55, .42, .3] }); for (const z of [-1, 1]) W2(b, 'oak', 1.74, .12, .1, 0, H - .1, z * .82, { r: .012, c: [.5, .38, .27] }); for (const x of [-1, 1]) W2(b, 'oak', .1, .12, 1.74, x * .82, H - .1, 0, { r: .012, c: [.5, .38, .27] }); W2(b, 'iron', .1, .1, 1.7, 0, H - .1, 0, { r: .01 }); b.quad('black', [-.7, .004, .7], [.7, .004, .7], [.7, .004, -.7], [-.7, .004, -.7]); W2(b, T.m.tr, .5, .9, .3, 1.15, .45, 0, { r: .03, c: mul(T.tr, .8) }); });
  const C = f.cage = new THREE.Group(); C.position.y = 1.4; g.add(C); own(C, b => { W2(b, 'oak', 1.4, .06, 1.4, 0, .05, 0, { r: .01, c: [.66, .5, .36] }); for (const x of [-1, 1]) for (const z of [-1, 1]) rod(b, 'iron', [[x * .64, .06, z * .64], [x * .64, 1.35, z * .64], [0, 1.85, 0]], .02, { n: 2, k: 7 }); for (const s of [-1, 1]) { rod(b, 'iron', [[-.64, .7, s * .64], [.64, .7, s * .64]], .014, { n: 1, k: 6 }); rod(b, 'iron', [[s * .64, .7, -.64], [s * .64, .7, .64]], .014, { n: 1, k: 6 }); } rod(b, 'iron', [[0, 1.85, 0], [0, H, 0]], .012, { n: 1, k: 5 }); });
  const w = f.wheel = new THREE.Group(); w.position.set(1.15, 1.2, .2); g.add(w); own(w, b => { b.geo('iron', new THREE.TorusGeometry(.26, .028, 8, 26)); for (let i = 0; i < 4; i++) rod(b, 'iron', [[Math.cos(i * PI / 2) * .26, Math.sin(i * PI / 2) * .26, 0], [0, 0, 0]], .016, { n: 1, k: 6 }); });
});

// ---------- champions ----------
// One of them, now and then: with a name, a peculiarity, and something good on it
const CH = { quick: 'is far too quick for its size', thick: 'has been mended many times, and always with something thicker', thorn: 'has blades on the back as well', mend: 'gets better again if you leave it alone', call: 'never goes anywhere alone' };
export const CNAME = { count: ['Old Forty', 'The Overseer\u2019s Favourite', 'Ledger Page Nine', 'Double Entry', 'The Late Payment'], choir: ['The Low Voice', 'Mother of Pearl', 'The Second Tenor', 'Long Breath', 'Nobody\u2019s Solo'], baths: ['Old Nell', 'The Head Attendant', 'Number Twenty-Five', 'The Last Towel', 'Mister Hot'], ferry: ['The Second Mate', 'Long Tom', 'Seven Bells', 'The Stowaway', 'Nobody’s Sailor'], mill: ['Uncle Hay', 'The Eleventh Sack', 'Sunday Best', 'The Crow\u2019s Friend', 'Old Chaff'], '': ['The One That Stayed', 'Longshanks', 'The Unpaid', 'Old Nobody', 'The Last in Line'] };
export function champion(host) {
  const m = host.m, L = host.L.filter(b => b.iron && b.k !== 'lamp' && b.k !== 'mimic' && !b.big && !b.key && !b.D?.pack && !b.of), P = m.hall; if (!L.length || P.floor < 2 && P.id !== 'below' || Math.random() > (.4 + .1 * m.K('champ')) * (m.hall.grow?.wings ? 1 : .7)) return null; const den = m.rooms.find(q => q.kind === 'den'), b = L.find(b => den && b.R === den) || L[Math.floor(Math.random() * L.length)], c = pick(Math.random, Object.keys(CH)); crown9(host, b, c, pick(Math.random, CNAME[P.th] || CNAME[''])); return b;
}
export function crown9(host, b, c, n) { const m = host.m; b.champ = c; b.name = n; b.max *= c === 'thick' ? 3.6 : 2.5; b.hp = b.max; b.hit *= 1.2; b.need = (b.need || 1) + 1; b.v.g.scale.multiplyScalar(1.14); b.s *= 1.14; if (c === 'quick') b.quick = 1.22; if (c === 'call') for (let i = 0; i < 2; i++) { const p = host.inRoom?.(b.R || m.roomAt(b.p) || m.start9) || b.p.clone().add(V3(.9 * (i ? 1 : -1), 0, .4)), s = host.make(m.hall.kinds?.[0] || 'sword', p); s.of9 = b; s.st = 'roam'; s.R = b.R; host.L.push(s); }
  const R = b.ring9 = new THREE.Mesh(new THREE.RingGeometry(.62, .74, 40).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3.2, .6), transparent: true, opacity: .55, depthWrite: false, blending: THREE.AdditiveBlending })); R.position.y = .02; b.v.g.add(R); return b; }
export const about = b => b.champ ? `${b.name} ${CH[b.champ]}.` : '';
function champs(m, dt) { for (const b of m.beasts?.L || []) { if (!b.champ || !b.ring9 || b.st === 'dead' || b.gone) { if (b.ring9) b.ring9.visible = false; continue; } b.ring9.rotation.y += dt * .7; if (b.champ === 'mend' && m.t - (b.struck || -9) > 5 && b.hp < b.max && !b.big) { b.hp = Math.min(b.max, b.hp + b.max * .05 * dt); if (Math.random() < dt * 8) m.sparks.add(b.p.x + (Math.random() - .5) * .6, b.p.y + Math.random() * 1.6, b.p.z + (Math.random() - .5) * .6, 0, .5, 0, { life: .8, size: .02, c: [.8, 4, 1.4] }); } if (!b.told9 && !['stand', 'roam', 'hide'].includes(b.st) && b.p.distanceTo(m.w.pos) < 11) { b.told9 = 1; sfx('gong9'); sfx('bell', 110); toast(about(b), 'bad', 5000); } } }

// ---------- water: how high it stands on this floor, and who can change that ----------
// m.sea9 = { y, to, hi, lo }. Rooms that lie low are under water while it is in
export function tide(m, hi, lo, high) { m.sea9 = { y: high ? hi : lo, to: high ? hi : lo, hi, lo, L: [] }; }
export function pour(m) { const S = m.sea9; if (!S) return; const M = waterMaterial(); const add = (x, z, w, d) => { const p = new THREE.Mesh(new THREE.PlaneGeometry(w, d).rotateX(-PI / 2), M); p.position.set(x, S.y, z); p.renderOrder = 3; m.scene.add(p); m.cull.push([p, p.position, 9]); S.L.push(p); }; for (const q of m.rooms) if (q.y < S.hi) add(q.x, q.z, q.hx * 2 - .02, q.hz * 2 - .02); for (const l of m.links) if (Math.min(l.a.y, l.b.y) < S.hi) { const u = (l.p0 + l.p1) / 2, n = l.L; add(l.z ? l.c : u, l.z ? u : l.c, l.z ? CW * 2 : n, l.z ? n : CW * 2); } }
export const wet = (m, p) => m.sea9 ? Math.max(0, m.sea9.y - p.y) : 0;
export function turnTide(m, up) { const S = m.sea9; if (!S) return; S.to = up ?? S.to === S.lo ? S.hi : S.lo; sfx('winch'); setTimeout(() => sfx('gurgle'), 500); setTimeout(() => sfx('plunge', .6), 900); m.kick = .25; return S.to === S.hi; }
function seas(m, dt) { const S = m.sea9; if (!S) return; if (S.y !== S.to) { const d = Math.sign(S.to - S.y) * dt * .42; S.y = Math.abs(S.to - S.y) <= Math.abs(d) ? S.to : S.y + d; for (const p of S.L) p.position.y = S.y; } for (const p of S.L) p.visible = p.visible && S.y > S.lo + .02; const w = m.w, k = m.o.heir?.('robe9') ? 0 : clamp(wet(m, w.pos) / .9); if (k > .03) { const v = Math.hypot(w.vel.x, w.vel.z); const f = Math.exp(-dt * 7 * k); w.vel.x *= f; w.vel.z *= f; if (v > .6 && Math.random() < dt * 10) { m.dust.add(w.pos.x + (Math.random() - .5) * .5, S.y + .02, w.pos.z + (Math.random() - .5) * .5, (Math.random() - .5) * 1.2, .8, (Math.random() - .5) * 1.2, { life: .5, size: .045, c: [.5, .72, .72], a: .6, grav: 5 }); if ((S.sT = (S.sT || 0) - dt) < 0) { S.sT = .45; sfx('splash', .22); } } } }

// ---------- a bell on a desk: it brings them, and it keeps them busy ----------
export function alarm(m, p, mine) { const B = m.beasts; if (!B) return; sfx('bell', 620); setTimeout(() => sfx('bell', 620), 260); for (let i = 0; i < 10; i++) m.sparks.add(p.x, p.y + 1, p.z, (Math.random() - .5) * 2, Math.random() * 1.4, (Math.random() - .5) * 2, { life: .5, size: .02, c: [6, 4.4, 1.6] }); let n = 0; for (const b of B.L) { if (b.big || b.gone || !['stand', 'roam'].includes(b.st) || b.p.distanceTo(p) > 19) continue; B.wake(b); b.hunt = 16; n++; } if (mine) B.lure = { p: p.clone(), t: m.t + 7, n: 5 }; return n; }

// ---------- once a frame ----------
export const each = []; // what else wants to know, many times a second (delve.js)
export function tick(m, dt) {
  if (m.beasts) for (const f of each) f(m, dt);
  if (!m.beasts) return; const p = m.w.pos; seas(m, dt); champs(m, dt); for (const f of m.finds.L) { const a = ACT[f.k]; if (a?.tick && (f.done || !f.gone)) a.tick(m, f, dt); }
  for (const G of m.gates9 || []) { const b = m.beasts.L.find(b => b.R === G.q && (b.big || b.D?.semi)); G.b = b; const up = b && !['stand', 'roam', 'dead', 'sit', 'hide'].includes(b.st), q = G.q, in9 = Math.abs(p.x - q.x) < q.hx - .45 && Math.abs(p.z - q.z) < q.hz - .45; if (up && !b.gone && in9) shut(m, G); else if ((!b || !up) && G.shut) lift(m, G);
    if (up && !in9 && !G.shut) { b.out9 = (b.out9 || 0) + dt; b.hp = Math.min(b.max, b.hp + b.max * .2 * dt); if (b.out9 > 5) { b.out9 = 0; b.st = 'stand'; b.t = 0; b.up = 0; b.mv = null; b.p.copy(b.home); } } else if (b) b.out9 = 0; } // nobody shoots it from the passage
  ROOMTICK.forEach(f => f(m, dt));
}
export const ROOMTICK = [];

// ---------- knocked out in front of a boss: you wake up on the bench ----------
export async function again(m, lost) {
  const F = m.beasts.F, w = m.w, R = m.rest9, B = m.beasts; w.frozen = true; await fade(true); const y = m.floorY(w.pos.x, w.pos.y + .4, w.pos.z), old = m.finds.L.find(f => f.k === 'purse9' && !f.gone && !f.old); if (old) { old.gone = old.done = 1; old.o.visible = false; } if (lost > 0) { const f = m.finds.put('purse9', w.pos.x, w.pos.z, y, 0, { v: lost }); m.finds.putUp(f); }
  B.renew?.(); for (const G of m.gates9) { G.shut = 0; for (const f of G.L) { f.bar.open = 1; f.k9 = 0; f.bars.visible = false; } } for (const b of B.L) if (!b.big && b.st !== 'dead' && !['stand', 'roam', 'hide', 'chest', 'sit'].includes(b.st)) { b.st = b.D?.hide ? 'hide' : 'roam'; b.hunt = 0; b.mv = null; b.p.copy(b.home); }
  const [x, z] = at(R, .4, 1.15); w.pos.set(x, R.p.y + .02, z); w.vel.set(0, 0, 0); w.yaw = R.yaw + PI; w.pitch = 0; F.out = 0; F.pain = 0; F.near = 0; F.lock = null; F.mend = null; F.drink = 0; F.safe = m.t + 2; await rest(m, 1); await new Promise(r => setTimeout(r, 700)); w.frozen = false; fade(false); sfx('breath');
  toast(lost > 0 ? 'You wake up on the bench by the stove. Your purse is still lying where you fell.' : 'You wake up on the bench by the stove.', '', 6000);
}
void lerp; void smooth; void damp; void inside; void grid; void defMat; void book; void input; void RY;
