// What a spell is, what it costs, how it is found, and where mana comes from. Rules only, no pictures. Casting: cast.js. The round house and the notebook: magic.js.
// S.mg: { key: day you were given the key, fix: { well, roof, win, hearth, lab }, home, sp: { id: 1 }, q: { id: how good the sign is }, eq, mana, max, well, wellMax, res: { id: { flame, light, sand, sign, cast } }, drops }
// Part two (the upper floor): ap: { bath: day }, up: day it was mended, tab: day the enchanting table moved, ask: [questions that have come up], slots: [spells for a fight]
import { S, changed, GEMS } from './state.js';
import { sk } from './skills.js';
import { DESIGNS } from './designs.js';
import { GEMW, hooks as wearHooks } from './wear.js';
import { SP2, QU2, ORDER } from './spells2.js';
import { SP3, QU3, ORDER3, FIELD } from './spells3.js';
import { X4, QU4, ORDER4 } from './xdata.js';
import { SP5, QU5, ORDER5, FIELD5 } from './spells5.js';


import { sign } from './signs.js';
// ---- spells6.js
const $spells6 = (() => {
// The fourth circle: six spells, and the questions that lead to them. Only words and numbers. The rules are in spells.js.
// What the spells do is in cast6.js. The experiments outside the round house (FIELD6) are in craft_field5.js.
// Every spell of this circle works once a day, and twice for a mage of the fourth rank (left() in spells.js).


const SP6 = {
  sun: { n: 'Sun in a bottle', el: 'ember', cost: 45, cd: 2, k: 'F', big: 1, b: 'A small bottle flies to where you’re looking and stays in the air there. There’s a sun in it. It gets brighter and hotter for nine seconds, and then the bottle can’t hold it any longer.', w: 'In a fight, in a large room. Everything within seven metres of it burns. You don’t.' },
  noon: { n: 'Noon', el: 'dawn', cost: 35, cd: 2, k: 'F', big: 1, b: 'For ten seconds the light comes from everywhere at once, and nothing has a shadow any more. Whatever lives in the dark stands still and covers its eyes, and even the largest of them are slow, hit you less hard, and get burnt by the light.', w: 'In a fight, when you can’t see where they’re coming from. Nothing can hide from it, and everything feels your blows more.' },
  door: { n: 'Through the wall', el: 'root', cost: 50, cd: 2, k: 'M', big: 1, b: 'You walk through a wall as if it were a curtain. There are rooms in the mountain that have never had a door.', w: 'In the mine and in the old halls, at a place where the wall sounds hollow. You can hear it when you’re standing next to it.' },
  tidal: { n: 'Tidal wave', el: 'tide', cost: 35, cd: 2, k: 'F', big: 1, b: 'A wave as high as a door rises in front of you and runs through the room. It takes everything along that stands in its way, and then it comes back.', w: 'In a fight, down a long room or a street. They’re all wet afterwards.' },
  eclips: { n: 'Eclipse', el: 'moon', cost: 40, cd: 2, k: 'F', big: 1, b: 'A black disc moves in front of the light. For twelve seconds they can’t find you, they move as if they were asleep, and their blows are weaker. A part of what you take from them comes back to you as strength.', w: 'In a fight, when you’re hurt. The larger they are, the better.' },
  tstorm: { n: 'Thunderstorm', el: 'storm', cost: 45, cd: 2, k: 'F', big: 1, b: 'Clouds gather under the ceiling, and then it begins. Lightning strikes one of them after the other for twelve seconds. The last one is meant for the largest.', w: 'In a fight against many of them, and even better after they’ve got wet.' },
};

const P = (...L) => L;
const QU6 = {
  sun: { q: 'How much sun fits into one drop?', el: 'ember', ex: P('lens', 'flame', 'still'), salts: ['yellow', 'red', 'white', 'violet'], goal: [5, 4, 2, 0], sc: [.94, .86, .72], sign: sign(['flower', 5, 45, 1, 'curl']),
    from: 'There was a smell of burning in the round house this morning. A water bottle was standing on the windowsill in the sun, and next to it there was a small black hole in the wood.',
    page: P('“I’ve set the curtain on fire again, and this time I wasn’t even in the room! It was the glass bowl. It had collected the sun all morning, and it put everything into one place that’s no bigger than a lentil.”', '“You can do the same with a reading glass. The old gentleman at the observatory lights his pipe with it. He says that you’ve got to have a very steady hand, and that the clouds always come when you’ve nearly finished.”', '“If I catch it at the moment when it’s smallest, there must be a way to keep it. I’ll mix the colour that it has in there. And then I need something to put it into, and it mustn’t boil. I think I’ll buy a new curtain afterwards, and not before.”'),
    got: { lens: 'Figure: the whole sun, round and complete, on a spot as small as a lentil.', flame: 'Element: Ember. Yellow and red, and so much of both that it looks white in the middle.', still: 'Figure: a clear drop, nearly too hot to hold. It shines when you put it down in the dark.' },
    first: P('The bottle stops in the air over the well and turns round slowly. First it’s as bright as a candle, and then you have to look away. All the plants in the room turn their leaves towards it.', 'You manage to open the shutters just in time. A gentleman down on the road looks at his watch, looks at the sky, and starts walking faster.') },
  noon: { q: 'Where do the shadows go at noon?', el: 'dawn', ex: P('dial', 'light', 'scales'), want: [1, 1, 1], stone: [.92, .92, .92], sign: sign(['comb', 2, 0, 0, 'back']),
    from: 'You crossed the palace garden at noon, and for a moment you couldn’t find your shadow. You were standing on it.',
    page: P('“It’s shortest at noon, but it never goes away completely. I’ve watched it for a whole week. There’s always a bit left on the north side, like a crust that nobody wants.”', '“Then I had an idea. A shadow is only a place where the light can’t get to from where it is. So the light has to come from somewhere else as well! I’ve borrowed all the mirrors in the house, and one from the hairdresser.”', '“If I put them up in the right places, the stone on the lawn forgets that it’s got a back. I’ll do the same with the three colours on the table afterwards. And the scales, because in the end it has to be equally much on every side.”'),
    got: { dial: 'Figure: a stone without a shadow. It looks as if it were floating a little.', light: 'Element: Dawn. All three colours, equally strong, from all three sides.', scales: 'Figure: two stones that go round each other in a perfect circle, and neither of them leads.' },
    first: P('Everything in the room looks as if somebody had drawn it: the desk, the well, your own hands. There’s nothing under the table except the floor. A mouse stands in the middle of it and doesn’t know what to do.', 'It lasts for ten seconds. Then all the shadows come back, a little out of breath, and yours is the last one.') },
  door: { q: 'Who needs a door?', el: 'root', ex: P('knock', 'bath', 'sand'), form: 'cube', bc: [.50, .42, .90], fig: [2, 3, 1], sign: sign(['square', 3, 45, 1, 'back']),
    from: 'You leaned against the wall in the mine yesterday to tie your shoe. It felt cold, as it should. And then, just for a moment, you felt a draught on your back.',
    page: P('“A house has rooms, and every room has a door. That’s what I thought. But I’ve measured the round house from the outside and from the inside, and there’s a piece missing, about as big as a wardrobe.”', '“You can hear it. A wall that has something behind it answers in a deeper voice. I’ve knocked on every wall in the street, and two people have opened their windows and asked me who’s there.”', '“Bram says that the mountain is full of rooms like that. The water made them, or the fire did, and nobody has ever been in there. Stone is mostly gaps, if you look at it closely enough. I only have to find out how to go through them all at the same time.”'),
    got: { knock: 'Element: Root. The wall isn’t a wall all the way. There’s a place in it that’s waiting for somebody to come in.', bath: 'Figure: a cube. You can look right into it, and there’s nothing in there but room.', sand: 'Figure: a pattern with a square in the middle where no sand wants to lie.' },
    first: P('You walk up to the wall between the bookcase and the window, and you don’t stop. It’s like walking through very cold flour. On the other side there’s a room as big as a wardrobe, with a shelf in it, and on the shelf there’s a blue bowl.', 'It’s been broken once, and somebody has mended it with great care. You leave it where it is, and go back the way you came.') },
  tidal: { q: 'Which wave is the biggest one?', el: 'tide', ex: P('ninth', 'still', 'sand'), sc: [.24, .56, .92], fig: [3, 5, -1], sign: sign(['wave', 3, 0, 1, 'line']),
    from: 'You sat down on the edge of the quay, and the waves were quite small. Your feet were dry for ten minutes. Then one came that was twice as high as all the others, and now your boots are standing next to the stove.',
    page: P('“Every fisherman tells you that it’s the ninth. I’ve counted, and it isn’t true. Sometimes it’s the fifth, and once it was the fourteenth. But there’s always one, and it takes the others along!”', '“They run at different speeds, that’s what it is. When a quick one catches up with a slow one, they’re one wave for a moment, and it’s as high as both of them together. If you gave them a push at exactly the right time, you could make one yourself.”', '“I’ve tried it in the bath. I had to dry the ceiling. I’ll go down to the harbour next time, with a board. And I’d like to see how far apart the crests are, on the plate.”'),
    got: { ninth: 'Figure: small waves that set out one after the other, and all arrive at the same time.', still: 'Element: Tide. It comes over in one rush, after a very long wait.', sand: 'Figure: long ridges, one behind the other, and the last one is the highest.' },
    first: P('The water in the well goes down by a hand’s width. That should have warned you. Then it comes up over the edge like a blue wall, walks once through the whole room, turns round at the door, and goes home.', 'The floor hasn’t been this clean for forty years. Your slippers are lying on top of the bookcase.') },
  eclips: { q: 'What do the birds do when it gets dark at noon?', el: 'moon', ex: P('mirror', 'stars', 'light'), want: [0, 0, 1], sign: sign(['eight', 1, 45, 1, 'back']),
    from: 'A cloud passed over the sun while you were in the garden. The bees stopped, and so did the blackbird, and you noticed that you’d stopped as well.',
    page: P('“I’ve seen a real one! I was nine years old. It got cold, the cows lay down, and all the birds went quiet in the middle of a song. My grandmother held my hand very tightly. And then it was over, and everybody laughed and talked much too loudly.”', '“I’ve thought about it a lot. Nobody was in danger. The moon had only walked past. But for four minutes nobody in the whole valley could have lifted a hand against anybody else.”', '“That’s what I’d like to have. A dark that’s in between, and that puts everything to sleep for a moment. I’ll need the window at night again, then the sky, and in the end only the blue light, without the others.”'),
    got: { mirror: 'Figure: a round, dark face that moves in front of yours until you can’t see yourself any more.', stars: 'Element: Moon. You can see stars that are always there in the daytime. They only need somebody to turn down the lamp.', light: 'Figure: blue, and nothing else. It’s the colour that’s left when the sun has gone behind something.' },
    first: P('A black disc comes out of the wall and moves in front of the window, very slowly and without any noise. The fire in the hearth gets small and blue. A moth that was flying round the lamp sits down on your sleeve and folds its wings.', 'You notice that you’re holding your breath. When it gets light again, you feel as if you’d slept for a whole night.') },
  tstorm: { q: 'Who starts a thunderstorm?', el: 'storm', ex: P('kite', 'wheel', 'stars'), sign: sign(['bolt', 4, 0, 0, 'curl']),
    from: 'You counted the seconds between the lightning and the thunder last night. Ten, then seven, then four. After that you stopped counting and put your head under the pillow.',
    page: P('“There’s no wind before a thunderstorm, and that’s the strange thing about it. The air stands still, and your hair feels as if somebody were stroking it. It hasn’t rained yet, and there’s nothing to see. But everything has been decided already.”', '“So it’s not the lightning that starts it. The lightning is what happens in the end, when the sky up there has held something back for too long. I know people like that.”', '“I want to feel the moment before. I’ll let the kite go right up into the clouds this time. Then I’ll wind the wheel for as long as I dare, and I’ll look where the stars are standing when it breaks. And I’m going to take my hairpins out first.”'),
    got: { kite: 'Element: Storm. The string hums, and it’s quiet everywhere else. It’s waiting for you.', wheel: 'Figure: a dozen sparks that hold each other back, until one of them lets go.', stars: 'Figure: one star after the other goes out. Something large is moving in front of them.' },
    first: P('Clouds come out of the chimney, against all the rules, and fill the dome. It begins to hum. You’ve still got enough time to think that you should have done this outside.', 'There’s lightning in eleven places. It strikes the weathercock from below. When it’s over, a few drops of rain fall on the desk, exactly on the page where you wanted to write it all down.') },
};
for (const k in QU6) QU6[k].lv = 3;
// From the third rank on, one after the other: the order in which the questions come up
const ORDER6B = ['tidal', 'noon', 'door', 'tstorm', 'sun', 'eclips'];
const FIELD6 = {
  lens: { n: 'The burning glass', go: 'At the balustrade by the palace, where you can look out over the whole city, between ten in the morning and four in the afternoon' },
  dial: { n: 'The stone without a shadow', go: 'In the palace garden, next to the sundial that’s made of brass rings, between eleven in the morning and three in the afternoon' },
  knock: { n: 'The hollow wall', go: 'At the old stone wall in the churchyard, across from the chapel, between six in the morning and nine in the evening' },
  ninth: { n: 'The ninth wave', go: 'On the quay, where the small fishing boats are tied up, at any time' },
};
return { SP6, QU6, ORDER6B, FIELD6 };
})();
const { SP6, QU6, ORDER6B, FIELD6 } = $spells6;

