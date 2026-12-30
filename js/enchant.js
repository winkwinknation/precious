// Enchanting, the rules. What each enchantment does, how several on one piece help or hinder each other, and how much a piece can bear.
// Six elements stand in a ring. Neighbours help each other, opposites fight, and the ones in between leave each other alone. Every metal and every stone belongs to one of them (wear.js).
// The table and its windows are in table.js, the work itself in craft_enchant.js.
import { S, DESIGNS, GEMS, METALS, changed, extra } from './state.js';
import { matched, STAT, METALW, GEMW, SLOT, slotOf, mixOf, might, hooks, soft, say, partsOf, doing } from './wear.js';
import { clamp } from './core.js';
import { EL, RINGOF, dist, PLANT, REAG, herbsFor, have, takeHerb, addHerb, reags, addReag, bloom, FAB, WITH, withK, met } from './herbs.js';
export { EL, RINGOF };
import { sk } from './skills.js'; import { X4, QU4 } from './xdata.js';
import { egWhat } from './engraving.js';

// ---------- the enchantments ----------
// e: element (two of them: a paradox, which fights with nothing). t: how deep it goes, 1 to 3. r: the two dusts that it was found with; without one, it is in the thin book that comes with the table.
// amp(part): how much stronger it makes one thing that the piece does already. b: a bonus of its own, from STAT. d: in words.
const kin = e => ({ e, t: 1, n: `Kindred ${EL[e].n.toLowerCase()}`, amp: p => p.g && p.e === e ? .45 : 0, d: `Every stone of ${EL[e].n.toLowerCase()} in the piece does much more.` });
export const ENCH = {
  kember: kin('ember'), kdawn: kin('dawn'), kroot: kin('root'), ktide: kin('tide'), kmoon: kin('moon'), kstorm: kin('storm'),
  bars: { e: 'ember', t: 2, r: ['ember', 'ember'], n: 'Forge heart', b: 'bars', d: 'Your bars come out of the mould better.' },
  morn: { e: 'dawn', t: 2, r: ['dawn', 'dawn'], n: 'Daybreak', b: 'morn', d: 'Until noon, work takes much less of the day.' },
  ore: { e: 'root', t: 2, r: ['root', 'root'], n: 'Mother lode', b: 'ore', d: 'There is more ore in every vein that you dig.' },
  choir: { e: 'tide', t: 1, r: ['tide', 'tide'], n: 'Choir', amp: p => p.small || p.dust ? 2 : 0, d: 'Small stones and crushed stone in the piece count for three times as much.' },
  late: { e: 'moon', t: 2, r: ['moon', 'moon'], n: 'Night shift', b: 'late', d: 'After dark, time passes more slowly for you.' },
  rush: { e: 'storm', t: 2, r: ['storm', 'storm'], n: 'Afterstorm', b: 'rush', d: 'When a gem comes free, you dig much faster for a while.' },
  best: { e: 'dawn', t: 2, r: ['ember', 'dawn'], n: 'First light', b: 'best', d: 'The first piece you finish each day turns out better.' },
  grain: { e: 'root', t: 1, r: ['dawn', 'root'], n: 'Deep grain', amp: p => p.m ? .7 : 0, d: 'The metal of the piece does much more.' },
  safe: { e: 'tide', t: 2, r: ['root', 'tide'], n: 'Soft water', b: 'safe', d: 'Now and then, a blow that should have damaged a gem does nothing to it at all.' },
  dream: { e: 'moon', t: 2, r: ['tide', 'moon'], n: 'Dreaming', b: 'dream', d: 'You learn something every night, in your sleep.' },
  sight: { e: 'moon', t: 3, r: ['moon', 'storm'], n: 'Foresight', b: 'sight', d: 'Gems shimmer through the rock when you come close.' },
  warm: { e: 'ember', t: 2, r: ['storm', 'ember'], n: 'Never cold', b: 'warm', d: 'The furnace is already hot when you light it.' },
  mill: { e: 'root', t: 1, r: ['ember', 'root'], n: 'Fine grinding', b: 'mill', d: 'You get more dust out of the stone mill.' },
  tip: { e: 'dawn', t: 2, r: ['dawn', 'tide'], n: 'Open hand', b: 'tip', d: 'Now and then, a customer leaves a fifth on top of the price.' },
  wait: { e: 'root', t: 2, r: ['root', 'moon'], n: 'Patience', b: 'wait', d: 'Things that you made some days ago sell for more.' },
  ship: { e: 'tide', t: 2, r: ['tide', 'storm'], n: 'Fair wind', b: 'ship', d: 'Everything on the Magpie is cheaper for you.' },
  refund: { e: 'ember', t: 3, r: ['moon', 'ember'], n: 'Banked embers', b: 'refund', d: 'Now and then, a piece needs only half of its metal.' },
  haste: { e: 'storm', t: 3, r: ['storm', 'dawn'], n: 'Quickening', b: 'haste', d: 'You dig, cut and work faster, all of it.' },
  steam: { e: ['ember', 'tide'], t: 3, r: ['ember', 'tide'], n: 'Steam', amp: p => p.g ? .32 : 0, d: 'Every stone in the piece does more, whatever it is.' },
  eclipse: { e: ['dawn', 'moon'], t: 3, r: ['dawn', 'moon'], n: 'Eclipse', b: 'echo', v: 1.6, d: 'Everything else that you wear works better.' },
  loose: { e: ['root', 'storm'], t: 3, r: ['root', 'storm'], n: 'Fault line', b: 'loose', d: 'Now and then, a gem falls out of the rock at the first touch, unharmed.' },
  // Only for watches. The three without r come with the first watch; the others show themselves when you burn the two plants while you are wearing one
  wspring: { wt: 1, e: 'ember', t: 1, n: 'Strong spring', amp: p => p.cw ? 1.2 : 0, d: 'The clockwork of the watch does much more for you.' },
  wnoon: { wt: 1, e: 'dawn', t: 1, n: 'High noon', b: 'noon', d: 'Around noon, customers pay more.' },
  wwake: { wt: 1, e: 'moon', t: 1, n: 'Early alarm', b: 'wake', d: 'You wake up earlier, and just as rested.' },
  wrhythm: { wt: 1, e: 'root', t: 2, r: ['root', 'root'], n: 'In step', b: 'rhythm', d: 'Every piece of work makes the next one that day quicker.' },
  wopen: { wt: 1, e: 'dawn', t: 2, r: ['dawn', 'root'], n: 'Long evening', b: 'open', d: 'You can serve customers for longer in the evening.' },
  wstep: { wt: 1, e: 'storm', t: 2, r: ['storm', 'storm'], n: 'Half a second', b: 'step', d: 'In a fight, you can step aside again sooner.' },
  wstill: { wt: 1, e: 'tide', t: 2, r: ['tide', 'moon'], n: 'Held breath', b: 'still', d: 'Now and then, when something hits you, everything around you slows down.' },
  wagain: { wt: 1, e: 'storm', t: 3, r: ['storm', 'ember'], n: 'Wound back', b: 'again', d: 'Now and then, something that only works once a day works a second time.' },
  wthird: { wt: 1, e: ['dawn', 'moon'], t: 3, r: ['dawn', 'moon'], n: 'Thirteenth hour', b: 'thirteen', v: 3, d: 'Your first work each day takes much less time.' },
  // For the clockwork animals (pets.js), and for nothing else. The three without r come with the first animal; the others show themselves when you burn the two plants with an animal beside you
  pbite: { pet: 1, e: 'ember', t: 1, n: 'Sharp teeth', b: 'pbite', d: 'It hits a good deal harder.' },
  psee: { pet: 1, e: 'moon', t: 1, n: 'Wide eyes', b: 'psee', only: ['cat', 'beetle', 'owl', 'hound', 'mole', 'bat', 'pangolin'], d: 'It notices things from further away.' },
  pfirm: { pet: 1, e: 'root', t: 1, n: 'Sure feet', b: 'pfirm', d: 'It is hardly ever knocked over, and it gets up again sooner.' },
  pburn: { pet: 1, e: 'ember', t: 2, r: ['ember', 'ember'], n: 'Hot iron', b: 'pburn', d: 'Whatever it hits goes on burning for a while.' },
  pglow: { pet: 1, e: 'dawn', t: 2, r: ['dawn', 'dawn'], n: 'Lantern heart', b: 'pglow', d: 'It glows, and lights up the tunnel around you.' },
  ppack: { pet: 1, e: 'root', t: 2, r: ['root', 'root'], n: 'Broad back', b: 'bag', v: 3, d: 'It carries part of your load.' },
  pcold: { pet: 1, e: 'tide', t: 2, r: ['tide', 'tide'], n: 'Cold touch', b: 'pcold', d: 'Whatever it hits moves more slowly for a while.' },
  pstone: { pet: 1, e: 'moon', t: 2, r: ['moon', 'moon'], n: 'Good nose', b: 'pstone', d: 'Now and then, it brings you a gem.' },
  parc: { pet: 1, e: 'storm', t: 2, r: ['storm', 'storm'], n: 'Crackle', b: 'parc', d: 'Now and then, its blow jumps over to another creature nearby.' },
  pwarm: { pet: 1, e: 'dawn', t: 2, r: ['ember', 'dawn'], n: 'Good manners', b: 'charm', v: 3, d: 'Customers like it so much that they begin with a better offer.' },
  pcoin: { pet: 1, e: 'root', t: 2, r: ['dawn', 'root'], n: 'Finders keepers', b: 'pcoin', d: 'It brings you coins that other people have lost.' },
  pheel: { pet: 1, e: 'tide', t: 2, r: ['root', 'tide'], n: 'Close to heel', b: 'guard', v: 3, d: 'It stays between you and whatever attacks you, so you are hurt less.' },
  pear: { pet: 1, e: 'moon', t: 2, r: ['tide', 'moon'], n: 'Good listener', b: 'learn', v: 3, d: 'You explain to it what you are doing, and learn more from everything yourself.' },
  pluck: { pet: 1, e: 'moon', t: 3, r: ['moon', 'storm'], n: 'Lucky charm', b: 'luck', v: 3.4, d: 'Rare finds and lost drawings turn up more often.' },
  pquick: { pet: 1, e: 'storm', t: 3, r: ['storm', 'ember'], n: 'Wound tight', b: 'pquick', d: 'It strikes much more often.' },
};
// Out of the smoke of a plant beyond rare, burned together with a rare one of the same element. Each of them does three things, and a piece can carry one. They take a sprig of such a plant every time. b, bs: what they do
Object.assign(ENCH, {
  fember: { fab: 1, e: 'ember', t: 3, n: 'The great forge', b: 'edge', v: 2.2, bs: [['heat', 2.2], ['bars', 2]], d: 'You hit harder, your furnace burns hotter, and your bars come out better.' },
  fdawn: { fab: 1, e: 'dawn', t: 3, n: 'The golden hour', b: 'price', v: 2.2, bs: [['first', 2.2], ['tip', 2]], d: 'Customers pay more, above all the first one of the day, and some of them leave a tip.' },
  froot: { fab: 1, e: 'root', t: 3, n: 'The old forest', b: 'life', v: 2.4, bs: [['bag', 2.2], ['ore', 2]], d: 'You can take more, you can carry more, and there is more ore in every vein.' },
  ftide: { fab: 1, e: 'tide', t: 3, n: 'The still lake', b: 'touch', v: 2, bs: [['safe', 2], ['mend', 2.4]], d: 'Everything you make is a little better, gems break less often, and salves do more for you.' },
  fmoon: { fab: 1, e: 'moon', t: 3, n: 'The black sun', b: 'sight', v: 2, bs: [['luck', 2.2], ['late', 2]], d: 'Gems shimmer through the rock, rare things turn up more often, and the evenings are longer.' },
  fstorm: { fab: 1, e: 'storm', t: 3, n: 'The open sky', b: 'haste', v: 2, bs: [['swift', 2.2], ['step', 2.4]], d: 'You work faster, your fingers are quicker, and in a fight you can step aside again sooner.' },
}); // Words that the guilds of the kitchen, the brewhouse, the farm and the glassworks teach you. hw: which guild, hr: from which rank on. Two plants can't tell you about them
Object.assign(ENCH, {
  hfeast: { hw: 'cook', hr: 1, e: 'ember', t: 1, n: 'Second helping', b: 'feast', d: 'What you eat does more for you.' }, hguest: { hw: 'cook', hr: 2, e: 'dawn', t: 1, n: 'Open door', b: 'guest', d: 'Guests at your inn have more patience.' }, hfresh: { hw: 'cook', hr: 3, e: 'tide', t: 2, n: 'Cool cellar', b: 'fresh', d: 'Food stays fresh for longer.' }, htaste: { hw: 'cook', hr: 4, e: 'root', t: 2, n: 'Salt and pepper', b: 'taste', bs: [['tray', 1.4]], d: 'Everything you cook turns out better, and guests pay more for it.' },
  hegg: { hw: 'cook', hr: 2, wt: 1, e: 'moon', t: 1, n: 'Egg timer', b: 'taste', v: 1.6, d: 'Everything you cook is done at the right moment, and turns out better.' }, hshep: { hw: 'farm', hr: 2, pet: 1, e: 'moon', t: 1, n: 'A good shepherd', b: 'herd', d: 'The animals on your farm like it, and they give you more.' },
  hyeast: { hw: 'brew', hr: 1, e: 'tide', t: 1, n: 'Small bubbles', b: 'yeast', d: 'Everything you brew turns out better.' }, hcellar: { hw: 'brew', hr: 3, e: 'moon', t: 2, n: 'Long winter', b: 'cellar', d: 'What lies in your barrels ripens faster.' }, hpotent: { hw: 'brew', hr: 4, e: 'storm', t: 2, n: 'The last drop', b: 'potent', d: 'Your potions work for longer.' },
  hrain: { hw: 'farm', hr: 1, e: 'tide', t: 1, n: 'Rain at night', b: 'rain', d: 'Your fields stay wet for longer.' }, hgreen: { hw: 'farm', hr: 3, e: 'root', t: 2, n: 'Good earth', b: 'green', d: 'There is more in every harvest.' }, hherd: { hw: 'farm', hr: 4, e: 'dawn', t: 2, n: 'Warm hands', b: 'herd', d: 'Your animals give you more.' },
  hglow: { hw: 'glass', hr: 1, e: 'ember', t: 1, n: 'Slow to cool', b: 'glow', d: 'Glass stays hot for longer.' }, hbreath: { hw: 'glass', hr: 2, e: 'storm', t: 1, n: 'Deep breath', b: 'breath', d: 'You need less breath to blow glass.' }, hclear: { hw: 'glass', hr: 4, e: 'dawn', t: 2, n: 'Clear as water', b: 'gtouch', bs: [['grit', 2]], d: 'Everything you make of glass turns out better, hot or cold.' },
}); Object.assign(ENCH, X4); /* the fourth circle: at most one of these on a piece, beside the others */ for (const id in ENCH) ENCH[id].id = id;
export const TIERN = ['', 'Shallow', 'Deep', 'Very deep', 'Awake'], elOf = E => Array.isArray(E.e) ? E.e : [E.e], paradox = E => Array.isArray(E.e), elName = E => paradox(E) ? `${EL[E.e[0]].n} and ${EL[E.e[1]].n.toLowerCase()}, a paradox` : EL[E.e].n, colOf = E => EL[elOf(E)[0]].c;
const taught = E => (S.gu?.[E.hw]?.r || 0) >= E.hr, sort = E => E.hw ? 'h' : E.x ? 'x' : E.fab ? 'f' : E.pet ? 'p' : E.wt ? 'w' : '', pairIn = (a, b, k) => Object.values(ENCH).find(E => sort(E) === k && E.r && (E.r[0] === a && E.r[1] === b || E.r[0] === b && E.r[1] === a));
export const fabOf = (a, b) => (PLANT[a].t > 4 || PLANT[b].t > 4) && PLANT[a].e === PLANT[b].e ? Object.values(ENCH).find(E => E.fab && E.e === PLANT[a].e) : null, fabStrong = (a, b) => [a, b].every(k => PLANT[k].t === 3 || PLANT[k].t > 4), fabFor = e => FAB.filter(k => PLANT[k].e === e && have(k) > 0).sort((a, b) => PLANT[a].t - PLANT[b].t);
export const pairOf = (a, b) => pairIn(a, b, ''), petPair = (a, b) => pairIn(a, b, 'p'), watchPair = (a, b) => pairIn(a, b, 'w');
export const STARTERS = Object.keys(ENCH).filter(id => !ENCH[id].r && !sort(ENCH[id]));
// Have you ever had a watch, and are you wearing one?
export const isWatch = it => slotOf(it.design) === 'watch', ticking = () => !!S.worn?.watch?.it, watches = () => !!(S.seen.hadw ||= ticking() || S.items.some(isWatch) ? 1 : 0);
// Is there an animal at all, and is one of them with you?
export const animals = () => !!S.pets?.length, beside = () => !!(S.worn?.pet?.it || S.worn?.pet2?.it), shown = () => Object.values(ENCH).filter(E => E.hw ? (S.gu?.[E.hw]?.r || 0) > 0 : E.fab ? met() : E.x ? S.up.table > 3 : E.pet ? animals() : !E.wt || watches());
// Two that belong together. Nobody tells you: it shows the first time that you put both on one piece.
export const CHORD = {
  roast: ['warm', 'bars', 'Slow roast'], bird: ['morn', 'best', 'Early bird'], growth: ['ore', 'grain', 'Old growth'], giant: ['safe', 'loose', 'Gentle giant'], owl: ['late', 'sight', 'Owl eyes'], good: ['tip', 'wait', 'Good things come'], tail: ['rush', 'haste', 'Tailwind'],
  pool: ['choir', 'ktide', 'Tide pool'], lull: ['dream', 'kmoon', 'Lullaby'], bottle: ['ship', 'dream', 'Message in a bottle'], waste: ['mill', 'refund', 'Waste not'], terrier: ['pbite', 'pquick', 'Terrier'], nightw: ['psee', 'pglow', 'Night watch'], firew: ['pburn', 'parc', 'Fireworks'], snowb: ['pcold', 'pfirm', 'Winter coat'], magpie: ['pcoin', 'pstone', 'Magpie'], friend: ['pwarm', 'pear', 'Best friends'], mascot: ['pluck', 'pheel', 'Mascot'], overw: ['wspring', 'haste', 'Overwound'], borrow: ['wagain', 'wthird', 'Borrowed time'], nick: ['wstep', 'wstill', 'In the nick of time'], lunch: ['wnoon', 'tip', 'Lunch break'], market: ['wopen', 'late', 'Night market'], crack: ['wwake', 'morn', 'Crack of dawn'], corona: ['eclipse', 'kdawn', 'Corona'], geyser: ['steam', 'kember', 'Geyser'],
};

