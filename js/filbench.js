// Filigree: who can do it, what it costs, and what happens to the piece. The patterns are in filwork.js, the work at the bench is in craft_filigree.js.
// Brokk Andvar teaches it once the great forge is burning (dun.js). After the first good piece he gives you his grandfather's draw plate, and from then on it can also be done at home.
// S.fil: { n: { pattern: how many good ones }, t: good ones altogether, k: patterns that you have found since, home: 1 }
import { S, changed, priceParts, itemName, upv } from './state.js';
import { DESIGNS } from './designs.js';
import { alloy } from './metal.js';
import { FPAT, FIRST, LATER, canFil, drawFil } from './filwork.js';
import { Filigree } from './craft_filigree.js';
import { badOf } from './mixes.js';
import { el, btn, crowns, toast, close, fmt } from './ui.js';
import { sfx } from './audio.js';
import { sheet, split, h4, empty, grid, itemCell, pic, note as page } from './panels.js';
import * as X from './skills.js';
import { clamp } from './core.js';

let G = null; export const bind = g => { G = g; G.filigree = open; };
const F = () => S.fil ||= { n: {}, t: 0, k: [] }, AT = [2, 4, 6, 9], HEART = 5; // a new pattern after so many good ones; and so many of one pattern until you know it by heart
export const learnt = () => !!S.dc?.fil, atHome = () => learnt() && !!S.fil?.home, known = () => [...FIRST, ...(S.fil?.k || [])];
const wire = d => clamp(Math.round(DESIGNS[d].mass * .1 * 10) / 10, 1, 40), byHeart = p => (S.fil?.n[p] || 0) >= HEART, heartQ = () => .82 + .02 * X.sk('fillay') + .01 * X.sk('fildraw') + .01 * X.sk('filheat');
// What the piece is like with the filigree on it. Good work makes it better; clumsy work can spoil it a little
const laid = (it, p, c, q) => ({ ...it, fg: { p, c }, sc: { ...it.sc, fil: Math.round(q * 1000) / 1000 }, q: Math.round(clamp(q >= .4 ? it.q + (1 - it.q) * .22 * (q - .4) / .6 : it.q - (.4 - q) * .12) * 1000) / 1000 });
const worth = it => priceParts(it).total;
const L0 = { it: null, p: 'scroll', b: null };

