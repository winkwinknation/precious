// Clothes that somebody has asked for. The orders stand in Florian's book. Some come from people whom you know by name: you take the piece to them, they change, and from then on they go about in it.
// An order: { id, k (somebody by name) or who and say, d: the cut, w: what they wish for, q: how well it has to be made, max: what they can spend, due }. S.cl9.o: what is open. S.cl9.np: who wears what. S.cl9.nd: who has had theirs.
import { S, changed, earn, itemName, itemValue, clothIn, rng, guildFour } from './state.js';
import { FAB, CUT, CLAY, plain, toneOf, cutOf, layers } from './cloth.js'; import { ownpat$OWN as OWN, ownpat$looks as looks, ownpat$entry as entry } from './core.js'; import { PLACES, worn } from './needle.js';
import { el, btn, toast, close, crowns, fade } from './ui.js';
import * as P from './panels.js';
import { warm } from './folk.js';
import { ASKERS, say, chain, bye } from './story.js';
import { CAST } from './people.js';
import { gain, XP, sk } from './skills.js';
import { sfx } from './audio.js';
import * as Dw from './dwell.js';  import * as Rp from './repute.js';  import * as Fa from './fashion.js'; import { HUE, PT9, KR, main } from './fashion.js';

import { TONE, baseName, matName, ofKey } from './cloth.js';


import { THREE, V3, PI, clamp, lerp, smooth, damp, input, look } from './core.js';
import { Macro, add } from './craft_smelt.js';
import { std, leave } from './craft_lab.js';
import { lathe } from './designs.js';
import { craft as ui } from './ui.js';
import { stopLoops } from './audio.js';
import { mat } from './tex.js';
import { Person } from './people.js';

import { RNG, TAU, noise3 } from './core.js';
import { rbox } from './props.js';
import { light } from './tex.js';
import { weave, clothMat } from './clothmesh.js';
// ---- craft_mend.js
const $craft_mend = (() => {
// Mending: a tear in a sleeve, a button that is missing, a hole in the knee.
// One movement is enough for all of it. You draw the needle from one side to the other and let go on the mark, and a tear closes behind your hand.









const { sin, cos, abs, hypot, sqrt, exp, sign, round, floor } = Math, say = (t, m) => input.touch ? t : m, low = () => innerHeight < 520;
const XW = 14, ZW = 4.8, MM = 15, R9 = 2.05, HO = .58; // half the length and half the width of what lies on the table, how many millimetres one unit is, the size of a button and where its holes are
const env = z => .14 + .66 * sqrt(Math.max(0, 1 - clamp(abs(z) / ZW) ** 5));
let rf = 1; const ruck = (x, z) => rf * (.17 * noise3(x * .22, z * .30, 3) + .05 * noise3(x * .7, z * .6, 8) + (.05 + .12 * smooth(3.5, 8, abs(x))) * noise3(x * .95 + z * .5, z * .22, 5)) * (1 - clamp(abs(z) / ZW) ** 4);
// A piece of thread from -.5 to .5 along x: two strands twisted round each other, and both ends go down into the cloth
function thread(nu, nv) { const P = [], I = [], w = nv + 1; for (let i = 0; i <= nu; i++) { const t = i / nu, e = abs(2 * t - 1), r = .5 * sqrt(Math.max(.0004, 1 - e ** 7)), y = -.30 + .52 * (1 - e ** 5); for (let j = 0; j <= nv; j++) { const a = -PI / 2 + TAU * j / nv, k = r * (.74 + .30 * abs(cos(a - t * TAU * 1.5))); P.push(t - .5, y + sin(a) * k, cos(a) * k); if (i < nu && j < nv) { const q = i * w + j; I.push(q, q + 1, q + w, q + 1, q + w + 1, q + w); } } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(floor(nu / 2) * w + floor(nv / 2)) < 0) { for (let i = 0; i < I.length; i += 3) { const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } g.setIndex(I); g.computeVertexNormals(); } return g; }
const bright = c => { const q = new THREE.Color(c); return q.r * .3 + q.g * .6 + q.b * .1; };

// ---------- what a patch can look like ----------
const HEART = (() => { const T = []; for (let i = 0; i < 720; i++) { const t = i / 720 * TAU, x = 16 * sin(t) ** 3, y = -(13 * cos(t) - 5 * cos(2 * t) - 2 * cos(3 * t) - cos(4 * t)) - 2.9; T.push([(Math.atan2(y, x) + TAU) % TAU, hypot(x, y) / 14.6]); } return T.sort((a, b) => a[0] - b[0]); })();
// How far the edge is from the middle, in every direction. Up is -z
const SHAPE = { square: ['Square', a => 2.30 / (abs(cos(a)) ** 7 + abs(sin(a)) ** 7) ** (1 / 7)], round: ['Round', () => 2.45], heart: ['Heart', a => { a = (a % TAU + TAU) % TAU; let l = 0, h = HEART.length - 1; while (h - l > 1) { const m = l + h >> 1; if (HEART[m][0] < a) l = m; else h = m; } return 2.72 * HEART[l][1]; }], star: ['Star', a => 2.85 * (.82 + .20 * cos(5 * (a + PI / 2)))] };

// ---------- buttons ----------
const KNOB = [[0x4a2d18, .32, 0], [0xded6c6, .16, 0], [0xb98638, .28, .9], [0x8a5a32, .55, 0], [0x14141a, .08, 0], [0x8f2d22, .28, 0], [0x2b4a7a, .28, 0], [0x3f6a4a, .28, 0]];
function knob([c, r, m], rim, holes) {
  const g = new THREE.Group(), lo = light(), R = R9, pr = rim === 1 ? [[0, .15], [.50 * R, .15], [.62 * R, .20], [.72 * R, .38], [.88 * R, .42], [.98 * R, .30], [R, .16], [.95 * R, 0], [0, 0]] : rim === 2 ? [[0, .22], [.44 * R, .22], [.50 * R, .14], [.56 * R, .22], [.86 * R, .26], [.97 * R, .18], [R, .09], [.95 * R, 0], [0, 0]] : [[0, .30], [.55 * R, .29], [.85 * R, .24], [.97 * R, .15], [R, .08], [.95 * R, 0], [0, 0]];
  const o = add(g, new THREE.LatheGeometry(pr.slice().reverse().map(p => new THREE.Vector2(...p)), lo ? 30 : 64), new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m, side: THREE.DoubleSide })); void o; const y = pr[0][1], d = std(0x0b0806, 1); for (const [x, z] of holes === 2 ? [[-HO * .8, 0], [HO * .8, 0]] : [[-HO, HO], [HO, -HO], [-HO, -HO], [HO, HO]]) { add(g, new THREE.CircleGeometry(.20, 20), d, x, y + .006, z, -PI / 2).castShadow = false; }
  g.userData.y = y; return g;
}

// o: { k: 'tear', 'button' or 'patch', m: the cloth, m2 and shape: the patch, bc: the colour of the buttons, seed, title, sub, lesson, steady 0 to 1, describe(res), onDone(res), onCancel(started) }. res: { q, bars }
class Mend extends Macro {
  constructor(o) {
    super({ fov: 30 }); this.o = o; this.k = o.k; rf = o.k === 'button' ? .35 : 1; this.ease = 4; this.dofA = .9; this.st = clamp(o.steady || 0); this.sd = (o.seed || 1) % 97; this.R = RNG(31 + this.sd * 7); this.i = 0; this.S = []; this.slip = 0; this.miss = 0; this.off = 0; this.wt = 0; this.was = input.down; this.free = !input.down; this.q = 0;
    const br = this.br = o.m.p && o.m.d !== undefined ? (bright(o.m.c) + bright(o.m.d)) / 2 : bright(o.m.c); this.mm = o.k === 'button' ? 5.5 : MM; this.key.position.set(-10, 17, 3); this.key.intensity = lerp(3.5, 1.7, smooth(.15, .75, br)); this.key.distance = 90; this.key.angle = .85; this.key.shadow.camera.far = 60; this.rim.intensity = lerp(.9, .4, smooth(.15, .75, br)); const f = new THREE.DirectionalLight(0xdfe8f4, lerp(.5, .18, smooth(.15, .75, br))); f.position.set(6, 16, 12); this.scene.add(f);
    this.L = this.k === 'tear' ? o.lesson ? 5.8 : 7.6 : this.k === 'patch' ? 2.7 : 0; this.W = this.k === 'tear' ? .66 : .92; this.tc = new THREE.Color(o.m.c).lerp(new THREE.Color(br > .42 ? 0x2a2018 : 0xf1e6cc), this.k !== 'tear' ? .8 : o.m.p ? .78 : .42); this.plan(); this.cloth(); this.tool(); this.marks();
    ui.show(o.title, o.sub, this.steps = { tear: ['Sew it up', 'Look at it'], button: ['Find the right button', 'Sew it on'], patch: ['Put the patch on', 'Sew it on'] }[this.k]); this.ph = { tear: 'sew', button: 'pick', patch: 'lay' }[this.k]; if (this.k === 'button') this.tray(); if (this.k === 'patch') this.rag(); ui.step(0); this.view(1); this.btns(); this.tells(); this.hints(); this.bend(); this.mark();
  }
  backdrop() { const s = this.scene, T = this.table = new THREE.Group(); this.candles = []; s.add(T); const w = mat('oak', { vc: false, rep: [.11, .11], color: 0x8f7a5c }); for (let i = 0; i < 5; i++) { const b = rbox(58, 1.0, 5.55, .06, 2), P = b.attributes.position, V = b.attributes.uv; for (let k = 0; k < P.count; k++) V.setXY(k, P.getX(k) * .5 + i * 7.3, P.getZ(k) * .5 + i * 3.1); add(T, b, w, 0, -.5, (i - 2) * 5.6 - 1); } const f = add(s, new THREE.PlaneGeometry(160, 120), std(0x0b0806, 1), 0, -16, 0, -PI / 2); f.receiveShadow = false; }
  enter() { super.enter(); const q = smooth(.15, .75, this.br); look.exposure = lerp(1.08, .84, q); look.bloom = lerp(.05, .012, q); }
  view(snap) { const a = this.camera.aspect || innerWidth / innerHeight, L = low(), h = L ? 9.0 : 10.4, d = Math.max(h / .536, 14 / (.536 * a)); this.cam([.2, d * .93, d * .37 - (L ? .45 : 0)], [0, .2, L ? -.35 : .25], snap); }
  btns() { if (this.ph === 'end') return ui.buttons([]); leave({ onCancel: () => this.o.onCancel(this.i > 0 && this.ph !== 'end') }, this.o.lesson ? [] : [{ label: 'Skip the rest', fn: () => this.skip() }]); }
  hints() { ui.hint(this.ph === 'pick' ? 'Which of these matches the other two?' : this.ph === 'lay' ? say('Push the patch over the hole with your finger.', 'Hold the mouse button and put the patch over the hole.') : this.i ? '' : say('Put your finger down anywhere and draw the needle across, to the other mark. Then let go.', 'Hold the mouse button and draw the needle across, to the other mark. Then let go.')); }
  tells() { if (this.ph !== 'sew') return; const n = this.S.length; ui.gauge('a', { label: 'Stitches', v: this.i / this.J.length, text: `${this.i} of ${this.J.length}` }); if (n) ui.gauge('b', { label: 'Neatness', v: this.S.reduce((a, b) => a + b, 0) / n, zone: [.8, 1], text: '' }); }

  // ---------- the stitches: each goes from a to b ----------
  plan() {
    const J = this.J = [], les = this.o.lesson; if (this.k === 'tear') { const n = les ? 6 : 8, w = this.L * .84; this.dx = w / (n - 1); for (let i = 0; i < n; i++) { const x = -w / 2 + i * this.dx, s = i % 2 ? -1 : 1; J.push({ x, a: [x - .15 * s, .52 * s], b: [x + .15 * s, -.52 * s], t: 0 }); } }
    else if (this.k === 'button') for (const [a, b, o] of [[[-HO, HO], [HO, -HO], 0], [[HO, HO], [-HO, -HO], 0], [[-HO, HO], [HO, -HO], .085], [[HO, HO], [-HO, -HO], .085]]) J.push({ a: [a[0] + o, a[1] + o * sign(a[0] * a[1]) * -1], b: [b[0] + o, b[1] + o * sign(a[0] * a[1]) * -1], t: 0 });
    else { const f = SHAPE[this.o.shape]?.[1] || SHAPE.square[1], n = les ? 8 : 10; for (let i = 0; i < n; i++) { const a = PI / 2 - .5 * TAU / n * (this.o.shape === 'heart' ? 1 : 0) - i / n * TAU + (this.o.shape === 'square' ? .30 : 0), r = f(a), s = i % 2 ? -1 : 1, u = [cos(a) * (r + .40), sin(a) * (r + .40)], v = [cos(a) * (r - .45), sin(a) * (r - .45)]; J.push({ a: s > 0 ? u : v, b: s > 0 ? v : u, t: 0 }); } }
  }
  // Where the middle of the tear runs, and how far its two sides stand apart
  mid(x) { return (.34 * sin(x * .8 + this.sd) + .10 * sin(x * 2.5 + this.sd * 2)) * (1 - smooth(this.L / 2, this.L / 2 + 2.5, abs(x))); }
  gap(x, s) { const L = this.L / 2; if (!L || abs(x) >= L) return 0; const e = sqrt(1 - (x / L) ** 2), p = this.k === 'patch'; return this.W * e * Math.max(.035, 1 - this.shut(x)) * (1 + (p ? .34 : .16) * noise3(x * (p ? 2.7 : 1.9), s * 3, this.sd) + (p ? .14 : .05) * noise3(x * 8, s * 5, this.sd)); }
  shut(x) { if (this.k !== 'tear') return 0; const J = this.J; if (x <= J[0].x) return J[0].t; if (x >= J.at(-1).x) return J.at(-1).t; const f = (x - J[0].x) / this.dx, i = Math.min(J.length - 2, Math.floor(f)); return lerp(J[i].t, J[i + 1].t, f - i); }
  put(x, z, s, out = V3()) { if (!this.L) return out.set(x, env(z) + ruck(x, z), z); const g = this.gap(x, s), Z = z + this.mid(x) * exp(-((z / 3) ** 2)) + s * g * exp(-((z / 1.7) ** 2)); return out.set(x, env(Z) + ruck(x, z) + .20 * g / this.W * exp(-abs(z) / .45), Z); }

