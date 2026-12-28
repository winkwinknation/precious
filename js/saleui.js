// Before a sale: the board by the door with what people are looking for, and a walk round the room to talk to them. Who they are and what they think is in bidders.js.
import { S, GEMS, itemName, itemValue, gemValue, changed } from './state.js';
import { el, btn, crowns } from './ui.js';
import { sfx } from './audio.js';
import * as P from './panels.js';
import * as Bd from './bidders.js';
import { lotName } from './auction.js'; import { nextSale } from './hours.js';

const r2 = v => { const k = Math.pow(10, Math.max(0, Math.floor(Math.log10(Math.max(1, v))) - 1)); return Math.round(v / k) * k; };
export const mine = () => (S.cons || []).map(c => ({ kind: c.kind, x: c.x, v: c.kind === 'piece' ? itemValue(c.x) : gemValue(c.x), mine: true }));
const nameOf = l => l.kind === 'piece' ? itemName(l.x).toLowerCase() : `${GEMS[l.x.gem].name.toLowerCase()}`;
// What you know about them so far. pu: what everybody has with them today, if there is a sale to walk round in
const known = (w, pu) => { const q = Bd.room(), k = q.kn[w.id], t = q.w[w.id]; return [k ? t ? `Is looking for ${Bd.wantText(t)}.` : 'Isn’t looking for anything special today.' : '', k > 1 && pu ? `Has about ${crowns(r2(pu[w.id]))} to spend.` : '', q.mn[w.id] ? 'Knows about your lots.' : ''].filter(Boolean).join(' '); };
export function board() { const q = Bd.room(), L = Bd.WHO.filter(w => q.kn[w.id] && q.w[w.id]); if (!L.length) return null; return el('div', '', P.h4(nextSale() === S.day ? 'Wanted at today’s sale' : 'Wanted at the next sale'), P.rows(...L.map(w => { const n = mine().filter(l => Bd.hit(q.w[w.id], l)).length; return P.row(Bd.short(w), `${Bd.cap(Bd.wantText(q.w[w.id]))}.${n ? ' One of your lots would do.' : ''}`, null, null); }))); }

export function walk(lots, back) {
  const all = [...lots, ...mine()], pu = Bd.purses(all); Bd.room();
  P.sheet('Walk round the room', () => { const n = Bd.left(); return n ? `You have time to talk ${n > 1 ? `${n} more times` : 'once more'} before it begins` : 'Gaunt is about to begin'; }, () => [el('p', 'note', 'Everybody buys for a different reason. Find out what they want, get them interested in your own lots, or make them think twice about something that you want for yourself.'),
    P.rows(...Bd.WHO.map(w => P.row(Bd.short(w), [w.role + '.', known(w, pu)].filter(Boolean).join(' '), null, btn(Bd.left() ? 'Talk' : 'Look', () => one(w, lots, pu, () => walk(lots, back))))))], { size: 'mid', back });
}
function one(w, lots, pu, back) {
  let said = ''; const q = Bd.room(), st = q.st ||= {};
  P.sheet(Bd.short(w), w.role, draw => {
    const n = st[w.id] || 0, L = Bd.WHO.find(e => e.id === w.riv), free = Bd.left() > 0, use = t => { q.used = (q.used || 0) + 1; st[w.id] = n + 1; said = t; sfx('page'); changed('own'); draw(); }, own = mine(), T = lots.filter(l => w.likes.includes(l.kind) || Bd.hit(q.w[w.id], l)).sort((a, b) => b.v - a.v)[0], [he, him, his] = w.he, He = Bd.cap(he);
    const fit = own.find(l => Bd.hit(q.w[w.id], l)) || own.find(l => w.likes.includes(l.kind)) || own[0];
    return [...w.bio.slice(0, n >= 6 ? 3 : n >= 3 ? 2 : 1).map(t => el('p', '', t)), L && n >= 1 ? el('p', 'note', `${He} can’t stand ${L.n}, and ${he} doesn’t like to lose to ${L.he[1]}.`) : null, known(w, pu) ? el('p', 'note', known(w, pu)) : null, said ? el('p', 'said', said) : null,
      el('div', 'acts', btn(`Ask what ${he}’s looking for`, () => { q.kn[w.id] = 2; const t = q.w[w.id]; use(t ? `${Bd.cap(Bd.wantText(t))}, ${he} tells you. And ${he} has brought about ${crowns(r2(pu[w.id]))}.` : `Nothing special today, ${he} says. ${He} has brought about ${crowns(r2(pu[w.id]))}, and ${he} wants to see what comes up.`); }, { pri: 1, off: !free || q.kn[w.id] > 1 }),
        own.length ? btn('Tell them about your lots', () => { q.mn[w.id] = 1; use(Bd.hit(q.w[w.id], fit) ? `You mention the ${nameOf(fit)}. That’s exactly what ${he} has been looking for, and ${he} asks you twice when it’s coming up.` : `You mention the ${nameOf(fit)}. ${He} makes a small cross in ${his} catalogue.`); }, { off: !free || q.mn[w.id] }) : null,
        T ? btn('Talk a lot down', () => { q.dn[w.id] = {}; if (Math.random() < .7 + .1 * Math.min(3, n)) { q.dn[w.id] = Bd.tag(T); use(`You say that you’ve had a close look at the ${lotName(T).toLowerCase()}, and that you wouldn’t pay too much for it. ${He} thanks you, and turns the page.`); } else use(`You say that you wouldn’t pay too much for the ${lotName(T).toLowerCase()}. ${He} smiles. “Then I’ll have to look at it very closely,” ${he} says.`); }, { off: !free || q.dn[w.id] }) : null)];
  }, { size: 'mid', back });
}
