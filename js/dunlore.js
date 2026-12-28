// What can be read and learned in Dun Orrin: the archive and its keeper, the four lost cuts, two patterns of wire, the six tablets and the metal that they are about. How the archive looks is in dunbook.js.
// S.dc: { ar: the archive is lit, gl: which stone gives the light, cs: the cuts that Egil has seen, tb: { 0..5: tablet read }, rd: { book: 1 }, nt: the day of the last look into the notes, or: orrin has been made }
import { S, changed, barValue, fire } from './state.js';
import { CUTS } from './gems.js'; import { METALS } from './metal.js'; import { BLENDS } from './blends.js'; import { FPAT } from './filwork.js';
import { SIDE, advance } from './errands.js';
import { TALK2 } from './folk.js'; import { say, topic, bye } from './story.js';
import { DUNBOOK } from './dunbook.js'; import { SIGN_NAMES } from './dunstone.js';
import { toast } from './ui.js'; import { sfx } from './audio.js'; import { note as page } from './panels.js';
import { gain } from './skills.js'; import * as Mixes from './mixes.js';

let G = null, H = null; export const bind = (g, h) => { G = g; H = h; }; // h: { tell, root, pickOf } from dun.js
const dc = () => S.dc ||= {}, st = () => S.dc || {}, q = id => S.sq?.[id], over = id => q(id) === 'done';
export const GLOWS = ['lanternstone', 'hackmanite'];
// Egil comes out once two of the three ways that begin in the city have been walked
export const keyFound = () => ['amber', 'works', 'saint'].filter(over).length >= 2;

DUNBOOK.folk = I => { I.who('egil', 1.0, 3.5, 0, 'clasp', { r: 3.2 }); const c = { hackmanite: 0xe2c8ff }[st().gl]; if (c && I.gl) { I.gl.l.color.set(c); I.gl.m.material.color.set(c).multiplyScalar(2.4); I.ml?.forEach(l => l.color.set(c)); } };

// ---------- the four cuts ----------
export const LOST = ['gatecut', 'keystone', 'lanterncut', 'turning'];
const SAID = {
  gatecut: ['This is the first page, so it must be the easiest of them. It’s called the Gate cut. It has straight sides and a round top, like our doors.', 'The writing at the edge says that you should count the steps twice, because everybody loses one. I’ve copied it out for you.'],
  keystone: ['The Keystone cut. It’s broad at the top and narrow at the bottom, like the stone in the middle of an arch.', 'A mason’s daughter thought of it. Her father told her that nobody would ever want a stone that shape, and she cut one for him on his birthday. It’s all written here.'],
  lanterncut: ['Here’s the Lantern cut. Six sides, with a point at each end. The drawing has been used so often that the lines have nearly gone.', 'They used to hang these over the doors, one for everybody who lived in the house.'],
  turning: ['This is the last one, and I had to read the page three times. It’s called the Turning cut. Every row of facets is turned a little further than the one before, always the same way.', 'They only started to cut it after the mountain had begun to move. I think that somebody wanted to understand it with their hands.'],
};
const toCome = () => LOST.find(c => !S.cuts.includes(c)), seen = () => st().cs || [], lesson = () => S.stones.filter(s => !s.heart && (s.quality || 0) >= .85 && !seen().includes(s.cut));
function cuts() {
  const c = toCome(), n = LOST.filter(k => S.cuts.includes(k)).length; if (!c) return page('The book of cuts', ['Four cuts are drawn in it, each on a page of its own. You know all of them now.', 'At the very end there are some empty pages. Egil has left a pencil next to them.']);
  page('The book of cuts', [n ? `There are four cuts in it that nobody up in Caldmere has ever seen. You have learned ${['', 'one', 'two', 'three'][n]} of them.` : 'There are four cuts in it that nobody up in Caldmere has ever seen. The drawings are easy to follow, but the notes beside them are in the old letters.', 'Egil can read them. He would like to see what you can do first: show him a stone that was judged 85 or better, and he will copy out a page for you. Each time it has to be a stone in a cut that he hasn’t seen yet.']);
}
const show = () => { const L = lesson(), c = toCome(); return c ? [{ t: 'Show him a stone that you cut', note: L.length ? '' : 'You need a cut stone, judged 85 or better, in a cut that he hasn’t seen yet', off: !L.length, fn: () => G.pick('Which one will you show?', 'stone', L, x => { const d = dc(); (d.cs ||= []).push(x.cut); S.cuts.push(c); sfx('good'); changed('own'); H.tell('egil', [`${CUTS[x.cut].dun ? 'So that’s what it looks like when it’s done. I’ve only ever known the drawing.' : 'That’s beautiful work. Let me hold it up to the light for a moment.'} Thank you. Here, take it back.`, ...SAID[c]], () => { toast(`You have learned a new cut: ${CUTS[c].name}.`, 'good', 8000); gain(40); G.save(); }); }) }] : []; };

