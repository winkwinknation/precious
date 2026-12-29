// Casting: V casts the spell that you have ready, X takes the next one. On a phone there is one round button: tap to cast, hold to change.
// It works in the mine, in the halls, in the forest and in the round house. What a spell is and what it costs is in spells.js.
import { THREE, V3, RNG, PI, clamp, lerp, damp, smooth, noise3, input } from './core.js';
import { S, changed } from './state.js';
import { SP, EL, QU, begun, knows, list, power, spend, gainMana, price, gift, hooks as awake } from './spells.js'; import { heir } from './heirs.js';
import { sk } from './skills.js';
import { hud, toast } from './ui.js';
import { DO2, wire, tick2, show, shardHit, splinter, running, fury } from './cast2.js';
import { DO3, tick3, running3, wire3 } from './cast3.js';
import { DO5, tick5, running5, wire5 } from './cast5.js';
import { DO6, tick6, running6, wire6 } from './cast6.js';
import { touch } from './pairs.js'; import { hooks as act } from './xact.js';
import { hooks as fight } from './fight.js';
import { slots, inHand, daily, left, used } from './spells.js';
import { sfx } from './audio.js';

let G = null, FX = null, cd = 0, last = null; export const bind = g => { G = g; G.castNow = now; };
export const hooks = { cast: null }; // magic.js wants to know what you have cast in the round house
const where = () => { const c = G?.cur; return !c?.camera || G.busy ? null : G.mode === 'mine' || G.mode === 'forest' ? G.mode : G.mode === 'indoors' && home(c) ? 'round' : null; }, home = c => c?.def?.id === 'round' || c?.def?.id === 'round2';
// in the round house V casts whatever you have ready, out in the world only what has one of the four places
const ready = () => where() === 'round' ? (knows(S.mg.eq) ? S.mg.eq : 'kindle') : inHand();
export const now = () => { const m = S?.mg; if (!m?.key || !where() || (where() === 'round' && !G.cur.magic)) return null; const k = ready(), s = SP[k]; return { k, n: s.n, v: Math.floor(m.mana), m: m.max, cost: price(k), more: slots().length > 1, L: where() !== 'round' && slots().length > 1 ? slots().map((q, i) => [q, i + 3, q === k ? 1 : 0]) : [], on: FX ? [...running(G.cur, FX), ...running3(G.cur, FX), ...running5(G.cur, FX), ...running6(G.cur, FX)] : [] }; };
export const signOf = k => QU[k]?.sign || SP[k].sign || KSIGN; const KSIGN = [[-.02, -.86], [-.52, -.34], [-.30, .22], [.02, .90], [.20, .36], [.10, -.06], [.46, .10], [.52, -.40], [.06, -.60]];

