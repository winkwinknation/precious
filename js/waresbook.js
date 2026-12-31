// The pages of a merchant: today's prices, what is in the lock-up, the carts that are on the road. And talking a price down. The rules are in wares.js.
import { S, changed } from './state.js';
import { el, btn, fmt, crowns, close, toast, thumb } from './ui.js';
import * as P from './panels.js';
import * as W from './wares.js';
import { WARE, HARB, kin } from './wares.js';
import { loadCart, goods } from './loadwork.js';
import { short } from './people.js';
import { sfx } from './audio.js';
import { THREE } from './core.js';
import { gain } from './skills.js';
import { warm } from './folk.js';
import { Builder } from './world.js';

let G = null, tab = 'market', cur = null; const K = P.kit, nm = k => WARE[k].n.toLowerCase(), day = h => h < 20 ? `${Math.max(1, Math.round(h))} hours` : `${(h / 24).toFixed(1).replace('.0', '')} days`;
export const pic = k => thumb('ware:' + k, () => goods(k), { y: .5, k: 1.3 });
const nick = k => k === 'roz' ? 'Roz' : short(k), word = u => u < .84 ? 'Very cheap today' : u < .95 ? 'A bit cheaper than usual' : u < 1.06 ? 'About what it always costs' : u < 1.17 ? 'A bit dearer than usual' : 'Very dear today';
const where = k => { const D = HARB.filter(p => W.taste(k, p) > 1).map(kin), C = HARB.filter(p => W.taste(k, p) < 1).map(kin), and = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' and ' + L.at(-1) : L[0]; return `${D.length ? `They pay well for it in ${and(D)}. ` : ''}${C.length ? `It’s cheap in ${and(C)}.` : ''}`; };

// ---------- talking the price down: whoever is selling has a reason to, and you have to find out what it is ----------
const SELLER = [
  { n: 'A skipper', say: ['The tide turns in an hour, and I’ve still got the whole hold full.', 'I’ve been lying here since Monday. I pay for every night at this quay.'], best: 0 }, { n: 'A carter', say: ['It’s good stuff. My brother makes it, and he knows what he’s doing.', 'Look at it, take it in your hand. You won’t find anything better this week.'], best: 1 },
  { n: 'A trader from Tamar', say: ['I’ve got thirty more of them outside. I don’t know who’s going to buy all that.', 'I always sell to the same people. I like it when I don’t have to look for somebody new.'], best: 2 }, { n: 'An old woman with a handcart', say: ['Everybody only ever asks me what it costs. Nobody asks how I am.', 'I’ve walked eleven miles with this. My feet have already gone home.'], best: 3 },
], HOW = [['Say that you’ll take it off the quay right away', 'Right now? You’d save me another night here. All right, I’ll come down a bit.'], ['Praise it, and ask how it was made', 'You’ve got an eye for it! For somebody who understands it, I’ll make a better price.'], ['Say that you’ll come back every week', 'Every week? Then let’s not argue about a few crowns.'], ['Offer them a chair and something hot to drink', 'That’s kind of you. Do you know what? Give me a bit less for it. You’re a good soul.']], NO = ['No. That’s the price, and it’s a fair one.', 'That’s what they all say. No, I’m sorry.', 'And what has that got to do with the price?'];
function haggle(k) {
  const i = (S.day * 7 + W.WK.indexOf(k) * 5) % SELLER.length, q = SELLER[i], who = { n: q.n, role: '', pitch: [.9, .95, 1.05, 1.1][i] }, done = (t, good) => { W.heard(k, good); if (good) { sfx('good'); gain(6); } G.say(who, t, [{ t: good ? 'Thank you' : 'As you like', fn: () => { close(true); book('market', k); } }]); }, L = [0, 1, 2, 3].filter(x => x !== (q.best + 1 + (S.day + i) % 3) % 4);
  close(true); G.say(who, q.say[S.day % 2], L.map(x => ({ t: HOW[x][0], fn: () => done(x === q.best ? HOW[x][1] : NO[(S.day + x) % 3], x === q.best) })));
}

