// The Small Council sits every tenth day. Three motions, a handful of people, and only so much of your breath to spend.
import { RNG, clamp } from './core.js';
import { S, changed, lvOf, pay, METALS } from './state.js';
import { el, btn, crowns, toast, close } from './ui.js';
import { sfx } from './audio.js';
import { gain, XP } from './skills.js';
import { say, bye, chain, topic } from './story.js';
import { TALK2, warm, nm } from './folk.js';
import { CAST } from './people.js';
import { sheet, row, rows } from './panels.js';
import { COUNCIL } from './rooms2.js';
import { tw } from './tw.js';

let G = null; export const bind = g => { G = g; };
const T = () => tw().cou;
// What each of them listens to: the purse, the heart, and good order.
export const SEAT = { bram: [.4, 1, -.4], agathe: [-.5, 1, .3], hesper: [.4, .1, 1], voss: [.3, -.2, 1], ysolde: [1, -.3, .4], gaunt: [1, -.5, -.1], perpetua: [-.1, .7, -.7], tamsin: [-.3, 1, .1] };
const AX = ['purse', 'heart', 'order'], AXN = ['It will pay for itself', 'It is the kind thing to do', 'It will keep the city running'], AXT = [' listens to money', ' listens to their heart', ' likes things to be in order'];
// is: what kind of thing it is, on the same three scales. u: what it does for you. bad: one that you would rather see fall.
export const LAW = {
  market: { n: 'The Night Market', t: 'To let the market stay open for two more hours after dark.', is: [.9, .4, -.8], fx: 'Your stall and shop go on selling for two more hours', rep: { commons: 2 } },
  oil: { n: 'Lamp oil', t: 'To buy better oil for the street lamps.', is: [-.7, .8, .5], u: [['night', 1.6], ['late', 1.4]], fx: 'Your charms are stronger at night, and late work costs you less of it', rep: { commons: 1 } },
  weights: { n: 'The Fair Weights Act', t: 'To have every scale in the city tested while its owner watches.', is: [-.2, .5, 1], u: [['bars', 1.6], ['best', .8]], fx: 'Metal sells for more, and good work is paid for properly' },
  hods: { n: 'Hods and ropes', t: 'To buy new carrying frames, new ropes and a second alarm bell for the mine.', is: [-.6, 1, .3], u: [['bag', 1.7], ['trip', 1.2]], fx: 'You carry more, and you can stay down longer', rep: { commons: 2 } },
  feast: { n: 'St Orrin\u2019s Feast', t: 'To bring back the old feast day, with music and a roast in the square.', is: [-.3, 1, -.8], u: [['charm', 1.6], ['fame', 1.6]], fx: 'People are in a good mood, and they talk about you', rep: { commons: 3 } },
  dues: { n: 'Harbour dues', t: 'To charge foreign ships only half the usual harbour fee.', is: [.8, .1, -.6], u: [['ship', 2]], fx: 'Everything is cheaper on the Magpie' },
  school: { n: 'The night school', t: 'To open a free evening school for anybody who would like to learn.', is: [-.6, 1, .5], u: [['learn', 2]], fx: 'You learn faster', rep: { commons: 2 } },
  crownwork: { n: 'Work for the Guild', t: 'To order what the city needs from craftspeople here, and not from abroad.', is: [1, .1, .6], u: [['order', 1.8]], fx: 'Orders pay more', rep: { guild: 2 } },
  plots: { n: 'The Garden Act', t: 'To send the city\u2019s water cart round the gardens as well.', is: [-.2, .8, .2], fx: 'Everything in your garden grows a quarter faster', rep: { commons: 1 } },
  coal: { n: 'Cheap coal', t: 'To sell coal at the price the city pays for it.', is: [-.9, 1, .1], u: [['heat', 1.8], ['swift', 1]], fx: 'Your furnace is hotter, and your hands are warmer', rep: { commons: 2 } },
  tax: { n: 'The Luxury Tax', t: 'To take one crown out of every twenty-five from the sale of jewellery.', is: [.9, .4, .7], bad: 1, fx: 'You lose 4% of everything that your stall and shop take' },
  curfew: { n: 'Quiet streets', t: 'To send everybody home an hour earlier in the evening.', is: [-.2, -.9, 1.1], bad: 1, fx: 'Your stall and shop shut an hour sooner' },
  toll: { n: 'A toll on the Miners\u2019 Gate', t: 'To charge a toll on the mine road for whatever people carry home.', is: [1, -.9, .5], bad: 1, fx: 'You pay a toll every time that you go to the mine' },
};
// The motions of the guilds. They come up more often while you speak for that guild, and it is easier to talk people into them. All of them: everything from that guild costs 4% less, and it pays 4% more
Object.assign(LAW, {
  g_smith: { g: 'smith', n: 'The city’s iron', t: 'To have every railing and every hinge in the city mended by the smiths who live here.', is: [.4, .3, .9], u: [['bars', 1.2]], fx: 'The Smiths give you better prices, and your bars turn out better' },
  g_clock: { g: 'clock', n: 'One time for everybody', t: 'To set every clock in the city by the one in the tower.', is: [.2, -.1, 1.2], u: [['time', 1.4]], fx: 'The Clockmakers give you better prices, and work takes less of your day' },
  g_wood: { g: 'wood', n: 'Dry timber', t: 'To build a shed at the harbour where timber can dry for two years before anybody uses it.', is: [.6, .2, .6], u: [['steady', 1.2]], fx: 'The Joiners give you better prices, and mistakes at the bench count less' },
  g_glass: { g: 'glass', n: 'Light for the school', t: 'To put larger windows into the schoolhouse.', is: [-.5, 1.2, .2], u: [['charm', 1.3]], fx: 'The Glassmakers give you better prices, and customers start with a better offer' },
  g_mine: { g: 'mine', n: 'A day off for the mine', t: 'To give the miners one day off in ten, and to pay them for it anyway.', is: [-.9, 1.4, .1], u: [['trip', 1.4]], fx: 'The Miners give you better prices, and time passes more slowly underground' },
  g_forest: { g: 'forest', n: 'Two for one', t: 'To plant two new trees for every tree that is felled.', is: [-.3, .8, .7], u: [['foot', 1.2]], fx: 'The Foresters give you better prices, and you walk faster' },
  g_garden: { g: 'garden', n: 'Flowers for the Miners’ Road', t: 'To plant flowers all along the road to the mine.', is: [-.4, 1.1, -.2], u: [['gift', 1.4]], fx: 'The Gardeners give you better prices, and your presents count for more' },
  g_delve: { g: 'delve', n: 'Open doors', t: 'To let everybody into the museum for free, one day in ten.', is: [-.6, 1.1, .2], u: [['luck', 1.2]], fx: 'The Delvers pay you better, and you find rare things more often' },
  g_trade: { g: 'trade', n: 'Fees at the end of the month', t: 'To let traders pay their market fees when they have sold something, and not before.', is: [1.1, .2, -.4], u: [['price', 1.2]], fx: 'The Merchants give you better prices, and customers pay more' },
});
// What you get out of it as long as you speak for a guild
export const VOICE = { smith: [['heat', 1.2], 'your furnace melts faster'], clock: [['time', .9], 'work takes a little less of your day'], wood: [['swift', 1.2], 'you work faster at the bench'], glass: [['charm', 1], 'customers start with a better offer'], mine: [['ore', 1.1], 'every vein gives you more ore'], forest: [['foot', 1.2], 'you walk faster'], garden: [['gift', 1.3], 'your presents count for more'], delve: [['luck', 1.1], 'you find rare things more often'], trade: [['price', .9], 'customers pay a little more'] };
const rk = k => S.gu?.[k]?.r || 0, speaker = () => { const k = T().for; return k && rk(k) >= 2 ? k : null; }, SN = { smith: 'Smiths', clock: 'Clockmakers', wood: 'Joiners', glass: 'Glassmakers', mine: 'Miners', forest: 'Foresters', garden: 'Gardeners', delve: 'Delvers', trade: 'Merchants' }, may = () => Object.keys(VOICE).filter(k => rk(k) >= 2);
const CHAIR = { n: 'The eighth chair', t: 'To give the Commons a seat on the council.', is: [-.2, 1.1, -.2], fx: 'Tamsin Reeve sits on the council from now on, and you have one more argument every time', rep: { commons: 8 } };
export const SITS = 10, today = () => S.day % SITS === 0, open = () => today() && S.hour >= 9 && S.hour < 18, next = () => S.day + (SITS - S.day % SITS) % SITS, allowed = () => (S.rank || 0) >= 2;
const members = () => ['bram', 'agathe', 'hesper', 'voss', 'ysolde', 'gaunt', 'perpetua', ...(T().chair ? ['tamsin'] : [])];
COUNCIL.sits = k => allowed() && open() && members().includes(k); COUNCIL.name = k => T().done === S.day ? `Talk to ${nm(k)}` : 'Speak to the council';

