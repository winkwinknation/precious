// Gem species, facet geometry (real plane cutting) and a ray-traced gem shader.
import { THREE, RNG, PI, TAU, clamp, lerp, V3, GLSL_NOISE, studioEnv, uTime } from './core.js';


// ---- rough.js
const $rough = (() => {
// What a stone looks like before anybody has touched it. There are fourteen kinds of lump, and no two of a kind are alike:
// every one gets its own length, thickness, lean and broken corners from its seed, so the same seed is always the same stone.


const nrm = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
// n: what it is called when it is small, ordinary or large for its kind (short, long, very long ...). d: what a cutter would say about it.
const SHAPES = {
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
function shape(habit, gem, seed) { const f = FIX[gem + seed]; if (f) return f; const r = RNG(seed * 3571 + 29); r(); const a = r(), b = r(), L = a < .2 ? ALL : HABIT[habit]; return L[Math.floor(b * L.length)]; }
const stream = seed => { const r = RNG(seed * 7919 + 13); r(); return r; };
const shapeName = (k, seed) => { const t = stream(seed)(); return SHAPES[k].n[t < .3 ? 0 : t < .72 ? 1 : 2]; };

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
function lump(k, seed, { polyhedron, support, volume }) {
  const r = stream(seed), t = r(), P = MAKE[k](r, t).map(([x, y, z, d]) => { const l = Math.hypot(x, y, z); return { n: [x / l, y / l, z / l], d: d / l, f: .85, rough: 1 }; });
  let F = polyhedron(P); const m = 3 + Math.floor(r() * 5), big = r() < .4; for (let i = 0; i < m; i++) { const a = r() * TAU, y = r() * 1.6 - .8, q = Math.sqrt(1 - y * y), n = nrm([q * Math.cos(a), y, q * Math.sin(a)]), s = support(F, n), e = i || !big ? .92 + r() * .065 : .8 + r() * .1; P.push({ n, d: s * e, f: .85, rough: 1 }); } // broken bits
  F = polyhedron(P); let far = 0; for (const f of F) for (const p of f.poly) far = Math.max(far, Math.hypot(...p)); const s = Math.min(Math.cbrt(3.2 / volume(F)), 1.62 / far); for (const p of P) p.d *= s; return P;
}
return { SHAPES, shape, shapeName, lump };
})();
const { SHAPES, shape, shapeName, lump } = $rough;

// tint: light that survives one unit of travel. price: crowns per carat (clean, well cut).
// fx: 1 two colours, 2 play of colour, 3 milky sheen, 4 inner fire, 5 shifting colour, 6 stars inside, 7 sunrise, 8 moving water. t2, t3: further colours. d: a line for the tray.
// 9 bands, 10 a cat's eye, 11 flecks, 12 drifting sparks, 13 a heartbeat, 14 frost, 15 a slit eye, 16 a growing seed.
// deep: found only under the iron lid, on that level (0: in no wall at all, the crabs carry it). Their tier is above every ordinary one, so that nothing up here asks for them by accident; hard is the wheel they need.
export const GEMS = {
  citrine: { name: 'Citrine', ior: 1.55, disp: .013, tint: [.97, .74, .2], price: 5, tier: 1, habit: 'hex', css: '#e8a92e' },
  amethyst: { name: 'Amethyst', ior: 1.55, disp: .013, tint: [.66, .36, .9], price: 6, tier: 1, habit: 'hex', css: '#9a5fd0' },
  garnet: { name: 'Garnet', ior: 1.79, disp: .024, tint: [.82, .16, .13], price: 9, tier: 1, habit: 'dodeca', css: '#a8201c' },
  peridot: { name: 'Peridot', ior: 1.67, disp: .02, tint: [.68, .86, .24], price: 12, tier: 1, habit: 'slab', css: '#a3c63c' },
  topaz: { name: 'Topaz', ior: 1.62, disp: .014, tint: [.6, .86, .98], price: 15, tier: 2, habit: 'prism', css: '#8fd0ee' },
  aquamarine: { name: 'Aquamarine', ior: 1.58, disp: .014, tint: [.62, .93, .92], price: 18, tier: 2, habit: 'hex', css: '#8adcd6' },
  tourmaline: { name: 'Tourmaline', ior: 1.63, disp: .017, tint: [.95, .4, .62], price: 22, tier: 2, habit: 'prism', css: '#e8679b' },
  sapphire: { name: 'Sapphire', ior: 1.77, disp: .018, tint: [.14, .3, .9], price: 55, tier: 2, habit: 'barrel', css: '#2451c4' },
  emerald: { name: 'Emerald', ior: 1.58, disp: .014, tint: [.12, .78, .42], price: 62, tier: 2, habit: 'hex', css: '#1fa562' },
  ruby: { name: 'Ruby', ior: 1.77, disp: .018, tint: [.93, .13, .22], price: 78, tier: 3, habit: 'barrel', css: '#d3143a' },
  alexandrite: { name: 'Alexandrite', ior: 1.75, disp: .015, tint: [.55, .4, .7], price: 115, tier: 3, habit: 'slab', css: '#7d5fa8' },
  diamond: { name: 'Diamond', ior: 2.42, disp: .044, tint: [.985, .985, .975], price: 150, tier: 3, habit: 'octa', css: '#dfe9f2' },
  smoky: { name: 'Smoky quartz', ior: 1.55, disp: .013, tint: [.66, .47, .31], price: 4, tier: 1, habit: 'hex', css: '#7d5c3f', d: 'Brown and clear, and very common.' },
  rosequartz: { name: 'Rose quartz', ior: 1.55, disp: .013, tint: [.97, .7, .74], price: 5, tier: 1, habit: 'hex', css: '#eeb0b8', d: 'A soft pink, and nearly always a little cloudy.' },
  moonstone: { name: 'Moonstone', ior: 1.52, disp: .012, tint: [.88, .92, .97], t2: [.3, .58, 1], fx: 3, price: 10, tier: 1, habit: 'slab', css: '#c9d9ee', d: 'A blue light slides across it when you tilt it.' },
  ametrine: { name: 'Ametrine', ior: 1.55, disp: .013, tint: [.6, .28, .88], t2: [.99, .74, .16], fx: 1, price: 20, tier: 2, habit: 'hex', css: '#b98a7c', d: 'Amethyst at one end, citrine at the other.' },
  spinel: { name: 'Flame spinel', ior: 1.72, disp: .02, tint: [.98, .33, .17], price: 34, tier: 2, habit: 'octa', css: '#f0523a', d: 'Many of the rubies in old crowns are really spinels.' },
  tanzanite: { name: 'Tanzanite', ior: 1.69, disp: .021, tint: [.36, .31, .93], price: 88, tier: 3, habit: 'prism', css: '#5a4fd6', d: 'Violet from one side and blue from the other.' },
  blackopal: { name: 'Black opal', ior: 1.45, disp: .01, tint: [.2, .22, .32], t2: [1, 1, 1], fx: 2, price: 105, tier: 3, habit: 'slab', css: '#33507a', d: 'A dark stone with flashes of every colour.' },
  padparadscha: { name: 'Padparadscha', ior: 1.77, disp: .018, tint: [.99, .55, .4], price: 175, tier: 4, habit: 'barrel', css: '#f58d6c', d: 'A sapphire between pink and orange.' },
  paraiba: { name: 'Paraiba tourmaline', ior: 1.63, disp: .017, tint: [.08, .9, .87], price: 190, tier: 4, habit: 'prism', css: '#19ddd6', d: 'A little copper in the stone makes it glow bright blue.' },
  tidestone: { name: 'Tidestone', ior: 1.66, disp: .02, tint: [.1, .6, .74], t2: [.5, 1, .92], fx: 8, price: 240, tier: 4, habit: 'barrel', css: '#2fa0b0', d: 'It\u2019s only found under still water, and it shimmers like the surface of a lake.' },
  aurorite: { name: 'Aurorite', ior: 1.74, disp: .03, tint: [.14, .96, .52], t2: [.78, .24, .98], fx: 5, price: 330, tier: 5, habit: 'hex', css: '#58d0a8', d: 'It changes between green and violet, depending on where you stand.' },
  caldmerite: { name: 'Caldmerite', ior: 1.79, disp: .026, tint: [1, .7, .14], t2: [.03, .66, .7], fx: 1, price: 380, tier: 5, habit: 'dodeca', css: '#8fa860', d: 'The gold runs into sea-green. It has never been found anywhere but here.' },
  reddiamond: { name: 'Red diamond', ior: 2.42, disp: .044, tint: [.93, .13, .17], price: 420, tier: 5, habit: 'octa', css: '#c81f2e', d: 'Most cutters go their whole lives without seeing one.' },
  cinderheart: { name: 'Cinderheart', ior: 1.8, disp: .022, tint: [.62, .09, .05], t2: [1, .4, .05], fx: 4, price: 560, tier: 6, habit: 'dodeca', css: '#ff6a1a', d: 'There\u2019s an orange glow in the middle, like a coal that is still burning.' },
  bluediamond: { name: 'Blue diamond', ior: 2.42, disp: .044, tint: [.42, .68, .99], price: 620, tier: 6, habit: 'octa', css: '#8fbdf0', d: 'Ice, with a piece of the sky in it.' },
  nightglass: { name: 'Nightglass', ior: 1.6, disp: .02, tint: [.2, .2, .52], t2: [.8, .9, 1], fx: 6, price: 900, tier: 7, habit: 'slab', css: '#2a2f78', d: 'Black, with small bright points in it like a night sky.' },
  dawnstone: { name: 'Dawnstone', ior: 1.9, disp: .036, tint: [.99, .46, .5], t2: [1, .84, .4], t3: [.52, .78, 1], fx: 7, price: 1150, tier: 7, habit: 'octa', css: '#ffc09a', d: 'Yellow, orange and pink, like a sunrise.' },
  // The Nethershaft.
  bloodstone: { name: 'Bloodstone', ior: 1.54, disp: .012, tint: [.1, .3, .2], t2: [.86, .07, .05], fx: 11, price: 38, tier: 11, deep: 1, hard: 2, habit: 'slab', css: '#2c5a44', d: 'Dark green with red spots.' },
  tigereye: { name: 'Tiger\u2019s eye', ior: 1.55, disp: .012, tint: [.3, .15, .04], t2: [1, .68, .2], fx: 10, price: 48, tier: 11, deep: 1, hard: 2, habit: 'prism', css: '#b5782a', d: 'A band of golden light moves across it when you turn it.' },
  malachite: { name: 'Malachite', ior: 1.68, disp: .012, tint: [.02, .2, .1], t2: [.24, .86, .5], fx: 9, price: 67, tier: 11, deep: 1, hard: 2, habit: 'barrel', css: '#1f9a62', d: 'It has rings like a tree. It grew one drop of water at a time.' },
  spessartine: { name: 'Spessartine', ior: 1.8, disp: .027, tint: [1, .5, .1], price: 180, tier: 11, deep: 1, hard: 3, habit: 'dodeca', css: '#f28a1c', d: 'A bright orange garnet.' },
  zircon: { name: 'Blue zircon', ior: 1.95, disp: .039, tint: [.36, .8, .97], price: 210, tier: 11, deep: 1, hard: 3, habit: 'octa', css: '#5cc4ec', d: 'One of the oldest stones in the ground.' },
  lapis: { name: 'Lapis lazuli', ior: 1.5, disp: .012, tint: [.03, .08, .5], t2: [1, .74, .28], fx: 11, price: 74, tier: 12, deep: 2, hard: 3, habit: 'slab', css: '#2340a8', d: 'Painters used to grind it up for the blue in their pictures. The gold in it is fool\u2019s gold.' },
  iolite: { name: 'Iolite', ior: 1.55, disp: .017, tint: [.3, .3, .82], t2: [.86, .74, .44], fx: 5, price: 130, tier: 12, deep: 2, hard: 3, habit: 'prism', css: '#5a5cc8', d: 'Violet from one side and straw yellow from the other.' },
  chrysoberyl: { name: 'Cat\u2019s eye', ior: 1.75, disp: .015, tint: [.4, .33, .07], t2: [1, .95, .6], fx: 10, price: 215, tier: 12, deep: 2, hard: 4, habit: 'barrel', css: '#c9b04a', d: 'It has one bright line down the middle, like the eye of a cat.' },
  sphene: { name: 'Sphene', ior: 1.95, disp: .062, tint: [.74, .9, .26], price: 295, tier: 12, deep: 2, hard: 4, habit: 'slab', css: '#b8cf3c', d: 'It throws more colours than a diamond does, but it chips easily.' },
  sporelight: { name: 'Sporelight', ior: 1.62, disp: .02, tint: [.24, .7, .62], t2: [.66, 1, .72], fx: 12, price: 430, tier: 12, deep: 2, hard: 4, habit: 'hex', css: '#6fe0b4', d: 'Green, with small points of light in it. It comes from the Lantern Wood.' },
  jet: { name: 'Jet', ior: 1.66, disp: .01, tint: [.012, .011, .014], price: 130, tier: 13, deep: 3, hard: 4, habit: 'prism', css: '#2a2830', d: 'It used to be wood. It\u2019s deep black, and it weighs almost nothing.' },
  morganite: { name: 'Morganite', ior: 1.58, disp: .014, tint: [.99, .72, .62], price: 310, tier: 13, deep: 3, hard: 4, habit: 'hex', css: '#f4b8a4', d: 'A close relative of the emerald, but pink.' },
  marrowstone: { name: 'Marrowstone', ior: 1.6, disp: .014, tint: [.96, .9, .76], t2: [1, .5, .3], fx: 3, price: 455, tier: 13, deep: 3, hard: 5, habit: 'barrel', css: '#e8d8b4', d: 'It only grows inside very old bones, and it\u2019s always a little warm.' },
  taaffeite: { name: 'Taaffeite', ior: 1.72, disp: .019, tint: [.8, .62, .92], price: 540, tier: 13, deep: 3, hard: 5, habit: 'octa', css: '#c49be0', d: 'For a long time people thought that these were spinels, because they look almost the same.' },
  wyrmseye: { name: 'Wyrm\u2019s eye', ior: 1.78, disp: .024, tint: [.5, .3, .02], t2: [1, .78, .1], fx: 15, price: 720, tier: 13, deep: 3, hard: 5, habit: 'dodeca', css: '#e0a020', d: 'It has a bright spot that looks like an eye.' },
  kunzite: { name: 'Kunzite', ior: 1.67, disp: .017, tint: [.94, .64, .9], price: 480, tier: 14, deep: 4, hard: 5, habit: 'slab', css: '#e6a8e0', d: 'A soft pink. It glows for a moment after you put the lamp out.' },
  euclase: { name: 'Euclase', ior: 1.65, disp: .016, tint: [.42, .72, .96], t2: [.94, .98, 1], fx: 1, price: 720, tier: 14, deep: 4, hard: 5, habit: 'prism', css: '#8ac4f0', d: 'Deep blue at one end, and as pale as ice at the other.' },
  grandidierite: { name: 'Grandidierite', ior: 1.62, disp: .018, tint: [.1, .74, .68], price: 1070, tier: 14, deep: 4, hard: 6, habit: 'prism', css: '#2cbcae', d: 'So rare that many jewellers have never heard of it.' },
  rimefire: { name: 'Rimefire', ior: 1.84, disp: .04, tint: [.72, .88, .99], t2: [.5, .86, 1], fx: 14, price: 1375, tier: 14, deep: 4, hard: 6, habit: 'hex', css: '#a8dcff', d: 'White, with a pattern like frost inside.' },
  stillwater: { name: 'Stillwater', ior: 1.33, disp: .012, tint: [.5, .82, .92], t2: [.86, .97, 1], fx: 8, price: 1630, tier: 14, deep: 4, hard: 6, habit: 'barrel', css: '#9ad8ea', d: 'Pale blue and perfectly clear. It comes from under the ice of the Frozen Sea.' },
  painite: { name: 'Painite', ior: 1.8, disp: .029, tint: [.72, .14, .06], price: 1255, tier: 15, deep: 5, hard: 7, habit: 'barrel', css: '#a83016', d: 'One of the rarest stones in the world.' },
  blackdiamond: { name: 'Black diamond', ior: 2.42, disp: .044, tint: [.02, .02, .025], t2: [1, 1, 1], fx: 11, price: 1470, tier: 15, deep: 5, hard: 7, habit: 'octa', css: '#3a3a44', d: 'It fell from the sky. It\u2019s so hard that it ruins most wheels.' },
  musgravite: { name: 'Musgravite', ior: 1.72, disp: .021, tint: [.52, .46, .62], t2: [.72, .92, .84], fx: 5, price: 1640, tier: 15, deep: 5, hard: 8, habit: 'octa', css: '#8a84a4', d: 'It looks grey at first, but it has every other colour in it.' },
  heartstone: { name: 'Rootheart', ior: 1.76, disp: .024, tint: [.6, .03, .08], t2: [1, .16, .12], fx: 13, price: 1985, tier: 15, deep: 5, hard: 8, habit: 'dodeca', css: '#e0203a', d: 'It beats slowly, about four times a minute.' },
  worldseed: { name: 'Worldseed', ior: 1.88, disp: .034, tint: [.5, .9, .62], t2: [.6, 1, .3], t3: [1, .9, .5], fx: 16, price: 2625, tier: 15, deep: 5, hard: 8, habit: 'barrel', css: '#90e070', d: 'It has something in it that looks like a small plant with a root and two leaves.' },
  shellopal: { name: 'Shell opal', ior: 1.46, disp: .012, tint: [.8, .72, .7], t2: [1, 1, 1], fx: 2, price: 150, tier: 11, deep: 0, crab: 1, hard: 3, habit: 'slab', css: '#e8b8c8', d: 'Gem crabs make them, the way that oysters make pearls.' },
  slagglass: { name: 'Slag glass', ior: 1.54, disp: .012, tint: [.12, .34, .52], t2: [.55, .84, .80], t3: [.34, .20, .50], fx: 21, price: 24, tier: 11, deep: 0, slag: 1, hard: 1, habit: 'slab', css: '#4f8fb0', d: 'It was a ruined bar once. Now it looks like a stormy sea from a long way up.' },
  larimar: { name: 'Larimar', ior: 1.60, disp: .012, tint: [.20, .62, .78], t2: [.94, 1, 1], fx: 22, price: 280, tier: 10.6, by: 15, hard: 3, habit: 'slab', css: '#6cc3d8', d: 'Blue and white, like the bottom of a shallow sea when the sun is shining on it.' },
  glimmer: { name: 'Glimmer quartz', ior: 1.55, disp: .013, tint: [.88, .97, 1], t2: [.08, .62, 1], fx: 12, price: 350, tier: 10.6, by: 15, hard: 4, habit: 'hex', css: '#9fdcf0', d: 'As clear as water. In the dark you can see little blue lights in it, and they move.' },
  fluorite: { name: 'Rainbow fluorite', ior: 1.44, disp: .008, tint: [.44, .18, .86], t2: [.12, .74, .56], t3: [.96, .93, .86], fx: 23, price: 290, tier: 10.7, by: 16, hard: 4, habit: 'octa', css: '#8a6fd0', d: 'Violet, green and clear in straight bands, like the flag of a very cheerful country.' },
  dioptase: { name: 'Dioptase', ior: 1.68, disp: .036, tint: [.02, .60, .40], price: 370, tier: 10.7, by: 16, hard: 5, habit: 'prism', css: '#0f9a72', d: 'Greener than an emerald. A trader once sold a whole box of it as emeralds, and nobody noticed for thirty years.' },
  ammolite: { name: 'Ammolite', ior: 1.60, disp: .012, tint: [.90, .12, .04], t2: [.10, .74, .20], t3: [1, .66, .08], fx: 24, price: 760, tier: 10.8, by: 17, hard: 5, habit: 'slab', css: '#c8562f', d: 'The shell of an animal that has been dead for seventy million years. It shines in red, green and gold.' },
  demantoid: { name: 'Demantoid', ior: 1.89, disp: .057, tint: [.34, .80, .16], price: 920, tier: 10.8, by: 17, hard: 6, habit: 'dodeca', css: '#7cc44a', d: 'A green garnet that sparkles more than a diamond does. The best ones have something in them that looks like a horse\u2019s tail.' },
  amber: { name: 'Amber', ior: 1.54, disp: .010, tint: [1, .50, .07], t2: [.10, .040, .012], fx: 25, price: 860, tier: 10.9, by: 18, hard: 5, habit: 'slab', css: '#e89a2c', d: 'The resin of a tree, a very long time old. If you look closely, there is something different inside every piece.' },
  emberglass: { name: 'Emberglass', ior: 1.52, disp: .012, tint: [.045, .016, .014], t2: [1.7, .30, .035], fx: 27, price: 960, tier: 10.92, by: 19, hard: 5, habit: 'slab', css: '#c23a1e', d: 'Black glass, and there\u2019s a red fire inside that never burns anything and never goes out.' },
  ashdiamond: { name: 'Ash diamond', ior: 2.42, disp: .030, tint: [.30, .30, .32], t2: [1, .95, .86], fx: 19, price: 1680, tier: 10.95, by: 19, hard: 7, habit: 'octa', css: '#8c8c94', d: 'Grey, like the place that it comes from. Hold it to the light, and a star with six rays opens in it.' },
  drownedpearl: { name: 'Drowned pearl', ior: 1.56, disp: .008, tint: [.055, .062, .085], t2: [.55, .90, .85], fx: 28, price: 1240, tier: 10.92, by: 20, hard: 4, habit: 'dodeca', css: '#4a5a72', d: 'A pearl as black as the water that it grew in, with green and violet on its skin.' },
  lanternstone: { name: 'Lanternstone', ior: 1.62, disp: .016, tint: [.42, .66, .82], t2: [.52, .92, 1.1], fx: 29, price: 1980, tier: 10.95, by: 20, hard: 6, habit: 'hex', css: '#9ccfe8', d: 'It\u2019s pale blue, and it gives back at night what it has seen of the day.' },
  fulgurite: { name: 'Fulgurite', ior: 1.50, disp: .016, tint: [.62, .70, .80], t2: [.55, .85, 1.7], fx: 30, price: 1240, tier: 10.93, by: 21, hard: 5, habit: 'prism', css: '#a9c4e6', d: 'Glass that lightning has made out of the rock. The lightning is still inside, and now and then it flashes.' },
  stormopal: { name: 'Storm opal', ior: 1.46, disp: .012, tint: [.020, .030, .072], t2: [.05, .16, .95], t3: [.34, .72, 1.15], fx: 31, price: 2150, tier: 10.95, by: 21, hard: 6, habit: 'slab', css: '#33508e', d: 'As dark as a thundercloud. When you turn it, a blue light runs right through it.' },
  redberyl: { name: 'Red beryl', ior: 1.58, disp: .030, tint: [.90, .022, .10], price: 1680, tier: 10.94, by: 22, hard: 6, habit: 'hex', css: '#d2183c', d: 'An emerald is green, and this is the same stone in red. It only grows where the rock has been liquid, and there\u2019s very little of it.' },
  rainbowobsidian: { name: 'Rainbow obsidian', ior: 1.50, disp: .010, tint: [.016, .014, .018], t2: [.95, .85, .95], fx: 32, price: 1320, tier: 10.93, by: 22, hard: 5, habit: 'slab', css: '#5a3f78', d: 'Black glass from the river. In the light it has rings in every colour, like a drop of oil on a wet street.' },
  mossagate: { name: 'Moss agate', ior: 1.54, disp: .010, tint: [.60, .66, .62], t2: [.030, .235, .055], fx: 33, price: 1420, tier: 10.94, by: 23, hard: 5, habit: 'slab', css: '#7fa088', d: 'It looks as if somebody had put a very small garden into a block of ice. Nothing in there was ever alive.' },
  rhodolite: { name: 'Rhodolite', ior: 1.76, disp: .030, tint: [.78, .060, .34], price: 1860, tier: 10.95, by: 23, hard: 6, habit: 'dodeca', css: '#c2316e', d: 'A garnet the colour of raspberries, and as clear as water. The gardeners of Dun Orrin used to say that it grew under roses.' },
  mawivory: { name: 'Maw ivory', ior: 1.54, disp: .004, tint: [.95, .70, .38], t2: [.50, .17, .10], fx: 35, price: 1700, tier: 10.98, by: 25, hard: 4, habit: 'barrel', css: '#e6cfa6', d: 'It isn\u2019t a stone. It\u2019s a tooth, and a very old one. When you turn it, two sets of fine lines slide across each other.' },
  kyawthuite: { name: 'Kyawthuite', ior: 2.24, disp: .055, tint: [1, .57, .10], price: 3000, tier: 10.99, by: 25, hard: 5, habit: 'octa', css: '#ff6a1c', d: 'Orange like a fire that has burned down, and so heavy that you think somebody is playing a trick on you. Up in the daylight, only one has ever been found.' },
  scapolite: { name: 'Scapolite', ior: 1.57, disp: .019, tint: [.96, .70, .16], t2: [.70, .48, .88], fx: 5, price: 1560, tier: 10.96, by: 24, hard: 5, habit: 'prism', css: '#e6b63c', d: 'Honey yellow from the front, and a pale violet from the side. The shepherds of Dun Orrin carried a piece of it in their pockets, to see whether the sun would come out.' },
  hauyne: { name: 'Hauyne', ior: 1.50, disp: .018, tint: [.035, .16, .92], fx: 34, price: 2250, tier: 10.97, by: 24, hard: 5, habit: 'dodeca', css: '#2a62f0', d: 'Such a bright blue that you look for the lamp behind it. Everywhere else it is never larger than a lentil.' },
  opalwood: { name: 'Opalwood', ior: 1.46, disp: .012, tint: [.30, .15, .07], t2: [.10, .62, .95], t3: [.95, .42, .12], fx: 26, price: 1120, tier: 10.9, by: 18, hard: 6, habit: 'slab', css: '#5a8fa8', d: 'It was wood, and then it turned to opal, one ring after another. You can still count how old the tree was.' },
  // From the levels beside the main shaft (by: which one, see beside.js). The tier is 10 and a bit, so that no shop has them before you do: the bit says how rare they are.
  hackmanite: { name: 'Hackmanite', ior: 1.48, disp: .014, tint: [.93, .74, .95], t2: [.95, .30, .98], fx: 17, price: 34, tier: 10.2, by: 12, hard: 1, habit: 'dodeca', css: '#d9a0e6', d: 'Hold it up to a lamp, and it soaks up the light and glows violet for a long while afterwards.' },
  rhodochrosite: { name: 'Rhodochrosite', ior: 1.7, disp: .015, tint: [.78, .10, .20], t2: [1, .80, .82], fx: 9, price: 42, tier: 10.2, by: 12, hard: 2, habit: 'barrel', css: '#e0607a', d: 'It has bands of dark and light pink. It grew inside the salt, one thin layer after another.' },
  labradorite: { name: 'Labradorite', ior: 1.57, disp: .012, tint: [.10, .115, .135], t2: [.10, .55, 1], t3: [1, .66, .12], fx: 18, price: 205, tier: 10.5, by: 13, hard: 4, habit: 'slab', css: '#3d6fa8', d: 'It looks like a grey pebble. Then you turn it a little, and it flashes blue and gold.' },
  starsapphire: { name: 'Star sapphire', ior: 1.77, disp: .018, tint: [.10, .17, .55], t2: [.88, .94, 1], fx: 19, price: 310, tier: 10.5, by: 13, hard: 5, habit: 'barrel', css: '#4a62c0', d: 'There\u2019s a star of light on it with six rays, and it moves when you move.' },
  aventurine: { name: 'Aventurine', ior: 1.55, disp: .013, tint: [.10, .34, .15], t2: [1, .86, .42], fx: 20, price: 235, tier: 10.4, by: 14, hard: 3, habit: 'slab', css: '#4f9a54', d: 'Green, and full of tiny flakes that glitter like gold.' },
  honeyopal: { name: 'Honey opal', ior: 1.45, disp: .012, tint: [.86, .50, .12], t2: [1, 1, 1], fx: 2, price: 310, tier: 10.4, by: 14, hard: 4, habit: 'slab', css: '#e0983c', d: 'The colour of honey, with green and red sparks in it. You only find it in old combs.' },
  // Stones from far away. None of them is found in the mine: the Magpie brings them. hard: the wheel it takes. at: the permit before the purser shows you one.
  fireopal: { name: 'Fire opal', ior: 1.45, disp: .012, tint: [1, .42, .08], price: 30, tier: 9, far: 1, hard: 2, at: 0, habit: 'slab', css: '#ff6a1c', d: 'A fiery orange-red stone from the ice coast.' },
  sunstone: { name: 'Sunstone', ior: 1.54, disp: .013, tint: [.98, .6, .3], t2: [1, .85, .45], fx: 3, price: 66, tier: 9, far: 1, hard: 2, at: 1, habit: 'hex', css: '#f0a050', d: 'Violet, with a warm shine that moves when you do. Sailors used to steer by it.' },
  benitoite: { name: 'Benitoite', ior: 1.76, disp: .046, tint: [.24, .42, .98], price: 150, tier: 9, far: 1, hard: 3, at: 2, habit: 'octa', css: '#3f6cf0', d: 'As blue as a sapphire, with more fire than a diamond.' },
  greendiamond: { name: 'Green diamond', ior: 2.42, disp: .044, tint: [.5, .96, .6], price: 400, tier: 9, far: 1, hard: 5, at: 4, habit: 'octa', css: '#7be69a', d: 'Most of them are green only on the surface. This one is green all the way through.' },
  stormstone: { name: 'Stormstone', ior: 1.82, disp: .034, tint: [.3, .38, .56], t2: [.7, .86, 1], fx: 8, price: 640, tier: 9, far: 1, hard: 6, at: 5, habit: 'barrel', css: '#5c78a8', d: 'Pale blue, with a flicker in it that never quite stops.' },
  whalefire: { name: 'Whalefire', ior: 1.86, disp: .036, tint: [.12, .82, .7], t2: [.95, .55, .15], fx: 5, price: 1050, tier: 9, far: 1, hard: 7, at: 6, habit: 'dodeca', css: '#38d8b0', d: 'Whalers bring it back from the far north. Nobody is sure where it comes from.' },
};

// ---------- facet geometry ----------
const nrm = v => { const l = Math.hypot(...v) || 1; return [v[0] / l, v[1] / l, v[2] / l]; };
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
// Convex solid from planes {n,d,f}: returns the polygon of every facet that survives.
export function polyhedron(planes) {
  const faces = [];
  for (let i = 0; i < planes.length; i++) {
    const { n, d } = planes[i]; const u = nrm(cross(Math.abs(n[1]) < .9 ? [0, 1, 0] : [1, 0, 0], n)), w = cross(n, u);
    let poly = [[-5, -5], [5, -5], [5, 5], [-5, 5]].map(([a, b]) => [n[0] * d + u[0] * a + w[0] * b, n[1] * d + u[1] * a + w[1] * b, n[2] * d + u[2] * a + w[2] * b]);
    for (let j = 0; j < planes.length && poly.length; j++) {
      if (j === i) continue; const q = planes[j];
      if (Math.abs(q.d - d) < 1e-5 && dot(q.n, n) > .99999) { if (j < i) poly = []; continue; }
      const out = []; let A = poly[poly.length - 1], da = dot(q.n, A) - q.d;
      for (const B of poly) {
        const db = dot(q.n, B) - q.d;
        if (da <= 1e-7) { if (db <= 1e-7) out.push(B); else { const t = da / (da - db); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); } }
        else if (db <= 1e-7) { const t = da / (da - db); out.push([A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t]); out.push(B); }
        A = B; da = db;
      }
      poly = out;
    }
    if (poly.length > 2) faces.push({ plane: planes[i], poly });
  }
  return faces;
}
export const support = (faces, n) => { let m = -9; for (const f of faces) for (const p of f.poly) { const v = dot(n, p); if (v > m) m = v; } return m; };
export function volume(faces) { let v = 0; for (const f of faces) for (let i = 1; i < f.poly.length - 1; i++) v += dot(f.poly[0], cross(f.poly[i], f.poly[i + 1])) / 6; return Math.abs(v); }

