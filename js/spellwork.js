// The spells for your work, for people, and for the garden and the house. Each of them is a button in the place where it is useful, and only once you know the spell.
// act(): for the buttons of a craft and for answers in a conversation. button(): for the windows.
import { S, GOOD, DESIGNS, noteBook, changed } from './state.js';
import { knows, power, spend, price } from './spells.js';
import { btn, toast } from './ui.js';
import { sfx } from './audio.js';

const cost = price, enough = k => (S.mg?.mana || 0) >= cost(k), word = k => enough(k) ? `${cost(k)} mana, you have ${Math.floor(S.mg.mana)}` : `It takes ${cost(k)} mana, and you only have ${Math.floor(S.mg?.mana || 0)}`;
export const has = k => !!S.mg?.key && knows(k);
function pay(k, fn) { if (!has(k) || !spend(cost(k))) return false; sfx('glint'); fn(power(k)); changed('spell'); return true; }
export const act = (k, t, fn, o = {}) => !has(k) ? [] : [{ t, label: t, note: o.why || word(k), off: !!o.why || !enough(k), key: o.key, code: o.code, fn: () => { pay(k, fn); } }];
export const button = (k, t, fn, o = {}) => !has(k) ? null : btn(t, () => { pay(k, fn); }, { off: !!o.why || !enough(k), note: o.why || word(k) });

// Clear eye: once for each rough stone. You see where the flaws are, so you can cut round them
export const eye = (s, draw) => s.heart || s.eye ? null : button('eye', 'Look at it with the clear eye', p => { s.eye = 1; const c = s.clarity; s.clarity = Math.min(Math.max(c, .97), c + (.05 + .05 * (1 - c)) * p); toast('Now you can see every flaw in it, and you know how to cut round them.', 'good', 3600); draw(); });
// Green thumb: a whole day for one bed, once a day
export const thumb = (i, H, per, then) => { const b = Math.floor(i / per), T = (S.mg ||= {}).tb ||= {}, L = []; for (let j = b * per; j < (b + 1) * per; j++) { const p = H.plot(j); if (p.k && p.g < 1) L.push(j); } return button('thumb', 'Green thumb, for the whole bed', w => { T[b] = S.day; for (const j of L) { const p = H.plot(j); p.g = Math.min(1, p.g + 24 * w * Math.max(.6, H.speed(p, j)) / H.PLANT[p.k].h); } sfx('leaf'); toast('The whole bed grows a day older while you’re looking at it.', 'good', 3600); then(L); }, { why: T[b] === S.day ? 'This bed has had it today' : !L.length ? 'Everything in this bed is ripe' : '' }); };
// Wind-up: until the next morning
export const wound = () => S?.mg?.wound === S?.day; export const windK = () => wound() ? 1 + .25 * power('wind') : 1;
export const wind = draw => button('wind', 'Wind everything up', () => { S.mg.wound = S.day; changed('wear'); sfx('chirp'); toast('Everything with a spring in it ticks a little louder now.', 'good', 3600); draw?.(); }, { why: wound() ? 'It’s all wound up until tomorrow morning' : '' });
// Dream book: before you go to bed you choose a piece that you have made before
const TOP = .86, nameOf = d => DESIGNS[d]?.name;
export const dreams = () => Object.keys(S.book || {}).filter(d => nameOf(d) && S.book[d] >= .4 && S.book[d] < TOP).sort((a, b) => Math.abs(S.book[a] - GOOD) - Math.abs(S.book[b] - GOOD));
export function dreamt() { const d = S.mg?.dr; if (!d) return ''; delete S.mg.dr; const was = S.book[d] || 0; noteBook({ design: d, q: Math.min(TOP, was + .03 * power('dream')) }); const n = nameOf(d).toLowerCase(), v = Math.round(S.book[d] * 100); return was < GOOD && S.book[d] >= GOOD ? `You made the ${n} again and again in your dream, and now you know it by heart.` : `You made the ${n} again and again in your dream, and you remember how it went. Your best one counts as ${v} now.`; }
export const canDream = () => has('dream') && enough('dream') && dreams().length > 0;
export const setDream = d => pay('dream', () => { S.mg.dr = d; });
