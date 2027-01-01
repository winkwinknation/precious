// What you make your own cloth with: the loom, the vat and the printing blocks. They stand in the room (h_cloth.js, small.js), and you work at the very same ones (craft_loom.js, craft_print.js, craft_vat.js).
// Everything is in metres. The weaver sits at +z and looks towards -z.
import { THREE, PI, TAU, clamp, lerp } from './core.js';
import { Builder } from './world.js';
import { mat, light } from './tex.js';
import { inside, W2, rod, lathe, grid, mul } from './indoors.js';
import { weave, clothMat } from './clothmesh.js';
import { ownpat$cloth9 as cloth9, ownpat$entry as entry, ownpat$OWN as OWN } from './core.js';
import { S } from './state.js'; import { ofKey } from './cloth.js';

const OK = [.58, .41, .28], DK = [.38, .28, .21], IR = [.20, .24, .25], ROPE = [.66, .54, .36], BONE = [.86, .78, .62], lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
export const WIDE = 1.10, FELL = .34, TOPY = .885, PIV = [1.60, .14], SWING = .262; // how wide the cloth is, where the last thread lies, how high, and where the beater hangs
const mesh = (g, m, p, cast = true) => { const o = new THREE.Mesh(g, m); o.castShadow = cast; o.receiveShadow = true; p.add(o); return o; };
const cylX = (b, m, r, len, x, y, z, c, k = 28) => b.geo(m, new THREE.CylinderGeometry(r, r, len, k), x, y, z, { rz: PI / 2, c });

