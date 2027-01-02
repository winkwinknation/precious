// Clothes as things: the cuts, the cloth, how much of it they need, what they are called, what they are worth and how they are judged.
// How they look and hang is in tailor.js, the work with the hands in craft_sew.js, the trade in tailoring.js. Like arms and glass they live next to the jewellery
// patterns in DESIGNS, but hidden from everything that goes through all patterns. CUT is the list of them. it.wear is the design, in the words of tailor.js.
import { clamp, lerp } from './core.js';
import { DESIGNS } from './designs.js'; import { METALS } from './metal.js';
import { ownpat$OWN as OWN, ownpat$LIB as LIB, ownpat$entry as entry, ownpat$lines as lines, ownpat$sizeT as sizeT } from './core.js'; import { sewn, worn } from './needle.js';

// ---------- cloth ----------
// p: what a metre costs, v: what it is worth next to linen, slip: how much it moves under the scissors, stiff: how slowly it lets itself be cut, hot: how long an iron may stand on it, at: how many pieces you have to have made before Florian orders it for you
export const FAB = {
  linen: { n: 'Linen', p: 3, v: 1, slip: .12, stiff: .1, hot: 1.5, at: 0, d: 'Cool and strong, and it creases as soon as you look at it. It likes a hot iron.' },
  cotton: { n: 'Cotton', p: 4, v: 1.1, slip: .15, stiff: .05, hot: 1.25, at: 0, d: 'Light and even. Every pattern looks clear on it.' },
  wool: { n: 'Wool', p: 7, v: 1.3, slip: .05, stiff: .3, hot: 1.0, at: 0, d: 'It keeps people warm, and it does what you want it to do.' },
  felt: { n: 'Felt', p: 6, v: 1.15, slip: 0, stiff: .5, hot: 1.1, at: 0, d: 'Thick and stiff. It never frays, and it forgives everything.' },
  damask: { n: 'Damask', p: 34, v: 2.1, slip: .2, stiff: .35, hot: .8, at: 6, d: 'Heavy, with flowers woven into it that only show when the light falls on them.' },
  silk: { n: 'Silk', p: 40, v: 2.4, slip: 1, stiff: 0, hot: .5, at: 8, d: 'It shines, it falls like water, and it slips away from under the scissors.' },
  velvet: { n: 'Velvet', p: 52, v: 2.7, slip: .35, stiff: .45, hot: .42, at: 14, d: 'Deep and soft. It has a direction, and an iron leaves a mark on it very quickly.' },
  lace: { n: 'Lace', p: 60, v: 2.8, slip: .6, stiff: 0, hot: .6, at: 20, d: 'More holes than thread. You can see what is under it.' },
}, FK = Object.keys(FAB);
// The tones that you can choose from, and what people call them
export const TONE = [[0xf1ece0, 'white'], [0xd9cfb6, 'cream'], [0xb7a27c, 'sand'], [0x8b7753, 'straw'], [0xc79a3a, 'yellow'], [0xb8742a, 'amber'], [0xb4532a, 'orange'], [0x8f2d22, 'red'], [0x641c22, 'dark red'], [0xc26a70, 'rose'], [0xd9a3a0, 'pale pink'], [0x8c3a5c, 'raspberry'], [0x5e3a62, 'purple'], [0x8d7aa6, 'lilac'], [0x3a3560, 'violet'], [0x27365c, 'dark blue'], [0x38639a, 'blue'], [0x86a5bf, 'pale blue'], [0x2f6c73, 'sea green'], [0x24483c, 'dark green'], [0x4f7a42, 'green'], [0x8fa066, 'pale green'], [0x6a6a34, 'olive'], [0x7a5233, 'brown'], [0x47301f, 'dark brown'], [0xa9a49a, 'pale grey'], [0x6c6a68, 'grey'], [0x35343a, 'dark grey'], [0x17161a, 'black']], TONES = TONE.map(t => t[0]);
// Which of them a colour that you have mixed yourself comes closest to, the way the eye sees it: a grey is only a grey if there's hardly any colour in it
const lch = c => { const [r, g, b] = [16, 8, 0].map(h => { const v = (c >> h & 255) / 255; return v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }), l = Math.cbrt(.4122214708 * r + .5363325363 * g + .0514459929 * b), m = Math.cbrt(.2119034982 * r + .6806995451 * g + .1073969566 * b), s = Math.cbrt(.0883024619 * r + .2817188376 * g + .6299787005 * b), A = 1.9779984951 * l - 2.4285922050 * m + .4505937099 * s, B = .0259040371 * l + .7827717662 * m - .8086757660 * s; return [.2104542553 * l + .7936177850 * m - .0040720468 * s, Math.hypot(A, B), Math.atan2(B, A)]; };
// Colours that can only be mixed, and what people would call them
const MIXED = [[0xe78e6d, 'orange'], [0xeccecf, 'pale pink'], [0xd12d6c, 'raspberry'], [0xece090, 'yellow'], [0xead65d, 'yellow'], [0xe5c523, 'yellow'], [0xcbc443, 'yellow'], [0xd5bf9f, 'sand'], [0x976739, 'brown'], [0xe8af65, 'amber'], [0xbf937f, 'sand'], [0xcfc1cb, 'lilac'], [0x7f965c, 'green'], [0xd12221, 'red'], [0xe0606c, 'rose'], [0x386b28, 'green'], [0x9cc0a4, 'pale green'], [0xcfe0cf, 'pale green'], [0x160100, 'black'], [0x906d5f, 'brown'], [0x86696a, 'brown'], [0x9a9c30, 'olive'], [0xb1b22f, 'olive'], [0xb17d69, 'rose'], [0xa28916, 'yellow'], [0x617f92, 'blue'], [0xb7ced4, 'pale blue'], [0xe9c275, 'yellow']].map(([c, n]) => [c, TONE.findIndex(t => t[1] === n)]);
let LCH = null; const near = (c, buy) => { const k = TONES.indexOf(c); if (k >= 0) return k; LCH ||= [...TONES, ...MIXED.map(q => q[0])].map(lch); const [L, C, h] = lch(c), grey = C < .024; let b = 0, d = 1e9; LCH.forEach(([l, q, a], i) => { if (buy && i >= TONES.length) return; if (q < .024 !== grey) return; const H = 2 * Math.sqrt(C * q) * Math.sin((h - a) / 2), e = (.6 * (L - l)) ** 2 + (grey ? 0 : (.55 * (C - q)) ** 2 + (1.4 * H) ** 2); if (e < d) { d = e; b = i; } }); return b < TONES.length ? b : MIXED[b - TONES.length][1]; };
export const toneOf = c => TONE[near(c)][1], nearTone = c => TONE[near(c, 1)][0];
// The patterns: what comes before the tone, what comes at the end, and whether its lines ought to meet at the seams (1 along the cloth, 2 across it, 3 both). T: how large it is, in metres
export const PAT = [['', '', 0, 0, 'Plain'], ['striped', '', 1, .030, 'Stripes'], ['pinstriped', '', 1, .022, 'Pinstripes'], ['striped', '', 2, .030, 'Stripes across'], ['checked', '', 3, .020, 'Checks'], ['tartan', '', 3, .085, 'Tartan'], ['dotted', '', 0, .026, 'Dots'], ['herringbone', '', 0, .030, 'Herringbone'], ['houndstooth', '', 0, .034, 'Houndstooth'], ['', 'with small flowers', 0, .050, 'Small flowers'], ['', 'with roses', 0, .130, 'Roses'], ['', 'with diamonds', 3, .070, 'Diamonds'], ['', 'with vines', 0, .110, 'Vines'], ['', 'with stars', 0, .055, 'Stars'], ['', 'with scales', 0, .045, 'Scales'], ['', 'with leaves', 0, .070, 'Leaves'], ['', 'with zigzags', 2, .040, 'Zigzags']];
// The same five things for a pattern that you have made yourself (ownpat.js). One with a name doesn't need its colour to be told apart
const own9 = id => { const e = entry(id); if (!e) return ['patterned', '', 0, .1, '']; const L = lines(e), T = sizeT(e); return [e.k === 'w' ? ['', 'striped', 'striped', 'checked'][L] : 'printed', e.n ? `“${e.n}”` : '', L, T[L === 2 ? 1 : 0], e.n || '']; };
export const patOf = m => !m.p ? PAT[0] : m.p === OWN ? own9(m.d) : PAT[m.p] || PAT[0], tone9 = m => m.p === OWN && patOf(m)[4] ? '' : toneOf(m.c);
// Cloth that nobody sells: you have woven, printed or dyed it yourself
export const homemade = m => m.p === OWN || !m.p && !!LIB.dyed(m.c);
export const sizeOf = m => m.p === OWN ? patOf(m)[3] : m.p ? PAT[m.p][3] * 2 ** (((m.s ?? 3) - 3) * .5) : 0;
export const matName = m => { const P = patOf(m); return [P[0], tone9(m), FAB[m.f].n.toLowerCase(), P[1]].filter(Boolean).join(' '); };
export const matKey = m => [m.f, m.c, m.p || 0, m.p ? m.d ?? 0xf0e8d8 : 0, m.p ? m.s ?? 3 : 0].join('|'), ofKey = k => { const [f, c, p, d, s] = k.split('|'); return { f, c: +c, ...(+p ? { p: +p, d: +d, s: +s } : {}) }; };
// Of your own cloth it is what the thread, the ink or the dye for a metre costs
export const metreCost = m => { const p = FAB[m.f].p, e = m.p === OWN ? entry(m.d) : null; return Math.round((m.p === OWN ? e?.k === 'w' ? p * .6 : p * 1.05 + .5 : homemade(m) ? p * 1.03 + .4 : p * (m.p ? 1.2 : 1)) * 10) / 10; };

