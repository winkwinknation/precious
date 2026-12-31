// Furniture for living rooms: beds with different frames, a wardrobe, an armchair, a washstand, a chest, a writing desk, curtains.
// Every piece is built around its own middle on the floor and looks along +z. Put it in place with inside(b, x, y, z, ry, () => ...).
import { THREE, V3, RNG, PI, TAU, noise3 } from './core.js';
import { light } from './tex.js';
import { lathe } from './designs.js';
import * as Props from './props.js';
import * as Room from './room.js';
const { W2, inside, rod, knob } = Room, { rbox, grid, put } = Props;
const n9 = n => Math.max(8, Math.round(n * (light() ? .6 : 1))), mul = (c, k) => c.map(v => v * k);
const turn = (b, m, L, x, y, z, o = {}) => b.geo(m, lathe(L, n9(o.n || 24)), x, y, z, o);
const arch = (w, h, r, d) => { const s = new THREE.Shape(); s.moveTo(-w / 2, 0); s.lineTo(-w / 2, h - r); s.quadraticCurveTo(-w / 4, h, 0, h); s.quadraticCurveTo(w / 4, h, w / 2, h - r); s.lineTo(w / 2, 0); const g = new THREE.ExtrudeGeometry(s, { depth: d, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 18 }), U = g.attributes.uv, P = g.attributes.position; for (let i = 0; i < U.count; i++) U.setXY(i, P.getY(i) / 1.2, P.getX(i) / 1.2); return g; };

