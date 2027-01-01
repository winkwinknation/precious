// Cloth that you make yourself: the book of your own patterns and colours, and the loom, the printing table and the vat where the cloth is made.
// What a pattern looks like is in ownpat.js, the pages where you think one up in patroom.js, the work with the hands in craft_loom.js, craft_print.js and craft_vat.js.
// S.cl9.pw: the patterns by their number, dy: the colours, cq: how well the cloth on the shelf was made, by its key, mk9: how many lengths of each kind, hq9: the best of them
import { S, changed } from './state.js';
import { FAB, TONES, matKey, matName, homemade, metreCost, toneOf, tone9, rare, isCloth } from './cloth.js';
import { ownpat$OWN as OWN, ownpat$LIB as LIB, ownpat$TRY as TRY, ownpat$WEAVES as WEAVES, ownpat$YARN as YARN, ownpat$entry as entry, ownpat$lines as lines, ownpat$sizeT as sizeT, ownpat$swatch as swatch } from './core.js';
import { small9, GOOD9, mainC, mix, PIG } from './patroom.js';
  
import * as P from './panels.js';
import { el, btn, toast, close, crowns } from './ui.js';
import { gain, sk } from './skills.js';
import { sfx } from './audio.js';

import { THREE, V3, PI, TAU, clamp, lerp, smooth, damp, input, noise3, ownpat$css as css } from './core.js';
import { Macro, add, cyl, M } from './craft_smelt.js';
import { std, leave } from './craft_lab.js';
import { craft as ui } from './ui.js';
import { stopLoops } from './audio.js';
import { light } from './tex.js';
import { rbox } from './props.js';
import { weave, clothMat } from './clothmesh.js';
import { vat } from './loomkit.js';

import { loom, shuttle, FELL, TOPY, WIDE, PIV, SWING } from './loomkit.js';
import { ownpat$cloth9 as cloth9 } from './core.js';

