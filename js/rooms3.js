// More rooms in the city: the Commons Hall.
import { THREE, V3, RNG, PI, TAU, lerp } from './core.js';
import { light } from './tex.js';
import { MATS, defMat } from './world.js';
import * as Props from './props.js';
import * as Room from './room.js';
import * as To from './town.js';
import * as Sale from './saleroom.js';
import { CROWD } from './people.js';
import { S } from './state.js';
import { shell, boards, beams, fireplace, bookcase, chair, framedPic, OAK, DARK, mul, W2, rod, inside, lathe, grid, canvas, tex } from './indoors.js';

const { put } = Props, hr = () => S.hour % 24, late = (a, b) => { const h = hr(); return a < b ? h >= a && h < b : h >= a || h < b; };
void TAU; void lerp; void V3; void grid; void DARK; void light;
// A long bench: a thick plank on splayed legs
export const bench = (b, x, z, L, ry = 0, o = {}) => inside(b, x, 0, z, ry, () => { const c = o.c || OAK, y = o.h || .46; W2(b, 'oak', L, .05, o.d || .3, 0, y - .025, 0, { c, r: .012 }); for (const s of [-1, 1]) { for (const e of [-1, 1]) rod(b, 'oak', [[s * (L / 2 - .22), y - .04, e * .07], [s * (L / 2 - .14), 0, e * .14]], .022, { n: 1, k: 7, c: mul(c, .85) }); } rod(b, 'oak', [[-L / 2 + .2, y * .45, 0], [L / 2 - .2, y * .45, 0]], .014, { n: 1, k: 6, c: mul(c, .8) }); });
const trestle = (b, x, z, L, w, o = {}) => { const c = o.c || OAK, n = 3; for (let i = 0; i < n; i++) W2(b, 'oak', L, .045, w / n - .004, x, .757, z + (i - 1) * w / n, { c: mul(c, .94 + .06 * i), r: .008 }); for (const s of [-1, 1]) inside(b, x + s * (L / 2 - .38), 0, z, 0, () => { for (const e of [-1, 1]) W2(b, 'oak', .07, .74, .07, 0, .37, e * (w / 2 - .12), { c: mul(c, .82), r: .01 }); W2(b, 'oak', .06, .08, w - .1, 0, .7, 0, { c: mul(c, .82) }); W2(b, 'oak', .06, .07, w - .26, 0, .2, 0, { c: mul(c, .82) }); }); W2(b, 'oak', L - .8, .07, .05, x, .2, z, { c: mul(c, .8) }); b.solid(x, z, L, w); };

