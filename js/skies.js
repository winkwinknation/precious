// The weather over the forest: clear, windy, rain or fog. It changes four times a day and is the same for everybody who looks at the same hour, so that Gerda can write it on her map.
import { THREE, V3, TAU, clamp, lerp, damp, look, uTime } from './core.js';
import { S } from './state.js';
import { hash, SPARK } from './country.js';
import { flakes } from './snow.js';
import { light } from './tex.js';
import { loop } from './audio.js';

export const KIND = {
  clear: { n: 'clear', wind: .22 },
  wind: { n: 'windy', wind: .92, d: 'The wind pushes hard. It decides more than usual where a tree comes down.' },
  rain: { n: 'rain', wind: .42, d: 'Emberwood stays cool in the rain, and mushrooms come up everywhere.' },
  snow: { n: 'snow', wind: .3, d: 'You don\u2019t see far, and it\u2019s so quiet that the wolves don\u2019t hear you either.' },
  fog: { n: 'fog', wind: .06, d: 'You don\u2019t see far, and the animals don\u2019t either.' },
  still: { n: 'nothing', wind: 0, d: 'There is no wind in there, and there never has been.' },
};
// How likely each of them is, for every part of the forest: windy, rain, fog
const ODDS = [[.18, .20, .10], [.22, .20, .08], [.10, .26, .26], [.36, .10, .06], [.10, .20, .22], [.14, .18, .18], [.42, .18, .14], [.26, .16, .22], [.05, .34, .30], [.20, .36, .08], [.24, .05, .12], [.10, .22, .20]], COLD = 9, NONE = 11; // COLD: where it snows instead of raining
export function at(day, hour, reg = 0) { if (reg === NONE && S.fo?.end !== 'fell') return 'still'; while (hour >= 24) { hour -= 24; day++; } const q = Math.floor(hour / 6), a = hash(day * 4 + q, 17, 991 + reg * 7), b = hash(Math.floor((day * 4 + q) / 2), 29, 997 + reg * 7), v = b < .55 ? hash(Math.floor((day * 4 + q) / 2), 31, 983 + reg * 7) : a, o = ODDS[reg] || ODDS[0], f = o[2] * (q === 1 || q === 0 ? 1.6 : .6); /* fog likes the morning */ return v < o[0] ? 'wind' : v < o[0] + o[1] ? reg === COLD ? 'snow' : 'rain' : v < o[0] + o[1] + f ? 'fog' : 'clear'; }
const PART = ['before dawn', 'in the morning', 'in the afternoon', 'in the evening'];
// What a storm glass on your wall knows: tomorrow, and the day after as well if it is a very good one
export function ahead(reg) {
  const q = S.gk?.s; if (!q || reg === NONE) return ''; const of = d => { const L = [1, 2, 3].map(i => at(S.day + d, i * 6 + 1, reg)), one = k => KIND[k].n; return L.every(k => k === L[0]) ? `${one(L[0])} all day` : L[0] === L[1] ? `${one(L[0])}, and ${one(L[2])} in the evening` : L[1] === L[2] ? `${one(L[0])} in the morning, and then ${one(L[1])}` : `${one(L[0])} in the morning, ${one(L[1])} in the afternoon, and ${one(L[2])} in the evening`; };
  return ` Your storm glass says for tomorrow: ${of(1)}.${q.q >= .8 ? ` The day after: ${of(2)}.` : ''}`;
}
export function forecast(reg) { const h = S.hour, now = at(S.day, h, reg), q = Math.floor(h / 6), then = at(S.day, (q + 1) * 6, reg); return `${KIND[now].n[0].toUpperCase()}${KIND[now].n.slice(1)}${then !== now ? `, ${KIND[then].n} ${q === 3 ? 'after midnight' : PART[q + 1]}` : ''}`; }

