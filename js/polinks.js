// Where potions touch the rest of the game: who tells you what, pages and minerals in old chests, what lies on the beach, what is left of the things in the mine, your bag, and Adela's notes. Only game.js brings this in.
import { THREE, RNG, TAU, PI } from './core.js';
import { S, lvOf, changed } from './state.js';
import { FOLK } from './folk.js';
import { ASKERS, chain } from './story.js';
import { el, btn, toast, close } from './ui.js';
import * as P from './panels.js';
import { sfx } from './audio.js';
import { XP, gain } from './skills.js';
import { sheetMore } from './dress.js';
import { extra as townExtra } from './townlife.js';
import * as Town from './townlife.js';
import { works } from './shore.js';
import { rod } from './room.js';
import { kit9 } from './tins.js';
import { POT, ODD, PK } from './postuff.js';
import * as R from './potion.js';
import * as Fx from './pofx.js';
import * as Pb from './pobook.js';

let G = null; const low = t => t[0].toLowerCase() + t.slice(1), cap = t => t[0].toUpperCase() + t.slice(1), any = L => L[Math.floor(Math.random() * L.length)];
export const bind = g => { G = g; Fx.bind(g); Pb.bind(g); G.potionRows = rows; G.poNotes = notes; };
export const room = (id, m) => m.def.id === 'stillroom' ? Pb.use(id, m) : false;
export const tick = dt => Fx.tick(dt), morning = L => { const N = []; R.home(); R.morning(N); for (const t of N) L.push([t, 0]); };
Town.annex.stillroom = { arrive() { }, use() { } }; townExtra.push(['Potions', { gives: () => Fx.gives() }]);
R.hooks.learnt.push((k, quiet) => { if (!quiet) toast(`New recipe for the room under the roof: ${low(POT[k].n)}.`, 'good', 7000); });

// ---------- who tells you what (TOLD in postuff.js) ----------
const TELL = {
  thorn: ['Ask how you can hurt something that’s holding on to you', ['There was a man here once who drank hedgehog drops before every trip. He looked ridiculous. He also came back up every time.', 'Two pinches of frost holly, some dried jellyfish, wolf hair and mandrake, on a hard fire. It makes your skin prickly. If something bites you, it hurts itself as well.']],
  acid: ['Ask what he etches his blades with', ['Etching water. I make it myself, because the shop sells you coloured vinegar. Twice as much verdigris as anything else, then wormwood, holly and dried jellyfish.', 'Give it a hard fire and open a window. It eats through steel, so keep it away from your own tools. I’ve heard that Wren’s people throw it at things that have a shell.']],
  eye9: ['Ask how the old miners found their veins', ['They drank something. I’m not joking. My foreman had a small bottle, and after one gulp he walked along the wall and said, “Here.” And there it was.', 'It’s two parts of trumpet flower, and one each of glowcap and old rust. But it has to be distilled, or you only get a headache. I’ve had the headache.']],
  cat: ['Ask how he sees anything between the lamps', ['Well, I’m eighty-one, so I don’t see much. But Adela used to make me something. Glowcaps, nothing but glowcaps, four pinches on a small flame.', 'Then you see like a cat does. The first night I walked all the way to the lighthouse without a lamp, and I found eleven buttons and a spoon.']],
  gemw: ['Ask how she finds a flaw without a loupe', ['I shouldn’t tell you this. There’s a potion that cutters used to drink before they cut a large stone. It gives you very steady hands.', 'Pearl, veiled iris, a little wax, chamomile, and that grey beard that grows on old trees, one pinch of each. A gentle fire. The guild called it cheating. Everybody in the guild drank it.']],
  green9: ['Ask what she gives her plants', ['Most people talk to them, and that’s nice, but plants are greedy. They want green water. Three pinches of comfrey, one of mandrake and one of mistletoe, and it must never boil.', 'You pour it out in the evening. If you stay there and keep quiet, then you can hear them.']],
  night9: ['Ask how he stays awake all night', ['When I was young, the storms kept me awake. Now I drink something for it. It’s two pinches of wormwood, one of bog myrtle and one of ginger.', 'It’s terribly bitter. But you don’t fall asleep, not even if somebody reads you the harbour rules. And you get so much done!']],
  company: ['Ask why everybody is so friendly in here', ['People think that it’s my tea. ... All right, it is my tea, a little bit. You take four pinches of chamomile, and you have to watch it the whole time. If it boils, it’s only ordinary tea.', 'It doesn’t make other people nicer. It makes you listen to them, and then they like talking to you.']],
  sober: ['Ask what she does with people who’ve had too much', ['I give them morning-after drops, and then I open the door. Two pinches of wormwood, two of comfrey, one of bog myrtle. It tastes like the bottom of the harbour.', 'It takes everything back out of you, by the way. Drink, potions, songs. I’ve seen a captain turn quite grey, and then he paid his bill. I always keep some behind the bar.']],
};
ASKERS.push(w => { if (!w || !G || !R.own()) return []; for (const k in TELL) { const [who, l] = R.TOLD[k] || []; if (who !== w || R.knows(k) || FOLK[w] && lvOf(w) < l) continue; return [{ t: TELL[k][0], note: 'A recipe', fn: () => chain(w, TELL[k][1], () => { R.learn(k); G.save(); G.talkTo(w); }, 1) }]; } return []; });

