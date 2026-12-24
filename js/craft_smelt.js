// Macro crafting set shared by every station, plus the furnace: melt, skim, pour, cool, stamp.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, fbm3, input, look, resetLook, studioEnv, Particles, GLSL_NOISE } from './core.js';
import { mat } from './tex.js';
import { Molten, Pool, Stream, alloy } from './metal.js';
import { lathe } from './designs.js';
import { craft as ui } from './ui.js';
import { sfx, loop, stopLoops } from './audio.js';

export const black = T => { const t = clamp((T - 480) / 900, 0, 1.6), k = (t * t * 2.2 + t * .25) * 3.2; return [k * smooth(0, .35, t), k * .42 * smooth(.22, 1, t), k * .16 * smooth(.55, 1.4, t)]; };
let ENV = null; export function craftEnv() {
  return ENV ||= studioEnv([.2, .2, .22], [.085, .072, .064], [.02, .015, .012], [
    { p: [-8, 30, 12], s: [26, 13], c: [1, .95, .88], i: 6.5 }, { p: [-34, 8, 6], s: [9, 20], c: [.72, .84, 1], i: 4.2 }, { p: [30, 10, 12], s: [5, 22], c: [1, .76, .48], i: 6 }, { p: [6, 6, -34], s: [26, 3], c: [1, .7, .42], i: 3 }, { p: [16, 22, -20], s: [4, 4], c: [1, .9, .8], i: 26 }, { p: [-14, 14, 30], s: [3, 9], c: [1, .95, .9], i: 9 }, { p: [0, -20, 20], s: [30, 8], c: [.5, .3, .2], i: .5 }]);
}
const std = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });
export const M = { iron: () => mat('iron', { vc: false }), steel: () => M._s ||= std(0x9aa0a6, .24, 1), brass: () => mat('brass', { vc: false }), wood: () => mat('wood', { vc: false }), handle: () => M._h ||= mat('beam', { vc: false, color: 0xd09a68 }), dark: () => M._d ||= std(0x15110f, .7) };
export const add = (p, g, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
const cyl = (a, b, h, n = 24) => new THREE.CylinderGeometry(a, b, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
export { cyl, box };

export class Macro {
  constructor(o = {}) {
    const s = this.scene = new THREE.Scene(); this.camera = new THREE.PerspectiveCamera(o.fov || 32, 1.6, .2, 120); s.environment = craftEnv().pmrem; s.background = new THREE.Color(.006, .005, .004);
    this.cp = V3(0, 6, 11); this.cl = V3(0, 1, 0); this.look = V3(0, 1, 0); this.shake = 0; this.t = 0; this.ease = 3.2;
    const k = this.key = new THREE.SpotLight(0xffe6c4, 9, 60, .55, .7, 0); k.position.set(-6, 15, 9); k.castShadow = true; k.shadow.mapSize.set(2048, 2048); k.shadow.camera.near = 4; k.shadow.camera.far = 40; k.shadow.normalBias = .02; k.shadow.radius = 5; k.shadow.bias = -.0004; s.add(k, k.target);
    const r = this.rim = new THREE.DirectionalLight(0x9fc4ff, 1.1); r.position.set(9, 7, -9); s.add(r); this.fire = new THREE.PointLight(0xff7a2a, 0, 30, 1.2); this.fire.position.set(0, 1.4, 0); s.add(this.fire);
    this.sparks = new Particles(s, 900, true); this.dust = new Particles(s, 500, false); this.ray = new THREE.Raycaster(); this.plane = new THREE.Plane(V3(0, 1, 0), 0); if (o.set !== false) this.backdrop();
  }
  backdrop() {
    const s = this.scene, r = RNG(9); const g = new THREE.Group(); s.add(g); this.table = add(g, new THREE.PlaneGeometry(44, 20), mat('wood', { vc: false, rep: [9, 5], color: 0x7c6858 }), 0, 0, -1, -PI / 2);
    add(g, new THREE.PlaneGeometry(70, 34), mat('ashlar', { vc: false, rep: [8, 4], color: 0x7d6f64 }), 0, 6, -15); const em = (c, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(...c).multiplyScalar(i) });
    for (let x = 0; x < 3; x++) for (let y = 0; y < 3; y++) add(g, new THREE.PlaneGeometry(1.7, 2), em([.5, .68, 1], 1.5), -13 + x * 2, 5.4 + y * 2.3, -14.8).castShadow = false;
    add(g, box(26, .35, 2.4), M.handle(), 5, 5.2, -13.6); add(g, box(26, .35, 2.4), M.handle(), 5, 9.4, -13.6);
    for (let i = 0; i < 26; i++) { const x = -6 + (i % 13) * 1.75 + r() * .7, y = i < 13 ? 5.4 : 9.6, h = .7 + r() * 1.7, q = .25 + r() * .4; add(g, cyl(q * .8, q, h, 14), r() < .4 ? M.brass() : std(new THREE.Color().setHSL(r() * .15 + (r() < .3 ? .4 : 0), .4, .08 + r() * .16), .25), x, y + h / 2, -13.6 + r()); }
    for (const [x, y, z] of [[8.4, 5.9, -12.6], [-7.2, 1.1, -10], [13, 1.4, -8.5], [2.2, 10.1, -12.6], [-15, 1.2, -7]]) { const f = add(g, new THREE.SphereGeometry(.2, 10, 8), em([1, .52, .16], 16), x, y + .3, z); f.scale.y = 1.8; f.castShadow = false; add(g, cyl(.2, .22, 1, 12), std(0xe8dcc0, .6), x, y - .45, z); const l = new THREE.PointLight(0xff9040, 5, 14, 1.6); l.position.set(x, y + .5, z); if (g.children.length < 60) s.add(l); (this.candles ||= []).push(f, l); }
  }
  hitPlane(y = 0, out = V3()) { this.plane.set(V3(0, 1, 0), -y); this.ray.setFromCamera(input, this.camera); return this.ray.ray.intersectPlane(this.plane, out); }
  hitZ(z = 0, out = V3()) { this.plane.set(V3(0, 0, 1), -z); this.ray.setFromCamera(input, this.camera); return this.ray.ray.intersectPlane(this.plane, out); }
  hitMesh(m) { this.ray.setFromCamera(input, this.camera); return this.ray.intersectObject(m, false)[0]; }
  cam(p, l, snap) { this.cp.set(...p); this.cl.set(...l); if (snap) { this.camera.position.copy(this.cp); this.look.copy(this.cl); } }
  enter() { resetLook({ exposure: 1.05, bloom: .09, vig: .75, ao: .8, aoRad: .5, dof: this.dofA ?? 9, dofMax: 15 }); input.wantLock = false; }
  base(dt) {
    this.t += dt; const k = 1 - Math.exp(-this.ease * dt); this.camera.position.lerp(this.cp, k); this.look.lerp(this.cl, k); if (this.shake > .001) { this.shake *= Math.exp(-dt * 9); this.camera.position.x += (Math.random() - .5) * this.shake; this.camera.position.y += (Math.random() - .5) * this.shake; } this.camera.lookAt(this.look); this.camera.updateMatrixWorld();
    look.focus = damp(look.focus, this.focus || this.camera.position.distanceTo(this.look), 6, dt); this.sparks.update(dt); this.dust.update(dt); this.candles?.forEach((c, i) => { if (c.isLight) c.intensity = 5 * (.85 + .25 * noise3(this.t * 5, i, 0)); else c.scale.y = 1.8 + .4 * noise3(this.t * 6, i, 1); });
  }
  steam(x, y, z, n = 40, w = 1) { for (let i = 0; i < n; i++) this.dust.add(x + (Math.random() - .5) * 2 * w, y, z + (Math.random() - .5) * w, (Math.random() - .5) * 1.2, 1.4 + Math.random() * 3, (Math.random() - .5), { life: 1.2 + Math.random() * 1.6, size: .4, size1: 2.4, c: [.8, .82, .85], a: .1, drag: 1.1, fadeIn: .15 }); }
  spray(x, y, z, n, o = {}) { const { v = 4, c = [6, 3, .8], life = .6, size = .035, up = 1.5, g = 12, fl } = o; for (let i = 0; i < n; i++) { const a = Math.random() * TAU, q = v * (.3 + Math.random() * .7); this.sparks.add(x, y, z, Math.cos(a) * q, up * (.4 + Math.random()) * v * .5, Math.sin(a) * q, { life: life * (.4 + Math.random() * .8), size: size * (.6 + Math.random() * .9), c, c1: [c[0] * .4, c[1] * .15, 0], grav: g, floor: fl, bounce: .35 }); } }
  dispose() { stopLoops(); ui.hide(); this.scene.traverse(o => { if (o.geometry && o.isMesh && !o.userData.keep) o.geometry.dispose(); }); }
}

// The wall of the furnace: separate bricks, each cut to a wedge so that it fits its neighbours, with the mortar set back in the joints.
// Three courses laid along the wall, and one on top laid across it. Made once and kept.
let RING = null;
function ringGeo() {
  const r = RNG(31), P = [], N = [], U = [], C = [], I = [], R0 = 2.7, R1 = 3.5, Rm = 3.1, J = .034, e = .04; let nv = 0;
  // where to cut a side of half length h: close together at the rounded edges, even in between
  const cuts = (h, n) => { const k = [-h, -h + e * .35, -h + e]; for (let i = 1; i < n; i++) k.push(lerp(-h + e, h - e, i / n)); return k.concat([h - e, h - e * .35, h]); };
  const brick = (a0, n, y0, hy, seg) => {
    const D = TAU / n, half = [Rm * D / 2 - J / 2, hy / 2, (R1 - R0) / 2], K = half.map((h, i) => cuts(h, seg[i])), s = r() * 90, k = r(), jr = (r() - .5) * .028, jy = (r() - .5) * .014, ja = (r() - .5) * .006, uo = r() * 5, vo = r() * 5;
    const tone = k < .14 ? [.1, .052, .042] : k < .24 ? [.3, .14, .08] : [lerp(.19, .3, r()), lerp(.058, .088, r()), lerp(.03, .046, r())];
    for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
      const b = (ax + 1) % 3, c = (ax + 2) % 3, B = K[b], Q = K[c], v0 = nv; for (const bv of B) for (const cv of Q) {
        const p = [0, 0, 0]; p[ax] = sg * half[ax]; p[b] = bv; p[c] = cv; const q = p.map((v, i) => clamp(v, e - half[i], half[i] - e)), d = p.map((v, i) => v - q[i]), l = Math.hypot(...d) || 1, m = d.map(v => v / l), edge = 1 - Math.max(...m.map(Math.abs));
        const x = q.map((v, i) => v + m[i] * e), rough = noise3(x[0] * 5 + s, x[1] * 5, x[2] * 5), chip = Math.max(0, noise3(x[0] * 3.4 - s, x[1] * 3.4, x[2] * 3.4) - .3) * edge * .16, out = rough * .011 - chip; for (let i = 0; i < 3; i++) x[i] += m[i] * out;
        const R = Rm + x[2] + jr, th = a0 + ja + x[0] / half[0] * (D / 2 - J / 2 / R), sn = Math.sin(th), cs = Math.cos(th); P.push(sn * R, y0 + hy / 2 + x[1] + jy, cs * R); N.push(m[0] * cs + m[2] * sn, m[1], m[2] * cs - m[0] * sn);
        U.push((ax === 0 ? x[2] : x[0]) / 1.9 + uo, (ax === 1 ? x[2] : x[1]) / 1.9 + vo); const soot = lerp(.34, 1, smooth(R0 - .05, Rm + .15, R + rough * .22)), g = (.86 + .3 * rough + .22 * edge) * soot * (.8 + .2 * smooth(0, .5, y0 + x[1] + hy / 2)); C.push(tone[0] * g, tone[1] * g, tone[2] * g); nv++;
      }
      for (let i = 0; i < B.length - 1; i++) for (let j = 0; j < Q.length - 1; j++) { const o = v0 + i * Q.length + j, w = o + Q.length; sg > 0 ? I.push(o, w, w + 1, o, w + 1, o + 1) : I.push(o, w + 1, w, o, o + 1, w + 1); }
    }
  };
  for (let y = 0; y < 3; y++) for (let i = 0; i < 20; i++) brick((i + y * .5) / 20 * TAU, 20, y * .32, .32 - J, [7, 2, 4]); for (let i = 0; i < 42; i++) brick(i / 42 * TAU, 42, .96, .32 - J, [3, 2, 6]);
  const g = new THREE.BufferGeometry(), A = (n, a, k) => g.setAttribute(n, new THREE.BufferAttribute(new Float32Array(a), k)); A('position', P, 3); A('normal', N, 3); A('uv', U, 2); A('color', C, 3); g.setIndex(new THREE.BufferAttribute(new Uint32Array(I), 1)); return g;
}
function brickRing(H) {
  RING ||= [ringGeo(), new THREE.LatheGeometry([[2.74, 0], [2.74, 1.19], [2.76, 1.21], [3.44, 1.21], [3.46, 1.19], [3.46, 0]].map(p => new THREE.Vector2(...p)).reverse(), 96)];
  add(H, RING[0], mat('plaster', { norm: 1.5 })).userData.keep = 1; add(H, RING[1], mat('soil', { vc: false, rep: [14, 1], color: 0x8c8074, id: 'mortar' })).userData.keep = 1;
}

