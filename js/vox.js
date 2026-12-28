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
  // Every number in the open says how far the nearest rock is. Bites overlap, and between two of them the numbers went on saying "right here" long after the rock had gone, so that you walked into nothing.
  // So after digging they are counted afresh in a box of cells: the points that touch rock stay as they are (they make the surface), and all the others are worked out from them.
  even(x0, y0, z0, x1, y1, z1) {
    const m = 5; x0 = Math.max(2, x0 - m); y0 = Math.max(2, y0 - m); z0 = Math.max(2, z0 - m); x1 = Math.min(this.nx - 3, x1 + m); y1 = Math.min(this.ny - 3, y1 + m); z1 = Math.min(this.nz - 3, z1 + m); const w = x1 - x0 + 1, h = y1 - y0 + 1, l = z1 - z0 + 1; if (w < 3 || h < 3 || l < 3) return; const wh = w * h, n = wh * l, T = this._T?.length >= n ? this._T : this._T = new Float32Array(n), F = this._F?.length >= n ? this._F : this._F = new Uint8Array(n), R = this.R, FAR = 3;
    let o = 0; for (let k = z0; k <= z1; k++) for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1;) { const q = this.B[(i >> 4) + ((j >> 4) + (k >> 4) * this.by) * this.bx], e = Math.min(x1, i | 15), c = (j & 15) << 4 | (k & 15) << 8; for (; i <= e; i++) T[o++] = q ? q[(i & 15) | c] : SOLID; }
    let any = 0; F.fill(0, 0, n); for (let k = 1; k < l - 1; k++) for (let j = 1; j < h - 1; j++) for (let i = 1, p = 1 + j * w + k * wh; i < w - 1; i++, p++) if (T[p] <= 0 && T[p - 1] <= 0 && T[p + 1] <= 0 && T[p - w] <= 0 && T[p + w] <= 0 && T[p - wh] <= 0 && T[p + wh] <= 0) { F[p] = 1; any++; } if (!any) return; for (let p = 0; p < n; p++) if (F[p]) T[p] = -FAR;
    for (let s = 0; s < 8; s++) { const dx = s & 1 ? -1 : 1, dy = s & 2 ? -1 : 1, dz = s & 4 ? -1 : 1; for (let kk = 1; kk < l - 1; kk++) { const k = dz > 0 ? kk : l - 1 - kk; for (let jj = 1; jj < h - 1; jj++) { const j = dy > 0 ? jj : h - 1 - jj; for (let ii = 1; ii < w - 1; ii++) { const p = (dx > 0 ? ii : w - 1 - ii) + j * w + k * wh; if (!F[p]) continue;
      let a = -Math.max(T[p - 1], T[p + 1]), b = -Math.max(T[p - w], T[p + w]), c = -Math.max(T[p - wh], T[p + wh]), t; if (a > b) { t = a; a = b; b = t; } if (b > c) { t = b; b = c; c = t; } if (a > b) { t = a; a = b; b = t; } let v = a + R; if (v > b) { t = a - b; v = (a + b + Math.sqrt(Math.max(0, 2 * R * R - t * t))) / 2; if (v > c) { const S = a + b + c, D = S * S - 3 * (a * a + b * b + c * c - R * R); if (D > 0) v = (S + Math.sqrt(D)) / 3; } } if (-v > T[p]) T[p] = -v; } } } }
    o = 0; for (let k = z0; k <= z1; k++) for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1;) { const q = this.B[(i >> 4) + ((j >> 4) + (k >> 4) * this.by) * this.bx], e = Math.min(x1, i | 15), c = (j & 15) << 4 | (k & 15) << 8; for (; i <= e; i++, o++) if (F[o]) q[(i & 15) | c] = T[o]; }
  }
  // A cube of the grid with one extra layer all round, for the surface builder.
  copy(a, b, c, T) { const N = 18, x = a * 16 - 1, y = b * 16 - 1, z = c * 16 - 1; let o = 0, neg = 0, pos = 0; for (let k = 0; k < N; k++) for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const v = this.get(x + i, y + j, z + k); T[o++] = v; if (v > 0) pos = 1; else neg = 1; } return neg && pos; }
}