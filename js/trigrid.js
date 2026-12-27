// Which triangle does a ray hit first? The browser's own way looks at every one of them, and a chess board has sixty thousand. Here they are sorted into boxes once, and
// a ray only looks into the boxes on its way. Everything is in the space of `root`, so the piece may turn without anything being sorted again.
import { THREE, V3 } from './core.js';

export class TriGrid {
  constructor(meshes, root, res = 40) {
    root.updateWorldMatrix(true, true); const inv = root.matrixWorld.clone().invert(), M = new THREE.Matrix4(), v = V3(); let nv = 0, ni = 0; const L = meshes.filter(m => m.geometry.index); for (const m of L) { nv += m.geometry.attributes.position.count; ni += m.geometry.index.count; }
    const P = this.P = new Float32Array(nv * 3), I = this.I = new Uint32Array(ni); let a = 0, b = 0; for (const m of L) { M.multiplyMatrices(inv, m.matrixWorld); const p = m.geometry.attributes.position, x = m.geometry.index; for (let i = 0; i < x.count; i++) I[b + i] = x.getX(i) + a; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(M); v.toArray(P, (a + i) * 3); } a += p.count; b += x.count; }
    const lo = this.lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (let i = 0; i < P.length; i++) { const k = i % 3; if (P[i] < lo[k]) lo[k] = P[i]; if (P[i] > hi[k]) hi[k] = P[i]; } for (let k = 0; k < 3; k++) { lo[k] -= 1e-3; hi[k] += 1e-3; }
    const c = this.c = Math.max(hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]) / res, n = this.n = [0, 1, 2].map(k => Math.max(1, Math.ceil((hi[k] - lo[k]) / c))); this.hi = lo.map((q, k) => q + n[k] * c); const T = ni / 3, at = this.at = new Uint32Array(n[0] * n[1] * n[2] + 1), r = new Int32Array(6);
    const box = t => { for (let k = 0; k < 3; k++) { const x = P[I[t * 3] * 3 + k], y = P[I[t * 3 + 1] * 3 + k], z = P[I[t * 3 + 2] * 3 + k]; r[k] = Math.max(0, Math.floor((Math.min(x, y, z) - lo[k]) / c)); r[k + 3] = Math.min(n[k] - 1, Math.floor((Math.max(x, y, z) - lo[k]) / c)); } }, each = f => { for (let t = 0; t < T; t++) { box(t); for (let k = r[2]; k <= r[5]; k++) for (let j = r[1]; j <= r[4]; j++) for (let i = r[0]; i <= r[3]; i++) f((k * n[1] + j) * n[0] + i, t); } };
    each(q => { at[q + 1]++; }); for (let i = 1; i < at.length; i++) at[i] += at[i - 1]; const w = at.slice(), H = this.H = new Uint32Array(at[at.length - 1]); each((q, t) => { H[w[q]++] = t; }); this.seen = new Uint32Array(T); this.k = 0; this.p = V3(); this.q = V3();
  }
  // o, d: where the ray starts and where it goes, in the space of root. Returns { p, n, t } for the first surface that faces it, or null
  cast(o, d) {
    const { P, I, H, at, lo, hi, n, c, seen } = this, O = [o.x, o.y, o.z], D = [d.x, d.y, d.z]; let t0 = 0, t1 = 1e9; for (let k = 0; k < 3; k++) { if (Math.abs(D[k]) < 1e-9) { if (O[k] < lo[k] || O[k] > hi[k]) return null; continue; } const a = (lo[k] - O[k]) / D[k], b = (hi[k] - O[k]) / D[k]; t0 = Math.max(t0, Math.min(a, b)); t1 = Math.min(t1, Math.max(a, b)); } if (t0 > t1) return null;
    const K = ++this.k, i = [0, 0, 0], st = [0, 0, 0], tm = [1e9, 1e9, 1e9], td = [1e9, 1e9, 1e9]; for (let k = 0; k < 3; k++) { const x = O[k] + D[k] * (t0 + 1e-6); i[k] = Math.min(n[k] - 1, Math.max(0, Math.floor((x - lo[k]) / c))); if (Math.abs(D[k]) < 1e-9) continue; st[k] = D[k] > 0 ? 1 : -1; tm[k] = (lo[k] + (i[k] + (D[k] > 0 ? 1 : 0)) * c - O[k]) / D[k]; td[k] = c / Math.abs(D[k]); }
    let best = 1e9, bn = null; for (;;) {
      const q = (i[2] * n[1] + i[1]) * n[0] + i[0]; for (let h = at[q]; h < at[q + 1]; h++) { const t = H[h]; if (seen[t] === K) continue; seen[t] = K; const A = I[t * 3] * 3, B = I[t * 3 + 1] * 3, C = I[t * 3 + 2] * 3, e1x = P[B] - P[A], e1y = P[B + 1] - P[A + 1], e1z = P[B + 2] - P[A + 2], e2x = P[C] - P[A], e2y = P[C + 1] - P[A + 1], e2z = P[C + 2] - P[A + 2], px = D[1] * e2z - D[2] * e2y, py = D[2] * e2x - D[0] * e2z, pz = D[0] * e2y - D[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (det < 1e-12) continue; const sx = O[0] - P[A], sy = O[1] - P[A + 1], sz = O[2] - P[A + 2], u = (sx * px + sy * py + sz * pz) / det; if (u < 0 || u > 1) continue; const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, v = (D[0] * qx + D[1] * qy + D[2] * qz) / det; if (v < 0 || u + v > 1) continue; const w = (e2x * qx + e2y * qy + e2z * qz) / det; if (w > 0 && w < best) { best = w; bn = [e1y * e2z - e1z * e2y, e1z * e2x - e1x * e2z, e1x * e2y - e1y * e2x]; } }
      const k = tm[0] < tm[1] ? tm[0] < tm[2] ? 0 : 2 : tm[1] < tm[2] ? 1 : 2; if (best <= tm[k] + 1e-6 || tm[k] > t1 || !st[k]) break; i[k] += st[k]; if (i[k] < 0 || i[k] >= n[k]) break; tm[k] += td[k];
    }
    if (!bn) return null; return { t: best, p: this.p.copy(d).multiplyScalar(best).add(o), n: this.q.set(...bn).normalize() };
  }
}
