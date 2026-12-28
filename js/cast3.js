// What the spells of the second circle do in a fight, down the mine and in the forest. Casting itself is in cast.js, the first circle in cast2.js.
// Every spell is a function (place, state) that gives back what has to happen, or null when there is nothing to use it on.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, input, look } from './core.js';
import { S } from './state.js';
import { SP, power } from './spells.js';
import { toast } from './ui.js';
import { sk } from './skills.js';
import { sfx } from './audio.js';
import { light } from './tex.js';
import { Arc, aimed, fury } from './cast2.js';
import { touch } from './pairs.js';
import { fallen } from './pets.js';

let H = null; export const wire3 = h => { H = h; };
const T = c => c.t || 0, boss = b => b.k === 'king' || b.boss || b.big, planted = b => b.k === 'root' || b.fixed, nobody = t => { toast(t, '', 3000); return null; }, long = () => 1 + .25 * sk('mfuse');
const hurt = (c, b, n) => { const B = c.beasts; if (b.st === 'hide' || b.st === 'roam') B.wake(b); B.F.foe = b; b.seen = T(c); b.hp -= n * 1.3 * fury(c) * (b.dim ?? 1) * (boss(b) ? .8 : 1); b.jolt = 1; if (b.hp <= 0) { B.kill(b); H.gain(5); return true; } return false; };
// where you are looking on the ground, at most max metres away
export function ground(c, max) { const C = c.camera, d = H.dirOf(C), l = H.ray(c, C.position, d, max), p = C.position.clone().addScaledVector(d, Math.max(.8, l - .4)); p.y = c.floorY ? c.floorY(p.x, p.y + .2, p.z) : p.y - 1.6; if (!isFinite(p.y) || Math.abs(p.y - c.w.pos.y) > 6) p.y = c.w.pos.y; return p; }

// ---------- pictures that are made once ----------
const TX = {}; export const tex = (k, n, f) => TX[k] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
export const soft = (r0 = 1, a = 1) => (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2 * r0); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(.35, `rgba(255,255,255,${a * .55})`); g.addColorStop(.7, `rgba(255,255,255,${a * .14})`); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); };
// somebody in a long coat with a lantern, one hand in the air
export const youTex = () => tex('you', 256, (x, n) => {
  const u = n / 256, P = (L, a = 1) => { x.globalAlpha = a; x.beginPath(); L.forEach(([p, q], i) => i ? x.lineTo(p * u, q * u) : x.moveTo(p * u, q * u)); x.closePath(); x.fill(); }; x.fillStyle = '#fff'; x.shadowColor = '#fff'; x.shadowBlur = 9 * u;
  x.globalAlpha = .9; x.beginPath(); x.ellipse(128 * u, 40 * u, 15 * u, 19 * u, 0, 0, TAU); x.fill(); P([[118, 56], [138, 56], [142, 68], [114, 68]], .85); P([[104, 70], [152, 70], [160, 84], [156, 140], [166, 214], [90, 214], [100, 140], [96, 84]], .8); P([[104, 212], [122, 212], [121, 246], [103, 246]], .75); P([[134, 212], [152, 212], [153, 246], [135, 246]], .75);
  P([[152, 72], [164, 78], [184, 50], [190, 24], [180, 22], [172, 44]], .85); x.beginPath(); x.ellipse(186 * u, 18 * u, 7 * u, 8 * u, 0, 0, TAU); x.fill(); P([[104, 74], [94, 80], [86, 118], [84, 148], [93, 149], [98, 120], [106, 96]], .85); x.beginPath(); x.ellipse(86 * u, 162 * u, 9 * u, 12 * u, 0, 0, TAU); x.fill();
  x.globalAlpha = 1; x.shadowBlur = 0; x.globalCompositeOperation = 'destination-out'; const g = x.createLinearGradient(0, 150 * u, 0, 250 * u); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.8)'); x.fillStyle = g; x.fillRect(0, 150 * u, n, n); });
const iceTex = () => tex('ice2', 512, (x, n) => {
  const r = RNG(5), c = n / 2, P = []; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, l = n * (.40 + .075 * r() + .03 * Math.sin(a * 5)); P.push([c + Math.cos(a) * l, c + Math.sin(a) * l]); } const g = x.createRadialGradient(c, c, n * .04, c, c, n * .48); g.addColorStop(0, 'rgba(150,186,206,.66)'); g.addColorStop(.6, 'rgba(140,180,202,.52)'); g.addColorStop(1, 'rgba(170,206,224,.26)'); x.fillStyle = g; x.filter = 'blur(3px)'; x.beginPath(); P.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.closePath(); x.fill(); x.filter = 'none';
  x.strokeStyle = 'rgba(244,251,255,.92)'; x.lineCap = 'round'; const fern = (X, Y, a, l, w, d) => { let q = X, s = Y, A = a; const N = d > 1 ? 13 : 7; for (let i = 1; i <= N; i++) { const L = l / N, k = 1 - i / (N + 2); A += (r() - .5) * .10; const u = q + Math.cos(A) * L, v = s + Math.sin(A) * L; x.lineWidth = Math.max(.6, w * k); x.beginPath(); x.moveTo(q, s); x.lineTo(u, v); x.stroke(); if (d > 0 && i > 1) for (const z of [-1, 1]) fern(u, v, A + z * (.92 + r() * .16), l * .34 * Math.sin(Math.PI * (.18 + .8 * k)), w * .55, d - 1); q = u; s = v; } }; const f0 = r() * TAU; for (let i = 0; i < 7; i++) fern(c, c, f0 + i * TAU / 7 + (r() - .5) * .3, n * (.36 + r() * .09), 2.5, 2);
  x.strokeStyle = 'rgba(255,255,255,.6)'; x.lineWidth = 1.6; x.beginPath(); P.forEach(([u, v], i) => i ? x.lineTo(u, v) : x.moveTo(u, v)); x.closePath(); x.stroke();
});

