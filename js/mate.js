// Whoever takes the other end of the long saw: the woodcutter that you have hired, or the golem that does the job. They come into the forest with you, walk in your footsteps, and when you start to saw they go round to the far handle.
// The walking is the same as that of the golems at your side (guards.js). Where the saw is at the moment comes from treework.js (saw).
import { V3, PI, clamp, lerp, damp } from './core.js';
import { S, onChange } from './state.js';
import * as Crew from './staff.js';
import * as Kit from './treekit.js';
import { Guard } from './guards.js';
import { golem } from './golemkit.js';
import { Person } from './people.js';
import { reach } from './smith.js';

let G = null, M = null; export const bind = g => { G = g; };
// Who it could be, and whether you want them to come
export const who = () => { const p = Crew.at('forest'); return p && !p.kid && Crew.here(p) && (!p.gm || p.mana > 1) ? p : null; };
const nameOf = p => p.gm ? p.nm : Crew.WHO[p.id]?.n || 'Your woodcutter', wants = () => !!S.fo?.mate && !!who() && !!Kit.tools().longsaw;
Kit.mate.of = () => { const p = who(); return p && { n: nameOf(p), on: !!S.fo?.mate, set: v => { S.fo.mate = v ? 1 : 0; place(G?.cur, G?.mode); } }; };

