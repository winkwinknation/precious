// The garden, the rules: what grows, how long it takes, what comes of two plants flowering side by side, and what else goes into an enchantment.
// Nothing here ever dies. A bed that is left alone grows at less than half the speed and gives poorer sprigs, and then it waits for you.
// What it looks like is in flora.js (the plants) and garden.js (the place); the windows are in yard.js.
import { rankAny, S, changed, pay, later, lawOn, guildUp, guildFour } from './state.js';
import { clamp } from './core.js';
import { sk } from './skills.js';

// ---------- the six elements. Neighbours in the ring help each other, opposites fight ----------
export const EL = {
  ember: { n: 'Ember', c: '#ff8a4a', s: 'Heat, courage and hard work' }, dawn: { n: 'Dawn', c: '#ffd884', s: 'Light, luck and good company' }, root: { n: 'Root', c: '#93d06c', s: 'Patience and strength' },
  tide: { n: 'Tide', c: '#5cc4ec', s: 'Water, health and clear sight' }, moon: { n: 'Moon', c: '#bba6ff', s: 'Night, sleep and dreams' }, storm: { n: 'Storm', c: '#7ce9dc', s: 'Speed and quick decisions' },
};
export const RINGOF = Object.keys(EL), dist = (a, b) => { const d = Math.abs(RINGOF.indexOf(a) - RINGOF.indexOf(b)); return Math.min(d, 6 - d); };

