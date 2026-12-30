// The wine cellar of Hollin House, under the kitchen: a long vault of brick with cradles for barrels along one side and shelves for bottles along the other.
// Only the room is in here. What it costs is in manor.js, what lies in it and how it ages is in winecellar.js.
import { THREE, RNG, PI, TAU, clamp, noise3 } from './core.js';
import { MATS, defMat, Builder } from './world.js';
import { light } from './tex.js';
import * as Room from './room.js';
import { put, candle } from './props.js';
import { shell, slabs, W2, rod, inside, mul, lathe, DARK, STONE } from './indoors.js';
import { MANOR, kit, fx } from './manorrooms.js';
import { waves } from './windowglass.js';
import { S } from './state.js';

const { slot, room, wheelLight, hookOnly, rubble, finished } = kit;
const CW = 8.8, CD = 4.9, X = CW / 2, Z = CD / 2, Y0 = 1.10, TOP = 2.78, R = Z * 1.015, BR = [1.04, .80, .66], OLD = [.42, .31, .23], OAKC = [.60, .41, .27];
export const own = { cask: null, def: null, list: () => null }; // winecellar.js fills this in
function mats() {
  if (!MATS.celbot) defMat('celbot', new THREE.MeshPhysicalMaterial({ color: 0xffffff, vertexColors: true, roughness: .16, metalness: 0, clearcoat: 1, clearcoatRoughness: .08, envMapIntensity: 1.1 }));
  if (!MATS.celwater) defMat('celwater', new THREE.MeshPhysicalMaterial({ color: 0x3b4a40, transparent: true, opacity: .66, roughness: .05, metalness: 0, normalMap: waves(), normalScale: new THREE.Vector2(.10, .10), envMapIntensity: 1.5, vertexColors: true }));
}
const arch = t => { const a = -PI / 2 + t * PI; return [Math.sin(a) * R, Y0 + Math.cos(a) * (TOP - Y0)]; }; // t from 0 (south) to 1 (north): z and height
const HOLE = (i, k) => k === 3 && i > 11 && i < 17 || k === 4 && i > 12 && i < 16 || k === 2 && i > 13 && i < 15; // where the vault has come down

// ---------- a shelf for bottles: slats that cross, and in every diamond there is room for nine ----------
const BW = 1.92, BH = 1.74, CELL = .42, DG = CELL * Math.SQRT2;
function bins(b, x, z, old) {
  inside(b, x, 0, z, PI, () => {
    const c = old ? mul(OLD, .8) : OAKC, D9 = .36; for (const s of [-1, 1]) W2(b, 'oak', .05, BH + .1, D9, s * (BW / 2 + .025), (BH + .1) / 2 + .06, D9 / 2, { c: mul(c, .85), r: .006 }); W2(b, 'oak', BW + .14, .05, D9 + .04, 0, BH + .14, D9 / 2, { c, r: .008 }); W2(b, 'oak', BW + .1, .06, D9, 0, .09, D9 / 2, { c: mul(c, .8), r: .006 });
    const y0 = .12, L = (q, s) => { // one slat, cut off at the frame. q: where it would cross the bottom
      const P = []; for (const [px, py] of [[-BW / 2, (-BW / 2 - q) * s], [BW / 2, (BW / 2 - q) * s], [q, 0], [q + BH * s, BH]]) if (px >= -BW / 2 - .001 && px <= BW / 2 + .001 && py >= -.001 && py <= BH + .001) P.push([px, py]); P.sort((a, e) => a[0] - e[0]); if (P.length < 2) return; const A = P[0], E = P[P.length - 1], l = Math.hypot(E[0] - A[0], E[1] - A[1]); if (l < .08) return; W2(b, 'oak', l, .016, D9 - .03, (A[0] + E[0]) / 2, y0 + (A[1] + E[1]) / 2, D9 / 2 + (s > 0 ? 0 : -.004), { c: mul(c, .92 + (Math.abs(q * 7) % 1) * .12), rz: s * PI / 4, r: .003 });
    }; if (!old) for (let i = -7; i <= 7; i++) { L(i * DG + DG / 2, 1); L(i * DG + DG / 2, -1); }
    b.solid(0, D9 / 2, BW + .1, D9);
  });
}
// The bottoms of all the diamonds that are whole, from below to the top
const DIAM = (() => { const o = []; for (let j = 0; j < 7; j++) for (let i = -4; i <= 4; i++) { const x = (i + (j % 2 ? 0 : .5)) * DG, y = j * DG / 2; if (Math.abs(x) + DG / 2 <= BW / 2 + .02 && y + DG <= BH + .02) o.push([x, y]); } return o; })();
const BOTTLE = () => lathe([[0, 0], [.036, 0], [.0405, .012], [.0405, .165], [.032, .195], [.0165, .222], [.0145, .272], [.0185, .276], [.0175, .292], [0, .292]], light() ? 10 : 16);
const BINX = [1.45, -.75], CASKS = []; for (let j = 0; j < 2; j++) for (let i = 0; i < 6; i++) CASKS.push([3.05 - i * .98, .47 + j * .74, -Z + .56]);