// ---------- the book of wire ----------
function wires() {
  const d = st(), f = S.fil ||= { n: {}, t: 0, k: [] }, learn = (k, L) => { f.k.push(k); changed('own'); sfx('page'); page('The book of wire', L, () => { toast(`You have learned a new pattern for filigree: ${FPAT[k].n.toLowerCase()}.`, 'good', 7000); G.save(); }); };
  if (!d.fil) return page('The book of wire', ['Page after page of patterns, drawn with a very fine pen. Every line stands for a wire that’s no thicker than a hair.', 'You wouldn’t know how to begin. Somebody would have to show you how it’s done first.']);
  if (!f.k.includes('comb')) return learn('comb', ['Most of the patterns are the ones that Brokk has shown you. Near the end there’s one that you’ve never seen: small cells with six sides, one beside the other, each with a grain in the middle.', 'You draw it off on a piece of paper. It’s called Honeycomb.']);
  if (!f.k.includes('braid')) { const n = f.n.comb || 0; if (n < 3) return page('The book of wire', ['On the last page there are three strands that go over and under one another all the way round. You try to follow one of them with your finger, and lose it every time.', `A note beside it says that this one is for people who have laid three good honeycombs. You have laid ${n || 'none'} so far.`]); return learn('braid', ['You turn to the last page again. Three strands, over and under, all the way round.', 'This time you see how it goes. You don’t follow one strand, you look at where they cross. It’s called the Braid.']); }
  page('The book of wire', ['You know every pattern in here now. The drawings are still a pleasure to look at.']);
}

// ---------- the shelves ----------
const BOOKS = {
  shA: [
    ['Mushrooms', 'A cookery book. There are eleven recipes in it, and somebody has written a mark beside each of them. Four are good, six are bearable, and next to number nine it only says “no”.', 'The last page is in a different hand. “When there’s sun again”, it says, “I would like to try an apple.”'],
    ['A walk in the hanging forest', 'A small book for children, with pictures. It tells you where to find the best branches for climbing, and where the amber runs down the trunks in summer.', 'On the inside of the cover, eleven children have written their names and how tall they were.'],
    ['The rules of the lift', 'No more than nine people, or four and a pony. Don’t lean out. Whoever drops something down the shaft goes and gets it.', 'Rule fourteen has been added in pencil. “The pony doesn’t like it.”'],
  ],
  shB: [
    ['The lamplighter’s book', 'It’s a list of all the lamps in the city, street by street, with a line for each night. It goes on like that for hundreds of pages.', 'On the last page there is only one entry. “Put them all out today. It took from morning to evening. People stood at their doors and watched. I kept the ladder.”'],
    ['Letters from above', 'Copies of letters between the city and the town on the coast. They sold lamps up there and bought wheat, and once a year somebody wrote to complain about the weight of the sacks.', 'The last letter is from the town. “We have had no answer from you since the spring”, it says. “Are you well? We have put a light in the window by the well, in case somebody comes up.”'],
    ['Building a bridge', 'It explains how to set the stones of an arch, and how to take the wooden frame away afterwards. You do that at noon, and the builder stands under it.', 'The bridge over the river is drawn on the last page. Beside it somebody has written down the names of the forty people who built it.'],
  ],
  shC: [
    ['The names', 'Everybody who ever lived in Dun Orrin is written down in it, with the day when they were born. There are more than eleven thousand names on the last pages of the good years.', 'After that the lists get shorter. The last page has nineteen lines on it, and all of them are in the same careful writing. It’s Egil’s.'],
    ['Listening to rock', 'A miner explains how to put your ear to a wall, and what you can hear. Water sounds like somebody talking in the next room. A crack ticks. A hollow place gives you your own breath back.', '“If you hear a pick”, it says, “then knock. It’s only polite.”'],
    ['The goat', 'It’s about a goat made of brass. A clockmaker built it for her son, who wasn’t allowed to keep a real one. It can walk, turn round and nod.', 'It’s supposed to stop when you wind the small key backwards. There’s a note under it: “Key lost.”'],
  ],
  shD: [
    ['Orrin’s lamp', 'It’s about a smith called Orrin. He heard that the river above was rising, and that nobody in the town had noticed. So he took his lamp and climbed up to warn them.', '“He said that he would be back for supper”, it says. “We kept it warm for a long time.”'],
    ['A story for the evening', 'Once upon a time there was something under the mountain that was always hungry. It didn’t like bread or meat. It only liked things that somebody had made. The more care had gone into them, the better it liked them.', 'The rest of the pages have been cut out, very neatly, with a knife. Somebody must have thought that the story was too much for the evening.'],
    ['How to look after books', 'No flames, no soup, no wet boots. Dust them from the top to the bottom, and never the other way round.', 'If you take a book out, put a stone in the gap, so that the others don’t fall over. There are stones in three of the gaps on this shelf.'],
  ],
};
function shelf(k) { const d = dc(), r = d.rd ||= {}, L = BOOKS[k]; let i = L.findIndex((_, j) => !r[k + j]); const fresh = i >= 0; if (!fresh) i = Math.floor(Math.random() * L.length); const [t, ...p] = L[i]; r[k + i] = 1; sfx('page'); page(t, p, () => { if (fresh) { gain(12); if (Object.keys(r).length === 12 && !d.all) { d.all = 1; toast('You have read everything on the shelves that you can read. It has taught you a good deal.', 'good', 6000); gain(80); } } G.save(); }); }