import { RNG, look, ownpat$paint as paint, ownpat$N as N, ownpat$REPEAT as REPEAT } from './core.js';
import { mat } from './tex.js';
// ---- craft_print.js
const $craft_print = (() => {
// Printing a pattern on cloth. Every colour has a block of its own, with that part of the drawing cut into it. You dab it into the ink, hold it over the marks and press it down, square after square.
// The ink lasts for two prints. Whatever is a little off stays a little off: you see it on the cloth, and the next colour has to fit to it.











const say = (t, m) => input.touch ? t : m, low = () => innerHeight < 520, B = 4, mean = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : .5, canvas = (w, h = w) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
const TEAL = [.5, 2.0, 1.7], chalkOf = c => { const q = new THREE.Color(c); return q.r * .3 + q.g * .6 + q.b * .1 > .22 ? [.05, .14, .42] : [1.1, 1.06, .98]; };

// The drawing taken apart into its colours, the one with the most of it first. Three blocks at most: small colours share the last one
function plates(e, S, k) {
  const c = canvas(N), x = c.getContext('2d', { willReadFrequently: true }); paint(x, e); const D = x.getImageData(0, 0, N, N).data, cols = [...new Set(e.L.filter(q => q[1] >= 0).map(q => q[1]))], rgb = cols.map(h => [h >> 16 & 255, h >> 8 & 255, h & 255]), W = new Uint8Array(N * N).fill(255), n = cols.map(() => 0);
  for (let i = 0; i < N * N; i++) { const o = i * 4; if (D[o + 3] < 20) continue; let b = 0, bd = 1e9; for (let q = 0; q < rgb.length; q++) { const d = (D[o] - rgb[q][0]) ** 2 + (D[o + 1] - rgb[q][1]) ** 2 + (D[o + 2] - rgb[q][2]) ** 2; if (d < bd) { bd = d; b = q; } } W[i] = b; n[b]++; }
  const L = cols.map((_, i) => i).filter(i => n[i] > 30).sort((a, b) => n[b] - n[a]), R = REPEAT[e.r || 0][1], out = []; if (!L.length) L.push(0);
  for (let g = 0; g < Math.min(3, L.length); g++) {
    const own = new Set(g === 2 ? L.slice(2) : [L[g]]), one = canvas(N), y = one.getContext('2d'), I = y.createImageData(N, N); for (let i = 0; i < N * N; i++) if (own.has(W[i])) { const o = i * 4; for (let q = 0; q < 4; q++) I.data[o + q] = D[o + q]; } y.putImageData(I, 0, 0);
    const big = canvas(S), z = big.getContext('2d'), a = S / k; z.imageSmoothingQuality = 'high'; for (let i = -1; i <= k; i++) for (let j = -1; j <= k; j++) { const m = R(i, j); z.setTransform(m[0] * a / N, m[1] * a / N, m[2] * a / N, m[3] * a / N, m[4] * a, m[5] * a); z.drawImage(one, 0, 0); } out.push({ c: cols[L[g]] ?? 0x3a2a1c, cv: big, more: own.size > 1 });
  } return out;
}

// o: { e: the pattern, m: the cloth, n: how many metres, title, sub, lesson, steady 0 to 1, lv, describe(res), onDone(res), onCancel(started) }. res: { q, bars }
class PrintBench extends Macro {
  constructor(o) {
    super({ fov: 30 }); this.o = o; this.ease = 4; this.dofA = .9; this.st = clamp(o.steady || 0); this.ph = 'hold'; this.q = 0; this.tx = []; this.R = RNG(3 + Math.floor(Math.random() * 1e6)); const e = o.e, T = sizeT(e)[0], k = this.k = e.r ? 2 * Math.max(1, Math.round(.13 / T)) : Math.max(1, Math.round(.26 / T)), S = this.S = light() ? 384 : 512;
    this.P = plates(e, S, k); const nc = this.P.length; [this.cols, this.rows] = [[4, 2], [3, 2], [2, 2]][nc - 1]; this.i = 0; this.ink = 0; this.place = []; this.inks = []; this.clean = []; this.total = this.cols * this.rows * nc; this.done = new Set();
    this.key.position.set(-9, 22, 7); const pale = new THREE.Color(o.m.c), br = this.br = pale.r * .3 + pale.g * .6 + pale.b * .1; this.key.intensity = lerp(3.3, 1.5, smooth(.15, .75, br)); this.key.distance = 90; this.key.angle = .8; this.key.shadow.camera.far = 60; this.rim.intensity = lerp(.9, .35, smooth(.15, .75, br)); const f = new THREE.DirectionalLight(0xdfe8f4, lerp(.5, .15, smooth(.15, .75, br))); f.position.set(6, 16, 12); this.scene.add(f);
    this.padX = this.cols * B / 2 + 4.1; this.sheet(); this.pad(); this.marks(); this.block = this.make(0); this.hammer = this.mallet(); this.rest = V3(this.padX, 0, .2); this.p = this.rest.clone(); this.h = 1.5; this.to9 = this.p.clone();
    ui.show(o.title, o.sub, [...this.P.map(q => `The ${toneOf(q.c)}`), 'Look at it']); ui.step(0); this.view(1); this.btns(); this.tells(); ui.hint(o.lesson ? `${say('Tap', 'Click')} the ink, so that the block gets some.` : `Dab the block in the ink, hold it over the marks, and ${say('let go', 'click')}. The ink lasts for two prints.`);
  }
  backdrop() { // the long table, as in the tailor's room
    const s = this.scene, T = this.table = new THREE.Group(); this.candles = []; s.add(T); const w = mat('oak', { vc: false, rep: [.11, .11], color: 0x8f7a5c }); for (let i = 0; i < 5; i++) { const b = rbox(58, 1.0, 5.55, .06, 2), P = b.attributes.position, V = b.attributes.uv; for (let k = 0; k < P.count; k++) V.setXY(k, P.getX(k) * .5 + i * 7.3, P.getZ(k) * .5 + i * 3.1); add(T, b, w, 0, -.52, (i - 2) * 5.6); } const f = add(s, new THREE.PlaneGeometry(160, 120), std(0x0b0806, 1), 0, -16, 0, -PI / 2); f.receiveShadow = false;
  }
  enter() { super.enter(); const q = smooth(.15, .75, this.br); look.exposure = lerp(1.05, .80, q); look.bloom = lerp(.05, .012, q); }
  view(snap) { const a = this.camera.aspect || innerWidth / innerHeight, L = low(), x0 = -this.cols * B / 2 - (L ? 1.0 : 1.4), x1 = this.padX + 2.75, w = x1 - x0, h = this.rows * B + (L ? 1.7 : 4.2), d = Math.max(h / .536, w / (.536 * a)), x = (x0 + x1) / 2; this.cam([x, d * .985, d * .17 + (L ? .25 : .05)], [x, 0, L ? -.05 : 0], snap); }
  btns() { leave({ onCancel: () => this.o.onCancel(this.place.length > 0 && this.ph !== 'end') }, this.o.lesson ? [] : [{ label: 'Skip the rest', fn: () => this.skip() }]); }

  // ---------- what lies on the table ----------
  sheet() {
    const { cols, rows, S } = this, W = (cols + 1) * B, H = rows * B + .8, mm = this.k * sizeT(this.o.e)[0] * 1000 / B, E9 = cols * B / 2 + .62, g = new THREE.PlaneGeometry(30 + E9, H, 120, 24); g.rotateX(-PI / 2); g.translate((E9 - 30) / 2, 0, 0); const Q = g.attributes.position; for (let i = 0; i < Q.count; i++) Q.setY(i, .02 + .012 * noise3(Q.getX(i) * .3, Q.getZ(i) * .4, 2)); g.computeVertexNormals(); weave(g, { f: this.o.m.f, c: this.o.m.c }, { uv: i => [Q.getX(i) * mm, Q.getZ(i) * mm] }); const o = new THREE.Mesh(g, clothMat()); o.receiveShadow = true; this.scene.add(o); const ro = new THREE.CylinderGeometry(.52, .52, H, 40, 1); ro.rotateX(PI / 2); const r9 = ro.attributes.position; weave(ro, { f: this.o.m.f, c: this.o.m.c }, { uv: i => [Math.atan2(r9.getY(i), r9.getX(i)) * .52 * mm, r9.getZ(i) * mm] }); add(this.scene, ro, clothMat(), E9 + .1, .52, 0); add(this.scene, cyl(.16, .16, H + .9, 16), M.handle(), E9 + .1, .52, 0, PI / 2); // what has not been printed yet comes off a roll
    const c = this.cv = canvas((cols + 1) * S, rows * S), x = this.x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; for (const q of this.P) for (let r = 0; r < rows; r++) x.drawImage(q.cv, -S / 2, r * S, S, S); // what was printed before lies on the left
    const t = this.map = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.tx.push(t); const p = new THREE.PlaneGeometry(W, rows * B); p.rotateX(-PI / 2); const m = new THREE.Mesh(p, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.y = .045; m.receiveShadow = true; this.scene.add(m);
  }
  pad() { // a flat tray with a piece of felt full of ink in it
    const g = this.tray = new THREE.Group(), w = mat('oak', { vc: false, color: 0x6a4a30 }), D = B + .5; g.position.set(this.padX, 0, .2); add(g, rbox(D + .4, .10, D + .4, .03), w, 0, .05, 0); for (const s of [-1, 1]) { add(g, rbox(D + .44, .34, .16, .05), w, 0, .17, s * (D / 2 + .12)); add(g, rbox(.16, .34, D + .2, .05), w, s * (D / 2 + .12), .17, 0); } this.feltG = g; this.felts(0); this.scene.add(g);
  }
  felts(i) { this.felt?.removeFromParent(); const D = B + .5, c = new THREE.Color(this.P[i].c).multiplyScalar(.62).getHex(), q = rbox(D, .12, D, .05), P = q.attributes.position; weave(q, { f: 'felt', c }, { uv: k => [P.getX(k) * 26, P.getZ(k) * 26] }); this.felt = add(this.feltG, q, clothMat(), 0, .15, 0); }
  marks() { const { cols, rows } = this, c = chalkOf(this.o.m.c), g = new THREE.PlaneGeometry(1, 1); this.X9 = []; for (let j = 0; j <= rows; j++) for (let i = 0; i <= cols; i++) { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: .8, depthWrite: false }), G = new THREE.Group(); for (const r of [0, 1]) { const p = new THREE.Mesh(g, m); p.rotation.set(-PI / 2, 0, r ? PI / 2 : 0); p.scale.set(.95, .055, 1); G.add(p); } G.position.set((i - cols / 2) * B, .075, (j - rows / 2) * B); G.userData = { m, i, j }; this.scene.add(G); this.X9.push(G); } this.chalk = c; }
  make(i) { // a block: oak, with the drawing on its back, so that you can see what it prints, and four brass pins at the corners
    const g = new THREE.Group(), q = this.P[i], S = 256, c = canvas(S), x = c.getContext('2d'), a = canvas(S), y = a.getContext('2d'); y.drawImage(q.cv, 0, 0, S, S); y.globalCompositeOperation = 'source-in'; y.fillStyle = '#2b170b'; y.fillRect(0, 0, S, S); x.fillStyle = '#9a6a40'; x.fillRect(0, 0, S, S); for (let n = 0; n < 70; n++) { x.fillStyle = n % 2 ? 'rgba(60,32,14,.12)' : 'rgba(255,220,170,.07)'; x.fillRect(0, this.R() * S, S, 1 + this.R() * 3); } x.globalAlpha = .55; x.fillStyle = '#ffdcae'; x.drawImage(a, 1.5, 1.5); x.globalAlpha = .92; x.drawImage(a, 0, 0); x.globalAlpha = 1; x.strokeStyle = 'rgba(40,20,8,.6)'; x.lineWidth = 3; x.strokeRect(1.5, 1.5, S - 3, S - 3);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; this.tx.push(t); add(g, rbox(B - .05, .50, B - .05, .05), mat('oak', { vc: false, color: 0xa8825c }), 0, .31, 0); const top = new THREE.PlaneGeometry(B - .16, B - .16); top.rotateX(-PI / 2); add(g, top, new THREE.MeshStandardMaterial({ map: t, roughness: .62 }), 0, .565, 0).castShadow = false; for (const a of [-1, 1]) for (const b of [-1, 1]) add(g, cyl(.07, .07, .10, 14), M.brass(), a * (B / 2 - .20), .58, b * (B / 2 - .20)); this.face = add(g, rbox(B - .25, .06, B - .25, .02), new THREE.MeshStandardMaterial({ color: q.c, roughness: .4 }), 0, .03, 0); this.scene.add(g); return g;
  }
  mallet() { const g = new THREE.Group(), w = mat('oak', { vc: false, color: 0xb08a5e }); add(g, cyl(.42, .42, 1.25, 24), w, 0, .42, 0, 0, 0, PI / 2); add(g, cyl(.11, .13, 3.4, 14), M.handle(), 0, .42, 1.75, PI / 2); g.visible = false; this.scene.add(g); return g; }

  // ---------- what you do ----------
  cell(x, z) { const { cols, rows } = this; let b = null, bd = 1e9; for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const X = (c - (cols - 1) / 2) * B, Z = (r - (rows - 1) / 2) * B, d = Math.hypot(x - X, z - Z), had = this.done.has(c + r * cols); if (d + (had ? B : 0) < bd) { bd = d + (had ? B : 0); b = { c, r, x: X, z: Z, d, had, id: c + r * cols }; } } return b; }
  onPad(p) { return Math.abs(p.x - this.padX) < B * .62 && Math.abs(p.z - .2) < B * .72; }
  tol() { return B * .014 * (1 + .25 * ((this.o.lv || 1) - 1)); }
  dab() { if (this.ink > .72) { this.wet = 1; ui.flash('Too much ink', 'bad'); } this.ph = 'ink'; this.q = 0; this.from = this.p.clone(); }
  down(c) { this.at = c; this.ph = 'down'; this.q = 0; this.from = this.p.clone(); this.knock = 0; }
  print() { // the picture that the block leaves behind: pale where there was too little ink, and never quite without gaps
    const c = this.at, { S, cols } = this, a = this.tmp ||= canvas(S), y = a.getContext('2d'), R = this.R, k = clamp(this.ink / .35), dx = (this.p.x - c.x) / B * S, dz = (this.p.z - c.z) / B * S, pl = this.P[this.i].cv; y.globalCompositeOperation = 'source-over'; y.clearRect(0, 0, S, S); if (this.wet) { y.globalAlpha = .5; for (let i = 0; i < 8; i++) y.drawImage(pl, Math.cos(i * PI / 4) * S * .007, Math.sin(i * PI / 4) * S * .007); y.globalAlpha = 1; } y.drawImage(pl, 0, 0); y.globalCompositeOperation = 'destination-out'; const n = Math.round(lerp(1500, 140, k)); for (let i = 0; i < n; i++) { const r = (.4 + R() * (k < 1 ? 3.2 : 1.5)) * S / 512; y.globalAlpha = .25 + R() * .5; y.fillRect(R() * S, R() * S, r, r); } y.globalAlpha = 1;
    this.x.globalAlpha = lerp(.50, .97, k); this.x.drawImage(a, (c.c + .5) * S + dx, c.r * S + dz, S, S); this.x.globalAlpha = 1; this.map.needsUpdate = true; void cols;
    const d = Math.hypot(this.p.x - c.x, this.p.z - c.z), s = clamp(1 - (d - this.tol()) / (B * .085)), i = k >= 1 ? 1 : lerp(.25, .95, k); this.place.push(s); this.inks.push(i); this.clean.push(this.wet ? .35 : 1); ui.flash(this.wet ? 'It runs a little' : i < .9 ? 'Too little ink' : s > .985 ? 'Exactly' : s > .8 ? 'Good' : 'A little off', s > .8 && i >= .9 && !this.wet ? 'good' : 'bad'); this.wet = 0; this.ink = Math.max(0, this.ink - .32); this.done.add(c.id); this.tells();
    if (!this.o.lesson) { if (this.place.length === 2) ui.hint(''); } else ui.hint(this.place.length === 1 ? 'The ink lasts for one more print. Then the block needs new ink.' : this.place.length === 2 ? `${say('Tap', 'Click')} the ink again.` : '');
  }
  next() { // all squares have this colour: the next block
    if (++this.i >= this.P.length) return this.end(); const old = this.block; this.out = old; this.ph = 'swap'; this.q = 0; this.ink = 0; this.done.clear(); ui.step(this.i); ui.flash(`Now the ${toneOf(this.P[this.i].c)}`); sfx('set');
  }
  tells() { const n = this.place.length / this.total, low9 = this.ink < .35; ui.gauge('a', { label: 'Ink on the block', v: this.ink, zone: [.35, 1], text: low9 ? 'Dab it' : '' }); ui.gauge('b', { label: 'Printed', v: n, text: `${Math.round(n * this.o.n * 10) / 10} of ${this.o.n} m` }); }
  update(dt) { dt = Math.min(dt, .05); if (!this.dead) this.run(dt); this.base(dt); }
  run(dt) {
    const t = this.q += dt, b = this.block; if (this.ph === 'end') return; this.view(); let hi = null;
    if (this.ph === 'hold') {
      const h = this.hitPlane(.05), touch = input.touch; if (input.press && h && t > .08) { this.held = { x: this.p.x - h.x, z: this.p.z - h.z, on: Math.abs(this.p.x - h.x) < B * .6 && Math.abs(this.p.z - h.z) < B * .6, t: 0 }; if (!this.held.on) this.held.x = this.held.z = 0; }
      const to = this.to9; if (h && (!touch || this.held)) { const q = touch && this.held ? this.held : { x: 0, z: 0 }; to.set(h.x + q.x, 0, h.z + q.z); } else if (touch) to.copy(this.rest); const c = this.cell(to.x, to.z), pad = this.onPad(to); let X = to.x, Z = to.z;
      if (c && !pad && !c.had) { const r = B * .17, as = .38 + .42 * this.st + (touch ? .14 : 0); if (c.d < r) { const k = 1 - as * (1 - c.d / r) ** .6; X = c.x + (X - c.x) * k; Z = c.z + (Z - c.z) * k; } if (Math.hypot(X - c.x, Z - c.z) < this.tol() * 1.6) hi = c; }
      this.p.x = damp(this.p.x, X, touch ? 20 : 34, dt); this.p.z = damp(this.p.z, Z, touch ? 20 : 34, dt); this.h = damp(this.h, pad || touch && !this.held ? 1.0 : .62, 12, dt); this.ink = Math.max(0, this.ink - dt * .022); this.tells();
      const go = touch ? this.held && !input.down : input.press && t > .08; if (this.held) { this.held.t += dt; if (!input.down) this.held = null; }
      if (go) { if (this.onPad(to)) this.dab(); else if (c && c.d < B * .42) { if (c.had) { ui.flash('That one is done', 'bad'); sfx('dull'); } else if (this.ink <= .02) { ui.flash('There is no ink on it', 'bad'); sfx('dull'); } else this.down(c); } }
    }
    if (this.ph === 'ink') { const k = smooth(0, .16, this.q); this.p.x = lerp(this.from.x, this.padX, k); this.p.z = lerp(this.from.z, .2, k); this.h = this.q < .30 ? lerp(1.0, .22, smooth(.10, .24, this.q)) : lerp(.22, 1.0, smooth(.34, .50, this.q)); if (!this.dip && this.q > .24) { this.dip = 1; this.ink = 1; sfx('squelch'); this.tells(); if (this.o.lesson && !this.place.length) ui.hint(say('Drag the block over the cloth, and let go when the marks at its corners turn blue-green.', 'Hold the block over the cloth, and click when the marks at its corners turn blue-green.')); } if (this.q > .5) { this.dip = 0; this.ph = 'hold'; this.q = 0; } }
    if (this.ph === 'down') { const q = this.q; this.h = q < .10 ? lerp(.62, 0, q / .10) : q < .46 ? 0 : lerp(0, .8, smooth(.46, .62, q)); const m = this.hammer; m.visible = q > .10 && q < .46; m.position.set(this.p.x, .60 + 1.5 * Math.abs(Math.cos((q - .10) / .17 * PI / 2 + PI / 2 * (q < .27 ? 0 : 1))) * (q < .44 ? 1 : 0), this.p.z); m.rotation.x = -.25 * (m.position.y - .6); if (this.knock < 1 && q > .10) { this.knock = 1; sfx('tap9'); } if (this.knock < 2 && q > .26) { this.knock = 2; sfx('thud'); this.shake = .05; this.print(); } if (q > .48 && this.knock < 3) { this.knock = 3; sfx('squelch'); } if (q > .62) { this.ph = 'hold'; this.q = 0; if (this.done.size >= this.cols * this.rows) this.next(); } }
    if (this.ph === 'swap') { const q = this.q, o = this.out; if (o) { o.position.x += dt * 26 * (q + .2); o.position.y += dt * 8; if (q > .55) { o.removeFromParent(); this.out = null; this.block = this.make(this.i); this.felts(this.i); this.p.copy(this.rest); this.p.z -= 9; } } else { this.p.z = damp(this.p.z, this.rest.z, 9, dt); this.h = 1.1; if (q > 1.1) { this.ph = 'hold'; this.q = 0; } } if (this.out) return; }
    // held up towards your eye, so that its edges stand exactly over the place where it will come down
    const C = this.camera.position, B9 = this.block, k = this.h / C.y; B9.position.set(lerp(this.p.x, C.x, k), this.h + .05, lerp(this.p.z, C.z, k)); B9.rotation.z = damp(B9.rotation.z, clamp((this.p.x - (this.lx ?? this.p.x)) * -.10, -.12, .12), 9, dt); this.lx = this.p.x; this.face.material.roughness = lerp(.8, .3, this.ink); void b;
    for (const g of this.X9) { const u = g.userData, c = hi && (u.i === hi.c || u.i === hi.c + 1) && (u.j === hi.r || u.j === hi.r + 1); u.m.color.setRGB(...(c ? TEAL : this.chalk)); u.m.opacity = c ? 1 : .75; g.scale.setScalar(c ? 1.25 : 1); } this.hi = hi;
  }
  skip() { if (this.ph === 'end') return; const c9 = this.cols * this.rows; for (; this.i < this.P.length; this.i++) { for (let id = 0; id < c9; id++) if (!this.done.has(id)) { this.at = { c: id % this.cols, r: Math.floor(id / this.cols), x: 0, z: 0, id }; this.ink = .9; this.wet = 0; const o = [(this.R() - .5) * .16, (this.R() - .5) * .16]; this.p.set(o[0], 0, o[1]); const f = ui.flash; ui.flash = () => {}; this.print(); ui.flash = f; this.place.splice(-1, 1, .5); this.inks.splice(-1, 1, .5); } this.done.clear(); } this.end(); }
  end() {
    if (this.ph === 'end') return; this.ph = 'end'; stopLoops(); ui.clear(); ui.hint(''); ui.step(this.P.length); ui.buttons([]); this.block.visible = this.hammer.visible = false; if (this.out) this.out.visible = false; for (const g of this.X9) g.visible = false; const up = v => lerp(v, 1, this.st * .4), a = up(mean(this.place)), b = up(mean(this.inks)), c = up(mean(this.clean)), R = [['Placing', a], ['Ink', b], ['Clean edges', c]]; this.res = { q: clamp(.55 * a + .30 * b + .15 * c - .02), bars: R }; sfx('good');
    const d = this.cp.y, s = low(); this.ease = 2.2; this.cam([-3.5, d * (s ? .62 : .55), d * (s ? .55 : .66)], [s ? 2.6 : -.5, 0, s ? 1.6 : 4.6]); this.wait = setTimeout(() => { if (this.dead) return; const r = this.o.describe?.(this.res) || { name: this.o.title, grade: String(Math.round(this.res.q * 100)), bars: R }; sfx('done'); ui.reveal({ ...r, buttons: [{ label: 'Take it', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(this.res) }] }); }, 1300);
  }
  auto() { if (this.ph === 'end') return; while (this.place.length < this.total) { this.place.push(.94); this.inks.push(.95); this.clean.push(1); } this.end(); }
  dispose() { this.dead = 1; clearTimeout(this.wait); for (const t of this.tx) t.dispose(); super.dispose(); }
}
void css;
return { plates, PrintBench };
})();
const { PrintBench } = $craft_print;
// ---- craft_loom.js
const $craft_loom = (() => {
// Weaving at the loom (loomkit.js). The treadle pulls the threads apart, and when they are widest apart you throw the shuttle through. When it has reached the other side, you pull the beater towards you.
// That is the whole rhythm: through, and close. When the next stripe has another colour, you take another shuttle first. And now and then a thread breaks, and has to be tied again.










const say = (t, m) => input.touch ? t : m, low = () => innerHeight < 520, K9 = 6, STEP = .012, glow = (c, a = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: a, depthWrite: false, depthTest: false });
// Which colour goes across at every throw. Very thin stripes come by themselves, so that nobody has to change the shuttle more than six times
function order(e, n) {
  const q = cloth9(e), B = q.B, per = q.T[1] / B.length, at = i => { const w = {}; for (let y = i * STEP; y < (i + 1) * STEP; y += per) { const c = B[Math.floor(y / per) % B.length]; w[c] = (w[c] || 0) + 1; } return +Object.entries(w).sort((a, b) => b[1] - a[1])[0][0]; }, L = Array.from({ length: n }, (_, i) => at(i));
  for (;;) { const R = []; for (const c of L) if (R.length && R.at(-1)[0] === c) R.at(-1)[1]++; else R.push([c, 1]); if (R.length <= 7) return L; let b = 1; for (let i = 1; i < R.length; i++) if (R[i][1] < R[b][1]) b = i; const to = b + 1 < R.length && R[b + 1][1] > R[b - 1][1] ? R[b + 1][0] : R[b - 1][0]; let p = 0; for (let i = 0; i < b; i++) p += R[i][1]; for (let i = 0; i < R[b][1]; i++) L[p + i] = to; }
}

// o: { e: the pattern, m: the cloth, n: how many metres, title, sub, lesson, steady 0 to 1, lv: how good the loom is, describe(res), onDone(res), onCancel(started) }. res: { q, bars }
class Loom extends Macro {
  constructor(o) {
    super({ fov: 40 }); this.o = o; this.ease = 4.2; this.dofA = 1.2; this.st = clamp(o.steady || 0); this.N = o.lesson ? 15 : 20; this.i = 0; this.T = []; this.E = []; this.bad = 0; this.side = -1; this.k = 0; this.ph = 'open'; this.q = -.9; this.y = 0; this.yw = 0; this.sw = 0; this.sh = 0;
    this.key.position.set(-7, 17, 9); this.key.intensity = 3.1; this.key.distance = 90; this.key.angle = .8; this.key.shadow.camera.far = 50; this.rim.intensity = .9; const f = new THREE.DirectionalLight(0xdfe8f4, .55); f.position.set(5, 14, 12); this.scene.add(f); this.scene.background = new THREE.Color(.020, .015, .012);
    const G = this.G = new THREE.Group(); G.scale.setScalar(K9); this.scene.add(G); this.L = loom({ m: o.m }); this.U = this.L.userData; G.add(this.L); this.need = order(o.e, this.N); this.cols = [...new Set(this.need)]; this.c = this.need[0];
    this.S = shuttle(this.c); this.S.scale.setScalar(1.15); this.L.add(this.S); this.tail = new THREE.Mesh(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(new Float32Array(12), 3)), new THREE.MeshBasicMaterial({ color: this.c, side: THREE.DoubleSide })); this.tail.geometry.setIndex([0, 1, 2, 2, 1, 3]); this.tail.frustumCulled = false; this.L.add(this.tail);
    this.row = new THREE.Mesh(new THREE.BoxGeometry(WIDE, .0022, .0036), new THREE.MeshStandardMaterial({ color: this.c, roughness: .8 })); this.row.visible = false; this.L.add(this.row); this.faults = []; this.brk = []; const nb = o.lesson ? 1 : Math.max(0, 3 - (o.lv || 1)) - (Math.random() < .35 ? 1 : 0); for (let i = 0; i < nb; i++) this.brk.push(Math.floor(this.N * (i + .45 + Math.random() * .4) / Math.max(1, nb)));
    this.ring = new THREE.Mesh(new THREE.TorusGeometry(.055, .0055, 8, 40), glow([2.6, 2.2, 1.4], .95)); this.ring.visible = false; this.ring.renderOrder = 9; this.L.add(this.ring); this.loose = [0, 1].map(s => { const m = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([0, 1, 2, 3, 4].map(i => V3(.012 * Math.sin(i * 1.7), .034 * Math.sin(i * .9) + .004, (s ? -1 : 1) * (.012 + i * .022)))), 18, .0028, 6), new THREE.MeshStandardMaterial({ color: this.c, roughness: .8 })); m.visible = false; this.L.add(m); return m; });
    ui.show(o.title, o.sub, ['Weave it', 'Look at it']); ui.step(0); this.far(1); this.near(); this.btns(); if (this.cols.length > 1) { this.box = el('div', 'pw9s', this.cols.map((c, i) => { const b = el('button', ''); b.style.background = css(c); b.setAttribute('aria-label', `The ${toneOf(c)} shuttle`); b.onclick = ev => { ev.stopPropagation(); b.blur(); this.take(c); }; b.dataset.c = c; if (!input.touch) b.textContent = i + 1; return b; })); ui.extra(this.box); this.keys = ev => { const c = this.cols[+ev.key - 1]; if (c !== undefined && /^[1-9]$/.test(ev.key)) { ev.preventDefault(); this.take(c); } }; addEventListener('keydown', this.keys); this.mark(); }
    ui.hint(o.lesson ? `${say('Tap', 'Click')} when the threads are widest apart, and the shuttle flies through. ${say('Tap', 'Click')} again as soon as it has arrived, and the beater pushes the thread close.` : `${say('Tap', 'Click')} to throw the shuttle, and again to push the thread close.`); this.place(0); this.tells();
  }
  backdrop() { // a dark room with a wooden floor, and the light that comes from the window
    this.table = new THREE.Group(); this.candles = []; this.scene.add(this.table); const fl = new THREE.MeshStandardMaterial({ color: 0x2a1c13, roughness: .82 }); for (let i = -8; i <= 8; i++) { const p = new THREE.Mesh(rbox(1.16, .12, 26, .03, 1), fl); p.position.set(i * 1.19, -.07, 0); p.receiveShadow = true; this.table.add(p); }
  }
  far(snap) { this.cam([6.4, 9.4, 13.4], [0, 4.6, 0], snap); }
  near() { const a = innerWidth / innerHeight, w = low() ? .06 : 0; this.cam([0, 8.5 - w, lerp(8.4, 6.9, smooth(1.3, 1.9, a))], [0, 5.02 + w, 1.2]); }
  btns() { leave({ onCancel: () => this.o.onCancel(this.i > 0 && this.ph !== 'end') }, this.o.lesson ? [] : [{ label: 'Skip the rest', fn: () => this.skip() }]); }
  skip() { if (this.ph === 'end') return; while (this.T.length < this.N) { this.T.push(.5); this.E.push(.5); } this.y = this.N * STEP; this.end(); }
  mark() { this.box?.querySelectorAll('button').forEach(b => { b.classList.toggle('on', +b.dataset.c === this.c); b.classList.toggle('go', this.ph === 'swap' && +b.dataset.c === this.need[this.i]); }); }
  // Another colour: the right one glows
  take(c) {
    if (this.ph !== 'swap') return; if (c !== this.need[this.i]) { this.bad++; sfx('dull'); ui.flash(`Now it’s ${toneOf(this.need[this.i])}`, 'bad'); return; } sfx('set'); this.c = c; this.S.userData.yarn.material.color.set(c); this.tail.material.color.set(c); this.row.material.color.set(c); this.S.scale.setScalar(1.45); this.ph = 'open'; this.q = 0; this.mark(); ui.hint('');
  }
  next() { // the threads change places, and the next throw begins
    this.i++; this.k ^= 1; this.q = 0; if (this.i >= this.N) return this.end(); this.tells(); if (this.brk.includes(this.i)) return this.snap(); if (this.need[this.i] !== this.c) { this.ph = 'swap'; this.mark(); ui.hint(`The next stripe is ${toneOf(this.need[this.i])}. ${say('Tap', 'Click')} that shuttle.`); return; } this.ph = 'open';
  }
  snap() { this.ph = 'tie'; this.bx = (Math.random() - .5) * .78; this.brk = this.brk.filter(i => i !== this.i); sfx('snap2'); this.ring.visible = true; const z = .245; this.ring.position.set(this.bx, TOPY + .03, z); this.loose.forEach(m => { m.visible = true; m.position.set(this.bx, TOPY + .016, z); m.scale.setScalar(1); m.material.color.set(this.c); }); ui.flash('A thread has broken', 'bad'); ui.hint(`${say('Tap', 'Click')} the loose ends to tie them together.`); }
  place(x) { // where the shuttle is: -1 on the left, 1 on the right
    const z = PIV[1] + Math.sin(this.sw * SWING) * .76 + .030, y = PIV[0] - Math.cos(this.sw * SWING) * .756; this.S.position.set(x * (WIDE / 2 + .175), y, z); const a = this.tail.geometry.attributes.position, s = -this.side * WIDE / 2, e = x * (WIDE / 2 + .175); a.setXYZ(0, s, TOPY + .001, FELL); a.setXYZ(1, s, TOPY + .001, FELL + .0024); a.setXYZ(2, e, y + .030, z); a.setXYZ(3, e, y + .030, z + .0024); a.needsUpdate = true;
  }
  tells() { ui.gauge('b', { label: 'Woven', v: this.i / this.N, text: `${Math.round(this.i / this.N * this.o.n * 10) / 10} of ${this.o.n} m` }); }
  fault(k) { const m = new THREE.Mesh(new THREE.BoxGeometry(WIDE * (.3 + .6 * Math.random()), .0012, .0016 + .0032 * k), new THREE.MeshStandardMaterial({ color: 0x1a130e, roughness: 1, transparent: true, opacity: .55 })); m.position.set((Math.random() - .5) * .3, TOPY + .0016, FELL + .004); m.userData.y = this.y; this.L.add(m); this.faults.push(m); }
  press() {
    const t = this.q, w = 1 + .35 * this.st + .12 * ((this.o.lv || 1) - 1);
    if (this.ph === 'open') { const s = this.sh; if (s < .42) { this.bad++; this.T.push(.15 + .3 * this.st); this.ph = 'stuck'; this.q = 0; sfx('dull'); ui.flash('It got caught', 'bad'); return; } const a = s > .86 ? 1 : clamp(lerp(.45, 1, smooth(.42, .86, s)) + .25 * (w - 1)); this.T.push(a); this.ph = 'fly'; this.q = 0; sfx('swish'); if (a > .97) this.good9 = (this.good9 || 0) + 1; return; }
    if (this.ph === 'fly' && t > .15 && t < .24) { this.E.push(.35 + .4 * this.st); this.early = 1; } // pulled before it was through
    if (this.ph === 'land') { const a = t < .34 * w ? 1 : clamp(1 - (t - .34 * w) * 1.5, .3, 1); this.pull(a); }
  }
  pull(a) { if (this.early) this.early = 0; else this.E.push(a); this.ph = 'beat'; this.q = 0; this.hitq = a; }
  update(dt) { dt = Math.min(dt, .05); if (!this.dead) this.run(dt); this.base(dt); }
  run(dt) {
    this.q += dt; const t = this.q, U = this.U; this.yw = damp(this.yw, this.y, 16, dt); U.roll(this.yw); for (const m of this.faults) { const d = this.yw - m.userData.y; m.position.z = FELL + .004 + d; m.visible = m.position.z < .74; } const sc = this.S.scale.x; if (sc > 1.16) this.S.scale.setScalar(damp(sc, 1.15, 9, dt));
    if (this.ph === 'end') return this.ending(dt); if (input.press && t > .05) this.press(); if (this.dead) return; const p = this.ph, up = .40, hold = .62;
    if (p === 'open') { const q = this.q; if (!this.cr9 && q > .03) { this.cr9 = 1; sfx('tick'); } this.sh = q < up ? smooth(0, up, q) : q < up + hold ? 1 : 1 - smooth(up + hold, up + hold + .32, q); if (this.o.lesson && this.T.length < 3 && this.sh > .97 && q > up + .1) this.q = up + .1; /* the first times it waits for you */ if (q > up + hold + .55) { this.q = -.15; this.late = (this.late || 0) + 1; this.T.push(.5); if (this.late < 3) ui.flash('Too late', 'bad'); } this.place(this.side); } else this.cr9 = 0;
    if (p === 'stuck') { const q = this.q, x = this.side * (1 - .55 * Math.sin(Math.min(1, q / .5) * Math.PI)); this.place(x); this.sh = damp(this.sh, .5, 8, dt); if (q > .62) { this.ph = 'open'; this.q = .05; } }
    if (p === 'fly') { const k = clamp(this.q / .26), x = this.side * (1 - 2 * k); this.place(x); if (k >= 1) { this.side *= -1; this.ph = 'land'; this.q = 0; sfx('tap9'); this.row.visible = true; } }
    if (p === 'land') { this.place(this.side); this.row.position.set(0, TOPY + .001, lerp(.19, .21, clamp(this.q * 3))); if (this.q > 1.15) this.pull(.3); }
    if (p === 'beat') { const q = this.q; this.sw = q < .11 ? smooth(0, .11, q) : 1 - smooth(.15, .36, q); U.swing(this.sw); this.sh = q < .10 ? this.sh : damp(this.sh, 0, 22, dt); this.row.position.z = Math.max(this.row.position.z, Math.min(FELL + .002, PIV[1] + Math.sin(this.sw * SWING) * .76)); this.place(this.side); if (!this.hit9 && q > .105) { this.hit9 = 1; sfx('thud'); this.shake = .035 * this.hitq; this.row.visible = false; this.y += STEP; const k = (this.T.at(-1) + this.E.at(-1)) / 2; if (k < .62) this.fault(1 - k); else if (k > .97 && this.i % 5 === 4) ui.flash('Even', 'good'); } if (q > .38) { this.hit9 = 0; this.sw = 0; U.swing(0); this.next(); } }
    if (p === 'tie') { this.ring.scale.setScalar(1 + .10 * Math.sin(this.t * 5)); this.ring.quaternion.copy(this.camera.quaternion); this.sh = damp(this.sh, .25, 6, dt); if (this.tied) { this.tied += dt; const k = clamp(this.tied / .5); this.loose.forEach(m => m.scale.set(1 - .5 * k, 1 - .9 * k, 1 + .2 * k)); if (k >= 1) { this.tied = 0; this.loose.forEach(m => { m.visible = false; }); this.ring.visible = false; ui.hint(''); if (this.need[this.i] !== this.c) { this.ph = 'swap'; this.mark(); } else this.ph = 'open'; this.q = 0; } } else if (input.press) { const v = this.ring.getWorldPosition(V3()).project(this.camera), d = Math.hypot((v.x - input.x) * innerWidth / 2, (v.y - input.y) * innerHeight / 2); if (d < (input.touch ? 74 : 52)) { this.tied = .001; sfx('stitch'); sfx('set'); } } else if (this.q > 7) { this.tied = .001; sfx('stitch'); this.bad++; } }
    if (p === 'swap') this.sh = damp(this.sh, 0, 10, dt); U.shed(.06 + .94 * this.sh, this.k); const on = p === 'open' && this.sh > .86; ui.gauge('a', { label: 'The threads', v: this.sh, zone: [.86, 1], text: on ? 'Now' : p === 'land' ? 'Pull' : '' });
  }
  end() {
    if (this.ph === 'end') return; this.ph = 'end'; this.q = 0; stopLoops(); ui.clear(); ui.hint(''); ui.step(1); ui.buttons([]); this.ring.visible = this.row.visible = this.tail.visible = false; this.loose.forEach(m => { m.visible = false; }); this.S.visible = false; const av = L => L.length ? L.reduce((a, b) => a + b, 0) / L.length : .5, a = av(this.T), b = av(this.E), c = clamp(1 - this.bad * .14 + .05 * this.st), up = v => lerp(v, 1, this.st * .45), R = [['Rhythm', up(a)], ['Evenness', up(b)], ['Threads', c]]; this.res = { q: clamp(.50 * R[0][1] + .32 * R[1][1] + .18 * c - .03), bars: R }; sfx('good');
    const s = low(); this.cam(s ? [6.6, 9.6, 10.4] : [5.6, 10.2, 12.2], s ? [3.4, 4.4, 1.2] : [0, 3.4, 1.0]); this.rest = this.y + .75; this.wait = setTimeout(() => { if (this.dead) return; const r = this.o.describe?.(this.res) || { name: this.o.title, grade: String(Math.round(this.res.q * 100)), bars: R }; sfx('done'); ui.reveal({ ...r, buttons: [{ label: 'Take it', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(this.res) }] }); }, 1300);
  }
  ending(dt) { this.sh = damp(this.sh, 0, 6, dt); this.U.shed(.06 + .94 * this.sh, this.k); this.sw = damp(this.sw, 0, 6, dt); this.U.swing(this.sw); this.y = damp(this.y, this.rest, 1.1, dt); }
  auto() { if (this.ph === 'end') return; while (this.T.length < this.N) { this.T.push(.94); this.E.push(.94); } this.end(); }
  dispose() { this.dead = 1; clearTimeout(this.wait); if (this.keys) removeEventListener('keydown', this.keys); super.dispose(); }
}
void entry; void std;
return { Loom };
})();
const { Loom } = $craft_loom;
// ---- craft_vat.js
const $craft_vat = (() => {
// Dyeing. The cloth hangs over a stick, and you hold it under and keep it moving. It only takes so much colour at a time, so it goes in about four times.
// The little piece of cloth at the edge of the vat shows which colour it has to become. What you lift out too early stays pale, and what doesn't move gets spots.












const say = (t, m) => input.touch ? t : m, low = () => innerHeight < 520, K = 10, LEN = 3.7, WID = 4.3, MAX = .30, lin = h => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; }, st = v => Math.round(255 * Math.sqrt(clamp(v))), mix3 = (a, b, k) => [0, 1, 2].map(i => lerp(a[i], b[i], k)), hex = c => new THREE.Color(...c).getHex();
const RAW = { linen: 0xd9cfb6, cotton: 0xeee6d4, wool: 0xe4d8be, silk: 0xf0e6cf };

// o: { e: { c, R: what is in the vat }, m: the cloth, n, title, sub, lesson, steady 0 to 1, lv, describe(res), onDone(res), onCancel(started) }. res: { q, bars }
class Vat extends Macro {
  constructor(o) {
    super({ fov: 34 }); this.o = o; this.ease = 3.4; this.dofA = 1.1; this.st = clamp(o.steady || 0); this.ph = 'up'; this.q = 0; this.k = 0; this.got = 0; this.even = 1; this.dips = 0; this.spill = 0; this.E = []; this.air = 1; this.sp = 0; this.ang = 0; this.p = V3(); this.y = 4.7; this.seed = Math.random() * 90; this.raw = lin(RAW[o.m.f] || 0xe2d8c2); this.dye = lin(o.m.c); const R = o.e.R || [], sum = R.reduce((a, b) => a + b, 0) || 1; this.woad = (R[PIG.findIndex(q => q[0] === 'Woad')] || 0) / sum;
    this.key.position.set(-7, 18, 9); this.key.intensity = 3.2; this.key.distance = 90; this.key.angle = .8; this.key.shadow.camera.far = 60; this.rim.intensity = 1.0; const f = new THREE.DirectionalLight(0xdfe8f4, .5); f.position.set(6, 12, 14); this.scene.add(f);
    const V = this.V = vat({ c: o.m.c, fire: 1 }); V.scale.setScalar(K); V.position.y = -(.24 + .74 - .11) * K; V.userData.dye.visible = false; this.scene.add(V); this.water(); this.cloth(); this.swatch(); this.fire.position.set(0, -7.6, 3.6); this.fire.distance = 26;
    ui.show(o.title, o.sub, ['Dye it', 'Hang it up']); ui.step(0); this.view(1); leave({ onCancel: () => this.o.onCancel(this.dips > 0 && this.ph !== 'end') }, o.lesson ? [] : [{ label: 'Skip the rest', fn: () => this.skip() }]);
    this.box = el('div', 'pw9v', this.a9 = el('i'), this.b9 = el('i'), el('span', '', 'Now'), el('span', '', 'Wanted')); this.b9.style.background = css(o.m.c); ui.extra(this.box); this.paint(); this.tells(); ui.hint(`${say('Hold your finger on the vat', 'Hold the mouse button')} to dip the cloth, and keep it moving. Let go to lift it out.`);
  }
  backdrop() { // the yard behind the house: stone slabs, a wall, and a line with cloth that is drying
    const s = this.scene, T = this.table = new THREE.Group(); this.candles = []; s.add(T); const g = std(0x2c2620, .9); for (let i = -4; i <= 4; i++) for (let j = -3; j <= 3; j++) add(T, rbox(5.9, .5, 5.9, .12), g, i * 6 + (j & 1) * 3, -8.95, j * 6); const w = add(T, new THREE.PlaneGeometry(90, 40), std(0x1d1813, 1), 0, 4, -17); w.castShadow = false;
    const L = [0x8f2d22, 0xc79a3a, 0x3a68a0, 0xd9cfb6, 0x6a4a30, 0x24483c]; add(T, cyl(.05, .05, 60, 6), M.handle(), 0, 9.4, -11.5, 0, 0, PI / 2); L.forEach((c, i) => { const g9 = new THREE.PlaneGeometry(4.6, 9, 26, 6), P = g9.attributes.position; for (let k = 0; k < P.count; k++) { const u = P.getX(k), v = (4.5 - P.getY(k)) / 9; P.setZ(k, Math.sin(u * 2.3 + i) * .30 * (.25 + v) + Math.sin(u * 1.1 + i * 2) * .25 * v); } g9.computeVertexNormals(); weave(g9, { f: 'linen', c }, { uv: k => [P.getX(k) * 90, P.getY(k) * 90] }); const o = add(T, g9, clothMat(), (i - 2.5) * 6.1, 4.9, -11.5); o.castShadow = false; });
  }
  view(snap) { const a = this.camera.aspect || innerWidth / innerHeight, L = low(), d = lerp(1.25, 1, smooth(1.2, 1.7, a)); this.cam([0, (L ? 9.0 : 9.4) * d, (L ? 11.4 : 12.4) * d], [0, L ? 1.5 : 1.25, 0], snap); }
  water() { const n = light() ? 30 : 46, r = light() ? 8 : 13, g = new THREE.RingGeometry(.001, 3.72, n, r); g.rotateX(-PI / 2); const c = this.dye.map((v, i) => v * .34 + [.006, .005, .004][i]); this.wm = new THREE.MeshStandardMaterial({ color: new THREE.Color(...c), roughness: .10, metalness: 0, envMapIntensity: 1.1 }); this.w = new THREE.Mesh(g, this.wm); this.w.receiveShadow = true; this.w.frustumCulled = false; this.scene.add(this.w); this.wave = 0; }
  cloth() { // one long piece over a stick, so that both ends hang down
    const nu = light() ? 26 : 40, nv = light() ? 26 : 38, g = new THREE.PlaneGeometry(1, 1, nu, nv), P = g.attributes.position; this.uv = [...Array(P.count)].map((_, i) => [g.attributes.uv.getX(i) - .5, g.attributes.uv.getY(i) * 2 - 1]); const mm = 60; weave(g, { f: this.o.m.f, c: hex(this.raw) }, { uv: i => [this.uv[i][0] * WID * mm, this.uv[i][1] * LEN * mm] }); this.c = new THREE.Mesh(g, clothMat()); this.c.castShadow = this.c.receiveShadow = true; this.c.frustumCulled = false; this.hang = new THREE.Group(); this.hang.add(this.c); add(this.hang, cyl(.13, .13, WID + 1.7, 16), M.handle(), 0, 0, 0, 0, 0, PI / 2); this.scene.add(this.hang);
  }
  swatch() { const g = new THREE.Group(), q = new THREE.PlaneGeometry(1.35, 1.15, 12, 4), P = q.attributes.position; for (let i = 0; i < P.count; i++) P.setZ(i, .05 * Math.sin(P.getX(i) * 5)); q.computeVertexNormals(); weave(q, this.o.m, { uv: i => [P.getX(i) * 60, P.getY(i) * 60] }); add(g, q, clothMat(), 0, -.62, .06); add(g, rbox(.34, .46, .22, .04), M.handle(), 0, .06, .05); const a = .62; g.position.set(Math.sin(a) * 4.42, .98, Math.cos(a) * 4.42); g.rotation.y = a; this.scene.add(g); this.sw9 = g; }

  // ---------- how it looks ----------
  // The colour that a place has: how much dye it took, and whether it has stood in the air yet. Woad comes out green and turns blue while you look at it
  tint(k, air = this.air) { const a = mix3(this.raw, this.dye, clamp(k)); if (k > 1) for (let i = 0; i < 3; i++) a[i] *= 1 - (k - 1) * 1.6; const g = [.30, .36, .07], w = this.woad * (1 - air) * smooth(.02, .3, k) * .8; return mix3(a, g, w); }
  paint() { const A = this.c.geometry.attributes.aC, D = A.array, wet = this.ph === 'end' ? 1 : .74, sp = (1 - this.even) * 1.5; for (let i = 0; i < this.uv.length; i++) { const [u, v] = this.uv[i], n = noise3(u * 5.5 + this.seed, v * 4.2, 3) + .5 * noise3(u * 13, v * 10 + this.seed, 7), c = this.tint(this.k * (1 + clamp(n * sp, -.75, .5))); for (let q = 0; q < 3; q++) D[i * 4 + q] = st(c[q] * wet); } A.needsUpdate = true; this.a9.style.background = css(hex(this.tint(this.k).map(v => clamp(v)))); }
  shape(dt) { // the folds, and how it drags behind the stick
    const P = this.c.geometry.attributes.position, t = this.t, d = this.ph === 'in' ? 1 : .35, s = this.sway = damp(this.sway || 0, clamp(this.vx || 0, -6, 6) * .055, 5, dt), z9 = this.swz = damp(this.swz || 0, clamp(this.vz || 0, -6, 6) * .055, 5, dt); for (let i = 0; i < this.uv.length; i++) { const [u, v] = this.uv[i], a = Math.abs(v), y = -a * LEN + .14 * Math.cos(Math.min(1, a * 9) * PI / 2), f = Math.sin(u * 24 + v * .8) * .13 * smooth(.02, .5, a) + Math.sin(u * 9 + 1.3 + v) * .16 * a; P.setXYZ(i, u * WID * (1 - .10 * a) - s * a * a * 2.2 + Math.sin(t * 1.3 + a * 2) * .05 * d * a, y, Math.sign(v || 1) * (.15 * Math.min(1, a * 9) + .22 * a) + f - z9 * a * a * 2.2); } P.needsUpdate = true; this.c.geometry.computeVertexNormals();
  }
  ripple(dt) { this.wave = damp(this.wave, this.ph === 'in' ? clamp(.25 + this.sp * .16, .2, 1) : .12, 3, dt); const P = this.w.geometry.attributes.position, t = this.t, x = this.p.x, z = this.p.z, a = this.wave * .13; for (let i = 0; i < P.count; i++) { const X = P.getX(i), Z = P.getZ(i), d = Math.hypot(X - x, Z - z), r = Math.hypot(X, Z), e = 1 - smooth(3.3, 3.72, r) * .5; P.setY(i, e * a * (Math.sin(d * 4.2 - t * 7) * Math.exp(-d * .35) + .45 * Math.sin(X * 2.1 + t * 2.3) + .4 * Math.sin(Z * 2.7 - t * 1.9))); } P.needsUpdate = true; this.w.geometry.computeVertexNormals(); }
  tells() { const z = [.94, 1.04].map(v => v / 1.16), on = this.ph === 'in'; ui.gauge('a', { label: 'Colour', v: this.k / 1.16, zone: z, text: on && this.got > MAX * .88 ? 'Lift it' : this.k > .9 ? '' : `Dip ${Math.max(1, this.dips)}` }); ui.gauge('b', { label: 'Evenness', v: this.even, text: on && this.sp < .8 ? 'Move it' : on && this.sp > 10 ? 'Gently' : '' }); }

  // ---------- what you do ----------
  update(dt) { dt = Math.min(dt, .05); if (!this.dead) this.run(dt); this.base(dt); }
  run(dt) {
    this.q += dt; this.fire.intensity = 26 * (.8 + .3 * noise3(this.t * 5, 1, 0)); const h = this.hitPlane(.4), H = this.hang; let vx = 0, vz = 0;
    if (h) { const r = Math.hypot(h.x, h.z), k = r > 1.25 ? 1.25 / r : 1, X = h.x * k, Z = h.z * k, on = this.ph === 'in' || this.ph === 'up' && (!input.touch || input.down); if (on) { const x0 = this.p.x, z0 = this.p.z; this.p.x = damp(x0, X, 11, dt); this.p.z = damp(z0, Z, 11, dt); vx = (this.p.x - x0) / dt; vz = (this.p.z - z0) / dt; } if (this.lh) this.raw9 = Math.hypot(h.x - this.lh.x, h.z - this.lh.z) / dt; this.lh = h.clone(); } this.vx = vx; this.vz = vz; const v = input.down ? Math.min(30, this.raw9 || 0) : 0; this.sp = damp(this.sp, v, v > this.sp ? 9 : 3.2, dt);
    if (this.ph === 'up') { this.y = damp(this.y, 4.7, 4.6, dt); if (this.air < 1) { this.air = Math.min(1, this.air + dt / 1.5); if (this.t - (this.pt || 0) > .07) { this.pt = this.t; this.paint(); } } if (this.q < 1.6 && this.dips && Math.random() < dt * 22) this.drop(); if (input.press && h && this.q > .35 && (Math.hypot(h.x, h.z) < 6.5)) { this.ph = 'in'; this.q = 0; this.got = 0; this.dips++; this.hit = 0; this.view9 = 1; if (this.dips > 1) ui.hint(''); } }
    else if (this.ph === 'in') {
      this.y = damp(this.y, .55, 7, dt); if (!this.hit && this.y < 2.2) { this.hit = 1; sfx('splash'); this.wave = 1.6; this.spray(this.p.x, .2, this.p.z, 22, { v: 2.4, c: this.dye.map(q => q * 1.4 + .02), life: .7, size: .05, up: 2.2, g: 11, fl: 0 }); } const under = this.y < 1.3;
      if (under) { const g = MAX * (1 + .12 * ((this.o.lv || 1) - 1)), r = .175 * Math.max(.07, 1 - (this.got / g) ** 2.2), d = dt * r; this.got += d; this.k = Math.min(1.16, this.k + d); const ok = this.sp > .8 && this.sp < 11; this.even = clamp(this.even + dt * (this.sp < .8 ? -.24 * (1 - .5 * this.st) : ok ? .16 : .02)); if (this.sp > 13 && (this.sl = (this.sl || 0) + dt) > .25) { this.sl = -.4; this.spill++; sfx('splash'); this.spray(this.p.x, .3, this.p.z, 18, { v: 4.5, c: this.dye.map(q => q * 1.4 + .02), life: .8, size: .055, up: 1.8, g: 12, fl: 0 }); if (this.spill < 3) ui.flash('Gently', 'bad'); } if (this.q > (this.sq || .6)) { this.sq = this.q + .55; if (this.sp > 1) sfx('surf'); } if (this.o.lesson && this.dips === 1 && this.got > g * .9 && !this.t1) { this.t1 = 1; ui.hint('Now it takes no more. Let go to lift it out, and dip it again.'); } }
      if (!input.down) { this.sq = .6; this.ph = 'up'; this.q = 0; this.air = this.woad > .15 ? 0 : 1; this.E.push(this.even); this.paint(); sfx('drip'); if (this.k > .915) return this.finish(); if (this.o.lesson && this.dips === 1) ui.hint('It has become a little darker. Compare the two colours at the side, and stop when they are the same.'); }
    }
    else if (this.ph === 'fin') { this.y = damp(this.y, 4.7, 4.6, dt); if (this.air < 1) this.air = Math.min(1, this.air + dt / 1.2); if (Math.random() < dt * 16) this.drop(); if (this.t - (this.pt || 0) > .07) { this.pt = this.t; this.paint(); } if (this.q > 1.5) this.end(); }
    else { this.y = damp(this.y, 4.5, 3, dt); this.p.x = damp(this.p.x, 0, 3, dt); this.p.z = damp(this.p.z, 0, 3, dt); this.ang = damp(this.ang, .42, 2, dt); }
    if (this.ph === 'in') this.ang = damp(this.ang, clamp(this.p.x * .22 + Math.sin(this.t * 1.1) * .12, -.5, .5), 3, dt); else if (this.ph === 'up') this.ang = damp(this.ang, 0, 3, dt); H.position.set(this.p.x, this.y, this.p.z); H.rotation.y = this.ang; H.rotation.z = Math.sin(this.t * 1.7) * .012; this.shape(dt); this.ripple(dt); if (this.ph !== 'end') { this.view(); this.tells(); if (Math.random() < dt * 9) this.steam((Math.random() - .5) * 4, .2, (Math.random() - .5) * 4, 1, 1); }
  }
  drop() { const u = (Math.random() - .5) * WID * .85, s = Math.random() < .5 ? -1 : 1, c = this.dye.map(q => q * 1.3 + .03); this.sparks.add(this.p.x + Math.cos(this.ang) * u, this.y - LEN + .1, this.p.z - Math.sin(this.ang) * u + s * .36, 0, -1, 0, { life: .5, size: .07, c, c1: c, grav: 14, floor: 0, bounce: 0 }); }
  finish() { this.ph = 'fin'; this.q = 0; ui.flash(Math.abs(this.k - .99) < .05 ? 'Just right' : this.k > 1.04 ? 'A little dark' : 'Good', this.k > 1.04 ? 'bad' : 'good'); ui.hint(''); ui.buttons([]); }
  skip() { if (this.ph === 'end') return; this.k = .9; this.even = Math.min(this.even, .6); this.E = [.5]; this.air = 1; this.half = 1; this.dips ||= 1; this.end(); }
  end() {
    if (this.ph === 'end') return; this.ph = 'end'; this.q = 0; stopLoops(); this.air = 1; this.paint(); ui.clear(); ui.hint(''); ui.step(1); ui.buttons([]); const up = v => lerp(v, 1, this.st * .4), m = this.E.reduce((a, b) => a + b, 0) / (this.E.length || 1), a = up(this.half ? .5 : clamp(1 - Math.max(0, Math.abs(this.k - .99) - .05) * 7)), b = up(this.half ? .5 : clamp(.45 * m + .55 * this.even)), c = up(this.half ? .5 : clamp(1 - .22 * this.spill)), R = [['Shade', a], ['Evenness', b], ['Cleanness', c]]; this.res = { q: clamp(.48 * a + .40 * b + .12 * c - .02), bars: R }; sfx('good'); const s = low(); this.ease = 2; this.cam(s ? [3.2, 6.6, 11.6] : [2.6, 6.8, 12.6], s ? [2.9, 2.6, 0] : [0, 1.9, 0]);
    this.wait = setTimeout(() => { if (this.dead) return; const r = this.o.describe?.(this.res) || { name: this.o.title, grade: String(Math.round(this.res.q * 100)), bars: R }; sfx('done'); ui.reveal({ ...r, buttons: [{ label: 'Take it', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(this.res) }] }); }, 1300);
  }
  auto() { if (this.ph === 'end') return; this.k = .99; this.even = .94; this.E = [.94]; this.dips = 4; this.end(); }
  dispose() { this.dead = 1; clearTimeout(this.wait); super.dispose(); }
}
void TAU;
return { Vat };
})();
const { Vat } = $craft_vat;

