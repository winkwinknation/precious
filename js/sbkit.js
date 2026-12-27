// Shapes that the Second Book needs in more than one place: hands, gloves, and the nine marks.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, noise3 } from './core.js';
import { merge } from './shapes.js';
import { light, maps } from './tex.js';
import { MATS, defMat } from './world.js';
import { canvas, tex, grid } from './props.js';
import { rod, inside } from './room.js';

// The marks on the nine chairs, and inside the cuffs of the nine pairs of gloves
export const MARKS = ['needle', 'key', 'leaf', 'lamp', 'pen', 'loaf', 'rope', 'star', 'ring'];
export const MARKN = { needle: 'a needle', key: 'a key', leaf: 'a leaf', lamp: 'a lamp', pen: 'a pen', loaf: 'a loaf', rope: 'a knot', star: 'a star', ring: 'a ring' };
// draws one of them round X, Y in lines of the colour that is set. s: half its size
export function drawMark(x, k, X, Y, s, w = s * .11) {
  x.save(); x.translate(X, Y); x.scale(s, s); x.lineWidth = w / s; x.lineCap = x.lineJoin = 'round'; const L = (...p) => { x.beginPath(); p.forEach(([a, b], i) => i ? x.lineTo(a, b) : x.moveTo(a, b)); x.stroke(); }, C = (a, b, r, u = 0, v = TAU) => { x.beginPath(); x.arc(a, b, r, u, v); x.stroke(); };
  if (k === 'needle') { L([-.62, .72], [.5, -.56]); x.beginPath(); x.ellipse(.6, -.67, .1, .2, .72, 0, TAU); x.stroke(); x.beginPath(); x.moveTo(.62, -.7); x.bezierCurveTo(1.0, -.2, .1, .1, .4, .42); x.bezierCurveTo(.6, .66, .2, .9, -.1, .74); x.stroke(); }
  if (k === 'key') { C(-.42, -.42, .33); L([-.18, -.18], [.66, .66]); L([.3, .3], [.12, .5]); L([.52, .52], [.34, .72]); }
  if (k === 'leaf') { x.beginPath(); x.moveTo(-.62, .7); x.bezierCurveTo(-.9, -.3, -.1, -.86, .72, -.74); x.bezierCurveTo(.84, .1, .3, .86, -.62, .7); x.stroke(); L([-.8, .88], [.42, -.42]); L([-.2, .24], [-.26, -.22]); L([.1, -.08], [.5, .02]); }
  if (k === 'lamp') { L([-.4, .74], [.4, .74]); L([-.34, .74], [-.34, -.3]); L([.34, .74], [.34, -.3]); L([-.46, -.3], [.46, -.3], [0, -.66], [-.46, -.3]); C(0, -.78, .12); x.beginPath(); x.moveTo(0, -.12); x.quadraticCurveTo(.3, .28, 0, .46); x.quadraticCurveTo(-.3, .28, 0, -.12); x.stroke(); }
  if (k === 'pen') { x.beginPath(); x.moveTo(-.7, .8); x.quadraticCurveTo(-.3, .1, .72, -.8); x.quadraticCurveTo(.66, .2, -.4, .42); x.stroke(); L([-.02, .06], [.36, -.02]); L([.24, -.24], [.6, -.3]); }
  if (k === 'loaf') { x.beginPath(); x.ellipse(0, .1, .8, .52, 0, 0, TAU); x.stroke(); for (const q of [-.4, 0, .4]) L([q - .12, .3], [q + .14, -.14]); }
  if (k === 'rope') { x.beginPath(); x.moveTo(-.86, .5); x.bezierCurveTo(.3, .5, .9, -.1, .34, -.5); x.bezierCurveTo(-.05, -.78, -.6, -.4, -.34, -.02); x.bezierCurveTo(-.05, .4, .4, .5, .86, .5); x.stroke(); }
  if (k === 'star') { x.beginPath(); for (let i = 0; i < 16; i++) { const a = i / 16 * TAU - PI / 2, r = i % 4 === 0 ? .92 : i % 2 ? .26 : .5; x[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } x.closePath(); x.stroke(); }
  if (k === 'ring') { C(0, .18, .54); C(0, .18, .4); L([-.2, -.44], [0, -.24], [.2, -.44], [.1, -.68], [-.1, -.68], [-.2, -.44]); }
  x.restore();
}
// A small board with one mark burnt into it, as a material
export const markMat = k => { const n = 'sbm_' + k; if (!MATS[n]) { const [c, x] = canvas(128, 128), r = RNG(MARKS.indexOf(k) * 7 + 3); x.fillStyle = '#7a5636'; x.fillRect(0, 0, 128, 128); for (let i = 0; i < 60; i++) { x.fillStyle = `rgba(${r() < .5 ? '40,24,10' : '190,140,90'},${.05 + r() * .12})`; x.fillRect(0, r() * 128, 128, 1 + r() * 2); } x.strokeStyle = 'rgba(24,12,4,.92)'; drawMark(x, k, 64, 64, 42, 6); x.strokeStyle = 'rgba(255,210,150,.25)'; drawMark(x, k, 65.5, 66, 42, 1.6); defMat(n, new THREE.MeshStandardMaterial({ map: tex(c, 1), roughness: .6, vertexColors: true })); } return n; };

// soft leather in any colour
export const kid = () => { if (!MATS.kid) { const L = maps('leather'); defMat('kid', new THREE.MeshStandardMaterial({ color: 0xffffff, normalMap: L.normalMap, normalScale: new THREE.Vector2(.45, .45), roughness: .8, vertexColors: true })); } return 'kid'; };
// ---------- hands ----------
// An open hand that stands on its wrist and looks along +z. k: how much thicker (a glove over it), curl 0 to 1, sp: how far the fingers are apart
// Fingers and palm are one skin: rings of points that follow the bones, with the palm squeezed flat
export function handGeo({ k = 0, curl = .12, sp = 1, cuff = 0, seed = 1 } = {}) {
  const lo = light(), P = [], nu = lo ? 9 : 16, nv = lo ? 9 : 18, r = RNG(seed);
  const tube = (pts, rad, flat = 1) => { const c = new THREE.CatmullRomCurve3(pts.map(p => V3(...p)), false, 'catmullrom', .5), up = V3(0, 0, 1), T = V3(), A = V3(), B = V3(), q = V3(); return grid(nu, nv, (u, v) => { const e = v > .86 ? Math.sqrt(Math.max(0, 1 - ((v - .86) / .14) ** 2)) : 1, a = u * TAU; c.getPoint(Math.min(1, v), q); c.getTangent(Math.min(1, v), T); A.crossVectors(T, up).normalize(); B.crossVectors(A, T).normalize(); const R = (rad(v) + k) * Math.max(.02, e); return [q.x + (A.x * Math.cos(a) + B.x * Math.sin(a) * flat) * R, q.y + (A.y * Math.cos(a) + B.y * Math.sin(a) * flat) * R, q.z + (A.z * Math.cos(a) + B.z * Math.sin(a) * flat) * R, u, v * 2, .9 + .1 * v]; }, { exact: 1, loop: 1 }); };
  // the palm: a flat shape that grows out of a round wrist
  P.push(grid(lo ? 14 : 26, lo ? 8 : 16, (u, v) => { const a = u * TAU, w = lerp(.0265, .043, smooth(.08, .55, v)) * (v > .9 ? Math.sqrt(1 - ((v - .9) / .1) ** 2 * .75) : 1) + k, d = lerp(.0215, .0145, smooth(.1, .6, v)) * (v > .85 ? Math.sqrt(1 - ((v - .85) / .15) ** 2 * .9) : 1) + k, y = v * .118, n = 2.6, c = Math.cos(a), s = Math.sin(a), q = 1 / Math.pow(Math.pow(Math.abs(c), n) + Math.pow(Math.abs(s), n), 1 / n); return [c * q * w, y, s * q * d + .004 * Math.exp(-(((c - .55) / .4) ** 2) - ((v - .4) / .3) ** 2) * (s > 0 ? 1 : 0), u * 2, v, .94]; }, { exact: 1, loop: 1 }));
  for (let i = 0; i < 4; i++) { const x = -.0315 + i * .021, L = [.062, .077, .081, .070][i], a = (i - 1.5) * .075 * sp, y0 = .100 + [0, .008, .010, .005][i], cu = curl * (1 + .25 * (r() - .5)), p = [[x, y0 - .012, 0]]; let X = x, Y = y0, Z = 0, b = 0; for (let j = 0; j < 3; j++) { const l = L * [.42, .32, .26][j]; b += cu * [.6, 1.1, .8][j]; X += Math.sin(a) * l; Y += Math.cos(a) * Math.cos(b) * l; Z += Math.sin(b) * l; p.push([X, Y, Z]); } P.push(tube(p, v => lerp(.0104, .0076, v) * (i === 0 ? .88 : 1) * (1 + .06 * Math.sin(v * 9)))); }
  { const p = [[.022, .028, .004], [.044, .052, .010], [.060, .078, .015 + curl * .02], [.067, .104, .016 + curl * .045]]; P.push(tube(p, v => lerp(.0150, .0088, v))); }
  if (cuff) P.push(grid(lo ? 14 : 28, 5, (u, v) => { const a = u * TAU, R = .0265 + k + lerp(.0005, .010, v) + .0016 * Math.sin(a * 5 + seed) * v, y = .012 - v * cuff; return [Math.cos(a) * R, y, Math.sin(a) * R * .84, u * 2, v, 1 - .12 * v]; }, { exact: 1, loop: 1, flip: 1 }));
  return merge(P);
}
const HG = {}; const hands = (id, o) => { HG[id] ||= handGeo(o); return HG[id].clone(); };
// A wooden hand on a turned foot, for stretching gloves. g: the colour of a glove that is on it, or nothing. dust 0 to 1
export function woodHand(b, x, y, z, ry, o = {}) {
  inside(b, x, y, z, ry, () => { const n = light() ? 12 : 24, c = o.c || [.86, .64, .44]; b.geo('oak', new THREE.LatheGeometry([[0, 0], [.038, 0], [.040, .006], [.034, .012], [.014, .020], [.012, .050], [.018, .056], [.018, .066], [0, .066]].map(p => new THREE.Vector2(...p)), n), 0, 0, 0, { c: [.42, .30, .22], uvs: [.4, .3] }); b.geo('oak', hands('w', { curl: .10 }), 0, .062, 0, { c: c.map(v => v * (1 - .25 * (o.dust || 0)) + .22 * (o.dust || 0)), uvs: [.3, .3], s: o.s || 1 }); if (o.g) b.geo(kid(), hands('g', { k: .0022, curl: .10, cuff: .05 }), 0, .062, 0, { c: o.g, uvs: [.5, .5], s: o.s || 1 }); });
}
// A glove that lies on something, palm down, and a pair of them
export function flatGlove(b, x, y, z, ry, c, o = {}) { inside(b, x, y, z, ry, () => { b.geo(kid(), hands('f' + (o.v || 0), { k: .001, curl: .05, sp: .5 + (o.v || 0) * .4, cuff: .055, seed: 3 + (o.v || 0) }), 0, .0105, 0, { rx: -PI / 2, s: [(o.m ? -1 : 1) * (o.k || 1), (o.k || 1), .55 * (o.k || 1)], c, uvs: [.5, .5], ds: o.m ? 1 : 0 }); }); }
export function pairOfGloves(b, x, y, z, ry, c, o = {}) { inside(b, x, y, z, ry, () => { flatGlove(b, 0, 0, 0, .10, c, o); flatGlove(b, .035, .014, .012, -.22, c.map(v => v * .94), { ...o, v: 1 }); }); }
export const GREY = [.50, .52, .55];

// A lit candle that belongs to no table: flame and all are switched on and off from outside
export function waxStump(b, x, y, z, h, o = {}) { const R = o.r || .02, n = light() ? 10 : 18, r = RNG(o.seed || 5), s = r() * 9; b.geo('wax', grid(n, light() ? 5 : 9, (u, v) => { const a = u * TAU, d = .003 * Math.pow(Math.max(0, Math.sin(a * 2 + s + v)), 3) + .002 * Math.pow(Math.max(0, Math.sin(a * 5 + s)), 3), t = v > .9 ? 1 - (v - .9) / .1 * .75 : 1, q = v < .06 ? 1.5 - v * 8 : 1; return [Math.cos(a) * (R * q + d * v) * t, Math.min(h, v * h / .92) - (v > .92 ? (v - .92) * .06 : 0), Math.sin(a) * (R * q + d * v) * t, u, v, .82 + .3 * v]; }, { exact: 1, loop: 1 }), x, y, z, { c: o.c || [1, .96, .86] }); rod(b, 'black', [[x, y + h - .003, z], [x + .001, y + h + .010, z]], .0012, { n: 1, k: 5 }); }
void clamp; void noise3;
