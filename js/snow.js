// Snow: it lies on everything that faces the sky, it falls, you leave footprints in it, and on some clear nights there are northern lights above it.
import { THREE, V3, TAU, clamp, damp, smooth, uTime } from './core.js';
import { light } from './tex.js';
import { hash } from './country.js';

// ---------- lying snow ----------
// Any material can be covered: what faces up gets white, and what the wind has reached gets a little of it
const HEAD = 'float snH(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float snN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(snH(i),snH(i+vec2(1.,0.)),f.x),mix(snH(i+vec2(0.,1.)),snH(i+vec2(1.,1.)),f.x),f.y);}\n';
const HOAR = '\n#ifdef USE_COLOR\n{float hr=step(vColor.g*1.15,vColor.b);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.44,.51,.60)*(.50+min(.9,dot(diffuseColor.rgb,vec3(.8,1.4,.4)))),hr);}\n#endif\n'; // twigs that are white with frost all the way round: the ones whose colour has more blue than green in it
const BODY = (a, b) => `{vec3 nw=normalize((vec4(normal,0.)*viewMatrix).xyz),pw=cameraPosition+(vec4(-vViewPosition,0.)*viewMatrix).xyz;float k=snN(pw.xz*2.3+pw.y)*.6+snN(pw.xz*9.1-pw.y*3.)*.4,s=smoothstep(${a.toFixed(2)},${b.toFixed(2)},nw.y+(k-.5)*.55);s=max(s,.55*smoothstep(.55,.95,nw.x*.8+nw.z*.45+(k-.5)*1.1));s*=max(smoothstep(1.7,2.5,length(pw.xz-uRf.xz)),step(uRf.y,pw.y));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.58,.655)*(.92+.16*k),s);roughnessFactor=mix(roughnessFactor,.88,s);metalnessFactor*=1.-s;}\n`;
const DONE = new WeakMap(); export const ROOF = { value: new THREE.Vector4(1e5, 0, 1e5, 0) }; // under a roof (x, height, z) no snow lies
export function snowy(m, a = .40, b = .74, hoar = 0) {
  if (!m || Array.isArray(m) || !m.isMeshStandardMaterial || m.transparent || m.userData.dry || m.emissiveIntensity > 0 && m.emissive && m.emissive.r + m.emissive.g + m.emissive.b > .02) return m; const old = DONE.get(m); if (old) return old;
  const c = m.clone(); c.color = m.color; c.onBeforeCompile = (s, r) => { m.onBeforeCompile?.call(m, s, r); s.uniforms.uRf = ROOF; s.fragmentShader = 'uniform vec4 uRf;' + HEAD + s.fragmentShader.replace('#include <lights_physical_fragment>', (hoar ? HOAR : '') + BODY(a, b) + '#include <lights_physical_fragment>'); }; c.customProgramCacheKey = () => 'snow' + a + b + hoar + m.customProgramCacheKey(); c.userData = { ...m.userData, dry: 1, bare: m }; DONE.set(m, c); return c;
}
// Everything that stands in a scene. not: things that have to stay clear
export function dress(scene, not = []) { scene.traverse(o => { if (o.isMesh && !o.isInstancedMesh && !not.includes(o) && !o.userData.dry) o.material = snowy(o.material); }); }

// ---------- falling snow ----------
const BOX = [18, 12, 18];
export function flakes() {
  const n = light() ? 620 : 1700, g = new THREE.InstancedBufferGeometry(), a = new Float32Array(n * 4); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { uT: uTime, uK: { value: 0 }, uW: { value: V3() }, uL: { value: new THREE.Color(.8, .86, .94) } },
    vertexShader: `attribute vec4 aS;uniform float uT,uK;uniform vec3 uW;varying float vA;varying vec2 vU;void main(){vec3 B=vec3(${BOX.map(v => v.toFixed(1)).join(',')});float f=aS.w*6.283;vec3 v=vec3(uW.x,-1.,uW.z)*(.85+.75*aS.w);vec3 p=aS.xyz*B+v*uT;p.x+=sin(uT*(.7+aS.x)+f)*.28;p.z+=cos(uT*(.6+aS.z)+f)*.28;p=mod(p-cameraPosition+B*.5,B)-B*.5+cameraPosition;float l=length(p-cameraPosition);vec4 e=viewMatrix*vec4(p,1.);e.xy+=position.xy*(.012+.016*aS.y)*(1.+.06*l);vA=step(fract(aS.w*7.3),uK)*smoothstep(.35,1.1,l)*(1.-smoothstep(6.,8.8,l));vU=position.xy;gl_Position=projectionMatrix*e;}`,
    fragmentShader: 'uniform vec3 uL;varying float vA;varying vec2 vU;void main(){float a=vA*smoothstep(1.,.15,length(vU))*.85;if(a<.01)discard;gl_FragColor=vec4(uL,a);}' });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; o.visible = false; return o;
}

