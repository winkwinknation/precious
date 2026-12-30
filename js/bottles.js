// Bottles for your belt, blown by yourself and filled with what grows in your garden. They stay yours: you fill them again before the next trip.
// Three of the six fillings are for drinking, and three are for splashing about. How the belt works is in fightkit.js, where such a bottle is called 'g:' and its element.
// S.gk.fl: [{ q: how good the bottle is, c: its colour, k: the filling, s: how strong (1 to 3), n: how many sips are left }]
import { THREE } from './core.js';
import { S, changed } from './state.js';
import { herbs, takeHerb, PLANT } from './herbs.js';
import { el, btn, toast } from './ui.js';
import { sfx } from './audio.js';

export const MAXF = 3, NEED = 2;
const pc = (s, a, b, c) => [a, b, c][s - 1];
// sip: you drink it. n: its name, d: what it does at each strength, c: the colour of the splash
export const FILL = {
  ember: { n: 'Ember water', c: [7, 2.6, .5], d: s => `You splash it about, and the ground burns for ${pc(s, 'three', 'four', 'five')} seconds.` },
  root: { n: 'Root water', c: [1.2, 4, .8], d: s => `Roots grow out of the ground and hold everything that stands there for ${pc(s, 'three', 'four', 'five')} seconds. Very large ones only get slower.` },
  storm: { n: 'Storm water', c: [2, 5, 8], d: s => `Lightning jumps between up to three of them${pc(s, '', ', and it hurts', ', and it hurts a lot')}.` },
  dawn: { n: 'Dawn water', sip: 1, c: [6, 4.6, 1.6], d: s => `You drink it, and it heals you: ${pc(s, 'a little', 'about half as much as a salve', 'almost as much as a salve')}.` },
  tide: { n: 'Tide water', sip: 1, c: [1, 4, 6], d: s => `You drink it, and for ${pc(s, 'eight', 'twelve', 'sixteen')} seconds you can step aside as often as you like.` },
  moon: { n: 'Moon water', sip: 1, c: [4, 3.4, 7], d: s => `You drink it, and everything around you slows down for ${pc(s, 'three', 'four', 'six')} seconds.` },
};
const L = () => S.gk?.fl || [], cap = f => f.q >= .85 ? 5 : f.q >= .65 ? 4 : 3;
export const have = () => L().length, ofKind = e => L().filter(f => f.k === e && f.n > 0), count = e => ofKind(e).reduce((a, f) => a + f.n, 0), kinds = () => Object.keys(FILL).filter(e => count(e) > 0), nameOf = e => FILL[e].n, colour = e => FILL[e].c;
export const strong = e => Math.max(1, ...ofKind(e).map(f => f.s));
export function take(e) { const f = ofKind(e).sort((a, b) => b.s - a.s)[0]; if (!f) return 0; f.n--; changed('wear'); return f.s; }
// Hangs a bottle on the belt. The worst one comes back when there are three already
export function hang(it, c) { const g = S.gk ||= {}; g.fl ||= []; let back = null; if (g.fl.length >= MAXF) { const i = g.fl.reduce((a, f, j) => f.q < g.fl[a].q ? j : a, 0); if (g.fl[i].q >= it.q) return false; back = g.fl.splice(i, 1)[0]; } g.fl.push({ q: it.q, c, k: back?.k || null, s: back?.s || 1, n: back?.n || 0, it }); changed('wear'); return { back: back?.it || null }; }

