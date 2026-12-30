// Upstairs in your inn: the landing and up to four rooms for the night. And the cellar under the bar, with the casks. In the morning the beds have to be made, by you or by whoever looks after the rooms.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, damp, noise3, input } from './core.js';
import { MATS, defMat } from './world.js';
import * as Props from './props.js';
import * as Room from './room.js';
import { S, changed } from './state.js';
import { shell, dado, slabs, boards, beams, chair, mul, W2, rod, inside, lathe, grid, framedPic, canvas, tex } from './indoors.js';
import * as To from './town.js'; import { saleMats } from './saleroom.js';
import { food, crate } from './hearth.js';
import * as T from './tavern.js';
import { cask } from './tavernroom.js';
import { hud, toast, el } from './ui.js';
import { sfx } from './audio.js';
import { gain } from './skills.js';

const { put } = Props, OK = [.62, .44, .30], WARM = [.72, .52, .36], UW = 13.6, UD = 6.6, UH = 2.7, RZ = .55; // RZ: the wall between the landing and the rooms
const RX = i => -UW / 2 + 1.7 + i * 3.4; // the middle of each room
const PAINT = [[.42, .50, .40], [.62, .42, .28], [.52, .27, .22], [.34, .42, .52]];
let G = null; export const bind = g => { G = g; };

// a blanket that somebody has slept under. k: 1 in a heap, 0 smooth
function rumple(k, seed, w = .98, l = 1.42) { const g = grid(26, 34, (u, v) => { const X = (u - .5) * w, Z = (v - .5) * l, e = Math.max(0, 1 - Math.pow(Math.abs(u - .5) * 2, 8)) * Math.max(0, 1 - Math.pow(Math.abs(v - .5) * 2, 10)); const h = k * (.05 + .13 * Math.abs(noise3(u * 3.1 + seed, v * 3.7, 1)) + .05 * noise3(u * 8, v * 7 + seed, 4)); return [X + k * .16 * noise3(v * 2.2, seed, 7) * (.4 + v), .014 + .05 * Math.min(1, k * 3) + Math.max(0, h) * e, Z + k * .22 * (noise3(u * 2.4, seed, 3) + .35) * (1 - v), u, v]; }); g.computeVertexNormals(); return g; }
const BC = [[.34, .12, .10], [.14, .22, .26], [.24, .28, .14], [.30, .06, .08]];

