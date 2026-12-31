// What the brewhouse works with: grain, malt, hops, fruit, honey and herbs, every drink that can come of it, what can be built, and who orders what.
// Only lists. The rules are in brew.js, the rooms in brewroom.js, the work in brewwork.js, the pages in brewbook.js.

import { fair9 } from './state.js';
export const PRICE = fair9('brew', 26000), MUGS = 30, BOTTLES = 24; // a barrel holds 30 mugs, or fills 24 bottles

// ---------- what goes in ----------
// n: one, several. g: kind. p: what one costs in the first year. f: from your barn [what, how many of it make one]. l: from your larder [what, how many]. s: 1 the cart brings it, 0 you have to find, grow or make it. r: how well known you must be
const I = (a, b, g, p, c, o = {}) => ({ n: [a, b], g, p, c, s: 1, ...o });
export const STUFF = {
  barley: I('sack of barley', 'sacks of barley', 'grain', 26, [.72, .54, .26], { f: ['barley', 18] }), wheat: I('sack of wheat', 'sacks of wheat', 'grain', 30, [.80, .60, .30], { f: ['wheat', 24] }), rye: I('sack of rye', 'sacks of rye', 'grain', 30, [.55, .46, .30], { f: ['rye', 20] }), oats: I('sack of oats', 'sacks of oats', 'grain', 26, [.82, .72, .48], { f: ['oats', 18] }),
  pale: I('sack of pale malt', 'sacks of pale malt', 'malt', 40, [.80, .60, .28]), amber: I('sack of amber malt', 'sacks of amber malt', 'malt', 46, [.55, .28, .08]), dark: I('sack of dark malt', 'sacks of dark malt', 'malt', 48, [.09, .045, .025]), smoked: I('sack of smoked malt', 'sacks of smoked malt', 'malt', 54, [.46, .32, .18], { r: 1 }), wheatm: I('sack of wheat malt', 'sacks of wheat malt', 'malt', 46, [.86, .68, .38]), ryem: I('sack of rye malt', 'sacks of rye malt', 'malt', 46, [.52, .36, .18], { r: 1 }),
  hops: I('bag of hops', 'bags of hops', 'hop', 40, [.36, .46, .12], { f: ['hops', 7] }), finehop: I('bag of golden hops', 'bags of golden hops', 'hop', 64, [.58, .60, .16], { r: 2 }),
  sugar: I('bag of sugar', 'bags of sugar', 'sweet', 36, [.94, .92, .86], { f: ['sugarbeet', 12], l: ['sugar', 8] }), honey: I('crock of honey', 'crocks of honey', 'sweet', 56, [.80, .42, .05], { f: ['honey', 13], l: ['honey', 13] }),
  apple: I('crate of apples', 'crates of apples', 'fruit', 40, [.62, .12, .05], { f: ['apple', 20] }), pear: I('crate of pears', 'crates of pears', 'fruit', 46, [.60, .56, .14], { f: ['pear', 18] }), cherry: I('crate of cherries', 'crates of cherries', 'fruit', 52, [.35, .015, .03], { f: ['cherry', 14], l: ['cherry', 12] }), plum: I('crate of plums', 'crates of plums', 'fruit', 44, [.20, .05, .20], { f: ['plum', 15], l: ['plum', 13] }), grape: I('crate of blue grapes', 'crates of blue grapes', 'fruit', 56, [.10, .02, .12], { f: ['grape', 13] }), gwhite: I('crate of green grapes', 'crates of green grapes', 'fruit', 60, [.52, .60, .20], { r: 1 }),
  elder: I('basket of elderberries', 'baskets of elderberries', 'fruit', 34, [.05, .01, .06], { l: ['elder', 12] }), blackberry: I('basket of blackberries', 'baskets of blackberries', 'fruit', 40, [.07, .01, .06], { l: ['blackberry', 11] }), sloe: I('basket of sloes', 'baskets of sloes', 'fruit', 34, [.06, .06, .16], { l: ['sloe', 12], s: 0 }), strawberry: I('crate of strawberries', 'crates of strawberries', 'fruit', 56, [.62, .03, .03], { f: ['strawberry', 13] }), lemon: I('crate of lemons', 'crates of lemons', 'fruit', 56, [.90, .74, .10], { l: ['lemon', 10] }), pumpkin: I('crate of pumpkins', 'crates of pumpkins', 'fruit', 40, [.80, .32, .04], { f: ['pumpkin', 7] }),
  ginger: I('box of ginger', 'boxes of ginger', 'herb', 42, [.72, .54, .30], { l: ['ginger', 6] }), juniper: I('bag of juniper berries', 'bags of juniper berries', 'herb', 34, [.06, .07, .15]), spice: I('box of cinnamon and cloves', 'boxes of cinnamon and cloves', 'herb', 60, [.36, .16, .06]), root: I('bundle of sweet roots', 'bundles of sweet roots', 'herb', 32, [.42, .26, .14]), cocoa: I('bag of cocoa', 'bags of cocoa', 'herb', 70, [.16, .07, .035], { l: ['cocoa', 6], r: 2 }),
  elderf: I('basket of elderflowers', 'baskets of elderflowers', 'herb', 26, [.90, .88, .70]), mint: I('basket of mint', 'baskets of mint', 'herb', 20, [.10, .30, .08], { l: ['mint', 14] }), heather: I('basket of heather', 'baskets of heather', 'herb', 24, [.46, .22, .40]), spruce: I('basket of spruce tips', 'baskets of spruce tips', 'herb', 20, [.16, .34, .12]), rose: I('basket of rose petals', 'baskets of rose petals', 'herb', 34, [.72, .20, .28]), chili: I('string of chillies', 'strings of chillies', 'herb', 40, [.60, .03, .015], { l: ['chili', 6] }),
};
export const SK = Object.keys(STUFF);
export const GN = { grain: 'Grain', malt: 'Malt', hop: 'Hops', sweet: 'Sugar and honey', fruit: 'Fruit', herb: 'Herbs and spices' };

