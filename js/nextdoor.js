// The two houses to the west of the workshop, once they are yours: the ore hall and the counting room. They are built into the same scene as the workshop (workshop.js),
// behind a wide opening where the bed used to stand. nextN() in state.js says how many of them you own, and a workshop is built for that number (W.nx).
import { THREE, V3, PI, clamp, lerp, smooth, noise3 } from './core.js';
import { mat, light } from './tex.js';
import { MATS } from './world.js';
import * as Props from './props.js'; import * as Room from './room.js';
import { M, cyl } from './craft_smelt.js';
import { OreHeap } from './piles.js';
import { S, MK, METALS, GEMS, cap } from './state.js';

export const DOORX = -7.2, XE = -5.6, X1 = -12.2, X2 = -19, OPEN = [2.2, 3.75], INNER = [-.2, 1.4]; // where the halls end, the opening into the workshop, and the window over the wheel
export const west = n => n > 1 ? X2 : X1;
export const bedAt = n => n > 1 ? -14 : n ? -7.2 : 0; // how far the bed, the cat and the shelf over them move
const box = (x, y, z) => Props.rbox(x, y, z, Math.min(.007, x * .3, y * .3, z * .3), 1), add = (g, geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; g.add(q); return q; };
const oak = c => mat('oak', { vc: false, rep: [1.1, 1.1], color: c });
const TIM = [1.25, 1.05, .85], WALL = [.95, .9, .82], LOW = [.74, .69, .63];

