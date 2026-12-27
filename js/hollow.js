// What is behind the walls: places in the mine and in the old halls where the rock sounds hollow, and the small rooms without a door that you get into with "Through the wall".
// S.mg.sl: how many splinters of light you have. S.mg.hw: how many of these rooms you have been in.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, noise3 } from './core.js';
import { S, changed } from './state.js';
import { GEMS, roughMesh, roughPlanes, polyhedron, volume } from './gems.js';
import { toast } from './ui.js';
import { note } from './panels.js';
import { sfx } from './audio.js';
import { light } from './tex.js';
import { knows, gainMana } from './spells.js';
import { grid, rbox } from './props.js';
import { plotGeo, floraMat } from './flora.js';
import * as Herbs from './herbs.js';
import { hooks6 } from './cast6.js';

let G = null; const mul = (c, k) => c.map(v => v * k);
export const slivers = () => S.mg?.sl || 0;
export function sliver(n, why) { S.mg.sl = (S.mg.sl || 0) + n; changed('own'); if (!S.seen.sliv) { S.seen.sliv = 1; note('A splinter of light', ['It’s as long as your finger, and it’s cold. When you hold it against your sleeve, you can see every single thread. It doesn’t get any weaker, not even after an hour.', 'There’s a sentence about it in the notebook: “If you want to put a spell into a piece so that it stays there for good, you need something to hold it. Glass is too weak, and gold is too soft. I’ve found out what works. I only have three left.”', `You have ${S.mg.sl === 1 ? 'one' : S.mg.sl} now.`]); } else toast(`${why ? why + ' ' : ''}You have ${S.mg.sl} splinter${S.mg.sl > 1 ? 's' : ''} of light.`, 'good', 4600); }

// ---------- where the rock sounds hollow ----------
// p: a point on the ground in front of the wall, n: away from the wall
export function seek(c) {
  const L = [], segs = c.segs || []; if (!segs.length || !c.d || !c.floorY) return L; const r = RNG((Math.abs(Math.round((c.o?.seed ?? c.seed ?? 3) * 7.31)) + 13) % 99991 + segs.length), st = c.w.pos, air = (x, y, z) => c.d(x, y, z) < -.12;
  for (let t = 0; t < 900 && L.length < 2; t++) {
    const s = segs[Math.floor(r() * segs.length)], q = s.a.clone().lerp(s.b, r()), y = c.floorY(q.x, q.y, q.z), a = r() * TAU, X = Math.cos(a), Z = Math.sin(a); if (!isFinite(y) || Math.abs(y - q.y) > 3) continue;
    const at = h => { let l = 0; while (l < 7 && air(q.x + X * l, y + h, q.z + Z * l)) l += .1; return l; }, l = at(1.1); if (l < 1 || l > 6.5 || Math.abs(at(.5) - l) > .55 || Math.abs(at(1.7) - l) > .55) continue;
    let ok = 1; for (let k = .35; k < 4.4 && ok; k += .35) for (const u of [-1.2, 0, 1.2]) if (air(q.x + X * (l + k) - Z * u, y + 1.1, q.z + Z * (l + k) + X * u)) { ok = 0; break; } if (!ok) continue;
    for (const u of [-.5, .5]) { let m = 0; while (m < 8 && air(q.x + X * m - Z * u, y + 1.1, q.z + Z * m + X * u)) m += .1; if (Math.abs(m - l) > .22) ok = 0; } if (!ok) continue;
    const p = V3(q.x + X * (l - .05), y, q.z + Z * (l - .05)), f = c.floorY(p.x - X * .8, y + .4, p.z - Z * .8); if (Math.abs(f - y) > .45 || p.distanceTo(st) < 7 || L.some(o => o.p.distanceTo(p) < (t < 500 ? 14 : 7))) continue; p.y = f; L.push({ p, n: V3(-X, 0, -Z), used: 0, k: Math.floor(r() * 3), s: Math.floor(r() * 9000) + 1 });
  } return L;
}
let nx = 0; function tick(dt) {
  const c = G.cur; if (G.mode !== 'mine' || !c?.w || !knows('door')) return; if (!c.hollows) c.hollows = seek(c); const w = c.w.pos; nx -= dt;
  for (const h of c.hollows) {
    if (h.used) continue; const l = Math.hypot(h.p.x - w.x, h.p.z - w.z); if (l > 7 || Math.abs(h.p.y - w.y) > 2.5) continue; if (Math.random() < dt * 16) { const u = (Math.random() - .5) * .9; c.dust?.add(h.p.x - h.n.z * u, h.p.y + .1 + Math.random() * 1.5, h.p.z + h.n.x * u, h.n.x * (.35 + Math.random() * .3), .02, h.n.z * (.35 + Math.random() * .3), { life: 1.6, size: .03, size1: .22, c: [.72, .8, .9], a: .16, drag: .7, fadeIn: .25 }); }
    if (l < 2.7 && nx <= 0) { nx = 2.4; sfx('knock', .35); if (!h.told) { h.told = 1; if ((S.seen.hollow = (S.seen.hollow || 0) + 1) < 4) toast('There’s a cold draught coming out of the wall here, and it sounds hollow. There must be a room behind it.', 'good', 6000); } }
  }
}

