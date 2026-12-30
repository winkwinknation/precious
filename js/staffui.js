// The people who work for you, as you see them: the board in the Commons Hall, the windows where you tell them what to do, and where they stand while they do it. The rules are in staff.js.
import { THREE, V3, PI, clamp, smooth } from './core.js';
import { S, DESIGNS, fitOf, changed } from './state.js'; import * as Town from './townlife.js';
import { GEMS } from './gems.js';
import { mainSlots } from './designs.js';
import { boards, logs, woodN, WK } from './timber.js';
import { Person, pending, CAST } from './people.js';
import { el, btn, crowns, toast, close, talk, thumb } from './ui.js';
import { sheet, row, rows, grid, empty, kit, pic } from './panels.js';
import { sfx } from './audio.js';
import * as C from './staff.js'; import * as Gw from './glasscrew.js'; import { CUTT } from './glass.js'; import { golem } from './golemkit.js'; import * as GO from './golem.js'; import * as Sw from './spellwork.js'; import { ground, ELSE } from './city.js'; import { Smith } from './smith.js';  import { M } from './craft_smelt.js';

import { TAU, lerp } from './core.js';
import { reach } from './smith.js';
// ---- worker.js
const $worker = (() => {
// The people who work for you, with their tools in their hands: filing at the bench, a stone held to the wheel, the iron in the fire,
// small cogs going into a clock, a plane on a board. Like smith.js, everything is measured from the feet of whoever works:
// x to their left, y up, z the way they face. When there is nothing to do, the tools are put away (staffui.js).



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
const SEATED = { bench: 1, wheel: 1, clocks: 1 };

class Work {
  constructor(p, kind, o = {}) { Object.assign(this, { p, o, kind, K: KIND[kind], k: 1 / p.root.scale.y, t: Math.random() * 40, nod: .3, s0: 0, c0: 0 }); this.g = new THREE.Group(); p.root.add(this.g); this.K.make(this); this.g.visible = false; p.smith = this; }
  y(v) { return v * this.k; }
  R(T, H, e) { this.miss = reach(this.p, 'R', T, H, e); }
  L(T, H, e) { this.miss2 = reach(this.p, 'L', T, H, e); }
  show(on) { if (this.g.visible === on) return; this.g.visible = on; this.p.grip = this.p.grip2 = on ? .92 : 0; }
  tick(dt, tk) { if (tk < .02) this.t += dt; this.K.move(this, this.t, tk < .02 ? dt : 0); }
}
return { SEATED, Work };
})();
const { Work } = $worker;

const { WHO, POST, PK } = C, name = p => WHO[p.id].n, short = p => name(p).split(' ')[0], He = p => p.gm ? 'It' : WHO[p.id].f ? 'She' : 'He', his = p => p.gm ? 'its' : WHO[p.id].f ? 'her' : 'his', him = p => p.gm ? 'it' : WHO[p.id].f ? 'her' : 'him', win = (p, t) => p.gm ? C.GM.talk(p) : person(p, t), low = t => t[0].toLowerCase() + t.slice(1);
let G = null; export const bind = g => { G = g; g.pip = askPip; g.pipNote = pipNote; Town.annex.commons = { arrive() { }, use(id) { if (id === 'hire') board(); else if (id === 'box') box(); } }; C.hooks.up = p => { sfx('done'); toast(`${name(p)} is level ${p.lv} now.${C.dueP(p) ? ` Talk to ${him(p)}: ${He(p).toLowerCase()} has learned something new.` : ''}`, 'good', 7000); }; };

// ---------- how they look in a window ----------
const specOf = id => WHO[id].kid ? CAST[id] : C.lookSpec(id), tall = id => specOf(id).h || 1; export const face = id => { let g = null; const make = () => { if (g) return g; g = new THREE.Group(); const p = new Person(specOf(id), g); p.place(0, 0, 0, .32); p.update(.016); p.detail(0); return g; }; return thumb('crew' + id, make, { ready: () => !!make() && !pending.n, cam: { from: V3(.04, 1.6 * tall(id), 1.55), to: V3(0, 1.53 * tall(id), 0), dim: .42 } }); };
const bar = (n, v, max, txt) => { const f = el('i'); f.style.width = Math.round(clamp(v / max) * 100) + '%'; if (v / max < .3) f.className = 'lo'; return el('div', '', el('span', '', n), el('div', 'meter', f), el('b', '', txt ?? String(Math.round(v)))); };
const sums = p => { const sell = C.kindOf(p) === 'sell'; return el('div', 'bars', sell ? bar('Selling', p.trade, 10) : bar('Skill', p.hand, 10), bar('Speed', p.pace, 10), sell ? null : bar('Selling', p.trade, 10)); };
const what = p => !C.here(p) ? `Away on a course until day ${p.away}` : !p.post ? 'Has nothing to do' : POST[p.post].g === 'sell' ? S[p.post].length ? 'Behind the counter' : 'There is nothing on display' : p.why || 'At work', where = p => p.post ? POST[p.post].n : 'No place yet';
const sellQ = p => { const w = C.kindOf(p) === 'sell'; return w ? `Sells for about ${Math.round((clamp(.8 + .017 * p.trade, .8, 1.08) + .06) * 100)}% of the price` : `Judged about ${Math.round(C.qual({ ...p, post: p.post || p.k }) * 100)}`; };

