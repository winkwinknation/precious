// The farm, in numbers: what can be grown, what it takes, what it's worth, and what can be built. The rules are in farm.js.
import { ING } from './foodstuff.js';
import { fair9 } from './state.js';

// n: what it's called. t: 1 to 4, when you know enough for it. f: its family (the same one twice on one strip is bad for the soil). d: days until it's ripe. y: how many a strip gives.
// sow: throw it, or set it one by one. cut: how it's brought in. p: what one is worth, if it isn't something for the kitchen already. re: it grows again from here on after the harvest. to: what the mill makes of it
const C = (n, t, f, d, y, sow, cut, o = {}) => ({ n, t, f, d, y, sow, cut, ...o });
export const CROP = {
  potato: C('Potatoes', 1, 'shade', 2.5, 780, 'set', 'dig', { a: 'Dig them up with the fork, and look twice. One always stays behind.' }),
  carrot: C('Carrots', 1, 'root', 2, 750, 'throw', 'pull', { a: 'They want loose earth, or they grow legs.' }),
  wheat: C('Wheat', 1, 'grain', 3, 1090, 'throw', 'scythe', { p: .85, to: 'flour', one: 'cup of wheat', a: 'Flour for bread, and straw for the animals.' }),
  lark: C('Lark wheat', 1, 'grain', 3.5, 960, 'throw', 'scythe', { p: 1.8, one: 'cup of lark wheat', sd: .6, a: 'The old kind, with a red beard. It grows as tall as a man, and it nearly died out.' }),
  hay: C('Hay', 1, 'pea', 2, 900, 'throw', 'scythe', { p: .5, re: .3, one: 'armful of hay', a: 'Grass and clover. Mow it, and it grows again. The animals eat it, and it’s good for the soil.' }),
  onion: C('Onions', 1, 'onion', 2.5, 750, 'set', 'pull', { a: 'Every kitchen needs them, every day.' }),
  cabbage: C('Cabbages', 1, 'cabbage', 3, 410, 'set', 'cut', { a: 'It takes its time, and then it feeds everybody.' }),
  turnip: C('Turnips', 1, 'cabbage', 1.5, 880, 'throw', 'pull', { a: 'Nobody’s favourite, but it grows nearly anywhere.' }),
  pea: C('Peas', 1, 'pea', 2, 560, 'set', 'pick', { a: 'They make the soil better instead of worse.' }),
  bean: C('Beans', 1, 'pea', 2.5, 580, 'set', 'pick', { a: 'They climb up poles, and they make the soil better.' }),
  lettuce: C('Lettuces', 1, 'leaf', 1, 630, 'set', 'cut', { a: 'Ready by tomorrow, and wilted three days later.' }),
  spinach: C('Spinach', 1, 'leaf', 1, 560, 'throw', 'cut', { a: 'One day, and you can cut it.' }),
  oats: C('Oats', 1, 'grain', 2.5, 920, 'throw', 'scythe', { a: 'For porridge, and for horses.' }),
  barley: C('Barley', 1, 'grain', 2.5, 920, 'throw', 'scythe', { a: 'For soup, and for every beer there is.' }),
  rye: C('Rye', 2, 'grain', 3, 1530, 'throw', 'scythe', { a: 'It stands taller than you do, and it doesn’t mind poor soil.' }),
  tomato: C('Tomatoes', 2, 'shade', 3, 850, 'set', 'pick', { a: 'Every plant gets a stake. Only pick the red ones.' }),
  corn: C('Corn', 2, 'grain', 3, 760, 'set', 'cut', { a: 'Two metres high. You can get lost in it.' }),
  beet: C('Beetroot', 2, 'root', 2, 1090, 'throw', 'pull', { a: 'You’ll have red hands until Sunday.' }),
  leek: C('Leeks', 2, 'onion', 3, 950, 'set', 'pull', { a: 'The deeper they stand, the more of them is white.' }),
  garlic: C('Garlic', 2, 'onion', 3, 850, 'set', 'pull', { a: 'When half of the leaves are yellow, it’s ready.' }),
  pumpkin: C('Pumpkins', 2, 'gourd', 4, 380, 'set', 'cut', { a: 'They want room, water, and a lot of dung.' }),
  sunflower: C('Sunflowers', 2, 'other', 3, 1020, 'set', 'cut', { p: 1.5, one: 'handful of sunflower seeds', a: 'The seeds go to the oil mill. The birds want them too.' }),
  mustard: C('Mustard', 2, 'cabbage', 2, 1090, 'throw', 'scythe', { a: 'A whole field of yellow. You can smell it from the road.' }),
  strawberry: C('Strawberries', 3, 'other', 2.5, 800, 'set', 'pick', { re: .45, sd: 3, a: 'Once they’re planted, they come again. Pick them before the blackbirds do.' }),
  cucumber: C('Cucumbers', 3, 'gourd', 2, 1480, 'set', 'pick', { hot: 1, a: 'They only grow under glass.' }),
  pepper: C('Sweet peppers', 3, 'shade', 3, 990, 'set', 'pick', { hot: 1, a: 'They only grow under glass. Usually they come by ship.' }),
  flax: C('Flax', 3, 'other', 3, 800, 'throw', 'scythe', { p: 3, one: 'handful of flax', a: 'It’s blue for one week. Then it’s linen.' }),
  sugarbeet: C('Sugar beet', 3, 'root', 3, 1190, 'throw', 'pull', { p: 2, one: 'sugar beet', to: 'sugar', a: 'Heavy, plain, and as sweet as anything.' }),
  hops: C('Hops', 3, 'vine', 4, 600, 'set', 'pick', { p: 4, one: 'handful of hops', re: .35, sd: 5, a: 'They climb up poles twice as high as you are. Every brewer wants them.' }),
  grape: C('Grapes', 4, 'vine', 4, 1140, 'set', 'pick', { re: .35, sd: 6, a: 'Vines take a while to pay for themselves, and then they don’t stop.' }),
  saffron: C('Saffron', 4, 'other', 4, 160, 'set', 'pick', { hot: 1, sd: 4, a: 'Three threads in every flower. You pick them out by hand, under glass.' }),
};
export const CK = Object.keys(CROP);
export const TIER = [0, 0, 5, 18, 40]; // how many harvests you need before you know enough
export const priceOf = k => CROP[k]?.p || GOODS[k]?.p || ING[k]?.p || 1;
// what the farm has besides crops (the animals and the workshops are in livestock.js)
export const GOODS = {
  straw: { n: 'Straw', one: 'armful of straw', p: .3 }, dung: { n: 'Dung', one: 'barrow of dung', p: 1.5 },
  goatmilk: { n: 'Goat’s milk', one: 'jug of goat’s milk', p: 2.4 }, wool: { n: 'Wool', one: 'hank of wool', p: 7 }, down: { n: 'Down', one: 'handful of down', p: 4 }, beeswax: { n: 'Beeswax', one: 'lump of beeswax', p: 5 },
  apple: { n: 'Apples' }, pear: { n: 'Pears' }, cherry: { n: 'Cherries' }, plum: { n: 'Plums' },
};
export const nameOf = k => CROP[k]?.n || GOODS[k]?.n || (ING[k] ? ING[k].n[1][0].toUpperCase() + ING[k].n[1].slice(1) : k);
export const TREES = { apple: { y: 90, d: 4 }, pear: { y: 75, d: 4 }, cherry: { y: 52, d: 4 }, plum: { y: 65, d: 4 } };

