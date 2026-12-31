// Loading a cart with your own hands. Heavy things low down and over the axle, the same weight on both sides, and nothing on top of what breaks. The cart leans to the side that is too heavy.
// It is one more job for the hands in brewwork.js, and uses its base (Job).
import { THREE, V3, clamp, damp, input, PI, TAU } from './core.js';
import { sfx } from './audio.js';
import { craft as ui } from './ui.js';
import { mat } from './tex.js';
import { Job, JOB, work, shut } from './brewwork.js';
import { WARE } from './wares.js';

// ---------- what the goods look like: one piece stands on y = 0 and is .30 wide ----------
let M = null; const mt = () => M ||= { wood: c => new THREE.MeshStandardMaterial({ map: mat('oak').map, color: new THREE.Color(...c).multiplyScalar(3.1), roughness: .8 }), cloth: c => new THREE.MeshStandardMaterial({ map: mat('cloth').map, color: new THREE.Color(...c).multiplyScalar(1.5), roughness: .95 }), iron: new THREE.MeshStandardMaterial({ color: 0x3a3a40, metalness: .7, roughness: .5 }), rope: new THREE.MeshStandardMaterial({ color: 0x6b4f2c, roughness: 1 }), brass: new THREE.MeshStandardMaterial({ color: 0xd0a850, metalness: 1, roughness: .3 }), of: {} };
const uv9 = (geo, u, v) => { const a = geo.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * u, a.getY(i) * v); return geo; };
// a full sack: square and slumped at the bottom, with folds that run together at the string
const bag = () => { const g = new THREE.LatheGeometry([[0, 0], [.11, .003], [.142, .03], [.147, .10], [.136, .165], [.10, .205], [.045, .226], [.027, .236], [.036, .252], [.058, .272], [.052, .274], [0, .25]].map(p => new THREE.Vector2(...p)), 40), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), r = Math.hypot(x, z); if (r < .002) continue; const t = Math.atan2(z, x), low = clamp(1 - y / .2), top = clamp((y - .12) / .1), k = (1 + low * .10 * (Math.pow(Math.abs(Math.cos(2 * t)), .8) * -1 + .5)) * (1 + top * .15 * Math.sin(11 * t) + .025 * Math.sin(5 * t + y * 30)); a.setXYZ(i, x * k, y - .012 * top * (r < .09 ? Math.cos(t) : 0), z * k); } uv9(g, 2.4, 2); g.computeVertexNormals(); return g; };
const add = (g, geo, m, x = 0, y = 0, z = 0, r) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); if (r) q.rotation.set(...r); q.castShadow = q.receiveShadow = true; g.add(q); return q; }, box = (w, h, d) => uv9(new THREE.BoxGeometry(w, h, d), Math.max(w, d) * 1.1, .16);
export const SIZE = { sack: [1, 1, .25], coil: [1, 1, .16], box: [1, 1, .22], barrel: [1, 1, .34], chest: [1, 1, .24], crate: [2, 1, .26], bale: [2, 1, .24] }; // cells along, cells across, how high
export function goods(k) {
  const w = WARE[k], g = new THREE.Group(), s = w.sh, T = mt(), wood = T.of['w' + k] ||= T.wood(w.c), cl = T.of['c' + k] ||= T.cloth(w.c), H = SIZE[s][2];
  if (s === 'sack') { add(g, bag(), cl); add(g, new THREE.TorusGeometry(.030, .007, 6, 16), T.rope, 0, .232, 0, [PI / 2, 0, 0]); }
  else if (s === 'coil') { for (let i = 0; i < 4; i++) add(g, new THREE.TorusGeometry(.105 - .004 * (i % 2), .021, 8, 26), cl, 0, .022 + i * .036, 0, [PI / 2, 0, i]); add(g, box(.05, .16, .012), T.rope, .105, .08, 0); }
  else if (s === 'barrel') { add(g, new THREE.LatheGeometry([[0, 0], [.105, 0], [.125, .08], [.132, .17], [.125, .26], [.105, .34], [.098, .34], [.096, .325], [0, .325]].map(p => new THREE.Vector2(...p)), 24), wood); for (const [y, r] of [[.05, .121], [.12, .131], [.22, .131], [.29, .121]]) add(g, new THREE.CylinderGeometry(r, r, .018, 26, 1, true), T.iron, 0, y, 0); }
  else if (s === 'bale') { add(g, box(.54, H - .01, .26), cl, 0, H / 2, 0); for (const x of [-.16, .16]) add(g, box(.02, H, .272), T.rope, x, H / 2, 0); add(g, box(.552, .016, .016), T.rope, 0, H - .004, 0); }
  else if (s === 'chest') { add(g, box(.26, H - .05, .24), wood, 0, (H - .05) / 2, 0); add(g, box(.272, .05, .252), wood, 0, H - .025, 0); for (const x of [-.09, .09]) add(g, box(.02, H + .004, .256), T.iron, x, H / 2, 0); add(g, box(.04, .05, .01), T.brass, 0, H - .06, .125); }
  else { const L = s === 'crate' ? .56 : .26; for (let i = 0; i < 3; i++) for (const z of [-1, 1]) add(g, box(L, H / 3 - .012, .014), wood, 0, (i + .5) * H / 3, z * .125); for (const x of [-1, 1]) { add(g, box(.014, H - .01, .25), wood, x * (L / 2 - .008), H / 2, 0); for (const z of [-1, 1]) add(g, box(.03, H, .012), wood, x * (L / 2 - .02), H / 2, z * .136); } for (const z of [-1, 0, 1]) add(g, box(L, .012, .081), wood, 0, H - .012 + .001 * z, z * .0855); add(g, box(L - .02, .006, .24), T.of.dark ||= T.wood([.05, .035, .02]), 0, H - .022, 0); if (w.fr) add(g, box(.09, .11, .004), T.of.red ||= T.cloth([.55, .10, .07]), 0, H * .52, .1445); }
  return g;
}

