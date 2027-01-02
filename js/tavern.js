// Your own inn on Market Square: the rules. What it costs, what stands in it, what is on the menu, who works there, who comes, and what it takes while you are somewhere else.
// The room is in tavernroom.js, the guests and the work in tavernlife.js, the rooms upstairs and the cellar in tavernup.js, the house front and the windows in tavernbook.js.
// S.inn: own (the day you bought it), nm (its name), up { what: how far }, c [cooked food], m { dish: price step }, dr { drink: mugs }, rep, st { ... }, people { id: { x, d } }, put { place: piece }, set (glasses), at (until when it has been worked out),
//        bed [state of the rooms], ev (the special evening), log [days], tot { ... }
import { clamp } from './core.js';
import { S, changed, pay, earn, itemValue, guildUp, guildFour, fair9, prem9, guest9, grown9 } from './state.js';
import { DISH, DK } from './foodstuff.js';
import * as F from './food.js';
import { sk, gain, XP } from './skills.js';
import { DESIGNS } from './designs.js';
import { short } from './people.js'; import * as Ww from './workwear.js';

let G = null; export const bind = g => { G = g; };
export const NAMES = ['The Golden Goose', 'The Long Table', 'The Copper Moon', 'The Quiet Cat', 'The Three Lanterns', 'The Blue Door', 'The Open Hand', 'The Last Slice'];
export const PRICE = fair9('inn', 36000);
export const inn = () => { const q = S.inn ||= {}; q.up ||= {}; q.c ||= []; q.m ||= {}; q.dr ||= {}; q.rep ??= 0; q.people ||= {}; q.put ||= {}; q.log ||= []; q.tot ||= { g: 0, t: 0 }; q.bed ||= []; q.day ||= {}; return q; };
// The cookshop in Linden Square (small.js) is an inn as well, only with two tables. big: the house on Market Square, pupil: you're learning it at Roz's
export const own = () => !!S?.inn?.own, big = () => prem9('inn'), pupil = () => !own() && guest9('inn'), name = () => own() && !big() ? 'Your cookshop' : pupil() ? 'Roz’s cookshop' : S?.inn?.nm || NAMES[0];
export const now = () => S.day * 24 + S.hour, hr = () => S.hour % 24;
// where the cooked food of the inn is kept. What you cook with comes out of your own larder
export const store = () => { const h = F.home(), q = inn(); return { __proto__: h, l: h.l, c: q.c }; };

// ---------- what can be opened, bought and done up ----------
// k: { n, d: [text for each step], c: [cost], s: [stars needed], after: [what has to be there first] }
export const UP = {
  tables: { n: 'More tables', c: [9500, 30000], s: [1, 2], d: ['Two more tables in the taproom, and two more stools at the bar.', 'Two more tables. Then the taproom is full.'] },
  hobs: { n: 'The kitchen range', c: [14000, 46000], s: [1, 3], d: ['A third ring on the range, and pans that hold half as much again.', 'A fourth ring, a second oven, and pots for twice the amount.'] },
  tray: { n: 'A larger tray', c: [2400, 9000], s: [0, 2], d: ['Four things fit on it at once.', 'Six things fit on it at once.'] },
  plates: { n: 'More plates', c: [3200, 12000], s: [0, 2], d: ['Thirty-six plates and mugs, so that you don’t have to wash up so often.', 'Sixty plates and mugs.'] },
  look: { n: 'Do the taproom up', c: [12000, 52000, 190000], s: [0, 2, 3], d: ['Fresh paint, curtains, cushions on the benches, and candles on the tables.', 'Panelling as high as your shoulders, brass along the bar, rugs, and lamps with coloured shades.', 'Carved posts, a painted ceiling, velvet on the seats, and a chandelier over the middle of the room.'] },
  cellar: { n: 'The cellar', c: [22000], s: [1], d: ['The hatch behind the bar opens again. There’s room for eight casks, and cooked food keeps for a day longer.'] },
  yard: { n: 'The yard', c: [45000], s: [2], d: ['Four tables under the old walnut tree behind the house, with lanterns in the branches.'] },
  stage: { n: 'A small stage', c: [38000], s: [2], d: ['A place for somebody with a fiddle, in the corner by the window. You can have evenings with music then.'] },
  rooms: { n: 'Rooms for the night', c: [32000, 74000, 165000, 340000], s: [1, 2, 3, 4], d: ['The first room upstairs, with one bed, one window, and a jug that doesn’t leak.', 'A second room, with two beds.', 'A third room, with a stove of its own.', 'The large room over the door. Whoever sleeps there will talk about it.'] },
};
for (const u of Object.values(UP)) u.c = u.c.map(c => fair9('inn', c));
export const lv = k => inn().up[k] || 0, UK = Object.keys(UP);
export const nextUp = k => { const u = UP[k], l = lv(k); return l >= u.c.length ? null : { l, cost: u.c[l], d: u.d[l], s: u.s[l] }; };
export function build(k) { const n = nextUp(k); if (!n || stars() < n.s || !pay(n.cost)) return false; inn().up[k] = n.l + 1; if (k === 'rooms') inn().bed[n.l] = { ok: 1 }; XP.favour(); changed('own'); return true; }
export const TABLES = () => big() ? 3 + 2 * lv('tables') : 2, STOOLS = () => 2 + 2 * Math.min(1, lv('tables')), HOBS = () => Math.min(4, 2 + lv('hobs') + (!big() && S.hm === 'inn' && S.hs?.inn?.st?.stove ? 1 : 0)), TRAY = () => [3, 4, 6][lv('tray')] + sk('iserve') + Math.round(sk('w:tray') * 10 || 0), PLATES = () => big() ? [24, 36, 60][lv('plates')] : 14, CASKS = () => lv('cellar') ? 8 : big() ? 3 : 2, ROOMS = () => lv('rooms');
export const MENU = () => (big() ? 4 : 3) + Math.min(2, lv('hobs')) + Math.floor(stars() / 2) + (sk('imenu') || 0), BATCH = () => 4 + 2 * lv('hobs');

