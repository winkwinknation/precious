// The heirloom wing of the museum: a hall behind the second door, for the pieces from the dungeons that nobody can make any more. The museum pays for each one that you give it. It stands behind glass here, and you can buy it back for more than you were paid.
// Every dungeon that something has come from has a cabinet of its own, with a fixed place for each of its pieces. The hall gets longer when there are more cabinets. T().heir: id -> { day, fee }
import { THREE, RNG, PI, clamp, lerp, input } from './core.js';
import { light } from './tex.js';
import { MATS, defMat } from './world.js';
import * as Room from './room.js';
import { CROWD, GUESTS } from './people.js';
import { S, changed, earn, pay, lvOf, guildUp, itemValue } from './state.js';
import { tw } from './state.js';
import { el, btn, toast, crowns, close } from './ui.js';
import { sfx } from './audio.js';
import { chain, topic } from './story.js';
import { gain, XP } from './skills.js';
import { warm } from './folk.js';
import { shell, boards, DARK, mul, W2, rod, inside, lathe, grid, canvas, tex } from './indoors.js';
import { saleMats } from './saleroom.js';
import { HEIR, have, mk, isGiven } from './heirs.js';

import { worn, armsLines } from './wear.js';
import { armsSlot, isArms } from './arms.js';
import { make, fit } from './armhall.js';
import { standFor } from './piles.js';
import { put } from './props.js'; import { green } from './gallery.js';

let G = null, P = null, HALL = {}; export const bind = (g, p) => { G = g; P = p; }, setup = h => { HALL = h; }; // the dungeons come from game.js, because halls.js knows half of the town
const T = () => { const t = tw().mus; t.heir ||= {}; return t; }, OK = [.50, .36, .26], MAR = [.95, .91, .84], WALL = [.30, .120, .122];
const W = 7.8, H = 4.6, PIT = 2.66, LEN = 2.34, INN = 2.2, DP = .52, BASE = .42, TOP = 2.50, SH = [BASE + .02, 1.12, 1.70]; // a cabinet: how far apart, how long, how deep, and its three shelves
// ---------- what there is ----------
const OUT9 = 'outside', homeOf = id => HALL[HEIR[id].hall] ? HEIR[id].hall : OUT9, ORDER = () => [...Object.keys(HALL), OUT9], ofHome = h => Object.keys(HEIR).filter(k => !HEIR[k].own && homeOf(k) === h);
export const nameOf = h => h === OUT9 ? 'From the woods and the mine' : `From ${HALL[h].n.replace(/^The /, 'the ')}`;
export const mine = () => have().filter(k => HEIR[k] && !HEIR[k].own && !isGiven(k)), given = () => Object.keys(T().heir).filter(k => HEIR[k]), count = () => given().length, isOpen = () => have().some(k => HEIR[k] && !HEIR[k].own);
const used = () => { const s = new Set(given().map(homeOf)); return ORDER().filter(h => s.has(h)); }, last = () => given().sort((a, b) => (T().heir[b].t || 0) - (T().heir[a].t || 0))[0], cabs = () => { const u = used(), n = Math.max(4, Math.ceil((u.length + 1) / 2) * 2); return [...u, ...Array(Math.max(0, n - u.length)).fill(null)]; };
const sig = () => used().join() + '|' + (S.me?.n || '');
const onYou = id => Object.keys(worn()).find(s => S.worn[s]?.it?.heir === id);

