// Who you are: your name, your looks, where you grew up, what you are good at, and the small thing that you brought with you.
// The save is S.me = { n: name, p: 'he' | 'she' | 'they', look: a spec for figure.js, up, gifts: [], flaw, keep, sk: [skills you knew already], pt: points those skills cost, d: day }
// The screen for it is create.js. A game from before there was a character has no S.me until the player makes one.
import { S, changed, lvOf } from './state.js';
import { SKILL, sk } from './skills.js';
import { hooks, STAT } from './wear.js';
import { fk } from './folk.js';
import { SKIN } from './figure.js';

export const FIRST = { f: 0, h: 1, w: 1, belly: 0, mus: .3, age: .28, skin: 1, hair: 0x2a1c12, hs: 'short', eye: 0x4a3018, out: 'waist', c1: 0x5a4a38, c2: 0x3a3028, c3: 0xd8d0bc, neck: 'kerchief', neckC: 0x8a3a2a, fx: {}, me: 1 };
export const made = () => !!S?.me?.look, look = () => S?.me?.look || FIRST, name = () => S?.me?.n || '', full = () => [S?.me?.n, S?.me?.s].filter(Boolean).join(' ');
const PRO = { he: ['he', 'him', 'his', 'his'], she: ['she', 'her', 'her', 'hers'], they: ['they', 'them', 'their', 'theirs'] };
export const pro = (i = 0) => (PRO[S?.me?.p] || PRO.they)[i];