// ---------- in a fight ----------
export function sip(F, e) {
  const s = take(e), m = F.m; if (!s) return; if (e === 'dawn') F.mend = { t: 0, v: Math.min(F.max, pc(s, 14, 24, 38) * F.max / 100) }; if (e === 'tide') F.tin = { k: 'beacon', t: m.t + pc(s, 8, 12, 16) }, F.next = 0; if (e === 'moon' && m.beasts) m.beasts.slow = Math.max(m.beasts.slow || 0, m.t + pc(s, 3, 4, 6)); sfx('good'); toast(`${FILL[e].n}. ${{ dawn: 'It’s warm, all the way down.', tide: 'Your feet hardly touch the ground.', moon: 'Everything around you gets slow and quiet.' }[e]}`, 'good', 2600);
}
// What you see of it: roots that grow out of the ground, a burning puddle, and lightning from one to the next. m.bfx: [{ g, t, T, up(k, t) }]
let RM = null, FM = null, BM = null, FT = null;
const show = (m, g, T, up) => { m.scene.add(g); (m.bfx ||= []).push({ g, t: 0, T, up }); up(0, 0); };
export function tick(m, dt) { if (!m.bfx?.length) return; m.bfx = m.bfx.filter(q => { q.t += dt; if (q.t < q.T) { q.up(q.t / q.T, q.t); return true; } m.scene.remove(q.g); q.g.traverse(o => o.geometry?.dispose()); return false; }); }
const ease = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);
function roots(m, p, y, T) {
  RM ||= new THREE.MeshStandardMaterial({ color: 0x5a4a28, roughness: .95 }); const g = new THREE.Group(), L = []; g.position.set(p.x, y - .04, p.z);
  for (let i = 0; i < 15; i++) { const a = i / 15 * 6.283 + Math.random() * .4, r0 = .25 + (i % 3) * .55 + Math.random() * .2, h = .55 + Math.random() * .55, b = a + 1.2 + Math.random() * 1.3, P = []; for (let j = 0; j <= 6; j++) { const t = j / 6, w = .34 * t * t + .05 * Math.sin(t * 9 + i); P.push(new THREE.Vector3(Math.cos(b) * w + Math.cos(b + 1.6) * .10 * Math.sin(t * 6.3), h * Math.sin(t * 1.9) * .95, Math.sin(b) * w + Math.sin(b + 1.6) * .10 * Math.sin(t * 6.3))); } const c = new THREE.CatmullRomCurve3(P), geo = new THREE.TubeGeometry(c, 14, .045, 6), A = geo.attributes.position, v = new THREE.Vector3(), q = new THREE.Vector3(); for (let j = 0; j <= 14; j++) { c.getPointAt(j / 14, q); const k = 1 - j / 14 * .88; for (let n = 0; n <= 6; n++) { const I = j * 7 + n; v.fromBufferAttribute(A, I).sub(q).multiplyScalar(k).add(q); A.setXYZ(I, v.x, v.y, v.z); } } geo.computeVertexNormals(); const o = new THREE.Mesh(geo, RM); o.position.set(Math.cos(a) * r0, 0, Math.sin(a) * r0); if (m.d(p.x + o.position.x, y + .3, p.z + o.position.z) > -.08) continue; o.castShadow = true; o.userData.d = r0 * .16 + Math.random() * .08; L.push(o); g.add(o); }
  show(m, g, T + .5, (k, t) => { for (const o of L) { const u = ease((t - o.userData.d) / .3) * (1 - ease((t - T) / .5)); o.scale.set(.5 + u * .5, Math.max(.001, u), .5 + u * .5); o.rotation.y = (1 - u) * 1.6; } });
}
function tongueTex() { const c = document.createElement('canvas'); c.width = 64; c.height = 96; const x = c.getContext('2d'), D = x.createImageData(64, 96); for (let j = 0; j < 96; j++) for (let i = 0; i < 64; i++) { const v = 1 - j / 95, bend = Math.sin(v * 4.2) * .16 * v, w = (.30 + .45 * Math.sin(Math.min(1, v * 1.7 + .25) * 1.57)) * Math.pow(1 - v, .75), u = Math.abs((i / 63 - .5) * 2 - bend), k = Math.max(0, 1 - u / Math.max(.02, w)), a = Math.min(1, k * 1.5) * Math.min(1, v * 7) * (1 - v * .4), q = (j * 64 + i) * 4; D.data[q] = 255 * a; D.data[q + 1] = 255 * a * (.18 + .55 * k * (1 - v * .7)); D.data[q + 2] = 255 * a * k * k * .28 * (1 - v); D.data[q + 3] = 255; } x.putImageData(D, 0, 0); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function puddle(m, p, y, T) {
  if (!FT) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); for (let i = 0; i < 46; i++) { const a = i * 2.4, r = Math.sqrt(i / 46) * 44, s = 10 + (i * 7) % 13, X = 64 + Math.cos(a) * r, Y = 64 + Math.sin(a) * r, G = x.createRadialGradient(X, Y, 0, X, Y, s); G.addColorStop(0, `rgba(255,${120 + (i * 37) % 110},40,.42)`); G.addColorStop(1, 'rgba(255,60,0,0)'); x.fillStyle = G; x.fillRect(0, 0, 128, 128); } FT = new THREE.CanvasTexture(c); FT.colorSpace = THREE.SRGBColorSpace; }
  FM ||= [new THREE.MeshBasicMaterial({ map: FT, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, fog: false }), new THREE.MeshBasicMaterial({ map: tongueTex(), color: new THREE.Color(2.6, 2.1, 1.7), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })];
  const g = new THREE.Group(), d = new THREE.Mesh(new THREE.PlaneGeometry(3.7, 3.7), FM[0].clone()); d.rotation.x = -Math.PI / 2; d.position.y = .025; g.add(d); g.position.set(p.x, y, p.z); const tongue = new THREE.PlaneGeometry(.46, .72).translate(0, .33, 0), N = 34, I = new THREE.InstancedMesh(tongue, FM[1], N), O = new THREE.Object3D(), Q = []; for (let i = 0; i < N; i++) { const a = i * 2.4, r = Math.sqrt((i + .5) / N) * 1.5, x = Math.cos(a) * r, z = Math.sin(a) * r; Q.push({ x, z, k: m.d(p.x + x, y + .3, p.z + z) > -.05 ? 0 : 1.25 - r * .42, f: 7 + (i % 5), o: i * 1.7 }); } I.frustumCulled = false; g.add(I);
  show(m, g, T, (k, t) => { const u = ease(t / .3) * (1 - ease((t - T + .8) / .8)); d.material.opacity = u * (.85 + .15 * Math.sin(t * 13)); Q.forEach((q, i) => { const s = q.k * u * (.72 + .28 * Math.sin(t * q.f + q.o)); O.position.set(q.x + Math.sin(t * 3 + q.o) * .04, .01, q.z); O.rotation.set(0, Math.atan2(m.camera.position.x - p.x - q.x, m.camera.position.z - p.z - q.z), Math.cos(t * 4.3 + q.o) * .16); O.scale.set(Math.max(.001, s) * (i % 2 ? 1 : -1), Math.max(.001, s * (1 + .3 * Math.sin(t * q.f * 1.3 + q.o))), Math.max(.001, s)); O.updateMatrix(); I.setMatrixAt(i, O.matrix); }); I.instanceMatrix.needsUpdate = true; });
}
function bolt(m, a, b) {
  BM ||= [new THREE.MeshBasicMaterial({ color: new THREE.Color(5, 9, 14), fog: false }), new THREE.MeshBasicMaterial({ color: new THREE.Color(.5, 1.3, 2.6), transparent: true, opacity: .5, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })]; const g = new THREE.Group(), F = [];
  for (let f = 0; f < 3; f++) { const P = [], n = 9, q = new THREE.Group(); for (let i = 0; i <= n; i++) { const u = i / n, w = i && i < n ? .16 : 0; P.push(new THREE.Vector3(a.x + (b.x - a.x) * u + (Math.random() - .5) * w * 2, a.y + (b.y - a.y) * u + (Math.random() - .5) * w * 2, a.z + (b.z - a.z) * u + (Math.random() - .5) * w * 2)); } const c = new THREE.CurvePath(); for (let i = 0; i < n; i++) c.add(new THREE.LineCurve3(P[i], P[i + 1])); q.add(new THREE.Mesh(new THREE.TubeGeometry(c, 36, .014, 5), BM[0]), new THREE.Mesh(new THREE.TubeGeometry(c, 36, .06, 6), BM[1])); q.visible = false; F.push(q); g.add(q); }
  show(m, g, .42, (k, t) => F.forEach((q, i) => { q.visible = Math.floor(t / .07) % 3 === i && !(t > .28 && t < .33); }));
}
// Where a splash has landed. L: whoever stands near enough
export function splash(F, q, p, y, near, V3) {
  const m = F.m, B = m.beasts, e = q.k.slice(2), s = q.s, wake = b => { if (b.st === 'stand' || b.st === 'roam') B.wake(b); };
  if (e === 'ember') { sfx('ignite'); puddle(m, p, y, pc(s, 3, 4, 5)); (m.blaze ||= []).push({ p: V3(p.x, y, p.z), t: 6 - pc(s, 3, 4, 5), k: pc(s, .8, 1, 1.25) }); }
  if (e === 'root') { sfx('creak', .7); roots(m, p, y, pc(s, 3, 4, 5)); for (let i = 0; i < 26; i++) { const a = i / 26 * 6.283, r = .3 + Math.random() * 1.9; m.dust.add(p.x + Math.cos(a) * r, y + .05, p.z + Math.sin(a) * r, 0, .7 + Math.random(), 0, { life: .9, size: .10, size1: .26, c: [.34, .42, .18], a: .55, drag: 2 }); } for (const b of near(2.4)) { const big = b.big || b.boss; b.cold = Math.max(b.cold || 0, m.t + pc(s, 3, 4, 5)); b.ck = Math.max(b.ck || 0, big ? .35 : .94); wake(b); } }
  if (e === 'storm') { sfx('spark9'); sfx('boom2', .3); m.kick = .4; const T = near(4.5).sort((a, b) => Math.hypot(a.p.x - p.x, a.p.z - p.z) - Math.hypot(b.p.x - p.x, b.p.z - p.z)).slice(0, 3); let from = { x: p.x, y: y + .2, z: p.z }; bolt(m, { x: p.x + Math.random() - .5, y: y + 2.6, z: p.z + Math.random() - .5 }, from); for (const b of T) { const to = { x: b.p.x, y: b.p.y + .7, z: b.p.z }; bolt(m, from, to); for (let i = 0; i <= 16; i++) { const u = i / 16, w = Math.sin(u * Math.PI) * .25; m.sparks.add(from.x + (to.x - from.x) * u + (Math.random() - .5) * w, from.y + (to.y - from.y) * u + (Math.random() - .5) * w, from.z + (to.z - from.z) * u + (Math.random() - .5) * w, 0, 0, 0, { life: .28, size: .06, c: [3, 7, 11], drag: 1 }); } b.hp -= F.power() * pc(s, .7, 1, 1.4) * (b.chill || 1); b.jolt = 1; if (b.hp <= 0) B.kill(b); else wake(b); from = to; } }
}