// ---------- the plants ----------
// e: element. t: how strong, 1 to 3. h: hours to grow with water. y: sprigs. p: what a sprig sells for. s: what a seed costs. tea: the bonus of a cup of it (wear.js). x: the two elements that make its seed
export const PLANT = {
  marigold: { n: 'Marigold', e: 'ember', t: 1, tea: 'heat', d: 'Bright orange, and easy to grow. Almost every garden in Caldmere has some.' },
  chamomile: { n: 'Chamomile', e: 'dawn', t: 1, tea: 'charm', d: 'It smells of apples. People here drink it as tea in the evening, to calm down.' },
  comfrey: { n: 'Comfrey', e: 'root', t: 1, tea: 'steady', d: 'It has big rough leaves and a very long root. Bees love it.' },
  mint: { n: 'Water mint', e: 'tide', t: 1, tea: 'foot', d: 'It normally grows on river banks, so it needs a lot of water.' },
  lavender: { n: 'Lavender', e: 'moon', t: 1, tea: 'learn', d: 'Dorcas puts it under her pillow to sleep better, and she says that it helps.' },
  holly: { n: 'Sea holly', e: 'storm', t: 1, tea: 'dig', d: 'Blue and very prickly. It grows wild on the beach.' },
  lily: { n: 'Ember lily', e: 'ember', t: 2, x: ['ember', 'dawn'], tea: 'spin', d: 'The petals are warm to the touch. At night they glow a little.' },
  trumpet: { n: 'Saint\u2019s trumpet', e: 'dawn', t: 2, x: ['dawn', 'root'], tea: 'first', d: 'The flowers hang down all night. When the sun comes up, they lift their heads.' },
  mandrake: { n: 'Mandrake', e: 'root', t: 2, x: ['root', 'tide'], tea: 'bag', d: 'If you pick the leaves, it makes a noise like a quiet sigh. You get used to it.' },
  iris: { n: 'Drowned iris', e: 'tide', t: 2, x: ['tide', 'moon'], tea: 'keep', d: 'It comes from the flooded levels of the mine, but it grows on dry land too if you water it well.' },
  moonflower: { n: 'Moonflower', e: 'moon', t: 2, x: ['moon', 'storm'], tea: 'lamp', d: 'It stays closed all day. After dark it opens as wide as a saucer, and it\u2019s bright enough to read by.' },
  skybell: { n: 'Skybell', e: 'storm', t: 2, x: ['storm', 'ember'], tea: 'swift', d: 'The flowers ring softly when the weather is about to change.' },
  cinder: { n: 'Cinder rose', e: 'ember', t: 3, x: ['ember', 'root'], tea: 'mighty', d: 'Black petals with a glowing red edge, like paper that is just catching fire. It doesn\u2019t burn, though.' },
  candle: { n: 'King\u2019s candle', e: 'dawn', t: 3, x: ['dawn', 'tide'], tea: 'price', d: 'It grows taller than Pip. It stores the daylight, and glows with it until the morning.' },
  heartroot: { n: 'Heartroot', e: 'root', t: 3, x: ['root', 'moon'], tea: 'carat', d: 'The root lies on top of the soil. If you put your hand on it, you can feel it beating slowly, like a heart.' },
  reed: { n: 'Glass reed', e: 'tide', t: 3, x: ['tide', 'storm'], tea: 'clear', d: 'The stems are as clear as glass, and you can see the water rising inside them. They tinkle in the wind.' },
  sleeper: { n: 'Sleepwalker', e: 'moon', t: 3, x: ['moon', 'ember'], tea: 'luck', d: 'Its head slowly turns towards you when you walk past. It\u2019s a bit unsettling, but it\u2019s harmless.' },
  thunder: { n: 'Thunderhead', e: 'storm', t: 3, x: ['storm', 'dawn'], tea: 'trip', d: 'A purple ball of tiny sparks on a stalk. Don\u2019t touch it with anything made of iron, or you\u2019ll get a shock.' },
};
const T0 = [null, { h: 38, y: 4, p: 5, s: 6 }, { h: 66, y: 4, p: 21, s: 110 }, { h: 112, y: 4, p: 85, s: 1500 }]; for (const k in PLANT) PLANT[k] = { id: k, ...T0[PLANT[k].t], ...PLANT[k] };
export const MOONL = { h: 96, y: 3, p: 240, s: 0 }; Object.assign(PLANT, { /* the moon house: strength 4. They don't grow in the beds, nobody sells them, and no recipe for something simpler takes them (moonhouse.js) */
  owlorchid: { n: 'Owl orchid', e: 'moon', t: 4, d: 'Every flower has two round golden eyes. They’re open at night, and they follow you around the glasshouse.' },
  salamander: { n: 'Salamander fern', e: 'ember', t: 4, d: 'The edges of the leaves glow like the edge of burnt paper. The young ones in the middle are so hot that the rain hisses on them.' },
  dayseye: { n: 'Day’s eye', e: 'dawn', t: 4, d: 'It looks like a big daisy, but the yellow in the middle is a very small sun. You can warm your hands on it.' },
  stoneoak: { n: 'Stone oak', e: 'root', t: 4, d: 'An oak as high as your forearm. The trunk is real stone, and the leaves are thin green jade. It drops an acorn now and then.' },
  rainstring: { n: 'Rain string', e: 'tide', t: 4, d: 'Long strings of drops hang from it, and they never fall. If you hold a cup under them, it stays empty.' },
  glassthistle: { n: 'Glass thistle', e: 'storm', t: 4, d: 'The stem and the thorns are glass. There’s lightning in it, and it crackles when somebody walks past with a wool coat.' },
  welllily: { n: 'Well lily', e: 'tide', t: 4, odd: 1, d: 'It belongs to no element. It drinks mana out of the air, and if you put a flower into the well, it gives everything back.' },
  fingerroot: { n: 'Finger root', e: 'root', t: 4, odd: 1, d: 'A root that looks like a hand. The fingers close a little further every night. It takes hold of things, and it doesn’t let go again.' },
}); for (const k in PLANT) if (PLANT[k].t > 3) PLANT[k] = { id: k, ...MOONL, ...PLANT[k] };
// Beyond rare: 5 is Fabled, 6 is Mythical. Nobody sells their seeds. x: opposite elements for the Fabled ones. from: where the others are found. Every one of them always leaves a seed behind, so you can't lose it.
// need: what it wants before it grows. day, night: only then. wet: not at all when it's dry. alone: nothing next to it. company: something next to it in flower. { f, n }: it waits at a quarter until you've given it that
const T5 = { 5: { h: 120, y: 3, p: 260, s: 0 }, 6: { h: 170, y: 2, p: 900, s: 0 } }, NEW = {
  mistlily: { n: 'Mist lily', e: 'tide', t: 5, x: ['ember', 'tide'], tea: 'clear', need: 'wet', d: 'Warm mist comes out of the flowers all day and runs down over the leaves. Your glasses would fog up.' },
  eclipse: { n: 'Eclipse', e: 'moon', t: 5, x: ['dawn', 'moon'], h: 62, tea: 'luck', need: 'night', d: 'A flower as black as a hole, with a thin ring of light round it. You can look straight at it, but it\u2019s hard to look away again.' },
  lightning: { n: 'Lightning tree', e: 'storm', t: 5, x: ['root', 'storm'], tea: 'swift', need: 'alone', d: 'A small bare tree that looks as if lightning had struck it. The lightning is still in there, and it runs up and down inside the cracks.' },
  coalblossom: { n: 'Coal blossom', e: 'ember', t: 5, from: 'mine', tea: 'heat', need: { f: 'coal', n: 4 }, d: 'It grows on lumps of coal and burns with small blue petals. In the ash of the Ash Fields the seeds can wait for a thousand years.' },
  firstfern: { n: 'First fern', e: 'root', t: 5, from: 'mine', tea: 'carat', need: 'company', d: 'There were ferns like this one before there were any birds. The seed had been lying in a drop of amber all that time.' },
  beacon: { n: 'Beacon flower', e: 'dawn', t: 5, from: 'ship', h: 86, tea: 'charm', need: 'day', d: 'The flower is a lamp on a tall stalk. On the coast that it comes from, small boats find their way home by it.' },
  phoenix: { n: 'Phoenix plume', e: 'ember', t: 6, x: ['ember', 'dawn'], tea: 'mighty', need: { f: 'fireweed', n: 1 }, d: 'The petals are long feathers of fire. When you pick them, the whole plant falls to ash, and the next one comes up out of it.' },
  drownstar: { n: 'Drowned star', e: 'moon', t: 6, x: ['tide', 'moon'], h: 90, tea: 'price', need: 'night', d: 'A ball of water hangs in the air above the leaves, without a glass round it. There\u2019s a small star inside, and it\u2019s swimming.' },
  goldbough: { n: 'Golden bough', e: 'root', t: 6, from: 'mine', tea: 'bag', need: { f: 'au', n: 40 }, d: 'The bark is brown and ordinary. The leaves are gold, as thin as paper, and they ring when the wind goes through them.' },
  cloud: { n: 'Tethered cloud', e: 'storm', t: 6, from: 'ship', tea: 'trip', need: 'alone', d: 'A stalk, and on top of it a cloud as big as a pillow. It rains on its own roots every evening, and sometimes it thunders very quietly.' },
}; for (const k in NEW) PLANT[k] = { id: k, ...T5[NEW[k].t], ...NEW[k] }; export const fabled = k => (PLANT[k]?.t || 0) > 4, FAB = Object.keys(NEW);
export const plantsOf = (e, t) => Object.values(PLANT).filter(p => p.t < 5 && (!e || p.e === e) && (!t || p.t >= t)), TN = ['', 'Common', 'Uncommon', 'Rare', 'Moonlit', 'Fabled', 'Mythical'];
// What it is waiting for, in a few words, or nothing. h: the hour. Fed: p.f
export const waits = (p, i, h = S.hour) => { const N = PLANT[p?.k]?.need; if (!N || p.g >= 1) return ''; if (N.f) return p.f || p.g < .249 ? '' : N.f; if (N === 'day') return h >= 6 && h < 20 ? '' : N; if (N === 'night') return h >= 20 || h < 6 ? '' : N; if (N === 'wet') return p.w > 0 || gd().pipe ? '' : N; const B = beside(i); return N === 'alone' ? B.some(q => q.k) ? N : '' : N === 'company' ? B.some(q => q.k && q.k !== p.k && q.g >= 1) ? '' : N : ''; };
// A sprig of one of them in an enchantment. k: how much stronger it gets, when the plant belongs to the same element or to a neighbour of it. Otherwise it's half of that. load: how much heavier. calm: opposites leave each other alone. all: what the others on the piece get from it. risk: how much of the danger is left
export const WITH = {
  mistlily: { k: 1.36, calm: 1, d: 'Elements that fight leave each other alone completely.' }, eclipse: { k: 1.36, all: .12, d: 'Everything else on the piece gets a little stronger, too.' }, lightning: { k: 1.5, load: 1.25, d: 'It’s stronger than the others of its kind, but it weighs a quarter more on the piece.' },
  coalblossom: { k: 1.36, risk: .2, d: 'A piece with too much on it is only a fifth as likely to break.' }, firstfern: { k: 1.36, load: .65, d: 'It weighs on the piece a third less.' }, beacon: { k: 1.36, fit: 1.8, d: 'Metal and stones that suit the enchantment help it nearly twice as much.' },
  phoenix: { k: 1.7, risk: 0, d: 'A piece with too much on it can’t break at all.' }, drownstar: { k: 1.7, all: .2, calm: 1, d: 'Everything else on the piece gets stronger, too, and elements that fight leave each other alone.' }, goldbough: { k: 1.7, load: .5, d: 'It weighs only half as much on the piece.' }, cloud: { k: 1.95, load: 1.2, d: 'Nothing else makes it as strong as this, but it weighs a fifth more on the piece.' },
}, withSay = k => `${PLANT[k].t > 5 ? 'The enchantment gets much stronger' : 'The enchantment gets a good third stronger'}${k === 'cloud' ? ', nearly twice as strong' : ''}. For elements on the other side of the ring, it only does half as much. ${WITH[k].d} It takes one sprig.`;
export const withK = (r, L) => { const W = WITH[r]; return !W ? 1 : Math.min(...L.map(e => dist(e, PLANT[r].e))) < 2 ? W.k : 1 + (W.k - 1) / 2; };
export const FOOD = { coal: 'four lumps of coal', fireweed: 'one sprig of fireweed from the Burnt Hill', au: '40 grams of pure gold' };
export const NEEDS = { day: 'It only grows while the sun is up.', night: 'It only grows at night.', wet: 'It stops growing as soon as it\u2019s dry, and it drinks twice as much as the others.', alone: 'It doesn\u2019t grow while there is anything next to it.', company: 'It only grows next to another kind of plant that is in flower.' }, needSay = k => { const N = PLANT[k]?.need; return !N ? '' : N.f ? `It stops at a quarter of its size, until you\u2019ve given it ${FOOD[N.f]}.` : NEEDS[N]; };

