// What the spells of the first circle do in a fight, down the mine and in the forest. Casting itself is in cast.js, which hands its helpers over with wire().
// Every spell is a function (place, state) that gives back what has to happen, or null when there is nothing to use it on.
import { THREE, V3, clamp, lerp, smooth, input } from './core.js';
import { GEMS } from './state.js';
import { EL, SP, power } from './spells.js';
import { toast } from './ui.js';
import { sk } from './skills.js';
import { sfx } from './audio.js';
import { touch } from './pairs.js';

export const fury = c => (1 + (c.K?.('w:far') || 0)) * (sk('mbattle') && c.t - (c.beasts?.hitAt ?? -99) < 6 ? 1.25 : 1); // the battle mage: just after a blow with the weapon
let H = null; export const wire = h => { H = h; };
const T = c => c.t || 0, boss = b => b.k === 'king' || b.boss || b.big, planted = b => b.k === 'root' || b.fixed;
export const col = k => EL[SP[k].el].c;

// the creature that you are looking at, at most max metres away
export function aimed(c, max, tight) {
  const B = c.beasts, C = c.camera; if (!B) return null; const d = H.dirOf(C); let r = null, bs = tight ?? (input.touch ? .955 : .975);
  for (const b of B.L) { if (!H.seen(b)) continue; const m = B.mid(b), v = m.clone().sub(C.position), l = v.length(); if (l > max) continue; const s = v.dot(d) / l + (l < 4 ? .03 : 0); if (s > bs && H.clear(c, C.position, m)) { bs = s; r = b; } } return r;
}
function hurt(c, B, b, n) { if (b.st === 'hide' || b.st === 'roam') B.wake(b); B.F.foe = b; b.seen = T(c); b.hp -= n * 1.3 * fury(c) * (b.dim ?? 1) * (boss(b) ? .8 : 1); b.jolt = 1; if (b.hp <= 0) { B.kill(b); H.gain(5); return true; } return false; }

// ---------- lightning: a bright, jagged ribbon that always faces you ----------
const SEG = 18;
export class Arc {
  constructor(c) { const g = this.g = new THREE.BufferGeometry(); this.P = new Float32Array((SEG + 1) * 2 * 3 * 2); g.setAttribute('position', new THREE.BufferAttribute(this.P, 3).setUsage(THREE.DynamicDrawUsage)); const I = []; for (let s = 0; s < 2; s++) for (let i = 0; i < SEG; i++) { const a = (s * (SEG + 1) + i) * 2; I.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } g.setIndex(I); this.m = new THREE.Mesh(g, new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 9, 10), transparent: true, opacity: 0, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending })); this.m.frustumCulled = false; this.m.visible = false; this.m.renderOrder = 12; c.scene.add(this.m); this.t = 9; this.j = 0; }
  fire(a, b, wait = 0) { this.a = a.clone(); this.b = b.clone(); this.t = -wait; this.j = 0; }
  tick(dt, C) {
    if (this.t > .34) { this.m.visible = false; return; } this.t += dt; if (this.t < 0) return; this.m.visible = true; this.m.material.opacity = 1 - smooth(.12, .34, this.t); if ((this.j -= dt) > 0) return; this.j = .045;
    const { a, b, P } = this, d = b.clone().sub(a), l = d.length() || 1, v = V3(), w = V3(), e = V3(), up = Math.abs(d.y / l) > .9 ? V3(1, 0, 0) : V3(0, 1, 0), s = d.clone().cross(up).normalize(), u = s.clone().cross(d).normalize(), A = Math.min(.42, l * .085), walk = () => { const r = [0]; for (let i = 1; i <= SEG; i++) r.push(r[i - 1] + Math.random() - .5); return r.map((x, i) => (x - r[SEG] * i / SEG) * 2 / Math.sqrt(SEG)); }; let n = 0; // it wanders, but starts and ends where it should
    for (let q = 0; q < 2; q++) { const X = walk(), Y = walk(); for (let i = 0; i <= SEG; i++) { const k = i / SEG, o = A * (q ? 1.5 : 1); v.copy(a).addScaledVector(d, k).addScaledVector(s, X[i] * o).addScaledVector(u, Y[i] * o); e.copy(C.position).sub(v); const D = clamp(e.length(), .3, 9); w.copy(d).cross(e).normalize().multiplyScalar((q ? .0011 : .0024) * D * (1 - .35 * k)); P[n++] = v.x + w.x; P[n++] = v.y + w.y; P[n++] = v.z + w.z; P[n++] = v.x - w.x; P[n++] = v.y - w.y; P[n++] = v.z - w.z; } } this.g.attributes.position.needsUpdate = true;
  }
}

