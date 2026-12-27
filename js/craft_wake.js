// The last evening at the end of the quay. First you give the Warden your mana, then you find the beat of its heart, and then you stand back.
// It gets up, takes its lamp, walks into the sea and lights it. Afterwards: the figure that stands out there for good (Out), and the people at the dry fountain (Line).
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, input } from './core.js';
import { S } from './state.js';
import { craft as ui, el } from './ui.js';
import { sfx, loop, hum, setArea } from './audio.js';
import { CROWD } from './people.js';
import { ground } from './city.js';
import { light } from './tex.js';
import { mats as houseMats, doll, vase } from './housekit.js';
import { held } from './craft_field.js';
import { InTown } from './craft_hoist.js';
import { Warden, statue } from './wardenkit.js';
import { AT, PY } from './wardenset.js';
import { SEA } from './sea.js';
import { own } from './roadkit.js';
import { W2, rod } from './indoors.js';
import { lathe } from './designs.js';

export const NEED = 80, SEAT = [36, SEA - 7.35, 118, PI]; // where it stands in the end: up to its waist in the water, and it looks at the town
const vb = V3(), vc = V3();
// what wakes up with each beat
const BEAT = [
  ['legs', 'Its knees crack, and dust comes out of them.', 'creak'],
  ['frame', 'The ribs are moving. It’s breathing!', 'timber'],
  ['hands', 'The fingers open, one after the other.', 'clank'],
  ['move', 'The big wheel in its chest begins to turn.', 'winch'],
  ['lamp', 'Something flickers in the lamp, and goes out again.', 'glint'],
  ['face', 'It lifts its head a little.', 'creak'],
  ['word', 'All the names on the ring light up at once.', 'ring2'],
  ['heart', 'Now the heart is beating by itself.', 'boom']];
const NEAR = [['oona', 70.5, 68.1], ['osmund', 71.7, 66.7], ['tobit', 71.7, 75.9], ['agathe', 70.3, 75.3], ['wick', 72.4, 68.2], ['linnet', 71.0, 64.9], ['aske', 69.2, 66.7], ['dorcas', 69.7, 77.0], ['gerda', 72.3, 78.1], ['cyprian', 72.7, 65.0], ['josse', 68.7, 64.8], ['bram', 70.7, 79.0], ['henrike', 69.0, 78.9], ['anselm', 72.5, 80.2], ['sunniva', 70.0, 80.6], ['corwin', 69.7, 63.5], ['hesper', 72.6, 63.4], ['dilys', 68.7, 75.9]];

// ---------- things for the hands ----------
let GLOW = null; const glow = (c, s) => { if (!GLOW) { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); for (let i = 0; i <= 10; i++) g.addColorStop(i / 10, `rgba(255,255,255,${Math.pow(1 - i / 10, 3.2).toFixed(4)})`); x.fillStyle = g; x.fillRect(0, 0, 64, 64); GLOW = new THREE.CanvasTexture(k); } const q = new THREE.Sprite(new THREE.SpriteMaterial({ map: GLOW, color: new THREE.Color(...c), blending: THREE.AdditiveBlending, depthWrite: false, transparent: true })); q.scale.setScalar(s); return q; };
let FL = null; const lantern = () => { const g = own(b => { for (const y of [-.27, -.07]) b.geo('iron', new THREE.CylinderGeometry(.072, .080, .024, 14), 0, y, 0, { c: [.5, .46, .42] }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU + .4; rod(b, 'iron', [[Math.cos(a) * .066, -.26, Math.sin(a) * .066], [Math.cos(a) * .066, -.08, Math.sin(a) * .066]], .005, { n: 1, k: 5, c: [.5, .46, .42] }); } b.geo('iron', new THREE.TorusGeometry(.045, .006, 6, 16), 0, -.02, 0, { c: [.5, .46, .42] }); }), f = new THREE.Mesh(new THREE.CylinderGeometry(.046, .052, .15, 10), FL ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(3, 1.9, .8) })); f.position.y = -.17; g.add(f); const l = glow([1.3, .82, .36], .8); l.position.y = -.17; g.add(l); return g; };

