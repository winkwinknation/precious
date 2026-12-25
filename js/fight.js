// You, when something is trying to pinch you: how much you can take, stepping aside, salves, and going down.
import { V3, clamp, damp, input } from './core.js';
import { hud, toast, el } from './ui.js';
import { sfx } from './audio.js';

export const LIFE = 100, SALVE = 45;
let veil = null; const red = k => { if (!veil) { veil = el('div', 'hurt'); document.getElementById('ui')?.before(veil); } veil.style.opacity = k < .01 ? 0 : k.toFixed(2); };
// m: the mine. o: what the game says about you, see armed() in nether.js
export class Fighter {
  constructor(m, o) { this.m = m; this.o = o; this.max = Math.round(LIFE * (1 + m.K('w:life')) * (1 + .06 * m.K('hardy'))); this.hp = this.max; this.last = -99; this.safe = -9; this.next = 0; this.pain = 0; this.dash = null; this.near = 0; }
  // What one full blow of the pick does to a beast. ch: with the chisel
  power(ch) { return (this.o.power || 10) * (1 + this.m.K('w:edge')) * (1 + .05 * this.m.K('strike')) * (this.o.tooth ? 1.125 : 1) * (ch ? .35 : 1); }
  hurt(d, from, big = 1) {
    const m = this.m, t = m.t; if (this.out) return false; if (t < this.safe) { this.o.onDodge?.(); return false; } if (m.K('ghost') && Math.random() < .125) { sfx('swish'); toast('It goes straight past you.', 'good', 1800); return false; }
    d = Math.max(1, d * (1 - m.K('w:guard')) * (1 - .04 * m.K('tough')) * (this.o.plate ? .9 : 1) * (.88 + Math.random() * .24)); this.hp -= d; this.last = t; this.pain = 1; this.safe = t + .45; m.kick = Math.min(2, .6 + d / 22); sfx('hurt'); const p = m.w.pos; if (from) { const v = V3(p.x - from.x, 0, p.z - from.z); if (v.lengthSq() > 1e-4) { v.normalize().multiplyScalar(5.2 * big); m.w.vel.x += v.x; m.w.vel.z += v.z; } }
    if (this.hp <= 0) { if (this.o.second && !this.up2) { this.up2 = 1; this.hp = this.max * .35; this.safe = t + 2.5; sfx('quest'); toast('Something under your ribs beats twice, hard. You get up.', 'good', 5000); return true; } if (m.K('grit') && !this.up3 && Math.random() < .5) { this.up3 = 1; this.hp = 1 + this.max * .1; this.safe = t + 1.6; toast('Not yet.', 'good', 2600); return true; } this.hp = 0; this.out = 1; m.w.frozen = true; setTimeout(() => this.o.onDown?.(), 700); } return true;
  }
  heal(v) { this.hp = Math.min(this.max, this.hp + v); }
  salve() { const m = this.m, n = this.o.salves?.() || 0; if (this.out || m.t < (this.sat || 0)) return; if (this.hp > this.max - 4) { toast('You do not need it yet.', '', 1800); return; } if (!n) { sfx('tick'); toast('You have no salve left. Wren sells it at the head of the shaft.', 'bad', 3200); return; } this.o.useSalve(); this.sat = m.t + 1.2; this.mend = { t: 0, v: SALVE * (1 + m.K('w:mend')) * (1 + .1 * m.K('physic')) * (this.o.spoon ? 1.5 : 1) }; sfx('leaf'); sfx('good'); }
  // Called before you walk. Near a beast, the jump key takes you a quick step aside instead.
  before(dt) {
    const m = this.m, w = m.w, t = m.t; if (input.hit.KeyQ) this.salve();
    if (this.near && input.hit.Space && !w.frozen) { input.hit.Space = false; if (t >= this.next && w.ground) { const k = input.k; let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + (input.ay || 0), s = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + (input.ax || 0); if (Math.hypot(f, s) < .2) { f = -1; s = 0; } const l = Math.hypot(f, s), a = Math.sin(w.yaw), c = Math.cos(w.yaw), v = (this.o.skates ? 9.4 : 7.6) * (1 + .05 * m.K('nimble')); this.dash = { x: (-a * f + c * s) / l * v, z: (-c * f - a * s) / l * v, t: .2 }; this.safe = Math.max(this.safe, t + .32); this.next = t + (this.o.skates ? .7 : .95) * (1 - .08 * m.K('nimble')); sfx('swish'); } }
    if (this.dash) { w.vel.x = this.dash.x; w.vel.z = this.dash.z; if ((this.dash.t -= dt) <= 0) this.dash = null; }
  }
  update(dt) {
    const m = this.m, t = m.t; if (this.mend) { const q = Math.min(this.mend.v, this.mend.v * dt / .9 + .01); this.heal(this.mend.v * dt / .9); this.mend.t += dt; if (this.mend.t > .9) this.mend = null; void q; } const calm = t - this.last > 7 && !this.near, lim = this.max * (.5 + .1 * m.K('breath')); if (calm && this.hp < lim && !this.out) this.hp = Math.min(lim, this.hp + dt * 3.2 * (1 + .25 * m.K('breath')));
    this.pain = damp(this.pain, 0, 3.4, dt); const low = clamp(1 - this.hp / (this.max * .35)); red(Math.min(.95, this.pain * .8 + low * (.32 + .12 * Math.sin(t * 5))));
    hud.life({ f: Math.ceil(this.hp / this.max * 100) / 100, v: Math.ceil(this.hp), m: this.max, n: this.o.salves?.() || 0, foe: this.foe ? { n: this.foe.name, f: Math.max(0, Math.ceil(this.foe.hp / this.foe.max * 50) / 50), z: this.foe.st === 'dazed' ? 1 : 0 } : null });
  }
  leave() { red(0); hud.life(null); }
}
