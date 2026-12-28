// The great hall of Dun Orrin: why its doors were shut, the clock that opened them, who sits at the tables, and what Yrsa says. How it looks is in dunhall.js.
// S.dc: { hc: the clock that you gave them (the whole piece), hd: the day when you gave it, ha: the doors are open, fd: the day of the feast, vk: you have the key to the vault, gk: you have the key of the goat, go: it has been opened }
import { S, changed } from './state.js';
import { CLOCKS, isClock } from './clocks.js'; import { DESIGNS } from './designs.js';
import { SIDE, advance, start } from './errands.js'; import { TALK2 } from './folk.js'; import { say, topic } from './story.js';
import { DUNHALL, putClock, seat, SEATS } from './dunhall.js'; import { book } from './dunvault.js';
import { toast, placeTitle } from './ui.js'; import { sfx } from './audio.js'; import { pick, note as page } from './panels.js'; import { gain } from './skills.js';

let G = null, H = null; export const bind = (g, h) => { G = g; H = h; };
const dc = () => S.dc ||= {}, st = () => S.dc || {}, q = id => S.sq?.[id];

// ---------- the fourteen who have no counter and no office ----------
const M = (c1, c2, c3, o) => ({ n: '', role: '', skin: 0, act: 'idle', eye: 0x5a6a7a, c1, c2, c3, ...o });
export const FOLK = [
  M(0x4a2f3a, 0x2c2530, 0xcbb890, { f: 1, hs: 'braidbun', hair: 0x8a5a2a, style: 'bun', age: .55, w: 1.22, out: 'waist', h: .78 }), M(0x31424a, 0x2a2622, 0xb8a684, { hair: 0xb8b0a2, style: 'short', beard: 2, age: .8, w: 1.2, belly: .5, out: 'apron', h: .8 }), M(0x5a3b22, 0x33291f, 0xc8b68e, { hair: 0x5a3a22, style: 'long', beard: 2, tash: 1, age: .45, w: 1.24, out: 'coat', h: .81 }), M(0x3a4a5a, 0x2a3440, 0xd8ccb0, { f: 1, hs: 'braid', hair: 0xd0cabd, style: 'long', age: .85, w: 1.1, out: 'dress', h: .74 }), M(0x4a4436, 0x2f2b24, 0x9a8a6a, { hair: 0xc8c0b2, style: 'bald', beard: 2, age: .9, w: 1.16, belly: .6, out: 'coat', h: .78 }),
  M(0x6a3a2a, 0x3a2a22, 0xd8c8a0, { f: 1, hs: 'braidbun', hair: 0xa84a22, style: 'bun', age: .5, w: 1.24, out: 'apron', h: .79 }), M(0x2f4a38, 0x24302a, 0xc8bc94, { hair: 0x8a8278, style: 'short', beard: 2, tash: 1, age: .7, w: 1.28, belly: .4, out: 'waist', h: .82 }), M(0x54405e, 0x322a3a, 0xd0c4a8, { f: 1, hs: 'braid', hair: 0x6a5a4a, style: 'long', age: .62, w: 1.18, out: 'dress', h: .77 }), M(0x3e4a5c, 0x2a2e38, 0xb8a888, { hair: 0xd8d2c6, style: 'long', beard: 2, tash: 1, age: .95, w: 1.12, out: 'coat', h: .76 }), M(0x6a5a2c, 0x3c3422, 0xd8ccA0, { f: 1, hs: 'braidbun', hair: 0xb8aa92, style: 'bun', age: .76, w: 1.26, belly: .3, out: 'waist', h: .77 }),
  M(0x4a2a24, 0x2e2220, 0xc0ae88, { hair: 0x3a2a20, style: 'short', beard: 2, age: .42, w: 1.3, out: 'apron', h: .83 }), M(0x2c4654, 0x24323a, 0xd0c6a6, { f: 1, hs: 'braid', hair: 0x9a7a4a, style: 'long', age: .48, w: 1.2, out: 'waist', h: .8 }), M(0x5a4a3a, 0x342c24, 0xb0a07c, { hair: 0xa8a094, style: 'bald', beard: 2, tash: 1, age: .84, w: 1.24, belly: .7, out: 'waist', h: .79 }), M(0x44542e, 0x2a321e, 0xd4c89c, { f: 1, hs: 'braidbun', hair: 0xe0dace, style: 'bun', age: .92, w: 1.14, out: 'dress', h: .75 }),
];
const meal = () => { const h = S.hour; return h >= 7 && h < 9 || h >= 12 && h < 14 || h >= 18 && h < 22; }; export const fest = () => !!st().ha && st().fd === S.day;
export const inHall = i => fest() || !!st().ha && (meal() ? i % 5 !== 3 : i % 5 === 2);

