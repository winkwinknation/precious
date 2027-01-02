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
import { suit, finish, wornSet, sleeves, hangOn } from './harness.js';

export const spec = () => { const s = structuredClone(Me.look()); if (!s.hat) delete s.hat; s.me = 1; const W = S.cl9?.w; if (W?.length) { s.wear = W.map(i => structuredClone(i.wear)); if (W.some(i => ['jacket', 'coat', 'cloak'].includes(i.wear.t))) { delete s.cape; delete s.shawl; } } return s; };
export const key = () => kitKey(spec()) + (Me.look().fr || 0) + (Me.look().scar || 0) + (Me.look().eye || 0) + (Me.look().h || 1);
// Your sleeves, when you hold a tool: a shirt under a waistcoat, or whatever else you wear
hands.steel = sleeves; hands.sleeve = () => { if (sleeves()) return 0xb0a084; { const g = ['jacket', 'coat', 'dress', 'shirt'].map(t => S.cl9?.w?.find(i => i.wear.t === t)?.wear).find(g => g && g.s !== 'none' && g.s !== 'cap' && (g.sl ?? 1.95) > 1.3); if (g) return (g.sm ? g.m2 || g.m : g.m).c; } if (!Me.made()) return null; const L = Me.look(); return L.out === 'waist' ? null : L.out === 'apron' ? L.c3 : L.c1; };

// ---------- mirrors in rooms ----------
// scene.mirrors9 = [{ p, ry, w, h, tilt, round }], with the glass in the middle at p. You are only drawn in the glass
let at = null, me = null, L9 = [], k9 = '', old = V3(), sp = 0; const inGlass = () => S.armsee === 0 ? {} : wornSet(), gk = () => key() + Object.values(inGlass()).map(i => i.id + i.design).join(); // S.armsee: 0 when you would rather see your own clothes
function drop() { me?.dispose(); me = null; for (const m of L9) m.dispose(); L9 = []; at = null; }
export function tick(dt, c) {
  const M = c?.mirrors9; if (!M?.length || !c.w || !c.camera) { if (at) drop(); return; }
  const C = c.camera, near = M.some(q => q.p.distanceTo(C.position) < (q.far || 6)); if (!near) { if (at) for (const m of L9) m.off(); return; }
  if (at !== c || k9 !== gk()) { drop(); at = c; k9 = gk(); { const set = inGlass(); me = finish(new Person(suit(spec(), set), c.scene), set); } me.root.visible = false; L9 = M.map(q => Object.assign(new Mirror(c.scene, q), { self: [me.root] })); old.copy(c.w.pos); }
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
// The same with armour on, over a padded jacket
export const armed = (set, add) => whole((g, p) => { finish(p, set); add?.(g, p); }, suit(spec(), set));
// A stand in the shape of your own body, for your armour. Nothing of you is on it: only what it carries, on a wooden post with a wooden head
export function stand(G, set, oak) {
  const s = suit(Me.made() ? spec() : { f: 0, skin: 1, hair: 0x2a1c12, c1: 0x5a4a38, c2: 0x3a3028, out: 'waist', w: 1, age: .25, seed: 77 }, set), p = new Person({ ...s, beard: 0, tash: 0, h: s.h ?? (s.f ? .95 : 1.02) }, G); p.place(0, 0, 0, 0); for (let i = 0; i < 6; i++) p.update(.05); p.skin.visible = p.hair.visible = false; const H = p.K.hb, J = p.K.J, wood = (i, g) => { const m = new THREE.Mesh(g, oak); m.castShadow = m.receiveShadow = true; hangOn(p, i, m); }; /* the head hangs on the same bone as the helmet, and is as large as your own, so that every helmet sits on it the way it sits on you */
  { const g = new THREE.SphereGeometry(1, 32, 24), P = g.attributes.position, y1 = H.top - .004, y0 = H.ey - .118, cy = (y0 + y1) / 2, ry = (y1 - y0) / 2, cz = (H.z0 + H.z1) / 2, rz = (H.z1 - H.z0) / 2 * .94, rx = H.x * .97; for (let i = 0; i < P.count; i++) { const v = P.getY(i), d = Math.max(0, -v), q = 1 - .30 * d * d; P.setXYZ(i, P.getX(i) * rx * q, cy + v * ry, cz + P.getZ(i) * rz * q + .016 * d); } g.computeVertexNormals(); wood(3, g);
    const a = V3(0, y0 + .05, cz - .022), c = V3(0, J.neck[1] - .10, J.neck[2] - .012), l = a.distanceTo(c), n = new THREE.CylinderGeometry(.041, .052, l, 22); n.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(V3(0, 1, 0), a.clone().sub(c).normalize())); n.translate(...a.add(c).multiplyScalar(.5).toArray()); wood(3, n); }
  finish(p, set); p.still = 1; return p;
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
