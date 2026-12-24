// The Guild of Goldsmiths: five ranks, a trial for each, and the pattern book.
import { S, DESIGNS, RANKS, GOOD, itemValue, noteBook, bookOf, kindsOf, changed } from './state.js';
import { judge, bestWorst, PRAISE } from './judge.js';
import { crowns, toast } from './ui.js';
import { sfx } from './audio.js';

let G = null; export const bind = g => { G = g; };
export const bookN = () => Object.values(S.book).filter(q => q >= GOOD).length;
const KN = { Ring: 'rings', Necklace: 'necklaces', Earrings: 'earrings', Brooch: 'brooches', Bracelet: 'bracelets', Hair: 'combs and hairpins', Tiara: 'tiaras', Crown: 'crowns', Tableware: 'things for the table', Keepsake: 'keepsakes', Regalia: 'regalia' }; export const kindName = k => KN[k] || k;
const kind = it => DESIGNS[it.design].kind, praise = it => PRAISE[bestWorst(judge(it))[0]][0], fault = it => PRAISE[bestWorst(judge(it))[1]][1];

// What each rank asks for. piece: does this one count? q: how well it must be judged. more: anything else, as [done, words].
export const TRIAL = [null,
  { ask: 'a ring of your own making, judged 50 or better', q: .5, piece: it => kind(it) === 'Ring', more: () => [],
    say: ['It is a ring. It goes all the way round. You would be surprised how often I cannot say that.', 'You are an apprentice of this Guild. It comes with a small discount, a great deal of advice, and a chair in the hall that wobbles. The chair is traditional.'] },
  { ask: 'a piece with a stone in it, worth 500 crowns and judged 62 or better', q: .62, v: 500, piece: it => it.gems?.length > 0, more: () => [[S.stat.made >= 8, `Eight pieces made. ${Math.min(8, S.stat.made)} so far.`], [S.stat.cut >= 1, 'A stone cut with your own hands.']],
    say: ['Hold it up. No, higher. Turn it. ... Yes.', 'A journeyman may take a shop on Guild Row. That is the whole of the reward, and it is also the whole of the danger. Welcome.'] },
  { ask: 'a masterpiece, worth 3,000 crowns and judged 70 or better', q: .7, v: 3000, piece: () => true, more: () => [[!!S.own.shop, 'A shop on Guild Row, with your name over it.']],
    say: ['I have looked at four hundred masterpieces. Most of them were made to be looked at by me. You made that one to be worn.', 'I have struck off one name in eleven years. Today I am adding one. Keep the piece. You are a goldsmith of this Guild, and you may say so on your sign.'] },
  { ask: 'a tiara or a crown, worth 20,000 crowns and judged 80 or better', q: .8, v: 20000, piece: it => ['Tiara', 'Crown'].includes(kind(it)), more: () => [[bookN() >= 20, `Twenty patterns in your book. ${Math.min(20, bookN())} so far.`]],
    say: ['Put it down there, on the cloth. I would like to walk round it.', 'A Warden decides what is good enough. There are four of us, and one of us is asleep. You will find that people in your shop reach a little deeper now. They think that it is their own idea.'] },
  { ask: 'one piece worth 100,000 crowns, judged 88 or better', q: .88, v: 100000, piece: () => true, more: () => [[bookN() >= 35, `Thirty-five patterns in your book. ${Math.min(35, bookN())} so far.`]],
    say: ['There has not been a Grand Master since Osric Thale. I have the ring in my desk. I have never known what to do about it.', 'Give me your hand. ... There. It was made for a bigger finger. We will say that it is the ring\u2019s fault.', 'Everything that the Guild sells is half price to you from now on. Also, I am told that I have to call you \u201cMaster\u201d. I shall do it once a year.'] },
];
export const PERK = ['', 'Your work is worth 5% more', 'You may take a shop on Guild Row. Your work is worth 10% more', 'Guild patterns and cuts cost a fifth less. Your work is worth 15% more', 'Guild patterns and cuts cost nearly a third less. Buyers in your shop stretch further, and your work is worth 20% more', 'Guild patterns and cuts are half price. Buyers in your shop stretch a good deal further, and your work is worth 25% more'];
export const fitsTrial = (T, it) => T.piece(it) && !it.gems?.some(g => g.heart) && it.q >= T.q - .004 && itemValue(it) >= (T.v || 0);
export const nextTrial = () => TRIAL[S.rank + 1] || null;

// What Ysolde has to say about it.
export function options(back, say, bye) {
  if (S.debt > 0 || !S.own.bench) return []; const T = nextTrial(); if (!T) return []; const n = RANKS[S.rank + 1], M = T.more(), miss = M.filter(m => !m[0]).map(m => m[1]), L = S.items.filter(i => fitsTrial(T, i)), near = S.items.filter(i => T.piece(i) && !i.gems?.some(g => g.heart));
  const o = [{ t: S.rank ? `Ask about becoming ${/^[AEIOU]/.test(n) ? 'an' : 'a'} ${n}` : 'Ask about joining the Guild', fn: () => say(`${n}. You bring me ${T.ask}.${miss.length ? ` And I shall want something else as well. ${miss.join(' ')}` : ''} You keep the piece. I only want to look at it.`, [{ t: 'Something else', fn: back }, bye()]) }];
  o.push({ t: S.rank === 2 ? 'Show her a masterpiece' : 'Show her your work', note: miss.length ? miss[0] : L.length ? `To become ${/^[AEIOU]/.test(n) ? 'an' : 'a'} ${n}` : `She wants ${T.ask}`, off: !!miss.length || !near.length, fn: () => G.choose('Show her which piece?', near, it => { if (!fitsTrial(T, it)) return say(it.q < T.q - .004 ? `${fault(it)} I judge it at ${Math.round(it.q * 100)}, and I need ${Math.round(T.q * 100)}. Take it away, and come back with something that you would be sorry to sell.` : `${praise(it)} But I put it at ${crowns(itemValue(it))}, and this trial wants ${crowns(T.v)}. Better metal, or a better stone.`, [bye()]); raise(it, T); }) }); return o;
}
function raise(it, T) { S.rank++; if (S.rank === 3) S.q.f.master = 1; S.rep.guild += 10 * S.rank; S.rep.renown += [0, 4, 8, 20, 25, 40][S.rank]; const r = S.rank; G.story.chain('ysolde', [praise(it), ...T.say], () => { sfx('done'); toast(`You are now ${/^[AEIOU]/.test(RANKS[r]) ? 'an' : 'a'} ${RANKS[r]}. ${PERK[r]}.`, 'good', 11000); changed('rank'); G.story.check(); G.save(); }); }

// A finished piece goes into the pattern book if it is good enough.
export function finished(it) {
  const r = noteBook(it); if (!r.first) return; const D = DESIGNS[it.design], b = bookOf(D.kind); toast(`${D.name}: in your pattern book. That is ${b.n} of ${b.L.length} ${KN[D.kind]}.`, 'good', 6000);
  if (r.full) { S.rep.renown += 5; setTimeout(() => { sfx('quest'); toast(`You have mastered every pattern for ${KN[r.full]}. From now on, all of yours are worth 8% more.`, 'good', 10000); }, 1500); } if (r.all) setTimeout(() => { sfx('done'); toast('The book is full. There is nothing in it that you cannot make, and nobody has ever been able to say that before.', 'good', 12000); }, 5000);
}
void kindsOf;