export const INNUP = {
  id: 'myinnup', get n() { return T.name(); }, at: [-5.9, 2.6, -PI / 2], sun: [3, 6, -7], hemi: 2.6, hemiN: .8, sunK: 5.5, env: 1.4, mood: { exposure: 1.2, bloom: .06, vig: .5, sat: 1.05 }, step: 'wood',
  build(b, I) {
    saleMats(); const r = RNG(91), N = T.ROOMS(), wn = x => ({ x, y: .95, w: 1.0, h: 1.3, lat: 1, c: OK }); shell(b, I, { w: UW, d: UD, h: UH, wall: 'plaster', wc: [.93, .87, .74], dc: OK, holes: { n: [0, 1, 2, 3].map(i => wn(RX(i))), s: [{ x: 5.9, y: 0, w: .9, h: 2.0, door: 1, c: mul(OK, .9) }, wn(-1.7), wn(-5.1)] } });
    boards(b, 'wood', -UW / 2, -UD / 2, UW / 2, UD / 2, 0, [.82, .64, .47]); beams(b, UW, UD, UH, { gap: 1.13, c: [.60, .43, .30] });
    // the wall with the doors in it, and the walls between the rooms
    const D9 = i => RX(i) - .9; const seg = (x0, x1, y0 = 0) => { if (x1 - x0 < .02) return; for (const s of [-1, 1]) inside(b, (x0 + x1) / 2, 0, RZ + s * .06, s > 0 ? 0 : PI, () => To.wall(b, 'plaster', -(x1 - x0) / 2, (x1 - x0) / 2, y0, UH, 0, [], s > 0 ? [.93, .87, .74] : [.92, .86, .74], { lo: .78, hi: .78 })); if (!y0) b.solid((x0 + x1) / 2, RZ, x1 - x0, .16); }; let x0 = -UW / 2;
    for (let i = 0; i < 4; i++) { const x = D9(i), op = i < N; seg(x0, x - .45); seg(x - .45, x + .45, 2.02); x0 = x + .45; for (const s of [-1, 1]) W2(b, 'oak', .1, 2.06, .2, x + s * .47, 1.03, RZ, { c: OK, r: .012 }); W2(b, 'oak', 1.06, .1, .2, x, 2.06, RZ, { c: OK, r: .012 });
      if (op) inside(b, x - .42, 0, RZ - .08, 0, () => { W2(b, 'oak', .045, 1.98, .84, .02, 1.0, -.44, { c: mul(OK, 1.1), r: .01 }); for (const y of [.4, 1.5]) W2(b, 'oak', .06, .1, .8, .02, y, -.44, { c: OK, r: .01 }); b.geo('brass', new THREE.SphereGeometry(.026, 14, 10), .07, 1.0, -.78); }); else { W2(b, 'oak', .86, 1.98, .045, x, 1.0, RZ, { c: mul(OK, .8), r: .01 }); for (const [y, a] of [[.7, .16], [1.45, -.12]]) W2(b, 'oak', 1.05, .14, .03, x, y, RZ + .12, { rz: a, c: [.62, .50, .38], r: .006 }); b.solid(x, RZ, .9, .16); }
      { const [c, q] = canvas(96, 96); q.fillStyle = '#d9b45e'; q.beginPath(); q.arc(48, 48, 44, 0, TAU); q.fill(); q.fillStyle = '#3a2210'; q.font = '60px "Alegreya SC", Georgia, serif'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillText(String(i + 1), 48, 50); const m = new THREE.Mesh(new THREE.CircleGeometry(.06, 28), new THREE.MeshStandardMaterial({ map: tex(c, 1), metalness: .5, roughness: .4 })); m.position.set(x + .72, 1.6, RZ + .067); I.scene.add(m); }
      if (i) { const X = RX(i) - 1.7; for (const s of [-1, 1]) inside(b, X + s * .05, 0, (RZ - UD / 2) / 2, s * PI / 2, () => To.wall(b, 'plaster', -(RZ + UD / 2) / 2, (RZ + UD / 2) / 2, 0, UH, 0, [], [.93, .87, .74], { lo: .8, hi: .78 })); b.solid(X, (RZ - UD / 2) / 2, .14, RZ + UD / 2); } }
    seg(x0, UW / 2);
    // the landing
    for (let i = 0; i < 3; i++) Room.rug(b, -3.6 + i * 3.6, 1.9, 2.9, .85, { c: [.26, .06, .06] }); { const x = 2.9, z = 3.02; Room.table(b, x, z, 1.0, .36, .78, { c: WARM }); b.solid(x, z, 1.0, .36); put(b, 'jug', x + .25, .785, z, { s: .8 }); Props.book(b, x - .25, .785, z, .2, .15, .03, [.1, .16, .2], {}); } inside(b, .9, 0, UD / 2, PI, () => framedPic(b, 'art2', 0, 1.62, .8, .58, { f: .06 })); chair(b, 4.6, 2.9, PI, { c: OK }); b.solid(4.6, 2.9, .45, .45); Room.lantern(b, -3.2, 1.95, 1.9, UH); Room.lantern(b, 3.4, 1.95, 1.9, UH); I.lamp(-3.2, 2.05, 1.9, 5, { f: 1.3, r: 7, day: .3 }); I.lamp(3.4, 2.05, 1.9, 5, { f: 1.3, r: 7, day: .3 });
    // the rooms
    I.beds = []; for (let i = 0; i < N; i++) {
      const x = RX(i), z = -UD / 2 + 1.2, c = BC[i], two = i === 1, bx = two ? [x + .55, x - .95] : [i === 3 ? x + .45 : x + .75]; for (const X of bx) { inside(b, X, 0, z, PI, () => Props.bed(b)); b.solid(X, z, 1.0, 1.95); } I.beds.push({ i, at: bx.map(X => [X, z]), c });
      inside(b, x, 0, RZ - .062, PI, () => dado(b, 3.24, .96, [{ x: .9, y: 0, w: .82 }], { c: PAINT[i] })) /* left and right of the door */; Room.rug(b, x + (two ? -.2 : -.35), -1.0, 1.3, 1.0, { c: mul(c, 1.1) }); const tx = two ? x - .2 : x - .35, tz = -UD / 2 + .3; Room.table(b, tx, tz, .5, .4, .7, { c: OK }); b.solid(tx, tz, .5, .4); put(b, 'jug', tx - .1, .705, tz, { s: .85 }); put(b, 'bowl', tx + .1, .705, tz + .02, { s: .7 }); Props.candle(b, tx + .2, .705, tz + .12, .1, {}); inside(b, x - 1.7 + (i ? .05 : 0), 0, -1.35, PI / 2, () => framedPic(b, 'art' + (i % 3 + 1), i === 2 ? .55 : 0, 1.62, .52, .38, { f: .045, fm: i === 3 ? 'gilt' : 'oak', c: i === 3 ? [.62, .46, .24] : OK })); chair(b, x - 1.2, -.35, PI / 2, { c: OK, seat: c }); b.solid(x - 1.2, -.35, .45, .45); W2(b, 'oak', .8, .09, .03, x + .7, 1.6, RZ - .09, { c: OK, r: .01 }); for (let q = 0; q < 5; q++) { const X = x + .38 + q * .16; rod(b, 'oak', [[X, 1.595, RZ - .10], [X, 1.612, RZ - .17]], .010, { c: mul(OK, 1.2) }); b.geo('oak', new THREE.SphereGeometry(.018, 12, 8), X, 1.614, RZ - .176, { c: mul(OK, 1.2) }); } if (i % 2) Props.hangCloak(b, x + .54, 1.59, RZ - .15, PI, .95, .34, i > 1 ? [.20, .24, .32] : [.30, .20, .15], {});
      for (const s of [-1, 1]) { const g = grid(8, 10, (u, v) => [(u - .5) * .2, -v * 1.45, .03 * Math.sin(u * 15) * (.6 + v * .5), u, v]); b.geo('soft', g, x + s * .56, 2.36, -UD / 2 + .1, { ds: 1, c: mul(c, 1.3) }); } rod(b, 'iron', [[x - .74, 2.39, -UD / 2 + .1], [x + .74, 2.39, -UD / 2 + .1]], .01, { n: 1, k: 8 });
      if (i === 2) { const X = x - 1.25, Z = -UD / 2 + .5; b.geo('cast', lathe([[0, .12], [.2, .12], [.23, .2], [.23, .62], [.19, .7], [.06, .72], [0, .72]], 26), X, 0, Z, { c: [.10, .10, .11] }); for (let k = 0; k < 3; k++) rod(b, 'cast', [[X + Math.cos(k * 2.1) * .16, .14, Z + Math.sin(k * 2.1) * .16], [X + Math.cos(k * 2.1) * .2, 0, Z + Math.sin(k * 2.1) * .2]], .018, { n: 1, k: 7, c: [.1, .1, .11] }); rod(b, 'cast', [[X, .7, Z], [X, 1.9, Z], [X, 2.1, Z - .45]], .055, { n: 10, k: 12, c: [.1, .1, .11] }); b.solid(X, Z, .5, .5); } if (i === 3) { { const X = x - 1.1, Z = -1.85, c = [.24, .04, .06]; W2(b, 'velvet', .56, .16, .58, X, .40, Z + .02, { c: mul(c, 1.25), r: .07 }); W2(b, 'velvet', .74, .22, .66, X, .25, Z, { c, r: .05 }); W2(b, 'velvet', .70, .62, .15, X, .72, Z - .29, { c, r: .07, rx: -.16 }); for (const s of [-1, 1]) { W2(b, 'velvet', .13, .34, .62, X + s * .335, .44, Z, { c, r: .06 }); W2(b, 'oak', .09, .035, .50, X + s * .335, .625, Z + .04, { c: OK, r: .015 }); for (const q of [-.26, .26]) rod(b, 'oak', [[X + s * .30, .15, Z + q], [X + s * .32, 0, Z + q * 1.08]], .022, { n: 1, k: 8, c: OK }); } } b.solid(x - 1.1, -1.8, .85, .8); } I.lamp(x + .1, 1.0, -UD / 2 + .5, 1.6, { f: 1.0, r: 4.5, day: .15 }); void r;
      I.spot('bed:' + i, bx[0], .75, z, () => S.inn.bed[i]?.ok ? 'The bed is made' : 'Make the bed', 2.0);
    }
    I.spot('down', -5.9, 1.1, UD / 2, 'Go down again', 2.0); sheets(I);
  },
  sig: () => T.ROOMS() + '|' + S.inn.bed.map(b => b?.ok ? 1 : 0).join(''),
};
function sheets(I) { for (const q of I.sheets || []) { q.removeFromParent(); q.geometry.dispose(); } I.sheets = []; const M9 = MATS.soft || defMat('soft', new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .95 })); void M9; for (const B of I.beds) if (!S.inn.bed[B.i]?.ok) B.at.forEach(([x, z], n) => { const m = new THREE.Mesh(rumple(1, B.i * 3 + n * 7), new THREE.MeshStandardMaterial({ color: new THREE.Color(...B.c), roughness: .95, side: THREE.DoubleSide })); m.position.set(x, .60, z + .20); m.castShadow = m.receiveShadow = true; m.userData.bed = B.i; m.userData.n = n; I.scene.add(m); I.sheets.push(m); }); }

