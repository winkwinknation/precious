// Reading a tree before you cut it. Which way it leans, which side of its crown is the heavy one, where the wind comes from, and what it would hit on the way down.
// Rules (read, pull, goes, way), and what you see of them: the way it will fall, drawn on the ground, and the small drawing in the corner.
import { THREE, V3, PI, TAU, clamp, lerp, smooth } from './core.js';
import { TREE } from './trees.js';
import { treeShape, hash } from './country.js';
import { WOOD, FIGURED } from './timber.js';

export const ang = a => Math.atan2(Math.sin(a), Math.cos(a)), TILT = .115;
// The heavy side of a crown, in the tree's own turn: how far the middle of its leaves is from the foot, as a part of how long the boughs are
function heavy(k, v) { const Q = treeShape(k, v); if (Q.hv) return Q.hv; const P = (Q.leaf || Q.wood).attributes.position, L = TREE[k].len || 2; let x = 0, z = 0, n = 0; for (let i = 0; i < P.count; i += 4) { if (P.getY(i) < Q.H * .25) continue; x += P.getX(i); z += P.getZ(i); n++; } x /= n || 1; z /= n || 1; const l = Math.hypot(x, z), m = Math.min(1, l / (L * .28)) / (l || 1); return Q.hv = [x * m, z * m]; }

// The wind of a trip: a: where it blows to, k: how hard
export function windOf(F) { const s = F.o.vis || F.o.seed || 1; return F.wind ||= { a: hash(3, 71, s) * TAU, k: .12 + .88 * hash(5, 73, s) ** 1.6 }; }
// What a tree is like. o: { reg, eye(): how well you see rare grain }. Everything is a matter of the seed, so that looking twice shows the same thing
export function read(F, T, o = {}) {
  const s = F.o.seed || 1, h = n => hash(T.id ?? T.i, n, s), reg = F.o.reg || 0, k = smooth(.30, 1, h(41)) * (reg ? 1 : .45) * (T.k === 'willow' || T.k === 'yew' || T.k === 'alder' ? 1.25 : 1) * (o.lean ?? F.o.lean ?? 1), a = h(42) * TAU; const t = Math.min(1.15, k) * TILT; T.ln = { a, k: Math.min(1, k) }; T.tx = Math.sin(a) * Math.tan(t); T.tz = Math.cos(a) * Math.tan(t); T.lq = new THREE.Quaternion().setFromAxisAngle(V3(Math.cos(a), 0, -Math.sin(a)), t); T.sink = T.r * 1.35 * Math.sin(t); T.y -= T.sink;
  if (T.own) { if (T.graft) T.fig = FIGURED[T.k]; return T; } if (T.big) return T; if (reg && h(43) < .10) T.rot = 1; else if (FIGURED[T.k] && h(44) < (o.fig ?? .085)) T.fig = FIGURED[T.k]; return T;
}
// Where everything together pulls it: a, and k between nothing and 1
export function pull(F, T) { const w = windOf(F), [hx, hz] = heavy(T.k, T.v), c = Math.cos(T.a || 0), s = Math.sin(T.a || 0), l = T.ln || { a: 0, k: 0 }, cx = hx * c + hz * s, cz = -hx * s + hz * c; const x = Math.sin(l.a) * l.k * .9 + cx * .38 + Math.sin(w.a) * w.k * .28, z = Math.cos(l.a) * l.k * .9 + cz * .38 + Math.cos(w.a) * w.k * .28; return { a: Math.atan2(x, z), k: Math.min(1, Math.hypot(x, z)), crown: Math.atan2(cx, cz), ck: Math.hypot(cx, cz) }; }
// Which way it will go if the notch looks towards face. o: { wedges, rope }. d: how far that is from where it wants to go. against: it will sit back on the cut. fwd: it goes over by itself, and splits if the notch is not deep enough
export function goes(F, T, face, o = {}) { const p = pull(F, T), d = ang(p.a - face), D = Math.abs(d), k = o.rope ? 0 : p.k * (o.wedges ? .4 : 1), dv = Math.sign(d) * Math.min(D, 1.25) * clamp(k * .62) * smooth(PI, 2.2, D); return { a: face + dv, d, dv, p, against: !o.rope && D > 1.75 && p.k > .42, fwd: !o.rope && D < .75 && p.k > .5 }; }