// ---------- things that help an enchantment along, one at a time. They come from all over the place ----------
export const REAG = {
  wax: { n: 'Beeswax', w: 'From a hive in your garden, or from Bettany Reeve', p: 45, d: 'Holds the sign in place. You have more time for every step.' },
  glowcap: { n: 'Glowcap', w: 'Grows in every mine, where it is darkest', p: 30, d: 'Makes the enchantment lighter, so it weighs on the piece a fifth less.' },
  pearl: { n: 'Cave pearl', w: 'From the pools of the Drowned Stair, and now and then in a strongbox', p: 160, d: 'Elements that fight do each other half the harm.' },
  amber: { n: 'Amber', w: 'The Magpie brings it, and the harbour finds it', p: 260, d: 'There is often a small insect inside. The enchantment is an eighth stronger.' },
  quick: { n: 'Quicksilver', w: 'From the bottom of the deeper mines', p: 380, d: 'It keeps the metal supple. A piece with too much on it is only half as likely to break.' },
  star: { n: 'Star ash', w: 'You find it on a few trips in a hundred. Nobody sells it', p: 1500, d: 'The enchantment is a quarter stronger, and a good deal heavier for the piece.' },
  // From the forest. None of them grows in a garden (forage.js)
  resin: { n: 'Pine resin', w: 'Runs out of the pines in the Near Wood', p: 60, f: 1, d: 'It seals the sign. The enchantment is a little stronger, and you have a little more time for every step.' },
  horn: { n: 'Shed antler', w: 'The deer leave them in the Long Stand', p: 170, f: 1, d: 'Metal and stones that suit the enchantment help it twice as much.' },
  myrtle: { n: 'Bog myrtle', w: 'Only grows in the wet ground of the Mere', p: 220, f: 1, d: 'Makes the enchantment much lighter, so it weighs on the piece a third less.' },
  fireweed: { n: 'Fireweed', w: 'The first flower on the Burnt Hill', p: 420, f: 1, d: 'A piece with too much on it is only a quarter as likely to break.' },
  ghost: { n: 'Ghost pipe', w: 'Grows in the Old Dark, where there is no light at all', p: 620, f: 1, d: 'It has no colour and takes no sides. Elements that fight leave each other alone completely.' },
  mistle: { n: 'Mistletoe', w: 'High up in the oldest trees of the Heartwood', p: 1400, f: 1, d: 'The enchantment is a third stronger, and no heavier for the piece.' },
  thrift: { n: 'Sea thrift', w: 'Grows on the very edge of the Cliff Pines', p: 760, f: 1, k: 1.16, load: .8, d: 'It lives on wind and salt. The enchantment is a sixth stronger, and weighs a fifth less on the piece.' },
  beard: { n: 'Beard moss', w: 'Hangs from the old cedars of the High Walks', p: 980, f: 1, k: 1.08, all: .1, d: 'It only grows where the air is clean. Everything else on the piece gets a little stronger, too.' },
  snowrose: { n: 'Snow rose', w: 'Flowers under the snow of the Winter Wood', p: 1900, f: 1, k: 1.26, load: .68, d: 'It doesn\u2019t mind the cold, and it doesn\u2019t need much. The enchantment is a quarter stronger, and weighs a third less on the piece.' },
  lithop: { n: 'Living stones', w: 'Between the pebbles in the Stone Wood. You only see them when they flower', p: 2300, f: 1, k: 1.2, all: .2, d: 'It looks like a stone, and it lives like one. The enchantment is a fifth stronger, and so is everything else on the piece.' },
  hush: { n: 'Hush lily', w: 'Hangs its head in the Still Wood, where nothing else flowers', p: 2700, f: 1, k: 1.28, load: .85, all: .1, d: 'When you hold it to your ear, you hear nothing at all. The enchantment is a good quarter stronger and a little lighter, and the others on the piece grow with it.' },
  tooth: { n: 'Root tooth', w: 'From the trees in the Still Wood that aren\u2019t trees', p: 3300, f: 1, k: 1.5, load: 1.3, d: 'It\u2019s as long as your hand, and it isn\u2019t wood. The enchantment is half as strong again, but it also weighs almost a third more on the piece.' },
  // only from whoever is in charge of a dungeon (halls.js)
  oweink: { n: 'Ledger ink', w: 'From the Steward of the Counting House, and from nobody else', p: 2400, k: 1.34, load: .9, all: .06, d: 'It\u2019s four hundred years old, and it still isn\u2019t dry. The enchantment is a third stronger and a little lighter, and it helps the others on the piece as well.' },
  songwax: { n: 'Singing wax', w: 'From the Cantor of the Drowned Choir, and from nobody else', p: 3000, k: 1.38, all: .12, d: 'It hums when you hold it in your hand. The enchantment is almost two fifths stronger, and everything else on the piece hums along.' },
  slagglass: { n: 'Slag glass', w: 'From the First Smith in the First Forge, and from nobody else', p: 3600, k: 1.44, all: .06, d: 'It ran down from his shoulders while he worked, and it is still warm inside. The enchantment is more than two fifths stronger, and it helps the others on the piece a little.' },
  heartacorn: { n: 'An acorn from the owl’s heart', w: 'From the Warden of the Hollow Oak, and from nobody else', p: 2300, k: 1.34, load: .82, d: 'Whoever carved him put it in before they closed him up. The enchantment is a third stronger, and it weighs much less on the piece.' },
  redsap: { n: 'Red sap', w: 'From the Foreman under the beech, and from nobody else', p: 3100, k: 1.46, load: 1.1, d: 'It runs very slowly, and always uphill. The enchantment is almost half as strong again, and slightly heavier for the piece.' },
  oldlight: { n: 'Old light', w: 'From the Lodger on the level without a name, and from nobody else', p: 3000, k: 1.36, all: .1, d: 'It’s in a bottle, and it moves when you look away. The enchantment is a third stronger, and everything else on the piece shines along with it.' },
  toadst: { n: 'Toadstone', w: 'From the Toad of the Old Baths, and from nobody else', p: 2100, k: 1.32, load: .85, d: 'A smooth brown stone that is always as warm as a hand. The enchantment is almost a third stronger, and it weighs less on the piece.' },
  angloil: { n: 'Oil from the green lantern', w: 'From the Angler on the Night Ferry, and from nobody else', p: 3300, k: 1.42, all: .08, d: 'It gives light without burning. The enchantment is two fifths stronger, and it helps the others on the piece as well.' },
  lastink: { n: 'A drop of the last ink', w: 'From the Last Page in the Closed Stacks, and from nobody else', p: 5800, k: 1.62, all: .09, d: 'It’s black, and it won’t ever dry. When you hold the bottle up to your ear, you can hear somebody turning a page. The enchantment is three fifths as strong again, and it helps the others on the piece as well.' },
  lastwatch: { n: 'A stub from the last watch', w: 'From the captain in the Lower Halls, and from nobody else', p: 5300, k: 1.58, all: .08, d: 'It’s the end of a candle. It has been burning for three hundred years, and it isn’t any shorter than it was yesterday. The enchantment is more than half as strong again, and it helps the others on the piece as well.' },
  wavedrop: { n: 'A drop of the high water', w: 'From the Tide in the other town, and from nobody else', p: 5000, k: 1.56, all: .08, d: 'It keeps its shape even without a bottle, and it leans towards the harbour twice a day. The enchantment is more than half as strong again, and it helps the others on the piece as well.' },
  lastcol: { n: 'The last colour', w: 'From the Collection in the house without a number, and from nobody else', p: 4700, k: 1.54, all: .08, d: 'A small glass jar with a bit of light in it. If you look at it for long enough, it’s always the colour that you like best. The enchantment is more than half as strong again, and it helps the others on the piece as well.' },
  sealwax: { n: 'Red sealing wax', w: 'From the Quartermaster on the Carriers’ Road, and from nobody else', p: 4500, k: 1.52, all: .08, d: 'Whatever you seal with it stays where it is. The enchantment is half as strong again, and it helps the others on the piece as well.' },
  oldsalt: { n: 'Old salt', w: 'From Button in the Salt Stair, and from nobody else', p: 4600, k: 1.5, all: .09, d: 'It’s a grey lump that never gets damp, and nothing that lies next to it ever goes bad. The enchantment is half as strong again, and it helps the others on the piece as well.' },
  sparemin: { n: 'A spare minute', w: 'From the Regulator in the Winding Tower, and from nobody else', p: 4300, k: 1.48, all: .09, d: 'It ticks in a small glass tube, and it’s exactly as long as it ought to be. The enchantment is almost half as strong again, and it helps the others on the piece as well.' },
  // and from the big ones outside (wildlords.js)
  kingchalk: { n: 'King’s chalk', w: 'From an old king crab, and from nobody else', p: 1100, k: 1.28, load: .9, d: 'He rubbed it off the stones on his back, year after year. The enchantment is more than a quarter stronger, and a little lighter for the piece.' },
  oldvelvet: { n: 'Velvet from the old antlers', w: 'From the Old Stag, and from nobody else', p: 1500, k: 1.3, load: .8, d: 'It smells of rain. The enchantment is almost a third stronger, and weighs a fifth less on the piece.' },
  blackhoney: { n: 'Black honey', w: 'From the mother in the Hive, and from nobody else', p: 1800, k: 1.32, all: .08, d: 'It takes a whole day to run off a spoon. The enchantment is a third stronger, and everything else on the piece gets a little of it, too.' },
  ashscale: { n: 'A scale from the old eel', w: 'From the old eel in the Ash Fields, and from nobody else', p: 2200, k: 1.4, load: 1.06, d: 'You can warm your hands on it. The enchantment is two fifths stronger, and slightly heavier for the piece.' },
  wickfat: { n: 'Wick fat', w: 'From the Lamplighter in the Flooded Dark, and from nobody else', p: 2800, k: 1.4, all: .08, d: 'It burns without getting any smaller. The enchantment is two fifths stronger, and it lights up the others on the piece as well.' },
  roseoil: { n: 'Oil of the Rose', w: 'From the Rose in the Thorn Garden, and from nobody else', p: 3000, k: 1.36, all: .14, d: 'One drop is enough for a house. The enchantment is a third stronger, and so, nearly, is everything else on the piece.' },
  bellrust: { n: 'Rust from the bell', w: 'From the Bellwether on the Bridges, and from nobody else', p: 3100, k: 1.44, load: .95, d: 'When you shake the bag, it rings. The enchantment is more than two fifths stronger, and a little lighter for the piece.' },
  mawpearl: { n: 'A pearl from the Maw', w: 'From the Maw, and from nobody else', p: 3800, k: 1.5, all: .06, d: 'It had something in there that it couldn’t swallow. The enchantment is half as strong again, and it helps the others on the piece a little.' },
  leaven: { n: 'The Miller\u2019s leaven', w: 'From the Miller of the Drowned Mill, and from nobody else', p: 2200, k: 1.4, load: 1.12, d: 'It has been rising for a hundred years. The enchantment is two fifths stronger, and slightly heavier for the piece.' },
  fernseed: { n: 'Fern seed', w: 'From the tall ferns of the Fern Valley, and nobody believes that it exists', p: 1650, f: 1, k: 1.42, load: 1.1, d: 'The enchantment is two fifths stronger, and only a little heavier for the piece.' },
};

