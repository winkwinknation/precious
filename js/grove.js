// Your own grove: a fenced piece of land by the forest gate. It is always the same place, because it is yours. You plant what you have seed for, it grows from day to day, and you can graft rare grain onto a young tree.
import { V3, TAU, clamp } from './core.js';
import { S, pay, changed } from './state.js';
import { hash } from './country.js';
import { boulder } from './forestfit.js';
import { rod, W2, lantern } from './room.js';
import { WOOD, FIGURED, woodN } from './timber.js';
import { el, btn, toast, close, fmt } from './ui.js';
import { sfx } from './audio.js';
import { sk, gain } from './skills.js';
import { sapling, soil } from './tending.js';
import * as P from './panels.js'; import * as Pets from './pets.js';

export const SIZES = [8, 14, 20], COST = [9000, 42000, 160000]; const MID = 46, RIM = 17.6, OLD = [.62, .56, .50];
const st = () => (S.fo ||= {}).grove, seeds = () => (S.fo ||= {}).seeds ||= {}, scions = () => (S.fo ||= {}).scion ||= {};
export const own = () => st()?.n || 0;
// The places for the trees, the nearest ones to the middle first. The way in stays free
const SPOTS = (() => { const L = []; for (let j = -3; j <= 3; j++) for (let i = -4; i <= 4; i++) { const x = (i + (j & 1 ? .5 : 0)) * 5.1, z = j * 4.45; if (Math.hypot(x, z) > 14.8 || Math.abs(x) < 2 && z > 2) continue; L.push([x, MID + z, Math.hypot(x, z)]); } return L.sort((a, b) => a[2] - b[2]).slice(0, 20); })();
// In days, until a tree is as big as the ones outside. After that it goes on, but slowly
const full = k => (12 + 5 * WOOD[k].reg) * (1 - .12 * sk('sapling')), age = p => (S.day - p.d) / full(p.k), big = e => e < 1 ? .1 + .9 * e : Math.min(1.55, 1 + (e - 1) * .32);
export const ready = () => Object.values(st()?.t || {}).filter(p => age(p) >= 1).length, planted = () => Object.keys(st()?.t || {}).length;
export const line = () => { const n = planted(), r = ready(); return n ? `${n} of ${own()} places planted${r ? `, ${r} ${r > 1 ? 'trees are' : 'tree is'} big enough to fell` : ''}` : `${own()} places for trees, and nothing planted yet`; };
const ID = 90000;
export const trees = () => Object.entries(st()?.t || {}).map(([i, p]) => { const [x, z] = SPOTS[i], e = age(p), s = big(e); return { own: 1, id: ID + +i, k: p.k, x, z, s: s * 1.02, a: hash(+i, p.d, 9) * TAU, young: e < 1 ? s : undefined, ripe: e >= 1, graft: p.g }; });
export const felled = t => { const g = st(), i = t.id - ID; if (g?.t?.[i]) { delete g.t[i]; changed('own'); } };
export const mine = t => t.id >= ID;

