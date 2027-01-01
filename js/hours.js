// Who is about, and when. S.hour runs from 6 in the morning to 30, which is 6 the next morning, and then the next day begins.
// So "is it late" is always a plain S.hour >= something, before and after midnight.
import { S, lvOf } from './state.js';
import { sk } from './skills.js';

const DAY = [7, 20]; // the shops
export const OUT = { bram: [6, 20], dorcas: [5, 20], agathe: [6, 21], gaunt: [7, 21], bettany: [6, 20], soraya: [7, 21], drake: [7, 21], capt: [7, 21], cook: [7, 21], juno: [7, 20], josse: [6, 23], tobit: [0, 24], wren: [5, 23], marrow: [20, 5], oona: [8, 20], aske: [8, 20] };
// Josse's round, always by one of the lamps: from this hour on, at x, z and facing that way. In the first days they wait for you outside the workshop.
export const ROUND = [
  { h: 5, at: [5.9, 3.8, -2.49], n: 'Market Square', g: 'Morning! I\u2019ve just put the last of the lamps out. I like the square at this time of day, before all the carts come in.' },
  { h: 9, at: [17.1, 43, 0], n: 'Tinker\u2019s Lane, by the library', g: 'I\u2019m cleaning the glass on this one. The chimneys here blacken it in no time.' },
  { h: 11.5, at: [-22.8, 83.9, 0], n: 'The Harbour', g: 'I eat my lunch down here when it\u2019s dry. The salt is hard on the lamps, so I look them over while I\u2019m at it.' },
  { h: 14, at: [10.3, -84.9, -Math.PI / 2], n: 'Guild Row', g: 'The guild likes its lamps polished, so I\u2019m up here most afternoons. How are you getting on?' },
  { h: 16.5, at: [-43.2, -3.9, .3], n: 'The Miners\u2019 Road', g: 'I fill the lamps on this road before the miners walk home. It gets very dark out here.' },
  { h: 19, at: [3.4, 38.7, -Math.PI / 2], n: 'Lantern Street', g: 'I\u2019m on my evening round, so I can\u2019t stop for long. But go on, what is it?' },
  { h: 21, at: [8.1, 65, 0], n: 'The Harbour, by the tavern', g: 'That\u2019s all of them lit. I\u2019ll sit down with Roz for a bit and then I\u2019m off to bed.' },
];
export const josseAt = () => /^(arrive|inside|dig|askband)$/.test(S.q.id) ? null : ROUND.filter(r => S.hour % 24 >= r.h).pop() || ROUND[0];
const WORD = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
// People who keep a shop or an office, and so put a board out when they leave.
export const KEEPS = { oona: 'Oona Merrit\u2019s glove shop', aske: 'The town archive', hesper: 'The Assay House', corwin: 'Corwin Ashe\u2019s tools', tamsin: 'The Commons Hall', ysolde: 'The Guild Hall', gaunt: 'The auction house', florian: 'Florian Ash\u2019s shop', nettie: 'Nettie Marsh\u2019s barrow', leonie: 'Leonie Pagett\u2019s book barrow', bettany: 'Bettany Reeve\u2019s flower cart', dorcas: 'The bakery', bram: 'The mine office', soraya: 'The Heron' };

export const hoursOf = k => OUT[k] || DAY;
export const outNow = (k, at = S.hour) => { if (k === 'josse' && S.q.id === 'arrive') return true; if (k === 'dilys' && S.pt9?.st === 2) return false; /* she is down there, and can't get out (tally.js) */ const [a, b] = hoursOf(k), h = at % 24; return a < b ? h >= a && h < b : h >= a || h < b; };
export const opens = k => `${WORD[hoursOf(k)[0] % 12]} in the ${hoursOf(k)[0] < 12 ? 'morning' : 'evening'}`;
export const opensAt = k => WORD[hoursOf(k)[0] % 12];
export const untilOpen = k => (hoursOf(k)[0] - S.hour % 24 + 24) % 24;
export const shopsShut = () => S.hour >= DAY[1] || S.hour < DAY[0];

// ---------- the sales at Gaunt & Daughters ----------
// One every third day. For somebody with the right skill, every third one of those is a grand sale. A friend of Lucian Gaunt gets a second sale on the same day.
export const SALE = 3, saleDay = (d = S.day) => d % SALE === 0, grandDay = (d = S.day) => !!sk('grand') && d % (SALE * 3) === 0;
const been = () => S.auc?.day === S.day ? S.auc.n || 1 : 0; // how many you have sat through today
export const salesLeft = () => saleDay() && S.hour < OUT.gaunt[1] ? Math.max(0, (lvOf('gaunt') > 2 ? 2 : 1) - been()) : 0;
export const nextSale = () => salesLeft() ? S.day : (Math.floor(S.day / SALE) + 1) * SALE;
export const inDays = d => d <= S.day ? 'today' : d === S.day + 1 ? 'tomorrow' : `in ${WORD[d - S.day] || d - S.day} days`;
// How many lots of your own there is room for in the next sale. The limit is for the whole day, and a second sale has room for two more.
export const ownLots = () => { const d = nextSale(); return (lvOf('gaunt') > 1 ? 5 : 3) + 2 * sk('fave') + (grandDay(d) ? 3 : 0) + (d === S.day && been() ? 2 - (S.auc.own || 0) : 0); };
