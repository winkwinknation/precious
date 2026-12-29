// Everything that is made of glass: the kinds of glass, the pieces, what they need, what they are worth and how they are judged. The work itself is in craft_glass.js, the glass in hotglass.js.
// Like arms, clocks and things of wood, these live next to the jewellery patterns in DESIGNS, but hidden from everything that goes through all patterns. GLASS is the list of them.
import { THREE, PI, clamp, lerp } from './core.js';
import { DESIGNS } from './designs.js';
import { curve, shelfGlass, turnedGlass } from './hotglass.js';
import { light } from './tex.js';

// ---------- kinds of glass ----------
// abs: what a wall takes away from red, green and blue. v: what it is worth next to plain green glass
export const TINT = {
  green: { n: 'Green', d: 'Plain glass from the shore. The iron in the sand makes it green.', abs: [.95, .22, .42], v: 1 },
};
export const TK = Object.keys(TINT), tintOf = it => TINT[it?.gc] || TINT.green;

// ---------- pieces ----------
// V: how much glass. fin: the finished outline from the middle of the foot up to the rim, [height, radius]. on: the outline while it still hangs on the pipe. cut: where it comes off. real: how high it is in metres
const HEAD = [[0, .24], [.25, .42], [.48, .33]];
const A = {
  glbead: { name: 'Glass bead', kind: 'Bead', base: 13, rank: 0, V: .12, bead: .62, real: .022, blurb: 'Glass from a rod, wound round a wire at the small flame. Good for a string of beads, or for a button.' },
  glbottle: { name: 'Plain bottle', kind: 'Bottle', base: 34, rank: 0, V: 2.05, cut: .62, neck: 1.0, lip: .22, kick: .05, real: .27, tools: ['table', 'block', 'tongs', 'board'], on: [...HEAD, [.66, .26], [1.3, .28], [1.85, .78], [2.1, .84], [3.45, .84], [3.62, .72], [3.66, 0]], fin: [[0, 0], [.03, .70], [.2, .84], [1.55, .84], [1.8, .78], [2.35, .28], [2.9, .26], [3.04, .34]], blurb: 'For wine, oil, or whatever somebody finds in the cellar. Everybody needs them, and everybody drops them.' },
  gltumbler: { name: 'Tumbler', kind: 'Cup', base: 50, rank: 0, V: 1.30, cut: .60, neck: .66, lip: .55, kick: .04, real: .10, tools: ['table', 'block', 'tongs', 'board'], on: [...HEAD, [.62, .30], [.82, .44], [1.12, .66], [1.5, .67], [2.26, .63], [2.35, .54], [2.38, 0]], fin: [[0, 0], [.03, .54], [.13, .62], [.9, .66], [1.76, .71]], blurb: 'A heavy glass for the table, straight up and down. It has to stand firmly, even if the person holding it doesn\u2019t.' },
  glmed: { name: 'Medicine bottle', kind: 'Bottle', base: 58, rank: 0, V: 1.20, cut: .60, neck: .78, lip: .16, kick: .03, real: .13, tools: ['table', 'block', 'tongs', 'board'], on: [...HEAD, [.62, .20], [.95, .20], [1.12, .44], [1.30, .60], [2.50, .60], [2.62, .50], [2.65, 0]], fin: [[0, 0], [.03, .50], [.14, .60], [1.36, .60], [1.54, .44], [1.70, .20], [1.96, .20], [2.05, .33]], blurb: 'Small, with a narrow neck and a wide lip, so that one drop comes out at a time.' },
  gljar: { name: 'Storage jar', kind: 'Bottle', base: 92, rank: 1, V: 2.10, cut: .60, neck: .70, lip: .34, kick: .05, real: .22, tools: ['table', 'block', 'tongs', 'board'], on: [...HEAD, [.62, .34], [.80, .42], [1.02, .66], [1.28, .86], [2.76, .86], [2.92, .74], [2.96, 0]], fin: [[0, 0], [.03, .74], [.2, .86], [1.70, .86], [1.94, .76], [2.10, .62], [2.20, .60], [2.36, .69]], blurb: 'Wide enough for a hand, with a rim that you can tie a cloth over. For jam, salt, or things that people collect.' },
  glbowl: { name: 'Bowl', kind: 'Cup', base: 145, rank: 1, V: 1.75, cut: .60, neck: .68, lip: 1.15, kick: .05, real: .11, tools: ['block', 'tongs', 'board'], on: [...HEAD, [.62, .32], [.82, .54], [1.12, .88], [1.50, 1.0], [1.86, .86], [2.06, .56], [2.12, 0]], fin: [[0, 0], [.03, .46], [.12, .58], [.40, .90], [.75, 1.12], [1.10, 1.24], [1.34, 1.30]], blurb: 'It starts as a closed ball. You open it at the end, wider and wider, while it turns.' },
};
export const GLASS = A, GK = Object.keys(A), GKINDS = ['Bead', 'Bottle', 'Cup'], isGlass = d => Object.hasOwn(A, d);
export const KINDN = { Bead: 'Beads', Bottle: 'Bottles and jars', Cup: 'Cups and bowls' };
// What the bench needs to know about a piece
export const spec = d => { const D = A[d]; return { V: D.V, cut: D.cut, neck: D.neck, lip: D.lip, kick: D.kick, tools: D.tools, rimTools: D.rimTools || ['tongs', 'shears'], pts: D.on, rim: D.fin, open: D.open }; };

