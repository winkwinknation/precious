// Cloth that you make yourself: the book of your own patterns and colours, and the loom, the printing table and the vat where the cloth is made.
// What a pattern looks like is in ownpat.js, the pages where you think one up in patroom.js, the work with the hands in craft_loom.js, craft_print.js and craft_vat.js.
// S.cl9.pw: the patterns by their number, dy: the colours, cq: how well the cloth on the shelf was made, by its key, mk9: how many lengths of each kind, hq9: the best of them
import { S, changed } from './state.js';
import { FAB, TONES, matKey, matName, homemade, metreCost, toneOf, tone9, rare, isCloth } from './cloth.js'; import { worn, sewn, sizeOf, PLACES } from './needle.js'; 
import { ownpat$OWN as OWN, ownpat$LIB as LIB, ownpat$TRY as TRY, ownpat$WEAVES as WEAVES, ownpat$YARN as YARN, ownpat$STAMPS as STAMPS, ownpat$entry as entry, ownpat$lines as lines, ownpat$sizeT as sizeT, ownpat$swatch as swatch, ownpat$put as putTex } from './core.js';
import { small9, GOOD9, mainC, mix, PIG } from './patroom.js';
    import { FIBRE } from './loomkit.js';
import * as Farm from './farm.js';
import * as P from './panels.js';
import { el, btn, toast, close, crowns, fmt } from './ui.js';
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

import { loop } from './audio.js';
import { spinner, fluff, EYE } from './loomkit.js';

