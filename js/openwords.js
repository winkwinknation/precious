// The words of the first morning, one sheet for each trade except the goldsmith, whose letter is in story.js. The rules are in opening.js.
// letter: how you got here (paper, nobody reads it out). where: the first goal on the screen. meet: what the person says who is waiting for you. rooms: what you see when you go into your rooms for the first time.
// thing: [name, what you read when you look at it], the thing over your desk that your own story begins with. owe: [title, what the money is for, what you say to Hesper, what she says when it's paid].
export const OW = {
  mine: {
    letter: ['I’m the foreman at the Old Adit in Caldmere. You don’t know me, but I worked next to your father for eleven years, and nobody knew the rock better than he did.',
      'His claim is still in the company’s book, in his name. Now they’ve sent me a letter about it. If nobody from the family is working it by spring, they’ll cross it out and sell it.',
      'There’s a hut that goes with it, in the yard, next to the winding tower. It isn’t much, but the bed’s dry and the stove draws. If you want it, come. I’ll be at the gate.', 'Bram Tolliver'],
    where: ['Bram Tolliver', 'Bram Tolliver is waiting for you by the mine. He wrote the letter. Go and talk to him.'],
    meet: ['There you are! I’d have known you anywhere. You walk like him.', 'That’s the hut, over there. It was his, and now it’s yours, as long as you work the claim. I’ve lit the fire for you.', 'The company wants to see ore with your name on it. So go in and put your things down first. After that, go up into the Old Adit and bring something back. And if you hear the timbers creak, that’s normal.'],
    rooms: ['Four bunks, a table, and a fire that somebody has lit for you. It smells of smoke and wet stone, and there’s a bucket under every hole in the roof.', 'Your father’s pick is hanging on the wall over the desk. The handle is worn thin in two places, and when you take hold of it, your hands are exactly there.'],
    thing: ['Your father’s pick', ['The handle is worn thin in two places. Somebody has cut small notches into it, in rows of five, all the way down to the iron.', 'There are a hundred and eleven of them. The last row isn’t finished.']],
    owe: ['Your father’s claim', 'The company wants money for the years when nobody worked your claim', 'Pay the fee for the claim', 'Then the claim is in your name now. I knew your father’s signature. He pressed so hard that you could read it on the next three pages.'],
    ask: ['I saw you coming down from the mine last night. You’ve got your lamp on your cap, and I’ve got mine on a pole.', 'I had a wedding ring once, plain silver. I sold it to buy flour in the Hunger Winter. My Annis said she didn’t mind, but I know she did.', 'They’d make me a new one at the Guild Hall, if I bring the silver myself. Would you melt me a small bar? It doesn’t have to look nice.'],
    thanks: ['It’s heavier than I thought! And you brought that down from the mine yourself?', 'She’d have been seventy on Sunday. I’ll take the ring to her, she’s in the yard at St Orrin’s. Here, this is for you. I’ve been saving up for it.'],
    fav: ['A bar for Josse', 'Melt a bar of pure silver, 15 grams or more, and take it to Josse.'], mark: 'Hesper buys ore and stones, and bars are worth more than ore.',
  },
  clock: {
    letter: ['Every year, on the ninth of November, there was a parcel for you. There was always a broken clock in it, and never a name. You learned your trade by mending them, one after the other.',
      'This year there was no clock. There was a key, wrapped in a page from an old calendar, and somebody had written on the back of it:',
      '“Linden Square, Caldmere. The house with the clock over the door. The last one is standing in there. I can’t mend it. Perhaps you can.”', 'There is no name on it this time either.'],
    where: ['The house with the clock', 'You’re standing in front of it. The door is open, and somebody is inside. Go in and talk to them.'],
    meet: ['So you’re the one with the key. I’m Henrike Tack, I look after the big clock in the tower. I saw a light in here on Tuesday, and when I came down, there was nobody.', 'It wasn’t me who sent it to you, and I don’t know who it was. I’d tell you. I’d like to know it myself.', 'The bench at the window is good, and there’s some brass underneath it. That’ll do for a small clock. There was an old one in here that doesn’t run, and I’ve hung it over your desk. You’ll have to sleep under the counter for now. There are two more floors above us, but the pigeons have got them.'],
    rooms: ['Somebody has been in here not long ago. The bed under the counter is made, there’s wood by the hearth, and there’s no dust on the table.', 'Over the desk there’s an old clock. It isn’t running. All the ones that came in the parcels were stopped at some odd time, and you never thought about it. This one says ten to four.'],
    thing: ['The clock that doesn’t run', ['It’s an old wall clock with a painted face. It has stopped at ten to four, like somebody had put a finger on it.', 'You’ve opened it three times now. Nothing is broken. It just doesn’t want to run.']],
    owe: ['Three years of rent', 'Nobody has paid the rent for your shop for three years', 'Pay the rent for the shop', 'That is the full amount. I’ve looked it up for you. The house has never had an owner in my books, only somebody who paid in coins and never left a name.'],
  },
  glass: {
    letter: ['Lorenz Amory died in September, in his sleep. You were his last apprentice, and he talked about you more than about his windows.',
      'You know about the great window. He worked on it for six years, and it ruined him. There’s no money left. But his glasshouse in Caldmere is still there, and so are his drawings, and he wanted you to have both.',
      'It’s the round house on the Millstream, with the glass roof. The furnace has been cold for three years, and some of the panes have come down. I’ve had the chimney swept.', 'Astrid Dorrit'],
    where: ['The house with the glass', 'You’re standing in front of it. Astrid Dorrit, who wrote the letter, is waiting inside. Go in and talk to her.'],
    meet: ['You’re Lorenz’s apprentice. I’m Astrid. You hold your hands a bit away from your body, as if they were still hot. He did that too.', 'He was the best of us, and he never learned to count. That window took everything that he had. I told him to stop, and he always said “next week”.', 'The furnace draws well when the wind comes from the west. The rods are in the box, and the lamp’s full. Half of the roof is broken, so I’ve put some buckets out. His drawings are over the desk. I haven’t looked at them. They’re yours.'],
    rooms: ['It’s one big round room, with the furnace in the middle and his bed right next to it. He always slept where it was warm.', 'Over the desk hangs the drawing of the great window. You know it well. But you’ve never seen it from so close, and you’ve never noticed that one of the panes is empty.'],
    thing: ['The drawing of the great window', ['Lorenz drew every single pane of it, and wrote the colour next to it in his small handwriting. Blue from Sarn. Green, but not too much.', 'Only one pane, near the bottom, is empty. There’s a question mark in it.']],
    owe: ['What Lorenz owed', 'Lorenz never paid the last bills for his lead and his coal', 'Pay what Lorenz owed', 'Then his account is closed. He used to bring me a glass marble every time he came to ask for more time. I have eleven of them.'],
  },
  smith: {
    letter: ['We’ve heard that you go from farm to farm and mend what’s broken, and that you’ve never had a fire of your own. In Caldmere there’s a forge that nobody works in. Old Garrow died two winters ago, and since then it’s been cold.',
      'So this is our offer. You can have it, and you won’t pay any rent. There’s only one condition. The fire mustn’t go out for a year. The people on the Millstream say that it brings bad luck when that forge is cold, and I’m tired of arguing with them.',
      'His niece has the key.', 'Tamsin Reeve, for the Commons'],
    where: ['The house with the anvil', 'You’re standing in front of it. Sunniva Garrow has the key, and she’s waiting inside. Go in and talk to her.'],
    meet: ['You’re the one that Tamsin wrote to. I’m Sunniva. Show me your hands. ... Yes, all right.', 'This was my uncle’s forge. He worked here for forty years. The bellows squeak. They’ve always done that, so leave them.', 'There’s coal in the box, and some iron next to the bellows. Start with a hook, everybody can use a hook. The last thing that he worked on is hanging over the desk. I don’t know what it was going to be. You sleep up there on the loft, next to the chimney. He always said that it was the only warm bed on the Millstream.'],
    rooms: ['It’s one hall, as high as a church, with the fire in the middle and an old sail where the gate should be. The bed is a sack of straw, up on the loft.', 'Over the desk hangs a long piece of iron that isn’t finished. One end is twisted, very evenly. The other end is still a plain bar.'],
    thing: ['The piece that isn’t finished', ['It’s a bar as long as your arm. One half is twisted like a rope, and you can’t find a single mistake in it. The other half hasn’t been touched.', 'You’ve tried to think of something that looks like that. A gate? A lamp? A handle for something very big?']],
    owe: ['Coal on account', 'The town has paid for your first coal, and would like to have the money back', 'Pay for the coal', 'Good. Then the only thing you owe the town is a fire that doesn’t go out. I can see your chimney from here, by the way.'],
  },
  wood: {
    letter: ['I was on the quay in Sarn last month, and I saw a handrail on one of the ships. I stood there for so long that they asked me if I was all right. I asked who had made it, and they gave me your name.',
      'Caldmere needs somebody for the footbridges, the stairs and the market stalls. I used to do it myself, but I’m out in the woods most of the time now, and my knees don’t like ladders any more.',
      'There’s a workshop that goes with the job, on Linden Square, with a plane over the door. You can live in it, too. It’s an old ship, by the way. You’ll see. There’s wood in the rack.', 'Anselm Birk'],
    where: ['The house with the plane', 'You’re standing in front of it. Anselm Birk, who wrote the letter, is waiting inside. Go in and talk to him.'],
    meet: ['There you are! I’m Anselm. I’ve been sweeping since six, but there’s still sawdust everywhere. There always will be.', 'I built this bench when I was twenty. It’s level, I checked it yesterday. There are boards in the rack, birch and pine, and they’re yours. Make a spoon first, then you’ll know the tools.', 'And about the job. When something in town needs mending, people come to you. They won’t always say thank you, but they’ll all be walking on it. There’s a hammock for you up in the bow. And don’t mind the holes in the roof, it doesn’t rain every day.'],
    rooms: ['Your roof is a ship. Somebody has turned it upside down and put it on four walls, and you can see the ribs over your head. Outside, over the windows, you can still read her name, if you stand on your head. It smells of tar and pine.', 'You’ve hung your mother’s plane over the desk before you even took off your coat. She was a ship’s carpenter, and she never went anywhere without it.'],
    thing: ['Your mother’s plane', ['It’s small enough for one hand. She had it with her on eleven ships, and the wood has gone dark where her thumb was.', 'There are letters burned into the side. They aren’t hers. You’ve never found out whose they are.']],
    owe: ['Tools on account', 'The saw and the chisels in your workshop haven’t been paid for yet', 'Pay for the tools', 'That is the full amount. The stairs outside have been loose since the spring, by the way. I only mention it because you’re standing here.'],
  },
  herb: {
    letter: ['This is my last letter for a while. I have to go on a journey, and I don’t know how long it’ll take. I’ve been teaching you by post for four years now, and you know more than you think.',
      'Somebody has to be there when people start to cough. The shop is on Linden Square in Caldmere, the house with the mortar over the door. You’ll find my books in there, and most of the labels are right.',
      'The key is in this envelope. Please look after my patients.', 'Cecily Marsh'],
    where: ['The house with the mortar', 'You’re standing in front of it. The door is open, and somebody is inside. Go in and talk to them.'],
    meet: ['You’re here! I’m Bettany, I have the flower cart on the market. I’ve been watering everything twice a day, and I think I’ve drowned the sage.', 'Cecily didn’t tell anybody where she was going. One morning the shutters were closed, and there was a note on the door. It said: “Somebody is coming.” And that’s you.', 'Half the town’s got a cough at the moment, so that’s where I’d start. There’s thyme in the third drawer from the left, and honey on the shelf. The shop’s fine, but the garden’s got into the rest of the house. I’ve no idea how Cecily didn’t notice. You can sleep on the patients’ couch until you’ve cleared the stairs.'],
    rooms: ['The shop is tidy, and it smells of dried mint. Behind it there’s ivy growing across the floor. Her coat isn’t here, and neither are her boots. Her spectacles are lying on the table.', 'She’s hung your letters to her over the desk, all of them, in order. There’s one there that you never sent.'],
    thing: ['The letters over the desk', ['They’re your own letters, four years of them. She’s underlined things and written notes in the margin. “Good.” “No!” “Ask about this.”', 'The last one is in your handwriting, or in something that looks very much like it. You didn’t write it. It says: “I’ve found it. Come before the snow.”']],
    owe: ['Cecily’s bills', 'Cecily Marsh left a few bills behind, for bottles and for sugar', 'Pay Cecily’s bills', 'Then that’s settled. She’s always paid on the first of the month, for twenty-two years. That’s why I was surprised.'],
  },
  trade: {
    letter: ['I am writing to confirm the sale. On the third of this month you bought lot forty-one at my auction, by post and unseen. That is a storehouse on Linden Square in Caldmere, with a cart, and with everything that’s in it.',
      'I should mention that there’s rather a lot in it. The last tenant stopped paying nine years ago, and nobody has opened the door since then. There seem to be a few hundred crates, and there seem to be names on some of them.',
      'You can pay the rest of the price at the Assay House. I’m looking forward to meeting you.', 'Lucian Gaunt, Auctioneer'],
    where: ['The house with the scales', 'You’re standing in front of it. Lucian Gaunt, who sold it to you, is waiting inside. Go in and talk to him.'],
    meet: ['Ah, lot forty-one! Welcome to Caldmere. I’m Lucian Gaunt. I have to say, most people have a look at a thing before they buy it.', 'I’ve had the salt and the candles put at the front for you. You can sell those. The crates with the names on them are in the back, and I haven’t touched them. I think that they belong to somebody.', 'The cart is sound, and there’s a carter who hasn’t got enough to do. Read the prices before you sell anything. And you’ll have to sleep on top of the crates, I’m afraid. Somebody has hung up a hammock there.'],
    rooms: ['There’s a hammock on top of the crates at the back. The stairs up to it are made of crates, too.', 'The last tenant has left a list over the desk. There are thirty-one names on it, with an address next to each one, and none of them has been ticked off.'],
    thing: ['The list with the names', ['Thirty-one names, thirty-one addresses. Some of the streets aren’t called that any more.', 'At the top it says: “To be delivered.” And underneath, in the same handwriting, but much smaller: “When it is safe.”']],
    owe: ['The rest of the price', 'You still owe the auction house the rest of the price for lot forty-one', 'Pay for lot forty-one', 'Thank you. I’ll tell Mister Gaunt. He’ll pretend that he’d forgotten about it.'],
  },
  brew: {
    letter: ['You asked me if I knew the cellar where your grandmother learned to brew. I do! It’s three doors down from me, under the street, and it’s empty. People here still talk about her beer. My father used to say it was the only thing that could make him sing.',
      'You wrote that one line of her recipe is crossed out, and that you can’t get it to taste right without it. I can’t help you with that. But the copper that she learned on is still in there. If you want to find out, that’s where I’d do it.',
      'The rent isn’t much. Come, and bring the recipe!', 'Hamish Staveley'],
    where: ['The house with the tankard', 'You’re standing in front of it. Hamish Staveley, who wrote the letter, is waiting inside. Go in and talk to him.'],
    meet: ['You’re her grandchild! Come here, let me look at you. Yes. It’s the eyes.', 'So, this is it. She stood right there, on a box, because she couldn’t see into the copper otherwise. I’ve scrubbed it for you. There’s malt for one brew, and some hops.', 'Small ale’s the easiest, and everybody drinks it. You have to wait for it, though, that’s the hard part. But your bed is right over there, in that old barrel, so at least you can wait lying down. And mind the third arch, the water in there comes up to your knees.'],
    rooms: ['It’s a cellar with arches of brick, and the windows are right under the ceiling. You can see people’s boots go past. Somebody has put a sack of straw into an enormous old barrel, and that’s your bed.', 'You’ve pinned your grandmother’s recipe over the desk. You know it by heart, all of it, except for the one line.'],
    thing: ['Your grandmother’s recipe', ['“Water, malt, hops, and a night by the open window.” And then there’s the line that she crossed out, so hard that the pen went through the paper.', 'You’ve held it against the light a hundred times. The first letter could be an S.']],
    owe: ['A year’s rent', 'The rent for the cellar has to be paid for a whole year', 'Pay the rent for the cellar', 'That’s the whole year, then. My grandmother had a barrel of hers at her wedding. She said that she couldn’t remember the wedding very well.'],
  },
  inn: {
    letter: ['Captain Berrow died in the autumn. He ate at your table on the Marigold every evening for two winters, so you’ll remember him. He was the one who never said anything, and always brought his plate back himself.',
      'He had a little cookshop in Caldmere, on Linden Square, and he’s left it to you. There’s one condition, and he was very strict about it. One table always has to stay free.',
      'He didn’t say who it’s for. I’ll be there when you come, and there’ll be something to eat.', 'Roz Tarry, at the Drowned Lantern'],
    where: ['The house with the bed over the door', 'You’re standing in front of it. Roz Tarry, who wrote the letter, is waiting inside. Go in and talk to her.'],
    meet: ['You’re the cook from the Marigold! I’m Roz. Come here, love. No, closer, I can’t hug you from there.', 'He came to me whenever he was in port, and he always talked about your soup. That was the only thing he ever talked about. I asked him once who the table was for, and he just looked at the door.', 'So, the left ring gets hotter than the right one, and there’s a sack of vegetables in the cupboard. Cook a soup, and open the door, so that they can smell it. He slept in the bed by the fire, and that’s yours now. But stay off the stairs, love, they’re rotten. Eat something yourself before you start, or you’ll be horrible by three o’clock.'],
    rooms: ['It’s as tidy as a cabin in here. The captain slept in the bed by the fire, behind the red curtains, and he nailed two boards across the stairs.', 'Over the desk hangs a small card in a frame. It says: “Reserved.” There’s another one like it on the small table by the desk, and the lamp next to it is lit.'],
    thing: ['The card from the free table', ['“Reserved.” The corners are soft, as if somebody had picked it up every evening and put it down again.', 'There’s a date on the back. It’s the day when the harbour froze, in the Hunger Winter.']],
    owe: ['The licence', 'A cookshop needs a licence, and the captain’s has run out', 'Pay for the licence', 'Then you may cook for anybody who comes in. The captain always paid in very small coins. I think that he saved them up in a jar.'],
  },
  farm: {
    letter: ['Since the Hunger Winter there’s been a law in Caldmere. When a farm stands empty, the town gives it to anybody who can bring in a harvest within one summer.',
      'There’s one left, past Hollin End. I won’t lie to you. The roof leaks, the barn has holes in it, and most of the fields are full of brambles. But the soil’s good. I’ve kept four strips clear, because I couldn’t stand looking at it any more.',
      'The house is open. If you’re quick, one of the strips is just getting ripe.', 'Gudrun Thwaite'],
    where: ['Gudrun Thwaite', 'Gudrun Thwaite, who wrote the letter, is standing by the house. Go and talk to her.'],
    meet: ['You came! I’m Gudrun. So, this is it. Don’t look at the roof, look at the soil.', 'Nobody’s lived here for nine years. I’ve kept those four strips going, and one of them is ripe. The potatoes have to come out of the ground this week. The seeds for the others are in the drawers under the window, pay me when you can.', 'Bring in a harvest this summer, and nobody can take it away from you. If you want to sell in town, you can use my store on Linden Square, and my cart. But go in first and have a look at your house. I’ve put a bucket under the worst of it.'],
    rooms: ['It’s dry in here, apart from the one corner with the bucket. Somebody has scrubbed the long table, laid a fire, and put a blanket on the bench next to it.', 'There are pencil marks on the door frame over by the desk, with names next to them. Children have grown up in this house.'],
    thing: ['The marks on the wood', ['Four children, and a mark for every birthday. Jonas, Elsbeth, Till, and the smallest one is only called “Bean”.', 'They all stop in the same year.']],
    owe: ['The seed loan', 'The town has lent you the money for the seeds and for the new part of the roof', 'Pay back the seed loan', 'That’s all of it. I’ll write “harvest” next to it. There’s a column for that in my book, and I haven’t used it for years.'],
  },
  delve: {
    letter: ['You won’t remember the lantern house. You were four years old when they carried you into it. You’d gone down into the cellars after a cat, and it took them two days to find you.',
      'When somebody went down under the town and didn’t come back, the lantern keepers went to look for them. There were nine of them once. The last one was Edric Vale. He died in the spring, and since then the house has been dark.',
      'There’s a board on his wall, with the names of everybody who was never found. Yours was on it for two days. I thought that you might like to see it.', 'Philippa Orme, at the museum'],
    where: ['The lantern house', 'You’re standing in front of it. Philippa Orme, who wrote the letter, is waiting inside. Go in and talk to her.'],
    meet: ['It’s you! I’m Philippa. The last time I saw you, you were this big, and you were wrapped in three blankets, and you wouldn’t let go of the cat.', 'I’m not asking you to do what they did. But somebody should have the key, and I think that Edric would have liked it to be you.', 'The shaft goes down to the old cellars. The sword on the rack was his. Take it, and put it on before you climb down, please. And come back up while you still can. That was the first thing they taught everybody. Your bed’s at the back, on the other side of the shaft. Mind the edge if you get up at night.'],
    rooms: ['It’s a round room with thick walls, and in the middle of it there’s a hole that goes down further than you can see. An iron ring with eight hooks hangs over it, but there isn’t a single lantern on it any more.', 'The board is hanging over the desk. There are a lot of names on it. Yours is the only one that’s crossed out.'],
    thing: ['The board with the names', ['Forty-three names, with a date next to each of them. Some of them are so old that you can hardly read them.', 'Yours is near the bottom, with a thick line through it, and next to it somebody has written: “Home.”']],
    owe: ['Oil and rope', 'The lantern keepers never paid for their last oil and their last rope', 'Pay for the oil and the rope', 'Then the keepers don’t owe anybody anything any more. Edric Vale came in here every month and said that he was sorry. He never had to.'],
  },
};
// Josse, when you meet him for the first time and he doesn't know you
export const JO = 'You’re new here, aren’t you? I’m Josse. I light the street lamps, so I know every door in this town. It’s nice to see a light in yours.';
// The empty house in Tinker's Lane
export const TH = {
  door: ['The shutters are closed. There’s a sign over the door with a ring on it, and behind the glass there’s a card: “Enquiries to H. Quill, Assay House.”', 'Through the gap you can see an empty room with a hearth in it. Somebody has swept the floor.'],
  ask: 'Ask about the empty house in Tinker’s Lane',
  busy: 'That was Osric Thale’s workshop. Settle your own account first, please. After that I’ll gladly tell you about somebody else’s.',
  tell: ['That was Osric Thale’s workshop. He was a goldsmith, the best that we ever had. And then they found glass in a crown, where there should have been rubies.', 'He never said a word about it, and he died in the debtors’ ward. The house still belongs to the bank. Nobody wants it. People here say that it’s unlucky.', 'If you’d like to learn the trade, there’s no better place for it. The hearth is good, and so is the light. With everything that was still owing on it, it comes to nine hundred crowns.'],
  yes: 'Then it’s yours. Here’s the key. I should tell you that I gave evidence against him, and I’ve thought about that a lot. I’m glad that somebody is going to work in there again.',
  first: ['It’s colder in here than it is in the lane. Somebody has swept the hearth. The tools are all gone, but you can still see the hooks that they hung from.', 'There’s room for a furnace by the chimney and for a bench under the window. Corwin Ashe, across the lane, sells both.'],
};
export const FIRE = ['The fire’s burning, and it’s nice and warm here.', 'There would be room on the hearth for a clay furnace. Corwin Ashe in Tinker’s Lane sells them for 30 crowns. With one of those you could melt ore into bars at home.'];
export const NODEBT = 'No guild may take you in while you still owe somebody money in this town. It’s an old rule, and it’s the same for everybody. Settle it with Miss Quill at the Assay House, and then come and see me.';
// What Ysolde says when you come into the Guild Hall for the first time (instead of YS.hi in startwords.js)
export const HI = {
  mine: 'You’re from the mine, aren’t you? Bram Tolliver told me about you. He knew your father, and he says that you work the same way. I think that he meant it kindly.',
  clock: 'You have the clock shop on Linden Square, don’t you? Henrike Tack told me about you. She doesn’t talk much, but she talked about you for quite a while.',
  glass: 'You’re in Lorenz Amory’s old glasshouse, aren’t you? Astrid Dorrit told me about you. She doesn’t often praise anybody, so I was curious.',
  smith: 'You’re the new blacksmith on the Millstream, aren’t you? Sunniva Garrow says that you know how to hold a hammer. From her, that’s a lot.',
  wood: 'You have the woodworking shop on Linden Square, don’t you? Anselm Birk told me. He’s very happy that somebody’s working in there again.',
  herb: 'You’ve taken over from Cecily Marsh, haven’t you? Half of my apprentices were coughing last winter. I’m glad that somebody’s there again.',
  trade: 'You’ve bought the storehouse on Linden Square, haven’t you? Lucian Gaunt told me about you. He thinks that you have a good eye for a price.',
  brew: 'You have the small brewhouse on the Millstream, don’t you? When the wind is right, I can smell the malt up here. I like it.',
  inn: 'You have the cookshop on Linden Square, don’t you? Two of my apprentices had their supper there yesterday. They told everybody about it.',
  farm: 'You’ve got the old farm outside the gate, haven’t you? Gudrun Thwaite told me about you. We don’t see many farmers in here, and I think that’s a pity.',
  delve: 'You live in the lantern house, don’t you? Philippa Orme told me about you. Please be careful down there. I knew some of the people on that board.',
};
export const JOINM = 'You want to be in a guild for miners? There isn’t one at the moment. Bram Tolliver would have to start it again, and he says that he’s no good at speeches. Bring down some more ore, and then ask him. He’ll say no the first time.';
// Lines that other people say differently when you didn't come because of Osric Thale. dig: Bram, to the miner
export const SAY9 = {
  dig: 'The bright veins in the rock are ore, so use your pick on those. When you see a crystal, switch to the chisel, because a pick will smash it. Keep an eye on your bag, and come back up when it’s full.',
  bram: ['You’re new here, aren’t you? I’m Bram Tolliver, I run the mine.', 'The Old Adit is open to anybody. The owners think it’s worked out, but there’s plenty left if you’re ready to dig for it.', 'The bright veins in the rock are ore, so use your pick on those. When you see a crystal, switch to the chisel, because a pick will smash it. Keep an eye on your bag, and come back up when it’s full.'],
  corwin: 'Hello. I don’t think we’ve met. I’m Corwin Ashe. I sell furnaces and benches, and the tools that go with them.',
  tamsin: 'You’re new here, aren’t you? I’ve got a stall standing empty, but I can’t let it to anybody who owes the city money. Settle that with Hesper at the Assay House first, and then come back to me.',
  stall: 'Done, it’s yours. It’s the one with the green awning, next to the baker.',
};
// Hesper, when she gives you the key to Thale's house
export const GOLD9 = 'This was among his belongings: a page from his notebook. Four more were torn out after it. I have kept it for nine years because I wasn’t sure whom to give it to. I think it should be you.';
export const MOVED9 = ['Every trade in Caldmere has a home of its own now, and so do you. You live and work under the same roof: there’s a bed, a stove, a wardrobe and a desk, and there’s room for everything that you own. This is where you’ll wake up from now on, and your money has been brought over as well.', 'The house in Tinker’s Lane is still yours. Nothing has been taken away.'];
export const MOVED = ['Every trade in Caldmere has living rooms now, and so do you. They’re behind your workshop: go through the door at the back. There’s a bed, a stove, a wardrobe and a desk in there, and there’s room for everything that you own. This is where you’ll wake up from now on, and your money has been brought over as well.', 'The house in Tinker’s Lane is still yours. Nothing has been taken away.'];
