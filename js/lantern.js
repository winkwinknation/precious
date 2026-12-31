// The glassworks as you see them from the town, and the lantern on top of the chimney: eight panes, a roof, a light that turns, and beams that go over the roofs at night.
import { THREE, PI, TAU, RNG, clamp, lerp, smooth, noise3 } from './core.js';
import { S } from './state.js';
import { Builder } from './world.js';
import { extras, farTrees } from './city.js';
import { extras9 } from './hollin.js';
import { yard9 as yard } from './garden.js';
import { light, maps, noise } from './tex.js';
import * as Room from './room.js';
import { cone, coneR, land, landMix, WORKS, works } from './shore.js';
import { leaded, mainColour } from './windowglass.js';
import { sample } from './windowpics.js';

const { rod, inside } = Room, TOP = WORKS.H + .1, R8 = 2.0, H8 = 3.0, W8 = 2 * R8 * Math.sin(PI / 8);
// The seven that lay in the flue, one from every master. The eighth is yours (glasstale.js)
export const SEVEN = [['sun', 'Jonas Dorrit'], ['ship', 'Peer Holm'], ['fish', 'Marthe Dorrit'], ['tree', 'Elof Rask'], ['moon', 'Jonas Dorrit the younger'], ['bird', 'Karin Holm'], ['rose', 'Ingrid Dorrit']];
let BM = null; const beamMat = () => BM ||= new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, uniforms: { k: { value: 0 }, sp: { value: new THREE.Vector4(1, 1, 1, 0) } }, vertexShader: 'attribute vec3 tint; attribute vec4 ax; varying vec2 u; varying vec3 t; void main() { u = uv; t = tint; vec3 p = (modelViewMatrix * vec4(position, 1.)).xyz, d = normalize(mat3(modelViewMatrix) * ax.xyz), s = cross(d, p); p += s / max(length(s), .001) * ax.w; gl_Position = projectionMatrix * vec4(p, 1.); }', fragmentShader: 'uniform float k; uniform vec4 sp; varying vec2 u; varying vec3 t; void main() { float e = 1. - abs(u.y * 2. - 1.); float a = pow(smoothstep(0., 1., e), 1.7) * pow(1. - u.x, 1.9) * smoothstep(0., .015, u.x); gl_FragColor = vec4(mix(t, sp.rgb * (.45 + .75 * max(t.r, max(t.g, t.b))), sp.a) * a * k, 1.); }' });
let GT = null; const glowTex = () => { if (GT) return GT; const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.12, 'rgba(255,255,255,.55)'); g.addColorStop(.4, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return GT = new THREE.CanvasTexture(c); };

