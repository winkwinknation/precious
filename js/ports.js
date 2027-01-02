// The harbours that the Magpie sails to. Every time she comes from one of them, with its goods, its prices and its news, and when she leaves she goes to another one, where people are short of something.
// S.voy: { c { port: how often she has come from there }, k { port: how well they know you }, got { port: 1 } (for the story of the seven pieces), ord [orders], nw (the visit whose news you know), m { who: { i, v } } (the crew, mates.js), gf { port: 1 } (parcels) }
// S.ship.port: where she has come from, S.ship.to: where she goes next, S.ship.need: what they're short of there
import { S, GEMS, METALS, DESIGNS, below, known, deepGems, itemValue, gemValue, roughValue } from './state.js'; import { CLKINDN } from './cloth.js';
import { RNG } from './core.js'; import { WOOD, woodN } from './timber.js';
import { PLANT, herbs } from './herbs.js';

export const voy = () => { const v = S.voy ||= {}; v.c ||= {}; v.k ||= {}; v.got ||= {}; v.ord ||= []; v.m ||= {}; v.gf ||= {}; return v; };

// n: name, d: what kind of place it is. g: stones, m: metals, e: the element of their seeds, pk: the kind of drawings that they are known for. All of these are cheaper when she comes from there.
// need: what they are always short of. from: what Philomena Drake says about the journey. news: a story in four parts, one each time (fad: what Caldmere wants because of it). more: afterwards
export const PORT = {
  sarn: { n: 'Sarn', d: 'A big, hot city in the south, with a governor, a hospital by the harbour, and an observatory on the hill.', g: ['garnet', 'ruby', 'fireopal', 'spinel'], m: ['au', 'ro', 'eg'], e: 'ember', pk: 'Necklace',
    need: [['kind', 'Shirt'], ['kind', 'Skirt'], ['kind', 'Tableware'], ['herb', 'tide'], ['ore', ['ag', 'pt']], ['clock'], ['wood', ['oak', 'cedar', 'king', 'still']]],
    from: ['From Sarn. It was so hot that the tar was dripping from the ropes, and we loaded everything at night.', 'From Sarn. We lay next to a ship full of oranges for four days, and I never want to smell an orange again.'],
    news: [
      ['The governor of Sarn has a new law. Nobody is allowed to wear red in the street except for him. So now everybody is selling their rubies and garnets, and I’ve bought as many as I could carry.', { t: 'gem', k: 'garnet' }],
      ['You remember the law about the colour red? The laundresses hung every red sheet in the city out of the windows, all on the same morning. The governor pretended that he hadn’t seen it.', { t: 'kind', k: 'Necklace' }],
      ['There’s been an election in Sarn, the first one in ninety years. The governor lost to a laundress. She has eleven votes more than he does, and he has asked for them to be counted again.', { t: 'metal', k: 'au' }],
      ['They’ve counted the votes again, and now she has twelve more. She moved in on Monday, and the first thing she did was to open the windows. They say that the palace smells of soap.', { t: 'gem', k: 'ruby' }]],
    more: ['It’s quiet in Sarn, for once. The new governor sits in the harbour on Fridays, and anybody who wants something can go and tell her.', 'They’re building a wash house in Sarn, with a clock tower on top of it. It’s going to be bigger than the palace.'] },
  tamar: { n: 'Tamar', d: 'A trading town at the mouth of a wide, brown river. They make carpets here, and they can tell you the price of anything.', g: ['amber', 'topaz', 'sapphire', 'sunstone'], m: ['pt', 'ho', 'au'], e: 'dawn', pk: 'Ring',
    need: [['ore', ['cu', 'sn']], ['arms'], ['kind', 'Keepsake'], ['herb', 'root'], ['kind', 'Dress']],
    from: ['From Tamar. I bargained for two days for eight carpets, and in the end the man gave me the ninth one so that I’d go away.', 'From Tamar. The river was so high that we could have sailed right up to the market.'],
    news: [
      ['Two families in Tamar are weaving a carpet each, for the same wall in the same town hall. They live opposite each other, and they’ve put up curtains so that nobody can look in.', { t: 'kind', k: 'Ring' }],
      ['Those two carpets in Tamar are getting longer and longer, because neither of the families wants to be the first one to stop. The town hall has started to build a longer wall.', { t: 'gem', k: 'topaz' }],
      ['You won’t believe it. They’ve hung up the two carpets in Tamar, and it’s the same picture. A boy from one of the houses and a girl from the other one, on a bridge. Each family had found out, and they each thought that the other one didn’t know.', { t: 'gem', k: 'sapphire' }],
      ['I was at a wedding in Tamar! It was on the bridge, of course. They’ve sewn the two carpets together, and there was enough room on them for four hundred people to dance.', { t: 'kind', k: 'Ring' }]],
    more: ['The river has taken a piece of the old market in Tamar with it. They’ve moved the stalls back by ten yards. They do that every few years.', 'There’s a new bridge in Tamar, and you have to pay to cross it. So everybody still takes the old one.'] },
  varno: { n: 'Varno', d: 'A small harbour under a steep hill, with a monastery on top. The best glass comes from here.', g: ['citrine', 'diamond', 'moonstone', 'benitoite'], m: ['ag', 'ls', 'sy'], e: 'moon', pk: 'Keepsake',
    need: [['ore', ['fe', 'cu']], ['kind', 'Brooch'], ['herb', 'dawn'], ['kind', 'Tableware'], ['kind', 'Coat']],
    from: ['From Varno. You can see the monastery from thirty miles away, because there are always lights in the windows at night.', 'From Varno. I had to climb up to the monastery myself, all six hundred steps, because the abbot doesn’t do business with people who aren’t out of breath.'],
    news: [
      ['The brothers in Varno want to make a mirror as big as a cartwheel, for looking at the stars. The first one cracked while it was cooling down, and they heard it in the harbour.', { t: 'gem', k: 'moonstone' }],
      ['The second mirror in Varno has cracked as well. The youngest of the brothers has said that they should cool it down for a whole year and not just for a week. Nobody had asked him, but they’re doing it now.', { t: 'metal', k: 'ag' }],
      ['They’ve packed the third mirror in warm ash, and they take turns sitting next to it, day and night. One of them reads to it. He says that it can’t do any harm.', { t: 'kind', k: 'Keepsake' }],
      ['The mirror in Varno has come out of the ash without a single crack! I’ve looked through it. There are mountains on the moon, did you know that? I couldn’t sleep for two nights.', { t: 'gem', k: 'diamond' }]],
    more: ['The brothers in Varno let anybody look at the moon now, on Sundays after the service. There’s a queue all the way down the hill.', 'They’ve found a star in Varno that wasn’t on any of the maps. They can’t agree on a name for it.'] },
  aldemar: { n: 'Aldemar', d: 'The last harbour before the spice islands. Every ship that goes there stops here for water, and for the last letters home.', g: ['aquamarine', 'emerald', 'tourmaline', 'greendiamond'], m: ['cu', 'co', 'pk'], e: 'root', pk: 'Bracelet',
    need: [['kind', 'Shirt'], ['arms'], ['clock'], ['ore', ['ag', 'au']], ['herb', 'moon'], ['wood', ['ash', 'yew', 'iron']]],
    from: ['From Aldemar, with pepper in every crack. If you have to sneeze, please do it over there.', 'From Aldemar. We waited for the wind for eleven days, and Wilmot cooked beans on every one of them.'],
    news: [
      ['One of the spice islands has begun to smoke. The people there have been taking their goats down to the beach, and every ship in Aldemar is getting ready to fetch them if they have to leave.', { t: 'gem', k: 'emerald' }],
      ['The mountain on that island has broken open. Twenty-six ships sailed from Aldemar in one night, and we were one of them. Everybody got away. The goats, too. I’ve still got hoof marks in my cabin.', { t: 'kind', k: 'Bracelet' }],
      ['The people from the island are living in Aldemar now, three families to a house. They’ve planted pepper on all the roofs. The mountain is still burning, and you can read by it at night.', { t: 'metal', k: 'cu' }],
      ['The mountain has gone out, and the first families have gone back. There’s black sand everywhere, and they say that you only have to drop a seed on it. By the time you’ve turned round it’s as high as your knee.', { t: 'gem', k: 'emerald' }]],
    more: ['The island has got a new harbour. The lava built it for them, and it’s better than the old one.', 'Every ship that was there that night gets its pepper for nothing in Aldemar now. The captain always pays anyway.'] },
  halm: { n: 'Halm', d: 'An island in the north with more sheep than people. The wind blows all year round, and the wool is the best there is.', g: ['aquamarine', 'smoky', 'stormstone', 'labradorite'], m: ['fe', 'sn', 'bs'], e: 'storm', pk: 'Hair',
    need: [['kind', 'Dress'], ['kind', 'Hair'], ['ore', ['cu', 'fe']], ['herb', 'ember'], ['kind', 'Tableware'], ['wood', ['oak', 'seapine', 'iron']], ['wood', ['ash', 'cedar', 'frost']]],
    from: ['From Halm. The wind took my hat on the first day and brought it back on the third.', 'From Halm, with forty sacks of wool. It’s the best cargo there is, because you can sleep on it.'],
    news: [
      ['A whale has stranded on the north beach of Halm, a young one. The whole island is standing in the water with buckets to keep it wet until the tide comes back.', { t: 'kind', k: 'Hair' }],
      ['They got the whale in Halm back into the sea! It took forty people, six horses, and the longest scarf that I’ve ever seen in my life. They’d tied it round the middle.', { t: 'gem', k: 'aquamarine' }],
      ['The whale has come back to Halm. It isn’t stranded this time, it just lies in the bay and looks at people. The children row out to it on Sundays.', { t: 'metal', k: 'ag' }],
      ['There are two whales in the bay of Halm now, and one of them is very small. The weavers are arguing about whether it needs a scarf.', { t: 'kind', k: 'Hair' }]],
    more: ['There’s a whale on every blanket that comes from Halm now. People in Belmare are paying double for them.', 'It has been stormy in Halm, but it’s always stormy in Halm.'] },
  karelin: { n: 'Karelin', d: 'A city of books and snow. The harbour is frozen for five months, and people read until it melts.', g: ['amethyst', 'garnet', 'tanzanite', 'rimefire'], m: ['ag', 'ri', 'ms'], e: 'tide', pk: 'Tiara',
    need: [['herb', 'ember'], ['ore', ['au', 'cu']], ['clock'], ['kind', 'Ring'], ['kind', 'Coat'], ['kind', 'Skirt']],
    from: ['From Karelin. We had to break the ice off the ropes every morning. Juno made a rabbit out of it.', 'From Karelin. There’s a bookshop there that has eleven floors. We sailed a day late because of me.'],
    news: [
      ['The library in Karelin is closed. The roof has come down under the snow, and there are ninety thousand books under it. People are carrying them home, as many as each of them has room for.', { t: 'metal', k: 'ag' }],
      ['Every house in Karelin has books from the library in it now. If you want to read one, you have to find out who’s got it, and then you go and knock. Nobody has ever met so many neighbours.', { t: 'kind', k: 'Tiara' }],
      ['The new roof is on the library in Karelin, and they asked everybody to bring the books back. They got ninety thousand and forty-one. Nobody knows where the forty-one have come from.', { t: 'gem', k: 'amethyst' }],
      ['They’ve found out about the forty-one books in Karelin. People had written them themselves in the winter, about their neighbours, and put them in with the rest. There’s a shelf for them now, next to the door.', { t: 'gem', k: 'tanzanite' }]],
    more: ['There’s a queue for the shelf next to the door in Karelin. I’ve read the one about the baker, and I cried.', 'The harbour in Karelin was frozen again, so we unloaded with sledges.'] },
  belmare: { n: 'Belmare', d: 'A city on canals, with more theatres than bakeries. Everything here is a little crooked, because it’s sinking.', g: ['spinel', 'alexandrite', 'sapphire', 'whalefire'], m: ['au', 'pt', 'pk'], e: 'moon', pk: 'Earrings',
    need: [['kind', 'Dress'], ['kind', 'Coat'], ['kind', 'Tiara'], ['kind', 'Earrings'], ['ore', ['cu', 'ag']], ['herb', 'storm'], ['wood', ['cherry', 'walnut', 'king', 'rime', 'opalw']]],
    from: ['From Belmare. I went to the theatre three times, and I fell asleep once, and that was the best evening.', 'From Belmare. A gondola ran into us, and he shouted at us as if we’d been the ones who were moving.'],
    news: [
      ['The oldest theatre in Belmare is sinking. The first row had wet feet at the end of the second act. They went on with the play, and people have been buying tickets for the first row ever since.', { t: 'kind', k: 'Earrings' }],
      ['The water in that theatre is up to the third row now. They’ve taken out the seats and put in boats. It’s the only place where you can row to a play and shout at the actors from there.', { t: 'gem', k: 'spinel' }],
      ['A builder in Belmare has said that he can lift the whole theatre with four hundred screws, if everybody turns them at the same moment. They’re looking for somebody with a loud voice.', { t: 'kind', k: 'Tiara' }],
      ['They’ve lifted the theatre in Belmare! The leading lady stood on the roof and counted, and four hundred people turned their screws. It’s as dry as a bone now, and everybody says that they miss the boats.', { t: 'gem', k: 'sapphire' }]],
    more: ['Once a year they let the water back into the theatre in Belmare, for one evening. You can’t get a ticket for it.', 'There’s a new play in Belmare about a ship’s purser. I’ve seen it. She isn’t like me at all.'] },
  maren: { n: 'Santa Maren', d: 'A little harbour at the foot of a mountain that has a face. The villages are up on the slopes, among the sheep and the snow.', g: ['peridot', 'emerald', 'rosequartz', 'benitoite'], m: ['cu', 'mg', 'be'], e: 'storm', pk: 'Brooch',
    need: [['kind', 'Brooch'], ['herb', 'dawn'], ['ore', ['fe', 'ag']], ['kind', 'Bracelet'], ['kind', 'Coat']],
    from: ['From Santa Maren. The road down from the villages was closed, so they sent the cheese down on a sledge, and it didn’t stop at the harbour.', 'From Santa Maren. Everybody there says good morning to the mountain. After two days I did it as well.'],
    news: [
      ['The mountain in Santa Maren has lost its nose. You know that it looks like a face, don’t you? It came down in the night, and nobody was hurt. But the whole valley is very upset about it.', { t: 'gem', k: 'peridot' }],
      ['They’ve had a meeting in Santa Maren about the mountain. Half of the valley wants to build it a new nose. The others say that it’s old enough to decide for itself what it looks like.', { t: 'kind', k: 'Brooch' }],
      ['They’ve found a spring in Santa Maren, right where the nose used to be. The water has been running down the face of the mountain all summer, and it looks as if it was crying.', { t: 'metal', k: 'cu' }],
      ['The spring in Santa Maren has frozen, and guess what. The mountain has a nose again, a big white one made of ice. They were dancing in the snow when we left.', { t: 'gem', k: 'emerald' }]],
    more: ['The nose melts in May and comes back in November. They have a feast for it both times.', 'The school above Santa Maren has a bell now. You can hear it down in the harbour when the wind is right.'] },
};
export const IDS = Object.keys(PORT), nameOf = k => PORT[k]?.n || 'the south';

