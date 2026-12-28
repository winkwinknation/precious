// A stream through a stretch of the forest. It runs downhill the whole way, cuts its own bed into the hills, and is shallow enough to wade through everywhere.
import { THREE, V3, RNG, TAU, clamp, lerp, smooth, noise3, uTime } from './core.js';
import { noise } from './tex.js';

export const HALF = 1.9, DEEP = .55; // half as wide as the bed, and how deep the middle is
const LEN = 96, RIM = 104; // points along it, and how far out it begins and ends

// M: { N clearings, W paths }, H0: the ground without it, size and n: the grid. Gives { P: [[x, z, y]], at(x, z) -> [how far from the middle, how high the water is there] }
export function course(M, H0, seed, SIZE, GN) {
  const r = RNG(seed * 53 + 17); let best = null, bs = -1e9;
  for (let k = 0; k < 46; k++) { // a bend that keeps away from the clearings and doesn't cross the same path twice
    const a = r() * TAU, b = a + Math.PI + (r() - .5) * 1.3, o = (r() - .5) * 74, w1 = (r() - .5) * 26, w2 = (r() - .5) * 15, sd = r() * 90, A = [Math.sin(a) * RIM, Math.cos(a) * RIM], B = [Math.sin(b) * RIM, Math.cos(b) * RIM], L = Math.hypot(B[0] - A[0], B[1] - A[1]), nx = (B[1] - A[1]) / L, nz = -(B[0] - A[0]) / L, P = [];
    for (let i = 0; i <= LEN; i++) { const t = i / LEN, e = Math.sin(t * Math.PI), s = o * e + w1 * Math.sin(t * TAU) * e + w2 * Math.sin(t * TAU * 2.2 + sd) * e + noise3(t * 14, sd, 2) * 2.6 * e; P.push([lerp(A[0], B[0], t) + nx * s, lerp(A[1], B[1], t) + nz * s, 0]); }
    let sc = 0; for (const n of M.N) { let d = 1e9; for (const p of P) d = Math.min(d, Math.hypot(p[0] - n.x, p[1] - n.z)); sc += Math.min(0, d - n.r - 4.5) * (n.i ? 3 : 9); }
    let c = 0; for (const W of M.W) for (let i = 2; i < W.length; i += 3) if (P.some(p => Math.hypot(p[0] - W[i][0], p[1] - W[i][1]) < 2.4)) c++; sc -= Math.max(0, c - 6) * .8; if (!c) sc -= 6; if (sc > bs) { bs = sc; best = P; }
  }
  const P = best; if (H0(P[0][0] * .8, P[0][1] * .8) < H0(P[LEN][0] * .8, P[LEN][1] * .8)) P.reverse(); let y = 1e9; for (const p of P) { y = Math.min(y - .006, H0(p[0], p[1]) - .34); p[2] = y; }
  const D = new Float32Array(GN * GN).fill(60), Y = new Float32Array(GN * GN), C = SIZE / GN, m = 22;
  for (let k = 0; k < P.length - 1; k++) { const [x0, z0, y0] = P[k], [x1, z1, y1] = P[k + 1], ex = x1 - x0, ez = z1 - z0, l2 = ex * ex + ez * ez, i0 = Math.max(0, Math.floor((Math.min(x0, x1) - m + SIZE / 2) / C)), i1 = Math.min(GN - 1, Math.ceil((Math.max(x0, x1) + m + SIZE / 2) / C)), j0 = Math.max(0, Math.floor((Math.min(z0, z1) - m + SIZE / 2) / C)), j1 = Math.min(GN - 1, Math.ceil((Math.max(z0, z1) + m + SIZE / 2) / C)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = (i + .5) * C - SIZE / 2, z = (j + .5) * C - SIZE / 2, t = clamp(((x - x0) * ex + (z - z0) * ez) / l2), d = Math.hypot(x - x0 - ex * t, z - z0 - ez * t), q = j * GN + i; if (d < D[q]) { D[q] = d; Y[q] = lerp(y0, y1, t); } } }
  const O = [60, 0], at = (x, z) => { const u = clamp((x + SIZE / 2) / C - .5, 0, GN - 1.001), v = clamp((z + SIZE / 2) / C - .5, 0, GN - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * GN + i; O[0] = lerp(lerp(D[k], D[k + 1], a), lerp(D[k + GN], D[k + GN + 1], a), b); O[1] = O[0] > 30 ? 0 : lerp(lerp(Y[k], Y[k + 1], a), lerp(Y[k + GN], Y[k + GN + 1], a), b); return O; };
  return { P, at };
}
// The ground next to it: a bed, banks that are never too steep to walk up, and never lower than the water
export function carve(B, x, z, h) {
  const [d, y] = B.at(x, z); if (d > 21) return h; if (d < HALF) return y - DEEP * (1 - (d / HALF) ** 2) + .05 * smooth(0, HALF, d);
  const up = y + .05 + (d - HALF) * .56, low = y + .05 + Math.min(.12, (d - HALF) * .2) - Math.max(0, d - HALF - 1.6) * .5; return Math.max(Math.min(h, up), low);
}

// ---------- the water ----------
function stream() {
  const m = new THREE.MeshStandardMaterial({ color: new THREE.Color(.040, .056, .044), roughness: .08, transparent: true, opacity: .74, envMapIntensity: 1.3, depthWrite: false }); m.onBeforeCompile = s => {
    s.uniforms.uT = uTime; s.uniforms.uN = { value: noise() }; s.vertexShader = 'attribute float aF;varying vec3 vQ;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvQ=vec3(uv,aF);');
    s.fragmentShader = 'uniform sampler2D uN;uniform float uT;varying vec3 vQ;\n' + s.fragmentShader.replace('#include <map_fragment>', `float sF;{vec2 q=vec2(vQ.x*.55,vQ.y*.16-uT*(.10+.16*vQ.z));float a=texture2D(uN,q).b,b=texture2D(uN,q*2.7+.3).g,e=abs(vQ.x-.5)*2.;sF=smoothstep(.86,1.08,a*.6+b*.5+vQ.z*.8);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.42,.47,.47),sF*.55);diffuseColor.a=mix(diffuseColor.a*mix(1.,.55,smoothstep(.2,.7,e)),.85,sF)*(1.-smoothstep(.66,.84,e));}`)
      .replace('#include <normal_fragment_maps>', `{vec2 q=vec2(vQ.x*.42,vQ.y*.13-uT*(.09+.14*vQ.z));float e=.02,h=texture2D(uN,q).b+.6*texture2D(uN,q*2.3).g,hx=texture2D(uN,q+vec2(e,0.)).b+.6*texture2D(uN,(q+vec2(e,0.))*2.3).g,hz=texture2D(uN,q+vec2(0.,e)).b+.6*texture2D(uN,(q+vec2(0.,e))*2.3).g;vec3 N=normalize(vec3((h-hx)*.8,1.,(h-hz)*.8));normal=normalize((viewMatrix*vec4(N,0.)).xyz);nonPerturbedNormal=normal;}`); }; m.customProgramCacheKey = () => 'stream'; return m;
}
export function water(B) {
  const n = B.P.length, W = 6, P = [], U = [], F = [], I = []; let s = 0; for (let i = 0; i < n; i++) { const p = B.P[i], a = B.P[Math.max(0, i - 1)], b = B.P[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = (b[1] - a[1]) / l, nz = -(b[0] - a[0]) / l, fall = clamp((a[2] - b[2]) / l * 3.2); if (i) s += Math.hypot(p[0] - a[0], p[1] - a[1]); for (let j = 0; j <= W; j++) { const u = j / W, o = (u - .5) * 2 * (HALF + .75); P.push(p[0] + nx * o, p[2] - .03, p[1] + nz * o); U.push(u, s); F.push(fall); if (i && j) { const k = i * (W + 1) + j; I.push(k - W - 2, k - 1, k - W - 1, k - W - 1, k - 1, k); } } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 1)); g.setIndex(I); g.computeVertexNormals(); if (g.attributes.normal.getY(W + 2) < 0) { for (let i = 0; i < I.length; i += 3) [I[i], I[i + 1]] = [I[i + 1], I[i]]; g.setIndex(I); g.computeVertexNormals(); } const m = new THREE.Mesh(g, stream()); m.renderOrder = 2; m.receiveShadow = true; return m;
}
// Where a path crosses it: [x, z, how the stream runs there]
export function fords(B, W) { const L = []; for (const w of W) for (const [x, z] of w) { let b = 1e9, i = 0; B.P.forEach((p, k) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < b) { b = d; i = k; } }); if (b < .9 && !L.some(q => Math.hypot(q[0] - x, q[1] - z) < 7)) { const p = B.P[Math.max(0, i - 1)], q = B.P[Math.min(B.P.length - 1, i + 1)]; L.push([B.P[i][0], B.P[i][1], Math.atan2(q[0] - p[0], q[1] - p[1]), B.P[i][2]]); } } return L; }
void V3;
