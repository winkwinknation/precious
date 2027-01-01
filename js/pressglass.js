// The glass press: the one machine in the furnace hall of the glassworks. A round table with iron moulds turns under a plunger, a drop of glass falls into every mould, and bottles come out.
// It adds itself to engine.js (MACH.glp, the job, the crate that it fills). Its window is the one that every machine has (works2.js), and how it comes about is Philo's story down here: E.qg.
// The heat that goes up the chimney drives it, so it needs no coal, only oil. It works as long as the furnace is lit.
import { THREE, PI, TAU, clamp, lerp, smooth, damp } from './core.js';
import { S, DESIGNS, changed } from './state.js';
import { light } from './tex.js';
import * as M from './machines.js';
import { W2, rod, inside, lathe, rbox, mul } from './indoors.js';
import * as Eng from './engine.js';
import { NOMETAL, outline, glassMesh, heightOf, realOf } from './glass.js';
import { turnedGlass } from './hotglass.js';
import * as Wr from './windowroom.js';
import { chain, topic } from './story.js';
import { tw } from './state.js';
import { sfx } from './audio.js';

const { put, nut, castC } = M, BLACK = [.1, .105, .115], E = () => Eng.eng(), point = () => { tw().sp = (tw().sp || 0) + 1; }, r3 = q => Math.round(clamp(q) * 1000) / 1000;
export const PANE = 'pane', PANES = 6, PLIM = [12, 24, 48, 96], MADE1 = ['glbottle', 'gltumbler'], MADE2 = ['gljar', 'glfloat', 'glflask'], LIFT = 9; // LIFT: pounds of glass from one filling of sand, kelp and shells
let G = null, W = {}, finish = null; export const bind = (g, o) => { G = g; W = o; Eng.hot9.lit = () => !!S?.own.glass && !!S.gl?.lit; }, wire = f => { finish = f; }; // o: need(d), loads(), take(), cart(go)

// ---------- the rules ----------
Eng.addMachine('glp', {
  n: 'The glass press', it: 'pieces', at: 'glassworks', steam: 0, cost: 24000, need: { cog: 1, rod: 2 }, h: [.55, .36], slots: [2, 3], up: { cost: 44000, need: { rod: 1 }, hard: 1.45 }, d: 'A round table with iron moulds on it. A drop of glass falls into every one of them, a plunger comes down, and the table turns a little further. It makes plain bottles and tumblers, and small panes for windows. The carrier fetches the crate every day.', d2: 'It works half as fast again, has room for one more card, and can make jars, flasks and net floats.', remelt: () => remelt(),
}, {
  could: () => [...MADE1, ...(E().m.glp?.lv > 1 ? MADE2 : [])].filter(d => S.glasses?.includes(d)).concat(Wr.open() ? [PANE] : []), best: d => d === PANE ? Math.max(S.gl?.wk?.cut?.q || 0, S.gl?.wk?.disc?.q || 0) : S.book?.[d] || 0, qual: () => .05 * Eng.has('tunnel'), job,
  fits: { relief: { k: 'glp', n: 'Moulds with a pattern', cost: 26000, need: { cog: 1 }, d: 'There are ribs, leaves or a fish on the glass. Six more pieces sell every day, and the price falls half as fast.' }, tunnel: { k: 'glp', n: 'A cooling tunnel', cost: 52000, two: 1, d: 'A long iron box, in which the glass cools slowly. Whatever it makes is judged five points better.' } },
  out: ['gcr', { k: 'glp', max: () => 36, want: () => 20 + 6 * Eng.has('relief') + (E().endG ? 4 : 0), top: 700, cut: () => .52, by: .03, fall: () => Eng.has('relief') ? [.8, .5] : [.6, 1], open: () => true, to: () => 18 }, n => `${n > 1 ? `${n} pieces of glass` : 'one piece of glass'} from the glassworks`],
});
const needOf = d => d === PANE ? 1.6 : W.need(d) * 1.05;
function job() {
  const m = E().m.glp, C = m.c, L = E().gcr; if (!C.length) return 'It has no card in it'; let why = ''; m.i = (m.i || 0) % C.length; m.lb ||= 0;
  for (let j = 0; j < C.length; j++) {
    const d = C[(m.i + j) % C.length], n = needOf(d); if (d === PANE ? (S.gl.pn?.g?.n || 0) >= (m.lim || 24) : L.length >= Eng.OUT.gcr.max()) { why ||= d === PANE ? 'There are as many panes as you asked for' : 'The crate is full'; continue; }
    if (m.lb < n && W.loads() <= (m.all ? 0 : 1) && !(m.buy && S.money >= W.cart())) return m.all || !W.loads() ? 'It is out of sand, kelp and shells' : 'It has left the last filling of sand for you';
    return { do() {
      m.i = (m.i + j + 1) % C.length; if (m.lb < n) { if (W.loads() <= (m.all ? 0 : 1)) W.cart(1); if (!W.take()) return ''; m.lb += LIFT; } m.lb = Math.round((m.lb - n) * 100) / 100; const q = Eng.qual('glp', E().card.glp[d]);
      if (d === PANE) { Wr.addPanes('g', PANES, q); return 'six panes of green glass'; } L.push({ design: d, comp: NOMETAL, gc: 'green', gems: [], skip: [], sc: {}, q: r3(q + (Math.random() - .5) * .02), mm: 1, id: S.id++, day: S.day }); return `a ${DESIGNS[d].name.toLowerCase()}`;
    } };
  }
  return why;
}
// What lies in the crate goes back into the machine
export const remelt = () => { const e = E(), m = e.m.glp; if (m) m.lb = Math.min(60, Math.round(((m.lb || 0) + e.gcr.reduce((a, i) => a + W.need(i.design) * .9, 0)) * 10) / 10); e.gcr = []; };
export const name = d => d === PANE ? 'Panes' : DESIGNS[d].name, look = d => d === PANE ? Wr.paneImg('g') : G.glassLook(d);

