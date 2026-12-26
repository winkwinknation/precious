// The clockwork animals: where their drawings come from, what each of them does for you, and how they follow you about. What they look like and how they move is in petrig.js.
// They are made at the clock bench like everything else that ticks, but they are never sold. One of them can come with you (S.worn.pet), the others wait in the basket.
import { THREE, V3, PI, TAU, clamp, damp, lerp } from './core.js';
import { S, changed, onChange, GEMS, METALS, earn, itemName, alloy } from './state.js';
import { DESIGNS } from './designs.js';
import { PETS, Rig } from './petrig.js';
import { sk } from './skills.js';
import { hooks as wearHooks, put, off, alone, say } from './wear.js';
import { wrecked, ENCH, EL, elOf } from './enchant.js';
import { hooks as room } from './clockroom.js';
import { el, btn, toast, crowns, close } from './ui.js';
import { sfx } from './audio.js';
import * as P from './panels.js';

let G = null; export const bind = g => { G = g; };
const s1 = v => Math.round(v), far = 1; void far;
// hit: how hard it bites, compared with your own weapon. gap: seconds between two bites. see: how far it notices things, in metres, for a badly and a perfectly made one
const KIT = {
  cat: { n: 'cat', hit: .2, gap: 1.2, see: [10, 24], names: ['Minute', 'Pivot', 'Whiskers', 'Tock', 'Copper', 'Velvet'] },
  mouse: { n: 'mouse', hit: .08, gap: .9, names: ['Crumb', 'Second', 'Button', 'Screw', 'Pip'] },
  beetle: { n: 'beetle', hit: .22, gap: 1.5, see: [11, 27], names: ['Plier', 'Stag', 'Bruno', 'Clamp', 'Major'] },
  owl: { n: 'owl', hit: .18, gap: 1.6, see: [18, 44], names: ['Midnight', 'Pendulum', 'Agatha', 'Lens', 'Hush'] },
  tortoise: { n: 'tortoise', hit: .15, gap: 2.2, names: ['Hour', 'Duchess', 'Mossy', 'Anvil', 'Sunday'] },
  hound: { n: 'hound', hit: .42, gap: 1.05, see: [12, 26], names: ['Bolt', 'Ranger', 'Ratchet', 'Bellows', 'Hunter'] },
  dragon: { n: 'dragon', hit: .4, gap: 1.7, reach: 5, names: ['Ember', 'Cinder', 'Regulus', 'Furnace', 'Marigold'] },
};
const str = q => clamp(.25 + .85 * q), see = (d, q) => { const [a, b] = KIT[d].see; return lerp(a, b, str(q)) * (1 + .15 * sk('kpaw') + .25 * sk('both26')); }, deepK = () => G?.mode === 'mine' && G.cur?.L?.under ? sk('both25') : 0, bite = (d, q) => KIT[d].hit * (.6 + .5 * q) * (1 + .12 * sk('kbite')) * (1 + .2 * deepK()), load = q => .12 + .12 * q;
// What its enchantments add, as a share: en(it, 'pbite') is .3 for 30% (enchant.js)
let EN = new WeakMap(); onChange(() => { EN = new WeakMap(); }); const en = (it, b) => { if (!it.en?.length) return 0; let T = EN.get(it); if (!T) EN.set(it, T = Object.fromEntries(alone(it))); return (T[b] || 0) / 100; };
// Who is with you: one of them, or two once you have learned how
export const out = () => [S?.worn?.pet?.it, sk('kpair') ? S?.worn?.pet2?.it : null].filter(Boolean), cur = () => out()[0] || null, isOut = it => out().some(p => p.id === it.id), bagK = () => out().reduce((a, p) => a + (p.design === 'tortoise' ? load(p.q) : 0), 1), nick = it => it.nm || `Your ${KIT[it.design].n}`;