// ---------- cuts ----------
const D = PI / 180;
const F = (az, ang, side, anchor) => ({ az, ang, side, anchor });
export function planeOf(f, dA = 0, over = 0) { const a = (f.ang + dA) * D; const n = [Math.sin(a) * Math.cos(f.az), f.side * Math.cos(a), Math.sin(a) * Math.sin(f.az)]; return { n, d: dot(n, f.anchor) - over, f: 1 }; }
const ring = (n, off, fn) => [...Array(n)].map((_, i) => fn((i + off) / n * TAU, i));
function brilliant(sx = 1, sz = 1) {
  const g = .035, at = (az, y, r = 1) => [Math.cos(az) * r, y, Math.sin(az) * r];
  const tab = .56, yT = g + (1 - tab) * Math.tan(34.5 * D), rm = tab * Math.cos(PI / 8);
  const T = [
    { name: 'Pavilion mains', ang: 41, side: -1, f: ring(8, 0, a => F(a, 41, -1, at(a, -g))) },
    { name: 'Lower girdle', ang: 42.4, side: -1, f: ring(16, .5, a => F(a, 42.4, -1, at(a, -g))) },
    { name: 'Girdle', ang: 90, side: 1, girdle: true, f: ring(16, .5, a => F(a, 90, 1, at(a, 0))) },
    { name: 'Crown mains', ang: 34.5, side: 1, f: ring(8, 0, a => F(a, 34.5, 1, at(a, g))) },
    { name: 'Star facets', ang: 21, side: 1, f: ring(8, .5, a => F(a, 21, 1, at(a, yT, rm))) },
    { name: 'Upper girdle', ang: 41, side: 1, f: ring(16, .5, a => F(a, 41, 1, at(a, g))) },
    { name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, yT, 0])] }];
  if (sx !== 1 || sz !== 1) for (const t of T) t.f = t.f.map(f => { // squash the outline, keep the height
    const p = planeOf(f), n = nrm([p.n[0] / sx, p.n[1], p.n[2] / sz]); return { az: Math.atan2(n[2], n[0]), ang: Math.acos(clamp(n[1] * f.side, -1, 1)) / D, side: f.side, anchor: [f.anchor[0] * sx, f.anchor[1], f.anchor[2] * sz] };
  });
  return T;
}
function step(lx, lz, lc) {
  const g = .045, sides = ring(8, 0, (a, i) => ({ a, d: i % 2 ? lc : i % 4 ? lz : lx }));
  const mk = (ang, side, s0, y0) => sides.map(s => F(s.a, ang, side, [Math.cos(s.a) * (s.d - s0), y0, Math.sin(s.a) * (s.d - s0)]));
  const t = x => Math.tan(x * D), T = []; let y = -g, s = 0;
  for (const [n, a, w] of [['Pavilion, first step', 54, .2], ['Pavilion, second step', 45, .22], ['Pavilion, keel', 38, 0]]) { T.push({ name: n, ang: a, side: -1, f: mk(a, -1, s, y) }); y -= w * t(a); s += w; }
  T.push({ name: 'Girdle', ang: 90, side: 1, girdle: true, f: mk(90, 1, 0, 0) }); y = g; s = 0;
  for (const [n, a, w] of [['Crown, first step', 47, .1], ['Crown, second step', 33, .13]]) { T.push({ name: n, ang: a, side: 1, f: mk(a, 1, s, y) }); y += w * t(a); s += w; }
  T.push({ name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, y, 0])] }); return T;
}
function rose() {
  const at = (a, y, r) => [Math.cos(a) * r, y, Math.sin(a) * r];
  return [
    { name: 'Base', ang: 0, side: -1, f: [F(0, 0, -1, [0, -.22, 0])] },
    { name: 'Girdle', ang: 90, side: 1, girdle: true, f: ring(12, .5, a => F(a, 90, 1, at(a, 0, 1))) },
    { name: 'Skirt', ang: 46, side: 1, f: ring(12, .5, a => F(a, 46, 1, at(a, -.1, 1))) },
    { name: 'Star', ang: 24, side: 1, f: ring(6, 0, a => F(a, 24, 1, at(a, .27, .62))) }];
}
function star() { // Thale's own: six long rays under a small table
  const g = .04, at = (az, y, r = 1) => [Math.cos(az) * r, y, Math.sin(az) * r], tab = .46, yT = g + (1 - tab) * Math.tan(33 * D), rt = tab * Math.cos(PI / 6);
  return [
    { name: 'Pavilion rays', ang: 40, side: -1, f: ring(6, 0, a => F(a, 40, -1, at(a, -g, .94))) },
    { name: 'Between the rays', ang: 43, side: -1, f: ring(12, .5, a => F(a, 43, -1, at(a, -g, .97))) },
    { name: 'Girdle', ang: 90, side: 1, girdle: true, f: ring(12, .5, a => F(a, 90, 1, at(a, 0, .97))) },
    { name: 'Crown rays', ang: 33, side: 1, f: ring(6, 0, a => F(a, 33, 1, at(a, g))) },
    { name: 'Star points', ang: 18, side: 1, f: ring(6, .5, a => F(a, 18, 1, at(a, yT, rt))) },
    { name: 'Rim', ang: 42, side: 1, f: ring(12, .5, a => F(a, 42, 1, at(a, g, .95))) },
    { name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, yT, 0])] }];
}
// ---------- cuts that people teach you ----------
// Any outline that bulges outwards. M, B: the main and the in-between directions, each [azimuth, x, z] with x, z on the outline.
// H: depth below, A: how steeply the crown climbs, tab: size of the table, cx: where the point underneath sits.
function fancy(M, B, { H = .6, A = .45, tab = .56, cx = 0, g = .035, culet = 0, star = .56, lo = 1.05, hi = 1.27 } = {}) {
  const run = ([a, x, z]) => (x - cx) * Math.cos(a) + z * Math.sin(a), yT = g + (1 - tab) * A, up = (q, k) => F(q[0], Math.atan(A * k / run(q)) / D, 1, [q[1], g, q[2]]), dn = (q, k) => F(q[0], Math.atan(H * k / run(q)) / D, -1, [q[1], -g, q[2]]), mean = L => L.reduce((s, f) => s + f.ang, 0) / L.length, T = (name, f, side) => ({ name, ang: Math.round(mean(f) * 10) / 10, side, f });
  return [T('Pavilion mains', M.map(q => dn(q, 1)), -1), T('Lower girdle', B.map(q => dn(q, lo)), -1), ...(culet ? [{ name: 'Culet', ang: 0, side: -1, f: [F(0, 0, -1, [0, -g - H * (1 - culet), 0])] }] : []), { name: 'Girdle', ang: 90, side: 1, girdle: true, f: B.map(([a, x, z]) => F(a, 90, 1, [x, 0, z])) },
    T('Crown mains', M.map(q => up(q, 1)), 1), ...(star ? [T('Star facets', M.map((q, i) => { const n = M[(i + 1) % M.length], a = q[0] + (((n[0] - q[0]) % TAU + TAU) % TAU) / 2, x = (q[1] + n[1]) / 2, z = (q[2] + n[2]) / 2, r = Math.max(run([a, q[1], q[2]]), run([a, n[1], n[2]])); return F(a, Math.atan(A * star / r) / D, 1, [cx + (x - cx) * tab, yT, z * tab]); }), 1)] : []), T('Upper girdle', B.map(q => up(q, hi)), 1), { name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, yT, 0])] }];
}
const arc = (R, cx, cz, a) => [a, cx + R * Math.cos(a), cz + R * Math.sin(a)], byAz = L => L.map(q => [((q[0] % TAU) + TAU) % TAU, q[1], q[2]]).sort((a, b) => a[0] - b[0]);
function marquise() { const w = .54, R = (1 + w * w) / (2 * w), m = Math.asin(1 / R), side = (n, k) => byAz([1, -1].flatMap(s => [...Array(n)].map((_, i) => arc(R, 0, s * (w - R), s * (PI / 2 + ((i + .5) / n * 2 - 1) * m * k))))); return fancy(side(4, .98), side(8, .98), { H: .56, A: .43 }); }
function pear() { const r = .73, e = 1 - r, c = ((1 + e) ** 2 - r * r) / (2 * r), R = c + r, m = Math.asin((1 + e) / R), all = (h, n) => byAz([...[...Array(h)].map((_, i) => arc(r, -e, 0, PI / 2 + (i + .5) / h * PI)), ...[1, -1].flatMap(s => [...Array(n)].map((_, i) => arc(R, -e, -s * c, s * (PI / 2 - (i + .5) / n * m))))]); return fancy(all(4, 2), all(8, 4), { H: .66, A: .5, cx: -.16 }); }
function cushion() { const n = 3.1, at = a => { const q = 1 / (n - 1), x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** q, z = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** q, l = (Math.abs(x) ** n + Math.abs(z) ** n) ** (1 / n); return [a, x / l, z / l]; }, sq = L => L.map(([a, x, z]) => [Math.atan2(Math.sin(a) / .8, Math.cos(a)), x, z * .8]); return fancy(sq(ring(8, 0, at)), sq(ring(16, .5, at)), { H: .76, A: .7, tab: .5, culet: .13, g: .05 }); }
// Terraces round any outline: each level is the outline shrunk towards the middle to s times its size, at height y. sides: [azimuth, x, z].
function terrace(sides, pav, crown, cx = 0) {
  const run = ([a, x, z]) => (x - cx) * Math.cos(a) + z * Math.sin(a), row = (name, L, i, side) => { const [s, y] = L[i], [s2, y2] = L[i + 1], f = sides.map(q => F(q[0], Math.atan(Math.abs(y - y2) / (run(q) * (s - s2))) / D, side, [cx + (q[1] - cx) * s, y, q[2] * s])); return { name, ang: Math.round(f.reduce((a, b) => a + b.ang, 0) / f.length * 10) / 10, side, f }; }, N = ['first', 'second', 'third', 'fourth'], last = pav[pav.length - 1], top = crown[crown.length - 1];
  return [...pav.slice(1).map((_, i) => row(`Pavilion, ${N[i]} step`, pav, i, -1)), ...(last[0] > 0 ? [{ name: 'Culet', ang: 0, side: -1, f: [F(0, 0, -1, [0, last[1], 0])] }] : []), { name: 'Girdle', ang: 90, side: 1, girdle: true, f: sides.map(([a, x, z]) => F(a, 90, 1, [x, 0, z])) }, ...crown.slice(1).map((_, i) => row(`Crown, ${N[i]} step`, crown, i, 1)), { name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, top[1], 0])] }];
}
const box4s = (lx, lz) => [[0, lx, 0], [PI / 2, 0, lz], [PI, -lx, 0], [PI * 1.5, 0, -lz]], ngon = (n, r) => ring(n, 0, a => [a, Math.cos(a) * r, Math.sin(a) * r]);
function table() { return terrace([...box4s(.96, .8), ...ring(4, .5, a => [a, Math.cos(a) * 1.12, Math.sin(a) * 1.12])].sort((a, b) => a[0] - b[0]), [[1, -.04], [.66, -.36]], [[1, .04], [.8, .17]]); }
function kite() { const V = [[1, 0], [-.12, .66], [-.8, 0], [-.12, -.66]], S = V.map((p, i) => { const q = V[(i + 1) % 4], a = Math.atan2(-(q[0] - p[0]), q[1] - p[1]); return [a, (p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; }); return terrace(byAz([...S, [0, .93, 0], [PI, -.75, 0]]), [[1, -.035], [.62, -.27], [0, -.5]], [[1, .035], [.8, .12], [.58, .175]], -.05); }
const prune = T => { const F2 = polyhedron(T.flatMap((t, i) => t.f.map((f, j) => ({ ...planeOf(f), i, j })))), on = new Set(F2.filter(f => { let a = 0; const p = f.poly; for (let i = 1; i < p.length - 1; i++) a += Math.hypot(...cross(p[i].map((v, k) => v - p[0][k]), p[i + 1].map((v, k) => v - p[0][k]))) / 2; return a > .0035; }).map(f => f.plane.i * 100 + f.plane.j)); return T.map((t, i) => ({ ...t, f: t.f.filter((_, j) => on.has(i * 100 + j)) })).filter(t => t.f.length); }; // drop facets that never show
function halfmoon() { const x0 = -.34, L = n => ring(n, .5, a => a / TAU * PI - PI / 2).map(a => [a, x0 + Math.cos(a) * 1.04, Math.sin(a)]); return prune(fancy(byAz([...L(5), [PI, x0, 0]]), byAz([...L(10), [PI, x0, 0]]), { H: .46, A: .36, cx: .06, tab: .56 })); }
function swiss() { const at = (r, y) => a => [Math.cos(a) * r, y, Math.sin(a) * r], g = .035, R = (name, n, off, ang, side, r, y) => ({ name, ang, side, f: ring(n, off, a => F(a, ang, side, at(r, y)(a))) }); return [R('Pavilion mains', 8, 0, 41, -1, 1, -g), R('Pavilion, between', 8, .5, 43, -1, 1, -g), { name: 'Girdle', ang: 90, side: 1, girdle: true, f: ring(16, .5, a => F(a, 90, 1, at(1, 0)(a))) }, R('Crown mains', 8, 0, 39, 1, 1, g), R('Crown, between', 8, .5, 31, 1, .93, g + .035), { name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, g + .3, 0])] }]; }
function doublerose() { const at = (a, y, r) => [Math.cos(a) * r, y, Math.sin(a) * r], h = (s, n) => [{ name: `${n}, skirt`, ang: 47, side: s, f: ring(12, .5, a => F(a, 47, s, at(a, s * .05, 1))) }, { name: `${n}, star`, ang: 25, side: s, f: ring(6, 0, a => F(a, 25, s, at(a, s * .39, .64))) }]; return [...h(-1, 'Underside'), { name: 'Girdle', ang: 90, side: 1, girdle: true, f: ring(12, .5, a => F(a, 90, 1, at(a, 0, 1))) }, ...h(1, 'Top')]; }
function radiant() { const n = 5.2, at = a => { const q = 1 / (n - 1), x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** q, z = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** q, l = (Math.abs(x) ** n + Math.abs(z) ** n) ** (1 / n); return [a, x / l, z / l]; }, sq = L => L.map(([a, x, z]) => [Math.atan2(Math.sin(a) / .7, Math.cos(a)), x, z * .7]); return fancy(sq(ring(8, 0, at)), sq(ring(16, .5, at)), { H: .62, A: .4, tab: .62, g: .05, culet: .07 }); }
function checker() { // a dome of little squares over a plain, deep underside
  const k = .27, y0 = .33, cell = (i, j) => { const x = i * .37, z = j * .37, r = Math.hypot(x, z); return F(Math.atan2(z, x), Math.atan(2 * k * r) / D, 1, [x, y0 - k * r * r, z]); }, set = (name, L) => { const f = L.map(([i, j]) => cell(i, j)); return { name, ang: Math.round(f[0].ang * 10) / 10, side: 1, f }; }, S = [1, -1], O = ring(8, 0, (a, i) => { const r = i % 2 ? 1.06 : .9; return [a, Math.cos(a) * r, Math.sin(a) * r]; }), T = terrace(O, [[1, -.04], [.7, -.37], [.36, -.63], [0, -.8]], [[1, .04], [.9, .12]]);
  return [...T.slice(0, 4), set('Outer corners', S.flatMap(a => S.map(b => [a * 2, b * 2]))), set('Outer squares', S.flatMap(a => S.flatMap(b => [[a * 2, b], [a, b * 2]]))), set('Middle of each side', S.flatMap(a => [[a * 2, 0], [0, a * 2]])), set('Inner corners', S.flatMap(a => S.map(b => [a, b]))), set('Inner squares', S.flatMap(a => [[a, 0], [0, a]])), { name: 'Top square', ang: 0, side: 1, f: [F(0, 0, 1, [0, y0, 0])] }];
}
function penta() { const n = 5, m = .2, R = Math.sin(PI / n) / Math.sin(m), k = Math.cos(PI / n) - R * Math.cos(m), side = (L, c) => byAz(ring(n, 0, b => [...L.map(t => arc(R, k * Math.cos(b), k * Math.sin(b), b + t * m)), [b + PI / n, Math.cos(b + PI / n) * c, Math.sin(b + PI / n) * c]]).flat()); return fancy(side([0], .955), side([-.55, .55], .945), { H: .72, A: .5, tab: .5 }); }
function trillion() { const R = 3.185, k = .62 - R, m = .2754, side = (L, c) => byAz([0, 1, 2].flatMap(s => { const b = s * TAU / 3 + PI / 3; return [...L.map(t => arc(R, k * Math.cos(b), k * Math.sin(b), b + t * m)), ...(c ? [[b + PI / 3, Math.cos(b + PI / 3) * c, Math.sin(b + PI / 3) * c]] : [])]; })); return fancy(side([-.5, .5], .915), side([-.7, -.23, .23, .7], .9), { H: .46, A: .32, tab: .54 }); }
function princess() { // a square: chevrons folded in from the corners underneath, a low crown on top
  const s = .8, g = .05, C = [[1, 1], [-1, 1], [-1, -1], [1, -1]], rows = [[52, 8], [42, 22], [36, 39]], T = rows.map(([ang, d], i) => ({ name: ['First chevron', 'Second chevron', 'Third chevron'][i], ang, side: -1, f: C.flatMap(([x, z], j) => { const a = PI / 4 + j * PI / 2; return [a - (45 - d) * D, a + (45 - d) * D].map(q => F(q, ang, -1, [x * s, -g, z * s])); }) }));
  const four = (y, r, ang) => ring(4, 0, a => F(a, ang, 1, [Math.cos(a) * r, y, Math.sin(a) * r])), cor = (y, r, ang) => ring(4, .5, a => F(a, ang, 1, [Math.cos(a) * r, y, Math.sin(a) * r])); return [...T, { name: 'Girdle', ang: 90, side: 1, girdle: true, f: [...four(0, s, 90), ...cor(0, s * 1.36, 90)] }, { name: 'Crown sides', ang: 36, side: 1, f: four(g, s, 36) }, { name: 'Crown corners', ang: 27, side: 1, f: cor(g, s * 1.3, 27) }, { name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, g + .15, 0])] }];
}
function mosaic() { const at = (r, y) => a => [Math.cos(a) * r, y, Math.sin(a) * r], g = .03, row = (name, n, off, ang, side, r, y) => ({ name, ang, side, f: ring(n, off, a => F(a, ang, side, at(r, y)(a))) }); return [row('Pavilion, centre', 12, 0, 38, -1, .56, -.47), row('Pavilion, middle', 12, .5, 43, -1, .8, -.265), row('Pavilion, edge', 12, 0, 50, -1, 1, -g), { name: 'Girdle', ang: 90, side: 1, girdle: true, f: ring(24, .5, a => F(a, 90, 1, at(1, 0)(a))) }, row('Crown, edge', 12, 0, 46, 1, 1, g), row('Crown, middle', 12, .5, 36, 1, .84, .185), row('Crown, centre', 12, 0, 25, 1, .62, .34), { name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, .43, 0])] }]; }
// ---------- cuts from further along ----------
// Points along the sides of a polygon V, each side swelling outwards by h: ts says how far along each side.
const swell = (V, h, ts) => byAz(V.flatMap((p, i) => { const q = V[(i + 1) % V.length], dx = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(dx, dz), a = Math.atan2(-dx, dz), H = Array.isArray(h) ? h[i] : h; return ts.map(t => { const u = 2 * t - 1, b = H * (1 - u * u); return [a + Math.atan(4 * H * u / l), p[0] + dx * t + dz / l * b, p[1] + dz * t - dx / l * b]; }); }));
const mirror = L => [...L, ...L.slice().reverse().filter(p => p[1] > 1e-6).map(p => [p[0], -p[1]])]; // the other half of an outline, in the order that swell wants
const steps = (V, pav, crown, cx = 0) => prune(terrace(swell(V, 0, [.5]), pav, crown, cx));
function bullet() { return steps(mirror([[1, 0], [.42, .47], [-.92, .47]]), [[1, -.045], [.62, -.32], [0, -.56]], [[1, .045], [.74, .17]], -.08); }
function trapeze() { return steps(mirror([[.52, .6], [-.46, 1]]), [[1, -.045], [.62, -.3], [0, -.52]], [[1, .045], [.76, .16]], -.02); }
function lozenge() { return steps(mirror([[1, 0], [.06, .55], [-.06, .55], [-1, 0]]), [[1, -.04], [.7, -.27], [.36, -.44], [0, -.54]], [[1, .04], [.8, .15], [.6, .21]]); }
function octagon() { return terrace(ngon(8, .94), [[1, -.045], [.74, -.38], [.42, -.66], [.1, -.8]], [[1, .045], [.84, .21], [.66, .32]]); }
function trine() { return steps(spread3(1.06, .1), [[1, -.04], [.66, -.26], [.33, -.42], [0, -.5]], [[1, .04], [.78, .14], [.58, .19]]); }
const spread3 = (r, w) => [0, 1, 2].flatMap(i => [-w, w].map(q => [Math.cos(i * TAU / 3 + q) * r, Math.sin(i * TAU / 3 + q) * r]));
function shield() { const V = mirror([[1, 0], [.12, .74], [-.7, .66]]); return prune(fancy(swell(V, .06, [.5]), swell(V, .06, [.22, .78]), { H: .58, A: .42, cx: -.06 })); }
function fan() { const V = mirror([[.72, .74], [-.78, .06]]), h = V.map((p, i) => p[0] > .5 && V[(i + 1) % V.length][0] > .5 ? .26 : 0); return prune(fancy(swell(V, h, [.2, .5, .8]), swell(V, h, [.1, .34, .66, .9]), { H: .5, A: .36, cx: .14, tab: .54 })); }
function barrel() { const V = mirror([[.98, .4], [-.98, .4]]), h = V.map((p, i) => Math.abs(p[0] - V[(i + 1) % V.length][0]) > 1 ? .2 : .03); return prune(fancy(swell(V, h, [.18, .5, .82]), swell(V, h, [.08, .32, .68, .92]), { H: .56, A: .42, tab: .58 })); }
function flanders() { const V = ring(8, .5, a => [Math.cos(a), Math.sin(a)]).map(([x, z]) => Math.abs(x) > Math.abs(z) ? [Math.sign(x) * .86, Math.sign(z) * .52] : [Math.sign(x) * .52, Math.sign(z) * .86]); return prune(fancy(swell(V, .015, [.5]), swell(V, .015, [.24, .76]), { H: .66, A: .4, tab: .6, g: .05 })); }
function ceylon() { // a cushion on top, terraces underneath
  const top = cushion().filter(t => t.side > 0), n = 3.1, sq = ring(8, 0, a => { const q = 1 / (n - 1), x = Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** q, z = Math.sign(Math.sin(a)) * Math.abs(Math.sin(a)) ** q, l = (Math.abs(x) ** n + Math.abs(z) ** n) ** (1 / n); return [Math.atan2(Math.sin(a) / .8, Math.cos(a)), x / l, z / l * .8]; });
  return prune([...terrace(sq, [[1, -.05], [.78, -.38], [.46, -.7], [.12, -.88]], [[1, .05], [.9, .1]]).filter(t => t.side < 0), ...top]);
}
function sugarloaf() { // a tall, soft pyramid
  const S = [...box4s(.82, .82), ...ring(4, .5, a => [a, Math.cos(a) * 1.05, Math.sin(a) * 1.05])].sort((a, b) => a[0] - b[0]), T = terrace(S, [[1, -.05], [.62, -.4], [0, -.72]], [[1, .05], [.93, .32], [.74, .58], [.42, .78], [0, .9]]), N = ['Foot', 'Shoulder', 'Slope', 'Peak']; let i = 0;
  return prune(T.filter(t => t.ang > 0).map(t => t.girdle || t.side < 0 ? t : { ...t, name: N[i++] }));
}
function scissor() { // an emerald outline, with every side crossed like open scissors
  const lx = 1, lz = .72, sides = [[0, lx, 0], [PI / 2, 0, lz], [PI, -lx, 0], [PI * 1.5, 0, -lz]], cor = ring(4, .5, a => [a, Math.cos(a) * 1.075, Math.sin(a) * 1.075]).map(([a, x, z]) => [a, x, z]), cross2 = (ang, side, s, y, d) => sides.flatMap(([a, x, z]) => [-d, d].map(q => F(a + q, ang, side, [x * s, y, z * s]))), corners4 = (ang, side, s, y) => cor.map(([a, x, z]) => F(a, ang, side, [x * s, y, z * s])), t = (name, ang, side, f) => ({ name, ang, side, f });
  return prune([t('Pavilion, skirt', 52, -1, [...cross2(52, -1, 1, -.045, .1), ...corners4(52, -1, 1, -.045)]), t('Pavilion, scissors', 42, -1, cross2(42, -1, .74, -.33, .34)), t('Pavilion, keel', 37, -1, sides.map(([a, x, z]) => F(a, 37, -1, [x * .5, -.52, z * .5]))), { name: 'Girdle', ang: 90, side: 1, girdle: true, f: [...sides, ...cor].map(([a, x, z]) => F(a, 90, 1, [x, 0, z])) }, t('Crown, scissors', 41, 1, [...cross2(41, 1, 1, .045, .16), ...corners4(41, 1, 1, .045)]), t('Crown, second scissors', 30, 1, cross2(30, 1, .82, .2, .4)), { name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, .275, 0])] }]);
}
function briolette() { // a drop with no top and no bottom, all covered in little triangles
  const r = .66, e = 1 - r, c = ((1 + e) ** 2 - r * r) / (2 * r), R = c + r, m = Math.asin((1 + e) / R), all = (h, n) => byAz([...[...Array(h)].map((_, i) => arc(r, -e, 0, PI / 2 + (i + .5) / h * PI)), ...[1, -1].flatMap(s => [...Array(n)].map((_, i) => arc(R, -e, -s * c, s * (PI / 2 - (i + .5) / n * m))))]), A = all(6, 3), B = all(5, 3), cx = -.2;
  const row = (L, side, s0, y0, s1, y1, name) => { const f = L.map(([a, x, z]) => { const d = (x - cx) * Math.cos(a) + z * Math.sin(a); return F(a, Math.atan((y1 - y0) / (d * (s0 - s1))) / D, side, [cx + (x - cx) * s0, side * y0, z * s0]); }); return { name, ang: Math.round(f.reduce((q, k) => q + k.ang, 0) / f.length * 10) / 10, side, f }; }, half = (side, n) => [row(A, side, 1, .035, .72, .3, `${n}, skirt`), row(B, side, .76, .29, .4, .48, `${n}, belt`), row(A, side, .42, .475, 0, .56, `${n}, cap`)];
  return prune([...half(-1, 'Underside'), { name: 'Girdle', ang: 90, side: 1, girdle: true, f: A.map(([a, x, z]) => F(a, 90, 1, [x, 0, z])) }, ...half(1, 'Top')]);
}
function rosewindow() { const at = a => [a, Math.cos(a), Math.sin(a)]; return fancy(ring(12, 0, at), ring(24, .5, at), { H: .82, A: .52, tab: .34, culet: .07, g: .04 }); }
function firstcut() { const at = a => [a, Math.cos(a), Math.sin(a)]; return fancy(ring(7, 0, at), ring(14, .5, at), { H: .84, A: .5, tab: .5, cx: .1, culet: .08, g: .04 }); }
function sunwheel() { const at = a => [a, Math.cos(a), Math.sin(a)]; return fancy(ring(9, 0, at), ring(18, .5, at), { H: .8, A: .56, tab: .4, culet: .1, g: .04, star: .5 }); }
// The four out of the book in the archive of Dun Orrin
function gatecut() { return steps(mirror([[1, 0], [.93, .33], [.73, .56], [.40, .66], [-.92, .66]]), [[1, -.045], [.70, -.36], [.38, -.58], [0, -.72]], [[1, .045], [.82, .19], [.64, .28]], .02); }
function lanterncut() { const V = mirror([[1, 0], [.56, .60], [-.56, .60], [-1, 0]]); return prune(fancy(swell(V, .012, [.5]), swell(V, .012, [.22, .78]), { H: .62, A: .46, tab: .5, g: .04 })); }
function keystone() { const V = mirror([[.80, .84], [-.90, .50]]), h = V.map((p, i) => p[0] > .5 && V[(i + 1) % V.length][0] > .5 ? .16 : .012); return prune(fancy(swell(V, h, [.2, .5, .8]), swell(V, h, [.1, .35, .65, .9]), { H: .6, A: .4, cx: -.02, tab: .58 })); }
function turning() { // every row of facets is turned a little further than the one before it, always the same way
  const n = 9, w = TAU / n, row = (name, ang, side, r, y, k) => ({ name, ang, side, f: ring(n, k, a => F(a, ang, side, [Math.cos(a) * r, y, Math.sin(a) * r])) }); void w;
  return prune([row('Pavilion, first turn', 50, -1, .98, -.045, 0), row('Pavilion, second turn', 43, -1, .76, -.33, .3), row('Pavilion, third turn', 37, -1, .52, -.56, .6), row('Pavilion, last turn', 30, -1, .28, -.73, .9), { name: 'Girdle', ang: 90, side: 1, girdle: true, f: ring(18, 0, a => F(a, 90, 1, [Math.cos(a), 0, Math.sin(a)])) }, row('Crown, first turn', 44, 1, .98, .045, 0), row('Crown, second turn', 33, 1, .82, .21, .3), row('Crown, last turn', 21, 1, .64, .325, .6), { name: 'Table', ang: 0, side: 1, f: [F(0, 0, 1, [0, .40, 0])] }]);
}
const ninefold = () => terrace(ngon(9, .94), [[1, -.045], [.72, -.38], [.40, -.64], [0, -.82]], [[1, .045], [.84, .19], [.66, .29]]);
// mult: what a finished carat is worth in this cut. A cut that wastes a lot has to earn more for each carat. The numbers are set so that each cut is the best choice for some stones (testcuts.js).
export const CUTS = {
  ninefold: { name: 'Ninefold', mult: 1.96, tiers: ninefold, cost: 0, hall: 'book', gems: ['moonstone', 'stillwater', 'blackopal', 'garnet'], like: ['clear', 'pale'], blurb: 'Nine straight sides, in steps. Osric Thale drew it for whoever would have his chair.' },
  rose: { name: 'Rose cut', mult: 1.27, tiers: rose, cost: 0, gems: ['rosequartz', 'smoky', 'peridot'], like: ['flaw'], blurb: 'A flat base and a domed crown. Easy to cut, with a soft glow.' },
  step: { name: 'Emerald step', mult: 1.5, tiers: () => step(1, .72, 1.075), cost: 0, gems: ['emerald', 'tourmaline', 'topaz'], like: ['clear'], blurb: 'Long steps like mirrors, which show off colour and clarity.' },
  asscher: { name: 'Asscher', mult: 2.26, tiers: () => step(.88, .88, 1), cost: 900, gems: ['diamond', 'sapphire', 'smoky'], like: ['clear', 'big'], blurb: 'A square cut in steps, with a deep and calm look.' },
  oval: { name: 'Oval brilliant', mult: 1.89, tiers: () => brilliant(1, .74), cost: 0, gems: ['sapphire', 'padparadscha', 'ametrine'], like: ['rich'], blurb: 'A long brilliant, with sparkle from end to end.' },
  brilliant: { name: 'Round brilliant', mult: 2.36, tiers: () => brilliant(), cost: 6000, gems: ['diamond', 'reddiamond', 'greendiamond', 'dawnstone'], like: ['rich'], blurb: 'Fifty-eight facets. The brightest cut there is, and it shows every mistake.' },
  star: { name: 'Thale\u2019s star', mult: 2.27, tiers: star, cost: 0, gems: ['alexandrite', 'nightglass', 'stormstone'], like: ['rich'], blurb: 'Six rays under a small table. Thale drew it once and never cut it.' },
  cushion: { name: 'Old cushion', mult: 1.98, tiers: cushion, cost: 0, friend: 'perpetua', gems: ['ruby', 'sapphire', 'spinel'], like: ['pale'], blurb: 'A soft square with a small table and a high crown. It looks its best by candlelight.' },
  pear: { name: 'Pear', mult: 2.24, tiers: pear, cost: 0, friend: 'odile', gems: ['aquamarine', 'topaz', 'paraiba'], like: ['rich'], blurb: 'Round at one end and pointed at the other.' },
  marquise: { name: 'Marquise', mult: 1.87, tiers: marquise, cost: 0, friend: 'tobit', gems: ['peridot', 'emerald', 'tanzanite'], like: ['small'], blurb: 'Shaped like a little boat, sharp at both ends. It looks larger than it weighs.' },
  trillion: { name: 'Trillion', mult: 2.32, tiers: trillion, cost: 0, friend: 'soraya', gems: ['tanzanite', 'aurorite', 'garnet'], like: ['pale'], blurb: 'Three curved sides. Good for thin rough.' },
  princess: { name: 'Princess', mult: 2.3, tiers: princess, cost: 0, friend: 'linnet', gems: ['diamond', 'amethyst', 'bluediamond'], like: ['flaw'], blurb: 'Square on top, with V shapes underneath. It keeps a great deal of a blocky stone.' },
  table: { name: 'Table cut', mult: 0.8, tiers: table, cost: 60, gems: ['diamond', 'emerald'], like: ['clear'], blurb: 'The oldest cut there is. Flat, plain and hardly any waste, so it is the one for thin rough.' },
  swiss: { name: 'Swiss cut', mult: 2.18, tiers: swiss, cost: 260, gems: ['garnet', 'citrine', 'peridot', 'spinel'], like: ['small'], blurb: 'A round brilliant with half the facets left out. It\u2019s quick to cut and still sparkles well.' },
  baguette: { name: 'Baguette', mult: 1.29, tiers: () => terrace(box4s(1, .5), [[1, -.045], [.6, -.33], [0, -.56]], [[1, .045], [.74, .17]]), cost: 450, gems: ['aquamarine', 'tourmaline', 'emerald'], like: ['clear'], blurb: 'Long and narrow, with square corners. It uses a long crystal from one end to the other.' },
  hexagon: { name: 'Hexagon step', mult: 1.72, tiers: () => terrace(ngon(6, .9), [[1, -.045], [.68, -.42], [.34, -.68], [0, -.84]], [[1, .045], [.82, .2], [.64, .29]]), cost: 800, gems: ['aquamarine', 'emerald', 'tidestone', 'amethyst'], like: ['clear'], blurb: 'Six sides, in steps. Many crystals have nearly this shape already.' },
  halfmoon: { name: 'Half moon', mult: 1.84, tiers: halfmoon, cost: 1500, gems: ['moonstone', 'sapphire', 'blackopal', 'diamond'], like: ['pale'], blurb: 'One straight side and one round one. Made for flat or lopsided rough.' },
  kite: { name: 'Kite', mult: 2.1, tiers: kite, cost: 2400, gems: ['tanzanite', 'alexandrite', 'tourmaline', 'nightglass'], like: ['clear'], blurb: 'Four slanted sides. It\u2019s very shallow, so it does well with thin stones.' },
  checker: { name: 'Checkerboard', mult: 2.37, tiers: checker, cost: 3500, need: 8, gems: ['smoky', 'citrine', 'rosequartz', 'amethyst', 'ametrine', 'topaz'], like: ['pale', 'big'], blurb: 'A dome of little squares without a table. It brings life into a large, pale stone.' },
  radiant: { name: 'Radiant', mult: 1.88, tiers: radiant, cost: 6000, need: 14, gems: ['diamond', 'spinel', 'reddiamond', 'bluediamond'], like: ['pale', 'flaw'], blurb: 'The outline of an emerald cut, with the fire of a brilliant.' },
  doublerose: { name: 'Double rose', mult: 1.7, tiers: doublerose, cost: 0, gems: ['garnet', 'moonstone', 'rosequartz', 'cinderheart'], like: ['flaw'], blurb: 'A rose cut on both sides. You worked it out for yourself.' },
  euro: { name: 'Champion\u2019s round', mult: 2.45, tiers: () => fancy(ring(8, 0, a => [a, Math.cos(a), Math.sin(a)]), ring(16, .5, a => [a, Math.cos(a), Math.sin(a)]), { H: .82, A: .6, tab: .42, culet: .09, g: .04 }), cost: 0, gems: ['diamond', 'ruby', 'dawnstone', 'caldmerite'], like: ['big'], blurb: 'A tall crown, a tiny table, and a small window at the very bottom. The Guild shows it only to people who have won the Cup.' },
  penta: { name: 'Five-sided star', mult: 2.62, tiers: penta, cost: 0, gems: ['tidestone', 'paraiba', 'aurorite', 'padparadscha'], like: ['rich'], blurb: 'It was scratched into the wall beside the Drowned Stair, with every angle written in.' },
  mosaic: { name: 'Odile\u2019s mosaic', mult: 2.09, tiers: mosaic, cost: 0, friend: 'odile', gems: ['whalefire', 'aurorite', 'citrine'], like: ['big'], blurb: 'Six rows of twelve and one small table. It takes a lot of patience.' },
  bullet: { name: 'Bullet', mult: 1.51, tiers: bullet, cost: 600, need: 5, gems: ['tourmaline', 'aquamarine', 'spinel'], like: ['clear'], blurb: 'Square at one end and pointed at the other. For columns that have lost a tip.' },
  trapeze: { name: 'Trapeze', mult: 1.61, tiers: trapeze, cost: 900, index: 1, gems: ['sapphire', 'topaz', 'benitoite'], like: ['clear'], blurb: 'Wide at the bottom and narrow at the top, in steps. Good for a stone that has split in two.' },
  octagon: { name: 'Octagon step', mult: 1.92, tiers: octagon, cost: 1200, rank: 1, gems: ['emerald', 'smoky', 'amethyst'], like: ['clear', 'big'], blurb: 'Eight equal sides, in steps.' },
  sugarloaf: { name: 'Sugarloaf', mult: 1.52, tiers: sugarloaf, cost: 1500, ren: 12, gems: ['blackopal', 'moonstone', 'fireopal', 'sunstone', 'rosequartz'], like: ['flaw'], blurb: 'A tall, soft pyramid. You look at the surface and not into the stone, so nobody sees the flaws.' },
  lozenge: { name: 'Lozenge', mult: 2.1, tiers: lozenge, cost: 1800, ren: 25, gems: ['tanzanite', 'amethyst', 'bluediamond'], like: ['clear'], blurb: 'A diamond shape, like the ones on playing cards. It takes a clean stone and a steady hand.' },
  fan: { name: 'Fan', mult: 3.15, tiers: fan, cost: 2800, rank: 2, gems: ['ruby', 'peridot', 'aurorite'], like: ['rich'], blurb: 'A quarter of a circle. Four of them together make a full round.' },
  barrel: { name: 'Barrel', mult: 1.95, tiers: barrel, cost: 3200, rank: 2, gems: ['garnet', 'padparadscha', 'paraiba'], like: ['rich'], blurb: 'Flat at both ends, with a belly in the middle. It wastes very little of a long stone.' },
  scissor: { name: 'Scissor cut', mult: 1.98, tiers: scissor, cost: 3600, index: 2, gems: ['topaz', 'citrine', 'alexandrite'], like: ['flaw'], blurb: 'An emerald cut with crossed facets on every side. The pattern hides flaws in the stone.' },
  flanders: { name: 'Flanders cut', mult: 2.39, tiers: flanders, cost: 7000, rank: 3, gems: ['diamond', 'greendiamond', 'reddiamond'], like: ['small'], blurb: 'A square with its corners taken off, and as much fire as a round. The Guild only shows it to its members.' },
  ceylon: { name: 'Ceylon cut', mult: 1.62, tiers: ceylon, cost: 12000, ren: 70, gems: ['sapphire', 'padparadscha', 'tidestone', 'stormstone'], like: ['pale'], blurb: 'A cushion on top and deep steps underneath. It makes a pale stone look stronger in colour.' },
  trine: { name: 'Triangle step', mult: 1.73, tiers: trine, cost: 0, found: [0, 1, 2], gems: ['tourmaline', 'garnet', 'tidestone'], like: ['clear'], blurb: 'Three straight sides, in steps. You found the drawing in a chest in the mine.' },
  shield: { name: 'Shield', mult: 2.88, tiers: shield, cost: 0, found: [1, 2, 3], gems: ['ruby', 'spinel', 'nightglass'], like: ['rich', 'big'], blurb: 'It has the shape of a shield. The drawing was signed by a miner.' },
  briolette: { name: 'Briolette', mult: 1.36, tiers: briolette, cost: 0, found: [2, 3, 4], gems: ['aquamarine', 'diamond', 'ametrine', 'moonstone'], like: ['flaw'], blurb: 'A drop without a table, covered all over in small triangles. The only drawing of it was lost in the mine.' },
  sunwheel: { name: 'Sunwheel', mult: 2.55, tiers: sunwheel, cost: 0, found: [4, 5, 6], gems: ['cinderheart', 'dawnstone', 'caldmerite', 'whalefire'], like: ['big'], blurb: 'Nine rays, which is very hard to do. The drawing was on the back of a bill for candles.' },
  ledger: { name: 'Ledger cut', mult: 1.84, tiers: () => terrace(ngon(12, 1), [[1, -.045], [.76, -.36], [.5, -.6], [0, -.88]], [[1, .045], [.84, .2], [.68, .29]]), cost: 0, hall: 'count', gems: ['iolite', 'zircon', 'spessartine', 'euclase'], like: ['clear', 'small'], blurb: 'Twelve sides, in rows, one under the other. Everything has to line up exactly.' },
  harbourcut: { name: 'Harbour light', mult: 2.62, tiers: () => terrace(ngon(8, 1), [[1, -.045], [.90, -.34], [.62, -.66], [.24, -.84], [0, -.90]], [[1, .045], [.88, .22], [.70, .38], [.40, .48]]), cost: 0, hall: 'ferry', gems: ['tidestone', 'emerald', 'peridot', 'alexandrite'], like: ['clear'], blurb: 'Eight sides, and more steps than you’d think. Wherever you stand, one of them is always shining straight at you.' },
  pagecut: { name: 'Page cut', mult: 3.25, tiers: () => terrace(ngon(4, 1.52), [[1, -.05], [.97, -.16], [.88, -.30], [.74, -.47], [.56, -.63], [.36, -.78], [.16, -.88], [0, -.92]], [[1, .05], [.96, .11], [.90, .18], [.85, .23], [.78, .29], [.72, .33], [.60, .39]]), cost: 0, hall: 'stacks9', gems: ['painite', 'bluediamond', 'grandidierite', 'benitoite'], like: ['clear', 'big'], blurb: 'Seven steps on top, like the edges of a pile of paper. Ida Quayle cut the first one out of glass, because she wanted something that would keep a page flat without hiding a word.' },
  orrincut: { name: 'Crown point cut', mult: 3.15, tiers: () => terrace(ngon(6, 1.38), [[1, -.05], [.95, -.18], [.84, -.34], [.66, -.55], [.68, -.61], [.42, -.80], [.18, -.92], [0, -.97]], [[1, .05], [.90, .17], [.92, .22], [.70, .36], [.72, .40], [.46, .48]]), cost: 0, hall: 'lowhall', gems: ['ruby', 'alexandrite', 'taaffeite', 'blackdiamond'], like: ['clear', 'rich'], blurb: 'Six points on top, and six underneath that hold them up. In Dun Orrin they only cut the middle stone of a crown like this, and only on the third attempt.' },
  wavecut: { name: 'Wave cut', mult: 3.05, tiers: () => terrace(ngon(5, 1.42), [[1, -.05], [.97, -.16], [.88, -.30], [.90, -.36], [.70, -.54], [.72, -.60], [.44, -.80], [.20, -.92], [0, -.98]], [[1, .05], [.92, .15], [.94, .20], [.74, .34], [.60, .42], [.44, .47]]), cost: 0, hall: 'other', gems: ['tidestone', 'paraiba', 'aquamarine', 'stillwater'], like: ['clear', 'big'], blurb: 'Its facets run round the stone in steps, like the lines that high water leaves on a quay. If you turn it, the light runs up, and then it runs back again.' },
  dropcut: { name: 'Crystal drop cut', mult: 2.96, tiers: () => terrace(ngon(6, 1.55), [[1, -.05], [.94, -.20], [.82, -.40], [.64, -.62], [.42, -.82], [.20, -.98], [0, -1.06]], [[1, .05], [.90, .20], [.74, .34], [.56, .45], [.40, .50]]), cost: 0, hall: 'grey', gems: ['morganite', 'kunzite', 'euclase', 'hackmanite'], like: ['pale', 'big'], blurb: 'It’s long, with six sides, like the drops on a chandelier. It’s cut very deep, so that a single candle is enough for it.' },
  parcelcut: { name: 'Parcel cut', mult: 2.84, tiers: () => terrace(ngon(4, 1.35), [[1, -.05], [.90, -.22], [.76, -.40], [.56, -.58], [.32, -.74], [.12, -.84], [0, -.86]], [[1, .05], [.93, .17], [.80, .28], [.68, .35]]), cost: 0, hall: 'road', gems: ['zircon', 'sphene', 'chrysoberyl', 'fireopal'], like: ['clear', 'rich'], blurb: 'It’s oblong, with straight sides and a wide table on top, like something that has been wrapped by somebody who took their time over it.' },
  saltcut: { name: 'Salt cut', mult: 2.92, tiers: () => terrace(ngon(4, 1), [[1, -.05], [.86, -.26], [.70, -.46], [.53, -.64], [.34, -.80], [.14, -.91], [0, -.93]], [[1, .05], [.88, .15], [.75, .24], [.62, .32], [.50, .39]]), cost: 0, hall: 'salt9', gems: ['morganite', 'rhodochrosite', 'hackmanite', 'kunzite'], like: ['clear', 'big'], blurb: 'Square steps, one inside the other, all the way down. Salt grows like that by itself, if you leave it alone for long enough.' },
  dialcut: { name: 'Dial cut', mult: 2.86, tiers: () => terrace(ngon(12, 1), [[1, -.045], [.90, -.30], [.70, -.56], [.42, -.78], [.16, -.89], [0, -.92]], [[1, .045], [.90, .20], [.76, .34], [.56, .45]]), cost: 0, hall: 'tower9', gems: ['spessartine', 'zircon', 'sphene', 'starsapphire'], like: ['clear', 'big'], blurb: 'Twelve sides, one for every hour. When you turn it slowly in the light, the bright spot goes from one to the next and never misses one out.' },
  poolcut: { name: 'Pool cut', mult: 2.05, tiers: () => terrace(ngon(10, 1), [[1, -.045], [.82, -.30], [.46, -.62], [0, -.80]], [[1, .045], [.90, .15], [.56, .20]]), cost: 0, hall: 'baths', gems: ['aquamarine', 'larimar', 'moonstone', 'topaz'], like: ['clear', 'big'], blurb: 'Ten sides and a very wide, flat top. If you look into it from above, it’s like looking down into clear water.' },
  rosewindow: { name: 'Rose window', mult: 2.49, tiers: rosewindow, cost: 0, hall: 'choir', gems: ['kunzite', 'morganite', 'rimefire', 'moonstone', 'stillwater'], like: ['pale'], blurb: 'Twelve petals round one small light. It looks good even from a long way off.' },
  gatecut: { name: 'Gate cut', mult: 1.7, tiers: gatecut, cost: 0, dun: 1, gems: ['larimar', 'labradorite', 'drownedpearl', 'euclase'], like: ['clear'], blurb: 'Round at the top and square at the bottom, like a door, and all in steps.' },
  keystone: { name: 'Keystone cut', mult: 2.54, tiers: keystone, cost: 0, dun: 1, gems: ['fluorite', 'dioptase', 'emberglass', 'rhodochrosite'], like: ['rich'], blurb: 'Broad at one end and narrow at the other, like the stone that holds up an arch.' },
  lanterncut: { name: 'Lantern cut', mult: 2.42, tiers: lanterncut, cost: 0, dun: 1, gems: ['lanternstone', 'amber', 'opalwood', 'demantoid'], like: ['pale'], blurb: 'Six sides, with a point at each end. It gathers the light in the middle and keeps it there.' },
  turning: { name: 'Turning cut', mult: 1.78, tiers: turning, cost: 0, dun: 1, gems: ['ashdiamond', 'ammolite', 'starsapphire', 'glimmer'], like: ['big', 'flaw'], blurb: 'Every row of facets is turned a little further than the one before. If you tilt it, the light runs round in a spiral.' },
  firstcut: { name: 'The First Cut', mult: 2.43, tiers: firstcut, cost: 0, hall: 'forge', gems: ['painite', 'heartstone', 'worldseed', 'blackdiamond', 'musgravite'], like: ['flaw', 'big'], blurb: 'Seven rays, and all of them lean a little to the same side.' },
};
// Old names for three of them, which stand on many heirlooms and in saved games. Not listed anywhere, but they can be looked up.
for (const [o, n] of [['round', 'brilliant'], ['cabochon', 'sugarloaf'], ['emerald', 'step']]) Object.defineProperty(CUTS, o, { value: CUTS[n] });
const cutCache = {};
export function cutPlanes(cut) { return cutCache[cut] ||= CUTS[cut].tiers().flatMap(t => t.f.map(f => ({ ...planeOf(f), f: 0 }))); }
export function cutFaces(cut) { return cutCache[cut + '_f'] ||= polyhedron(cutPlanes(cut)); }