// ---------- the shell ----------
// From a to c with the room on the left, and with openings [t0, t1, y0, y1], like seg() in workshop.js
function wall(b, a, c, cut) {
  const L = Math.hypot(c[0] - a[0], c[1] - a[1]), ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L, at = t => [a[0] + ux * t, a[1] + uz * t], Y = 3.1;
  const plaster = (t0, t1, y0, y1) => { const nu = Math.max(1, Math.round((t1 - t0) / .3)), nv = Math.max(1, Math.round((y1 - y0) / .3)); b.geo('plaster', Props.grid(nu, nv, (u, v) => { const t = lerp(t0, t1, u), [x, z] = at(t), y = lerp(y0, y1, v), e = Math.min(t, L - t), k = (.72 + .28 * smooth(0, .5, e)) * (.8 + .2 * smooth(0, .35, Y - y)) * (.94 + .12 * noise3(x * .9 + z * .8, y * .9, 7)); return [x, y, z, t, y, WALL.map(q => q * k)]; }, { exact: 1, flip: 1 }), 0, 0, 0, { uvs: [1 / 2.6, 1 / 2.6] }); };
  const put = (t0, t1, y0, y1) => { if (t1 - t0 < .01 || y1 - y0 < .01) return; const p = at(t0), q = at(t1); if (y0 < 1) { const h = Math.min(1, y1); b.quad('rubble', [p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], h, q[1]], [p[0], h, p[1]], { c: LOW, ao: y0 < .1 ? .5 : 1 }); } if (y0 < .05) b.box('beam', (p[0] + q[0]) / 2 - uz * .012, 0, (p[1] + q[1]) / 2 + ux * .012, Math.abs(ux) * (t1 - t0) + .026, .11, Math.abs(uz) * (t1 - t0) + .026, { c: [.62, .5, .4] }); if (y1 > 1) plaster(t0, t1, Math.max(1, y0), y1); };
  let p = 0; for (const [t0, t1, y0, y1] of cut) { put(p, t0, 0, Y); put(t0, t1, 0, y0); put(t0, t1, y1, Y); p = t1; } put(p, L, 0, Y);
}
const WIN = [[-9.6, 1, 1.6], [-16.3, 2, 1.3]], OUT = [[DOORX, 1, 'nextout'], [-14.75, 2, 'nextout2']]; // a window and a door to the street for each house: x, how many houses it takes, how wide or what it is called
export function shell(W, b, n) {
  const XW = west(n), wd = XE - XW, cx = (XE + XW) / 2, W2 = Room.W2;
  { // flagstones, worn where you walk: in by the opening, along the bins, and to the bed
    const path = [[-5.6, 2.95, -7.2, 2.6], [-7.2, 3.6, -7.2, -2.4], [-7.2, -2.45, XW + 1, -2.45], [-7.2, .6, XW + 1.4, .6], ...(n > 1 ? [[-13, 2.4, -17.6, 2.4], [-13.2, -2.45, -13.2, 2.4], [-18.2, -2, -18.2, 1.4]] : [])], far = (x, z, a) => { const ex = a[2] - a[0], ez = a[3] - a[1], t = clamp(((x - a[0]) * ex + (z - a[1]) * ez) / (ex * ex + ez * ez)); return Math.hypot(x - a[0] - ex * t, z - a[1] - ez * t); };
    b.geo('flag', Props.grid(Math.round(wd * 5), 40, (u, v) => { const x = lerp(XW, XE, u), z = (v - .5) * 8, e = Math.min(x - XW, XE - x, 4 - Math.abs(z)); let k = .46 + .5 * smooth(0, .7, e); k *= .8 + .36 * Math.exp(-((Math.min(...path.map(a => far(x, z, a))) / .5) ** 2)); k *= .92 + .18 * noise3(x * 1.1, z * 1.1, 5); return [x, 0, z, x, -z, [k * .74, k * .72, k * .70]]; }, { exact: 1 }), 0, 0, 0, { uvs: [1 / 1.6, 1 / 1.6] });
    b.quad('flag', [-5, .002, OPEN[1]], [-5, .002, OPEN[0]], [XE, .002, OPEN[0]], [XE, .002, OPEN[1]], { c: [.62, .6, .57] });
  }
  b.quad('wood', [XW, 3.1, -4], [XE, 3.1, -4], [XE, 3.1, 4], [XW, 3.1, 4], { c: [.42, .42, .4] }); b.box('black', cx, 3.16, 0, wd + .6, .1, 8.8); for (let i = 0; i < 6; i++) W2(b, 'beam', wd, .28, .2, cx, 3.0, -3.6 + i * 1.44, { c: TIM, r: .022 });
  const z0 = -4, S0 = WIN.filter(q => q[1] <= n).map(([x, , w]) => [XE - x - w / 2, XE - x + w / 2, .95, 2.2]).concat(OUT.filter(q => q[1] <= n).map(([x]) => [XE - x - .55, XE - x + .55, 0, 2.15])).sort((a, c) => a[0] - c[0]); wall(b, [XE, 4], [XW, 4], S0); wall(b, [XW, 4], [XW, z0], []); wall(b, [XW, z0], [XE, z0], []); wall(b, [XE, z0], [XE, 4], [[INNER[0] + 4, INNER[1] + 4, 1, 2.2], [OPEN[0] + 4, OPEN[1] + 4, 0, 2.25]]);
  for (const x of [XE - .07, XW + .07]) for (const z of [-3.93, 3.93]) W2(b, 'beam', .2, 2.9, .2, x, 1.45, z, { c: TIM, r: .018 });
  if (n > 1) { W2(b, 'beam', .3, .26, 8, X1, 2.75, 0, { c: TIM, r: .022 }); for (const z of [-3.86, -.02, 3.86]) { W2(b, 'beam', .26, 2.64, .26, X1, 1.32, z, { c: TIM, r: .02 }); W2(b, 'dress', .38, .16, .38, X1, .08, z, { c: [.8, .76, .7], r: .02 }); } for (const [z, q] of [[-.02, 1], [-.02, -1], [-3.86, 1], [3.86, -1]]) W2(b, 'beam', .12, .7, .11, X1, 2.38, z + q * .3, { c: TIM, r: .014, rx: q * .8 }); }
  else W2(b, 'beam', .24, .2, 8, cx, 2.79, 0, { c: TIM, r: .022 });
  // the opening: two posts and a heavy lintel, as deep as both walls
  for (const z of OPEN) W2(b, 'beam', .72, 2.3, .14, -5.3, 1.15, z + (z > 3 ? .03 : -.03), { c: TIM, r: .016 }); W2(b, 'beam', .74, .2, OPEN[1] - OPEN[0] + .5, -5.3, 2.33, (OPEN[0] + OPEN[1]) / 2, { c: TIM, r: .018 });
  // the window over the wheel looks in here now
  { const [a, c] = INNER, m = (a + c) / 2, w = c - a; W2(b, 'beam', .42, .07, w + .2, XE + .13, .985, m, { c: TIM, r: .012 }); W2(b, 'beam', .42, .1, w + .24, XE + .13, 2.25, m, { c: TIM, r: .012 }); for (const z of [a, c]) W2(b, 'beam', .42, 1.24, .08, XE + .13, 1.6, z, { c: TIM, r: .012 }); }
  // the street side: a door of its own, and a window for each house
  for (const [x, k, id] of OUT) if (k <= n) { b.at(x, 0, 4.06, 0); Room.door(b); b.at(0, 0, 0, 0); Room.rug(b, x, 3.5, .95, .55, { ry: -.03 }); W.spot(id, x, 1.3, 3.95, 2.2, 'Go out to Tinker\u2019s Lane'); }
  for (const [x, k, w] of WIN) if (k <= n) { b.at(x, 0, 4.12, 0); Room.window_(b, w, .95, 2.2); b.at(0, 0, 0, 0); const p = add(W.scene, new THREE.PlaneGeometry(w + .1, 1.35), W.pane, x, 1.57, 4.34, 0, PI); p.castShadow = p.receiveShadow = false; }
  { const q = add(W.scene, new THREE.BoxGeometry(wd + 1, 1.3, .22), new THREE.MeshStandardMaterial({ color: 0, shadowSide: THREE.FrontSide }), cx, .28, 4.24); void q; }
  // what goes down the mine with you hangs on the wall between the two houses
  { const Z = -2.0, x = XE - .02, put = Props.put; W2(b, 'oak', .035, .12, 1.9, x, 1.78, Z, { c: [.8, .78, .74] }); for (let i = 0; i < 6; i++) W2(b, 'iron', .1, .018, .018, x - .06, 1.79, Z - .8 + i * .32, {}); put(b, 'pick', x - .1, .62, Z - .48, { rx: .02 }); Room.rope(b, x - .09, 1.56, Z + .16, .16, 4, { rz: PI / 2 }); put(b, 'crate', x - .3, 0, Z - .55, { ry: PI / 2, s: .98 }); put(b, 'bucket', x - .24, 0, Z + .24, { ry: 1.1 }); put(b, 'crate', x - .3, 0, Z + .78, { ry: PI / 2 + .06, s: .9 }); Room.basket(b, x - .3, .345, Z - .6, .15, .17, { sz: .8 }); }
  if (known() <= (n > 1 ? 22 : 20)) put_barrels(b); /* two bins stand there as soon as they are needed */
}
const met = k => ['cu', 'ag', 'au', 'pt'].includes(k) || S.seen['m_' + k] || S.ore[k] > 0, known = () => MK.filter(met).length;
const put_barrels = b => { Props.put(b, 'barrel', -8.36, 0, 3.6, { ry: .4, s: .92, c: [.95, .95, .95] }); Props.put(b, 'barrel', -9.02, 0, 3.64, { ry: 1.4, s: .84, c: [.9, .9, .9] }); };
// What you can't walk through. The first two take the place of the workshop's west wall
export function blocks(n) {
  const L = [], sol = (x0, x1, z0, z1) => L.push({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, hx: (x1 - x0) / 2, hz: (z1 - z0) / 2, y0: -9, y1: 9 }), XW = west(n); sol(-5.66, -4.98, -7, OPEN[0] + .04); sol(-5.66, -4.98, OPEN[1] - .04, 7); sol(XW - 1, XE, 4, 5); sol(XW - 1, XE, -5, -4); sol(XW - 1, XW, -5, 5); if (known() <= (n > 1 ? 22 : 20)) sol(-9.36, -8.02, 3.26, 4); sol(-6.2, XE, -3.05, -.8); if (n > 1) for (const z of [-3.86, -.02, 3.86]) sol(X1 - .16, X1 + .16, z - .16, z + .16); return L;
}
export function lamps(W, n) { W.lamp(-8.9, 2.3, .7, 17); if (n > 1) W.lamp(-15.6, 2.3, -.72, 19); }