// ---------- things that stand in the world for a while ----------
const add = (c, o) => { o.frustumCulled = false; c.scene.add(o); return o; }; export const sprite = (c, map, o = {}) => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, opacity: 0, ...o })); s.visible = false; return add(c, s); };
// Roots that come out of the ground and close around something
const NR = 8, MR = 6; let RG = null, RM = null;
function rootRig(c, f) { if (f.roots) return f.roots; RG ||= (() => { const P = []; for (let i = 0; i <= 12; i++) { const t = i / 12, a = t * 2.3; P.push(V3(.62 * (1 - t * .72) * Math.cos(a), t * 1.25, .62 * (1 - t * .72) * Math.sin(a))); } const cv = new THREE.CatmullRomCurve3(P), g = new THREE.TubeGeometry(cv, light() ? 14 : 26, .088, light() ? 6 : 8), p = g.attributes.position, n = (light() ? 14 : 26) + 1, k = (light() ? 6 : 8) + 1; for (let i = 0; i < n; i++) { const m = cv.getPointAt(i / (n - 1)), s = 1.15 - .95 * i / (n - 1); for (let j = 0; j < k; j++) { const q = i * k + j, w = s * (1 + .18 * Math.sin(i * 2.1 + j)); p.setXYZ(q, m.x + (p.getX(q) - m.x) * w, m.y + (p.getY(q) - m.y) * w, m.z + (p.getZ(q) - m.z) * w); } } g.computeVertexNormals(); return g; })(); RM ||= new THREE.MeshStandardMaterial({ color: 0x5a3c22, roughness: .9 }); const m = new THREE.InstancedMesh(RG, RM, NR * MR); m.castShadow = false; m.count = 0; m.frustumCulled = false; add(c, m); return f.roots = { m, L: [], O: new THREE.Object3D() }; }
export function rootsAt(c, f, b, left) { const R = rootRig(c, f); if (R.L.length >= MR) R.L.shift(); R.L.push({ b, p: b.p.clone(), left, t: 0, s: clamp((b.r || .45) / .45, .8, 2.4), a: Math.random() * TAU }); }
function tickRoots(c, f, dt) { const R = f.roots; if (!R) return; let n = 0; for (const q of R.L) { q.t += dt; q.left -= dt; const k = smooth(0, .35, q.t) * smooth(-.05, .45, q.left); if (q.b.gone || q.b.hp <= 0) q.left = Math.min(q.left, .4); for (let i = 0; i < NR; i++) { const O = R.O; O.position.set(q.p.x, q.p.y - .08, q.p.z); O.rotation.set(0, q.a + i / NR * TAU, 0); const h = q.s * (.8 + .35 * Math.sin(i * 2.7)); O.scale.set(q.s * (1.05 - .1 * (i % 2)), Math.max(.001, h * k), q.s * (1.05 - .1 * (i % 2)) * (i % 2 ? 1 : -1)); O.updateMatrix(); R.m.setMatrixAt(n++, O.matrix); } } R.m.count = n; if (n) R.m.instanceMatrix.needsUpdate = true; R.L = R.L.filter(q => q.left > 0); }
// A glass with a small thunderstorm in it
let JG = null; function jarAt(c, p) { JG ||= { g: new THREE.LatheGeometry([[0, 0], [.085, 0], [.10, .02], [.10, .17], [.075, .21], [.075, .235]].map(q => new THREE.Vector2(...q)), 20), l: new THREE.CylinderGeometry(.082, .082, .035, 20), m: new THREE.MeshPhysicalMaterial({ color: 0xbfe6ee, roughness: .06, transparent: true, opacity: .32, envMapIntensity: 1.6, side: THREE.DoubleSide, depthWrite: false }), i: new THREE.MeshStandardMaterial({ color: 0x8a6a34, metalness: 1, roughness: .35 }) }; const g = new THREE.Group(); const a = new THREE.Mesh(JG.g, JG.m), b = new THREE.Mesh(JG.l, JG.i); b.position.y = .245; g.add(a, b); const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex('soft', 128, soft()), color: new THREE.Color(.8, 2.6, 2.9), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.position.y = .12; s.scale.setScalar(.34); g.add(s); g.position.copy(p); c.scene.add(g); return { g, s, p: p.clone(), t: 0 }; }