// ---------- beds ----------
// The mattress and everything on it come from Props.bed. A frame goes round it: 1.03 wide (x), 1.9 long (z), the head at +z
export const FRAME = {
  // iron rods with brass knobs, made at a forge
  iron(b, C) {
    const c = C.metal || [.26, .26, .28];
    for (const [z, h] of [[.93, 1.12], [-.93, .78]]) {
      for (const s of [-1, 1]) { rod(b, 'iron', [[s * .485, 0, z], [s * .485, h, z]], .016, { c }); turn(b, 'brass', [[0, 0], [.012, .002], [.012, .01], [.026, .02], [.032, .038], [.026, .058], [.010, .068], [0, .070]], s * .485, h, z, { c: [.92, .72, .38] }); turn(b, 'iron', [[.024, 0], [.028, .008], [.018, .03], [.016, .04]], s * .485, 0, z, { c }); }
      const L = []; for (let i = 0; i <= 14; i++) { const u = i / 14 * 2 - 1; L.push([u * .485, h - .10 + .16 * (1 - u * u), z]); } rod(b, 'iron', L, .012, { c, n: n9(40), k: 10 }); rod(b, 'iron', [[-.485, .40, z], [.485, .40, z]], .011, { c });
      for (let i = -3; i <= 3; i++) { const u = i / 3.7, top = h - .10 + .16 * (1 - u * u); rod(b, 'iron', [[u * .485, .40, z], [u * .485, top, z]], .0075, { c }); b.geo('brass', new THREE.SphereGeometry(.015, 14, 10), u * .485, .40 + (top - .40) * .52, z, { c: [.92, .72, .38] }); }
    }
    for (const s of [-1, 1]) { W2(b, 'iron', .012, .06, 1.84, s * .478, .335, 0, { c }); for (const z of [-.6, 0, .6]) W2(b, 'wood', .95, .022, .10, 0, .33, z, { c: [.6, .46, .34] }); }
  },
  // boards in a frame, with a curved top
  panel(b, C) {
    const c = C.wood, d = mul(c, .82), p = C.fill || mul(c, 1.08);
    for (const [z, h, q] of [[.915, 1.06, 1], [-.915, .66, -1]]) {
      for (const s of [-1, 1]) { W2(b, 'beam', .07, h - .08, .075, s * .475, (h - .08) / 2, z, { c, r: .010 }); turn(b, 'beam', [[.024, 0], [.042, .008], [.042, .020], [.020, .034], [.034, .058], [.030, .078], [.012, .090], [0, .092]], s * .475, h - .08, z, { c }); }
      b.geo('beam', arch(.90, .20, .11, .030), 0, h - .20, z - .015, { c }); W2(b, 'beam', .88, .075, .040, 0, .33, z, { c, r: .008 }); W2(b, 'beam', .88, .05, .036, 0, h - .205, z, { c: d, r: .006 });
      for (const s of [-1, 1]) { W2(b, C.pm || 'oak', .42, h - .60, .014, s * .236, (h - .23 + .37) / 2, z, { c: p, r: .004 }); W2(b, C.pm || 'oak', .33, h - .70, .010, s * .236, (h - .23 + .37) / 2, z - q * .010, { c: mul(p, 1.06), r: .008 }); } W2(b, 'beam', .055, h - .56, .036, 0, (h - .23 + .37) / 2, z, { c, r: .006 });
    }
    for (const s of [-1, 1]) { W2(b, 'beam', .036, .17, 1.78, s * .478, .32, 0, { c, r: .009 }); W2(b, 'beam', .012, .10, 1.62, s * .499, .32, 0, { c: d, r: .005 }); }
  },
  // four rough posts and planks: somebody has built it out of what was there
  rough(b, C) {
    const c = C.wood, r = RNG(C.seed || 6); for (const z of [.90, -.90]) for (const s of [-1, 1]) { const h = z > 0 ? .98 : .56; W2(b, 'wood', .085, h, .085, s * .472, h / 2, z, { c: mul(c, .92 + r() * .14), r: .012, rz: (r() - .5) * .016 }); b.geo('iron', new THREE.CylinderGeometry(.011, .011, .012, 12), s * .472, .34, z - Math.sign(z) * .046, { rx: PI / 2, c: [.3, .3, .32] }); }
    for (const [z, L] of [[.90, [.45, .64, .83]], [-.90, [.43]]]) for (const y of L) W2(b, 'wood', .98, .155, .028, (r() - .5) * .02, y, z + (z > 0 ? .022 : -.022), { c: mul(c, .84 + r() * .26), r: .007, rz: (r() - .5) * .018 });
    for (const s of [-1, 1]) W2(b, 'wood', .032, .18, 1.80, s * .482, .32, 0, { c: mul(c, .95), r: .008 });
  },
};
// Curtains on a rod above the head of the bed
export function curtain(b, w, h, c, o = {}) { const k = o.open ?? .3, r = RNG(o.seed || 3); rod(b, 'brass', [[-w / 2 - .06, h, .05], [w / 2 + .06, h, .05]], .009, { c: [.86, .68, .38] }); for (const s of [-1, 1]) turn(b, 'brass', [[0, 0], [.016, .004], [.018, .018], [.008, .03], [0, .031]], s * (w / 2 + .06), h, .05, { rz: -s * PI / 2, c: [.9, .72, .4] });
  for (const s of [-1, 1]) { const q = w * k, x0 = s * (w / 2 - q / 2), ph = r() * 9; b.geo('soft', grid(n9(54), n9(20), (u, v) => { const x = x0 + (u - .5) * q * (1 - .10 * Math.sin(v * PI)), f = Math.sin(u * TAU * 5 + ph) * (.020 + .010 * v), y = h - .012 - v * (h - (o.y0 ?? .06)); return [x, y + .004 * Math.sin(u * 40), .05 + f, u * q * 1.6, v * 1.4]; }), 0, 0, 0, { c, uvs: [2, 2] }); }
}

