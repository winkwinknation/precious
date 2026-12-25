// What there is to stumble on in the mines: coins, old patterns, diaries, and two or three rare things for each level that nobody sells.
import { sk } from './skills.js';
import { S, DESIGNS, CUTS, designLock, earn } from './state.js';
import { DIARY } from './lore.js';
import { PLANT, addSeed, addReag } from './herbs.js';
// A strongbox holds about this many crowns. All the coins in a whole mine come to about nine times as much, two or three minutes of good work at the bench: a bonus, never a living (testmine.js).
export const UNIT = [8, 34, 130, 200, 310, 560, 1150, 240, 400, 700, 1250, 2300];
export const RELICS = {
  canary: { l: 0, n: 'A brass canary', d: 'It is clockwork, and nobody has ever had to wind it. In the mine, it chirps when something is shut up in the rock nearby, and tells you which way to look.' },
  mitts: { l: 0, n: 'The first foreman\u2019s gloves', d: 'Very old, and very sure of themselves. When your chisel slips, it does a gem half as much harm.' },
  frog: { l: 1, n: 'Frogskin boots', d: 'It must have been a very large frog. You move an eighth faster in the mines, and water does not slow you down.' },
  thin: { l: 1, n: 'A long thin chisel', d: 'Somebody sharpened this every night for forty years. It strikes a quarter faster than yours did.' },
  black: { l: 2, n: 'An eyeglass of black quartz', d: 'You cannot see anything through it, except what is worth seeing. Gems that are buried in the rock near you glint through it.' },
  belt: { l: 2, n: 'A belt with forty pockets', d: 'Each of them is exactly the size of one stone. Gems take up half as much room in your mine bag.' },
  bell: { l: 3, n: 'The drowned bell', d: 'It hung at the bottom of the stair, and it still rings. Hang it over your bench, and orders that you make by name pay a twentieth more.' },
  comb: { l: 3, n: 'A mother-of-pearl comb', d: 'It turns out that polishing silver and combing hair are nearly the same job. What you make at the bench comes out a little finer.' },
  glove: { l: 3, n: 'A glove that remembers', d: 'It belonged to a stone cutter, and it has not forgotten any of it. Whatever you finish by heart at the wheel comes out three points better.' },
  fork: { l: 4, n: 'A tuning fork made of glass', d: 'Press T in the mine to strike it. Everything that is hidden nearby answers, and you can see where it is through the rock.' },
  saw: { l: 4, n: 'A saw as thin as breath', d: 'It wastes almost nothing. Every stone that you cut keeps a twenty-fifth more of its weight.' },
  salamander: { l: 5, n: 'Salamander tongs', d: 'They like it in the fire. Metal melts a sixth faster in your furnace.' },
  coal: { l: 5, n: 'A coal that will not go out', d: 'It has been alight for longer than there have been people to look at it. Your torch heats every seam a sixth faster.' },
  hush: { l: 6, n: 'A hammer that makes no sound', d: 'The rock does not notice it. When your pick hits the rock beside a gem, the gem comes to no harm.' },
  plate: { l: 7, n: 'The warden\u2019s breastplate', d: 'Black iron, with a dent over the heart that somebody survived. Whatever hits you hurts a tenth less.' },
  whistle: { l: 7, n: 'The warden\u2019s whistle', d: 'You cannot hear it. They can, and they do not like it. Beasts notice you from only half as far away.' },
  jar: { l: 8, n: 'A jar with a wood in it', d: 'Eleven mushrooms, very small, all alight. Your lamp cannot be put out while you carry it, and you find twice as many glowcaps.' },
  satchel: { l: 8, n: 'A satchel that smells of rain', d: 'Hang it in the garden shed. Everything in your beds grows an eighth faster.' },
  tooth: { l: 9, n: 'A tooth as long as your arm', d: 'You have had it set into the head of your pick. Beasts feel your blows an eighth more than they did.' },
  spoon: { l: 9, n: 'A spoon made of old bone', d: 'Medicine tastes no better from it, and works a great deal better. Every salve does half as much again.' },
  skates: { l: 10, n: 'A pair of bone skates', d: 'You do not even have to put them on. You step aside a quarter further, and you are ready to do it again sooner.' },
  tear: { l: 10, n: 'A tear that never fell', d: 'It hangs in the air over your wheel, and the light goes through it on the way to your work. Every stone that you cut comes out a little finer.' },
  second: { l: 11, n: 'A second heartbeat', d: 'You are not sure whose. Once on every trip, when something has knocked you down, you get up again.' },
  ring: { l: 11, n: 'The first ring', d: 'Somebody made it before there were any tools, and wore it all their life. Everything that you make is worth a fiftieth more, and nobody can say why.' },
  sky: { l: 6, n: 'A pocketful of night sky', d: 'You keep your hand in that pocket more than you need to. Everything that you make is worth a fiftieth more, and nobody can say why.' },
};
export const rel = k => !!S?.rel?.[k], relicsOf = l => Object.keys(RELICS).filter(k => RELICS[k].l === l);
// What this mine is going to hold. Rare things are rare: about one mine in five, and a little more likely after each visit that turned up nothing.
export function stock(level) { const left = relicsOf(level).filter(k => !rel(k)), dry = S.dry?.[level] || 0, p = (left.length ? Math.min(.55, .2 + .06 * dry) : .1) + .04 * sk('nose'), hit = Math.random() < p * (1 + sk('w:luck')), pages = S.dia?.[level] || 0; return { relic: hit && left.length ? left[Math.floor(Math.random() * left.length)] : null, fine: hit && !left.length, page: pages < 3 && Math.random() < .7 ? pages : null, cache: pages === 3 }; }
// A pattern that nobody has taught you yet, of about the right price for the level.
const pattern = u => { const L = Object.keys(DESIGNS).filter(d => DESIGNS[d].cost > 0 && !S.designs.includes(d) && !designLock(d) && DESIGNS[d].cost > u * 2 && DESIGNS[d].cost < u * 14); return L[Math.floor(Math.random() * L.length)]; };
const TOYS = [['candle', 'sweets', 'dog'], ['pipe', 'tea', 'candle'], ['ink', 'novel', 'scarf'], ['wine', 'scarf', 'gloves'], ['gloves', 'wine', 'music'], ['music', 'gloves', 'glass'], ['glass', 'music', 'gloves'], ['pipe', 'wine', 'gloves'], ['candle', 'music', 'novel'], ['scarf', 'wine', 'glass'], ['gloves', 'scarf', 'wine'], ['glass', 'music', 'wine']];
// Some cuts exist only as a drawing that went down the mine with somebody. About one mine in six has one in it, for as long as there are any left to find on that level.
const SHEET = { vault: .12, box: .012, iron: .045, coffer: .12, camp: .03, cache: .25 }, drawing = (kind, l) => { const L = Object.keys(CUTS).filter(c => CUTS[c].found?.includes(l) && !S.cuts.includes(c)); return L.length && Math.random() < (SHEET[kind] || 0) * (1 + .3 * sk('papers')) * (1 + sk('w:luck')) ? L[Math.floor(Math.random() * L.length)] : null; };
// Somebody opened something. Puts what was in it into the save, and says what it was. f: 0 at the way in, 1 at the bottom.
export function open(kind, level, f, st, names) {
  const u = UNIT[level] * (.75 + .5 * f), k = { box: 1, iron: 1.9, coffer: 1.2, crate: Math.random() < .5 ? .12 : 0, camp: .25, cache: 4.5, vault: 3 }[kind] || 0, coins = Math.round(u * k * (1 + .08 * sk('pocket') + .3 * sk('treasure')) * (1 + sk('w:coin')) * (.75 + Math.random() * .5)), out = { coins, text: [] }; if (coins) { earn(coins); S.stat.found = (S.stat.found || 0) + coins; out.text.push(coins === 1 ? '1 crown' : `${coins.toLocaleString('en-US')} crowns`); }
  if ((kind === 'iron' && Math.random() < .1 * (1 + .3 * sk('papers'))) || (kind === 'vault' && Math.random() < .25) || (kind === 'cache' && Math.random() < .5)) { const d = pattern(UNIT[level]); if (d) { S.designs.push(d); out.text.push(`a folded pattern, \u201c${DESIGNS[d].name.toLowerCase()}\u201d`); } }
  if ((kind === 'camp' && Math.random() < .45) || (kind === 'crate' && !coins && Math.random() < .3) || (kind === 'box' && Math.random() < .18)) { const t = TOYS[level][Math.floor(Math.random() * 3)]; S.trin[t] = (S.trin[t] || 0) + 1; out.text.push(names[t].n.toLowerCase()); }
  const dr = !(kind === 'camp' && st.page !== null) && !(kind === 'coffer' && st.relic) && drawing(kind, level); if (dr) { S.cuts.push(dr); out.cut = dr; }
  { // for the garden and the enchanting table
    const fg = 1 + .3 * sk('forage'), p = { camp: .3, iron: .13, box: .04, vault: .5, cache: 1, coffer: .2 }[kind] || 0; if (Math.random() < p * fg) { const deep = kind === 'cache' || kind === 'vault' || level > 3 && Math.random() < .12 * level, L = Object.keys(PLANT).filter(k => PLANT[k].t === (deep ? 3 : level || Math.random() < .3 ? 2 : 1)), k = L[Math.floor(Math.random() * L.length)]; addSeed(k); out.seed = k; out.text.push(`a paper of seed with \u201c${PLANT[k].n.toLowerCase()}\u201d on it`); }
    if (Math.random() < ({ iron: .035, coffer: .12, vault: .12, cache: .25 }[kind] || 0) * fg) { addReag('star'); out.text.push('a pinch of star ash'); } if (level > 1 && Math.random() < ({ box: .05, iron: .08 }[kind] || 0) * fg) { addReag('pearl'); out.text.push('a cave pearl'); }
  }
  if (kind === 'coffer' && st.relic) { S.rel = { ...S.rel, [st.relic]: S.day }; S.dry = { ...S.dry, [level]: 0 }; out.relic = RELICS[st.relic]; st.relic = null; st.got = 1; }
  if (kind === 'camp' && st.page !== null) { S.dia = { ...S.dia, [level]: st.page + 1 }; out.page = { who: DIARY[level].who, n: st.page + 1, p: DIARY[level].p[st.page] }; st.page = null; }
  if (kind === 'cache') { S.dia = { ...S.dia, [level]: 4 }; st.cache = false; }
  return out;
}
export const leave = (level, st, seen) => { if (!st.got && seen > .15 && relicsOf(level).some(k => !rel(k))) S.dry = { ...S.dry, [level]: (S.dry?.[level] || 0) + 1 }; }; // only a proper look round counts