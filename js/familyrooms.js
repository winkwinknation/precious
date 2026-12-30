// The two rooms at the end of the gallery in Hollin House: the large bedroom for two people, and the child's room behind it.
// Like every room of the house they come in two states for each repair, broken and mended. The rules are in manor.js, who lives here in family.js.
import { THREE, RNG, PI, TAU, clamp, lerp, smooth } from './core.js';
import { MATS, defMat, Builder } from './world.js';
import * as Room from './room.js';
import * as Sale from './saleroom.js';
import { shell, boards, dado, W2, rod, inside, mul, lathe, canvas, tex, framedPic, DARK, STONE } from './indoors.js';
import { MANOR, kit, fx, made } from './manorrooms.js';
import { S } from './state.js'; import { glaze } from './manorwin.js';

const { oldFloor, panes, worn, corners, litter, rubble, sheeted, hearth, slot, room, panels, battens, wheelLight, hookOnly, stain, GREY, ASH, HOL, LIGHTW } = kit;
const WAL = [.52, .37, .28], ROSE = [.7, .36, .34];

// ---------- the large bedroom ----------
const SUI = { e: [{ x: 1.9, y: 0, w: 1.05, h: 2.15, door: 1, c: DARK }], s: [{ x: 2.6, y: 0, w: 1.05, h: 2.15, door: 1, c: DARK }], n: [-3.0, 3.0].map(x => ({ x, y: .8, w: 1.2, h: 2.15, c: [.93, .92, .88], m: 'enamel' })), w: [{ x: 0, y: .16, w: 1.75, h: 2.65, c: [.93, .92, .88], m: 'enamel' }] };
// The place for the bed: two posts against the wall with a beam on top, and cloth behind it
function alcove(b, ok) {
  if (!ok) { for (const s of [-1, 1]) b.box('wood', s * 1.72, 0, .03, .1, 2.5, .06, { c: mul(ASH, .7) }); b.box('brick', 0, 0, .004, 3.2, 2.4, .006, { c: [.6, .52, .44], no: 'nb' }); stain(b, .4, 1.7, .9, .5); return; }
  for (const s of [-1, 1]) { const x = s * 1.78; W2(b, 'oak', .24, 2.62, .16, x, 1.31, .08, { c: WAL, r: .02 }); W2(b, 'oak', .3, .22, .22, x, .11, .11, { c: mul(WAL, .9), r: .02 }); W2(b, 'oak', .3, .1, .22, x, 2.6, .11, { c: mul(WAL, 1.1), r: .02 }); W2(b, 'oak', .1, 2.1, .02, x, 1.34, .168, { c: mul(WAL, 1.16), r: .008 }); }
  W2(b, 'oak', 4.0, .26, .24, 0, 2.78, .12, { c: WAL, r: .02 }); W2(b, 'oak', 4.12, .07, .32, 0, 2.93, .16, { c: mul(WAL, 1.14), r: .02 }); b.geo('gilt', new THREE.TorusGeometry(.1, .014, 10, 32), 0, 2.78, .245); b.geo('gilt', new THREE.SphereGeometry(.035, 16, 10), 0, 2.78, .245);
  b.quad('damask', [-1.66, .1, .012], [1.66, .1, .012], [1.66, 2.65, .012], [-1.66, 2.65, .012], { c: mul(ROSE, .8) }); for (const s of [-1, 1]) Sale.drape?.(b, s * 1.42, .05, .42, .1, 2.6, s, 5 + s);
}
const MS2 = room('msuite', 'The large bedroom', {
  at: [3.4, 1.9, PI / 2], from: { mgallery: [3.4, 1.9, PI / 2], mnurs: [-2.6, 2.5, 0], bed: [1.55, -1.1, -2.4] }, sun: [-9, 7, 3],
  build(b, I) {
    friezeMat(); const w = 8.4, d = 6.6, h = 3.7, fl = fx('sfloor'), wl = fx('swall'), gr = fx('sgrate'), wn = fx('swin'), lm = fx('slamp'), gl = wn && fx('glass');
    shell(b, I, { w, d, h, wall: wl ? 'damask' : 'plaster', wc: wl ? ROSE : [.7, .64, .57], corn: 1, cm: 'dress', cc: wl ? LIGHTW : [.7, .66, .6], dc: wl ? WAL : GREY, holes: glaze(I, 'msuite', w, d, SUI, gl) });
    if (fl) boards(b, 'oak', -4.2, -3.3, 4.2, 3.3, 0, [.66, .47, .35], { w: .16, seed: 41 }); else oldFloor(b, w, d, [[-1.2, .3, .7, .5], [2.2, -2.2, .5, .42]], { seed: 41 });
    if (wl) panels(b, w, d, 1.05, WAL, SUI); else { for (const [k, L, x, z, ry] of [['n', w, 0, -d / 2, 0], ['s', w, 0, d / 2, PI], ['w', d, -w / 2, 0, PI / 2], ['e', d, w / 2, 0, -PI / 2]]) inside(b, x, 0, z, ry, () => battens(b, L, 1.0, SUI[k])); worn(b, w, d, [['e', -1.2, 2.1, .5], ['s', .6, 2.5, .4], ['w', 2.2, 2.0, .44]]); corners(b, w, d, h); litter(b, w, d, 43, 44); sheeted(b, 3.2, -1.2, 0, 1.0, 1.1, .8, 1); rubble(b, -3.2, -2.4, .5, 44); }
    panes(b, w, d, SUI, gl, 21); const cc = wl ? [.97, .94, .88] : [.66, .6, .52]; b.quad('plaster', [-4.2, h, -3.3], [4.2, h, -3.3], [4.2, h, 3.3], [-4.2, h, 3.3], { c: cc });
    if (wl) { /* a ceiling with a round moulding, and four corners */ b.geo('dress', new THREE.TorusGeometry(1.35, .045, 10, 72), 0, h - .012, 0, { rx: PI / 2, c: LIGHTW }); b.geo('dress', new THREE.TorusGeometry(1.12, .02, 8, 72), 0, h - .008, 0, { rx: PI / 2, c: LIGHTW }); b.geo('dress', lathe([[0, 0], [.05, .004], [.1, .03], [.2, .045], [.3, .06], [.34, .075], [0, .08]], 36), 0, h - .075, 0, { c: LIGHTW }); for (const [x, z, sx, sz] of [[0, -2.55, 6.6, .07], [0, 2.55, 6.6, .07], [-3.45, 0, .07, 5.0], [3.45, 0, .07, 5.0]]) W2(b, 'dress', sx, .05, sz, x, h - .02, z, { c: LIGHTW, r: .02 }); }
    inside(b, 0, 0, -3.3, 0, () => alcove(b, wl));
    inside(b, .9, 0, 3.3, PI, () => { hearth(b, I, 'sgrate', { w: 1.9, h: 1.15, d: .45, m: 'marble', c: gr ? STONE : [.66, .62, .56], top: h, beam: 0, k: 12 }); if (wl) framedPic(b, 'art1', 0, 2.35, 1.1, .8, { f: .09 }); });
    if (gr) for (const s of [-1, 1]) made(b, I, 'sgrate', 'candlestick', [.9 + s * .72, 1.45, 3.06], .11, { ry: PI, i: s > 0 ? 1 : 0 });
    if (gl && wl) { inside(b, -4.2, 0, 0, PI / 2, () => { for (const s of [-1, 1]) Sale.drape?.(b, s * 1.16, .05, .55, .1, 3.0, s, 9 + s); W2(b, 'oak', 3.0, .12, .16, 0, 3.08, .1, { c: WAL, r: .02 }); }); for (const x of [-3.0, 3.0]) inside(b, x, 0, -3.3, 0, () => { Sale.drape?.(b, x < 0 ? -.78 : .78, .05, .42, .1, 3.0, x < 0 ? -1 : 1, 11); }); }
    if (wn) made(b, I, 'swin', 'hknob', [4.155, 1.05, 1.9 - .41], .035, { ry: -PI / 2 });
    if (fl && wl) { Room.rug(b, 0, -.9, 3.9, 2.7); Room.rug(b, .9, 1.95, 2.6, 1.3); }
    if (lm) wheelLight(b, I, 'slamp', 0, 2.45, .3, h - .08, 15); else { hookOnly(b, 0, h - .1, .3, h); I.lamp(0, 2.5, .3, 6, { f: 0, day: .4, r: 9 }); Room.lantern(b, 2.6, 1.0, 2.7, 1.0); }
    slot(I, 'sui1', 'bigbed', 0, 0, -3.22, 0, { wall: 1 }); slot(I, 'sui2', 'side', -1.36, 0, -3.12, 0, { wall: 1 }); slot(I, 'sui3', 'side', 1.36, 0, -3.12, 0, { wall: 1 }); slot(I, 'sui4', 'tall', 4.12, 0, -.95, -PI / 2, { wall: 1 }); slot(I, 'sui5', 'chest', 0, 0, -.55, 0); slot(I, 'sui6', 'seat', -.35, 0, 1.75, .62); slot(I, 'sui7', 'seat', 2.15, 0, 1.75, -.62); slot(I, 'sui8', 'top', .52, 1.44, 2.98, PI); slot(I, 'sui9', 'top', 1.28, 1.44, 2.98, PI); slot(I, 'sui10', 'wall', 4.2, 1.75, .6, -PI / 2);
    I.spot('out:mgallery', 4.05, 1.3, 1.9, 'Back to the gallery'); I.spot('to:mnurs', -2.6, 1.3, 3.15, () => S.mn?.done?.mnurs ? 'Go into the child\u2019s room' : 'Go into the small room next door');
  },
});

