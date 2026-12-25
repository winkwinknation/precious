// The Caldmere Museum: one of everything, with your name on the card, and nine empty stands to fill.
import { THREE, V3, RNG, PI, TAU } from './core.js';
import { S, METALS, GEMS, DESIGNS, ORDER, alloy, itemValue, itemName, stoneName, earn, changed, lvOf, hardOf, known } from './state.js'; import { UNDER } from './metal.js';
import { el, btn, crowns, toast, close, portrait } from './ui.js';
import { sfx } from './audio.js';
import { gain, XP } from './skills.js';
import { say, bye, chain, topic } from './story.js';
import { TALK2, warm } from './folk.js';
import { sheet, row, rows, pic, grid } from './panels.js';
import { itemGroup, mainSlots } from './designs.js';
import { stoneMesh } from './gems.js';
import { standFor } from './piles.js';
import { MATS } from './world.js';
import { canvas, tex } from './props.js';
import { MUSEUM, PLACE } from './rooms2.js';
import { kindName } from './guild.js';
import { tw } from './tw.js';

let G = null; export const bind = g => { G = g; };
const T = () => tw().mus, N = L => Object.keys(L).length;
export const KINDS = ['Ring', 'Earrings', 'Necklace', 'Bracelet', 'Brooch', 'Hair', 'Tiara', 'Tableware', 'Keepsake', 'Regalia', 'Crown'].filter(k => Object.values(DESIGNS).some(d => d.kind === k));