// What is in the way of tree T if it falls towards a. k: 'hang' (it catches on tree t, al metres away), 'hard' (it comes down on stone, or on something that somebody has built), or 'free'. brush: how many crowns it goes through. soft: water, or thick leaves
export function way(F, T, a) {
  const dx = Math.sin(a), dz = Math.cos(a), L = T.h * .9, K = TREE[T.k], half = K.len * .42 * T.s, b0 = T.h * (K.base ?? .3), out = { k: 'free', brush: 0, soft: 0, al: L, t: null };
  for (const t of F.trees) { if (t === T || t.gone && !t.hangs) continue; const x = t.x - T.x, z = t.z - T.z, al = x * dx + z * dz; if (al < .8 || al > L + 1) continue; const si = Math.abs(x * dz - z * dx), th = t.k === 'burnt' || t.r < T.r * .34; if (al < L * .84 && si < T.r * .8 + t.r + .16 && !th && al > 1.3) { if (out.k !== 'hang' || al < out.al) { out.k = 'hang'; out.t = t; out.al = al; } } else if (al > b0 * .8 && si < half + t.r) out.brush++; }
  if (out.k === 'hang') return out; let hard = 0, wet = 0, n = 0; const W = F.def?.water, P = F.map?.P; for (let s = 1.5; s < L * .8; s += .8) { const x = T.x + dx * s, z = T.z + dz * s, y = F.H(x, z); n++; if (W && y < W.y - .05) wet++; else if (P && P(x, z, y)[2] > .55) hard++; for (const f of F.fit || []) if (!f.gone && (f.r || 0) > .5 && Math.hypot(f.x - x, f.z - z) < Math.min(1.1, f.r * .45) && f.k !== 'ring' && f.k !== 'spring') { out.fit = f; hard += 3; break; } }
  out.soft = wet / n; if (hard / n > .22) out.k = 'hard'; return out;
}
// The best way for it, for your animals and for people you have hired: [face, what would happen]
export function best(F, T, o = {}) { let b = null; for (let i = 0; i < 24; i++) { const f = i / 24 * TAU, G = goes(F, T, f, o), W = way(F, T, G.a), v = (W.k === 'free' ? 0 : W.k === 'hard' ? 4 : 9) + W.brush * .5 + (G.against ? 5 : 0) + (G.fwd ? 1.2 : 0) + Math.abs(G.dv); if (!b || v < b.v) b = { v, f, G, W }; } return b; }

