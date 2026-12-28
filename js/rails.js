// Cart and rails, once you have paid Bram for them. The rails run along the main way, further down with every step, and the cart stands on them beside the lift.
// It takes your ore, and it takes you: down as far as the rails go, and back up to the lift, where whatever is in it goes home. The clockwork cart does that by itself.
// The load is kept in S.kart, so it comes home whichever way you leave. m.kart: { T: the track, tab: a place every STEP metres, s: how far down it stands, on: 1 riding down, -1 riding up, au: rolling by itself }
import { THREE, V3, PI, clamp, lerp, smooth, damp } from './core.js'; import { light, mat } from './tex.js'; import { Builder } from './world.js';
import { S, MK, METALS, upv, stow, changed } from './state.js'; import { sfx, loop } from './audio.js'; import { toast } from './ui.js'; import * as Pit from './pit.js'; import * as Hold from './hold.js';

const STEP = .25, TOPS = 5.4, SIT = .36, MAX = [0, 7.5, 9, 11, 12.5], TIMES = [0, 1.5, 2, 2.5, 2.5];
export const lv = () => S.up.cart || 0;
export const load = () => MK.reduce((a, k) => a + (S.kart?.[k] || 0), 0);
const capOf = m => Math.round((m.o.bagCap?.() ?? upv('bag')) * TIMES[lv()]), bagOre = () => MK.reduce((a, k) => a + (S.bag.ore[k] || 0), 0);

// How many stretches of the main way get rails. Without the upgrade it is the old bit by the lift, with nothing on it that runs.
export function reach(m) {
  const L = m.segs.filter(q => q.main), v = lv(); if (!v) return 5; let n = 5; for (let i = 0; i < L.length; i++) { const q = L[i]; if (i >= 5 && m.L.water !== undefined && m.L.water && (q.ramp || q.f > 0)) break; if (!q.ramp && (q.f || 0) <= (v > 2 ? 99 : v - 1)) n = Math.max(n, i + 1); } return n;
}
export function init(m, T, tint, r) {
  if (!lv()) return false; const K = m.kart = { T, tab: [], s: TOPS, on: 0, au: 0, v: 0, br: 0, full: -1, t: 0 }; let last = 0; for (let s = 0; s <= T.len; s += STEP) { const f = T.fr(Math.min(s, T.len - .05)); let y = Math.atan2(f.t.x, f.t.z); while (y - last > PI) y -= PI * 2; while (y - last < -PI) y += PI * 2; last = y; K.tab.push({ x: f.p.x, y: f.p.y + .122, z: f.p.z, a: y }); }
  K.end = (K.tab.length - 1) * STEP - 1.5; clear(m, K); const g = K.g = new THREE.Group(), b = new Builder(), h = Pit.heap(.74, 1.1, .2, light() ? 30 : 60, mat('rock', { vc: false, rep: [.6, .6], color: new THREE.Color(...tint).lerp(new THREE.Color(1, 1, 1), .35).getHex() }), r, .1); Pit.cart(b, { seed: 9 }); b.build(g); g.rotation.order = 'YXZ'; K.h = h; g.add(h); m.scene.add(g); m.cull.push([g, g.position, 1.6]); K.p = V3(); K.q = V3(); put(m, K); heapOf(K, m);
  m.fix ||= []; m.fix.push({ p: K.p, rad: 2.1, any: () => K.on, say: () => say(m, K), act: () => act(m, K) }, { p: K.q, rad: 1.9, aim: 1, say: () => lv() > 3 && !K.on && !K.au && load() >= 1 && K.s > TOPS + 6 ? 'Wind it up and send it to the lift' : '', act: () => send(m, K) }); return true;
}
// Whoever laid the rails has cleared away what grew there.
function clear(m, K) {
  const own = new Set(K.T.P.map(e => e.q)), GR = new Map(), key = (x, z) => Math.floor(x / 3) * 4096 + Math.floor(z / 3); for (let i = 0; i < K.tab.length; i += 2) { const k = key(K.tab[i].x, K.tab[i].z); if (!GR.has(k)) GR.set(k, []); GR.get(k).push(K.tab[i]); }
  const hit = q => { for (const [a, b, r] of q.caps) for (let u = 0; u <= 1; u += .25) { const x = lerp(a.x, b.x, u), y = lerp(a.y, b.y, u), z = lerp(a.z, b.z, u); for (const i of [-3, 0, 3]) for (const j of [-3, 0, 3]) for (const t of GR.get(key(x + i, z + j)) || []) if (Math.abs(y - t.y - .95) < 1 + r * .6 && Math.hypot(x - t.x, z - t.z) < .46 + r) return true; } return false; };
  for (const q of m.stuff || []) if (!q.gone && !own.has(q) && !['timber', 'iron', 'wood', 'lamp', 'rope'].includes(q.k) && q.caps && hit(q)) Hold.vanish(m, q);
}
const at = (K, s) => { const f = clamp(s / STEP, 0, K.tab.length - 1.001), i = Math.floor(f), u = f - i, a = K.tab[i], b = K.tab[i + 1]; return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u), z: lerp(a.z, b.z, u), a: lerp(a.a, b.a, u) }; };
function put(m, K) { const q = at(K, K.s), a = at(K, K.s - .5), b = at(K, K.s + .5), g = K.g; K.sl = (b.y - a.y) / Math.max(.2, Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)); g.position.set(q.x, q.y, q.z); g.rotation.set(-Math.asin(clamp(K.sl, -.8, .8)), q.a, K.lean || 0); K.p.set(q.x, q.y + .9, q.z); K.q.set(q.x + Math.cos(q.a) * .5, q.y + .55, q.z - Math.sin(q.a) * .5); K.yaw = q.a; }
function heapOf(K, m) { const n = load(), c = capOf(m), k = clamp(n / c); if (Math.abs(k - K.full) < .004) return; K.full = k; K.h.visible = n >= 1; K.h.position.y = lerp(.44, .84, Math.sqrt(k)); K.h.scale.set(lerp(.8, 1, k), 1, lerp(.85, 1, k)); }

