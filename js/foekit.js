// What the newer creatures in the dungeons are built from, and the head that all of them share. Each one is a line in FOES: what it looks like (body), what it can do (mv), and how it behaves in company (role).
// The bodies are in foes1.js and so on, the large ones in lords1.js and so on. The blows themselves run through moves.js like everybody else's.
import { kit9 } from './tins.js';
import { THREE, V3, PI, TAU, clamp, lerp, smooth, damp, uTime } from './core.js';
import { light } from './tex.js';
import { Builder, MATS, defMat } from './world.js';
import { star } from './beastkit.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';
import { FOE, HPK, HITK, harm9 } from './beasts.js';
import * as Mv from './moves.js'; import * as Cl from './clash.js';

export const FOES = {}; const ang = a => Math.atan2(Math.sin(a), Math.cos(a)), CALM = ['stand', 'roam', 'dead', 'chest', 'hide', 'sit'], rnd = Math.random;
// k: its name in the code. o: { n, hp, hit, r, s, sp, keep, far, role, wake, see, big, fly, eye, mat, mv, body, tick, hit, ... }
export function foe(k, o) { if (!o.big) for (const M of Object.values(o.mv || {})) if (M.r && M.reach && !M.cont && (!M.sh || M.sh === 'front' || M.sh === 'around')) { const R = M.reach + (M.sh === 'around' ? 0 : (M.run || 0) * (M.len || .28) * .85) + .08; if (R < M.r[1]) M.r = [Math.min(M.r[0], R - .6), R]; } /* nobody strikes at something that they can't reach anyway */ FOES[k] = { sp: 1.8, keep: 1.9, wake: 3.4, see: 10, s: 1, mat: 'iron', role: 'rush', ...o }; FOE[k] = { n: o.n, hp: o.hp, hit: o.hit, r: o.r }; Mv.MV[k] = o.mv; if (o.big && !Mv.BOSSES.includes(k)) Mv.BOSSES.push(k); }

