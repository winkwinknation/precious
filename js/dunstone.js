// How the people of the lost city built: squared stone, round arches, bronze, and doors made for somebody a head shorter than you.
// Everything here only puts shapes into a Builder. The city itself is in duncity.js.
import { THREE, PI, TAU, RNG, clamp, lerp } from './core.js';
import { MATS, defMat } from './world.js';
import { canvas, tex } from './props.js';
import { inside, rod, W2 } from './room.js';

export const GREY = [.66, .68, .69], DARK = [.40, .42, .45], PALE = [.90, .88, .82], BZ = [.92, .70, .42];
export const mul = (c, k) => c.map(v => v * k);
const LIT = ['works', 'hall', 'gate', 'bridge', 'forge', 'far']; // one kind of window glass for every part of the city, so that each can be lit by itself

// ---------- what it is made of ----------
let done = false;
export function dunMats() {
  if (done) return; done = true;
  if (!MATS.bronze_) defMat('bronze_', new THREE.MeshStandardMaterial({ color: 0xb08050, metalness: 1, roughness: .4, vertexColors: true }));
  for (const k of LIT) defMat('pane_' + k, new THREE.MeshStandardMaterial({ color: 0x1a120a, emissive: 0xffa040, emissiveIntensity: 0, roughness: .25, vertexColors: true }));
  for (const k of LIT) defMat('glow_' + k, new THREE.MeshStandardMaterial({ color: 0x2a2018, emissive: 0xffb765, emissiveIntensity: 0, roughness: .3, vertexColors: true }));
  // the frieze: rings linked into each other, with a hammer in every second one
  { const [c, x] = canvas(1024, 128), [h, y] = canvas(1024, 128); x.fillStyle = '#8b8d8c'; x.fillRect(0, 0, 1024, 128); y.fillStyle = '#555'; y.fillRect(0, 0, 1024, 128);
    const both = f => { f(x, '#5f6163', '#a9aba8'); f(y, '#777', '#ddd'); };
    for (let i = 0; i < 1024; i += 2) { x.fillStyle = `rgba(${i % 4 ? '30,30,34' : '210,208,200'},.05)`; x.fillRect(Math.random() * 1024, Math.random() * 128, 2 + Math.random() * 16, 1 + Math.random() * 3); }
    both((q, lo, hi) => { q.lineWidth = 6; for (const Y of [9, 119]) { q.strokeStyle = lo; q.beginPath(); q.moveTo(0, Y + 3); q.lineTo(1024, Y + 3); q.stroke(); q.strokeStyle = hi; q.beginPath(); q.moveTo(0, Y); q.lineTo(1024, Y); q.stroke(); }
      for (let i = -1; i < 9; i++) { const X = i * 128 + 64; q.lineWidth = 13; q.strokeStyle = lo; q.beginPath(); q.arc(X, 66, 40, 0, TAU); q.stroke(); q.lineWidth = 9; q.strokeStyle = hi; q.beginPath(); q.arc(X, 64, 40, 0, TAU); q.stroke(); q.beginPath(); q.arc(X + 64, 64, 22, 0, TAU); q.lineWidth = 7; q.stroke(); if (i % 2) { q.fillStyle = hi; q.fillRect(X - 4, 42, 8, 48); q.fillRect(X - 17, 40, 34, 14); } else { q.fillStyle = hi; q.beginPath(); q.moveTo(X, 42); q.lineTo(X + 16, 64); q.lineTo(X, 86); q.lineTo(X - 16, 64); q.fill(); } } });
    const m = tex(c, 1), b = tex(h, 0); for (const t of [m, b]) { t.wrapS = THREE.RepeatWrapping; t.needsUpdate = true; } defMat('frieze', new THREE.MeshStandardMaterial({ map: m, bumpMap: b, bumpScale: 2.4, roughness: .82, vertexColors: true })); }
  // the six signs, one for every part of the city: gate, bridge, forge, archive, water, hall
  { const [c, x] = canvas(768, 128); x.clearRect(0, 0, 768, 128); SIGNS.forEach((f, i) => { x.save(); x.translate(i * 128 + 64, 64); x.strokeStyle = x.fillStyle = '#fff'; x.lineWidth = 9; x.lineCap = 'round'; x.lineJoin = 'round'; f(x); x.restore(); }); const t = tex(c, 1); defMat('sign_', new THREE.MeshStandardMaterial({ map: t, color: 0xd8a860, metalness: .9, roughness: .38, transparent: true, alphaTest: .4, vertexColors: true })); }
}
const line = (x, ...p) => { x.beginPath(); x.moveTo(p[0], p[1]); for (let i = 2; i < p.length; i += 2) x.lineTo(p[i], p[i + 1]); x.stroke(); };
export const SIGNS = [
  x => { x.beginPath(); x.arc(0, -4, 34, PI, 0); x.stroke(); line(x, -34, -4, -34, 40); line(x, 34, -4, 34, 40); line(x, 0, -38, 0, 40); }, // gate
  x => { x.beginPath(); x.arc(0, 34, 38, PI * 1.08, PI * 1.92); x.stroke(); line(x, -46, -10, 46, -10); line(x, -20, -10, -20, 4); line(x, 20, -10, 20, 4); }, // bridge
  x => { line(x, 0, -8, 0, 44); line(x, -34, -22, 34, -22); line(x, -34, -36, 34, -36); line(x, -34, -36, -34, -10); line(x, 34, -36, 34, -10); }, // forge
  x => { line(x, 0, -30, 0, 36); line(x, 0, -30, -40, -40, -40, 28, 0, 36); line(x, 0, -30, 40, -40, 40, 28, 0, 36); }, // archive
  x => { for (const y of [-26, 2, 30]) { x.beginPath(); x.moveTo(-42, y); x.bezierCurveTo(-22, y - 22, -18, y + 22, 0, y); x.bezierCurveTo(18, y - 22, 22, y + 22, 42, y); x.stroke(); } }, // water
  x => { line(x, -40, 38, 40, 38); line(x, -40, 38, -40, -20, -18, 2, 0, -38, 18, 2, 40, -20, 40, 38); }, // hall
];
export const SIGN_NAMES = ['the arch', 'the bridge', 'the hammer', 'the book', 'the waves', 'the crown'];
// one of the six signs, as a plate on a wall. It looks towards +z
export const sign = (b, i, x, y, z, s, o = {}) => /* one of six in a row on the same picture */ { const g = new THREE.PlaneGeometry(s, s), U = g.attributes.uv; for (let k = 0; k < 4; k++) U.setX(k, (i + U.getX(k)) / 6); b.geo('sign_', g, x, y, z, o); };
// how brightly the windows and lamps of one part burn: 0 to 1
export const glow = (k, v) => { MATS['pane_' + k].emissiveIntensity = v * 1.5; MATS['glow_' + k].emissiveIntensity = v * 5; };

