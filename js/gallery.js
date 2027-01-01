// The long room of the museum: everything that you draw in the mine and hand in hangs here (fieldbook.js), four pictures for every level.
// Three rooms in a row with an arch between them. The second and the third are behind a curtain until there is something to hang in them.
import { THREE, RNG, PI, TAU, lerp, input } from './core.js';
import { light } from './tex.js';
import { MATS, defMat } from './world.js';
import * as Room from './room.js';
import { CROWD, GUESTS } from './people.js';
import { S, changed } from './state.js';
import { LEVELS } from './mine.js';
import { tw } from './state.js';
import { el, btn, toast } from './ui.js';
import { sfx } from './audio.js';
import { chain, topic } from './story.js';
import { shell, boards, DARK, mul, W2, rod, inside, lathe, grid, canvas, tex } from './indoors.js';
import * as Field from './fieldbook.js'; import { plotMesh } from './flora.js'; import { saleMats } from './saleroom.js';

let G = null, P = null; const T = () => tw().mus, W = 7.4, D = 26.4, H = 4.7, BAY = 8.8, ARCH = [4.4, -4.4], HO = 2.55, SP = 2.5, CR = 1.25, MAR = [.95, .91, .84], OK = [.52, .39, .29], WALL = [.165, .262, .228];
const late = (a, b) => { const h = S.hour % 24; return h >= a && h < b; }, bayOf = l => l > 23 ? 2 : Math.floor(l / 8);
export const isOpen = () => Field.open9(), count = () => Field.hung();
// the second and the third room: open as soon as there is a drawing for them, or for one behind them
const bays = () => Math.max(0, ...Field.hungL().map(bayOf)) + 1, sig = () => Field.hungL().map(l => l + ':' + Field.hungOf(l)).join() + '|' + S.day;
// where the four pictures of a level hang: the deeper it is, the further back
function place(l) { if (l > 23) return { x: l === 24 ? -2.45 : 2.45, z: -D / 2, ry: 0, nx: 0, nz: 1 }; const s = l % 2 ? 1 : -1; return { x: s * W / 2, z: BAY * (1 - bayOf(l)) + (1.5 - Math.floor(l % 8 / 2)) * 1.98, ry: -s * PI / 2, nx: -s, nz: 0 }; }

