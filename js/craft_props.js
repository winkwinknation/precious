// Six pit props in a rack, and a hammer. Two of them have a rotten place inside that you can't see, and you find it by knocking (tally.js).
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, input, look } from './core.js';
import { mat, light } from './tex.js';
import { Macro, add, M } from './craft_smelt.js';
import { std, leave } from './craft_lab.js';
import { rbox, canvas, tex } from './props.js';
import { craft as ui } from './ui.js';
import { sfx, loop } from './audio.js';

const say = (m, t) => input.touch ? t : m, N = 6, GAP = 1.72, TOP = 5.9, X = i => (i - (N - 1) / 2) * GAP;
export class Props extends Macro {
  // o: { onDone(), onCancel }
  constructor(o) {
    super({ fov: 36 }); this.o = o; this.tw = 0; this.last = -1; this.set9(); this.cam([0, 3.2, 12.6], [0, 2.95, 0], 1); ui.show('Sound timber', 'Two of these six props won’t hold', []); this.btns(); this.told();
  }
  backdrop() {
    const s = this.scene, lo = light(); this.table = new THREE.Group(); this.candles = []; this.key.position.set(-5.4, 8.6, 9.4); this.key.target.position.set(.3, 2.4, 0); this.key.intensity = 6.2; this.key.angle = .8; this.key.penumbra = .9; this.key.color.setHex(0xffe2c0); this.rim.intensity = .5;
    const l = this.lamp = new THREE.PointLight(0xffb878, 20, 20, 1.5); l.position.set(-5.9, 5.3, 2.3); s.add(l);
    // the rock next to the gate, and the ground in front of it
    const g = new THREE.PlaneGeometry(20, 11, lo ? 60 : 110, lo ? 34 : 62), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i) + 5; P.setY(i, y); P.setZ(i, -2.3 + .55 * noise3(x * .35, y * .35, 4) + .2 * noise3(x * 1.3, y * 1.3, 9) + .07 * noise3(x * 4, y * 4, 2)); } g.computeVertexNormals(); add(s, g, mat('rock', { vc: false, rep: [6, 3.4], color: 0x8d8377 }));
    add(s, new THREE.PlaneGeometry(28, 14), mat('rock', { vc: false, rep: [7, 3.5], color: 0x6a5f52 }), 0, 0, 3.6, -PI / 2);
    const wd = mat('wood', { vc: false, rep: [.5, 2], color: 0x9a8672 }), ir = std(0x4a4e54, .42, .9), r = RNG(8); // the rack: two beams that the props lean against, on three posts
    for (const x of [-5.55, 0, 5.55]) { add(s, rbox(.3, 6.5, .34, .03), wd, x, 3.2, -1.15); add(s, rbox(.34, .26, 1.7, .03), wd, x, .12, -.55); } for (const y of [1.15, 4.75]) { add(s, rbox(11.7, .3, .26, .03), wd, 0, y, -.86); for (let i = 0; i <= N; i++) if (i !== 3) add(s, new THREE.CylinderGeometry(.055, .055, .5, 10), ir, (i - N / 2) * GAP, y + .04, -.56, PI / 2); }
    for (let i = 0; i < (lo ? 30 : 70); i++) { const k = .04 + .12 * r() * r(), e = add(s, new THREE.DodecahedronGeometry(k, 0), this.rm ||= mat('rock', { vc: false, rep: [.4, .4], color: 0x857a6c }), (r() - .5) * 13, k * .5, .8 + r() * 3.4, r() * 6, r() * 6, r() * 6); e.scale.y = .7; } // chips of stone, and of bark
    for (let i = 0; i < (lo ? 20 : 46); i++) add(s, rbox(.10 + r() * .2, .02, .05 + r() * .06, .008), std(0x5a4430, .95), (r() - .5) * 11, .015, .3 + r() * 2.6, 0, r() * 6, (r() - .5) * .12);
    // a lamp on the left-hand post
    const G = new THREE.Group(); G.position.set(-5.9, 5.1, -.7); s.add(G); add(G, new THREE.CylinderGeometry(.24, .27, .16, 18), M.brass(), 0, -.42, 0); add(G, new THREE.CylinderGeometry(.17, .17, .56, 18), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.7, .62) }), 0, -.06, 0).castShadow = false; add(G, new THREE.CylinderGeometry(.10, .24, .24, 18), M.brass(), 0, .34, 0); for (let i = 0; i < 6; i++) add(G, new THREE.CylinderGeometry(.014, .014, .62, 6), ir, Math.cos(i / 6 * TAU) * .215, -.05, Math.sin(i / 6 * TAU) * .215); add(G, new THREE.TorusGeometry(.13, .022, 8, 20), ir, 0, .55, 0);
    // the hammer
    const H = this.ham = new THREE.Group(); s.add(H); add(H, rbox(.26, .28, .74, .04), ir, 0, 0, 0); add(H, new THREE.CylinderGeometry(.06, .075, 2.5, 14), wd, 0, -1.15, .04); H.position.set(4.6, .9, 4.2);
  }
  // six new ones, two of them bad
  set9() {
    const s = this.scene, r = Math.random, lo = light(); if (this.L) for (const p of this.L) { p.g.traverse(o => o.geometry?.dispose()); s.remove(p.g); } const bad = [0, 1, 2, 3, 4, 5].sort(() => r() - .5).slice(0, 2); this.L = [];
    for (let i = 0; i < N; i++) {
      const g = new THREE.Group(), sd = r() * 90, R = .40 + r() * .07, tone = .8 + r() * .35, h = TOP + (r() - .5) * .25; g.position.set(X(i), 0, -.12); g.rotation.x = -.065; s.add(g);
      const geo = new THREE.CylinderGeometry(R * .93, R * 1.05, h, lo ? 26 : 46, lo ? 34 : 70, true), P = geo.attributes.position, C = new Float32Array(P.count * 3), knots = [0, 1, 2].map(() => [r() * TAU, (r() - .5) * h * .8, .10 + r() * .08]);
      for (let k = 0; k < P.count; k++) { const x = P.getX(k), y = P.getY(k), z = P.getZ(k), a = Math.atan2(z, x), rid = noise3(Math.cos(a) * 5 + sd, y * .55, Math.sin(a) * 5), fine = noise3(Math.cos(a) * 14 + sd, y * 1.7, Math.sin(a) * 14); let kn = 0; for (const [ka, ky, kr] of knots) { const da = Math.atan2(Math.sin(a - ka), Math.cos(a - ka)) * R; kn = Math.max(kn, Math.exp(-(da * da + (y - ky) ** 2) / (kr * kr))); }
        const q = 1 + .07 * rid + .03 * fine + .16 * kn + .02 * noise3(y * .6 + sd, 3, 1), c = tone * lerp(.55, 1.15, smooth(-.45, .5, rid + .4 * fine)) * (1 - .4 * kn); P.setXYZ(k, x * q, y, z * q); const w = smooth(.35, .7, noise3(a * 1.2 + sd, y * .5, 7)); C.set([c * lerp(1, 1.12, w), c * lerp(.96, 1.1, w), c * lerp(.9, .82, w)], k * 3); } // pale where the bark has come off
      geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); geo.computeVertexNormals(); const m = (this.bm ||= (() => { const q = mat('bark', { rep: [1, 1] }).clone(); q.vertexColors = true; return q; })()), log = new THREE.Mesh(geo, m); { const uv = geo.attributes.uv; for (let k = 0; k < uv.count; k++) uv.setXY(k, uv.getX(k) * 2, uv.getY(k) * 4.4); } log.position.y = h / 2; log.castShadow = log.receiveShadow = true; g.add(log);
      for (const e of [0, 1]) { const cap = new THREE.Mesh(new THREE.CircleGeometry(R * 1.02, 30), this.ring9 ||= this.rings()); cap.rotation.x = e ? -PI / 2 : PI / 2; cap.position.y = e ? h : .002; cap.castShadow = true; g.add(cap); }
      this.L.push({ g, log, i, R, h, bad: bad.includes(i) ? { y: 1.0 + r() * 3.9, r: .95 + r() * .4 } : null, v: 0, x: 0 });
    }
  }
  rings() { const [c, x] = canvas(128, 128), g = x.createRadialGradient(64, 64, 4, 64, 64, 64); g.addColorStop(0, '#8a6238'); g.addColorStop(.75, '#c39a62'); g.addColorStop(.92, '#a87c48'); g.addColorStop(1, '#4a3420'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); x.strokeStyle = 'rgba(80,48,20,.35)'; for (let i = 1; i < 11; i++) { x.lineWidth = 1 + i % 2; x.beginPath(); x.ellipse(64 + Math.sin(i) * 1.5, 64, i * 5.6, i * 5.4, i, 0, TAU); x.stroke(); } return new THREE.MeshStandardMaterial({ map: tex(c, 1), roughness: .9 }); }
  enter() { super.enter(); look.dofMax = 0; }
  marked() { return this.L.filter(p => p.x).length; }
  told() { ui.hint(this.marked() === 2 ? `Two are marked. Show them to Bram, or ${say('click', 'tap')} on another one to knock on it again.` : this.last < 0 ? `${say('Click', 'Tap')} on a prop to knock on it, high up, low down and in the middle. A good one rings everywhere. A bad one sounds dull in one place.` : 'Put a cross on the two that sound dull somewhere. You can knock as often as you like.'); }
  btns() {
    if (this.end) return ui.buttons([]); const p = this.L[this.last], n = this.marked(), B = []; if (p) B.push({ label: p.x ? 'Wipe the cross off' : 'Mark this one', key: 'E', code: 'KeyE', off: !p.x && n > 1, fn: () => { p.x = p.x ? 0 : 1; this.cross(p); sfx('page', .5); this.btns(); this.told(); } });
    B.push({ label: 'Show Bram', pri: 1, key: 'F', code: 'KeyF', off: n !== 2, fn: () => this.judge() }); leave(this.o, B);
  }
  // chalk on the bark: a short line where it rang, a ring where it sounded dull
  chalk(p, y, dull) { const [c, x] = canvas(64, 64); x.strokeStyle = dull ? 'rgba(244,214,170,.95)' : 'rgba(240,238,228,.85)'; x.lineCap = 'round'; for (let k = 0; k < 3; k++) { x.lineWidth = 3 + Math.random() * 4; x.globalAlpha = .6; x.beginPath(); if (dull) x.arc(32 + k, 32 - k, 19, 0, TAU); else { x.moveTo(15, 33 + k * 2); x.lineTo(49, 30 + k * 2); } x.stroke(); } const m = this.decal(c, .34, p, y); (p.mk ||= []).push(m); if (p.mk.length > 9) { const o = p.mk.shift(); p.g.remove(o); o.geometry.dispose(); } }
  decal(c, s, p, y) { const g = new THREE.PlaneGeometry(s, s, 8, 1), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i); P.setZ(i, Math.sqrt(Math.max(.01, (p.R * 1.17) ** 2 - x * x))); } g.computeVertexNormals(); const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex(c, 1), transparent: true, depthWrite: false, roughness: 1, polygonOffset: true, polygonOffsetFactor: -4 })); m.position.y = y; m.renderOrder = 2; p.g.add(m); return m; }
  cross(p) { if (p.cr) { p.g.remove(p.cr); p.cr = null; } if (!p.x) return; const [c, x] = canvas(128, 128); x.strokeStyle = 'rgba(246,243,234,.95)'; x.lineCap = 'round'; for (const [a, b, d, e] of [[26, 24, 102, 104], [102, 22, 24, 106]]) for (let k = 0; k < 4; k++) { x.lineWidth = 8 + Math.random() * 6; x.globalAlpha = .55; x.beginPath(); x.moveTo(a + Math.random() * 5, b + Math.random() * 5); x.lineTo(d + Math.random() * 5, e + Math.random() * 5); x.stroke(); } p.cr = this.decal(c, .74, p, 3.05); }
  pick9() { let b = null; for (const p of this.L) { const h = this.hitMesh(p.log); if (h && (!b || h.distance < b.h.distance)) b = { p, h }; } return b; }
  knock(p, y, at) {
    const B = p.bad, e = B ? Math.pow(clamp(1 - Math.max(0, Math.abs(B.y - y) - .3) / B.r), .8) : 0, dull = e > .22; this.last = p.i; p.v = dull ? .25 : 1; p.vt = 0; this.shake = .03; sfx('knock', 1); if (dull) { sfx('hollow', .35 + .5 * e); sfx('dull'); } else sfx('bowl', 430 + p.i * 17 + (TOP - p.h) * 90, .16);
    for (let i = 0; i < (dull ? 10 + 34 * e : 5); i++) this.dust.add(at.x + (Math.random() - .5) * .4, at.y + (Math.random() - .5) * .3, at.z + .06, (Math.random() - .5) * .5, -.2 - Math.random() * .6, .2 * Math.random(), { life: .8 + Math.random() * .9, size: .03, size1: .2, c: dull ? [.55, .38, .22] : [.5, .46, .4], a: .5, drag: .6, grav: 2.6 });
    if (dull) this.spray(at.x, at.y, at.z + .1, 12, { v: 1.2, c: [.55, .34, .16], life: .9, g: 9, fl: .02 }); this.chalk(p, clamp(y, .3, p.h - .3), dull); ui.flash(dull ? e > .7 ? 'Dull, and something trickles out' : 'A bit dull' : 'It rings', dull ? '' : 'good'); this.btns(); this.told();
  }
  judge() {
    const ok = this.L.every(p => !!p.x === !!p.bad); this.end = ok ? 1 : 0; if (ok) { sfx('done'); ui.buttons([]); ui.hint(''); ui.flash('Both of them', 'good'); this.tw = 1.5; for (const p of this.L) if (p.bad) p.v = .3; return; }
    const miss = this.L.filter(p => p.bad && !p.x).length; sfx('bad'); ui.flash(miss > 1 ? 'Not those two' : 'One of them is right', 'bad'); this.btns(); ui.hint(miss > 1 ? 'Bram shakes his head. Listen again, and knock on every prop in at least three places.' : 'Bram nods at one of them and shakes his head at the other. Listen again.'); this.tw = .5;
  }
  update(dt) {
    dt = Math.min(dt, .05); this.tw -= dt; loop('cave', .12); this.lamp.intensity = 19 + 4 * noise3(this.t * 4, 1, 0); const H = this.ham;
    if (!this.end && input.press && this.tw < 0 && !this.sw) { const q = this.pick9(); if (q) { this.hp = q.h.point.clone(); this.pp = q.p; this.py = q.p.g.worldToLocal(q.h.point.clone()).y; this.sw = .001; this.hit9 = 0; } }
    if (this.sw) { this.sw += dt / .42; const k = this.sw, p = this.hp, b = smooth(0, .5, k), f = k < .5 ? 0 : smooth(.5, .68, k); H.position.set(lerp(4.6, p.x + .35, b), lerp(.9, p.y - .1, b), lerp(4.2, p.z + lerp(1.5, .36, f), b)); H.rotation.set(lerp(.45, 0, f), .12, lerp(-.2, -.5, b)); if (k > .68 && !this.hit9) { this.hit9 = 1; this.knock(this.pp, this.py, p); } if (k > 1) { this.sw = 0; this.tw = .05; } }
    else { H.position.x = damp(H.position.x, 4.6, 4, dt); H.position.y = damp(H.position.y, .9 + .04 * Math.sin(this.t * 1.6), 4, dt); H.position.z = damp(H.position.z, 4.2, 4, dt); H.rotation.x = damp(H.rotation.x, .45, 4, dt); H.rotation.z = damp(H.rotation.z, -.2, 4, dt); }
    for (const p of this.L) if (p.v > .01) { p.vt = (p.vt || 0) + dt; p.v *= Math.exp(-dt * 3.4); p.g.rotation.z = .012 * p.v * Math.sin(p.vt * 62); }
    if (this.end && this.tw < 0 && !this.told9) { this.told9 = 1; this.o.onDone(); } this.base(dt);
  }
}
void V3;