// ---------- how good it is: comfort, and what people say about it ----------
const nice = it => { const v = itemValue(it) || 1; return 1.5 + 5 * (it.q || .7) * clamp(Math.log10(v + 10) / 5, .2, 1.1); };
export const PLACES9 = { mantel: ['On the mantelpiece', d => ['Clock', 'Automaton', 'Carving', 'Ornament', 'Figurine', 'Tableware', 'Box'].includes(d.kind) && !/longcase|regulator|cuckoo|great|gwork|xlock|glchand|glstorm/.test(d.id)], wall: ['On the wall by the fire', d => /^(regulator|cuckoo|glmirror|wdpanel|glpanel)$/.test(d.id)], floor: ['In the corner by the stairs', d => /^(longcase|wdglobe|wdcabin|wddress|wdshelf|wdchest)$/.test(d.id)], bar: ['On the bar', d => ['Carving', 'Figurine', 'Ornament', 'Bottle', 'Automaton'].includes(d.kind) && !/glchand|glcloche|gldome/.test(d.id)], window: ['In the window next to the door', d => /^(glpanel|glwindow|glstorm|glflower)$/.test(d.id)], glasses: ['The glasses you pour into', d => /^(glmug|gltumbler|glwine|glgoblet|glwelcome|wdcup|goblet)$/.test(d.id)] };
export const fitsAt = (k, it) => !!DESIGNS[it.design] && PLACES9[k][1]({ ...DESIGNS[it.design], id: it.design });
export const comfort = () => { const q = inn(); return Math.round(10 + [0, 12, 26, 44][lv('look')] + 3 * lv('tables') + 6 * lv('yard') + 5 * lv('stage') + 2 * lv('plates') + Object.values(q.put).reduce((a, it) => a + nice(it), 0) + 10 * sk('w:guest') + 4 * sk('icomf')); };
// Six steps, from no star to five. For each you need a name in the town and a house that goes with it
const NEED = [[0, 0], [60, 0], [220, 24], [620, 42], [1500, 62], [3200, 82]];
export const stars = () => { const q = inn(), c = comfort(); let n = 0; for (let i = 1; i < (big() ? 6 : 2); i++) if (q.rep >= NEED[i][0] && c >= NEED[i][1]) n = i; else break; return n; };
export const nextStar = () => { const n = stars() + 1; return n > (big() ? 5 : 1) ? null : { n, rep: NEED[n][0], c: NEED[n][1] }; };
export const STARN = ['Nobody knows it yet', 'People tell their neighbours about it', 'Known all over town', 'Known in every harbour from here to Sarn', 'One of the best on the coast', 'People travel here to eat'];
export const K = () => [7, 10, 14, 19, 25, 32][stars()] * F.young();
export function repute(n) { const q = inn(), a = stars(); q.rep = Math.max(0, q.rep + n); const b = stars(); if (b > a) { XP.rank(); return b; } return 0; }