// ---------- what you know ----------
export const book = () => S.en ||= { k: Object.fromEntries(STARTERS.map(i => [i, 1])), n: {}, ch: {} }, knows = id => ENCH[id].hw ? taught(ENCH[id]) || !!book().k[id] : !!book().k[id] || !ENCH[id].r && !ENCH[id].x && !ENCH[id].fab && (ENCH[id].pet ? animals() : !!ENCH[id].wt && watches()), known = () => Object.keys(ENCH).filter(knows), forIt = it => known().filter(id => !!ENCH[id].pet === !!it.pet && (!ENCH[id].wt || isWatch(it)));
export const LEVELS = [null, { n: 'one circle', slots: 1, deep: 2 }, { n: 'two circles', slots: 2, deep: 3, cost: 70000, rank: 3, d: 'A second ring of brass, let into the slate. A piece can take two enchantments, and the very deep ones open up.' }, { n: 'three circles', slots: 3, deep: 3, cost: 260000, rank: 4, d: 'The third ring. Three enchantments on one piece, if it can bear them.' }, { n: 'four circles', slots: 3, deep: 4, cost: 3000000, rank: 4, mage: 1, d: 'A ring of silver inside the brass ones, as wide as your hand. For enchantments that are awake and do something by themselves. A piece can carry one of them, beside the others.' }];
export const tableLv = () => S.own.table ? S.up.table || 1 : 0, slotsOf = () => (LEVELS[tableLv()]?.slots || 0) + (tableLv() ? sk('fourth') : 0);
export const MAST = [3, 7, 14], mastery = id => MAST.filter((n, i) => (book().n[id] || 0) >= (sk('practice') ? [2, 4, 8][i] : n)).length; // how often you have done it: a little stronger each time
export const dustOf = E => { const n = Math.round([0, 12, 25, 45, 70][E.t] * (1 - .12 * sk('pinch'))); return paradox(E) ? elOf(E).map(e => [e, Math.round(n * .6)]) : [[E.e, n]]; }, tryCost = E => [0, 10, 20, 35, 35][E.t], WAKE = 40; // mana from the well, for one of the fourth circle
export const dustsIn = e => Object.keys(S.dust).filter(g => GEMW[g]?.[1] === e && S.dust[g] >= 1).sort((a, b) => GEMS[a].price - GEMS[b].price), dustSum = e => Math.floor(dustsIn(e).reduce((a, g) => a + S.dust[g], 0));
// Takes dust of one element, the cheapest first. Says which stone most of it came from, for its colour.
export function takeDust(e, n) { let top = null, m = 0; for (const g of dustsIn(e)) { const q = Math.min(n, S.dust[g]); if (q <= 0) break; S.dust[g] = Math.round((S.dust[g] - q) * 10) / 10; if (!(S.dust[g] > 0)) delete S.dust[g]; if (q > m) { m = q; top = g; } n -= q; if (n <= .01) break; } changed('stock'); return top; }

