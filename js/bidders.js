// The people in the saleroom at Gaunt & Daughters: who they are, what they are looking for this time, how much money they have with them, and what they remember.
// auction.js runs the sale itself, game.js has the door. No pictures in here.
// S.slr = { d: the day of the sale all of this is about, w: { id: want }, pub: [ids whose wish is on the board], kn: { id: 1 you know what they want, 2 and what they have with them }, used: talks so far,
//           mn: { id: 1 } they have heard about your lots, dn: { id: tag } you have talked a lot down to them, dem: [what has been sold lately, and when], sus: how much people suspect you, 0 to 100, ban: no bids on your own lots before this day,
//           st: { id: how often you have talked }, fam: how many of the famous stones have been up, fd: when the last one was, up: 1 the reading of faces has been explained }
import { S, GEMS, METALS, DESIGNS, CUTS, ORDER, changed, itemValue, gemValue } from './state.js';
import { RNG, clamp } from './core.js'; import { WOOD, WK, woodN } from './timber.js';
import { sk } from './skills.js';
import { SALE, nextSale, grandDay } from './hours.js';

// k: figure in the crowd, likes: kinds of lots, w: how far they go, b: how readily they jump in, pu: how much money they bring, riv: who they can't stand
// kinds, gems, metals: what they ask for. tell: what they do shortly before they give up
export const WHO = [
  { id: 'harrow', n: 'Lord Harrowgate', k: 6, likes: ['piece', 'box'], w: 1.12, b: .8, pu: 2.4, riv: 'ferrante', kinds: ['Crown', 'Tiara', 'Brooch', 'Tableware', 'Regalia', 'Furniture', 'Goblet', 'Mirror'], metals: ['au', 'pt'], woods: 1, tell: 'Lord Harrowgate turns the ring on his finger round and round.', he: ['he', 'him', 'his'],
    role: 'Three houses, and none of them warm', bio: ['He collects for the long gallery at Harrowgate, where forty portraits are hanging and nobody ever goes. He wants the glass cases underneath them full before he dies.', 'His father sold the family silver to pay for a horse. Lord Harrowgate has bought back eleven of the twelve spoons, and he looks for the last one in every sale.', 'He and Madam Ferrante were engaged once, for a whole summer. He never says what happened. When she puts her hand up, he puts his up as well.'] },
  { id: 'ferrante', n: 'Madam Ferrante', k: 7, likes: ['piece', 'stone'], w: 1.1, b: 1, pu: 2.2, riv: 'harrow', kinds: ['Necklace', 'Earrings', 'Ring', 'Tiara', 'Instrument', 'Bead', 'Mirror', 'Ornament'], gems: 1, tell: 'Madam Ferrante has stopped fanning herself.', he: ['she', 'her', 'her'],
    role: 'Owns the theatre, and half of Guild Row', bio: ['She buys what can be seen from the last row of a theatre. If it doesn’t sparkle by candlelight, she isn’t interested.', 'She began as a dresser and sewed glass beads on other people’s costumes for nine years. The first real stone she ever bought was a garnet, and she still has it with her at every sale.', 'She did give Lord Harrowgate his ring back, but not because she didn’t like him. He wanted her to give up the theatre.'] },
  { id: 'vance', n: 'Dario Vance, dealer', s: 'Dario Vance', k: 2, likes: ['rough', 'stone'], w: .98, b: 1.3, pu: 3.4, riv: 'crane', kinds: ['Ring', 'Bracelet'], gems: 1, tell: 'Dario Vance looks at his watch.', bluff: .4, he: ['he', 'him', 'his'],
    role: 'Buys today, sells tomorrow', bio: ['He sells on whatever he buys, usually within the week. So he never pays more than a thing is worth, but he doesn’t mind buying the same thing five times.', 'He looks at his watch when a lot gets too expensive for him. He also does it when it doesn’t, because he has noticed that people watch him.', 'When he was young he sold a glass ruby to a widow. He bought it back ten years later for the price of a real one, and he says it was the best bargain of his life.'] },
  { id: 'sands', n: 'the Widow Sands', s: 'Widow Sands', k: 1, likes: ['piece', 'book'], w: .95, b: .8, pu: 1.5, riv: 'calloway', kinds: ['Keepsake', 'Brooch', 'Hair', 'Box', 'Carving', 'Figurine', 'Bottle'], metals: ['ag'], woods: 1, tell: 'The Widow Sands opens her purse under the chair and counts.', he: ['she', 'her', 'her'],
    role: 'Always sits by the door', bio: ['She likes small things that somebody has carried around for a long time. She’d rather have a worn locket than a new necklace.', 'Her husband sold her jewellery piece by piece while he was ill, and told her that he had put it in the bank. She found the auction receipts after the funeral.', 'She has five of her nine pieces back. She doesn’t want anybody to know it, because then the prices would go up.'] },
  { id: 'pettibone', n: 'Old Pettibone', k: 4, likes: ['bar', 'box'], w: 1.02, b: .6, pu: 1.7, riv: 'crane', kinds: ['Tableware', 'Bracelet', 'Keepsake', 'Lens', 'Cup'], metals: 1, tell: 'Old Pettibone takes off his glasses and cleans them.', he: ['he', 'him', 'his'],
    role: 'Used to run the bell foundry', bio: ['He weighs everything in his hand and knows what it is before anybody tells him. A bar with a good colour makes him happy for a whole week.', 'He cast the bell of St Orrin’s when he was thirty. There’s an air bubble in it, and he’s the only one who can hear it.', 'He’s buying metal for one more bell. He hasn’t told his daughters, because he’s eighty-one.'] },
  { id: 'calloway', n: 'Ines Calloway', k: 3, likes: ['book', 'stone'], w: 1, b: 1.1, pu: 1.6, riv: 'sands', kinds: ['Hair', 'Ring', 'Keepsake', 'Lens', 'Bottle'], gems: 1, tell: 'Ines Calloway writes a number in her notebook and crosses it out.', he: ['she', 'her', 'her'],
    role: 'Writes for the Caldmere Courier', bio: ['She writes about the sales for the newspaper, and she’s supposed to only watch. She can’t help herself with coloured stones.', 'She keeps the stones on her window sill, in the order of the rainbow. Two colours are still missing, and she says that she’ll stop then.', 'She once wrote that a goldsmith bid on his own lots all evening. The man had to leave the city. She still isn’t sure that she did the right thing.'] },
  { id: 'envoy', n: 'the envoy from Sarn', s: 'The envoy from Sarn', k: 5, likes: ['stone', 'rough', 'piece'], w: 1.16, b: .9, pu: 2.8, riv: 'harrow', kinds: ['Necklace', 'Tiara', 'Bracelet', 'Regalia', 'Instrument'], gems: 1, metals: ['pt', 'ms', 'eg'], woods: 1, tell: 'The envoy says something quietly to the secretary behind her.', he: ['she', 'her', 'her'],
    role: 'Bids for somebody who is never named', bio: ['She bids for the court of Sarn. She gets a letter before every sale, and it says what to buy and how much she may pay.', 'The one she bids for has never seen Caldmere, but wants to know everything about it: what people wear, what they eat, how the harbour smells.', 'It’s a girl of eleven, she tells you, and one day she will rule a third of the southern coast. She likes things that come with a story.'] },
  { id: 'crane', n: 'Tobias Crane', k: 0, likes: ['bar', 'rough'], w: .96, b: 1.1, pu: 1.7, riv: 'pettibone', kinds: ['Ring', 'Earrings', 'Brooch'], metals: 1, gems: 1, tell: 'Tobias Crane rubs the back of his neck.', he: ['he', 'him', 'his'],
    role: 'A goldsmith, like you', bio: ['He has a small workshop behind the tannery. He comes for metal and rough stones, and now and then he buys somebody else’s work to see how it’s done.', 'He has taken apart three pieces of yours. He tells you this quite openly, and asks how you got the solder to run like that.', 'The Guild has turned him down twice. If he ever gets a masterpiece finished, he wants you to be the first to see it.'] },
];
export const by = id => WHO.find(w => w.id === id), cap = t => t.charAt(0).toUpperCase() + t.slice(1), short = w => w.s || cap(w.n);