  // ---------- the cloth ----------
  cloth() {
    const lo = light(), nx = this.nx = lo ? 104 : 168, nh = this.nh = lo ? 24 : 36, n = (nx + 1) * (nh + 1), P = new Float32Array(n * 6), I = [], X = this.xs = new Float32Array(nx + 1), Z = this.zs = new Float32Array(nh + 1), k = this.L ? .34 : .8; for (let i = 0; i <= nx; i++) { const u = i / nx * 2 - 1; X[i] = XW * (k * u + (1 - k) * u ** 3); } for (let j = 0; j <= nh; j++) Z[j] = ZW * sin(PI / 2 * (j / nh) ** 1.45);
    this.rk = new Float32Array(n * 2); for (let h = 0; h < 2; h++) for (let j = 0; j <= nh; j++) for (let i = 0; i <= nx; i++) { const q = h * n + j * (nx + 1) + i; this.rk[q] = ruck(X[i], (h ? 1 : -1) * Z[j]); if (i < nx && j < nh) { const a = q, b = q + 1, c = q + nx + 1, d = c + 1; if (h) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); } }
    const g = this.g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(n * 6), 3)); g.setIndex(I); const at = q => { const h = q >= n ? 1 : 0, r = q - h * n, j = Math.floor(r / (nx + 1)), i = r - j * (nx + 1); return [(h ? 1 : -1) * Z[j] * this.mm, X[i] * this.mm]; }; weave(g, this.o.m, { uv: at }); const o = add(this.scene, g, clothMat()); o.frustumCulled = false; this.n9 = n;
    const c = new THREE.Color(this.o.m.c).multiplyScalar(.16); add(this.scene, new THREE.PlaneGeometry(2 * XW, 2 * ZW - .9), new THREE.MeshStandardMaterial({ color: c, roughness: 1 }), 0, .30, 0, -PI / 2).castShadow = false;
    // the seam at the side, and the threads that hang out of the tear
    const sg = this.sg = lo ? thread(12, 7) : thread(26, 12); this.tm = new THREE.MeshStandardMaterial({ color: this.tc, roughness: .75 }); const ns = 60, s = new THREE.InstancedMesh(sg, this.tm, ns * 2), M9 = new THREE.Matrix4(), q = new THREE.Quaternion(), p = V3(); for (let r = 0; r < 2; r++) for (let i = 0; i < ns; i++) { const x = (i / (ns - 1) * 2 - 1) * (XW - .3), z = -2.78 - r * .30; this.put(x, z, -1, p); M9.compose(V3(x, p.y + .015, p.z), q.identity(), V3(.30, .075, .075)); s.setMatrixAt(r * ns + i, M9); } s.frustumCulled = false; s.receiveShadow = true; this.scene.add(s);
    if (this.L) { const N = this.nf = lo ? 46 : 110, hg = new THREE.CylinderGeometry(.007, .016, 1, 5, 6).translate(0, .5, 0), hp = hg.attributes.position; for (let i = 0; i < hp.count; i++) { const y = hp.getY(i); hp.setX(i, hp.getX(i) + .34 * y * y - .12 * y ** 3); } hg.computeVertexNormals(); this.fr = new THREE.InstancedMesh(hg, new THREE.MeshStandardMaterial({ color: new THREE.Color(this.o.m.c).multiplyScalar(.72), roughness: 1 }), N); this.fr.frustumCulled = false; this.scene.add(this.fr); this.fd = [...Array(N)].map(() => [(this.R() * 2 - 1) * this.L / 2 * .97, this.R() < .5 ? -1 : 1, .28 + this.R() ** 2 * 1.0, (this.R() - .5) * (this.R() < .18 ? 1.7 : .42), this.R() * .34 - .08, this.R() * TAU]); }
    const c9 = this.stn = new THREE.InstancedMesh(sg, this.tm, 24); c9.frustumCulled = false; c9.castShadow = c9.receiveShadow = true; c9.count = 0; this.scene.add(c9);
  }
  // Bends the cloth to where it is now. Only the part round the tear ever moves
  bend(all = !this.bent) {
    this.bent = 1; const { nx, nh, xs, zs, rk, n9 } = this, P = this.g.attributes.position, N = this.g.attributes.normal, A = P.array, B = N.array, w = nx + 1, L = this.L / 2 + .8; let a = 0, b = nx; if (!all) { while (xs[a + 1] < -L) a++; while (xs[b - 1] > L) b--; }
    for (let i = a; i <= b; i++) { const x = xs[i], c = this.L ? this.mid(x) : 0; for (let h = 0; h < 2; h++) { const s = h ? 1 : -1, g = this.L ? this.gap(x, s) : 0; for (let j = 0; j <= nh; j++) { const z = s * zs[j], q = (h * n9 + j * w + i) * 3, Z = g || c ? z + c * exp(-((z / 3) ** 2)) + s * g * exp(-((z / 1.7) ** 2)) : z; A[q] = x; A[q + 1] = env(Z) + rk[q / 3] + (g && !this.under ? .20 * g / this.W * exp(-abs(z) / .45) : 0) - (this.under ? .05 * smooth(3.1, 2.2, hypot(x, z)) : 0); A[q + 2] = Z; } } }
    for (let h = 0; h < 2; h++) for (let j = 0; j <= nh; j++) for (let i = a; i <= b; i++) { const q = h * n9 + j * w + i, l = (i > 0 ? q - 1 : q) * 3, r = (i < nx ? q + 1 : q) * 3, u = (j > 0 ? q - w : q) * 3, d = (j < nh ? q + w : q) * 3, x1 = A[r] - A[l], y1 = A[r + 1] - A[l + 1], z1 = A[r + 2] - A[l + 2], x2 = A[d] - A[u], y2 = A[d + 1] - A[u + 1], z2 = A[d + 2] - A[u + 2]; let X = y1 * z2 - z1 * y2, Y = z1 * x2 - x1 * z2, Z = x1 * y2 - y1 * x2; const k = (Y < 0 ? -1 : 1) / (hypot(X, Y, Z) || 1); B[q * 3] = X * k; B[q * 3 + 1] = Y * k; B[q * 3 + 2] = Z * k; }
    P.needsUpdate = N.needsUpdate = true;
    if (this.fr) { const M9 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V3(0, 1, 0), p = V3(), e = V3(), q2 = new THREE.Quaternion(); this.fr.visible = !this.under; this.fd.forEach(([x, s, l, t, v, w], i) => { const g = this.gap(x, s), k = g / this.W; this.put(x, 0, s, p); e.set(t, .10 + v, -s).normalize(); q.setFromUnitVectors(up, e).multiply(q2.setFromAxisAngle(up, w)); const r = l * (this.k === 'patch' ? .62 : .5) * smooth(.04, .5, k); p.y -= .03; M9.compose(p, q, V3(1.15, Math.max(.0001, r), 1.15)); this.fr.setMatrixAt(i, M9); }); this.fr.instanceMatrix.needsUpdate = true; }
  }
  // The two ends of a stitch, where they are right now
  end(j, e, out = V3()) { const [x, z] = j[e], d = e === 'b' && j.d || [0, 0]; if (this.k === 'tear') { this.put(x + d[0], z + d[1], sign(z), out); out.y += .05; return out; } if (this.k === 'button') return out.set(x + d[0], this.by + .05, z + d[1]); const X = this.px + x + d[0], Z = this.pz + z + d[1]; return out.set(X, env(Z) + ruck(X, Z) + .10, Z); }
  sewn() { const M9 = new THREE.Matrix4(), q = new THREE.Quaternion(), ax = V3(1, 0, 0), a = V3(), b = V3(); let n = 0; for (const j of this.J) { if (!j.on) continue; this.end(j, 'a', a); this.end(j, 'b', b); const d = b.clone().sub(a), l = d.length() || .01; q.setFromUnitVectors(ax, d.divideScalar(l)); const w = this.k === 'button' ? .15 : .115; M9.compose(a.add(b).multiplyScalar(.5), q, V3(l * 1.02, w, w)); this.stn.setMatrixAt(n++, M9); } this.stn.count = n; this.stn.instanceMatrix.needsUpdate = true; }

  // ---------- needle, thread and marks ----------
  tool() {
    const g = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: .2, metalness: .95 }); add(g, new THREE.LatheGeometry([[0, 0], [.018, .14], [.040, .50], [.046, 1.9], [.034, 2.28], [0, 2.34]].map(p => new THREE.Vector2(...p)), 12), st); g.rotation.set(.66, 0, -.52); this.nd = new THREE.Group(); this.nd.add(g); this.scene.add(this.nd); this.ey = V3(0, 2.14, 0).applyEuler(g.rotation); this.p = V3(3, 2, 3);
    const K = this.K9 = 20, I = []; for (let i = 0; i < K - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const q = new THREE.BufferGeometry(), U = new Float32Array(K * 6); for (let i = 0; i < K * 2; i++) U[i * 3 + 1] = 1; q.setAttribute('position', new THREE.BufferAttribute(new Float32Array(K * 6), 3)); q.setAttribute('normal', new THREE.BufferAttribute(U, 3)); q.setIndex(I); this.yn = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ color: this.tc, roughness: .7, side: THREE.DoubleSide })); this.yn.frustumCulled = false; this.yn.castShadow = true; this.scene.add(this.yn);
  }
  line(a, b) { const P = this.yn.geometry.attributes.position, n = this.K9, dx = b.x - a.x, dz = b.z - a.z, l = hypot(dx, dz) || 1, nx = -dz / l * .042, nz = dx / l * .042, s = .30 + .10 * sin(this.t * 2.2); for (let i = 0; i < n; i++) { const t = i / (n - 1), k = sin(PI * t), x = lerp(a.x, b.x, t) + k * .35, y = lerp(a.y, b.y, t ** 1.6) + k * s * .3, z = lerp(a.z, b.z, t) + k * .25; P.setXYZ(i * 2, x - nx, y, z - nz); P.setXYZ(i * 2 + 1, x + nx, y, z + nz); } P.needsUpdate = true; }
  marks() {
    const c = this.mc = this.k === 'button' || this.br < .42 ? 0xbdf3e6 : 0x145a52, m = o => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false, depthTest: false }), back = (q, g) => { const b = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: c === 0x145a52 ? 0xf4fffb : 0x0a2a26, transparent: true, opacity: .5, depthWrite: false, depthTest: false })); b.renderOrder = 7; q.add(b); }, ring = (r, w, o) => { const q = new THREE.Mesh(new THREE.RingGeometry(r - w, r + w, 40), m(o)); back(q, new THREE.RingGeometry(r - w - .04, r + w + .04, 40)); q.rotation.x = -PI / 2; q.renderOrder = 8; this.scene.add(q); return q; }; const z = this.k === 'button' ? .8 : 1; this.ra = ring(.17 * z, .035, .55); this.rb = ring(.33 * z, .045, .95); this.rc = new THREE.Mesh(new THREE.CircleGeometry(.09, 20), m(.95)); back(this.rc, new THREE.CircleGeometry(.13, 20)); this.rc.rotation.x = -PI / 2; this.rc.renderOrder = 8; this.scene.add(this.rc); this.dt = [...Array(5)].map(() => { const q = new THREE.Mesh(new THREE.CircleGeometry(.045, 12), m(.8)); back(q, new THREE.CircleGeometry(.075, 12)); q.rotation.x = -PI / 2; q.renderOrder = 8; this.scene.add(q); return q; });
  }
  mark() { const j = this.ph === 'sew' && this.J[this.i], on = !!j && !this.fin; for (const o of [this.ra, this.rb, this.rc, ...this.dt]) o.visible = on; if (!on) return; const a = this.end(j, 'a'), b = this.end(j, 'b'); this.ra.position.copy(a).y += .03; this.rb.position.copy(b).y += .03; this.rc.position.copy(this.rb.position); const k = 1 + .10 * sin(this.t * 5); this.rb.scale.setScalar(k); this.dt.forEach((d, i) => { d.position.copy(a).lerp(b, (i + 1.2) / 6.6).y += .03; }); }

  // ---------- the button ----------
  tray() {
    const R = this.R, i = Math.floor(R() * KNOB.length), c = this.o.bc !== undefined ? [this.o.bc, .25, 0] : KNOB[i], rim = Math.floor(R() * 3), others = KNOB.filter(q => q[0] !== c[0]).sort(() => R() - .5), L = [[c, rim, 4, 1], [c, (rim + 1) % 3, 4], [c, rim, 2], [others[0], rim, 4], [others[1], (rim + 2) % 3, 4]].map(q => [R(), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]), y0 = z => env(z) + .04;
    this.by = y0(0) + knob(c, rim, 4).userData.y; for (const x of [-6.3, 6.3]) { const o = knob(c, rim, 4); o.position.set(x, y0(0), 0); this.scene.add(o); const s = new THREE.InstancedMesh(this.sg, this.tm, 2), M9 = new THREE.Matrix4(), q = new THREE.Quaternion(); [PI / 4, -PI / 4].forEach((a, k) => { q.setFromAxisAngle(V3(0, 1, 0), a); M9.compose(V3(0, o.userData.y + .05, 0), q, V3(HO * 2.83, .15, .15)); s.setMatrixAt(k, M9); }); o.add(s); }
    const sc = this.ks = low() ? .84 : .93, tx = low() ? -.1 : .45, tz = this.tz = low() ? 2.82 : 3.02, ty = env(tz) + .02, tin = this.tin = new THREE.Group(), rr = (w, d, r) => { const s = new THREE.Shape(), x = w / 2, y = d / 2; s.moveTo(-x + r, -y); s.lineTo(x - r, -y); s.absarc(x - r, -y + r, r, -PI / 2, 0); s.lineTo(x, y - r); s.absarc(x - r, y - r, r, 0, PI / 2); s.lineTo(-x + r, y); s.absarc(-x + r, y - r, r, PI / 2, PI); s.lineTo(-x, -y + r); s.absarc(-x + r, -y + r, r, PI, PI * 1.5); return s; }, tm9 = new THREE.MeshStandardMaterial({ color: 0xa9aca8, roughness: .32, metalness: .9 }), wall = rr(10.9, 2.34, 1.0); wall.holes.push(rr(10.66, 2.10, .88)); add(tin, new THREE.ExtrudeGeometry(wall, { depth: .30, bevelEnabled: true, bevelSize: .035, bevelThickness: .035, bevelSegments: 3, curveSegments: 20 }).rotateX(-PI / 2), tm9, 0, .035, 0); add(tin, new THREE.ShapeGeometry(rr(10.7, 2.14, .9), 20).rotateX(-PI / 2), new THREE.MeshStandardMaterial({ color: 0x1d3a30, roughness: .95 }), 0, .07, 0); tin.scale.setScalar(sc); tin.position.set(tx, ty, tz); this.scene.add(tin); this.ks *= .45;
    this.kn = L.map(([k, r, h, ok], n) => { const o = knob(k, r, h), x = (n - 2) * 2.06 * sc + tx, z = tz; o.scale.setScalar(this.ks); o.position.set(x, ty + .08 * sc, z); o.rotation.y = R() * .8; this.scene.add(o); return { o, x, z, ok, w: 0 }; }); // the bit of thread that is left where it was
    for (let n = 0; n < 5; n++) { const a = n * 1.3 + this.sd, l = .28 + .2 * R(), t = add(this.scene, this.sg, this.tm, cos(a) * l * .4, y0(0) + .05, sin(a) * l * .4, 0, -a, .25); t.scale.set(l, .05, .05); }
  }
  pick() { const h = this.hitPlane(.8); if (!h) return; let b = null, d = 1.1; for (const k of this.kn) { const q = hypot(h.x - k.x, h.z - k.z); if (q < d) { d = q; b = k; } } if (!b) return; if (!b.ok) { b.w = 1; this.miss++; sfx('dull'); ui.flash('That one is different', 'bad'); return; } sfx('click'); this.got = b; this.ph = 'fly'; this.q = 0; ui.hint(''); }

  // ---------- the patch ----------
  rag() { const lo = light(), nr = this.pr = 12, ns = this.ps = lo ? 60 : 110, n = (nr + 1) * (ns + 1), I = [], g = this.pg = new THREE.BufferGeometry(), f = SHAPE[this.o.shape]?.[1] || SHAPE.square[1], U = this.pu = []; for (let i = 0; i <= nr; i++) for (let k = 0; k <= ns; k++) { const a = k / ns * TAU, r = f(a) * (i / nr) ** .8; U.push([cos(a) * r, sin(a) * r, i / nr]); if (i < nr && k < ns) { const q = i * (ns + 1) + k; I.push(q, q + 1, q + ns + 1, q + 1, q + ns + 2, q + ns + 1); } } g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(n * 3), 3)); g.setIndex(I); this.px = low() ? -5 : 5.2; this.pz = low() ? .6 : 1.0; this.pl = .5; this.flat(); weave(g, this.o.m2, { uv: i => [U[i][1] * MM, U[i][0] * MM] }); const o = add(this.scene, g, clothMat()); o.frustumCulled = false; }
  flat() { const P = this.pg.attributes.position, U = this.pu, l = this.pl; for (let i = 0; i < U.length; i++) { const [x, z, t] = U[i], X = this.px + x, Z = this.pz + z; P.setXYZ(i, X, env(clamp(Z, -ZW + .5, ZW - .5)) + ruck(X, clamp(Z, -ZW, ZW)) + .085 * sqrt(Math.max(0, 1 - t ** 9)) + .014 + l * (1 + .25 * sin(x * .8 + this.t * 3) * l), Z); } P.needsUpdate = true; this.pg.computeVertexNormals(); }
  lay(dt) {
    const h = (input.down || this.hold) && this.hitPlane(.9); if (h && this.free && input.down) { if (!this.hold) { const s = this.from(.9) || h; this.hold = { x: s.x - this.px, z: s.z - this.pz }; } this.px = damp(this.px, clamp(h.x - this.hold.x, -8, 8), 22, dt); this.pz = damp(this.pz, clamp(h.z - this.hold.z, -3.4, 3.4), 22, dt); this.pl = damp(this.pl, .5, 12, dt); this.flat(); }
    else if (this.hold) { if (h) { this.px = clamp(h.x - this.hold.x, -8, 8); this.pz = clamp(h.z - this.hold.z, -3.4, 3.4); this.flat(); } const d = hypot(this.px, this.pz); this.hold = null; if (this.covers()) { this.off = d; this.ph = 'drop'; this.q = 0; this.under = 1; this.bend(); sfx('leaf'); ui.hint(''); } else { sfx('tick'); ui.flash('It has to cover the whole hole', 'bad'); } }
    else if (this.pl !== .5) { this.pl = .5; this.flat(); }
  }

  covers() { const f = SHAPE[this.o.shape]?.[1] || SHAPE.square[1], L = this.L / 2; for (let i = 0; i <= 14; i++) for (const s of [-1, 1]) { const x = (i / 7 - 1) * L, X = x - this.px, Z = this.mid(x) + s * this.gap(x, s) - this.pz; if (hypot(X, Z) > f(Math.atan2(Z, X)) - .12) return false; } return true; }

  // ---------- what you do ----------
  from(y) { return this.hitPlane(y, V3(), { x: input.px, y: input.py }); } // where the finger went down. A quick one is already somewhere else by the time the next picture is drawn
  update(dt) { dt = Math.min(dt, .05); if (!this.dead) this.run(dt); this.base(dt); }
  run(dt) {
    this.q += dt; if (!input.down) this.free = true;
    if (this.ph === 'pick') { if (input.down && this.free) { this.free = false; this.pick(); } for (const k of this.kn) { k.w = Math.max(0, k.w - dt * 2.2); k.o.position.x = k.x + sin(k.w * 26) * .12 * k.w; } }
    else if (this.ph === 'fly') { const k = smooth(0, .55, this.q), o = this.got.o; o.position.set(lerp(this.got.x, 0, k), env(0) + .04 + 1.6 * sin(PI * k) + .02, lerp(this.got.z, 0, k)); o.scale.setScalar(lerp(this.ks, 1, k)); o.rotation.y *= 1 - k; const dz = this.tz + 6 * k * k; this.tin.position.z = dz; for (const q of this.kn) if (q !== this.got) q.o.position.z = dz; if (this.q > .6) { this.tin.visible = false; sfx('tick'); for (const q of this.kn) if (q !== this.got) q.o.visible = false; this.sew9(); } }
    else if (this.ph === 'lay') this.lay(dt);
    else if (this.ph === 'drop') { this.pl = Math.max(0, .5 * (1 - this.q / .22)); this.flat(); if (this.pl <= 0) this.sew9(); }
    else if (this.ph === 'sew') this.stitch(dt);
    else if (this.ph === 'end') { this.p.lerp(V3(7, 6, 5), 1 - exp(-dt * 2)); this.nd.position.copy(this.p); }
    if (this.J.some(j => j.on && j.t < 1)) { for (const j of this.J) if (j.on && j.t < 1) j.t = Math.min(1, j.t + dt / .30); if (this.L) this.bend(); this.sewn(); } this.mark(); this.nd.visible = this.ph === 'sew' || this.ph === 'end' && this.q < .9; this.yn.visible = this.ph === 'sew' && this.i < this.J.length;
  }
  sew9() { this.ph = 'sew'; this.free = !input.down; ui.step(1); this.tells(); this.hints(); }
  stitch(dt) {
    const j = this.J[this.i]; this.wt -= dt; if (!j) { if (this.wt < -.55) this.end9(); this.nd.position.copy(this.p); return; }
    const a = this.end(j, 'a'), b = this.end(j, 'b'), len = hypot(b.x - a.x, b.z - a.z), y = this.k === 'button' ? this.by : .8;
    if ((input.down || input.press) && this.free && !this.hold && this.wt <= 0) { const h = this.from(y); if (h) { this.free = false; this.hold = h.clone(); this.p.copy(a); sfx('tick'); } }
    if (this.hold) {
      const h = this.hitPlane(y); if (h) { const g = input.touch ? 1.1 : 1, x = (h.x - this.hold.x) * g, z = (h.z - this.hold.z) * g, l = hypot(x, z), k = l > len * 1.7 ? len * 1.7 / l : 1; this.p.set(a.x + x * k, lerp(a.y, b.y, clamp(l / len)) + .02, a.z + z * k); }
      if (!input.down) { this.hold = null; const e = hypot(this.p.x - b.x, this.p.z - b.z), m = hypot(this.p.x - a.x, this.p.z - a.z); if (m < len * .3) void 0; else if (e > (input.touch ? 1.0 : .85)) { this.slip++; sfx('dull'); ui.flash('The needle slips out', 'bad'); } else this.take(j, e, b); }
    } else { const k = 1 - exp(-dt * 16), T = V3(a.x, a.y + .14 + .06 * sin(this.t * 4), a.z); this.p.lerp(T, k); }
    this.nd.position.copy(this.p); this.line(a, this.ey.clone().add(this.p));
  }
  take(j, e, b) {
    const tol = (.10 + .08 * this.st + (input.touch ? .07 : 0)) * (this.k === 'button' ? .8 : 1), s = clamp(1 - Math.max(0, e - tol) / .62); j.d = [this.p.x - b.x, this.p.z - b.z]; if (e < tol) j.d = [0, 0]; j.e = j.d[0]; j.on = 1; j.t = .001; this.S.push(s); this.i++; this.wt = .15; sfx('stitch'); sfx('swish', .25); if (s >= .999 && this.S.slice(-3).every(v => v > .98) && this.S.length % 3 === 0) ui.flash('Very neat', 'good'); this.tells(); if (this.i === 1) ui.hint(this.k === 'tear' ? 'Now the same from the other side.' : ''); else if (this.i === 3) ui.hint('');
  }
  skip() { if (this.ph === 'end') return; this.half = 1; this.end9(); }
  auto() { if (this.ph === 'end') return; while (this.S.length < this.J.length) this.S.push(.95); this.end9(); }
  end9() {
    if (this.ph === 'end') return; const n0 = this.S.length, J = this.J; if (this.half) while (this.S.length < J.length) this.S.push(.5); for (const j of J) if (!j.on) { j.on = 1; j.t = .01; if (this.half) j.d = [(this.R() - .5) * .5, (this.R() - .5) * .3]; } if (this.k === 'button' && !this.got) { this.got = this.kn.find(k => k.ok); this.got.o.position.set(0, env(0) + .04, 0); this.got.o.scale.setScalar(1); this.got.o.rotation.y = 0; this.tin.visible = false; for (const q of this.kn) if (q !== this.got) q.o.visible = false; } if (this.k === 'patch' && n0 === 0 && this.half) { this.px = this.pz = .3; this.off = .5; } if (this.k === 'patch') { this.under = 1; this.bend(1); this.pl = 0; this.flat(); }
    this.ph = 'end'; this.q = 0; this.fin = 1; stopLoops(); ui.clear(); ui.hint(''); ui.buttons([]); ui.step(1); const S = this.S, avg = S.reduce((a, b) => a + b, 0) / S.length, up = v => lerp(v, 1, this.st * .35), E = J.map(j => j.e || 0), me = E.reduce((a, b) => a + b, 0) / E.length, sd = sqrt(E.reduce((a, b) => a + (b - me) ** 2, 0) / E.length), N = up(avg), B = this.k === 'tear' ? ['Evenness', up(this.half ? .5 : clamp(1 - Math.max(0, sd - .04) * 2.2))] : this.k === 'button' ? ['The right button', clamp(1 - .25 * this.miss, .1, 1)] : ['Position', clamp(1 - Math.max(0, this.off - .15) * .9)];
    const w = this.k === 'tear' ? .7 : .72; this.res = { q: clamp(w * N + (1 - w) * B[1] - .02 * this.slip), bars: [['Neatness', N], B] }; sfx('good'); this.ease = 1.8; const a = this.camera.aspect || 1.7, d = Math.max((low() ? 9.8 : 11.5) / .536, (low() ? 13.5 : 15) / (.536 * a)), lz = low() ? 1.2 : .55; this.cam([1.2, d * .84, d * .56 + lz - .55], [.3, 0, lz]);
    this.wait = setTimeout(() => { if (this.dead) return; const r = this.o.describe?.(this.res) || { name: this.o.title, grade: String(round(this.res.q * 100)), bars: this.res.bars }; sfx('done'); ui.reveal({ ...r, buttons: [{ label: 'Give it back', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(this.res) }] }); }, 1300);
  }
  dispose() { this.dead = 1; clearTimeout(this.wait); super.dispose(); }
}
return { SHAPE, Mend };
})();
const { Mend, SHAPE } = $craft_mend;
// ---- craft_tape.js
const $craft_tape = (() => {
// Taking somebody's measurements: across the shoulders, round the waist, and down to where the piece ends.
// They stand there themselves, in whatever they have on. You pull the tape and let go when it's right. The tape lies on the real surface of what they're wearing, so the number is the real one.









const { sin, cos, abs, hypot, round, min, max } = Math, K = 6, TW = .019 * K, say = (t, m) => input.touch ? t : m, low = () => innerHeight < 520; // K: how many units a metre is, TW: how wide the tape is
// Where the length begins and ends for each cut. w: waist, s: shoulder
const DOWN = { clapron: ['w', 'knee'], clshirt: ['s', 'hip'], clskirt: ['w', 'ankle'], cltrousers: ['w', 'ankle'], clvest: ['s', 'waist'], cldress: ['s', 'ankle'], cljacket: ['s', 'hip'], clcloak: ['s', 'ankle'], clcoat: ['s', 'knee'] };

let TX = null; function tapeTex() { // two metres, with a line for each of them and a number for every fifth
  if (TX) return TX; const W = 4000, H = 40, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.fillStyle = '#f0d47c'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a2016'; for (let i = 0; i <= 200; i++) { const h = i % 10 === 0 ? 40 : i % 5 === 0 ? 20 : 11; x.fillRect(i * 20 - 1, 0, i % 10 === 0 ? 3 : 2, h === 40 ? 12 : h); x.fillRect(i * 20 - 1, H - (h === 40 ? 12 : h), i % 10 === 0 ? 3 : 2, h); }
  x.font = '700 25px Georgia, serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; for (let i = 5; i < 200; i += 5) { x.fillStyle = '#f0d47c'; x.fillRect(i * 20 - 17, 5, 34, 30); x.fillStyle = i % 10 ? '#2a2016' : '#8f2d22'; x.fillText(i, i * 20, 21); } TX = new THREE.CanvasTexture(c); TX.colorSpace = THREE.SRGBColorSpace; TX.anisotropy = 8; return TX;
}
// The outermost points of a cloud of [a, b]: closed all the way round, or only the upper side
const cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), side = P => { const H = []; for (const p of P) { while (H.length > 1 && cr(H.at(-2), H.at(-1), p) <= 0) H.pop(); H.push(p); } return H; };
function hull(P) { P = [...P].sort((a, b) => a[0] - b[0] || a[1] - b[1]); const a = side(P), b = side(P.reverse()); a.pop(); b.pop(); return a.concat(b); }
const around = H => H.reduce((s, p, i) => { const q = H[(i + 1) % H.length]; return s + hypot(q[0] - p[0], q[1] - p[1]); }, 0);

// o: { s: who it is (CAST), d: the cut, title, sub, steady, describe(res), onDone(res), onCancel }
class Tape extends Macro {
  constructor(o) {
    super({ fov: 30 }); this.o = o; this.ease = 3.4; this.dofA = 1.2; this.st = clamp(o.steady || 0); this.S = {}; this.cm = {}; this.q = 0; this.i = -1; this.mw = {};
    this.key.position.set(-8, 21, 17); this.key.intensity = 3.3; this.key.distance = 90; this.key.angle = .62; this.key.target.position.set(0, 6.5, 0); this.key.shadow.camera.far = 60; this.rim.intensity = 1.1; const f = new THREE.DirectionalLight(0xe6ebf2, .85); f.position.set(9, 12, 14); this.scene.add(f); this.scene.background = new THREE.Color(.020, .014, .013);
    const G = this.G = new THREE.Group(); G.scale.setScalar(K); this.scene.add(G); const p = this.p = new Person(o.s, G); p.act = 'idle'; p.place(0, .18, 0, 0); p.detail(0); for (const m of p.parts) { m.userData.keep = 1; m.frustumCulled = false; } p.t = 3.1; this.t0 = p.t; p.look = V3(0, 1.66, 4); for (let i = 0; i < 30; i++) this.hold(.04);
    this.tape(); const [a, b] = DOWN[o.d] || DOWN.clshirt; this.to9 = b; this.fr9 = a; this.STEP = [['sh', 'The shoulders'], ['wa', 'The waist'], ['le', 'The length']]; ui.show(o.title, o.sub, this.STEP.map(q => q[1])); this.next(1);
  }
  // They hold still while you measure: the clock that makes them breathe and sway stands still, and only the head and the eyes go on moving
  hold(dt) { this.p.update(dt); this.p.t = this.t0; }
  backdrop() {
    const s = this.scene, T = this.table = new THREE.Group(); this.candles = []; s.add(T); const w = mat('oak', { vc: false, rep: [.12, .12], color: 0x6e5a42 }); const fl = add(T, new THREE.PlaneGeometry(60, 40, 1, 1), w, 0, 0, -2, -PI / 2); fl.receiveShadow = true; const uv = fl.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 60, uv.getY(i) * 40);
    add(T, lathe([[0, 1.08], [3.50, 1.08], [3.60, 1.05], [3.62, .98], [3.62, .84], [3.52, .78], [3.46, .76], [3.46, .16], [3.56, .10], [3.60, 0], [0, 0]].reverse(), 64), mat('oak', { vc: false, rep: [.14, .14], color: 0x8a6c48 })); const r = add(T, new THREE.CylinderGeometry(3.18, 3.18, .05, 64), std(0x5a2230, .96), 0, 1.09, 0); r.receiveShadow = true;
    const N = 260, C = new THREE.PlaneGeometry(58, 26, N, 1), P = C.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, .62 * sin(x * 1.55 + .8 * sin(x * .31)) + .22 * sin(x * 3.7 + 1)); } C.computeVertexNormals(); const c = add(T, C, std(0x5f4a4e, .93, 0, { side: THREE.DoubleSide }), 0, 12.9, -9.5); c.receiveShadow = true;
  }
  enter() { super.enter(); look.exposure = 1.0; look.bloom = .03; }
  tape() {
    const N = this.N = 110, g = this.tg = new THREE.BufferGeometry(), I = []; for (let i = 0; i < N; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 2, i * 2 + 1, i * 2 + 3); g.setIndex(I); for (const [k, n] of [['position', 3], ['normal', 3], ['uv', 2]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array((N + 1) * 2 * n), n));
    const m = this.tm = add(this.scene, g, new THREE.MeshStandardMaterial({ map: tapeTex(), emissive: 0xffffff, emissiveMap: tapeTex(), emissiveIntensity: .10, roughness: .62, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 })); m.frustumCulled = false; m.castShadow = true; m.visible = false; const b = std(0xc79a4a, .3, .92); this.tip = [0, 1].map(() => { const t = add(this.scene, new THREE.BoxGeometry(.09, TW * 1.12, .035), b); t.visible = false; return t; });
    const ring = (c, r) => { const q = new THREE.Mesh(new THREE.TorusGeometry(r, r * .11, 8, 40), new THREE.MeshBasicMaterial({ color: new THREE.Color(...c), transparent: true, opacity: .9, depthTest: false, depthWrite: false })); q.renderOrder = 9; q.visible = false; this.scene.add(q); return q; }; this.aim = ring([2.4, 2.1, 1.4], .17);
  }
  // Draws the tape along P (world places). up: which way its width goes, v: how wide it is there, for the end that you hold
  lay(P, up) {
    const g = this.tg, A = g.attributes.position, B = g.attributes.normal, U = g.attributes.uv, n = this.N; let l = 0; const d = V3(), m = V3(); for (let i = 0; i <= n; i++) { const p = P[i], a = P[max(0, i - 1)], b = P[min(n, i + 1)]; if (i) l += p.distanceTo(P[i - 1]); d.subVectors(b, a).normalize(); m.crossVectors(d, up).normalize(); if (m.z < 0 && this.face) m.negate(); for (const s of [0, 1]) { const k = i * 2 + s, h = (s - .5) * TW; A.setXYZ(k, p.x + up.x * h, p.y + up.y * h, p.z + up.z * h); B.setXYZ(k, m.x, m.y, m.z); U.setXY(k, l / K / 2, s); } }
    A.needsUpdate = B.needsUpdate = U.needsUpdate = true; const ends = [[P[0], P[2]], [P[n], P[n - 2]]]; this.tip.forEach((t, i) => { const [p, q] = ends[i]; t.position.copy(p); t.rotation.set(0, 0, up.x ? Math.atan2(p.y - q.y, p.x - q.x) : 0); t.visible = this.tm.visible && !(this.k === 'wa' && !i); }); return l / K * 100;
  }
  // ---------- what they look like from outside ----------
  body() { const L = [], v = V3(); this.G.updateMatrixWorld(true); for (const m of this.p.parts) { const n = m.geometry.attributes.position?.count || 0; for (let i = 0; i < n; i++) { m.getVertexPosition(i, v).applyMatrix4(m.matrixWorld); L.push(v.x, v.y, v.z); } } return this.V = new Float32Array(L); }
  at(b) { return this.p.b[b].getWorldPosition(V3()); }
  // The nearest surface along a straight line that you see from the front, and the tape stretched over it
  over(a, b) {
    const V = this.V, n = 46, D = V3().subVectors(b, a).setZ(0), L = D.length(); D.divideScalar(L); const Z = Array(n + 1).fill(-99), w = .014 * K; for (let i = 0; i < V.length; i += 3) { const x = V[i] - a.x, y = V[i + 1] - a.y, s = x * D.x + y * D.y, t = abs(x * D.y - y * D.x); if (t > w || s < -w || s > L + w || V[i + 2] < -1.6 * K) continue; const k = clamp(round(s / L * n), 0, n); Z[k] = max(Z[k], V[i + 2]); }
    const P = Z.map((z, i) => [i / n * L, z]).filter(q => q[1] > -90), H = side([...P].reverse()).reverse(), f = s => { let i = 0; while (i < H.length - 2 && H[i + 1][0] < s) i++; const p = H[i], q = H[min(i + 1, H.length - 1)]; return q[0] - p[0] < 1e-6 ? p[1] : lerp(p[1], q[1], clamp((s - p[0]) / (q[0] - p[0]))); }; return { a, D, L, z: s => f(clamp(s, 0, L)) + .007 * K, len: this.len(s => f(s), L) };
  }
  len(f, L) { let s = 0, p = f(0); for (let i = 1; i <= 60; i++) { const z = f(i / 60 * L); s += hypot(L / 60, z - p); p = z; } return s; }
  waist() {
    const V = this.V, lo = this.at('hips').y + .01 * K, hi = this.at('chest').y - .01 * K; let b = null; for (let y = lo; y <= hi; y += .012 * K) { const P = []; for (let i = 0; i < V.length; i += 3) if (abs(V[i + 1] - y) < .017 * K && hypot(V[i], V[i + 2]) < .5 * K) P.push([V[i], V[i + 2]]); if (P.length < 12) continue; const H = hull(P), l = around(H); if (!b || l < b.l) b = { l, H, y }; }
    b ||= { H: Array.from({ length: 40 }, (_, i) => [cos(i / 40 * 2 * PI) * .15 * K, sin(i / 40 * 2 * PI) * .11 * K]), y: (lo + hi) / 2, l: .82 * K }; const H = b.H, m = H.reduce((a, p) => [a[0] + p[0] / H.length, a[1] + p[1] / H.length], [0, 0]); b.c = [(min(...H.map(p => p[0])) + max(...H.map(p => p[0]))) / 2, (min(...H.map(p => p[1])) + max(...H.map(p => p[1]))) / 2]; void m; b.back = min(...H.map(p => p[1]));
    // evenly spaced, beginning in the middle of the front and running round by the right
    const N = 90, E = []; let j = 0, d = 0; const seg = H.map((p, i) => { const q = H[(i + 1) % H.length]; return hypot(q[0] - p[0], q[1] - p[1]); }); for (let i = 0; i < N; i++) { const s = i / N * b.l; while (d + seg[j] < s && j < H.length - 1) d += seg[j++]; const p = H[j], q = H[(j + 1) % H.length], t = clamp((s - d) / (seg[j] || 1)); E.push([lerp(p[0], q[0], t), lerp(p[1], q[1], t)]); }
    let k0 = 0, z0 = -99; E.forEach((p, i) => { const v = p[1] - abs(p[0] - b.c[0]) * .9; if (v > z0) { z0 = v; k0 = i; } }); b.P = E.map((_, i) => E[(k0 + i) % N]); if (b.P[8][0] < b.P[0][0]) b.P = [b.P[0], ...b.P.slice(1).reverse()]; b.P.push(b.P[0]); this.w9 = b; return b;
  }
  // ---------- one after the other ----------
  next(snap) {
    this.i++; const k = this.k = this.STEP[this.i]?.[0]; this.ph = k ? 'turn' : 'end'; this.q = 0; this.h = null; if (!k) return this.end9(); ui.step(this.i); this.p.yaw = k === 'sh' ? PI : 0; if (snap) this.p.root.rotation.y = this.p.yaw; this.tm.visible = false; this.tip.forEach(t => t.visible = false); this.aim.visible = false; this.view(snap); this.btns();
    ui.hint({ sh: `${say('Pull', 'Drag')} the tape across to the other shoulder, and let go at the mark.`, wa: `Now once round the waist. ${say('Pull', 'Drag')} it to the right until it’s snug, and let go. They have to be able to breathe.`, le: `And now the length, from the ${this.fr9 === 's' ? 'shoulder' : 'waist'} down to the ${this.to9}. Let go at the mark.` }[k]);
  }
  view(snap) {
    const k = this.k, L = low(), S = this.p.root.scale.y, y = v => (.18 + v * S) * K, d = h => max(h * K / .536, h * K * .62 / (.536 * min(1.6, this.camera.aspect || 1.7))); if (k === 'sh') { const q = d(L ? .80 : .92); this.cam([.4, y(1.40) + 1.1, q], [0, y(1.36), 0], snap); } else if (k === 'wa') { const q = d(L ? .84 : 1.0); this.cam([1.4, y(1.02) + q * .30, q * .95], [.15, y(1.03), 0], snap); } else if (k === 'le') { const a = this.fr9 === 's' ? 1.46 : 1.10, b = { ankle: .08, knee: .46, hip: .84, waist: 1.0 }[this.to9], h = (a - b) * S + (L ? .42 : .55), q = d(h); this.cam([-1.5, y((a + b) / 2) + q * .10, q], [0, y((a + b) / 2) + (L ? .10 : .0) * K, 0], snap); } else { const q = d(L ? 2.15 : 2.5); this.cam([L ? -5.4 : 1.5, y(.95) + 1.2, q], [L ? -5.0 : 0, y(L ? .92 : .70), 0], snap); }
  }
  btns() { leave(this.o, this.i > 0 ? [{ label: 'Guess the rest', fn: () => this.skip() }] : []); }
  start() {
    this.body(); const k = this.k, sx = s => s * .030 * K; this.tm.visible = true; this.face = k !== 'wa';
    if (k === 'sh') { const A = this.at('uaL'), B = this.at('uaR'), [l, r] = A.x < B.x ? [A, B] : [B, A], y = (l.y + r.y) / 2 + .030 * K; this.R = this.over(V3(l.x - sx(.8), y, 0), V3(r.x + sx(.8), y, 0)); }
    if (k === 'wa') { this.waist(); this.R = { len: this.w9.l, L: this.w9.l }; }
    if (k === 'le') { const s = this.at('uaL'), x = -(this.fr9 === 's' ? .105 : .085) * K * this.p.root.scale.y, y1 = this.fr9 === 's' ? s.y + .045 * K : this.w9?.y ?? this.at('spine').y, y0 = { ankle: () => this.at('ftL').y + .02 * K, knee: () => this.at('shL').y, hip: () => this.at('thL').y - .07 * K, waist: () => this.w9?.y ?? this.at('spine').y }[this.to9](); this.R = this.over(V3(x, y1, 0), V3(x, y0, 0)); }
    this.v = k === 'wa' ? .34 : .07; this.ph = 'pull'; this.free = !input.down; this.q = 0; this.draw(); sfx('leaf');
  }
  // v: how far along the line (1: exactly there), or how loose the loop is (0: exactly round)
  draw() {
    const n = this.N, P = [], v = this.v, R = this.R, up = this.lift = damp(this.lift || 0, this.h ? 1 : 0, 9, this.dt || .016); if (this.k === 'wa') {
      const W = this.w9, s = max(v, -.045), m = 92, T = (.16 + (.34 - v) * .55) * K, f = W.P[0]; for (let i = 0; i <= m; i++) { const p = W.P[min(90, round(i / m * 90))], k = 1 + s + .012 * K / hypot(p[0] - W.c[0], p[1] - W.c[1]), x = W.c[0] + (p[0] - W.c[0]) * k, z0 = W.c[1] + (p[1] - W.c[1]) * k, z = z0 + max(0, s) * (W.c[1] - W.back) * 1.0, fr = smooth(W.back, f[1], p[1]); P.push(V3(x, W.y - max(0, s) * .30 * K * fr, z)); } const e = P[m]; /* and from there to your hand */ for (let i = 1; i <= n - m; i++) { const k = i / (n - m); P.push(V3(e.x + T * k, e.y - .05 * K * sin(k * PI) * (1 - .6 * up) - .035 * K * k, e.z + .02 * K + .07 * K * k)); }
      this.num = (1 + v) * W.l / K * 100; this.lay(P, V3(0, 1, 0)); return;
    }
    const L = R.L * max(.02, v), wide = R.D.y ? V3(1, 0, 0) : V3(0, 1, 0); for (let i = 0; i <= n; i++) { const s = i / n * L, e = clamp((s - L + .16 * K) / (.16 * K)); P.push(V3(R.a.x + R.D.x * s, R.a.y + R.D.y * s, R.z(s) + up * .035 * K * e * e)); } this.lay(P, wide); this.num = R.len / K * 100 * max(.02, v); const t = R.L, z = R.z(t); this.aim.position.set(R.a.x + R.D.x * t, R.a.y + R.D.y * t, z + .02 * K);
  }
  // How far your finger has gone, in the direction in which the tape runs
  far() { const c = this.camera, asp = c.aspect || 1.7; if (this.k === 'wa') return (input.x - this.h.x) * asp * .5; const a = V3(this.R.a.x, this.R.a.y, this.R.z(0)).project(c), b = V3(this.R.a.x + this.R.D.x * this.R.L, this.R.a.y + this.R.D.y * this.R.L, this.R.z(this.R.L)).project(c), dx = (b.x - a.x) * asp, dy = b.y - a.y; return ((input.x - this.h.x) * asp * dx + (input.y - this.h.y) * dy) / (dx * dx + dy * dy); }
  update(dt) { dt = min(dt, .05); this.dt = dt; if (!this.dead) this.run(dt); this.base(dt); }
  run(dt) {
    this.q += dt; const k = this.k, p = this.p; p.str = damp(p.str || 0, k === 'wa' && this.ph !== 'end' ? 1 : 0, 5, dt); p.look = k === 'sh' ? null : V3(.25 * sin(this.t * .5), 1.5, 4); this.hold(dt); this.aim.quaternion.copy(this.camera.quaternion); this.aim.scale.setScalar(1 + .10 * sin(this.t * 4)); this.aim.visible = this.ph === 'pull' && k !== 'wa';
    if (this.ph === 'turn') { if (this.q > (this.i ? 1.15 : .5)) this.start(); return; }
    if (this.ph === 'rest') { this.draw(); if (this.q > 1.15) this.next(); return; } if (this.ph !== 'pull') return;
    if (!input.down) this.free = true; if (input.down && this.free && !this.h) { this.h = { x: input.px ?? input.x, y: input.py ?? input.y }; this.v0 = this.v; this.nn = round(this.num); sfx('tick'); }
    if (this.h) { const f = this.far(), v = k === 'wa' ? clamp(this.v0 - f * .62, -.16, .5) : clamp(this.v0 + f, .03, 1.28); this.v = damp(this.v, v, 26, dt); const n = round(this.num); if (abs(n - this.nn) >= 4) { this.nn = n; sfx('tick'); } if (k === 'wa' && this.v < -.055 && !this.oh) { this.oh = 1; sfx('creak'); ui.flash('Not so tight', 'bad'); } if (this.v > -.03) this.oh = 0; if (!input.down) this.drop(v); } else if (k !== 'wa' && this.q > 2) this.v = .07 + .035 * max(0, sin(this.t * 2.2)); else if (k === 'wa' && this.q > 2) this.v = .34 - .03 * max(0, sin(this.t * 2.2));
    this.draw(); ui.gauge('a', { label: this.STEP[this.i][1], v: k === 'wa' ? clamp((.34 - this.v) / .46) : clamp(this.v / 1.28), zone: k === 'wa' ? [.71, .77] : [.76, .802], text: `${round(this.num)} cm` });
  }
  drop(v) {
    const k = this.k; this.h = null; this.free = false; if (k === 'wa' ? v > .22 : v < .45) { this.q = 1.9; sfx('leaf'); ui.flash(k === 'wa' ? 'It’s still hanging loose' : 'Further than that', 'bad'); return; } this.v = v; this.draw(); this.score(k, v);
  }
  score(k, v) {
    const cm = this.R.len / K * 100, e = k === 'wa' ? v * cm : (v - 1) * cm, free = (k === 'le' ? 1.8 : 1.1) * (1 + .8 * this.st) * (input.touch ? 1.25 : 1), s = clamp(1 - max(0, abs(e) - free) * (k === 'le' ? .045 : .075), .1, 1); this.S[k] = s; this.cm[k] = round(this.num); this.ph = 'rest'; this.q = 0; ui.clear(); ui.hint(''); const g = s >= .97; sfx(g ? 'good' : s > .6 ? 'set' : 'dull'); ui.flash(g ? `${this.cm[k]} cm, exactly` : k === 'wa' ? e > 0 ? 'A little loose' : 'A little tight' : e > 0 ? 'A little too far' : 'Not quite there', s > .6 ? 'good' : 'bad');
  }
  skip() { if (this.ph === 'end') return; for (const [k] of this.STEP) if (this.S[k] === undefined) { this.S[k] = .45; this.cm[k] ??= { sh: 42, wa: 84, le: 96 }[k]; } this.i = this.STEP.length - 1; this.next(); }
  auto() { for (const [k] of this.STEP) { this.S[k] ??= .97; this.cm[k] ??= { sh: 42, wa: 84, le: 96 }[k]; } this.i = this.STEP.length - 1; this.next(); }
  end9() {
    this.ph = 'end'; this.k = null; stopLoops(); ui.clear(); ui.hint(''); ui.buttons([]); this.tm.visible = this.aim.visible = false; this.tip.forEach(t => t.visible = false); this.p.yaw = 0; this.view(); const S = this.S; this.res = { q: clamp((S.sh + S.wa + S.le) / 3), bars: this.STEP.map(([k, n]) => [n.replace(/^The (.)/, (_, c) => c.toUpperCase()), S[k]]), cm: { ...this.cm } };
    this.wait = setTimeout(() => { if (this.dead) return; const r = this.o.describe?.(this.res) || { name: this.o.title, grade: String(round(this.res.q * 100)), bars: this.res.bars }; sfx('done'); ui.reveal({ ...r, buttons: [{ label: 'Write it down', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(this.res) }] }); }, 1200);
  }
  dispose() { this.dead = 1; clearTimeout(this.wait); this.p.dispose(); super.dispose(); }
}
return { Tape };
})();
const { Tape } = $craft_tape;
// ---- clothmend.js
const $clothmend = (() => {
// Mending: people bring you clothes that are torn. It's the first money that you can earn at the table, and now and then it's something that you have made yourself.
// A job: { id, k: 'tear', 'button' or 'patch', who, say, g: what it looks like, own: you made it, pay, due }. S.cl9.mn: what is waiting. S.cl9.mz: how many you have done. S.cl9.mr: when new ones came in last









let G = null, T = null; const wire = (g, t) => { G = g; T = t; };
const WHERE = { tear: { clshirt: 'sleeve', cljacket: 'sleeve', clcoat: 'sleeve', cltrousers: 'leg', clskirt: 'side', cldress: 'skirt', clapron: 'front', clvest: 'side', clcloak: 'side' }, patch: { clshirt: 'elbow', cljacket: 'elbow', clcoat: 'elbow', cltrousers: 'knee', clskirt: 'back', cldress: 'skirt', clapron: 'front', clvest: 'back', clcloak: 'back' } };
const title = j => j.k === 'button' ? 'A button is missing' : `A ${j.k === 'tear' ? 'tear' : 'hole'} in the ${WHERE[j.k][cutOf(j.g)] || 'side'}`;
const COMES = {
  tear: [['Mrs Lund', 'He climbed over the fence again, and it caught on a nail.', 'cltrousers clshirt'], ['A carter from the hills', 'I got my sleeve caught in the wheel. My arm is fine, thank you for asking.', 'clshirt cljacket'], ['A mother from Lantern Street', 'It tore on the very first day, and he was so sad about it.', 'clshirt'], ['The Three Barrels', 'The new girl got caught on the cellar door.', 'clskirt clapron'], ['Farmer Ode', 'The goat got hold of it again. I was just in time.', 'clapron cltrousers'], ['The harbour office', 'One of the cranes caught it while we were unloading.', 'cljacket clcoat'], ['Tilda Marsh', 'I was running for the coach, and I trod on it.', 'clskirt cldress']],
  button: [['The clerk at the Assay House', 'It came off in the middle of a meeting. I’ve looked everywhere for it.', 'clshirt clvest'], ['Captain Venn’s mate', 'The button went overboard on the way here.', 'clshirt cljacket clcoat'], ['Old Pettibone', 'I must have lost it on the stairs. My eyes aren’t what they used to be.', 'clvest clshirt'], ['A fiddler', 'It came off while I was playing, and somebody danced on it.', 'clvest clshirt'], ['The bell ringer', 'The rope caught it. I heard it go all the way down the tower.', 'clshirt cljacket']],
  patch: [['A gardener', 'I’ve worn right through it. The rest is still good.', 'cltrousers'], ['The bell ringer', 'The rope has rubbed a hole into it.', 'clshirt cljacket'], ['The school in Lantern Street', 'It belongs to a boy who slides down the banister. You can use any colour you like for the patch.', 'cltrousers'], ['Mrs Lund', 'First it was the big one’s, then the middle one’s, and now it’s for the little one. Could you put a nice patch on it?', 'cltrousers clskirt'], ['A nurse from the infirmary', 'I spilt something on it that I shouldn’t have spilt.', 'clapron'], ['A carter from the hills', 'I leant against the stove, and it burnt a hole into it.', 'clshirt cljacket']] };
const MINE = { tear: 'I bought this from you, and I wear it all the time. I don’t want to give it up because of one tear.', button: 'You made this, and it’s my favourite. Now I’ve lost a button.', patch: 'I bought this from you, and I’ve worn it nearly every day. Now there’s a hole in it.' };
const mock = g => ({ design: cutOf(g), comp: CLAY, gems: [], skip: [], q: .7, sc: {}, done: 1, wear: g }), has = g => !['none', 'laces', undefined].includes(g.b) || ['shirt', 'vest', 'jacket', 'coat'].includes(g.t);
const q9 = () => { const q = T.cl(); q.mn ||= []; return q; }, one = (A, r) => A[Math.floor(r() * A.length)];

// ---------- who comes ----------
function job(r, nth) {
  const q = q9(), BASE = ['clshirt', 'cltrousers', 'clskirt', 'clapron', 'clvest'], k = nth < 3 ? ['tear', 'button', 'patch'][nth] : one(['tear', 'tear', 'button', 'button', 'patch'], r), busy = q.mn.map(j => j.who); let g, who, say, own;
  const old = (q.on || []).filter(e => e.g && !e.mn && e.d <= S.day - 5 && (k !== 'button' || has(e.g)) && WHERE.tear[cutOf(e.g)]); if (old.length && r() < .45) { const e = one(old, r); e.mn = S.day; g = structuredClone(e.g); who = one(['A customer of yours', 'Somebody who knows your shop', 'A customer of yours'], r); say = MINE[k]; own = 1; }
  else { const A = COMES[k].filter(c => !busy.includes(c[0]) && c[2].split(' ').some(d => BASE.includes(d) || T.known(d))), c = one(A.length ? A : COMES[k], r), d = one(c[2].split(' ').filter(d => BASE.includes(d) || T.known(d)), r) || 'clshirt'; g = plain(d); g.m = { f: one(d === 'clshirt' || d === 'clapron' ? ['linen', 'cotton'] : ['wool', 'linen', 'cotton'], r), c: one(TONE, r)[0] }; if (r() < .35) { g.m.p = one([1, 4, 5, 6], r); g.m.d = one([0xf1ece0, 0x27365c, 0x8f2d22, 0xc79a3a], r); g.m.s = 3; if (g.m.d === g.m.c) g.m.d = 0x17161a; } if (k === 'button' && g.t === 'shirt') g.b ||= 'small'; who = c[0]; say = c[1]; }
  return { id: S.id++, k, who, say, g, own, pay: Math.round(Math.max(8, { button: 8, tear: 11, patch: 14 }[k] + itemValue(mock(g)) * .055)), due: S.day + 6 + Math.floor(r() * 4) };
}
const open = () => !!S.cl9?.hi;
function refill(L) {
  if (!open()) return 0; const q = q9(); if (q.mr === S.day) return 0; q.mr = S.day; const r = rng(911 + S.day * 17 + (q.mz || 0) * 5); q.mn = q.mn.filter(j => j.due >= S.day); let n = 0; q.mc ||= 0; while (q.mn.length < 3 && n < (q.mc < 2 ? 2 : 1) && (q.mc < 3 || r() < .8)) { q.mn.push(job(r, q.mc)); q.mc++; n++; }
  if (n && L && !S.seen.clmend) { S.seen.clmend = 1; L.push(`Somebody has left clothes with you that need mending. ${T.has() ? 'They’re in the order book.' : 'Florian has written it into his order book.'}`); } return n;
}

// ---------- in the order book ----------
function rows(back) {
  if (!open()) return []; refill(); const q = q9(); if (!q.mn.length) return []; return [P.h4('To mend'), P.rows(...q.mn.map(j => P.row(`${title(j)}, for ${j.own ? 'a customer of yours' : j.who.replace(/^(A|An|The) /, (m, a) => `${a.toLowerCase()} `)}`, `“${j.say}” ${baseName(j.g)}. ${crowns(j.pay)} if it’s neatly done.`, el('i', 'rpic cl9', T.look(cutOf(j.g), j.g)), btn('Mend it', () => start(j, back), { pri: 1 }))))];
}
const waiting = () => open() ? q9().mn : [];

// ---------- choosing a patch ----------
let pk = { m: null, s: 'square' };
const drawn = (j, m, s) => { const c = document.createElement('canvas'); c.width = 440; c.height = 190; const x = c.getContext('2d'), h = v => '#' + (v || 0).toString(16).padStart(6, '0'), f = SHAPE[s][1], path = k => { x.beginPath(); for (let i = 0; i <= 160; i++) { const a = i / 160 * Math.PI * 2, r = f(a) * 30 * k; x.lineTo(220 + Math.cos(a) * r, 95 + Math.sin(a) * r); } x.closePath(); }; x.fillStyle = h(j.g.m.c); x.fillRect(0, 0, 440, 190); const q = x.createLinearGradient(0, 0, 0, 190); q.addColorStop(0, 'rgba(0,0,0,.34)'); q.addColorStop(.3, 'rgba(255,255,255,.06)'); q.addColorStop(1, 'rgba(0,0,0,.40)'); x.fillStyle = q; x.fillRect(0, 0, 440, 190); x.shadowColor = 'rgba(0,0,0,.5)'; x.shadowBlur = 8; x.shadowOffsetY = 3; path(1); x.fillStyle = h(m.c); x.fill(); x.shadowColor = 'transparent'; path(.90); x.setLineDash([9, 6]); x.lineWidth = 2.4; x.strokeStyle = 'rgba(241,230,204,.9)'; x.stroke(); return c; };
function patch(j, back) {
  const st = T.cl().st, own = Object.keys(st).filter(k => st[k] >= .1).sort((a, b) => st[b] - st[a]).slice(0, 8).map(ofKey), L = [{ ...j.g.m }, ...own, ...[0x8f2d22, 0xc79a3a, 0x38639a, 0x24483c, 0xf1ece0].map(c => ({ f: 'cotton', c }))].filter((m, i, A) => A.findIndex(q => matName(q) === matName(m)) === i); pk.m = L.find(m => pk.m && matName(m) === matName(pk.m)) || L[1] || L[0];
  P.sheet('Which patch?', 'You can use any cloth that’s lying around here. Nobody minds if you can see it', again => { const K = P.kit, pic = drawn(j, pk.m, pk.s); pic.className = 'pw9big'; return P.split(el('div', '', P.grid(...L.map((m, i) => { const t = matName(m); return K.cell(T.swatch(m), i ? t[0].toUpperCase() + t.slice(1) : 'The same cloth', i > 0 && i <= own.length ? 'From your shelf' : i ? 'From the box of scraps' : 'You take it from the inside of the hem', null, () => { pk.m = m; again(); }, m === pk.m ? 'on' : ''); }))), el('div', 'gside', pic, P.h4('What shape?'), K.tabs(Object.keys(SHAPE).map(k => [k, SHAPE[k][0]]), pk.s, k => { pk.s = k; again(); }), el('div', 'acts', btn('Sew it on', () => bench(j, back, { m2: pk.m, shape: pk.s }), { pri: 1, key: 'E', code: 'KeyE' }), btn('Back', () => { close(true); back?.(); })))); });
}

// ---------- at the table ----------
function start(j, back) { sfx('leaf'); if (j.k === 'patch') return patch(j, back); bench(j, back); }
function bench(j, back, o = {}) {
  close(true); const n = q9().mz || 0, go = () => T.home('table'); return G.stage(() => new Mend({ k: j.k, m: j.g.m, bc: j.own ? j.g.bc : undefined, seed: j.id, title: title(j), sub: baseName(j.g), lesson: !n, steady: Math.min(.8, .08 * Math.min(5, n) + .07 * sk('clsteady')), ...o,
    onCancel: () => go().then(() => back?.()), describe: r => ({ name: j.k === 'button' ? 'The button is on' : j.k === 'tear' ? 'The tear is closed' : 'The patch is on', grade: String(Math.round(r.q * 100)), bars: r.bars, text: `${r.q >= .9 ? 'They’ll have to look twice to find it.' : r.q >= .7 ? 'It’s going to hold.' : 'It isn’t pretty, but it holds.'} You get ${crowns(worth(j, r.q))} for it.` }), onDone: r => done(j, r.q).then(() => q9().mn.length ? back?.() : null) }), T.room());
}
const worth = (j, q) => Math.max(3, Math.round(j.pay * (q >= .9 ? 1.15 : .45 + .6 * q)));
async function done(j, q) { const c = q9(), p = worth(j, q); if (!c.mn.includes(j)) return; c.mn = c.mn.filter(x => x !== j); c.mz = (c.mz || 0) + 1; S.stat.mend = (S.stat.mend || 0) + 1; await T.home('table'); earn(p); sfx('coins', 4); gain(8 + 14 * q); Rp.did('prompt', .5); S.rep.commons += .6; S.rep.renown += .15 * q * (1 + .5 * sk('clname')); (S.today ||= []).push([`Mending: ${baseName(j.g).toLowerCase()}`, p, title(j)]); toast(`${j.own ? 'Your customer' : j.who} paid ${crowns(p)}.`, 'good', 4500); changed('stock'); G.save(); }
return { wire, title, open, refill, rows, waiting, worth };
})();
const Mn = $clothmend;