// ---------- how it comes about ----------
const gone = () => (E().go?.gcr || 0) + (E().so.gcr?.d === S.day ? E().so.gcr.n : 0), mp = () => E().m.glp, proof = () => S.items.filter(i => i.design === 'glbottle' && !i.mm && !i.keep && i.q >= .8).sort((a, b) => a.q - b.q)[0];
const TASK = [
  { t: 'A bottle for Philo', s: () => proof() ? 'Take the bottle to Philo Sprake in the engine room.' : 'Blow a plain bottle that is judged 80 or better, and take it to Philo Sprake. He wants to make a mould from it.', when: () => !!proof(), give: () => { const it = proof(); if (it) G.take(it); E().dr.glp = 1; },
    say: ['Let me hold it up to the lamp. ... It\u2019s very even, and the neck is straight. There\u2019s one small bubble in it. I think I\u2019ll leave that in, so that people can see that the first one was made by hand.', 'I\u2019ll press it into sand and pour the mould around it, in two halves with a hinge. Then we put five of those on a round table. The glass drops in from above, the plunger comes down, and the table turns a little further.', 'You won\u2019t need a boiler for this one. So much heat goes up the chimney of your furnace, day and night, and nobody uses it. That\u2019s enough for a small engine.', 'It needs a cogwheel and two connecting rods. I\u2019ve asked Astrid, and it can stand to the left of the front door. She wants to be there when it runs for the first time.'], got: 'You have the drawings of the glass press. It goes into the furnace hall, next to the front door.' },
  { t: 'Bottles for the harbour', s: () => !mp() ? 'Build the glass press in the furnace hall of the glassworks. It needs a cogwheel and two connecting rods from your forge.' : !Object.keys(E().card.glp).length ? 'Punch a card for the glass press, at the machine or at the desk in the engine room. It can only copy what you have made well yourself.' : !mp().on ? 'Set the glass press going.' : `Let thirty pieces from the glass press be sold. ${Math.min(30, gone())} of 30.`, when: () => gone() >= 30, give: () => { E().endG = S.day; point(); S.rep.harbour = (S.rep.harbour || 0) + 10; S.rep.renown += 3; },
    say: ['Thirty already! I wanted to know where they all go, so I went along with the carrier yesterday.', 'Half of them go to the infirmary, for cough mixture. Until now people had to bring their own jars, and most of those weren\u2019t very clean.', 'And the rest are down at the harbour. Many people there have put one on the windowsill, with a flower in it. I stood there for a while and looked at them all. That made me very happy.'], got: 'From now on, four more of them sell every day, and you have learned enough for one more skill point.' },
];
const now = () => S.own.engine && E().qg !== undefined ? TASK[E().qg] || null : null;
export const active = () => { const t = now(); return t ? [{ t: t.t, s: t.when() && E().qg ? 'Go and see Philo Sprake in the engine room.' : t.s(), at: t.when() || !E().qg ? 'philo' : 'glassworks' }] : []; };
export function ready() { const t = now(); if (!t?.when()) return false; chain('philo', t.say, () => finish(t, 'qg')); return true; }
export function topics(back) {
  const e = E(), o = [], t = now();
  if (e.qg === undefined && S.own.glass && S.gl?.lit && (e.q || 0) >= 2 && (S.stat.glass || 0) >= 12) o.push({ t: 'Ask whether a machine could make bottles', fn: () => chain('philo', ['Bottles? Yes, that would work. Most of the glass that people need is quite simple. They want something to put the milk in.', 'It wouldn\u2019t be blowing, though. You let a lump of hot glass fall into an iron mould, and then you push a plunger into it. It\u2019s a bit like a waffle iron.', 'I need a bottle that I can copy. Would you make one for me? A plain one, but a good one please, because every bottle from the machine is going to look exactly like it.'], () => { e.qg = 0; sfx('quest'); changed('engine'); G.save(); }) });
  if (t) o.push(topic('philo', 'Ask about the glass press', t.s(), back)); return o;
}