// ---------- the nine ----------
// d: which pattern. m: which metal, as people order it. g: what the main stone has to be. q: how good. r: the rank at which Barnaby has the pieces of its drawing.
export const NINE = [
  { n: 'The Ferryman\u2019s Twist', d: 'twist', m: 'silver', q: .62, r: 0, t: 'Made for a ferryman, out of the first forty silver pennies that he ever took. He never wore it. He said it was the river\u2019s, and that he was only minding it.' },
  { n: 'The Bell of the Long Fog', d: 'bell', m: 'silver', q: .66, r: 1, t: 'Rung from the harbour wall for eleven days, by hand, when nobody could see the lighthouse. Every boat came home. The ringer slept until the Thursday.' },
  { n: 'The Widow\u2019s Key', d: 'key', m: 'yellow gold', g: 'garnet', q: .72, r: 1, t: 'It opens nothing. She wore it for thirty years, and she let everybody wonder.' },
  { n: 'The Drowned Comb', d: 'comb', m: 'silver', g: 'aquamarine', q: .76, r: 2, t: 'It came up in a net off the Skerries, and nobody was ever found to go with it. The harbour women used to bring their daughters to look.' },
  { n: 'The Two Sisters', d: 'torc', m: 'yellow gold', g: 'sapphire', q: .78, r: 2, t: 'There were two sisters, and there was one torc, and there was a great deal of shouting. In the end their father had a stone set at each end, and they stood closer together.' },
  { n: 'The Night Moth', d: 'butterfly', m: 'platinum', g: 'moonstone', q: .8, r: 3, t: 'It was pinned to the inside of a coat, where nobody could see it, by a lamplighter who had been left it by a duchess. Neither of them ever explained.' },
  { n: 'The Regent\u2019s Eye', d: 'cocktail', m: 'platinum', g: 'diamond', q: .84, r: 3, t: 'The first Regent had one eye and a hard name to live up to. He turned this ring inwards when he was lying. It took the city twenty years to work that out.' },
  { n: 'The Quarter Past Four', d: 'watch', m: 'moonsilver', q: .85, r: 4, t: 'The clockmaker of Guild Row made it for his daughter, so that she would always be on time. She was late for her own wedding, and she blamed the watch, and the watch was right.' },
  { n: 'The Miner\u2019s Crown', d: 'crown', m: 'embergold', g: 'ruby', q: .87, r: 4, t: 'The first crown that was ever made in Caldmere was not made for a king. The mine made it, for the woman who went back in for the others. She wore it once, to the baker\u2019s.' },
];
export const isNine = (i, it) => { const q = NINE[i], n = mainSlots(q.d); return it.design === q.d && ORDER.find(o => o.n === q.m).is(it.comp) && it.q >= q.q - .004 && (!q.g || (it.gems || []).filter(g => g.gem === q.g).length >= n); };
export const specOf = i => { const q = NINE[i], n = mainSlots(q.d); return `${DESIGNS[q.d].name} in ${q.m}${q.g ? `, with ${n > 1 ? `${n} main stones, all of them ${GEMS[q.g].name.toLowerCase()}` : `a main stone of ${GEMS[q.g].name.toLowerCase()}`}` : ''}, judged ${Math.round(q.q * 100)} or better`; };
const sampleOf = i => { const q = NINE[i]; return { design: q.d, comp: ORDER.find(o => o.n === q.m).c, pat: 0, gems: Array.from({ length: mainSlots(q.d) }, (_, k) => ({ gem: q.g || 'garnet', cut: 'brilliant', clarity: .95, col: .7, seed: k + 3, ct: 2, quality: .95 })), melee: q.g || 'garnet', skip: [], sc: {} }; };
const SK = {};
// An old drawing of one of them: brown ink on brown paper, made from the real thing. mode: 'ink', or 'wash' for a picture in colour.
export async function sketch(i, mode = 'ink') {
  const key = i + mode; if (SK[key]) return SK[key]; const g = itemGroup(sampleOf(i), { noChain: true }); g.rotation.set(.12, .5, 0); const h = new THREE.Group(); h.add(g); h.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(V3()), s = b.getSize(V3()), r = Math.max(s.y, s.x * 1.42) * .68 / Math.tan(14 * PI / 180), im = portrait('nine' + i, () => h, { from: V3(c.x + r * .12, c.y + r * .34, c.z + r), to: c }); await im.decode().catch(() => 0);
  const W = 440, H = 620, [cv, x] = canvas(W, H), rr = RNG(i * 7 + 3), ink = mode === 'ink'; x.fillStyle = ink ? '#dcc899' : '#2c241c'; x.fillRect(0, 0, W, H); for (let k = 0; k < 900; k++) { x.fillStyle = ink ? `rgba(110,70,26,${rr() * .07})` : `rgba(${90 + rr() * 60},${70 + rr() * 40},40,${rr() * .06})`; x.beginPath(); x.arc(rr() * W, rr() * H, rr() * 26, 0, TAU); x.fill(); }
  if (!ink) { const q = x.createRadialGradient(220, 280, 40, 220, 300, 380); q.addColorStop(0, 'rgba(150,110,60,.55)'); q.addColorStop(1, 'rgba(0,0,0,.35)'); x.fillStyle = q; x.fillRect(0, 0, W, H); x.drawImage(im, 0, 20); } else {
    const [, y] = canvas(W, H); y.drawImage(im, 0, 0); const D = y.getImageData(0, 0, W, H).data, P = x.getImageData(0, 0, W, H), O = P.data, L = new Float32Array(W * H); for (let k = 0; k < W * H; k++) { const a = D[k * 4 + 3] / 255; L[k] = a * (.3 + .7 * Math.min(1, (D[k * 4] * .4 + D[k * 4 + 1] * .45 + D[k * 4 + 2] * .15) / 235)) + (1 - a) * 1.35; }
    for (let Y = 21; Y < H - 1; Y++) for (let X = 1; X < W - 1; X++) { const k = (Y - 20) * W + X, gx = L[k + 1] - L[k - 1], gy = L[k + W] - L[k - W], e = Math.min(1, Math.hypot(gx, gy) * 2.1), a = D[k * 4 + 3] / 255, hatch = a * (L[k] < .52 && (X + Y) % 5 < 2 ? .28 : 0) + a * (L[k] < .38 && (X - Y + 9999) % 5 < 2 ? .24 : 0), d = Math.min(.92, e * .85 + hatch + a * (1 - L[k]) * .28), n = (Y * W + X) * 4; O[n] = O[n] * (1 - d) + 62 * d; O[n + 1] = O[n + 1] * (1 - d) + 34 * d; O[n + 2] = O[n + 2] * (1 - d) + 14 * d; } x.putImageData(P, 0, 0); }
  x.textAlign = 'center'; x.fillStyle = ink ? '#4a2a10' : '#d8bc84'; x.font = 'italic 700 27px "Alegreya", serif'; x.fillText(NINE[i].n, W / 2, H - 58); x.font = 'italic 18px "Alegreya", serif'; x.fillText(`No. ${i + 1} of the nine`, W / 2, H - 30); x.strokeStyle = ink ? 'rgba(80,46,16,.6)' : 'rgba(216,188,132,.5)'; x.lineWidth = 2; x.strokeRect(14, 14, W - 28, H - 28); return SK[key] = cv;
}