// ---------- the menu and the prices ----------
export const STEP = [['Cheap', .8, 14], ['Fair', 1, 0], ['Dear', 1.25, -12], ['Very dear', 1.5, -26]];
export const priceOf = (r, i = inn().m[r] ?? 1) => Math.max(1, Math.round(DISH[r].v * K() * STEP[i][1] * (1 + sk('w:taste') * .5 + (DISH[r].t === 'meal' ? .08 * sk('kmain') : .10 * sk('ksweet')) + (F.goodDay() ? .10 : 0)) * guildUp('cook') * guildFour('cook')));
export const onMenu = () => Object.keys(inn().m).filter(r => DISH[r]);
export const left = r => inn().c.filter(c => c.r === r && !c.nm).reduce((a, c) => a + c.n, 0);
export const best = r => inn().c.filter(c => c.r === r && !c.nm && c.n > 0).sort((a, b) => a.d - b.d || b.q - a.q)[0];
export function takeOne(r) { const c = best(r); if (!c) return null; const q = c.q * F.dfresh(c); c.n--; if (c.n <= 0) inn().c.splice(inn().c.indexOf(c), 1); return { r, q }; }
export const canSell = r => DISH[r] && DISH[r].t && F.ck().k[r];
// what has to go onto a ring before it goes to the table, and what is ready as it is
export const hot = r => { const D = DISH[r]; return D.w.some(w => w === 'pan' || w === 'pot' || w === 'fire') || D.t === 'meal' && D.w.includes('oven'); };

// ---------- drinks: bought by the cask until you brew them yourself ----------
// v: what a mug is worth, c: what a cask costs per mug (part of the price), glass: what it is poured into. a: with alcohol
export const DRINK = {
  ale: { n: 'Small ale', p: 'small ales', v: 5, col: [.62, .34, .06], foam: 1, w: 3, a: 1, d: 'Light and a little bitter. People drink it with their food.' },
  lemon: { n: 'Lemonade', p: 'lemonades', v: 4, col: [.86, .74, .30], foam: 0, w: 1.4, d: 'Lemons, honey and cold water from the well.' },
  cider: { n: 'Cider', p: 'ciders', v: 7, col: [.78, .52, .12], foam: .35, w: 2, a: 1, d: 'From the orchards on the other side of Hollin End.' },
  stout: { n: 'Dark beer', p: 'dark beers', v: 9, col: [.07, .035, .02], foam: 1.2, w: 2, a: 1, st: 1, d: 'Nearly black, with a thick head. It tastes of roasted malt.' },
  wine: { n: 'Red wine', p: 'glasses of red wine', v: 15, col: [.22, .012, .03], foam: 0, w: 1.5, a: 1, st: 2, cel: 1, g: 'wine', d: 'It comes from the south, on the ships. It needs a cellar.' },
  perry: { n: 'Sparkling perry', p: 'glasses of sparkling perry', v: 26, col: [.86, .70, .34], foam: .5, w: 1, a: 1, st: 3, cel: 1, g: 'wine', d: 'Pears, and a great many small bubbles. For people with something to celebrate.' },
};
export const DRK = () => Object.keys(DRINK).filter(k => !DRINK[k].own), MUGS = 30; // own: only comes out of your own brewhouse
const NIL = { n: 'Something in a cask', p: 'mugs of it', v: 4, col: [.5, .3, .1], foam: .3, w: .6, d: '' }; export const drk = d => DRINK[d] || hooks.mine?.(d) || NIL;
export const mugs = k => Math.floor(inn().dr[k]?.n || 0), casks = () => Object.values(inn().dr).reduce((a, q) => a + Math.ceil((q.n || 0) / MUGS), 0);
export const drinkPrice = (k, e = inn().dr[k]) => Math.round(drk(k).v * K() * (1 + setBonus() + .06 * sk('both48') + (e?.o ? .06 * sk('both53') : 0) + (F.goodDay() ? .10 : 0)) * (.5 + .714 * (e?.q ?? .7)) * Math.pow(e?.a || 1, .6) * guildFour('cook'));
// ---------- the cookshop: what Roz puts out for you while you learn (learn.js), and what is there on your first day ----------
const PARTY = { guests5: 5, guests10: 10 };
export const party = d => PARTY[d] || 0, served = () => { const q = inn(); return q.gj ? q.tot.g - q.gj.b : 0; };
export function kit(d) {
  const q = inn(), g = PARTY[d]; if (g) { if (q.gj?.n !== g) q.gj = { n: g, b: q.tot.g }; q.m.vegsoup ??= 1; const l = left('vegsoup'); if (l < g + 4) F.made(store(), 'vegsoup', .74, g + 4 - l); for (const [k, n] of [['ale', 24], ['lemon', 18]]) if (mugs(k) < 8) q.dr[k] = { n, q: .7 }; }
  else for (const x of F.needs(d, F.home(), 4)) if (x.k && x.have < x.n) F.add(F.home(), x.k, x.n - x.have, .75); changed('own');
}
export function begin() { const q = inn(); q.own = S.day; q.at = now(); q.gj = 0; q.m.vegsoup ??= 1; for (const [k, n] of [['ale', MUGS], ['lemon', 15]]) if (mugs(k) < n) q.dr[k] = { n, q: .7 }; if (left('vegsoup') < 4) F.made(store(), 'vegsoup', .7, 4); changed('own'); }
export const moveIn = () => { const was = own(); grown9('inn'); return was; };
export const caskPrice = k => Math.round(DRINK[k].v * K() * MUGS * .3);
export const setBonus = () => { const s = inn().put.glasses; return s ? .06 + .12 * clamp((s.q || .7)) * clamp(Math.log10((itemValue(s) || 1) + 10) / 5, .2, 1) : 0; };
export function buyCask(k) { const q = inn(); if (casks() >= CASKS() || !pay(caskPrice(k))) return false; const e = q.dr[k] ||= { n: 0, q: .7 }; e.q = (e.q * e.n + .7 * MUGS) / (e.n + MUGS); if (e.a) e.a = (e.a * e.n + MUGS) / (e.n + MUGS); e.n += MUGS; changed('own'); return true; }
// a barrel from your own cellar. q: how good, a: what age has done for it
export function addCask(k, q, a = 1) { const d = inn(); if (casks() >= CASKS()) return false; const e = d.dr[k] ||= { n: 0, q, a }, n = e.n + MUGS; e.q = (e.q * e.n + q * MUGS) / n; e.a = ((e.a || 1) * e.n + a * MUGS) / n; e.n = n; e.o = 1; changed('own'); return true; }
export function takeMug(k) { const e = inn().dr[k]; if (!e || e.n < 1) return null; const p = drinkPrice(k, e); e.n--; if (e.n <= 0) delete inn().dr[k]; return { d: k, q: e.q, p }; }
export const drinks = () => Object.keys(inn().dr).filter(k => mugs(k) > 0);