// ---------- drawings ----------
export const any = () => !!((S.schem || []).length || (S.pets || []).length), known = () => (S.schem || []).filter(k => PETS[k]), have = d => (S.pets || []).some(p => p.design === d);
export function learn(k, how = '') { S.schem ||= []; if (!PETS[k] || S.schem.includes(k)) return false; S.schem.push(k); toast(`You have the drawings for ${an(k)} now.${how || ' You can build it at the clock bench.'}`, 'good', 9000); return true; }
export const an = k => { const n = PETS[k].name.toLowerCase(); return `${/^[aeiou]/.test(n) ? 'an' : 'a'} ${n}`; };
// What could still turn up somewhere else. far: how deep the mine is, or how well you are known in the harbour, from 0 to 11
const AT = { mouse: 0, beetle: 1, owl: 2, tortoise: 2, hound: 3, dragon: 6 }; export const PRICE = { mouse: 9000, beetle: 34000, owl: 60000, tortoise: 72000, hound: 95000, dragon: 420000 };
export const could = deep => S.own.clocks ? Object.keys(AT).filter(k => !(S.schem || []).includes(k) && AT[k] <= deep && (k !== 'mouse' || (S.schem || []).includes('cat'))) : [];
const FIND = { iron: .012, vault: .07, cache: .12, coffer: .05 }; export function inChest(kind, level) { const L = could(level); return L.length && Math.random() < (FIND[kind] || 0) * (1 + .3 * sk('papers')) ? L[Math.floor(Math.random() * L.length)] : null; }
export const aboard = (r, deep) => { const L = could(deep); return L.length && r() < .4 ? L[Math.floor(r() * L.length)] : null; };

// ---------- what they do ----------
const pc = v => `${Math.round(v * 100)}%`, FR = v => v > .45 ? 'almost half as hard as you' : v > .3 ? 'a third as hard as you' : v > .17 ? 'a fifth as hard as you' : 'only a little';
export function lines(d, q, far = 0) {
  const m = d => s1(see(d, q) * (1 + far)), L = { cat: ['In the mine', `Finds the nearest gem, up to ${KIT[d].see ? m(d) : 0} metres away`], beetle: ['In the mine', `Finds the best vein of ore, up to ${KIT[d].see ? m(d) : 0} metres away`], owl: ['In the mine', `Finds chests and everything else worth a look, up to ${KIT[d].see ? m(d) : 0} metres away`], mouse: ['In the mine', `Brings you coins that other people have lost, ${trips(q)} times on a trip`], tortoise: ['In the mine', `Carries ${pc(load(q))} of what fits in your bag on top of it`], hound: ['In the mine', `Hears creatures that are hiding, up to ${KIT[d].see ? m(d) : 0} metres away`], dragon: ['In the mine', 'Breathes fire at anything that comes near you, from five metres away'] }[d];
  return [['Goes', 'With you, wherever you walk'], L, ['In a fight', `Hits ${FR(bite(d, q))}`]];
}
export const sayAll = it => [...lines(it.design, it.q, en(it, 'psee')).slice(1).map(([a, b]) => `${a}: ${b[0].toLowerCase()}${b.slice(1)}`), ...alone(it).filter(([b]) => b !== 'psee').map(([b, v]) => say(b, v))];
wearHooks.pet = sayAll; const trips = q => 2 + Math.round(3 * q);

