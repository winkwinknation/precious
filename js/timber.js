// Wood: every kind there is, how hard it is, what it looks like inside, what an axe can do with it, and what lies in your yard. Rules only, nothing to see here.
import { clamp } from './core.js';
import { S, guildUp } from './state.js';

// hard: how hard the metal of the axe has to be (the same scale as in arms.js: black iron 1, heartiron 2.35). v: what one seasoned board is worth. reg: where it grows (woodland.js).
// c0, c1: early and late wood; ring: how close the rings are; fig: how lively the figure is; ray: the light flecks of oak; glow: it shines a little in the dark.
export const WOOD = {
  pine: { n: 'Pine', reg: 0, hard: .3, v: 2, c0: [.80, .55, .25], c1: [.58, .30, .10], ring: 1.0, fig: .5, d: 'Soft, light and easy to work. It dents if you look at it, so nobody pays much for it.' },
  birch: { n: 'Birch', reg: 0, hard: .3, v: 3, c0: [.79, .55, .29], c1: [.61, .37, .17], ring: 1.5, fig: .35, d: 'Pale and even. Good for spoons, stools and anything that somebody else will paint.' },
  alder: { n: 'Alder', reg: 2, hard: .9, v: 9, c0: [.72, .44, .25], c1: [.56, .30, .15], ring: 1.4, fig: .4, d: 'It grows with its feet in the water and doesn\u2019t rot in it either. Turns an orange brown once it is cut.' },
  willow: { n: 'Willow', reg: 2, hard: .3, v: 6, c0: [.72, .53, .30], c1: [.52, .35, .18], ring: 1.2, fig: .4, d: 'Light and tough. It bends before it breaks.' },
  ash: { n: 'Ash', reg: 1, hard: .9, v: 7, c0: [.70, .48, .23], c1: [.41, .24, .10], ring: .8, fig: .8, d: 'The best wood there is for handles and for chairs. It takes a knock without splitting.' },
  oak: { n: 'Oak', reg: 1, hard: 1, v: 10, c0: [.60, .42, .22], c1: [.38, .24, .11], ring: .8, fig: .8, ray: 1, d: 'Heavy, strong and full of bright flecks. Furniture made of it outlives the people who ordered it.' },
  cherry: { n: 'Cherry', reg: 1, hard: .9, v: 14, c0: [.55, .245, .125], c1: [.38, .145, .065], ring: 1.3, fig: .5, d: 'Reddish and very smooth. It gets darker and warmer every year.' },
  bogoak: { n: 'Bog oak', reg: 2, hard: 1.4, v: 58, c0: [.115, .090, .070], c1: [.050, .040, .034], ring: .8, fig: .7, ray: .5, d: 'An oak that lay in the mud of the Mere for a few thousand years. It is almost black, and there won\u2019t be any more of it.' },
  larch: { n: 'Larch', reg: 3, hard: 1.08, v: 20, c0: [.76, .46, .24], c1: [.48, .21, .08], ring: .9, fig: .8, d: 'It was the first tree to come back after the fire. Full of resin, and it lasts for ever outdoors.' },
  ember: { n: 'Emberwood', reg: 3, hard: 1.12, v: 52, c0: [.62, .17, .07], c1: [.26, .045, .025], ring: 1.1, fig: 1, glow: [.5, .10, .02], d: 'Only grows where there has been a fire. The grain is red all the way through, and the wood never feels cold.' },
  yew: { n: 'Yew', reg: 4, hard: 1.5, v: 78, c0: [.70, .34, .13], c1: [.44, .15, .06], ring: 2.0, fig: 1.2, d: 'Orange heart, pale rim, and hundreds of years old. Bowyers fight over it.' },
  holly: { n: 'Holly', reg: 4, hard: 1.5, v: 90, c0: [.90, .84, .70], c1: [.80, .72, .57], ring: 2.2, fig: .2, d: 'The whitest wood of all. Cabinet makers use it for inlay, next to walnut.' },
  walnut: { n: 'Black walnut', reg: 4, hard: 1.8, v: 105, c0: [.27, .155, .085], c1: [.125, .068, .040], ring: 1.0, fig: 1.4, d: 'Dark, quiet and very fine. Everybody who has money wants a table made of it.' },
  moon: { n: 'Moonash', reg: 5, hard: 1.95, v: 240, c0: [.70, .74, .78], c1: [.46, .53, .62], ring: 1.2, fig: 1.1, glow: [.05, .11, .17], d: 'Silver grey, with a grain that you can still see when the lamp is out.' },
  crown: { n: 'Crownwood', reg: 5, hard: 1.95, v: 380, c0: [.86, .58, .20], c1: [.58, .30, .07], ring: 1.0, fig: 1.6, glow: [.10, .055, .01], d: 'From the oldest trees in the Heartwood. It looks as if somebody had left a lamp on inside it.' },
  seapine: { n: 'Sea pine', reg: 6, hard: 1.5, v: 270, c0: [.80, .47, .20], c1: [.46, .17, .06], ring: 2.1, fig: 1.3, d: 'Red and heavy, with rings as close as the pages of a book. Three hundred years of wind have gone into it, and salt water can\u2019t hurt it.' },
  cedar: { n: 'High cedar', reg: 7, hard: 1.8, v: 330, c0: [.68, .36, .20], c1: [.44, .18, .085], ring: 1.7, fig: .6, d: 'Straight, light and red, and it keeps moths and water out. The smell stays in it for a hundred years.' },
  iron: { n: 'Ironwood', reg: 8, hard: 1.95, v: 430, c0: [.255, .185, .115], c1: [.105, .072, .048], ring: 1.9, fig: .9, d: 'So heavy that it goes straight to the bottom when it falls into the water. It takes the edge off every tool in the house.' },
  king: { n: 'Kingwood', reg: 8, hard: 1.95, v: 620, c0: [.44, .17, .34], c1: [.20, .055, .165], ring: 1.3, fig: 1.5, d: 'Violet all the way through, with dark stripes. There used to be a law that only a king could own a chair made of it.' },
  frost: { n: 'Frost spruce', reg: 9, hard: 2.05, v: 760, c0: [.80, .78, .70], c1: [.50, .53, .54], ring: 2.3, fig: .5, d: 'It takes this tree a hundred years to get as thick as an arm. The rings are so close that you need a glass to count them, and a board of it sings when you knock on it.' },
  rime: { n: 'Rime birch', reg: 9, hard: 2.05, v: 920, c0: [.86, .85, .84], c1: [.68, .71, .77], ring: 1.6, fig: .9, glow: [.018, .030, .042], d: 'White, with a shimmer of blue in it like old ice. It stays cool in your hand, even in August.' },
  // nos: it has no seeds. pal: half stone. Its rings are bands of these colours instead of grain (woodtex.js). fire: colours that move when you walk past
  agate: { n: 'Agate oak', reg: 10, hard: 2.2, v: 1000, c0: [.78, .46, .26], c1: [.42, .13, .08], ring: 1.25, fig: 1.1, pal: [[.78, .44, .20], [.50, .13, .065], [.86, .74, .58], [.36, .17, .22]], nog: 1, d: 'It was an oak once. Water has carried stone into every ring of it, red and yellow and white, and it still floats. Nobody knows why.' },
  opalw: { n: 'Opal ash', reg: 10, hard: 2.2, v: 1220, c0: [.82, .84, .82], c1: [.50, .64, .68], ring: 1.4, fig: .9, pal: [[.82, .83, .79], [.52, .68, .72], [.76, .70, .78], [.90, .86, .76]], fire: .5, nog: 1, d: 'Milky, like the inside of a shell. When the sun is low, small lights go on in it, first green and then red.' },
  still: { n: 'Still beech', nos: 1, reg: 11, hard: 2.3, v: 1450, c0: [.80, .69, .60], c1: [.60, .49, .43], ring: 3.4, fig: .22, ray: 1.7, d: 'The rings are so close together that you can\u2019t see them. A board of it doesn\u2019t warp, it doesn\u2019t creak, and if you knock on it you hardly hear anything.' },
};
// Rare grain: about one tree in twelve has it, and only a careful cut keeps it whole. of: the tree it comes from. curl: bands of light across the grain, eye: small knots all over it
const RARE = (of, n, v, x, d) => ({ ...WOOD[of], of, n, v, d, ...x });
Object.assign(WOOD, {
  heartw: RARE('still', 'Heart beech', 3700, { hard: 2.4, only: 1, c0: [.50, .135, .115], c1: [.235, .040, .055], ring: 1.5, fig: 1.2, ray: 2.4, curl: .10, glow: [.030, .004, .004] }, 'Red all the way through, and warm when you lay your hand on it. There is only one tree in the world that it comes from.'), // before the others: this is not rare grain, it's another tree (stillwood.js)
  flbirch: RARE('birch', 'Flame birch', 14, { fig: 1.1, curl: .30 }, 'Birch with light in it. Tilt a board and flames run from one end to the other.'),
  ripash: RARE('ash', 'Rippled ash', 26, { fig: 1.0, curl: .24 }, 'The grain runs in small waves, like sand under shallow water. Fiddle makers ask for it.'),
  tigoak: RARE('oak', 'Tiger oak', 36, { fig: 1.3, curl: .20, ray: 2.2 }, 'So many bright flecks lie across the grain that it looks striped.'),
  quicherry: RARE('cherry', 'Quilted cherry', 46, { fig: 1.3, curl: .26, eye: .25 }, 'It looks soft, as if you could press a finger into it. It is as hard as any other cherry.'),
  pipyew: RARE('yew', 'Pippy yew', 210, { fig: 1.6, eye: .9 }, 'Full of tiny knots that never became branches. No two boards of it are alike.'),
  feawalnut: RARE('walnut', 'Feathered walnut', 290, { fig: 2.1, curl: .22 }, 'It comes from the place where the trunk divides. The grain spreads out like the feather of a very large bird.'),
  curlpine: RARE('seapine', 'Storm pine', 590, { fig: 1.8, curl: .32 }, 'The grain runs in waves from one side of the board to the other. That happens when a tree has been pushed from the same side all its life.'),
  clawcedar: RARE('cedar', 'Bear-claw cedar', 690, { fig: 1.2, curl: .26, eye: .12 }, 'It looks as if a bear had sharpened its claws on it. Nobody knows how it gets like that, and people who build fiddles would sell their beds for it.'),
  snakeiron: RARE('iron', 'Snake ironwood', 910, { fig: 1.7, eye: .55 }, 'There are dark spots all over it, in rows, like the back of a snake.'),
  starking: RARE('king', 'Queen\u2019s kingwood', 1290, { fig: 2.1, curl: .24, glow: [.05, .010, .045] }, 'The stripes run through each other like silk in the wind. The king\u2019s wife had one chair, and hers was made of this.'),
  aurfrost: RARE('frost', 'Aurora spruce', 1560, { fig: 1.5, curl: .28, glow: [.02, .11, .06] }, 'Green and violet bands run through it, and they move when you walk past. They say it only grows where the northern lights touch the ground.'),
  icerime: RARE('rime', 'Ice flower birch', 1850, { fig: 1.3, eye: .8, glow: [.03, .06, .09] }, 'The grain looks like the flowers that the frost paints on a window. No two boards are alike.'),
  rainagate: RARE('agate', 'Sunset agate', 2050, { fig: 1.6, pal: [[.86, .30, .08], [.92, .66, .22], [.40, .10, .20], [.88, .80, .68]] }, 'Yellow, orange, red and violet, always in the same order. It\u2019s like a whole evening in one board.'),
  harlequin: RARE('opalw', 'Harlequin opal ash', 2450, { fig: 1.3, fire: 1.5, pal: [[.60, .70, .72], [.34, .46, .54], [.66, .62, .72], [.78, .80, .78]] }, 'Every colour there is, in patches as big as a thumbnail, and all of them move. People stop talking when they see it.'),
  mapbeech: RARE('still', 'Map beech', 2950, { zone: 1, fig: .5 }, 'Thin black lines run through it, round light places and dark ones, like the borders on a map. People look for a long time to see whether they know the country.'),
  starmoon: RARE('moon', 'Starred moonash', 620, { fig: 1.3, eye: .7, glow: [.09, .17, .25] }, 'Hundreds of small points in it stay bright after the lamp is out.'),
});
export const FIGURED = Object.fromEntries(Object.keys(WOOD).filter(k => WOOD[k].of).map(k => [WOOD[k].of, k]));
export const WK = Object.keys(WOOD), WT = WK.filter(k => !WOOD[k].of), /* what grows as a tree of its own */ woodN = k => WOOD[k]?.n || k, PERLOG = 4; // boards in a log
export const wd = () => S.wd ||= {}, own = () => !!S.own?.wood;

