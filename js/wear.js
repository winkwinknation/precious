// What you wear, and what it does for you. Every metal and every stone has a bonus of its own; size, workmanship and the slot decide how strong it is.
// One budget for everything: each bonus has a ceiling and comes closer to it ever more slowly, so that eight pieces of one kind never beat a good mixture, and nothing here can ever add up to what a branch of skills does.
// Anywhere in the game, sk('w:dig') is the bonus as a share: .08 for 8%.
import { S, DESIGNS, GEMS, METALS, MK, alloy, onChange, hardOf, changed } from './state.js';
import { meleeSlots } from './designs.js'; import { BLENDS } from './blends.js';
import { clamp } from './core.js';
import { bonus, sk } from './skills.js';
import { folded$psPow as psPow } from './core.js'; import { ARMS, isArms, armsSlot, blowOf, plateOf, weightOf, lessHurt } from './arms.js'; import { BOWS, isBow, blowOfBow, linesOf } from './longbow.js';

// ---------- the bonuses ----------
// u: what one plain piece of strength 1 gives, in hundredths. cap: the ceiling. w: where it counts. t: in words
const pc = v => v >= 9.95 ? String(Math.round(v)) : String(Math.round(v * 10) / 10);
export const STAT = {
  dig: { u: 2, cap: 14, w: 'mine', n: 'Digging', t: v => `You dig ${v}% faster` },
  mighty: { u: 2.2, cap: 15, w: 'mine', n: 'Mighty blows', t: v => `${v} blows in a hundred bring down twice the rock` },
  keen: { u: 6, cap: 42, w: 'mine', n: 'Careful chisel', t: v => `A slip of the chisel does ${v}% less harm` },
  carat: { u: 1.2, cap: 8, w: 'mine', n: 'Heavier gems', t: v => `Gems in the rock are ${v}% heavier` },
  clear: { u: .8, cap: 5, w: 'mine', n: 'Clearer gems', t: v => `Gems in the rock are ${v} points clearer` },
  coin: { u: 5, cap: 35, w: 'mine', n: 'Finding coins', t: v => `${v}% more coins in everything you open` },
  luck: { u: 3, cap: 20, w: 'mine', n: 'Luck', t: v => `Rare finds and lost drawings turn up ${v}% more often` },
  lamp: { u: 6, cap: 40, w: 'mine', n: 'Light', t: v => `Your lamp is ${v}% brighter` },
  bag: { u: 3.5, cap: 25, w: 'mine', n: 'Strong back', t: v => `Your bag holds ${v}% more` },
  trip: { u: 4, cap: 25, w: 'mine', n: 'Long shifts', t: v => `Time underground passes ${v}% slower` },
  foot: { u: 1.8, cap: 12, w: 'mine', n: 'Quick feet', t: v => `You walk ${v}% faster, above ground and below` },
  heat: { u: 5, cap: 30, w: 'work', n: 'Hot fire', t: v => `Your furnace melts ${v}% faster` },
  pour: { u: 5, cap: 30, w: 'work', n: 'Smooth pour', t: v => `The green band is ${v}% wider when you pour` },
  steady: { u: 3, cap: 20, w: 'work', n: 'Steady hands', t: v => `Mistakes at the bench count ${v}% less` },
  swift: { u: 2.5, cap: 17, w: 'work', n: 'Nimble fingers', t: v => `Everything at the bench goes ${v}% faster` },
  touch: { u: .35, cap: 2.4, w: 'work', n: 'Finer work', t: v => `Everything you make is judged ${v} points better` },
  wheel: { u: 3, cap: 20, w: 'work', n: 'A sure eye', t: v => `The green band is ${v}% wider at the wheel, and you cut by heart ${Math.round(v * 2) / 10} points better` },
  spin: { u: 3.5, cap: 24, w: 'work', n: 'Fast wheel', t: v => `Your wheel cuts ${v}% faster` },
  keep: { u: .6, cap: 4, w: 'work', n: 'Less waste', t: v => `Stones keep ${v}% more of their weight when you cut them` },
  melee: { u: 6, cap: 40, w: 'work', n: 'Useful scraps', t: v => `${v}% more small stones from the off-cuts` },
  time: { u: 2.5, cap: 16, w: 'work', n: 'Long days', t: v => `Work takes ${v}% less of the day` },
  price: { u: 1, cap: 7, w: 'trade', n: 'Good prices', t: v => `Customers pay ${v}% more` },
  charm: { u: 2.2, cap: 15, w: 'trade', n: 'Charm', t: v => `The first price a customer offers is ${v}% higher` },
  first: { u: 5, cap: 30, w: 'trade', n: 'First of the day', t: v => `The first customer of the day pays ${v}% more` },
  order: { u: 1.5, cap: 10, w: 'trade', n: 'Good orders', t: v => `Orders pay ${v}% more` },
  pip: { u: 1.5, cap: 10, w: 'trade', n: 'Helpers’ luck', t: v => `Everybody who sells for you gets ${v}% better prices` },
  bid: { u: 1.8, cap: 12, w: 'trade', n: 'Low bids', t: v => `Bidding at auction opens ${v}% lower` },
  sale: { u: 1.2, cap: 8, w: 'trade', n: 'High bids', t: v => `People bid ${v}% more for your own lots` },
  fame: { u: 5, cap: 35, w: 'folk', n: 'Fame', t: v => `Everything you sell earns ${v}% more renown` },
  gift: { u: 4, cap: 25, w: 'folk', n: 'Warmth', t: v => `Presents count for ${v}% more` },
  learn: { u: 1.7, cap: 12, w: 'folk', n: 'Clear head', t: v => `${v}% more experience from everything you do` },
  night: { u: 2, cap: 14, w: 'all', n: 'Night', t: v => `After dark, everything else you wear works ${v}% better` },
  echo: { u: 1.5, cap: 10, w: 'all', n: 'Dawn', t: v => `Everything else you wear works ${v}% better` },
  // from the metals and stones of the levels beside the main shaft (beside.js)
  crack: { u: 5, cap: 34, w: 'mine', n: 'Weak spots', t: v => `Cracks open ${v}% more often when you dig, and they are easier to hit` },
  kitx: { u: 5, cap: 32, w: 'mine', n: 'Deep pockets', t: v => `${v} times in a hundred, what you take out of your kit bag isn\u2019t used up` },
  calm: { u: 8, cap: 50, w: 'mine', n: 'Cool head', t: v => `Fuses, water and wind give you ${v}% more time` },
  pages: { u: 6, cap: 40, w: 'mine', n: 'Collector', t: v => `Fossils and small animals for your field book turn up ${v}% more often` },
  match: { u: 1.7, cap: 11, w: 'trade', n: 'Well matched', t: v => `Pieces with a metal and a stone of the same element sell for ${v}% more` },
  pals: { u: 6, cap: 38, w: 'fight', n: 'Good company', t: v => `Whoever fights at your side can take ${v}% more` },
  far: { u: 4, cap: 26, w: 'fight', n: 'Long arm', t: v => `Whatever you throw or shoot hits ${v}% harder` },
  slip: { u: 7, cap: 45, w: 'fight', n: 'Slippery', t: v => `Whatever takes hold of you holds on for ${v}% less time, and hurts you ${v}% less` },
  spell: { u: 3.5, cap: 22, w: 'fight', mg: 1, n: 'Clear voice', t: v => `Your spells hit ${v}% harder` },
  mana: { u: 3.2, cap: 20, w: 'all', mg: 1, n: 'Deep well', t: v => `You can hold ${v}% more mana` },
  sip: { u: 7, cap: 45, w: 'mine', mg: 1, n: 'Spark in the stone', t: v => `${v} times in a hundred, a lump of ore gives you a little mana` },
  gol: { u: 5, cap: 32, w: 'work', mg: 1, n: 'Long breath', t: v => `Your golems use ${v}% less mana` },
  // only from enchantments (enchant.js)
  ore: { u: 2.2, cap: 14, w: 'mine', n: 'Rich veins', t: v => `${v}% more ore from every vein` },
  safe: { u: 5, cap: 34, w: 'mine', n: 'Soft water', t: v => `${v} times in a hundred, a blow that should have damaged a gem does nothing to it` },
  loose: { u: 1.8, cap: 12, w: 'mine', n: 'Loose stones', t: v => `${v} gems in a hundred fall out of the rock at the first touch, unharmed` },
  rush: { u: 8, cap: 50, w: 'mine', n: 'Afterstorm', t: v => `For ten seconds after a gem comes free, you dig ${v}% faster` },
  sight: { u: .75, cap: 5, w: 'mine', n: 'Foresight', t: v => `Gems shimmer through the rock from ${v} metres away` },
  bars: { u: .8, cap: 5, w: 'work', n: 'Forge heart', t: v => `Your bars are ${v} points better` },
  warm: { u: 9, cap: 60, w: 'work', n: 'Never cold', t: v => `The furnace starts out ${v}% of the way to hot` },
  refund: { u: 2.6, cap: 18, w: 'work', n: 'Banked embers', t: v => `${v} pieces in a hundred need only half of their metal` },
  best: { u: .55, cap: 4, w: 'work', n: 'First light', t: v => `The first piece you finish each day is judged ${v} points better` },
  mill: { u: 7, cap: 45, w: 'work', n: 'Fine grinding', t: v => `${v}% more dust from the stone mill` },
  haste: { u: 1.5, cap: 10, w: 'work', n: 'Quickening', t: v => `You dig, cut and work ${v}% faster` },
  morn: { u: 6, cap: 40, w: 'work', n: 'Daybreak', t: v => `Until noon, work takes ${v}% less of the day` },
  late: { u: 5, cap: 32, w: 'all', n: 'Night shift', t: v => `After eight in the evening, time passes ${v}% slower` },
  tip: { u: 2.6, cap: 18, w: 'trade', n: 'Open hand', t: v => `${v} customers in a hundred add a fifth to the price` },
  wait: { u: 1.4, cap: 9, w: 'trade', n: 'Patience', t: v => `Pieces that you made three days ago or longer sell for ${v}% more` },
  ship: { u: 3, cap: 20, w: 'trade', n: 'Fair wind', t: v => `Everything on the Magpie costs ${v}% less` },
  dream: { u: 1, cap: 6, w: 'folk', n: 'Dreaming', t: v => `Every night after a good day\u2019s work, you learn ${v}% of what the next level needs` },
  life: { u: 7, cap: 45, w: 'fight', n: 'Staying power', t: v => `You can take ${v}% more before you go down` },
  guard: { u: 4, cap: 26, w: 'fight', n: 'Thick skin', t: v => `Whatever hits you hurts ${v}% less` },
  edge: { u: 5, cap: 32, w: 'fight', n: 'Hard blows', t: v => `You hit beasts ${v}% harder` },
  mend: { u: 6, cap: 40, w: 'fight', n: 'Quick healing', t: v => `Salves and your flask heal ${v}% more` },
  nerve: { u: 5, cap: 32, w: 'fight', n: 'Steady nerve', t: v => `The moment to strike back lasts ${v}% longer` },
  loot: { u: 5, cap: 32, w: 'fight', n: 'Good pickings', t: v => `Beasts leave ${v}% more behind` },
  // only from the enchantments for watches (enchant.js)
  noon: { u: 3.5, cap: 22, w: 'trade', n: 'High noon', t: v => `Between eleven and one, customers pay ${v}% more` },
  open: { u: 14, cap: 90, w: 'trade', n: 'Long evening', t: v => `In the evening, you can serve customers for ${Math.round(v)} minutes longer` },
  rhythm: { u: 1, cap: 6, w: 'work', n: 'In step', t: v => `Every piece of work makes the next one that day ${v}% quicker, up to five times` },
  thirteen: { u: 14, cap: 90, w: 'work', n: 'Thirteenth hour', t: v => `Your first work each day takes ${v}% less time` },
  wake: { u: 9, cap: 60, w: 'all', n: 'Early alarm', t: v => `You wake up ${Math.round(v)} minutes earlier, and just as rested` },
  again: { u: 4, cap: 24, w: 'all', n: 'Wound back', t: v => `${v} times in a hundred, something that works once a day works again` },
  still: { u: 7, cap: 45, w: 'fight', n: 'Held breath', t: v => `${v} times in a hundred when something hits you, everything around you slows down for three seconds` },
  step: { u: 5, cap: 32, w: 'fight', n: 'Half a second', t: v => `You can step aside again ${v}% sooner` },
  // for the glassworks, the kitchen, the inn, the farm and the brewhouse: from books, candles, enchantments, treasures and rooms
  glow: { u: 4, cap: 26, w: 'glass', n: 'Long glow', t: v => `Glass stays hot ${v}% longer` },
  breath: { u: 5, cap: 32, w: 'glass', n: 'Even breath', t: v => `You need ${v}% less breath to blow glass` },
  gtouch: { u: .5, cap: 3.2, w: 'glass', n: 'Clear glass', t: v => `Everything you make of glass is judged ${v} points better` },
  grit: { u: .6, cap: 4, w: 'glass', n: 'Sure grinding', t: v => `What you grind and cut in glass is judged ${v} points better` },
  taste: { u: .6, cap: 4, w: 'food', n: 'A fine tongue', t: v => `Everything you cook is judged ${v} points better` },
  feast: { u: 4, cap: 26, w: 'food', n: 'Good appetite', t: v => `What you eat works ${v}% better` },
  fresh: { u: 8, cap: 50, w: 'food', n: 'A cool larder', t: v => `Food stays fresh ${v}% longer` },
  guest: { u: 4, cap: 26, w: 'food', n: 'A warm welcome', t: v => `Guests at your inn wait ${v}% longer before they get annoyed` },
  tray: { u: 1.5, cap: 10, w: 'food', n: 'A full tray', t: v => `Guests at your inn pay ${v}% more` },
  green: { u: 3, cap: 20, w: 'farm', n: 'A green thumb', t: v => `${v}% more from every harvest` },
  herd: { u: 3, cap: 20, w: 'farm', n: 'Gentle hands', t: v => `Your animals give ${v}% more` },
  rain: { u: 5, cap: 32, w: 'farm', n: 'Good soil', t: v => `Your fields stay wet ${v}% longer` },
  yeast: { u: .6, cap: 4, w: 'brew', n: 'Lively yeast', t: v => `Everything you brew is judged ${v} points better` },
  cellar: { u: 5, cap: 32, w: 'brew', n: 'A quiet cellar', t: v => `What lies in your barrels ripens ${v}% faster` },
  potent: { u: 4, cap: 26, w: 'brew', n: 'Strong mixtures', t: v => `Your potions work ${v}% longer` },
  // only for the clockwork animals, and only from enchantments. Each counts for the one animal that it is on (pets.js)
  pbite: { u: 12.5, cap: 80, w: 'pet', n: 'Sharp teeth', t: v => `It hits ${v}% harder` },
  pquick: { u: 8, cap: 50, w: 'pet', n: 'Wound tight', t: v => `It strikes ${v}% more often` },
  psee: { u: 12, cap: 75, w: 'pet', n: 'Wide eyes', t: v => `It notices things from ${v}% further away` },
  pfirm: { u: 15, cap: 95, w: 'pet', n: 'Sure feet', t: v => `It is knocked over ${v}% less often, and gets up again sooner` },
  pburn: { u: 19, cap: 120, w: 'pet', n: 'Hot iron', t: v => `Whatever it hits burns for three seconds, for another ${v}% of the blow` },
  pcold: { u: 11, cap: 70, w: 'pet', n: 'Cold touch', t: v => `Whatever it hits is ${v}% slower for four seconds` },
  parc: { u: 15, cap: 95, w: 'pet', n: 'Crackle', t: v => `${v} times in a hundred, its blow jumps over to another creature` },
  pcoin: { u: 90, cap: 500, w: 'pet', n: 'Finders keepers', t: v => { const n = Math.max(1, Math.round(v / 100)); return `It brings you lost coins ${n < 2 ? 'once' : n < 3 ? 'twice' : n + ' times'} on a trip`; } },
  pstone: { u: 14, cap: 90, w: 'pet', n: 'Good nose', t: v => `On ${v} trips in a hundred, it brings you a gem` },
  pglow: { u: 15, cap: 95, w: 'pet', n: 'Lantern heart', t: v => `It glows, and the tunnel around you is ${v}% brighter` },
};
export const WHERE = { fight: 'Against beasts', mine: 'In the mine', work: 'At work', trade: 'Buying and selling', folk: 'Among people', glass: 'At the glassworks', food: 'Food and guests', farm: 'On the farm', brew: 'In the brewhouse', all: 'On everything' };

