// The rooms of the city, and what comes of using them. This file holds what they share: what you have done there, who works there, when the doors are open, and the small bonuses.
import { S, changed, lvOf, lawOn } from './state.js';
import { FOLK, KEEPN, TALK2, more } from './folk.js'; import * as Works from './works2.js';
import { hooks, STAT } from './wear.js';
import { hud, toast, el, btn, close, crowns } from './ui.js';
import { OUT, KEEPS, outNow, opens, untilOpen } from './hours.js';
import { sheet } from './panels.js';
import { tw } from './tw.js';
import * as Inn from './inn.js';
import * as Read from './reading.js';
import * as Mus from './museum.js';
import * as Stage from './stage.js';
import * as Cou from './council.js';
import * as Smith from './smithing.js';
import * as Clk from './clockwork.js';

let G = null; export const bind = g => { G = g; for (const m of [Inn, Read, Mus, Stage, Cou]) m.bind?.(g); };
export { tw };

// ---------- the people who work there ----------
Object.assign(FOLK, {
  roz: { bd: 17, at: 'The Drowned Lantern', love: ['cheese', 'candle', 'd:goblet', 'd:hoops'], like: ['sweets', 'pipe', 'scarf', 'm:cu', 'g:whalefire'], hate: ['wine', 'novel'],
    g: ['For me? Oh, you shouldn\u2019t have! Give me a minute, I\u2019m going all soft here.', 'That\u2019s lovely. I\u2019m putting it up on the shelf, next to the good bottle.', 'You\u2019re sweet, you are. Thank you.', 'Oh, bless you. I sell that here, love. I don\u2019t like the taste of it myself.'],
    up: { 1: ['You always wipe your feet when you come in. Hardly anybody does, and I\u2019m the one who has to mop the floor, so thank you.', 'You only pay half for your supper from now on. Don\u2019t tell Marrow, though. I charge him double.'], 2: ['My mother had this place before me, and her mother before that. In the Hunger Winter we gave out soup at the back door every night, one ladle each. I still don\u2019t know how we managed it. There were hardly any onions left.', 'From now on I\u2019ll give you what I give the harbour pilots. It\u2019s a much bigger plate, and it\u2019ll keep you going for longer.'], 3: ['You want to know about the green lantern? Everybody asks, and I usually make something up. I\u2019ll tell you the truth.', 'It\u2019s from the Constance. My dad was first mate on her, and she went down just outside the harbour. You can see the place from that window. Two years later they pulled the lantern up in a net. It was full of sea water, and it was still burning.', 'It\u2019s never gone out since. I don\u2019t know why. I like having it here.'], 4: ['I\u2019m not good at this sort of thing, so let me just say it.', 'If you ever have a bad day, come and sit here, and I won\u2019t ask you any questions. I\u2019m glad you found your way in here. This jug was my mother\u2019s, and it\u2019s the one we used for the soup. I want you to have it.'] },
    perk: { 1: 'Supper at half price', 2: 'Her suppers do a quarter more for you', 3: 'She only passes on her best rumours to you' } },
  barnaby: { bd: 24, at: 'St Orrin\u2019s Library', love: ['ink', 'novel', 'd:casket', 'd:candlestick'], like: ['tea', 'candle', 'cake', 'm:ag'], hate: ['pipe', 'sweets'],
    g: ['Oh! I wasn\u2019t expecting that. Is it my birthday? Thank you, that\u2019s wonderful!', 'How thoughtful of you. I\u2019ll use it every day.', 'Thank you. That\u2019s very kind.', 'Ah. Could you keep that away from the books, please? Thank you, though. I\u2019ll put it outside.'],
    up: { 1: ['You always bring the books back on time, and you never fold the corners. You wouldn\u2019t believe what some people do to them.', 'You can read two a day from now on. I don\u2019t usually allow that. Even the Regent only gets one.'], 2: ['There\u2019s a shelf by the door with bars in front of it. Most people think we keep scandalous books there. They\u2019re actually about things that work, and some of them aren\u2019t quite safe.', 'I think you should have the key. If one of them starts humming, just put it back and move away slowly.'], 3: ['When we were little, Hesper used to read to me under the stairs, by the light of a candle. She did all the voices. She was especially good at the bear.', 'I think that\u2019s why I became a librarian. It reminded me of that. I\u2019ve never told anybody before.'], 4: ['I\u2019ve written a book. It isn\u2019t very good, I\u2019m afraid. It\u2019s about a brother and a sister. This is the only copy there is, and I\u2019d like you to have it.'] },
    perk: { 1: 'Lets you read two books a day', 2: 'Gives you the key to the locked shelf', 3: 'Reading takes no time at all' } },
  philippa: { bd: 6, at: 'The museum', love: ['ink', 'stone', 'd:scarab', 'g:amethyst'], like: ['tea', 'novel', 'candle', 'm:au'], hate: ['cake', 'dog'],
    g: ['Is this for the museum? No? It\u2019s for me? Oh, how lovely! Nobody ever brings me anything.', 'I\u2019ll put it on my desk and make a little label for it, with your name on.', 'Thank you. That\u2019s very kind of you.', 'Oh, I\u2019m sorry, I can\u2019t have that in here. I spend half my day keeping crumbs and dust off the exhibits.'],
    up: { 1: ['Do you know what most people give to a museum? Things they want to get rid of.', 'You bring me things you could have sold for good money. I tell every visitor who they\u2019re from, and I spell your name for them.'], 2: ['I was nineteen when they emptied the cases. I sat on the stairs in the middle of the night, and my father came down with a lantern and a hammer. He told me to go back to bed, so I did. I\u2019ve always wished I\u2019d asked him what he was doing.', 'I\u2019ve been looking at those nine empty stands ever since. I thought I was the only one who still cared about them.'], 3: ['My father wasn\u2019t a thief. People were always very polite about it, but I could tell what they were thinking.', 'I\u2019m having the wall behind the nine painted. It had got so grey, and I\u2019d stopped noticing.'], 4: ['This is the hammer he had with him that night. I found it in his coat pocket. Look, there\u2019s mortar on it. Why would he need mortar if he\u2019d sold them? I think he walled them up somewhere.', 'I can\u2019t bring myself to put it on show. I\u2019d like you to have it. You\u2019re the one who goes down there, and maybe you\u2019ll find out where he used it.'] },
    perk: { 1: 'What you have given to the museum counts a quarter more', 2: 'She has the torn drawings mended a little before you start', 3: 'She pays more for the nine' } },
  ottoline: { bd: 11, at: 'The playhouse', love: ['wine', 'sweets', 'd:tiara', 'd:chandelier'], like: ['posy', 'scarf', 'novel', 'gloves', 'g:ruby'], hate: ['cheese', 'bar'],
    g: ['Darling! It\u2019s gorgeous! Look at it! I\u2019m going to wear it on stage tonight!', 'Oh, how marvellous. Come here, let me give you a hug.', 'That\u2019s sweet of you. Put it over there with the flowers, would you?', 'How... useful. Thank you, darling. I\u2019m an actress, so I hope I look pleased.'],
    up: { 1: ['You came to the show, and you didn\u2019t cough once! I can see everybody from up there, you know. I once stopped in the middle of a murder because a man in the third row was eating a pear.', 'You can have your own box from now on. Take the left one, the roof leaks over the right one.'], 2: ['I was born in a laundry, you know. I tell everybody that I was born backstage in Sarn, because it sells tickets. But it was a laundry on Lantern Street.', 'I\u2019ve told my dressers to take extra care of your jewels. You\u2019ll have them back a day sooner, too.'], 3: ['I had to close the theatre in the Hunger Winter, and people burnt the seats to keep warm. I\u2019d told them to. I kept one bench for myself, and every night at eight I came in and performed the whole of The Miller\u2019s Daughters for an empty room.', 'I think I was afraid that if I stopped, I\u2019d never start again. And then in spring people came back, and there was a play ready for them.'], 4: ['This is the first crown I ever wore on stage. It\u2019s only cardboard and glass, but I\u2019ve been queen in it four hundred times.', 'You make real ones, I know. But I\u2019d like you to have this one, because people have cheered for it.'] },
    perk: { 1: 'You have a box at the playhouse, and the evening does you more good', 2: 'What you lend comes back a day sooner', 3: 'Fashions that you start on the stage last three days longer' } },
});
Object.assign(KEEPN, { roz: 'Roz\u2019s old soup jug', barnaby: 'The book Barnaby wrote', philippa: 'Edmund Orme\u2019s hammer', ottoline: 'Ottoline\u2019s first crown' });

