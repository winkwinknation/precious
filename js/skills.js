// Levels, skill points and the skill tree: what every skill is called, what it needs and what it does. What they do is looked up with sk('name') all over the game; how it looks is in tree.js.
// Experience is paid for time spent at the work and not for money earned, so there is no best way to grind it, and trying new things pays most.
import { S, DESIGNS, changed, pay } from './state.js';

// ---------- the branches, in the order they stand round the wheel. Neighbours share a skill ----------
export const BRANCH = {
  mine: { n: 'Mining', s: 'More ore, and more and better gems', c: '#e0915a', i: 'pick' },
  roam: { n: 'Exploring', s: 'What is lying about down there', c: '#ecc25c', i: 'lamp' },
  beast: { n: 'Under the lid', s: 'For when the rocks have legs', c: '#d8705c', i: 'claw' },
  hall: { n: 'The old halls', s: 'Doors, keys and empty suits of armour', c: '#b79a6a', i: 'key' },
  arms: { n: 'Forging', s: 'Weapons, armour, and how you fight', c: '#a9bccb', i: 'sword' },
  cut: { n: 'Gem cutting', s: 'The wheel, the angle and the light', c: '#62c4e6', i: 'gem' },
  fire: { n: 'Metal', s: 'The furnace, the pour and the dust', c: '#f0714e', i: 'flame' },
  bench: { n: 'Goldsmithing', s: 'Your hands, at the bench', c: '#c79bf0', i: 'hammer' },
  gear: { n: 'Machines', s: 'Steam, cards, and a little oil', c: '#d3c79a', i: 'cog' },
  cellar: { n: 'The cellar', s: 'The hammer, the brass mill and the assembler', c: '#c79a86', i: 'anvil' },
  tick: { n: 'Clockwork', s: 'Clocks, brass, and the animals you build', c: '#d9b45a', i: 'watch' },
  sell: { n: 'Stall and shop', s: 'Customers, prices and Pip', c: '#63c2a6', i: 'shop' },
  crew: { n: 'Your staff', s: 'Finding good people, and keeping them', c: '#7fb7c9', i: 'who' },
  sale: { n: 'Auctions', s: 'Buying low, and being bid for', c: '#e8688a', i: 'gavel' },
  folk: { n: 'People', s: 'Renown, friends and orders', c: '#8fb4ff', i: 'heart' },
  green: { n: 'Gardening', s: 'What grows, and what comes of it', c: '#9ccf62', i: 'leaf' },
  wild: { n: 'The forest', s: 'The axe, the sledge, and what grows out there', c: '#4fae7c', i: 'tree' },
  wood: { n: 'Woodworking', s: 'Boards, joints, and a sharp chisel', c: '#c98b4d', i: 'saw' },
  ench: { n: 'Enchanting', s: 'Dust, smoke, and a steady note', c: '#e594e0', i: 'sigil' },
};
export const ORDER = Object.keys(BRANCH), GATE = [0, 3, 7, 12, 17, 22], LINK = 8; // points that a branch needs before each column opens, and what a shared skill needs from both sides
const one = ['', 'One', 'Two', 'Three'];
// A branch shows once you have begun with that kind of work, and stays for good once there are points in it.
const HAS = { fire: () => S.own.furnace, bench: () => S.own.bench, cut: () => S.own.lap, sell: () => S.own.stall || S.own.shop, sale: () => S.seen.sale || S.auc || S.cons?.length, green: () => S.gd?.own, ench: () => S.own.table, beast: () => S.nt?.lv > 0, hall: () => Object.keys(S.hl?.op || {}).length || S.hl?.runs, arms: () => S.own.smithy, gear: () => S.own.engine, cellar: () => S.own.cellar, tick: () => S.own.clocks, wild: () => S.fo?.hi, wood: () => S.own.wood, crew: () => S.crew?.on };
const noShed = () => !S.own.shed, noWood = () => !S.own.wood, noForest = () => !S.fo?.hi;
const noClock = () => !S.own.clocks; // for skills that are of no use before you have a place at the clock workshop
export const shown = () => ORDER.filter(b => !HAS[b] || HAS[b]() || spent(b) > 0);
export function opened() { const L = shown(), had = S.skd.br; if (!had) { S.skd.br = L; return []; } const n = L.filter(b => !had.includes(b)); if (n.length) S.skd.br = [...had, ...n]; return n; } // the branches that have come up since the last time

