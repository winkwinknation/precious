// Three scenes for the contests of the guilds (contest.js): a race between clockwork animals, the longest shaving, and the largest bubble.
// Each of them is over in about a minute, needs one finger or one mouse button, and says how well it went: onDone({ s: 0 to 100, t: what you managed, in words }).
import { THREE, V3, RNG, PI, TAU, clamp, lerp, smooth, damp, noise3, input } from './core.js';
import { mat, light } from './tex.js';
import { Macro, add, cyl, box, M } from './craft_smelt.js';
import { std, leave } from './craft_lab.js';
import { rbox, canvas, tex, rosette } from './props.js'; import { plotMesh } from './flora.js';
import { craft as ui } from './ui.js';
import { sfx, loop, stopLoops } from './audio.js';
import { Rig, PETS } from './petrig.js';
import { joinSet, FLOOR } from './joinery.js';
import { woodMat } from './woodtex.js';
import { WOOD } from './timber.js';
import { wplace } from './craft_wood.js';
import { GlassBench } from './craft_glass.js'; import { Person, lookOf } from './people.js';

const say = (m, t) => input.touch ? t : m, tint = (m, c) => { const q = m.clone(); q.color.setRGB(...c); return q; };

// ---------- the race of the clockwork animals ----------
// Four lanes, seen from the side. Every animal runs as far as its spring lasts, then stands at a post until it has been wound again. You wind yours: press when the mark on the key is at the top.
const LEN = 26, POSTS = [0, 8.6, 17.2], LANE = 1.55;
// The room in the Guild Hall where both of them are held: a long table with a cloth, and half the town behind it
function hall9(T, cloth = 0x23483a, spec = {}) {
  const s = T.scene, lo = light();
    s.background = new THREE.Color(.16, .13, .10); s.fog = new THREE.Fog(new THREE.Color(.16, .13, .10), 20, 46); T.key.intensity = 0; T.key.castShadow = false; const sun = new THREE.DirectionalLight(0xffe2b8, 3.4); sun.position.set(-6, 14, 9); sun.castShadow = true; sun.shadow.mapSize.set(lo ? 1024 : 2048, lo ? 1024 : 2048); Object.assign(sun.shadow.camera, { left: -16, right: 16, top: 9, bottom: -9, near: 1, far: 40 }); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; s.add(sun, sun.target); T.sun = sun; s.add(new THREE.HemisphereLight(0xffe8cc, 0x4a3626, 1.5));
    // a long table with a green cloth, four lanes marked with cord, and people behind it
    add(s, rbox(LEN + 6, .5, LANE * 4 + 1.6, .08), tint(M.handle(), [.62, .46, .34]), LEN / 2 - 1, -.27, 0); const cl = add(s, new THREE.PlaneGeometry(LEN + 5, LANE * 4 + .9), new THREE.MeshStandardMaterial({ color: cloth, ...spec, roughness: .95 }), LEN / 2 - 1, -.012, 0, -PI / 2); cl.receiveShadow = true;
    T.ppl = []; { const R = RNG(Math.floor(Math.random() * 1e6)), n = lo ? 9 : 13; for (let i = 0; i < n; i++) { const p = new Person(lookOf(i * 4 % 9), s), k = 3.55 * p.root.scale.x; p.root.scale.setScalar(k); p.place(-2.5 + i * (LEN + 5) / (n - 1) + (R() - .5) * .7, -3.95, -5.0 - (i % 2) * 1.7 - R() * .4, (R() - .5) * .4); p.act = i % 4 === 1 ? 'clasp' : 'idle'; p.root.traverse(o => { if (o.isMesh) o.castShadow = false; }); T.ppl.push(p); } }
    const back = add(s, new THREE.PlaneGeometry(LEN + 40, 18), mat('plaster', { vc: false, rep: [12, 4], color: 0x8a745a }), LEN / 2, 4.6, -10.5); back.castShadow = false; for (let i = 0; i < 6; i++) { const x = -5 + i * 7.4; add(s, rbox(.7, 18, .5, .05), M.handle(), x, 4.6, -10.3).castShadow = false; } add(s, rbox(LEN + 40, .5, .5, .05), M.handle(), LEN / 2, 5.6, -10.25).castShadow = false; add(s, new THREE.PlaneGeometry(LEN + 40, 30), mat('wood', { vc: false, rep: [14, 8], color: 0x6a5240 }), LEN / 2, -3.96, -2, -PI / 2).castShadow = false;
}
export class Race extends Macro {
  // o: { it: your animal, or null for one that is lent, rivals: [{ n, d: design, k: how good 0..1, c }], title, sub, onDone, onCancel }
  constructor(o) {
    super({ fov: 34, set: false }); this.o = o; const s = this.scene; this.st = 'wind'; this.tw = 0; this.time = 0; this.dofA = 3; this.goT = 0;
    hall9(this);
    for (let i = 0; i <= 4; i++) add(s, box(LEN + 2, .03, .035), std(0xe6d9b8, .8), LEN / 2 - .6, .012, (i - 2) * LANE); const flag = this.flag(); for (const [x, w] of [[-.55, .10], [LEN, .55]]) { const m = add(s, new THREE.PlaneGeometry(w, LANE * 4), w > .2 ? flag : std(0xf2e8d0, .8), x, .002, 0, -PI / 2); m.receiveShadow = true; }
    for (const x of POSTS.slice(1)) for (let i = 0; i < 4; i++) { add(s, cyl(.05, .06, .85, 14), M.brass(), x, .42, (i - 1.5) * LANE - .62); add(s, new THREE.SphereGeometry(.09, 16, 12), M.brass(), x, .90, (i - 1.5) * LANE - .62); }
    // the runners. Yours is in the lane in front
    const brass = { cu: .7, sn: .3 }, me = o.it || { design: 'mouse', comp: brass, trim: { ag: 1 }, gems: [], q: .75 }; this.R = [...o.rivals.slice(0, 3).map(r => ({ n: r.n, k: r.k, it: { design: r.d, comp: r.c || brass, trim: { cu: .7, sn: .3 }, gems: [], q: .7 } })), { n: 'You', me: 1, it: me }].map((r, i) => { const R = new Rig(r.it), z9 = new THREE.Box3().setFromObject(R.root).getSize(V3()), S9 = Math.min(1.55 / Math.max(z9.x, z9.z), 1.12 / z9.y, 1.15 / Math.min(z9.x, z9.z)); void PETS; R.root.scale.setScalar(S9); R.root.rotation.y = PI / 2; s.add(R.root); return { ...r, R, S9, x: -.95, z: (i - 1.5) * LANE, v: 0, w: 0, leg: 0, wt: 0, sp: 0 }; }); this.me = this.R[3];
    // the big key in front of the camera, with a dial round it
    const K = this.k9 = new THREE.Group(); s.add(K); add(K, new THREE.TorusGeometry(1.0, .035, 10, 60), M.brass(), 0, 0, 0); const z = this.zone = add(K, new THREE.RingGeometry(.80, .97, 30, 1, PI / 2 - .32, .64), new THREE.MeshBasicMaterial({ color: 0x7ad08a, transparent: true, opacity: .85, side: 2, depthTest: true }), 0, 0, .01); z.castShadow = false; const q = this.kq = new THREE.Group(); K.add(q); add(q, cyl(.09, .09, .34, 18), M.steel(), 0, 0, 0, PI / 2); for (const e of [-1, 1]) add(q, new THREE.TorusGeometry(.27, .075, 10, 26), M.steel(), 0, e * .40, .05); add(q, rbox(.10, .30, .08, .02), std(0xd84a30, .5), 0, .82, .05); K.scale.setScalar(.62); K.traverse(o => { o.castShadow = false; }); this.ka = 0;
    this.need = 0; this.good = []; this.cam([1.6, 3.5, 7.6], [1.4, .3, .4], 1); ui.show(o.title || 'The race', o.sub || '', ['Wind it up', 'The first post', 'The second post', 'The finish']); ui.step(0); ui.hint(say('Click when the red mark on the key is in the green part of the dial. The better you hit it, the tighter the spring.', 'Tap when the red mark on the key is in the green part of the dial. The better you hit it, the tighter the spring.')); leave(o); for (const r of this.R) this.place(r);
  }
  flag() { const [c, x] = canvas(64, 512); for (let j = 0; j < 32; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? '#f2e8d0' : '#2a221c'; x.fillRect(i * 16, j * 16, 16, 16); } return new THREE.MeshStandardMaterial({ map: tex(c, true), roughness: .85 }); }
  place(r) { r.R.root.position.set(r.x, .0, r.z); }
  // how tight the spring gets: q 0..1. It is enough for the way to the next post, but how fast it runs depends on it
  wound(r, q) { r.w = 1; r.top = 2.15 + 1.75 * q; r.wt = 0; r.leg++; r.go = 1; }
  update(dt) {
    dt = Math.min(dt, .05); this.tw -= dt; this.wt9 = (this.wt9 || 0) + dt; const me = this.me, turn = this.st === 'wind' && this.tw < 0; // the key only turns while you have something to wind
    if (turn) { const v = 3.1 + .75 * me.leg; this.ka += dt * v; if (input.press) this.click(); }
    this.k9.visible = this.st === 'wind'; this.kq.rotation.z = -this.ka; const cp = this.camera; this.k9.position.copy(cp.position).add(V3(0, 0, -1).applyQuaternion(cp.quaternion).multiplyScalar(5.2)).add(V3(1.35, .30, 0).applyQuaternion(cp.quaternion)); this.k9.quaternion.copy(cp.quaternion);
    if (this.run) { this.time += dt; let done = 0; for (const r of this.R) {
      if (r.fin) { r.v = damp(r.v, 0, 3, dt); r.x += r.v * dt; done++; } else { const post = POSTS[r.leg] ?? LEN + .3, left = post - r.x; if (r.go) { r.v = damp(r.v, r.top * (.90 + .10 * Math.sin(this.time * 3 + r.z * 5)) * (left < .8 && r.leg < 3 ? .35 + .8 * left : 1), 4, dt); r.x += r.v * dt; if (r.leg < 3 && r.x > post - .06) { r.x = post - .05; r.v = 0; r.go = 0; r.at = this.time; if (r.me) { this.st = 'wind'; this.tw = .25; this.ka = 2.2; ui.step(r.leg); sfx('tick'); ui.hint(say('It has stopped at the post. Wind it again: click when the red mark is in the green.', 'It has stopped at the post. Wind it again: tap when the red mark is in the green.')); } else r.wt = lerp(1.9, .75, r.k) * (.8 + .4 * Math.random()); } if (r.x >= LEN) { r.fin = this.time; sfx(r.me ? 'done' : 'good'); } } else if (!r.me) { r.wt -= dt; if (r.wt < 0) this.wound(r, clamp(r.k * .85 + .28 * Math.random())); } }
      } if (this.R.every(r => r.fin) || me.fin && this.time > me.fin + 3.2) this.end(); }
    for (const r of this.R) { this.place(r); r.R.update(dt, { sp: r.v / r.S9 * 1.0 * (r.go || r.fin ? 1 : 0) }); }
    for (const p of this.ppl) { if (Math.abs(p.root.position.x - this.camera.position.x) > 11) continue; p.look = this.eye ||= V3(); p.update(dt); } this.eye?.set(this.me.x + 1, 0, 0); const lead = this.run ? lerp(me.x, Math.max(...this.R.map(r => r.x)), .25) : me.x; this.cam([lead + 2.2, this.st === 'end' ? 3.2 : 3.6, 8.3], [lead + 1.5, .35, -.2]); this.sun.position.set(lead - 6, 14, 9); this.sun.target.position.set(lead, 0, 0); this.base(dt); loop('crowd', this.run ? .5 : .22);
    if (this.st === 'end' && this.tw < 0 && !this.told) { this.told = 1; stopLoops(); this.o.onDone(this.res); }
  }
  click() {
    const a = Math.abs(Math.atan2(Math.sin(this.ka), Math.cos(this.ka))), q = clamp(1.12 - a / .62), hit = a < .34; this.good.push(q); sfx(hit ? 'click' : 'dull'); ui.flash(q > .92 ? 'Exactly' : hit ? 'Good' : 'Not quite', hit ? 'good' : 'bad'); this.st = 'run'; this.wound(this.me, q); ui.hint('');
    if (!this.run) { this.run = 1; ui.buttons([]); for (const r of this.R) if (!r.me) this.wound(r, clamp(r.k * .85 + .28 * Math.random())); sfx('ring'); }
  }
  end() { if (this.st === 'end') return; this.st = 'end'; this.tw = 1.7; const A = [...this.R].sort((a, b) => (a.fin || 1e9 - a.x) - (b.fin || 1e9 - b.x)), p = A.indexOf(this.me); this.res = { p, order: A.map(r => r.n), s: Math.round(100 * clamp(1.35 - this.me.fin / 16)), t: `${this.me.fin.toFixed(1)} seconds` }; ui.step(3); ui.flash(p < 1 ? 'First' : p < 2 ? 'Second' : p < 3 ? 'Third' : 'Last', p < 2 ? 'good' : ''); ui.hint(''); }
  auto(q = 1) { if (this.st === 'wind' && this.tw < 0) { this.ka = (1 - q) * .5; this.click(); } }
  dispose() { for (const r of this.R) r.R.dispose(); for (const p of this.ppl) p.dispose(); super.dispose(); }
}

