// Hot glass: how it flows, sags, stretches and cools, and what it looks like. Used by the bench (craft_glass.js) and by every finished piece (glass.js).
// The outer skin of the piece is a line of points from the pipe (x = 0) to the pole at the other end. Every bit between two points keeps its glass for ever, so
// what is blown larger becomes thinner by itself. T is the heat: 0 cold, .35 just begins to give, 1 as hot as the furnace can make it.
import { THREE, PI, TAU, clamp, lerp, smooth } from './core.js';

export const NP = 52;
const soft = T => T <= .34 ? 0 : Math.pow((T - .34) / .66, 2.2); // how easily it moves
export const softness = soft;
// A smooth line through a few points [x, r]. It never swings out beyond them
export function curve(P) { const n = P.length, d = [], m = []; for (let i = 0; i < n - 1; i++) d.push((P[i + 1][1] - P[i][1]) / Math.max(1e-6, P[i + 1][0] - P[i][0])); for (let i = 0; i < n; i++) m.push(i === 0 ? d[0] : i === n - 1 ? d[n - 2] : d[i - 1] * d[i] <= 0 ? 0 : 2 * d[i - 1] * d[i] / (d[i - 1] + d[i])); return x => { if (x <= P[0][0]) return P[0][1]; if (x >= P[n - 1][0]) return P[n - 1][1]; let i = 0; while (x > P[i + 1][0]) i++; const h = P[i + 1][0] - P[i][0], t = (x - P[i][0]) / h, a = t * t, b = a * t; return (2 * b - 3 * a + 1) * P[i][1] + (b - 2 * a + t) * h * m[i] + (3 * a - 2 * b) * P[i + 1][1] + (b - a) * h * m[i + 1]; }; }
const sq = v => v * v;