// The box by the door: money for whoever has a bad winter
function box() {
  const T = S.crew && C.crew(), was = S.seen.box || 0, done = was === S.day, c = Math.max(50, Math.round(Math.min(5000, S.money * .01) / 50) * 50); void T; sheet('The winter box', '', () => [el('p', 'note', 'A wooden box with a slot in the lid. The money goes to families who can\u2019t pay for firewood or a doctor, and Tamsin counts it on the first day of every month.'), el('div', 'acts', btn(`Put in ${crowns(c)}`, () => { S.money -= c; S.seen.box = S.day; S.rep.renown += 1; changed('money'); sfx('coins', 4); close(true); toast('Tamsin saw that. She doesn\u2019t say anything, but she smiles at you.', 'good', 5000); }, { off: done || S.money < c, note: done ? 'You have already put something in today' : 'People hear about it', pri: 1 }), btn('Close', () => close()))], { size: 'small' });
}
// ---------- the board in the Commons Hall ----------
export function board() {
  if (!C.isOn()) return sheet('The board for people looking for work', '', () => [el('p', 'note', C.may() ? 'Tamsin is still putting the cards up. Come back tomorrow.' : 'There are cards on it from people who are looking for work. Tamsin only gives out names to members of the Guild who have the rank of Journeyman and a shop of their own.'), el('div', 'acts', btn('Close', () => close()))], { size: 'small' });
  C.refresh(); const A = C.crew(); sheet('People looking for work', `${C.staffN()} of ${C.room4()} work for you. New cards in ${Math.max(1, A.next - S.day)} ${A.next - S.day > 1 ? 'days' : 'day'}`, draw => [
    el('p', 'note', 'You pay three days\u2019 wages when you take somebody on, and then their wage every morning. They work while you are up and about.'), C.staffN() >= C.room4() ? el('p', 'warn', 'You can\u2019t take on anybody else at the moment. Each new rank in the Guild lets you have two more people, and there are skills for it as well.') : null,
    A.pool.length ? el('div', 'crew', A.pool.map(p => el('div', 'who', face(p.id), el('div', '', el('b', '', name(p)), el('small', '', `${POST[p.k].j}, level ${p.lv}. ${crowns(C.wage(p))} a day`), sums(p), el('p', 'note', WHO[p.id].b), el('small', 'dim', `${sellQ(p)}${p.pk.length ? `. ${p.pk.map(k => PK[k][0]).join(', ')}` : ''}`), btn(`Talk to ${him(p)}`, () => meet(p), { pri: 1 }))))) : empty('There are no cards on the board today.'),
    el('div', 'acts', A.L.length ? btn('Your staff', () => home()) : null, btn('Close', () => close()))]);
}
function meet(p, seat) { /* seat: you went up to somebody who is sitting in the hall. Otherwise you came from the board, and go back to it */ const c = C.fee(p), ok = C.staffN() < C.room4(); G.say(C.lookSpec(p.id), WHO[p.id].h, [{ t: `Take ${him(p)} on, ${crowns(c)}`, off: !ok || S.money < c, note: !ok ? 'You have no room for more people' : S.money < c ? 'You can\u2019t afford it' : `${crowns(C.wage(p))} a day after that`, fn: () => { if (!C.hire(p)) return; sfx('coins', 6); const w = p.post; G.say(C.lookSpec(p.id), w ? `Thank you! I\u2019ll go straight to ${low(POST[w].n)}, then. Come and tell me what you need.` : 'Thank you! Where do you want me?', [{ t: 'Show them what to do', fn: () => person(p) }, { t: 'See you there', fn: () => close(true) }]); } }, ...(seat && C.crew().pool.length > 1 ? [{ t: 'Ask who else is looking for work', note: 'Their cards are on the board on the back wall', fn: () => board() }] : []), { t: 'Not today', fn: () => seat ? close() : board() }]); }

// ---------- Pip, who has to be asked ----------
const the = k => low(POST[k].n), MIND = { stall: 'Mind the stall', shop: 'Mind the shop' };
function takePip(k) { const p = C.takePip(k); if (!p) return null; sfx('coins', 3); G.city?.folk('wick'); toast(`Pip minds ${the(k)} from now on, for ${crowns(C.PIPW)} a day.`, 'good', 6000); return p; }
function askPip() {
  const p = C.pip(); if (p) return person(p); const L = C.pipFree();
  if (!L.length) return G.say('wick', 'You\u2019ve got somebody for that already, haven\u2019t you? You can ask me when they\u2019ve gone. I\u2019m nearly always by the fountain.', [{ t: 'I will', bye: 1, fn: () => close(true) }]);
  G.say('wick', ['Really? With wages? Yes please! I\u2019ll sell whatever you put out for me. I won\u2019t go and fetch anything, because then nobody\u2019s watching the money.', 'I\u2019m not very good at haggling. When people offer less, I sort of just say yes. But I\u2019m cheap!'], [...L.map(k => ({ t: MIND[k], note: `${crowns(C.PIPW)} every morning`, fn: () => { if (takePip(k)) G.say('wick', 'I\u2019ll go there right now! You won\u2019t be sorry. Well, not very.', [{ t: 'Off you go', bye: 1, fn: () => close(true) }]); } })), { t: 'Not today', bye: 1, fn: () => close(true) }]);
}
// The row for him where nobody minds a counter
const pipRow = (k, draw) => row('Pip Wick', `He would mind ${the(k)} for ${crowns(C.PIPW)} a day. He sells what you put out, and that is all he does`, null, btn('Take him on', () => { if (takePip(k)) draw(); }, { pri: 1 }));
export const pipNote = (w, draw) => { const p = C.pip(), free = C.pipFree().includes(w); return !free ? null : p && p.post ? el('p', 'warn', `Nobody minds it when you are away, and then nothing is sold. Pip Wick is busy at ${the(p.post)}.`) : el('div', '', el('p', 'warn', 'Nobody minds it when you are away, and then nothing is sold.'), rows(p ? row('Pip Wick', 'He works for you and has nothing to do', null, btn('Send him here', () => { C.send(p, w); G.city?.folk('wick'); sfx('set'); draw(); }, { pri: 1 })) : pipRow(w, draw))); };