// ---------- what you have given ----------
export const count = () => { const t = T(); return N(t.gem) + N(t.metal) + N(t.kind) + N(t.nine); }; MUSEUM.count = count;
export const GOODGEM = .6, GOODCT = 1, GOODKIND = .85;
const SETS = [['g12', 'gem', 12, 'Twelve kinds of stone'], ['g24', 'gem', 24, 'Twenty-four kinds of stone'], ['g35', 'gem', 35, 'Thirty-five kinds of stone'], ['g50', 'gem', 50, 'Fifty kinds of stone'], ['m7', 'metal', 7, 'Seven kinds of metal'], ['m14', 'metal', 14, 'All fourteen metals'], ['k11', 'kind', KINDS.length, 'One of every kind of work'], ['n3', 'nine', 3, 'Three of the nine'], ['n6', 'nine', 6, 'Six of the nine'], ['n9', 'nine', 9, 'All nine']];
const exp = () => { const t = T(); return N(t.gem) + N(t.metal) * 2 + N(t.kind) * 3 + N(t.nine) * 5; }; // 35 + 14 + 33 + 45 = 127
export const gives = () => { const n = exp(); if (!n) return []; const k = (lvOf('philippa') > 0 ? 1.25 : 1) * n / 127; return [['price', 2.2 * k], ['fame', 3 * k]]; };
const given = (k, x) => { sfx('set'); changed('stock'); changed('wear'); show(G.cur); for (const [id, w, n, t] of SETS) if (!T().set[id] && N(T()[w]) >= n) { T().set[id] = S.day; S.tw.sp = (S.tw.sp || 0) + 1; S.rep.renown += 5; setTimeout(() => { sfx('quest'); toast(`${t}. You have one more skill point.`, 'good', 9000); }, 700); } G.save(); void k; void x; };
function giveGem(g, s) { const i = S.stones.indexOf(s); if (i < 0) return; S.stones.splice(i, 1); T().gem[g] = { ...s, day: S.day }; gain(14 + 9 * hardOf(g)); S.rep.renown += 1; warm('philippa', 3); given(); }
function giveBar(m, b) { const i = S.ingots.indexOf(b); if (i < 0) return; S.ingots.splice(i, 1); T().metal[m] = { comp: b.comp, mass: b.mass, q: b.q, day: S.day }; gain(35); S.rep.renown += 1; warm('philippa', 3); given(); }
function giveKind(k, it) { G.take(it); T().kind[k] = { ...it, day: S.day }; gain(XP.lot * 4); S.rep.renown += 2; warm('philippa', 5); given(); }
function giveNine(i, it) {
  const v = Math.round(itemValue(it) * (lvOf('philippa') > 2 ? 1.5 : 1.3)); G.take(it); T().nine[i] = { ...it, day: S.day }; earn(v); S.stat.sold++; gain(XP.rank * .8); S.rep.renown += 6; warm('philippa', 14); given(); sfx('coins', 14); toast(`${NINE[i].n} is back on its stand. The museum paid you ${crowns(v)}.`, 'good', 9000); (S.log ||= []).push(`Day ${S.day}. ${NINE[i].n} went back to the museum.`); if (N(T().nine) === 9) setTimeout(() => last(), 1200);
}
const last = () => chain('philippa', ['That is nine. I have counted them twice. I am going to count them again when you have gone.', 'They are not the old ones. Everybody will know that, because I am going to write it on the card. It will say: made again. It will say who by.', 'But the old ones are still somewhere. I have been going through my father\u2019s coat. There is mortar on everything. I do not believe that he sold them. I believe that he put them where nobody would be tempted, and then he could not bear to say so.', 'He used to talk about a man called Thorne. I have never dared to ask in the sort of place where one would ask.'], () => { S.q.f.nine = 1; G.save(); });
const goodStones = g => S.stones.filter(s => s.gem === g && s.ct >= GOODCT && s.quality >= GOODGEM).sort((a, b) => a.quality * a.ct - b.quality * b.ct), goodBars = m => S.ingots.filter(b => (b.comp[m] || 0) >= .9 && b.mass >= 50), goodKind = k => S.items.filter(i => DESIGNS[i.design].kind === k && i.q >= GOODKIND && !(S.q.id === 'crown' && i.design === 'crown'));