// ---------- the spells ----------
export const DO3 = {
  edge(c, f) {
    const F = c.beasts?.F; if (!F) return nobody('There’s nothing in here that you’d have to fight.'); if (F.edge > T(c) + 25) return nobody('Your blade is burning already.');
    return () => { F.edge = T(c) + 40 * power('edge') * long(); f.edge = F; c.wT = Math.max(c.wT || 0, T(c) + 4); sfx('ignite'); sfx('swish', .6); toast('There’s a line of flames along your blade.', 'good', 2600); };
  },
  flash(c, f) {
    const B = c.beasts; return () => {
      const C = c.camera, d = H.dirOf(C), p = power('flash'); f.flash = 1; f.fs ||= sprite(c, tex('soft', 128, soft(1, 1)), { depthTest: false, blending: THREE.AdditiveBlending, color: new THREE.Color(6, 5.4, 4) }); f.fs.renderOrder = 40; f.fp = C.position.clone().addScaledVector(d, 1.1); sfx('glint'); sfx('charge', .7); sfx('burst', .4); if (!B) return; let n = 0;
      for (const b of [...B.L]) { if (!H.seen(b)) continue; const m = B.mid(b), v = m.clone().sub(C.position), l = v.length(); if (l > 9 * p || (l > 1.5 && v.dot(d) / l < .35) || !H.clear(c, C.position, m)) continue; n++; if (b.st === 'hide' || b.st === 'roam') B.wake(b); if (boss(b)) { if (['wind', 'come', 'circle'].includes(b.st)) { b.st = 'rest'; b.t = 0; b.restT = 1.6 * p; } b.cold = T(c) + 2.5 * p; b.ck = .5; } else B.daze(b, false); touch(c, b, 'dawn', B.F.power(false)); } if (n) f.blind = n; };
  },
  mendl(c, f) {
    const F = c.beasts?.F; if (!F) return nobody('There isn’t a scratch on you.'); const L = fallen(); if (F.hp > F.max - 2 && !L.length) return nobody('There isn’t a scratch on you.');
    return () => { f.mend = { left: 5, v: F.max * .4 * power('mendl') / 5 }; for (const q of L) q.dt = 0; sfx('charge', .5); sfx('glint'); toast('Your wounds begin to close.', 'good', 2400); };
  },
  rootsp(c, f) {
    const B = c.beasts; if (!B?.L?.length) return nobody('There’s nothing in here that you’d have to hold.'); const a = aimed(c, 16); return () => {
      const at = a ? a.p.clone() : ground(c, 12), p = power('rootsp'); let n = 0; sfx('wood'); sfx('rubble', .6); for (const b of B.L) { if (!H.foe(b) || b.st === 'hide' || Math.hypot(b.p.x - at.x, b.p.z - at.z) > 3.4 || Math.abs(b.p.y - at.y) > 3) continue; if (planted(b)) { hurt(c, b, B.F.power(false) * .5 * p); touch(c, b, 'root', B.F.power(false)); continue; } n++; if (b.st === 'roam') B.wake(b); const s = (boss(b) ? 2.2 : 5) * p * long(); b.cold = T(c) + s; b.ck = boss(b) ? .8 : 1; b.held = b.cold; rootsAt(c, f, b, s); hurt(c, b, B.F.power(false) * .4 * p); touch(c, b, 'root', B.F.power(false)); if (n >= MR) break; }
      for (let i = 0; i < 26; i++) { const q = Math.random() * TAU, r = Math.random() * 1.6; c.dust?.add(at.x + Math.cos(q) * r, at.y + .1, at.z + Math.sin(q) * r, Math.cos(q) * .5, .8 + Math.random(), Math.sin(q) * .5, { life: 1, size: .06, size1: .34, c: [.42, .34, .24], a: .35, drag: 2 }); } if (!n) toast('The roots come up, but there’s nothing there to hold.', '', 2400); };
  },
  soft(c, f) {
    if (!c.carve) return nobody('It only works on rock.'); if ((c.softT || 0) > T(c) + 12) return nobody('The rock is still soft.');
    return () => { c.softT = T(c) + 25 * power('soft') * long(); f.soft = 1; sfx('rubble', .7); sfx('squelch', .3); toast('The rock gives way under your fingers.', 'good', 2600); };
  },
  strong(c, f) {
    const b = c.o?.bag; if (!b || !c.carve) return nobody('It’s only worth it in the mine, where you have something to carry.'); if (c.strong) return nobody('Your bag can’t get any lighter than it is.');
    return () => { c.strong = 1; b.cap = Math.round(b.cap * (1 + .5 * Math.min(1.15, power('strong')))); sfx('charge', .6); toast(`Your bag weighs nothing at all. It holds ${b.cap} now, until you go home.`, 'good', 4200); };
  },
  fog(c, f) {
    const B = c.beasts; if (!B) return nobody('Nobody is looking for you in here.');
    return () => { const p = c.camera.position.clone(); f.fog = { p, left: 12 * power('fog') * long(), t: 0, n: 0, hit: B.hitAt }; sfx('swish', .6); sfx('charge', .3); toast('The fog closes around you.', 'good', 2400); };
  },
  frost(c, f) {
    const W = c.def?.water; if (!W || !c.floor) return nobody('There’s no water here that you could walk on.'); if (c.ice) return nobody('It’s already freezing under your feet.');
    return () => { c.ice = { left: 30 * power('frost') * long(), y: W.y }; f.ice = c.ice; sfx('shatter', .4); sfx('glint'); toast('White ferns grow out from under your feet. You can walk on the water now.', 'good', 4200); };
  },
  slow(c, f) {
    const B = c.beasts; if (!B) return nobody('It’s slow enough in here already.');
    return () => { B.slow = T(c) + 6 * power('slow') * long(); f.slow = 1; f.sn = 0; for (const b of B.L) if (H.foe(b) && !['hide', 'roam'].includes(b.st) && b.p.distanceTo(c.w.pos) < 8) touch(c, b, 'moon', B.F.power(false)); sfx('charge'); sfx('ring2', .5); toast('Everything around you is as slow as honey.', 'good', 2600); };
  },
  double(c, f) {
    const B = c.beasts; if (!B) return nobody('There’s nobody in here who could fall for it.');
    return () => { const C = c.camera, d = H.dirOf(C), l = Math.min(4.2, H.ray(c, C.position, V3(d.x, 0, d.z).normalize(), 5) - .5), p = C.position.clone().addScaledVector(V3(d.x, 0, d.z).normalize(), Math.max(.8, l)); p.y = c.floorY ? c.floorY(p.x, c.w.pos.y + .7, p.z) : c.w.pos.y; if (!isFinite(p.y) || Math.abs(p.y - c.w.pos.y) > 1.6) p.y = c.w.pos.y; const u = power('double'); B.lure = { p, t: T(c) + 20 * u * long(), n: u > 1.11 ? 4 : 3, jolt: 0 }; f.lure = B.lure; f.you ||= sprite(c, youTex(), { color: new THREE.Color(.62, .55, 1.35), blending: THREE.AdditiveBlending, center: undefined }); sfx('glint'); sfx('swish', .6); toast('Somebody who looks just like you waves with your lantern.', 'good', 2800); };
  },
  jar(c, f) {
    const B = c.beasts; if (!B) return nobody('You’d only frighten yourself with it in here.');
    return () => { const p = ground(c, 5); f.jars ||= []; if (f.jars.length > 1) { const o = f.jars.shift(); o.g.removeFromParent(); } f.jars.push(jarAt(c, p)); f.arc3 ||= [0, 1, 2, 3].map(() => new Arc(c)); sfx('glint', .6); sfx('zap', .3); if (!S.seen.jar3) { S.seen.jar3 = 1; toast('The jar stands there and hums. Keep something between you and it.', 'good', 4200); } };
  },
};