// ---------- everybody who works for you ----------
export function home() {
  const A = C.crew(); sheet('Your staff', `${C.isOn() ? `${C.staffN()} of ${C.room4()} people${C.pip() ? ' and Pip' : ''}. ` : ''}${A.L.length ? `${crowns(C.wages())} in wages every morning` : 'Nobody works for you yet'}`, draw => {
    const free = A.L.filter(p => !p.post), PF = C.pip() ? [] : C.pipFree();
    if (!C.isOn()) return [rows(...C.KIDAT.filter(k => POST[k].own()).map(k => { const p = C.at(k); return p ? row(POST[k].n, `${name(p)} minds it. ${what(p)}`, null, btn('Look', () => person(p))) : row(POST[k].n, 'Nobody minds it when you are away', null, free.length ? btn('Send Pip', () => { C.send(free[0], k); G.city?.folk('wick'); draw(); }) : null); }), ...PF.slice(0, 1).map(k => pipRow(k, draw))), el('p', 'note', 'Tamsin Reeve keeps a board for people who are looking for work. You can use it when you have the rank of Journeyman and a shop of your own.'), el('div', 'acts', btn('Close', () => close()))];
    return [S.money < C.wages() ? el('p', 'warn', 'You don\u2019t have enough money for tomorrow\u2019s wages. People who aren\u2019t paid three days running will leave.') : null,
      rows(...C.open().map(k => { const p = C.at(k); return row(POST[k].n, p ? `${name(p)}${p.kid ? '' : `, level ${p.lv}`}. ${what(p)}` : { stall: 'Nobody minds it when you are away', shop: 'Nobody minds it when you are away', stand: 'Hob Tanner minds it when you are away', armoury: 'Agnes Tanner minds it when you are away', show: 'Anselm Birk looks after it when you are away', gshow: 'Astrid Dorrit looks after it when you are away' }[k] || 'Nobody works here', p && !p.kid ? C.FEEL[C.feel(p)] : null, p ? btn('Look', () => person(p)) : canGo(k).length ? btn('Send somebody', () => pick(k)) : null); }), ...PF.slice(0, 1).map(k => pipRow(k, draw)), ...free.map(p => row(name(p), p.kid ? 'Has nothing to mind at the moment' : `${POST[p.k].j}, level ${p.lv}. Has nothing to do`, null, btn('Look', () => person(p), { pri: 1 })))),
      A.made || A.paid ? el('p', 'note', `Your staff have made ${A.made.toLocaleString('en-US')} ${A.made === 1 ? 'piece' : 'pieces'} so far, and you have paid ${crowns(A.paid)} in wages.`) : null,
      A.L.length > 1 ? el('div', 'acts', btn(`Supper for everybody, ${crowns(C.supper())}`, () => { if (C.treat()) { sfx('coins', 4); toast('You all have supper at the Drowned Lantern together. Everybody is in a better mood.', 'good', 6000); draw(); } }, { off: !C.canSup() || S.money < C.supper(), note: C.canSup() ? 'Everybody will be happier' : `Again on day ${(A.sup || 0) + 4}` })) : null,
      A.L.length && Sw.has('hearth') ? el('div', 'acts', Sw.hearth(draw, () => { for (const p of A.L) C.cheer(p, 5); })) : null,
      el('p', 'note', 'New people hang their cards on the board in the Commons Hall, on the east side of Market Square.'), el('div', 'acts', btn('Close', () => close()))];
  });
}
const canGo = k => C.crew().L.filter(p => !p.post && (!p.kid || C.KIDAT.includes(k)));
function pick(k) { sheet(`Who should go to ${low(POST[k].n)}?`, '', () => [rows(...canGo(k).map(p => row(name(p), p.kid ? 'Sells what you put out, and nothing more' : `${POST[p.k].j}, level ${p.lv}${p.k === k ? '' : POST[p.k].g === 'sell' && POST[k].g === 'sell' ? '' : `. ${He(p)} hasn\u2019t done this kind of work before, so ${He(p).toLowerCase()} will be slower and make more mistakes`}`, null, btn('Send', () => { C.send(p, k); sfx('set'); person(p); }, { pri: 1 })))), el('div', 'acts', btn('Back', () => home()))]); }