// What is burned for it: sprigs of the elements that it was found with, and they have to be strong enough. More than one kind will do, as long as the element is right
export const herbNeed = E => { if (E.fab) return [[E.e, Math.max(1, 3 - sk('both10'))]]; if (E.x) return [[E.e, Math.max(1, 3 - sk('both10'))]]; const [a, b] = E.r || [elOf(E)[0], null], n = Math.max(1, [0, 3, 2, 3][E.t] - sk('both10')); return b && b !== a ? [[a, n], [b, n]] : [[a, E.t > 1 ? n * 2 - 1 : n]]; };
export const herbCount = (e, t) => herbsFor(e, t).reduce((a, h) => a + have(h), 0);
export function burn(E) { let q = 0, n = 0; const L = []; if (E.fab) { const k = fabFor(E.e)[0]; if (k) { q += takeHerb(k, 1); n++; L.push([k, 1]); } } for (const [e, k] of herbNeed(E)) { let m = k; for (const h of herbsFor(e, E.t)) { const u = Math.min(m, have(h)); if (u > 0) { q += takeHerb(h, u) * u; n += u; m -= u; L.push([h, u]); } if (m <= 0) break; } } if (n && Math.random() < .2 * sk('sprig')) { L.forEach(([h, u]) => addHerb(h, u, q / n)); return { q: q / n, L, back: 1 }; } return { q: n ? q / n : .6, L }; }
// Two kinds of plant on the coals, to see what they make together. Returns { id } for something new or known, { weak: 1 } when there is something, but the plants are too common for it, or {} for nothing at all
const strong = (E, a, b) => !!E && !(Math.min(PLANT[a].t, PLANT[b].t) < Math.min(2, E.t) || E.t > 2 && PLANT[a].t + PLANT[b].t < 5);
export const enough = (a, b) => strong(pairOf(PLANT[a].e, PLANT[b].e), a, b), petNew = (a, b) => { const E = animals() && petPair(PLANT[a].e, PLANT[b].e); return E && !knows(E.id) ? E : null; }, watchNew = (a, b) => { const E = watches() && watchPair(PLANT[a].e, PLANT[b].e); return E && !knows(E.id) ? E : null; };
// With an animal beside you, the same two plants can show you a second sign, which is meant for it. o.pet: { id, fresh }, or { weak }. The same goes for a watch that you are wearing: o.watch
export function attempt(a, b) { const E = pairOf(PLANT[a].e, PLANT[b].e), X = beside() ? petPair(PLANT[a].e, PLANT[b].e) : null, T = ticking() ? watchPair(PLANT[a].e, PLANT[b].e) : null; takeHerb(a, 1); takeHerb(b, 1); const B = book(), o = {}, Fb = fabOf(a, b); if (Fb) { if (fabStrong(a, b)) { o.fab = { id: Fb.id, fresh: !B.k[Fb.id] }; B.k[Fb.id] = 1; changed('garden'); } else o.fab = { weak: 1 }; } if (!E) return o; (B.t ||= {})[[PLANT[a].e, PLANT[b].e].sort().join('+')] = 1; if (X) { if (strong(X, a, b)) { o.pet = { id: X.id, fresh: !knows(X.id) }; B.k[X.id] = 1; } else o.pet = { weak: X.t }; } if (T) { if (strong(T, a, b)) { o.watch = { id: T.id, fresh: !knows(T.id) }; B.k[T.id] = 1; } else o.watch = { weak: T.t }; } if (!strong(E, a, b)) return { weak: E.t, E, ...o }; const fresh = !B.k[E.id]; B.k[E.id] = 1; changed('garden'); return { id: E.id, fresh, ...o }; }
const BIGR = ['kingchalk', 'oldvelvet', 'blackhoney', 'ashscale', 'wickfat', 'roseoil', 'bellrust', 'mawpearl'];
export const useReag = r => { if (WITH[r]) { if (!have(r)) return false; takeHerb(r, 1); return true; } if (!reags()[r]) return false; if (WILDR.includes(r) && sk('both36') && Math.random() < 1 / 3) return true; addReag(r, -1); return true; }, WILDR = ['resin', 'myrtle', 'fireweed', 'ghost', 'mistle', 'horn', 'thrift', 'beard', 'fernseed', 'snowrose', 'lithop', 'hush', 'tooth', 'oweink', 'songwax', 'leaven', 'toadst', 'angloil', 'slagglass', 'heartacorn', 'redsap', 'oldlight', 'sparemin', 'oldsalt', 'sealwax', 'lastcol', 'wavedrop', 'lastwatch', 'lastink', ...BIGR];

