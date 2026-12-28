// The Amber Forest (level 18, beside the Quiet). A forest that has turned to stone: trunks from the floor to the roof, fallen ones between them, and in the largest hall a block of amber with something inside.
// The block sits in thirty pieces of rock. The thick grey ones want the pick, and the thin ones the chisel: a blow with the pick goes right through a thin one and cracks the amber, and every crack costs an eighth of what it is worth.
// Only TEN pieces may come off on one trip, then the amber has had enough air. You can go on, but every further piece leaves a crack. So a block takes three trips, and it is there again each time:
// S.dm.am = { k: what is inside, sd: seed, off: [pieces that are gone], cr: cracks }. S.dm.af = { kind: how many you have brought up }, S.dm.ag = { kind: 1, the museum has it }, S.dm.an: how many altogether, S.dm.al: the last kind
// m.amber: { b: the block { p, y, R, k, L: pieces [{ n, i, H, thin }], cr, mine, now: how many came off on this trip, out }, T: the trunks }
import { THREE, V3, PI, TAU, RNG, clamp, noise3, input } from './core.js';
import { light, mat } from './tex.js'; import { MATS } from './world.js'; import { S } from './state.js'; import { sfx } from './audio.js'; import { toast } from './ui.js';
import * as Hold from './hold.js'; import { ground, lane, Crowd, glow } from './under.js';
const UP = V3(0, 1, 0), DOWN = V3(0, -1, 0), lo = () => light(), Q1 = new THREE.Quaternion();
export const IN = { fly: 'A dragonfly', lizard: 'A lizard', feather: 'A feather', flower: 'A flower', spider: 'A spider', acorn: 'An acorn', fish: 'A small fish', beetle: 'A leaf with a beetle on it' }, KINDS = Object.keys(IN);
const st = () => (S.dm ||= {}), brought = () => st().af ||= {}, N = 30, ENOUGH = 10;
// what you haven't got yet comes first
const pickKind = r => { const L = KINDS.filter(k => !brought()[k]); return (L.length ? L : KINDS)[Math.floor(r() * (L.length || KINDS.length))]; };