// ---------- name plates ----------
// One picture for all of them: L is a list of [text, x, y, z, ry, width]
function plates(g, L, hgt = .062) {
  if (!L.length) return; const rows = L.length, c = document.createElement('canvas'), H = 40; c.width = 256; c.height = Math.min(4096, rows * H); const x = c.getContext('2d'); x.textAlign = 'center'; x.textBaseline = 'middle'; const pos = [], uv = [], nor = [], idx = [];
  L.forEach(([t, px, py, pz, ry, w], i) => { const y0 = i * H, gr = x.createLinearGradient(0, y0, 0, y0 + H); gr.addColorStop(0, '#d9b566'); gr.addColorStop(.5, '#b98f3f'); gr.addColorStop(1, '#8d6a2a'); x.fillStyle = gr; x.fillRect(0, y0, 256, H); x.strokeStyle = 'rgba(60,38,10,.7)'; x.lineWidth = 2; x.strokeRect(4, y0 + 4, 248, H - 8); x.fillStyle = '#2a1a08'; let f = 25; do { x.font = `600 ${f}px Alegreya, Georgia, serif`; } while (x.measureText(t).width > 232 && --f > 12); x.fillText(t, 128, y0 + H / 2 + 1); const cx = Math.cos(ry), sz = -Math.sin(ry), k = pos.length / 3; for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { pos.push(px + cx * u * w / 2, py + v * hgt / 2, pz + sz * u * w / 2); nor.push(Math.sin(ry), 0, Math.cos(ry)); uv.push((u + 1) / 2, 1 - (y0 + (v < 0 ? H - .5 : .5)) / c.height); } idx.push(k, k + 1, k + 2, k, k + 2, k + 3); });
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; const q = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: t, metalness: .55, roughness: .42 })); q.receiveShadow = true; g.add(q);
}