// ---------- the loom ----------
// e: the pattern that is on it, m: its cloth ({ f, c, p, d, s }), bench: the one for the weaver. What moves is in userData: shaft [2], beat, warp [2], cloth, tread [2]
export function loom({ m, bench = 1, still = 0, n = light() ? 64 : still ? 110 : 150 } = {}) {
  // still: for the room. Nothing on it moves, so it can all be drawn in a few goes
  const part = (x, y, z, draw) => { if (still) { inside(b, x, y, z, 0, () => draw(b)); return null; } const g = new THREE.Group(), q = new Builder(); g.position.set(x, y, z); draw(q); q.build(g, {}); G.add(g); return g; };
  const G = new THREE.Group(), U = G.userData, b = new Builder(), lo = light(), e = m?.p === OWN ? entry(m.d) : null, q9 = e?.k === 'w' ? cloth9(e) : null, tone = q9 ? q9.A.map(lin) : [lin(m?.c ?? 0xd9cfb6)], Tx = q9 ? q9.T[0] : WIDE, at = x => tone[Math.floor((((x + WIDE / 2) / Tx) % 1) * tone.length) % tone.length];
  for (const s of [-1, 1]) {
    const x = s * .74; W2(b, 'oak', .080, .090, 1.80, x, .045, 0, { c: OK, r: .012 }); W2(b, 'oak', .075, .80, .085, x, .45, .745, { c: OK, r: .010 }); W2(b, 'oak', .075, .84, .085, x, .47, -.765, { c: OK, r: .010 }); W2(b, 'oak', .080, 1.60, .105, x, .85, -.08, { c: OK, r: .010 }); W2(b, 'oak', .060, .080, 1.43, x - s * .004, .775, -.01, { c: mul(OK, .94), r: .010 });
    W2(b, 'oak', .062, .070, .34, x, 1.575, .085, { c: OK, r: .010 }); for (const z of [-.50, .42]) rod(b, 'oak', [[x, .11, z], [x, .74, z < 0 ? -.13 : -.03]], .018, { c: mul(OK, .86), n: 1, k: 8 }); // braces
    for (const [y, z] of [[.775, .745], [.775, -.765], [.775, -.08], [.10, .745], [.10, -.765], [.10, -.08], [1.575, -.08]]) b.geo('oak', new THREE.CylinderGeometry(.013, .013, .012, 12), x + s * .040, y, z, { rz: PI / 2, c: mul(DK, 1.1) }); // pegs
    for (const [y, z, r] of [[.42, .60, .034], [.46, -.66, .040]]) b.geo('iron', new THREE.CylinderGeometry(r, r, .05, 20), x, y, z, { rz: PI / 2, c: IR });
    W2(b, 'oak', .060, .10, .085, x, .42, .66, { c: mul(OK, .92), r: .010 }); W2(b, 'oak', .060, .10, .085, x, .46, -.72, { c: mul(OK, .92), r: .010 });
  }
  W2(b, 'oak', 1.64, .095, .125, 0, 1.655, -.08, { c: OK, r: .014 }); for (const s of [-1, 1]) b.geo('oak', lathe([[0, 0], [.040, 0], [.046, .016], [.030, .035], [.024, .055], [.034, .078], [.020, .100], [0, .104]], 20), s * .74, 1.70, -.08, { c: OK });
  W2(b, 'oak', 1.56, .090, .080, 0, .842, .760, { c: mul(OK, 1.06), r: .022 }); cylX(b, 'oak', .036, 1.50, 0, .850, -.785, OK); W2(b, 'oak', 1.42, .075, .050, 0, .165, -.60, { c: mul(OK, .9), r: .010 }); W2(b, 'oak', 1.42, .070, .050, 0, .165, .70, { c: mul(OK, .9), r: .010 });
  cylX(b, 'oak', .046, 1.50, 0, .42, .60, mul(OK, .96)); cylX(b, 'oak', .050, 1.50, 0, .46, -.66, mul(OK, .96)); cylX(b, 'oak', .024, 1.44, 0, 1.52, -.055, mul(OK, 1.1)); cylX(b, 'oak', .024, 1.44, 0, 1.52, -.125, mul(OK, 1.1));
  // the wheels with teeth that hold the beams, and the hooks that fall into them
  for (const [y, z, r, n9] of [[.42, .60, .085, 16], [.46, -.66, .105, 20]]) { b.geo('iron', new THREE.CylinderGeometry(r, r, .014, 32), .805, y, z, { rz: PI / 2, c: mul(IR, 1.15) }); for (let i = 0; i < n9; i++) { const a = i / n9 * TAU; b.box('iron', .805, y + Math.sin(a) * (r + .005) - .007, z + Math.cos(a) * (r + .005), .013, .014, .014, { c: mul(IR, 1.1) }); } rod(b, 'iron', [[.806, y + r * 1.9, z + .03], [.806, y + r * 1.06, z + .012]], .008, { c: IR, n: 1, k: 8 }); }
  // the end boards on the two beams, and the thread on the one at the back
  for (const s of [-1, 1]) { b.geo('oak', new THREE.CylinderGeometry(.135, .135, .018, 36), s * (WIDE / 2 + .022), .46, -.66, { rz: PI / 2, c: mul(OK, .9) }); }
  if (bench) { W2(b, 'oak', .96, .045, .31, 0, .565, 1.27, { c: mul(OK, 1.05), r: .016 }); for (const s of [-1, 1]) { W2(b, 'oak', .050, .54, .28, s * .40, .27, 1.27, { c: mul(OK, .9), r: .012 }); } W2(b, 'oak', .78, .060, .030, 0, .25, 1.27, { c: mul(OK, .85), r: .008 }); }
  // the treadles, two and two
  U.tread = [0, 1].map(k => part(0, .135, -.58, q => { for (const i of k ? [1, 3] : [0, 2]) { W2(q, 'oak', .075, .032, 1.02, -.24 + i * .16, 0, .50, { c: mul(OK, .95), r: .010 }); W2(q, 'oak', .078, .012, .15, -.24 + i * .16, .020, .92, { c: mul(DK, 1.3), r: .004 }); } }));
  // the shafts: two frames each, with the strings that the threads go through
  U.shaft = [0, 1].map(k => part(0, TOPY, 0, q => { const N9 = lo ? 34 : still ? 64 : 92; for (const z of k ? [-.052, -.132] : [-.012, -.092]) { for (const y of [-.205, .205]) W2(q, 'oak', 1.24, .030, .017, 0, y, z, { c: mul(OK, 1.12), r: .006 }); for (let i = 0; i < N9; i++) { const x = (i + .5) / N9 * (WIDE + .02) - (WIDE + .02) / 2; q.box('page', x, -.195, z, .0028, .39, .0028, { c: BONE }); } for (const s of [-1, 1]) { rod(q, 'page', [[s * .44, .215, z], [s * .44, .655, z]], .0045, { c: ROPE, n: 1, k: 6 }); rod(q, 'page', [[s * .30, -.215, z], [s * .10, -.58, .02]], .0040, { c: ROPE, n: 1, k: 6 }); } } }));
  // the beater hangs from the top: two arms, the board that the shuttle runs along, and the comb
  U.beat = part(0, ...PIV, q => { const N9 = lo ? 60 : still ? 110 : 190; for (const s of [-1, 1]) { W2(q, 'oak', .046, .90, .032, s * .675, -.43, 0, { c: mul(OK, 1.04), r: .010 }); } W2(q, 'oak', 1.50, .060, .100, 0, -.790, .022, { c: mul(OK, 1.0), r: .012 }); W2(q, 'oak', 1.50, .060, .052, 0, -.600, 0, { c: mul(OK, 1.1), r: .020 }); for (let i = 0; i <= N9; i++) q.box('brass', (i / N9 - .5) * (WIDE + .06), -.762, 0, .0016, .135, .007, { c: [1.0, .84, .54] }); cylX(q, 'iron', .010, 1.44, 0, -.005, 0, IR, 12); });
  // the thread: from the roll at the back over the beam, through the strings and the comb, up to the cloth. Every second one belongs to the other shaft
  const wm = U.wm = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .78, side: THREE.DoubleSide }); U.warp = [0, 1].map(k => {
    const P = [], C = [], I = [], w = WIDE / n * .62; for (let i = k; i < n; i += 2) { const x = (i + .5) / n * WIDE - WIDE / 2, c = at(x), o = P.length / 3; for (const [y, z] of [[.56, -.72], [TOPY + .002, -.785], [TOPY, -.08], [TOPY, .17], [TOPY, FELL]]) { P.push(x - w / 2, y, z, x + w / 2, y, z); C.push(...c, ...c); } for (let j = 0; j < 4; j++) { const a = o + j * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); g.computeVertexNormals(); const o = mesh(g, wm, G, !lo); o.frustumCulled = false; return o; });
  { const g = new THREE.CylinderGeometry(.105, .105, WIDE, 40, lo ? 40 : 120, true), P = g.attributes.position, C = []; for (let i = 0; i < P.count; i++) C.push(...mul(at(clamp(P.getY(i), -WIDE / 2, WIDE / 2 - 1e-4)), .9)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.rotateZ(PI / 2); g.translate(0, .46, -.66); mesh(g, wm, G); }
  // the cloth: from the last thread over the beam in front of you and down onto its roll
  if (m) {
    const path = [[TOPY, FELL]]; for (let i = 1; i <= 6; i++) path.push([TOPY + .003 * i / 6, lerp(FELL, .745, i / 6)]); for (let i = 0; i <= 5; i++) { const a = i / 5 * 1.5; path.push([.852 + Math.cos(a) * .041, .762 + Math.sin(a) * .043]); } path.push([.70, .742], [.52, .695]); for (let i = 0; i <= 14; i++) { const a = .25 - i / 14 * TAU * .97; path.push([.42 + Math.sin(a) * .078, .60 + Math.cos(a) * .078]); }
    const S = [0]; for (let i = 1; i < path.length; i++) S.push(S[i - 1] + Math.hypot(path[i][0] - path[i - 1][0], path[i][1] - path[i - 1][1])); const L = S.at(-1), g = grid(lo ? 2 : 6, path.length - 1, (u, v) => { const i = Math.round(v * (path.length - 1)), [y, z] = path[i]; return [(u - .5) * WIDE, y, z, u, i]; }), V = g.attributes.uv, uv = [...Array(V.count)].map((_, i) => [V.getX(i) * WIDE * 1000, -S[Math.round(V.getY(i))] * 1000]); weave(g, m, { uv: i => uv[i] }); g.computeVertexNormals(); U.cloth = mesh(g, clothMat(), G); U.uv = uv; U.len = L;
  }
  U.roll = y => { if (!U.cloth) return; const a = U.cloth.geometry.attributes.uv; for (let i = 0; i < U.uv.length; i++) a.setY(i, clamp(U.uv[i][1] + y * 1000, -32000, 32000)); a.needsUpdate = true; };
  // s: how far apart the threads are, 0 to 1, k: which shaft is up
  U.shed = (s, k) => { const d = .062 * s; U.warp.forEach((o, i) => { const u = i === k ? 1 : -1, a = o.geometry.attributes.position; for (let j = 0; j < a.count; j += 10) { a.setY(j + 4, TOPY + u * d); a.setY(j + 5, TOPY + u * d); const y = TOPY + u * d * (FELL - .17) / (FELL + .08); a.setY(j + 6, y); a.setY(j + 7, y); } a.needsUpdate = true; if (still) return; U.shaft[i].position.y = TOPY + u * d; U.tread[i].rotation.x = -.02 + (i === k ? s * .085 : 0); }); };
  U.swing = v => { if (U.beat) U.beat.rotation.x = -v * SWING; }; U.shed(.10, 0); U.swing(0); b.build(G, {}); return G;
}

// ---------- the shuttle ----------
// A little boat out of hard wood, with the thread in its belly
export function shuttle(c = 0xd9cfb6) {
  const g = new THREE.Group(), b = new Builder(), n = 30, sh = grid(n, 14, (u, v) => { const x = (.5 - u) * .27, t = Math.abs(u - .5) * 2, r = .0165 * Math.sqrt(Math.max(0, 1 - t ** 2.6)) + .0005, a = v * TAU, y = Math.sin(a) * r * (Math.sin(a) > 0 ? .62 : .9); return [x, y + .004 * t * t, Math.cos(a) * r * 1.25, u * .27, v * .1]; }); b.geo('oak', sh, 0, .014, 0, { c: [.72, .48, .28] }); b.geo('iron', new THREE.BoxGeometry(.112, .006, .024), 0, .0225, 0, { c: [.10, .07, .05] }); for (const s of [-1, 1]) b.geo('iron', new THREE.ConeGeometry(.0042, .018, 12), s * .139, .0185, 0, { rz: -s * PI / 2, c: [.55, .55, .58] }); b.build(g, {});
  const y = g.userData.yarn = mesh(lathe([[0, -.046], [.006, -.046], [.0098, -.030], [.0108, 0], [.0098, .030], [.006, .046], [0, .046]], 18), new THREE.MeshStandardMaterial({ color: c, roughness: .8 }), g); y.rotation.z = PI / 2; y.position.y = .0265; return g;
}

// ---------- the vat ----------
// A tub made of staves, with a fire under it or without one. c: the colour in it
export function vat({ c = 0x3a68a0, fire = 0 } = {}) {
  const G = new THREE.Group(), b = new Builder(), R = .40, H = .74, y0 = fire ? .24 : .02, n = 22; for (let i = 0; i < n; i++) inside(b, 0, y0, 0, i / n * TAU, () => { const w = R * TAU / n; b.geo('oak', taper(w * .985, H, .036, .90), 0, 0, R - .012, { c: mul([.46, .33, .23], .88 + .22 * ((i * 7) % 5) / 5) }); }); for (const [y, r] of [[.10, .386], [.36, .403], [.64, .411]]) b.geo('iron', new THREE.TorusGeometry(r, .0075, 8, 48), 0, y0 + y, 0, { rx: PI / 2, c: IR, s: [1, 1, 2.0] });
  if (fire) { for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; W2(b, 'brick', .17, .22, .11, Math.sin(a) * .36, .11, Math.cos(a) * .36, { c: [.62, .40, .32], r: .008, ry: a }); } } else b.geo('oak', new THREE.CylinderGeometry(.36, .36, .03, 30), 0, .015, 0, { c: DK }); b.build(G, {});
  const q = G.userData.dye = mesh(new THREE.CircleGeometry(R - .030, 44), new THREE.MeshStandardMaterial({ color: new THREE.Color(c).multiplyScalar(.30), roughness: .12, metalness: 0 }), G, false); q.rotation.x = -PI / 2; q.position.y = y0 + H - .11; G.userData.top = y0 + H; G.userData.r = R; return G;
}
function taper(w, h, d, k) { const g = new THREE.BoxGeometry(w, h, d, 2, 3, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const u = (P.getY(i) + h / 2) / h, s = k + (1 - k) * (.25 + .75 * u) + .03 * Math.sin(u * PI); P.setX(i, P.getX(i) * s); P.setZ(i, P.getZ(i) - (1 - u) * .034 + .010 * Math.sin(u * PI)); P.setY(i, P.getY(i) + h / 2); } g.computeVertexNormals(); return g; }