// ---------- the bed of the cart: five cells long, three across, two high ----------
const NX = 5, NZ = 3, C = .34, K9 = 1.1;
class Load extends Job {
  start() {
    const { at: [x, z, ry], y } = this.I.cart9; this.y0 = y; this.cart = this.I.cart9.g; this.bed = new THREE.Group(); this.bed.position.set(0, y, .1); this.cart.add(this.bed); this.ry = ry; this.top = Array.from({ length: NX * NZ }, () => []); this.L = this.o.L.map(k => ({ k, w: WARE[k].w, sz: SIZE[WARE[k].sh] })); this.i = 0; this.turn = 0; this.placed = []; this.roll = this.pitch = 0;
    const c = Math.cos(ry), s = Math.sin(ry); this.view(V3(x - s * 1.25 + c * 1.45, y + 1.72, z - c * 1.25 - s * 1.45), V3(x, y + .02, z), 41); this.gh = new THREE.Mesh(new THREE.BoxGeometry(1, .012, 1), new THREE.MeshBasicMaterial({ color: 0x9fe08a, transparent: true, opacity: .5, depthWrite: false })); this.gh.visible = false; this.bed.add(this.gh); this.next();
  }
  btns() { return [this.cur && this.cur.sz[0] !== this.cur.sz[1] ? { label: 'Turn it', key: 'R', code: 'KeyR', fn: () => { this.turn ^= 1; sfx('click', .4); } } : null, this.placed?.length && this.cur ? { label: 'Take the last one off again', key: 'Z', code: 'KeyZ', fn: () => this.undo() } : null].filter(Boolean); }
  undo() { const p = this.placed.pop(); if (!p || !this.cur || this.over) return; for (const t of this.top) { const i = t.indexOf(p); if (i >= 0) t.splice(i, 1); } this.bed.remove(this.cur.m); this.bed.remove(p.m); this.i--; if (p.tp) this.topple--; if (this.placed.length) this.weigh(); else { this.lean = null; this.mx = this.mz = 0; } sfx('swish', .3); this.next(); }
  next() { const q = this.cur = this.L[this.i]; if (!q) return this.done9(); q.m = goods(q.k); q.m.scale.setScalar(K9); this.bed.add(q.m); q.m.position.set(0, .9, -.95); q.tp = 0; const w = WARE[q.k]; if (!this.room9(q)) setTimeout(() => !this.over && ui.flash('There’s no place left for it. Take something off again.', 'bad'), 400); ui.hint(`${w.n}. ${w.fr ? 'It breaks if anything stands on it.' : w.w > 2 ? 'Heavy. It belongs at the bottom, near the axle.' : w.w > 1 ? 'Not too heavy.' : 'Light.'} ${this.i ? '' : input.touch ? 'Slide your finger over the cart and let go.' : 'Choose a place on the cart and click.'}`); ui.gauge('n', { label: 'Loaded', v: this.i / this.L.length, text: `${this.i} of ${this.L.length}` }); this.redo?.(); }
  room9() { for (let x = 0; x <= NX; x++) for (let z = 0; z <= NZ; z++) if (this.foot(x, z, 0).ok || this.foot(x, z, 1).ok) return true; return false; }
  foot(cx, cz, tn) { const [a, b] = this.cur.sz, nx = tn ? b : a, nz = tn ? a : b, x0 = clamp(Math.round(cx - nx / 2), 0, NX - nx), z0 = clamp(Math.round(cz - nz / 2), 0, NZ - nz), S = []; for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) S.push((x0 + i) + NX * (z0 + j)); const T = S.map(s => this.top[s]), lay = T[0].length, ok = lay < 2 && T.every(t => t.length === lay), h = ok ? Math.max(0, ...T.map(t => t.reduce((q, p) => q + p.sz[2] * K9, 0))) : 0; return { x: (x0 + nx / 2 - NX / 2) * C, z: (z0 + nz / 2 - NZ / 2) * C, nx, nz, S, ok, h, tn, under: [...new Set(T.flatMap(t => t.slice(-1)))] }; }
  step(dt) {
    this.base(dt); this.cart.rotation.z = this.roll = damp(this.roll, this.lean?.[0] || 0, 5, dt); this.cart.rotation.x = this.pitch = damp(this.pitch, this.lean?.[1] || 0, 5, dt); if (this.over || !this.cur) return;
    const p = this.on(this.y0 + .12); let f = null; if (p) { const q = this.cart.position, dx = p.x - q.x, dz = p.z - q.z, c = Math.cos(this.ry), s = Math.sin(this.ry), lx = dx * c - dz * s, lz = dx * s + dz * c - .1, cx = lz / C + NX / 2, cz = -lx / C + NZ / 2; if (cx > -1 && cx < NX + 1 && cz > -1 && cz < NZ + 1) { f = this.foot(cx, cz, this.turn); if (!f.ok && this.cur.sz[0] !== this.cur.sz[1]) { const e = this.foot(cx, cz, 1 - this.turn); if (e.ok) f = e; } } }
    // along the cart is z in its own space, across is x
    const m = this.cur.m, X = f ? -f.z : 0, Z = f ? f.x : 0; this.gh.visible = !!f && (!input.touch || input.down || this.was); if (f) { this.gh.position.set(X, f.h + .012, Z); this.gh.scale.set(f.nz * C - .02, 1, f.nx * C - .02); this.gh.material.color.set(f.ok ? 0x9fe08a : 0xe07a5a); } const T = f ? V3(X, f.h + .16, Z) : V3(0, .55, -1.0); m.position.lerp(T, 1 - Math.exp(-13 * dt)); m.rotation.y = damp(m.rotation.y, f && f.tn ? 0 : PI / 2, 14, dt);
    const rel = this.was && !input.down; this.was = input.down && this.free(); if (rel && f && f.ok) this.set9(f, X, Z); else if (rel && f && !f.ok) { sfx('clank', .3); ui.flash('It doesn’t stand firmly there.', 'bad'); }
  }
  set9(f, X, Z) {
    const q = this.cur, m = q.m, y0 = m.position.y; Object.assign(q, { X, Z, h: f.h }); for (const s of f.S) this.top[s].push(q); this.placed.push(q); this.cur = null; this.gh.visible = false; const bad = f.under.filter(u => WARE[u.k].fr); m.rotation.y = f.tn ? 0 : PI / 2;
    this.fly({ d: .16, f: k => { m.position.set(X, y0 + (f.h - y0) * k * k, Z); }, end: () => { sfx('knock', { sack: .2, bale: .2, coil: .15 }[WARE[q.k].sh] || .5); this.weigh(); if (bad.length) { for (const u of bad) u.broken = 1; this.crush = (this.crush || 0) + bad.length; sfx('crack', .6); ui.flash('Something has cracked underneath it.', 'bad'); } else if (f.under.some(u => u.w < q.w)) { q.tp = 1; this.topple = (this.topple || 0) + 1; ui.flash('That’s heavier than what it’s standing on.', 'bad'); } this.i++; this.fly({ d: .18, end: () => this.next() }); } });
  }
  weigh() { let W = 0, x = 0, z = 0; for (const q of this.placed) { W += q.w; x += q.w * q.X; z += q.w * q.Z; } const all = this.L.reduce((a, q) => a + q.w, 0), k = Math.min(1, W / all * 1.4); this.mx = x / W; this.mz = z / W; this.lean = [clamp(-this.mx * .85 * k, -.13, .13), clamp(this.mz * .45 * k, -.13, .13)]; const e = this.off(); ui.gauge('b', { label: 'Balance', v: 1 - e, text: e < .12 ? 'Steady' : Math.abs(this.mx) / .19 > Math.abs(this.mz) / .36 ? 'It leans to one side' : this.mz > 0 ? 'Too heavy at one end' : 'Too heavy at the other end' }); }
  off() { return clamp(Math.hypot((this.mx || 0) / .19, (this.mz || 0) / .36)); }
  done9() { ui.gauge('n', { label: 'Loaded', v: 1, text: `${this.L.length} of ${this.L.length}` }); const s = clamp(1.02 - .85 * this.off() - .13 * (this.crush || 0) - .06 * (this.topple || 0), .1, 1); ui.hint(''); sfx('rope' in sfx ? 'rope' : 'swish', .5); ui.flash(s > .9 ? 'It stands like a house.' : s > .7 ? 'That will get there.' : s > .45 ? 'It will rattle a bit.' : 'I wouldn’t want to drive behind it.', s > .7 ? 'good' : ''); this.end(s, 1.3); }
  drop() { super.drop?.(); if (this.bed) { this.cart.remove(this.bed); this.bed.traverse(o => o.geometry?.dispose?.()); } this.cart.rotation.set(0, this.ry, 0); }
}
JOB.load = Load;
// L: what is to be loaded, piece by piece. done(q): how well it was done
export const loadCart = (I, L, o) => work(I, 'load', { n: 'Loading the cart', sub: o.sub || '', quit: () => { }, ...o, L, done: q => { shut(I); o.done(q); } });
void TAU;
