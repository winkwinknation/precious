// The rock moves: as soon as the last lamp has left a level, it is a new one. A keystone in the arch at the landing holds it still.
// A level that is held keeps its seed and everything that went into making it, and a short list of what you did to it: every bite out of the rock, what you took, what you broke, and how far you have walked.
// When you come back, it is made again from the seed, and then all of that is done to it once more, without a sound.
import * as Beside from './beside.js'; import * as Rope from './rope.js'; import { V3, RNG, clamp, lerp } from './core.js';
import { S } from './state.js';
import { settle as fallAll, vanish, tick as fallTick } from './hold.js';

// ---------- numbers as letters ----------
const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_', B = Object.fromEntries([...A].map((c, i) => [c, i]));
const en = (v, n) => { let s = ''; v = Math.max(0, Math.min(64 ** n - 1, Math.round(v))); for (let i = 0; i < n; i++) { s = A[v % 64] + s; v = Math.floor(v / 64); } return s; }, de = (s, i, n) => { let v = 0; for (let k = 0; k < n; k++) v = v * 64 + (B[s[i + k]] || 0); return v; };
const XZ = 160 / 4095, YY = 70 / 2047, put = p => { const x = clamp(Math.round(p.x / XZ), 0, 4095), y = clamp(Math.round(p.y / YY), 0, 2047), z = clamp(Math.round(p.z / XZ), 0, 4095); return en(x, 2) + en(z, 2) + en(y, 2); }, get = /* and back */ (s, i = 0) => V3(de(s, i, 2) * XZ, de(s, i + 4, 2) * YY, de(s, i + 2, 2) * XZ);
const RAD = 26, OFF = .8 / 31; // how fine a radius and a small distance are kept

// ---------- the keystones ----------
export const dm = () => { const d = S.dm ||= {}; d.kit ||= {}; d.pack ||= []; return d; };
export const most = () => 1; // how many you can have by now
export const holds = () => dm().hold ||= {}, keys = () => dm().keys || 0, isHeld = l => !!holds()[l], free = () => Math.max(0, keys() - Object.keys(holds()).length);
export const held = l => { const h = holds()[l]; return h && h.sd !== undefined ? h : null; };

// ---------- what you do to the rock ----------
// One bite. A plain one is a place, a size and the point that was hit; a slab has the direction as well.
export function note(m, p, rad, at, flat) {
  const L = m.dug ||= [], q = { p: p.clone(), r: rad, at: at ? V3(at.x - p.x, at.y - p.y, at.z - p.z) : null, n: flat ? flat.n.clone() : null, k: flat ? flat.k : 0 }; L.push(q); m.dugN = (m.dugN || 0) + 1;
}
const code = q => (q.n ? 'c' : q.at ? 'a' : 'b') + put(q.p) + en(q.r * RAD, 1) + (q.at || q.n ? [q.at?.x || 0, q.at?.y || 0, q.at?.z || 0].map(v => en(clamp(v / OFF + 31, 0, 63), 1)).join('') : '') + (q.n ? [q.n.x, q.n.y, q.n.z].map(v => en(v * 31 + 31, 1)).join('') + en(q.k * 16, 1) : '');
const LEN = { a: 11, b: 8, c: 15 };
function decode(s) { const L = []; for (let i = 0; i < s.length;) { const t = s[i], n = LEN[t]; if (!n) break; const q = { p: get(s, i + 1), r: de(s, i + 7, 1) / RAD, at: null, n: null, k: 0 }; if (t !== 'b') q.at = V3(...[8, 9, 10].map(k => (de(s, i + k, 1) - 31) * OFF)); if (t === 'c') { q.n = V3(...[11, 12, 13].map(k => (de(s, i + k, 1) - 31) / 31)).normalize(); q.k = de(s, i + 14, 1) / 16; } L.push(q); i += n; } return L; }
// Many small bites lie almost on top of each other. The ones that a later or a larger one covers can go.
const MANY = 2400; function thin(L) {
  for (let k = .22; L.length > (k < .3 ? 400 : MANY) && k < .9; k += .12) { const G = new Map(), id = (x, y, z) => x + ',' + y + ',' + z, c = v => Math.floor(v / 1.2), keep = []; for (let i = L.length - 1; i >= 0; i--) { const q = L[i], x = c(q.p.x), y = c(q.p.y), z = c(q.p.z); let over = false; for (let a = -1; a < 2 && !over; a++) for (let b = -1; b < 2 && !over; b++) for (let e = -1; e < 2 && !over; e++) for (const o of G.get(id(x + a, y + b, z + e)) || []) if (!q.n && !o.n && o.r >= q.r * .92 && o.p.distanceToSquared(q.p) < (o.r * k + (o.r - q.r)) ** 2) { over = true; break; } if (over) continue; keep.push(q); const h = id(x, y, z); G.has(h) ? G.get(h).push(q) : G.set(h, [q]); } L = keep.reverse(); if (L.length <= MANY) break; } return L;
}

