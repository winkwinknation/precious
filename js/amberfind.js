// What you do with a block of amber once it is out of the rock (amber.js): the museum gets the first of each kind if you like, or you have it cut into stones, or you sell it whole.
import { S, earn, changed } from './state.js';
import { warm } from './folk.js';
import { gain, XP } from './skills.js';
import { el, btn, close, crowns, toast, panel } from './ui.js';
import { sfx } from './audio.js';
import { bind, IN, KINDS } from './amber.js';

const given = () => (S.dm ||= {}).ag ||= {}, left = () => KINDS.filter(k => !given()[k]).length, low = k => IN[k].charAt(0).toLowerCase() + IN[k].slice(1);
const STATE = c => !c ? 'There isn\u2019t a single crack in it.' : c < 3 ? `It has ${c === 1 ? 'one crack' : 'two cracks'} in it.` : 'It has a lot of cracks in it.';
export function found(m, q) {
  gain(XP.favour); changed('own'); const has = !!given()[q.k], gift = Math.round(q.worth * .5 / 100) * 100, done = f => () => { close(true); f(); m.o.onSave?.(); };
  const cut = () => { const n = q.cr > 3 ? 2 : 3; for (let i = 0; i < n; i++) { const g = m.gemFor(1, 'amber', 0, Math.random); g.ct = Math.round((17 + Math.random() * 9) * 10) / 10; g.clarity = Math.max(.5, .97 - .06 * q.cr - Math.random() * .04); g.col = Math.max(g.col, .72); m.o.onGem?.(g); } toast(`${n === 2 ? 'Two' : 'Three'} very large pieces of amber.`, 'good', 5000); };
  const give = () => { given()[q.k] = 1; earn(gift); warm('philippa', 10); S.rep.commons += 2; sfx('quest'); toast(left() ? `The men carry it up for you, wrapped in a coat. Philippa Orme sends you ${crowns(gift)}, and your name is on the label.` : `That was the last one! Philippa Orme has all eight now. She sends you ${crowns(gift)}, and ${crowns(40000)} from the city on top of it.`, 'good', 9000); if (!left()) earn(40000); };
  const sell = () => { earn(q.worth); sfx('coin'); toast(`The men carry it up for you, and a collector pays you ${crowns(q.worth)}.`, 'coin', 6000); };
  const opt = (t, d, b) => el('div', 'row', el('div', '', el('b', '', t), el('small', '', d)), el('span'), b);
  panel(IN[q.k], 'A whole block of amber', el('div', '', el('p', '', `You lift it out and hold your lamp behind it. ${IN[q.k]}, and it looks as if it had sat down there this morning. ${STATE(q.cr)}`), el('div', 'rows',
    has ? null : opt('Give it to the museum', `Philippa Orme would like one of each kind. She has ${8 - left()} of 8. She pays ${crowns(gift)}, and people will hear of it.`, btn('Give it to her', done(give), { pri: 1 })),
    opt('Have it cut into stones', `You get ${q.cr > 3 ? 'two' : 'three'} pieces of about 20 carats, for your own jewellery.`, btn('Cut it up', done(cut), { pri: has })),
    opt('Sell it whole', 'There are people who put this kind of thing on their mantelpiece.', btn(`Sell it, ${crowns(q.worth)}`, done(sell))))), { size: 'mid', noClose: true });
}
bind(found);
