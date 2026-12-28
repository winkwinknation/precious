// The Cliff Pines: the part of the forest that ends at the sea. The land drops 20 metres, the wind comes in gusts and turns, and a trunk that goes over the edge is fished out by a boat.
// site() is the map (see wilds.js), Live is everything that moves.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, uTime } from './core.js';
import { Builder } from './world.js';
import { light, noise } from './tex.js';
import { sea, Afar } from './sea.js';
import { boat } from './marks.js';
import { rod, W2, rope } from './room.js';
import { boulder } from './forestfit.js';
import { sfx, loop } from './audio.js';
import { toast, fade } from './ui.js';
import { Person, CAST } from './people.js';

export const SEA = -20, DEEP = 28, LW = 5.6, LH = 4.8; // the height of the water, how far down the rock goes, how far a ledge sticks out and half of how long it is
const ang = a => Math.atan2(Math.sin(a), Math.cos(a));
// The shape of the cliff seen from the side: [how far out, how far down]
const PROF = [[0, 0], [.10, .10], [.24, .5], [.42, 1.6], [.64, 3.4], [.88, 6], [1.15, 9], [1.6, 13], [2.2, 17], [3.0, 20.5], [4.4, 24], [6.5, DEEP]];
const table = (a, b) => v => { for (let i = 1; i < PROF.length; i++) if (v < PROF[i][a]) { const p = PROF[i - 1], q = PROF[i]; return lerp(p[b], q[b], clamp((v - p[a]) / (q[a] - p[a]))); } return PROF[PROF.length - 1][b]; };
const downAt = table(0, 1), outAt = table(1, 0);

// ---------- the map ----------
export function site(reg, seed, trait) {
  const r = RNG(seed * 61 + 23), side = r() < .5 ? -1 : 1, sd = r() * 90, turn = r() < .5 ? -1 : 1;
  // where the edge is, for every z. Beyond the forest the coast comes forward on one side and goes back on the other
  const cx = z => side * (38 + 7 * noise3(z * .021 + sd, 1.3, 4) + 2.6 * noise3(z * .075 + sd, 7, 2) + 36 * smooth(100, 260, z * turn) - 24 * smooth(100, 240, -z * turn)), d = (x, z) => side * (cx(z) - x); // d: how far inland
  const led = []; { let z = 42 - r() * 8; const n = trait === 'glade' ? 3 : r() < .55 ? 3 : 2; for (let i = 0; i < n; i++) { led.push({ i, z, dep: 6 + r() * 1.7 }); z -= 28 + r() * 7; } }
  const mark = { z: clamp(led[led.length - 1].z - 24 - r() * 6, -62, 20) }; // the fire basket
  const Q = [0, 0], at = z => { let k = 0, w = 0, y = 0; for (const l of led) { const e = Math.abs(z - l.z), g = 1 / (1 + e * e); k = Math.max(k, smooth(LH + 1.8, LH - .4, e)); w += g; y += g * l.dep; } Q[0] = k; Q[1] = y / w; return Q; };
  const drop = (o, z) => { const [k, dep] = at(z), o0 = outAt(dep), W = LW * k; return o <= o0 ? downAt(o) : o <= o0 + W ? dep : downAt(o - W); };
  const X = {
    side, cx, d, led, mark, at, raw: null,
    nodes(N) { for (const l of led) N.push(l.n = { x: cx(l.z) - side * 7, z: l.z, r: 4.6, own: 1, led: l }); N.push(mark.n = { x: cx(mark.z) - side * 7.5, z: mark.z, r: 4.6, own: 1, mark: 1 }); },
    ok: (x, z, m = 11) => d(x, z) > m, path(x, z) { const e = d(x, z); return e < 4.8 ? [cx(z) - side * 4.8, z] : [x, z]; }, bank: (x, z) => smooth(5, 30, d(x, z)),
    ground(x, z, raw) { X.raw = raw; const o = -d(x, z); return o <= 0 ? raw(x, z) : raw(cx(z), z) - drop(o, z); }, rim: z => X.raw(cx(z), z), mesh: (x, z) => d(x, z) < 3.2 ? SEA - 26 : X.raw(x, z),
    look(A, x, z, y) { const e = d(x, z); if (e < 1.1) { const o = -e, [k, dep] = at(z), o0 = outAt(dep), shelf = o > o0 + .3 && o < o0 + LW * k - .3 && k > .5; if (shelf) { A[1] = .3 * (.5 + .5 * noise3(x * .5, 3, z * .5)); A[2] = smooth(.25, .7, noise3(x * .4, 8, z * .4)) * .8; A[0] = 0; } else if (e < .5) A[2] = Math.max(A[2], smooth(.55, .05, e)); A[3] = Math.max(A[3], smooth(SEA + 3.2, SEA + .4, y)); } return A; },
    clear: (x, z) => { const e = d(x, z); return e > 6.8 || e > 1.9 && !led.some(l => Math.abs(z - l.z) < 9); }, wish: t => d(t.x, t.z) < 6 ? .15 : 1, blocked: (x, z) => d(x, z) < 1.4,
    // the crown points inland, and so does the trunk
    stand(t) { if (t.k === 'seapine' || t.k === 'heathpine') t.a = (side > 0 ? PI : 0) + (r() - .5) * 1.1 + (t.led ? PI : 0); return t; },
    lean(T, h) { if (T.led || T.rim) return { a: side * PI / 2 + (h(42) - .5) * .7, k: .42 + .3 * h(41) }; const e = d(T.x, T.z); return e < 34 ? { a: -side * PI / 2 + (h(42) - .5) * 1.3, k: lerp(.55, .2, clamp(e / 34)) * (.6 + .8 * h(41)) } : null; },
    // one or two on every ledge, and nobody else can get at them
    trees(o) { const out = [], q = RNG(seed * 17 + 3); for (const l of led) { const n = q() < .5 ? 2 : 1, o0 = outAt(l.dep); for (let j = 0; j < n; j++) { const z = l.z + (n > 1 ? (j ? 2.5 : -2.3) : (q() - .5) * 2.4) + (q() - .5) * .5, x = cx(z) + side * (o0 + 2.5 + (q() - .5) * .5), id = 9000 + l.i * 4 + j, t = { id, k: 'seapine', x, z, s: .74 + q() * .2, a: 0, led: l }, g = o.gone?.[id]; if (g) { if (g.s <= .5) continue; t.s *= g.s; t.young = g.s; } out.push(t); } }
      for (let i = 0, n = 0; i < 60 && n < 5; i++) { const z = -64 + q() * 118, e = 2.3 + q() * 1.5, x = cx(z) - side * e, id = 9100 + n, s = .80 + q() * .28; if (led.some(l => Math.abs(z - l.z) < 10) || Math.abs(z - mark.z) < 6 || Math.hypot(x, z) > 76 || out.some(t => Math.hypot(t.x - x, t.z - z) < 7)) continue; n++; const t = { id, k: 'seapine', x, z, s, a: 0, rim: 1 }, g = o.gone?.[id]; if (g) { if (g.s <= .5) continue; t.s *= g.s; t.young = g.s; } out.push(t); }
      return out; },
    dens(x, z) { const o = -d(x, z); if (o < -.25) return 1; const [k, dep] = at(z), o0 = outAt(dep); return k > .96 && o > o0 + .5 && o < o0 + LW - .5 ? .7 : 0; },
    fine: (x, z) => d(x, z) < 6.4, out: () => side * PI / 2, // fine: the ground is drawn exactly as high as H says
    // Is there an edge on the way down? The heavy half of the trunk has to be over it. wall: a tree on a ledge falls against the rock
    over(T, dx, dz, L) { const y0 = T.y; for (let s = .5; s < L * .68; s += .4) { const x = T.x + dx * s, z = T.z + dz * s; if (d(x, z) > .3) { if (T.led && s < L * .6) return { k: 'wall', s }; continue; } const y = X.ground(x, z, X.raw); if (T.led && y > y0 + 2.5 || !T.led && at(z)[0] > .1) return { k: 'wall', s }; if (y < y0 - 4.5) return { k: 'sea', s }; } return T.led ? { k: 'wall', s: 2 } : null; },
    build(b, me) { build(b, me, X); },
  };
  return X;
}