const NZ = `float h2(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.x);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1.,0.)),f.x),mix(h2(i+vec2(0.,1.)),h2(i+vec2(1.,1.)),f.x),f.y);}`;
// The light of its lamp on the water: small glints between the lamp and whoever is looking at it
function glade(tone) {
  const G = new THREE.PlaneGeometry(1, 1, 1, 1); G.rotateX(-PI / 2); G.translate(0, 0, .5); const u = { t: { value: 0 }, k: { value: 0 }, L: { value: 40 }, c: { value: new THREE.Color(2.2 * tone[0], 1.5 * tone[1], .80 * tone[2]) } };
  const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec2 q;uniform float L;void main(){q=vec2(position.x*16.,position.z*L);vec4 p=modelViewMatrix*vec4(position.x*16.,position.y,position.z*L,1.);gl_Position=projectionMatrix*p;}', fragmentShader: `varying vec2 q;uniform float t,k,L;uniform vec3 c;${NZ}void main(){float n=vn(vec2(q.x*1.15+.5*sin(q.y*.9+t*.7),q.y*3.3-t*.8))*.55+vn(vec2(q.x*2.9+7.,q.y*6.7+t*1.3))*.55;float w=1.0+.05*q.y,a=smoothstep(.62,.90,n)*exp(-q.x*q.x/(w*w*2.2))*smoothstep(0.,2.5,q.y)*pow(1.-q.y/L,1.3);gl_FragColor=vec4(c*a*k,1.);}` })); m.renderOrder = 2; m.frustumCulled = false; m.userData.u = u; return m;
}
// Foam around whatever stands in the water
function foam() {
  const G = new THREE.PlaneGeometry(13, 13); G.rotateX(-PI / 2); const u = { t: { value: 0 }, k: { value: 0 }, w: { value: 2.2 }, day: { value: 1 } }; const m = new THREE.Mesh(G, new THREE.ShaderMaterial({ uniforms: u, transparent: true, depthWrite: false, vertexShader: 'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: `varying vec2 q;uniform float t,k,w,day;${NZ}void main(){float r=length(q*vec2(1.,1.25)),n=vn(q*1.5+vec2(t*.3,-t*.2))*.55+vn(q*4.1-vec2(t*.4,t*.1))*.45;float e=(r-w)/1.5,a=smoothstep(.44,.66,n+.30*exp(-e*e*3.)-.12*max(0.,e))*exp(-max(0.,e)*max(0.,e)*1.6)*smoothstep(-1.4,-.2,e);float rp=.5+.5*sin(r*3.1-t*2.4+n*2.);a+=.16*rp*rp*rp*exp(-abs(r-w-2.)*.9)*n;gl_FragColor=vec4(vec3(.62,.70,.74)*mix(.16,.9,day),clamp(a,0.,1.)*k);}` })); m.renderOrder = 1; m.userData.u = u; return m;
}

// ---------- the evening ----------
export class Wake extends InTown {
  // o: { city, fig: the figure that sits there by day, looks: mien, cols, lens, ease, onCancel, onDone }
  constructor(o) {
    super(o.city, [67.4, PY, 71.6]); this.o = o; const w = this.w = new Warden(o.looks); w.g.position.set(AT[0], PY, AT[2]); w.g.rotation.y = AT[3]; if (o.fig) o.fig.out.visible = false; this.scene.add(w.g); w.wake = 0; w.tick = .3; w.glow = .1; w.names = 0; w.lampK = 0; this.q = { sit: 1, ph: 0, amt: 0, yaw: 0, pitch: .04, lift: 0, hold: 0, lean: 0, wave: 0, open: 0 }; this.kick = 0;
    this.stars = this.scene.children.filter(m => m.isSprite && m.visible); this.stars.forEach(m => { m.userData.sc = m.scale.x; m.scale.setScalar(0); }); this.pool = (this.city.pool || []).map(l => [l, l.distance, l.decay]);
    const lo = this.lo = light(); this.who = new Set(NEAR.map(n => n[0])); this.people(NEAR.slice(0, lo ? 9 : 18).map(([k, x, z]) => [k, x, z, Math.atan2(AT[0] - x, AT[2] - z), 'idle'])); const r = RNG(23), n = lo ? 7 : 24, P = []; for (let i = 0, t = 0; i < n && t < 500; t++) { const x = lerp(44, 60.4, Math.pow(r(), .7)), z = lerp(63.5, 85, r()); if (Math.hypot(x - 53, z - 80) < 4.4 || Math.hypot(x - 47.6, z - 74.6) < 1.6 || [[57.4, 64.6], [58.4, 78.6], [60.2, 83.8]].some(q => Math.hypot(q[0] - x, q[1] - z) < 2) || P.some(q => Math.hypot(q[1] - x, q[2] - z) < .95) || this.blocked(x, z)) continue; P.push([CROWD[(i * 7 + 3) % CROWD.length], x, z, Math.atan2(AT[0] - x, AT[2] - z), i % 5 === 1 ? 'clasp' : i % 7 === 2 ? 'fold' : 'idle']); i++; }
    this.people(P); this.folk.forEach((p, i) => { p.i0 = i; p.y1 = p.yaw; if (i % 4 === 1 || i === 2) p.give(lantern(), { hang: 1 }); });
    this.give = 0; this.n = 0; this.bt = .4; this.miss = 0; this.ph = 'give'; this.off = 0; const rg = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.9, 1.35, .6), transparent: true, opacity: 0, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide }); this.ring = new THREE.Mesh(new THREE.RingGeometry(.965, 1, 72), rg); this.mark = new THREE.Mesh(new THREE.RingGeometry(.93, 1, 72), rg.clone()); for (const m of [this.ring, this.mark]) { m.renderOrder = 9; this.scene.add(m); }
    this.fo = foam(); this.fo.material.uniforms.day.value = .35; this.scene.add(this.fo); this.w.pose(this.q); this.w.g.updateMatrixWorld(true); this.H = w.ht.getWorldPosition(V3()); this.home(true); loop('water'); setArea('wake');
    ui.show('The last evening', 'The Warden of Caldmere', ['Give it your mana', 'Find the beat of its heart', 'Stand back']); ui.step(0); ui.buttons([{ label: 'Not yet', key: 'Esc', code: 'Escape', fn: () => { sfx('click'); this.o.onCancel(); } }]); ui.hint(`${held()} on the heart, and let your mana flow into it`); this.cap = el('div', 'oldcap', ''); document.getElementById('ui').append(this.cap);
  }
  blocked(x, z) { const p = { pos: V3(x, ground(x, z), z), vel: V3() }; try { this.city.solids.collide(Object.assign(Object.create(this.city.w), { pos: p.pos, vel: p.vel })); } catch { return false; } return Math.hypot(p.pos.x - x, p.pos.z - z) > .02; }
  home(snap) { this.cam([64.2, PY + 2.35, 72.0], [77.0, PY + 6.5, 71.5], 56, snap); }
  // The lamps of the town lend their light: to the lanterns in front of it, to its heart and to its lamp. No new lights, so nothing has to be prepared again
  lights() {
    const P = this.pool, n = P.length, w = this.w, set = (i, x, y, z, k, d, c, r, g, b) => { const l = P[i]?.[0]; if (!l) return; l.position.set(x, y, z); l.intensity = k; l.distance = d; l.decay = c; l.color.setRGB(r, g, b); }, f = 1 + .05 * noise3(this.t * 3, 0, 0), K = w.lampK, q = this.out;
    const H = w.ht.getWorldPosition(vb), o = w.ht.userData.tone, fx = Math.sin(w.g.rotation.y), fz = Math.cos(w.g.rotation.y), hx = H.x + fx * 1.9, hz = H.z + fz * 1.9, hy = H.y; const [t0, t1, t2] = w.tone, L = w.lp.localToWorld(vc.set(0, 1.13, 0)), a = q ? [[31, .9, 82.6], [44, .9, 82.6]] : [[67.6, PY + 3.4, 66.4], [67.6, PY + 3.4, 76.8]];
    const warm = (i, p, k) => set(i, ...p, k * f, 32, .7, 1, .62, .30), heart = i => set(i, hx, hy, hz, 7 * (w.beat || 0), 15, 1.1, lerp(1, o.r, .5), lerp(.72, o.g, .5), lerp(.45, o.b, .5)), lamp = i => set(i, L.x + fx * 1.2, L.y, L.z + fz * 1.2, 46 * K, 90, .75, 1 * t0, .74 * t1, .42 * t2);
    if (n < 5) { warm(0, q ? [37, 1.2, 82] : [67.4, PY + 3.6, 71.5], q ? 3 : 9); heart(1); lamp(2); } else { warm(0, a[0], q ? 2.6 : 6.5); warm(1, a[1], q ? 2.6 : 6.5); heart(2); lamp(3); warm(4, q ? [37, 2, 74] : [55, 2.6, 71], 3); set(5, 0, -50, 0, 0, 5, 1, 1, 1, 1); }
  }
  say(t) { if (!t) return this.cap.classList.remove('on'); this.cap.textContent = t; this.cap.classList.add('on'); }
  // where the finger or the mouse points, as deep in the picture as the heart
  aim() { const C = this.camera, d = vb.set(input.x, input.y, .5).unproject(C).sub(C.position).normalize(), f = C.getWorldDirection(vc), k = V3().subVectors(this.H, C.position).dot(f) / d.dot(f); return V3().copy(C.position).addScaledVector(d, k); }
  update(dt) {
    dt = Math.min(dt, .05); const w = this.w, q = this.q; this.kick *= Math.exp(-dt * 4);
    if (this.ph === 'give') this.pour(dt); else if (this.ph === 'beat') this.pulse(dt); else this.show(dt);
    w.pose({ ...q, lean: q.lean + (this.n > 1 ? .012 * Math.sin(this.t * 1.1) : 0), pitch: q.pitch + .02 * this.kick }); w.update(dt); { const p = w.g.position, u = this.fo.userData.u, y = SEA - p.y; this.fo.position.set(p.x, SEA + .07, p.z); u.t.value = this.t; u.k.value = smooth(.3, 1.5, y); u.w.value = lerp(1.5, 2.25, smooth(4, 7, y)); }
    const h = this.eyes(); for (const p of this.folk) { p.look = h; const a = Math.atan2(h.x - p.root.position.x, h.z - p.root.position.z), d = Math.atan2(Math.sin(a - p.yaw), Math.cos(a - p.yaw)); if (Math.abs(d) > .5) p.slow = 1; if (p.slow) { p.yaw = p.root.rotation.y = p.yaw + d * (1 - Math.exp(-2.2 * dt)); if (Math.abs(d) < .06) p.slow = 0; } }
    this.town(dt); this.lights(); for (const k of this.who) { const n = this.city.npc?.[k]; if (n) n.root.visible = false; }
  }
  eyes() { return this.w.J.head.localToWorld((this.hv ||= V3()).set(0, 1.1, 1.0)); }
  // ---------- the mana ----------
  pour(dt) {
    const I = input, ez = this.o.ease || 0, H = this.H, C = this.camera, on = I.down && (I.y > -.72 || I.x > -.55), A = (.45 + .95 * this.give) * (1 - .4 * ez), T = this.aim(), rt = V3(1, 0, 0).applyQuaternion(C.quaternion); T.addScaledVector(rt, A * 1.5 * noise3(this.t * .8, 1.3, 0)); T.y += A * 1.3 * noise3(this.t * .8, 7.1, 0); const d = T.distanceTo(H), hit = on && d < 1.15 * (1 + .4 * ez); this.flow = damp(this.flow || 0, on ? 1 : 0, 6, dt);
    if (this.flow > .1) { const a = V3(0, -.62, -1.1).applyQuaternion(C.quaternion).add(C.position); for (let i = 0, n = this.lo ? 2 : 4; i < n; i++) if (Math.random() < this.flow) { const L = .62 + Math.random() * .12, s = .10 + .10 * Math.random(), j = () => (Math.random() - .5) * .5, e = V3(T.x + j(), T.y + j(), T.z + j()), k = Math.random() * .10; this.sparks.add(a.x + (e.x - a.x) * k, a.y + (e.y - a.y) * k, a.z + (e.z - a.z) * k, (e.x - a.x) / L, (e.y - a.y) / L + 1.2, (e.z - a.z) / L, { life: L * (1 - k), grav: 3.6, size: s * .55, size1: s * 1.5, c: [.42, .72, 1.25], a: .75 }); } if (hit && Math.random() < dt * 30) { const a2 = Math.random() * TAU; this.sparks.add(H.x - .9, H.y, H.z, -1.2, Math.sin(a2) * 1.6, Math.cos(a2) * 1.6, { life: .6, size: .16, size1: .02, c: [1.4, .95, .45], a: .9, drag: 2 }); } }
    if (hit) { this.give = Math.min(1, this.give + dt / (9 - 2 * ez)); this.off = 0; } else if (on) this.off += dt; hum(this.flow * (hit ? .55 : .25), 110 + 110 * this.give); this.w.glow = .1 + .75 * this.give; ui.gauge('m', { label: 'Your mana', v: 1 - this.give, text: `${Math.round((S.mg?.mana || NEED) - NEED * this.give)}` }); if (this.off > 1.2 && !this.told) { this.told = 1; ui.hint('It’s flowing past. The light sways, so follow it and keep it on the heart'); } if (hit && this.told && this.give > .3) ui.hint('The more you give, the more it sways');
    if (this.give >= 1) { hum(0); ui.clear(); this.ph = 'beat'; ui.step(1); ui.buttons([]); this.bt = -1.2; sfx('charge'); sfx('heart', .6); ui.flash('It’s warm', 'good'); ui.hint(`A ring closes around the heart. ${input.touch ? 'Tap' : 'Click'} at the moment when it touches it`); }
  }
  // ---------- the heart ----------
  pulse(dt) {
    const I = input, ez = this.o.ease || 0, per = lerp(1.95, 1.35, this.n / 8) * (1 + .14 * Math.min(3, this.miss)), lead = Math.min(1.15, per * .72), tol = .17 * (1 + .5 * ez) * (1 + .15 * Math.min(3, this.miss)), b0 = this.bt; this.bt += dt; const u = clamp((this.bt - per + lead) / lead), on = this.bt > per - lead && !this.lock; this.ease = 2.6;
    for (const m of [this.ring, this.mark]) { m.position.copy(this.H).addScaledVector(V3().subVectors(this.camera.position, this.H).normalize(), 1.2); m.quaternion.copy(this.camera.quaternion); } this.ring.scale.setScalar(lerp(4.6, 1.16, u) - (this.bt > per ? (this.bt - per) * 1.5 : 0)); this.ring.material.opacity = on ? smooth(0, .3, u) * .95 : 0; this.mark.scale.setScalar(1.16); this.mark.material.opacity = damp(this.mark.material.opacity, .34 + this.kick * .6, 8, dt);
    if (b0 < per && this.bt >= per) sfx('heart', .5 + .05 * this.n); this.w.glow = .75 + .25 * Math.exp(-Math.pow((this.bt - per) * 6, 2));
    if ((I.press || I.hit.Space || I.hit.KeyE) && !this.lock && this.bt > 0) { const d = Math.abs(this.bt - per); if (d < tol) return this.hit(d < tol * .45); if (on) { this.lock = 1; this.miss++; sfx('dull', .4); ui.flash(this.bt < per ? 'Too early' : 'Too late', 'bad'); } }
    if (this.bt > per + tol) { if (!this.lock) this.idle = (this.idle || 0) + 1; this.lock = 0; this.bt = tol; if (this.idle === 3) ui.hint(`Listen to it. ${input.touch ? 'Tap' : 'Click'} when the ring touches the heart`); }
    ui.gauge('b', { label: 'Awake', v: this.n / 8, text: `${this.n} of 8` });
  }
  hit(top) {
    const [k, t, s] = BEAT[this.n], w = this.w, F = V3(...[AT[0], PY, AT[2]]); this.n++; this.miss = 0; this.idle = 0; this.bt = 0; this.kick = 1; sfx('boom2', .55); sfx(s, .8); this.shake = .03 + .01 * this.n; ui.flash(top ? 'Exactly' : 'Good', 'good'); ui.hint(t);
    for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; this.sparks.add(this.H.x - .8, this.H.y + Math.sin(a) * 1.1, this.H.z + Math.cos(a) * 1.1, -.4, Math.sin(a) * 3.2, Math.cos(a) * 3.2, { life: .7, size: .14, size1: .02, c: [1.5, 1.0, .45], a: .9, drag: 2.5 }); }
    if (k === 'legs') { this.puff(F.x - 3.6, PY + 3.4, F.z - 1, 10, .7); this.puff(F.x - 3.6, PY + 3.4, F.z + 1, 10, .7); } if (k === 'frame') this.puff(F.x - 1, PY + 5.2, F.z, 12, 1.8); if (k === 'hands') this.op = 1; if (k === 'move') w.tick = 1; if (k === 'lamp') { w.lampK = .22; setTimeout(() => { if (!this.gone) w.lampK = .06; }, 260); setTimeout(() => { if (!this.gone) w.lampK = .16; }, 420); setTimeout(() => { if (!this.gone && this.ph === 'beat') w.lampK = 0; }, 640); } if (k === 'face') this.q.pitch = -.06; if (k === 'word') w.names = 1; if (k === 'heart') w.glow = 1.1;
    if (this.op) this.q.open = 1; if (this.n >= 8) { this.ph = 'show'; this.mark.visible = this.ring.visible = false; ui.clear(); ui.step(2); this.i = -1; this.e = 0; setTimeout(() => { if (!this.gone && this.i < 0) this.next(); }, 2400); }
  }
  // ---------- and then it gets up ----------
  next(to) {
    const L = this.shots ||= this.plan(); this.i = to ?? this.i + 1; const s = L[this.i]; if (!s) return; this.e = 0; this.s = s; this.seen = {}; if (this.i === 0) { ui.hint(''); ui.show('', '', []); ui.buttons([{ label: 'Skip', key: 'Esc', code: 'Escape', fn: () => { sfx('click'); this.last(); } }]); } ui.hint(''); if (this.i > 0) { this.w.wake = 1; this.q.open = 0; } if (this.i > 3) this.q.sit = 0; if (this.i > 4) { this.q.hold = 1; this.q.lean = 0; } s.on?.(); this.say(s.cap || '');
  }
  once(k, t, f) { if (this.e >= t && !this.seen[k]) { this.seen[k] = 1; f(); } }
  show(dt) { const s = this.s; if (!s) { if (this.op) this.q.open = damp(this.q.open, 0, 1.5, dt); return; } this.e += dt; s.run?.(this.e, dt); if (this.e >= s.d && this.i < this.shots.length - 1) this.next(); }
  walk(dt, v) { const q = this.q, s0 = Math.sin(q.ph); q.ph += v / 6.4 * PI * dt; const s1 = Math.sin(q.ph); if ((s0 > .92 && s1 <= .92) || (s0 < -.92 && s1 >= -.92)) this.step(); }
  step() { const p = this.w.g.position, d = this.camera.position.distanceTo(p), k = clamp(1.4 - d / 60, .12, 1); if (p.y > PY - 1.2) { sfx('boom', .8 * k); sfx('creak', .5 * k); this.shake = .13 * k; this.puff(p.x, PY + .1, p.z, 9, 1.4); } else { sfx('splash', .9 * k); sfx('boom', .35 * k); this.splash(p.x, p.z, 1); } }
  splash(x, z, k) { for (let i = 0, n = this.lo ? 24 : 80; i < n; i++) { const a = Math.random() * TAU, v = 1.5 + Math.random() * 3; this.dust.add(x + Math.cos(a) * 1.8, SEA + .3, z + Math.sin(a) * 1.8, Math.cos(a) * v, (2 + Math.random() * 4.5) * k, Math.sin(a) * v, { life: .9 + Math.random() * .6, size: .09 + .08 * Math.random(), size1: .28, c: [.34, .42, .48], a: .30, grav: 9, drag: .4 }); } }
  line() { // everybody runs to the edge of the quay
    this.out = 1;
    const n = this.folk.length, r = RNG(5); this.folk.forEach((p, i) => { const row = i % 3, x = 24.5 + (i + .5 + (r() - .5) * .5) / n * 27, z = 85.2 - row * 1.25 - r() * .4; p.place(x, ground(x, z), z, 0); p.slow = 0; }); this.city.w.pos.set(38, ground(38, 78), 78);
  }
  plan() {
    const w = this.w, q = this.q, g = w.g, sea = () => { g.position.set(...SEAT); };
    return [
      { d: 4.6, cap: 'Nobody says a word. You can only hear the water, and a slow ticking from high up.', on: () => { this.ease = 1.1; this.cam([66.2, PY + 2.1, 71.7], [77.4, PY + 8.0, 71.5], 54); hum(0); }, run: (e, dt) => { q.open = damp(q.open, 0, 1.2, dt); } },
      { d: 7.4, cap: 'Then it opens its eyes. It looks at the lighthouse first, then at the ships, and then down at all of you.', on: () => { this.ease = 2; this.cam([68.0, PY + 9.6, 69.3], [77.2, PY + 11.0, 71.5], 36, true); }, run: (e, dt) => { this.once('a', 1.5, () => { w.wake = 1; sfx('glint'); sfx('ring2', .5); }); q.yaw = damp(q.yaw, e < 2.6 ? 0 : e < 4.1 ? -.55 : e < 5.5 ? .5 : 0, 2.4, dt); q.pitch = damp(q.pitch, e < 5.5 ? -.04 : .36, 2.2, dt); this.once('b', 2.6, () => sfx('creak', .5)); this.once('c', 4.1, () => sfx('creak', .5)); this.once('d', 5.5, () => sfx('creak', .6)); } },
      { d: 4.6, cap: '“It’s looking at me!” whispers Pip Wick.', on: () => { this.ease = .7; this.cam([73.2, PY + 5.0, 72.6], [68.6, PY + .9, 69.4], 54, true); this.cam([73.5, PY + 3.2, 73.0], [71.7, PY + 1.05, 68.0], 42); const p = this.folk[4]; if (p) p.act = 'raise', p.hold = 1; } },
      { d: 8.6, cap: 'It puts its hands on its knees, and it stands up. It isn’t in a hurry.', on: () => { this.ease = 1.3; this.cam([57.8, 1.0, 65.0], [78, 5.2, 71.6], 54, true); this.cam([56.9, .7, 64.4], [77.6, 7.4, 71.6], 56); if (this.folk[4]) this.folk[4].act = 'idle'; }, run: (e, dt) => { q.sit = 1 - smooth(.9, 6.6, e); q.pitch = damp(q.pitch, .05, 1, dt); if (e > .8 && e < 6.8 && (this.ck = (this.ck || 0) + dt) > .62) { this.ck = 0; sfx(['creak', 'timber', 'winch', 'creak'][Math.floor(e * 2) % 4], .7); this.shake = .05; if (!this.lo || Math.random() < .5) this.puff(AT[0] - 1, PY + 3 + e, AT[2], 6, 1.6); } this.once('up', 6.6, () => { sfx('boom', .9); this.shake = .12; this.puff(AT[0] - 1.5, PY + .1, AT[2], 26, 3); }); } },
      { d: 7.8, cap: 'It bends down for its lamp, the way that somebody does who’s going to work.', on: () => { this.ease = 1.2; this.cam([58.4, .4, 78.6], [78, 7.0, 71.6], 58, true); }, run: (e, dt) => { q.hold = smooth(.3, 3.1, e); q.lean = .30 * Math.sin(clamp((e - .2) / 3.0) * PI); this.once('l', 1.7, () => { sfx('clank', .8); sfx('ring', .5); }); const u = smooth(3.4, 7.4, e); g.rotation.y = AT[3] * (1 - u); q.amt = .42 * Math.sin(clamp((e - 3.4) / 4.0) * PI); if (e > 3.4) this.walk(dt, 2.6); } },
      { d: 10.4, cap: 'It walks past the end of the platform and straight into the sea.', on: () => { this.ease = 1.6; this.cam([60.2, .9, 83.8], [77.6, 6.6, 76], 56, true); g.rotation.y = 0; }, run: (e, dt) => { const p = g.position; q.amt = damp(q.amt, 1, 1.6, dt); this.walk(dt, 3.3); p.z += 3.3 * q.amt * dt; p.y = lerp(PY, SEAT[1], smooth(80.6, 98.5, p.z)); this.cl.set(lerp(77.6, 76, clamp(e / 9)), p.y + 8.4, p.z); if (p.z > 82.6 && !this.wet1) { this.wet1 = 1; sfx('splash'); sfx('rumble', .5); for (let i = 0; i < 3; i++) this.splash(p.x + (i - 1) * 1.6, p.z + 1.6, 1.5); } } },
      { d: 10.6, cap: '', on: () => { this.line(); this.ease = .5; this.cam([30.6, .95, 74.4], [42, 3.6, 114], 36, true); this.cam([30.6, .95, 75.2], [36.0, 3.6, SEAT[2]], 33); g.position.set(56, SEAT[1], 105); }, run: (e, dt) => { const p = g.position, u = clamp(e / 7.2), dx = SEAT[0] - 56, dz = SEAT[2] - 105; q.amt = damp(q.amt, u < .97 ? .8 : 0, 1.8, dt); p.x = lerp(56, SEAT[0], u); p.z = lerp(105, SEAT[2], u); if (u < .97) this.walk(dt, 3.3); const a = Math.atan2(dx, dz) + TAU; g.rotation.y = lerp(a, PI, smooth(6.6, 10.0, e)); this.once('c', 7.6, () => this.say('Out there it stops, up to its waist in the water, and turns round to the town.')); } },
      { d: 11.5, cap: '', on: () => { sea(); g.rotation.y = PI; setArea('wake2'); }, run: (e, dt) => { q.amt = damp(q.amt, 0, 3, dt); q.lift = smooth(.3, 3.4, e); this.once('u', .5, () => { sfx('creak', .4); this.splash(SEAT[0], SEAT[2] - 2, .5); }); this.once('i', 4.0, () => this.lit()); if (this.on1) w.lampK = damp(w.lampK, 1, 1.5, dt); this.once('t', 4.6, () => this.say('And then it lights its lamp.')); this.once('p', 5.4, () => { loop('crowd', .5); sfx('bell'); this.folk.forEach((p, i) => { if (i % 2) { p.act = 'raise'; p.hold = 1; } }); }); this.once('q', 7.4, () => sfx('bell')); } },
      { d: 6.4, cap: 'People are laughing and crying, and some of them do both at once.', on: () => { this.ease = .7; this.cam([44.6, 1.35, 90.4], [35, -.2, 83.4], 46, true); this.cam([42.2, 1.2, 90.2], [33, -.2, 83.6], 44); } },
      { d: 1e9, cap: 'You can see it from almost every window in the town.', on: () => { this.lit(); this.final(); w.lampK = 1; this.ease = .22; this.cam([-7, 21, 34], [25, 3.4, 104], 44, true); this.cam([-2, 24, 28], [25, 3.4, 104], 44); ui.buttons([]); }, run: (e, dt) => { this.once('b', 3.6, () => ui.buttons([{ label: 'Go on', pri: 1, key: 'E', code: 'KeyE', fn: () => { if (this.fin) return; this.fin = 1; sfx('click'); const z = 80.7; this.was = [V3(35.2, ground(35.2, z), z), PI + .02, .05]; this.o.onDone({ folk: this.folk.splice(0), who: [...this.who] }); } }])); } }];
  }
  lit() { if (this.on1) return; this.on1 = 1; sfx('ignite'); sfx('ring', .7); }
  final() { const w = this.w, q = this.q; w.g.position.set(...SEAT); w.g.rotation.y = PI; Object.assign(q, { sit: 0, amt: 0, yaw: 0, pitch: .06, lift: 1, hold: 1, lean: 0, wave: 0, open: 0 }); w.wake = 1; w.tick = 1; w.names = 1; w.glow = 1; }
  last() { if (!this.out) this.line(); setArea('wake2'); this.next(this.shots.length - 1); }
  dispose() { this.gone = 1; hum(0); this.cap.remove(); this.stars.forEach(m => m.scale.setScalar(m.userData.sc)); for (const [l, d, c] of this.pool) { l.distance = d; l.decay = c; } for (const o of [this.w.g, this.ring, this.mark, this.fo]) o?.removeFromParent(); if (this.o.fig) this.o.fig.out.visible = true; for (const k of this.who) { const n = this.city.npc?.[k]; if (n) n.root.visible = true; } this.city.folk?.(true); this.leave(); }
}

