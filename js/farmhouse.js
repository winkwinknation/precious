// The farmhouse: one big kitchen downstairs with a stove, a long table, and a bed in the corner. Once it has been done up: a baking oven, a dresser with plates, curtains and a proper bed.
import { THREE, RNG, PI, TAU } from './core.js';
import { light } from './tex.js';
import * as Props from './props.js';
import * as Room from './room.js';
import { S } from './state.js';
import { shell, slabs, beams, chair, mul, W2, rod, inside, framedPic } from './indoors.js';
import { saleMats } from './saleroom.js';
import { stove, food, crate, sack } from './hearth.js'; import * as Larder from './larder.js';
import { bread9 } from './farmprops.js';

// a pair of curtains, drawn back to both sides, on a brass rod. The frame of the wall: x along it, z out into the room
function curtains(b, x, c, lo) {
  const y1 = 2.24, y0 = .985, z = .15; rod(b, 'brass', [[x - .92, y1 + .02, z], [x + .92, y1 + .02, z]], .010, { n: 1 }); for (const s of [-1, 1]) { b.geo('brass', new THREE.SphereGeometry(.021, 12, 8), x + s * .93, y1 + .02, z); W2(b, 'brass', .02, .02, z, x + s * .86, y1 + .02, z / 2, {});
    const nx = lo ? 28 : 56, ny = 14, g = new THREE.PlaneGeometry(1, 1, nx, ny), P = g.attributes.position, U = g.attributes.uv; for (let i = 0; i < P.count; i++) { const u = P.getX(i) + .5, v = .5 - P.getY(i), pin = Math.exp(-((v - .62) ** 2) / .03) * .42, w = .36 * (1 - pin) + .05 * v, X = s * (.90 - w * (1 - u) - .02), f = Math.sin(u * TAU * 5.5 + s) * (.022 + .012 * v) * (1 - pin * .5) + Math.sin(u * TAU * 2.3 + v * 2) * .008; P.setXYZ(i, x + X, y1 - v * (y1 - y0) - (v > .98 ? Math.cos(u * TAU * 5.5) * .004 : 0), z + f); U.setXY(i, u * 1.1, v * 1.6); } g.computeVertexNormals(); b.geo('soft', g, 0, 0, 0, { c, ds: 1 }); b.geo('soft', new THREE.TorusGeometry(.105, .011, 8, 22).scale(1, .5, .52).rotateX(PI / 2), x + s * .79, y1 - .62 * (y1 - y0), z, { c: [.75, .70, .58] }); }
}
const plate = r => new THREE.LatheGeometry([[0, .004], [.55, .004], [.62, .008], [.97, .024], [1, .024], [1, .018], [.62, -.004], [.5, -.004], [0, -.004]].map(p => new THREE.Vector2(p[0] * r, p[1])).reverse(), 40);
// ten plates standing up, a few jugs, drawers and doors
function dresser(b, x, z) {
  const C = [.62, .43, .29], C2 = [.54, .37, .25], KN = (X, Y, Z) => { b.geo('brass', new THREE.SphereGeometry(.017, 12, 8), X, Y, Z + .022); b.geo('brass', new THREE.CylinderGeometry(.007, .012, .02, 10).rotateX(PI / 2), X, Y, Z + .008); };
  W2(b, 'oak', 1.5, .82, .44, x, .47, z, { c: C2, r: .01 }); W2(b, 'oak', 1.44, .07, .40, x, .035, z, { c: [.40, .28, .19] }); W2(b, 'oak', 1.58, .04, .52, x, .90, z + .01, { c: C, r: .012 }); for (let i = 0; i < 3; i++) { const X = x + (i - 1) * .485, F = z + .22; W2(b, 'oak', .45, .16, .026, X, .775, F + .006, { c: C, r: .008 }); W2(b, 'oak', .37, .09, .012, X, .775, F + .022, { c: C2, r: .004 }); KN(X, .775, F + .026); for (const s of [-1, 1]) { W2(b, 'oak', .065, .55, .026, X + s * .192, .385, F + .006, { c: C, r: .006 }); W2(b, 'oak', .33, .065, .026, X, .385 + s * .242, F + .006, { c: C, r: .006 }); } W2(b, 'oak', .28, .38, .014, X, .385, F + .004, { c: C2, r: .006 }); KN(X + (i ? -.19 : .19), .40, F + .016); }
  W2(b, 'oak', 1.5, 1.02, .03, x, 1.43, z - .205, { c: [.46, .32, .22] }); for (const Y of [1.24, 1.60]) { W2(b, 'oak', 1.46, .026, .21, x, Y, z - .10, { c: C, r: .005 }); W2(b, 'oak', 1.46, .02, .012, x, Y + .022, z - .045, { c: C2 }); } W2(b, 'oak', 1.6, .055, .30, x, 1.96, z - .09, { c: C, r: .014 }); W2(b, 'oak', 1.5, .07, .015, x, 1.90, z - .005, { c: C2 }); for (const s of [-1, 1]) W2(b, 'oak', .035, 1.02, .24, x + s * .735, 1.43, z - .10, { c: C });
  for (const [Y, n, R] of [[1.255, 5, .118], [1.615, 6, .100]]) for (let i = 0; i < n; i++) { const X = x + (i - (n - 1) / 2) * 1.40 / n; b.geo('dress', plate(R), X, Y + R * .98, z - .135, { rx: PI / 2 - .20, c: [.86, .88, .90] }); b.geo('dress', new THREE.TorusGeometry(R * .93, .0035, 6, 36), X, Y + R * .99, z - .118, { rx: -.20, c: [.16, .30, .52] }); }
  food(b, 'milk', x - .52, .92, z + .02, 1, .5); food(b, 'milk', x - .30, .92, z - .04, .72, 2.2); for (let i = 0; i < 3; i++) b.geo('dress', plate(.095), x + .42, .925 + i * .012, z + .03, { c: [.80, .74, .62] }); b.solid(x, z, 1.6, .52);
}
let G = null; export const bind = g => { G = g; };
// it looks different once it has been done up, so the old room has to go first
export function into(from) { const m = G.rooms.get('farmhouse'); if (m && m.lv9 !== lv() && G.cur !== m) { m.free(); G.rooms.delete('farmhouse'); } return G.toRoom('farmhouse', from); }
const lv = () => S.fm?.up?.house || 0; // farm.js would start too early from here
const w = 9.4, d = 6.4, h = 2.75, OK = [.52, .36, .25], hr = () => S.hour % 24;
export const FARMHOUSE = {
  id: 'farmhouse', view: 3, get n() { return S.fm?.nm || 'The farmhouse'; }, at: [.9, 2.5, 0], from: {}, sun: [4, 6, 8], hemi: 3.3, hemiN: 1, sunK: 7, env: 1.5, mood: { exposure: 1.2, bloom: .07, vig: .48, sat: 1.06 }, step: 'stone',
  build(b, I) {
    I.lv9 = lv(); saleMats(); Room.roomMats(); Props.softMats(); const W = w / 2, D = d / 2, l = lv(), fine = l > 1, r = RNG(19), c9 = fine ? [.62, .92, .92] : [.62, .57, .46], wn = x => ({ x, y: .92, w: 1.15, h: 1.2, lat: 1, c: c9 });
    shell(b, I, { w, d, h, wall: 'plaster', wc: fine ? [.96, .90, .76] : [.86, .82, .72], dado: fine ? .95 : undefined, dc: [.62, .92, .92], holes: { s: [{ x: -.9, y: 0, w: 1.05, h: 2.05, door: 1, c: c9 }, wn(1.5), wn(-3.2)] /* seen from outside, so left and right change places */, n: [wn(-.4), wn(3.4)], e: [], w: [wn(.6)] } });
    slabs(b, 'flag', -W, -D, W, D, 0, .48, [.86, .79, .68], [.62, .57, .50]); beams(b, w, d, h, { main: 1, gap: 1.05, c: [.42, .29, .20] });
    // cooking: against the back wall, on the left
    stove(b, -2.6, -D + .38, 0, fine ? 3 : 1); b.solid(-2.6, -D + .36, 1.5, .7); { const p = b.world(-2.6, 1.0, -D + .8); I.spot('fcook', p.x, p.y, p.z, 'Cook something', 1.7); } if (fine) { const x = -4.0; b.geo('brick', Props.rbox(1.2, 1.5, .9, .03), x, .75, -D + .47, { c: [.95, .80, .70] }); b.geo('brick', Props.rbox(1.2, 1.3, .7, .03), x, 2.1, -D + .37, { c: [.95, .80, .70] }); W2(b, 'cast', .62, .5, .04, x, 1.02, -D + .93, { r: .02, c: [.05, .05, .055] }); rod(b, 'brass', [[x - .2, 1.13, -D + .99], [x + .2, 1.13, -D + .99]], .012, { n: 1 }); b.solid(x, -D + .47, 1.25, .95); }
    Larder.put(I, b, [-1.35, 0, -D + .24, 0], { h: 1.7, w: .75 }); b.solid(-1.35, -D + .24, .8, .45); I.spot('flarder', -1.35, 1.2, -D + .5, 'Open the larder', 1.5);
    // the long table
    Room.table(b, -1.2, .55, 2.3, .95, .76, { t: .05 }); b.solid(-1.2, .55, 2.3, .95, { y1: .8 }); for (const x of [-1.9, -.6]) { chair(b, x, -.12, 0, { c: OK }); chair(b, x, 1.22, PI, { c: OK }); } bread9(b, -1.2, .76, .55, r); Room.lantern?.(b, -1.2, 1.7, .55, h); I.lamp(-1.2, 1.62, .55, 6, { r: 7 });
    // the bed
    inside(b, W - 1.05, 0, -D + 1.15, PI, () => Props.bed(b)); b.solid(W - 1.05, -D + 1.1, 1.5, 2.1, { y1: .6 }); I.spot('fbed', W - 1.05, .8, -D + 1.3, () => hr() >= 19 || hr() < 5 ? 'Go to bed' : 'Lie down until tomorrow', 2.0); Props.ragRug?.(b, W - 2.4, -D + 1.4, 1.1, 1.7); W2(b, 'oak', .42, .55, .38, W - 2.1, .275, -D + .24, { c: OK, r: .02 }); Props.candle(b, W - 2.1, .55, -D + .24, .12); I.lamp(W - 2.1, .78, -D + .24, 2.4, { r: 4 });
    // what hangs and stands about
    Room.onions(b, -3.4, h - .25, -.4, 7); Room.herbs(b, -2.6, h - .2, -.2, [.35, .42, .2]); Room.onions(b, -1.8, h - .25, -.7, 5); sack(b, W - .5, 0, 1.0, [.6, .5, .36], { s: 1.25 }); sack(b, W - .55, 0, 1.55, [.6, .5, .36], { s: 1.15 }); crate(b, 'potato', W - .55, 0, 2.4, -PI / 2, { tilt: 0, w: .62, d: .46, h: .22 }); crate(b, 'apple', W - .55, .24, 2.42, -PI / 2 + .1, { tilt: 0, w: .56, d: .42, h: .2, seed: 4 }); b.solid(W - .5, 1.7, .8, 2.1, { y1: .7 }); for (let i = 0; i < 3; i++) W2(b, 'oak', .04, .14, .05, -.45 + i * .22, 1.72, D - .06, { c: OK }); Props.hangCloak?.(b, -.23, 1.70, D - .10, PI, 1.0, .36, [.22, .26, .20]);
    // the wall on the right: a shelf with jars and bowls, a broom, a chair to take your boots off
    Room.shelf(b, W - .13, 1.5, 1.7, 1.5, .24, -PI / 2, { c: OK }); for (let i = 0; i < 6; i++) Room.jar(b, W - .14, 1.515, 1.1 + i * .24, .05, .13 + (i % 3) * .02, [[.62, .30, .10], [.46, .52, .20], [.70, .56, .24]][i % 3]); rod(b, 'oak', [[1.72, .28, D - .16], [1.80, 1.5, D - .09]], .013, { n: 1, c: [.6, .46, .32] }); b.cyl('soft', 1.715, .03, D - .165, .09, .03, .27, 14, { c: [.58, .46, .22] }); Room.basket(b, 2.15, 0, D - .35, .22, .26); chair(b, W - .62, .1, -PI / 2, { c: OK });
    if (fine) { // the dresser with the plates
      dresser(b, 1.35, -D + .27); const CU = [.88, .62, .34], lo = light(); inside(b, 0, 0, -D, 0, () => { curtains(b, -.4, CU, lo); curtains(b, 3.4, CU, lo); }); inside(b, -W, 0, 0, PI / 2, () => { curtains(b, .6, CU, lo); framedPic(b, 'art1', -1.5, 1.62, .72, .52, {}); }); inside(b, 0, 0, D, PI, () => { curtains(b, 1.5, CU, lo); curtains(b, -3.2, CU, lo); }); } 
    I.spot('fout', .9, 1.2, D - .1, 'Go out into the yard', 1.8); this.fine = fine;
  },
};
export function use(id) { if (id === 'fcook') { G.kitchen({ at: lv() > 1 ? 'manor' : 'home' }); return true; } if (id === 'flarder') { G.kitchen({ at: 'home', tab: 'larder' }); return true; } if (id === 'fbed') { G.rest({ early: 1, wake: () => { into(); return S.fm?.an?.some(a => a.b === 'cock') ? 'The cockerel began before it was light, and he didn’t stop until you were up.' : 'You slept at the farm. The window was open, and it smelled of cut grass.'; } }); return true; } if (id === 'fout' || id === 'out' && G.cur?.def?.id === 'farmhouse') { G.toFarm('house'); return true; } return false; }
void food; void mul;