// ---------- the place ----------
const posts = M => { const N = 46, way = M.W[0]; return [...Array(N)].map((_, i) => { const a = i / N * TAU, x = Math.sin(a) * RIM, z = MID + Math.cos(a) * RIM; return way.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.75) ? null : [x, M.H(x, z), z]; }); }, gatePost = Q => Q.find((p, j) => p && !Q[(j + 1) % Q.length]);
export const lamps = M => { const p = gatePost(posts(M)); return p ? [[p[0] * .97, p[1] + 1.8, MID + (p[2] - MID) * .97, 7]] : []; };
export function build(b, F, M) {
  const n = own(), T = st()?.t || {}; b.at(0, 0, 0, 0); for (let i = 0; i < n; i++) { const [x, z] = SPOTS[i], y = M.H(x, z); boulder(b, x, y - .02, z, .62, { s: [1, .15, 1], c: [.27, .20, .14], moss: 0, seed: i * 2.1 }); if (!T[i]) rod(b, 'oak', [[x + .1, y - .15, z], [x + .13, y + .85, z + .02]], .02, { c: OLD }); F.spot('grove', x, y + .55, z, 2.4, () => label(i), i); }
  // a fence all round, with a gap where the path comes in
  const Q = posts(M), N = Q.length;
  Q.forEach((p, i) => { if (!p) return; const q = Q[(i + 1) % N], o = Q[(i + N - 1) % N], a = i / N * TAU; W2(b, 'oak', .12, 1.5, .12, p[0], p[1] + .45, p[2], { c: OLD, r: .02, ry: a }); if (q) { for (const h of [.42, .88]) rod(b, 'oak', [[p[0], p[1] + h, p[2]], [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2 + h - .02, (p[2] + q[2]) / 2], [q[0], q[1] + h, q[2]]], .036, { c: OLD }); const mx = (p[0] + q[0]) / 2, mz = (p[2] + q[2]) / 2, L = Math.hypot(q[0] - p[0], q[2] - p[2]); b.solid(mx, mz, L + .1, .16, { ry: Math.atan2(-(q[2] - p[2]), q[0] - p[0]), y0: -99, y1: 99 }); } if (!q && o || !o && q) { W2(b, 'oak', .18, 2.5, .18, p[0], p[1] + 1, p[2], { c: OLD, r: .02, ry: a }); } });
  { const p = gatePost(Q); if (p) { const u = V3(p[0], 0, p[2] - MID).normalize(); W2(b, 'oak', .09, .09, .62, p[0] - u.x * .28, p[1] + 2.12, p[2] - u.z * .28, { c: OLD, r: .02, ry: Math.atan2(u.x, u.z) }); lantern(b, p[0] - u.x * .52, p[1] + 1.72, p[2] - u.z * .52, p[1] + 2.09); } }
  // a bench and a water butt
  const bx = -RIM + 1.7, bz = MID - 1, by = M.H(bx, bz); W2(b, 'oak', .42, .07, 1.7, bx, by + .46, bz, { c: OLD, r: .02 }); for (const s of [-1, 1]) W2(b, 'oak', .34, .46, .09, bx, by + .22, bz + s * .66, { c: OLD, r: .02 }); b.solid(bx, bz, .5, 1.8, { y0: by - 1, y1: by + .55 });
}
function label(i) { const p = st()?.t?.[i]; if (!p) return own() > i ? 'Plant a tree here' : ''; const e = age(p); if (e >= 1) return ''; const F = FIGURED[p.k]; return F && !p.g && e > .12 && scions()[F] > 0 ? `Graft ${woodN(F).toLowerCase()} onto this young ${woodN(p.k).toLowerCase()}` : `${woodN(p.k)}${p.g && F ? `, grafted with ${woodN(F).toLowerCase()}` : ''}, ${Math.max(1, Math.round(e * 100))}% grown`; }
export function use(F, i) {
  const g = st(), p = g?.t?.[i]; if (p) { const R = FIGURED[p.k]; if (R && !p.g && age(p) > .12 && age(p) < 1 && scions()[R] > 0) { scions()[R]--; p.g = 1; sfx('snip'); gain(24); toast(`You cut a slit into the stem, push the shoot in and tie it up with bark. From now on it grows as ${woodN(R).toLowerCase()}.`, 'good', 6000); changed('own'); return; } const d = Math.ceil(full(p.k) - (S.day - p.d)); if (d > 0) toast(`It needs about ${d} more ${d > 1 ? 'days' : 'day'} until it\u2019s big enough to fell.`, '', 4000); return; }
  P.sheet('Plant a tree', 'What grows here is yours. Nobody else marks anything in here', draw => { const L = Object.entries(seeds()).filter(q => q[1] > 0 && WOOD[q[0]]), buy = ['birch', 'pine', 'ash', 'oak'], pr = k => 60 + 110 * WOOD[k].reg, plant = k => { seeds()[k]--; close(true); g.t ||= {}; g.t[i] = { k, d: S.day }; const [x, z] = SPOTS[i], y = F.H(x, z), t = sapling(k, .12); t.position.set(x, y - .02, z); t.rotation.y = hash(i, S.day, 9) * TAU; F.scene.add(t); soil(F, x, y, z); sfx('dig'); gain(10 + 6 * WOOD[k].reg); toast(`A young ${woodN(k).toLowerCase()}. It\u2019s fully grown in about ${Math.ceil(full(k))} days.`, 'good', 4600); changed('own'); }; return [L.length ? P.rows(...L.map(([k, n]) => P.row(woodN(k), `Fully grown in about ${Math.ceil(full(k))} days. You have ${n} ${n > 1 ? 'seeds' : 'seed'}.`, null, btn('Plant it', () => plant(k), { pri: 1 })))) : P.empty('You have no tree seeds. You find some now and then when you fell a tree.'), el('p', 'note', 'Gerda keeps a few young trees of the common kinds in her shed.'), P.rows(...buy.map(k => P.row(woodN(k), 'From Gerda\u2019s shed', null, btn(`Buy one, ${fmt(pr(k))}`, () => { if (S.money < pr(k)) return toast(`You don\u2019t have ${fmt(pr(k))} crowns with you.`, 'bad'); if (!pay(pr(k))) return; seeds()[k] = (seeds()[k] || 0) + 1; sfx('coins', 2); draw(); })))), el('div', 'acts', btn('Close', () => close()))]; }, { size: 'mid' });
}