// ---------- the cuts ----------
// base and rank: as for every other trade. ty: which garment of tailor.js. g: what it looks like before anybody has changed it. fit: the places where it has to sit. arts: the paper pieces (craft_sew.js)
const W = (f, c, p = 0, d, s) => ({ f, c, ...(p ? { p, d: d ?? 0xf0e8d8, s: s ?? 3 } : {}) });
export const CUT = {
  clapron: { ty: 'apron', name: 'Apron', kind: 'Shirt', base: 20, rank: 0, blurb: 'Four straight pieces and two ribbons. Everybody in town needs one, and everybody wears it out.', fit: ['waist', 'hem'], g: { t: 'apron', m: W('linen', 0xd9cfb6), l: .55, p: 1, bib: 1 } },
  clshirt: { ty: 'shirt', name: 'Shirt', kind: 'Shirt', base: 40, rank: 0, blurb: 'A front, a back and two sleeves. It looks easy until you put in the sleeves.', fit: ['chest', 'sleeve', 'hem'], g: { t: 'shirt', m: W('linen', 0xf1ece0), n: 'shoulder', nd: .5, c: 'turn', s: 'loose', sw: .6, sl: 1.97, w: .4, cf: 1, b: 'buttons', bc: 0xd8ccb0, out: 0, l: .4 } },
  clskirt: { ty: 'skirt', name: 'Skirt', kind: 'Skirt', base: 35, rank: 1, blurb: 'Three panels and a waistband. What it does when somebody walks depends on how much cloth you give it.', fit: ['waist', 'hem'], g: { t: 'skirt', m: W('wool', 0x27365c), l: .8, f: .5, g: .5, h: 0, hm: 'none', sa: 'none' } },
  cltrousers: { ty: 'trousers', name: 'Trousers', kind: 'Skirt', base: 44, rank: 1, blurb: 'Two legs that meet in the middle. The seam in between is the one that people notice, so sew it twice.', fit: ['waist', 'hem'], g: { t: 'trousers', m: W('wool', 0x47301f), l: 1, f: .35, h: 0, b: 'buttons', bc: 0xb08a44, cr: 0 } },
  clvest: { ty: 'vest', name: 'Waistcoat', kind: 'Coat', base: 59, rank: 1, blurb: 'Small, and everybody looks straight at it. It has to sit close without pulling at the buttons.', fit: ['chest', 'waist'], g: { t: 'vest', m: W('wool', 0x641c22), m3: W('wool', 0x47301f), n: 'v', nd: .6, w: .8, l: .3, b: 'buttons', bc: 0xb08a44, c: 'none', p: 1, pt: 1 } },
  cldress: { ty: 'dress', name: 'Dress', kind: 'Dress', base: 68, rank: 2, blurb: 'Everything that you know, in one piece: a close bodice, a skirt that swings, and sleeves.', fit: ['chest', 'waist', 'hem'], g: { t: 'dress', m: W('cotton', 0x38639a), n: 'round', nd: .5, c: 'none', s: 'puff', sw: .6, sl: 1.1, w: .85, l: .8, f: .5, g: .5, h: 0, b: 'none', hm: 'none', sa: 'sash', cf: 1 } },
  cljacket: { ty: 'jacket', name: 'Jacket', kind: 'Coat', base: 109, rank: 3, blurb: 'The cloth is thicker, the lapels have to roll by themselves, and there is a lining that nobody will ever thank you for.', fit: ['chest', 'waist', 'sleeve'], g: { t: 'jacket', m: W('wool', 0x24483c), c: 'lapel', w: .6, l: .5, op: .3, nd: .5, s: 'straight', sw: .6, sl: 1.93, b: 'buttons', bc: 0xb08a44, p: 1, cw: .5 } },
  clcloak: { ty: 'cloak', name: 'Cloak', kind: 'Coat', base: 124, rank: 3, blurb: 'Two quarters of a great circle. Hardly any seams, and a great deal of cloth.', fit: ['shoulder', 'hem'], g: { t: 'cloak', m: W('wool', 0x3a3560), m3: W('velvet', 0x17161a), l: .8, f: .5, c: 'stand', bc: 0xb08a44 } },
  clcoat: { ty: 'coat', name: 'Coat', kind: 'Coat', base: 188, rank: 4, blurb: 'A winter’s worth of work. Somebody is going to wear it for twenty years, so they will find every mistake.', fit: ['chest', 'waist', 'sleeve', 'hem'], g: { t: 'coat', m: W('wool', 0x35343a), c: 'lapel', w: .6, l: .5, f: .4, op: .2, nd: .5, s: 'straight', sw: .6, sl: 1.93, b: 'double', bc: 0xb08a44, p: 1, cw: .5 } },
};
export const CK = Object.keys(CUT), CLKINDS = ['Shirt', 'Skirt', 'Dress', 'Coat'], CLKINDN = { Shirt: 'Shirts and aprons', Skirt: 'Skirts and trousers', Dress: 'Dresses', Coat: 'Coats, jackets and cloaks' }, isCloth = d => Object.hasOwn(CUT, d), cutOf = g => CK.find(k => CUT[k].ty === g.t);
export const plain = d => structuredClone(CUT[d].g);