// What is on the table this time. It is the same all day, and it does not depend on when you look.
export function motions(d = next()) { const r = RNG(Math.floor(d / SITS) * 733 + 11), was = T().past.slice(-6), K = Object.keys(LAW).filter(k => !LAW[k].g && !was.includes(k)), L = []; const good = K.filter(k => !LAW[k].bad), bad = K.filter(k => LAW[k].bad); while (L.length < 2) { const k = good[Math.floor(r() * good.length)]; if (!L.includes(k)) L.push(k); } L.push(!T().chair && S.rep.commons >= 40 && Math.floor(d / SITS) > 1 ? 'chair' : bad.length && r() < .7 ? bad[Math.floor(r() * bad.length)] : good.find(k => !L.includes(k))); /* one of the first two makes room for a guild: every second time for the one that you speak for, and now and then for one of the others */ const v = speaker(), o = Object.keys(VOICE).filter(k => rk(k) > 0 && k !== v), l3 = T().past.slice(-3), g = v && !l3.includes('g_' + v) ? v : o.length && r() < .22 ? o[Math.floor(r() * o.length)] : null; if (g && !l3.includes('g_' + g)) L[1] = 'g_' + g; return L; }
const law = k => k === 'chair' ? CHAIR : LAW[k];
export const lean = (who, k, d) => { const w = SEAT[who], q = law(k).is, r = RNG(d * 97 + who.length * 31 + who.charCodeAt(1) * 7 + k.charCodeAt(0) * 3 + k.length)(); return w[0] * q[0] + w[1] * q[1] + w[2] * q[2] + (r - .5) * 1.1 + (law(k).g && law(k).g === speaker() ? .45 : 0); };
export const favours = () => 3 + (S.rep.renown > 80 ? 1 : 0) + (S.rank > 3 ? 1 : 0) + (Object.keys(S.civic).length > 3 ? 1 : 0) + (T().chair ? 1 : 0);
const best = who => SEAT[who].indexOf(Math.max(...SEAT[who])), second = who => { const w = SEAT[who], b = best(who); return [0, 1, 2].filter(i => i !== b).sort((x, y) => w[y] - w[x])[0]; };
// How far one argument moves somebody, in the direction that you want.
export const moves = (who, ax) => (ax === best(who) ? 1.3 : ax === second(who) && SEAT[who][ax] > .2 ? .6 : -.35) + (lvOf(who) > 0 ? .15 * lvOf(who) : 0);
const word = v => v > .8 ? 'For it' : v > .12 ? 'Leans for it' : v >= -.12 ? 'Cannot decide' : v > -.8 ? 'Leans against it' : 'Against it', votes = (Q, M) => { let y = 0, n = 0; for (const w of M) { const v = Q.v[w]; if (v > .12) y++; else if (v < -.12) n++; } return [y, n]; };

