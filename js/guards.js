// The golems at your side: who comes along, what they do in a fight, and what it costs them. Their bodies are in guardkit.js, how golems are built and how they learn is in golem.js.
// They walk in your footsteps, so they never have to find a way of their own. In a fight each kind has one job: take the blows, hit hard, hit from a distance, or keep you on your feet.
// Every blow costs mana. Without mana, or when it has taken too much, a guard kneels down and comes home by itself.
// On a golem: hl how much of it is left (0 to 1), dmg the day it was knocked down, until it has been mended. S.go.with: who comes along
import { THREE, V3, PI, TAU, clamp, lerp, damp } from './core.js';
import { S, METALS, changed, onChange } from './state.js';
import { sk } from './skills.js'; import { warmth } from './xact.js';
import { hud, toast } from './ui.js';
import { sfx } from './audio.js';
import { golem } from './golemkit.js';
import * as GO from './golem.js';
import { followers, dim, solidAt } from './pets.js';

let G = null; export const bind = g => { G = g; };
const CALM = new Set(['hide', 'roam', 'dead', 'flee', 'tame', 'stand', 'chest', 'under']), turn = a => Math.atan2(Math.sin(a), Math.cos(a)), im = (p, k) => (p.im || []).includes(k), deep = () => 1 + .5 * sk('odeep');
export const isGuard = p => !!GO.KIND[p.k]?.guard, all = () => GO.all().filter(isGuard), max = () => 1 + sk('otwo'), chosen = () => (S.go?.with || []).map(GO.byId).filter(p => p && isGuard(p)).slice(0, max());
export const fit = p => !p.dmg && p.mana > 1, coming = () => chosen().filter(fit);
export function take(p, on) { const g = GO.go(), L = (g.with || []).filter(i => i !== p.id && GO.byId(i)); if (on) L.push(p.id); while (L.length > max()) L.shift(); g.with = L; changed('golem'); }

// ---------- how strong ----------
const LIFE = [0, 125, 190, 275, 380], HIT = { shield: [0, .14, .17, .20, .24], lancer: [0, .44, .56, .70, .85], slinger: [0, .47, .61, .77, .93], lamper: [0, 0, 0, 0, 0] }, GAP = { shield: 2.7, lancer: 1.9, slinger: 1.6, lamper: 5 }, USE = { shield: 1.6, lancer: 1.0, slinger: .9, lamper: 2.2 };
const has = (p, n) => p.nat === n, pace = p => (.80 + .24 * p.pt.move.q) * (has(p, 'eager') ? 1.07 : has(p, 'careful') ? .95 : 1) * (im(p, 'quick') ? 1 + .12 * deep() : 1);
export const life = p => Math.round(LIFE[p.g] * (.72 + .36 * p.pt.plate.q) * (1 + .03 * (p.lv - 1)) * ({ shield: 1.35, slinger: .85 }[p.k] || 1) * (1 + .12 * sk('oplate')) * (1 + sk('w:pals')) * (S.sq?.wall === 'done' ? 1.05 : 1) * (has(p, 'careful') ? 1.08 : 1));
export const force = p => HIT[p.k][p.g] * (.72 + .36 * p.pt.arms.q) * (1 + .025 * (p.lv - 1)) * (sk('oside') ? 1.1 : 1) * (has(p, 'proud') ? 1.05 : 1), gap = p => GAP[p.k] / pace(p);
export const use = p => USE[p.k] * (1.14 - .28 * p.pt.seat.q) * (1 - .07 * sk('othrift')) * (1 - sk('w:gol')) * (im(p, 'wind') ? 1 - .15 * deep() : 1) * (has(p, 'eager') ? 1.08 : has(p, 'thrifty') ? .88 : 1);
export const shut = p => (8.4 - .6 * p.g) / pace(p), heals = p => (.027 + .009 * p.g) * (.8 + .3 * p.pt.arms.q) * (1 + .02 * (p.lv - 1)) * (im(p, 'mendl') ? 1 + .3 * deep() : 1);
export const jobs = p => ({ shield: ['It steps in front of you and takes a blow for you', `every ${shut(p).toFixed(1)} seconds`], lancer: ['A blow of its lance', `${Math.round(force(p) * 100)}% of yours`], slinger: ['A stone from its sling', `${Math.round(force(p) * 100)}% of a blow of yours`], lamper: ['It gives you back in a fight', `${Math.round(heals(p) * 100)}% of your life, every ${gap(p).toFixed(0)} seconds`] }[p.k]);
export const NATG = { careful: 'It looks twice before it does anything. It can take a little more, but it is slower.', eager: 'It can’t wait to begin. Everything it does comes round sooner, and needs a little more mana.', curious: 'It wants to know how everything works, so it learns a third faster.', stubborn: 'It doesn’t like to fall. Once in every fight, it stays on its feet with the last bit that is left of it.', gentle: 'People like to have it around. Everybody who works for you is happier.', thrifty: 'It wastes nothing, and needs an eighth less mana.', dreamy: 'It sometimes stops to look at things. Now and then it brings you something that it has found.', proud: 'It wants people to see it. It hits a twentieth harder.' };
// What it takes to mend one: bars that are as hard as its plates, or somebody who has some
export const BARS = 500, bars = p => (S.ingots || []).filter(b => !b.ps && GO.gradeOf(b.comp) >= p.g).reduce((a, b) => a + b.mass, 0), FEE = [0, 15000, 40000, 90000, 180000];
export function mend(p, pay) { if (!pay) { let n = BARS; for (const b of S.ingots.filter(b => !b.ps && GO.gradeOf(b.comp) >= p.g).sort((a, b) => GO.gradeOf(a.comp) - GO.gradeOf(b.comp) || a.mass - b.mass)) { const t = Math.min(n, b.mass); b.mass -= t; n -= t; if (n < 1) break; } S.ingots = S.ingots.filter(b => b.mass > 5); changed('stock'); } delete p.dmg; p.hl = 1; changed('golem'); }
void METALS;