// Making a bed: pull it smooth with three long strokes, then shake the pillow
function make(I, i) {
  const B = I.beds[i], ms = I.sheets.filter(m => m.userData.bed === i); if (!ms.length) return; const [x, z] = B.at[0]; I.keep = [I.w.yaw, I.w.pitch]; I.w.frozen = true; I.view = { p: V3(x - .15, 1.75, z + 1.75), at: V3(x, .5, z + .1), fov: 56 }; const M = { k: 1, n: 0, t: 0, y: null, q: 0, idle: 0, m: 0 }; help(`${input.touch ? 'Pull with your finger' : 'Hold the mouse button and pull'} from the foot of the bed up to the pillow. Long, even strokes.`);
  I.hands = 1; I.play = { step: dt => {
    M.t += dt; if (M.t < .5) return; const m = ms[M.m]; if (input.down) { M.idle = 0; const d = -input.dy; if (M.y === null) { M.y = 0; M.s = 0; } M.y += d; M.s += Math.abs(input.dx) * .5; } else { M.idle += dt; if (M.y !== null) { const L = M.y, side = M.s; M.y = null; if (L > 70) { const g = clamp(1 - side / (L + 40)) * clamp(L / 190, .5, 1); M.q += g; M.n++; sfx('page', .6); if (M.n % 3 === 0) { m.visible = false; sfx('set'); M.m++; if (M.m >= ms.length) { end(I, i, M.q / (3 * ms.length)); return; } } } } }
    const aim = 1 - (M.n % 3) / 3 - (M.y > 0 ? clamp(M.y / 260) / 3 : 0), k9 = damp(M.k, Math.max(0, aim), 9, dt); if (Math.abs(k9 - (m.userData.k ?? 2)) > .012) { m.userData.k = k9; m.geometry.dispose(); m.geometry = rumple(k9, i * 3 + m.userData.n * 7); } M.k = k9; if (M.n % 3 === 0 && !input.down && M.n && M.m < ms.length && M.k < .2) M.k = 1;
    if (input.hit.KeyQ || M.idle > 9) stop(I);
  } };
}
const stop = I => { if (I.keep) [I.w.yaw, I.w.pitch] = I.keep; I.view = null; I.play = null; I.hands = 0; I.w.frozen = false; help(''); };
function end(I, i, q) { stop(I); S.inn.bed[i] = { ok: 1, q: Math.max(.3, q) }; changed('own'); gain(5); sheets(I); I.sig9 = INNUP.sig(); toast(q > .85 ? 'Not one fold in it. Anybody would want to sleep there.' : q > .6 ? 'The bed is made.' : 'It’s made. More or less.', q > .6 ? 'good' : '', 3000); G.save?.(); }
export function use(id) { const I = G.cur; if (id === 'down') { G.inn9('up'); return true; } if (id.startsWith('bed:')) { const i = +id.slice(4); if (S.inn.bed[i]?.ok) toast('It’s made already. Somebody will sleep in it tonight.', '', 2600); else make(I, i); return true; } return false; }
function help(t) { let d = document.getElementById('innhelp'); if (!t) { d?.remove(); return; } if (!d) { d = el('div', 'innhelp'); d.id = 'innhelp'; document.querySelector('#ui')?.append(d); } d.textContent = t; }

