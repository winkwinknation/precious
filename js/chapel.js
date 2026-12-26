// The chapel: Brother Osmund, the candles and the bell. The room itself is in rooms4.js, weddings are in wedding.js.
// S.chp: { c: [[which candle, the last day it burns]], bell: the day you last rang it, n: how many candles, met }
import { S, pay, changed, lvOf } from './state.js';
import { el, btn, toast, close, crowns } from './ui.js';
import { sfx } from './audio.js';
import { sheet, row, rows } from './panels.js';
import { FOLK, KEEPN, TALK2, warm } from './folk.js';
import { OUT, KEEPS } from './hours.js';
import { say, bye, topic } from './story.js';
import { soft, say as sayStat } from './wear.js';
import * as Town from './townlife.js';

let G = null; const C = () => { const c = S.chp ||= {}; c.c ||= []; return c; };

Object.assign(FOLK, {
  osmund: { bd: 19, at: 'The chapel in St Orrin\u2019s Yard', love: ['candle', 'tea', 'd:candlestick', 'posy'], like: ['cake', 'cheese', 'scarf', 'sweets', 'm:ag'], hate: ['wine', 'pipe'],
    g: ['For me? Oh, how lovely! Thank you! I\u2019ll put it where I can see it from my bed.', 'That\u2019s very good of you. I can use that every day.', 'Thank you, my friend. Very kind.', 'Ah. That\u2019s not really for me, I\u2019m afraid. But somebody will be glad of it.'],
    up: { 1: ['You speak nice and clearly. Most people either whisper or shout, and I don\u2019t hear any of it.', 'I\u2019ve started to put the thick candles out for you. They burn for two days.'], 2: ['I\u2019ve got eleven hives behind the wall. In the first years I had one, and I got stung every day. I don\u2019t get stung now. I think that they\u2019ve just got used to me.', 'You can light two candles from now on, if you like. People will tell you that it\u2019s one each. I\u2019m the one who makes the rules in here, and I say two.'], 3: ['In the Hunger Winter I rang the bell every time that somebody had died. There was a week in January when I rang it forty times. After that my ears were gone. I\u2019ve never told anybody that it was the bell. They all think that it\u2019s my age.', 'I\u2019ve made you some polish out of beeswax. Try it on your work, it brings the shine out.'], 4: ['I\u2019m seventy-eight. I\u2019ve written down who gets the hives, and who gets my good boots. And I\u2019d like you to have this.', 'It\u2019s the first candle that I ever made here. It\u2019s crooked, and I never lit it. I always thought that I\u2019d know what it was for one day.'] },
    perk: { 1: 'Your candles in the chapel burn for two days', 2: 'You can light two different candles', 3: 'His beeswax polish makes your work shine' } },
});
Object.assign(KEEPN, { osmund: 'Osmund\u2019s first candle' }); Object.assign(OUT, { osmund: [7, 21] }); Object.assign(KEEPS, { osmund: 'The chapel' });

// ---------- candles ----------
const LIGHTS = [
  ['For everybody who is underground', 'So that they all come up again in the evening.', 'dig', .9],
  ['For a steady hand', 'The old goldsmiths always lit one before a difficult piece.', 'steady', .9],
  ['For the people who buy from you', 'And for the ones who can\u2019t afford to.', 'charm', .9],
  ['For somebody who isn\u2019t here any more', 'You don\u2019t have to say who it is.', 'luck', .9],
];
const cost = () => [4, 8, 20, 50, 110, 200][Math.min(5, S.rank || 0)], lit = () => C().c.filter(q => q[1] >= S.day), days = () => lvOf('osmund') > 0 ? 1 : 0, most = () => lvOf('osmund') > 1 ? 2 : 1;
export const gives = () => [...(S.chp?.c || []).filter(q => q[1] >= S.day).map(([i]) => [LIGHTS[i][2], LIGHTS[i][3]]), ...(lvOf('osmund') > 2 ? [['touch', .8]] : [])];
function candles() {
  const L = lit(), full = L.length >= most(); sheet('Light a candle', `${crowns(cost())} into the box. ${days() ? 'It burns until tomorrow night' : 'It burns until tonight'}`, () => [rows(...LIGHTS.map(([t, d, s, x], i) => { const on = L.some(q => q[0] === i); return row(t, `${d} ${sayStat(s, soft(s, x))}.`, null, on ? el('span', 'tag', 'Burning') : btn('Light it', () => { if (!pay(cost())) return; const c = C(); c.c = [...lit(), [i, S.day + days()]]; c.n = (c.n || 0) + 1; close(true); sfx('ignite'); warm('osmund', 1); changed('wear'); toast(['You light it on the flame of the one next to it, and stand there for a moment.', 'It takes a while until the wick catches. Then it burns quite steadily.', 'You put it in the front row, where it is warm.'][c.n % 3], 'good', 5000); G.save(); }, { pri: !full, off: full || S.money < cost(), note: full ? most() > 1 ? 'You have lit two' : 'One is burning already' : '' })); }))], { size: 'mid' });
}