DUNHALL.folk = I => {
  I.who('yrsa', 2.7 + Math.sin(-.32) * .06, -13.1 + Math.cos(-.32) * .06, -.32, 'sit', { r: 3.4, turn: 0 }); for (let i = 0; i < SEATS; i++) { const [x, z, y] = seat(i); I.who('d' + i, x, z, y, 'sit', { mute: 1, spec: FOLK[i], when: () => inHall(i), busy: 1, turn: 0, step: (p, dt) => { if (Math.random() < dt * .16) p.talk = 1 + Math.random() * 1.5; } }); }
  for (const [k, x, z, y] of [['hild', -1.5, 8.6, 2.7], ['brokk', 4.4, 7.4, -2.4], ['ragna', 1.6, 7.6, -2.6], ['egil', 6.3, -13.0, 1.9]]) I.who(k, x, z, y, 'idle', { r: 2.6, when: fest });
};
DUNHALL.wire = I => { putClock(I, st().hc); I.goat.off = st().go === 1; I.lay?.(S.hl?.op?.lowhall !== undefined); I.say = k => k === 'vault' ? st().vk ? 'Go into your vault' : 'Try the door' : G.underLabel?.() || 'Look at the door'; };

// ---------- through the shut doors ----------
const good = it => isClock(it.design) && CLOCKS[it.design]?.kind === 'Clock' && !CLOCKS[it.design].gol && (it.q || 0) >= .8;
export const hallLabel = () => st().ha ? 'Go into the great hall' : q('noon') === 0 ? 'Push the clock through the doors' : q('noon') === 1 && S.day > st().hd ? 'Push the doors open' : 'Knock on the doors';
export function door() {
  const d = dc(); if (d.ha) return G.toRoom('dunhall'); if (q('noon') === undefined) {
    if (!d.wa || !d.ar) return page('The great hall', ['You knock. It sounds as if you were knocking on a mountain.', 'After a while somebody pushes a note out from under the door. “Not yet, please. We are still getting used to the light.”']);
    sfx('page'); return page('A note from under the door', ['“Dear neighbour. We have heard the water, and we have all washed our faces. Thank you.', 'We would like to come out now. The trouble is that we can’t agree on what time it is. Our last clock stopped when I was a girl, and since then everybody has kept their own hours. Some of us are having breakfast. Some have just gone to bed. If we open the doors now, half of us will be in our nightshirts.', 'Could you bring us a clock? It should be a good one, because we mean to keep it. A watch is too small, we have to be able to see it from the tables. Yours, Yrsa.”'], () => start('noon'));
  }
  if (q('noon') === 0) { const L = S.items.filter(good); return L.length ? pick('Which clock will you give them?', 'piece', L, it => { d.hc = it; d.hd = S.day; sfx('door'); advance('noon', ['The doors open as far as a hand is wide. Two old hands come out, take the clock very carefully, and disappear with it.', 'For a while you hear nothing at all. Then somebody on the other side says: “It’s ticking.” And then somebody else says: “Quiet, I want to hear it.”', 'Another note comes out from under the door. “It is half past something, and we have decided to believe it. Everybody goes to bed at ten tonight, and tomorrow we get up together. Please come and see us then.”'], 'The great hall', it); }, 'It stays in the great hall for good. You’ll see it there.') : page('The great hall', ['They are waiting for a clock. It has to be judged 80 or better, and it can’t be a watch. You don’t have one that fits.', 'You can build one at the clock bench. It has to be in your workshop, and not on your stall, in your shop or at the auction house.']); }
  if (S.day > d.hd) { d.ha = 1; d.fd = S.day; sfx('door'); changed('own'); return advance('noon', ['This time you don’t have to knock. The doors aren’t locked any more, and they open as soon as you lean on them.', 'Warm air comes out, and light, and the smell of bread. A lot of people stop talking at the same moment.'], 'The great hall'); }
  page('The great hall', ['It’s quiet behind the doors. If you put your ear to them, you can hear your clock.', 'They want to sleep first, all at the same time, for once. Come back tomorrow.']);
}
export const entered = () => { const d = dc(); if (!d.hs) { d.hs = 1; placeTitle('The Great Hall', 'Dun Orrin'); G.save(); } };

