// The spells for your work, for people, and for the garden and the house. Each of them is a button in the place where it is useful, and only once you know the spell.
// act(): for the buttons of a craft and for answers in a conversation. button(): for the windows.
import { S, GOOD, DESIGNS, noteBook, changed } from './state.js';
import { knows, power, spend, price } from './spells.js';
import { sk } from './skills.js';
import { btn, toast } from './ui.js';
import { sfx } from './audio.js';

export const more = {}; // the spells of the third circle for the work (circle3.js puts them in here)
export const cost = price; const enough = k => (S.mg?.mana || 0) >= cost(k), word = k => enough(k) ? `${cost(k)} mana, you have ${Math.floor(S.mg.mana)}` : `It takes ${cost(k)} mana, and you only have ${Math.floor(S.mg?.mana || 0)}`;
export const has = k => !!S.mg?.key && knows(k);
function pay(k, fn) { if (!has(k) || !spend(cost(k))) return false; sfx('glint'); fn(power(k)); changed('spell'); return true; }
export const cast = k => pay(k, () => { }); // a spell that is cast on a place
export const act = (k, t, fn, o = {}) => !has(k) ? [] : [{ t, label: t, note: o.why || word(k), off: !!o.why || !enough(k), key: o.key, code: o.code, fn: () => { pay(k, fn); } }];
export const button = (k, t, fn, o = {}) => !has(k) ? null : btn(t, () => { pay(k, fn); }, { off: !!o.why || !enough(k), note: o.why || o.note || word(k) });

// Clear eye: once for each rough stone. You see where the flaws are, so you can cut round them
export const eye = (s, draw) => s.heart || s.eye ? null : button('eye', 'Clear eye', p => { s.eye = 1; const c = s.clarity; s.clarity = Math.min(Math.max(c, .97), c + (.05 + .05 * (1 - c)) * p); toast('Now you can see every flaw in it, and you know how to cut round them.', 'good', 3600); draw(); }, { note: `${price('eye')} mana` });
// Green thumb: a whole day for one bed, once a day
export const thumb = (i, H, per, then) => { const b = Math.floor(i / per), T = (S.mg ||= {}).tb ||= {}, L = []; for (let j = b * per; j < (b + 1) * per; j++) { const p = H.plot(j); if (p.k && p.g < 1) L.push(j); } return button('thumb', 'Green thumb, for the whole bed', w => { T[b] = S.day; for (const j of L) { const p = H.plot(j), N = H.PLANT[p.k].need; p.g = Math.min(N?.f && !p.f ? Math.max(p.g, .25) : 1, p.g + 24 * w * Math.max(.6, H.speed(p, j)) / H.PLANT[p.k].h); } sfx('leaf'); toast('The whole bed grows a day older while you’re looking at it.', 'good', 3600); then(L); }, { why: T[b] === S.day ? 'This bed has had it today' : !L.length ? 'Everything in this bed is ripe' : '' }); };
// Wind-up: until the next morning
export const lasts = k => { const d = S?.day - (S?.mg?.[k] ?? -9); return d === 0 || d === 1 && sk('mhouse') > 0; }; // these stay for a day, and for two with a skill
export const wound = () => lasts('wound'); export const windK = () => wound() ? 1 + .25 * power('wind') : 1;
export const wind = draw => button('wind', 'Wind everything up', () => { S.mg.wound = S.day; changed('wear'); sfx('chirp'); toast('Everything with a spring in it ticks a little louder now.', 'good', 3600); draw?.(); }, { why: wound() ? 'It’s all wound up until tomorrow morning' : '' });
// Slow coal: half as much coal. Hearth: everybody who works for you is happier and a little faster. Quick hands: the next three pieces take less of the day
export const slowcoal = draw => button('slowcoal', 'Slow coal', () => { S.mg.coal = S.day; changed('engine'); sfx('ignite', .6); toast('The fire turns dark red and settles down. It needs only half as much coal now.', 'good', 4000); draw?.(); }, { why: lasts('coal') ? 'The fire is burning slowly already' : '' });
export const hearth = (draw, cheer) => button('hearth', 'Hearth', () => { S.mg.hearth = S.day; cheer(); changed('crew'); sfx('ignite', .5); toast('In every room where somebody works for you, it smells of apples and warm bread for a moment. They all look up and smile.', 'good', 5500); draw?.(); }, { why: lasts('hearth') ? 'They’re all warm and happy already' : '' });
export const quick = draw => button('quick', 'Quick hands', () => { S.mg.quick = 3; sfx('zap', .5); toast('Your fingers tingle. The next three pieces will take much less of the day.', 'good', 3600); draw?.(); }, { why: S.mg?.quick > 0 ? S.mg.quick > 1 ? `Your fingers still tingle, for ${S.mg.quick} more pieces` : 'Your fingers still tingle, for one more piece' : '' });
export const hurry = () => S.mg?.quick > 0 ? (S.mg.quick--, .4) : 1;
// Night watch: when you go to bed
export const canWatch = () => has('nightw') && S.mg.nw !== S.day, watched = () => !!S.mg && S.mg.nw === S.day;
export const watch = draw => button('nightw', 'Night watch', () => { S.mg.nw = S.day; sfx('chirp', .5); toast('Next door, the belts begin to run again.', 'good', 3600); draw?.(); }, { why: watched() ? 'The machines are running' : '' });
// Dream book: before you go to bed you choose a piece that you have made before
const TOP = .86, nameOf = d => DESIGNS[d]?.name;
export const dreams = () => Object.keys(S.book || {}).filter(d => nameOf(d) && S.book[d] >= .4 && S.book[d] < TOP).sort((a, b) => Math.abs(S.book[a] - GOOD) - Math.abs(S.book[b] - GOOD));
export function dreamt() { const d = S.mg?.dr; if (!d) return ''; delete S.mg.dr; const was = S.book[d] || 0; noteBook({ design: d, q: Math.min(TOP, was + .03 * power('dream')) }); const n = nameOf(d).toLowerCase(), v = Math.round(S.book[d] * 100); return was < GOOD && S.book[d] >= GOOD ? `You made the ${n} again and again in your dream, and now you know it by heart.` : `You made the ${n} again and again in your dream, and you remember how it went. Your best one counts as ${v} now.`; }
export const canDream = () => has('dream') && enough('dream') && dreams().length > 0;
export const setDream = d => pay('dream', () => { S.mg.dr = d; });