// ---------- northern lights ----------
// Curtains: the same wavy line drawn at many heights above each other, green below and violet above
export function aurora() {
  const n = light() ? 9 : 18, m = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false, uniforms: { uT: uTime, uK: { value: 0 } }, vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z=gl_Position.w*.99999;}',
    fragmentShader: `uniform float uT,uK;varying vec3 vD;${HEAD}float line(vec2 p){vec2 w=vec2(snN(p*.55+uT*.017),snN(p*.55+9.3-uT*.013))*2.2;float a=1.-abs(2.*snN(p*vec2(.62,.95)+w)-1.);return pow(a,15.)*smoothstep(.25,.75,snN(p*.33+4.+uT*.01));}
void main(){vec3 d=normalize(vD);if(d.y<.03)discard;vec3 C=vec3(0.);float J=snH(gl_FragCoord.xy);for(int i=0;i<${n};i++){float t=(float(i)+J)/${n.toFixed(1)};vec2 p=d.xz/(d.y+.16)*(1.+t*.62);float v=line(p)*(.55+.45*snN(vec2(p.x*7.+p.y*5.,uT*.35)));C+=mix(vec3(.10,.95,.42),vec3(.50,.16,.85),smoothstep(.12,.95,t))*v*pow(1.-t,1.25)*smoothstep(0.,.06,t);}
gl_FragColor=vec4(C*(${(6.4 / n).toFixed(3)})*uK*smoothstep(.03,.22,d.y),1.);}` });
  const o = new THREE.Mesh(new THREE.SphereGeometry(690, 36, 18), m); o.frustumCulled = false; o.renderOrder = -8; o.visible = false; return o;
}
// Is there one tonight? The same for everybody who looks on the same day
export const tonight = day => hash(day, 71, 4111) < .55;

// ---------- footprints ----------
export class Prints {
  constructor(F, on) { // on(x, z): is there snow that gives way
    this.F = F; this.on = on; this.n = 0; this.s = 1; const N = this.N = light() ? 60 : 140, c = document.createElement('canvas'); c.width = 32; c.height = 64; const x = c.getContext('2d'), blob = (cx, cy, rx, ry) => { const g = x.createRadialGradient(0, 0, .2, 0, 0, 1); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.62, 'rgba(255,255,255,.85)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.save(); x.translate(cx, cy); x.scale(rx, ry); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 1, 0, 7); x.fill(); x.restore(); }; blob(16, 22, 12, 19); blob(16, 49, 9.5, 12); const t = new THREE.CanvasTexture(c);
    const g = new THREE.PlaneGeometry(.145, .32).rotateX(-Math.PI / 2), m = new THREE.MeshLambertMaterial({ color: new THREE.Color(.26, .33, .44), alphaMap: null, map: t, transparent: true, opacity: .62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), e = this.m = new THREE.InstancedMesh(g, m, N); e.count = 0; e.frustumCulled = false; e.renderOrder = 1; F.scene.add(e); this.o = new THREE.Object3D(); const was = F.w.onStep; F.w.onStep = h => { was?.(h); this.step(); };
  }
  step() { const w = this.F.w, p = w.pos; this.s = -this.s; if (!this.on(p.x, p.z)) return; const v = Math.hypot(w.vel.x, w.vel.z), a = v > .4 ? Math.atan2(w.vel.x, w.vel.z) : w.yaw + Math.PI, x = p.x + Math.cos(a) * .10 * this.s, z = p.z - Math.sin(a) * .10 * this.s, T = (i, j) => this.F.top(x + i, z + j), y = T(0, 0), o = this.o, up = V3(T(-.15, 0) - T(.15, 0), .3, T(0, -.15) - T(0, .15)).normalize(); o.position.set(x, y + .012, z); o.quaternion.setFromUnitVectors(V3(0, 1, 0), up).multiply(new THREE.Quaternion().setFromAxisAngle(V3(0, 1, 0), a)); o.updateMatrix(); this.m.setMatrixAt(this.n % this.N, o.matrix); this.n++; this.m.count = Math.min(this.N, this.n); this.m.instanceMatrix.needsUpdate = true; }
}
// Your breath
export class Breath { constructor(F) { this.F = F; this.t = 2; } update(dt) { if ((this.t -= dt) > 0) return; const F = this.F, w = F.w, v = Math.hypot(w.vel.x, w.vel.z); this.t = v > 4 ? 1.7 : 3.3; const c = F.camera.position, d = V3(0, -.10, -1).applyQuaternion(F.camera.quaternion), day = .22 + .78 * (1 - F.nightK); for (let i = 0; i < 5; i++) F.dust.add(c.x + d.x * .30, c.y - .16 + d.y * .3, c.z + d.z * .30, d.x * (.35 + .15 * i) + w.vel.x * .8, d.y * .3 + .06, d.z * (.35 + .15 * i) + w.vel.z * .8, { life: 1.1 + .15 * i, size: .03, size1: .26, c: [.80 * day, .85 * day, .92 * day], a: .055, grav: -.05, drag: 1.4, fadeIn: .3 }); } }
void TAU; void clamp; void damp; void smooth;
