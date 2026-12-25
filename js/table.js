// The enchanting table: a round slab of slate with brass let into it, on a stone foot. One, two or three circles.
// The same slab is used in the garden (in metres) and, much closer, in craft_enchant.js.
import { THREE, V3, RNG, PI, TAU, clamp, noise3 } from './core.js';
import { mat, light, sheet } from './tex.js';
import { Builder } from './world.js';
import * as Props from './props.js';
import { lathe } from './designs.js';
import { M, add } from './craft_smelt.js';
import { EL, RINGOF } from './herbs.js';

void sheet; const SL = {}; export const SLAB = .5, RG = [0, .335, .425, .47]; // the radius of the slab, and of each circle on it
// The face of the slab: slate, and brass lines that are kept bright. Returns { map, metal }: colour, and where it is metal
export function slabTex(lv) {
  if (SL[lv]) return SL[lv]; const N = light() ? 768 : 1536, h = N / 2, k = h / SLAB, mk = () => { const c = document.createElement('canvas'); c.width = c.height = N; return [c, c.getContext('2d')]; }, [a, x] = mk(), [m, y] = mk(), r = RNG(4);
  x.fillStyle = '#23282c'; x.fillRect(0, 0, N, N); for (let i = 0; i < 2600; i++) { const p = r() * N, q = r() * N, w = 20 + r() * 260, v = r(); x.fillStyle = v < .5 ? `rgba(62,72,78,${.03 + r() * .05})` : v < .93 ? `rgba(8,10,12,${.04 + r() * .06})` : `rgba(96,84,70,${.02 + r() * .05})`; x.save(); x.translate(p, q); x.rotate(.35 + (r() - .5) * .16); x.fillRect(-w / 2, 0, w, 1 + r() * 4); x.restore(); }
  for (let i = 0; i < 90; i++) { x.strokeStyle = `rgba(150,160,166,${.04 + r() * .1})`; x.lineWidth = .6 + r(); const p = r() * N, q = r() * N, t = r() * TAU, l = 20 + r() * 120; x.beginPath(); x.moveTo(p, q); x.lineTo(p + Math.cos(t) * l, q + Math.sin(t) * l); x.stroke(); } y.fillStyle = '#000'; y.fillRect(0, 0, N, N);
  const both = f => { x.strokeStyle = x.fillStyle = '#c99a4a'; f(x); y.strokeStyle = y.fillStyle = '#fff'; f(y); }, shadow = f => { x.save(); x.strokeStyle = 'rgba(0,0,0,.6)'; x.translate(1.5, 1.5); f(x); x.restore(); }, ring = (R, w) => { const f = c => { c.lineWidth = w; c.beginPath(); c.arc(h, h, R * k, 0, TAU); c.stroke(); }; shadow(f); both(f); }, S = N / 1536;
  if (lv > 0) { for (let i = 1; i <= lv; i++) { ring(RG[i], 7 * S); ring(RG[i] - .012, 2 * S); } ring(.062, 3 * S); ring(.2, 2 * S);
    RINGOF.forEach((e, i) => { const t = i / 6 * TAU - PI / 2, R = RG[1] + .045; both(c => { c.lineWidth = 2.2 * S; c.beginPath(); c.moveTo(h + Math.cos(t) * .062 * k, h + Math.sin(t) * .062 * k); c.lineTo(h + Math.cos(t) * RG[1] * k, h + Math.sin(t) * RG[1] * k); c.stroke(); c.beginPath(); const u = t + TAU / 3; c.moveTo(h + Math.cos(t) * RG[1] * k, h + Math.sin(t) * RG[1] * k); c.lineTo(h + Math.cos(u) * RG[1] * k, h + Math.sin(u) * RG[1] * k); c.stroke(); }); void R; void e; });
    for (let i = 0; i < 72; i++) both(c => { const t = i / 72 * TAU, R = RG[1] + .006, L = i % 12 === 0 ? 0 : i % 6 ? .012 : .022; c.lineWidth = (i % 6 ? 2 : 3.4) * S; c.beginPath(); c.moveTo(h + Math.cos(t) * R * k, h + Math.sin(t) * R * k); c.lineTo(h + Math.cos(t) * (R + L) * k, h + Math.sin(t) * (R + L) * k); c.stroke(); });
    if (lv > 1) for (let i = 0; i < 12; i++) both(c => { const t = (i + .5) / 12 * TAU, R = (RG[1] + RG[2]) / 2 + .01, q = .011 * k, cx = h + Math.cos(t) * R * k, cy = h + Math.sin(t) * R * k, f = i / 12; c.lineWidth = 2 * S; c.beginPath(); c.arc(cx, cy, q, 0, TAU); c.stroke(); c.beginPath(); c.arc(cx, cy, q, t - PI / 2, t + PI / 2); c.ellipse(cx, cy, q, q * Math.abs(1 - 2 * f), t, PI / 2, -PI / 2, f < .5); c.fill(); });
    if (lv > 2) for (let i = 0; i < 60; i++) both(c => { const t = i / 60 * TAU, R = (RG[2] + RG[3]) / 2 + .002, cx = h + Math.cos(t) * R * k, cy = h + Math.sin(t) * R * k, q = (i % 5 ? .003 : .0075) * k; c.beginPath(); for (let j = 0; j < 8; j++) { const a2 = t + j / 8 * TAU, z = j % 2 ? q * .36 : q; c.lineTo(cx + Math.cos(a2) * z, cy + Math.sin(a2) * z); } c.fill(); }); }
  const T = (c, s) => { const t = new THREE.CanvasTexture(c); if (s) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }; return SL[lv] = { map: T(a, 1), metal: T(m) };
}
const MT = {}; export function slabMat(lv) { if (MT[lv]) return MT[lv]; const t = slabTex(lv), m = MT[lv] = new THREE.MeshStandardMaterial({ map: t.map, metalnessMap: t.metal, metalness: 1, roughness: .42, bumpMap: t.metal, bumpScale: -.4 }); m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\nroughnessFactor=mix(.62,.24,metalnessFactor);'); }; m.customProgramCacheKey = () => 'slab'; return m; }
// its face is a disc on y = 0 with radius SLAB
export function slabMesh(lv, k = 1) { const g = new THREE.CircleGeometry(SLAB * k, light() ? 64 : 128); g.rotateX(-PI / 2); const m = new THREE.Mesh(g, slabMat(lv)); m.receiveShadow = true; return m; }
// A singing bowl of beaten bronze, r wide at the rim. Open side up
export const bowlGeo = (r, n = 64) => { const p = [[0, .02], [.3, .02], [.46, .05], [.72, .22], [.92, .5], [1, .82], [1.02, .9], [.985, .905], [.965, .86], [.94, .8], [.87, .52], [.68, .26], [.44, .1], [.25, .065], [0, .06]]; const g = lathe(p.map(([a, b]) => [a * r, b * r * .92]), n), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), a = Math.atan2(z, x), q = 1 + .006 * noise3(a * 5, y / r * 9, 3); P.setX(i, x * q); P.setZ(i, z * q); } g.computeVertexNormals(); return g; };
export const bronze = () => M._bz ||= new THREE.MeshStandardMaterial({ color: 0xb9823e, roughness: .3, metalness: 1, normalMap: mat('plaster').normalMap, normalScale: new THREE.Vector2(.22, .22) });