// ---------- the longest shaving ----------
// The plane goes along the board as long as you hold it down. The grain changes on the way: where it is dark and dense you have to press harder. Too much and it digs in, too little and it slips off, and then the shaving tears.
const BL = 34, SPEED = 3.0, MET = .1; // MET: metres of shaving for one step along the board
export class Shave extends Macro {
  // o: { r: how hard, title, sub, wd, onDone, onCancel }
  constructor(o) {
    super({ fov: 31 }); this.o = o; const s = this.scene, wd = o.wd || 'ash'; this.tr = 0; this.best = 0; this.st = 'rest'; this.x = 0; this.p = .5; this.seed = Math.random() * 90; this.bad = 0; this.tw = 0; this.dofA = 5;
    const m = woodMat(wd, { K: .42, ax: 'x', fin: .3, off: [.3, .7, 2.2] }); const c0 = WOOD[wd].c0;
    this.bench.position.x += BL / 2; this.bench.position.z -= 5.3; // the front of the bench, where nothing lies about
    // the board, with darker stretches where the grain is dense
    this.board = new THREE.Group(); s.add(this.board); const N = light() ? 140 : 260, g = new THREE.PlaneGeometry(BL + 6, 2.5, N, 1); g.rotateX(-PI / 2); this.strip = g; const b = add(this.board, rbox(BL + 6, .55, 2.6, .05), m, BL / 2, .275, 0); b.receiveShadow = true; this.topM = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .72, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }); const T = add(this.board, g, this.topM, BL / 2, .553, 0); T.castShadow = false; T.receiveShadow = true; this.paint();
    // the plane
    const P = this.pl = new THREE.Group(); s.add(P); add(P, rbox(3.2, .62, 1.15, .12), tint(M.handle(), [.92, .74, .56]), 0, .34, 0); add(P, rbox(3.22, .07, 1.17, .02), M.steel(), 0, .035, 0); add(P, rbox(.12, 1.15, .92, .03), std(0xc8ccd2, .24, .95), -.10, .82, 0, 0, 0, .62); add(P, rbox(.5, .30, .84, .06), tint(M.handle(), [.60, .42, .30]), -.36, .84, 0, 0, 0, .62); add(P, new THREE.SphereGeometry(.26, 22, 16), tint(M.handle(), [.42, .24, .16]), 1.12, .86, 0); add(P, rbox(.26, .86, .34, .10), tint(M.handle(), [.42, .24, .16]), -1.15, .98, 0, 0, 0, .25);
    this.cv = new THREE.MeshStandardMaterial({ color: new THREE.Color(...c0.map(v => Math.min(1, v * 1.35 + .10))), roughness: .8, side: THREE.DoubleSide, transparent: true, opacity: .96 }); this.curl = new THREE.Mesh(new THREE.BufferGeometry(), this.cv); this.curl.castShadow = true; this.curl.frustumCulled = false; s.add(this.curl); this.old = [];
    ui.show(o.title || 'The longest shaving', o.sub || '', ['First try', 'Second try', 'Third try']); this.ready();
  }
  backdrop() { const s = this.scene, g = this.set = joinSet(wplace.hour); g.scale.setScalar(20); g.position.set(-FLOOR.bench[0] * 20, -FLOOR.top * 20, -FLOOR.bench[1] * 20); s.add(g); this.bench = g; this.table = new THREE.Group(); this.candles = []; this.key.intensity = 3.4; this.rim.intensity = .7; s.environmentIntensity = .46; const w = new THREE.DirectionalLight(0xd4e2ff, .7); w.position.set(-6, 12, -12); s.add(w, w.target); const f = new THREE.PointLight(0xffe6c8, 12, 30, 1.6); f.position.set(3, 7.5, 9); s.add(f); }
  // how hard you have to press here, 0..1
  want(x) { const k = this.seed, h = .10 + .03 * (this.o.r || 1), r = smooth(0, 5, x); return clamp(.5 + r * (.26 + h) * (noise3(x * .115, k, 0) * 1.35 + .25 * noise3(x * .26, k, 7)), .16, .84); }
  half(x) { return lerp(.19, .115, clamp(x / BL)) * (1 - .05 * (this.o.r || 1)); }
  paint() { const g = this.strip, p = g.attributes.position, C = new Float32Array(p.count * 4), c = WOOD[this.o.wd || 'ash'].c0; for (let i = 0; i < p.count; i++) { const x = p.getX(i) + BL / 2, w = this.want(Math.max(0, x)), d = clamp((w - .2) / .6), f = .86 + .14 * noise3(x * 2, i % 2, 3), dk = d > .5; C[i * 4] = (dk ? c[0] * .30 : Math.min(1, c[0] * 1.5 + .08)) * f; C[i * 4 + 1] = (dk ? c[1] * .20 : Math.min(1, c[1] * 1.5 + .08)) * f; C[i * 4 + 2] = (dk ? c[2] * .13 : Math.min(1, c[2] * 1.5 + .08)) * f; C[i * 4 + 3] = (dk ? .94 : .50) * smooth(.02, dk ? .30 : .42, Math.abs(d - .5)); } g.setAttribute('color', new THREE.BufferAttribute(C, 4)); }
  ready() { this.st = 'rest'; this.x = 0; this.p = .5; this.bad = 0; this.len = 0; ui.step(this.tr); ui.gauge('p', { label: 'How hard you press', v: .5, zone: [.33, .67], text: '' }); ui.hint(say('Hold the mouse button down and the plane moves. Push the mouse forward to press harder, pull it back to press more lightly. Dark, dense wood needs more.', 'Put your finger down and the plane moves. Slide up to press harder, and down to press more lightly. Dark, dense wood needs more.')); this.shot(1); const M9 = this.best ? [{ label: `Leave it at ${this.best.toFixed(1)} metres`, pri: 1, key: 'E', code: 'KeyE', fn: () => this.finish() }] : []; leave(this.o, M9); }
  shot(snap) { this.cam([this.x - 1.2, 4.3, 7.6], [this.x + 1.3, .7, 0], snap); }
  update(dt) {
    dt = Math.min(dt, .05); this.tw -= dt; const P = this.pl; if (this.st === 'rest') { if (this.tw < 0 && input.press) { this.st = 'cut'; this.y0 = input.y; this.p0 = this.p; ui.hint(''); ui.buttons([]); sfx('knock', .5); } }
    else if (this.st === 'cut') {
      const w = this.want(this.x), h = this.half(this.x), v = SPEED * lerp(1, 1.55, clamp(this.x / BL)); if (input.down) { this.p = damp(this.p, clamp(this.p0 + (input.y - this.y0) * 1.15), 16, dt); } else { this.tear('You let go'); }
      if (this.st === 'cut') { this.x += v * dt; this.len = this.x * MET; const e = Math.abs(this.p - w) - h; if (e > 0 && this.x > 1.5) { this.bad += dt * (1 + e * 9); this.shk = .03; } else this.bad = Math.max(0, this.bad - dt * 1.6); loop('plane', .55 + .4 * clamp(e * 5)); if (this.bad > .62) this.tear(this.p > w ? 'It has dug in' : 'It has slipped'); else if (this.x >= BL) { this.x = BL; this.len = BL * MET; this.whole = 1; this.tear('', 1); } ui.gauge('p', { label: `${this.len.toFixed(1)} metres`, v: this.p, zone: [clamp(w - h), clamp(w + h)], text: this.bad > .2 ? this.p > w ? 'Lighter' : 'Harder' : '' }); }
    } else if (this.st === 'torn') { if (this.tw < 0) { if (this.tr >= 3 || this.whole) this.finish(); else this.ready(); } }
    else if (this.st === 'end' && this.tw < 0 && !this.told) { this.told = 1; this.o.onDone(this.res); }
    const lift = this.st === 'cut' ? 0 : .10; P.position.set(this.x - .1, damp(P.position.y, .552 + lift, 9, dt), 0); P.rotation.z = damp(P.rotation.z, this.st === 'cut' ? (this.p - .5) * -.05 + (this.bad > .2 ? Math.sin(this.t * 50) * .006 : 0) : 0, 10, dt); this.roll(); this.shot(); for (const c of this.old) if (c.y > .62) { c.v -= 9 * dt; c.y = Math.max(.62, c.y + c.v * dt); c.m.position.y = c.y; c.m.position.z += dt * 2.2; } this.base(dt);
  }
  // the shaving comes out of the mouth of the plane and rolls itself up: a strip, and at its end a spiral that gets thicker
  roll() {
    const L = this.st === 'cut' || this.st === 'torn' && !this.off ? this.len * 8 : 0; this.curl.visible = L > .3; if (!this.curl.visible) return; const n = light() ? 110 : 220, th = .028, r1 = Math.sqrt(.035 + L * th / PI), rise = 1.35, P = [], I = [], w = .46; let k = 0; const put = (x, y) => { P.push(x, y, -w, x, y, w); if (k) { const q = k * 2; I.push(q - 2, q - 1, q, q, q - 1, q + 1); } k++; };
    const turns = Math.min(9, 1 + L * .12), cx = .62, cy = rise + r1 * .55; for (let i = 0; i <= 10; i++) { const u = i / 10; put(lerp(.06, cx - r1, u * u * .9 + u * .1), lerp(.60, cy, u)); } for (let i = 1; i <= n; i++) { const u = i / n, a = PI - u * turns * TAU, r = lerp(r1, .10, u); put(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
    const g = this.curl.geometry; g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); this.curl.position.set(this.x - .1, .10 + .02 * Math.sin(this.t * 6), 0);
  }
  tear(why, whole) {
    loop('plane', 0); this.st = 'torn'; this.tw = whole ? 2 : 1.6; this.tr++; if (this.len > this.best) this.best = this.len; sfx(whole ? 'done' : 'crack', .6); ui.flash(whole ? 'The whole board' : `${why}. ${this.len.toFixed(1)} metres`, whole || this.len > 1.8 ? 'good' : ''); ui.hint(whole ? '' : this.tr < 3 ? 'The best of three counts.' : '');
    if (this.len > .25) { this.roll(); const m = new THREE.Mesh(this.curl.geometry.clone(), this.cv); m.castShadow = true; m.position.copy(this.curl.position); this.scene.add(m); this.old.push({ m, y: m.position.y + .3, v: 1.4 }); } this.off = 1; this.curl.visible = false; setTimeout(() => { this.off = 0; }, 100);
  }
  finish() { if (this.st === 'end') return; this.st = 'end'; this.tw = .8; stopLoops(); ui.gauge('p'); ui.buttons([]); this.res = { s: Math.round(100 * clamp(this.best / (BL * MET))), t: `${this.best.toFixed(1)} metres`, v: this.best }; }
}

