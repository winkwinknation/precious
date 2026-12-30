// Animals of glass, drawn at the small flame: every part of them is one stroke with the hot end of a rod.
// What your hand did stays in the piece (it.pf), so no two swans have quite the same neck.
import { THREE, V3, PI, TAU, clamp, lerp, smooth, damp, noise3, input } from './core.js';
import { mat, light } from './tex.js';
import { Macro, add, cyl, M } from './craft_smelt.js';
import { std, leave, colourFlame } from './craft_lab.js';
import { rbox } from './props.js';
import { lathe } from './designs.js';
import { craft as ui } from './ui.js';
import { sfx, loop, stopLoops } from './audio.js';
import { benchGlass, rodGlass, joinGlass, turnedGlass } from './hotglass.js';
import { Behind } from './craft_glass.js';
import { FIG, glassOf, tintOf, pack1, unpack1 } from './glass.js';

// n: what the part is called, p: where it runs, r: how thick it is on the way, z: how far to the side, two: the same again on the other side, fl: flat, b: made from the second rod, m: more detail
export const ANIMAL = {
  fish: { eye: [[.62, 1.10, .235, .055]], L: [
    { n: 'The body', p: [[-.98, .92], [-.55, .94], [0, 1.0], [.52, 1.0], [1.02, .92]], r: [.05, .22, .42, .45, .36, .13] },
    { n: 'The tail', p: [[-1.46, 1.48], [-1.18, 1.14], [-.92, .92], [-1.18, .70], [-1.46, .38]], r: [.05, .16, .15, .16, .05], fl: .45, b: 1 },
    { n: 'The fin on its back', p: [[.42, 1.42], [.10, 1.66], [-.26, 1.62], [-.58, 1.34]], r: [.06, .14, .13, .05], fl: .40, b: 1 },
    { n: 'The fins at its sides', p: [[.30, .84], [.08, .66], [-.22, .58]], r: [.10, .13, .04], z: [.34, .56, .66], two: 1, fl: .5, b: 1 },
    { n: 'Something to stand on', p: [[.02, .60], [.02, .32], [.02, .06]], r: [.13, .10, .16], foot: .42 }] },
  swan: { eye: [[1.03, 2.12, .115, .035]], L: [
    { n: 'The body', p: [[-1.26, .98], [-.86, .62], [-.20, .46], [.42, .48], [.82, .66]], r: [.05, .26, .44, .47, .36, .20] },
    { n: 'The neck, in one go', p: [[.70, .62], [1.10, .92], [1.06, 1.34], [.72, 1.68], [.70, 2.02], [1.00, 2.14]], r: [.25, .17, .125, .115, .12, .17], m: 1 },
    { n: 'The beak', p: [[1.06, 2.13], [1.24, 2.08], [1.42, 1.96]], r: [.11, .075, .025], b: 1 },
    { n: 'The wings', p: [[.50, .66], [.06, .82], [-.50, .98], [-1.14, 1.24]], r: [.10, .25, .24, .04], z: [.26, .36, .30, .14], two: 1, fl: .46 }] },
  snail: { eye: [], L: [
    { n: 'The foot', p: [[-1.36, .10], [-.60, .13], [.20, .15], [.82, .30], [1.08, .74]], r: [.03, .15, .20, .20, .20, .17], fl: 1.45 },
    { n: 'The shell, wound in one go', spiral: [-.12, .98, .60, 2.35], r: [.27, .26, .22, .17, .13, .10], b: 1, m: 1 },
    { n: 'The feelers', p: [[1.10, .82], [1.22, 1.06], [1.38, 1.30]], r: [.05, .035, .055], z: [.07, .13, .19], two: 1 }] },
  cat: { eye: [[.665, 1.93, .13, .038]], L: [
    { n: 'The back', p: [[-.34, .30], [-.30, .70], [-.10, 1.12], [.11, 1.50], [.20, 1.80]], r: [.42, .50, .42, .28, .20] },
    { n: 'The head', p: [[.02, 1.80], [.26, 1.88], [.50, 1.86], [.68, 1.80]], r: [.18, .33, .31, .13] },
    { n: 'The ears', p: [[.22, 2.10], [.18, 2.28], [.10, 2.44]], r: [.13, .09, .02], z: [.17, .20, .22], two: 1, fl: .6 },
    { n: 'The front legs', p: [[.26, 1.18], [.40, .70], [.44, .26], [.52, .08]], r: [.17, .12, .10, .10], z: [.15, .16, .16, .16], two: 1 },
    { n: 'The tail', p: [[-.44, .22], [-1.06, .13], [-1.32, .48], [-1.14, .92], [-1.22, 1.24]], r: [.13, .11, .10, .095, .05], m: 1, b: 1 }] },
};
for (const k in ANIMAL) for (const q of ANIMAL[k].L) { if (q.spiral) { const [x, y, R, n] = q.spiral, P = [], Z = []; for (let i = 0; i <= 26; i++) { const u = i / 26, a = -PI * .30 - u * n * TAU, r = R * (1 - u * .94); P.push([x + Math.cos(a) * r, y + Math.sin(a) * r * .96]); Z.push(.02 + .20 * smooth(.25, 1, u)); } q.p = P; q.z = Z; } }
const KN = 6, HIGH = { fish: 1.9, swan: 2.4, snail: 1.85, cat: 2.5 }, cvs = new Map(), curveOf = q => { let c = cvs.get(q); if (!c) { c = new THREE.CatmullRomCurve3(q.p.map((p, i) => V3(p[0], p[1], q.z ? q.z[Math.min(q.z.length - 1, i)] : 0)), false, 'centripetal'); c.arcLengthDivisions = 240; cvs.set(q, c); } return c; };
export const strokes = k => ANIMAL[k].L; const PF = KN * 2; // so many numbers for every stroke
const offAt = (O, u) => { const x = clamp(u) * (KN - 1), i = Math.min(KN - 2, Math.floor(x)), f = x - i, e = f * f * (3 - 2 * f); return [lerp(O[i][0], O[i + 1][0], e), lerp(O[i][1], O[i + 1][1], e)]; };
// One stroke as glass. O: where the hand was next to the line, to: how far it has got, U: size, sd: the other side
function piece(q, O, to = 1, U = 1, sd = 1, lod = 0, swell = null) {
  const c = curveOf(q), n = Math.max(5, Math.round((q.spiral ? 40 : q.p.length * 4) * Math.min(1, to + .1))), P = [], R = []; const rr = u => { const x = u * (q.r.length - 1), i = Math.min(q.r.length - 2, Math.floor(x)), f = x - i, e = f * f * (3 - 2 * f); return lerp(q.r[i], q.r[i + 1], e); }; for (let i = 0; i <= n; i++) { const u = i / n * to, p = c.getPointAt(u), o = O ? offAt(O, u) : [0, 0]; P.push([(p.x + o[0]) * U, (p.y + o[1]) * U, p.z * sd * U]); R.push(rr(u) * U * (swell ? swell(u) : 1) * (to < 1 && i === n ? .8 : 1)); }
  const g = rodGlass(P, R, { seg: lod ? 9 : q.r[1] > .3 || q.r[2] > .3 ? 22 : 13, n: Math.round(n * (lod ? 1 : 1.8)), flat: q.fl || 1, up: [0, 0, 1], slope: 1 }); if (!q.foot || to < 1) return [g]; const F = q.foot, y = (q.p.at(-1)[1]) * U, x = q.p.at(-1)[0] * U, t = turnedGlass([[0, 0], [.01, F * .96], [.04, F], [.09, F * .9], [.14, F * .5], [.19, 0]].map(p => [p[0] * U, p[1] * U, .12 * U]), lod ? 16 : 28, { solid: 1 }), A = t.attributes.uv.array; for (let i = 1; i < A.length; i += 2) A[i] = -1; t.translate(x, y - .06 * U, 0); return [g, t];
}
const EYE = new THREE.MeshStandardMaterial({ color: 0x0b0a0c, roughness: .08 }); EYE.userData.keep = 1;
export const offs = it => { const A = ANIMAL[FIGK[it.design]], v = it.pf ? unpack1(it.pf) : null; return A.L.map((q, i) => { if (!v || v.length < (i + 1) * PF) return null; const O = []; for (let j = 0; j < KN; j++) O.push([v[i * PF + j * 2] - 1, v[i * PF + j * 2 + 1] - 1]); return O; }); };
export const FIGK = { glfish: 'fish', glswan: 'swan', glsnail: 'snail', glcat: 'cat' };
FIG.high = k => HIGH[k] || 2;
FIG.make = (it, U, seg = 40) => {
  const k = FIGK[it.design], A = ANIMAL[k], O = offs(it), lod = seg < 30, a = [], b = []; A.L.forEach((q, i) => { for (const sd of q.two ? [1, -1] : [1]) (q.b && it.g2 ? b : a).push(...piece(q, O[i], 1, U, sd, lod)); }); const G = new THREE.Group(), put = (L, t) => { const m = new THREE.Mesh(joinGlass(L), glassOf(t, null, 1.55 / U)); m.castShadow = true; m.renderOrder = 3; G.add(m); return m; }; put(a, tintOf(it)); if (b.length) put(b, tintOf({ gt: it.g2 })).renderOrder = 4;
  const e0 = O[k === 'swan' ? 1 : k === 'cat' ? 1 : 0], e1 = e0 ? offAt(e0, k === 'swan' ? 1 : .72) : [0, 0]; for (const [x, y, z, r] of A.eye) for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(r * U, 10, 8), EYE); m.position.set((x + e1[0]) * U, (y + e1[1]) * U, z * s * U); m.renderOrder = 5; G.add(m); } if (k === 'snail') for (const s of [1, -1]) { const m = new THREE.Mesh(new THREE.SphereGeometry(.035 * U, 8, 6), EYE); m.position.set(1.39 * U, 1.335 * U, .195 * s * U); m.renderOrder = 5; G.add(m); } return G;
};

