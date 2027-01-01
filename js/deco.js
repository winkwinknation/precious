// What is laid on hot glass: threads, feathers, splinters, dots and slices of a cane. It is all kept as a few numbers and painted onto a texture whenever somebody needs to see it.
// u goes once round the piece (0 to 1). s goes from the pipe to the end, and it counts glass, not length: where the glass is stretched, the pattern is stretched along with it.
import { THREE, PI, TAU, clamp, lerp, RNG } from './core.js';
import { light } from './tex.js';
import { shades$css as css } from './core.js';

// ---------- slices ----------
// What you see when a thick rod with a pattern in it is stretched out and cut. c: colours from the middle to the outside. Drawn with radius 1 round 0, 0
const star = (x, n, a, b, ph = 0) => { x.beginPath(); for (let i = 0; i < n * 2; i++) { const t = i / n / 2 * TAU + ph, r = i % 2 ? b : a; x.lineTo(Math.cos(t) * r, Math.sin(t) * r); } x.closePath(); x.fill(); }, disc = (x, r, X = 0, Y = 0) => { x.beginPath(); x.arc(X, Y, r, 0, TAU); x.fill(); };
export const CANE = {
  rings: { n: 'Rings', cost: 1, d: (x, c) => { [[.80, 1], [.56, 2], [.32, 0]].forEach(([r, i]) => { x.fillStyle = c[i % 3]; disc(x, r); }); } },
  star: { n: 'Star', cost: 1, d: (x, c) => { x.fillStyle = c[1]; star(x, 6, .86, .40); x.fillStyle = c[0]; disc(x, .24); } },
  flower: { n: 'Flower', cost: 2, d: (x, c) => { x.fillStyle = c[1]; for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; x.save(); x.rotate(a); x.beginPath(); x.ellipse(.52, 0, .32, .185, 0, 0, TAU); x.fill(); x.restore(); } x.fillStyle = c[0]; disc(x, .25); } },
  wheel: { n: 'Wheel', cost: 2, d: (x, c) => { x.fillStyle = c[1]; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; x.beginPath(); x.moveTo(0, 0); x.arc(0, 0, .88, a, a + TAU / 20); x.fill(); } x.fillStyle = c[0]; disc(x, .28); } },
  swirl: { n: 'Swirl', cost: 2, d: (x, c) => { x.lineCap = 'round'; for (let k = 0; k < 2; k++) { x.strokeStyle = c[k]; x.lineWidth = .20; x.beginPath(); for (let i = 0; i <= 40; i++) { const t = i / 40, a = t * TAU * 1.15 + k * PI, r = .06 + .74 * t; i ? x.lineTo(Math.cos(a) * r, Math.sin(a) * r) : x.moveTo(Math.cos(a) * r, Math.sin(a) * r); } x.stroke(); } } },
  clover: { n: 'Clover', cost: 3, d: (x, c) => { x.fillStyle = c[1]; for (let i = 0; i < 4; i++) { x.save(); x.rotate(i / 4 * TAU + PI / 4); disc(x, .23, .50, .17); disc(x, .23, .50, -.17); x.beginPath(); x.moveTo(.06, 0); x.lineTo(.46, .36); x.lineTo(.46, -.36); x.fill(); x.restore(); } x.fillStyle = c[0]; disc(x, .13); } },
};
export const CK = Object.keys(CANE);
// c: three colours as [r, g, b]. The outermost is the ground, and it is also the skin of the rod
export function slice(x, X, Y, rx, ry, k, c, rot = 0) { const C = c.map(css); x.save(); x.translate(X, Y); x.scale(rx, ry); x.rotate(rot); x.fillStyle = C[2]; disc(x, 1); x.save(); x.beginPath(); x.arc(0, 0, .97, 0, TAU); x.clip(); CANE[k].d(x, C); x.restore(); x.restore(); }

