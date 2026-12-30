// The moon house: the old glasshouse, once the enchanting table has moved to the round house. A silver basin that catches moonlight, eight pots, and eight plants that drink it.
// Rules, windows and pictures. The work with the basin is in craft_moon.js, the plants are in flora4.js, the garden around it in garden.js.
// S.mh: { own: day, l: moonlight, d: last night that you held the moon, p: { plant: { g: nights, o: it has flowered before } }, bd: { k: seed, e: element } }
import { THREE, V3, TAU, PI, RNG, damp } from './core.js';
import { S, changed, pay as coins } from './state.js';
import { SIDE, start, advance } from './errands.js';
import { el, btn, toast, close, crowns, fade } from './ui.js';
import { sfx } from './audio.js';
import { sheet, note, row, rows, h4, empty } from './panels.js';
import { lathe } from './designs.js';
import { light } from './tex.js';
import { plotGeo, floraMat } from './flora.js';
import { MOON } from './flora4.js';
import { PLANT, EL, seeds, addHerb, takeHerb, have } from './herbs.js';
import { sk } from './skills.js';

import { NOISE, shine } from './craft_field.js';
import * as Gr from './green.js'; import { glass } from './garden.js';

import { clamp, lerp, smooth, noise3, input } from './core.js';
import { mat } from './tex.js';
import { Macro, add, cyl } from './craft_smelt.js';
import { rbox } from './props.js';
import { craft as ui } from './ui.js';
import { hum, loop } from './audio.js';
import { std, leave } from './craft_lab.js';
import { held, finish } from './craft_field.js';
// ---- craft_moon.js
const $craft_moon = (() => {
// The moon in the basin: once a night, in the old glasshouse. Black water in a silver bowl, and the moon swims in it. Whoever keeps it quiet for long enough can draw it off as moonlight.











const RB = 2.72, MR = .46, OK = [.80, .56]; // the water, the moon, and the ring on the bottom of the basin: wide at first, narrower towards the end
class MoonBasin extends Macro {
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
const measures = (q, room = 16) => Math.min(room, 1 + Math.round(9 * clamp(q)));
void cyl;
return { MoonBasin, measures };
})();
const { MoonBasin, measures } = $craft_moon;

let G = null; export const PRICE = 700000, MAX = 16, NIGHTS = 4, SEEDL = 3, LILY = 120;
const at = n => S.sq?.moons === n, gone = id => S.sq?.[id] === 'done', mh = () => S.mh, touch = () => document.body.classList.contains('touch');
export const own = () => !!S.mh?.own, night = (h = S.hour) => h >= 20 || h < 5, tonight = () => Math.floor((S.day * 24 + S.hour - 12) / 24), fresh = () => own() && night() && S.mh.d !== tonight();
export const ripe = k => (S.mh?.p[k]?.g ?? 0) >= NIGHTS, there = () => MOON.filter(k => S.mh?.p[k]), grownOnce = () => there().filter(k => S.mh.p[k].o || ripe(k)).length;
const gives = () => 3, look1 = p => p.o ? .64 + .36 * Math.min(1, p.g / NIGHTS) : Math.min(1, .14 + .86 * p.g / NIGHTS), EIGHT = ['The owl orchid', 'The salamander fern', 'The day’s eye', 'The stone oak', 'The rain string', 'The glass thistle', 'The well lily', 'The finger root'], name = k => EIGHT[MOON.indexOf(k)], small = k => name(k)[0].toLowerCase() + name(k).slice(1);
const list = L => L.length < 2 ? L.join('') : `${L.slice(0, -1).join(', ')} and ${L[L.length - 1]}`, cnt = (n, a, b) => n === 1 ? a : `${n} ${b}`;

// ---------- the quest ----------
Object.assign(SIDE, {
  moons: {
    who: 'bettany', t: 'A seed that never came up', steps: [
      { at: 'bettany', s: 'Bettany Reeve has written to you. Ask her about her grandmother’s seed. She’s at her cart on the market square.', opt: 'Ask her about the seed', back: ['So you got my note! I was in the shed on Sunday, looking for string, and I found this instead. My gran gave it to me when I was seven. It’s heavy for a seed, isn’t it? And it’s cold, even in the summer.', 'She said that it only comes up in moonlight, and only if somebody makes a proper fuss of it. I tried it five years in a row. I put it on the window sill and in the garden, and once I even slept next to it. Nothing!', 'And then it came back to me where I’d seen another one. Osric Thale had a row of them, in the glasshouse, on a silver plate. He told me that they were buttons. As if I didn’t know a seed when I see one!', 'You take it, love. You’ve got the glasshouse now, and you know about things like that. But if it ever comes up, I’d like to see it.'] },
      { at: 'garden', s: 'Look at the bare stone in your glasshouse, behind the workshop.', back: ['Now that the table’s gone, you can see the stone properly. The pale ring on it isn’t from the table. It’s much smaller, and there’s a groove in the middle that something round used to stand in.', 'You scratch at the groove with your fingernail, and it shines. It’s silver. There was a basin on this stone long before there was a table.', 'You look up. Right above it, in the roof, there’s one pane of glass that’s perfectly clear, while all the others have bubbles in them.'] },
      { at: 'garden', s: () => own() ? 'Look at the moon basin in your glasshouse.' : `Have a silver basin made for the stone in your glasshouse. With the pots and the new shelves, it costs ${crowns(PRICE)}.`, back: ['The basin fits the groove as if it had always been there. You fill it with rainwater from the butt, and the water looks black.', 'You put Bettany’s seed into the first pot, right at the front, where the light falls on it.'] },
      { at: 'garden', s: 'Go to the glasshouse after eight in the evening and hold the moon in the basin. The seed needs the moonlight.', back: ['You carry a cup of the water over to the pot. It lights up the whole staging, and it makes no sound at all when you pour it out.', 'The soil drinks it, and it goes on shining for a while from below. Then something in there moves.'] },
      { at: 'garden', s: 'Wait until Bettany’s seed has grown up. It drinks one measure of moonlight every night. Then pick the first flowers.', back: ['There are eight flowers, and each of them has two round golden eyes. When you bend down to them, all eight of them look at you.', 'You take three. The others watch you do it, and one of them blinks.'] },
      { at: 'bettany', s: 'Show Bettany what has come out of her grandmother’s seed.', opt: 'Show her the owl orchid', back: ['Oh! Oh, look at that. It’s looking at me!', 'She always said that they’d know who I was. I thought she’d made it up, because she made up a lot of things. She said that the cat could count.', 'No, no, you keep them. I only wanted to know. I’m sixty-one years old, and I’ve just found out that my gran was telling the truth.', 'She used to say that any rare seed would turn into something else if you left it in the water overnight, next to the moon. I’d try that if I were you.'], then: () => { S.mh.told = S.day; changed('own'); } }],
    warm: { bettany: 30 }, rep: { commons: 3 } },
});

// ---------- what happens overnight ----------
export function morning(L) {
  if (S.mg?.tab && (S.mg.rank || 0) > 0 && S.day - S.mg.tab >= 2 && S.sq.moons === undefined) { start('moons'); L.push('There’s a note from Bettany Reeve in the letterbox: “I’ve found something in my shed, and I think it belongs in your glasshouse. Come by when you’ve got a minute. It’s nothing bad.”'); }
  const m = S.mh; if (!m?.own) return; m.l = Math.min(MAX, (m.l || 0) + 2); const was = there().filter(ripe), dry = []; for (const k of there()) { const p = m.p[k]; if (p.g >= NIGHTS) continue; if (m.l >= 1) { m.l--; p.g++; } else dry.push(k); }
  const now = there().filter(k => ripe(k) && !was.includes(k)); if (now.length) L.push(`${list(now.map((k, i) => i ? small(k) : name(k)))} in the moon house ${now.length > 1 ? 'have' : 'has'} opened.`);
  if (m.bd) { const k = MOON.find(q => PLANT[q].e === m.bd.e && !PLANT[q].odd); if (k && !m.p[k]) { m.p[k] = { g: 0 }; L.push(`The seed of the ${PLANT[m.bd.k].n.toLowerCase()} in the basin has turned to silver overnight. You’ve put it into a pot of its own.`); } m.bd = null; }
  if (grownOnce() >= 3 && !m.p.welllily) { m.p.welllily = { g: 0 }; L.push('There’s something in the seventh pot in the moon house, and nobody has planted it. It’s a round leaf, no bigger than a button, and it’s floating on top of the soil.'); }
  if (grownOnce() >= 6 && !m.p.fingerroot) { m.p.fingerroot = { g: 0 }; L.push('Something has come up in the last pot in the moon house. It looks like the tip of a finger.'); }
  if (dry.length && dry.length === there().length) L.push('There’s no moonlight left in the basin, so nothing has grown in the moon house last night.'); changed('garden');
}

// ---------- what you can do there ----------
const rare = () => Object.keys(seeds()).filter(k => PLANT[k]?.t === 3 && seeds()[k] > 0 && !Object.entries(mh().p).some(([q]) => PLANT[q].e === PLANT[k].e && !PLANT[q].odd));
export function label(id, i) {
  if (id === 'table') return !own() ? 'Look at the bare stone' : fresh() ? 'Hold the moon in the basin' : 'Look at the moon basin'; const k = MOON[i], p = S.mh?.p[k]; return !p ? 'Look at the empty pot' : ripe(k) ? `Pick ${small(k)}` : `Look at ${small(k)}`;
}
export function use(id, i) { // from the garden: true when it was one of ours
  if (id === 'table') { if (!S.mg?.tab) return false; if (own()) { if (at(2)) { advance('moons', null, 'The moon basin'); return true; } basin(); return true; } if (at(1)) { advance('moons', null, 'The bare stone'); return true; } if (at(2)) { offer(); return true; } return false; }
  if (id !== 'mh:pot') return false; const k = MOON[i], p = mh()?.p[k]; if (!p) { note('An empty pot', [i > 5 ? 'It’s filled with the same black soil as the others. Something might come up in it by itself one day.' : `The potter has scratched a small sign into the silver rim. It’s the sign for ${EL[PLANT[k].e].n.toLowerCase()}.`]); return true; } if (ripe(k)) { pick(k); return true; }
  const n = NIGHTS - p.g; note(PLANT[k].n, [PLANT[k].d, `It drinks one measure of moonlight every night. ${n > 1 ? `In ${n} nights` : 'Tomorrow morning'} you can pick ${gives()} sprigs.${mh().l < 1 ? ' But there’s no moonlight left in the basin.' : ''}`]); return true;
}
function pick(k) { const p = mh().p[k], n = gives(); p.g = 0; p.o = 1; addHerb(k, n, .92); sfx('leaf'); sfx('chirp', .3); changed('garden'); G.garden?.rebuild(); toast(`${PLANT[k].n}, ${n} sprigs. The plant stays where it is, and flowers again in four nights.`, 'good', 5000); if (k === 'owlorchid' && at(4)) setTimeout(() => at(4) && advance('moons', null, 'The owl orchid'), 900); G.save(); }
function offer() {
  sheet('A basin for the stone', 'In your glasshouse', () => [el('p', '', 'It has to be silver, a good arm’s length across, and so thin that it hums when you put it down. The silversmith in the harbour says that he’s always wanted to make something like that.'), el('p', '', 'With it come new shelves and eight pots with a silver rim. The clay pots can go into the garden.'), rows(row('Basin, shelves and pots', 'Everything is brought here and set up', crowns(PRICE), null)), el('div', 'acts', btn('Have the moon house made', () => { if (G.busy || !coins(PRICE)) return; close(true); build(); }, { pri: 1, off: S.money < PRICE, note: S.money < PRICE ? `You have ${crowns(S.money)}` : '' }), btn('Not yet', () => close()))], { size: 'small' });
}
async function build() { G.busy = true; await fade(true); G.clock(3); S.mh = { own: S.day, l: 0, d: -1, p: { owlorchid: { g: 0 } }, bd: null }; changed('own'); G.garden?.rebuild(); sfx('hammer'); await new Promise(r => setTimeout(r, 500)); sfx('ring2', .5); await fade(false); G.busy = false; setTimeout(() => at(2) && advance('moons', null, 'The moon basin'), 700); G.save(); }
function catchMoon() {
  const m = mh(), room = MAX - m.l, P = G.cur?.w ? 'table' : 'table'; G.clock(.5); return G.stage(() => new MoonBasin({ seed: (S.day * 37) % 900 + 1, ease: .35 * sk('msteady') + (S.mg?.specs ? .2 : 0), room, plants: MOON.map(k => m.p[k] ? [k, look1(m.p[k])] : ['', 0]), onDone: q => { const n = Math.floor(measures(q, room)); m.l = Math.min(MAX, m.l + n); m.d = tonight(); changed('garden'); G.toGarden(P).then(() => { G.save(); if (at(3)) advance('moons', null, 'The first cup'); else toast(`${cnt(n, 'One measure', 'measures')} of moonlight. There ${m.l === 1 ? 'is one' : `are ${Math.floor(m.l)}`} in the basin now.`, 'good', 4500); }); }, onCancel: () => G.toGarden(P) }));
}
const knowsS = T => gone('moons') || T.length > 1; let draw = null; const drop = n => `${Math.floor(n)} of ${MAX} measures`;
function basin() {
  const m = mh(); sheet('The moon basin', () => `${drop(m.l)} of moonlight`, d => { draw = d; const R = rare(), T = there(), n = T.filter(k => !ripe(k)).length, w = S.mg, room = w ? Math.floor(w.wellMax - w.well) : 0, bar = el('div', 'meter'), f = el('i'); bar.style.margin = '4px 0 12px'; f.style.width = `${m.l / MAX * 100}%`; bar.append(f);
    return [bar, el('p', 'note', !night() ? 'After eight in the evening, the moon stands over the clear pane in the roof. Then you can hold it in the basin. Without you, it collects two measures a night by itself.' : m.d === tonight() ? 'You’ve held the moon tonight already. Come back tomorrow evening.' : m.l >= MAX ? 'The basin is full to the brim. Nothing more would stay in it tonight.' : 'The moon stands right over the clear pane in the roof.'),
      fresh() && m.l < MAX ? el('div', 'acts', btn('Hold the moon in the basin', () => { close(true); catchMoon(); }, { pri: 1, key: 'E', code: 'KeyE' })) : null,
      h4('What grows here'), rows(...T.map(k => row(PLANT[k].n, ripe(k) ? 'It’s in flower. You can pick it.' : `${cnt(NIGHTS - m.p[k].g, 'One more night', 'more nights')}, with one measure of moonlight each`, null, ripe(k) ? btn('Pick it', () => { pick(k); draw?.(); }) : el('span')))), n ? el('p', 'note', `${n > 1 ? `The plants that are growing drink ${n} measures` : 'The plant that is growing drinks one measure'} a night.`) : null,
      knowsS(T) ? h4('Leave a seed in the water') : null, m.bd ? el('p', 'note', `A seed of the ${PLANT[m.bd.k].n.toLowerCase()} is lying at the bottom of the basin. You’ll see tomorrow what has become of it.`) : knowsS(T) ? R.length ? rows(...R.map(k => row(`${PLANT[k].n}, ${seeds()[k]}`, `${EL[PLANT[k].e].n}. You don’t have a moonlit plant of this element yet. It takes ${SEEDL} measures.`, null, btn('Put it in', () => { if (m.l < SEEDL) return; m.l -= SEEDL; if (--seeds()[k] <= 0) delete seeds()[k]; m.bd = { k, e: PLANT[k].e }; sfx('drip'); changed('garden'); G.save(); draw?.(); }, { off: m.l < SEEDL, note: m.l < SEEDL ? `Needs ${SEEDL} measures` : '' })))) : el('p', 'note', T.filter(k => !PLANT[k].odd).length > 5 ? 'You have a plant of every element.' : `A rare seed changes when it lies in the moonlight overnight. You still need one of these elements: ${list(MOON.filter(k => !PLANT[k].odd && !m.p[k]).map(k => EL[PLANT[k].e].n.toLowerCase()))}. You get rare seeds from the garden, when two uncommon plants flower side by side.`) : null,
      w ? h4('Into the well') : null, w ? rows(row('Moonlight', 'You carry a jug of it over to the round house. One measure is worth 15 mana.', null, btn('One measure', () => { if (m.l < 1) return; m.l--; w.well = Math.min(w.wellMax, w.well + 15); sfx('splash'); changed('garden'); draw?.(); }, { off: m.l < 1 || room < 15, note: room < 15 ? 'The well is full' : '' })), have('welllily') ? row(`Well lily, ${have('welllily')}`, `Put one into the well, and it gives back everything that it has drunk: ${LILY} mana.`, null, btn('One flower', () => { if (!takeHerb('welllily', 1)) return; w.well = Math.min(w.wellMax, w.well + LILY); sfx('splash'); changed('garden'); draw?.(); }, { off: room < LILY / 2, note: room < LILY / 2 ? 'The well is full' : '' })) : null) : null,
      el('p', 'note', `The well holds ${w ? Math.floor(w.well) : 0} of ${w ? w.wellMax : 0} mana.`)]; }, { size: 'small' });
}
void empty;

// ---------- how it looks. The garden calls this whenever it builds itself anew ----------
const POTZ = [-1.22, -.42, .38, 1.18], PX = 1.72, PY = .78, POTH = .20; export const potAt = i => V3(i % 2 ? PX : -PX, PY, POTZ[Math.floor(i / 2)]);
let SI = null, ST = null, WA = null; const silver = () => SI ||= new THREE.MeshStandardMaterial({ color: 0xd4dae2, roughness: .24, metalness: 1, envMapIntensity: 1.1, side: THREE.DoubleSide, emissive: 0x8fa6cc, emissiveIntensity: .0 }), slate = () => ST ||= new THREE.MeshStandardMaterial({ color: 0x3e464e, roughness: .55 }), soil = new THREE.MeshStandardMaterial({ color: 0x17110c, roughness: .95 });
const water = () => WA ||= new THREE.ShaderMaterial({ uniforms: { t: { value: 0 }, f: { value: 0 }, m: { value: 0 }, sky: { value: new THREE.Color(.3, .4, .5) } }, vertexShader: 'varying vec2 p;varying vec3 w;void main(){p=position.xy;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}', fragmentShader: `varying vec2 p;varying vec3 w;uniform float t,f,m;uniform vec3 sky;${NOISE} void main(){vec2 v=p*7.;float k=fbm(v+vec2(sin(t*.13),cos(t*.11))*1.4+fbm(v*1.6-t*.06)*1.7);vec3 c=vec3(.004,.010,.020)+vec3(.20,.38,.80)*f*(.12+1.05*k*k)+vec3(.45,.62,1.)*f*f*smoothstep(.52,.82,k)*.5;float d=length(p-vec2(.09,.06)+.012*vec2(sin(t*1.3),cos(t*1.7)));c+=m*(vec3(.92,.98,1.1)*smoothstep(.062,.056,d)*1.1+vec3(.16,.24,.42)*exp(-d*d*90.)*.8);vec3 V=normalize(cameraPosition-w);c+=sky*(.03+.6*pow(1.-max(V.y,0.),4.));gl_FragColor=vec4(c,1.);}` });
const BA = () => lathe([[0, 0], [.10, 0], [.12, .022], [.24, .04], [.36, .085], [.425, .145], [.445, .165], [.475, .172], [.478, .180], [.468, .186], [.44, .182], [.415, .158], [.35, .102], [.23, .058], [0, .046]], light() ? 48 : 88), POT = () => lathe([[0, 0], [.115, 0], [.150, .155], [.150, .17], [0, .17]], 28), RIM = () => lathe([[.146, .152], [.168, .155], [.172, .198], [.166, .206], [.146, .200], [.143, .165]], 28);
export function show(o, b, g) { // o: the garden, b: its builder (origin at the middle of the garden), g: the group for what changes
  const T = o.TABLE; if (!S.mh?.own) { for (const s of [-1, 1]) for (let i = 0; i < 5; i++) { if ((i + (s > 0)) % 3 === 1) continue; Gr.pot(b, s * PX, PY, T.z - 1.2 + i * .52, 1 + (i + (s > 0 ? 1 : 0)) % 3, .62); } o.mhw = null; return; }
  const add = (geo, m, x, y, z, cast = true) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.castShadow = cast; q.receiveShadow = true; g.add(q); return q; }, pot = POT(), rim = RIM(), so = new THREE.CircleGeometry(.143, 20).rotateX(-PI / 2), aw = o.nightK > .5;
  MOON.forEach((k, i) => { const p = potAt(i), z = T.z + p.z; add(pot, slate(), p.x, p.y, z); add(rim, silver(), p.x, p.y, z); add(so, soil, p.x, p.y + .185, z, false); const q = S.mh.p[k]; if (q) { const m = add(plotGeo(k, look1(q), aw, i), floraMat(), p.x, p.y + .185, z); m.scale.setScalar(k === 'rainstring' ? .56 : k === 'stoneoak' || k === 'welllily' || k === 'fingerroot' ? .85 : .72); m.rotation.y = k === 'owlorchid' ? PI / 2 : k === 'fingerroot' ? (p.x > 0 ? -PI / 2 : PI / 2) : i * 2.1; } o.spot('mh:pot', p.x, p.y + .42, z, 2.1, () => label('mh:pot', i), i); });
  const Y = .84, z = T.z - .1; add(BA(), silver(), T.x, Y, z); const r = RNG(3), n = light() ? 26 : 44, lf = new THREE.InstancedMesh(new THREE.SphereGeometry(.0155, 8, 5).scale(1.5, .22, .55), silver(), n), O = new THREE.Object3D(); for (let i = 0; i < n; i++) { const a = i / n * TAU, q = i % 2 ? 1 : -1; O.position.set(T.x + Math.cos(a) * (.466 + q * .005), Y + .187, z + Math.sin(a) * (.466 + q * .005)); O.rotation.set(0, -a + PI / 2 + q * .5, 0); O.updateMatrix(); lf.setMatrixAt(i, O.matrix); } lf.frustumCulled = false; g.add(lf); void r;
  const w = add(new THREE.CircleGeometry(.428, 48), water(), T.x, Y + .150, z, false); w.rotation.x = -PI / 2; const bm = new THREE.Mesh(new THREE.CylinderGeometry(.06, .20, 2.1, 28, 1, true), beam()); bm.position.set(T.x, Y + 1.22, z); bm.renderOrder = 8; g.add(bm); const h = shine([.30, .5, 1.1], 1.3); h.position.set(T.x, Y + .3, z); g.add(h); o.mhw = { w, bm, h, on: 0 };
}
let BM = null; const beam = () => BM ||= new THREE.ShaderMaterial({ uniforms: { a: { value: 0 }, t: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 u;varying vec3 n,e;void main(){u=uv;vec4 q=modelViewMatrix*vec4(position,1.);n=normalMatrix*normal;e=-q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'varying vec2 u;varying vec3 n,e;uniform float a,t;void main(){float k=pow(abs(dot(normalize(n),normalize(e))),2.);gl_FragColor=vec4(vec3(.42,.58,1.)*k*a*.30*smoothstep(0.,.1,u.y)*smoothstep(1.,.8,u.y)*(.85+.15*sin(u.y*30.+t)),1.);}' });
export function tick(o, dt) { const q = o.mhw; if (!q || !S.mh) return; const U = q.w.material.uniforms, B = q.bm.material.uniforms, on = fresh() && S.mh.l < MAX ? 1 : 0; q.on = damp(q.on, on, 1.5, dt); silver().emissiveIntensity = .085 * o.nightK; U.t.value += dt; B.t.value += dt * 2; U.f.value = S.mh.l / MAX * (.35 + .65 * o.nightK); U.m.value = q.on; B.a.value = q.on; q.bm.visible = q.on > .02; q.h.material.opacity = .02 + (.10 + .30 * S.mh.l / MAX) * o.nightK; U.sky.value.setRGB(.42, .50, .58).multiplyScalar(1 - .93 * o.nightK); if (q.on > .4 && Math.random() < dt * 9) o.fx?.add(o.TABLE.x + (Math.random() - .5) * .5, 1.02, o.TABLE.z - .1 + (Math.random() - .5) * .5, 0, .10 + Math.random() * .12, 0, { life: 1.6, size: .012, c: [1.6, 2.4, 4] }); }
export const bind = g => { G = g; Object.assign(glass, { show, tick, label }); g.moonUse = use; }; void touch;
