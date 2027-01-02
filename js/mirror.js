// A real mirror: the place is drawn once more from the other side of the glass. You can see yourself in it, although you have no body anywhere else.
import { THREE, V3, renderer, quality, PI } from './core.js';
import { light } from './tex.js';

const N = V3(), P = V3(), C = V3(), V = V3(), T = V3(), PL = new THREE.Plane(), CP = new THREE.Vector4(), Q = new THREE.Vector4(), RM = new THREE.Matrix4();
export class Mirror {
  // p: the middle of the glass. ry: which way it looks (0: towards +z). tilt: leaning back, for one that stands on the floor. round: an oval
  constructor(scene, o) {
    this.scene = scene; this.o = o; const k = o.flat ? light() ? 360 : quality.level === 'high' ? 760 : 560 : light() ? 420 : quality.level === 'high' ? 1000 : 700, a = o.flat ? 1.5 : o.w / o.h; this.rt = new THREE.WebGLRenderTarget(Math.round(a < 1 ? k * a : k), Math.round(a < 1 ? k : k / a), { type: THREE.HalfFloatType, samples: light() ? 0 : 4 }); this.cam = new THREE.PerspectiveCamera(); this.tm = new THREE.Matrix4();
    const g = o.round ? new THREE.CircleGeometry(.5, 64).scale(o.w, o.h, 1) : new THREE.PlaneGeometry(o.w, o.h);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: { value: this.rt.texture }, m: { value: this.tm }, on: { value: 0 } }, vertexShader: 'uniform mat4 m;varying vec4 u;varying vec2 l;void main(){u=m*vec4(position,1.);l=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;uniform float on;varying vec4 u;varying vec2 l;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 q=u.xy/u.w;vec3 c=texture2D(t,q).rgb*vec3(.90,.915,.90);float s=smoothstep(.80,1.,h(floor(l*46.)))*.05;c=mix(vec3(.05,.052,.05),c*(1.-s)+.0035,on);gl_FragColor=vec4(c,2.);}' }));
    this.mesh.position.copy(o.p); this.mesh.rotation.set(-(o.tilt || 0), o.ry || 0, 0, 'YXZ'); scene.add(this.mesh); this.n = 0; this.self = [];
  }
  // Draws what the camera sees in it. Nothing is drawn while you are far away, behind it, or looking the other way
  draw(camera, force) {
    const m = this.mesh; m.updateMatrixWorld(); camera.updateMatrixWorld(); P.setFromMatrixPosition(m.matrixWorld); C.setFromMatrixPosition(camera.matrixWorld); N.set(0, 0, 1).transformDirection(m.matrixWorld); V.subVectors(P, C); const far = V.length(); if (V.dot(N) > 0 || (!force && (this.o.flat ? this.gap(C) : far) > (this.o.far || 7))) return this.off(); T.set(0, 0, -1).transformDirection(camera.matrixWorld); if (!force && !this.o.flat && T.dot(V.clone().normalize()) < .25) return; if (!force && light() && this.n++ % 2) return;
    V.reflect(N).negate().add(P); const look = T.multiplyScalar(1).add(C); const q = P.clone().sub(look).reflect(N).negate().add(P), K = this.cam; K.position.copy(V); K.up.set(0, 1, 0).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion())).reflect(N); K.lookAt(q); K.near = camera.near; K.far = camera.far; K.updateMatrixWorld(); K.projectionMatrix.copy(camera.projectionMatrix); K.projectionMatrix.elements[8] *= -1; /* a picture that is moved to one side is moved to the other one in here */
    { /* only the part of the picture that the glass covers is drawn, so that it is sharp in a small mirror too */ RM.multiplyMatrices(K.projectionMatrix, K.matrixWorldInverse).multiply(m.matrixWorld); let a = 9, b = -9, c = 9, d = -9, ok = 1; const B = this.box || [-this.o.w / 2, this.o.w / 2, -this.o.h / 2, this.o.h / 2], L = [[0, 2], [1, 2], [1, 3], [0, 3]].map(([i, j]) => new THREE.Vector4(B[i], B[j], 0, 1).applyMatrix4(RM)), add = q => { const x = q.x / q.w, y = q.y / q.w; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }; for (let i = 0; i < 4; i++) { const p = L[i], q = L[(i + 1) % 4]; if (p.w >= .05) add(p); if (p.w >= .05 !== q.w >= .05) add(p.clone().lerp(q, (.05 - p.w) / (q.w - p.w))); /* the part behind you is cut off */ }
      if (ok) { a = Math.max(-1, a - .01); b = Math.min(1, b + .01); c = Math.max(-1, c - .01); d = Math.min(1, d + .01); if (b - a < .002 || d - c < .002) return this.off(); const E = K.projectionMatrix.elements, sx = 2 / (b - a), sy = 2 / (d - c), ox = -(b + a) / (b - a), oy = -(d + c) / (d - c); for (let i = 0; i < 4; i++) { E[i * 4] = E[i * 4] * sx + E[i * 4 + 3] * ox; E[i * 4 + 1] = E[i * 4 + 1] * sy + E[i * 4 + 3] * oy; } } K.projectionMatrixInverse.copy(K.projectionMatrix).invert(); }
    this.tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(K.projectionMatrix).multiply(K.matrixWorldInverse).multiply(m.matrixWorld);
    PL.setFromNormalAndCoplanarPoint(N, P); PL.applyMatrix4(K.matrixWorldInverse); CP.set(PL.normal.x, PL.normal.y, PL.normal.z, PL.constant); const M = K.projectionMatrix.elements; Q.set((Math.sign(CP.x) + M[8]) / M[0], (Math.sign(CP.y) + M[9]) / M[5], -1, (1 + M[10]) / M[14]); CP.multiplyScalar(2 / CP.dot(Q)); M[2] = CP.x; M[6] = CP.y; M[10] = CP.z + 1 - .003; M[14] = CP.w;
    const was = renderer.getRenderTarget(), sh = renderer.shadowMap.autoUpdate; m.visible = false; for (const s of this.self) s.visible = true; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(this.scene, K); renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate = sh; for (const s of this.self) s.visible = false; m.visible = true; m.material.uniforms.on.value = 1;
  }
  off() { this.mesh.material.uniforms.on.value = 0; }
  dispose() { this.rt.dispose(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.removeFromParent(); }
}
// Water that lies on the floor and shows you the room: puddles with an edge of their own, the damp stone around them, and rings where a drop falls in (leaks.js)
// o: { p, w, h, pools: [[x, z, R], ...] or none for a whole basin, deep: the colour of the water, far }
const NP = 8, NR = 8, FR = new THREE.Frustum(), SP = new THREE.Sphere();
export class Water extends Mirror {
  constructor(scene, o) {
    super(scene, { tilt: PI / 2, flat: 1, ry: 0, ...o }); const L = o.pools || [], u = this.u = { t: { value: this.rt.texture }, m: { value: this.tm }, on: { value: 0 }, T: { value: 0 }, full: { value: L.length ? 0 : 1 }, deep: { value: V3(...(o.deep || [.004, .005, .005])) }, P: { value: [...Array(NP)].map((_, i) => new THREE.Vector4(...(L[i] || [0, 0, 0]), 0)) }, R: { value: [...Array(NR)].map(() => new THREE.Vector4(0, 0, 99, 0)) } }; this.k = 0; this.mesh.material.dispose();
    this.mesh.material = new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor,
      vertexShader: 'uniform mat4 m; varying vec4 u; varying vec3 w; void main(){ u = m * vec4(position, 1.); w = (modelMatrix * vec4(position, 1.)).xyz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
      fragmentShader: `precision highp float; uniform sampler2D t; uniform float on, T, full; uniform vec3 deep; uniform vec4 P[${NP}]; uniform vec4 R[${NR}]; varying vec4 u; varying vec3 w;
float h(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1.)), f.x), f.y); }
float field(vec2 p){ float s = 0.; for (int i = 0; i < ${NP}; i++) if (P[i].z > 0.) s += exp(7. * (1. - length(p - P[i].xy) / P[i].z)); return log(s + 1e-4) / 7. + (n(p * 1.9 + 7.) - .5) * .62 + (n(p * 4.7) - .5) * .22 + (n(p * 17.) - .5) * .05 - .04; }
void main(){ float f = full > .5 ? 1. : field(w.xz), a = smoothstep(0., .03, f), d = smoothstep(-.36, .01, f); if (d < .004) discard; vec2 g = vec2(0.);
  if (a > 0.) { for (int i = 0; i < ${NR}; i++) { float e = R[i].z; if (e > 2.6) continue; vec2 v = w.xz - R[i].xy; float l = length(v), x = l - .07 - e * .48; g += v / max(l, .01) * sin(x * 58.) * exp(-abs(x) * 13.) * exp(-e * 1.7) * .34 * R[i].w; } g += (vec2(n(w.xz * 3. + T * .35), n(w.zx * 3. - T * .31)) - .5) * (full > .5 ? .05 : .012); g *= a; }
  vec3 v = normalize(cameraPosition - w), m = normalize(vec3(-g.x, 1., -g.y)); float c = clamp(dot(v, m), 0., 1.), F = .13 + .87 * pow(1. - c, 3.2), rim = a * (1. - smoothstep(.02, .09, f));
  vec3 r = mix(vec3(.035, .032, .028), min(texture2D(t, u.xy / u.w + g * vec2(.10, .16)).rgb, vec3(9.)), on);
  gl_FragColor = vec4(r * F * a * (1. + .5 * rim) + deep * a, full > .5 ? .94 : max(d * .46, a * .80)); }` });
  }
  gap(C) { const p = this.o.p, x = Math.max(0, Math.abs(C.x - p.x) - this.o.w / 2), z = Math.max(0, Math.abs(C.z - p.z) - this.o.h / 2); return Math.hypot(x, z); }
  ring(x, z, k = 1) { this.u.R.value[this.k++ % NR].set(x, z, 0, k); }
  draw(C, force) {
    const L = this.o.pools, p = this.o.p; if (L) { /* only the puddles that you can see right now */ C.updateMatrixWorld(); FR.setFromProjectionMatrix(RM.multiplyMatrices(C.projectionMatrix, C.matrixWorldInverse)); let b = null; for (const [x, z, R] of L) { SP.center.set(x, p.y, z); SP.radius = R * 1.35; if (SP.center.distanceTo(C.position) - R > (this.o.far || 7) || !FR.intersectsSphere(SP)) continue; const i = x - p.x, j = p.z - z, r = SP.radius; b = b ? [Math.min(b[0], i - r), Math.max(b[1], i + r), Math.min(b[2], j - r), Math.max(b[3], j + r)] : [i - r, i + r, j - r, j + r]; } if (!b) return; const w = this.o.w / 2, h = this.o.h / 2; this.box = [Math.max(-w, b[0]), Math.min(w, b[1]), Math.max(-h, b[2]), Math.min(h, b[3])]; }
    super.draw(C, force); const u = this.u.on; if (u.value) u.value = Math.min(1, Math.max(0, ((this.o.far || 7) - this.gap(C.position)) / 1.5)); } // it fades in as you come nearer
  tick(dt) { this.u.T.value += dt; for (const r of this.u.R.value) r.z += dt; }
}
void PI;
