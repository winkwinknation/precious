// Gem species, facet geometry (real plane cutting) and a ray-traced gem shader.
import { THREE, RNG, PI, TAU, clamp, lerp, V3, GLSL_NOISE, studioEnv, uTime } from './core.js';

// tint: light that survives one unit of travel. price: crowns per carat (clean, well cut).
// fx: 1 two colours, 2 play of colour, 3 milky sheen, 4 inner fire, 5 shifting colour, 6 stars inside, 7 sunrise, 8 moving water. t2, t3: further colours. d: a line for the tray.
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
  smoky: { name: 'Smoky quartz', ior: 1.55, disp: .013, tint: [.66, .47, .31], price: 4, tier: 1, habit: 'hex', css: '#7d5c3f', d: 'Brown as lamp smoke, and nearly as common.' },
  rosequartz: { name: 'Rose quartz', ior: 1.55, disp: .013, tint: [.97, .7, .74], price: 5, tier: 1, habit: 'hex', css: '#eeb0b8', d: 'A little cloudy, always. That is where the pink lives.' },
  moonstone: { name: 'Moonstone', ior: 1.52, disp: .012, tint: [.88, .92, .97], t2: [.3, .58, 1], fx: 3, price: 10, tier: 1, habit: 'slab', css: '#c9d9ee', d: 'A blue light slides across it when you tilt it.' },
  ametrine: { name: 'Ametrine', ior: 1.55, disp: .013, tint: [.6, .28, .88], t2: [.99, .74, .16], fx: 1, price: 20, tier: 2, habit: 'hex', css: '#b98a7c', d: 'Amethyst at one end, citrine at the other.' },
  spinel: { name: 'Flame spinel', ior: 1.72, disp: .02, tint: [.98, .33, .17], price: 34, tier: 2, habit: 'octa', css: '#f0523a', d: 'Half the rubies in old crowns are really this.' },
  tanzanite: { name: 'Tanzanite', ior: 1.69, disp: .021, tint: [.36, .31, .93], price: 88, tier: 3, habit: 'prism', css: '#5a4fd6', d: 'Violet from one side and blue from the other.' },
  blackopal: { name: 'Black opal', ior: 1.45, disp: .01, tint: [.2, .22, .32], t2: [1, 1, 1], fx: 2, price: 105, tier: 3, habit: 'slab', css: '#33507a', d: 'Every colour there is, in a stone the colour of night.' },
  padparadscha: { name: 'Padparadscha', ior: 1.77, disp: .018, tint: [.99, .55, .4], price: 175, tier: 4, habit: 'barrel', css: '#f58d6c', d: 'A sapphire the colour of a lotus at sunset.' },
  paraiba: { name: 'Paraiba tourmaline', ior: 1.63, disp: .017, tint: [.08, .9, .87], price: 190, tier: 4, habit: 'prism', css: '#19ddd6', d: 'Copper in the stone makes it look lit from behind.' },
  tidestone: { name: 'Tidestone', ior: 1.66, disp: .02, tint: [.1, .6, .74], t2: [.5, 1, .92], fx: 8, price: 240, tier: 4, habit: 'barrel', css: '#2fa0b0', d: 'Found only under still water. Something in it is not still.' },
  aurorite: { name: 'Aurorite', ior: 1.74, disp: .03, tint: [.14, .96, .52], t2: [.78, .24, .98], fx: 5, price: 330, tier: 5, habit: 'hex', css: '#58d0a8', d: 'Green, then violet, then green. It depends where you stand.' },
  caldmerite: { name: 'Caldmerite', ior: 1.79, disp: .026, tint: [1, .7, .14], t2: [.03, .66, .7], fx: 1, price: 380, tier: 5, habit: 'dodeca', css: '#8fa860', d: 'Gold running into sea-green. It has never been found anywhere but here.' },
  reddiamond: { name: 'Red diamond', ior: 2.42, disp: .044, tint: [.93, .13, .17], price: 420, tier: 5, habit: 'octa', css: '#c81f2e', d: 'Most cutters go their whole lives without seeing one.' },
  cinderheart: { name: 'Cinderheart', ior: 1.8, disp: .022, tint: [.62, .09, .05], t2: [1, .4, .05], fx: 4, price: 560, tier: 6, habit: 'dodeca', css: '#ff6a1a', d: 'There is a coal in the middle that has not gone out.' },
  bluediamond: { name: 'Blue diamond', ior: 2.42, disp: .044, tint: [.42, .68, .99], price: 620, tier: 6, habit: 'octa', css: '#8fbdf0', d: 'Ice, with a piece of the sky in it.' },
  nightglass: { name: 'Nightglass', ior: 1.6, disp: .02, tint: [.2, .2, .52], t2: [.8, .9, 1], fx: 6, price: 900, tier: 7, habit: 'slab', css: '#2a2f78', d: 'Hold it up to a dark window. There are stars in it, and they are not ours.' },
  dawnstone: { name: 'Dawnstone', ior: 1.9, disp: .036, tint: [.99, .46, .5], t2: [1, .84, .4], t3: [.52, .78, 1], fx: 7, price: 1150, tier: 7, habit: 'octa', css: '#ffc09a', d: 'A whole sunrise, the size of a thumbnail.' },
  // Stones from far away. None of them is found in the mine: the Magpie brings them. hard: the wheel it takes. at: the permit before the purser shows you one.
  fireopal: { name: 'Fire opal', ior: 1.45, disp: .012, tint: [1, .42, .08], price: 30, tier: 9, far: 1, hard: 2, at: 0, habit: 'slab', css: '#ff6a1c', d: 'From the ice coast, of all places. It looks as though it would burn a hole in your pocket.' },
  sunstone: { name: 'Sunstone', ior: 1.54, disp: .013, tint: [.98, .6, .3], t2: [1, .85, .45], fx: 3, price: 66, tier: 9, far: 1, hard: 2, at: 1, habit: 'hex', css: '#f0a050', d: 'Sailors used to steer by it. There is a warm light in it that moves when you do.' },
  benitoite: { name: 'Benitoite', ior: 1.76, disp: .046, tint: [.24, .42, .98], price: 150, tier: 9, far: 1, hard: 3, at: 2, habit: 'octa', css: '#3f6cf0', d: 'As blue as a sapphire, with more fire than a diamond. There is one hill in the world that has any.' },
  greendiamond: { name: 'Green diamond', ior: 2.42, disp: .044, tint: [.5, .96, .6], price: 400, tier: 9, far: 1, hard: 5, at: 4, habit: 'octa', css: '#7be69a', d: 'The green goes only a hair deep in most of them. In this one, it goes all the way.' },
  stormstone: { name: 'Stormstone', ior: 1.82, disp: .034, tint: [.3, .38, .56], t2: [.7, .86, 1], fx: 8, price: 640, tier: 9, far: 1, hard: 6, at: 5, habit: 'barrel', css: '#5c78a8', d: 'Found on the tops of masts, the morning after. It is never quite still.' },
  whalefire: { name: 'Whalefire', ior: 1.86, disp: .036, tint: [.12, .82, .7], t2: [.95, .55, .15], fx: 5, price: 1050, tier: 9, far: 1, hard: 7, at: 6, habit: 'dodeca', css: '#38d8b0', d: 'Nobody will say where it comes from, and the whales are not telling either.' },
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
export const CUTS = {
  rose: { name: 'Rose cut', mult: 1, tiers: rose, cost: 0, blurb: 'A flat base and a domed crown. Forgiving, with a soft glow.' },
  step: { name: 'Emerald step', mult: 1.4, tiers: () => step(1, .72, 1.075), cost: 0, blurb: 'Long mirrored terraces that show off colour and clarity.' },
  asscher: { name: 'Asscher', mult: 1.55, tiers: () => step(.88, .88, 1), cost: 900, blurb: 'A square step cut. Concentric windows, deep and quiet.' },
  oval: { name: 'Oval brilliant', mult: 1.75, tiers: () => brilliant(1, .74), cost: 0, blurb: 'A brilliant drawn long. Fire end to end.' },
  brilliant: { name: 'Round brilliant', mult: 2, tiers: () => brilliant(), cost: 6000, blurb: 'Fifty-eight facets. The brightest cut there is, and the least forgiving.' },
  star: { name: 'Thale\u2019s star', mult: 2.35, tiers: star, cost: 0, blurb: 'Six rays under a small table. He drew it once and never cut it.' },
  cushion: { name: 'Old cushion', mult: 1.95, tiers: cushion, cost: 0, friend: 'perpetua', gems: ['ruby', 'sapphire', 'spinel'], blurb: 'A soft square with a small table and a high crown. Made to be seen by candlelight.' },
  pear: { name: 'Pear', mult: 2.35, tiers: pear, cost: 0, friend: 'odile', gems: ['aquamarine', 'topaz', 'paraiba'], blurb: 'Round at one end, pointed at the other. It always looks as if it is about to fall.' },
  marquise: { name: 'Marquise', mult: 2.1, tiers: marquise, cost: 0, friend: 'tobit', gems: ['peridot', 'emerald', 'tanzanite'], blurb: 'A little boat, sharp at both ends. It looks larger than it weighs.' },
  trillion: { name: 'Trillion', mult: 2.05, tiers: trillion, cost: 0, friend: 'soraya', gems: ['tanzanite', 'aurorite', 'garnet'], blurb: 'Three curved sides, like a sail with the wind in it. Good for thin rough.' },
  princess: { name: 'Princess', mult: 2.05, tiers: princess, cost: 0, friend: 'linnet', gems: ['diamond', 'amethyst', 'bluediamond'], blurb: 'Square on top and all chevrons underneath. It keeps a great deal of a blocky stone.' },
  table: { name: 'Table cut', mult: 1.2, tiers: table, cost: 60, gems: ['diamond', 'emerald'], blurb: 'The oldest cut there is. Flat, plain and hardly any waste, so it is the one for thin rough.' },
  swiss: { name: 'Swiss cut', mult: 1.66, tiers: swiss, cost: 260, gems: ['garnet', 'citrine', 'peridot', 'spinel'], blurb: 'A round brilliant with half the facets left out. Quick work, and plenty of sparkle for the trouble.' },
  baguette: { name: 'Baguette', mult: 2.15, tiers: () => terrace(box4s(1, .5), [[1, -.045], [.6, -.33], [0, -.56]], [[1, .045], [.74, .17]]), cost: 450, gems: ['aquamarine', 'tourmaline', 'emerald'], blurb: 'Long, narrow and strict, with square corners. It uses a column from one end to the other.' },
  hexagon: { name: 'Hexagon step', mult: 2, tiers: () => terrace(ngon(6, .9), [[1, -.045], [.68, -.42], [.34, -.68], [0, -.84]], [[1, .045], [.82, .2], [.64, .29]]), cost: 800, gems: ['aquamarine', 'emerald', 'tidestone', 'amethyst'], blurb: 'Six sides, in terraces. Half the crystals in the hill were nearly this shape already.' },
  halfmoon: { name: 'Half moon', mult: 2.5, tiers: halfmoon, cost: 1500, gems: ['moonstone', 'sapphire', 'blackopal', 'diamond'], blurb: 'One straight side and one round one. Made for flat or lopsided rough.' },
  kite: { name: 'Kite', mult: 2.6, tiers: kite, cost: 2400, gems: ['tanzanite', 'alexandrite', 'tourmaline', 'nightglass'], blurb: 'Four sides, one of them in a hurry. Very shallow, so it does well with thin stones.' },
  checker: { name: 'Checkerboard', mult: 1.95, tiers: checker, cost: 3500, need: 8, gems: ['smoky', 'citrine', 'rosequartz', 'amethyst', 'ametrine', 'topaz'], blurb: 'A dome of little squares and no table at all. It wakes up a large, pale stone.' },
  radiant: { name: 'Radiant', mult: 2.1, tiers: radiant, cost: 6000, need: 14, gems: ['diamond', 'spinel', 'reddiamond', 'bluediamond'], blurb: 'The outline of an emerald cut, with the fire of a brilliant.' },
  doublerose: { name: 'Double rose', mult: 1.95, tiers: doublerose, cost: 0, gems: ['garnet', 'moonstone', 'rosequartz', 'cinderheart'], blurb: 'A rose cut on both sides. There is no right way up. You worked it out for yourself.' },
  euro: { name: 'Champion\u2019s round', mult: 2.12, tiers: () => fancy(ring(8, 0, a => [a, Math.cos(a), Math.sin(a)]), ring(16, .5, a => [a, Math.cos(a), Math.sin(a)]), { H: .82, A: .6, tab: .42, culet: .09, g: .04 }), cost: 0, gems: ['diamond', 'ruby', 'dawnstone', 'caldmerite'], blurb: 'A tall crown, a tiny table, and a window at the very bottom. The Guild shows it only to people who have won the Cup.' },
  penta: { name: 'Five-sided star', mult: 2.25, tiers: penta, cost: 0, gems: ['tidestone', 'paraiba', 'aurorite', 'padparadscha'], blurb: 'Somebody scratched it into the wall beside the Drowned Stair, with every angle written in.' },
  mosaic: { name: 'Odile\u2019s mosaic', mult: 2.3, tiers: mosaic, cost: 0, friend: 'odile', blurb: 'Six rows of twelve and one small table. Nobody else has the patience.' },
};
const cutCache = {};
export function cutPlanes(cut) { return cutCache[cut] ||= CUTS[cut].tiers().flatMap(t => t.f.map(f => ({ ...planeOf(f), f: 0 }))); }
export function cutFaces(cut) { return cutCache[cut + '_f'] ||= polyhedron(cutPlanes(cut)); }