// T: what this file needs from tailoring.js: { cl, made, known, fabs, mine, less, up, draw, plan, home, stop }
let G = null, T = null; export const wire = (g, t) => { G = g; T = t; LIB.dyed = c => !!S?.cl9?.dy?.some(q => q.c === c); };
const r1 = v => Math.round(v * 10) / 10, m1 = n => `${r1(n)} ${r1(n) === 1 ? 'metre' : 'metres'}`, big = s => s ? s[0].toUpperCase() + s.slice(1) : s, cl = () => T.cl();
// up: which tool, at: where it stands, by: who makes it
export const MACH = {
  w: { up: 'cloom', at: 'loom', n: 'The loom', sub: 'Whatever you weave here doesn’t exist anywhere else', neu: 'Think up a new pattern', none: 'You haven’t thought up a pattern yet. Two colours and a few stripes are enough to begin with.', go: 'Weave it', stuff: 'The thread costs', did: 'woven', where: 'You need a loom for that. Jasper Sedge builds them.', lack: 'You have to weave it first.' },
  p: { up: 'cprint', at: 'table', n: 'The printing blocks', sub: 'Your own drawing, pressed onto the cloth by hand', neu: 'Draw a new one', none: 'You haven’t drawn anything yet. One flower is enough to begin with.', go: 'Print it', stuff: 'The cloth and the ink cost', did: 'printed', where: 'You need printing blocks for that. Dorothea Whetstone sells the tools.', lack: 'You have to print it first.' },
  d: { up: 'cvat', at: 'vat', n: 'The vat', sub: 'Any colour that you can mix', neu: 'Mix a new colour', none: 'You haven’t mixed a colour yet.', go: 'Dye it', stuff: 'The cloth and the dye cost', did: 'dyed', where: 'You need a vat for that. Hamish Staveley makes them.', lack: 'You have to dye it first.' },
};
export const lv9 = k => S.up?.[MACH[k].up] || 0, kindOf = m => m.p === OWN ? entry(m.d)?.k || 'w' : 'd', any9 = () => ['w', 'p', 'd'].some(k => lv9(k) > 0);
const LEN = k => lv9(k) > 1 ? [4, 8, 12, 20] : [4, 8, 12], BASE = 0xf1ece0; // plain white cloth goes into the vat

