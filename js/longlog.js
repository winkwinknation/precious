// A trunk that comes home in one piece: a stream carries it down to the river, or the horses pull it out to the gate. Big tables are made of trunks like that (joins2.js, 'also').
import { THREE, V3, clamp, lerp, smooth } from './core.js';
import { WOOD } from './timber.js';
import { HALF } from './brook.js';
import { fade } from './ui.js';
import { sfx } from './audio.js';

const Z = V3(0, 0, 1), MIN = 3; // logs that have to be in it
export const ends = L => { const m = L.marks[L.marks.length - 1].p; return [L.C.g.localToWorld(V3(0, L.C.y1, 0)), m]; };
const whole = L => !!L && !L.B && !L.done && !L.got && !!L.marks?.length && L.n >= MIN && !!L.C?.g && !L.C.split && !L.C.shat && !WOOD[L.T.k]?.nog && !L.marks.some(m => m.hp < 1);
// Is the water close enough to roll it in?
const bank = (F, L) => { const B = F.map.B; if (!B) return 1e9; const [a, b] = ends(L); let d = 1e9; for (let i = 0; i <= 4; i++) d = Math.min(d, B.at(lerp(a.x, b.x, i / 4), lerp(a.z, b.z, i / 4))[0] - HALF); return d; }, wet = (F, L) => bank(F, L) < (F.o.long.far?.() ? 20 : 9);
export function ask(F) {
  const L = F.fell.at?.L, o = F.o.long; if (!o || !whole(L) || !o.use()) return null; const w = wet(F, L); if (!w && !o.horses(L.n)) return null; const full = o.full();
  return { t: w ? 'Roll the whole trunk into the stream' : (o.who?.() ? 'Let the stag take the whole trunk' : 'Let the horses take the whole trunk'), go: () => { if (full) return o.say(full); !w ? pull(F, L) : bank(F, L) < 2.6 ? float(F, L) : roll(F, L); } };
}
function off(F, L) { L.done = 1; F.fell.lying = F.fell.lying.filter(q => q !== L); for (const b of L.box || []) b.off = 1; for (const m of L.marks) { m.cut = 1; m.e.visible = false; } if (L.C.wood) L.C.wood.visible = false; if (L.C.leaf) { F.leafFall?.(L.T, 26, L.C); L.C.leaf.visible = false; } for (const q of [L.C.cw, L.C.cl]) if (q?.g) q.g.visible = false; }
async function pull(F, L) { F.menu = 1; await fade(true); sfx('rope'); setTimeout(() => sfx('clank'), 350); setTimeout(() => sfx('creak'), 800); off(F, L); F.fell.clear(L.C); L.C = null; F.o.long.got(L, 0); setTimeout(async () => { await fade(false); F.menu = 0; }, 1500); }
// From further away it goes over poles, bit by bit, and there may be trees in between: so you only see the end of it
async function roll(F, L) { F.menu = 1; await fade(true); sfx('creak'); setTimeout(() => sfx('knock'), 380); setTimeout(() => sfx('creak'), 760); setTimeout(() => sfx('plunge'), 1350); float(F, L, 1); setTimeout(async () => { await fade(false); F.menu = 0; }, 1500); }
export function float(F, L, far) {
  const [a, b] = ends(L), P = F.map.B.P, m = a.clone().lerp(b, .5), W = new THREE.Group(), d = b.clone().sub(a), len = d.length(); W.position.copy(m); W.quaternion.setFromUnitVectors(Z, d.normalize()); F.scene.add(W); W.updateMatrixWorld(true); off(F, L); W.attach(L.C.piv);
  const S = [0]; for (let i = 1; i < P.length; i++) S.push(S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1])); let n = 0, best = 1e9; P.forEach((p, i) => { const e = Math.hypot(p[0] - m.x, p[1] - m.z); if (e < best) { best = e; n = i; } });
  (F.long ||= []).push({ L, W, S, P, len, r: L.T.r, s: S[n], v: 0, t: 0, p0: W.position.clone(), q0: W.quaternion.clone(), flip: 0 }); if (far) { const q = F.long[F.long.length - 1]; q.t = ROLL; q.in = 1; q.s = Math.min(q.s, S[S.length - 1] - len); } else { sfx('rope'); sfx('creak'); } F.o.long.got(L, far ? 2 : 1);
}
const at = (q, s, o) => { const S = q.S, P = q.P; s = clamp(s, 0, S[S.length - 1] - .001); let i = 0; while (i < S.length - 2 && S[i + 1] < s) i++; const k = (s - S[i]) / Math.max(.001, S[i + 1] - S[i]); return o.set(lerp(P[i][0], P[i + 1][0], k), lerp(P[i][2], P[i + 1][2], k), lerp(P[i][1], P[i + 1][1], k)); };
const A = V3(), B = V3(), D = V3(), Q = new THREE.Quaternion(), R = new THREE.Quaternion(), ROLL = 1.7;
export function tick(F, dt) {
  if (!F.long?.length) return; F.long = F.long.filter(q => {
    q.t += dt; const h = q.len / 2; if (q.t > ROLL) { q.v = Math.min(2.6, q.v + dt * 1.1); q.s += q.v * dt; }
    at(q, q.s - h, A); at(q, q.s + h, B); const bob = Math.sin(q.t * 2.1) * .025; A.y += bob; B.y -= bob;
    /* it scrapes over the stepping stones */ let la = 0, lb = 0; const ex = B.x - A.x, ez = B.z - A.z, e2 = ex * ex + ez * ez || 1; for (const [x, z, y] of F.map.steps || []) { const u = ((x - A.x) * ex + (z - A.z) * ez) / e2; if (u < -.12 || u > 1.12) continue; const v = clamp(u), n = Math.hypot(x - A.x - ex * v, z - A.z - ez * v); if (n > .5 + q.r) continue; const up = y + q.r * 1.25 - lerp(A.y, B.y, v); if (up > 0) { la = Math.max(la, up * (1.25 - v)); lb = Math.max(lb, up * (.25 + v)); } } q.la = lerp(q.la || 0, la, 1 - Math.exp(-7 * dt)); q.lb = lerp(q.lb || 0, lb, 1 - Math.exp(-7 * dt)); if (la + lb > .1 && !q.sc) { q.sc = 1; sfx('creak', .5); } else if (la + lb < .01) q.sc = 0; A.y += q.la; B.y += q.lb; D.copy(B).sub(A).normalize(); if (!q.flip) { /* the end that is closer goes first */ q.flip = V3(0, 0, 1).applyQuaternion(q.q0).dot(D) < 0 ? -1 : 1; } Q.setFromUnitVectors(Z, D.multiplyScalar(q.flip)); A.lerp(B, .5); A.y += .05 - q.r * .30; R.setFromAxisAngle(Z, Math.sin(q.t * .7) * .25); Q.multiply(R);
    if (q.t < ROLL) { const k = smooth(0, 1, q.t / ROLL), e = k * k; q.W.position.lerpVectors(q.p0, A, e); q.W.position.y = Math.max(q.W.position.y, lerp(F.H(q.W.position.x, q.W.position.z) + q.r, A.y, smooth(.75, 1, k))); q.W.quaternion.slerpQuaternions(q.q0, Q, e); R.setFromAxisAngle(Z, e * q.p0.distanceTo(A) / Math.max(.1, q.r) * .9 * (1 - smooth(.7, 1, k))); q.W.quaternion.multiply(R); }
    else { q.W.position.copy(A); q.W.quaternion.copy(Q); if (!q.in) { q.in = 1; sfx('plunge'); F.shake = .15; for (let i = 0; i < 46; i++) { const u = (Math.random() - .5) * q.len, x = A.x + D.x * u, z = A.z + D.z * u; F.dust.add(x, A.y + .15, z, (Math.random() - .5) * 2.6, 1.6 + Math.random() * 2.2, (Math.random() - .5) * 2.6, { life: .9, size: .03 + Math.random() * .05, c: [.55, .62, .66], a: .8, grav: 7 }); } } }
    if (q.s - h < q.S[q.S.length - 1] - 1 && q.t < 60) return true; q.W.traverse(o => { if (o.isMesh && !o.geometry.userData.keep) o.geometry.dispose(); }); F.scene.remove(q.W); return false;
  });
}