// ---------- what they are looking for ----------
const KW = { Ring: 'a ring', Necklace: 'a necklace', Earrings: 'a pair of earrings', Brooch: 'a brooch', Bracelet: 'a bracelet', Tiara: 'a tiara', Crown: 'a crown', Hair: 'something for the hair', Keepsake: 'a keepsake', Tableware: 'something for the table', Regalia: 'something grand, for a procession', Furniture: 'a good piece of furniture', Instrument: 'an instrument', Box: 'a wooden box', Carving: 'a carving', Bottle: 'a glass bottle', Cup: 'a drinking glass', Goblet: 'a goblet', Ornament: 'something blown out of glass', Lens: 'a good lens', Mirror: 'a mirror', Figurine: 'an animal made of glass', Bead: 'glass beads' };
const timber = () => S.own?.wood ? WK.filter(k => WOOD[k].reg >= 2 && !WOOD[k].of && WOOD[k].reg <= (S.fo?.reg ?? -1)) : []; // the woods that you can get
const gems = () => Object.keys(GEMS).filter(k => k !== 'heart' && (GEMS[k].tier <= Math.min(S.permit + 1, 6) || S.stones.some(s => s.gem === k) || S.rough.some(s => s.gem === k)));
export const wantText = w => !w ? '' : w.t === 'kind' ? KW[w.v] || 'something special' : w.t === 'gem' ? `anything with ${GEMS[w.v].name.toLowerCase()}` : `anything made of ${w.t === 'wood' ? woodN(w.v).toLowerCase() : METALS[w.v].name.toLowerCase()}`;
let pin = 0; export const hold = d => { pin = d; }; // while a sale is running, the calendar already shows the next one
export function room() {
  const d = pin || nextSale(), q = S.slr ||= { dem: [], sus: 0, st: {}, fam: 0 }; if (q.d === d) return q;
  if (q.d !== undefined) q.sus = Math.max(0, (q.sus || 0) - 25 * Math.max(1, Math.round((d - q.d) / SALE))); const r = RNG(d * 911 + 5), one = L => L[Math.floor(r() * L.length)], G = gems(), M = ['au', 'ag', 'cu', 'pt', 'ms', 'eg', 'dk'].slice(0, Math.max(2, Math.min(7, 3 + S.permit - 1))), K = [...new Set([...S.designs, ...(S.own?.wood ? S.joins || [] : []), ...Object.keys(S.book || {}).filter(k => /^gl/.test(k) && S.book[k] > .5)].map(k => DESIGNS[k]?.kind).filter(Boolean))], T = timber();
  q.d = d; q.w = {}; q.kn = {}; q.mn = {}; q.dn = {}; q.used = 0; q.dem = (q.dem || []).filter(e => d - e.d < SALE * 4);
  for (const w of WHO) { if (r() > .8) continue; const P = [], ks = w.kinds.filter(k => K.includes(k)); if (ks.length) P.push(() => ({ t: 'kind', v: one(ks) }), () => ({ t: 'kind', v: one(ks) })); if (w.gems && G.length) P.push(() => ({ t: 'gem', v: one(G) })); const ms = w.metals === 1 ? M : (w.metals || []).filter(m => M.includes(m)); if (ms.length) P.push(() => ({ t: 'metal', v: one(ms) })); if (w.woods && T.length) P.push(() => ({ t: 'wood', v: one(T.slice(-7)) })); if (P.length) q.w[w.id] = one(P)(); }
  const L = Object.keys(q.w).map(id => [r(), id]).sort((a, b) => a[0] - b[0]).map(e => e[1]); q.pub = L.slice(0, 2); for (const id of q.pub) q.kn[id] = 1; changed('own'); return q;
}
export const talks = () => 2 + 2 * sk('gtalk') + (sk('w:gtalk') || 0), left = () => Math.max(0, talks() - (room().used || 0));

