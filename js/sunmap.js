// Shadows of the sun over a big, mostly still place.
// Drawing the shadow of every house and bush afresh for every picture costs more than anything else in the city. So the
// still things are drawn into a map of their own, a slice in each picture, and that map is used until the sun has moved on
// or you have walked away from it. Only people and whatever else moves are added to a copy of it every time.
import { THREE, V3, renderer } from './core.js';

const STEP = .0018, FAR = 6, AGE = 1100, SLICES = 9; // how far the sun turns (radians), how far you walk (metres), how old a map may get (ms), and over how many pictures a new one is spread
const X = V3(), Y = V3(), Z = V3(), P = V3();
export class SunMap {
  constructor(scene, light, half) {
    this.scene = scene; this.l = light; const n = light.shadow.mapSize.x, rt = () => new THREE.WebGLRenderTarget(n, n, { minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); this.n = n; this.tx = half * 2 / n; this.A = rt(); this.B = rt(); this.M = rt(); light.shadow.map = this.M; light.shadow.camera.updateProjectionMatrix();
    this.seen = new WeakMap(); this.fake = new THREE.Object3D(); this.movers = []; this.want = { c: V3(), d: V3(0, 1, 0) }; this.cur = null; this.job = null; this.all = true; this.k = 0; scene.userData.sun = this; hook();
  }
  // Every picture: where you are, and which way the sun is.
  aim(c, d) { this.want.c.copy(c); this.want.d.copy(d); if (!this.cur || c.distanceTo(this.cur.c) > 24) { this.cur = this.plan(); this.put(this.cur); this.all = true; } }
  redraw() { this.all = true; }
  // The centre keeps to whole dots of the map, so that the edges of shadows stay where they are when it moves.
  plan() { const { c, d } = this.want, q = { c: c.clone(), d: d.clone(), s: V3(), at: performance.now() }, t = this.tx; Z.copy(d); X.crossVectors(P.set(0, 1, 0), Z).normalize(); Y.crossVectors(Z, X); q.s.copy(c); const a = c.dot(X), b = c.dot(Y); q.s.addScaledVector(X, Math.round(a / t) * t - a).addScaledVector(Y, Math.round(b / t) * t - b); return q; }
  put(q) { const l = this.l; l.target.position.copy(q.s); l.position.copy(q.s).addScaledVector(q.d, 160); l.target.updateMatrixWorld(); l.updateMatrixWorld(); }
  // What stands still, and what moves. Anything that is found somewhere else than last time counts as moving from then on.
  sort() {
    const L = [], V = []; const go = o => {
      if (!o.visible) return; if (o.userData.live || o.isSkinnedMesh) { V.push(o); return; }
      if (o.castShadow && (o.isMesh || o.isPoints)) { const e = o.matrixWorld.elements, was = this.seen.get(o); if (!was) this.seen.set(o, [e[0], e[2], e[5], e[8], e[12], e[13], e[14]]); else if (Math.abs(was[0] - e[0]) + Math.abs(was[1] - e[2]) + Math.abs(was[2] - e[5]) + Math.abs(was[3] - e[8]) + Math.abs(was[4] - e[12]) + Math.abs(was[5] - e[13]) + Math.abs(was[6] - e[14]) > 1e-3) { o.userData.live = 1; V.push(o); return; } L.push(o); return; }
      for (const k of o.children) go(k);
    }; go(this.scene); this.movers = V; return L;
  }
  draw(orig, lights, scene, camera) {
    const s = this.l.shadow, one = (rt, list, clear) => { s.map = rt; this.fake.children = list; const keep = renderer.clear; if (clear !== true) renderer.clear = clear || (() => { }); try { orig(lights, this.fake, camera); } finally { renderer.clear = keep; } };
    if (!this.cur) return;
    if (this.all) { this.all = false; this.job = null; this.cur = this.plan(); this.put(this.cur); one(this.A, this.sort(), true); }
    else {
      const q = this.cur; if (!this.job && (this.want.c.distanceTo(q.c) > FAR || this.want.d.angleTo(q.d) > STEP || performance.now() - q.at > AGE)) { const L = this.sort(), w = o => { const g = o.geometry, n = g?.index ? g.index.count : g?.attributes.position?.count || 0; return 300 + n * (o.count || 1); }; let sum = 0; for (const o of L) sum += w(o); const S = []; let b = [], k = 0; for (const o of L) { b.push(o); k += w(o); if (k > sum / SLICES) { S.push(b); b = []; k = 0; } } if (b.length) S.push(b); this.job = { q: this.plan(), S, i: 0 }; }
      else if (!this.job && ++this.k % 12 === 0) this.sort();
      const j = this.job; if (j) { this.put(j.q); one(this.B, j.S[j.i] || [], j.i === 0 ? true : null); if (++j.i >= j.S.length) { [this.A, this.B] = [this.B, this.A]; this.cur = j.q; this.job = null; } this.put(this.cur); }
    }
    const e = camera.matrixWorld.elements, near = this.movers.filter(o => { const m = o.matrixWorld.elements; if ((m[12] - e[12]) ** 2 + (m[14] - e[14]) ** 2 > 3600) return false; for (let p = o; p; p = p.parent) if (!p.visible) return false; return true; });
    one(this.M, near, () => { const gl = renderer.getContext(), f = t => renderer.properties.get(t).__webglFramebuffer, n = this.n; gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f(this.A)); gl.blitFramebuffer(0, 0, n, n, 0, 0, n, n, gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT, gl.NEAREST); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, f(this.M)); });
  }
}
let on = false;
function hook() {
  if (on) return; on = true; const sm = renderer.shadowMap, orig = sm.render;
  sm.render = function (lights, scene, camera) {
    const u = scene.userData?.sun; if (!u || !u.cur || lights.length !== 1 || lights[0] !== u.l) return orig.call(this, lights, scene, camera);
    if (sm.autoUpdate === false && sm.needsUpdate === false) return; const a = sm.autoUpdate; sm.autoUpdate = true; try { u.draw((l, s, c) => orig.call(sm, l, s, c), lights, scene, camera); } finally { sm.autoUpdate = a; sm.needsUpdate = false; }
  };
}