export const PRICE = fair9('farm', 24000);
// what can be built. lv: one entry for each step: [what it's called, crowns, what it does, how many boards take a third off the price]. need: which harvest count or building comes first
export const UP = {
  field: { n: 'Fields', lv: [['Mark out the second field', 15000, 'Six more strips, on the other side of the path.'], ['The third field', 52000, 'Six more strips behind the first field.'], ['The fourth field', 150000, 'Six more strips. That’s all the land there is.']] },
  barn: { n: 'The barn', lv: [['Mend the roof of the barn', 4200, 'Room for 16,000 instead of 6,000, and nothing gets wet any more.', 8], ['Put in a second floor', 26000, 'Room for 40,000.', 24], ['A barn like a church', 95000, 'Room for 120,000, and what lies in it stays fresh twice as long.', 60]] },
  well: { n: 'Water', lv: [['A pump and a bigger can', 3600, 'You water a strip in half the time.'], ['Pipes to every field', 42000, 'Every morning the fields get enough water to grow. Not as much as you would give them, but they never dry out.']] },
  plough: { n: 'The plough', lv: [['A plough made of iron', 4800, 'It goes deeper and stays in the line more easily. Two furrows are enough for a strip instead of three.'], ['Harness for the horse', 28000, 'The horse pulls the plough. One pass, and the strip is done.']] },
  scythe: { n: 'The scythe', lv: [['A new blade for the scythe', 3200, 'Each cut is wider.'], ['A scythe with a cradle', 21000, 'It lays the corn down in a row while you cut. Wider still.']] },
  compost: { n: 'Compost', lv: [['A compost heap', 1800, 'Everything that goes bad in your kitchen and your barn becomes good black earth. It also takes what you ruin on the stove.', 4]] },
  stand: { n: 'The farm stand', lv: [['A stand at the road', 7500, 'People who pass by buy from you all day long, and they pay a bit more than the market.', 10], ['A bigger stand with a roof', 36000, 'Sells more than twice as much a day.', 26]] },
  orchard: { n: 'The orchard', lv: [['Cut back the old fruit trees', 22000, 'Twelve old trees behind the house: apples, pears, cherries and plums. They bear fruit again every four days.']] },
  green: { n: 'The greenhouse', lv: [['Build a greenhouse', 68000, 'Three strips under glass. Everything grows twice as fast in there, and cucumbers, peppers and saffron only grow in there.']] },
  hen: { n: 'The henhouse', lv: [['A henhouse', 2600, 'Room for six hens or ducks. They lay every day.', 8], ['A bigger henhouse', 16000, 'Room for fourteen.', 20]] },
  sty: { n: 'The pigsty', lv: [['A pigsty', 5200, 'Room for four pigs. They eat nearly anything, and they grow fast.', 10], ['A second sty', 30000, 'Room for eight.', 20]] },
  fold: { n: 'The sheepfold', lv: [['A sheepfold', 6800, 'Room for six sheep or goats. For wool, milk and cheese.', 14], ['A longer sheepfold', 34000, 'Room for fourteen.', 30]] },
  byre: { n: 'The byre', lv: [['A byre', 12500, 'Room for three cows. They want to be milked every day.', 18], ['A bigger byre', 58000, 'Room for eight.', 44]] },
  stable: { n: 'The stable', lv: [['A stable', 9000, 'Room for a horse. A horse can pull the plough, and it takes your goods to the market itself, which pays a bit better.', 14], ['A second box', 24000, 'Room for two horses, so that nobody is lonely.', 24]] },
  bees: { n: 'The beehives', lv: [['Three beehives', 4200, 'By the orchard. Honey every few days, and the fruit trees and the fields nearby bear more.', 6], ['Five more beehives', 19000, 'Eight in all.', 14]] },
  silo: { n: 'The silo', lv: [['A silo', 12000, 'Room for a lot more feed, and it fills the racks by itself from what’s in the barn.', 18]] },
  dairy: { n: 'The dairy', lv: [['A dairy', 14500, 'A small house with a churn and a cheese press. Butter, cream and cheese are worth more than milk.', 14], ['A cellar under the dairy', 46000, 'Room for a lot of cheese to ripen, and you can make blue cheese.', 24]] },
  smoke: { n: 'The smokehouse', lv: [['A smokehouse', 8800, 'Pork turns into ham and bacon in it. They’re worth more, and they keep a lot longer.', 10]] },
  mill: { n: 'The windmill', lv: [['Mend the windmill', 38000, 'Two new sails and a door that opens. You grind your own flour, and yours is finer than what they sell in town.', 40]] },
  house: { n: 'The farmhouse', lv: [['Make the house fit to live in', 14000, 'A kitchen, a bed and a stove. You can cook and sleep here.', 16], ['Do up the whole house', 60000, 'A proper farmhouse kitchen with a big oven. Whoever sleeps here gets up well rested.', 40]] },
};
const MUCH = { flour: 1500, milk: 520, egg: 420, honey: 320 };
for (const u of Object.values(UP)) for (const l of u.lv) l[1] = fair9('farm', l[1]);
export const LOT = k => CROP[k]?.y || MUCH[k] || Math.max(8, Math.round(700 / priceOf(k))); // how many of it the market takes before the price goes down
export const STORE = [6000, 16000, 40000, 120000], SOLD = [0, 110, 280]; // room in the barn, and what the stand sells an hour (in what it's worth in the first year)
export const STARS = [0, 40, 150, 400, 900, 1800], STARN = ['Nobody has heard of it', 'People in Hollin End know it', 'A good name at the market', 'People ask for it by name', 'One of the best farms on this side of the river', 'The best farm anywhere near Caldmere'];
// who writes on the slate at the gate, and what they need. m: how much more they pay
export const WANT = {
  roz: { w: ['potato', 'onion', 'cabbage', 'carrot', 'leek', 'turnip', 'bean', 'barley', 'bacon', 'sausage', 'cheese'], m: 1.5, a: 'For the Drowned Lantern' }, dorcas: { w: ['wheat', 'rye', 'oats', 'pumpkin', 'apple', 'plum', 'sunflower', 'egg', 'butter'], m: 1.55, a: 'For the bakery' }, alban: { w: ['wheat', 'oats', 'barley', 'mustard', 'pea', 'bean', 'corn', 'sugarbeet', 'saffron', 'cheese', 'ham', 'honey', 'bluecheese'], m: 1.45, a: 'For the shop. I’ll weigh it again.' }, mina: { w: ['strawberry', 'cherry', 'pear', 'apple', 'cucumber', 'lettuce', 'cream', 'honey', 'egg', 'milk'], m: 1.6, a: 'For the Copper Kettle' }, posy: { w: ['tomato', 'lettuce', 'spinach', 'carrot', 'strawberry', 'beet', 'pumpkin', 'pepper', 'garlic'], m: 1.45, a: 'My cart was too small this morning' }, soraya: { w: ['potato', 'onion', 'cabbage', 'barley', 'turnip', 'flax', 'ham', 'wool', 'cheese'], m: 1.4, big: 2, a: 'For the crew, before we sail' }, agathe: { w: ['carrot', 'spinach', 'leek', 'oats', 'beet', 'garlic', 'milk', 'chicken', 'beeswax'], m: 1.5, a: 'For the infirmary' }, gudrun: { w: ['hay', 'straw', 'turnip', 'oats', 'corn'], m: 1.5, a: 'For my cows' }, hesper: { w: ['grape', 'pear', 'cherry', 'cucumber', 'flax', 'truffle', 'goatcheese'], m: 1.65, a: 'For a dinner. Only the best, please.' },
};