// ---------- the Commons Hall ----------
// The board: green felt in a frame, with everybody's card on it
function boardMat() {
  if (MATS.hireb) return; const [c, x] = canvas(1024, 512), r = RNG(41); x.fillStyle = '#2c4a3a'; x.fillRect(0, 0, 1024, 512); for (let i = 0; i < 5200; i++) { x.fillStyle = r() < .5 ? 'rgba(0,0,0,.07)' : 'rgba(190,220,190,.05)'; x.fillRect(r() * 1024, r() * 512, 1 + r() * 2, 1 + r() * 7); }
  x.fillStyle = '#e8d9b4'; x.font = '700 40px "Alegreya", serif'; x.textAlign = 'center'; x.fillText('LOOKING FOR WORK', 512, 52);
  const W = ['Smelter', 'Goldsmith', 'Gem cutter', 'Shopkeeper', 'Blacksmith', 'Joiner', 'Clockmaker', 'Stallkeeper', 'Forester', 'Smelter']; for (let i = 0; i < 10; i++) { const cx = 112 + (i % 5) * 200 + (r() - .5) * 26, cy = 172 + Math.floor(i / 5) * 208 + (r() - .5) * 18; x.save(); x.translate(cx, cy); x.rotate((r() - .5) * .13); x.fillStyle = 'rgba(0,0,0,.32)'; x.fillRect(-76, -76, 160, 166); x.fillStyle = ['#efe4c8', '#e6d8b4', '#f2ead6', '#dfd0aa'][i % 4]; x.fillRect(-80, -82, 160, 166); x.fillStyle = '#3c2a18'; x.font = '700 25px "Alegreya", serif'; x.fillText(W[i], 0, -40); x.strokeStyle = 'rgba(60,42,24,.62)'; x.lineWidth = 2; for (let q = 0; q < 6; q++) { const y = -16 + q * 14, l = q === 5 ? 34 : 56 + r() * 10; x.beginPath(); x.moveTo(-64, y); for (let X = -64; X < -64 + l * 2; X += 5) x.lineTo(X, y + (r() - .5) * 4.4); x.stroke(); } x.fillStyle = '#c8a040'; x.beginPath(); x.arc(0, -72, 6, 0, TAU); x.fill(); x.fillStyle = 'rgba(255,240,190,.8)'; x.beginPath(); x.arc(-2, -74, 2, 0, TAU); x.fill(); x.restore(); }
  defMat('hireb', new THREE.MeshStandardMaterial({ map: tex(c, 1), roughness: .92, vertexColors: true }));
  const [d, y] = canvas(256, 128); y.fillStyle = '#1f3a34'; y.fillRect(0, 0, 256, 128); y.strokeStyle = '#c8a24a'; y.lineWidth = 4; y.strokeRect(8, 8, 240, 112); y.fillStyle = '#e8cf8a'; y.font = '700 30px "Alegreya", serif'; y.textAlign = 'center'; y.fillText('PERMITS', 128, 56); y.fillText('& PITCHES', 128, 92); defMat('permsign', new THREE.MeshStandardMaterial({ map: tex(d, 1), roughness: .6, vertexColors: true }));
}
const flat = (b, m, w, h, x, y, z, c = [1, 1, 1]) => b.quad(m, [x - w / 2, y, z], [x + w / 2, y, z], [x + w / 2, y + h, z], [x - w / 2, y + h, z], { c, fit: 1 });
const banner = (b, x, y, z, c, e) => { rod(b, 'brass', [[x - .42, y, z], [x + .42, y, z]], .012, { n: 1, k: 8 }); const G = grid(12, 14, (u, v) => { const X = (u - .5) * .74, cut = v > .82 ? (v - .82) / .18 * (Math.abs(u - .5) * 2) * .16 : 0; return [x + X, y - v * 1.24 + cut, z + .018 + .012 * Math.sin(u * 13 + x * 3) * v, u, v]; }); b.geo('curtain', G, 0, 0, 0, { c }); const E = { k: 'gilt' }; void E; if (e === 0) { b.geo('gilt', new THREE.TorusGeometry(.13, .02, 8, 28), x, y - .55, z + .045); b.geo('gilt', new THREE.OctahedronGeometry(.06), x, y - .37, z + .05, { s: [1, 1, .5] }); } else if (e === 1) { rod(b, 'gilt', [[x, y - .75, z + .045], [x, y - .4, z + .045]], .018, { n: 1, k: 7 }); W2(b, 'gilt', .22, .1, .04, x, y - .4, z + .045, { r: .012 }); } else if (e === 2) { for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; W2(b, 'gilt', .04, .05, .03, x + Math.cos(a) * .145, y - .55 + Math.sin(a) * .145, z + .045, { r: .006 }); } b.geo('gilt', new THREE.TorusGeometry(.115, .022, 8, 28), x, y - .55, z + .045); } else { for (let i = 0; i < 5; i++) { const a = -.9 + i * .45; rod(b, 'gilt', [[x, y - .75, z + .045], [x + Math.sin(a) * .1, y - .55, z + .05], [x + Math.sin(a) * .16, y - .36 - Math.abs(a) * .06, z + .045]], .01, { k: 6 }); } } };
export const COMMONS = {
  id: 'commons', n: 'The Commons Hall', at: [0, 3.9, 0], sun: [-9, 9, 7], big: 1, hemi: 2.1, hemiN: .62, sunK: 7, env: 1.5, mood: { exposure: 1.26, bloom: .06, vig: .45, sat: 1.0 }, step: 'wood', noCast: ['hireb', 'permsign'],
  build(b, I) {
    const w = 12.4, d = 9.6, h = 3.9, W = w / 2, D = d / 2, r = RNG(77), ok = [.62, .46, .34], pl = [.93, .9, .78]; Sale.saleMats(); boardMat();
    const wn = (x, o = {}) => ({ x, y: 1.05, w: 1.15, h: 1.5, lat: 1, c: ok, ...o }); shell(b, I, { w, d, h, wall: 'plaster', wc: pl, dado: 1.0, dc: ok, holes: { s: [{ x: 0, y: 0, w: 1.25, h: 2.25, door: 1, c: [.34, .24, .17] }, wn(-4.5), wn(-2.4), wn(2.4), wn(4.5)], w: [wn(-1.3, { y: 1.35, h: 1.25 }), wn(1.3, { y: 1.35, h: 1.25 })] } });
    boards(b, 'oak', -W, -D, W, D, 0, [.88, .74, .6], { w: .2 }); beams(b, w, d, h, { main: 1, posts: [-2.55, 3.1], gap: 1.05, c: [.44, .32, .23] });
    for (const [ry, x, z, L] of [[0, 0, -D, w], [PI, 0, D, w], [PI / 2, -W, 0, d], [-PI / 2, W, 0, d]]) inside(b, x, 0, z, ry, () => { const n = Math.round(L / 1.55), skip = ry === PI ? [[0, .8], [-4.5, .75], [-2.4, .75], [2.4, .75], [4.5, .75]] : ry === PI / 2 ? [[-1.3, .75], [1.3, .75]] : ry === 0 ? [[-3.75, 1.75], [.35, 1.3]] : []; for (let i = 0; i <= n; i++) { const X = -L / 2 + i * L / n; if (skip.some(([q, e]) => Math.abs(X - q) < e)) continue; To.timber(b, 'beam', X, 1.02, X, h - .05, .15, -.01, .05, [.5, .36, .27]); } To.timber(b, 'beam', -L / 2, h - .42, L / 2, h - .42, .18, -.01, .065, [.5, .36, .27]); });
    // the board
    inside(b, -3.75, 0, -D, 0, () => { W2(b, 'oak', 3.3, 1.72, .05, 0, 1.92, .035, { c: mul(ok, .8) }); flat(b, 'hireb', 3.1, 1.55, 0, 1.145, .066); for (const [x, y, a, e] of [[0, 2.74, 3.36, .1], [0, 1.1, 3.36, .1]]) W2(b, 'oak', a, e, .1, x, y, .06, { c: ok, r: .02 }); for (const s of [-1, 1]) W2(b, 'oak', .1, 1.72, .1, s * 1.63, 1.92, .06, { c: ok, r: .02 }); Room.shelf(b, 0, .98, .02, 2.2, .16, 0, { c: ok }); for (let i = 0; i < 3; i++) Room.paper(b, -.7 + i * .5, .985, .09, .13, .1, .2 * (i - 1)); Room.inkwell(b, .75, .985, .1); }); I.spot('hire', -3.75, 1.75, -D + .1, 'See who is looking for work', 3);
    // the fire, with two chairs that are always taken
    inside(b, .35, 0, -D, 0, () => { fireplace(b, I, { w: 2.2, h: 1.25, d: .55, top: h, k: 13 }); framedPic(b, 'art1', 0, 2.4, 1.15, .8, { f: .08, z: .58 }); }); for (const s of [-1, 1]) chair(b, .35 + s * 1.35, -D + 1.45, -s * .75, { c: ok, pad: 1, arms: 1, h: 1.1, seat: [.36, .16, .12] });
    // Tamsin's counter, and everything that anybody has ever written to the city behind it
    const cx = 4.35, cz = -2.25, cw = 3.1; W2(b, 'oak', cw + .16, .06, .74, cx, 1.03, cz, { c: [.74, .54, .39], r: .018 }); b.box('oak', cx, 0, cz + .28, cw, 1.0, .05, { c: mul(ok, .85) }); for (let i = 0; i <= 5; i++) W2(b, 'oak', .1, 1.0, .05, cx - cw / 2 + .05 + i * (cw - .1) / 5, .5, cz + .32, { c: ok }); for (const y of [.08, .93]) W2(b, 'oak', cw, .14, .055, cx, y, cz + .325, { c: ok }); b.box('oak', cx - cw / 2 + .03, 0, cz - .02, .05, 1.0, .58, { c: ok }); b.solid(cx, cz, cw + .1, .74);
    Room.openBook(b, cx - .1, 1.062, cz - .06, .2, .28, PI); Room.inkwell(b, cx + .32, 1.062, cz - .1); Room.quill(b, cx + .32, 1.075, cz - .1, .6); for (let i = 0; i < 6; i++) Room.paper(b, cx + .85, 1.062 + i * .002, cz + .02, .21, .29, r() * .5 - .25); Props.candle(b, cx - .75, 1.06, cz - .12, .11); I.flame(cx - .75, 1.21, cz - .12, 1.4); Props.mug(b, cx + 1.25, 1.06, cz - .15, [.3, .45, .42]); b.geo('brass', lathe([[0, 0], [.055, 0], [.056, .008], [.045, .02], [.034, .042], [.012, .052], [.008, .066], [0, .068]], 24), cx - 1.15, 1.06, cz + .05);
    inside(b, cx, 0, -D, 0, () => { bookcase(b, 2.7, 2.5, .3, r, { c: ok, n: 6 }); flat(b, 'permsign', 1.0, .5, 0, 2.66, .06); W2(b, 'gilt', 1.08, .03, .04, 0, 3.175, .05); W2(b, 'gilt', 1.08, .03, .04, 0, 2.645, .05); }); b.solid(cx, -D + .16, 2.7, .34);
    // two long tables
    trestle(b, .55, 1.95, 4.2, .86, { c: [.7, .52, .38] }); bench(b, .55, 1.28, 3.9, 0, { c: ok }); bench(b, .55, 2.63, 3.9, 0, { c: ok }); b.solid(.55, 1.28, 3.9, .3); b.solid(.55, 2.63, 3.9, .3);
    put(b, 'bread', -.7, .78, 1.92, { ry: .4 }); W2(b, 'oak', .44, .02, .28, -.7, .79, 1.92, { c: [.6, .42, .3], r: .01 }); put(b, 'jug', .2, .78, 2.05, { ry: 1 }); for (const [x, z, k] of [[-.2, 1.72, 0], [.75, 1.74, 1], [1.2, 2.18, 2], [2.0, 1.76, 0]]) Props.mug(b, x, .78, z, [[.5, .3, .2], [.35, .42, .5], [.55, .5, .36]][k]); put(b, 'bowl', 1.6, .78, 1.95, {}); Props.candle(b, .5, .78, 1.95, .12); I.flame(.5, .94, 1.95, 1.4); for (let i = 0; i < 3; i++) Room.paper(b, 1.05 + i * .1, .781 + i * .001, 1.75, .2, .28, .3 * i);
    // where people wait who are looking for work
    bench(b, -W + .32, 0, 3.4, PI / 2, { c: ok, d: .34 }); W2(b, 'oak', .05, .5, 3.4, -W + .11, .76, 0, { c: mul(ok, .9), r: .015 }); b.solid(-W + .3, 0, .4, 3.4);
    // coats, a tureen for whoever is hungry, a plan of the city
    inside(b, W, 0, 1.5, -PI / 2, () => { W2(b, 'oak', 2.3, .12, .035, 0, 1.78, .03, { c: ok }); for (let i = 0; i < 6; i++) rod(b, 'iron', [[-.95 + i * .38, 1.76, .04], [-.95 + i * .38, 1.75, .11], [-.95 + i * .38, 1.8, .13]], .008); framedPic(b, 'art2', 0, 2.55, .9, 1.05, { f: .07 }); }); for (const [i, c] of [[0, [.28, .2, .16]], [2, [.2, .28, .24]], [3, [.34, .16, .13]]]) Props.hangCloak(b, W - .13, 1.77, 1.5 - .95 + i * .38, -PI / 2, 1.05, .34, c, { seed: i });
    W2(b, 'oak', .62, .05, 1.5, W - .4, .82, -.45, { c: [.7, .52, .38], r: .012 }); for (const s of [-1, 1]) for (const e of [-1, 1]) W2(b, 'oak', .06, .8, .06, W - .4 + e * .25, .4, -.45 + s * .68, { c: mul(ok, .85) }); W2(b, 'oak', .54, .03, 1.4, W - .4, .24, -.45, { c: mul(ok, .85) }); b.solid(W - .4, -.45, .62, 1.5); put(b, 'pot', W - .42, .845, -.75, { s: .8 }); put(b, 'bowl', W - .45, .845, -.2, {}); put(b, 'bowl', W - .45, .9, -.2, {}); put(b, 'crock', W - .4, .265, -.7, {}); put(b, 'basket', W - .4, .265, -.1, {}); put(b, 'barrel', W - .5, 0, 3.9, { alt: () => b.cyl('oak', W - .5, 0, 3.9, .28, .28, .8, 14, { c: OAK }) }); b.solid(W - .5, 3.9, .6, .6);
    // the poor box by the door
    inside(b, 1.15, 0, D, PI, () => { W2(b, 'oak', .3, .36, .22, 0, 1.18, .12, { c: [.44, .3, .22], r: .015 }); W2(b, 'iron', .32, .03, .235, 0, 1.28, .12); W2(b, 'iron', .32, .03, .235, 0, 1.08, .12); b.box('black', 0, 1.362, .12, .1, .003, .014, { no: 'b' }); W2(b, 'brass', .05, .06, .02, 0, 1.18, .24, { r: .006 }); }); I.spot('box', 1.15, 1.25, D - .15, 'The winter box', 1.8);
    // banners of the four trades, and light
    for (const [x, c, e] of [[-3.45, [.1, .22, .2], 0], [3.45, [.3, .08, .07], 1]]) inside(b, x, 0, D, PI, () => banner(b, 0, 3.35, .05, c, e)); inside(b, W, 0, -3.35, -PI / 2, () => banner(b, 0, 3.35, .05, [.16, .14, .3], 2)); inside(b, -W, 0, 3.1, PI / 2, () => banner(b, 0, 3.35, .05, [.12, .24, .1], 3)); Props.ragRug(b, .35, -2.45, .75, 1.2, { ry: PI / 2 });
    for (const [x, z] of [[-3.4, .9], [.55, 1.9], [4.4, -.6]]) { Room.lantern(b, x, 2.55, z, h - .1); I.lamp(x, 2.45, z, 8, { f: 1.3, r: 8, day: .5 }); } I.lamp(cx - .75, 1.3, cz, 2.2, { f: 0, r: 4, day: .3 });
    I.spot('out', 0, 1.3, D - .1, 'Go out to Market Square');
  },
  people(I) {
    I.who('tamsin', 4.45, -3.05, 0, 'clasp', { r: 3.1, lim: .9 }); const g = (i, x, z, yaw, act, a, e) => I.who('g' + i, x, z, yaw, act, { mute: 1, when: () => late(a, e), spec: CROWD[i], lim: .7 });
    g(4, -.35, 1.24, 0, 'sit', 9, 18); g(1, 1.35, 2.66, PI, 'sit', 11, 20); g(6, -1.0, -D0 + 1.38, .75, 'sit', 7, 20);
  },
};
const D0 = 4.8;
