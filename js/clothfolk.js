// People in the streets who wear what you have sewn and sold. S.cl9.on is the list of those pieces, the newest first (tailoring.js). Each of them is worn by somebody in the crowd.
// Making a new figure takes a moment, so it happens while the city is being built, or while the screen is dark, and never more than a few at once.
import { quality, V3 } from './core.js';
import { light } from './tex.js';
import { S, itemValue } from './state.js';
import { DESIGNS } from './designs.js';
import { dressForm } from './clothmesh.js'; import { place } from './works.js';
import { Person } from './people.js';
import { toast } from './ui.js'; import { copies, copySay } from './fashion.js';

const many = () => light() ? 5 : { low: 5, medium: 9, high: 14 }[quality.level] || 9, list = () => { const n = many(), c = copies().slice(0, Math.ceil(n * .45)); return [...(S?.cl9?.on || []).slice(0, n), ...c]; }, /* and the copies, while something of yours is in fashion */ fits = (s, g) => !s.guard && !(s.id >= 10) && (s.h || 1) > .86 && (s.f || !['dress', 'skirt'].includes(g.t));
const dressed = (s, e) => { const q = { ...s, wear: [structuredClone(e.g)] }; delete q.cape; delete q.shawl; return q; };
// While the city is built: somebody out of the crowd gets a piece that nobody is wearing yet
let given = new Set(); export const hook = { cast: () => { } }, fresh = () => { given = new Set(); hook.cast(); }; // hook.cast: people whom you know by name put on what you have made for them (clothorders.js)
export function first(s) { for (const e of list()) if (!given.has(e) && fits(s, e.g)) { given.add(e); return { s: dressed(s, e), e }; } return { s }; }
// Later on: what has been sold since then. max: how many figures may be made now
export function dressUp(C, max = 2) {
  hook.cast(); if (!C.crowd || !list().length) return 0; let n = 0; const L = list(), on = new Set(C.crowd.map(p => p.own9).filter(Boolean));
  for (const e of L) {
    if (n >= max) break; if (on.has(e)) continue; let i = C.crowd.findIndex(p => !p.goal && !p.temp && !p.own9 && !p.halted && fits(p.s, e.g)); if (i < 0) i = C.crowd.findIndex(p => p.own9 && !L.includes(p.own9) && !p.goal && fits(p.s, e.g)); if (i < 0) continue;
    const o = C.crowd[i], b = { ...o.s }; delete b.wear; const p = new Person(dressed(b, e), C.scene); Object.assign(p, { n: o.n, prev: o.prev, to: o.to, off: o.off, v0: o.v0, wait: 0, bu: o.bu, bu2: o.bu2, abed: o.abed, own9: e }); p.root.scale.copy(o.root.scale); p.place(o.root.position.x, o.root.position.y, o.root.position.z, o.yaw); C.crowd[i] = p; o.dispose(); on.add(e); n++;
  }
  return n;
}
// ---------- your windows ----------
// Clothes don't lie folded in a window, they stand there on dress forms: up to two on each side of the shop, and one beside the stall. Only as many as leave room for everything else; if it gets tight, the folded pieces are stacked.
// L: what is on sale there, old(it): the form that it already has. Gives back a Map, piece to form, and in .taken the places that are covered by them
const ASIDE = [-12.05, 0, 12.7], WIN = [[1, -.52], [-1, .52], [1, .52], [-1, -.52]], BACK = { 16: [3.62, 7.16], 20: [3.62, 7.16], 24: [3.62, 7.16], 32: [3.55, 7.39], 40: [3.98, 7.12] };
function stand(it, was, x, y, z, ry) { const g = was || dressForm(it.wear, {}); if (!was) { const b = g.userData.cloth.geometry.boundingBox; g.userData.R = Math.max(b.max.x, -b.min.x, b.max.z, -b.min.z) * .92; g.scale.setScalar(.92); } g.position.set(x, y, z); g.rotation.y = ry + (it.wear.t === 'cloak' ? 2.95 : 0); /* a cloak shows its back */ return g; }
export function forms(w, N, L, old) {
  const out = new Map(), taken = out.taken = new Set(), C = L.filter(i => i.wear && DESIGNS[i.design].cloth); if (!C.length) return out; C.sort((a, b) => itemValue(b) - itemValue(a));
  if (w === 'stall') { out.set(C[0], stand(C[0], old(C[0]), ...ASIDE, .2)); return out; }
  const P = Array.from({ length: N }, (_, i) => place(w, N, i)), [lz, y] = BACK[N] || BACK[16];
  for (const [s, d] of WIN) {
    const it = C[out.size]; if (!it) break; const x = -18 + lz, z = -91.6 + s * 3.35 + d, g = stand(it, old(it), x, y, z, Math.PI / 2 - Math.sign(d) * .22), t = P.flatMap((p, i) => !taken.has(i) && Math.hypot(p[0] - x, p[2] - z) < g.userData.R + .16 ? [i] : []);
    const soft = C.length - out.size - 1, rest = L.length - C.length + Math.ceil(soft / 3); /* folded pieces may lie on top of each other, up to three */ if (N - taken.size - t.length < rest) break; t.forEach(i => taken.add(i)); out.set(it, g);
  }
  return out;
}
// You notice your own work when it walks past you
let wait = 0; const D = V3(); export function notice(C, dt) {
  if ((wait -= dt) > 0) return; wait = .6; if (!C.crowd || C.talking) return; const c = C.camera; D.set(0, 0, -1).applyQuaternion(c.quaternion);
  for (const p of C.crowd) { const e = p.own9; if (!e || e.s === S.day) continue; const q = p.root.position, x = q.x - c.position.x, z = q.z - c.position.z, l = Math.hypot(x, z); if (l > 6 || l < .5 || (x * D.x + z * D.z) / l < .72) continue; e.s = S.day; wait = 25; if (e.cp) { const t = copySay(); if (t && !(C.cpd === S.day)) { C.cpd = S.day; toast(t, '', 5000); } return; } toast(e.n?.[0] ? `That’s your ${e.n[0].toLowerCase()}${e.n.slice(1)}.` : 'That’s one of yours.', 'good', 4200); return; }
}
