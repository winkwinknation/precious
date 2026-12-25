// What a stone looks like before anybody has touched it. There are fourteen kinds of lump, and no two of a kind are alike:
// every one gets its own length, thickness, lean and broken corners from its seed, so the same seed is always the same stone.
import { RNG, PI, TAU } from './core.js';

const nrm = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
// n: what it is called when it is small, ordinary or large for its kind (short, long, very long ...). d: what a cutter would say about it.
export const SHAPES = {
  point: { n: ['Squat double pyramid', 'Double pyramid', 'Tall double pyramid'], d: 'Two pyramids, base to base. A round cut wastes the least of it.' },
  column: { n: ['Short column', 'Long column', 'Very long column'], d: 'Six flat sides and a lot of length. A long stepped cut runs from one end to the other.' },
  drum: { n: ['Flat six-sided drum', 'Six-sided drum', 'Tall six-sided drum'], d: 'A slice of a six-sided crystal. Cuts with six or eight sides fit it best.' },
  block: { n: ['Square block', 'Block', 'Long block'], d: 'Shaped like a brick. Any square cut will do well.' },
  pebble: { n: ['Short river pebble', 'River pebble', 'Long river pebble'], d: 'Rounded by water. Ovals and cushions suit it best.' },
  ball: { n: ['Flattened nodule', 'Round nodule', 'Round nodule'], d: 'Round all over and deep. Good for the tall, busy cuts.' },
  plate: { n: ['Thin plate', 'Flat plate', 'Thick plate'], d: 'Wide and thin. Flat cuts keep most of it. Anything deeper throws it away.' },
  drop: { n: ['Short teardrop', 'Teardrop', 'Long teardrop'], d: 'Thick at one end and pointed at the other. A cut with the same shape keeps the most.' },
  sail: { n: ['Thin three-sided crystal', 'Three-sided crystal', 'Thick three-sided crystal'], d: 'Three sides. A square cut would lose every corner.' },
  splinter: { n: ['Splinter', 'Long splinter', 'Very long splinter'], d: 'Narrow, and sharp at both ends. Leave it long and thin.' },
  half: { n: ['Split crystal', 'Split crystal', 'Broad split crystal'], d: 'Half of a broken stone. One side is flat, and the other is round.' },
  shard: { n: ['Thin shard', 'Shard', 'Thick shard'], d: 'A lopsided flake with four corners. It suits lopsided cuts.' },
  five: { n: ['Low five-sided crystal', 'Five-sided crystal', 'Tall five-sided crystal'], d: 'Five sides, which is very rare. A cut with five points suits it best.' },
  twin: { n: ['Flat star twin', 'Star twin', 'Tall star twin'], d: 'Three crystals grown through each other. From above it has six corners, like a star.' },
};
for (const k in SHAPES) SHAPES[k].name = SHAPES[k].n[1];
const ALL = Object.keys(SHAPES), w = s => s.split(' ').flatMap(q => { const [k, n] = q.split(':'); return Array(+n || 1).fill(k); });
// How each kind of gem likes to grow. One stone in five does as it pleases.
const HABIT = { hex: w('column:4 drum:3 splinter pebble shard'), barrel: w('pebble:3 drum:2 ball:2 point half twin'), prism: w('column:3 sail:3 splinter:2 drop half'), octa: w('point:4 sail:2 block:2 five shard'), dodeca: w('ball:3 five:3 block:2 drop pebble'), slab: w('plate:4 twin:2 half:2 shard:2 drop') };
const FIX = { garnet21: 'column', ruby412: 'ball' }; // the first stone, and the last
export function shape(habit, gem, seed) { const f = FIX[gem + seed]; if (f) return f; const r = RNG(seed * 3571 + 29); r(); const a = r(), b = r(), L = a < .2 ? ALL : HABIT[habit]; return L[Math.floor(b * L.length)]; }
const stream = seed => { const r = RNG(seed * 7919 + 13); r(); return r; };
export const shapeName = (k, seed) => { const t = stream(seed)(); return SHAPES[k].n[t < .3 ? 0 : t < .72 ? 1 : 2]; };