// ---------- the splinter of ice ----------
let IG = null, IM = null; export const splinter = () => { IG ||= new THREE.ConeGeometry(.022, .34, 6).rotateX(Math.PI / 2); IM ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(1.1, 2.6, 3.8), transparent: true, opacity: .92 }); return new THREE.Mesh(IG, IM); };
export function shardHit(c, b, B) { // it has arrived
  const F = B.F, dz = b.st === 'dazed', p = power('shard'), n = F.power(false) * .9 * p * (dz ? 1.6 : 1); b.burn = 0; b.cold = T(c) + 5 * p; b.ck = boss(b) ? .35 : .65; const m = B.mid(b); sfx('shatter', .6); sfx('glint', .5); for (let i = 0; i < 22; i++) c.sparks?.add(m.x, m.y, m.z, (Math.random() - .5) * 3.4, Math.random() * 2.6, (Math.random() - .5) * 3.4, { life: .6 + Math.random() * .3, size: .018, c: [1.6, 3.6, 5], grav: 7 }); hurt(c, B, b, n); touch(c, b, 'tide', F.power(false));
}

// ---------- what you see through the rock ----------
let PM = null; const dot = () => PM ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const x = k.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.8)'); g.addColorStop(.55, 'rgba(255,255,255,.18)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.PointsMaterial({ map: new THREE.CanvasTexture(k), size: .34, sizeAttenuation: true, vertexColors: true, transparent: true, depthTest: false, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, fog: false }); })();
const NP = 420; function cloud(c) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NP * 3), 3)); g.setAttribute('color', new THREE.BufferAttribute(new Float32Array(NP * 3), 3)); const m = new THREE.Points(g, dot()); m.frustumCulled = false; m.renderOrder = 20; c.scene.add(m); return m; }
function listen(c, R) { // everything worth digging for, or worth being careful of, up to 15 metres away
  const w = c.w.pos, P = R.m.geometry.attributes.position, K = R.m.geometry.attributes.color; let n = 0; const q = V3(), put = (p, r, g, b, far = 15) => { const d = Math.hypot(p.x - w.x, (p.y - w.y) * 1.4, p.z - w.z); if (n >= NP || d > far) return; const k = 1 - smooth(far * .6, far, d); P.setXYZ(n, p.x, p.y, p.z); K.setXYZ(n, r * k, g * k, b * k); n++; };
  for (const g of c.gems || []) if (!g.state) { const e = new THREE.Color(GEMS[g.gem]?.css || '#d8d0ff'); const m = Math.max(e.r, e.g, e.b, .01); for (let i = 0; i < 3; i++) put(g.p, e.r / m * .8 + .2, e.g / m * .8 + .2, e.b / m * .8 + .2); }
  for (const v of c.veins || []) { if (!v.rich || v.k === 'qz') continue; const N = 6; for (let i = 0; i < N; i++) { q.copy(v.a).lerp(v.b, (i + .5) / N); if (c.d && c.d(q.x, q.y, q.z) < -.05) continue; put(q, .9, .56, .14); } }
  for (const f of c.finds?.L || []) if (!f.open && !f.done && !f.gone) { q.copy(f.p); q.y += .4; put(q, .3, 1, .8); put(q, .3, 1, .8); }
  for (const b of c.beasts?.L || []) if (H.foe(b)) { const m = c.beasts.mid(b); for (let i = 0; i < 3; i++) put(m, 1, .16, .10); }
  R.m.geometry.setDrawRange(0, n); P.needsUpdate = K.needsUpdate = true; return n;
}

