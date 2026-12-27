// What all the places behind a crack have in common: the split in the air, the five lights, and the stone in the middle that they set free.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, noise3 } from './core.js';
import { roughMesh, roughPlanes, polyhedron, volume } from './gems.js';
import { NOISE } from './craft_field.js';
import { sprite } from './hollow.js';
import { sfx } from './audio.js';
import { light } from './tex.js';

export const mul = (c, k) => c.map(v => v * k), arr = (n, f) => [...Array(n)].map((_, i) => f(i));

// ---------- the split: it always turns its broad side towards you ----------
let SG = null; const uT = { value: 0 }; export const splitTime = dt => { uT.value += dt; };
export function split(h = 2.5, k = 1) {
  SG ||= new THREE.PlaneGeometry(1, 1).translate(0, .5, 0); const m = new THREE.Mesh(SG, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { t: uT, k: { value: k } },
    vertexShader: 'varying vec2 v; void main(){ v=uv*2.-1.; vec4 c=modelMatrix*vec4(0.,0.,0.,1.); vec3 f=cameraPosition-c.xyz; f.y=0.; f=normalize(f); vec3 r=normalize(cross(vec3(0.,1.,0.),f)); vec3 s=vec3(length(modelMatrix[0].xyz),length(modelMatrix[1].xyz),1.); gl_Position=projectionMatrix*viewMatrix*vec4(c.xyz+r*position.x*s.x+vec3(0.,position.y*s.y,0.),1.); }',
    fragmentShader: `uniform float t,k; varying vec2 v; ${NOISE}
      float jag(float y){ return .55*(n2(vec2(y*2.1,3.))-.5)+.30*(n2(vec2(y*6.3,8.))-.5)+.14*(n2(vec2(y*17.,1.))-.5)+.03*sin(t*.7+y*3.); }
      void main(){ float y=v.y, x=v.x-jag(y)*(1.-y*y*.3), w=.17*k*pow(max(0.,1.-y*y),.75)*(.55+.9*n2(vec2(y*4.+9.,t*.12))), d=abs(x)-w, q=smoothstep(.012,-.012,d), end=smoothstep(1.,.90,abs(y))*smoothstep(1.,.72,abs(v.x));
        float e=exp(-abs(d)*46.)+.30*exp(-max(d,0.)*8.)*(.8+.2*sin(t*1.7+y*5.)); vec2 p=vec2(x*1.4,y*2.2); float c=fbm(p*2.+vec2(t*.05,-t*.09)), s=pow(n2(p*38.),18.)*3.;
        vec3 deep=mix(vec3(.010,.016,.045),vec3(.07,.17,.33),c*c*1.6)+vec3(.9,1.,1.1)*s; vec3 o=deep*q*.32+vec3(.42,.72,1.25)*e*1.5; gl_FragColor=vec4(o,clamp(q+e*.9,0.,1.)*end); }` })); m.scale.set(h * .52, h, 1); m.frustumCulled = false; m.renderOrder = 8; m.userData.keep = 1; return m;
}

// ---------- the lights ----------
let WG = null; export function wisp(I, x, y, z, o = {}) {
  WG ||= { g: new THREE.IcosahedronGeometry(.032, 1), m: new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 4.4, 3.1) }) }; const m = new THREE.Mesh(WG.g, WG.m); m.userData.keep = 1; I.scene.add(m); const q = { i: I.L.length, p: V3(x, y, z), m, s: sprite(I, x, y, z, [.95, .78, .45], 1.1), got: 0, on: o.on ?? 1, k: 0 }; I.L.push(q); return q;
}
export const show = (q, on = 1) => { q.on = on; };
export function take(I, q) { if (q.got) return; q.got = 1; q.on = 1; q.fly = { a: q.p.clone(), t: 0 }; sfx('glint'); sfx('ring2', .4); I.hot = I.hot.filter(h => h.id !== 'l' + q.i); }
export const spotAt = (I, id, p, label, r = 2.4) => { I.hot = I.hot.filter(h => h.id !== id); I.hot.push({ id, p, r, label }); };

// ---------- the stone: five arcs of light turn round it, and every light that comes back takes one of them away ----------
export function heart(I, st, x, y, z) {
  const m = roughMesh(st.gem, st.seed, { bounces: 3, glow: .14, clarity: .95, col: st.col }), k = .17 / Math.cbrt(volume(polyhedron(roughPlanes(st.gem, st.seed))) * 3 / (4 * PI)); m.scale.setScalar(k); m.position.set(x, y, z); m.userData.keep = 1; I.scene.add(m);
  const g = new THREE.TorusGeometry(1, .012, 6, light() ? 40 : 72, TAU * .78), arcs = arr(5, i => { const a = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(1.5, 2.2, 3.2), transparent: true })); a.position.set(x, y, z); a.scale.setScalar(.30 + i * .045); a.rotation.set(i * 1.1, i * 2.3, 0); I.scene.add(a); return a; });
  I.H = { p: V3(x, y, z), m, arcs, s: sprite(I, x, y, z, [.10, .15, .24], 1.7), n: 0, st };
}
// every frame, for every place
export function frame(I, dt) {
  splitTime(dt); const t = I.t, H = I.H; if (!H) return;
  for (const q of I.L) {
    q.k += ((q.on ? 1 : 0) - q.k) * Math.min(1, dt * 4); if (q.fly && !q.home) { const f = q.fly; f.t += dt / 1.7; const e = smooth(0, 1, f.t); q.p.lerpVectors(f.a, H.p, e); q.p.y += .7 * Math.sin(Math.min(1, f.t) * PI); q.p.x += .35 * Math.sin(f.t * 9 + q.i) * (1 - e); if (Math.random() < dt * 40) I.sparks.add(q.p.x, q.p.y, q.p.z, (Math.random() - .5) * .3, .1, (Math.random() - .5) * .3, { life: .8, size: .008, c: [4, 3.4, 2] }); if (f.t >= 1) { q.home = 1; q.on = 0; const a = H.arcs[H.n++]; if (a) a.userData.go = 0; sfx('glint'); sfx('ring2', .5); if (H.n >= 5) I.done?.(); } }
    const b = q.fly ? 0 : .04 * Math.sin(t * 1.6 + q.i * 2); q.m.visible = q.s.visible = q.k > .02; q.m.position.set(q.p.x, q.p.y + b, q.p.z); q.s.position.copy(q.m.position); q.m.scale.setScalar(q.k); q.s.material.opacity = q.k * (.8 + .2 * noise3(t * 3, q.i * 7, 0));
  }
  H.m.rotation.y = t * .25; H.m.position.y = H.p.y + .03 * Math.sin(t); H.arcs.forEach((a, i) => { a.rotation.x += dt * (.3 + i * .07) * (i % 2 ? -1 : 1); a.rotation.z += dt * (.4 - i * .05); if (a.userData.go !== undefined) { a.userData.go += dt; a.material.opacity = clamp(1 - a.userData.go * 1.3); a.scale.setScalar(a.scale.x + dt * .5); a.visible = a.userData.go < .8; } });
}
void lerp; void RNG;