// ---------- what you can do with it ----------
const down = (m, K) => { const w = m.w; return -Math.sin(w.yaw) * Math.sin(K.yaw) - Math.cos(w.yaw) * Math.cos(K.yaw) >= 0; }; // are you looking the way that leads down?
const dirOf = (m, K) => K.s <= TOPS + .4 ? 1 : K.s >= K.end - .4 ? -1 : down(m, K) ? 1 : -1;
function say(m, K) { if (K.au) return ''; if (K.on) return K.br ? '' : 'Pull the brake'; const n = bagOre(), free = capOf(m) - load(); if (n >= 1 && free >= 1) return `Put your ore in the cart, ${Math.round(load())} of ${capOf(m)} g`; return dirOf(m, K) > 0 ? 'Get in and ride down' : 'Get in and ride up to the lift'; }
function act(m, K) {
  if (K.on) { K.br = 1; sfx('creak'); return; } if (K.au) return; const n = bagOre(), free = capOf(m) - load();
  if (n >= 1 && free >= 1) { let r = free; S.kart ||= {}; for (const k of [...MK].sort((a, b) => METALS[b].price - METALS[a].price)) { const g = Math.min(S.bag.ore[k] || 0, r); if (g > 0) { S.bag.ore[k] -= g; S.kart[k] = (S.kart[k] || 0) + g; r -= g; } } sfx('drop'); sfx('set'); changed('stock'); heapOf(K, m); if (K.s < TOPS + 1) empty(m, K); return; }
  K.on = dirOf(m, K); K.br = 0; K.v = .4; K.seat = 0; K.from = m.w.pos.clone(); K.gone = 0; m.rider = dt => ride(m, K, dt); m.w.vel.set(0, 0, 0); m.fell = null; sfx('creak'); sfx('set');
  if (!S.seen.cart1) { S.seen.cart1 = 1; toast('Look where you want to go, and the cart takes you there. You can pull the brake anywhere on the way.', '', 7000); }
}
function send(m, K) { K.au = -1; K.back = K.s; K.v = .3; K.gone = 0; sfx('set'); sfx('creak'); }
// At the lift the load goes up, as far as there is room for it at home.
export function empty(m, K) {
  const n = load(); if (n < 1) return 0; const got = stow(S.kart), o = Object.values(got.ore).reduce((a, b) => a + b, 0); heapOf(K, m); m.o.onCart?.(got); if (o >= 1) { sfx('drop'); sfx('good'); }
  toast(o < 1 ? 'Your ore store at home is full, so the ore stays in the cart.' : n - o >= 1 ? `${Math.round(o)} grams of ore have gone home. There\u2019s no room for the rest, so it stays in the cart.` : `${Math.round(o)} grams of ore have gone home.`, o < 1 ? 'bad' : 'good', 4600); return o;
}
// The next bit of rail in this direction: is it still there?
const open = (K, d) => { const s = K.s + d * 1.15; for (const q of K.T.P) if (q.q.gone && s > q.a - .1 && s < q.b + .1) return false; return true; };
function roll(m, K, d, dt, top, stop) { // moves it, and says whether it has come to the end
  const lim = d > 0 ? K.end : TOPS, left = Math.max(0, stop === undefined ? (lim - K.s) * d : (stop - K.s) * d), cur = Math.abs(at(K, K.s + d * 1.2).a - at(K, K.s).a); let v = top * (1 - .45 * clamp(cur * 1.3)) * (1 - d * K.sl * .55); v = Math.min(v, Math.sqrt(2 * 3.2 * left) + .12); if (K.br || !open(K, d)) v = 0;
  K.v = damp(K.v, v, v < K.v ? 3.4 : 1.15, dt); const a0 = at(K, K.s).a; K.s = clamp(K.s + d * K.v * dt, TOPS, K.end); const a1 = at(K, K.s).a; K.lean = damp(K.lean || 0, clamp((a1 - a0) / Math.max(dt, .001) * .02 * d, -.035, .035) + Math.sin(K.s * 6) * .003, 6, dt); put(m, K); return left < .06 || K.v < .12 && (K.br || !open(K, d));
}
const noise = (m, K) => { const far = m.w.pos.distanceTo(K.g.position); loop('cart', clamp(K.v / 6) * clamp(1.25 - far / 26), .7 + K.v * .06); };
function ride(m, K, dt) {
  const w = m.w, a0 = K.yaw, was = K.s; w.look(); m.sw = 9; m.did = true; const end = roll(m, K, K.on, dt, MAX[lv()]); noise(m, K); w.yaw += K.yaw - a0; K.seat = Math.min(1, K.seat + dt * 2.6); const k = smooth(0, 1, K.seat), q = K.g.position, y = q.y + SIT + .012 * Math.sin(K.s * 7.3) * clamp(K.v / 5); w.pos.set(lerp(K.from.x, q.x, k), lerp(K.from.y, y, k) + .35 * Math.sin(k * PI) * (k < 1 ? 1 : 0), lerp(K.from.z, q.z, k)); w.vel.set(0, 0, 0); w.eye = damp(w.eye, 1.22, 6, dt); w.ground = true;
  { const want = K.on > 0 ? K.yaw + PI : K.yaw, d = Math.atan2(Math.sin(want - w.yaw), Math.cos(want - w.yaw)); if (K.seat < 1) w.yaw += d * Math.min(1, dt * 3.5); } K.click = (K.click || 0) + Math.abs(K.s - was); if (K.click > 1.04) { K.click = 0; sfx('tick', .25 + K.v * .03); }
  if (!end || K.seat < 1) return; const gap = !open(K, K.on) && !K.br; out(m, K); if (gap) toast('There\u2019s a piece of rail missing here, so this is as far as it goes.', 'bad', 4600); if (K.s < TOPS + .8) empty(m, K);
}
// Out of the cart, on the side where there is more room
function out(m, K) {
  const w = m.w, q = K.g.position, d0 = K.on; K.on = K.br = 0; K.v = 0; K.lean = 0; m.rider = null; loop('cart', 0); sfx('clank', .5); put(m, K); let best = null; for (const [x, z] of [[1.02, 0], [-1.02, 0], [1.1, .7], [-1.1, .7], [1.1, -.7], [-1.1, -.7], [0, 1.35 * d0], [0, -1.35 * d0]]) { const c = Math.cos(K.yaw), s = Math.sin(K.yaw), px = q.x + x * c + z * s, pz = q.z - x * s + z * c, y = m.floorY(px, q.y + .9, pz); if (Math.abs(y - q.y) > .75) continue; const f = Math.min(...[.5, 1.1, 1.6].map(h => -m.d(px, y + h, pz))) - (x ? 0 : .25); if (!best || f > best.f + .06) best = { f, x: px, y, z: pz }; } if (best) w.pos.set(best.x, best.y + .04, best.z); else w.pos.set(q.x, q.y + .1, q.z); w.vel.set(0, 0, 0); w.ground = true;
}
export function tick(m, dt) {
  const K = m.kart; if (!K) return; K.t += dt; if (K.on) return;
  if (K.au) { const w = m.w, end = roll(m, K, K.au, dt, w.pos.distanceTo(K.g.position) > 24 ? 14 : 6.5, K.au > 0 ? K.back : undefined); noise(m, K); if (end) { if (K.au < 0 && K.s < TOPS + .8) { empty(m, K); K.au = 1; K.v = .2; } else if (K.au < 0) { K.au = 1; toast('The cart can\u2019t get past a gap in the rails, so it\u2019s coming back.', 'bad', 4600); } else { K.au = 0; K.v = 0; loop('cart', 0); sfx('clank', .4); if (w.pos.distanceTo(K.g.position) > 6) toast('The cart is back.', '', 2600); } } }
  { /* nobody walks through it */ const w = m.w, q = K.g.position, dx = w.pos.x - q.x, dz = w.pos.z - q.z, c = Math.cos(K.yaw), s = Math.sin(K.yaw), x = dx * c - dz * s, z = dx * s + dz * c, ax = .44 + .30, az = .66 + .30; if (!m.rider && w.pos.y < q.y + .8 && w.pos.y > q.y - 1.6 && Math.abs(x) < ax && Math.abs(z) < az) { let nx = x, nz = z; if (ax - Math.abs(x) < az - Math.abs(z)) nx = (x < 0 ? -1 : 1) * ax; else nz = (z < 0 ? -1 : 1) * az; w.pos.x = q.x + nx * c + nz * s; w.pos.z = q.z - nx * s + nz * c; } }
  heapOf(K, m);
}