// ---------- painting ----------
// de: { as: once round against the whole length, th: [{ c, o, a, b, n, w }] threads from s = a to b with n turns, co: [[u, how far]] strokes of the hook, fr: [{ c, o, a, b, d, r }] splinters, dt: [{ c, o, s, n, r, p }] dots, mu: { k, c, a, b, n, rows } slices }
const wrap = d => d - Math.round(d);
export function drag(de, u, s) { let q = 0; const L = de.co; if (!L) return 0; for (const [p, m] of L) { const d = wrap(u - p) * L.length / .62; q += m * Math.exp(-d * d); } const [a, b] = span(de); return q * Math.sqrt(clamp(Math.sin(PI * clamp((s - a) / Math.max(.05, b - a))))); }
export const span = de => { let a = 1, b = 0; for (const t of de.th || []) { a = Math.min(a, t.a, t.b); b = Math.max(b, t.a, t.b); } return [a, b]; };
export function paint(de, W, H) {
  const lo = light(); W ||= lo ? 384 : 768; H ||= lo ? 192 : 384; const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c.getContext('2d'), de, W, H); return c;
}
export function draw(x, de, W, H) {
  x.clearRect(0, 0, W, H); const as = de.as || 2, rx = r => r / as * W, ry = r => r * H, over = (X, r, f) => { f(X); if (X < r) f(X + W); if (X > W - r) f(X - W); };
  for (const f of de.fr || []) { if (f.w) { x.fillStyle = css(f.c); x.globalAlpha = clamp(f.d * 1.05); x.fillRect(0, f.a * H - 1, W, (f.b - f.a) * H + 2); continue; } const r = RNG((f.r || 1) * 977 + 5), n = Math.round(f.d * (f.b - f.a) * as * 520); x.fillStyle = css(f.c); x.globalAlpha = f.o ?? .9; for (let i = 0; i < n; i++) { const u = r(), s = lerp(f.a, f.b, r()), z = .010 + .020 * r() * r(), a0 = r() * TAU, m = 3 + Math.floor(r() * 3), J = []; for (let j = 0; j < m; j++) { const a = a0 + j / m * TAU + r() * .5, q = z * (.7 + .6 * r()); J.push([Math.cos(a) * rx(q), Math.sin(a) * ry(q)]); } over(u * W, rx(.03), X => { x.beginPath(); for (const [p, q] of J) x.lineTo(X + p, s * H + q); x.closePath(); x.fill(); }); } }
  for (const t of de.th || []) { x.strokeStyle = css(t.c); x.globalAlpha = t.o ?? .92; x.lineWidth = Math.max(1, ry(t.w || .012)); x.lineCap = 'round'; x.lineJoin = 'round'; const m = Math.max(8, Math.round(t.n * 72)); let last = -99; x.beginPath(); for (let i = 0; i <= m; i++) { const q = i / m, th = t.n * q + (t.p || 0), u = th - Math.floor(th), s = t.L ? along(t.L, q) : lerp(t.a, t.b, q), y = (s + drag(de, u, s)) * H, k = Math.floor(th); if (k !== last) { if (last > -99) x.lineTo(W + 2, y); x.moveTo(u * W - (last > -99 ? 2 : 0), y); last = k; } else x.lineTo(u * W, y); } x.stroke(); }
  for (const d of de.dt || []) { x.globalAlpha = d.o ?? .95; x.fillStyle = css(d.c); for (let i = 0; i < (d.L ? d.L.length : d.n); i++) { const u = d.L ? d.L[i][0] : (i / d.n + (d.p || 0)) % 1, y = d.L ? d.L[i][1] : d.s; over(u * W, rx(d.r) + 2, X => { x.beginPath(); x.ellipse(X, y * H, rx(d.r), ry(d.r), 0, 0, TAU); x.fill(); }); } }
  if (de.mu) { const M = de.mu, rows = M.rows || 1, gap = (M.b - M.a) / rows, R = M.R || Math.min(gap / 2 * 1.02, as / M.n / 2 * .98), g = RNG(M.n * 31 + rows); x.globalAlpha = 1; if (M.L) M.L.forEach(([u, s], i) => over(((u % 1) + 1) % 1 * W, rx(R) + 2, X => slice(x, X, s * H, rx(R), ry(R), M.k, M.c, i * 1.3))); else for (let i = 0; i < rows; i++) for (let j = 0; j < Math.min(M.n, M.m ?? 99); j++) { const u = ((j + (i % 2) * .5) / M.n + (M.p || 0)) % 1, ro = g() * TAU; over(u * W, rx(R) + 2, X => slice(x, X, (M.a + gap * (i + .5)) * H, rx(R), ry(R), M.k, M.c, ro)); } }
  x.globalAlpha = 1;
}
// L: the places where the thread was after equal turns
const along = (L, q) => { const p = q * (L.length - 1), i = Math.min(L.length - 2, Math.floor(p)); return lerp(L[i], L[i + 1], p - i); };

