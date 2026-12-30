// The Guild of Goldsmiths: five ranks, a trial for each, and the pattern book.
import * as Rp from './repute.js'; import { gain, XP } from './skills.js';
import { S, DESIGNS, RANKS, GOOD, itemValue, noteBook, bookOf, kindsOf, onChange, changed } from './state.js';
import { judge, bestWorst, PRAISE } from './judge.js';
import { crowns, toast } from './ui.js';
import { sfx } from './audio.js';

let G = null; export const bind = g => { G = g; onChange(watch); };
export const bookN = () => Object.keys(DESIGNS).filter(d => (S.book[d] || 0) >= GOOD).length;
const KN = { Bead: 'glass beads', Bottle: 'bottles and jars', Cup: 'glasses and bowls', Goblet: 'goblets', Ornament: 'glass things for the house', Window: 'windows', Figurine: 'glass animals', Lens: 'things with a lens', Mirror: 'mirrors', Weapon: 'weapons', Helm: 'helms', 'Body armour': 'body armour', Gauntlets: 'gauntlets', Greaves: 'greaves', Shield: 'shields', Ring: 'rings', Necklace: 'necklaces', Earrings: 'earrings', Brooch: 'brooches', Bracelet: 'bracelets', Hair: 'combs and hairpins', Tiara: 'tiaras', Crown: 'crowns', Tableware: 'things for the table', Keepsake: 'keepsakes', Regalia: 'regalia', Clock: 'clocks', Watch: 'watches', Automaton: 'automata', Orrery: 'orreries', Woodware: 'wooden kitchen things', Tool: 'wooden tools', Box: 'boxes', Carving: 'carvings', Furniture: 'furniture', Instrument: 'instruments', Outdoor: 'things for outdoors', Wand: 'wands' }; export const kindName = k => KN[k] || k;
const kind = it => DESIGNS[it.design].kind, praise = it => PRAISE[bestWorst(judge(it))[0]][0], fault = it => PRAISE[bestWorst(judge(it))[1]][1];