let ses = null;
export function sit() {
  if (!allowed()) return G.note('The Small Council', ['Mr Pell looks for your name on his list, and shakes his head.', 'Only Journeymen of the Guild, and masters above them, may speak to the council.']);
  if (T().done === S.day) return toast(`The council has finished for the day. It meets again on day ${S.day + SITS}.`); if (!open()) return toast(today() ? 'The council meets between nine in the morning and six in the evening.' : `The council meets again on day ${next()}.`);
  if (ses?.d !== S.day) ses = { d: S.day, L: motions(S.day), i: 0, left: favours(), res: [] }; if (!ses.Q) table(ses.i); floor();
}
const table = i => { const k = ses.L[i], M = members(); ses.Q = { k, want: law(k).bad ? -1 : 1, v: Object.fromEntries(M.map(w => [w, lean(w, k, S.day)])), said: {} }; };
function floor() {
  const Q = ses.Q, q = law(Q.k), M = members(); sheet(q.n, `Motion ${ses.i + 1} of ${ses.L.length}`, draw => { const [y, n] = votes(Q, M), pass = y > n; return [el('p', '', q.t), q.g && q.g === speaker() ? el('p', 'note', `You speak for the Guild of ${SN[q.g]}, so they already listen a little more closely.`) : null, el('p', 'note', Q.k === 'chair' ? `If it passes, it passes for good. ${q.fx}.` : `If it passes, it lasts until the next meeting: ${q.fx.charAt(0).toLowerCase() + q.fx.slice(1)}.`),
    el('div', 'acts', btn('Speak for it', () => { Q.want = 1; draw(); }, { cls: Q.want > 0 ? 'on' : '', off: Object.keys(Q.said).length && Q.want < 0 }), btn('Speak against it', () => { Q.want = -1; draw(); }, { cls: Q.want < 0 ? 'on' : '', off: Object.keys(Q.said).length && Q.want > 0 }), btn('Call the vote', () => vote(), { pri: 1 })), el('p', 'note', `As it stands: ${y} for, ${n} against${M.length - y - n ? `, and ${M.length - y - n} undecided` : ''}. ${pass ? 'It would pass.' : 'It would not pass.'} You have ${ses.left || 'no'} ${ses.left === 1 ? 'argument' : 'arguments'} left, for ${ses.i < 1 ? 'all three motions' : ses.i < 2 ? 'this motion and the next' : 'this last motion'}.`),
    rows(...M.map(w => { const v = Q.v[w], sd = Q.said[w]; return row(CAST[w].n, `${word(v)}.${sd ? ` ${sd}` : lvOf(w) > 0 ? ` You know that ${nm(w)}${AXT[best(w)]}.` : ''}`, null, sd || !ses.left ? el('span') : el('div', 'acts2', AXN.map((t, ax) => btn(t, () => argue(w, ax, draw), {})))); }))]; }, { size: 'mid' });
}
const YES = ['nods and writes it down.', 'says that nobody has explained it like that before.', 'thinks about it for a while, and then nods.'], NO = ['didn\u2019t like that at all.', 'says that this doesn\u2019t convince them.', 'looks annoyed.'], MEH = ['will think about it.', 'isn\u2019t sure.'];
function argue(w, ax, draw) { const Q = ses.Q, m = moves(w, ax); ses.left--; Q.v[w] = clamp(Q.v[w] + m * Q.want, -3, 3); const L = m > .9 ? YES : m > .2 ? MEH : NO; Q.said[w] = `${nm(w)} ${L[(w.length + S.day) % L.length]}`; sfx(m > .9 ? 'good' : m > .2 ? 'set' : 'bad'); if (m > .9) warm(w, 1); draw(); void AX; }
function vote() {
  const Q = ses.Q, q = law(Q.k), M = members(), box = el('div', 'vote'), res = el('p', 'note', ''), acts = el('div', 'acts'); let i = 0, y = 0, n = 0; sheet('The vote', q.n, () => [box, res, acts], { size: 'small', noClose: true });
  const step = () => { if (!box.isConnected) return; if (i < M.length) { const w = M[i++], v = Q.v[w], a = v > .12 ? 1 : v < -.12 ? -1 : 0; if (a > 0) y++; if (a < 0) n++; box.append(el('div', a > 0 ? 'y' : a < 0 ? 'n' : '', el('span', '', CAST[w].n), el('b', '', a > 0 ? 'Aye' : a < 0 ? 'No' : 'Abstains'))); sfx(a > 0 ? 'set' : a < 0 ? 'dull' : 'tick'); return setTimeout(step, 420); }
    const pass = y > n, won = pass === Q.want > 0; if (pass) enact(Q.k); T().past.push(Q.k); while (T().past.length > 12) T().past.shift(); ses.res.push([Q.k, pass]); if (won) { gain(26); } sfx(won ? 'quest' : 'bad'); res.textContent = `${y} for, ${n} against. ${pass ? 'The motion has passed.' : 'The motion has failed.'}`; acts.append(btn(ses.i < ses.L.length - 1 ? 'The next motion' : 'Rise', () => { ses.i++; if (ses.i < ses.L.length) { table(ses.i); floor(); } else rise(); }, { pri: 1 })); }; setTimeout(step, 300);
}
function enact(k) { const q = law(k); if (k === 'chair') { T().chair = S.day; S.tw.sp = (S.tw.sp || 0) + 1; warm('tamsin', 30); setTimeout(() => toast('Tamsin Reeve has a seat on the council now. She is so happy that she hasn\u2019t sat down yet. You have one more skill point.', 'good', 10000), 600); } else T().law.push({ id: k, d: S.day + SITS - 1 }); for (const r in q.rep || {}) S.rep[r] += q.rep[r]; if (q.bad) S.rep.guild += 1; changed('wear'); }
function rise() { T().done = S.day; T().n++; const P = ses.res.filter(r => r[1]).map(r => law(r[0]).n); ses = null; close(true); gain(XP.order); S.rep.renown += 2; G.clock(1.5); G.cur.light?.(true); G.save(); toast(P.length ? `Passed today: ${P.join(', ')}. It lasts until day ${S.day + SITS}.` : 'Nothing was passed today.', 'good', 9000); }

