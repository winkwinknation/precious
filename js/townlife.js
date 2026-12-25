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

let G = null; export const bind = g => { G = g; for (const m of [Inn, Read, Mus, Stage, Cou]) m.bind?.(g); };
export { tw };

// ---------- the people who work there ----------
Object.assign(FOLK, {
  roz: { bd: 17, at: 'The Drowned Lantern', love: ['cheese', 'candle', 'd:goblet', 'd:hoops'], like: ['sweets', 'pipe', 'scarf', 'm:cu', 'g:whalefire'], hate: ['wine', 'novel'],
    g: ['For me? Behind this bar? I shall have to go and stand in the cellar for a minute.', 'That is going up on the shelf, next to the good bottle. Nobody is allowed to touch the good bottle.', 'You are soft, you are. Thank you.', 'Bless you, I sell that. I sell it, and I would not drink it.'],
    up: { 1: ['You wipe your feet. I want you to know that it has been noticed.', 'From now on your supper is half price. Do not tell Marrow. He pays double, and he thinks it is the going rate.'], 2: ['My mother had this place, and her mother. In the Hunger Winter we did soup out of the back door, one ladle each, and we never once ran out. I have never worked out how. I counted the onions. It cannot be done.', 'I will give you what I give the pilots. It is the same plate, only I mean it more.'], 3: ['Do you want to know about the lantern? Everybody asks, and I tell them a different thing every time.', 'It is off the Constance. My dad was mate on her. She went down inside the bar, in sight of that window. They got the lantern up in a net two years later, with the water still in it, and it has never gone dry, and it has never gone dark.', 'I do not know what it is. I like the company.'], 4: ['I am going to say this once, and I am going to be drying a glass while I do it.', 'When you have had a bad day, there is a stool here, and nobody will ask you about it. That is all a tavern is. This was my mother\u2019s. It has never been clean, and it has never been empty.'] },
    perk: { 1: 'Supper at half price', 2: 'Her suppers do a quarter more for you', 3: 'Every rumour that she passes on is a good one' } },
  barnaby: { bd: 24, at: 'St Orrin\u2019s Library', love: ['ink', 'novel', 'd:casket', 'd:candlestick'], like: ['tea', 'candle', 'cake', 'm:ag'], hate: ['pipe', 'sweets'],
    g: ['I was not expecting... it is Tuesday. Is it Tuesday? Thank you. I will write it down.', 'How considerate. I shall use it, and I shall think of you, and I shall blot carefully.', 'Thank you. That is very civil.', 'Ah. Not near the books, please. I will put it outside. No, further.'],
    up: { 1: ['You bring them back on time, and you do not turn the corners down. I have relations of whom I cannot say as much.', 'I shall let you have two a day. I would not do it for the Regent. I have not done it for the Regent.'], 2: ['There is a shelf by the door with bars on it. People think that it is full of scandal. It is full of things that worked.', 'You had better have the key. If you hear one of them humming, put it back and come away slowly.'], 3: ['Hesper used to read to me, under the stairs, with a candle end. She did all the voices. She was a very frightening bear.', 'I took a post among books because it was the nearest that I could get to that. I have never told anybody. I do not know why I am telling you.'], 4: ['I have written a book. It is not good. It is about a brother and a sister. There is only the one copy, and I should like it to be on a shelf that is not mine.'] },
    perk: { 1: 'Lets you read two books a day', 2: 'Gives you the key to the locked shelf', 3: 'Reading takes no time at all' } },
  philippa: { bd: 6, at: 'The museum', love: ['ink', 'stone', 'd:scarab', 'g:amethyst'], like: ['tea', 'novel', 'candle', 'm:au'], hate: ['cake', 'dog'],
    g: ['Is this a donation? No? For me? As a person? Good heavens.', 'I shall make a label for it. I make labels for everything. It is a comfort.', 'Thank you. You are very kind, and you have dust on your sleeve.', 'It has crumbs. I have spent eleven years keeping crumbs out of this building.'],
    up: { 1: ['Do you know what most people give to a museum? Whatever was in the way.', 'You bring me things that you could have sold. I tell every visitor whose they were, and I spell your name for them.'], 2: ['I was nineteen, and home for the winter, when they emptied the cases. I sat on the stairs. My father came down with a lantern in one hand and a hammer in the other, and he said: go to bed, Pippa. So I went.', 'I have been looking at nine empty stands ever since. I did not think that anybody else had noticed that they were empty.'], 3: ['He was not a thief. Everybody was very nice about it, and that was how I knew what they thought.', 'I am having the wall painted behind the nine. I had stopped seeing that it was grey.'], 4: ['This is the hammer. I found it in his coat. There is grey stone in the claw, and mortar. You do not need mortar to sell a thing. You need mortar to hide it.', 'I am a museum, and I have one exhibit that I cannot label. You keep it. You are the one who goes down there.'] },
    perk: { 1: 'What you have given to the museum counts a quarter more', 2: 'She has the torn drawings mended a little before you start', 3: 'She pays more for the nine' } },
  ottoline: { bd: 11, at: 'The playhouse', love: ['wine', 'sweets', 'd:tiara', 'd:chandelier'], like: ['posy', 'scarf', 'novel', 'gloves', 'g:ruby'], hate: ['cheese', 'bar'],
    g: ['Darling. DARLING. Look at it! Look at me looking at it!', 'I shall wear it, or eat it, or both. Come here.', 'Sweet of you. Put it with the flowers. There are no flowers. Put it where there would be flowers.', 'How... useful. I have played women who would have wept at this. I was very good in it.'],
    up: { 1: ['You came to the show, and you did not cough. I notice everything from up there. I once stopped in the middle of a murder because of a man with a pear.', 'You shall have the box. The left one. The right one leaks.'], 2: ['I was born in a laundry, you know. I say that I was born in Sarn, in a trunk, in the second act. It fills the seats.', 'My girls will look after your jewels as if they were eggs. They will come back a day sooner, too.'], 3: ['I closed the theatre in the Hunger Winter. People were burning the benches. I gave them the benches. I kept back one, and I sat on it by myself every night at eight o\u2019clock, and I did the whole of The Miller\u2019s Daughters, all the parts, to nobody.', 'You have to keep the place warm. That is all that art is. Somebody has to keep the place warm until people come back.'], 4: ['This is my first crown. It is paste and pasteboard, and I have been queen in it four hundred times. Do not tell anybody that it bends.', 'You have made real ones. I thought that you ought to have one that has been cheered.'] },
    perk: { 1: 'You have a box at the playhouse, and the evening does you more good', 2: 'What you lend comes back a day sooner', 3: 'Fashions that you start on the stage last three days longer' } },
});
Object.assign(KEEPN, { roz: 'A jug that is never empty', barnaby: 'The only copy', philippa: 'Edmund Orme\u2019s hammer', ottoline: 'A pasteboard crown' });

