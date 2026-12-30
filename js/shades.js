// What a metal does to glass: which colour comes out, what it is called, and how much it is worth. No pictures and no rules of the game in here.
import { clamp, lerp, smooth } from './core.js';

// For every metal: how many grams make a full colour in one small pot (g), what the glass takes away from red, green and blue in a clear fire (c) and in a smoky one (s),
// o: how milky it gets, l: how much it shines by itself, r: how rare the colour is
export const DYE = {
  fe: { g: 34, c: [.16, .40, 1.25], s: [1.15, .26, .62], r: .06 },
  cu: { g: 24, c: [1.40, .30, .16], s: [.13, 1.75, 1.60], r: [.20, .52] },
  sn: { g: 30, c: [.02, .02, .03], s: [.10, .10, .09], o: 1, r: .14 },
  ag: { g: 14, c: [.03, .20, 1.55], s: [.24, .78, 1.75], r: [.34, .24] },
  ro: { g: 15, c: [.05, .85, .42], s: [.16, 1.10, .85], r: .40 },
  au: { g: 8, c: [.07, 1.75, .92], s: [.62, 1.15, .50], r: [.70, .42] },
  co: { g: 9, c: [1.75, 1.18, .07], s: [1.70, 1.25, .10], r: .46 },
  pt: { g: 14, c: [.74, .72, .66], s: [.95, .98, .98], r: .34 },
  mg: { g: 14, c: [.95, .10, 1.15], s: [.70, .30, 1.35], r: .56 },
  ho: { g: 14, c: [.04, .40, 1.40], s: [.10, .75, 1.80], r: .60 },
  ms: { g: 14, c: [.60, .30, .05], s: [.75, .45, .12], o: .42, r: .66 },
  bs: { g: 16, c: [.03, .09, .30], s: [.10, .20, .42], o: .85, r: .62 },
  sy: { g: 14, c: [1.00, .46, .07], s: [1.10, .70, .20], r: .68 },
  be: { g: 15, c: [.32, .72, 1.30], s: [.55, .95, 1.40], r: .60 },
  eg: { g: 12, c: [.03, .66, 1.80], s: [.10, 1.20, 1.90], l: .30, r: .84 },
  ri: { g: 14, c: [.62, .14, .05], s: [.50, .20, .12], o: .18, l: .08, r: .88 },
  pk: { g: 13, c: [1.35, .24, .34], s: [.58, 1.50, .18], r: [.92, .98] },
  as: { g: 14, c: [.66, .76, .90], s: [.95, 1.05, 1.15], r: .74 },
  dk: { g: 10, c: [.98, 1.55, .60], s: [1.25, 1.60, 1.05], r: .92 },
  ls: { g: 14, c: [.42, .05, .26], s: [.52, .14, .40], l: .55, r: 1.02 },
  ev: { g: 14, c: [.02, .26, .95], s: [.08, .50, 1.20], l: .75, r: 1.08 },
  he: { g: 10, c: [.05, 2.10, 1.80], s: [.20, 2.20, 2.00], l: .12, r: 1.10 },
};
export const DK = Object.keys(DYE), POT = 6, SOAP = 24; // pounds in a small pot, crowns for the glassmaker's soap in it
const PALE = [.10, .035, .055], two = (v, f) => Array.isArray(v) ? lerp(v[1], v[0], f) : v;