const fib = n => [...Array(n)].map((_, i) => { const y = 1 - 2 * (i + .5) / n, q = Math.sqrt(1 - y * y), a = i * 2.39996; return [y, q * Math.cos(a), q * Math.sin(a)]; }); // evenly spread directions, with the poles along x
// A slab with any outline V: walls that touch the outline, and slanted edges above and below. h: half the thickness, up and down. bite: how much the edges take off.
function slab(V, dirs, hu, hd, bite, slope = 1) {
  const out = [], s2 = a => { let m = -9; for (const [x, z] of V) m = Math.max(m, x * Math.cos(a) + z * Math.sin(a)); return m; };
  for (const a of dirs) { const s = s2(a), c = Math.cos(a), q = Math.sin(a), l = Math.hypot(1, slope); out.push([c, 0, q, s], [c, slope, q, s + hu * slope - bite * l], [c, -slope, q, s + hd * slope - bite * l]); }
  out.push([0, 1, 0, hu], [0, -1, 0, hd]); return out;
}
const spread = (n, off = 0) => [...Array(n)].map((_, i) => (i + off) / n * TAU), sideDirs = V => V.map((p, i) => { const q = V[(i + 1) % V.length]; return Math.atan2(p[0] - q[0], q[1] - p[1]); });
// Each returns planes [x, y, z, d], all the points where xX + yY + zZ = d. t runs from 0 to 1 and is the one that the name goes by.
const MAKE = {
  point(r, t) { const L = [], g1 = .6 + .2 * t, g2 = .66 + .16 * r(), e = 1 + .16 * r(); for (let i = 0; i < 8; i++) for (const [s, g] of [[1, g1], [-1, g2]]) { const a = (i + r() * .16) / 8 * TAU; L.push([Math.sin(g) * Math.cos(a) / e, s * Math.cos(g), Math.sin(g) * Math.sin(a), Math.sin(g) * (.98 + r() * .04)]); } L.push([0, 1, 0, Math.tan(g1) * (.62 + .33 * r())], [.03, -1, 0, Math.tan(g2) * (.86 + .2 * r())]); return L; },
  column(r, t) { const L = [], W = .72, len = 1.0 + 1.1 * t, f = .84 + .16 * r(); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + PI / 6; L.push([0, Math.cos(a), Math.sin(a) / f, W * (.96 + r() * .08)]); } for (const q of [1, -1]) { const p = .02 + r() * r() * .5; L.push([q, (r() - .5) * .12, (r() - .5) * .12, len]); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; L.push([q * 1.2, Math.cos(a), Math.sin(a), 1.2 * len + W * .98 - p - r() * .08]); } } return L; },
  drum(r, t) { const h = .44 + .42 * t, V = spread(6).map(a => [Math.cos(a) * 1.08, Math.sin(a) * 1.08]), D = spread(6, .5); return slab(V, D, h, h * (.8 + .2 * r()), .03 + .12 * r(), 1.1).map(q => (q[3] *= .97 + r() * .05, q)); },
  block(r, t) { const x = .86 + .5 * t, y = .7 + .24 * r(), z = .88, L = []; for (const q of [1, -1]) { L.push([q, .05 * r(), .05 * r(), x], [.05 * r(), q, 0, y], [0, .05 * r(), q, z]); for (const s of [1, -1]) L.push([q, 0, s, x + z - .16 - .3 * r() * r()], [q, s, 0, x + y - .1 - .2 * r() * r()], [0, q, s, y + z - .1 - .2 * r() * r()]); } return L; },
  pebble(r, t) { const s = [1.05 + .5 * t, .64 + .24 * r(), .9]; return fib(26).map(n => [n[0] / s[0], n[1] / s[1], n[2] / s[2], .97 + r() * .05]); },
  ball(r, t) { const s = [1, .78 + .26 * t, .96 + .08 * r()]; return fib(26).map(n => [n[0] / s[0], n[1] / s[1], n[2] / s[2], .95 + r() * .08]); },
  plate(r, t) { const n = 6 + Math.floor(r() * 4), e = 1 + .3 * r(), h = .24 + .2 * t, V = spread(n, r()).map(a => { const q = 1.1 + r() * .16; return [Math.cos(a) * q * e, Math.sin(a) * q]; }); return slab(V, sideDirs(V), h, h * .9, .03 + .08 * r()); },
  drop(r, t) { const a = 1.0 + .5 * t, y = .72 + .24 * r(); return fib(32).map(n => [n[0], n[1] / y, n[2], Math.max(-.35 * n[0] + .78, a * n[0] + .07) * (.985 + r() * .03)]); },
  sail(r, t) { const h = .24 + .24 * t, V = spread(3).flatMap(a => [-.16, .16].map(q => [Math.cos(a + q) * (1.1 + r() * .1), Math.sin(a + q) * (1.1 + r() * .1)])), D = [...spread(3, .5).flatMap(a => [a - .17, a + .17]), ...spread(3)]; return slab(V.concat(spread(3, .5).map(a => [Math.cos(a) * .7, Math.sin(a) * .7])), D, h, h * (.8 + .2 * r()), .03 + .06 * r()); },
  splinter(r, t) { const l = 1.2 + .5 * t, b = .42 + .14 * r(), h = b * (.72 + .3 * r()), V = [...Array(17)].flatMap((_, i) => { const x = i / 8 - 1; return [[x * l, b * (1 - x * x)], [x * l, -b * (1 - x * x)]]; }), k = Math.atan(2 * b / l), D = [1, -1].flatMap(s => [-.97, -.38, .38, .97].map(q => s * (PI / 2 + q * k))); return slab(V, D, h, h, .02 + .05 * r()).concat([[1, 0, 0, l * .97], [-1, 0, 0, l * (.9 + .07 * r())]]); },
  half(r, t) { const f = .02 + .3 * t, h = .34 + .22 * r(), V = [...Array(15)].map((_, i) => { const a = (i / 14 - .5) * PI; return [Math.cos(a) * (1 - .1 * r()), Math.sin(a)]; }).concat([[-f, 1], [-f, -1]]); return slab(V, [PI, ...[-1.35, -.9, -.45, 0, .45, .9, 1.35]], h, h * (.8 + .2 * r()), .02 + .07 * r()); },
  shard(r, t) { const h = .22 + .2 * t, c = -.12 + (r() - .5) * .2, V = [[1.1, 0], [c, .62 + .16 * r()], [-.72 - .2 * r(), .06 * r()], [c + (r() - .5) * .16, -.62 - .16 * r()]]; return slab(V, sideDirs(V), h, h * (.75 + .25 * r()), .02 + .05 * r()); },
  five(r, t) { const h = .46 + .3 * t, V = spread(5).map(a => { const q = 1.08 + r() * .08; return [Math.cos(a) * q, Math.sin(a) * q]; }); return slab(V, sideDirs(V), h, h * (.85 + .15 * r()), .06 + .12 * r(), .9); },
  twin(r, t) { const L = [], g = .66 + .16 * t; for (let i = 0; i < 6; i++) { const a = (i + r() * .1) / 6 * TAU; for (const s of [1, -1]) L.push([Math.sin(g) * Math.cos(a), s * Math.cos(g), Math.sin(g) * Math.sin(a), Math.sin(g) * (.98 + r() * .04)]); L.push([Math.cos(a), 0, Math.sin(a), .88 + r() * .04]); } L.push([0, 1, 0, Math.tan(g) * (.6 + .3 * r())], [0, -1, 0, Math.tan(g) * (.75 + .25 * r())]); return L; },
};
// The planes of one stone, before any chips. poly, support and volume come from gems.js.
export function lump(k, seed, { polyhedron, support, volume }) {
  const r = stream(seed), t = r(), P = MAKE[k](r, t).map(([x, y, z, d]) => { const l = Math.hypot(x, y, z); return { n: [x / l, y / l, z / l], d: d / l, f: .85, rough: 1 }; });
  let F = polyhedron(P); const m = 3 + Math.floor(r() * 5), big = r() < .4; for (let i = 0; i < m; i++) { const a = r() * TAU, y = r() * 1.6 - .8, q = Math.sqrt(1 - y * y), n = nrm([q * Math.cos(a), y, q * Math.sin(a)]), s = support(F, n), e = i || !big ? .92 + r() * .065 : .8 + r() * .1; P.push({ n, d: s * e, f: .85, rough: 1 }); } // broken bits
  F = polyhedron(P); let far = 0; for (const f of F) for (const p of f.poly) far = Math.max(far, Math.hypot(...p)); const s = Math.min(Math.cbrt(3.2 / volume(F)), 1.62 / far); for (const p of P) p.d *= s; return P;
}