const bonusLine = () => { const g = gives(), n = count(); return n ? `${n} ${n > 1 ? 'things' : 'thing'} in here with your name on ${n > 1 ? 'them' : 'it'}. People who have been round the museum pay a little more for your work.` : 'Everything you give stands in the room with your name on the card. The more there is, the more people pay for your work.' + (g ? '' : ''); };
const setLine = w => SETS.filter(q => q[1] === w).map(([id, , n, t]) => T().set[id] ? `${t}: done.` : `${t}: ${Math.min(n, N(T()[w]))} of ${n}.`).join(' ') + ' Each of these is worth a skill point.';
export function gems() { sheet('The stones', () => `${N(T().gem)} of ${N(GEMS)}`, draw => [el('p', 'note', bonusLine()), el('p', 'note', `One of each, cut, of one carat or more, and judged ${GOODGEM * 100} or better. ${setLine('gem')}`), rows(...Object.keys(GEMS).sort((a, b) => !!T().gem[a] - !!T().gem[b] || !!goodStones(b).length - !!goodStones(a).length || GEMS[a].tier - GEMS[b].tier).map(g => { const have = T().gem[g], L = goodStones(g), seen = have || L.length || S.stones.some(s => s.gem === g) || S.rough.some(s => s.gem === g) || GEMS[g].tier < 4; return row(seen ? GEMS[g].name : 'Something that you have not found yet', have ? `${stoneName(have)}, given on day ${have.day}` : '', have ? '\u2713' : null, have ? null : btn(L.length ? `Give ${stoneName(L[0])}` : 'Give one', () => { giveGem(g, L[0]); draw(); }, { pri: 1, off: !L.length })); }))], { size: 'mid' }); }
export function metals() { sheet('The metals', () => `${N(T().metal)} of 14`, draw => [el('p', 'note', `A bar of each, nine tenths pure or better, of fifty grams or more. ${setLine('metal')}`), rows(...Object.keys(METALS).filter(m => METALS[m].name && m !== 'melee' && (T().metal[m] || known(m) || !UNDER.includes(m))).map(m => { const have = T().metal[m], L = goodBars(m); return row(METALS[m].name, have ? `${Math.round(have.mass)} grams, given on day ${have.day}` : '', have ? '\u2713' : null, have ? null : btn('Give a bar', () => { giveBar(m, L.sort((a, b) => a.mass - b.mass)[0]); draw(); }, { pri: 1, off: !L.length })); }))], { size: 'mid' }); }
export function kinds() { sheet('One of every kind', () => `${N(T().kind)} of ${KINDS.length}`, () => [el('p', 'note', `Your own work, judged ${GOODKIND * 100} or better. ${setLine('kind')}`), rows(...KINDS.map(k => { const have = T().kind[k], L = goodKind(k); return row(kindName(k).replace(/^./, c => c.toUpperCase()), have ? `${itemName(have)}, given on day ${have.day}` : '', have ? '\u2713' : null, have ? null : btn('Give one', () => G.choose('Which one will you give?', L, it => { giveKind(k, it); kinds(); }), { pri: 1, off: !L.length })); }))], { size: 'mid' }); }
function nine(i) {
  const q = NINE[i], have = T().nine[i], dr = T().draw.includes(i), L = S.items.filter(it => isNine(i, it)); if (have) return G.note(q.n, [q.t, `Made again by you, and given back on day ${have.day}.`]); if (!dr) return G.note('An empty stand', [i ? 'There is a torn scrap in the frame, and an empty stand under it.' : 'There were nine treasures here once. In the Hunger Winter the cases were emptied, and all that is left is nine stands and some scraps of the drawings.', 'Barnaby Quill, at St Orrin\u2019s Library, has the rest of the pieces in a drawer. If somebody were to put a drawing back together, you could see what it was that stood here.']);
  sheet(q.n, 'Missing', () => [el('p', '', q.t), el('p', 'note', `${specOf(i)}.`), el('div', 'acts', btn(L.length ? 'Put it on the stand' : 'You have not made it yet', () => L.length > 1 ? G.choose('Which one?', L, it => giveNine(i, it)) : (close(true), giveNine(i, L[0])), { pri: 1, off: !L.length, note: L.length ? `They pay ${crowns(itemValue(L[0]) * (lvOf('philippa') > 2 ? 1.5 : 1.3))}` : '' }))], { size: 'small' });
}
MUSEUM.label = i => T().nine[i] ? `Look at ${NINE[i].n.replace(/^The /, 'the ')}` : T().draw.includes(i) ? `${NINE[i].n} is missing` : 'Look at the empty stand';