// ---------- what you see ----------
const COL = { free: [.45, 1.0, .42], brush: [.95, .9, .4], hard: [1.5, .75, .25], hang: [1.6, .30, .20] };
export const stateOf = W => W.k === 'free' && W.brush > 1 ? 'brush' : W.k;
// A strip of light on the ground, as long as the tree and as wide as its crown
export class Lane {
  constructor(F) { const N = this.N = 30, g = new THREE.BufferGeometry(), U = [], I = []; this.F = F; g.setAttribute('position', new THREE.BufferAttribute(new Float32Array((N + 1) * 9), 3)); for (let i = 0; i <= N; i++) for (let j = 0; j < 3; j++) { U.push(j / 2, i / N); if (i < N && j < 2) { const a = i * 3 + j; I.push(a, a + 3, a + 1, a + 1, a + 3, a + 4); } } g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); this.u = { c: { value: new THREE.Color() }, t: { value: 0 }, a: { value: 0 }, e: { value: 1 } };
    const m = new THREE.ShaderMaterial({ uniforms: this.u, transparent: true, depthWrite: false, side: THREE.DoubleSide, vertexShader: 'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position.z-=.0016*gl_Position.w;}', fragmentShader: 'uniform vec3 c;uniform float t,a,e;varying vec2 v;void main(){float s=abs(v.x-.5)*2.,ed=smoothstep(1.,.72,s),rim=smoothstep(.62,.86,s)*ed,st=.5+.5*sin((v.y*26.-t*2.4)-s*1.6);float al=(.16+.20*smoothstep(.35,.9,st)+.42*rim)*ed*smoothstep(0.,.05,v.y)*smoothstep(1.,.93,v.y)*a*(v.y>e?.35:1.);gl_FragColor=vec4(c,al);}' }); this.m = new THREE.Mesh(g, m); this.m.frustumCulled = false; this.m.renderOrder = 4; this.m.visible = false; F.scene.add(this.m); }
  show(T, a, W) { const key = T.i + '|' + a.toFixed(2) + W.k + W.brush; this.on = 1; if (key === this.key) return; this.key = key; const F = this.F, P = this.m.geometry.attributes.position, L = T.h * .93, K = TREE[T.k], b = K.base ?? .3, dx = Math.sin(a), dz = Math.cos(a), w = .3 + T.r, cw = Math.max(w, K.len * .42 * T.s); for (let i = 0; i <= this.N; i++) { const f = i / this.N, s = T.r + f * L, h = lerp(w, cw, smooth(b * .7, b + .25, f)) * (1 - .55 * smooth(.8, 1, f)); for (let j = 0; j < 3; j++) { const o = (j - 1) * h, x = T.x + dx * s + dz * o, z = T.z + dz * s - dx * o; let y = F.top(x, z); const q = F.def.water; if (q) y = Math.max(y, q.y); P.setXYZ(i * 3 + j, x, y + .07, z); } } P.needsUpdate = true; this.u.c.value.setRGB(...COL[stateOf(W)]); this.u.e.value = W.k === 'hang' ? clamp(W.al / L) : 1; }
  update(dt) { const u = this.u; u.t.value += dt; u.a.value = clamp(u.a.value + (this.on ? 1 : -1) * dt * 4); this.m.visible = u.a.value > .01; if (!this.on && u.a.value <= 0) this.key = ''; this.on = 0; }
}
// Seen from above, with yourself always at the lower edge
export class Chart {
  constructor() { const c = this.c = document.createElement('canvas'); c.className = 'treechart'; c.width = c.height = 260; this.x = c.getContext('2d'); document.body.append(c); this.a = 0; }
  // yaw: which way you look. G: goes(), W: way(). known: { pull: 1, name: text }
  show(F, T, yaw, face, G, W, o = {}) {
    this.on = 1; const key = [T.i, yaw.toFixed(2), face.toFixed(2), G.a.toFixed(2), W.k, W.brush, o.pull, o.wood].join('|'); if (key === this.key) return; this.key = key; const x = this.x, C = 130, R = T.h * 1.12, S = 112 / R, css = (c, a) => `rgba(${c.map(v => Math.min(255, Math.round(v * 190))).join()},${a})`, rot = (dx, dz) => { const c = Math.cos(yaw), s = Math.sin(yaw); return [C + (dx * c - dz * s) * S, C + (dx * s + dz * c) * S]; };
    x.clearRect(0, 0, 260, 260); x.save(); x.beginPath(); x.arc(C, C, 124, 0, TAU); x.fillStyle = 'rgba(16,20,12,.66)'; x.fill(); x.clip(); const col = COL[stateOf(W)], L = T.h * .92, wide = TREE[T.k].len * .42 * T.s, way1 = (a, c1, a1) => { const dx = Math.sin(a), dz = Math.cos(a), P = [[T.r, 0], [L * .4, T.r], [L * .55, wide], [L * .86, wide], [L, 0], [L * .86, -wide], [L * .55, -wide], [L * .4, -T.r]]; x.beginPath(); P.forEach(([s, w], i) => { const q = rot(dx * s + dz * w, dz * s - dx * w); i ? x.lineTo(...q) : x.moveTo(...q); }); x.closePath(); x.fillStyle = css(c1, a1); x.fill(); x.strokeStyle = css(c1, .95); x.lineWidth = 3; x.stroke(); };
    way1(G.a, col, .34); for (const t of F.trees) { if (t.gone && !t.hangs || t === T) continue; const dx = t.x - T.x, dz = t.z - T.z; if (Math.hypot(dx, dz) > R) continue; const [X, Y] = rot(dx, dz), on = t === W.t; x.beginPath(); x.arc(X, Y, Math.max(on ? 8 : 5, t.r * S * 1.3), 0, TAU); x.fillStyle = on ? '#ff6a48' : t.mk ? '#c9b48a' : '#7d8d64'; x.fill(); }
    if (o.pull && G.p.k > .12) { const [X, Y] = rot(Math.sin(G.p.a) * R * .5 * (.35 + G.p.k * .65), Math.cos(G.p.a) * R * .5 * (.35 + G.p.k * .65)), d = Math.atan2(Y - C, X - C); x.strokeStyle = x.fillStyle = '#ffe6a8'; x.lineWidth = 6; x.lineCap = 'round'; x.beginPath(); x.moveTo(C, C); x.lineTo(X, Y); x.stroke(); x.beginPath(); x.moveTo(X + Math.cos(d) * 14, Y + Math.sin(d) * 14); x.lineTo(X + Math.cos(d + 2.4) * 13, Y + Math.sin(d + 2.4) * 13); x.lineTo(X + Math.cos(d - 2.4) * 13, Y + Math.sin(d - 2.4) * 13); x.fill(); }
    x.beginPath(); x.arc(C, C, Math.max(8, T.r * S * 1.3), 0, TAU); x.fillStyle = '#e8d2a4'; x.fill(); x.fillStyle = '#7ff0d4'; const [ux, uy] = rot((F.w.pos.x - T.x) * 1, (F.w.pos.z - T.z) * 1); x.beginPath(); x.moveTo(ux, uy - 9); x.lineTo(ux + 8, uy + 8); x.lineTo(ux - 8, uy + 8); x.fill(); x.restore(); x.beginPath(); x.arc(C, C, 124, 0, TAU); x.strokeStyle = 'rgba(214,190,140,.7)'; x.lineWidth = 4; x.stroke();
  }
  update(dt) { this.a = clamp(this.a + (this.on ? 1 : -1) * dt * 6); const o = this.a.toFixed(2); if (o !== this.o) { this.o = o; this.c.style.opacity = o; this.c.style.display = this.a > .01 ? 'block' : 'none'; } if (!this.on && this.a <= 0) this.key = ''; this.on = 0; }
  gone() { this.c.remove(); }
}
// In words, for the first look at a tree
const SIDE = d => Math.abs(d) < .5 ? 'away from you' : Math.abs(d) > 2.64 ? 'towards you' : d > 0 ? d < 2 ? 'to the left' : 'to the left, towards you' : d > -2 ? 'to the right' : 'to the right, towards you';
export function words(F, T, yaw) { const p = pull(F, T), l = T.ln, out = yaw + PI, name = WOOD[T.k].n; if (p.k < .2) return `This ${name.toLowerCase()} stands straight. It will go where you want it.`; const S1 = SIDE(ang(p.a - out)), lean = l.k > .3 && Math.abs(ang(l.a - p.a)) < .9; return `${lean ? 'It leans' : p.ck > .5 && Math.abs(ang(p.crown - p.a)) < .9 ? 'Its crown is heavier' : 'The wind pushes it'} ${S1}${p.k > .55 ? ', and a lot' : ''}.`; }