export function open(where) {
  const P = L0, all = S.items.filter(i => canFil(i) && !i.fg && !DESIGNS[i.design].apart), back = () => where === 'dun' ? G.toDun('forge') : G.toShop('bench'); if (!all.includes(P.it)) P.it = all.sort((a, b) => worth(b) - worth(a))[0] || null; if (!known().includes(P.p)) P.p = FIRST[0];
  sheet('Filigree', 'Twisted wire and grains, laid on a piece that is finished', draw => {
    const it = P.it, need = it ? wire(it.design) : 0, bars = S.ingots.filter(b => !b.ps && !badOf(b.comp)), cold = b => where !== 'dun' && alloy(b.comp).mp > upv('torch'), fits = b => it && b.mass >= need - .05 && !cold(b); if (!P.b || !bars.includes(P.b) || !fits(P.b)) P.b = bars.filter(fits).sort((a, b) => score(b, it) - score(a, it))[0] || null;
    const ok = it && P.b, v0 = it ? worth(it) : 0, v = q => worth(laid(it, P.p, P.b.comp, q)), n = S.fil?.n[P.p] || 0, go = () => ({ it, p: P.p, b: P.b, need, where, back });
    return split(el('div', '', h4('Which piece'), all.length ? grid(...all.map(i => itemCell(i, () => { P.it = i; draw(); }, i === it ? 'on' : ''))) : empty(S.items.some(i => canFil(i)) ? 'All the pieces that have room for it carry filigree already.' : 'You have nothing with room for it. It needs a smooth plate or a band: a plain ring, a signet, a bangle, a medallion, a bowl, a crown.'),
      h4('Which pattern'), grid(...known().map(k => { const c = el('canvas'); c.width = c.height = 150; drawFil(c, k); const q = el('button', 'cell' + (k === P.p ? ' on' : ''), c, el('b', '', FPAT[k].n), el('small', '', byHeart(k) ? 'By heart' : `Up to ${Math.round(32 * FPAT[k].k)}% more for the work`)); q.onclick = e => { e.stopPropagation(); sfx('click'); P.p = k; draw(); }; return q; })),
      h4('Wire from which bar'), bars.length ? grid(...bars.map(b => { const q = el(fits(b) ? 'button' : 'div', 'cell ' + (b === P.b ? 'on' : fits(b) ? '' : 'lock'), pic.bar(b), el('b', '', alloy(b.comp).name), el('small', '', cold(b) ? 'Too hard for your torch' : `${b.mass.toFixed(0)} grams`)); if (fits(b)) q.onclick = e => { e.stopPropagation(); sfx('click'); P.b = b; draw(); }; return q; })) : empty('You need a bar for the wire.')),
    el('div', '', ok ? el('div', 'bigpic', pic.item(laid(it, P.p, P.b.comp, .9))) : null, el('div', 'bigv', FPAT[P.p].n), el('p', 'note', FPAT[P.p].d), it ? stat('Uses', `${need} grams of wire`) : null, it ? stat('Worth now', crowns(v0)) : null, ok ? stat('Worth afterwards', `${fmt(v(.45))} to ${crowns(v(.95))}`) : null, n ? stat('Good ones so far', String(n)) : null,
      el('div', 'acts', btn('Start work', () => { close(true); start(go()); }, { pri: 1, key: 'E', code: 'KeyE', off: !ok }), byHeart(P.p) ? btn(`By heart: ${Math.round(heartQ() * 100)}, worth ${ok ? fmt(v(heartQ())) : ''}`, () => { close(true); finish(go(), heartQ(), 1); }, { off: !ok }) : null), byHeart(P.p) ? null : el('p', 'note', `After ${HEART - n} more good ${HEART - n > 1 ? 'ones' : 'one'} in this pattern, you will know it by heart.`)));
  });
}
const stat = (a, b) => el('div', 'stat', el('span', '', a), el('span', '', b));
const score = (b, it) => { const a = alloy(b.comp), c = alloy(it.comp), d = Math.abs(a.c[0] - c.c[0]) + Math.abs(a.c[1] - c.c[1]) + Math.abs(a.c[2] - c.c[2]); return d * 2 + a.grade * .3 + ((b.comp.au || 0) > .5 && (it.comp.au || 0) < .3 ? 1.5 : 0); }; // a wire that stands out against the piece
function start(o) {
  const { it, p, b } = o; let v0 = worth(it); G.stage(() => new Filigree({ it, al: alloy(it.comp), wal: alloy(b.comp), wc: { ...b.comp }, wname: alloy(b.comp).name.toLowerCase().split(',')[0], p, home: o.where !== 'dun', name: itemName(it), sk: X.sk, describe: r => { const v = worth(laid(it, p, b.comp, r.q)); return v >= v0 ? `It was worth ${fmt(v0)}. Now it is worth ${crowns(v)}.` : `It was worth ${fmt(v0)}, and now it is only worth ${crowns(v)}.`; },
    onCancel: begun => { if (!begun) return o.back(); sheet('Put it down?', 'The piece is unharmed. You keep the bar as well, but you will have to start this again.', () => el('div', 'acts', btn('Keep working', () => close(), { pri: 1 }), btn('Put it down', () => { close(true); o.back(); })), { size: 'small' }); }, onDone: r => finish(o, r.q) }));
}
function finish(o, q, heart) {
  const { it, p, b, need } = o, f = F(), n = laid(it, p, { ...b.comp }, q); Object.assign(it, { fg: n.fg, sc: n.sc, q: n.q }); b.mass = Math.round((b.mass - need) * 10) / 10; if (b.mass < 1) S.ingots = S.ingots.filter(k => k !== b); L0.it = null; X.gain(Math.round(X.XP.make(it.design, q) * .5)); S.stat.fil = (S.stat.fil || 0) + 1; G.clock(heart ? .3 : .5); changed('stock');
  const good = q >= .72; let news = null; if (good && !heart) { f.n[p] = (f.n[p] || 0) + 1; f.t++; if (f.n[p] === HEART) toast(`You could lay ${FPAT[p].n.toLowerCase()} with your eyes shut now. From now on you can do this pattern by heart.`, 'good', 7000); const k = AT.indexOf(f.t), id = LATER[k]; if (id && !f.k.includes(id)) { f.k.push(id); news = id; } }
  G.save(); if (heart) { sfx('good'); toast(`${itemName(it)}: judged ${Math.round(it.q * 100)}, worth ${crowns(worth(it))}.`, 'good', 5000); return o.where === 'dun' ? open('dun') : open('bench'); }
  const gift = good && !f.home && o.where === 'dun'; if (gift) f.home = 1; return Promise.resolve(o.back()).then(() => { if (news) toast(`There was a bit of wire left, and you played with it. That turned into a new pattern: ${FPAT[news].n.toLowerCase()}.`, 'good', 8000); if (gift) G.filGift?.(); });
}