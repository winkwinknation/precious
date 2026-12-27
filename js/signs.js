// The signs of the spells: one line each, from -1 to 1. Made from a few shapes, so that sixty of them can all look different.
const PI = Math.PI, TAU = PI * 2, C = Math.cos, N = Math.sin;
const fan = (n, f) => Array.from({ length: n + 1 }, (_, i) => f(i / n, i));
// n: how many turns, points, waves or teeth
const SHAPE = {
  spiral: n => fan(Math.round(n * 9), t => { const a = t * n * TAU, r = .10 + .86 * t; return [C(a) * r, N(a) * r]; }),
  wave: n => fan(n * 6, t => [-.95 + 1.9 * t, .55 * N(t * n * TAU) * (.55 + .45 * N(t * PI))]),
  star: n => { const k = n === 5 ? 2 : n === 7 ? 3 : n === 6 ? 2.5 : 3; return fan(n === 6 ? 5 : n, (t, i) => { const a = PI / 2 + i * k * TAU / n; return [C(a) * .95, N(a) * .95]; }); },
  eight: n => fan(22, t => { const a = PI / 2 + t * TAU * .94; return n > 1 ? [N(a * 2) * .55 * (1 + .25 * N(a)), C(a) * .95] : [C(a) * .95, N(a * 2) * .55]; }),
  leaf: () => [[0, -.95], [-.42, -.50], [-.56, 0], [-.36, .52], [0, .92], [.36, .52], [.56, 0], [.42, -.50], [.08, -.72], [0, -.30], [0, .10], [0, .50]],
  bolt: n => fan(n * 2 + 1, (t, i) => [(i % 2 ? .52 : -.52) * (1 - .35 * t) + (t - .5) * .3, .95 - 1.9 * t]),
  square: n => { const p = [[0, 0]]; let x = 0, y = 0, d = 0, l = .26; for (let i = 0; i < n * 4; i++) { x += [1, 0, -1, 0][d] * l; y += [0, 1, 0, -1][d] * l; p.push([x, y]); d = (d + 1) % 4; if (i % 2) l += .26; } return p; },
  drop: () => [[0, .95], [-.30, .38], [-.60, -.18], [-.52, -.66], [0, -.92], [.52, -.66], [.60, -.18], [.36, .20], [.02, .18], [-.16, -.18], [0, -.46], [.20, -.30]],
  knot: () => fan(24, t => { const a = .5 + t * TAU * .95; return [(N(a) + 2 * N(2 * a)) * .33, (C(a) - 2 * C(2 * a)) * .33]; }),
  flower: n => fan(n * 8, t => { const a = t * PI * (n % 2 ? 1 : 2) * .97 + PI / 2 / n, r = N(n * (a - PI / 2 / n)) * .95; return [C(a) * r, N(a) * r]; }).slice(1),
  comb: n => { const p = []; for (let i = 0; i <= n; i++) { const x = -.85 + 1.7 * i / n; p.push([x, i % 2 ? -.55 : .55], [x + .85 / n, i % 2 ? -.80 : .80]); } return p; },
  hook: n => [[-.80, .86], [-.42, .20], [-.10, -.48], [.36, -.84], [.80, -.42], [.66, .12], [.22, .20], [.10, -.20], ...(n > 1 ? [[.40, -.42], [.52, -.16]] : [])],
  arch: n => fan(n * 8, t => { const k = Math.min(n - 1, Math.floor(t * n)), u = t * n - k, w = 1.9 / n; return [-.95 + (k + .5 - .5 * C(u * PI)) * w, -.7 + N(u * PI) * (1.05 + .4 * (k % 2))]; }),
};
// s: [shape, n, turn in degrees, flip, what is added at the end: '' | 'curl' | 'line' | 'back']
export function sign([k, n = 1, rot = 0, flip = 0, tail = '']) {
  let p = SHAPE[k](n); const a = p[p.length - 1], b = p[p.length - 2], d = Math.atan2(a[1] - b[1], a[0] - b[0]);
  if (tail === 'curl') { let x = a[0], y = a[1], e = d; for (let i = 0; i < 6; i++) { e += .95; const l = .30 - i * .03; x += C(e) * l; y += N(e) * l; p.push([x, y]); } }
  if (tail === 'line') p.push([a[0] + C(d) * .36, a[1] + N(d) * .36], [a[0] + C(d) * .74, a[1] + N(d) * .74]);
  if (tail === 'back') { const e = Math.atan2(-a[1], -a[0]); p.push([a[0] + C(e + .5) * .42, a[1] + N(e + .5) * .42], [a[0] + C(e) * .95, a[1] + N(e) * .95]); }
  const R = rot * PI / 180; p = p.map(([x, y]) => { x = flip ? -x : x; return [x * C(R) - y * N(R), x * N(R) + y * C(R)]; }); // turned, and made to fit
  const X = p.map(q => q[0]), Y = p.map(q => q[1]), x0 = Math.min(...X), x1 = Math.max(...X), y0 = Math.min(...Y), y1 = Math.max(...Y), s = 1.86 / Math.max(x1 - x0, y1 - y0); return p.map(([x, y]) => [Math.round((x - (x0 + x1) / 2) * s * 100) / 100, Math.round((y - (y0 + y1) / 2) * s * 100) / 100]);
}