// ---------- what stands there ----------
const OLD = [.62, .56, .50];
function build(b, me, X) {
  const { side, cx, led, mark } = X, H = (x, z) => me.def.H(x, z);
  // a post with an iron ring for every ledge, and the rope that goes over the edge
  for (const l of led) {
    const z = l.z + 2.9 * (l.i % 2 ? 1 : -1), P = (o, y) => [cx(z) + side * o, y, z], x = cx(z) - side * 1.5, y = H(x, z), Y = X.rim(z), fl = Y - l.dep; l.post = V3(x, y, z); l.foot = V3(cx(z) + side * (outAt(l.dep) + 1.25), 0, z); l.foot.y = H(l.foot.x, z);
    W2(b, 'oak', .20, 1.15, .20, x, y + .40, z, { c: OLD, r: .03, rz: side * .10 }); for (const q of [-1, 1]) boulder(b, x + q * .16, y + .04, z + q * .22, .26, { s: [1, .7, 1], moss: .3, seed: l.i + q }); b.solid(x, z, .26, .26, { y0: y - 1, y1: y + 1 }); b.geo('iron', new THREE.TorusGeometry(.075, .014, 7, 22), x + side * .10, y + .70, z, { ry: PI / 2 });
    rod(b, 'soft', [[x + side * .11, y + .64, z], P(-.55, Y + .16), P(.02, Y + .045), P(.42, Y - .55), P(.98, Y - 2.4), P(1.16, Y - l.dep * .7), [l.foot.x - side * .06, fl + .5, z], [l.foot.x + side * .1, fl + .03, z + .12]], .021, { n: 40, k: 7, c: [.74, .60, .40] }); rope(b, l.foot.x + side * .2, l.foot.y, z + .28, .19, 4, {});
    for (let i = 0; i < 5; i++) { const a = i * 1.9 + l.i, zz = l.z + (i - 2) * 1.9, k = .2 + .16 * (a % 1), xx = cx(zz) + side * (outAt(l.dep) + .35 + .12 * (i % 2)); if (Math.abs(zz - z) < .8) continue; boulder(b, xx, H(xx + side * .25, zz) + k * .3, zz, k, { s: [1.1, .8, 1], moss: .4, seed: a * 3 }); }
  }
  // the fire basket for the ships, on a heap of stones
  { const x = mark.x = mark.n.x + side * 3.1, z = mark.z, y = mark.y = H(x, z); for (let j = 0; j < 4; j++) for (let i = 0, n = 9 - j * 2; i < n; i++) { const a = i / n * TAU + j, R = .86 - j * .19; boulder(b, x + Math.cos(a) * R, y + .12 + j * .27, z + Math.sin(a) * R, .27, { s: [1.25, .72, 1.05], moss: .2 + .2 * (i % 2), seed: i * 3.3 + j }); } boulder(b, x, y + .7, z, .5, { s: [1.1, 1, 1.1], moss: .2, seed: 5 }); b.solid(x, z, 1.7, 1.7, { y0: y - 1, y1: y + 2.4 });
    rod(b, 'iron', [[x, y + .9, z], [x, y + 1.55, z]], .045, { c: [.5, .46, .44] }); for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; rod(b, 'iron', [[x + Math.cos(a) * .10, y + 1.50, z + Math.sin(a) * .10], [x + Math.cos(a) * .27, y + 1.68, z + Math.sin(a) * .27], [x + Math.cos(a) * .36, y + 2.05, z + Math.sin(a) * .36], [x + Math.cos(a) * .40, y + 2.32, z + Math.sin(a) * .40]], .013, { n: 9, k: 5, c: [.5, .46, .44] }); } for (const [h, R] of [[1.80, .315], [2.08, .37], [2.31, .405]]) b.geo('iron', new THREE.TorusGeometry(R, .014, 6, 34).rotateX(PI / 2), x, y + h, z, { c: [.5, .46, .44] });
    for (let i = 0; i < 7; i++) { const a = i * 2.4, R = .07 + .1 * (i % 3); rod(b, 'char_', [[x + Math.cos(a) * R - .2 * Math.sin(a), y + 1.68 + i * .055, z + Math.sin(a) * R + .2 * Math.cos(a)], [x + Math.cos(a) * R + .2 * Math.sin(a), y + 1.72 + i * .06, z + Math.sin(a) * R - .2 * Math.cos(a)]], .035, { n: 1, k: 7 }); } }
}
// The cliff itself, finer than the rest of the ground, and rocks that stand out in the water
function face(F, X) {
  const lo = light(), { side, cx, at, raw } = X, zs = []; for (let z = 0, st = lo ? 1.5 : .85; z < 430; z += z < 102 ? st : st * (1 + (z - 102) * .06)) { zs.push(z); if (z) zs.unshift(-z); }
  const inl = [-6, -4.6, -3.4, -2.4, -1.5, -.85, -.4, -.14, 0], nu = lo ? 6 : 11, ns = lo ? 5 : 9, nl = lo ? 9 : 17, C = inl.length + nu + ns + nl, P = [], A = [], I = [], sd = cx(3) * 1.7, tmp = [0, 0, 0, 0];
  for (let k = 0; k < zs.length; k++) {
    const z = zs[k], x0 = cx(z), Y = raw(x0, z), [kk, dep] = at(z), o0 = outAt(dep), W = LW * kk, wide = 1 + 9 * smooth(98, 135, Math.abs(z)), put = (o, y, rock, wet) => { P.push(x0 + side * o, y, z); A.push(0, 0, rock, wet); };
    inl.forEach((o, i) => { const O = o * wide, x = x0 + side * O, y = raw(x, z); P.push(x, y + (i === 0 ? -.16 : .025), z); const a = F.def.P(x, z, y); A.push(...a); });
    // rock: broad ribs and gullies, small lumps, and layers that stick out a little
    const rough = (dn, k1) => { const n = .95 * noise3(z * .16 + sd, dn * .12, 3) + .42 * noise3(z * .55, dn * .42, 9) + .16 * noise3(z * 1.6, dn * 1.3, 5), l = dn * .42 + .5 * noise3(z * .09, 2, dn * .1), s = Math.abs(l % 1 - .5) * 2; return (n + .26 * smooth(.35, .75, s)) * k1; }, wetAt = y => smooth(SEA + 3.0, SEA + .5, y);
    for (let i = 1; i <= nu; i++) { const dn = dep * Math.pow(i / nu, 1.25), q = rough(dn, smooth(.1, 2.2, dn)); put(outAt(dn) + lerp(q, -Math.abs(q) * .45, kk), Y - dn, 1, 0); }
    for (let i = 1; i <= ns; i++) { const o = o0 + W * i / ns, x = x0 + side * o; F.def.P(x, z, Y - dep).forEach((v, j) => { tmp[j] = v; }); const e = i / ns; P.push(x, Y - dep + (i === ns ? -.05 : 0) + .03 * noise3(x, 1, z) * kk, z); A.push(kk > .5 ? tmp[0] : 0, kk > .5 ? tmp[1] : 0, kk > .5 && e < .93 ? tmp[2] : 1, 0); }
    for (let i = 1; i <= nl; i++) { const dn = lerp(dep, DEEP, Math.pow(i / nl, 1.08)), y = Y - dn, q = rough(dn, lerp(1, smooth(0, 2.4, dn - dep), kk)); put(outAt(dn) + W + q * (1 + .5 * smooth(12, 22, dn)), Math.min(y, Y - dep - .02), 1, wetAt(y)); }
    if (k) for (let j = 0; j < C - 1; j++) { const a = (k - 1) * C + j, b = k * C + j; side > 0 ? I.push(a, b, a + 1, a + 1, b, b + 1) : I.push(a, a + 1, b, a + 1, b + 1, b); }
  }
  // stacks
  const r = RNG(Math.floor(sd * 1000) + 5), S = X.stacks = []; for (let i = 0, n = lo ? 4 : 7; i < n; i++) { const z = -96 + 192 * (i + r() * .8) / n, big = i % 3 === 1, R = big ? 3.4 + r() * 1.6 : 1.1 + r() * 1.5, h = big ? 11 + r() * 8 : 1 + r() * 4.5, x = cx(z) + side * (12 + R + r() * 20 + (big ? 6 : 0)); if (S.some(q => Math.hypot(q.x - x, q.z - z) < q.R + R + 4)) continue; S.push({ x, z, R: R * 1.5 }); rock(P, A, I, x, z, R, h, i * 7.3 + sd, lo); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aP', new THREE.Float32BufferAttribute(A, 4)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, F.landM.material); m.receiveShadow = m.castShadow = true; m.frustumCulled = false; F.scene.add(m); return m;
}
function rock(P, A, I, x, z, R, h, sd, lo) {
  const nu = lo ? 16 : 30, nv = lo ? 12 : 24, b = P.length / 3, y0 = SEA - 4, H = h + 4; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const v = j / nv, a = i / nu * TAU, X = Math.cos(a), Z = Math.sin(a), wall = Math.min(1, v / .8), cap = clamp((v - .8) / .2), y = y0 + H * (wall * (1 - .05 * 0) + 0) + cap * .5 * Math.sin(cap * PI * .5), n = .34 * noise3(X * 1.1 + sd, wall * H * .10, Z * 1.1) + .14 * noise3(X * 2.9 + sd, wall * H * .35, Z * 2.9) + .05 * noise3(X * 7, wall * H, Z * 7 + sd), t = wall * H * .42 + .4 * noise3(X, 2, Z), s = .07 * smooth(.35, .75, Math.abs(t % 1 - .5) * 2), q = R * (1.32 - .5 * wall + .12 * Math.sin(wall * 5) + n + s) * Math.sqrt(1 - cap * cap * .9999); P.push(x + X * q, y + cap * .3 * noise3(X * q * .7 + sd, 1, Z * q * .7), z + Z * q); A.push(0, .2, h > 8 ? 1 - .95 * smooth(.35, .6, cap) : 1, smooth(SEA + 2.6, SEA + .4, y)); if (i < nu && j < nv) { const k = b + j * (nu + 1) + i; I.push(k, k + nu + 1, k + 1, k + 1, k + nu + 1, k + nu + 2); } }
}
// White water at the foot of the rock, where the waves run up and fall back
function surf(X) {
  const lo = light(), { side, cx, at } = X, P = [], U = [], I = [], W = 5, st = lo ? 2.4 : 1.3; let k = 0; const row = (x, z, nx, nz) => { for (let j = 0; j <= W; j++) { const o = -1.6 + j / W * 6.4; P.push(x + nx * o, SEA + .07, z + nz * o); U.push(j / W, k); } if (k) for (let j = 0; j < W; j++) { const a = (k - 1) * (W + 1) + j, b = a + W + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } k++; };
  for (let z = -230; z <= 230; z += st) { const [kk, dep] = at(z), Y = X.rim(z), o = outAt(Y - SEA) + LW * kk; void dep; row(cx(z) + side * o, z, side, 0); }
  const n0 = k; void n0; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
  const m = new THREE.MeshStandardMaterial({ color: 0xdfe9ea, roughness: .9, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -2 }); m.onBeforeCompile = s => { s.uniforms.uT = uTime; s.uniforms.uN = { value: noise() }; s.vertexShader = 'varying vec2 vQ;varying vec3 vW;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=uv;vW=position;'); s.fragmentShader = 'uniform sampler2D uN;uniform float uT;varying vec2 vQ;varying vec3 vW;\n' + s.fragmentShader.replace('#include <map_fragment>', '{vec2 q=vW.xz;float a=texture2D(uN,q*.10+vec2(0.,uT*.02)).b,b=texture2D(uN,q*.37-vec2(uT*.03,0.)).g,c=texture2D(uN,q*.021+uT*.004).r,w=.5+.5*sin(uT*.75+c*11.);float reach=mix(.30,.95,w);float e=1.-smoothstep(reach*.55,reach,vQ.x);float l=smoothstep(.40,.60,a*.55+b*.5+.10*w);float al=e*mix(l,1.,smoothstep(.42,.12,vQ.x)*.55);diffuseColor.a=al*.9;}'); }; m.customProgramCacheKey = () => 'surf'; const o = new THREE.Mesh(g, m); o.renderOrder = 3; o.receiveShadow = true; o.frustumCulled = false; return o;
}