// ---------- when people come ----------
export const OPEN = 11, CLOSE = 23;
export const isOpen = (h = hr()) => h >= OPEN && h < CLOSE, rush = (h = hr()) => h >= 12 && h < 14 ? 'lunch' : h >= 18 && h < 21 ? 'supper' : null;
// parties of guests an hour, when somebody is there to look after them
export const flow = (h = hr()) => { if (!isOpen(h)) return 0; if (pupil()) return inn().gj ? 4.5 : 0; const s = stars(), a = rush(h) ? (h < 15 ? 3.1 : 3.6) : h < 12 || h > 21.5 ? .8 : 1.35; return a * (1 + .17 * s + .1 * lv('tables') + (lv('yard') ? .18 : 0)) * (big() ? 1 : .8) * (event()?.flow || 1) * (1 + .5 * sk('w:guest')); };

// ---------- people who work there ----------
export const JOB = { cook: ['The kitchen', 'Cook', 760], serve: ['The taproom', 'Tapster', 480], hand: ['The washing-up', 'Kitchen hand', 260], rooms: ['The rooms', 'Chambermaid', 320], music: ['The stage', 'Musician', 540] };
export const HANDS = {
  constance: { n: 'Constance Bell', f: 1, j: 'cook', a: 3, z: 1, l: { hs: 'bun', skin: 2, hair: 0x2a1a12, style: 'bun', age: .55, w: 1.16, belly: .3, out: 'dress', c1: 0x5a3a34, c2: 0x4a302c, c3: 0xe6dcc8, apron: 0xd8d0bc, hat: 'scarf', hatC: 0xb8a888 }, b: 'She cooked on a grain ship for nine years, for thirty men, in a kitchen that never stood still.', h: 'I don’t shout, and I don’t burn things. If the food’s late, it’s because somebody told me the wrong table.' },
  jonas: { n: 'Jonas Pryde', j: 'cook', a: 2, z: 3, l: { hs: 'slick', skin: 0, hair: 0xa8763a, style: 'short', beard: 1, age: .35, w: 1.0, out: 'waist', c1: 0x3a4a5a, c2: 0x2c2c30, c3: 0xe8e2d2, apron: 0xe0dac8 }, b: 'He learned in a large house in Caldmere, and left after they had him make the same soup for four years.', h: 'I’m slower than some. But nobody has ever sent a plate of mine back, and I’d like to keep it that way.' },
  tilda: { n: 'Tilda Marsh', f: 1, j: 'serve', a: 3, z: 2, l: { hs: 'braid', skin: 0, hair: 0xb0522a, style: 'long', age: .22, w: .9, out: 'dress', c1: 0x2f5a4a, c2: 0x2a4a3e, c3: 0xe8dcc0, apron: 0x8a7a5a }, b: 'She grew up over a tavern in Low Alder, and could carry four mugs at once when she was twelve.', h: 'I remember what people drink. Faces I forget, I’m sorry to say. But never what they drink.' },
  rafe: { n: 'Rafe Quill', j: 'serve', a: 2, z: 3, l: { hs: 'slick', skin: 3, hair: 0x14100c, style: 'tail', tash: 1, age: .4, w: .96, out: 'waist', c1: 0x5a2a30, c2: 0x26242a, c3: 0xe6e0d0, apron: 0x3a3630 }, b: 'He was a steward on the Caldmere packet until the line was sold.', h: 'You’d be surprised how much quieter a room gets when somebody simply says good evening to everybody in it.' },
  winnie: { n: 'Winnie Oakes', f: 1, j: 'hand', a: 3, z: 2, l: { hs: 'long', skin: 1, hair: 0x5a3a20, style: 'long', age: .2, w: .88, out: 'waist', c1: 0x7a6a3a, c2: 0x3e4a4a, c3: 0xdcd2ba, apron: 0x9a9a8a }, b: 'She has washed bottles at the harbour since she left school, and sings while she does it.', h: 'Hot water, and a lot of it. And please don’t stack the bowls on the plates. That’s all I ask.' },
  lars: { n: 'Lars Penhale', j: 'hand', a: 2, z: 3, l: { hs: 'slick', skin: 0, hair: 0xcac0a8, style: 'bald', beard: 2, age: .85, w: 1.04, belly: .3, out: 'waist', c1: 0x4a4e44, c2: 0x33302c, c3: 0xd8d0bc, apron: 0x6a6456 }, b: 'He was a sailor for forty years. Now he wants to stay somewhere warm.', h: 'I’ve washed a deck every morning since I was fifteen. A plate is nothing. A plate stands still.' },
  harriet: { n: 'Harriet Holloway', f: 1, j: 'rooms', a: 2, z: 3, l: { hs: 'braidbun', skin: 4, hair: 0x120e0a, style: 'bun', age: .5, w: 1.0, out: 'dress', c1: 0x3a4660, c2: 0x323c52, c3: 0xece6d6, apron: 0xe2dcca }, b: 'She kept the linen at the infirmary, until her knees had enough of the stairs there.', h: 'You have one flight of stairs, and I’ve counted them. Fourteen. I can do fourteen.' },
  ned: { n: 'Ned Farrow', j: 'rooms', a: 3, z: 2, l: { hs: 'slick', skin: 1, hair: 0x6a4424, style: 'short', age: .18, w: .9, out: 'waist', c1: 0x6a4a2a, c2: 0x3a3a3e, c3: 0xe0d6be }, b: 'He is the sixth of seven brothers, and has made more beds in his life than most people.', h: 'I can do the corners the way they do them in the army. My brother showed me. He’s in the army.' },
  sorrel: { n: 'Sorrel Vance', f: 1, j: 'music', a: 3, z: 2, l: { hs: 'long', skin: 3, hair: 0x1a100c, style: 'long', age: .28, w: .88, out: 'dress', c1: 0x7a2a2e, c2: 0x5a2024, c3: 0xd8b878, shawl: 0x3a3a52 }, b: 'She plays the fiddle, and has played in every harbour between here and Sarn.', h: 'I play what the room wants to hear. Give me ten minutes to find out what that is.' },
  matteo: { n: 'Matteo Rill', j: 'music', a: 2, z: 3, l: { hs: 'slick', skin: 2, hair: 0x3a2618, style: 'tail', beard: 1, age: .45, w: .95, out: 'coat', c1: 0x3a4a34, c2: 0x2e2c28, c3: 0xe0d4b4, hat: 'brim', hatC: 0x2e2a24 }, b: 'He plays the lute, and knows a hundred and forty songs. Eleven of them are sad.', h: 'I used to play at weddings only. People are very happy at weddings, but they don’t listen.' },
};
export const HK = Object.keys(HANDS), at = j => inn().owe ? null : HK.find(k => inn().people[k]?.on && HANDS[k].j === j) || null, has = j => !!at(j), all = j => inn().owe ? [] : HK.filter(k => inn().people[k]?.on && HANDS[k].j === j);
// a full house needs two people in the taproom, and four rings need two cooks
export const most = j => j === 'serve' && lv('tables') >= 1 || j === 'cook' && lv('hobs') >= 2 ? 2 : 1;
export const lvl = k => { const x = inn().people[k]?.x || 0; let l = 1; while (l < 10 && x >= 30 * l * (l + 1) / 2) l++; return l; };
export const wage = k => Math.round(JOB[HANDS[k].j][2] * (1 + .12 * (lvl(k) - 1)) * K() / 14);
export const need9 = j => j === 'rooms' ? ROOMS() > 0 : j === 'music' ? lv('stage') > 0 : true;
export function hire(k) { const q = inn(), j = HANDS[k].j, W = HK.filter(k => q.people[k]?.on && HANDS[k].j === j); if (W.length >= most(j)) q.people[W[W.length - 1]].on = 0; (q.people[k] ||= { x: 0, d: S.day }).on = 1; changed('own'); }
export const dismiss = k => { Ww.back(inn().people[k]); inn().people[k].on = 0; changed('own'); };
export const grow = (k, n) => { const a = lvl(k), p = inn().people[k]; if (!p) return 0; p.x += n * (1 + sk('w:learn') + .2 * sk('icrew')); return lvl(k) > a ? lvl(k) : 0; };
export const speed = k => .75 + .05 * HANDS[k].a + .045 * lvl(k), skill = k => clamp(.62 + .05 * HANDS[k].z + .022 * lvl(k), 0, .98);
export const lookSpec = k => { const W = HANDS[k]; return Ww.dressed({ h: W.f ? .98 : 1.03, eye: 0x4a5a5a, smile: .2, pitch: W.f ? 1.07 : .87, act: 'idle', neckC: { constance: 0x5c2a2a, jonas: 0x2f4250, tilda: 0x3f5a48, rafe: 0x2a2430, winnie: 0x6a5a34, lars: 0x34485c, harriet: 0x5a3a52, ned: 0x6a3226, sorrel: 0x7a6226, matteo: 0x4a1f28 }[k] ?? 0x3a3a40, ...W.l, ...(W.f ? { f: 1 } : {}), n: W.n, role: JOB[W.j][1] }, S?.inn?.people?.[k]); };

