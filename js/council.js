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
  market: { n: 'The Night Market', t: 'That the market be let stay open for two hours after dark.', is: [.9, .4, -.8], fx: 'Your stall and shop go on selling for two more hours', rep: { commons: 2 } },
  oil: { n: 'Lamp oil', t: 'That the city buy the good oil.', is: [-.7, .8, .5], u: [['night', 1.6], ['late', 1.4]], fx: 'Your charms are stronger at night, and late work costs you less of it', rep: { commons: 1 } },
  weights: { n: 'The Fair Weights Act', t: 'That every scale in the city be tested, in front of its owner.', is: [-.2, .5, 1], u: [['bars', 1.6], ['best', .8]], fx: 'Metal sells for more, and good work is paid for properly' },
  hods: { n: 'Hods and ropes', t: 'That the mine be given new hods, new ropes and a second bell.', is: [-.6, 1, .3], u: [['bag', 1.7], ['trip', 1.2]], fx: 'You carry more, and you can stay down longer', rep: { commons: 2 } },
  feast: { n: 'St Orrin\u2019s Feast', t: 'That the feast be kept again, with a pig.', is: [-.3, 1, -.8], u: [['charm', 1.6], ['fame', 1.6]], fx: 'People are in a good mood, and they talk about you', rep: { commons: 3 } },
  dues: { n: 'Harbour dues', t: 'That the harbour charge foreign ships by half.', is: [.8, .1, -.6], u: [['ship', 2]], fx: 'Everything is cheaper on the Magpie' },
  school: { n: 'The night school', t: 'That there be a school in the evenings, for anybody who turns up.', is: [-.6, 1, .5], u: [['learn', 2]], fx: 'You learn faster', rep: { commons: 2 } },
  crownwork: { n: 'Work for the Guild', t: 'That whatever the city needs made, it have made in the city.', is: [1, .1, .6], u: [['order', 1.8]], fx: 'Orders pay more', rep: { guild: 2 } },
  plots: { n: 'The Garden Act', t: 'That the city\u2019s water cart go round the gardens as well as the horses.', is: [-.2, .8, .2], fx: 'Everything in your garden grows a quarter faster', rep: { commons: 1 } },
  coal: { n: 'Cheap coal', t: 'That coal be sold at what it costs.', is: [-.9, 1, .1], u: [['heat', 1.8], ['swift', 1]], fx: 'Your furnace is hotter, and your hands are warmer', rep: { commons: 2 } },
  tax: { n: 'The Luxury Tax', t: 'That one crown in every twenty-five be taken from the sale of jewels.', is: [.9, .4, .7], bad: 1, fx: 'You lose 4% of everything that your stall and shop take' },
  curfew: { n: 'Quiet streets', t: 'That everybody go home an hour earlier, and like it.', is: [-.2, -.9, 1.1], bad: 1, fx: 'Your stall and shop shut an hour sooner' },
  toll: { n: 'A toll on the Miners\u2019 Gate', t: 'That there be a toll on the mine road, by weight, going home.', is: [1, -.9, .5], bad: 1, fx: 'You pay a toll every time that you go to the mine' },
};
const CHAIR = { n: 'The eighth chair', t: 'That the Commons have a chair of their own, and that somebody be let sit in it.', is: [-.2, 1.1, -.2], fx: 'Tamsin Reeve sits on the council from now on, and you have one more argument every time', rep: { commons: 8 } };
export const SITS = 10, today = () => S.day % SITS === 0, open = () => today() && S.hour >= 9 && S.hour < 18, next = () => S.day + (SITS - S.day % SITS) % SITS, allowed = () => (S.rank || 0) >= 2;
const members = () => ['bram', 'agathe', 'hesper', 'voss', 'ysolde', 'gaunt', 'perpetua', ...(T().chair ? ['tamsin'] : [])];
COUNCIL.sits = k => allowed() && open() && members().includes(k); COUNCIL.name = k => T().done === S.day ? `Talk to ${nm(k)}` : 'Speak to the council';