// ---------- what is in the yard ----------
const heap = (o, k) => (wd()[o] ||= {})[k] ||= { n: 0, q: 0 };
const mix = (h, n, q) => { h.q = h.n + n > 0 ? (h.q * h.n + q * n) / (h.n + n) : 0; h.n += n; };
export const logs = k => wd().lg?.[k]?.n || 0, logQ = k => wd().lg?.[k]?.q || 0;
export function addLogs(k, n, q) { if (n > 0) mix(heap('lg', k), n, clamp(q)); }
export function takeLogs(k, n) { const h = heap('lg', k), m = Math.min(n, h.n); h.n -= m; return m; }
// Boards need two nights on the rack before they are dry. Damp ones can be used, but the piece will be judged lower.
export const DRYING = 2, dry = k => wd().bd?.[k]?.n || 0, boardQ = k => wd().bd?.[k]?.q || 0, damp = k => (wd().wet || []).filter(w => w.k === k).reduce((a, w) => a + w.n, 0), boards = k => dry(k) + damp(k), allBoards = () => WK.reduce((a, k) => a + boards(k), 0);
export const RACK = [60, 120, 220, 400], room = () => RACK[S.up?.rack || 0] ?? RACK[RACK.length - 1];
export function addBoards(k, n, q, wet = 1) { n = Math.round(n); if (n <= 0) return; if (wet) { const L = wd().wet ||= [], w = L.find(x => x.k === k && x.d === S.day); w ? mix(w, n, clamp(q)) : L.push({ k, n, q: clamp(q), d: S.day }); } else mix(heap('bd', k), n, clamp(q)); }
// Called every morning, and by the kiln
export function season(all, nights = S.up?.rack > 1 ? DRYING - 1 : DRYING) { const L = wd().wet; if (!L?.length) return 0; let n = 0; wd().wet = L.filter(w => { if (!all && S.day - w.d < nights) return true; mix(heap('bd', w.k), w.n, w.q); n += w.n; return false; }); return n; }
// The drying stove takes n boards out of the oldest damp heap and puts them with the dry ones
export function kiln(n, plus = 0) { const L = wd().wet || [], w = L.slice().sort((a, b) => a.d - b.d)[0]; if (!w) return { k: '', n: 0 }; const m = Math.min(n, w.n); w.n -= m; mix(heap('bd', w.k), m, clamp(w.q + plus)); wd().wet = L.filter(x => x.n > 0); return { k: w.k, n: m }; }
// Takes n boards, dry ones first. Returns how good they were and how many of them were still damp
export function useBoards(k, n) { const h = heap('bd', k), a = Math.min(n, h.n); let q = h.q * a, left = n - a, wet = 0; h.n -= a; for (const w of [...(wd().wet || [])].filter(w => w.k === k).sort((x, y) => x.d - y.d)) { if (left <= 0) break; const m = Math.min(left, w.n); w.n -= m; q += w.q * m; left -= m; wet += m; } if (wd().wet) wd().wet = wd().wet.filter(w => w.n > 0); return { q: n - left > 0 ? q / (n - left) : 0, wet: wet / Math.max(1, n), short: left }; }
export const peek = (k, n) => { const h = wd().bd?.[k] || { n: 0, q: 0 }, a = Math.min(n, h.n); let q = h.q * a, left = n - a, wet = 0; for (const w of wd().wet || []) { if (w.k !== k || left <= 0) continue; const c = Math.min(left, w.n); q += w.q * c; wet += c; left -= c; } return { q: n - left > 0 ? q / (n - left) : 0, wet: n ? wet / n : 0, short: left }; }; // what useBoards would give you, without taking any
export const boardWorth = (k, n = 1) => WOOD[k].v * n;
// What Birk pays for logs that you do not want to work yourself: never much. Working the wood is what brings the money.
export const logX = { f: () => 1 }, logPrice = (k, q = .7) => Math.max(1, Math.round(WOOD[k].v * PERLOG * .3 * (.6 + .5 * q) * logX.f() * (S.op?.m?.forest ? 1.05 : 1) * guildUp('forest')));

// ---------- axes ----------
// An axe is a pattern of the smithy (arms.js, kind 'Axe'). What it cuts is a matter of its metal, how fast is a matter of its weight, its edge and how well it was made.
export const LENT = { design: 'feller', comp: { fe: 1 }, q: .3, lent: 1, sc: {}, gems: [], skip: [] }; // the old axe that Gerda Holt lends you
