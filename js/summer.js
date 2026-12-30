// The summer room of Hollin House: eight sides of glass behind the winter garden. It was never finished, and you do that with your own glass: the roof, a star of coloured panes in the floor, and seven windows with pictures.
// The rules and what everything costs are in manor.js, the frames for the windows in manorwin.js. The house from outside: manorfront.js, which also draws this room from there (pavilion)
import { THREE, RNG, PI, TAU, lerp } from './core.js';
import { MATS, defMat } from './world.js';
import { light } from './tex.js';
import * as Room from './room.js';
import { grid } from './props.js';
import { W2, rod, inside, mul, lathe, STONE } from './indoors.js';
import { MANOR, kit, fx, made } from './manorrooms.js';
import { frame } from './manorwin.js';
import { through } from './windowpics.js'; import { waves } from './windowglass.js';
import { S } from './state.js';

import { harpIn } from './glassharp.js';

const { litter, rubble, slot, room, wheelLight, hookOnly, glassDoor } = kit;
export const AP = 3.5, SIDE = 2 * AP * Math.tan(PI / 8), EAVE = 3.06, TOP = 5.15; // from the middle to the middle of a side, how long a side is, where the roof starts, and how high it is
const RC = AP / Math.cos(PI / 8), WHITE = [.93, .95, .9], RUST = [.58, .42, .32], angle = i => -PI / 2 + i * PI / 4; // side 0 has the door in it
// The curve of the roof: how far out and how high, t from 0 (the eaves) to 1 (the ring at the top)
const dome = t => [lerp(.42, AP, Math.cos(t * PI / 2)), EAVE + (TOP - EAVE) * Math.sin(t * PI / 2)];
function mats() {
  if (!MATS.starglass) defMat('starglass', new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: .16, metalness: 0, clearcoat: 1, clearcoatRoughness: .03, clearcoatNormalMap: waves(), clearcoatNormalScale: new THREE.Vector2(.22, .22), envMapIntensity: 1, vertexColors: true }));
  if (!MATS.pane3) defMat('pane3', new THREE.MeshPhysicalMaterial({ color: 0x5c6f6b, transparent: true, opacity: .1, roughness: .05, metalness: 0, side: THREE.DoubleSide, depthWrite: false, vertexColors: true }));
}
// A flat piece on the floor. P: its corners [x, z], going round
const poly = (b, m, P, y, c, k = .55) => { const s = new THREE.Shape(P.map(p => new THREE.Vector2(p[0], -p[1]))), g = new THREE.ShapeGeometry(s).rotateX(-PI / 2), U = g.attributes.uv, X = g.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, X.getX(i) * k, X.getZ(i) * k); b.geo(m, g, 0, y, 0, { c }); };
const at = (a, r) => [Math.sin(a) * r, Math.cos(a) * r];
// The star: eight long points and eight short ones. Every point is one pane
const POINT = i => { const a = i * TAU / 16, L = i % 2 ? 1.22 : 1.72, h = TAU / 32, r = i % 2 ? .70 : .62; return [at(a, .20), at(a - h, r), at(a, L), at(a + h, r)]; };
const leaf = s => { const h = new THREE.Shape(); h.moveTo(0, 0); h.quadraticCurveTo(s * .62, s * .7, 0, s * 2); h.quadraticCurveTo(-s * .62, s * .7, 0, 0); const g = new THREE.ShapeGeometry(h, 4), P = g.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, Math.abs(P.getX(i)) * .5); g.computeVertexNormals(); return g; };
function brambles(b, L) { for (const [x, z, q] of L) { for (let k = 0; k < 11; k++) { const a = k * .7 + x, e = q * (.8 + (k % 4) * .24), g = [[.42, .36, .24], [.36, .42, .2], [.3, .4, .18]][k % 3], P = [[x, .0, z], [x + Math.cos(a) * .14, .6 * e, z + Math.sin(a) * .14], [x + Math.cos(a) * .42 * e, .86 * e, z + Math.sin(a) * .42 * e], [x + Math.cos(a) * .66 * e, .40 * e, z + Math.sin(a) * .64 * e]]; const Q = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(...p))); rod(b, 'soft', Q.getPoints(light() ? 6 : 11).map(p => p.toArray()), .008, { c: g }); if (!light() || k % 2) for (let j = 0; j < 11; j++) { const p = Q.getPoint(.26 + j * .068), s = .030 + (j * 7 % 5) * .005; for (const f of [-1, 0, 1]) b.geo('page', leaf(s * (f ? .82 : 1.1)), p.x, p.y, p.z, { rx: -.9 + (j % 3) * .4, ry: j * 2.1 + a, rz: f * 1.05, c: mul([.26, .37, .14], .7 + (j % 4) * .16) }); } } b.solid(x, z, .45, .45); } }