// ---------- in everything that has a lid ----------
const PG = { cache: .08, vault: .18, coffer: .12, box: .05, iron: .07, camp: .12 }, MN = { cache: .34, vault: .55, coffer: .4, box: .22, iron: .3, camp: .3 };
function found(k) {
  if (!R.own()) return; const p = S.po; if (Math.random() < MN[k]) { const L = [any(R.ORES)], n = 2 + Math.floor(Math.random() * 3); if (Math.random() < .3) { const o = any(R.ORES); if (o !== L[0]) L.push(o); } for (const i of L) R.put(i, n); setTimeout(() => toast(`For your jars: ${L.map(i => `${n} pinches of ${low(R.nameOf(i))}`).join(' and ')}.`, 'good', 3600), 2000); }
  if (p.pg !== S.day && Math.random() < PG[k]) { const r = R.page(); if (!r) return; p.pg = S.day; setTimeout(() => { if (r.k) { sfx('page'); toast(`There’s a page of Adela’s handwriting in there: ${low(POT[r.k].n)}. You can make it now.`, 'good', 7500); } else { sfx('page'); toast(POT[r.hn].hn, 'good', 9000); } }, 4200); }
}
{ const f0 = XP.find; XP.find = (k, l) => { if (PG[k]) found(k); return f0(k, l); }; }
// a loose block that you have split
export const rock = () => { if (!R.own() || Math.random() > .22) return; const i = any(R.ORES), n = 1 + Math.floor(Math.random() * 2); R.put(i, n); toast(`There’s something in the crack: ${low(R.nameOf(i))}. You scrape it into a paper bag.`, 'good', 3600); };
// what they leave behind
let told = 0; kit9.fell = k => { const r = R.dropped(k); if (!r) return; const [i, n] = r, first = !(S.po.fl ||= {})[i]; S.po.fl[i] = 1; const t = performance.now(); if (first) setTimeout(() => toast(`${cap(R.nameOf(i))}. You put it in a jar for the room under the roof.`, 'good', 4600), 900); else if (t - told > 9000) { told = t; setTimeout(() => toast(`${n > 1 ? `${n} times ` : ''}${n > 1 ? low(R.nameOf(i)) : cap(low(R.nameOf(i)))}, for your jars.`, '', 2200), 900); } };

