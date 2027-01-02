// The country around Caldmere: mountains, meadows, snow and woods. The shape was made and rained on by tools\land.js; here it is put on the screen.
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, noise3, fbm3, quality, renderer, fsMat, fsPass, uTime, maxAniso } from './core.js';
import { maps, mat, light, noise } from './tex.js';
import { pack } from './core.js';
import { MATS } from './world.js';
import * as Gr from './green.js'; import { RH, padRH, nearRH } from './sbtown.js';

let D = null; // { s, lo, hi, half, cz, h, A, B, wood, b }
export async function loadLand() {
  const p = await pack(light() ? 'land_s' : 'land'); if (!p) return false; const { s, lo, hi, half, cz, a, b } = p.meta, h = new Uint16Array(p.buf.slice(p.at('h'), p.at('h') + s * s * 2)), [ia, ib] = await Promise.all([p.bitmap('a'), p.bitmap('b')]);
  const cv = document.createElement('canvas'); cv.width = cv.height = b; const x = cv.getContext('2d', { willReadFrequently: true }); x.drawImage(ib, 0, 2 * b, b, b, 0, 0, b, b); const px = x.getImageData(0, 0, b, b).data, wood = new Uint8Array(b * b); for (let j = 0; j < b; j++) for (let i = 0; i < b; i++) wood[j * b + i] = px[((b - 1 - j) * b + i) * 4];
  const T = im => { const t = new THREE.Texture(im); t.flipY = false; t.generateMipmaps = false; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }, one = (im, n) => { const t = T(im), rt = new THREE.WebGLRenderTarget(n, n, { depthBuffer: false, generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter, anisotropy: Math.min(8, maxAniso) }), m = fsMat(`uniform sampler2D t;void main(){float y=clamp(v.y,${(.5 / n).toFixed(6)},${(1 - .5 / n).toFixed(6)});gl_FragColor=vec4(texture2D(t,vec2(v.x,(2.+y)/3.)).r,texture2D(t,vec2(v.x,(1.+y)/3.)).r,texture2D(t,vec2(v.x,y/3.)).r,1.);}`, { t: { value: t } }); fsPass(m, rt); m.dispose(); t.dispose(); im.close(); return rt.texture; };
  D = { s, lo, hi, half, cz, h, A: one(ia, a), B: one(ib, b), wood, b }; renderer.setRenderTarget(null); p.drop(); return true;
}
const far = (x, z) => { const { s, lo, hi, half, cz, h } = D, u = clamp((x + half) / (2 * half) * (s - 1), 0, s - 1.001), v = clamp((z - cz + half) / (2 * half) * (s - 1), 0, s - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * s + i; return lo + (hi - lo) / 65535 * ((h[k] * (1 - a) + h[k + 1] * a) * (1 - b) + (h[k + s] * (1 - a) + h[k + s + 1] * a) * b); };
const woods = (x, z) => { const { half, cz, b, wood } = D, i = Math.round((x + half) / (2 * half) * (b - 1)), j = Math.round((z - cz + half) / (2 * half) * (b - 1)); return i < 0 || j < 0 || i >= b || j >= b ? 0 : wood[j * b + i] / 255; };
// how near the land is to where people walk: there it keeps its own hand-made shape
const tame = (x, z) => { const r = Math.hypot(x, z + 60), dx = Math.max(-150 - x, x + 62, 0), dz = Math.max(Math.abs(z) - 45, 0); return 1 - smooth(126, 185, r) * smooth(0, 55, Math.hypot(dx, dz)); };
// the land as it stands: the baked country, the valley the miners' road runs up, and the hill over the mine
export const lie = ground => (x, z) => {
  const h = far(x, z), a = Math.abs(z), r = Math.hypot(x, z + 60); if (x > -62.5) return r < 125 && z < 60 ? Math.min(h, -1) : h;
  if (x > -134) { if (a >= 60) return r < 125 && z < 60 ? Math.min(h, -1) : h; const rd = ground(x, 0), f = smooth(8, 26, a), open = x < -96 && x > -131 && z > -19 && z < 21, bank = rd - .25 + (open ? 0 : smooth(6.5, 12, a) * smooth(-62.5, -69, x) * (1.25 + f * (8 + 10 * smooth(-62, -128, x)) + 5 * fbm3(x * .04, 1, z * .04, 3) * f)), flat = ground(RH.x, 0) - .04, wall = lerp(bank, lerp(Math.min(flat, rd - .09), flat, z > 0 ? smooth(7.3, 9, z) : 0), padRH(x, z)); return lerp(r < 125 ? Math.min(h, -1) : h, wall, 1 - smooth(40, 60, a)); }
  const d = -134 - x, hill = 14 + 11 * smooth(10, 26, a) * (1 - smooth(0, 50, d)) + 44 * smooth(0, 150, d) + 9 * fbm3(x * .03, 2, z * .03, 4) * smooth(0, 30, d); return lerp(h, Math.max(h, hill), (1 - smooth(36, 100, a)) * (1 - smooth(130, 330, d)));
};
// ---------- the ground itself ----------
function landMat() {
  const low = light(), R = maps('rock'), G = maps('grass'), S = maps('soil'), m = new THREE.MeshStandardMaterial({ roughness: 1, envMapIntensity: .85 }); m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uLa: { value: D.A }, uLb: { value: D.B }, uRk: { value: R.map }, uRn: { value: R.normalMap }, uGr: { value: G.map }, uSo: { value: S.map }, uN: { value: noise() }, uT: uTime });
    s.vertexShader = 'attribute float aK;varying float vK;varying vec3 vWP,vWN;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvK=aK;vWP=position;vWN=normal;');
    s.fragmentShader = `uniform sampler2D uLa,uLb,uRk,uRn,uGr,uSo,uN;uniform float uT;varying float vK;varying vec3 vWP,vWN;vec3 gN;float gA,gS,gC;
     vec3 even(sampler2D t,vec2 u){return texture2D(t,u).rgb/max(textureLod(t,u,9.).rgb,vec3(.01));}
     vec3 rockN(vec2 u){return texture2D(uRn,u).xyz*2.-1.;}\n` + s.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
    {vec2 L=vec2((vWP.x+${D.half.toFixed(1)})/${(2 * D.half).toFixed(1)},1.-(vWP.z+${(D.half - D.cz).toFixed(1)})/${(2 * D.half).toFixed(1)});vec4 a=texture2D(uLa,L),b=texture2D(uLb,L);vec3 f;f.xz=a.xy*2.-1.;f.y=sqrt(max(.02,1.-dot(f.xz,f.xz)));vec3 N=normalize(mix(f,normalize(vWN),vK));gA=mix(a.z*1.15,1.,vK);
     float d=distance(vWP,cameraPosition),fa=smoothstep(35.,150.,d);vec2 q=vWP.xz;vec4 n1=texture2D(uN,q*.0045),n2=texture2D(uN,q*.021+.3),n3=texture2D(uN,q*.11);
     vec2 ax=pow(abs(N.xz)+.001,vec2(3.));ax/=ax.x+ax.y;vec2 pu=vec2(vWP.z,vWP.y),pv=vec2(vWP.x,vWP.y);
     vec3 k1=even(uRk,pu/47.)*ax.x+even(uRk,pv/47.+.5)*ax.y;vec3 k0=vec3(1.);if(fa<.99)k0=even(uRk,pu/6.3)*ax.x+even(uRk,pv/6.3+.5)*ax.y;
     ${low ? 'vec3 rc=mix(k0,vec3(1.),fa)*mix(vec3(1.),k1,.35+.65*fa);' : 'vec3 k2=even(uRk,pu/171.+.2)*ax.x+even(uRk,pv/171.)*ax.y;vec3 rc=mix(k0,vec3(1.),fa)*mix(vec3(1.),k1,.4+.6*fa)*mix(vec3(1.),k2,.55*fa);'}
     float rl=dot(rc,vec3(.33));float bed=texture2D(uN,vec2(vWP.y*.017+n1.r*.35,n1.g*.2)).r;vec3 rock=mix(vec3(.150,.137,.120),vec3(.215,.202,.182),n1.b)*(.70+.6*bed)*mix(vec3(1.),vec3(.74,.66,.56),vK)*mix(vec3(rl),rc,.55);rock=mix(rock,rock*vec3(1.12,.95,.78),smoothstep(.5,.68,n2.g)*.7);rock*=mix(1.,.72,smoothstep(.45,.95,b.b)*(1.-vK));
     vec3 gd=mix(even(uGr,q/3.1),vec3(1.),fa*.75);vec3 gr=mix(vec3(.078,.105,.026),vec3(.15,.145,.05),smoothstep(.36,.66,n1.g*.6+n2.r*.4))*(.72+.5*n2.b)*gd;gr=mix(gr,vec3(.17,.15,.075)*gd,smoothstep(110.,185.,vWP.y+n2.r*50.)*.8);
     vec3 so=vec3(.07,.055,.032)*mix(even(uSo,q/2.3),vec3(1.),fa);float dirt=smoothstep(.56,.68,n2.a*.5+n3.g*.5)*(1.-fa*.6);gr=mix(gr,so,dirt*.6);
     float wd=b.r*(.55+.45*fa);gr=mix(gr,mix(so*.8,vec3(.022,.032,.012),fa)*(.7+.7*n3.r),wd*.9);
     float st=N.y+(n2.r-.5)*.2+(n3.r-.5)*.1-(rl-1.)*.05-.13*smoothstep(130.,230.,vWP.y)-.08*vK;float rk=smoothstep(.80,.69,st);
     vec3 sc=mix(vec3(.2,.185,.16),vec3(.27,.255,.23),n3.b)*mix(even(uSo,q/2.9),vec3(1.),fa*.7);float scr=smoothstep(.9,.76,N.y+(n2.b-.5)*.16)*smoothstep(60.,150.,vWP.y+n1.r*60.);gr=mix(gr,sc,scr*.85);
     vec3 c=mix(gr,rock,rk);
     gS=smoothstep(.485,.53,b.g+(n2.r-.5)*.10+(n3.g-.5)*.07+(rl-1.)*.05);c=mix(c,vec3(.80,.83,.88)*(.93+.1*n3.r),gS);
     float sh=smoothstep(1.2,-1.5,vWP.y)*(1.-step(-60.,-abs(vWP.x))*step(vWP.z,95.));c=mix(c,vec3(.17,.15,.115)*(.7+.6*n3.g),sh);c*=mix(1.,.5,smoothstep(-1.6,-2.9,vWP.y));
     ${low ? '' : `vec3 t1=(rockN(pu/47.)*ax.x),t2=(rockN(pv/47.+.5)*ax.y);vec3 P=vec3(t2.x,t1.y+t2.y,t1.x)*(.45+.5*fa);if(fa<.99){t1=rockN(pu/6.3)*ax.x;t2=rockN(pv/6.3+.5)*ax.y;P+=vec3(t2.x,t1.y+t2.y,t1.x)*(1.-fa)*.9;}N=normalize(N+P*rk*(1.-gS*.8));`}
     gN=N;diffuseColor.rgb=c;gC=smoothstep(.36,.56,texture2D(uN,q*.00125+vec2(uT*.0011,uT*.0004)).r*.7+texture2D(uN,q*.0041+uT*.0016).g*.3);}`)
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal=normalize((viewMatrix*vec4(gN,0.)).xyz);nonPerturbedNormal=normal;')
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nroughnessFactor=mix(.97,.62,gS);')
      .replace('#include <aomap_fragment>', '#include <aomap_fragment>\nreflectedLight.indirectDiffuse*=gA;reflectedLight.indirectSpecular*=gA*.6;reflectedLight.directDiffuse*=mix(.5,1.,smoothstep(.3,.8,gA))*mix(1.,mix(.42,1.,gC),1.-vK);'); }; m.customProgramCacheKey = () => 'land' + low; return m;
}
export function landMesh(H) {
  const low = light(), nA = low ? 288 : 576, nR = low ? 96 : 176, C = nA + 1, n = C * (nR + 1), P = new Float32Array((n + C + 1) * 3), K = new Float32Array(n + C + 1), I = []; const f = Math.pow(13.5, 1 / nR); let r = 78, k = 0; for (let j = 0; j <= nR; j++, r *= f) for (let i = 0; i <= nA; i++, k++) { const a = i / nA * TAU, x = Math.sin(a) * r, z = -60 - Math.cos(a) * r; P[k * 3] = x; P[k * 3 + 1] = H(x, z); P[k * 3 + 2] = z; K[k] = tame(x, z); if (i < nA && j < nR) I.push(k, k + 1, k + C, k + 1, k + C + 1, k + C); }
  for (let i = 0; i <= nA; i++, k++) { const a = i / nA * TAU; const x = P[k * 3] = Math.sin(a) * 78, z = P[k * 3 + 2] = -60 - Math.cos(a) * 78; P[k * 3 + 1] = x > 56 && z > -42 && z < -3 ? Math.min(-1, H(x, z)) : -1; /* deeper where the bay is */ K[k] = 1; } P[k * 3 + 1] = -1; P[k * 3 + 2] = -60; K[k] = 1; for (let i = 0; i < nA; i++) I.push(n + i, n + i + 1, i, n + i + 1, i + 1, i, n + i, n + C, n + i + 1); // ground under and around the city, inside the first ring
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aK', new THREE.BufferAttribute(K, 1)); g.setIndex(I); g.computeVertexNormals(); { const N = g.attributes.normal; for (let j = 0; j <= nR; j++) { const a = j * C, b = a + nA, x = N.getX(a) + N.getX(b), y = N.getY(a) + N.getY(b), z = N.getZ(a) + N.getZ(b), l = Math.hypot(x, y, z); N.setXYZ(a, x / l, y / l, z / l); N.setXYZ(b, x / l, y / l, z / l); } }
  const m = new THREE.Mesh(g, landMat()); m.receiveShadow = true; return m;
}
// ---------- woods ----------
// People walk only in the city and up the miners' road, so a tree can know once and for all whether anybody will ever stand next to it.
// Those within reach are whole trees; all others are pictures of the same trees, taken when the game starts, that turn to face you.
export function woodsIn(scene, H, o = {}) {
  const low = light(), r = RNG(91), f = low ? [13, 7] : [20, 10], kinds = [Gr.spruce(3, f[0], f[1]), Gr.spruce(8, f[0] - 2, f[1]), Gr.spruce(21, f[0] + 1, f[1] - 1), Gr.broadleaf(5, { R: 2.5, n: 8 }), Gr.broadleaf(12, { R: 2.1, trunk: 2.6 }), Gr.broadleaf(31, { R: 2.7, n: 10, trunk: 1.1, low: 1 }), Gr.broadleaf(44, { R: 2.3, n: 9, trunk: 1.5, low: 1 })], near = kinds.map(() => []), away = [];
  const step = (q, s0, r0, r1, clump) => { const M = q; for (let z = D.cz - r1; z < D.cz + r1; z += M) for (let x = -r1; x < r1; x += M) { const px = x + r() * M, pz = z + r() * M, R = Math.hypot(px, pz + 60), a = r(), b = r(), c = r(); if (R < r0 || R >= r1) continue; const w = woods(px, pz); if (w < .12 || a > w * 1.25) continue; const y = H(px, pz); if (y < -.5) continue; const broad = noise3(px * .013, 5, pz * .013) * .5 + .62 - y / 95 + (b - .5) * .5 > .45, s = s0 * (.8 + c * .55) * (broad ? 1.05 : 1.12) * (1 - .35 * smooth(80, 170, y)), k = broad ? 5 + (b > .5 ? 1 : 0) : Math.floor(b * 2.99), dx = Math.max(-131 - px, px + 62, 0), dz = Math.max(Math.abs(pz) - 20, 0), at = Math.min(Math.hypot(dx, dz), R - 105); if (!clump && at < (low ? 22 : 48)) near[k].push([px, y, pz, s, c]); else away.push([px, y - .25, pz, s, clump ? (broad ? 6 : 5) : k > 4 ? k - 2 : k, c]); } };
  const q = low ? 1.5 : 1; step(5.4 * q, 1.25, 120, 330, 0); step(9.5 * q, 1.2, 330, 540, 1); step(15 * q, 1.25, 540, 1040, 1);
  for (let i = 0; i < 90; i++) { const px = -66 - r() * 64, s = r() < .5 ? -1 : 1, pz = s * (13 + r() * 34); if (px < -92 && Math.abs(pz) < 26) continue; const T = [px, H(px, pz), pz, .75 + r() * .5, r()]; if (!nearRH(px, pz, 7.5)) near[[0, 1, 2, 5, 6, 3][i % 6]].push(T); } // over the road
  for (const [px, y, pz, s, k] of o.town || []) near[k].push([px, y, pz, s, .5]); for (const [px, y, pz, s, k, c, n] of o.away || []) n ? near[k].push([px, y, pz, s, c]) : away.push([px, y - .25, pz, s, k, c]);
  const O = new THREE.Object3D(), C = new THREE.Color(), bark = [mat('pine', { vc: false }), mat('bark', { vc: false })]; kinds.forEach((K, k) => { const L = near[k]; if (!L.length) return; const A = new THREE.InstancedMesh(K.leaf, MATS.bough, L.length), B = new THREE.InstancedMesh(K.wood, bark[k > 2 ? 1 : 0], L.length); L.forEach(([x, y, z, s, c], i) => { O.position.set(x, y, z); O.rotation.set((c - .5) * .06, i * 2.4, 0); O.scale.set(s, s * (.92 + c * .16), s); O.updateMatrix(); A.setMatrixAt(i, O.matrix); B.setMatrixAt(i, O.matrix); const v = .82 + c * .36, w = (i * .618) % 1; A.setColorAt(i, k > 2 ? C.setRGB(v * (.62 + .2 * w), v * .7, v * .55) : C.setRGB(v * (.80 + .22 * w), v * .82, v * .66)); }); A.castShadow = B.castShadow = A.receiveShadow = B.receiveShadow = true; A.computeBoundingSphere(); B.computeBoundingSphere(); scene.add(A, B); });
  scene.add(Gr.pictures(kinds, away)); return { near: near.map(L => L.length), away: away.length, kinds };
}
// ---------- what grows at the foot of the trees along the miners' road ----------
export function undergrowth(b, H, rocks) {
  b.at(0, 0, 0); const r = RNG(47), low = light(), N = low ? .4 : 1, up = [0, 1, .25], spot = (a0, a1) => { for (let t = 0; t < 30; t++) { const x = -65 - r() * 66, s = r() < .5 ? -1 : 1, a = a0 + Math.pow(r(), 1.4) * (a1 - a0), z = s * a; if (x < -94 && x > -133 && a < 22 || s < 0 && a < 13 && (a > 9.1 || Math.abs(x + 80) < 3.4) || nearRH(x, z, 4.6)) continue; /* nor in the city wall, or in its gate */ const y = H(x, z), g = Math.hypot(H(x + .6, z) - H(x - .6, z), H(x, z + .6) - H(x, z - .6)) / 1.2; if (g > 1.3) continue; return [x, y, z, s, g]; } return null; };
  for (let i = 0; i < 1500 * N; i++) { const p = spot(8.2, 26); if (!p) continue; const [x, y, z, s] = p, q = r(); if (p[4] > .8 && r() < .72) continue; const k = q < .5 ? 'grass' : q < .64 ? 'grass2' : q < .8 ? 'fern' : q < .87 ? 'nettle' : q < .94 ? 'dandy' : 'celan', n = k.startsWith('grass') ? 2 : k === 'fern' ? 3 : 1; for (let j = 0; j < n; j++) Gr.card(b, k, x + (r() - .5) * .3, y - .05, z + (r() - .5) * .3, { s: (k === 'fern' ? .9 : k === 'nettle' ? 1 : 1.25) * (.7 + r() * .7), ry: r() * TAU, rx: k === 'fern' ? -.35 : 0, n: up, c: [.62 + r() * .4, .66 + r() * .3, .5] }); }
  for (let i = 0; i < 120 * N; i++) { const p = spot(9, 30); if (!p) continue; const [x, y, z] = p, R = .7 + r() * .9; if (p[4] > .75) continue; Gr.bush(b, x, y - .2, z, R, R * (.9 + r() * .5), r, .85, { dense: .8 }); }
  for (let i = 0; i < 46 * N; i++) { const p = spot(8.6, 26); if (!p) continue; const [x, y, z] = p, R = .3 + r() * r() * 1.5; b.geo('rock', rocks[i % 3], x, y + R * .12, z, { s: [R * 1.2, R * .8, R], ry: r() * 6, rx: (r() - .5) * .5, c: [.66, .66, .58], uvs: [3 * R, 2 * R] }); }
}
void PI; void V3; void quality;
