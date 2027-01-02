// What people say to you depends on what you are: the first words of people who meet you, what your friends promise you, and what they say once you have learned several trades.
// A new trade needs one line in each group of AS. If a line is missing, the goldsmith's is NOT used: as9 falls back to `any`.
import { S, has9 } from './state.js';
import { trades$TRADE as TRADE, trades$cameAs as cameAs } from './core.js';

export const LIST = ['mine', 'clock', 'glass', 'smith', 'wood', 'herb', 'trade', 'brew', 'inn', 'farm', 'delve', 'cloth'];
export function best() { // the trade with the highest rank in a guild. Nobody has one yet: the trade that you came with
  const came = cameAs(S); let k = came, r = came === 'gold' ? S.rank || 0 : S.gu?.[TRADE[came].g]?.r || 0; if ((S.rank || 0) > r) { k = 'gold'; r = S.rank; }
  for (const t of LIST) { const q = S.gu?.[TRADE[t].g]?.r || 0; if (q > r && has9(t)) { k = t; r = q; } } return k;
}
export const noun = () => TRADE[best()].n.toLowerCase();
export const going = () => !!(S.own.bench || S.q?.f?.own9 || (S.stat?.sold || 0) > 2); // past the first morning, whatever the trade

export const AS = {
  osmund: {
    gold: 'Hello! Who are you? Old Smith? ... Oh, the GOLDsmith! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    mine: 'Hello! Who are you? The minor what? ... Oh, a MINER! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    clock: 'Hello! Who are you? The locksmith? ... Oh, the CLOCKmaker! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    glass: 'Hello! Who are you? The grass mower? ... Oh, the GLASSblower! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    smith: 'Hello! Who are you? Mr Smith? ... Oh, THE smith! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    wood: 'Hello! Who are you? The jailer? ... Oh, the JOINer! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    herb: 'Hello! Who are you? Herbert? ... Oh, HERBS! You’re the one with the herbs! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    trade: 'Hello! Who are you? The servant? ... Oh, the MERchant! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    brew: 'Hello! Who are you? The new one? ... Oh, the BREWer! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    inn: 'Hello! Who are you? The beekeeper? But that’s me. ... Oh, the INNkeeper! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    farm: 'Hello! Who are you? Whose father? ... Oh, the FARMer! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    delve: 'Hello! Who are you? You play the cello? ... Oh, the CELLARS! You’re the one who goes down there! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
    cloth: 'Hello! Who are you? Another clockmaker? ... Oh, the CLOTHmaker! I’m sorry, my ears aren’t what they used to be. I’m Osmund. I look after this place, and the bell, and eleven hives of bees.',
  },
  philippa: {
    gold: 'You’re the goldsmith, aren’t you? Then I’d like one piece of every kind from you. A ring, a brooch, a pair of earrings, all of it! There’s a tall cabinet over there, just for jewellery.',
    mine: 'You’re down in the mine every day, so you see things that nobody else in town ever sees. I’d love to have a stone of every kind from you, and a bar of every metal. I’ve already written the labels.',
    clock: 'I’d love to have a clock from you! Only a really good one, please, because I’m going to set my watch by it. There’s a place for it in the long case.',
    glass: 'I’d love to have something made of glass from you, for the long case. I’ll dust it myself, I promise. Nobody else will be allowed to touch it.',
    smith: 'The widest place in the long case is for the blacksmith. A sword, or a helmet, or whatever you’re proud of. People always ask me how such a thing is made, and then I can send them to you.',
    wood: 'Would you make me something out of wood for the long case? A joiner made the case, too, and nobody ever asks who it was. This time I’d like there to be a name on the card.',
    herb: 'I’d love to have a bottle from you for the long case, the best one that you can mix. I’ll write on the card what it’s good for. And I’ll keep the case locked, so that nobody drinks it.',
    trade: 'You bring things here from places that I’ve only ever seen on a map. Would you give me something for the long case? I’d like people to see how far it has travelled.',
    brew: 'I’d love to have a bottle of your best for the long case. People have been brewing in this town for hundreds of years, and nobody has ever kept a bottle. Can you believe that?',
    inn: 'Would you cook something for the long case? I know that food doesn’t keep, but I’ve read that you can cover it with varnish. I’d like people to know in a hundred years what we had for dinner.',
    farm: 'I’d love to have something from your fields for the long case. Everybody in town eats it, and hardly anybody ever looks at it. I’m going to put it on velvet, as if it were a crown.',
    delve: 'You find things down there that are older than anything I’ve got here. If you ever mend one of the old pieces, would you let me have it for the long case? I’d put it right next to the things that we make today.',
    cloth: 'I’d love to show something that you’ve sewn. Hardly any museum has ordinary clothes, because people wear them until they fall apart. So I’d like to have something from you while it’s still new.',
  },
  capt: {
    gold: 'You must be the goldsmith. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    mine: 'You must be the miner. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    clock: 'You must be the clockmaker. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    glass: 'You must be the glassblower. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    smith: 'You must be the smith. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    wood: 'You must be the joiner. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    herb: 'You must be the apothecary. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    trade: 'You must be the merchant. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    brew: 'You must be the brewer. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    inn: 'You must be the innkeeper. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    farm: 'You must be the farmer. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    delve: 'You must be the one who goes down into the old cellars. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
    cloth: 'You must be the one who makes the clothes. I’m Ottilie Kittering, and that’s my ship. Philomena talks about you even when we’re at sea, so I thought that I should come down and have a look at you.',
  },
  juno: {
    gold: 'I’m Juno! I’m the lookout. Are you the one who makes the rings? Can I see your hands? Oh. They’re just normal hands.',
    mine: 'I’m Juno! I’m the lookout. Are you the one who digs in the mountain? Can I see your hands? Oh. They’re just normal hands.',
    clock: 'I’m Juno! I’m the lookout. Are you the one who makes the clocks? Can I see your hands? Oh. They’re just normal hands.',
    glass: 'I’m Juno! I’m the lookout. Are you the one who blows the glass? Can I see your hands? Oh. They’re just normal hands.',
    smith: 'I’m Juno! I’m the lookout. Are you the one with the big hammer? Can I see your hands? Oh. They’re just normal hands.',
    wood: 'I’m Juno! I’m the lookout. Are you the one who builds the chairs? Can I see your hands? Oh. They’re just normal hands.',
    herb: 'I’m Juno! I’m the lookout. Are you the one who makes the medicine? Can I see your hands? Oh. They’re just normal hands.',
    trade: 'I’m Juno! I’m the lookout. Are you the one with the cart? Can I see your hands? Oh. They’re just normal hands.',
    brew: 'I’m Juno! I’m the lookout. Are you the one with the big copper pots? Can I see your hands? Oh. They’re just normal hands.',
    inn: 'I’m Juno! I’m the lookout. Are you the one who cooks for everybody? Can I see your hands? Oh. They’re just normal hands.',
    farm: 'I’m Juno! I’m the lookout. Are you the one with the horse and the plough? Can I see your hands? Oh. They’re just normal hands.',
    delve: 'I’m Juno! I’m the lookout. Are you the one who fights the monsters? Can I see your hands? Oh. They’re just normal hands.',
    cloth: 'I’m Juno! I’m the lookout. Are you the one who sews the dresses? Can I see your hands? Oh. They’re just normal hands.',
  },
  oona: {
    gold: 'Good day. Would you show me your hands for a moment? ... Goldsmith, isn’t it? You’ve got burns where other people have rings. I’m Oona Merrit, and I make gloves.',
    mine: 'Good day. Would you show me your hands for a moment? ... Miner, isn’t it? The dust never quite comes out of the lines. I’m Oona Merrit, and I make gloves.',
    clock: 'Good day. Would you show me your hands for a moment? ... Clockmaker, isn’t it? There’s oil under your nails, and your fingers don’t shake at all. I’m Oona Merrit, and I make gloves.',
    glass: 'Good day. Would you show me your hands for a moment? ... Glassblower, isn’t it? There isn’t a single hair left on the backs of them. I’m Oona Merrit, and I make gloves.',
    smith: 'Good day. Would you show me your hands for a moment? ... Smith, isn’t it? Your right one is a whole size bigger than your left. I’m Oona Merrit, and I make gloves.',
    wood: 'Good day. Would you show me your hands for a moment? ... Joiner, isn’t it? You’ve got a splinter in your thumb, and you haven’t even noticed. I’m Oona Merrit, and I make gloves.',
    herb: 'Good day. Would you show me your hands for a moment? ... Apothecary, isn’t it? Your fingertips are green. I’m Oona Merrit, and I make gloves.',
    trade: 'Good day. Would you show me your hands for a moment? ... Merchant, isn’t it? They’re clean, but there’s ink on the finger that you count with. I’m Oona Merrit, and I make gloves.',
    brew: 'Good day. Would you show me your hands for a moment? ... Brewer, isn’t it? They’re soft from all the hot water, and they smell of malt. I’m Oona Merrit, and I make gloves.',
    inn: 'Good day. Would you show me your hands for a moment? ... Innkeeper, isn’t it? That one’s from a bread knife, and that one’s from a hot pan. I’m Oona Merrit, and I make gloves.',
    farm: 'Good day. Would you show me your hands for a moment? ... Farmer, isn’t it? There’s still a bit of your field under the nails. I’m Oona Merrit, and I make gloves.',
    delve: 'Good day. Would you show me your hands for a moment? ... You’re the one who goes down into the cellars, aren’t you? The skin is hard where you hold your weapon. I’m Oona Merrit, and I make gloves.',
    cloth: 'Good day. Would you show me your hands for a moment? ... You sew, don’t you? Your left finger is full of little holes. Mine is too. I’m Oona Merrit, and I make gloves.',
  },
  ottoline: {
    gold: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the goldsmith, aren’t you? You’re just the person I need!',
    mine: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the miner, aren’t you? You’re just the person I need!',
    clock: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the clockmaker, aren’t you? You’re just the person I need!',
    glass: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the glassblower, aren’t you? You’re just the person I need!',
    smith: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the smith, aren’t you? You’re just the person I need!',
    wood: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the joiner, aren’t you? You’re just the person I need!',
    herb: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the apothecary, aren’t you? You’re just the person I need!',
    trade: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the merchant, aren’t you? You’re just the person I need!',
    brew: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the brewer, aren’t you? You’re just the person I need!',
    inn: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the innkeeper, aren’t you? You’re just the person I need!',
    farm: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the farmer, aren’t you? You’re just the person I need!',
    delve: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the one who goes down into the cellars, aren’t you? You’re just the person I need!',
    cloth: 'You’re late! Oh, no, I’m sorry, I thought you were my new stagehand. I’m Ottoline Vane. I run this theatre, I write the plays, and I act in them too. You’re the one who makes the clothes, aren’t you? You’re just the person I need!',
  },
  roz: {
    gold: 'Drinks for everybody! This round’s on the goldsmith!',
    mine: 'Drinks for everybody! This round’s on the miner!',
    clock: 'Drinks for everybody! This round’s on the clockmaker!',
    glass: 'Drinks for everybody! This round’s on the glassblower!',
    smith: 'Drinks for everybody! This round’s on the smith!',
    wood: 'Drinks for everybody! This round’s on the joiner!',
    herb: 'Drinks for everybody! This round’s on the apothecary!',
    trade: 'Drinks for everybody! This round’s on the merchant!',
    brew: 'Drinks for everybody! This round’s on the brewer!',
    inn: 'Drinks for everybody! This round’s on the competition!',
    farm: 'Drinks for everybody! This round’s on the farmer!',
    delve: 'Drinks for everybody! This round’s on the one who comes back from the cellars!',
    cloth: 'Drinks for everybody! This round’s on the clothmaker!',
  },
  anselm: {
    gold: 'You’ve got good hands, people talk about your rings even out here. Wood is different, though. Metal does what you want in the end. Wood has its own idea, and you have to find out what it is.',
    mine: 'You’re strong, and you’re careful, Bram told me so. Wood is different from rock, though. Rock just lies there. Wood has its own idea, and you have to find out what it is.',
    clock: 'You’ve got good hands, people talk about your clocks even out here. Wood is different, though. Brass stays the way you leave it. Wood has its own idea, and you have to find out what it is.',
    glass: 'You’ve got good hands, people talk about your glasses even out here. Wood is different, though. Glass does what you want, as long as it’s hot. Wood has its own idea, and you have to find out what it is.',
    smith: 'You’ve got good hands, people talk about your hinges even out here. Wood is different, though. Iron does what you want in the end. Wood has its own idea, and you have to find out what it is.',
    wood: 'You’ve got good hands, and I don’t have to explain wood to you. It would be nice to have somebody in here who answers when I talk about the grain.',
    herb: 'You’ve got careful hands. Bettany says that you never spill a drop. Wood is different, though. You can’t weigh it out. It has its own idea, and you have to find out what it is.',
    trade: 'You’re honest, people say that even out here, and it’s worth a lot to me. But you can’t talk wood into anything. It has its own idea, and you have to find out what it is.',
    brew: 'You’re patient, anybody can taste that. You’ll need it here as well. Wood has its own idea, and you have to find out what it is.',
    inn: 'You’ve got quick hands. I’ve seen you carry six plates. Wood is slower, though. It has its own idea, and you have to find out what it is.',
    farm: 'You’ve got good hands, and you’re used to waiting until something has grown. That helps. Wood has its own idea, and you have to find out what it is.',
    delve: 'You’ve got steady hands, or you wouldn’t come back up out of there. Nothing bites you in here. But wood has its own idea, and you have to find out what it is.',
    cloth: 'You’ve got good hands, I’ve had a look at your seams. Wood is different, though. You can unpick a seam and start again. Wood has its own idea, and you have to find out what it is.',
  },
};
export const as9 = who => { const A = AS[who]; return A[best()] || A[cameAs(S)] || A.mine; };