// malt: what you can make on the floor and in the drum: [out of what, how long in the drum, 0 to 1]
export const MALT = { pale: ['barley', .22], amber: ['barley', .52], dark: ['barley', .84], smoked: ['barley', .38, 1], wheatm: ['wheat', .24], ryem: ['rye', .30] };

// ---------- yeast ----------
export const YEAST = {
  ale: { n: 'Ale yeast', d: 'It works warm and fast, and it climbs out of the tun if you let it.', p: 0 }, wine: { n: 'Wine yeast', d: 'It works slowly, and doesn’t stop until the sugar is gone.', p: 160 },
  lager: { n: 'Cellar yeast', d: 'It only works in the cold, right at the bottom, and very quietly.', p: 520, r: 2 }, wild: { n: 'Wild yeast', d: 'It came in through the window. Nobody knows what it will do.', p: 0, s: 0 },
};

// ---------- the drinks ----------
// t: beer cider wine mead spirit soft. l: how hard, 1 to 6. i: what goes into six barrels. y: which yeast. d: days in the tun. v: what a mug is worth in the first year
// a: what lying in the barrel does: [days until it's at its best, how much better it gets by then, days after which it goes downhill (0: never)]
// e, h: what it does for you when you drink it, and for how many hours. s: how you learn it. of: for spirits: what is distilled
const B = (n, t, l, i, y, d, v, col, foam, a, e, h, s, txt, o = {}) => ({ n, t, l, i, y, d, v, col, foam, a, e, h, s, d9: txt, w: { beer: 'mash boil yeast', cider: 'press yeast', wine: 'press yeast', mead: 'mix yeast', spirit: 'still', soft: 'mix' }[t].split(' '), al: t !== 'soft', ...o });
export const BREW = {
  // beer
  ale: B('Small ale', 'beer', 1, { pale: 2, hops: 1 }, 'ale', 1, 6, [.62, .34, .06], 1, [1, .04, 7], [['trip', .6]], 7, 'start', 'Light and a little bitter. People drink it with their food, from morning to night.', { p: 'small ales' }),
  palea: B('Pale ale', 'beer', 1, { pale: 3, hops: 2 }, 'ale', 2, 8, [.70, .38, .07], 1, [2, .06, 9], [['dig', .7]], 8, 'start', 'Clear, golden, and bitter at the end. It’s what the harbour drinks after work.', { p: 'pale ales' }),
  bitter: B('Harbour bitter', 'beer', 2, { pale: 2, amber: 1, hops: 3 }, 'ale', 2, 9.5, [.46, .17, .025], .9, [2, .08, 10], [['mighty', .8]], 8, 'folk', 'Red-brown and very bitter. Dock workers won’t drink anything else.', { p: 'bitters' }),
  wheat: B('Wheat beer', 'beer', 2, { pale: 1, wheatm: 2, hops: 1 }, 'ale', 2, 9.5, [.86, .62, .24], 1.5, [1, .04, 7], [['swift', .8]], 8, 'book', 'Cloudy, with a head like a pillow. You don’t filter it. That’s how it’s meant to look.', { p: 'wheat beers' }),
  stout: B('Dark beer', 'beer', 2, { pale: 2, dark: 1, hops: 2 }, 'ale', 2, 10.5, [.055, .026, .015], 1.2, [3, .10, 14], [['mighty', .9]], 9, 'book', 'Nearly black, with a thick head. It tastes of roasted malt.', { p: 'dark beers' }),
  ninth: B('The ninth', 'beer', 4, { pale: 2, dark: 1, honey: 1, ginger: 1, hops: 1 }, 'ale', 3, 25, [.075, .030, .013], 1.2, [4, .22, 24], [['heat', 1.4], ['charm', 1.1]], 12, 'story', 'Good and dark, with something warm under it. Two people needed sixty years to have the idea.', { p: 'beers of a kind that nobody else makes' }),
  porter: B('Night porter', 'beer', 3, { pale: 2, amber: 1, dark: 1, hops: 2 }, 'ale', 3, 13, [.075, .028, .012], 1.1, [4, .16, 18], [['bag', 1]], 10, 'find', 'Named after the people who carry things at night, and who need it.', { p: 'porters' }),
  smoke: B('Smoked beer', 'beer', 3, { smoked: 2, pale: 1, hops: 2 }, 'ale', 3, 13, [.36, .14, .03], 1, [4, .14, 18], [['heat', 1.1]], 10, 'find', 'It tastes like ham, and smells like an evening by the fire. You either love it or you don’t.', { p: 'smoked beers' }),
  ryeb: B('Red rye beer', 'beer', 3, { ryem: 2, amber: 1, hops: 2 }, 'ale', 3, 12.5, [.38, .10, .03], .9, [3, .12, 14], [['foot', 1]], 9, 'find', 'Dry and peppery. Rye sticks to everything, and most of all to your paddle.', { p: 'rye beers' }),
  honeyb: B('Honey ale', 'beer', 3, { pale: 2, honey: 1, hops: 1 }, 'ale', 3, 13, [.80, .46, .08], 1, [3, .12, 14], [['charm', 1.1]], 9, 'try', 'It smells of a whole meadow, and it isn’t even sweet.', { p: 'honey ales' }),
  oatst: B('Oat stout', 'beer', 3, { pale: 2, dark: 1, oats: 1, hops: 1 }, 'ale', 3, 14, [.045, .02, .012], 1.4, [3, .12, 16], [['steady', 1.1]], 10, 'find', 'As soft as cream. They used to give it to people who were getting over an illness.', { p: 'oat stouts' }),
  spruceb: B('Spruce beer', 'beer', 2, { pale: 2, spruce: 2 }, 'ale', 2, 11, [.60, .40, .10], .8, [2, .06, 10], [['calm', 1]], 9, 'folk', 'The forest people brew it without hops, with the young tips of the spruces.', { p: 'spruce beers' }),
  heatherb: B('Heather ale', 'beer', 4, { pale: 2, heather: 2, honey: 1 }, 'ale', 3, 17, [.70, .40, .12], .8, [4, .18, 16], [['luck', 1.3]], 11, 'hidden', 'The oldest beer that there is. Somebody told the bees, and nobody else.', { p: 'heather ales' }),
  pumpb: B('Pumpkin ale', 'beer', 4, { pale: 2, pumpkin: 2, spice: 1, hops: 1 }, 'ale', 3, 17, [.72, .28, .04], 1, [3, .12, 12], [['price', 1.1]], 10, 'hidden', 'It’s orange, it smells like cake, and it’s gone before the leaves are off the trees.', { p: 'pumpkin ales' }),
  cocoab: B('Chocolate stout', 'beer', 4, { pale: 2, dark: 2, cocoa: 1, hops: 1 }, 'ale', 4, 20, [.035, .014, .01], 1.3, [5, .20, 24], [['swift', 1.3]], 11, 'hidden', 'Black, bitter and velvety. It comes with a small spoon, for the foam.', { p: 'chocolate stouts' }),
  lager: B('Cellar lager', 'beer', 4, { pale: 3, finehop: 2 }, 'lager', 4, 17, [.84, .58, .14], 1.1, [6, .24, 20], [['keen', 1.3]], 11, 'book2', 'It lies in the cold and does nothing for days. Then it’s so clear that you can read through it.', { p: 'lagers' }),
  sourb: B('Cherry sour', 'beer', 5, { wheatm: 2, cherry: 2 }, 'wild', 5, 24, [.42, .03, .04], .8, [8, .40, 0], [['charm', 1.5]], 12, 'hidden', 'It went wrong, somebody drank it anyway, and now people come from far away for it.', { p: 'cherry sours' }),
  strong: B('Winter strong', 'beer', 5, { pale: 4, amber: 2, honey: 1, hops: 2 }, 'ale', 5, 26, [.28, .08, .02], .7, [12, .55, 0], [['mighty', 1.6]], 13, 'find', 'It’s brewed when the leaves fall and opened when it snows. Small glasses, please.', { p: 'winter strongs' }),
  // cider and wine
  cider: B('Cider', 'cider', 1, { apple: 4 }, 'wine', 2, 9, [.78, .52, .12], .35, [3, .10, 14], [['foot', .7]], 8, 'folk', 'Only apples, and time. The ugly ones make the best cider.', { p: 'ciders' }),
  cherryc: B('Cherry cider', 'cider', 2, { apple: 3, cherry: 1 }, 'wine', 2, 13, [.60, .10, .06], .4, [3, .10, 14], [['charm', .9]], 9, 'try', 'Pink, and much stronger than it looks.', { p: 'cherry ciders' }),
  perry: B('Sparkling perry', 'cider', 4, { pear: 4, sugar: 1 }, 'wine', 4, 24, [.86, .70, .34], .5, [6, .24, 40], [['charm', 1.4]], 11, 'book2', 'Pears, and a great many small bubbles. For people with something to celebrate.', { p: 'glasses of sparkling perry', g: 'wine' }),
  wine: B('Red wine', 'wine', 3, { grape: 5 }, 'wine', 4, 19, [.20, .010, .03], 0, [12, .60, 0], [['steady', 1.1]], 11, 'book', 'Blue grapes with their skins on. Young it’s only good, old it’s something else.', { p: 'glasses of red wine', g: 'wine', tr: 1 }),
  white: B('White wine', 'wine', 3, { gwhite: 5 }, 'wine', 4, 19, [.86, .74, .32], 0, [8, .40, 0], [['keen', 1.1]], 11, 'book', 'You press them at once, and throw the skins to the pigs.', { p: 'glasses of white wine', g: 'wine', tr: 1 }),
  pinkw: B('Pink wine', 'wine', 3, { grape: 2, gwhite: 3 }, 'wine', 4, 20, [.84, .34, .28], 0, [5, .20, 40], [['swift', 1.1]], 10, 'try', 'One night on the skins, no longer. It’s the colour of the harbour in the evening.', { p: 'glasses of pink wine', g: 'wine', tr: 1 }),
  elderw: B('Elderberry wine', 'wine', 2, { elder: 3, sugar: 2 }, 'wine', 3, 15, [.12, .008, .06], 0, [8, .40, 0], [['guard', 1]], 11, 'folk', 'Every grandmother in Caldmere has a bottle of it in the cupboard. For the cough.', { p: 'glasses of elderberry wine', g: 'wine' }),
  plumw: B('Plum wine', 'wine', 3, { plum: 4, sugar: 1 }, 'wine', 3, 17, [.36, .06, .12], 0, [7, .32, 0], [['bag', 1.1]], 11, 'try', 'Sweet, heavy, and dark red. It sticks to the glass.', { p: 'glasses of plum wine', g: 'wine' }),
  sparkw: B('Caldmere sparkling', 'wine', 6, { gwhite: 5, sugar: 1, elderf: 1 }, 'wine', 6, 44, [.90, .76, .38], .5, [14, .70, 0], [['price', 1.7]], 14, 'hidden', 'It goes on working in the bottle. Point it away from the chandelier.', { p: 'glasses of sparkling wine', g: 'wine', tr: 1 }),
  // honey
  mead: B('Mead', 'mead', 2, { honey: 3 }, 'wine', 3, 17, [.86, .54, .10], 0, [8, .40, 0], [['guard', 1.1]], 11, 'folk', 'Honey and water. It’s older than beer, and older than bread.', { p: 'glasses of mead', g: 'wine' }),
  spicem: B('Spiced mead', 'mead', 3, { honey: 3, spice: 1 }, 'wine', 4, 23, [.66, .32, .06], 0, [8, .40, 0], [['heat', 1.4]], 12, 'find', 'You drink it hot, in winter, holding the mug with both hands.', { p: 'glasses of spiced mead', g: 'wine' }),
  berrym: B('Berry mead', 'mead', 3, { honey: 3, blackberry: 2 }, 'wine', 4, 24, [.34, .02, .10], 0, [7, .34, 0], [['luck', 1.3]], 12, 'try', 'Dark blue in the barrel, and red against the light.', { p: 'glasses of berry mead', g: 'wine' }),
  // spirits
  gin: B('Juniper gin', 'spirit', 3, { juniper: 2, lemon: 1 }, null, 0, 38, [.90, .92, .92], 0, [2, .05, 0], [['keen', 1.5]], 10, 'book2', 'Juniper, lemon peel, and a very clean pot.', { p: 'glasses of gin', g: 'shot', of: ['ale', 'palea'] }),
  brandy: B('Apple brandy', 'spirit', 4, {}, null, 0, 40, [.70, .32, .05], 0, [16, 1.0, 0], [['heat', 1.6]], 12, 'book2', 'A whole barrel of cider goes into a few bottles. All of the autumn is still in there.', { p: 'glasses of apple brandy', g: 'shot', of: ['cider', 'cherryc'] }),
  plumb: B('Plum brandy', 'spirit', 4, {}, null, 0, 62, [.92, .90, .84], 0, [10, .45, 0], [['guard', 1.6]], 12, 'folk', 'Clear as water. Smell it first, carefully.', { p: 'glasses of plum brandy', g: 'shot', of: ['plumw'] }),
  whisky: B('Oak whisky', 'spirit', 5, {}, null, 0, 44, [.62, .26, .04], 0, [24, 1.6, 0], [['mighty', 1.8]], 13, 'find', 'On the first day it’s hard to drink. The barrel does all the rest, and it takes its time.', { p: 'glasses of whisky', g: 'shot', of: ['ale', 'smoke', 'ryeb'] }),
  bittersp: B('The abbot’s bitter', 'spirit', 5, { heather: 1, mint: 1, spice: 1, root: 1, honey: 1 }, null, 0, 62, [.24, .16, .03], 0, [8, .30, 0], [['trip', 1.8]], 13, 'find', 'Twenty-one herbs, it says on the label. You’ve counted five.', { p: 'glasses of bitter', g: 'shot', of: ['ale', 'palea', 'wine', 'white'] }),
  sloeg: B('Sloe gin', 'spirit', 4, { juniper: 1, sloe: 2, sugar: 1 }, null, 0, 58, [.36, .015, .08], 0, [8, .40, 0], [['luck', 1.6]], 12, 'try', 'You prick every sloe with a needle. Every single one.', { p: 'glasses of sloe gin', g: 'shot', of: ['ale', 'palea'] }),
  // without alcohol
  lemon: B('Lemonade', 'soft', 1, { lemon: 2, sugar: 1 }, null, 0, 6, [.86, .74, .30], 0, [0, 0, 4], [['swift', .6]], 6, 'start', 'Lemons, sugar and cold water from the well.', { p: 'lemonades' }),
  applej: B('Apple juice', 'soft', 1, { apple: 4 }, null, 0, 6.5, [.72, .42, .08], 0, [0, 0, 5], [['foot', .6]], 6, 'start', 'Straight from the press, cloudy and sweet.', { p: 'apple juices', w: ['press'] }),
  gingerb: B('Ginger beer', 'soft', 2, { ginger: 2, sugar: 1, lemon: 1 }, null, 0, 10, [.80, .66, .36], .5, [1, .04, 8], [['heat', .9]], 8, 'book', 'It bites, and it’s good for your stomach. There’s no beer in it at all.', { p: 'ginger beers' }),
  rootb: B('Root beer', 'soft', 2, { root: 2, sugar: 1, spice: 1 }, null, 0, 11, [.13, .05, .02], 1, [1, .04, 9], [['bag', .9]], 8, 'find', 'Dark and foamy, and any child in town can tell you who sells it.', { p: 'root beers' }),
  elderl: B('Elderflower water', 'soft', 2, { elderf: 2, sugar: 1, lemon: 1 }, null, 0, 10, [.92, .88, .60], .2, [0, 0, 6], [['calm', .9]], 8, 'folk', 'The flowers have to be picked on a dry morning, before the bees have had them all.', { p: 'elderflower waters' }),
  mintl: B('Mint lemonade', 'soft', 2, { lemon: 2, mint: 1, sugar: 1 }, null, 0, 10, [.70, .78, .36], 0, [0, 0, 4], [['swift', .9]], 7, 'try', 'Colder than cold.', { p: 'mint lemonades' }),
  rosel: B('Rose lemonade', 'soft', 3, { lemon: 2, rose: 1, sugar: 1 }, null, 0, 13, [.90, .46, .42], 0, [0, 0, 4], [['charm', 1.1]], 8, 'try', 'Pink, sweet and slightly silly. It sells itself.', { p: 'rose lemonades' }),
  spicea: B('Spiced apple', 'soft', 3, { apple: 3, spice: 1, honey: 1 }, null, 0, 13, [.58, .24, .04], 0, [1, .04, 8], [['trip', 1.1]], 9, 'try', 'You drink it hot. On a cold evening the whole street smells of it.', { p: 'spiced apples', w: ['press', 'mix'] }),
};
export const BK = Object.keys(BREW);
export const TYPE = { beer: 'Beer', cider: 'Cider', wine: 'Wine', mead: 'Mead', spirit: 'Spirits', soft: 'Without alcohol' };
export const WORK = { mash: 'Mash', boil: 'Boil', press: 'Press', mix: 'Mix', yeast: 'Add the yeast', still: 'Distil', fill: 'Fill the barrels', malt: 'Malt', tend: 'Look after it' };
export const WT = { mash: .30, boil: .30, press: .46, mix: .46, yeast: .18, still: .6, tend: .16, fill: .10 };