// ---------- shapes ----------
// A round arch of cut stones, open to the bottom. w: clear width, sp: where the curve starts, t: height of the stones, d: depth
export function arch(b, m, w, sp, t, d, o = {}) {
  const n = o.n || Math.max(9, Math.round(w * 1.7) * 2 + 1), R = w / 2, c = o.c || GREY, r = RNG(o.seed || 3), z = o.z || 0; for (let i = 0; i < n; i++) { const g = .0022 * 6 / w, a0 = i / n * PI + g, a1 = (i + 1) / n * PI - g, key = o.key !== 0 && i === (n - 1) / 2, Q = R + t * (key ? 1.22 : 1), f = d / 2 + (key ? .07 : 0), k = { c: mul(c, .84 + r() * .28), uv: [r(), r()] }, p = (a, q, zz) => [-Math.cos(a) * q, sp + Math.sin(a) * q, z + zz];
    b.quad(m, p(a0, R, f), p(a1, R, f), p(a1, Q, f), p(a0, Q, f), k); if (!o.front) b.quad(m, p(a1, R, -f), p(a0, R, -f), p(a0, Q, -f), p(a1, Q, -f), k); b.quad(m, p(a0, R, f), p(a0, R, -f), p(a1, R, -f), p(a1, R, f), { ...k, c: mul(k.c, .86) }); if (!o.flush) b.quad(m, p(a0, Q, f), p(a1, Q, f), p(a1, Q, -f), p(a0, Q, -f), k); }
  // the stones that it stands on
  if (o.legs !== 0) for (const s of [-1, 1]) { let y = 0, i = 0; while (y < sp - .01) { const h = Math.min(sp - y, .42 + r() * .2), e = (i++ % 2) * .1 * t; b.box(m, s * (R + t / 2 + e / 2), y, z, t + e, h - .012, d, { c: mul(c, .84 + r() * .28), no: 'b', uv: [r(), r()] }); y += h; } }
}
// A wall with one round opening. W, H: size, w, sp: the opening. It stands on y = 0 and looks towards +z; back: also from behind
export function archWall(b, m, W, H, w, sp, d, o = {}) {
  const R = w / 2, n = o.n || Math.max(8, Math.round(w * 3)), x0 = o.x || 0, c = { c: o.c || GREY, ao: .82, ...(o.T ? { T: o.T } : {}) }, A = i => i / n * PI; for (const [f, on] of [[1, 1], [-1, o.back]]) { if (!on) continue; const z = f * d / 2, q = (x0a, y0, x1, y1, y2, y3) => f > 0 ? b.quad(m, [x0a, y0, z], [x1, y1, z], [x1, y2, z], [x0a, y3, z], c) : b.quad(m, [x1, y1, z], [x0a, y0, z], [x0a, y3, z], [x1, y2, z], c);
    if (x0 - R > -W / 2 + .01) q(-W / 2, 0, x0 - R, 0, H, H); if (x0 + R < W / 2 - .01) q(x0 + R, 0, W / 2, 0, H, H); for (let i = 0; i < n; i++) { const a = A(i), e = A(i + 1); q(x0 - Math.cos(a) * R, sp + Math.sin(a) * R, x0 - Math.cos(e) * R, sp + Math.sin(e) * R, H, H); } }
  const f = d / 2; b.quad(m, [x0 - R, 0, f], [x0 - R, 0, -f], [x0 - R, sp, -f], [x0 - R, sp, f], c); b.quad(m, [x0 + R, 0, -f], [x0 + R, 0, f], [x0 + R, sp, f], [x0 + R, sp, -f], c); for (let i = 0; i < n; i++) { const a = A(i), e = A(i + 1), p = (q, z) => [x0 - Math.cos(q) * R, sp + Math.sin(q) * R, z]; b.quad(m, p(a, f), p(a, -f), p(e, -f), p(e, f), { ...c, c: mul(c.c, .8) }); }
  if (o.top) b.quad(m, [-W / 2, H, f], [W / 2, H, f], [W / 2, H, -f], [-W / 2, H, -f], c); if (o.sides) { b.quad(m, [W / 2, 0, f], [W / 2, 0, -f], [W / 2, H, -f], [W / 2, H, f], c); b.quad(m, [-W / 2, 0, -f], [-W / 2, 0, f], [-W / 2, H, f], [-W / 2, H, -f], c); }
}
// A column, square with cut corners. s: thickness
export function column(b, x, y, z, s, h, o = {}) {
  const m = o.m || 'stone', c = o.c || GREY; b.box(m, x, y, z, s * 1.5, .22 * s, s * 1.5, { c: mul(c, .8), no: 'b' }); b.box(m, x, y + .22 * s, z, s * 1.3, .2 * s, s * 1.3, { c, no: 'b' });
  b.cyl(m, x, y + .42 * s, z, s * .60, s * .56, h - 1.12 * s, 8, { flat: 1, nocap: 1, turn: PI / 8, c, ao: .85 }); if (o.ring !== 0) for (const Y of o.rings || [.72 * s, h - .98 * s]) b.cyl('bronze_', x, y + Y, z, s * .635, s * .635, .10 * s, 8, { flat: 1, under: 1, turn: PI / 8, c: BZ });
  b.box(m, x, y + h - .70 * s, z, s * 1.14, .2 * s, s * 1.14, { c }); b.box(m, x, y + h - .5 * s, z, s * 1.36, .24 * s, s * 1.36, { c }); b.box(m, x, y + h - .26 * s, z, s * 1.62, .26 * s, s * 1.62, { c: mul(c, 1.06) }); if (o.solid !== 0) b.solid(x, z, s * 1.35, s * 1.35);
}
// The frieze along a wall. It looks towards +z, x: its middle
export const frieze = (b, x, y, z, L, h, o = {}) => { const g = new THREE.PlaneGeometry(L, h), U = g.attributes.uv, k = Math.max(1, Math.round(L / (h * 8) * 4) / 4); for (let i = 0; i < 4; i++) U.setX(i, U.getX(i) * k); b.geo('frieze', g, x, y, z, { c: o.c || PALE, ry: o.ry || 0 }); };
// A course of stone that stands out from the wall, with a slope on top
export const course = (b, x, y, z, L, h, d, o = {}) => { const m = o.m || 'stone', c = o.c || GREY, a = x - L / 2, e = x + L / 2; b.quad(m, [a, y, z + d], [e, y, z + d], [e, y + h * .6, z + d], [a, y + h * .6, z + d], { c }); b.quad(m, [a, y + h * .6, z + d], [e, y + h * .6, z + d], [e, y + h, z], [a, y + h, z], { c: mul(c, 1.1) }); b.quad(m, [a, y, z], [e, y, z], [e, y, z + d], [a, y, z + d], { c: mul(c, .6) }); for (const [s, X] of [[-1, a], [1, e]]) s > 0 ? b.quad(m, [X, y, z + d], [X, y, z], [X, y + h, z], [X, y + h * .6, z + d], { c }) : b.quad(m, [X, y, z], [X, y, z + d], [X, y + h * .6, z + d], [X, y + h, z], { c }); };