// What lies in here now. It is built again whenever something has changed
function stock(I) {
  const M = S.mn?.cel, key = JSON.stringify([M?.c?.map(c => [c.k, c.n, Math.floor(c.r)]), M?.b?.map(c => [c.k, c.n]), fx('crack'), fx('cshelf')]); if (I.celK === key) return; I.celK = key;
  if (I.cel9) { I.scene.remove(I.cel9); I.cel9.traverse(m => { if (m.isMesh || m.isInstancedMesh) { m.geometry.dispose(); if (m.userData.t) m.material.dispose(); } }); } const g = I.cel9 = new THREE.Group(), b = new Builder(24), r = RNG(27); I.scene.add(g);
  if (fx('crack') && own.cask) { let i = 0; for (const c of M?.c || []) for (let q = 0; q < c.n && i < CASKS.length; q++, i++) { const [x, y, z] = CASKS[i]; own.cask(b, x, y, z, .31, .74, mul(OAKC, .92 + r() * .3)); if (own.chalk) { const m = new THREE.Mesh(new THREE.PlaneGeometry(.36, .18), own.chalk(own.def(c.k).n, `${Math.floor(c.r)} ${Math.floor(c.r) === 1 ? 'day' : 'days'}`)); m.position.set(x, y + .06, z + .372); g.add(m); } } }
  if (fx('cshelf')) {
    const L = []; for (const c of M?.b || []) for (let q = 0; q < c.n; q++) L.push(c.k); const n = Math.min(L.length, DIAM.length * 9 * BINX.length); if (n) {
      const m = new THREE.InstancedMesh(BOTTLE(), MATS.celbot.m || MATS.celbot, n), o = new THREE.Object3D(), C = new THREE.Color(), rr = .0415, ord = []; for (let a = 0; a < 3; a++) for (let e = 0; e < 3; e++) ord.push([a, e]); ord.sort((p, q) => p[0] + p[1] - q[0] - q[1]); m.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(m.geometry.attributes.position.count * 3).fill(1), 3));
      for (let i = 0; i < n; i++) { const w = Math.floor(i / 9), [dx, dy] = DIAM[Math.floor(w / BINX.length)] , bx = BINX[w % BINX.length], [a, e] = ord[i % 9], u = rr + .009 + a * rr * 2.02, v = rr + .009 + e * rr * 2.02; o.position.set(bx - (dx + (u - v) * Math.SQRT1_2), .125 + dy + (u + v) * Math.SQRT1_2, Z - .035 - r() * .012); o.rotation.set(-PI / 2, r() * 6, 0); o.updateMatrix(); m.setMatrixAt(i, o.matrix); const cl = own.def?.(L[i])?.col || [.4, .1, .1]; m.setColorAt(i, C.setRGB(.03 + cl[0] * .10, .085 + cl[1] * .07, .03 + cl[2] * .04)); } g.add(m); m.castShadow = false; m.receiveShadow = true;
    }
  }
  const q = new THREE.Group(); b.build(q, {}); g.add(q);
}

