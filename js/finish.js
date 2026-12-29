// The copper pot on the stove in the joinery: up to three things, stirred together in parts. A good mixture is a finish of your own (stains.js), a bad one is glue.
import { S, pay, changed } from './state.js';
import { OWNF, OK9 } from './stains.js';
import { REAG, reags, addReag } from './herbs.js';
import { PICK } from './forage.js';
import { wd } from './timber.js';
import { el, btn, toast, crowns } from './ui.js';
import { gain, XP } from './skills.js';
import { sfx } from './audio.js';
import * as P from './panels.js';

const SIX = 6, MAX = 3, OIL = 14; // pieces in a pot, things in a pot, what oil costs
const BASE = { oil: { n: 'Linseed oil', d: 'Anselm buys it by the barrel. Almost everything begins with it.' }, soot: { n: 'Soot', d: 'Out of the stove pipe. There is always enough of it.' } };
const STUFF = ['oil', 'soot', 'wax', 'resin', 'amber', 'quick', 'bark', 'berry', 'myrtle', 'fireweed', 'ghost', 'mistle', 'thrift', 'beard', 'fernseed', 'snowrose', 'lithop', 'hush', 'tooth', 'star', 'oweink', 'songwax', 'leaven', 'toadst', 'angloil', 'slagglass', 'heartacorn', 'redsap', 'oldlight', 'sparemin', 'oldsalt', 'sealwax', 'lastcol', 'wavedrop', 'lastwatch', 'lastink', 'kingchalk', 'oldvelvet', 'blackhoney', 'ashscale', 'wickfat', 'roseoil', 'bellrust', 'mawpearl'];
const nameOf = k => BASE[k]?.n || REAG[k]?.n || PICK[k].n, low = k => nameOf(k).toLowerCase();
const inFd = k => !REAG[k] && !!PICK[k], has = k => k === 'soot' ? 99 : k === 'oil' ? wd().oil || 0 : inFd(k) ? S.fd?.[k] || 0 : reags()[k] || 0;
const use = k => { if (k === 'soot') return; if (k === 'oil') wd().oil--; else if (inFd(k)) S.fd[k]--; else addReag(k, -1); };
const seen = k => has(k) > 0 || k === 'oil' || !!(wd().sk9 ||= {})[k];
export const pots = () => wd().pots ||= {}, left = k => OWNF[k] ? pots()[k] || 0 : 9, known = k => !!(wd().fk ||= {})[k], mine = () => OK9.filter(k => left(k) > 0);
// A piece is finished: a sixth of the pot is gone
export function used(k) { if (!OWNF[k]) return; const p = pots(); p[k] = Math.max(0, (p[k] || 0) - 1); if (!p[k]) { delete p[k]; toast(`That was the last of the pot: ${OWNF[k].n.toLowerCase()}.`, '', 4200); } }
// Glue holds a joint better than anything you can buy
export const glue = () => wd().glue || 0, glued = () => { if (glue()) wd().glue--; };

// ---------- does it go together ----------
const share = m => { const t = Object.values(m).reduce((a, b) => a + b, 0); return Object.fromEntries(Object.entries(m).map(([k, v]) => [k, v / t])); };
export function stir(m) { // m: { thing: parts }. Gives { ok: id } or { say: what went wrong }
  const K = Object.keys(m), A = share(m); for (const id of OK9) { const R = OWNF[id].mix, N = Object.keys(R); if (N.length !== K.length || !N.every(k => m[k])) continue; const B = share(R); let w = null, d = 0; for (const k of N) { const e = A[k] - B[k]; if (e > d) { d = e; w = k; } } return d < .045 ? { ok: id } : { near: id, say: d < .13 ? `That was nearly right. A little less ${low(w)}, perhaps.` : `These things do go together, but there is far too much ${low(w)} in it.` }; }
  let best = null, n = 0; for (const id of OK9) { const N = Object.keys(OWNF[id].mix), c = K.filter(k => N.includes(k)); if (c.length > n) { n = c.length; best = [id, c, N]; } } if (n > 1) { const [, c, N] = best, odd = K.find(k => !c.includes(k)); return { say: odd ? `${nameOf(c[0])} and ${low(c[1])} get on well. The ${low(odd)} doesn\u2019t belong in there.` : N.length > K.length ? `${nameOf(c[0])} and ${low(c[1])} get on well, but something is missing.` : 'It goes hard at once.' }; }
  return { say: ['It separates while you watch, and then it smells of fish.', 'It turns into grey lumps, and they sink.', 'It boils over, and what stays in the pot is as thick as porridge.'][(K.join('').length + S.day) % 3] };
}