let G = null, T = null; export const wire = (g, t) => { G = g; T = t; ASKERS.push(asks); Mn.wire(g, t); }; // t: what it needs from tailoring.js
const q9 = () => { const q = T.cl(); q.o ||= []; q.np ||= {}; q.nd ||= {}; q.on9 ??= 0; return q; }, cap = t => t[0].toUpperCase() + t.slice(1), low = t => t[0].toLowerCase() + t.slice(1), and = L => L.length > 1 ? `${L.slice(0, -1).join(', ')} and ${L.at(-1)}` : L[0] || '', or = L => L.length > 1 ? `${L.slice(0, -1).join(', ')} or ${L.at(-1)}` : L[0] || '';

// ---------- what somebody can wish for ----------

const BR = { double: ['two rows of buttons', ['double']], no: ['no buttons at all', ['none', 'laces']], small: ['many small buttons', ['small']] };
const EW = { flowers: 'flowers', stars: 'a star', birds: 'a bird', hearts: 'a heart', band: 'a border' }, said = (id, t) => entry(id).L.some(q => q[0] === 3 && String(q[2]).toUpperCase().replace(/[^A-Z]/g, '').includes(t)); // '=TM': these letters
const WISH = {
  f: { t: v => `in ${or(v.map(f => FAB[f].n.toLowerCase()))}`, ok: (g, v) => main(g).some(m => v.includes(m.f)), set: (g, v) => { g.m.f = v[0]; if (g.m2) g.m2.f = v[0]; } },
  c: { t: v => `in ${v}`, ok: (g, v) => main(g).some(m => HUE[v].includes(toneOf(m.c))) }, nc: { t: v => `in any colour except ${v}`, ok: (g, v) => !main(g).some(m => HUE[v].includes(toneOf(m.c))) },
  p: { t: v => `with ${v === 'a pattern' ? v : `${v} on it`}`, ok: (g, v) => main(g).some(m => PT9[v].includes(m.p || 0) || m.p === OWN && (v === 'a pattern' || looks(m.d).includes(v))), set: (g, v) => { g.m.p = PT9[v][0]; g.m.d = 0xf1ece0; g.m.s = 3; } },
  e: { t: v => `with ${v[0] !== '=' ? EW[v] : v.length > 2 ? `the letters ${v.slice(1)}` : `${/[AEFHILMNORSX]/.test(v[1]) ? 'an' : 'a'} ${v[1]}`} embroidered on ${v === 'band' ? 'the edge' : 'it'}`, ok: (g, v) => worn(g).some(q => v === 'band' ? PLACES[q.at].band : v[0] === '=' ? said(q.n, v.slice(1)) : looks(q.n).includes(v)) },
  o: { t: v => `in cloth like your “${Fa.nameOf(v) || 'own'}”`, ok: (g, v) => !Fa.nameOf(v) || main(g).some(m => m.p === OWN && m.d === v), set: (g, v) => { if (Fa.nameOf(v)) Object.assign(g.m, { p: OWN, d: v, s: 3 }); } },
  pk: { t: v => `with ${v > 1 ? 'three' : 'two'} pockets`, ok: (g, v) => (g.p || 0) >= v, set: (g, v) => { g.p = v; } },
  long: { t: () => 'nice and long', ok: g => (g.l ?? .5) >= .7, set: g => { g.l = .85; } }, short: { t: () => 'not too long', ok: g => (g.l ?? .5) <= .5, set: g => { g.l = .35; } },
  slim: { t: () => 'with narrow legs', ok: g => (g.f ?? .3) <= .4, set: g => { g.f = .25; } }, ss: { t: () => 'with short sleeves', ok: g => ['none', 'cap'].includes(g.s) || (g.sl ?? 1.95) <= 1.15, set: g => { g.sl = .8; } },
  k: { t: v => `with ${KR[v][0]}`, ok: (g, v) => KR[v][1].includes(g.c), set: (g, v) => { g.c = KR[v][1][0]; } }, b: { t: v => `with ${BR[v][0]}`, ok: (g, v) => BR[v][1].includes(g.b || 'none'), set: (g, v) => { g.b = BR[v][1][0]; } },
  li: { t: v => `lined with ${FAB[v].n.toLowerCase()}`, ok: (g, v) => g.m4?.f === v, set: (g, v) => { g.m4 = { f: v, c: 0xb8742a }; } }, hm: { t: () => 'with a frill at the hem', ok: g => ['frill', 'frills'].includes(g.hm), set: g => { g.hm = 'frill'; } }, sa: { t: () => 'with a belt', ok: g => g.sa === 'belt', set: g => { g.sa = 'belt'; } },
};
const TINT = { white: 0xf1ece0, yellow: 0xc79a3a, red: 0x8f2d22, pink: 0xc26a70, purple: 0x5e3a62, blue: 0x38639a, 'dark blue': 0x27365c, green: 0x24483c, brown: 0x7a5233, grey: 0x6c6a68, black: 0x17161a, 'a dark colour': 0x35343a };
export const wishes = o => Object.entries(o.w || {}).map(([k, v]) => ({ t: WISH[k].t(v), ok: g => WISH[k].ok(g, v) })), meets = (o, g) => wishes(o).every(w => w.ok(g)), wishText = o => cap(and([...wishes(o).map(w => w.t), `judged ${Math.round(o.q * 100)} or better`]));
// How it could look: the plainest way of making it, with everything that they have asked for
export function want(o) { const g = plain(o.d); for (const [k, v] of Object.entries(o.w || {})) { if (k === 'c') { g.m.c = TINT[v]; if (g.m2) g.m2.c = TINT[v]; } else if (k === 'nc') { if (HUE[v].includes(toneOf(g.m.c))) g.m.c = TINT.red; } else WISH[k].set?.(g, v); } for (const m of [g.m, g.m2]) if (m?.p && toneOf(m.d ?? 0) === toneOf(m.c)) m.d = TINT['dark blue']; return g; }
const mock = (g, q) => ({ design: cutOf(g), comp: CLAY, gems: [], skip: [], q, sc: {}, done: 1, wear: g });