// ---------- what it is drawn with: made once for every place ----------
const TX = {}, tex = (k, f, n = 128) => TX[k] ||= (() => { const c = document.createElement('canvas'); c.width = c.height = n; f(c.getContext('2d'), n); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const glow = () => tex('glow', (x, n) => { const g = x.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.10, 'rgba(255,255,255,.75)'); g.addColorStop(.32, 'rgba(255,255,255,.20)'); g.addColorStop(.7, 'rgba(255,255,255,.03)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, n, n); });
export const signTex = k => tex('s_' + k, (x, n) => { const P = new THREE.CatmullRomCurve3(signOf(k).map(([a, b]) => V3(n / 2 + a * n * .38, n / 2 - b * n * .38, 0)), false, 'centripetal').getSpacedPoints(120); x.lineCap = x.lineJoin = 'round'; for (const [w, a] of [[26, .05], [16, .09], [9, .22], [4.5, 1]]) { x.strokeStyle = `rgba(255,255,255,${a})`; x.lineWidth = w; x.beginPath(); P.forEach((p, i) => i ? x.lineTo(p.x, p.y) : x.moveTo(p.x, p.y)); x.stroke(); } }, 256);
const add = (map, o = {}) => new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, opacity: 0, ...o });
function rig(c) {
  if (FX?.c === c) return FX; FX = { c, jobs: [], shots: [], fl: 0 }; const mk = (m, r) => { const s = new THREE.Sprite(m); s.visible = false; s.renderOrder = r; s.frustumCulled = false; c.scene.add(s); return s; };
  FX.sign = mk(add(null, { depthTest: false }), 30); FX.hand = mk(add(glow(), { depthTest: false }), 29); FX.g0 = mk(add(glow()), 8); FX.g1 = mk(add(glow()), 9); FX.pool = [0, 1, 2].map(() => [mk(add(glow()), 8), mk(add(glow()), 9)]); return FX;
}
act.flare = (c, P, R) => { const f = rig(c); f.flare = { t: 0, P, R, p: c.w.pos.clone(), had: new Set() }; sfx('ignite'); sfx('burst', .5); if (c.kick !== undefined) c.kick = Math.max(c.kick, .25); }; // every tenth blow (xact.js)
const dirOf = C => V3(0, 0, -1).applyQuaternion(C.quaternion), room = home, solid = (c, p) => typeof c.d === 'function' && (c.d(p.x, p.y, p.z) > 0 || (G.mode === 'forest' && p.y < c.floorY(p.x, p.y, p.z) + .03));
// how far you can see in a straight line
function ray(c, from, d, max) { const p = from.clone(); for (let t = 0; t < max; t += .15) { p.addScaledVector(d, .15); if (solid(c, p) || (room(c) && (Math.hypot(p.x, p.z) > 4.4 || p.y > 3.2 || p.y < .05))) return t; } return max; }
const clear = (c, a, b) => { const v = b.clone().sub(a), l = v.length(); return l < .8 || ray(c, a, v.multiplyScalar(1 / l), l - .5) >= l - .65; };
// Light for a spell is borrowed from the lamps that are furthest away, so that nothing has to be built anew while you play
const lightOf = (c, i) => c.lamps?.[3]?.isPointLight ? c.lamps[3 + i] : c.castL || c.glim;

// ---------- the three spells ----------
export const wickNear = (c, max = 16, tight) => { const C = c.camera, d = dirOf(C); let b = null, bs = tight ?? (input.touch ? .945 : .966); for (const q of c.wicks || []) { if (q.on) continue; const v = q.p.clone().sub(C.position), l = v.length(); if (l > max) continue; const s = v.dot(d) / l + (l < 3 ? .04 : 0); if (s > bs && clear(c, C.position, q.p)) { bs = s; b = q; } } return b; };
const DO = {
  kindle(c, f) {
    const C = c.camera, w = wickNear(c); if (w) return () => { const a = hand(C), l = a.distanceTo(w.p); f.jobs.push({ t: 0, dur: .10 + l * .022, a, b: w.p, c: EL.ember.c, done: () => { w.on = 1; sfx('ignite', .8); w.light?.(c); } }); };
    if (c.snuffed) return () => { c.snuffed = 0; c.off = false; sfx('ignite'); toast('Your lamp is burning again.', 'good', 2600); };
    toast(room(c) ? 'There’s nothing there that you could light.' : 'There’s nothing there that you could light. Look at an old lamp that has gone out.', '', 3200); return null;
  },
  glimmer(c, f) {
    const g = f.gl, C = c.camera; if (g && g.left > 15) return () => { if (g.at) { g.at = null; sfx('chirp', .35); } else { const d = dirOf(C), l = ray(c, C.position, d, 28); g.at = C.position.clone().addScaledVector(d, Math.max(.6, l - .7)); sfx('chirp', .5); } return 0; };
    const life = awake.xp('xlamp') ? 1e9 : 240 * power('glimmer'); return () => { if (g) { g.left = life; return; } f.gl = { left: life, p: hand(C), at: null, t: 0 }; sfx('glint'); sfx('chirp', .5); };
  },
  bolt: (c, f) => shoot(c, f, 'bolt'), shard: (c, f) => shoot(c, f, 'shard'), ...DO2, ...DO3, ...DO5, ...DO6,
};

function shoot(c, f, k) {
    const C = c.camera, d = dirOf(C), a = hand(C), B = c.beasts; let to = C.position.clone().addScaledVector(d, Math.max(1.5, ray(c, C.position, d, 34))), bs = input.touch ? .975 : .992;
    if (B) for (const b of B.L) { if (!seen(b)) continue; const m = B.mid(b), v = m.clone().sub(C.position), l = v.length(); if (l > 22) continue; const s = v.dot(d) / l + (l < 4 ? .012 : 0); if (s > bs && clear(c, C.position, m)) { bs = s; to = m; } }
    if (c.boltTo && k === 'bolt') to = c.boltTo.clone(); return () => { const q = f.pool.find(p => !p.on) || f.pool[0], ice = k === 'shard'; q.on = 1; if (ice && !q[2]) { q[2] = splinter(); q[2].visible = false; c.scene.add(q[2]); } f.shots.push({ k, p: a, v: to.sub(a).normalize().multiplyScalar(ice ? 25 : 17), t: 0, q }); sfx(ice ? 'glint' : 'ignite'); sfx('swish', .7); if (c.kick !== undefined) c.kick = Math.max(c.kick, .12); };
}
const hand = C => V3(-.24, -.17, -.62).applyQuaternion(C.quaternion).add(C.position), foe = b => !b.gone && b.hp > 0 && !['dead', 'flee', 'tame', 'under', 'stand', 'chest'].includes(b.st), seen = b => foe(b) && !(b.st === 'hide' && b.up < .2);
export function cast() {
  const c = G.cur, m = S.mg; if (!m?.key) return false; if (!where()) { if (cd <= 0) { cd = 1.5; toast(G.mode === 'city' ? 'Not out here, where everybody can see it.' : 'There’s nothing to use it on in here.', '', 2600); } return false; } if (cd > 0 || (room(c) && !c.magic)) return false;
  const k = ready(), s = SP[k], f = rig(c); if (daily(k) && !room(c) && !left(k)) { cd = 1; sfx('dull'); toast(`${s.n} takes a whole night to come back to you. You can cast it again tomorrow.`, '', 3600); return false; } const fn = room(c) && !['kindle', 'glimmer', 'bolt', 'shard', 'spark', 'push'].includes(k) ? show(k, c) : DO[k](c, f); if (!fn) { cd = .5; return false; } if (m.mana < price(k) && !(k === 'glimmer' && f.gl?.left > 15)) { sfx('bad'); cd = .4; toast('You haven’t got enough mana for that.', 'bad', 2600); return false; }
  if (fn() !== 0) spend(price(k)); if (!room(c)) used(k); cd = s.cd * (sk('mquick') ? .67 : 1); if (sk('mtwin') && ['bolt', 'shard', 'spark', 'push'].includes(k) && !room(c) && (c.t || 0) - (f.tw ?? -99) > 25 && c.beasts?.L.some(b => seen(b))) { f.tw = c.t || 0; f.again = { k, t: .32 }; } f.fl = 1; f.k = k; if (c.beasts?.F) c.beasts.F.castT = (c.t || 0) + 8; hooks.cast?.(k, c); return true;
}
export function next() { const L = slots(), m = S.mg; if (!m || L.length < 2) return; take(L[(L.indexOf(ready()) + 1) % L.length]); }
export function take(k) { const m = S.mg; if (!k || m.eq === k) return; m.eq = k; sfx('tick'); changed('spell'); if (where()) toast(SP[k].n, '', 1400); }

function hit(c, b, B) { // a bolt has arrived
  const F = B.F, mid = B.mid(b), dz = b.st === 'dazed', shell = !(dz || b.st === 'rest' || !(b.stones?.length && (b.k === 'crab' || b.k === 'king')) && b.k !== 'beetle' && !b.hard), n = F.power(false) * 1.1 * power('bolt') * (dz ? 1.6 : shell ? .7 : 1) * fury(c) * (b.dim ?? 1) * (b.k === 'king' || b.boss || b.big ? .8 : 1);
  if (b.st === 'hide' || b.st === 'roam') B.wake(b); F.foe = b; b.seen = c.t; b.hp -= n * 1.3; b.jolt = 1; b.burnV = Math.max(b.burn > 0 ? b.burnV : 0, n * .1); b.burn = 3; sfx('burst', .7); sfx(b.flesh ? 'squelch' : 'thud', .7); B.spark(mid, 26, [9, 3.4, .7], 5); if (b.hp <= 0) { B.kill(b); gainMana(sk('mbound') ? 10 : 5); } else touch(c, b, 'ember', F.power(false));
}
fight.mana = n => gainMana(n);
gift.ok = () => !!G && (G.mode === 'mine' || G.mode === 'forest') && !G.busy && !G.cur.gift1 && heir('seal'); gift.use = () => { G.cur.gift1 = 1; }; gift.low = () => { const F = G && (G.mode === 'mine' || G.mode === 'forest') && G.cur.beasts?.F; return !!F && F.hp < F.max / 3 && heir('horse'); };
fight.heirs = () => Object.keys(S.hl?.own || {}).length; fight.rise = (m, p) => { rig(m).blast = { t: 0, p: m.w.pos.clone(), v: p }; }; // Phoenix: it works on the next floor, too
for (const w of [wire, wire3, wire5, wire6]) w({ dirOf: C => dirOf(C), hand: C => hand(C), ray: (...a) => ray(...a), clear: (...a) => clear(...a), foe: b => foe(b), seen: b => seen(b), room: c => room(c), lightOf: (...a) => lightOf(...a), gain: n => gainMana(n * (sk('mbound') ? 2 : 1)) });
const chips = (c, p) => { for (let i = 0; i < 20; i++) c.sparks?.add(p.x, p.y, p.z, (Math.random() - .5) * 3, Math.random() * 2.4, (Math.random() - .5) * 3, { life: .5 + Math.random() * .3, size: .016, c: [1.4, 3.2, 4.6], grav: 8 }); };
function burst(c, p) { for (let i = 0; i < 22; i++) c.sparks?.add(p.x, p.y, p.z, (Math.random() - .5) * 4, Math.random() * 3, (Math.random() - .5) * 4, { life: .5 + Math.random() * .3, size: .022, c: [8, 3, .6], grav: 7 }); }

// ---------- every frame ----------
let lastW = null;
export function tick(dt, busy) {
  const m = S?.mg; if (!m?.key) { hud.mana?.(null); return; } { const h = S.hour; if (last !== null && h !== last) { let d = h - last; if (d < 0) d += 24; if (d < 12) gainMana(d * (G.mode === 'mine' ? .8 : 5)); } last = h; }
  cd = Math.max(0, cd - dt); const w = where(), c = G.cur; hud.mana?.(!busy && !input.touch ? now() : null); if (!busy && !G.busy) { if (input.hit.KeyX) next(); for (let i = 0; i < 6; i++) if (input.hit['Digit' + (i + 3)] && where()) take(slots()[i]); if (input.hit.KeyV) cast(); } if (w !== lastW) { if (w && w !== 'round' && !(lastW && lastW !== 'round') && sk('mres')) gainMana(20); lastW = w; } if (!w) { FX = null; return; } if (FX && FX.c !== c) { const g = FX.gl; FX = null; if (g) rig(c).gl = { ...g, at: null, p: c.camera.position.clone() }; } if (c.wicks?.some(q => !q.on && q.tell) && !busy) hint(c, dt); const f = FX; if (!f) return; const C = c.camera, t = c.t || 0; tick2(dt, c, f); tick3(dt, c, f); tick5(dt, c, f); tick6(dt, c, f); if (f.again && (f.again.t -= dt) <= 0) { const k = f.again.k; f.again = null; DO[k](c, f)?.(); }
  // the sign stands in the air in front of you for a moment
  if (f.fl > 0) { f.fl = Math.max(0, f.fl - dt * 2.1); const e = 1 - f.fl, s = f.sign; s.visible = f.fl > 0; if (s.material.map !== signTex(f.k)) { s.material.map = signTex(f.k); s.material.needsUpdate = true; } s.position.copy(V3(-.16, -.09, -.8).applyQuaternion(C.quaternion)).add(C.position); s.scale.setScalar(lerp(.20, .34, smooth(0, .8, e))); s.material.opacity = smooth(0, .12, e) * (1 - smooth(.35, 1, e)); s.material.color.setRGB(...EL[SP[f.k].el].c.map(v => v * 2.4)); f.hand.visible = f.fl > .5; f.hand.position.copy(hand(C)); f.hand.scale.setScalar(.34 * f.fl); f.hand.material.opacity = f.fl * .7; f.hand.material.color.copy(s.material.color); }
  for (const j of f.jobs) { j.t += dt; const k = clamp(j.t / j.dur); for (let i = 0; i < 4; i++) { const q = j.a.clone().lerp(j.b, clamp(k - Math.random() * .12)); c.sparks?.add(q.x, q.y, q.z, (Math.random() - .5) * .3, (Math.random() - .3) * .4, (Math.random() - .5) * .3, { life: .35, size: .016, c: [8, 3.4, .8] }); } if (k >= 1) { j.end = 1; j.done(); } } if (f.jobs.length) f.jobs = f.jobs.filter(j => !j.end);
  for (const s of f.shots) { s.t += dt; const n = 5, B = c.beasts; for (let i = 0; i < n && !s.end; i++) { s.p.addScaledVector(s.v, dt / n); if (B) for (const b of B.L) if (foe(b) && s.p.distanceTo(B.mid(b)) < Math.max(.5, (b.r || .4) + .3)) { s.k === 'shard' ? shardHit(c, b, B) : hit(c, b, B); s.end = 1; break; } if (!s.end && (solid(c, s.p) || s.t > 2 || (room(c) && Math.hypot(s.p.x, s.p.z) > 4.4))) { s.end = 1; if (s.k === 'shard') { chips(c, s.p); sfx('shatter', .5); } else { burst(c, s.p); sfx('burst', .4); } c.onBolt?.(s.p); } } if (s.k === 'shard') { const [o, i, m] = s.q, L = lightOf(c, 1); m.visible = o.visible = !s.end; i.visible = false; m.position.copy(s.p); m.lookAt(s.p.x + s.v.x, s.p.y + s.v.y, s.p.z + s.v.z); o.position.copy(s.p); o.scale.setScalar(.6); o.material.opacity = .6; o.material.color.setRGB(.3, .9, 1.9); c.sparks?.add(s.p.x, s.p.y, s.p.z, (Math.random() - .5) * .4, -.2, (Math.random() - .5) * .4, { life: .5, size: .012, c: [1.2, 2.8, 4.2] }); if (L) { L.position.copy(s.p); L.color.setHex(0x7fc8ff); L.intensity = s.end ? 0 : 9; f.lit1 = L; } if (s.end) s.q.on = 0; continue; } const [o, i] = s.q; o.visible = i.visible = !s.end; o.position.copy(s.p); i.position.copy(s.p); const k = .9 + .2 * Math.sin(s.t * 40); o.scale.setScalar(.95 * k); i.scale.setScalar(.30); o.material.opacity = .8; o.material.color.setRGB(2.4, .72, .12); i.material.opacity = 1; i.material.color.setRGB(6, 3.4, 1.4); for (let n = 0; n < 2; n++) c.sparks?.add(s.p.x, s.p.y, s.p.z, (Math.random() - .5) * .8, (Math.random() - .3) * .8, (Math.random() - .5) * .8, { life: .45, size: .02, c: [7, 2.4, .5], grav: 2 }); const L = lightOf(c, 1); if (L) { L.position.copy(s.p); L.color.setHex(0xff8a3c); L.intensity = s.end ? 0 : 13; f.lit1 = L; } if (s.end) s.q.on = 0; } if (f.shots.length) { f.shots = f.shots.filter(s => !s.end); if (!f.shots.length && f.lit1 && f.lit1 === c.castL) f.lit1.intensity = 0; }
  const g = f.gl; if (g) {
    g.t += dt; g.left -= dt; const d = dirOf(C), side = V3(1, 0, 0).applyQuaternion(C.quaternion), tg = g.at ? g.at.clone() : C.position.clone().addScaledVector(d, 1.25).addScaledVector(side, .62).add(V3(0, .34, 0)); if (!g.at) { const v = tg.clone().sub(C.position), l = v.length(); v.multiplyScalar(1 / l); tg.copy(C.position).addScaledVector(v, Math.min(l, Math.max(.35, ray(c, C.position, v, l + .3) - .2))); } tg.x += .10 * noise3(g.t * .7, 1, 0); tg.y += .09 * noise3(g.t * .8, 5, 0); tg.z += .10 * noise3(g.t * .7, 9, 0); const k = 1 - Math.exp(-(g.at ? 3.2 : 4.5) * dt); g.p.lerp(tg, k);
    const e = Math.min(1, g.t * 2.5) * smooth(0, 3, g.left) * (g.left < 12 ? .8 + .2 * Math.sin(g.t * 9) : 1), q = power('glimmer'), L = lightOf(c, 0); f.g0.visible = f.g1.visible = true; f.g0.position.copy(g.p); f.g1.position.copy(g.p); f.g0.scale.setScalar((g.at ? .9 : .42) * (.95 + .08 * Math.sin(g.t * 3.1))); f.g1.scale.setScalar(g.at ? .22 : .11); f.g0.material.color.setRGB(1.1, .92, .58); f.g1.material.color.setRGB(4, 3.6, 2.8); f.g0.material.opacity = .55 * e; f.g1.material.opacity = e; if (L) { L.position.copy(g.p); L.color.setHex(0xffe6b4); const far = 1 + .35 * awake.xp('xlamp'); L.intensity = (room(c) ? 5 : g.at ? 17 : 12) * q * e * far; L.distance = room(c) ? 9 : 17 * far; f.lit0 = L; } if (Math.random() < dt * 5) c.sparks?.add(g.p.x, g.p.y, g.p.z, (Math.random() - .5) * .2, -.08, (Math.random() - .5) * .2, { life: 1.1, size: .008, c: [3, 2.7, 1.8] });
    if (g.left <= 0) { f.gl = null; f.g0.visible = f.g1.visible = false; if (L) { L.intensity = 0; if (c.lamps) L.distance = 11; } toast('Your light has gone out.', '', 2400); }
  }
}
export const glim = () => FX?.gl || null;

// ---------- three old lamps on every trip down the mine that somebody forgot to light ----------
export function lamps(m, S1, hang) { const L = m.coldP; m.wicks = []; if (!L?.length) return; const r = RNG((m.o.seed || 1) * 7 + 5), n = L.length; for (let i = 0; i < 3 && n; i++) { const q = L[Math.min(n - 1, Math.floor((i + .15 + r() * .7) / 3 * n))]; if (!q || q.used) continue; q.used = 1; if (q.fr) S1.prop(q.fr, () => hang(S1, q.p, .34)); else hang(S1, q.p, .34); const w = { p: q.p, on: 0, tell: 1, light: c => lit(c, q.p) }; m.wicks.push(w); if (q.fr) q.fr.wick = w; } }
export function flames(m) { for (const w of m.wicks || []) { const f = new THREE.Mesh(FG ||= new THREE.SphereGeometry(.012, 8, 8).scale(1, 2.5, 1), FM ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(14, 7, 2) })), h = new THREE.Sprite(add(glow(), { opacity: .5, color: new THREE.Color(.9, .4, .11) })); f.position.copy(w.p); h.position.copy(w.p); h.scale.setScalar(1.5); f.visible = h.visible = false; f.castShadow = false; m.scene.add(f, h); w.see = () => { f.visible = h.visible = true; }; w.hide = () => { f.visible = h.visible = false; }; } }
let FG = null, FM = null;
function lit(m, p) { const w = m.wicks.find(q => q.p === p); w.see?.(); m.lampP.push(p); const g = m.gemFor(m.depth(p), null, false); g.ct = Math.max(.4, Math.round(g.ct * 4) / 10); m.popGem(g, p.clone().add(V3(0, -.12, 0)), .15); const k = S.mg.lamps = (S.mg.lamps || 0) + 1; if (k === 1) toast('Something falls out of the lamp. Somebody has hidden a stone in there!', 'good', 5200); if (m.wicks.every(q => q.on)) { gainMana(10); sfx('quest'); toast('All the old lamps on this level are burning again. It gives you ten mana.', 'good', 5200); } }
let ht = 0; function hint(c, dt) { if ((ht -= dt) > 0 || (S.mg.lh || 0) > 2) return; ht = .5; const w = wickNear(c, 12, .90); if (!w || w.told) return; w.told = 1; S.mg.lh = (S.mg.lh || 0) + 1; toast(`There’s an old lamp up there that isn’t burning. ${input.touch ? 'Look at it and tap Kindle.' : 'Look at it and press V.'}`, '', 6000); }
void PI; void damp;
