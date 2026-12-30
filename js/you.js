// You, as other people see you: in the mirrors of your house, on the page with your equipment, in the ledger, in the picture of your wedding.
// Your looks come from me.js. The screen where they are changed is create.js.
import { THREE, V3, PI, clamp } from './core.js';
import { S, changed } from './state.js';
import { Person } from './people.js';
import { Mirror } from './mirror.js';
import { portrait, el, btn, close } from './ui.js';
import { kitKey } from './figure.js';
import { own as hands } from './hands.js';
import { cheval, GLASS } from './dressing.js';
import * as Me from './me.js';

export const spec = () => { const s = structuredClone(Me.look()); if (!s.hat) delete s.hat; s.me = 1; return s; };
export const key = () => kitKey(spec()) + (Me.look().fr || 0) + (Me.look().scar || 0) + (Me.look().eye || 0) + (Me.look().h || 1);
// Your sleeves, when you hold a tool: a shirt under a waistcoat, or whatever else you wear
hands.sleeve = () => { if (!Me.made()) return null; const L = Me.look(); return L.out === 'waist' ? null : L.out === 'apron' ? L.c3 : L.c1; };

// ---------- mirrors in rooms ----------
// scene.mirrors9 = [{ p, ry, w, h, tilt, round }], with the glass in the middle at p. You are only drawn in the glass
let at = null, me = null, L9 = [], k9 = '', old = V3(), sp = 0;
function drop() { me?.dispose(); me = null; for (const m of L9) m.dispose(); L9 = []; at = null; }
export function tick(dt, c) {
  const M = c?.mirrors9; if (!M?.length || !c.w || !c.camera) { if (at) drop(); return; }
  const C = c.camera, near = M.some(q => q.p.distanceTo(C.position) < (q.far || 6)); if (!near) { if (at) for (const m of L9) m.off(); return; }
  if (at !== c || k9 !== key()) { drop(); at = c; k9 = key(); me = new Person(spec(), c.scene); me.root.visible = false; L9 = M.map(q => Object.assign(new Mirror(c.scene, q), { self: [me.root] })); old.copy(c.w.pos); }
  const w = c.w, yaw = w.yaw + PI, f = V3(-Math.sin(w.yaw), 0, -Math.cos(w.yaw)), v = old.distanceTo(w.pos) / Math.max(dt, .001); old.copy(w.pos); sp += (clamp(v, 0, 3) - sp) * Math.min(1, dt * 8); me.sp = sp; me.place(C.position.x - f.x * .12, w.pos.y, C.position.z - f.z * .12, yaw); me.look = V3(0, 0, -3).applyQuaternion(C.quaternion).add(C.position); me.update(dt);
  let best = null, bs = .3; for (const m of L9) { const d = m.mesh.position.clone().sub(C.position), l = d.length(), s = d.normalize().dot(V3(0, 0, -1).applyQuaternion(C.quaternion)) - l * .06; if (l < (m.o.far || 6) && s > bs) { bs = s; best = m; } } for (const m of L9) if (m === best) m.draw(C); else m.off(); /* one at a time */
}
// A mirror that stands on the floor. Puts it into a room, and its glass where it can be seen
export function standing(b, I, x, z, ry) { cheval(b, x, z, ry); (I.mirrors9 ||= []).push({ ...GLASS, p: V3(x, .98, z), ry }); }
// A small oval one on a wall
export const small = (x, y, z, ry, w = .27, h = .37) => ({ p: V3(x, y, z), ry, w, h, round: 1, far: 5 });

