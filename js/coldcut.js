// What is cut into cold glass: olives, flutes, fans, diamonds and stars. A pattern is a list of strokes of the wheel, and a stroke is a line with a width and a depth.
// It is all kept as a few numbers on the piece (it.cu = { p, d, w }) and drawn into a texture: red and green are the slope, blue is how deep it is, alpha is how matt.
import { THREE, PI, TAU, clamp, lerp, smooth, RNG } from './core.js';
import { light } from './tex.js';

// ---------- the patterns ----------
// ca: how wide one repeat is next to its height. F: the kinds of strokes, [name, how many per repeat, i => { a, b, w, k }]. x counts repeats, y goes from the bottom of the band (0) to the top (1)
// k: 'v' a sharp groove, 'o' a round hollow. w: half the width, in repeats
const line = (x0, y0, x1, y1, w = .10) => ({ a: [x0, y0], b: [x1, y1], w, k: 'v' }), hollow = (x, y0, y1, w) => ({ a: [x, y0], b: [x, y1], w, k: 'o' });
export const CUTS = {
  olive: { n: 'Olives', v: .35, ca: .46, d: 'Two rows of smooth hollows, as large as olives. That’s how everybody begins.', F: [['The lower row', 1, i => hollow(i, .06, .50, .40)], ['The upper row', 1, i => hollow(i + .5, .50, .94, .40)]] },
  flute: { n: 'Flutes', v: .45, ca: .30, d: 'Long hollows from the bottom to the top. They make a glass look taller than it is.', F: [['The flutes', 1, i => hollow(i, .0, .90, .49)], ['The small ones on top', 1, i => hollow(i + .5, .84, 1.0, .20)]] },
  fan: { n: 'Fans', v: .62, ca: .82, d: 'Five rays that open like a fan, all the way round.', F: [['The middle rays', 1, i => line(i, .04, i, .96, .085)], ['The rays next to them', 2, i => { const m = Math.floor(i / 2), s = i % 2 ? 1 : -1; return line(m + s * .02, .05, m + s * .25, .88, .075); }], ['The outer rays', 2, i => { const m = Math.floor(i / 2), s = i % 2 ? 1 : -1; return line(m + s * .05, .06, m + s * .44, .66, .065); }]] },
  diamond: { n: 'Diamonds', v: .82, ca: .50, d: 'Lines in two directions. Between them, small pyramids are left standing, and every one of them catches the light.', F: [['One way', 1, i => line(i, .0, i + 2, 1, .19)], ['The other way', 1, i => line(i, .0, i - 2, 1, .19)]] },
  star: { n: 'Stars', v: 1.05, ca: .92, d: 'A star with eight rays, and an olive between it and the next one.', F: [['Up and down', 1, i => line(i, .04, i, .96, .070)], ['To the right', 1, i => line(i - .36, .14, i + .36, .86, .070)], ['To the left', 1, i => line(i + .36, .14, i - .36, .86, .070)], ['Across', 1, i => line(i - .43, .5, i + .43, .5, .070)], ['The olives', 1, i => hollow(i + .5, .02, .30, .115)]] },
  varno: { n: 'The great star of Varno', v: 1.40, ca: 1.02, d: 'Sixteen rays, and a fan above every star. In Varno they had to be able to do this before they were allowed to sit by the window.', F: [['Up and down', 1, i => line(i, .02, i, .82, .058)], ['Across', 1, i => line(i - .40, .42, i + .40, .42, .058)], ['The long slanting rays', 2, i => { const m = Math.floor(i / 2), s = i % 2 ? 1 : -1; return line(m - s * .29, .13, m + s * .29, .71, .054); }], ['The short rays', 4, i => { const m = Math.floor(i / 4), q = i % 4, a = [.393, 1.178, 1.963, 2.749][q], R = .235; return line(m - Math.cos(a) * R, .42 - Math.sin(a) * R * 1.02, m + Math.cos(a) * R, .42 + Math.sin(a) * R * 1.02, .038); }], ['The fans', 3, i => { const m = Math.floor(i / 3) + .5, s = i % 3 - 1; return line(m, .62, m + s * .27, .99 - Math.abs(s) * .07, .050); }]] },
};
export const CTK = Object.keys(CUTS);

