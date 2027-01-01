// The people who work for you, with their tools in their hands: filing at the bench, a stone held to the wheel, the iron in the fire,
// small cogs going into a clock, a plane on a board. Like smith.js, everything is measured from the feet of whoever works:
// x to their left, y up, z the way they face. When there is nothing to do, the tools are put away (staffui.js).
import { THREE, PI, TAU, V3, clamp, lerp, smooth } from './core.js';
import { smith$reach as reach } from './core.js';

const UP = V3(0, 1, 0), qa = new THREE.Quaternion(), qb = new THREE.Quaternion(), MT = {}, std = (k, o) => MT[k] ||= new THREE.MeshStandardMaterial(o);
const steel = () => std('steel', { color: 0x9a9da2, roughness: .38, metalness: .95 }), iron = () => std('iron', { color: 0x35332f, roughness: .62, metalness: .8 }), brass = () => std('brass', { color: 0xd8a848, roughness: .3, metalness: 1 }), gold = () => std('gold', { color: 0xffc860, roughness: .22, metalness: 1 }), pale = () => std('pale', { color: 0xc79a62, roughness: .7 }), dark = () => std('dark', { color: 0x5a3820, roughness: .6 });
const GEM = [0x2f62d8, 0xc02038, 0x1f9a58, 0x8a48c8, 0xe0a030];
const put = (g, geo, m, x = 0, y = 0, z = 0, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; g.add(o); return o; };
const cyl = (a, b, h, n = 10) => new THREE.CylinderGeometry(a, b, h, n), box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const aim = (o, p, d, roll = 0) => { o.position.copy(p); o.quaternion.setFromUnitVectors(UP, d); if (roll) o.quaternion.multiply(qa.setFromAxisAngle(UP, roll)); };
function cog(r, n, w) { const s = new THREE.Shape(); for (let i = 0; i <= n * 4; i++) { const a = i / (n * 4) * TAU, q = i % 4 < 2 ? r : r * .84; i ? s.lineTo(Math.cos(a) * q, Math.sin(a) * q) : s.moveTo(q, 0); } const h = new THREE.Path(); h.absarc(0, 0, r * .3, 0, TAU, true); s.holes.push(h); return new THREE.ExtrudeGeometry(s, { depth: w, bevelEnabled: false, curveSegments: 8 }).rotateX(-PI / 2); }

