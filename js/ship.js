// The Magpie: a trading ship that puts in every week or so with a hold full of things nobody in Caldmere sells. What she carries follows how far you have got, and it is different every time.
import { S, GEMS, DESIGNS, METALS, CUTS, tre, itemValue, roughValue, gemValue, deepGems, deepMetals, below } from './state.js';
import { RNG } from './core.js';
import { sk } from './skills.js';
import { PLANT } from './herbs.js'; import { aboard } from './pets.js';

// Which visit this is, or 0 when the berth is empty. She never keeps quite the same day.
// Fair wind (circle2.js) brings her in between as well. That visit has a number of its own, and if one of her usual ones follows at once, she just stays longer.
const stays = () => 2 + (S.civic?.lens ? 1 : 0) + (tre('wind') ? 1 : 0);
export function shipIn(d = S.day) { const f = S.mg?.fair, r = usual(d); if (!f || d < f.d) return r; const e = f.d + stays(), n = 100000 + f.d; return d < e || r && d < e + 5 && (usual(e - 1) === r || usual(e) === r) ? n : r; }
function usual(d) { const b = Math.floor(d / 7), a = b * 7 + (b ? Math.floor(RNG(b * 71 + 3)() * 4) : 3), stay = 2 + (S.civic?.lens ? 1 : 0) + (tre('wind') ? 1 : 0); if (d >= a && d < a + stay) return b + 1; if (!b) return 0; const p = b - 1, q = p * 7 + (p ? Math.floor(RNG(p * 71 + 3)() * 4) : 3); return d < q + stay && d >= q ? b : 0; }
export const lastDay = () => shipIn() > 0 && shipIn(S.day + 1) !== shipIn();

// One of each in the whole world. at: the permit you need before the purser thinks of showing it to you.
export const TREASURE = {
  whet: { n: 'A whetstone from the sea bed', at: 0, c: 600, d: 'Found on the sea bed, and it still sharpens better than anything you can buy here. Your pick bites a sixth deeper.' },
  boots: { n: 'Seven-league boots', at: 0, c: 750, d: 'Very light boots with good soles. You walk a quarter faster in the city.' },
  bell: { n: 'A brass shop bell', at: 0, c: 950, d: 'It\u2019s loud and clear, and you can hear it from across the street. Customers come to you sooner while you are serving.' },
  silk: { n: 'Polishing silk from Sarn', at: 0, c: 1300, d: 'A very fine, soft cloth that silversmiths in Sarn use. Your hand tools work a tenth faster.' },
  cat: { n: 'The ship\u2019s cat', at: 1, c: 2200, d: 'She caught mice on the Magpie for years, and now she would like a warm bed on land. People like her, so your presents mean a quarter more.' },
  oil: { n: 'A jar of whale oil', at: 1, c: 2800, d: 'It burns brighter than ordinary lamp oil. A fifth more light in your lamp, and one jar lasts for good.' },
  net: { n: 'A net of spider silk', at: 1, c: 4200, d: 'It lines the inside of your bag. You can carry a sixth more.' },
  glass: { n: 'Dragon glass', at: 2, c: 8500, d: 'A black glass that holds heat very well. Line your furnace with it, and metal melts a quarter faster.' },
  coin: { n: 'A coin with two heads', at: 2, c: 12000, d: 'Put it on the counter, and people can\u2019t help playing with it. The most that anybody will pay goes up by a twentieth.' },
  lens: { n: 'A lens ground by monks', at: 2, c: 15000, d: 'Ground by hand in a monastery in the south, and very clear. Every stone that you cut comes out a little truer.' },
  watch: { n: 'A watch that runs slow', at: 3, c: 24000, d: 'With this watch you waste less time. Work at the furnace, the wheel and the bench takes up half as much of the day.' },
  survey: { n: 'An old survey of the mine', at: 3, c: 30000, d: 'A map of the mine from before the cave-in, with notes in the margins. You find a sixth more gems, on every level.' },
  rug: { n: 'A carpet from Tamar', at: 3, shop: 1, c: 36000, d: 'For the floor of your shop. People feel at home on it, and they pay up to a tenth more.' },
  wind: { n: 'A bottle of wind', at: 4, c: 48000, d: 'Sailors believe that it brings good weather. The Magpie stays a day longer whenever she calls, and the purser takes a tenth off everything.' },
  needle: { n: 'A needle that points at gems', at: 4, c: 65000, d: 'The needle swings towards large stones. In the mine, it shows you the way to the three best ones on the level.' },
  chart: { n: 'The captain\u2019s own chart', at: 5, c: 120000, d: 'It shows islands that aren\u2019t on any other map. The Magpie brings you twice as many stones from far away.' },
  fire: { n: 'A pot of first fire', at: 5, c: 150000, d: 'A fire from a temple in the south that never goes out. Every bar that you pour comes out finer.' },
};
const SPEND = [1100, 5000, 18000, 45000, 90000, 170000, 1e9], CRATE = [90, 140, 220, 320, 420, 520, 650], MET = [['ag', 'au'], ['au', 'pt'], ['pt', 'ms'], ['ms', 'au'], ['ms', 'eg'], ['eg', 'dk'], ['dk', 'eg']], KINDS = ['Ring', 'Necklace', 'Earrings', 'Brooch', 'Bracelet', 'Hair', 'Tableware', 'Keepsake'];