// ---------- afterwards: it stands in the sea ----------
// By day it holds the lamp down and looks out for ships, at night the lamp burns. Between midnight and four in the morning it walks along the coast and back
export class Out {
  constructor(city, looks) { this.c = city; const w = this.w = statue(looks, { sit: 0, hold: 1, lift: 1, pitch: .06 }); this.g = w.out; w.wake = 1; w.tick = 1; w.names = 1; w.glow = .8; w.lampK = 0; this.g.traverse(m => { if (m.isMesh) m.receiveShadow = false; }); this.gl = glade(looks.lens || [1, 1, 1]); this.fo = foam(); this.fo.material.uniforms.k.value = 1; city.scene.add(this.g, this.gl, this.fo); this.t = 0; const u = this.u0 = city.update; city.update = dt => { u.call(city, dt); this.shine(this.x ?? SEAT[0]); }; /* the town hands out its lights first */ }
  at(h) { h %= 24; const u = h < 4 ? h / 4 : 0, k = (1 - Math.cos(u * TAU)) / 2, X = lerp(SEAT[0], -62, k), go = u > .015 && u < .985 ? Math.sin(u * TAU) : 0; return [X, clamp(-go * 3, -1, 1)]; }
  tick(dt, hour) { this.t += dt; const t = this.t, [x, go] = this.at(hour), g = this.g, h = hour % 24, on = h >= 19.5 || h < 6; this.go = damp(this.go ?? go, go, .5, dt); const m = Math.abs(this.go); g.position.set(x, SEAT[1] + .10 * m * Math.sin(t * 2.2) + .05 * Math.sin(t * .5), SEAT[2]); g.rotation.set(0, PI - this.go * 1.15, .022 * m * Math.sin(t * 1.1)); this.w.lampK = damp(this.w.lampK, on ? 1 : 0, 1, dt); this.w.update(dt); const C = this.c.camera.position, d = Math.hypot(C.x - x, C.z - SEAT[2]), u = this.gl.userData.u; this.gl.position.set(x, SEA + .12, SEAT[2]); this.gl.rotation.y = Math.atan2(C.x - x, C.z - SEAT[2]); u.L.value = clamp(d * .8, 8, 90); u.t.value = t; u.k.value = this.w.lampK; this.gl.visible = this.w.lampK > .02; const f = this.fo.userData.u; this.fo.position.set(x, SEA + .07, SEAT[2]); f.t.value = t; f.day.value = h > 6.5 && h < 18.5 ? 1 : .3; this.x = x; }
  // one of the six lights of the town belongs to its lamp while you are down at the harbour
  shine(x) { const l = this.c.pool?.[5]; if (!l) return; const p = this.c.w.pos, on = this.w.lampK > .05 && p.z > 58 && Math.abs(p.x - x) < 90; if (!on) { if (this.mine) { this.mine = 0; l.distance = 15; l.decay = 1.5; l.intensity = 0; } return; } this.mine = 1; const g = this.g.rotation.y, L = this.w.lp.localToWorld(vc.set(0, 1.13, 0)), [r, q, b] = this.w.tone; l.position.set(L.x + Math.sin(g) * 1.3, L.y, L.z + Math.cos(g) * 1.3); l.distance = 90; l.decay = .8; l.intensity = 40 * this.w.lampK; l.color.setRGB(r, .74 * q, .42 * b); }
  remove() { this.c.update = this.u0; for (const o of [this.g, this.gl, this.fo]) o.removeFromParent(); this.g.traverse(m => { if (m.isMesh && m.parent === this.g) m.geometry.dispose(); }); for (const o of [this.gl, this.fo]) { o.geometry.dispose(); o.material.dispose(); } }
}

