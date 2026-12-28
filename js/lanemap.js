// The map of Hollin End: the lane outside the city wall, with the joinery, the lodge, the forest gate and the house. The city has its own (panels.js).
import { clamp, lerp } from './core.js';
import { S } from './state.js';
import { WAYS, lane } from './hollin.js';
import { HOUSE } from './manorfront.js';
import { goal as follow } from './follow.js';
import { el, btn, close, panel } from './ui.js';
import { sfx } from './audio.js';

const X0 = -62, X1 = 62, Z0 = -70, Z1 = 86, K = 5.4, FY = HOUSE.z + 18.5, TAU = Math.PI * 2;
// The rooms that lie out here
export const outHere = G => G.mode === 'hollin' ? 1 : G.mode === 'alder' || G.cur?.def?.id === 'dryboot' ? 'alder' : /^(joinery|sawshed|m(hall|kitchen|study|dining|gallery|bed|attic|garden|suite|nurs))$/.test(G.cur?.def?.id || '') ? G.cur.def.id : 0;
export const knownLane = () => (S.fo?.st || 0) > 0;
const LIVES = { gerda: 'lodge', anselm: 'joinery', manor: 'manor' };

// The ground, the woods, the ways and the houses. They never change, so they are drawn once.
let base = null; function ground() {
  if (base) return base; const c = base = document.createElement('canvas'); c.width = (X1 - X0) * K; c.height = (Z1 - Z0) * K; const x = c.getContext('2d'), P = (a, b) => [(a - X0) * K, (b - Z0) * K], D = lane();
  for (let b = Z0; b < Z1; b += 2) for (let a = X0; a < X1; a += 2) { const h = clamp((D.H(a + 1, b + 1) + 2.5) / 9), p = P(a, b); x.fillStyle = `rgb(${lerp(41, 66, h) | 0},${lerp(52, 76, h) | 0},${lerp(37, 52, h) | 0})`; x.fillRect(p[0], p[1], 2 * K + 1, 2 * K + 1); }
  // the city behind its wall
  x.fillStyle = '#5d5044'; x.fillRect(...P(X0, 74), (X1 - X0) * K, (Z1 - 74) * K); for (let i = 0; i < 22; i++) { const a = X0 + 3 + i * 5.7 + (i * 7 % 3); if (Math.abs(a) < 5) continue; const p = P(a, 79 + (i * 5 % 4)); x.fillStyle = i % 3 ? '#a65c42' : '#8d4f3b'; x.fillRect(p[0] - 2 * K, p[1] - 1.5 * K, (3.4 + i % 2) * K, 3.2 * K); }
  x.lineCap = 'round'; x.lineJoin = 'round'; const lines = [...WAYS, [[0, 74], [0, 86]]]; for (const [w, col] of [[4.6, '#4f4331'], [3.2, '#a08a64']]) { x.strokeStyle = x.fillStyle = col; x.lineWidth = w * K; for (const L of lines) { x.beginPath(); L.forEach((q, i) => x[i ? 'lineTo' : 'moveTo'](...P(...q))); x.stroke(); } const g = (w - 3.2) / 2 * K; for (const [a, b, r] of [[-31, 13, 5.4], [33, 5, 3.4], [0, FY, 8.4]]) { x.beginPath(); x.arc(...P(a, b), r * K + g, 0, TAU); x.fill(); } }
  // grass inside the turning circle, and the basin in the middle of it
  x.fillStyle = '#4a5a3a'; x.beginPath(); x.arc(...P(0, FY), 5 * K, 0, TAU); x.fill(); x.fillStyle = '#a0907a'; x.beginPath(); x.arc(...P(0, FY), 2.2 * K, 0, TAU); x.fill(); x.fillStyle = '#2f5a62'; x.beginPath(); x.arc(...P(0, FY), 1.6 * K, 0, TAU); x.fill();
  for (const t of D.trees) { const p = P(t.x, t.z), f = /pine|spruce/.test(t.k), r = (f ? 1.5 : t.k === 'cherry' ? 1.6 : 2.3) * t.s * K; x.fillStyle = '#1b2419'; x.beginPath(); x.arc(p[0] + 2, p[1] + 3, r, 0, TAU); x.fill(); x.fillStyle = f ? '#2a3d2c' : t.k === 'cherry' ? '#7d5a5c' : '#3f5530'; x.beginPath(); x.arc(p[0], p[1], r, 0, TAU); x.fill(); }
  // the wall and its towers
  x.fillStyle = '#2a241d'; x.fillRect(...P(X0, 72.6), (X1 - X0) * K, 3.4 * K); x.fillStyle = '#9a9184'; x.fillRect(...P(X0, 73), (X1 - X0) * K, 2.6 * K); x.fillStyle = '#a08a64'; x.fillRect(...P(-1.6, 72.6), 3.2 * K, 3.4 * K); for (const [a, r] of [[4.85, 2.6], [24.5, 2.4], [45, 2.4]]) for (const s of [-1, 1]) { const p = P(s * a, 74); x.fillStyle = '#2a241d'; x.beginPath(); x.arc(...p, r * K + 2.5, 0, TAU); x.fill(); x.fillStyle = '#b3a999'; x.beginPath(); x.arc(...p, r * K, 0, TAU); x.fill(); }
  // houses: middle, size, turn, colour of the roof
  for (const [a, b, w, d, r, col] of [[-33, 6, 10.8, 8, 0, '#a65c42'], [-42.6, 6.4, 8, 6.8, 0, '#8d4f3b'], [34, 1.5, 7, 5.8, -.35, '#5f7468'], [0, HOUSE.z, 18.4, 10.4, 0, '#6d7884'], [-12, HOUSE.z + .9, 6.1, 12.3, 0, '#78848f'], [12, HOUSE.z + .9, 6.1, 12.3, 0, '#78848f']]) { x.save(); x.translate(...P(a, b)); x.rotate(-r); x.fillStyle = '#1b1511'; x.fillRect(-w / 2 * K - 2, -d / 2 * K - 2, w * K + 6, d * K + 6); x.fillStyle = col; x.fillRect(-w / 2 * K, -d / 2 * K, w * K, d * K); x.fillStyle = 'rgba(0,0,0,.2)'; w > d ? x.fillRect(-w / 2 * K, 0, w * K, d / 2 * K) : x.fillRect(0, -d / 2 * K, w / 2 * K, d * K); x.restore(); }
  // the posts at the bottom of the drive, and at the forest
  x.fillStyle = '#cfc3ab'; for (const s of [-1, 1]) x.fillRect(...P(s * 1.9 - .5, 5.5), K, K); x.fillStyle = '#6b4a2e'; for (const s of [-1, 1]) x.fillRect(...P(50 - s * .66 - .5, -10.4 + s * 2 - .5), 1.2 * K, 1.2 * K); return c;
}