Object.assign(SIDE, {
  noon: { who: 'yrsa', t: 'What time is it?', own: 1, steps: [
    { at: 'dun', s: 'Bring a clock to the great hall in Dun Orrin, judged 80 or better. A watch is too small. It stays there.', opt: '', take: ['piece', good], pay: 0, back: [''] },
    { at: 'dun', s: () => S.day > (st().hd || 0) ? 'The people in the great hall in Dun Orrin are expecting you. Go and see them.' : 'Come back to the great hall in Dun Orrin tomorrow.', opt: '', back: [''], then: () => G.toRoom('dunhall').then(entered) },
    { at: 'yrsa', s: 'Talk to Yrsa in the great hall of Dun Orrin.', opt: 'Say good morning', back: ['Good morning. It really is morning, isn’t it? I looked at your clock, and then I looked at everybody’s faces, and it was right.', 'I’m Yrsa. I’m the oldest here, so I’m the one who has to make the speeches. I had one ready, and now I can’t remember it. Thank you. That was the most important part.', 'We’ve talked about what we could give you. We don’t have much. But behind the door on your right as you came in... no, on the other side, I always mix them up. Behind that door is the place where the city kept its treasure. It’s as big as a church, and it has been empty for three hundred years.', 'An empty treasury is a sad thing to live next to. We’d like you to have it. Here’s the key.'],
      then: () => { const d = dc(); d.vk = 1; gain(60); changed('own'); toast('You have the key to the treasure vault of Dun Orrin. The door is in the great hall.', 'good', 9000); } }], warm: {}, rep: { renown: 14, commons: 4 } },
});

// ---------- what she says ----------
Object.assign(TALK2, {
  yrsa() {
    const back = TALK2.yrsa; H.root('yrsa', fest() ? 'Sit down somewhere, eat something. There’s bread, and there are apples. Ragna got them from somebody upstairs, and I’m not allowed to ask what she paid.' : H.pickOf('Sit down for a moment. You’re always on your feet.', 'I slept well, thank you. Everybody did. I’ve asked them all.', 'Listen. Do you hear that? That’s children’s work, winding it up every evening. We haven’t got any children, so we take turns.'), [
      topic('yrsa', 'Ask why the lights were put out', 'Because light goes down as well as up. There’s something at the bottom of the mountain that likes to know where people are. My grandmother’s grandmother put the lamps out herself, one after the other, and it stopped coming. After that nobody dared to light them again. We’d all forgotten how nice it is.', back),
      topic('yrsa', 'Ask what was given to the mountain', 'A crown. I’ve never seen it, nobody alive has. It was the only thing that was ever made out of orrin, and the whole city worked on it for eleven years. Then they carried it down and gave it away, and that same night the passages began to turn. I’ve sometimes thought that it’s the best thing one can do with a crown.', back),
      topic('yrsa', 'Ask about your clock', 'We’ve given it the best place. The first evening we all sat in front of it until it struck, and then we clapped. You’ll think that we’re silly. But for three hundred years nothing in this hall has been on time.', back),
      topic('yrsa', 'Ask about the goat', 'It was here before me. It walks round the hall, and it nods when it meets somebody. There’s supposed to be a key that makes it stop, but that was lost a long time ago. When I was small I used to ride on it, and I wasn’t allowed to do that either.', back), ...(G.underTopics?.(back) || [])].filter(Boolean));
  },
});

// ---------- what can be used in the hall ----------
export function use(id) {
  const d = dc(), I = G.cur; if (id === 'goat') { sfx('tick'); I.goat.nod(); if (d.gk && !d.go) return goatKey(), true; page('The brass goat', d.go ? ['It has a small flap in its side now that stands open a little. It doesn’t seem to mind.', 'It nods at you as if you had known each other for a long time.'] : ['It’s made of brass plates, and you can see the wheels turning through a round window in its side. It stops, looks at you with two red stones, and nods. Then it waits politely until you have let it past.', 'There’s a small keyhole behind the window. Nothing that you have would fit.']); return true; }
  if (id === 'vault') { d.vk ? G.toRoom('dunvault') : page('The door with the crown', ['It’s locked. The lock is as large as a dinner plate, and somebody has polished it only this week.']); return true; }
  if (id === 'vbook') { book(I, G); return true; } if (id === 'under') { G.underDoor ? G.underDoor() : page('The other door', ['It’s shut, and a bronze beam lies across it.']); return true; } return false;
}
function goatKey() { const d = dc(); page('The brass goat', ['You put the small key into the keyhole and turn it backwards. The wheels slow down. The goat lowers its head, as if it had been waiting to do that for a long time, and stands still.', 'A flap opens in its side, no bigger than a playing card. There’s a folded piece of paper in it, and something wrapped in wool.', '“This is my treasure”, it says on the paper, in large letters. “If you find it you can have it, but you have to wind him up again.”'], () => { d.go = 2; S.rough.push({ gem: 'paraiba', ct: 9.4, clarity: .97, seed: 77 }); changed('stock'); sfx('quest'); gain(60); toast('A rough paraíba tourmaline, 9.4 carats, very clear. You wind the goat up again.', 'good', 9000); G.save(); }); }
void say; void DESIGNS;