// ---------- what the laws do ----------
export const gives = () => (speaker() ? [VOICE[speaker()][0]] : []).concat(T().law.filter(l => S.day <= l.d).flatMap(l => LAW[l.id]?.u || [])).filter(q => q[1] > 0);
export function pickVoice() {
  const now = speaker(), L = may(), can = !now || open() && T().done !== S.day; sheet('Who do you speak for?', 'One guild at a time', () => [el('p', 'note', 'While you speak for a guild, its own motions come up more often, and the council listens to them more closely. Everything that you buy from that guild costs 4% less, and it pays you 4% more. And every guild has something of its own to offer.'), rows(...L.map(k => row(`The Guild of ${SN[k]}`, `${VOICE[k][1].charAt(0).toUpperCase()}${VOICE[k][1].slice(1)}.`, null, now === k ? el('span', 'v', 'You speak for them') : btn('Speak for them', () => { T().for = k; sfx('quest'); changed('wear'); changed('own'); G.save(); close(true); say('pell', now ? 'I’ll cross out the old one and write down the new one. In ink, so please don’t change your mind before the next meeting.' : 'Then I’ll put that next to your name. It’s been a while since anybody sat in here for a guild. Mr Gaunt will want to know who’s paying for the biscuits.', [bye()]); }, { off: !can })))), can ? null : el('p', 'note', 'You can only change this on the day of a meeting, before you have spoken.')], { size: 'mid' });
}
export function morning(L) { T().law = T().law.filter(l => S.day <= l.d); if (!allowed()) return; if (today()) L.push(`The Small Council meets today, in the palace, from nine o\u2019clock. They will vote on: ${motions(S.day).map(k => law(k).n).join(', ')}.`); else if (!T().told && S.day % SITS === SITS - 3) { T().told = 1; L.push(`A card from Mr Pell, the clerk of the Small Council. The council meets every tenth day, and Journeymen of the Guild are allowed to speak. The next meeting is on day ${next()}.`); } }

