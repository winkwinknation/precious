// The parts of a golem, as patterns: its plates (forge), the setting for its heart (jeweller's bench) and the silver strip with its word (enchanting table). The arms are in joins.js (wdgarms), the movement is in clocks.js (gwork).
// They live next to the other patterns in DESIGNS, hidden from everything that goes through all of them. golem.js says what they do.
import { THREE, PI, TAU, V3, clamp, lerp, smooth } from './core.js';
import { DESIGNS, m2 } from './designs.js';
import { alloy } from './metal.js';
import { sheet, tone, parts } from './arms.js';
import { lathe, xf, merge, plate, ball, hoop, tube, bar, FRONT } from './shapes.js';
import { ENCH } from './enchant.js';

const put = (g, geo, m) => { const e = new THREE.Mesh(geo, m); e.castShadow = e.receiveShadow = true; g.add(e); return e; }, UP = new THREE.Quaternion();
const PROF = [[0, .69], [.17, .85], [.38, .97], [.62, 1], [.80, .86], [.92, .60], [1, .44]], wide = v => { for (let i = 1; i < PROF.length; i++) if (v <= PROF[i][0]) { const [a, p] = PROF[i - 1], [b, q] = PROF[i], t = (v - a) / (b - a), P = (PROF[i - 2] || PROF[i - 1])[1], N = (PROF[i + 1] || PROF[i])[1]; return .5 * (2 * p + (q - P) * t + (2 * P - 5 * p + 4 * q - N) * t * t + (3 * p - P - 3 * q + N) * t * t * t); } return PROF.at(-1)[1]; };
// The front of the chest: a barrel with a round window in the middle
const HOLE = [.52, .30], front = (u, v) => { const a = (u - .5) * 2.86, w = wide(v), y = lerp(-1.62, 1.62, v), q = Math.hypot(a / .42, (v - .50) / .165); return [1.55 * w * Math.sin(a), y, 1.24 * w * Math.pow(Math.max(.02, Math.cos(a)), .88) - .10 * smooth(1.0, .82, q)]; }, raw = (u, v) => [(u - .5) * 3.7, lerp(-1.6, 1.6, v), .04];
const cap = s => xf(lathe([[.66, -.46], [.72, -.44], [.74, -.12], [.62, .26], [.34, .50], [0, .58], [0, .50], [.30, .43], [.56, .22], [.67, -.12], [.66, -.46]], 44), [s * 2.02, 1.02, .10], new THREE.Quaternion().setFromAxisAngle(V3(0, 0, 1), -s * .22));
const G1 = {
  gplate: { name: 'Plates for a golem', n2: 'plates', kind: 'Golem', mass: 560, base: 5200, blurb: 'The chest and the shoulders of a golem. The harder the metal, the more a golem can do. The other plates are cut from the same bar.', make() {
    const z = 1.24, W = { F: front, R: raw, nu: 52, nv: 42, kind: 'sheet', len: 3.4 }; return { W, parts: [sheet(front, 66, 50, .06), cap(-1), cap(1)], joints: [[-1.0, -1.1, .9], [1.0, -1.1, .9], [-1.05, 1.0, .75], [1.05, 1.0, .75], [0, -1.45, 1.0], [0, 1.42, .75]], trim: [hoop(.60, .085, [0, 0, z + .02], UP, 72, 12), tube([[0, -.56, z + .05], [0, .56, z + .05]], .035, 4, 8), tube([[-.56, 0, z + .05], [.56, 0, z + .05]], .035, 4, 8), ...[...Array(8)].map((_, i) => { const a = i / 8 * TAU + .39; return ball(Math.cos(a) * .78, Math.sin(a) * .78, z - .03 - .10 * Math.abs(Math.cos(a)), .05, 12, [1, 1, .6]); }), ...[-1, 1].map(s => hoop(.735, .045, [s * 1.95, .60, .10], new THREE.Quaternion().setFromEuler(new THREE.Euler(PI / 2, s * .22, 0)), 60, 8)), tube([...Array(40)].map((_, i) => { const p = front(.02 + .96 * i / 39, .012); return [p[0] * 1.01, p[1], p[2] * 1.01]; }), .055, 80, 8), tube([...Array(30)].map((_, i) => { const p = front(.02 + .96 * i / 29, .99); return [p[0] * 1.01, p[1], p[2] * 1.01]; }), .055, 60, 8)] };
  } },
};
for (const d in G1) { const D = G1[d]; Object.assign(D, { id: d, part: 1, gol: 'plate', arms: 1, axis: 'p', R: 3, t: .3, ts: .5, cam: 12.5, blank: 'arms', plain: 1, build: () => { const P = parts(d); return { parts: P.parts, slots: [], joints: P.joints.map(p => ({ p })) }; }, tone, extra: (g, al, it) => { const P = parts(d); P.tm ||= merge(P.trim); const e = put(g, P.tm, m2(alloy(it?.trim || { cu: .7, zn: .3 }))); e.userData.trim = 1; } }); }