// ---------- on the beach ----------
const LIE = { wrack: [[-12, 38.6], [6, 37.4], [33, 38.2]], oyster: [[20, 41.4], [-6, 41.8], [36, 42.4]], foam9: [[-20, 34.6], [12, 35.2], [40, 34.8]], feather: [[-16, 25], [9, 26.4], [31, 24.6]], jellyf: [[2, 32.6], [25, 33.4], [-24, 31.4]] };
const SAYP = { wrack: 'Pick up the bladder wrack', oyster: 'Gather the oyster shells', foam9: 'Lift up the sea foam', feather: 'Pick up the feathers', jellyf: 'Peel off the dried jellyfish' };
{ const l0 = works.lies9, s0 = works.say9, i0 = works.lie9, t0 = works.take9;
  works.lies9 = got => { const L = l0?.(got) || []; if (!R.own()) return L; const r = RNG(S.day * 97 + 5), K = Object.keys(LIE); K.splice(Math.floor(r() * K.length), 1); for (const k of K) { const [x, z] = LIE[k][Math.floor(r() * 3)], q = { id: 'p' + k, k, x: x + (r() - .5) * 2, z: z + (r() - .5), n: 2 + Math.floor(r() * 3) }; if (!got.includes(q.id)) L.push(q); } return L; };
  works.say9 = q => SAYP[q.k] || s0?.(q); works.lie9 = (b, q) => SAYP[q.k] ? lie(b, q) : i0?.(b, q); works.take9 = q => { if (!SAYP[q.k]) return t0?.(q); R.put(q.k, q.n); gain(XP.find('case9', 1) * .6); sfx({ wrack: 'squelch', oyster: 'clink', foam9: 'swish', feather: 'swish', jellyf: 'leaf' }[q.k], .6); toast(`${q.n} pinches of ${low(R.nameOf(q.k))} for your jars.`, 'good', 3600); return true; }; }
function lie(b, q) {
  const r = RNG(q.x * 43 + 11), a = () => r() * TAU; if (q.k === 'wrack') { for (let i = 0; i < 11; i++) { const A = a(), l = .16 + r() * .22, x = Math.cos(A), z = Math.sin(A), y = .012 + i * .004, B = A + (r() - .5) * 1.4; rod(b, 'soft', [[x * .03, y, z * .03], [x * l * .6, y + .03 * r(), z * l * .6], [x * l * .6 + Math.cos(B) * l * .6, y * .6 + .004, z * l * .6 + Math.sin(B) * l * .6]], .012, { k: .3, n: 8, c: [.20, .17, .05] }); for (let j = 0; j < 4; j++) { const t = .3 + j * .2; b.geo('glass' in b.mats ? 'soft' : 'soft', new THREE.SphereGeometry(.016 + r() * .008, 10, 8), x * l * t + (r() - .5) * .04, y + .016, z * l * t + (r() - .5) * .04, { c: [.30, .27, .08], n: 1 }); } } }
  else if (q.k === 'oyster') { for (let i = 0; i < 6; i++) { const A = a(), d = .05 + r() * .19, s = .07 + r() * .03, up = i % 2, g = new THREE.SphereGeometry(1, 22, 12, 0, TAU, 0, PI / 2), p = g.attributes.position; for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), f = Math.atan2(z, x), w = 1 + .09 * Math.sin(f * 5 + i) + .05 * Math.sin(f * 11); p.setXYZ(j, x * w * 1.25, p.getY(j) * (.30 + .05 * Math.sin(Math.hypot(x, z) * 26)), z * w); } g.computeVertexNormals(); b.geo('dress', g, Math.cos(A) * d, up ? .035 : .004, Math.sin(A) * d, { s, rx: up ? PI + .15 : .1 * r(), ry: a(), c: up ? [1.05, 1.0, .98] : [.50, .47, .44], ds: 1, no: 1 }); } }
  else if (q.k === 'foam9') { for (let i = 0; i < 38; i++) { const A = a(), d = Math.sqrt(r()) * .30, h = .03 + .06 * (1 - d / .3); b.geo('plaster', new THREE.IcosahedronGeometry(1, 1), Math.cos(A) * d * 1.3, h * .5, Math.sin(A) * d, { s: [.045 + r() * .04, .025 + r() * .03, .045 + r() * .04], ry: a(), c: [1.0, .98, .90], no: 1 }); } }
  else if (q.k === 'feather') { for (let i = 0; i < 5; i++) { const A = a(), d = .04 + r() * .22, l = .15 + r() * .07, X = Math.cos(A) * d, Z = Math.sin(A) * d, B = a(), g = new THREE.BufferGeometry(), V = [], U = [], N = [], I = [], M = 10; for (let j = 0; j <= M; j++) { const t = j / M, w = .022 * Math.sin(Math.pow(t, .7) * PI) + .001, y = .012 + .03 * t * t; for (const s of [-1, 0, 1]) { V.push(s * w, y + (s ? .006 : 0), (t - .4) * l); U.push(s * .5 + .5, t); N.push(0, 1, 0); } if (j) { const k = j * 3; I.push(k - 3, k, k - 2, k - 2, k, k + 1, k - 2, k + 1, k - 1, k - 1, k + 1, k + 2); } } g.setAttribute('position', new THREE.Float32BufferAttribute(V, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); const c = i % 3 ? [1.05, 1.05, 1.02] : [.55, .57, .60]; b.geo('page', g, X, .004, Z, { ry: B, c, ds: 1, no: 1 }); rod(b, 'page', [[X - Math.sin(B) * l * .55, .010, Z - Math.cos(B) * l * .55], [X + Math.sin(B) * l * .5, .036, Z + Math.cos(B) * l * .5]], .0022, { n: 1, c: [.9, .86, .74] }); } }
  else { for (let i = 0; i < 3; i++) { const A = i * 2.1 + r(), d = i ? .22 : 0, s = .13 - i * .02, g = new THREE.CircleGeometry(1, 40, 0).rotateX(-PI / 2), p = g.attributes.position, x0 = Math.cos(A) * d, z0 = Math.sin(A) * d; for (let j = 0; j < p.count; j++) { const x = p.getX(j), z = p.getZ(j), f = Math.atan2(z, x), e = Math.hypot(x, z), w = 1 + .05 * Math.sin(f * 16 + i) * e; p.setXYZ(j, x * w, .10 * (1 - e * e), z * w); } g.computeVertexNormals(); b.geo('soft', g, x0, .010, z0, { s, c: [.92, .70, .78], no: 1 }); for (let j = 0; j < 4; j++) { const B = j * PI / 2 + .5 + i; b.geo('soft', new THREE.TorusGeometry(.27, .055, 6, 18), x0 + Math.cos(B) * s * .36, .010 + s * .085, z0 + Math.sin(B) * s * .36, { s, rx: PI / 2, c: [.72, .36, .52], no: 1 }); } } } return true;
}