// ---------- what can be built ----------
// [name, cost, what it says, wood in boards]
export const UP = {
  kettle: { n: 'The kettle', ic: 'kettle', lv: [['A larger kettle', 9000, 'Eight barrels at a time and not six.'], ['A copper kettle with a dome', 42000, 'Eleven barrels at a time.'], ['The great copper', 260000, 'Fifteen barrels at a time.']] },
  tuns: { n: 'Fermenting tuns', ic: 'tun', lv: [['A third tun', 5200, 'So that three brews can work at the same time.', 24], ['A fourth and a fifth tun', 21000, 'Five brews at the same time.', 48], ['Two more tuns', 98000, 'Seven brews at the same time.', 60]] },
  cellar: { n: 'The cellar', ic: 'cask', lv: [['Racks along the walls', 6400, 'Room for 36 barrels and not 18.', 20], ['The second vault', 38000, 'Room for 72 barrels.', 40], ['The long vault', 210000, 'Room for 140 barrels, and it’s so quiet down there that everything ripens faster.', 80]] },
  press: { n: 'The press', ic: 'press', lv: [['A basket press', 4800, 'For apples, pears and grapes. Then you can make cider and wine.', 16], ['A press with two baskets', 46000, 'You get a fifth more juice out of the same fruit.', 30]] },
  malt: { n: 'The malting floor', ic: 'rake', lv: [['A floor and a drum', 5600, 'You can turn barley, wheat and rye into malt yourself. Your own malt costs half as much, and it’s better.', 12]] },
  still: { n: 'The still', ic: 'still', lv: [['A copper still', 28000, 'Turns wine, cider and beer into something much stronger. There’s much less of it afterwards.'], ['A second copper', 190000, 'Everything is distilled twice, and you lose less of it.']] },
  bottle: { n: 'Bottling bench', ic: 'bottle', lv: [['A bottling bench', 7600, 'Bottles last longer, people pay more for them, and there’s a label on them with your name.', 10]] },
  ice: { n: 'The ice cellar', ic: 'ice', lv: [['An ice cellar under the yard', 34000, 'Your tuns stay cool, even in summer. Without it there’s no lager, and everything else turns out better as well.']] },
  front: { n: 'The front of the house', ic: 'sign', lv: [['Fresh paint, and a sign', 3800, 'So that people can see that somebody is brewing here again.'], ['Lamps, flowers and a dray', 24000, 'A cart with your name on it stands in front of the gate. People order a little more.']] },
};
for (const u of Object.values(UP)) for (const l of u.lv) l[1] = fair9('brew', l[1]);
export const BATCH = [6, 8, 11, 15], TUNS = [2, 3, 5, 7], RACK = [18, 36, 72, 140];
export const STARS = [0, 40, 130, 320, 700, 1500], STARN = ['Nobody has heard of it', 'Known on the quay', 'Known all over Caldmere', 'People ask for it by name', 'One of the best in the country', 'They talk about it on the other side of the sea'];