// ---------- writing it down ----------
const fp = m => { let h = 7; const f = v => { h = (h * 31 + Math.round(v * 10)) % 1000003; }; for (const s of m.segs) { f(s.a.x); f(s.b.z); f(s.r); } for (const G of m.gems) { f(G.p.x); f(G.p.y); f(G.ct); } for (const q of m.finds.L) if (q.k !== 'hall' && !q.xt) { f(q.p.x); f(q.p.z); } f(m.veins.length); return h; };
// What it is called by where it stood in the beginning. Called once, when the level has just been made.
export function mark(m) { m.keep3 = put; if (!m.keepable) return; m.fp = fp(m); m.gems.forEach(G => G.k0 = put(G.p)); m.finds.L.forEach(f => f.k0 = put(f.p)); (m.stuff || []).forEach(q => q.k0 = put(q.p)); m.dug = []; m.dugN = 0; }
const bare = G => ({ gem: G.gem, col: G.col, ct: G.ct, clarity: G.clarity, seed: G.seed, ...(G.ch?.length ? { ch: G.ch } : {}), ...(G.cr ? { cr: G.cr } : {}), ...(G.sh ? { sh: 1 } : {}) });
// tidy: 1 when you leave; before that, it is only a note in case the game is closed
export function pack(m, tidy) {
  const o = m.o; if (!m.keepable || !isHeld(o.level) || !m.dug) return; if (tidy) m.dug = thin(m.dug); const F = m.finds, was = held(o.level), h = holds()[o.level] = {
    v: 1, sd: o.seed, o: m.o0, k: m.kr, f: m.fp, day: S.day, d: m.deepest || 0,
    c: m.dug.map(code).join(''), s: F.seals.map((s, i) => s.open ? i : -1).filter(i => i >= 0),
    g: m.gems.filter(G => G.k0 && G.state && !G.nu).map(G => G.k0).join(''), ly: m.gems.filter(G => G.state === 1 && !G.fly).map(G => ({ ...bare(G), at: put(G.o.position) })),
    fi: F.L.filter(f => f.k0 && f.k !== 'hall' && (f.done || f.gone || f.seen)).map(f => f.k0 + en((f.done ? 1 : 0) + (f.gone ? 2 : 0) + (f.seen ? 4 : 0) + (f.how ? 8 : 0), 1)).join(''),
    st: (m.stuff || []).filter(q => q.gone && q.k0).map(q => q.k0).join(''), mo: F.moss.map((q, i) => q.gone ? en(i, 2) : '').join(''),
    m: m.segs.map(s => s.room ? en(s.seen ? 1 : 0, 1) + 'A' : en((s.t1 > s.t0 ? s.t0 : 0) * 63, 1) + en((s.t1 > s.t0 ? s.t1 : 0) * 63, 1)).join(''),
    nu: m.nu ? { v: m.nu.v, g: m.nu.g.filter(G => !G.G?.state).map(({ G, ...q }) => q) } : { v: [], g: [] }, n0: m.gems.filter(G => G.k0 && !G.nu).length, no: was?.no || 0, x: Beside.pack(m), rp: Rope.pack(m),
  }; h.t = h.g.length / 6; void lerp; return h;
}

// ---------- and putting it back ----------
const many = (s, n) => { const L = []; for (let i = 0; i + n <= s.length; i += n) L.push(s.slice(i, i + n)); return L; };
const near = (L, k) => { let q = L.find(e => e.k0 === k && !e._t); if (!q) { const p = get(k); q = L.find(e => e.k0 && !e._t && get(e.k0).distanceToSquared(p) < .02); } if (q) q._t = 1; return q; };
// The rock first. m.quiet: no pictures, no sounds, no falling yet.
export function back(m) {
  mark(m); const h = m.o.held; if (!h) return false; if (h.f !== m.fp) { m.lost = 1; return false; }
  m.quiet = m.mute = 1; const F = m.finds; for (const i of h.s) if (F.seals[i]) F.breach(F.seals[i]); m.dug = decode(h.c); for (const q of m.dug) m.carve(q.p, q.r, q.at ? q.at.clone().add(q.p) : null, q.n ? { n: q.n, k: q.k } : null);
  const gone = L => L.forEach(e => delete e._t); for (const k of many(h.g, 6)) { const G = near(m.gems, k); if (G) { G.state = 2; m.scene.remove(G.o); } } gone(m.gems);
  for (const k of many(h.fi, 7)) { const f = near(F.L, k.slice(0, 6)), b = de(k, 6, 1); if (f) F.again(f, b & 1, b & 2, b & 4, b & 8); } gone(F.L);
  for (const k of many(h.st, 6)) { const q = near(m.stuff || [], k); if (q) vanish(m, q); } gone(m.stuff || []); const old = S.day - (h.day || 0);
  if (old < 3) for (const k of many(h.mo, 2)) { const q = F.moss[de(k, 0, 2)]; if (q) { q.gone = 1; F.mossUp?.(de(k, 0, 2)); } } // small mushrooms are back after three days
  fallAll(m); for (let i = 0; i < 4 && m.falling?.length; i++) fallTick(m, 30); F.settle(m.start, 1e4); for (const f of F.L) if (f.drop !== undefined) { f.o.position.y = f.drop; f.drop = undefined; }
  m.segs.forEach((s, i) => { const a = de(h.m, i * 2, 1), b = de(h.m, i * 2 + 1, 1); if (s.room) s.seen = a; else if (b > a) { s.t0 = a / 63; s.t1 = b / 63; } }); m.deepest = h.d; if (h.x) Beside.again(m, h.x, old); if (h.rp) Rope.again(m, h.rp); grow(m, h, old);
  m.quiet = m.mute = 0; m.kick = 0; m.ly = h.ly; m.old = old; return true;
}
// Stones that were lying about when you left (once everything else is there)
export function lying(m) { for (const q of m.ly || []) { const { at, ...G } = q; m.popGem(G, get(at)); const g = m.gems[m.gems.length - 1]; g.v.set(0, 0, 0); g.t = 1; } m.ly = null; }