// One small flame: wide and hot at the bottom, a thin tip on top
export const flameTex = () => tex('flame3', 128, (x, n) => { const im = x.createImageData(n, n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const v = 1 - j / n, u = (i / n - .5) * 2 - .16 * Math.sin(v * 4.2) * v, w = .52 * Math.sqrt(Math.min(1, v / .16)) * Math.pow(Math.max(0, 1 - v), .72), e = Math.max(0, 1 - Math.abs(u) / Math.max(w, .001)), k = Math.min(1, e * 1.7) * Math.min(1, (1 - v) * 2.4) * Math.min(1, v * 9), h = Math.pow(e, 1.6) * Math.max(0, 1 - v * 1.25), q = (j * n + i) * 4; im.data[q] = 255; im.data[q + 1] = 105 + 150 * h; im.data[q + 2] = 40 + 170 * h * h; im.data[q + 3] = 255 * k * (.45 + .55 * h); } x.putImageData(im, 0, 0); });
// The flames along whatever you hold: they sit on the metal and move with it. For the pick they follow the curve of its head
function blaze(c, f, dt) {
  const n = light() ? 11 : 18, W = c.wOn && c.vWpn ? c.vWpn : c.vAxe ? (c.vAxe.visible ? c.vAxe : null) : c.vPick?.visible ? c.vPick : null, B = f.blz ||= { L: [...Array(n)].map((_, i) => { const s = sprite(c, flameTex(), { color: new THREE.Color(3.4, 1.9, 1.1), blending: THREE.AdditiveBlending }); s.center.set(.5, .10); s.renderOrder = 30; return { s, u: (i + .5) / n, t: i / n, d: .30 + (i * .37 % 1) * .22 }; }), v: V3(), box: null, W: null };
  if (W !== B.W) { B.W = W; B.box = null; if (W && W !== c.vPick) { const m = W === c.vWpn ? c.wM : W.userData.m, inv = W.matrixWorld.clone().invert(); B.box = new THREE.Box3(); m.traverse(o => { if (!o.isMesh) return; const p = o.geometry.attributes.position, M = inv.clone().multiply(o.matrixWorld), v = V3(); for (let i = 0, d = Math.max(1, Math.floor(p.count / 900)); i < p.count; i += d) B.box.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(M)); }); } }
  for (const q of B.L) {
    q.t += dt / q.d; if (q.t > 1) { q.t %= 1; q.u = Math.random(); q.d = .28 + Math.random() * .24; } q.s.visible = !!W; if (!W) continue; const p = B.v; if (B.box) { const b = B.box, X = b.max.x - b.min.x, Z = b.max.z - b.min.z; if (Math.max(X, Z) > .13) /* an axe or a hammer: along the top of its head */ p.set(X > Z ? lerp(b.min.x, b.max.x, .08 + .84 * q.u) : (b.min.x + b.max.x) / 2, b.max.y - .02, X > Z ? (b.min.z + b.max.z) / 2 : lerp(b.min.z, b.max.z, .08 + .84 * q.u)); else p.set((b.min.x + b.max.x) / 2, lerp(b.max.y * .22, b.max.y * .97, q.u), (b.min.z + b.max.z) / 2); } else { const s = q.u * 2 - 1; p.set(0, .383 - .125 * s * s, .335 * Math.sin(s * 1.28) / .958); }
    p.applyMatrix4(W.matrixWorld); const k = Math.sin(PI * Math.min(1, q.t * 1.15 + .08)), z = .034 + .024 * (q.d * 9 % 1); q.s.position.copy(p); q.s.scale.set(z * (1.1 - .35 * q.t), z * (.8 + 1.1 * q.t), 1); q.s.material.opacity = .85 * Math.max(0, k);
    if (Math.random() < dt * .55) c.sparks?.add(p.x, p.y, p.z, (Math.random() - .5) * .2, .3 + Math.random() * .4, (Math.random() - .5) * .2, { life: .4 + Math.random() * .3, size: .007 + .005 * Math.random(), c: [7, 2.6, .5] });
  }
}
export function tick3(dt, c, f) {
  const B = c.beasts, C = c.camera, t = T(c), F = B?.F;
  if (f.edge) { if (F.edge > t) blaze(c, f, dt); else { f.edge = null; if (f.blz) for (const q of f.blz.L) q.s.visible = false; toast('The flames on your blade go out.', '', 2200); } }
  if (f.flash > 0) { f.flash = Math.max(0, f.flash - dt * 1.5); const s = f.fs, k = f.flash; s.visible = k > 0; s.position.copy(C.position).addScaledVector(H.dirOf(C), 1.0); s.scale.setScalar(5.5); s.material.opacity = Math.min(1, k * k * 1.3); const L = H.lightOf(c, 1); if (L) { L.position.copy(f.fp); L.color.setHex(0xfff2cc); L.intensity = 60 * k * k; } }
  if (f.mend) { const m = f.mend; m.left -= dt; F?.heal(m.v * dt); if (Math.random() < dt * 26) { const a = Math.random() * TAU, p = C.position; c.sparks?.add(p.x + Math.cos(a) * .55, p.y - .9 + Math.random() * .5, p.z + Math.sin(a) * .55, 0, .55, 0, { life: .9, size: .010, c: [3.6, 3, 1.5] }); } if (m.left <= 0) f.mend = null; }
  tickRoots(c, f, dt); if (B) for (const b of B.L) if (b.held && b.held < t) b.held = 0;
  if (f.soft) { if (c.softT > t) { if (Math.random() < dt * 14) { const p = C.position, d = H.dirOf(C), l = H.ray(c, p, d, 3); if (l < 2.9) c.dust?.add(p.x + d.x * l + (Math.random() - .5) * .8, p.y + d.y * l + (Math.random() - .3) * .7, p.z + d.z * l + (Math.random() - .5) * .8, 0, -.4, 0, { life: .9, size: .02, size1: .05, c: [.66, .54, .36], a: .5, drag: .5 }); } } else { f.soft = 0; toast('The rock is hard again.', '', 2200); } }
  if (f.fog) {
    const q = f.fog; q.left -= dt; q.t += dt; const k = smooth(0, 1.1, q.t) * smooth(0, 1.6, q.left), inn = Math.hypot(C.position.x - q.p.x, C.position.z - q.p.z) < 5; look.ball.set(q.p.x, q.p.y - .3, q.p.z, 6.2); look.ballA = k;
    if (B && inn) { B.quiet = Math.max(B.quiet || 0, t + .3); if (B.hitAt !== q.hit) { q.hit = B.hitAt; if (F.foe) F.foe.fogS = t + 3.5; } if ((q.n -= dt) <= 0) { q.n = .35; for (const b of B.L) if (!planted(b) && !(b.fogS > t) && H.foe(b)) { if (b.fogQ !== q && !['hide', 'roam'].includes(b.st) && Math.hypot(b.p.x - q.p.x, b.p.z - q.p.z) < 6) { b.fogQ = q; touch(c, b, 'tide', F.power(false)); if (b.hp <= 0) continue; } if (boss(b)) { b.cold = Math.max(b.cold || 0, t + .5); b.ck = Math.max(b.ck || 0, .55); continue; } if (['come', 'circle', 'rise', 'rest', 'wind'].includes(b.st)) { b.st = 'roam'; b.t = 0; b.lost = 0; } } } } if (q.left <= 0) { f.fog = null; look.ballA = 0; toast('The fog is gone.', '', 2000); }
  }
  if (f.ice) tickIce(c, f, dt);
  if (f.slow) { if (B?.slow > t) { if ((f.sn -= dt) <= 0) { f.sn = .05; const a = Math.random() * TAU, r = 1 + Math.random() * 5, p = C.position; c.sparks?.add(p.x + Math.cos(a) * r, p.y - 1.2 + Math.random() * 2.2, p.z + Math.sin(a) * r, 0, .02, 0, { life: 1.6, size: .012, c: [1.6, 1.3, 3.4] }); } } else { f.slow = 0; sfx('tick'); toast('Everything runs at its usual speed again.', '', 2200); } }
  if (f.you) { const q = f.lure, s = f.you, on = q && q.t > t && q.n > 0; if (on) { q.jolt = Math.max(0, q.jolt - dt * 3); s.visible = true; const w = .02 * Math.sin(t * 2.1); s.position.set(q.p.x + (q.jolt > 0 ? (Math.random() - .5) * .16 * q.jolt : w), q.p.y + .93, q.p.z + w); s.scale.set(1.9 * (Math.sin(t * 5) > .3 ? 1 : .985), 1.9, 1); s.material.opacity = .62 + .10 * Math.sin(t * 7) - .25 * q.jolt; if (q.n !== q.was) { if (q.was !== undefined) { sfx('swish', .7); for (let i = 0; i < 18; i++) c.sparks?.add(q.p.x, q.p.y + 1.1, q.p.z, (Math.random() - .5) * 3, Math.random() * 2, (Math.random() - .5) * 3, { life: .5, size: .014, c: [2, 1.6, 4.4] }); } q.was = q.n; } } else if (s.visible) { s.visible = false; if (q) { for (let i = 0; i < 40; i++) c.sparks?.add(q.p.x + (Math.random() - .5) * .5, q.p.y + Math.random() * 1.8, q.p.z + (Math.random() - .5) * .5, (Math.random() - .5) * .6, .4 + Math.random() * .6, (Math.random() - .5) * .6, { life: 1.1, size: .013, c: [1.8, 1.4, 4] }); sfx('glint', .5); } f.lure = null; if (B) B.lure = null; } }
  if (f.arc3) for (const a of f.arc3) a.tick(dt, C); if (f.jars?.length) { const p = power('jar'); for (const j of f.jars) { j.t += dt; j.s.material.opacity = .55 + .45 * Math.random(); if (Math.random() < dt * 5) c.sparks?.add(j.p.x + (Math.random() - .5) * .1, j.p.y + .16, j.p.z + (Math.random() - .5) * .1, 0, -.1, 0, { life: .4, size: .008, c: [2, 6, 7] }); if (j.t < .5) continue; if (j.t > 70 * long()) { j.end = 1; continue; } const N = B.L.filter(b => H.foe(b) && b.st !== 'hide' && Math.hypot(b.p.x - j.p.x, b.p.z - j.p.z) < 2.7 + (b.r || .4) && Math.abs(b.p.y - j.p.y) < 2.6); if (!N.length) continue; j.end = 1; const a = j.p.clone().add(V3(0, .2, 0)), base = B.F.power(false); sfx('zap'); sfx('boom', .7); if (c.kick !== undefined) c.kick = Math.max(c.kick, .35); const L = B.L.filter(b => H.foe(b) && b.st !== 'hide' && B.mid(b).distanceTo(a) < 4.6).slice(0, 4); L.forEach((b, i) => { const m = B.mid(b).clone(); f.arc3[i].fire(a, m, i * .05); for (let k = 0; k < 14; k++) c.sparks?.add(m.x, m.y, m.z, (Math.random() - .5) * 4, Math.random() * 3, (Math.random() - .5) * 4, { life: .4, size: .014, c: [3, 8, 9], grav: 3 }); if (!planted(b)) { b.cold = Math.max(b.cold || 0, t + 1.6); b.ck = Math.max(b.ck || 0, .8); } hurt(c, b, base * 1.7 * p); touch(c, b, 'storm', base); }); for (let i = 0; i < 26; i++) c.sparks?.add(a.x, a.y, a.z, (Math.random() - .5) * 4, Math.random() * 3.4, (Math.random() - .5) * 4, { life: .6, size: .012, c: [2, 4, 4.6], grav: 8 }); f.zz = .3; } for (const j of f.jars) if (j.end) j.g.removeFromParent(); f.jars = f.jars.filter(j => !j.end); }
  if (f.zz > 0) { f.zz -= dt; const L = H.lightOf(c, 1); if (L && f.arc3) { L.position.copy(f.arc3[0].a || C.position); L.position.y += .6; L.color.setHex(0x9ff4ff); L.intensity = f.zz > 0 ? 40 * Math.random() * f.zz / .3 : 0; } }
}
// Plates of ice under your feet: they grow while you walk, and melt behind you. While you stand on them the spell cannot end
const NI = 70; function tickIce(c, f, dt) {
  const I = f.ice, w = c.w.pos, on = c.H(w.x, w.z) < I.y - .05, R = f.iceR ||= (() => { const g = new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), m = new THREE.InstancedMesh(g, new THREE.MeshStandardMaterial({ map: iceTex(), transparent: true, roughness: .24, metalness: 0, envMapIntensity: .8, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }), NI); m.count = 0; m.renderOrder = 3; m.receiveShadow = true; m.frustumCulled = false; add(c, m); return { m, L: [], O: new THREE.Object3D() }; })();
  if (I.left > 0 || on) { I.left -= dt; const last = R.L[R.L.length - 1]; if (c.H(w.x, w.z) < I.y + .25 && (!last || Math.hypot(last.wx - w.x, last.wz - w.z) > .8)) { const v = c.w.vel, l = Math.hypot(v.x, v.z), go = l > .4 ? 1.1 / l : 0; R.L.push({ x: w.x + v.x * go, z: w.z + v.z * go, s: 2.7 + Math.random() * .9, wx: w.x, wz: w.z, a: Math.random() * TAU, t: 0 }); if (R.L.length > NI) R.L.shift(); if (Math.random() < .5) sfx('glint', .22); for (let i = 0; i < 5; i++) c.sparks?.add(w.x + (Math.random() - .5) * 1.4, I.y + .04, w.z + (Math.random() - .5) * 1.4, (Math.random() - .5) * .4, .4 + Math.random() * .4, (Math.random() - .5) * .4, { life: .7, size: .010, c: [1.6, 2.8, 3.8], grav: 1.5 }); } } else if (!I.end) { I.end = 1; c.ice = null; toast('The ice melts. You’re back on dry land.', '', 2600); }
  let n = 0; for (const q of R.L) { q.t += dt; const d = Math.hypot(q.x - w.x, q.z - w.z); if (d > 5.5 || I.end) q.off = (q.off || 0) + dt; const k = smooth(0, .45, q.t) * (1 - smooth(0, 1.8, q.off || 0)); if (k <= 0 && q.off) { q.end = 1; continue; } const O = R.O; O.position.set(q.x, I.y + .012 + (n % 7) * .0016, q.z); O.rotation.set(0, q.a, 0); O.scale.setScalar(Math.max(.01, q.s * k)); O.updateMatrix(); R.m.setMatrixAt(n++, O.matrix); } R.m.count = n; R.m.instanceMatrix.needsUpdate = true; R.L = R.L.filter(q => !q.end); if (I.end && !R.L.length) f.ice = null;
}
export function running3(c, f) {
  const L = [], B = c?.beasts, F = B?.F, t = T(c || {}), s = (k, v) => L.push(`${SP[k].n}, ${Math.max(1, Math.ceil(v / 5) * 5)} s`); if (F?.edge > t) s('edge', F.edge - t); if ((c?.softT || 0) > t) s('soft', c.softT - t); if (f?.fog) s('fog', f.fog.left); if (B?.slow > t && f?.slow) L.push(`${SP.slow.n}, ${Math.ceil(B.slow - t)} s`); if (f?.lure && f.lure.t > t) L.push(`${SP.double.n}, ${f.lure.n} ${f.lure.n > 1 ? 'blows' : 'blow'}`); if (f?.jars?.length) L.push(`${SP.jar.n}, ${f.jars.length}`); if (c?.ice) L.push(SP.frost.n); if (c?.strong) L.push(SP.strong.n); return L;
}
void input;