// The shape of a rough stone suits some cuts and wastes weight in others. How much is left is measured, not looked up (rough.js, fitCut).
export { SHAPES }; export const shapeOf = (gem, seed) => shape(GEMS[gem].habit, gem, seed), roughName = s => shapeName(shapeOf(s.gem, s.seed), s.seed);
export const colourOf = s => { if (s.col !== undefined) return s.col; const r = RNG(s.seed * 911 + 71); r(); return Math.round((.15 + .8 * Math.pow(r(), .9)) * 100) / 100; };
export const clarityGrade = c => c >= .94 ? 'Flawless' : c >= .84 ? 'Eye-clean' : c >= .7 ? 'Lightly included' : c >= .5 ? 'Included' : 'Heavily flawed';
export const colourGrade = (gem, c) => (gem === 'diamond' ? ['Yellowish', 'Tinted', 'Near white', 'White', 'Ice white'] : ['Pale', 'Fair', 'Good', 'Rich', 'Vivid'])[Math.min(4, Math.floor(c * 5))];
const lumps = new Map(); export function roughPlanes(gem, seed, ch) { // ch: chips knocked off it, each [nx, ny, nz, share of the depth lost]
  const k = shapeOf(gem, seed), id = k + seed; let P = lumps.get(id); if (!P) { if (lumps.size > 400) lumps.clear(); lumps.set(id, P = lump(k, seed, { polyhedron, support, volume })); } P = P.map(p => ({ ...p })); if (ch) for (const c of ch) { const n = nrm(c), F = polyhedron(P), s = support(F, n), b = support(F, [-n[0], -n[1], -n[2]]); P.push({ n, d: s - (s + b) * c[3], f: .3, rough: 1, chip: 1 }); } return P;
}
// How large a finished stone fits inside this rough, and how much weight survives. Every way of turning the stone gets a quick try, and the best few a careful one.
const corners = {}; function cornersOf(cut) { if (corners[cut]) return corners[cut]; const seen = new Set(), L = []; cutFaces(cut).forEach(f => f.poly.forEach(p => { const k = p.map(v => v.toFixed(3)).join(); if (!seen.has(k)) { seen.add(k); L.push(...p); } })); const same = f => { for (let i = 0; i < L.length; i += 3) { const [x, y, z] = f(L[i], L[i + 1], L[i + 2]); let hit = 0; for (let j = 0; j < L.length && !hit; j += 3) hit = Math.abs(L[j] - x) + Math.abs(L[j + 1] - y) + Math.abs(L[j + 2] - z) < .012; if (!hit) return false; } return true; }, turn = [9, 8, 6, 5, 4, 3, 2].find(n => same((x, y, z) => { const c = Math.cos(TAU / n), s = Math.sin(TAU / n); return [x * c - z * s, y, x * s + z * c]; })) || 1; return corners[cut] = { Q: new Float64Array(L), V: volume(cutFaces(cut)), turn, flat: same((x, y, z) => [x, -y, z]) }; } // turn: how many ways round look the same, so that nothing is tried twice
const UPS = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]], [[0, 1, 0], [-1, 0, 0], [0, 0, 1]]], fitC = new Map();
export function fitCut(gem, seed, cut, ch) {
  const key = gem + seed + cut + (ch ? ch.join('|') : ''), had = fitC.get(key); if (had) return had; const P = roughPlanes(gem, seed, ch), n = P.length, V0 = volume(polyhedron(P)), { Q, V, turn, flat } = cornersOf(cut), nk = Math.ceil(24 / turn), H = new Float64Array(n), t = [0, 0, 0];
  const reach = (m, fl, a) => { const c = Math.cos(a), s = Math.sin(a); for (let i = 0; i < n; i++) { const p = P[i].n, x = m[0][0] * p[0] + m[0][1] * p[1] + m[0][2] * p[2], y = (m[1][0] * p[0] + m[1][1] * p[1] + m[1][2] * p[2]) * fl, z = m[2][0] * p[0] + m[2][1] * p[1] + m[2][2] * p[2], u = x * c + z * s, w = z * c - x * s; let v = -9; for (let j = 0; j < Q.length; j += 3) { const d = u * Q[j] + y * Q[j + 1] + w * Q[j + 2]; if (d > v) v = d; } H[i] = v; } };
  const climb = (steps, x, y, z) => { let st = .14, at = -1, s = -9; const S = (a, b, c) => { let v = 9, k = 0; for (let i = 0; i < n; i++) { const p = P[i], e = (p.d - p.n[0] * a - p.n[1] * b - p.n[2] * c) / H[i]; if (e < v) { v = e; k = i; } } at = k; return v; }; s = S(x, y, z); let k = at; for (let i = 0; i < steps; i++) { const p = P[k].n, a = x - p[0] * st, b = y - p[1] * st, c = z - p[2] * st, v = S(a, b, c); if (v > s + 1e-5) { x = a; y = b; z = c; s = v; k = at; } else st *= .72; } t[0] = x; t[1] = y; t[2] = z; return s; };
  const T = []; UPS.forEach(m => { for (const fl of flat ? [1] : [1, -1]) for (let k = 0; k < nk; k++) { const a = k / nk * TAU / turn; reach(m, fl, a); T.push({ m, fl, a, s: climb(14, 0, 0, 0), t: [...t] }); } }); T.sort((a, b) => b.s - a.s); let best = null; for (const q of T.slice(0, 4)) for (const da of [0, -.08, .08]) { reach(q.m, q.fl, q.a + da); const s = climb(60, ...q.t); if (!best || s > best.s) best = { ...q, a: q.a + da, s, t: [...t] }; }
  const { m, fl } = best, c = Math.cos(best.a), s = Math.sin(best.a), inv = v => { const x = dot(m[0], v), y = dot(m[1], v) * fl, z = dot(m[2], v); return [x * c + z * s, y, z * c - x * s]; }, planes = P.map(p => ({ ...p, n: inv(p.n), d: (p.d - dot(p.n, best.t)) / best.s * 1.012 + .006 })), out = { keep: clamp(Math.pow(best.s, 3) * V / V0, .03, .95), planes }; if (fitC.size > 1500) fitC.clear(); fitC.set(key, out); return out;
}
// ---------- shader ----------
export const MAXP = 112;
export const gemEnv = { value: null }, gemEnvI = { value: 1 };
export function initGemEnv() {
  const r = RNG(5), b = [{ p: [0, 30, 6], s: [16, 16], c: [1, .97, .92], i: 5 }, { p: [-26, 12, 14], s: [10, 18], c: [.8, .9, 1], i: 4.5 }, { p: [26, 10, -8], s: [7, 14], c: [1, .86, .66], i: 5 }, { p: [4, 14, -28], s: [22, 5], c: [1, .95, .88], i: 3.2 }];
  for (let i = 0; i < 34; i++) { const a = r() * TAU, y = .08 + r() * .9, q = Math.sqrt(1 - y * y), k = 1.1 + r() * 2.2; b.push({ p: [q * Math.cos(a) * 34, y * 34, q * Math.sin(a) * 34], s: [k, k], c: r() < .5 ? [1, .84, .62] : [.9, .95, 1], i: 16 + r() * 34 }); }
  for (let i = 0; i < 8; i++) { const a = r() * TAU, y = -.15 - r() * .7, q = Math.sqrt(1 - y * y); b.push({ p: [q * Math.cos(a) * 34, y * 34, q * Math.sin(a) * 34], s: [4, 4], c: [1, .8, .6], i: 1.4 }); }
  const e = studioEnv([.42, .46, .52], [.2, .19, .19], [.05, .042, .036], b); gemEnv.value = e.cube; return e;
}
const VS = /*glsl*/`
attribute float frost;varying vec3 vP,vN,vC;varying float vF;varying mat3 vM;varying vec3 vW;
void main(){mat4 M=modelMatrix;
#ifdef USE_INSTANCING
 M=M*instanceMatrix;
#endif
 vP=position;vN=normal;vF=frost;vM=mat3(M);vM[0]=normalize(vM[0]);vM[1]=normalize(vM[1]);vM[2]=normalize(vM[2]);
 vC=(inverse(M)*vec4(cameraPosition,1.)).xyz;vec4 w=M*vec4(position,1.);vW=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`;
