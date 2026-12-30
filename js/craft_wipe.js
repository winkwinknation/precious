// Soot: the ninth flue, and the seven panes that stood in it (glasstale.js). With a brush or a wet cloth you rub away whatever covers something.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, damp, noise3, input } from './core.js';
import { mat, light } from './tex.js';
import { Macro, add, M } from './craft_smelt.js';
import { std, leave } from './craft_lab.js';
import { rbox, canvas, tex } from './props.js';
import { craft as ui } from './ui.js';
import { sfx, loop } from './audio.js';
import { leaded } from './windowglass.js';

const say = (m, t) => input.touch ? t : m, NUM = ['One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight'];
// A layer of soot on a flat thing. The picture and the numbers fade by the same rule
class Soot {
  constructor(W, H, seed) {
    const lo = light(), k = lo ? 74 : 120, [c, x] = canvas(Math.round(W * k), Math.round(H * k)), r = RNG(seed), w = c.width, h = c.height; Object.assign(this, { W, H, k, x }); x.fillStyle = '#0d0b0a'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) { const v = 8 + r() * 26; x.fillStyle = `rgba(${v + 5},${v + 2},${v},${.10 + r() * .22})`; const s = (1 + r() * r() * 9) * k / 60; x.beginPath(); x.ellipse(r() * w, r() * h, s, s * (.5 + r()), r() * 3, 0, TAU); x.fill(); } for (let i = 0; i < 26; i++) { const X = r() * w, Y = r() * h; x.strokeStyle = 'rgba(46,40,36,.25)'; x.lineWidth = 1 + r() * 3; x.beginPath(); x.moveTo(X, Y); x.lineTo(X + (r() - .5) * 20, Y + (.1 + r() * .4) * h); x.stroke(); }
    this.t = tex(c, 1); this.t.wrapS = this.t.wrapT = THREE.ClampToEdgeWrapping; this.m = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshStandardMaterial({ map: this.t, transparent: true, roughness: 1, depthWrite: false })); this.m.receiveShadow = true; this.m.renderOrder = 4; this.nx = 22; this.ny = Math.max(8, Math.round(22 * H / W)); this.a = new Float32Array(this.nx * this.ny).fill(1);
  }
  // one touch at u, v (from the middle), with radius r. Gives back how much came off, as a share of everything
  dab(u, v, r, k, hairs) {
    const { x, k: q } = this, X = (u + this.W / 2) * q, Y = (this.H / 2 - v) * q, R = r * q; x.globalCompositeOperation = 'destination-out'; const spot = (a, b, c, p) => { const g = x.createRadialGradient(a, b, 0, a, b, c); g.addColorStop(0, `rgba(0,0,0,${p})`); g.addColorStop(.55, `rgba(0,0,0,${p * .8})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(a, b, c, 0, TAU); x.fill(); }; spot(X, Y, R, k); if (hairs) for (let i = 0; i < hairs; i++) spot(X + (Math.random() - .5) * 1.5 * R, Y + (Math.random() - .5) * R, R * .16, k * .7);
    x.globalCompositeOperation = 'source-over'; this.t.needsUpdate = true; let off = 0; const { nx, ny, a } = this; for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const d = Math.hypot(((i + .5) / nx - .5) * this.W - u, ((j + .5) / ny - .5) * this.H - v) / r; if (d >= 1) continue; const n = j * nx + i, w = d < .55 ? 1 - .36 * d : .8 * (1 - d) / .45, b = a[n] * (1 - k * w); off += a[n] - b; a[n] = b; } return off / a.length;
  }
  free() { let n = 0; for (const v of this.a) if (v < .2) n++; return n / this.a.length; }
  dispose() { this.t.dispose(); this.m.geometry.dispose(); this.m.material.dispose(); }
}

const PW = 2.5, PH = 4.0, BW = 5.0, BH = 4.0;
export class Wipe extends Macro {
  // o: { wall: 1 the flue | list: [{ F the picture, n the master }], title, sub, onDone, onCancel }
  constructor(o) { super({ fov: 32, set: !o.wall }); this.o = o; this.n = 0; this.tw = 0; this.dirt = 0; this.dip = 0; this.fr = 0; ui.show(o.title, o.sub, o.wall ? ['The soot', 'The bricks'] : o.list.map(q => q.n)); o.wall ? this.makeWall() : this.makePanes(); leave(o, o.wall ? [] : [{ label: 'Dip the cloth', pri: 1, key: 'E', code: 'KeyE', fn: () => this.wet() }]); ui.step(0); }

  // ---------- the flue ----------
  makeWall() {
    const s = this.scene, R = RNG(9), nm = mat('plaster').normalMap, bk = (c, k = 1) => { const m = Object.assign(std(c, .96), { normalMap: nm, normalScale: new THREE.Vector2(1.1, 1.1) }); m.color.multiplyScalar(k); return m; }, CL = [0x7d4a38, 0x6f4032, 0x88553f, 0x633a2e], brick = CL.map(c => bk(c)), dirty = [.10, .22, .42].map(k => CL.map(c => bk(c, k))), mort = std(0x9a8d7c, .98), dark = std(0x050403, 1); this.key.position.set(2.5, 9, 12); this.key.intensity = 5.2; this.key.angle = .5; this.key.target.position.set(0, 2.4, -2); this.fire.color.set(0xffdcb4); this.fire.position.set(1.8, 3.6, 2.2); this.fire.intensity = 13;
    // the back of the flue: bricks in rows, five of them loose, and a hollow behind those
    const row = .50, len = 1.0, G = rbox(len - .05, row - .05, .5, .03), L = [[], [], [], []], O = new THREE.Object3D(); this.loose = []; const LO = { '3,2': 1, '3,3': 1, '4,2': 1, '4,3': 1, '5,2': 1, '5,3': 1 }; for (let j = 0; j < 9; j++) for (let i = -1; i < 7; i++) { const x = (i - 2.5) * len + (j % 2 ? .5 : 0), y = .35 + j * row, z = -2 + (R() - .5) * .05, k = Math.floor(R() * 4); if (LO[j + ',' + i]) { const m = add(s, G, brick[k].clone(), x, y, z + .05, (R() - .5) * .03, (R() - .5) * .04, (R() - .5) * .02); m.userData = { i: this.loose.length }; this.loose.push(m); continue; } O.position.set(x, y, z); O.rotation.set((R() - .5) * .02, (R() - .5) * .02, 0); O.updateMatrix(); L[k].push(O.matrix.clone()); }
    L.forEach((q, k) => { const im = new THREE.InstancedMesh(G, brick[k], q.length); q.forEach((m, i) => im.setMatrixAt(i, m)); im.castShadow = im.receiveShadow = true; s.add(im); }); for (const [x, y, w, h] of [[0, .72, 9, 1.40], [0, 3.75, 9, 1.4], [-2.9, 2.2, 3.4, 2.4], [3.0, 2.2, 3.0, 2.4]]) add(s, new THREE.PlaneGeometry(w, h), mort, x, y, -1.86); add(s, rbox(4.6, 3.4, .1, .02), dark, 0, 2.3, -4.3);
    // the sides, the floor, and the frame of the door in front
    for (const q of [-1, 1]) add(s, rbox(.1, 5, 3.6, .02), dark, q * 3.16, 2.3, -.3); add(s, rbox(7, .5, 3.4, .02), dark, 0, 4.72, -.35);
    for (const q of [-1, 1]) for (let j = 0; j < 9; j++) for (let i = 0; i < 3; i++) add(s, G, dirty[i][(i + j) % 4], q * 3.0, .35 + j * row, -1.35 + i * len + (j % 2 ? .5 : 0), 0, PI / 2 + (R() - .5) * .03, 0); for (let i = 0; i < 7; i++) for (let j = 0; j < 4; j++) add(s, G, dirty[Math.min(2, j)][(i * 3 + j) % 4], (i - 3) * len + (j % 2 ? .5 : 0), .02, -1.5 + j * row * 1.02, PI / 2, 0, 0); const F = std(0x2c2a29, .62, .6); for (const q of [-1, 1]) add(s, rbox(.34, 5.0, .3, .05), F, q * 3.1, 2.3, 1.7); add(s, rbox(6.5, .34, .3, .05), F, 0, 4.75, 1.7); const D = new THREE.Group(); D.position.set(-3.2, 2.3, 1.8); D.rotation.y = -2.0; s.add(D); add(D, rbox(5.8, 4.6, .16, .06), F, 2.9, 0, 0); for (const y of [-1.4, 1.4]) add(D, rbox(2.4, .3, .1, .04), F, 1.2, y, .12);
    // what stands behind it: a flat crate with sacking in it
    const C = this.crate = new THREE.Group(); C.position.set(.05, 1.9, -3.5); s.add(C); const wd = std(0x8a6a44, .85), sk = std(0xa08a62, 1); for (let i = 0; i < 5; i++) add(C, rbox(2.5, .40, .10, .02), wd, 0, -.95 + i * .45, .42, 0, 0, (R() - .5) * .012); for (const q of [-1, 1]) add(C, rbox(.22, 2.4, .13, .02), wd, q * 1.0, 0, .50); for (let i = 0; i < 7; i++) add(C, rbox(2.2, 2.5, .07, .03), sk, (R() - .5) * .06, .16 + R() * .1, -.36 + i * .10, 0, 0, (R() - .5) * .03);
    this.soot = new Soot(6.0, 4.5, 5); this.soot.m.position.set(0, 2.32, -1.66); s.add(this.soot.m); this.heap = add(s, new THREE.SphereGeometry(1, 40, 14, 0, TAU, 0, PI / 2), std(0x0b0a09, 1), 0, .24, -1.2); { const p = this.heap.geometry.attributes.position; for (let i = 0; i < p.count; i++) { const k = 1 + .22 * noise3(p.getX(i) * 3, p.getY(i) * 3, p.getZ(i) * 3); p.setXYZ(i, p.getX(i) * k, p.getY(i) * k, p.getZ(i) * k); } this.heap.geometry.computeVertexNormals(); } this.heap.scale.set(1.2, .10, .5);
    const T = this.tool = new THREE.Group(); s.add(T); add(T, new THREE.CylinderGeometry(.075, .09, 3.2, 12), std(0x7a4a2c, .6), 0, 0, 1.9, PI / 2); add(T, rbox(1.25, .34, .22, .08), std(0x6a4428, .6), 0, 0, .34); const im = new THREE.InstancedMesh(new THREE.CylinderGeometry(.016, .008, .42, 4), std(0x3a2c20, .95), 420), Q = new THREE.Object3D(); for (let i = 0; i < 420; i++) { Q.position.set((R() - .5) * 1.18, (R() - .5) * .28, .10); Q.rotation.set(PI / 2 + (R() - .5) * .3, 0, (R() - .5) * .35); Q.updateMatrix(); im.setMatrixAt(i, Q.matrix); } T.add(im); T.position.set(1.7, .9, .6);
    this.st = 'soot'; this.r = .74; this.cam([0, 3.0, 9.4], [0, 2.35, -1.2], 1); ui.hint(`${say('Hold the button and sweep the brush over the wall', 'Sweep over the wall with your finger')} until you can see the bricks everywhere.`);
  }
  // ---------- the panes ----------
  makePanes() {
    const s = this.scene, wd = M.handle(), R = RNG(3); this.key.intensity = 6.5; this.key.position.set(-4, 11, 11);
    // the easel: a ledge, two posts and a strut behind
    for (const q of [-1, 1]) { add(s, rbox(.16, 5.4, .14, .04), wd, q * 1.05, 2.7, -.30, -.05); } add(s, rbox(3.3, .16, .62, .04), wd, 0, .70, .02); add(s, rbox(3.3, .14, .08, .02), wd, 0, .83, .30); add(s, rbox(2.5, .16, .12, .03), wd, 0, 5.15, -.40); add(s, rbox(.14, 5.2, .12, .03), wd, 0, 2.5, -1.15, .32);
    // the bucket with water
    this.wat = []; for (const [x, z, k] of [[3.9, .9, 1]]) { const pts = [[0, 0], [.72, 0], [.78, .06], [.98, 1.42], [1.02, 1.44], [1.02, 1.50], [.95, 1.50], [.92, 1.42], [.70, .12], [0, .12]].map(([a, b]) => new THREE.Vector2(a * k, b * k)); add(s, new THREE.LatheGeometry(pts, 40), Object.assign(std(0x8f979c, .42, .85), { side: THREE.DoubleSide }), x, .02, z); const w = add(s, new THREE.CircleGeometry(.90 * k, 36), std(0x2f4a50, .06), x, 1.18 * k, z, -PI / 2); w.castShadow = false; this.wat.push(w); const h = add(s, new THREE.TorusGeometry(1.0 * k, .028, 8, 30, PI), std(0x6a6f72, .5, .8), x, 1.44 * k, z, .5); void h; }
    // the cloth
    const g = new THREE.BoxGeometry(1.2, .86, .2, 20, 14, 3), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), e = Math.max(Math.abs(x) / .6, Math.abs(y) / .43); p.setXYZ(i, x * (1 + .07 * noise3(y * 4, 1, 2)), y * (1 + .1 * noise3(x * 4, 5, 2)), p.getZ(i) * (1 - .5 * e * e * e) + .055 * noise3(x * 5, y * 5, 7) + .035 * noise3(x * 13, y * 13, 3)); } g.computeVertexNormals(); this.cm = std(0xcfc6b2, .9); this.tool = new THREE.Group(); s.add(this.tool); add(this.tool, g, this.cm); this.tool.position.set(2.6, 1.3, 1.2); void R;
    this.st = 'pane'; this.r = .68; this.next(0); this.cam([.75, 3.5, 10.6], [.75, 2.75, 0], 1); this.said = 0; ui.hint(`${say('Hold the button and rub the pane with the cloth', 'Rub the pane with your finger')}. When the cloth is black, dip it into the bucket.`);
  }
  next(i) {
    const q = this.o.list[i], g = this.pane = new THREE.Group(); g.position.set(i ? 6 : 0, .80 + PH / 2, 0); g.rotation.x = -.05; this.scene.add(g); const l = leaded(q.F, PW, PH, { lit: .10, big: light() ? 1.6 : 3 }); g.add(l); this.em = []; l.traverse(m => { if (m.material?.emissiveMap) this.em.push(m.material); m.castShadow = false; }); const ld = std(0x43474a, .6, .5); for (const a of [-1, 1]) { add(g, rbox(.09, PH + .16, .12, .02), ld, a * (PW / 2 + .02), 0, 0); add(g, rbox(PW + .12, .09, .12, .02), ld, 0, a * (PH / 2 + .02), 0); }
    this.soot = new Soot(PW + .04, PH + .04, 11 + i); this.soot.m.position.z = .085; g.add(this.soot.m); this.st = 'pane'; this.fr = 0; this.lp = null; ui.step(i);
  }
  wet() { if (this.o.wall || this.dip > 0) return; this.dip = 1; sfx('splash'); }

  update(dt) {
    dt = Math.min(dt, .05); this.tw -= dt; const T = this.tool, wall = !!this.o.wall, z = wall ? -1.62 : .09, rub = this.st === 'soot' || this.st === 'pane';
    // the bucket
    if (this.dip > 0) { const a = this.dip; this.dip -= dt * 1.5; const k = Math.sin(clamp(1 - this.dip) * PI); T.position.lerp(V3(3.9, 1.9 - .8 * k, .95), 1 - Math.exp(-dt * 16)); if (a > .5 && this.dip <= .5) { this.w9 = Math.min(1, (this.w9 || 0) + this.dirt * .16); this.dirt = 0; for (const w of this.wat.slice(0, 1)) w.material.color.setRGB(lerp(.028, .012, this.w9), lerp(.068, .012, this.w9), lerp(.08, .012, this.w9)); this.spray(3.9, 1.3, .95, 16, { v: 1.8, c: [.5, .6, .7], life: .5, size: .04, g: 9, fl: .2 }); sfx('drip'); } }
    const h = input.down && this.dip <= 0 ? this.hitZ(z) : null; if (!wall && input.press && this.dip <= 0) { const b = this.hitZ(.9); if (b && Math.abs(b.x - 3.9) < 1.15 && b.y < 2.2) this.wet(); }
    if (rub && h && this.dip <= 0) {
      const W = this.soot.W / 2 + .4, H = this.soot.H / 2 + .4, oy = wall ? 2.32 : this.pane.position.y, u = h.x, v = h.y - oy, on = Math.abs(u) < W && Math.abs(v) < H; let sp = 0; if (on) { const p = [u, v], q = this.lp || p, d = Math.hypot(p[0] - q[0], p[1] - q[1]); sp = d / Math.max(dt, .001); if (d > .02 || !this.lp) { const n = Math.min(14, Math.max(1, Math.ceil(d / (this.r * .3)))), k = wall ? .40 : this.dirt >= 1 ? .03 : lerp(.50, .30, this.dirt); let off = 0; for (let i = 1; i <= n; i++) off += this.soot.dab(lerp(q[0], p[0], i / n), lerp(q[1], p[1], i / n), this.r, k, wall ? 5 : 0); this.lp = p; if (!wall) { this.dirt = Math.min(1, this.dirt + off * 1.12); if (this.dirt >= 1 && !this.said) { this.said = 1; ui.flash('The cloth is black', 'bad'); } if (this.dirt < .5) this.said = 0; } else { this.off = Math.min(1, (this.off || 0) + off); if (off > .0006) for (let i = 0; i < 2; i++) this.dust.add(u + (Math.random() - .5) * .9, h.y - .1, z + .1, (Math.random() - .5) * .5, -.6 - Math.random(), .3 + Math.random() * .4, { life: .9 + Math.random() * .8, size: .07, size1: .34, c: [.02, .018, .016], a: .6, grav: 2.2, drag: 1.2 }); } this.fr = this.soot.free(); } } else this.lp = null;
      this.sp = damp(this.sp || 0, Math.min(9, sp), 9, dt); T.position.lerp(V3(h.x, h.y, z + (wall ? .10 : .12)), 1 - Math.exp(-dt * 30)); T.rotation.set(wall ? .14 : 0, 0, clamp((this.sx = damp(this.sx || 0, input.dx || 0, 8, dt)) * -.012, -.4, .4)); loop('rub', this.sp > .4 && on ? wall ? .05 : .03 : 0, wall ? .9 : 1.5);
    } else { this.lp = null; loop('rub', 0); if (this.dip <= 0) T.position.lerp(wall ? V3(1.9, .75, .9) : V3(2.75, 1.25, 1.3), 1 - Math.exp(-dt * 3)); }
    if (!wall) { this.cm.color.setRGB(lerp(.62, .05, this.dirt), lerp(.56, .045, this.dirt), lerp(.45, .04, this.dirt)); ui.gauge('c', { label: 'The cloth', v: this.dirt, text: this.dirt >= 1 ? 'Dip it into the bucket' : '' }); } else this.heap.scale.set(1.1 + 1.0 * (this.off || 0), .10 + .52 * (this.off || 0), .45 + .30 * (this.off || 0));
    ui.gauge('f', this.st === 'bricks' || this.st === 'end' ? null : { label: 'Clean', v: clamp(this.fr / .95), text: `${Math.min(100, Math.round(this.fr / .95 * 100))}%` });
    if (rub && this.fr >= .95) { this.lp = null; loop('rub', 0); if (wall) { this.st = 'bricks'; ui.step(1); ui.flash('There are the bricks'); sfx('good'); ui.hint(`Some of the bricks in the middle are loose. ${say('Click on them', 'Tap them')} to take them out.`); this.cam([0, 2.8, 6.6], [0, 2.3, -1.6]); } else { this.st = 'shown'; this.tw = 2.5; ui.flash(this.o.list[this.n].n, 'good'); sfx(this.n === this.o.list.length - 1 ? 'done' : 'good'); this.cam([.2, 3.1, 8.6], [.2, 2.8, 0]); } }
    if (this.st !== 'soot' && wall || this.st === 'shown') { const m = this.soot.m.material; m.opacity = damp(m.opacity, 0, 5, dt); }
    // the loose bricks
    if (this.st === 'bricks') {
      for (const m of this.loose) if (!m.userData.out) { const b = .5 + .5 * Math.sin(this.t * 3 + m.userData.i); m.position.z = -1.95 + .035 * b; }
      if (input.press) { const q = this.loose.filter(m => !m.userData.out).map(m => [this.hitMesh(m), m]).filter(a => a[0]).sort((a, b) => a[0].distance - b[0].distance)[0]; if (q) { const m = q[1]; m.userData.out = .001; sfx('knock'); this.spray(m.position.x, m.position.y, -1.6, 10, { v: 1.2, c: [.3, .26, .22], life: .5, size: .05, g: 9, fl: .2 }); } }
      if (this.loose.every(m => m.userData.out)) { this.st = 'end'; this.tw = 3.4; ui.flash('There’s something in there'); sfx('done'); ui.hint(''); this.cam([0, 2.6, 4.4], [0, 2.1, -3]); }
    }
    if (wall) for (const m of this.loose) { const o = m.userData; if (!o.out || o.out > 1) continue; o.out = Math.min(1.001, o.out + dt * 1.1); const k = o.out, i = o.i, a = [o.x ??= m.position.x, o.y ??= m.position.y], e = [-2.1 + (i % 3) * 1.02 + (i > 2 ? .4 : 0) + (i % 3 === 2 ? 1.9 : 0), .52 + (i > 2 ? .46 : 0), -.15]; const s = k * k * (3 - 2 * k), f = Math.min(1, k * 2.4), g = clamp((k - .3) / .7); m.position.set(lerp(a[0], e[0], g * g * (3 - 2 * g)), lerp(a[1], e[1], g * g) + .5 * Math.sin(g * PI), lerp(-1.9, e[2], f)); m.rotation.y = s * .2 * (i % 2 ? 1 : -1); if (o.out > 1) { m.position.set(...e); sfx('thud', .4); } }
    if (this.st === 'end') { this.crate.position.z = damp(this.crate.position.z, -2.55, 1.4, dt); if (this.tw < 0 && !this.told) { this.told = 1; this.o.onDone(); } }
    // a clean pane is held against the light, and then the next one comes
    if (!wall) { const on = this.st === 'shown' ? 1 : 0; this.lk = damp(this.lk || 0, on, 3.4, dt); for (const m of this.em) m.emissiveIntensity = .08 + .62 * this.lk; if (this.st === 'pane') this.pane.position.x = damp(this.pane.position.x, 0, 7, dt); if (this.st === 'shown' && this.tw < 0) { if (this.n >= this.o.list.length - 1) { if (!this.told) { this.told = 1; this.o.onDone(); } } else { this.st = 'off'; this.tw = .7; } } if (this.st === 'off') { this.pane.position.x -= dt * lerp(4, 16, clamp(1 - this.tw / .7)); if (this.tw < 0) { this.pane.removeFromParent(); this.soot.dispose(); this.n++; this.next(this.n); ui.hint(this.n === 1 ? `${NUM[this.o.list.length - 2]} more. Every one of them has a name scratched into the lead.` : ''); this.cam([.75, 3.5, 10.6], [.75, 2.75, 0]); } } }
    this.base(dt);
  }
}