// ---------- the printing blocks ----------
// A few of them lie at the end of the cutting table, next to the tray with the ink. c: the colour in it
export function blocks(c = 0x8f2d22) {
  const G = new THREE.Group(), b = new Builder(), tone = [1.05, .80, .54]; W2(b, 'oak', .30, .018, .30, .24, .009, 0, { c: DK, r: .004 }); for (const s of [-1, 1]) { W2(b, 'oak', .31, .034, .016, .24, .017, s * .147, { c: mul(DK, 1.2), r: .005 }); W2(b, 'oak', .016, .034, .30, .24 + s * .147, .017, 0, { c: mul(DK, 1.2), r: .005 }); }
  const cut = (w, k) => { b.geo('oak', new THREE.BoxGeometry(w * .94, .004, w * .94), 0, .047, 0, { c: [.20, .12, .07] }); const P = (x, z, sx, sz, a) => b.geo('oak', new THREE.CylinderGeometry(.5, .5, .008, 18), x * w, .050, z * w, { s: [sx * w, 1, sz * w], ry: a, c: mul(tone, 1.1) }); if (k === 0) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; P(Math.cos(a) * .25, Math.sin(a) * .25, .24, .11, -a); } P(0, 0, .17, .17, 0); } else if (k === 1) { P(0, .05, .035, .80, 0); for (const [x, z, a] of [[.17, .20, -.7], [-.17, .08, .7], [.16, -.06, -.7], [-.15, -.18, .7], [0, -.34, 1.57]]) P(x, z, .30, .13, a); } else for (let i = 0; i < 9; i++) P((i % 3 - 1) * .29, (Math.floor(i / 3) - 1) * .29, .13 + .05 * (i % 2), .13 + .05 * (i % 2), 0); };
  for (const [x, y, z, a, w, k] of [[-.03, 0, .05, .08, .19, 0], [-.27, 0, .02, -.14, .17, 1], [-.17, 0, -.19, .35, .13, 2]]) inside(b, x, y, z, a, () => { W2(b, 'oak', w, .046, w, 0, .023, 0, { c: tone, r: .003 }); cut(w, k); }); inside(b, .02, .022, .255, 1.35, () => { b.geo('oak', new THREE.CylinderGeometry(.020, .020, .075, 20), 0, 0, 0, { rz: PI / 2, c: mul(OK, 1.25) }); rod(b, 'oak', [[0, 0, 0], [0, .004, .19]], .007, { c: mul(OK, 1.05), n: 1, k: 8 }); }); b.build(G, {});
  const f = new THREE.BoxGeometry(.27, .014, .27), P = f.attributes.position; weave(f, { f: 'felt', c: new THREE.Color(c).multiplyScalar(.62).getHex() }, { uv: i => [P.getX(i) * 1000, P.getZ(i) * 1000] }); mesh(f, clothMat(), G, false).position.set(.24, .024, 0); return G;
}