// ---------- where you grew up ----------
// sk: a skill of a second craft that you begin with. who: somebody in town who has known you since then
export const UPS = {
  mine: { n: 'Among miners', d: 'Three rooms at the pit head, and coal dust in the bread. You learned to walk by lamplight.', sk: 'seam', who: 'bram', w: 'Bram Tolliver worked with your father, and once carried you home on his shoulders.' },
  harbour: { n: 'At the harbour', d: 'You slept to the sound of ropes and gulls, and you knew every fish by its price.', sk: 'kbuy', who: 'kester', w: 'Kester Doyle taught you to tie a knot that holds.' },
  farm: { n: 'On a farm', d: 'Up before the hens, in bed before the lamp ran dry. You still look at the sky first thing every morning.', sk: 'fgrow', who: 'posy', w: 'Posy Larkin is from the next farm along. You stole apples together.' },
  orrin: { n: 'At St Orrin\u2019s', d: 'Somebody left you on the steps in a bread basket. Eleven beds in one room, and somebody always awake.', sk: 'gift', who: 'agathe', w: 'Sister Agathe picked your name, and still wants to know whether you are eating enough.' },
  players: { n: 'With travelling players', d: 'A cart, a painted sky, and a different town every week. You could bow before you could read.', sk: 'word', who: 'ottoline', w: 'Ottoline Vane let you hold the curtain rope when you were six.' },
  abroad: { n: 'In Sarn', d: 'A big, loud city over the sea, where everybody bargains, even about the weather.', sk: 'home', who: 'soraya', w: 'Captain Venn brought you across. You were sick the whole way, and she has never forgotten it.' },
  books: { n: 'In a house full of books', d: 'There were books on the stairs and under the beds, and nobody noticed when you read all night.', sk: 'bnose', who: 'barnaby', w: 'Barnaby Quill used to lend you more books than the rules allow.' },
  forest: { n: 'In the forest', d: 'A hut, a stove, and the nearest neighbour an hour away. You know what is moving by the way the birds go quiet.', sk: 'leafy', who: 'gerda', w: 'Gerda Holt found you asleep in a hollow tree once, and walked you home without a word.' },
};
// ---------- gifts ----------
// g: [bonus, strength] as in wear.js, where all bonuses together have a ceiling
export const GIFTS = {
  steady: { n: 'Steady hands', d: 'Fine work forgives you more.', g: [['steady', 2.4], ['touch', 1.2]] },
  quick: { n: 'Quick fingers', d: 'Everything at the bench goes a little faster.', g: [['swift', 2.2], ['haste', 1]] },
  eye: { n: 'A sharp eye', d: 'You see the angle before you set the stone.', g: [['wheel', 2.2], ['clear', 1]] },
  fire: { n: 'Used to the heat', d: 'You were never afraid of a furnace.', g: [['heat', 2], ['pour', 2]] },
  thrift: { n: 'Nothing wasted', d: 'You sweep up after yourself, and then you use the sweepings.', g: [['keep', 1.8], ['melee', 1.4]] },
  lungs: { n: 'Strong lungs', d: 'You can hold a breath for longer than most people can listen to you do it.', g: [['breath', 2.2], ['glow', 1.4]] },
  back: { n: 'A strong back', d: 'You carry more, and complain less.', g: [['bag', 2.2], ['mighty', 1.2]] },
  legs: { n: 'Long legs', d: 'Other people have to run to keep up with you.', g: [['foot', 2.2], ['trip', 1.2]] },
  luck: { n: 'Born lucky', d: 'You find coins in the street. Everybody finds it annoying.', g: [['luck', 2], ['coin', 1.6]] },
  cool: { n: 'A cool head', d: 'When something goes wrong, you get quieter.', g: [['calm', 2.2], ['nerve', 1.4]] },
  tough: { n: 'Thick skin', d: 'You have been kicked by a horse. The horse was surprised.', g: [['guard', 2], ['life', 1.8]] },
  nose: { n: 'A good nose', d: 'You can tell what is missing from a dish, or a brew, by the smell.', g: [['taste', 2], ['yeast', 2]] },
  stomach: { n: 'A strong stomach', d: 'Meals do you more good, and so do potions.', g: [['feast', 2], ['potent', 1.6]] },
  thumb: { n: 'Green fingers', d: 'You put a stick in the ground, and it grew leaves.', g: [['green', 2.2], ['rain', 1.6]] },
  beasts: { n: 'Animals like you', d: 'Dogs follow you home. So did a goose, once.', g: [['herd', 2.2], ['pals', 1.4]] },
  host: { n: 'A born host', d: 'You notice an empty glass from the other side of the room.', g: [['guest', 2.2], ['tray', 1.4]] },
  honest: { n: 'An honest face', d: 'People pay what you ask, because you look like somebody who asks what is right.', g: [['price', 1.8], ['order', 1.4]] },
  tongue: { n: 'A silver tongue', d: 'You could sell umbrellas in a drought.', g: [['charm', 2], ['tip', 1.4]] },
  haggler: { n: 'A cool bidder', d: 'You never look at the thing that you really want.', g: [['bid', 2], ['sale', 1.6]] },
  warm: { n: 'A good listener', d: 'People tell you things on staircases.', g: [['gift', 2.2], ['fame', 1.4]] },
  early: { n: 'An early riser', d: 'You like the hour when only the baker is awake.', g: [['wake', 2], ['morn', 1.8]] },
  owl: { n: 'A night owl', d: 'Your best ideas come when the lamps are lit.', g: [['night', 2], ['late', 1.8]] },
  memory: { n: 'A good memory', d: 'You only have to be shown something once.', g: [['learn', 2], ['pages', 1.4]] },
  knew: { n: 'You knew that already', d: 'You begin with one beginner\u2019s skill of your choice.', g: [], pick: 1 },
};
// ---------- a flaw, which gives you a third gift ----------
// g: hundredths that are taken away. start: only for somebody who is just beginning
export const FLAWS = {
  debt: { n: 'Bad with money', d: 'You owe more than you admit.', e: 'Your debt is half as high again at the start.', start: 1 },
  sweet: { n: 'A sweet tooth', d: 'Every morning you spend a little at the baker\u2019s. You never remember doing it.', e: 'Costs about 1 crown in 500 every morning, and never more than 400.' },
  grump: { n: 'No use before breakfast', d: 'Your hands are not awake until ten in the morning.', e: 'Until ten, your work is 5% slower and mistakes count 5% more.', g: [['steady', 5], ['swift', 5]], when: () => S.hour % 24 < 10 },
  soft: { n: 'A soft heart', d: 'You let things go for less than they are worth when somebody has a sad story, and somebody always has.', e: 'Customers pay 2% less.', g: [['price', 2]] },
  back: { n: 'A bad back', d: 'You feel every kilo.', e: 'Your bag holds 7% less, and you walk 2% slower.', g: [['bag', 7], ['foot', 2]] },
  dark: { n: 'Afraid of the dark', d: 'You would never say so. You just walk faster.', e: 'In danger you have less time: 12% less with fuses, water and wind, and 8% less to strike back.', g: [['calm', 12], ['nerve', 8]] },
  shy: { n: 'Shy', d: 'You think of the right answer on the way home.', e: 'Customers begin with a 4% lower price, and presents count for 5% less.', g: [['charm', 4], ['gift', 5]] },
  late: { n: 'Never on time', d: 'You get up later than you meant to.', e: 'You wake up 14 minutes later, and your first customer of the day pays 6% less.', g: [['wake', 14], ['first', 6]] },
};
// ---------- something small that you brought with you ----------
export const KEEPS = {
  watch: { n: 'A stopped watch', d: 'It was your grandfather\u2019s. It stopped on a Tuesday, and nobody has been able to say why.', g: [['time', .8]] },
  spoon: { n: 'A wooden spoon', d: 'Worn down on one side, by somebody who was left-handed. You are not.', g: [['taste', .8]] },
  knife: { n: 'A pocket knife', d: 'The handle has been replaced twice and the blade once. It is still the same knife.', g: [['edge', .8]] },
  buttons: { n: 'A tin of buttons', d: 'Two hundred and eleven of them, and no two the same. You counted them every winter.', g: [['match', .8]] },
  shell: { n: 'A grey shell', d: 'You can hear the sea in it. You can also hear it when you are not holding it to your ear.', g: [['ship', .8]] },
  seeds: { n: 'A paper bag of seeds', d: 'There is no name on it. Your mother said that you would know when to plant them.', g: [['green', .8]] },
  dog: { n: 'A tin dog', d: 'One of its legs is new. You remember who mended it, but not when.', g: [['pals', .8]] },
  letter: { n: 'A letter you never opened', d: 'It has your name on it, in handwriting that you know very well.', g: [['nerve', .8]] },
};