// ---------- the ore hall ----------
// Where the bins stand: eight along the north wall, twelve back to back in the middle, two more by the street once the bed has moved on, and two where the barrels were. [x, z, which way they face]
const BINS = n => [...Array(8)].map((_, i) => [-6.17 - i * .735, -3.6, 1]).concat([...Array(6)].map((_, i) => [-8.1 - i * .735, -.80, 1]), [...Array(6)].map((_, i) => [-8.1 - i * .735, -1.50, -1]), n > 1 ? [[-10.86, 3.6, -1], [-11.6, 3.6, -1]] : [], [[-8.38, 3.6, -1], [-9.12, 3.6, -1]]);
export function ore(W, g, sol) {
  const b = W.sb, n = W.nx, o = Math.max(2, S.st.ore), h = o > 2 ? .62 : .5, up = h - .34, B = BINS(n), L = []; W.ores = {}; let i = 0;
  for (const k of MK) { const at = met(k) && i < B.length ? B[i++] : null; if (!at) { W.ores[k] = { set() { } }; continue; } const [x, z, s] = at, c = METALS[k].c.map(v => v * 1.5); b.at(x, 0, z, s > 0 ? 0 : PI); Room.bin(b, 0, 0, h, .69, .64, up, c); b.at(0, 0, 0, 0); W.ores[k] = new OreHeap(g, k, x, up, z, { box: true, full: Math.max(700, cap('ore') / 10), r: .6, w: .293 }); L.push([METALS[k].name, x, h - .125, z + s * .343, s > 0 ? 0 : PI, .30]); sol(x, z, .75, .7); }
  plates(g, L); /* only where a bin really stands: the rest of the floor stays free until there are more metals */ [[-7.4, -3.4], [-10, -3.4], [-8.9, -.7], [-10.9, -.7], [-8.9, -1.6], [-10.9, -1.6], ...(i > (n > 1 ? 20 : 18) ? [[n > 1 ? -10.2 : -8.75, 3.35]] : [])].forEach(([x, z], j) => W.spot(`v${j}:ore`, x, .5, z, 2.1, 'Look over the ore'));
  if (S.st.ore > 4) { const ir = M.iron(), y = 2.24, z = -3.82; add(g, cyl(.085, .085, 5.9, 20), ir, -8.75, y, z, 0, 0, PI / 2); add(g, cyl(.1, .1, 3.1 - y, 20), ir, -5.86, (3.1 + y) / 2, z); add(g, new THREE.SphereGeometry(.115, 20, 14), ir, -5.86, y, z); for (let q = 0; q < 8; q++) { const x = -6.17 - q * .735; add(g, cyl(.06, .085, .62, 16), ir, x, y - .3, z + .1, -.32); add(g, cyl(.1, .1, .05, 20), M.brass(), x, y, z, 0, 0, PI / 2); } }
}