// ---------- bodies ----------
export const own = f => { const g = new THREE.Group(), b = new Builder(); f(b); b.build(g); g.traverse(o => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); return g; };
const KIT = {}; export const part = (key, f) => { const p = KIT[key] ||= own(f); return p.clone(); };
export const E = (o, x = 0, y = 0, z = 0) => o.rotation.set(x, y, z);
const GM = {}; // light that comes out of something. f: it flickers
export const glowM = (r, g, b, f = 1) => GM[[r, g, b, f]] ||= (() => { const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(r, g, b) }); if (f) { m.onBeforeCompile = s => { s.uniforms.uTime = uTime; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uTime;').replace('#include <map_fragment>', 'diffuseColor.rgb*=.82+.18*sin(uTime*7.)*sin(uTime*3.1);'); }; m.customProgramCacheKey = () => 'huskeye'; } return m; })();
const HZ = {}; export const haze = (r, g, b, s = .5) => { const m = HZ[[r, g, b]] ||= (() => { const q = star().clone(); q.color.setRGB(r * .06, g * .06, b * .06); q.depthTest = true; return q; })(), o = new THREE.Sprite(m); o.scale.setScalar(s); return o; };
export class Body {
  constructor(s = 1) { this.g = new THREE.Group(); this.g.scale.setScalar(s); this.J = {}; this.P = []; this.gl = new THREE.Sprite(star()); this.gl.scale.setScalar(0); this.g.add(this.gl); }
  // a joint. proto: what hangs on it, and what falls off as one piece in the end
  j(n, par, x = 0, y = 0, z = 0, proto, rx = 0, ry = 0, rz = 0) { const j = this.J[n] = new THREE.Group(); j.position.set(x, y, z); j.rotation.set(rx, ry, rz); (par || this.g).add(j); if (proto) { j.add(proto); j.shape = proto; this.P.push(n); } return j; }
  eyes(par, L, m, r = .02, k) { const e = new THREE.Group(); for (const [x, y, z] of L) { const q = new THREE.Mesh(k || (this.eg ||= new THREE.SphereGeometry(1, 12, 9)), m); q.position.set(x, y, z); q.scale.setScalar(r); e.add(q); } par.add(e); return this.ey = e; }
  pose() { }
}
// Two bones that reach for a point, given in the space the first one stands in. Both hang along -y. bend: which way the joint goes, a direction
const vA = V3(), vB = V3(), vC = V3(), vN = V3(), qA = new THREE.Quaternion(), mA = new THREE.Matrix4(), DOWN = V3(0, -1, 0);
export function ik(J1, J2, l1, l2, x, y, z, bend) {
  vA.set(x, y, z).sub(J1.position); let d = vA.length(); const far = (l1 + l2) * .999; if (d > far) { vA.multiplyScalar(far / d); d = far; } d = Math.max(d, Math.abs(l1 - l2) + .001); const a = Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), k = Math.acos(clamp((l1 * l1 + l2 * l2 - d * d) / (2 * l1 * l2), -1, 1));
  vB.copy(vA).multiplyScalar(1 / d); vN.copy(bend).addScaledVector(vB, -bend.dot(vB)); if (vN.lengthSq() < 1e-6) vN.set(0, 0, 1); vN.normalize(); vC.copy(vB).multiplyScalar(Math.cos(a)).addScaledVector(vN, Math.sin(a)).normalize(); /* where the upper one points */
  const Y = vC.clone().negate(), Z = vN.clone().addScaledVector(vC, -vN.dot(vC)).normalize(), X = V3().crossVectors(Y, Z); J1.quaternion.setFromRotationMatrix(mA.makeBasis(X, Y, Z)); J2.rotation.set(PI - k, 0, 0);
}
// A row of pieces that follows its head about. All of it in the world, handed back in the space of the body
export class Trail {
  constructor(n, gap) { this.n = n; this.gap = gap; this.L = []; }
  tick(x, y, z, yaw = 0) { const L = this.L; if (!L.length) { let a = yaw + PI, X = x, Z = z; for (let i = 0; i <= this.n; i++) { L.push(V3(X, y, Z)); X += Math.sin(a) * this.gap; Z += Math.cos(a) * this.gap; a += i > 2 ? .34 : .05; } } L[0].set(x, y, z); for (let i = 1; i <= this.n; i++) { const a = L[i - 1], b = L[i], dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, d = Math.hypot(dx, dy, dz) || 1e-4; if (d > this.gap || d < this.gap * .5) { const k = this.gap / d; b.set(a.x + dx * k, a.y + dy * k, a.z + dz * k); } } return L; }
}
export const inBody = (v, b, out = V3()) => { const s = b.v.g.scale.x || 1, c = Math.cos(-b.yaw), n = Math.sin(-b.yaw), x = v.x - b.p.x, y = v.y - b.p.y, z = v.z - b.p.z; return out.set((x * c + z * n) / s, y / s, (z * c - x * n) / s); };
// Something you can look into, which never keeps quite still. The speed of the waves must not depend on uS: the phase is the time since the game began, and a small change would throw every wave about. c: in its depth. rim: along its edge. a: how much of it you see through. w: how much it wobbles
export function jelly(o = {}) {
  const U = { uW: { value: o.w ?? .05 }, uS: { value: 0 }, uA: { value: o.a ?? .5 }, uR: { value: new THREE.Color(...(o.rim || [.3, .7, .7])) }, uT: uTime, uH: { value: 0 } }, m = new THREE.MeshStandardMaterial({ color: new THREE.Color(...(o.c || [.1, .3, .3])), roughness: o.ro ?? .08, metalness: 0, transparent: true, envMapIntensity: 1.2 }), f = (o.f || 2.6).toFixed(2); m.userData.U = U;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, U); s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nuniform float uW,uT,uS;vec3 wv(vec3 q,out vec3 g){float t=uT*1.15;vec3 a=vec3(1.,.7,.4)*${f},b=vec3(-.5,1.1,.8)*${f}*1.3,c=vec3(.3,-.6,1.2)*${f}*1.9;float x=dot(a,q)+t,y=dot(b,q)-t*1.3,z=dot(c,q)+t*1.9;g=a*cos(x)+b*cos(y)*.6+c*cos(z)*.3;return vec3(sin(x)+sin(y)*.6+sin(z)*.3);}`).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n vec3 wg;float wk=uW*(1.+uS*.5);float wd=wv(position,wg).x*wk;objectNormal=normalize(objectNormal-wk*(wg-objectNormal*dot(wg,objectNormal)));').replace('#include <begin_vertex>', '#include <begin_vertex>\n transformed+=normal*wd;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uA,uH;uniform vec3 uR;').replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat fz=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.2);diffuseColor.a=mix(uA,.97,fz);totalEmissiveRadiance+=uR*fz*.55+vec3(1.,.8,.6)*uH*.5;');
  }; m.customProgramCacheKey = () => 'jelly' + f; return m;
}
// Cloth, straw and so on, where nobody has made it yet
export const need = (n, f, T) => { if (!MATS[n]) defMat(n, f(), T); return n; };

// ---------- pieces that lie about afterwards ----------
const BB = new THREE.Box3(), BC = V3(), BS = V3(), AXS = [V3(1, 0, 0), V3(0, 1, 0), V3(0, 0, 1)];
export function scatter(v, d, scene, out = [], k = 1) {
  v.g.updateMatrixWorld(true); const q = new THREE.Quaternion(), s = V3(); for (const n of v.P) {
    const c = v.J[n]?.shape; if (!c || !c.visible) continue; const w = new THREE.Group(); c.matrixWorld.decompose(w.position, q, s); w.quaternion.copy(q); w.scale.copy(s); if (!c.userData.bb) { c.parent.remove(c); c.position.set(0, 0, 0); c.rotation.set(0, 0, 0); c.scale.set(1, 1, 1); c.updateMatrixWorld(true); BB.setFromObject(c); BB.getCenter(BC); BB.getSize(BS); } else c.parent.remove(c);
    const e = [BS.x, BS.y, BS.z], i = e.indexOf(Math.min(...e)); c.position.copy(BC).negate(); w.position.add(BC.clone().multiply(s).applyQuaternion(q)); w.add(c); scene.add(w); out.push({ o: w, ax: AXS[i], v: V3(d.x * k + (rnd() - .5) * 1.8, 1 + rnd() * 1.6, d.z * k + (rnd() - .5) * 1.8), w: V3((rnd() - .5) * 8, (rnd() - .5) * 5, (rnd() - .5) * 8), r: Math.max(.012, e[i] / 2 * s.x), n });
  } return out;
}
const LQ = new THREE.Quaternion(), LA = V3(), LT = V3(); export function lieDown(p, dt) { const o = p.o; p.lying = 1; LA.copy(p.ax).applyQuaternion(o.quaternion); LT.set(0, LA.y < 0 ? -1 : 1, 0); if (LA.dot(LT) > .995) return 1; LQ.setFromUnitVectors(LA, LT).multiply(o.quaternion); o.quaternion.slerp(LQ, Math.min(1, dt * 9)); p.w.multiplyScalar(.6); return 0; }

// ---------- blows of a kind that nobody had before ----------
const hurtIf = (B, b, M, c, at = b.p, R = M.reach, hit = M.hit || 1) => { const F = B.F, U = B.m.w.pos, h0 = F.hp; if (Math.hypot(U.x - at.x, U.z - at.z) < R && Math.abs(U.y - at.y) < (M.high || 1.6)) { F.hurt(b.hit * hit, at, M.push || (b.big ? 1.4 : 1)); return F.hp < h0; } return false; };
const aimed = (b, c) => { const A = b.mv?.aim9; return A ? [Math.atan2(A.x - b.p.x, A.z - b.p.z), Math.hypot(A.x - b.p.x, A.z - b.p.z)] : [c.T, c.D]; }; // where you are, or where you stood when you stepped aside
Object.assign(Mv.SHAPES, {
  // breath, spray, a scream: as long as it lasts, everybody in front of it
  cone(B, b, e, len, M, c, dt) { const m = B.m; if (e > .12 && e < .92) { const s = b.s || 1, y = b.p.y + (M.y ?? 1.1) * s, n = M.num || 3; for (let i = 0; i < n; i++) if (rnd() < dt * 60) { const a = b.yaw + (rnd() - .5) * (M.ang || .5) * 1.7, v = (M.reach || 4) * (1.4 + rnd() * .5); (M.fire ? m.sparks : m.dust).add(b.p.x + Math.sin(b.yaw) * b.r, y, b.p.z + Math.cos(b.yaw) * b.r, Math.sin(a) * v, (rnd() - .6) * 1.1, Math.cos(a) * v, M.fire ? { life: .6, size: .08, c: M.c || [7, 2.4, .5], drag: 1.2 } : { life: .7, size: .12, size1: .6, c: M.c || [.6, .7, .7], a: M.al ?? .35, drag: 1.6 }); } b.cnT = (b.cnT || 0) - dt; if (b.cnT <= 0 && c.D < M.reach && Math.abs(ang(c.T - b.yaw)) < (M.ang || .5) && c.sees) { b.cnT = .4; B.F.hurt(b.hit * (M.hit || .5), b.p, M.push || .5); M.on?.(B, b); } } b.hitDone = 1; if (M.turn) B.turn(b, c.T, M.turn, dt); },
  // up into the air, and down where you were a moment ago
  pounce(B, b, e, len, M, c, dt) { const at = b.mv?.at || (b.at0 || b.p); if (e < .8) { const k = Math.min(1, dt / Math.max(.02, (.8 - e) * len)); const x = lerp(b.p.x, at.x, k), z = lerp(b.p.z, at.z, k), y = B.m.floorY(x, b.p.y + .7, z); if (B.m.d(x, b.p.y + .6, z) < -.2 && Math.abs(y - b.p.y) < .6) { b.p.x = x; b.p.z = z; b.p.y = y; } } b.hop = (M.lift || 1.4) * Math.sin(clamp(e / .8) * PI); if (!b.hitDone && e >= .8) { b.hitDone = 1; b.hop = 0; sfx('boom2'); B.m.kick = Math.max(B.m.kick || 0, clamp(1.4 - c.D * .15, .1, 1.1)); puff(B, b.p, M.reach, M.c); hurtIf(B, b, M, c); if (M.ring) B.ring(b.p.x, b.p.y, b.p.z, b.hit * .6, { v: M.rv }); M.on?.(B, b); } },
  // rings that run over the floor. Jump, or step through them
  rings(B, b, e, len, M) { if (!b.hitDone && e > .3) { b.hitDone = 1; const n = (M.num || 1) + (M.more && (b.phase || 1) >= M.more ? 1 : 0); sfx(M.snd2 || 'boom2'); for (let i = 0; i < n; i++) B.ring(b.p.x, b.p.y, b.p.z, b.hit * (M.hit || .7), { ok: !i && M.a === 'step' && b.mv?.step, lim: M.a === 'back' ? M.reach || (M.max || 8) * .8 : 99, wait: i * (M.gap || .8), v: M.rv || 5.2, max: M.max || (M.a === 'back' && M.reach ? M.reach + .5 : 8) }); } },
  // something from above, or from below, wherever you happen to be
  rain(B, b, e, len, M) { if (!b.hitDone && e > .25) { b.hitDone = 1; B.root_((M.num || 5) + 2 * ((b.phase || 1) - 1), b.hit * (M.hit || .8)); M.on?.(B, b); } },
  // globs that leave something burning, or sticky, on the floor
  pools(B, b, e, len, M, c) { if (!b.hitDone && e > .25) { b.hitDone = 1; const n = (M.num || 3) + ((b.phase || 1) - 1), w = M.wide || .3, [T9, D9] = aimed(b, c); for (let i = 0; i < n; i++) B.gob(b, T9 + (i - (n >> 1)) * w * (b.side || 1), clamp(D9 * 1.05, 2, 8), b.hit * (M.hit || .6)); sfx('burst'); } },
  // a wall of something that runs straight on
  streak(B, b, e, len, M, c) { if (!b.hitDone && e > .3) { b.hitDone = 1; const n = (M.num || 1) + (M.more && (b.phase || 1) >= M.more ? 2 : 0); for (let i = 0; i < n; i++) B.streak(b, b.yaw + (i - (n - 1) / 2) * (M.wide || .5), M, b.hit * (M.hit || .9)); sfx(M.snd2 || 'boom2'); B.m.kick = Math.max(B.m.kick || 0, .5); } },
  // it gets hold of you, and lives off it
  grab(B, b, e, len, M, c, dt) { const m = B.m, F = B.F; if (b.held9) { b.held9 -= dt; const w = m.w, x = b.p.x + Math.sin(b.yaw) * (b.r + .55), z = b.p.z + Math.cos(b.yaw) * (b.r + .55); w.vel.set((x - w.pos.x) * 6, 0, (z - w.pos.z) * 6); m.kick = Math.max(m.kick || 0, .25); b.hp = Math.min(b.max, b.hp + b.max * .02 * dt); if (b.held9 <= 0) { b.held9 = 0; F.safe = 0; F.hurt(b.hit * (M.hit || 1.1), b.p, 2.2); b.t = len; } else b.t = Math.min(b.t, len * .7); return; } if (M.run && e < .6) { B.go(b, b.gy, b.gz, M.run * (b.fast || 1), dt); b.amt = 1; } if (!b.hitDone && e > .35 && c.D < M.reach && Math.abs(ang(c.T - b.yaw)) < (M.ang || .7) && c.sees) { b.hitDone = 1; if (F.dash || F.safe > m.t) return; const h0 = F.hp; F.hurt(b.hit * .35, b.p, 0); if (F.hp < h0) { b.held9 = M.hold || .9; sfx(M.snd2 || 'squelch'); } } },
  // calls somebody
  call(B, b, e, len, M) { if (!b.hitDone && e > .4) { b.hitDone = 1; b.D.spawn?.(B, b, M); } },
  // several blows in one go, each of them at its own time: at [.2, .5, .8]
  flurry(B, b, e, len, M, c, dt) { if (M.run && e < .9 && c.D > b.r + .8) { B.go(b, b.gy, b.gz, M.run * (b.fast || 1), dt); b.amt = 1; } const A = M.at || [.2, .5, .8]; b.fi = b.hitDone ? b.fi : 0; if (!b.hitDone) { b.hitDone = 1; b.fi = 0; } if (b.fi < A.length && e >= A[b.fi]) { b.fi++; sfx('swish'); B.turn(b, c.T, 3, .2); b.gy = Math.sin(b.yaw); b.gz = Math.cos(b.yaw); if (c.D < M.reach && Math.abs(ang(c.T - b.yaw)) < (M.ang || .9) && c.sees) B.F.hurt(b.hit * (M.hit || .6), b.p, .8); } },
});
Mv.SHAPES.stone = (B, b, e, len, M, c) => { if (!b.hitDone && e > .35) { b.hitDone = 1; const n = M.num || 1; const T9 = aimed(b, c)[0]; for (let i = 0; i < n; i++) B.roll(b, T9 + (i - (n - 1) / 2) * (M.wide || .4), b.hit * (M.hit || .9)); } };
// brought to its knees
export const knock = (B, b, t, msg) => Cl.knocked(B, b, t, msg);
// it ran into a wall on its way
export const crash = (B, b, dt, t, msg) => { const v = Math.hypot(b.p.x - (b.cx ?? b.p.x), b.p.z - (b.cz ?? b.p.z)) / Math.max(dt, .001); b.cx = b.p.x; b.cz = b.p.z; b.cn = b.ownT > .2 && b.ownT < (b.mv.M.len || .28) * .83 && v < (b.mv.M.run || 6) * .3 ? (b.cn || 0) + dt : 0; if (b.cn > .07) { b.cn = 0; b.hop = 0; sfx('boom2'); sfx('rubble'); puff(B, b.p, 1.6); knock(B, b, t, (B.toldC ||= {})[b.k] ? '' : msg); B.toldC[b.k] = 1; return true; } return false; };
// everything in the room slides towards it
export const pull = (B, b, v, dt) => { const w = B.m.w, dx = b.p.x - w.pos.x, dz = b.p.z - w.pos.z, d = Math.hypot(dx, dz) || 1; if (d > 1.2 && d < 11 && !B.F.dash) { w.vel.x += dx / d * v * dt * 9; w.vel.z += dz / d * v * dt * 9; } if (rnd() < dt * 40) { const a = rnd() * TAU, r = 2 + rnd() * 4; B.m.dust.add(b.p.x + Math.sin(a) * r, b.p.y + .1 + rnd() * .5, b.p.z + Math.cos(a) * r, -Math.sin(a) * r * 1.3, .1, -Math.cos(a) * r * 1.3, { life: .7, size: .06, size1: .1, c: b.D.dust || [.6, .55, .45], a: .5 }); } };
export const puff = (B, p, R = 2, c = [.4, .34, .28]) => { const m = B.m; for (let i = 0; i < 36; i++) { const a = i / 36 * TAU; m.dust.add(p.x + Math.cos(a) * R * .3, p.y + .1, p.z + Math.sin(a) * R * .3, Math.cos(a) * R * 2, .5, Math.sin(a) * R * 2, { life: .8, size: .16, size1: .8, c, a: .4, drag: 2.6 }); } };

// ---------- the head that all of them share. husks.js hands it to Host ----------
export const Brain = {
  hatch(k, p, o = {}) {
    const m = this.m, D = FOES[k], u = m.L.pow, s = D.s * (D.big ? 1 : 1 + (m.r() - .5) * .1) * (o.s || 1), b = { k, D, name: D.n, p: p.clone(), home: p.clone(), yaw: o.yaw ?? Math.floor(m.r() * 4) * PI / 2, st: D.hide ? 'hide' : 'roam', t: m.r() * 3, ph: 0, amt: 0, up: D.hide ? 0 : 1, sd: m.r() * 99, f: m.hall.deep, max: D.hp * Math.pow(HPK, u - 1) * (o.hp || 1), hit: D.hit * Math.pow(HITK, D.big ? u - 1 : harm9(u)) * (o.hit || 1), r: D.r * (o.s || 1), bw: (D.bw || 0) * (o.s || 1), side: m.r() < .5 ? 1 : -1, stones: [], iron: 1, s, big: D.big ? 1 : 0, brain: 'foe', phase: 1, cd: {}, wA: 0, sA: 0, dz: 0, rec: 0, dead: 0, fly: D.fly || 0, need: D.need || (D.big ? 2 : 1), wood: D.mat === 'wood' ? 1 : 0, flesh: D.mat === 'flesh' ? 1 : 0, sea: D.sea || 0, hide: D.say || '', thin: 1 }; b.hp = b.max; b.midY = D.mid ?? (b.fly || .9 * s); b.eyeY = D.eye ?? b.midY + .1;
    b.v = D.body({ s, sd: Math.floor(b.sd * 7) % 997, th: m.hall.th, b, m }); b.v.g.position.copy(b.p); b.v.g.rotation.y = b.yaw; m.scene.add(b.v.g); if (b.v.lamp) m.lampP?.push(b.v.lamp); D.born?.(this, b); this.foe(b, .016, { D: 99, T: b.yaw, sees: 0, q: V3(0, 0, 1), k: 1, P: m.camera.position }); return b;
  },
  // which blow comes next
  think(b, D, T) {
    const MV = Mv.MV[b.k], t = this.m.t, F = this.F, off = Math.abs(ang(T - b.yaw)), L = []; let W = 0; for (const id in MV) { const M = MV[id]; if (!M.r || M.ph && b.phase < M.ph || M.phx && b.phase > M.phx || D < M.r[0] || D > M.r[1] || b.cd[id] > t || M.if && !M.if(this, b)) continue; if (M.back && off < 1.9) continue; let w = (M.w ?? 2) * (id === b.lm ? b.ln >= 2 ? .02 : .35 : 1); if (off > 1.9 && !M.back && !M.all) w *= .25; if (M.drink) w *= F.drink > t ? 9 : .5; if (M.a !== 'hit' && !b.big && !(b.k in (this.seenK ||= {}))) w *= .5; L.push([id, w]); W += w; }
    if (!L.length) return null; let q = rnd() * W; for (const [id, w] of L) if ((q -= w) <= 0) return id; return L[0][0];
  },
  strikeOut(b, id, quick) { const M = Mv.MV[b.k][id], q0 = quick; (this.seenK ||= {})[b.k] = 1; Mv.begin(this, b, id, M); if (b.quick) quick = (quick || 1) / b.quick; if (quick) b.tell0 *= quick, b.tell1 = b.tell0 + (b.tell1 - b.tell0) * Math.max(.8, quick); b.feint = M.fe && b.phase >= (M.fep || 2) && rnd() < M.fe ? 1 : 0; if (M.cd) b.cd[id] = this.m.t + M.cd; if (M.sh === 'pounce' || M.aim) { const w = this.m.w, l = M.lead ?? .25; b.mv.at = V3(w.pos.x + w.vel.x * l, w.pos.y, w.pos.z + w.vel.z * l); if (M.maxd) { const d = b.mv.at.clone().sub(b.p); d.y = 0; if (d.length() > M.maxd) b.mv.at.copy(b.p).add(d.setLength(M.maxd)); } b.at0 = b.mv.at; } Cl.begun(this, b, M, q0); M.start?.(this, b); },
  foe(b, dt, c) {
    this.src = b; const m = this.m, F = this.F, D0 = b.D, { D, T, sees, q, k, P } = c, big = b.big, rate = (1 + .045 * (m.L.pow - 1)) * (b.fast || 1) * (b.quick || 1) * (b.rush > m.t ? 1.35 : 1), own = b.st === 'own', st = own ? b.own : b.st; let up = 1; if (b.hunt) b.hunt = Math.max(0, b.hunt - dt);
    if (!own) {
      if (st === 'sit') { b.amt = damp(b.amt, 0, 5, dt); up = 0; }
      else if (st === 'hide') { up = 0; b.amt = 0; if (sees && D < D0.wake * (big ? 1 : k) && (D0.blind || this.see(b, P, 14))) { if (D0.surprise) D0.surprise(this, b, c); else this.wake(b); } }
      else if (st === 'stand' || st === 'roam') { if (st === 'stand') { b.amt = damp(b.amt, 0, 6, dt); if (b.zz9) up = D0.nap ?? .25; } else if (b.hunt > 0) { if (!this.chase(b, dt, T, D, 1.9)) b.amt = damp(b.amt, 0, 6, dt); } else if (this.patrol && !D0.stay) this.patrol(b, dt); else b.amt = damp(b.amt, 0, 6, dt); if (sees && !b.amb9 && D < (big ? 11 : b.zz9 ? Cl.ear(m) : (st === 'stand' ? D0.wake * 1.2 : D0.see * .8) * k * (b.dul9 || 1)) && this.see(b, P, 14) && (big || D < Cl.ear(m) || Math.abs(ang(T - b.yaw)) < 1.6)) this.wake(b); }
      else if (st === 'rise') { this.turn(b, T, 5, dt); if (b.t > (D0.rise || (big ? 1.7 : .55))) { b.st = 'circle'; b.t = 0; b.wait = .2 + rnd() * .5; } }
      else if (st === 'circle') { if (!(b.run9 && this.mind9?.(b, dt, D))) this.around9(b, dt, c, rate); }
      else if (st === 'rest') { b.amt = damp(b.amt, 0, 8, dt); this.turn(b, T, D0.rt ?? (big ? .9 : 1.6), dt); if (b.t > b.restT) { b.st = 'circle'; b.t = 0; b.wait = (big ? .15 : .45) + rnd() * (big ? .55 / b.phase : .9); if (rnd() < .5) b.side *= -1; } }
      else if (st === 'dazed') { b.amt = damp(b.amt, 0, 8, dt); this.stars(b, D0.starY || b.midY + .7 * b.s); if (b.t > b.dzT) { b.st = 'circle'; b.t = 0; b.wait = .3; b.v.gl.scale.setScalar(0); } }
      else if (st === 'dead') { b.dead = clamp(b.t / (D0.dieT || 1)); }
      if (st !== 'dead' && big) while (D0.ph && b.phase <= D0.ph.length && b.hp < b.max * D0.ph[b.phase - 1] && b.hp > 0) this.stage(b);
    }
    D0.tick?.(this, b, dt, c, st); if (b.gone) return; if (st !== 'dead' && st !== 'stand' && st !== 'hide' && !D0.still && !own) this.apart(b, dt); if (b.hop && !own) b.hop = Math.max(0, b.hop - dt * 6);
    const w = own && st === 'wind' ? 1 : 0, s = own && st === 'snap' ? 1 : 0; b.up = damp(b.up, up, D0.upK || (big ? 2.4 : 6), dt); b.wA = damp(b.wA, w, w ? D0.wK || 9 : s ? 30 : 9, dt); b.sA = damp(b.sA, s, s ? D0.sK || 26 : 6, dt); b.rec = damp(b.rec, st === 'rest' ? 1 : 0, 7, dt); b.dz = damp(b.dz, st === 'dazed' ? 1 : 0, 6, dt); if (own) b.amt = b.mv?.M.run ? b.amt : damp(b.amt, 0, 6, dt);
    if (b.mv) b.pm = b.mv.M.ps || b.mv.id; const O = this.po ||= {}; O.t = m.t + b.sd; O.dt = dt; O.ph = b.ph; O.amt = b.amt; O.up = b.up; O.mv = b.pm || ''; O.w = b.wA; O.s = b.sA; O.wk = own && st === 'wind' ? clamp(b.ownT / (b.tell1 || 1)) : 0; O.sk = own && st === 'snap' ? clamp(b.ownT / (b.mv?.M.len || .28)) : 0; O.rec = b.rec; O.dz = b.dz; O.dead = b.dead; O.dT = st === 'dead' ? b.t : 0; O.D = D; O.look = clamp(ang(T - b.yaw), -1.1, 1.1) * (b.up > .6 && !CALM.includes(st) ? 1 : 0); O.st = st; O.phase = b.phase; O.b = b; O.P = P; O.y0 = b.hop || 0; b.v.pose(O);
    if (st === 'dead' && b.t > (D0.goneT || 26)) { b.gone = 1; m.scene.remove(b.v.g); }
  },
  // between two blows
  around9(b, dt, c, rate) {
    const m = this.m, D0 = b.D, { D, T, sees, q, P } = c, big = b.big, seen = sees && this.see(b, P, 16); if (D0.mind?.(this, b, dt, c, rate, seen)) return; this.turn(b, T, D0.tk || (big ? 3.2 : 4.8), dt); const shoot = D0.role === 'shoot' || D0.role === 'help', R = Cl.spread(this, b, shoot ? D0.far || 6 : D0.keep), sp = D0.sp * rate * (1 + .09 * (b.phase - 1)) * (b.spT > this.m.t ? b.spK : 1), u = q.clone().normalize(); let ok = true;
    if (!sees || !seen || D > R + 1.6) ok = this.chase(b, dt, T, D, sp * (big ? 1.45 : 1.3)); else { const e = (D - R) * 1.4, f = clamp(e, shoot ? -1.7 : -1.1, 1.6); ok = this.go(b, u.x * f + u.z * b.side * .75, u.z * f - u.x * b.side * .75, sp, dt); }
    if (!ok) { b.side *= -1; b.sdT = m.t + 1.1; b.amt = damp(b.amt, 0, 8, dt); } if (rnd() < dt * .35) b.side *= -1; b.ftc9 = (b.ftc9 || 0) + dt * b.amt * 2.2; if (b.ftc9 > 1 && D0.foot) { b.ftc9 = 0; sfx(D0.foot, big ? .5 : .16); if (big) m.kick = Math.max(m.kick || 0, clamp(.5 - D * .06, 0, .4)); }
    if (b.t > b.wait && seen && Cl.may(this, b)) { const id = this.think(b, D, T); if (id) this.strikeOut(b, id, Cl.quick9(b)); else if (b.t > b.wait + 1.4 && !shoot) b.wait = b.t + .3; }
  },
  // a third gone, and another third
  stage(b) { const m = this.m; b.phase++; b.half = 1; b.st = 'rest'; b.t = 0; b.restT = b.D.stT || 1.3; b.stun = 0; b.bal = 0; b.op9 = b.kb = b.hold9 = null; b.mv = null; Mv.unfloor(this, b); b.v.gl.scale.setScalar(0); sfx('rumble'); sfx('boom2'); m.kick = 1; b.dimT = m.t + b.restT; if (b.phase === 2) this.o.onHalf?.(b); b.D.stage?.(this, b, b.phase); },
  // it is over
  fell(b) {
    const m = this.m, D0 = b.D, p = this.mid(b); if (D0.last && !b.last && D0.last(this, b)) { b.last = 1; return; } this.reap9(b); b.hp = 0; b.st = 'dead'; b.t = 0; b.mv = null; b.held9 = 0; Mv.unfloor(this, b); b.v.gl.scale.setScalar(0); if (this.F.foe === b) this.F.foe = null; if (this.F.lock === b && !b.big) this.F.lock = null; const P = m.w.pos, d = V3(b.p.x - P.x, 0, b.p.z - P.z).normalize(); this.spark(p, big9(b) ? 60 : 26, D0.c || [4, 3, 1.4], 5); sfx(D0.dieS || (b.flesh ? 'squelch' : b.wood ? 'crack' : 'boom2')); if (b.v.lamp) { const i = m.lampP?.indexOf(b.v.lamp); if (i >= 0) m.lampP.splice(i, 1); }
    if (D0.die) D0.die(this, b, d); else { this.junk.push({ t: 0, y: b.p.y, L: scatter(b.v, d, m.scene) }); b.v.g.visible = false; b.hid = 1; for (let i = 0; i < 3; i++) setTimeout(() => sfx(b.wood ? 'knock' : 'shell', .6), 120 + i * 130); }
    for (let i = 0; i < 12; i++) m.dust.add(p.x, p.y - .3 + rnd() * .7, p.z, rnd() - .5, .5 + rnd(), rnd() - .5, { life: 1.5, size: .16, size1: .8, c: D0.dust || [.4, .36, .3], a: .3, drag: 2 });
    if (big9(b)) { for (const s of this.L) if (s !== b && s.of === b && s.st !== 'dead') this.kill(s); for (const w of this.waves) m.scene.remove(w.g); this.waves = []; for (const s of this.strk || []) m.scene.remove(s.g); this.strk = []; for (let i = 0; i < 6; i++) setTimeout(() => { if (m.D !== null) sfx('rubble'); }, 300 * i); m.kick = 1.6; }
    if (b.key && !b.fell) this.dropKey(b); m.guards?.won(b.big); this.o.onBeast?.(b.k, 'kill', b); kit9.fell?.(b.k, b); this.o.onSlain?.(b, p);
  },
  // a row of splinters, sparks or water that runs over the floor
  streak(b, a, M, hit) { const m = this.m, C = new THREE.Color(...(M.c || [3, 2.2, 1])), g = new THREE.Mesh(this.sg ||= new THREE.PlaneGeometry(1, 1).translate(0, .5, 0), new THREE.MeshBasicMaterial({ map: this.sT ||= star().map, color: C, transparent: true, opacity: .8, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })), w = M.wd || 1.1; g.scale.set(w * 2.2, .9, 1); g.rotation.y = a; const x = b.p.x + Math.sin(a) * (b.r + .4), z = b.p.z + Math.cos(a) * (b.r + .4); g.position.set(x, b.p.y - .3, z); m.scene.add(g); (this.strk ||= []).push({ g, a, x, y: b.p.y, z, v: M.v || 9, t: 0, hit, w, by: b, c: M.dc || [.42, .38, .3], far: M.far || 12 }); },
  extra(dt) {
    const m = this.m, w = m.w; if (!this.strk?.length) return; this.strk = this.strk.filter(s => { s.t += dt; const d = s.v * dt; s.x += Math.sin(s.a) * d; s.z += Math.cos(s.a) * d; s.far -= d; s.g.position.x = s.x; s.g.position.z = s.z; s.g.material.opacity = .8 * clamp(s.far / 2); for (let i = 0; i < 3; i++) { const u = (rnd() - .5) * s.w; m.dust.add(s.x + Math.cos(s.a) * u, s.y + .1, s.z - Math.sin(s.a) * u, 0, 1.6 + rnd() * 1.4, 0, { life: .55, size: .08, size1: .3, c: s.c, a: .5, grav: 4 }); } const dx = w.pos.x - s.x, dz = w.pos.z - s.z, f = dx * Math.sin(s.a) + dz * Math.cos(s.a), r = dx * Math.cos(s.a) - dz * Math.sin(s.a); if (!s.done && Math.abs(f) < .45 && Math.abs(r) < s.w * .5 + .2 && Math.abs(w.pos.y - s.y) < .5) { s.done = 1; this.F.hurt(s.hit, V3(s.x - Math.sin(s.a), s.y, s.z - Math.cos(s.a)), 1.2, s.by); } if (s.far <= 0 || m.d(s.x, s.y + .4, s.z) > -.1) { m.scene.remove(s.g); s.g.material.dispose(); return false; } return true; });
  },
};
const big9 = b => b.big;
void toast; void smooth; void DOWN; void qA; void light;