// ---------- the book ----------
const LU = () => S.hm === 'trade' ? 'storehouse' : 'lock-up', TABS = () => W.pupil() && W.mw().les === 'load' ? [['road', 'Carts']] : [['market', 'Prices today'], ['wish', 'Who needs what'], ['store', G.cur?.def?.id === 'whouse' ? 'In the warehouse' : 'In the ' + LU()], ['road', 'Carts']];
export function book(t, k) {
  if (t) tab = t; if (k) cur = k; if (!TABS().some(q => q[0] === tab)) tab = TABS()[0][0]; W.tick();
  P.sheet(G.cur?.def?.id === 'whouse' ? 'Your warehouse' : W.own() ? 'Your ' + LU() : 'Gaunt’s lock-up', () => `${W.full()} of ${W.cap()} in the store. ${crowns(S.money)}.`, draw => [el('div', 'chips', TABS().map(([id, n]) => btn(n, () => { tab = id; cur = null; draw(); }, { pri: id === tab }))), ...{ market, store, wish, road }[tab](draw)], { size: 'wide' });
}
function side(k, draw) {
  const n = W.have(k), e = S.mw.st[k], most = Math.max(0, W.most(k)), five = Math.min(5, most), u = W.usual(k), buy = m => { const [x, c] = W.buy(k, m); sfx('coin'); toast(`${W.count(k, x)} for ${crowns(c)}.`); draw(); }, sell = m => { const c = W.sell(k, m); sfx('coins'); toast(`Sold for ${crowns(c)}.`, 'good'); draw(); };
  return el('div', 'gside', el('div', 'bigpic', pic(k)), P.h4(WARE[k].n), P.rows(P.row('Today', word(u), crowns(W.buyAt(k))), P.row('In other harbours', where(k) || 'Much the same as here.'), n ? P.row('You have', `You paid about ${crowns(Math.round(e.c))} for each`, fmt(n)) : null),
    el('div', 'acts', btn(`Buy one (${crowns(W.buyAt(k))})`, () => buy(1), { off: !most }), five > 1 ? btn(`Buy ${five}`, () => buy(five), { pri: 1 }) : null, most > 5 ? btn(`Buy ${most}`, () => buy(most)) : null, W.asked(k) ? null : btn('Haggle', () => haggle(k))), n ? el('div', 'acts', btn(`Sell one (${crowns(W.sellAt(k))})`, () => sell(1)), n > 1 ? btn(`Sell all ${n} (${crowns(W.worth(k, n))})`, () => sell(n), { pri: 1 }) : null) : null);
}
const market = draw => { const L = W.goods(), nx = W.nextStep(); return [P.split(el('div', '', P.grid(...L.map(k => K.cell(pic(k), WARE[k].n, `${fmt(W.buyAt(k))} crowns`, W.have(k) ? String(W.have(k)) : null, () => { cur = k; draw(); }, k === cur ? 'on' : ''))), nx ? el('p', 'note', `Once you’ve earned ${crowns(nx)} with trading, people will offer you dearer goods. So far it’s ${crowns(Math.floor(S.mw.pr))}.`) : null), cur && L.includes(cur) ? side(cur, draw) : el('div', 'gside', P.empty('Choose something to buy or sell it. The prices change every day.')))]; };
const more = draw => W.own() ? [P.h4('More room, and better carts'), P.kit.upRows(['mrack', 'mcart', 'mtwo'].filter(k => k !== 'mtwo' || W.step() > 2), draw, {}, 'gaunt')] : [];
const store = draw => { const L = Object.keys(S.mw.st); return [...things(L, draw), ...more(draw)]; }, things = (L, draw) => { return L.length ? [P.split(P.grid(...L.map(k => K.cell(pic(k), WARE[k].n, `${S.mw.st[k].n} ${W.unit(k, S.mw.st[k].n)}`, null, () => { cur = k; draw(); }, k === cur ? 'on' : ''))), cur && S.mw.st[cur] ? side(cur, draw) : el('div', 'gside', P.empty('Choose something to sell it.')))] : [P.empty(`The ${LU()} is empty.`)]; };
const wish = draw => { const L = W.asks(); return L.length ? [el('p', 'note', 'They pay more than the market, but only today.'), P.rows(...L.map(q => P.row(`${W.count(q.k, q.n)} for ${nick(q.w)}`, `You have ${W.have(q.k)}.`, crowns(W.askPay(q)), btn('Bring it over', () => { const c = W.bring(q); if (c) { sfx('coins'); warm?.(q.w, 1); toast(`${nick(q.w)} pays ${crowns(c)}.`, 'good'); } draw(); }, { off: W.have(q.k) < q.n, pri: W.have(q.k) >= q.n }))))] : [P.empty('Nobody needs anything today. Ask again tomorrow.')]; };
const road = draw => {
  const m = S.mw, now = W.now(), A = m.go.map(e => P.row(`A cart to ${kin(e.to)}`, e.L.map(([k, n]) => W.count(k, n)).join(', ') + '.', `Back in ${day(e.t - now)}`)), l = m.last, les = W.pupil() && m.les === 'load'; if (les) return [el('p', 'note', 'Gaunt’s carter is waiting behind the house. He wants to be on the road to Sarn before noon.'), el('div', 'acts', btn('Load the cart', () => trial(), { pri: 1 }))];
  return [A.length ? P.rows(...A) : null, l ? P.rows(P.row(`The last cart, from ${kin(l.to)}`, `It brought back ${brought(l)}. ${l.q > .85 ? 'Everything arrived in one piece.' : l.q > .6 ? 'Some of it was a bit crushed.' : 'A lot of it was broken.'}`, sum9(l))) : null, W.busy() ? el('p', 'note', W.lv('second') ? 'Both your carts are on the road. When one of them is back, you can send it off again.' : 'Your carter is on the road. When he’s back, you can send him off again.') : W.full() ? P.rows(...HARB.map(p => P.row(kin(p), `There and back in ${day(W.hours(p))}. ${Object.keys(m.st).some(k => W.taste(k, p) > 1) ? `They’re short of ${Object.keys(m.st).filter(k => W.taste(k, p) > 1).map(nm).join(' and ')} there.` : 'They aren’t short of anything that you have.'}`, null, btn('Load for ' + kin(p), () => plan(p))))) : P.empty(`There’s nothing in the ${LU()} that you could send.`)].filter(Boolean);
};
// what goes on the cart, and what comes back
function plan(p) {
  const L = {}; let back = null, left = W.load(); for (const k of Object.keys(S.mw.st).sort((a, b) => W.taste(b, p) - W.taste(a, p))) { if (W.taste(k, p) < 1) continue; const n = Math.min(left, W.have(k)); if (n) { L[k] = n; left -= n; } } const sum = () => Object.values(L).reduce((a, n) => a + n, 0);
  P.sheet(`A cart to ${kin(p)}`, () => `${sum()} of ${W.load()} on the cart. There and back in ${day(W.hours(p))}.`, draw => [P.h4('What you send'), P.rows(...Object.keys(S.mw.st).map(k => P.row(WARE[k].n, `Here you’d get ${crowns(W.sellAt(k))}, there about ${crowns(Math.round(W.portAt(k, p) * .9))}.`, `${L[k] || 0} of ${W.have(k)}`, el('div', 'acts', btn('Less', () => { L[k] = Math.max(0, (L[k] || 0) - 1); draw(); }, { off: !L[k] }), btn('More', () => { L[k] = (L[k] || 0) + 1; draw(); }, { off: sum() >= W.load() || (L[k] || 0) >= W.have(k) }))))), P.h4('What the carter buys there with the money'), el('div', 'chips', btn('Nothing, only bring the money', () => { back = null; draw(); }, { pri: !back }), W.goods().filter(k => W.taste(k, p) < 1).map(k => btn(`${WARE[k].n} (${crowns(Math.round(W.portAt(k, p)))}, here ${crowns(W.sellAt(k))})`, () => { back = k; draw(); }, { pri: back === k }))), el('div', 'acts', btn('Load the cart', () => { const A = Object.entries(L).filter(([, n]) => n); close(true); load(A, q => { const e = W.send(p, A, q, back); if (!e) return; gain(10); toast(`The cart is on its way to ${kin(p)}. It will be back in ${day(W.hours(p))}.`, 'good', 6000); G.save(); }); }, { pri: 1, off: !sum() }), btn('Back', () => book('road')))], { size: 'wide' });
}
// at most twelve pieces go through your hands. When there are more, each of them stands for several
function load(A, done) { const all = A.flatMap(([k, n]) => Array(n).fill(k)), n = Math.min(12, all.length), L = Array.from({ length: n }, (_, i) => all[Math.floor((i + .5) * all.length / n)]), m = S.mw; loadCart(G.cur, L, { heart: m.n > 4 ? Math.min(.92, (m.sum || 0) / m.n) : 0, done }); }
const trial = () => { close(true); loadCart(G.cur, ['soap', 'candle', 'salt', 'crock', 'fish', 'salt', 'crock', 'rope', 'fish', 'salt'], { sub: 'For Lucian Gaunt', done: q => { S.mw.tr = q; changed('own'); toast(q > .44 ? 'The carter nods and climbs up. Go and tell Gaunt.' : 'The carter shakes his head and takes everything down again. Try it once more.', q > .44 ? 'good' : 'bad', 6000); } }); };
export function use(id) { if (id === 'prices') book('market'); else if (id === 'goods') book('store'); else if (id === 'wish') book('wish'); else if (id === 'cart') book('road'); }
// what lies on the rack in the room
export function stock9(I) {
  if (I.H?.stock9) return I.H.stock9(I);
  const hi = S.up?.mrack ? 5 : 3, MX = hi * 8, st = Object.entries(S.mw?.st || {}).sort((a, b) => b[1].n - a[1].n), key = hi + st.map(([k, e]) => k + e.n).join(); if (I.sw9 === key) return; I.sw9 = key; if (I.gw9) { I.scene.remove(I.gw9); I.gw9.traverse(o => o.geometry?.dispose?.()); I.gw9 = null; } const g = I.gw9 = new THREE.Group(); let i = 0; for (const [k, e] of st) for (let n = 0; n < Math.min(Math.ceil(e.n / (W.cap() / MX)), 12) && i < MX; n++) { const wide = ['crate', 'bale'].includes(WARE[k].sh); if (wide && i % 8 === 7) i++; if (i >= MX) break; const m = goods(k), c = i % 8 + (wide ? .5 : 0); m.position.set(-3.62, [.235, .835, 1.455, 1.935, 2.38][Math.floor(i / 8)], -1.32 + c * .4); m.rotation.y = PI2; g.add(m); i += wide ? 2 : 1; } I.scene.add(g);
}
const brought = l => [l.left > 0 ? crowns(l.left) : '', l.n ? W.count(l.back, l.n) : ''].filter(Boolean).join(' and ') || 'nothing at all', sum9 = l => { const v = Math.round(l.gain + (l.home || 0)); return `About ${crowns(Math.abs(v))} ${v < 0 ? 'lost' : 'earned'}`; };
const PI2 = Math.PI / 2; void Builder;
export function bind(g) { G = g; W.hooks.home.push(r => { sfx('coins'); toast(`Your cart is back from ${kin(r.to)}, with ${brought(r)}.`, r.gain + r.home >= 0 ? 'good' : 'bad', 6000); }); }