// The craftsmen's quarter, its ground plan: Linden Square behind the Assay House, the canal called the Millstream, the park at its spring, and the Overlook on the terrace above.
// Only numbers and heights here; millstream.js builds it. x+ is east, z+ is south.
import { clamp, lerp, smooth, noise3 } from './core.js';
import { Z, ZN, FLOOR, WN, WE, PLACES, townTrees } from './city.js';

export const HW = 2.5, WY = -.55, BED = -1.02; // half the width of the canal, how high the water stands, and its floor
export const cx = z => 78 + 7 * smooth(-72, -94, z) - 3 * smooth(-98, -116, z); // the middle of the canal
export const S0 = -30.9, N0 = -113, X0 = 62, X1 = 104; // where the paved part begins and ends
export const POND = { x: 86, z: -134, rx: 11.5, rz: 9.6 };
export const FALL = { x: 96.6, z: -143.1, fx: 93.9, fz: -140.8 }; // the lip of the waterfall and its foot
export const STAIR = { x0: 62, x1: 65.75, z0: -50, z1: -36, z2: -32.4, h: 6 }; // from the Overlook down to the canal
export const LOOK = { x0: 70.4, x1: 73.6, z0: -142.6, z1: -160.6, h: 8, px0: 68.4, px1: 75.6, pz: -166.8 }; // up to the lookout over the park
// where you can cross: the middle, how wide the way is, how high the hump
export const BRIDGES = [{ z: -57.5, w: 3.4, h: .72, k: 'stone' }, { z: -76.5, w: 2.4, h: .62, k: 'wood' }, { z: -99, w: 3.4, h: .72, k: 'stone' }, { z: -119.5, w: 2.4, h: .8, k: 'park' }];
export const BL = 4.3; // half as long as a bridge

const pondAt = (x, z) => Math.hypot((x - POND.x) / POND.rx, (z - POND.z) / POND.rz); // 1 at the shore
// how far it is to the water in the park, less than 0 in it
export const shore = (x, z) => Math.min((pondAt(x, z) - 1) * 9, z > -128 && z < N0 + 2 ? Math.abs(x - cx(z)) - HW + .5 : 99);
const nearStair = (x, z) => Math.max(LOOK.x0 - 1 - x, x - LOOK.x1 - 1, z - LOOK.z0 - 2, 0);
// The meadow and the park: it lies flat along the paving, rolls a little further out, and goes down into the water
export function lawn(x, z) {
  const e = z < N0 ? N0 - z : x > X1 ? x - X1 : z > -60 ? Math.min(z + 60, x - 80.9) : 0, s = shore(x, z), roll = smooth(0, 9, e) * smooth(.6, 6, s) * smooth(0, 5, nearStair(x, z)) * (.18 + .62 * noise3(x * .075, 4, z * .075) + .4 * smooth(20, 45, e));
  return s < 1.1 ? lerp(BED - .1, Math.max(0, roll), smooth(-1.4, 1.1, s)) : Math.max(0, roll);
}
export const hump = (x, z) => { for (const b of BRIDGES) { const u = (x - cx(b.z)) / BL; if (Math.abs(z - b.z) < b.w / 2 && Math.abs(u) < 1) return b.h * (1 - u * u); } };
export const inQuarter = (x, z) => x > 61.9 && z < S0 && z > -172 && x < 126 || x > 48.4 && z < N0 && z > -172 && x < 126;
FLOOR.push((x, z) => {
  // the seams: the terrace of Guild Row begins at -30 and the crown at -112, so everything between those lines and this plan has to be said here, or whoever crosses it stands six or thirteen metres up for a moment
  if (x > 61.9 && z < -29.9 && z >= S0) return 0; if (x > 48.4 && x <= 61.9 && z < -111.9 && z >= N0) return z > -112.4 ? 6 : 0;
  if (!inQuarter(x, z)) return undefined; const T = STAIR, L = LOOK;
  if (x < T.x1 && z > T.z0 && z < T.z2) return z > T.z1 ? T.h : lerp(0, T.h, (z - T.z0) / (T.z1 - T.z0));
  if (x > L.px0 && x < L.px1 && z < L.z1 && z > L.pz) return L.h; if (x > L.x0 && x < L.x1 && z < L.z0 && z >= L.z1) return lerp(0, L.h, (L.z0 - z) / (L.z0 - L.z1));
  const h = hump(x, z); if (h !== undefined) return h; return z < N0 || x > X1 || z > -60 && x > 80.6 ? lawn(x, z) : 0;
});

