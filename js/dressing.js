// The room where you make your character: a guest room at the Three Posts, the last inn before Caldmere, early in the morning.
// create.js stands you in the middle of it. The mirror behind you shows the other side of you.
import { V3, PI, RNG } from './core.js';
import { shell, boards, beams, W2, rod, inside, chair, mul } from './indoors.js';
import * as Room from './room.js';
import * as Props from './props.js';
import { MATS, defMat } from './world.js';
import { THREE } from './core.js';
import { light } from './tex.js';

export const W = 5.8, D = 5.0, H = 2.75, GLASS = { p: V3(1.12, .98, -1.62), w: .62, h: 1.5, ry: -.36, tilt: .07 };
const OAK = [.55, .39, .27], CR = [.90, .85, .74];
// The mirror on its stand: two posts, a frame that swings between them, and feet
export function cheval(b, x = GLASS.p.x, z = GLASS.p.z, ry = GLASS.ry) {
  inside(b, x, 0, z, ry, () => {
    const w = GLASS.w / 2 + .1, m = .98; for (const s of [-1, 1]) { b.geo('oak', Props.rbox(.045, 1.62, .045, .012), s * w, .87, -.02, { c: OAK }); b.geo('oak', Props.rbox(.05, .05, .52, .016), s * w, .035, -.02, { c: OAK }); b.geo('brass', new THREE.SphereGeometry(.026, 18, 12), s * w, 1.70, -.02); b.geo('brass', new THREE.CylinderGeometry(.018, .018, .05, 16), s * (w - .03), m, -.02, { rz: PI / 2 }); }
    W2(b, 'oak', w * 2, .045, .035, 0, .16, -.02, { c: OAK, r: .01 });
    const f = .05, hw = GLASS.w / 2, hh = GLASS.h / 2, t = -GLASS.tilt, put = (x, y, sx, sy) => b.geo('oak', Props.rbox(sx, sy, .04, .012), x, m + y * Math.cos(t), y * Math.sin(t) - .004, { rx: t, c: mul(OAK, 1.12) });
    put(0, hh + f / 2, GLASS.w + f * 2, f); put(0, -hh - f / 2, GLASS.w + f * 2, f); put(-hw - f / 2, 0, f, GLASS.h); put(hw + f / 2, 0, f, GLASS.h); b.geo('oak', Props.rbox(GLASS.w + .04, GLASS.h + .04, .012, .003), 0, m, -.022, { rx: t, c: mul(OAK, .6) });
  });
}
export const DRESSING = {
  id: 'dressing', view: 3, n: 'The Three Posts', at: [0, 2.0, 0], from: {}, sun: [-7, 4.6, 4.4], sw: 0, hemi: 2.4, hemiN: 1.0, sunK: 6.0, env: 1.2, mood: { exposure: 1.10, bloom: .06, vig: .4, sat: 1.05 }, step: 'wood',
  build(b, I) {
    Room.roomMats(); Props.softMats(); if (!MATS.brass) defMat('brass', new THREE.MeshStandardMaterial({ color: 0xb08a44, metalness: 1, roughness: .35, vertexColors: true }));
    const w2 = W / 2, d2 = D / 2, c9 = [.60, .53, .43], wn = x => ({ x, y: .86, w: 1.2, h: 1.32, lat: 1, c: c9 });
    shell(b, I, { w: W, d: D, h: H, wall: 'plaster', wc: CR, dado: .9, dc: [.50, .60, .54], holes: { n: [wn(-1.35)], s: [{ x: 0, y: 0, w: 1.0, h: 2.05, door: 1, c: c9 }], e: [], w: [wn(-.75)] } });
    boards(b, 'oak', -w2, -d2, w2, d2, 0, [.62, .45, .32], { w: .19, seed: 8 }); beams(b, W, D, H, { main: 1, gap: 1.1, c: [.42, .29, .20] }); Props.ragRug?.(b, -.05, -.10, .92, .62);
    cheval(b);
    // the bed is made already, and your things are on the chest at the end of it
    inside(b, w2 - 1.02, 0, -.15, PI, () => Props.bed?.(b)); b.solid(w2 - 1.02, -.15, 1.5, 2.1, { y1: .6 });
    // the washstand under the back window, with the jug and a folded towel
    Room.table(b, -1.35, -d2 + .32, 1.05, .46, .78, { t: .035 }); Props.put?.(b, 'jug', -1.62, .78, -d2 + .30, {}); b.geo('dress', Props.rbox(.32, .05, .22, .02), -1.05, .807, -d2 + .33, { c: [.93, .91, .86] }); b.geo('dress', Props.rbox(.30, .04, .20, .018), -1.05, .852, -d2 + .33, { c: [.70, .80, .78] }); Props.candle(b, -1.36, .78, -d2 + .22, .13);
    // pegs with your cloak, a chair with your bag
    W2(b, 'oak', 1.0, .09, .025, 2.18, 1.78, -d2 + .02, { c: OAK, r: .008 }); for (let i = 0; i < 4; i++) rod(b, 'oak', [[1.82 + i * .24, 1.77, -d2 + .03], [1.82 + i * .24, 1.795, -d2 + .12]], .011, { n: 1, c: OAK }); Props.hangCloak?.(b, 2.42, 1.76, -d2 + .10, 0, 1.05, .38, [.26, .24, .30]);
    chair(b, -w2 + .55, 1.25, PI / 2 + .2, { c: OAK }); b.geo('leather', Props.rbox(.40, .26, .20, .06), -w2 + .56, .60, 1.25, { ry: PI / 2 + .2, c: [.62, .42, .28] }); rod(b, 'leather', [[-w2 + .56, .71, 1.12], [-w2 + .60, .80, 1.24], [-w2 + .56, .71, 1.38]], .009, { n: 1, c: [.45, .30, .2] });
    Room.herbs(b, -w2 + .5, H - .18, -1.4, [.40, .42, .26]); void RNG; void light;
    I.lamp(-1.36, .94, -d2 + .22, 1.6, { r: 4 });
    // the light of the window that is behind you: from the front and a little from the left, so that a face can be seen
    const key = new THREE.SpotLight(0xffeeda, 9.0, 7, .62, .9, 1.4); key.position.set(-1.5, 2.15, 2.3); key.target.position.set(-.05, 1.25, -.18); I.scene.add(key, key.target); const rim = new THREE.SpotLight(0xdfeaff, 6, 6, .6, .9, 1.4); rim.position.set(1.7, 2.3, -2.1); rim.target.position.set(-.05, 1.35, -.18); I.scene.add(rim, rim.target);
  },
};
