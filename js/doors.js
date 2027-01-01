// The rooms in a terrace. How wide the houses of a row are comes out a little different on a phone and on a computer, so nobody can say beforehand where a door will be.
// When the houses stand, every one of these rooms takes the nearest door in its own row, and its sign, its prompt, the way out and its place on the map all move there.
import { PLACES } from './city.js'; import { ROOMS } from './rooms.js';
const PIN = { observ: [-13, -78.8], tailor: [13, -80.4], gloves: [25.75, 47.2], archive: [-13, -49.9], teahouse: [17.6, 24], grocer: [21.46, 24], locked: [-29.2, 47.2] }, PLAN = {};
export const SNAP = {}; // by how much each of them has moved: [x, z]
export function snap(C) {
  const H = C.snap = {}, all = [], used = new Set();
  for (const h of C.hs || []) { if (h.sign || h.nx || h.shop === 'clk' || h.shop === 'arms') continue; const c = Math.cos(h.ry), s = Math.sin(h.ry), x = h.x + c * h.door + s * h.d / 2, z = h.z - s * h.door + c * h.d / 2; for (const k in PIN) { const dx = x - PIN[k][0], dz = z - PIN[k][1], l = Math.hypot(dx, dz); if (Math.abs(dx * s + dz * c) < .9 && l < 7.5) all.push([l, k, h, dx, dz]); } }
  for (const [, k, h, dx, dz] of all.sort((a, b) => a[0] - b[0])) { if (H[k] || used.has(h)) continue; H[k] = h; used.add(h); SNAP[k] = [dx, dz]; }
  for (const k in H) { const [dx, dz] = SNAP[k], R = ROOMS[k], P = PLAN[k] ||= { at: PLACES[k]?.slice(), door: R.door?.slice(), exit: R.exit?.slice() }, q = C.hot.find(e => e.id === 'room:' + k); const mv = (a, o) => { if (a && o) { a[0] = o[0] + dx; a[1] = o[1] + dz; } }; mv(PLACES[k], P.at); mv(R.door, P.door); mv(R.exit, P.exit); if (q?.p?.isVector3) { q.p0 ||= q.p.clone(); q.p.x = q.p0.x + dx; q.p.z = q.p0.z + dz; } }
}