// ---------- what it pays ----------
// The deeper the dungeon, the more: a good third of what one of its last floors brings in. Within a dungeon the finer pieces are worth more, and so is whatever its master left to you.
const VAL = {}, val = id => VAL[id] ??= itemValue(mk(id)), nice = v => { const k = v < 1000 ? 10 : v < 10000 ? 50 : v < 100000 ? 500 : 1000; return Math.round(v / k) * k; };
export function fee(id) {
  const h = homeOf(id), L = ofHome(h).sort((a, b) => val(a) - val(b)), r = L.length > 1 ? L.indexOf(id) / (L.length - 1) : .5, u = HALL[h]?.u, x = h === OUT9 ? clamp(val(id) * .55, 4000, 42000) : 17 * Math.pow(u ? (u[u.length - 1] + (u[u.length - 2] ?? u[u.length - 1])) / 2 : 7000, .93) * (.75 + .6 * r) * (HEIR[id].gift ? 1.15 : 1);
  return nice(x * guildUp('delve') * (lvOf('philippa') > 2 ? 1.1 : 1));
}
export const back9 = id => nice((T().heir[id]?.fee ?? fee(id)) * (lvOf('philippa') > 2 ? 1.3 : 1.5));
const HSETS = [['h5', 5, 'Five heirlooms in the museum'], ['h20', 20, 'Twenty heirlooms in the museum'], ['h50', 50, 'Fifty heirlooms in the museum'], ['h100', 100, 'A hundred heirlooms in the museum']];
function hand(ids) {
  let sum = 0; const t = T(); for (const id of ids) { if (isGiven(id) || !HEIR[id]) continue; const v = fee(id), s = onYou(id); if (s) delete S.worn[s]; t.heir[id] = { day: S.day, fee: v, t: t.hn = (t.hn || 0) + 1 }; sum += v; if (!(t.hgv ||= {})[id]) { t.hgv[id] = 1; S.rep.renown += 1.5; warm('philippa', 2); gain(XP.lot); } /* only the first time */ } if (!sum) return 0;
  earn(sum); sfx('set'); sfx('coins', 6); changed('wear'); changed('stock'); (S.log ||= []).push(`Day ${S.day}. ${ids.length > 1 ? `${ids.length} heirlooms` : HEIR[ids[0]].n} went to the museum.`);
  for (const [k, n, x] of HSETS) if (!t.set[k] && count() >= n) { t.set[k] = S.day; S.tw.sp = (S.tw.sp || 0) + 1; S.rep.renown += 5; setTimeout(() => { sfx('quest'); toast(`${x}. You have one more skill point.`, 'good', 9000); }, 900); } G.save?.(); again(); return sum;
}
function fetch9(id) { const c = back9(id); if (!pay(c)) { sfx('bad'); toast(`You need ${crowns(c)} for that.`, 'bad'); return false; } delete T().heir[id]; changed('wear'); sfx('coins', 5); toast(`${HEIR[id].n} is yours again.`, 'good', 5000); G.save?.(); again(); return true; }

// ---------- windows ----------
const fx = id => HEIR[id].fx, arm = id => isArms(HEIR[id].d) ? armsLines(mk(id)).map(q => q.join(': ')).join('. ') + '. ' : '';
// one piece, before you give it away
function one(id, back) {
  const it = mk(id), w = onYou(id), v = fee(id); P.sheet(HEIR[id].n, 'An heirloom', () => [P.pic.item(it), el('p', '', HEIR[id].s), el('p', 'note', `${arm(id)}${fx(id)}`), el('p', '', `The museum pays you ${crowns(v)} for it. It gets a place in the glass cabinet${w ? ', and you won’t be wearing it any more' : ''}. If you want it back, it costs ${crowns(nice(v * (lvOf('philippa') > 2 ? 1.3 : 1.5)))}.`), el('div', 'acts', btn(w ? 'Take it off and give it to her' : 'Give it to the museum', () => { const n = hand([id]); toast(`${HEIR[id].n}: the museum has paid you ${crowns(n)}.`, 'good', 5000); mine().length ? back() : close(true); }, { pri: 1, key: 'E', code: 'KeyE' }), btn('Keep it', back))], { size: 'small', onClose: undefined });
}
export function give() {
  let sure = 0; P.sheet('Heirlooms for the museum', () => `${count()} of yours ${count() === 1 ? 'is' : 'are'} on show`, draw => {
    const L = mine().sort((a, b) => !!onYou(a) - !!onYou(b) || fee(b) - fee(a)), F = L.filter(k => !onYou(k)), sum = F.reduce((a, k) => a + fee(k), 0), nx = HSETS.find(q => !T().set[q[0]]);
    return [el('p', 'note', `The museum pays you for every heirloom, and everybody can come and look at it. While it’s here you can’t wear it. You can buy each of them back whenever you like, for more than you were paid.${nx ? ` ${nx[2]}: ${count()} of ${nx[1]}. That’s worth a skill point.` : ''}`),
      L.length ? P.grid(...L.map(k => P.itemCell(mk(k), () => one(k, give), onYou(k) ? 'on' : '', `${crowns(fee(k))}${onYou(k) ? ', you’re wearing it' : ''}`))) : P.empty(count() ? 'You’ve given her everything that you had. There’s more in the dungeons.' : 'You haven’t got any heirlooms yet. They lie in the dungeons.'),
      F.length > 1 ? el('div', 'acts', btn(sure ? `Yes, give her all ${F.length} for ${crowns(sum)}` : `Give her everything that you aren’t wearing, ${F.length} for ${crowns(sum)}`, () => { if (!sure) { sure = 1; return draw(); } sure = 0; const n = hand(F); toast(`The museum has paid you ${crowns(n)} for ${F.length} heirlooms.`, 'good', 6000); draw(); })) : null].filter(Boolean);
  }, { size: 'mid' });
}
// one cabinet, or a single piece out of it
export function look(h, only) {
  P.sheet(only ? HEIR[only].n : nameOf(h), only ? nameOf(h) : () => { const n = ofHome(h).filter(isGiven).length; return `${n} ${n === 1 ? 'piece' : 'pieces'} of yours`; }, draw => {
    const L = (only ? [only] : ofHome(h)).filter(isGiven); if (!L.length) { setTimeout(() => close(true), 0); return []; }
    return [el('div', 'wlist heirs', ...L.map(k => el('div', 'wpick', P.pic.item(mk(k)), el('div', '', el('b', '', HEIR[k].n), el('span', '', HEIR[k].s), el('span', '', fx(k)), el('small', '', `Given on day ${T().heir[k].day}. The museum paid you ${crowns(T().heir[k].fee)}.`), el('div', 'acts', btn(`Buy it back for ${crowns(back9(k))}`, () => { if (fetch9(k)) draw(); }, { off: S.money < back9(k) }))))))];
  }, { size: 'mid' });
}