// ---------- metals and stones ----------
// k: how well the metal carries the bonus of the stones in it. s: how strong its own is. e: its element, which matters for enchanting (enchant.js)
export const METALW = {
  cu: { b: 'steady', s: .7, k: .75, e: 'root' }, ag: { b: 'charm', s: .85, k: .85, e: 'tide' }, au: { b: 'price', s: 1, k: 1, e: 'dawn' }, pt: { b: 'time', s: 1.15, k: 1.1, e: 'storm' },
  ms: { b: 'luck', s: 1.3, k: 1.2, e: 'moon' }, eg: { b: 'dig', s: 1.55, k: 1.35, e: 'ember' }, dk: { b: 'foot', s: 1.8, k: 1.5, e: 'moon' },
  fe: { b: 'guard', s: .8, k: .75, e: 'root' }, sn: { b: 'heat', s: .7, k: .7, e: 'tide' }, co: { b: 'lamp', s: 1.1, k: 1.05, e: 'storm' }, mg: { b: 'learn', s: 1.15, k: 1.15, e: 'root' }, bs: { b: 'life', s: 1.35, k: 1.25, e: 'dawn' }, ri: { b: 'nerve', s: 1.6, k: 1.4, e: 'tide' }, he: { b: 'edge', s: 1.95, k: 1.6, e: 'ember' },
  ev: { b: 'swift', s: 2.0, k: 1.55, e: 'ember' }, ro: { b: 'crack', s: .95, k: .95, e: 'dawn' }, ho: { b: 'pals', s: 1.2, k: 1.2, e: 'root' }, sy: { b: 'spell', s: 1.4, k: 1.28, e: 'storm' }, be: { b: 'calm', s: 1.45, k: 1.3, e: 'dawn' }, pk: { b: 'fame', s: 1.65, k: 1.42, e: 'moon' }, as: { b: 'far', s: 1.7, k: 1.44, e: 'ember' }, ls: { b: 'slip', s: 1.75, k: 1.48, e: 'moon' },
};
export const GEMW = {
  citrine: ['coin', 'dawn'], amethyst: ['learn', 'moon'], garnet: ['dig', 'ember'], peridot: ['foot', 'root'], smoky: ['keen', 'root'], rosequartz: ['gift', 'dawn'], moonstone: ['lamp', 'moon'],
  topaz: ['charm', 'dawn'], aquamarine: ['pour', 'tide'], tourmaline: ['heat', 'storm'], sapphire: ['wheel', 'tide'], emerald: ['price', 'root'], ametrine: ['time', 'moon'], spinel: ['swift', 'ember'],
  ruby: ['order', 'ember'], alexandrite: ['mighty', 'storm'], diamond: ['touch', 'dawn'], tanzanite: ['bid', 'tide'], blackopal: ['luck', 'moon'],
  padparadscha: ['fame', 'dawn'], paraiba: ['spin', 'storm'], tidestone: ['bag', 'tide'], aurorite: ['carat', 'dawn'], caldmerite: ['steady', 'root'], reddiamond: ['sale', 'ember'],
  cinderheart: ['dig', 'ember'], bluediamond: ['clear', 'tide'], nightglass: ['night', 'moon'], dawnstone: ['echo', 'dawn'],
  fireopal: ['keep', 'ember'], sunstone: ['first', 'dawn'], benitoite: ['melee', 'tide'], greendiamond: ['pip', 'root'], stormstone: ['mighty', 'storm'], whalefire: ['trip', 'tide'],
  bloodstone: ['mend', 'ember'], tigereye: ['edge', 'dawn'], malachite: ['guard', 'root'], spessartine: ['heat', 'ember'], zircon: ['swift', 'storm'], lapis: ['learn', 'tide'], iolite: ['trip', 'storm'], chrysoberyl: ['nerve', 'dawn'], sphene: ['melee', 'root'], sporelight: ['lamp', 'root'],
  jet: ['guard', 'moon'], morganite: ['charm', 'dawn'], marrowstone: ['life', 'dawn'], taaffeite: ['spin', 'moon'], wyrmseye: ['nerve', 'ember'], kunzite: ['gift', 'dawn'], euclase: ['touch', 'tide'], grandidierite: ['wheel', 'tide'], rimefire: ['edge', 'storm'], stillwater: ['steady', 'tide'],
  painite: ['order', 'ember'], blackdiamond: ['mighty', 'moon'], musgravite: ['carat', 'storm'], heartstone: ['life', 'ember'], worldseed: ['echo', 'root'], shellopal: ['loot', 'tide'],
  slagglass: ['bars', 'ember'], hackmanite: ['calm', 'moon'], rhodochrosite: ['match', 'dawn'], labradorite: ['pages', 'storm'], starsapphire: ['mana', 'tide'], aventurine: ['sip', 'root'], honeyopal: ['gol', 'root'], larimar: ['wait', 'tide'], glimmer: ['sight', 'moon'], fluorite: ['morn', 'storm'], dioptase: ['tip', 'root'], ammolite: ['refund', 'ember'], demantoid: ['haste', 'root'], amber: ['kitx', 'dawn'], opalwood: ['spell', 'moon'], emberglass: ['edge', 'ember'], ashdiamond: ['far', 'dawn'], drownedpearl: ['still', 'tide'], lanternstone: ['slip', 'moon'], fulgurite: ['spell', 'storm'], stormopal: ['crack', 'storm'], redberyl: ['life', 'ember'], rainbowobsidian: ['charm', 'ember'], mossagate: ['life', 'root'], rhodolite: ['edge', 'dawn'], hauyne: ['haste', 'storm'], scapolite: ['tip', 'dawn'], mawivory: ['life', 'moon'], kyawthuite: ['edge', 'ember'],
};
const TF = [.9, 1, 1.1, 1.22, 1.36, 1.52, 1.7, 1.9]; // rarer stones do more
export const gemStat = g => GEMW[g]?.[0], gemPow = g => TF[Math.min(7, hardOf(g))] * (GEMS[g].tier > 8 ? 1.1 : 1);