import { ownpat$MIRROR as MIRROR } from './core.js';
import { areas, stitches, rim, of9, home, at as at$craft_stitch, inv, GRID, NONE, TW, LT, GOLD, SILVER } from './needle.js';
// ---- craft_stitch.js
const $craft_stitch = (() => {
// Embroidery: the cloth is stretched in a hoop, the drawing is on it in chalk, and the needle follows your hand.
// You stroke over a shape, and the threads lie the way your hand goes. Lines, knots and crosses: the needle goes from mark to mark while you follow them.
// Only the largest shapes go through your own hands. The other side of a mirrored drawing, and the small things, are then done in the same way.











const { cos, sin, hypot, floor, round, abs, atan2 } = Math, say = (t, m) => input.touch ? t : m, low = () => innerHeight < 520, HR = 3.0, canvas = w => { const c = document.createElement('canvas'); c.width = c.height = w; return c; };
const bright = c => { const q = new THREE.Color(c); return q.r * .3 + q.g * .6 + q.b * .1; }, css = (c, a) => `rgba(${c >> 16 & 255},${c >> 8 & 255},${c & 255},${a})`, dark = (c, k) => [16, 8, 0].reduce((s, h) => s | round((c >> h & 255) * k) << h, 0), metal = c => c === GOLD || c === SILVER;
let B = 4, CX = .5, CY = .5; // how large the drawing is in the hoop, and which point of it is in the middle: a small one comes closer
const NEED = .00100, MOST = 190, RATE = [13, 13, 19, 25], FULL = .92; // how much one stitch covers, how many of them go through your own hands, how many a second, and when a shape counts as covered

// One thread, from -.5 to .5 along x: thin where it goes into the cloth, and round on top
function strand(nu, nv) { const P = [], I = []; for (let i = 0; i <= nu; i++) { const t = i / nu, s = sin(PI * clamp(t, .03, .97)), r = .5 * s ** .4; for (let j = 0; j <= nv; j++) { const a = PI * (j / nv); P.push(t - .5, -.22 + .46 * s ** .8 + sin(a) * r * .8, cos(a) * r); } } const w = nv + 1; for (let i = 0; i < nu; i++) for (let j = 0; j < nv; j++) { const a = i * w + j; I.push(a, a + w, a + 1, a + 1, a + w, a + w + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(floor(nu / 2) * w + floor(nv / 2)) < 0) { for (let i = 0; i < I.length; i += 3) { const q = I[i]; I[i] = I[i + 1]; I[i + 1] = q; } g.setIndex(I); g.computeVertexNormals(); } return g; }

// o: { e: the drawing, m: the cloth, z: how large it is (mm), title, sub, lesson, steady 0 to 1, lv, heart: how well you do it by heart or 0, describe(res), onDone(res), onCancel(started) }. res: { q, bars, D }
class Hoop extends Macro {
  constructor(o) {
    super({ fov: 30 }); this.o = o; this.ease = 4; this.dofA = .9; this.st = clamp(o.steady || 0); this.ph = 'sew'; this.q = 0; this.tx = []; this.R = RNG(7 + floor(Math.random() * 1e6)); this.n = 0; this.in9 = this.out9 = 0; this.li = []; this.acc = 0; this.bob = 0; this.gx = new Float32Array(GRID * GRID); this.gy = new Float32Array(GRID * GRID); this.gn = new Float32Array(GRID * GRID);
    const br = this.br = bright(o.m.c); this.key.position.set(-10, 19, 5); this.key.intensity = lerp(3.3, 1.5, smooth(.15, .75, br)); this.key.distance = 90; this.key.angle = .8; this.key.shadow.camera.far = 60; this.rim.intensity = lerp(.9, .35, smooth(.15, .75, br)); const f = new THREE.DirectionalLight(0xdfe8f4, lerp(.5, .15, smooth(.15, .75, br))); f.position.set(6, 16, 12); this.scene.add(f);
    this.plan(); this.cloth(); this.ring(); this.skeins(); this.threads(); this.tool(); this.guide();
    ui.show(o.title, o.sub, ['Stitch', 'Look at it']); ui.step(0); this.view(1); this.btns(); this.tells(); this.hints();
  }
  backdrop() { const s = this.scene, T = this.table = new THREE.Group(); this.candles = []; s.add(T); const w = mat('oak', { vc: false, rep: [.11, .11], color: 0x8f7a5c }); for (let i = 0; i < 5; i++) { const b = rbox(58, 1.0, 5.55, .06, 2), P = b.attributes.position, V = b.attributes.uv; for (let k = 0; k < P.count; k++) V.setXY(k, P.getX(k) * .5 + i * 7.3, P.getZ(k) * .5 + i * 3.1); add(T, b, w, 0, -1.10, (i - 2) * 5.6); } const f = add(s, new THREE.PlaneGeometry(160, 120), std(0x0b0806, 1), 0, -16, 0, -PI / 2); f.receiveShadow = false; }
  enter() { super.enter(); const q = smooth(.15, .75, this.br); look.exposure = lerp(1.05, .80, q); look.bloom = lerp(.05, .012, q); }
  view(snap) { const a = this.camera.aspect || innerWidth / innerHeight, L = low(), w = 2 * HR + 2.2, h = L ? 2 * HR + .1 : 2 * HR + 1.9, d = Math.max(h / .536, w / (.536 * a)), x = L ? .1 : .25; this.cam([x, d * .985, d * .20 + (L ? .12 : .05)], [x, 0, L ? -.02 : 0], snap); }
  btns() { const p = this.part(), k = this.ph === 'end' ? 0 : p > .7 ? 2 : 1; if (this.bk === k) return; this.bk = k; if (!k) return ui.buttons([]); leave({ onCancel: () => this.o.onCancel(this.n > 0 && this.ph !== 'end') }, [...(k > 1 ? [{ label: 'That will do', fn: () => this.rest() }] : []), ...(this.o.heart ? [{ label: `By heart: ${round(this.o.heart * 100)}`, fn: () => this.skip(this.o.heart) }] : this.o.lesson || k > 1 ? [] : [{ label: 'Skip the rest', fn: () => this.skip() }])]); }
  hints() { const T = new Set(this.jobs.map(j => j.t)); ui.hint(T.has('a') ? `${say('Put your finger on', 'Press and go over')} the bright shapes${say(' and stroke over them', '')}. The threads lie the way your hand goes${T.size > 1 ? ', and lines and marks only have to be followed' : ''}.` : T.has('l') ? `${say('Put your finger on', 'Press and follow')} the bright line${say(' and follow it', '')}.` : `${say('Put your finger on', 'Press and go over')} the bright marks${say(' and go from one to the next', '')}.`); }

  // ---------- what there is to do ----------
  plan() {
    const e = this.e = { ...this.o.e, D: undefined }, L = this.L = areas(e), S = this.S = stitches(e), C = [], own = this.own = new Int16Array(N * N).fill(-1), seen = new Uint8Array(N * N), G = this.G = MIRROR[e.M || 0][1]; { let a = N, b = N, c = 0, d = 0; for (let p = 0; p < N * N; p++) if (L[p] >= 0) { const x = p % N, y = floor(p / N); a = Math.min(a, x); c = Math.max(c, x); b = Math.min(b, y); d = Math.max(d, y); } const h = clamp((Math.max(c - a, d - b) + 1) / N / 2, .1, .5); B = h < .5 ? Math.min(7, 2 / h * .98) : 4; if (B < 4.2) B = 4; CX = B > 4 ? (a + c + 1) / 2 / N : .5; CY = B > 4 ? (b + d + 1) / 2 / N : .5; this.B9 = [B, CX, CY]; }
    for (let p = 0; p < N * N; p++) { const i = L[p]; if (i < 0 || seen[p] || of9(e.L[i]) !== 0) continue; const Q = [p], A = []; seen[p] = 1; while (Q.length) { const k = Q.pop(), x = k % N; A.push(k); for (const n of [x ? k - 1 : -1, x < N - 1 ? k + 1 : -1, k - N, k + N]) if (n >= 0 && n < N * N && !seen[n] && L[n] === i) { seen[n] = 1; Q.push(n); } } if (A.length < 90) continue; let x = 0, y = 0; for (const k of A) { x += k % N; y += floor(k / N); } C.push({ t: 'a', i, A, need: A.length / N / N / NEED, x: x / A.length / N, y: y / A.length / N }); }
    // lines, knots and crosses: the stitches one after the other, cut where the next one is somewhere else
    const U = new Map(); for (let k = 0; k < S.length; k += 7) { const i = S[k + 5], s = of9(e.L[i]); if (!s) continue; const z = s === 2 ? 4 : s === 5 ? 2 : 1; let u = U.get(i); if (!u) U.set(i, u = []); const l = u.at(-1); if (l && l.k.length < z) l.k.push(k); else u.push({ k: [k] }); }
    for (const [i, u] of U) { const s = of9(e.L[i]); for (const q of u) { q.x = q.y = 0; for (const k of q.k) { q.x += (S[k] + S[k + 2]) / 2 / q.k.length; q.y += (S[k + 1] + S[k + 3]) / 2 / q.k.length; } } let run = null; for (const q of u) { const l = run?.u.at(-1); if (!l || s < 4 && hypot(q.x - l.x, q.y - l.y) > .07) C.push(run = { t: s < 4 ? 'l' : 'k', i, u: [] }); run.u.push(q); } }
    for (const c of C) if (c.u) { c.need = c.u.length * .8; c.x = c.u.reduce((a, q) => a + q.x, 0) / c.u.length; c.y = c.u.reduce((a, q) => a + q.y, 0) / c.u.length; }
    const J = this.jobs = [], most = this.o.lesson ? 150 : MOST; let sum = 0; for (const c of C.sort((a, b) => b.need - a.need)) { if (J.length >= 9 || J.length && sum + c.need * .6 > most) continue; if (G.some((g, h) => { if (!h) return false; const [x, y] = at$craft_stitch(g, c.x, c.y); return J.some(j => j.i === c.i && hypot(j.x - x, j.y - y) < .03 && hypot(j.x - c.x, j.y - c.y) > .03); })) continue; J.push(c); sum += c.need; }
    this.pack = Math.max(1, Math.ceil(sum / (most * 1.25))); J.forEach((j, k) => { j.got = 0; if (j.t === 'a') for (const p of j.A) own[p] = k; }); this.cov = new Uint8Array(N * N); this.thin = new Uint8Array(N * N); this.gap = [];
  }
  job(x, y) { return x < 0 || y < 0 || x >= 1 || y >= 1 ? -1 : this.own[floor(y * N) * N + floor(x * N)]; }
  part() { let a = 0, b = 0; for (const j of this.jobs) { a += j.need; b += j.need * Math.min(1, j.fin ? 1 : this.cover(j) / FULL); } return a ? b / a : 1; }
  cover(j) { return j.t === 'a' ? j.got / j.A.length : j.got / j.u.length; }

  // ---------- what you see ----------
  cloth() {
    const m = this.o.m, mm = this.o.z / B, g = new THREE.CircleGeometry(HR + .12, 96); g.rotateX(-PI / 2); const Q = g.attributes.position; weave(g, m, { uv: i => [Q.getX(i) * mm, -Q.getZ(i) * mm] }); const o = new THREE.Mesh(g, clothMat()); o.receiveShadow = true; this.scene.add(o);
    const nu = 180, nv = 26, V = [], U = [], I = [], H9 = this.H9 = (a, r) => { const t = (r - HR - .30) / 7.2, k = smooth(0, .22, t), f = sin(a * 13 + 2 * sin(a * 3)) * .5 + .5; return lerp(-.05, -.50, k) + .30 * k * f * (1 - .55 * t) + .05 * k * (1 + noise3(cos(a) * r * .5, sin(a) * r * .5, 3)); }; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = i / nu * PI * 2, t = j / nv, r = HR + .30 + 7.2 * t; V.push(cos(a) * r, H9(a, r), sin(a) * r); U.push(cos(a) * (HR + (r - HR) * 1.08) * mm, -sin(a) * (HR + (r - HR) * 1.08) * mm); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + nu + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } const h = new THREE.BufferGeometry(); h.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); h.setIndex(I); h.computeVertexNormals(); weave(h, m, { uv: i => [U[i * 2], U[i * 2 + 1]] }); const d = new THREE.Mesh(h, clothMat()); d.castShadow = d.receiveShadow = true; this.scene.add(d);
  }
  ring() {
    const prof = (r0, r1, y0, y1) => { const c = .05, L = [[r0 + c, y0], [r1 - c, y0], [r1, y0 + c], [r1, y1 - c], [r1 - c, y1], [r0 + c, y1], [r0, y1 - c], [r0, y0 + c], [r0 + c, y0]]; return new THREE.LatheGeometry(L.map(p => new THREE.Vector2(...p)), 120); }, w = mat('oak', { vc: false, rep: [22, .5], color: 0xd0a878 }), w2 = mat('oak', { vc: false, rep: [22, .5], color: 0xb98d5c }); add(this.scene, prof(HR + .02, HR + .17, -.30, .17), w, 0, 0, 0); add(this.scene, prof(HR + .20, HR + .42, -.34, .13), w2, 0, 0, 0);
    const z = -HR - .58; for (const s of [-1, 1]) add(this.scene, rbox(.20, .36, .42, .04), w2, s * .20, -.08, z); add(this.scene, cyl(.055, .055, .95, 14), M.brass(), .10, -.06, z, 0, 0, PI / 2); add(this.scene, cyl(.17, .17, .12, 20), M.brass(), .62, -.06, z, 0, 0, PI / 2); add(this.scene, rbox(.05, .34, .16, .02), M.brass(), .72, -.06, z);
  }
  skeins() { const H = (x, z, w) => { let h = -9; for (const [u, v] of [[0, 0], [w, 0], [-w, 0], [0, w], [0, -w]]) h = Math.max(h, this.H9(atan2(z + v, x + u), hypot(x + u, z + v))); return h; }; // the thread that is used, wound up and lying next to the hoop
    const C = [...new Set(this.e.L.filter(q => q[1] >= 0).map(q => q[1]))].slice(0, 6); C.forEach((c, k) => { const g = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: c, roughness: metal(c) ? .3 : .5, metalness: metal(c) ? .9 : 0 }); for (let i = 0; i < 9; i++) { const t = new THREE.TorusGeometry(.34 + .03 * sin(i * 2.1), .035, 7, 30); t.scale(.62, 1, 1); t.rotateX(-PI / 2); t.rotateY((i - 4) * .035); t.translate((i % 3 - 1) * .07, .04 + floor(i / 3) * .055, 0); add(g, t, m, 0, 0, 0); } const b = cyl(.17, .17, .17, 16); b.rotateX(PI / 2); add(g, b, std(0xe8dcc4, .9), 0, .09, 0); const X = HR + 1.55 + (k % 2) * .95, Z = (low() ? -1.05 : -2.1) + floor(k / 2) * 1.5; g.position.set(X, H(X, Z, .34), Z); g.rotation.y = -.5 + k * .37; this.scene.add(g); });
    const p = new THREE.SphereGeometry(.62, 30, 16, 0, PI * 2, 0, PI / 2), P = p.attributes.position; p.scale(1, .72, 1); weave(p, { f: 'velvet', c: 0x641c22 }, { uv: i => [P.getX(i) * 30, P.getZ(i) * 30] }); const y0 = H(-HR - 1.9, -1.7, .4) - .05; add(this.scene, p, clothMat(), -HR - 1.9, y0, -1.7); const st = new THREE.MeshStandardMaterial({ color: 0xc9ccd0, roughness: .25, metalness: .95 }); for (let i = 0; i < 7; i++) { const a = i * 2.4, r = .1 + .055 * i, q = cyl(.012, .012, .5, 6), G = new THREE.Group(); add(G, q, st, 0, .25, 0); add(G, new THREE.SphereGeometry(.045, 10, 8), std([0xf1ece0, 0x27365c, 0xc79a3a][i % 3], .4), 0, .5, 0); G.position.set(-HR - 1.9 + cos(a) * r, y0 + .68 * .62 * Math.sqrt(1 - r * r / .4), -1.7 + sin(a) * r); G.rotation.set(sin(a) * .5, 0, -cos(a) * .5); this.scene.add(G); }
  }
  threads() {
    const l = light(), cap = this.cap = l ? 2600 : 3600, g = strand(l ? 4 : 6, l ? 3 : 5), mk = (geo, n, o) => { const m = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial(o), n); m.count = 0; m.castShadow = !l; m.receiveShadow = true; m.frustumCulled = false; m.setColorAt(0, new THREE.Color(1, 1, 1)); this.scene.add(m); return m; }; const k = new THREE.SphereGeometry(1, l ? 9 : 14, l ? 6 : 9); k.scale(1, .72, 1);
    this.T = { silk: mk(g, cap, { roughness: .40 }), gold: mk(g, this.e.L.some(q => metal(q[1])) ? cap : 1, { roughness: .28, metalness: .92 }), knot: mk(k, 420, { roughness: .45 }) }; this.m4 = new THREE.Matrix4(); this.c3 = new THREE.Color();
  }
  // One stitch from a to b (0 to 1 across the drawing), w thick, of step i. k: a knot
  lay(x0, y0, x1, y1, w, i, k) {
    const c = this.e.L[i][1], T = k ? this.T.knot : metal(c) ? this.T.gold : this.T.silk, n = T.count; if (n >= T.instanceMatrix.count) return; const X = ((x0 + x1) / 2 - CX) * B, Z = ((y0 + y1) / 2 - CY) * B, v = .9 + .2 * this.R();
    if (k) { const r = w * B * 1.12; this.m4.fromArray([r, 0, 0, 0, 0, r, 0, 0, 0, 0, r, 0, X, .05 + r * .4, Z, 1]); } else { const dx = (x1 - x0) * B, dz = (y1 - y0) * B, l = hypot(dx, dz) || .01, t = w * B * 1.12, u = dx / l, s = dz / l; this.m4.fromArray([dx * 1.06, 0, dz * 1.06, 0, 0, t, 0, 0, -s * t, 0, u * t, 0, X, .045 + (n % 97) * .00012, Z, 1]); }
    T.setMatrixAt(n, this.m4); this.c3.set(c).multiplyScalar(v); T.setColorAt(n, this.c3); T.count = n + 1; T.instanceMatrix.needsUpdate = T.instanceColor.needsUpdate = true;
    if (!k) { const S = this.cs, y = this.y; y.strokeStyle = css(dark(c, .55), .92); y.lineWidth = w * S * 1.5; y.lineCap = 'round'; y.beginPath(); y.moveTo(x0 * S, y0 * S); y.lineTo(x1 * S, y1 * S); y.stroke(); this.wet = 1; }
  }
  tool() {
    const g = this.nd = new THREE.Group(), st = new THREE.MeshStandardMaterial({ color: 0xd4d8de, roughness: .2, metalness: .95 }), n = new THREE.LatheGeometry([[0, 0], [.012, .10], [.026, .36], [.030, 1.35], [.022, 1.62], [0, 1.66]].map(p => new THREE.Vector2(...p)), 10); add(g, n, st, 0, 0, 0); const t = new THREE.Group(); t.add(g); g.rotation.set(.62, 0, -.50); this.tip = t; this.scene.add(t); this.eye = V3(0, 1.5, 0);
    const K = this.K9 = 18, P = new Float32Array(K * 2 * 3), I = []; for (let i = 0; i < K - 1; i++) I.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.BufferAttribute(P, 3)); const U = new Float32Array(K * 6); for (let i = 0; i < K * 2; i++) U[i * 3 + 1] = 1; q.setAttribute('normal', new THREE.BufferAttribute(U, 3)); q.setIndex(I); this.yarn = new THREE.Mesh(q, new THREE.MeshStandardMaterial({ roughness: .5, side: THREE.DoubleSide })); this.yarn.frustumCulled = false; this.yarn.castShadow = true; this.scene.add(this.yarn); this.p = V3(1.6, 0, 1.4); this.h = .5; this.from = V3(0, .06, 0); this.dir = [1, 0];
  }
  guide() { // the drawing in chalk, with the shapes that you do yourself brighter than the others
    const S = this.cs = light() ? 512 : 1024, c = canvas(S), y = this.y = c.getContext('2d'), a = canvas(N), x = a.getContext('2d'), D = x.createImageData(N, N), pale = this.br > .22, L = this.L, chalk = pale ? '30,52,110' : '255,250,240'; for (let p = 0; p < N * N; p++) { const i = L[p]; if (i < 0) continue; const c9 = this.e.L[i][1], mine = this.own[p] >= 0; D.data.set([c9 >> 16 & 255, c9 >> 8 & 255, c9 & 255, mine ? 120 : of9(this.e.L[i]) ? 0 : 34], p * 4); } x.putImageData(D, 0, 0); y.imageSmoothingQuality = 'high'; y.drawImage(a, 0, 0, S, S); y.lineJoin = y.lineCap = 'round';
    const done = new Set(this.jobs.filter(j => j.t === 'a').map(j => j.i)); for (const i of new Set(L)) { if (i < 0 || of9(this.e.L[i])) continue; for (const P of rim(L, i)) { const k = done.has(i) && P.some(p => { const q = [floor(p[0] * N), floor(p[1] * N)]; return [[0, 0], [-1, 0], [0, -1], [-1, -1]].some(([u, v]) => this.own[(q[1] + v) * N + q[0] + u] >= 0); }); y.strokeStyle = `rgba(${chalk},${k ? .95 : .34})`; y.lineWidth = S * (k ? .0052 : .0034); y.beginPath(); P.forEach((p, n) => n ? y.lineTo(p[0] * S, p[1] * S) : y.moveTo(p[0] * S, p[1] * S)); y.stroke(); } }
    const mark = new Set(this.jobs.flatMap(j => j.u || [])), all = new Map(); for (let k = 0; k < this.S.length; k += 7) if (of9(this.e.L[this.S[k + 5]])) all.set(k, 0); for (const q of mark) for (const k of q.k) all.set(k, 1); for (const [k, on] of all) { const q = this.S.subarray(k, k + 7); y.strokeStyle = y.fillStyle = `rgba(${chalk},${on ? .95 : .34})`; y.lineWidth = S * (on ? .0055 : .0035); y.beginPath(); if (q[6]) { y.arc(q[0] * S, q[1] * S, S * .006, 0, 7); y.fill(); } else { y.moveTo(q[0] * S, q[1] * S); y.lineTo(q[2] * S, q[3] * S); y.stroke(); } }
    const t = this.map = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; this.tx.push(t); const g = new THREE.PlaneGeometry(B, B); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: .92, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })); m.position.set((.5 - CX) * B, .022, (.5 - CY) * B); m.receiveShadow = true; this.scene.add(m);
  }

  // ---------- what you do ----------
  tol() { return .010 + .020 * this.st + (input.touch ? .008 : 0); }
  mark(k, x0, y0, x1, y1, w) { const j = this.jobs[k], r = w * N * .88, l = hypot(x1 - x0, y1 - y0) * N, n = Math.ceil(l) + 1, R = Math.ceil(r); for (let s = 0; s <= n; s++) { const X = (x0 + (x1 - x0) * s / n) * N, Y = (y0 + (y1 - y0) * s / n) * N; for (let v = -R; v <= R; v++) for (let u = -R; u <= R; u++) { const a = floor(X + u), b = floor(Y + v); if (a < 0 || b < 0 || a >= N || b >= N || (a + .5 - X) ** 2 + (b + .5 - Y) ** 2 > r * r) continue; const p = b * N + a; if (this.own[p] !== k) continue; if (!this.cov[p]) { this.cov[p] = 1; j.got++; } if ((a + .5 - X) ** 2 + (b + .5 - Y) ** 2 < r * r * .36) this.thin[p] = 1; } } }
  cell(x, y) { return clamp(floor(y * GRID), 0, GRID - 1) * GRID + clamp(floor(x * GRID), 0, GRID - 1); }
  // The needle goes in at x, y while the hand moves along u, v
  prick(x, y, u, v) {
    const R = this.R; let k = this.job(x, y); if (k < 0) { const t = this.tol(); for (const [a, b] of [[t, 0], [-t, 0], [0, t], [0, -t]]) if ((k = this.job(x + a, y + b)) >= 0) break; }
    if (k >= 0) {
      const j = this.jobs[k]; this.in9++; this.col = this.e.L[j.i][1]; if (j.fin) return 0; const c0 = this.cell(x, y), n0 = this.gn[c0]; if (n0 > 2) { const a = atan2(this.gy[c0], this.gx[c0]) / 2, s = (cos(a) * u + sin(a) * v) < 0 ? -1 : 1, q = .25 + .5 * this.st; u = lerp(u, cos(a) * s, q); v = lerp(v, sin(a) * s, q); const l = hypot(u, v) || 1; u /= l; v /= l; }
      let made = 0; for (let b = 0; b < this.pack; b++) { let X = x, Y = y, ok = 0; for (let t = 0; t < 7; t++) { const d = (R() - .5) * (.044 + .020 * this.pack), e = (R() - .5) * .05, a = x - v * d + u * e, c = y + u * d + v * e; if (this.job(a, c) !== k) continue; X = a; Y = c; ok = 1; if (!this.cov[floor(c * N) * N + floor(a * N)]) { ok = 2; break; } } if (!ok || ok < 2 && R() < .7) continue; const m = LT * (.36 + .22 * R()), P = []; for (const g of [-1, 1]) { let l = 0; while (l < m && this.job(X + u * g * (l + .004), Y + v * g * (l + .004)) === k) l += .004; P.push(X + u * g * l, Y + v * g * l); } if (hypot(P[2] - P[0], P[3] - P[1]) < .012) continue; this.lay(...P, TW * 1.3, j.i, 0); this.mark(k, ...P, TW * 1.3); const c9 = this.cell(X, Y), a2 = 2 * atan2(v, u); this.gx[c9] += cos(a2); this.gy[c9] += sin(a2); this.gn[c9]++; this.to9 = [P[2], P[3]]; made++; }
      if (j.got / j.A.length >= FULL) this.close(j, k); return made;
    }
    let best = null, bd = .052 + .01 * this.st, jo = null; for (const j of this.jobs) { if (!j.u) continue; for (const q of j.u) { const d = hypot(q.x - x, q.y - y); if (d < bd + (q.made ? -.012 : 0)) { bd = d + (q.made ? .012 : 0); best = q; jo = j; } } }
    if (best) { this.in9++; this.col = this.e.L[jo.i][1]; if (jo.t === 'l') { let d = bd; for (const t of best.k) { const ax = this.S[t], ay = this.S[t + 1], ex = this.S[t + 2] - ax, ey = this.S[t + 3] - ay, s = clamp(((x - ax) * ex + (y - ay) * ey) / (ex * ex + ey * ey || 1)); d = Math.min(d, hypot(x - ax - ex * s, y - ay - ey * s)); } this.li.push(clamp(1 - (d - .007 - .01 * this.st) / .038)); } if (best.made) return 0; best.made = 1; jo.got++; const S = this.S; for (const t of best.k) this.lay(S[t], S[t + 1], S[t + 2], S[t + 3], S[t + 4], S[t + 5], S[t + 6]); this.to9 = [best.x, best.y]; if (jo.t === 'k') sfx('tick'); if (jo.got / jo.u.length >= .95) this.close(jo); return 1; }
    const p = floor(y * N) * N + floor(x * N); if (x < 0 || y < 0 || x >= 1 || y >= 1 || this.L[p] >= 0) return 0; if (this.in9 + this.n < 1) return 0; this.out9++; if (this.out9 === 3 && !this.told) { this.told = 1; ui.flash('Outside the line', 'bad'); } return 0;
  }
  // A shape is covered: the last gaps close by themselves
  close(j, k) {
    if (j.fin) return; j.fin = 1; if (j.t === 'a') { const A = j.A.slice(), e = new Uint8Array(N * N); for (let t = A.length - 1; t > 0; t--) { const r = floor(this.R() * (t + 1)); [A[t], A[r]] = [A[r], A[t]]; } for (const p of A) if (!this.thin[p] && !e[p]) { this.gap.push([p, k, j.i]); for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) e[p + v * N + u] = 1; } } else for (const q of j.u) if (!q.made) { q.made = 1; for (const t of q.k) this.lay(...this.S.subarray(t, t + 7)); }
    sfx('snip'); const n = this.jobs.filter(q => !q.fin).length; if (n) { if (this.jobs.length - n < 4) ui.flash(n === 1 ? 'One more' : 'Good', 'good'); } else this.rest();
  }
  // one of the gaps, in the way its neighbours lie
  patch([p, k, i]) {
    if (this.thin[p]) return 0; const x = (p % N + .5) / N, y = (floor(p / N) + .5) / N, c = this.cell(x, y), a = (this.gn[c] ? atan2(this.gy[c], this.gx[c]) / 2 : atan2(this.dir[1], this.dir[0])) + (this.R() - .5) * .10, u = cos(a), v = sin(a), P = []; for (const g of [-1, 1]) { let l = 0; const m = LT * (.34 + .2 * this.R()); while (l < m && this.job(x + u * g * (l + .004), y + v * g * (l + .004)) === k) l += .004; P.push(x + u * g * l, y + v * g * l); }
    this.thin[p] = 1; if (hypot(P[2] - P[0], P[3] - P[1]) < .008) return 0; this.lay(...P, TW * 1.3, i, 0); this.mark(k, ...P, TW * 1.3); return 1;
  }
  tells() { const p = this.part(); ui.gauge('a', { label: 'Stitched', v: p, text: `${round(p * 100)}%` }); const E = this.even(); if (E !== null) ui.gauge('b', { label: 'Evenness', v: E, zone: [.8, 1], text: '' }); }
  // How much neighbouring threads run the same way: 1 is all of them. null: there is nothing yet that could
  even() { let a = 0, n = 0; for (let i = 0; i < GRID * GRID; i++) if (this.gn[i] > 1) { a += hypot(this.gx[i], this.gy[i]); n += this.gn[i]; } return n < 6 ? null : clamp((a / n - .35) / .60); }
  update(dt) { dt = Math.min(dt, .05); if (!this.dead) this.run(dt); this.base(dt); }
  run(dt) {
    this.q += dt; if (this.ph !== 'end') this.view(); else look.exposure = damp(look.exposure, this.dim, 1.6, dt); const h = this.hitPlane(.05), p = this.p, touch = input.touch, on = this.ph === 'sew' && input.down && h && !this.block9;
    if (input.press) this.block9 = this.ph !== 'sew' || this.q < .15; if (!input.down) this.block9 = 0;
    if (this.ph === 'sew') {
      if (h && (!touch || input.down)) { const z = h.z - (touch ? .58 : 0), k = touch ? 26 : 40; if (touch && !this.was) { p.x = h.x; p.z = z; } p.x = damp(p.x, h.x, k, dt); p.z = damp(p.z, z, k, dt); } const x = p.x / B + CX, y = p.z / B + CY; this.h = damp(this.h, on ? 0 : touch ? .9 : .28, 18, dt);
      if (on) { if (!this.was) { this.lx = x; this.ly = y; this.sx = x; this.sy = y; } const dx = x - this.lx, dy = y - this.ly, l = hypot(dx, dy); if (l > .0035) { let u = dx / l, v = dy / l; const d = this.dir; if (d[0] * u + d[1] * v < 0) { d[0] = -d[0]; d[1] = -d[1]; } const k = clamp(l / .05, .12, .6); d[0] = lerp(d[0], u, k); d[1] = lerp(d[1], v, k); const m = hypot(...d) || 1; d[0] /= m; d[1] /= m; this.go = .12; this.lx = x; this.ly = y; }
        this.go = (this.go || 0) - dt; if (this.go > 0) { this.acc += dt * RATE[clamp(this.o.lv || 1, 1, 3)] * (this.o.lesson ? 1.15 : 1); const n = Math.min(3, floor(this.acc)); this.acc -= n; for (let i = 1; i <= n && this.ph === 'sew'; i++) { const t = i / n; if (this.prick(lerp(this.sx, x, t), lerp(this.sy, y, t), ...this.dir)) { this.n++; this.bob = 1; if (this.t9 === undefined || this.q - this.t9 > .10) { this.t9 = this.q; sfx('stitch'); } } } if (n) { this.sx = x; this.sy = y; this.tells(); this.btns(); } if (this.n > 24 && !this.quiet) { this.quiet = 1; ui.hint(''); } } } this.was = on;
    } else if (this.ph === 'rest') {
      const A = this.more, n = Math.min(A.length, Math.ceil(A.length * clamp(this.q / 1.5))); while (this.mi < n) { const q = A[this.mi++]; this.lay(...q); if (this.mi === n) { p.x = damp(p.x, (q[0] - CX) * B, 20, dt); p.z = damp(p.z, (q[1] - CY) * B, 20, dt); this.to9 = [q[2], q[3]]; } } this.bob = 1; if (this.q - (this.t9 || 0) > .09) { this.t9 = this.q; sfx('stitch'); } if (this.q > 1.6) this.end();
    }
    if (this.gap.length) { let n = 7; while (n > 0 && this.gap.length) n -= this.patch(this.gap.pop()) ? 1 : .05; }
    this.bob = Math.max(0, this.bob - dt * 9); this.thread(dt); if (this.wet) { this.wet = 0; this.map.needsUpdate = true; }
  }
  thread() {
    const p = this.p, T = this.tip, y = .05 + this.h * .8 + .30 * sin(this.bob * PI) * (1 - this.h); T.position.set(p.x, y - .10 * (1 - this.h), p.z); T.updateMatrixWorld(true); const a = this.eye.clone().applyMatrix4(this.nd.matrixWorld), f = this.from; if (this.to9) { f.x = damp(f.x, (this.to9[0] - CX) * B, 30, .016); f.z = damp(f.z, (this.to9[1] - CY) * B, 30, .016); } this.yarn.visible = T.visible && !!this.to9; if (this.col !== undefined) { this.yarn.material.color.set(this.col); this.yarn.material.metalness = metal(this.col) ? .9 : 0; }
    const A = this.yarn.geometry.attributes.position, K = this.K9, dx = a.x - f.x, dz = a.z - f.z, l = hypot(dx, dz) || 1, w = .019; for (let i = 0; i < K; i++) { const t = i / (K - 1), b = sin(t * PI), x = f.x + dx * t + b * .55, z = f.z + dz * t + b * .50, h = lerp(.07, a.y, t * t) + b * .05, nx = -dz / l, nz = dx / l; A.setXYZ(i * 2, x - nx * w, h, z - nz * w); A.setXYZ(i * 2 + 1, x + nx * w, h, z + nz * w); } A.needsUpdate = true;
  }

  // ---------- the end ----------
  // Which way the threads lie, one letter for every place of the grid (needle.js). The mirrored sides get what your hand did, mirrored as well
  lie() {
    const X = new Float32Array(this.gx), Y = new Float32Array(this.gy), have = new Uint8Array(GRID * GRID); let any = 0; for (let i = 0; i < GRID * GRID; i++) if (this.gn[i] > 0) { have[i] = 1; any++; } if (!any) return null; for (let t = 0; t < 2; t++) { const H = have.slice(); for (let i = 0; i < GRID * GRID; i++) { if (H[i]) continue; let a = 0, b = 0, n = 0; for (const [u, v] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const x = i % GRID + u, y = floor(i / GRID) + v, k = y * GRID + x; if (x < 0 || y < 0 || x >= GRID || y >= GRID || !H[k]) continue; const l = hypot(X[k], Y[k]) || 1; a += X[k] / l; b += Y[k] / l; n++; } if (n) { X[i] = a; Y[i] = b; have[i] = 1; } } }
    const own = this.own, L = this.L, I = this.G.map(inv), twin = (i, x, y) => { for (let h = 0; h < I.length; h++) { const [u, v] = at$craft_stitch(I[h], x, y); for (let g = 0; g < I.length; g++) { const [a, b] = at$craft_stitch(this.G[g], u, v); if (a < 0 || b < 0 || a >= 1 || b >= 1) continue; const p = floor(b * N) * N + floor(a * N), k = this.cell(a, b); if (own[p] < 0 || L[p] !== i || !have[k]) continue; const t = atan2(Y[k], X[k]) / 2, c = cos(t), s = sin(t), J = I[g], M9 = this.G[h], c1 = J[0] * c + J[2] * s, s1 = J[1] * c + J[3] * s; return atan2(M9[1] * c1 + M9[3] * s1, M9[0] * c1 + M9[2] * s1); } } return null; };
    let D = ''; for (let k = 0; k < GRID * GRID; k++) { const C = new Map(), gx = k % GRID, gy = floor(k / GRID); for (let v = 1; v < 10; v += 2) for (let u = 1; u < 10; u += 2) { const p = floor((gy + v / 10) / GRID * N) * N + floor((gx + u / 10) / GRID * N), i = L[p]; if (i >= 0 && of9(this.e.L[i]) === 0) C.set(i, (C.get(i) || 0) + 1); } let a = null; const top = [...C].sort((p, q) => q[1] - p[1])[0]; if (top) { const x = (gx + .5) / GRID, y = (gy + .5) / GRID; a = have[k] && this.gn[k] ? atan2(Y[k], X[k]) / 2 : twin(top[0], x, y); if (a === null && have[k]) a = atan2(Y[k], X[k]) / 2; } D += a === null ? NONE : String.fromCharCode(97 + ((round(a / PI * 16) % 16) + 16) % 16); } return D;
  }
  rest() {
    if (this.ph !== 'sew') return; this.ph = 'rest'; this.q = 0; for (const j of this.jobs) if (j.t === 'a' && !j.fin && j.got / j.A.length > .6) { j.fin = 1; const k = this.jobs.indexOf(j); for (const p of j.A) if (!this.thin[p] && this.R() < .3) this.gap.push([p, k, j.i]); } this.t9 = 0; this.bk = -1; ui.buttons([]); ui.hint(''); this.scores(); this.D = this.lie(); const S = stitches({ ...this.o.e, D: this.D || undefined }), A = this.more = [], mine = new Set(this.jobs.flatMap(j => (j.u || []).filter(q => q.made).flatMap(q => q.k))), ok = new Set(); for (const k of mine) ok.add([...this.S.subarray(k, k + 2)].map(v => round(v * 400)).join()); this.mi = 0;
    for (let k = 0; k < S.length; k += 7) { const x = (S[k] + S[k + 2]) / 2, y = (S[k + 1] + S[k + 3]) / 2; if (of9(this.e.L[S[k + 5]]) === 0) { const j = this.job(x, y); if (j >= 0 && this.jobs[j].fin) continue; } else if (ok.has([S[k], S[k + 1]].map(v => round(v * 400)).join())) continue; A.push([...S.subarray(k, k + 7)]); }
  }
  scores() {
    if (this.res) return; const up = v => lerp(v, 1, this.st * .4), cv = up(clamp(this.part() ** 1.5)), lt = this.in9 + this.out9, sat = lt ? clamp(1 - 1.5 * Math.max(0, this.out9 / lt - .02)) : 1, ln = this.li.length ? this.li.reduce((a, b) => a + b, 0) / this.li.length : null, on = up(ln === null ? sat : sat * .4 + ln * .6), E = this.even(), B9 = [['Covered', cv], ['On the line', on], ...(E === null ? [] : [['Evenness', up(E)]])]; this.res = { q: clamp(E === null ? .5 * cv + .5 * on - .02 : .34 * cv + .34 * on + .32 * up(E) - .01), bars: B9 };
  }
  skip(q) { if (this.ph !== 'sew') return; const p = this.part(); this.scores(); const v = q || .5; this.res.bars = this.res.bars.length < 3 ? [...this.res.bars, ['Evenness', v]] : this.res.bars; this.res.bars = this.res.bars.map(([n, b]) => [n, q ? q : lerp(v, b, p)]); this.res.q = q || lerp(v, this.res.q, p); this.byheart = q; this.rest(); }
  end() {
    if (this.ph === 'end') return; this.ph = 'end'; stopLoops(); ui.clear(); ui.hint(''); ui.step(2); ui.buttons([]); this.tip.visible = this.yarn.visible = false; this.res.D = this.D; sfx('good'); this.ease = 2.2; this.cam([-.9, 10.3, 10.9], [-.1, 0, 2.55]); this.dim = look.exposure * lerp(.95, .74, smooth(.15, .75, this.br));
    this.wait = setTimeout(() => { if (this.dead) return; const r = this.o.describe?.(this.res) || { name: this.o.title, grade: String(round(this.res.q * 100)), bars: this.res.bars }; sfx('done'); ui.reveal({ ...r, buttons: [{ label: 'Go on', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(this.res) }] }); }, 1300);
  }
  auto() { if (this.ph !== 'sew') return; this.n = 1; this.res = { q: .94, bars: [['Covered', .95], ['On the line', .94], ['Evenness', .93]] }; this.rest(); }
  dispose() { this.dead = 1; clearTimeout(this.wait); for (const t of this.tx) t.dispose(); super.dispose(); }
}
void abs; void home;
return { Hoop };
})();
const { Hoop } = $craft_stitch;
// ---- craft_spin.js
const $craft_spin = (() => {
// Spinning. You hold the wool in your hand and pull it away from the wheel, and the thread is made behind it. How thick it gets depends on how fast you pull:
// too slow and it gets lumps, too fast and it breaks. When the wheel runs faster, you have to pull faster too. Let go, and the thread winds itself onto the bobbin.









const say = (t, m) => input.touch ? t : m, low = () => innerHeight < 520, K = 20, A = V3(5.5, .9, -1.3), D = V3(-.895, -.115, .43).normalize(), U0 = 1.35, U1 = 10.3, V0 = 5.4, STEP = .12, hash = n => { const s = Math.sin(n * 127.1) * 43758.5453; return s - Math.floor(s); };
// w: how wide the good speed is, br: how much it can take, v: how fast it wants to be pulled, sq and rough: what it looks like in your hand
const KIND = { wool: { w: 1.08, br: 1.15, v: 1, sq: [1.28, .80, .86], rough: .13, curl: 1 }, linen: { w: 1, br: 1.05, v: 1.10, sq: [1.75, .56, .62], rough: .08, curl: 0 }, cotton: { w: .94, br: .92, v: .90, sq: [1.08, .88, .92], rough: .18, curl: 1.7 }, silk: { w: .88, br: 1, v: 1.15, sq: [1.65, .56, .62], rough: .06, curl: 0 } };
// Hairs, drawn from the deepest to the topmost: how bright one is says how far out it lies. curl 0: long and straight, 1: wool, more: cotton
function strands(curl) {
  const o = document.createElement('canvas'), W = o.width = 512, H = o.height = 256, x = o.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); x.lineCap = 'round'; const n = light() ? 1500 : 3400; for (let i = 0; i < n; i++) { const g = Math.round(28 + 227 * i / n), a = curl ? hash(i * 3) * TAU : PI / 2 + (hash(i * 3) - .5) * .5, l = curl ? 15 + 24 * hash(i * 5) / curl : 50 + 70 * hash(i * 5), b = curl ? (hash(i * 7) - .5) * 3.4 * curl : (hash(i * 7) - .5) * .5, X = hash(i * 11) * W, Y = hash(i * 13) * H; x.strokeStyle = `rgb(${g},${g},${g})`; x.lineWidth = .9 + .9 * hash(i * 17); for (const s of X < 130 ? [0, W] : X > W - 130 ? [0, -W] : [0]) { x.beginPath(); x.moveTo(X + s, Y); x.quadraticCurveTo(X + s + Math.cos(a) * l, Y + Math.sin(a) * l, X + s + Math.cos(a) * l + Math.cos(a + b) * l, Y + Math.sin(a) * l + Math.sin(a + b) * l); x.stroke(); } }
  const t = new THREE.CanvasTexture(o); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
// A ball of wool: it is wound in every direction
function ball() { const o = document.createElement('canvas'), W = o.width = o.height = 256, x = o.getContext('2d'); x.fillStyle = '#8c8c8c'; x.fillRect(0, 0, W, W); for (let i = 0; i < 46; i++) { x.save(); x.translate(hash(i * 3) * W, hash(i * 7) * W); x.rotate((hash(i * 11) - .5) * 2.6); for (let k = -5; k <= 5; k++) { x.strokeStyle = '#3c3c3c'; x.lineWidth = 7; x.beginPath(); x.moveTo(-95, k * 6.5); x.quadraticCurveTo(0, k * 6.5 - 16, 95, k * 6.5); x.stroke(); x.strokeStyle = k & 1 ? '#f4f4f4' : '#cfcfcf'; x.lineWidth = 4.4; x.stroke(); } x.restore(); } const t = new THREE.CanvasTexture(o); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; return t; }

// o: { f: what is being spun, title, sub, lesson, steady 0 to 1, lv, describe(res), onDone(res), onCancel(started) }. res: { q, bars }
class Spin extends Macro {
  constructor(o) {
    super({ fov: 30 }); this.o = o; this.ease = 3.2; this.dofA = .9; this.st = clamp(o.steady || 0); this.F = KIND[o.f] || KIND.wool; this.ph = 'rest'; this.q = 0; this.u = this.ut = U0; this.v = 0; this.T = []; this.made = 0; this.need = o.lesson ? 34 : 50; this.pulls = 0; this.broke = 0; this.wa = .6; this.fa = 0; this.wv = this.wt = 1; this.ov = this.sl = 0; this.hw = (.19 + .07 * this.st + .035 * ((o.lv || 1) - 1) + (input.touch ? .03 : 0)) * this.F.w; this.beat = o.lesson ? [1, 1, 1, 1.1, .94, 1.08] : [1, 1.14, .92, 1.18, .96, 1.22, .9, 1.1];
    this.key.position.set(-9, 17, 13); this.key.intensity = 3.3; this.key.distance = 95; this.key.angle = .8; this.key.shadow.camera.far = 70; this.rim.intensity = 1.1; const f = new THREE.DirectionalLight(0xdfe6f2, .55); f.position.set(8, 10, 16); this.scene.add(f); this.fire.position.set(13, -7, 2); this.fire.distance = 40;
    const W = this.W = spinner({ lv: o.lv || 1, f: o.f, k: .04 }), a = Math.atan2(D.x, D.z), E = V3(...EYE).multiplyScalar(K).applyAxisAngle(V3(0, 1, 0), a); W.scale.setScalar(K); W.rotation.y = a; W.position.copy(A).sub(E); this.scene.add(W); this.yarn(); this.hand(); this.draw(0);
    ui.show(o.title, o.sub, ['Spin it', 'Take it off']); ui.step(0); this.view(1); leave({ onCancel: () => this.o.onCancel(this.made > 0 && this.ph !== 'end') }, o.lesson ? [] : [{ label: 'Skip the rest', fn: () => this.skip() }]); this.tells();
    ui.hint(say('Put your finger on the screen and pull the wool to the left, always at the same speed. Let go when your arm is as far as it goes.', 'Hold the mouse button and pull the wool to the left, always at the same speed. Let go when your arm is as far as it goes.').replace(/the wool/, { wool: 'the wool', linen: 'the flax', cotton: 'the cotton', silk: 'the silk' }[o.f] || 'the wool'));
  }
  backdrop() { // a warm room: boards, a wall, and shelves full of wool in every colour
    const s = this.scene, T = this.table = new THREE.Group(), lo = light(); this.candles = []; s.add(T); const fl = std(0x3a2618, .8), wl = std(0x4a3c2e, 1), bd = std(0x3f2817, .75); for (let i = -7; i <= 7; i++) add(T, rbox(4.1, .5, 60, .08), fl, i * 4.2, -13.2, -4); const w = add(T, new THREE.PlaneGeometry(110, 60), wl, 0, 8, -25); w.castShadow = false;
    const C = [0x8f2d22, 0xc79a3a, 0x3a68a0, 0xd9cfb6, 0x5d7a3a, 0x24483c, 0x7a3a5c, 0xc26a35, 0x27365c, 0xe0d2b4, 0x9a4a3a, 0x4f8a8a], g = new THREE.SphereGeometry(1, lo ? 10 : 18, lo ? 8 : 14), n = 3 * 14, bt = ball(), I = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ roughness: 1, map: bt, bumpMap: bt, bumpScale: 3 }), n), m = new THREE.Matrix4(), q = new THREE.Quaternion(), c = new THREE.Color(); let k = 0;
    for (let r = 0; r < 3; r++) { add(T, rbox(44, .5, 4.4, .1), bd, -4, -3.9 + r * 5.2, -22.6); for (let i = 0; i < 14; i++) { const z = 1.05 + .5 * hash(i * 3 + r * 31); m.compose(V3(-24 + i * 3.05 + hash(i + r * 9) * .7, -3.65 + r * 5.2 + z * .93, -22.3 + hash(i * 7 + r) * 1.1), q.setFromEuler(new THREE.Euler(hash(i * 13 + r) * 6, hash(i * 3 + r * 5) * 6, hash(i + r * 3) * 6)), V3(z, z * .93, z)); I.setMatrixAt(k, m); I.setColorAt(k++, c.setHex(C[Math.floor(hash(i * 5 + r * 17) * C.length)]).multiplyScalar(.85)); } } I.castShadow = false; I.receiveShadow = true; T.add(I); for (const x of [-26, -4, 18]) add(T, rbox(.6, 22, 4.4, .1), bd, x, 2.4, -22.6);
  }
  view(snap) { const a = this.camera.aspect || innerWidth / innerHeight, L = low(), d = lerp(1.24, 1, smooth(1.25, 1.75, a)) * (L ? .93 : 1); this.cam([.2, 5.4 * d, 20.5 * d], [.9, L ? -.55 : -.9, 0], snap); }

  // ---------- the thread, and the wool in your hand ----------
  yarn() {
    const nr = this.nr = light() ? 60 : 110, ns = this.ns = light() ? 6 : 9, g = new THREE.BufferGeometry(), N = (nr + 1) * (ns + 1), ix = []; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(N * 3), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(N * 2), 2)); for (let i = 0; i < nr; i++) for (let k = 0; k < ns; k++) { const a = i * (ns + 1) + k, b = a + ns + 1; ix.push(a, b, a + 1, a + 1, b, b + 1); } g.setIndex(ix);
    const o = document.createElement('canvas'); o.width = o.height = 64; const x = o.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, 64, 64); for (let i = -64; i < 64; i++) { const s = .62 + .38 * hash(i * 3 + 400); x.strokeStyle = `rgba(${Math.round(218 * s)},${Math.round(196 * s)},${Math.round(160 * s)},${(.12 + .42 * hash(i + 90)).toFixed(2)})`; x.lineWidth = .7 + 1.6 * hash(i + 7); x.beginPath(); x.moveTo(i * 2, 64); x.lineTo(i * 2 + 64, 0); x.stroke(); } const t = this.tx = new THREE.CanvasTexture(o); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    const c = this.col = new THREE.Color(FIBRE[this.o.f] || FIBRE.wool), sh = this.o.f === 'silk' ? .42 : this.o.f === 'linen' ? .7 : .95; this.ym = new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(1.15), map: t, roughness: sh, emissive: c, emissiveIntensity: .15 }); this.y = new THREE.Mesh(g, this.ym); this.y.frustumCulled = false; this.y.castShadow = true; this.y.receiveShadow = true; this.scene.add(this.y);
    // single hairs that stick out
    const h = this.hg = new THREE.PlaneGeometry(1, 1, 1, 4), P = h.attributes.position; for (let i = 0; i < P.count; i++) { const v = P.getY(i) + .5; P.setXYZ(i, P.getX(i) * (1 - v * .45), v, v * v * .35); } h.computeVertexNormals(); this.hm = new THREE.MeshStandardMaterial({ color: c.clone().multiplyScalar(.46), roughness: 1, side: THREE.DoubleSide }); this.nh = light() ? 36 : 80; this.hs = new THREE.InstancedMesh(h, this.hm, this.nh); this.hs.frustumCulled = false; this.hs.castShadow = false; this.scene.add(this.hs); this.n1 = V3(0, 1, 0).cross(D).normalize(); this.n2 = D.clone().cross(this.n1).normalize();
  }
  hand() {
    // the handful itself is many skins over each other, and each shows only the hairs that reach that far
    const F = this.F, G = this.H = new THREE.Group(), ro = this.o.f === 'silk' ? .45 : this.o.f === 'linen' ? .7 : 1, tx = strands(F.curl), deep = this.col.clone().multiplyScalar(.30), m = new THREE.MeshStandardMaterial({ color: this.col.clone().multiplyScalar(.52), roughness: ro, bumpMap: tx, bumpScale: 4 }), lo = light(), len = !F.curl, L = this.lump = new THREE.Group(), g9 = fluff(1, 3.3, [F.sq[1], F.sq[0], F.sq[2]], lo ? 4 : 7, F.rough), ns = lo ? 6 : 13; L.position.y = .55 + F.sq[0]; G.add(L); G.quaternion.setFromUnitVectors(V3(0, 1, 0), D); this.scene.add(G);
    for (let i = 0; i <= ns; i++) { const k = i / ns, o = new THREE.Mesh(g9, new THREE.MeshStandardMaterial({ color: deep.clone().lerp(this.col, .16 + .56 * k), roughness: ro, ...(i ? { alphaMap: tx, alphaTest: .10 + .82 * k, side: THREE.DoubleSide } : {}) })); o.scale.setScalar(.86 + (len ? .16 : .26) * k); o.castShadow = i === 0 || i === ns >> 1; o.receiveShadow = true; L.add(o); }
    // where the hairs run together into the thread
    const pr = [...Array(15)].map((_, i) => { const v = i / 14; return new THREE.Vector2(lerp(.045, F.sq[1] * .62, v ** 2.1), v * 1.25); }), cn = this.cone = new THREE.Mesh(new THREE.LatheGeometry(pr, lo ? 12 : 22), m); { const P = cn.geometry.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i), a = Math.atan2(P.getZ(i), P.getX(i)), k = 1 + .22 * noise3(Math.cos(a) * 2, y * 2.2, Math.sin(a) * 2) * (y / 1.25); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k); } cn.geometry.computeVertexNormals(); } cn.castShadow = cn.receiveShadow = true; G.add(cn);
    const n = (lo ? 36 : 84) * (len ? 1.3 : 1) | 0, I = new THREE.InstancedMesh(this.hg, this.hm, n), M9 = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V3(0, 1, 0); for (let i = 0; i < n; i++) { const z = 1 - 2 * hash(i + 11), a = hash(i * 7 + 3) * TAU, r = Math.sqrt(1 - z * z), d = V3(r * Math.cos(a), z, r * Math.sin(a)), p = V3(d.x * F.sq[1], .55 + F.sq[0] + d.y * F.sq[0], d.z * F.sq[2]).multiplyScalar(1); p.x *= .95; p.z *= .95; p.y = .55 + F.sq[0] + d.y * F.sq[0] * .90; const e = d.clone().multiplyScalar(len ? .12 : .22).add(V3((hash(i * 13) - .5) * 1.1, len ? (hash(i * 3) < .5 ? -1 : 1) * 1.2 : (hash(i * 17) - .5) * 1.5, (hash(i * 19) - .5) * 1.1)).normalize(); q.setFromUnitVectors(up, e); const l = (len ? .50 : .25) * (.5 + hash(i * 23)); M9.compose(p, q, V3(.019, l, l * 1.6)); I.setMatrixAt(i, M9); } I.castShadow = false; G.add(I);
    const k9 = lo ? 24 : 64, J = new THREE.InstancedMesh(this.hg, this.hm, k9); for (let i = 0; i < k9; i++) { const a = hash(i * 5 + 1) * TAU, r = F.sq[1] * (.35 + .35 * hash(i * 9)), p = V3(Math.cos(a) * r, 1.05 + .25 * hash(i * 3), Math.sin(a) * r), e = V3(Math.cos(a) * .02, -.05 + .25 * hash(i * 11), Math.sin(a) * .02).sub(p); const l = e.length(); q.setFromUnitVectors(up, e.normalize()); M9.compose(p, q, V3(.016, l, l * .25)); J.setMatrixAt(i, M9); } J.castShadow = false; this.cone.add(J);
  }
  rad(t) { return .050 * clamp(t, .4, 3.6) ** .92; }
  // d: how far from the eye. The thread hangs through a little, and it trembles because it turns
  at(d, e, v = V3()) { const s = clamp(d / Math.max(.2, e)), w = 4 * s * (1 - s); v.copy(A).addScaledVector(D, d); v.y -= (.03 + .011 * e) * w; const z = Math.sin(this.t * 41 + d * 1.9) * .014 * w * this.wv; v.addScaledVector(this.n1, z); v.y += Math.cos(this.t * 37 + d * 1.6) * .012 * w; return v; }
  thick(d, e) { const j = (e - d) / STEP, n = this.T.length, a = n - 1 - j, i = Math.floor(a); return lerp(this.T[i] ?? 1, this.T[i + 1] ?? this.T[n - 1] ?? 1, clamp(a - i)); }
  draw() {
    const e = this.end ?? this.u, { nr, ns, n1, n2 } = this, g = this.y.geometry, P = g.attributes.position, N = g.attributes.normal, U = g.attributes.uv, p = V3(), loose = this.end !== undefined; let i = 0;
    for (let a = 0; a <= nr; a++) { const d = lerp(-.35, e, a / nr), t = this.thick(d, this.u), r = this.rad(t) * (loose && a === nr ? .2 : 1); this.at(d, e, p); if (loose) { const s = clamp(d / Math.max(.3, e)) ** 2; p.y += Math.sin(d * 3 + this.t * 30) * .25 * s; p.addScaledVector(n1, Math.cos(d * 2.6 + this.t * 34) * .25 * s); } for (let k = 0; k <= ns; k++) { const w = k / ns * TAU, c = Math.cos(w), s = Math.sin(w), x = n1.x * c + n2.x * s, y = n1.y * c + n2.y * s, z = n1.z * c + n2.z * s; P.setXYZ(i, p.x + x * r, p.y + y * r, p.z + z * r); N.setXYZ(i, x, y, z); U.setXY(i++, k / ns, (d - this.u) * 1.5); } } P.needsUpdate = N.needsUpdate = U.needsUpdate = true;
    const M = new THREE.Matrix4(), q = new THREE.Quaternion(), up = V3(0, 1, 0), sp = U1 / this.nh, f = Math.floor(this.made / sp); for (let k = 0; k < this.nh; k++) { const c = f - k, d = this.u - (this.made - c * sp); if (d < .1 || d > e - .02 || c < -60) { M.makeScale(0, 0, 0); this.hs.setMatrixAt(k, M); continue; } const a = hash(c) * TAU + this.fa * .35, r = this.rad(this.thick(d, this.u)), v = n1.clone().multiplyScalar(Math.cos(a)).addScaledVector(n2, Math.sin(a)), l = (.07 + .11 * hash(c * 3)) * (this.o.f === 'silk' ? .5 : this.o.f === 'linen' ? .7 : 1); this.at(d, e, p).addScaledVector(v, r * .8); q.setFromUnitVectors(up, v.addScaledVector(D, (hash(c * 5) - .3) * 1.8).normalize()); M.compose(p, q, V3(.014, l, l * 1.5)); this.hs.setMatrixAt(k, M); } this.hs.instanceMatrix.needsUpdate = true;
    const h = this.at(this.u, this.u, p), T = this.T.at(-1) ?? 1, s = lerp(1.06, .72, clamp(this.made / this.need)); this.H.position.copy(h).addScaledVector(D, -.06); this.H.position.y -= this.dn || 0; this.lump.scale.setScalar(s); this.cone.scale.set(clamp(.55 + .45 * T, .6, 1.6) * s, lerp(1, 1.16, clamp(this.v / 9)), clamp(.55 + .45 * T, .6, 1.6) * s); this.tx.offset.set(-this.fa * .03 % 1, 0);
  }
  tells() { const m = 2.15 * V0 * this.F.v, V = this.want(), on = this.ph === 'pull' && this.mv; ui.gauge('a', { label: 'Pull', v: clamp((on ? this.v : 0) / m), zone: [V * (1 - this.hw) / m, V * (1 + this.hw) / m], text: !on ? '' : this.v < V * (1 - this.hw) ? 'Too slow' : this.v > V * (1 + this.hw) ? 'Too fast' : 'Even' }); ui.gauge('b', { label: 'Spun', v: clamp(this.made / this.need), text: '' }); }
  want() { return V0 * this.F.v * this.wv; }

  // ---------- what you do ----------
  update(dt) { dt = Math.min(dt, .05); if (!this.dead) this.run(dt); this.base(dt); }
  // how far the finger has moved along the thread, in the same measure as the thread
  drag() { const c = this.camera, a = c.aspect || 1.7, p = A.clone().addScaledVector(D, U0).project(c), q = A.clone().addScaledVector(D, U1).project(c), x = (q.x - p.x) * a, y = q.y - p.y, l = x * x + y * y, X = input.x * a, Y = input.y, r = this.lx === undefined ? 0 : ((X - this.lx) * x + (Y - this.ly) * y) / l * (U1 - U0); this.lx = X; this.ly = Y; return r; }
  run(dt) {
    this.q += dt; this.fire.intensity = 30 * (.8 + .3 * noise3(this.t * 5, 1, 0)); const d = this.drag(), on = input.down && !input.press;
    this.wv = damp(this.wv, this.ph === 'end' ? .25 : this.wt, 2.4, dt); const w0 = this.wa; this.wa += 5.6 * this.wv * dt; this.fa += (this.ph === 'wind' ? 62 : 44) * this.wv * dt; this.W.userData.run(this.wa, this.fa); if (Math.floor(w0 / PI) !== Math.floor(this.wa / PI) && this.ph !== 'end') sfx('clack', Math.floor(this.wa / PI) % 2 ? 1 : .5); loop('rub', this.ph === 'end' ? 0 : this.ph === 'wind' ? .34 : .13 + .10 * clamp(this.v / 8), this.ph === 'wind' ? 1.5 : .8 + .35 * this.wv);
    if (this.ph === 'rest') { this.v = 0; if (input.down && this.q > .12) { this.ph = 'pull'; this.q = 0; this.mv = 0; this.ut = this.u = U0; this.v = this.want(); this.P0 = this.T.length; } }
    else if (this.ph === 'pull') {
      if (!input.down) return this.wind(dt);
      if (on && (d > 0 || this.mv)) { if (!this.mv && d > .004) { this.mv = 1; this.q = 0; } this.ut = Math.min(U1, this.ut + clamp(d, 0, 1.3)); } const u0 = this.u; this.u = damp(u0, this.ut, 20, dt); const du = this.u - u0, V = this.want(); if (this.mv) this.v = damp(this.v, du / dt, 10.5, dt);
      if (du > 1e-5) { const x = V / Math.max(.25, this.v), ok = Math.abs(this.v / V - 1) < this.hw, t = clamp(ok ? 1 + (x - 1) * .35 : x ** .95, .42, 3.3) * (1 + .07 * (1 - .6 * this.st) * noise3(this.made * 1.3, 5, 2)); this.ac = (this.ac || 0) + du; while (this.ac >= STEP) { this.ac -= STEP; this.T.push(t); } this.made += du; this.W.userData.fill(this.made / this.need); }
      if (this.mv && this.q > .25) { this.ov = this.v > V * (1 + this.hw + .30) * this.F.br * (1 + .06 * ((this.o.lv || 1) - 1)) * (1 + .09 * Math.min(5, this.broke)) ? this.ov + dt : Math.max(0, this.ov - dt * 2); this.sl = this.v < V * (1 - this.hw - .22) && du > .002 ? this.sl + dt : Math.max(0, this.sl - dt); if (this.ov > .11) return this.snap(); if (this.sl > .42 && this.t - (this.fl || -9) > 1.6) { this.fl = this.t; this.sl = 0; ui.flash('It gets lumpy', 'bad'); if (this.o.lesson) ui.hint('Pull a little faster. The thread gets thick when you’re slow.'); } }
      if (this.u >= U1 - .05) { this.wind(dt); }
    }
    else if (this.ph === 'wind') { const k = clamp(this.q / this.wT), e = k * k * (3 - 2 * k); this.u = this.ut = lerp(this.w0, U0, e); this.v = 0; if (k >= 1) { if (this.made >= this.need - .5) return this.finish(); this.ph = 'rest'; this.q = 0; } }
    else if (this.ph === 'snap') { this.end = Math.max(.25, this.end - dt * 34); this.dn = .9 * smooth(0, .3, this.q) * (1 - smooth(.55, 1.05, this.q)); this.v = 0; if (this.q > .3) { this.u = this.ut = damp(this.u, U0, 6, dt); } if (this.q > 1.1) { this.end = undefined; this.dn = 0; this.u = this.ut = U0; for (let i = 1; i <= 14; i++) if (this.T.length >= i) this.T[this.T.length - i] = 1; if (this.made >= this.need - .5) return this.finish(); this.ph = 'rest'; this.q = .2; } }
    else this.v = 0;
    this.draw(); if (this.gone && this.q > .35) this.H.visible = this.y.visible = this.hs.visible = false; if (this.ph !== 'end') { this.view(); this.tells(); }
  }
  wind(dt) { // it runs onto the bobbin
    const l = this.u - U0, n = this.T.length - (this.P0 || 0); this.ph = 'wind'; this.q = 0; this.w0 = this.u; this.wT = .16 + .038 * l; this.mv = 0; this.ov = this.sl = 0; if (l < .4) { this.wT = .08; void dt; return; } sfx('swish', .5); this.pulls++; this.wt = this.beat[this.pulls % this.beat.length]; const L = this.T.slice(-n), m = L.reduce((a, b) => a + b, 0) / (L.length || 1), sd = Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / (L.length || 1)); if (l > 4 && m < 1.12 && m > .8 && sd < .12) ui.flash('Fine and even', 'good'); if (this.pulls === 1) ui.hint('The thread winds itself onto the bobbin. Now pull again.'); else if (this.pulls === (this.o.lesson ? 3 : 1)) ui.hint('When the wheel turns faster, pull faster too.'); else ui.hint('');
  }
  snap() { this.ph = 'snap'; this.q = 0; this.end = this.u - .3; this.broke++; this.mv = 0; this.ov = this.sl = 0; sfx('snap2'); ui.flash('The thread broke', 'bad'); ui.hint('You tie it on again. Pull a little more slowly.'); }
  finish() { this.ph = 'fin'; this.q = 0; this.end9(); }
  skip() { if (this.ph === 'end') return; this.half = 1; this.end9(); }
  end9() {
    if (this.ph === 'end') return; this.ph = 'end'; this.q = 0; this.end = undefined; this.dn = 0; this.u = this.ut = U0; this.W.userData.fill(1); this.made = Math.max(this.made, this.need); stopLoops(); ui.clear(); ui.hint(''); ui.step(1); ui.buttons([]); const L = this.T.length ? this.T : [1], m = L.reduce((a, b) => a + b, 0) / L.length, sd = Math.sqrt(L.reduce((a, b) => a + (b - m) ** 2, 0) / L.length), up = v => lerp(v, 1, this.st * .4), a = up(this.half ? .5 : clamp(1 - Math.max(0, m - 1.03) / .75 - Math.max(0, .82 - m) * 1.1)), b = up(this.half ? .5 : clamp(1 - Math.max(0, sd - .045) * 1.75)), c = up(this.half ? .5 : clamp(1 - .28 * this.broke)), R = [['Fineness', a], ['Evenness', b], ['Strength', c]]; this.res = { q: clamp(.46 * a + .40 * b + .14 * c - .02), bars: R }; sfx('good'); this.ease = 2; const s = low(); this.gone = 1; this.cam([A.x - (s ? 3.2 : 3.6), 4.3, s ? 8.4 : 9.2], [A.x + (s ? 3.0 : .9), s ? .4 : -.75, -1.7]);
    this.wait = setTimeout(() => { if (this.dead) return; const r = this.o.describe?.(this.res) || { name: this.o.title, grade: String(Math.round(this.res.q * 100)), bars: R }; sfx('done'); ui.reveal({ ...r, buttons: [{ label: 'Take it', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(this.res) }] }); }, 1300);
  }
  auto() { if (this.ph === 'end') return; this.T = Array(400).fill(0).map((_, i) => 1 + .06 * Math.sin(i * .7)); this.end9(); }
  dispose() { this.dead = 1; clearTimeout(this.wait); super.dispose(); }
}
return { Spin };
})();
const { Spin } = $craft_spin;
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
  e: { up: 'choop', at: 'table', n: 'Embroidery', where: 'You need a hoop for that. Jasper Sedge makes them.' },
  s: { up: 'cwheel', at: 'wheel', n: 'The spinning wheel', sub: 'The finer the thread, the better the cloth', where: 'You need a spinning wheel for that. Jasper Sedge builds them.' },
};
export const lv9 = k => S.up?.[MACH[k].up] || 0, kindOf = m => m.p === OWN ? entry(m.d)?.k || 'w' : 'd', any9 = () => ['w', 'p', 'd'].some(k => lv9(k) > 0);
const LEN = k => [4, 8, 12, ...(lv9(k) > 1 ? [20] : []), ...(T.room() === 'whall' ? [30] : [])], BASE = 0xf1ece0; /* the looms, the vats and the table in the weaving hall take longer pieces */ // plain white cloth goes into the vat

