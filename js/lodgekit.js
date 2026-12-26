// The level without a name: black cut stone, and the eyes that look out of it. What lives down there is in horror.js.
import { THREE, V3, TAU, lerp, uTime, GLSL_NOISE, RNG } from './core.js';
import { mat, light } from './tex.js';
import { MATS, defMat } from './world.js';
import { grid } from './props.js';

const WORLD = s => { s.uniforms.uTime = uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{vec4 wq=vec4(position,1.);\n#ifdef USE_INSTANCING\nwq=instanceMatrix*wq;\n#endif\nvWq=(modelMatrix*wq).xyz;}'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vWq;uniform float uTime;' + GLSL_NOISE); };
export function mats() {
  if (MATS.nglass) return;
  // black stone with something a long way behind it. The glimmer stays where it is while the stone moves
  const g = new THREE.MeshStandardMaterial({ color: 0x15110f, roughness: .13, metalness: .2, envMapIntensity: 1.3, vertexColors: true, flatShading: true });
  g.onBeforeCompile = s => { WORLD(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{vec3 rd=normalize(vWq-cameraPosition),nw=inverseTransformDirection(normal,viewMatrix);rd=normalize(refract(rd,nw,.62)+rd*.001);vec3 a=vWq+rd*.35,b=vWq+rd*1.1;float n=pNoise(a*2.3+vec3(0.,uTime*.05,0.)),q=pNoise(b*1.5-vec3(uTime*.035,0.,0.)),e=pow(1.-abs(2.*n-1.),16.),g=pow(1.-abs(2.*q-1.),22.),m=pNoise(b*.7);float f=pow(1.-abs(dot(normalize(vViewPosition),normal)),4.);float fc=fract(sin(dot(floor(nw*31.),vec3(12.9898,78.233,37.719)))*43758.5453);totalEmissiveRadiance+=(vec3(.21,.17,.04)*e*.22+vec3(.24,.045,.03)*g*.34)*smoothstep(.38,.72,m)*(.35+fc)+vec3(.013,.010,.009)*fc*fc+vec3(.026,.020,.016)*f;}'); }; g.customProgramCacheKey = () => 'nglass'; defMat('nglass', g);
  const r = mat('rock').clone(); r.vertexColors = true; r.flatShading = true; r.roughness = 1; r.userData = { T: 2 }; r.color = new THREE.Color(1.15, 1.12, 1.2); MATS.nrock = r;
  // eggs: a thin wet skin, a little light behind it, and something dark in there that moves now and then
  const e = new THREE.MeshStandardMaterial({ color: 0x8a7a4a, roughness: .24, envMapIntensity: .8, emissive: new THREE.Color(1, 1, 1), vertexColors: true });
  e.onBeforeCompile = s => { WORLD(s); s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n{float f=abs(dot(normalize(vViewPosition),normal)),n=pNoise(vWq*17.+vec3(0.,sin(uTime*.55+vWq.x*4.)*.5,uTime*.09)),v=pow(1.-abs(2.*pNoise(vWq*31.)-1.),7.);float d=smoothstep(.42,.60,n)*smoothstep(.35,.95,f);totalEmissiveRadiance=mix(vec3(.17,.10,.022),vec3(.66,.52,.13),f*f)*(1.-.86*d)*(.82+.18*sin(uTime*1.1+vWq.z*3.+vWq.x*2.))-vec3(.10,.16,.05)*v*.8;totalEmissiveRadiance=max(totalEmissiveRadiance,vec3(.02,.006,.002));}'); }; e.customProgramCacheKey = () => 'neggs'; defMat('nglow', e);
  defMat('nbone', new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .46, envMapIntensity: .55, vertexColors: true }));
  const c = mat('cloth').clone(); c.vertexColors = true; c.color = new THREE.Color(1, 1, 1); c.side = THREE.DoubleSide; c.userData = { T: .5 }; if ('sheen' in c) c.sheen = 0; c.roughness = 1; c.envMapIntensity = .4; MATS.ncoat = c;
  defMat('nwarm', new THREE.MeshStandardMaterial({ color: 0x6a4020, roughness: .4, emissive: new THREE.Color(1.0, .42, .08), emissiveIntensity: .8, vertexColors: true }));
}
// An eye. It looks along +z. The hole in the middle has nine corners, but you have to be very close to see that. aLid: 0 open, 1 shut
let EM = null; export const eyeMat = () => EM ||= (() => {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: .07, metalness: 0, envMapIntensity: 1.3 });
  m.onBeforeCompile = s => {
    s.uniforms.uTime = uTime; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aLid;varying vec3 vOb;varying float vLi;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOb=position;vLi=aLid;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vOb;varying float vLi;uniform float uTime;' + GLSL_NOISE).replace('#include <color_fragment>', `#include <color_fragment>
      vec3 eo=normalize(vOb);float ea=acos(clamp(eo.z,-1.,1.)),et=atan(eo.y,eo.x),ew=.69813,er=ea*cos(mod(et,ew)-ew*.5)/cos(ew*.5),up=asin(clamp(eo.y,-1.,1.));
      float ve=pow(1.-abs(2.*pNoise(eo*5.5+3.)-1.),9.)+.6*pow(1.-abs(2.*pNoise(eo*11.)-1.),9.);
      vec3 ew3=mix(vec3(.50,.40,.27),vec3(.36,.022,.02),clamp(ve*smoothstep(.55,1.15,ea)*1.2+smoothstep(.95,1.5,ea)*.75,0.,1.));
      float fi=.45+.55*pNoise(vec3(cos(et)*9.,sin(et)*9.,ea*2.5));vec3 ei=mix(vec3(.62,.30,.05),vec3(.15,.085,.03),smoothstep(.24,.58,ea))*fi*(1.-.92*smoothstep(.50,.60,ea));
      vec3 ec=mix(ei,ew3,smoothstep(.58,.65,ea));ec*=smoothstep(.215,.26,er);
      float l1=mix(.60,-.12,vLi)+.05*sin(eo.x*5.),l2=mix(-.58,-.12,vLi),li=max(smoothstep(l1-.02,l1+.02,up),1.-smoothstep(l2-.02,l2+.02,up));vec3 lc=mix(vec3(.34,.055,.05),vec3(.15,.075,.075),smoothstep(0.,.22,min(abs(up-l1),abs(up-l2))))*(.6+.6*pNoise(eo*vec3(4.,14.,4.)));
      diffuseColor.rgb=mix(ec*.24*(1.-.55*smoothstep(.22,.0,l1-up)),lc*.30,li);`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor=mix(.05,.34,li);').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance+=(ei*.16*(1.-smoothstep(.56,.62,ea))*smoothstep(.215,.26,er)+ew3*.010)*(1.-li);');
  }; m.customProgramCacheKey = () => 'lodgeeye2'; return m;
})();
let EG = null; export const eyeGeo = () => EG ||= new THREE.SphereGeometry(1, light() ? 14 : 24, light() ? 10 : 18);

// ---------- cut stone ----------
// A body with flat sides. P: rings of [height, half width, half depth, how far forward]; n: how many sides; j: how uneven
export function cut(P, n, sd, o = {}) {
  const j = o.j ?? .10, k = o.k ?? .5, R = RNG(Math.round(sd * 97) + 3), J = P.map(() => [...Array(n)].map(() => 1 + (R() - .5) * 2 * j)), T = P.map((_, i) => (i % 2) * .5 * k), flip = P[0][0] > P[P.length - 1][0];
  return grid(n, P.length - 1, (u, v) => { const a0 = Math.round(u * n), i = Math.round(v * (P.length - 1)), a = -(a0 + T[i]) / n * TAU, [y, w, d, z = 0] = P[i], m = J[i][a0 % n]; return [Math.sin(a) * w * m, y, Math.cos(a) * d * m + z, u, v, .8 + .3 * J[i][(a0 + 1) % n]]; }, { exact: 1, loop: 1, flip });
}
// One splinter that stands up from where it is put: r how thick, h how long, lean in x and z
export const splinter = (b, m, x, y, z, r, h, o = {}) => b.geo(m, cut([[0, r * .8, r * .8], [h * .55, r, r], [h * .82, r * .7, r * .7], [h, .002, .002]], o.n || 6, x * 3.3 + z * 7.1 + h, { j: .16 }), x, y, z, { rx: o.rx || 0, rz: o.rz || 0, ry: o.ry || 0, c: o.c || [1, 1, 1] });
// A tooth that grows out of the rock: r how thick, h how long, bent a little; the gum it sits in comes with it
export const fang = (b, x, y, z, r, h, o = {}) => { const lo = light(), sd = x * 3.3 + z * 7.1 + h, B = (o.bend ?? .34) * h, A = sd * 5, R = v => v < .10 ? lerp(1.75, 1.32, v / .10) : v < .15 ? lerp(1.32, 1.0, (v - .10) / .05) : Math.pow(1 - (v - .15) / .85, .72), G = [.20, .045, .040], T = [.50, .39, .22], D = [.24, .15, .08];
  b.geo('nbone', grid(lo ? 6 : 10, lo ? 6 : 11, (u, v) => { const a = u * TAU, w = r * R(v) * (1 + .05 * Math.sin(a * 5 + sd) * (v > .15 ? 1 : 2.4)), k = Math.max(0, v - .12), c = v < .11 ? G : mix3(D, T, Math.min(1, (v - .11) * 3.2)).map(q => q * (.86 + .14 * Math.sin(v * 40 + sd))); return [-Math.cos(a) * w + Math.cos(A) * B * k * k, v * h, Math.sin(a) * w + Math.sin(A) * B * k * k, u, v, c]; }, { exact: 1, loop: 1, flip: 1 }), x, y, z, { rx: o.rx || 0, rz: o.rz || 0, ry: o.ry || 0 }); };
const mix3 = (a, b, k) => a.map((v, i) => lerp(v, b[i], k));
// A clutch of eggs. L: [x, y, z, size]
let SG = null; export const eggs = (b, x, y, z, L, o = {}) => { SG ||= new THREE.SphereGeometry(1, light() ? 10 : 18, light() ? 7 : 12); for (const [X, Y, Z, s] of L) b.geo('nglow', SG.clone().scale(1, 1.18, 1).rotateZ(-X * 1.5).rotateX(Z * 1.5), x + X, y + Y, z + Z, { s, ry: X * 9 }); void o; };
void V3;