// ---------- the rooms ----------
// The rock all round: a rough hollow with a flat floor
function hollow(b, I, { x, z, h, s = 1, m = 'rock', c = [.62, .60, .58] }) {
  const lo = light(), nu = lo ? 40 : 84, nv = lo ? 18 : 34, R = (a, v) => 1 + .10 * noise3(Math.cos(a) * 1.7 + s, v * 3, Math.sin(a) * 1.7) + .045 * noise3(Math.cos(a) * 5 + s, v * 8, Math.sin(a) * 5); I.size = { w: x * 2 + 2, d: z * 2 + 2, h };
  const at = (a, v) => { const e = v * PI * .5, k = Math.pow(Math.max(0, Math.cos(e)), .55), q = R(a, v), px = Math.cos(a) * (x + .45) * k * q, pz = Math.sin(a) * (z + .45) * k * q; return V3(px, -.06 + h * Math.pow(Math.sin(e), .85) * (1 + .06 * noise3(px * 1.4, s, pz * 1.4)), pz); }, ND = .64; I.rock = at;
  b.geo(m, grid(nu, Math.round(nv * .7), (u, v) => { const p = at(u * TAU, v * ND); return [p.x, p.y, p.z, u * 7, p.y * .42, .55 + .45 * smooth(0, .45, v)]; }, { exact: 1, flip: 1 }), 0, 0, 0, { c });
  b.geo(m, grid(nu, Math.round(nv * .5), (u, v) => { const p = at(u * TAU, lerp(ND, 1, v)); return [p.x, p.y, p.z, p.x * .42, p.z * .42, 1]; }, { exact: 1, flip: 1 }), 0, 0, 0, { c });
  b.geo(m, grid(lo ? 20 : 36, lo ? 16 : 30, (u, v) => { const px = lerp(-x - .7, x + .7, u), pz = lerp(-z - .7, z + .7, v); return [px, .035 * noise3(px * 1.6, 3 + s, pz * 1.6) - .02, pz, px * .45, pz * .45, .85]; }, { exact: 1 }), 0, 0, 0, { c: mul(c, .86) });
  I.collide = w => { const p = w.pos, k = Math.hypot(p.x / (x - .28), p.z / (z - .28)); if (k > 1) { p.x /= k; p.z /= k; } I.solids?.collide(w); };
}
let GT = null; const glowTex = () => GT ||= (() => { const k = document.createElement('canvas'); k.width = k.height = 64; const g = k.getContext('2d'), q = g.createRadialGradient(32, 32, 0, 32, 32, 32); q.addColorStop(0, 'rgba(255,255,255,1)'); q.addColorStop(.12, 'rgba(255,255,255,.5)'); q.addColorStop(.28, 'rgba(255,255,255,.18)'); q.addColorStop(.5, 'rgba(255,255,255,.055)'); q.addColorStop(.75, 'rgba(255,255,255,.012)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(k); })();
export const sprite = (I, x, y, z, c, s, o = {}) => { const m = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color: new THREE.Color(...c), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, ...o })); m.position.set(x, y, z); m.scale.setScalar(s); I.scene.add(m); return m; };
let SM = null; export const splinter = (I, x, y, z, rz) => { SM ||= { g: new THREE.OctahedronGeometry(.05, 0).scale(.32, 2.2, .32), m: new THREE.MeshBasicMaterial({ color: new THREE.Color(4.2, 4.6, 5.4) }) }; const m = new THREE.Mesh(SM.g, SM.m); m.userData.keep = 1; m.position.set(x, y, z); m.rotation.z = rz; I.scene.add(m); const s = sprite(I, x, y, z, [.55, .66, .95], 1.0); return { m, s }; };
const crystal = (I, list, tint, em) => { const g = new THREE.CylinderGeometry(.42, .5, 1, 6, 1).translate(0, .5, 0).toNonIndexed(), t = new THREE.ConeGeometry(.42, .42, 6, 1).translate(0, 1.21, 0).toNonIndexed(), P = [...g.attributes.position.array, ...t.attributes.position.array], q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); q.computeVertexNormals(); const m = new THREE.InstancedMesh(q, new THREE.MeshStandardMaterial({ color: new THREE.Color(...tint), roughness: .10, metalness: .05, envMapIntensity: 2.4, emissive: new THREE.Color(...tint).multiplyScalar(em), flatShading: true }), list.length), O = new THREE.Object3D(), C = new THREE.Color(); list.forEach((e, i) => { O.position.copy(e.p); O.quaternion.setFromUnitVectors(V3(0, 1, 0), e.n); O.scale.set(e.r, e.l, e.r); O.updateMatrix(); m.setMatrixAt(i, O.matrix); m.setColorAt(i, C.setScalar(.55 + .6 * e.v)); }); I.scene.add(m); return m; };
const way = (I, x, z) => { I.spot('wall', x, 1.2, z, 'Walk back through the wall', 2.0); };
const base = { sun: [2, 9, 3], hemi: .42, hemiN: .42, sunK: 0, env: .5, big: 1, step: 'stone', noCast: ['rock'] };