// b: branch. c, r: where it stands (column, row). m: how often it can be learned. k: points each time. p: any one of these comes first. d: what it does at rank r.
// act: something you set off yourself. or: you can only have one of the two. cap: the end of the branch. with: shared with the next branch. hid: not shown as long as this is so.
export const SKILL = {
  // ---------- mining ----------
  seam: { b: 'mine', c: 0, r: 0, m: 2, i: 'lens', n: 'Knows the rock', d: r => `Point at a seam of ore and you see what is in it${r > 1 ? ', from ten metres away' : ', when you are close enough to dig it'}.` },
  vein: { b: 'mine', c: 0, r: 1, m: 3, i: 'hill', n: 'Heavy seams', d: r => `Every lump of ore you dig is ${5 * r}% heavier.` },
  eye: { b: 'mine', c: 0, r: 2, m: 3, i: 'eye', n: 'A good eye', d: r => `${4 * r}% more gems in the rock.` },
  rhythm: { b: 'mine', c: 1, r: 0, m: 2, p: ['vein'], i: 'pulse', n: 'Steady rhythm', d: r => `Every swing in a row is a little quicker than the last, up to ${10 * r}%.` },
  glint: { b: 'mine', c: 1, r: 1, m: 2, p: ['vein'], i: 'spark', n: 'Glint', d: r => `Ore glitters in the dark when you come within ${6 * r} metres of it.` },
  wrist: { b: 'mine', c: 1, r: 3, m: 2, p: ['eye'], i: 'hand', n: 'Steady wrist', d: r => `When the chisel slips, it does ${20 * r}% less damage.` },
  wind: { b: 'mine', c: 2, r: 0, k: 2, act: 1, p: ['rhythm'], i: 'wind', n: 'Second wind', d: () => 'Ten seconds of digging at twice the speed. It is ready again after a minute and a half.', how: 'In the mine: G, or the Wind button.' },
  lump: { b: 'mine', c: 2, r: 1, m: 2, p: ['vein', 'glint'], i: 'nugget', n: 'Nuggets', d: r => `One lump of ore in ${r > 1 ? 15 : 30} turns out to be a nugget, four times as heavy.` },
  carat: { b: 'mine', c: 2, r: 2, m: 3, p: ['eye'], i: 'gem', n: 'The big ones', d: r => `Gems in the rock are ${3 * r}% heavier.` },
  thick: { b: 'mine', c: 3, r: 1, m: 2, p: ['lump'], i: 'layers', n: 'Follow it in', d: r => `Veins of ore run ${7 * r}% thicker.` },
  twins: { b: 'mine', c: 3, r: 2, m: 2, p: ['carat'], i: 'twins', n: 'Twins', d: r => `${6 * r} gems in a hundred have a smaller twin right behind them.` },
  clean: { b: 'mine', c: 3, r: 3, m: 2, p: ['wrist', 'carat'], i: 'drop', n: 'Clear water', d: r => `Gems in the rock are clearer, by ${3 * r} points in a hundred.` },
  quarry: { b: 'mine', c: 4, r: 1, k: 2, or: 'hunter', p: ['thick'], i: 'cart', n: 'Quarryman', d: () => 'Ore is 20% heavier, and you swing 10% quicker. There are 15% fewer gems.' },
  hunter: { b: 'mine', c: 4, r: 2, k: 2, or: 'quarry', p: ['twins'], i: 'target', n: 'Gem hunter', d: () => '15% more gems, and every one is 5% heavier. Ore is 20% lighter.' },
  rare: { b: 'mine', c: 4, r: 3, m: 2, p: ['clean', 'twins'], i: 'who', n: 'Never seen one of those', d: r => `The ${r > 1 ? 'rarest gems of every level turn up much' : 'rarer gems of every level turn up'} more often.` },
  king: { b: 'mine', c: 5, r: 2, k: 3, cap: 1, p: ['quarry', 'hunter', 'rare'], i: 'crown', n: 'The king stone', d: () => 'At the very bottom of every mine, in the last of the good rock, sits one gem twice as heavy as anything else down there.' },
  // ---------- exploring ----------
  legs: { b: 'roam', c: 0, r: 1, m: 3, i: 'boot', n: 'Long legs', d: r => `You walk ${3 * r}% faster, in the mines and in the city.` },
  pocket: { b: 'roam', c: 0, r: 2, m: 3, i: 'coin', n: 'Light fingers', d: r => `${8 * r}% more coins in everything you open.` },
  maps: { b: 'roam', c: 1, r: 0, m: 2, p: ['legs'], i: 'map', n: 'Good with maps', d: r => `Your map fills in ${r > 1 ? 'three times' : 'twice'} as far ahead of you.` },
  hinge: { b: 'roam', c: 1, r: 2, m: 2, p: ['pocket'], i: 'chest', n: 'A nose for hinges', d: r => `${one[r]} more ${r > 1 ? 'strongboxes' : 'strongbox'} in every mine.` },
  send: { b: 'roam', c: 2, r: 0, k: 2, act: 1, p: ['maps'], i: 'lift', n: 'Send it up', d: () => 'Once on every trip, the cage takes everything in your bag up to your workshop, and you stay down there.', how: 'At any cage in the mine.' },
  hound: { b: 'roam', c: 2, r: 1, m: 2, p: ['legs', 'hinge'], i: 'geode', n: 'Rock hound', d: r => `${one[r]} more ${r > 1 ? 'stones' : 'stone'} in every geode you crack open in a mine.` },
  fuse: { b: 'roam', c: 2, r: 3, m: 2, p: ['hinge'], i: 'bomb', n: 'Short fuse', d: r => `${one[r]} more powder ${r > 1 ? 'kegs' : 'keg'} in every mine, and no ore is lost in the blast.` },
  candle: { b: 'roam', c: 3, r: 1, p: ['hound', 'send'], i: 'candle', n: 'The Lady of the Lamps', d: () => 'There is a shrine in every mine. Light the candle, and you will know which way the nearest find is.' },
  papers: { b: 'roam', c: 3, r: 2, m: 2, p: ['hinge'], i: 'scroll', n: 'Old papers', d: r => `Lost patterns and drawings of gem cuts turn up ${30 * r}% more often.` },
  hollow: { b: 'roam', c: 3, r: 3, m: 2, p: ['fuse'], i: 'wall', n: 'An ear for hollow walls', d: r => `Walled-up rooms are ${r > 1 ? 'much' : 'a good deal'} more common.` },
  delver: { b: 'roam', c: 4, r: 1, k: 2, or: 'treasure', p: ['candle'], i: 'stairs', n: 'Deep diver', d: () => 'On the lower half of every mine, gems are 12% heavier. You run 10% faster.' },
  treasure: { b: 'roam', c: 4, r: 2, k: 2, or: 'delver', p: ['papers'], i: 'key', n: 'Treasure hunter', d: () => 'Another 30% more coins, and one more iron-bound chest in every mine.' },
  nose: { b: 'roam', c: 4, r: 3, m: 2, p: ['hollow', 'papers'], i: 'compass', n: 'A feeling about it', d: r => `The things that nobody sells are down there more often: ${4 * r} trips more in every hundred.` },
  vault: { b: 'roam', c: 5, r: 2, k: 3, cap: 1, p: ['delver', 'treasure', 'nose'], i: 'vault', n: 'The sealed vault', d: () => 'Every mine has a walled-up room, and in it a great chest that nobody has touched: coins, two fine stones, and one very large one.' },
  // ---------- gem cutting ----------
  angle: { b: 'cut', c: 0, r: 1, m: 3, i: 'angle', n: 'True eye', d: r => `The angle counts as right from ${15 * r}% further away.` },
  soft: { b: 'cut', c: 0, r: 2, m: 3, i: 'hand', n: 'Soft hands', d: r => `The green band on the wheel is ${8 * r}% wider.` },
  crumbs: { b: 'cut', c: 1, r: 0, m: 2, p: ['angle'], i: 'crumbs', n: 'Save the crumbs', d: r => `${25 * r}% more small stones from the off-cuts.` },
  wet: { b: 'cut', c: 1, r: 1, m: 2, p: ['angle', 'soft'], i: 'drop', n: 'Keep it wet', d: r => `Polishing a stone is ${30 * r}% quicker.` },
  keep: { b: 'cut', c: 1, r: 2, m: 3, p: ['soft'], i: 'scale', n: 'Waste not', d: r => `Every stone keeps ${1.5 * r}% more of its weight.` },
  frenzy: { b: 'cut', c: 2, r: 1, m: 3, act: 1, p: ['angle', 'wet'], i: 'bolt', n: 'Facet frenzy', d: r => `Cut ten clean facets in a row, and for ${['', 'just over a second', 'a second and a half', 'two seconds'][r]} the wheel cuts three times as fast and cannot slip. Another one on the same stone takes fifteen.`, how: 'It starts by itself.' },
  light: { b: 'cut', c: 2, r: 2, m: 2, p: ['keep'], i: 'sun', n: 'Turn it to the light', d: r => `The colour of a stone comes out ${3 * r} points deeper.` },
  round: { b: 'cut', c: 2, r: 3, m: 2, p: ['keep'], i: 'crack', n: 'Round the crack', d: r => `Cracks take ${30 * r}% less off the price of a cut stone.` },
  heart: { b: 'cut', c: 3, r: 0, k: 2, act: 1, p: ['frenzy', 'crumbs'], i: 'book', n: 'By heart', d: () => 'When you have cut eight stones in a style, you can leave the wheel to finish the next one. It comes out at 80, and better than that with the right things to help.', how: 'On the wheel, before you begin to cut.' },
  spark: { b: 'cut', c: 3, r: 1, m: 2, p: ['frenzy'], i: 'spark', n: 'On a roll', d: r => `A clean facet during a frenzy makes it a little longer, by up to ${r > 1 ? 'six' : 'three'} tenths of a second.` },
  fire: { b: 'cut', c: 3, r: 2, m: 3, p: ['light', 'round'], i: 'flame', n: 'The fire inside', d: r => `Stones that you cut at 90 or better are worth ${2 * r}% more.` },
  rote: { b: 'cut', c: 4, r: 0, m: 3, p: ['heart'], i: 'loop', n: 'Second nature', d: r => `Stones that you finish by heart come out ${3 * r} points better.` },
  spare: { b: 'cut', c: 4, r: 1, m: 2, p: ['heart', 'spark'], i: 'split', n: 'Two for one', d: r => `${8 * r} times in a hundred, there is a second rough stone left over, a third of the weight.` },
  jewel: { b: 'cut', c: 4, r: 2, k: 2, or: 'boulder', p: ['fire', 'spark'], i: 'small', n: 'Small wonders', d: () => 'Stones that you cut to less than two carats are worth 12% more.' },
  boulder: { b: 'cut', c: 4, r: 3, k: 2, or: 'jewel', p: ['fire'], i: 'gem', n: 'Big stones', d: () => 'Stones that you cut to four carats or more are worth 8% more.' },
  sign: { b: 'cut', c: 5, r: 2, k: 3, cap: 1, p: ['jewel', 'boulder', 'spare'], i: 'star', n: 'Signature stone', d: () => 'The first stone every day that you cut by hand, at 90 or better, carries your mark, and is worth 20% more.' },
  // ---------- metal ----------
  dross: { b: 'fire', c: 0, r: 1, m: 3, i: 'sieve', n: 'Clean ore', d: r => `${12 * r}% less dirt in everything you melt.` },
  pour: { b: 'fire', c: 0, r: 2, m: 3, i: 'pour', n: 'Steady stream', d: r => `The green band is ${12 * r}% wider when you pour.` },
  patient: { b: 'fire', c: 1, r: 1, m: 2, p: ['dross'], i: 'thermo', n: 'A patient fire', d: r => `Overheating does ${25 * r}% less harm.` },
  sweep: { b: 'fire', c: 1, r: 2, m: 2, p: ['pour'], i: 'broom', n: 'Sweep the floor', d: r => `Whatever you make uses ${6 * r}% less of the bar. You sweep up the filings.` },
  finer: { b: 'fire', c: 1, r: 3, m: 2, p: ['pour'], i: 'dust', n: 'Finer dust', d: r => `The stone mill gives you ${15 * r}% more crushed stone.` },
  white: { b: 'fire', c: 2, r: 1, k: 2, act: 1, p: ['patient'], i: 'flame', n: 'White heat', d: () => 'Once in every melt, blow the fire white. The metal melts in seconds, and it cannot overheat while you do it.', how: 'At the furnace: F, or the button.' },
  bones: { b: 'fire', c: 2, r: 2, m: 3, p: ['sweep', 'patient'], i: 'bars', n: 'Good bones', d: r => `Every bar comes out ${2 * r} points better.` },
  glitter: { b: 'fire', c: 2, r: 3, m: 3, p: ['finer'], i: 'spark', n: 'Glitter', d: r => `Pieces with crushed stone on them are worth ${2 * r}% more.` },
  leave: { b: 'fire', c: 3, r: 0, k: 2, act: 1, p: ['white'], i: 'glass', n: 'Let it melt', d: () => 'You can leave a melt to look after itself. The bar comes out at 80.', how: 'At the furnace, once it is lit.' },
  deepm: { b: 'fire', c: 3, r: 2, m: 2, p: ['bones'], i: 'moon', n: 'Old metals', d: r => `Pieces that are mostly moonsilver, or any metal from deeper down than that, are worth ${3 * r}% more.` },
  humble: { b: 'fire', c: 3, r: 3, m: 3, p: ['glitter', 'bones'], i: 'coins', n: 'Good plain silver', d: r => `Pieces that are mostly silver or copper are worth ${4 * r}% more.` },
  purist: { b: 'fire', c: 4, r: 1, k: 2, or: 'mixer', p: ['leave', 'deepm'], i: 'ring', n: 'Purist', d: () => 'Pieces made of one metal, nine parts in ten or purer, are worth 6% more.' },
  mixer: { b: 'fire', c: 4, r: 2, k: 2, or: 'purist', p: ['deepm', 'humble'], i: 'mix', n: 'Alloyist', d: () => 'Pieces made of mixed metals are worth 6% more.' },
  star: { b: 'fire', c: 5, r: 2, k: 3, cap: 1, p: ['purist', 'mixer'], i: 'meteor', n: 'Star metal', d: () => 'One bar in eight cools with a star in it. It is flawless, and whatever you make from it is worth 15% more.' },
  // ---------- goldsmithing ----------
  even: { b: 'bench', c: 0, r: 1, m: 3, i: 'hammer', n: 'An even hand', d: r => `Mistakes at the bench count ${8 * r}% less.` },
  cover: { b: 'bench', c: 0, r: 2, m: 3, i: 'file', n: 'Nothing missed', d: r => `Filing, engraving and polishing are done once you have covered ${[90, 87, 84, 80][r]}% of the piece, instead of 90%.` },
  zone: { b: 'bench', c: 1, r: 0, m: 2, p: ['even'], i: 'pulse', n: 'In the zone', d: r => `After a step that you did at 85 or better, the next one goes ${20 * r}% quicker.` },
  cool: { b: 'bench', c: 1, r: 1, m: 2, p: ['even'], i: 'torch', n: 'Cool head', d: r => `The green band is ${20 * r}% wider when you solder.` },
  lines: { b: 'bench', c: 1, r: 2, m: 3, p: ['cover'], i: 'swirl', n: 'Deep lines', d: r => `Engraved pieces are worth ${2 * r}% more.` },
  hot: { b: 'bench', c: 2, r: 0, k: 2, act: 1, p: ['zone', 'cool'], i: 'bolt', n: 'Hot hands', d: () => 'Once on every piece: ten seconds in which you work at three times the speed.', how: 'At the bench: G, or the button.' },
  fiddly: { b: 'bench', c: 2, r: 2, m: 3, p: ['lines'], i: 'three', n: 'Fiddly work', d: r => `Pieces with three stones or more are worth ${2 * r}% more.` },
  plain: { b: 'bench', c: 2, r: 3, m: 3, p: ['cover'], i: 'band', n: 'Less is more', d: r => `Pieces without any stones are worth ${4 * r}% more.` },
  second: { b: 'bench', c: 3, r: 1, m: 2, p: ['cool', 'hot'], i: 'lens', n: 'A second look', d: r => `Before a piece is finished, your weakest step is put right by ${6 * r} points.` },
  match: { b: 'bench', c: 3, r: 2, m: 2, p: ['fiddly'], i: 'pair', n: 'Matched stones', d: r => `When two stones or more on a piece are all of one kind and one cut, it is worth ${2 * r}% more.` },
  corner: { b: 'bench', c: 3, r: 3, m: 2, p: ['plain'], i: 'snip', n: 'Cut corners', d: r => `Steps that you skip take ${20 * r}% less off the price.` },
  slow: { b: 'bench', c: 4, r: 1, k: 2, or: 'line', p: ['second', 'match'], i: 'first', n: 'One at a time', d: () => 'The first piece you finish every day is worth 12% more.' },
  line: { b: 'bench', c: 4, r: 2, k: 2, or: 'slow', p: ['match', 'corner'], i: 'line', n: 'Production line', d: () => 'A pattern that you have made five times goes 40% quicker at the bench, and is worth 4% more.' },
  show: { b: 'bench', c: 4, r: 3, m: 2, p: ['match', 'corner'], i: 'crown', n: 'Showpieces', d: r => `Crowns, tiaras and regalia are worth ${3 * r}% more.` },
  master: { b: 'bench', c: 5, r: 2, k: 3, cap: 1, p: ['slow', 'line', 'show'], i: 'star', n: 'Precious', d: () => 'Pieces judged 91 or better are worth 10% more, and earn you twice the renown.' },
  // ---------- stall and shop ----------
  hello: { b: 'sell', c: 0, r: 1, m: 3, i: 'smile', n: 'Good morning', d: r => `The first price a customer offers you is ${3 * r}% higher.` },
  window: { b: 'sell', c: 0, r: 2, m: 3, i: 'shop', n: 'Dress the window', d: r => `Customers stop ${8 * r}% sooner while you are serving.` },
  read: { b: 'sell', c: 1, r: 0, m: 2, p: ['hello'], i: 'eye', n: 'Read their face', d: r => r > 1 ? 'You can see the most that a customer will pay, to within a few crowns.' : 'You can see roughly how much a customer will pay.' },
  again: { b: 'sell', c: 1, r: 1, m: 2, p: ['hello'], i: 'loop', n: 'One more try', d: r => `You can ask a customer for more ${r > 1 ? 'two more times' : 'one more time'} before they give up on you.` },
  friend: { b: 'sell', c: 1, r: 2, m: 2, p: ['window'], i: 'folk', n: 'They told a friend', d: r => `${12 * r} times in a hundred, somebody else walks straight up after a sale, with 8% more to spend.` },
  tongue: { b: 'sell', c: 2, r: 0, k: 2, act: 1, p: ['read', 'again'], i: 'speech', n: 'Silver tongue', d: () => 'Once a day, tell a customer what the piece is really worth. They pay 15% more than they ever meant to.', how: 'While you haggle.' },
  worth: { b: 'sell', c: 2, r: 1, m: 3, p: ['again', 'friend'], i: 'coins', n: 'Worth every penny', d: r => `The most that a customer will pay is ${2 * r}% higher.` },
  pip: { b: 'sell', c: 2, r: 3, m: 3, p: ['window'], i: 'boy', n: 'Teach the boy', d: r => `Pip gets ${2 * r}% better prices.` },
  trend: { b: 'sell', c: 3, r: 1, k: 2, p: ['worth'], i: 'graph', n: 'Trendsetter', d: () => 'Sell three of one kind of thing in a day, and that kind is in fashion all the next day as well.' },
  turn: { b: 'sell', c: 3, r: 2, m: 2, p: ['worth', 'friend'], i: 'door', n: 'No hard feelings', d: r => `When you ask for too much and they walk away, they come back ${r > 1 ? 'every time' : 'half of the time'}, and still take the last price they named.` },
  feet: { b: 'sell', c: 3, r: 3, m: 2, p: ['pip'], i: 'boot', n: 'Quick feet', d: r => `Pip sells things ${12 * r}% more often.` },
  coach: { b: 'sell', c: 4, r: 1, k: 2, or: 'pile', p: ['trend', 'turn'], i: 'coach', n: 'Carriage trade', d: () => 'Purses are 15% deeper, so dearer pieces find buyers. Customers take 20% longer to arrive.' },
  pile: { b: 'sell', c: 4, r: 2, k: 2, or: 'coach', p: ['turn', 'feet'], i: 'pile', n: 'Pile it high', d: () => 'Customers come 40% sooner, to you and to Pip. They pay 3% less.' },
  maker: { b: 'sell', c: 4, r: 3, m: 2, p: ['feet', 'turn'], i: 'pen', n: 'Remember the name', d: r => `Everything you sell in person earns ${15 * r}% more renown.` },
  evening: { b: 'sell', c: 5, r: 2, k: 3, cap: 1, act: 1, p: ['coach', 'pile', 'maker'], i: 'lamp', n: 'Open evening', d: () => 'Once a week, light the lamps after closing time. Eight customers come, one straight after another, and each of them pays 8% more.', how: 'At your stall or shop, after it has closed.' },
  // ---------- your staff (staff.js) ----------
  clearn: { b: 'crew', c: 0, r: 0, m: 3, i: 'book', n: 'Show them twice', d: r => `Everybody who works for you learns ${12 * r}% faster.` },
  cmood: { b: 'crew', c: 0, r: 1, m: 2, i: 'heart', n: 'A good place to work', d: r => `Your staff are happier from day to day, and a bonus or a supper does ${15 * r}% more for them.` },
  cpay: { b: 'crew', c: 0, r: 2, m: 3, i: 'coins', n: 'A fair agreement', d: r => `Wages are ${5 * r}% lower.` },
  cteach: { b: 'crew', c: 1, r: 0, m: 3, p: ['clearn'], i: 'hammer', n: 'The way you do it', d: r => `What your staff make is judged ${r > 1 ? r + ' points' : 'one point'} better, and an hour with you teaches them more.` },
  cfast: { b: 'crew', c: 1, r: 1, m: 3, p: ['clearn', 'cmood'], i: 'hand', n: 'Everything within reach', d: r => `Your staff work ${6 * r}% faster.` },
  cfind: { b: 'crew', c: 1, r: 2, m: 2, p: ['cmood', 'cpay'], i: 'letter', n: 'People have heard of you', d: r => `There is one more card on the board in the Commons Hall, and the best people who come are ${r > 1 ? 'two levels' : 'one level'} higher.` },
  csave: { b: 'crew', c: 2, r: 0, m: 2, p: ['cteach'], i: 'bars', n: 'Sweep the bench', d: r => `Your staff need ${5 * r}% less metal, brass and wood.` },
  cshop: { b: 'crew', c: 2, r: 1, m: 3, p: ['cfast', 'cteach'], i: 'smile', n: 'Say what it is worth', d: r => `People who sell for you get ${r}% better prices.` },
  cmore: { b: 'crew', c: 2, r: 2, m: 2, p: ['cfind', 'cfast'], i: 'folk', n: 'Room for one more', d: r => `You can have ${r > 1 ? 'two more people' : 'one more person'} working for you.` },
  cnear: { b: 'crew', c: 3, r: 1, k: 2, p: ['csave', 'cshop', 'cmore'], i: 'eye', n: 'Side by side', d: () => 'Your staff work a quarter faster for two hours after you have been with them.' },
  cmake: { b: 'crew', c: 4, r: 0, k: 2, or: 'csell', p: ['cnear'], i: 'anvil', n: 'A real workshop', d: () => 'Everybody who makes things for you works 15% faster.' },
  csell: { b: 'crew', c: 4, r: 2, k: 2, or: 'cmake', p: ['cnear'], i: 'shop', n: 'A real shop', d: () => 'Everybody who sells for you sells 20% more often.' },
  ccap: { b: 'crew', c: 5, r: 1, k: 3, cap: 1, p: ['cmake', 'csell'], i: 'house', n: 'The house of the Gold Hammer', d: () => 'You can have two more people, and nobody who works for you is ever unhappy for longer than a day.' },
  both38: { b: 'sell', with: 'crew', k: 2, i: 'speech', n: 'Everybody says good morning', d: () => 'People who sell for you sell a tenth more often.' },
  both39: { b: 'crew', with: 'folk', k: 2, i: 'gift', n: 'A friend of a friend', d: () => 'It costs you nothing to take somebody on.' },
  // ---------- auctions ----------
  home: { b: 'sale', c: 0, r: 1, m: 3, i: 'list', n: 'Do your homework', d: r => ['', 'You know what every lot is really worth.', 'You know what every lot is worth, and how many people in the room still want it.', 'You know what every lot is worth, who still wants it, and about where the last of them will stop.'][r] },
  write: { b: 'sale', c: 0, r: 2, m: 3, i: 'pen', n: 'Write it up nicely', d: r => `People bid up to ${3 * r}% more for your own lots.` },
  seat: { b: 'sale', c: 1, r: 0, m: 2, p: ['home'], i: 'chair', n: 'A good seat', d: r => `Bidding on everything that is not yours opens ${15 * r}% lower.` },
  early: { b: 'sale', c: 1, r: 1, m: 2, p: ['home'], i: 'scroll', n: 'First look at the catalogue', d: r => `${one[r]} more ${r > 1 ? 'lots' : 'lot'} in every sale.` },
  terms: { b: 'sale', c: 1, r: 2, m: 2, p: ['write'], i: 'part', n: 'House terms', d: r => `The house keeps ${r > 1 ? 'two crowns' : 'one crown'} in a hundred less of what your lots bring in.` },
  poker: { b: 'sale', c: 2, r: 0, m: 2, p: ['seat'], i: 'card', n: 'Poker face', d: r => `A bold bid frightens off ${r > 1 ? 'half as many people again' : 'a quarter more people'}.` },
  stare: { b: 'sale', c: 2, r: 1, k: 2, act: 1, p: ['early', 'seat'], i: 'eye', n: 'Cold stare', d: () => 'Once in every sale, look at whoever wants the lot most until they put their paddle down.', how: 'While you bid: G, or the button.' },
  back: { b: 'sale', c: 2, r: 2, k: 2, act: 1, p: ['terms'], i: 'wink', n: 'A friend in the back row', d: () => 'Once in every sale, an old friend bids against the others for a lot of yours. It goes about a tenth higher.', how: 'While a lot of yours is up: G, or the button.' },
  net: { b: 'sale', c: 2, r: 3, m: 2, p: ['terms'], i: 'shield', n: 'Never sent home', d: r => `When nobody buys a lot of yours, the house will take it for ${r > 1 ? 75 : 60}% of what it is worth.` },
  extra: { b: 'sale', c: 3, r: 0, m: 2, p: ['poker', 'stare'], i: 'crumbs', n: 'Thrown in', d: r => `Every stone that you win comes with ${6 * r} small ones of the same kind.` },
  claim: { b: 'sale', c: 3, r: 1, m: 2, p: ['stare', 'early'], i: 'gem', n: 'Make it yours', d: r => `Cut stones that you win are worth ${4 * r}% more once they are yours.` },
  crowd: { b: 'sale', c: 3, r: 2, m: 2, p: ['back'], i: 'folk', n: 'A word in the right ear', d: r => `${one[r]} more ${r > 1 ? 'people want' : 'person wants'} each of your own lots.` },
  taste: { b: 'sale', c: 4, r: 1, k: 2, or: 'fave', p: ['claim', 'extra'], i: 'lens', n: 'The collector', d: () => 'The house saves its rarer lots for you, and you pay 5% less for whatever you win.' },
  fave: { b: 'sale', c: 4, r: 2, k: 2, or: 'taste', p: ['crowd'], i: 'gavel', n: 'House favourite', d: () => 'Two more lots of your own on every sale day, and people bid up to 5% more for them.' },
  fame: { b: 'sale', c: 4, r: 3, m: 2, p: ['net', 'crowd'], i: 'horn', n: 'Name in the catalogue', d: r => `Every lot of yours that sells earns ${r > 1 ? 'three times' : 'twice'} the renown.` },
  grand: { b: 'sale', c: 5, r: 2, k: 3, cap: 1, p: ['taste', 'fave', 'fame'], i: 'star', n: 'The grand sale', d: () => 'Every third sale is a grand sale: six more lots, room for three more of your own, everybody in the city in the room, and bids up to 25% higher for yours.' },
  // ---------- people ----------
  word: { b: 'folk', c: 0, r: 1, m: 3, i: 'horn', n: 'Word gets round', d: r => `Everything you sell earns ${8 * r}% more renown.` },
  gift: { b: 'folk', c: 0, r: 2, m: 3, i: 'gift', n: 'A thoughtful present', d: r => `Presents count for ${8 * r}% more.` },
  study: { b: 'folk', c: 1, r: 0, m: 3, p: ['word'], i: 'book', n: 'Quick study', d: r => `${4 * r}% more experience from everything you do.` },
  board: { b: 'folk', c: 1, r: 1, m: 2, p: ['word'], i: 'list', n: 'Fill the board', d: r => `People bring you orders more often, and your board has room for ${r > 1 ? 'two' : 'one'} more.` },
  owed: { b: 'folk', c: 1, r: 2, m: 2, p: ['gift'], i: 'shake', n: 'Favours returned', d: r => `A favour counts for ${40 * r}% more with whoever asked for it.` },
  front: { b: 'folk', c: 2, r: 1, m: 3, p: ['board'], i: 'purse', n: 'Paid up front', d: r => `When you take an order, they give you ${4 * r}% of its price on the spot, on top of the rest.` },
  other: { b: 'folk', c: 2, r: 2, m: 2, p: ['board', 'owed'], i: 'loop', n: 'Something else, perhaps', d: r => `${r > 1 ? 'Twice' : 'Once'} with every order, you can ask whether they would like something different.` },
  house: { b: 'folk', c: 2, r: 3, k: 2, act: 1, p: ['owed'], i: 'house', n: 'Open house', d: () => 'Once a week, everybody you know comes round to your workshop, and likes you a little better for it.', how: 'In the ledger, under People.' },
  wait: { b: 'folk', c: 3, r: 0, m: 2, p: ['study', 'front'], i: 'clock', n: 'They will wait', d: r => `You get ${2 * r} more days for every order.` },
  better: { b: 'folk', c: 3, r: 1, m: 3, p: ['front'], i: 'star', n: 'Better than they asked', d: r => `When a piece is judged ten points better than an order asked for, they pay ${4 * r}% more.` },
  trade: { b: 'folk', c: 3, r: 2, m: 2, p: ['other'], i: 'part', n: 'Old customers', d: r => `Tolliver, Ashe and the Guild ask you for ${3 * r}% less.` },
  court: { b: 'folk', c: 4, r: 1, k: 2, or: 'common', p: ['better'], i: 'crown', n: 'Court jeweller', d: () => 'Orders ask for work five points better, and pay 20% more.' },
  common: { b: 'folk', c: 4, r: 2, k: 2, or: 'court', p: ['better', 'trade'], i: 'heart', n: 'The people\u2019s goldsmith', d: () => 'Orders ask for work eight points plainer, pay 6% more, and earn twice the renown.' },
  thanks: { b: 'folk', c: 4, r: 3, m: 2, p: ['house', 'trade'], i: 'letter', n: 'Thank-you notes', d: r => `Every order you hand over makes ${r > 1 ? 'four' : 'two'} of the people you know a little fonder of you.` },
  known: { b: 'folk', c: 5, r: 2, k: 3, cap: 1, p: ['court', 'common', 'thanks'], i: 'crown', n: 'A household name', d: () => 'Once a week, somebody important sends for you. Their order pays 60% more than it would from anybody else.' },
  // ---------- under the iron lid (fight.js, beasts.js) ----------
  hardy: { b: 'beast', c: 0, r: 1, m: 3, i: 'heart', n: 'Hard to kill', d: r => `You can take ${6 * r}% more before you go down.` },
  strike: { b: 'beast', c: 0, r: 2, m: 3, i: 'pick', n: 'Put your back into it', d: r => `Your blows do ${5 * r}% more to beasts.` },
  nimble: { b: 'beast', c: 1, r: 0, m: 2, p: ['hardy'], i: 'wind', n: 'Light on your feet', d: r => `You step aside ${5 * r}% further, and are ready to do it again ${8 * r}% sooner.` },
  tough: { b: 'beast', c: 1, r: 1, m: 3, p: ['hardy'], i: 'shield', n: 'Thick skin', d: r => `Whatever hits you hurts ${4 * r}% less.` },
  finish: { b: 'beast', c: 1, r: 2, m: 3, p: ['strike'], i: 'hammer', n: 'While it is down', d: r => `Blows on a dazed beast do ${6 * r}% more.` },
  pouch: { b: 'beast', c: 2, r: 0, m: 2, p: ['nimble', 'tough'], i: 'purse', n: 'A bigger belt', d: r => `You can carry ${2 * r} more salves.` },
  eyes: { b: 'beast', c: 2, r: 1, m: 3, p: ['tough', 'nimble'], i: 'eye', n: 'Seen it coming', d: r => `The flash of light before a blow lasts ${6 * r}% longer.` },
  prise: { b: 'beast', c: 2, r: 2, m: 2, p: ['finish'], i: 'gem', n: 'Like opening an oyster', d: r => `Your chisel has a stone off a crab\u2019s back ${25 * r}% faster.` },
  spoor: { b: 'beast', c: 2, r: 3, m: 2, p: ['finish'], i: 'target', n: 'Knowing where to look', d: r => `You come across ${10 * r}% more beasts.` },
  physic: { b: 'beast', c: 3, r: 0, m: 2, p: ['pouch'], i: 'drop', n: 'Rub it in properly', d: r => `Every salve does ${10 * r}% more.` },
  breath: { b: 'beast', c: 3, r: 1, m: 2, p: ['eyes'], i: 'pulse', n: 'Catch your breath', d: r => `When nothing is after you, you get better by yourself ${25 * r}% faster, and up to ${50 + 10 * r}% of your full strength.` },
  ringing: { b: 'beast', c: 3, r: 2, m: 2, p: ['eyes', 'prise'], i: 'spark', n: 'Ringing in its ears', d: r => `A dazed beast stays dazed ${10 * r}% longer.` },
  grit: { b: 'beast', c: 4, r: 1, k: 2, or: 'ghost', p: ['breath', 'physic'], i: 'flame', n: 'Not yet', d: () => 'Once on every trip, there is an even chance that the blow which should have knocked you down does not.' },
  ghost: { b: 'beast', c: 4, r: 2, k: 2, or: 'grit', p: ['ringing', 'breath'], i: 'glow', n: 'Hard to catch', d: () => 'One blow in eight goes straight past you, all by itself.' },
  spoils: { b: 'beast', c: 4, r: 3, m: 3, p: ['spoor', 'ringing'], i: 'chest', n: 'Waste not', d: r => `Beasts leave ${6 * r}% more behind them.` },
  warden: { b: 'beast', c: 5, r: 2, k: 3, cap: 1, p: ['grit', 'ghost', 'spoils'], i: 'claw', n: 'The warden', d: () => 'One of the crabs has become tame. On every trip under the lid it waits by the cage, and it brings you a stone.' },
  both12: { b: 'roam', with: 'beast', k: 2, i: 'lamp', n: 'Quiet boots', d: () => 'Beasts notice you from a quarter less far away.' },
  both13: { b: 'beast', with: 'cut', k: 2, i: 'lens', n: 'Straight off the shell', d: () => 'Stones that you take from a crab are a little clearer, and a tenth heavier.' },
  // ---------- the old halls (halls.js, husks.js) ----------
  hkey: { b: 'hall', c: 0, r: 1, m: 2, i: 'key', n: 'Somebody was careless', d: r => `On ${12 * r} floors in a hundred, there is a key to the treasury hanging by the stair.` },
  hcoin: { b: 'hall', c: 0, r: 2, m: 3, i: 'coins', n: 'Down the back of things', d: r => `You find ${8 * r}% more coins in the old halls.` },
  hread: { b: 'hall', c: 1, r: 0, m: 2, p: ['hkey'], i: 'scroll', n: 'An old hand', d: r => `What is written on the walls teaches you ${50 * r}% more${r > 1 ? ', and the way down is on your map from the start' : ''}.` },
  hsolve: { b: 'hall', c: 1, r: 1, m: 2, p: ['hkey'], i: 'who', n: 'I have seen this before', d: r => `The puzzles are ${one[r].toLowerCase()} ${r > 1 ? 'steps' : 'step'} shorter, and the great scales tell you by how much they are out.` },
  hrest: { b: 'hall', c: 1, r: 2, m: 2, p: ['hcoin'], i: 'stairs', n: 'Sit down on the stair', d: r => `Each time that you go a floor deeper, you get ${10 * r}% of your life back.` },
  hcount: { b: 'hall', c: 2, r: 0, m: 3, p: ['hread', 'hsolve'], i: 'spark', n: 'An answer', d: r => `When you hit a guard at the right moment, it hurts them ${15 * r}% more.` },
  hbreak: { b: 'hall', c: 2, r: 1, m: 2, p: ['hsolve'], i: 'shield', n: 'Round the edge of it', d: r => `The guards\u2019 shields let through ${30 * r}% more of your blows.` },
  hgrip: { b: 'hall', c: 2, r: 2, m: 2, p: ['hrest'], i: 'hand', n: 'You will have to pull', d: r => `If you are carried up from the halls, you lose ${20 * r}% less.` },
  hgem: { b: 'hall', c: 3, r: 0, m: 2, p: ['hcount'], i: 'gem', n: 'Kept somewhere dry', d: r => `Stones that you get from guards and treasuries are ${8 * r}% heavier.` },
  hmore: { b: 'hall', c: 3, r: 1, m: 2, p: ['hbreak', 'hcount'], i: 'hammer', n: 'The bigger they are', d: r => `The ones on the bottom floors stay dazed ${15 * r}% longer.` },
  hnose: { b: 'hall', c: 3, r: 2, m: 3, p: ['hgrip', 'hbreak'], i: 'chest', n: 'A feeling about this one', d: r => `${6 * r} more treasuries in a hundred have an heirloom in them, as long as there are any left.` },
  hold1: { b: 'hall', c: 4, r: 1, k: 2, or: 'hold2', p: ['hgem', 'hmore'], i: 'crown', n: 'It suits you', d: () => 'What the metals and stones in your heirlooms do is 14% stronger.' },
  hold2: { b: 'hall', c: 4, r: 2, k: 2, or: 'hold1', p: ['hmore', 'hnose'], i: 'drop', n: 'One for the stair', d: () => 'The first salve that you use on every floor of the halls costs you nothing.' },
  hcap: { b: 'hall', c: 5, r: 2, k: 3, cap: 1, p: ['hold1', 'hold2'], i: 'key', n: 'Let that one through', d: () => 'Each guard takes half as long again over its first blow, and none of them strikes twice in a row.' },
  both16: { b: 'beast', with: 'hall', k: 2, i: 'purse', n: 'Ready for the stairs', d: () => 'You can carry two more salves.' },
  both17: { b: 'hall', with: 'arms', k: 2, i: 'shield', n: 'How they were made', d: () => 'Guards in armour hurt you a tenth less.' },
  // ---------- the smithy (craft_forge.js, wear.js) ----------
  coal: { b: 'arms', c: 0, r: 1, m: 3, i: 'flame', n: 'Good coal', d: r => `The work stays hot ${30 * r}% longer on the anvil.` },
  drive: { b: 'arms', c: 0, r: 2, m: 2, i: 'target', n: 'One tap', d: r => `The ring closes ${16 * r}% more slowly when you drive a pin or a rivet.` },
  arm: { b: 'arms', c: 1, r: 0, m: 3, p: ['coal'], i: 'anvil', n: 'A smith\u2019s arm', d: r => `Every blow on the anvil moves ${10 * r}% more metal.` },
  tint: { b: 'arms', c: 1, r: 1, m: 2, p: ['coal'], i: 'thermo', n: 'An eye for colours', d: r => `The green band is ${22 * r}% wider when you harden and temper.` },
  bevel: { b: 'arms', c: 1, r: 2, m: 2, p: ['drive'], i: 'angle', n: 'Flat on the stone', d: r => `The green band is ${25 * r}% wider at the grindstone.` },
  fold: { b: 'arms', c: 2, r: 0, m: 3, p: ['arm'], i: 'bars', n: 'Nothing on the floor', d: r => `Everything you forge needs ${4 * r}% less metal.` },
  stamp: { b: 'arms', c: 2, r: 1, m: 3, p: ['arm', 'tint'], i: 'star', n: 'Forty years of trying', d: r => `Everything you forge is judged ${r} ${r > 1 ? 'points' : 'point'} better.` },
  hone: { b: 'arms', c: 2, r: 2, m: 3, p: ['bevel', 'tint'], i: 'sword', n: 'It holds its edge', d: r => `Weapons that you made yourself hit ${4 * r}% harder.` },
  pad: { b: 'arms', c: 2, r: 3, m: 3, p: ['bevel'], i: 'shield', n: 'Room for a good shirt', d: r => `Armour that you made yourself is worth ${5 * r}% more of it.` },
  mount: { b: 'arms', c: 3, r: 0, m: 2, p: ['fold', 'stamp'], i: 'ring', n: 'Gold where it matters', d: r => `What the metal of the mounts does for you is ${15 * r}% stronger.` },
  sock: { b: 'arms', c: 3, r: 1, m: 2, p: ['stamp'], i: 'gem', n: 'A stone in the hilt', d: r => `Stones that are set in arms do ${10 * r}% more for you.` },
  muster: { b: 'arms', c: 3, r: 2, m: 3, p: ['hone'], i: 'scroll', n: 'By appointment', d: r => `Orders for arms pay ${5 * r}% more.` },
  airy: { b: 'arms', c: 3, r: 3, m: 2, p: ['pad'], i: 'wind', n: 'Cut to fit', d: r => `Everything that you wear to fight weighs ${12 * r}% less.` },
  watch: { b: 'arms', c: 4, r: 1, k: 2, or: 'court2', p: ['mount', 'sock'], i: 'folk', n: 'For people who need it', d: () => 'Arms made mostly of iron or bronze are worth 10% more.' },
  court2: { b: 'arms', c: 4, r: 2, k: 2, or: 'watch', p: ['muster', 'sock'], i: 'crown', n: 'For people who want it', d: () => 'Arms made mostly of bonesilver, rimesilver, nightsteel or heartiron are worth 8% more.' },
  poise: { b: 'arms', c: 4, r: 3, m: 2, p: ['airy', 'muster'], i: 'bolt', n: 'In good balance', d: r => `You swing whatever you fight with ${4 * r}% faster.` },
  twice: { b: 'arms', c: 5, r: 2, k: 3, cap: 1, p: ['watch', 'court2', 'poise'], i: 'hammer', n: 'Twice forged', d: () => 'The first piece you forge each day goes through the fire twice. It hits or protects 12% better, and is worth 10% more.' },
  both14: { b: 'beast', with: 'arms', k: 2, i: 'claw', n: 'Know where to hit', d: () => 'It takes a sixth less to daze a beast.' },
  both15: { b: 'arms', with: 'cut', k: 2, i: 'pair', n: 'Set in steel', d: () => 'Arms with stones in them are worth 5% more.' },
  // ---------- the machines (engine.js) ----------
  gfeed: { b: 'gear', c: 0, r: 1, m: 3, i: 'flame', n: 'Little and often', d: r => `Your boiler burns ${12 * r}% less coal.` },
  gcard: { b: 'gear', c: 0, r: 2, m: 3, i: 'punch', n: 'Clean holes', d: r => `What your machines make is judged ${r > 1 ? r + ' points' : 'one point'} better.` },
  gquick: { b: 'gear', c: 1, r: 0, m: 3, p: ['gfeed'], i: 'cog', n: 'Warmed up', d: r => `Every machine works ${7 * r}% faster.` },
  goil: { b: 'gear', c: 1, r: 1, m: 2, p: ['gfeed'], i: 'oil', n: 'A drop in the right place', d: r => `Oil lasts ${40 * r}% longer.` },
  gpart: { b: 'gear', c: 1, r: 3, m: 2, p: ['gcard'], i: 'file', n: 'File it twice', d: r => `The parts that you forge for machines turn out ${4 * r} points better.` },
  gpour: { b: 'gear', c: 2, r: 0, m: 2, p: ['gquick'], i: 'sieve', n: 'Not a crumb', d: r => `The pourer gets ${5 * r} grams more metal out of every hundred grams of ore.` },
  gsmall: { b: 'gear', c: 2, r: 1, m: 2, p: ['gquick', 'goil'], i: 'gem', n: 'A longer arm', d: r => `The cutter takes stones that are up to ${r > 1 ? 'one carat' : 'half a carat'} heavier.` },
  gsave: { b: 'gear', c: 2, r: 2, m: 2, p: ['goil', 'gpart'], i: 'broom', n: 'Nothing on the floor', d: r => `One piece in ${r > 1 ? 'five' : 'ten'} from the press costs no metal at all.` },
  gleaf: { b: 'gear', c: 2, r: 3, m: 2, p: ['gpart'], i: 'leaf', n: 'Gently, now', d: r => `The sprigs that the gardener picks are ${6 * r} points better${r > 1 ? ', and it waters every bed as soon as it has planted it' : ''}.` },
  gslot: { b: 'gear', c: 3, r: 0, m: 2, p: ['gpour', 'gsmall'], i: 'layers', n: 'Shuffle and deal', d: r => `The pourer, the cutter and the press each have room for ${r > 1 ? 'two more cards' : 'one more card'}.` },
  gtray: { b: 'gear', c: 3, r: 2, m: 3, p: ['gsmall', 'gsave'], i: 'tray', n: 'Within easy reach', d: r => `${4 * r} more pieces go from the tray every day.` },
  gpolish: { b: 'gear', c: 3, r: 3, m: 2, p: ['gsave', 'gleaf'], i: 'spark', n: 'A quick rub', d: r => `People pay ${6 * r}% more for what lies on the tray.` },
  gnight: { b: 'gear', c: 4, r: 1, k: 2, or: 'gday', p: ['gslot', 'gtray'], i: 'moon', n: 'The night shift', d: () => 'Your machines go on working while you sleep, at half the speed, for half as many hours as you have been up.' },
  gwood: { b: 'gear', c: 0, r: 3, m: 3, i: 'saw', p: [], n: 'Sharp enough to shave with', hid: noShed, d: r => `The machines in the saw shed work ${8 * r}% faster.` },
  gstove: { b: 'gear', c: 1, r: 2, m: 2, i: 'flame', p: ['gwood'], n: 'Not too hot', hid: noShed, d: r => `Boards that come out of the drying stove are ${r > 1 ? 'four' : 'two'} points better.` },
  gturn: { b: 'gear', c: 3, r: 1, m: 2, i: 'chair', p: ['gsmall', 'gsave'], n: 'A bigger tin', hid: noShed, d: r => `${r > 1 ? 'Four' : 'Two'} more things sell from the table by the gate every day.` },
  both37: { b: 'gear', with: 'wood', k: 2, i: 'logs', n: 'Bark side up', hid: noShed, d: () => 'The little engine in the saw shed burns only half as much.' },
  gday: { b: 'gear', c: 4, r: 2, k: 2, or: 'gnight', p: ['gslot', 'gtray'], i: 'eye', n: 'Under your eye', d: () => 'For four hours after you have been in the engine room, everything in it runs a third faster.' },
  gmate: { b: 'gear', c: 4, r: 3, m: 2, p: ['gtray', 'gpolish'], i: 'book', n: 'You can learn from anybody', d: r => `You learn something from what your machines make as well: every day, up to ${60 * r} of what you need for the next level.` },
  gcap: { b: 'gear', c: 5, r: 2, k: 3, cap: 1, p: ['gnight', 'gday', 'gmate'], i: 'steam', n: 'One more turn of the valve', d: () => 'Your boiler makes one more measure of steam.' },
  both18: { b: 'bench', with: 'gear', k: 2, i: 'bars', n: 'Good enough to use', d: () => 'When you work with a bar that the pourer made, it counts as 10 points better than it is.' },
  both19: { b: 'gear', with: 'sell', k: 2, i: 'tray', n: 'And would you like one of these?', d: () => 'On a day when you serve people yourself, eight more pieces go from the tray.' },
  both20: { b: 'arms', with: 'gear', k: 2, i: 'hammer', n: 'The steam hammer', d: () => 'As long as there is coal in the boiler, your blows at the anvil are 15% stronger.' },
  both21: { b: 'gear', with: 'green', k: 2, i: 'valve', n: 'Warm pipes', d: () => 'As long as there is coal in the boiler, everything in your garden grows 10% faster.' },
  // ---------- clockwork (clockwork.js, craft_clock.js, craft_brass.js), and the animals (pets.js) ----------
  kgrave: { b: 'tick', c: 0, r: 0, m: 3, i: 'pen', n: 'A quiet hand', d: r => `When you engrave, you can be ${10 * r}% further off the line. When you colour hands over the lamp, there is ${10 * r}% more time to stop at the right colour.` },
  kmark: { b: 'tick', c: 0, r: 1, m: 3, i: 'cog', n: 'Count the teeth', d: r => `When you cut a wheel, you have ${10 * r}% more room to stop it in the right place.` },
  kzinc: { b: 'tick', c: 0, r: 2, m: 2, i: 'pour', n: 'A steady stir', d: r => `Brass takes ${15 * r}% less calamine, and the right speed for stirring is easier to keep.` },
  kturn: { b: 'tick', c: 1, r: 0, m: 3, p: ['kmark'], i: 'file', n: 'Thin shavings', d: r => `When you turn an arbor, you have ${10 * r}% more room on both sides of the line.` },
  kpot: { b: 'tick', c: 1, r: 1, m: 2, p: ['kmark', 'kzinc'], i: 'layers', n: 'One more sheet', d: r => `Every batch of brass gives you ${r > 1 ? 'two more sheets' : 'one more sheet'}, and you hammer it flat ${10 * r}% faster.` },
  kwear: { b: 'tick', c: 1, r: 2, m: 2, p: ['kmark', 'kzinc'], i: 'watch', n: 'Always on time', d: r => `What the clockwork does in the watch that you are wearing is ${15 * r}% stronger.` },
  kpaw: { b: 'tick', c: 1, r: 3, m: 3, p: ['kzinc'], i: 'eye', n: 'Better eyes', d: r => `Your clockwork animals notice things from ${15 * r}% further away.` },
  kfit: { b: 'tick', c: 2, r: 0, m: 2, p: ['kturn'], i: 'crumbs', n: 'Everything in its place', d: r => `A mistake costs you ${25 * r}% less when you put a train together.` },
  kear: { b: 'tick', c: 2, r: 1, m: 2, p: ['kturn', 'kpot'], i: 'bell', n: 'Listen first', d: r => `Guessing wrong costs you ${25 * r}% less when you look for what is broken.` },
  kshelf: { b: 'tick', c: 2, r: 2, m: 2, p: ['kpot', 'kwear', 'kpaw'], i: 'tray', n: 'Another shelf', d: r => `Room for ${6 * r} more clocks, and people bring you ${r > 1 ? 'two more repairs' : 'one more repair'} at a time.` },
  kbite: { b: 'tick', c: 2, r: 3, m: 3, p: ['kpaw'], i: 'claw', n: 'Stronger springs', d: r => `Your clockwork animals hit ${12 * r}% harder in a fight, and are knocked over less often.` },
  kbeat: { b: 'tick', c: 3, r: 0, m: 3, p: ['kfit', 'kear'], i: 'pulse', n: 'To the second', d: r => `When you set a clock going, you have ${12 * r}% more room to get it right.` },
  kfix: { b: 'tick', c: 3, r: 1, m: 3, p: ['kear', 'kshelf'], i: 'coins', n: 'As good as new', d: r => `Repairs pay ${10 * r}% more.` },
  kcharm: { b: 'tick', c: 3, r: 2, m: 2, p: ['kshelf', 'kbite'], i: 'heart', n: 'May I touch it?', d: r => `While one of your animals is with you, customers that you serve yourself pay ${3 * r}% more.` },
  kfetch: { b: 'tick', c: 3, r: 3, m: 2, p: ['kbite'], i: 'purse', n: 'Good at finding things', d: r => `Whichever animal is with you, it brings you ${r > 1 ? 'a rough stone from every second trip' : 'a rough stone from every fourth trip'} into the mine.` },
  kthin: { b: 'tick', c: 4, r: 0, k: 2, p: ['kbeat', 'kfix'], i: 'scale', n: 'Measure twice', d: () => 'Every clock and every animal needs one sheet of brass less, but always at least one.' },
  kfine: { b: 'tick', c: 4, r: 1, k: 2, or: 'kstar', p: ['kbeat', 'kfix'], i: 'watch', n: 'A name on the dial', d: () => 'Clocks and watches that you make are worth 10% more.' },
  kstar: { b: 'tick', c: 4, r: 2, k: 2, or: 'kfine', p: ['kfix', 'kcharm'], i: 'moon', n: 'Something to look at', d: () => 'Automata and orreries that you make are worth 14% more.' },
  kpair: { b: 'tick', c: 4, r: 3, k: 3, p: ['kcharm', 'kfetch'], i: 'pair', n: 'Two at once', d: () => 'Two clockwork animals can come with you instead of one.' },
  kcap: { b: 'tick', c: 5, r: 2, k: 3, cap: 1, p: ['kthin', 'kfine', 'kstar', 'kpair'], i: 'bell', n: 'On the hour', d: () => 'For ten minutes after the tower clock has struck, people pay 12% more for everything that you sell yourself. The clock in the tower has to be going for this.' },
  both22: { b: 'gear', with: 'tick', k: 2, i: 'steam', n: 'A belt through the wall', d: () => 'As long as there is coal in the boiler, cutting wheels and turning arbors is 15% easier.' },
  both23: { b: 'tick', with: 'sell', k: 2, i: 'shop', n: 'Something that moves', d: () => 'With at least one clock on display, your stall and your shop sell an eighth more while you are away.' },
  both24: { b: 'bench', with: 'tick', k: 2, i: 'gem', n: 'Jewels that tick', d: () => 'Clocks and watches with stones in them are worth 5% more.' },
  both25: { b: 'beast', with: 'tick', k: 2, i: 'claw', n: 'Not afraid of anything', d: () => 'Your clockwork animals hit a fifth harder under the lid, and get up again twice as fast.' },
  both26: { b: 'roam', with: 'tick', k: 2, i: 'compass', n: 'Off you go', d: () => 'Your clockwork animals notice things through the rock from a quarter further away.' },
  // ---------- gardening ----------
  thumb: { b: 'green', c: 0, r: 1, m: 3, i: 'leaf', n: 'Green fingers', d: r => `Everything in your garden grows ${6 * r}% faster, and turns out ${3 * r} points better.` },
  hoe: { b: 'green', c: 0, r: 2, m: 2, i: 'fork', n: 'Down on your knees', d: r => `Weeds come up ${30 * r}% less often.` },
  mulch: { b: 'green', c: 1, r: 0, m: 2, p: ['thumb'], i: 'drop', n: 'Mulch', d: r => `Water lasts ${20 * r}% longer.` },
  saver: { b: 'green', c: 1, r: 1, m: 3, p: ['thumb'], i: 'seed', n: 'Seed saver', d: r => `When you pick a plant, you get a seed back ${10 * r} times in a hundred more often.` },
  bunch: { b: 'green', c: 1, r: 2, m: 3, p: ['hoe'], i: 'purse', n: 'Tied with a ribbon', d: r => `Bettany pays ${8 * r}% more for your sprigs.` },
  pollen: { b: 'green', c: 2, r: 0, m: 3, p: ['mulch', 'saver'], i: 'bee', n: 'Bees\u2019 errands', d: r => `Two plants side by side make a new seed ${30 * r}% more often.` },
  armful: { b: 'green', c: 2, r: 1, m: 2, p: ['saver'], i: 'pile', n: 'An armful', d: r => `One time in four, ${r > 1 ? 'and then one time in four again, ' : ''}you pick a sprig more than there should be.` },
  brew: { b: 'green', c: 2, r: 2, m: 2, p: ['bunch', 'saver'], i: 'cup', n: 'Let it steep', d: r => `Your tea is ${20 * r}% stronger.` },
  forage: { b: 'green', c: 2, r: 3, m: 2, p: ['bunch'], i: 'glow', n: 'Forager', d: r => `You find glowcaps and other odd things in the mine ${30 * r}% more often.` },
  company: { b: 'green', c: 3, r: 0, k: 2, p: ['pollen'], i: 'pair', n: 'Good company', d: () => 'A plant grows 15% faster when something different grows right next to it.' },
  exotic: { b: 'green', c: 3, r: 1, m: 2, p: ['pollen', 'armful'], i: 'sun', n: 'Far from home', d: r => `Uncommon and rare plants grow ${12 * r}% faster.` },
  flowers: { b: 'green', c: 3, r: 2, m: 2, p: ['armful', 'brew'], i: 'bloom', n: 'A garden worth seeing', d: r => `While four different plants stand in flower in your garden, customers pay ${r}% more for everything.` },
  cup2: { b: 'green', c: 4, r: 1, k: 2, or: 'sill', p: ['exotic', 'flowers'], i: 'cup', n: 'A second cup', d: () => 'You can drink two different teas in one day.' },
  sill: { b: 'green', c: 4, r: 2, k: 2, or: 'cup2', p: ['exotic', 'flowers'], i: 'clock', n: 'Raised on the window sill', d: () => 'Everything you plant is a quarter grown already.' },
  trader: { b: 'green', c: 4, r: 3, m: 2, p: ['flowers', 'forage'], i: 'coins', n: 'A bouquet for the purser', d: r => `Everything on the Magpie costs you ${4 * r}% less.` },
  ever: { b: 'green', c: 5, r: 2, k: 3, cap: 1, p: ['cup2', 'sill', 'trader'], i: 'loop', n: 'Evergreen', d: () => 'When you pick a plant, it comes up again by itself. You never need a second seed for it.' },
  // ---------- enchanting ----------
  hand: { b: 'ench', c: 0, r: 1, m: 3, i: 'hand', n: 'A quiet hand', d: r => `You have ${9 * r}% more room for error in every step at the enchanting table.` },
  pinch: { b: 'ench', c: 0, r: 2, m: 3, i: 'dust', n: 'A pinch less', d: r => `Enchantments need ${12 * r}% less crushed stone.` },
  voice: { b: 'ench', c: 1, r: 0, m: 3, p: ['hand'], i: 'bell', n: 'A clear voice', d: r => `Every enchantment on what you wear is ${4 * r} points stronger.` },
  sprig: { b: 'ench', c: 1, r: 1, m: 2, p: ['hand', 'pinch'], i: 'leaf', n: 'Only the smoke', d: r => `${r > 1 ? 'Two times' : 'One time'} in five, the sprigs do not burn away, and you can use them again.` },
  bear: { b: 'ench', c: 1, r: 2, m: 3, p: ['pinch'], i: 'scale', n: 'Broad shoulders', d: r => `Every piece can bear ${6 * r}% more.` },
  pitch: { b: 'ench', c: 2, r: 0, m: 2, p: ['voice'], i: 'wave', n: 'Perfect pitch', d: r => `Two enchantments that belong together help each other ${5 * r} points more.` },
  truce: { b: 'ench', c: 2, r: 1, m: 2, p: ['voice', 'sprig', 'bear'], i: 'shake', n: 'A truce', d: r => `Elements that fight do each other ${25 * r}% less harm.` },
  hum: { b: 'ench', c: 2, r: 2, m: 2, p: ['sprig', 'bear'], i: 'purse', n: 'You can almost hear it', d: r => `What an enchantment adds to the price of a piece is ${20 * r}% more.` },
  nerve: { b: 'ench', c: 2, r: 3, m: 2, p: ['bear'], i: 'shield', n: 'Nerves of steel', d: r => `A piece with too much on it is ${20 * r}% less likely to break.` },
  smoke: { b: 'ench', c: 3, r: 0, k: 1, p: ['pitch', 'truce'], i: 'eye', n: 'Reading the smoke', d: () => 'Before you burn two plants, you can tell whether they are strong enough to show you anything.' },
  practice: { b: 'ench', c: 3, r: 1, k: 2, p: ['truce', 'hum'], i: 'first', n: 'Practice', d: () => 'You get better at an enchantment sooner: after two, four and eight times.' },
  attune: { b: 'ench', c: 3, r: 2, k: 1, p: ['hum'], i: 'bolt', n: 'It knows you', d: () => 'A piece with an enchantment on it does all it can from the moment you put it on.' },
  salvage: { b: 'ench', c: 3, r: 3, k: 1, p: ['nerve'], i: 'broom', n: 'Sweep it up', d: () => 'When a piece breaks at the table, you get the crushed stone and the sprigs back, too.' },
  pure: { b: 'ench', c: 4, r: 1, k: 2, or: 'wild', p: ['practice', 'smoke'], i: 'drop', n: 'One voice', d: () => 'When all the enchantments on a piece are of one element, each of them is 12 points stronger.' },
  wild: { b: 'ench', c: 4, r: 2, k: 2, or: 'pure', p: ['practice', 'attune'], i: 'swirl', n: 'Against the grain', d: () => 'A paradox is 15 points stronger, and 15% lighter to bear.' },
  still: { b: 'ench', c: 4, r: 3, m: 2, p: ['attune', 'salvage'], i: 'candle', n: 'By candlelight', d: r => `After dark, your enchantments turn out ${2 * r} points better.` },
  fourth: { b: 'ench', c: 5, r: 2, k: 3, cap: 1, p: ['pure', 'wild', 'still'], i: 'sigil', n: 'One more circle', d: () => 'Every piece has room for one more enchantment than your table allows.' },
  // ---------- the cellar under the engine room ----------
  hblow: { b: 'cellar', c: 0, r: 1, m: 3, i: 'hammer', n: 'Up, and down again', d: r => `The drop hammer works ${8 * r}% faster.` },
  hroll: { b: 'cellar', c: 0, r: 2, m: 3, i: 'layers', n: 'An even gap', hid: noClock, d: r => `The brass mill needs ${8 * r}% less copper and calamine.` },
  hhot: { b: 'cellar', c: 1, r: 0, m: 2, p: ['hblow'], i: 'thermo', n: 'Straight from the fire', d: r => `What the drop hammer makes is judged ${2 * r} points better.` },
  hcoal: { b: 'cellar', c: 1, r: 1, m: 2, p: ['hblow'], i: 'flame', n: 'Warm walls', d: r => `The machines in the cellar burn ${12 * r}% less coal.` },
  hsheet: { b: 'cellar', c: 1, r: 2, m: 2, p: ['hroll'], i: 'bars', n: 'Rolled twice', hid: noClock, d: r => `Sheets of brass from the mill are judged ${3 * r} points better.` },
  hhand: { b: 'cellar', c: 1, r: 3, m: 3, p: ['hroll'], i: 'cog', n: 'Small fingers', hid: noClock, d: r => `The assembler works ${8 * r}% faster.` },
  hcrate: { b: 'cellar', c: 2, r: 0, m: 2, p: ['hhot'], i: 'speech', n: 'A word with the sergeant', d: r => `${one[r]} more ${r > 1 ? 'pieces go' : 'piece goes'} from the crate every day.` },
  hblank: { b: 'cellar', c: 2, r: 1, m: 2, p: ['hhot', 'hcoal'], i: 'anvil', n: 'And one for me', d: r => `The hammer can rough out ${one[r].toLowerCase()} more of your own pieces every day. It needs the blocks for that.` },
  hwheel: { b: 'cellar', c: 2, r: 2, m: 2, p: ['hsheet', 'hhand'], i: 'watch', n: 'Count the teeth', hid: noClock, d: r => `The assembler can cut the wheels for ${one[r].toLowerCase()} more of your own clocks every day. It needs the cutting head for that.` },
  hshelf: { b: 'cellar', c: 2, r: 3, m: 2, p: ['hhand'], i: 'shop', n: 'Something for the window', hid: noClock, d: r => `${one[r]} more ${r > 1 ? 'clocks go' : 'clock goes'} from the shelf every day.` },
  hkeep: { b: 'cellar', c: 3, r: 0, m: 2, p: ['hcrate'], i: 'shield', n: 'Good enough for a captain', d: r => `The watch and the mining crews pay ${6 * r}% more.` },
  hslot: { b: 'cellar', c: 3, r: 1, m: 2, p: ['hcrate', 'hblank'], i: 'punch', n: 'A drawer full of cards', d: r => `The hammer and the assembler each have room for ${r > 1 ? 'two more cards' : 'one more card'}.` },
  hsave: { b: 'cellar', c: 3, r: 2, m: 2, p: ['hwheel'], i: 'broom', n: 'Not one sheet too many', hid: noClock, d: r => `One clock in ${r > 1 ? 'five' : 'ten'} from the assembler needs no brass at all.` },
  hface: { b: 'cellar', c: 3, r: 3, m: 2, p: ['hshelf'], i: 'smile', n: 'A friendly face', hid: noClock, d: r => `People pay ${6 * r}% more for the clocks on the shelf.` },
  hfine: { b: 'cellar', c: 4, r: 1, k: 2, or: 'hlean', p: ['hslot', 'hkeep'], i: 'target', n: 'No hurry', d: () => 'What the hammer roughs out for you and the wheels that the assembler cuts for you count as 85, and not as 75.' },
  hlean: { b: 'cellar', c: 4, r: 2, k: 2, or: 'hfine', p: ['hslot', 'hsave'], i: 'steam', n: 'All on one belt', d: () => 'The machines in the cellar need one measure of steam less between them.' },
  hjob: { b: 'cellar', c: 4, r: 3, m: 2, p: ['hslot', 'hface'], i: 'spark', n: 'One of its better days', d: r => `One piece in ${r > 1 ? 'five' : 'ten'} from the hammer or the assembler turns out 10 points better.` },
  hknow: { b: 'cellar', c: 5, r: 2, k: 3, cap: 1, p: ['hfine', 'hlean', 'hjob'], i: 'star', n: 'They know how you work', d: () => 'Everything that the hammer and the assembler make is judged 6 points better.' },
  // ---------- shared by two branches ----------
  both1: { b: 'mine', with: 'roam', k: 2, i: 'chest', n: 'Something sparkling', d: () => 'Every chest and strongbox has one more stone in it.' },
  both2: { b: 'roam', with: 'cut', k: 2, i: 'lens', n: 'A loupe on a string', d: () => 'Look at a gem in the rock, and you know its exact weight, how clear it is, and the best cut you have for it.' },
  both3: { b: 'cut', with: 'fire', k: 2, i: 'pair', n: 'Matching tones', d: () => 'Pieces whose stones suit their metal, with 85 or better for harmony, are worth 4% more.' },
  both4: { b: 'fire', with: 'bench', k: 2, i: 'bars', n: 'My own metal', d: () => 'Pieces made from a bar of 90 or better are worth 4% more.' },
  both5: { b: 'bench', with: 'sell', k: 2, i: 'speech', n: 'Let me tell you how I made it', d: () => 'When you serve them yourself, customers will pay up to 5% more for a piece judged 85 or better.' },
  both6: { b: 'sell', with: 'sale', k: 2, i: 'horn', n: 'As seen at Gaunt\u2019s', d: () => 'For two days after a lot of yours sells at auction, customers will pay up to 5% more.' },
  both7: { b: 'sale', with: 'folk', k: 2, i: 'letter', n: 'Old money', d: () => 'The morning after a lot of yours sells at auction, two rich people send you orders.' },
  both8: { b: 'folk', with: 'mine', k: 2, i: 'pick', n: 'Dug with my own hands', d: () => 'An order set with stones that you dug up yourself pays 8% more.' },
  both9: { b: 'folk', with: 'green', k: 2, i: 'gift', n: 'With a few flowers', d: () => 'If you have three sprigs of anything, they go along with your present, and it counts for a quarter more.' },
  both10: { b: 'green', with: 'ench', k: 2, i: 'glow', n: 'From my own garden', d: () => 'An enchantment needs one sprig less of each element.' },
  both27: { b: 'arms', with: 'cellar', k: 2, i: 'hammer', n: 'While the iron is hot', d: () => 'When you have finished a piece at the anvil, the drop hammer works twice as fast for two hours.' },
  both28: { b: 'cellar', with: 'tick', k: 2, i: 'claw', n: 'All paws on deck', d: () => 'Every clockwork animal that you leave at home helps in the cellar. Each one makes the machines there 3% faster, up to 15%.' },
  both29: { b: 'gear', with: 'cellar', k: 2, i: 'bars', n: 'Straight down the chute', d: () => 'The hammer and the assembler need a tenth less metal.' },
  // ---------- the forest (woodland.js, felling.js, wildlife.js) ----------
  surehand: { b: 'wild', c: 0, r: 0, m: 3, i: 'axe', n: 'Let the axe do it', d: r => `When you fell a tree, you have ${['', 'a little', 'clearly', 'a lot'][r]} more room to let go at the right moment.` },
  stack: { b: 'wild', c: 0, r: 1, m: 3, i: 'logs', n: 'Stacked properly', d: r => `Your sledge holds ${8 * r}% more logs.` },
  leafy: { b: 'wild', c: 0, r: 2, m: 3, i: 'leaf', n: 'Under the ferns', d: r => `You find ${10 * r}% more plants in the forest, and garden flowers that grow wild there have a seed head on them more often.` },
  edgeup: { b: 'wild', c: 1, r: 0, m: 3, p: ['surehand'], i: 'spark', n: 'A clean cut', d: r => `The logs that you bring home are judged ${3 * r} points better.` },
  longlegs: { b: 'wild', c: 1, r: 1, m: 2, p: ['stack'], i: 'boot', n: 'Used to the hills', d: r => `You walk ${4 * r}% faster in the forest.` },
  basket: { b: 'wild', c: 1, r: 2, m: 2, p: ['leafy'], i: 'coins', n: 'What the kitchens pay', d: r => `Gerda gets you ${10 * r}% more for berries, mushrooms and honey.` },
  trail: { b: 'wild', c: 1, r: 3, p: ['leafy'], i: 'compass', n: 'Reads the ground', d: () => 'Your compass in the forest shows places that are worth a look, when you are within thirty-five metres of them.' },
  lastlog: { b: 'wild', c: 2, r: 0, m: 3, p: ['edgeup'], i: 'logs', n: 'One more from the crown', d: r => `${9 * r} trees in a hundred give you one log more.` },
  axeease: { b: 'wild', c: 2, r: 1, m: 2, p: ['edgeup', 'longlegs'], i: 'axe', n: 'From the hips', d: r => `Every blow with your axe goes ${6 * r}% deeper.` },
  taproot: { b: 'wild', c: 2, r: 2, m: 2, p: ['basket'], i: 'sigil', n: 'With the root', d: r => `One wild plant for the enchanting table in ${r > 1 ? 'three' : 'six'} is big enough to count as two.` },
  pry: { b: 'wild', c: 2, r: 3, m: 3, p: ['trail'], i: 'chest', n: 'Look underneath as well', d: r => `Chests and hiding places in the forest hold ${12 * r}% more coin, and ${r > 2 ? 'a fifth' : r > 1 ? 'a seventh' : 'one in fourteen'} of them ${r > 1 ? 'have' : 'has'} an extra stone.` },
  burr: { b: 'wild', c: 3, r: 0, m: 2, p: ['lastlog'], i: 'ring', n: 'Worth the climb', d: r => `Every burr that you cut off a tree gives you ${r > 1 ? 'two more panels' : 'one more panel'} for inlay.` },
  bark: { b: 'wild', c: 3, r: 1, m: 3, p: ['axeease'], i: 'shield', n: 'Thick coat', d: r => `The animals of the forest hurt you ${7 * r}% less.` },
  bees: { b: 'wild', c: 3, r: 2, p: ['taproot'], i: 'bee', n: 'They know you', d: () => 'Wild bees don\u2019t sting you any more, and you always get one comb of honey more.' },
  oldring: { b: 'wild', c: 4, r: 0, k: 2, p: ['burr'], i: 'target', n: 'She trusts you', d: () => 'Gerda marks a sixth more trees for you on every trip.' },
  dawn: { b: 'wild', c: 4, r: 1, k: 2, or: 'late', p: ['burr', 'bark'], i: 'sun', n: 'While it is still cool', d: () => 'Between five and ten in the morning, every tree gives you one log more.' },
  late: { b: 'wild', c: 4, r: 2, k: 2, or: 'dawn', p: ['bark', 'bees'], i: 'moon', n: 'After the dew', d: () => 'After eight in the evening, every plant that you pick in the forest counts double.' },
  holdon: { b: 'wild', c: 4, r: 3, k: 2, p: ['bees', 'pry'], i: 'cart', n: 'The pony knows the way', d: () => 'If you are knocked out in the forest, you don\u2019t lose any logs.' },
  herd: { b: 'wild', c: 5, r: 2, k: 3, cap: 1, p: ['oldring', 'dawn', 'late', 'holdon'], i: 'claw', n: 'One of them', d: () => 'Boars, wolves and toads leave you alone, as long as you don\u2019t hit them first.' },
  // ---------- woodworking (joiner.js, craft_wood.js) ----------
  wline: { b: 'wood', c: 0, r: 0, m: 3, i: 'saw', n: 'Follow the line', d: r => `When you saw, you have ${12 * r}% more room on both sides of the line.` },
  wflat: { b: 'wood', c: 0, r: 1, m: 3, i: 'plane', n: 'Long strokes', d: r => `Every stroke with the plane takes off ${10 * r}% more.` },
  wyield: { b: 'wood', c: 0, r: 2, m: 3, i: 'logs', n: 'A thinner saw blade', d: r => `Your logs give you ${8 * r}% more boards.` },
  wjoin: { b: 'wood', c: 1, r: 0, m: 3, p: ['wline'], i: 'joint', n: 'It has to click', d: r => `When you cut joints, lay in inlay and put a piece together, you have ${12 * r}% more room for error.` },
  wturn: { b: 'wood', c: 1, r: 1, m: 3, p: ['wline', 'wflat'], i: 'swirl', n: 'Round and round', d: r => `At the lathe and when you hollow something out, you have ${12 * r}% more room for error.` },
  wsawn: { b: 'wood', c: 1, r: 2, m: 2, p: ['wflat', 'wyield'], i: 'spark', n: 'Straight from the log', d: r => `Boards that you saw are judged ${3 * r} points better.` },
  wroom: { b: 'wood', c: 1, r: 3, m: 2, p: ['wyield'], i: 'shop', n: 'Where do I put it all?', d: r => `Room for ${6 * r} more pieces on the shelves in the joinery, and for ${2 * r} more pieces of furniture in the shed.` },
  wcarve: { b: 'wood', c: 2, r: 1, m: 3, p: ['wjoin', 'wturn'], i: 'hand', n: 'A wider gouge', d: r => `When you carve, every cut is ${8 * r}% wider.` },
  wseason: { b: 'wood', c: 2, r: 2, m: 2, p: ['wsawn'], i: 'wind', n: 'Air between the boards', d: r => `Boards dry a night sooner, if your rack doesn\u2019t see to that already, and boards that are still damp spoil a piece ${40 * r}% less.` },
  worder: { b: 'wood', c: 2, r: 3, m: 2, p: ['wroom'], i: 'scroll', n: 'Word gets round', d: r => `Room for ${r > 1 ? 'two more orders' : 'one more order'} on the slate in the joinery, and people come into the front room ${10 * r}% sooner.` },
  wfin: { b: 'wood', c: 3, r: 0, m: 3, p: ['wcarve'], i: 'oil', n: 'A soft cloth', d: r => `When you rub in the oil, the cloth covers ${10 * r}% more.` },
  whumble: { b: 'wood', c: 3, r: 1, m: 2, p: ['wcarve', 'wseason'], i: 'heart', n: 'Honest wood', d: r => `Whatever you make of pine, birch, willow, alder, ash or oak is worth ${6 * r}% more.` },
  wpay: { b: 'wood', c: 3, r: 3, m: 3, p: ['worder'], i: 'coins', n: 'Made to measure', d: r => `Orders from the slate pay ${6 * r}% more.` },
  wfurn: { b: 'wood', c: 4, r: 1, k: 2, or: 'wfigure', p: ['wfin', 'whumble'], i: 'chair', n: 'It will outlive us', d: () => 'Furniture that you make is worth 8% more.' },
  wfigure: { b: 'wood', c: 4, r: 2, k: 2, or: 'wfurn', p: ['wfin', 'whumble'], i: 'eye', n: 'It looked at me', d: () => 'Everything that you carve is worth 7% more.' },
  wthrift: { b: 'wood', c: 4, r: 3, k: 2, p: ['wpay', 'whumble'], i: 'layers', n: 'Lay it out first', d: () => 'Everything that takes four boards or more takes one board less.' },
  wcap: { b: 'wood', c: 5, r: 2, k: 3, cap: 1, p: ['wfurn', 'wfigure', 'wthrift'], i: 'star', n: 'The smell of fresh wood', d: () => 'On a day on which you finish something made of wood that is judged 90 or better, people pay 10% more for everything wooden that you sell yourself.' },
  both30: { b: 'bench', with: 'wood', k: 2, i: 'gem', n: 'Stones in the grain', hid: noWood, d: () => 'Wooden pieces with stones in them are worth 5% more.' },
  both31: { b: 'tick', with: 'wood', k: 2, i: 'watch', n: 'Everything from one hand', hid: noWood, d: () => 'Clocks in a case that you made yourself are worth 5% more.' },
  both32: { b: 'sell', with: 'wood', k: 2, i: 'chair', n: 'Sit down, try it', hid: noWood, d: () => 'Anselm sells a quarter more from your front room while you are away.' },
  both33: { b: 'wild', with: 'wood', k: 2, i: 'tree', n: 'You know what is in it', d: () => 'Every second log that you saw gives you one board more.' },
  both34: { b: 'green', with: 'wild', k: 2, i: 'fork', n: 'A bag of leaf mould', hid: noForest, d: () => 'For a day after you have been in the forest, everything in your garden grows 15% faster.' },
  both35: { b: 'beast', with: 'wild', k: 2, i: 'sword', n: 'Fur, thorns or stone', hid: noForest, d: () => 'You hit a tenth harder in the forest.' },
  both36: { b: 'ench', with: 'wild', k: 2, i: 'sigil', n: 'Still fresh', hid: noForest, d: () => 'One time in three, a wild plant is not used up when you enchant something with it.' },
  both11: { b: 'ench', with: 'mine', k: 2, i: 'pick', n: 'It remembers the rock', d: () => 'A piece set only with stones that you dug up yourself can bear 12% more.' },
};
for (const id in SKILL) { const s = SKILL[id]; s.id = id; s.m ||= 1; s.k ||= 1; s.p ||= []; }
export const far = (s, L = ORDER) => { const a = L.indexOf(s.b), b = L.indexOf(s.with), d = Math.abs(a - b); return d !== 1 && d !== L.length - 1; }, /* shared, but the two do not stand next to each other */ inBranch = b => Object.values(SKILL).filter(s => s.b === b && !s.with), seenIn = b => inBranch(b).filter(s => !s.hid?.() || sk(s.id)), bridges = b => Object.values(SKILL).filter(s => s.with && (s.b === b || s.with === b));