// Each kind of work: make() builds the tools, move(t, dt) says where the hands are. Heights are in metres in the room
const KIND = {
  // a ring on the bench pin, and a file. Every now and then it is held up to the light
  bench: {
    make(w) { const f = w.file = new THREE.Group(); put(f, cyl(.0105, .0085, .092, 12), w.o.handle || dark(), 0, -.012); put(f, cyl(.0085, .0105, .012, 12), brass(), 0, .036); put(f, box(.0115, .165, .0036), steel(), 0, .122); w.g.add(f); w.ring = put(w.g, new THREE.TorusGeometry(.0115, .0021, 8, 28), gold()); w.ring.scale.setScalar(1.15); },
    move(w, t) {
      const c = t % 13, L = smooth(7.4, 8.2, c) * (1 - smooth(11.6, 12.4, c)), P = V3(-.02, w.y(.905), .47).lerp(V3(.015, w.y(1.13), .335), L), n = Math.floor(t / 13); const d = V3(.3, -.1 + .05 * Math.sin(n * 2.1), .95).normalize(), a = t * TAU * 1.45, s = Math.sin(a), on = 1 - smooth(0, .25, L);
      w.ring.position.copy(P); w.ring.rotation.set(PI / 2 - .5 + L * (1.1 + .5 * Math.sin(t * 1.4)), 0, n * .9 + (1 - L) * Math.floor(t * .5) * .4); w.L(V3(P.x + .05, P.y - .012, P.z - .034), V3(-.72, .28, .6), V3(.75, -.6, -.4));
      const T = P.clone().add(V3(0, .012, 0)).addScaledVector(d, -.155 + .042 * s * on).lerp(V3(-.2, w.y(.965), .36), smooth(.05, .7, L)); aim(w.file, T, d, .2); w.R(T, d, V3(-.8, -.55, -.35)); w.nod = lerp(.36, .22, L); if (on > .9 && s > .2 && w.s0 <= .2) w.o.snd?.('filing', .55); w.s0 = s;
    },
  },
  // a stone on its stick, held against the turning wheel
  wheel: {
    make(w) { const f = w.dop = new THREE.Group(); put(f, cyl(.0042, .0052, .125, 10), pale(), 0, -.0705); put(f, cyl(.0062, .0045, .012, 10), dark(), 0, -.004); const c = GEM[Math.floor(Math.random() * GEM.length)]; put(f, new THREE.OctahedronGeometry(.0088, 1), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: .25, roughness: .06, metalness: .1, flatShading: true }), 0, .007); w.g.add(f); },
    move(w, t, dt) {
      const c = t % 11, L = smooth(7.6, 8.4, c) * (1 - smooth(10.1, 10.8, c)), P = V3(.015 + .05 * Math.sin(t * 1.25), w.y(.921), .475 + .022 * Math.sin(t * .83)).lerp(V3(.0, w.y(1.17), .33), L); const d = V3(.16 + .1 * Math.sin(Math.floor(t / 2.6)), -.8, .58).lerp(V3(.35, .85, .4), L).normalize(), H = P.clone().addScaledVector(d, -.066);
      aim(w.dop, P, d, t * .15 + L * t * .9); w.R(H, d, V3(-.85, -.45, -.3)); w.L(H.clone().add(V3(.052, -.004 - .02 * L, -.012)), V3(-.75, -.2, .62), V3(.85, -.5, -.3)); w.nod = lerp(.4, .1, L); const b = w.p.b, u = Math.sin(t * 5.2); b.ftR.rotation.x += .1 + .13 * u; b.shR.rotation.x -= .03 * u; w.o.spin?.(dt * (7 - 2 * L)); if ((w.gr = (w.gr || 0) - dt) < 0 && L < .05) { w.gr = .32; w.o.snd?.('grinding', .5); }
    },
  },
  // a long iron in the coals
  furnace: {
    make(w) { const f = w.rod = new THREE.Group(), n = w.o.far * w.k; put(f, cyl(.0085, .0085, n, 10), iron(), 0, n / 2 - .1); put(f, new THREE.TorusGeometry(.026, .006, 8, 20), iron(), 0, -.125); const tip = put(f, cyl(.007, .0088, .15, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, .55, .08) }), 0, n - .17); tip.castShadow = false; put(f, box(.075, .012, .012), iron(), .03, n - .1); w.len = n - .1; w.g.add(f); },
    move(w, t, dt) {
      const c = t % 15, L = smooth(8.6, 9.6, c) * (1 - smooth(13.2, 14.4, c)), on = 1 - L, tip = V3(.05 * Math.sin(t * 1.15) * on, w.y(.955) + .02 * Math.sin(t * 2.3) * on, w.o.far * w.k), R0 = V3(-.10, w.y(1.05), .30), d = tip.clone().sub(R0).normalize(), sl = (.055 * Math.sin(t * 2.1) - .03) * on - .2 * L, T = tip.clone().addScaledVector(d, -w.len + sl);
      aim(w.rod, T, d, .5 * Math.sin(t * 1.15) * on); w.R(T, d, V3(-.9, -.5, -.3)); w.L(T.clone().addScaledVector(d, .27), d, V3(.8, -.7, -.1)); const b = w.p.b; b.spine.rotation.x += .05 + .05 * Math.sin(t * 2.1) * on - .1 * L; w.nod = lerp(.2, .06, L); if (on > .9) { if ((w.pf = (w.pf || 0) - dt) < 0) { w.pf = .12 + Math.random() * .25; w.o.puff?.(w.p.root.localToWorld(tip.clone())); } if ((w.sn = (w.sn || 1) - dt) < 0) { w.sn = 1.5 + Math.random(); w.o.snd?.('coals', .6); } }
    },
  },
  // tweezers: a cog from the tray, into the clock, and a turn to settle it
  clocks: {
    make(w) {
      const m = w.mv = new THREE.Group(); put(m, cyl(.05, .054, .016, 24), dark(), 0, .008); put(m, cyl(.043, .043, .0035, 40), brass(), 0, .018); for (const [x, z, r, n] of [[.012, .008, .019, 22], [-.017, -.006, .013, 16], [.002, -.022, .009, 12]]) { const q = put(m, cog(r, n, .0022), gold(), x, .0205 + r * .12, z); (w.cg ||= []).push([q, r]); } w.g.add(m); const tr = put(w.g, cyl(.036, .032, .008, 24), brass(), -.15, w.y(.8665), .455); tr.receiveShadow = true;
      const f = w.tw = new THREE.Group(); for (const s of [-1, 1]) put(f, box(.0032, .118, .0052), steel(), s * .0042, .022, 0, 0, s * .036); put(f, box(.009, .016, .0056), steel(), 0, -.04); w.g.add(f); w.bit = put(w.g, cog(.0072, 12, .0018), gold());
    },
    move(w, t) {
      const C = V3(.015, w.y(.862), .5); w.mv.position.copy(C); const c = t % 5.2, go = smooth(1.0, 2.0, c) * (1 - smooth(4.3, 5.1, c)), A = V3(-.15, w.y(.878), .455), n = Math.floor(t / 5.2), B = C.clone().add(V3(.014 * Math.cos(n * 2.2), .028, .014 * Math.sin(n * 2.2))), P = A.lerp(B, go); P.y += .055 * Math.sin(go * PI) + .006 * Math.sin(t * 9) * (c > .3 && c < .8 ? 1 : 0); const tw = c > 2.2 && c < 4.2 ? Math.sin((c - 2.2) * 5) * .5 : 0, d = V3(.3, -.84, .44).normalize(), T = P.clone().addScaledVector(d, -.078);
      aim(w.tw, T, d, tw); w.R(T, d, V3(-.85, -.5, -.3)); w.L(C.clone().add(V3(.064, .022, -.02)), V3(-.7, -.25, .66), V3(.85, -.5, -.3)); w.bit.visible = c > .7 && c < 3.9; w.bit.position.copy(P).addScaledVector(d, .004); w.bit.rotation.y = tw * 2; for (const [q, r] of w.cg) q.rotation.y = (r > .015 ? 1 : -1.5) * t * .35; w.nod = .42 + .06 * Math.sin(t * .4); if (c > 2.05 && w.c0 <= 2.05) w.o.snd?.('tick'); w.c0 = c; const b = w.p.b; b.chest.rotation.x += .05;
    },
  },
  // a plane along a board, from the right to the left
  joinery: {
    make(w) {
      const y = w.y(.84), m = w.o.wood || pale(); w.bd = put(w.g, box(1.05, .034, .15), m, 0, y + .017, .5); w.bd.receiveShadow = true; for (const s of [-1, 1]) put(w.g, box(.022, .024, .06), dark(), s * .54, y + .012, .5);
      const f = w.pl = new THREE.Group(); put(f, box(.25, .052, .062), w.o.handle || dark(), 0, .026); put(f, box(.006, .085, .046), steel(), -.012, .075, 0, 0, .75); put(f, box(.045, .018, .04), dark(), -.026, .058, 0, 0, .6); put(f, cyl(.014, .018, .062, 12), dark(), .092, .08); put(f, box(.026, .09, .024), dark(), -.095, .09, 0, 0, -.22); w.g.add(f); w.cur = [];
      const curl = (n, r) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 18 }, (_, i) => { const a = i / 17 * n * TAU, q = r * (1 - i / 17 * .55); return V3(Math.cos(a) * q, Math.sin(a) * q, i * .0012); })), 34, .0032, 4); w.now = put(w.g, curl(1.6, .017), m); w.now.scale.z = 5; for (let i = 0; i < 9; i++) { const o = put(w.g, curl(1.2 + i % 3 * .4, .013 + i % 4 * .003), m, -.4 + (i * .37 % 1) * .85, y + (i % 3 ? .012 : .046), i % 3 ? .36 + (i * .61 % 1) * .045 : .47); o.rotation.set(i, i * 2.1, 0); o.scale.z = 4; o.visible = false; w.cur.push(o); }
    },
    move(w, t) {
      const c = (t * .47) % 1, y = w.y(.84) + .034, cut = c < .52, s = cut ? smooth(0, .52, c) : 1 - smooth(.56, .98, c), up = cut ? 0 : Math.sin(clamp((c - .54) / .44) * PI) * .035, x = lerp(-.29, .3, s), n = Math.floor(t * .47); w.pl.position.set(x, y + up, .5); w.pl.rotation.z = up * -1.4; const b = w.p.b, q = (s - .5) * 2; b.spine.rotation.x += .16; b.spine.rotation.y += .16 * q; b.chest.rotation.y += .12 * q; b.hips.position.x += .045 * q; b.spine.rotation.z -= .05 * q;
      w.R(V3(x - .105, y + up + .092, .497), V3(.24, .95, .06).normalize(), V3(-.75, -.35, -.55)); w.L(V3(x + .092, y + up + .093, .497), V3(.1, .98, .1).normalize(), V3(.85, -.35, -.35)); w.now.visible = cut && s > .06; w.now.position.set(x - .035, y + .066 + .012 * s, .5 - .02); w.now.scale.set(.5 + s * .8, .5 + s * .8, 5); w.now.rotation.z = -t * 5; for (let i = 0; i < 9; i++) w.cur[i].visible = i < (w.n0 ??= n, n - w.n0); w.nod = .3; if (cut && w.c0 > .5) w.o.snd?.('shave', .45); w.c0 = c;
    },
  },
  // the glassblower: the pipe in the fire, then up to the mouth. The bubble grows, the pipe never stops turning
  blow: {
    make(w) { const f = w.pp = new THREE.Group(), n = 1.18; put(f, cyl(.0095, .0095, n, 10), iron(), 0, n / 2); put(f, cyl(.012, .0095, .03, 10), brass(), 0, .015); put(f, cyl(.0155, .0155, .26, 12), pale(), 0, .27); w.gm = new THREE.MeshStandardMaterial({ color: 0xffb060, emissive: 0xff6a18, emissiveIntensity: 2, roughness: .12, transparent: true, opacity: .92 }); w.bb = put(f, new THREE.LatheGeometry([[0, -.10], [.24, -.06], [.42, .12], [.78, .48], [1, .95], [.95, 1.35], [.66, 1.72], [.3, 1.92], [0, 1.98]].map(p => new THREE.Vector2(...p)), 26), w.gm, 0, n - .015); w.bb.castShadow = false; w.g.add(f); },
    move(w, t, dt) {
      const c = t % 19, up = smooth(4.6, 6.0, c) * (1 - smooth(11.4, 12.4, c)), sw = smooth(11.6, 12.6, c) * (1 - smooth(16.8, 17.8, c)), heat = 1 - Math.max(up, sw), g = smooth(6.2, 11.0, c) * (1 - smooth(18.0, 18.9, c)), hot = clamp(1 - smooth(4.6, 15, c) * .75 + smooth(17.6, 18.9, c));
      const M = V3(-.13, w.y(1.10), .10 + .04 * Math.sin(t * 1.3)).multiplyScalar(heat).addScaledVector(V3(.01, w.y(1.555), .185), up).addScaledVector(V3(-.10, w.y(1.16), .24), sw), d = V3(.10, .02, 1).multiplyScalar(heat).addScaledVector(V3(.50, -.62, .60), up).addScaledVector(V3(.45 + .20 * Math.sin(t * 2.1), -.80, .40), sw).normalize(), turn = t * 3.1;
      aim(w.pp, M, d, turn); const r = lerp(.028, .086, g); w.bb.scale.set(r * (1 + .02 * Math.sin(turn)), r * lerp(1.0, 1.12, sw), r * (1 - .02 * Math.sin(turn))); w.gm.emissiveIntensity = .12 + 2.0 * hot * hot; w.gm.opacity = lerp(.95, .60, g * (1 - hot * .6));
      const a = lerp(.24, .20, up); w.R(M.clone().addScaledVector(d, a), d, V3(-.9, -.6, -.2)); w.L(M.clone().addScaledVector(d, a + lerp(.30, .19, sw)), d, V3(.85, -.7, -.1)); const b = w.p.b; b.spine.rotation.x += .04 + .05 * up; w.nod = .16 * heat + .10 * up + .34 * sw; if (heat > .9 && (w.sn = (w.sn || 1) - dt) < 0) { w.sn = 1.6 + Math.random(); w.o.snd?.('coals', .45); }
    },
  },
  // a goblet against the cutting wheel: down onto the stone, a turn, the next cut, and now and then up to the light
  cutg: {
    make(w) { const f = w.gb = new THREE.Group(), m = new THREE.MeshStandardMaterial({ color: 0xcfe9ea, roughness: .05, metalness: .1, transparent: true, opacity: .5, envMapIntensity: 1.8, side: THREE.DoubleSide }), o = put(f, new THREE.LatheGeometry([[.040, 0], [.040, .003], [.006, .009], [.005, .06], [.014, .068], [.034, .088], [.041, .118], [.039, .160], [.036, .162], [.036, .118], [.028, .090], [0, .076]].map(p => new THREE.Vector2(...p)), 32), m); o.castShadow = false; w.g.add(f); },
    move(w, t, dt) {
      const c = t % 12, L = smooth(8.0, 8.9, c) * (1 - smooth(10.9, 11.7, c)), e = t % 1.6, press = smooth(.1, .35, e) * (1 - smooth(1.15, 1.45, e)) * (1 - L), n = Math.floor(t / 1.6), C = V3(w.o.wx || 0, w.y(w.o.wy || 1.10), (w.o.wz || .69) * w.k), d = V3(-.96, .10, -.26).lerp(V3(-.25, .92, -.1), L).normalize();
      const q = C.clone().add(V3(.105, .150, -.150).multiplyScalar(w.k)).add(V3(0, .022 * (1 - press), -.022 * (1 - press))).lerp(V3(.03, w.y(1.32), .36), L); aim(w.gb, q, d, n * TAU / 12 + L * t * .8); w.L(q.clone().addScaledVector(d, .012), d, V3(.85, -.6, -.25)); w.R(q.clone().addScaledVector(d, .135).add(V3(0, .01, -.03)), d.clone().negate(), V3(-.85, -.6, -.25)); w.nod = lerp(.36, .06, L); const b = w.p.b; b.spine.rotation.x += .07 * (1 - L);
      if (press > .5) { if ((w.pf = (w.pf || 0) - dt) < 0) { w.pf = .07; w.o.drip?.(w.p.root.localToWorld(C.clone().add(V3(0, .13, -.13)))); } if ((w.gr = (w.gr || 0) - dt) < 0) { w.gr = .34; w.o.snd?.('grinding', .42); } } w.o.spin?.(dt * 7);
    },
  },
};
export const SEATED = { bench: 1, wheel: 1, clocks: 1 }, WORKS = KIND, kit9 = { put, cyl, box, aim, steel, iron, brass, pale, dark, std }; // more kinds of work come from foodcrew.js

export class Work {
  constructor(p, kind, o = {}) { Object.assign(this, { p, o, kind, K: KIND[kind], k: 1 / p.root.scale.y, t: Math.random() * 40, nod: .3, s0: 0, c0: 0 }); this.g = new THREE.Group(); p.root.add(this.g); this.K.make(this); this.g.visible = false; p.smith = this; }
  y(v) { return v * this.k; }
  R(T, H, e) { this.miss = reach(this.p, 'R', T, H, e); }
  L(T, H, e) { this.miss2 = reach(this.p, 'L', T, H, e); }
  show(on) { if (this.g.visible === on) return; this.g.visible = on; this.p.grip = this.p.grip2 = on ? .92 : 0; }
  tick(dt, tk) { if (tk < .02) this.t += dt; this.K.move(this, this.t, tk < .02 ? dt : 0); }
}