// ---------- small things ----------
const PW = .80, PH = .50, DX = .95, ROWS = [2.13, 1.50];
// a wooden frame with a proper profile, joined at the corners
const PROF = [[0, .004], [0, .020], [.14, .027], [.32, .018], [.56, .036], [.86, .036], [1, .024], [1, 0]];
function frameG(w, h, f) {
  const p = [], n = [], u = [], ix = [], C = [[-1, -1], [1, -1], [1, 1], [-1, 1]], at = ([sx, sy], [t, z]) => [sx * (w / 2 + f * t), sy * (h / 2 + f * t), z];
  for (let s = 0; s < 4; s++) for (let j = 0; j < PROF.length - 1; j++) { const a = C[s], e = C[(s + 1) % 4], Q = [at(a, PROF[j]), at(a, PROF[j + 1]), at(e, PROF[j + 1]), at(e, PROF[j])], A = Q[1].map((v, i) => v - Q[0][i]), B = Q[2].map((v, i) => v - Q[0][i]), N = [A[1] * B[2] - A[2] * B[1], A[2] * B[0] - A[0] * B[2], A[0] * B[1] - A[1] * B[0]], l = Math.hypot(...N) || 1, k = p.length / 3, L = s % 2 ? h : w; Q.forEach((q, i) => { p.push(...q); n.push(...N.map(v => v / l)); u.push((i > 1 ? L : 0) / .9 + s * .3, (j + (i === 1 || i === 2 ? 1 : 0)) * .012); }); ix.push(k, k + 1, k + 2, k, k + 2, k + 3); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g;
}
const sheetG = (w, h, u0, v0, u1, v1) => { const g = new THREE.PlaneGeometry(w, h), a = g.attributes.uv; a.setXY(0, u0, v1); a.setXY(1, u1, v1); a.setXY(2, u0, v0); a.setXY(3, u1, v0); return g; };
const join = L => { const p = [], n = [], u = [], ix = []; for (const g of L) { const k = p.length / 3; p.push(...g.attributes.position.array); n.push(...g.attributes.normal.array); u.push(...g.attributes.uv.array); for (const i of g.index.array) ix.push(i + k); g.dispose(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2)); g.setIndex(ix); return g; };

// ---------- the little signs ----------
const LW = 512, LH = 64; let LAB = null; // sixteen rows of two
function signs() {
  const [c, x] = LAB?.c || canvas(LW * 2, LH * 16), say = (i, t, o = {}) => { const X = i % 2 * LW, Y = Math.floor(i / 2) * LH; x.fillStyle = o.bg || '#efe6d0'; x.fillRect(X, Y, LW, LH); x.fillStyle = o.c || '#2c2418'; x.textAlign = 'center'; x.textBaseline = 'middle'; let s = o.s || 38; do x.font = `${o.f || 600} ${s -= 2}px "Alegreya SC", Georgia, serif`; while (x.measureText(t).width > LW - 36 && s > 12); x.fillText(t, X + LW / 2, Y + LH / 2 + 2); };
  for (let l = 0; l < 26; l++) say(l, Field.hungOf(l) && LEVELS[l] ? LEVELS[l].name : 'Kept free'); say(26, 'Drawings from below', { s: 52, bg: '#e9dfc8', c: '#5a3f1c' }); say(27, 'The newest place', { s: 38 }); say(28, 'The mine, as people used to imagine it', { s: 36 }); say(29, 'The mine, as it really is', { s: 36 }); say(30, 'Please don’t touch the whale', { s: 34 });
  if (!LAB) { LAB = { c: [c, x], t: tex(c, 1) }; defMat('gallab', new THREE.MeshStandardMaterial({ map: LAB.t, roughness: .7 })); } else LAB.t.needsUpdate = true;
}
const sign = (b, i, x, y, z, w, o = {}) => { const h = w / 8, e = .5 / 1024; if (!o.bare) W2(b, 'brass', w + .03, h + .024, .008, x, y, z + .004, { r: .003, c: [.9, .8, .6] }); b.geo('gallab', sheetG(w, h, i % 2 * .5 + e, 1 - (Math.floor(i / 2) + 1) / 16 + e, i % 2 * .5 + .5 - e, 1 - Math.floor(i / 2) / 16 - e), x, y, z + (o.bare ? .002 : .010), {}); };
// the sign over the door, for the other side of the wall as well (rooms2.js)
export function overDoor(b, x, y, z, w) { mats(); signs(); sign(b, 26, x, y, z, w); }

// a clay pot with something green in it
export function green(b, I, x, y, z, s = 1, k = 'comfrey') { b.geo('clay', lathe([[0, 0], [.17, 0], [.24, .38], [.27, .39], [.27, .45], [.22, .45], [.2, .4], [0, .4]], light() ? 18 : 30), x, y, z, { s, c: [.80, .52, .38] }); b.geo('soil' in MATS ? 'soil' : 'black', new THREE.CircleGeometry(.21, 24), x, y + .41 * s, z, { rx: -PI / 2, s }); try { const m = plotMesh(k, .97, true, 1); m.scale.setScalar(s); m.position.set(x, y + .40 * s, z); I.scene.add(m); } catch (e) { console.warn('pot', e); } }

// ---------- the pictures on the south wall ----------
const paper = (w, h, seed, tone = '#d9c79c') => { const [c, x] = canvas(w, h), r = RNG(seed); x.fillStyle = tone; x.fillRect(0, 0, w, h); for (let i = 0; i < 900; i++) { x.fillStyle = `rgba(${90 + r() * 60},${60 + r() * 40},20,${r() * .05})`; x.fillRect(r() * w, r() * h, 6 + r() * 60, 1 + r() * 3); } const g = x.createRadialGradient(w / 2, h / 2, h * .3, w / 2, h / 2, w * .68); g.addColorStop(0, 'rgba(90,55,15,0)'); g.addColorStop(1, 'rgba(90,55,15,.38)'); x.fillStyle = g; x.fillRect(0, 0, w, h); return [c, x, r]; };
let WHALE = null; function whale() { // sixty years old, and drawn by somebody who had never been down there
  if (WHALE) return WHALE; const w = 960, h = 600, [c, x, r] = paper(w, h, 5); x.lineCap = x.lineJoin = 'round'; const ink = (a = .85) => `rgba(58,38,20,${a})`, line = (P, lw = 2.4, a = .85) => { x.strokeStyle = ink(a); x.lineWidth = lw; x.beginPath(); P.forEach(([X, Y], i) => i ? x.lineTo(X + (r() - .5) * 1.6, Y + (r() - .5) * 1.6) : x.moveTo(X, Y)); x.stroke(); }, curve = (P, lw, a) => { const Q = new THREE.CatmullRomCurve3(P.map(p => new THREE.Vector3(p[0], p[1], 0))).getPoints(P.length * 9).map(p => [p.x, p.y]); line(Q, lw, a); return Q; };
  const hill = curve([[20, 178], [150, 150], [270, 92], [390, 58], [520, 96], [660, 140], [800, 128], [940, 170]], 3.4); for (const [X, Y] of hill) for (let k = 0; k < 3; k++) line([[X + r() * 8, Y + 8 + r() * 10], [X - 10 + r() * 8, Y + 26 + r() * 24]], 1.1, .5);
  for (const [X, Y, s] of [[80, 160, 1], [128, 150, .8], [845, 132, .9], [890, 146, 1.1]]) { line([[X, Y], [X, Y - 26 * s], [X + 15 * s, Y - 42 * s], [X + 30 * s, Y - 26 * s], [X + 30 * s, Y], [X, Y]], 2); line([[X + 11 * s, Y], [X + 11 * s, Y - 14 * s], [X + 19 * s, Y - 14 * s], [X + 19 * s, Y]], 1.5); } { x.strokeStyle = ink(.7); x.lineWidth = 2; x.beginPath(); x.arc(700, 60, 26, 0, TAU); x.stroke(); for (let i = 0; i < 14; i++) { const a = i / 14 * TAU; line([[700 + Math.cos(a) * 32, 60 + Math.sin(a) * 32], [700 + Math.cos(a) * 44, 60 + Math.sin(a) * 44]], 1.8, .7); } line([[691, 55], [692, 58]], 3); line([[708, 55], [709, 58]], 3); curve([[690, 66], [700, 72], [710, 66]], 2); }
  for (const s of [-13, 13]) line([[392 + s, 62], [392 + s, 330]], 2.4); for (let y = 76; y < 330; y += 15) line([[379, y], [405, y]], 1.8, .75); // the ladder
  const man = (X, Y, s, lamp = 1) => { x.strokeStyle = ink(); x.lineWidth = 2; x.beginPath(); x.arc(X, Y - 26 * s, 6 * s, 0, TAU); x.stroke(); line([[X - 9 * s, Y - 31 * s], [X + 9 * s, Y - 31 * s], [X + 5 * s, Y - 38 * s], [X - 5 * s, Y - 38 * s], [X - 9 * s, Y - 31 * s]], 1.6); line([[X, Y - 20 * s], [X, Y - 8 * s], [X - 5 * s, Y]], 2.2); line([[X, Y - 8 * s], [X + 5 * s, Y]], 2.2); line([[X - 9 * s, Y - 8 * s], [X, Y - 17 * s], [X + 11 * s, Y - 14 * s]], 1.9); if (lamp) { x.fillStyle = 'rgba(196,138,40,.35)'; x.beginPath(); x.arc(X + 13 * s, Y - 11 * s, 13 * s, 0, TAU); x.fill(); x.strokeRect(X + 10 * s, Y - 14 * s, 6 * s, 8 * s); } };
  for (const [Y, a, e] of [[214, 180, 379], [268, 405, 640]]) { curve([[a, Y], [(a + e) / 2, Y + 5], [e, Y]], 2.4); curve([[a, Y - 48], [(a + e) / 2, Y - 54], [e, Y - 48]], 2.2); } man(230, 214, 1); man(300, 217, .9); man(500, 270, 1); man(585, 270, 1.05, 0); { line([[585, 250], [606, 226]], 2.4); line([[594, 220], [607, 226], [614, 238]], 3); }
  curve([[60, 350], [220, 318], [392, 330], [560, 316], [760, 300], [905, 346]], 3); curve([[60, 350], [40, 440], [90, 520], [300, 548], [620, 550], [860, 524], [925, 440], [905, 346]], 3); for (let y = 446; y < 542; y += 12) { const q = 40 + Math.pow((y - 440) / 130, 3) * 60; for (let X = 58 + q; X < 905 - q; X += 58) curve([[X, y], [X + 12, y - 4], [X + 26, y + 2], [X + 40, y - 2]], 1.2, .34); }
  x.fillStyle = 'rgba(206,188,146,.96)'; x.beginPath(); x.moveTo(250, 458); x.bezierCurveTo(262, 372, 430, 350, 560, 400); x.bezierCurveTo(640, 430, 700, 440, 742, 404); x.lineTo(716, 372); x.bezierCurveTo(748, 366, 768, 378, 772, 398); x.bezierCurveTo(790, 376, 822, 372, 842, 388); x.bezierCurveTo(820, 400, 800, 424, 776, 428); x.bezierCurveTo(726, 500, 600, 524, 450, 522); x.bezierCurveTo(330, 520, 246, 514, 250, 458); x.closePath(); x.fill(); x.strokeStyle = ink(.95); x.lineWidth = 4; x.stroke(); // here it is
  curve([[252, 478], [300, 492], [350, 482], [372, 462]], 2.6); for (let i = 0; i < 9; i++) curve([[290 + i * 18, 500 + i * .8], [312 + i * 19, 512], [350 + i * 20, 516 - i * .5]], 1.1, .5); x.fillStyle = ink(); x.beginPath(); x.arc(340, 440, 6, 0, TAU); x.fill(); curve([[326, 426], [340, 420], [354, 426]], 2.2); curve([[430, 486], [470, 536], [508, 530], [486, 480]], 2.6); for (const s of [-1, 0, 1]) curve([[372, 366], [372 + s * 14, 344], [372 + s * 36, 336], [372 + s * 50, 352]], 2.2, .8); man(700, 338, 1.1); curve([[700, 336], [690, 334], [640, 330]], .1, 0);
  x.fillStyle = ink(.9); x.font = 'italic 600 27px Georgia, serif'; x.textAlign = 'center'; x.fillText('The Mine, after a Description', w * .5, h - 6 - 4); return WHALE = c;
}
// a cut through the hill: every level that you have drawn, and dotted lines where you haven't been yet
async function section(ms) {
  const w = 640, h = 900, [c, x, r] = paper(w, h, 9, '#e2d5b6'), ink = a => `rgba(48,36,24,${a})`, last = Math.max(3, ...Field.hungL()) , n = Math.min(26, last + 3), y0 = 120, dy = (h - y0 - 40) / n; x.lineCap = 'round'; x.strokeStyle = ink(.85); x.lineWidth = 3; x.beginPath(); for (let i = 0; i <= 60; i++) { const X = i / 60 * w, Y = 92 - 46 * Math.exp(-(((X - 320) / 130) ** 2)) + Math.sin(X * .05) * 3; i ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); x.lineWidth = 1; for (let i = 0; i < 260; i++) { const X = r() * w, Y = 98 + r() * 16; x.strokeStyle = ink(.35); x.beginPath(); x.moveTo(X, Y); x.lineTo(X - 7, Y + 9); x.stroke(); }
  const at = i => [320 + (i % 2 ? 1 : -1) * 212, y0 + (i + .5) * dy], rx = 96, ry = Math.min(60, dy * .92); x.strokeStyle = ink(.55); x.lineWidth = 9; x.beginPath(); x.moveTo(320, 52); for (let i = 0; i < n; i++) { const [X, Y] = at(i); x.quadraticCurveTo(320, Y - dy * .4, X + (i % 2 ? -1 : 1) * 80, Y); x.quadraticCurveTo(320, Y + dy * .2, 320, Y + dy * .45); } x.stroke(); x.strokeStyle = '#e2d5b6'; x.lineWidth = 6; x.stroke();
  for (let i = 0; i < n; i++) { const [X, Y] = at(i), u = Field.hangs(i, 'a') ? Field.bk().p[i].a.i : null; x.save(); x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, TAU); if (u) { x.fillStyle = '#cbb992'; x.fill(); x.clip(); const q = await Field.pencil(u, true, 256, 160, ms); x.drawImage(q, X - rx, Y - rx * .625, rx * 2, rx * 1.25); } else { x.fillStyle = 'rgba(120,96,60,.10)'; x.fill(); } x.restore(); x.setLineDash(u ? [] : [5, 7]); x.lineWidth = u ? 2.6 : 1.8; x.strokeStyle = ink(u ? .9 : .5); x.beginPath(); x.ellipse(X, Y, rx, ry, 0, 0, TAU); x.stroke(); x.setLineDash([]); if (Field.hungOf(i)) { x.fillStyle = ink(.92); x.font = `600 ${Math.min(21, dy * .62)}px "Alegreya SC", Georgia, serif`; x.textAlign = i % 2 ? 'right' : 'left'; x.textBaseline = 'middle'; const t = LEVELS[i].name; let k = Math.min(21, dy * .62); while (x.measureText(t).width > 200 && k > 9) x.font = `600 ${k -= 1}px "Alegreya SC", Georgia, serif`; const tx = i % 2 ? X - rx - 10 : X + rx + 10; x.strokeStyle = '#e2d5b6'; x.lineWidth = 7; x.lineJoin = 'round'; x.strokeText(t, tx, Y); x.fillText(t, tx, Y); } }
  return c;
}