// ---------- before you set out ----------
// The part of the window at a dungeon's door, and at the head of the shaft. What fits in is shown right below the bottle, because a second window would close the first
let openF = null;
export function rows(P, draw) {
  const F = L(); if (!F.length) return []; const H = herbs(), by = e => Object.keys(H).filter(k => PLANT[k]?.e === e && H[k].n >= NEED).sort((a, b) => PLANT[a].t - PLANT[b].t), any = Object.keys(FILL).some(e => by(e).length); if (!F.includes(openF) || !any) openF = null;
  return [P.h4(`Your glass bottles, ${F.length} of ${MAXF}`), el('p', 'note', `You fill them with ${NEED} plants of one kind from your garden. The rarer the plant is, the stronger it gets.${any ? '' : ' You haven’t got two plants of a kind at the moment.'}`), ...F.flatMap(f => {
    const has = f.k && f.n, now = openF === f; return [P.rows(P.row(has ? `${FILL[f.k].n}, ${f.n} of ${cap(f)}` : 'An empty bottle', has ? FILL[f.k].d(f.s) : `There is room for ${cap(f)} sips in it.`, null, btn(now ? 'Never mind' : has ? 'Fill it again' : 'Fill it', () => { openF = now ? null : f; draw(); }, { pri: !has && !now, off: !any })),
      ...(now ? Object.keys(FILL).flatMap(e => by(e).map(k => { const s = Math.min(3, PLANT[k].t), r = P.row(PLANT[k].n, `${FILL[e].n}. ${FILL[e].d(s)} You have ${H[k].n}.`, null, btn('Fill it with this', () => { takeHerb(k, NEED); Object.assign(f, { k: e, s, n: cap(f) }); openF = null; hooks.hang?.('g:' + e); changed('garden'); changed('wear'); sfx('leaf'); draw(); }, { pri: 1 })); r.style.marginLeft = '26px'; return r; })) : []))];
  }), openF && openF.k && openF.n ? el('p', 'note', 'What is still in the bottle gets poured away.') : null].filter(Boolean);
}
export const hooks = { hang: null };