// ---------- in your bag, and next to the mirror ----------
const nm = b => b.k === 'odd' ? S.po.od9?.[b.o] ? ODD[b.o].n : 'Murky mixture' : POT[b.k].n;
export function rows(draw) {
  if (!R.own()) return []; const A = Fx.active(), L = R.po().b.filter(b => b.k === 'odd' || POT[b.k].u === 'drink' && (POT[b.k].g !== 'fight' || POT[b.k].hr)).sort((a, b) => (a.k === 'odd') - (b.k === 'odd') || PK.indexOf(a.k) - PK.indexOf(b.k)), M = L.map(b => [b, Fx.cant(b)]), ok = M.filter(q => !q[1]), no = M.filter(q => q[1]);
  return [A.length ? P.h4('What’s working at the moment') : null, A.length ? P.rows(...A.map(a => P.row(a.n, a.t, null, btn('End it', () => { a.end(); draw?.(); })))) : null, L.length ? P.h4('Your potions') : null, L.length ? P.rows(...[...ok, ...no].map(([b, w]) => P.row(`${nm(b)}, ${b.n}`, w || (b.k === 'odd' ? S.po.od9?.[b.o] ? 'You know what it does.' : 'Nobody knows what it does.' : POT[b.k].d), null, btn('Drink', () => { close(true); Fx.drink(b); }, { off: !!w })))) : null].filter(Boolean);
}
sheetMore.push(draw => rows(draw));

