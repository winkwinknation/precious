// You, when something is trying to pinch you: how much you can take, stepping aside, salves, and going down.
import { V3, clamp, damp, input } from './core.js';
import { hud, toast, el } from './ui.js';
import { sfx } from './audio.js';

export const LIFE = 100, SALVE = 45;
let veil = null; const red = k => { if (!veil) { veil = el('div', 'hurt'); document.getElementById('ui')?.before(veil); } veil.style.opacity = k < .01 ? 0 : k.toFixed(2); };
// m: the mine. o: what the game says about you, see armed() in nether.js
export class Fighter {
  constructor(m, o) { this.m = m; this.o = o; this.max = Math.round(LIFE * (1 + m.K('w:life')) * (1 + .06 * m.K('hardy'))); this.hp = this.max; this.last = -99; this.safe = -9; this.next = 0; this.pain = 0; this.dash = null; this.near = 0; }
  // What you made for this (wear.js, fighting()), or nothing
  get arm() { return this.o.arms || null; }
  get W() { return this.o.arms?.w ? this.o.arms.W : null; }
  // What one full blow of the weapon, or of the pick, does to a beast. ch: with the chisel
  power(ch) { return (!ch && this.W ? this.o.arms.blow : this.o.power || 10) * (1 + this.m.K('w:edge')) * (1 + .05 * this.m.K('strike')) * (this.o.tooth ? 1.125 : 1) * (ch ? .35 : 1) * (!ch && this.hp >= this.max - 1 && this.o.heir?.('blade') ? 4 / 3 : 1); }
  hurt(d, from, big = 1) {
    const m = this.m, t = m.t, H = k => this.o.heir?.(k), U = this.o.once || this; if (this.out) return false; { const l = m.beasts?.lure; if (from && l && l.t > t && l.n > 0) { const b = m.beasts.L.find(q => q.p === from); if (b && b.k !== 'king' && !b.boss && Math.hypot(from.x - l.p.x, from.z - l.p.z) < Math.hypot(from.x - m.w.pos.x, from.z - m.w.pos.z) + .3) { l.n--; l.jolt = 1; return false; } } } if (from) d *= this.o.soft ?? 1; if (t < this.safe) { this.o.onDodge?.(); return false; } if (m.K('ghost') && Math.random() < .125) { sfx('swish'); toast('The blow misses you.', 'good', 1800); return false; }
    if (from && this.skin > 0 && this.skinT > t) { this.skin--; d *= .15; big *= .25; this.onSkin?.(this.skin); }
    const A = this.arm; if (this.block && from) { const p = m.w.pos, dx = from.x - p.x, dz = from.z - p.z, l = Math.hypot(dx, dz) || 1, front = (-Math.sin(m.w.yaw) * dx - Math.cos(m.w.yaw) * dz) / l > .25, held = t - this.blockT; if (front) {
      if (held < .32 * (1 + m.K('w:nerve'))) { const b = m.beasts?.L.find(q => q.p === from); this.safe = t + .4; this.bump = 1; m.kick = .5; sfx('shell'); sfx('ring2'); m.sparks.add?.(p.x + dx / l * .7, p.y + 1.25, p.z + dz / l * .7, 0, 1, 0, { life: .3, size: .03, c: [7, 5, 2.6] }); if (b && b.st !== 'dead') m.beasts.daze(b, 1); if (H('pave')) this.heal(8); if (!this.told) { this.told = 1; toast('You caught it on the shield at just the right moment. Now it\u2019s dazed.', 'good', 4000); } return false; }
      d *= 1 - A.block * (held > 3 ? .6 : 1); big *= .35; this.bump = .7; sfx('shell'); } }
    if (A?.less) d *= 1 - A.less;
    d = Math.max(1, d * (1 - m.K('w:guard')) * (1 - .04 * m.K('tough')) * (this.o.plate ? .9 : 1) * (m.K('both17') && from && m.beasts?.L.find(q => q.p === from)?.tall ? .9 : 1) * (.88 + Math.random() * .24)); if (H('mask')) d = Math.min(d, this.max / 4); this.hp -= d; if (H('bank')) this.rage = t + 8; this.last = t; this.pain = 1; this.safe = t + .45; m.kick = Math.min(2, .6 + d / 22); sfx('hurt'); const p = m.w.pos; if (from) { const v = V3(p.x - from.x, 0, p.z - from.z); if (v.lengthSq() > 1e-4) { v.normalize().multiplyScalar(5.2 * big); m.w.vel.x += v.x; m.w.vel.z += v.z; } }
    if (this.hp > 0 && this.hp < this.max * .3 && H('breath') && !this.br && m.beasts) { this.br = 1; m.beasts.slow = t + 4; sfx('charge'); toast('For a moment everything around you slows down.', 'good', 3000); }
    if (this.hp > 0 && m.beasts && !(m.beasts.slow > t) && Math.random() < m.K('w:still')) { m.beasts.slow = t + 3; sfx('tick'); toast('Your watch stops for a moment, and everything around you slows down.', 'good', 3000); }
    if (this.hp <= 0) { const b = H('longn') && !U.up4 && from && m.beasts?.L.find(q => q.p === from); if (b && b.st !== 'dead') { U.up4 = 1; this.hp = this.max * .2; this.safe = t + 1.5; b.nerve = 98; m.beasts.daze(b, 0); toast('It has lost sight of you.', 'good', 4000); return true; } if (this.o.second && !U.up2) { U.up2 = 1; this.hp = this.max * .35; this.safe = t + 2.5; sfx('quest'); toast('You feel two hard beats under your ribs, and you get up again.', 'good', 5000); return true; } if (m.K('grit') && !U.up3 && Math.random() < .5) { U.up3 = 1; this.hp = 1 + this.max * .1; this.safe = t + 1.6; toast('Not yet.', 'good', 2600); return true; } this.hp = 0; this.out = 1; m.w.frozen = true; setTimeout(() => this.o.onDown?.(), 700); } return true;
  }
  heal(v) { this.hp = Math.min(this.max, this.hp + v); }
  salve() { const m = this.m, n = this.o.salves?.() || 0; if (this.out || m.t < (this.sat || 0)) return; if (this.hp > this.max - 4) { toast('You do not need it yet.', '', 1800); return; } if (!n) { sfx('tick'); toast('You have no salve left. Wren sells it at the head of the shaft.', 'bad', 3200); return; } this.o.useSalve(); this.sat = m.t + 1.2; this.mend = { t: 0, v: SALVE * (1 + m.K('w:mend')) * (1 + .1 * m.K('physic')) * (this.o.spoon ? 1.5 : 1) }; sfx('leaf'); sfx('good'); }
  // Called before you walk. Near a beast, the jump key takes you a quick step aside instead.
  before(dt) {
    const m = this.m, w = m.w, t = m.t, wt = this.arm?.wt || 0; if (input.hit.KeyQ) this.salve(); { const up = !!(this.arm?.block && input.k.KeyC && !w.frozen && !this.dash); if (up && !this.block) { this.blockT = t; sfx('swish'); } this.block = up; m.held = up ? .5 : 1; }
    if (this.near && input.hit.Space && !w.frozen) { input.hit.Space = false; if (t >= this.next && w.ground) { const k = input.k; let f = (k.KeyW || k.ArrowUp ? 1 : 0) - (k.KeyS || k.ArrowDown ? 1 : 0) + (input.ay || 0), s = (k.KeyD || k.ArrowRight ? 1 : 0) - (k.KeyA || k.ArrowLeft ? 1 : 0) + (input.ax || 0); if (Math.hypot(f, s) < .2) { f = -1; s = 0; } const l = Math.hypot(f, s), a = Math.sin(w.yaw), c = Math.cos(w.yaw), v = (this.o.skates ? 9.4 : 7.6) * (1 + .05 * m.K('nimble')) * (1 - Math.min(.25, .02 * wt)); /* everything that you are wearing comes along */ this.dash = { x: (-a * f + c * s) / l * v, z: (-c * f - a * s) / l * v, t: .2 }; this.safe = Math.max(this.safe, t + .32); if (this.o.heir?.('deepb') && !(t - this.twoT < 1.1)) { this.twoT = t; this.next = t + .22; } else { this.twoT = -9; this.next = t + (this.o.skates ? .7 : .95) * (1 - .08 * m.K('nimble')) * (1 - m.K('w:step')) * (1 + .045 * wt); } sfx('swish'); } }
    if (this.dash) { w.vel.x = this.dash.x; w.vel.z = this.dash.z; if ((this.dash.t -= dt) <= 0) this.dash = null; }
  }
  update(dt) {
    const m = this.m, t = m.t; if (this.mend) { const q = Math.min(this.mend.v, this.mend.v * dt / .9 + .01); this.heal(this.mend.v * dt / .9); this.mend.t += dt; if (this.mend.t > .9) this.mend = null; void q; } const calm = t - this.last > 7 && !this.near, lim = this.max * (.5 + .1 * m.K('breath')); if (calm && this.hp < lim && !this.out) this.hp = Math.min(lim, this.hp + dt * 3.2 * (1 + .25 * m.K('breath'))); if (!this.near && !this.out && t - this.last > 2 && Math.hypot(m.w.vel.x, m.w.vel.z) < .2 && this.hp < this.max && this.o.heir?.('sap')) { this.hp = Math.min(this.max, this.hp + dt * 1.8); if (Math.random() < dt * 5) m.sparks?.add?.(m.w.pos.x + (Math.random() - .5) * .9, m.w.pos.y + .5 + Math.random(), m.w.pos.z + (Math.random() - .5) * .9, 0, .35, 0, { life: 1, size: .014, c: [1.4, 3, .8] }); }
    this.pain = damp(this.pain, 0, 3.4, dt); const low = clamp(1 - this.hp / (this.max * .35)); red(Math.min(.95, this.pain * .8 + low * (.32 + .12 * Math.sin(t * 5))));
    hud.life({ f: Math.ceil(this.hp / this.max * 100) / 100, v: Math.ceil(this.hp), m: this.max, n: this.o.salves?.() || 0, foe: this.foe ? { n: this.foe.name, f: Math.max(0, Math.ceil(this.foe.hp / this.foe.max * 50) / 50), z: this.foe.st === 'dazed' ? 1 : 0 } : null });
  }
  leave() { red(0); hud.life(null); }
}