// ---------- what friends promise, for somebody who has no jeweller's bench or no stall (yet) ----------
const bench = () => !!S.own.bench, stall = () => !!(S.own.stall || S.own.shop);
export const UP9 = {
  perpetua: { 3: [bench, 'I’ve written to the few who still answer my letters, and told them about you. If you ever make jewellery, they’ll come to you first. They can afford to pay well, so let them.'] },
  voss: { 3: [bench, 'The palace has always bought its plate and jewellery from abroad. I’ve put a stop to that. If you ever make any, we’ll send our orders to you, and we’ll pay well.'] },
  ysolde: { 3: [bench, 'I’ve looked at the backs of yours, whatever it was, and they’re as clean as the fronts. If you ever make jewellery, you may put the Guild’s own mark on it. People will pay more for it.'] },
  linnet: { 3: [bench, 'I’ve been telling everybody at the court dinners about you. They wanted to know everything. One of them even wrote it down.'] },
  dorcas: { 2: [stall, 'I’ve moved the bun table a bit to the left. If you ever have a stall on the square, the people who are queuing here can look straight at it.'] },
  florian: { 3: [bench, 'I’ve been telling my customers about you. If you ever make anything that people can wear, you won’t have to wait long for the first visitor. I told them you’re very busy, so they’ll be patient.'] },
  tamsin: { 2: [stall, 'I finally got the fish barrow moved! It took nine weeks and two votes. If you ever want a stall on the square, people will be able to see it all the way from the fountain.'] },
};
export const up9 = (k, l, L) => { const u = UP9[k]?.[l]; return u && !u[0]() ? [...L.slice(0, -1), u[1]] : L; };