// ---------- where things are worn ----------
// w: how much a piece counts there. m: the usual weight in grams
export const SLOT = {
  head: { n: 'Head', w: 1.15, m: 45, d: 'A crown, a tiara, a circlet, a comb or a hairpin' }, ears: { n: 'Ears', w: .65, m: 8, d: 'A pair of earrings' }, neck: { n: 'Neck', w: 1, m: 15, d: 'A necklace' }, pin: { n: 'Coat', w: .75, m: 17, d: 'A brooch' },
  wrist: { n: 'Wrist', w: .85, m: 26, d: 'A bracelet, or cufflinks' }, ring: { n: 'Left hand', w: .6, m: 8, d: 'A ring' }, ring2: { n: 'Right hand', w: .6, m: 8, d: 'A ring' }, belt: { n: 'Belt', w: .8, m: 36, d: 'A buckle, a dagger, a mirror, a scent flask or a thimble' }, watch: { n: 'Watch', w: .8, m: 36, d: 'Any watch, one at a time. Its clockwork does something for you, and so do the metal and the stones' },
  weapon: { n: 'In your hand', w: .45, m: 190, arms: 1, d: 'A blade, an axe, a spear, or something heavier' }, weapon2: { n: 'On your back', w: .45, m: 190, arms: 1, d: 'A second weapon. In the dungeons, you can change over to it in the middle of a fight' }, shield: { n: 'On your arm', w: .4, m: 190, arms: 1, d: 'A shield, or a wand if you have one. It does not go with anything that needs both hands' }, body: { n: 'Body', w: .55, m: 400, arms: 1, d: 'A coat of plates, a cuirass or a harness' }, arms: { n: 'Shoulders and arms', w: .3, m: 230, arms: 1, d: 'Spaulders, or a whole arm harness' }, hands: { n: 'Hands', w: .3, m: 140, arms: 1, d: 'Mittens or gauntlets' }, thighs: { n: 'Thighs', w: .3, m: 210, arms: 1, d: 'Cuisses' }, feet: { n: 'Legs', w: .3, m: 230, arms: 1, d: 'Greaves, with or without shoes' },
  axe: { n: 'For the forest', w: .3, m: 200, arms: 1, d: 'An axe for trees. Its metal decides what you can cut' },
  pet: { n: 'At your side', w: 0, m: 200, pet: 1, d: 'A clockwork animal that you have built. It goes wherever you go' }, pet2: { n: 'Also at your side', w: 0, m: 200, pet: 1, d: 'There is room for a second one' },
};
export const ASLOTS = ['weapon', 'weapon2', 'shield', 'head', 'body', 'arms', 'hands', 'thighs', 'feet']; const HELM = { w: .8, m: 220 };
const KINDW = { Ring: 'ring', Necklace: 'neck', Earrings: 'ears', Bracelet: 'wrist', Brooch: 'pin', Hair: 'head', Tiara: 'head', Crown: 'head', Watch: 'watch', Pet: 'pet' }, ODD = { buckle: 'belt', watch: 'watch', mirror: 'belt', perfume: 'belt', thimble: 'belt', dagger: 'belt', cufflinks: 'wrist', wdwand: 'shield', wdstave: 'shield', wdlongbow: 'weapon', wdrecurve: 'weapon' };
export const slotOf = d => ODD[d] || (isArms(d) ? armsSlot(d) : KINDW[DESIGNS[d].kind]) || '', fitsIn = (d, s) => slotOf(d) === (s === 'ring2' ? 'ring' : s === 'pet2' ? 'pet' : s === 'weapon2' ? 'weapon' : s);