// ---------- where to ----------
// While the captain is looking for the seven pieces, the next harbour is always the one with the next piece (mates.js)
export const want = { next: () => null };
export const first = n => IDS[Math.floor(RNG(n * 37 + 11)() * IDS.length)];
export const nextFrom = (port, n) => { const w = want.next(); if (w && w !== port) return w; const v = voy(), r = RNG(n * 53 + 29), L = IDS.filter(k => k !== port).map(k => [(v.c[k] || 0) + r() * 1.6, k]).sort((a, b) => a[0] - b[0]); return L[0][1]; };

// ---------- how well they know you ----------
export const KNOWN = ['Nobody knows you there', 'They’ve heard of you', 'They know your name', 'You’re famous there'], levelOf = k => { const n = voy().k[k] || 0; return n >= 5 ? 3 : n >= 3 ? 2 : n ? 1 : 0; };
export const offOf = k => [1, .92, .92, .85][levelOf(k)];

// ---------- what they are short of in the next harbour ----------
const SPENT = [240, 900, 3000, 8000, 18000, 40000, 80000], NUM = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'];
export const KINDN = { Ring: 'rings', Necklace: 'necklaces', Earrings: 'earrings', Brooch: 'brooches', Bracelet: 'bracelets', Tiara: 'tiaras', Hair: 'combs and hairpins', Keepsake: 'small things to keep', Tableware: 'things for the table', ...Object.fromEntries(Object.entries(CLKINDN).map(([k, n]) => [k, n.toLowerCase()])) }, ELN = { ember: 'ember', dawn: 'dawn', root: 'root', tide: 'tide', moon: 'moon', storm: 'storm' };
export const isClockN = { of: () => false, arms: () => false }; // bound in mates.js
const grows = L => S.own?.wood ? L.filter(k => WOOD[k].reg <= (S.fo?.reg ?? -1)) : []; // the woods in this list that you can get
export function needs(to, n, p, carried = []) {
  const r = RNG(n * 91 + 7), sews = k => !!CLKINDN[k] && !!S.cl9?.hi && (S.cloths || []).some(d => DESIGNS[d]?.kind === k), L = PORT[to].need.map(q => [r() * (S.hm === 'cloth' && sews(q[1]) ? .5 : 1), q]).sort((a, b) => a[0] - b[0]).map(q => q[1]).filter(([t, k]) => t === 'ore' ? k.some(m => known(m) && !carried.includes(m)) : t === 'kind' ? CLKINDN[k] ? sews(k) : S.designs.some(d => DESIGNS[d]?.kind === k) : t === 'wood' ? grows(k).length > 0 : t === 'clock' ? !!S.own?.clocks || (S.clocks || []).length > 0 : t === 'arms' ? !!S.own?.smithy || S.designs.some(isClockN.arms) : !!S.gd?.own);
  const O = L.slice(0, 2).map(([t, k]) => { if (t === 'ore') { const m = k.filter(q => known(q) && !carried.includes(q)), a = m[Math.floor(r() * m.length)], g = Math.max(100, Math.min(4000, Math.round(SPENT[p] / METALS[a].price / 50) * 50)); return { t, k: a, left: g, all: g }; } if (t === 'wood') { const w = grows(k).slice(-2), a = w[Math.floor(r() * w.length)], g = 8 + 2 * Math.floor(r() * 4); return { t, k: a, left: g, all: g }; } const c = t === 'herb' ? 8 : t === 'kind' ? 3 : 2; return { t, k: k || '', left: c, all: c }; });
  return O;
}
export const PAY = { ore: 1.05, kind: 1.3, arms: 1.3, clock: 1.25, herb: 1.7, wood: .9 };
export const fitsNeed = (q, it) => q.t === 'kind' ? DESIGNS[it.design]?.kind === q.k : q.t === 'arms' ? isClockN.arms(it.design) : q.t === 'clock' ? isClockN.of(it.design) : false;
export const needName = q => q.t === 'ore' ? METALS[q.k].name : q.t === 'wood' ? `Boards of ${woodN(q.k).toLowerCase()}` : q.t === 'herb' ? `Sprigs of ${ELN[q.k]} plants` : q.t === 'arms' ? 'Weapons and armour' : q.t === 'clock' ? 'Clocks and watches' : KINDN[q.k][0].toUpperCase() + KINDN[q.k].slice(1);
export const sprigs = q => Object.keys(herbs()).filter(k => PLANT[k]?.e === q.k && PLANT[k].t < 4 && herbs()[k].n >= 1).sort((a, b) => PLANT[a].p - PLANT[b].p), sprigPay = k => Math.round(PLANT[k].p * PAY.herb);
// Something has been sold for the next harbour. When they've got all of one thing, they remember who sent it: once a visit
export function sent(q, H, n = 1) { q.left = Math.max(0, q.left - n); H.snt = (H.snt || 0) + 1; if (q.left > 0 || H.kn) return false; H.kn = 1; const v = voy(); v.k[H.to] = (v.k[H.to] || 0) + 1; return true; }
void itemValue; void NUM;