// ---------- the spells ----------
const nobody = t => { toast(t, '', 3000); return null; };
export const DO2 = {
  skin(c, f) {
    const F = c.beasts?.F; if (!F) return nobody('There’s nothing here that could hurt you.'); if (F.skin > 0 && F.skinT > T(c) + 20) return nobody('Your skin is still as hard as stone.');
    return () => { const p = power('skin'); F.skin = p > 1.11 ? 3 : 2; F.skinT = T(c) + 30 * p; sfx('shell', .8); sfx('thud', .6); puff(c, [.55, .52, .48], 14); toast('Your skin is as hard as stone.', 'good', 2400); F.onSkin = n => { sfx('shell'); sfx('chisel', .6); const C = c.camera, q = H.hand(C); for (let i = 0; i < 16; i++) c.sparks?.add(q.x, q.y, q.z, (Math.random() - .5) * 2.4, Math.random() * 1.8, (Math.random() - .5) * 2.4, { life: .5, size: .014, c: [1.6, 1.4, 1.1], grav: 8 }); toast(n ? 'The blow has only knocked off a bit of stone.' : 'That was the last of the stone. The next blow will hurt again.', n ? '' : 'bad', 2600); }; };
  },
  spark(c, f) {
    const B = c.beasts, C = c.camera, b = aimed(c, 15); if (!b && B?.L?.length && !H.room(c)) return nobody('The lightning needs something to jump to. Look at one of them.');
    return () => {
      const a = H.hand(C); f.arcs ||= [new Arc(c), new Arc(c), new Arc(c)]; sfx('zap', .9); sfx('boom', .35); if (c.kick !== undefined) c.kick = Math.max(c.kick, .15); if (!b) { const d = H.dirOf(C), l = H.ray(c, C.position, d, 12); f.arcs[0].fire(a, C.position.clone().addScaledVector(d, l)); f.zap = .3; return; }
      const L = [b]; while (L.length < 3) { const e = L[L.length - 1], m = B.mid(e); let n = null, bd = 6.5; for (const q of B.L) { if (L.includes(q) || !H.foe(q) || q.st === 'hide') continue; const d = B.mid(q).distanceTo(m); if (d < bd && H.clear(c, m, B.mid(q))) { bd = d; n = q; } } if (!n) break; L.push(n); }
      const p = power('spark'), base = B.F.power(false); let from = a; L.forEach((q, i) => { const m = B.mid(q).clone(); f.arcs[i].fire(from, m, i * .07); from = m; if (!planted(q)) { q.cold = Math.max(q.cold || 0, T(c) + .9); q.ck = Math.max(q.ck || 0, .75); } for (let k = 0; k < 12; k++) c.sparks?.add(m.x, m.y, m.z, (Math.random() - .5) * 4, Math.random() * 3, (Math.random() - .5) * 4, { life: .35, size: .014, c: [3, 8, 9], grav: 3 }); hurt(c, B, q, base * [.95, .75, .6][i] * p * (q.st === 'dazed' ? 1.5 : 1)); touch(c, q, 'storm', base); }); f.zap = .3;
    };
  },
  push(c, f) {
    return () => {
      const B = c.beasts, C = c.camera, d = H.dirOf(C), w = C.position, p = power('push'); sfx('swish'); sfx('boom', .5); if (c.kick !== undefined) c.kick = Math.max(c.kick, .3); f.shove ||= [];
      for (let i = 0; i < 46; i++) { const a = (Math.random() - .5) * 1.3, q = d.clone().applyAxisAngle(V3(0, 1, 0), a), v = 5 + Math.random() * 6, s = .5 + Math.random() * .6; c.dust?.add(w.x + q.x * s, w.y - .7 + Math.random() * .8, w.z + q.z * s, q.x * v, .3 + Math.random() * .8, q.z * v, { life: .7, size: .07, size1: .5, c: [.72, .74, .72], a: .16, drag: 3 }); if (i % 2) c.sparks?.add(w.x + q.x * s, w.y - .5 + Math.random() * .7, w.z + q.z * s, q.x * v * 1.3, .2, q.z * v * 1.3, { life: .4, size: .010, c: [.9, 2.6, 2.6], drag: 3 }); }
      if (!B) return; let n = 0; for (const b of B.L) { if (!H.seen(b)) continue; const v = B.mid(b).clone().sub(w), l = v.length(); if (l > 6.2 || (v.x * d.x + v.z * d.z) / Math.max(.1, Math.hypot(v.x, v.z)) < .55 || !H.clear(c, w, B.mid(b))) continue; n++; if (b.st === 'hide' || b.st === 'roam') B.wake(b); if (planted(b)) { hurt(c, B, b, B.F.power(false) * .35 * p); touch(c, b, 'storm', B.F.power(false)); continue; } const h = Math.hypot(v.x, v.z) || 1; f.shove.push({ b, x: v.x / h, z: v.z / h, v: (boss(b) ? 5 : 12) * p, t: 0 }); touch(c, b, 'storm', B.F.power(false)); } if (n) B.shots?.forEach(s => { if (!s.back && s.m && s.m.position.distanceTo(w) < 6) { s.v?.multiplyScalar(-1); } });
    };
  },
  rock(c, f) {
    if (!c.gems && !c.beasts) return nobody('There’s nothing in here that you could listen to.');
    return () => { const R = f.rock ||= { m: cloud(c) }; R.left = 20 * power('rock'); R.t = 0; R.n = 0; const n = listen(c, R); sfx('charge', .6); sfx('ring2', .4); toast(n ? 'You put your hand on the rock, and it becomes as clear as dirty glass.' : 'You listen, but there’s nothing worth digging for near here.', n ? 'good' : '', 3600); };
  },
  quiet(c, f) {
    const B = c.beasts, W = c.w; if (!B && !W) return null; if (f.quiet > 20) return nobody('You’re quiet already.');
    return () => { f.quiet = 30 * power('quiet'); if (W && !f.step) { f.step = W.onStep; W.onStep = null; } if (B) { B.quiet = T(c) + f.quiet; f.combo = B.hitAt; for (const b of B.L) if (!boss(b) && !planted(b) && ['come', 'circle', 'rise', 'rest'].includes(b.st) && b.p.distanceTo(c.w.pos) > 3.2) { b.st = 'roam'; b.t = 0; } } sfx('swish', .4); puff(c, [.5, .46, .7], 12); toast('You can’t hear your own steps any more.', 'good', 2600); };
  },
};
function puff(c, k, n) { const p = c.camera.position; for (let i = 0; i < n; i++) { const a = i / n * 6.283; c.dust?.add(p.x + Math.cos(a) * .7, p.y - 1.2, p.z + Math.sin(a) * .7, Math.cos(a) * .4, .7 + Math.random() * .5, Math.sin(a) * .4, { life: 1.1, size: .05, size1: .22, c: k, a: .16, drag: 1.4 }); } }
// In the round house: the sign glows, sparks in the colour of the element rise around you, and that is all there is to see
export const show = (k, c) => () => { const p = c.camera.position, e = col(k).map(v => v * 4 + .3), d = H.dirOf(c.camera); sfx('charge', .7); sfx('glint'); for (let i = 0; i < 60; i++) { const a = Math.random() * 6.283, r = .5 + Math.random() * .8; c.sparks?.add(p.x + d.x * .6 + Math.cos(a) * r, p.y - 1.3 + Math.random() * .8, p.z + d.z * .6 + Math.sin(a) * r, -Math.sin(a) * .5, .5 + Math.random() * .9, Math.cos(a) * .5, { life: 1.4 + Math.random() * .7, size: .012, c: e }); } };