// Blown glass as thin as a soap bubble: clear in the middle, bright at the edge, with a window and the fire mirrored in it. thin: how strongly colours run over it. heat: how much it still glows
const soap = () => new THREE.ShaderMaterial({ uniforms: { heat: { value: 1 }, thin: { value: 0 }, t: { value: 0 }, spin: { value: 0 } }, transparent: true, depthWrite: false, side: THREE.DoubleSide,
  vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
    void main() { vP = position; vN = normalize(normalMatrix * normal); vec4 m = modelViewMatrix * vec4(position, 1.); vV = normalize(-m.xyz); gl_Position = projectionMatrix * m; }`,
  fragmentShader: `uniform float heat, thin, t, spin; varying vec3 vN; varying vec3 vV; varying vec3 vP;
    float pane(vec2 q, vec2 c, vec2 s) { vec2 d = abs(q - c) / s; return smoothstep(1.06, .92, max(d.x, d.y)) * (1. - .85 * smoothstep(.10, .03, min(abs(q.x - c.x) / s.x, abs(q.y - c.y) / s.y))); }
    void main() {
      vec3 n = normalize(vN); float back = gl_FrontFacing ? 0. : 1.; if (back > .5) n = -n; float f = pow(1. - clamp(dot(n, vV), 0., 1.), 2.4); vec3 r = reflect(-vV, n);
      float a = atan(vP.x, vP.z) + spin, w = sin(a * 3. + vP.y * 2.6 + t * .7 + 1.4 * sin(vP.y * 3.1 - t * .5)) + .6 * sin(a * 5. - vP.y * 4.3 + t * .4); vec3 film = .5 + .5 * cos(6.2832 * (vec3(1., 1.23, 1.5) * (1.1 + .34 * w + 1.3 * f) + vec3(.0, .33, .62)));
      vec3 c = mix(vec3(.50, .74, .66), vec3(.86, .98, .94), f) * (.35 + .9 * f); float al = .07 + .62 * f; float k = smoothstep(.22, .92, thin); c = mix(c, film * (.65 + .8 * f), k * .72); al = mix(al, .15 + .60 * f, k);
      float win = pane(r.xy, vec2(.52, .46), vec2(.15, .20)) * (1. - back * .75), fire = smoothstep(.34, .0, length(r.xy - vec2(-.58, -.20))) * (1. - back * .6); c += vec3(.95, 1.05, 1.15) * win * 1.5 + vec3(2.2, .85, .22) * fire; al = clamp(al + .75 * win + .55 * fire, 0., 1.);
      float h = heat * heat; c += vec3(2.9, .85, .12) * h * (.35 + .9 * f + .3 * clamp(-vP.y, 0., 1.)); al = clamp(al + .55 * h * (.4 + f), 0., 1.); gl_FragColor = vec4(c, al);
      #include <tonemapping_fragment>
      #include <colorspace_fragment>
    }` });

// ---------- the largest bubble ----------
// Hold to blow. The bubble gets bigger and its wall thinner, until colours run over it. Turn it, or it sags to one side. You say when it is enough: if it bursts, only a third of it counts.
export class Bubble extends Macro {
  // o: { r, title, sub, onDone, onCancel }
  constructor(o) {
    super({ fov: 33 }); this.o = o; const s = this.scene, lo = light(); this.st = 'blow'; this.R = .55; this.hot = 1; this.sx = this.sy = 0; this.vx = (Math.random() < .5 ? -1 : 1) * .3; this.risk = 0; this.tw = 0; this.air = 0; this.k = .92 + .16 * Math.random(); this.dofA = 4;
    this.fire.intensity = 60; const f = new THREE.PointLight(0xffe2c0, 30, 40, 1.5); f.position.set(5, 7, 8); s.add(f);
    const P = this.pipe = new THREE.Group(); P.position.set(0, 7.3, 0); s.add(P); add(P, cyl(.11, .11, 9, 18), M.steel(), 0, 4.2, 0); add(P, cyl(.16, .13, .5, 20), M.steel(), 0, -.18, 0);
    this.gm = soap(); const g = this.geo = new THREE.SphereGeometry(1, lo ? 40 : 72, lo ? 28 : 50); this.base0 = g.attributes.position.array.slice(); this.ball = new THREE.Mesh(g, this.gm); this.ball.frustumCulled = false; s.add(this.ball); this.neck = add(s, cyl(.15, .22, 1, 20), this.gm, 0, 0, 0);
    this.cam([0, 5.2, 11.5], [0, 4.6, 0], 1); ui.show(o.title || 'The largest bubble', o.sub || '', []); ui.hint(say('Hold the mouse button to blow, and move the mouse to turn the pipe, so that the bubble doesn’t sag to one side. When colours run over the glass, the wall is getting thin.', 'Keep your finger down to blow, and slide it sideways to turn the pipe, so that the bubble doesn’t sag to one side. When colours run over the glass, the wall is getting thin.')); this.btns();
  }
  backdrop() { GlassBench.prototype.backdrop.call(this); }
  btns() { leave(this.o, this.R > 1 ? [{ label: 'That’s enough', pri: 1, key: 'E', code: 'KeyE', fn: () => this.stop() }] : []); this.b9 = this.R > 1; }
  cmOf() { return this.R * 2 * 11; } // how wide it is, in centimetres
  thin() { return clamp((this.R - .9) / (3.05 * this.k - .9)); } // 1: it can burst at any moment
  update(dt) {
    dt = Math.min(dt, .05); this.tw -= dt; const s = Math.hypot(this.sx, this.sy);
    if (this.st === 'blow') {
      this.air = damp(this.air, input.down ? 1 : 0, 5, dt); this.R += dt * this.air * .27 * (.35 + .65 * this.hot) / (1 + this.R * .32); if (!this.b9 && this.R > 1) this.btns(); this.hot = Math.max(.12, this.hot - dt * .022); if (this.thin() > .02 || this.air > .1) { this.vx += (Math.random() - .5) * dt * 2.2; this.sx = clamp(this.sx + dt * (this.vx * .22 + this.sx * .30) * (.4 + this.air), -1, 1); } this.vx = clamp(this.vx, -1, 1);
      if (input.down && input.dx) this.sx = clamp(this.sx + input.dx * (input.touch ? .0052 : .0032), -1, 1); const T = this.thin(); this.risk = clamp(T * T * .55 + Math.max(0, s - .35) * T * 1.6); loop('fire', .35); loop('hiss', this.air * .28);
      if (this.R > 1.2 && (Math.abs(this.sx) > .97 || T > .55 && Math.random() < dt * (this.risk ** 3) * 2.6 * (.25 + this.air) || T >= 1)) this.burst();
      else { if (T > .6 && Math.random() < dt * 5 * T) sfx('tick', .4 * T); ui.gauge('k', { label: `${Math.round(this.cmOf())} centimetres`, v: .5 + this.sx * .5, zone: [.32, .68], text: Math.abs(this.sx) > .36 ? 'It’s sagging' : T > .75 ? 'Very thin' : '' }); }
    } else if (this.st === 'end' && this.tw < 0 && !this.told) { this.told = 1; stopLoops(); this.o.onDone(this.res); }
    this.shape(dt); if (this.sh) for (const p of this.sh) { p.v.y -= 9 * dt; p.m.position.addScaledVector(p.v, dt); p.m.rotation.x += p.w * dt; p.m.rotation.y += p.w * .7 * dt; if (p.m.position.y < -4.35) { p.m.position.y = -4.35; p.v.set(0, 0, 0); p.w = 0; } } const d = 9.5 + this.R * 2.3; this.cam([0, 5.4, d], [0, 7.0 - this.R * 1.05, 0]); this.base(dt);
  }
  shape(dt) {
    this.ball.visible = this.neck.visible = !this.sh; if (this.sh) return; const p = this.geo.attributes.position, B = this.base0, R = this.R, sag = this.sx, t = this.t, T = this.thin(); this.rot = (this.rot || 0) + dt * .6; for (let i = 0; i < p.count; i++) { let x = B[i * 3], y = B[i * 3 + 1], z = B[i * 3 + 2]; const w = 1 + .014 * T * Math.sin(t * 5 + y * 4 + x * 3), low = .5 - .5 * y; p.array[i * 3] = (x * w + sag * .42 * low * low) * R; p.array[i * 3 + 1] = (y * (1.06 + .10 * low) * w - Math.abs(sag) * .10 * low) * R; p.array[i * 3 + 2] = z * w * R; } p.needsUpdate = true; this.geo.computeVertexNormals(); const y0 = 7.05; this.ball.position.set(0, y0 - .15 - R * 1.02, 0); this.ball.rotation.y = 0; this.neck.scale.set(1, .5, 1); this.neck.position.set(0, y0 - .12, 0);
    const U = this.gm.uniforms; U.heat.value = clamp(this.hot * (1.1 - .95 * T)); U.thin.value = T; U.t.value = t; U.spin.value = this.sx * 2.2 + t * .12; this.pipe.rotation.y = this.sx * 3;
  }
  burst() { const y = this.ball.position.y; sfx('crack', 1); sfx('glint', 1); this.shake = .3; ui.flash('It has burst', 'bad'); const m = new THREE.MeshStandardMaterial({ color: 0xcfeee4, roughness: .1, transparent: true, opacity: .5, side: 2 }); this.sh = []; for (let i = 0; i < (light() ? 30 : 60); i++) { const d = V3(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), g = new THREE.CircleGeometry(.10 + Math.random() * .22, 3 + Math.floor(Math.random() * 3)), q = add(this.scene, g, m, d.x * this.R, y + d.y * this.R, d.z * this.R); q.rotation.set(Math.random() * 6, Math.random() * 6, 0); this.sh.push({ m: q, v: d.multiplyScalar(1.4 + Math.random() * 2), w: Math.random() * 9 }); } this.done(.34, 'and then it burst'); }
  stop() { if (this.st !== 'blow') return; sfx('done'); ui.flash(`${Math.round(this.cmOf())} centimetres`, 'good'); this.done(1, ''); }
  done(k, why) { this.st = 'end'; this.tw = 2.2; ui.buttons([]); ui.hint(''); ui.gauge('k'); const cm = Math.round(this.cmOf()); this.res = { s: Math.round(100 * clamp((cm - 12) / (3.05 * 22 - 12)) * k), t: `${cm} centimetres${why ? `, ${why}` : ''}`, burst: k < 1, v: cm * k }; }
}
void RNG;

// ---------- the flower show ----------
// Three bowls from everybody on one long table. First you tidy up your own: a few leaves have wilted on the way, and they have to come off before the judge is here. Then the judge walks along the table, and the ribbon goes to the best one.
const G9 = i => 2.6 + i * 6.9;
export class Show extends Macro {
  // o: { A: [{ n, me, L: [{ k, g }] }], judge(tidy 0..1) => which of them wins, title, sub, onDone({ tidy }), onCancel }
  constructor(o) {
    super({ fov: 34, set: false }); this.o = o; const s = this.scene; hall9(this, 0xc9bd9f); this.st = 'tidy'; this.tw = 17; this.dofA = 3; this.fall = []; this.leaf = [];
    const P = [], lo = light(); for (let i = 0; i < 9; i++) { const a = i / 8; P.push(new THREE.Vector2([0, .42, .60, .74, .82, .86, .84, .78, .74][i], [0, 0, .06, .20, .40, .58, .64, .64, .56][i])); void a; } const pot = new THREE.LatheGeometry(P, lo ? 26 : 48), soil = new THREE.CircleGeometry(.76, 30).rotateX(-PI / 2), GL = [[.20, .34, .38], [.52, .24, .14], [.24, .30, .18], [.62, .54, .38]];
    const wilt = new THREE.PlaneGeometry(.30, .62, 4, 7); { const p = wilt.attributes.position; for (let i = 0; i < p.count; i++) { const x = p.getX(i), v = clamp(.5 - p.getY(i) / .62), w = Math.sin(PI * Math.pow(v, .72)) * 1.0 + .05; p.setXYZ(i, x * w + .05 * Math.sin(v * 5), -v * .50, .16 * Math.sin(v * 2.2) + .9 * x * x - .10 * v * v + .02 * Math.sin(v * 17 + x * 9)); } wilt.computeVertexNormals(); }
    o.A.forEach((a, i) => { const x0 = G9(i), m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color().setRGB(...GL[i % 4]), roughness: .28, clearcoat: .8, clearcoatRoughness: .15, side: 2 }); a.L.forEach((q, j) => { const g = new THREE.Group(), z = j === 1 ? .55 : -.25; g.position.set(x0 + (j - 1) * 1.95, 0, z); s.add(g); add(g, pot, m, 0, 0, 0); add(g, soil, std(0x2c2018, 1), 0, .56, 0); const f = plotMesh(q.k, q.g ?? 1, true, j), b = new THREE.Box3().setFromObject(f), h = b.getSize(V3()), k = Math.min(1.55 / Math.max(h.x, h.z), 2.3 / h.y, 2.2); f.scale.setScalar(k); f.position.y = .55; g.add(f);
      if (a.me) for (let l = 0; l < 4; l++) { const an = (l - 1.5) * .66 + (Math.random() - .5) * .62, w = new THREE.Group(), M9 = new THREE.MeshStandardMaterial({ color: [0x9a6a2a, 0x7d5224, 0xb08a3a][l % 3], roughness: .9, side: 2 }); w.position.set(Math.sin(an) * .80, .665, Math.cos(an) * .80); w.rotation.set(-.12 - .5 * Math.random(), an, (Math.random() - .5) * 1.1, 'YXZ'); w.scale.setScalar(.72 + .5 * Math.random()); add(w, wilt, M9, 0, 0, 0); g.add(w); this.leaf.push({ w, vy: 0 }); } });
      const [c, x] = canvas(512, 160); x.fillStyle = '#d9cba6'; x.fillRect(0, 0, 512, 160); x.strokeStyle = '#7d6028'; x.lineWidth = 5; x.strokeRect(12, 12, 488, 136); x.fillStyle = '#140d07'; x.textAlign = 'center'; x.textBaseline = 'middle'; let fs = 66; do { x.font = `${fs}px "Alegreya SC", Georgia, serif`; fs -= 4; } while (x.measureText(a.n).width > 440); x.fillText(a.n, 256, 84); const cm = new THREE.MeshStandardMaterial({ map: tex(c, true), roughness: .9 }), W = std(0xd9cba6, .9), e = add(s, box(1.9, .6, .03), [W, W, W, W, cm, W], x0 - 1.95, .28, 1.85); e.rotation.x = -.42; const e2 = add(s, box(1.9, .6, .03), W, x0 - 1.95, .28, 1.61); e2.rotation.x = .42; });
    this.all = this.leaf.length; this.mi = o.A.findIndex(a => a.me); const x = G9(this.mi); this.cam([x, 3.3, 8.6], [x, 1.25, .2], 1); ui.show(o.title || 'The flower show', o.sub || '', ['Tidy up', 'The judge', 'The ribbon']); ui.step(0); ui.hint(say('The judge is on the way. Click the wilted leaves, so that they are gone when the judge gets here.', 'The judge is on the way. Tap the wilted leaves, so that they are gone when the judge gets here.')); this.btns();
  }
  btns() { leave(this.o, this.st === 'tidy' ? [{ label: 'Ready', pri: 1, key: 'E', code: 'KeyE', fn: () => this.go() }] : []); }
  pickLeaf(x, y, r) { const c = this.camera, v = V3(); let b = null, d = r; for (const l of this.leaf) { l.w.getWorldPosition(v); v.y -= .28; v.project(c); const e = Math.hypot((v.x - x) * c.aspect, v.y - y); if (e < d) { d = e; b = l; } } if (!b) return false; this.leaf.splice(this.leaf.indexOf(b), 1); this.fall.push(b); sfx('leaf'); return true; }
  go() { if (this.st !== 'tidy') return; this.st = 'walk'; this.tw = 0; this.tidy = 1 - this.leaf.length / this.all; ui.gauge('t'); ui.gauge('l'); ui.buttons([]); ui.hint(''); ui.step(1); this.wi = this.o.judge(this.tidy); this.x = -1.5; this.ease = 2.2; if (this.tidy === 1) ui.flash('Not one left', 'good'); }
  auto() { if (this.st === 'tidy' && this.leaf.length) { const v = V3(); this.leaf[0].w.getWorldPosition(v); v.y -= .28; v.project(this.camera); this.pickLeaf(v.x, v.y, .1); } }
  update(dt) {
    dt = Math.min(dt, .05); this.wt9 = (this.wt9 || 0) + dt; const X = G9(this.mi);
    if (this.st === 'tidy') { this.tw -= dt; if (input.press) this.pickLeaf(input.x, input.y, input.touch ? .13 : .085); ui.gauge('t', { label: 'Time', v: clamp(this.tw / 17), text: String(Math.max(0, Math.ceil(this.tw))) }); ui.gauge('l', { label: 'Wilted', v: this.leaf.length / this.all, text: String(this.leaf.length) }); if (this.tw <= 0 || !this.leaf.length && this.tw < 16.4) this.go(); }
    else if (this.st === 'walk') { this.tw += dt; if (this.tw > .9) this.x = Math.min(G9(3) + .6, this.x + dt * 3.3); if (this.tw > .9) this.cam([this.x - .4, 2.7, 7.4], [this.x + .5, 1.2, .1]); if (this.x >= G9(3) + .6 && this.tw > 9.6) { this.st = 'rib'; this.tw = 0; ui.step(2); const w = G9(this.wi); this.cam([w, 2.7, 6.6], [w, 1.1, .4]); } }
    else { this.tw += dt; if (this.tw > 1.7 && !this.rib) { const r = this.rib = rosette(0xb02a2a); r.position.set(G9(this.wi), .70, 1.475); r.rotation.x = -.10; this.scene.add(r); this.rs = 0; sfx('done', 6); ui.flash(this.wi === this.mi ? 'The ribbon is yours' : `The ribbon goes to ${this.o.A[this.wi].n}`, this.wi === this.mi ? 'good' : ''); } if (this.rib) { this.rs = Math.min(1, this.rs + dt * 4); this.rib.scale.setScalar(.68 * (1 + .5 * (1 - this.rs))); } if (this.tw > 4.6 && !this.told) { this.told = 1; stopLoops(); this.o.onDone({ tidy: this.tidy }); } }
    for (const l of this.fall) { l.vy -= 5 * dt; l.w.position.y = Math.max(.02, l.w.position.y + l.vy * dt); if (l.w.position.y > .03) { l.w.position.z += dt * .5; l.w.rotation.x -= dt * 2.6; } else if ((l.t = (l.t || 0) + dt) > .5) l.w.visible = false; }
    this.eye ||= V3(); this.eye.set(this.st === 'tidy' ? X : this.camera.position.x, .8, 0); for (const p of this.ppl) { if (Math.abs(p.root.position.x - this.camera.position.x) > 11) continue; p.look = this.eye; p.update(dt); } const cx = this.camera.position.x; this.sun.position.set(cx - 6, 14, 9); this.sun.target.position.set(cx, 0, 0); this.base(dt); loop('crowd', this.st === 'rib' && this.rib ? .5 : .2);
  }
  dispose() { for (const p of this.ppl) p.dispose(); super.dispose(); }
}