// m: grams of each metal, f: the fire, 0 smoky to 1 clear, k: how much of the green is still in it (0 none)
export function brew(m, f = 1, k = 0) {
  const a = PALE.map((v, i) => v + [.85, .185, .365][i] * k); let o = 0, l = 0, r = 0, w = 0, mud = 0; const F = smooth(.30, .70, f), half = 1 - Math.abs(F * 2 - 1);
  for (const q in m) { const D = DYE[q]; if (!D || !(m[q] > 0)) continue; const n = m[q] / D.g, p = Math.pow(n, .85); for (let i = 0; i < 3; i++) a[i] += lerp(D.s[i], D.c[i], F) * p; o += (D.o || 0) * Math.min(1.4, p); l += (D.l || 0) * Math.min(1.2, p); const e = Math.min(1, n * 1.6); r = Math.max(r, two(D.r, F) * e) + (r && e > .3 ? .05 : 0); w += e; if (D.c !== D.s && Math.abs(D.c[0] - D.s[0]) > .5) mud = Math.max(mud, half * Math.min(1, n)); }
  if (mud) for (let i = 0; i < 3; i++) a[i] += mud * [.55, .35, .75][i]; // between the two fires it only gets brown
  for (let i = 0; i < 3; i++) a[i] = Math.round(clamp(a[i], .01, 6) * 100) / 100; o = Math.round(clamp(o) * 100) / 100; l = Math.round(clamp(l) * 100) / 100;
  const c = shine(a, .9), top = Math.max(...c), low = Math.min(...c), full = clamp((top - low) / Math.max(.05, top) * 1.15), light = smooth(.10, .42, top), b = light * lerp(.30, 1, Math.max(full, o * .9)) * (1 - .55 * mud), v = Math.round((1.10 + (w ? .10 + r * 1.25 : .10) * b) * 100) / 100;
  return { a, o, g: l, v, h: hue(a, o) };
}
// What the colour does to the work that goes into a piece. Colours from the upper mine add a third or so, and the ones from the deepest metals many times that: there is hardly any glass like it (measured against jewellery from the same depth, testecon.js perGlass)
export const rareK = v => Math.pow(v, .45) * Math.exp(Math.min(2.05, 2.87 * Math.max(0, v - 1.85)));
// What is left of white light behind d of this glass
export const shine = (a, d = 1) => a.map(v => Math.exp(-v * d));
export function hsl(c) { const mx = Math.max(...c), mn = Math.min(...c), d = mx - mn, l = (mx + mn) / 2; let h = 0; if (d > 1e-4) { h = mx === c[0] ? ((c[1] - c[2]) / d) % 6 : mx === c[1] ? (c[2] - c[0]) / d + 2 : (c[0] - c[1]) / d + 4; h = (h * 60 + 360) % 360; } return [h, mx > 0 ? d / mx : 0, l, mx]; }
// The family that people ask for: 'something blue'
export const HUES = { clear: 'clear', white: 'white', grey: 'grey', black: 'almost black', brown: 'brown', red: 'red', pink: 'pink', orange: 'amber', yellow: 'yellow', green: 'green', turquoise: 'turquoise', blue: 'blue', violet: 'violet' };
export function hue(a, o = 0) {
  const [h, s, , v] = hsl(shine(a, .9)); if (v < .16) return 'black'; if (s < .20) return o > .55 ? 'white' : v > .72 ? 'clear' : 'grey'; if (h < 14 || h >= 338) return s < .62 && v > .55 ? 'pink' : 'red'; if (h < 42) return v < .50 || s < .5 ? 'brown' : 'orange'; if (h < 68) return v < .42 ? 'brown' : 'yellow'; if (h < 155) return 'green'; if (h < 198) return 'turquoise'; if (h < 250) return 'blue'; return h < 300 ? 'violet' : 'pink';
}
// A plain name for it, as long as nobody has thought of a better one
export function plainName(q) { const [, s, , v] = hsl(shine(q.a, .9)), n = HUES[q.h]; if (q.h === 'clear') return 'Clear'; if (q.h === 'white') return 'Milk white'; if (q.h === 'black') return 'Almost black'; if (q.h === 'grey') return v < .4 ? 'Dark smoke' : 'Smoke grey'; const t = q.o > .5 ? 'Milky ' : v < .34 ? 'Dark ' : s > .80 && v < .78 ? 'Deep ' : s < .42 ? 'Pale ' : ''; return t ? t + n : n[0].toUpperCase() + n.slice(1); }
// The colour of a thread or a splinter of it, lying on another glass
export const skin = q => { const c = shine(q.a, .98); return c.map(v => Math.pow(lerp(v, .55 + .45 * v, (q.o || 0) * .8), 1) * .92); };
export const css = c => `rgb(${c.map(v => Math.round(255 * Math.pow(clamp(v), 1 / 2.2))).join()})`;
// For a small patch in a list: how it looks when the light comes through
export const patch = (q, d = 1) => css(shine(q.a, d).map(v => lerp(v, .9 * v + .06, q.o || 0)));