// What is on the table this time. It is the same all day, and it does not depend on when you look.
export function motions(d = next()) { const r = RNG(Math.floor(d / SITS) * 733 + 11), was = T().past.slice(-6), K = Object.keys(LAW).filter(k => !was.includes(k)), L = []; const good = K.filter(k => !LAW[k].bad), bad = K.filter(k => LAW[k].bad); while (L.length < 2) { const k = good[Math.floor(r() * good.length)]; if (!L.includes(k)) L.push(k); } L.push(!T().chair && S.rep.commons >= 40 && Math.floor(d / SITS) > 1 ? 'chair' : bad.length && r() < .7 ? bad[Math.floor(r() * bad.length)] : good.find(k => !L.includes(k))); return L; }
const law = k => k === 'chair' ? CHAIR : LAW[k];
export const lean = (who, k, d) => { const w = SEAT[who], q = law(k).is, r = RNG(d * 97 + who.length * 31 + who.charCodeAt(1) * 7 + k.charCodeAt(0) * 3 + k.length)(); return w[0] * q[0] + w[1] * q[1] + w[2] * q[2] + (r - .5) * 1.1; };
export const favours = () => 3 + (S.rep.renown > 80 ? 1 : 0) + (S.rank > 3 ? 1 : 0) + (Object.keys(S.civic).length > 3 ? 1 : 0) + (T().chair ? 1 : 0);
const best = who => SEAT[who].indexOf(Math.max(...SEAT[who])), second = who => { const w = SEAT[who], b = best(who); return [0, 1, 2].filter(i => i !== b).sort((x, y) => w[y] - w[x])[0]; };
// How far one argument moves somebody, in the direction that you want.
export const moves = (who, ax) => (ax === best(who) ? 1.3 : ax === second(who) && SEAT[who][ax] > .2 ? .6 : -.35) + (lvOf(who) > 0 ? .15 * lvOf(who) : 0);
const word = v => v > .8 ? 'For it' : v > .12 ? 'Leans for it' : v >= -.12 ? 'Cannot decide' : v > -.8 ? 'Leans against it' : 'Against it', votes = (Q, M) => { let y = 0, n = 0; for (const w of M) { const v = Q.v[w]; if (v > .12) y++; else if (v < -.12) n++; } return [y, n]; };