// ---------- the last picture: the dry fountain in the morning, and everybody who has brought something ----------
const WD = [.62, .46, .32], THINGS = [
  b => { b.geo('oak', lathe([[0, -.30], [.13, -.30], [.17, -.20], [.18, -.12], [.165, -.12], [.15, -.19], [.11, -.28], [0, -.28]], 18), 0, 0, 0, { c: [.72, .56, .36] }); rod(b, 'oak', [[-.17, -.13, 0], [-.10, -.02, 0], [.10, -.02, 0], [.17, -.13, 0]], .011, { n: 14, k: 7, c: [.62, .48, .32] }); for (const [x, z, s] of [[-.06, .03, 1], [.07, -.03, .9], [.01, .07, .8]]) b.geo('wax', new THREE.SphereGeometry(.068 * s, 12, 8), x, -.13, z, { s: [1.15, .72, 1], c: [.95, .62, .30] }); }, // rolls in a basket
  b => vase(b, 0, -.12, 0, RNG(3), 1.05),
  b => doll(b, 0, -.16, 0, .95, RNG(8)),
  b => { W2(b, 'oak', .035, .15, .05, 0, -.06, 0, { c: WD, r: .012 }); W2(b, 'oak', .15, .05, .06, 0, .03, 0, { c: [.70, .40, .26], r: .02 }); for (const x of [-.055, .055]) for (const z of [-.02, .02]) rod(b, 'oak', [[x, .02, z], [x * 1.25, -.09, z * 1.2]], .010, { n: 1, k: 6, c: [.70, .40, .26] }); rod(b, 'oak', [[.06, .04, 0], [.10, .12, 0]], .022, { n: 2, k: 8, c: [.70, .40, .26] }); W2(b, 'oak', .06, .032, .032, .125, .125, 0, { c: [.70, .40, .26], r: .01, rz: -.3 }); }, // a wooden horse
  b => { W2(b, 'oak', .13, .21, .09, 0, .06, 0, { c: [.44, .28, .18], r: .012 }); W2(b, 'oak', .16, .02, .11, 0, -.05, 0, { c: [.44, .28, .18], r: .005 }); b.geo('page', new THREE.CircleGeometry(.05, 24), 0, .08, .0465, { c: [.95, .93, .86] }); b.geo('brass', new THREE.TorusGeometry(.052, .006, 7, 28), 0, .08, .047); rod(b, 'iron', [[0, .08, .049], [0, .115, .049]], .0025, { n: 1, k: 4 }); rod(b, 'iron', [[0, .08, .049], [.022, .07, .049]], .003, { n: 1, k: 4 }); }, // a small clock
  b => { rod(b, 'oak', [[0, -.10, 0], [0, .34, 0]], .009, { n: 1, k: 6, c: WD }); for (let i = 0; i < 4; i++) { const a = i / 4 * TAU; b.geo('cloth', new THREE.BoxGeometry(.13, .075, .003), Math.cos(a) * .075, .33 + Math.sin(a) * .075, .02, { rz: a, rx: .35, c: [[.8, .3, .25], [.9, .75, .35], [.3, .5, .55], [.85, .8, .7]][i] }); } }, // a windmill for a child
  b => { for (const s of [-1, 1]) { b.geo('leather', lathe([[0, -.27], [.045, -.27], [.047, -.21], [.040, -.12], [.048, -.02], [.043, -.02], [0, -.10]], 14), s * .055, 0, 0, { c: [.62, .40, .26] }); W2(b, 'leather', .085, .055, .19, s * .055, -.255, .055, { c: [.62, .40, .26], r: .025 }); } }, // new boots
  b => { W2(b, 'cloth', .30, .05, .20, 0, .035, .04, { c: [.45, .52, .62], r: .02 }); W2(b, 'cloth', .29, .05, .19, .005, .085, .04, { c: [.80, .72, .56], r: .02 }); W2(b, 'cloth', .295, .035, .195, 0, .128, .04, { c: [.66, .32, .28], r: .015 }); }]; // three blankets