// swap: the buttons that lead to the map of the city
export function laneMap(G, swap) {
  const c = el('canvas', 'map'), B = ground(); c.width = B.width; c.height = B.height; const x = c.getContext('2d'), P = (a, b) => [(a - X0) * K, (b - Z0) * K], here = outHere(G), W = here === 1 ? G.cur.w : null, small = innerHeight < 560, F = small ? 27 : 22; x.drawImage(B, 0, 0);
  // [id, name, where, how far the name is from it]
  const L = [['city', 'The gate to the city', 0, 71, [0, -1]], ['joinery', S.wd?.own ? 'Your joinery' : 'Birk\u2019s joinery', -30, 10.6, [0, 1]], ['lodge', 'The lodge', 32.4, 5.6, [0, 1]], ['forest', 'The forest gate', 49, -10.2, [-.2, -1]], ['manor', 'Hollin House', 0, HOUSE.z + 8, [0, -1.0]], ...(S.vl?.st ? [['alder', 'Low Alder', 53, -31, [-.4, -1]]] : [])], inside = here && here !== 1 ? here === 'alder' ? 'alder' : here[0] === 'm' ? 'manor' : 'joinery' : '';
  const dot = (a, b, col, r = 7) => { x.fillStyle = col; x.strokeStyle = '#140d0a'; x.lineWidth = 5; x.beginPath(); x.arc(...P(a, b), r, 0, 7); x.stroke(); x.fill(); }, box = [];
  x.font = `700 ${F}px "Alegreya Sans", sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.lineJoin = 'round'; const g = follow(), go = g.at ? LIVES[g.at] || (g.at === 'wilm' ? S.mn?.own ? 'manor' : 'lodge' : 'city') : null;
  for (const q of L) { dot(q[2], q[3], inside === q[0] ? '#7ff0d4' : q[0] === go ? '#f0bf55' : '#efe6d8', inside === q[0] || q[0] === go ? 9 : 7); const [px, py] = P(q[2], q[3]), w = x.measureText(q[1]).width / 2 + 5, X = clamp(px + q[4][0] * w, w, c.width - w), Y = py + q[4][1] * (F * .5 + 14); x.strokeStyle = '#140d0a'; x.lineWidth = 5; x.fillStyle = '#efe6d8'; x.strokeText(q[1], X, Y); x.fillText(q[1], X, Y); box.push([px, py, X - w, Y - F * .6, X + w, Y + F * .6]); }
  if (W) { x.save(); x.translate(...P(W.pos.x, clamp(W.pos.z, Z0 + 3, Z1 - 3))); x.rotate(-W.yaw); x.fillStyle = '#7ff0d4'; x.strokeStyle = '#0a0705'; x.lineWidth = 4; x.beginPath(); x.moveTo(0, -17); x.lineTo(11, 12); x.lineTo(0, 6); x.lineTo(-11, 12); x.closePath(); x.stroke(); x.fill(); x.restore(); }
  const free = ['city', 'garden', 'hollin', 'alder'].includes(G.mode), to = k => { close(true); if (k === 'alder') return G.toAlder(); k === 'city' ? G.toCity('hollin') : G.toHollin(k === 'joinery' || k === 'manor' ? k + '_in' : k); /* you come to a door, so you look at it. When you step out of the house, it is behind you */ };
  if (free) { const near = e => { const r = c.getBoundingClientRect(), X = (e.clientX - r.left) * c.width / r.width, Y = (e.clientY - r.top) * c.height / r.height, i = box.findIndex(b => X > b[2] - 4 && X < b[4] + 4 && Y > b[3] - 4 && Y < b[5] + 4 || Math.hypot(X - b[0], Y - b[1]) < 30); return i < 0 ? null : L[i][0]; }; c.addEventListener('pointermove', e => { c.style.cursor = near(e) ? 'pointer' : ''; }); c.addEventListener('click', e => { const k = near(e); if (k) { sfx('click'); to(k); } }); }
  const hold = el('div', 'mapw', c); panel('Hollin End', 'Outside the city wall', el('div', 'cols mapc', hold, el('div', '', swap, el('div', 'now', el('b', '', g.t), el('p', '', g.s)), el('h4', '', 'Go straight to'), free ? null : el('p', 'note', here ? 'You can only do this out of doors. Go outside first.' : 'You can only do this out of doors. Go out into the street first.'), el('div', 'golist', L.slice(1).concat([L[0]]).map(q => btn(q[1], () => to(q[0]), { off: !free }))))));
  requestAnimationFrame(() => { const q = L.find(v => v[0] === (inside || go)), z = W ? W.pos.z : q ? q[3] : 0; hold.scrollTop = P(0, z)[1] * c.clientHeight / c.height - hold.clientHeight / 2; });
}