// ---------- how they get on with each other ----------
const nights = it => { const f = Object.fromEntries(mixOf(it)); return clamp((f.dk || 0) * 1.4); };
export const rel = (A, B, it) => { if (paradox(A) || paradox(B)) return 0; const d = dist(A.e, B.e); return d === 0 ? .1 : d === 1 ? .2 : d === 2 ? 0 : -.35 * (1 - .5 * nights(it)) * (1 - .25 * sk('truce')); };
export const fitMetal = (E, it) => { const [m] = mixOf(it).sort((a, b) => b[1] - a[1])[0], d = Math.min(...elOf(E).map(e => dist(e, METALW[m].e))); return paradox(E) ? 0 : d === 0 ? .15 : d === 1 ? .05 : d === 3 ? -.15 * (1 - nights(it)) : 0; };
export const fitStones = (E, it) => { const L = it.gems || []; return L.length ? .15 * L.filter(g => elOf(E).includes(GEMW[g.gem]?.[1])).length / L.length : 0; };
const CAPM = { cu: 42, ag: 55, au: 60, pt: 75, ms: 90, eg: 98, dk: 122, sn: 46, fe: 66, co: 82, mg: 88, bs: 104, ri: 112, he: 130, ro: 64, ho: 90, sy: 106, be: 110, pk: 118, as: 121, ls: 126, ev: 130 };
export const capacity = it => { const D = DESIGNS[it.design], s = SLOT[slotOf(it.design)]; return mixOf(it).reduce((a, [m, f]) => a + CAPM[m] * f, 0) * (.68 + .5 * clamp(it.q)) * clamp(Math.pow(D.mass / (s?.m || 20), .22), .8, 1.25) * (1 + .06 * sk('bear')) * (sk('both11') && it.gems?.length && it.gems.every(g => g.dug) ? 1.12 : 1); };
const BURD = [0, 22, 32, 45, 30];
// Everything about the enchantments on one piece. L: [{ id, q }], by default the ones it has.
export function weave(it, L = it.en || []) {
  const E = L.map(q => ENCH[q.id]), n = E.length, ch = Object.keys(CHORD).filter(c => CHORD[c].slice(0, 2).every(i => L.some(q => q.id === i))), three = n > 2 && !E.some(paradox) && [[0, 1], [0, 2], [1, 2]].every(([a, b]) => dist(E[a].e, E[b].e) === 2);
  const g = i => L[i].r, calm = i => g(i) === 'ghost' || !!WITH[g(i)]?.calm, pure = sk('pure') && n > 1 && !E.some(paradox) && E.every(e => e.e === E[0].e); const P = E.map((e, i) => { let fx = fitMetal(e, it) + fitStones(e, it), k = 1 + (fx > 0 ? g(i) === 'horn' ? 2 : WITH[g(i)]?.fit || 1 : 1) * fx + L.reduce((a, q, j) => a + (j !== i && (WITH[q.r]?.all || REAG[q.r]?.all) || 0), 0) + .03 * mastery(e.id) + .04 * sk('voice') + (e.x ? .12 * (S.mg?.q?.[e.id] ?? .7) : 0) + (three ? .1 : 0) + (pure ? .12 : 0) + (paradox(e) ? .15 * sk('wild') : 0); E.forEach((o, j) => { if (j !== i) { const v = rel(e, o, it); k += v < 0 && (calm(i) || calm(j)) ? 0 : v < 0 && (g(i) === 'pearl' || g(j) === 'pearl') ? v / 2 : v; } }); for (const c of ch) if (CHORD[c].includes(e.id)) k += .25 + .05 * sk('pitch'); return (.45 + .6 * clamp(L[i].q ?? .7)) * Math.max(.3, k) * (it.over ? 1.2 : 1) * (g(i) === 'amber' ? 1.125 : g(i) === 'star' ? 1.25 : g(i) === 'mistle' ? 1.33 : g(i) === 'resin' ? 1.07 : REAG[g(i)]?.k || withK(g(i), elOf(e))); });
  let st = 0; E.forEach((e, i) => { let k = 1; E.forEach((o, j) => { if (j === i) return; if (paradox(e) || paradox(o)) return; const d = dist(e.e, o.e); k += d === 3 ? .4 * (1 - .5 * nights(it)) * (1 - .25 * sk('truce')) * (calm(i) || calm(j) ? 0 : g(i) === 'pearl' || g(j) === 'pearl' ? .5 : 1) : d === 1 ? -.1 : d === 0 ? -.05 : 0; }); st += BURD[e.t] * (paradox(e) ? 1 - .15 * sk('wild') : 1) * k * (g(i) === 'glowcap' ? .8 : g(i) === 'myrtle' ? .67 : g(i) === 'star' ? 1.3 : WITH[g(i)]?.load || REAG[g(i)]?.load || 1) * (e.fab ? 1.3 : 1); }); st *= (three ? .75 : 1) * (1 - .1 * ch.length); const C = capacity(it), load = st / C;
  return { E, P, ch, three, st, C, load, risk: riskAt(load), most: load > 1.45 };
}
export const riskAt = l => l <= 1.0001 ? 0 : clamp((l - 1) * 2 * (1 - .2 * sk('nerve')), .02, .9); // how likely it is to break when it is given more than it can bear
// The things that a piece does, with its enchantments in them. wear.js asks for this whenever it adds up what you wear.
hooks.parts = (L, it) => {
  if (it.pet) { if (!it.en?.length) return []; const W = weave(it), M = .62 + .7 * clamp(it.q); return W.E.map((E, i) => ({ x: E.id, b: E.b, v: (E.v || 2) * W.P[i] * M, e: elOf(E)[0] })).filter(p => p.b); } // an animal does everything else by itself
  if (!it.en?.length || !L.length) return L; const W = weave(it), out = L.map(p => ({ ...p })), M = clamp(might(it), .55, 1.7); for (const p of out) { let k = 1; W.E.forEach((E, i) => { if (E.amp) k += E.amp(p) * W.P[i]; }); p.v *= k; }
  W.E.forEach((E, i) => { if (E.b) out.push({ x: E.id, b: E.b, v: (E.v || 2) * W.P[i] * Math.pow(M, .7), e: elOf(E)[0] }); for (const [b, v] of E.bs || []) out.push({ x: E.id, b, v: v * W.P[i] * Math.pow(M, .7), e: elOf(E)[0], also: 1 }); }); return out;
};
hooks.name = id => ENCH[id]?.n || '';
// What it would do for this piece: [[bonus, before, after]], strongest change first
export function preview(it, id, q = .8, r) {
  const a = {}, b = {}, sum = (t, L) => { for (const p of L) t[p.b] = (t[p.b] || 0) + p.v; }, two = { ...it, en: [...(it.en || []), { id, q, r }] }; sum(a, doing(it)); sum(b, doing(two)); return Object.keys(b).map(k => [k, a[k] ? soft(k, a[k]) : 0, soft(k, b[k])]).filter(x => Math.abs(x[2] - x[1]) > .04).sort((x, y) => (y[2] - y[1]) / STAT[y[0]].cap - (x[2] - x[1]) / STAT[x[0]].cap);
}
// A piece with enchantments is worth more, too, but never more than a quarter.
export const enWorth = it => it.en?.length ? 1 + Math.min(.25, it.en.reduce((a, e) => a + .05 * [0, 1, 1.3, 1.7, 2.2][ENCH[e.id]?.t || 1] * (.4 + .6 * (e.q ?? .7)), 0) * (1 + .2 * sk('hum')) + .03 * weave(it).ch.length) : 1;
export const canTake = it => !!slotOf(it.design), plain = it => (it.en || []).filter(e => !ENCH[e.id]?.x).length, awake = it => it.en?.find(e => ENCH[e.id]?.x), roomFor = it => slotsOf() - plain(it);
// Why this one cannot go on this piece, in words, or ''.
export function lockOf(it, id) {
  const E = ENCH[id]; if (it.en?.some(e => e.id === id)) return it.pet ? 'It has this one already' : 'It is on the piece already'; if (E.only && !E.only.includes(it.design)) return 'This one is only for animals that look for things: the cat, the beetle, the owl and the hound'; if (E.fab && it.en?.some(e => ENCH[e.id]?.fab)) return `A piece can only carry one of these, and it has ${ENCH[it.en.find(e => ENCH[e.id]?.fab).id].n.toLowerCase()} already`; if (E.fab && it.pet) return 'This one isn’t for animals'; if (E.x && awake(it)) return `A piece can only carry one of these, and it has ${ENCH[awake(it).id].n.toLowerCase()} already`; if (!E.x && roomFor(it) < 1) return slotsOf() > 2 ? 'There is no room for another' : 'Your table has no room for another'; if (E.t > LEVELS[tableLv()].deep) return 'Your table has too few circles for this one';
  if (E.fab && !fabFor(E.e).length) return `Needs one sprig of a fabled or a mythical ${EL[E.e].n.toLowerCase()} plant. You don’t have one`; const nh = herbNeed(E).filter(([e, n]) => herbCount(e, E.t) < n); if (nh.length) return `Needs ${nh.map(([e, n]) => `${n} sprigs of ${E.t > 1 ? E.x ? 'a moonlit ' : E.t > 2 ? 'a rare ' : 'an uncommon ' : 'a '}${EL[e].n.toLowerCase()} plant. You have ${herbCount(e, E.t)}`).join(', and ')}`;
  const no = dustOf(E).filter(([e, n]) => dustSum(e) < n); if (no.length) return `Needs ${no.map(([e, n]) => `${n} carats of ${EL[e].n.toLowerCase()} dust. You have ${dustSum(e)}`).join(', and ')}`; if (E.x && (S.mg?.well || 0) < WAKE) return `Needs ${WAKE} mana from the well. There are ${Math.floor(S.mg?.well || 0)}`; return '';
}
export const qName = q => q >= .93 ? 'Flawless' : q >= .82 ? 'Clear' : q >= .66 ? 'Steady' : q >= .45 ? 'Faint' : 'Crooked';
export const enName = it => it.en?.length ? it.en.map(e => ENCH[e.id].n).join(', ') : '';
const LASTING = [...FAB, 'amber', 'star', 'glowcap', 'pearl', 'resin', 'horn', 'myrtle', 'ghost', 'mistle', 'thrift', 'beard', 'fernseed', 'snowrose', 'lithop', 'hush', 'tooth', 'oweink', 'songwax', 'leaven', 'toadst', 'angloil', 'slagglass', 'heartacorn', 'redsap', 'oldlight', 'sparemin', 'oldsalt', 'sealwax', 'lastcol', 'wavedrop', 'lastwatch', 'lastink', ...BIGR]; // these go on working in the piece, the others only help while you are at it
export function put(it, id, q, over, r) { (it.en ||= []).push({ id, q: Math.round(q * 100) / 100, ...(LASTING.includes(r) ? { r } : {}) }); if (over) it.over = 1; const B = book(); B.n[id] = (B.n[id] || 0) + 1; const fresh = weave(it).ch.filter(c => !B.ch[c]); fresh.forEach(c => { B.ch[c] = 1; }); changed('wear'); changed('stock'); return fresh; }
export function quiet(it, id) { it.en = (it.en || []).filter(e => e.id !== id); if (!it.en.length) delete it.en; if (it.over && weave(it).load <= 1) delete it.over; changed('wear'); changed('stock'); }
export const gemsOf = (e, all) => { const L = Object.keys(GEMW).filter(g => GEMW[g][1] === e && (all || GEMS[g].tier < 6 && !GEMS[g].ship)).map(g => GEMS[g].name.toLowerCase()); return all ? L.join(', ') : L.slice(0, 3).join(', '); };
export const wrecked = it => { const m = DESIGNS[it.design].mass * .85, t = Object.values(it.comp).reduce((a, b) => a + b, 0) || 1, comp = {}; for (const k in it.comp) if (it.comp[k] > 0) comp[k] = it.comp[k] / t; return { gems: it.gems || [], bar: { comp, mass: Math.round(m * 10) / 10, q: Math.round(Math.max(.3, (it.sc?.ingot ?? .7) * .9) * 100) / 100 } }; };