more.hesper = () => Read.hesperKin();
for (const k of ['bram', 'agathe', 'hesper', 'voss', 'ysolde', 'gaunt', 'perpetua', 'tamsin']) { const was = more[k]; more[k] = () => [...(G?.mode === 'indoors' && G.cur.def.id === 'council' && Cou.seated(k) ? [{ t: 'Speak to the council', fn: () => { close(true); Cou.sit(); } }] : []), ...(was?.() || [])]; }

// ---------- doors ----------
Object.assign(OUT, { roz: [11, 2], barnaby: [8, 20], philippa: [9, 19], ottoline: [10, 23], thorne: [16, 1], pell: [8, 20] }); Object.assign(KEEPS, { roz: 'The Drowned Lantern', barnaby: 'St Orrin\u2019s Library', philippa: 'The museum', ottoline: 'The playhouse', pell: 'The council chamber' });
export const WHOSE = { tavern: 'roz', library: 'barnaby', museum: 'philippa', theatre: 'ottoline', council: 'pell', clocks: 'henrike', tower: 'henrike' }, openNow = id => id === 'tower' ? !!S.clk?.key : id === 'clocks' && S.own.clocks ? true : outNow(WHOSE[id]);
export const doorName = id => { const k = WHOSE[id]; if (id === 'tower') return openNow(id) ? 'Climb the clock tower' : 'The clock tower. The door is locked'; if (id === 'clocks' && S.own.clocks) return 'Go into your clock workshop'; return openNow(id) ? `Go into ${KEEPS[k].replace(/^The /, 'the ')}` : `${KEEPS[k]}. Closed until ${opens(k)}`; };
export function door(id) {
  if (openNow(id)) return G.toRoom(id, id === 'clocks' || id === 'tower' ? 'city' : undefined); const k = WHOSE[id], u = untilOpen(k); if (id === 'tower') return Clk.lockedTower(); if (u > 3) return toast(`${KEEPS[k]} is shut until ${opens(k)}.`);
  sheet(KEEPS[k], `Closed until ${opens(k)}`, () => [el('p', 'note', 'There is a light on, and you can hear somebody moving around inside.'), el('div', 'acts', btn('Wait until it opens', () => { close(true); G.waitFor(u + .02).then(() => G.toRoom(id)); }, { pri: 1, key: 'E', code: 'KeyE' }), btn('Leave it', () => close()))], { size: 'small' });
}
export const arrive = id => { if (id === 'smithy') return; if (id === 'engine' || id === 'cellar') return Works.arrive(id); if (id === 'clocks' || id === 'tower') return Clk.arrive(id); const T = tw(); T.been[id] ||= S.day; ({ tavern: Inn, library: Read, museum: Mus, theatre: Stage, council: Cou })[id].arrive?.(G.cur); };
export const use = (id, room) => ({ clocks: Clk, tower: Clk, smithy: Smith, engine: Works, cellar: Works, tavern: Inn, library: Read, museum: Mus, theatre: Stage, council: Cou })[room.def.id].use(id, room);
// They put you out at closing time, politely.
export const tick = () => { const id = G.cur?.def?.id; if (id && id !== 'smithy' && id !== 'engine' && id !== 'cellar' && id !== 'tower' && !openNow(id) && !G.cur.view && !G.cur.playing) { toast(id === 'tavern' ? 'Roz calls time and starts to put the stools up on the tables.' : 'It is closing time. Somebody holds the door for you.', '', 6000); G.cur.o.use('out', G.cur); return true; } };

