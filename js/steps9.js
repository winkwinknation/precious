// How a home of its own shape (abode.js) grows: in six steps, each with its own name in every house.
// HOMES9[k].steps = [{ id, n: name, d: what you get, look: what you see before it is there, at: [x, y, z], need: { n: how many, one, many, have(), take(n), how }, jobs: [{ at: [x, y, z, ry], kind, t: what you do, n: how often }], done: a line }]
// You do it yourself for half the price: a few places in the house where something has to be done, a few minutes in all. Or Gideon Plumb's people do it overnight (growth.js).
// S.hs[k].st = { id: the day it was finished }, S.hs[k].on = { id, j: [how far every job is] }: what you are doing yourself at the moment.
// The older games know only r (a bedroom and a storeroom) and y (the yard). Both stay, because the stories ask for them: the second step sets r, the fourth sets y.
import { THREE, RNG, PI, TAU } from './core.js';
import { S, changed } from './state.js';
import { Builder } from './world.js';
import { HOMES9, here9 } from './abode.js';
import { home } from './dwell.js';
import { inside, W2, rod, mul, lathe } from './indoors.js';
import { dial } from './clockroom.js';
import * as Room from './room.js';
import { el, btn, toast, close, fmt } from './ui.js';
import * as P from './panels.js';
import * as Follow from './follow.js';
import { sfx } from './audio.js';

export const PRICE = [260, 260, 230, 230, 600, 900]; // the first two and the next two cost what a bedroom and a yard have always cost
let G = null, after = () => { }; export const bind = (g, f) => { G = g; after = f; };
const rec = k => (S.hs ||= {})[k] ||= {}, list = k => HOMES9[k]?.steps || [], idx = (k, id) => list(k).findIndex(q => q.id === id);
export const step = (k, id) => list(k).find(q => q.id === id);
export const did = (k, id) => { const q = S.hs?.[k], i = idx(k, id); return !!q && (!!q.st?.[id] || !!q.r && i < 2 && i >= 0 || !!q.y && i < 4 && i >= 0); };
export const next = k => list(k).find(q => !did(k, q.id)) || null;
export const count = k => list(k).filter(q => did(k, q.id)).length;
export const price = (k, id, own) => { const c = PRICE[idx(k, id)] ?? 300; return own ? Math.round(c / 20) * 10 : c; };
export const nights = (k, id) => idx(k, id) > 3 ? 2 : 1;
const busy = k => (S.hso || []).find(o => o.k === k && /^s:/.test(o.id));
export const doing = k => S.hs?.[k]?.on || null;

// It's finished, whoever did it
export function finish(k, id) { const q = rec(k), i = idx(k, id); if (q.r && !q.st) q.st = Object.fromEntries(list(k).slice(0, q.y ? 4 : 2).map(e => [e.id, q.r])); (q.st ||= {})[id] = S.day; q.on = null; if (i === 1) after(k, 'r'); if (i === 3) after(k, 'y'); step(k, id)?.gain?.(); }

// Where the cross of a job is on the floor
const spotOf = j => { const c = j.cross || [0, .012, .72], a = j.at[3] || 0; return [j.at[0] + c[0] * Math.cos(a) + c[2] * Math.sin(a), j.at[1] + c[1], j.at[2] - c[0] * Math.sin(a) + c[2] * Math.cos(a)]; };
// For the list of quests: what you're doing to the house at the moment
export const active = () => { const k = home(), ok9 = k && here9(k) && !busy(k), on = ok9 ? doing(k) : null, q = ok9 && next(k); if (!q) return []; if (!on || on.id !== q.id) { const N = q.need, h = N ? N.have() : 0; return [{ id: 'step9', t: q.n, s: `This is the next thing you can do to your home. ${!N ? '' : h >= N.n ? `You have ${things(N.n, N)} for it. ` : `For this you need ${things(N.n, N)}, and you have ${h}. ${N.how} `}${!N || h >= N.n ? 'You can begin it at home.' : ''}`.trim(), at: 'home' }]; } const n = {}; q.jobs.forEach((j, i) => { if ((on.j[i] || 0) < j.n) n[j.t] = (n[j.t] || 0) + 1; }); const L = Object.entries(n).map(([t, c]) => t[0].toLowerCase() + t.slice(1) + (c > 1 ? ` (${c} times)` : '')); return L.length ? [{ id: 'step9', t: q.n, s: `At home you still have to: ${L.join(', ')}. There’s a chalk cross wherever something has to be done.`, at: 'home' }] : []; };