TALK2.pell = () => { const M = motions(), back = TALK2.pell, met = T().met; T().met = 1; say('pell', !met ? 'Good day. I\u2019m Mr Pell, the clerk. I write down everything that is said in here. May I have your name, please? I have to check whether you\u2019re on the list.' : open() && T().done !== S.day ? 'They\u2019re all here, you can go in. Speak up a little, please. Mr Gaunt doesn\u2019t hear very well.' : 'They aren\u2019t meeting today. It\u2019s nice and quiet in here without them.', [
  open() && T().done !== S.day ? { t: 'Speak to the council', off: !allowed(), note: allowed() ? '' : 'For Journeymen of the Guild, and up', fn: () => { close(true); sit(); } } : null, { t: 'Ask what is on the table', fn: () => say('pell', `On day ${next()}: ${M.map(k => `${law(k).n}. ${law(k).t}`).join(' ')}`, [{ t: 'Something else', fn: back }, bye()]) }, may().length ? { t: 'Ask about speaking for a guild', note: speaker() ? `You speak for the ${SN[speaker()]}` : 'New', fn: () => say('pell', 'In the old days, every guild sent somebody to the council, and that person spoke for the guild and for nobody else. The rule was never crossed out. So if you’re at least a journeyman of a guild, you can speak for it. For one of them, and you may change that at every meeting.', [{ t: 'Choose a guild', pri: 1, fn: () => { close(true); pickVoice(); } }, { t: 'Something else', fn: back }, bye()]) } : null, topic('pell', 'Ask how one persuades them', 'It helps to know what they care about. Miss Marchetti and Mr Gaunt listen to money. Mistress Quill and the Regent want things to be in order. Mr Tolliver and Sister Agathe care about people. Dame Perpetua usually votes against whatever the others want. And don\u2019t waste your arguments on somebody who already agrees with you.', back), bye()].filter(Boolean)); };