// ---------- the bell ----------
function bell() {
  const h = S.hour % 24, c = C(), noon = h >= 11.5 && h < 13; if (S.love?.eng && !noon) return say('osmund', 'Not yet, not yet! You\u2019ll get your bell on the day.', [bye()]);
  if (!noon) return toast('The bell is rung at noon. It would only frighten people at this time of the day.', '', 5000); if (c.bell === S.day) return toast('It has already struck twelve today.', '', 4000);
  c.bell = S.day; c.bn = (c.bn || 0) + 1; for (let i = 0; i < 6; i++) setTimeout(() => sfx('bell', i % 2 ? 262 : 294), i * 850); S.rep.commons = Math.min(100, (S.rep.commons || 0) + 1); warm('osmund', 2); G.save();
  toast(c.bn === 1 ? 'You pull, and nothing happens. Then the rope goes up and nearly takes you with it, and high above you the bell begins to ring.' : ['The bell rings out over the roofs. Somewhere in the market people are putting their work down.', 'You have got the hang of it by now. You only have to let go in time.', 'Twelve o\u2019clock. All over the city people look up from what they are doing.'][c.bn % 3], 'good', 7000);
}

// ---------- Brother Osmund ----------
TALK2.osmund = () => {
  const back = TALK2.osmund, c = C(), met = c.met; c.met = 1; const h = S.hour % 24, P = ['Come in, come in! Mind the step. No? There isn\u2019t one? Then I\u2019ve been stepping over nothing for thirty years.', 'Good to see you. You\u2019ll have to speak up a little, I\u2019ve got the wax bees in my ears today.', 'Sit down for a while, if you like. Nobody is going to ask you what you want here.', 'I\u2019ve just swept, and look at it. It\u2019s the wind, it comes in under the door.', 'You smell of smoke. That\u2019s good. The bees don\u2019t mind smoke.'];
  say('osmund', !met ? 'Hello! Who are you? Old Smith? ... Oh, the GOLDsmith! I\u2019m sorry, my ears aren\u2019t what they used to be. I\u2019m Osmund. I look after this place, and the bell, and eleven hives of bees.' : h >= 11.5 && h < 13 && c.bell !== S.day ? 'It\u2019s nearly time for the bell. Would you do it for me today? My shoulder is bad. Just pull it down slowly, and then let go. The letting go is important.' : P[S.day % 5], [
    topic('osmund', 'Ask about the windows', 'There\u2019s one for every trade. The miners paid for that one, and the ship is from the harbour people. They argued about who gets to be nearer to the front, so the glazier drew lots. The jewellers were last. They complained about it for eleven years.', back),
    topic('osmund', 'Ask about the big window', 'That\u2019s the mountain, and St Orrin\u2019s lamp in front of it. He went into the mine with it to look for lost people, and he always found them. In the end they never found him, but the lamp stood at the entrance in the morning, and it was still burning. That\u2019s the story, anyway. I like it.', back),
    topic('osmund', 'Ask about the bees', 'They\u2019re on the south side, behind the wall. All of the candles in here come from them. They fly as far as Hollin End, you know, for the lime trees. If you ever see a very tired bee on the road, it\u2019s probably one of mine.', back),
    ...(!S.love?.home ? [topic('osmund', 'Ask whether people still get married here', 'Married? Oh, yes! Seven couples last year! I do love a wedding. When you\u2019ve got somebody, come and see me. But live together for a few days first, that\u2019s my advice. Then you know whether you can stand each other at breakfast.', back)] : []), bye()]);
};

export function bind(g) {
  G = g; Town.annex.chapel = { arrive: () => { }, use: (id, room) => { void room; if (id === 'candle') candles(); else if (id === 'bell') bell(); } }; Town.extra.push(['The chapel', { gives }]);
}