// ---------- what can be chosen for each of them ----------
export const has = {
  neck: ['shirt', 'vest', 'dress'], collar: ['shirt', 'vest', 'dress', 'jacket', 'coat', 'cloak'], sleeve: ['shirt', 'dress', 'jacket', 'coat'], waist: ['shirt', 'vest', 'dress', 'jacket', 'coat'], flare: ['trousers', 'skirt', 'dress', 'coat', 'cloak'], gather: ['skirt', 'dress'], high: ['trousers', 'skirt', 'dress'], close: ['shirt', 'vest', 'dress', 'jacket', 'coat', 'trousers'], pocket: ['apron', 'vest', 'jacket', 'coat'], hem: ['skirt', 'dress', 'coat'], belt: ['skirt', 'dress', 'vest', 'coat', 'jacket'], lining: ['jacket', 'coat', 'cloak'], second: ['dress', 'shirt', 'jacket', 'coat'], trim: ['shirt', 'skirt', 'dress', 'vest', 'jacket', 'coat', 'cloak'],
};
export const can = (g, what) => has[what].includes(g.t);
// What goes over what. Nobody wears two skirts, and a dress takes the place of skirt and waistcoat
export const SLOT = { shirt: 'a', trousers: 'b', skirt: 'b', dress: 'c', vest: 'd', apron: 'e', jacket: 'f', coat: 'f', cloak: 'g' }, CLASH = { c: ['b', 'd'], b: ['c'], d: ['c'] }, layers = (L, g) => [...L.filter(x => SLOT[x.t] !== SLOT[g.t] && !(CLASH[SLOT[g.t]] || []).includes(SLOT[x.t])), g];

