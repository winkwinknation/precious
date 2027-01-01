// The trial of the Clothmakers (guilds3.js), and their paid work every third day: a costume on its stand that doesn't fit. You put it right by eye before the candle has burnt down, because then the curtain goes up.
// Folds that go across: too tight. Folds that hang down: too wide. The hem has to end at the brass pointer, and the sleeve at the red thread. From the third rank on everything hangs together: whoever changes the waist moves the hem as well, so it pays to work from the top down.
import { THREE, V3, PI, TAU, clamp, lerp, smooth, noise3, input } from './core.js';
import { Macro, add, cyl, M } from './craft_smelt.js';
import { std, leave } from './craft_lab.js';
import { mat } from './tex.js';
import { lathe } from './designs.js';
import { craft as ui } from './ui.js';
import { sfx, stopLoops } from './audio.js';
import { SewBench } from './craft_sew.js';
import { CUT } from './cloth.js';
import { manly } from './clothmesh.js';

const say = (t, m) => input.touch ? t : m, low = () => innerHeight < 520, glow = (c, a = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: a, depthWrite: false, depthTest: false }), W = (f, c, p, d, s = 3) => ({ f, c, ...(p ? { p, d, s } : {}) });
const WHO = { shoulder: ['The shoulders', 1], chest: ['The chest', 0], waist: ['The waist', 0], sleeve: ['The sleeves', 1], hem: ['The hem', 0] }, ORDER = Object.keys(WHO), LINK = { shoulder: ['sleeve', .45], chest: ['waist', .30], waist: ['hem', .38] };
const N = [0, 3, 3, 4, 5, 5], TOL = [0, .25, .21, .18, .155, .14], TIME = [0, 80, 70, 75, 80, 68];
// What hangs in Ottoline's wardrobe: the cut, whose it is, what is different about it, and whether it is rather too big (1) or too small (-1) today. In the order of jobL and jobY in guilds3.js
const COSTUME = [
  ['cldress', 'The eldest daughter’s dress', { m: W('damask', 0x8f2d22), s: 'straight', sl: 1.75, n: 'square', f: .6 }, 1], ['cldress', 'The youngest daughter’s dress', { m: W('cotton', 0xc79a3a, 9, 0x8f2d22), s: 'puff', f: .6 }, -1],
  ['cldress', 'The Queen’s dress', { m: W('velvet', 0x27365c), m3: W('lace', 0xf1ece0), s: 'bell', sl: 1.8, n: 'square', f: .7, g: .7, l: .92 }, -1], ['cldress', 'The widow’s dress', { m: W('silk', 0x5e3a62), s: 'straight', sl: 1.85, n: 'high', f: .45 }, 0],
  ['cljacket', 'The miller’s Sunday jacket', { m: W('wool', 0x4f7a42, 4, 0xd9cfb6, 4) }, -1], ['cljacket', 'The soldier’s jacket', { m: W('wool', 0x38639a), m3: W('wool', 0xc79a3a), b: 'double' }, 1],
  ['clcoat', 'The devil’s coat', { m: W('velvet', 0x641c22), m3: W('silk', 0x17161a) }, 0], ['clcoat', 'The old king’s coat', { m: W('damask', 0x3a3560), m3: W('velvet', 0xc79a3a) }, 1],
];

