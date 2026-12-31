// Room for the arms. Every figure is measured once, with everything it wears: how far body and clothes reach in every direction, at every height,
// and how thick the sleeves are. In every pose the arms are then moved out of the way of the body, just as far as they have to be.
const NY = 44, NA = 40, TAU = Math.PI * 2, GAP = .012;

// cp, wi, ww: places, bones and weights of all the clothes. sp, si, sw: the same for the skin. J: the joints. skip(i): clothes that lie over the arms (a cape)
export function measure(J, cp, wi, ww, sp, si, sw, sn, skip) {
  const sh = J['l-shoulder'], el = J['l-elbow'], ha = J['l-hand'], Lu = d3(sh, el), Lf = d3(el, ha), y0 = sh[1] - Lu - Lf - .24, y1 = sh[1] + .04, z0 = (J['spine-2'][2] + J.pelvis[2]) / 2;
  const R = new Float32Array(NY * NA), H = { R, y0, dy: (y1 - y0) / NY, z0, S: [sh[0], sh[1], sh[2]], Lu, Lf, ru: 0, rf: [0, 0, 0], rh: .030 };
  const add = (P, i) => { const y = P[i * 3 + 1]; if (y < y0 || y >= y1) return; const x = Math.abs(P[i * 3]), z = P[i * 3 + 2] - z0, r = Math.hypot(x, z), a = Math.min(NA - 1, Math.floor(Math.atan2(x, z) / Math.PI * NA)), k = Math.floor((y - y0) / H.dy) * NA + a; if (r > R[k]) R[k] = r; };
  const U = [], F = [[], [], []], arm = (W, G, i, a) => { let s = 0; for (let e = 0; e < 4; e++) if (a ? G[i * 4 + e] === a : G[i * 4 + e] >= 4 && G[i * 4 + e] <= 7) s += W[i * 4 + e]; return s / 255; };
  const near = (P, i, a, b, L) => { const v = [P[i * 3] - a[0], P[i * 3 + 1] - a[1], P[i * 3 + 2] - a[2]], u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L, (b[2] - a[2]) / L], t = v[0] * u[0] + v[1] * u[1] + v[2] * u[2]; return [t / L, Math.hypot(v[0] - u[0] * t, v[1] - u[1] * t, v[2] - u[2] * t)]; };
  const n = cp.length / 3; for (let i = 0; i < n; i++) { if (skip(i)) continue; const q = arm(ww, wi, i, 0); if (q < .12) { add(cp, i); continue; } if (cp[i * 3] < 0) continue; if (arm(ww, wi, i, 5) > .8) { const [t, r] = near(cp, i, el, ha, Lf); if (t > 0 && t < 1.1) F[Math.min(2, Math.floor(t * 3))].push(r); } else if (arm(ww, wi, i, 4) > .6) { const [t, r] = near(cp, i, sh, el, Lu); if (t > .55 && t < 1) U.push(r); } }
  for (let i = 0; i < sn; i++) if (arm(sw, si, i, 0) < .12) add(sp, i);
  const top = (L, b) => { if (L.length < 4) return b; const r = L.sort((p, q) => p - q)[Math.floor(L.length * .6)]; return Math.min(b + .032, b + Math.max(0, r - b) * .4); }; /* a wide sleeve gives way, the arm inside it doesn’t */ H.ru = top(U, .05); H.rf = F.map((L, i) => top(L, [.045, .038, .032][i]));
  // small holes between two places are closed, first along the height, then round the body
  for (let k = 0; k < 2; k++) for (let a = 0; a < NA; a++) for (let y = 1; y < NY - 1; y++) { const q = y * NA + a; if (!R[q]) R[q] = Math.min(R[q - NA], R[q + NA]); } for (let y = 0; y < NY; y++) for (let a = 0; a < NA; a++) { const q = y * NA + a; if (!R[q]) { let l = 0, r = 0; for (let e = 1; e < 6 && !(l && r); e++) { if (!l && a - e >= 0) l = R[q - e]; if (!r && a + e < NA) r = R[q + e]; } if (l && r) R[q] = (l + r) / 2; } }
  return H;
}
const d3 = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// How far the body reaches at this height, in this direction: smooth between the measured places
function reach(H, y, a) {
  const v = (y - H.y0) / H.dy - .5, u = a / Math.PI * NA - .5; if (v < 0 || v > NY - 1) return 0; const j = Math.min(NY - 2, Math.floor(v)), f = v - j, i = Math.max(0, Math.min(NA - 2, Math.floor(u))), g = Math.max(0, Math.min(1, u - i)), R = H.R, q = j * NA + i;
  return (R[q] * (1 - g) + R[q + 1] * g) * (1 - f) + (R[q + NA] * (1 - g) + R[q + NA + 1] * g) * f;
}
// How deep the arm is inside the body, for these four angles. s: 1 the left arm, -1 the right one (it is looked at in the mirror)
const PT = [[0, 0], [.35, 0], [.7, 1], [1, 2], [1.28, 3], [1.58, 3]];
function deep(H, ux, uz, fx, fz) {
  const cx = Math.cos(ux), sx = Math.sin(ux), cz = Math.cos(uz), sz = Math.sin(uz), ex = H.S[0] + sz * H.Lu, ey = H.S[1] - cz * cx * H.Lu, ez = H.S[2] - cz * sx * H.Lu;
  // the forearm, first in the space of the upper arm, then turned with it
  const cf = Math.cos(fx), sf = Math.sin(fx), cg = Math.cos(fz), sg = Math.sin(fz), a = sg, b = -cg * cf, c = -cg * sf, x1 = a * cz - b * sz, y1 = a * sz + b * cz, dx = x1, dy = y1 * cx - c * sx, dz = y1 * sx + c * cx; let sum = 0;
  for (const [t, k] of PT) { const x = ex + dx * H.Lf * t, y = ey + dy * H.Lf * t; if (y < H.low) continue; const z = ez + dz * H.Lf * t - H.z0, r = Math.hypot(x, z), R = reach(H, y, Math.atan2(Math.abs(x), z)); if (!R) continue; const d = R + (t ? k === 3 ? H.rh : H.rf[k] : H.ru) + GAP - r; if (d > 0) sum += d * d * (t ? 1 : .7); }
  return sum;
}
// The smallest change that brings the arm out of the body: [upper arm forward, upper arm sideways, forearm, forearm sideways]
const NIL = [0, 0, 0, 0], WT = [1.5, 1, 2.2, 1.4], LIM = [[-.55, .35], [-.05, .75], [-.7, .3], [-.5, 1.0]];
export function clear(H, U, F, s, low = 0) {
  H.low = low;   const p = [U[0], U[2] * s, F[0], F[2] * s], o = [0, 0, 0, 0], cost = q => deep(H, p[0] + q[0], p[1] + q[1], p[2] + q[2], p[3] + q[3]) * 90 + (q[0] * q[0] * WT[0] + q[1] * q[1] * WT[1] + q[2] * q[2] * WT[2] + q[3] * q[3] * WT[3]) * .004;
  let c = cost(o); if (c < 4e-4) return NIL; const t = [0, 0, 0, 0]; let st = .16;
  for (let n = 0; n < 26 && st > .006; n++) { let best = c, bi = -1, bd = 0; for (let i = 0; i < 4; i++) for (const d of [st, -st]) { for (let e = 0; e < 4; e++) t[e] = o[e]; t[i] = Math.max(LIM[i][0], Math.min(LIM[i][1], t[i] + d)); if (t[i] === o[i]) continue; const v = cost(t); if (v < best - 1e-7) { best = v; bi = i; bd = t[i]; } } if (bi < 0) st *= .5; else { o[bi] = bd; c = best; } }
  o[1] *= s; o[3] *= s; return o;
}