Object.assign(Eng.pg, { wire, active, ready, topics, PANE, PLIM, name, look });

// ---------- the machine ----------
const CY = (r, h, n = 24) => new THREE.CylinderGeometry(r, r, h, light() ? Math.round(n * .6) : n), N = 5, TY = .80, TR = .36, FLAT = { rx: PI / 2 };
const hotMat = () => new THREE.MeshStandardMaterial({ color: 0x9fd0b8, roughness: .08, emissive: 0xff6a18, emissiveIntensity: 0, transparent: true, opacity: .62, envMapIntensity: 1.5 });
const SL = { y0: .755, z0: .56, y1: .40, z1: .86 }, CZ = 1.00, SH = {}; // the chute, and where the crate stands
// What comes out of the moulds: as large as the mould, or a pane
function shape(d) {
  if (SH[d]) return SH[d]; let q; if (d === PANE) { q = new THREE.BoxGeometry(.13, .17, .008); q.translate(0, .086, 0); } else { q = turnedGlass(outline({ design: d, gc: 'green' }), light() ? 14 : 24, {}); q.computeBoundingBox(); const b = q.boundingBox, k = Math.min(.215 / (b.max.y - b.min.y), .080 / b.max.x); q.translate(0, -b.min.y, 0); q.scale(k, k, k); } q.userData.keep = 1; return SH[d] = q;
}
export function glassPress(lv = 1, f = []) {
  M.mats(); const g = new THREE.Group(), c = castC(lv), lo = light();
  put(g, b => {
    // the bed, the column of the round table, and the frame of the plunger behind it
    M.bed(b, 1.34, 1.02, c); b.geo('cast', lathe([[0, .1], [.30, .1], [.30, .15], [.15, .20], [.12, .32], [.12, .62], [.17, .70], [0, .70]], 30), 0, 0, .06, { c }); for (const s of [-1, 1]) { rod(b, 'cast', [[s * .47, .1, -.36], [s * .47, 1.80, -.36]], .042, { n: 1, k: 14, c }); for (const y of [.16, 1.70]) b.geo('brass', new THREE.TorusGeometry(.046, .010, 8, 24), s * .47, y, -.36, FLAT); }
    W2(b, 'cast', 1.10, .17, .20, 0, 1.80, -.36, { c, r: .03 }); W2(b, 'cast', .20, .15, .52, 0, 1.80, -.12, { c, r: .03 }); for (const s of [-1, 1]) nut(b, s * .47, 1.90, -.36, .030, { m: 'brass' }); M.dial(b, 0, 1.80, .148, .062);
    // the small engine at the side, driven by the hot air from the furnace: a cylinder, and a pipe that goes up the wall
    b.geo('cast', CY(.105, .44, 26), .54, .40, .20, { c: BLACK }); for (const y of [.20, .60]) b.geo('brass', new THREE.TorusGeometry(.108, .012, 8, 28), .54, y, .20, FLAT); rod(b, 'copper', [[.54, .18, .10], [.58, .16, -.20], [.62, .42, -.44], [.62, 1.30, -.46], [.62, 2.06, -.46]], .032, { n: 26, k: 10 }); b.geo('brass', CY(.052, .03, 18), .62, 2.05, -.46); M.valve(b, .635, 1.12, -.40, .055, { ry: .5 });
    // the hopper with the glass: a pot in a coat of bricks with an iron belt, on two legs, and the mouth that the drop falls from
    b.geo('clay', lathe([[.055, 1.40], [.12, 1.42], [.20, 1.56], [.225, 1.72], [.225, 1.98], [.205, 2.02], [.16, 2.02], [.15, 1.92], [0, 1.90]], 28), -.36, 0, .06, { c: [.74, .58, .44] }); for (const y of [1.60, 1.90]) b.geo('cast', new THREE.CylinderGeometry(.232, y < 1.7 ? .216 : .232, .035, 28, 1, true), -.36, y, .06, { c: BLACK }); for (const [x, z] of [[-.60, .26], [-.60, -.20]]) rod(b, 'cast', [[x, .1, z], [x, 1.62, z], [x + .10, 1.70, z * .6]], .024, { n: 10, k: 8, c });
    M.cardbox(b, .47, 1.12, -.29, 0, lv > 1 ? 3 : 2);
    // where the pieces slide down, and the crate with straw in it
    { const L = Math.hypot(SL.y1 - SL.y0, SL.z1 - SL.z0), a = Math.atan2(SL.y0 - SL.y1, SL.z1 - SL.z0), y = (SL.y0 + SL.y1) / 2, z = (SL.z0 + SL.z1) / 2; b.geo('steel', new THREE.BoxGeometry(.21, .010, L), 0, y - .008, z, { rx: a }); for (const s of [-1, 1]) b.geo('steel', new THREE.BoxGeometry(.008, .05, L), s * .105, y + .016, z, { rx: a }); for (const s of [-1, 1]) rod(b, 'cast', [[s * .09, .12, .44], [s * .09, SL.y0 - .06, .50], [s * .09, SL.y0 - .035, .56]], .012, { n: 8, k: 6, c }); } inside(b, 0, 0, CZ, 0, () => { for (let i = 0; i < 3; i++) { for (const s of [-1, 1]) { W2(b, 'oak', .46, .085, .016, 0, .07 + i * .098, s * .15, { c: [.72, .58, .42], r: .003 }); W2(b, 'oak', .016, .085, .30, s * .222, .07 + i * .098, 0, { c: [.66, .52, .38], r: .003 }); } } W2(b, 'oak', .44, .02, .29, 0, .035, 0, { c: [.60, .48, .36] }); b.geo('soy', rbox(.42, .05, .27, .02, 2), 0, .20, 0, { c: [.86, .70, .34] }); });
    if (lv > 1) { for (const s of [-1, 1]) W2(b, 'gilt', .90, .012, .008, 0, 1.80 + s * .06, -.256, { r: .002 }); b.geo('gilt', new THREE.TorusGeometry(.31, .008, 8, 40), 0, .152, .06, FLAT); b.geo('brass', lathe([[0, 0], [.055, 0], [.06, .10], [.03, .14], [0, .15]], 24), .54, .62, .20); }
    if (f.includes('tunnel')) inside(b, 1.02, 0, .10, 0, () => { W2(b, 'cast', .42, .34, 1.10, 0, .82, 0, { c, r: .02 }); for (const z of [-.45, .45]) for (const x of [-.16, .16]) W2(b, 'cast', .05, .66, .05, x, .33, z, { c }); for (const z of [-.30, 0, .30]) W2(b, 'gilt', .43, .35, .02, 0, .82, z, { r: .004 }); W2(b, 'black', .30, .22, .01, 0, .81, .552, {}); });
  });
  // the round table with its moulds. Every mould is two halves on a hinge
  const T = new THREE.Group(); T.position.set(0, TY, .06); g.add(T); put(T, b => { b.geo('cast', lathe([[0, -.05], [.44, -.05], [.46, -.03], [.46, 0], [.44, .012], [0, .012]], lo ? 30 : 48), 0, 0, 0, { c: BLACK }); b.geo('steel', new THREE.TorusGeometry(.452, .006, 6, 48), 0, .0, 0, FLAT); b.geo('brass', lathe([[0, .012], [.07, .012], [.07, .05], [.04, .08], [0, .09]], 22), 0, 0, 0); });
  const cog = put(T, b => M.gear(b, .235, 28, .024, { m: 'brass' }), 0, .026, 0); cog.rotation.x = -PI / 2;
  const half = s => b => { b.geo('cast', new THREE.CylinderGeometry(.088, .096, .24, lo ? 10 : 18, 1, false, s > 0 ? 0 : PI, PI), 0, .132, 0, { c: [.30, .31, .335] }); W2(b, 'cast', .175, .226, .008, s * .0015, .130, 0, { c: [.24, .25, .27] }); for (const y of [.05, .21]) b.geo('steel', new THREE.CylinderGeometry(.099, .099, .018, lo ? 10 : 18, 1, false, s > 0 ? 0 : PI, PI), 0, y, 0); rod(b, 'brass', [[s * .09, .13, 0], [s * .15, .13, .0], [s * .15, .17, 0]], .008, { n: 1, k: 6 }); };
  const Q = [], out = new THREE.Mesh(shape('glbottle'), hotMat()); out.visible = false; g.add(out);
  for (let i = 0; i < N; i++) { const a = i / N * TAU, h = new THREE.Group(); h.position.set(Math.sin(a) * TR, .012, Math.cos(a) * TR); h.rotation.y = a; T.add(h); const L = new THREE.Group(), R = new THREE.Group(); for (const [q, s] of [[L, -1], [R, 1]]) { q.position.z = -.10; h.add(q); put(q, half(s), 0, 0, .10); } const m = new THREE.Mesh(shape('glbottle'), hotMat()); m.position.y = .014; m.visible = false; h.add(m); Q.push({ h, L, R, m }); }
  // the plunger, the flywheel and the drop
  const P = put(g, b => { b.geo('steel', CY(.030, .46, 18), 0, .36, 0); b.geo('steel', CY(.036, .16, 18), 0, .08, 0); b.geo('brass', CY(.085, .03, 24), 0, .18, 0); }, 0, 1.2, .06 - TR), fw = put(g, b => { M.pulley(b, .24, .06); rod(b, 'steel', [[-.10, 0, 0], [.10, 0, 0]], .020, { n: 1 }); }, .70, .78, .20), rd = put(g, b => rod(b, 'steel', [[0, 0, 0], [0, .30, 0]], .012, { n: 1 }), .60, .62, .20);
  const drop = new THREE.Mesh(new THREE.SphereGeometry(.036, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(3.2, 1.15, .28) })); drop.position.set(-.36, 1.36, .06); g.add(drop);
  // Where the moulds are: at 270 degrees (to the left) the drop falls in, behind it the plunger comes down, then two steps to cool, and in front on the right the mould opens
  let ph = 0, st = 0, last = -1; return { g, snd: 0, make(d) { const q = shape(d); if (out.geometry !== q) { out.geometry = q; for (const e of Q) e.m.geometry = q; } }, tick(dt, t, k) {
    ph += dt * k / (lv > 1 ? 1.9 : 2.7); if (ph >= 1) { ph -= 1; st++; } const turn = smooth(.72, .98, ph), rot = -(st + turn) / N * TAU - PI / 2 * 1; T.rotation.y = rot; const fall = clamp((ph - .10) / .22); drop.visible = k > .05 && ph > .02 && ph < .34; drop.scale.set(1, ph < .1 ? lerp(.3, 1.35, ph / .1) : 1.3, 1); drop.position.y = 1.38 - .46 * fall * fall;
    const down = smooth(.14, .30, ph) * (1 - smooth(.44, .60, ph)); P.position.y = lerp(1.36, TY + .15, down); this.snd = down > .95 && last <= .95 && k > .2 ? 1 : 0; last = down;
    for (let i = 0; i < N; i++) { const pos = ((i - st) % N + N) % N, q = Q[i], age = ((N - pos) % N) + ph, open = pos === 1 ? smooth(.10, .34, ph) * (1 - smooth(.62, .74, ph)) : 0; q.L.rotation.y = -open * 1.15; q.R.rotation.y = open * 1.15; const full = k > .03 || st > 0; q.m.visible = full && (pos === 0 ? ph > .32 : pos === 1 ? ph < .40 && st > 2 : st > N - pos); const hot = clamp(1.25 - age * .26); q.m.material.emissiveIntensity = 2.4 * hot * hot; }
    /* the finished piece slides out in front, down the chute and into the straw */ const o = clamp((ph - .40) / .54); out.visible = st > 2 && o > 0 && o < 1; if (out.visible) { const a = clamp(o / .38), q = clamp((o - .38) / .62), z0 = .06 + TR; out.rotation.x = smooth(0, .3, q) * 1.25; out.position.set(0, q > 0 ? lerp(SL.y0 + .07, SL.y1 + .02, q * q) : TY + .026, q > 0 ? lerp(SL.z0, SL.z1 + .05, q) - .06 * smooth(0, .3, q) : lerp(z0, SL.z0, a)); }
    fw.rotation.x += dt * k * 7; rd.position.y = .60 + .05 * Math.sin(fw.rotation.x); M.beltMat();
  } };
}

