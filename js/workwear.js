// Work clothes: whoever works for you wears what you have sewn for them, in the workshop, at the stall and at the inn (staff.js, tavern.js).
// r.wr: the pieces that somebody has been given. They still belong to you, and for the fashion they count like all the others (fashion.js).
import { S, clothIn, clothRoom, itemName, changed } from './state.js';
import { SLOT, CLASH } from './cloth.js';
import { el, btn, toast, close } from './ui.js';
import { sfx } from './audio.js';
import * as P from './panels.js';

export const key = r => (r?.wr || []).map(i => i.id).join('.');
export function dressed(s, r) { if (!r?.wr?.length) return s; const q = { ...s, wear: r.wr.map(i => structuredClone(i.wear)) }; for (const k of ['cape', 'shawl', 'apron']) delete q[k]; return q; }
// Whoever goes gives them back
export function back(r) { if (r?.wr?.length) { S.items.push(...r.wr); delete r.wr; changed('stock'); } }

const fits = (s, i) => !!i.wear && (!!s.f || !['dress', 'skirt'].includes(i.wear.t));
function give(r, it) { const a = SLOT[it.wear.t], off = (r.wr || []).filter(i => SLOT[i.wear.t] === a || (CLASH[a] || []).includes(SLOT[i.wear.t])); S.items.splice(S.items.indexOf(it), 1); S.items.push(...off); r.wr = [...(r.wr || []).filter(i => !off.includes(i)), it]; changed('stock'); changed('crew'); return off; }
// For the window of somebody who works for you. s: how they look, n: their first name, again: opens the window anew, glad: what happens when they get something for the first time
export function part(r, s, n, draw, again, glad) {
  if (!S.cl9?.hi) return []; const him = s.f ? 'her' : 'him', He = s.f ? 'She' : 'He', L = clothIn(S.items).filter(i => fits(s, i)), W = r.wr || [], pic = i => el('i', 'rpic cl9', P.pic.item(i));
  const pick = () => P.sheet(`What should ${n} wear at work?`, '', () => [P.grid(...L.map(i => P.itemCell(i, () => { const off = give(r, i); sfx('leaf'); if (!r.wr9) { r.wr9 = 1; glad?.(); } toast(off.length ? `${n} wears it from now on. ${itemName(off[0])} is back on the shelf.` : `${n} wears it from now on.`, 'good', 4200); close(true); again(); }))), el('div', 'acts', btn('Back', () => { close(true); again(); }))], { size: 'mid' });
  return [P.h4('Work clothes'), W.length ? P.rows(...W.map(i => P.row(itemName(i), `${He} wears it at work. Judged ${Math.round(i.q * 100)}`, pic(i), btn('Take it back', () => { if (clothRoom() < 1) return toast('Your shelves are full. Sell some of it first.', 'bad', 4600); r.wr = W.filter(q => q !== i); S.items.push(i); sfx('leaf'); changed('stock'); changed('crew'); draw(); })))) : el('p', 'note', `You can give ${him} something that you have sewn. Everybody who comes in sees it, so it can start a fashion as well.`), el('div', 'acts', btn(`Give ${him} something to wear`, pick, { off: !L.length, note: L.length ? '' : 'There’s nothing on your shelf that fits' }))];
}
