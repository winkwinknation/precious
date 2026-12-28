// Open country that you can walk through: hills, paths, water, and hundreds of trees. Hollin End (hollin.js) and every part of the forest (forest.js) are made of this.
// Trees close by are real shapes, those further away are pictures of the same trees. What grows on the ground follows you around. The sky and the sun are the city's own.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, uTime, input, look, resetLook, Walker, Particles, pad, quality, upClose } from './core.js';
import { maps, light, noise } from './tex.js';
import { Builder, Solids, MATS } from './world.js';
import * as Gr from './green.js';
import { TREE, grow, barkOf, shine } from './trees.js';
import { hud } from './ui.js';
import { sfx, stopLoops, setArea } from './audio.js';
import { S } from './state.js';
import { Person, CAST, short } from './people.js';

export const hash = (x, z, s = 0) => { let h = (Math.imul(x | 0, 374761393) + Math.imul(z | 0, 668265263) + Math.imul(s | 0, 1274126177)) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
const PH = 12, PW = 11; // how high and how wide the picture of a tree is
const KEEP = new Map(); // shapes and pictures of trees, made once and lent to whichever place is on
const shape = (k, v) => { const id = k + v + light(); let g = KEEP.get(id); if (!g) { g = grow(k, v + 1); for (const q of [g.wood, g.leaf]) if (q) q.userData.keep = 1; KEEP.set(id, g); } return g; };
export const treeShape = shape;
// How a tree stands. lq: the way it leans, if it leans (treeread.js)
export function upright(t, O) { O.position.set(t.x, t.y, t.z); O.rotation.set((t.c - .5) * .05, t.a || 0, (t.c * 7 % 1 - .5) * .05); if (t.lq) O.quaternion.premultiply(t.lq); O.scale.set(t.s, t.s * (.95 + t.c * .1), t.s); }

// ---------- the ground ----------
// aP: path, fallen leaves, rock, wet
function groundMat(o) {
  const G = maps('grass'), S0 = maps('soil'), L = maps('litter'), R = maps('rock'), low = light(), m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .7 }), c = k => new THREE.Color(...k); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uG: { value: G.map }, uGn: { value: G.normalMap }, uS: { value: S0.map }, uSn: { value: S0.normalMap }, uL: { value: L.map }, uLn: { value: L.normalMap }, uR: { value: R.map }, uRn: { value: R.normalMap }, uN: { value: noise() }, cG: { value: c(o.grass || [.9, 1, .7]) }, cL: { value: c(o.litter || [1, 1, 1]) }, cS: { value: c(o.soil || [1, .9, .75]) }, cR: { value: c(o.rock || [1, 1, 1]) }, cM: { value: c(o.moss || [.42, .58, .16]) }, uMo: { value: o.mossy ?? .5 } });
    s.vertexShader = 'attribute vec4 aP;varying vec4 vP;varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvP=aP;vW=position;');
    s.fragmentShader = `uniform sampler2D uG,uGn,uS,uSn,uL,uLn,uR,uRn,uN;uniform vec3 cG,cL,cS,cR,cM;uniform float uMo;varying vec4 vP;varying vec3 vW;vec3 gT;float gW;\n` + s.fragmentShader.replace('#include <map_fragment>', `
    {vec2 q=vW.xz;vec4 a=texture2D(uN,q*.013),b=texture2D(uN,q*.067),d=texture2D(uN,q*.31);
     float li=smoothstep(.38,.62,vP.y+(a.r-.5)*.5+(b.g-.5)*.7+(d.b-.5)*.25),pa=smoothstep(.36,.60,vP.x+(b.r-.5)*.35+(d.g-.5)*.22),ro=smoothstep(.42,.58,vP.z+(b.b-.5)*.4+(d.r-.5)*.3),mo=smoothstep(.5,.66,a.g*.5+b.a*.35+d.b*.2)*uMo*(1.-pa);
     vec3 g=texture2D(uG,q/2.3).rgb*cG*mix(.72,1.22,b.r)*mix(vec3(1.),vec3(1.18,1.02,.72),smoothstep(.45,.7,a.b));
     vec3 l=mix(texture2D(uL,q/1.9).rgb,texture2D(uL,q.yx/2.7+.31).rgb,step(.5,d.g))*cL*mix(.7,1.2,b.g);
     vec3 s=texture2D(uS,q/2.1).rgb*cS*mix(.8,1.15,b.b);vec3 r=texture2D(uR,q/2.9+vW.y*.21).rgb*cR;
     vec3 c=mix(g,l,li);c=mix(c,g*.35+cM*mix(.5,1.,d.r)*.42,mo);c=mix(c,s,pa);c=mix(c,mix(r,r*.5+cM*.22,mo*.8),ro);c*=mix(1.,.42,vP.w);
     vec3 n=mix(texture2D(uGn,q/2.3).xyz,texture2D(uLn,q/1.9).xyz,li);n=mix(n,texture2D(uSn,q/2.1).xyz,pa);n=mix(n,texture2D(uRn,q/2.9+vW.y*.21).xyz,ro);gT=n*2.-1.;gW=vP.w;diffuseColor.rgb*=c;}`)
      .replace('#include <normal_fragment_maps>', `{float fd=1.-smoothstep(14.,46.,distance(vW,cameraPosition));vec3 N=normalize((vec4(normal,0.)*viewMatrix).xyz);N=normalize(N+vec3(gT.x,0.,-gT.y)*${low ? '.5' : '.75'}*fd);normal=normalize((viewMatrix*vec4(N,0.)).xyz);nonPerturbedNormal=normal;}`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.96,.32,smoothstep(.45,1.,gW));').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.specularF90=mix(.12,1.,smoothstep(.45,1.,gW));'); }; m.customProgramCacheKey = () => 'country' + low; return m;
}
// ---------- still water ----------
export function waterMat(o = {}) {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(...(o.c || [.035, .05, .035])), roughness: .07, metalness: 0, transparent: true, opacity: o.a ?? .86, envMapIntensity: 1.35 }); m.onBeforeCompile = s => { s.uniforms.uT = uTime; s.uniforms.uN = { value: noise() }; s.vertexShader = 'varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = 'uniform sampler2D uN;uniform float uT;varying vec3 vW;\n' + s.fragmentShader.replace('#include <normal_fragment_maps>', `{vec2 q=vW.xz,f=vec2(${(o.flow || [.012, .008]).map(v => v.toFixed(4)).join(',')})*uT;float e=.05;vec2 p1=q*.09+f,p2=q*.031-f*.6;
      float h=texture2D(uN,p1).b+texture2D(uN,p2).g*1.4,hx=texture2D(uN,p1+vec2(e*.2,0.)).b+texture2D(uN,p2+vec2(e*.2,0.)).g*1.4,hz=texture2D(uN,p1+vec2(0.,e*.2)).b+texture2D(uN,p2+vec2(0.,e*.2)).g*1.4;vec3 N=normalize(vec3((h-hx)*${(o.k || .55).toFixed(2)},1.,(h-hz)*${(o.k || .55).toFixed(2)}));normal=normalize((viewMatrix*vec4(N,0.)).xyz);nonPerturbedNormal=normal;}`); }; m.customProgramCacheKey = () => 'pond' + (o.k || '') + (o.flow || ''); return m;
}

// ---------- what grows on the ground ----------
// kind: [picture, how many cards, height, spread, lean]
const CLUMP = { grass: ['grass', 5, .3, .42, .16], tall: ['grass2', 5, .5, .42, .14], fern: ['fern', 8, .5, .4, .8], bigfern: ['fern', 11, 1.05, .52, 1.05], nettle: ['nettle', 3, .75, .5, .06], dandy: ['dandy', 3, .3, .42, .1], celan: ['celan', 3, .34, .42, .1], bramble: ['ivy1', 6, .7, .8, .6], sapling: ['leaf1', 5, .95, .55, .35], shrub: ['leaf2', 8, 1.15, .8, .5], heath: ['box1', 5, .42, .5, .4], reed: ['grass2', 5, 1.35, .42, .06], pinelet: ['pine1', 6, .7, .5, .8] };
const LUM = { grass: 1.75, tall: 1.6, reed: 1.5, fern: 1.25, bigfern: 1.3, sapling: .74 }; // some of the pictures are darker than others
const clump = (k, seed = 1) => { const id = 'c' + k + seed; let g = KEEP.get(id); if (g) return g; const [cell, n, h, w, lean] = CLUMP[k], r = RNG(seed * 41 + k.length), q = Gr.quadGeo(); for (let i = 0; i < n; i++) { const a = i / n * TAU + r() * .8, l = lean * (.6 + r() * .7), H = h * (.75 + r() * .5) / 2, X = w * (.75 + r() * .5) / 2, up = V3(Math.sin(a) * Math.sin(l), Math.cos(l), Math.cos(a) * Math.sin(l)).multiplyScalar(H), ri = V3(Math.cos(a), 0, -Math.sin(a)).multiplyScalar(X), o = V3(Math.sin(a), 0, Math.cos(a)).multiplyScalar(lean > .3 ? .02 : (r() - .3) * w * .3), v = .8 + r() * .35, on = cell === 'fern' /* the picture of a frond lies on its side */; q.add(cell, o.clone().add(up).add(V3(0, -.03, 0)), on ? up : ri, on ? ri : up, V3(Math.sin(a) * .3, 1, Math.cos(a) * .3).normalize(), [v, v, v]); } g = q.geo(); g.userData.keep = 1; KEEP.set(id, g); return g; };

export class Country {
  // o: { city, use(id, i), seed }  def: { size, seg, H(x, z), P(x, z, y) -> [path, leaves, rock, wet], ground{}, trees: [{ k, x, z, s, a }], far: [...], under: [[kind, how often, size, [r,g,b]]], dens(x, z), water: { y, ... }, fog, bound(x, z, r) }
  constructor(o) {
    this.o = o; this.t = 0; this.hot = []; this.r = RNG((o.seed || 1) * 77 + 5); const s = this.scene = new THREE.Scene(), c = this.city = o.city, D = this.def = this.make(o), lo = this.lo = light(); this.camera = new THREE.PerspectiveCamera(66, 1.6, .06, 900); s.add(this.camera); this.H = D.H;
    this.dome = new THREE.Mesh(c.dome.geometry, c.dome.material); this.dome.frustumCulled = false; this.dome.renderOrder = -10; this.dome.scale.setScalar(.8); s.add(this.dome); if (D.land) { const l = new THREE.Mesh(c.land.geometry, c.land.material); l.position.set(...D.land); s.add(l); }
    const sun = this.sun = new THREE.DirectionalLight(0xffffff, 3), n = { low: 1024, medium: 2048, high: 4096 }[quality.level] || 2048, w = this.sw = lo ? 24 : 38; sun.castShadow = true; sun.shadow.mapSize.set(n, n); Object.assign(sun.shadow.camera, { left: -w, right: w, top: w, bottom: -w, near: 1, far: 190 }); sun.shadow.bias = -.0005; sun.shadow.normalBias = .05; sun.shadow.intensity = .88; s.add(sun, sun.target); s.add(this.hemi = new THREE.HemisphereLight(0xaec4e0, 0x4a4a2c, .4)); this.lampL = (D.lamps || []).slice(0, lo ? 3 : 6).map(([x, y, z, k = 9]) => { const l = new THREE.PointLight(0xffb060, 0, 13, 1.6); l.position.set(x, y, z); l.userData.k = k; s.add(l); return l; }); s.add(this.glim = new THREE.PointLight(0xffe6b4, 0, 17, 1.6)); pad(s, 8);
    this.terrain(); this.b = new Builder(24); this.solids = new Solids([], (x, z, y) => this.stand ? this.stand(x, z, y) : this.floor(x, z), 8); this.fx = new Particles(s, 300, true); this.sparks = this.fx; this.dust = new Particles(s, 620, false); this.dyn = new THREE.Group(); s.add(this.dyn); D.build?.(this.b, this); this.b.build(s, { noCast: ['grass', 'flag', 'cobble', 'pane', 'glass', 'hole', 'leaf'] }); for (const q of this.b.boxes) this.solids.add(q); this.forest(); this.growth(); if (D.water) this.pond(D.water);
    this.w = new Walker({ speed: 3.1 * (o.quick || 1), run: 5.7 * (o.quick || 1), eye: 1.6, r: .3 }); this.w.onStep = () => { const p = this.w.pos, q = D.P(p.x, p.z, p.y); sfx('step', this.high ? 'wood' : D.water && p.y < D.water.y + .08 || D.wade?.(p.x, p.z) ? 'wet' : q[2] > .5 ? 'stone' : q[0] > .45 ? 'gravel' : 'grass'); };
  }
  make() { return this.o.def; }
  floor(x, z) { return this.def.floor ? this.def.floor(x, z) : this.H(x, z); }
  terrain() {
    const D = this.def, n = Math.round(D.seg * (this.lo ? .62 : 1)), W = D.size, C = n + 1, P = new Float32Array(C * C * 3), A = new Float32Array(C * C * 4), I = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const k = j * C + i, e = v => { const q = v / n * 2 - 1; return Math.sign(q) * lerp(Math.abs(q), q * q, .35) * W / 2; }, x = e(i), z = e(j), y = (D.Hm || D.H)(x, z); P.set([x, y, z], k * 3); A.set(D.P(x, z, y), k * 4); if (i < n && j < n) (i + j) % 2 ? I.push(k, k + C, k + 1, k + 1, k + C, k + C + 1) : I.push(k, k + C, k + C + 1, k, k + C + 1, k + 1); }
    this.gM = { P, C, n, W }; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); const m = this.landM = new THREE.Mesh(g, groundMat(D.ground || {})); m.receiveShadow = true; this.scene.add(m);
  }
  // How high the ground is as you see it: its pieces are flat and up to 2 m wide, so it can lie a little above or below H
  top(x, z) {
    const { P, C, n, W } = this.gM, e = v => { const u = Math.min(1, Math.abs(v) / (W / 2)), q = (Math.sqrt(.4225 + 1.4 * u) - .65) / .7; return clamp((Math.sign(v) * q + 1) / 2 * n, 0, n - .001); }, i = Math.floor(e(x)), j = Math.floor(e(z)), k = (j * C + i) * 3, X0 = P[k], Z0 = P[k + 2], u = clamp((x - X0) / (P[k + 3] - X0)), v = clamp((z - Z0) / (P[k + C * 3 + 2] - Z0)), a = P[k + 1], b = P[k + 4], c = P[k + C * 3 + 1], d = P[k + C * 3 + 4];
    return (i + j) % 2 ? u + v < 1 ? a + (b - a) * u + (c - a) * v : d + (c - d) * (1 - u) + (b - d) * (1 - v) : v > u ? a + (c - a) * v + (d - c) * u : a + (b - a) * u + (d - b) * v;
  }
  pond(w) { const m = new THREE.Mesh(new THREE.PlaneGeometry(w.w || this.def.size, w.d || this.def.size, 1, 1).rotateX(-PI / 2), waterMat(w)); m.position.set(w.x || 0, w.y, w.z || 0); m.receiveShadow = true; m.renderOrder = 2; this.scene.add(m); this.water = m; }
  // ---------- trees ----------
  forest() {
    const D = this.def, V = this.lo ? 1 : 2, T = this.trees = D.trees || [], K = [...new Set([...T, ...(D.far || [])].map(t => t.k))], kinds = [], at = {}; K.forEach(k => { for (let v = 0; v < V; v++) { at[k + v] = kinds.length; kinds.push({ k, v, ...shape(k, v) }); } }); this.kinds = kinds; const fit = i => { const q = kinds[i]; return PH * .96 / (q.wide ? Math.max(q.high, q.wide * 2 * PH / PW) : q.H); };
    T.forEach((t, i) => { t.i = i; t.y ??= this.H(t.x, t.z); t.v = Math.floor(hash(t.id ?? i, 3, this.o.seed) * V); t.c = hash(t.id ?? i, 8, this.o.seed); t.kd = at[t.k + t.v]; const Q = kinds[t.kd]; t.r = Q.r * t.s; t.h = Q.H * t.s; if (!t.gone) t.box = this.solids.add({ x: t.x, z: t.z, hx: t.r * .8, hz: t.r * .8, a: t.a, y0: -99, y1: 99 }); });
    const F = (D.far || []).map((t, i) => ({ ...t, y: t.y ?? this.H(t.x, t.z), v: 0, kd: at[t.k + '0'], c: hash(i, 9, this.o.seed) })), all = [...T, ...F], key = 'pics' + K.join() + V + this.lo;
    const L = all.map(t => [t.x, t.y - .1, t.z, t.s / fit(t.kd), t.kd, t.c]); const pic = this.pic = Gr.pictures(kinds, L, { cells: kinds.map((_, i) => [i]), sz: [PW, PH], fit, bark: i => barkOf(kinds[i].k), tint: () => 1, lean: i => !!kinds[i].wide, bx: D.lean || 1 }); void key; pic.receiveShadow = true; this.scene.add(pic); this.iP = pic.geometry.attributes.iP; this.full = L.map(q => q[3]);
    this.cap = this.lo ? 44 : 120; this.near = kinds.map(q => { const bk = barkOf(q.k), B = new THREE.InstancedMesh(q.wood, bk, this.cap), A = q.leaf ? new THREE.InstancedMesh(q.leaf, MATS.bough, this.cap) : null; for (const e of [A, B]) if (e) { e.count = 0; e.castShadow = e.receiveShadow = true; e.frustumCulled = false; this.scene.add(e); } if (A) A.setColorAt(0, new THREE.Color(1, 1, 1)); return { A, B }; }); this.lodAt = V3(1e6, 0, 0); this.R1 = this.lo ? 21 : 44;
  }
  lod(force) {
    const p = this.w.pos; if (!force && Math.hypot(p.x - this.lodAt.x, p.z - this.lodAt.z) < 2.2) return; this.lodAt.copy(p); const O = this._o ||= new THREE.Object3D(), C = this._c ||= new THREE.Color(), n = this.near.map(() => 0), R = this.R1, a = this.iP.array; for (const t of this.trees) { const d = Math.hypot(t.x - p.x, t.z - p.z), big = t.h > 15 ? 1.6 : 1, on = !t.gone && d < R * big && n[t.kd] < this.cap; a[t.i * 4 + 3] = on || t.gone ? 0 : this.full[t.i]; if (!on) continue; const i = n[t.kd]++, q = this.near[t.kd]; upright(t, O); O.updateMatrix(); q.B.setMatrixAt(i, O.matrix); if (q.A) { q.A.setMatrixAt(i, O.matrix); const v = .84 + t.c * .32, w = t.c * 13 % 1; q.A.setColorAt(i, C.setRGB(v * (.93 + .14 * w), v, v * (.95 + .08 * w))); } }
    this.near.forEach((q, i) => { for (const e of [q.A, q.B]) if (e) { e.count = n[i]; e.visible = n[i] > 0; e.instanceMatrix.needsUpdate = true; if (e.instanceColor) e.instanceColor.needsUpdate = true; } }); this.iP.needsUpdate = true;
  }
  drop(t) { t.gone = 1; if (t.box) t.box.off = 1; this.lod(true); } // a tree is not there any more
  // ---------- ground cover ----------
  growth() { const U = this.def.under || []; this.gR = this.lo ? 14 : 25; this.gC = this.lo ? 1.05 : .74; const cells = Math.ceil((this.gR * 2 / this.gC) ** 2 * .8); this.und = U.map(([k]) => { const e = new THREE.InstancedMesh(clump(k), MATS.leaf, cells); e.count = 0; e.receiveShadow = true; e.frustumCulled = false; e.setColorAt(0, new THREE.Color(1, 1, 1)); this.scene.add(e); return e; }); this.gAt = V3(1e6, 0, 0); this.sum = U.reduce((a, u) => a + u[1], 0) || 1; }
  carpet(force) {
    const p = this.w.pos; if (!this.und.length || !force && Math.hypot(p.x - this.gAt.x, p.z - this.gAt.z) < 1.6) return; this.gAt.copy(p); const R = this.gR, C = this.gC, U = this.def.under, sd = this.o.seed || 1, O = this._o ||= new THREE.Object3D(), Q = this._c ||= new THREE.Color(), n = U.map(() => 0), i0 = Math.floor((p.x - R) / C), i1 = Math.ceil((p.x + R) / C), j0 = Math.floor((p.z - R) / C), j1 = Math.ceil((p.z + R) / C), wy = this.def.water?.y ?? -99;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const a = hash(i, j, sd), x = (i + hash(i, j, sd + 1)) * C, z = (j + hash(i, j, sd + 2)) * C, d = Math.hypot(x - p.x, z - p.z); if (d > R) continue; const den = this.def.dens(x, z); if (a > den) continue; let w = hash(i, j, sd + 3) * this.sum, k = 0; const near = noise3(x * .09, 7, z * .09) * this.sum * .35; w = clamp(w + near, 0, this.sum - 1e-6); while (k < U.length - 1 && (w -= U[k][1]) > 0) k++; const [kd, , sz, c, ok] = U[k], y = this.H(x, z); if (y < wy - (kd === 'reed' ? .35 : -.02) || ok && !ok(x, z, y)) continue; const s = sz * (.65 + .7 * hash(i, j, sd + 4)) * smooth(R, R * .74, d); if (s < .08) continue; O.position.set(x, y - .02, z); O.rotation.set(0, a * 40, 0); O.scale.set(s, s * (.85 + .3 * hash(i, j, sd + 5)), s); O.updateMatrix(); const e = this.und[k], m = n[k]++; if (m >= e.instanceMatrix.count) { n[k]--; continue; } e.setMatrixAt(m, O.matrix); const v = (.78 + .4 * hash(i, j, sd + 6)) * (LUM[kd] || 1); e.setColorAt(m, Q.setRGB(c[0] * v, c[1] * v, c[2] * v)); }
    this.und.forEach((e, k) => { e.count = n[k]; e.visible = n[k] > 0; e.instanceMatrix.needsUpdate = true; e.instanceColor.needsUpdate = true; });
  }
  // ---------- light ----------
  light(force) {
    const c = this.city, D = this.def; c.time(S.hour, force); this.nightK = c.nightK; shine(this.nightK); const l = this.sun, p = this.w.pos, st = this.sw * 2 / l.shadow.mapSize.x * 8; l.color.copy(c.sun.color); l.intensity = c.sun.intensity * (D.sunK ?? 1); const tx = Math.round(p.x / st) * st, tz = Math.round(p.z / st) * st, ty = Math.round(p.y); l.target.position.set(tx, ty, tz); l.position.set(tx, ty, tz).addScaledVector(c.ld, 90); this.hemi.intensity = c.hemi.intensity * (D.hemiK ?? 1) + (D.hemiAdd ?? .9) * (1 - this.nightK) + .12 * this.nightK; this.scene.environment = c.scene.environment; this.scene.environmentIntensity = c.scene.environmentIntensity * (D.envK ?? .8); c.su.t.value = this.t; for (const q of this.lampL) q.intensity = Math.max(this.nightK, D.dark || 0) * q.userData.k * (.92 + .12 * noise3(this.t * 5, q.id, 0)); if (D.fogC) look.fogCol.lerp(this._fc ||= new THREE.Color(...D.fogC), .5 * (1 - this.nightK));
  }
  mood() { const D = this.def; resetLook({ exposure: 1, bloom: .05, vig: .5, ao: .9, aoRad: .8, sat: 1.1, fogD: D.fog ?? .010, fogH: D.fogH ?? .035, fogBase: D.fogBase ?? 0, ...(D.mood || {}), ...(D.mood?.exposure ? { exposure: lerp(D.mood.exposure, 1, this.city?.nightK || this.o?.city?.nightK || 0) } : {}) }); }
  spot(id, x, y, z, r, label, i) { const h = { id, p: V3(x, y, z), r, label, i }; this.hot.push(h); return h; }
  // Somebody who is here. when: () => true or false
  who(k, x, z, yaw, act = 'idle', o = {}) { (this.ppl ||= {})[k] = { k, x, z, yaw, act, ...o }; }
  folk() { for (const k in this.ppl) { const q = this.ppl[k], on = q.when ? !!q.when() : true; if (on && !q.p) { q.p = new Person(q.spec || CAST[k], this.scene); q.p.place(q.x, q.y ?? this.floor(q.x, q.z), q.z, q.yaw); q.p.act = q.act; } if (q.p) q.p.root.visible = on; if (q.on !== on) { this.hot = this.hot.filter(h => h.id !== 'npc:' + k); if (on && !q.mute) this.hot.push({ id: 'npc:' + k, p: () => q.p.headPos(), r: q.r || 2.8, label: q.label || (() => 'Talk to ' + short(k)), who: q.p }); } q.on = on; } }
  people(dt) { const tk = this.o.talking?.(), w = this.w; if ((this.fT = (this.fT || 0) - dt) < 0) { this.fT = 1; this.folk(); } for (const k in this.ppl) { const q = this.ppl[k]; if (!q.on || !q.p) continue; const p = q.p, d = p.root.position.distanceTo(w.pos); p.root.visible = d < 90; if (d > 45) continue; if (tk === k) p.talk = .3; p.look = tk === k || d < 4 ? this.camera.position : null; if (q.turn !== 0 && p.act !== 'sit') { const y = tk === k || d < 2.4 ? Math.atan2(w.pos.x - q.x, w.pos.z - q.z) : q.yaw, e = Math.atan2(Math.sin(y - p.root.rotation.y), Math.cos(y - p.root.rotation.y)); p.root.rotation.y += e * Math.min(1, dt * 3); } q.step?.(p, dt, this.t); p.update(dt); } }
  unspot(id, i) { this.hot = this.hot.filter(h => h.id !== id || i !== undefined && h.i !== i); }
  aim() { const c = this.camera, d = this._d ||= V3(), v = this._v ||= V3(); d.set(0, 0, -1).applyQuaternion(c.quaternion); let best = null, bs = .62; for (const h of this.hot) { v.copy(typeof h.p === 'function' ? h.p() : h.p).sub(c.position); const l = v.length(); if (l > h.r + .4) continue; const s = v.dot(d) / l - l * .025; if (s > bs) { bs = s; best = h; } } return best || upClose(this.hot, c, d); }
  collide(w) {
    this.solids.collide(w); const p = w.pos, D = this.def, h = this.H, e = .5, gx = (h(p.x + e, p.z) - h(p.x - e, p.z)) / (2 * e), gz = (h(p.x, p.z + e) - h(p.x, p.z - e)) / (2 * e), g = Math.hypot(gx, gz); if (g > 1.05 && w.ground) { const k = Math.min(.16, (g - 1.05) * .25); p.x -= gx / g * k; p.z -= gz / g * k; } D.bound?.(p, w); if (D.water && !D.floor && p.y < D.water.y - .55) { /* too deep to wade */ const k = .12; p.x += gx / (g || 1) * k; p.z += gz / (g || 1) * k; }
  }
  // where: [x, z, yaw]
  enter(from) { this.mood(); input.wantLock = true; hud.dot(true); const q = (typeof from === 'string' ? this.def.at?.[from] : from) || this.def.at.start, w = this.w; w.pos.set(q[0], this.floor(q[0], q[1]), q[1]); w.yaw = q[2] || 0; w.pitch = q[3] ?? -.04; w.vel.set(0, 0, 0); this.light(true); this.lod(true); this.carpet(true); if (this.ppl) { this.folk(); for (const k in this.ppl) this.ppl[k].p?.update(.5); } setArea(this.def.area || (this.nightK > .5 ? 'night' : 'garden')); }
  leave() { stopLoops(); hud.prompt(''); hud.sub(''); }
  dispose() { this.sun.shadow.map?.dispose(); this.pic?.userData.rt?.forEach(t => t.dispose()); for (const q of this.near || []) for (const e of [q.A, q.B]) e?.dispose?.(); this.scene.traverse(o => { if (o.isMesh && !o.geometry.userData.keep && o !== this.dome && o.geometry !== this.city.land.geometry) o.geometry.dispose(); }); }
  move(dt) { const w = this.w; w.update(dt, this); w.apply(this.camera); this.camera.updateMatrixWorld(); this.dome.position.copy(this.camera.position); }
  update(dt) {
    this.t += dt; this.before?.(dt); this.move(dt); this.light(); this.lod(); this.carpet(); this.live?.(dt); if (this.ppl) this.people(dt); this.fx.update(dt); this.dust.update(dt); if (this.busyHands?.()) { const q = this.extra?.(); hud.prompt(q?.t || ''); if (q && input.hit.KeyE) q.go(); return; } const w = this.w, h = this.h = this.aim(); hud.prompt(h && !w.frozen ? (typeof h.label === 'function' ? h.label() : h.label) || '' : ''); if (h && !w.frozen && (input.hit.KeyE || input.press && input.locked && !this.armed?.())) this.o.use(h.id, h.i, this);
  }
}
void damp; void TREE; void clamp;