// ---------- the bronze mountain ----------
function mount() {
  const d = dc(), first = !d.mt; d.mt = 1; page('The bronze mountain', ['It’s the mountain that you have been digging in, as high as a person and made of bronze. There are eight rings, one above the other, with small passages on them. Every ring turns by itself, some to the left and some to the right, so slowly that you have to look twice.', 'You find the shaft and Bram’s levels near the top. A minute later the passages stand differently, and you would have to look for them again.', 'At the very bottom there’s a little city, no bigger than your hand. That’s the only part that doesn’t move.', ...(st().why ? [] : ['Egil might know what it means.'])], () => { if (first) gain(20); G.save(); });
}

// ---------- the six tablets ----------
const D20 = n => ({ 4: 'four', 5: 'five', 7: 'seven' }[n]);
export const TABLETS = [
  ['The tablet by the gate', 'Take seven parts of gold out of twenty. It is what people see first.', 'Gold: seven parts in twenty.'],
  ['The tablet on the bridge', 'Take five parts of bellmetal out of twenty. Without it, the others have nothing to say to one another.', 'Bellmetal: five parts in twenty.'],
  ['The tablet in the forge', 'Melt it here, in this hearth and in no other. No other fire is as even. If you try it anywhere else, the four metals will lie side by side like strangers.', 'It can only be melted in the great furnace of Dun Orrin.'],
  ['The tablet in the archive', 'This is about the metal that we call orrin. It never came out of any mine. We made it out of four others, so that nobody could dig for it. What it was for, we have told to nobody. How it is made is written on six stones, and each of them says only a little.', 'Orrin is a metal that is made, not mined. Four metals go into it, and six tablets say how.'],
  ['The tablet in the waterworks', 'Take four parts of lanternsilver out of twenty. It keeps the light when all the lamps are out.', 'Lanternsilver: four parts in twenty.'],
  ['The tablet in the great hall', 'Take four parts of ashsteel out of twenty. It has been through the fire already and isn’t afraid of it.', 'Ashsteel: four parts in twenty.'],
];
const PLACE = ['on the Gate Square', 'on the bridge', 'in the great forge', 'in the archive', 'in the waterworks', 'in the great hall']; void D20;
export const readTabs = () => TABLETS.map((_, i) => i).filter(i => st().tb?.[i]), known = () => readTabs().length;
export function tablet(i) {
  const d = dc(), [n, t] = TABLETS[i]; if (q('six') === undefined) return page(n, [`A slab of dark stone with letters of bronze. At the top there’s a sign: ${SIGN_NAMES[i].toLowerCase()}.`, d.ar ? 'You can’t read the letters. Egil Moss could.' : 'The letters are very old, and you can’t read any of them.']);
  const fresh = !d.tb?.[i]; (d.tb ||= {})[i] = 1; sfx('page'); page(n, ['You hold Egil’s card next to it and go from letter to letter.', `“${t}”`], () => { if (fresh) { gain(20); G.save(); if (known() === 6 && q('six') === 0) return advance('six', ['That was the last one. You put all six pages next to each other.', 'Seven parts of gold, five of bellmetal, four of lanternsilver and four of ashsteel. Melted in the great furnace, and nowhere else.', 'So that’s what the metal was made of that nobody could find in any mine.'], 'Six tablets'); toast(`${known()} of 6 tablets read. It’s in your ledger.`, 'good', 4000); } });
}