// ---------- seeds and shoots ----------
// A tree of the forest has come down
export function gather(t, knife) { if (!WOOD[t.k]) return; const s = seeds(); if (Math.random() < .26 + .10 * sk('sapling') + Pets.seedK()) { s[t.k] = (s[t.k] || 0) + 1; if (own() || !S.seen.treeseed) setTimeout(() => toast(own() ? `You find a good seed of ${woodN(t.k).toLowerCase()} for your grove.` : `A good seed of ${woodN(t.k).toLowerCase()} was in the crown. You put it in your pocket.`, 'good', 3600), 2600); S.seen.treeseed = 1; } if (t.fig && knife) { const c = scions(); c[t.fig] = (c[t.fig] || 0) + 2; setTimeout(() => toast(own() ? `With the bark knife you cut two young shoots of ${woodN(t.fig).toLowerCase()}. You can graft them onto a young tree in your grove.` : `With the bark knife you cut two young shoots of ${woodN(t.fig).toLowerCase()}. They keep for a long time in wet moss.`, 'good', 5600), 4200); } }
// Somebody who works for you in the grove: one tree that is big enough comes down, and a young one goes into every free place. '' when there is nothing to do
export function hands(can) { const g = st(); if (!g) return null; g.t ||= {}; const T = Object.entries(g.t).filter(([, p]) => age(p) >= 1 && can(p.k)).sort((a, b) => age(b[1]) - age(a[1]))[0], free = []; for (let i = 0; i < own(); i++) if (!g.t[i]) free.push(i); return { tree: T && { k: T[1].k, g: T[1].g, big: big(age(T[1])), cut: () => { delete g.t[T[0]]; } }, free: free.length, plant: () => { let n = 0; for (let i = 0; i < own(); i++) { if (g.t[i]) continue; const k = Object.keys(seeds()).filter(q => seeds()[q] > 0 && WOOD[q]).sort((a, b) => WOOD[b].v - WOOD[a].v)[0]; if (!k) break; seeds()[k]--; g.t[i] = { k, d: S.day }; n++; } return n; }, seeds: () => Object.values(seeds()).some(n => n > 0) }; }
// ---------- buying it from Gerda ----------
export function deed(back) { const n = own(), i = SIZES.findIndex(s => s > n); P.sheet(n ? 'Your grove' : 'The land by the gate', n ? line() : 'Inside the forest, a minute from the gate', draw => { void draw; return [el('p', '', n ? 'The fence stays where it is. What you pay for is clearing the ground, so that there is room for more trees.' : 'An old nursery with a fence round it. You can plant any tree there that you have seed for. It grows by itself, and you can fell it when it\u2019s big enough.'), i < 0 ? P.empty('There is no more room inside the fence.') : P.rows(P.row(`${SIZES[i]} places for trees`, n ? `You have ${n} now` : 'It\u2019s yours for good', null, btn(`${n ? 'Clear the ground' : 'Buy it'}, ${fmt(COST[i])}`, () => { if (S.money < COST[i]) return toast(`You don\u2019t have ${fmt(COST[i])} crowns with you.`, 'bad'); if (!pay(COST[i])) return; const f = S.fo; (f.grove ||= { t: {} }).n = SIZES[i]; f.grove.t ||= {}; sfx('quest'); changed('own'); toast(n ? 'There is room for more trees in your grove now.' : 'The old nursery is yours. You can go in from the forest gate.', 'good', 6000); close(true); back(); }, { pri: 1 }))), el('div', 'acts', btn('Back', () => { close(true); back(); }))]; }, { size: 'small' }); }
void clamp;