// ---------- the signs over the cabinets ----------
const LW = 512, LH = 64; let LAB = null;
function mats() {
  if (!MATS.hwglow) { defMat('hwglow', new THREE.MeshBasicMaterial({ color: 0xffe2b0 })); const [q, y] = canvas(8, 256), g = y.createLinearGradient(0, 0, 0, 256); g.addColorStop(0, '#fff4dc'); g.addColorStop(.35, '#c9bda6'); g.addColorStop(1, '#8a8274'); y.fillStyle = g; y.fillRect(0, 0, 8, 256); defMat('hwback', new THREE.MeshBasicMaterial({ map: tex(q, 1), vertexColors: true })); } /* the cloth behind the pieces, with the lamp in the top of the cabinet shining down on it */ const [c, x] = LAB?.c || canvas(LW * 2, LH * 16), L = cabs(); x.fillStyle = '#efe6d0'; x.fillRect(0, 0, LW * 2, LH * 16);
  const write = (t, X, Y, s, m = LW - 36, f = 600) => { x.fillStyle = '#2c2418'; x.textAlign = 'center'; x.textBaseline = 'middle'; do x.font = `${f} ${s -= 2}px "Alegreya SC", Georgia, serif`; while (x.measureText(t).width > m && s > 12); x.fillText(t, X, Y); }; L.forEach((h, i) => write(h ? nameOf(h) : 'Kept free', i % 2 * LW + LW / 2, Math.floor(i / 2) * LH + LH / 2 + 2, 42));
  const y = 13 * LH; x.fillStyle = '#e9dfc8'; x.fillRect(0, y, LW * 2, LH * 3); write('The Heirlooms of Caldmere', LW, y + 62, 80, LW * 2 - 90); write(`Found under the town, and given to the museum by ${S.me?.n || 'somebody who went down there'}`, LW, y + 138, 40, LW * 2 - 90, 500);
  if (!LAB) { LAB = { c: [c, x], t: tex(c, 1) }; defMat('hwlab', new THREE.MeshStandardMaterial({ map: LAB.t, roughness: .7 })); } else LAB.t.needsUpdate = true;
}
const sheetG = (w, h, u0, v0, u1, v1) => { const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; a.setXY(0, u0, v1); a.setXY(1, u1, v1); a.setXY(2, u0, v0); a.setXY(3, u1, v0); return g; };
const sign = (b, i, x, y, z, w) => { const h = w / 8, e = .5 / 1024; W2(b, 'brass', w + .03, h + .024, .008, x, y, z + .004, { r: .003, c: [.9, .8, .6] }); b.geo('hwlab', sheetG(w, h, i % 2 * .5 + e, 1 - (Math.floor(i / 2) + 1) / 16 + e, i % 2 * .5 + .5 - e, 1 - Math.floor(i / 2) / 16 - e), x, y, z + .010, {}); };