// ---------- where on the piece ----------
// pr: the outline [height, radius, wall]. S: how far along the outline every point is, from 0 to 1. The cut belongs where the piece is wide, and it keeps away from the rim
export function place(pr) {
  const S = [0]; for (let i = 1; i < pr.length; i++) S.push(S[i - 1] + Math.hypot(pr[i][0] - pr[i - 1][0], pr[i][1] - pr[i - 1][1])); const L = S.at(-1) || 1, H = pr.at(-1)[0], R = Math.max(...pr.map(p => p[1])), wide = pr.at(-1)[1] > R * .8; let a = -1, b = -1, rs = 0, n = 0;
  for (let i = 0; i < pr.length; i++) { const [y, r] = pr[i]; if (y < H * .055 || y > H * (wide ? .80 : .86) || r < R * .56) continue; if (a < 0) a = i; b = i; rs += r; n++; } if (a < 0) { a = 1; b = pr.length - 2; rs = R; n = 1; }
  return { s: S.map(v => v / L), L, a: S[a] / L, b: S[b] / L, r: rs / n };
}
export const repeats = (p, P) => Math.max(5, Math.round(TAU * P.r / ((P.b - P.a) * P.L * CUTS[p].ca)));
// All strokes of a pattern: [{ f: which kind, i, x0, y0, x1, y1, w, k }] in the units of the piece, measured from the left edge (u = 0) and from the middle of the foot
export function strokes(p, P) {
  const n = repeats(p, P), cw = TAU * P.r / n, h = (P.b - P.a) * P.L, y0 = P.a * P.L, out = []; CUTS[p].F.forEach(([, m, f], q) => { for (let i = 0; i < n * m; i++) { const s = f(i); out.push({ f: q, i, x0: s.a[0] * cw, y0: y0 + s.a[1] * h, x1: s.b[0] * cw, y1: y0 + s.b[1] * h, w: s.w * cw, k: s.k }); } }); return out;
}