// ---------- one of them ----------
export function person(p, t = 'work') {
  if (!C.crew().L.includes(p)) return home(); if (p.kid) return pipSheet(p); sheet(name(p), `${POST[p.post || p.k].j}, level ${p.lv}. ${crowns(C.wage(p))} a day`, draw => {
    const T = [kit.tabs([['work', 'Work'], ['them', `About ${him(p)}`], ['learn', 'Training']], t, k => { t = k; draw(); })], due = C.dueP(p);
    if (due) T.push(el('div', 'now', el('b', '', `${short(p)} has learned something new`), el('p', '', 'Choose what you want to encourage. This stays for good.'), el('div', 'acts', due.map(k => btn(PK[k][0], () => { C.choose(p, k); sfx('done'); draw(); }, { pri: 1, note: PK[k][1] })))));
    if (t === 'work') T.push(...work(p, draw)); else if (t === 'them') T.push(...them(p, draw)); else T.push(...lessons(p, draw)); T.push(el('div', 'acts', btn('Your staff', () => home()), btn('Close', () => close()))); return T;
  });
}
function pipSheet(p) {
  sheet('Pip Wick', `${p.post === 'shop' ? 'Minds your shop' : p.post ? 'Minds your stall' : 'Has nothing to mind'}. ${crowns(C.PIPW)} a day`, draw => { const s = C.pipSells(), go = k => { C.send(p, k || null); G.city?.folk('wick'); sfx('set'); person(p); }; return [
    el('div', 'who one', face(p.id), el('div', '', el('p', 'note', WHO.wick.b), el('p', 'note', `He gets ${Math.round(s.price * 100)} to ${Math.round((s.price + .12) * 100)}% of the full price. The better he knows you, the better he sells.`), el('p', 'note', `He has worked for you since day ${p.day}.${p.n ? ` He has sold ${p.n} ${p.n === 1 ? 'piece' : 'pieces'} for ${crowns(p.v)}.` : ''}`))),
    p.owed ? el('p', 'warn', `You owe him ${p.owed} ${p.owed > 1 ? 'days\u2019' : 'day\u2019s'} wages. He will leave if this goes on.`) : null,
    el('h4', '', 'Where'), chips([...C.KIDAT.filter(k => POST[k].own()).map(k => { const q = C.at(k); return [k, `${cap(POST[k].n.replace(/^The /, ''))}${q && q !== p ? ` (${short(q)})` : ''}`]; }), ['', 'Nowhere']], p.post || '', k => { const q = k && C.at(k); if (q && q !== p) return toast(`${name(q)} works there. Give ${q.gm ? 'it' : him(q)} another place first.`, '', 5000); go(k); }),
    p.post ? el('p', 'note', `${S[p.post].length} of ${fitOf(p.post).slots} pieces are on display.`) : el('p', 'note', 'He still has to be paid.'),
    el('div', 'acts', btn('Let him go', () => sheet('Let Pip go?', '', () => [el('p', 'note', 'He goes back to running errands on Market Square. You can ask him again whenever you like.'), el('div', 'acts', btn('Let him go', () => { C.fire(p); G.city?.folk('wick'); toast('Pip shrugs and runs off to the fountain.', '', 4000); home(); }), btn('Keep him', () => person(p), { pri: 1 }))], { size: 'small' })), btn('Your staff', () => home()), btn('Close', () => close()))]; }, { size: 'mid' });
}
function them(p, draw) {
  const full = p.lv >= C.MAXL; return [el('div', 'who one', face(p.id), el('div', '', el('div', 'bars', C.kindOf(p) === 'sell' ? null : bar('Skill', p.hand, 10), bar('Speed', p.pace, 10), bar('Selling', p.trade, 10), bar('Mood', p.mood, 100, C.FEEL[C.feel(p)]), full ? null : bar('Experience', p.x, C.needX(p.lv), `${Math.floor(p.x)} of ${C.needX(p.lv)}`)), el('p', 'note', WHO[p.id].b))),
    p.pk.length ? rows(...p.pk.map(k => row(...PK[k]))) : null, el('p', 'note', `${He(p)} has worked for you since day ${p.day}. ${p.n ? C.kindOf(p) === 'sell' ? `${He(p)} has sold ${p.n} ${p.n === 1 ? 'piece' : 'pieces'} for ${crowns(p.v)}.` : `${He(p)} has finished ${p.n} ${p.n === 1 ? 'job' : 'jobs'}${p.v ? `, and the pieces were worth ${crowns(p.v)}` : ''}.` : ''}`), p.owed ? el('p', 'warn', `You owe ${him(p)} ${p.owed} ${p.owed > 1 ? 'days\u2019' : 'day\u2019s'} wages. ${He(p)} will leave if this goes on.`) : null,
    el('div', 'acts', btn(`Give ${him(p)} a bonus, ${crowns(C.bonus(p))}`, () => { if (C.giveBonus(p)) { sfx('coins', 5); toast(`${short(p)} is very pleased.`, 'good'); draw(); } }, { off: !C.canBonus(p) || S.money < C.bonus(p), note: C.canBonus(p) ? 'Happy people work faster and better' : `Again on day ${p.bon}` }), btn('Let them go', () => sheet(`Let ${name(p)} go?`, '', () => [el('p', 'note', `${He(p)} will look for another job. ${He(p)} might hang ${his(p)} card on the board again one day, but ${He(p).toLowerCase()} will have to start from the beginning with you.`), el('div', 'acts', btn('Let them go', () => { C.fire(p); home(); }), btn(`Keep ${him(p)}`, () => person(p, 'them'), { pri: 1 }))], { size: 'small' })))];
}
function lessons(p, draw) {
  const A = C.kindOf(p) === 'sell' ? [['trade', 'Selling'], ['pace', 'Speed']] : [['hand', 'Skill'], ['pace', 'Speed']], c = C.COURSE(p); return [el('p', 'note', p.lv >= C.MAXL ? `There is nothing left that you could teach ${him(p)}.` : `${He(p)} gets better at the work by doing it. You can help ${him(p)} along.`),
    rows(row('An hour with you', `You show ${him(p)} how you do it yourself. Once a day, and it costs nothing but time.`, null, btn(p.taught === S.day ? 'Done for today' : 'Teach', () => { if (!C.canTeach(p)) return; close(true); G.waitFor(1).then(() => { C.teach(p); sfx('done'); toast(`${short(p)} has learned something, and enjoyed it.`, 'good'); person(p, 'learn'); }); }, { off: !C.canTeach(p), pri: 1 })),
      ...pinRow(p, draw), ...A.map(([k, n]) => row(`Guild course: ${n.toLowerCase()}`, p[k] >= 10 ? `${He(p)} is as good at this as anybody can be.` : p[k] >= p.lv + 3 ? `${He(p)} needs more practice first.` : `Two days away. After that, ${n.toLowerCase()} goes from ${p[k]} to ${p[k] + 1}. You pay ${his(p)} wages as usual.`, null, btn(crowns(c), () => { if (C.course(p, k)) { sfx('coins', 5); toast(`${short(p)} sets off for the course and will be back on day ${p.away}.`, 'good', 6000); draw(); } }, { off: !C.canCourse(p, k) }))))];
}
// The examination of the guild of their trade
function pinRow(p, draw) {
  if (p.gm || p.kid) return []; const t = C.tradeOf(p), n = C.GNAME[t], o = C.odds(p), sell = C.kindOf(p) === 'sell', gives = sell ? 'gets 3% better prices' : 'makes everything 1 to 2 points better'; if (p.pin) return [row(`Member of the ${C.GNAME[p.pin]}`, `${He(p)} wears the pin at work, and ${gives}.`)]; if (!C.guildBack(t)) return [];
  return [row(`Examination of the ${n}`, p.lv < C.EXLV ? `From level ${C.EXLV} on, ${short(p)} can become a member.` : S.day < (p.exd || 0) ? `${He(p)} can try again on day ${p.exd}.` : `${He(p)} is away for a day. ${o > .85 ? 'You\u2019re sure that this will go well.' : o > .65 ? 'The chances are good.' : o > .45 ? 'It could go either way.' : 'It would be very difficult at the moment.'} A member ${gives}.`, null, btn(crowns(C.examFee(p)), () => { if (C.exam(p)) { sfx('coins', 4); toast(`${short(p)} is on the way to the ${n}. You\u2019ll hear tomorrow how it went.`, 'good', 6000); draw(); } }, { off: !C.canExam(p) }))];
}
// What they should do
const chips = (L, cur, set) => kit.tabs(L.map(([k, n]) => [k, n]), cur, set), cap = s => s[0].toUpperCase() + s.slice(1);
function work(p, draw) {
  const T = p.task, post = p.post, out = [], set = q => { C.set(p, q); sfx('click'); draw(); }; if (!p.gm) out.push(el('h4', '', 'Where'), chips([...C.open().map(k => [k, `${POST[k].n.replace(/^The /, '').replace(/^\w/, c => c.toUpperCase())}${C.at(k) && C.at(k) !== p ? ` (${short(C.at(k))})` : ''}`]), ['', 'Nowhere']], post || '', k => { const q = C.at(k); C.send(p, k || null); if (q && q !== p) toast(q.kid && q.post ? `Pip makes room and minds ${the(q.post)}.` : `${short(q)} has to make room and needs a new place.`, '', 5000); sfx('set'); draw(); }));
  if (!post) return [...out, el('p', 'note', `${short(p)} has no place to work yet, and still has to be paid.`)]; if (!C.here(p)) out.push(el('p', 'warn', `${p.exam ? 'At the examination' : 'Away on a course'} until day ${p.away}.`)); const right = p.gm || C.right(p, post); if (WHO[p.id]?.also === post) out.push(el('p', 'note', `${short(p)} has done this kind of work before, and it shows.`)); if (!right) out.push(el('p', 'warn', `This isn\u2019t the work that ${short(p)} knows best (${POST[p.k].j.toLowerCase()}). ${He(p)} is slower here, and the work is judged 8 points lower.`));
  if (POST[post].g === 'sell') { const k0 = C.KIDAT.includes(post) ? C.pipSells().often : 1, s = { often: (C.seller(post)?.often || 1) / k0, price: C.seller(post)?.price || .8 }; out.push(el('p', 'note', `${short(p)} looks after ${low(POST[post].n)} whenever you aren\u2019t serving there yourself. ${He(p)} sells ${Math.round((s.often - 1) * 100)}% more often than ${{ stall: 'Pip', shop: 'Pip', stand: 'Hob', armoury: 'Agnes', show: 'Anselm', gshow: 'Astrid' }[post]} would, for ${Math.round(s.price * 100)} to ${Math.round((s.price + .12) * 100)}% of the full price.`), el('h4', '', `What may ${He(p).toLowerCase()} put out on display?`), chips([[0, 'Only what I put out'], [1, 'What my staff make'], [2, 'Everything in the store']], T.fill || 0, k => set({ fill: k })), el('p', 'note', `${S[post].length} of ${fitOf(post).slots} pieces are on display.`)); return out; }
  out.push(el('p', p.why ? 'warn' : 'note', p.why ? `${short(p)} can\u2019t work: ${low(p.why)}.` : POST[post].d));
  if (post === 'furnace') { const R = C.recipes(); out.push(el('h4', '', 'Which metals?'), el('div', 'tabs', R.map(o => btn(cap(o.n), () => set({ c: T.c?.includes(o.n) ? T.c.filter(n => n !== o.n) : [...(T.c || []), o.n] }), { cls: T.c?.includes(o.n) ? 'on' : '' }))), el('h4', '', 'How many bars of each?'), chips([[5, '5'], [10, '10'], [20, '20'], [50, '50'], [999, 'No limit']], T.lim || 10, k => set({ lim: k })), ...(S.ingots.length > 1 || T.join || S.slag || S.blc ? [el('h4', '', 'What else?'), el('div', 'tabs', btn('Melt small bars together', () => set({ join: T.join ? 0 : 1 }), { cls: T.join ? 'on' : '' }), ...(S.slag || S.blc ? [btn('Scatter slag on every melt', () => set({ slag: T.slag ? 0 : 1 }), { cls: T.slag ? 'on' : '' }), btn('Make slag glass', () => set({ glass: T.glass ? 0 : 1 }), { cls: T.glass ? 'on' : '' })] : [])), el('p', 'note', `${He(p)} ${S.blc ? 'melts bars together and makes glass' : 'melts bars together'} when there\u2019s nothing left to pour. ${S.blc ? `There are ${Math.floor(S.slag || 0)} grams of slag. ` : ''}${He(p)} only mixes what you have mixed before, so nothing breaks.`)] : []), facts(p, null)); return out; }
  if (post === 'wheel') { out.push(el('h4', '', 'Largest stone'), chips([[3, '3 ct'], [6, '6 ct'], [12, '12 ct'], [25, '25 ct'], [99, 'Any size']], T.max || 99, k => set({ max: k })), el('h4', '', 'Smallest stone'), chips([[0, 'Any size'], [1, '1 ct'], [2, '2 ct'], [4, '4 ct']], T.min || 0, k => set({ min: k })), el('p', 'note', `${He(p)} chooses the cut that suits each stone best, and leaves alone what you are keeping or what somebody has ordered.`), facts(p, null)); return out; }
  if (post === 'forest') { out.push(el('h4', '', 'Which trees?'), chips([['', 'The best there is'], ...(S.fo?.grove?.n ? [['grove', 'The trees in your grove']] : []), ...WK.filter(k => logs(k) > 0 || k === T.wd).map(k => [k, woodN(k)])], T.wd || '', k => set({ wd: k })), facts(p, null)); return out; }
  if (post === 'cutg') {
    const Lz = Gw.lenses(), K = Gw.can(p); out.push(el('h4', '', 'What to do'), chips([['', 'Cut patterns into glass'], ...Lz.filter(d => C.tierOf(d) <= C.tierMax(p)).map(d => [d, DESIGNS[d].name])], T.d || '', k => set({ d: k })));
    if (!T.d) out.push(el('h4', '', 'Which pattern?'), chips([['', 'The best that they can do'], ...K.map(k => [k, cap(CUTT[k])])], T.k || '', k => set({ k })), el('h4', '', 'Which glass may they take?'), chips([['', 'Only what my staff made'], [1, 'Mine as well']], T.any || '', k => set({ any: k })), el('p', 'note', `${He(p)} takes the best plain glass from your shelves first, and never touches what you are keeping.`));
    const P2 = ['stall', 'shop', 'gshow'].filter(w => POST[w].own()); out.push(el('h4', '', 'Where does it go when it is finished?'), chips([['store', 'Back onto the shelf'], ...P2.map(w => [w, { stall: 'To the stall', shop: 'To the shop', gshow: 'To the showroom' }[w]])], T.to || 'store', k => set({ to: k })), facts(p, T.d || null)); return out;
  }
  const L = C.canMake(post), d = T.d, tm = C.tierMax(p); out.push(el('h4', '', 'What to make'), d && DESIGNS[d] ? rows(el('div', 'row', el('div', 'mk', pic.design(d), el('div', '', el('b', '', DESIGNS[d].name), el('small', '', `About ${dur(C.hours(p, d))} each${mainSlots(d) && !DESIGNS[d].wood && !DESIGNS[d].clk && !DESIGNS[d].arms ? `, ${mainSlots(d)} ${mainSlots(d) > 1 ? 'stones' : 'stone'}` : ''}`))), el('span'), btn('Change', () => patterns(p, L, tm)))) : el('div', 'acts wide', btn('Choose a pattern', () => patterns(p, L, tm), { pri: 1 })));
  if (post === 'bench' || post === 'smithy' || post === 'clocks') { const M = [...new Set(S.ingots.filter(b => post !== 'smithy' || C.forges(b.comp)).map(b => C.metalOf(b)).filter(n => n && (post === 'smithy' ? true : post === 'clocks' ? n !== 'black iron' : n !== 'black iron' && n !== 'blue steel')))]; if (T.met && !M.includes(T.met)) M.push(T.met); out.push(el('h4', '', post === 'clocks' ? 'Metal for the case' : 'Metal'), chips([['', 'Whatever there is'], ...M.map(n => [n, cap(n)])], T.met || '', k => set({ met: k }))); }
  if (post === 'bench' && d && mainSlots(d)) { const N = {}; for (const s of S.stones) if (!s.keep && !s.heart) N[s.gem] = (N[s.gem] || 0) + 1; const K = Object.keys(N).filter(k => N[k] >= mainSlots(d)); if (T.gem && !K.includes(T.gem)) K.push(T.gem); out.push(el('h4', '', 'Stones'), chips([['', 'The best that match'], ...K.map(k => [k, `${GEMS[k].name} (${N[k] || 0})`])], T.gem || '', k => set({ gem: k }))); }
  if (post === 'blow') { const G9 = S.gl || {}, Sh9 = (G9.sh || []).slice(-24), Sh = Sh9.filter(q => Gw.dares(p, q.v)); out.push(...(Sh.length ? [el('h4', '', 'Colour'), chips([['', 'Whatever is in the big pot'], ...Sh.map(q => [String(q.id), q.n])], T.sh || '', k => set({ sh: k })), Sh.length < Sh9.length ? el('p', 'note', `Your rarest colours only stay soft for a moment, so ${He(p).toLowerCase()} leaves those to you${p.lv < 9 ? ' for now' : ''}.`) : null] : []), el('div', 'tabs', btn('Order sand when it runs out', () => set({ buy: T.buy ? 0 : 1 }), { cls: T.buy ? 'on' : '' })), el('p', 'note', `There ${Math.round(G9.pot || 0) === 1 ? 'is 1 pound' : `are ${Math.round((G9.pot || 0) * 10) / 10} pounds`} of glass in the pot. ${He(p)} fills it again from your bins${T.buy ? `, and a cart brings more for ${crowns(Gw.cart())}` : ''}.${T.sh ? ` ${He(p)} mixes the colour again from your book, with your ore.` : ''}`)); }
  if (post === 'joinery') { const K = WK.filter(k => boards(k) > 0 || logs(k) > 0 || k === T.wd); out.push(el('h4', '', 'Wood'), chips([['', 'Whatever there is'], ...K.map(k => [k, `${woodN(k)} (${Math.floor(boards(k))})`])], T.wd || '', k => set({ wd: k }))); }
  if (d) out.push(el('h4', '', 'Where does it go when it is finished?'), chips([['store', 'Into the store'], ...C.places(d).map(w => [w, { stall: 'To the stall', shop: 'To the shop', stand: 'To the stand', armoury: 'To the armoury', show: 'To the front room', gshow: 'To the showroom' }[w]])], T.to || 'store', k => set({ to: k })), facts(p, d)); return out;
}
const dur = h => h < 1.2 ? 'an hour' : h < 12.5 ? `${Math.round(h)} hours` : `${Math.round(h / 12 * 2) / 2} days`.replace(/^1 days/, 'a day').replace('.5', '\u00bd');
const facts = p => el('p', 'note', `What ${He(p).toLowerCase()} makes is judged about ${Math.round(C.qual(p) * 100)}. ${C.feel(p) ? '' : `${He(p)} is unhappy, and that makes the work worse and slower. `}${p.n ? `${He(p)} has finished ${p.n} ${p.n === 1 ? 'job' : 'jobs'} so far.` : ''}`);
function patterns(p, L, tm) { sheet(`What should ${short(p)} make?`, `${He(p)} can make whatever you know yourself, up to what level ${p.lv} allows`, () => [grid(...L.map(d => { const t = C.tierOf(d), no = t > tm; const c = kit.cell(pic.design(d), DESIGNS[d].name, no ? `From level ${C.lvFor(t)}` : `About ${dur(C.hours(p, d))} each`, null, no ? null : () => { C.set(p, { d, gem: '', to: C.places(d).includes(p.task.to) ? p.task.to : 'store' }); win(p); }, d === p.task.d ? 'on' : ''); if (no) c.style.opacity = .5; return c; })), el('div', 'acts', btn('Back', () => win(p)))]); } export { work as tasks, bar };