// ---------- one of them, out in the world ----------
let L = []; export const here = () => L;
const tmp = V3(), mid = V3();
export class Guard {
  lives(p) { return life(p); }
  body(p) { return golem(p); }
  constructor(m, mode, p, i) {
    this.m = m; this.w = m.w; this.go = p; this.i = i; this.mine = mode === 'mine'; this.wild = ['forest', 'hollin', 'alder', 'dun', 'shore', 'farm'].includes(mode); this.D = { real: .42 }; this.p = V3(); this.yaw = 0; this.st = 'with'; this.t = 0; this.still = 3; this.trail = []; this.cd = 1; this.think = .5; this.bl = 0; this.max = this.lives(p); this.hp = this.max * (p.hl ?? 1); this.R = this.body(p); if (this.mine) dim(this.R.root); m.scene.add(this.R.root); this.beside(); this.R.place(this.p.x, this.p.y, this.p.z, this.yaw); for (let k = 0; k < 4; k++) this.R.update(.1);
  }
  get safe() { return this.st !== 'down'; }
  // How far behind you it walks: the animals come first
  get gap() { const f = followers(), o = f[f.length - 1]; return Math.max(2.25, o ? o.gap + o.D.real * .5 + .75 : 0) + this.i * 1.25; }
  beside() { const w = this.w, a = w.yaw, y0 = this.mine ? this.m.floorY(w.pos.x, w.pos.y + .3, w.pos.z) + .05 : w.pos.y, F = [[-1.5, -2.1], [1.5, -2.1], [-1.35, 1.2], [1.35, 1.2], [0, 2.1], [-1.2, 2], [1.2, 2], [0, 1.6], [-1.3, 0], [1.3, 0], [-1.5, -1.2], [1.5, -1.2], [0, -2]].slice(this.i), free = (x, z) => L.every(o => o === this || Math.hypot(o.p.x - x, o.p.z - z) > .95) && followers().every(o => Math.hypot(o.p.x - x, o.p.z - z) > .4 + o.D.real * .6); let ok = 0; for (const [x, z] of F) { const X = w.pos.x + Math.cos(a) * x + Math.sin(a) * z, Z = w.pos.z - Math.sin(a) * x + Math.cos(a) * z, y = this.ground(X, y0, Z); if (y === null || !free(X, Z) || !this.wide(X, y, Z)) continue; this.p.set(X, y, Z); ok = 1; break; } if (!ok) this.p.set(w.pos.x, y0, w.pos.z); this.yaw = a + PI; this.trail = [this.p.clone(), w.pos.clone().setY(y0)]; this.vy = this.p.y; if (this.st !== 'down') this.st = 'with'; this.lp = w.pos.clone(); }
  // enough room for the shoulders
  // Where there was no way through a moment ago, it makes itself slim: it got there in your footsteps, and you fit through more than it does
  get slim() { return this.tight > this.t; }
  wide(x, y, z) { const m = this.m, slim = this.slim; if ((this.mine || this.wild) && solidAt(m, x, y, z, slim ? .02 : .3)) return false; if (slim && m.d) return m.d(x, y + 1, z) < -.16; if (m.solids?.collide && !this.mine && !this.wild) { const f = { pos: V3(x, y, z), vel: V3(), r: .42, eye: 1.68, ground: true }; m.solids.collide(f); return Math.hypot(f.pos.x - x, f.pos.z - z) < .03; } if (!m.d || !this.mine) return true; for (const [a, b] of [[.34, 0], [-.34, 0], [0, .34], [0, -.34]]) if (m.d(x + a, y + 1.0, z + b) > -.02) return false; return true; }
  ground(x, y, z) { if (this.wild) { const g = this.m.floor(x, z); return this.m.d?.(x, g + .5, z) > -.1 ? null : g; } if (!this.mine) return y; const g = this.m.foot(x, y, z); return Number.isFinite(g) && Math.abs(g - y) < .9 ? g : null; }
  drop() { this.R.dispose(); }
  // Room for a step: nobody else is standing there, and no wall or pillar. If it is already too close to something, any step that leads away from it will do
  clear(x, y, z) {
    const p = this.p, P = this.w.pos, bad = (o, r) => { if (Math.abs(o.y - y) > 1.5) return false; const d = Math.hypot(x - o.x, z - o.z); return d < r && d <= Math.hypot(p.x - o.x, p.z - o.z) + 1e-5; };
    if (bad(P, .95) || L.some(o => o !== this && bad(o.p, .92))) return false; for (const b of this.m.beasts?.L || []) if (!b.gone && b.hp > 0 && !b.fly && b.st !== 'under' && b.st !== 'hide' && bad(b.p, .42 + (b.r || .4) * .7)) return false;
    if (this.wide(x, y, z)) return true; if (this.wide(p.x, p.y, p.z)) return false; const m = this.m, o = (this.mine || this.wild) && solidAt(m, x, y, z, this.slim ? .02 : .3); return o ? Math.hypot(x - o.p.x, z - o.p.z) > Math.hypot(p.x - o.p.x, p.z - o.p.z) + 1e-5 : !m.d || m.d(x, y + 1, z) <= m.d(p.x, p.y + 1, p.z);
  }
  // One step towards a place, around whatever is in the way. face: where it looks while it does that. Returns how fast it went, or null if there is no way
  step(x, z, v, dt, face = null) {
    const p = this.p, l = Math.hypot(x - p.x, z - p.z); if (l < .08) return 0; const a0 = Math.atan2(x - p.x, z - p.z), d = Math.min(l, v * dt); if ((this.kt = (this.kt || 0) - dt) < 0) this.kk = 0; const s = this.sd ||= this.i % 2 ? -1 : 1;
    for (const k of [...(this.kk ? [this.kk] : []), 0, .4 * s, -.4 * s, .85 * s, -.85 * s, 1.35 * s, -1.35 * s]) { const a = a0 + k, u = Math.sin(a), c = Math.cos(a), y = this.ground(p.x + u * d, p.y, p.z + c * d); if (y === null || this.ground(p.x + u * (d + .18), p.y, p.z + c * (d + .18)) === null || !this.clear(p.x + u * d, y, p.z + c * d)) continue; if (k && k !== this.kk) { this.kk = k; this.kt = .3; this.sd = Math.sign(k); } p.set(p.x + u * d, y, p.z + c * d); this.head(face ?? a, dt); return d / dt; }
    this.kk = 0; this.tight = this.t + 1.5; return null;
  }
  // You, or another golem, are too close: it steps out of the way
  aside(dt) {
    const p = this.p, P = this.w.pos, near = (o, r) => Math.abs(o.y - p.y) < 1.5 && Math.hypot(o.x - p.x, o.z - p.z) < r, you = near(P, this.st === 'with' ? 1.05 : .9), o = you ? P : this.sp > .5 && this.st === 'with' ? null : L.find(q => q !== this && (q.i < this.i || q.st === 'down') && near(q.p, .85))?.p; if (!o) return 0;
    const a = Math.hypot(p.x - o.x, p.z - o.z) < .02 ? this.yaw + 1 + this.i * 2 : Math.atan2(p.x - o.x, p.z - o.z), v = (you && this.w.vel) || tmp.set(0, 0, 0); if ((this.at = (this.at || 0) - dt) < 0) this.as = Math.sign(Math.cos(a) * v.x - Math.sin(a) * v.z) || this.as || 1; this.at = .4; const s = this.as, sp = you && this.st !== 'with' ? 3 : 1.9;
    for (const e of [-s, s, 0, -1.5 * s, 1.5 * s]) { const x = p.x + Math.sin(a + e) * sp * dt, z = p.z + Math.cos(a + e) * sp * dt, y = this.ground(x + Math.sin(a + e) * .1, p.y, z + Math.cos(a + e) * .1); if (y === null || !this.clear(x, y, z)) continue; p.set(x, y, z); if (e) this.as = -Math.sign(e); if (this.st === 'with') { if (you) this.trail = [P.clone()]; else this.stay = P.clone(); } return sp * .5; } this.tight = this.t + 1; return 0;
  }
  foes(r = 9) { const B = this.m.beasts; if (!B) return []; return B.L.filter(b => !b.gone && b.hp > 0 && !CALM.has(b.st) && Math.abs(b.p.y - this.w.pos.y) < 3.2 && Math.min(b.p.distanceTo(this.w.pos), b.p.distanceTo(this.p) + 1) < r).sort((a, b) => a.p.distanceTo(this.w.pos) - b.p.distanceTo(this.w.pos)); }
  spend(n) { const p = this.go; p.mana = Math.max(0, p.mana - n * use(p)); if (p.mana <= 0 && this.st !== 'down') this.kneel('mana'); }
  kneel(why) {
    const p = this.go; this.st = 'down'; this.free(); this.R.on = 0; this.R.st = 'down'; sfx('dull'); sfx('winch'); if (why === 'mana') toast(`${p.nm} has run out of mana and kneels down. It will come home by itself.`, 'bad', 7000); else { p.dmg = S.day; p.hl = 0; toast(`${p.nm} has taken too much and kneels down. It will come home by itself, and you can mend it in the golem hall.`, 'bad', 8000); } changed('golem');
  }
  free() { for (const b of this.m.beasts?.L || []) if (b.tar === this) b.tar = null; }
  suffer(d, from) { const p = this.go; d *= (im(p, 'skin') ? 1 - .2 * deep() : 1) * (p.k === 'shield' ? .55 : 1); this.hp -= d; this.hurtT = this.t; p.hl = clamp(this.hp / this.max); this.R.jolt = 1; const q = this.R.headPos(tmp); q.y -= .55; if (from) { const l = Math.hypot(from.x - q.x, from.z - q.z) || 1; q.x += (from.x - q.x) / l * .5; q.z += (from.z - q.z) / l * .5; } this.m.beasts?.spark(q, 14, [7, 5, 2.4], 4); sfx(p.k === 'shield' ? 'shell' : 'clank', .8); if (this.hp <= 0 && has(p, 'stubborn') && !this.stood) { this.stood = 1; this.hp = this.max * .08; p.hl = .08; } if (this.hp <= 0) this.kneel('hurt'); }
  // Somebody is about to hit you. A shieldbearer that is close enough steps in between
  block(from, d) { const p = this.go; if (p.k !== 'shield' || this.st === 'down' || this.bl > 0 || this.p.distanceTo(this.w.pos) > 3.6) return false; this.bl = shut(p); const P = this.w.pos, l = Math.hypot(from.x - P.x, from.z - P.z) || 1, x = P.x + (from.x - P.x) / l * Math.min(.95, l * .5), z = P.z + (from.z - P.z) / l * Math.min(.95, l * .5), y = this.ground(x, P.y, z); if (y !== null && this.wide(x, y, z) && !L.some(o => o !== this && Math.hypot(o.p.x - x, o.p.z - z) < .7)) { this.jump = { x, y, z, t: 0, a: this.p.clone() }; this.yaw = Math.atan2(from.x - x, from.z - z); } this.st = 'fight'; this.suffer(d, from); this.spend(1); const b = this.m.beasts?.L.find(q => q.p === from); if (b && !b.big && b.k !== 'king' && !b.boss) b.tar = this; return true; }
  warp() { this.trail = this.trail.slice(-6); const v = this.trail[0] || this.w.pos; this.p.copy(v); this.st = 'with'; this.vy = v.y; }
  head(a, dt) { this.yaw += turn(a - this.yaw) * (1 - Math.exp(-9 * dt)); }
  mind() {
    const F = this.foes(), p = this.go; if (!F.length || this.p.distanceTo(this.w.pos) > 11) { if (this.st === 'fight') { this.st = 'back'; this.stood = 0; this.free(); } this.b = null; return; } this.st = 'fight';
    const near = F.filter(b => b.p.distanceTo(this.p) < 9); this.b = (p.k === 'slinger' ? near.find(b => b.fly) : null) || (this.b && near.includes(this.b) ? this.b : near[0]) || F[0]; // the shieldbearer and the lancer draw them away from you, one or two at a time
    if (p.k === 'shield' || p.k === 'lancer') { const n = p.k === 'shield' ? (p.g > 2 ? 2 : 1) : p.g > 2 ? 1 : 0, mine = F.filter(b => b.tar === this); for (const b of mine) if (b.p.distanceTo(this.p) > 5.5) b.tar = null; if (mine.length < n) { const b = F.find(q => !q.tar && !q.big && !q.boss && q.k !== 'king' && !q.fly && q.p.distanceTo(this.p) < 2.6); if (b) b.tar = this; } }
  }
  fight(dt) {
    const p = this.go, b = this.b, P = this.w.pos, B = this.m.beasts; if (!b || b.gone || !(b.hp > 0)) return 0; const l = Math.hypot(b.p.x - this.p.x, b.p.z - this.p.z), face = Math.atan2(b.p.x - this.p.x, b.p.z - this.p.z); let sp = 0;
    // It only sets off when it is worth it, and then it goes all the way. In front of a creature it never takes its eyes off it
    this.wt = (this.wt || 0) - dt; const go = (x, z, v, near = .2, start = .5) => { const D = Math.hypot(x - this.p.x, z - this.p.z); if (this.wt > 0) return 0; if (D < (this.mv ? near : near + start)) { this.mv = 0; return 0; } if (!this.mv || Math.hypot(x - this.gx, z - this.gz) > .3) { this.gx = x; this.gz = z; this.bd = D; this.bt = 0; } else if (D < this.bd - .06) { this.bd = D; this.bt = 0; } else if ((this.bt += dt) > .45) { this.mv = 0; this.wt = .8; return 0; } /* it doesn't get any closer: good enough */ const r = this.step(x, z, Math.min(v, 1 + D * 3.4), dt, l < 5 ? face : null); if (r === null) { this.mv = 0; this.wt = .4; return 0; } this.mv = 1; return r; };
    // where it stands as you see it: how far in front of you, and how far to the side. Nobody stands in your line of sight for long
    const fx = -Math.sin(this.w.yaw), fz = -Math.cos(this.w.yaw), rx = this.p.x - P.x, rz = this.p.z - P.z, ahead = rx * fx + rz * fz, off = rx * -fz + rz * fx, sd = this.fs = Math.abs(off) > .45 ? Math.sign(off) : this.fs || (this.i ? -1 : 1), inway = ahead > .15 && ahead < 2.7 && Math.abs(off) < .95;
    if (p.k === 'lancer') { const R = 1.7 + (b.r || .4), dB = Math.hypot(P.x - b.p.x, P.z - b.p.z), a = Math.atan2(P.x - b.p.x, P.z - b.p.z) + sd * (dB < 3.2 ? 1.05 : .62), X = b.p.x + Math.sin(a) * R, Z = b.p.z + Math.cos(a) * R; if (this.mv || l > R + .35 || inway || l < 1.05) sp = go(X, Z, 4.6, .25, inway ? .1 : .3); }
    else if (p.k === 'shield') { const u = Math.atan2(b.p.x - P.x, b.p.z - P.z), d = Math.min(1.2, Math.hypot(b.p.x - P.x, b.p.z - P.z) * .5), lat = (this.p.x - P.x) * Math.cos(u) - (this.p.z - P.z) * Math.sin(u), side = 1.15 * (this.side = Math.abs(lat) > .5 ? Math.sign(lat) : this.side || (this.i ? -1 : 1)); /* beside you and a little in front, so that you can still see something */ if (this.w.pos.distanceTo(b.p) > .9) sp = go(P.x + Math.sin(u) * d + Math.cos(u) * side, P.z + Math.cos(u) * d - Math.sin(u) * side, 4.4, .25); }
    else { const u = Math.atan2(P.x - b.p.x, P.z - b.p.z), want = p.k === 'slinger' ? .5 : .9, x = P.x + Math.sin(u) * want + -fz * sd * 1.35, z = P.z + Math.cos(u) * want + fx * sd * 1.35; if (this.mv || this.p.distanceTo(P) > 3.4 || l < 2 || inway) sp = go(x, z, 4.2, .3, .2); }
    if (!sp) { sp = this.aside(dt); this.head(face, dt); } this.R.st = 'fight';
    if (this.cd < 0 && !this.due) {
      const ready = p.k === 'lancer' ? l < 2.2 + (b.r || .4) : p.k === 'shield' ? l < 1.25 + (b.r || .4) : p.k === 'slinger' ? l < 11 && B.see(b, this.R.headPos(V3()), 12) : false; if (ready) { this.cd = gap(p) * (.88 + Math.random() * .24); this.R.blow = 1; this.R.blowT = p.k === 'slinger' ? .95 : p.k === 'lancer' ? .75 : .7; this.due = { b, t: p.k === 'slinger' ? .74 : p.k === 'lancer' ? .27 : .28 }; if (p.k !== 'slinger') sfx('swish', .7); }
    }
    return sp;
  }
  // The blow has arrived
  hit(b, k = 1) {
    const p = this.go, B = this.m.beasts; if (!B || b.gone || !(b.hp > 0)) return; const m = B.mid(b), n = B.F.power(false) * 1.3 /* moves.js, MORE */ * force(p) * k * warmth(this.m, this.p) * (b.st === 'dazed' ? 1.5 : 1) * (b.big || b.k === 'king' || b.boss ? .8 : 1) * (b.dim ?? 1); this.spend(1); b.hp -= n; b.jolt = 1; sfx(b.flesh ? 'squelch' : b.wood ? 'chop' : p.k === 'shield' ? 'boom2' : 'shell', .6); B.spark(m, 10, [7, 5, 2.4], 4);
    if (im(p, 'edge')) { b.burnV = Math.max(b.burn > 0 ? b.burnV : 0, n * .14 * deep()); b.burn = 3; } if (im(p, 'shard')) { b.cold = (this.m.t || 0) + 3; b.ck = Math.max(b.ck || 0, .3 * deep()); }
    if (im(p, 'spark') && k === 1) { const c = this.foes().find(o => o !== b && o.p.distanceTo(b.p) < 5); if (c) { const to = B.mid(c); for (let i = 0; i < 12; i++) B.spark(V3().lerpVectors(m, to, i / 11), 2, [3, 5, 9], .8); sfx('shard', .5); this.hit(c, .5 * deep()); } }
    if (b.hp <= 0) { B.kill(b); this.b = null; return; } if (p.k === 'shield' && b.st !== 'dazed' && !(b.st === 'wind' && b.t > b.tell0)) { b.stun = (b.stun || 0) + (b.big ? .10 : .30); if (b.stun >= 1) { b.stun = 0; B.daze(b, 1); } }
  }
  throw(b) { const M = this.m, B = M.beasts, a = this.R.headPos(V3()); a.y += .28; const s = this.R.tool.userData.ball[0], o = new THREE.Mesh(s.geometry, this.R.glow), h = new THREE.Sprite(this.R.haloM); h.scale.setScalar(.34); o.add(h); o.position.copy(a); M.scene.add(o); this.shot = { o, a, b, t: 0, d: Math.max(.12, a.distanceTo(B.mid(b)) / 19) }; sfx('swish'); }
  tick(dt, quiet) {
    const w = this.w, P = w.pos, p = this.p, R = this.R, g = this.go; this.t += dt; this.cd -= dt; this.bl -= dt; if (this.st === 'down') { R.st = 'down'; R.on = 0; R.sp = 0; R.update(dt); return; }
    if (P.distanceTo(this.lp) > 3.4) this.beside(); else if (Math.hypot(P.x - this.lp.x, P.z - this.lp.z) > .3 || Math.abs(P.y - this.lp.y) > .5) { if (w.ground !== false) this.trail.push(P.clone()); this.lp.copy(P); if (this.trail.length > 90) this.trail.shift(); }
    let sp = 0; R.st = null; if ((this.mine || this.wild) && this.m.beasts && !quiet && (this.think -= dt) < 0) { this.think = .25; this.mind(); }
    if (this.jump) { const j = this.jump; j.t += dt / .16; const k = clamp(j.t); p.set(lerp(j.a.x, j.x, k), lerp(j.a.y, j.y, k), lerp(j.a.z, j.z, k)); R.st = 'fight'; if (k >= 1) this.jump = null; }
    else if (this.st === 'fight') sp = this.fight(dt);
    else if (this.st === 'back' && p.distanceTo(P) < Math.min(2.4, this.gap) && !(this.mine && this.m.d((p.x + P.x) / 2, (p.y + P.y) / 2 + 1, (p.z + P.z) / 2) > -.25)) { this.st = 'with'; this.trail = [P.clone()]; this.bad = this.bk = 0; }
    else if (this.st === 'back') { const v = this.trail[0] || P, r = this.step(v.x, v.z, 5.0, dt); sp = r || 0; if (r === 0 || Math.hypot(v.x - p.x, v.z - p.z) < .3) { this.st = 'with'; this.bad = this.bk = 0; } else if ((this.bk = (this.bk || 0) + dt) > 4 || r === null && (this.bad = (this.bad || 0) + dt) > .8 || p.distanceTo(P) > 15) { this.bad = this.bk = 0; this.warp(); } }
    else { // in your footsteps
      let len = 0, q = p; for (const v of this.trail) { len += Math.hypot(v.x - q.x, v.z - q.z); q = v; } const over = len - this.gap; if (this.stay && P.distanceTo(this.stay) > .6) this.stay = null; /* it made room for somebody: it stays there until you walk on */ if (!this.stay && over > .12 && this.trail.length) { const mx = (w.run || 6.2) * 1.16; sp = Math.min(mx, over * 2.4); let go = Math.min(sp * dt, over); while (go > 0 && this.trail.length) { const v = this.trail[0], l = Math.hypot(v.x - p.x, v.z - p.z); if (l <= go + .01) { p.copy(v); this.trail.shift(); go -= l; } else { const y = lerp(p.y, v.y, go / l); this.head(Math.atan2(v.x - p.x, v.z - p.z), dt); p.x += (v.x - p.x) / l * go; p.z += (v.z - p.z) / l * go; p.y = y; go = 0; } } if (len > 17) this.beside(); }
      // you come back towards it: it steps out of the way
      sp = Math.max(sp, this.aside(dt));
    } this.sp = sp;
    if (this.due && (this.due.t -= dt) < 0) { const b = this.due.b; this.due = null; if (g.k === 'slinger') this.throw(b); else if (Math.hypot(b.p.x - p.x, b.p.z - p.z) < 3 + (b.r || .4)) this.hit(b); }
    if (this.shot) { const s = this.shot, B = this.m.beasts; s.t += dt; const k = clamp(s.t / s.d), to = B.mid(s.b); s.o.position.lerpVectors(s.a, to, k); s.o.position.y += Math.sin(k * PI) * .35; if (Math.random() < dt * 60) this.m.sparks?.add?.(s.o.position.x, s.o.position.y, s.o.position.z, 0, 0, 0, { life: .3, size: .02, c: R.col.toArray().map(v => v * 3) }); if (k >= 1) { s.o.removeFromParent(); this.shot = null; this.hit(s.b); } }
    if (g.k === 'lamper') this.nurse(dt);
    if (this.t - (this.hurtT ?? -99) > 6 && this.st !== 'fight' && this.hp < this.max) { this.hp = Math.min(this.max, this.hp + dt * this.max * .012 * (1 + sk('ofeet'))); g.hl = clamp(this.hp / this.max); }
    this.still = sp > .15 ? 0 : this.still + dt; if (this.st === 'with' && this.still > .5 && p.distanceTo(P) < 5) { const a = Math.atan2(P.x - p.x, P.z - p.z); if (Math.abs(turn(a - this.yaw)) > .9) this.head(a, dt * .35); R.look = tmp.set(P.x, P.y + 1.6, P.z).clone(); } else R.look = null;
    this.vy = damp(this.vy ?? p.y, p.y, 15, dt); if (Math.abs(this.vy - p.y) > 1.2) this.vy = p.y; R.sp = damp(R.sp, sp, 9, dt); R.root.position.set(p.x, this.vy, p.z); R.yaw = this.yaw; R.on = 1; R.update(dt); R.root.visible = Math.hypot(P.x - p.x, P.z - p.z) > .5 || Math.abs(P.y - p.y) > 2;
    if (g.k === 'lamper' && this.mine && !this.m.off) { const k = clamp(1.7 - P.distanceTo(p) / 6) * .6; if (k > 0 && this.m.head) { this.m.head.intensity *= 1 + k * .22; this.m.fill.intensity += .2 + .9 * k; } }
  }
  // The lamp-bearer: it gives you back what they have taken, and it makes no difference between you, your animals and other golems
  nurse(dt) { const F = this.m.beasts?.F, g = this.go; if (!F || F.out || this.cd > 0) return; const fight = this.st === 'fight', low = F.hp < F.max * (fight ? .92 : .8), o = L.find(q => q !== this && q.st !== 'down' && q.hp < q.max * .7); if (!low && !o || this.p.distanceTo(this.w.pos) > 7) return; this.cd = gap(g) * (fight ? 1 : 1.5); this.R.blow = 1; this.R.blowT = 1.3; const v = heals(g); if (low) { F.heal(F.max * v); const P = this.w.pos; for (let i = 0; i < 18; i++) { const a = Math.random() * TAU; this.m.sparks?.add?.(P.x + Math.cos(a) * .55, P.y + .4 + Math.random(), P.z + Math.sin(a) * .55, 0, .5, 0, { life: 1, size: .013, c: [3, 2.6, 1.3] }); } } if (o) { o.hp = Math.min(o.max, o.hp + o.max * v * 1.5); o.go.hl = o.hp / o.max; } sfx('chirp', .4); this.spend(1); }
}