// ====================================== at the small flame ======================================
const FX = -3.0, FY = 2.55, Y0 = .62;
export class FigureBench extends Macro {
  // o: { k: the animal, name, sub, abs, milk, glow, two: { abs, milk, glow } the second rod, steady: 0..1, describe(res), onDone(res), onCancel, lesson }
  constructor(o) {
    super({ fov: 30 }); this.o = o; const s = this.scene, A = this.A = ANIMAL[o.k]; this.cam([-.55, 3.4, 8.8], [-.55, 1.85, 0], true); this.i = 0; this.hot = 0; this.O = []; this.er = []; this.cold = 0; this.done = []; this.re = 0;
    const B = new THREE.Group(); s.add(B); B.position.set(FX, 0, 0); add(B, lathe([[0, 0], [.86, 0], [.90, .08], [.52, .20], [.22, .30], [.16, .55], [.16, .95], [.27, 1.0], [.27, 1.28], [.20, 1.32], [0, 1.32]], 40), M.brass()); this.fl = colourFlame(1.35, 2.6); this.fl.position.set(FX, 1.30, 0); const U = this.fl.material.uniforms; U.air.value = .72; U.pure.value = .12; U.c.value.setRGB(.24, .42, 1.0); s.add(this.fl); this.fL = new THREE.PointLight(0x9fb6ff, 5, 8, 1.5); this.fL.position.set(FX, 2.6, .4); s.add(this.fL);
    this.pl = new THREE.Group(); s.add(this.pl); add(this.pl, cyl(1.75, 1.85, .16, 56), M.iron(), 0, .52, 0); for (let i = 0; i < 3; i++) add(this.pl, cyl(.09, .11, .46, 12), M.iron(), Math.cos(i / 3 * TAU + .5) * 1.4, .23, Math.sin(i / 3 * TAU + .5) * 1.4); this.G = new THREE.Group(); s.add(this.G); this.G.position.set(0, Y0, 0);
    const mk = q => benchGlass({ abs: q.abs, milk: q.milk || 0, glow: q.glow || 0, solid: 1, seed: .015 }); this.m1 = mk(o); this.m2 = o.two ? mk(o.two) : this.m1; this.md = [benchGlass({ abs: o.abs, solid: 1, seed: .02 }), benchGlass({ abs: (o.two || o).abs, solid: 1, seed: .02 })]; this.behind = new Behind([this.m1, this.m2, ...this.md]);
    this.rod = new THREE.Group(); s.add(this.rod); this.rm = [0, 1].map(i => { const m = new THREE.Mesh(turnedGlass([[0, .085, .1], [4.4, .095, .11]], 14, { solid: 1 }), this.md[i]); m.castShadow = false; this.rod.add(m); this.behind.fit(m, this.md[i]); return m; }); this.dm = new THREE.Mesh(turnedGlass(Array.from({ length: 11 }, (_, i) => [-.17 * Math.cos(i / 10 * PI), Math.max(.001, .17 * Math.sin(i / 10 * PI)), .3]), 18, { solid: 1 }), this.md[0]); this.dm.castShadow = false; this.rod.add(this.dm); this.behind.fit(this.dm, this.md[0]); this.rp = V3(-1.9, 3.4, .5); this.gm = new THREE.MeshBasicMaterial({ color: 0x9fd4f4, transparent: true, opacity: .8, depthTest: false }); this.hl = new THREE.PointLight(0xff8a3c, 0, 4, 1.6); s.add(this.hl);
    ui.show(o.name, o.sub || 'At the small flame', A.L.map(q => q.n)); this.next(true); this.btns(); this.say();
  }
  btns() { leave(this.o, this.o.lesson || this.ph === 'end' ? [] : [{ label: 'Skip this step', fn: () => { sfx('click'); this.O[this.i] = Array.from({ length: KN }, () => [0, 0]); this.er.push(.44); this.finish(); } }]); }
  say() { if (this.ph === 'end') return; const q = this.A.L[this.i]; ui.hint(this.hot < .45 ? 'Hold the end of the rod in the flame until it glows' : `${q.n}. Start at the dot, and draw along the line${q.two ? '. The other side comes by itself' : q.m ? ' without stopping' : ''}`); }
  next(first) { const q = this.A.L[this.i]; ui.step(this.i); this.u = -1; this.sw = []; this.off = null; if (this.gh) { this.G.remove(this.gh); this.gh.geometry.dispose(); this.G.remove(this.gd); } const c = curveOf(q); this.gh = new THREE.Mesh(new THREE.TubeGeometry(c, q.spiral ? 160 : 60, .014, 6), this.gm); this.gh.renderOrder = 12; this.G.add(this.gh); this.gd = new THREE.Mesh(new THREE.SphereGeometry(.075, 16, 12), this.gm); this.gd.renderOrder = 12; this.gd.position.copy(c.getPointAt(0)); this.G.add(this.gd); const b = q.b ? 1 : 0; this.rm[0].visible = !b; this.rm[1].visible = !!b; this.dm.material = this.md[b]; if (this.o.two && b !== (this.b0 ?? 0)) this.hot = Math.min(this.hot, .2); this.b0 = b; if (!first) this.say(); }
  finish() { const q = this.A.L[this.i]; sfx('drip'); if (this.cur) { this.cur.forEach(m => { this.G.remove(m); m.geometry.dispose(); }); this.cur = null; } const O = this.O[this.i], w = 1 - .45 * clamp(.35 + (this.o.steady || 0)); for (const p of O) { p[0] = Math.round(p[0] * w * 1000) / 1000; p[1] = Math.round(p[1] * w * 1000) / 1000; } const L = []; for (const sd of q.two ? [1, -1] : [1]) for (const g of piece(q, O, 1, 1, sd)) { const m = new THREE.Mesh(g, q.b ? this.m2 : this.m1); m.castShadow = false; this.G.add(m); this.behind.fit(m, m.material); L.push(m); } this.done.push({ L, T: .95 }); this.i++; if (this.i >= this.A.L.length) return this.toEnd(); this.next(); }
  heat(m, T) { const a = m.geometry.attributes.aG, A = a.array; for (let i = 1; i < A.length; i += 4) A[i] = T; a.needsUpdate = true; }
  pt() { this.plane.set(V3(0, 0, 1), 0); this.ray.setFromCamera(input, this.camera); const p = V3(); return this.ray.ray.intersectPlane(this.plane, p) ? p : null; }
  update(dt) {
    dt = Math.min(dt, .05); const U = this.fl.material.uniforms; U.t.value = this.t; this.fl.rotation.y = Math.atan2(this.camera.position.x - FX, this.camera.position.z); this.fL.intensity = 5 + noise3(this.t * 6, 2, 1) * 1.2; if (this.ph !== 'end') loop('torch', .4, 1); if (this.ph === 'end') this.u_end(dt); else this.u_draw(dt); for (const q of this.done) { q.T = Math.max(0, q.T - dt * (.30 * q.T + .02)); for (const m of q.L) this.heat(m, q.T); } this.base(dt); this.behind.shoot(this.scene, this.camera, [this.gh, this.gd, ...this.rm, this.dm, ...this.done.flatMap(q => q.L), ...(this.cur || [])].filter(Boolean));
  }
  u_draw(dt) {
    const q = this.A.L[this.i], c = curveOf(q), p = input.down ? this.pt() : null, r = this.rp; if (p && input.touch) p.y += .32; const was = this.hot; if (p) { r.x = damp(r.x, p.x, 20, dt); r.y = damp(r.y, p.y, 20, dt); r.z = damp(r.z, 0, 10, dt); } else { r.x = damp(r.x, -1.75, 3, dt); r.y = damp(r.y, 3.5, 3, dt); r.z = damp(r.z, .6, 3, dt); }
    const inF = Math.abs(r.x - FX) < .55 && r.y > 1.4 && r.y < 3.9; this.hot = inF ? Math.min(1, this.hot + dt * .95) : Math.max(0, this.hot - dt * (this.u >= 0 ? .055 : .035)); if ((was < .45) !== (this.hot < .45)) this.say(); if (inF && this.hot > .97 && !this.r9) { this.r9 = 1; sfx('tick'); this.say(); } if (!inF) this.r9 = 0;
    const lx = r.x, ly = r.y - Y0; if (this.u < 0) { const a = c.getPointAt(0), d = Math.hypot(lx - a.x, ly - a.y); if (p && d < .26 && this.hot >= .3) { this.u = 0; this.off = []; this.pk = V3(lx, ly, 0); this.O[this.i] = Array.from({ length: KN }, () => [0, 0]); sfx('drip'); this.jit = 0; this.sm = 0; } } else if (p) { // along the line: only forward, and only as far as the hand has really gone
        const len = c.getLength(), max = Math.min(1, this.u + dt * 4.2 / len); let b = this.u, bd = 9; for (let i = 0; i <= 26; i++) { const u = lerp(this.u, Math.min(1, this.u + .75 / len), i / 26), a = c.getPointAt(u), d = Math.hypot(a.x - lx, a.y - ly) + (u - this.u) * .04; if (d < bd) { bd = d; b = u; } } if (bd < .55) { this.u = Math.min(max, b); if (c.getPointAt(1).distanceTo(_v.set(lx, ly, c.getPointAt(1).z)) < .13 && this.u > .9) this.u = 1; const a = c.getPointAt(this.u), k = Math.round(this.u * (KN - 1)), dx = clamp(lx - a.x, -.17, .17), dy = clamp(ly - a.y, -.17, .17), O = this.O[this.i]; if (Math.abs(this.u * (KN - 1) - k) < .3 && k > 0) { O[k][0] = lerp(O[k][0], dx, .35); O[k][1] = lerp(O[k][1], dy, .35); } if (this.u > .02) { this.sm += Math.min(.2, Math.hypot(lx - a.x, ly - a.y)); this.jit++; } loop('rub', .05, .5); } if (this.hot < .06) { ui.hint('It has gone stiff. Back into the flame, and then go on'); }
        if (this.u >= 1) { this.er.push(clamp(1.04 - this.sm / Math.max(1, this.jit) / .15)); loop('rub', 0); return this.finish(); } } else { loop('rub', 0); if (this.u > 0 && !this.let9) { this.let9 = 1; this.re++; if (q.m) this.sm += .035 * Math.max(6, this.jit); } } if (p) this.let9 = 0;
    if (this.u >= 0) { if (this.cur) this.cur.forEach(m => { this.G.remove(m); m.geometry.dispose(); }); this.cur = []; if (this.u > .015) for (const g of piece(q, this.O[this.i], Math.max(.04, this.u), 1, 1, 0, u => .55 + .45 * smooth(0, .18, this.u - u + .06))) { const m = new THREE.Mesh(g, q.b ? this.m2 : this.m1); m.castShadow = false; m.frustumCulled = false; this.G.add(m); this.behind.fit(m, m.material); this.heat(m, Math.max(.35, this.hot)); this.cur.push(m); } if (this.u > 0) this.gd.position.copy(c.getPointAt(this.u)); }
    const R = this.rod; R.position.set(r.x, r.y, r.z + (q.z ? .2 : 0)); R.rotation.set(.75, 0, -.62); this.heat(this.dm, this.hot); this.dm.scale.setScalar(.6 + .55 * this.hot); for (const m of this.rm) { const a = m.geometry.attributes.aG, y = m.geometry.attributes.position; for (let i = 0; i < a.count; i++) a.setY(i, this.hot * .85 * (1 - smooth(0, .55, y.getY(i)))); a.needsUpdate = true; } this.hl.position.copy(r); this.hl.intensity = 6 * Math.max(0, this.hot - .2); this.gm.color.setHex(this.hot < .3 && this.u < 0 ? 0x6f8494 : 0x9fd4f4); ui.gauge('h', { label: 'How hot the rod is', v: this.hot, zone: [.45, 1], text: this.hot < .3 ? 'Too cold' : this.hot < .6 ? 'Soft' : 'It glows' }); if (this.u >= 0) ui.gauge('l', { label: q.n, v: this.u, text: `${Math.round(this.u * 100)}%` }); else ui.gauge('l');
  }
  toEnd() { this.ph = 'end'; stopLoops(); ui.clear(); ui.steps([]); ui.hint(''); leave(this.o); this.G.remove(this.gh); this.G.remove(this.gd); this.rod.visible = false; this.hl.intensity = 0; this.et = 0; const v = []; for (const O of this.O) for (const p of O) v.push(clamp(p[0] + 1, 0, 4), clamp(p[1] + 1, 0, 4)); const line = this.er.reduce((a, b) => a + b, 0) / this.er.length, flow = clamp(1.02 - this.re * .07); this.res = { sc: { line, flow }, pf: pack1(v), q: line * .7 + flow * .3 }; this.cam([1.2, 3.0, 7.2], [0, 1.75, 0]); }
  u_end(dt) { this.et += dt; this.G.rotation.y = Math.sin(this.et * .55) * .75; this.pl.rotation.y = this.G.rotation.y; for (const q of this.done) q.T = Math.max(0, q.T - dt * .25); if (this.et > 2.4 && !this.shown) { this.shown = 1; sfx('good'); const r = this.o.describe?.(this.res) || { name: this.o.name, grade: Math.round(this.res.q * 100) + '', bars: Object.entries(this.res.sc) }; ui.reveal({ ...r, buttons: r.buttons || [{ label: 'Take it', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(this.res) }] }); } }
  dispose() { this.behind.dispose?.(); super.dispose(); }
}
const _v = V3(); void rbox; void mat; void light;
