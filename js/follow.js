// The quest at the top right of the screen: the main story, or whichever one was picked in the ledger (S.q.pin).
import { S } from './state.js';
import { CAST } from './people.js';
import { goal as main } from './story.js';
import { outNow, opens } from './hours.js';
import { home, door as homeDoor } from './dwell.js';
let G = null, SRC = [], last = null, at = 0;
export const bind = (g, src) => { G = g; SRC = src; };
// Everything that is going on besides the main story: { t: name, s: next step, at: who or where, src: where it comes from, id }
export const tasks = () => SRC.flatMap(([src, f]) => f().map(q => ({ ...q, src, at: q.at || 'manor' })));
const same = (a, q) => a.src === q.src && (a.id || q.id ? a.id === q.id : a.t === q.t);
// A row of tasks from the same person counts as one quest: when one of them is done, the next one takes its place.
const find = (a, L) => L.find(q => same(a, q)) || (a.id ? null : L.find(q => q.src === a.src && q.at === a.at)) || null;
export const is = q => { const a = S.q.pin; if (!a) return !q; if (!q) return !find(a, tasks()); const p = find(a, tasks()); return !!p && same(p, q); };
export function pick(q) { if (q) S.q.pin = { src: q.src, t: q.t, at: q.at, ...(q.id ? { id: q.id } : {}) }; else delete S.q.pin; last = null; G?.save?.(); }
export function goal() {
  const a = S.q.pin; if (!a) return main(); const now = performance.now(); if (last && now - at < 400 && last.a === a) return last.g; at = now;
  const q = find(a, tasks()); let g; if (!q) g = main(); else { if (!q.id) { a.t = q.t; a.at = q.at; } const shut = CAST[q.at] && !outNow(q.at); g = { t: q.t, s: q.s + (shut && !/gone home/.test(q.s) ? ` ${CAST[q.at].n} has gone home, and will be back at ${opens(q.at)}.` : ''), at: q.at, pin: 1 }; }
  last = { a, g }; return g;
}
// Who works behind which door, so that the compass can point to it.
const ROOM = { sidonie: 'wlock', jasper: 'wfitter', ulrike: 'wstove', hamish: 'wcooper', nerys: 'wpotter', dorothea: 'wtools', gideon: 'wbuild', roz: 'tavern', thorne: 'tavern', barnaby: 'library', philippa: 'museum', ottoline: 'theatre', pell: 'council', agathe: 'infirmary', osmund: 'chapel', mina: 'teahouse', alban: 'grocer', gudrun: 'grocer', matthias: 'brewhouse', adela: 'brewhouse', nora: 'theatre', henrike: 'clocks', elias: 'locked', cyprian: 'observ', florian: 'tailor', oona: 'gloves', aske: 'archive', sunniva: 'home', philo: 'home', tower: 'clocks', smithy: 'home', engine: 'home' };
const SAME = { astrid: 'shore', bones: 'museum', plan: 'council', scope: 'observ', board: 'home', crewp: 'locked', lamproom: 'lighthouse' };
export const moved = {}; // people who aren't always behind the same door
export const door = k => { let r = moved[k]?.() || ROOM[k] || SAME[k] || k; if (k === 'home' || k === 'board') r = homeDoor(); else if (k === 'lane9') r = 'home'; else if (r === 'home' && home()) return k === 'engine' ? 'nx:engine' : 'nx:smithy'; return /^(room:|hut9|farm9|nx:|hollin$|shore$)/.test(r) ? r : r === 'home' || r === 'lighthouse' || r === 'shore' ? r : 'room:' + r; };