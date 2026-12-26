// The saw shed behind the joinery, the people side: three machines for wood that Philo Sprake can build, if Anselm Birk agrees.
// One more story that runs beside the one in works2.js: E.qc. The rules are in engine.js, the room and the machines in sawshed.js.
import { S, changed } from './state.js';
import { more } from './folk.js';
import { chain, topic } from './story.js';
import { el, btn, toast, close, crowns } from './ui.js';
import * as P from './panels.js';
import * as Eng from './engine.js';
import { woodN, WK, logs } from './timber.js';
import { gain, XP } from './skills.js';
import { tw } from './tw.js';
import { sfx } from './audio.js';

let G = null, finish = null; const E = () => Eng.eng(), point = () => { tw().sp = (tw().sp || 0) + 1; }, quit = { t: 'Goodbye', fn: () => close() };
export const bind = (g, f) => { G = g; finish = f; const a = more.anselm; more.anselm = () => [...(a?.() || []), ...anselm()]; };

// ---------- what Philo would like you to do ----------
const gone = () => (E().go?.turn || 0) + (E().so.turn?.d === S.day ? E().so.turn.n : 0), M = k => E().m[k];
const lacks = (k, parts, learn) => !M(k) ? `Build ${Eng.MACH[k].n.toLowerCase()} in the shed behind the joinery. It needs ${parts} from your forge.` : !Object.keys(E().card[k]).length ? `Punch a card for ${Eng.MACH[k].n.toLowerCase()}, at the desk in the engine room or in the shed. ${learn}` : !M(k).on ? `Give ${Eng.MACH[k].n.toLowerCase()} some steam.` : '';
const TASK = [
  { t: 'A word with Anselm', at: () => E().wa ? 'philo' : 'anselm', s: () => E().wa ? 'Anselm has agreed, on one condition. Tell Philo Sprake about it.' : 'Philo Sprake could build a steam saw for your logs. Ask Anselm Birk what he thinks of it.', when: () => !!E().wa,
    say: ['A cord, all the way round it. ... Yes. That\u2019s better than what I had in mind. I would have put one lever next to the engine, and nobody could have reached it in time.', 'I can do that. When somebody pulls the cord, the belt slides off the wheel, and the blades stand still before you can count to one.', 'Then let\u2019s get his shed ready. The door is in the joinery, next to the trestles.'], got: 'You can have the shed made ready now.' },
  { t: 'The old shed', at: () => 'anselm', s: () => `Have the shed behind the joinery made ready, for ${crowns(Eng.price(Eng.SHEDC))}. The door is in the joinery, next to the trestles.`, when: () => false },
  { t: 'Twelve logs', at: () => 'philo', s: () => lacks('rip', 'a cogwheel and a connecting rod', 'You have to have sawn logs by hand, judged 80 or better.') || `Let the frame saw cut twelve logs. ${Math.min(12, E().n.rip || 0)} of 12.`, when: () => (E().n.rip || 0) >= 12, give: () => { E().dr.spin = 1; point(); },
    say: ['Twelve logs! Anselm pulled the cord nine times on the first day. He didn\u2019t say why, but I think he wanted to be sure that it would stop every single time. It did.', 'The next day he pulled it twice. Yesterday he didn\u2019t pull it at all. He still keeps one hand on it when he walks past, though.', 'And then he asked me whether I could build a lathe that copies. You turn one bowl by hand, it feels its way along that one, and then it makes another one just like it. I sat up all night. Here are the drawings.', 'It needs two cogwheels and a connecting rod. It goes in the middle, under the big window.'], got: 'You have the drawings of the copying lathe, and you have learned enough for one more skill point.' },
  { t: 'A table by the gate', at: () => 'philo', s: () => lacks('spin', 'two cogwheels and a connecting rod', 'It can only copy things that you have made well yourself, like a bowl, a stool or a pepper mill.') || `Let twenty-four things from the copying lathe be sold. ${Math.min(24, gone())} of 24.`, when: () => gone() >= 24, give: () => { E().endC = S.day; point(); S.rep.commons += 15; S.rep.renown += 3; },
    say: ['Twenty-four! He puts them out on a table by the gate, with a tin for the money, and then he goes back inside. He says that people pay properly when nobody is watching them. I\u2019ve counted it every evening, and so far he\u2019s been right.', 'Most of them go to families down by the harbour. A stool used to cost them a week\u2019s wages. Now it\u2019s a day\u2019s.', 'He showed me something yesterday, on the wall behind the boards. His father cut a line into the wood there for every bowl he ever turned, in rows of five. We counted them together. We\u2019d got to four thousand when it was time for supper.', 'He\u2019s going to count ours on the other side of the door, he says. He\u2019s already cut the first twenty-four.'], got: 'From now on, two more of them sell every day, and you have learned enough for one more skill point.' },
];
const now = () => S.own.engine && E().qc !== undefined ? TASK[E().qc] || null : null;
export const active = () => { const t = now(); return t ? [{ t: t.t, s: t.when() && t.at() === 'philo' ? 'Go and see Philo Sprake in the engine room.' : t.s(), at: t.at() }] : []; };
export function ready() { const t = now(); if (!t?.when()) return false; chain('philo', t.say, () => finish(t, 'qc')); return true; }
export function topics(back) {
  const e = E(), o = [], t = now();
  if (e.qc === undefined && S.own.wood && (e.q || 0) >= 2 && (S.wd?.q || 0) >= 2) o.push({ t: 'Ask whether a machine could saw wood', fn: () => chain('philo', ['Yes, that\u2019s an old idea, a lot older than I am. You put four blades side by side into a frame, and an engine moves the frame up and down. A log goes in at one end, and boards come out at the other.', 'It wouldn\u2019t even need our boiler. A saw makes its own fuel. A little engine can run all day on shavings and off-cuts.', 'But it has to stand where the wood is, and that\u2019s Anselm Birk\u2019s place. I\u2019ve only met him once. He has eight fingers, so I should think that he has his own opinion about saws.', 'So please talk to him first. I won\u2019t draw a single line until he\u2019s said yes.'], () => { e.qc = 0; sfx('quest'); changed('engine'); G.save(); }) });
  if (t) o.push(topic('philo', 'Ask about the machines for wood', t.s(), back)); return o;
}
// ---------- Anselm ----------
const anselm = () => { const e = S.own.engine && E(); if (!e) return []; if (e.qc === 0 && !e.wa) return [{ t: 'Ask about a steam saw', note: 'For Philo Sprake', fn: () => chain('anselm', ['A steam saw. ... How many blades? Four. Hm.', 'The fingers were my own fault, that was a hand saw. But when I was nineteen I worked at the mill on the Mere for a summer. My sleeve got caught in the big saw. I shouted, and the man at the lever was forty feet away. He ran. It takes a while to run forty feet.', 'So this is what I want. A cord, right the way round it, at the height of my hand. Whoever pulls on it, and wherever they\u2019re standing, everything stops. At once, and not when it\u2019s finished with the log.', 'If he can build it like that, he can have the old shed behind the wall there. And I\u2019d be glad of it, to tell you the truth. I\u2019m fifty-one, and my back counts every log.'], () => { e.wa = S.day; sfx('quest'); toast('Anselm has agreed. Tell Philo Sprake.', 'good', 7000); changed('engine'); G.save(); }) }]; return e.endC ? [{ t: 'Ask how the table by the gate is doing', fn: () => G.say('anselm', 'Good. Somebody left an apple in the tin yesterday, and a note. \u201cWill bring the rest on Friday.\u201d ... They brought it on Friday. And another apple.', [{ t: 'Something else', fn: () => G.story.talkTo('anselm') }, quit]) }] : []; };