// ---------- where it all goes ----------
export function dig(m) {
  const r = RNG(m.o.seed * 131 + 811), r2 = RNG(m.o.seed * 7 + 5), K = m.amber = { b: null, T: [] }, am = st().am, o = am ? { k: am.k, sd: am.sd, off: am.off || [], cr: am.cr || 0, mine: 1 } : { k: pickKind(r2), sd: Math.floor(r2() * 1e6) + 1, off: [], cr: 0 };
  for (const s of m.segs.filter(s => s.room && s.a.distanceTo(m.start) > 9).sort((a, b) => b.r - a.r)) { if (K.b) break;
    for (let i = 0; i < 60; i++) { const a = r() * TAU, q = s.r * (.15 + .45 * r()), c = V3(s.a.x + Math.cos(a) * q, s.a.y, s.a.z + Math.sin(a) * q); if (m.d(c.x, c.y, c.z) > -.9 || lane(m, c.x, c.y, c.z) < 1.55) continue; const y = m.floorY(c.x, c.y, c.z); if (!Number.isFinite(y) || Math.abs(y - s.a.y + 1.3) > 2.2 || [0, 1, 2, 3, 4, 5].some(k => Math.abs(m.floorY(c.x + Math.cos(k) * .9, y + 1, c.z + Math.sin(k) * .9) - y) > .4)) continue; const R = .66; K.b = { p: V3(c.x, y + R * .80, c.z), y, R, L: [], now: 0, s, ...o }; break; } }
  if (K.b) Hold.firm(m, V3(K.b.p.x, K.b.y - .5, K.b.p.z), null, K.b.R + .25); // the floor under it stays, or the whole block would hang in the air
}
const B = m => m.amber?.b && !m.amber.b.out ? m.amber.b : null;
export const near = (m, p, g) => { const b = m.amber?.b; return !!b && Math.abs(p.y - b.y) < 2.4 && Math.hypot(p.x - b.p.x, p.z - b.p.z) < b.R + .6 + g; };
export const blocks = (m, c, rr) => { const b = m.amber?.b; return !!b && b.p.distanceTo(c) < rr + b.R + 1.4; };
export const pack = m => m.amber && [m.amber.b?.out ? 1 : 0];
// In a level that a keystone holds, a block that you have lifted out does not grow back
export function again(m, x) { const b = B(m); if (b && x?.[0] && !b.mine) { b.out = 1; m.scene.remove(b.g); m.scene.remove(b.I); m.posts = m.posts.filter(q => q !== b.post); for (const e of b.L) e.H.gone = 1; } }
// ---------- what it looks like ----------
// Bark that has turned to stone: long ridges, golden seams of old resin in the cracks
function mats() {
  if (MATS.astone) return; const a = new THREE.MeshStandardMaterial({ color: new THREE.Color(.135, .094, .066), roughness: .90, envMapIntensity: .5, normalMap: mat('rock', { vc: false, rep: [2, 2] }).normalMap, normalScale: new THREE.Vector2(.8, .8) }); a.userData.tint = 1;
  glow(a, 'vec3 bq=vNl.y>1.5||vNl.y<-1.?vNw:vNl;float an=atan(bq.x,bq.z),wo=nn(vec3(an*3.,vNw.y*.9,vNw.x*.2))*2.2,rg=abs(fract(an*3.1831+wo*.8+nn(vNw*vec3(1.,.35,1.))*1.2)*2.-1.),fi=nn(vec3(an*26.,vNw.y*2.3,vNw.z*.5)),cr=smoothstep(.30,.06,rg+.25*(fi-.5)),pl=smoothstep(.45,.62,nn(vec3(an*9.,vNw.y*5.5,1.)));float se=cr*smoothstep(.60,.72,nn(vNw*vec3(.9,.55,.9)+3.));diffuseColor.rgb*=(.55+.75*fi)*(1.-.72*cr)*(.82+.3*pl);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.50,.20,.022),se*.9);totalEmissiveRadiance+=vec3(.16,.055,.005)*se*(.3+.7*fi);roughnessFactor=mix(roughnessFactor,.18,se);normal=normalize(normal+(rg-.5)*.55*cr*vec3(1.,0.,0.));', 'astone2'); MATS.astone = a;
  const e = MATS.afern = new THREE.MeshStandardMaterial({ color: new THREE.Color(.15, .13, .095), roughness: .85, envMapIntensity: .5, side: THREE.DoubleSide, flatShading: true }); e.userData.tint = 1;
}
// a broken branch, or a root: from the origin upwards, thinner at the end
const limbG = (n, bend) => { const g = new THREE.CylinderGeometry(.42, 1, 1, n, 4).translate(0, .5, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const y = P.getY(i); P.setX(i, P.getX(i) + bend * y * y); P.setZ(i, P.getZ(i) + bend * .4 * Math.sin(y * 3)); } g.computeVertexNormals(); return g; };
// seven fronds in a circle, each with little leaves on both sides. About one high
function fernG() {
  const V = [], tri = (a, b, c) => V.push(...a, ...b, ...c), M = lo() ? 6 : 9; for (let k = 0; k < 7; k++) { const a = k / 7 * TAU + (k % 2) * .25, c = Math.cos(a), s = Math.sin(a), h = .8 + .3 * ((k * 37 % 10) / 10), at = u => [u * .75, h * Math.sin(u * 2.1) * .92], p = (u, w, d = 0) => { const [r, y] = at(u); return [c * r - s * w, y + d, s * r + c * w]; };
    for (let i = 0; i < M; i++) { const u = .12 + i / M * .88, u1 = u + .8 / M, l = .24 * Math.sin(Math.min(1, u * 1.15 + .12) * PI * .82) + .02; for (const e of [-1, 1]) tri(p(u, 0), p(u1, 0), p(u + 1.5 / M, e * l, -.05)); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.computeVertexNormals(); return g;
}// a trunk of height 1 and radius 1 with ridges, and wider at the foot
function trunkG(n, foot, seed) {
  const R = lo() ? 12 : 26, H = lo() ? 7 : 14, g = new THREE.CylinderGeometry(1, 1, 1, R, H).translate(0, .5, 0), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(x, z), f = foot * Math.pow(Math.max(0, 1 - y * 5), 2) + .16 * Math.pow(Math.max(0, y * 5 - 4), 2), k = 1 + f * (1 + .5 * Math.sin(a * n + seed)) + .07 * Math.sin(a * 9 + seed + y * 1.5) + .05 * Math.sin(a * 17 - y * 3 + seed) + .06 * (noise3(Math.sin(a) * 2 + seed, y * 3, Math.cos(a) * 2) - .5); P.setX(i, x * k); P.setZ(i, z * k); } g.computeVertexNormals(); return g;
}
// Some of the trunks have opal inside: they are bluish, and whoever breaks one gets the stone
function opalOut(m, q) { if (m.quiet || !m.o.onGem) return; const g = m.gemFor(.7, 'opalwood', 0, Math.random); toast('There was opal inside that trunk.', 'good', 2600); m.o.onGem(g); }
export function dress(m, SI, r) {
  const K = m.amber; if (!K) return; mats(); const L = lo(), A = MATS.astone, C = new Crowd(m, { a: [[trunkG(5, .8, 1), A]], b: [[trunkG(4, .6, 4), A]], g: [[trunkG(3, .1, 7), A]], l: [[limbG(L ? 6 : 9, .5), A]], f: [[fernG(), MATS.afern]] }, 30), white = new THREE.Color(1, 1, 1);
  const free = (p, g) => K.T.every(t => Math.hypot(t.p.x - p.x, t.p.z - p.z) > g + t.r || Math.abs(t.p.y - p.y) > 3), limb = (a, d, l, w, c, H) => C.add('l', a.clone(), Q1.setFromUnitVectors(UP, d).clone(), V3(w, l, w), c, H);
  // the ones that still stand, in every wide place and here and there along the ways
  for (let i = 0; i < 2600 && K.T.length < (L ? 80 : 150); i++) {
    const q = ground(m, r, { rooms: r() < .85, gap: .95, clear: .7, tries: 6 }); if (!q || near(m, q.p, .6) || q.p.distanceTo(m.start) < 5 || m.finds.near(q.p, 1.3)) continue; const big = r() < .2, R = big ? .38 + r() * .24 : .13 + r() * .17; if (!free(q.p, R + (big ? 1.2 : .75))) continue; const top = m.wall(V3(q.p.x, q.p.y + 1, q.p.z), UP, 12); if (!top) continue; const h = top.y - q.p.y; if (h < 1.6) continue;
    const p = q.p.clone().add(V3(0, -.35, 0)), v = .82 + r() * .36, opal = R > .2 && r() < .10, c = opal ? new THREE.Color(.70 * v, 1.25 * v, 2.1 * v) : new THREE.Color(v, v * (.95 + r() * .1), v * .95);
    const H = Hold.add(m, { k: 'stone', p: q.p.clone(), caps: [[q.p.clone(), top.clone(), R]], hold: [Hold.grip(m, q.p, DOWN)], hp: 3 + Math.round(R * 11), post: { p: q.p.clone(), r: R * 1.05, h }, ...(opal ? { col: [.3, .75, .9], loot: opalOut } : {}) }); C.add(r() < .5 ? 'a' : 'b', p, Q1.setFromAxisAngle(UP, r() * TAU).clone(), V3(R, h + 1.2, R), c, H); (m.posts ||= []).push(H.post); K.T.push({ p: q.p.clone(), r: R, h, H });
    // branches that broke off, all of them above your head
    for (let k = 0, n = h > 2.5 ? 1 + Math.floor(r() * 4) : 0; k < n; k++) { const a = r() * TAU, y = 2.0 + r() * Math.max(.1, h - 2.4), d = V3(Math.cos(a), .35 + r() * .8, Math.sin(a)).normalize(), o = V3(q.p.x + d.x * R * .6, q.p.y + y, q.p.z + d.z * R * .6); let l = .3 + r() * 1.1; while (l > .2 && m.d(o.x + d.x * l * 1.1, o.y + d.y * l * 1.1, o.z + d.z * l * 1.1) > -.05) l *= .75; if (l > .2) limb(o, d, l, clamp(R * (.22 + r() * .16), .025, .10), c, H); }
    // and roots that go into the floor
    for (let k = 0, n = L ? 2 : 3 + Math.floor(r() * 3), a0 = r() * TAU; k < n; k++) { const a = a0 + k / n * TAU + r() * .6, l = R * 1.6 + .25 + r() * .5, e = V3(q.p.x + Math.cos(a) * (R + l), 0, q.p.z + Math.sin(a) * (R + l)), y = m.floorY(e.x, q.p.y + .7, e.z); if (!Number.isFinite(y) || Math.abs(y - q.p.y) > .35) continue; const o = V3(q.p.x + Math.cos(a) * R * .7, q.p.y + .10 + R * .35, q.p.z + Math.sin(a) * R * .7); e.y = y - .10; const d = e.clone().sub(o), len = d.length(); limb(o, d.divideScalar(len), len, clamp(R * .30, .04, .13), c, H); }
  }
  // ferns, which have turned to stone as well
  for (let i = 0, k = 0; i < 900 && k < (L ? 60 : 170); i++) { const q = ground(m, r, { rooms: r() < .6, gap: .8, clear: .3, tries: 4 }); if (!q || near(m, q.p, .1) || !free(q.p, .1) || q.p.distanceTo(m.start) < 4) continue; k++; const h = .22 + r() * .30, v = .75 + r() * .5; C.add('f', q.p.clone().add(V3(0, -.03, 0)), Q1.setFromAxisAngle(UP, r() * TAU).clone(), V3(h * 1.1, h, h * 1.1), new THREE.Color(v, v, v * .92), Hold.add(m, { k: 'stone', tiny: 1, p: q.p.clone(), h, r: h * .5 })); }
  // and the ones that have fallen
  for (let i = 0, k = 0; i < 260 && k < (L ? 9 : 20); i++) {
    const q = ground(m, r, { gap: 1.1, clear: .8 }); if (!q || near(m, q.p, 1) || q.p.distanceTo(m.start) < 5 || !free(q.p, 1.5)) continue; const a = r() * TAU, l = 1.1 + r() * 1.7, R = .13 + r() * .16, d = V3(Math.cos(a), 0, Math.sin(a)), e = q.p.clone().addScaledVector(d, l), y = m.floorY(e.x, q.p.y + 1, e.z); if (!Number.isFinite(y) || Math.abs(y - q.p.y) > .35 || m.d(e.x, y + .6, e.z) > -.2 || near(m, e, .6)) continue; const A = q.p.clone().add(V3(0, R * .7, 0)), B = V3(e.x, y + R * .7, e.z), t = B.clone().sub(A); k++;
    const H = Hold.add(m, { k: 'stone', p: A.clone(), caps: [[A, B, R]], hold: [Hold.grip(m, A, DOWN), Hold.grip(m, B, DOWN)], need: .01, rest: 1, hp: 4 }); C.add('g', A, Q1.setFromUnitVectors(UP, t.clone().normalize()).clone(), V3(R, t.length(), R), white, H);
  }
  C.done(); if (K.b) block(m, K.b);
}

// ---------- a block of amber ----------
// Three things make it: the far side, seen from within and warm, then what is inside, and then the near side, which is nearly clear and shines
const farM = () => { if (MATS.ambfar) return MATS.ambfar; const a = new THREE.MeshStandardMaterial({ color: new THREE.Color(.27, .085, .0075), roughness: .8, metalness: 0, envMapIntensity: .3, side: THREE.BackSide }); a.userData.tint = 1; glow(a, 'float cl=nn(vNl*4.)*.6+nn(vNl*9.+2.)*.4,sw=smoothstep(.07,.0,abs(nn(vNl*3.1+3.)-.5));diffuseColor.rgb*=.45+1.1*cl;diffuseColor.rgb+=vec3(.07,.028,.003)*sw;totalEmissiveRadiance+=vec3(.030,.0085,.0006)*(.4+cl);', 'ambfar'); return MATS.ambfar = a; };
const nearM = () => { if (MATS.ambnear) return MATS.ambnear; const a = new THREE.MeshStandardMaterial({ color: new THREE.Color(.15, .052, .006), roughness: .10, metalness: 0, envMapIntensity: 2.6, transparent: true, opacity: .3, depthWrite: false }); a.userData.tint = 1; glow(a, 'float cl=nn(vNl*6.),sw=smoothstep(.05,.0,abs(nn(vNl*2.6+8.)-.5)),fr=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);diffuseColor.a=clamp(.10+.16*cl+.22*sw+.62*fr,0.,.95);diffuseColor.rgb*=.6+.7*cl;totalEmissiveRadiance+=vec3(.075,.026,.003)*fr;', 'ambnear'); return MATS.ambnear = a; };
// how far its surface is from the middle, along n
const surf = (R, s, n) => { const k = R * (.92 + .20 * noise3(n.x * 1.4 + s, n.y * 1.4, n.z * 1.4) + .05 * noise3(n.x * 4, n.y * 4 + s, n.z * 4)); return V3(n.x * k * 1.18, n.y * k * .86, n.z * k); };
function lump(R, s, n) { const g = new THREE.SphereGeometry(1, n * 2, n), P = g.attributes.position, N = g.attributes.normal, v = V3(), a = V3(), b = V3(), e = .02; for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i).normalize(); a.set(-v.z, 0, v.x); if (a.lengthSq() < 1e-6) a.set(1, 0, 0); a.normalize(); b.crossVectors(v, a); const p = surf(R, s, v), q = surf(R, s, v.clone().addScaledVector(a, e).normalize()).sub(p), w = surf(R, s, v.clone().addScaledVector(b, e).normalize()).sub(p); q.cross(w).normalize(); if (q.dot(v) < 0) q.negate(); P.setXYZ(i, p.x, p.y, p.z); N.setXYZ(i, q.x, q.y, q.z); } return g; }
const skin = (b, n) => surf(b.R, b.sd % 97, n).add(b.p);function block(m, b) {
  const s = b.sd % 97, G = b.g = new THREE.Group(); G.position.copy(b.p); const LG = lump(b.R, s, lo() ? 14 : 26), fa = new THREE.Mesh(LG, farM()), ne = new THREE.Mesh(LG, nearM()); ne.renderOrder = 3; G.add(fa, ne, b.inn = inside(b.k, b.R * .56)); b.inn.rotation.y = s; m.scene.add(G);
  const r = RNG(b.sd), gone = new Set(b.off), g = new THREE.DodecahedronGeometry(1, 0), I = new THREE.InstancedMesh(g, mat('rock', { vc: false, rep: [1, 1], color: 0x9a8a7a }), N + 22), M = new THREE.Matrix4(), CO = new THREE.Color(), Z = V3(0, 0, 1); I.frustumCulled = false; I.receiveShadow = true; m.scene.add(b.I = I);
  for (let i = 0; i < N; i++) { const y = 1 - 1.55 * (i + .5) / N, q = Math.sqrt(1 - y * y), a = i * 2.39996 + s, n = V3(Math.cos(a) * q, y, Math.sin(a) * q), p = skin(b, n), thin = r() < .42, z = b.R * (.36 + r() * .06), v = .75 + r() * .3, old = gone.has(i), w = r() * TAU;
    I.setColorAt(i, thin ? CO.setRGB(1.55 * v, .92 * v, .42 * v) : CO.setRGB(.62 * v, .60 * v, .60 * v)); I.setMatrixAt(i, old ? M.makeScale(0, 0, 0) : M.compose(p, Q1.setFromUnitVectors(Z, n).multiply(new THREE.Quaternion().setFromAxisAngle(Z, w)), V3(z, z, z * (thin ? .16 : .48))));
    const e = { i, n, p, thin }; b.L.push(e); e.H = Hold.add(m, { k: 'stone', p: p.clone(), caps: [[p.clone(), p.clone().addScaledVector(n, thin ? .02 : .08), z * .72]], hold: [V3(b.p.x, b.y - .35, b.p.z)], hp: thin ? .5 : 1.5, parts: old ? [] : [{ I, i }], col: thin ? [.8, .4, .1] : null }); e.H.short = 1; if (old) e.H.gone = 1; e.H.hit1 = ch => plate(m, b, e, ch); }
  /* the bed it lies in: broken rock round it and under it, on whatever slope there is */
  for (let i = 0; i < 22; i++) { const u = i < 8, a = i / (u ? 8 : 14) * TAU + r() * .35, q = b.R * (u ? .48 : .92 + r() * .30), x = b.p.x + Math.cos(a) * q * 1.12, z = b.p.z + Math.sin(a) * q, y = m.floorY(x, b.y + .7, z), k = b.R * (u ? .46 : .24 + r() * .16), v = .42 + r() * .22; I.setColorAt(N + i, CO.setRGB(v, v * .93, v * .86)); I.setMatrixAt(N + i, Number.isFinite(y) && Math.abs(y - b.y) < .5 ? M.compose(V3(x, y + k * .16, z), Q1.setFromAxisAngle(V3(r() - .5, 1, r() - .5).normalize(), r() * TAU), V3(k, k * (u ? .85 : .5 + r() * .2), k)) : M.makeScale(0, 0, 0)); }
  I.instanceMatrix.needsUpdate = true; for (let i = 0; i < b.cr; i++) crack(b, r);
  (m.posts ||= []).push(b.post = { p: V3(b.p.x, b.y, b.p.z), r: b.R * 1.2, h: b.R * 1.6 });
  (m.fix ||= []).push({ p: b.p, rad: 2.2, any: () => !b.out && !left(b), say: () => b.out ? '' : left(b) ? b.now >= ENOUGH ? 'That\u2019s enough for this trip' : `${left(b)} pieces of rock are still on it` : 'Lift out the amber', act: () => lift(m, b) });
}
const left = b => b.L.filter(e => !e.H.gone && !e.H.drop).length;
// Dark shapes, seen through half a metre of amber: only the outline counts
function inside(k, R) {
  const G = new THREE.Group(), M = MATS.amdark ||= new THREE.MeshStandardMaterial({ color: 0x050201, roughness: .95, envMapIntensity: .2, side: THREE.DoubleSide }), add = (g, x = 0, y = 0, z = 0, o = {}) => { const q = new THREE.Mesh(g, M); q.position.set(x, y, z); if (o.r) q.rotation.set(...o.r); if (o.s) q.scale.set(...o.s); G.add(q); return q; }, tube = (P, w, W) => { const cu = new THREE.CatmullRomCurve3(P.map(p => V3(...p))), g = new THREE.TubeGeometry(cu, 24, 1, 7), A = g.attributes.position, c = V3(), v = V3(); /* W: how thick it is along its length, or simply thinner towards the end */ for (let i = 0; i < A.count; i++) { const u = Math.floor(i / 8) / 24, q = W ? W(u) : w * (1 - .45 * u); cu.getPointAt(u, c); v.fromBufferAttribute(A, i).sub(c).multiplyScalar(q).add(c); A.setXYZ(i, v.x, v.y, v.z); } g.computeVertexNormals(); return add(g); }, leaf = (l, w) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.bezierCurveTo(w, l * .3, w * .8, l * .8, 0, l); s.bezierCurveTo(-w * .8, l * .8, -w, l * .3, 0, 0); return new THREE.ShapeGeometry(s, 12); };
  if (k === 'fly') { tube([[0, -.75, 0], [0, -.2, .05], [0, .25, 0]], .045); add(new THREE.SphereGeometry(.12, 14, 10), 0, .34); add(new THREE.SphereGeometry(.10, 14, 10), 0, .52); for (const s of [-1, 1]) for (const [a, l] of [[1.25, .85], [1.75, .75]]) add(leaf(l, .13), 0, .34, 0, { r: [0, s * .25, -s * a] }); }
  else if (k === 'lizard') { tube([[-.10, .62, 0], [.04, .32, .05], [-.05, 0, 0], [.04, -.36, .05], [.34, -.62, 0], [.66, -.52, 0], [.72, -.26, 0]], 0, u => u < .14 ? .062 + .15 * u : u < .42 ? .083 + .030 * Math.sin((u - .14) / .28 * PI) : .083 * Math.pow(Math.max(0, 1 - (u - .42) / .58), .8) + .004); add(new THREE.SphereGeometry(.105, 16, 12), -.13, .72, 0, { s: [.92, 1.45, .7], r: [0, 0, .25] }); for (const [x, y, s] of [[.03, .35, -1], [.03, .35, 1], [0, -.1, -1], [0, -.1, 1]]) { tube([[x, y, 0], [x + s * .22, y + (y > .2 ? -.04 : .06), .04], [x + s * .30, y + (y > .2 ? .16 : -.16), 0]], .034); for (const q of [-.10, 0, .10]) tube([[x + s * .30, y + (y > .2 ? .16 : -.16), 0], [x + s * (.33 + Math.abs(q) * .2) + q * .6, y + (y > .2 ? .26 : -.26) - Math.abs(q) * .3, 0]], .013); } }
  else if (k === 'feather') { tube([[-.1, -.85, 0], [0, -.2, .06], [.12, .8, 0]], .018); for (let i = 0; i < 44; i++) { const t = i / 43, y = -.45 + t * 1.2, l = .30 * Math.sin(Math.min(1, t * 1.25 + .12) * PI * .8), x = -.05 + t * .17; for (const s of [-1, 1]) tube([[x, y, .03], [x + s * l * .6, y + .12, .02], [x + s * l, y + .27, 0]], .009); } }
  else if (k === 'flower') { tube([[.1, -.85, 0], [-.05, -.4, .05], [0, .1, 0]], .022); for (let i = 0; i < 7; i++) add(leaf(.5, .14), 0, .12, 0, { r: [.35, 0, i / 7 * TAU] }); add(new THREE.SphereGeometry(.10, 12, 9), 0, .12, .04); add(leaf(.4, .11), -.03, -.45, .03, { r: [0, .4, 1.1] }); }
  else if (k === 'spider') { add(new THREE.SphereGeometry(.22, 16, 12), 0, -.14, 0, { s: [1, 1.15, .8] }); add(new THREE.SphereGeometry(.13, 14, 10), 0, .14); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) { const a = -.65 + i * .45, c = Math.cos(a), n = Math.sin(a); tube([[s * .08, .13, 0], [s * .42 * c, .16 + .42 * n, .20], [s * .72 * c, .12 + .80 * n, 0]], .018); } }
  else if (k === 'acorn') { add(new THREE.SphereGeometry(.30, 18, 14), 0, -.12, 0, { s: [1, 1.3, 1] }); add(new THREE.SphereGeometry(.36, 18, 10, 0, TAU, 0, PI / 2), 0, .08, 0, { s: [1, .75, 1] }); tube([[0, .3, 0], [.05, .5, 0], [.16, .62, 0]], .03); }
  else if (k === 'fish') { add(new THREE.SphereGeometry(.30, 20, 14), -.08, 0, 0, { s: [1.75, .78, .4] }); add(leaf(.42, .16), .40, 0, 0, { r: [0, 0, -.95] }); add(leaf(.42, .16), .40, 0, 0, { r: [0, 0, -2.2] }); add(leaf(.3, .12), -.05, .18, 0, { r: [0, 0, -.7] }); }
  else { add(leaf(1.4, .42), 0, -.75, -.05); tube([[0, -.9, -.04], [0, .5, -.04]], .016); add(new THREE.SphereGeometry(.17, 16, 12), .05, -.05, .08, { s: [1, 1.4, .6] }); add(new THREE.SphereGeometry(.09, 12, 9), .05, .24, .08); for (const s of [-1, 1]) for (const y of [-.2, -.03, .12]) tube([[.05, y, .08], [.05 + s * .24, y + .04, .12], [.05 + s * .30, y - .10, .05]], .014); }
  G.scale.setScalar(R); return G;
}
// a white crack that runs into it
function crack(b, r = Math.random) { const L = [], d = V3(r() - .5, r() * .8, r() - .5).normalize(), p = skin(b, d).sub(b.p); for (let i = 0; i < 7; i++) L.push(p.clone().multiplyScalar(1 - i * .11).add(V3(r() - .5, r() - .5, r() - .5).multiplyScalar(.07 * (i > 0)))); const q = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(L), 14, .0032, 4), MATS.amcrack ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(.95, .62, .28), transparent: true, opacity: .7 })); b.g.add(q); }