export class HotGlass {
  // r0: the radius of the pipe where the glass begins, V: how much glass there is, L: how long the first lump is
  constructor(o = {}) { this.o = o; this.r0 = o.r0 || .2; this.X = new Float64Array(NP); this.R = new Float64Array(NP); this.T = new Float64Array(NP); this.H = new Float64Array(NP); this.V = new Float64Array(NP - 1); this.a = new Float64Array((NP - 1) * 2); this.O = new Float64Array(NP * 2); this.w = new Float64Array(NP); this.k1 = new Float64Array(NP); this.k2 = new Float64Array(NP); this.nx = new Float64Array(NP); this.nr = new Float64Array(NP); this.phi = 0; this.spin = 0; this.E = [0, 0]; this.open = 0; this.marks = 0; this.gob(o.V || 2.2, o.L || 1.7, o.T ?? .95); }
  // a solid lump on the end of the pipe
  gob(V, L, T) {
    const n = NP - 1; let R = Math.sqrt(V / (PI * L)); for (let k = 0; k < 6; k++) R = Math.sqrt(V / (PI * Math.max(.3, L - R / 3))); this.gR = R;
    for (let i = 0; i <= n; i++) { const s = i / n, cap = L - R; let x, r; const len = cap + R * PI / 2, q = s * len; if (q < cap) { x = q; r = lerp(this.r0 * 1.05, R, smooth(0, Math.min(.5, cap * .5), q)); } else { const a = (q - cap) / R; x = cap + Math.sin(a) * R; r = Math.cos(a) * R; } this.X[i] = x; this.R[i] = i === n ? 0 : r; this.T[i] = T; } this.shape(); let tot = 0; for (let s = 0; s < n; s++) { const c = Math.min(1, sq((this.nx[s] + this.nx[s + 1]) / 2)), A = this.area(s), r = Math.max(this.R[s], this.R[s + 1]); this.V[s] = A * lerp(r / 2, R / 3, c); tot += this.V[s]; } for (let s = 0; s < n; s++) this.V[s] *= V / tot; this.vol = V; this.walls();
  }
  area(s) { return PI * (this.R[s] + this.R[s + 1]) * Math.max(1e-5, Math.hypot(this.X[s + 1] - this.X[s], this.R[s + 1] - this.R[s])); }
  // normals and how strongly the skin is curved, round the pipe (k1) and along it (k2)
  shape() {
    const n = NP - 1, { X, R, nx, nr, k1, k2 } = this; for (let i = 0; i <= n; i++) { const a = Math.max(0, i - 1), b = Math.min(n, i + 1); let dx = X[b] - X[a], dr = R[b] - R[a]; if (i === n && !this.open) { dx = 0; dr = -1; } const l = Math.hypot(dx, dr) || 1; nx[i] = -dr / l; nr[i] = dx / l; }
    if (this.foot) { nx[0] = -1; nr[0] = 0; } for (let i = 0; i <= n; i++) { k1[i] = R[i] > .02 ? Math.max(0, nr[i] / R[i]) : -1; const a = Math.max(0, i - 1), b = Math.min(n, i + 1), ds = Math.hypot(X[b] - X[a], R[b] - R[a]) || 1; let d = Math.atan2(nx[b], nr[b]) - Math.atan2(nx[a], nr[a]); if (d > PI) d -= TAU; if (d < -PI) d += TAU; k2[i] = d / ds; } for (let i = 0; i <= n; i++) if (k1[i] < 0) k1[i] = Math.max(0, i ? k2[i] : k2[i + 1]); for (let q = 0; q < 2; q++) { let p = k2[0]; for (let i = 1; i < n; i++) { const c = k2[i]; k2[i] = (p + 2 * c + k2[i + 1]) / 4; p = c; } }
  }
  // how thick the wall is everywhere: the glass that belongs to this bit of skin, laid out under it
  walls() {
    const n = NP - 1, h = this.w; for (let s = 0; s < n; s++) { const A = this.area(s), v = this.V[s] / A, a = clamp((this.k1[s] + this.k1[s + 1]) / 2, 0, 9), b = clamp((this.k2[s] + this.k2[s + 1]) / 2, 0, 9), top = Math.min(a > .05 ? 1 / a : 20, b > .05 ? 1 / b : 20, 2.5); let t = Math.min(v, top); for (let k = 0; k < 4; k++) { const f = t - (a + b) * t * t / 2 + a * b * t * t * t / 3 - v, d = Math.max(.08, (1 - a * t) * (1 - b * t)); t = clamp(t - f / d, .004, top); } h[s] = t; }
    for (let i = 0; i <= n; i++) this.H[i] = i === 0 ? h[0] : i === n ? h[n - 1] : (h[i - 1] + h[i]) / 2; for (let q = 0; q < 2; q++) { let p = this.H[0]; for (let i = 1; i < n; i++) { const c = this.H[i]; this.H[i] = (p + 2 * c + this.H[i + 1]) / 4; p = c; } } const lim = i => this.R[i] > .03 ? this.R[i] / Math.max(.25, this.nr[i]) : 9; for (let i = 0; i <= n; i++) this.H[i] = Math.min(this.H[i], lim(i));
  }
  // the glass takes on exactly this outline ([x, r] from the pipe to the end), with an even wall: when somebody else does a step for you
  fit(pts) {
    const n = NP - 1, S = [0]; for (let i = 1; i < pts.length; i++) S.push(S[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); const len = S.at(-1); let j = 0; for (let i = 0; i <= n; i++) { const q = len * i / n; while (j < pts.length - 2 && S[j + 1] < q) j++; const u = clamp((q - S[j]) / Math.max(1e-6, S[j + 1] - S[j])); this.X[i] = lerp(pts[j][0], pts[j + 1][0], u); this.R[i] = Math.max(i === n && !this.open ? 0 : .02, lerp(pts[j][1], pts[j + 1][1], u)); } if (!this.open) this.R[n] = 0;
    const tot = this.V.reduce((a, b) => a + b, 0); this.a.fill(0); this.E = [0, 0]; this.bend(); this.shape(); let A = 0; for (let s = 0; s < n; s++) A += this.area(s); for (let s = 0; s < n; s++) this.V[s] = tot * this.area(s) / A; this.walls();
  }
  get end() { return this.X[NP - 1]; }
  get top() { let m = 0; for (let i = 0; i < NP; i++) m = Math.max(m, this.R[i]); return m; }
  // how wide it is at x
  at(x) { const { X, R } = this; let best = 0; for (let i = 0; i < NP - 1; i++) { const a = X[i], b = X[i + 1]; if (a <= x && b >= x || b <= x && a >= x) best = Math.max(best, Math.abs(b - a) < 1e-6 ? Math.max(R[i], R[i + 1]) : lerp(R[i], R[i + 1], (x - a) / (b - a))); } return best; }
  heatAt(x) { let k = 0, d = 9; for (let i = 0; i < NP; i++) { const q = Math.abs(this.X[i] - x); if (q < d) { d = q; k = i; } } return this.T[k]; }
  mean(f = 0, t = 1) { let a = 0, n = 0; for (let i = Math.floor(f * (NP - 1)); i <= t * (NP - 1); i++) { a += this.T[i]; n++; } return a / n; }
  hollow() { let v = 0; for (let i = 0; i < NP - 1; i++) { const a = Math.max(0, this.R[i] - this.H[i] * this.nr[i]), b = Math.max(0, this.R[i + 1] - this.H[i + 1] * this.nr[i + 1]); v += PI * (a * a + a * b + b * b) / 3 * (this.X[i + 1] - this.X[i]); } return Math.max(0, v); }
  // c: { blow 0..1, fire: how far in it is (x from where on it is hot) or null, down: the pipe hangs down, tool(g, dt) }
  step(dt, c = {}) { const n = Math.min(6, Math.max(1, Math.ceil(dt / .012))); for (let i = 0; i < n; i++) this.sub(dt / n, c); if (!this.nan && !(this.end > 0 && this.end < 60 && this.R[9] >= 0)) { this.nan = 1; console.error('glass broke'); } }
  sub(dt, c) {
    const n = NP - 1, { X, R, T, H, V, a, O, w, nx, nr, k1, k2 } = this; this.phi = (this.phi + this.spin * dt) % TAU; this.shape(); this.walls();
    // breath: the skin moves outwards where it is hot and thin, as fast as the breath can fill it
    const p = this.open ? 0 : c.blow || 0; let flow = 0; for (let i = 0; i <= n; i++) { const m = soft(T[i]), k = Math.max(.28, k1[i] + Math.max(0, k2[i])), q = Math.min(4, 4 / (k * k) / (H[i] + .12)); w[i] = p * m * q * (i === 0 ? 0 : smooth(0, .22, X[i])); } for (let q = 0; q < 3; q++) this.blur(w); for (let s = 0; s < n; s++) flow += this.area(s) * (w[s] + w[s + 1]) / 2; const Q = (this.o.lungs || 2.4) * p, f = flow > Q ? Q / flow : 1; for (let i = 0; i <= n; i++) w[i] *= f;
    // the skin of the glass wants to be small and round, so edges run smooth when they are hot
    { let mk = 0, mw = 0; for (let i = 1; i < n; i++) { const q = soft(T[i]) * R[i]; mk += q * clamp(k1[i] + k2[i], -6, 6); mw += q; } mk = mw > 0 ? mk / mw : 0; for (let i = 1; i <= n; i++) { const m = soft(T[i]); if (m > 0) w[i] -= (this.o.skin ?? .014) * m * (clamp(k1[i] + k2[i], -6, 6) - mk) * smooth(0, .4, X[i]) * (this.open && i > n - 3 ? .3 : 1); } }
    for (let i = 1; i <= n; i++) { X[i] += nx[i] * w[i] * dt; R[i] = Math.max(i === n && !this.open ? 0 : .02, R[i] + nr[i] * w[i] * dt); } if (!this.open) R[n] = 0;
    // hanging down it gets longer and thinner, most where it is hot and where much hangs below it
    if (c.down) { let below = 0; const e = this.e9 ||= new Float64Array(n); for (let s = n - 1; s >= 0; s--) { const r = (R[s] + R[s + 1]) / 2, h = (H[s] + H[s + 1]) / 2, m = soft((T[s] + T[s + 1]) / 2), sec = Math.max(.12, r * h * 2 - h * h); e[s] = X[s] < .12 ? 0 : clamp(.085 * m * below / sec, 0, 1.2) * c.down; below += V[s]; } let x0 = X[0], ox = X[0]; for (let s = 0; s < n; s++) { const dx = X[s + 1] - ox; ox = X[s + 1]; x0 += dx * (1 + e[s] * dt); X[s + 1] = x0; R[s + 1] *= 1 - .5 * (e[s] + (s < n - 1 ? e[s + 1] : 0)) / 2 * dt; } }
    // the end sinks on the side that points down. As long as the pipe turns, every side takes its turn
    if (!c.down) { let M = 0, W = 0; const gx = Math.sin(this.phi), gy = -Math.cos(this.phi); for (let s = n - 1; s >= 0; s--) { const dx = Math.abs(X[s + 1] - X[s]); M += W * dx; W += V[s]; const r = Math.max(.1, (R[s] + R[s + 1]) / 2), h = (H[s] + H[s + 1]) / 2, m = soft((T[s] + T[s + 1]) / 2), k = (this.o.sag ?? .034) * m * Math.min(4.5, Math.pow(M / (r * r * r * Math.min(r, h) + .004), .6)) * dx * dt; a[s * 2] += k * gx; a[s * 2 + 1] += k * gy; } let ax = 0, ay = 0, l = 0; for (let s = 0; s < n; s++) { ax += a[s * 2]; ay += a[s * 2 + 1]; l = Math.max(l, Math.hypot(ax, ay)); } if (l > .55) { const q = .55 / l; for (let i = 0; i < n * 2; i++) a[i] *= q; } /* further than that it cannot hang: it would touch the bench */ } this.bend();
    // a bubble that is blown while the pipe stands still rises to the top, and the wall gets thin there
    if (p > 0 && this.top > this.gR * 1.02) { const k = .16 * p * dt * soft(this.mean(.3, 1)) * clamp(1.4 - Math.abs(this.spin) / 3.2, 0, 1); this.E[0] = clamp(this.E[0] - Math.sin(this.phi) * k, -.8, .8); this.E[1] = clamp(this.E[1] + Math.cos(this.phi) * k, -.8, .8); }
    c.tool?.(this, dt);
    // a thick wall next to a thin one: in the heat it slowly evens out
    { const F = this.F9 ||= new Float64Array(n), lim = .22 * dt, A9 = this.A8 ||= new Float64Array(n), h9 = s => Math.min(1.2, V[s] / Math.max(.02, A9[s])); for (let s = 0; s < n; s++) A9[s] = this.area(s); for (let s = 0; s < n - 1; s++) { const m = soft((T[s] + T[s + 1]) / 2); F[s] = X[s + 1] < .16 ? 0 : clamp((h9(s) - h9(s + 1)) * m * 1.5 * dt * (A9[s] + A9[s + 1]) / 2, -V[s + 1] * lim * 4, V[s] * lim * 4); } for (let s = 0; s < n - 1; s++) { V[s] -= F[s]; V[s + 1] += F[s]; } }
    // heat
    for (let i = 0; i <= n; i++) { const thin = 1 / (.16 + 1.5 * H[i]); let d = -(this.o.cool ?? .040) * (T[i] - .02) * T[i] * thin * (this.warm ? .72 : 1); if (c.fire != null) { const q = smooth(c.fire - .25, c.fire + .35, X[i]); d = lerp(d, (1.0 - T[i]) * .52 * Math.min(2.6, thin), q); } T[i] = clamp(T[i] + d * dt, 0, 1); } { let q = T[0]; const k = clamp(dt * 1.1, 0, .3); for (let i = 1; i < n; i++) { const t = T[i]; T[i] += (q + T[i + 1] - 2 * t) * k; q = t; } T[n] = lerp(T[n], T[n - 1], k); if (!this.open) for (let i = 0; i <= n && X[i] < .5; i++) T[i] = Math.min(T[i], lerp(.46, 1, smooth(0, .34, X[i]))); /* the iron takes the heat out of the glass that sits on it */ }
    this.rc = (this.rc || 0) + dt; if (this.rc > .1) { this.rc = 0; this.regrid(); }
  }
  blur(w) { let p = w[0]; for (let i = 1; i < NP - 1; i++) { const c = w[i]; w[i] = (p + 2 * c + w[i + 1]) / 4; p = c; } w[NP - 1] = (w[NP - 2] + w[NP - 1]) / 2; }
  bend() { const { X, a, O } = this; let ax = 0, ay = 0, ox = 0, oy = 0; O[0] = O[1] = 0; for (let s = 0; s < NP - 1; s++) { ax += a[s * 2]; ay += a[s * 2 + 1]; const dx = X[s + 1] - X[s]; ox += ax * dx; oy += ay * dx; O[s * 2 + 2] = ox; O[s * 2 + 3] = oy; } }
  // puts the crooked axis straight again: a wooden block, the steel table, or patience
  true(k) { for (let i = 0; i < this.a.length; i++) this.a[i] *= k; this.E[0] *= k; this.E[1] *= k; }
  // how far the end is off the middle, against how wide the piece is
  get off() { return Math.hypot(this.O[NP * 2 - 2], this.O[NP * 2 - 1]) / Math.max(.3, this.top); }
  // the points spread out evenly again. The glass between them goes along, bit by bit, and none of it is lost
  regrid() {
    const n = NP - 1, { X, R, T, V, a } = this, S = this.S9 ||= new Float64Array(NP), C = this.C9 ||= new Float64Array(NP), A = this.A9 ||= new Float64Array(NP * 2); S[0] = C[0] = A[0] = A[1] = 0; let mx = 0, mn = 9; for (let s = 0; s < n; s++) { const d = Math.max(1e-6, Math.hypot(X[s + 1] - X[s], R[s + 1] - R[s])); mx = Math.max(mx, d); mn = Math.min(mn, d); S[s + 1] = S[s] + d; C[s + 1] = C[s] + V[s]; A[s * 2 + 2] = A[s * 2] + a[s * 2]; A[s * 2 + 3] = A[s * 2 + 1] + a[s * 2 + 1]; } if (mx < mn * 1.7) return;
    const L = S[n], x = [...X], r = [...R], t = [...T]; let j = 0, c0 = 0, a0 = 0, b0 = 0; for (let i = 1; i <= n; i++) { const q = i === n ? L : L * i / n; while (j < n - 1 && S[j + 1] < q) j++; const u = clamp((q - S[j]) / (S[j + 1] - S[j])); if (i < n) { X[i] = lerp(x[j], x[j + 1], u); R[i] = lerp(r[j], r[j + 1], u); T[i] = lerp(t[j], t[j + 1], u); } const c = i === n ? C[n] : lerp(C[j], C[j + 1], u), p = lerp(A[j * 2], A[j * 2 + 2], u), o = lerp(A[j * 2 + 1], A[j * 2 + 3], u); V[i - 1] = Math.max(1e-6, c - c0); a[i * 2 - 2] = p - a0; a[i * 2 - 1] = o - b0; c0 = c; a0 = p; b0 = o; } this.shape(); this.walls();
  }

  // ---------- tools. lim(x): the outline that the tool will not go beyond, so that nobody can cut a neck right through ----------
  // The tongs: they press the glass in at x. to: how far, w: how wide the jaws are
  pinch(x, to, w, dt, k = 1) { let px = this.X[0], ox = px; for (let i = 1; i < NP - (this.open ? 0 : 1); i++) { const r0 = this.R[i]; this.pin1(i, x, to, w, dt, k); /* what is pressed away goes lengthwise, so a neck gets longer and thinner */ const dx = this.X[i] - ox; ox = this.X[i]; px += dx * Math.min(1.05, Math.pow(r0 / this.R[i], 1.25)); this.X[i] = px; } if (!this.open) this.X[NP - 1] += px - ox; }
  pin1(i, x, to, w, dt, k) { { const d = (this.X[i] - x) / w; if (Math.abs(d) > 1.6) return; const t = to + (Math.abs(d) < 1 ? 0 : sq(Math.abs(d) - 1) * w * 1.6), m = soft(this.T[i]); if (this.R[i] > t) { this.R[i] = Math.max(t, this.R[i] - Math.min(this.R[i] - t, 2.2 * m * k * dt * (.3 + this.R[i] - t))); this.T[i] -= dt * .05 * this.T[i]; } } }
  // The tongs from the inside: they open the rim
  flare(x, to, w, dt, k = 1) { for (let i = 1; i < NP; i++) { const d = clamp((x + w - this.X[i]) / (2.4 * w), 0, 1), q = lerp(to, 0, d * d); if (this.X[i] < x - 2 * w) continue; const m = soft(this.T[i]); if (this.R[i] < q) { this.R[i] += Math.min(q - this.R[i], 1.5 * m * k * dt * (.2 + q - this.R[i])); this.T[i] -= dt * .04 * this.T[i]; } } }
  // The same for a piece whose outline is known: the tongs lie against the inside all the way from x0 to the rim. k: how far they are open, 1 is right
  open9(f, k, x0, dt) { const L = this.X[NP - 1]; for (let i = 1; i < NP; i++) { const x = this.X[i]; if (x < x0) continue; const e = smooth(x0, x0 + (L - x0) * .5, x), q = lerp(this.R[i], f(Math.min(x, L)) * k, e), m = soft(this.T[i]); if (this.R[i] < q) { this.R[i] += Math.min(q - this.R[i], 1.7 * m * dt * (.2 + q - this.R[i])); this.T[i] -= dt * .035 * this.T[i]; } } }
  // It is put down on its foot, and what is still round at the bottom becomes flat
  sit(cut = .075, kick = .05) { const { X, R } = this; let r1 = 0; for (let i = 0; i < NP; i++) if (X[i] <= cut) r1 = Math.max(r1, R[i]); for (let i = 0; i < NP; i++) X[i] = X[i] <= cut ? kick * clamp(1 - sq(R[i] / Math.max(.05, r1 * .82))) : X[i] - cut * (1 - smooth(cut, cut * 5, X[i])) - 0; }
  // The steel table: rolls it into a straight cylinder. What goes in at the sides comes out at the end
  roll(to, x0, dt, k = 1) { const { X, R, T } = this; let x = X[0], ox = X[0]; let hit = 0; for (let i = 1; i < NP; i++) { const dx = X[i] - ox; ox = X[i]; let f = 1; if (X[i] > x0 && R[i] > to(X[i])) { const t = to(X[i]), m = soft(T[i]), r = Math.max(t, R[i] - Math.min(R[i] - t, 1.5 * m * k * dt * (.25 + R[i] - t))); f = r / R[i]; R[i] = r; T[i] -= dt * .11 * T[i]; hit++; } x += dx * Math.min(1.08, 1 / Math.pow(f, 1.75)); X[i] = x; } return hit; }
  // The flat board against the end. at: where it stands
  flat(at, dt, kick = .05, k = 1) { const { X, R, T } = this, Rb = this.top; let hit = 0; for (let i = NP - 1; i > 3; i--) { const t = at - kick * clamp(1 - sq(R[i] / (Rb * .72))); if (X[i] > t) { const m = soft(T[i]); X[i] -= Math.min(X[i] - t, 2.0 * m * k * dt * (.2 + X[i] - t)); T[i] -= dt * .06 * T[i]; hit++; } } return hit; }
  // The wet wooden block: a bowl that the glass turns in. It takes out every bump and brings the piece back to the middle
  block(f, dt, k = 1) { const { R, T, X } = this; let hit = 0; for (let i = 2; i < NP - 1; i++) { const t = f(X[i]), m = soft(T[i]); if (t > 0 && R[i] > t) { R[i] -= Math.min(R[i] - t, 1.6 * m * k * dt * (.25 + R[i] - t)); T[i] -= dt * .035 * T[i]; hit++; } } return hit; }
  // Turned round: the bottom sits on the iron now, and the end that was at the pipe is open. x: where it was cut off
  takeOver(x) { const n = NP - 1, X = [...this.X], R = [...this.R], T = [...this.T], V = [...this.V], L = X[n]; let j = 0; while (j < n - 4 && X[j] < x) j++; const m = n - j; this.open = 1; this.foot = 1; for (let i = 0; i <= n; i++) { const q = n - i * m / n, a = Math.min(n - 1, Math.floor(q)), u = q - a; this.X[i] = L - lerp(X[a], X[a + 1], u); this.R[i] = lerp(R[a], R[a + 1], u); this.T[i] = lerp(T[a], T[a + 1], u); } const C = [0]; for (let s = n - 1; s >= j; s--) C.push(C.at(-1) + V[s]); for (let s = 0; s < n; s++) { const f = q => { const a = Math.min(m - 1, Math.floor(q)); return lerp(C[a], C[a + 1], q - a); }; this.V[s] = Math.max(1e-6, f((s + 1) * m / n) - f(s * m / n)); } this.a.fill(0); this.bend(); this.shape(); this.walls(); }
  // The shears: whatever is beyond x falls off. Only for a piece that is open at the end
  trim(x) { const n = NP - 1, L = x; if (x >= this.X[n] - .01) return; const X = [...this.X], R = [...this.R], T = [...this.T], V = [...this.V]; let j = 1; while (j < n && X[j] < L) j++; const u = clamp((L - X[j - 1]) / Math.max(1e-6, X[j] - X[j - 1])), m = j - 1 + u, C = [0]; for (let s = 0; s < n; s++) C.push(C[s] + V[s]); const at = (A, q) => { const a = Math.min(n - 1, Math.floor(q)); return lerp(A[a], A[a + 1], q - a); }; for (let i = 0; i <= n; i++) { const q = i * m / n; this.X[i] = at(X, q); this.R[i] = at(R, q); this.T[i] = at(T, q); if (i) this.V[i - 1] = Math.max(1e-6, at(C, q) - at(C, (i - 1) * m / n)); } this.a.fill(0); this.bend(); this.shape(); this.walls(); }
  // A finished outline, coarse enough to be written down: 24 points of [x, r, wall], measured from the foot up
  profile(from = 0) { const L = []; for (let i = 0; i < 24; i++) { const q = i / 23 * (NP - 1), a = Math.min(NP - 2, Math.floor(q)), u = q - a; L.push([lerp(this.X[a], this.X[a + 1], u) - from, lerp(this.R[a], this.R[a + 1], u), lerp(this.H[a], this.H[a + 1], u)]); } return L; }
}

// ---------- the look ----------
// How bright and which colour glass is at a heat of T
export const glow3 = T => { const t = clamp((T - .12) / .88); return [1.75 * Math.pow(t, 1.6), .50 * Math.pow(t, 2.5), .075 * Math.pow(t, 4.0)]; };
const GLOW = `vec3 hotC(float T){ float t = clamp((T - .12) / .88, 0., 1.); return vec3(1.75 * pow(t, 1.6), .50 * pow(t, 2.5), .075 * pow(t, 4.)); }`;
const HASH = `float h21(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
// small bubbles that never got out. xy: how they push the picture aside, z: their dark rim
vec3 seeds(vec2 p, float n){ vec2 i = floor(p), f = fract(p) - .5; float h = h21(i); if (h > n) return vec3(0.); vec2 o = (vec2(h21(i + 3.1), h21(i + 7.7)) - .5) * .6; float r = .06 + .16 * h21(i + 1.7); vec2 d = f - o; float q = length(d) / r; return q > 1. ? vec3(0.) : vec3(d / r * .9, smoothstep(.45, .95, q) * smoothstep(1., .92, q) + .3 * smoothstep(.3, .0, length(d / r - vec2(-.3, .35)))); }`;

// The glass on the bench. It is drawn as a solid thing and brings its own background: a picture of the room behind, bent by the glass.
export function benchGlass(o = {}) {
  const m = new THREE.MeshPhysicalMaterial({ color: 0x000000, roughness: o.rough ?? .045, metalness: 0, ior: 1.52, envMapIntensity: o.env ?? 1.15, side: o.side ?? THREE.FrontSide }); const u = m.userData.u = { uBg: { value: null }, uRes: { value: new THREE.Vector2(1, 1) }, uAbs: { value: new THREE.Vector3(...(o.abs || [.10, .035, .055])) }, uSeed: { value: o.seed ?? .05 }, uSolid: { value: o.solid ?? 0 }, uHaze: { value: 0 }, uFine: { value: o.fine ?? 1 }, uLit: { value: new THREE.Color(...(o.lit || [.02, .02, .02])) } };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, u); s.vertexShader = `attribute vec4 aG;\nvarying vec4 vG;\nvarying float vX;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aG; vX = position.x;');
    s.fragmentShader = `varying vec4 vG;\nvarying float vX;\nuniform sampler2D uBg;\nuniform vec2 uRes;\nuniform vec3 uAbs;\nuniform float uSeed, uSolid, uHaze, uFine;\nuniform vec3 uLit;\n${GLOW}\n${HASH}\n${s.fragmentShader}`.replace('#include <opaque_fragment>', `
      vec3 gN = normalize(normal), gV = normalize(vViewPosition); float nv = clamp(abs(dot(gN, gV)), 0., 1.); float wall = vG.x, rad = vG.z; float path = min(2. * wall / max(nv, .13), max(.02, 2. * rad * nv + wall)); float sol = clamp(wall / max(.02, rad), 0., 1.); sol = max(sol, uSolid);
      vec2 suv = gl_FragCoord.xy / uRes; float asp = uRes.x / uRes.y; vec3 sd = seeds(vec2(vX * 9., vG.w * 34.), uSeed); vec2 off = -gN.xy * (.022 + .05 * pow(1. - nv, 3.) + .16 * sol * sol) + sd.xy * .012; off.x /= asp; off += vec2(sin(vX * 7. + vG.w * 23.), cos(vX * 5. - vG.w * 31.)) * .0016 * min(1., path);
      vec3 bg; if (uFine > .5) { float d = .10; bg = vec3(texture2D(uBg, suv + off * (1. - d)).r, texture2D(uBg, suv + off).g, texture2D(uBg, suv + off * (1. + d)).b); } else bg = texture2D(uBg, suv + off).rgb;
      if (sol > .8) { vec2 c2 = vec2(.03, .021) * sol; bg = bg * .3 + .175 * (texture2D(uBg, suv + off * 1.7 + c2).rgb + texture2D(uBg, suv + off * 1.3 - c2).rgb + texture2D(uBg, suv + off * 2.1 + c2.yx * vec2(1., -1.)).rgb + texture2D(uBg, suv + off * .8 - c2.yx * vec2(1., -1.)).rgb); bg *= 1. + .55 * smoothstep(.35, -.75, gN.y) * nv; } vec3 tr = exp(-uAbs * path * 2.2); float T = vG.y, dens = 1. - exp(-path * 2.4); vec3 em = hotC(T) * (.22 + .95 * dens) * (.72 + .28 * nv); float rim = pow(1. - nv, 4.); bg *= 1. - .62 * rim * (1. - sol * .5); bg = mix(bg, uLit * 2., uHaze); bg += uLit * dens;
      outgoingLight += bg * tr * (1. - .5 * sd.z) * (1. - .55 * smoothstep(.35, .95, T)) + em; diffuseColor.a = 1.;
      #include <opaque_fragment>`);
  }; m.customProgramCacheKey = () => 'hotglass'; return m;
}
// Glass in the world: on a shelf, on the stall, in a picture. Light goes through it, the edges and the thick places are darker, and it shines.
export function shelfGlass(o = {}) {
  const a = o.abs || [.10, .035, .055], m = new THREE.MeshPhysicalMaterial({ color: 0xffffff, roughness: o.rough ?? .05, metalness: 0, ior: 1.52, transparent: true, depthWrite: false, envMapIntensity: o.env ?? 1, side: THREE.DoubleSide, forceSinglePass: true }), u = m.userData.u = { uAbs: { value: new THREE.Vector3(...a) }, uDeep: { value: o.deep ?? 1 } };
  m.onBeforeCompile = s => { Object.assign(s.uniforms, u); s.vertexShader = `attribute vec4 aG;\nvarying vec4 vG;\n${s.vertexShader}`.replace('#include <begin_vertex>', '#include <begin_vertex>\nvG = aG;'); s.fragmentShader = `varying vec4 vG;\nuniform vec3 uAbs;\nuniform float uDeep;\n${s.fragmentShader}`.replace('#include <color_fragment>', `#include <color_fragment>
      float gnv = clamp(abs(dot(normalize(vNormal), normalize(vViewPosition))), 0., 1.), gp = min(vG.x / max(gnv, .13), vG.z * 1.4 + .02); vec3 gt = exp(-uAbs * gp * 3.4 * uDeep); float ga = 1. - (gt.r + gt.g + gt.b) / 3.; float ge = pow(1. - gnv, 2.6); diffuseColor.rgb = gt / max(.001, max(gt.r, max(gt.g, gt.b))) * .30; diffuseColor.a = clamp(.02 + ga * .86 + ge * .22, 0., .94);`).replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize(vNormal); if (dot(normal, vViewPosition) < 0.) normal = -normal;') /* the side that you look at is taken from the round shape, not from the flat pieces it is made of: otherwise the outline gets stripes */
    .replace('#include <opaque_fragment>', 'float gsm = max(totalSpecular.r, max(totalSpecular.g, totalSpecular.b)), gda = diffuseColor.a; diffuseColor.a = clamp(max(gda, gsm * .8), .001, .97); float gfv = clamp(abs(dot(normal, normalize(vViewPosition))), 0., 1.), gkeep = .10 + .90 * pow(1. - gfv, 2.); vec3 gsh = max(totalSpecular - reflectedLight.indirectSpecular, vec3(0.)) + reflectedLight.indirectSpecular * gkeep, gbody = gt / max(.001, max(gt.r, max(gt.g, gt.b))); gbody *= gbody * min(max(totalDiffuse.r, max(totalDiffuse.g, totalDiffuse.b)) * .42, .16); gsm = max(gsh.r, max(gsh.g, gsh.b)); diffuseColor.a = clamp(max(gda, gsm * .8), .001, .97); outgoingLight = (gbody * gda + gsh) / diffuseColor.a;\n#include <opaque_fragment>'); }; m.customProgramCacheKey = () => 'shelfglass4'; return m;
}