// ---------- the drawings themselves, four on one sheet ----------
const BL = new Map(), touch = () => input.touch, CW = () => touch() ? 384 : 480, CH = () => touch() ? 240 : 300; let BLANK = null, warm9 = null;
const blank = () => { if (!BLANK) { const [c, x] = canvas(8, 8); x.fillStyle = '#cdbf9f'; x.fillRect(0, 0, 8, 8); BLANK = tex(c, 1); } return BLANK; };
async function sheetOf(l, ms) {
  const w = CW(), h = CH(), key = w + Field.K4S.map(k => Field.hangs(l, k) ? 1 : 0).join(''), was = BL.get(l), [c, x] = canvas(w * 2, h * 2); if (was?.key === key) { try { const im = await createImageBitmap(was.b); x.drawImage(im, 0, 0); im.close?.(); return c; } catch { BL.delete(l); } }
  for (let i = 0; i < 4; i++) { const k = Field.K4S[i], X = i % 2 * w, Y = (i >> 1) * h; if (Field.hangs(l, k)) { x.drawImage(await Field.pencil(Field.bk().p[l][k].i, k === 'a', w, h, ms), X, Y); await new Promise(r => setTimeout(r, 10)); } else { x.fillStyle = '#4c5148'; x.fillRect(X, Y, w, h); x.strokeStyle = 'rgba(222,212,180,.30)'; x.lineWidth = 2; x.setLineDash([8, 8]); x.strokeRect(X + 22, Y + 22, w - 44, h - 44); x.setLineDash([]); x.fillStyle = 'rgba(232,222,192,.62)'; x.font = `500 ${w * .068}px "Alegreya SC", Georgia, serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(Field.WHATS[k], X + w / 2, Y + h / 2); } }
  c.toBlob?.(b => { if (b) BL.set(l, { key, b }); }, 'image/webp', .86); return c;
}
// a quick version that hangs there until the real drawing is ready: only the small picture, in the colour of the paper
async function quick(l, k9) {
  const w = 192, h = 120, one = k9 !== undefined, [c, x] = canvas(one ? w * 2 : w * 2, one ? h * 2 : h * 2), L = one ? [k9] : Field.K4S; for (let i = 0; i < L.length; i++) { const k = L[i], X = i % 2 * w, Y = (i >> 1) * h, W9 = one ? w * 2 : w, H9 = one ? h * 2 : h; if (!Field.hangs(l, k)) { x.fillStyle = '#4c5148'; x.fillRect(X, Y, W9, H9); continue; } x.fillStyle = '#e6d9bd'; x.fillRect(X, Y, W9, H9); const im = new Image(); im.src = 'data:' + Field.bk().p[l][k].i; try { await im.decode(); } catch { continue; } x.save(); x.globalCompositeOperation = 'multiply'; x.globalAlpha = .40; x.filter = 'grayscale(1) brightness(1.35)'; x.drawImage(im, X + W9 * .05, Y + H9 * .06, W9 * .9, H9 * .88); x.restore(); } return c;
}
const hang = (q, c) => { q.t?.dispose(); q.t = tex(c, 1); q.m.map = q.m.emissiveMap = q.t; };
async function load(I) { // the nearest ones first, a few milliseconds at a time
  const id = I.run9 = {}, on = () => I.run9 === id; warm9 = null; const L = I.pics.slice(); for (const q of L) if (q.fast && !BL.has(q.l)) { try { const c = await q.fast(); if (!on()) return; hang(q, c); } catch { /* the real one follows */ } await new Promise(r => setTimeout(r, 12)); if (!on()) return; } while (L.length) { const p = I.w.pos; L.sort((a, b) => Math.hypot(a.p.x - p.x, a.p.z - p.z) - Math.hypot(b.p.x - p.x, b.p.z - p.z)); const q = L.shift(); try { const c = await q.make(6); if (!on()) return; hang(q, c); } catch (e) { console.warn('gallery', e); } await new Promise(r => setTimeout(r, 16)); if (!on()) return; } I.full9 = 1;
}
// while you are still in the other room: so that they already hang there when you come in
export async function warm() { if (!isOpen()) return; const id = warm9 = {}; await new Promise(r => setTimeout(r, 1500)); for (const l of Field.hungL()) { if (warm9 !== id || G?.cur?.def?.id !== 'museum') return; await sheetOf(l, 3); await new Promise(r => setTimeout(r, 30)); } }

function mats() {
  if (MATS.galglow) return; defMat('galglow', new THREE.MeshBasicMaterial({ color: new THREE.Color(2.7, 1.9, 1.15) })); { const [c, x] = canvas(128, 128), g = x.createRadialGradient(64, 34, 4, 64, 58, 66); g.addColorStop(0, 'rgba(255,214,150,1)'); g.addColorStop(.45, 'rgba(255,196,120,.42)'); g.addColorStop(1, 'rgba(255,180,100,0)'); x.fillStyle = '#000'; x.fillRect(0, 0, 128, 128); x.fillStyle = g; x.fillRect(0, 0, 128, 128); defMat('galpool', new THREE.MeshBasicMaterial({ map: tex(c, 1), color: 0xb48a54, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false })); }
  defMat('galwhale', new THREE.MeshStandardMaterial({ map: blank(), roughness: .85 })); defMat('galtext', new THREE.MeshStandardMaterial({ map: blank(), roughness: .8 }));
}
let TEXT = null; function words() { if (TEXT) return TEXT; const w = 720, h = 960, [c, x] = paper(w, h, 14, '#efe6d0'); x.fillStyle = '#3a2a16'; x.textAlign = 'center'; const put9 = (t, y, s, f = 500, st = '') => { x.font = `${st} ${f} ${s}px "Alegreya", Georgia, serif`; x.fillText(t, w / 2, y); }; x.font = '600 62px "Alegreya SC", Georgia, serif'; x.fillText('Drawings from below', w / 2, 128); x.fillRect(w / 2 - 90, 164, 180, 3); ['Everything on these walls', 'was drawn down in the mine,', 'by somebody with a lamp', 'in one hand and a pencil', 'in the other.', '', 'Nobody asked for it to be pretty.', 'I think it is, though.', '', 'The animals are on loan', 'from the observatory.'].forEach((t, i) => put9(t, 246 + i * 54, 40)); put9('P. Orme', 890, 44, 500, 'italic'); return TEXT = c; }

export const GALLERY = {
  id: 'gallery', n: 'The long room of the museum', dun: 'room:museum', at: [0, D / 2 - 1.1, 0], sun: [2, 15, 3], hemi: 1.75, hemiN: .72, sunK: 3.8, sw: 1.5, env: 1.15, mood: { exposure: 1.06, vig: .48, sat: 1.02, bloom: .07 }, step: 'wood', noCast: ['galpool', 'gallab', 'galglow', 'galwhale', 'galtext'],
  build(b, I) {
    mats(); saleMats(); signs(); const n = bays(), zEnd = n > 2 ? -D / 2 : ARCH[n - 1], r = RNG(4); I.sig9 = sig(); I.pics = []; I.bays = n; I.shown = Field.hungL().filter(l => bayOf(l) < n);
    shell(b, I, { w: W, d: D, h: H, wall: 'plaster', wc: WALL, corn: 1, cc: MAR, cm: 'marble', dado: .85, dc: OK, holes: { s: [{ x: 0, y: 0, w: 1.9, h: 2.7, door: 1, two: 1, c: DARK }] } });
    boards(b, 'oak', -W / 2, -D / 2, W / 2, D / 2, 0, [.46, .33, .24], { w: .14, dir: 1, seed: 8 });
    // the ceiling, with a window in the roof over each of the rooms
    const sx = 1.35, sz = 3.2, cq = (x0, z0, x1, z1) => b.quad('plaster', [x0, H, z0], [x1, H, z0], [x1, H, z1], [x0, H, z1], { c: [1, .99, .95] }); cq(-W / 2, -D / 2, -sx, D / 2); cq(sx, -D / 2, W / 2, D / 2); { let z = -D / 2; for (const q of [-BAY, 0, BAY]) { cq(-sx, z, sx, q - sz); z = q + sz; } cq(-sx, z, sx, D / 2); }
    for (const q of [BAY, 0, -BAY]) { for (const [x, z, ry, L] of [[0, q - sz, 0, sx * 2], [0, q + sz, PI, sx * 2], [-sx, q, PI / 2, sz * 2], [sx, q, -PI / 2, sz * 2]]) inside(b, x, H, z, ry, () => { b.quad('plaster', [-L / 2, 0, 0], [L / 2, 0, 0], [L / 2, .6, 0], [-L / 2, .6, 0], { c: MAR }); W2(b, 'marble', L + .24, .1, .14, 0, -.02, -.02, { c: MAR, r: .02 }); }); const g = new THREE.PlaneGeometry(sx * 2, sz * 2), U = g.attributes.uv; for (let i = 0; i < 4; i++) U.setXY(i, U.getX(i) * .4, .74 + U.getY(i) * .24); b.geo('daysky', g, 0, H + .6, q, { rx: PI / 2 }); for (let i = 1; i < 3; i++) W2(b, 'iron', .03, .06, sz * 2, -sx + i * sx * 2 / 3, H + .55, q, { c: [1, 1, 1] }); for (let i = 1; i < 6; i++) W2(b, 'iron', sx * 2, .06, .03, 0, H + .55, q - sz + i * sz / 3, { c: [1, 1, 1] }); }
    // the arches
    for (const [i, z] of ARCH.entries()) {
      const s = new THREE.Shape(); s.moveTo(-W / 2, 0); s.lineTo(-HO, 0); s.lineTo(-HO, SP); for (let k = 1; k <= 26; k++) { const a = PI - k / 26 * PI; s.lineTo(Math.cos(a) * HO, SP + Math.sin(a) * CR); } s.lineTo(HO, 0); s.lineTo(W / 2, 0); s.lineTo(W / 2, H); s.lineTo(-W / 2, H); s.closePath(); b.geo('plaster', new THREE.ExtrudeGeometry(s, { depth: .5, bevelEnabled: false }), 0, 0, z - .25, { c: [.90, .86, .77], uvs: [.4, .4] });
      const P9 = [...Array(27)].map((_, k) => { const a = PI - k / 26 * PI; return [Math.cos(a) * (HO + .10), SP + Math.sin(a) * (CR + .10)]; }); for (const e of [-1, 1]) { rod(b, 'marble', P9.map(p => [p[0], p[1], z + e * .25]), .045, { n: 52, k: 8, c: MAR }); W2(b, 'marble', W - .06, .15, .10, 0, H - .42, z + e * .27, { c: MAR, r: .02 }); for (const q of [-1, 1]) W2(b, 'marble', W / 2 - HO + .05, .15, .10, q * (W / 2 + HO) / 2, SP, z + e * .27, { c: MAR, r: .02 }); } for (const q of [-1, 1]) { W2(b, 'marble', .10, .15, .60, q * (HO - .02), SP, z, { c: MAR, r: .02 }); W2(b, 'marble', W / 2 - HO + .08, .24, .62, q * (W / 2 + HO - .04) / 2, .12, z, { c: mul(MAR, .82), r: .015 }); b.solid(q * (W / 2 + HO) / 2, z, W / 2 - HO + .06, .6); }
      void i; }
    sign(b, 26, 0, 4.08, ARCH[0] + .25, 1.55);
    // a heavy curtain, where there is nothing to be seen yet
    if (n < 3) { const z = ARCH[n - 1] + .42, R = 2.95, lo = light(); for (const s of [-1, 1]) b.geo('velvet', grid(lo ? 60 : 130, lo ? 8 : 16, (u, v) => { const x = s * lerp(-.10, R, u), f = Math.sin(u * 62 + s), k = .035 + .05 * (1 - v), top = Math.pow(v, 6); return [x, .015 + v * 3.86 + .02 * Math.sin(u * 62) * (1 - v), f * k * (1 - .4 * top) + s * .02, u * 3, v * 3.8, .72 + .28 * f]; }, { exact: 1, flip: s < 0 ? 1 : 0 }), 0, 0, z, { c: [.26, .035, .045], ds: 1 }); rod(b, 'brass', [[-3.12, 3.92, z], [3.12, 3.92, z]], .026, { n: 1, k: 12 }); for (const s of [-1, 1]) { b.geo('brass', new THREE.SphereGeometry(.055, 18, 12), s * 3.15, 3.92, z, {}); rod(b, 'brass', [[s * 2.98, 3.92, z], [s * 2.98, 3.92, z - .17]], .016, { n: 1, k: 8 }); } for (let i = 0; i < 24; i++) b.geo('brass', new THREE.TorusGeometry(.036, .006, 6, 18).rotateY(PI / 2), lerp(-2.9, 2.9, i / 23), 3.905, z, {}); b.solid(0, z, 5.4, .3); I.spot('g:curt', 0, 1.4, z + .1, 'Look behind the curtain', 1.9); }
    // round seats in the middle, with something green on top
    for (let i = 0; i < n; i++) { const z = BAY * (1 - i); b.geo('carpet', new THREE.CircleGeometry(1.62, 64), 0, .006, z, { rx: -PI / 2, c: [.75, .8, .7] }); b.geo('oak', lathe([[0, 0], [.70, 0], [.72, .02], [.72, .06], [.68, .09], [0, .09]], light() ? 28 : 48), 0, .012, z, { c: mul(OK, .8) }); b.geo('velvet', lathe([[.66, .09], [.70, .13], [.71, .30], [.76, .36], [.765, .42], [.73, .465], [.60, .485], [.40, .485], [.30, .50], [.275, .58], [.255, .84], [.27, .90], [.25, .94], [0, .94]], light() ? 28 : 52), 0, .012, z, { c: [.30, .045, .05] }); for (let k = 0; k < 14; k++) { const a = k / 14 * TAU; b.geo('brass', new THREE.SphereGeometry(.011, 8, 6), Math.cos(a) * .715, .32, z + Math.sin(a) * .715, {}); } green(b, I, 0, .95, z, .72, ['comfrey', 'lavender', 'mint'][i]); b.solid(0, z, 1.36, 1.36); for (const q of [-1, 1]) { const y = 3.55; Room.lantern(b, q * 1.78, y, z + q * 2.1, H); I.lamp(q * 1.78, y, z + q * 2.1, 17, { day: .5, r: 9.5 }); } }
    // brass rails along the walls, and a lamp over every four pictures
    for (let i = 0; i < n; i++) for (const s of [-1, 1]) { const zc = BAY * (1 - i), a = zc - 4.05, e = zc + 4.05; rod(b, 'brass', [[s * (W / 2 - .035), 3.12, a], [s * (W / 2 - .035), 3.12, e]], .011, { n: 1, k: 8 }); for (let k = 0; k < 6; k++) W2(b, 'brass', .035, .03, .02, s * (W / 2 - .018), 3.12, lerp(a + .1, e - .1, k / 5), { r: .004 }); } if (n > 2) rod(b, 'brass', [[-W / 2 + .1, 3.12, -D / 2 + .035], [W / 2 - .1, 3.12, -D / 2 + .035]], .011, { n: 1, k: 8 });
    for (let l = 0; l < 26; l++) { if (bayOf(l) >= n || !LEVELS[l]) continue; const q = place(l), have = Field.hungOf(l); inside(b, q.x, 0, q.z, q.ry, () => group(b, l, have)); if (!have) continue;
      const g = join([0, 1, 2, 3].map(i => sheetG(PW, PH, i % 2 * .5 + .002, i < 2 ? .502 : .002, i % 2 * .5 + .498, i < 2 ? .998 : .498).translate((i % 2 - .5) * DX, ROWS[i >> 1], .012))), m = new THREE.MeshStandardMaterial({ map: blank(), emissiveMap: blank(), emissive: 0xffffff, emissiveIntensity: .20, color: 0xe9e4da, roughness: .86 }), M = new THREE.Mesh(g, m); M.position.set(q.x, 0, q.z); M.rotation.y = q.ry; M.receiveShadow = true; I.scene.add(M); I.pics.push({ l, m, p: { x: q.x, z: q.z }, make: ms => sheetOf(l, ms), fast: () => quick(l) }); I.spot('g:' + l, q.x + q.nx * .12, 1.62, q.z + q.nz * .12, () => `Look closely: ${LEVELS[l].name}`, 2.5); }
    // the far wall: the deepest place that you have drawn, and large
    if (n > 2) { const L = Field.hungL().filter(l => Field.hangs(l, 'a')).pop(); inside(b, 0, 0, -D / 2, 0, () => { b.geo('gilt', frameG(2.0, 1.25, .12), 0, 1.98, 0, { c: [.62, .46, .24], uvs: [1, 1] }); sign(b, 27, 0, 1.06, 0, .8); lampOver(b, 2.94, 1.5); b.geo('galpool', new THREE.PlaneGeometry(3.0, 2.4), 0, 2.0, .005, {}); }); if (L !== undefined) { const m = new THREE.MeshStandardMaterial({ map: blank(), emissiveMap: blank(), emissive: 0xffffff, emissiveIntensity: .20, color: 0xe9e4da, roughness: .86 }), M = new THREE.Mesh(new THREE.PlaneGeometry(2.0, 1.25), m); M.position.set(0, 1.98, -D / 2 + .012); I.scene.add(M); I.pics.push({ l: L, m, p: { x: 0, z: -D / 2 }, fast: () => quick(L, 'a'), make: ms => Field.pencil(Field.bk().p[L].a.i, true, touch() ? 640 : 960, touch() ? 400 : 600, ms) }); I.spot('g:' + L + 'b', 0, 1.9, -D / 2 + .1, () => `Look closely: ${LEVELS[L].name}`, 2.6); } }
    // by the door: what people used to believe, and what it is really like
    { MATS.galwhale.map = tex(whale(), 1); MATS.galtext.map = tex(words(), 1); inside(b, 0, 0, D / 2, PI, () => { b.geo('galwhale', new THREE.PlaneGeometry(1.76, 1.10), 2.32, 1.92, .012, {}); b.geo('gilt', frameG(1.76, 1.10, .09), 2.32, 1.92, 0, { c: [.55, .40, .2], uvs: [1, 1] }); sign(b, 28, 2.32, 1.10, 0, .9); b.geo('oak', frameG(1.32, 1.86, .07), -2.32, 2.02, 0, { c: mul(OK, .7), uvs: [1, 1] }); sign(b, 29, -2.32, .97, 0, .7); }); const m = new THREE.MeshStandardMaterial({ map: blank(), emissiveMap: blank(), emissive: 0xffffff, emissiveIntensity: .16, color: 0xe9e4da, roughness: .86 }), M = new THREE.Mesh(new THREE.PlaneGeometry(1.32, 1.86), m); M.position.set(2.32, 2.02, D / 2 - .012); M.rotation.y = PI; I.scene.add(M); I.pics.push({ l: -1, m, p: { x: 2.32, z: D / 2 }, make: section }); I.spot('g:whale', -2.32, 1.8, D / 2 - .1, 'Look at the old drawing', 2.4); I.spot('g:sect', 2.32, 1.8, D / 2 - .1, 'Look at the hill, cut open', 2.4); }
    inside(b, (W / 2 + HO) / 2, 0, ARCH[0] + .25, 0, () => { b.geo('galtext', new THREE.PlaneGeometry(.66, .88), 0, 1.62, .012, {}); b.geo('oak', frameG(.66, .88, .045), 0, 1.62, 0, { c: mul(OK, .7), uvs: [1, 1] }); });
    // the visitors' book, on a stand
    { const x = 1.95, z = D / 2 - 2.7; inside(b, x, 0, z, -.25, () => { b.geo('oak', lathe([[0, 0], [.20, 0], [.20, .03], [.07, .08], [.035, .30], [.045, .55], [.03, .80], [.06, .98], [0, .99]], 22), 0, 0, 0, { c: OK }); b.geo('oak', new THREE.BoxGeometry(.60, .032, .44), 0, 1.04, .02, { rx: .34, c: mul(OK, 1.15), uvs: [.3, .3] }); W2(b, 'oak', .60, .05, .028, 0, .985, .235, { c: mul(OK, 1.15), r: .008 }); const m = b.m.clone(); b.m.multiply(new THREE.Matrix4().makeTranslation(0, 1.062, .02)).multiply(new THREE.Matrix4().makeRotationX(.34)); b.nm.setFromMatrix4(b.m); Room.openBook(b, 0, 0, 0, .24, .33, 0); b.m.copy(m); b.nm.setFromMatrix4(m); }); b.solid(x, z, .5, .5); I.spot('g:book', x, 1.1, z, 'Read the visitors’ book', 1.9); }
    I.spot('out', 0, 1.3, D / 2 - .1, 'Go back into the museum', 2.0); void r; void zEnd;
  },
  people(I) {
    const n = count(), r = RNG(S.day * 13 + n), L = I.shown.slice().sort(() => r() - .5), H9 = [[9, 14], [11, 18.5], [13, 19], [10, 16], [15, 19], [9, 12.5]], SP9 = [CROWD[1], GUESTS[4], GUESTS[1], CROWD[8], GUESTS[6], GUESTS[2]], A = ['browse', 'behind', 'fold', 'behind', 'clasp', 'browse']; [1, 4, 9, 18, 32, 52].forEach((k, i) => { if (n < k || !L[i % L.length] && L[i % L.length] !== 0 || i >= L.length) return; const q = place(L[i]), book = q.nx < 0 && q.z > 9; I.who('v' + i, q.x + q.nx * (book ? .95 : 1.45) + (q.nz ? (r() - .5) * .4 : 0), q.z + q.nz * 1.45 + (book ? (q.z > 10.5 ? .3 : -.3) : q.nx ? (r() - .5) * .5 : 0), Math.atan2(-q.nx, -q.nz), A[i], { mute: 1, busy: 1, lim: .5, spec: SP9[i] || CROWD[i], when: () => late(...H9[i]) }); });
  },
  enter(I) { load(I); T().gin = S.day; }, leave(I) { I.run9 = null; for (const q of I.pics) if (q.t) { q.t.dispose(); q.t = null; q.m.map = q.m.emissiveMap = blank(); } },
};
const lampOver = (b, y, w) => { rod(b, 'brass', [[0, y - .10, .0], [0, y + .02, .10], [0, y, .26]], .010, { n: 10, k: 8 }); b.geo('brass', new THREE.CylinderGeometry(.034, .034, w, 16, 1, false, -PI / 2, PI).rotateZ(PI / 2).rotateX(PI / 2), 0, y, .27, { ds: 1 }); b.geo('galglow', new THREE.PlaneGeometry(w - .03, .05).rotateX(PI / 2), 0, y - .004, .27, {}); W2(b, 'brass', .09, .09, .012, 0, y - .10, .006, { r: .004 }); };
function group(b, l, have) {
  for (let i = 0; i < 4; i++) { const x = (i % 2 - .5) * DX, y = ROWS[i >> 1]; if (have) { b.geo('oak', frameG(PW, PH, .05), x, y, 0, { c: mul(OK, .62), uvs: [1, 1] }); } else { for (const s of [-1, 1]) { b.box('plaster', x, y + s * PH / 2, .003, PW, .004, .002, { c: [.42, .50, .45], no: 'n' }); b.box('plaster', x + s * PW / 2, y - PH / 2, .003, .004, PH, .002, { c: [.42, .50, .45], no: 'n' }); } b.geo('brass', new THREE.SphereGeometry(.012, 10, 8), x, y + PH / 2 + .05, .012, {}); } }
  if (have) { for (const s of [-1, 1]) for (const e of [-.24, .24]) rod(b, 'brass', [[s * DX / 2 + e, ROWS[0] + PH / 2 + .04, .020], [s * DX / 2 + e, 3.12, .034]], .0028, { n: 1, k: 4 }); lampOver(b, 2.78, 1.05); b.geo('galpool', new THREE.PlaneGeometry(2.0, 2.0), 0, 1.92, .005, {}); } sign(b, l, 0, 1.085, 0, have ? .62 : .34);
}

// ---------- what people write into the book ----------
// [from how many drawings on, or a certain one, what it says, who]
const BOOK = [
  [1, '“I came in because of the rain. That was two hours ago.”', 'R. Tull, carter'],
  [1, '“Where has the whale gone? My grandson was looking forward to the whale.”', 'Mrs Pettigrew, Tinker’s Lane', 'It’s next to the door now. P. O.'],
  [2, '“I dug down there for thirty years and I never once looked up. So that’s what it’s like.”', 'an old miner'],
  [4, '“Very nice. A bit dark.”', 'a gentleman from Sarn', 'It isn’t a bit dark. It’s exactly that dark.'],
  ['1c', '“The newt hasn’t got any eyes. I’ve drawn it some on a piece of paper. You can put it next to the picture.”', 'Lotte, six years old'],
  ['0c', '“We’ve got one of those crickets behind our stove. Ours is louder.”', 'the baker’s wife'],
  [6, '“I’ve walked over this hill every day of my life, and I had no idea.”', 'the postman'],
  ['3c', '“How does the white crayfish taste?”', 'a guest', 'This is a museum! P. O.'],
  ['2a', '“I looked into the black hall for ten minutes. Then I went and stood next to the lady with the shawl.”', 'no name'],
  ['1d', '“I’ve got the same fern on my window sill. Mine is green, but otherwise there’s no difference. I’m going to water it more often.”', 'H. Lindqvist'],
  [10, '“My husband says that he could do that too. He went home and tried. He couldn’t.”', 'Signed by the wife, and by the husband'],
  ['5c', '“When I grow up I want to be a salamander.”', 'a very wobbly hand'],
  [14, '“Lantern Street School. Thirty-one children, two teachers and one goose. We’re sorry about the goose.”', 'Class three'],
  ['8a', '“So it never gets dark there? Where do you buy a ticket?”', 'a night watchman'],
  [20, '“I’ve been here every day this week. It’s warm, it’s quiet, and nobody tries to sell me anything.”', 'no name'],
  ['9a', '“Forty steps along one backbone. I measured it out in the street afterwards. It’s from the shoemaker’s to the pump!”', 'two brothers'],
  [28, '“I’m a painter myself. I went home and tidied up all my brushes.”', 'A. Marlow'],
  [36, '“We would like the gallery to be open for longer in the evening.”', 'Forty-two names', 'Then I would never get any supper. P. O.'],
  ['15a', '“I stood in front of the lake, and I started to whisper. Everybody else was whispering too.”', 'a guest'],
  [48, '“I asked her to marry me in front of the stones. She said that she’d like to see the next room first.”', 'E.', 'I said yes in the next room. M.'],
  ['18a', '“Three hundred rings, and nobody has ever sat in its shade.”', 'a gardener'],
  [60, '“They’re talking about this in Sarn!”', 'the gentleman who wrote that it was a bit dark'],
  ['24a', '“I got dizzy in front of the bridge and had to sit down. Thank you for the red seats.”', 'a sailor'],
  [80, '“My father was a miner. He never told us anything about it. I’ve been round three times now, and I think that I know him a little better.”', 'no name'],
  [104, '“There isn’t an empty hook left. Last night I went round with the lamp and said good night to every single one of them.”', 'P. Orme'],
];
const entries = () => { const n = count(); return BOOK.filter(([c]) => typeof c === 'number' ? n >= c : Field.hangs(parseInt(c), c.slice(-1))).reverse(); };
export function use(id) {
  if (id === 'g:whale') return G.note('The mine, as people used to imagine it', ['It’s at least sixty years old. There’s a ladder in it, there are four men with very large hats, and there’s a whale.', 'The whale looks as if it had been expecting somebody. A note is stuck to the frame: “Please don’t touch the whale. It’s only made of ink, and it’s older than you are. P. O.”']);
  if (id === 'g:sect') return G.note('The hill, cut open', ['Miss Orme has put it together from your drawings. Every place that you’ve drawn is in it, one below the other, with its name next to it.', 'Where nobody has drawn anything yet there are only dotted lines. There are always a few of those at the bottom.']);
  if (id === 'g:curt') return G.note('Behind the curtain', ['It’s dark, and it smells of fresh paint. You can just make out rows of hooks on the walls, and a ladder that somebody has forgotten.', `A card is pinned to the velvet: “This room opens as soon as there’s something to hang in it. So go further down, please! P. O.”`]);
  if (id === 'g:book') { let k = 0; const N = innerHeight < 520 ? 2 : 4; return P.sheet('The visitors’ book', () => `${entries().length} entries`, draw => { const L = entries(), m = Math.ceil(L.length / N), go = d => () => { k = (k + d + m) % m; sfx('page'); draw(); }; return [m > 1 ? el('div', 'fbnav', btn('\u2039', go(-1)), el('b', '', `${k + 1} of ${m}`), btn('\u203a', go(1))) : null, ...L.slice(k * N, k * N + N).map(([, t, w, a]) => { const q = el('div', 'gbk', el('p', '', t), el('span', '', w)); if (a) q.append(el('p', 'gan', a)); return q; })]; }, { size: 'mid' }); }
  const l = parseInt(id.slice(2)); if (id.startsWith('g:') && l >= 0) return Field.wall(l);
}
// the door in the museum
export const label = () => isOpen() ? 'Go into the long room' : 'A door that is locked';
export function door() {
  if (!isOpen()) return G.note('A locked door', ['You look through the keyhole. Behind it there’s a long, empty room with a glass roof, and there are rows of hooks in the walls.', 'A card hangs on the handle: “Not yet. First I need something to hang up. P. O.”']);
  const m = G.rooms.get('gallery'); if (m && m.sig9 !== sig()) { m.free(); G.rooms.delete('gallery'); } return G.toRoom('gallery');
}
export function arrive() { if (!T().gseen) { T().gseen = 1; toast('There’s a book for visitors on the stand next to you. People have already written something in it.', 'good', 7000); } }

// ---------- what Miss Orme says about it, and what it brings ----------
const full = b => { for (let l = b * 8; l < (b === 2 ? 26 : b * 8 + 8); l++) if (LEVELS[l] && Field.hungOf(l) < 4) return false; return true; };
function given(who, L) {
  const t = T(); if (!L.length || !isOpen()) return; changed('wear'); if (!t.gopen) { t.gopen = S.day; setTimeout(() => toast('Miss Orme gets out a bunch of keys and a hammer. The large door on the left side of the museum is open now.', 'good', 9000), 2600); }
  for (let b = 0; b < 3; b++) if (!t['gb' + b] && full(b)) { t['gb' + b] = S.day; S.tw.sp = (S.tw.sp || 0) + 1; S.rep.renown += 6; setTimeout(() => { sfx('quest'); toast(`${['The first', 'The second', 'The last'][b]} room of the gallery is full. There isn’t a single empty frame in it. You have one more skill point.`, 'good', 9500); }, 1600); } void who;
}
export const talk = back => !isOpen() ? null : T().gtold ? [topic('philippa', 'Ask about the long room', () => ['Your drawings are the only thing in the whole museum that people come back for. They say that they’ve forgotten what the newt looked like.', 'A boy asked me yesterday whether it’s true that you can hear water talking down there. I said yes. It’s written under the picture, after all!'][S.day % 2], back)] : [{ t: 'Ask what is behind the large door', fn: () => { T().gtold = S.day; chain('philippa', ['I’ve been waiting all morning for you to ask me that! There’s a long room behind it with a glass roof. My father wanted to hang pictures in it, but we never had any. So he kept his bicycle in there.', 'And now we do have some, and they’re all yours! Everything that you draw down there gets a frame, and a lamp of its own. Mr Vale has lent me the animals, but he made me sign for every one of them.', 'I’ve left enough hooks for all the others. Please don’t feel that you have to hurry. I’ve only counted them twice.'], () => { G.save?.(); }); } }];
// people who have seen what you can do with a pencil remember your name
export const fame = () => 1.5 * count() / 104;
export function bind(g, p) { G = g; P = p; Field.given.push(given); }
