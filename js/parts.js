// What you forge for the engine room: boiler ends, cogwheels and connecting rods. They are made at the same forge as arms (craft_forge.js) and by the same steps, but nobody wears them or buys them.
// They live next to the other patterns in DESIGNS, hidden from everything that goes through all of them.
import { THREE, PI, TAU, V3, clamp, lerp, smooth } from './core.js';
import { DESIGNS, m2 } from './designs.js';
import { alloy } from './metal.js';
import { sheet, loft, tone, parts } from './arms.js';
import { lathe, xf, merge, plate, ball, hoop, FRONT, tube } from './shapes.js';

const turned = (p, n = 26) => lathe(p, n), put = (g, geo, m) => { const e = new THREE.Mesh(geo, m); e.castShadow = e.receiveShadow = true; g.add(e); return e; }, UP = new THREE.Quaternion();
const disc = (R, F, nu, nv) => ({ F, R: (u, v) => { const a = u * TAU, r = R * .92 * (1 - v); return [Math.cos(a) * r, Math.sin(a) * r, 0]; }, nu, nv, kind: 'sheet', closed: 1, len: R * 2 });
const nail = (x, y, z, r = .06) => ball(x, y, z, r, 12, [1, 1, .6]), ring = (n, R, z, r, a0 = 0) => [...Array(n)].map((_, i) => nail(Math.cos(a0 + i / n * TAU) * R, Math.sin(a0 + i / n * TAU) * R, z, r));
// The teeth of a wheel: how far out the rim is at this angle
export const TEETH = 16; const tooth = a => { const t = ((a / TAU * TEETH) % 1 + 1) % 1; return smooth(.33, .17, Math.abs(t - .5)); }, cogR = a => 1.32 + .24 * tooth(a);