// ---------- what all this adds to prices and orders (state.js) ----------
Object.assign(extra, { worth: enWorth, bloom, match: it => matched(it), order: (r, d) => S.own.table && slotOf(d) && r() < .16 ? RINGOF[Math.floor(r() * 6)] : null, fits: (o, it) => (!o.fg || !!it.fg) && (!o.en || !!it.en?.some(e => elOf(ENCH[e.id]).includes(o.en))), asks: o => (o.fg ? ', with filigree on it' : '') + (o.en ? `, and something of ${EL[o.en].n.toLowerCase()} in it` : '') + (o.eg ? `, engraved with ${egWhat(o.eg)}` : '') });

// ---------- the signs ----------
// Each element has a mark. A sign is made of the two marks that it was found with, so anybody who can read the marks can read the sign.
const MARK = {
  ember: [[[0, -.95], [-.5, -.5], [-.42, .05], [-.1, .3], [-.2, .62], [.06, .98], [.2, .5], [.5, .1], [.46, -.5], [0, -.95]]], dawn: [[[-.85, -.35], [-.6, .25], [0, .5], [.6, .25], [.85, -.35]], [[-.95, -.55], [0, -.6], [.95, -.55]]], root: [[[0, .95], [.04, .3], [-.02, -.1], [-.3, -.5], [-.72, -.85]], [[0, 0], [.3, -.45], [.72, -.85]]],
  tide: [[[-.95, .28], [-.6, .58], [-.25, .28], [.12, .02], [.5, .28], [.95, .5]], [[-.95, -.4], [-.6, -.1], [-.25, -.4], [.12, -.66], [.5, -.4], [.95, -.18]]], moon: [[[.35, .9], [-.35, .72], [-.72, 0], [-.35, -.72], [.35, -.9], [-.05, -.42], [-.18, 0], [-.05, .42], [.35, .9]]], storm: [[[.3, .95], [-.42, .1], [.1, .06], [-.3, -.95]], [[.55, .42], [.86, .02], [.52, -.4]]],
};
export function signOf(id) { const E = ENCH[id]; if (E.x) return [QU4[id].sign]; if (E.fab) return [...MARK[E.e].map(s => s.map(([u, v]) => [u * .58, v * .58])), [...Array(9)].map((_, i) => { const a = (i / 8 * 1.6 - 1.3) * Math.PI; return [Math.cos(a) * .92, Math.sin(a) * .92]; })]; if (E.hw) return [...MARK[E.e].map(s => s.map(([u, v]) => [u * .60, v * .60 + .28])), { cook: [[-.62, -.52], [-.46, -.80], [0, -.92], [.46, -.80], [.62, -.52]], brew: [[-.50, -.60], [-.25, -.88], [0, -.60], [.25, -.88], [.50, -.60]], farm: [[-.66, -.88], [0, -.56], [.66, -.88]], glass: [[-.60, -.74], [.60, -.74]] }[E.hw]]; /* the element, and below it the line of the guild */ const [a, b] = E.r || [E.e, null], out = []; const lay = (m, k, y, f) => m.forEach(s => out.push(s.map(([u, v]) => [u * k * f, v * k * f + y]))); if (!b) lay(MARK[a], .92, 0, 1); else { lay(MARK[a], .56, .43, 1); lay(MARK[b], .56, -.46, a === b ? -1 : 1); } return out; }
void METALS; void say;