// ---------- textures ----------
const TX = new Map(), KEEP = 48; let none = null;
export const bare = () => none ||= (() => { const t = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); t.needsUpdate = true; return t; })();
export const asTex = c => { const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.flipY = false; t.anisotropy = 4; return t; };
export const painted = de => !!(de && (de.th || de.fr || de.dt || de.mu)), keyOf = de => painted(de) ? JSON.stringify([de.as, de.th, de.co, de.fr, de.dt, de.mu]) : '';
export function texOf(de) { if (!painted(de)) return bare(); const k = keyOf(de); let t = TX.get(k); if (t) { TX.delete(k); TX.set(k, t); return t; } t = asTex(paint(de)); TX.set(k, t); if (TX.size > KEEP) { const [a, b] = TX.entries().next().value; TX.delete(a); b.dispose(); } return t; }

// ---------- what it is called, and how much work it is ----------
// The kinds of decoration that can be planned. k: how hard it is, rods: how many rods of colour it takes, v: what it adds to the work
export const DECO = {
  thread: { n: 'Threads', v: .30, rods: 1, d: 'A thin thread of colour, wound round and round.' },
  feather: { n: 'Feathers', v: .62, rods: 1, d: 'Threads that you comb with a hook, up and down, until they look like feathers.' },
  frit: { n: 'Splinters', v: .22, rods: 1, d: 'Rolled over coloured splinters, which melt into it.' },
  ribs: { n: 'Ribs', v: .26, rods: 0, d: 'Pressed into an iron mould with ribs on the inside.' },
  twist: { n: 'Twisted ribs', v: .46, rods: 0, d: 'Ribs that you turn while the glass is still soft.' },
  case: { n: 'A coloured skin', v: .34, rods: 2, d: 'A thin layer of colour over the whole piece. What you cut into it afterwards is clear.' },
  slices: { n: 'Slices', v: .95, rods: 0, cane: 1, d: 'Covered with slices of a long rod. Each of them has the same small picture in it.' },
};
export const CANEP = { rings: 'rings', star: 'stars', flower: 'flowers', wheel: 'wheels', swirl: 'swirls', clover: 'clover leaves' }; // what the slices show, if there are many of them
export const DEK = Object.keys(DECO), decoOf = it => it?.de?.k && DECO[it.de.k] || null;
// Beads: how long the way round is next to the length, where the stripes go, the three drops of an eye, and the places for the slices
export const BAS = 3.3, BROW = [.27, .5, .73], EYES = c => [[[.86, .85, .80], .155], [c, .105], [[.02, .02, .035], .050]], BMU = () => { const L = []; for (let i = 0; i < 6; i++) L.push([i / 6, .315]); for (let i = 0; i < 6; i++) L.push([(i + .5) / 6, .685]); return L; };
// How it looks before anybody has made it. c: the colour of the rod (skin), cane: { k, c }
export function plan9(k, c, cane, o = {}) {
  const as = o.as || 2.4; if (k === 'thread') return { k, as, th: [{ c, a: .22, b: .92, n: 9, w: .020 }] }; if (k === 'feather') return { k, as, th: [{ c, a: .18, b: .95, n: 11, w: .026 }], co: Array.from({ length: 10 }, (_, i) => [i / 10, i % 2 ? -.075 : .075]) }; if (k === 'frit') return { k, as, fr: [{ c, a: .16, b: 1, d: .8, r: 3 }] }; if (k === 'ribs') return { k, as, rb: { n: 14, d: .055, t: 0 } }; if (k === 'twist') return { k, as, rb: { n: 14, d: .055, t: .38 } }; if (k === 'stripe') return { k, as: BAS, th: BROW.map(s => ({ c, a: s, b: s, n: 1, w: .055 })) }; if (k === 'eye') return { k, as: BAS, dt: EYES(c).map(([c9, r]) => ({ c: c9, r, L: [0, .25, .5, .75].map(u => [u, .5]) })) }; if (o.bead) return { k, as: BAS, mu: { k: cane.k, c: cane.c, a: 0, b: 1, rows: 2, n: 6, R: .21, L: BMU() } }; if (k === 'slices') { const rows = o.rows || 5; return { k, as, mu: { k: cane.k, c: cane.c, a: .10, b: 1, rows, n: Math.max(3, Math.round(as / (.90 / rows))) } }; } return null;
}