// o: { r: how hard, 1 to 5, which: the number of the costume, or any of them, sub, title, onDone({ ok, q, why }), onCancel }
export class Pins extends Macro {
  constructor(o) {
    super({ fov: 30 }); this.o = o; const r = this.r = clamp(o.r || 1, 1, 5), [d, n, x, sg] = COSTUME[o.which ?? Math.floor(Math.random() * COSTUME.length)]; this.g = { ...structuredClone(CUT[d].g), ...x }; this.man = manly(this.g); this.K9 = 6; this.ease = 3.6; this.dofA = 2.5; this.tol = TOL[r]; this.T = this.T0 = TIME[r];
    this.key.position.set(-9, 24, 12); this.key.intensity = 2.6; this.key.distance = 90; this.key.angle = .8; this.key.shadow.camera.far = 60; this.rim.intensity = .8; this.fillL = new THREE.DirectionalLight(0xdfe8f4, .30); this.fillL.position.set(6, 16, 12); this.scene.add(this.fillL); this.scene.background = new THREE.Color(.018, .013, .011);
    const G = this.G9 = new THREE.Group(); this.scene.add(G); this.mount(G); this.form.updateMatrixWorld(true); this.candle(G); this.marks();
    const all = ORDER.filter(k => k !== 'sleeve' || this.g.s !== 'none'), rest = all.filter(k => k !== 'waist' && k !== 'hem').sort(() => Math.random() - .5), on = ['waist', 'hem', ...rest].slice(0, N[r]); this.spots = ORDER.filter(k => on.includes(k)); this.val = {}; for (const k of this.spots) this.val[k] = (sg ? Math.random() < .82 ? sg : -sg : Math.random() < .5 ? -1 : 1) * lerp(.5, .95, Math.random()); this.bend(); this.pn = {}; this.fi = 0;
    this.rg = this.spots.map(k => { const m = new THREE.Mesh(new THREE.TorusGeometry(.30, .026, 8, 44), glow([2.4, 2.2, 1.7], .8)), i = new THREE.Mesh(new THREE.CircleGeometry(.30, 32), glow([1.6, 1.4, 1.0], .10)); m.add(i); m.renderOrder = 9; i.renderOrder = 8; m.userData = { k }; m.position.copy(this.place(k)); this.scene.add(m); return m; });
    if (this.thread) this.thread.visible = this.spots.includes('sleeve'); this.ph = 'work'; ui.show(o.title || n, o.title ? n : o.sub || n, ['Put it right', 'The curtain goes up']); ui.step(0); this.back(1);
    ui.hint(`${say('Tap', 'Click')} a ring to go there. Folds that go across mean too tight, folds that hang down mean too wide.${this.r > 2 ? ' What you change further up moves what hangs below it.' : ''}`);
  }
  backdrop() { this.table = new THREE.Group(); this.scene.add(this.table); this.candles = []; }
  // the candle on its iron stand
  candle(G) {
    const q = this.cd = new THREE.Group(), iron = std(0x1b191a, .55, .7); q.position.set(4.9, 0, -.6); G.add(q); add(q, lathe([[0, 0], [.95, 0], [.98, .08], [.30, .20], [.12, .34], [.085, .8], [.085, 5.2], [.14, 5.3], [.60, 5.42], [.64, 5.52], [.58, 5.50], [.2, 5.44], [0, 5.44]], 40), iron); this.wax = add(q, cyl(.20, .215, 1, 26), new THREE.MeshStandardMaterial({ color: 0xf0e2bd, roughness: .5, emissive: 0x6a3a10, emissiveIntensity: .5 }), 0, 5.44, 0);
    const f = this.fl = new THREE.Mesh(lathe([[0, 0], [.045, .03], [.085, .11], [.080, .20], [.045, .33], [.012, .46], [0, .50]], 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(7, 3.4, 1.0), transparent: true, opacity: .95 })); q.add(f); this.wick = add(q, cyl(.012, .012, .12, 6), std(0x0c0806, 1)); const l = this.cl9 = new THREE.PointLight(0xffa858, 60, 34, 1.5); q.add(l); this.burn(1);
  }
  burn(k) { const h = .10 + 1.55 * k, y = 5.44 + h; this.wax.scale.y = h; this.wax.position.y = 5.44 + h / 2; this.wick.position.y = y + .05; this.fl.position.y = y + .07; this.cl9.position.y = y + .4; }
  // What to measure by: a stand with a brass pointer for the hem, and a red thread where the sleeve has to end
  marks() {
    const p = this.p0, f = this.form; let R = 0; for (let i = 0; i < p.length; i += 3) { const x = p[i], z = p[i + 2]; if (p[i + 1] < this.hemY9 + .05) { const a = Math.atan2(x, z); if (a < -.5 && a > -1.0) R = Math.max(R, Math.hypot(x, z)); } }
    const a = -.75, at = d => [Math.sin(a) * d, Math.cos(a) * d], brass = M.brass?.() || std(0xc79a4a, .3, .92), y = this.hemY9, [bx, bz] = at(R + .17), rod9 = add(f, lathe([[0, 0], [.055, 0], [.057, .008], [.014, .018], [.007, .03], [.006, y + .09], [.011, y + .10], [.008, y + .12], [0, y + .125]], 24), brass, bx, 0, bz);
    const t = new THREE.Group(); t.position.set(bx, y, bz); t.rotation.y = a + PI; const r = add(t, cyl(.0032, .0032, .13, 8), brass, 0, 0, .065); r.rotation.x = PI / 2; const c = add(t, new THREE.ConeGeometry(.010, .034, 12), new THREE.MeshStandardMaterial({ color: 0xc02818, roughness: .4, emissive: 0x5a0c04 }), 0, 0, .144); c.rotation.x = PI / 2; add(t, cyl(.012, .012, .018, 14), brass); f.add(t); this.aids = [rod9, t];
    if (this.arm9) { const [cx, cz, q] = this.arm9, o = this.thread = add(f, new THREE.TorusGeometry(q + .018, .0034, 8, 44), new THREE.MeshStandardMaterial({ color: 0xc02818, roughness: .6, emissive: 0x5a0c04 }), cx, this.armY9, cz); o.rotation.x = PI / 2; }
  }
  place(k) { const y = this.at(k) + (k === 'hem' ? .05 : k === 'sleeve' ? .03 : 0), p = k === 'sleeve' && this.arm9 ? V3(this.arm9[0], y, this.arm9[1] + this.arm9[2]) : (k === 'hem' ? [.12, .09, .15, 0] : k === 'shoulder' ? [.09] : [0]).reduce((q, x) => q || (p => p?.z > 0 ? p : null)(this.cast(x, y)), null) || V3(0, y, .2); return this.form.localToWorld(p.clone().add(V3(0, 0, .03))); }
  btns() { leave(this.o, [...(this.k ? [{ label: 'Step back', key: 'E', code: 'KeyE', fn: () => this.back() }] : []), { label: 'Raise the curtain', pri: 1, fn: () => this.end(0) }]); }
  back(snap) { this.k = null; const [m, d] = this.far9(); this.cam([1.2, m + 1.4, d], [low() ? 0 : .6, m, 0], snap); if (!snap) { sfx('leaf'); ui.hint(`${say('Tap', 'Click')} the next ring. When you think that everything fits, raise the curtain.`); } this.btns(); }
  far9() { const a = this.hemY9 * 6, b = this.nk * 6; return [(a + b) / 2 - .45, (b - a) * 2.7 + 1]; }
  go(k) { this.k = k; this.fi = this.spots.indexOf(k); const y = this.at(k) * 6, side = k === 'sleeve', up = k === 'hem' || side; sfx('tick'); this.cam([side ? 4.2 : k === 'hem' ? 2.9 : 1.6, y + 1.2, up ? 9.5 : 8.4], [side ? 1.25 : k === 'hem' ? .8 : 0, y + (up ? .4 : 0), 0]); ui.hint(up ? `${WHO[k][0]}. ${say('Push', 'Drag')} up or down, until ${side ? 'the sleeve ends at the red thread' : 'the hem is level with the red tip'}.` : `${WHO[k][0]}. ${say('Push outwards to let it out, or inwards to take it in', 'Drag to the right to let it out, or to the left to take it in')}, until the folds are gone.`); this.btns(); }
  near(x, y) { let b = null, bd = input.touch ? 64 : 46; for (const m of this.rg) { const v = m.position.clone().project(this.camera), d = Math.hypot((v.x - x) * innerWidth / 2, (v.y - y) * innerHeight / 2); if (d < bd) { bd = d; b = m.userData.k; } } return b; }
  move(k, dv) { this.val[k] += dv; const l = this.r > 2 && LINK[k]; if (l && this.spots.includes(l[0])) this.val[l[0]] = clamp(this.val[l[0]] + dv * l[1], -1.1, 1.1); this.bend(); for (const q of [k, l?.[0]]) for (const p of this.pn[q] || []) p.visible = false; }
  fixed(k) { for (const p of this.pn[k] || []) p.removeFromParent(); const n = (this.pins ||= []).length; this.pin(k); this.pn[k] = this.pins.slice(n); }
  after(s, fn) { clearTimeout(this.wait); this.wait = setTimeout(() => { if (!this.dead) fn(); }, s * 1000); }
  dispose() { this.dead = 1; clearTimeout(this.wait); super.dispose(); }
  update(dt) { dt = Math.min(dt, .05); if (!this.dead) this.run(dt); this.base(dt); }
  run(dt) {
    const f = .86 + .2 * noise3(this.t * 5, 3, 1), lit = this.T > 0 ? 1 : 0; this.fl.visible = !!lit; this.fl.scale.set(1, f, 1); this.cl9.intensity = lit * 60 * f; if (this.up9) { this.up9 += dt; const c = this.cur9; if (c) c.position.y = 24 * smooth(.2, 2.6, this.up9); if (this.won9) this.sway(1); }
    for (const m of this.rg) { const on = m.userData.k === this.k, d = m.position.distanceTo(this.camera.position); m.visible = this.ph === 'work' && !on; m.quaternion.copy(this.camera.quaternion); m.scale.setScalar(d / 21 * (1 + .07 * Math.sin(this.t * 3.2 + m.userData.k.length))); }
    if (this.ph !== 'work') return; if (this.hot || this.t > 9) this.T -= dt; this.burn(clamp(this.T / this.T0)); ui.gauge('a', { label: 'The candle', v: clamp(this.T / this.T0), text: this.T < 16 ? `${Math.max(0, Math.ceil(this.T))}` : '' }); if (this.T <= 0) return this.end(1);
    const k = this.k, up = k === 'hem' || k === 'sleeve', c = up ? -input.y : input.x * (this.camera.aspect || 1.7), T = this.to; if (T) { const v = this.val[T.k], d = T.w - v; if (Math.abs(d) > .004) { this.move(T.k, d * (1 - Math.exp(-dt * 16))); if (Math.abs(d) > .05 && Math.random() < dt * 5) sfx('leaf'); } else if (T.end) { this.move(T.k, d); this.to = null; sfx('set'); this.fixed(T.k); } } // the cloth follows the hand, and goes on for as long as it has to after the hand has let go
    if (input.press) { this.settle(); this.hot = 1; this.fg = { c, x: input.x, y: input.y, v: k ? this.val[k] : 0, far: 0 }; } const F = this.fg; if (!F) return; if (k) { const d = (c - F.c) * (input.touch ? 2.1 : 2.4); F.far = Math.max(F.far, Math.abs(d)); if (F.far >= .03) this.to = { k, w: clamp(F.v + d, -1.1, 1.1), end: !input.down }; }
    if (!input.down) { this.fg = null; if (F.far < .03) { const q = this.near(F.x, F.y); if (q && q !== k) this.go(q); } }
  }
  settle() { const T = this.to; this.to = null; if (T) { this.move(T.k, T.w - this.val[T.k]); this.fixed(T.k); } }
  ok(k) { return Math.abs(this.val[k]) <= this.tol; }
  // The curtain goes up, and everybody can see it: one place after the other, from the top down
  end(late) {
    if (this.ph !== 'work') return; this.settle(); this.ph = 'end'; stopLoops(); ui.clear(); ui.hint(''); ui.buttons([]); ui.step(1); const L = this.spots, bad = L.filter(k => !this.ok(k)), [m9, d9] = this.far9(), q = clamp(L.reduce((a, k) => a + clamp(1.04 - Math.max(0, Math.abs(this.val[k]) - .03) * 3.2), 0) / L.length); this.k = null; this.up9 = .001; for (const o of [this.thread, ...(this.aids || [])]) if (o) o.visible = false; this.cam([.6, m9 + 1, d9 * .92], [low() ? 0 : .4, m9, 0]); this.lights(); sfx(late ? 'dull' : 'quest'); ui.flash(late ? 'The candle is out' : 'The curtain goes up', late ? 'bad' : 'good');
    const word = k => { const v = this.val[k], [n, p] = WHO[k]; return this.ok(k) ? `${n} ${p ? 'sit' : 'sits'}` : `${n} ${p ? 'are' : 'is'} ${this.word(k, v).toLowerCase()}`; }, show = i => { const k = L[i]; if (!k) return this.after(.7, () => { const ok = !bad.length; sfx(ok ? 'done' : 'dull'); if (ok) { sfx('clap'); this.won9 = 1; } ui.flash(ok ? 'It fits' : 'It doesn’t fit yet', ok ? 'good' : 'bad'); this.after(1.5, () => this.o.onDone({ ok, q, why: ok ? '' : late ? 'late' : bad.length === 1 && bad[0] === 'hem' && this.r > 2 ? 'hem' : 'folds' })); }); sfx(this.ok(k) ? 'good' : 'dull'); ui.flash(word(k).replace(/ it sits$/, ' sits'), this.ok(k) ? 'good' : 'bad'); this.after(.95, () => show(i + 1)); }; this.after(1.5, () => show(0));
  }
  lights() { // what is behind the curtain: the footlights, the people in their rows, and two balconies with lamps
    const g = this.foot = new THREE.Group(), on = new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 3, 1.2) }), s = new THREE.SphereGeometry(.10, 12, 8), spot = (x, y, z, k = 1) => { const b = new THREE.Mesh(s, on); b.position.set(x, y, z); b.scale.setScalar(k); g.add(b); }, gold = std(0x9a7434, .5, .5, { emissive: 0x2a1a08 }), red = std(0x4c1614, .9, 0, { side: THREE.DoubleSide, emissive: 0x1c0605 }), M4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), r = Math.random; for (let i = 0; i < 13; i++) spot((i - 6) * 1.9, .25, -10.5);
    for (const [y, R] of [[6.4, 27], [11.6, 29]]) { for (const [dy, h, m, k] of [[0, 1.7, red, 1], [.92, .14, gold, .996], [-.9, .12, gold, .996]]) { const c = new THREE.Mesh(new THREE.CylinderGeometry(R * k, R * k * .985, h, 56, 1, true, PI - 1.1, 2.2), m); m.side = THREE.DoubleSide; c.position.set(0, y + dy, 3); g.add(c); } for (let i = 0; i < 13; i++) { const a = (i - 6) * .17; spot(Math.sin(a) * (R - .5), y + .35, 3 - Math.cos(a) * (R - .5), .8); } }
    const L = []; for (let j = 0; j < 5; j++) for (let i = 0; i < 17 + j * 2; i++) if (r() > .10) L.push([(i - 8 - j) * (1.45 + j * .06) + (j % 2) * .7 + (r() - .5) * .45, -.95 + j * .30 + r() * .30, -13.4 - j * 1.6, .82 + r() * .26]); for (const [y, R] of [[7.9, 28.2], [13.1, 30.2]]) for (let i = 0; i < 24; i++) { const a = (i - 11.5) * .088 + (r() - .5) * .02; L.push([Math.sin(a) * R, y + r() * .2, 3 - Math.cos(a) * R, 1]); }
    const head = new THREE.InstancedMesh(new THREE.SphereGeometry(.36, 14, 10), std(0xffffff, .9, 0), L.length), body = new THREE.InstancedMesh(new THREE.SphereGeometry(.74, 14, 10), std(0xffffff, .95, 0), L.length), C = new THREE.Color(), any = A => A[Math.floor(r() * A.length)]; for (let i = 0; i < L.length; i++) { head.setColorAt(i, C.set(any([0x2a1a12, 0x3a2416, 0x17110e, 0x4a3420, 0x5a5048, 0x6a4a24, 0x3c1612, 0x54483a]))); body.setColorAt(i, C.set(any([0x2c1214, 0x14202c, 0x18261a, 0x2e2418, 0x241628, 0x1c1a1a, 0x38281a]))); } this.crowd = { L, head, body, M4, q0 }; g.add(head, body); this.sway(0); this.G9.add(g);
  }
  sway(k) { const { L, head, body, M4, q0 } = this.crowd, v = V3(), w = V3(); L.forEach(([x, y, z, c], i) => { const up = k * .10 * Math.max(0, Math.sin(this.t * 9 + i * 2.4)); head.setMatrixAt(i, M4.compose(v.set(x, y + 1.0 + up, z), q0, w.set(c, c * 1.15, c))); body.setMatrixAt(i, M4.compose(v.set(x, y + .06 + up * .6, z), q0, w.set(c, c * .82, c * .6))); }); head.instanceMatrix.needsUpdate = body.instanceMatrix.needsUpdate = true; }
  auto() { this.to = null; for (const k in this.val) this.val[k] = 0; this.bend(); this.end(0); }
}
for (const k of ['mount', 'arms9', 'curtain', 'band', 'bend', 'at', 'word', 'cast', 'pin']) Pins.prototype[k] = SewBench.prototype[k];
void mat; void TAU;