const stoneUV = g => { const p = g.attributes.position, u = g.attributes.uv; for (let i = 0; i < p.count; i++) u.setXY(i, Math.abs(Math.atan2(p.getZ(i), p.getX(i))) * .32, p.getY(i) + Math.hypot(p.getX(i), p.getZ(i))); return g; };
export function tableModel(lv) {
  const g = new THREE.Group(), b = new Builder(), H = .84; if (!lv) { // only the foot is left, and something has been standing on it
    b.geo('dress', stoneUV(lathe([[0, 0], [.36, 0], [.36, .07], [.3, .1], [.22, .16], [.19, .3], [.19, .56], [.23, .68], [.3, .74], [.3, .8], [0, .8]], 40)), 0, 0, 0, { c: [.62, .61, .57] }); b.build(g); return g; }
  b.geo('dress', stoneUV(lathe([[0, 0], [.36, 0], [.36, .07], [.3, .1], [.22, .16], [.19, .3], [.19, .56], [.23, .68], [.3, .74], [.34, .785], [0, .785]], 40)), 0, 0, 0, { c: [.62, .61, .57] }); b.build(g);
  add(g, lathe([[0, 0], [SLAB - .015, 0], [SLAB, .012], [SLAB, H - .797], [SLAB - .006, H - .791], [0, H - .791]], 72), std(0x2b3135, .6), 0, .79, 0); const s = slabMesh(lv); s.position.y = H + .001; g.add(s); add(g, new THREE.TorusGeometry(SLAB - .002, .006, 8, 72), M.brass(), 0, H - .018, 0, PI / 2);
  add(g, bowlGeo(.075, 40), bronze(), .29, H, -.23); const gems = new THREE.Group(); g.add(gems); RINGOF.forEach((e, i) => { const t = i / 6 * TAU - PI / 2, m = add(gems, new THREE.SphereGeometry(.013, 18, 10, 0, TAU, 0, PI / 2), new THREE.MeshStandardMaterial({ color: EL[e].c, roughness: .12, emissive: EL[e].c, emissiveIntensity: .2 }), Math.cos(t) * RG[1], H + .001, Math.sin(t) * RG[1]); m.castShadow = false; });
  const cs = [[-.36, -.2, .09], [-.41, -.1, .06], [.4, .12, .075]], fl = cs.map(([x, z, h]) => { const cb = new Builder(); Props.candle(cb, x, H, z, h); cb.build(g); const f = Props.FLAME(); f.position.set(x, H + h + .008, z); g.add(f); return f; }), L = new THREE.PointLight(0xffa860, 0, 5, 1.6); L.position.set(0, H + .35, 0); g.add(L);
  g.userData.tick = (t, dt, night) => { fl.forEach((f, i) => { f.scale.set(1, 1 + .22 * noise3(t * 7, i * 5, 0), 1); f.visible = night > .3; }); L.intensity = clamp(night) * 2.2 * (.9 + .15 * noise3(t * 5, 2, 0)); gems.children.forEach((m, i) => { m.material.emissiveIntensity = .15 + (.35 + .9 * night) * (.5 + .5 * Math.sin(t * .9 - i * TAU / 6)); }); }; return g;
}
const std = (c, r = .6, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m }); void V3;