// ---------- what grows back ----------
// A level that stands still makes new ore as well, only slowly: about a sixth of what it had in the beginning for every day that you stay away, and never more than you have taken.
const DAY = .16, MOST = 6; function grow(m, h, days) {
  const N = m.nu = { v: (h.nu?.v || []).slice(), g: [] }, vein = v => m.veinIn({ k: v[0], a: get(v[1]), b: get(v[2]), r: v[3], rich: v[4], sd: v[5] }), gem = q => { const { at, dp, ...e } = q, G = { ...e, p: get(at), state: 0, deep: !!dp, nu: 1 }; m.gems.push(G); m.gemIn(G, RNG(e.seed)); if (!dp) m.veinIn({ k: 'qz', a: G.p, b: G.p.clone().add(V3(.04, .04, .04)), r: .2, rich: 0, dim: .5, sd: e.seed % 99 }); N.g.push({ ...q, G }); };
  N.v.forEach(vein); (h.nu?.g || []).forEach(gem); const k = Math.min(MOST, days) * DAY; if (!(k > 0)) return;
  const r = RNG(S.day * 131 + m.o.seed), L = m.L, W = m.segs.filter((s, i) => i > 0), n = Math.round(Math.min((h.t || 0) - N.g.length, h.n0 * k)), spot = () => { for (let i = 0; i < 40; i++) { const s = W[Math.floor(r() * W.length)], t = r(), f = lerp(s.w0, s.w1, t); if (r() > .4 + .6 * f) continue; const p = s.a.clone().lerp(s.b, t), a = r() * 6.283, d = V3(Math.cos(a), r.range(-.2, .55), Math.sin(a)).normalize(), w = m.wall(p, d, 6); if (w && m.free3(w, 1.2)) return { w, d, f }; } return null; };
  for (let i = 0; i < n; i++) for (let j = 0; j < 6; j++) { const s = spot(); if (!s) continue; const p = s.w.clone().addScaledVector(s.d, r.range(.02, .2)); if (!m.seat(p, false) || !m.clear(p, .5) || m.finds.near(p, 1.1) || m.gems.some(G => G.state === 0 && G.p.distanceToSquared(p) < 1)) continue; const G = m.gemFor(s.f, null, false, r); m.show(p, .055 * Math.pow(G.ct, .45)); if (m.open(p, .055 * Math.pow(G.ct, .45) * .8) < .36) continue; gem({ ...G, at: put(p) }); break; }
  const tot = Math.round(m.metres * .098 * k), pick = f => { let t = 0; const Q = L.ore.map(q => [q[0], t += q[1]]), e = r() * t; return (Q.find(q => e < q[1]) || Q[0])[0]; }; for (let i = 0; i < Math.min(tot, m.dug.length / 14); i++) { const s = spot(); if (!s) continue; const t = V3(s.d.z, r.range(-.6, .6), -s.d.x).normalize().multiplyScalar(r() < .5 ? 1 : -1).addScaledVector(s.d, r.range(.15, .6)).normalize(), a = s.w.clone().addScaledVector(s.d, .12), v = [pick(s.f), put(a), put(a.clone().addScaledVector(t, r.range(1.1, 2.4) + s.f * .8)), Math.round((r.range(.19, .34) + s.f * .1) * 100) / 100, Math.round((r.range(.65, 1.1) + s.f * .5) * 100) / 100, Math.round(r() * 99)]; N.v.push(v); vein(v); }
  while (N.v.length > 60) N.v.shift();
}
