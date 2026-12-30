// What the smithy and the clock bench can do for the kitchen and the farm: a knife, a pan, a ploughshare and the blade of a scythe from your own forge, and a timer with a bell from the clock bench.
// Nobody buys these. You keep the best one that you have made, and it stays in use for good. The better the work and the harder the metal, the more it helps.
// S.ft9: knife, pan, share, blade { q, c: the metal, d: the day }, timer: how well it was made, hi: Corwin has written about it
import { THREE, PI, TAU, lerp, smooth, clamp } from './core.js';
import { DESIGNS, m2 } from './designs.js';
import { alloy } from './metal.js';
import { sheet, loft, tone, parts, blade, hardness } from './arms.js';
import { merge, ball, hoop, tube, poly } from './shapes.js';
import { mat } from './tex.js';
import { S, changed } from './state.js';
import { el, btn, toast, close } from './ui.js';
import { gain, XP } from './skills.js';
import { extra as townExtra } from './townlife.js';
import { hooks as FH } from './farm.js';
import { extra as FB } from './farmbook.js';
import { aid } from './craft_cook.js';
import * as F from './food.js';
import * as Clk from './clockwork.js';
import * as P from './panels.js';

let G = null; const nail = (x, y, z, r = .06) => ball(x, y, z, r, 12, [1, 1, .6]), UP = new THREE.Quaternion(), mine = () => S.ft9 ||= {}, pct = q => Math.round(q * 100);
const flat = (out, F, nu, nv, len) => ({ F, R: (u, v) => { const a = u * TAU, r = out(a) * .9 * (1 - v); return [Math.cos(a) * r, Math.sin(a) * r, 0]; }, nu, nv, kind: 'sheet', closed: 1, len });
const round = (out, h) => (u, v) => { const a = u * TAU, k = Math.max(.0006, 1 - v), r = out(a) * k, x = Math.cos(a) * r, y = Math.sin(a) * r; return [x, y, h(x, y, k)]; };
// a wooden handle, oval, a little thicker in the middle
const wood = (y0, y1, w, t) => loft((u, v) => { const a = v * TAU, e = Math.sqrt(Math.max(.0001, Math.sin(PI * clamp(u, .001, .999)))) ** .35, k = e * (.86 + .22 * Math.sin(PI * u)); return [Math.cos(a) * w * k, lerp(y0, y1, u), Math.sin(a) * t * k]; }, 40, 24);