// ---------- names, the basket and the book ----------
export function name(it, then) {
  let i = Math.floor(Math.random() * 5); const L = KIT[it.design].names, f = el('input'); f.type = 'text'; f.maxLength = 16; f.value = it.nm || L[i % L.length]; f.setAttribute('aria-label', 'Name'); const ok = () => { it.nm = f.value.trim().slice(0, 16) || undefined; if (!it.nm) delete it.nm; changed('wear'); G.save(); close(true); then?.(); };
  P.sheet('What is it called?', PETS[it.design].name, () => [el('div', 'bigpic', P.pic.item(it)), el('div', 'field', f), el('div', 'acts', btn('That\u2019s its name', ok, { pri: 1 }), btn('Another idea', () => { f.value = L[++i % L.length]; }))], { size: 'small' });
}
export function basket() {
  P.sheet('Your animals', () => S.pets.length ? sk('kpair') ? 'Two of them can come with you' : 'One of them can come with you' : 'Nobody here yet', draw => {
    if (!S.pets.length) return el('p', 'note', 'You have the drawings, but you haven\u2019t built one yet. You can do that at the clock bench, under Animals.');
    return P.rows(...S.pets.map(it => { const on = isOut(it); return P.row(it.nm || itemName(it), `${it.nm ? itemName({ ...it, nm: undefined }) + '. ' : ''}${sayAll(it).join('. ')}.`, P.pic.item(it), el('div', 'acts', on ? btn('Leave it here', () => { off(S.worn.pet?.it.id === it.id ? 'pet' : 'pet2'); sfx('set'); draw(); }) : btn('Take it with you', () => { put(it, sk('kpair') && S.worn.pet?.it && !S.worn.pet2?.it ? 'pet2' : 'pet'); sfx('set'); toast(`${nick(it)} is coming with you.`, 'good', 3000); draw(); }, { pri: 1 }), btn('Name', () => name(it, basket)), btn('Take apart', () => apart(it)))); }), S.own.table ? el('p', 'note', 'You can put enchantments on your animals, too, at the table in the glasshouse.') : null);
  }, { size: 'mid' });
}
function apart(it) { P.sheet(`Take ${it.nm || 'it'} apart?`, itemName(it), () => [el('p', 'note', 'You get the stones and most of the metal back, but not the brass.' + (it.en?.length ? ' Its enchantments are lost.' : '') + ' You can always build a new one.'), el('div', 'acts', btn('Keep it', () => basket(), { pri: 1 }), btn('Take it apart', () => { for (const s of ['pet', 'pet2']) if (S.worn[s]?.it.id === it.id) off(s); const w = wrecked(it); S.stones.push(...w.gems.filter(Boolean)); S.ingots.push(w.bar); S.pets = S.pets.filter(p => p !== it); changed('stock'); changed('wear'); sfx('set'); toast('You have the stones and the metal back.', '', 4000); basket(); }))], { size: 'small' }); }
export function book() { const L = known(); return el('div', '', L.length ? P.grid(...L.map(k => P.kit.cell(P.pic.item({ design: k, comp: { cu: .7, sn: .3 }, trim: { ag: 1 }, gems: [], q: .8 }), PETS[k].name, `${PETS[k].blurb} ${PETS[k].mass} grams.`, null, null))) : null, el('p', 'note', L.length >= Object.keys(PETS).length ? 'You have the drawings for all of them.' : `You have the drawings for ${L.length} of ${Object.keys(PETS).length}. Nobody in the city sells the others. Sometimes there are some on the trading ship, and sometimes in old chests, a long way down in the mine.`)); }
// A finished one
export function made(it) { S.pets ||= []; it.pet = 1; S.pets.push(it); S.stat.pets = (S.stat.pets || 0) + 1; if (!S.worn.pet?.it) put(it, 'pet'); else if (sk('kpair') && !S.worn.pet2?.it) put(it, 'pet2'); setTimeout(() => name(it, () => toast(`${nick(it)} ${isOut(it) ? 'is coming with you' : 'is waiting in the basket in the clock workshop'}. You can change that under What you wear.`, 'good', 8000)), 900); }
export function morning() { }