// ---------- who asks ----------
// n: how many pieces you must have made. ask: what they tell you. yes: when they have it on. no: when it is not quite what they asked for
export const FOR9 = {
  dorcas: { d: 'clapron', n: 2, w: { pk: 1, f: ['linen', 'cotton'] }, ask: 'I’ve burnt a hole into my apron, on the oven door. So I’d like a new one, please, with two pockets. One for my cloth, and one for my glasses. I’m always looking for my glasses.', yes: 'Oh, that’s lovely! And the cloth fits into the pocket, look! I’m going to keep it on.', no: 'Thank you, dear. It isn’t quite what I asked for, but it’s well made, and I’m going to wear it.', m: 'There, that’s done. And you don’t have to tell anybody the numbers, dear.' },
  corwin: { d: 'clshirt', n: 3, w: { ss: 1 }, ask: 'I’d like a shirt with short sleeves. I work with sparks all day, and the long ones always end up with holes in them.', yes: 'That’s exactly right. I don’t often get something that was made just for me. Thank you.', no: 'It’s a good shirt. I’ll have to roll up the sleeves, but that’s all right. Thank you.', m: 'My shoulders have got wider. That’s the hammer. I didn’t know that it was that much.' },
  tamsin: { d: 'clskirt', n: 4, w: { c: 'dark blue', long: 1 }, ask: 'I have to speak to the council next week. They always look at your clothes first, and then they decide whether they’re going to listen. So a long skirt, please, in dark blue.', yes: 'That’s perfect. Now they’ll have to find another reason not to listen to me.', no: 'It isn’t quite what I asked for. But it’s good work, and they won’t know the difference. Thank you.', m: 'That was quick. Good. I have to be somewhere else in ten minutes.' },
  josse: { d: 'cltrousers', n: 5, w: { slim: 1, f: ['wool', 'felt'] }, ask: 'I need trousers that don’t get caught on my ladder. So narrow legs, please. And something warm, in wool. It’s cold up there in the evenings.', yes: 'They’re warm, and they don’t flap about. I think I’ll take the high ladder tonight. Thank you!', no: 'Thank you! They’re not exactly how I imagined them, but they’re a lot better than the old ones.', m: 'I’ve never been measured before. I always bought the ones that were nearly right.' },
  leonie: { d: 'clvest', n: 6, w: { pk: 2 }, ask: 'I’m forever putting my pencil down somewhere, and then I can’t find it. I’d like a waistcoat with three pockets, please.', yes: 'Three pockets! One for the pencil, one for my glasses, and one for the letter that I should have answered weeks ago.', no: 'It’s very pretty, thank you. I’ll just have to go on putting my pencil behind my ear.', m: 'I tried to stand still. It’s harder than it looks, isn’t it?' },
  bram: { d: 'cltrousers', n: 7, w: { c: 'a dark colour' }, ask: 'The dust gets into everything up here. I’d like trousers in a dark colour, so that I can go straight from work to the tavern.', yes: 'Dark. Good. And there’s room at the knees. I’ve been kneeling in the wrong trousers for thirty years.', no: 'Thanks. They’re a bit light for the mine, so I’ll keep them for Sundays.', m: 'Is that all? It took longer to try on my last pair.' },
  odile: { d: 'clshirt', n: 8, w: { b: 'no' }, ask: 'My fingers don’t like buttons any more. I’d like a blouse that I can close without any. Laces would be all right.', yes: 'I got it on all by myself. You don’t know what that means to me. Thank you.', no: 'It’s very neatly made. Somebody will have to help me with the buttons, but I’ll manage. Thank you.', m: 'Thank you for being so careful. I think I’ve got a little smaller again.' },
  bettany: { d: 'cldress', n: 9, w: { p: 'flowers' }, ask: 'I’d like a dress with flowers on it. I know, everybody expects that from me! But I like flowers. That’s why I sell them.', yes: 'Oh, look at it! I’m going to stand right in the middle of the cart, and nobody will find me!', no: 'It’s a lovely dress, thank you. I’ll put a real flower on it, and then it’s just right.', m: 'That tickled! But now it’s going to fit, so it was worth it.' },
  gaunt: { d: 'clvest', n: 10, w: { p: 'a pattern' }, ask: 'When I sell something, three hundred people are supposed to look at me. I’d like a waistcoat with a pattern on it. You don’t have to be careful.', yes: 'Excellent. People are going to see that from the back row.', no: 'It’s very sober. Well, then I’ll have to speak a little louder. Thank you.', m: 'Write down what the tape says, and not what you’d like to tell me. I had a very good lunch.' },
  dilys: { d: 'cljacket', n: 12, w: { pk: 2 }, ask: 'I need a jacket with three pockets. One for the compass, one for the chalk, and one for my lunch. At the moment it’s all in the same one.', yes: 'Three! Now my bread isn’t going to taste of chalk any more. Thank you!', no: 'It’s great, thank you! I’ll go on eating bread with chalk on it. I’m used to it.', m: 'That’s a nice tape. Mine is fifty metres long, and it’s always full of mud.' },
  nettie: { d: 'clcloak', n: 13, w: { k: 'hood' }, ask: 'I stand out on the square all day, love, and the wind comes straight up from the harbour. I’d like a cloak with a hood.', yes: 'Ooh, feel how warm that is! And I can pull the hood right down over my ears. Thank you, love!', no: 'That’s kind of you, love. It hasn’t got a hood, but it’s lovely and warm. I’ll put a scarf on.', m: 'There we are, love. Leave me a little room in it. I wear two cardigans in the winter.' },
  ysolde: { d: 'cldress', n: 15, w: { f: ['velvet'], nc: 'green' }, ask: 'There’s a dinner at the guild hall soon, and I’ve worn the same green dress to it for six years. I’d like velvet this time. Any colour will do, as long as it isn’t green.', yes: 'I knew that you were good, but I didn’t expect this. I think I’m going to arrive a little late, so that everybody sees it.', no: 'It’s well sewn, I’ll give you that. But it isn’t what we agreed on. I’ll wear it, and I’ll pay you for the work.', m: 'Good. Most people only look at me and guess, and then they’re surprised when it doesn’t fit.' },
  hesper: { d: 'cljacket', n: 16, w: { f: ['wool', 'felt'], k: 'stand' }, ask: 'I sit in a cold room with my scales, because warm air makes them move. I’d like a jacket that I can wear indoors. In wool, with a standing collar.', yes: 'It’s warm, and I can still move my arms. You’d be surprised how rarely anybody thinks of that.', no: 'It’s well made. It isn’t what I asked for, and I think you know that. But I’ll wear it. Thank you.', m: 'I would have written it down to the millimetre. But it’s your trade, and not mine.' },
  tobit: { d: 'clcoat', n: 18, w: { f: ['wool', 'felt'], long: 1 }, ask: 'It’s draughty in the lighthouse. There are two hundred steps, and the wind comes up all of them. I’d like a long coat, in wool, if that’s possible.', yes: 'Now that’s a coat. My father had one like this, with the same heavy feel to it. I hadn’t thought about it for years. Thank you.', no: 'It’s a good coat, thank you. I’ll put something warm on underneath, and then I won’t even feel the wind.', m: 'I haven’t stood up this straight for a long time. That felt good, actually.' },
  perpetua: { d: 'clcloak', n: 20, w: { li: 'silk' }, ask: 'I need a cloak for the theatre, my dear. It should be lined with silk. Nobody sees the lining, of course, but I know that it’s there.', yes: 'Oh, how it moves! And the lining feels wonderful. I’m going to leave it open, so that people can see it after all.', no: 'It’s very handsome, my dear. There’s no silk in it, but I won’t tell anybody if you don’t.', m: 'I used to be two sizes smaller, my dear. But I was never as comfortable as I am now.' },
  soraya: { d: 'clcoat', n: 22, w: { b: 'double', c: 'blue' }, ask: 'My old coat has been to sea for eleven years, and it looks like it. I’d like a new one in blue, with two rows of buttons.', yes: 'Two rows, as it should be. Now my crew can tell from a mile away who’s coming.', no: 'It’s a fine coat. It isn’t what a captain wears, but I’m going to wear it anyway. Thank you.', m: 'On a ship they just hold it up against you and say that it fits. I like this better.' },
};
const WHO = [['Mrs Lund', 'The boys have grown again. Nothing they own fits them any more.', 'cltrousers clshirt'], ['The cook at the town hall', 'I need a new one every half year. It’s the gravy.', 'clapron'], ['The Three Barrels', 'It’s for the new girl behind the bar. She starts on Friday.', 'clapron clskirt'], ['A carter from the hills', 'I sat down on a nail. That’s all there is to say about it.', 'cltrousers'], ['Farmer Ode', 'The goat has eaten my good one. I’d like another one before my wife notices.', 'clshirt'], ['The school in Lantern Street', 'It’s for the new teacher. His case fell off the coach on the way here.', 'clshirt cltrousers clvest'],
  ['Old Pettibone', 'My wife says that I’ve worn mine for long enough. I bought it the year we got married.', 'clvest clcoat cljacket'], ['Captain Venn’s mate', 'I’m going home for the first time in two years, and I’d like to look all right.', 'clshirt clvest cltrousers'], ['Tilda Marsh', 'Nothing fits me since the baby came, and I’m tired of holding everything together with pins.', 'clskirt cldress'], ['Wilhelmina Ross', 'My sister is getting married, and I’ve promised her that I won’t come in my old one.', 'cldress clskirt'], ['A teacher of dancing', 'It has to move when I move. That’s all I ask.', 'clskirt cldress'],
  ['The parson at Overmoor', 'It’s for a man who sleeps in the church porch. Please make it a warm one.', 'clcoat clcloak', { f: ['wool', 'felt'] }], ['The governor’s housekeeper', 'The maids need new ones, and nobody wants to pay for them. So I’m paying for this one myself.', 'clapron cldress'], ['The night watch', 'One of us is always standing in the rain. We’d like to take turns with a good one.', 'clcoat clcloak'], ['A fiddler', 'I need room in the shoulders, or I can’t reach the high notes.', 'clshirt clvest cljacket'], ['The clerk at the Assay House', 'I’ve got ink on both my cuffs, and I’ve stopped trying to wash it out.', 'clshirt'],
  ['A couple from Tinker’s Lane', 'We’re getting married on a Tuesday, because it’s cheaper. But she’s going to have a new dress.', 'cldress'], ['A nurse from the infirmary', 'I wash it every day, so it has to be strong.', 'clapron', { f: ['linen', 'cotton'] }], ['The harbour office', 'We have to stand on the pier at five in the morning and count barrels. It’s cold.', 'clcoat cljacket clcloak'], ['The bell ringer', 'I go up there in my nightshirt more often than I’d like to. I want something that I can put on over it.', 'clcloak clcoat'], ['A widow on the hill', 'I’ve worn black for two years now. I think that’s enough.', 'cldress clskirt', { nc: 'black' }],
  ['A gardener', 'I’m on my knees all day long. My old ones are more patches than trousers.', 'cltrousers'], ['The leader of the town band', 'Most of the time people only see me from behind. So it should look good from there.', 'clvest cljacket'], ['A mother from Lantern Street', 'My son has got his first job, and he’s so proud. I’d like him to look tidy, for a week at least.', 'clshirt clvest cltrousers'], ['A lady who is travelling to Tamar', 'It’s eleven hours in the coach. It should still look good when I get out.', 'cljacket clcoat clskirt'], ['The baker on Lantern Street', 'You can’t see flour on white. That’s the whole secret.', 'clapron', { c: 'white' }]];