export function register() { sheet('The register of laws', `Day ${S.day}`, () => { const L = T().law.filter(l => S.day <= l.d); return [L.length ? rows(...L.map(l => row(LAW[l.id].n, `${LAW[l.id].fx}.`, `Until day ${l.d}`))) : el('p', 'note', 'There are no new laws at the moment.'), el('p', 'note', `The council meets again on day ${T().done === S.day ? S.day + SITS : next()}, from nine until six.${allowed() ? '' : ' Journeymen of the Guild may speak.'}`)]; }, { size: 'small' }); }
export function use(id) {
  if (id === 'eighth') return T().chair ? toast('Tamsin Reeve\u2019s seat. There is a cushion on it now, and a long list of things to do.') : G.note('The eighth chair', ['Seven of the chairs are blue. This one is made of plain wood. It was meant for the Commons, but in sixty years nobody has ever been asked to sit in it.', S.rep.commons >= 40 ? 'The people of the Commons trust you. You could suggest to the council that they finally get their seat.' : 'If you were better known in the Commons, you could suggest to the council that they finally get their seat.']);
  if (id === 'plan') return G.map(); if (id === 'register') return register();
}
COUNCIL.open = () => { }; export const arrive = () => { if (open() && allowed() && T().done !== S.day) toast('The council is meeting. Talk to any of them, or to Mr Pell, if you want to speak.', 'good', 7000); };
// In here, anybody at the table will do.
export const seated = k => COUNCIL.sits(k) && T().done !== S.day; void chain; void crowns; void pay; void METALS;