// ---------- the favours ----------
const listed = () => { const R = readTabs(); return R.length ? ` So far: ${R.filter(i => i !== 3).map(i => TABLETS[i][2]).join(' ') || TABLETS[3][2]}` : ''; };
export const isOrrin = b => { const c = b.comp, r = BLENDS.orrin.r; return Object.keys(r).every(k => Math.abs((c[k] || 0) - r[k]) <= .061); };
Object.assign(SIDE, {
  books: { who: 'egil', t: 'Light for the archive', first: 1, ok: () => !!st().br && keyFound(), opt: 'Ask him about the archive', ask: ['You’re the one who lit the lamps. I’ve been wanting to meet you. My name is Egil Moss, and I look after the books.', 'The archive is behind these doors. Everything that my people ever wrote down is in there. I’ve found the key, but I can’t see anything when I go in, and I can’t take a lantern with me. No flame has ever been allowed near the books, and I don’t want to be the first to do it.', 'There used to be a stone in there that gave off light of its own. When the city went dark it was carried out with all the others, and nobody knows what happened to it. Could you find another one? It would have to be cut well. There are mirrors on the pillars that pass the light on, and they show every mistake.'],
    steps: [{ at: 'egil', s: 'Bring Egil Moss in Dun Orrin a cut stone that gives off light of its own, judged 80 or better: a lanternstone from the Flooded Dark, or a hackmanite from the Salt Rooms.', opt: 'Give him a stone for the archive', need: 'You need a cut lanternstone or hackmanite that was judged 80 or better', take: ['stone', s => GLOWS.includes(s.gem) && (s.quality || 0) >= .8], pay: 0, mark: x => { dc().gl = x.gem; }, back: ['Put your hand over it. Look, it goes on shining between your fingers.', 'I read about these when I was a boy, out here on the steps, by candlelight. I never thought that I would hold one.', 'Will you come in with me? I’d rather not do this alone.'],
      then: () => { dc().ar = 1; sfx('quest'); G.save(); G.toRoom('dunbook').then(() => { if (G.mode === 'indoors') H.tell('egil', ['Look at that. The mirrors still work.', 'It’s all here. Three hundred years, and it’s all still here. I don’t even know where to begin.', 'Please, look at anything you like. The two large books at the far end might interest you. One is about cutting stones, and the other one is about wire. And when you’ve got a moment, I’d like to ask you something about the tablet on the wall.']); }); } }], warm: {}, rep: { renown: 8 } },
  six: { who: 'egil', t: 'Six tablets', ok: () => !!st().ar, opt: 'Ask about the tablet on the wall', ask: ['I’ve looked at it every day since you brought the light. It’s about a metal that was called orrin, like the city. It says that it never came out of any mine. Our people made it, out of four others.', 'How they did it is written on six tablets like this one. There’s one in every part of the city, and each of them only says a little. They were afraid that somebody might find out by accident, I think. They don’t say why.', 'I’ve written the old letters down for you on a card, so that you can read them for yourself. Would you look for the other five? Each of them has a sign at the top: the arch, the bridge, the hammer, the waves and the crown.'],
    steps: [{ at: 'dun', s: () => { const L = TABLETS.map((_, i) => i).filter(i => !st().tb?.[i]); return `Read the six tablets in Dun Orrin. Still missing: the one${L.length > 1 ? 's' : ''} ${L.map(i => PLACE[i]).join(', ').replace(/, ([^,]*)$/, ' and $1')}.${listed()}`; }, opt: '', back: [''] },
      { at: 'egil', s: 'Make a bar of orrin in the great furnace of Dun Orrin, 150 grams or more, and show it to Egil Moss. Seven parts of gold, five of bellmetal, four of lanternsilver and four of ashsteel make twenty. You get the bar back.', opt: 'Show him the bar', need: 'You need a bar of orrin, 150 grams or more. It can only be melted in the great furnace', show: ['bar', b => isOrrin(b) && b.mass >= 149.5], back: ['Is that it? May I?', 'It’s warm. And there’s light in it, do you see? It goes round. Very slowly, like the rings over there.', 'I found something else, while you were away. The last page of the smiths’ book. They only ever made one thing out of it, and it was the best thing that this city ever made. They gave it to the mountain. That was the price for hiding us.', 'It doesn’t say what the mountain did with it. I’d like to know. And at the same time I wouldn’t.'], then: () => { dc().or = 1; } }], warm: {}, rep: { renown: 12 }, },
});

