// The cracks: from the third rank on, one of them opens every week, somewhere in the town or in Hollin's End. Behind it there is a small place that is made anew every time,
// and in which one rule is the wrong way round. Nobody can get hurt in there. S.mg.crk = { d: day it opened, w: which spot, k: which place, s: seed, done, e: day it closed }, S.mg.crn: how many you have finished
import { THREE, RNG } from './core.js';
import { S, changed } from './state.js';
import { GEMS } from './gems.js';
import { LEVELS } from './mine.js';
import { toast } from './ui.js';
import { note } from './panels.js';
import { sfx } from './audio.js';
import { gainMana } from './spells.js';
import * as Look from './lookat.js';
import { sliver } from './hollow.js';
import { split, frame, heart, spotAt, splitTime } from './crackkit.js';
import { DARK, LOOK, ISLE } from './crack1.js';
import { UP, SMALL, BACK } from './crack2.js';

let G = null; export const KIND = { dark: DARK, look: LOOK, isle: ISLE, up: UP, small: SMALL, back: BACK }, IDS = ['isle', 'dark', 'back', 'small', 'look', 'up'];
// w: the place, p: x, z. t: what people notice in the morning
export const SPOT = [
  { w: 'city', p: [-6.4, 81.2], t: 'There’s something standing on the quay that wasn’t there yesterday. It’s as high as a door and as thin as a hair, and it shines. The fishermen walk around it without looking at it.' },
  { w: 'hollin', p: [11, 31], t: 'Anselm Birk says that the sheep in Hollin’s End have been standing in a circle on the big meadow since sunrise. They’re all looking at the same spot, and there’s a light in the middle.' },
  { w: 'city', p: [7.2, -58.5], t: 'A crack has opened on Guild Row during the night. It isn’t in a wall. It’s in the air, right in the middle of the street, and it hums a little.' },
  { w: 'city', p: [-9.5, 6.5], t: 'Pip Wick was at your door before breakfast. There’s a crack in the air on the Market Square, and a sparrow has flown into it and come out again on the other side. The sparrow’s all right.' },
  { w: 'hollin', p: [-6, 33], t: 'There’s a crack in the air by the road to Hollin’s End. The postman has leaned his bicycle against a tree and is throwing small stones into it. They don’t come out.' },
  { w: 'city', p: [9, -133], t: 'There’s a crack in the air up on the terrace in front of the palace. Two guards have put a rope around it, and they’re trying to look as if this happened every day.' },
];
export const now = () => { const c = S.mg?.crk; return c && !c.done ? c : null; };
export function morning(L) {
  const m = S.mg; if (!m?.key || !(m.rank > 2)) return; const c = m.crk; if (!c) { if (!m.crw) { m.crw = S.day + 1; return; } if (S.day < m.crw) return; } else if (!c.done || S.day - c.e < 7) return;
  const n = m.crn || 0, w = c ? (c.w + 1) % SPOT.length : 0, k = n < IDS.length ? IDS[n] : IDS.filter(q => q !== c.k)[Math.floor(Math.random() * (IDS.length - 1))]; m.crk = { d: S.day, w, k, s: 1 + Math.floor(Math.random() * 9000) }; changed('own'); L.push(SPOT[w].t);
}
// a rough stone, of the best kinds that you can dig for yourself so far
function stone(s) { const r = RNG(s * 3 + 5), top = Math.max(...LEVELS.map((l, i) => l.by === undefined && (S.deep?.[i] || S.dia?.[i] || i <= (S.permit || 0)) ? i : 0)), l = LEVELS[Math.min(top, LEVELS.length - 1)], T = l.gems.map(q => q[0]).filter(k => GEMS[k]).sort((a, b) => GEMS[b].price - GEMS[a].price).slice(0, 4), g = T[Math.floor(r() * T.length)]; return { gem: g, seed: Math.floor(r() * 9000) + 1, ct: Math.round((l.ct[1] * (1.25 + r() * .5)) * 10) / 10, clarity: .9 + r() * .08, col: .75 + r() * .2 }; }
export function def(k, s) {
  const K = KIND[k], st = stone(s), r = RNG(s);
  return { id: 'crack', n: K.n, sub: '', from: {}, ...K.def, build(b, I) { I.L = []; I.st = st; K.build(b, I, r); heart(I, st, ...K.stone); const x = split(2.4); x.position.set(K.out[0], 0, K.out[1]); I.scene.add(x); I.spot('leave', K.out[0], 1.25, K.out[1], 'Go back through the crack', 2.0); I.done = () => { sfx('quest'); spotAt(I, 'heart', () => I.H.m.position, 'Take the stone', 2.6); }; }, tick(I, dt) { K.tick?.(I, dt); frame(I, dt); } };
}
export function enter(c) {
  const K = KIND[c.k], first = !S.seen['crk_' + c.k]; sfx('charge', .6); sfx('ring2', .5);
  return G.pocket(def(c.k, c.s), (id, I) => {
    if (id === 'leave') { sfx('charge', .5); const d = I.taken; return G.out?.().then(() => { if (!d) return; c.done = 1; c.e = S.day; S.mg.crn = (S.mg.crn || 0) + 1; changed('own'); sfx('shatter', .5); toast('The crack closes behind you, with a sound like a very small bell. There’ll be another one.', 'good', 6000); G.save(); }); }
    if (id === 'heart') { I.hot = I.hot.filter(h => h.id !== 'heart'); I.H.m.visible = I.H.s.visible = false; I.taken = 1; const st = I.st; S.bag.gems.push({ gem: st.gem, seed: st.seed, ct: st.ct, clarity: st.clarity, col: st.col }); changed('bag'); const w = gainMana(60); void w; if (S.mg.well !== undefined && S.mg.wellMax) S.mg.well = Math.min(S.mg.wellMax, S.mg.well + 1500); sfx('quest'); toast(`${GEMS[st.gem].name}, ${st.ct} ct, in the rough. It’s in your bag.`, 'good', 5000); setTimeout(() => sliver(3, 'The five arcs have broken into splinters, and three of them are large enough to keep.'), 900); return; }
    return K.use?.(id, I);
  }).then(() => { if (!G.cur?.L) return; if (first) { S.seen['crk_' + c.k] = 1; setTimeout(() => toast(K.t, '', 9000), 500); setTimeout(() => toast(K.h, '', 9000), 9500); } else setTimeout(() => toast(K.h, '', 6000), 600); });
}
export function use(id) { if (id !== 'mc:crack') return false; const c = now(); if (!c) return true; if (!S.seen.crack) { S.seen.crack = 1; note('A crack in the air', ['You walk around it once. It looks the same from every side, and there’s nothing behind it. If you put your hand in, it’s gone up to the wrist, and it feels warm.', 'There’s a page about it in the notebook: “They’re not dangerous. I’ve been in four of them. It’s always a place that has got one thing wrong. If you find out which one it is, it lets you take something with you.”'], () => enter(c), 'Step into the crack'); return true; } enter(c); return true; }
Look.extra.push(w => { const c = now(); if (!c || SPOT[c.w].w !== w) return []; const [x, z] = SPOT[c.w].p; return [{ id: 'mc:crack', p: [x, null, z, 1.3], r: 3.2, label: 'Step into the crack', bare: 1, prop: () => { const g = new THREE.Group(), m = split(2.7); g.add(m); if (w !== 'city') m.position.y = -1.3; return g; } }]; });
export function tick(dt) { if (now() && (G.mode === 'city' || G.mode === 'hollin')) splitTime(dt); }
export function bind(g) { G = g; const was = g.tick3; g.tick3 = dt => { was?.(dt); tick(dt); }; }