const HANG = new Set([0, 6]), FLAT = new Set([7]);
export class Line extends InTown {
  // o: { city, x, z: the fountain, onDone }
  constructor(o) {
    super(o.city, [o.x + 10, ground(o.x + 10, o.z + 9), o.z + 9]); this.o = o; houseMats(); const n = this.n = light() ? 10 : 18, r = RNG(31), P = []; for (let i = 0; i < n; i++) { const x = o.x + 1.5 + i * 1.12 + (r() - .5) * .22, z = o.z + 1.75 + (r() - .5) * .34 + .5 * Math.sin(i * .5); P.push([CROWD[(i * 7 + 2) % CROWD.length], x, z, -PI / 2 + (r() - .5) * .5, 'idle']); } P[0][3] = -PI * .82; this.people(P);
    this.folk.forEach((p, i) => { const k = i % THINGS.length; p.give(own(THINGS[k]), HANG.has(k) ? { hang: 1 } : FLAT.has(k) ? { flat: 1 } : {}); if (!HANG.has(k)) { p.act = 'raise'; p.hold = .42; } p.look = i ? V3(o.x, 1.5, o.z + .6) : V3(o.x, 1.1, o.z); }); this.cap = el('div', 'oldcap', ''); document.getElementById('ui').append(this.cap); ui.show('', '', []); ui.buttons([]); loop('crowd', .25); setArea('wake2');
    this.ease = .9; this.y0 = ground(o.x + 4, o.z + 2); this.i = -1; this.next();
  }
  next() { const o = this.o, y = this.y0, T = ['It’s ten in the morning, and there’s a line in front of the dry fountain. It goes right across the square.', 'A girl has a wooden horse with her, and one of its legs is longer than the others. A baker has brought rolls. An old man is holding a clock that he has been working on since the winter.', 'All of them want to know the same thing: is this where you bring something that you’ve made?'], C = [[[o.x + 9.5, y + 2.1, o.z + 9.5], [o.x + 5.2, y + 1.2, o.z + 1.2], 46], [[o.x + 7.8, y + 1.55, o.z + 4.9], [o.x + 5.6, y + 1.1, o.z + 1.7], 40], [[o.x + 1.3, y + 1.6, o.z + 5.2], [o.x + 1.0, y + 1.15, o.z + 1.2], 44]]; this.i++; if (this.i > 2) { if (!this.fin) { this.fin = 1; o.onDone(); } return; } this.cam(...C[this.i], this.i === 0); this.e = 0; this.cap.textContent = T[this.i]; this.cap.classList.add('on'); ui.buttons([]); }
  update(dt) { dt = Math.min(dt, .05); const e0 = this.e; this.e += dt; if (e0 < 2.2 && this.e >= 2.2) ui.buttons([{ label: this.i < 2 ? 'Go on' : 'Go to them', pri: 1, key: 'E', code: 'KeyE', fn: () => { sfx('click'); this.next(); } }]); this.town(dt); }
  dispose() { this.cap.remove(); this.leave(); }
}