// ---------- special evenings ----------
// want(q): what they ask you to have ready. flow: how many more people. g: which people come
export const EVENT = {
  sailors: { n: 'The crew of a trading ship', d: 'Eighteen people have been at sea for five weeks. They want something hot, a lot of it, and something to drink with it.', flow: 1.7, meals: 12, drink: 24, rep: 14, pay: 1.1, say: 'They sing on the way home. You can hear them as far as the bridge.' },
  wedding: { n: 'A wedding party', d: 'Two families, one long table, and an aunt on each side who says that she could have done it better. They’d like something sweet at the end.', flow: 1.5, meals: 10, sweet: 8, rep: 26, pay: 1.35, st: 1, say: 'The bride dances with her new father-in-law. He stands on her dress twice.' },
  critic: { n: 'Somebody from the Caldmere Courier', d: 'They write about inns, and they never say who they are. You only know that they’re coming tonight. Everybody gets the best you have, just to be safe.', flow: 1.1, critic: 1, rep: 40, pay: 1.1, st: 1 },
  music: { n: 'An evening with music', d: 'People stay longer when somebody plays, and they drink more.', flow: 1.45, drink: 20, rep: 20, pay: 1.2, st: 2, stage: 1, say: 'At eleven nobody wants to go home. You have to put out the lamps one by one.' },
  guild: { n: 'A dinner for one of the guilds', d: 'Fourteen people with chains round their necks, and very exact ideas about the order in which they want to be served.', flow: 1.3, meals: 14, fine: .8, rep: 34, pay: 1.6, st: 3, say: 'The head of the guild makes a speech. It’s short, and everybody is surprised.' },
  rain: { n: 'A night when nobody wants to go out again', d: 'The sky over the harbour is green. Anybody who comes in tonight will stay until the storm is over.', flow: 1.35, meals: 8, drink: 18, rep: 16, pay: 1.15, say: 'By ten o’clock they’re all sitting at one table, and somebody has found a pack of cards.' },
};
export const event = () => { const e = S.inn?.ev; return e && e.d === S.day && e.on ? EVENT[e.k] : null; }, offer = () => { const e = S.inn?.ev; return e && !e.on && e.d > S.day ? e : null; };
export const wants = k => { const E = EVENT[k], L = [], q = inn(), M = onMenu(), sum = t => M.filter(r => DISH[r].t === t).reduce((a, r) => a + left(r), 0); if (E.meals) L.push([`${E.meals} portions of something hot`, sum('meal'), E.meals]); if (E.sweet) L.push([`${E.sweet} portions of something small or sweet`, sum('snack'), E.sweet]); if (E.drink) L.push([`${E.drink} mugs of something to drink`, drinks().reduce((a, d) => a + mugs(d), 0), E.drink]); if (E.fine) { const c = q.c.filter(c => q.m[c.r] !== undefined); L.push(['Food that is excellent', c.length ? Math.round(Math.max(...c.map(c => c.q * F.dfresh(c))) * 100) : 0, Math.round(E.fine * 100)]); } return L; };
function roll(L) { const q = inn(); if (!big() || q.ev && q.ev.d >= S.day || q.evn > S.day || S.day - q.own < 3) return; const K9 = Object.keys(EVENT).filter(k => stars() >= (EVENT[k].st || 0) && (!EVENT[k].stage || lv('stage')) && k !== q.evl); if (!K9.length) return; const k = K9[Math.floor(Math.random() * K9.length)]; q.ev = { k, d: S.day + 1 }; q.evl = k; q.evn = S.day + 4 + Math.floor(Math.random() * 3); L.push(`${EVENT[k].n}, tomorrow evening at ${name()}. The letter is on the board next to the bar.`); }