const HL = { e: [{ x: 0, y: 0, w: 1.0, h: 2.02, door: 1, c: DARK }] };
export const CELLAR = MANOR.mcellar = room('mcellar', 'The wine cellar', {
  at: [3.3, 0, PI / 2], from: { mkitchen: [3.3, 0, PI / 2] }, sun: [2, 6, 3], step: 'stone', hemi: 1.05, hemiN: .95, sunK: 0, env: .95, mood: { exposure: 1.2, bloom: .1, vig: .6, sat: 1.05 },
  build(b, I) {
    mats(); const r = RNG(41), dry = fx('cdrain'), va = fx('cvault'), ck = fx('crack'), sh = fx('cshelf'), li = fx('clight'), bc = va ? BR : mul(BR, .74), w = CW, d = CD;
    shell(b, I, { w, d, h: TOP + .5, wall: 'brick', wc: bc, dc: va ? [.36, .27, .21] : [.3, .26, .22], holes: HL }); slabs(b, 'flag', -X, -Z, X, Z, 0, .55, dry ? [.62, .57, .50] : [.38, .36, .32], dry ? [.54, .50, .45] : [.32, .31, .28], { seed: 8, gap: .012 });
    // the vault, and the ribs of stone that carry it
    const n = 24, K = 8, P = [...Array(n + 1)].map((_, i) => arch(i / n)); for (let i = 0; i < n; i++) { const [z0, h0] = P[i], [z1, h1] = P[i + 1]; for (let k = 0; k < K; k++) { const x0 = -X + k * CW / K, x1 = x0 + CW / K, gone = !va && HOLE(i, k); if (gone) { b.quad('soil', [x1, h0 + .3, z0], [x1, h1 + .3, z1], [x0, h1 + .3, z1], [x0, h0 + .3, z0], { c: [.24, .19, .15] }); continue; } b.quad('brick', [x1, h0, z0], [x1, h1, z1], [x0, h1, z1], [x0, h0, z0], { c: mul(bc, .88 + .12 * noise3(i * .5, k * .9, 3)), uv: [k * 1.7, i * .62] }); } }
    if (!va) for (let i = 0; i < 26; i++) { const t = (12 + r() * 5) / n, [z, h] = arch(t), e = r() < .5 ? 0 : 1; b.box('brick', -X + (3 + e + (r() - .5) * .14) * CW / K, h - .02, z, .20, .09, .10, { ry: (r() - .5) * .5, rz: (r() - .5) * .4, c: mul(BR, .7 + r() * .3) }); }
    for (let k = 0; k < 5; k++) { const x = -X + .16 + k * (CW - .32) / 4, Q = P.map(([z, h]) => [x, h - .05, z * .985]); if (!va && (k === 2)) { const H = Q.length; for (const s of [Q.slice(0, 13), Q.slice(H - 6)]) rod(b, 'flag', s[0][1] < 1.3 ? [[x, 0, s[0][2]], ...s] : [...s, [x, 0, s[s.length - 1][2]]], .12, { n: 20, k: 6, c: mul([.72, .64, .56], .7) }); continue; } rod(b, 'flag', [[x, 0, Q[0][2]], ...Q, [x, 0, Q[Q.length - 1][2]]], .12, { n: 36, k: 6, c: mul([.74, .66, .57], va ? 1 : .72) }); }
    b.quad('black', [-X, TOP + .48, -Z], [X, TOP + .48, -Z], [X, TOP + .48, Z], [-X, TOP + .48, Z]);
    if (!va) { rubble(b, -.2, -.75, .85, 19, { no: 1 }); for (let i = 0; i < 34; i++) { const a = r() * TAU, q = Math.sqrt(r()) * .75, y = Math.max(0, (.62 - q) * .55) * r(); b.box('brick', -.25 + Math.cos(a) * q, y, -.8 + Math.sin(a) * q, .21, .075, .10, { ry: r() * 3, rz: (r() - .5) * .7, c: mul(BR, .62 + r() * .34) }); } b.solid(-.2, -.8, 1.2, 1.1); }
    // the water, until somebody has dug a drain
    if (!dry) { b.quad('celwater', [-X, .13, Z], [X, .13, Z], [X, .13, -Z], [-X, .13, -Z], { uv: [0, 0] }); for (const [x, z, ry, L] of [[1.7, .7, .4, 1.1], [-2.1, -.5, 2.1, .8], [-.9, 1.3, 1.2, .9], [2.6, -1.2, 2.6, .6]]) b.box('wood', x, .115, z, L, .03, .16, { ry, rz: .02, c: [.36, .29, .23] }); put(b, 'bucket', 2.9, .06, -.5, { rz: .1 }); }
    else { rod(b, 'iron', [[-X + .4, .012, .0], [X - 1.3, .012, .0]], .012, { n: 2, c: [.2, .2, .2] }); for (let i = 0; i < 3; i++) b.geo('iron', new THREE.TorusGeometry(.10, .014, 6, 20), -2 + i * 2, .012, 0, { rx: PI / 2, c: [.18, .18, .18] }); }
    // cradles for barrels along the north side
    if (ck) { const x0 = CASKS[5][0] - .5, x1 = CASKS[0][0] + .5, cx = (x0 + x1) / 2, L = x1 - x0, z = -Z + .56; for (let j = 0; j < 2; j++) for (const q of [-.24, .24]) W2(b, 'oak', L, .09, .10, cx, .115 + j * .74, z + q, { c: mul(OAKC, .85), r: .01 }); for (let i = 0; i < 4; i++) for (const q of [-.36, .36]) W2(b, 'oak', .10, 1.3, .10, x0 + .05 + i * (L - .1) / 3, .65, z + q, { c: mul(OAKC, .75), r: .01 }); W2(b, 'oak', L, .07, .08, cx, 1.30, z - .36, { c: mul(OAKC, .8), r: .01 }); /* small wedges, so that nothing rolls */ for (const [x, y] of CASKS) for (const s of [-1, 1]) W2(b, 'oak', .10, .07, .56, x + s * .24, y - .275, z, { c: mul(OAKC, 1.1), rz: s * .5, r: .006 }); b.solid(cx, z, L, .95); }
    else for (let i = 0; i < 5; i++) b.box('wood', 2.6 - i * 1.1, .03, -Z + .35 + (i % 2) * .16, 1.0, .05, .09, { ry: (i % 3 - 1) * .3, rz: i === 2 ? .34 : .02, c: [.34, .27, .21] });
    for (const x of BINX) if (sh) bins(b, x, Z - .01); else bins(b, x, Z - .01, 1);
    // the far end: a niche in the wall with a stone shelf and glasses on it
    inside(b, -X, 0, 0, PI / 2, () => { b.box('dress', 0, .92, .15, 1.7, .10, .30, { c: mul(STONE, va ? .74 : .55) }); for (const s of [-1, 1]) b.box('dress', s * .62, .55, .10, .16, .37, .20, { c: mul(STONE, va ? .74 : .55) }); if (li) { for (const [x, h] of [[-.62, .20], [.62, .15]]) candle(b, x, 1.02, .14, h); for (let i = 0; i < 4; i++) b.geo('glass', lathe([[0, 0], [.032, 0], [.034, .003], [.005, .008], [.004, .085], [.022, .10], [.036, .13], [.035, .165], [.030, .19]], 18), -.24 + i * .16, 1.02, .15, { c: [1, 1, 1] }); } b.solid(0, .15, 1.7, .3); });
    // light
    if (li) { wheelLight(b, I, 'clight', .55, 2.24, .0, TOP - .06, 12); I.lamp(-X + .5, 1.45, 0, 4.5, { f: 0, r: 5, day: 1 }); Room.lantern(b, 3.5, 1.95, 1.4, 2.2); I.lamp(3.5, 2.05, 1.2, 5, { f: 0, r: 5.5, day: 1 }); } else { hookOnly(b, .55, 2.45, .0, TOP - .06); Room.lantern(b, 3.15, 1.75, 1.2, 2.3); I.lamp(3.0, 1.8, 1.1, 13, { f: 0, r: 8, day: 1 }); if (va || dry) I.lamp(-1.6, 1.9, .2, 3.4, { f: 0, r: 6, day: 1 }); else I.lamp(-1.4, 1.5, .5, 7, { f: 0, r: 7, day: 1 }); }
    slot(I, 'cel1', 'table', -2.95, 0, .35, 0); slot(I, 'cel2', 'seat', -3.75, 0, .35, PI / 2); slot(I, 'cel3', 'seat', -2.1, 0, .35, -PI / 2); I.outer = null; I.celK = null;
    I.spot('out:mkitchen', X - .1, 1.2, 0, 'Up to the kitchen'); if (ck) I.spot('cel:c', .6, .9, -Z + .95, () => own.say?.('c') || 'The barrels', 2.3); if (sh) I.spot('cel:b', .35, 1.0, Z - .4, () => own.say?.('b') || 'The bottles', 2.2);
  },
  enter(I) { stock(I); }, tick(I, dt) { I.celT = (I.celT || 0) - dt; if (I.celT < 0) { I.celT = .5; stock(I); } const m = MATS.celwater; if (m && !fx('cdrain')) { const q = (m.m || m).normalMap; if (q?.offset) q.offset.x += dt * .004; } },
});
void clamp; void finished; void slot;