// ---------- following you ----------
const CALM = new Set(['hide', 'roam', 'dead', 'flee', 'tame', 'stand', 'chest', 'under', 'gone']), turn = a => Math.atan2(Math.sin(a), Math.cos(a)), tmp = V3();
// The lamp on your head is very close and very bright, so in the mine their metal is darker and duller, or they would shine like lamps themselves
const DIM = new Map(); const dim = g => g.traverse(o => { if (!o.isMesh || !o.material?.isMeshStandardMaterial) return; let m = DIM.get(o.material); if (!m) { m = o.material.clone(); const k = m.metalness > .5 ? .16 : .4; m.color.multiplyScalar(k); m.roughness = Math.max(m.roughness, .52); m.onBeforeCompile = o.material.onBeforeCompile; m.customProgramCacheKey = o.material.customProgramCacheKey; DIM.set(o.material, m); } o.material = m; });
// An animal with enchantments has a faint light around it, in the colour of its element. With a lantern heart it is a bright and warm one
let HT = null; const HM = {}; /* kept for good: a place may still be getting ready when the animal is gone again */ const haloMap = () => HT ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,.75)'); g.addColorStop(.35, 'rgba(255,255,255,.26)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })();
function halo(it, D) { if (!it.en?.length) return null; const gl = en(it, 'pglow'), E = ENCH[it.en[it.en.length - 1].id], c = gl ? 0xffc878 : EL[elOf(E)[0]].c, s = new THREE.Sprite(HM[c] ||= new THREE.SpriteMaterial({ map: haloMap(), color: c, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); s.scale.setScalar(D.real * (gl ? 4.2 : 2.7) + .18); s.userData.k = gl ? .5 : .24; s.userData.h = D.real * .5; s.renderOrder = 4; return s; }
class Follower {
  constructor(m, mode, it, i = 0) {
    this.m = m; this.w = m.w; this.it = it; this.i = i; this.d = it.design; this.K = KIT[this.d]; this.D = PETS[this.d]; this.mine = mode === 'mine'; this.wild = mode === 'forest' || mode === 'hollin'; this.R = new Rig(it); this.gap = .75 + this.D.real * 1.5 + i * 1.15; this.p = V3(); this.yaw = 0; this.st = 'with'; this.t = 0; this.still = 3; this.trail = []; this.fh = 0; this.spd = 0; this.sl = 0; this.act = 0; this.cd = 0; this.think = 1; this.fly = this.d === 'owl'; this.left = (this.d === 'mouse' ? trips(it.q) : 0) + (en(it, 'pcoin') ? Math.max(1, Math.round(en(it, 'pcoin'))) : 0); this.nx = 45 + Math.random() * 40; this.gx = this.mine && Math.random() < 1 - (1 - (i ? 0 : [0, .25, .5][sk('kfetch')])) * (1 - en(it, 'pstone')) ? 60 + Math.random() * 140 : 1e9; if (this.mine) dim(this.R.root); this.halo = halo(it, this.D); this.beside(); m.scene.add(this.R.root); if (this.halo) m.scene.add(this.halo);
  }
  // When you arrive somewhere, it is already there, a little to the side
  beside() { const w = this.w, a = w.yaw, y0 = this.mine ? this.m.floorY(w.pos.x, w.pos.y + .3, w.pos.z) + .05 : w.pos.y, /* you may still be in the air when you get there */ f = [[-.95, 1.5], [.95, 1.5], [0, 1.3], [0, 2.2], [-.8, .6], [.8, .6], [0, -1.4], [-.9, -.8], [.9, -.8], [0, 3], [0, .4]].slice(this.i), g = this.gap / 1.2, free = (x, z) => F.every(o => o === this || o.m !== this.m || Math.hypot(o.p.x - x, o.p.z - z) > .35 + o.D.real * .7 + this.D.real * .7); for (const [x, z] of f) { const X = w.pos.x + (Math.cos(a) * x - Math.sin(a) * z) * g, Z = w.pos.z + (-Math.sin(a) * x - Math.cos(a) * z) * g, y = this.ground(X, y0, Z); if (y === null || !free(X, Z)) continue; this.p.set(X, y, Z); break; } const mid = V3(w.pos.x, y0, w.pos.z); if (!this.p.lengthSq()) this.p.copy(mid); this.yaw = a + PI + .5; this.trail = [this.p.clone(), mid]; this.vy = this.p.y; this.st = 'with'; this.lp = w.pos.clone(); }
  ground(x, y, z) { if (this.wild) { const g = this.m.floor(x, z); return this.m.d?.(x, g + .5, z) > -.1 ? null : g; } if (!this.mine) return y; const g = this.m.foot(x, y, z); return Number.isFinite(g) && Math.abs(g - y) < .9 ? g : null; }
  drop() { this.R.dispose(); this.halo?.removeFromParent(); if (this.m.petMarks) this.m.petMarks = null; this.R.root.removeFromParent(); }
  tick(dt, quiet) {
    const w = this.w, P = w.pos, p = this.p, R = this.R; this.t += dt; if (this.act > 0) this.act = Math.max(0, this.act - dt / .5); this.cd -= dt;
    if (P.distanceTo(this.lp) > 3.4) this.beside(); else if (Math.hypot(P.x - this.lp.x, P.z - this.lp.z) > .3 || Math.abs(P.y - this.lp.y) > .5) { if (w.ground !== false) this.trail.push(P.clone()); this.lp.copy(P); if (this.trail.length > 90) this.trail.shift(); }
    const hs = Math.hypot(w.vel?.x || 0, w.vel?.z || 0); let sp = 0, up = 0; if (this.st === 'down') { this.dt -= dt; if (this.dt < 0) { this.st = 'back'; sfx('tick'); } }
    if ((this.mine || this.wild && this.m.beasts) && !quiet && (this.think -= dt) < 0) { this.think = .3; this.mind(dt); }
    if (this.st === 'with') {
      let len = 0, q = p; for (const v of this.trail) { len += Math.hypot(v.x - q.x, v.z - q.z); q = v; } const over = len - this.gap; if (over > .12 && this.trail.length) { const max = (this.w.run || 6.2) * 1.18; sp = Math.min(max, over * 2.6); let go = Math.min(sp * dt, over); while (go > 0 && this.trail.length) { const v = this.trail[0], l = Math.hypot(v.x - p.x, v.z - p.z); if (l <= go + .01) { p.copy(v); this.trail.shift(); go -= l; } else { const y = lerp(p.y, v.y, go / l); this.head(Math.atan2(v.x - p.x, v.z - p.z), dt); p.x += (v.x - p.x) / l * go; p.z += (v.z - p.z) / l * go; p.y = y; go = 0; } } if (len > 16) this.beside(); }
    } else if (this.st === 'go' || this.st === 'fight' || this.st === 'fetch') sp = this.errand(dt); else if (this.st === 'back') { const v = this.trail[0] || P; const r = this.walk(v.x, v.z, 5.4 * (this.D.real < .2 ? .8 : 1), dt); sp = this.spd; if (r === true || Math.hypot(v.x - p.x, v.z - p.z) < .3) this.st = 'with'; else if (r === null && (this.bad = (this.bad || 0) + dt) > .8 || p.distanceTo(P) > 15) { this.bad = 0; this.warp(); } }
    this.spd = sp; this.still = sp > .15 || hs > .4 ? 0 : this.still + dt; if (this.p.distanceTo(P) < 4 && this.still > .6 && this.st === 'with') { up = 1; const a = Math.atan2(P.x - p.x, P.z - p.z); if (Math.abs(turn(a - this.yaw)) > 1.0) this.head(a, dt * .4); }
    const a = Math.atan2(P.x - p.x, P.z - p.z), fl = this.fly && (this.still < 1.4 || this.st !== 'with'); this.fh = damp(this.fh, fl ? 1.25 : 0, 3.2, dt); const tilt = sp > .3 ? clamp((p.y - (this.py ?? p.y)) / Math.max(.01, sp * dt), -.8, .8) : 0; this.sl = damp(this.sl, fl ? 0 : Math.atan(tilt), 6, dt); this.py = p.y; this.vy = damp(this.vy ?? p.y, p.y, 16, dt); if (Math.abs(this.vy - p.y) > 1.2) this.vy = p.y;
    R.root.position.set(p.x, this.vy + this.fh, p.z); R.root.rotation.set(-this.sl, this.yaw, 0, 'YXZ'); R.update(dt, { sp: this.st === 'fight' && sp < .3 ? 0 : sp, sit: this.still > 1.6 && this.st === 'with' || this.st === 'go' && sp < .1 && this.still > .5, look: up ? turn(a - this.yaw) : this.eye ?? 0, up: up ? clamp((P.y + 1.5 - p.y) / 3, -.2, .55) : 0, fly: fl || this.fh > .35, act: this.act, down: this.st === 'down' });
    if (this.halo) { const h = this.halo, u = h.userData; h.position.set(p.x, this.vy + this.fh + u.h, p.z); h.material.opacity = u.k * (.8 + .2 * Math.sin(this.t * 1.7 + this.i * 2)) * (this.mine ? 1 : .7); }
    if (this.mine && !this.m.off) { const g = en(this.it, 'pglow') * clamp(1.6 - P.distanceTo(p) / 7); if (g > 0) { this.m.head.intensity *= 1 + g * .3; this.m.fill.intensity += .25 + 1.1 * g; } }
  }
  head(a, dt) { this.yaw += turn(a - this.yaw) * (1 - Math.exp(-9 * dt)); }
  warp() { this.trail = this.trail.slice(-6); const v = this.trail[0] || this.w.pos; this.p.copy(v); this.st = 'with'; this.vy = v.y; }
  // One step over the rough floor of the mine. true: there. null: no way through
  walk(x, z, sp, dt) {
    const p = this.p, l = Math.hypot(x - p.x, z - p.z); if (l < .12) return true; const a0 = Math.atan2(x - p.x, z - p.z), d = Math.min(l, sp * dt); this.sd ||= 1; for (const k of [0, .5, -.5, 1.05, -1.05, 1.6, -1.6]) { const a = a0 + k * this.sd, y = this.ground(p.x + Math.sin(a) * (d + .2), p.y, p.z + Math.cos(a) * (d + .2)); if (y === null) continue; if (Math.abs(k) > 1.2) { this.stk = (this.stk || 0) + dt; if (this.stk > .7) { this.sd *= -1; this.stk = 0; return null; } } else this.stk = 0; p.x += Math.sin(a) * d; p.z += Math.cos(a) * d; p.y = this.ground(p.x, p.y, p.z) ?? p.y; this.head(a, dt); this.spd = sp; return false; } this.spd = 0; return null;
  }
  // ---------- in the mine ----------
  foe() { const B = this.m.beasts; if (!B) return null; let b0 = null, bd = 8.5; for (const b of B.L) { if (b.gone || !(b.hp > 0) || CALM.has(b.st)) continue; const d = Math.min(b.p.distanceTo(this.p), b.p.distanceTo(this.w.pos) + 1); if (d < bd && Math.abs(b.p.y - this.p.y) < 3.2) { bd = d; b0 = b; } } return b0; }
  far(d) { return see(d, this.it.q) * (1 + en(this.it, 'psee')); }
  gem() { let g = null, bd = this.far('cat'); for (const q of this.m.gems) { if (q.state || q.sh || Math.abs(q.p.y - this.w.pos.y - 1) > 4.6) continue; const d = q.p.distanceTo(this.w.pos); if (d < bd) { bd = d; g = q; } } return g && { p: g.p, d: bd, t: GEMS[g.gem].name.toLowerCase(), o: g, ok: () => !g.state }; }
  vein() { let g = null, bv = 0; const R = this.far('beetle'), c = this.vc ||= V3(); for (const v of this.m.veins || []) { if (!METALS[v.k]) continue; c.addVectors(v.a, v.b).multiplyScalar(.5); const d = c.distanceTo(this.w.pos); if (d > R || Math.abs(c.y - this.w.pos.y - 1) > 4.6 || !(this.m.d(c.x, c.y, c.z) > 0)) continue; const s = METALS[v.k].price * (1 - .6 * d / R); if (s > bv) { bv = s; g = { p: c.clone(), d, t: METALS[v.k].name.toLowerCase(), o: v, ok: () => this.m.d(g.p.x, g.p.y, g.p.z) > 0 }; } } return g; }
  find() { const n = this.m.finds?.nearest(this.w.pos, this.far('owl'), 1); return n && { p: n.f.p, d: n.d, t: 'something over there', o: n.f, ok: () => !n.f.done && !n.f.gone }; }
  lurk() { const B = this.m.beasts; if (!B) return null; let g = null, bd = this.far('hound'); for (const b of B.L) { if (b.gone || !(b.hp > 0) || !['hide', 'under', 'roam'].includes(b.st)) continue; const d = b.p.distanceTo(this.w.pos); if (d < bd && Math.abs(b.p.y - this.w.pos.y) < 4) { bd = d; g = b; } } return g && { p: g.p, d: bd, t: 'a creature is hiding there', o: g, ok: () => ['hide', 'under', 'roam'].includes(g.st) }; }
  spy() { return this.d === 'cat' ? this.gem() : this.d === 'beetle' ? this.vein() : this.d === 'owl' ? this.find() : this.d === 'hound' ? this.lurk() : null; }
  marks(put) { const k = this.seen; if (k && k.ok()) { const d = k.p.distanceTo(this.w.pos); put(k.p, `${nick(this.it)}: ${k.t}, ${Math.round(d)} m`, 1); } }
  mind() {
    if (this.st === 'down') return; const b = this.foe(); if (b) { if (this.st !== 'fight' || this.b !== b) { this.b = b; this.st = 'fight'; this.ft = 0; } return; } if (this.st === 'fight') { this.st = 'back'; this.b = null; } if (this.wild) return;
    if ((this.sc = (this.sc || 0) - .3) < 0) { this.sc = 1.2; const was = this.seen?.o; this.seen = this.spy(); if (this.seen && this.seen.o !== was && this.d === 'hound' && this.seen.d < 14) { sfx('skit'); this.act = 1; if (!S.seen.hound1) { S.seen.hound1 = 1; toast(`${nick(this.it)} has heard something. Look at the compass at the top.`, 'good', 7000); } } if (this.seen && !S.seen.pet1) { S.seen.pet1 = 1; toast(`${nick(this.it)} has found something. The compass at the top shows you where.`, 'good', 8000); } }
    const k = this.seen, P = this.w.pos; if (this.st === 'with' && k && this.d !== 'hound' && k.ok() && k.d < 6.5 && this.still > .4 && (this.no !== k.o || this.t > this.not)) { this.st = 'go'; this.goal = k; this.gt = 0; } if (this.st === 'go' && (!this.goal.ok() || P.distanceTo(this.p) > 8.5)) this.st = 'back';
    if (this.st === 'with' && (this.left > 0 && this.t > this.nx || this.t > this.gx)) { this.st = 'fetch'; this.gt = 0; this.stone = this.t > this.gx; if (this.stone) this.gx = 1e9; const a = Math.random() * TAU; this.goal = { p: V3(this.p.x + Math.sin(a) * 6, this.p.y, this.p.z + Math.cos(a) * 6) }; }
  }
  errand(dt) {
    this.gt = (this.gt || 0) + dt; const p = this.p;
    if (this.st === 'fetch') { const r = this.gt < 2.2 ? this.walk(this.goal.p.x, this.goal.p.z, 5, dt) : true; if (this.gt > 4 && this.stone) { this.stone = 0; const g = this.m.petStone?.(); if (g) { sfx('gem'); toast(`${nick(this.it)} has brought you something.`, 'good', 3600); this.m.o.onGem(g); } this.st = 'back'; } else if (this.gt > 4) { this.left--; this.nx = this.t + 50 + Math.random() * 45; const lv = this.m.L?.eq ?? this.m.o.level ?? 0, n = Math.max(3, Math.round((9 + 5.5 * Math.pow(lv, 1.7)) * (.6 + .8 * this.it.q) * (.7 + Math.random() * .6))); earn(n); sfx('coins', 2); toast(`${nick(this.it)} has found ${crowns(n)}.`, 'coin', 3200); this.st = 'back'; } return r === true ? 0 : this.spd; }
    if (this.st === 'go') { const g = this.goal.p, l = Math.hypot(g.x - p.x, g.z - p.z), stop = this.fly ? .9 : .5 + this.D.real; if (l > stop) { const r = this.walk(g.x, g.z, 2.6, dt); if (r === null) { this.no = this.goal.o; this.not = this.t + 25; this.eye = 0; this.st = 'back'; return 0; } return this.spd; } this.head(Math.atan2(g.x - p.x, g.z - p.z), dt); if (this.d === 'beetle' && this.cd < 0) { this.cd = 1.3; this.act = 1; sfx('tick'); } return 0; }
    // a fight
    const b = this.b, B = this.m.beasts; if (!b || b.gone || !(b.hp > 0)) { this.st = 'back'; return 0; } const l = Math.hypot(b.p.x - p.x, b.p.z - p.z), reach = this.K.reach || .35 + this.D.real * 1.3 + (b.r || .4); if (this.w.pos.distanceTo(p) > 10) { this.st = 'back'; return 0; } if (l > reach) { const r = this.walk(b.p.x, b.p.z, this.D.real < .2 ? 4.2 : 4.8, dt); if (r === null && this.gt > 3) this.st = 'back'; return this.spd; }
    this.head(Math.atan2(b.p.x - p.x, b.p.z - p.z), dt); if (this.cd < 0) { this.cd = this.K.gap * (.85 + Math.random() * .3) / (1 + en(this.it, 'pquick')); this.act = 1; this.due = .22; } if (this.due !== undefined && (this.due -= dt) < 0) { this.due = undefined; this.hit(b, B); } return 0;
  }
  hit(b, B) {
    const mid = B.mid(b), it = this.it, n = B.F.power(false) * bite(this.d, it.q) * (1 + en(it, 'pbite')) * (b.k === 'king' || b.boss ? .6 : 1), t = this.m.t; if (this.d === 'dragon') { const a = this.R.N.jaw.getWorldPosition(tmp); for (let i = 0; i < 9; i++) B.spark(V3().lerpVectors(a, mid, (i + Math.random()) / 9), 3, [9, 3.2, .5], 1.2); sfx('hiss', .5); } else sfx('ring2', .6); b.hp -= n; b.jolt = 1; B.spark(mid, this.d === 'dragon' ? 18 : 7, [7, 5, 2.4], 3);
    if (en(it, 'pburn') && b.hp > 0) { b.burnV = Math.max(b.burn > 0 ? b.burnV : 0, n * en(it, 'pburn') / 3); b.burn = 3; } if (en(it, 'pcold')) { b.cold = t + 4; b.ck = Math.min(.6, en(it, 'pcold')) * (b.boss || b.k === 'king' ? .5 : 1); B.spark(mid, 10, [1.6, 4, 7], 2); }
    if (en(it, 'parc') && Math.random() < en(it, 'parc')) { let c = null, cd = 5; for (const o of B.L) { if (o === b || o.gone || !(o.hp > 0) || CALM.has(o.st)) continue; const d = o.p.distanceTo(b.p); if (d < cd) { cd = d; c = o; } } if (c) { const to = B.mid(c); for (let i = 0; i < 12; i++) B.spark(V3().lerpVectors(mid, to, i / 11), 2, [3, 5, 9], .8); sfx('shard', .5); c.hp -= n * .7; c.jolt = 1; if (c.hp <= 0) B.kill(c); } }
    if (b.hp <= 0) { B.kill(b); this.st = 'back'; return; }
    if (this.d !== 'dragon' && Math.random() < .12 * (1.35 - it.q) * (1 - .3 * sk('kbite') / 2) * (1 - en(it, 'pfirm'))) { this.st = 'down'; this.dt = (4.5 - 1.5 * it.q) / (1 + deepK()) / (1 + en(it, 'pfirm')); sfx('thud'); if (!S.seen.petdown) { S.seen.petdown = 1; toast(`${nick(this.it)} has been knocked over. Nothing is broken. It winds itself up again in a moment.`, '', 7000); } }
  }
}
let F = []; export const followers = () => F;
export function leave() { for (const f of F) f.drop(); F = []; }
// Called whenever you come into a place, before the first picture of it
export function place(m, mode) { leave(); if (!m?.w || !m.scene) return; try { out().filter(it => PETS[it.design]).forEach((it, i) => F.push(new Follower(m, mode, it, i))); } catch (e) { console.error(e); leave(); } if (mode === 'mine' && F.length) m.petMarks = put => { for (const f of F) f.marks(put); }; was = out().map(p => p.id).join(); }
export function tick(dt, quiet) { if (!F.length) return; if (F[0].m !== G.cur) return leave(); for (const f of F) f.tick(Math.min(dt, .05), quiet); }
let was = ''; onChange(k => { if (k !== 'wear' && k !== 'load') return; const id = out().map(p => p.id).join(); if (k === 'load') { was = id; return leave(); } if (id !== was) { was = id; if (G?.cur?.w && !G.busy && ['city', 'shop', 'mine', 'garden', 'indoors'].includes(G.mode)) place(G.cur, G.mode); } });

// ---------- the ones that stay at home ----------
room.pets = () => (S.pets || []).filter(p => !isOut(p)); // x, z, which way it looks, and what it sits on. The cat has the basket; whoever is there twice sits on the floor in front of it
const HOME = { cat: [-1.1, -2.72, .5, .06], mouse: [-1.78, -2.62, .5, .81], beetle: [2.02, -2.42, -.5, .86], owl: [3.42, -2.5, -.85, 1.05], tortoise: [-.55, -1.75, .7, 0], hound: [2.75, 2.35, 2.75, 0], dragon: [-2.35, 1.85, 1.5, 0] }, MORE = [[-1.55, -1.75, .6, 0], [-1.0, -1.6, .2, 0], [.1, -1.7, -.3, 0]];room.arrange = (I, g) => { for (const R of I.petRigs || []) R.dispose(); const at = new Set(); let more = 0; I.petRigs = room.pets().filter(it => !at.has(it.design) ? at.add(it.design) : more++ < MORE.length).map(it => { const R = new Rig(it), [x, z, a, y] = at.delete(it.design) ? HOME[it.design] : MORE[--more % MORE.length]; R.root.position.set(x, y, z); R.root.rotation.y = a; g.add(R.root); for (let k = 0; k < 40; k++) R.update(.05, { sit: 1 }); return R; }); };
room.rest = (I, dt) => { for (const R of I.petRigs || []) if (R.root.parent) R.update(dt, { sit: 1, look: .5 * Math.sin(R.t * .4) }); };
void alloy; void DESIGNS;