// ---------- the wind ----------
// It pushes in from the sea, drops, comes back over the land, drops again. a: where it blows to, k: how hard, left: until it changes
class Gale {
  constructor(X) { this.in = -X.side * PI / 2; this.st = 0; this.left = 3 + Math.random() * 3; this.k = .4; this.a = this.in; this.go = .6; }
  update(dt, sky) {
    if ((this.left -= dt) < 0) { this.st = (this.st + 1) % 4; const f = { clear: .60, wind: 1, rain: .75, fog: .34 }[sky] ?? .6; this.left = [5 + Math.random() * 2.4, 2 + Math.random(), 3.8 + Math.random() * 1.6, 2 + Math.random()][this.st]; this.go = this.st % 2 ? .03 : f * (this.st ? .85 : 1); this.want = this.st === 2 ? this.in + PI : this.in; }
    this.k = damp(this.k, this.go, 1.9, dt); if (this.k < .12 && this.want !== undefined) this.a = this.want; this.ver = Math.round(this.k * 14) + (this.a === this.in ? 'i' : 'o');
  }
  say(secs) { return (this.k < .16 ? 'The wind has dropped' : this.a === this.in ? 'Wind from the sea' : 'Wind from the land') + (secs ? `, ${Math.max(1, Math.ceil(this.left))} s` : ''); }
}