export class Smelt extends Macro {
  // o: {grams:{cu,ag,au,pt}, dirt 0..1, furnace:{max, k}, moldCap, stamp, onDone, onCancel}
  constructor(o) {
    super({ fov: 34 }); this.o = o; const al = this.al = alloy(o.grams); this.mass = Object.values(o.grams).reduce((a, b) => a + b, 0); this.phase = 'melt'; this.air = .15; this.fireT = 500; this.over = 0; this.cam([0, 7.4, 5.6], [0, .75, 0], true);
    const s = this.scene, W = this.world = new THREE.Group(); s.add(W); const H = this.hearth = new THREE.Group(); W.add(H);
    brickRing(H); add(H, cyl(3, 3, .1), M.dark(), 0, .02, 0);
    const cg = new THREE.IcosahedronGeometry(.36, 2); { const p = cg.attributes.position; for (let i = 0; i < p.count; i++) { const v = V3().fromBufferAttribute(p, i), k = 1 + .5 * noise3(v.x * 4, v.y * 4, v.z * 4); p.setXYZ(i, v.x * k, v.y * k * .8, v.z * k); } cg.computeVertexNormals(); }
    const cm = this.coalM = std(0x14100e, .95); cm.userData.u = { uF: { value: .2 }, uT: { value: 0 } }; cm.onBeforeCompile = q => { Object.assign(q.uniforms, cm.userData.u); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(instanceMatrix*vec4(position,1.)).xyz;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float uF,uT;' + GLSL_NOISE).replace('#include <emissivemap_fragment>', 'float n=pFbm(vW*3.1+vec3(0.,-uT*.25,0.));float n2=pFbm(vW*9.);float g=smoothstep(.72-.26*uF,1.02-.2*uF,n*.8+n2*.55);float up=smoothstep(1.5,.2,vW.y);totalEmissiveRadiance+=pBlack(560.+uF*520.*g+g*120.)*g*(.16+.5*up*uF);'); };
    const N = 230, I = this.coals = new THREE.InstancedMesh(cg, cm, N), r = RNG(4), d = new THREE.Object3D(); for (let i = 0; i < N; i++) { const a = r() * TAU, lay = r(), q = lerp(1.5 + lay * .36, 2.7, r()); d.position.set(Math.sin(a) * q, .2 + lay * .75 * (1.1 - (q - 1.35) * .3), Math.cos(a) * q); d.rotation.set(r() * 6, r() * 6, r() * 6); d.scale.setScalar(.6 + r() * .75); d.updateMatrix(); I.setMatrixAt(i, d.matrix); } I.receiveShadow = true; H.add(I);
    // crucible
    const C = this.cru = new THREE.Group(); W.add(C); const cr = lathe([[0, 0], [.78, 0], [1.02, .28], [1.32, 1], [1.42, 1.62], [1.4, 1.7], [1.3, 1.71], [1.23, 1.62], [1.2, 1.1], [.98, .45], [.5, .2], [0, .16]], 64); { const p = cr.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i), z = p.getZ(i), a = Math.atan2(z, x), k = Math.exp(-a * a * 14) * smooth(1.1, 1.7, y); if (x > 0) { p.setX(i, x + k * .24); p.setY(i, y - k * .1); } cr.attributes.uv.setY(i, y * .5); } cr.computeVertexNormals(); }
    this.cruM = mat('rock', { vc: false, rep: [4, 2], color: 0x6a5a50, id: 'cru', norm: .6 }); this.cruM.side = THREE.DoubleSide; add(C, cr, this.cruM);
    const fl = (x, z) => { const q = Math.hypot(x, z); return .17 + .24 * (q / .95) ** 2 + (q > .95 ? ((q - .95) / .23) ** 1.6 * .7 : 0); };
    const F = this.F = new Molten({ nx: 92, nz: 92, sx: 1.24, sz: 1.24, al, inside: (x, z) => Math.hypot(x, z) < 1.17, floor: fl }); F.addNuggets(clamp(Math.round(5 + this.mass / 9), 6, 15), clamp(.24 + this.mass / 480, .26, .46), Math.round(this.mass * 13)); F.sync(); C.add(F.mesh);
    // skimmer
    const K = this.skimmer = new THREE.Group(); add(K, cyl(.34, .3, .05, 24), M.iron(), 0, .02, 0); add(K, cyl(.04, .05, 6, 8), M.iron(), 1.55, 2.4, 1.2, .42, 0, -.55); K.visible = false; s.add(K);
    ui.show('The furnace', `${al.name}, ${this.mass.toFixed(0)} grams`, ['Melt', 'Skim', 'Pour', 'Cool', 'Stamp']); ui.step(0); ui.hint('Hold the mouse button to work the bellows. Bring the metal into the green and keep it there.'); ui.buttons([{ label: 'Leave the furnace', fn: () => o.onCancel?.() }]); this.can = al.mp + 40 < o.furnace.max; if (!this.can) ui.hint(`This furnace cannot reach ${Math.round(al.mp)}°. You need better bellows.`);
  }
  update(dt) {
    const o = this.o, F = this.F, al = this.al, mp = al.mp; if (this.phase === 'melt' || this.phase === 'skim') {
      if (this.phase === 'melt') { const hold = input.down || input.k.Space; this.air = clamp(this.air + (hold ? .55 : -.24) * dt, .08, 1); loop('bellows', hold ? .5 + .4 * Math.sin(this.t * 7) : 0, .8 + this.air * .5); const mx = o.furnace.max + 120; this.fireT = damp(this.fireT, 520 + (mx - 520) * this.air, 1.5, dt); } else { this.fireT = damp(this.fireT, mp + 190, 1.4, dt); loop('bellows', 0); }
      F.update(dt, { wall: this.fireT, k: .62 * (o.furnace.k || 1), rad: 0 }); const T = F.temp; loop('fire', .35 + this.air * .6);
      const mx = mp + 420; if (this.phase === 'melt') { ui.gauge('t', { label: 'Metal', v: T / mx, zone: [(mp + 25) / mx, (mp + 200) / mx], text: Math.round(T) + '°' }); ui.gauge('f', { label: 'Fire', v: (this.fireT - 400) / (o.furnace.max - 280), text: Math.round(this.fireT) + '°' }); if (T > mp + 215) { this.over += dt; if (!this.warned || this.t - this.warned > 3) { this.warned = this.t; ui.flash('Too hot: metal is burning off', 'bad'); } }
        const L = F.liquid; if (L > .04 && L < .9) ui.hint('It is starting to slump. Keep the fire up until the last lumps go under.'); if (L > .985 && T > mp + 20) { this.phase = 'skim'; ui.step(1); ui.gauge('f', null); this.skimmer.visible = true; this.dr0 = o.dirt; this.fluxed = 0; sfx('good'); for (let i = 0; i < 40; i++) this.sparks.add((Math.random() - .5) * 1.4, 3 + Math.random(), (Math.random() - .5) * 1.4, 0, -3, 0, { life: .8, size: .05, c: [1.4, 1.4, 1.3], grav: 6, floor: .9 }); ui.hint('Borax draws the dirt to the surface. Drag the skimmer across the black crust to lift it off.'); ui.buttons([{ label: 'Pour it', fn: () => this.toPour(), pri: 1 }]); } }
      if (this.phase === 'skim') { this.fluxed += dt; if (this.fluxed < 3.4) F.spreadDross(.7, dt, .35 + o.dirt * 1.5); const p = this.hitPlane(.9); if (p) { const q = Math.hypot(p.x, p.z); if (q > .98) { p.x *= .98 / q; p.z *= .98 / q; } input.lift = 34; const dn = input.down; this.skimmer.position.set(p.x, dn ? .74 : 1.25, p.z); if (dn) { const g = F.skim(p.x, p.z, .36); F.stir(p.x, p.z, dt * 3); if (g > .02) { if (!this.sk || this.t - this.sk > .09) { this.sk = this.t; sfx('file'); } for (let i = 0; i < 2; i++) this.dust.add(p.x, .9, p.z, 1 + Math.random(), 2.4, 1 + Math.random(), { life: .8, size: .07, c: [.05, .04, .04], a: 1, grav: 9 }); } } }
        const d = F.dross(); this.clean = d; ui.gauge('t', { label: 'Metal', v: T / mx, zone: [(mp + 25) / mx, (mp + 200) / mx], text: Math.round(T) + '°' }); ui.gauge('d', { label: 'Dross on the surface', v: d * 1.6, zone: [0, .07], text: d < .045 ? 'Clean' : d < .2 ? 'A little' : 'Heavy' }); if (d < .045 && this.fluxed > 3.6 && !this.said) { this.said = 1; ui.flash('Mirror clean'); ui.hint('Look at that. Pour while it is hot.'); } }
      const f = smooth(500, 1500, this.fireT); this.coalM.userData.u.uF.value = f; this.coalM.userData.u.uT.value = this.t; const [a, b, c] = black(this.fireT * .82); this.cruM.emissive.setRGB(a * .022, b * .018, c * .014); this.fire.intensity = 2 + f * 7 * (.9 + .14 * noise3(this.t * 7, 0, 0)); this.fire.position.set(0, 1.5, 0); look.haze = f * 1.1; look.hazeBox.set(.5, .62, .3, .4);
      if (Math.random() < f * dt * 60) { const g = Math.random() * TAU, q = 1.4 + Math.random() * 1.2; this.sparks.add(Math.sin(g) * q, .7, Math.cos(g) * q, (Math.random() - .5) * .5, 1.6 + f * 2, (Math.random() - .5) * .5, { life: .35 + Math.random() * .35, size: .55, size1: .1, c: [.9, .26, .04], c1: [.5, .06, 0], a: .16, fadeIn: .2 }); if (Math.random() < .25) this.sparks.add(Math.sin(g) * q, .9, Math.cos(g) * q, (Math.random() - .5) * 1.5, 2.6 + Math.random() * 3, (Math.random() - .5) * 1.5, { life: 1 + Math.random(), size: .035, c: [7, 2.6, .5], c1: [2, .3, 0], drag: .6 }); }
    } else if (this.phase === 'pour') this.pour(dt); else if (this.phase === 'cool') this.cool(dt); else if (this.phase === 'ingot') this.ingot(dt);
    this.base(dt);
  }
  toPour() {
    if (this.phase !== 'skim') return; this.phase = 'pour'; this.purity = clamp(1 - Math.max(0, this.clean - .03) * 1.4 - this.o.dirt * .05); this.skimmer.visible = false; ui.clear(); ui.step(2); ui.buttons([]); ui.hint('Hold the mouse button to tip the crucible, let go to ease it back. A steady stream makes a sound ingot.'); stopLoops(); loop('fire', .2); look.haze = .4; this.hearth.visible = false; this.fire.intensity = 5;
    const al = this.al, s = this.scene, G = this.mold = new THREE.Group(); s.add(G); G.position.set(1.05, 0, 0); const im = std(0x37332f, .5, .8), sx = 1.5, sz = .62, d = .86, w = .34; add(G, box(sx * 2 + w * 2, .3, sz * 2 + w * 2), im, 0, .15, 0); for (const z of [-1, 1]) add(G, box(sx * 2 + w * 2, d, w), im, 0, .3 + d / 2, z * (sz + w / 2)); for (const x of [-1, 1]) add(G, box(w, d, sz * 2), im, x * (sx + w / 2), .3 + d / 2, 0); add(G, box(.5, .24, .5), im, -sx - w - .2, .5, 0); add(G, box(.5, .24, .5), im, sx + w + .2, .5, 0);
    const m = this.MF = new Molten({ nx: 104, nz: 46, sx, sz, al, sink: .06, inside: (x, z) => { const a = Math.abs(x) / (sx * .995), b = Math.abs(z) / (sz * .99); return a ** 14 + b ** 10 < 1; }, floor: () => 0 }); m.mesh.position.y = .3; m.V = 0; G.add(m.mesh); this.moldD = d;
    this.stream = new Stream(al); s.add(this.stream.mesh); this.vol = p => p.volume() * p.dx * p.dz; this.V0 = this.vol(this.F); this.F.dr.fill(0); const fill = clamp(.42 + .4 * this.mass / this.o.moldCap, .4, .84); this.scale = fill * d * (sx * 2 * sz * 2 * .97) / this.V0;
    this.tilt = 0; this.tv = 0; this.poured = 0; this.flowOK = 0; this.flowT = 0; this.spill = 0; this.lip = V3(1.05 - 1.15, 3.5, 0); this.Tm = this.F.temp; this.F.mesh.visible = false; this.pool = new Pool(al, this.V0, this.lip); s.add(this.pool.mesh);
    const T = this.tongs = new THREE.Group(); for (const z of [-1, 1]) { add(T, box(4.6, .12, .12), M.iron(), -3.4, 1.05, z * .5, 0, z * -.12); } add(T, new THREE.TorusGeometry(1.3, .08, 8, 40), M.iron(), 0, 1.05, 0, PI / 2); this.cru.add(T); this.cam([1.9, 6.1, 8.4], [.5, 1.75, 0]); this.placeCru();
  }
  placeCru() { const a = -this.tilt, lx = 1.55, ly = 1.6; this.cru.rotation.z = a; this.cru.position.set(this.lip.x - (lx * Math.cos(a) - ly * Math.sin(a)), this.lip.y - (lx * Math.sin(a) + ly * Math.cos(a)), 0); }
  pour(dt) {
    const m = this.MF, P = this.pool, near = smooth(-.5, -.06, (P.level ?? 0) - P.crest(this.tilt)); this.tv = damp(this.tv, input.down ? lerp(.46, .15, near) : -lerp(.5, .22, near), 7, dt); this.tilt = clamp(this.tilt + this.tv * dt, 0, 1.66); this.placeCru(); this.Tm -= dt * 5;
    const v = P.update(dt, this.tilt, this.cru, this.Tm, this.t), rate = v / this.V0 / dt, T = this.Tm; this.rate = damp(this.rate || 0, rate, 9, dt); const rad = clamp(Math.sqrt(this.rate) * .27, 0, .24); const hitY = .3 + (m.V ? m.V / m.N * 1.1 : 0); const e = this.stream.update(P, .75 + this.rate * 1.1, hitY, this.rate > .004 ? rad : 0, T, this.t);
    if (v > 0 && e) { const lx = e.x - 1.05, ok = Math.abs(lx) < 1.4; this.poured += v; if (ok) m.pour(lx, noise3(this.t * 3, 0, 0) * .08, v * this.scale / (m.dx * m.dz), T, .17); else this.spill += v / this.V0; if (Math.random() < dt * (10 + this.rate * 120)) this.spray(e.x, hitY + .05, 0, 1 + Math.floor(this.rate * 9), { v: 1.6 + this.rate * 4, c: [9, 4.2, .9], life: .5, size: .03, fl: .05 }); }
    m.update(dt, { wall: Math.max(700, this.al.mp - 364), k: .03, rad: .004 * Math.min(1, 1064 / this.al.mp), iters: 26, level: 3 }); /* a hotter metal still gets as long to level out as gold does */ loop('pour', clamp(this.rate * 3.2), .7 + this.rate); const lo = .07, hi = .24; if (this.rate > .012) { this.flowT += dt; if (this.rate > lo && this.rate < hi) this.flowOK += dt; else if (this.rate > hi * 1.5 && (!this.wn || this.t - this.wn > 1.5)) { this.wn = this.t; ui.flash('Splashing: ease back', 'bad'); this.spill += .004; } }
    ui.gauge('r', { label: 'Stream', v: this.rate / .42, zone: [lo / .42, hi / .42], text: this.rate < .012 ? 'Nothing yet' : this.rate < lo ? 'Thin' : this.rate < hi ? 'Steady' : 'Too fast' }); const left = P.V / this.V0; ui.gauge('l', { label: 'Left in the crucible', v: left, text: Math.round(left * 100) + '%' }); this.fire.position.set(1.1, 2.4, 1.4); this.fire.intensity = 2 + smooth(500, 1200, m.temp) * 6; const [a, b, c] = black(860); this.cruM.emissive.setRGB(a * .03, b * .03, c * .03);
    if (left < .035 && this.poured > 0) { this.phase = 'cool'; this.poring = clamp(this.flowOK / Math.max(.5, this.flowT)); ui.clear(); ui.step(3); this.stream.mesh.visible = P.mesh.visible = false; loop('pour', 0); this.coolT = 0; ui.flash(this.poring > .8 ? 'A beautiful pour' : this.poring > .5 ? 'A fair pour' : 'A rough pour', this.poring > .5 ? 'good' : 'bad'); ui.hint('Watch it take. The edges freeze first, the heart last.'); this.cam([1.05, 4.7, 4.6], [1.05, .75, 0]); }
  }
  cool(dt) {
    const m = this.MF; this.coolT += dt; this.cru.position.x -= dt * 5; this.cru.position.y += dt * 2; const q = this.quench ? 1 : 0; m.update(dt, { wall: q ? 30 : m.liquid > .01 ? Math.max(210, this.al.mp - 854) : 210, k: q ? 1.7 : m.liquid > .01 ? .055 : .16, rad: q ? 1.6 : m.liquid > .01 ? .016 : .055, iters: 12 }); this.fire.position.set(1.05, 1.8, .8); this.fire.intensity = smooth(520, 1250, m.temp) * 8;
    ui.gauge('t', { label: 'Ingot', v: (m.temp - 20) / 1400, text: Math.round(m.temp) + '°' }); if (!this.quench && m.liquid < .01 && m.temp < this.al.mp - 60) { if (!this.qb) { this.qb = 1; ui.hint('Solid all the way through. Quench it, or let it cool on its own.'); ui.buttons([{ label: 'Quench it', pri: 1, key: 'Space', code: 'Space', fn: () => { this.quench = 1; sfx('hiss', 2.2); this.steam(1.05, .9, 0, 90, 1.6); ui.buttons([]); } }]); } }
    if (this.quench && Math.random() < dt * 40 && m.temp > 120) this.steam(1.05, 1, 0, 2, 1.4); if (m.temp < (this.quench ? 90 : 420)) this.toIngot();
  }
  toIngot() {
    this.phase = 'ingot'; this.it = 0; ui.clear(); ui.step(4); ui.buttons([]); ui.hint('Click to strike your mark.'); const m = this.MF, U = 60, V = 26, pos = [], idx = []; const sq = (u, v) => { const a = 1.5 * .985, b = .62 * .985; return [a * Math.sign(u) * Math.pow(Math.abs(u), 1), b * v]; };
    const samp = (x, z) => { const i = clamp((x + m.sx) / m.dx, 1, m.nx - 2.01), j = clamp((z + m.sz) / m.dz, 1, m.nz - 2.01), a = Math.floor(i), b = Math.floor(j), g = (p, q) => { let n = q * m.nx + p; while (!m.in[n]) { p += p < m.nx / 2 ? 1 : -1; q += q < m.nz / 2 ? 1 : -1; n = q * m.nx + p; } return m.h[n]; }; return lerp(lerp(g(a, b), g(a + 1, b), i - a), lerp(g(a, b + 1), g(a + 1, b + 1), i - a), j - b); };
    for (let j = 0; j <= V; j++) for (let i = 0; i <= U; i++) { const u = i / U * 2 - 1, v = j / V * 2 - 1, [x, z] = sq(u, v), e = Math.max(Math.abs(u) ** 26, Math.abs(v) ** 12); pos.push(x * (1 - e * .012), Math.max(.03, samp(x, z)) - e * .05, z * (1 - e * .03)); if (i < U && j < V) { const n = j * (U + 1) + i; idx.push(n, n + U + 1, n + 1, n + 1, n + U + 1, n + U + 2); } }
    const loopI = []; for (let i = 0; i < U; i++) loopI.push(i); for (let j = 0; j < V; j++) loopI.push(j * (U + 1) + U); for (let i = U; i > 0; i--) loopI.push(V * (U + 1) + i); for (let j = V; j > 0; j--) loopI.push(j * (U + 1)); const n0 = pos.length / 3, L = loopI.length; for (let k = 0; k <= 4; k++) for (const q of loopI) { const x = pos[q * 3], y = pos[q * 3 + 1], z = pos[q * 3 + 2], t = k / 4; pos.push(x * lerp(1.004, .93, t), lerp(y - .01, 0, t), z * lerp(1.01, .84, t)); } for (let k = 0; k < 4; k++) for (let i = 0; i < L; i++) { const a = n0 + k * L + i, b = n0 + k * L + (i + 1) % L; idx.push(a, b, a + L, b, b + L, a + L); } const c = pos.length / 3; pos.push(0, 0, 0); for (let i = 0; i < L; i++) idx.push(c, n0 + 4 * L + i, n0 + 4 * L + (i + 1) % L);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); const mt = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .2, color: new THREE.Color(...this.al.c), side: THREE.DoubleSide }); mt.onBeforeCompile = q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;' + GLSL_NOISE).replace('#include <roughnessmap_fragment>', 'float nn=pFbm(vOb*5.);float roughnessFactor=.13+.3*nn;diffuseColor.rgb*=.8+.35*nn;').replace('#include <normal_fragment_maps>', '{float b=pFbm(vOb*7.),e=.06;vec3 g=vec3(pFbm(vOb*7.+vec3(e,0,0))-b,pFbm(vOb*7.+vec3(0,e,0))-b,pFbm(vOb*7.+vec3(0,0,e))-b)/e;normal=normalize(normal-(viewMatrix*vec4(g*.12,0.)).xyz);}'); };
    const I = this.ing = new THREE.Group(); const me = add(I, g, mt); this.topY = samp(0, 0); I.position.set(1.05, .3, 0); this.scene.add(I); m.mesh.visible = false; this.cam([1.05, 4.5, 5.4], [1.05, 1.25, 0]); this.key.intensity = 13; sfx('dull');
    const P = this.punch = new THREE.Group(); add(P, cyl(.16, .2, .3, 20), M.steel(), 0, .15, 0); add(P, cyl(.2, .2, 2.4, 16), M.steel(), 0, 1.5, 0); P.visible = false; I.add(P);
  }
  mark() {
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'); x.fillStyle = '#808080'; x.fillRect(0, 0, 256, 256); const ring = (r, w, s) => { x.strokeStyle = s; x.lineWidth = w; x.beginPath(); x.arc(128, 128, r, 0, 7); x.stroke(); }; ring(112, 10, '#202020'); ring(98, 4, '#d0d0d0'); x.fillStyle = '#1c1c1c'; x.font = '700 118px Georgia'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText((this.o.stamp || 'M').slice(0, 2), 128, 134); const t = new THREE.CanvasTexture(c);
    const m = new THREE.MeshStandardMaterial({ metalness: 1, roughness: .32, color: new THREE.Color(...this.al.c).multiplyScalar(.78), bumpMap: t, bumpScale: 9, alphaMap: null }); const d = add(this.ing, new THREE.CircleGeometry(.27, 40), m, 0, this.topY + .014, 0, -PI / 2); return d;
  }
  ingot(dt) {
    this.it += dt; const I = this.ing; if (this.it < 1.4) I.position.y = lerp(.3, 1.75, smooth(0, 1.2, this.it)); if (!this.struck) { I.rotation.y = .25 * Math.sin(this.t * .7); I.rotation.x = .32; this.punch.visible = this.it > 1; this.punch.position.y = this.topY + .55 + .08 * Math.sin(this.t * 3); if (this.it > 1.1 && (input.press || input.hit.Space)) { this.struck = this.t; sfx('hammer', 1.3); this.punch.position.y = this.topY; this.shake = .25; const w = I.localToWorld(V3(0, this.topY, 0)); this.spray(w.x, w.y, w.z, 26, { v: 3 }); this.mark(); } }
    else { const q = this.t - this.struck; this.punch.position.y = this.topY + smooth(.1, .8, q) * 5; if (q > .9) this.punch.visible = false; I.rotation.y += dt * .7; if (q > .9 && !this.shown) { this.shown = 1; const keep = 1 - clamp(this.spill + this.over * .006, 0, .25), mass = this.mass * keep; const Q = clamp(.35 * this.purity + .45 * this.poring + .2 * (1 - clamp(this.over / 8))); this.res = { comp: this.al.f, mass: Math.round(mass * 10) / 10, q: Q }; sfx('done'); ui.reveal({ name: this.al.name, grade: Q > .88 ? 'Flawless bar' : Q > .7 ? 'Sound bar' : Q > .45 ? 'Serviceable bar' : 'Rough bar', text: `${mass.toFixed(1)} grams${keep < .985 ? `, ${(this.mass - mass).toFixed(1)} lost in the working` : ', nothing lost'}. Softens at ${Math.round(this.al.mp)}°.`, buttons: [{ label: 'Take the ingot', pri: 1, key: 'E', code: 'KeyE', fn: () => this.o.onDone(this.res) }] }); } }
    this.fire.intensity = 0;
  }
  dispose() { super.dispose(); this.F.dispose(); this.MF?.dispose(); this.pool?.dispose(); }
}