// ---------- what you have ----------
export const herbs = () => S.herb ||= {}, seeds = () => S.seed ||= {}, reags = () => S.rg ||= {};
export const have = h => herbs()[h]?.n || 0, sprigs = () => Object.values(herbs()).reduce((a, h) => a + h.n, 0);
export function addHerb(h, n, q) { const H = herbs(), o = H[h] || { n: 0, q: 0 }; H[h] = { n: o.n + n, q: Math.round((o.q * o.n + q * n) / (o.n + n) * 100) / 100 }; changed('garden'); }
export function takeHerb(h, n) { const H = herbs(), o = H[h]; if (!o) return 0; o.n -= n; const q = o.q; if (o.n <= 0) delete H[h]; changed('garden'); return q; }
export const addSeed = (h, n = 1) => { seeds()[h] = (seeds()[h] || 0) + n; bookG().k[h] = 1; changed('garden'); }, addReag = (r, n = 1) => { reags()[r] = (reags()[r] || 0) + n; if (reags()[r] <= 0) delete reags()[r]; changed('garden'); };
export const qWord = q => q >= .9 ? 'perfect' : q >= .72 ? 'fresh' : q >= .5 ? 'fair' : 'poor', herbPrice = (h, n = 1) => Math.max(1, Math.round(PLANT[h].p * (.5 + .7 * (herbs()[h]?.q ?? .7)) * n * (1 + .08 * sk('bunch')) * guildUp('garden')));
// Of one element, strong enough, the weakest first and the poorest last: what a recipe takes when you do not choose yourself
export const herbsFor = (e, t) => Object.keys(herbs()).filter(h => PLANT[h]?.e === e && (t > 3 ? PLANT[h].t === 4 && !PLANT[h].odd : PLANT[h].t >= t && PLANT[h].t < 4)).sort((a, b) => PLANT[a].t - PLANT[b].t || herbs()[b].q - herbs()[a].q);