// ---------- what you have ----------
export const bonus = { of: () => 0 }; // what you wear (wear.js), as a share: sk('w:dig') is .08 for 8%
export const sk = id => id[1] === ':' ? bonus.of(id.slice(2)) : S?.sk?.[id] || 0;
export const spent = b => { let n = 0; for (const id in S.sk) { const s = SKILL[id]; if (s && (!b || s.b === b && !s.with)) n += S.sk[id] * s.k; } return n; };
export const need = l => 95 + 36 * l; // experience from level l to the next one
const upTo = l => (l - 1) * (95 + 18 * l); // and from the start to level l
export const levelOf = x => Math.max(1, Math.floor((-77 + Math.sqrt(77 * 77 + 72 * (95 + (x || 0)))) / 36 + 1e-9)); // upTo(l) <= x, solved for l
export const level = () => levelOf(S.xp), into = () => { const l = level(); return { l, x: Math.round(S.xp - upTo(l)), n: need(l), f: (S.xp - upTo(l)) / need(l) }; };
export const pointsAt = (l, rank = 0) => l - 1 + Math.floor(l / 5) + rank; // one for each level, one more for every fifth, and one for each rank in the Guild
export const points = () => Math.max(0, pointsAt(level(), S.rank || 0) + (S.tw?.sp || 0) - spent()); // sp: earned in the rooms of the city (townlife.js)
// Why something cannot be learned yet, in words, or '' if it can.
export function lockOf(id) {
  const s = SKILL[id], r = sk(id); if (r >= s.m) return 'You know all of it'; if (s.hid?.()) return 'You have no use for this yet';
  if (s.with) { const L = [s.b, s.with].filter(b => spent(b) < LINK); if (L.length) return `Needs ${LINK} points in ${L.map(b => BRANCH[b].n).join(' and in ')}`; }
  else { const g = GATE[s.c]; if (spent(s.b) < g) return `Needs ${g} points in ${BRANCH[s.b].n}. You have ${spent(s.b)}`; if (s.p.length && !s.p.some(sk)) return `Needs ${s.p.filter(p => !SKILL[p].hid?.()).map(p => SKILL[p].n).join(' or ')} first`; }
  if (s.or && sk(s.or)) return `You chose ${SKILL[s.or].n} instead`;
  return points() < s.k ? s.k > 1 ? `Costs ${s.k} points` : 'You have no points to spend' : '';
}
export const canLearn = id => !lockOf(id), open = id => { const s = SKILL[id]; return sk(id) < s.m && !s.hid?.() && !(s.or && sk(s.or)) && (s.with ? spent(s.b) >= LINK && spent(s.with) >= LINK : spent(s.b) >= GATE[s.c] && (!s.p.length || s.p.some(sk))); };
export function learn(id) { if (lockOf(id)) return false; S.sk[id] = sk(id) + 1; changed('skill'); return true; }
export const respecCost = () => S.skd.free ? 0 : 60 * level(), respec = () => { if (!pay(respecCost())) return false; S.skd.free = 0; S.sk = {}; changed('skill'); return true; };