// ---------- in the room ----------
const fitTo = (g, k) => { g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), s = b.getSize(V3()), q = k / Math.max(s.x, s.y, s.z); g.scale.multiplyScalar(q); g.updateMatrixWorld(true); b.setFromObject(g); g.position.y -= b.min.y; return g; };
let nineTex = null;
export function show(I) {
  if (!I || I.def.id !== 'museum') return; const D = I.dyn, was = D.userData; const put = (key, P, make, k, spin) => { if (!P || was[key]) return; const o = new THREE.Group(), g = fitTo(make(), k); o.add(g); o.position.set(P[0], P[1], P[2]); o.rotation.y = P[3]; o.userData.spin = spin; o.traverse(m => { if (m.isMesh) { m.castShadow = k > .1; m.userData.keep = 1; } }); D.add(o); was[key] = 1; };
  Object.keys(GEMS).forEach((g, i) => T().gem[g] && put('g' + g, PLACE.gem[i], () => { const m = stoneMesh(T().gem[g]), q = new THREE.Group(); m.rotation.set(.35, i, 0); q.add(m); return q; }, .042 + .008 * Math.min(4, T().gem[g].ct))); Object.keys(METALS).forEach((m, i) => T().metal[m] && put('m' + m, PLACE.metal[i], () => barM(T().metal[m]), .15)); KINDS.forEach((k, i) => T().kind[k] && put('k' + k, PLACE.kind[i], () => standFor(T().kind[k]), k === 'Crown' || k === 'Tiara' ? .36 : .27)); NINE.forEach((q, i) => T().nine[i] && put('n' + i, PLACE.nine[i], () => standFor(T().nine[i], { c: 0x5a1020 }), .34, .25)); pictures();
}
const barM = b => { const g = new THREE.Group(), [mk] = Object.entries(b.comp).sort((x, y) => y[1] - x[1])[0], s = new THREE.Shape(); s.moveTo(-.5, 0); s.lineTo(.5, 0); s.lineTo(.4, .28); s.lineTo(-.4, .28); s.closePath(); const m = new THREE.Mesh(new THREE.ExtrudeGeometry(s, { depth: 1.9, bevelEnabled: true, bevelSize: .03, bevelThickness: .03, bevelSegments: 3 }), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...METALS[mk].c), metalness: 1, roughness: .3 })); m.rotation.y = PI / 2 + .3; g.add(m); return g; };
async function pictures() { // the frames over the nine stands: a scrap, then the drawing, then the thing itself
  nineTex ||= {}; for (let i = 0; i < 9; i++) { const st = T().nine[i] ? 2 : T().draw.includes(i) ? 1 : 0; if (nineTex[i] === st) continue; nineTex[i] = st; const m = MATS['nine' + i]; if (!m) { nineTex[i] = undefined; continue; } const cv = st ? await sketch(i, st > 1 ? 'wash' : 'ink') : scrap(i); m.map?.dispose(); m.map = tex(cv, 1); m.needsUpdate = true; await new Promise(r => setTimeout(r, 30)); }
}
const scrap = i => { const [c, x] = canvas(220, 310), r = RNG(i + 40); x.fillStyle = '#4a4238'; x.fillRect(0, 0, 220, 310); for (let k = 0; k < 260; k++) { x.fillStyle = `rgba(${r() * 40},${r() * 30},20,${r() * .1})`; x.fillRect(r() * 220, r() * 310, 30, 3); } x.fillStyle = '#c8b487'; x.beginPath(); const a = (i * 2.4) % TAU, X = 110 + Math.cos(a) * 60, Y = 155 + Math.sin(a) * 90; for (let k = 0; k <= 22; k++) { const q = k / 22 * TAU, R = 42 + r() * 20; x.lineTo(X + Math.cos(q) * R, Y + Math.sin(q) * R * 1.2); } x.fill(); x.strokeStyle = 'rgba(70,40,16,.7)'; x.lineWidth = 2; for (let k = 0; k < 4; k++) { x.beginPath(); x.arc(X + r() * 20 - 10, Y + r() * 20 - 10, 8 + k * 7, r() * 6, r() * 6 + 2); x.stroke(); } return c; };