// ---------- falling water ----------
const BOX = [17, 13, 17];
function drops() {
  const n = light() ? 420 : 1100, g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-1, 0, 0, 1, 0, 0, 1, 1, 0, -1, 1, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); const a = new Float32Array(n * 4); for (let i = 0; i < n * 4; i++) a[i] = Math.random(); g.setAttribute('aS', new THREE.InstancedBufferAttribute(a, 4)); g.instanceCount = n;
  const m = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { uT: uTime, uK: { value: 0 }, uW: { value: V3() }, uL: { value: new THREE.Color(.7, .78, .85) } },
    vertexShader: `attribute vec4 aS;uniform float uT,uK;uniform vec3 uW;varying float vA;varying vec2 vU;void main(){vec3 B=vec3(${BOX.map(v => v.toFixed(1)).join(',')});vec3 v=vec3(uW.x,-1.,uW.z)*(8.5+3.*aS.w);vec3 p=aS.xyz*B+v*uT;p=mod(p-cameraPosition+B*.5,B)-B*.5+cameraPosition;vec3 d=normalize(v),e=p-cameraPosition;float l=length(e);vec3 s=normalize(cross(d,e));p+=d*position.y*(.26+.22*aS.w)+s*position.x*(.0035+.0011*l);vA=step(aS.w,uK)*smoothstep(.5,1.8,l)*(1.-smoothstep(5.8,8.4,l));vU=vec2(position.x,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    fragmentShader: `uniform vec3 uL;varying float vA;varying vec2 vU;void main(){float a=vA*(1.-vU.x*vU.x)*sin(vU.y*3.1416)*.34;if(a<.004)discard;gl_FragColor=vec4(uL,a);}` });
  const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.renderOrder = 6; o.visible = false; return o;
}
// ---------- clouds ----------
function lid() {
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, transparent: false, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, depthWrite: false, depthTest: false, /* drawn right after the sky and before everything solid */ uniforms: { uT: uTime, uK: { value: 0 }, uC: { value: new THREE.Color(.5, .55, .6) } }, vertexShader: 'varying vec3 vD;void main(){vD=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'uniform float uT,uK;uniform vec3 uC;varying vec3 vD;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.,1.)),f.x),f.y);}void main(){float y=max(vD.y,.02);vec2 q=vD.xz/(y+.22)*1.5+uT*.012;float a=n(q)*.55+n(q*2.1+7.)*.28+n(q*4.3+3.)*.17;vec3 c=uC*mix(.72,1.2,a)*mix(1.08,.86,smoothstep(0.,.7,vD.y));gl_FragColor=vec4(c,uK*smoothstep(-.12,.03,vD.y));}' });
  const o = new THREE.Mesh(new THREE.SphereGeometry(700, 32, 20), m); o.frustumCulled = false; o.renderOrder = -9; o.visible = false; return o;
}

const GREY = new THREE.Color(), C = new THREE.Color();
export class Sky {
  // F: the forest. reg: which part, for how likely everything is
  constructor(F, reg) { this.F = F; this.reg = reg; this.k = this.now(); this.rain = this.k === 'rain' ? 1 : 0; this.fog = this.k === 'fog' ? 1 : 0; this.grey = this.k === 'rain' ? 1 : this.k === 'fog' ? .8 : this.k === 'still' ? .62 : 0; this.wet = this.rain; this.gust = 0; this.t = 0; F.scene.add(this.dr = drops(), this.li = lid()); this.snow = this.k === 'snow' ? 1 : 0; if (this.snow) this.grey = .88; if (F.def?.snow) F.scene.add(this.fl = flakes()); this.wind(1); }
  now() { return this.F.o.sky || at(S.day, S.hour, this.reg); }
  // The wind of the trip keeps its side, and is as strong as the weather says
  wind(q) { const w = this.F.wind, K = KIND[this.k].wind; w.k = q >= 1 ? K : lerp(w.k, K, q); }
  update(dt) {
    const F = this.F, p = F.camera.position; if ((this.t -= dt) < 0) { this.t = 3; const k = this.now(); if (k !== this.k) { this.k = k; F.o.onSky?.(k); } loop('rain', this.rain * .9); loop('wind', clamp(F.wind.k * 1.1 - .2) * .9); }
    const wr = this.k === 'rain' ? 1 : 0, wf = this.k === 'fog' ? 1 : 0; this.rain = damp(this.rain, wr, .35, dt); this.fog = damp(this.fog, wf, .2, dt); this.grey = damp(this.grey, wr ? 1 : wf ? .8 : this.k === 'snow' ? .88 : this.k === 'still' ? .62 : this.k === 'wind' ? .3 : 0, .25, dt); this.wet = wr ? damp(this.wet, 1, .12, dt) : damp(this.wet, 0, .02, dt); this.wind(1 - Math.exp(-.15 * dt)); if (this.fl) { const ws = this.k === 'snow' ? 1 : 0, f = this.fl.material.uniforms, d = 1 - F.nightK; this.snow = damp(this.snow, ws, .25, dt); this.fl.visible = this.snow > .02; f.uK.value = this.snow; f.uW.value.set(Math.sin(F.wind.a) * F.wind.k * .9, 0, Math.cos(F.wind.a) * F.wind.k * .9); f.uL.value.setRGB(.80, .86, .94).multiplyScalar(.16 + .84 * d); SPARK.value = (.05 + .95 * d) * (1 - this.grey); }
    const day = 1 - F.nightK, on = this.rain > .02; this.dr.visible = on; if (on) { const u = this.dr.material.uniforms; u.uK.value = this.rain; u.uW.value.set(Math.sin(F.wind.a) * F.wind.k * .5, 0, Math.cos(F.wind.a) * F.wind.k * .5); u.uL.value.setRGB(.62, .70, .78).multiplyScalar(.12 + .88 * day); if (Math.random() < dt * 46 * this.rain) { const a = Math.random() * TAU, d = .8 + Math.random() * 5.5, x = F.w.pos.x + Math.sin(a) * d, z = F.w.pos.z + Math.cos(a) * d; F.dust.add(x, F.top(x, z) + .03, z, (Math.random() - .5) * .5, .7 + Math.random() * .4, (Math.random() - .5) * .5, { life: .2, size: .016, c: [.6, .66, .72], a: .5 * (.2 + .8 * day), grav: 5 }); } }
    this.li.visible = this.grey > .02; this.li.position.copy(p); if (this.li.visible) { this.li.material.uniforms.uK.value = Math.min(1, this.grey * 1.05); this.li.material.uniforms.uC.value.setRGB(.50, .55, .60).multiplyScalar(lerp(.018, 1, day)); }
    // leaves that the wind carries along
    if (F.def.snow) { if (F.wind.k > .55 && Math.random() < dt * 16 * F.wind.k) { const a = F.wind.a + Math.PI + (Math.random() - .5) * 2.4, d = 3 + Math.random() * 7, x = F.w.pos.x + Math.sin(a) * d, z = F.w.pos.z + Math.cos(a) * d, v = 3 + Math.random() * 3; F.dust.add(x, F.top(x, z) + .06, z, Math.sin(F.wind.a) * v, .12, Math.cos(F.wind.a) * v, { life: 1.6, size: .10, size1: .7, c: [.72, .78, .85].map(q => q * (.25 + .75 * day)), a: .10, drag: .3, fadeIn: .3 }); } } else if (F.wind.k > .6 && Math.random() < dt * 5 * F.wind.k) { const a = F.wind.a + Math.PI + (Math.random() - .5) * 2.2, d = 5 + Math.random() * 7, x = F.w.pos.x + Math.sin(a) * d, z = F.w.pos.z + Math.cos(a) * d, v = 2.2 + Math.random() * 2; F.dust.add(x, F.H(x, z) + .6 + Math.random() * 3.4, z, Math.sin(F.wind.a) * v, -.1, Math.cos(F.wind.a) * v, { life: 3, size: .05, c: [.30, .24, .09], a: .9 * (.25 + .75 * day), grav: .35, drag: .2 }); }
  }
  // Called after the forest has set its lights for this moment
  shade() {
    const F = this.F, g = this.grey, D = F.def, day = 1 - F.nightK; F.sun.intensity *= 1 - .80 * g; F.hemi.intensity *= 1 + .18 * g * day; F.scene.environmentIntensity *= 1 - .22 * g; GREY.setRGB(.46, .51, .55).multiplyScalar(lerp(.03, 1, day)); look.fogCol.lerp(GREY, .8 * g); look.fogSun.lerp(GREY, .9 * g); look.fogD = (D.fog ?? .010) * (1 + .55 * this.rain) + .034 * this.fog + .020 * (this.snow || 0); look.fogH = lerp(D.fogH ?? .035, .012, Math.max(this.fog, this.snow || 0));
    const m = F.landM.material; m.color.copy(C.setScalar(1 - .34 * this.wet)); m.roughness = 1 - .42 * this.wet; m.envMapIntensity = .7 + .3 * this.wet;
  }
}