// ---------- in the furnace hall ----------
export const AT = [112, 5.62];
// The pipe that brings the hot air: from the neck of the furnace, over everybody's head, down to the machine
const pipe = () => M.mk(b => { const x = .62, z = -.46, y = 3.02, e = AT[1] - .60; rod(b, 'copper', [[x, 2.04, z], [x, 2.60, z], [x, 2.90, z + .06], [x, 3.01, z + .26], [x, y, z + .7], [x * .55, y, e * .5], [x * .08, y, e * .86], [0, y, e]], .045, { n: light() ? 40 : 80, k: 12 }); for (const t of [.12, .36, .60, .84]) b.geo('brass', new THREE.CylinderGeometry(.062, .062, .035, 18), lerp(x, 0, clamp(t * 1.05 - .02)), y, lerp(z + .5, e, t), { rx: PI / 2 }); b.geo('cast', new THREE.CylinderGeometry(.10, .10, .05, 22), 0, y, e + .02, { rx: PI / 2, c: BLACK }); });
export function place(I, dt) {
  const e = S.own.engine ? E() : null, m = e?.m.glp, k = !e?.dr.glp ? '' : m ? `${m.lv}${(m.f || []).slice().sort().join()}` : 'bare', a = AT[0] * PI / 180, x = Math.cos(a) * AT[1], z = Math.sin(a) * AT[1];
  if (I.glpK !== k) { I.glpK = k; I.glpG?.removeFromParent(); I.glpG = I.glpM = null; I.hot = I.hot.filter(h => h.id !== 'glp'); if (I.glpS) I.glpS.off = 1; if (k) { const g = I.glpG = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = Math.atan2(-Math.cos(a), -Math.sin(a)); if (m) { I.glpM = glassPress(m.lv, m.f || []); g.add(I.glpM.g, pipe()); I.glpC = null; } else g.add(M.bare(1.3, .9, 1)); g.traverse(o => { if (o.isMesh) o.castShadow = !!o.castShadow && !light(); }); I.scene.add(g); I.spot('glp', x * .93, 1.05, z * .93, m ? 'The glass press' : 'Build the glass press', 2.2); if (!I.glpS) I.glpS = I.solids.add({ x: x * .96, z: z * .96, hx: .72, hz: .86, a: g.rotation.y, y0: 0, y1: 2 }); I.glpS.off = 0; } }
  if (!I.glpM) return; if ((I.glpT = (I.glpT || 0) - dt) < 0) { I.glpT = 1; I.glpB = Eng.busy('glp'); const C = m.c; I.glpM.make(C[(m.i || 0) % Math.max(1, C.length)] || 'glbottle'); fill(I, e.gcr); } I.glpR = damp(I.glpR || 0, I.glpB ? 1 : 0, 1.6, dt); I.glpM.tick(dt, I.t, I.glpR); if (I.glpM.snd) { const d = Math.hypot(I.w.pos.x - x, I.w.pos.z - z); if (d < 9) sfx('hiss', .30 * (1 - d / 10)); }
}
// What lies in the crate, up to ten pieces
function fill(I, L) {
  const k = L.map(i => i.id).join(); if (k === I.glpC) return; I.glpC = k; I.glpF?.removeFromParent(); const F = I.glpF = new THREE.Group(); I.glpG.add(F); const n = Math.min(10, L.length); L.slice(-n).forEach((it, i) => { const U = realOf(it.design), H = heightOf(it) * U, W = Math.max(...outline(it).map(p => p[1])) * 2 * U, u = U * Math.min(.17 / H, .080 / W), m = glassMesh(it, u, light() ? 12 : 20); m.traverse(o => { o.castShadow = false; }); m.position.set(-.17 + (i % 5) * .085, .222, CZ - .062 + Math.floor(i / 5) * .125); m.rotation.set(((i * 7) % 5 - 2) * .03, i, ((i * 3) % 5 - 2) * .04); F.add(m); });
}
M.MAKE.glp = glassPress; void mul;