// ---------- the sheet ----------
let M = {};
export function sheet() {
  if (!wd().pot9) { wd().pot9 = S.day; return P.note('The pot on the stove', ['It\u2019s a small copper pot, and something brown is moving in it very slowly. Next to it lies a notebook with a burn mark on the cover. The writing in it is Joren Birk\u2019s.', '\u201cAnybody can buy a stain. Every one of these is my own, and each of them took me a winter. Three things at the most, and the parts are what matters. Nobody ever believes me about the parts.\u201d', 'Anselm looks over your shoulder. \u201cHe never told me how he made them,\u201d he says. \u201cGo on, try it. If it goes wrong we\u2019ve got glue. We can always use glue.\u201d'], sheet); }
  for (const k of STUFF) if (has(k) > 0) (wd().sk9 ||= {})[k] = 1; const K = P.kit;
  P.sheet('The pot on the stove', () => `You know ${OK9.filter(known).length} of ${OK9.length} finishes of your own${glue() ? `. Glue for ${glue()} ${glue() > 1 ? 'pieces' : 'piece'}` : ''}`, draw => {
    for (const k in M) if (has(k) < 1) delete M[k]; const L = Object.keys(M), can = L.length > 1, may = OK9.filter(k => !known(k) && Object.keys(OWNF[k].mix).every(q => q === 'soot' || seen(q))), hints = may.slice(0, 3), later9 = OK9.filter(k => !known(k)).length - may.length;
    const pot = m => { for (const k in m) use(k); const r = stir(m); sfx('hiss', .6); if (r.ok) { const first = !known(r.ok); wd().fk[r.ok] = wd().fk[r.ok] || S.day; pots()[r.ok] = left(r.ok) + SIX; sfx(first ? 'quest' : 'good'); if (first) { gain(XP.page); toast(`A finish of your own: ${OWNF[r.ok].n}. ${OWNF[r.ok].d} The pot is enough for ${SIX} pieces.`, 'good', 9000); M = {}; } else toast(`Another pot of ${OWNF[r.ok].n.toLowerCase()}. You have enough for ${left(r.ok)} pieces.`, 'good', 4500); } else { wd().glue = Math.min(9, glue() + 1); sfx('dull'); toast(`${r.say} Anselm boils it down to glue.${wd().gl1 ? '' : ' The next thing that you put together will hold a little better.'}`, 'bad', 8000); wd().gl1 = 1; } changed('own'); draw(); };
    return P.split(el('div', '', P.h4('What goes in'), P.grid(...STUFF.filter(seen).map(k => { const n = has(k), on = !!M[k]; return K.cell(null, nameOf(k), k === 'soot' ? 'As much as you like' : n ? `You have ${n}` : 'You have none left', null, !on && (n < 1 || L.length >= MAX) ? null : () => { if (on) delete M[k]; else M[k] = 1; sfx('tick'); draw(); }, on ? 'on' : n < 1 || L.length >= MAX ? 'lock' : ''); })), el('div', 'acts', btn('Five measures of linseed oil', () => { pay(OIL * 5); wd().oil = (wd().oil || 0) + 5; sfx('coins', 3); draw(); }, { note: crowns(OIL * 5), off: S.money < OIL * 5 }))),
      el('div', '', P.h4('In the pot'), L.length ? P.rows(...L.map(k => P.row(nameOf(k), `${M[k]} ${M[k] > 1 ? 'parts' : 'part'}`, null, el('span', 'two', btn('Less', () => { M[k]--; if (M[k] < 1) delete M[k]; draw(); }), btn('More', () => { M[k]++; draw(); }, { off: M[k] > 5 }))))) : el('p', 'note', 'Nothing yet. Choose two or three things.'), el('div', 'acts', btn('Stir it', () => pot({ ...M }), { pri: 1, key: 'E', code: 'KeyE', off: !can })), el('p', 'note', 'Every pot takes one measure of each thing, however many parts it has in it.'),
        ...(OK9.some(known) ? [P.h4('What you can make'), P.rows(...OK9.filter(known).map(k => { const R = OWNF[k].mix, miss = Object.keys(R).filter(q => has(q) < 1); return P.row(OWNF[k].n, `${Object.entries(R).map(([q, n]) => `${n} ${low(q)}`).join(', ')}. ${miss.length ? `You have no ${miss.map(low).join(' and no ')}` : left(k) ? `Enough for ${left(k)} pieces` : OWNF[k].d}`, swatch(k), btn('Make a pot', () => pot({ ...R }), { off: miss.length > 0 || left(k) > 30 })); }))] : []),
        ...(hints.length ? [P.h4('In Joren Birk\u2019s notebook'), ...hints.map(k => el('p', 'note', `\u201c${OWNF[k].h}\u201d`))] : []), may.length > 3 ? el('p', 'note', 'The pages after that stick together. You\u2019ll get them open when you have made one of these.') : later9 > 0 ? el('p', 'note', `${later9 === 1 ? 'One recipe needs something' : `${later9} recipes need something`} that you have never had in your hands.`) : null));
  }, { size: 'wide' });
}
const swatch = k => { const i = el('i', 'dotc'), c = OWNF[k].st, b = [.62, .44, .27]; i.style.cssText = `display:inline-block;width:26px;height:26px;border-radius:50%;background:rgb(${b.map((v, j) => Math.round(255 * Math.min(1, Math.pow(v * c[j], .8)))).join(',')})`; return i; };