// ---------- a mesh that follows the glass on the bench ----------
export class GlassSkin {
  constructor(mat, seg = 56) {
    this.seg = seg; const N = NP, C = (seg + 1) * N; this.P = new Float32Array(C * 6); this.Nn = new Float32Array(C * 6); this.G = new Float32Array(C * 8); const I = []; for (let q = 0; q < 2; q++) for (let i = 0; i < N - 1; i++) for (let j = 0; j < seg; j++) { const a = q * C + i * (seg + 1) + j, b = a + 1, c = a + seg + 1, d = c + 1; q ? I.push(a, b, c, b, d, c) : I.push(a, c, b, b, c, d); }
    this.rimAt = I.length; for (let j = 0; j < seg; j++) { const a = (N - 1) * (seg + 1) + j, c = C + a; I.push(a, c, a + 1, a + 1, c, c + 1); } // the lip, once it is open
    const g = this.geo = new THREE.BufferGeometry(); for (const [k, A, n] of [['position', this.P, 3], ['normal', this.Nn, 3], ['aG', this.G, 4]]) { const b = new THREE.BufferAttribute(A, n); b.setUsage(THREE.DynamicDrawUsage); g.setAttribute(k, b); } g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(2, 0, 0), 9); this.mesh = new THREE.Mesh(g, mat); this.mesh.frustumCulled = false; this.mesh.castShadow = true; this.cs = []; for (let j = 0; j <= seg; j++) this.cs.push([Math.cos(j / seg * TAU), Math.sin(j / seg * TAU)]);
  }
  // the glass turns by itself: only its rings are written down, and phi goes into the mesh
  set(g) {
    const { P, Nn, G, seg, cs } = this, C = (seg + 1) * NP; for (let i = 0; i < NP; i++) { const x = g.X[i], r = g.R[i], h = Math.min(g.H[i], r / Math.max(.3, g.nr[i])), nx = g.nx[i], nr = g.nr[i], ox = g.O[i * 2], oy = g.O[i * 2 + 1], ri = Math.max(0, r - h * nr), xi = x - h * nx, T = g.T[i], ex = g.E[0] * h * .8, ey = g.E[1] * h * .8;
      for (let j = 0; j <= seg; j++) { const [c, s] = cs[j], k = (i * (seg + 1) + j); let p = k * 3; P[p] = x; P[p + 1] = oy + s * r; P[p + 2] = ox + c * r; Nn[p] = nx; Nn[p + 1] = s * nr; Nn[p + 2] = c * nr; const th = Math.max(.01, h * (1 + .7 * (g.E[0] * c - g.E[1] * s))); let q = k * 4; G[q] = th; G[q + 1] = T; G[q + 2] = r; G[q + 3] = j / seg; p = (C + k) * 3; P[p] = xi; P[p + 1] = oy + s * ri + ey; P[p + 2] = ox + c * ri + ex; Nn[p] = -nx; Nn[p + 1] = -s * nr; Nn[p + 2] = -c * nr; q = (C + k) * 4; G[q] = th; G[q + 1] = T; G[q + 2] = r; G[q + 3] = j / seg; } }
    this.geo.attributes.position.needsUpdate = this.geo.attributes.normal.needsUpdate = this.geo.attributes.aG.needsUpdate = true; this.geo.setDrawRange(0, g.open ? Infinity : this.rimAt); this.mesh.rotation.x = g.phi;
  }
  dispose() { this.geo.dispose(); }
}