// ---------- the door in the joinery ----------
export const doorLabel = () => S.own.shed ? 'Go into the saw shed' : 'The door to the old shed';
export function door() {
  if (S.own.shed) return G.toRoom('sawshed', 'out'); if (E().qc !== 1 || !S.own.engine) return P.note('The door to the old shed', ['The door sticks. Through the gap you can see a long room with a high roof, a heap of old sacks, and a great many cobwebs.', S.own.engine && E().qc === 0 ? E().wa ? 'Anselm has nothing against it. Philo Sprake should hear about his cord first, though.' : 'You should talk to Anselm before you do anything with it.' : 'Nobody seems to have used it for a long time.']);
  P.sheet('The old shed', 'Behind the joinery', () => [el('p', 'note', 'Joren Birk built it for the timber of Hollin House, and it has been empty since then. The roof is sound, the floor is not.'), el('p', 'note', 'Philo would put a small engine in the corner, with a shaft under the roof. There is room for a saw, a stove to dry the boards, and a lathe.'), P.rows(P.row('The shed, swept, with a new floor and an engine', 'You also get the drawings of the frame saw and the drying stove.', null, P.buy(Eng.price(Eng.SHEDC), take)))], { size: 'mid' });
}
function take() {
  S.own.shed = true; const e = E(); e.qc = 2; e.dr.rip = 1; e.dr.dry = 1; e.chip = Eng.CHIPS * .6; gain(XP.rank); sfx('done'); changed('own'); changed('engine'); close(true); (S.log ||= []).push(`Day ${S.day}. You had the old shed behind the joinery made ready for machines.`); G.save();
  G.toRoom('sawshed', 'out').then(() => setTimeout(() => { if (G.mode === 'indoors' && G.cur?.def.id === 'sawshed') P.note('The saw shed', ['It smells of new boards and hot oil. A small engine is already ticking over in the corner, and there is a basket full of shavings next to it.', 'A red cord runs along the walls, right the way round the room, at the height of Anselm\u2019s hand. He is standing in the door. He pulls it, and the engine lets go of the shaft. He nods, and goes back to his bench.'], null, 'Have a look round'); }, 700));
}
export const arrive = () => { };