// ---------- how strong a piece is ----------
const QF = q => .35 + .85 * Math.pow(clamp(q), 1.5), POW = 1.05;
export const might = it => { const a = slotOf(it.design), D = DESIGNS[it.design], s = a === 'head' && D.arms ? HELM : SLOT[a]; return s ? POW * s.w * clamp(Math.pow(D.mass / s.m, .3), .65, 1.3) * QF(it.q) * (1 + .05 * Math.log2(Math.max(1, D.base / 40))) : 0; };
export const mixOf = it => { const f = it.comp || {}, t = MK.reduce((a, k) => a + (f[k] || 0), 0) || 1; return MK.filter(k => (f[k] || 0) / t >= .08).map(k => [k, f[k] / t]); };
const gemF = g => clamp(Math.pow((g.ct || 1) / 1.6, .33), .6, 1.6) * (.5 + .6 * clamp(g.quality ?? g.q ?? .7)) * (.75 + .3 * (g.clarity ?? .8)) * (g.cr || g.sh ? .8 : 1); // a large, clear, well cut stone does more
// ---------- watches ----------
// Every watch saves you time, and each kind does something else as well. The better it runs, the more it does. The first one is a goldsmith's: its works were bought.
export const TICK = { watch: [], openwatch: ['swift'], halfhunter: ['trip'], fob: ['charm'], ringwatch: ['touch'], repeater: ['late'], skelwatch: ['learn', 'haste'] };
export const ticks = it => { const L = ['wheels', 'arbor', 'train', 'beat'].map(k => it.sc?.[k]).filter(v => typeof v === 'number'); return clamp(L.length ? L.reduce((a, b) => a + b, 0) / L.length : it.q ?? .7); };
// Work gets quicker over the day, or starts with a gift: the share of the time that this piece of work takes
export function pace() { const p = S.pace?.d === S.day ? S.pace : S.pace = { d: S.day, n: 0 }; if ((p.f || 0) < (hooks.first?.() || 0)) { p.f = (p.f || 0) + 1; hooks.early?.(p.f); return 0; } const k = (p.n ? 1 : 1 - sk('w:thirteen')) * (1 - Math.min(5, p.n) * sk('w:rhythm')); p.n++; return k; }
// Every separate thing that a piece does: [{ m or g: what does it, or cw for the clockwork, b: which bonus, v: how strong, e: its element }]
// Arms only do things for you underground. Whatever a metal or a stone in them would otherwise do at a counter or a bench turns into what its element does in a fight.
const ELF = { ember: 'edge', tide: 'mend', dawn: 'life', root: 'guard', storm: 'nerve', moon: 'loot' }, DOWN = ['mine', 'fight', 'all'], down = p => !STAT[p.b] || DOWN.includes(STAT[p.b].w) ? p : { ...p, b: ELF[p.e] || 'guard' };
export function partsOf(it) {
  if (!slotOf(it.design) || DESIGNS[it.design].pet || isBow(it.design)) return []; const arms = isArms(it.design), M = might(it) * psPow(it.ps), mix = mixOf(it), T = arms && it.trim ? mixOf({ comp: it.trim }) : null, k0 = L => L.reduce((a, [m, f]) => a + METALW[m].k * f, 0), k = T ? .7 * k0(mix) + .3 * k0(T) : k0(mix), out = [];
  if (T) for (const [m, f] of T) out.push({ m, trim: 1, b: METALW[m].b, v: M * .55 * METALW[m].s * Math.pow(f, .8) * (1 + .15 * sk('mount')), e: METALW[m].e });
  for (const [m, f] of mix) out.push({ m, b: METALW[m].b, v: M * .8 * METALW[m].s * Math.pow(f, .8), e: METALW[m].e }); { const id = alloy(it.comp).bl, B = id && BLENDS[id]; if (B) out.push({ bl: id, b: B.b, v: M * .85 * B.s * (n => n >= 16 ? 1.3 : n >= 8 ? 1.15 : 1)(Object.keys(S.bl || {}).length), e: METALW[mix.slice().sort((a, b) => b[1] - a[1])[0][0]].e }); } /* a special mixture does one thing more */
  if (TICK[it.design]) { const v = M * (.4 + .75 * ticks(it)) * (1 + .08 * ((DESIGNS[it.design].wheels || 3) - 3)) * (1 + .15 * sk('kwear')); out.push({ cw: 1, b: 'time', v: v * .8 }); for (const b of TICK[it.design]) out.push({ cw: 1, b, v: v * .9 }); }
  const by = {}; for (const g of it.gems || []) if (GEMW[g.gem]) (by[g.gem] ||= []).push(g); const n = Object.keys(by).length; for (const g in by) { const L = by[g]; out.push({ g, n: L.length, b: GEMW[g][0], v: M * k * (arms ? 1 + .1 * sk('sock') : 1) * gemPow(g) * L.reduce((a, q) => a + gemF(q), 0) / L.length * Math.pow(L.length, .2) * Math.pow(n, -.35), e: GEMW[g][1] }); }
  const ns = it.melee && GEMW[it.melee] && !(it.skip || []).includes('melee') ? meleeSlots(it.design) : 0; if (ns) out.push({ g: it.melee, small: 1, b: GEMW[it.melee][0], v: M * k * gemPow(it.melee) * .2 * Math.sqrt(Math.min(1, ns / 12)), e: GEMW[it.melee][1] });
  if (it.inl && GEMW[it.inl]) out.push({ g: it.inl, dust: 1, b: GEMW[it.inl][0], v: M * k * gemPow(it.inl) * .14, e: GEMW[it.inl][1] }); return out;
}
// What one piece does alone, strongest first: [[bonus, share], ...]
// The first piece counts for most: the curve starts steeply and flattens out below the ceiling. up() turns "so much stronger" into what goes in at the bottom.
const BEND = .78; export const up = k => Math.pow(k, 1 / BEND); export const soft = (b, x) => { const s = STAT[b]; return s.cap * (1 - Math.exp(-Math.pow(x * s.u / s.cap, BEND))); }; queueMicrotask(() => { hooks.alone = soft; });
export const hooks = { books: () => null, over: () => [], parts: L => L, more: () => null, name: () => '', city: () => [], from: () => [] }; // enchantments change what a piece does (enchant.js)
export const doing = it => { const L = hooks.parts(partsOf(it), it); return isArms(it.design) ? L.map(down) : L; };
export const alone = it => { const T = {}; for (const p of doing(it)) T[p.b] = (T[p.b] || 0) + p.v; return Object.entries(T).map(([b, x]) => [b, soft(b, x)]).filter(q => q[1] >= .05).sort((a, b) => b[1] / STAT[b[0]].cap - a[1] / STAT[a[0]].cap); };
export const say = (b, v) => STAT[b].mg && !S.mg?.rank ? 'Something about it makes your fingers tingle. You can\u2019t tell yet what it does' : STAT[b].t(pc(v)), pct = pc;