// ---------- what they say when you have learned several trades. Each of them once ----------
const got = k => k === 'gold' ? !!S.own.bench : k === 'mine' ? cameAs(S) === 'mine' || S.permit > 0 : has9(k), n = () => ['gold', ...LIST].filter(got).length, both = (...a) => a.every(got);
export const MORE = {
  tamsin: { id: 'two', ok: () => n() >= 2, t: 'I’ve got you in my list under two trades now. The form only had one line for that, so I’ve drawn another one.' },
  dorcas: { id: 'three', ok: () => n() >= 3, t: 'Three trades! When do you sleep? My gran had two, and she used to nod off over the dough.' },
  josse: { id: 'five', ok: () => n() >= 5, t: 'A man on the bridge wanted to know what you do for a living. I started to count it all up for him, and he missed his boat.' },
  ysolde: { id: 'seven', ok: () => n() >= 7, t: 'I’ve been looking through the old rolls. Nobody has ever learned so many trades in this town. There was a man who managed five, but he never paid his dues.' },
  wick: { id: 'all', ok: () => n() >= 12 && !got('cloth'), t: 'Is there anything left that you can’t do? I’ve thought about it all morning, and I could only come up with sewing.' },
  nettie: { id: 'allsew', ok: () => n() >= 13, t: 'And now sewing as well. My cousin had a bet with his neighbour that you’d never do it. He has to paint the whole fence.' },
  roz: { id: 'brewinn', ok: () => both('brew', 'inn'), t: 'So now you brew it, and you pour it as well. My grandmother did both. She said that the hard part is leaving some of it for the guests.' },
  gudrun: { id: 'farminn', ok: () => both('farm', 'inn'), t: 'From your own field to your own table. That’s how it should be. Half of the cooks in this town have never seen a potato with earth on it.' },
  henrike: { id: 'clockwood', ok: () => both('clock', 'wood'), t: 'You make the works, and now you make the cases too. I’ve always had to go to Anselm for mine, and then we argue about the door.' },
  bettany: { id: 'herbglass', ok: () => both('herb', 'glass'), t: 'You blow your own bottles now? I’ve been washing out old jam jars for twenty years.' },
  philippa: { id: 'delvesmith', ok: () => both('delve', 'smith'), t: 'You go down there with a blade that you’ve made yourself? Then at least you know who to complain to.' },
  bram: { id: 'minegold', ok: () => both('mine', 'gold') && (S.stat.sold || 0) > 0, t: 'You dig it out of the mountain, and then you make a ring out of it. I’ve been bringing that stuff up for forty years, and I’ve never owned a ring.' },
  gaunt: { id: 'tradeany', ok: () => got('trade') && n() >= 4, t: 'You make it, you carry it, and you sell it. I’m very glad that you don’t hold auctions.' },
  hamish: { id: 'brewwood', ok: () => both('brew', 'wood'), t: 'You’re a joiner as well? Then you know why my barrels cost what they cost. Nobody else ever believes me.' },
  sunniva: { id: 'smithgold', ok: () => both('smith', 'gold'), t: 'You make rings, and you make hinges, with the same two hands. I couldn’t do that. I’d squash the rings.' },
};
export function more(k) { // one of them a day at most
  const o = S.ry9 ||= { d: 0, l: [] }; if (o.d === S.day || S.day < 3) return null;
  const m = MORE[k]; if (!m || o.l.includes(m.id) || !m.ok()) return null; o.l.push(m.id); o.d = S.day; return m.t;
}
