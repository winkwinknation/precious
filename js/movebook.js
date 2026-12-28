// What you've found out about the things that fight you: every blow that you know by now, what it looks like before it comes, and what helps against it.
import { S } from './state.js'; import { el, btn, close } from './ui.js'; import { input } from './core.js';
import * as Mv from './moves.js'; import { FOE } from './beasts.js'; import { ARMS } from './arms.js'; import { fighting } from './wear.js';

let P = null; export const bind = p => { P = p; };
const name = k => FOE[k]?.n || k, N = ['no', 'one', 'two', 'three', 'four', 'five'], known = k => Object.keys(Mv.MV[k]).filter(id => Mv.learnt(k, id));
const line = (a, b, t, x) => el('div', 'mvl', Mv.icon(a), el('div', '', el('b', '', b), el('p', '', t), x || null));
function one(k, back) {
  const T = Mv.MV[k], L = known(k), left = Object.keys(T).length - L.length;
  P.sheet(name(k), Mv.all(k) ? 'You know every blow of this one, and you hit it harder for it' : `${L.length} of its ${Object.keys(T).length} blows`, () => [...L.map(id => line(T[id].a, T[id].n, T[id].how, el('small', '', `${Mv.DO[T[id].a]}. ${Mv.sure(k, id) ? 'You\u2019ve got this one.' : `You\u2019ve done it right ${['never', 'once', 'twice'][Mv.know(k, id)[0]] || 'often'}.`}`))), left ? el('p', 'note', `There ${left === 1 ? 'is' : 'are'} ${N[left] || left} more that you haven\u2019t worked out yet. Do the right thing once, or be hit by it often enough, and you know it.`) : null], { back: () => show(back) });
}
export function show(back) {
  const w = fighting().w, d = w?.design, L = Mv.met().filter(k => known(k).length).sort((a, b) => (Mv.BOSSES.includes(a) ? 1 : 0) - (Mv.BOSSES.includes(b) ? 1 : 0)), tap = input.touch ? 'Tap Dig' : 'Click';
  P.sheet('How they fight', `${Mv.count()} ${Mv.count() === 1 ? 'blow' : 'blows'} that you know by now`, () => [
    el('p', '', d && ARMS[d]?.w?.bow ? 'You fight with a crossbow. Every bolt counts as a heavy blow.' : `${tap} for a light blow. Hold it down for a heavy one, and let go. ${d ? `${ARMS[d].name}: ${Mv.RSAY[d] || Mv.RSAY.axe}` : 'You have no weapon with you at the moment, so it\u2019s the pick.'}`),
    P.h4('What the marks mean'), ...Object.keys(Mv.WHY).map(a => line(a, Mv.DO[a], Mv.WHY[a])),
    el('p', 'note', 'Whoever has lost its balance can\u2019t do anything for a while. Your first heavy blow after that counts for much more than any other.'),
    L.length ? P.h4('What you know about them') : null, L.length ? P.rows(...L.map(k => P.row(name(k), known(k).map(id => Mv.MV[k][id].n).join(', ') + (known(k).length < Object.keys(Mv.MV[k]).length ? ', and there\u2019s more' : '.'), null, btn('Look', () => { close(true); one(k, back); })))) : null], back ? { back } : {});
}
export const row = back => Mv.met().length || S.seen.beast ? P.row('How they fight', `${Mv.count()} ${Mv.count() === 1 ? 'blow' : 'blows'} in your notes, and what helps against ${Mv.count() === 1 ? 'it' : 'them'}.`, null, btn('Open', () => { close(true); show(back); })) : null;