// ---------- what you have on ----------
export const worn = () => S.worn ||= {}, onYou = it => Object.keys(SLOT).find(s => worn()[s]?.it === it) || '';
export const settled = q => S.day > q.d || q.it?.pet || q.it?.wd || q.it?.en && sk('attune') || !!hooks.heir?.('lastc'); // a new piece works at half strength until you have slept with it on, so there is no point in changing for every job
export const matched = it => { const L = partsOf(it); return L.some(p => p.m && !p.trim && p.e && L.some(q => q.g && q.e === p.e)); }; // its metal and one of its stones belong to the same element
export function suites() { // matching sets: three or more of one metal, or three or more with the same stone
  const M = {}, G = {}; for (const s in worn()) { const it = S.worn[s]?.it; if (!it || it.pet || it.wd) continue; const [m, f] = mixOf(it).sort((a, b) => b[1] - a[1])[0] || []; if (f >= .5) M[m] = (M[m] || 0) + 1; for (const g of new Set((it.gems || []).map(q => q.gem))) G[g] = (G[g] || 0) + 1; }
  let n = 0, ns = 0; for (const s in worn()) { const it = S.worn[s]?.it; if (it && !it.pet) { n++; if (it.gems?.length) ns++; } } const o = hooks.oneset?.() || 0, all = (a, b) => (a || 0) + Math.max(0, b - (a || 0)) * o; /* One family (xdata2.js): the others count in part, too */
  return { M, G, n, one: o, km: m => 1 + .08 * Math.min(6, Math.max(0, all(M[m], n) - 2)), kg: g => 1 + .06 * Math.min(6, Math.max(0, all(G[g], ns) - 2)) };
}
let memo = null, at = 0; onChange(() => { memo = null; });
export function sums() { // everything together, before the hour of the day: { bonus: hundredths }
  if (memo && at === S.day) return memo; at = S.day; const T = {}, st = suites(); for (const s in SLOT) { const q = worn()[s]; if (!q?.it || s === 'shield' && S.worn.weapon2 && two(S.worn.weapon?.it?.design)) continue; const k = (settled(q) ? 1 : up(.5)) * (s === 'weapon2' ? up(.3) : 1) * (hooks.heir?.('lastc') ? up(1.05) : 1) * (S.mg?.wound === S.day && (s === 'watch' || SLOT[s].pet) ? up(1.25) : 1); for (const p of doing(q.it)) if (STAT[p.b]) T[p.b] = (T[p.b] || 0) + p.v * k * up(p.m ? st.km(p.m) : p.g ? st.kg(p.g) : 1); }
  for (const c of [S.tea, S.tea2]) if (c?.d === S.day && STAT[c.b]) T[c.b] = (T[c.b] || 0) + c.v; /* a cup of something from the garden (herbs.js) */ for (const [b, v] of hooks.city()) if (STAT[b]) T[b] = (T[b] || 0) + v; /* supper, books, the museum and the council (townlife.js) */ const K9 = hooks.books() || {}, e = (T.echo ? soft('echo', T.echo) / 100 : 0) + (K9.echo || 0) / 100, R = {}; for (const b in T) R[b] = soft(b, T[b] * (b === 'echo' || b === 'night' ? 1 : up(1 + e))); /* What you have read is added straight on top, without a ceiling (books.js). Where more than everything makes no sense, the rest turns into something else */ R.worn = { ...R }; R.lim = {}; const bk = { ...K9 }; for (const [b, lim, to, q] of hooks.over()) { R.lim[b] = lim; const x = Math.min(bk[b] || 0, (R.worn[b] || 0) + (bk[b] || 0) - lim); if (x > 0) { bk[b] -= x; bk[to] = (bk[to] || 0) + x * q; } } for (const b in bk) if (bk[b] > 0) R[b] = (R[b] || 0) + bk[b]; R.bk = bk; R.raw = T; return memo = R;
}
export const dark = () => S.hour >= 20 || S.hour < 6 || S.hour >= 26;
export const get = b => { if (!S) return 0; const R = sums(), v = R.worn[b] || 0; return Math.min(R.lim[b] ?? 1e9, (v && R.night && b !== 'night' && b !== 'echo' && dark() ? Math.min(STAT[b].cap, v * (1 + R.night / 100)) : v) + (R.bk[b] || 0)) / 100 + (hooks.flaw ? hooks.flaw(b) / 100 : 0); }; export const fromBooks = b => S ? (sums().bk[b] || 0) / 100 : 0;
bonus.of = b => get(b);
// What you wear against beasts, in one line.
export const fightLine = () => Object.keys(STAT).filter(b => STAT[b].w === 'fight' && get(b) > .004).map(b => say(b, get(b) * 100).replace(/^You /, 'you ').replace(/^[A-Z](?=[a-z])/, c => c.toLowerCase())).join('; ');