// What is in the hold on this visit. Made once, then kept, so that what you buy stays bought.
export function hold() {
  const n = shipIn(), wish = n >= 1e5 ? S.mg?.fair?.k : ''; if (!n) return null; if (S.ship?.n === n) return S.ship; const r = RNG(n * 7717 + 13 + S.permit), p = S.permit, was = S.ship || {}, mix = L => L.map(x => [r(), x]).sort((a, b) => a[0] - b[0]).map(q => q[1]), num = (a, b) => a + r() * (b - a);
  const T = mix(Object.keys(TREASURE).filter(k => !tre(k) && TREASURE[k].at <= p + (r() < .25 ? 1 : 0) && (!TREASURE[k].shop || S.own.shop))).sort((a, b) => (was.tre || []).includes(a) - (was.tre || []).includes(b)).slice(0, wish === 'rare' ? 4 : r() < .35 ? 3 : 2);
  const stone = (g, c0, c1, cl) => ({ gem: g, ct: Math.round((c0 + r() * r() * (c1 - c0) + r()) * 10) / 10, clarity: Math.round(num(cl, .98) * 100) / 100, col: Math.round(num(.45, .97) * 100) / 100, seed: Math.floor(r() * 9000) + 20 });
  const far = Object.keys(GEMS).filter(g => GEMS[g].far && GEMS[g].at <= p), next = Object.keys(GEMS).filter(g => !GEMS[g].far && GEMS[g].tier >= Math.min(7, p + 1) && GEMS[g].tier <= Math.min(7, p + 2)), any = L => L[Math.floor(r() * r() * L.length)], late = [...far].reverse(), G = [];
  for (let i = 0; i < (tre('chart') ? 6 : 3) + (wish === 'gems' ? 4 : 0); i++) G.push({ x: stone(any(late), 3, 9, .68), k: 'rough' }); for (let i = 0; i < 2; i++) G.push({ x: stone(next[Math.floor(r() * next.length)], 5, 12, .74), k: 'rough' });
  { const g = r() < .5 ? any(late) : next[Math.floor(r() * next.length)], C = ['oval', 'pear', 'cushion', 'brilliant', 'radiant', 'marquise', 'asscher', 'princess', 'octagon', 'barrel', 'ceylon', 'briolette', 'shield', 'flanders'].filter(c => CUTS[c]); G.push({ x: { ...stone(g, 4, 9, .8), cut: C[Math.floor(r() * C.length)], quality: Math.round(num(.8, .97) * 100) / 100 }, k: 'cut' }); }
  const P = mix(Object.keys(DESIGNS).filter(d => DESIGNS[d].cost > 0 && !S.designs.includes(d) && DESIGNS[d].cost <= SPEND[p] && DESIGNS[d].cost >= SPEND[p] * .06)).slice(0, wish === 'pats' ? 5 : 2), M = MET[p].map(k => [k, Math.round(CRATE[p] * num(.7, 1.3) / 10) * 10]), K = KINDS.filter(k => S.designs.some(d => DESIGNS[d]?.kind === k) && k !== was.want?.k), w = K[Math.floor(r() * K.length)] || 'Ring';
  /* and once you have been under the iron lid, other people's mines turn out to go just as deep */ { const dg = deepGems(), dm = deepMetals(), D = L => L[Math.min(L.length - 1, Math.floor(Math.sqrt(r()) * L.length))]; if (dg.length) for (let i = 0; i < 2; i++) G.push({ x: stone(D(dg), 4, 10, .74), k: 'rough' }); if (dm.length) M.push([D(dm), Math.round(CRATE[p] * num(.5, 1) / 10) * 10]); }
  return S.ship = { n, tre: T, gems: G, metal: M, pats: P, want: { k: w, left: 3 }, seed: seedsAboard(n, p), zoo: aboard(r, p + Math.min(5, below())), amb: 1 + (n % 3 ? 0 : 1) };
}
// Seeds from the other side of the sea: two uncommon ones, and one that is rare, once you are known well enough.
export const seedsAboard = (n, p) => { const U = Object.keys(PLANT).filter(k => PLANT[k].t === 2), W = Object.keys(PLANT).filter(k => PLANT[k].t === 3); return [[U[n % 6], 2], [U[(n * 5 + 3) % 6 === n % 6 ? (n + 1) % 6 : (n * 5 + 3) % 6], 2], ...(p > 1 ? [[W[(n * 5 + 2) % 6], 1]] : [])]; };
export const off = () => (tre('wind') ? .9 : 1) * (1 - sk('w:ship')) * (1 - .04 * sk('trader'));
export const priceOf = { tre: k => Math.round(TREASURE[k].c * off()), gem: l => Math.max(5, Math.round((l.k === 'cut' ? gemValue(l.x) * 1.05 : roughValue(l.x) * 6.5) * off())), metal: ([k, g]) => Math.ceil(METALS[k].price * g * 1.1 * off()), pat: d => Math.round(DESIGNS[d].cost * .75 * off() / 10) * 10, want: it => Math.round(itemValue(it) * 1.3), seed: k => Math.round(PLANT[k].s * .85 * off()), amb: () => Math.round(260 * off()) };
export const canCarry = v => v <= [900, 3500, 14000, 32000, 80000, 220000, 900000][S.permit]; // what the purser has the coin for