// ---------- things ----------
// A door: two leaves of bronze and iron in a round arch, shut. w: clear width, sp: where the curve starts
export function doors(b, w, sp, o = {}) {
  const R = w / 2, z = o.z || 0, n = 12, gap = .012 * Math.max(1, w / 2), M = o.m || 'verdi', c = o.c || [.74, .66, .5]; for (const s of [-1, 1]) for (let i = 0; i < n; i++) { const x0 = gap + (R - gap) * i / n, x1 = gap + (R - gap) * (i + 1) / n, y = x => sp + Math.sqrt(Math.max(0, R * R - x * x)), a = s > 0 ? x0 : -x1, e = s > 0 ? x1 : -x0; b.quad(M, [a, 0, z], [e, 0, z], [e, y(Math.abs(e)), z], [a, y(Math.abs(a)), z], { c, ao: .7 }); }
  b.box('black', 0, 0, z - .06, w, sp + R * .6, .02); for (const s of [-1, 1]) { for (const f of [.16, .5, .84]) { const Y = f * (sp + R * .55), L = Math.min(R, Math.sqrt(Math.max(.01, R * R - Math.max(0, Y - sp) ** 2))) - gap * 2; W2(b, 'bronze_', L, .11 * Math.sqrt(w), .05, s * (gap * 2 + L / 2), Y, z + .02, { c: BZ, r: .012 }); for (let i = 0; i < Math.max(2, Math.round(L / .4)); i++) b.geo('iron', new THREE.SphereGeometry(.026 * Math.sqrt(w), 8, 5), s * (gap * 2 + (i + .5) * L / Math.max(2, Math.round(L / .4))), Y, z + .05, { c: [.5, .5, .52] }); } W2(b, 'bronze_', .05 * Math.sqrt(w), sp + R * .86, .05, s * (gap + .03 * Math.sqrt(w)), (sp + R * .86) / 2, z + .02, { c: BZ, r: .01 });
    b.geo('bronze_', new THREE.TorusGeometry(.10 * Math.sqrt(w), .017 * Math.sqrt(w), 8, 22), s * .30 * Math.sqrt(w), .92 * Math.max(1, w / 2.6), z + .075, { c: mul(BZ, 1.1) }); b.geo('bronze_', new THREE.CylinderGeometry(.05 * Math.sqrt(w), .06 * Math.sqrt(w), .05, 12), s * .30 * Math.sqrt(w), .92 * Math.max(1, w / 2.6) + .10 * Math.sqrt(w), z + .05, { rx: PI / 2, c: BZ }); }
}
// A round window with a bronze star in it. part: which glass
export function round(b, x, y, z, r, part, o = {}) { const n = 16; b.geo('stone', new THREE.TorusGeometry(r + .07, .085, 6, 22), x, y, z + .01, { c: o.c || PALE }); b.geo(o.dark ? 'black' : 'pane_' + part, new THREE.CircleGeometry(r + .02, n), x, y, z + .012, { c: [1, .8 + (x * 7.3 % 1) * .2, .7] }); for (let i = 0; i < 3; i++) W2(b, 'bronze_', r * 2, .028, .03, x, y, z + .035, { rz: i * PI / 3 + PI / 6, c: mul(BZ, .8), r: .006 }); b.geo('bronze_', new THREE.CylinderGeometry(r * .2, r * .2, .05, 12), x, y, z + .04, { rx: PI / 2, c: BZ }); }
// A narrow window with a round head
export function slit(b, x, y, z, w, h, part, o = {}) { const R = w / 2; b.box(o.dark ? 'black' : 'pane_' + part, x, y, z + .004, w, h - R, .012, { no: 'bnwe', c: [1, .85, .7] }); b.geo(o.dark ? 'black' : 'pane_' + part, new THREE.CircleGeometry(R, 10, 0, PI), x, y + h - R, z + .01, { c: [1, .85, .7] }); inside(b, x, y, z, 0, () => arch(b, 'stone', w, h - R, .13, .12, { n: 7, c: o.c || PALE, front: 1, key: 0, seed: Math.round(x * 13 + y * 7) & 63 })); W2(b, 'stone', w + .42, .11, .2, x, y - .055, z + .06, { c: o.c || PALE, r: .02 }); W2(b, 'bronze_', .025, h - .05, .025, x, y + h / 2 - .02, z + .03, { c: mul(BZ, .8), r: .005 }); W2(b, 'bronze_', w, .025, .025, x, y + h * .5, z + .03, { c: mul(BZ, .8), r: .005 }); }
// A lamp of the city: a cage of bronze round a glass, on a post or on a bracket. Returns where the light is
export function lampHead(b, x, y, z, s, part) { b.geo('glow_' + part, new THREE.SphereGeometry(.13 * s, 14, 10), x, y, z, { s: [1, 1.35, 1] }); for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; rod(b, 'bronze_', [[x + Math.cos(a) * .10 * s, y - .26 * s, z + Math.sin(a) * .10 * s], [x + Math.cos(a) * .21 * s, y, z + Math.sin(a) * .21 * s], [x + Math.cos(a) * .10 * s, y + .25 * s, z + Math.sin(a) * .10 * s]], .013 * s, { c: BZ, n: 6, k: 5 }); } b.cyl('bronze_', x, y - .31 * s, z, .08 * s, .15 * s, .06 * s, 8, { flat: 1, under: 1, c: BZ }); b.cyl('bronze_', x, y + .23 * s, z, .19 * s, .03 * s, .16 * s, 8, { flat: 1, under: 1, c: BZ }); b.geo('bronze_', new THREE.TorusGeometry(.045 * s, .011 * s, 6, 14), x, y + .42 * s, z, { c: BZ }); return [x, y, z]; }
export function lampPost(b, x, y, z, part, h = 2.7) { b.cyl('stone', x, y, z, .30, .26, .34, 8, { flat: 1, turn: PI / 8, c: GREY }); b.cyl('stone', x, y + .34, z, .20, .15, .3, 8, { flat: 1, turn: PI / 8, c: GREY }); b.cyl('bronze_', x, y + .6, z, .065, .05, h - .92, 8, { flat: 1, c: mul(BZ, .72) }); for (const Y of [.66, h * .6]) b.cyl('bronze_', x, y + Y, z, .10, .10, .07, 8, { flat: 1, under: 1, c: BZ }); b.solid(x, z, .5, .5); return lampHead(b, x, y + h, z, 1.15, part); }
export function lampArm(b, x, y, z, part, s = 1) { /* out of a wall that looks towards +z */ rod(b, 'bronze_', [[x, y - .1, z], [x, y + .34 * s, z + .22 * s], [x, y + .52 * s, z + .5 * s]], .022 * s, { c: mul(BZ, .8), n: 10 }); b.cyl('bronze_', x, y - .16, z + .02, .09, .09, .12, 10, { under: 1, c: BZ }); return lampHead(b, x, y + .06 * s, z + .5 * s, s, part); }