export function put(it, s) { // from your shelves on to you. Returns what was there before
  if (it.pet) { if (!fitsIn(it.design, s)) return null; const o = s === 'pet' ? 'pet2' : 'pet', was = worn()[s]?.it || null; if (worn()[o]?.it?.id === it.id) delete S.worn[o]; S.worn[s] = { it, d: S.day }; changed('wear'); return was; } /* the animals have a basket of their own (pets.js) */ const h = it.heir, i = h ? 0 : S.items.indexOf(it); if (i < 0 || !fitsIn(it.design, s)) return null; const was = worn()[s]?.it || null; if (!h) S.items.splice(i, 1); if (was && !was.heir) S.items.push(was); /* heirlooms are never on the shelf, so nothing can be done with them but wearing them (heirs.js) */ const w2 = worn().weapon2?.it; if (s === 'weapon' && two(it.design) && !(w2 && !two(w2.design))) off('shield'); if (s === 'shield' && two(worn().weapon?.it?.design) && !(w2 && !two(w2.design))) off('weapon'); if (h) for (const o of ['weapon', 'weapon2']) if (o !== s && S.worn[o]?.it?.id === it.id) delete S.worn[o]; /* there is only one of each */ S.worn[s] = { it, d: S.day }; S.seen.worn = 1; changed('wear'); changed('stock'); return was;
}
export function off(s) { const q = worn()[s]; if (!q?.it) return null; if (!q.it.heir && !q.it.pet) S.items.push(q.it); delete S.worn[s]; changed('wear'); changed('stock'); return q.it; }
// ---------- arms: what they are worth in a fight ----------
const on = s => { const q = worn()[s]?.it; return q && (isArms(q.design) || isBow(q.design)) ? q : null; };
// How hard you hit, how much less you are hurt, and how much of it all you have to carry. half: a piece that you put on today
export const glowOf = it => clamp(((it?.comp?.ls || 0) / (Object.values(it?.comp || {}).reduce((a, b) => a + b, 0) || 1) - .08) * 1.6); // lanternsilver shines when your lamp is out
export const two = d => !!(ARMS[d]?.w || BOWS[d])?.two; // needs both hands. Then the shield hangs on your back as well
export function swapArms() { const a = S.worn.weapon, b = S.worn.weapon2; if (!b) return false; S.worn.weapon = b; if (a) S.worn.weapon2 = a; else delete S.worn.weapon2; changed('wear'); return true; }
export function fighting(w = on('weapon')) {
  const sh = w && two(w.design) ? null : on('shield'), L = [sh, ...ASLOTS.slice(3).map(on)].filter(Boolean), W = w ? (BOWS[w.design] || ARMS[w.design].w) : null, own = i => i.by ? 0 : 1, plate = L.reduce((a, i) => a + plateOf(i) * (1 + .05 * sk('pad') * own(i)), 0), wt = [w, ...L].filter(Boolean).reduce((a, i) => a + weightOf(i), 0) * (1 - .12 * sk('airy'));
  return { w, W, blow: w ? (isBow(w.design) ? blowOfBow(w) : blowOf(w)) * (1 + .04 * sk('hone') * own(w)) : 0, plate, less: lessHurt(plate), wt, block: sh ? ARMS[sh.design].block || .5 : 0, sh, body: on('body'), glow: glowOf(w) };
}
// The same in words, for one piece: [[what, how much], ...]
export function armsLines(it) {
  const D = ARMS[it.design]; if (DESIGNS[it.design]?.wand) return hooks.wand?.(it) || []; if (isBow(it.design)) return linesOf(it); if (!D) return []; const L = [], n = v => Math.round(v * 10) / 10; if (D.w?.bow) { const lk = it.sc?.lock ?? .6, sk2 = it.sc?.stock ?? .6; L.push(['A bolt hits for', String(n(blowOf(it) * D.w.shot))], ['Wound up again in', `${n(D.w.wind * (1.3 - .55 * lk))} seconds`], ['Aim', sk2 > .88 ? 'Very steady' : sk2 > .7 ? 'Steady' : sk2 > .5 ? 'A little shaky' : 'Shaky'], ['Reach', `About 24 metres`], ['Needs', 'Both hands, and bolts']); if ((it.en || []).some(q => q.id === 'xback')) L.push(['There and back', 'The bolts never break, and come back by themselves']); { const q = glowOf(it); if (q > .05) L.push(['When your lamp is out', q > .5 ? 'It shines brightly' : 'It glows a little']); } } else if (D.w) { L.push(['Hits for', String(n(blowOf(it)))], ['Swings', D.w.spd > 1.15 ? 'Fast' : D.w.spd > .92 ? 'As fast as a pick' : D.w.spd > .75 ? 'Slowly' : 'Very slowly']); if (D.w.shell > 1.05) L.push(['Against shells', `${Math.round((D.w.shell - 1) * 100)}% harder`]); else if (D.w.shell < .95) L.push(['Against shells', `${Math.round((1 - D.w.shell) * 100)}% weaker`]); if (D.w.reach > 2.6) L.push(['Reach', 'Long']); if (D.w.stun > 1.1) L.push(['Stuns', D.w.stun > 1.5 ? 'Very easily' : 'Easily']); if (D.w.two) L.push(['Needs', 'Both hands']); { const q = glowOf(it); if (q > .05) L.push(['When your lamp is out', q > .5 ? 'It shines brightly' : 'It glows a little']); } }
  if (D.ap) L.push(['Armour', `${n(plateOf(it))}, or ${Math.round(lessHurt(plateOf(it)) * 100)}% less harm by itself`]); if (D.block) L.push(['Held up', `Stops ${Math.round(D.block * 100)}% of a blow`]); if (D.wt) { const w = weightOf(it); L.push(['Weight', w < .9 ? 'Light' : w < 1.7 ? 'You can feel it' : w < 2.8 ? 'Heavy' : 'Very heavy']); } return L;
}
export const free = d => { const s = slotOf(d); return s === 'ring' ? !worn().ring?.it ? 'ring' : !worn().ring2?.it ? 'ring2' : 'ring' : s === 'pet' && worn().pet?.it && sk('kpair') && !worn().pet2?.it ? 'pet2' : s; };
export const madeOf = p => p.x ? hooks.name(p.x) : p.cw ? 'Clockwork' : p.bl ? BLENDS[p.bl].n : p.m ? METALS[p.m].name : (p.small ? 'Small ' : p.dust ? 'Crushed ' : '') + (p.small || p.dust ? GEMS[p.g].name.toLowerCase() : GEMS[p.g].name);
export { alloy };
