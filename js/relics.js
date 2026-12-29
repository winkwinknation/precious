// What there is to stumble on in the mines: coins, old patterns, diaries, and two or three rare things for each level that nobody sells.
import { sk } from './skills.js';
import { extra, S, DESIGNS, CUTS, designLock, earn } from './state.js';
import { DIARY } from './lore.js';
import { PLANT, addSeed, addReag } from './herbs.js'; import { inChest, learn as learnPet, an } from './pets.js';
// A strongbox holds about this many crowns. All the coins in a whole mine come to about nine times as much, two or three minutes of good work at the bench: a bonus, never a living (testmine.js).
export const UNIT = [8, 34, 130, 200, 310, 560, 1150, 240, 400, 700, 1250, 2300, /* the ways beside the main shaft, from the Salt Rooms on */ 70, 380, 620, 440, 640, 1050, 1250, 1500, 2000, 1800, 2100, 2300, 2450, 2600], BY = { 12: 1, 13: 4, 14: 8, 15: 3, 16: 5, 17: 6, 18: 6, 19: 9, 20: 10, 21: 6, 22: 5, 23: 10, 24: 11, 25: 11 }; // BY: how deep they really are
export const RELICS = {
  canary: { l: 0, n: 'A brass canary', d: 'A clockwork bird that never needs winding. In the mine, it chirps when something is hidden behind the rock nearby, and shows you which way to look.' },
  mitts: { l: 0, n: 'The first foreman\u2019s gloves', d: 'They are very old, but still soft. When your chisel slips, it does a gem only half as much harm.' },
  frog: { l: 1, n: 'Frogskin boots', d: 'Waterproof, and very light. You move an eighth faster in the mines, and water does not slow you down.' },
  thin: { l: 1, n: 'A long thin chisel', d: 'Somebody sharpened this every night for forty years. It strikes a quarter faster than your old one.' },
  black: { l: 2, n: 'An eyeglass of black quartz', d: 'Look through it, and gems that are buried in the rock near you start to glint.' },
  belt: { l: 2, n: 'A belt with forty pockets', d: 'There is one pocket for each stone. Gems take up half as much room in your mine bag.' },
  bell: { l: 3, n: 'The bell from the flooded stairs', d: 'It hung at the bottom of the stairs, under water, and it still rings. Hang it over your bench, and orders that you make by name pay a twentieth more.' },
  comb: { l: 3, n: 'A mother-of-pearl comb', d: 'Its fine teeth are perfect for the last polish. What you make at the bench comes out a little finer.' },
  glove: { l: 3, n: 'The old stone cutter\u2019s glove', d: 'It is worn into the exact shape of a cutter\u2019s hand and helps you to hold the stone. Whatever you finish by heart at the wheel comes out three points better.' },
  fork: { l: 4, n: 'A tuning fork made of glass', d: 'Press T in the mine to strike it. Everything that is hidden nearby rings back, and you can see through the rock where it is.' },
  saw: { l: 4, n: 'A paper-thin saw', d: 'It wastes almost nothing. Every stone that you cut keeps a twenty-fifth more of its weight.' },
  salamander: { l: 5, n: 'Salamander tongs', d: 'They don\u2019t get hot, however long you hold them in the fire. Metal melts a sixth faster in your furnace.' },
  coal: { l: 5, n: 'A coal that will not go out', d: 'It has been burning for hundreds of years. Your torch heats every seam a sixth faster.' },
  hush: { l: 6, n: 'A hammer that makes no sound', d: 'It cushions every blow. When your pick hits the rock beside a gem, the gem comes to no harm.' },
  plate: { l: 7, n: 'The warden\u2019s breastplate', d: 'Black iron, with a deep dent over the heart. Whatever hits you hurts a tenth less.' },
  whistle: { l: 7, n: 'The warden\u2019s whistle', d: 'You can\u2019t hear it, but the beasts can, and they don\u2019t like it. They notice you from only half as far away.' },
  jar: { l: 8, n: 'A jar of glowing mushrooms', d: 'Eleven tiny mushrooms, all of them glowing. Your lamp can\u2019t be put out while you carry it, and you find twice as many glowcaps.' },
  satchel: { l: 8, n: 'A satchel that smells of rain', d: 'It always feels a little damp. Hang it in the garden shed, and everything in your beds grows an eighth faster.' },
  tooth: { l: 9, n: 'A tooth as long as your arm', d: 'You have had it set into the head of your pick. Your blows hurt beasts an eighth more than before.' },
  spoon: { l: 9, n: 'A spoon made of old bone', d: 'Medicine works much better when you take it from this spoon. Every salve does half as much again.' },
  skates: { l: 10, n: 'A pair of bone skates', d: 'They are so light that you hardly feel them on your boots. You step aside a quarter further, and you are ready to do it again sooner.' },
  tear: { l: 10, n: 'A frozen teardrop', d: 'Hang it over your wheel, and it bends the light onto your work. Every stone that you cut comes out a little finer.' },
  second: { l: 11, n: 'A second heartbeat', d: 'Sometimes you can feel it beating next to your own. Once on every trip, when something has knocked you down, you get up again.' },
  ring: { l: 11, n: 'The first ring', d: 'The very first ring that was ever made, crooked and worn thin. Everything that you make is worth a fiftieth more.' },
  sky: { l: 6, n: 'A pocketful of night sky', d: 'You can see tiny stars moving in it when you look inside. Everything that you make is worth a fiftieth more.' },
};
export const rel = k => !!S?.rel?.[k], relicsOf = l => Object.keys(RELICS).filter(k => RELICS[k].l === l);
// What this mine is going to hold. Rare things are rare: about one mine in five, and a little more likely after each visit that turned up nothing.
export function stock(level) { const left = relicsOf(level).filter(k => !rel(k)), dry = S.dry?.[level] || 0, p = (left.length ? Math.min(.55, .2 + .06 * dry) : .1) + .04 * sk('nose'), hit = Math.random() < p * (1 + sk('w:luck')), pages = S.dia?.[level] || 0; return { relic: hit && left.length ? left[Math.floor(Math.random() * left.length)] : null, fine: hit && !left.length, page: pages < 3 && Math.random() < .7 ? pages : null, cache: pages === 3 }; }
// A pattern that nobody has taught you yet, of about the right price for the level.
const pattern = u => { const L = Object.keys(DESIGNS).filter(d => DESIGNS[d].cost > 0 && !S.designs.includes(d) && !designLock(d) && DESIGNS[d].cost > u * 2 && DESIGNS[d].cost < u * 14); return L[Math.floor(Math.random() * L.length)]; };
const TOYS = [['candle', 'sweets', 'dog'], ['pipe', 'tea', 'candle'], ['ink', 'novel', 'scarf'], ['wine', 'scarf', 'gloves'], ['gloves', 'wine', 'music'], ['music', 'gloves', 'glass'], ['glass', 'music', 'gloves'], ['pipe', 'wine', 'gloves'], ['candle', 'music', 'novel'], ['scarf', 'wine', 'glass'], ['gloves', 'scarf', 'wine'], ['glass', 'music', 'wine'], ['candle', 'pipe', 'tea'], ['music', 'novel', 'scarf'], ['sweets', 'gloves', 'candle'], ['wine', 'pipe', 'scarf'], ['music', 'glass', 'ink'], ['scarf', 'gloves', 'novel'], ['glass', 'ink', 'tea'], ['wine', 'gloves', 'pipe'], ['glass', 'candle', 'music']];
// Some cuts exist only as a drawing that went down the mine with somebody. About one mine in six has one in it, for as long as there are any left to find on that level.
const SHEET = { vault: .12, box: .012, iron: .045, coffer: .12, camp: .03, cache: .25 }, drawing = (kind, l) => { const L = Object.keys(CUTS).filter(c => CUTS[c].found?.includes(l) && !S.cuts.includes(c)); return L.length && Math.random() < (SHEET[kind] || 0) * (1 + .3 * sk('papers')) * (1 + sk('w:luck')) ? L[Math.floor(Math.random() * L.length)] : null; };
// Somebody opened something. Puts what was in it into the save, and says what it was. f: 0 at the way in, 1 at the bottom.
export function open(kind, level, f, st, names) {
  const u = UNIT[level] * (.75 + .5 * f), k = { box: 1, iron: 1.9, coffer: 1.2, crate: Math.random() < .5 ? .12 : 0, camp: .25, cache: 4.5, vault: 3 }[kind] || 0, dp = BY[level] ?? level, coins = Math.round(u * k * (1 + .08 * sk('pocket') + .3 * sk('treasure')) * (1 + sk('w:coin')) * (.75 + Math.random() * .5)), out = { coins, text: [] }; if (coins) { earn(coins); S.stat.found = (S.stat.found || 0) + coins; out.text.push(coins === 1 ? '1 crown' : `${coins.toLocaleString('en-US')} crowns`); }
  if ((kind === 'iron' && Math.random() < .1 * (1 + .3 * sk('papers'))) || (kind === 'vault' && Math.random() < .25) || (kind === 'cache' && Math.random() < .5)) { const d = pattern(UNIT[level]); if (d) { S.designs.push(d); out.text.push(`a folded pattern, \u201c${DESIGNS[d].name.toLowerCase()}\u201d`); } }
  if ((kind === 'camp' && Math.random() < .45) || (kind === 'crate' && !coins && Math.random() < .3) || (kind === 'box' && Math.random() < .18)) { const t = TOYS[level][Math.floor(Math.random() * 3)]; S.trin[t] = (S.trin[t] || 0) + 1; out.text.push(names[t].n.toLowerCase()); }
  const dr = !(kind === 'camp' && st.page !== null) && !(kind === 'coffer' && st.relic) && drawing(kind, level); if (dr) { S.cuts.push(dr); out.cut = dr; }
  { // for the garden and the enchanting table
    const fg = 1 + .3 * sk('forage'), p = { camp: .3, iron: .13, box: .04, vault: .5, cache: 1, coffer: .2 }[kind] || 0; if (Math.random() < p * fg) { const deep = kind === 'cache' || kind === 'vault' || dp > 3 && Math.random() < .12 * dp, L = Object.keys(PLANT).filter(k => PLANT[k].t === (deep ? 3 : dp || Math.random() < .3 ? 2 : 1)), k = L[Math.floor(Math.random() * L.length)]; addSeed(k); out.seed = k; out.text.push(`a paper of seed with \u201c${PLANT[k].n.toLowerCase()}\u201d on it`); }
    if (Math.random() < ({ iron: .035, coffer: .12, vault: .12, cache: .25 }[kind] || 0) * fg) { addReag('star'); out.text.push('a pinch of star ash'); } if (dp > 1 && Math.random() < ({ box: .05, iron: .08 }[kind] || 0) * fg) { addReag('pearl'); out.text.push('a cave pearl'); }
  }
  { const a = inChest(kind, level); if (a && S.own.clocks) { learnPet(a, ' They were folded up very small, and somebody has drawn every single wheel.'); out.text.push(`the drawings for ${an(a)}`); } }
  if (kind === 'coffer' && st.relic) { S.rel = { ...S.rel, [st.relic]: S.day }; S.dry = { ...S.dry, [level]: 0 }; out.relic = RELICS[st.relic]; st.relic = null; st.got = 1; }
  if (kind === 'camp' && st.page !== null) { S.dia = { ...S.dia, [level]: st.page + 1 }; out.page = { who: DIARY[level].who, n: st.page + 1, p: DIARY[level].p[st.page] }; st.page = null; }
  if (kind === 'cache') { S.dia = { ...S.dia, [level]: 4 }; st.cache = false; }
  { const b9 = extra.bk?.fromMine(kind, dp); if (b9) out.text.push(b9); }
  return out;
}
export const leave = (level, st, seen) => { if (!st.got && seen > .15 && relicsOf(level).some(k => !rel(k))) S.dry = { ...S.dry, [level]: (S.dry?.[level] || 0) + 1 }; }; // only a proper look round counts