// Natural crystal shapes. Each suits some cuts and wastes stone in others; the yield is measured, not looked up.
export const SHAPES = {
  point: { name: 'Double pyramid', d: 'Two pyramids base to base. Made for a round brilliant.' },
  column: { name: 'Long column', d: 'A six-sided prism. An emerald step runs its full length.' },
  block: { name: 'Square block', d: 'Nearly a cube. An Asscher wastes the least of it.' },
  pebble: { name: 'River pebble', d: 'Long and rounded by water. Ovals were invented for these.' },
  plate: { name: 'Flat plate', d: 'Wide and thin. A rose cut keeps most of it, anything deeper throws it away.' },
};
const BIAS = { hex: ['column', 'column', 'column', 'pebble', 'plate'], barrel: ['pebble', 'pebble', 'plate', 'block', 'point'], prism: ['column', 'column', 'block', 'pebble', 'plate'], octa: ['point', 'point', 'point', 'block', 'plate'], dodeca: ['block', 'block', 'point', 'pebble', 'plate'], slab: ['plate', 'plate', 'pebble', 'block', 'column'] };
export const shapeOf = (gem, seed) => { const r = RNG(seed * 3571 + 29); r(); return BIAS[GEMS[gem].habit][Math.floor(r() * 5)]; };
export const colourOf = s => { if (s.col !== undefined) return s.col; const r = RNG(s.seed * 911 + 71); r(); return Math.round((.15 + .8 * Math.pow(r(), .9)) * 100) / 100; };
export const clarityGrade = c => c >= .94 ? 'Flawless' : c >= .84 ? 'Eye-clean' : c >= .7 ? 'Lightly included' : c >= .5 ? 'Included' : 'Heavily flawed';
export const colourGrade = (gem, c) => (gem === 'diamond' ? ['Yellowish', 'Tinted', 'Near white', 'White', 'Ice white'] : ['Pale', 'Fair', 'Good', 'Rich', 'Vivid'])[Math.min(4, Math.floor(c * 5))];
export function roughPlanes(gem, seed, ch) { // ch: chips knocked off it, each [nx, ny, nz, share of the depth lost]
  const r = RNG(seed * 7919 + 13), h = shapeOf(gem, seed), P = [], add = (x, y, z, d) => P.push({ n: nrm([x, y, z]), d, f: .85, rough: 1 }), jit = (a, k = .1) => a * (1 + (r() - .5) * k);
  if (h === 'point') { for (let i = 0; i < 8; i++) for (const q of [1, -1]) { const a = (i + r() * .16) / 8 * TAU, g = q > 0 ? .66 : .73; add(Math.sin(g) * Math.cos(a), q * Math.cos(g), Math.sin(g) * Math.sin(a), jit(Math.sin(g), .035)); } add(0, 1, 0, jit(.52, .06)); add(.03, -1, 0, jit(.95, .05)); }
  else if (h === 'column') { const w = .74; for (let i = 0; i < 6; i++) { const a = i / 6 * TAU + PI / 6; add(0, Math.cos(a) * 1.0, Math.sin(a), jit(w, .08)); } for (const q of [1, -1]) { add(q, 0, 0, jit(1.5, .08)); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; add(q * 1.5, Math.cos(a), Math.sin(a), jit(1.36, .06)); } } }
  else if (h === 'block') { for (const q of [1, -1]) { add(q, 0, .04 * r(), jit(.92, .07)); add(.04 * r(), q, 0, jit(.78, .07)); add(0, .04 * r(), q, jit(.92, .07)); } for (const x of [1, -1]) for (const z of [1, -1]) { add(x, 0, z, jit(1.14, .05)); add(x, -1, z, jit(1.24, .06)); add(x, 1, z, jit(1.3, .06)); } }
  else if (h === 'pebble') { for (let i = 0; i < 26; i++) { const y = 1 - 2 * (i + .5) / 26, q = Math.sqrt(1 - y * y), a = i * 2.39996 + r() * .25, n = [q * Math.cos(a), y, q * Math.sin(a)]; add(n[0], n[1], n[2], Math.hypot(n[0] * 1.28, n[1] * .8, n[2] * .94) * (1 + (r() - .5) * .05)); } }
  else { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU + r() * .2; add(Math.cos(a), 0, Math.sin(a), jit(1.12, .08)); add(Math.cos(a + .4), .9, Math.sin(a + .4), jit(1.02, .06)); } add(0, 1, 0, jit(.62, .08)); add(.05 * r(), -1, .05 * r(), jit(.14, .2)); }
  for (let i = 0; i < 5; i++) { const a = r() * TAU, y = r() * 1.6 - .8, q = Math.sqrt(1 - y * y), n = [q * Math.cos(a), y, q * Math.sin(a)]; const s = support(polyhedron(P), n); if (s < 5) add(n[0], n[1], n[2], s * (.955 + r() * .03)); } if (ch) for (const c of ch) { const n = nrm(c), s = support(polyhedron(P), n), b = support(polyhedron(P), [-n[0], -n[1], -n[2]]); P.push({ n, d: s - (s + b) * c[3], f: .3, rough: 1, chip: 1 }); } return P;
}
// How large a finished stone fits inside this rough, and how much weight survives.
const fitC = {}; export function fitCut(gem, seed, cut, ch) {
  const key = gem + seed + cut + (ch ? ch.join('|') : ''); if (fitC[key]) return fitC[key]; const P = roughPlanes(gem, seed, ch), F = polyhedron(P), V0 = volume(F), C = cutFaces(cut), V1 = volume(C), pts = []; const seen = new Set(); C.forEach(f => f.poly.forEach(p => { const k = p.map(v => v.toFixed(3)).join(); if (!seen.has(k)) { seen.add(k); pts.push(p); } })); let best = null;
  const B = [[[1, 0, 0], [0, 1, 0], [0, 0, 1]], [[0, 0, 1], [0, 1, 0], [-1, 0, 0]], [[1, 0, 0], [0, 0, 1], [0, -1, 0]], [[0, 1, 0], [0, 0, 1], [1, 0, 0]], [[0, 1, 0], [-1, 0, 0], [0, 0, 1]], [[0, 0, 1], [1, 0, 0], [0, 1, 0]]];
  for (const m of B) for (const fl of [1, -1]) for (let k = 0; k < 6; k++) { const a = k / 6 * PI / 2, c = Math.cos(a), s = Math.sin(a), R = p => { const x = p[0] * c - p[2] * s, z = p[0] * s + p[2] * c, y = p[1] * fl; return [m[0][0] * x + m[1][0] * y + m[2][0] * z, m[0][1] * x + m[1][1] * y + m[2][1] * z, m[0][2] * x + m[1][2] * y + m[2][2] * z]; }; const Q = pts.map(R), H = P.map(p => { let v = -9; for (const q of Q) { const d = dot(p.n, q); if (d > v) v = d; } return v; }); let t = [0, 0, 0]; const S = u => { let v = 9, w = 0; P.forEach((p, i) => { if (H[i] < 1e-6) return; const e = (p.d - dot(p.n, u)) / H[i]; if (e < v) { v = e; w = i; } }); return [v, w]; }; let st = .12, cur = S(t); for (let i = 0; i < 70; i++) { const n = P[cur[1]].n, u = [t[0] - n[0] * st, t[1] - n[1] * st, t[2] - n[2] * st], q = S(u); if (q[0] > cur[0] + 1e-5) { t = u; cur = q; } else st *= .72; } if (!best || cur[0] > best.s) best = { s: cur[0], t, inv: n => { const x = dot(m[0], n), y = dot(m[1], n) * fl, z = dot(m[2], n); return [x * c + z * s, y, -x * s + z * c]; } }; }
  const planes = P.map(p => ({ ...p, n: best.inv(p.n), d: (p.d - dot(p.n, best.t)) / best.s * 1.012 + .006 })); return fitC[key] = { keep: clamp(Math.pow(best.s, 3) * V1 / V0, .05, .95), planes };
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
const FS = GLSL_NOISE + /*glsl*/`
uniform vec4 uPl[${MAXP}];uniform int uN;uniform samplerCube uEnv;uniform vec3 uTint;uniform float uIor,uDisp,uEnvI,uClar,uWet,uGlow,uSeed;uniform vec3 uT2,uT3;uniform float uTime,uCr;
varying vec3 vP,vN,vC;varying float vF;varying mat3 vM;varying vec3 vW;
vec3 E(vec3 d){return textureCube(uEnv,vM*d).rgb*uEnvI;}
vec3 Eb(vec3 d,float l){return textureLod(uEnv,vM*d,l).rgb*uEnvI;}
float tr(vec3 p,vec3 d,float ior,float tn_,int ch){float col=0.,thr=1.,k=-log(tn_),len=0.;
 for(int b=0;b<BOUNCES;b++){float t=1e5;vec3 n=vec3(0,1,0);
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
#endif
 float cL=0.,cG=0.;if(uCr>.5){vec3 rd=refract(V,N,1./uIor);for(int i=0;i<3;i++){if(float(i)>=uCr)break;float k=float(i),w=uSeed*1.7+k*2.4;vec3 n=normalize(vec3(sin(w),.5*cos(uSeed*2.3+k*1.9),cos(w*1.3)));float o=.24*sin(uSeed*3.1+k*5.);
   float a=dot(n,vP)-o+(pFbm(vP*4.+k*7.)-.46)*.34;cL=max(cL,smoothstep(.022,.004,abs(a))*smoothstep(.2,.42,pFbm(vP*1.7+k*3.+uSeed)));
   float dn=dot(n,rd),t=abs(dn)>.02?(o-dot(n,vP))/dn:-1.;if(t>0.&&t<1.8){vec3 m=vP+rd*t;float e=pFbm(m*2.2+k*11.+uSeed);cG=max(cG,smoothstep(.42,.56,e)*(.35+.65*pow(pFbm(m*vec3(11.,5.,9.)),2.)*2.2)*(.4+.6*abs(dn)));}}}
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
    defines: { BOUNCES: o.bounces || 6, FX: g.fx || 0 }, vertexShader: VS, fragmentShader: FS,
    uniforms: { uPl: { value: [...Array(MAXP)].map(() => new THREE.Vector4(0, 1, 0, 9)) }, uN: { value: 0 }, uEnv: gemEnv, uEnvI: o.envI || gemEnvI, uTint: { value: V3(...tintOf(gem, o.col ?? .6)) }, uIor: { value: g.ior }, uDisp: { value: g.disp }, uClar: { value: o.clarity ?? 1 }, uWet: { value: 0 }, uGlow: { value: o.glow || 0 }, uSeed: { value: o.seed || 0 }, uT2: { value: V3(...tint2(g.t2, o.col ?? .6)) }, uT3: { value: V3(...(g.t3 || [1, 1, 1])) }, uTime, uCr: { value: o.cr || 0 } }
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
const sharedM = {};
export function meleeMaterial(gem) { return sharedM[gem] ||= (() => { const m = gemMaterial(gem, { bounces: 4 }); setPlanes(m, cutFaces('brilliant')); return m; })(); }
export const meleeGeometry = () => cutGeo.brilliant ||= gemGeometry(cutFaces('brilliant'));
// ---------- damage ----------
// How well a gem takes a knock. Above 1 is tough. Diamonds are hard, which is not the same thing: they split.
const TOUGH = { sapphire: 1.45, ruby: 1.4, padparadscha: 1.4, garnet: 1.2, spinel: 1.25, alexandrite: 1.3, emerald: .72, topaz: .85, tanzanite: .66, blackopal: .6, moonstone: .75, nightglass: .7, aurorite: .8, cinderheart: 1.2 };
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
export const FLATTER = 1.12; // some cuts were made for some stones
export function gemValue(s) { const g = GEMS[s.gem], ct = s.ct, kc = (.62 + .76 * colourOf(s)) * hurt(s); if (!s.cut) return Math.round(g.price * kc * Math.pow(ct, 1.15) * (.35 + .65 * s.clarity) * .06 + 1); return Math.round(g.price * kc * Math.pow(ct, 1.35) * (.4 + .6 * s.clarity) * CUTS[s.cut].mult * (CUTS[s.cut].gems?.includes(s.gem) ? FLATTER : 1) * (.25 + 1.0 * Math.pow(s.quality, 1.6)) + 1); }