// ---------- the purser ----------
export const HELLO = ['Welcome aboard! Watch your step, there\u2019s a rope right behind you.', 'Goldsmith! Good, I was hoping you\u2019d come. I\u2019ve kept a few things back for you.', 'We came in on the evening tide. We\u2019ll only stay for a little while, so have a good look around.', 'Have a look at what we\u2019ve got. If you see anything you like, just ask me for the price.', 'What a trip! We lost a sail in the storm, and two of my hats. But the cargo is fine, thank goodness.', 'They\u2019re talking about you in Sarn, did you know that? Somebody there was wearing a ring of yours.', 'One moment, I\u2019m just counting the crates. ... Forty-two. Good, they\u2019re all there. What can I do for you?', 'You again, how nice! I\u2019ve been filling in papers for the customs office all morning. I could do with a break.'];
export const WHERE = ['From Tamar and Sarn, and then from a small island that wasn\u2019t on our map. We nearly ran into it at night.', 'From the south, nine weeks away. It\u2019s so hot there that people sleep through the day and do their work at night.', 'From round the Horn of Ys. The wind there is terrible. I was sick for four days, and I\u2019ve been at sea for twenty years.', 'From a place where they pay with salt. I had three sacks of it, and then it rained.', 'From up the ice coast. It\u2019s beautiful there, but I couldn\u2019t feel my feet for a month.', 'I\u2019d rather not say. If the other traders hear about it, they\u2019ll all sail there, and the prices will go up.'];
export const line = L => L[(shipIn() * 5 + 2) % L.length];