// ---------- while you are somewhere else ----------
// Works out what happened between the last time and now. The guests you served yourself are not in here: tavernlife.js moves q.at along while you are there
export function catchUp() {
  if (!own()) return null; const q = inn(), t1 = now(), out = { g: 0, t: 0, lost: 0, ran: [], n: {} }; let t = q.at ?? t1; if (t1 - t > 72) t = t1 - 72; if (t1 <= t) { q.at = t1; return out; }
  const w = at('serve'), c = at('cook'), h = at('hand'), m = at('music'), care = w ? clamp(.42 + .055 * lvl(w) + (h ? .1 : 0) + (c ? .08 : 0) + (all('serve').length > 1 ? .14 : 0) + (all('cook').length > 1 ? .05 : 0) + .04 * lv('dishm') + .03 * lv('steamk') + .05 * Math.min(1, hooks.golem?.() || 0), 0, .97) : 0; let frac = 0;
  while (t < t1) {
    const dt = Math.min(.5, t1 - t), h9 = t % 24; t += dt; if (!w || !isOpen(h9)) continue; frac += flow(h9) * dt * care * (m && h9 > 18 ? 1.12 : 1) * 1.7 * (1 + .08 * sk('iaway'));
    while (frac >= 1) {
      frac--; const M = onMenu().filter(r => left(r) > 0), D = drinks(); if (!M.length && !D.length) { out.lost++; continue; } let v = 0, mood = 58 + comfort() * .2 + 14 * (skill(w) - .7);
      if (M.length) { const r = M[Math.floor(Math.random() * M.length)], p = takeOne(r), sg = STEP[q.m[r] ?? 1]; v += priceOf(r) * (.86 + .14 * p.q); mood += (p.q - .6) * 60 + sg[2] * .6; out.n[r] = (out.n[r] || 0) + 1; if (!left(r) && !out.ran.includes(r)) out.ran.push(r); } else mood -= 16;
      if (D.length && (!M.length || Math.random() < .8)) { const d = D[Math.floor(Math.random() * D.length)], p = takeMug(d); if (p) v += p.p; }
      v *= .8; out.g++; out.t += v; repute(clamp((mood - 52) / 60, -.6, .55));
    }
  }
  q.at = t1; if (out.g) { out.t = Math.round(out.t); earn(out.t); book(out.g, out.t); for (const k of [...all('serve'), ...all('cook'), h, m]) if (k) grow(k, out.g * .8); q.away ||= { g: 0, t: 0, ran: [] }; q.away.g += out.g; q.away.t += out.t; q.away.ran = [...new Set([...q.away.ran, ...out.ran])]; } return out;
}
export function book(g, t) { const q = inn(), d = q.day.d === S.day ? q.day : (q.day.d && q.log.push(q.day), q.day = { d: S.day, g: 0, t: 0 }); d.g += g; d.t += Math.round(t); q.tot.g += g; q.tot.t += Math.round(t); while (q.log.length > 14) q.log.shift(); }
// what your cook makes in the morning, out of what is in your larder: up to so many portions of everything on the menu
export function cookDay() {
  const q = inn(), c = at('cook'); if (!c) return []; const aim = 6 + all('cook').reduce((a, k) => a + lvl(k) + 1, 0) * (1 + .5 * lv('hobs')), h = F.home(), L = []; for (const r of onMenu()) { let g = 0; const aim9 = aim * (lv('mixer') && DISH[r].w.includes('oven') ? 1.5 : 1) * (1 + .15 * (hooks.golem?.() || 0)); while (left(r) < aim9 && g++ < 18) { const N = F.needs(r, h, 1, {}), miss = N.filter(n => n.have < n.n); let cost = 0; if (N.some(n => !n.k)) break; if (miss.length) { if (!q.buy) break; for (const n of miss) cost += buyPrice(n.k) * (n.n - n.have); if (!isFinite(cost) || S.money < cost) break; pay(Math.ceil(cost)); for (const n of miss) F.add(h, n.k, Math.ceil(n.n - n.have), .72); } if (!F.can(r, h, 1, {})) break; for (const n of F.needs(r, h, 1, {})) F.take(h, n.k, n.n); F.made(store(), r, clamp(skill(c) - .03 * Math.max(0, DISH[r].l - 1 - lvl(c) / 2), .4, .95), F.portions(r)); L.push(r); } } return [...new Set(L)];
}
export const buyPrice = k => { const p = hooks.price?.(k); return p ? Math.ceil(p * 1.12) : Infinity; };
export const hooks = {};
export function morning(L) {
  if (!own()) return; const q = inn(); catchUp(); if (q.away?.g) { const a = q.away; L.push(`${name()} looked after ${a.g} ${a.g === 1 ? 'guest' : 'guests'} without you and took ${a.t.toLocaleString('en-GB')} crowns.${a.ran.length ? ` ${F.list(a.ran.slice(0, 3).map(r => DISH[r].n)).replace(/^./, c => c.toUpperCase())} ran out.` : ''}`); } q.away = null;
  let w = 0; for (const k of HK) if (q.people[k]?.on) w += wage(k); if (!w) q.owe = 0; else if (S.money >= w) { pay(w); q.owe = 0; L.push(`The people at ${name()} were paid ${w.toLocaleString('en-GB')} crowns.`); } else { q.owe = 1; L.push(`You couldn’t pay the people at ${name()} today. They won’t come in until you can.`); }
  if (q.pap && S.day >= q.pap.d) { const g = q.pap.g; q.pap = null; if (g) { const st = repute(30); L.push(`The Caldmere Courier has written about ${name()}: \u201cGo there. Order whatever they tell you to order. Take your time.\u201d${st ? ` ${name()}: ${STARN[st].charAt(0).toLowerCase() + STARN[st].slice(1)}.` : ''}`); } else L.push(`The Caldmere Courier has written about ${name()}: \u201cA friendly house. The food was warm.\u201d That’s all they wrote.`); }
  // guests for the night
  let r = 0, n = 0; for (let i = 0; i < ROOMS(); i++) { const b = q.bed[i] ||= { ok: 1 }; if (b.ok && Math.random() < clamp(.35 + .1 * stars() + .003 * comfort(), 0, .92)) { r += roomPrice(i); n++; b.ok = 0; } if (!b.ok && has('rooms')) b.ok = 1; } if (n) { r = Math.round(r); earn(r); book(n, r); L.push(`${['', 'One room was', 'Two rooms were', 'Three rooms were', 'All four rooms were'][n]} taken last night. That was ${r.toLocaleString('en-GB')} crowns.${has('rooms') ? '' : ' The beds have to be made again.'}`); repute(n * .8); }
  const D = cookDay(); if (D.length) L.push(`${HANDS[at('cook')].n} has been in the kitchen since five. ${D.length > 1 ? 'There’s fresh food' : `There’s fresh ${DISH[D[0]].n.toLowerCase()}`} at ${name()}.`); roll(L); changed('own');
}
export const roomPrice = i => [26, 40, 62, 110][i] * K() * (1 + .4 * (inn().bed[i]?.q ?? .5) - .2);
export const tick = () => { if (own() && !G?.innLive?.() && now() - (S.inn.at ?? now()) > .5) catchUp(); };
export const regular = who => short(who);
void gain; void DK;