// ---------- all of them ----------
export function leave() { for (const g of L) { g.free(); g.drop(); } if (L[0]?.m.guards) L[0].m.guards = null; L = []; hud.guards?.(null); }
// Called whenever you come into a place, before the first picture of it. In rooms with a ceiling they wait outside
export function place(m, mode) { leave(); if (!m?.w || !m.scene || !['mine', 'forest', 'hollin', 'alder', 'city', 'garden', 'dun', 'shore', 'farm'].includes(mode)) return; try { coming().forEach((p, i) => L.push(new Guard(m, mode, p, i))); } catch (e) { console.error(e); leave(); } if (L.length) m.guards = { aim, block, won, list: here }; was = key(); }
// Something hits you, or thinks that it does. True: one of them has taken it
function aim(from, d) { const g = L.find(q => q.st !== 'down' && q.m.beasts?.L.some(b => b.p === from && b.tar === q) && Math.hypot(from.x - q.p.x, from.z - q.p.z) < Math.hypot(from.x - q.w.pos.x, from.z - q.w.pos.z) + .5); if (!g) return false; g.suffer(d, from); g.spend(.6); return true; }
function block(from, d) { return L.some(q => q.block(from, d)); }
export function tick(dt, quiet) { if (!L.length) return; if (L[0].m !== G.cur) return leave(); dt = Math.min(dt, .05); for (const g of L) g.tick(dt, quiet); const m = L[0].m; if (fresh > 0 && !quiet && !L[0].foes(12).length && (fresh -= dt) <= 0) hooks.first(); hud.guards?.(m.beasts && ['mine', 'forest'].includes(G.mode) ? L.map(g => [g.go.nm, Math.ceil(g.hp / g.max * 40) / 40, Math.ceil(g.go.mana / g.go.max * 40) / 40, g.st === 'down' ? 1 : 0]) : null); }
const key = () => coming().map(p => p.id).join(); let was = ''; onChange(k => { if (k === 'load') { was = ''; return leave(); } if (k === 'golem' && G?.cur?.w && !G.busy && !L.some(g => g.st === 'down') && key() !== was) { was = key(); place(G.cur, G.mode); } });
// Something has been beaten while they were with you: all of them learn from it, also the ones that kneel
export const hooks = { first: () => { } }; let fresh = 0; export function won(big) { if (S.sq?.wall === 2) fresh = 1.6; for (const g of L) GO.learn(g.go, (big ? 12 : 1.2) * (sk('both42') ? 1.3 : 1)); }
void changed;