// ---------- talking to them where they work ----------
export function greet(p) {
  if (p.gm) return C.GM.talk?.(p);
  const n = p.said = (p.said || 0) + 1, t = WHO[p.id].also === p.post && WHO[p.id].g || WHO[p.id].t; const T = C.dueP(p) ? 'There you are. I\u2019ve been practising, and I think I\u2019ve got the hang of something new. Do you want to see?' : p.owed ? 'I haven\u2019t had my wages. I like working here, but I\u2019ve got rent to pay.' : p.why && POST[p.post]?.g !== 'sell' ? `I\u2019m stuck, I\u2019m afraid. ${p.why.replace(/ you /g, ' you ').replace(/^Nobody has said/, 'You haven\u2019t told me')}.` : C.feel(p) === 0 ? 'To be honest, I haven\u2019t been happy here lately.' : t[(n - 1) % t.length];
  G.say(C.lookSpec(p.id), T, [{ t: 'Let\u2019s talk about the work', fn: () => person(p) }, ...(C.canTeach(p) ? [{ t: 'Shall I show you how I do it?', note: 'Takes an hour', fn: () => person(p, 'learn') }] : []), ...(C.TALK9[p.id]?.(p) || []), { t: p.owed ? 'I\u2019ll see to it' : 'Carry on, you\u2019re doing well', fn: () => { if (p.praise !== S.day) { p.praise = S.day; C.cheer(p, 1.5); } close(true); } }]);
}
export const use = id => { if (id.endsWith('+')) { const g = C.at(id.slice(5, -1)), q = g && C.crew().L.find(q => q.id === g.lead); if (q) greet(q); return; } if (id.startsWith('crew:pool')) { const p = C.crew().pool[+id[9]]; if (p) meet(p, 1); return; } const p = C.at(id.slice(5)); if (p) greet(p); };

