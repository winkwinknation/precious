// The way into an old hall, as it stands in the mine: a wall that somebody built with great care, a few steps from the landing, and a door in it without a handle.
// Which hall it is, and whether it is open, comes from halls.js (doorAt). Here is only where it goes and what it looks like.
import { THREE, V3, PI, TAU, RNG, clamp } from './core.js'; import { mat } from './tex.js'; import { Builder, MATS, defMat } from './world.js'; import { rbox, canvas, tex } from './props.js'; import { lathe } from './designs.js'; import { rod } from './indoors.js';
import { beam, lamp } from './pit.js'; import { firm, grip } from './hold.js';
const AT = 3.15, FACE = 1.95, W = .5, H = 2.02; // how far along the first stretch, how far from the middle of the way, and the opening: half its width, its height
// Beside the landing, on the side of the cage, between the first two timber frames
export function spot(F) {
  const m = F.m, a = m.path[0], b = m.path[1], d = V3(b.x - a.x, 0, b.z - a.z).normalize(), n = V3(-d.z, 0, d.x), c = a.clone().addScaledVector(d, AT), y = m.floorY(c.x + n.x * 1.1, c.y, c.z + n.z * 1.1), yaw = Math.atan2(-n.x, -n.z), at = k => V3(c.x + n.x * k, y, c.z + n.z * k), open = m.o.hallAt.open;
  const q = at(FACE - .45); m.niche(q.x, y, q.z, 1.2, .72, 2.62, yaw); if (open) { const e = at(FACE + 1.05); m.niche(e.x, y - .9, e.z, W + .28, 1.0, 3.35, yaw); }
  const f = { k: 'hall', p: at(FACE + .72), face: at(FACE), n, yaw, w: 0, f: 0, hp: 0, id: F.L.length }; F.L.push(f); m.hallF = f; return f;
}
const rock = () => { if (!MATS.hallst) defMat('hallst', mat('stone', { rep: [.9, .9] })); if (!MATS.hallbk) defMat('hallbk', new THREE.MeshBasicMaterial({ color: 0x000000, fog: false })); /* each on its own: a camp (camp.js) may have made the stone already */ };
// A line of writing that nobody can read at first
let SIGNS = null; function signs() {
  if (SIGNS) return SIGNS; const [c, x] = canvas(768, 96), r = RNG(41); x.clearRect(0, 0, 768, 96); x.lineCap = 'round'; for (const [ox, col] of [[2, 'rgba(255,244,220,.32)'], [0, 'rgba(8,6,4,.92)']]) { const k = RNG(41); x.strokeStyle = col; x.lineWidth = 5; let X = 34; for (const w of [4, 2, 4, 3, 4, 4]) { for (let i = 0; i < w; i++) { const s = 15, T = 24 + ox, B = 72 + ox; x.beginPath(); x.moveTo(X + ox, T); x.lineTo(X + ox, B); const t = Math.floor(k() * 5); if (t === 0) { x.moveTo(X + ox, T); x.lineTo(X + s + ox, T + 15); x.lineTo(X + ox, T + 28); } else if (t === 1) { x.moveTo(X + ox, T + 8); x.lineTo(X + s + ox, T + 26); } else if (t === 2) { x.moveTo(X + ox, B - 20); x.lineTo(X + s + ox, B); x.moveTo(X + ox, B - 20); x.lineTo(X + s + ox, T + 6); } else if (t === 3) { x.moveTo(X + s + ox, T); x.lineTo(X + s + ox, B); x.moveTo(X + ox, T + 10); x.lineTo(X + s + ox, B - 14); } else { x.moveTo(X - 9 + ox, T + 14); x.lineTo(X + ox, T); x.lineTo(X + 9 + ox, T + 14); } x.stroke(); X += 27; } X += 20; } } void r;
  return SIGNS = new THREE.MeshStandardMaterial({ map: tex(c), transparent: true, roughness: .95, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
}
// g stands on the floor behind the door and looks at the way (+z)
export function look(m, g, f) {
  rock(); const b = new Builder(), r = RNG(77 + (m.o.level || 0)), open = m.o.hallAt.open, z0 = .72, tone = m.o.level === 11 ? [.27, .195, .165] : m.o.level === 9 ? [.225, .245, .24] : m.o.level === 12 ? [.38, .30, .27] : [.27, .26, .225], col = (k = 1) => tone.map(v => v * k * (.86 + r() * .28)), S = (w, h, d, x, y, z, c, o = {}) => b.geo('hallst', rbox(w, h, d, .014, 1), x, y, z, { c, uvs: [.8, .8], ...o });
  // the wall, laid in courses, every stone cut to fit the next
  for (const s of [-1, 1]) for (let i = 0, y = -.12; y < 2.75; i++) { const h = .30 + .05 * (i % 3), cut = i % 2 ? .34 : .20, x0 = W + .25, x1 = 1.36, mid = x0 + cut; for (const [u, v] of [[x0, mid], [mid, x1]]) S(v - u - .008, h - .008, .34, s * (u + v) / 2, y + h / 2, z0 - .17 + (r() - .5) * .018, col(.92)); y += h; }
  for (let i = 0, x = -W - .25; i < 4; i++) { const w = (2 * W + .5) / 4; S(w - .008, .42, .32, x + w / 2, 2.62, z0 - .17 + (r() - .5) * .014, col(.9)); x += w; }
  // the frame: tall stones at the sides, and one across the top with the writing on it
  for (const s of [-1, 1]) for (let i = 0; i < 3; i++) S(.25, H / 3 - .006, .42, s * (W + .125), H / 3 * (i + .5), z0 - .13, col(1.12)); S(W * 2 + .72, .38, .44, 0, H + .19, z0 - .12, col(1.16)); { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.36, .17), signs()); p.position.set(0, H + .19, z0 + .103); g.add(p); } S(W * 2 + .56, .14, .5, 0, -.05, z0 - .06, col(1.02));
  // the door: one slab, with a shallow dish in the middle of it, or two hands of stone. When it is open it has gone down into the floor
  const D = open ? -H + .05 : 0; S(W * 2 - .012, H - .01, .15, 0, H / 2 + D, z0 - .2, tone.map(v => v * .62)); if (!open) {
    for (const s of [-1, 1]) S(.05, H - .2, .03, s * (W - .1), H / 2, z0 - .115, tone.map(v => v * .8)); for (const y of [.12, H - .12]) S(W * 2 - .16, .05, .03, 0, y, z0 - .115, tone.map(v => v * .8));
    if (m.o.hallAt.id === 'forge') for (const s of [-1, 1]) { S(.12, .055, .22, s * .11, 1.18, z0 - .02, tone); for (let i = 0; i < 4; i++) S(.024, .034, .12, s * .11 + (i - 1.5) * .029, 1.185, z0 + .13, tone, { rx: -.25 }); } else { b.geo('hallst', lathe([[0, -.06], [.05, -.05], [.12, 0], [.18, .05], [.185, .10], [.165, .10], [.15, .075], [.10, .04], [0, .035]], 30), 0, 1.16, z0 - .01, { c: tone.map(v => v * 1.05) }); S(.12, .2, .12, 0, 1.03, z0 - .08, tone.map(v => v * .8)); }
  } else { for (let i = 0; i < 4; i++) S(W * 2 + .1, .2, .3, 0, -.16 - i * .17, z0 - .46 - i * .28, col(.7 - i * .13)); for (const s of [-1, 1]) for (let i = 0; i < 6; i++) for (let k = 0; k < 3; k++) S(.2, .52, .392, s * (W + .08), -.6 + i * .53, z0 - .54 - k * .4, col(.5 - k * .19)); { const p = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 3.6), MATS.hallbk); p.position.set(0, .7, z0 - 1.5); g.add(p); } for (let k = 0; k < 3; k++) S(1.3, .3, .392, 0, H + .15, z0 - .54 - k * .4, col(.45 - k * .17)); const l = new THREE.PointLight(m.o.level === 9 ? 0x7fc8d8 : m.o.level === 11 ? 0xff8038 : m.o.level === 12 ? 0xffa070 : 0xffb060, 1.6, 3.2, 1.6); l.position.set(0, .1, z0 - 1.05); g.add(l); }
  // a lamp on an iron arm: whoever hangs the lamps at the landing has put one here as well
  rod(b, 'iron', [[-.98, 2.24, z0 - .02], [-.98, 2.27, z0 + .16], [-.98, 2.23, z0 + .27]], .011); b.build(g); const c = Math.cos(f.yaw), s = Math.sin(f.yaw), wo = (x, y, z) => V3(f.p.x + c * x + s * z, f.p.y + y, f.p.z - s * x + c * z), L = wo(-.98, 1.95, z0 + .27); m.lampP.push(L); lamp(m.site, L, .28);
  // the timber that came down in front of it. It breaks like any other
  const Z = z0 + .30, fall = (len, w, d, x, y, z, o, a, e) => m.site.prop({ k: 'timber', hp: 3, need: 1 }, Q => { const B = m.site.at(f.p, f.yaw); beam(B, len, w, d, x, y, z, { ends: 1, ...o }); Q.p = a.clone().lerp(e, .5); Q.caps = [[a, e, .1]]; Q.hold = [grip(m, a, V3(0, -1, 0)), grip(m, e, V3(0, -1, 0))]; });
  if (!open) fall(2.12, .17, .18, -1.16, .10, Z - .02, { rz: -1.05, rx: -.09, sd: 3, k: .8 }, wo(-1.12, .12, Z - .02), wo(.64, 1.12, Z - .12)); fall(1.5, .18, .19, -.62, .085, Z + .22, { rz: -PI / 2, ry: .10, sd: 9, k: .72 }, wo(-.6, .09, Z + .22), wo(.85, .09, Z + .1)); fall(2.2, .16, .17, 1.18, -.05, Z + .02, { rz: .10, rx: -.13, sd: 14, k: .85 }, wo(1.18, .05, Z), wo(.98, 2.05, Z - .26));
  void TAU; void clamp;
}
// Nobody digs round it: the rock behind the wall is as hard as the wall
export const keep = m => { const f = m.hallF; if (f) firm(m, f.face.clone().add(V3(0, .1, 0)), f.face.clone().add(V3(0, 2.3, 0)), 1.55); };
