// How everything that fights you fights. Each of them has blows of its own, and each blow has a wind-up that you can learn to recognise.
// Just before the blow comes there is a mark, and the mark says what helps against it:
//   hit    a golden star: hit it now, and the blow never comes
//   guard  a white ring: catch it, on your shield at the last moment, or with a heavy blow that you are still holding back
//   step   a red blade to either side: nothing stops this one, so step aside
//   back   a violet arrow, and a circle on the floor: get out of the circle, and then go back in
// Whoever finds the right answer throws them off balance (beasts.js, daze). The first heavy blow after that counts for much more.
import { THREE, V3, PI, TAU, clamp, lerp, smooth, damp, input } from './core.js';
import { canvas } from './props.js'; import { star } from './beastkit.js';
import { sfx } from './audio.js'; import { toast } from './ui.js'; import { S, changed } from './state.js';

// ---------- the marks ----------
export const COL = { hit: '#ffd35a', guard: '#bfe4ff', step: '#ff6a4d', back: '#c79bff' };
const HOT = { hit: [5.6, 3.1, .42], guard: [2.6, 4.2, 6], step: [6.4, 1.2, .6], back: [3.2, 1.6, 5.8] }, MK = {};
const draw = { guard: x => { x.lineWidth = 9; x.beginPath(); x.arc(0, 0, 40, 0, TAU); x.stroke(); x.beginPath(); x.arc(0, 0, 9, 0, TAU); x.fill(); }, step: x => { x.lineWidth = 10; x.lineCap = x.lineJoin = 'round'; for (const s of [-1, 1]) { x.beginPath(); x.moveTo(s * 20, -26); x.lineTo(s * 48, 0); x.lineTo(s * 20, 26); x.stroke(); } x.beginPath(); x.moveTo(0, -48); x.lineTo(7, 0); x.lineTo(0, 48); x.lineTo(-7, 0); x.closePath(); x.fill(); }, back: x => { x.lineWidth = 11; x.lineCap = x.lineJoin = 'round'; for (const y of [-26, 6, 38]) { x.beginPath(); x.moveTo(-34, y - 14); x.lineTo(0, y + 10); x.lineTo(34, y - 14); x.stroke(); } } };
const sign = a => MK[a] ||= a === 'hit' ? (() => { const m = star().clone(); m.color.setRGB(...HOT.hit); m.depthTest = false; return m; })() : (() => { const [c, x] = canvas(128, 128); x.translate(64, 64); const g = x.createRadialGradient(0, 0, 0, 0, 0, 62); g.addColorStop(0, 'rgba(255,255,255,.34)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(-64, -64, 128, 128); x.strokeStyle = x.fillStyle = '#fff'; draw[a](x); const m = new THREE.SpriteMaterial({ map: new THREE.CanvasTexture(c), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, depthTest: false }); m.color.setRGB(...HOT[a]); return m; })();
// The same drawing for the notes, as a small picture
export function icon(a, s = 34) { const [c, x] = canvas(128, 128); x.translate(64, 64); x.strokeStyle = x.fillStyle = COL[a]; if (a === 'hit') for (let i = 0; i < 4; i++) { x.rotate(PI / 4); const w = i % 2 ? 9 : 4, l = i % 2 ? 58 : 38; x.beginPath(); x.moveTo(-l, 0); x.lineTo(0, -w); x.lineTo(l, 0); x.lineTo(0, w); x.closePath(); x.fill(); } else draw[a](x); c.style.width = c.style.height = s + 'px'; return c; }
export const DO = { hit: 'Hit it', guard: 'Catch it', step: 'Step aside', back: 'Get out of the circle' };
export const WHY = {
  hit: 'Hit it while the golden star is there, and the blow never comes. A shield raised at the last moment works, too.',
  guard: 'Your blow won\u2019t stop it. Raise your shield at the last moment, or hold a heavy blow back, and let the two meet.',
  step: 'Nothing stops this one, not even a shield. Step aside when you see the red mark, and it loses its balance.',
  back: 'A circle on the floor shows how far it gets. Leave the circle before the blow comes, and then go straight back in.',
};

// ---------- who does what ----------
// n: what your notes call it. a: what helps. how: what you see before it comes. w: how often. r: from how far. t: until the mark, and how long the mark lasts. u: from which level on. half: only when it's half gone.
// old: the blow itself is with the creature. Everything else runs here: sh front (default), leap, around, spot, shots. reach, ang, run, len, rest, hit, push
// body: how the whole body moves before the blow: b back, l up, p forwards, r sideways, y turned. go: the same during the blow. pose: what its limbs do, by the names in its own pose
export const MV = {
  crab: {
    snap: { n: 'Snap', a: 'hit', old: 1, w: 4, r: [0, 2.65], t: [.2, .46], reach: 1.55, how: 'It lifts both claws and opens them wide.' },
    rush: { n: 'Rush', a: 'step', w: 2.4, r: [1.5, 4.6], t: [.5, .44], reach: 1.2, ang: 1.1, run: 7.6, len: .46, cont: 1, rest: 1.25, hit: 1.1, push: 1.5, shake: 1, body: { b: .3, p: -.12 }, pose: { up: .4, arm: .12, open: .05 }, goPose: { up: .85, arm: .9, open: 1, lunge: .6 }, how: 'It ducks until its belly touches the floor, and its legs begin to drum.' },
    hook: { n: 'Hook', a: 'guard', u: 2, w: 2.4, r: [0, 2.5], t: [.5, .4], reach: 1.8, ang: 1.1, run: 3.2, len: .26, rest: .95, body: { y: .8, b: .1 }, go: { y: -.7 }, pose: { arm: .7, open: .5 }, goPose: { arm: .6, open: 1, lunge: 1 }, how: 'It turns side on and draws one claw right back.' },
  },
  king: {
    snap: { n: 'Snap', a: 'hit', old: 1, w: 3, r: [0, 3.4], t: [.24, .5], reach: 2.5, how: 'It lifts both claws and opens them wide.' },
    stomp: { n: 'Stamp', a: 'back', old: 1, w: 2.4, r: [0, 3.5], t: [.55, .62], reach: 3.7, how: 'It stands up on its back legs and holds its breath.' },
    hook: { n: 'Hook', a: 'guard', w: 2.4, r: [0, 3.2], t: [.55, .42], reach: 2.7, ang: 1.15, run: 3.4, len: .3, rest: .9, body: { y: .8, b: .2 }, go: { y: -.7 }, pose: { arm: .7, open: .5 }, goPose: { arm: .6, open: 1, lunge: 1 }, how: 'It turns side on and draws one claw right back.' },
    rush: { n: 'Avalanche', a: 'step', w: 2.6, r: [2.4, 6.5], t: [.62, .46], reach: 1.9, ang: 1.1, run: 8, len: .62, cont: 1, rest: 1.35, hit: 1.15, push: 1.9, shake: 1, snd: 'charge', body: { b: .5, p: -.1 }, pose: { up: .35, arm: .1, open: .05 }, goPose: { up: .9, arm: .9, open: 1, lunge: .6 }, how: 'It sinks down, and the ground begins to tremble under it.' },
  },
  beetle: {
    charge: { n: 'Charge', a: 'step', old: 1, w: 3, r: [2.1, 9], t: [.42, .56], reach: 1.35, how: 'It lowers its head and scrapes the floor with its feet. If there\u2019s a wall behind you, so much the better.' },
    heave: { n: 'Heave', a: 'hit', w: 3, r: [0, 2.5], t: [.3, .5], reach: 1.95, ang: .9, run: 3.4, len: .3, rest: 1.1, hit: .8, push: 1.5, body: { b: .22, p: .22 }, go: { p: -.45, l: .12 }, pose: { low: 1 }, goPose: { low: 0 }, how: 'It pushes its horn under you, flat along the floor.' },
    turn: { n: 'Swing round', a: 'guard', u: 3, w: 2, r: [0, 2.4], t: [.5, .4], reach: 2, ang: 1.6, len: .3, rest: 1, hit: .7, body: { y: 1.1, r: .12 }, go: { y: -1 }, pose: { low: .3 }, how: 'It turns its back to you, and the load on it begins to tip.' },
  },
  shard: {
    dart: { n: 'Splinter', a: 'hit', old: 1, w: 3, r: [0, 10], t: [.3, .55], how: 'It aims with all of its splinters at once. You can hit the one that comes, too, and send it back.' },
    spray: { n: 'Handful', a: 'step', w: 2, r: [2, 10], t: [.6, .4], sh: 'shots', fan: 3, len: .3, rest: 1, hit: .7, body: { b: .35, l: .3 }, pose: { spin: 14, spread: .62 }, how: 'It rises, and its splinters fly in a wide circle, faster and faster.' },
    dive: { n: 'Dive', a: 'guard', u: 4, w: 2, r: [0, 5], t: [.45, .4], reach: 1.2, ang: 1.4, run: 9, len: .5, cont: 1, rest: 1.2, body: { b: .5 }, pose: { spin: 3, spread: .16 }, goPose: { spin: 20, spread: .22 }, how: 'It pulls all of its splinters in close.' },
  },
  root: {
    burst: { n: 'Out of the floor', a: 'step', old: 1, r: null, reach: 1.05, t: [.3, .55], how: 'The floor under your feet starts to shake. Step off that spot at the last moment.' },
    snap: { n: 'Bite', a: 'hit', old: 1, w: 3, r: [0, 2.7], t: [.22, .5], reach: 2.35, how: 'It opens its flower as wide as it can.' },
    lash: { n: 'Lash', a: 'guard', w: 2.2, r: [0, 2.9], t: [.42, .42], reach: 2.75, ang: 9, len: .34, rest: .6, hit: .8, snd: 'swish', body: { }, pose: { open: .1, reach: -.7, sway: 1 }, goPose: { open: .1, reach: 1, sway: -1 }, how: 'It keeps its flower shut and bends far back.' },
  },
  hog: {
    charge: { n: 'Charge', a: 'step', old: 1, w: 3, r: [2.1, 9], t: [.42, .56], reach: 1.35, how: 'It lowers its head and paws at the ground. If there\u2019s a tree behind you, so much the better.' },
    toss: { n: 'Toss', a: 'hit', w: 3, r: [0, 2.5], t: [.3, .5], reach: 1.95, ang: .9, run: 3.4, len: .3, rest: 1.1, hit: .85, push: 1.6, body: { p: .12, b: .15 }, go: { p: -.35, l: .1 }, pose: { low: 1 }, goPose: { low: 0, arm: .8 }, how: 'It puts its tusks down low, right in front of your feet.' },
    kick: { n: 'Kick', a: 'guard', w: 2, r: [0, 2.3], t: [.5, .4], reach: 1.95, ang: 1.6, len: .3, rest: .95, hit: .9, body: { y: 1.9 }, go: { y: 2.6, p: .4, l: .1 }, pose: { low: .3 }, how: 'It turns its back on you and looks over its shoulder.' },
  },
  treecat: {
    snap: { n: 'Bite', a: 'hit', old: 1, w: 2.6, r: [0, 2.65], t: [.2, .46], reach: 1.55, how: 'It bares its teeth and lifts its front paws.' },
    pounce: { n: 'Pounce', a: 'step', w: 3, r: [2.2, 6.8], t: [.52, .40], sh: 'leap', reach: 1.35, lift: 1.25, len: .50, run: 12, rest: 1.25, hit: 1.2, push: 1.6, snd: 'growl', body: { b: .35, l: -.10 }, pose: { low: 1, up: .7, open: .05 }, goPose: { arm: 1, open: 1 }, how: 'It lies down flat, and the end of its short tail begins to twitch.' },
    claws: { n: 'Two claws', a: 'guard', w: 2.6, r: [0, 2.6], t: [.36, .42], reach: 1.85, ang: 1.2, run: 3.2, len: .30, rest: 1, hit: .9, body: { p: -.25, b: .1 }, go: { p: .2, l: .1 }, pose: { arm: 1, open: .4 }, goPose: { arm: 0, lunge: .8, open: .2 }, how: 'It sits up and spreads the toes on both of its front paws.' },
  },
  fennewt: {
    snap: { n: 'Bite', a: 'hit', old: 1, w: 3, r: [0, 2.65], t: [.2, .46], reach: 1.6, how: 'It lifts its head and opens its mouth.' },
    tail: { n: 'Tail', a: 'back', w: 2.8, r: [0, 2.8], t: [.52, .52], sh: 'around', reach: 2.6, len: .36, rest: 1.25, hit: 1.05, push: 2.0, body: { y: 1.1 }, go: { y: -2.6 }, pose: { low: .8, open: 0 }, goPose: { low: .3, open: .3 }, how: 'It bends round like a horseshoe and pulls its tail in.' },
    rush: { n: 'Rush', a: 'step', w: 2.4, r: [2.2, 6], t: [.50, .46], sh: 'leap', reach: 1.35, lift: .10, len: .55, run: 9.5, rest: 1.2, hit: 1.05, push: 1.8, snd: 'growl', body: { b: .3 }, pose: { low: 1, open: .1 }, goPose: { open: 1, lunge: 1 }, how: 'It presses its belly to the ground and blows itself up.' },
  },
  cliffram: {
    charge: { n: 'Charge', a: 'step', old: 1, w: 4, r: [2.1, 10], t: [.40, .52], reach: 1.35, how: 'It puts its head down and paws at the ground. If you stand with your back to the edge, it won\u2019t be able to stop.' },
    butt: { n: 'Butt', a: 'guard', w: 2.4, r: [0, 2.5], t: [.46, .42], reach: 1.9, ang: 1, run: 3, len: .28, rest: 1, hit: .85, push: 2, body: { p: -.35, b: .2 }, go: { p: .25, l: .12 }, pose: { low: .4, arm: .7 }, goPose: { low: 1, arm: 0 }, how: 'It gets up on its back legs.' },
  },
  wolf: {
    snap: { n: 'Bite', a: 'hit', old: 1, w: 3.4, r: [0, 2.65], t: [.2, .46], reach: 1.55, how: 'It bares its teeth and lifts its front paws.' },
    leap: { n: 'Leap', a: 'step', w: 2.6, r: [2, 5.6], t: [.46, .42], sh: 'leap', reach: 1.3, lift: .85, len: .46, run: 11, rest: 1.2, hit: 1.15, push: 1.4, snd: 'growl', body: { b: .35, l: -.05 }, pose: { low: 1, up: .8, open: .1 }, goPose: { arm: .9, open: 1 }, how: 'It crouches down, and its back legs tread the ground.' },
    circle: { n: 'Flank', a: 'guard', w: 2.2, r: [0, 3], t: [.44, .4], reach: 1.8, ang: 1.3, run: 5.4, len: .3, rest: .9, body: { y: 1.0, r: .1 }, go: { y: -.4 }, pose: { low: .6, open: .3 }, goPose: { lunge: 1, open: 1 }, how: 'It shows you its side and looks away from you.' },
  },
  rimewolf: {
    snap: { n: 'Bite', a: 'hit', old: 1, w: 3.2, r: [0, 2.65], t: [.2, .46], reach: 1.6, how: 'It bares its teeth and lifts its front paws.' },
    leap: { n: 'Leap', a: 'step', w: 2.8, r: [2, 6], t: [.44, .42], sh: 'leap', reach: 1.35, lift: .9, len: .46, run: 12, rest: 1.2, hit: 1.15, push: 1.5, snd: 'growl', body: { b: .35, l: -.05 }, pose: { low: 1, up: .8, open: .1 }, goPose: { arm: .9, open: 1 }, how: 'It crouches down, and its back legs tread the snow.' },
    breath: { n: 'Cold breath', a: 'back', w: 2.6, r: [0, 3], t: [.62, .5], sh: 'around', reach: 2.7, len: .42, rest: 1.35, hit: .55, push: .8, fx: 'snow', cold: 4, snd: 'gust', body: { p: .18, b: .1 }, pose: { low: 1, open: 0 }, goPose: { arm: .7, open: 1 }, how: 'It puts its nose to the ground, and the snow around its paws begins to turn. If it catches you, your legs are stiff for a few seconds.' },
    circle: { n: 'Flank', a: 'guard', w: 2, r: [0, 3], t: [.44, .4], reach: 1.85, ang: 1.3, run: 5.4, len: .3, rest: .9, body: { y: 1.0, r: .1 }, go: { y: -.4 }, pose: { low: .6, open: .3 }, goPose: { lunge: 1, open: 1 }, how: 'It shows you its side and looks away from you.' },
  },
  basil: {
    snap: { n: 'Bite', a: 'hit', old: 1, w: 3, r: [0, 2.75], t: [.24, .48], reach: 1.7, how: 'It lifts its head and opens its mouth.' },
    club: { n: 'Tail', a: 'back', w: 2.8, r: [0, 3], t: [.58, .54], sh: 'around', reach: 2.9, len: .40, rest: 1.35, hit: 1.2, push: 2.4, body: { y: 1.2, l: -.03 }, go: { y: -2.8 }, pose: { low: .8, open: 0 }, goPose: { low: .3, open: .4 }, how: 'It turns its side to you, and the lump of stone at the end of its tail comes off the ground.' },
    stare: { n: 'Stare', a: 'guard', w: 2.8, r: [1.2, 7], t: [.66, .56], sh: 'gaze', reach: 7.5, len: .5, rest: 1.6, hit: .5, push: .3, cold: 5, eye: 1, snd: 'steam', body: { p: -.12, l: .04 }, pose: { arm: .5, open: .1 }, goPose: { arm: .3, open: .35 }, how: 'It stands still and its eyes light up. Hold your shield or your blade between you and them, or look away. If it catches your eye, your legs turn as heavy as stone.' },
    rush: { n: 'Rush', a: 'step', w: 2.2, r: [2.4, 6.5], t: [.54, .48], sh: 'leap', reach: 1.45, lift: .06, len: .60, run: 9.5, rest: 1.25, hit: 1.15, push: 2.0, snd: 'growl', body: { b: .3 }, pose: { low: 1, open: .1 }, goPose: { open: 1, lunge: 1 }, how: 'It presses its belly to the ground and scrapes with one foot.' },
  },
  lure: {
    bite: { n: 'Bite', a: 'hit', w: 3, r: [0, 2.95], t: [.36, .52], reach: 2.75, ang: 1.05, len: .34, rest: 1.0, snd: 'snap2', body: { p: -.10 }, go: { p: .17 }, pose: { op: 1 }, goPose: { op: 0 }, how: 'It leans back until the whole crown creaks, and opens as wide as it can.' },
    lash: { n: 'Lash', a: 'guard', w: 2.4, r: [0, 3.2], t: [.46, .44], reach: 3.1, ang: 9, len: .42, rest: .95, hit: .9, push: 1.6, snd: 'swish', body: { r: .03 }, pose: { op: .15, lash: -1 }, goPose: { op: .15, lash: 1 }, how: 'It shuts its mouth, and all of its roots bend back to the same side.' },
    slam: { n: 'All its roots', a: 'back', w: 2.3, r: [0, 3.2], t: [.62, .58], sh: 'around', reach: 3.5, len: .44, rest: 1.4, hit: 1.15, push: 2, body: { l: .05 }, pose: { op: .3, slam: -1 }, goPose: { op: 0, slam: 1 }, how: 'Every root stands straight up in the air, and for a moment none of them moves.' },
    spear: { n: 'Out of the ground', a: 'step', old: 1, r: null, reach: 1.05, t: [.3, .6], how: 'When you stand further away, it keeps quite still, and the ground under your feet begins to shake.' },
  },
  toad: {
    snap: { n: 'Bite', a: 'hit', old: 1, w: 3, r: [0, 2.65], t: [.2, .46], reach: 1.55, how: 'It rears up and opens its mouth.' },
    flop: { n: 'Belly flop', a: 'back', w: 2.4, r: [0, 2.7], t: [.55, .55], sh: 'around', reach: 2.5, lift: 1.1, len: .5, rest: 1.3, hit: 1.15, push: 1.4, body: { l: -.06 }, pose: { low: 1, up: .7, open: 0 }, goPose: { arm: 1 }, how: 'It blows itself up until it\u2019s as round as a ball.' },
    tongue: { n: 'Tongue', a: 'guard', w: 2.4, r: [1.5, 4], t: [.46, .4], reach: 3.7, ang: .4, len: .3, rest: 1, hit: .8, fx: 'tongue', body: { p: -.16, b: .12 }, go: { p: .12 }, pose: { open: .15 }, goPose: { open: 1 }, how: 'It sits quite still, shuts its mouth, and swallows.' },
  },
  cinder: {
    dart: { n: 'Ember', a: 'hit', old: 1, w: 3, r: [0, 10], t: [.3, .55], how: 'It begins to glow in the middle. You can hit the ember that comes, too, and send it back.' },
    spray: { n: 'Handful', a: 'step', w: 2, r: [2, 10], t: [.6, .4], sh: 'shots', fan: 3, len: .3, rest: 1, hit: .7, body: { b: .35, l: .3 }, pose: { spin: 14, spread: .62 }, how: 'It rises, and the sparks around it fly faster and faster.' },
    flare: { n: 'Flare', a: 'back', w: 3, r: [0, 2.8], t: [.55, .5], sh: 'around', reach: 2.4, len: .36, rest: 1.2, hit: 1.1, fx: 'fire', snd: 'burst', body: { l: -.5 }, pose: { spin: 2, spread: .12 }, goPose: { spin: 24, spread: .7 }, how: 'It sinks to the ground and goes dark.' },
  },
  stag: {
    charge: { n: 'Charge', a: 'step', old: 1, w: 3, r: [2.8, 14], t: [.45, .62], reach: 1.7, how: 'It lowers its antlers and paws at the ground. A tree behind you would help.' },
    stomp: { n: 'Hooves', a: 'back', old: 1, w: 2.6, r: [0, 3.6], t: [.5, .6], reach: 3.7, how: 'It rears up until it\u2019s twice as tall as you.' },
    toss: { n: 'Antlers', a: 'hit', w: 2.8, r: [0, 3.4], t: [.42, .5], reach: 2.7, ang: .8, run: 4, len: .32, rest: 1, push: 1.8, body: { b: .3 }, go: { p: -.12 }, pose: { low: 1 }, goPose: { low: 0, arm: .7 }, how: 'It turns its head sideways and hooks one antler under you.' },
    sweep: { n: 'Both ways', a: 'guard', half: 1, w: 2.4, r: [0, 3.2], t: [.4, .42], reach: 2.7, ang: 1.4, len: .32, rest: .9, body: { y: .7 }, go: { y: -.8 }, pose: { low: .7 }, how: 'It holds its head down and swings it round to one side.' },
  },
  eel: {
    bite: { n: 'Bite', a: 'hit', old: 1, w: 3.4, r: [0, 9], t: [.34, .52], reach: 2.3, how: 'It comes up out of the ash and opens its jaws.' },
    thrash: { n: 'Thrash', a: 'back', w: 2, r: [0, 2.3], t: [.5, .5], sh: 'around', reach: 2.25, len: .5, rest: 1.35, hit: .9, spin: 9, fx: 'ash', pose: { up: .55, open: .1 }, goPose: { up: .35, open: .6, bite: .8 }, how: 'It comes up only half way and winds itself into a ring.' },
  },
  oldeel: {
    bite: { n: 'Bite', a: 'hit', old: 1, w: 3, r: [0, 9], t: [.42, .63], reach: 3.5, how: 'It comes up out of the ash and opens its jaws.' },
    leap: { n: 'Over your head', a: 'step', old: 1, w: 2.4, r: [0, 9], t: [.45, .55], reach: 3, how: 'Its back rises out of the ash all the way along.' },
    thrash: { n: 'Thrash', a: 'back', w: 2.2, r: [0, 3.8], t: [.6, .6], sh: 'around', reach: 3.7, len: .6, rest: 1.5, spin: 8, fx: 'ash', pose: { up: .55, open: .1 }, goPose: { up: .35, open: .6, bite: .8 }, how: 'It comes up only half way and winds itself into a ring.' },
  },
  gulp: { bite: { n: 'Chew', a: 'hit', old: 1, r: null, t: [.1, .75], reach: 1, how: 'It has you by the boots, and all of its teeth stand up. You can pull yourself out as well: jump, three times.' } },
  angler: {
    bite: { n: 'Bite', a: 'hit', old: 1, w: 3.2, r: [0, 2.7], t: [.24, .52], reach: 1.45, how: 'Its lamp goes dark, and its mouth opens.' },
    dart: { n: 'Dart', a: 'step', w: 2.4, r: [1.5, 4], t: [.46, .42], reach: 1.2, ang: 1, run: 9, len: .42, cont: 1, rest: 1.2, hit: 1.1, fx: 'water', body: { b: .4 }, pose: { low: 1, open: .05, lu: .1 }, goPose: { open: 1, lu: 1.4 }, how: 'It backs away from you, and its lamp goes out.' },
    slap: { n: 'Tail', a: 'guard', w: 2, r: [0, 2.3], t: [.46, .4], reach: 1.9, ang: 1.7, len: .3, rest: 1, hit: .85, fx: 'water', body: { y: 1.5 }, go: { y: -1.9 }, pose: { low: .4, open: .1 }, how: 'It turns its side to you and spreads its tail.' },
  },
  arm: {
    grab: { n: 'Grab', a: 'hit', old: 1, w: 3, r: [0, 9], t: [.28, .54], reach: 3.9, how: 'It draws back like a whip. If it gets hold of you, hit it, or shut your lamp.' },
    slam: { n: 'Slam', a: 'step', old: 1, w: 2.2, r: [0, 9], t: [.5, .46], reach: 3.9, how: 'It stands up straight, as high as it can.' },
  },
  lighter: {
    bite: { n: 'Bite', a: 'hit', old: 1, w: 3, r: [0, 20], t: [.45, .68], reach: 4.6, how: 'It lifts its head and opens its jaws over you.' },
    sweep: { n: 'Sweep', a: 'step', old: 1, w: 2, r: [2.6, 20], t: [.45, .75], reach: 5, how: 'It lays its head down sideways, close to the water. A pillar between you and it helps, too.' },
    dark: { n: 'Lights out', a: 'guard', old: 1, half: 1, w: 1.8, r: [0, 20], t: [1.7, .68], reach: 4.6, how: 'All of its lamps go out, and the head comes back from the other side.' },
  },
  // ---------- in the Maw ----------
  mawling: {
    snap: { n: 'Snap', a: 'hit', w: 3, r: [0, 2.5], t: [.30, .50], reach: 1.75, ang: 1.0, run: 4.5, len: .28, rest: .9, snd: 'gnash', pose: { open: 1.15, low: -.4 }, goPose: { go: 1, open: 0, low: .3, lunge: 1 }, how: 'It opens its mouth right in front of you, as wide as it goes.' },
    leap: { n: 'Jump', a: 'step', w: 2.5, r: [1.9, 5.4], t: [.52, .46], sh: 'leap', reach: 1.25, lift: .75, len: .46, run: 9.5, rest: 1.25, hit: 1.1, push: 1.6, snd: 'swish', pose: { low: 1.7, open: .1 }, goPose: { go: 1, run: 1, low: -.6, open: 1.2 }, how: 'It presses itself flat against the floor and shuts its mouth.' },
    grind: { n: 'Grinding teeth', a: 'guard', w: 2.4, r: [0, 2.6], t: [.46, .46], reach: 1.8, ang: 1.1, run: 5, len: .34, rest: 1.0, push: 1.6, snd: 'gnash', shake: 1, pose: { open: .16, puff: .3, low: .3 }, goPose: { go: 1, open: .5, puff: 0, lunge: .9 }, how: 'It keeps its teeth together and grinds them, and its whole body shakes.' },
    retch: { n: 'It brings something up', a: 'back', w: 2.0, r: [0, 2.7], t: [.62, .60], sh: 'around', reach: 2.4, len: .40, rest: 1.3, push: 1.8, snd: 'squelch', pose: { puff: 1.9, open: 0, low: -.5 }, goPose: { go: 1, puff: -.3, open: 1.25, spray: 1 }, how: 'It swells up like a ball.' },
  },
  feeler: {
    grab: { n: 'Grab', a: 'hit', w: 3, r: [0, 3.6], t: [.34, .52], reach: 3.1, ang: .85, len: .28, rest: .95, snd: 'gnash', pose: { bk: 1, open: 1.1 }, goPose: { go: 1, bk: 0, re: 1, open: .1 }, how: 'It bends backwards, and the small mouth at the end opens.' },
    lash: { n: 'Lash', a: 'step', w: 2.4, r: [0, 3.6], t: [.60, .48], reach: 3.5, ang: .32, len: .28, rest: 1.15, hit: 1.1, push: 1.6, snd: 'swish', pose: { up: 1, open: 0 }, goPose: { go: 1, up: 0, dn: 1, boom: 1 }, how: 'It stands up straight, all of it, and trembles.' },
    sweep: { n: 'Sweep', a: 'guard', w: 2.3, r: [0, 3.3], t: [.50, .46], reach: 3.1, ang: 1.4, len: .32, rest: 1.05, push: 1.5, snd: 'swish', pose: { sd: 1, open: .2 }, goPose: { go: 1, sd: 0, sw: 1 }, how: 'It leans far out to one side.' },
  },
  mawarm: {
    grab: { n: 'Grab', a: 'hit', w: 3, r: [0, 4.5], t: [.36, .52], reach: 4.0, ang: .85, len: .30, rest: .95, snd: 'gnash', pose: { bk: 1, open: 1.1 }, goPose: { go: 1, bk: 0, re: 1, open: .1 }, how: 'It bends backwards, and the small mouth at the end opens.' },
    lash: { n: 'Lash', a: 'step', w: 2.4, r: [0, 4.5], t: [.62, .50], reach: 4.4, ang: .32, len: .30, rest: 1.15, hit: 1.1, push: 1.7, snd: 'swish', pose: { up: 1, open: 0 }, goPose: { go: 1, up: 0, dn: 1, boom: 1 }, how: 'It stands up straight, all of it, and trembles.' },
    sweep: { n: 'Sweep', a: 'guard', w: 2.3, r: [0, 4.1], t: [.52, .48], reach: 3.9, ang: 1.4, len: .34, rest: 1.05, push: 1.6, snd: 'swish', pose: { sd: 1, open: .2 }, goPose: { go: 1, sd: 0, sw: 1 }, how: 'It leans far out to one side.' },
  },
  themaw: {
    tongue: { n: 'Tongue', a: 'hit', w: 3, r: [0, 9], t: [.42, .62], reach: 8.6, ang: 1.5, len: .30, rest: 1.05, snd: 'swish', pose: { open: 1.05, tg: .86 }, goPose: { go: 1, open: 1.1, tg: 1.02 }, how: 'The tongue comes out and lifts its tip right in front of you.' },
    suck: { n: 'It breathes in', a: 'step', w: 2.5, r: [0, 9], t: [.85, .52], reach: 4.6, ang: 1.5, len: .32, rest: 1.3, hit: 1.15, push: 2.4, snd: 'gnash', pose: { open: 1.28, puff: .5, suck: 1 }, goPose: { go: 1, open: .05, puff: 0, punch: .5 }, how: 'The mouth opens as wide as it goes, and it pulls you towards it. Then it bites.' },
    roar: { n: 'Roar', a: 'guard', w: 2.3, r: [0, 9], t: [.60, .52], reach: 8.5, ang: 1.5, len: .40, rest: 1.15, hit: .85, push: 2.6, snd: 'roar', pose: { open: .22, puff: 1.4 }, goPose: { go: 1, open: 1.2, puff: -.3, roar: 1 }, how: 'It swells up, and the lips are drawn in.' },
    lips: { n: 'It throws itself forward', a: 'back', w: 2.2, r: [0, 4.4], t: [.66, .66], sh: 'around', reach: 4.4, len: .44, rest: 1.4, push: 2.6, snd: 'squelch', pose: { open: .02, puff: 1.1, punch: -.5 }, goPose: { go: 1, open: .02, puff: 0, punch: 1 }, how: 'It pulls itself back into the wall, with its lips shut tight.' },
  },
  // ---------- on the Bridges ----------
  ram: {
    charge: { n: 'Charge', a: 'step', w: 3.2, r: [2.6, 8.5], t: [.60, .50], reach: 1.5, ang: .75, run: 10, cont: 1, len: .95, rest: 1.3, hit: 1.15, push: 3.2, snd: 'growl', pose: { low: 1, back: .5 }, goPose: { go: 1, run: 1, low: .85, back: 0, lunge: .4 }, how: 'It puts its head down and scrapes the ground with one foot.' },
    butt: { n: 'Butt', a: 'guard', w: 2.8, r: [0, 2.7], t: [.44, .44], reach: 1.75, ang: .95, run: 5.5, len: .28, rest: .95, push: 2, body: { b: .2 }, pose: { low: .85, back: .7, open: .02 }, goPose: { go: 1, low: .55, lunge: 1, back: 0 }, how: 'It takes a step back and tucks in its chin, until you only see the horns.' },
    hook: { n: 'Hook', a: 'hit', w: 2.8, r: [0, 2.5], t: [.28, .48], reach: 1.7, ang: 1.0, run: 3, len: .28, rest: .9, snd: 'gnash', pose: { side: 1, open: 1 }, goPose: { go: 1, side: -.7, open: .1, lunge: .5 }, how: 'It turns its head to one side and opens its mouth.' },
    rear: { n: 'Hooves', a: 'back', w: 2.1, r: [0, 2.6], t: [.55, .55], sh: 'around', reach: 2.3, len: .40, rest: 1.25, push: 2.2, snd: 'growl', pose: { rear: 1 }, goPose: { go: 1, rear: 0, low: .3 }, how: 'It stands up on its back legs.' },
  },
  clinger: {
    grab: { n: 'Grab', a: 'hit', w: 3, r: [0, 2.6], t: [.34, .50], reach: 2.2, ang: 1.15, len: .30, rest: 1.0, snd: 'swish', pose: { pk: 1, up: 1, open: .5 }, goPose: { go: 1, up: 0, re: 1, open: .9 }, how: 'One arm goes straight up, and the claws on it open.' },
    sweep: { n: 'Both arms', a: 'back', w: 2.2, r: [0, 2.6], t: [.58, .62], sh: 'around', reach: 2.0, len: .42, rest: 1.35, push: 1.4, snd: 'swish', pose: { pk: .8, wd: 1, open: .3 }, goPose: { go: 1, pk: .8, wd: 0, cl: 1, open: 1 }, how: 'Both arms lie flat on the bridge, far out to the left and the right.' },
    pull: { n: 'Pull', a: 'guard', w: 2.2, r: [0, 2.6], t: [.50, .46], reach: 2.3, ang: 1.15, len: .30, rest: 1.05, hit: .8, push: -1.5, snd: 'shriek', pose: { pk: 1, up: .5, open: 1 }, goPose: { go: 1, up: 0, re: 1, open: 1 }, how: 'It opens its mouth as wide as it goes, and one arm bends behind its head.' },
  },
  bellwether: {
    charge: { n: 'Charge', a: 'step', w: 3.2, r: [2.8, 9.5], t: [.68, .52], reach: 2.1, ang: .75, run: 10.5, cont: 1, len: 1.0, rest: 1.35, hit: 1.1, push: 3.4, snd: 'growl', pose: { low: 1, back: .5 }, goPose: { go: 1, run: 1, low: .85, back: 0, lunge: .4 }, how: 'It puts its head down and scrapes the ground with one foot. The bell hangs quite still.' },
    butt: { n: 'Butt', a: 'guard', w: 2.8, r: [0, 3.6], t: [.48, .46], reach: 2.45, ang: .95, run: 6, len: .30, rest: 1.0, push: 2.2, body: { b: .2 }, pose: { low: .85, back: .7, open: .02 }, goPose: { go: 1, low: .55, lunge: 1, back: 0 }, how: 'It takes a step back and tucks in its chin, until you only see the horns.' },
    hook: { n: 'Hook', a: 'hit', w: 2.8, r: [0, 3.3], t: [.34, .52], reach: 2.4, ang: 1.0, run: 3, len: .30, rest: .95, snd: 'gnash', pose: { side: 1, open: 1 }, goPose: { go: 1, side: -.7, open: .1, lunge: .5 }, how: 'It turns its head to one side and opens its mouth.' },
    rear: { n: 'Hooves', a: 'back', w: 2.2, r: [0, 3.4], t: [.62, .62], sh: 'around', reach: 3.3, len: .42, rest: 1.35, push: 2.4, snd: 'growl', pose: { rear: 1 }, goPose: { go: 1, rear: 0, low: .3 }, how: 'It stands up on its back legs, and then it\u2019s twice as tall as you.' },
    ring: { n: 'The bell', a: 'hit', w: 2, r: [0, 99], t: [.45, 1.35], sh: 'none', len: .9, rest: .7, snd: 'bell', pose: { back: .8, ring: .35 }, goPose: { go: 1, back: .6, ring: 1, open: .6 }, how: 'It lifts its head as high as it can and starts to swing it. Hit it before the bell rings, or two more will come.' },
  },
  // ---------- in the Thorn Garden ----------
  briar: {
    bite: { n: 'Bite', a: 'hit', w: 3.2, r: [0, 2.7], t: [.24, .46], reach: 1.75, ang: .9, run: 4.6, len: .28, rest: .95, snd: 'gnash', body: { b: .14 }, pose: { open: 1, low: .15 }, goPose: { open: 0, lunge: 1, low: 0 }, how: 'It opens its jaws, and you can see all the way down.' },
    leap: { n: 'Leap', a: 'step', w: 2.6, r: [2, 5.8], t: [.48, .42], sh: 'leap', reach: 1.35, lift: .85, len: .46, run: 11, rest: 1.25, hit: 1.15, push: 1.4, snd: 'growl', body: { b: .34 }, pose: { low: 1, open: .08 }, goPose: { low: 0, open: 1, up: .5, lunge: 1 }, how: 'It presses itself flat on the ground, with its back legs under it.' },
    shake: { n: 'Shake', a: 'back', w: 2, r: [0, 2.5], t: [.55, .55], sh: 'around', reach: 2.4, len: .40, rest: 1.25, hit: .9, push: 1.3, snd: 'leaf', body: {}, pose: { bris: 1, low: .3, open: .04 }, goPose: { bris: 1, spin: 1, low: .1 }, how: 'It stands quite still, and all of the thorns on its back stand up.' },
    shoulder: { n: 'Shoulder', a: 'guard', w: 2.2, r: [0, 3.1], t: [.46, .42], reach: 1.85, ang: 1.3, run: 5.2, len: .3, rest: .95, body: { y: 1.0, r: .14 }, go: { y: -.5 }, pose: { low: .4, open: .04, bris: .4 }, goPose: { low: 0, lunge: .6, bris: .6 }, how: 'It turns its side towards you and leans over.' },
  },
  creeper: {
    lash: { n: 'Lash', a: 'hit', w: 3, r: [0, 2.8], t: [.36, .52], reach: 2.75, ang: .75, len: .30, rest: 1.0, snd: 'swish', pose: { bk: 1, open: .35 }, goPose: { bk: 0, re: 1, open: .9 }, how: 'One arm goes far back over its head.' },
    round: { n: 'All three', a: 'back', w: 2.3, r: [0, 2.7], t: [.55, .60], sh: 'around', reach: 2.75, len: .46, rest: 1.3, push: 1.3, snd: 'swish', pose: { fl: 1, open: .02 }, goPose: { fl: 1, sp: 1, open: .6 }, how: 'All three arms lie down flat on the floor.' },
    grab: { n: 'Grab', a: 'guard', w: 2.2, r: [1.5, 3.9], t: [.5, .44], reach: 3.8, ang: .45, len: .32, rest: 1.05, hit: .85, push: .4, snd: 'swish', pose: { bk: .45, open: 1 }, goPose: { bk: 0, re: 1, open: 1 }, how: 'The leaves on top of it open wide, and one arm bends a little.' },
  },
  therose: {
    bite: { n: 'Bite', a: 'hit', w: 3, r: [0, 3.5], t: [.45, .62], reach: 3.3, ang: .65, len: .34, rest: 1.05, snd: 'gnash', pose: { hy: 2.5, hz: -.15, pi: .1, open: 1.1 }, goPose: { hy: 1.15, hz: 99, pi: .35, open: .35, fast: 1 }, how: 'It leans back and opens all of its petals.' },
    slam: { n: 'Both arms', a: 'step', w: 2.4, r: [0, 4.7], t: [.62, .52], reach: 4.6, ang: .30, len: .32, rest: 1.15, hit: 1.1, push: 1.7, snd: 'swish', pose: { sl: 1, open: .4, hy: 1.9, hz: .3, pi: .2 }, goPose: { sl: 0, dn: 1, boom: 1, fast: 1 }, how: 'The two arms in front go straight up, and for a moment they tremble.' },
    sweep: { n: 'Sweep', a: 'guard', w: 2.3, r: [0, 4.2], t: [.5, .5], reach: 4.1, ang: 1.35, len: .34, rest: 1.0, push: 1.5, snd: 'swish', pose: { bk: 1, sa: 1.75, open: .3 }, goPose: { bk: 0, sw: 1, sa: -1.1, fast: 1 }, how: 'One arm reaches far out to the side.' },
    dust: { n: 'Pollen', a: 'back', w: 2.1, r: [0, 4.3], t: [.75, .75], sh: 'around', reach: 4.3, len: .46, rest: 1.35, hit: .9, push: 2, snd: 'burst', pose: { hy: 1.75, hz: .25, pi: -1.0, open: .02 }, goPose: { hy: 1.95, pi: -1.2, open: 1.25, puff: 1, fast: 1 }, how: 'It looks up at the roof and shuts its petals tight.' },
    spit: { n: 'Thorns', a: 'step', w: 2.2, r: [3.9, 16], t: [.55, .5], sh: 'shots', fan: 5, len: .34, rest: 1.0, hit: .6, snd: 'burst', pose: { hy: 2.3, hz: .1, pi: .05, open: .75 }, goPose: { hy: 2.2, hz: .8, open: 1.15, fast: 1 }, how: 'You are too far away for it. It draws its head back and takes aim.' },
  },
  grub: {
    bite: { n: 'Bite', a: 'hit', old: 1, w: 3, r: [0, 1.6], t: [.32, .52], reach: 1.85, how: 'It rears up in front of you.' },
    latch: { n: 'Jump', a: 'guard', w: 2.6, r: [1.1, 3], t: [.42, .4], sh: 'leap', reach: 1.15, lift: .55, len: .4, run: 8, rest: 1.15, hit: .9, body: { b: .2 }, pose: { rear: 0, amt: 0 }, goPose: { bite: 1, rear: .8 }, how: 'It rolls up tight and keeps still.' },
  },
  drone: {
    sting: { n: 'Sting', a: 'hit', old: 1, w: 3, r: [0, 4], t: [.28, .52], reach: 2.35, how: 'It lifts its long sting over its head.' },
    dive: { n: 'Dive', a: 'step', w: 2.4, r: [2.2, 5.4], t: [.5, .42], reach: 1.15, ang: 1.3, run: 9.6, len: .5, cont: 1, rest: 1.35, hit: 1.1, body: { b: .5, l: .45 }, go: { l: -.45 }, pose: { arm: 0 }, goPose: { whip: 1 }, how: 'It rises and backs away, and the humming gets higher.' },
    fan: { n: 'Beat of its wings', a: 'back', u: 3, w: 1.6, r: [0, 2.2], t: [.5, .5], sh: 'around', reach: 2.1, len: .3, rest: 1.1, hit: .6, push: 2.2, body: { l: -.4 }, pose: { arm: .2 }, how: 'It sinks to the floor and spreads its wings.' },
  },
  mother: {
    slam: { n: 'Tentacle', a: 'step', old: 1, w: 3, r: [0, 4.9], t: [.42, .6], reach: 4.9, how: 'One arm goes up, and there\u2019s a ring of dust where you stand.' },
    maw: { n: 'Bite', a: 'hit', w: 3, r: [0, 4.2], t: [.5, .55], reach: 3.7, ang: .9, len: .36, rest: 1, body: { b: .3 }, go: { p: .3, b: -.75 }, pose: { open: .4, up: 1.05 }, goPose: { open: 1.3, up: .7 }, how: 'She leans back, and all of her teeth turn outwards.' },
    shriek: { n: 'Shriek', a: 'back', w: 2, r: [0, 4.6], t: [.7, .65], sh: 'around', reach: 4.5, len: .4, rest: 1.2, hit: .85, push: 2, snd: 'shriek', pose: { open: .1, heave: 1, up: .9 }, goPose: { open: 1.4, up: 1.2 }, how: 'She breathes in, and her whole body swells up.' },
  },
  // ---------- in the halls (husks.js has the blows themselves) ----------
  sword: { slash: { n: 'Cut', a: 'hit', how: 'It draws its arm back over its shoulder.' }, again: { n: 'Second cut', a: 'guard', how: 'It comes straight after the first one, from the other side.' }, thrust: { n: 'Thrust', a: 'step', how: 'It pulls the point back to its hip.' } },
  mace: { smash: { n: 'Smash', a: 'step', how: 'It lifts its weapon high over its head.' }, bash: { n: 'Shield', a: 'hit', how: 'It pulls its shield back, and for once there\u2019s nothing in front of it.' }, low: { n: 'Low blow', a: 'guard', how: 'It holds its weapon low and far out to the side.' } },
  spear: { thrust: { n: 'Thrust', a: 'guard', how: 'It pulls the spear back with both hands.' }, sweep_: { n: 'Round', a: 'back', how: 'It holds the spear by the end and lets it swing far out.' }, butt: { n: 'Other end', a: 'hit', how: 'It turns the spear round, because you\u2019re too close for the point.' } },
  lamp: { fire: { n: 'Fire', a: 'hit', old: 1, w: 3, r: [0, 11], t: [.35, .6], how: 'Its light gets brighter. You can hit what comes, too, and send it back.' }, flare: { n: 'Flare', a: 'back', w: 3, r: [0, 2.7], t: [.55, .5], sh: 'around', reach: 2.3, len: .34, rest: 1.1, fx: 'fire', snd: 'burst', body: { l: -.35 }, pose: { hot: .05 }, goPose: { hot: 2.4 }, how: 'It sinks down and almost goes out.' } },
  mimic: {
    bite: { n: 'Lid', a: 'hit', old: 1, w: 3, r: [0, 3], t: [.3, .5], reach: 1.6, how: 'It opens its lid as far as the hinges go.' },
    tongue: { n: 'Tongue', a: 'guard', w: 2.4, r: [1.4, 4], t: [.46, .42], reach: 3.7, ang: .4, len: .3, rest: 1, hit: .85, fx: 'tongue', body: { p: -.2, b: .15 }, go: { p: .15 }, pose: { open: .1 }, goPose: { open: 1.2 }, how: 'It keeps its lid shut, leans back, and something moves inside.' },
    drop: { n: 'Drop', a: 'step', w: 2.4, r: [1.2, 4.6], t: [.5, .44], sh: 'leap', reach: 1.35, lift: 1.5, len: .6, run: 9, rest: 1.35, hit: 1.2, push: 1.4, snd: 'claw', body: { l: -.12 }, pose: { open: 0, up: .6 }, goPose: { open: .4 }, how: 'It bends all of its legs at once.' },
  },
  steward: { B_sweep: { n: 'Round of the table', a: 'guard' }, B_back: { n: 'And back again', a: 'guard', how: 'It follows the first one without a pause.' }, B_smash: { n: 'Smash', a: 'step' }, B_jab: { n: 'Elbow', a: 'hit' }, B_throw: { n: 'Throw', a: 'hit' } },
  cantor: { B_thrust: { n: 'Long thrust', a: 'step' }, B_toll: { n: 'Toll', a: 'hit', how: 'He lifts the bell with both arms and waits. Don\u2019t let him ring it.' }, B_sweep: { n: 'Sweep', a: 'guard' }, B_jab: { n: 'Elbow', a: 'hit' }, B_throw: { n: 'Throw', a: 'hit' } },
  smith: { B_smash: { n: 'Hammer', a: 'step' }, B_sweep: { n: 'Sweep', a: 'back' }, B_jab: { n: 'Shoulder', a: 'hit' }, B_toll: { n: 'Two rings', a: 'guard', how: 'He holds the hammer up for longer than he needs to.' }, B_throw: { n: 'Throw', a: 'hit' } },
  miller: { B_sweep: { n: 'Turn of the wheel', a: 'back' }, B_smash: { n: 'Millstone', a: 'step' }, B_roll: { n: 'Rolling stone', a: 'hit', how: 'He turns the stone on its edge.' }, B_jab: { n: 'Shoulder', a: 'hit' }, B_back: { n: 'And back again', a: 'guard', how: 'It follows the first one without a pause.' }, B_throw: { n: 'Throw', a: 'hit' } },
  warden: { B_sweep: { n: 'Sweep', a: 'guard' }, B_smash: { n: 'Trunk', a: 'step' }, B_roots: { n: 'Roots', a: 'hit', how: 'It pushes both hands into the ground.' }, B_back: { n: 'And back again', a: 'guard', how: 'It follows the first one without a pause.' }, B_throw: { n: 'Throw', a: 'hit' } },
  quarter: { Q_sweep: { n: 'Sweep', a: 'back' }, Q_stamp: { n: 'Stamp', a: 'step' }, Q_drop: { n: 'From above', a: 'hit', how: 'It reaches up to the ceiling.' }, B_jab: { n: 'Shoulder', a: 'guard', how: 'It leans in with one shoulder.' }, B_throw: { n: 'Throw', a: 'hit' } },
  collection: { C_sweep: { n: 'Sweep', a: 'guard' }, C_snip: { n: 'Snip', a: 'step' }, C_slam: { n: 'Slam', a: 'back' }, C_fall: { n: 'From above', a: 'hit', how: 'It reaches up to the ceiling.' }, B_throw: { n: 'Throw', a: 'hit' } },
  halvard: { H_sweep: { n: 'Sweep', a: 'guard' }, H_mace: { n: 'Mace', a: 'step' }, H_reach: { n: 'Long arm', a: 'hit', how: 'One arm goes back much further than an arm should.' }, H_floor: { n: 'Through the floor', a: 'hit', how: 'He pushes both hands into the floor.' }, B_back: { n: 'And back again', a: 'guard', how: 'It follows the first one without a pause.' }, B_throw: { n: 'Throw', a: 'hit' } },
  foreman: { B_sweep: { n: 'Wide cut', a: 'guard' }, B_smash: { n: 'Felling cut', a: 'step' }, F_arms: { n: 'All hands', a: 'hit', how: 'All the arms on his back stretch out sideways at once.' }, B_roots: { n: 'Roots', a: 'hit', how: 'He leans on his axe and pushes something into the ground.' }, B_back: { n: 'And back again', a: 'guard', how: 'It follows the first one without a pause.' }, B_throw: { n: 'Throw', a: 'hit' } },
  tide: { T_sweep: { n: 'Undertow', a: 'back' }, T_hook: { n: 'Hook', a: 'guard' }, T_wave: { n: 'Wave', a: 'step' }, T_drop: { n: 'From above', a: 'hit', how: 'It reaches up to the ceiling, and water runs down its arms.' }, B_throw: { n: 'Throw', a: 'hit' } },
  lodger: { B_sweep: { n: 'Sweep', a: 'back' }, B_thrust: { n: 'Splinter', a: 'guard' }, B_smash: { n: 'Smash', a: 'step' }, B_roots: { n: 'Out of the floor', a: 'hit', how: 'It pushes both hands into the floor.' }, B_throw: { n: 'Throw', a: 'hit' } },
};
const HOW = { slash: 'It draws its weapon back over its shoulder.', sweep: 'It turns its shoulders and swings its weapon far out to one side.', smash: 'It lifts its weapon high over its head.', thrust: 'It pulls its weapon back to its hip.', bash: 'It pulls one arm in, close to its body.' };
for (const k of ['steward', 'cantor', 'smith', 'miller', 'warden', 'foreman', 'quarter', 'collection', 'halvard', 'tide', 'lodger']) for (const id in MV[k]) MV[k][id].how ||= /throw/.test(id) ? 'It draws its free hand back, and something begins to glow in it.' : HOW[/jab/.test(id) ? 'bash' : /sweep/.test(id) ? 'sweep' : /thrust|snip|hook/.test(id) ? 'thrust' : 'smash'];
export const BOSSES = ['king', 'stag', 'oldeel', 'lighter', 'mother', 'therose', 'bellwether', 'themaw', 'steward', 'cantor', 'smith', 'miller', 'warden', 'foreman', 'quarter', 'collection', 'halvard', 'tide', 'lodger'];

// ---------- what you know ----------
// S.mv[kind][move] = [how often you had the right answer, how often it hit you]
export const know = (k, id) => S.mv?.[k]?.[id] || [0, 0], learnt = (k, id) => { const q = know(k, id); return q[0] >= 1 || q[1] >= 3; }, sure = (k, id) => know(k, id)[0] >= 3;
export const all = k => { const T = MV[k]; return !!T && Object.keys(T).every(id => sure(k, id)); }, met = () => Object.keys(MV).filter(k => S.mv?.[k]);
export const count = () => met().reduce((n, k) => n + Object.keys(MV[k]).filter(id => learnt(k, id)).length, 0), total = () => Object.values(MV).reduce((n, T) => n + Object.keys(T).length, 0);
export const edge = k => all(k) ? 1.1 : 1; // you know everything about it
function note(B, b, id, ok) {
  const M = MV[b.k]?.[id]; if (!M || B.o.peace || B.o.drill) return; const T = (S.mv ||= {})[b.k] ||= {}, q = T[id] ||= [0, 0], had = learnt(b.k, id), was = all(b.k); q[ok ? 0 : 1] = Math.min(999, q[ok ? 0 : 1] + 1);
  if (!had && learnt(b.k, id)) { sfx('page'); toast(`In your notes: ${b.name}, \u201c${M.n}\u201d. ${DO[M.a]}.`, 'good', 3800); }
  if (!was && all(b.k)) { const n = Object.keys(MV).filter(all).length, pt = n % 4 === 0; if (pt) (S.tw ||= {}).sp = (S.tw.sp || 0) + 1; setTimeout(() => { sfx('quest'); toast(`You know every blow of this one now: ${b.name}. From today on you hit it harder.${pt ? ' And you\u2019ve learned enough about fighting for one more skill point.' : ''}`, 'good', 7000); }, 900); }
  changed('mv');
}

// ---------- beginning a blow ----------
const K = (B, k) => B.m.K(k), far = V3();
// How long the mark stays. A finger on glass is a little slower than a key, and somebody who sees a mark for the first time needs a moment to think
export const slow = (B, b, id, M) => (B.o?.heir?.('early9') ? 1.25 : 1) * (1 + .6 * K(B, 'w:nerve')) * (1 + .06 * K(B, 'eyes')) * (input.touch ? 1.18 : 1) * (sure(b.k, id) ? 1.1 : 1) * (M.a !== 'hit' && (S.seen['mk_' + M.a] || 0) < 2 ? 1.4 : 1) * (B.m?.hall ? C9.sign(M) : 1);
export const reachMax = (B, b) => { const T = MV[b.k]; if (!T) return 0; let x = 0; const u = B.m.L.pow || B.m.L.under || 1; for (const id in T) if (T[id].r && !(T[id].u > u) && T[id].r[1] < 9) x = Math.max(x, T[id].r[1]); return x; };
// Chooses one of its blows for this distance and begins it. Returns its name, or nothing when none of them would get there
export function start(B, b, D, only) {
  const T = MV[b.k]; if (!T) return null; if (b.fc9) { const id = b.fc9; b.fc9 = 0; if (T[id]) { begin(B, b, id, T[id]); return id; } } /* what it begins its next third with (wildlords.js) */ const u = B.m.L.pow || B.m.L.under || 1, half = b.hp < b.max * .5, L = [], now = B.m.t, ph = b.phase || 1, U = B.m.w.pos, off = b.lord9 && b.k !== 'lighter' ? Math.abs(Math.atan2(Math.sin(Math.atan2(U.x - b.p.x, U.z - b.p.z) - b.yaw), Math.cos(Math.atan2(U.x - b.p.x, U.z - b.p.z) - b.yaw))) : 0; let W = 0;
  for (const id in T) { const M = T[id]; if (!M.r || !only && (M.u > u || M.half && !half) || only && !only.includes(id) || D < M.r[0] || D > M.r[1] || M.ph > ph || M.phx < ph || b.cd9?.[id] > now || M.back && off < 1.9 || M.if && !M.if(B, b)) continue; const w = (M.drink ? B.F.drink > now ? 9 : .5 : off > 1.9 && !M.back ? .4 : 1) * (M.w ?? 2) * (id === b.lm ? b.ln >= 2 ? .02 : .5 : 1) * (M.a !== 'hit' && !S.mv?.[b.k] && b.k !== 'king' ? .35 : 1) * (C9.pick && B.m.hall ? C9.pick(B, b, M) : 1) * (C9.want ? C9.want(B, b, M) : 1); L.push([id, w]); W += w; }
  if (!L.length || !only && D > 2.8 && !b.big && !b.lord9 && !b.fly && b.k !== 'beetle' && b.k !== 'hog' && Math.random() > .035) return null; /* from further away it takes its time */ let q = Math.random() * W, id = L[0][0]; for (const [i, w] of L) if ((q -= w) <= 0) { id = i; break; } begin(B, b, id, T[id]); return id;
}
export function begin(B, b, id, M) { tag(B, b, id, M); b.G = M.old ? 0 : 1; b.st = 'wind'; b.t = 0; b.flash = 0; b.hitDone = 0; const late = b.hp < b.max * .5 && (b.big || b.boss || b.k === 'king') && Math.random() < .3 ? .35 : 0; /* it waits a moment longer than usual */ b.tell0 = M.t[0] + late; b.tell1 = b.tell0 + M.t[1] * slow(B, b, id, M); if (B.o?.heir?.('light8')) b.tell0 *= .65; if (b.lord9) { const w = B.m.w; if (M.cd) (b.cd9 ||= {})[id] = B.m.t + M.cd; b.feint = M.fe && (b.phase || 1) >= (M.fep || 2) && Math.random() < M.fe ? 1 : 0; b.mark = null; if (M.sh === 'pounce') { const at = b.mv.at = V3(w.pos.x + w.vel.x * .25, w.pos.y, w.pos.z + w.vel.z * .25), d = at.clone().sub(b.p); d.y = 0; if (d.length() > (M.maxd || 9)) at.copy(b.p).add(d.setLength(M.maxd || 9)); b.at0 = at; } } }
// What somebody has chosen in the settings (game.js). mark 2: the coloured signs are always there. 1: whoever is strongest down there uses them less, the longer it goes on. 0: never
export const opt = { set: () => ({}) }; const marked = (b, id) => { const s = opt.set().mark ?? 1; return s === 2 || s === 1 && (!(b.big || b.boss) || !learnt(b.k, id) || (b.phase || (b.half ? 2 : 1)) < 2 || (b.phase || 2) < 3 && !sure(b.k, id)); };
export function tag(B, b, id, M = MV[b.k]?.[id]) { b.nomk = !marked(b, id); if (b.lm === id) b.ln++; else { b.lm = id; b.ln = 1; } b.mv = { id, M, a: M?.a || 'hit' }; if (!b.v.gl) { b.v.gl = new THREE.Sprite(star()); b.v.gl.scale.setScalar(0); b.v.gl.position.set(0, .4, .2); b.v.g.add(b.v.gl); } b.v.gl.material = sign(b.mv.a); return b.mv; }
export const answer = b => b.mv?.a || 'hit';

// ---------- the circle on the floor ----------
let rg = null, dg = null; const FM = {}; const fm = a => FM[a] ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(...HOT[a].map(v => v * .32)), transparent: true, opacity: .85, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
export function floor(B, b, x, y, z, r, k, a = 'back') { let g = b.fl9; if (!g) { rg ||= new THREE.RingGeometry(.955, 1, 72).rotateX(-PI / 2); dg ||= new THREE.RingGeometry(.90, 1, 60).rotateX(-PI / 2); g = b.fl9 = new THREE.Group(); g.add(new THREE.Mesh(rg, fm(a)), new THREE.Mesh(dg, fm(a))); g.renderOrder = 4; B.m.scene.add(g); } g.children.forEach(o => { o.material = fm(a); }); g.visible = true; g.position.set(x, y + .08, z); g.scale.set(r, 1, r); const s = clamp(k); g.children[1].scale.set(s, 1, s); }
export const unfloor = (B, b) => { if (b.fl9) b.fl9.visible = false; };

// ---------- the blows that are the same for everybody ----------
const STRAIGHT = [0, .3, -.3, .5, -.5], facing = (b, T) => Math.abs(Math.atan2(Math.sin(T - b.yaw), Math.cos(T - b.yaw)));
// One hint at a time: nobody reads three of them in the middle of a fight. Whatever doesn't get its turn now comes the next time
export const TIP = { t: 0 }, tip = (ms = 6500) => { const n = performance.now(); if (n < TIP.t) return 0; TIP.t = n + ms; return 1; };
const say = { hit: () => 'A golden star: hit it now, and its blow never comes. But don’t start your swing before the star lights up.', guard: t => t.sh ? `A white ring: your blow won’t stop this one. Catch it on your shield just before it lands (${t.tc ? 'hold Shield' : 'hold the right mouse button, or C'}), and your next blow is a very hard one.` : `A white ring: your blow won’t stop this one. ${t.tc ? 'Tap Step' : 'Press Space and a direction'} just before it lands, and hit it while it’s off balance.`, step: t => `Red: nothing stops this one, and no shield is enough. ${t.tc ? 'Tap Step' : 'Press Space and a direction'} to get out of its way.`, back: () => 'Do you see the circle on the floor? Get out of it. The blow leaves it stuck for a moment, and that’s your chance to hit it hard.' };
export function flash(B, b) { b.flash = 1; sfx('glint'); const a = answer(b); if (a === 'step') sfx('growl', .35); else if (a === 'back') sfx('rumble', .5); else if (a === 'guard') sfx('bell', 1175); if (b.mv) { const n = 'mk_' + a, c = S.seen[n] || 0; if (c < 3) S.seen[n] = c + 1; if (!S.seen['mt_' + a] && say[a] && !B.o.quiet && !C9.mute?.(B, b) && tip()) S.seen['mt_' + a] = 1, toast(say[a]({ sh: !!B.F.arm?.block, tc: input.touch }), '', 7500); } if (B.m.hall) C9.warn(B, b); }
export const SHAPES = {}, C9 = {}; // blows of other kinds (foekit.js): how one of them goes on while it lasts. C9: what is different in a dungeon (clash.js)
// One blow leads straight to the next. If you had the right answer to the first of them, that counts for something, but it isn't over yet
function link(B, b, M, c) { const nx = M.nx && (b.phase || 1) >= (M.nxp || 1) && Math.random() < (M.nxc ?? .8) && c.D < (M.nxr || 6.5) ? Array.isArray(M.nx) ? M.nx[Math.floor(Math.random() * M.nx.length)] : M.nx : 0; if (!nx || !MV[b.k][nx] || b.hp <= 0) return false; const v = b.mv; unfloor(B, b); if (v && !v.hurt && !v.done && v.out && (v.a === 'step' && v.step || v.a === 'back' && v.near && v.away !== false)) { note(B, b, v.id, 1); B.F.rested?.(10); B.F.goodT = B.m.t; if (B.m.hall) C9.chain(B, b, v); else b.stun = (b.stun || 0) + .22; } if (B.strikeOut && b.D) B.strikeOut(b, nx, M.nxq || .5); else begin(B, b, nx, MV[b.k][nx]); return true; }
export function act(B, b, dt, c) {
  const m = B.m, M = b.mv.M, F = B.F, U = m.w.pos, s = b.v.g.scale.x || 1;
  if (b.st === 'wind') {
    const on = b.t > b.tell0; B.turn(b, c.T, on ? .9 : 5, dt); b.amt = damp(b.amt, 0, 10, dt); if (on && !b.flash) flash(B, b); const q = B.mid(b); B.glint(b, on, 0, (q.y - b.v.g.position.y) / s + .32, (b.r + .18) / s); if (on && (b.big || b.boss)) b.v.gl?.scale.multiplyScalar(1.4);
    if (M.eye && b.t > .08) stareOn(b); if (M.shake) { if (Math.random() < dt * 22) sfx('skit', .22); b.jolt = Math.max(b.jolt, .45); }
    if (b.t > b.tell1 && b.feint) { b.feint = 0; b.t = b.tell0 * .45; b.flash = 0; B.glint(b, 0); if (b.mv.at && M.sh === 'pounce') b.mv.at.set(c.P.x, b.p.y, c.P.z); return; } /* not yet. You moved too early */
    if (b.t > b.tell1) { b.st = 'snap'; b.t = 0; b.hitDone = 0; b.go0 = c.D; b.gy = Math.sin(b.yaw); b.gz = Math.cos(b.yaw); B.glint(b, 0); sfx(M.snd || 'swish'); if (M.fx === 'tongue') tongue(B, b, c.P); } return;
  }
  const v0 = b.mv, len = M.len || .28, e = b.t / len, sh = M.sh || 'front', hit = M.hit || 1, push = M.push || (b.big ? 1.4 : 1);
  if (SHAPES[sh]) SHAPES[sh](B, b, e, len, M, c, dt);
  else if (sh === 'front') { if (M.run && e < .85 && (M.cont || c.D > .9 + b.r * .5)) { const ok = B.go(b, b.gy, b.gz, M.run * (b.fast || 1), dt, M.cont && m.hall ? STRAIGHT : undefined); b.amt = 1; if (ok) b.wl9 = 0; else if (M.cont && e > .12 && m.hall) { /* head first into the wall (foekit.js, crash) */ if ((b.wl9 = (b.wl9 || 0) + dt) > .12) { b.wl9 = 0; b.t = len; C9.bump(B, b); if (b.mv !== v0) return; } } else if (M.cont && e > .12) { b.t = len; sfx('boom2'); m.kick = Math.max(m.kick || 0, .5); if (b.mv.step || c.D > 1) b.mv.wall = 1; } } if (!b.hitDone && (M.cont ? e > .08 : e > .45) && c.D < M.reach && facing(b, c.T) < (M.ang || .9) && (c.sees || M.ang > 3)) { b.hitDone = 1; F.hurt(b.hit * hit, b.p, push); } else if (!M.cont && e > .45) b.hitDone = 1; }
  else if (sh === 'leap') { const v = Math.min(M.run || 8, Math.max(1.5, b.go0 / len)); if (e < 1) B.go(b, b.gy, b.gz, v, dt); if (!b.hitDone && e > .82) { b.hitDone = 1; sfx('thud'); m.kick = Math.max(m.kick || 0, clamp(1 - c.D * .2, 0, .6)); if (c.D < M.reach) F.hurt(b.hit * hit, b.p, push); } }
  else if (sh === 'around') { if (!b.hitDone && e > (M.lift ? .8 : .3)) { b.hitDone = 1; sfx('boom2'); m.kick = Math.max(m.kick || 0, clamp(1.3 - c.D * .15, .1, 1)); const f = M.fx, C = f === 'fire' ? [1.8, .7, .2] : f === 'ash' ? [.37, .36, .35] : f === 'water' ? [.34, .44, .43] : f === 'snow' ? [.78, .86, .94] : [.4, .34, .28]; for (let i = 0; i < 44; i++) { const a = i / 44 * TAU, r = M.reach * .3; (f === 'fire' ? m.sparks : m.dust).add(b.p.x + Math.cos(a) * r, b.p.y + .12 + (f === 'fire' ? Math.random() * .8 : 0), b.p.z + Math.sin(a) * r, Math.cos(a) * M.reach * 2, .5, Math.sin(a) * M.reach * 2, f === 'fire' ? { life: .5, size: .05, c: [7, 2.6, .6], drag: 2.4 } : { life: .8, size: .16, size1: .8, c: C, a: .4, drag: 2.6 }); } if (c.D < M.reach && Math.abs(U.y - b.p.y) < 1.8) { const h0 = F.hp; F.hurt(b.hit * hit, b.p, push); if (M.cold && F.hp < h0) m.chill = M.cold; } } }
  else if (sh === 'gaze') { if (!b.hitDone && e > .35) { b.hitDone = 1; const y = m.w.yaw, dx = b.p.x - U.x, dz = b.p.z - U.z, l = Math.hypot(dx, dz) || 1, look = (-Math.sin(y) * dx - Math.cos(y) * dz) / l; if (c.sees && c.D < M.reach) { if (look < .45) { if (!B.away) { B.away = 1; m.o.onAway?.(); } } else { const h0 = F.hp; F.hurt(b.hit * hit, b.p, push); if (F.hp < h0) m.chill = M.cold; } } } }
  else if (sh === 'shots') { if (!b.hitDone && e > .2) { b.hitDone = 1; const n = M.fan || 3; for (let i = 0; i < n; i++) B.shot(b, b.mv?.aim9 || c.P, (i - (n >> 1)) * (M.a === 'step' ? .13 : .24) * (b.side || 1), hit); } }
  if (M.fx === 'water' && Math.random() < dt * 40) B.splash?.(b.p, 1); if (M.spin) b.yaw += M.spin * dt * (b.side || 1);
  if (M.eye) stareOff(b);
  if (b.t >= len + (M.cont ? 0 : .08)) { if (M.nx && !b.mv?.wall && link(B, b, M, c)) return; b.st = 'rest'; b.t = 0; b.restT = (M.rest || 1) * (b.mv.wall ? 1.5 : 1); }
}
// Eyes that light up before it stares at you
let EY = null; const stareOn = b => { const v = b.v; if (!v.eyes || v.eye0) return; v.eye0 = v.eyes.material; v.eyes.material = EY ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(9, 5.2, .9) }); v.eyes.scale.setScalar(1.35); sfx('ignite', .5); }, stareOff = b => { const v = b.v; if (v.eye0 && b.st === 'snap' && b.t > .3) { v.eyes.material = v.eye0; v.eye0 = null; v.eyes.scale.setScalar(1); } };
export const eyesOut = b => { const v = b.v; if (v?.eye0) { v.eyes.material = v.eye0; v.eye0 = null; v.eyes.scale.setScalar(1); } };
// A tongue: out in a moment, and back in the next
let tM = null; function tongue(B, b, P) { const m = B.m, g = new THREE.Mesh(tM ||= new THREE.CylinderGeometry(.035, .05, 1, 10).translate(0, .5, 0).rotateX(PI / 2), tongue.M ||= new THREE.MeshStandardMaterial({ color: 0xb8465a, roughness: .25 })), a = B.mid(b), d = far.set(P.x, P.y - .35, P.z).sub(a), l = Math.min(3.8, d.length()); g.position.copy(a); g.lookAt(a.clone().add(d)); g.scale.set(1, 1, .01); m.scene.add(g); let t = 0; const id = setInterval(() => { t += .016; const k = t < .1 ? t / .1 : Math.max(0, 1 - (t - .1) / .16); g.scale.z = Math.max(.01, l * k); if (t > .27 || b.gone) { clearInterval(id); m.scene.remove(g); } }, 16); }

// ---------- how the whole body moves before and during a blow ----------
const ZERO = { b: 0, l: 0, p: 0, r: 0, y: 0 };
export function body(b, dt) {
  const g = b.v.g, M = b.G && b.mv ? b.mv.M : null, w = M && b.st === 'wind', s = M && b.st === 'snap'; if (!b.o9 && !w && !s) return; const o = b.o9 ||= { ...ZERO }, T = w ? { ...ZERO, ...M.body } : s ? { ...ZERO, ...M.go } : ZERO, k = 1 - Math.exp(-dt * (w ? 8 : s ? 26 : 9)); let n = 0;
  for (const q in ZERO) { o[q] += (T[q] - o[q]) * k; n += Math.abs(o[q]); } const lift = s && M.lift ? Math.sin(clamp(b.t / (M.len || .28)) * PI) * M.lift : 0; if (n < .004 && !w && !s) { if (b.wx !== undefined) { if (g.rotation.x === b.wx) g.rotation.x = b.bx; if (g.rotation.z === b.wz) g.rotation.z = b.bz; b.wx = b.wz = undefined; } b.o9 = null; return; }
  g.rotation.order = 'YXZ'; const S1 = b.s && b.s > 1.3 ? 1.4 : 1; g.position.x -= Math.sin(b.yaw) * o.b * S1; g.position.z -= Math.cos(b.yaw) * o.b * S1; g.position.y += o.l + lift; if (b.k !== 'root') g.rotation.y += o.y * (b.side || 1); b.bx = b.wx !== undefined && g.rotation.x === b.wx ? b.bx : g.rotation.x; g.rotation.x = b.wx = b.bx + o.p; b.bz = b.wz !== undefined && g.rotation.z === b.wz ? b.bz : g.rotation.z; g.rotation.z = b.wz = b.bz + o.r * (b.side || 1);
}
export const pose = b => b.G && b.mv && (b.st === 'wind' || b.st === 'snap') ? (b.st === 'wind' ? b.mv.M.pose : { ...b.mv.M.pose, ...b.mv.M.goPose }) || null : null;

// ---------- did you find the right answer? ----------
const ACT = new Set(['wind', 'snap', 'charge', 'leap', 'sweep', 'burst', 'mark']);
export function judge(B, b, D) {
  const v = b.mv; if (!v) return false; const R = v.M?.reach || 2.4; if ((v.a === 'back' || v.at) && b.st === 'wind') { const p = v.at || b.p; floor(B, b, p.x, B.m.floorY(p.x, p.y + .5, p.z), p.z, R, b.t / b.tell1, v.a); if (v.at) D = Math.hypot(p.x - B.m.w.pos.x, p.z - B.m.w.pos.z); } if (b.st === 'wind' && b.flash && !v.on) { v.on = 1; v.near = D < R + .3; } if (b.st !== 'wind' && ACT.has(b.st)) { v.out = 1; if (b.hitDone && v.away === undefined) v.away = D > R * .96; } if (ACT.has(b.st)) return false; return over(B, b);
}
export function over(B, b) {
  const v = b.mv; if (!v) return false; b.mv = null; unfloor(B, b); if (v.done || b.st === 'dead' || b.st === 'flee' || b.hp <= 0) return false; if (v.hurt) { note(B, b, v.id, 0); return false; } if (!v.out) return false;
  if (v.a === 'step' && v.step || v.a === 'back' && v.near && v.away !== false) { right(B, b, v); return b.st === 'dazed' || b.st === 'dead'; } return false;
}
// You did what helps: it loses its balance
export function right(B, b, v, ch = 0) { if (v) { if (v.done) return; v.done = 1; note(B, b, v.id, 1); } const F = B.F, dz = b.st === 'dazed'; F.goodT = B.m.t; if (!B.m.hall) F.rested?.(16); if (K(B, 'bfoot')) { F.next = 0; F.heal(F.max * .03); } if (!dz && b.st !== 'dead') { if (B.m.hall) C9.answered(B, b, v, ch); else B.daze(b, ch); } if (b.st === 'dazed') b.fresh = 1; }
export const hurtBy = (b, v = b?.mv) => { if (v) v.hurt = 1; };
export const stepped = (B, w) => { for (const b of B.L) if (b.mv && !b.gone && (b.st !== 'wind' || b.t > b.tell0 - .1) && b.p.distanceTo(w.pos) < 7) b.mv.step = 1; };
// How far it is off balance, 0 to 1, for the thin line under its name
export const need = b => b.need || b.k === 'king' || b.big || b.boss ? 2 : 1;
export const tilt = b => b.st === 'dazed' ? 1 : b.balN ? clamp((b.bal || 0) / b.balN) : clamp(((b.nerve || 0) % need(b) + Math.min(1, b.stun || 0)) / need(b));
export const word = (B, b) => b.mv && b.st === 'wind' && K(B, 'bread') && learnt(b.k, b.mv.id) ? [b.mv.M.n, b.mv.a] : null;

// Fights last a little longer than they used to, so that there is something to learn from them, and in return nothing hits quite as hard. LIGHT: what a light blow counts for, measured by what your weapon can do. Golems and spells get the same back (guards.js, pairs.js)
const LIFE = 1.35, HARM = .85, LIGHT = .72; export const MORE = 1.3;
/* what the big ones have turned out to need: life, and how hard they hit */
const TUNE = { gnaw9: [1.2, 1.15], lostk9: [1.15, 1.05], auditor: [1.5, 1.6], steward: [1.05, 1.2], hermit: [1.5, 1.65], cantor: [1.2, 1.3], boiler: [1, 1.4], toad9: [1.25, 1.25], anchor: [1.35, 1.55], angler9: [1.1, 1.3], bellow9: [1.1, 1.35], smith: [.95, 1.1], scarecrow: [1.5, 1.2], miller: [1.1, 1], gate9: [1.3, 1.4], warden: [1, 1.1], hatst: [1.1, .95], foreman: [.85, .75], twin9: [1.6, 1.6], lodger: [.85, 1.1], mantis9: [.85, .8], points9: [.85, 1.35], quarter: [.85, .8], pony9: [.82, 1.15], button9: [.7, .8], robe9x: [.8, 1], collection: [.9, 1], net9: [1.1, 1.8], tide: [1, 1.3], press9: [1, 1.65], halvard: [.95, 1.3], index9: [.95, 1.55], tome9: [1.15, 1.55], quil9: [1, .8], stat9: [.6, .62], column9: [.85, .8], cond9: [1, .68], trol9: [.92, .78], parc9: [1, .9], longc9: [.92, .72], sprin9: [.9, .8], pend9: [1, .8], cutl9: [1, .68], cheval9: [1, .86], hamm9: [.95, .8], mace: [1, .86], seah9: [1, .82], copy9: [.95, .62], bkend9: [1, .76], pupp9: [1, .8], bill9: [1, .9], chairs9: [1, .88], danc9: [1, .9], kelp9: [1, .88], vane9: [1, .8] };
export const fit = b => { b.fit9 = 1; if (b.k === 'moth' || b.tame) return; const U = TUNE[b.k]; if (U) { b.max *= U[0]; b.hp *= U[0]; b.hit *= U[1]; } const f = b.k === 'king' ? .92 : b.big || b.boss ? 1.12 : b.k === 'shard' ? 1.2 : LIFE; b.max *= f; b.hp *= f; b.hit *= HARM; };

// ---------- your own blows ----------
// Each weapon has a rhythm. L: the light blows one after the other, and what each of them counts for. h: the heavy one. c: how long you draw back for it. sg: how much it shakes them. rx: how much further it gets. ar: how far round it hits everybody else. op: how much more it does to somebody off balance
export const RHY = {
  pick: { L: [1.15, 1.25], h: 2.15, c: .5, sg: 1 }, seax: { L: [.95, .95, 1, 1.75], h: 1.75, c: .32, sg: .8, op: 1.3 }, sword: { L: [1, 1, 1.45], h: 2, c: .46, sg: 1 }, sabre: { L: [.95, 1, 1.05, 1.5], h: 1.9, c: .42, sg: .9, after: 1.4 }, rapier: { L: [.95, .95, 1.55], h: 1.85, c: .4, sg: .8, rx: .9 }, falchion: { L: [1, 1.3], h: 2.1, c: .5, sg: 1.1, sh: 1.2 },
  axe: { L: [1, 1.25], h: 2.2, c: .58, sg: 1.1, sh: 1.35 }, mace: { L: [1, 1.2], h: 2, c: .54, sg: 1.7, sh: 1.15 }, hammer: { L: [1, 1.2], h: 2.2, c: .66, sg: 2, sh: 1.2, ar: 2.1, all: 1 }, spear: { L: [1, 1, 1.35], h: 1.9, c: .48, sg: 1, rx: 1 }, glaive: { L: [1, 1.3], h: 2.05, c: .58, sg: 1.1, ar: 2.8 }, greatsword: { L: [1, 1.3], h: 2.1, c: .62, sg: 1.3, ar: 2.6 }, flamberge: { L: [1, 1.3], h: 2.1, c: .62, sg: 1.3, ar: 2.6 },
};
RHY.star = { L: [1, 1.2], h: 2.1, c: .58, sg: 1.9, sh: 1.2 }; RHY.feller = RHY.broadax = RHY.twinax = RHY.axe; export const rhythm = F => RHY[F.W && F.o.arms?.w?.design] || RHY.pick;
export const RSAY = { star: 'One, and a harder one. A heavy blow shakes them badly, and hardly any shell can take it.', seax: 'Four quick ones, and the fourth goes deep. Nothing is better against somebody off balance.', sword: 'Two light blows, and a third that counts for more.', sabre: 'Four quick ones. A heavy blow right after you\u2019ve stepped aside cuts much deeper.', rapier: 'Two, and then a deep one. The heavy blow is a lunge, and reaches far.', falchion: 'One, and a harder one. Heavy blows go through shells.', axe: 'One, and a harder one. A heavy blow splits shells and shields.', mace: 'One, and a harder one. A heavy blow shakes them badly.', hammer: 'Slow. A heavy blow shakes everybody who stands around you.', spear: 'Two, and a deeper one. A heavy blow reaches a whole step further.', glaive: 'One, and a harder one. A heavy blow hits everybody in front of you.', greatsword: 'One, and a harder one. A heavy blow hits everybody in front of you.', flamberge: 'One, and a harder one. A heavy blow hits everybody in front of you.' };
// Held down for longer than a moment, a blow becomes a heavy one. c: the mine or the forest. k: the name of its clock for the blow, which stands still while you draw back
// A tap is always a light blow, however quickly one follows the other: only the press that began this swing can draw it back, and only once it has clearly been held. Let go before the click, and it is a light blow after all
const HOLD = () => input.touch ? .34 : .27;
export function press(c, dt) { if (input.press && !c.w.frozen && (input.locked || input.lockFailed || input.touch || c.auto || c.force)) { c.tapT = c.t; c.prN = (c.prN || 0) + 1; c.hold = 0; } c.hold = input.down ? (c.hold || 0) + dt : 0; }
export const tapped = c => c.t - (c.tapT ?? -9) < .38; // a tap that came a moment too early, or was over before anybody looked, still counts
export function charge(c, k, dur, dt) {
  const F = c.beasts?.F; if (!F) return; if (c[k] === 0) c.swN = c.prN; if (c.did || F.block || c.w.frozen || F.out) { if (F.heavy?.on) F.heavy = null; return; } const H = F.heavy, W = F.W; if (W?.bow) return; if (c[k] <= dt * 1.5) F.hvv = 0;
  if (!H) { if (c[k] < dur * .24 || !input.down || F.dnT >= 9 || c.swN !== c.prN) return; if (!F.dnT && !c.wOn) { const q = F.near ? c.beasts.aim(c.camera.position, V3(0, 0, -1).applyQuaternion(c.camera.quaternion), 3.1) : null; if (!q || q.shot) { F.dnT = 9; return; } /* you're only digging */ } F.dnT = (F.dnT || 0) + dt; c[k] = dur * .24; const h = HOLD(); if (c.hold >= h) F.heavy = { on: 1, t: Math.min(h - .18, rhythm(F).c * .4) }; return; }
  if (!H.on) return; const R = rhythm(F), T = R.c * (1 - .04 * K(c.beasts, 'poise')) / (1 + K(c.beasts, 'w:haste')); H.t += dt; H.k = clamp(H.t / T); if (!input.down && !H.go && H.k < .8) { F.heavy = null; F.dnT = 9; return; } c[k] = dur * .24; if (H.k >= 1 && !H.full) { H.full = 1; sfx('tick'); const d = V3(.28, .02, -.8).applyQuaternion(c.camera.quaternion).add(c.camera.position); for (let i = 0; i < 9; i++) c.sparks?.add(d.x, d.y, d.z, (Math.random() - .5) * .5, Math.random() * .6, (Math.random() - .5) * .5, { life: .35, size: .012, c: [6, 4.6, 2] }); } if (H.full && (!input.down || H.t > T + 1.1) || H.go) { H.on = 0; H.go = 0; F.hvv = 1; sfx('swish'); sfx('swish'); }
}
// Every blow goes through here: what it counts for is set just before it lands, and forgotten right after, so that golems, animals and spells never get any of it
export function blow(B, fn) {
  const F = B.F, H = F.heavy, full = H?.full, cut = F.cutT > B.m.t && !F.W?.bow, hv = !!H && !H.on || cut, R = rhythm(F), t = B.m.t; F.cutT = -9; F.dnT = 0; F.heavy = null; if (hv) { F.hv = 1; F.hk = LIGHT * R.h * (1 + .08 * K(B, 'bboth')) * (1 + K(B, 'w:heavy')) * (R.after && F.stepT > t - 1 ? R.after : 1); F.rx = R.rx || 0; F.ci = 0; if (full && F.sp >= 3 && B.m.hall) { F.mst = C9.fam(F); if (F.mst === 'thrust') F.rx += 1.5; } /* three sparks (clash.js) */ } else { F.ci = t - (F.cT ?? -9) < 1.25 ? ((F.ci || 0) + 1) % R.L.length : 0; F.hk = LIGHT * R.L[F.ci]; F.hv = 0; } F.R = R; F.lnd = 0; F.blN = (F.blN || 0) + 1; if (F.winded) F.hk *= .5; if (F.fresh2 > t && K(B, 'bswap')) { F.hk *= 1.4; F.fresh2 = 0; } if (F.near && !F.W?.bow) F.spend?.((hv ? F.o.heir?.('vise9') ? 12 : 18 : 8) / clamp(F.W?.spd || 1, .6, 1.5));
  try { fn(); } finally { if (F.lnd) F.cT = t; else F.ci = -1; F.hk = 1; F.hv = 0; F.rx = 0; F.mst = 0; }
}
// Everybody else within reach of a heavy blow
export function around(B, b, dmg) { const F = B.F, R = F.R; if (!F.hv || !R?.ar) return; const U = B.m.w.pos, y = B.m.w.yaw; for (const e of B.L) { if (e === b || e.gone || e.hp <= 0 || ['dead', 'sit', 'chest', 'tame', 'under', 'flee', 'hide'].includes(e.st) || e.hid) continue; const x = e.p.x - U.x, z = e.p.z - U.z, l = Math.hypot(x, z); if (l > R.ar + e.r || Math.abs(e.p.y - U.y) > 1.6 || !R.all && l > .6 && (-Math.sin(y) * x - Math.cos(y) * z) / l < .3) continue; e.hp -= dmg * .6 * (e.dim ?? 1); e.jolt = 1; e.seen = B.m.t; B.spark(B.mid(e), 10, [6, 4, 1.6], 4); if (e.hp <= 0) { B.kill(e); continue; } if (e.st === 'stand' || e.st === 'roam') B.wake(e); else if (B.m.hall) { if (e.st !== 'dazed') C9.shake(B, e, .3 * R.sg); } else if (e.st !== 'dazed' && (e.stun = (e.stun || 0) + .25 * R.sg) >= 1) { e.stun = 0; B.daze(e, 1); } } }
void lerp; void smooth;