// ---------- Adela's notes ----------
// The pages stick together. The steam from your flask loosens them, one after the other. n: after how many mixtures. hn: which potion you find a hint about
const PAGES = [
  { n: 0, t: ['Everything has two sides, a strong one and a weak one. You taste the strong one first. The weak one only shows when it’s too late.', 'What’s warm and what’s cold don’t get along. Neither do quick and slow, light and heavy, healing and biting, clear and dark, hard and soft, sweet and bitter, wild and calm. If you put both into the mortar, they eat each other up, and you’re left with grey water.', 'So don’t ask what you should put in. Ask what you want to have left at the end.'] },
  { n: 2, hn: 'frog', t: ['Matthias says that I should write everything down, because I forget it. I don’t forget it. I just don’t remember where I put it.', 'Something wild and something soft, on a hard fire. I tried it on Thursday. At four o’clock the council came about the chimney, five gentlemen, and I couldn’t open the door, because I couldn’t reach the handle.', 'They could hear me, though. They thought that I kept a frog up here. DON’T do it before a visit.'] },
  { n: 5, hn: 'deep', t: ['For Mrs Finch’s cough: honey, comfrey, and a stern word to Mr Finch about his pipe.', 'Something wild and something heavy, a small flame. I drank it, and nothing happened. Then I went to buy bread. The baker’s little girl said good morning, and it came out like a bear from a cave. I dropped my basket.', 'It wasn’t her. It was my ears. I bought her a ribbon.'] },
  { n: 9, hn: 'squeak', t: ['The same again, only with something quick in it and nothing heavy. Now it’s mice.', 'I went to church with it. It was a funeral. I’ve never been so ashamed, and I’ve never had to laugh so much. They think that I was crying.', 'Matthias knows. He hasn’t spoken to me since, but his shoulders keep shaking.'] },
  { n: 14, hn: 'tiny', t: ['Fire is half of it. The same three things are medicine on a small flame, and a hole in the roof on a large one.', 'Soft first and then light, on a hard fire. I spent the afternoon under the bench. There’s a whole country down there. I found the thimble that I’d been looking for since the spring, and I could have slept in it.', 'Put a cushion on the floor before you drink it. You fall further than you think.'] },
  { n: 20, hn: 'tall', t: ['Hard and wild, also on a hard fire. Do NOT try it indoors. The ceiling won.', 'Afterwards I sat out on the quay, with a wet cloth on my head and my feet in the water, and I could see over all the roofs, as far as the mountains. I hadn’t known that it was so beautiful here.', 'I believe that’s what it’s for. Not the trousers. The mountains.'] },
  { n: 28, hn: 'inkw', t: ['Bitter and dark, a small flame. All the colours go away for a while. I found out that my curtains are ugly.', 'I also found out that you can see much better who is tired, and who is only pretending to be cheerful. I sat downstairs in the hall for a whole evening and looked at the people. Then I went back up, and I made three bottles of something warm for somebody. I won’t write down for whom.'] },
  { n: 40, t: ['My hands shake now. For forty years I’ve made steady hands for others, and it doesn’t work on me any more. You get used to everything.', 'I’m going to live with my niece up the coast. She has a garden and no sense of order, so we’ll get along. I’m leaving it all here: the mortar, the globe, the chair. The chair above all. It knows how to sit.', 'Whoever comes after me: it doesn’t have to be right. It only has to be honest, and you should wash your hands. And open the window now and then. — Adela Kroll'] },
];
let at9 = 0; export function notes() {
  const p = R.po(), n = p.nb || 0, L = PAGES.filter(q => q.n <= n); p.nt ||= 0; at9 = Math.min(p.nt < L.length ? p.nt : at9, L.length - 1); show9(L);
}
function show9(L) { const p = R.po(), q = L[at9]; if (at9 >= p.nt) { p.nt = at9 + 1; if (q.hn && !R.knows(q.hn)) p.hn[q.hn] = 1; gain(XP.page * .5); changed('potion'); } sfx('page', .5); P.sheet('Adela’s notes', `Page ${at9 + 1}`, () => [el('div', 'letter hand', ...q.t.map(t => el('p', '', t))), at9 === L.length - 1 && L.length < PAGES.length ? el('p', 'note', 'The next pages stick together. The steam from the flask might loosen them, if you go on working next to them.') : null, el('div', 'acts', at9 > 0 ? btn('Turn back', () => { at9--; show9(L); }) : null, at9 < L.length - 1 ? btn('Turn the page', () => { at9++; show9(L); }, { pri: 1 }) : null, btn('Leave it open', () => close(true)))], { size: 'mid' }); }