// st: 0 nothing, 1 scaffolding, 2 the lantern without light, 3 with light. w: the eighth pane { p, c }
export class Lantern {
  constructor(scene, x, y, z, o = {}) { this.scene = scene; this.g = new THREE.Group(); this.g.position.set(x, y, z); scene.add(this.g); this.o = o; this.st = -1; this.k = -1; this.a = 0; }
  set(st, w) {
    const key = st + '|' + (w ? w.p + (w.c || []).map(c => c?.a).join() : ''); if (key === this.key) return; this.key = key; this.st = st; this.k = -1; this.clear(); if (!st) return; if (this.o.sky) { if (st < 3) return; this.gl = []; this.turn = new THREE.Group(); this.g.add(this.turn); this.rays(this.turn, 0, Array.from({ length: 8 }, (_, i) => { const C = mainColour(i < 7 ? sample(SEVEN[i][0]) : w || sample('sun')), mx = Math.max(...C, .05); return C.map(v => Math.pow(v / mx, 1.5)); })); this.turn.rotation.y = this.a; return; } const lo = light() || this.o.far, b = new Builder(), g = this.g, still = new THREE.Group();
    if (st === 1) this.scaffold(b, lo); else {
      const n = lo ? 24 : 40; b.geo('dress', new THREE.CylinderGeometry(2.75, 2.45, .30, n), 0, TOP + .15, 0, { c: [.78, .72, .62] }); b.geo('iron', new THREE.CylinderGeometry(2.80, 2.80, .07, n), 0, TOP + .33, 0, { c: [.42, .36, .32] });
      const N = 16; for (let i = 0; i < N; i++) { const a = i / N * TAU; rod(b, 'iron', [[Math.cos(a) * 2.66, TOP + .34, Math.sin(a) * 2.66], [Math.cos(a) * 2.66, TOP + 1.26, Math.sin(a) * 2.66]], .022, { n: 1, k: lo ? 5 : 8 }); } for (const y of [.80, 1.26]) b.geo('iron', new THREE.TorusGeometry(2.66, .024, lo ? 5 : 8, lo ? 32 : 56), 0, TOP + y, 0, { rx: PI / 2 });
    }
    b.build(still, {}); g.add(still); if (st < 2) return;
    // what turns: sill, posts, panes and the roof
    const t = this.turn = new THREE.Group(), c = new Builder(), y0 = TOP + .62; t.position.y = 0; c.geo('verdi', new THREE.CylinderGeometry(R8 + .14, R8 + .20, .30, 8), 0, y0 - .13, 0, { ry: PI / 8, c: [.72, .84, .78] }); c.geo('verdi', new THREE.CylinderGeometry(R8 + .16, R8 + .12, .22, 8), 0, y0 + H8 + .11, 0, { ry: PI / 8, c: [.72, .84, .78] });
    for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; rod(c, 'brass', [[Math.cos(a) * R8, y0 - .02, Math.sin(a) * R8], [Math.cos(a) * R8, y0 + H8 + .02, Math.sin(a) * R8]], .062, { n: 1, k: lo ? 6 : 10 }); }
    c.geo('verdi', new THREE.ConeGeometry(R8 + .52, 1.55, 8), 0, y0 + H8 + .99, 0, { ry: PI / 8, c: [.62, .80, .72] }); c.geo('brass', new THREE.SphereGeometry(.20, 16, 12), 0, y0 + H8 + 1.86, 0); rod(c, 'brass', [[0, y0 + H8 + 1.9, 0], [0, y0 + H8 + 2.75, 0]], .028, { n: 1, k: 6 }); c.geo('brass', new THREE.ConeGeometry(.10, .5, 8), .42, y0 + H8 + 2.5, 0, { rz: -PI / 2 }); rod(c, 'brass', [[-.35, y0 + H8 + 2.5, 0], [.42, y0 + H8 + 2.5, 0]], .02, { n: 1, k: 6 }); c.geo('verdi', new THREE.CylinderGeometry(.16, .22, .9, 12), 0, y0 + .45, 0, { c: [.5, .6, .56] });
    c.build(t, {}); this.lamp = new THREE.Mesh(new THREE.SphereGeometry(.34, 20, 14), new THREE.MeshBasicMaterial({ color: 0x4a4238 })); this.lamp.position.y = y0 + 1.35; t.add(this.lamp); this.gl = []; const cols = [];
    for (let i = 0; i < 8; i++) { const F = i < 7 ? sample(SEVEN[i][0]) : w || sample('sun'), a = i / 8 * TAU, r = R8 * Math.cos(PI / 8), m = leaded(F, W8 - .13, H8 - .04, { lit: .05, big: this.o.far ? .5 : 1 }); m.position.set(Math.sin(a) * r, y0 + H8 / 2, Math.cos(a) * r); m.rotation.y = a; m.traverse(q => { q.castShadow = false; if (q.material?.emissive && q.material.emissiveMap !== undefined) this.gl.push(q.material); }); t.add(m); const C = mainColour(F), mx = Math.max(...C, .05); cols.push(C.map(v => Math.pow(v / mx, 1.5))); }
    this.rays(t, y0, cols); g.add(t); t.rotation.y = this.a;
  }
  rays(t, y0, cols) {
    // the beams, one from every pane, in its colour
    const P = [], U = [], T = [], X = [], I = [], L = this.o.L || 190, up = .085, nl = Math.hypot(1, up); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU, dx = Math.sin(a), dz = Math.cos(a), q = P.length / 3; for (const [u, e] of [[0, -1], [0, 1], [1, -1], [1, 1]]) { P.push(dx * (1.8 + u * L), y0 + H8 / 2 + u * L * up, dz * (1.8 + u * L)); X.push(dx / nl, up / nl, dz / nl, lerp(.55, L * .062, u) * e); U.push(u, (e + 1) / 2); T.push(...cols[i]); } I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
    const B = new THREE.BufferGeometry(); B.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); B.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); B.setAttribute('tint', new THREE.Float32BufferAttribute(T, 3)); B.setAttribute('ax', new THREE.Float32BufferAttribute(X, 4)); B.setIndex(I); this.beams = new THREE.Mesh(B, beamMat()); this.beams.frustumCulled = false; this.beams.renderOrder = 6; t.add(this.beams);
    this.halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: 0xffd9a0, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: 0, fog: false })); this.halo.scale.setScalar(this.o.far ? 26 : 17); this.halo.position.y = y0 + H8 / 2; this.g.add(this.halo); 
  }
  scaffold(b, lo) {
    const Y = [14.4, 17.4, 20.4, 23.35], n = 10, rr = y => coneR(Math.min(1, y / WORKS.H)) + .34, wood = [.80, .66, .48], out = 1.05; for (const y of Y) { const r0 = rr(y), r1 = r0 + out; for (let i = 0; i < n * 2; i++) { const a = (i + .5) / (n * 2) * TAU, w = TAU / (n * 2) * r1 * .97; b.geo('wood', new THREE.BoxGeometry(w, .05, out), Math.sin(a) * (r0 + out / 2), y, Math.cos(a) * (r0 + out / 2), { ry: a, c: wood.map(v => v * (.86 + .24 * noise3(i, y, 2))) }); } for (let i = 0; i < n; i++) { const a = i / n * TAU, q = (i + 1) / n * TAU, r = r1 - .06; for (const h of [.55, 1.0]) rod(b, 'wood', [[Math.sin(a) * r, y + h, Math.cos(a) * r], [Math.sin(q) * r, y + h, Math.cos(q) * r]], .032, { n: 1, k: 5, c: wood }); } }
    for (let i = 0; i < n; i++) { const a = i / n * TAU, p = Y.map(y => [Math.sin(a) * (rr(y) + out - .06), y, Math.cos(a) * (rr(y) + out - .06)]); const r = coneR(12.2 / WORKS.H); rod(b, 'wood', [[Math.sin(a) * r, 12.2, Math.cos(a) * r], p[0], p[1]], .055, { n: 2, k: 6, c: wood }); rod(b, 'wood', [p[1], p[2], p[3], [p[3][0], 25.6, p[3][2]]], .05, { n: 3, k: 6, c: wood }); }
    for (let i = 0; i < 3; i++) { const a = .5 + i * 1.9, y = Y[i], z = Y[i + 1], r = rr(y) + .82, q = rr(z) + .60; for (const s of [-1, 1]) rod(b, 'wood', [[Math.sin(a) * r + Math.cos(a) * s * .2, y + .03, Math.cos(a) * r - Math.sin(a) * s * .2], [Math.sin(a) * q + Math.cos(a) * s * .2, z + .8, Math.cos(a) * q - Math.sin(a) * s * .2]], .03, { n: 1, k: 5, c: wood }); for (let j = 1; j < 9; j++) { const t = j / 9, R = lerp(r, q, t), h = lerp(y, z + .8, t); rod(b, 'wood', [[Math.sin(a) * R + Math.cos(a) * -.2, h, Math.cos(a) * R + Math.sin(a) * .2], [Math.sin(a) * R + Math.cos(a) * .2, h, Math.cos(a) * R - Math.sin(a) * .2]], .018, { n: 1, k: 5, c: wood }); } }
    // a beam with a pulley for the panes
    rod(b, 'wood', [[0, 23.3, 1.2], [0, 26.6, 1.2]], .08, { n: 1, k: 8, c: wood }); rod(b, 'wood', [[0, 26.5, .6], [0, 26.5, 4.0]], .07, { n: 1, k: 8, c: wood }); rod(b, 'wood', [[0, 25.4, 1.2], [0, 26.45, 2.6]], .05, { n: 1, k: 6, c: wood }); rod(b, 'rope', [[0, 26.45, 3.9], [0, 18.8, 3.9]], .016, { n: 1, k: 5 });
  }
  clear() { const g = this.g; g.traverse(q => { if (q.isMesh) { q.geometry?.dispose(); } if (q.isSprite || q === this.lamp) q.material.dispose(); }); while (g.children.length) g.remove(g.children[0]); this.turn = this.beams = this.lamp = this.halo = null; this.gl = []; }
  // dark: 0 by day to 1 at night
  tick(dt, dark) {
    if (!this.turn) return; const k = this.st > 2 ? dark : 0, sp = spell.c?.(); { const v = beamMat().uniforms.sp.value; if (sp) v.set(...sp, .8); else v.w = 0; this.halo.material.color.set(0xffd9a0); if (sp) this.halo.material.color.lerp(HC.setRGB(...sp), .6); } /* the spell in it (bigtable.js) */ if (this.st > 2) { this.a = (this.a + dt * .075) % TAU; this.turn.rotation.y = this.a; } if (Math.abs(k - this.k) < .004) return; this.k = k; for (const m of this.gl) m.emissiveIntensity = .05 + 1.55 * k; this.lamp?.material.color.setRGB(lerp(.30, 3.2, k), lerp(.27, 2.5, k), lerp(.23, 1.5, k)); this.halo.material.opacity = .62 * k; this.halo.visible = k > .01; this.beams.visible = k > .01; beamMat().uniforms.k.value = .30 * k;
  }
}
export const spell = {}; const HC = new THREE.Color();
export const nightOf = h => { const x = h % 24; return x > 12 ? smooth(18.3, 20.4, x) : smooth(7.0, 5.2, x); };