// ---------- the cellar ----------
const CW = 7.6, CD = 5.6, CH = 2.5;
export const INNCELLAR = {
  id: 'myinncellar', get n() { return T.name(); }, at: [2.9, 1.9, .9], sun: [2, 6, 3], hemi: 1.2, hemiN: 1.1, sunK: 0, env: 1.1, mood: { exposure: 1.2, bloom: .08, vig: .6, sat: 1.04 }, step: 'stone',
  build(b, I) {
    const r = RNG(17), W = CW / 2, D = CD / 2, st = [.74, .70, .64]; shell(b, I, { w: CW, d: CD, h: CH, wall: 'rubble', wc: st, dc: [.3, .26, .22], holes: {} }); slabs(b, 'flag', -W, -D, W, D, 0, .5, [.60, .57, .52], [.54, .51, .47]);
    // a round vault over it, with ribs
    { const g = new THREE.CylinderGeometry(D * 1.16, D * 1.16, CW, 26, 1, true, -1.04, 2.08); g.rotateZ(PI / 2); g.rotateX(0); const y = CH - D * 1.16 + .28; b.geo('rubble', g, 0, y, 0, { ds: 1, c: st }); for (let i = 0; i < 4; i++) { const x = -W + .9 + i * (CW - 1.8) / 3, P = []; for (let k = 0; k <= 12; k++) { const a = -1.02 + k * 2.04 / 12; P.push([x, y + Math.cos(a) * D * 1.13, Math.sin(a) * D * 1.13]); } P.unshift([x, -.02, P[0][2]], [x, .5, P[0][2]]); P.push([x, .5, P[P.length - 1][2]], [x, -.02, P[P.length - 1][2]]); rod(b, 'flag', P, .1, { n: 24, k: 6, c: [.62, .58, .52] }); } b.quad('rubble', [-W, CH, -D], [W, CH, -D], [W, CH, D], [-W, CH, D], { c: mul(st, .4), r: 0 }); }
    const dr = Object.entries(S.inn?.dr || {}).filter(([, q]) => q.n > 0), L = []; for (const [k, q] of dr) for (let i = 0; i < Math.ceil(q.n / T.MUGS); i++) L.push([k, i === 0 ? (q.n % T.MUGS || T.MUGS) / T.MUGS : 1]);
    inside(b, 0, 0, -D, 0, () => { for (const z of [.2, .62]) W2(b, 'oak', 6.6, .12, .12, -.3, .34, z, { c: mul(OK, .7), r: .015 }); for (const x of [-3.4, -1.9, -.3, 1.3, 2.9]) for (const z of [.2, .62]) W2(b, 'oak', .14, .3, .14, x, .15, z, { c: mul(OK, .6), r: .015 }); for (let i = 0; i < 8; i++) { const x = -3.2 + i * .82, e = L[i]; cask(b, x, .74, .42, .34, .74, e ? [.60, .41, .26] : [.40, .29, .21]); if (e) { const [c, q] = canvas(256, 96); q.fillStyle = '#e9dfc4'; q.fillRect(0, 0, 256, 96); q.fillStyle = '#3a2a1c'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.font = '44px "Alegreya SC", Georgia, serif'; q.fillText(T.DRINK[e[0]].n, 128, 50, 230); const m = new THREE.Mesh(new THREE.PlaneGeometry(.26, .1), new THREE.MeshStandardMaterial({ map: tex(c, 1), roughness: .9 })); m.position.set(x, .84, -D + .795); I.scene.add(m); rod(b, 'brass', [[x, .54, .76], [x, .54, .87]], .014, { n: 1, k: 9 }); rod(b, 'brass', [[x, .54, .84], [x, .60, .84]], .008, { n: 1, k: 7 }); } } b.solid(-.3, -D + .45, 6.8, .95); });
    // a rack for bottles, shelves with jars and cheese, crates
    inside(b, -W, 0, 1.2, PI / 2, () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 5; j++) { W2(b, 'oak', .03, 1.7, .3, -.95 + i * .47, .9, .18, { c: mul(OK, .7), r: .005 }); if (i < 4) { W2(b, 'oak', .47, .03, .3, -.71 + i * .47, .1 + j * .38, .18, { c: mul(OK, .7), r: .005 }); for (let k = 0; k < 3; k++) if (r() < .75) b.geo('clay', lathe([[0, 0], [.036, 0], [.038, .01], [.038, .17], [.014, .22], [.013, .28], [0, .28]], 14), -.86 + i * .47 + k * .14, .155 + j * .38, .05, { rx: PI / 2, c: [[.06, .16, .07], [.20, .09, .03], [.04, .03, .035]][k] }); } } }); b.solid(-W + .2, 1.2, .4, 2.1);
    inside(b, W, 0, -.4, -PI / 2, () => { for (let j = 0; j < 3; j++) { Room.shelf(b, 0, .6 + j * .5, .01, 1.9, .34, 0, { c: OK }); for (let i = 0; i < 6; i++) { const x = -.78 + i * .31, y = .6 + j * .5; if (j === 0) { const h = .10 + r() * .04; b.geo('clay', lathe([[0, 0], [.12, 0], [.13, .02], [.13, h - .02], [.12, h], [0, h]], 26), x, y, .17, { c: mul([.92, .70, .30], .8 + r() * .3) }); } else if (r() < .8) Room.jar(b, x, y, .16, .06, .17 + r() * .05, [[.62, .10, .08], [.72, .46, .12], [.30, .40, .14], [.5, .26, .12]][Math.floor(r() * 4)]); } } }); b.solid(W - .2, -.4, .4, 2.0); crate(b, 'potato', -1.4, 0, D - .4, .1, {}); crate(b, 'apple', -.7, 0, D - .42, -.05, {}); b.solid(-1.05, D - .4, 1.4, .5); food(b, 'cabbage', .1, .0, D - .35, .01, 1); put(b, 'barrel', 1.0, 0, D - .4, {}); b.solid(1.0, D - .4, .6, .6);
    // the ladder up
    { const x = W - .7, z = D - .3; for (const s of [-1, 1]) rod(b, 'oak', [[x + s * .2, 0, z - .3], [x + s * .2, CH + .1, z + .12]], .032, { n: 1, k: 8, c: OK }); for (let i = 0; i < 8; i++) { const t = (i + .7) / 8.4; rod(b, 'oak', [[x - .2, t * CH, z - .3 + t * .42], [x + .2, t * CH, z - .3 + t * .42]], .018, { n: 1, k: 7, c: OK }); } b.solid(x, z, .5, .5); I.spot('up9', x, 1.3, z - .1, 'Climb up again', 2.2); }
    Room.lantern(b, -.4, 1.75, .4, CH); I.lamp(-.4, 1.9, .4, 7, { f: 1.4, r: 8, day: 1 }); I.lamp(2.6, 1.7, -1.4, 2.6, { f: 0, r: 5, day: 1 }); I.spot('casks', -.3, .8, -D + .8, 'Look at the casks', 2.6);
  },
  sig: () => Object.entries(S.inn?.dr || {}).map(([k, q]) => k + Math.ceil(q.n / 4)).join(),
};
export function useCellar(id) { if (id === 'up9') { G.inn9('cellar'); return true; } if (id === 'casks') { G.innBook?.('drinks'); return true; } return false; }
void hud; void lerp;