// ---------- how much cloth ----------
const FULL = { none: 0, cap: .1, close: .28, straight: .34, loose: .42, bell: .62, puff: .55, bishop: .6, mutton: .58 };
const arm = g => can(g, 'sleeve') && g.s !== 'none' ? (.10 + .30 * (g.sl ?? 1.95) / 1.95) * (1 + 1.1 * (FULL[g.s || 'straight'] || .34) * (.5 + (g.sw ?? .6))) * 1.5 : 0;
export function need(g) {
  const L = [], add = (m, n) => { if (!m || n < .04) return; const k = matKey(m), q = L.find(e => e.k === k); if (q) q.n += n; else L.push({ k, m, n }); }, m = g.m, m2 = g.m2 || m, m3 = g.m3 || m, l = g.l ?? .5, sl = arm(g), sm = g.t === 'shirt' ? m2 : g.sm ? m2 : m;
  if (g.t === 'apron') { add(m, .55 + .8 * l + (g.bib !== 0 ? .2 : 0) + (g.p ? .1 : 0)); }
  if (g.t === 'shirt') { add(m, 1.25 + (g.out ? .5 * l : 0)); add(sm, sl); }
  if (g.t === 'trousers') add(m, (.5 + 1.1 * l) * (1 + .35 * (g.f ?? .3)));
  if (g.t === 'skirt') add(m, (.6 + 1.1 * l) * (1 + .9 * (g.f ?? .5) + .9 * (g.g ?? .5)));
  if (g.t === 'dress') { add(m, .85); add(m2, (.6 + 1.1 * l) * (1 + .9 * (g.f ?? .5) + .9 * (g.g ?? .5))); add(sm, sl); }
  if (g.t === 'vest') add(m, .8 + .2 * l);
  if (g.t === 'jacket') { add(m, 1.2 + .35 * l); add(g.sm ? m2 : m, sl * 1.15); }
  if (g.t === 'coat') { add(m, 1.5 + 1.1 * l * (1 + .5 * (g.f ?? .4))); add(g.sm ? m2 : m, sl * 1.15); }
  if (g.t === 'cloak') add(m, 1.2 + 2.2 * l * (.7 + .6 * (g.f ?? .5)));
  if (g.m4) add(g.m4, { jacket: 1.2, coat: 2.1, cloak: 2.4 }[g.t] || 0); if (can(g, 'collar') && g.c && g.c !== 'none') add(m3, { ruff: .7, frill: .45, sailor: .35, hood: .6 }[g.c] || .2); if (g.cf) add(m3, .1 * g.cf); if (g.fr) add(m3, .3); if (g.hm && g.hm !== 'none') add(m3, { band: .25, rows: .35, frill: .7, frills: 1.9 }[g.hm] || 0); if (g.sa && g.sa !== 'none') add(g.sam || m3, g.sa === 'belt' ? .15 : .35); if (g.p && g.t !== 'apron') add(m3, .08 * g.p);
  for (const q of L) q.n = Math.max(.1, Math.round(q.n * 10) / 10); return L.sort((a, b) => b.n - a.n);
}
// Buttons of real metal. g.bm: which one. A cloak has one large clasp instead
const NB = { buttons: 6, small: 14, double: 10 }; export const buttons = g => g.t === 'cloak' ? 1 : can(g, 'close') && NB[g.b] || 0, btnG = g => { const n = g.bm && METALS[g.bm] ? buttons(g) : 0; return !n ? 0 : g.t === 'cloak' ? 26 : Math.round(n * (g.b === 'small' ? 1.5 : 3.2) + (g.cf ? 6 : 0)); }, btnCost = g => { const n = btnG(g); return n ? n * METALS[g.bm].price : 0; };
export const btnV = g => btnG(g) ? 1 + .9 * (1 - Math.exp(-.16 * Math.sqrt(METALS[g.bm].price / 4.2))) : 1, metalHex = k => METALS[k].c.reduce((a, v) => a * 256 + Math.round(255 * Math.pow(Math.min(1, v), 1 / 2.2)), 0);
export const metres = g => need(g).reduce((a, q) => a + q.n, 0), threadCost = g => { const s = sewn(g); return s.a * .05 + s.au * 1.2 + s.ag * .3; }, clothCost = g => need(g).reduce((a, q) => a + q.n * metreCost(q.m), 0) + threadCost(g) + btnCost(g);
// What there is to do on it beyond the plainest way of making it
export function fancy(g) {
  let k = 1; if (can(g, 'sleeve')) k += { none: -.10, cap: .0, close: .05, straight: 0, loose: .02, bell: .07, puff: .10, bishop: .12, mutton: .16 }[g.s || 'straight'] || 0; if (can(g, 'collar')) k += { stand: .03, turn: .05, flat: .06, sailor: .10, ruff: .24, frill: .13, bow: .10, lapel: .08, shawl: .08, hood: .10 }[g.c] || 0;
  k += ({ band: .05, rows: .10, frill: .12, frills: .30 }[g.hm] || 0) + ({ buttons: .03, small: .08, double: .06, laces: .06 }[g.b] || 0) + ({ belt: .04, sash: .05, bow: .07 }[g.sa] || 0) + .03 * (g.p || 0) + .03 * (g.cf || 0) + (g.fr ? .08 : 0) + (g.ne ? .04 : 0) + (g.m4 ? .12 : 0) + (g.pl ? .10 : 0) + (can(g, 'gather') ? .10 * (g.g ?? .5) + .08 * ((g.l ?? .8) - .5) : 0) + (can(g, 'flare') ? .05 * (g.f ?? .5) : 0); k += .05 * (new Set([g.m, g.m2, g.m3, g.m4, g.sam].filter(Boolean).map(matKey)).size - 1) + (g.m.p ? .05 : 0); return Math.max(.8, k);
}
// How much the cloth itself lifts what people pay for the work
export const noble = g => { const L = need(g); let a = 0, b = 0; for (const q of L) { a += q.n * FAB[q.m.f].v; b += q.n; } return a / Math.max(.1, b); };
// Nobody else has cloth like that, and the better it is made, the more that counts. qOf(key): how well it was made
export const rare = (g, qOf, yOf) => { let a = 0, b = 0; for (const q of need(g)) { a += q.n * (homemade(q.m) ? 1.25 + .35 * clamp(qOf(q.k) ?? .7) + (yOf?.(q.k) || 0) : 1); b += q.n; } return Math.round(a / Math.max(.1, b) * 1000) / 1000; };
// What embroidery adds to the work: the more of it there is the better, but the second flower never counts as much as the first. q: how well it was done. it.oe keeps it
// What embroidery adds to the work in a piece. lv: the better the hoop, the finer the thread, and the more a large piece of it is worth
export const stitchV = (g, q, lv = 1) => { const s = sewn(g); if (!s.a) return 1; const top = [.45, .45, 1, 1.6][lv] || 1.6, x = .055 * s.a ** .45 * (1 + (.6 * s.au + .3 * s.ag) / s.a); return Math.round((1 + top * (1 - Math.exp(-x / top)) * (.4 + .75 * clamp(q ?? .7))) * 1000) / 1000; };
export const workOf = it => { const g = it.wear || CUT[it.design].g; return CUT[it.design].base * fancy(g) * noble(g) * (it.ow || 1) * (it.oe || 1) * btnV(g); };