// ---------- where they stand ----------
// Whoever has a card on the board waits on the bench below the windows
const poolAt = i => () => C.isOn() ? C.crew().pool[i] : null;
// place -> post: [x, y, z, which way they look, what they are doing]
export const SPOTS = {
  shop: { furnace: [-2.85, 0, -2.0, Math.atan2(-.57, -.93), 'work', { far: 1.09, rest: .75 }], bench: [-3.8, 0, -1.13, -PI / 2, 'craft', {}], wheel: [-3.84, 0, .92, -PI / 2, 'craft', {}] },
  commons: Object.fromEntries([0, 1, 2].map(i => ['pool' + i, [-5.86, 0, -1.15 + i * 1.15, PI / 2, 'sit', null, poolAt(i)]])),
  smithy: { smithy: [0, 0, -1.08, 0, 'work', { top: .9, z: .58, rest: 0 }] }, clocks: { clocks: [.85, 0, -1.9, PI, 'craft', {}] }, joinery: { joinery: [-.1, 0, -2.86, PI, 'work', { rest: .35 }] }, glassworks: { blow: [0, 0, 3.05, PI, 'work', { rest: .3 }] }, coldroom: { cutg: [-1.45, 0, -.93, PI, 'work', { rest: .4, wz: .62 }] }, gshow: { gshow: [2.86, 0, .15, -PI / 2, 'clasp'] }, /* x and z: see ATW in shore.js and WH in coldroom.js */
  city: { stall: [-10.95, null, 11.15, 0, 'clasp'], shop: [-12.35, null, -92.85, PI / 2, 'clasp'], stand: [-116.1, null, 10.2, PI, 'fold'], armoury: [-40.35, null, -5.75, 0, 'clasp'] },
};
// Where somebody stands who leads a golem at this place
const LEAD = { blow: [-1.75, 0, 3.75, 2.4], cutg: [-.35, 0, -.35, -2.4], gshow: [2.86, 0, 1.0, -PI / 2], furnace: [-1.75, 0, -1.55, -2.0], bench: [-2.98, 0, -.12, -2.48], wheel: [-2.95, 0, 1.55, -2.1], smithy: [1.30, 0, -.36, -2.05], clocks: [1.75, 0, -1.35, -2.4], joinery: [.95, 0, -2.35, -2.2], stall: [-10.05, null, 11.35, -.5], shop: [-12.35, null, -91.9, 2.1], stand: [-117.0, null, 10.0, 2.6], armoury: [-39.45, null, -5.95, -.5] };
const q0 = (b, p) => { b.on = p.mana > 0 || p.nat === 'stubborn' ? 1 : 0; b.lids = b.on && GO.asleep(p) ? .72 : 0; };
class Hands {
  constructor(cur, at) { this.cur = cur; this.at = at; this.t = 9; this.L = {}; }
  drop(k) { const q = this.L[k]; if (!q) return; q.p.dispose(); delete this.L[k]; this.cur.hot = this.cur.hot.filter(h => h.id !== 'crew:' + k); }
  sync() { const h = S.hour % 24; for (const k in this.at) { const W = this.at[k][6], p = W ? W() : C.at(k), day = h >= 7 && h < 20, on = p && !p.kid && (W ? true : (p.gm ? !(p.away > S.day) && (day || POST[k].g !== 'sell') : C.here(p) && day) && POST[k].own() && !(G.sv && G.sv.w === k)), q = this.L[k]; if (q && (!on || q.id !== p.id)) this.drop(k); if (on && !this.L[k]) { const [x, y0, z, a, act, sm] = this.at[k], y = y0 ?? ground(x, z), b = p.gm ? golem(p, this.cur.scene) : new Person(C.lookSpec(p.id), this.cur.scene); if (p.gm) q0(b, p); b.place(x, y, z, a); b.act = act; if (sm) k === 'smithy' ? new Smith(b, { ...sm, handle: M.handle(), hit: (v, l) => sfx('anvil', .2 * l) }) : new Work(b, k, { ...sm, handle: M.handle(), ...this.does(b) }); b.update(.5); this.L[k] = { id: p.id, p: b, a, gm: p.gm ? p : null, g: p.g }; } if (on && p.gm) { const w = this.L[k]; if (w.g !== p.g) { this.drop(k); return; } q0(w.p, p); this.aside(k, p, day); } else this.aside(k, null); if (on) { const b = this.L[k].p, y0 = this.at[k][1]; if (!this.cur.hot.some(h => h.id === 'crew:' + k)) this.cur.hot.push({ id: 'crew:' + k, p: b.headPos(), r: y0 === null ? 3.6 : 2.1, label: 'Talk to ' + short(p), who: b, crew: 1 }); if (!W && POST[k].g !== 'sell') { const o = this.cur.hot.find(o => o.id === 'crew:' + k); if (o) o.label = 'Talk to ' + short(p) + (C.busy(p) ? '' : ', who has nothing to do'); } } } }
  // Somebody who leads this golem stands next to it and watches
  aside(k, p, day) { const o = this.L[k + '+'], q = p?.lead && day ? C.crew().L.find(q => q.id === p.lead && q.leads?.includes(p.id) && C.here(q)) : null, at = q && LEAD[k]; if (o && (!at || o.id !== q.id)) this.drop(k + '+'); if (!at || this.L[k + '+']) return; if (Object.values(this.L).some(w => w.id === q.id)) return; const b = new Person(C.lookSpec(q.id), this.cur.scene), [x, y, z, a] = at; b.place(x, y ?? ground(x, z), z, a); b.act = 'fold'; b.update(.5); this.at[k + '+'] = [x, y, z, a, 'fold', null, () => (C.at(k)?.lead === q.id ? q : null), 1]; this.L[k + '+'] = { id: q.id, p: b, a, lead: q }; this.cur.hot.push({ id: 'crew:' + k + '+', p: b.headPos(), r: 2.1, label: 'Talk to ' + short(q), who: b, crew: 1 }); }
  // what their work sets in motion around them
  does(b) { const c = this.cur; return { snd: (n, v = 1) => { const d = b.root.position.distanceTo(c.w.pos); if (d < 6) sfx(n, v * (1 - d / 6.5)); }, spin: v => { if (c.lapW) c.lapW.rotation.y += v; }, drip: q => c.sparks?.add(q.x + (Math.random() - .5) * .04, q.y, q.z, (Math.random() - .5) * .3, .1 + Math.random() * .35, .15 + Math.random() * .4, { life: .45, size: .007, c: [.6, .78, .85], grav: 5 }), puff: q => c.sparks?.add(q.x + (Math.random() - .5) * .08, q.y, q.z, (Math.random() - .5) * .25, .25 + Math.random() * .5, .15 + Math.random() * .3, { life: .7, size: .009, c: [6, 2.4, .5], drag: .6 }) }; }
  // With something to do they work. With nothing to do they wait: they fold their arms, look round, stretch, and look up when you come close
  pose(q, k, d, tk, dt, dx, dz) {
    const { p, a } = q, [, , , , act, sm] = this.at[k], sit = act === 'sit' || act === 'craft', c = q.c = (q.c ?? Math.random() * 20) + dt; if (q.lead) { const u = c % 24; p.yaw = tk ? Math.atan2(dx, dz) : a; p.act = tk ? 'clasp' : u < 10 ? 'fold' : u < 17 ? 'hips' : 'behind'; if (!tk && u > 12 && u < 13.4) p.talk = Math.max(p.talk, .2); return; } if (q.gm && !GO.busyNow(q.gm)) { p.act = sit ? 'sit' : 'clasp'; p.yaw = a; p.str = 0; if (q.gm.mana > 0 && !tk && d < 3 && !GO.asleep(q.gm)) p.look = this.cur.camera.position; return; } if (this.at[k][6]) { p.act = act; p.yaw = a; return; } const W = q.W = C.busy(C.at(k) || {}); p.str = 0; p.yaw = tk ? Math.atan2(dx, dz) : a;
    if (POST[k].g === 'sell') { const u = c % 17; if (W && !tk && u > 13.5 && u < 14.6 && d < 14) p.talk = Math.max(p.talk, .2); p.act = tk ? 'clasp' : !W ? 'fold' : u > 6 && u < 11 ? 'tend' : act === 'fold' && u < 3 ? 'fold' : 'clasp'; return; }
    if (sit) { p.yaw = a; p.act = !tk && W ? act : 'sit'; if (!W && !tk) p.str = smooth(9, 10.1, c % 21) * (1 - smooth(11.9, 12.9, c % 21)); }
    else { p.act = tk ? 'clasp' : W ? act : c % 26 < 14 ? 'hips' : 'fold'; if (!W && !tk) { p.yaw = d < 3.2 ? Math.atan2(dx, dz) : sm.rest; p.str = smooth(20, 21, c % 26) * (1 - smooth(22.6, 23.6, c % 26)); } }
    if (!W && !tk && d < 3.6) p.look = this.cur.camera.position;
  }
  update(dt, cam) { this.t += dt; if (this.t > .6) { this.t = 0; this.sync(); } const w = this.cur.w; for (const k in this.L) { const { p, a } = this.L[k], q = p.root.position, dx = w.pos.x - q.x, dz = w.pos.z - q.z, d = Math.hypot(dx, dz); if (d < .5 && d > .01 && Math.abs(w.pos.y - q.y) < 1.5) { w.pos.x = q.x + dx / d * .5; w.pos.z = q.z + dz / d * .5; } if (d > 26) { p.root.visible = false; continue; } p.root.visible = true; const tk = !!document.querySelector('.talk') && d < 2.6; p.look = tk ? cam.position : null; if (tk) p.talk = .3; this.pose(this.L[k], k, d, tk, dt, dx, dz); p.update(dt); if (d < 9 && !this.at[k][6]) C.near(k); } }
}
// Pip stands behind the counter that he minds, except while you are there yourself
const PAT = { stall: [-10.95, 11.15, 0], shop: [-12.35, -92.85, PI / 2] };
ELSE.wick = () => { const p = S?.crew && C.pip(), h = S.hour % 24; return p?.post && h >= 8 && h < 20 && POST[p.post].own() && G?.sv?.w !== p.post ? PAT[p.post] : null; };
export function tick(dt) { if (S && !S.crew?.wk) { const o = C.old(); if (o) toast(`Pip Wick works for you properly now, for ${crowns(C.PIPW)} a day. He minds ${the(o.p.post)}${o.left.length ? `, and nobody minds ${the(o.left[0])} while you are away` : ''}. You can find him with your staff in the ledger.`, 'good', 14000); } const c = G?.cur; if (!c?.scene || !c.w || !C.isOn() && !GO.all().length) return; const at = SPOTS[G.mode === 'shop' ? 'shop' : G.mode === 'indoors' ? c.def?.id : G.mode === 'city' ? 'city' : '']; if (!at) return; (c.crewAt ||= new Hands(c, at)).update(dt, c.camera); }