// ---------- in your workshop ----------
// Puts up what you have of all this, and shows the cloth that you made last on it. P: { loom: [x, z, turn], vat: [x, z], print: [x, y, z, turn] }
export function gear(I, P) {
  const u = S.up || {}, z = S.cl9 || {}, has = [u.cloom > 0, u.cprint > 0, u.cvat > 0], key = has.join() + z.lo + '|' + z.va + '|' + z.pr; if (I.gk9 === key) return; I.gk9 = key; for (const o of I.go9 || []) { I.scene.remove(o); o.traverse(q => q.geometry?.dispose?.()); } I.go9 = []; const put = (o, x, y, zz, a = 0) => { o.position.set(x, y, zz); o.rotation.y = a; I.scene.add(o); I.go9.push(o); }, once = (k, f) => { (I.gs9 ||= {})[k] ||= (f(), 1); };
  if (has[0]) { const [x, q, a = 0] = P.loom, s = Math.sin(a), c = Math.cos(a), g = d => [x + s * d, q + c * d]; let m = { f: 'linen', c: 0xd9cfb6 }; try { if (z.lo) m = ofKey(z.lo); if (m.p === OWN && !entry(m.d)) m = { f: m.f, c: m.c }; } catch { /* a cloth that is not in the book any more */ } put(loom({ m, still: 1 }), x, 0, q, a); once('w', () => { I.solids.add({ x, z: q, hx: .84, hz: .86, a, y0: -.1, y1: 1.7 }); const [bx, bz] = g(1.27), [sx, sz] = g(.9); I.solids.add({ x: bx, z: bz, hx: .48, hz: .16, a, y0: -.1, y1: .6 }); I.spot('tl:loom', sx, 1.05, sz, 'Sit down at the loom', 2.1); }); }
  if (has[1]) { const [x, y, q, a = 0] = P.print; put(blocks(z.pr ?? 0x8f2d22), x, y, q, a); once('p', () => I.spot('tl:print', x, y + .05, q, 'Look at the printing blocks', 1.7)); }
  if (has[2]) { const [x, q] = P.vat; put(vat({ c: z.va ?? 0x3a68a0, fire: 1 }), x, 0, q); once('d', () => { I.solids.add({ x, z: q, hx: .42, hz: .42, a: 0, y0: -.1, y1: 1.0 }); I.spot('tl:vat', x, 1.0, q, 'Go to the vat', 1.9); }); }
}
void mat;