// ---------- names ----------
const GN = { apron: 'apron', shirt: 'shirt', trousers: 'trousers', skirt: 'skirt', dress: 'dress', vest: 'waistcoat', jacket: 'jacket', coat: 'coat', cloak: 'cloak' };
export const baseName = g => { const m = g.m, P = patOf(m), big = s => s[0].toUpperCase() + s.slice(1); return big([worn(g).length ? 'embroidered' : '', P[0], tone9(m), FAB[m.f].n.toLowerCase(), GN[g.t], P[1]].filter(Boolean).join(' ')); };
export const clothName = it => it.wear ? it.wear.nm || baseName(it.wear) : CUT[it.design].name;
export const madeOf = g => [...need(g).map(q => matName(q.m)).slice(0, 3), ...(btnG(g) ? [`${g.t === 'cloak' ? 'a clasp' : 'buttons'} of ${METALS[g.bm].name.toLowerCase()}`] : [])].join(', ');

// ---------- how it is judged ----------
// sc: cut, seam, press, fit, trim, and meet if the cloth has lines that ought to meet. Never what it looks like: the game judges the work and not the taste
const JW = { ccut: .20, cseam: .32, cpress: .13, cfit: .23, cfin: .12, cmeet: .12, cstitch: .22 }, JK = { ccut: 'cut', cseam: 'seam', cpress: 'press', cfit: 'fit', cfin: 'trim', cmeet: 'meet', cstitch: 'stitch' };
export function judgeCloth(it) { const s = it.sc || {}, out = {}; let a = 0, w = 0; for (const k in JW) { const v = s[JK[k]]; if ((k === 'cmeet' || k === 'cstitch') && typeof v !== 'number') continue; out[k] = typeof v === 'number' ? clamp(v) : it.q ?? .7; a += out[k] * JW[k]; w += JW[k]; } out.q = clamp(a / w); return out; }
export const CATTR = { ccut: 'Cut', cseam: 'Seams', cpress: 'Pressing', cfit: 'Fit', cfin: 'Finish', cmeet: 'Pattern', cstitch: 'Embroidery' }, CWHY = { ccut: 'How closely the scissors followed the chalk', cseam: 'How straight the seams are, and how even the stitches', cpress: 'Whether it is smooth, and whether the iron stood still somewhere', cfit: 'Whether it sits where it should', cfin: 'The buttons, the hem and the label', cmeet: 'Whether the lines of the pattern meet at the seams', cstitch: 'How closely and evenly the threads lie, and whether they stay inside the drawing' };
export const CPRAISE = { ccut: ['It’s cut so cleanly.', 'The edge is a little wavy here.'], cseam: ['Look at those stitches, every one the same!', 'This seam isn’t quite straight.'], cpress: ['There isn’t a crease in it.', 'Somebody should go over this with an iron again.'], cfit: ['It fits as if it had been made for me.', 'It pulls a little under the arms.'], cfin: ['I like the buttons. They’re exactly in line.', 'One of the buttons sits lower than the others.'], cmeet: ['The stripes go right round without a break!', 'The pattern doesn’t quite meet at the side.'], cstitch: ['Did you really do all of that with a needle?', 'You can still see the cloth between some of the threads.'] };
export const lined = g => need(g).filter(q => q.m === g.m || q.n > .5).some(q => patOf(q.m)[2]); // is there a pattern in it whose lines should meet?

// ---------- among the other patterns ----------
export const MESH = { make: () => null }; // clothmesh.js puts the picture of a garment in here
export const CLAY = { cu: 1 }; // everything in the game has a metal. Clothes don't, and nothing asks for it
for (const d of CK) {
  const D = CUT[d]; Object.assign(D, { id: d, cloth: 1, apart: 1, axis: 'p', R: 3, t: .3, ts: .62, mass: 1, cam: 13, blank: 'clock', plain: 1, cost: 0, tone: al => al, steps: [], build: () => ({ parts: [], slots: [], joints: [] }), extra: (g, al, it) => { const m = MESH.make(it); if (m) g.add(m); } });
  if (Object.hasOwn(DESIGNS, d)) console.error('Two patterns share the name', d); Object.defineProperty(DESIGNS, d, { value: D, enumerable: false, configurable: true });
}
void lerp;