// ---------- experience ----------
let up = null; export const onLevel = f => { up = f; };
export function gain(n) { if (!S || !(n > 0)) return 0; const a = level(), q = n * (1 + .04 * sk('study')) * (1 + sk('w:learn')); S.xp += q; const b = level(); up?.(q, a, b); return q; }
export const XP = {
  ore: l => .55 * (1 + .2 * l), gem: (t, ct) => 5 + 2 * t + Math.min(8, ct), find: (k, l) => ({ box: 18, iron: 30, cache: 80, vault: 80, coffer: 60, camp: 24, geode: 20, shrine: 10, cart: 12, floor: 12 }[k] || 3) * (1 + .15 * l),
  melt: q => 20 + 25 * q, cut: (q, t) => 24 + 32 * q + 5 * t, make: (d, q) => (28 + (DESIGNS[d].arms ? 5.6 : 8) * Math.sqrt(DESIGNS[d].base)) * (.4 + q), sold: v => 6 * Math.log2(1 + Math.max(0, v) / 20),
  enchant: (t, q) => (26 + 14 * t) * (.4 + q), newDesign: 40, page: 60, newCut: 25, order: 35, lot: 12, favour: 45, rank: 160, friend: 30,
};
// Games that were begun before there were levels: what you have done already counts, all of it.
export function catchUp(old) { const t = S.stat, f = Object.values(S.folk || {}).reduce((a, q) => a + (q.lv || 0), 0), m = (S.played || 0) / 60, deeds = t.melted * 30 + t.cut * 40 + t.made * 85 + t.sold * 22 + t.mined / 9 + Object.keys(S.book || {}).length * 70 + (S.rank || 0) * XP.rank + f * XP.friend + Object.values(S.sq || {}).filter(q => q === 'done').length * XP.favour; return old ? Math.round(Math.max(deeds, 24 * m + .008 * m * m)) : 0; }