export const EL = { ember: { n: 'Ember', c: [1, .42, .10] }, dawn: { n: 'Dawn', c: [1, .90, .62] }, root: { n: 'Root', c: [.36, .92, .24] }, tide: { n: 'Tide', c: [.18, .62, 1] }, moon: { n: 'Moon', c: [.58, .46, 1] }, storm: { n: 'Storm', c: [.30, .94, .96] } };
export const SP = {
  kindle: { n: 'Kindle', el: 'ember', k: 'M', cost: 3, cd: .5, b: 'Lights lamps, candles and fires from a distance. Look at one of them and cast it.', w: 'In the mine and in the round house. It also lights your own lamp again when something has put it out, and gets the furnace hot at once.' },
  glimmer: { n: 'Glimmer', el: 'dawn', k: 'M', cost: 8, cd: .6, b: 'A small light that floats beside you for four minutes. Cast it again, and it flies ahead to where you are looking.', w: 'In the mine, in the halls below it and in the forest.' },
  bolt: { n: 'Ember bolt', el: 'ember', k: 'F', cost: 9, cd: .75, b: 'A ball of embers that flies to where you are looking. Whatever it hits goes on burning for a few seconds.', w: 'In a fight. It is as strong as a good blow with your weapon, and it reaches much further. If it brings something down, you get five mana back.' },
  ...SP2, ...SP3, ...SP5, ...SP6, ...Object.fromEntries(ORDER4.map(k => [k, { n: X4[k].n, el: X4[k].e, k: 'X', cost: 0, cd: 0, b: X4[k].d, w: 'For the fourth circle of the enchanting table.' }])), // X: not a spell but an enchantment that was found in the same way
};
export const hooks = { xp: () => 0, xlearn: () => { } }, isX = k => SP[k]?.k === 'X'; // xench.js and enchant.js fill these in
// The places for a fight, the mine and the forest: four, more with skills. All other spells are cast where they belong.
export const field = k => !!SP[k] && 'FM'.includes(SP[k].k), places = () => 4 + (perk.places?.() || 0), perk = { places: () => sk('mfifth') + sk('msixth') };
export function slots() { const m = S.mg; if (!m) return []; if (!m.slots) m.slots = list().filter(field).slice(0, places()); return m.slots = m.slots.filter(knows).slice(0, places()); }
export function place(k, on = true) { const L = slots(), i = L.indexOf(k); if (!on) { if (i >= 0 && L.length > 1) { L.splice(i, 1); if (S.mg.eq === k) S.mg.eq = L[0]; } } else if (i < 0 && field(k)) { if (L.length >= places()) return false; L.push(k); } changed('spell'); return true; }
// the one that V casts out in the world
export const inHand = () => { const m = S.mg, L = slots(); return L.includes(m.eq) ? m.eq : L[0] || 'kindle'; };
export const mg = () => S.mg, begun = () => !!S.mg?.key, knows = k => !!S.mg?.sp?.[k], list = () => Object.keys(SP).filter(k => knows(k) && !isX(k)), power = k => (.8 + .35 * (S.mg?.q?.[k] ?? .7)) * (1 + wandFor(k)) * (1 + sk('w:spell'));
// The wand that you carry where a shield would go: every spell takes less mana, and the spells of its stones' elements are stronger
export const wandOf = it => { const w = it && DESIGNS[it.design]?.wand; if (!w) return null; const q = Math.min(1, .3 + .8 * (it.q || .5)), E = {}; for (const g of it.gems || []) { const e = GEMW[g.gem]?.[1]; if (e) E[e] = Math.min(w[1] * q, (E[e] || 0) + w[1] * q * (.5 + .5 * (g.quality || .6)) / Math.max(1, it.gems.length)); } return { save: w[0] * q, E }; };
export const wand = () => wandOf(S.worn?.shield?.it);
const wandFor = k => wand()?.E[SP[k].el] || 0;
wearHooks.wand = it => { const w = wandOf(it); return w ? [['Every spell takes', `${Math.round(w.save * 100)}% less mana`], ...Object.entries(w.E).map(([e, v]) => [`Spells of ${EL[e].n.toLowerCase()} are`, `${Math.round(v * 100)}% stronger`])] : []; };
export function begin() { S.mg ||= { key: S.day, fix: {}, sp: { kindle: 1 }, q: { kindle: .8 }, eq: 'kindle', mana: 60, max: 60, well: 0, wellMax: 500, res: {} }; changed('own'); return S.mg; }
// What a spell costs you: some skills make it cheaper
const SCHOOL = { mfire: ['ember', 'storm'], mice: ['tide', 'root'], mlight: ['dawn', 'moon'] };
export const gift = { ok: () => false, use() { }, hit: 0 }; // the Carriers' Seal: the first spell in every place costs nothing (cast.js)
export const price = k => { const s = SP[k]; gift.hit = 0; if (k === 'glimmer' && hooks.xp('xlamp')) return 0; if (gift.ok()) { gift.hit = 1; return 0; } if (hooks.ball?.ok(k)) { gift.hit = 2; return 0; } /* a glass ball with this spell in it (glasslinks.js) */ let c = s.cost; for (const q in SCHOOL) if (sk(q) && SCHOOL[q].includes(s.el)) c *= .75; if (sk('mpurse') && 'CPH'.includes(s.k)) c *= .5; c *= 1 - (wand()?.save || 0); if (gift.low?.()) c *= .5; return Math.max(1, Math.round(c)); };
export const drain = (k, e) => e === 'sign' && sk('mschol') && knows(k) ? 0 : Math.round(QU[k].cost[e] * (1 - .12 * sk('mtry'))); // what an experiment takes out of the well
export const spend = n => { const m = S.mg; if (!m || m.mana < n) return false; if (!n && gift.hit) { const h = gift.hit; gift.hit = 0; h === 2 ? hooks.ball.use() : gift.use(); } m.mana = Math.max(0, m.mana - n); return true; };
export const gainMana = n => { const m = S.mg; if (m) m.mana = Math.min(m.max, m.mana + n); };
// ---------- the well ----------
// What a stone turns into: heavy, clear and rare ones give more, but small ones are worth it too. That is what they are for.
export const stoneMana = s => Math.max(1, Math.round((1 + .1 * sk('mstone')) * s.ct * (1.2 + .55 * Math.pow(GEMS[s.gem]?.price || 5, .38)) * (.6 + .4 * (s.clarity ?? .7)) * (s.cut ? .7 + .5 * (s.quality ?? .6) : 1)));
export const wellRoom = () => Math.max(0, Math.round(S.mg.wellMax - S.mg.well)), pour = n => { S.mg.well = Math.min(S.mg.wellMax, S.mg.well + n); };
export function drink() { const m = S.mg, n = Math.min(m.max - m.mana, m.well); m.mana += n; m.well -= n; changed('own'); return n; }

