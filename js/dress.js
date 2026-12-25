// The window for what you wear: the dress form with everything on it, the eight places, and what it all adds up to. The rules are in wear.js.
import { V3 } from './core.js';
import { S, itemName, itemValue, METALS, GEMS } from './state.js';
import { SLOT, STAT, WHERE, worn, put, off, fitsIn, alone, say, sums, settled, suites, slotOf, get, doing, madeOf, onYou, dark, free, hooks as wearHooks } from './wear.js';
import { dummy } from './dummy.js';
import { el, btn, toast, portrait } from './ui.js';
import { sfx } from './audio.js';
import { sheet, pic, empty, h4, itemCell, item } from './panels.js';

let at = ''; const order = Object.keys(SLOT), home = () => G.mode === 'shop'; let G = { mode: '' }; export const bindDress = g => { G = g; };
export const wearKey = () => JSON.stringify(order.map(s => { const i = worn()[s]?.it; return i ? [i.design, i.comp, i.pat, i.gems?.map(g => [g.gem, g.cut, g.seed, g.ct]), i.melee, i.skip, i.inl, i.en] : 0; }));
const bt = (cls, fn, ...kids) => { const b = el('button', cls, ...kids); b.onclick = e => { e.stopPropagation(); fn(); }; return b; };
const face = () => { const im = portrait('w' + wearKey(), () => dummy(worn()), { from: V3(.12, 1.55, 2.95), to: V3(-.2, 1.35, 0), fov: 25 }); im.className = 'wface'; im.alt = 'Everything that you are wearing, on the dress form'; return im; };
// The bonuses of one piece, in words. For the window of a piece, the planning sheet at the bench and the list to choose from.
export const lines = (it, n = 9) => alone(it).slice(0, n).map(([b, v]) => say(b, v));
export const wearBox = (it, done) => { const s = slotOf(it.design); if (!s) return null; const L = lines(it), on = onYou(it); return el('div', 'wbox', el('b', '', on ? `You are wearing this${settled(S.worn[on]) ? '' : '. It is still getting used to you'}` : 'When you wear it'), L.length ? L.map(t => el('span', '', t)) : el('span', '', 'Nothing that you would notice'), done ? wearBtn(it, done) : null); };
export const wearBtn = (it, done) => home() && slotOf(it.design) && S.items.includes(it) ? btn('Wear it', () => { const s = free(it.design), was = put(it, s); sfx('set'); toast(`On${was ? `, and ${itemName(was)} is back on the shelf` : ''}. It will take a night to get used to you.`, 'good', 3600); done(); }) : null;
const total = () => { const R = sums(), out = []; for (const w in WHERE) { const L = Object.keys(STAT).filter(b => STAT[b].w === w && R[b] >= .05); if (L.length) out.push(h4(WHERE[w]), el('div', 'wsum', L.map(b => { const v = get(b) * 100, f = el('i'); f.style.width = Math.round(v / STAT[b].cap * 100) + '%'; return el('div', '', el('span', '', say(b, v)), el('div', 'meter', f)); }))); } const C = wearHooks.from(); if (C.length) out.push(h4('Not from your jewellery'), el('p', 'note', C.join('. ') + '.')); return out; };
const setLine = () => { const q = suites(), L = []; for (const m in q.M) if (q.M[m] > 2) L.push(`${q.M[m]} pieces in ${METALS[m].name.toLowerCase()}: what the ${METALS[m].name.toLowerCase()} does is ${Math.round((q.km(m) - 1) * 100)}% stronger.`); for (const g in q.G) if (q.G[g] > 2) L.push(`${q.G[g]} pieces with ${GEMS[g].name.toLowerCase()}: what the stones do is ${Math.round((q.kg(g) - 1) * 100)}% stronger.`); return L.length ? [h4('Matching sets'), ...L.map(t => el('p', 'note', t))] : []; };
const why = it => { const L = doing(it).filter(p => STAT[p.b]).sort((a, b) => b.v - a.v).slice(0, 4).map(p => `${madeOf(p)}: ${STAT[p.b].n.toLowerCase()}`); return [...new Set(L)].join(', '); };

export function dress(slot) {
  at = slot || ''; sheet('What you wear', () => { const n = order.filter(s => worn()[s]).length; return n ? `${n} of ${order.length} places` : 'Nothing yet'; }, draw => {
    const left = el('div', 'wleft', face()), right = el('div', 'wright'); left.dataset.k = 'A'; right.dataset.k = 'B';
    if (at) { // choosing something for one place
      const s = SLOT[at], q = worn()[at], L = S.items.filter(i => fitsIn(i.design, at)).sort((a, b) => sum(b) - sum(a)); right.append(el('div', 'whead', btn('Back', () => { at = ''; draw(); }), el('b', '', s.n), el('small', '', s.d))); if (q) right.append(el('div', 'wnow', pic.item(q.it), el('div', '', el('b', '', itemName(q.it)), ...lines(q.it).map(t => el('span', '', t)), settled(q) ? null : el('small', '', 'Half as strong until you have slept with it on'), home() ? btn('Take it off', () => { off(at); sfx('set'); draw(); }) : null)));
      if (!home()) right.append(empty('You can change at home, in front of the dress form.')); else if (!L.length) right.append(empty(q ? 'You have nothing else that goes here.' : 'You have nothing that goes here yet. Make something and keep it.')); else right.append(h4(q ? 'Wear something else' : 'What will it be?'), el('div', 'wlist', L.map(i => bt('wpick', () => { sfx('set'); const was = put(i, at); toast(`${itemName(i)}: on.${was ? ` ${itemName(was)} is back on the shelf.` : ''}${S.stat.woreOne ? '' : ' It will take a night to get used to you, and then it does all it can.'}`, 'good', S.stat.woreOne ? 2600 : 6000); S.stat.woreOne = 1; at = ''; draw(); }, pic.item(i), el('div', '', el('b', '', itemName(i)), ...lines(i, 5).map(t => el('span', '', t)), el('small', '', `${why(i)}. Worth ${itemValue(i).toLocaleString('en-GB')}`))))));
      return el('div', 'wear', left, right);
    }
    right.append(el('div', 'wslots', order.map(s => { const q = worn()[s], n = home() ? S.items.filter(i => fitsIn(i.design, s)).length : 0; return bt('wslot' + (q ? ' on' : ''), () => { sfx('click'); at = s; draw(); }, q ? pic.item(q.it) : el('i', 'wno'), el('div', '', el('small', '', SLOT[s].n), el('b', '', q ? itemName(q.it) : 'Nothing'), q && !settled(q) ? el('small', 'new', 'Half strength until tomorrow') : !q && n ? el('small', 'new', n > 1 ? `${n} things would go here` : 'One thing would go here') : null)); })));
    const T = total(); right.append(...(T.length ? [...T, ...setLine(), dark() && get('night') ? el('p', 'note', 'It is dark out, so all of it is a little stronger.') : null].filter(Boolean) : [el('p', 'note', 'Keep some of the things you make, and wear them. Every metal and every stone does something different for whoever has it on, and good work in a generous size does more of it. A new piece takes a night to get used to you.')])); return el('div', 'wear', left, right);
  }, { size: 'wide' });
}
const sum = it => alone(it).reduce((a, [b, v]) => a + v / STAT[b].cap, 0);
void item; void itemCell;