// (The bounds that look at uN are never reached. They keep the driver from writing out every loop in full, which takes it seconds.)
const FS = 'uniform int uN,uBn;\n' + GLSL_NOISE.replace('{s+=a*pNoise(p)', '{if(i>=uN)break;s+=a*pNoise(p)') + /*glsl*/`
uniform vec4 uPl[${MAXP}];uniform samplerCube uEnv;uniform vec3 uTint;uniform float uIor,uDisp,uEnvI,uClar,uWet,uGlow,uSeed;uniform vec3 uT2,uT3;uniform float uTime,uCr;
varying vec3 vP,vN,vC;varying float vF;varying mat3 vM;varying vec3 vW;
vec3 E(vec3 d){return textureCube(uEnv,vM*d).rgb*uEnvI;}
vec3 Eb(vec3 d,float l){return textureLod(uEnv,vM*d,l).rgb*uEnvI;}
float tr(vec3 p,vec3 d,float ior,float tn_,int ch){float col=0.,thr=1.,k=-log(tn_),len=0.;
 for(int b=0;b<8;b++){if(b>=uBn)break;float t=1e5;vec3 n=vec3(0,1,0);
  for(int i=0;i<${MAXP};i++){if(i>=uN)break;vec4 P=uPl[i];float dn=dot(P.xyz,d);if(dn>1e-4){float q=(P.w-dot(P.xyz,p))/dn;if(q<t){t=q;n=P.xyz;}}}
  t=max(t,0.);p+=d*t;len+=t;float c=dot(d,n),s2=ior*ior*(1.-c*c),fr=1.;
  if(s2<1.){float ct=sqrt(1.-s2),rs=(ior*c-ct)/(ior*c+ct),rp=(c-ior*ct)/(c+ior*ct);fr=.5*(rs*rs+rp*rp);
   vec3 e=E(ior*d+(ct-ior*c)*n);col+=thr*(1.-fr)*exp(-k*len)*(ch==0?e.r:ch==1?e.g:e.b);}
  thr*=fr;if(thr<.012)break;d=reflect(d,n);}
 vec3 e=Eb(d,4.);return col+thr*exp(-k*len)*(ch==0?e.r:ch==1?e.g:e.b)*.6;}
void main(){vec3 N=normalize(vN),V=normalize(vP-vC);if(dot(V,N)>0.)N=-N;float c=-dot(V,N);
 float f=clamp(vF,0.,1.);float F0=pow((uIor-1.)/(uIor+1.),2.);float fr=F0+(1.-F0)*pow(1.-c,5.);
 vec3 clear=vec3(0.),fros=vec3(0.),tI=uTint,add_=vec3(0.);float body=1.;
#if FX==1
 {float k=smoothstep(-.3,.34,vP.x*.9+vP.z*.35+(pNoise(vP*2.+uSeed)-.5)*.35);tI=mix(uTint,uT2,k);}
#elif FX==2
 {vec3 q=vP*3.1+uSeed+(vec3(pNoise(vP*4.),pNoise(vP*4.+5.),pNoise(vP*4.+9.))-.5)*.7;float best=9.,b2=9.;vec3 id=vec3(0.);vec3 i0=floor(q);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c2=-1;c2<=1;c2++){vec3 g=i0+vec3(a,b,c2);vec3 o=g+vec3(pHash(g),pHash(g+7.3),pHash(g+13.7))-q;float d=dot(o,o);if(d<best){b2=best;best=d;id=g;}else if(d<b2)b2=d;}
  float h=pHash(id+3.1);vec3 ax=normalize(vec3(pHash(id+1.7),pHash(id+5.9),pHash(id+9.1))-.5);float a=dot(ax,normalize(V+N*.4));float hue=fract(h+a*.75);vec3 hc=clamp(abs(fract(hue+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);
  float gl=pow(.5+.5*sin(a*9.+h*40.),2.5)*(.35+.65*smoothstep(0.,.16,sqrt(b2)-sqrt(best)))*(.55+.75*pNoise(vP*13.+uSeed));add_=hc*hc*gl*1.5*(.35+Eb(N,5.));body=.4;}
#elif FX==3
 {vec3 h=normalize(-V+normalize(vec3(.25,1.,.2)));float s=pow(max(dot(normalize(N*.35+normalize(vP+vec3(0.,.35,0.))),h),0.),5.);add_=(uT2*uT2*s*2.1+vec3(.16,.19,.25)*(.4+.5*pFbm(vP*2.+uSeed)))*(.3+.6*Eb(N,5.));body=.3;}
#elif FX==4
 {float tc=max(0.,-dot(vP,V));vec3 m=vP+V*tc;float r=length(m*vec3(1.,1.4,1.));float fl=pFbm(m*4.5+vec3(uSeed,-uTime*.35,uSeed));add_=uT2*(exp(-r*r*9.)*3.4+exp(-r*r*2.6)*.8)*(.35+1.3*fl)*(.85+.15*sin(uTime*1.7+uSeed));add_+=vec3(1.,.8,.35)*exp(-r*r*40.)*2.*fl;}
#elif FX==5
 {float k=.5+.5*sin(dot(normalize(vM*V),vec3(3.1,1.7,2.3))*2.2+dot(vP,vec3(1.4,.6,-1.))*1.2+N.y*1.3+uSeed*.1);tI=mix(uTint,uT2,smoothstep(.2,.8,k));add_=tI*tI*.10;}
#elif FX==6
 {tI=uTint;for(int L=0;L<4;L++){float dL=.1+float(L)*.2;vec3 q=(vP+refract(V,N,.62)*dL)*(5.5+float(L)*1.4)+uSeed;vec3 id=floor(q);float h=pHash(id+float(L)*3.7);if(h>.52){vec3 o=vec3(pHash(id+2.1),pHash(id+4.3),pHash(id+8.9))*.6+.2;float d=length(fract(q)-o);float tw=.6+.4*sin(uTime*(1.+h*2.)+h*60.);add_+=mix(uT2,vec3(1.,.85,.6),step(.86,h))*(smoothstep(.1,.0,d)*13.+smoothstep(.3,.0,d)*.5)*tw*(1.-float(L)*.18);}}add_+=vec3(.05,.03,.14)*pFbm(vP*2.4+uSeed)*1.4;body=.8;}
#elif FX==7
 {float k=clamp(vP.x*.55+.5+(pNoise(vP*1.7+uSeed)-.5)*.3,0.,1.);tI=k<.5?mix(uTint,uT2,k*2.):mix(uT2,uT3,k*2.-1.);add_=tI*tI*(.12+.1*pFbm(vP*2.));}
#elif FX==8
 {vec3 m=vP+refract(V,N,.6)*.3;float w=pFbm(m*1.8+vec3(uTime*.12,uSeed,-uTime*.09));float c3=pow(1.-abs(sin(dot(m,vec3(2.2,3.6,1.3))+w*7.+uTime*.55)),7.),c4=pow(1.-abs(sin(dot(m,vec3(-2.9,2.1,2.4))+w*6.-uTime*.4)),7.);add_=uT2*(c3+c4)*.62;}
#elif FX==9
 {vec3 q=vP-vec3(.35,-.55,.2)*(.7+.3*sin(uSeed));float w=length(q*vec3(1.,1.25,1.))+pFbm(vP*1.6+uSeed)*.42;float b=.5+.5*sin(w*27.+pNoise(vP*3.)*2.),b2=.5+.5*sin(w*71.);vec3 k=mix(uTint,uT2*uT2,b*.72+b2*.2);add_=k*(.16+.95*Eb(N,5.));body=.03;}
#elif FX==10
 {vec3 fi=normalize(vec3(1.,.12*sin(uSeed),.2*cos(uSeed)));float wv=pFbm(vP*vec3(1.5,16.,16.)+uSeed)-.47;vec3 h=normalize(-V+normalize(vec3(.2,1.,.35)));float a=dot(normalize(h+N*.55+fi*wv*.5),fi);float ln=exp(-a*a*75.),br=exp(-a*a*7.);vec3 k=mix(uTint*uTint*1.6,uT2,br*.45+.12*wv);add_=k*(.12+.55*Eb(N,5.))*(.6+wv*1.3)+uT2*ln*1.5*(.5+wv)*(.3+Eb(N,5.));body=.1;}
#elif FX==11
 {float n=pNoise(vP*9.+uSeed),n2=pNoise(vP*23.+uSeed*2.),fk=smoothstep(.7,.76,n)*smoothstep(.3,.5,n2)+smoothstep(.86,.9,n2)*.7;vec3 k=mix(uTint*(.7+.6*pFbm(vP*3.+uSeed)),uT2,clamp(fk,0.,1.));add_=k*(.12+.85*Eb(N,5.))+uT2*fk*pow(Eb(reflect(V,N),3.).g,2.)*.8;body=.12;}
#elif FX==12
 {for(int L=0;L<4;L++){float dL=.08+float(L)*.22;vec3 q=(vP+refract(V,N,.62)*dL)*(4.2+float(L)*1.2)+vec3(uSeed,-uTime*(.16+.05*float(L)),uSeed);vec3 id=floor(q);float h=pHash(id+float(L)*3.7);if(h>.5){vec3 o=vec3(pHash(id+2.1),pHash(id+4.3),pHash(id+8.9))*.5+.25;o.x+=.12*sin(uTime*1.3+h*40.);float d=length(fract(q)-o);float tw=.65+.35*sin(uTime*(1.+h)+h*60.);add_+=uT2*(smoothstep(.09,.0,d)*6.+smoothstep(.34,.0,d)*.55)*tw*(1.-float(L)*.16);}}add_+=uTint*uTint*.14*pFbm(vP*2.4+uSeed);body=.8;}
#elif FX==13
 {float ph=fract(uTime*.42),pu=exp(-ph*9.)+.7*exp(-abs(ph-.24)*22.);float tc=max(0.,-dot(vP,V));vec3 m=vP+V*tc;float r=length(m*vec3(1.,1.1,1.));float ve=pow(1.-abs(sin(pFbm(m*2.6+uSeed)*13.)),5.);add_=uT2*uT2*(exp(-r*r*7.)*(1.1+3.2*pu)+ve*exp(-r*1.4)*(.25+1.5*pu));body=.9;}
#elif FX==14
 {vec3 m=vP+refract(V,N,.55)*.34;float f1=pFbm(m*2.1+uSeed),c3=pow(1.-abs(sin(f1*24.)),8.),c4=pow(1.-abs(sin(dot(m,vec3(5.,3.,-4.))+f1*16.)),14.);float hu=fract(f1*2.3+dot(V,N)*.8);vec3 hc=clamp(abs(fract(hu+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);add_=(mix(uT2,hc,.35)*c3*.95+vec3(.9,.97,1.)*c4*.7)*(.35+Eb(N,5.))+uT2*.05;}
#elif FX==15
 {float tc=max(0.,-dot(vP,V));vec3 m=vP+V*tc;vec3 up=normalize(vec3(.1,1.,.1)),sd=normalize(cross(V,up));vec2 e=vec2(dot(m,sd),dot(m,up));float r=length(e),w=.075+.05*sin(uTime*.35+uSeed);float slit=smoothstep(w+.05,w,abs(e.x)+pow(abs(e.y),2.2)*.22);float an=atan(e.y,e.x),ir=pNoise(vec3(an*7.,r*3.,uSeed))*.7+.4*pNoise(vec3(an*19.,r*2.,uSeed));vec3 k=mix(uT2,vec3(.9,.25,.03),smoothstep(.2,.85,r));add_=k*k*(ir*1.7+.1)*smoothstep(1.05,.25,r)*(1.-slit);body=mix(.5,.02,slit*smoothstep(.75,.6,r));}
#elif FX==17
 {float lit=.5+.5*sin(uTime*.35+uSeed);vec3 m=vP+refract(V,N,.67)*.3;float n=pFbm(m*2.3+uSeed);tI=mix(uTint,uT2,.25+.4*n);add_=uT2*uT2*(.10+.34*smoothstep(.3,.7,n))*(.55+.45*lit);body=.85;}
#elif FX==18
 {vec3 q=vP*2.1+uSeed;float gr=pNoise(q*1.7)+.35*pNoise(q*vec3(3.,26.,3.));vec3 h=normalize(-V+normalize(vec3(.25,1.,.3)));vec3 pl=normalize(vec3(.35*sin(uSeed),1.,.35*cos(uSeed)));float a=abs(dot(normalize(h+N*.35),pl)),fl=smoothstep(.72,.96,a+.10*(gr-.6));float hu=clamp(gr*.9-.2+(a-.8)*1.5,0.,1.);vec3 k=mix(uT2,uT3,smoothstep(.45,.85,hu));k=mix(k,vec3(.10,.9,.62),smoothstep(.35,.5,hu)*smoothstep(.65,.5,hu)*.7);add_=uTint*(.3+.9*Eb(N,5.))+k*k*fl*(.55+.7*gr)*(.5+Eb(N,5.));body=.06;}
#elif FX==19
 {vec3 up=normalize(vec3(.12*sin(uSeed),1.,.12*cos(uSeed)));vec3 h=normalize(-V+normalize(vec3(.2,1.,.25))),p=h-up*dot(h,up);vec3 s1=normalize(cross(up,vec3(1.,0.,.13))),s2=cross(up,s1);vec3 n2=normalize(N+.25*vP);vec2 e=vec2(dot(n2-h,s1),dot(n2-h,s2));float r=length(e),st=0.;for(int i=0;i<3;i++){float an=float(i)*1.0472+uSeed;vec2 d=vec2(cos(an),sin(an));float w=abs(dot(e,vec2(-d.y,d.x)));st+=smoothstep(.055,.0,w)*exp(-r*1.5);}st+=exp(-r*r*34.)*1.2;add_=uTint*(.14+.75*Eb(N,5.))+uT2*st*1.25*(.35+.65*smoothstep(-.2,.4,dot(N,h)));body=.12;}
#elif FX==20
 {add_=uTint*(.16+.9*Eb(N,5.))*(.75+.5*pFbm(vP*3.+uSeed));for(int L=0;L<3;L++){vec3 q=(vP+refract(V,N,.62)*(.05+float(L)*.13))*(10.+float(L)*4.)+uSeed;vec3 id=floor(q);float h=pHash(id+float(L)*3.7);if(h>.38){vec3 o=vec3(pHash(id+2.1),pHash(id+4.3),pHash(id+8.9))*.6+.2;vec3 fn=normalize(vec3(pHash(id+1.3),pHash(id+6.1),pHash(id+3.9))-.5);float g=pow(abs(dot(fn,normalize(N-V))),26.);add_+=uT2*uT2*smoothstep(.24,.05,length(fract(q)-o))*g*7.*(1.-float(L)*.25);}}body=.14;}
#elif FX==21
 {float n1=pFbm(vP*2.1+uSeed),n2=pFbm(vP*2.1+uSeed+11.);vec3 q=vP*2.3+uSeed+3.2*vec3(n1,n2,n1-n2);float b=pFbm(q*1.3),r=.5+.5*sin(b*30.+n1*9.);vec3 k=mix(uTint,uT2,smoothstep(.55,1.,r)*smoothstep(.35,.62,n2));k=mix(k,uT3,smoothstep(.54,.7,n1)*.75);k=mix(k,vec3(.86,.93,.90),smoothstep(.90,.99,r)*smoothstep(.48,.6,n2)*.8);vec3 h=normalize(-V+normalize(vec3(.25,1.,.3)));add_=k*k*(.16+1.0*Eb(N,5.))*(.7+.5*b)+k*.08+vec3(.7)*pow(max(0.,dot(N,h)),60.)*.5;body=.05;}
#elif FX==22
 {vec3 q=vP*2.0+uSeed;float w1=pFbm(q*.8),c1=1.-abs(2.*pFbm(q*1.25+w1*1.6)-1.),c2=1.-abs(2.*pFbm(q*2.3+w1*2.2+9.)-1.);float net=smoothstep(.80,.985,c1)+.55*smoothstep(.84,.99,c2);vec3 k=mix(uTint*vec3(.55,.80,.92),uTint*1.25,smoothstep(.25,.75,w1));k=mix(k,uT2,clamp(net*.85,0.,1.));vec3 h=normalize(-V+normalize(vec3(.25,1.,.3)));add_=k*k*(.10+.95*Eb(N,5.))+k*.05+vec3(.8)*pow(max(0.,dot(N,h)),70.)*.55;body=.04;}
#elif FX==23
 {vec3 ax=normalize(vec3(.35+.3*sin(uSeed),1.,.25*cos(uSeed)));vec3 m=vP+refract(V,N,.66)*.30;float q=dot(m,ax)*1.9+uSeed*.31+(pNoise(m*1.6+uSeed)-.5)*.10,b=fract(q),i=mod(floor(q),2.);float e=.05;vec3 a=mix(uTint,uT2,i),n=mix(uT2,uTint,i);vec3 k=mix(a,uT3,smoothstep(.40,.40+e,b)*.92);k=mix(k,n,smoothstep(.62,.62+e,b));k=mix(k,a*.55,smoothstep(.80,.80+e,b)*smoothstep(.93,.90,b));tI=k;add_=k*k*.05;}
#elif FX==25
 {vec3 D=refract(V,N,.65),n0=normalize(vec3(.18*sin(uSeed),1.,.18*cos(uSeed)));float dn=dot(D,n0),tt=clamp(-(dot(vP,n0)+.12)/(abs(dn)<.12?-.12:dn),0.,2.4);vec3 q=vP+D*tt;float sa=sin(uSeed*3.1),ca=cos(uSeed*3.1);vec2 p=mat2(ca,-sa,sa,ca)*(q.xz-vec2(.08*sa,.08*ca))*2.6;float ty=floor(fract(uSeed*.6180)*6.),d=9.;vec2 a=vec2(abs(p.x),p.y);
  if(ty<1.){d=length(p*vec2(3.4,1.))-.34;d=min(d,length((p-vec2(0.,.40))*vec2(1.2,1.))-.11);vec2 w=mat2(.80,.60,-.60,.80)*(a-vec2(.05,.14));d=min(d,length((w-vec2(.34,.0))*vec2(1.,3.4))-.34+.02*sin(w.x*40.));for(int i=0;i<3;i++){float y0=-.02+.13*float(i);d=min(d,max(abs(a.y-y0-(float(i)-1.)*a.x*.9)-.014,a.x-.48));}}
  else if(ty<2.){float w=.36*sqrt(max(0.,1.-p.y*p.y/.62));d=a.x-w*(1.-.35*smoothstep(0.,.8,p.y));d=max(d,abs(p.y)-.78);d=max(d,-(abs(a.x)-.006));float v=abs(fract((p.y-a.x*.8)*6.)-.5);d=max(d,.03-v*.16);d=min(d,max(a.x-.018,abs(p.y+.2)-.86));}
  else if(ty<3.){d=max(a.x-.016,abs(p.y)-.92);float w=.30*sqrt(max(0.,1.-pow(abs(p.y-.12)/.80,2.)));d=min(d,max(a.x-w,.10-abs(fract((p.y-a.x*1.3)*11.)-.5)*.5));}
  else if(ty<4.){float an=atan(p.y,p.x),l=length(p);d=l-.52*(.55+.45*abs(cos(an*2.5)));d=max(d,-(abs(l-.20)-.012));}
  else if(ty<5.){d=length((p-vec2(0.,-.12))*vec2(1.25,1.))-.36;d=min(d,length(p-vec2(0.,.12)*vec2(1.,1.))*1.-.30*step(.10,p.y));d=min(d,max(a.x-.03,abs(p.y-.52)-.14));}
  float in_=smoothstep(.035,-.02,d)*step(.03,tt),bu=0.;for(int i=0;i<7;i++){vec3 h3=vec3(pHash(vec3(float(i),uSeed,1.)),pHash(vec3(float(i),uSeed,4.)),pHash(vec3(float(i),uSeed,9.)));vec2 c=(h3.xy-.5)*1.7;float R=.03+.09*h3.z*(ty>4.5?1.8:1.),l=length(p*.42-c*.6);bu+=smoothstep(.020,.0,abs(l-R*.6))*.8+smoothstep(R*.5,0.,length(p*.42-c*.6-vec2(-R*.2,R*.25)))*.5;}
  float cl=pFbm(vP*1.5+D*.5+uSeed),sw=smoothstep(.10,.0,abs(pFbm(vP*1.1+D*.7+uSeed*2.)-.5));vec3 am=mix(uTint*vec3(.80,.55,.5),uTint*vec3(1.05,1.25,1.8),cl);tI=am;add_=am*am*(.16+.34*Eb(N,5.))+am*sw*.10+uTint*bu*.30;add_=mix(add_,uT2*(.25+.5*Eb(N,5.)),in_*.94);body=mix(.55,.03,in_);}
#elif FX==26
 {vec3 ax=normalize(vec3(.9,.25*sin(uSeed),.35*cos(uSeed)));vec3 m=vP+refract(V,N,.68)*.10;vec3 q=m-ax*dot(m,ax);q+=vec3(.55*sin(uSeed),-.62,.3*cos(uSeed));float r0=length(q)+(pFbm(vP*1.2+uSeed)-.5)*.34+.05*pNoise(vP*vec3(5.)+uSeed),k=r0*9.,b=fract(k),i=floor(k);float gr=pNoise(vec3(dot(m,ax)*2.,r0*60.,uSeed));float dk=smoothstep(.0,.10,b)*smoothstep(.62,.50,b+(pHash(vec3(i,uSeed,2.))-.5)*.4);vec3 h=normalize(-V+N*.35);float ph=dot(h,normalize(vec3(.4,1.,.25)))*1.3+pHash(vec3(i,3.,uSeed))*.9+pFbm(vP*2.6+uSeed)*.9;vec3 ir=.5+.5*cos(6.2831*(ph+vec3(.0,.24,.52)));ir=mix(ir*ir,uT2,.22);float fl=smoothstep(.30,.75,pNoise(vP*vec3(9.)+uSeed*2.));vec3 wd=mix(uTint*.45,uTint*1.9,gr);vec3 h2=normalize(-V+normalize(vec3(.25,1.,.3)));add_=mix(wd*(.10+.80*Eb(N,5.)),ir*(.10+.95*Eb(N,5.))*(.35+.9*fl)+ir*.05,dk*.92)+vec3(.8)*pow(max(0.,dot(N,h2)),70.)*.5;body=.03;}
#elif FX==27
 {vec3 D=refract(V,N,.66);float a=0.,b2=0.;for(int L=0;L<4;L++){vec3 q=(vP+D*(.05+float(L)*.17))*1.9+uSeed;float w=1.-abs(2.*pFbm(q)-1.);a+=smoothstep(.90,.995,w)*(1.-float(L)*.19);b2+=smoothstep(.55,1.,w)*(1.-float(L)*.2);}add_=uTint*(.2+1.6*Eb(N,5.))+uT2*(a*.62+b2*b2*.020)*(.55+.7*pNoise(vP*3.+uSeed*2.));body=.10;}
#elif FX==28
 {float f=1.-abs(dot(N,V));vec3 ir=.5+.5*cos(6.2831*(f*1.05+pFbm(vP*1.3+uSeed)*.55+vec3(.0,.27,.60)));vec3 h2=normalize(-V+normalize(vec3(.25,1.,.3)));add_=uTint*(.30+1.3*Eb(N,4.))+ir*uT2*(.05+.34*f*f)*(.4+1.4*Eb(N,3.))+vec3(.85,.92,1.)*pow(max(0.,dot(N,h2)),42.)*.6;body=.02;}
#elif FX==29
 {vec3 q=vP+refract(V,N,.63)*.25;float c=exp(-dot(q,q)*2.6),n=pFbm(vP*2.2+uSeed);add_=uTint*(.10+.75*Eb(N,5.))+uT2*(c*.42+.10)*(.55+.9*n);body=.40;}
#elif FX==30
 {vec3 D=refract(V,N,.66);float a=0.,g2=0.;for(int L=0;L<4;L++){vec3 q=(vP+D*(.05+float(L)*.17))*1.35+uSeed;q+=(vec3(pNoise(q*3.1),pNoise(q*3.1+5.),pNoise(q*3.1+9.))-.5)*.34;float w=1.-abs(2.*pNoise(q)-1.),w2=1.-abs(2.*pNoise(q*2.3+3.)-1.);float k=smoothstep(.94,.998,w)+.55*smoothstep(.955,.998,w2)*smoothstep(.70,.95,w);a+=k*(1.-float(L)*.19);g2+=smoothstep(.72,1.,w)*(1.-float(L)*.2);}float ph=uTime*.37+uSeed*.31,fl=exp(-fract(ph)*13.)+.7*exp(-abs(fract(ph)-.13)*46.);add_=uT2*(a*(.40+2.3*fl)+g2*.05*(.4+2.*fl))+uTint*.05;body=.52;}
#elif FX==31
 {vec3 q=vP+refract(V,N,.64)*.22;float n=pFbm(q*vec3(1.3,2.1,1.3)+uSeed),bd=.5+.5*sin(q.y*9.+n*11.);float k=dot(normalize(-V+N*.5),normalize(vec3(.35*sin(uSeed),1.,.35*cos(uSeed)))),c=fract(uTime*.10+uSeed*.17)*2.4-.7,run=exp(-pow((q.x*.8+q.z*.45+n*.8-c)*5.2,2.)),bd2=bd*bd*bd,sh=smoothstep(.52,1.12,k+.60*(n-.5));add_=uTint*(.10+.55*Eb(N,5.))*(.6+.8*n)+mix(uT2,uT3,bd2)*(sh*.34*(.10+.9*bd2)+run*.62*(.06+.94*bd2))*(.35+.55*Eb(N,5.));body=.03;}
#elif FX==32
 {vec3 q=vP-vec3(.12*sin(uSeed),.1,.12*cos(uSeed));float r=length(q*vec3(1.,1.6,1.12))+.10*pFbm(vP*1.7+uSeed),f=1.-abs(dot(N,V));vec3 h2=normalize(-V+normalize(vec3(.25,1.,.3)));float k=pow(max(0.,dot(normalize(N+.25*normalize(q+vec3(0.,.001,0.))),h2)),2.2);vec3 ir=.5+.5*cos(6.2831*(r*2.6+f*.35+vec3(.0,.33,.67)));ir*=ir;add_=uTint*(.4+1.6*Eb(N,5.))+ir*uT2*k*(.16+.75*Eb(N,3.))*(.55+.45*sin(r*38.));body=.02;}
#elif FX==33
 {vec3 D=refract(V,N,.66);float a=0.,c2=0.;for(int L=0;L<4;L++){vec3 q=(vP+D*(.04+float(L)*.15))*1.3+uSeed;q+=(vec3(pNoise(q*2.7),pNoise(q*2.7+5.),pNoise(q*2.7+9.))-.5)*.44;float w=1.-abs(2.*pNoise(q*1.25)-1.),tu=pNoise(q*9.),t4=pNoise(q*23.),fe=smoothstep(.78,.95,w+.20*(tu-.5)+.10*(t4-.5))*smoothstep(.40,.60,pFbm(q*.8+11.));a+=fe*(1.-float(L)*.20);c2+=t4*fe*.45;}float mk=.55+.45*pFbm(vP*1.1+uSeed);add_=mix(uTint*(.30*mk+.55*Eb(N,5.)),uT2*(.45+c2),clamp(a*1.15,0.,.94));body=.20;}
#elif FX==34
 {vec3 q=vP+refract(V,N,.66)*.20;float n=pFbm(q*2.1+uSeed),s2=pow(pNoise(q*13.+uSeed),7.),k=.30+.70*smoothstep(.30,.72,n);add_=mix(uTint,vec3(.10,.42,1.),.35*n)*(.13*k+.42*Eb(N,3.))*uTint.b+vec3(.30,.55,1.)*s2*.55*(.3+Eb(N,2.));body=.03;}
#elif FX==35
 {vec3 q=vP+refract(V,N,.65)*.10;float a9=atan(q.z,q.x),r9=length(q.xz),s1=.5+.5*sin(r9*34.+a9*7.+q.y*5.),s2=.5+.5*sin(r9*34.-a9*7.-q.y*5.),h9=smoothstep(.20,.85,s1*s2*1.5),n9=pFbm(q*1.5+uSeed),rg=smoothstep(.35,.95,r9);add_=mix(uTint*.36,uT2*.40,clamp(h9*.72+smoothstep(.45,.8,n9)*.40,0.,1.))*(.62+.30*rg)+uTint*.20*Eb(N,4.);body=.02;}
#elif FX==24
 {vec3 q=vP*3.2+uSeed+(vec3(pNoise(vP*2.3),pNoise(vP*2.3+5.),pNoise(vP*2.3+9.))-.5)*.5;float best=9.,b2=9.;vec3 id=vec3(0.),i0=floor(q);for(int a=-1;a<=1;a++)for(int b=-1;b<=1;b++)for(int c2=-1;c2<=1;c2++){vec3 g=i0+vec3(a,b,c2);vec3 o=g+vec3(pHash(g),pHash(g+7.3),pHash(g+13.7))-q;float d=dot(o,o);if(d<best){b2=best;best=d;id=g;}else if(d<b2)b2=d;}
  float h=pHash(id+3.1),ed=sqrt(b2)-sqrt(best);vec3 hh=normalize(-V+N*.3+(vec3(pHash(id+1.7),pHash(id+5.9),pHash(id+9.1))-.5)*.5);float a=fract(h*.9+.55*dot(hh,vec3(.3,1.,.2))+.35*pFbm(vP*2.+uSeed));vec3 k=a<.34?mix(uTint,uT3,a/.34):a<.67?mix(uT3,uT2,(a-.34)/.33):mix(uT2,uTint,(a-.67)/.33);k*=.55+.75*pNoise(vP*vec3(7.,22.,7.)+uSeed);float cr=smoothstep(.02,.085,ed);vec3 h2=normalize(-V+normalize(vec3(.25,1.,.3)));add_=mix(vec3(.018,.012,.010),k*k*(.10+1.25*Eb(N,5.))+k*.05,cr)+vec3(.8)*pow(max(0.,dot(N,h2)),60.)*.5;body=.03;}
#elif FX==16
 {float tc=max(0.,-dot(vP,V));vec3 m=vP+V*tc;vec3 up=vec3(0.,1.,0.),sd=normalize(cross(V,up)+1e-4);vec2 e=vec2(dot(m,sd),dot(m,up)+.12);float g=.94+.06*sin(uTime*.9+uSeed);float seed=exp(-dot(e*vec2(9.,6.5),e*vec2(9.,6.5)));float st=smoothstep(.03,.0,abs(e.x-.05*sin(e.y*7.)))*step(0.,e.y)*smoothstep(.42,.36,e.y);vec2 l1=(e-vec2(.13,.4))*mat2(.8,-.6,.6,.8),l2=(e-vec2(-.12,.36))*mat2(.8,.6,-.6,.8);float lf=smoothstep(1.,.75,length(l1/vec2(.17,.075)))+smoothstep(1.,.75,length(l2/vec2(.16,.07)));float rt=0.;for(int i=0;i<5;i++){float k=float(i)-2.;rt+=smoothstep(.022,.0,abs(e.x-k*e.y*-.32-.035*sin(e.y*13.+k*2.)))*step(e.y,0.)*smoothstep(-.62,-.1,e.y);}add_=(uT3*seed*2.6+uT2*(st+lf*.8)*1.3+uT3*rt*.75+uT2*exp(-dot(e,e)*4.)*.35)*g;body=.85;}
#endif
 float cL=0.,cG=0.;
#ifdef CR
 if(uCr>.5){vec3 rd=refract(V,N,1./uIor);for(int i=0;i<3;i++){if(float(i)>=uCr)break;float k=float(i),w=uSeed*1.7+k*2.4;vec3 n=normalize(vec3(sin(w),.5*cos(uSeed*2.3+k*1.9),cos(w*1.3)));float o=.24*sin(uSeed*3.1+k*5.);
   float a=dot(n,vP)-o+(pFbm(vP*4.+k*7.)-.46)*.34;cL=max(cL,smoothstep(.022,.004,abs(a))*smoothstep(.2,.42,pFbm(vP*1.7+k*3.+uSeed)));
   float dn=dot(n,rd),t=abs(dn)>.02?(o-dot(n,vP))/dn:-1.;if(t>0.&&t<1.8){vec3 m=vP+rd*t;float e=pFbm(m*2.2+k*11.+uSeed);cG=max(cG,smoothstep(.42,.56,e)*(.35+.65*pow(pFbm(m*vec3(11.,5.,9.)),2.)*2.2)*(.4+.6*abs(dn)));}}}
#endif
 if(f<.98){vec3 col;for(int ch=0;ch<3;ch++){float io=uIor+uDisp*(float(ch)-1.)*1.1;vec3 d=refract(V,N,1./io);float q=tr(vP-N*1e-4,d,io,ch==0?tI.r:ch==1?tI.g:tI.b,ch);if(ch==0)col.r=q;else if(ch==1)col.g=q;else col.b=q;}
  float cl=1.-uClar;if(cl>0.){float n=pFbm(vP*3.4+uSeed);col*=mix(1.,.38+.62*smoothstep(.62,.38,n),cl);col+=tI*cl*.10*smoothstep(.45,.75,n)*Eb(N,5.);}
  if(cG>0.)col=mix(col,(tI*.45+.55)*(Eb(-V,3.5)*.7+Eb(reflect(V,N),4.)*.6),clamp(cG*.75,0.,.8));clear=(col*body+add_)*(1.-fr)+E(reflect(V,N))*fr;}
 if(f>.01){vec3 n2=normalize(N+(vec3(pFbm(vP*22.),pFbm(vP*22.+9.),pFbm(vP*22.+21.))-.47)*.3*f);vec3 T=pow(tI,vec3(1.15))*.9+.03;
  vec3 thru=Eb(refract(V,n2,1./1.3),4.5)*.55+Eb(-n2,5.)*.35;float st=.75+.5*pFbm(vP*vec3(5.,16.,5.)+uSeed);
  fros=T*(Eb(n2,5.)*.62+thru)*st+Eb(reflect(V,n2),mix(5.,3.6,uWet))*(fr*.6+uWet*.05)+add_*.5;}
 vec3 o=mix(clear,fros,smoothstep(0.,1.,f));o*=1.-.8*cL;o+=uTint*uGlow;gl_FragColor=vec4(o,1.);}`;