// ---------- what he says ----------
Object.assign(TALK2, {
  egil() {
    const back = TALK2.egil, d = st(), why = () => { dc().why = 1; say('egil', 'It’s what the bronze mountain is about. When the city was in danger, my people asked the mountain to hide them. I can’t tell you how one asks a mountain, the page is missing. But it did what they asked for.', [{ t: 'Go on', fn: () => say('egil', 'Ever since then it turns the passages round, whenever there’s nobody in them with a lamp. That way nothing can learn the way down to us. The ones higher up, the ones lower down, all of them. We’re the only part that never moves, because we are what it’s hiding.', [{ t: 'Ask what it’s hiding you from', fn: () => say('egil', 'Something that lives at the very bottom. The books don’t have a name for it. They only say that it eats what people have made, and that it found its way up here once. I used to think that it was a story for children.', [{ t: 'Back', fn: back }]) }]) }]); };
    if (!d.ar) return H.root('egil', 'It’s strange to stand out here. I’ve been inside the hall for most of my life, and I always thought that the city was much smaller.', [topic('egil', 'Ask what he does all day', 'I know most of the lists by heart. Names, streets, who lived in which house. In the evening somebody asks for one, and I tell them about it. That’s how we’ve kept it all together.', back)]);
    H.root('egil', H.pickOf('Mind the ladder, it runs away if you lean on it. I found that out this morning.', 'I’ve started with the letter A. I might be busy for a while.', 'You can speak as loudly as you like. I’ve looked, and there’s no rule about that.'), [topicWhy(why), ...show(), notes(back), topic('egil', 'Ask about Yrsa', 'She’s the oldest of us, and we do what she says. She has buried almost everybody she ever knew, and she still asks every one of us each morning how we slept. She’ll come out when she’s ready. She wants to be sure first that the rest of us are all right.', back), topic('egil', 'Ask about Orrin the smith', 'There were several smiths with that name. The last one went up to warn your town about a flood, and never came home. I hear that you’ve named a church after him. I think that would have embarrassed him a great deal.', back)].filter(Boolean));
  },
});
const topicWhy = fn => ({ t: 'Ask why the passages keep moving', fn });
// The smelters wrote down what they had mixed. Once a day he finds something in it
const notes = back => { const open = Mixes.any() && Mixes.more(), wait = st().nt === S.day; return Mixes.any() ? { t: 'Ask for the smelters’ notes', note: !open ? 'There’s nothing new in them for you' : wait ? 'He’ll have found something new by tomorrow' : '', off: !open || wait, fn: () => { dc().nt = S.day; const id = Mixes.hint('Egil finds an old notebook, and reads you a line from it:'); G.save(); say('egil', id ? 'They wrote down everything that they poured, even what went wrong. This one was underlined twice, so I suppose that it went right.' : 'I’m afraid that there’s nothing in it that you don’t know already.', [{ t: 'Back', fn: back }]); } } : null; };

// ---------- what can be used in the archive ----------
export function use(id) {
  if (id.startsWith('tab:')) { tablet(+id.slice(4)); return true; } if (id === 'cuts') { cuts(); return true; } if (id === 'wires') { wires(); return true; } if (id === 'mount') { mount(); return true; } if (BOOKS[id]) { shelf(id); return true; } return false;
}
void bye; void barValue; void METALS; void fire;