// ---------- what a finished piece or a cut stone gains from the hands that made it. Baked in, so that starting the tree again takes nothing away from it ----------
// it: the piece. o: {bar: its bar, n: how many of this pattern you have made, first: the first one today}. Returns [[why, share], ...]
export function pieceGains(it, o = {}) {
  const D = DESIGNS[it.design], L = [], add = (id, k) => { if (k > 0) L.push([SKILL[id].n, k]); }, g = it.gems || [], f = it.comp, big = Math.max(...Object.values(f)), sum = Object.values(f).reduce((a, b) => a + b, 0) || 1;
  if (D.wood) { // wood has its own branch, and the metal on it is only hinges
    const w = (id, k) => SKILL[id] && add(id, k * sk(id)); if (D.kind === 'Furniture') w('wfurn', .08); if (D.kind === 'Carving' || D.steps.includes('carve')) w('wfigure', .07); if (['pine', 'birch', 'ash', 'oak', 'willow', 'alder'].includes(it.wd)) w('whumble', .06); if (g.length) { w('both30', .05); add('fiddly', g.length > 2 ? .02 * sk('fiddly') : 0); add('match', g.length > 1 && g.every(q => q.gem === g[0].gem && q.cut === g[0].cut) ? .02 * sk('match') : 0); } else add('plain', .02 * sk('plain')); if (S.rel?.ring) L.push(['The first ring', .02]);
    if (o.first) add('slow', .12 * sk('slow')); if ((o.n || 0) >= 5) add('line', .04 * sk('line')); if (o.harmony >= .845) add('both3', .04 * sk('both3')); if (it.q >= .905) add('master', .1 * sk('master')); return L;
  }
  if (it.pat && !it.skip?.includes('engrave')) add('lines', .02 * sk('lines')); if (g.length > 2) add('fiddly', .02 * sk('fiddly')); if (!g.length) add('plain', .04 * sk('plain')); if (g.length > 1 && g.every(q => q.gem === g[0].gem && q.cut === g[0].cut)) add('match', .02 * sk('match'));
  if (D.arms) { if ((f.fe || 0) + (f.cu || 0) + (f.sn || 0) >= .5 * sum) add('watch', .1 * sk('watch')); if ((f.bs || 0) + (f.ri || 0) + (f.dk || 0) + (f.he || 0) >= .5 * sum) add('court2', .08 * sk('court2')); if (g.length) add('both15', .05 * sk('both15')); if (it.tw) add('twice', .1 * sk('twice')); }
  if (D.clk) { if (D.kind === 'Clock' || D.kind === 'Watch') add('kfine', .1 * sk('kfine')); else add('kstar', .14 * sk('kstar')); if (g.length) add('both24', .05 * sk('both24')); if (it.cs) add('both31', .05 * sk('both31')); }
  if (['Crown', 'Tiara', 'Regalia'].includes(D.kind)) add('show', .03 * sk('show')); if (it.inl) add('glitter', .02 * sk('glitter')); if (S.rel?.ring) L.push(['The first ring', .02]); if (['ms', 'eg', 'dk', 'co', 'mg', 'bs', 'ri', 'he'].reduce((a, m) => a + (f[m] || 0), 0) / sum >= .5) add('deepm', .03 * sk('deepm')); if (((f.ag || 0) + (f.cu || 0)) / sum >= .5) add('humble', .04 * sk('humble')); if (big / sum >= .9) add('purist', .06 * sk('purist')); else add('mixer', .06 * sk('mixer'));
  if (o.first) add('slow', .12 * sk('slow')); if ((o.n || 0) >= 5) add('line', .04 * sk('line')); if (o.bar?.star) add('star', .15); if ((o.bar?.q || 0) >= .895) add('both4', .04 * sk('both4')); if (o.harmony >= .845) add('both3', .04 * sk('both3')); if (it.q >= .905) add('master', .1 * sk('master')); return L;
}
export const stoneGains = (s, o = {}) => { const L = [], add = (id, k) => { if (k > 0) L.push([SKILL[id].n, k]); }; if (S.rel?.tear) L.push(['The tear over your wheel', .03]); if (s.quality >= .895) add('fire', .02 * sk('fire')); if (s.ct < 2) add('jewel', .12 * sk('jewel')); if (s.ct >= 4) add('boulder', .08 * sk('boulder')); if (s.cr && sk('round')) add('round', Math.pow(.86, -s.cr * .3 * sk('round')) - 1); if (o.first && s.quality >= .895) add('sign', .2 * sk('sign')); return L; };
export const total = L => 1 + L.reduce((a, q) => a + q[1], 0), bake = (x, L) => { const k = Math.round(total(L) * 1000) / 1000; if (k > 1) x.b = k; else delete x.b; return x; };
// Things that can be done once a day or once a week.
export const ready = (k, days = 1) => S.day - (S.skd[k] ?? -99) >= days, used = k => { S.skd[k] = S.day; if (!['known', 'house', 'evening'].includes(k) && Math.random() < sk('w:again')) { delete S.skd[k]; bonus.again?.(k); } }; // a watch can turn that back (enchant.js)