const tintOf = (gem, c) => { const T = GEMS[gem].tint; if (gem === 'diamond') return [lerp(.98, .99, c), lerp(.95, .995, c), lerp(.8, 1, c)]; const k = lerp(.45, 1.28, c); return T.map(v => Math.pow(v, k)); }, tint2 = (T, c) => T ? T.map(v => Math.pow(v, lerp(.6, 1.2, c))) : [1, 1, 1];
export function gemMaterial(gem, o = {}) {
  const g = GEMS[gem];
  return new THREE.ShaderMaterial({
    defines: { FX: g.fx || 0, ...(o.cr > 0 ? { CR: 1 } : {}) }, vertexShader: VS, fragmentShader: FS,
    uniforms: { uBn: { value: o.bounces || 6 }, uPl: { value: [...Array(MAXP)].map(() => new THREE.Vector4(0, 1, 0, 9)) }, uN: { value: 0 }, uEnv: gemEnv, uEnvI: o.envI || gemEnvI, uTint: { value: V3(...tintOf(gem, o.col ?? .6)) }, uIor: { value: g.ior }, uDisp: { value: g.disp }, uClar: { value: o.clarity ?? 1 }, uWet: { value: 0 }, uGlow: { value: o.glow || 0 }, uSeed: { value: o.seed || 0 }, uT2: { value: V3(...tint2(g.t2, o.col ?? .6)) }, uT3: { value: V3(...(g.t3 || [1, 1, 1])) }, uTime, uCr: { value: o.cr || 0 } }
  });
}
export function gemGeometry(faces, geo = new THREE.BufferGeometry()) {
  const p = [], n = [], f = [];
  for (const F of faces) for (let i = 1; i < F.poly.length - 1; i++) for (const q of [F.poly[0], F.poly[i], F.poly[i + 1]]) { p.push(...q); n.push(...F.plane.n); f.push(F.plane.f || 0); }
  geo.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); geo.setAttribute('frost', new THREE.Float32BufferAttribute(f, 1));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); geo.computeBoundingSphere(); return geo;
}
const faceC = new WeakMap(); export const facesOf = s => { if (!s.planes) return cutFaces(s.cut || 'brilliant'); let f = faceC.get(s); if (!f) faceC.set(s, f = polyhedron(s.planes.map(p => ({ n: [p[0], p[1], p[2]], d: p[3], f: 0 })))); return f; }; // the facets of a finished stone, as it was really cut
export function setPlanes(mat, faces) { const u = mat.uniforms; let i = 0; for (const f of faces) { if (i >= MAXP) break; u.uPl.value[i++].set(...f.plane.n, f.plane.d); } u.uN.value = i; }
export function gemMesh(gem, faces, o = {}) {
  const m = gemMaterial(gem, o); setPlanes(m, faces); const me = new THREE.Mesh(gemGeometry(faces), m); me.castShadow = true;
  me.userData.update = fs => { me.geometry.dispose(); me.geometry = gemGeometry(fs); setPlanes(m, fs); }; return me;
}
const cutGeo = {};
// A finished stone. stone: {gem, cut, clarity, seed, planes?}; planes keep the player's own facet errors.
export function stoneMesh(stone, o = {}) {
  if (stone.planes) { return gemMesh(stone.gem, facesOf(stone), { clarity: stone.clarity, seed: stone.seed % 97, col: colourOf(stone), cr: stone.cr, ...o }); }
  const c = stone.cut || 'brilliant', m = gemMaterial(stone.gem, { clarity: stone.clarity ?? 1, seed: (stone.seed || 0) % 97, col: colourOf(stone), cr: stone.cr, ...o }); setPlanes(m, cutFaces(c));
  const me = new THREE.Mesh(cutGeo[c] ||= gemGeometry(cutFaces(c)), m); me.castShadow = true; return me;
}
export function roughMesh(gem, seed, o = {}) { return gemMesh(gem, polyhedron(roughPlanes(gem, seed, o.ch)), { clarity: .8, seed: seed % 97, col: colourOf({ seed }), ...o }); }
// One small stone for each way that stones are drawn. of: only for these. They are there so that their programs are ready before the first one is seen.
export const kinds = of => { const F = {}; for (const k of of || Object.keys(GEMS)) if (GEMS[k]) F[GEMS[k].fx || 0] ??= k; return Object.values(F).map(k => () => roughMesh(k, 5, { bounces: 3 })); };
const sharedM = {};
export function meleeMaterial(gem) { return sharedM[gem] ||= (() => { const m = gemMaterial(gem, { bounces: 4 }); setPlanes(m, cutFaces('brilliant')); return m; })(); }
export const meleeGeometry = () => cutGeo.brilliant ||= gemGeometry(cutFaces('brilliant'));
// ---------- damage ----------
// How well a gem takes a knock. Above 1 is tough. Diamonds are hard, which is not the same thing: they split.
const TOUGH = { sphene: .62, lapis: .8, malachite: .7, kunzite: .66, euclase: .68, jet: .75, morganite: .9, chrysoberyl: 1.4, taaffeite: 1.3, zircon: .85, painite: 1.3, blackdiamond: 1.7, musgravite: 1.35, heartstone: 1.25, rimefire: .75, sapphire: 1.45, ruby: 1.4, padparadscha: 1.4, garnet: 1.2, spinel: 1.25, alexandrite: 1.3, emerald: .72, topaz: .85, tanzanite: .66, blackopal: .6, moonstone: .75, nightglass: .7, aurorite: .8, cinderheart: 1.2 };
export const toughness = g => TOUGH[g] || 1;
// A blow. dir: where it landed, in the stone's own space. Changes the stone and says what happened.
export function knock(s, dir, force, r = Math.random) {
  const t = toughness(s.gem), k = clamp((.05 + force * .3) * (.8 + r() * .5) / Math.sqrt(t), .03, .32), before = volume(polyhedron(roughPlanes(s.gem, s.seed, s.ch))); s.hp = (s.hp ?? 1) - force * (.9 + r() * .3) / t; const c0 = s.cr || 0;
  if (dir && (s.ch || []).length < 6) { const n = nrm(dir); (s.ch ||= []).push([n[0], n[1], n[2], k].map(v => Math.round(v * 100) / 100)); s.ct = Math.max(.2, Math.round(s.ct * clamp(volume(polyhedron(roughPlanes(s.gem, s.seed, s.ch))) / before, .6, .99) * 10) / 10); }
  if (r() < force * 1.5 / t || !dir) s.cr = Math.min(3, c0 + 1); s.clarity = Math.max(.12, Math.round((s.clarity - (.02 + force * .28) / t) * 100) / 100); return { cracked: (s.cr || 0) > c0, chipped: !!dir, broken: s.hp <= 0 };
}
export function shards(s, r = Math.random) { const n = 2 + Math.floor(r() * 2.4), L = []; for (let i = 0; i < n; i++) { const a = r() * TAU, y = r() * 1.6 - .8, q = Math.sqrt(1 - y * y); L.push({ gem: s.gem, col: s.col, ct: Math.max(.2, Math.round(s.ct * (.1 + r() * .13) * 10) / 10), clarity: Math.max(.12, Math.round(s.clarity * (.55 + r() * .25) * 100) / 100), seed: (s.seed * 13 + i * 997) % 9973 + 1, sh: 1, cr: r() < .6 ? 1 : 0, ch: [[q * Math.cos(a), y, q * Math.sin(a), .3 + r() * .14], [-q * Math.sin(a), y * .4, q * Math.cos(a), .16 + r() * .14]].map(c => c.map(v => Math.round(v * 100) / 100)) }); } return L; }
const NUM = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six']; export const damageText = s => { const a = s.cr || 0, b = s.cut ? 0 : (s.ch || []).length; if (s.sh && !s.cut) return 'A broken shard' + (a ? ', cracked' : ''); return [a ? `${NUM[a]} crack${a > 1 ? 's' : ''}` : '', b ? `${a ? NUM[b].toLowerCase() : NUM[b]} chip${b > 1 ? 's' : ''}` : ''].filter(Boolean).join(', '); };
const hurt = s => Math.pow(.86, s.cr || 0) * (s.cut ? 1 : Math.pow(.96, (s.ch || []).length) * (s.sh ? .7 : 1));
// "marquise cut", "emerald step cut", "Ceylon cut": what people call it in a sentence
export const cutWord = c => { const n = CUTS[c].name.replace(/ cut$/, ''); return (/^(Thale|Odile|Champion|Swiss|Ceylon|Flanders|Asscher)/.test(n) ? n : n.charAt(0).toLowerCase() + n.slice(1)) + ' cut'; }, theCut = c => /\u2019s /.test(CUTS[c].name) ? cutWord(c) : 'the ' + cutWord(c);
export const FLATTER = 1.12; // some cuts were made for some stones
// What else a cut is good at: its reasons, each worth up to a fifth more, or a little less where it is wrong for the stone.
export const LIKES = {
  clear: { t: 'Shows how clear it is', n: 'clear stones', k: s => s.clarity >= .78 ? .18 * clamp((s.clarity - .78) / .16) : -.16 * clamp((.72 - s.clarity) / .25) }, flaw: { t: 'Hides its flaws', n: 'flawed stones', k: s => s.clarity <= .76 ? .24 * clamp((.76 - s.clarity) / .24) : -.04 * clamp((s.clarity - .8) / .15) },
  pale: { t: 'Deepens its pale colour', n: 'pale stones', k: s => .2 * clamp((.52 - colourOf(s)) / .3) }, rich: { t: 'Shows off its rich colour', n: 'richly coloured stones', k: s => .16 * clamp((colourOf(s) - .55) / .3) - .06 * clamp((.4 - colourOf(s)) / .2) },
  small: { t: 'Makes a small stone look larger', n: 'small stones', k: s => .2 * clamp((1.7 - s.ct) / 1.1) }, big: { t: 'Needs a large stone, and this is one', n: 'large stones', k: s => .18 * clamp((s.ct - 2.4) / 3.6) },
};
const likesOf = c => (CUTS[c]?.like || []).filter(l => LIKES[l]); // a word that is not in LIKES must never keep the window at the wheel shut
export const suit = (s, c = s.cut) => likesOf(c).reduce((a, l) => a * (1 + LIKES[l].k(s)), CUTS[c].gems?.includes(s.gem) ? FLATTER : 1), reasons = (s, c = s.cut) => likesOf(c).filter(l => LIKES[l].k(s) >= .04).map(l => LIKES[l].t), likesText = c => likesOf(c).length ? `Best for ${likesOf(c).map(l => LIKES[l].n).join(' and ')}.` : '';
const WAS = { rose: 1, step: 1.4, asscher: 1.55, oval: 1.75, brilliant: 2, star: 2.35, cushion: 1.95, pear: 2.35, marquise: 2.1, trillion: 2.05, princess: 2.05, table: 1.2, swiss: 1.66, baguette: 2.15, hexagon: 2, halfmoon: 2.5, kite: 2.6, checker: 1.95, radiant: 2.1, doublerose: 1.95, euro: 2.12, penta: 2.25, mosaic: 2.3 }, OLDG = new Set(['cushion', 'pear', 'marquise', 'trillion', 'princess', 'table', 'swiss', 'baguette', 'hexagon', 'halfmoon', 'kite', 'checker', 'radiant', 'doublerose', 'euro', 'penta']); // what cuts were worth before there were fourteen shapes of rough
export const keepWorth = s => { if (!s?.cut || s.w || !WAS[s.cut]) return; const k = WAS[s.cut] * (OLDG.has(s.cut) && CUTS[s.cut].gems.includes(s.gem) ? FLATTER : 1) / (CUTS[s.cut].mult * suit(s)); if (k > 1.005) s.w = Math.round(k * 100) / 100; }; // a stone that was cut then is never worth less now
export function gemValue(s) { const g = GEMS[s.gem], ct = s.ct, kc = (.62 + .76 * colourOf(s)) * hurt(s); if (!s.cut) return Math.round(g.price * kc * Math.pow(ct, 1.15) * (.35 + .65 * s.clarity) * .06 + 1); return Math.round(g.price * kc * Math.pow(ct, 1.35) * (.4 + .6 * s.clarity) * CUTS[s.cut].mult * suit(s) * (s.w || 1) * (s.b || 1) * (s.mm ? .5 : 1) /* cut by a machine */ * (.25 + 1.0 * Math.pow(s.quality, 1.6)) + 1); }