// ---------- the questions, and how they are answered ----------
// ex: the experiments. Each one costs mana from the well. sign: the line that you draw, from -1 to 1. page: what the notebook says about it
export const QU = {
  glimmer: {
    q: 'Can there be light without a flame?', el: 'dawn', ex: ['light', 'sand'], cost: { light: 25, sand: 20, sign: 15 },
    page: ['“The candles are finished, and the chandler is closed until Thursday, so I’m sitting in the dark again. I can light anything that has a wick. But what do I do if I only want the light, and not the fire?”', '“I took the light of a lamp apart on the table with the mirrors. There are three colours in it. When all three of them met again in the crystal, it went on shining for a moment, although I had already put out the lamp!”', '“It’s only a moment, though. It needs something to hold on to. I’ll ask the sand tomorrow.”'],
    got: { light: 'Element: Dawn. The three colours have to come together again in one place.', sand: 'Figure: a net. It holds the light together.' },
    fig: [4, 0, 1], sign: [[-.92, -.12], [-.62, .42], [-.08, .78], [.50, .60], [.72, .06], [.42, -.46], [-.12, -.56], [-.44, -.20], [-.30, .22], [.08, .30], [.28, .02], [.04, -.16]],
    first: ['It leaves your hand like a soap bubble, and stays in the air next to your shoulder. It gives as much light as a good lantern, and it isn’t even warm.', 'Then it goes for a walk. It looks into the fireplace, flies once round the well, and comes back to you. You didn’t tell it to do that.'],
  },
  bolt: {
    q: 'Which way does the flame take?', el: 'ember', ex: ['flame', 'sand'], cost: { flame: 25, sand: 20, sign: 15 },
    page: ['“When I look at a candle, it lights up. So the flame gets from me to the candle, but I’ve never seen it on the way. It must be somewhere in between!”', '“I’ve been at the burner all day. When the flame on the spoon has exactly the same colour as the one that jumps, the one that jumps gets slower. I could really see it. It’s as big as a cherry.”', '“I’ve also burned a hole in the curtain. From now on I’ll point it at the fireplace.”'],
    got: { flame: 'Element: Ember. A lot of red salt, some yellow, and only a pinch of white.', sand: 'Figure: a star with eight points. It gives the flame a direction.' },
    salts: ['red', 'yellow', 'blue', 'white'], goal: [5, 3, 0, 1], fig: [1, 5, -1], sign: [[-.86, -.72], [-.52, -.20], [-.66, .30], [-.26, .80], [.02, .30], [-.10, -.18], [.18, -.52], [.50, -.20], [.34, .24], [.58, .52], [.94, .78]],
    first: ['For a moment you hold something in your hand that looks like a glowing cherry. Then it’s on its way, with a sound like a match, and it goes into the fireplace.', 'The flames shoot up into the chimney with a roar, and all the jars on the shelves rattle. There’s a brown spot on your sleeve now. You’d better hold your arm out straight the next time.'],
  },
};
// The questions of the upper floor cost a little more. Each of them comes up on a morning (upstairs.js), and then it is in S.mg.ask
const COST2 = { flame: 25, light: 25, sand: 20, bath: 40, still: 40, stars: 35, wheel: 40, scales: 40, sign: 25 };
for (const k of ORDER) QU[k] = { ...QU2[k], up: 1, cost: Object.fromEntries([...QU2[k].ex, 'sign'].map(e => [e, COST2[e]])) };
// and those of the second circle even more, but nothing for what you do outside the round house
const COST3 = { flame: 40, light: 40, sand: 35, bath: 60, still: 60, stars: 55, wheel: 60, scales: 60, sign: 40 };
for (const k of ORDER3) QU[k] = { ...QU3[k], up: 2, cost: Object.fromEntries([...QU3[k].ex, 'sign'].map(e => [e, COST3[e] || 0])) };
// and the ones for the fourth circle of the table, which are not spells
const COST4 = { flame: 55, light: 55, sand: 50, bath: 80, still: 80, stars: 75, wheel: 80, scales: 80, sign: 60 };
const COST5 = { flame: 80, light: 80, sand: 75, bath: 120, still: 120, stars: 110, wheel: 120, scales: 120, sign: 90 };
for (const k of ORDER4) QU[k] = { ...QU4[k], up: 3, cost: Object.fromEntries([...QU4[k].ex, 'sign'].map(e => [e, (QU4[k].late ? COST5 : COST4)[e]])) };
// and the third circle, from the second rank on. That is what the bigger wells are for
for (const k of ORDER5) QU[k] = { ...QU5[k], up: 4, cost: Object.fromEntries([...QU5[k].ex, 'sign'].map(e => [e, COST5[e] || 0])) };
// and the fourth circle, from the third rank on. A well of full depth holds enough for two or three of these questions
const COST6 = { flame: 160, light: 160, sand: 150, bath: 240, still: 240, stars: 220, wheel: 240, scales: 240, sign: 200 };
for (const k of ORDER6B) QU[k] = { ...QU6[k], up: 5, cost: Object.fromEntries([...QU6[k].ex, 'sign'].map(e => [e, COST6[e] || 0])) };
Object.assign(FIELD, FIELD5, FIELD6);
export { ORDER, ORDER3, ORDER4, ORDER5, ORDER6B, FIELD };
// The spells of the fourth circle work once a day, and twice for a mage of the fourth rank. S.mg.o4: { d: day, k: { id: how often } }
export const daily = k => !!SP[k]?.big, left = k => daily(k) ? Math.max(0, ((S.mg?.rank || 0) > 3 ? 2 : 1) - (S.mg?.o4?.d === S.day ? S.mg.o4.k[k] || 0 : 0)) : 99;
export function used(k) { if (!daily(k)) return; const m = S.mg; if (m.o4?.d !== S.day) m.o4 = { d: S.day, k: {} }; m.o4.k[k] = (m.o4.k[k] || 0) + 1; }
export const AP = { flame: 'Flame bench', light: 'Light table', sand: 'Sand plate', bath: 'Crystal bath', still: 'Still', stars: 'Star frame', wheel: 'Spark wheel', scales: 'Floating scales', sign: 'Writing the sign', ...Object.fromEntries(Object.keys(FIELD).map(k => [k, FIELD[k].n])) };
export const asked = k => !QU[k].up || !!S.mg?.ask?.includes(k);
export const res = k => S.mg.res[k] ||= {}, open = () => Object.keys(QU).filter(k => !knows(k) && asked(k)), answered = k => QU[k].ex.every(e => res(k)[e]), written = k => !!res(k).sign;
export const strength = k => { const r = res(k), L = QU[k].ex.map(e => r[e] || .6); return Math.min(1, .7 * (r.sign || .6) + .3 * L.reduce((a, b) => a + b, 0) / L.length); };
export function learn(k) { const m = S.mg; m.sp[k] = 1; m.q[k] = Math.round(strength(k) * 100) / 100; if (isX(k)) { hooks.xlearn(k); changed('own'); return; } m.eq = k; if (field(k)) place(k); changed('own'); }