// ---------- the garden itself ----------
export const KEY = 260, BEDS = 4, PER = 4; // four beds of four plots
export const UPG = {
  beds: { n: 'Beds', lv: [null, { n: 'One bed' }, { n: 'Two beds', cost: 900 }, { n: 'Three beds', cost: 6500 }, { n: 'Four beds', cost: 32000 }], d: 'Clear another bed: pull the brambles, mend the boards, turn the soil. Four more plots.' },
  can: { n: 'Watering can', lv: [null, { n: 'A tin can with a dent' }, { n: 'Copper can', cost: 420, d: 'Holds twice as much, and has a proper rose on the spout.' }, { n: 'The long-necked can', cost: 5200, d: 'You never have to fill it. You found it in the shed, and you don\u2019t know how it works.' }] },
  soil: { n: 'Soil', lv: [null, { n: 'Tired soil' }, { n: 'Compost', cost: 650, d: 'Everything comes out a little better, and faster.' }, { n: 'Black soil', cost: 9000, d: 'Better again, and one more sprig from every plot.' }] },
  hive: { n: 'Bees', lv: [{ n: 'No bees' }, { n: 'A straw hive', cost: 2400, d: 'Two plants that flower side by side make a new seed twice as often. There is beeswax every third day.' }, { n: 'Three hives', cost: 15000, d: 'New seeds come more often still, and there is wax every day.' }] },
  frame: { n: 'Glass', lv: [{ n: 'Open beds' }, { n: 'Cold frames', cost: 14000, d: 'Glass over the beds at night. Everything grows a quarter faster.' }] },
  pipe: { n: 'Pipes', lv: [{ n: 'Carried water' }, { n: 'Clay pipes', cost: 48000, d: 'Laid under the beds from the tank on the roof. The garden waters itself.' }] },
}; for (const u of Object.values(UPG)) for (const l of u.lv) if (l?.cost) l.cost = later(l.cost);
export const abs = () => S.day * 24 + S.hour; // hours since the beginning, straight on through the nights
export const gd = () => S.gd ||= { own: 0, beds: 1, can: 1, soil: 1, hive: 0, frame: 0, pipe: 0, p: [], t: abs(), full: 1, wax: 0, n: 0 }, mine = () => !!S.gd?.own;
export const bookG = () => S.gb ||= { k: {}, x: {}, g: {} }; // k: seeds that you have had. x: crosses that you have seen. g: how often you have grown each
export const plots = () => gd().beds * PER, plot = i => gd().p[i] ||= {}, canSize = () => [0, 5, 10, 99][gd().can], gardenUp = (k, cost) => { if (!pay(cost)) return false; gd()[k]++; changed('garden'); return true; };
export const speed = (p, i) => (S.gk?.be?.[i] ? bell.k(i) : 1) * (lawOn('plots') ? 1.25 : 1) * (S.rel?.satchel ? 1.125 : 1) * (p.w > 0 || gd().pipe ? 1 : .42) * (p.d ? .72 : 1) * (1 + .25 * gd().frame) * (gd().pn ? 1.1 : 1) /* your own panes in the glasshouse */ * (1 + .06 * (gd().soil - 1)) * (sk('both21') && S.eng?.coal > 0 ? 1.1 : 1) * (sk('both34') && S.fo?.last >= S.day - 1 ? 1.15 : 1) * (1 + .06 * sk('thumb') + .04 * sk('both50')) * (PLANT[p.k]?.t > 1 ? 1 + .12 * sk('exotic') : 1) * (sk('company') && beside(i).some(q => q.k && q.k !== p.k) ? 1.15 : 1);
export const bell = { k: () => 1 }; // a glass bell over this plant (glasslinks.js)
const beside = i => [i % PER ? i - 1 : -1, i % PER < PER - 1 ? i + 1 : -1].filter(j => j >= 0 && j < plots()).map(j => plot(j));
export const crossOf = (a, b) => { const A = PLANT[a], B = PLANT[b]; const up = A && [0, 2, 3, 5, 0, 6][A.t]; if (!A || !B || A.t !== B.t || !up) return null; return Object.values(PLANT).find(p => p.t === up && p.x && (p.x[0] === A.e && p.x[1] === B.e || p.x[0] === B.e && p.x[1] === A.e))?.id || null; };
export const crossOdds = (t = 1) => Math.min(.75, .16 * (1 + gd().hive) * (1 + .3 * sk('pollen'))) * (t > 4 ? .3 : t > 2 ? .4 : 1);
// Everything that has happened out there since the last time anybody looked. Returns what is new.
export function growOn(r = Math.random) {
  const G = gd(), now = abs(); let h = now - G.t; if (!(h > 0)) { G.t = Math.min(G.t, now); return null; } h = Math.min(h, 24 * 30); let t = now - h; G.t = now; const N = { ripe: 0, cross: 0, wax: 0 }; if (!G.own) return N;
  while (t < now - 1e-6) {
    const st = Math.min(1, now - t), morning = Math.floor((t + st - 6) / 24) > Math.floor((t - 6) / 24); t += st;
    for (let i = 0; i < plots(); i++) { const p = plot(i); if (!p.k) continue; if (p.g < 1) { const P = PLANT[p.k], v = waits(p, i, (t - st / 2) % 24) ? 0 : speed(p, i), was = p.g; p.g = Math.min(P.need?.f && !p.f ? Math.max(was, .25) : 1, p.g + st * v / P.h); p.n = (p.n || 0) + st; p.c = (p.c || 0) + st * ((p.w > 0 || G.pipe ? .75 : 0) + (p.d ? 0 : .25)); if (p.g >= 1 && was < 1) N.ripe++; } p.w = Math.max(0, (p.w || 0) - st * (PLANT[p.k].need === 'wet' ? 2 : 1) / (22 * (1 + .2 * sk('mulch')))); }
    if (morning) { for (let i = 0; i < plots(); i++) { const p = plot(i); if (p.k && !p.d && p.g > .12 && p.g < 1 && r() < .2 * (1 - .3 * sk('hoe')) * ((S.folk?.bettany?.lv || 0) > 2 ? .35 : 1)) p.d = 1; if (p.k && p.g >= 1 && !p.x && i % PER < PER - 1 && i + 1 < plots()) { const q = plot(i + 1); if (q.k && q.g >= 1 && !q.x) { const c = crossOf(p.k, q.k); if (c && r() < crossOdds(PLANT[p.k].t)) { (r() < .5 ? p : q).x = c; N.cross++; } } } } if (G.hive) { G.wx = (G.wx || 0) + (G.hive > 1 ? 1 : 1 / 3); while (G.wx > .99) { G.wx -= 1; G.wax = Math.min(6, (G.wax || 0) + 1); N.wax++; } } }
  }
  return N;
}
export const qualityOf = p => clamp(.34 + .5 * clamp((p.c || 0) / Math.max(1, p.n || 1)) + .05 * (gd().soil - 1) + .03 * sk('thumb')), dry = p => p.k && p.g < 1 && !(p.w > .02) && !gd().pipe;
export function sow(i, k) { const L = seeds(); if (!L[k] || plot(i).k) return false; if (--L[k] <= 0) delete L[k]; gd().p[i] = { k, g: sk('sill') ? .25 : 0, w: gd().pipe ? 1 : 0, d: 0, c: 0, n: 0 }; bookG().k[k] = 1; changed('garden'); return true; }
export function reap(i, r = Math.random) { // everything off one plot. Returns { k, n, q, seed, cross }
  const p = plot(i), P = PLANT[p.k]; if (!P || p.g < 1) return null; const q = qualityOf(p), out = { k: p.k, q, n: P.y + (gd().soil > 2 ? 1 : 0) + (r() < .25 * sk('armful') ? 1 : 0) + (r() < .25 * sk('armful') ? 1 : 0), seed: P.t > 4 ? 1 : r() < [0, .55, .5, .45][P.t] + .1 * sk('saver') ? 1 : 0, cross: p.x || '' };
  if (P.t < 3 && r() < .18 || P.t > 4 && r() < .1 + .05 * sk('saver')) out.seed++; addHerb(p.k, out.n, q); if (out.seed) addSeed(p.k, out.seed); if (p.x) { out.fresh = !bookG().x[p.x]; bookG().x[p.x] = 1; addSeed(p.x, 1 + (r() < .25 * sk('saver') ? 1 : 0)); } bookG().g[p.k] = (bookG().g[p.k] || 0) + 1; gd().n = (gd().n || 0) + 1; gd().p[i] = sk('ever') ? { k: p.k, g: 0, w: p.w || 0, d: 0, c: 0, n: 0 } : {}; changed('garden'); return out;
}
export const dig = i => { const k = plot(i).k; gd().p[i] = {}; if (fabled(k)) addSeed(k); changed('garden'); }; // turn it over and start again. The seed of one that is beyond rare is still in there
// What some of them have to be given: how much of it you have, and giving it
export const food = f => f === 'coal' ? Math.floor((S.eng?.heap || 0) + (S.eng?.coal || 0)) : f === 'au' ? Math.floor(S.ore.au || 0) : reags()[f] || 0, SACK = 160;
export function feed(i, bought) { const p = plot(i), N = PLANT[p.k]?.need; if (!N?.f || p.f || !bought && food(N.f) < N.n) return false; if (N.f === 'coal') { if (!bought) { const a = Math.min(N.n, S.eng.heap || 0); S.eng.heap = (S.eng.heap || 0) - a; S.eng.coal -= N.n - a; changed('engine'); } } else if (N.f === 'au') { S.ore.au -= N.n; changed('stock'); } else addReag(N.f, -N.n); p.f = 1; changed('garden'); return true; }
// Would something here be in the way of a plant that wants to be alone? And should this one stay a little longer, because of what stands next to it? (for the machine)
export const crowd = (i, k) => PLANT[k]?.need === 'alone' ? beside(i).some(q => q.k) : beside(i).some(q => PLANT[q.k]?.need === 'alone');
export const stay = i => { const p = plot(i); return !p.x && beside(i).some(q => { if (!q.k || q.k === p.k || q.x) return false; if (PLANT[q.k].need === 'company' && q.g < 1) return true; const c = crossOf(p.k, q.k); return !!c && !bookG().x[c]; }); };
export const met = () => FAB.some(k => bookG().k[k]); // have you ever had one of them?