const MU = room('msummer', 'The summer room', {
  at: [2.55, 0, PI / 2], sun: [-7, 9, 6], step: 'stone', hemi: .95, sunK: 4.4, env: .8, noCast: ['web', 'pane2', 'pane3', 'damask'],
  build(b, I) {
    mats(); const cl = fx('xclear'), rb = fx('xrib'), fl = fx('xfloor'), dm = fx('xdome'), wn = fx('xwin'), lt = fx('xlight'), ic = rb ? WHITE : RUST, st = fl ? STONE : [.66, .64, .56], lo = light(); I.size = { w: AP * 2 + .5, d: AP * 2 + .5, h: TOP };
    // the sky and the trees behind the glass, one round piece without corners
    { const R = AP + 2.6, N = 84, M = 34, g = grid(N, M, (u, v) => { const a = u * TAU, t = v < .6 ? 0 : (v - .6) / .4 * PI / 2; return [Math.cos(a) * R * Math.cos(t), v < .6 ? -.5 + v / .6 * 5.9 : 5.4 + Math.sin(t) * 3.2, Math.sin(a) * R * Math.cos(t), .5, .5]; }, { exact: 1 }), U = g.attributes.uv, X = g.attributes.position; for (let i = 0; i < U.count; i++) { const u = (i % (N + 1)) / N * 2.2, y = X.getY(i), m = Math.abs(u % 2 - 1); U.setXY(i, .03 + m * .94, .02 + Math.min(.94, (y + .5) / 9 * .94)); } const h2 = g.clone(), J = h2.index; for (let i = 0; i < J.count; i += 3) { const t = J.getX(i); J.setX(i, J.getX(i + 1)); J.setX(i + 1, t); } b.geo('daysky', g, 0, 0, 0); b.geo('daysky', h2, 0, 0, 0); b.geo('soil', new THREE.CircleGeometry(R, 48).rotateX(-PI / 2), 0, -.06, 0, { c: [.42, .5, .3] }); }
    // ---------- the floor ----------
    const ring = (r0, r1, n, gap, f) => { for (let i = 0; i < 8; i++) { const a0 = angle(i) + PI - PI / 8, a1 = a0 + PI / 4, A0 = at(a0, r0), A1 = at(a1, r0), B0 = at(a0, r1), B1 = at(a1, r1), mix = (p, q, t) => [lerp(p[0], q[0], t), lerp(p[1], q[1], t)]; for (let k = 0; k < n; k++) { const g = gap / Math.hypot(B1[0] - B0[0], B1[1] - B0[1]) / 2, t0 = k / n + g, t1 = (k + 1) / n - g; f([mix(A0, A1, t0), mix(A0, A1, t1), mix(B0, B1, t1), mix(B0, B1, t0)], i, k); } } }, V = RNG(12);
    poly(b, 'soil', [...Array(8)].map((_, i) => at(angle(i) + PI / 8, RC)), -.012, [.36, .33, .3]);
    if (fl) { ring(RC - .34, RC, 5, .006, P => poly(b, 'marble', P, 0, mul([.24, .33, .29], .92 + V() * .16))); ring(RC - .43, RC - .35, 1, 0, P => poly(b, 'gilt', P, .001, [.9, .86, .8])); ring(2.62, RC - .44, 3, .006, P => poly(b, 'marble', P, 0, mul([.70, .67, .60], .94 + V() * .08))); ring(1.92, 2.612, 2, .006, P => poly(b, 'marble', P, 0, mul([.62, .58, .50], .94 + V() * .08))); }
    else { const F = P => { if (V() < (cl ? .10 : .2)) return; const c = mul([.6, .58, .52], .82 + V() * .3), y = -.004 + V() * .012; poly(b, 'flag', P, y, c); }; ring(RC - .8, RC, 4, .03, F); ring(1.92, RC - .82, 3, .03, F); }
    { // the star, and the stone that it is let into
      const E = [...Array(8)].map((_, i) => at(angle(i) + PI / 8, 1.915)); poly(b, fl ? 'marble' : 'flag', E, fl ? -.001 : -.006, fl ? [.15, .19, .21] : [.5, .49, .46]); const G = S.mn?.sf || []; for (let i = 0; i < 16; i++) { const P = POINT(i), q = G[i]; if (fl && q) { const c = through(q).map(v => .008 + .46 * Math.pow(v, 1.35)); poly(b, 'starglass', P, .004, c); } else poly(b, 'black', P, .001, [.5, .5, .5]); if (fl) for (let e = 0; e < 4; e++) { const p = P[e], r = P[(e + 1) % 4], l = Math.hypot(p[0] - r[0], p[1] - r[1]); b.box('lead', (p[0] + r[0]) / 2, .002, (p[1] + r[1]) / 2, l, .006, .014, { ry: -Math.atan2(r[1] - p[1], r[0] - p[0]), c: [.62, .6, .55] }); } }
      if (fl) { b.geo('gilt', new THREE.CylinderGeometry(.2, .2, .008, 32), 0, .004, 0, { c: [1, .95, .85] }); b.geo('gilt', new THREE.RingGeometry(1.80, 1.84, 64).rotateX(-PI / 2), 0, .003, 0, { c: [1, .95, .85] }); } }
    // ---------- the eight sides ----------
    const s2 = SIDE / 2, FW = 1.66, FH = 2.30, FY = .60; for (let i = 0; i < 8; i++) {
      const ry = angle(i), X = -Math.sin(ry) * AP, Z = -Math.cos(ry) * AP; if (i === 0) { inside(b, X, 0, Z, ry, () => { const c9 = cl ? [.92, .8, .7] : [.66, .58, .5], dw = .66, dh = 2.46, hw = SIDE / 2 + .05; for (const s of [-1, 1]) b.box('brick', s * (dw + hw) / 2, 0, -.1, hw - dw, EAVE, .2, { c: c9, no: 'n' }); b.box('brick', 0, dh, -.1, dw * 2, EAVE - dh, .2, { c: c9, no: 'n' }); { const g = new THREE.PlaneGeometry(dw * 2, dh), U = g.attributes.uv; for (let e = 0; e < U.count; e++) U.setXY(e, .36 + U.getX(e) * .16, .10 + U.getY(e) * .30); b.geo('daysky', g, 0, dh / 2, -.19); } b.box('dress', 0, -.03, -.1, dw * 2, .05, .22, { c: st }); inside(b, 0, 0, -.06, 0, () => glassDoor(b, dw * 2 - .06, dh, ic, cl)); for (const s of [-1, 1]) W2(b, 'dress', .16, dh + .12, .1, s * (dw + .07), (dh + .12) / 2, .02, { c: st, r: .014 }); W2(b, 'dress', dw * 2 + .5, .18, .12, 0, dh + .08, .03, { c: st, r: .014 }); b.solid(0, -.1, SIDE + .2, .3); }); continue; }
      inside(b, X, 0, Z, ry, () => {
        b.box('dress', 0, -.02, -.08, SIDE + .02, .54, .26, { c: st }); W2(b, 'dress', SIDE + .06, .06, .34, 0, .55, -.07, { c: st, r: .012 }); b.solid(0, -.08, SIDE + .1, .3);
        // the frame in the middle, and a strip of small panes on each side of it
        for (const s of [-1, 1]) { W2(b, 'iron', .07, FH + .06, .09, s * (FW / 2 + .01), FY + FH / 2, -.05, { c: ic, r: .008 }); const x0 = FW / 2 + .045, x1 = s2 - .03, w = x1 - x0; for (const y of [1.16, 1.74, 2.32]) W2(b, 'iron', w, .026, .035, s * (x0 + w / 2), y, -.05, { c: ic, r: .004 }); if (rb) b.quad('pane3', [s * x0, .58, -.05], [s * x1, .58, -.05], [s * x1, EAVE - .1, -.05], [s * x0, EAVE - .1, -.05]); }
        for (const y of [FY - .005, FY + FH + .02]) W2(b, 'iron', FW + .08, .06, .09, 0, y, -.05, { c: ic, r: .008 }); W2(b, 'iron', SIDE, .09, .11, 0, EAVE - .02, -.05, { c: ic, r: .01 });
        if (!wn && cl && i % 3 === 1) { const r = RNG(i * 7); for (let k = 0; k < 3; k++) W2(b, 'oak', FW + .1, .17, .025, (r() - .5) * .08, 1.0 + k * .62, -.005, { rz: (r() - .5) * .16, c: mul([.52, .56, .6], .7 + r() * .5), r: .005 }); }
      });
      const own = frame(I, { id: 'msummer:p' + i, x: X + Math.sin(ry) * -.05, y: FY + FH / 2 + .008, z: Z + Math.cos(ry) * -.05, ry, w: FW, h: FH }, wn, { edge: .05 }); if (wn && !own) inside(b, X, 0, Z, ry, () => { b.quad('pane3', [-FW / 2, FY, -.05], [FW / 2, FY, -.05], [FW / 2, FY + FH, -.05], [-FW / 2, FY + FH, -.05]); for (const x of [-FW / 6, FW / 6]) W2(b, 'iron', .026, FH, .035, x, FY + FH / 2, -.05, { c: ic, r: .004 }); for (let k = 1; k < 4; k++) W2(b, 'iron', FW, .026, .035, 0, FY + FH * k / 4, -.05, { c: ic, r: .004 }); });
    }
    // ---------- the posts in the corners, the ribs, and the roof ----------
    const seg = lo ? 6 : 9; for (let i = 0; i < 8; i++) {
      const a = angle(i) + PI + PI / 8, k = 1 / Math.cos(PI / 8); W2(b, 'iron', .11, EAVE - .5, .11, ...((q => [q[0], .5 + (EAVE - .5) / 2, q[1]])(at(a, RC - .02))), { ry: a, c: ic, r: .02 });
      const half = !rb && i % 3 === 1, n = half ? Math.floor(seg * .4) : seg, P = [...Array(n + 1)].map((_, j) => { const [r, y] = dome(j / seg), q = at(a + (half ? j * .02 : 0), r * k); return [q[0], y - (half ? j * j * .03 : 0), q[1]]; }); rod(b, 'iron', P, .032, { n: seg * 2, c: ic });
      if (rb || i % 2) for (const t of [.22, .45, .7]) { const [r, y] = dome(t), q0 = at(a, r * k), q1 = at(a + PI / 4, r * k); rod(b, 'iron', [[q0[0], y, q0[1]], [q1[0], y, q1[1]]], .013, { n: 1, c: ic }); }
      if (rb) { for (const e of [-.5, 0, .5]) { const A = [], am = a + PI / 8; for (let j = 0; j <= 5; j++) { const [r, y] = dome(j / 5 * .97), c = Math.sin(am), z = Math.cos(am), w = r * Math.tan(PI / 8) * 2 * e / 2; A.push([c * r + z * w, y, z * r - c * w]); } rod(b, 'iron', A, .011, { n: 10, c: ic }); } }
      if (dm) for (let j = 0; j < seg; j++) { const [r0, y0] = dome(j / seg), [r1, y1] = dome((j + 1) / seg), p = at(a, r0 * k), q = at(a + PI / 4, r0 * k), u = at(a + PI / 4, r1 * k), v = at(a, r1 * k); b.quad('pane3', [p[0], y0, p[1]], [q[0], y0, q[1]], [u[0], y1, u[1]], [v[0], y1, v[1]]); }
    }
    b.geo('iron', new THREE.TorusGeometry(.44, .05, 8, 32), 0, TOP, 0, { rx: PI / 2, c: ic }); if (rb) { b.geo('iron', lathe([[0, 0], [.42, 0], [.40, .10], [.20, .22], [.08, .30], [.05, .5], [0, .52]], 24), 0, TOP - .02, 0, { c: ic }); for (let i = 0; i < 8; i++) { const ry = angle(i); made(b, I, 'xrib', 'hrib', [-Math.sin(ry) * (AP - .07), EAVE + .22, -Math.cos(ry) * (AP - .07)], .285, { ry, rx: .16, i: i % 4 }); } }
    // ---------- before anybody has been in here ----------
    if (!cl) { brambles(b, [[-1.9, -1.5, 2.1], [-.6, -2.3, 1.9], [1.1, -2.2, 1.7], [-2.6, .5, 2.2], [-1.6, 1.9, 2.0], [.3, 2.4, 1.9], [-.5, .1, 1.6], [.6, 1.1, 1.3]]); rubble(b, -1.0, 1.2, 1.0, 61); rubble(b, 1.6, -1.4, .7, 62); litter(b, 6.4, 6.4, 63, 120); }
    if (!dm) { const r = RNG(8); for (let i = 0; i < (cl ? 9 : 26); i++) { const a = r() * TAU, q = 1.2 + r() * 1.9; b.geo('glass', new THREE.CircleGeometry(.05 + r() * .11, 3 + Math.floor(r() * 3)), Math.sin(a) * q, .014, Math.cos(a) * q, { rx: -PI / 2 + (r() - .5) * .2, rz: r() * 6 }); } if (cl) litter(b, 6, 6, 64, 26); }
    // ---------- light ----------
    if (lt) wheelLight(b, I, 'xlight', 0, 3.02, 0, TOP - .02, 13); else { hookOnly(b, 0, TOP - .6, 0, TOP); I.lamp(2.15, 1.05, 1.2, 8, { f: 0, day: .2, r: 9 }); Room.lantern(b, 2.15, .98, 1.2, .98); b.box('wood', 2.15, 0, 1.2, .34, .78, .34, { c: [.7, .58, .46] }); b.solid(2.15, 1.2, .36, .36); }
    // ---------- stones for things made of glass, one in each corner between two windows ----------
    for (let i = 1; i < 7; i++) { const a = angle(i) + PI + PI / 8, [x, z] = at(a, RC - .52), h = .98; if (fl) { inside(b, x, 0, z, a + PI, () => { b.geo('marble', lathe([[.21, 0], [.21, .07], [.15, .11], [.12, .4], [.15, .82], [.20, .87], [.20, h - .02], [.185, h], [0, h]], 30), 0, 0, 0, { c: STONE }); b.solid(0, 0, .4, .4); }); } slot(I, 'sum' + i, 'top', x, h, z, a + PI); }
    slot(I, 'sum7', 'seat', -2.15, 0, -.95, 1.25); slot(I, 'sum8', 'seat', -2.15, 0, .95, 1.9); slot(I, 'sum9', 'table', -2.55, 0, 0, PI / 2);
    if (cl) harpIn(b, I, 0, -2.42, 0);
    I.spot('out:mgarden', AP - .15, 1.3, 0, 'Back to the winter garden');
  },
});
Object.assign(MANOR, { msummer: MU });