// ---------- the book ----------
export const list = k => k === 'd' ? cl().dy.filter(q => !q.off).map(q => ({ k: 'd', id: q.c, ...q })) : Object.values(cl().pw).filter(e => e.k === k && !e.off).sort((a, b) => (b.z || 0) - (a.z || 0) || b.id - a.id); // z: when it was used last
// Is anything in the game made of it, or meant to be?
function used(id) { let hit = false; const seen = new Set(), t = `|${OWN}|${id}|`, walk = o => { if (hit || o === null) return; if (typeof o === 'string') { if (o.includes(t)) hit = true; return; } if (typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (o.p === OWN && o.d === id) { hit = true; return; } if (Array.isArray(o)) o.forEach(walk); else for (const k in o) { if (k.includes(t)) hit = true; if (k !== 'pw') walk(o[k]); } }; walk(S); return hit; }
let last = 1; function number() { const L = cl().pw; for (let i = 0; i < 62; i++) { last = last >= 63 ? 2 : last + 1; if (!L[last]) return last; } const old = Object.values(L).sort((a, b) => (b.off ? 1 : 0) - (a.off ? 1 : 0) || (a.z || 0) - (b.z || 0)).find(e => !used(e.id)); if (!old) return 0; delete L[old.id]; return old.id; }
// Writes a pattern or a colour down. was: the number that it was changed from. That one goes, unless something has been made of it already
export function keep(e, was) {
  const q = cl(), now = q.tk = (q.tk || 0) + 1; if (e.k === 'd') { const c = mix(e.R); if (TONES.includes(c)) { toast(`You can buy that colour. It’s just ${toneOf(c)}.`, '', 4500); return undefined; } const o = q.dy.find(x => x.c === c); if (o) { o.n = e.n || o.n; delete o.off; } else q.dy.unshift({ c, n: e.n, R: [...e.R], z: now }); if (q.dy.length > 30) { const i = q.dy.findLastIndex(x => x.off); if (i >= 0) q.dy.splice(i, 1); } sfx('page'); changed('own'); G.save(); return c; }
  if (e.k === 'p' && !e.L.length) { toast('There’s nothing on the block yet.', '', 3500); return undefined; } const id = number(); if (!id) { toast('Your pattern book is full. Cross one out that you don’t need any more.', 'bad', 5000); return undefined; } const x = { ...structuredClone(e), id, z: now }; delete x.ink; delete x.was9; q.pw[id] = x; if (was && q.pw[was] && !used(was)) delete q.pw[was]; sfx('page'); if (!S.seen.own9) { S.seen.own9 = S.day; toast('Your own pattern is in the book now. You can use it for everything that you draw.', 'good', 6000); } changed('own'); G.save(); return id;
}
function cross(k, e) { const q = cl(); if (k === 'd') { const o = q.dy.find(x => x.c === e.id); if (o) o.off = 1; } else if (used(e.id)) e.off = 1; else delete q.pw[e.id]; sfx('page'); changed('own'); G.save(); }

// What the drawing room has to know (drawroom.js)
export const book = () => ({
  shades: () => list('d').map(q => q.c), list, can: k => lv9(k) > 0, keep, have: m => cl().st[matKey(m)] || 0, lack: m => MACH[kindOf(m)].lack,
  hint: () => T.has() && !lv9('w') ? 'With a loom you could weave stripes and checks of your own. Jasper Sedge builds one.' : T.has() && !lv9('p') ? 'With printing blocks you could put your own drawings on the cloth. Dorothea Whetstone sells the tools for them.' : '',
  dye: () => T.has() && !lv9('d') ? 'With a vat you could mix your own colours. Hamish Staveley makes one.' : '',
});

// ---------- at the loom, the printing table and the vat ----------
const at = { w: { f: 'wool', n: 8 }, p: { f: 'cotton', n: 8, c: BASE }, d: { f: 'linen', n: 8 } };
// The cloth that comes out, the plain cloth that it takes, and what all of it costs
const matOf = (k, e, A) => k === 'w' ? { f: A.f, c: mainC(e), p: OWN, d: e.id, s: 3 } : k === 'p' ? { f: A.f, c: A.c, p: OWN, d: e.id, s: 3 } : { f: A.f, c: e.c };
function costs(k, e, A) { const p = FAB[A.f].p, n = A.n; if (k === 'w') return { c: Math.round(T.less(n * p * .6)), b: null }; const b = { f: A.f, c: k === 'p' ? A.c : BASE }, K = matKey(b), own = Math.min(n, cl().st[K] || 0), miss = r1(n - own), c = Math.round(T.less((homemade(b) ? 0 : miss * p) + n * (k === 'p' ? p * .05 + .5 : p * .03 + .4))); return { c, b, K, own, lack: homemade(b) ? miss : 0 }; }
const HEART = 4, knows = k => (cl().mk9[k] || 0) >= HEART && (cl().hq9[k] || 0) >= .7, heartQ = k => Math.min(cl().hq9[k] || 0, .76 + .03 * lv9(k));
function bring(k, e, A, q, m = matOf(k, e, A)) { // onto the shelf
  const z = cl(), key = matKey(m), had = z.st[key] || 0, o = z.cq[key] ?? q; z.cq[key] = Math.round((o * had + q * A.n) / (had + A.n) * 1000) / 1000; z.st[key] = r1(had + A.n); z.mk9[k] = (z.mk9[k] || 0) + 1; z.hq9[k] = Math.max(z.hq9[k] || 0, q); const K = Object.keys(z.cq); if (K.length > 90) for (const x of K) if (!z.st[x]) delete z.cq[x]; if (k !== 'd') e.z = z.tk = (z.tk || 0) + 1; if (k === 'w') z.lo = key; else if (k === 'd') z.va = e.c; else z.pr = e.L.find(o => o[1] >= 0)?.[1] ?? z.pr; /* what stands on the loom, in the vat and in the tray (loomkit.js) */ gain(16 + 26 * q); G.workTime(.35 + .02 * A.n); changed('stock'); G.save(); return m;
}
function pay(k, e, A) { const c = costs(k, e, A), st = cl().st; S.money -= c.c; if (c.own) { st[c.K] = r1(st[c.K] - c.own); if (st[c.K] < .1) delete st[c.K]; } return () => { S.money += c.c; if (c.own) cl().st[c.K] = r1((cl().st[c.K] || 0) + c.own); changed('stock'); G.save(); }; }
// pre: { id, f, c, n, need: [how much, the cut] } what should be chosen already, and what it is for
export function shed(k, pre = {}) {
  const M = MACH[k], A = at[k], fabs = GOOD9[k].filter(f => T.fabs().includes(f)), goal = pre.need; if (lv9(k) < 1) return toast(M.where, '', 5000); if (pre.f) A.f = pre.f; if (pre.c !== undefined && k === 'p') A.c = pre.c; if (pre.id) A.id = pre.id; if (!fabs.includes(A.f)) A.f = fabs[0]; if (goal) A.n = LEN(k).find(n => n >= goal[0]) || LEN(k).at(-1); if (!LEN(k).includes(A.n)) A.n = 8;
  P.sheet(M.n, goal ? `You need ${m1(goal[0])} for what you want to sew` : M.sub, again => {
    const L = list(k), e = L.find(q => q.id === A.id) || L[0], K = P.kit; if (!e) return [P.empty(M.none), el('div', 'acts', btn(M.neu, () => think(k), { pri: 1 }))]; A.id = e.id; const m = matOf(k, e, A), c = costs(k, e, A), poor = c.c > S.money, have = cl().st[matKey(m)] || 0, pic = k === 'd' ? pot(e.c) : swatch(e, 440, 250, e.k === 'w' ? .55 : .7, k === 'p' ? A.c : 0); pic.className = 'pw9big';
    return P.split(el('div', '', P.grid(...L.map(q => K.cell(k === 'd' ? pot(q.c) : small9(q, k === 'p' ? (q.id === A.id ? A.c : BASE) : 0), q.n || nameOf(k, q), sum(k, q), null, () => { A.id = q.id; again(); }, q.id === e.id ? 'on pw9c' : 'pw9c'))), el('div', 'acts', btn(M.neu, () => think(k)))),
      el('div', 'gside', pic, el('div', 'bigv', big(matName(m))), el('p', 'note', about(k, e)), el('div', 'pw9x', btn('Change it', () => think(k, e)), goal ? null : btn('Cross it out', () => P.sheet('Cross it out?', e.n || nameOf(k, e), () => [el('p', 'note', 'Whatever you have made of it stays as it is. It only disappears from this book.'), el('div', 'acts', btn('Cross it out', () => { cross(k, e); close(true); shed(k); }, { pri: 1 }), btn('Keep it', () => { close(true); shed(k); }))], { size: 'small' }))), P.h4('Which cloth?'), K.tabs(fabs.map(f => [f, FAB[f].n]), A.f, f => { A.f = f; again(); }), ...(k === 'p' ? [P.h4('The cloth under it'), el('div', 'cdots pw9g', [...TONES, ...list('d').map(q => q.c)].map(t => { const b = el('button', t === A.c ? 'on' : ''); b.style.background = '#' + t.toString(16).padStart(6, '0'); b.setAttribute('aria-label', `Ground ${toneOf(t)}`); b.onclick = ev => { ev.stopPropagation(); sfx('click'); A.c = t; again(); }; return b; }))] : []),
        P.h4('How much of it?'), K.tabs(LEN(k).map(n => [n, `${n} metres`]), A.n, n => { A.n = n; again(); }), K.stat(M.stuff, crowns(c.c)), c.own ? K.stat('From your shelf', `${m1(c.own)} of plain cloth`) : null, have ? K.stat('You have', `${m1(have)}, judged ${Math.round((cl().cq[matKey(m)] ?? .7) * 100)}`) : null,
        el('div', 'acts', btn(M.go, () => work(k, e, A, goal), { pri: 1, key: 'E', code: 'KeyE', off: poor || !!c.lack }), knows(k) ? btn(`By heart: ${Math.round(heartQ(k) * 100)}`, () => { pay(k, e, A); const q = heartQ(k); bring(k, e, A, q); sfx('done'); told(m, A.n, q); if (goal) { close(true); T.plan(goal[1]); } else again(); }, { off: poor || !!c.lack }) : null),
        poor ? el('p', 'warn', `You only have ${crowns(Math.floor(S.money))}.`) : c.lack ? el('p', 'warn', `You need ${m1(c.lack)} more of the cloth in that colour. Dye it first.`) : !knows(k) && (cl().mk9[k] || 0) > 1 ? el('p', 'note', (cl().mk9[k] || 0) < HEART ? `${HEART - cl().mk9[k]} more, and you can do it by heart.` : 'Once one of them is judged 70 or better, you can do it by heart.') : null));
  });
}
const pot = c => { const o = document.createElement('canvas'); o.width = 220; o.height = 130; const x = o.getContext('2d'), g = x.createLinearGradient(0, 0, 220, 130), h = '#' + c.toString(16).padStart(6, '0'); x.fillStyle = h; x.fillRect(0, 0, 220, 130); g.addColorStop(0, 'rgba(255,255,255,.16)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.22)'); x.fillStyle = g; x.fillRect(0, 0, 220, 130); return o; };
const nameOf = (k, e) => k === 'w' ? big(['', 'striped', 'striped', 'checked'][lines(e)] || 'plain') + ' ' + toneOf(mainC(e)) : k === 'p' ? 'Printed' : big(toneOf(e.c)), sum = (k, e) => { const st = cl().st, n = Object.keys(st).filter(x => k === 'd' ? x.split('|')[1] === String(e.c) && x.split('|')[2] === '0' : x.includes(`|${OWN}|${e.id}|`)).reduce((a, x) => a + st[x], 0); return n ? `${m1(n)} on the shelf` : 'None on the shelf'; };
const about = (k, e) => { if (k === 'd') return 'You need ' + e.R.map((n, i) => n ? `${n} ${n > 1 ? 'parts' : 'part'} of ${PIG[i][0].toLowerCase()}` : '').filter(Boolean).join(', ').replace(/, ([^,]*)$/, ' and $1') + '.'; const s = sizeT(e).map(v => Math.round(v * 1000) / 10); return k === 'w' ? `${WEAVES[e.t || 0][0]}, out of ${YARN[e.w ?? 1][1].toLowerCase()} thread. It repeats every ${s[0]} centimetres.` : `It repeats every ${s[0]} centimetres.`; };
const told = (m, n, q, then = '') => toast(`${m1(n)} of ${matName(m)}, judged ${Math.round(q * 100)}. ${then || 'It lies on your shelf now.'}`, 'good', 6000);
function think(k, e) { close(true); return T.draw(null, () => shed(k), null, { k, e, made: id => T.home(MACH[k].at).then(() => shed(k, id === undefined ? {} : { id })) }); }

// The work itself. goal: [metres, the cut] when it is meant for something that you have drawn already
function work(k, e, A, goal) {
  close(true); const B = { ...A }, m = matOf(k, e, B), n = cl().mk9[k] || 0, lv = lv9(k); let out = null; const undo = pay(k, e, B), back = () => T.home(MACH[k].at), o = { e, m, n: B.n, title: e.n || nameOf(k, e), sub: `${m1(B.n)} of ${FAB[B.f].n.toLowerCase()}`, lesson: !n, steady: Math.min(.8, .07 * Math.min(6, n) + .14 * (lv - 1) + .06 * sk('clsteady')), lv,
    onCancel: started => { const give = () => { undo(); back().then(() => shed(k)); }; if (!started) return give(); P.sheet('Stop here?', 'You take it off again and put everything back. Nothing is lost.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Stop', () => { close(true); give(); })), { size: 'small' }); },
    describe: r => { out = clamp9(r.q + .04 * sk('w:touch')); return { name: big(matName(m)), grade: String(Math.round(out * 100)), bars: r.bars, text: `${m1(B.n)}. Whatever you sew out of it is worth ${Math.round((1.25 + .35 * out - 1) * 100)}% more.` }; },
    onDone: () => { if (out === null) return; const q = out; out = null; bring(k, e, B, q, m); back().then(() => { told(m, B.n, q); if (goal) T.plan(goal[1]); else shed(k); }); } };
  return G.stage(() => new { w: Loom, p: PrintBench, d: Vat }[k](o), T.room());
}
const clamp9 = v => Math.min(1, Math.max(0, Math.round(v * 1000) / 1000));
// There isn't enough of your own cloth for a design: straight to the place where it is made. d: the cut that it is for
export function lacks(q, d) { const k = kindOf(q.m); if (!T.mine() || lv9(k) < 1) return toast(`You need ${m1(q.buy)} more of ${matName(q.m)}. ${!T.mine() && lv9(k) ? 'You have to make it in your own workshop.' : MACH[k].where}`, 'bad', 6000); close(true); return shed(k, { id: k === 'd' ? q.m.c : q.m.d, f: q.m.f, c: q.m.c, need: [q.buy, d] }); }
export const worth = g => rare(g, k => cl().cq[k]);
void tone9; void TRY; void isCloth; void metreCost;