// ---------- what a lot is, and how much it is like another ----------
const most = c => Object.entries(c || {}).sort((a, b) => b[1] - a[1])[0]?.[0] || '';
export const tag = l => { const x = l.x; return l.kind === 'piece' ? { k: 'piece', e: x.design, t: DESIGNS[x.design]?.kind || x.design, g: x.gems?.[0]?.gem || '', m: x.wd || most(x.comp) } : l.kind === 'stone' ? { k: 'stone', g: x.gem, c: x.cut, z: x.ct } : l.kind === 'rough' ? { k: 'rough', g: x.gem } : l.kind === 'bar' ? { k: 'bar', m: most(x.comp) } : { k: l.kind }; };
export function kin(a, b) {
  if (a.k !== b.k) return 0; if (a.k === 'piece') { const f = a.e === b.e ? .5 : a.t === b.t ? .22 : 0; return f ? f + (a.g === b.g ? .3 : 0) * (f > .4 ? 1 : .6) + (a.m === b.m ? .2 : 0) * (f > .4 ? 1 : .5) : 0; }
  if (a.k === 'stone') return a.g !== b.g ? 0 : .45 + (a.c === b.c ? .35 : 0) + (Math.abs(a.z / b.z - 1) < .3 ? .2 : 0); return a.k === 'rough' ? a.g === b.g ? .6 : 0 : a.k === 'bar' ? a.m === b.m ? .7 : 0 : 0;
}
// How much people still want it, 0 to 1, after what has been sold here lately. before: the lots that come up earlier in the same sale
const soft = () => .5 * (1 - .3 * sk('gfresh')); /* one that is exactly the same: a third less, two of them: half */
export function fresh(l, before = []) { const t = tag(l), d = room().d; let v = 0; for (const q of room().dem) { const n = Math.max(0, Math.round((d - q.d) / SALE)); v += kin(t, q) * [1, .5, .25, .1][Math.min(3, n)]; } for (const q of before) v += kin(t, tag(q)); return Math.max(.3, 1 / (1 + soft() * v)); }
export const freshText = v => v > .94 ? 'Nobody has seen anything like it here lately.' : v > .8 ? 'Something like it was sold here not long ago, so people want it a little less.' : v > .6 ? 'They have seen this before. People want it a good deal less.' : 'They have seen too many of these lately. Hardly anybody wants another one.';
export function hit(w, l) { if (!w) return false; const x = l.x; return w.t === 'wood' ? l.kind === 'piece' && [x.wd, x.wi].some(k => k && (k === w.v || WOOD[k]?.of === w.v)) : w.t === 'kind' ? l.kind === 'piece' && DESIGNS[x.design]?.kind === w.v : w.t === 'gem' ? l.kind === 'piece' ? !!x.gems?.some(g => g.gem === w.v) : x?.gem === w.v : (l.kind === 'piece' || l.kind === 'bar') && most(x.comp) === w.v; }
export const seekers = l => WHO.filter(w => room().kn[w.id] && hit(room().w[w.id], l)); // those you know of