export const bloom = () => mine() && new Set(gd().p.filter(p => p.k && p.g >= 1).map(p => p.k)).size >= 4 ? 1 : 0; // enough of a show for people to talk about

// ---------- a cup of tea: one a day, and it lasts until you go to bed ----------
export const tea = () => S.tea?.d === S.day ? S.tea : null, tea2 = () => S.tea2?.d === S.day ? S.tea2 : null, teaV = h => [0, 1.1, 1.7, 2.5, 0, 3.2, 4.2][PLANT[h].t] * (.6 + .5 * (herbs()[h]?.q ?? .7)) * (1 + .2 * sk('brew')) * guildFour('garden');
export const thirsty = h => PLANT[h] && PLANT[h].t !== 4 && (!tea() || sk('cup2') && !tea2() && tea().h !== h);
export function drink(h) { if (!thirsty(h) || have(h) < 1) return false; const v = teaV(h); takeHerb(h, 1); S[tea() ? 'tea2' : 'tea'] = { h, b: PLANT[h].tea, v, d: S.day }; changed('wear'); return true; }

// ---------- what Bettany has today ----------
export function seedStock() { const w = Math.floor(S.day / 4), r = S.rep.renown, L = plantsOf(0, 1).filter(p => p.t === 1).map(p => p.id), D = plantsOf(0, 2).filter(p => p.t === 2).map(p => p.id); if (r >= 25 || rankAny() > 1) L.push(D[w % 6]); if ((S.folk?.bettany?.lv || 0) > 1) L.push(D[(w * 5 + 4) % 6]); if (r >= 60 || rankAny() > 2) L.push(D[(w * 5 + 2) % 6 === w % 6 ? (w + 3) % 6 : (w * 5 + 2) % 6]); return [...new Set(L)]; }