export function tick2(dt, c, f) {
  const B = c.beasts, C = c.camera, t = T(c);
  if (f.arcs) for (const a of f.arcs) a.tick(dt, C); if (f.zap > 0) { f.zap -= dt; const L = H.lightOf(c, 1); if (L) { L.position.copy(f.arcs[0].b).lerp(C.position, .4); L.color.setHex(0x9ff4ff); L.intensity = f.zap > 0 ? 26 * Math.random() * f.zap / .3 : 0; } }
  if (f.shove?.length) { for (const s of f.shove) { const b = s.b, k = 1 - s.t / .42; s.t += dt; if (b.gone || b.hp <= 0) { s.end = 1; continue; } if (!['wind', 'rest', 'dazed'].includes(b.st) || b.st === 'wind') { b.st = 'rest'; b.t = 0; b.restT = 1.5; } const ok = B.go(b, s.x, s.z, s.v * Math.max(.1, k), dt); if (!ok && k > .25) { s.end = 1; if (!boss(b)) { b.st = 'rest'; b.t = 0; b.restT = 2.6; } sfx('thud'); sfx('rubble', .5); const m = B.mid(b); for (let i = 0; i < 16; i++) c.dust?.add(m.x, m.y, m.z, (Math.random() - .5) * 2, Math.random() * 1.2, (Math.random() - .5) * 2, { life: .9, size: .06, size1: .3, c: [.5, .44, .36], a: .3, drag: 2 }); if (c.kick !== undefined) c.kick = Math.max(c.kick, .25); hurt(c, B, b, B.F.power(false) * .7); } else if (s.t > .42) s.end = 1; } f.shove = f.shove.filter(s => !s.end); }
  if (f.rock?.left > 0) { const R = f.rock; R.left -= dt; R.t += dt; if ((R.n -= dt) <= 0) { R.n = .3; listen(c, R); } dot().opacity = .85 * smooth(0, .6, R.t) * smooth(0, 1.5, R.left) * (.88 + .12 * Math.sin(R.t * 5)); R.m.visible = R.left > 0; if (R.left <= 0) toast('The rock is only rock again.', '', 2200); }
  if (f.quiet > 0) { f.quiet -= dt; const W = c.w, hit = B && B.hitAt !== f.combo; if (f.quiet <= 0 || hit) { f.quiet = 0; if (B) B.quiet = 0; if (f.step) { W.onStep = f.step; f.step = null; } toast(hit ? 'That was loud. They’ve all heard you now.' : 'You can hear your steps again.', '', 2400); } }
  if (B) for (const b of B.L) if (b.cold > t && !b.gone && b.hp > 0 && Math.random() < dt * 9) { const m = B.mid(b); c.sparks?.add(m.x + (Math.random() - .5) * .7, m.y + (Math.random() - .5) * .7, m.z + (Math.random() - .5) * .7, 0, -.25, 0, { life: .8, size: .010, c: [1.2, 2.6, 3.8] }); }
}
// what is running at the moment, for the display
export function running(c, f) { const L = [], F = c?.beasts?.F, t = T(c || {}); if (F?.skin > 0 && F.skinT > t) L.push(`${SP.skin.n}, ${F.skin} ${F.skin > 1 ? 'blows' : 'blow'}`); if (f?.rock?.left > 0) L.push(`${SP.rock.n}, ${Math.ceil(f.rock.left / 5) * 5} s`); if (f?.quiet > 0) L.push(`${SP.quiet.n}, ${Math.ceil(f.quiet / 5) * 5} s`); return L; }
void clamp; void lerp;