// ---------- how far they go ----------
export function purses(lots) { const r = RNG(room().d * 37 + 11), top = Math.max(60, ...lots.map(l => l.v)); return Object.fromEntries(WHO.map(w => [w.id, Math.round(top * w.pu * (.85 + .3 * r()))])); }
// c: { heat: how warm the room is, before: what has been sold in this sale, purse, k: how much further they go for something of yours }
export function limit(w, l, c) {
  const R = Math.random, q = room(), like = w.likes.includes(l.kind), want = hit(q.w[w.id], l), fam = !!l.fam; if (!fam && !want && R() > (like ? .86 : .42)) return 0;
  const f = fresh(l, c.before), dull = w.id === 'vance' ? (1 + f) / 2 : f; let v = .88 * l.v * w.w * (like || want || fam ? .72 + R() * .52 : .5 + R() * .45) * (want ? 1.25 : 1) * dull * c.heat;
  if (l.mine) v *= c.k * (q.mn[w.id] ? 1.08 : 1) * (q.sus > 65 ? .88 : 1); else { const t = q.dn[w.id]; if (t && kin(t, tag(l)) > .7) v *= .7; } return Math.min(v, c.purse[w.id]);
}

// ---------- faces ----------
// Shortly after somebody has bid or been outbid: how close they are to giving up, for anybody who looks. Dario Vance knows that you do
const CALM = [w => `${short(w)} doesn’t have to think about it.`, w => `${short(w)} nods before Gaunt has finished the sentence.`, w => `${short(w)} is leaning forward.`], HMM = [w => `${short(w)} thinks about it for a moment.`, w => `${short(w)} looks at the lot again.`, w => `${short(w)} waits a little before ${w.he[0]} nods.`];
export function face(w, ask, max) { const r = ask / Math.max(1, max); let s = r > .88 ? 2 : r > .68 ? 1 : 0; if (w.bluff && !(sk('gface') > 1) && Math.random() < w.bluff) s = 2; const t = s === 2 ? w.tell : (s ? HMM : CALM)[Math.floor(Math.random() * 3)](w); return { s, t }; }