// ---------- orders for next time ----------
export const MAXO = 2, orderable = () => { const p = S.permit; return Object.keys(GEMS).filter(g => !GEMS[g].odd && (GEMS[g].far ? GEMS[g].at <= p : GEMS[g].tier <= 7 ? GEMS[g].tier <= Math.max(1, p + 2) : deepGems().includes(g))); };
export const oGem = (g, n) => { const r = RNG(n * 17 + g.length * 131 + g.charCodeAt(0)); return { gem: g, ct: Math.round((6 + r() * 4) * 10) / 10, clarity: Math.round((.8 + r() * .16) * 100) / 100, col: Math.round((.7 + r() * .27) * 100) / 100, seed: Math.floor(r() * 9000) + 20 }; };
export const crate = m => Math.max(20, Math.min(4000, Math.round(SPENT[S.permit] * 1.4 / METALS[m].price / 10) * 10));
export const oPrice = o => Math.max(8, Math.round(o.t === 'gem' ? roughValue(o.x) * 7.4 : o.t === 'ore' ? METALS[o.k].price * o.g * 1.15 : o.t === 'pat' ? DESIGNS[o.k].cost * .85 : PLANT[o.k].s * o.c));
export const ready = o => !!S.ship && o.n !== S.ship.n;
void gemValue; void below;

// ---------- what the new treasures do (ship.js: TREASURE, g) ----------
export const gives = T => Object.keys(S.tre || {}).flatMap(k => S.tre[k] && T[k]?.g || []);