// the sign over the door, for the other side of the wall as well (rooms2.js)
export function overDoor(b, x, y, z, w) { mats(); const h = w * 3 / 16, e = .5 / 1024; W2(b, 'gilt', w + .07, h + .07, .03, x, y, z + .015, { c: [.62, .46, .24], r: .010 }); b.geo('hwlab', sheetG(w, h, e, e, 1 - e, 3 / 16 - e), x, y, z + .033, {}); }

// ---------- where a piece has its place ----------
const isLong = k => ['weapon', 'axe'].includes(armsSlot(HEIR[k].d)), LAY = {};
function layout(h) { // id -> { how, x, y, z }: long weapons on the left, armour below, and the small things at the height of your eyes
  if (LAY[h]) return LAY[h]; const L = ofHome(h), A = LAY[h] = {}, lg = L.filter(isLong), rest = L.filter(k => !isLong(k)), step = rest.length ? .21 : INN / lg.length, R = lg.length ? lg.length * step + (rest.length ? .05 : 0) : 0, x0 = -INN / 2; lg.forEach((k, i) => { A[k] = { how: 'wp', x: x0 + (i + .5) * step + (rest.length ? .03 : 0), y: SH[0], z: .15, w: step }; });
  const big = k => isArms(HEIR[k].d), wd = k => big(k) ? .44 : .30, cap = INN - R, rows = [[], [], []], sum = r => r.reduce((a, k) => a + wd(k), 0), add = (k, o) => { const r = o.find(i => sum(rows[i]) + wd(k) <= cap + .01) ?? o.slice().sort((a, b) => sum(rows[a]) - sum(rows[b]))[0]; rows[r].push(k); };
  rest.filter(big).forEach(k => add(k, [0, 1, 2])); const J = rest.filter(k => !big(k)), fair = Math.ceil(J.length / 2); J.forEach((k, i) => add(k, i < fair ? [1, 2, 0] : [2, 1, 0]));
  rows.forEach((r, i) => { const s = Math.min(1, cap / Math.max(.01, sum(r))), gap = Math.max(0, (cap - sum(r)) / (r.length + 1)); let x = x0 + R + gap; for (const k of r) { const w = wd(k) * s; A[k] = { how: big(k) ? 'sm' : 'tb', x: x + w / 2, y: SH[i], z: .26, w }; x += w + gap; } }); A._ = { R, rows: rows.map(r => r.length) }; return A;
}
function thing(id, how, w = .4) { // as large as life, or a little larger if it's small
  const it = mk(id); let g; if (how === 'wp') g = make(it, 'wp', TOP - SH[0] - .06); else if (how === 'sm') g = fit(make(it, 'sm'), .42, .56, .38); else if (how === 'top') g = isLong(id) ? make(it, 'wp', 1.36) : isArms(it.design) ? fit(make(it, 'sm'), .5, .7, .5) : fit(standFor(it, { k: 5.2, c: 0xb8a888 }), .5, .62, .5); else g = fit(standFor(it, { k: 3.2, c: 0xb8a888 }), Math.min(.32, w * .94), .43, .34);
  g.traverse(o => { if (o.isMesh) o.castShadow = how === 'top'; }); return g;
}