// What each rank asks for. First the steps, in any order, and then a piece to show: piece (does this one count?), q (how well judged) and v (how dear).
// S.tr counts what you have done since you were last raised, so that no rank can be half finished before you start on it.
const tr = k => S.tr?.[k] || 0, step = (t, v, n, d) => ({ t, v: Math.min(v, n), n, d, ok: v >= n }), book = n => step('Patterns in your book', bookN(), n, `A pattern goes in when you make it well enough to be judged ${Math.round(GOOD * 100)}`), pages = n => step('Kinds of piece mastered', kindsOf().filter(k => S.full[k]).length, n, 'Every pattern on one page of your book, all judged 70 or better');
export const TRIAL = [null,
  { ask: 'a ring of your own making, judged 50 or better', q: .5, piece: it => kind(it) === 'Ring', steps: () => [],
    say: ['It\u2019s round, the join is clean, and it would hold a stone. That\u2019s better than most first pieces I\u2019m shown.', 'Then you\u2019re an apprentice of this Guild. People pay a little more for work with our stamp on it, and you\u2019re welcome in the hall at any time.', 'You\u2019ll want to know how to become a journeyman. There\u2019s a list of things you have to do first. You\u2019ll find it in your ledger, and I don\u2019t shorten it for anybody.'] },
  { ask: 'a piece with a stone in it, worth 1,500 crowns and judged 70 or better', q: .7, v: 1500, piece: it => it.gems?.length > 0, steps: () => [step('Pieces judged 60 or better', tr('good'), 10, 'Made since you became an Apprentice'), book(6), step('Orders finished', tr('orders'), 3, 'Since you became an Apprentice. People ask at your workshop and your stall')],
    say: ['Let me see it in the light. Turn it round, please. Yes, this is good work.', 'You\u2019re a journeyman now, and that means you may take a shop on Guild Row. It costs a lot of money, so make sure you\u2019ve got enough to put in the window. Congratulations.'] },
  { ask: 'a masterpiece, worth 8,000 crowns and judged 80 or better', q: .8, v: 8000, piece: () => true, steps: () => [step('A shop on Guild Row', S.own.shop ? 1 : 0, 1, 'With your name over the door'), book(15), step('Pieces sold in your shop', tr('shop'), 20, 'Since you became a Journeyman. What the people who work for you sell counts as well')],
    say: ['I\u2019ve looked at about four hundred masterpieces in this hall. Most of them were made to impress me, and nobody could have worn them. People will want to wear this one.', 'In eleven years I\u2019ve struck one name out of this book. I\u2019m very glad that I get to write one in. Keep the piece. You\u2019re a goldsmith of this Guild now, and you may say so on your sign.'] },
  { ask: 'a tiara or a crown, worth 45,000 crowns and judged 85 or better', q: .85, v: 45000, piece: it => ['Tiara', 'Crown'].includes(kind(it)), steps: () => [book(28), pages(2), step('Pieces sold for 5,000 crowns or more', tr('big'), 12, 'Since you became a Goldsmith of the Guild. It does not matter where')],
    say: ['Put it down on the cloth, please. I\u2019d like to look at it from all sides.', 'The wardens decide what\u2019s good enough to carry our stamp. There were four of us, and now there are five. Word gets around, so you\u2019ll find that people in your shop are willing to pay a little more.'] },
  { ask: 'one piece worth 250,000 crowns, judged 90 or better', q: .9, v: 250000, piece: () => true, steps: () => [book(45), pages(4), step('Goldsmiths\u2019 Cups won', S.stat.cups || 0, 2, 'Held at the Guild Hall every ten days')],
    say: ['We haven\u2019t had a Grand Master since Osric Thale. I\u2019ve kept the ring in my desk all this time, because I didn\u2019t know who to give it to.', 'Give me your hand. It\u2019s a little big for you, but Corwin can make it smaller.', 'Everything the Guild sells is half price to you from now on. And I\u2019m supposed to call you Master, so I\u2019d better get used to it.'] },
];export const PERK = ['', 'Your work is worth 5% more', 'You may take a shop on Guild Row. Your work is worth 10% more', 'Guild patterns and cuts cost a fifth less. Your work is worth 15% more', 'Guild patterns and cuts cost nearly a third less. Buyers in your shop stretch further, and your work is worth 20% more', 'Guild patterns and cuts are half price. Buyers in your shop stretch a good deal further, and your work is worth 25% more'];
export const fitsTrial = (T, it) => !it.by && !DESIGNS[it.design].apart && T.piece(it) && !it.gems?.some(g => g.heart) && it.q >= T.q - .004 && itemValue(it) >= (T.v || 0);
export const nextTrial = () => TRIAL[S.rank + 1] || null, steps = () => nextTrial()?.steps() || [], ready = () => steps().every(s => s.ok), aRank = r => `${/^[AEIOU]/.test(RANKS[r]) ? 'an' : 'a'} ${RANKS[r]}`;
const NUM = ['none', 'one', 'two', 'three', 'four'], left = s => s.n > 1 ? `${s.t.charAt(0).toLowerCase() + s.t.slice(1)}, ${s.v} of ${s.n}` : s.t.charAt(0).toLowerCase() + s.t.slice(1);
// one line for the journal and the corner of the screen: what is still missing, or what to bring her
export const brief = () => { const T = nextTrial(); if (!T) return ''; const L = steps().filter(s => !s.ok); return L.length ? `Still to do: ${L.map(left).join('; ')}.` : `Show Ysolde Marchetti ${T.ask}.`; };
// counting: a piece made, an order handed over, a piece sold
export function count(k, n = 1) { (S.tr ||= {})[k] = tr(k) + n; watch(); }
export const sale = (v, where) => { if (where === 'shop') count('shop'); if (v >= 5000) count('big'); };
// says so when a step is finished, and when all of them are
function watch(k) {
  if (!S || !S.rank || !nextTrial()) return; const L = steps(), was = S.trOk; if (k === 'load' || !was || was.r !== S.rank) { S.trOk = { r: S.rank, d: L.map(s => s.ok) }; return; } const fresh = L.filter((s, i) => s.ok && !was.d[i]); if (!fresh.length) return; was.d = L.map((s, i) => s.ok || was.d[i]);
  const n = L.filter(s => s.ok).length; toast(`The Guild\u2019s list. ${fresh[0].t}: done. ${n < L.length ? `That is ${NUM[n]} of ${NUM[L.length]} on the way to becoming ${aRank(S.rank + 1)}.` : `That was the last step. Now show Ysolde Marchetti ${nextTrial().ask}.`}`, 'good', n < L.length ? 7000 : 11000); sfx('quest');
}

