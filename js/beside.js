// The levels that lie beside the main shaft. LEVELS[l].by says next to which one. There is no permit for them and no rope: somebody has to show you the way in (waysin.js).
// S.dm.op[l]: 1 once a level is open. What is special about each of them is in a file of its own, with the same few functions, all of which it may leave out:
//   foes(m, fight) makes the creatures if they aren't the ordinary ones, dig(m) cuts its chambers, finds(m, F) and ore(m) fill them, dress(m, site, r) draws them, tick(m, dt), near(m, p, gap) keeps other things away, blocks(m, c, r) keeps walled-up rooms away, pack(m) and again(m, x, days) for a level that a keystone holds
//   before(m, r), site(m, path, segs, r) and mouths(m, segs, r) belong to the plan: before the main way is drawn, right after it, and after the side ways. m.bar(x, y, z): how far it is to a place that no way may run into. m.steer(p, a): which way the main way should go from p, if it has come along a. struck(m, p, k): somebody has hit the rock at p. leave(m) when you go up
import { S, dig as mines, opened } from './state.js';
import * as Salt from './salt.js'; import * as Wind from './wind.js'; import * as Hive from './hive.js'; import * as Lake from './lake.js'; import * as Drop from './drop.js'; import * as Sing from './sing.js'; import * as Amber from './amber.js'; import * as Ash from './ash.js'; import * as Murk from './murk.js'; import * as Storm from './storm.js'; import * as Lava from './lava.js'; import * as Thorn from './thorn.js'; import * as Chasm from './chasm.js'; import * as Deep from './deepest.js';

const LAND = { 12: Salt, 13: Wind, 14: Hive, 15: Lake, 16: Sing, 17: Drop, 18: Amber, 19: Ash, 20: Murk, 21: Storm, 22: Lava, 23: Thorn, 24: Chasm, 25: Deep }, DOOR = { 12: 'salt', 13: 'organ', 14: 'hum', 15: 'raft', 16: 'choir', 17: 'net', 18: 'amber', 19: 'works', 20: 'saint', 21: 'thunder', 22: 'river', 23: 'garden', 24: 'chasm', 25: 'gift' };
export const land = m => m.keepable ? LAND[m.o.level] : null;
export const begun = l => S.sq?.[DOOR[l]] !== undefined || opened(l);
export const open = l => { ((S.dm ||= {}).op ||= {})[l] = 1; };
export const shut = () => 'You haven\u2019t found the way in yet.';
// The levels in the order in which you would pass them: each side level comes right after the one that it lies next to. u: 1 for what is under the iron lid
// If a game was closed in the middle of the talk that opens a door, the door is open all the same.
const DOORQ = { 12: ['salt', 2], 13: ['organ', 2], 14: ['hum', 2], 15: ['raft', 3], 16: ['choir', 2], 17: ['net', 3], 18: ['amber', 2], 19: ['works', 1], 20: ['saint', 1], 21: ['thunder', 2], 22: ['river', 2], 23: ['garden', 1], 24: ['chasm', 1], 25: ['gift', 1] }; const mend = () => { for (const l in DOORQ) { const q = S.sq?.[DOORQ[l][0]]; if ((q === 'done' || q >= DOORQ[l][1]) && !S.dm?.op?.[l]) ((S.dm ||= {}).op ||= {})[l] = 1; } };
export const sorted = u => { mend(); const L = mines.L, side = i => L.map((_, k) => k).filter(k => L[k].by === i && begun(k)); return L.map((_, i) => i).filter(i => L[i].by === undefined && !!L[i].under === !!u).flatMap(i => [i, ...side(i)]); };

const call = (f, d) => (m, ...a) => { const l = land(m)?.[f]; return l ? l(m, ...a) : d; };
export const cut = call('dig'), finds = call('finds'), ore = call('ore'), dress = call('dress'), tick = call('tick'), near = call('near', false), blocks = call('blocks', false), dugAt = call('dugAt'), struck = call('struck'), pack = call('pack'), again = call('again'), leave = call('leave'), before = call('before'), site = call('site', true), mouths = call('mouths'), foes = call('foes'), marks = call('marks'), bare = call('bare', false);