const A = {
  kknife9: { k: 'knife', name: 'Kitchen knife', kind: 'Weapon', edge9: 1, mass: 90, blurb: 'A broad blade with a curved edge, so that you can rock it on the board. It has to be sharp enough for a ripe tomato.', use: 'Cutting on the board is easier, and everything you cook tastes a little better.', make() {
    const W = blade({ L: 3.5, w: .40, t: .045, tip: .30, taper: .02, full: 0, one: 1, pt: .8, round: 2.1, y0: -.3 }), B = W.F; W.F = (u, v) => { const p = B(u, v); p[0] += -.40 + .09 * smooth(.55, 1, u) - B(u, .5)[0]; return p; }; /* the back is straight, and the edge comes up to meet it */ return { W, parts: [loft(W.F, 90, 32)], joints: [[0, -.42, .14], [0, -1.35, .14]], trim: [nail(0, -.66, .15, .055), nail(0, -1.02, .16, .055), nail(0, -1.38, .15, .055), nail(0, -.66, -.15, .055), nail(0, -1.02, -.16, .055), nail(0, -1.38, -.15, .055)], wood: [wood(-1.72, -.28, .25, .15)] };
  } },
  kpan9: { k: 'pan', name: 'Frying pan', kind: 'Part', mass: 260, blurb: 'Hammered out of one piece, so that the heat is the same everywhere. The handle stays cool, or almost.', use: 'Food browns more evenly in it, and your meals work for longer.', make() {
    const R = 1.75, F = round(() => R, (x, y, k) => -.06 + .62 * smooth(.76, 1, k)); return { W: flat(() => R, F, 90, 34, R * 2), parts: [sheet(F, 96, 40, .08, { closed: 1 }), tube([[0, -1.62, .42], [0, -2.0, .56], [0, -2.9, .66], [0, -4.2, .74]], .12, 30, 10), hoop(.2, .05, [0, -4.42, .75], UP, 26, 8)], joints: [[0, -1.6, .5], [.2, -1.6, .5], [-.2, -1.6, .5]], trim: [nail(-.17, -1.46, .36, .07), nail(.17, -1.46, .36, .07), nail(0, -1.36, .28, .07)] };
  } },
  fshare9: { k: 'share', farm: 1, name: 'Ploughshare', kind: 'Part', mass: 320, blurb: 'The piece of a plough that does the work: it cuts the ground from underneath and turns it over. It has to be hard at the point and tough behind it.', use: 'The plough stays on the string more easily, and everything grows a little better in ground that has been turned properly.', make() {
    const out = poly([[-1.75, -1.35], [.4, -1.3], [1.95, -.95], [1.7, -.3], [.5, .7], [-.3, 1.55], [-1.2, 1.75], [-1.7, .9]], .16), F = round(out, (x, y, k) => .1 + .42 * smooth(-.2, 1.5, y - x * .5) + .16 * (1 - k * k)); return { W: flat(out, F, 96, 34, 3.6), parts: [sheet(F, 110, 42, .13, { closed: 1 }), tube([[-1.25, -1.0, -.1], [-1.2, 0, -.12], [-1.05, 1.2, .1]], .13, 20, 10)], joints: [[-1.2, -.8, .3], [-1.15, .1, .35], [-1.0, 1.0, .5]], trim: [nail(-1.2, -.85, .28, .12), nail(-1.18, .05, .34, .12), nail(-1.02, .95, .56, .12)] };
  } },
  fblade9: { k: 'blade', farm: 1, name: 'Scythe blade', kind: 'Weapon', edge9: 1, mass: 150, blurb: 'As long as your arm and as thin as a coin, with a rib along the back so that it doesn’t bend. The sound tells you whether it’s any good.', use: 'You cut a wider strip with every swing, and the hay falls so cleanly that the animals leave none of it.', make() {
    const W = blade({ L: 5.8, w: .30, t: .035, tip: .55, taper: .1, full: 0, one: 1, bend: 1.45, y0: -2.8, pt: .8, round: 1.7 }); return { W, parts: [loft(W.F, 120, 32)], joints: [[-.1, -2.75, .12], [-.2, -3.2, .12]], trim: [tube([[-.2, -2.6, 0], [-.24, -3.1, .02], [-.5, -3.45, .05]], .09, 16, 10), nail(-.5, -3.45, .08, .1)] };
  } },
};
const WOOD = () => mat('oak', { vc: false, rep: [1.4, 1.4], color: 0x7a4a2c }), put = (g, geo, m) => { const e = new THREE.Mesh(geo, m); e.castShadow = e.receiveShadow = true; g.add(e); return e; };
for (const d in A) { const D = A[d]; if (Object.hasOwn(DESIGNS, d)) console.error('Two patterns share the name', d); Object.assign(D, { id: d, part: 1, tool9: 1, arms: 1, base: 600, axis: 'p', R: 3, t: .3, ts: .5, cam: 12, blank: 'arms', plain: 1, build: () => { const Q = parts(d); return { parts: Q.parts, slots: [], joints: Q.joints.map(p => ({ p })) }; }, tone, extra: (g, al, it) => { const Q = parts(d); Q.tm ||= merge(Q.trim); const e = put(g, Q.tm, m2(alloy(it?.trim || { cu: .7, zn: .3 }))); e.userData.trim = 1; if (Q.wood) { Q.wm ||= merge(Q.wood); put(g, Q.wm, WOOD()); } } }); Object.defineProperty(DESIGNS, d, { value: D, enumerable: false, configurable: true }); }

