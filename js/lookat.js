// Something to look at for a favour or a mystery: a small light in the place where it is, and the prompt for it.
// The steps are in errands.js (look: { in: 'library' | 'city' | 'hollin', p: [x, y, z], n: label, r, when, t: heading }).
import { THREE, V3 } from './core.js';
import * as Errands from './errands.js';
import { ground } from './city.js';
import { Builder } from './world.js';

let T = null; const tex = () => T ||= (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,250,230,1)'); g.addColorStop(.12, 'rgba(255,232,170,.9)'); g.addColorStop(.35, 'rgba(255,200,110,.22)'); g.addColorStop(1, 'rgba(255,180,90,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); x.fillStyle = 'rgba(255,244,214,.75)'; x.fillRect(31, 4, 2, 56); x.fillRect(4, 31, 56, 2); return new THREE.CanvasTexture(c); })();
const at = G => G.mode === 'city' ? 'city' : G.mode === 'hollin' ? 'hollin' : G.mode === 'indoors' ? G.cur?.def?.id : G.mode === 'shop' ? 'shop' : G.mode === 'forest' ? 'forest' : null;
// p: [x, y, z], or [x, null, z, height above the ground] in the city, or at: the name of a place that is there already
const where = (e, I) => { if (e.p) return e.p[1] == null ? V3(e.p[0], (I.H && !I.terrain ? I.H(e.p[0], e.p[2]) : ground(e.p[0], e.p[2])) + (e.p[3] || 1), e.p[2]) : V3(...e.p); const h = I.hot.find(q => q.id === e.at), p = h && (typeof h.p === 'function' ? h.p() : h.p); return p ? V3(p.x, p.y - .12, p.z) : null; };
export const extra = []; // more lists of places: place => [{ id, p, r, label, bare }]
let next = 0; const live = new Map();
export function sync(G, dt) {
  const t = performance.now(), I = G.cur; for (const q of live.values()) if (q.s) { q.s.material.opacity = .55 + .35 * Math.sin(t * .003 + q.ph); q.s.material.rotation = t * .0004; q.s.visible = !document.querySelector('.talk'); } if (t < next) return; next = t + 400; void dt;
  const w = at(G); if (!w || !I?.hot) return; const L = [...Errands.looks(w), ...extra.flatMap(f => f(w))], S = I.scene; for (const [k, q] of live) if (q.S !== S || !L.some(e => e.id === k)) { q.s?.removeFromParent(); q.g?.removeFromParent(); q.s?.material.dispose(); q.I.hot = q.I.hot.filter(h => h.id !== k); live.delete(k); }
  for (const e of L) { const P = where(e, I); if (!P) continue; const o = live.get(e.id), h = { id: e.id, p: P, r: e.r || 2.4, label: e.label }; const key = e.label + !!e.bare + (e.p || ''); if (o && o.k === key && I.hot.some(q => q.id === e.id)) { o.s?.position.copy(P); continue; } I.hot = I.hot.filter(q => q.id !== e.id); if (o) { o.s?.removeFromParent(); o.g?.removeFromParent(); live.delete(e.id); } I.hot.push(h); let s = null; if (!e.bare) { s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex(), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })); s.position.copy(P); s.scale.setScalar(w === 'city' || w === 'hollin' || w === 'forest' ? .3 : .2); S.add(s); } let g = null; if (e.prop) { const b = new Builder(); g = e.prop(b) || new THREE.Group(); b.build(g, {}); if (w === 'city') g.position.set(P.x, ground(P.x, P.z), P.z); else g.position.copy(P); S.add(g); } live.set(e.id, { S, I, s, g, k: key, ph: e.id.length }); }
}