let ses = null;
export function sit() {
  if (!allowed()) return G.note('The Small Council', ['Mr Pell looks at his list, and then he looks at you, and then he looks at his list.', 'The council hears from Journeymen of the Guild, and up. It is not a rule. It is only that nobody has ever tried.']);
  if (T().done === S.day) return toast(`The council has finished for the day. It sits again on day ${S.day + SITS}.`); if (!open()) return toast(today() ? 'The council sits between nine in the morning and six in the evening.' : `The council sits again on day ${next()}.`);
  if (ses?.d !== S.day) ses = { d: S.day, L: motions(S.day), i: 0, left: favours(), res: [] }; if (!ses.Q) table(ses.i); floor();
}
const table = i => { const k = ses.L[i], M = members(); ses.Q = { k, want: law(k).bad ? -1 : 1, v: Object.fromEntries(M.map(w => [w, lean(w, k, S.day)])), said: {} }; };
function floor() {
  const Q = ses.Q, q = law(Q.k), M = members(); sheet(q.n, `Motion ${ses.i + 1} of ${ses.L.length}`, draw => { const [y, n] = votes(Q, M), pass = y > n; return [el('p', '', q.t), el('p', 'note', Q.k === 'chair' ? `If it passes, it passes for good. ${q.fx}.` : `If it passes, until the next sitting: ${q.fx.charAt(0).toLowerCase() + q.fx.slice(1)}.`),
    el('div', 'acts', btn('Speak for it', () => { Q.want = 1; draw(); }, { cls: Q.want > 0 ? 'on' : '', off: Object.keys(Q.said).length && Q.want < 0 }), btn('Speak against it', () => { Q.want = -1; draw(); }, { cls: Q.want < 0 ? 'on' : '', off: Object.keys(Q.said).length && Q.want > 0 }), btn('Call the vote', () => vote(), { pri: 1 })), el('p', 'note', `As it stands: ${y} for, ${n} against${M.length - y - n ? `, and ${M.length - y - n} still looking at the ceiling` : ''}. ${pass ? 'It would pass.' : 'It would fall.'} You have ${ses.left || 'no'} ${ses.left === 1 ? 'argument' : 'arguments'} left, for ${ses.i < 1 ? 'all three motions' : ses.i < 2 ? 'this motion and the next' : 'this last motion'}.`),
    rows(...M.map(w => { const v = Q.v[w], sd = Q.said[w]; return row(CAST[w].n, `${word(v)}.${sd ? ` ${sd}` : lvOf(w) > 0 ? ` You know that ${nm(w)}${AXT[best(w)]}.` : ''}`, null, sd || !ses.left ? el('span') : el('div', 'acts2', AXN.map((t, ax) => btn(t, () => argue(w, ax, draw), {})))); }))]; }, { size: 'mid' });
}
const YES = ['nods, and writes it down.', 'says that nobody had put it like that.', 'looks at you for rather a long time, and then nods.'], NO = ['did not care for that at all.', 'says: is that the best that you can do?', 'has gone a bit pink.'], MEH = ['will think about it.', 'says: perhaps.'];
function argue(w, ax, draw) { const Q = ses.Q, m = moves(w, ax); ses.left--; Q.v[w] = clamp(Q.v[w] + m * Q.want, -3, 3); const L = m > .9 ? YES : m > .2 ? MEH : NO; Q.said[w] = `${nm(w)} ${L[(w.length + S.day) % L.length]}`; sfx(m > .9 ? 'good' : m > .2 ? 'set' : 'bad'); if (m > .9) warm(w, 1); draw(); void AX; }
function vote() {
  const Q = ses.Q, q = law(Q.k), M = members(), box = el('div', 'vote'), res = el('p', 'note', ''), acts = el('div', 'acts'); let i = 0, y = 0, n = 0; sheet('The vote', q.n, () => [box, res, acts], { size: 'small', noClose: true });
  const step = () => { if (!box.isConnected) return; if (i < M.length) { const w = M[i++], v = Q.v[w], a = v > .12 ? 1 : v < -.12 ? -1 : 0; if (a > 0) y++; if (a < 0) n++; box.append(el('div', a > 0 ? 'y' : a < 0 ? 'n' : '', el('span', '', CAST[w].n), el('b', '', a > 0 ? 'Aye' : a < 0 ? 'No' : 'Abstains'))); sfx(a > 0 ? 'set' : a < 0 ? 'dull' : 'tick'); return setTimeout(step, 420); }
    const pass = y > n, won = pass === Q.want > 0; if (pass) enact(Q.k); T().past.push(Q.k); while (T().past.length > 12) T().past.shift(); ses.res.push([Q.k, pass]); if (won) { gain(26); } sfx(won ? 'quest' : 'bad'); res.textContent = `${y} for, ${n} against. ${pass ? 'The motion is carried.' : 'The motion falls.'}`; acts.append(btn(ses.i < ses.L.length - 1 ? 'The next motion' : 'Rise', () => { ses.i++; if (ses.i < ses.L.length) { table(ses.i); floor(); } else rise(); }, { pri: 1 })); }; setTimeout(step, 300);
}
function enact(k) { const q = law(k); if (k === 'chair') { T().chair = S.day; S.tw.sp = (S.tw.sp || 0) + 1; warm('tamsin', 30); setTimeout(() => toast('Tamsin Reeve has a chair. She has not sat down in it yet. She is walking round it. You have one more skill point.', 'good', 10000), 600); } else T().law.push({ id: k, d: S.day + SITS - 1 }); for (const r in q.rep || {}) S.rep[r] += q.rep[r]; if (q.bad) S.rep.guild += 1; changed('wear'); }
function rise() { T().done = S.day; T().n++; const P = ses.res.filter(r => r[1]).map(r => law(r[0]).n); ses = null; close(true); gain(XP.order); S.rep.renown += 2; G.clock(1.5); G.cur.light?.(true); G.save(); toast(P.length ? `Carried today: ${P.join(', ')}. It holds until day ${S.day + SITS}.` : 'Nothing was carried today. Mr Pell writes that down, and underlines it.', 'good', 9000); }