// ---------- the outline of a finished piece, short enough for the save ----------
const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', n2 = v => { const q = Math.round(clamp(v, 0, 4.095) * 1000); return B64[q >> 6] + B64[q & 63]; }, d2 = (s, i) => (B64.indexOf(s[i]) * 64 + B64.indexOf(s[i + 1])) / 1000;
export const pack = pr => pr.map(p => p.map(n2).join('')).join(''), unpack = s => { const L = []; for (let i = 0; i + 5 < s.length; i += 6) L.push([d2(s, i), d2(s, i + 2), d2(s, i + 4)]); return L; };
// How it looks if nobody has made it yet: just like the drawing
const ideal = {}; export const drawn = d => ideal[d] ||= (() => { const D = A[d]; if (D.bead) { const R = D.bead, L = []; for (let i = 0; i <= 16; i++) { const u = i / 16 * 2 - 1; L.push([(u + 1) * R * .86, .10 + (R - .10) * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(u), 2.5)), .5), R]); } return L; } const f = curve(D.fin), H = D.fin.at(-1)[0], L = [[0, 0, .12]]; for (let i = 0; i < 27; i++) { const x = i < 6 ? [.006, .03, .07, .13, .2, .28][i] * Math.min(1, H / 1.6) : lerp(.36 * Math.min(1, H / 1.6), H, (i - 6) / 20); L.push([x, f(x), .085]); } return L; })();
export const outline = it => it.pr ? unpack(it.pr) : drawn(it.design);

// ---------- the piece in the world ----------
const MT = {}; export const matOf = (it, deep) => { const k = (it.gc || 'green') + (deep || ''); return MT[k] ||= (() => { const m = shelfGlass({ abs: tintOf(it).abs, deep: deep || 1.2 }); m.userData.keep = 1; return m; })(); };
// U: how many units for one of the bench. It stands on its foot at 0
export function glassMesh(it, U = 1, seg) { const D = A[it.design], g = turnedGlass(outline(it).map(p => p.map(v => v * U)), seg || (light() ? 24 : 44), { solid: !!D.bead, open: !D.bead }), m = new THREE.Mesh(g, matOf(it, D.bead ? 1.7 / U : 2.1 / U)); m.castShadow = true; m.receiveShadow = false; m.renderOrder = 3; return m; }
export const heightOf = it => { const L = outline(it); return L.at(-1)[0]; };
// how large one unit of the bench is in metres
export const realOf = d => { const D = A[d]; return D.real / (D.bead ? D.bead * 1.72 : D.fin.at(-1)[0]); };

for (const d of GK) {
  const D = A[d]; Object.assign(D, { id: d, glass: 1, apart: 1, axis: 'p', R: 3, t: .3, ts: .62, mass: 1, cam: 13, blank: 'clock', plain: 1, cost: D.cost || 0, tone: al => al, steps: [], build: () => ({ parts: [], slots: [], joints: [] }),
    extra: (g, al, it) => { const L = outline(it), H = L.at(-1)[0], W = Math.max(...L.map(p => p[1])) * 2, U = 4.0 / Math.max(H * 1.1, W), m = glassMesh(it, U); m.position.y = -H * U / 2; if (D.bead) { m.rotation.z = PI / 2; m.position.set(H * U / 2, 0, 0); } g.add(m); } });
  if (Object.hasOwn(DESIGNS, d)) console.error('Two patterns share the name', d); Object.defineProperty(DESIGNS, d, { value: D, enumerable: false, configurable: true });
}
export const NOMETAL = { cu: 1 };