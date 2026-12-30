// Naive surface nets: turns a density grid into a smooth mesh. Positive is solid.
import { THREE } from './core.js';
const buf = new Int32Array(80 * 80 * 80);
// D: Float32Array, dims [nx,ny,nz], cell range x0..x1 etc. Returns {pos,idx,nor} in grid units.
export function surfaceNets(D, nx, ny, nz, x0, y0, z0, x1, y1, z1) {
  const pos = [], nor = [], idx = [], sx = x1 - x0 + 2, sy = y1 - y0 + 2, L = (x, y, z) => (x - x0 + 1) + (y - y0 + 1) * sx + (z - z0 + 1) * sx * sy; const X = 1, Y = nx, Z = nx * ny; const map = sx * sy * (z1 - z0 + 2) > buf.length ? new Int32Array(sx * sy * (z1 - z0 + 2)) : buf; let n = 0; const c = new Float32Array(8);
  for (let z = Math.max(0, z0 - 1); z < Math.min(z1, nz - 1); z++) for (let y = Math.max(0, y0 - 1); y < Math.min(y1, ny - 1); y++) { let i = x0 > 0 ? x0 - 1 : 0; let o = i + y * Y + z * Z; for (let x = i; x < Math.min(x1, nx - 1); x++, o++) {
    c[0] = D[o]; c[1] = D[o + X]; c[2] = D[o + Y]; c[3] = D[o + X + Y]; c[4] = D[o + Z]; c[5] = D[o + X + Z]; c[6] = D[o + Y + Z]; c[7] = D[o + X + Y + Z]; let m = 0; for (let k = 0; k < 8; k++) if (c[k] > 0) m |= 1 << k; if (m === 0 || m === 255) { map[L(x, y, z)] = -1; continue; }
    let px = 0, py = 0, pz = 0, e = 0; for (let k = 0; k < 12; k++) { const a = EA[k], b = EB[k]; if ((c[a] > 0) === (c[b] > 0)) continue; const t = c[a] / (c[a] - c[b]); px += (a & 1) + ((b & 1) - (a & 1)) * t; py += (a >> 1 & 1) + ((b >> 1 & 1) - (a >> 1 & 1)) * t; pz += (a >> 2) + ((b >> 2) - (a >> 2)) * t; e++; } px /= e; py /= e; pz /= e; pos.push(x + px, y + py, z + pz);
    const gx = (c[1] - c[0]) * (1 - py) * (1 - pz) + (c[3] - c[2]) * py * (1 - pz) + (c[5] - c[4]) * (1 - py) * pz + (c[7] - c[6]) * py * pz, gy = (c[2] - c[0]) * (1 - px) * (1 - pz) + (c[3] - c[1]) * px * (1 - pz) + (c[6] - c[4]) * (1 - px) * pz + (c[7] - c[5]) * px * pz, gz = (c[4] - c[0]) * (1 - px) * (1 - py) + (c[5] - c[1]) * px * (1 - py) + (c[6] - c[2]) * (1 - px) * py + (c[7] - c[3]) * px * py, l = Math.hypot(gx, gy, gz) || 1; nor.push(-gx / l, -gy / l, -gz / l); map[L(x, y, z)] = n++;
  } }
  const q = (a, b, c2, d, f) => { if (a < 0 || b < 0 || c2 < 0 || d < 0) return; if (f) idx.push(a, b, c2, a, c2, d); else idx.push(a, c2, b, a, d, c2); };
  for (let z = z0; z < Math.min(z1, nz - 1); z++) for (let y = y0; y < Math.min(y1, ny - 1); y++) for (let x = x0; x < Math.min(x1, nx - 1); x++) {
    const o = x + y * Y + z * Z, s = D[o] > 0; if (y > 0 && z > 0 && (D[o + X] > 0) !== s) q(map[L(x, y - 1, z - 1)], map[L(x, y, z - 1)], map[L(x, y, z)], map[L(x, y - 1, z)], s); if (x > 0 && z > 0 && (D[o + Y] > 0) !== s) q(map[L(x - 1, y, z - 1)], map[L(x - 1, y, z)], map[L(x, y, z)], map[L(x, y, z - 1)], s) || 0; if (x > 0 && y > 0 && (D[o + Z] > 0) !== s) q(map[L(x - 1, y - 1, z)], map[L(x, y - 1, z)], map[L(x, y, z)], map[L(x - 1, y, z)], s);
  }
  return { pos, nor, idx, n };
}
const EA = [0, 2, 4, 6, 0, 1, 4, 5, 0, 1, 2, 3], EB = [1, 3, 5, 7, 2, 3, 6, 7, 4, 5, 6, 7];