// ---------- the book ----------
export const list = k => k === 'd' ? cl().dy.filter(q => !q.off).map(q => ({ k: 'd', id: q.c, ...q })) : Object.values(cl().pw).filter(e => e.k === k && !e.off).sort((a, b) => (b.z || 0) - (a.z || 0) || b.id - a.id); // z: when it was used last
// Is anything in the game made of it, or meant to be?
let on9 = null; // what lies on the drawing table and isn't written down anywhere yet
function used(id) { let hit = false; const seen = new Set(), t = `|${OWN}|${id}|`, walk = o => { if (hit || o === null) return; if (typeof o === 'string') { if (o.includes(t)) hit = true; return; } if (typeof o !== 'object' || seen.has(o)) return; seen.add(o); if (o.p === OWN && o.d === id || o.n === id && typeof o.at === 'string' && typeof o.z === 'number') { hit = true; return; } if (Array.isArray(o)) o.forEach(walk); else for (const k in o) { if (k.includes(t)) hit = true; if (k !== 'pw') walk(o[k]); } }; if (on9) walk(on9() || null); walk(S); return hit; }
let last = 1; function number() { const L = cl().pw; for (let i = 0; i < 62; i++) { last = last >= 63 ? 2 : last + 1; if (!L[last]) return last; } const old = Object.values(L).sort((a, b) => (b.off ? 1 : 0) - (a.off ? 1 : 0) || (a.z || 0) - (b.z || 0)).find(e => !used(e.id)); if (!old) return 0; delete L[old.id]; return old.id; }
// What a motif is called as long as nobody has given it a name: its letters, or whatever there is most of
const name9 = e => { const t = e.L.filter(q => q[0] === 3 && q[1] >= 0).map(q => q[2]).join(" ").replace(/[“”"|]/g, "").trim(), C = {}; if (t) return t.slice(0, 24); for (const q of e.L) if (q[0] === 2 && q[1] >= 0) C[q[2]] = (C[q[2]] || 0) + 1; const k = Object.keys(C).sort((a, b) => C[b] - C[a])[0]; return k === undefined ? "" : STAMPS[k][0]; };
// Writes a pattern or a colour down. was: the number that it was changed from. That one goes, unless something has been made of it already
export function keep(e, was) {
  const q = cl(), now = q.tk = (q.tk || 0) + 1; if (e.k === 'd') { const c = mix(e.R); if (TONES.includes(c)) { toast(`You can buy that colour. It’s just ${toneOf(c)}.`, '', 4500); return undefined; } const o = q.dy.find(x => x.c === c); if (o) { o.n = e.n || o.n; delete o.off; } else q.dy.unshift({ c, n: e.n, R: [...e.R], z: now }); if (q.dy.length > 30) { const i = q.dy.findLastIndex(x => x.off); if (i >= 0) q.dy.splice(i, 1); } sfx('page'); changed('own'); G.save(); return c; }
  if (e.L && !e.L.length) { toast(e.k === 'e' ? 'There’s nothing drawn yet.' : 'There’s nothing on the block yet.', '', 3500); return undefined; } const id = number(); if (!id) { toast('Your pattern book is full. Cross one out that you don’t need any more.', 'bad', 5000); return undefined; } const x = { ...structuredClone(e), id, z: now }; delete x.ink; delete x.was9; if (x.k === 'e' && !x.n) x.n = name9(x); q.pw[id] = x; if (was && q.pw[was] && !used(was)) delete q.pw[was]; sfx('page'); if (!S.seen.own9 && e.k !== 'e') { S.seen.own9 = S.day; toast('Your own pattern is in the book now. You can use it for everything that you draw.', 'good', 6000); } changed('own'); G.save(); return id;
}
function cross(k, e) { const q = cl(); if (k === 'd') { const o = q.dy.find(x => x.c === e.id); if (o) o.off = 1; } else if (used(e.id)) e.off = 1; else delete q.pw[e.id]; sfx('page'); changed('own'); G.save(); }

// What the drawing room has to know (drawroom.js)
const tidy = () => { for (const e of list('e')) if (e.o && !used(e.id)) delete cl().pw[e.id]; }; // a ready-made one that has only been tried on
export const book = g => (on9 = g ? () => g : null, tidy(), {
  at: f => { on9 = f; }, off: f => { if (on9 === f) on9 = null; },
  shades: () => list('d').map(q => q.c), list, can: k => lv9(k) > 0, keep, have: m => cl().st[matKey(m)] || 0, lack: m => MACH[kindOf(m)].lack,
  hint: () => T.has() && !lv9('w') ? 'With a loom you could weave stripes and checks of your own. Jasper Sedge builds one.' : T.has() && !lv9('p') ? 'With printing blocks you could put your own drawings on the cloth. Dorothea Whetstone sells the tools for them.' : '',
  dye: () => T.has() && !lv9('d') ? 'With a vat you could mix your own colours. Hamish Staveley makes one.' : '',
  sew: () => lv9('e'), hoop: () => !lv9('e') && cl().hi && T.made() > 3 ? 'With a hoop you could embroider flowers, letters or a border on it. Jasper Sedge makes one.' : '', time: g => { const s = sewn(g); return s.a ? `About ${fmt(s.n)} stitches, and ${long9(hours9(g))} of work.` : ''; },
  take: r => { const old = list('e').find(x => x.o === r.o); if (old) return old.id; const q = cl(), id = number(); if (!id) { toast('Your pattern book is full. Cross one out that you don’t need any more.', 'bad', 5000); return 0; } q.pw[id] = { ...structuredClone(r), id, z: q.tk = (q.tk || 0) + 1 }; changed('own'); G.save(); return id; }, cross: e => cross('e', e),
});

// ---------- at the loom, the printing table and the vat ----------
const at = { s: { f: 'wool', n: 8 }, w: { f: 'wool', n: 8 }, p: { f: 'cotton', n: 8, c: BASE }, d: { f: 'linen', n: 8 } };
// The cloth that comes out, the plain cloth that it takes, and what all of it costs
const matOf = (k, e, A) => k === 'w' ? { f: A.f, c: mainC(e), p: OWN, d: e.id, s: 3 } : k === 'p' ? { f: A.f, c: A.c, p: OWN, d: e.id, s: 3 } : { f: A.f, c: e.c };
function costs(k, e, A) { const p = FAB[A.f].p, n = A.n; if (k === 'w') { const y = cl().ya[A.f], ya = Math.min(n, y?.n || 0); return { c: Math.round(T.less(r1(n - ya) * p * .6)), b: null, ya, yq: y?.q || 0 }; } const b = { f: A.f, c: k === 'p' ? A.c : BASE }, K = matKey(b), own = Math.min(n, cl().st[K] || 0), miss = r1(n - own), c = Math.round(T.less((homemade(b) ? 0 : miss * p) + n * (k === 'p' ? p * .05 + .5 : p * .03 + .4))); return { c, b, K, own, lack: homemade(b) ? miss : 0 }; }
const HEART = 4, knows = k => (cl().mk9[k] || 0) >= HEART && (cl().hq9[k] || 0) >= .7, heartQ = k => Math.min(cl().hq9[k] || 0, .76 + .03 * lv9(k));
function bring(k, e, A, q, m = matOf(k, e, A)) { // onto the shelf
  const z = cl(), key = matKey(m), had = z.st[key] || 0, o = z.cq[key] ?? q; z.cq[key] = Math.round((o * had + q * A.n) / (had + A.n) * 1000) / 1000; z.st[key] = r1(had + A.n); z.mk9[k] = (z.mk9[k] || 0) + 1; z.hq9[k] = Math.max(z.hq9[k] || 0, q); if (k === 'w') { const y = (had * (z.cy[key] || 0) + A.n * yarn9(A)) / (had + A.n); if (y > .004) z.cy[key] = Math.round(y * 1000) / 1000; else delete z.cy[key]; } const K = Object.keys(z.cq); if (K.length > 90) for (const x of K) if (!z.st[x]) { delete z.cq[x]; delete z.cy[x]; } if (k !== 'd') e.z = z.tk = (z.tk || 0) + 1; if (k === 'w') z.lo = key; else if (k === 'd') z.va = e.c; else z.pr = e.L.find(o => o[1] >= 0)?.[1] ?? z.pr; /* what stands on the loom, in the vat and in the tray (loomkit.js) */ gain(16 + 26 * q); G.workTime(.35 + .02 * A.n); changed('stock'); G.save(); return m;
}
// What somebody else weaves for you (weavecrew.js). e: the pattern, or nothing for plain cloth in the colour c. You don't learn anything from it
export function loomed(e, f, n, c) {
  const m = e ? matOf('w', e, { f, n }) : { f, c }, key = matKey(m), cost = Math.round(T.less(n * FAB[f].p * .6)); return { e, m, key, have: cl().st[key] || 0, cost, make(q) { const z = cl(), had = z.st[key] || 0; S.money -= cost; if (e) { const o = z.cq[key] ?? q; z.cq[key] = Math.round((o * had + q * n) / (had + n) * 1000) / 1000; if (z.cy[key]) z.cy[key] = Math.round(z.cy[key] * had / (had + n) * 1000) / 1000; } z.st[key] = r1(had + n); changed('stock'); } };
}
// What your own thread adds to the cloth. y9: how much of it was your own, and how good
const yarn9 = A => A.y9 ? A.y9[0] * (.10 + .20 * A.y9[1]) : 0;
function pay(k, e, A) { const c = costs(k, e, A), st = cl().st, Y = cl().ya; A.y9 = c.ya ? [c.ya / A.n, c.yq] : null; if (c.ya) { S.money -= c.c; const o = Y[A.f]; o.n = r1(o.n - c.ya); if (o.n < .1) delete Y[A.f]; return () => { S.money += c.c; const q = Y[A.f] ||= { n: 0, q: c.yq }; q.q = (q.q * q.n + c.yq * c.ya) / (q.n + c.ya); q.n = r1(q.n + c.ya); changed('stock'); G.save(); }; } S.money -= c.c; if (c.own) { st[c.K] = r1(st[c.K] - c.own); if (st[c.K] < .1) delete st[c.K]; } return () => { S.money += c.c; if (c.own) cl().st[c.K] = r1((cl().st[c.K] || 0) + c.own); changed('stock'); G.save(); }; }
// pre: { id, f, c, n, need: [how much, the cut] } what should be chosen already, and what it is for
export function shed(k, pre = {}) {
  const M = MACH[k], A = at[k], fabs = GOOD9[k].filter(f => T.fabs().includes(f)), goal = pre.need; if (lv9(k) < 1) return toast(M.where, '', 5000); if (pre.f) A.f = pre.f; if (pre.c !== undefined && k === 'p') A.c = pre.c; if (pre.id) A.id = pre.id; if (!fabs.includes(A.f)) A.f = fabs[0]; if (goal) A.n = LEN(k).find(n => n >= goal[0]) || LEN(k).at(-1); if (!LEN(k).includes(A.n)) A.n = 8;
  P.sheet(M.n, goal ? `You need ${m1(goal[0])} for what you want to sew` : M.sub, again => {
    const L = list(k), e = L.find(q => q.id === A.id) || L[0], K = P.kit; if (!e) return [P.empty(M.none), el('div', 'acts', btn(M.neu, () => think(k), { pri: 1 }))]; A.id = e.id; const m = matOf(k, e, A), c = costs(k, e, A), poor = c.c > S.money, have = cl().st[matKey(m)] || 0, pic = k === 'd' ? pot(e.c) : swatch(e, 440, 250, e.k === 'w' ? .55 : .7, k === 'p' ? A.c : 0); pic.className = 'pw9big';
    return P.split(el('div', '', P.grid(...L.map(q => K.cell(k === 'd' ? pot(q.c) : small9(q, k === 'p' ? (q.id === A.id ? A.c : BASE) : 0), q.n || nameOf(k, q), sum(k, q), null, () => { A.id = q.id; again(); }, q.id === e.id ? 'on pw9c' : 'pw9c'))), el('div', 'acts', btn(M.neu, () => think(k)))),
      el('div', 'gside', pic, el('div', 'bigv', big(matName(m))), el('p', 'note', about(k, e)), el('div', 'pw9x', btn('Change it', () => think(k, e)), goal ? null : btn('Cross it out', () => P.sheet('Cross it out?', e.n || nameOf(k, e), () => [el('p', 'note', 'Whatever you have made of it stays as it is. It only disappears from this book.'), el('div', 'acts', btn('Cross it out', () => { cross(k, e); close(true); shed(k); }, { pri: 1 }), btn('Keep it', () => { close(true); shed(k); }))], { size: 'small' }))), P.h4('Which cloth?'), K.tabs(fabs.map(f => [f, FAB[f].n]), A.f, f => { A.f = f; again(); }), ...(k === 'p' ? [P.h4('The cloth under it'), el('div', 'cdots pw9g', [...TONES, ...list('d').map(q => q.c)].map(t => { const b = el('button', t === A.c ? 'on' : ''); b.style.background = '#' + t.toString(16).padStart(6, '0'); b.setAttribute('aria-label', `Ground ${toneOf(t)}`); b.onclick = ev => { ev.stopPropagation(); sfx('click'); A.c = t; again(); }; return b; }))] : []),
        P.h4('How much of it?'), K.tabs(LEN(k).map(n => [n, `${n} metres`]), A.n, n => { A.n = n; again(); }), K.stat(M.stuff, crowns(c.c)), c.ya ? K.stat('Your own thread', `${c.ya < A.n ? `For ${m1(c.ya)}` : 'For all of it'}, judged ${Math.round(c.yq * 100)}`) : null, c.own ? K.stat('From your shelf', `${m1(c.own)} of plain cloth`) : null, have ? K.stat('You have', `${m1(have)}, judged ${Math.round((cl().cq[matKey(m)] ?? .7) * 100)}`) : null,
        el('div', 'acts', btn(M.go, () => work(k, e, A, goal), { pri: 1, key: 'E', code: 'KeyE', off: poor || !!c.lack }), knows(k) ? btn(`By heart: ${Math.round(heartQ(k) * 100)}`, () => { pay(k, e, A); const q = heartQ(k); bring(k, e, A, q); sfx('done'); told(m, A.n, q); if (goal) { close(true); T.plan(goal[1]); } else again(); }, { off: poor || !!c.lack }) : null),
        poor ? el('p', 'warn', `You only have ${crowns(Math.floor(S.money))}.`) : c.lack ? el('p', 'warn', `You need ${m1(c.lack)} more of the cloth in that colour. Dye it first.`) : !knows(k) && (cl().mk9[k] || 0) > 1 ? el('p', 'note', (cl().mk9[k] || 0) < HEART ? `${HEART - cl().mk9[k]} more, and you can do it by heart.` : 'Once one of them is judged 70 or better, you can do it by heart.') : null, k === 'w' && !c.ya ? el('p', 'note', lv9('s') ? 'If you spin the thread yourself, the cloth is worth more.' : 'With a spinning wheel you could make the thread as well. Jasper Sedge builds one.') : null));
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
    describe: r => { out = clamp9(r.q + .04 * sk('w:touch')); return { name: big(matName(m)), grade: String(Math.round(out * 100)), bars: r.bars, text: `${m1(B.n)}. Whatever you sew out of it is worth ${Math.round((1.25 + .35 * out + yarn9(B) - 1) * 100)}% more.` }; },
    onDone: () => { if (out === null) return; const q = out; out = null; bring(k, e, B, q, m); back().then(() => { told(m, B.n, q); if (goal) T.plan(goal[1]); else shed(k); }); } };
  return G.stage(() => new { w: Loom, p: PrintBench, d: Vat }[k](o), T.room());
}
const clamp9 = v => Math.min(1, Math.max(0, Math.round(v * 1000) / 1000));
// ---------- at the spinning wheel ----------
// What it is called before it is thread, what the farm calls it, and how it wants to be treated
const FIB = { wool: ['Wool', 'wool', 'It’s warm and springy, and it forgives you a lot.', 'hank of wool', 'hanks of wool'], linen: ['Flax', 'flax', 'The hairs are as long as your arm. It likes to be pulled a little faster.', 'handful of flax', 'handfuls of flax'], cotton: ['Cotton', '', 'The hairs are short, so it breaks easily. Pull it slowly.'], silk: ['Silk', '', 'The finest of them all. It wants to be pulled quickly, and it forgives you very little.'] };
const hank = (c, w, h) => { // two strands that are twisted round each other
  const o = document.createElement('canvas'); o.width = w; o.height = h; const x = o.getContext('2d'), C = [c >> 16 & 255, c >> 8 & 255, c & 255], tone = k => `rgb(${C.map(v => Math.min(255, Math.round(v * k))).join()})`, N = 120, M = 26, at = (t, s) => { const a = t * Math.PI * 4.5 + s * Math.PI, e = Math.sin(Math.PI * Math.min(1, Math.max(0, t))) ** .55; return [w * (.07 + .86 * t), h / 2 + Math.sin(a) * h * .135 * e, Math.cos(a), h * (.060 + .125 * e)]; }; x.fillStyle = '#2a211b'; x.fillRect(0, 0, w, h); x.lineWidth = h / 74;
  for (let j = 0; j < N; j++) for (const s of Math.cos((j + .5) / N * Math.PI * 4.5) < 0 ? [0, 1] : [1, 0]) { const p = at(j / N, s), q = at((j + 1.35) / N, s); for (let i = 0; i <= M; i++) { const u = (i / M) * 2 - 1, lit = .40 + .62 * Math.sqrt(Math.max(0, 1 - (u + .22) ** 2 * .80)) * (.80 + .20 * p[2]), g = ((i * 7919 + s * 31) % 17) / 110; x.strokeStyle = tone(lit + g - .06); x.beginPath(); x.moveTo(p[0], p[1] + u * p[3]); x.lineTo(q[0], q[1] + u * q[3]); x.stroke(); } }
  return o;
};// One hank from the farm is enough for three metres. What is missing is bought
const raw = A => { const g = FIB[A.f][1], own = g ? Math.min(Math.ceil(A.n / 3), Farm.count(g)) : 0; return { g, own, c: Math.round(T.less(Math.max(0, A.n - own * 3) * FAB[A.f].p * .32)) }; };
function fetch9(A) { const c = raw(A); S.money -= c.c; if (c.own) Farm.take(c.g, c.own); return () => { S.money += c.c; if (c.own) Farm.put9(c.g, c.own); changed('stock'); G.save(); }; }
function spun(A, q) { const z = cl(), y = z.ya[A.f] ||= { n: 0, q: 0 }; y.q = Math.round((y.q * y.n + q * A.n) / (y.n + A.n) * 1000) / 1000; y.n = r1(y.n + A.n); z.sp = A.f; z.mk9.s = (z.mk9.s || 0) + 1; z.hq9.s = Math.max(z.hq9.s || 0, q); gain(10 + 18 * q); G.workTime(.25 + .015 * A.n); changed('stock'); G.save(); toast(`Thread for ${m1(A.n)} of ${FAB[A.f].n.toLowerCase()}, judged ${Math.round(q * 100)}. ${lv9('w') ? 'The loom takes it first.' : 'You need a loom to make cloth out of it.'}`, 'good', 6000); }
export function wheel(pre = {}) {
  const M = MACH.s, A = at.s, L = GOOD9.w.filter(f => T.fabs().includes(f)); if (lv9('s') < 1) return toast(M.where, '', 5000); if (pre.f) A.f = pre.f; if (!L.includes(A.f)) A.f = L[0]; if (!LEN('s').includes(A.n)) A.n = 8;
  P.sheet(M.n, M.sub, again => {
    const K = P.kit, [n, , t, one, more] = FIB[A.f], c = raw(A), y = cl().ya[A.f], poor = c.c > S.money, pic = hank(FIBRE[A.f], 440, 140), N = cl().mk9.s || 0; pic.className = 'pw9big';
    return P.split(el('div', '', P.grid(...L.map(f => K.cell(hank(FIBRE[f], 220, 130), FIB[f][0], cl().ya[f]?.n ? `Thread for ${m1(cl().ya[f].n)}` : 'No thread yet', null, () => { A.f = f; again(); }, f === A.f ? 'on pw9c' : 'pw9c')))),
      el('div', 'gside', pic, el('div', 'bigv', n), el('p', 'note', t), P.h4('How much of it?'), K.tabs(LEN('s').map(v => [v, `For ${v} metres`]), A.n, v => { A.n = v; again(); }), c.own ? K.stat('From your farm', `${c.own} ${c.own > 1 ? more : one}`) : null, K.stat(`The ${n.toLowerCase()} costs`, crowns(c.c)), y?.n ? K.stat('You have', `Thread for ${m1(y.n)}, judged ${Math.round(y.q * 100)}`) : null,
        el('div', 'acts', btn('Spin it', () => spin9(A), { pri: 1, key: 'E', code: 'KeyE', off: poor }), knows('s') ? btn(`By heart: ${Math.round(heartQ('s') * 100)}`, () => { fetch9(A); sfx('done'); spun(A, heartQ('s')); again(); }, { off: poor }) : null),
        poor ? el('p', 'warn', `You only have ${crowns(Math.floor(S.money))}.`) : !knows('s') && N > 1 ? el('p', 'note', N < HEART ? `${HEART - N} more, and you can do it by heart.` : 'Once one of them is judged 70 or better, you can do it by heart.') : null));
  });
}
function spin9(A) {
  close(true); const B = { ...A }, n = cl().mk9.s || 0, lv = lv9('s'), undo = fetch9(B), back = () => T.home('wheel'); let out = null;
  return G.stage(() => new Spin({ f: B.f, title: FIB[B.f][0], sub: `Thread for ${m1(B.n)} of ${FAB[B.f].n.toLowerCase()}`, lesson: !n, steady: Math.min(.8, .07 * Math.min(6, n) + .14 * (lv - 1) + .06 * sk('clsteady')), lv,
    onCancel: started => { const give = () => { undo(); back().then(() => wheel()); }; if (!started) return give(); P.sheet('Stop here?', 'You take the thread off again and put everything back. Nothing is lost.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Stop', () => { close(true); give(); })), { size: 'small' }); },
    describe: r => { out = clamp9(r.q + .04 * sk('w:touch')); return { name: { wool: 'Wool thread', linen: 'Linen thread', cotton: 'Cotton thread', silk: 'Silk thread' }[B.f], grade: String(Math.round(out * 100)), bars: r.bars, text: `Enough for ${m1(B.n)} of cloth. It will be worth about ${Math.round((.10 + .20 * out) / 1.5 * 100)}% more than cloth out of bought thread.` }; },
    onDone: () => { if (out === null) return; const q = out; out = null; back().then(() => { spun(B, q); wheel(); }); } }), T.room());
}
// ---------- in the hoop ----------
// How long it takes, in hours of the day. A better frame makes it quicker
export const hours9 = g => { const s = sewn(g); return s.a ? (.2 + s.a / 260) * [1, 1, .67, .5][lv9('e')] : 0; };
const long9 = h => h < .4 ? 'a quarter of an hour' : h < .75 ? 'half an hour' : h < 1.25 ? 'about an hour' : h < 1.75 ? 'an hour and a half' : `${['two', 'two and a half', 'three', 'three and a half', 'four', 'four and a half', 'five', 'five and a half', 'six'][Math.min(8, Math.round(h * 2) - 4)]} hours`;
export const knowsE = () => knows('e'), heartE = () => heartQ('e');
const keyE = g => JSON.stringify([worn(g), g.m.f, g.m.c, g.t]); // the cloth that lies embroidered and hasn't been sewn yet
export const ready9 = g => { const q = cl().eq; return q && q.k === keyE(g) ? q.q : null; };
export function wrote9(g, q, D) { // it is done: q how well, D which way the threads lie
  const z = cl(), s = sewn(g); z.mk9.e = (z.mk9.e || 0) + 1; z.hq9.e = Math.max(z.hq9.e || 0, q); z.eq = { k: keyE(g), q }; for (const w of worn(g)) { const e = entry(w.n); e.z = z.tk = (z.tk || 0) + 1; } if (D) { D.e.D = D.t; putTex(D.e.id, D.e); } gain(12 + 20 * q + Math.min(40, s.a / 14)); G.workTime(hours9(g)); G.save();
}
// Only the largest piece goes through your own hands, the others are done in the same way
export function hoop(g, then, back) {
  const L = worn(g).map(q => ({ q, e: entry(q.n), a: sizeOf(g, q) })).sort((a, b) => b.a - a.a), { q, e } = L[0], n = cl().mk9.e || 0, lv = lv9('e'), low9 = ['low', 'lowside', 'lowtwo', 'hem'].includes(q.at); let out = null;
  const o = { e, z: q.z, m: low9 && g.m2 || ['arm', 'cuff'].includes(q.at) && g.m2 || g.m, title: e.n || 'Embroidery', sub: `${PLACES[q.at].n}${L.length > 1 ? `, and ${L.length > 2 ? 'two more pieces' : 'one more piece'}` : ''}`, n: sewn(g).n, lesson: !n, steady: Math.min(.8, .07 * Math.min(6, n) + .16 * (lv - 1) + .06 * sk('clsteady')), lv, heart: knows('e') ? heartQ('e') : 0,
    onCancel: started => { if (!started) return back(); P.sheet('Stop here?', 'You take it out of the hoop again. The thread you have used is lost, but nothing else.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Stop', () => { close(true); back(); })), { size: 'small' }); },
    describe: r => { out = clamp9(r.q + .04 * sk('w:touch')); return { name: e.n || 'Embroidery', grade: String(Math.round(out * 100)), bars: r.bars, text: `About ${fmt(sewn(g).n)} stitches. Now the cloth can be cut.` }; },
    onDone: r => { if (out === null) return; const v = out; out = null; wrote9(g, v, r.D ? { e, t: r.D } : null); then(v); } };
  return G.stage(() => new Hoop(o), T.room());
}
// There isn't enough of your own cloth for a design: straight to the place where it is made. d: the cut that it is for
export function lacks(q, d) { const k = kindOf(q.m); if (!T.mine() || lv9(k) < 1) return toast(`You need ${m1(q.buy)} more of ${matName(q.m)}. ${!T.mine() && lv9(k) ? 'You have to make it in your own workshop.' : MACH[k].where}`, 'bad', 6000); close(true); return shed(k, { id: k === 'd' ? q.m.c : q.m.d, f: q.m.f, c: q.m.c, need: [q.buy, d] }); }
export const worth = g => rare(g, k => cl().cq[k], k => cl().cy[k]);
void tone9; void TRY; void isCloth; void metreCost;