// ---------- what the laws do ----------
export const gives = () => T().law.filter(l => S.day <= l.d).flatMap(l => LAW[l.id]?.u || []).filter(q => q[1] > 0);
export function morning(L) { T().law = T().law.filter(l => S.day <= l.d); if (!allowed()) return; if (today()) L.push(`The Small Council sits today, in the palace, from nine. On the table: ${motions(S.day).map(k => law(k).n).join(', ')}.`); else if (!T().told && S.day % SITS === SITS - 3) { T().told = 1; L.push(`A card from a Mr Pell. The Small Council sits every tenth day, and a Journeyman of the Guild may speak. The next one is on day ${next()}.`); } }

TALK2.pell = () => { const M = motions(), back = TALK2.pell, met = T().met; T().met = 1; say('pell', !met ? 'Are you on the list? Everybody is on the list. It is a very long list. I am Mr Pell. I write down what they say, and then I write down what they meant.' : open() && T().done !== S.day ? 'They are all in. Keep your voice up. Mr Gaunt is a little deaf when it suits him.' : 'They are not sitting. It is a good deal quieter. One can hear the clock.', [
  open() && T().done !== S.day ? { t: 'Speak to the council', off: !allowed(), note: allowed() ? '' : 'For Journeymen of the Guild, and up', fn: () => { close(true); sit(); } } : null, { t: 'Ask what is on the table', fn: () => say('pell', `On day ${next()}: ${M.map(k => `${law(k).n}. ${law(k).t}`).join(' ')}`, [{ t: 'Something else', fn: back }, bye()]) }, topic('pell', 'Ask how one persuades them', 'By knowing them. Miss Marchetti and Mr Gaunt listen to money. Mistress Quill and the Regent like things to be in order. Mr Tolliver has a heart, and so has Sister Agathe, and she has it on her sleeve. Dame Perpetua likes whatever would annoy the others. You only have so much breath. I should not waste it on the ones who agree with you.', back), bye()].filter(Boolean)); };
export function register() { sheet('The register of laws', `Day ${S.day}`, () => { const L = T().law.filter(l => S.day <= l.d); return [L.length ? rows(...L.map(l => row(LAW[l.id].n, `${LAW[l.id].fx}.`, `Until day ${l.d}`))) : el('p', 'note', 'Nothing is in force that was not in force before.'), el('p', 'note', `The council sits again on day ${T().done === S.day ? S.day + SITS : next()}, from nine until six.${allowed() ? '' : ' Journeymen of the Guild may speak.'}`)]; }, { size: 'small' }); }
export function use(id) {
  if (id === 'eighth') return T().chair ? toast('Tamsin Reeve\u2019s chair. There is a cushion on it now, and a list.') : G.note('The eighth chair', ['Seven of the chairs are blue. This one is plain. It is for the Commons. It has been in the room for sixty years, and nobody has ever been asked to sit in it.', S.rep.commons >= 40 ? 'It might be time that somebody put it to the council.' : 'If the Commons thought well enough of you, you might be the person to put it to the council.']);
  if (id === 'plan') return G.map(); if (id === 'register') return register();
}
COUNCIL.open = () => { }; export const arrive = () => { if (open() && allowed() && T().done !== S.day) toast('The council is sitting. Talk to any of them, or to Mr Pell, to speak.', 'good', 7000); };
// In here, anybody at the table will do.
export const seated = k => COUNCIL.sits(k) && T().done !== S.day; void chain; void crowns; void pay; void METALS;
