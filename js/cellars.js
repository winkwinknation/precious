// The delver's own place: the lantern house on the Millstream with a shaft in the floor, and the old cellars underneath it.
// What you find down there that is old and broken can be sold as it is, to people who collect such things. The hall itself is in halls.js (cellar9), the room in small.js.
// S.dl9: own: the day you took it over, les: what Philippa has asked for, last { f, v, ok, n }: how the last trip down there went, sold: how many old things have gone to collectors
import { S, UP, changed, earn, guest9, armsMax } from './state.js';
import { el, btn, close, toast, crowns, fmt } from './ui.js';
import * as P from './panels.js';
import * as X from './halls.js'; import * as Kit from './fightkit.js';
import * as Dv from './delve.js';
import { dressAtLid } from './dress.js'; import * as Sp from './spoils.js'; import * as Ah from './armhall.js';
import { sfx } from './audio.js';
import { DESIGNS } from './designs.js';

let G = null; export const ID = 'cellar9';
export const st = () => { const s = S.dl9 ||= {}; s.sold ||= 0; return s; };
export const own = () => !!S.dl9?.own, pupil = () => !!S && !own() && guest9('delve');
const lv = k => S.up?.[k] || 0, olds = () => S.dv?.old || [];

// ---------- selling what is broken, as it is ----------
const K9 = [1, 1.5, 2.1], unitOf = id => X.HALL[id]?.u?.[0] || 5200;
export const look = { more: () => 1 }; // the hall with the glass cases (grand.js)
export const priceOf = o => Math.max(30, Math.round(unitOf(o.from) * 5.5 * (.8 + (o.v || .5) * .4) * K9[lv('dtab')] * look.more() * (S.hm === 'delve' && S.hs?.delve?.st?.finds ? 1.1 : 1))); // a room for the finds at home (h_delve.js)
const WHO = ['a retired captain who has a whole room full of them', 'a lady in the Crown who never says what she wants them for', 'a schoolmaster from Tamar', 'two brothers who can’t agree on anything else', 'somebody who writes very long letters and never comes themself'];
function sell(o) { const c = priceOf(o); S.dv.old = olds().filter(q => q !== o); st().sold++; earn(c, 'found'); changed('own'); return c; }

// The strongest place that you have been to, and what the money is like there
const depth = () => { const D = X.hl().deep || {}; let p = .9, u = 5; for (const id in D) { const h = X.HALL[id]; if (!h?.pow) { if (id === 'below' && D[id]) { const q = 5.6 + .2 * Math.min(D[id], 30); if (q > p) { p = q; u = 2500 + (q - 5.6) * 900; } } continue; } const f = Math.min(h.pow.length, D[id]); if (f && h.pow[f - 1] > p) { p = h.pow[f - 1]; u = h.u[f - 1]; } } return [p, u]; };
// ---------- the table with the maps ----------
export function maps() {
  const H = X.hl(), d = H.deep?.[ID] || 0, h = X.HALL[ID]; P.sheet(own() ? 'Your lantern house' : 'Philippa’s lantern house', 'What’s down there, and what you’ve brought up', draw => {
    const L = olds(), l = st().last; return [P.h4('The old cellars'), P.rows(P.row(d ? `You’ve been to floor ${d} of ${h.floors}.` : 'You haven’t been down there yet.', d ? d < h.floors ? 'It gets harder further down, and there’s more to find.' : 'You’ve seen all of it. But the cellars are never quite the same twice.' : 'Climb down through the shaft in the middle of the room.', null, l ? el('span', '', l.ok ? `Last time: ${crowns(l.v)}` : 'Last time you were carried out') : null)),
      P.h4('Old and broken things'), L.length ? P.rows(...L.slice(0, 12).map(o => P.row(Dv.oldN(o).replace(/^./, c => c.toUpperCase()), `From ${X.HALL[o.from]?.n.replace(/^The /, 'the ') || 'the dungeons'}. A goldsmith could mend it. A collector takes it as it is.`, crowns(priceOf(o)), btn('Sell it', () => { const c = sell(o); sfx('coins'); toast(`Sold to ${WHO[st().sold % WHO.length]}, for ${crowns(c)}.`, 'good', 5000); draw(); }, { pri: 1, off: pupil() && st().les === 'piece' })))) : P.empty('You haven’t got any at the moment. They lie in chests, and in places where nobody has looked for a long time.'), L.length > 1 && !pupil() ? el('div', 'acts', btn(`Sell all ${L.length}, ${crowns(L.reduce((a, o) => a + priceOf(o), 0))}`, () => { let c = 0; for (const o of [...L]) c += sell(o); sfx('coins', 8); toast(`Sold for ${crowns(c)}.`, 'good'); draw(); })) : null,
      ...(S.q?.f?.sw9 || d ? Sp.rows(draw, ...depth()) : []), ...(own() ? [P.h4('Your weapons and armour'), P.rows(P.row(`${Ah.n9()} of ${armsMax()} places`, Ah.why() || (Ah.built() ? 'They hang in your armoury. What you’re wearing doesn’t need a place.' : 'They hang on your rack. What you’re wearing doesn’t need a place. There’s more room once you have an armoury.'), null, btn('Look at them', () => Ah.open()))), P.h4('For the house'), P.kit.upRows(['dtab', 'dbed', 'dflask', ...(Ah.built() ? ['darms'] : [])], draw, {}, 'philippa')] : [])];
  }, { size: 'mid' });
}
export function use(id) { if (id === 'hatch') { X.unlock(ID); X.enter(ID); } else if (id === 'arms') S.q.f.sw9 ? dressAtLid(() => close(true)) : Kit.rackSword(P, close, () => G?.save?.()); else if (id === 'maps') maps(); }

// ---------- with Philippa Orme ----------
export function kit(d) { const s = st(); if (s.les === d) return; s.les = d; s.pay = 0; s.last = null; X.unlock(ID); const n = S.nt ||= {}; n.salve = Math.max(n.salve || 0, 2); changed('own'); }
export const newest = () => olds().filter(o => o.from === ID).at(-1);
export const did = d => { const l = S.dl9?.last; return d === 'piece' ? !!newest() : !!l?.ok && l.f >= { first: 1, deep: 2, door: 3 }[d] && (d !== 'first' || l.v > 0); };
export const quote = () => { const o = newest(); return o ? priceOf(o) : 0; };
export function give() { const o = newest(); if (!o) return 0; const c = priceOf(o); S.dv.old = olds().filter(q => q !== o); return c; }
export function begin() { const s = st(); s.own = S.day; s.les = 0; X.unlock(ID); changed('own'); }
export const more = id => id === ID && S.dl9?.les === 'piece' && pupil() ? 7 : 1; // while she's waiting for one, there is one
export function bind(g) { G = g; Ah.bind(g); Ah.wearing(dressAtLid); X.ends.push((r, v) => { if (r?.id === ID) { st().last = { f: r.f, v, ok: !r.ko, n: S.day }; S.dl9.fl = (S.dl9.fl || 0) + r.f; } }); Dv.luck.more = more; void G; void fmt; void UP; void DESIGNS; }