// ---------- drawing ----------
// A sheet that can be cut: hf is how deep it is everywhere, in the units of the piece
export class CutSheet {
  constructor(P, W, H) { this.P = P; this.W = W ||= light() ? 512 : 1024; this.H = H ||= W / 2; this.hf = new Float32Array(W * H); this.D = new Uint8Array(W * H * 4); this.D.fill(0); for (let i = 0; i < W * H; i++) { this.D[i * 4] = this.D[i * 4 + 1] = 128; } this.C = TAU * P.r; this.sx = W / this.C; this.sy = H / P.L; const t = this.tex = new THREE.DataTexture(this.D, W, H, THREE.RGBAFormat); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.userData.keep = 1; t.needsUpdate = true; }
  // one stroke. dep(t): how deep, 1 is just right. off(t): how far beside the line. m: how matt it is afterwards. from, to: only this part of it
  cut(s, dep = 1, off = 0, m = 0, from = 0, to = 1) {
    const { W, H, hf, sx, sy } = this, dx = s.x1 - s.x0, dy = s.y1 - s.y0, L = Math.hypot(dx, dy) || 1, ux = dx / L, uy = dy / L, fd = typeof dep === 'function' ? dep : () => dep, fo = typeof off === 'function' ? off : () => off, g = s.w * 1.5, xa = s.x0 + dx * from, xb = s.x0 + dx * to, ya = s.y0 + dy * from - (s.k === 'o' ? L * .2 : 0), yb = s.y0 + dy * to + (s.k === 'o' ? L * .2 : 0), i0 = Math.floor((Math.min(xa, xb) - g) * sx), i1 = Math.ceil((Math.max(xa, xb) + g) * sx), j0 = clamp(Math.floor((Math.min(ya, yb) - g) * sy), 0, H - 1), j1 = clamp(Math.ceil((Math.max(ya, yb) + g) * sy), 0, H - 1), full = s.k === 'o' ? s.w * .30 : s.w * .62;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
      const X = (i + .5) / sx - s.x0, Y = (j + .5) / sy - s.y0, a = (X * ux + Y * uy) / L, t = clamp(a), e = X * -uy + Y * ux - fo(t); let h; if (s.k === 'o') { const p = (a * 2 - 1), q = e / s.w, v = fd(t); h = full * (v * v - p * p - q * q); if (!(h > 0) || v <= 0) continue; } else { if (a < -.02 || a > 1.02) continue; const tp = Math.pow(Math.max(0, 1 - Math.pow(Math.abs(a * 2 - 1), 5)), .5), dd = Math.pow(Math.max(0, fd(t)), .7), w = s.w * tp * lerp(.45, 1, dd); if (w <= 0) continue; const q = Math.abs(e) / w; if (q >= 1) continue; h = full * dd * tp * (1 - q); }
      const k = j * W + ((i % W) + W) % W; if (h > hf[k]) hf[k] = h; if (m) { const c = k * 4 + 3, v = Math.round(255 * m * smooth(0, full * .15, h)); if (v > this.D[c]) this.D[c] = v; }
    } this.look(i0 - 1, i1 + 1, j0 - 1, j1 + 1);
  }
  // slope and depth into the picture
  look(i0 = 0, i1 = this.W - 1, j0 = 0, j1 = this.H - 1) {
    const { W, H, hf, D, sx, sy } = this, top = .035 * this.P.L; j0 = Math.max(0, j0); j1 = Math.min(H - 1, j1); if (i1 - i0 >= W) { i0 = 0; i1 = W - 1; } for (let j = j0; j <= j1; j++) { const ja = Math.max(0, j - 1) * W, jb = Math.min(H - 1, j + 1) * W; for (let i = i0; i <= i1; i++) { const x = ((i % W) + W) % W, l = (x + W - 1) % W, r = (x + 1) % W, k = j * W + x, gx = (hf[j * W + r] - hf[j * W + l]) * sx / 2, gy = (hf[jb + x] - hf[ja + x]) * sy / 2, q = 1 / Math.sqrt(1 + gx * gx + gy * gy); D[k * 4] = Math.round(127.5 + 127.5 * gx * q); D[k * 4 + 1] = Math.round(127.5 + 127.5 * gy * q); D[k * 4 + 2] = Math.min(255, Math.round(255 * hf[k] / top)); } } this.dirty = 1;
  }
  // polishing: rubs the matt off, round a point. Gives back how much came off
  rub(u, s, r, k) { const { W, H, D, sx, sy } = this, cx = u * W, cy = s * H, rx = r * sx, ry = r * sy; let got = 0; for (let j = Math.max(0, Math.floor(cy - ry)); j <= Math.min(H - 1, cy + ry); j++) for (let i = Math.floor(cx - rx); i <= cx + rx; i++) { const d = ((i - cx) / rx) ** 2 + ((j - cy) / ry) ** 2; if (d >= 1) continue; const c = (j * W + ((i % W) + W) % W) * 4 + 3; if (!D[c]) continue; const v = Math.max(0, D[c] - Math.ceil(k * (1 - d) * 255)); got += D[c] - v; D[c] = v; } if (got) this.dirty = 1; return got; }
  matt() { let n = 0; for (let i = 3; i < this.D.length; i += 4) n += this.D[i]; return n; }
  push() { if (this.dirty) { this.dirty = 0; this.tex.needsUpdate = true; } }
  dispose() { this.tex.dispose(); }
}

// The finished cut on a piece: cu = { p: pattern, d: how deep on average, w: how unsteady the hand was }
const TX = new Map();
export function cutOf(cu, pr) {
  const P = place(pr), k = [cu.p, cu.d, cu.w, P.a.toFixed(2), P.b.toFixed(2), P.r.toFixed(2), P.L.toFixed(1)].join('|'); let e = TX.get(k); if (!e) { const c = new CutSheet(P, light() ? 512 : 768, light() ? 256 : 384), r = RNG(cu.p.length * 91 + Math.round((cu.w || 0) * 1000)); for (const s of strokes(cu.p, P)) { const j = 1 + (r() - .5) * (cu.w || 0) * 1.6, o = (r() - .5) * (cu.w || 0) * s.w * 1.3; s.x0 += o; s.x1 += o * (r() < .5 ? -1 : 1); c.cut(s, clamp((cu.d ?? 1) * j, .3, 1.5)); } c.push(); e = { t: c.tex, P }; c.hf = c.D = null; TX.set(k, e); if (TX.size > 36) { const o = TX.keys().next().value; TX.get(o).t.dispose(); TX.delete(o); } } return e;
}
export const cutName = cu => CUTS[cu.p]?.n || '';
void PI;