const MAY = { clapron: ['pk', 'c', 'f'], clshirt: ['ss', 'c', 'p', 'k', 'b'], clskirt: ['long', 'short', 'c', 'p', 'hm'], cltrousers: ['slim', 'c', 'f'], clvest: ['c', 'p', 'pk'], cldress: ['long', 'c', 'p', 'f', 'hm', 'sa'], cljacket: ['c', 'f', 'pk', 'k'], clcloak: ['k', 'c', 'long'], clcoat: ['long', 'c', 'b', 'f', 'sa'] };
const COLS = ['blue', 'green', 'red', 'white', 'brown', 'grey', 'yellow', 'pink', 'purple', 'black'];
const homeStep = id => S.hm === 'cloth' && !!S.hs?.cloth?.st?.[id], top9 = o => Math.round(o.max * (homeStep('mirror') ? 1.1 : 1)); // what you have built at home (h_cloth.js): one more order, and a tenth more for each
export const ordMax = () => 2 + (T.made() >= 10 ? 1 : 0) + (T.made() >= 25 ? 1 : 0) + (homeStep('loft') ? 1 : 0) + sk('clorder'), open9 = () => q9().hi && q9().q >= 3, name = o => o.k ? CAST[o.k].n : o.who, whoT = o => o.k ? CAST[o.k].n : low(o.who.replace(/^(?!(A|An|The) )/, '\u0001')).replace('\u0001', ''), him = k => CAST[k].f ? 'her' : 'him', he = k => CAST[k].f ? 'she' : 'he';
function price(o) { const v = itemValue(mock(want(o), .8)) * (o.w.e ? 1.3 : 1); o.max = Math.max(30, Math.round(v * 1.35 * 1.5 / 5) * 5); return o; }
export const payFor = (o, it) => Math.max(5, Math.round(Math.min(itemValue(it) * 1.35, o.max) * (homeStep('mirror') ? 1.1 : 1) * guildFour('cloth') * (1 + .06 * sk('clpay')) * (1 + .08 * (size(o)?.q || 0)) * (meets(o, it.wear) ? 1 : .75)));
function wishFor(d, r, fix) {
  const w = { ...(fix || {}) }, L = MAY[d].filter(k => !(k in w) && !(k === 'c' && 'nc' in w)), n = Math.max(0, (T.made() > 8 && r() < .55 ? 2 : 1) - Object.keys(w).length), F = T.fabs(); for (let i = 0; i < n && L.length; i++) {
    const k = L.splice(Math.floor(r() * L.length), 1)[0], one = A => A[Math.floor(r() * A.length)]; if (k === 'long' && 'short' in w || k === 'short' && 'long' in w) continue; w[k] = k === 'c' ? one(COLS) : k === 'p' ? one(['stripes', 'checks', 'dots', 'flowers', 'stars']) : k === 'f' ? [one(d === 'clapron' ? ['linen', 'cotton'] : d === 'cldress' ? F.filter(f => f !== 'felt') : ['clcoat', 'cljacket'].includes(d) ? F.filter(f => ['wool', 'felt', 'velvet', 'damask'].includes(f)) : ['wool', 'felt', 'linen'])] : k === 'pk' ? (d === 'clapron' || r() < .6 ? 1 : 2) : k === 'k' ? { clcloak: 'hood', cljacket: 'stand', clshirt: one(['stand', 'frill']) }[d] : k === 'b' ? { clcoat: 'double', clshirt: one(['no', 'small']) }[d] : 1;
  } return w;
}
// Once you have a hoop, some of them would like something embroidered on it as well: a motif, a border, or their initials
const INI = { 'Mrs Lund': 'L', 'Farmer Ode': 'O', 'Old Pettibone': 'P', 'Tilda Marsh': 'TM', 'Wilhelmina Ross': 'WR', 'The Three Barrels': 'B', 'The bell ringer': 'J', 'A fiddler': 'F' };
function sew9(w, d, who, r) { if (!T.sew?.() || r() > .42) return w; const K = Object.keys(w).filter(k => k !== 'nc' && k !== 'f'); if (K.length > 1) delete w[K.at(-1)]; w.e = INI[who] && r() < .6 ? `=${INI[who]}` : ['flowers', 'flowers', 'birds', 'stars', 'hearts', 'band', 'band'][Math.floor(r() * 7)]; return w; }
function named() { const q = q9(); return Object.keys(FOR9).filter(k => CAST[k] && !q.nd[k] && !q.o.some(o => o.k === k) && FOR9[k].n <= T.made() && T.known(FOR9[k].d) && (FOR9[k].w.f || []).concat(FOR9[k].w.li || []).every((f, i, A) => A.some(x => T.fabs().includes(x)))); }
function newOrd(r) {
  const q = q9(), K = named(); if (K.length && !q.o.some(o => o.k) && (q.on9 === 0 || r() < .7)) return named9(K[0]);
  const used = q.o.map(o => o.who), A = WHO.filter(w => !used.includes(w[0]) && w[2].split(' ').some(T.known)), w = A[Math.floor(r() * A.length)]; if (!w) return null; const D = w[2].split(' ').filter(T.known), L = D.filter(d => !q.o.some(o => o.d === d)), d = (L.length ? L : D)[Math.floor(r() * (L.length || D.length))]; return price({ id: S.id++, who: w[0], say: w[1], d, w: sew9(wishFor(d, r, mode9(d, w[3], r)), d, w[0], r), q: Math.round(Math.min(.82, .42 + .04 * CUT[d].rank + Math.min(.2, T.made() * .008) + r() * .12) * 100) / 100, due: S.day + 8 + 2 * CUT[d].rank + Math.floor(r() * 4) });
}
// Some of them would like to have what everybody has at the moment
function mode9(d, fix, r) { const f = Fa.wish(d, r); return !f || fix && (f[0] in fix || f[0] === 'c' && 'nc' in fix || f[0] === 'o' && 'p' in fix) ? fix : { ...(fix || {}), [f[0]]: f[1] }; }
export function named9(k) { const F = FOR9[k]; return price({ id: S.id++, k, d: F.d, w: structuredClone(F.w), q: Math.round(Math.min(.8, .42 + F.n * .018) * 100) / 100 }); }
export function refill(L) {
  if (!S.cl9?.hi || !open9()) return 0; const q = q9(); if (q.rf === S.day) return 0; q.rf = S.day; /* new ones come in the morning */ const r = rng(523 + q.on9 * 11 + q.o.length * 3 + S.day); q.o = q.o.filter(o => o.k || o.due >= S.day); let n = 0; while (q.o.length < ordMax() && n < 2) { const o = newOrd(r); if (!o) break; q.o.push(o); q.on9++; n++; }
  if (n && L && !S.seen.clord) { S.seen.clord = 1; L.push(T.has() ? 'Somebody has written an order into your book.' : 'Florian Ash has written an order into his book for you.'); } return n;
}
export const morning = L => { Fa.morning(L); refill(L); Mn.refill(L); };