// ---------- what they do ----------
const cook9 = () => (S.ck?.n || 0) >= 8, farm9 = () => !!S.fm?.own, OK = d => A[d].farm ? farm9() : cook9();
export const str = k => { const e = S?.ft9?.[k]; return e ? clamp(e.q * (.75 + .25 * hardness(e.c)), 0, 1.35) : 0; };
const MT = new Map(), look = k => { const e = S?.ft9?.[k]; if (!e) return null; const al = tone(alloy(e.c)); if (!MT.has(al.key)) MT.set(al.key, m2(al)); return MT.get(al.key); };
FH.tool = str; FH.mat = look; aid.tool = str; aid.mat = look; aid.timer = at => at === 'camp' || at === 'fire' ? 0 : S?.ft9?.timer || 0;
FH.cheap = k => (k === 'plough' && str('share') || k === 'scythe' && str('blade')) ? .25 : 1;
FB.note = (k, l) => !l && FH.cheap(k) < 1 ? k === 'plough' ? ' The share is from your own forge, so only the frame has to be paid for.' : ' The blade is from your own forge, so only the handle has to be paid for.' : '';
townExtra.push(['Tools that you made yourself', { gives: () => S?.ft9 ? [['taste', 1.2 * str('knife')], ['feast', 1.2 * str('pan')], ['green', 1.2 * str('share')], ['herd', 1.2 * str('blade')], ['fresh', 1.2 * (S.ft9.timer || 0)]].filter(q => q[1] > 0) : [] }]);

// ---------- the smithy asks these ----------
export const irons = () => Object.keys(A).filter(OK);
export const line = d => { const e = S.ft9?.[A[d].k]; return `${A[d].mass} g. ${e ? `Yours was judged ${pct(e.q)}` : 'You’re still using a bought one'}`; };
export const text = d => { const D = A[d], e = S.ft9?.[D.k]; return [['For', D.farm ? 'your farm' : 'your kitchen'], ['You have', e ? `one judged ${pct(e.q)}, made of ${alloy(e.c).name.toLowerCase()}` : 'a bought one'], [0, D.use + ' The better the work and the harder the metal, the more it helps.'], [0, 'Nobody would buy this from you. You always keep the best one.']]; };
const WHO = { knife: 'Dorcas', pan: 'Roz', share: 'Posy', blade: 'Posy' }, worth = (q, c) => q * (.75 + .25 * hardness(c));
export const forged = it => { const D = A[it.design], e = S.ft9?.[D.k]; return e && worth(it.q, it.comp) <= worth(e.q, e.c) ? `It was judged ${pct(it.q)}. The one that you have is better, so ${WHO[D.k]} is getting this one.` : `It was judged ${pct(it.q)}, and it’s already in use. ${D.use}`; };
export function add(it) { const D = A[it.design], f = mine(), e = f[D.k]; if (e && worth(it.q, it.comp) <= worth(e.q, e.c)) { S.rep.renown += 1; return toast(`You gave the ${D.name.toLowerCase()} to ${WHO[D.k]}, who was very pleased.`, 'good', 6000); } f[D.k] = { q: it.q, c: { ...it.comp }, d: S.day }; changed('own'); }

// ---------- the clock bench ----------
const BRASS = 2;
export function clock() {
  if (!cook9() || (S.ft9?.timer || 0) > .9) return []; const c = Clk.clk(), old = S.ft9?.timer; return [P.row(old ? 'A better kitchen timer' : 'A kitchen timer', `For your own kitchens. It rings a bell when something in the pan, the pot or the oven is ready.${old ? ` Yours was judged ${pct(old)}.` : ''} Takes ${BRASS} sheets of brass, you have ${c.br.n}.`, null, btn('Make it', () => { if (c.br.n < BRASS) return toast(`You need ${BRASS} sheets of brass for this. You have ${c.br.n}.`, 'bad'); close(true); G.craft('house', { T: { design: 'greatwheels', steps: ['wheels', 'turn', 'polish'], count: 2, names: { wheels: 'Cut the wheels', turn: 'Turn the hammer for the bell' }, name: 'Kitchen timer' }, done: q => { c.br.n -= BRASS; const f = mine(), b = q > (f.timer || 0); if (b) f.timer = q; gain(XP.rank * .3); changed('own'); toast(b ? `The timer was judged ${pct(q)}. From now on it stands on your stove, wherever you cook.` : `The timer was judged ${pct(q)}. The old one is better, so this one is going to Roz.`, 'good', 6500); } }); }, { pri: 1 }))];
}
export function morning(L) { if (!S.ft9?.hi && cook9() && S.arms?.length) { mine().hi = 1; L.push('Corwin Ashe has pushed a note under your door: “Somebody who has a forge of their own shouldn’t cook with a bought knife. Or a bought pan. Look at the pattern book in the smithy, I’ve put a few pages in.”'); } }
export function bind(g) { G = g; G.tools9 = { irons, line, text, forged, add, clock }; }
void F; void el;