// ---------- a house ----------
// Its front stands on z = 0 and looks towards +z, x: from -W/2 to W/2. o: { fl: floors, part, seed, shut, D: how deep, shop, noDoor }. Returns the lamps
export function house(b, W, o = {}) {
  const r = RNG((o.seed || 1) * 131 + 7), fl = o.fl || 2, h0 = 2.55, h1 = 2.15, H = h0 + (fl - 1) * h1 + .5, D = o.D || 5, part = o.part || 'gate', c = mul(GREY, .86 + r() * .3).map((v, i) => v * [1.04, 1, .95][i] ** (r() * 2)), L = [], dx = o.noDoor ? 0 : (r() - .5) * (W - 3.6), sg = Math.floor(r() * 3);
  // the front, with its door
  if (o.noDoor) b.box('ashlar', 0, 0, -.2, W, H, .4, { c, no: 'bnt', ao: .8 }); else inside(b, 0, 0, -.2, 0, () => archWall(b, 'ashlar', W, H, 1.36, 1.22, .4, { x: dx, c }));
  if (!o.noDoor) { inside(b, dx, 0, .02, 0, () => { arch(b, 'stone', 1.36, 1.22, .3, .2, { c: PALE, seed: o.seed, front: 1 }); doors(b, 1.36, 1.22, { z: -.2 }); b.box('stone', 0, 0, .28, 1.9, .10, .62, { c: PALE, no: 'b' }); }); if (r() < .62 || o.shop) L.push(lampArm(b, dx + 1.12, 1.72, .02, part, .72)); }
  b.box('ashlar', 0, 0, -D / 2 - .2, W, H, D - .4, { c, no: 'bs' }); b.box('stone', 0, H, -D / 2, W + .1, .1, D, { c: mul(c, .7), no: 'b' });
  // corner piers and the bands between the floors
  for (const s of [-1, 1]) { b.box('stone', s * (W / 2 - .2), 0, .08, .44, H + .12, .2, { c: mul(GREY, .95), no: 'bn', ao: .8 }); b.box('stone', s * (W / 2 - .2), 0, .12, .56, .5, .3, { c: mul(GREY, .8), no: 'bn' }); b.box('bronze_', s * (W / 2 - .2), H - .34, .09, .46, .08, .22, { c: BZ }); }
  course(b, 0, h0 - .06, 0, W - .86, .16, .12); for (let f = 1; f < fl; f++) { const y = h0 + (f - 1) * h1, n = Math.max(1, Math.round((W - 1.4) / 1.75)), kind = (sg + f) % 3; if (f > 1) course(b, 0, y - .05, 0, W - .86, .13, .09); for (let i = 0; i < n; i++) { const x = (i - (n - 1) / 2) * (W - 1.3) / n, dark = r() < .28; kind === 1 ? round(b, x, y + 1.12, 0, .4, part, { dark }) : slit(b, x, y + .46, 0, kind ? .62 : .5, 1.18, part, { dark }); } }
  if (W > 5.4 && !o.noDoor) { const X = dx > 0 ? dx - 2.35 : dx + 2.35; if (o.shop) { b.box('pane_' + part, X, .92, .004, 1.9, 1.05, .012, { no: 'bnwe' }); for (let i = 0; i < 5; i++) W2(b, 'bronze_', .035, 1.05, .04, X - .8 + i * .4, 1.44, .03, { c: mul(BZ, .8), r: .006 }); W2(b, 'stone', 2.3, .16, .42, X, .84, .14, { c: PALE, r: .02 }); W2(b, 'stone', 2.3, .2, .24, X, 2.07, .08, { c: PALE, r: .02 }); } else round(b, X, 1.42, 0, .34, part, { dark: r() < .3 }); }
  frieze(b, 0, H - .2, .006 + .012, W - .9, .34); course(b, 0, H, -.02, W + .16, .2, .26, { c: PALE }); // the edge of the roof, with teeth
  for (let i = 0, n = Math.round(W / 1.05); i < n; i++) b.box('stone', (i - (n - 1) / 2) * W / n, H + .16, -.12, W / n * .58, .42, .3, { c: mul(GREY, .92 + r() * .16), no: 'b' }); b.solid(0, -D / 2, W + .1, D + .1); if (o.sign !== undefined) { b.geo('bronze_', new THREE.CylinderGeometry(.46, .46, .05, 28), dx, 2.62 + .5, .08, { rx: PI / 2, c: mul(BZ, .55) }); sign(b, o.sign, dx, 3.12, .112, .6); }
  return L;
}
// Houses far off on the slope, only there to be looked at: a box, a few windows, a dark door
export function farHouse(b, W, fl, seed, part = 'far') { const r = RNG(seed * 37 + 5), H = fl * 2.4 + .6, c = mul(GREY, .62 + r() * .22); b.box('ashlar', 0, -4, -2, W, H + 4, 4, { c, no: 'bn' }); b.box('stone', 0, H, -1.9, W + .4, .3, 4.5, { c: mul(c, 1.15), no: 'bn' }); for (let f = 0; f < fl; f++) for (let i = 0, n = Math.max(2, Math.round(W / 1.8)); i < n; i++) { if (r() < .22) continue; const x = (i - (n - 1) / 2) * (W - .6) / n, lit = r() < .62; b.box(lit ? 'pane_' + part : 'black', x, f * 2.4 + .8, .01, .5, .95, .02, { no: 'bnwe', c: [1, .75 + r() * .25, .6 + r() * .2] }); b.geo(lit ? 'pane_' + part : 'black', new THREE.CircleGeometry(.25, 8, 0, PI), x, f * 2.4 + 1.75, .02, { c: [1, .8, .6] }); } }
// A low wall with piers, to keep people from falling: from a to b, on height y
export function parapet(b, ax, az, bx, bz, y, o = {}) { const L = Math.hypot(bx - ax, bz - az), a = Math.atan2(-(bz - az), bx - ax), n = Math.max(1, Math.round(L / (o.step || 3))), h = o.h || .92; inside(b, (ax + bx) / 2, y, (az + bz) / 2, a, () => { b.box('stone', 0, 0, 0, L, .26, .42, { c: mul(GREY, .85), no: 'b' }); b.box('ashlar', 0, .26, 0, L, h - .4, .26, { c: GREY, no: 'bt' }); b.box('stone', 0, h - .16, 0, L, .16, .44, { c: PALE }); for (let i = 0; i <= n; i++) { if (o.ends === 0 && (i === 0 || i === n)) continue; const x = -L / 2 + i * L / n; b.box('stone', x, 0, 0, .5, h + .14, .54, { c: GREY, no: 'b' }); b.box('stone', x, h + .14, 0, .62, .1, .66, { c: PALE }); b.box('stone', x, h + .24, 0, .34, .1, .36, { c: PALE, no: 'b' }); } b.solid(0, 0, L, .5, { y1: y + (o.high || 4), y0: y - 1 }); }); }
void clamp; void lerp;