// ---------- handing it over ----------
export const hook = { play: null }; // the costumes that Ottoline Vane needs (stage.js): { n: which play, L: [{ n: which part, d: what it can be, w: what would suit it }] }
export const any9 = L => or(L.map(d => low(CUT[d].name))), wish9 = o => wishes(o).map(w => w.t).join(' and ');
function stage9(back) {
  const c = open9() && hook.play?.(); if (!c?.L.length) return null; return P.rows(...c.L.map(o => { const L = clothIn(S.items).filter(i => o.d.includes(i.design)), it = L.find(i => meets(o, i.wear)) || L[0], d = o.d.find(T.known); return P.row(o.n, `${cap(any9(o.d))}, ${wish9(o)}. ${it ? meets(o, it.wear) ? 'You have it ready. Take it to the playhouse.' : 'You have one that isn’t quite right for the part, but they’d take it.' : ''}`, el('i', 'rpic cl9', T.look(d || o.d[0], want({ d: d || o.d[0], w: o.w }))), d ? btn('Draw it', () => { close(true); T.draw(T.cl().lg[d] || plain(d), () => book(back), { d, w: o.w, q: .5 }); }, { pri: it ? 0 : 1 }) : el('span', 'note', 'You don’t have this pattern yet')); }));
}
const fits = o => clothIn(S.items).filter(i => i.design === o.d && i.q >= o.q - .004).sort((a, b) => meets(o, b.wear) - meets(o, a.wear) || b.q - a.q);
// The measurements of somebody by name, as you've taken them with the tape: S.cl9.sz[k] = { q: how well, d: the day, cm }. They keep for good. Whoever has been measured needs fewer pins, and pays a little more for a piece that fits
export const size = o => o.k ? S.cl9?.sz?.[o.k] : null, sized = d => Math.max(0, ...openFor(d).map(o => size(o)?.q || 0));
function measure(k, o) {
  const s = CAST[k], n = Math.floor(T.made() / 4), back = () => G.back9(); G.aside(() => new Tape({ s, d: o.d, title: s.n, sub: `For ${o.d === 'cltrousers' ? 'the trousers' : `the ${low(CUT[o.d].name)}`}`, steady: Math.min(.6, .08 * n), onCancel: back,
    describe: r => ({ name: `${s.n.split(' ')[0]}’s measurements`, grade: String(Math.round(r.q * 100)), bars: r.bars, text: `${r.cm.sh} across the shoulders, ${r.cm.wa} round the waist, ${r.cm.le} long. You’ll need fewer pins now.` }),
    onDone: async r => { (q9().sz ||= {})[k] = { q: Math.round(r.q * 100) / 100, d: S.day, cm: r.cm }; gain(Math.round(XP.order * .3)); await back(); G.save(); toast('Written down in the order book.', 'good', 3600); say(k, FOR9[k].m, [bye()]); } }), Dw.home() === 'cloth' ? undefined : T.has() ? 'sm_cloth' : 'tailor');
}
export const openFor = d => S.cl9?.o?.filter(o => o.d === d) || [], ready9 = o => fits(o).some(i => meets(o, i.wear));
function done(o, it) {
  const q = q9(), p = payFor(o, it), all = meets(o, it.wear); G.take(it); q.o = q.o.filter(x => x !== o); q.od = (q.od || 0) + 1; earn(p); sfx('coins', 7); gain(XP.order + XP.sold(p)); S.stat.sold++; Rp.did('prompt', 1.2); S.rep.commons += 1; S.rep.renown += (.5 + it.q) * (1 + .5 * sk('clname')); (S.today ||= []).push([itemName(it), p, `You made it for ${whoT(o)}`]); if (o.k) { q.nd[o.k] = S.day; warm(o.k, all ? 10 : 5); (S.log ||= []).push(`Day ${S.day}. You made ${/^(a|e|i|o)/i.test(CUT[o.d].name) ? 'an' : 'a'} ${low(CUT[o.d].name)} for ${CAST[o.k].n}.`.replace('a trousers', 'trousers')); wears(o.k, it); T.one(); } else { warm('florian', 1); T.sold(it); } changed('stock'); return { p, all };
}
function wears(k, it) { const q = q9(); q.np[k] = layers((q.np[k] || []).map(e => e.g), structuredClone(it.wear)).map(g => q.np[k]?.find(e => e.g === g) || { g, n: itemName(it), d: S.day }); cast(k); }
// Everybody who has something of yours puts it on. The figures notice by themselves (people.js). It has to be done again for every save that is loaded
export const wear9 = (k, it) => wears(k, it); // Josse gets his shirt as a favour, not as an order (starts.js)
export function cast(only) { const N = S?.cl9?.np || {}; for (const k of new Set([...Object.keys(FOR9), ...Object.keys(N)])) { if (only && k !== only) continue; const s = CAST[k]; if (!s) continue; const L = N[k]; if (!L?.length) { if (s.wear) delete s.wear; continue; } const t = JSON.stringify(L.map(e => e.g)); if (!s.wear || JSON.stringify(s.wear) !== t) s.wear = JSON.parse(t); } }
const pickOne = (o, L, cb, back) => L.length > 1 ? G.choose2('Which one?', L, cb, back) : cb(L[0]);
async function change(o, it) { // they go behind a door for a moment, and come back in it
  const k = o.k, F = FOR9[k]; close(true); if (G.busy) return; G.busy = true; let a; try { await fade(true); sfx('leaf'); a = done(o, it); await new Promise(r => setTimeout(r, 420)); await fade(false); } finally { G.busy = false; } toast(`${CAST[k].n} paid ${crowns(a.p)}.`, 'good', 5000); G.save(); say(k, a.all ? F.yes : F.no, [bye()]);
}
function asks(k) {
  const o = S?.cl9?.o?.find(x => x.k === k); if (!o || !FOR9[k] || !G) return []; const back = () => G.talkTo(k), L = fits(o), n = low(CUT[o.d].name), F = FOR9[k], A = { t: `Ask what ${he(k)} would like to wear`, note: L.length || o.a ? '' : 'New', fn: () => chain(k, [F.ask], () => { o.a = 1; G.save(); back(); }, 1) }; if (!L.length) return o.a && !size(o) && G.aside ? [{ t: `Take ${he(k) === 'she' ? 'her' : 'his'} measurements`, note: 'New', fn: () => measure(k, o) }, A] : [A];
  return [{ t: `Give ${him(k)} the ${n}`, note: 'New', fn: () => pickOne(o, L, it => change(o, it), back) }, A];
}
// So that you can be led to somebody whose piece is ready
export const active = () => (S.cl9?.o || []).filter(o => o.k && ready9(o)).slice(0, 2).map(o => ({ t: `For ${CAST[o.k].n}`, s: `The ${low(CUT[o.d].name)} ${o.d === 'cltrousers' ? 'are' : 'is'} ready. Take ${o.d === 'cltrousers' ? 'them' : 'it'} to ${him(o.k)}.`, at: o.k }));
// A line for each wish: whether a design has it already. Stands below the drawing, and at the table
export const ticks = (o, g) => wishes(o).map(w => { const on = w.ok(g); return el('span', on ? 'wyes' : 'wopn', `${on ? '✓' : '○'} ${w.t}`); });
export const his = () => P.note('The order book', ['It’s full of names and numbers. Neck, chest, waist, arm, and how long it should be.', 'Next to some of the names it says “breathe in” or “ticklish”.']);
export function book(back, mend) { // mend: you've come from the basket with the torn things, so they are at the top
  if (!open9() && !Mn.open()) return his(); refill(); Mn.refill();
  P.sheet('The order book', () => !q9().o.length && !Mn.waiting().length ? 'Nothing new today' : T.has() ? 'What people have asked you for' : 'Florian gives these to you', draw => { const q = q9(), M = Mn.rows(() => book(back, mend)), A = q.o.length ? P.rows(...q.o.map(o => {
    const L = fits(o), best = L[0], full = best && meets(o, best.wear), t = o.k ? FOR9[o.k].ask : o.say, can = T.known(o.d); return P.row(`${CUT[o.d].name} for ${whoT(o)}`, `“${t}” ${wishText(o)}. ${o.k ? `There’s no hurry.` : `Wanted by day ${o.due}.`} ${best ? `${full ? 'You have it ready.' : 'You have one that isn’t quite what was asked for.'} That would bring you ${crowns(payFor(o, best))}.${o.k ? ` You can take it to ${him(o.k)} yourself, or leave it here.` : ''}` : `${o.k ? cap(he(o.k)) : 'They'} can spend up to ${crowns(top9(o))}.${o.k && can ? size(o) ? ` You have ${CAST[o.k].f ? 'her' : 'his'} measurements.` : ` If you go and take ${CAST[o.k].f ? 'her' : 'his'} measurements first, you’ll need fewer pins.` : ''}`}`, el('i', 'rpic cl9', T.look(o.d, want(o))),
      best ? btn(o.k ? 'Leave it here' : 'Hand it over', () => pickOne(o, L, it => { const a = done(o, it); toast(`${name(o)} paid ${crowns(a.p)}.`, 'good', 5000); refill(); G.save(); book(back, mend); }, () => book(back, mend)), { pri: 1 }) : can ? btn('Draw it', () => { close(true); T.draw(T.cl().lg[o.d] || plain(o.d), () => book(back), o); }, { pri: 1 }) : el('span', 'note', 'You don’t have this pattern yet')); })) : open9() || !Mn.waiting().length ? P.empty('Somebody is going to need something sooner or later. Look again tomorrow.') : null; const fa = Fa.line(), st = stage9(back); return [...(mend ? M : []), fa ? el('p', 'note', fa) : null, (M.length || st) && A ? P.h4('To sew') : null, A, st ? P.h4(`Costumes for “${hook.play().n}”`) : null, st, ...(mend ? [] : M), q.od ? el('p', 'note', `You have finished ${q.od} ${q.od === 1 ? 'order' : 'orders'} so far.`) : null, el('div', 'acts', back ? btn('Back', () => { close(true); back(); }) : null, btn('Go to the cutting table', () => { close(true); T.plan(); }))]; }, { size: 'mid' });
}