// ---------- the child's room ----------
const SKYB = [.5, .74, .92], WHITE = [.93, .92, .88], TOY = [[.86, .3, .24], [.94, .74, .3], [.32, .56, .7], [.42, .64, .4], [.9, .86, .78]];
const NUR = { n: [{ x: 1.9, y: 0, w: 1.05, h: 2.15, door: 1, c: WHITE, m: 'enamel' }], s: [{ x: 0, y: .85, w: 1.4, h: 1.6, c: WHITE, m: 'enamel' }], w: [{ x: 0, y: .85, w: 1.2, h: 1.6, c: WHITE, m: 'enamel' }] };
// Fresh paint once the window has been mended, and flakes before that
for (const [H, k] of [[SUI, 'swin'], [NUR, 'nwin']]) for (const w in H) for (const q of H[w]) if (q.m === 'enamel') Object.defineProperty(q, 'm', { enumerable: true, get: () => fx(k) ? 'enamel' : 'painted' });
// Animals that walk round the room under the ceiling, cut out with a stencil
function friezeMat() {
  if (!MATS.enamel) defMat('enamel', new THREE.MeshStandardMaterial({ roughness: .46, vertexColors: true })); if (MATS.nfrieze) return; const [c, x] = canvas(1536, 160); x.fillStyle = '#f3ead6'; x.fillRect(0, 0, 1536, 160); x.fillStyle = '#6e8f86'; x.fillRect(0, 0, 1536, 5); x.fillRect(0, 155, 1536, 5); const el = (X, Y, a, b, r = 0) => { x.beginPath(); x.ellipse(X, Y, a, b, r, 0, TAU); x.fill(); }, tri = (...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.closePath(); x.fill(); }, leg = (X, Y, w, h) => { x.beginPath(); x.roundRect(X - w / 2, Y, w, h, w * .4); x.fill(); };
  x.fillStyle = '#8aa79a'; for (let i = 0; i < 13; i++) { const X = 30 + i * 121, k = .8 + (i * 37 % 10) / 22; tri(X, 150 - 96 * k, X - 26 * k, 150, X + 26 * k, 150); tri(X, 150 - 116 * k, X - 17 * k, 150 - 44 * k, X + 17 * k, 150 - 44 * k); }
  x.fillStyle = '#7fa06a'; x.beginPath(); x.moveTo(0, 160); for (let i = 0; i <= 64; i++) x.lineTo(i * 24, 146 - 5 * Math.sin(i * .7)); x.lineTo(1536, 160); x.fill();
  const G = 146; // the ground
  { x.fillStyle = '#c2622f'; const X = 150; /* a fox */ el(X, G - 36, 40, 17); el(X + 44, G - 52, 17, 13); tri(X + 54, G - 58, X + 80, G - 46, X + 54, G - 42); tri(X + 32, G - 60, X + 36, G - 82, X + 46, G - 62); tri(X + 44, G - 62, X + 50, G - 82, X + 57, G - 60); for (const q of [-28, -16, 18, 30]) leg(X + q, G - 30, 8, 30); el(X - 56, G - 44, 28, 11, -.5); x.fillStyle = '#f6efe0'; el(X - 76, G - 55, 9, 7, -.5); x.fillStyle = '#2c241e'; el(X + 48, G - 54, 2.4, 2.4); el(X + 79, G - 46, 3, 3); }
  { x.fillStyle = '#94795a'; const X = 410; /* a hare */ el(X, G - 28, 28, 20); el(X - 18, G - 24, 18, 20); el(X + 27, G - 50, 14, 11); el(X + 18, G - 76, 5, 20, -.16); el(X + 28, G - 77, 5, 20, .1); leg(X + 17, G - 22, 8, 22); el(X - 14, G - 4, 18, 5); x.fillStyle = '#f6efe0'; el(X - 38, G - 28, 7, 7); x.fillStyle = '#2c241e'; el(X + 32, G - 52, 2.4, 2.4); }
  { x.fillStyle = '#6a4b36'; const X = 690; /* a bear */ el(X, G - 50, 56, 32); el(X + 56, G - 70, 24, 20); el(X + 76, G - 63, 12, 9); el(X + 44, G - 90, 7, 7); el(X + 62, G - 91, 7, 7); for (const q of [-38, -20, 22, 40]) leg(X + q, G - 34, 17, 34); el(X - 54, G - 58, 7, 7); x.fillStyle = '#2c241e'; el(X + 62, G - 74, 2.6, 2.6); el(X + 86, G - 65, 4, 3); }
  { x.fillStyle = '#4e4a44'; const X = 940; /* an owl on a branch */ x.fillRect(X - 46, G - 44, 92, 6); el(X, G - 72, 20, 29); tri(X - 17, G - 94, X - 15, G - 112, X - 4, G - 98); tri(X + 17, G - 94, X + 15, G - 112, X + 4, G - 98); x.fillStyle = '#f0c65a'; el(X - 8, G - 85, 7, 7); el(X + 8, G - 85, 7, 7); x.fillStyle = '#2c241e'; el(X - 8, G - 85, 3, 3); el(X + 8, G - 85, 3, 3); tri(X - 3, G - 80, X + 3, G - 80, X, G - 73); }
  { x.fillStyle = '#a5703f'; const X = 1200; /* a stag */ el(X, G - 58, 40, 18); x.save(); x.translate(X + 38, G - 74); x.rotate(-.9); x.fillRect(-4, -9, 34, 17); x.restore(); el(X + 60, G - 100, 14, 9, .25); el(X + 72, G - 96, 7, 5); for (const q of [-30, -20, 22, 32]) leg(X + q, G - 52, 6.5, 52); x.strokeStyle = '#7b5632'; x.lineWidth = 4; x.lineCap = 'round'; for (const s of [0, 1]) { x.beginPath(); x.moveTo(X + 54, G - 108); x.quadraticCurveTo(X + 40 + s * 22, G - 122, X + 38 + s * 32, G - 140); x.moveTo(X + 47 + s * 10, G - 118); x.lineTo(X + 58 + s * 12, G - 134); x.stroke(); } x.fillStyle = '#2c241e'; el(X + 62, G - 102, 2.2, 2.2); x.fillStyle = '#f6efe0'; el(X - 40, G - 62, 6, 7); }
  { x.fillStyle = '#7d8a93'; const X = 1430; /* a hedgehog with an apple */ for (let i = 0; i < 26; i++) { const a = PI + i / 25 * PI; tri(X + Math.cos(a) * 26, G - 14 + Math.sin(a) * 22, X + Math.cos(a) * 40, G - 14 + Math.sin(a) * 34, X + Math.cos(a + .1) * 26, G - 14 + Math.sin(a + .1) * 22); } el(X, G - 16, 28, 18); el(X + 28, G - 12, 13, 9); x.fillStyle = '#c33f33'; el(X - 6, G - 44, 9, 8); x.fillStyle = '#2c241e'; el(X + 30, G - 15, 2, 2); el(X + 41, G - 11, 2.6, 2.6); }
  defMat('nfrieze', new THREE.MeshStandardMaterial({ map: tex(c, 1), roughness: .9, vertexColors: true }));
}
const star = (R, n = 5, k = .45) => new THREE.Shape([...Array(n * 2)].map((_, i) => { const a = i / n * PI + PI / 2, r = i % 2 ? R * k : R; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); }));
// The mobile over the cradle: a brass ring, stars, a moon and a small ship. Clockwork turns it
function mobile(I, x, y, z) {
  const G = new THREE.Group(), T = new THREE.Group(), b = new Builder(), q = new Builder(); G.position.set(x, 0, z); T.position.y = y; G.add(T); I.scene.add(G); q.geo('brass', new THREE.CylinderGeometry(.05, .06, .07, 24), 0, y + .06, 0); rod(q, 'iron', [[0, y + .09, 0], [0, 3.08, 0]], .004, { n: 2 }); q.geo('brass', lathe([[0, 0], [.05, .004], [.05, .02], [0, .03]], 24), 0, 3.07, 0);
  b.geo('brass', new THREE.TorusGeometry(.25, .0055, 8, 56), 0, 0, 0, { rx: PI / 2 }); for (const a of [0, PI / 2]) rod(b, 'brass', [[Math.cos(a) * .25, 0, Math.sin(a) * .25], [0, .014, 0], [-Math.cos(a) * .25, 0, -Math.sin(a) * .25]], .003);
  const hang = (a, l, g, o = {}) => { const X = Math.cos(a) * .25, Z = Math.sin(a) * .25; rod(b, 'soft', [[X, 0, Z], [X, -l + .03, Z]], .0012, { n: 2, c: [.8, .76, .66] }); b.geo(o.m || 'brass', g, X, -l, Z, { ry: -a + PI / 2, c: o.c }); };
  const ext = (s, t) => new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelSize: .0025, bevelThickness: .0025, bevelSegments: 2, curveSegments: 20 }).translate(0, 0, -t / 2); for (let i = 0; i < 4; i++) hang(i / 6 * TAU + .3, .16 + (i % 2) * .08, ext(star(.036 + (i % 2) * .008), .004)); { const m = new THREE.Shape(); m.absarc(0, 0, .045, .6, TAU - .6, false); m.absarc(.03, 0, .031, TAU - 1.12, 1.12, true); hang(4 / 6 * TAU + .3, .2, ext(m, .005), { m: 'gilt' }); }
  { const h = new THREE.Shape(); h.moveTo(-.05, 0); h.quadraticCurveTo(0, -.032, .05, 0); h.lineTo(-.05, 0); hang(5 / 6 * TAU + .3, .17, ext(h, .014), { m: 'wood', c: [.7, .46, .3] }); const s = new THREE.Shape(); s.moveTo(0, .008); s.lineTo(0, .07); s.quadraticCurveTo(.036, .04, .036, .008); const a = 5 / 6 * TAU + .3; b.geo('page', new THREE.ShapeGeometry(s), Math.cos(a) * .25, -.17, Math.sin(a) * .25, { ry: -a + PI / 2, c: [1, .97, .88] }); }
  b.build(T); q.build(G); G.traverse(e => { if (e.isMesh) e.castShadow = true; }); I.mob = T;
}
function toys(b) {
  const r = RNG(12), B = (x, y, z, s, k, ry) => W2(b, 'enamel', s, s, s, x, y + s / 2, z, { ry, r: .006, c: TOY[k % 5] }); B(.35, .012, .75, .085, 0, .2); B(.46, .012, .72, .085, 1, .5); B(.4, .097, .74, .085, 2, .35); B(.41, .182, .74, .07, 3, .9); B(.62, .012, .92, .085, 4, 1.2); B(.2, .012, .98, .07, 1, .7); void r;
  b.geo('soft', new THREE.SphereGeometry(.1, 28, 18), -.35, .112, .55, { c: [.8, .28, .22] }); for (const a of [0, PI / 2]) b.geo('soft', new THREE.TorusGeometry(.0985, .006, 6, 40), -.35, .112, .55, { ry: a, c: [.95, .85, .6] });
  b.geo('wood', lathe([[0, 0], [.004, .012], [.03, .05], [.05, .07], [.05, .08], [.012, .09], [.008, .13], [0, .132]], 24), .02, .012, 1.02, { rz: .5, c: [.36, .6, .72] });
}
const MN = room('mnurs', 'The child\u2019s room', {
  at: [1.9, -1.9, PI], from: { msuite: [1.9, -1.9, PI] }, sun: [-8, 7, 6],
  build(b, I) {
    const w = 6.2, d = 5.4, h = 3.1, fl = fx('nfloor'), wl = fx('nwall'), st = fx('nstove'), gl = fx('nwin') && fx('glass'); friezeMat();
    shell(b, I, { w, d, h, wall: wl ? 'enamel' : 'plaster', wc: wl ? SKYB : [.68, .64, .58], dc: wl ? HOL : GREY, holes: glaze(I, 'mnurs', w, d, NUR, gl) }); if (wl) for (const [k, L, x, z, ry] of [['n', w, 0, -d / 2, 0], ['s', w, 0, d / 2, PI], ['w', d, -w / 2, 0, PI / 2], ['e', d, w / 2, 0, -PI / 2]]) inside(b, x, 0, z, ry, () => dado(b, L, .8, NUR[k] || [], { c: WHITE, m: 'enamel' })); if (fl) boards(b, 'oak', -3.1, -2.7, 3.1, 2.7, 0, [1.12, .95, .76], { w: .19, seed: 47 }); else oldFloor(b, w, d, [[-1.4, .9, .55, .46]], { seed: 47 }); panes(b, w, d, NUR, gl, 27);
    b.quad(wl ? 'enamel' : 'plaster', [-3.1, h, -2.7], [3.1, h, -2.7], [3.1, h, 2.7], [-3.1, h, 2.7], { c: wl ? [.6, .76, .88] : [.62, .58, .52] });
    if (wl) {
      for (const [L, x, z, ry] of [[w, 0, -d / 2, 0], [w, 0, d / 2, PI], [d, -w / 2, 0, PI / 2], [d, w / 2, 0, -PI / 2]]) inside(b, x, 0, z, ry, () => { const n = 2, s = L / n; for (let i = 0; i < n; i++) { const X = -L / 2 + i * s; b.quad('nfrieze', [X, 2.66, .006], [X + s, 2.66, .006], [X + s, 2.96, .006], [X, 2.96, .006], { fit: 1 }); } W2(b, 'dress', L, .035, .03, 0, 2.645, .014, { c: LIGHTW }); W2(b, 'dress', L, .07, .07, 0, 3.05, .03, { c: LIGHTW, r: .02 }); });
      const r = RNG(77); for (let i = 0; i < 34; i++) b.geo('gilt', new THREE.ShapeGeometry(star(.03 + r() * .035)), (r() - .5) * 5.6, h - .005, (r() - .5) * 4.8, { rx: PI / 2, rz: r() * 3 });
    } else { worn(b, w, d, [['n', -1.2, 1.9, .5], ['e', 1.6, 2.0, .4], ['s', 2.0, 1.8, .4]]); corners(b, w, d, h); litter(b, w, d, 48, 26); rubble(b, 2.3, 2.0, .4, 49); }
    // a small fireplace, and in front of it an iron guard that no hand gets through
    inside(b, 3.1, 0, -.5, -PI / 2, () => { hearth(b, I, 'nstove', { w: 1.35, h: 1.0, d: .36, m: 'dress', c: st ? LIGHTW : [.66, .62, .56], top: h, beam: 0, k: 8 }); if (st) { const Z = .74, X = .62; for (const y of [.04, .74]) rod(b, 'iron', [[-X, y, .4], [-X, y, Z], [X, y, Z], [X, y, .4]], .011, { sharp: 1 }); for (let i = 0; i <= 14; i++) rod(b, 'iron', [[-X + i * X / 7, .04, Z], [-X + i * X / 7, .74, Z]], .005, { n: 2 }); for (const s of [-1, 1]) { for (let i = 1; i < 4; i++) rod(b, 'iron', [[s * X, .04, .4 + i * .085], [s * X, .74, .4 + i * .085]], .005, { n: 2 }); b.geo('brass', new THREE.SphereGeometry(.024, 14, 10), s * X, .77, Z); } b.solid(0, .57, 1.3, .4); } });
    if (gl && wl) { inside(b, 0, 0, 2.7, PI, () => { for (const s of [-1, 1]) Sale.drape?.(b, s * .9, .05, .36, .7, 2.52, s, 13 + s); rod(b, 'brass', [[-1.05, 2.54, .07], [1.05, 2.54, .07]], .011, { n: 2 }); }); }
    if (fx('nwin')) made(b, I, 'nwin', 'hknob', [1.9 - .41, 1.05, -2.655], .035, {});
    if (fl && wl) { const R = (x, z, a, e, i) => b.geo('soft', new THREE.TorusGeometry(a, .032, 6, 56).scale(1, e / a, .5), x, .012, z, { rx: PI / 2, c: mul(TOY[i % 5], .75) }); for (let i = 0; i < 17; i++) R(.1, .75, .05 + i * .062, .04 + i * .05, i * 3 + (i >> 2)); toys(b); }
    if (fx('nmob')) mobile(I, -.35, 1.95, -1.72); else if (wl) hookOnly(b, -.35, h - .1, -1.72, h);
    I.lamp(-.3, 2.3, .3, 6.5, { f: 0, day: .4, r: 8 }); Room.lantern(b, .9, 2.35, .3, h - .02);
    slot(I, 'nur1', 'cradle', -.35, 0, -1.72, .25); slot(I, 'nur2', 'cot', -3.04, 0, -1.72, PI / 2, { wall: 1 }); slot(I, 'nur3', 'cot', -3.04, 0, 1.62, PI / 2, { wall: 1 }); slot(I, 'nur4', 'cot', 3.04, 0, 2.12, -PI / 2, { wall: 1 }); slot(I, 'nur5', 'toy', -.95, 0, 1.55, .5); slot(I, 'nur6', 'tall', 3.06, 0, 1.0, -PI / 2, { wall: 1 }); slot(I, 'nur7', 'top', 2.86, 1.29, -.82, -PI / 2); slot(I, 'nur8', 'top', 2.86, 1.29, -.18, -PI / 2); slot(I, 'nur9', 'wall', .4, 1.75, -2.7, 0);
    I.spot('out:msuite', 1.9, 1.3, -2.55, 'Back to the large bedroom');
  },
  tick(I, dt) { if (I.mob) { I.mob.rotation.y += dt * .22; I.mob.rotation.z = Math.sin(I.t * .7) * .02; } },
});
Object.assign(MANOR, { msuite: MS2, mnurs: MN });
void clamp; void lerp; void smooth; void HOL; void MATS;
export { MS2 as SUITE, MN as NURSERY };