// ---------- what it does ----------
export const gives = () => { const m = S?.me; if (!m) return []; return [...(m.gifts || []).flatMap(k => GIFTS[k]?.g || []), ...(KEEPS[m.keep]?.g || [])]; };
hooks.flaw = b => { const f = FLAWS[S?.me?.flaw]; if (!f?.g || (f.when && !f.when())) return 0; const q = f.g.find(g => g[0] === b); return q ? -q[1] : 0; };
// In words, as if there was nothing else that did the same
export const words = L => (L || []).map(([b, x]) => { const s = STAT[b]; if (!s) return ''; const v = hooks.alone?.(b, x) ?? x * s.u; return s.t(Math.round(v * 10) / 10) + '.'; }).filter(Boolean);
// Beginner's skills that anybody may know: the first row of every craft that is not a secret
export const FIRSTS = () => Object.keys(SKILL).filter(id => SKILL[id].c === 0 && !SKILL[id].hid && !['magic', 'golem', 'ench', 'cellar', 'crew', 'delve'].includes(SKILL[id].b));
// Everything that only happens once: skills, somebody who knows you, a bigger debt. fresh: this is the beginning of a game
export function settle(m, fresh) {
  const was = S.me || {}; const L = [UPS[m.up]?.sk, m.gifts?.includes('knew') ? m.pick : null].filter(id => id && SKILL[id]), had = was.sk || [];
  if (!was.up) { let pt = was.pt || 0; const got = []; for (const id of L) { const q = SKILL[id]; pt += q.k; /* the skill costs its points as always, and you are given just as many */ if (sk(id) < q.m) { S.sk[id] = sk(id) + 1; got.push(id); } } m.sk = [...had, ...got]; m.pt = pt; const w = UPS[m.up]?.who; if (w && lvOf(w) < 1) { const f = fk(w); f.p = Math.max(f.p, 15); f.met = 1; } /* the bigger debt: owes9 in state.js */ void fresh; m.d = S.day; } else Object.assign(m, { sk: was.sk, pt: was.pt, d: was.d });
  S.me = m; changed('skill'); changed('me');
}
// Once a day. L: the lines that you read in the morning
export function morning(L) {
  if (S?.me?.flaw === 'sweet' && S.money > 20) { const n = Math.min(400, Math.max(1, Math.round(1 + S.money * .002))); S.money -= n; changed('money'); if (S.day % 6 === 1) L.push(`There are crumbs in your pocket, and ${n} ${n > 1 ? 'crowns are' : 'crown is'} missing. Dorcas Finch had honey cakes again.`); }
}
export const knows = who => !!S?.me?.up && UPS[S.me.up]?.who === who; // somebody who has known you since you were small
export const tone = () => look().tone ?? SKIN[look().skin ?? 1];