// The headland with the glassworks, as it lies behind the end of the quay
const OFF = [125.1, -2.65, 60.9];
// how high it stands at a point of the town, for what is built on its side (millstream.js)
export const headY = (x, z) => { const X = x - OFF[0], Zz = z - OFF[2]; return lerp(-1.6, land(X, Zz), Math.min(smooth(-46, -37, X), smooth(-120, -106, Zz))) + OFF[1]; };
// Grass that is never the same twice, with bare earth in it; sand, path and rock keep their colour and get some grain
function headMat() {
  const Gm = maps('grass'), So = maps('soil'), m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, envMapIntensity: .85 }); m.onBeforeCompile = s => { Object.assign(s.uniforms, { uGr: { value: Gm.map }, uSo: { value: So.map }, uN: { value: noise() } }); s.vertexShader = 'varying vec3 vWP;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvWP=(modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = 'uniform sampler2D uGr,uSo,uN;varying vec3 vWP;vec3 even9(sampler2D t,vec2 u){return texture2D(t,u).rgb/max(textureLod(t,u,9.).rgb,vec3(.01));}\n' + s.fragmentShader.replace('#include <color_fragment>', `{vec2 q=vWP.xz;float fa=smoothstep(35.,150.,distance(vWP,cameraPosition));vec4 n1=texture2D(uN,q*.0045),n2=texture2D(uN,q*.021+.3),n3=texture2D(uN,q*.11);vec3 v=vColor.rgb,sd=mix(even9(uSo,q/2.3),vec3(1.),fa*.8),gd=mix(even9(uGr,q/3.1),vec3(1.),fa*.7);
      vec3 gr=mix(vec3(.068,.096,.026),vec3(.142,.140,.050),smoothstep(.36,.66,n1.g*.6+n2.r*.4))*(.66+.6*n2.b)*gd*(.80+.4*n3.g);gr=mix(gr,vec3(.075,.060,.036)*sd,smoothstep(.57,.70,n2.a*.5+n3.g*.5)*.7);float w=smoothstep(1.04,1.28,v.g/max(v.r,.001));diffuseColor.rgb*=mix(v*sd*(.8+.4*n3.r),gr*clamp(dot(v,vec3(.33))/.105,.35,1.15),w);}`); }; m.customProgramCacheKey = () => 'head9'; return m;
}
// Firs on top of it, in groups. Those that you can walk up to within a stone's throw are whole trees, the others are pictures of them (land.js)
farTrees.push(() => { const r = RNG(77), T = [], lo = light(), N = lo ? 150 : 330; for (let i = 0; i < 9000 && T.length < N; i++) { const x = lerp(-36, 122, r()), z = lerp(-112, -26, r()), y = land(x, z), X = x + OFF[0], Z = z + OFF[2]; if (y < 3 || Math.hypot(x - WORKS.x, z - WORKS.z) < 17 || z > -34 && r() < .6 || X < 98 && Z < 15) continue; if (noise3(x * .06, 9, z * .06) + r() * .22 < .56 || T.some(t => Math.hypot(t[0] - X, t[2] - Z) < 2.1)) continue; const d = Math.hypot(X - Math.min(X, 74), Math.max(0, Z - 17)); T.push([X, y + OFF[1], Z, .48 + r() * .52, Math.floor(r() * 3), r(), d < (lo ? 20 : 44) ? 1 : 0]); } return T; });
export function headland(C) {
  const g = new THREE.Group(), lo = light(), x0 = -46, x1 = 128, z0 = -120, z1 = 34, nx = lo ? 58 : 116, nz = lo ? 50 : 100, P = [], K = [], I = []; for (let j = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { const x = lerp(x0, x1, i / nx), z = lerp(z0, z1, j / nz), e = Math.min(smooth(x0, x0 + 9, x), smooth(z0, z0 + 14, z)), y = lerp(-1.6, land(x, z), e); { const X = x + OFF[0], Zz = z + OFF[2]; const hid = smooth(97.0, 93, X) * smooth(16.4, 12.4, Zz) * smooth(-62, -57, Zz); P.push(x, y - 3.5 * hid, z); if (hid > .3) { const v = .7 + .6 * noise3(x * .4, y * .3, z * .4); K.push(.075 * v, .066 * v, .054 * v); continue; } } /* lower where the real rock stands in front of it (millstream.js) */ { const c9 = landMix(x, z, y), f9 = smooth(-24, -40, z + 7 * noise3(x * .07, 3, z * .07)) * smooth(1.6, 3.4, y); K.push(...c9.map((v, i) => lerp(v, [.052, .078, .030][i] * (.8 + .5 * noise3(x * .2, 6, z * .2)), f9))); } }
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + nx + 1; I.push(a, b, a + 1, b, b + 1, a + 1); } const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); G.setIndex(I); G.computeVertexNormals(); const m = new THREE.Mesh(G, headMat()); m.receiveShadow = true; g.add(m);
  const b = new Builder(); b.at(WORKS.x, WORKS.y, WORKS.z, 0); cone(b, { far: 1 }); b.build(g, {}); g.traverse(q => { q.castShadow = false; }); g.position.set(...OFF); C.scene.add(g); return g;
}
export const inTown = [OFF[0] + WORKS.x, OFF[1] + WORKS.y, OFF[2] + WORKS.z];
// How far it is, from the story (glasstale.js): S.gl.tl.L, and your own pane in S.gl.tl.w
export const stage = () => S.gl?.tl?.L || 0, pane8 = () => S.gl?.tl?.w || null;
// In the town: made with the first picture of it, behind the title. On the shore: made when you get there
extras.push({ make(C) { this.C = C; headland(C); this.l = new Lantern(C.scene, ...inTown, { far: 1, L: 260 }); this.l.set(stage(), pane8()); }, tick(C, dt) { if ((this.t = (this.t || 0) - dt) < 0) { this.t = 2; this.l.set(stage(), pane8()); } this.l.tick(dt, nightOf(S.hour)); } });
works.lamp = (I, dt) => { if (!I.lan9) I.lan9 = new Lantern(I.scene, WORKS.x, WORKS.y, WORKS.z); if ((I.lt9 = (I.lt9 || 0) - dt) < 0) { I.lt9 = 2; I.lan9.set(stage(), pane8()); } I.lan9.tick(dt, nightOf(S.hour)); };
// from the garden and from Hollin House you see only the beams, over the trees and over the roofs
const faint = (x, y, z) => (I, dt) => { if (!I.lan9) I.lan9 = new Lantern(I.scene, x, y, z, { sky: 1, far: 1, L: 230 }); if ((I.lt9 = (I.lt9 || 0) - dt) < 0) { I.lt9 = 2; I.lan9.set(stage(), pane8()); } I.lan9.tick(dt, nightOf(S.hour)); };
extras9.lamp = faint(60, 16, 215); yard.lamp = faint(120, 14, 60);