// ---------- working on it ----------
const keep = b => { b.off = b.L.filter(e => e.H.gone || e.H.drop).map(e => e.i); st().am = { k: b.k, sd: b.sd, off: b.off, cr: b.cr }; b.mine = 1; };
const PART = 1 / 8; export const worth = b => Math.round(24000 * Math.max(.3, 1 - PART * (b.cr || 0)) / 100) * 100;
const hurt = (b, why) => { if (b.cr < 6) { b.cr++; crack(b); } sfx('crack'); toast(why, 'bad', 5000); };
// a blow on one of the pieces. ch: with the chisel
function plate(m, b, e, ch) {
  if (!e.H.gone && !e.H.drop) return; const n = left(b); b.now++;
  if (e.thin && !ch) hurt(b, 'The pick went right through that thin piece and into the amber. Take the chisel for the thin ones.'); else if (b.now > ENOUGH) hurt(b, 'You can hear it crack. It has had enough air for one trip.');
  else if (b.now === ENOUGH && n) { sfx('done'); toast('The amber is sweating. It hasn\u2019t seen any air for a very long time, and this is as much as it can take at once. It will be here on your next trip, just the way you leave it.', 'good', 9000); }
  else if (!b.told) { b.told = 1; if (!S.seen.amber1) { S.seen.amber1 = 1; toast(`There\u2019s something inside it! Take the thick grey pieces off with the pick, and the thin brown ones with the ${input.touch ? 'chisel button' : 'chisel'}.`, '', 9000); } }
  keep(b); if (!n) { sfx('quest'); toast(`That was the last piece. ${IN[b.k]}, and nobody has seen it for a very long time.`, 'good', 6000); }
}
// A blow that goes past all of the pieces and into the amber itself. True if it did, and then it does nothing else
export function bare(m, o, d, max, ch) {
  const b = B(m); if (!b) return false; const v = b.p.clone().sub(o), t = v.dot(d); if (t < 0 || t - b.R > max || v.lengthSq() - t * t > (b.R * .86) ** 2) return false;
  if (ch || !left(b)) { sfx('tick'); return true; } hurt(b, 'That went straight into the amber. Only hit the rock on it.'); keep(b); return true;
}
let onLift = null; export const bind = f => { onLift = f; };
function lift(m, b) {
  if (left(b)) return toast(b.now >= ENOUGH ? 'Leave it for this trip, or it will crack. You can go on with it on your next one.' : 'There is still rock on it. The thick pieces come off with the pick, and the thin ones with the chisel.', '', 5000);
  b.out = 1; m.scene.remove(b.g); m.scene.remove(b.I); m.posts = m.posts.filter(q => q !== b.post); delete st().am; sfx('gem'); const first = !brought()[b.k]; brought()[b.k] = (brought()[b.k] || 0) + 1; st().an = (st().an || 0) + 1; st().al = b.k; onLift?.(m, { k: b.k, cr: b.cr, first, worth: worth(b), sd: b.sd });
}
export function marks(m, put) { const b = B(m); if (b && (b.mine || b.p.distanceTo(m.camera.position) < 14)) put(b.p, `${b.mine ? 'Your amber' : 'Something yellow'}, ${Math.round(b.p.distanceTo(m.camera.position))} m`, 1); }
// Bits of rock don't roll through it
export function tick(m) { const b = B(m); if (!b || !m.rkL) return; for (const k of m.rkL) { if (!k.p) continue; const x = (k.p.x - b.p.x) / 1.18, y = (k.p.y - b.p.y) / .86, z = k.p.z - b.p.z, l = Math.hypot(x, y, z), R = b.R * 1.04; if (l < R && l > .01) { const q = R / l; k.p.set(b.p.x + x * q * 1.18, b.p.y + y * q * .86, b.p.z + z * q); if (k.v) { const d = (k.v.x * x + k.v.y * y + k.v.z * z) / l; if (d < 0) { k.v.x -= 1.3 * d * x / l; k.v.y -= 1.3 * d * y / l; k.v.z -= 1.3 * d * z / l; } } } } }