more.hesper = () => Read.hesperKin();
for (const k of ['bram', 'agathe', 'hesper', 'voss', 'ysolde', 'gaunt', 'perpetua', 'tamsin']) { const was = more[k]; more[k] = () => [...(G?.mode === 'indoors' && G.cur.def.id === 'council' && Cou.seated(k) ? [{ t: 'Speak to the council', fn: () => { close(true); Cou.sit(); } }] : []), ...(was?.() || [])]; }

// ---------- doors ----------
Object.assign(OUT, { roz: [11, 2], barnaby: [8, 20], philippa: [9, 19], ottoline: [10, 23], thorne: [16, 1], pell: [8, 20] }); Object.assign(KEEPS, { roz: 'The Drowned Lantern', barnaby: 'St Orrin\u2019s Library', philippa: 'The museum', ottoline: 'The playhouse', pell: 'The council chamber' });
export const WHOSE = { tavern: 'roz', library: 'barnaby', museum: 'philippa', theatre: 'ottoline', council: 'pell' }, openNow = id => outNow(WHOSE[id]);
export const doorName = id => { const k = WHOSE[id]; return openNow(id) ? `Go into ${KEEPS[k].replace(/^The /, 'the ')}` : `${KEEPS[k]}. Closed until ${opens(k)}`; };
export function door(id) {
  if (openNow(id)) return G.toRoom(id); const k = WHOSE[id], u = untilOpen(k); if (u > 3) return toast(`${KEEPS[k]} is shut until ${opens(k)}.`);
  sheet(KEEPS[k], `Closed until ${opens(k)}`, () => [el('p', 'note', 'Somebody is moving about in there, and there is a light on.'), el('div', 'acts', btn('Wait until it opens', () => { close(true); G.waitFor(u + .02).then(() => G.toRoom(id)); }, { pri: 1, key: 'E', code: 'KeyE' }), btn('Leave it', () => close()))], { size: 'small' });
}
export const arrive = id => { if (id === 'smithy') return; if (id === 'engine') return Works.arrive(); const T = tw(); T.been[id] ||= S.day; ({ tavern: Inn, library: Read, museum: Mus, theatre: Stage, council: Cou })[id].arrive?.(G.cur); };
export const use = (id, room) => ({ smithy: Smith, engine: Works, tavern: Inn, library: Read, museum: Mus, theatre: Stage, council: Cou })[room.def.id].use(id, room);
// They put you out at closing time, politely.
export const tick = () => { const id = G.cur?.def?.id; if (id && id !== 'smithy' && id !== 'engine' && !openNow(id) && !G.cur.view && !G.cur.playing) { toast(id === 'tavern' ? 'Roz calls time, and turns the stools up on the tables.' : 'It is closing time. Somebody holds the door for you.', '', 6000); G.cur.o.use('out', G.cur); return true; } };

// ---------- what it all adds up to ----------
// Everything here goes through the same limits as what you wear, so that it all counts as one (wear.js).
hooks.from = () => gives().map(([n, L]) => `${n}: ${[...new Set(L.map(q => STAT[q[0]]?.n?.toLowerCase()).filter(Boolean))].slice(0, 6).join(', ')}${new Set(L.map(q => q[0])).size > 6 ? ', and more' : ''}`);
hooks.city = () => [Inn, Read, Mus, Stage, Cou].flatMap(m => m.gives?.() || []);
export const gives = () => [['Supper', Inn], ['What you have read', Read], ['The museum', Mus], ['The playhouse', Stage], ['Laws of the city', Cou]].map(([n, m]) => [n, m.gives?.() || []]).filter(q => q[1].length);
export function morning(L, tot) { for (const m of [Inn, Read, Mus, Stage, Cou]) m.morning?.(L); if (lawOn('tax') && tot > 0) { const c = Math.round(tot * .04); S.money -= c; L.push(`The Luxury Tax took ${crowns(c)} out of yesterday.`); } changed('wear'); }
export const toll = () => { if (!lawOn('toll')) return; const c = Math.min(S.money, [2, 4, 20, 60, 180, 500][Math.min(5, S.rank || 0)]); S.money -= c; if (c) toast(`The toll at the Miners\u2019 Gate came to ${crowns(c)}.`, '', 5000); };
void hud; void lvOf; void TALK2;