// ---------- the hall ----------
const zOf = (I, i) => I.D9 / 2 - 2.0 - PIT * (Math.floor(i / 2) + .5), sOf = i => i % 2 ? 1 : -1;
function cabinet(b, h, i) { // in the frame of its wall
  const c = OK, x = LEN / 2, dk = mul(c, .8), V = [[.090, .150, .185], [.215, .060, .080], [.100, .160, .105], [.160, .100, .190]][(i >> 1) % 4]; W2(b, 'oak', LEN + .08, .10, DP + .05, 0, .05, DP / 2, { c: dk, r: .012 }); W2(b, 'oak', LEN, BASE - .10, DP, 0, .10 + (BASE - .10) / 2, DP / 2, { c, r: .006 }); for (const s of [-1, 0, 1]) W2(b, 'oak', .70, BASE - .20, .012, s * .76, .26, DP + .003, { c: mul(c, 1.12), r: .006 });
  W2(b, 'oak', LEN + .10, .05, DP + .07, 0, BASE, DP / 2 + .01, { c: mul(c, 1.1), r: .014 }); b.geo('hwback', new THREE.PlaneGeometry(LEN - .06, TOP - BASE - .02), 0, (TOP + BASE) / 2 + .01, .066, { c: mul(V, 1.25) }); b.box('velvet', 0, BASE + .018, DP / 2, LEN - .08, .012, DP - .06, { c: mul(V, 1.15) });
  for (const s of [-1, 1]) { W2(b, 'oak', .07, TOP - BASE, .07, s * (x - .035), (TOP + BASE) / 2, DP - .035, { c, r: .010 }); W2(b, 'oak', .03, TOP - BASE, DP - .06, s * (x - .015), (TOP + BASE) / 2, DP / 2 - .02, { c: dk, r: .004 }); W2(b, 'brass', .012, TOP - BASE - .06, .012, s * .37, (TOP + BASE) / 2, DP - .012, { r: .003 }); }
  W2(b, 'oak', LEN + .04, .16, DP + .02, 0, TOP + .08, DP / 2, { c, r: .012 }); W2(b, 'oak', LEN + .16, .06, DP + .10, 0, TOP + .19, DP / 2 + .01, { c: mul(c, 1.15), r: .020 }); W2(b, 'gilt', LEN - .02, .014, .012, 0, TOP + .012, DP + .010, { r: .004 }); b.box('hwglow', 0, TOP - .016, DP - .075, LEN - .20, .012, .022); W2(b, 'brass', LEN - .18, .03, .008, 0, TOP - .012, DP - .058, { r: .002 });
  b.quad('glass', [-x + .07, BASE + .03, DP - .018], [x - .07, BASE + .03, DP - .018], [x - .07, TOP, DP - .018], [-x + .07, TOP, DP - .018], { c: [.34, .40, .40] }); sign(b, i, 0, TOP + .085, DP + .012, 1.02); b.solid(0, DP / 2, LEN + .08, DP + .06);
  const A = h ? layout(h) : { _: { R: 0, rows: [1, 1, 1] } }, R = A._.R; for (const r of [1, 2]) if (A._.rows[r]) { const a = -INN / 2 + R, e = INN / 2; W2(b, 'oak', e - a, .018, DP - .16, (a + e) / 2, SH[r] - .010, DP / 2 - .03, { c: mul(c, 1.05), r: .003 }); W2(b, 'brass', e - a, .020, .006, (a + e) / 2, SH[r] - .010, DP / 2 - .03 + (DP - .16) / 2, { r: .002 }); }
  if (h) for (const k in A) { if (k === '_') continue; const q = A[k]; if (q.how === 'wp') W2(b, 'brass', .05, .012, .05, q.x, SH[0] + .30, .088, { r: .004 }); else if (q.how === 'sm') b.cyl('velvet', q.x, q.y, q.z, .11, .115, .008, light() ? 16 : 28, { c: [.30, .24, .16] }); }
}
export const HEIRWING = {
  id: 'heirwing', n: 'The heirloom wing of the museum', dun: 'room:museum', at: [0, 3.6, 0], sun: [-2, 15, 3], hemi: 2.3, hemiN: 1.15, sunK: 4.2, sw: 1.7, env: 1.9, mood: { exposure: 1.12, vig: .42, sat: 1.03, bloom: .07 }, step: 'wood', noCast: ['hwglow', 'hwback', 'hwlab', 'glass'],
  build(b, I) {
    saleMats(); mats(); const L = I.cab = cabs(), D = I.D9 = L.length / 2 * PIT + 4.9, lo = light(); I.sig9 = sig(); this.at = [0, D / 2 - 1.1, 0];
    shell(b, I, { w: W, d: D, h: H, wall: 'plaster', wc: WALL, corn: 1, cc: MAR, cm: 'marble', dado: .95, dc: OK, holes: { s: [{ x: 0, y: 0, w: 1.7, h: 2.6, door: 1, two: 1, c: DARK }] } }); boards(b, 'oak', -W / 2, -D / 2, W / 2, D / 2, 0, [.44, .32, .24], { w: .14, dir: 1, seed: 21 });
    // windows in the roof, one after the other
    const n = Math.max(1, Math.round(D / 6)), sx = 1.6, B = D / n, sz = B / 2 - .9, cq = (x0, z0, x1, z1) => b.quad('plaster', [x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1], { c: [1, .97, .90] }); cq(-W / 2, -D / 2, -sx, D / 2); cq(sx, -D / 2, W / 2, D / 2);
    for (let i = 0; i < n; i++) { const q = -D / 2 + (i + .5) * B; cq(-sx, q - B / 2, sx, q - sz); cq(-sx, q + sz, sx, q + B / 2); for (const [x, z, ry, l] of [[0, q - sz, 0, sx * 2], [0, q + sz, PI, sx * 2], [-sx, q, PI / 2, sz * 2], [sx, q, -PI / 2, sz * 2]]) inside(b, x, H, z, ry, () => { b.quad('plaster', [-l / 2, 0, 0], [l / 2, 0, 0], [l / 2, .6, 0], [-l / 2, .6, 0], { c: MAR }); W2(b, 'marble', l + .24, .1, .14, 0, -.02, -.02, { c: MAR, r: .02 }); }); const g = new THREE.PlaneGeometry(sx * 2, sz * 2), U = g.attributes.uv; for (let k = 0; k < 4; k++) U.setXY(k, U.getX(k) * .4, .74 + U.getY(k) * .24); b.geo('daysky', g, 0, H + .6, q, { rx: PI / 2 }); for (let k = 1; k < 3; k++) W2(b, 'iron', .03, .06, sz * 2, -sx + k * sx * 2 / 3, H + .55, q, { c: [1, 1, 1] }); const m = Math.max(2, Math.round(sz)); for (let k = 1; k < m; k++) W2(b, 'iron', sx * 2, .06, .03, 0, H + .55, q - sz + k * sz * 2 / m, { c: [1, 1, 1] }); }
    b.geo('soft', grid(2, 2, (u, v) => [(u - .5) * 1.5, .012, lerp(-D / 2 + 2.5, D / 2 - .1, v), u * 1.5, v * D, 1], { exact: 1, flip: 1 }), 0, 0, 0, { c: [.20, .045, .055] }); for (const s of [-1, 1]) b.geo('soft', grid(2, 2, (u, v) => [s * .68 + (u - .5) * .035, .0135, lerp(-D / 2 + 2.5, D / 2 - .1, v), u, v * D, 1], { exact: 1, flip: 1 }), 0, 0, 0, { c: [.62, .44, .18] });
    L.forEach((h, i) => { inside(b, sOf(i) * W / 2, 0, zOf(I, i), -sOf(i) * PI / 2, () => cabinet(b, h, i)); if (h) I.spot('h:' + h, sOf(i) * (W / 2 - .45), 1.45, zOf(I, i), () => `Look at what came ${nameOf(h).replace(/^From/, 'from')}`, 2.5); });
    if (L.some(h => !h)) { const i = L.findIndex(h => !h); I.spot('h:free', sOf(i) * (W / 2 - .45), 1.45, zOf(I, i), 'Look at the empty cabinet', 2.3); }
    // between the cabinets and the far wall, in the middle: whatever came last
    const z = -D / 2 + 1.35; for (const [s, y, h] of [[1.06, 0, .09], [.94, .09, .05]]) W2(b, 'marble', s, h, s, 0, y + h / 2, z, { c: MAR, r: .012 }); b.box('marble', 0, .14, z, .78, .74, .78, { c: [.86, .82, .75] }); W2(b, 'marble', .90, .07, .90, 0, .915, z, { c: MAR, r: .014 }); b.cyl('velvet', 0, .95, z, .30, .31, .020, lo ? 24 : 48, { c: [.34, .05, .07] }); for (const s of [-1, 1]) for (const e of [-1, 1]) W2(b, 'brass', .014, 1.50, .014, s * .38, 1.70, z + e * .38, { r: .003 }); for (const s of [-1, 1]) { W2(b, 'brass', .014, .014, .774, s * .38, 2.45, z, { r: .003 }); W2(b, 'brass', .774, .014, .014, 0, 2.45, z + s * .38, { r: .003 }); } b.quad('glass', [-.38, .95, z + .38], [.38, .95, z + .38], [.38, 2.45, z + .38], [-.38, 2.45, z + .38], { c: [.3, .36, .36] }); b.solid(0, z, 1.06, 1.06); I.top9 = [0, .972, z]; I.spot('h:top', 0, 1.35, z + .2, () => { const k = last(); return k ? `Look at ${HEIR[k].n.replace(/^The /, 'the ')}` : 'An empty stand'; }, 2.5);
    inside(b, 0, 0, -D / 2, 0, () => { const e = .5 / 1024; b.geo('hwlab', sheetG(3.2, .6, e, 0 + e, 1 - e, 3 / 16 - e), 0, 3.36, .030, {}); W2(b, 'gilt', 3.34, .74, .028, 0, 3.36, .014, { c: [.62, .46, .24], r: .012 }); });
    for (const s of [-1, 1]) { green(b, I, s * 2.9, 0, -D / 2 + .62, 1.15, s > 0 ? 'lavender' : 'comfrey'); b.solid(s * 2.9, -D / 2 + .62, .5, .5); }
    for (let i = 0; i < L.length / 4; i++) { const q = D / 2 - 2.0 - PIT * (2 * i + 1); if (q - .3 < z + 1.6) break; for (const s of [-1, 1]) { put(b, 'bench', s * .36, 0, q, { ry: s * PI / 2, alt: () => 0 }); } b.solid(0, q, 1.0, 1.3); }
    // the book by the door, where everything is written down
    { const x = 1.75, q = D / 2 - 1.15; inside(b, x, 0, q, -.5, () => { b.geo('oak', lathe([[0, 0], [.20, 0], [.20, .03], [.07, .08], [.035, .30], [.045, .55], [.03, .80], [.06, .98], [0, .99]], 22), 0, 0, 0, { c: OK }); b.geo('oak', new THREE.BoxGeometry(.60, .032, .44), 0, 1.04, .02, { rx: .34, c: mul(OK, 1.15), uvs: [.3, .3] }); W2(b, 'oak', .60, .05, .028, 0, .985, .235, { c: mul(OK, 1.15), r: .008 }); const m = b.m.clone(); b.m.multiply(new THREE.Matrix4().makeTranslation(0, 1.062, .02)).multiply(new THREE.Matrix4().makeRotationX(.34)); b.nm.setFromMatrix4(b.m); Room.openBook(b, 0, 0, 0, .24, .33, 0); b.m.copy(m); b.nm.setFromMatrix4(m); }); b.solid(x, q, .5, .5); I.spot('h:book', x, 1.1, q, 'Give the museum an heirloom', 1.9); }
    const k = Math.min(5, Math.max(2, Math.round(D / 5))); for (let i = 0; i < k; i++) { const q = D / 2 - (i + .5) * D / k, y = 3.25; Room.lantern(b, 0, y, q, H + .5); I.lamp(0, y, q, 26, { day: .65, r: 11 }); }
    I.spot('out', 0, 1.3, D / 2 - .1, 'Go back into the museum', 2.0);
  },
  people(I) {
    const n = count(), r = RNG(S.day * 17 + n), L = I.cab.map((h, i) => h ? i : -1).filter(i => i >= 0).sort(() => r() - .5), late = (a, b) => { const h = S.hour % 24; return h >= a && h < b; }, H9 = [[9, 15], [11, 18.5], [13, 19], [10, 16], [15, 19]], SP = [GUESTS[1], GUESTS[10], CROWD[1], GUESTS[13], GUESTS[8]], A = ['behind', 'browse', 'clasp', 'fold', 'behind'];
    [1, 4, 10, 22, 45].forEach((k, i) => { if (n < k || i >= L.length) return; const s = sOf(L[i]), x = s * (W / 2 - 1.45), z = zOf(I, L[i]) + (r() - .5) * .9; I.who('v' + i, x, z, s * PI / 2, A[i], { mute: 1, busy: 1, lim: .5, spec: SP[i] || CROWD[i], when: () => late(...H9[i]) }); });
  },
  enter(I) { fill(I); }, tick(I, dt) { live(I); for (const m of I.dyn.children) if (m.userData.spin) m.rotation.y += dt * m.userData.spin; }
};
// The pieces are put into the cabinets one after the other, the nearest first
function fill(I) {
  const A = I.hw ||= { m: new Map(), todo: [], g: I.cab.map((h, i) => { const g = new THREE.Group(), j = new THREE.Group(); g.position.set(sOf(i) * W / 2, 0, zOf(I, i)); g.rotation.y = -sOf(i) * PI / 2; g.userData.j = j; g.add(j); I.scene.add(g); return g; }) }; const top = last(), want = new Set(given().map(k => k === top ? 'top:' + k : k));
  for (const [k, m] of A.m) if (!want.has(k)) { m.removeFromParent(); m.traverse(o => { if (o.isMesh && !o.geometry?.userData.keep) o.geometry?.dispose?.(); }); A.m.delete(k); } const p = I.w.pos; A.todo = [...want].filter(k => !A.m.has(k)).sort((a, b) => dist(I, a, p) - dist(I, b, p));
}
const dist = (I, k, p) => k.startsWith('top:') ? -1 : Math.abs(zOf(I, I.cab.indexOf(homeOf(k))) - p.z);
function place(I, k) {
  const A = I.hw, top = k.startsWith('top:'), id = top ? k.slice(4) : k; let m; try { const q = top ? 0 : layout(homeOf(id))[id]; m = thing(id, top ? 'top' : q.how, q.w); } catch (e) { console.warn('heirloom', id, e); m = new THREE.Group(); } A.m.set(k, m);
  if (top) { const o = new THREE.Group(); o.add(m); o.position.set(...I.top9); o.userData.spin = .3; I.dyn.add(o); A.m.set(k, o); return; } const i = I.cab.indexOf(homeOf(id)), q = layout(homeOf(id))[id]; if (i < 0) return; const g = A.g[i]; m.position.set(q.x, q.y + (q.how === 'wp' ? 0 : .008), q.z); if (q.how === 'wp') m.rotation.y = 0; (q.how === 'tb' ? g.userData.j : g).add(m);
}
function live(I) {
  const A = I.hw; if (!A) return; if (A.todo.length) { const t = performance.now(); do place(I, A.todo.shift()); while (A.todo.length && performance.now() - t < 7); }
  const z = I.w.pos.z, far = light() ? 7.5 : input.touch ? 9 : 12; A.g.forEach(g => { g.userData.j.visible = Math.abs(g.position.z - z) < far; g.visible = Math.abs(g.position.z - z) < far * 2; });
}
function again() { const I = G?.cur; if (I?.def?.id === 'heirwing') { if (I.sig9 !== sig()) I.old9 = 1; fill(I); } } // a new cabinet is there the next time that you come in
export const label = () => isOpen() ? 'Go into the heirloom wing' : 'A door that is locked';
export function door() {
  if (!isOpen()) return G.note('A locked door', ['You look through the keyhole. You can see two rows of tall glass cabinets, and all of them are empty.', 'A card hangs on the handle: “For things that nobody can make any more. If you ever find one of them, please come and see me! P. O.”']);
  const m = G.rooms.get('heirwing'); if (m && m.sig9 !== sig()) { m.free(); G.rooms.delete('heirwing'); } return G.toRoom('heirwing');
}
export function arrive() { if (!T().hseen) { T().hseen = 1; toast('Look into the book next to the door if you’d like to give the museum an heirloom.', 'good', 7000); } }
export function use(id) {
  if (id === 'h:book') return give(); if (id === 'h:free') return G.note('An empty cabinet', ['It’s lined with velvet, and somebody has cleaned the glass.', 'There’s a card in the middle: “Kept free for the next dungeon. P. O.”']);
  if (id === 'h:top') { const k = last(); return k ? look(homeOf(k), k) : G.note('An empty stand', ['It stands at the end of the hall, where everybody will see it first.', 'The card says: “For whatever came last. P. O.”']); } if (id.startsWith('h:')) return look(id.slice(2));
}