const SEATR = a => 1.86 + .15 * Math.cos(a * 6);
const G2 = {
  gseat: { name: 'Setting for a heart', kind: 'Golem', blank: 'plate', secret: 1, gol: 'seat', mass: 60, base: 1600, R: 2.2, t: .32, ts: 1, cam: 11, outline: SEATR, plain: 1, blurb: 'Six claws on a round plate, with springs at the back. It holds the heart of a golem in the middle of its chest, where nothing can knock against it.', build: () => {
    const claw = i => { const a = i / 6 * TAU + PI / 6, c = Math.cos(a), s = Math.sin(a); return tube([[c * 1.22, s * 1.22, .20], [c * 1.34, s * 1.34, .62], [c * 1.20, s * 1.20, 1.02], [c * .98, s * .98, 1.14]], .085, 22, 10); }, eye = s => merge([hoop(.24, .075, [s * 2.12, 0, .12], UP, 36, 10)]);
    return { parts: [plate(SEATR, .28, q => .55 + .45 * smooth(.62, .74, q) * smooth(1, .93, q) - .20 * smooth(.50, .40, q), { rep: 10, na: 160 }), merge([hoop(1.16, .10, [0, 0, .30], UP, 72, 12), hoop(.70, .06, [0, 0, .20], UP, 56, 8), ...[...Array(6)].map((_, i) => claw(i))]), eye(1), eye(-1)], slots: [], joints: [{ p: [0, 1.16, .42], part: 1 }, { p: [1.92, 0, .25], part: 2 }, { p: [-1.92, 0, .25], part: 3 }] };
  } },
  gword: { name: 'Strip', kind: 'Golem', blank: 'strip', secret: 1, gol: 'word', mass: 20, base: 300, R: 2, t: .2, ts: 1, cam: 11, plain: 1, blurb: 'A thin strip of silver. The word goes on it.', build: () => { const g = new THREE.BufferGeometry(), P = [], I = [], N = 90, w = .46; for (let i = 0; i <= N; i++) { const t = i / N, a = t * 1.1 * PI - .55 * PI, x = lerp(-2.2, 2.2, t), y = .34 * Math.sin(t * TAU * 1.0) * (1 - .3 * t), z = .22 * Math.cos(a * 2); for (const [s, k] of [[-1, 0], [1, 0], [1, 1], [-1, 1]]) P.push(x, y + (k ? .05 : 0), z * .4 + s * w); if (i < N) for (let k = 0; k < 4; k++) { const q = i * 4 + k, r = i * 4 + (k + 1) % 4; I.push(q, q + 4, r, r, q + 4, r + 4); } } g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(P.flatMap((v, i) => i % 3 ? [] : [v, 0]), 2)); g.setIndex(I); g.computeVertexNormals(); return { parts: [g], slots: [], joints: [] }; } },
};
for (const [d, D] of [...Object.entries(G1), ...Object.entries(G2)]) { if (Object.hasOwn(DESIGNS, d)) console.error('Two patterns share the name', d); Object.defineProperty(DESIGNS, d, { value: Object.assign(D, { id: d }), enumerable: false, configurable: true }); }

// The eight words. They are enchantments that only ever go on a strip of silver, so nothing that lists the enchantments finds them
export const wordOf = k => 'gw_' + k; export function words(KIND) { for (const k in KIND) if (!ENCH[wordOf(k)]) Object.defineProperty(ENCH, wordOf(k), { enumerable: false, configurable: true, value: { e: KIND[k].e[0], t: 2, r: KIND[k].e, n: `The word for a ${KIND[k].n.toLowerCase()}`, gw: k, d: KIND[k].d } }); }
void HOLE; void clamp; void bar; void FRONT;