// ---------- the keeper ----------
TALK2.philippa = () => {
  const back = TALK2.philippa, met = T().met, n = count(); T().met = 1; const f9 = S.q.f.nine;
  say('philippa', !met ? 'Good morning. Please do not lean on anything. This is the museum. It is somewhat emptier than I should like. I am Miss Orme, and I am all the staff there is.' : n > 60 ? 'I have had to put out a rope. For a QUEUE. I went and stood in it, to see what it was like.' : n > 20 ? 'We had nineteen visitors yesterday. I made them all sign the book. One of them drew a horse.' : n ? 'Somebody came in out of the rain on Tuesday, and stayed for an hour, and it had stopped raining.' : 'We have a floor, and a roof, and some bones. It is a beginning.', [
    { t: 'Ask what she needs', fn: () => say('philippa', 'One of everything, please. One of every stone, cut. A bar of every metal. One of every kind of thing that a goldsmith can make. And I should want your best, because it will have your name on it, and it will be here for much longer than you will.', [{ t: 'Show me the stones', fn: gems }, { t: 'Show me the metals', fn: metals }, { t: 'Show me the cabinet', fn: kinds }, { t: 'Something else', fn: back }, bye()]) },
    topic('philippa', 'Ask about the nine empty stands', f9 && S.tw.deep ? 'They came up on a barrow. My father\u2019s barrow. I have put it in a case of its own.' : 'The Nine Treasures of Caldmere. In the Hunger Winter my father had the keys, and one morning the cases were empty. The council said that he had sold them. He did not say anything. He died in the spring. ... There were drawings, once. Mr Quill at the library has them, in pieces.', back),
    topic('philippa', 'Ask about the bones', 'It was under the foundations. It is either a very small dragon, or two quite ordinary pigs. I have had letters about it from both sides.', back), bye()]);
};
export function use(id) {
  if (id.startsWith('m:gem')) return gems(); if (id === 'm:metal') return metals(); if (id === 'm:kind') return kinds(); if (id.startsWith('n:')) return nine(+id.slice(2)); if (id === 'bones') return G.note('Unknown animal', ['Found in digging the cellar. It has twenty-six bones in its back, and it appears to have been annoyed about something.', 'On the card, in very small writing: Not a dragon. P. O. And under that, in another hand: How do you know?']);
  if (id === 'm:box') return G.note('The collecting box', ['For the upkeep of the roof. There is a button in it, and a note from Pip Wick that says I O U a frog.']);
}
export const arrive = I => { show(I); if (!T().seen) { T().seen = 1; toast('Miss Orme is at the desk by the door. She collects one of everything.', 'good', 7000); } }; MUSEUM.show = show; void pic; void grid;