const A = {
  dome: { name: 'Boiler end', n2: 'boiler ends', mass: 240, base: 900, blurb: 'The round end of a boiler. Everything that wants to get out of a boiler wants to get out of it here.', make() {
    const R = 1.62, F = (u, v) => { const a = u * TAU, k = Math.max(.0006, 1 - v), r = R * k, z = .82 * Math.pow(Math.max(0, 1 - Math.pow(k / .84, 2.3)), .62); return [Math.cos(a) * r, Math.sin(a) * r, z]; };
    return { W: disc(R, F, 72, 26), parts: [sheet(F, 72, 30, .07, { closed: 1 }), ...ring(18, 1.49, .02, .062), ...ring(10, .47, .845, .032, .2)], joints: [[1.05, 1.05, .06], [-1.05, 1.05, .06], [1.05, -1.05, .06], [-1.05, -1.05, .06]], trim: [hoop(R - .02, .062, [0, 0, 0], UP, 84, 10), hoop(.4, .055, [0, 0, .84], UP, 48, 10), xf(turned([[0, 0], [.33, 0], [.34, .03], [.3, .07], [.12, .1], [.1, .16], [0, .17]], 36), [0, 0, .82], FRONT)] };
  } },
  cog: { name: 'Cogwheel', n2: 'cogwheels', mass: 160, base: 700, blurb: 'Sixteen teeth, and every one of them has to be the same as the others. It is the others that notice.', make() {
    const F = (u, v) => { const a = u * TAU, k = Math.max(.0006, 1 - v), r = k > .84 ? lerp(1.32 * .98, cogR(a), (k - .84) / .16) : 1.32 * .98 * k / .84; return [Math.cos(a) * r, Math.sin(a) * r, .26 - .08 * smooth(.3, .38, k) * smooth(.78, .7, k)]; };
    const web = [...Array(5)].map((_, i) => { const a = i / 5 * TAU + .31; return tube([[Math.cos(a) * .38, Math.sin(a) * .38, .16], [Math.cos(a) * 1.02, Math.sin(a) * 1.02, .16]], .1, 6, 10); });
    return { W: disc(1.56, F, 128, 20), parts: [plate(cogR, .26, s => 1 - .5 * smooth(.28, .36, s) * smooth(.86, .79, s), { ns: 26, na: 192, rep: 1 }), ...web], joints: [[.29, .29, .3], [-.29, .29, .3], [.29, -.29, .3], [-.29, -.29, .3]], trim: [xf(turned([[.13, -.26], [.3, -.26], [.32, -.22], [.32, -.13], [.5, -.12], [.52, -.08], [.52, .27], [.5, .31], [.33, .32], [.32, .43], [.3, .47], [.15, .47], [.13, .44], [.13, -.26]], 40), [0, 0, 0], FRONT), ...ring(4, .41, .31, .05, PI / 4)] };
  } },
  rod: { name: 'Connecting rod', n2: 'connecting rods', kind: 'Weapon', mass: 180, base: 800, blurb: 'It turns up-and-down into round-and-round. Philo says that nearly everything is one of the two.', make() {
    const y0 = -.6, L = 5.4, F = (u, v) => { const a = v * TAU, c = Math.cos(a), s = Math.sin(a), e = Math.min(1, Math.sqrt(Math.max(0, Math.sin(PI * clamp(u, .002, .998)) * 9))), w = lerp(.25, .17, u) + .16 * smooth(.12, 0, u) + .11 * smooth(.9, 1, u), t = .13 * (1 - .52 * Math.pow(Math.max(0, 1 - Math.abs(c) * 1.7), .7) * smooth(.1, .17, u) * smooth(.9, .84, u)); return [w * e * Math.sign(c) * Math.pow(Math.abs(c), .6), y0 + L * u, t * e * Math.sign(s) * Math.pow(Math.abs(s), .4)]; };
    const Rw = (u, v) => { const a = v * TAU, c = Math.cos(a), s = Math.sin(a), q = .2 * Math.min(1, Math.sqrt(Math.max(.05, Math.sin(PI * clamp(u, .004, .996)) * 8))); return [Math.sign(c) * Math.pow(Math.abs(c), .5) * q, y0 + L * (.2 + .6 * u), Math.sign(s) * Math.pow(Math.abs(s), .5) * q]; };
    const eye = (y, R, d) => xf(turned([[R * .55, -d], [R * .94, -d], [R, -d + .03], [R, d - .03], [R * .94, d], [R * .55, d], [R * .55, -d]], 40), [0, y, 0], FRONT), bush = (y, R, d) => xf(turned([[R * .34, -d], [R * .6, -d], [R * .62, -d + .03], [R * .62, d - .03], [R * .6, d], [R * .34, d], [R * .34, -d]], 34), [0, y, 0], FRONT);
    return { W: { F, R: Rw, nu: 80, nv: 32, kind: 'loft', len: L }, parts: [loft(F, 96, 36), eye(y0 - .3, .62, .19), eye(y0 + L + .2, .42, .16)], joints: [[.42, y0 - .3, .2], [-.42, y0 - .3, .2], [0, y0 + .12, .2], [0, y0 + L - .08, .18]], trim: [bush(y0 - .3, .62, .23), bush(y0 + L + .2, .42, .2), nail(.43, y0 - .3, .2, .05), nail(-.43, y0 - .3, .2, .05), nail(0, y0 + .12, .15, .05), nail(0, y0 + L - .08, .15, .045)] };
  } },
};
export const PARTS = A, isPart = d => !!A[d], partName = (d, n = 1) => n > 1 ? A[d].n2 : A[d].name.toLowerCase();

for (const d in A) { const D = A[d]; Object.assign(D, { id: d, part: 1, arms: 1, kind: D.kind || 'Part', axis: 'p', R: 3, t: .3, ts: .5, cam: 12, blank: 'arms', plain: 1, build: () => { const P = parts(d); return { parts: P.parts, slots: [], joints: P.joints.map(p => ({ p })) }; }, tone, extra: (g, al, it) => { const P = parts(d); P.tm ||= merge(P.trim); const e = put(g, P.tm, m2(alloy(it?.trim || { cu: .7, sn: .3 }))); e.userData.trim = 1; } }); Object.defineProperty(DESIGNS, d, { value: D, enumerable: false, configurable: true }); }
void V3;