// ---------- everything that moves ----------
Object.assign(CAST, { oarsman: { hs: 'crop', fx: { 'head-square': .5, 'nose-volume-incr': .4, 'cheek-bones-incr': .5 }, smile: .1, n: 'The boatman', role: 'Fishes trunks out of the sea', skin: 2, hair: 0x5a4a3a, style: 'short', beard: 1, tash: 1, age: .6, w: 1.08, out: 'waist', c1: 0x2c4a5c, c2: 0x33302a, c3: 0xcfc6ae, hat: 'cap', hatC: 0x26303a, act: 'sit', h: 1.0, eye: 0x4a6a86, pitch: .84 } });
const A = V3(), B = V3();
export class Live {
  constructor(F, X) {
    this.F = F; this.X = X; this.t = 0; this.falls = []; this.kept = []; this.owe = 0; this.left = F.o.boat ?? 12; F.gale = new Gale(X); this.mesh = face(F, X);
    const city = F.city, wt = city.wt; const s = this.sea = sea(F.def.H, wt, city.su, { y: SEA, x0: X.side > 0 ? 0 : -300, z0: -150, w: 300 }); F.scene.add(s, this.surf = surf(X));
    const g = this.far = new THREE.Group(); g.rotation.y = X.side * PI / 2; g.position.set(X.side * -34, SEA + 3, 0); F.scene.add(g); this.afar = new Afar(g); this.boats(); this.wreck();
    for (const l of X.led) { const p = l.post, q = l.foot; F.spot('x:down', p.x, p.y + .75, p.z, 2.2, () => this.ride || this.out ? '' : 'Climb down the rope', l.i); F.spot('x:up', q.x - X.side * .3, q.y + 1.25, q.z, 2.2, () => this.ride || this.out ? '' : 'Climb up the rope', l.i); }
    const m = X.mark; F.spot('x:fire', m.x, m.y + 1.9, m.z, 3.2, () => m.lit ? '' : 'Light the fire basket, two logs', 0); this.lamp = F.lampL.find(q => Math.hypot(q.position.x - m.x, q.position.z - m.z) < 1); if (this.lamp) this.lamp.userData.k = 0;
  }
  // ---------- the boat ----------
  boats() {
    const F = this.F, X = this.X, b = new Builder(), g = this.boat = new THREE.Group(), r = RNG(5); boat(b, 5.4, [.30, .46, .50], r, 0); b.build(g); g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } }); F.scene.add(g); const z = X.led[0].z - 15, x = X.cx(z) + X.side * 15; this.moor = V3(x, SEA - .1, z); this.pos = this.moor.clone(); this.yaw = 0; this.sp = 0; g.position.copy(this.pos); g.rotation.order = 'YXZ';
    this.oars = [-1, 1].map(q => { const o = new Builder(), h = new THREE.Group(); rod(o, 'oak', [[0, 0, -.55 * q], [0, 0, 1.75 * q]], .028, { n: 1, k: 7, c: [.76, .60, .42] }); W2(o, 'oak', .16, .022, .52, 0, 0, 1.95 * q, { c: [.76, .60, .42], r: .008 }); o.build(h); h.position.set(.15, .78, q * .86); g.add(h); h.traverse(e => { e.castShadow = true; }); return h; }); this.man = new Person(CAST.oarsman, g); this.man.act = 'sit'; this.man.place(-.32, -.03, 0, -PI / 2); this.man.update(.3);
  }
  // Down in the surf lie the ribs of a ship that nobody lit a fire for
  wreck() {
    const X = this.X, b = new Builder(), g = this.hull = new THREE.Group(), r = RNG(77), C = [.40, .36, .32], N = 11; for (let i = 0; i < N; i++) { const z = -6 + i * 1.15, e = Math.sin(clamp((i + .8) / N) * PI), w = .5 + 1.9 * Math.pow(e, .6); for (const s of [-1, 1]) { const top = (s > 0 ? .9 : 2.1) * (.55 + .6 * r()), P = [[0, -1.0, z], [s * w * .55, -.92, z], [s * w * .93, -.2, z + .03], [s * w * 1.02, .7 * top, z + .05], [s * w * (.98 - .1 * r()), top, z + .1 * (r() - .5)]]; rod(b, 'oak', P, .085, { n: 14, k: 7, c: C.map(v => v * (.8 + .4 * r())) }); } }
    rod(b, 'oak', [[0, -1.02, -7.0], [0, -1.05, 0], [0, -.95, 6.3], [0, .3, 7.4], [0, 2.1, 7.9]], .15, { n: 26, k: 8, c: C }); for (let i = 0; i < 9; i++) { const s = i % 2 ? 1 : -1, z = -4.4 + i * 1.1, y = -.35 + .42 * (i % 4); W2(b, 'oak', .05, .24, 2.1 + 1.5 * r(), s * (1.98 - .16 * Math.abs(y)) * (.75 + .3 * Math.sin((z + 6) / 12.6 * PI)), y, z, { c: C.map(v => v * (.75 + .4 * r())), r: .01, ry: -s * .10 * (z / 5), rz: s * .10 }); } b.build(g); g.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); const z = clamp(X.mark.z + 13, -50, 44); g.position.set(X.cx(z) + X.side * 13.5, SEA + .25, z); g.rotation.set(.08, X.side * .5 + PI, .30); this.F.scene.add(g);
  }
  row(dt) {
    const g = this.boat, T = this.falls.find(q => q.ph === 3 && !q.tow && !q.lost), H = this.falls.find(q => q.tow === 1), P = this.pos; let to = null, near = 1.2; if (this.tie > 0) { this.tie -= dt; if (this.tie <= 0) this.got(this.tied); } else if (H) to = this.moor; else if (T) { to = A.set(T.mx - this.X.side * -2.3, 0, T.mz); near = .9; } else if (P.distanceTo(this.moor) > 1.4) to = this.moor;
    let v = 0; if (to) { const dx = to.x - P.x, dz = to.z - P.z, l = Math.hypot(dx, dz), a = Math.atan2(-dz, dx), e = ang(a - this.yaw); this.yaw += clamp(e, -1, 1) * dt * 1.3; v = Math.min(H ? 2.9 : 4.4, l * .8 + .4) * clamp(1.15 - Math.abs(e)); if (l < near) { v = 0; if (H) { H.tow = 2; H.end = 7; } else if (T && !this.tie) { this.tied = T; this.tie = 1.6; sfx('creak'); } } } this.tie = Math.max(0, this.tie || 0); this.sp = damp(this.sp, v, 1.6, dt); P.x += Math.cos(this.yaw) * this.sp * dt; P.z -= Math.sin(this.yaw) * this.sp * dt;
    const t = this.t; g.position.set(P.x, SEA - .1 + .10 * Math.sin(t * .9) + .05 * Math.sin(t * 1.7), P.z); g.rotation.set(.045 * Math.sin(t * .8), this.yaw, .03 * Math.sin(t * 1.1 + 1)); const k = clamp(this.sp / 2.4), ph = this.oph = (this.oph || 0) + dt * (1.4 + this.sp * .55) * k; this.oars.forEach((o, i) => { const q = i ? 1 : -1; o.rotation.set(q * (.23 + .16 * Math.cos(ph * 2.4) * k), q * -(.45 * Math.sin(ph * 2.4) * k + (1 - k) * .9), 0); }); if (this.F.w.pos.distanceTo(g.position) < 70) { this.man.b.spine && 0; this.man.update(dt); }
    if (H) { const dx = Math.cos(this.yaw), dz = -Math.sin(this.yaw); H.tx = P.x - dx * 6.6; H.tz = P.z - dz * 6.6; }
  }
  got(q) { if (!q || q.tow) return; q.tow = 1; this.pay(q); }
  pay(q) { if (q.paid) return; q.paid = 1; const C = q.C, T = C.T; let n = q.n; if (!T.led) { this.owe += n * (this.F.o.share ?? .25); const c = Math.floor(this.owe + .001); this.owe -= c; n = Math.max(1, n - c); } n = Math.min(n, Math.max(0, this.left)); this.left -= n; this.F.o.onSeaLogs?.(T, n, q.q, T.fig || T.k, this.left); }
  // ---------- a trunk goes over the edge ----------
  take(C) {
    const F = this.F, T = C.T, N = F.fell, Z = C.land, a = C.a0, dx = Math.sin(a), dz = Math.cos(a); let q = C.sum / Math.max(1, C.n), n = N.logsOf(T); if (C.wrong) q -= .08; if (C.split) { q -= .2; n = Math.max(1, n - 1); } if (T.rot) { q -= .12; n = Math.max(1, n - 1); } q -= Math.min(.06, (C.brush || 0) * .02); if (!C.wrong && !C.split && (C.brush || 0) < 2) q += .06; if (T.fig && q < .7) { C.lost = T.fig; T.fig = null; }
    const s0 = Z.s, x = T.x + dx * s0, z = T.z + dz * s0, e = { C, a, dx, dz, n, q: clamp(q), th: .015, v: .05, s: 0, py: C.piv.position.y, rimS: s0, rimY: T.led ? T.y : this.X.rim(z), ph: 0, w: .3, vo: .3, vy: 0, L: T.h * .92, lost: Z.full ? 1 : 0, mx: x, mz: z }; void x; this.falls.push(e); F.fell.o.onDown?.(T, C);
  }
  tumble(q, dt) {
    const F = this.F, C = q.C, g = C.piv, T = C.T; if (q.ph === 0) { q.v += dt * (2.6 * Math.sin(q.th) + .05) * (1 - .12 * q.v); q.th += q.v * dt; const hit = Math.min(1.95, PI / 2 + Math.atan2(q.py - q.rimY - T.r, Math.max(.4, q.rimS))); if (q.th > .5 && !C.w) { C.w = 1; sfx('swish'); } if (Math.random() < dt * 24 * q.v) F.leafFall?.(T, 2, C); if (q.th >= hit) { q.th = hit; q.ph = 1; q.w = .22; sfx('timber', .8); F.shake = .35; } }
    else if (q.ph === 1) { q.w += dt * 1.5; q.vo += dt * (1.6 + q.vo * 1.2); q.th += q.w * dt; q.s += q.vo * dt; const e = Math.max(.05, q.rimS - q.s), y = q.rimY + T.r * .9 - e / Math.tan(q.th); q.vy = clamp((y - q.py) / dt, -3, 4); q.py = y; if (Math.random() < dt * 18) sfx('creak'); if (q.s >= q.rimS - .1 || q.th > 2.45) { q.ph = 2; q.vo = Math.max(q.vo, 2.2); sfx('swish'); } }
    else if (q.ph === 2) { const mid = q.py + Math.cos(q.th) * q.L * .45, tip = q.py + Math.cos(q.th) * q.L; if (tip < SEA && !q.wet) { q.wet = 1; this.splash(q, 1); } const u = smooth(SEA + .6, SEA - 1.2, mid); q.vy += dt * (-9.8 + 21 * u); q.vy *= Math.exp(-dt * 2.6 * u); q.vo *= Math.exp(-dt * (.15 + 1.6 * u)); q.w = damp(q.w, u > .2 ? 0 : 1.15, 1.6, dt); q.th += q.w * dt; if (u > 0) q.th = damp(q.th, PI / 2, .9 * u, dt); else q.th = Math.min(q.th, 2.85); q.s += q.vo * dt; q.py += q.vy * dt; if (q.wet && u > .3 && Math.abs(q.th - PI / 2) < .14 && Math.abs(q.vy) < .7) { q.ph = 3; q.y3 = q.py; q.th3 = q.th; q.t3 = 0; q.px = T.x + q.dx * q.s; q.pz = T.z + q.dz * q.s; q.ya = q.a; if (q.lost) toast('The boat is full, so nobody pulls this one out. The tide takes it.', 'bad', 5200); } }
    else { q.t3 += dt; const e = smooth(0, 2.4, q.t3), bob = .10 * Math.sin(this.t * .9 + q.px) + .05 * Math.sin(this.t * 1.7), L = q.L * .45; q.py = lerp(q.y3, SEA + .02, e) + bob * e; q.th = lerp(q.th3, PI / 2 + .02 * Math.sin(this.t * .8), e); if (q.tow === 1) { const dx = this.pos.x - q.px, dz = this.pos.z - q.pz, l = Math.hypot(dx, dz) || 1, want = Math.atan2(-dx, -dz), R = 3.4; q.ya += ang(want - q.ya) * Math.min(1, dt * 1.1); if (l > R) { q.px += dx / l * (l - R) * Math.min(1, dt * 2.4); q.pz += dz / l * (l - R) * Math.min(1, dt * 2.4); } } if (q.lost) { q.px += this.X.side * dt * .5; if (q.t3 > 16) q.y3 = SEA, q.sink = 1; } if (q.tow === 2 && (q.end -= dt) < 0) q.sink = 1; if (q.sink) { q.dn = (q.dn || 0) + dt * .5; q.py -= q.dn; if (q.dn > 1.5) q.gone = 1; } q.mx = q.px + Math.sin(q.ya) * L * .3; q.mz = q.pz + Math.cos(q.ya) * L * .3; g.position.set(q.px, q.py, q.pz); g.quaternion.setFromAxisAngle(B.set(Math.cos(q.ya), 0, -Math.sin(q.ya)), q.th); this.roll(q); return; }
    g.position.set(T.x + q.dx * q.s, q.py, T.z + q.dz * q.s); g.quaternion.setFromAxisAngle(B.set(q.dz, 0, -q.dx), q.th);
  }
  roll(q) { void q; }
  splash(q, k) { const F = this.F, T = q.C.T, l = Math.sin(q.th) * q.L, x = T.x + q.dx * (q.s + l), z = T.z + q.dz * (q.s + l), far = F.w.pos.distanceTo(A.set(x, SEA, z)); sfx('plunge', clamp(26 / far, .25, 1)); for (let i = 0; i < (light() ? 40 : 90); i++) { const a = Math.random() * TAU, v = Math.random() * 3.4 * k; F.dust.add(x + Math.sin(a) * .8, SEA + .1, z + Math.cos(a) * .8, Math.sin(a) * v, 4 + Math.random() * 7 * k, Math.cos(a) * v, { life: 1 + Math.random() * 1.1, size: .12, size1: .5, c: [.80, .87, .88], a: .75, grav: 9.8, drag: .3 }); } }
  // ---------- you ----------
  get busy() { return !!(this.ride || this.out); }
  ask() { return null; }
  use(id, i) {
    const F = this.F, X = this.X; if (this.busy) return; if (id === 'down' || id === 'up') { const l = X.led[i], z = l.post.z, P = (o, y) => V3(X.cx(z) + X.side * o, y, z), Y = X.rim(z), top = P(-1.0, Y), L = [F.w.pos.clone(), top, P(.55, Y - .15), P(1.45, Y - 1.4), P(1.62, Y - l.dep * .6), V3(l.foot.x + X.side * .35, l.foot.y, z)]; if (id === 'up') { L.shift(); L.reverse(); L[0] = F.w.pos.clone(); L.push(P(-1.9, F.H(X.cx(z) - X.side * 1.9, z))); L[L.length - 1].z += .7; } this.ride = { c: new THREE.CatmullRomCurve3(L), t: 0, T: (l.dep + 2.4) / (id === 'down' ? 2.5 : 1.8), to: L[L.length - 1], at: F.w.pos.clone(), s: 0 }; F.w.vel.set(0, 0, 0); sfx('rope'); return; }
    if (id === 'fire') { const m = X.mark; if (m.lit) return; if (!F.o.burn?.(2)) return; m.lit = 1; m.t = 0; sfx('ignite'); F.fires.push({ x: m.x, y: m.y + 1.95, z: m.z }, { x: m.x, y: m.y + 2.15, z: m.z }); if (this.lamp) this.lamp.userData.k = 26; toast('The basket catches at once. On a clear day the smoke can be seen for ten miles, and at night the fire.', 'good', 6000); }
  }
  async fell() { // off the edge
    if (this.out) return; this.out = 1; const F = this.F, X = this.X, w = F.w, p = w.pos.clone(); w.frozen = true; sfx('swish'); await fade(true); sfx('plunge', .9); let b = null, bd = 1e9; for (const L of F.map.W) for (const q of L) { const e = Math.hypot(q[0] - p.x, q[1] - p.z); if (e < bd && X.d(q[0], q[1]) > 4) { bd = e; b = q; } } b ||= [0, 74]; await new Promise(r => setTimeout(r, 700)); w.vel.set(0, 0, 0); w.pos.set(b[0], F.floor(b[0], b[1]), b[1]); w.yaw = -X.side * PI / 2 * -1 + PI; w.pitch = -.04; w.frozen = false; this.out = 0; F.lod?.(true); F.carpet?.(true); F.o.onSea?.(); await fade(false);
  }
  update(dt) {
    this.t += dt; const F = this.F, X = this.X, w = F.w, p = w.pos, G = F.gale; G.update(dt, F.weather?.k); F.wind.a = G.a; F.wind.k = G.k; const o = -X.d(p.x, p.z), near = smooth(46, 4, -o), [kk, dep] = X.at(p.z);
    if ((this.lT = (this.lT || 0) - dt) < 0) { this.lT = .2; loop('wind', .10 + .62 * G.k); loop('lap', .85 * near); if (near > .2 && Math.random() < .10 * near) sfx('surf', near * (.5 + .5 * Math.random())); if (F.nightK < .5 && Math.random() < .018 * (.3 + near)) sfx('gull', .3 + .7 * near); }
    this.afar.update(this.t + 400, F.nightK); this.row(dt); this.ram(dt); for (const q of this.falls) this.tumble(q, dt); if (this.falls.some(q => q.gone)) { for (const q of this.falls) if (q.gone) F.fell.clear(q.C); this.falls = this.falls.filter(q => !q.gone); }
    // what the gusts carry with them
    if (G.k > .22 && Math.random() < dt * 26 * G.k * (light() ? .5 : 1)) { const a = G.a + PI + (Math.random() - .5) * 2.0, d = 4 + Math.random() * 9, x = p.x + Math.sin(a) * d, z = p.z + Math.cos(a) * d, v = 6 + 5 * G.k, y = Math.max(p.y - 1, F.H(x, z)) + .3 + Math.random() * 3, day = .2 + .8 * (1 - F.nightK); F.dust.add(x, y, z, Math.sin(G.a) * v, .3 * (Math.random() - .4), Math.cos(G.a) * v, { life: 1.5 + Math.random(), size: .012 + Math.random() * .02, c: Math.random() < .5 ? [.86 * day, .84 * day, .74 * day] : [.34 * day, .30 * day, .14 * day], a: .8, grav: .2, fadeIn: .2 }); }
    // spray at the foot of the cliff
    if (near > .1 && Math.random() < dt * 5) { const z = p.z + (Math.random() - .5) * 70, x = X.cx(z) + X.side * (outAt(X.rim(z) - SEA) + LW * X.at(z)[0] + .4); for (let i = 0; i < 9; i++) F.dust.add(x + X.side * Math.random(), SEA + .1, z + (Math.random() - .5) * 2.4, X.side * (.3 + Math.random()), 2.2 + Math.random() * 3.2, (Math.random() - .5) * 1.2, { life: .9 + Math.random() * .6, size: .2, size1: .7, c: [.80, .86, .87], a: .5 * (.2 + .8 * (1 - F.nightK)), grav: 7, drag: .5 }); }
    { const m = X.mark; if (m.lit && !m.told && (m.t += dt) > 16) { m.told = 1; sfx('bell2'); toast('A ship a long way out rings its bell. It has seen your fire.', 'good', 5200); setTimeout(() => F.scene && !F.gone && F.o.onBeacon?.(), 9000); } }
    // on the rope
    const R = this.ride; if (R) { R.t = Math.min(1, R.t + dt / R.T); const e = R.t < .5 ? 2 * R.t * R.t : 1 - 2 * (1 - R.t) ** 2, q = R.c.getPoint(lerp(R.t, e, .4)); p.copy(R.at); w.vel.set(0, 0, 0); const c = F.camera, s = Math.floor(R.t * R.T * 1.7); if (s !== R.s) { R.s = s; sfx(s % 2 ? 'knock' : 'step', s % 2 ? .4 : 'stone'); } c.position.set(q.x, q.y + 1.6 - .5 * Math.sin(R.t * PI), q.z + .05 * Math.sin(R.t * R.T * 5)); c.updateMatrixWorld(true); F.dome.position.copy(c.position); if (R.t >= 1) { p.copy(R.to); p.y = F.floor(p.x, p.z); this.ride = null; this.say1(); } return; }
    // over the edge, or down onto a ledge
    if (o > .25 && !this.out) { const Y = X.rim(p.z), on = kk > .93 && o < outAt(dep) + LW - .1; if (!on && p.y < Y - 2.6 || p.y < Y - dep - 1.4) this.fell(); else if (on && p.y < Y - 2.4 && w.vel.y < -6) this.hard = 1; } if (this.hard && w.ground && !this.out) { this.hard = 0; F.kick = 1; sfx('hurt'); const Q = F.beasts?.F; if (Q) Q.hurt(12, null); toast('You land hard on a ledge. There is a rope here to climb back up.', 'bad', 4600); }
  }
  // A ram that charges at somebody who stands with their back to the sea can't stop in time. It is a good swimmer
  ram(dt) { const F = this.F, X = this.X, B = F.beasts; if (!B) return; for (const b of B.L) { if (b.k !== 'cliffram') continue; const p = b.p; if (!b.off) { if (b.st !== 'charge' || X.d(p.x, p.z) > 3.1 || Math.sin(b.yaw) * X.side < .3) continue; b.off = 1; b.st = 'off'; b.vy = 0; b.ot = 0; b.sp = 7.4; }
    b.ot += dt; const x = Math.sin(b.yaw), z = Math.cos(b.yaw), g = F.w.pos, D = Math.hypot(g.x - p.x, g.z - p.z); if (b.off === 1) { if (!b.hitDone && D < 1.3 && Math.abs(g.y - p.y) < 1.2) { b.hitDone = 1; B.F.hurt(b.hit, p, 1.9); } p.x += x * b.sp * dt; p.z += z * b.sp * dt; const y = X.ground(p.x, p.z, X.raw); if (X.d(p.x, p.z) > .15) p.y = y; else { b.off = 2; sfx('bleat'); } b.pose?.(b.v, { ph: b.ph += dt * 13, amt: 1, low: .8, t: this.t }); }
    else if (b.off === 2) { b.vy -= 11 * dt; p.y += b.vy * dt; p.x += x * 4.6 * dt; p.z += z * 4.6 * dt; b.pose?.(b.v, { ph: b.ph += dt * 22, amt: 1, low: 0, open: .8, t: this.t }); if (p.y < SEA - .3) { b.off = 3; b.ot = 0; b.vy = 0; const far = g.distanceTo(p); sfx('plunge', clamp(18 / far, .2, .8)); for (let i = 0; i < 40; i++) { const a = Math.random() * TAU; F.dust.add(p.x, SEA + .1, p.z, Math.sin(a) * 1.8, 3 + Math.random() * 4, Math.cos(a) * 1.8, { life: 1.1, size: .1, size1: .4, c: [.80, .87, .88], a: .7, grav: 9.8 }); } if (!b.told) { b.told = 1; B.o.onBeast?.('cliffram', 'fall', b); const T = F.o.told || {}; toast(T.ram ? 'Another one that takes the long way home.' : 'The ram comes up again, snorts, and swims away along the coast with its nose in the air. It has done this before.', 'good', 5200); T.ram = 1; } } }
    else { const want = X.side > 0 ? (p.z > 0 ? 0 : PI) : (p.z > 0 ? 0 : PI); b.yaw += ang(want - b.yaw) * Math.min(1, dt); p.x += (Math.sin(b.yaw) + X.side * .35 * smooth(5, 0, b.ot)) * 1.3 * dt; p.z += Math.cos(b.yaw) * 1.3 * dt; p.y = damp(p.y, SEA - .74 + .05 * Math.sin(this.t * 2.2), 3, dt); b.pose?.(b.v, { ph: b.ph += dt * 6, amt: .8, low: 0, arm: .22, t: this.t }); if (b.ot > 26) { b.gone = 1; F.scene.remove(b.v.g); } }
    b.v.g.position.copy(p); b.v.g.rotation.y = b.yaw; } }
  say1() { const F = this.F, T = F.o.told || {}; if (!T.ledge && F.w.pos.y < this.X.rim(F.w.pos.z) - 3) { T.ledge = 1; toast('A tree on a ledge can only fall outwards. The boat gets all of it, and the boatman takes nothing for these, because nobody else dares to come down here.', '', 9000); } }
  leave() { this.F.gone = 1; for (const q of this.falls) if (!q.lost) this.pay(q); loop('lap', 0); }
  // the lane over the edge goes on straight, instead of down the rock
  lane(T, y, s, W) { return W.k === 'sea' ? Math.max(y, T.y - .35 - s * .03) : y; }
}