const SIT = .10, A = V3(), B = V3(), H = V3(), EL = { R: V3(-.72, -.62, -.25), L: V3(.72, -.62, -.25) };
class Mate extends Guard {
  lives() { return 1; }
  body(p) { return p.gm ? golem(p) : new Person(Crew.lookSpec(p.id), this.m.scene); }
  constructor(m, mode, p, i) { super(m, mode, p, i); this.R.smith = this; this.nod = .35; this.at = 'with'; this.low = 0; }
  // Over a trunk that lies in the way they climb
  hump(x, z) { let h = 0; for (const L of this.m.fell?.lying || []) { if (L.done || !L.marks?.length || !L.C?.g || L.B) continue; const e = L.ends0 ||= [L.C.g.localToWorld(V3(0, L.C.y1 || 0, 0)), L.marks[L.marks.length - 1].p.clone()], [a, b] = e, dx = b.x - a.x, dz = b.z - a.z, k = clamp(((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz || 1)), d = Math.hypot(x - a.x - dx * k, z - a.z - dz * k), r = (L.r || .2) + .28; if (d < r) h = Math.max(h, Math.max(0, lerp(a.y, b.y, k) + (L.r || .2) * .8 - this.m.floor(x, z)) * Math.min(1, (r - d) / .24)); } return Math.min(h, 1); }
  // The place at the far handle, or nothing if nobody can stand there
  post(q) { const P = this.w.pos, d = q.far - .50, x = q.p.x + q.X.x * (d - .34 * q.ph), z = q.p.z + q.X.z * (d - .34 * q.ph), y = this.ground(x, P.y, z); return y === null || Math.abs(y - this.m.floor(P.x, P.z)) > .8 || q.p.y - y > 1.35 || q.p.y - y < -.05 || Math.hypot(x - P.x, z - P.z) < .8 ? null : { x, y, z }; }
  show() { } // the saw is in your hands already (treework.js)
  // Called by the figure itself, after it has moved its legs and its back and before it moves its head
  tick(dt, tk) { if (this.R.act !== 'work' || !this.q) return; void tk; const R = this.R, b = R.b, q = this.q, k = this.low, g = q.ph;
    b.spine.rotation.x += lerp(.10, .06, k) + .36 * g; b.chest.rotation.x += .08 * g; b.hips.position.z = (this.z0 ??= b.hips.position.z) + .12 * g; if (k < .99) for (const n of ['thL', 'thR']) b[n].rotation.x += (.14 * g + (n === 'thL' ? -.16 : .16)) * (1 - k); /* one foot in front of the other */
    if (k > .01) { const th = b.shL.position.length(); b.hips.position.y = lerp(b.hips.position.y, th + SIT, k); const s = (o, v) => { o.rotation.x = lerp(o.rotation.x, v, k); }; s(b.thL, -1.46); s(b.shL, 1.44); s(b.ftL, .03); s(b.thR, .16); s(b.shR, 1.42); s(b.ftR, .5); if (b.skL) { s(b.skL, -1.0); s(b.skR, .3); } }
    R.root.updateMatrixWorld(true); const w = R.root, X = q.X, Y = q.Y, to = (o, u) => w.worldToLocal(o.copy(q.p).addScaledVector(X, q.far).addScaledVector(Y, u)); H.copy(Y).transformDirection(w.matrixWorld.clone().invert()); to(A, .045); reach(R, 'R', A, H, EL.R); to(B, -.075); reach(R, 'L', B, H, EL.L); }
  drop() { this.R.smith = null; this.R.dispose(); }
  step2(dt) {
    const m = this.m, w = this.w, P = w.pos, p = this.p, R = this.R, X = m.fell?.X, up = P.y - m.floor(P.x, P.z) > 1.3 || !!w.frozen; this.t += dt; let sp = 0, face = null;
    if (!up) { if (P.distanceTo(this.lp) > 3.4) { this.at = 'with'; this.beside(); } else if (Math.hypot(P.x - this.lp.x, P.z - this.lp.z) > .3) { this.trail.push(P.clone()); this.lp.copy(P); if (this.trail.length > 90) this.trail.shift(); } } else this.lp.copy(P);
    const q = X?.sawing && X.saw && m.t - X.saw.t < .3 ? X.saw : null, to = q ? this.post(q) : null; if (to) { this.to = to; this.left = 1.6; this.q = q; } else if ((this.left = (this.left || 0) - dt) < 0) { this.to = null; if (this.at === 'saw' || this.at === 'go') this.at = 'back'; }
    if (this.to) { const l = Math.hypot(this.to.x - p.x, this.to.z - p.z); if (l > (this.at === 'saw' ? .30 : .10)) { this.at = 'go'; const r = this.step(this.to.x, this.to.z, Math.min(4.2, .6 + l * 3), dt); sp = r || 0; if (r === null && (this.bad = (this.bad || 0) + dt) > 1.2) { this.left = 0; this.bad = 0; } } else { this.at = 'saw'; this.bad = 0; } }
    else if (this.at === 'back') { const l = p.distanceTo(P); if (l < 2.6) { this.at = 'with'; this.trail = [P.clone()]; } else { const r = this.step(P.x, P.z, 4.4, dt); sp = r || 0; if (r === null && (this.bk = (this.bk || 0) + dt) > .9 || l > 16) { this.bk = 0; this.at = 'with'; this.beside(); } } }
    else { let len = 0, o = p; for (const v of this.trail) { len += Math.hypot(v.x - o.x, v.z - o.z); o = v; } const over = len - this.gap; if (over > .12 && this.trail.length) { sp = Math.min((w.run || 6.2) * 1.16, over * 2.4); let go = Math.min(sp * dt, over); while (go > 0 && this.trail.length) { const v = this.trail[0], l = Math.hypot(v.x - p.x, v.z - p.z); if (l <= go + .01) { p.copy(v); this.trail.shift(); go -= l; } else { this.head(Math.atan2(v.x - p.x, v.z - p.z), dt); p.x += (v.x - p.x) / l * go; p.z += (v.z - p.z) / l * go; go = 0; } } if (len > 17) this.beside(); } sp = Math.max(sp, this.aside(dt)); }
    p.y = m.floor(p.x, p.z); const on = this.at === 'saw' && !!q; this.on = on; if (on) { face = Math.atan2(q.X.x, q.X.z); this.head(face, dt); } else if (this.at === 'with' && sp < .15 && p.distanceTo(P) < 6) { const a = Math.atan2(P.x - p.x, P.z - p.z); if (Math.abs(Math.atan2(Math.sin(a - this.yaw), Math.cos(a - this.yaw))) > .9) this.head(a, dt * .35); R.look = A.set(P.x, P.y + 1.6, P.z).clone(); } if (on || this.at !== 'with') R.look = null;
    this.low = damp(this.low, on && q.p.y - p.y < .82 ? 1 : 0, 7, dt); R.act = this.at === 'saw' && this.to ? 'work' : 'idle'; R.grip = R.grip2 = damp(R.grip || 0, R.act === 'work' ? .92 : 0, 10, dt); const y = p.y + this.hump(p.x, p.z); this.vy = damp(this.vy ?? y, y, 12, dt); if (Math.abs(this.vy - y) > 1.4) this.vy = y; R.sp = damp(R.sp || 0, sp, 9, dt); R.root.position.set(p.x, this.vy, p.z); R.yaw = this.yaw; if (this.go.gm) R.on = 1; R.update(dt); R.root.visible = Math.hypot(P.x - p.x, P.z - p.z) > .5;
  }
}

export function leave() { if (!M) return; if (M.m.fell?.X) M.m.fell.X.mate = null; M.drop(); M = null; }
export function place(m, mode) { leave(); if (!m?.w || !m.scene || mode !== 'forest' || !m.fell?.X || !wants()) return; try { M = new Mate(m, mode, who(), m.guards ? 2 : 0); m.fell.X.mate = M; S.fo.mday = S.day; } catch (e) { console.error(e); M = null; } }
export function tick(dt) { if (!M) return; if (M.m !== G.cur) return leave(); M.step2(Math.min(dt, .05)); }
onChange(k => { if (k === 'load') return leave(); if (k === 'crew' && G?.cur?.fell && !G.busy && !!M !== wants()) place(G.cur, G.mode); });
void PI;