// For the compass at home: what's still to do, the nearest first. Or the place where the next step begins
export const marks = p => {
  const k = home(), q = here9(k) && !busy(k) && next(k), on = doing(k); if (!q) return []; const say = (t, y) => (t.length > 30 ? 'The next cross' : t) + (y - p.y > 1.3 ? ', further up' : y - p.y < -1.3 ? ', further down' : '');
  if (!on || on.id !== q.id) { const [x, y, z] = q.at, N = q.need; return [{ x, y: y - 1.2, z, t: say(q.n, y - 1.2), miss: !!N && N.have() < N.n }]; }
  return q.jobs.filter((j, i) => (on.j[i] || 0) < j.n).map(j => { const [x, y, z] = spotOf(j); return { x, y, z, t: say(j.t, y), d: Math.hypot(x - p.x, z - p.z) + Math.abs(y - p.y) * 3 }; }).sort((a, b) => a.d - b.d);
};
const follow = (q, t) => btn('Follow', () => { Follow.pick({ src: 'step', id: 'step9', t: q.n, at: 'home' }); G.hud?.(); close(true); toast(t, '', 6000); });
// In words: where in the house that is. In the lantern house you live at the top, and everything else is further down
const LV9 = { delve: y => y > 5.5 ? 'In your round room' : y > 3.2 ? 'Down the shaft, at the first arch' : y > 1 ? 'Down the shaft, at the second arch' : 'Right at the bottom of the shaft', clock: y => y > 4.7 ? 'Under the roof' : y > 1.7 ? 'Up the stairs, over the workshop' : 'On the ground floor' };
const where9 = (k, y) => LV9[k]?.(y) || (y > 1.7 ? 'Up the stairs' : 'On the ground floor');

// ---------- what you read about it ----------
const things = (n, q) => `${n} ${n === 1 ? q.one : q.many}`;
export function sheet(k = home()) {
  const q = next(k), o = busy(k), on = doing(k); if (!q) return;
  if (o) return P.note(q.n, [`Gideon’s people are working on it. They’ll be finished ${o.day - S.day <= 1 ? 'tomorrow morning' : 'the morning after next'}.`]);
  if (on) { // every job with where it is, what's left to do first
    const L = q.jobs.map((j, i) => ({ t: j.t, y: spotOf(j)[1], n: j.n, d: on.j[i] || 0 })), left = L.filter(j => j.d < j.n), fl = y => where9(k, y), many = k === 'delve' || new Set(L.map(j => fl(j.y))).size > 1;
    return P.sheet(q.n, left.length === 1 ? 'One thing left to do' : `${left.length} things left to do`, () => [el('p', '', 'There’s a chalk cross on everything that still has to be done.'), P.rows(...left.map(j => P.row(j.t, [many || fl(j.y) !== 'On the ground floor' ? fl(j.y) + '.' : '', j.d ? `You’ve done ${j.d} of ${j.n}.` : ''].filter(Boolean).join(' '), null, el('span', 'has', 'To do'))), ...L.filter(j => j.d >= j.n).map(j => P.row(j.t, '', null, el('span', 'has', 'Done')))), el('div', 'acts', btn('Close', () => close(), { pri: 1 }), follow(q, 'The compass leads you to the nearest chalk cross.'))], { size: 'mid' });
  }
  const c = price(k, q.id, 1), full = price(k, q.id), N = q.need, h = N ? N.have() : 0, ok = !N || h >= N.n;
  P.sheet(q.n, `Step ${count(k) + 1} of ${list(k).length}`, () => [el('p', '', q.d), N ? el('p', 'note', ok ? `You have what you need for it: ${things(N.n, N)}.` : `For this you need ${things(N.n, N)}, and you have ${h}. ${N.how}`) : null, N?.pick ? el('div', 'acts', ...N.pick().map(w => btn(w.n, () => { w.set(); close(true); sheet(k); }, { pri: w.on }))) : null, N?.say ? el('p', 'note', N.say()) : null,
    P.rows(P.row('Do it yourself', `A few minutes of work${N ? `, ${things(N.n, N)}` : ''}, and ${fmt(c)} crowns for everything else.`, null, ok ? P.buy(c, () => { N?.take?.(N.n); rec(k).on = { id: q.id, j: q.jobs.map(() => 0) }; close(true); changed('own'); G.rebuild(); toast('There’s a chalk cross on everything that has to be done.', 'good', 6000); G.save(); }, { t: `Begin, ${fmt(c)}` }) : el('span', 'has', 'Not yet')),
      P.row('Have it done', `Gideon Plumb’s people bring everything and do it overnight, for ${fmt(full)} crowns. His office is on the Overlook.`, null, btn('Show me the way', () => { close(true); G.lead9?.(); }))),
    el('div', 'acts', btn('Later', () => close()), follow(q, 'It’s at the top right of the screen now, and the compass leads you to it.'))], { size: 'mid' });
}

