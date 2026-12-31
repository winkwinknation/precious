// Small iron goods, for everybody who learns the forge: nails, hooks, horseshoes, hinges. Nothing that anybody has to be afraid of, and people at the stall buy it.
// Most of them are one bar that is drawn out and then bent. Such a pattern is a list of pieces: l how long, a how far it turns, i which bend it belongs to. F9(u, v, B) is the bar with every bend done as far as B says (0 to 1).
import { THREE, PI, TAU, lerp, smooth, clamp } from './core.js';
import { DESIGNS, m2 } from './designs.js';
import { alloy } from './metal.js';
import { loft, tone, parts, sheet, blade } from './arms.js';
import { merge, ball, hoop, tube } from './shapes.js';
import { mat } from './tex.js';
import { S } from './state.js';

const UP = new THREE.Quaternion(), nail = (x, y, z, r = .06, s = [1, 1, .6]) => ball(x, y, z, r, 12, s), sq = (c, p) => Math.sign(c) * Math.pow(Math.abs(c), p);
// n: half as thick as it is in the direction in which it bends, h: the same the other way, both along the bar (t 0 to 1). r: how round the corners are
function bar(segs, n, h, o = {}) {
  const L = segs.reduce((a, q) => a + q.l, 0), M = 120, bends = 1 + Math.max(-1, ...segs.map(q => q.i ?? -1)), memo = {}, one = Array(bends).fill(1), none = Array(bends).fill(0);
  const line = B => { const key = B.map(b => b.toFixed(3)).join(); if (memo.k === key) return memo.v; const P = []; let x = 0, y = 0, a = 0, s = 0, k = 0, in0 = 0; for (let i = 0; i <= M; i++) { P.push([x, y, a]); const d = L / M; s += d; while (k < segs.length - 1 && s - in0 > segs[k].l) in0 += segs[k++].l; const q = segs[k], t = (s - in0) / q.l, w = q.e ? q.e(clamp(t)) : 1; a += q.a ? q.a * (q.i === undefined ? 1 : B[q.i]) * w * d / q.l : 0; x += Math.sin(a) * d; y += Math.cos(a) * d; } memo.k = key; return memo.v = P; };
  const at = (u, B) => { const P = line(B), f = clamp(u) * M, i = Math.min(M - 1, Math.floor(f)), t = f - i, p = P[i], q = P[i + 1]; return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; }, mid = B => { let a = 9, b = -9, c = 9, d = -9; for (const p of line(B)) { a = Math.min(a, p[0]); b = Math.max(b, p[0]); c = Math.min(c, p[1]); d = Math.max(d, p[1]); } return [(a + b) / 2, (c + d) / 2]; }, pw = o.r || .45;
  const F9 = (u, v, B = one) => { const [x, y, a] = at(u, B), g = v * TAU, e = u < .004 || u > .996 ? .3 : 1, p = n(u) * sq(Math.cos(g), pw) * e, z = h(u) * sq(Math.sin(g), pw) * e; return [x + Math.cos(a) * p, y - Math.sin(a) * p, z]; };
  const q = Math.sqrt(segs.reduce((a, s) => a + s.l, 0) ? [...Array(20)].reduce((a, _, i) => a + n((i + .5) / 20) * h((i + .5) / 20), 0) / 20 / .62 : .01), R = (u, v) => { const g = v * TAU; return [q * sq(Math.cos(g), .5), L * .19 + L * .62 * u, q * sq(Math.sin(g), .5)]; };
  const c1 = mid(one), t9 = o.turn ? -1 : 1; return { L, bends, F9, mid, on: (u, dn = 0, dz = 0) => { const [x, y, a] = at(u, one); return [(x + Math.cos(a) * dn - c1[0]) * t9, (y - Math.sin(a) * dn - c1[1]) * t9, dz]; }, W: { F: (u, v) => F9(u, v, none), R, nu: o.nu || 90, nv: 24, len: L }, body: () => loft((u, v) => { const p = F9(u, v); return [(p[0] - c1[0]) * t9, (p[1] - c1[1]) * t9, p[2]]; }, o.nu || 130, 28) };
}
const hole = (p, r = .07, z = .02) => ball(p[0], p[1], p[2] + z, r, 14, [1, 1, .22]), P2 = {}, made = (d, f) => P2[d] ||= f();
const HOOK = () => made('hook', () => bar([{ l: 1.7, a: 0 }, { l: .3, a: -.25, i: 0 }, { l: 2.1, a: PI * 1.12, i: 0 }, { l: .5, a: -1.2, i: 1 }], u => lerp(.075, .115, smooth(.3, .42, u)) * (1 - .62 * smooth(.72, 1, u)), u => lerp(.36, .12, smooth(.26, .4, u)) * (1 - .55 * smooth(.72, 1, u)) * (1 - .35 * smooth(.05, 0, u)), { turn: 1 }));
const SHOE = () => made('shoe', () => bar([{ l: 1.0, a: .22, i: 0 }, { l: 2.05, a: PI * .46, i: 0 }, { l: 2.05, a: PI * .46, i: 1 }, { l: 1.0, a: .22, i: 1 }], u => .33 - .07 * Math.pow(Math.abs(u * 2 - 1), 3), () => .105, { r: .38 }));
const HINGE = () => made('hinge', () => bar([{ l: 4.5, a: 0 }, { l: 1.35, a: PI * 1.9, i: 0 }], () => .06, u => .16 + .3 * smooth(0, .74, u), { r: .4 }));
const BRACK = () => made('brack', () => bar([{ l: 2.5, a: 0 }, { l: .34, a: PI / 2, i: 0 }, { l: 1.9, a: 0 }, { l: 2.3, a: PI * 1.7, i: 1, e: t => .45 + 1.1 * t }], () => .07, u => .2 - .06 * smooth(.7, 1, u), { r: .4 }));
const POKER = () => made('poker', () => bar([{ l: .45, a: 0 }, { l: .4, a: -.95, i: 0 }, { l: 4.4, a: .0 }, { l: .25, a: -.9, i: 1 }, { l: 1.9, a: PI * 1.86, i: 1 }], u => .1 * (1 - .8 * smooth(.1, 0, u)), u => .1 * (1 - .8 * smooth(.1, 0, u)), { r: .8 }));
// one nail, and a fan of seven of them
const pin = (cx, cy, a, k = 1) => { const c = Math.cos(a), s = Math.sin(a); return loft((u, v) => { const g = v * TAU, w = .085 * (1 - .93 * u) * k, X = w * sq(Math.cos(g), .45), Z = w * sq(Math.sin(g), .45), y = 1.25 - 2.6 * u; return [cx + X * c + y * s, cy + y * c - X * s, Z]; }, 20, 16); }, FAN = [...Array(7)].map((_, i) => [(i - 3) * .52, -Math.abs(i - 3) * .1, (i - 3) * .11]);
export const IRON = {
  iwnails: { name: 'Handful of nails', rank: 0, mass: 40, base: 12, fitN: 'Heads', blurb: 'Seven long nails with square shanks and proper heads. They hold for a hundred years, and everybody always needs some.', make() { const nk = made('nail1', () => bar([{ l: 4.4, a: 0 }], u => .15 * (1 - .8 * u), u => .15 * (1 - .8 * u), { r: .45 })); return { W: nk.W, parts: FAN.map(([x, y, a]) => pin(x, y, a)), joints: FAN.map(([x, y, a]) => [x + Math.sin(a) * 1.28, y + Math.cos(a) * 1.28, .08]), trim: FAN.map(([x, y, a]) => ball(x + Math.sin(a) * 1.27, y + Math.cos(a) * 1.27, 0, .17, 8, [1, .45, 1])) }; } },
  iwhook: { name: 'Wall hook', rank: 0, mass: 45, base: 13, bar: HOOK, blurb: 'For coats, for lanterns, for a ham. A flat plate with two holes, and a bend that nothing slips off.', make() { const B = HOOK(); return { W: B.W, parts: [B.body()], joints: [], dark: [.08, .23].map(u => ball(...B.on(u, -.05), .07, 14, [.45, 1, 1])) }; } },
  iwshoe: { name: 'Horseshoe', rank: 0, mass: 90, base: 16, bar: SHOE, blurb: 'Seven holes, two ends of the same length, and a curve that fits the hoof. The horse will tell you whether you’ve got it right.', make() { const B = SHOE(); return { W: B.W, parts: [B.body()], joints: [], dark: [.14, .25, .36, .64, .75, .86, .44].map(u => hole(B.on(u, 0, .085), .06, .012)) }; } },
  iwhinge: { name: 'Strap hinge', rank: 0, mass: 80, base: 19, bar: HINGE, fitN: 'Pin', blurb: 'A long strap with an eye at the end that turns round a pin. A good one makes no noise at all.', make() { const B = HINGE(), e = B.on(.99, 0), a = B.on(.88, 0), c = [(e[0] + a[0]) / 2, (e[1] + a[1]) / 2]; return { W: B.W, parts: [B.body()], joints: [[c[0], c[1], .55]], trim: [tube([[c[0], c[1], -.62], [c[0], c[1], .62]], .115, 6, 16), ball(c[0], c[1], .64, .16, 14, [1, 1, .6]), ball(c[0], c[1], -.64, .16, 14, [1, 1, .6])], dark: [.1, .3, .5].map(u => ball(...B.on(u, .055), .085, 14, [.28, 1, 1])) }; } },
  iwbrack: { name: 'Wall bracket', rank: 1, mass: 110, base: 46, bar: BRACK, blurb: 'It carries a shelf, and it ends in a curl. Nobody needs the curl, but everybody looks at it.', make() { const B = BRACK(); return { W: B.W, parts: [B.body()], joints: [], dark: [.08, .27].map(u => ball(...B.on(u, -.06), .07, 14, [.28, 1, 1])) }; } },
  iwpoker: { name: 'Poker', rank: 1, mass: 120, base: 52, bar: POKER, blurb: 'A straight bar with a hook at one end and a ring at the other. It hangs next to the stove and is always warm.', make() { const B = POKER(); return { W: B.W, parts: [B.body()], joints: [] }; } },
  iwknife: { name: 'Kitchen knife', rank: 1, mass: 90, base: 84, kind: 'Weapon', edge9: 1, hard9: 1, fitN: 'Handle', blurb: 'A broad blade with a curved edge, and a handle of oak. This one is for sale. It has to be hard, and it has to be sharp.', make: () => DESIGNS.kknife9.make() },
  iwpan: { name: 'Frying pan', rank: 2, mass: 200, base: 170, dish9: 1, fitN: 'Rivets', blurb: 'Hammered out of one round sheet, with a long handle that three rivets hold on.', make: () => DESIGNS.kpan9.make() },
};
const put = (g, geo, m) => { const e = new THREE.Mesh(geo, m); e.castShadow = e.receiveShadow = true; g.add(e); return e; }; let DK = null, OAK = null;
for (const d in IRON) {
  const D = IRON[d]; if (Object.hasOwn(DESIGNS, d)) console.error('Two patterns share the name', d);
  Object.assign(D, { id: d, iw: 1, kind: D.kind || 'Ironware', arms: 1, axis: 'p', R: 3, t: .3, ts: .5, cam: 12, blank: 'arms', plain: 1, tone, bends: D.bar ? D.bar().bends : 0,
    build: () => { const Q = parts(d); return { parts: Q.parts, slots: [], joints: Q.joints.map(p => ({ p })) }; },
    extra: (g, al, it) => { const Q = parts(d); if (Q.trim?.length) { Q.tm ||= merge(Q.trim); const e = put(g, Q.tm, it?.trim || D.kind === 'Weapon' || d === 'iwpan' ? m2(alloy(it?.trim || { cu: .7, zn: .3 })) : m2(tone(al))); e.userData.trim = 1; } if (Q.dark?.length) { Q.dm ||= merge(Q.dark); put(g, Q.dm, DK ||= new THREE.MeshStandardMaterial({ color: 0x0b0a09, roughness: .95 })).castShadow = false; } if (Q.wood) { Q.wm ||= merge(Q.wood); put(g, Q.wm, OAK ||= mat('oak', { vc: false, rep: [1.4, 1.4], color: 0x7a4a2c })); } } });
  Object.defineProperty(DESIGNS, d, { value: D, enumerable: false, configurable: true });
}
void hoop; void sheet; void blade; void nail; void UP;
// ---------- which of them you know ----------
export const isIron = d => !!IRON[d], BLADE = 12, count = () => Math.max(S.stat?.arms || 0, Object.keys(IRON).reduce((a, d) => a + (S.mk?.[d] || 0), 0)), NEED = [0, 4, 8], knows = () => (S.own.smithy || S.iw) ? Object.keys(IRON).filter(d => (S.iw || []).includes(d) || ((S.own.smithy || S.iw) && count() >= NEED[IRON[d].rank])) : [];
export const next = () => { const L = knows(), n = Object.keys(IRON).filter(d => !L.includes(d)); return n.length ? { d: n[0], left: Math.max(1, NEED[IRON[n[0]].rank] - count()) } : null; };
// What isn't done to a small piece isn't judged either
export const trimSc = it => { const D = IRON[it.design], n = parts(it.design).joints.length; if (!D.hard9) { delete it.sc.temper; if (!it.sc.polish) it.sc.polish = it.sc.grind; delete it.sc.grind; if (D.bends) it.sc.bend = it.sc.forge; } if (!n) delete it.sc.fit; delete it.sc.set; };