// ---------- bidding on your own lots ----------
export const banned = () => (room().ban || 0) > room().d;
// Returns what Gaunt does about it: 0 nothing, 1 a look, 2 the room begins to whisper, 3 no more of that
export function shill(big) { const q = room(), was = q.sus || 0; q.sus = Math.min(100, was + (big ? 13 : 8) * (1 - .3 * sk('gstraight')) * (grandDay() ? .8 : 1)); changed('own'); if (q.sus >= 90) { q.ban = q.d + SALE * 2 + 1; return 3; } return was < 66 && q.sus >= 66 ? 2 : was < 40 && q.sus >= 40 ? 1 : 0; }
export const susText = () => { const s = room().sus || 0; return banned() ? 'Gaunt doesn’t take any bids from you on your own lots for now.' : s >= 66 ? 'People have noticed that you bid on your own lots. They are careful with them.' : s >= 40 ? 'Gaunt has begun to look at you when you bid on your own lots.' : ''; };

// ---------- stones that everybody has heard of ----------
export const FAMOUS = [
  { n: 'The Harbourmaster', gem: 'aquamarine', cut: 'step', ct: 21.4, at: 1, t: 'Three harbourmasters have worn it, one after the other, and none of them ever lost a ship. The fourth one sold it to pay for a boat of his own.' },
  { n: 'Widow’s Lamp', gem: 'topaz', cut: 'cushion', ct: 18.7, at: 1, t: 'A woman in Hollin’s End kept it on the window sill for forty years, so that the sun would shine through it on the day when her husband came home. Her grandchildren have put it up for sale.' },
  { n: 'The Green Answer', gem: 'emerald', cut: 'octagon', ct: 11.9, at: 2, t: 'It was sent back twice, by two different queens. The second one wrote “No” on the parcel, and people say that her handwriting can still be seen on the setting it came in.' },
  { n: 'Saint Orrin’s Toe', gem: 'ruby', cut: 'cushion', ct: 9.8, at: 2, t: 'Pilgrims used to kiss it. Then somebody found out that it was a ruby, and the monks put up a fence.' },
  { n: 'The Night Post', gem: 'sapphire', cut: 'oval', ct: 16.2, at: 3, t: 'A postman found it in a letter without an address. He looked for the owner for eleven years, and he was very sorry when the law said that it was his.' },
  { n: 'The Quarrel', gem: 'alexandrite', cut: 'pear', ct: 8.6, at: 3, t: 'Two brothers couldn’t agree whether it was green or red. They were both right, but by then they had already divided the farm.' },
  { n: 'The Captain’s Tooth', gem: 'diamond', cut: 'brilliant', ct: 10.3, at: 4, t: 'The captain of the first Magpie had it set where a tooth was missing. He smiled a lot after that, and he slept with his mouth shut.' },
  { n: 'Last Light', gem: 'padparadscha', cut: 'radiant', ct: 9.1, at: 4, t: 'It has the colour that the sky has for about a minute in October. Four painters have tried to mix it, and one of them gave up painting.' },
  { n: 'The Orchard', gem: 'reddiamond', cut: 'heart', ct: 5.2, at: 5, t: 'Somebody paid for it with an apple orchard, trees and all. The orchard is still there, and the apples are very good.' },
  { n: 'The Drowned Bell', gem: 'bluediamond', cut: 'step', ct: 7.7, at: 6, t: 'It hung inside a ship’s bell in the place of the clapper. When the ship went down, the bell rang so clearly that all of the crew were found in the dark.' },
];
// Every other sale there is one, as long as there are any left. Whoever wins it keeps it; what you don't win comes back when you have seen them all
export function famous() { const q = room(), n = Math.round(q.d / SALE); if (S.auc?.day === S.day || n % 2 || !(S.rep.renown > 8)) return null; const L = FAMOUS.map((f, i) => i).filter(i => !(q.own || []).includes(i) && FAMOUS[i].at <= S.permit); if (!L.length) return null; const i = L[(n >> 1) % L.length], f = FAMOUS[i], cut = CUTS[f.cut] ? f.cut : 'cushion', x = { gem: f.gem, cut, ct: f.ct, clarity: .95, col: .93, seed: 700 + i * 13, quality: .93, b: 1.3, nm: f.n }; return { kind: 'stone', x, v: gemValue(x), fam: i + 1, tale: f.t }; }