// ---------- the little engine ----------
export function fire() {
  P.sheet('The little engine', 'It burns whatever is left over from the wood', draw => { const e = E(), n = Math.round(e.chip), k = Eng.cheapLog(), L = Eng.idsAt('sawshed').filter(q => e.m[q]); return [el('div', 'bars fuel', bar('Shavings', e.chip, Eng.CHIPS, `${n} of ${Eng.CHIPS}`), bar('Oil', e.oil, Eng.oilMax, `${Math.round(e.oil / Eng.oilMax * 100)}%`)), el('p', 'note', `Every machine in here burns ${Eng.burnW() < 1 ? 'half a basket' : 'a basket'} for each hour that it works. The frame saw makes more of it than it needs, and there is always some left when you saw by hand. The oil is the same that Philo uses in the engine room.`),
    el('div', 'acts wide', btn(k ? `Put a log of ${woodN(k).toLowerCase()} on the fire` : 'You have no logs for the fire', () => { if (Eng.feedLog()) { sfx('dull'); draw(); } }, { off: !k || e.chip > Eng.CHIPS - 4, note: k ? `${Eng.LOGCHIP} baskets. You have ${logs(k)}` : '' })), P.h4('The machines'), L.length ? P.rows(...L.map(q => P.row(Eng.MACH[q].n + (e.m[q].lv > 1 ? ', Mark II' : ''), `${G.works.state(q)}.`, null, G.works.power(q, draw)))) : P.empty('You have not built a machine in here yet.')]; }, { size: 'mid' }); void WK;
}
const bar = (n, v, m, t) => { const f = el('i'); f.style.width = Math.round(Math.min(1, v / m) * 100) + '%'; if (v / m < .2) f.className = 'lo'; return el('div', '', el('span', '', n), el('div', 'meter', f), el('b', '', t)); };

// ---------- using the shed ----------
export function use(id) {
  const o = { out: () => G.toRoom('joinery', 'shed'), fire, desk: () => G.cur && G.works.desk(), cord: () => { sfx('click'); G.cur.stop = 2.2; toast('The belt slides off, and everything stands still. A moment later it starts again.', '', 4000); }, shaft: () => P.note('The shaft', ['The little engine turns the shaft, and the shaft turns everything else.']) }[id]; if (!o) return false; o(); return true;
}