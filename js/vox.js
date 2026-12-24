// The rock of a mine: a very large grid of densities, kept only where somebody has dug. Everything else is solid.
const SOLID = 2.5;
export class Vox {
  constructor(nx, ny, nz, R) { this.nx = nx; this.ny = ny; this.nz = nz; this.R = R; this.bx = nx >> 4; this.by = ny >> 4; this.bz = nz >> 4; this.B = new Array(this.bx * this.by * this.bz); this.n = 0; }
  id(a, b, c) { return a + (b + c * this.by) * this.bx; }
  brick(a, b, c) { const o = this.id(a, b, c); let q = this.B[o]; if (!q) { q = this.B[o] = new Float32Array(4096).fill(SOLID); this.n++; } return q; }
  get(i, j, k) { const q = this.B[(i >> 4) + ((j >> 4) + (k >> 4) * this.by) * this.bx]; return q ? q[(i & 15) | (j & 15) << 4 | (k & 15) << 8] : SOLID; }
  set(i, j, k, v) { this.brick(i >> 4, j >> 4, k >> 4)[(i & 15) | (j & 15) << 4 | (k & 15) << 8] = v; }
  // Density at a point in metres, smoothly between the grid points. Above 0 is rock.
  at(x, y, z) {
    x /= this.R; y /= this.R; z /= this.R; const a = Math.floor(x), b = Math.floor(y), c = Math.floor(z); if (a < 0 || b < 0 || c < 0 || a >= this.nx - 1 || b >= this.ny - 1 || c >= this.nz - 1) return 2; x -= a; y -= b; z -= c; const u = 1 - x; let p, q, r, s, t, v, w, m;
    if ((a & 15) < 15 && (b & 15) < 15 && (c & 15) < 15) { const D = this.B[(a >> 4) + ((b >> 4) + (c >> 4) * this.by) * this.bx]; if (!D) return SOLID; const o = (a & 15) | (b & 15) << 4 | (c & 15) << 8; p = D[o]; q = D[o + 1]; r = D[o + 16]; s = D[o + 17]; t = D[o + 256]; v = D[o + 257]; w = D[o + 272]; m = D[o + 273]; }
    else { p = this.get(a, b, c); q = this.get(a + 1, b, c); r = this.get(a, b + 1, c); s = this.get(a + 1, b + 1, c); t = this.get(a, b, c + 1); v = this.get(a + 1, b, c + 1); w = this.get(a, b + 1, c + 1); m = this.get(a + 1, b + 1, c + 1); }
    return ((p * u + q * x) * (1 - y) + (r * u + s * x) * y) * (1 - z) + ((t * u + v * x) * (1 - y) + (w * u + m * x) * y) * z;
  }
  // A cube of the grid with one extra layer all round, for the surface builder.
  copy(a, b, c, T) { const N = 18, x = a * 16 - 1, y = b * 16 - 1, z = c * 16 - 1; let o = 0, neg = 0, pos = 0; for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = this.get(x + i, y + j, z + k); T[o++] = v; if (v > 0) pos = 1; else neg = 1; } return neg && pos; }
}