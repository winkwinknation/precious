// A real mirror: the place is drawn once more from the other side of the glass. You can see yourself in it, although you have no body anywhere else.
import { THREE, V3, renderer, quality, PI } from './core.js';
import { light } from './tex.js';

const N = V3(), P = V3(), C = V3(), V = V3(), T = V3(), PL = new THREE.Plane(), CP = new THREE.Vector4(), Q = new THREE.Vector4(), RM = new THREE.Matrix4();
export class Mirror {
  // p: the middle of the glass. ry: which way it looks (0: towards +z). tilt: leaning back, for one that stands on the floor. round: an oval
  constructor(scene, o) {
    this.scene = scene; this.o = o; const k = light() ? 420 : quality.level === 'high' ? 1000 : 700, a = o.w / o.h; this.rt = new THREE.WebGLRenderTarget(Math.round(a < 1 ? k * a : k), Math.round(a < 1 ? k : k / a), { type: THREE.HalfFloatType, samples: light() ? 0 : 4 }); this.cam = new THREE.PerspectiveCamera(); this.tm = new THREE.Matrix4();
    const g = o.round ? new THREE.CircleGeometry(.5, 64).scale(o.w, o.h, 1) : new THREE.PlaneGeometry(o.w, o.h);
    this.mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { t: { value: this.rt.texture }, m: { value: this.tm }, on: { value: 0 } }, vertexShader: 'uniform mat4 m;varying vec4 u;varying vec2 l;void main(){u=m*vec4(position,1.);l=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'uniform sampler2D t;uniform float on;varying vec4 u;varying vec2 l;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}void main(){vec2 q=u.xy/u.w;vec3 c=texture2D(t,q).rgb*vec3(.90,.915,.90);float s=smoothstep(.80,1.,h(floor(l*46.)))*.05;c=mix(vec3(.05,.052,.05),c*(1.-s)+.0035,on);gl_FragColor=vec4(c,2.);}' }));
    this.mesh.position.copy(o.p); this.mesh.rotation.set(-(o.tilt || 0), o.ry || 0, 0, 'YXZ'); scene.add(this.mesh); this.n = 0; this.self = [];
  }
  // Draws what the camera sees in it. Nothing is drawn while you are far away, behind it, or looking the other way
  draw(camera, force) {
    const m = this.mesh; m.updateMatrixWorld(); camera.updateMatrixWorld(); P.setFromMatrixPosition(m.matrixWorld); C.setFromMatrixPosition(camera.matrixWorld); N.set(0, 0, 1).transformDirection(m.matrixWorld); V.subVectors(P, C); const far = V.length(); if (V.dot(N) > 0 || (!force && far > (this.o.far || 7))) return this.off(); T.set(0, 0, -1).transformDirection(camera.matrixWorld); if (!force && T.dot(V.clone().normalize()) < .25) return; if (!force && light() && this.n++ % 2) return;
    V.reflect(N).negate().add(P); const look = T.multiplyScalar(1).add(C); const q = P.clone().sub(look).reflect(N).negate().add(P), K = this.cam; K.position.copy(V); K.up.set(0, 1, 0).applyQuaternion(camera.getWorldQuaternion(new THREE.Quaternion())).reflect(N); K.lookAt(q); K.near = camera.near; K.far = camera.far; K.updateMatrixWorld(); K.projectionMatrix.copy(camera.projectionMatrix); K.projectionMatrix.elements[8] *= -1; /* a picture that is moved to one side is moved to the other one in here */
    { /* only the part of the picture that the glass covers is drawn, so that it is sharp in a small mirror too */ RM.multiplyMatrices(K.projectionMatrix, K.matrixWorldInverse).multiply(m.matrixWorld); let a = 9, b = -9, c = 9, d = -9, ok = 1; for (const [i, j] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) { Q.set(i * this.o.w, j * this.o.h, 0, 1).applyMatrix4(RM); if (Q.w < .05) { ok = 0; break; } const x = Q.x / Q.w, y = Q.y / Q.w; a = Math.min(a, x); b = Math.max(b, x); c = Math.min(c, y); d = Math.max(d, y); }
      if (ok) { a = Math.max(-1, a - .01); b = Math.min(1, b + .01); c = Math.max(-1, c - .01); d = Math.min(1, d + .01); if (b - a < .002 || d - c < .002) return this.off(); const E = K.projectionMatrix.elements, sx = 2 / (b - a), sy = 2 / (d - c), ox = -(b + a) / (b - a), oy = -(d + c) / (d - c); for (let i = 0; i < 4; i++) { E[i * 4] = E[i * 4] * sx + E[i * 4 + 3] * ox; E[i * 4 + 1] = E[i * 4 + 1] * sy + E[i * 4 + 3] * oy; } } K.projectionMatrixInverse.copy(K.projectionMatrix).invert(); }
    this.tm.set(.5, 0, 0, .5, 0, .5, 0, .5, 0, 0, .5, .5, 0, 0, 0, 1).multiply(K.projectionMatrix).multiply(K.matrixWorldInverse).multiply(m.matrixWorld);
    PL.setFromNormalAndCoplanarPoint(N, P); PL.applyMatrix4(K.matrixWorldInverse); CP.set(PL.normal.x, PL.normal.y, PL.normal.z, PL.constant); const M = K.projectionMatrix.elements; Q.set((Math.sign(CP.x) + M[8]) / M[0], (Math.sign(CP.y) + M[9]) / M[5], -1, (1 + M[10]) / M[14]); CP.multiplyScalar(2 / CP.dot(Q)); M[2] = CP.x; M[6] = CP.y; M[10] = CP.z + 1 - .003; M[14] = CP.w;
    const was = renderer.getRenderTarget(), sh = renderer.shadowMap.autoUpdate; m.visible = false; for (const s of this.self) s.visible = true; renderer.shadowMap.autoUpdate = false; renderer.setRenderTarget(this.rt); renderer.clear(); renderer.render(this.scene, K); renderer.setRenderTarget(was); renderer.shadowMap.autoUpdate = sh; for (const s of this.self) s.visible = false; m.visible = true; m.material.uniforms.on.value = 1;
  }
  off() { this.mesh.material.uniforms.on.value = 0; }
  dispose() { this.rt.dispose(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); this.mesh.removeFromParent(); }
}
void PI;