// ---------- what it all adds up to ----------
// Everything here goes through the same limits as what you wear, so that it all counts as one (wear.js).
hooks.from = () => gives().map(([n, L]) => `${n}: ${[...new Set(L.map(q => STAT[q[0]]?.n?.toLowerCase()).filter(Boolean))].slice(0, 6).join(', ')}${new Set(L.map(q => q[0])).size > 6 ? ', and more' : ''}`);
hooks.city = () => [Inn, Read, Mus, Stage, Cou].flatMap(m => m.gives?.() || []);
export const gives = () => [['Supper', Inn], ['What you have read', Read], ['The museum', Mus], ['The playhouse', Stage], ['Laws of the city', Cou]].map(([n, m]) => [n, m.gives?.() || []]).filter(q => q[1].length);
export function morning(L, tot) { for (const m of [Inn, Read, Mus, Stage, Cou]) m.morning?.(L); if (lawOn('tax') && tot > 0) { const c = Math.round(tot * .04); S.money -= c; L.push(`The Luxury Tax took ${crowns(c)} out of yesterday.`); } changed('wear'); }
export const toll = () => { if (!lawOn('toll')) return; const c = Math.min(S.money, [2, 4, 20, 60, 180, 500][Math.min(5, S.rank || 0)]); S.money -= c; if (c) toast(`The toll at the Miners\u2019 Gate came to ${crowns(c)}.`, '', 5000); };
void hud; void lvOf; void TALK2;