// ---------- where you may walk ----------
Object.assign(Z, { lind: [25, -1.15, 71.2, 3.35], lind2: [36.7, -6.95, 71.2, 8.95], lind3: [62.9, -31.2, 71.2, -6], lind4: [66.9, 8, 71.2, 17], neck: [66.05, -51, 75.2, -30.5] });
for (let i = 0, z = -50.4; z > N0; i++, z -= 3) { const a = z - 3.3, m = Math.min(cx(z), cx(a)), M = Math.max(cx(z), cx(a)); Z['mw' + i] = [62.4, a, m - HW - .35, z]; if (z < -71) Z['me' + i] = [M + HW + .35, a, z > -81 ? 92.7 : z > -100 ? 91.75 : 91.3, z]; }
Object.assign(Z, { mfoot: [80.9, -61.5, 95, -56], mlane: [91.7, -73, 95, -56], mback: [87, -113.6, 103, -109], mst: [62.3, -50.8, 65.4, -32.7], mtop: [60.8, -35.7, 63, -32.8], over: [7, -45, 61.2, -31.2], over2: [56, -112.2, 61.2, -31.2], over3: [-61.2, -44.8, -7, -31.2], park: [50.5, -142, 73.3, -112.6], parke: [cx(-119) + HW + 1.2, -124.5, 103, -112.8], parks: [99.4, -133.5, 103.5, -123], lookst: [70.75, -161.4, 73.25, -141.6], look: [68.75, -166.4, 75.25, -161] });
for (let i = 0, z = -112.6; z > -125; i++, z -= 3) Z['pw' + i] = [73, z - 3.3, cx(z - 1.5) - HW - .7, z]; BRIDGES.forEach((b, i) => { Z['br' + i] = [cx(b.z) - BL - .6, b.z - b.w / 2 + .42, cx(b.z) + BL + .6, b.z + b.w / 2 - .42]; });
for (const k of ['lind2', 'lind3', 'lind4']) ZN[k] = 'Linden Square'; for (const k of ['over', 'over2', 'over3']) ZN[k] = 'The Overlook'; for (const k of ['park', 'parke', 'parks', 'look']) ZN[k] = 'Millstream Park'; for (const k in Z) if (/^(neck|m[we]\d+|mfoot|mback)$/.test(k)) ZN[k] = 'The Millstream';
Object.assign(PLACES, { linden: [39.5, 1.2, Math.PI / 2], millstream: [70.6, -52.5, 2.62], overlook: [58.6, -34.6, Math.PI], park: [71, -117, Math.PI] });

// ---------- the ways people take: new points go to the end, the old ones keep their numbers ----------
{
  const N = WN.length, P = [[23.4, 1.15], [39, 1.1], [44.5, -3.4], [44.5, 5.6], [61, -3.4], [61, 5.6], [68, 1], [68, -17], [68, -29], [69.4, -44], [69.8, -54.4], [72.5, -57.5], [83.6, -57.5], [72.7, -70], [73.3, -76.5], [83.4, -76.5], [88.6, -83], [90.5, -91], [90.5, -99], [79.8, -99], [76.4, -90], [74.4, -110], [69, -119.5], [77.4, -119.5], [87.2, -119.5], [100.3, -124.6], [61, -129.6], [71, -139.6], [11.5, -45.2], [35, -37.2], [58.6, -37], [58.6, -73], [58.6, -108], [93.3, -59], [14.6, -40.2]];
  WN.push(...P); const E = [[0, 1], [1, 2], [1, 3], [2, 4], [3, 5], [4, 6], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10], [10, 11], [11, 12], [11, 13], [13, 14], [14, 15], [15, 16], [16, 17], [17, 18], [18, 19], [14, 20], [20, 19], [19, 21], [21, 22], [22, 23], [23, 24], [24, 25], [22, 26], [26, 27], [28, 34], [34, 29], [29, 30], [30, 31], [31, 32], [12, 33]]; for (const [a, b] of E) WE.push([a + N, b + N]);
  WE.push([8, N], [4, N], [25, N + 28]); // from the market, and from the head of its stairs
}
// ---------- trees: [x, z, size, kind] ----------
export const LINDEN = [53, 1];
townTrees.push([...LINDEN, 1.75, 3], [69.6, -10.4, .95, 4], [69.6, -20.6, 1, 4], [73.9, -47.6, .8, 4], [73.7, -66, .85, 4], [77.6, -83.4, .9, 3], [79.7, -91.5, .95, 4], [77.4, -106.8, .9, 4], [103.6, -66.4, 1.05, 3], [105.4, -77.6, 1.2, 3], [106, -84, 1.3, 3], [108, -95, 1.2, 4], [105, -103, 1.1, 3], [98.6, -56.4, 1.15, 4], [101, -66, 1.3, 3], [109, -72, 1.4, 3], [52.6, -118, 1.2, 3], [54, -137, 1.35, 3], [66.4, -124.6, 1.25, 4], [59.6, -143.6, 1.2, 3], [66.6, -139.6, 1, 4], [77.6, -145.6, 1.2, 3], [100.8, -117.4, 1.2, 4], [105.6, -127, 1.3, 3], [90.4, -114.4, 1, 4], [112, -112, 1.4, 3], [45, -34.4, .9, 4], [27, -34, .95, 4], [59.9, -49, .85, 4], [59.9, -80, .85, 4], [59.9, -95.6, .85, 4], [64, -152, 1.1, 3], [80.4, -152.6, 1.05, 4], [115, -90, 1.4, 3], [114, -60, 1.3, 3]);
void clamp;