// ---------- what Miss Orme says about it, and what it brings ----------
export const fame = () => 1.5 * Math.min(1, count() / 120);
export const talk = back => { if (!isOpen()) return []; const n = count(), show = { t: 'Show her your heirlooms', note: mine().length ? `You have ${mine().length}` : '', fn: give };
  if (!T().htold) return [{ t: 'Ask what is behind the new door', fn: () => { T().htold = S.day; chain('philippa', ['You mean the new wing? I’ve been hoping that you’d ask me about it! The council has given me a whole hall for the things that come up out of the dungeons, and so far there’s nothing in it but glass and velvet.', 'You’ve found some of them, haven’t you? Nobody can make those any more. I’d like people to be able to see them, and the museum will pay you for every piece that you give it.', 'If you miss one of them later, you can have it back. That does cost more than what I’ll have paid you, because the money will have gone into the cabinets by then. So please think about it first!'], () => { G.save?.(); mine().length ? give() : null; }); } }];
  return [...(mine().length ? [show] : []), topic('philippa', 'Ask about the heirloom wing', n >= 40 ? 'I’ve had a letter from the museum in Sarn. They’d like to borrow three of the cabinets. I’ve written back that they’re very welcome to come here and look at them.' : n >= 12 ? 'An old lady stood in front of the armour for an hour yesterday. She told me that her grandfather used to talk about it, and that she’d never believed him.' : n ? 'People press their noses against the glass. I have to clean it twice a day now, and I don’t mind at all.' : 'It’s still empty. Sometimes I go in there in the evening with a cup of tea and try to imagine what it’s going to look like.', back)]; };