// ---------- cupboards ----------
// A wardrobe with two doors, 1.16 wide and 2.02 high. One door is open by a hand's breadth, so that you can see a sleeve
export function wardrobe(b, C, o = {}) {
  const c = C.wood, d = mul(c, .78), p = C.fill || mul(c, 1.10), m = C.pm || 'oak', w = o.w || 1.16, h = 2.0, t = .54;
  W2(b, 'oak', w, .10, t, 0, .11, t / 2, { c: d, r: .008 }); for (const s of [-1, 1]) for (const z of [.07, t - .06]) turn(b, 'oak', [[.018, 0], [.032, .01], [.036, .03], [.028, .055], [.034, .065]], s * (w / 2 - .06), 0, z, { c: d });
  for (const s of [-1, 1]) W2(b, 'oak', .030, h - .22, t - .02, s * (w / 2 - .017), .15 + (h - .22) / 2, t / 2, { c, r: .005 }); W2(b, 'oak', w - .04, h - .22, .014, 0, .15 + (h - .22) / 2, .012, { c: d }); W2(b, 'oak', w, .03, t, 0, h - .07, t / 2, { c, r: .006 }); W2(b, 'oak', w + .09, .045, t + .06, 0, h - .035, t / 2 + .01, { c: d, r: .016 }); W2(b, 'oak', w + .05, .035, t + .03, 0, h - .075, t / 2 + .006, { c, r: .012 });
  rod(b, 'oak', [[-w / 2 + .03, h - .30, t / 2], [w / 2 - .03, h - .30, t / 2]], .013, { c: d }); const cl = o.clothes || [[.34, .22, .16], [.24, .30, .34], [.50, .44, .32]]; cl.forEach((q, i) => Props.hangCloak(b, w / 2 - .15 - i * .10, h - .34, t / 2, PI / 2 - .1, 1.18, .30, q, { seed: i + 2 }));
  const door = (s, a) => inside(b, s * (w / 2 - .032), 0, t - .006, -s * a, () => { const W = w / 2 - .038, x = -s * W / 2, y0 = .17, H = h - .27; for (const e of [-1, 1]) W2(b, 'oak', .072, H, .026, x + e * (W / 2 - .036), y0 + H / 2, 0, { c, r: .005 }); for (const y of [y0 + .04, y0 + H * .46, y0 + H - .04]) W2(b, 'oak', W - .10, .08, .026, x, y, 0, { c, r: .005 }); for (const [ya, yb] of [[y0 + .08, y0 + H * .46 - .04], [y0 + H * .46 + .04, y0 + H - .08]]) { W2(b, m, W - .13, yb - ya, .010, x, (ya + yb) / 2, 0, { c: p, r: .003 }); W2(b, m, W - .20, yb - ya - .07, .016, x, (ya + yb) / 2, .002, { c: mul(p, 1.05), r: .007 }); } knob(b, -s * (W - .036), y0 + H * .46, .013, 0); for (const y of [y0 + .20, y0 + H - .20]) W2(b, 'iron', .03, .07, .008, -s * .014, y, .015, { c: [.4, .4, .42], r: .002 }); });
  door(-1, 0); door(1, o.open ?? .30);
}
// A chest at the foot of the bed
export function chest(b, C, o = {}) { const c = C.wood, d = mul(c, .8), w = o.w || .86; W2(b, 'oak', w, .34, .42, 0, .21, 0, { c, r: .008 }); W2(b, 'oak', w + .03, .045, .45, 0, .028, 0, { c: d, r: .008 }); W2(b, 'oak', w + .03, .04, .45, 0, .398, 0, { c: mul(c, 1.05), r: .012 }); for (const s of [-1, 1]) { W2(b, 'iron', .035, .345, .008, s * w * .32, .21, .213, { c: [.3, .3, .32] }); W2(b, 'iron', .035, .008, .44, s * w * .32, .421, 0, { c: [.3, .3, .32] }); } W2(b, 'brass', .07, .08, .010, 0, .335, .214, { c: [.9, .72, .4], r: .003 }); if (o.blanket) Props.foldedBlanket(b, -.10, .42, 0, .46, .30, 2, o.blanket, { ry: .06 }); }
// A desk against the wall with a sloping lid, pigeonholes, letters and a chair in front of it
export function desk(b, C, o = {}) {
  const c = C.wood, d = mul(c, .8), w = 1.10, H = .76; for (const s of [-1, 1]) for (const z of [.05, .50]) turn(b, 'oak', [[.012, 0], [.020, .02], [.014, .06], [.026, .16], [.018, .30], [.030, .46], [.022, .54], [.028, .60], [.028, H - .10]], s * (w / 2 - .05), 0, z, { c: d }); W2(b, 'oak', w, .10, .54, 0, H - .05, .275, { c, r: .006 }); W2(b, 'oak', w + .04, .026, .60, 0, H + .012, .285, { c: mul(c, 1.06), r: .008 }); for (const s of [-1, 1]) Room.drawer(b, s * .26, H - .05, .548, .44, .076, 0, { c });
  for (const s of [-1, 1]) W2(b, 'oak', .020, .30, .20, s * (w / 2 - .03), H + .175, .11, { c }); W2(b, 'oak', w - .02, .020, .21, 0, H + .335, .115, { c, r: .005 }); W2(b, 'oak', w - .06, .30, .012, 0, H + .175, .014, { c: d }); W2(b, 'oak', w - .06, .012, .18, 0, H + .19, .11, { c: d }); for (let i = -1; i <= 1; i++) W2(b, 'oak', .012, .29, .18, i * .26, H + .175, .11, { c: d });
  const r = RNG(o.seed || 5); for (let i = 0; i < 11; i++) { const col = i % 4, x = -.39 + col * .26, up = i % 2; W2(b, 'page', .13 + r() * .05, .004, .15, x + (r() - .5) * .04, H + (up ? .205 : .032) + Math.floor(i / 4) * .005, .115, { c: [.88, .82, .66], ry: (r() - .5) * .3, r: .001 }); }
  Room.paper(b, -.10, H + .028, .40, .20, .27, .12); Room.paper(b, .14, H + .028, .42, .18, .25, -.22); Room.inkwell(b, .36, H + .026, .34); Room.quill(b, .36, H + .05, .34, .6); put(b, 'stool', .02, 0, .86, { ry: .4, s: 1.12 });
}
// A deep chair with cushions, for the evening
export function armchair(b, C, o = {}) {
  const c = C.wood, k = o.c || [.42, .20, .15]; for (const s of [-1, 1]) { turn(b, 'oak', [[.014, 0], [.024, .02], [.016, .06], [.028, .16], [.024, .24]], s * .29, 0, .25, { c }); W2(b, 'oak', .045, .26, .045, s * .28, .13, -.24, { c, r: .008 }); W2(b, 'oak', .055, .035, .56, s * .335, .62, .0, { c, r: .014 }); turn(b, 'oak', [[.018, 0], [.026, .06], [.016, .14], [.026, .26], [.018, .34]], s * .335, .28, .22, { c }); b.geo('cloth', rbox(.075, .30, .48, .030, 3), s * .315, .44, -.01, { c: mul(k, .9) }); }
  W2(b, 'oak', .66, .07, .58, 0, .265, 0, { c, r: .012 }); b.geo('cloth', rbox(.56, .15, .54, .055, 4), 0, .375, .02, { c: k }); inside(b, 0, .42, -.24, 0, () => { b.geo('cloth', rbox(.60, .72, .13, .055, 4), 0, .31, -.03, { rx: -.17, c: k }); b.geo('oak', arch(.66, .13, .07, .035), 0, .60, -.135, { rx: -.17, c }); }); Props.pillow(b, .04, .52, -.10, .36, .30, .14, { rx: -1.05, ry: .12, seed: 4, dent: .02, c: o.p || [.78, .70, .52] });
}
// A washstand with a bowl and a jug, and a towel over the rail
export function wash(b, C, o = {}) { const c = C.wood, d = mul(c, .8); for (const s of [-1, 1]) for (const z of [-.16, .16]) W2(b, 'oak', .036, .74, .036, s * .27, .37, z, { c: d, r: .006 }); W2(b, 'oak', .62, .024, .40, 0, .752, 0, { c, r: .008 }); W2(b, 'oak', .56, .018, .34, 0, .20, 0, { c: d }); W2(b, 'oak', .60, .14, .016, 0, .83, -.19, { c, r: .005 }); const cl = o.clay || [.86, .88, .86]; turn(b, 'clay', [[0, .006], [.06, .004], [.07, .016], [.12, .05], [.165, .10], [.172, .104], [.158, .100], [.108, .046], [0, .022]], -.05, .764, .02, { c: cl, n: 40 }); b.geo('glass', new THREE.CylinderGeometry(.135, .135, .002, n9(36)), -.05, .832, .02, { c: [.8, .9, .92] }); put(b, 'jug', .20, .764, -.05, { s: .85, ry: 2.4 }); rod(b, 'oak', [[-.29, .60, .185], [.29, .60, .185]], .009, { c: d }); Room.cloth(b, .03, .604, .195, .26, .40, 0, o.towel || [.80, .76, .66], { edge: -.2, seed: 2 }); }
export { inside };
void V3; void noise3;