// ---------- a finished piece from its outline ----------
// pr: [[height, radius, wall], ...] from the middle of the foot up to the rim. open: it has a rim. Local y is up, and the foot stands at 0
export function turnedGlass(pr, seg = 32, o = {}) {
  const n = pr.length, L = []; const d = i => { const a = pr[Math.max(0, i - 1)], b = pr[Math.min(n - 1, i + 1)]; let y = b[0] - a[0], r = b[1] - a[1]; if (i === 0) { y = 0; r = 1; } const l = Math.hypot(y, r) || 1; return [-r / l, y / l]; };
  for (let i = 0; i < n; i++) { const [ny, nr] = d(i); L.push([pr[i][0], Math.max(0, pr[i][1]), ny, nr, pr[i][2], pr[i][1]]); } if (!o.solid) { if (o.open !== false) { const [y, r, h] = pr[n - 1]; L.push([y + h * .42, r - h * .22, .9, .42, h, r], [y + h * .42, r - h * .78, .9, -.42, h, r]); } for (let i = n - 1; i >= 0; i--) { const [ny, nr] = d(i), h = Math.min(pr[i][2], pr[i][1] / Math.max(.3, Math.abs(nr)) * .98); L.push([pr[i][0] - ny * h, Math.max(0, pr[i][1] - nr * h), -ny, -nr, pr[i][2], pr[i][1]]); } }
  const m = L.length, P = new Float32Array(m * (seg + 1) * 3), N = new Float32Array(m * (seg + 1) * 3), G = new Float32Array(m * (seg + 1) * 4), I = []; for (let i = 0; i < m; i++) for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, c = Math.cos(a), s = Math.sin(a), k = i * (seg + 1) + j, q = L[i], w = o.wob ? 1 + o.wob * Math.sin(a * 2 + q[0] * 2) : 1; P.set([c * q[1] * w, q[0], s * q[1] * w], k * 3); N.set([c * q[3], q[2], s * q[3]], k * 3); G.set([q[4], 0, q[5], j / seg], k * 4); if (i < m - 1 && j < seg) I.push(k, k + seg + 1, k + 1, k + 1, k + seg + 1, k + seg + 2); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('aG', new THREE.BufferAttribute(G, 4)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(m * (seg + 1) * 2), 2)); g.setIndex(I); g.computeBoundingBox(); return g;
}
