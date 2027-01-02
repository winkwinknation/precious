// What stands in the larder at home: what you really have, and nothing when you have nothing.
import { THREE } from './core.js';
import { S } from './state.js';
import { light } from './tex.js';
import { Builder } from './world.js';

import { ING, IK } from './foodstuff.js';

import { larder, food, foodGeo, dishGeo, at as placed } from './hearth.js';
import { jar } from './room.js';

// Only small files are imported here, because workshop.js needs this one very early. food.js puts in how much there is of something
export const hook = { have: null };
const have = (st, k) => hook.have ? hook.have(st, k) : st.l?.[k]?.n || 0;
// What pours stands on top, in jars
const POURS = new Set(['flour', 'larkf', 'rye', 'oats', 'barley', 'cornmeal', 'rice', 'sugar', 'salt', 'honey', 'cocoa', 'tea', 'pepperc', 'mustard', 'clove', 'saffron']);
const box = new THREE.Box3(), size = new THREE.Vector3(), SZ = {}, TONE = {};
const dims = (k, dish) => SZ[(dish ? 'd' : '') + k] ||= (() => { box.makeEmpty(); for (const g of dish ? dishGeo(k) : foodGeo(k)) { g.computeBoundingBox(); box.union(g.boundingBox); } box.getSize(size); return { x: size.x, y: size.y, z: size.z, cx: (box.min.x + box.max.x) / 2, cz: (box.min.z + box.max.z) / 2, y0: box.min.y }; })();
const tone = k => TONE[k] ||= (() => { const c = [0, 0, 0]; let n = 0; for (const g of foodGeo(k).slice(-1)) { const A = g.attributes.color; for (let i = 0; i < A.count; i += 7) { c[0] += A.getX(i); c[1] += A.getY(i); c[2] += A.getZ(i); n++; } } return c.map(v => v / Math.max(1, n)); })();
// What there is: [what, how many of it you see, 1: a dish]
function goods() {
  if (!S?.ck) return []; const st = S.ck, L = [], D = {}; for (const c of st.c || []) D[c.r] = (D[c.r] || 0) + c.n; for (const k in D) if (D[k] > 0) L.push([k, 1, 1]);
  return [...L, ...IK.filter(k => ING[k] && have(st, k) >= .5).map(k => [k, Math.min(5, Math.ceil(have(st, k))), 0]).sort((a, b) => b[1] - a[1])];
}
// The cupboard itself, and the place of what stands in it. at: [x, y, z, the way it faces]
export function put(I, b, at, o = {}) { larder(b, at[0], at[2], at[3], { y: at[1], w: o.w, h: o.h, c: o.c, empty: 1 }); I.lard9?.g?.removeFromParent(); I.lard9 = { at, w: o.w || .6, h: o.h || 1.5, key: null, g: null }; show(I); }
export function none(I) { I.lard9?.g?.removeFromParent(); I.lard9 = null; }
export function show(I) {
  const q = I.lard9; if (!q) return; const L = goods(), key = JSON.stringify(L); if (key === q.key) return; q.key = key; if (q.g) { q.g.removeFromParent(); q.g.traverse(m => { if (m.isMesh) m.geometry.dispose(); }); q.g = null; } if (!L.length) return;
  const b = new Builder(), g = new THREE.Group(), lo = light(), jars = L.filter(([k, , d]) => !d && POURS.has(k)), rest = L.filter(e => !jars.includes(e)), W = q.w - .11, cols = W > .58 ? 4 : 3, sw = W / cols;
  placed(b, ...q.at, () => {
    // three shelves. The upper two can be seen best, so they are filled first, and the front before the back
    const SL = []; for (const row of [0, 1]) for (const y of [1.11, .77, .43]) for (let i = 0; i < cols; i++) SL.push([-W / 2 + (i + .5) * sw, y, row]); const deep = rest.length > cols * 3;
    rest.slice(0, SL.length).forEach(([k, n, dish], i) => {
      const [X, y, row] = SL[i], D = dims(k, dish), turn = !dish && D.x > D.z * 1.25, a = turn ? D.z : D.x, c = turn ? D.x : D.z, room = deep ? .15 : .29, s = Math.min(1, (sw - .014) / a, room / c, .27 / D.y), nx = Math.max(1, Math.min(3, Math.floor((sw - .01) / (a * s)))), nz = Math.max(1, Math.floor(room / (c * s))), N = Math.min(lo ? 2 : 5, n, nx * nz), Z = deep ? (row ? -.10 : .065) : -.02;
      for (let j = 0; j < N; j++) { const f = Math.floor(j / nx), inRow = Math.min(nx, N - f * nx), rows = Math.ceil(N / nx), x = X + (j % nx - (inRow - 1) / 2) * a * s, z = Z + ((rows - 1) / 2 - f) * c * s, ry = turn ? Math.PI / 2 : 0, cx = turn ? D.cz : D.cx, cz = turn ? -D.cx : D.cz; food(b, k, x - cx * s, y + .001 - Math.min(0, D.y0) * s, z - cz * s, s, ry, { dish }); }
    });
    jars.slice(0, cols + 1).forEach(([k, n], i, A) => jar(b, (i - (A.length - 1) / 2) * Math.min(.145, W / A.length), q.h + .033, .02, .05, .145 + (i * 5 % 3) * .018, tone(k), { fill: .3 + .12 * n }));
  });
  b.build(g, { noCast: ['glass'] }); I.scene.add(g); q.g = g;
}
let t = 0; export function tick(I, dt) { if ((t -= dt) > 0) return; t = .5; show(I); }