// ---------- doing it yourself ----------
const ST = [.62, .60, .56], WD = [.62, .47, .33], IR = [.42, .42, .45];
// What a job looks like after p of n strokes. b: a builder that stands at its place
// A piece of broken stone: a ball that a few straight cuts have gone through
const CH = []; function chunk(i) { return CH[i %= 7] ||= (() => { const r = RNG(40 + i * 9), g = new THREE.IcosahedronGeometry(1, 3), P = g.attributes.position, v = new THREE.Vector3(), L = [...Array(8)].map(() => { const z = r() * 2 - 1, a = r() * TAU, q = Math.sqrt(1 - z * z); return [new THREE.Vector3(q * Math.cos(a), z, q * Math.sin(a)), .42 + r() * .34]; }); for (let k = 0; k < P.count; k++) { v.fromBufferAttribute(P, k); for (let t = 0; t < 2; t++) for (const [m, d] of L) { const e = v.dot(m) - d; if (e > 0) v.addScaledVector(m, -e); } P.setXYZ(k, v.x * 1.25, v.y * .95, v.z * 1.1); } g.computeVertexNormals(); return g; })(); }
export const LOOKS = {
  rubble(b, p, n, r) { const N = Math.round(17 * (1 - p / n)), M = Math.round(26 * (1 - p / n * .7)); for (let i = 0; i < N; i++) { const a = i * 2.4, d = .06 + .40 * Math.sqrt(i / 17), s = (.085 + r() * .085) * (i < 6 ? 1.15 : 1); b.geo('stone', chunk(i), Math.cos(a) * d, s * .55 + Math.max(0, .24 - d * .62) * (i % 3 ? 1 : .35), Math.sin(a) * d, { ry: r() * 6, rx: r() * 3, rz: r() * 3, s, c: mul(ST, .70 + r() * .42) }); } for (let i = 0; i < M; i++) { const a = r() * TAU, d = .25 + r() * .42, s = .012 + r() * .028; b.geo('stone', chunk(i + 3), Math.cos(a) * d, s * .5, Math.sin(a) * d, { ry: r() * 6, rx: r() * 3, s, c: mul(ST, .65 + r() * .45) }); } },
  litter(b, p, n, r) { const N = Math.round(22 * (1 - p / n)); for (let i = 0; i < N; i++) W2(b, 'wood', .04 + r() * .22, .012, .02 + r() * .05, (r() - .5) * 1.1, .012 + r() * .03, (r() - .5) * .9, { ry: r() * 6, rz: (r() - .5) * .2, c: mul([.74, .64, .46], .6 + r() * .6) }); },
  stones(b, p, n) { for (let i = 0; i < n; i++) W2(b, 'stone', .46, .17, .30, i < p ? 0 : .60 + (i % 2) * .05, i < p ? .09 + i * .175 : .09 + (i - p) * .175, i < p ? 0 : .22, { ry: i < p ? 0 : .12 * (i % 3 - 1), c: mul(ST, .9 + .06 * (i % 3)), r: .02 }); },
  planks(b, p, n) { for (let i = 0; i < n; i++) i < p ? W2(b, 'wood', .92 / n - .01, .035, .8, -.46 + (i + .5) * .92 / n, .03, 0, { c: mul(WD, .9 + .06 * (i % 3)), r: .005 }) : W2(b, 'wood', .8, .035, .14, .1, .03 + (i - p) * .037, .62, { ry: .08 * (i % 2), c: mul(WD, .9 + .06 * (i % 3)), r: .005 }); },
  lantern(b, p, n) { if (p > 0) rod(b, 'iron', [[0, 0, 0], [0, .02, .16], [0, -.03, .22]], .010, { c: IR }); if (p > 1 || p >= n) Room.lantern(b, 0, -.40, .22, -.04); else b.geo('iron', new THREE.TorusGeometry(.03, .006, 6, 18), 0, -.02, .05, { c: IR }); },
  hang(b, p, n) { const a = p / n; rod(b, 'iron', [[-.42, 0, 0], [-.42, 1.9, 0]], .012, { c: IR }); W2(b, 'oak', .84, 1.9 * Math.max(.05, a), .05, 0, .95 * Math.max(.05, a), .02, { c: mul(WD, .8), r: .01 }); if (a >= 1) for (const y of [.35, 1.55]) W2(b, 'iron', .56, .05, .012, -.12, y, .052, { c: IR }); },
  pipe(b, p, n) { for (let i = 0; i < p; i++) b.geo('copper', new THREE.CylinderGeometry(.045, .045, .34, 18), -.5 + i * .34, .12, 0, { rz: PI / 2, c: [.95, .6, .42] }); for (let i = p; i < n; i++) b.geo('copper', new THREE.CylinderGeometry(.045, .045, .34, 18), .1, .05 + (i - p) * .02, .35 + (i - p) * .10, { rz: PI / 2, ry: .1 * i, c: [.8, .52, .38] }); },
  clocks(b, p, n, r) { // cases, dials, wheels and pendulums, all mixed up
    const N = Math.round(11 * (1 - p / n)), C = [[.50, .32, .21], [.30, .20, .15], [.66, .46, .30], [.16, .22, .20], [.56, .20, .14]]; for (let i = 0; i < N; i++) {
      const a = i * 2.4 + r() * .4, d = .10 + .135 * Math.sqrt(i), y = i < 7 ? 0 : .15, c = mul(C[Math.floor(r() * 5)], .85 + r() * .3), k = (i * 3 + Math.floor(r() * 2)) % 5, x = Math.cos(a) * d, z = Math.sin(a) * d, ry = r() * 6;
      if (k < 2) { const R = .11 + r() * .06; inside(b, x, y + R * (k ? .30 : .92), z, ry, () => inside(b, 0, 0, 0, 0, () => { const M = b.m.clone(); b.m = M.clone().multiply(new THREE.Matrix4().makeRotationX(k ? -PI / 2 + (r() - .5) * .5 : -.30 - r() * .25)).multiply(new THREE.Matrix4().makeRotationZ(r() * 6)); b.geo('oak', lathe([[0, -.03], [R * 1.1, -.03], [R * 1.22, -.01], [R * 1.20, .025], [R * 1.02, .035], [R, .02]], 30), 0, 0, 0, { rx: PI / 2, c }); dial(b, 0, 0, .022, R * .98, r() * 12); b.m = M; })); }
      else if (k < 4) { const h = .22 + r() * .12, w = .17 + r() * .06; inside(b, x, y, z, ry, () => { const t = r() < .3; const M = b.m.clone(); if (t) b.m = M.clone().multiply(new THREE.Matrix4().makeTranslation(0, .075, 0)).multiply(new THREE.Matrix4().makeRotationX(-PI / 2)); W2(b, 'oak', w * 1.2, .03, .15, 0, .015, 0, { c: mul(c, .8), r: .006 }); W2(b, 'oak', w, h, .12, 0, h / 2 + .02, 0, { c, r: .012 }); if (k === 2) b.geo('oak', new THREE.CylinderGeometry(w / 2, w / 2, .12, 26, 1, false, 0, PI), 0, h + .02, 0, { rx: -PI / 2, ry: 0, rz: PI / 2, c }); else W2(b, 'oak', w * 1.16, .03, .145, 0, h + .03, 0, { c: mul(c, .85), r: .008 }); dial(b, 0, h * .66, .064, w * .38, r() * 12); b.m = M; }); }
      else { b.geo('brass', new THREE.TorusGeometry(.07 + r() * .05, .010, 6, 30), x, y + .02 + r() * .1, z, { rx: PI / 2 + (r() - .5) * .9, c: [.80, .62, .34] }); rod(b, 'brass', [[x - .12, y + .02, z], [x + .16, y + .05, z + .08]], .005, { c: [.8, .6, .34], n: 1, k: 6 }); b.geo('brass', new THREE.SphereGeometry(.032, 14, 10), x + .17, y + .05, z + .085, { s: [1, 1, .4], c: [.85, .66, .36] }); }
    }
  },
  gears(b, p, n) { for (let i = 0; i < n; i++) { const on = i < p, R = [.24, .15, .19, .11][i % 4], x = on ? [-.10, .26, .02, -.33][i % 4] : .55, y = on ? [.55, .72, .95, .84][i % 4] : .04 + (i - p) * .03; b.geo('brass', new THREE.TorusGeometry(R, .018, 6, 44), x, y, on ? .05 : .3, { rx: on ? 0 : PI / 2, c: [.92, .72, .38] }); for (let k = 0; k < 5; k++) rod(b, 'brass', on ? [[x, y, .05], [x + Math.cos(k * TAU / 5) * R, y + Math.sin(k * TAU / 5) * R, .05]] : [[x, y, .3], [x + Math.cos(k * TAU / 5) * R, y, .3 + Math.sin(k * TAU / 5) * R]], .008, { c: [.9, .7, .36], n: 1, k: 6 }); } },
  glass(b, p, n) { for (let i = 0; i < n; i++) { const on = i < p; W2(b, 'glass', .30, .42, .008, on ? -.33 + (i % 3) * .33 : .72, on ? .35 + Math.floor(i / 3) * .46 : .23, on ? .02 : .10 + (i - p) * .03, { rx: on ? 0 : -.2, c: [.92, .96, .98] }); if (on) for (const s of [-1, 1]) W2(b, 'lead' in b ? 'lead' : 'iron', .012, .44, .016, -.33 + (i % 3) * .33 + s * .16, .35 + Math.floor(i / 3) * .46, .02, { c: [.45, .45, .47] }); } },
};
export const SND = { rubble: ['rubble', 'dig'], litter: ['leaf', 'swish'], stones: ['stone', 'thud'], planks: ['hammer', 'knock'], lantern: ['clank', 'ignite'], hang: ['creak', 'thud'], pipe: ['clank', 'hammer'], clocks: ['clank', 'set'], gears: ['tick', 'clink'], glass: ['glint', 'set'], shards: ['swish', 'glint'], jars: ['glint', 'set'], bars: ['hammer', 'clank'], plates: ['clank', 'hammer'], buckets: ['drip', 'swish'] };
const DUST = { rubble: 26, litter: 18, stones: 14, planks: 10, hang: 8, clocks: 12 };
function draw(I, i) {
  const L = I.jobs9, J = L[i], on = doing(I.k); if (J.g) { I.scene.remove(J.g); J.g.traverse(o => { if (o.isMesh && !o.userData.keep && !o.geometry.userData.keep) o.geometry.dispose(); }); } const p = on?.j[i] || 0, b = new Builder(), g = J.g = new THREE.Group(), [x, y, z, a] = J.j.at; g.position.set(x, y, z); g.rotation.y = a || 0;
  (LOOKS[J.j.kind] || LOOKS.rubble)(b, p, J.j.n, RNG(7 + i * 5)); if (p < J.j.n) { /* the chalk cross */ const c = J.j.cross || [0, .012, .72]; if (J.j.kind === 'lantern' && !p && c[1] < -1) Room.lantern(b, c[0] - .27, c[1] + .15, c[2] - .04, -9); /* the lantern stands next to it until it hangs */ for (const s of [-1, 1]) W2(b, 'painted', .24, .002, .020, c[0], c[1], c[2], { ry: s * .8, c: [1.1, 1.1, 1.04], r: .0009 }); } b.build(g, { noCast: ['glass'] }); I.scene.add(g);
}
// Called whenever the changing things of a home are drawn (abode.js)
export function put(I) {
  for (const J of I.jobs9 || []) if (J.g) I.scene.remove(J.g); I.jobs9 = []; I.hot = I.hot.filter(h => !h.id.startsWith('s9:')); const k = I.k, q = next(k); if (!q || home() !== k || I.H?.big9) return; const on = doing(k);
  if (on && on.id !== q.id) { S.hs[k].on = null; return put(I); }
  if (!on) { const [x, y, z] = q.at; I.spot('s9:plan', x, y, z, busy(k) ? 'See how far they are' : q.look, q.r || 2.4); return; }
  I.jobs9 = q.jobs.map(j => ({ j })); q.jobs.forEach((j, i) => { draw(I, i); if ((on.j[i] || 0) < j.n) { I.spot('s9:' + i, j.at[0], j.at[1] + (j.up ?? .35), j.at[2], j.t, j.r || 2.2); if (j.cross?.[1] < -1) { /* it hangs high up: whoever looks at the cross on the floor should know what it's for */ const [x, y, z] = spotOf(j); I.spot(`s9:${i}:f`, x, y + .15, z, j.t, 1.9); } } });
}
let last = 0;
export function use(id, I) {
  if (!id.startsWith('s9:')) return false; if (id === 's9:plan') { sheet(I.k); return true; } const k = I.k, on = doing(k), q = next(k), i = parseInt(id.slice(3)), j = q?.jobs[i]; if (!on || !j || performance.now() - last < 330 || G.busy) return true; last = performance.now();
  on.j[i] = Math.min(j.n, (on.j[i] || 0) + 1); const end = on.j[i] >= j.n, [a, b2] = SND[j.kind] || SND.rubble; sfx(end ? b2 : a); if (end) sfx('done'); draw(I, i); const [x, y, z] = j.at;
  for (let n = DUST[j.kind] || 6; n > 0; n--) I.dust?.add(x + (Math.random() - .5) * .8, y + .1 + Math.random() * .4, z + (Math.random() - .5) * .8, (Math.random() - .5) * .5, .15 + Math.random() * .35, (Math.random() - .5) * .5, { life: 1.6, size: .02, c: [.75, .68, .56], a: .35, drag: 1.4 });
  if (end) I.hot = I.hot.filter(h => h.id !== 's9:' + i && h.id !== `s9:${i}:f`); if (!q.jobs.every((e, n) => (on.j[n] || 0) >= e.n)) { G.save(); return true; }
  // the last one
  G.busy = true; G.clock?.(1); setTimeout(async () => { await G.fade9?.(true); G.busy = false; const was = I.w, at = [was.pos.x, was.pos.y, was.pos.z, was.yaw, was.pitch]; finish(k, q.id); changed('own'); changed('stock'); G.shop = null; I.leave?.(); await G.toShop('w:door'); const w = G.cur?.w; if (w && q.stay !== 0) { w.pos.set(at[0], at[1], at[2]); w.yaw = at[3]; w.pitch = at[4]; } G.save(); setTimeout(() => { sfx('quest'); P.note(q.n, [].concat(q.done)); }, 500); }, 700); return true;
}
// The line on the desk
export function deskRow(k = home()) { if (!here9(k)) return null; const q = next(k), o = busy(k); if (!q) return P.row('Your home', 'All six steps are finished.'); return P.row('Your home', o ? 'Gideon’s people are working on it.' : `${count(k)} of ${list(k).length} steps are finished. The next one: ${q.n}.`, null, o ? null : btn('Read', () => { close(true); sheet(k); })); }