const KINDS = [
  { // a hollow full of crystals
    n: 'Behind the wall', t: 'It’s a hollow no bigger than a kitchen, and there are crystals on every side of it. Nobody has ever seen them before.',
    make: (h, st) => ({ ...base, at: [0, 1.55, 0], mood: { exposure: 1.42, bloom: .16, vig: .75 }, build(b, I) {
      const r = RNG(h.s), T = GEMS[st.gem].tint, c = T.map(v => lerp(.35, v, .8)), lo = light(), x = 2.7, z = 2.3; hollow(b, I, { x, z, h: 2.7, s: h.s % 17, c: [.42, .40, .42] }); const L = [], N = lo ? 150 : 380, free = (a, v) => !(Math.abs(Math.atan2(Math.sin(a - PI / 2), Math.cos(a - PI / 2))) < .42 && v < .55), wall = p => V3(-p.x / (x * x), Math.max(-.3, .5 - p.y) / 4.4, -p.z / (z * z)).normalize();
      // whole nests of them, the longest in the middle, and all of them sunk into the rock
      for (let k = 0; k < (lo ? 17 : 30); k++) { const a0 = (k + r() * .7) / (lo ? 17 : 30) * TAU, v0 = .06 + .84 * ((k * .618 + r() * .12) % 1), f = .6 + r() * .7, q = I.rock(a0, v0), w = wall(q); if (!free(a0, v0)) continue; for (let i = 0; i < (lo ? 13 : 20); i++) { const e = Math.sqrt(i / (lo ? 13 : 20)), t = i * 2.4 + r() * .5, p = I.rock(a0 + Math.cos(t) * e * .20 * f / Math.max(.35, Math.cos(v0 * 1.45)), clamp(v0 + Math.sin(t) * e * .13 * f, .02, .98)), n = w.clone().addScaledVector(V3().subVectors(p, q), 1.7 / f).add(V3(r() - .5, r() - .5, r() - .5).multiplyScalar(.25)).normalize(), l = f * lerp(.46, .11, e) * (.75 + .5 * r()); L.push({ p: p.addScaledVector(n, -.05 - l * .18), n, r: f * lerp(.125, .04, e) * (.8 + .4 * r()), l: l + .05, v: .25 + .75 * r() }); } }
      for (let i = 0; i < N; i++) { const a = r() * TAU, v = .97 * Math.pow(r(), .8); if (!free(a, v)) continue; const p = I.rock(a, v), n = wall(p).add(V3(r() - .5, r() - .5, r() - .5).multiplyScalar(.6)).normalize(); L.push({ p: p.addScaledVector(n, -.03), n, r: .014 + r() * .026, l: .05 + r() * .06, v: r() }); }
      for (let i = 0; i < (lo ? 16 : 34); i++) { const a = r() * TAU, d = .08 + r() * .34; L.push({ p: V3(Math.cos(a) * d, -.04, -.9 + Math.sin(a) * d), n: V3(Math.cos(a) * d * 1.5, 1, Math.sin(a) * d * 1.5).normalize(), r: .03 + r() * .06, l: .12 + r() * .34, v: r() }); } I.crys = crystal(I, L, c, .10);
      b.solid(0, -.9, .62, .62); I.lamp(0, 2.0, .2, 7, { c: new THREE.Color(...c).lerp(new THREE.Color(1, 1, 1), .55), day: 1, f: 0, r: 7 }); I.lamp(0, .5, -.9, 3.4, { c: new THREE.Color(...c), day: 1, f: 0, r: 4 }); gem(I, st, 0, .56, -.9, .30); I.spl = splinter(I, -1.9, 1.35, -1.35, .9); I.spot('gem', 0, .7, -.9, 'Break off the large stone', 2.2); I.spot('spl', -1.9, 1.35, -1.35, 'Pull out the splinter of light', 2.4); way(I, 0, 2.35);
    } }) },
  { // water, and a plant that has never seen the sun
    n: 'Behind the wall', t: 'You can hear water. There’s a spring in here, and something has been growing next to it all these years, without anybody to look at it.',
    make: (h, st) => ({ ...base, at: [0, 1.75, 0], mood: { exposure: 1.42, bloom: .12, vig: .7 }, build(b, I) {
      const r = RNG(h.s), x = 2.8, z = 2.5, lo = light(), rim = a => 1 + .10 * Math.sin(a * 3 + h.s) + .06 * Math.sin(a * 5); hollow(b, I, { x, z, h: 2.8, s: h.s % 13, c: [.50, .55, .52] });
      { const g = new THREE.RingGeometry(0, .92, 40, 6).rotateX(-PI / 2), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const k = rim(Math.atan2(P.getZ(i), P.getX(i))); P.setX(i, P.getX(i) * k); P.setZ(i, P.getZ(i) * k * .8); } g.computeVertexNormals(); I.wat = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0x0c2a30, roughness: .05, metalness: .1, envMapIntensity: 2.6, transparent: true, opacity: .90, emissive: 0x04181c })); I.wat.position.set(-.3, .035, -.75); I.scene.add(I.wat); }
      const N = lo ? 22 : 34; for (let i = 0; i < N; i++) { const a = i / N * TAU, k = rim(a), s = .07 + r() * .09, g = new THREE.IcosahedronGeometry(s, 1), P = g.attributes.position; for (let j = 0; j < P.count; j++) { const n = 1 + .25 * noise3(P.getX(j) * 9 + i, P.getY(j) * 9, P.getZ(j) * 9); P.setXYZ(j, P.getX(j) * n * 1.3, P.getY(j) * n * .7, P.getZ(j) * n); } g.computeVertexNormals(); b.geo('rock', g, -.3 + Math.cos(a) * .97 * k, .03, -.75 + Math.sin(a) * .97 * k * .8, { rx: 0, ry: r() * 6, rz: 0, c: mul([.62, .64, .60], .7 + r() * .5) }); }
      b.solid(-.3, -.75, 1.7, 1.3); [[1.35, -1.05, .3], [-1.75, .15, 1.9], [.65, -1.75, 2.6]].forEach(([X, Z, a], i) => { const m = new THREE.Mesh(plotGeo(st.plant, 1, true, i), floraMat()); m.userData.keep = 1; m.position.set(X, 0, Z); m.rotation.y = a; m.scale.setScalar(.82); I.scene.add(m); sprite(I, X, .55, Z, [.16, .46, .40], 2.2); }); b.solid(1.35, -1.05, .5, .5);
      I.lamp(-.3, 1.5, -.5, 5.5, { c: 0x9fe8d8, day: 1, f: 0, r: 7 }); I.lamp(1.2, .9, -1.0, 2.6, { c: 0xd8f0b0, day: 1, f: 0, r: 4 }); I.spl = splinter(I, 1.75, 1.5, -1.2, -.7); I.spot('herb', 1.35, .5, -1.05, 'Pick what is ripe', 2.2); I.spot('spl', 1.75, 1.5, -1.2, 'Pull out the splinter of light', 2.4); way(I, 0, 2.5);
    }, tick(I, dt) { if (Math.random() < dt * .8) { I.dust.add(-.3 + (Math.random() - .5) * .8, 2.4, -.75 + (Math.random() - .5) * .6, 0, -3.4, 0, { life: .7, size: .012, c: [.8, 1, 1], a: .9 }); setTimeout(() => sfx('drip', .5), 650); } } }) },
  { // somebody's store room
    n: 'Behind the wall', t: 'Somebody has lived in here for a while. There’s a stone bench with a folded blanket, a shelf with bowls, and a lamp that’s still burning. You can’t find a door anywhere.',
    make: (h, st) => ({ ...base, at: [0, 1.6, 0], mood: { exposure: 1.12, bloom: .08, vig: .75 }, build(b, I) {
      const r = RNG(h.s), x = 2.6, z = 2.4, sc = [.70, .66, .58], cc = [[.78, .60, .44], [.60, .66, .64], [.72, .70, .62], [.50, .40, .34]]; hollow(b, I, { x, z, h: 2.6, s: h.s % 11, c: [.60, .57, .52] });
      b.box('limestone', 0, 0, -2.14, 1.78, 1.98, .09, { c: mul(sc, .82) }); b.box('limestone', 0, 1.90, -1.93, 1.9, .09, .50, { c: sc }); for (const q of [-1, 1]) b.box('limestone', q * .86, 0, -1.93, .11, 1.90, .44, { c: mul(sc, .94) }); b.box('limestone', 0, 0, -1.93, 1.66, .16, .42, { c: mul(sc, .8) });
      for (const [y, w] of [[.62, 1.62], [1.08, 1.62], [1.52, 1.62]]) { b.box('limestone', 0, y, -1.93, w, .06, .42, { c: sc }); for (let X = -w / 2 + .16; X < w / 2 - .12;) { const s = .055 + r() * .05, H = s * (1 + r() * 1.3), k = [[0, 0], [s * .55, 0], [s * .95, H * .35], [s, H * .7], [s * .86, H], [s * .78, H], [s * .84, H * .66], [s * .4, H * .2], [0, H * .16]].map(p => new THREE.Vector2(...p)); if (!(y > 1 && y < 1.2 && Math.abs(X) < .22)) b.geo('clay', new THREE.LatheGeometry(k, 18), X, y + .07, -1.90 + (r() - .5) * .1, { c: mul(cc[Math.floor(r() * 4)], .8 + r() * .3) }); X += s * 2 + .05 + r() * .10; } }
      b.geo('limestone', rbox(.62, .10, 1.78, .03, 3), 1.78, .39, -.1, { c: sc }); for (const q of [-.62, .62]) b.box('limestone', 1.80, 0, -.1 + q, .46, .35, .26, { c: mul(sc, .86) }); b.solid(1.78, -.1, .64, 1.8); for (let i = 0; i < 3; i++) b.geo('quilt', rbox(.50 - i * .014, .062, .44 - i * .012, .028, 4), 1.78 + (i % 2) * .008, .47 + i * .058, .46, { rx: 0, ry: .04 * (i - 1), rz: 0, c: [[.62, .30, .24], [.58, .28, .23], [.64, .32, .25]][i] }); b.solid(0, -1.95, 1.8, .5);
      { const k = [[0, 0], [.10, 0], [.05, .05], [.05, .62], [.16, .70], [.17, .76], [0, .74]].map(p => new THREE.Vector2(...p)); b.geo('limestone', new THREE.LatheGeometry(k, 20), -1.7, 0, -.5, { c: sc }); b.solid(-1.7, -.5, .34, .34); I.lamp(-1.7, .80, -.5, 7, { day: 1, r: 8, f: 1.9 }); }
      I.lamp(0, 1.55, -1.3, 2.2, { day: 1, f: 0, r: 3.4 }); gem(I, st, 0, 1.24, -1.86, .10); I.spl = splinter(I, -.55, 1.70, -1.80, .25); I.spot('gem', 0, 1.24, -1.8, 'Take the stone from the shelf', 2.2); I.spot('spl', -.55, 1.7, -1.8, 'Take the splinter of light', 2.0); I.spot('bench', 1.6, .5, .2, 'Look at the bench', 1.8); way(I, 0, 2.4);
    } }) },
];
function gem(I, st, x, y, z, r) { const m = roughMesh(st.gem, st.seed, { bounces: 3, glow: .12, clarity: .95, col: st.col }), k = r / Math.cbrt(volume(polyhedron(roughPlanes(st.gem, st.seed))) * 3 / (4 * PI)); m.scale.setScalar(k); m.position.set(x, y, z); m.rotation.set(.3, st.seed, .1); m.userData.keep = 1; I.scene.add(m); I.gem = m; }
const PLANTS = ['welllily', 'glassthistle', 'owlorchid', 'moonflower', 'stoneoak'];
export function pocket(c, h) {
  const K = KINDS[h.k], st = c.gemFor(.9 + Math.random() * .1, null, true); st.ct = Math.round(st.ct * 1.15 * 10) / 10; st.clarity = Math.min(.98, Math.max(st.clarity, .8)); st.seed ??= Math.floor(Math.random() * 9000); st.plant = PLANTS[h.s % PLANTS.length]; const def = { id: 'pocket', n: K.n, sub: '', from: {}, ...K.make(h, st) }, first = !S.seen['pock' + h.k]; S.seen['pock' + h.k] = 1; S.mg.hw = (S.mg.hw || 0) + 1;
  return G.pocket(def, (id, I) => use(id, I, st, h)).then(() => { if (first) setTimeout(() => toast(K.t, '', 9000), 400); });
}
function use(id, I, st) {
  const off = q => { I.hot = I.hot.filter(e => e.id !== q); };
  if (id === 'wall') { sfx('charge', .5); return G.out?.(); }
  if (id === 'bench') { off('bench'); return note('The bench', ['The blanket has been folded so often that it’s worn through at the corners. There are lines scratched into the stone above the bench, always four and one across. You count to three hundred and sixty, and then they stop.', 'There’s a drawing underneath: a wall, and a small figure who is walking into it. The figure is smiling.']); }
  if (id === 'spl') { off('spl'); I.spl.m.visible = I.spl.s.visible = false; sfx('glint'); sfx('clink', .5); return sliver(1); }
  if (id === 'gem') { off('gem'); I.gem.visible = false; sfx('crack'); sfx('glint', .7); S.bag.gems.push({ gem: st.gem, seed: st.seed, ct: st.ct, clarity: st.clarity, col: st.col }); changed('bag'); return toast(`${GEMS[st.gem].name}, ${st.ct} ct, in the rough. It’s in your bag.`, 'good', 5000); }
  if (id === 'herb') { off('herb'); const n = 3 + Math.floor(Math.random() * 3); Herbs.addHerb(st.plant, n, .92 + Math.random() * .08); gainMana(20); sfx('pick'); return toast(`${n} × ${Herbs.PLANT[st.plant].n}, perfect. There’s enough left for it to grow again.`, 'good', 5000); }
}
export function bind(g) { G = g; hooks6.door = (c, h) => setTimeout(() => pocket(c, h), 500); const was = g.tick3; g.tick3 = dt => { was?.(dt); tick(dt); }; }
void clamp;