// ---------- who orders something ----------
// n: what it says on the slate. w: what they want ('@beer' anything of that kind). m: what they pay on top. b: how many barrels at least and at most
export const WANT = {
  roz: { n: 'The Drowned Lantern', w: ['bitter', 'palea', 'stout', 'porter', 'cider', 'smoke'], m: 1.45, b: [2, 5] }, mina: { n: 'The Copper Kettle', w: ['lemon', 'elderl', 'gingerb', 'mintl', 'rosel', 'spicea', 'applej'], m: 1.6, b: [1, 3] },
  bram: { n: 'The miners’ hall', w: ['ale', 'palea', 'bitter', 'ryeb', 'stout'], m: 1.4, b: [3, 6] }, osmund: { n: 'The chapel', w: ['wine', 'mead', 'elderw'], m: 1.5, b: [1, 2] }, ottoline: { n: 'The playhouse', w: ['perry', 'sparkw', 'pinkw', 'white', 'rosel'], m: 1.6, b: [1, 3] },
  pell: { n: 'The council', w: ['wine', 'white', 'sparkw', 'brandy', 'whisky'], m: 1.6, b: [1, 2] }, agathe: { n: 'The infirmary', w: ['elderl', 'gingerb', 'oatst', 'elderw', 'plumb'], m: 1.45, b: [1, 2] }, soraya: { n: 'The trading ship', w: ['whisky', 'gin', 'brandy', 'strong', 'lager', 'rootb'], m: 1.55, b: [2, 5] },
  berit: { n: 'Low Alder', w: ['spruceb', 'heatherb', 'ale', 'mead', 'spicem'], m: 1.5, b: [2, 4] }, bettany: { n: 'Bettany Reeve', w: ['lemon', 'elderl', 'rosel'], m: 1.5, b: [1, 1] }, tobit: { n: 'The lighthouse', w: ['ale', 'bitter', 'rootb', 'gingerb', 'whisky'], m: 1.45, b: [1, 3] },
};