// ---------- pictures of you ----------
const bust = () => { const g = new THREE.Group(), p = new Person(spec(), g); p.place(0, 0, 0, .34); for (let i = 0; i < 20; i++) { p.look = V3(.05, 1.62 * p.root.scale.y, 2.4); p.update(.05); } g.updateMatrixWorld(true); return g; };
export function face(cls = 'youpic') { const h = (Me.look().h || 1) * 1.62, im = portrait('you' + key(), bust, { from: V3(.02, h + .02, 1.55), to: V3(0, h - .10, 0), fov: 24 }); im.className = cls; im.alt = Me.name() || 'You'; return im; }
// The same with armour on, over a shirt. A living body is a little rounder than the wooden stand that the armour is made on
export const inArmour = set => { const s = spec(); if (set.body) s.out = 'shirt'; if (set.head) { delete s.hat; if (s.hs) s.hs = 'crop'; } return s; };
export function armour(g, p, set, mesh, oak) {
  const k = p.root.scale.y, w = 1 + (p.s.w - 1) * .6 + (p.s.belly || 0) * .12, add = (it, y, z, sx, sy, sz) => { const m = mesh(it), q = new THREE.Group(); q.add(m); q.position.set(0, y * k, z * k); q.scale.set(sx * k, sy * k, sz * k); q.rotation.y = p.root.rotation.y; g.add(q); };
  if (set.body) add(set.body, 1.29, .018, 1.26 * w, 1.06, 1.52 * w + (p.s.belly || 0) * .3); if (set.head) { const wide = [set.head.d, set.head.design].includes('kettle'); add(set.head, wide ? 1.712 : 1.695, wide ? .046 : .040, wide ? 1.2 : 1.12, wide ? 1.16 : 1.1, wide ? 1.28 : 1.16); } if (set.feet) add(set.feet, .36, -.004, 1.13, 1, 1.42);
  if (set.hands) { const m = mesh(set.hands), b = new THREE.Box3().setFromObject(m), q = new THREE.Group(), t = new THREE.Mesh(new THREE.CylinderGeometry(.235, .235, .03, 40), oak); t.position.y = .45; q.add(t); for (let i = 0; i < 3; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(.016, .02, .46, 12), oak), a = i * PI * 2 / 3 + .4; l.position.set(Math.cos(a) * .15, .22, Math.sin(a) * .15); q.add(l); } m.position.y = .466 - b.min.y; q.add(m); q.position.set(.60, 0, -.42); g.add(q); }
}
export function whole(add, s = spec()) { const g = new THREE.Group(), p = new Person(s, g); p.place(0, 0, 0, .12); for (let i = 0; i < 20; i++) { p.look = V3(.3, 1.6, 4); p.update(.05); } add?.(g, p); g.updateMatrixWorld(true); return g; }
// The page in the ledger
export function page(P) {
  const m = S.me; if (!Me.made()) return [el('div', 'youbox', el('div', '', P.h4('Who are you?'), el('p', '', 'You haven\u2019t looked in the mirror since you arrived. You can choose how you look, where you grew up, and what you\u2019re good at.'), el('div', 'acts', btn('Make your character', () => { close(true); open(); }, { pri: 1 }))))];
  const U = Me.UPS[m.up], gifts = (m.gifts || []).map(k => Me.GIFTS[k]?.n).filter(Boolean), F = Me.FLAWS[m.flaw], K = Me.KEEPS[m.keep], low = t => t[0].toLowerCase() + t.slice(1);
  return [el('div', 'youbox', face(), el('div', '', P.h4(Me.full()), el('p', '', [U ? `You grew up ${low(U.n)}. ${U.w}` : '', gifts.length ? ` Your gifts: ${gifts.map(low).join(', ')}.` : '', F ? ` Your flaw: ${low(F.n)}.` : '', K ? ` You brought ${low(K.n)}.` : ''].join('')), el('p', 'note', 'You can change how you look at any mirror in your own house.')))];
}
// ---------- in front of the mirror ----------
let G = null; export const bind = g => { G = g; };
export function open(back) {
  const from = back || (G.mode === 'shop' ? () => G.toShop('mirror') : G.mode === 'indoors' && G.cur?.o?.id ? (id => () => G.toRoom(id))(G.cur.o.id) : G.mode === 'city' ? (p => () => G.toCity(p))([G.cur.w.pos.x, G.cur.w.pos.z, G.cur.w.yaw]) : () => G.toShop('mirror'));
  return G.create({ looks: Me.made() ? 1 : 0, done: m => { Me.settle(m); changed('own'); G.save(); from(); }, back: () => from() });
}
