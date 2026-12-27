// The moon in the basin: once a night, in the old glasshouse. Black water in a silver bowl, and the moon swims in it. Whoever keeps it quiet for long enough can draw it off as moonlight.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, input } from './core.js';
import { light, mat } from './tex.js';
import { Macro, add, cyl } from './craft_smelt.js';
import { lathe } from './designs.js';
import { rbox } from './props.js';
import { craft as ui } from './ui.js';
import { sfx, hum, loop } from './audio.js';
import { std, leave } from './craft_lab.js';
import { held, NOISE, shine, finish } from './craft_field.js';
import { plotGeo, floraMat } from './flora.js';

const RB = 2.72, MR = .46, OK = [.80, .56]; // the water, the moon, and the ring on the bottom of the basin: wide at first, narrower towards the end
export class MoonBasin extends Macro {
  // o: { seed, ease, room: how many measures there is room for, plants: [[kind, how far, 0 to 1]], onDone(q), onCancel }
  constructor(o) {
    super({ fov: 37, set: false }); this.o = o; const s = this.scene, lo = light(), r = this.r = RNG(o.seed || 3); s.background = new THREE.Color(.006, .009, .016); this.key.color.setHex(0xa8c0ff); this.key.intensity = 3.4; this.key.position.set(-5, 13, -4); this.rim.color.setHex(0xffc890); this.rim.intensity = .5; this.dofA = 2.2;
    this.u = { t: { value: 0 }, m: { value: new THREE.Vector2(1.5, -.9) }, br: { value: 0 }, fl: { value: 0 }, cl: { value: 0 }, ti: { value: new THREE.Vector2() }, R: { value: OK[0] }, on: { value: 0 }, wk: { value: new THREE.Vector4(0, 0, 0, 0) } };
    // the floor of the glasshouse, and the stone foot that the table once stood on
    const fl = mat('flag', { vc: false, rep: [.16, .16], color: 0x7c8288 }); add(s, new THREE.PlaneGeometry(40, 40).rotateX(-PI / 2), fl, 0, -5.6, 0).receiveShadow = true;
    add(s, lathe([[0, -5.6], [3.0, -5.6], [3.0, -5.1], [2.4, -4.8], [1.7, -4.2], [1.5, -3], [1.6, -1.6], [2.0, -1.1], [2.5, -.85], [2.5, -.6], [0, -.6]], lo ? 40 : 72), mat('dress', { vc: false, rep: [.3, .3], color: 0x9aa0a6 }), 0, 0, 0).receiveShadow = true;
    // the basin: beaten silver, with a twig of leaves round the rim
    const B = this.b = new THREE.Group(); s.add(B); const n = lo ? 72 : 144, si = this.si = new THREE.MeshStandardMaterial({ color: 0xd4dae2, roughness: .24, metalness: 1, normalMap: mat('plaster').normalMap, normalScale: new THREE.Vector2(.16, .16), side: THREE.DoubleSide, envMapIntensity: 1.1 });
    add(B, lathe([[0, -.62], [.9, -.62], [1.9, -.50], [2.5, -.24], [2.86, .10], [3.02, .26], [3.20, .30], [3.22, .345], [3.16, .37], [3.0, .35], [2.84, .20], [2.76, .06], [2.40, -.20], [1.8, -.42], [.9, -.52], [0, -.53]], n), si).receiveShadow = true; add(B, new THREE.TorusGeometry(3.21, .035, 8, n), si, 0, .325, 0, PI / 2);
    { const g = new THREE.SphereGeometry(.105, 10, 6).scale(1.5, .22, .55), N = lo ? 36 : 60, I = new THREE.InstancedMesh(g, si, N), O = new THREE.Object3D(); for (let i = 0; i < N; i++) { const a = i / N * TAU, q = i % 2 ? 1 : -1; O.position.set(Math.cos(a) * (3.10 + q * .035), .372, Math.sin(a) * (3.10 + q * .035)); O.rotation.set(0, -a + PI / 2 + q * .5, 0); O.updateMatrix(); I.setMatrixAt(i, O.matrix); } I.castShadow = false; I.receiveShadow = true; B.add(I); }
    const W = add(B, new THREE.CircleGeometry(RB, n), new THREE.ShaderMaterial({ uniforms: this.u, vertexShader: 'varying vec2 p;varying vec3 w;void main(){p=vec2(position.x,-position.y);vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec2 p;varying vec3 w;uniform float t,br,fl,cl,R,on;uniform vec2 m,ti;uniform vec4 wk;${NOISE}
float disc(vec2 q){float d=length(q);float c=fbm(q*3.4+7.)*.6+n2(q*9.)*.18;return smoothstep(${MR.toFixed(2)},${(MR - .035).toFixed(3)},d)*(1.08-.78*smoothstep(.36,.66,c));}
void main(){float d=length(p);float a=.012+.42*br*br+.05*br;
vec2 o=vec2(n2(p*vec2(2.2,5.5)+vec2(t*.7,t*1.3))-.5,n2(p*vec2(5.,2.4)-vec2(t*1.1,t*.6))-.5)*a*2.+vec2(sin(p.y*22.+t*5.),0.)*a*.35;
float e=length(p-wk.xy);o+=normalize(p-wk.xy+1e-4)*sin(e*16.-wk.w*9.)*exp(-e*1.1)*.05*wk.z;
vec2 v=p+o;vec3 c=mix(vec3(.004,.010,.022),vec3(.010,.026,.052),fbm(v*.8+ti*2.+t*.02));
vec2 g=v*2.6+ti*3.+vec2(3.7,1.9);vec2 id=floor(g);float h=h2(id);vec2 sp=fract(g)-vec2(.2+.6*h2(id+3.1),.2+.6*h2(id+8.7));c+=vec3(.55,.68,.95)*step(.72,h)*smoothstep(.055,.0,length(sp))*(.35+.4*sin(t*2.+h*40.))*(1.-.75*cl);
vec2 bar=abs(fract(v*.42+ti*.6+.5)-.5);c*=.82+.18*smoothstep(.0,.035,min(bar.x,bar.y));
float M=disc(v-m)*(1.-.82*cl);float H=exp(-dot(v-m,v-m)*1.5)*(1.-.7*cl);c+=vec3(.92,.98,1.10)*M*.98+vec3(.16,.24,.42)*H*.75;
float milk=fbm(v*1.5+vec2(sin(t*.13),cos(t*.11))*1.4+fbm(v*2.4-t*.06)*1.7);c+=vec3(.20,.38,.80)*fl*(.10+1.05*milk*milk)*(1.1-.22*d)+vec3(.45,.62,1.)*fl*fl*smoothstep(.52,.82,milk)*.45;
float rg=smoothstep(.030,.006,abs(d-R));float dots=.55+.45*step(.0,sin(atan(p.y,p.x)*24.));c+=mix(vec3(.10,.13,.18),vec3(.55,.85,1.35),on)*rg*dots*(.75+.25*sin(t*3.)*on);
vec3 V=normalize(cameraPosition-w);float f=.03+.5*pow(1.-max(V.y,0.),4.);c+=vec3(.05,.07,.11)*f;c*=.35+.65*smoothstep(${RB.toFixed(2)},${(RB - .30).toFixed(2)},d);gl_FragColor=vec4(c,1.);}` })); W.rotation.x = -PI / 2; W.position.y = .02; W.castShadow = false;
    // light over the water once there is enough of it, and the beam that comes down through the roof
    this.hz = shine([.35, .6, 1.3], 6.2); this.hz.position.set(0, .5, 0); this.hz.material.opacity = 0; this.hz.material.depthTest = false; /* otherwise the water cuts its lower half off in a straight line */ B.add(this.hz); this.pl = new THREE.PointLight(0x9fc0ff, 0, 14, 1.4); this.pl.position.set(0, 1.4, 0); s.add(this.pl);
    this.bm = add(s, new THREE.CylinderGeometry(.5, .95, 16, 40, 1, true), new THREE.ShaderMaterial({ uniforms: { a: { value: 1 }, t: this.u.t }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec2 u;varying vec3 n,e;uniform float a,t;void main(){float k=pow(abs(dot(normalize(n),normalize(e))),2.2);gl_FragColor=vec4(vec3(.42,.58,1.)*k*a*.085*smoothstep(0.,.12,u.y)*(.85+.15*sin(u.y*30.+t)),1.);}' }), 0, 8, 0); this.bm.castShadow = false; this.bm.renderOrder = 8;
    // the staging on both sides, with whatever grows on it already
    const wd = std(0x4a3624, .85), cl = std(0x6a7078, .5, .7); for (const q of [-1, 1]) add(s, rbox(2.2, .22, 15, .04), wd, q * 6.4, -2.2, -1).receiveShadow = true; (o.plants || []).slice(0, 8).forEach(([k, g], i) => { const q = i % 2 ? 1 : -1, z = [-4.6, -4.6, -1.6, -1.6, 1.3, 1.3, 3.9, 3.9][i]; add(s, lathe([[0, 0], [.52, 0], [.66, .62], [.74, .66], [.72, .78], [.62, .78], [.6, .66], [0, .66]], 26), cl, q * 6.1, -2.1, z); if (!k) return; const p = new THREE.Mesh(plotGeo(k, g, true, i), floraMat()); p.userData.keep = 1; p.scale.setScalar(3.2); p.position.set(q * 6.1, -1.46, z); p.rotation.y = i * 2.2; p.castShadow = true; s.add(p); });
    this.x = V3(1.5, 0, -.9); this.v = V3(); this.ti = V3(); this.lt = V3(); this.fl = 0; this.tm = 0; this.br = 0; this.cld = 0; this.ct = 9; this.sd = r() * 40; this.ph = 'hold'; this.left = 42; this.inn = 0; ui.show('The moon in the basin', 'Keep it above the ring at the bottom, and it turns the water into light', ['Bring it to the middle', 'Keep it there']); ui.step(0); leave(o); this.cam([0, 7.9, 6.0], [0, -.15, input.touch ? .5 : .3], true); ui.hint(`${held()} on the side of the basin that should go down. The moon swims to that side. Move slowly, or the picture breaks into pieces`);
  }
  update(dt) {
    this.tm += dt; const U = this.u, e = this.o.ease || 0; U.t.value += dt; if (this.ph === 'hold') this.hold(dt, e); else this.over(dt);
    this.b.rotation.set(this.ti.z * .11, 0, -this.ti.x * .11); U.m.value.set(this.x.x, this.x.z); U.br.value = this.br; U.fl.value = damp(U.fl.value, this.fl, 3, dt); U.cl.value = this.cld; U.ti.value.set(this.ti.x, this.ti.z); U.wk.value.w += dt; U.wk.value.z = damp(U.wk.value.z, 0, 1.6, dt); this.bm.position.set(this.x.x * .3, 8, this.x.z * .3); this.bm.material.uniforms.a.value = 1 - .8 * this.cld; this.key.intensity = 3.4 * (1 - .65 * this.cld); this.hz.material.opacity = .04 + .34 * this.fl; this.pl.intensity = this.fl * 26; this.base(dt);
  }
  hold(dt, e) {
    const h = input.down ? this.hitPlane(.1) : null, T = h ? V3(clamp(h.x / 2.6, -1, 1), 0, clamp(h.z / 2.6, -1, 1)) : V3(); if (T.length() > 1) T.normalize(); this.ti.x = damp(this.ti.x, T.x, 5, dt); this.ti.z = damp(this.ti.z, T.z, 5, dt); if (input.press && h) { U4(this.u.wk.value, h, .8); sfx('drip', .35); }
    // how hastily the basin is moved decides how much of the picture is left
    const j = Math.hypot(this.ti.x - this.lt.x, this.ti.z - this.lt.z) / Math.max(.004, dt); this.lt.copy(this.ti); this.br = clamp(damp(this.br, clamp((j - 1.3) / 3), j > 1.3 ? 9 : .75, dt));
    // clouds, a few seconds at a time
    this.ct -= dt; if (this.ct < 0) { this.cw = !this.cw; this.ct = this.cw ? 1.6 + this.r() * 1.3 : 7 + this.r() * 6; } this.cld = damp(this.cld, this.cw ? 1 : 0, 2.2, dt);
    // the moon is pulled to the low side, and it never stops wandering by itself
    const w = lerp(.55, 1.0, this.fl) * (1 - .3 * e), a = this.tm * .23 + this.sd, X = this.x, V = this.v; V.x += dt * (4.6 * this.ti.x + w * (Math.cos(a) + .9 * noise3(this.tm * .5, this.sd, 0)) - 2.1 * V.x); V.z += dt * (4.6 * this.ti.z + w * (Math.sin(a * 1.13) + .9 * noise3(this.tm * .5, this.sd, 9)) - 2.1 * V.z); X.addScaledVector(V, dt); const l = Math.hypot(X.x, X.z), mx = RB - MR - .12; if (l > mx) { X.multiplyScalar(mx / l); const n = X.clone().normalize(), k = V.dot(n); if (k > 0) V.addScaledVector(n, -1.4 * k); }
    const R = lerp(OK[0], OK[1], this.fl) * (1 + .22 * e), d = Math.hypot(X.x, X.z), g = smooth(R * 1.25, R * .62, d) * (1 - .85 * this.br) * (1 - .9 * this.cld); this.u.R.value = R; this.inn = damp(this.inn, g, 6, dt); this.u.on.value = this.inn; this.fl = Math.min(1, this.fl + dt * g / 22); if (g > .5 && !this.s1) { this.s1 = 1; ui.step(1); } if (this.fl > .12 && !this.s2) { this.s2 = 1; ui.hint(''); } if (this.cw && !this.s3 && this.cld > .5) { this.s3 = 1; ui.hint('A cloud is passing. Keep the basin quiet until the moon comes back'); this.s4 = this.tm + 4; } if (this.s4 && this.tm > this.s4) { this.s4 = 0; ui.hint(''); } hum(.05 + .3 * this.inn, 196 + 60 * this.fl); loop('water', this.br > .25 ? this.br * .8 : 0, 1.1);
    if (this.inn > .5 && Math.random() < dt * 9) { const q = Math.random() * TAU, k = Math.random() * R; this.sparks.add(X.x + Math.cos(q) * k, .1, X.z + Math.sin(q) * k, 0, .35 + Math.random() * .4, 0, { life: 1.3, size: .035, c: [1.6, 2.4, 4] }); }
    const S = this.fl >= 1, N = Math.max(0, 1 - this.tm / this.left), n = measures(this.fl, this.o.room); ui.gauge('f', { label: 'Moonlight', v: this.fl, text: n === 1 ? 'One measure' : `${n} measures` }); ui.gauge('n', { label: this.cld > .5 ? 'A cloud' : 'The moon is in the window', v: N });
    if (S || N <= 0) { this.ph = 'end'; this.et = 0; ui.clear(); ui.hint(''); ui.step(9); sfx('charge', .7); }
  }
  over(dt) { this.et += dt; this.ti.multiplyScalar(Math.exp(-4 * dt)); this.br = damp(this.br, 0, 3, dt); this.cld = damp(this.cld, 0, 3, dt); this.x.multiplyScalar(Math.exp(-1.2 * dt)); hum(.35 * Math.exp(-this.et), 256); const k = this.fl; if (Math.random() < dt * 40 * k) { const a = Math.random() * TAU, q = Math.sqrt(Math.random()) * 2.4; this.sparks.add(Math.cos(a) * q, .1, Math.sin(a) * q, 0, .7 + Math.random(), 0, { life: 1.4, size: .04, c: [1.6, 2.4, 4.2] }); } this.cam([0, 6.4, 6.9], [0, .1, 0]);
    if (this.et > 1.8 && !this.fin) { this.fin = 1; hum(0); const n = measures(k, this.o.room); finish(this, n === 1 ? 'One measure of moonlight' : `${n} measures of moonlight`, k > .97 ? 'The basin is full to the brim' : k > .7 ? 'Most of it has stayed' : k > .35 ? 'About half of it has stayed' : 'Only a little of it has stayed', 'The moon has gone behind the roof, but the water is still shining. It’s cool, and it hardly weighs anything.', k, 'That’s enough for tonight'); } }
}
const U4 = (u, h, z) => u.set(h.x, h.z, z, 0);
export const measures = (q, room = 16) => Math.min(room, 1 + Math.round(9 * clamp(q)));
void cyl;
