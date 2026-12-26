// Brass for clocks: melt copper, stir in calamine before the zinc goes up in smoke, pour it on to a casting stone, and hammer the plate flat.
// Melting, pouring and cooling are the same as at the big furnace (craft_smelt.js). What goes in and what comes out is in clockwork.js.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, fbm3, input, look } from './core.js';
import { mat } from './tex.js';
import { Smelt, M, add, cyl } from './craft_smelt.js';
import { turnedRod } from './room.js';
import { rbox } from './props.js';
import { alloy } from './metal.js';
import { lathe } from './designs.js';
import { craft as ui } from './ui.js';
import { sfx, loop, stopLoops } from './audio.js';
import { clockSet } from './clockroom.js';

const YELLOW = [.644, .371, .08], brass = () => ({ ...alloy({ cu: 1 }), name: 'Brass', key: 'brass', c: YELLOW, mp: 930 }), HAND = 5, SLOW = 1.5, FAST = 4.6, FLAT = .13; // stirring: how fast is right, in lengths of the crucible a second
const W = 3.4, H = 1.95, NX = 68, NZ = 40;

export class Brass extends Smelt {
  // o: { cu, zn, n: sheets, sk, onDone({ q }), onCancel }
  constructor(o) {
    super({ ...o, sk: k => k === 'leave' ? 0 : (o.sk?.(k) || 0), grams: { cu: o.cu }, dirt: 0, furnace: { max: 1420, k: 1.55 }, moldCap: o.cu * 2 });
    this.mo = { sx: 1.75, sz: 1.0, d: .34, w: .44, flat: 1, m: mat('plaster2', { rep: [1, 1], color: 0x9c968c, id: 'caststone', norm: .8 }) };
    ui.show('Brass', `${Math.round(o.cu)} grams of copper, ${Math.round(o.zn)} grams of calamine`, ['Melt the copper', 'Stir in the calamine', 'Pour', 'Cool', 'Hammer it flat']); ui.step(0); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to work the bellows. Bring the copper into the green and keep it there.`); this.btns();
  }
  backdrop() { const s = this.scene, g = this.table = new THREE.Group(); g.add(clockSet()); s.add(g); this.candles = []; const w = new THREE.DirectionalLight(0xc4d8ff, .7); w.position.set(-4, 12, -14); s.add(w, w.target); for (const [x, y, z] of [[-9.2, 6.4, -5.6], [10.4, 6.4, -5.9]]) { const l = new THREE.PointLight(0xffc27a, 30, 34, 1.5); l.position.set(x, y, z); s.add(l); } }
  update(dt) {
    if (this.phase === 'mix') { this.mix(dt); this.base(dt); return; } if (this.phase === 'sheet') { this.sheet(dt); this.base(dt); return; }
    super.update(dt); if (this.phase === 'skim') this.toMix();
  }

  // ---------- 2. the calamine ----------
  toMix() {
    this.phase = 'mix'; this.skimmer.visible = false; ui.clear(); ui.step(1); ui.buttons([]); ui.hint(`${input.touch ? 'Drag' : 'Hold the mouse button and move'} in circles to stir the lumps under. Too slowly, and they burn on top. Too fast, and the zinc goes up in white smoke.`);
    const R = this.rod2 = new THREE.Group(), d = V3(.62, 2.6, .5).normalize(), a = V3(0, 0, 0), b = V3().addScaledVector(d, 5.6); turnedRod(R, mat('oak', { vc: false, rep: [1, 1], color: 0x8a6a48 }), [[.1, 0], [.115, .02], [.1, .3], [.095, 1]], a.toArray(), b.toArray(), 14); this.scene.add(R); this.rp = V3(.5, 0, 0); this.sv = 0; this.n = 0; this.left = 0; this.okT = this.allT = 0; this.lost = 0; this.C0 = this.F.mat.color.clone(); this.C1 = new THREE.Color(...YELLOW);
    const g = new THREE.IcosahedronGeometry(.13, 1), p = g.attributes.position, r = RNG(5); for (let i = 0; i < p.count; i++) { const k = .8 + .5 * noise3(p.getX(i) * 9, p.getY(i) * 9, p.getZ(i) * 9); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } g.computeVertexNormals(); this.lumpM = new THREE.MeshStandardMaterial({ color: 0xb9b2a4, roughness: .95 }); this.L = [...Array(13)].map(() => { const m = new THREE.Mesh(g, this.lumpM), a = r() * TAU, q = Math.sqrt(r()) * .82; m.castShadow = true; m.visible = false; m.userData = { a, q, s: .7 + r() * .8, y: 0, v: 0, t: r() }; m.rotation.set(r() * 6, r() * 6, 0); this.scene.add(m); return m; }); this.gap = .7;
  }
  top() { const F = this.F; return F.h[Math.floor(F.nz / 2) * F.nx + Math.floor(F.nx / 2)] || .7; }
  smoke(n, x = 0, z = 0) { for (let i = 0; i < n; i++) this.dust.add(x + (Math.random() - .5) * 1.1, 1.1, z + (Math.random() - .5) * 1.1, (Math.random() - .5) * .8, 1.6 + Math.random() * 2.2, (Math.random() - .5) * .8, { life: 1.1 + Math.random() * 1.3, size: .3, size1: 1.9, c: [.93, .95, .98], a: .15, drag: .9, fadeIn: .12 }); }
  mix(dt) {
    const F = this.F, mp = 1085; this.fireT = damp(this.fireT, mp + 170, 1.4, dt); F.update(dt, { wall: this.fireT, k: .9, rad: 0 }); loop('fire', .7); this.fireLook(dt);
    const p = this.hitPlane(.95), was = this.rp.clone(), on = input.down && p; if (p) { const q = Math.hypot(p.x, p.z); if (q > .86) { p.x *= .86 / q; p.z *= .86 / q; } input.lift = 34; if (on) { this.rp.x = damp(this.rp.x, p.x, 22, dt); this.rp.z = damp(this.rp.z, p.z, 22, dt); } } const y0 = this.top(), v = on ? Math.hypot(this.rp.x - was.x, this.rp.z - was.z) / Math.max(dt, .004) : 0; this.sv = damp(this.sv, v, 5, dt); this.rod2.position.set(this.rp.x, on ? y0 - .3 : y0 + .12, this.rp.z); if (on) F.stir(this.rp.x, this.rp.z, dt * 4);
    const c = (this.rp.x * was.z - this.rp.z * was.x) / Math.max(.08, this.rp.x ** 2 + this.rp.z ** 2), wd = 1 + .22 * this.K('kzinc'), lo = SLOW / wd, hi = FAST * wd, good = this.sv > lo && this.sv < hi;
    if (this.left <= 0) { // the next handful
      this.gap -= dt; if (this.gap < 0) { if (this.n >= HAND) return this.toStone(); this.n++; this.left = 1; this.gap = .5; sfx('coins', 2); for (const m of this.L) { m.visible = true; m.userData.y = 2.6 + m.userData.t * 1.6; m.userData.v = 0; } this.fell = 0; }
    } else if (this.fell) {
      this.allT += dt; if (good) this.okT += dt; const k = good ? .62 : this.sv <= lo ? .16 : .5; this.left -= dt * k; if (!good) { this.lost += dt * (this.sv >= hi ? .055 : .035); if (Math.random() < dt * (this.sv >= hi ? 34 : 16)) this.smoke(1, this.rp.x * .6, this.rp.z * .6); if ((!this.wn || this.t - this.wn > 2.4) && this.allT > 1) { this.wn = this.t; ui.flash(this.sv >= hi ? 'Too fast: the zinc is burning' : 'Keep stirring', 'bad'); } } else if (Math.random() < dt * 3) this.smoke(1, this.rp.x, this.rp.z);
      if (this.left <= 0) { sfx('good'); for (const m of this.L) m.visible = false; }
    }
    let down = 1; for (const m of this.L) { const u = m.userData; if (!m.visible) continue; if (u.y > y0 + .02 && !this.fell) { u.v -= 14 * dt; u.y += u.v * dt; down = 0; if (u.y <= y0) { u.y = y0; sfx('tick'); for (let i = 0; i < 4; i++) this.sparks.add(Math.cos(u.a) * u.q, y0 + .05, Math.sin(u.a) * u.q, (Math.random() - .5) * 2, 1.5 + Math.random() * 2, (Math.random() - .5) * 2, { life: .4, size: .03, c: [8, 4, 1], grav: 9 }); } } else u.y = y0 - .06 * (1 - this.left) + .02 * Math.sin(this.t * 3 + u.a * 5); u.a -= clamp(c, -.3, .3) * .8; u.q = clamp(u.q + (Math.random() - .5) * dt * .4, .1, .88); m.position.set(Math.cos(u.a) * u.q, u.y, Math.sin(u.a) * u.q); m.scale.setScalar(u.s * (this.fell ? .3 + .7 * clamp(this.left) : 1)); m.rotation.y += dt * this.sv * .5; } if (down) this.fell = 1; { const g = smooth(0, 1, 1 - this.left) * .8; this.lumpM.emissive.setRGB(g * .9, g * .28, g * .04); }
    const done = clamp((this.n - Math.max(0, this.left)) / HAND); this.F.mat.color.lerpColors(this.C0, this.C1, done); ui.gauge('s', { label: 'Stirring', v: this.sv / 7, zone: [lo / 7, hi / 7], text: this.sv < lo ? 'Too slow' : good ? 'Just right' : 'Too fast' }); ui.gauge('z', { label: 'Zinc in the copper', v: done, text: `${this.n} of ${HAND} handfuls` });
  }
  toStone() {
    this.mixQ = clamp(this.okT / Math.max(.5, this.allT) * 1.08 - this.lost * .5 * (1 - .3 * this.K('kzinc'))); this.rod2.visible = false; for (const m of this.L) m.visible = false; this.al = brass(); this.F.mat.color.copy(this.C1); this.F.al = this.al; ui.flash(this.mixQ > .8 ? 'Golden all the way through' : this.mixQ > .5 ? 'It has turned yellow' : 'A little pale', this.mixQ > .5 ? 'good' : 'bad'); this.phase = 'skim'; this.clean = 0; this.toPour(); ui.hint(`Hold ${input.touch ? 'your finger down' : 'the mouse button'} to tip the crucible, let go to ease it back. A steady stream makes a plate without holes.`);
  }

  // ---------- 5. hammer the plate ----------
  toIngot() {
    this.phase = 'sheet'; ui.clear(); ui.step(4); ui.buttons([]); stopLoops(); this.MF.mesh.visible = false; this.mold.visible = false; this.cru.visible = false; look.haze = 0;
    const s = this.scene, G = this.sh = new THREE.Group(); G.position.set(0, 0, 0); s.add(G); { const w = W + 1.1, d = H + 1.0; add(G, rbox(w, .9, d, .12), M.steel(), 0, .47, 0); add(G, rbox(w + .5, .3, d + .4, .08), M.iron(), 0, .13, 0); }
    const g = this.pg = new THREE.PlaneGeometry(W, H, NX, NZ); g.rotateX(-PI / 2); const n = this.N = g.attributes.position.count, r = RNG(3 + Math.floor(this.poring * 90)), o = r() * 60; this.Y = new Float32Array(n); this.hit = new Float32Array(n); this.X0 = g.attributes.position.array.slice(); this.edge = new Float32Array(n); const P = this.X0; for (let i = 0; i < n; i++) { const x = P[i * 3], z = P[i * 3 + 2], ex = Math.min(1, (W / 2 - Math.abs(x)) / .09), ez = Math.min(1, (H / 2 - Math.abs(z)) / .09); this.edge[i] = Math.sqrt(clamp(Math.min(ex, ez))); this.Y[i] = .23 + .1 * fbm3(x * 1.1 + o, z * 1.1, 3, 3) + .035 * noise3(x * 5 + o, z * 5, 1); }
    g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); this.plate = add(G, g, new THREE.MeshStandardMaterial({ metalness: 1, roughness: .3, vertexColors: true, side: THREE.DoubleSide }), 0, .92, 0); this.shape();
    const K = this.ham = new THREE.Group(), q = add(K, lathe([[0, 0], [.3, .01], [.36, .05], [.37, .12], [.3, .3], [.24, .42], [.24, .86], [.3, .96], [.31, 1.12], [.27, 1.2], [0, 1.22]], 36), M.steel()); void q; turnedRod(K, M.handle(), [[.1, 0], [.085, .1], [.1, .5], [.125, .8], [.1, 1]], [0, .64, .1], [1.3, .92, 3.8], 16); s.add(K); this.hp = V3(0, 0, 0); this.ht = 1; this.blows = 0;
    this.cam([0, 6.2, 5.2], [0, .75, .1]); this.key.intensity = 12; this.fire.intensity = 0; ui.hint(`${input.touch ? 'Hold your finger on' : 'Hold the mouse button over'} the dark, high places until the whole plate is bright and flat. If you hammer one place for too long, it gets thin.`);
  }
  shape() {
    const p = this.pg.attributes.position, c = this.pg.attributes.color, Y = this.Y; for (let i = 0; i < this.N; i++) { const h = Y[i], e = this.edge[i], gr = 1 + .055 * clamp((.26 - h) / .13), k = this.hit[i], hi = clamp((h - FLAT - .02) / .11), t = lerp(.16 + .16 * (1 - hi), 1, k * (1 - .8 * hi)); p.setXYZ(i, this.X0[i * 3] * gr, h * (.1 + .9 * e), this.X0[i * 3 + 2] * gr); c.setXYZ(i, YELLOW[0] * lerp(t, 1.12, k * .25), YELLOW[1] * t, YELLOW[2] * t * .9); } p.needsUpdate = c.needsUpdate = true; this.pg.computeVertexNormals();
  }
  sheet(dt) {
    if (this.shown) return; const p = this.hitPlane(1.1), on = p && Math.abs(p.x) < W / 2 + .3 && Math.abs(p.z) < H / 2 + .3; if (p) { this.hp.x = damp(this.hp.x, clamp(p.x, -W / 2, W / 2), 20, dt); this.hp.z = damp(this.hp.z, clamp(p.z, -H / 2, H / 2), 20, dt); } input.lift = 30; const T = .3 / (1 + .25 * this.K('w:swift') + .1 * this.K('kpot')), hold = (input.down || input.k.Space) && on; if (hold || this.ht < 1) { const was = this.ht; this.ht += dt / T; if (was < .55 && this.ht >= .55) this.blow(this.hp.x, this.hp.z); if (this.ht >= 1 && hold) this.ht = 0; } else this.ht = 1;
    const t = this.ht, up = t < .55 ? 1 - smooth(0, .55, t) ** 1.6 : smooth(.55, 1, t); this.ham.position.set(this.hp.x, 1.06 + up * 1.15, this.hp.z); this.ham.rotation.set(-up * .28, 0, up * .1);
    if (this.chk) { this.chk = 0; let ok = 0, thin = 0, high = 0; for (let i = 0; i < this.N; i++) { const h = this.Y[i]; if (h < FLAT + .03) ok++; thin += Math.max(0, FLAT - .035 - h); high += Math.max(0, h - FLAT - .02); } this.ok = ok / this.N; this.even = clamp(1 - thin / this.N / .022 - high / this.N / .06); if (this.ok > .8 && !this.bt) { this.bt = 1; ui.buttons([{ label: 'That is flat enough', fn: () => this.end() }]); } if (this.ok > .972) return this.end(); }
    ui.gauge('f', { label: 'Flat and bright', v: this.ok || 0, zone: [.95, 1], text: Math.round((this.ok || 0) * 100) + '%' }); ui.gauge('e', { label: 'Even', v: this.even ?? 0, text: (this.even ?? 0) > .85 ? 'Very even' : (this.even ?? 0) > .6 ? 'Even' : 'Bumpy' });
  }
  blow(x, z) {
    this.blows++; const Y = this.Y, P = this.X0, R = .5; for (let i = 0; i < this.N; i++) { const a = P[i * 3] - x, b = P[i * 3 + 2] - z, d = (a * a + b * b) / R / R; if (d > 1) continue; const w = (1 - d) ** .6; Y[i] = Y[i] > FLAT ? Y[i] - (Y[i] - FLAT + .004) * .62 * w : Math.max(.05, Y[i] - .0055 * w * w); this.hit[i] = Math.min(1, this.hit[i] + .55 * w); } this.shape(); this.chk = 1; sfx('hammer', .75 + Math.random() * .2); this.shake = .07; for (let i = 0; i < 3; i++) this.dust.add(x + (Math.random() - .5) * .5, 1.15, z + (Math.random() - .5) * .5, (Math.random() - .5) * 2, .8 + Math.random(), (Math.random() - .5) * 2, { life: .5, size: .04, c: [.12, .09, .06], a: .8, grav: 7 });
  }
  end() {
    if (this.shown) return; this.shown = 1; this.ham.visible = false; ui.clear(); ui.buttons([]); sfx('done'); const q = clamp(.4 * this.mixQ + .24 * this.poring + .36 * (this.even ?? 0) - Math.min(.15, this.over * .012 + this.spill * .1)), n = this.o.n, r = this.res = { q: Math.round(q * 1000) / 1000 };
    ui.reveal({ name: 'Brass', grade: q > .88 ? 'As good as brass can be' : q > .7 ? 'Good brass' : q > .45 ? 'Useful brass' : 'Rough brass', bars: [['Mixing', this.mixQ], ['Pouring', this.poring], ['Hammering', this.even ?? 0]], text: `${n} sheets for wheels and plates, judged ${Math.round(q * 100)}.`, buttons: [{ label: 'Take the sheets', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(r) }] });
  }
}
void cyl;
