// Who is about, and when. S.hour runs from 6 in the morning to 30, which is 6 the next morning, and then the next day begins.
// So "is it late" is always a plain S.hour >= something, before and after midnight.
import { S } from './state.js';

const DAY = [7, 20]; // the shops
export const OUT = { bram: [6, 20], dorcas: [5, 20], agathe: [6, 21], gaunt: [7, 21], bettany: [6, 20], soraya: [7, 21], drake: [7, 21], josse: [6, 23], tobit: [0, 24], wren: [5, 23], marrow: [20, 5] };
const WORD = ['twelve', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven'];
// People who keep a shop or an office, and so put a board out when they leave.
export const KEEPS = { hesper: 'The Assay House', corwin: 'Corwin Ashe\u2019s tools', tamsin: 'The Commons Hall', ysolde: 'The Guild Hall', gaunt: 'The auction house', florian: 'Florian Ash\u2019s shop', nettie: 'Nettie Marsh\u2019s barrow', bettany: 'Bettany Reeve\u2019s flower cart', dorcas: 'The bakery', bram: 'The mine office', soraya: 'The Heron' };

export const hoursOf = k => OUT[k] || DAY;
export const outNow = (k, at = S.hour) => { if (k === 'josse' && S.q.id === 'arrive') return true; const [a, b] = hoursOf(k), h = at % 24; return a < b ? h >= a && h < b : h >= a || h < b; };
export const opens = k => `${WORD[hoursOf(k)[0] % 12]} in the ${hoursOf(k)[0] < 12 ? 'morning' : 'evening'}`;
export const opensAt = k => WORD[hoursOf(k)[0] % 12];
export const untilOpen = k => (hoursOf(k)[0] - S.hour % 24 + 24) % 24;
export const shopsShut = () => S.hour >= DAY[1] || S.hour < DAY[0];