// ---------- where a lot comes from ----------
// off: how much the house is wrong about it. Whoever looks closely can win something here, or keep out of it
const TALE = ['From a house on the harbour that is being sold.', 'The owner would like to stay unnamed.', 'Found behind a wardrobe when the family moved.', 'It has been in a bank for thirty years.', 'From the estate of a ship’s doctor.', 'It comes with its old case. The lock is broken.', 'A wedding that didn’t take place.', 'It was left at an inn as payment.', 'From a museum that needed a new roof.', 'The last owner won it at cards.'];
const LOW = ['The label got wet, and the house isn’t sure what it is.', 'It’s very dirty, and nobody has had the time to clean it.', 'It was put in at the last minute, and Gaunt hasn’t had a close look at it.'], HIGH = ['Said to have belonged to a queen. There are no papers.', 'The catalogue gives it a whole page.', 'The seller is standing at the back and telling everybody how good it is.'];
export function tale(r, l) { if (l.fam || l.kind === 'box') return 1; const a = r(); if (a < .11) { l.tale = LOW[Math.floor(r() * LOW.length)]; return .62; } if (a < .21) { l.tale = HIGH[Math.floor(r() * HIGH.length)]; return 1.4; } if (a < .6) l.tale = TALE[Math.floor(r() * TALE.length)]; return 1; }

// ---------- afterwards ----------
export function sold(l) { room().dem.push({ ...tag(l), d: S.day }); while (S.slr.dem.length > 40) S.slr.dem.shift(); }
// Whoever wanted it and didn't get it may order one like it: { who, l, max }
export function another(w, l, max) {
  if (l.kind !== 'piece' || S.orders.length > 8 || !DESIGNS[l.x.design] || !S.designs.includes(l.x.design)) return null; const m = ORDER.find(o => !o.arms && o.is(l.x.comp)); if (!m) return null; const G = l.x.gems || [], gem = G.length && G.every(g => g.gem === G[0].gem) ? G[0].gem : null; if (G.length && !gem) return null;
  const q = clamp(Math.round(((l.x.q || .7) - .08) * 100) / 100, .4, .9), stone = gem ? Math.round(gemValue(G[0])) : 0; return { id: S.id++, who: short(w), design: l.x.design, metal: m.n, gem, q, stone, pay: Math.round(Math.max(max, itemValue(l.x)) * (1.05 + .1 * sk('gpriv'))), due: S.day + 7 + 2 * sk('wait'), sent: 1 };
}