// ---------- the counting room ----------
// Places for bars on four bays of shelves along the north wall, for BarStack. The bars come sorted by metal, so each metal lies together.
export function barRack(W, g, sol) {
  W.rackG = null; const P = [], plank = oak(0xd6d8d4), n = 7, bw = 1.5, x0 = -12.62; for (let q = 0; q < 4; q++) { const X = x0 - bw / 2 - q * bw; for (let i = 0; i < n; i++) { const y = .16 + i * .30; add(g, box(bw - .05, .03, .44), plank, X, y, -3.72); for (let l = 0; l < 3; l++) for (let r = 0; r < 2; r++) for (let j = 0; j < 13; j++) P.push({ x: X + .63 - j * .105, y: y + .015 + l * .0365, z: -3.60 - r * .19, ry: PI / 2, o: i }); } } for (let q = 0; q <= 4; q++) add(g, box(.05, 2.16, .44), plank, x0 - q * bw, 1.08, -3.72); add(g, box(4 * bw + .06, .04, .46), plank, x0 - 2 * bw, 2.17, -3.72); sol(x0 - 2 * bw, -3.74, 4 * bw + .1, .5); W.spot('v1:bars', x0 - bw, 1, -3.5, 2.3, 'Count the bars'); W.spot('v2:bars', x0 - bw * 3, 1, -3.5, 2.3, 'Count the bars'); return P;
}
// The cabinet: one drawer for each kind of stone, with a stone of that kind in the front of it if you have any
export function cabinet(W, g, sol) {
  const b = W.sb, K = Object.keys(GEMS).sort((a, c) => (GEMS[a].tier - GEMS[c].tier) || GEMS[a].price - GEMS[c].price), R = 8, C = Math.ceil(K.length / R), dw = .30, dh = .185, wd = C * dw, x = X2, zc = -1.15, y0 = .24, H = R * dh; Room.W2(b, 'oak', .36, H + .2, wd + .1, x + .18, y0 + H / 2, zc, { c: [.55, .56, .54] }); Room.W2(b, 'oak', .42, .04, wd + .2, x + .21, y0 + H + .12, zc, { c: [.75, .76, .72] }); Room.W2(b, 'oak', .4, .12, wd + .14, x + .2, .06, zc, { c: [.45, .46, .44] }); sol(x + .2, zc, .46, wd + .2);
  W.drw = []; const L = []; K.forEach((k, i) => { const c = i % C, r = Math.floor(i / C), z = zc + wd / 2 - (c + .5) * dw, y = y0 + H - (r + .5) * dh; Room.drawer(b, x + .365, y, z, dw - .014, dh - .014, PI / 2, { c: [.86, .88, .85] }); W.drw.push({ k, p: V3(x + .394, y + .043, z) }); L.push([GEMS[k].name, x + .3895, y - .052, z, PI / 2, .21]); }); plates(g, L, .034);
  const I = W.drI = new THREE.InstancedMesh(new THREE.OctahedronGeometry(.016, light() ? 0 : 1), new THREE.MeshStandardMaterial({ roughness: .06, metalness: .15, envMapIntensity: 2.6 }), K.length); I.instanceMatrix.setUsage(THREE.DynamicDrawUsage); I.castShadow = false; g.add(I); K.forEach((k, i) => I.setColorAt(i, new THREE.Color(GEMS[k].css || '#ffffff').multiplyScalar(1.35))); drawers(W); W.spot('v1:gems', x + .4, 1.1, zc, 2.3, 'Look over the stones');
}
// The bars by metal, the dearest first. Every metal begins on a shelf of its own, with its name on the edge, for as long as there are enough shelves; what has nothing much of one metal in it goes with the mixes.
const PER = 78, SHELVES = 28, topOf = c => Object.entries(c).reduce((a, q) => q[1] > a[1] ? q : a, ['cu', 0]);
export function byMetal(W, L) {
  const m = new Map(L.map(q => { const [k, f] = topOf(q.comp); return [q, f < .8 ? ['', topOf(q.comp)[0], f] : [k, k, f]]; })), v = q => { const [a, k, f] = m.get(q); return (a ? 1e6 : 0) + METALS[k].price * 100 + MK.indexOf(k) + f; }; L.sort((a, c) => v(c) - v(a)); const G = []; for (const q of L) { const k = m.get(q)[0]; if (G.length && G[G.length - 1].k === k) G[G.length - 1].n++; else G.push({ k, n: 1 }); }
  const own = G.reduce((a, q) => a + Math.ceil(q.n / PER), 0) <= SHELVES, T = []; W.rackAt = []; let i = 0, p = 0; const bay = q => [-12.62 - .75 - Math.floor(q / 7) * 1.5, .16 + (6 - q % 7) * .30], down = r => { const q = Math.floor(r / PER); return q >= SHELVES ? r : (Math.floor(q / 7) * 7 + 6 - q % 7) * PER + r % PER; };
  for (const q of G) { if (own) p = Math.ceil(p / PER) * PER; let last = -1; for (let j = 0; j < q.n; j++, i++, p++) { W.rackAt[i] = down(p); const h = Math.floor(p / PER); if (h !== last && h < SHELVES && (own || !T.some(t => t.h === h))) { const [x, y] = bay(h); T.push(Object.assign([q.k ? METALS[q.k].name : 'Mixes', x, y - .004, -3.496, 0, .27], { h })); } last = h; } }
  if (W.rackG) { W.rackG.removeFromParent(); W.rackG.traverse(o => { o.geometry?.dispose(); o.material?.map?.dispose(); o.material?.dispose(); }); } W.rackG = new THREE.Group(); plates(W.rackG, T, .042); W.stG.add(W.rackG);
}
export function drawers(W) { if (!W.drI) return; const have = {}, m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = V3(); for (const e of S.stones) have[e.gem] = 1; for (const e of S.rough) have[e.gem] = 1; W.drw.forEach((d, i) => W.drI.setMatrixAt(i, m.compose(d.p, q, s.setScalar(have[d.k] ? 1 : .0001)))); W.drI.instanceMatrix.needsUpdate = true; }
// Two long tables: trays on the first, and more of them on half of the second, next to a place to sit and count
export function tables(W, g, sol, tray, tc, tr) {
  const top = oak(0xc4c6c2), dark = oak(0x8a8c88); for (const z of [-1.35, .55]) { const X = -15.5; add(g, box(3.3, .05, .8), top, X, .775, z); for (const x of [-1.55, 0, 1.55]) for (const q of [-.32, .32]) add(g, box(.08, .75, .08), dark, X + x, .375, z + q); for (let i = 0; i < 8; i++) { const x = X - 1.4 + i * .4; if (z > 0 && i > 3) continue; tray(tc, x, z - .18); tray(tr, x, z + .18); } sol(X, z, 3.35, .85); W.spot(z > 0 ? 'v2:gems' : 'v3:gems', X, .9, z, 2.1, 'Look over the stones'); }
}
export function desk(W, g, sol) {
  const b = W.sb, X = -14.6, Z = .55; Room.openBook(b, X, .8, Z + .14, .16, .24, .05); Room.inkwell(b, X + .34, .8, Z + .16); Room.scales(b, X - .42, .8, Z - .12, PI, .9); Props.put(b, 'stool2', X, 0, Z + .82, { s: 1.75, ry: .3 }); sol(X, Z + .82, .36, .36); Props.mug(b, X + .46, .8, Z - .2, [.46, .4, .34], { ry: 2 }); Room.rug(b, -15.5, .5, 4.1, 2.3, { ry: .01 });
  Props.put(b, 'picture', -18.97, 2.36, -1.15, { ry: PI / 2, s: .8 }); Props.put(b, 'crate', -18.62, 0, 1.15, { ry: PI / 2 + .1, s: .98 }); Room.cloth(b, -18.9, 1.5, 1.35, .3, .5, PI / 2, [.5, .24, .18], { edge: -.22, seed: 5 });
}
// With the ore gone, and later the bars, there is room by the hearth for a table to eat at and somewhere for visitors to sit
export function cosy(W, sol) {
  const b = W.sb; Room.table(b, -.32, -3.42, 1.5, .72, .76, { turn: 1, leg: .07, c: [.86, .88, .85] }); sol(-.32, -3.42, 1.5, .74); Props.put(b, 'jug', .12, .76, -3.55, { s: .8, ry: .6 }); Props.put(b, 'bowl', -.36, .76, -3.36, { s: 1.4 }); Props.put(b, 'bread', -.72, .81, -3.5, { s: .62, ry: .9 }); Props.mug(b, .16, .76, -3.24, [.46, .4, .34], { ry: 1 }); Props.put(b, 'stool', -.75, 0, -2.78, { ry: .5, s: 1.15 }); Props.put(b, 'stool', .14, 0, -2.8, { ry: 2.1, s: 1.15 }); sol(-.75, -2.78, .3, .3); sol(.14, -2.8, .3, .3);
  if (W.nx > 1) { Room.W2(b, 'oak', 1.25, .06, .42, 2.0, .46, -3.66, { c: [.72, .72, .68] }); Room.W2(b, 'oak', 1.25, .5, .045, 2.0, .78, -3.88, { c: [.66, .66, .62] }); for (const q of [-.56, .56]) for (const z of [-3.5, -3.84]) Room.W2(b, 'oak', .07, z < -3.6 ? .9 : .46, .07, 2.0 + q, z < -3.6 ? .45 : .23, z, { c: [.6, .6, .56] }); for (const [q, c] of [[-.32, [.5, .16, .12]], [.3, [.16, .3, .26]]]) b.geo('dress', Props.rbox(.5, .09, .36, .04, 2), 2.0 + q, .535, -3.64, { c, uvs: [.5, .5] }); Props.put(b, 'picture', 2.0, 1.72, -3.97, { s: .9 }); sol(2.0, -3.68, 1.3, .48); }
}
// Shelves for finished pieces against the south wall, between the post and the window
export function pieces(W, g, sol, P) {
  const plank = oak(0xd6d8d4), cw = 1.7, X = -13.2, Z = 3.76; for (let k = 0; k < 5; k++) { add(g, box(cw, .025, .36), plank, X, .42 + k * .40, Z); for (let i = 0; i < 16; i++) P.push({ x: X - .73 + (i % 8) * .195 + (i > 7 ? .09 : 0), y: .435 + k * .40, z: Z + (i > 7 ? .08 : -.08), ry: PI }); } for (const x of [-cw / 2, 0, cw / 2]) add(g, box(.03, 2.1, .38), plank, X + x, 1.05, Z); add(g, box(cw + .06, .03, .4), plank, X, 2.1, Z); sol(X, Z + .02, cw + .1, .46); W.spot('v1:pieces', X, 1.2, Z - .2, 2.1, 'Look over your finished pieces');
}