// What Ysolde has to say about it.
export function options(back, say, bye) {
  if (S.debt > 0 || !S.own.bench) return []; const T = nextTrial(); if (!T) return []; const A = steps(), miss = A.filter(s => !s.ok), L = S.items.filter(i => fitsTrial(T, i)), near = S.items.filter(i => !DESIGNS[i.design].apart && T.piece(i) && !i.gems?.some(g => g.heart));
  const o = [{ t: S.rank ? `Ask about becoming ${aRank(S.rank + 1)}` : 'Ask about joining the Guild', note: miss.length ? `${NUM[A.length - miss.length].replace(/^./, c => c.toUpperCase())} of ${NUM[A.length]} steps done` : null, fn: () => say(`${RANKS[S.rank + 1]}. ${A.length ? `There are ${NUM[A.length]} things on the list, and you may do them in any order. ${A.map(s => `${s.t}: ${s.ok ? 'done' : s.n > 1 ? `${s.v} of ${s.n}` : 'not yet'}.`).join(' ')} After that, you` : 'You'} bring me ${T.ask}. You keep the piece. I only want to look at it.`, [{ t: 'Something else', fn: back }, bye()]) }];
  o.push({ t: S.rank === 2 ? 'Show her a masterpiece' : 'Show her your work', note: miss.length ? `First, ${left(miss[0])}` : L.length ? `To become ${aRank(S.rank + 1)}` : `She wants ${T.ask}`, off: !!miss.length || !near.length, fn: () => G.choose('Show her which piece?', near, it => { if (!fitsTrial(T, it)) return say(it.q < T.q - .004 ? `${fault(it)} I judge it at ${Math.round(it.q * 100)}, and I need ${Math.round(T.q * 100)}. Try again when you\u2019re ready. There\u2019s no hurry.` : `${praise(it)} But it\u2019s worth ${crowns(itemValue(it))}, and for this trial it has to be ${crowns(T.v)}. Use a better metal or a better stone.`, [bye()]); raise(it, T); }) }); return o;
}
function raise(it, T) { S.rank++; gain(XP.rank); S.tr = {}; S.trOk = null; watch(); if (S.rank === 3) S.q.f.master = 1; S.rep.guild += 10 * S.rank; S.rep.renown += [0, 4, 8, 20, 25, 40][S.rank]; const r = S.rank; G.story.chain('ysolde', [praise(it), ...T.say], () => { sfx('done'); toast(`You are now ${aRank(r)}. ${PERK[r]}.`, 'good', 11000); changed('rank'); G.story.check(); G.save(); }); }
// A finished piece goes into the pattern book if it is good enough.
export function finished(it) { Rp.made(it);
  if (it.q >= .596) count('good'); const r = noteBook(it); if (!r.first) return; const D = DESIGNS[it.design], b = bookOf(D.kind); toast(`${D.name}: in your pattern book. That is ${b.n} of ${b.L.length} ${KN[D.kind]}.`, 'good', 6000);
  if (r.full) { S.rep.renown += 5; setTimeout(() => { sfx('quest'); toast(`You have mastered every pattern for ${KN[r.full]}. From now on, all of yours are worth 8% more.`, 'good', 10000); }, 1500); } if (r.all) setTimeout(() => { sfx('done'); toast('The book is full. You can make every pattern there is, and nobody has managed that before.', 'good', 12000); }, 5000);
}
