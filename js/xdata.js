// The fourth circle: nine enchantments that are awake. Each one begins as a question in the notebook, is answered at the benches of the round house, and is then put on a piece at the enchanting table.
// Only data. What they do: xench.js. How enchanting works: enchant.js, craft_enchant.js. The notebook: magic.js.
import { signs$sign as sign } from './core.js';


// ---- xdata2.js
const $xdata2 = (() => {
// The second nine enchantments of the fourth circle. They only turn up in the notebook after the second rank. Only data, like xdata.js, which puts them together with the first nine.


const P = (...a) => a;
const ORDER6 = ['xwarmth', 'xfirst', 'xherb', 'xorder', 'xslip', 'xback', 'xset', 'xtenth', 'xfade'];
const X6 = {
  xwarmth: { e: 'ember', n: 'Good company', d: 'Your animals and your guards hit harder as long as they stay close to you.' },
  xfirst: { e: 'dawn', n: 'Before breakfast', d: 'The first few pieces of work that you do each day take no time at all.' },
  xherb: { e: 'root', n: 'Waybread', d: 'When you’re badly hurt, a plant grows out of the ground next to you. It heals you when you pick it.' },
  xorder: { e: 'tide', n: 'Word of honour', d: 'People pay more for their orders, and they wait longer for them.' },
  xslip: { e: 'tide', n: 'Black ice', d: 'When you step aside in a fight, you leave a patch of ice behind.' },
  xback: { e: 'storm', n: 'There and back', d: 'When your weapon can’t reach what’s in front of you, it flies there by itself and comes back into your hand.' },
  xset: { e: 'moon', n: 'One family', d: 'Everything that you wear counts as a matching set, whatever it’s made of.' },
  xtenth: { e: 'ember', n: 'Every tenth', d: 'Every tenth blow of your weapon sets fire to everything around you.' },
  xfade: { e: 'moon', n: 'Out of sight', d: 'When you’ve hardly any life left, nothing notices you for a few seconds, and you can get away.' },
};
const QU6 = {
  xwarmth: { q: 'Why is it warmer when you’re not alone?', el: 'ember', ex: P('flame', 'scales'), salts: ['red', 'yellow', 'violet', 'green'], goal: [5, 2, 1, 0], stone: [1, .56, .34], sign: sign(['flower', 5, 0, 0, 'curl']),
    from: 'It was cold in the workshop this morning until somebody came in, and they hadn’t even touched the stove.',
    page: P('“My daughter crept into my bed last night because of the thunder. I’d been cold for hours, and five minutes later I was warm, and so was she. Where did it come from? Neither of us had any to spare.”', '“I’ve tried it with two bricks from the oven. When they lie next to each other, they stay warm for nearly twice as long. So each of them must be keeping the other one warm.”', '“I need a flame like the one in a stove that everybody is sitting round: a lot of red, some yellow, and a little violet. And then the scales have to show me how two stones can keep each other going.”'),
    got: { flame: 'Element: Ember. Red with a little yellow, like a stove with its door open.', scales: 'Figure: two stones that keep each other going. Neither of them slows down.' },
    first: P('You put the piece on, and at first you don’t notice anything. Then you go down to the well, and a cat from the lane comes in through the open door and sits down on your feet.', 'It stays there until you leave. Your own animals will probably notice it even more.') },
  xfirst: { q: 'How late is it when nobody is awake yet?', el: 'dawn', ex: P('light', 'wheel'), want: [1, 1, 1], sign: sign(['spiral', 1.2, 270, 1, 'curl']),
    from: 'You woke up early today, and you’d cleaned the whole stove before the bell rang for the first time.',
    page: P('“Between the first light and the first bell, I can do more than in the whole morning after it. I’ve written it down: I swept the stairs, answered two letters and mended my shoe, and only then did the bell ring five.”', '“After breakfast I need an hour for a single letter. So something is different about the early time. Perhaps it only begins to count when somebody looks at a clock.”', '“I’d like to keep some of it for my work. The light has to be white, like the window just before the sun comes up, so I need all three glasses. Then I’ll look for the path of a spark that is back before the clock has ticked.”'),
    got: { light: 'Element: Dawn. All three colours together, like a window before sunrise.', wheel: 'Figure: a spark that’s already back when the clock has only ticked once.' },
    first: P('You try it with the dishes. You wash everything, dry it and put it back on the shelf, and when you look at the clock, it’s still the same minute.', 'In the evening you try it again, and it takes you half an hour, as it always does. It seems to work only in the morning, with the first things that you do.') },
  xherb: { q: 'How does the right plant know where to grow?', el: 'root', ex: P('bath', 'still'), form: 'clover', bc: [.46, .80, .36], sc: [.52, .92, .44], sign: sign(['leaf', 1, 270, 0, 'line']),
    from: 'You cut your finger on the wall by the river, and the leaf that helps against it was growing right next to your hand.',
    page: P('“Where there are nettles, there are dock leaves as well, and you never have to walk more than three steps to find one. I looked at six places on the way to the mill, and it was the same at every one of them.”', '“I think that plants can tell when something near them is hurt. They can’t come to you, so they do the only thing they can: they grow there.”', '“I’ll try to make a crystal with three leaves, so that it knows what it’s supposed to become. For the drops, I’ll put green leaves into the still, and I’ll keep only the part that smells like a meadow after mowing.”'),
    got: { bath: 'Element: Root. Three leaves on one stem, and all of them are the same size.', still: 'Figure: a green drop. It smells like a meadow after mowing.' },
    first: P('You have a small scratch on your thumb from this morning. Something moves between the floorboards next to your shoe: three leaves, and then a white flower.', 'You pick it and hold it against the scratch. A minute later you can’t even find the place any more.') },
  xorder: { q: 'What holds a promise together?', el: 'tide', ex: P('still', 'light'), sc: [.34, .80, .70], want: [0, 1, 1], sign: sign(['knot', 1, 270, 0, 'curl']),
    from: 'A customer paid you in advance today for something that you haven’t even begun, and they didn’t ask for a receipt.',
    page: P('“The woman from the farm brought me the six crowns that she’s owed me since spring. I’d forgotten all about them, but she hadn’t. She walked two hours to get here, and there was nothing written down anywhere.”', '“I’d like to know how that works. The sea comes back twice a day, and nobody has to remind it. I think it’s something like that, and so I’m going to start with salt water.”', '“I need something from the still that goes cloudy and always clears up again. And then green and blue light together, the colour of the harbour when the boats come home.”'),
    got: { still: 'Element: Tide. A drop that goes cloudy and clears up again, over and over.', light: 'Figure: green and blue light, as steady as the harbour on a calm evening.' },
    first: P('You put your hand on the piece and say out loud that you’ll clean the still tomorrow. The piece gets a little heavier. The next day you clean the still, and it’s as light as before.', 'People seem to feel it as well. They trust you with more money, and they don’t mind waiting.') },
  xslip: { q: 'Why do you always slip on the one stone that looks dry?', el: 'tide', ex: P('still', 'sand'), sc: [.72, .90, .96], fig: [3, 6, -1], sign: sign(['wave', 3, 90, 1, 'line']),
    from: 'The step in front of your door was icy this morning. You knew about it, and you slipped on it all the same.',
    page: P('“Half the lane has fallen down today, always at the same place in front of the baker’s. And there was hardly any ice there! It was so thin that you could see every stone through it.”', '“The thick ice on the pond isn’t half as slippery. I went out there with my daughter, and we compared them. It’s the thin kind that takes your feet away, and all it needs is a little water and a cold draught.”', '“I’ll keep the fire under the still very low and take what comes out at the end, when it’s nearly cold. And in the sand I’m looking for thin lines that run past each other and hardly touch.”'),
    got: { still: 'Element: Tide. A drop so clear that you can only see it from the side.', sand: 'Figure: thin lines that run past each other and hardly touch.' },
    first: P('You take a step to the side, and there’s a crackling noise behind you. A patch of ice has grown on the floor, exactly where you were standing.', 'After a few seconds it’s gone again. The floorboards aren’t even wet.') },
  xback: { q: 'What comes back when you throw it away?', el: 'storm', ex: P('wheel', 'scales'), stone: [.30, .84, 1], sign: sign(['hook', 2, 270, 0, 'back']),
    from: 'You threw a crust of bread to the gulls this morning, and the wind blew it straight back at you.',
    page: P('“I’ve thrown the old cellar key out of the window nine times today, and I’ve had to go down and fetch it nine times. The neighbour asked me whether I was feeling all right.”', '“But I know that it’s possible. There are stars with a tail that fly away from us for seventy years, and then they turn round and come back. Something must be pulling at them the whole time, even when they’re so far out that nobody can see them.”', '“I’ll begin with the spark, because it always finds its way back to the wheel. And then I’ll try it on the scales: the small stone has to fly out as far as it can without getting lost.”'),
    got: { wheel: 'Element: Storm. It jumps off the wheel and is back before you’ve blinked.', scales: 'Figure: a small stone that flies out very far, slows down, and comes home.' },
    first: P('You hold the piece in one hand and throw a spoon across the room with the other. It flies as far as the bookcase, turns round in the air and comes back to you.', 'You only just catch it. You’d like to try it with something heavier, but not in here.') },
  xset: { q: 'How can you tell that two people are sisters?', el: 'moon', ex: P('stars', 'scales'), stone: [.80, .72, .96], sign: sign(['comb', 4, 90, 1, 'curl']),
    from: 'Two women came past your stall today. You knew at once that they were sisters, although they don’t look like each other at all.',
    page: P('“I sold a brooch to a woman last winter, and a ring to the same woman today. They’re made of different metals and have different stones. But when she put them both on, everybody could see that the same person had made them.”', '“The pieces seem to know it, too. I left all of my own rings in one drawer overnight, and in the morning every one of them was a little stronger.”', '“It’s the same with the pictures in the sky. The stars in them are terribly far away from each other, and we still see one picture. I’ll look for one with the frame, and then I’ll put a light stone and a heavy one on the scales, to see whether they can learn to move together.”'),
    got: { stars: 'Element: Moon. You saw the whole picture before you saw the stars in it.', scales: 'Figure: a light stone and a heavy one that move in step.' },
    first: P('You take off everything that you’re wearing and lay it on the slate, one piece next to the other. When you put the new one beside them, all of them begin to ring, very quietly, and on the same note.', 'You put everything back on again. It feels as if it all belonged together.') },
  xtenth: { q: 'How often do you have to strike a flint before it burns?', el: 'ember', ex: P('flame', 'sand'), salts: ['yellow', 'white', 'red', 'blue'], goal: [4, 3, 1, 0], fig: [4, 0, 1], sign: sign(['star', 10, 0, 0, 'line']),
    from: 'You needed ten tries to light the lamp last night. The first nine gave you nothing but sparks.',
    page: P('“The fire had gone out this morning, so I took the flint. I counted: nothing nine times, and at the tenth try it burned. At noon it was the tenth again, and in the evening, too.”', '“I don’t think that the tenth spark is any better than the others. The ones before it have warmed everything up a little, and then one more is enough.”', '“So I’m looking for something that can count by itself. The flame should have the colour of a spark, yellow with a lot of white and a little red. And in the sand I need a net, with all of its meshes the same size.”'),
    got: { flame: 'Element: Ember. Yellow and white, as bright as a spark, and it stays like that.', sand: 'Figure: a net with meshes that are all the same size.' },
    first: P('You tap on the table with the piece, nine times, and nothing happens. At the tenth tap, the candle on the other side of the room is burning.', 'You blow it out and count again. It’s the tenth tap every time.') },
  xfade: { q: 'Where is the mouse when the cat can’t see it?', el: 'moon', ex: P('stars', 'sand'), fig: [1, 5, -1], sign: sign(['arch', 2, 90, 0, 'back']),
    from: 'There was a mouse in the workshop today. You looked straight at it, it sat still, and a moment later you couldn’t have said where it was.',
    page: P('“The mouse was sitting in the middle of the floor, with nothing to hide behind. The cat walked past it, so close that her tail nearly touched it! And the mouse just sat there and looked at the floor.”', '“I’ve seen the same thing on the market. When I’m in a hurry, everybody stops me for a chat. When I’m tired and only want to go home, people look right past me.”', '“So I need the new moon, which is up there in the sky although nobody sees it. And the sand should show me a pattern in which all the lines go around one place and leave it empty.”'),
    got: { stars: 'Element: Moon. You turned the frame to a place where there seemed to be nothing, and there she was.', sand: 'Figure: lines that all go around the same empty place.' },
    first: P('Nothing happens when you put it on. You stand in front of the mirror for a while, and you can see yourself quite clearly.', 'It seems to be waiting until you really need it.') },
};
for (const k in QU6) { QU6[k].lv = 3; QU6[k].late = 1; } // late: only after the second rank, and at the prices of the third circle
return { ORDER6, X6, QU6 };
})();
const { X6, QU6, ORDER6 } = $xdata2;

export const ORDER4 = ['xlamp', 'xgrow', 'xgive', 'xnear', 'xwell', 'xcatch', 'xstep', 'xshow', 'xward', ...ORDER6];
// x: 1 keeps them apart from all the others: a piece can only carry one of these, and nobody finds them by burning two plants
export const X4 = {
  xgive: { e: 'ember', n: 'Giving back', d: 'Every piece that you finish sends some of its warmth back into your well, as mana.' },
  xlamp: { e: 'dawn', n: 'Night light', d: 'Your Glimmer costs nothing, stays with you for as long as you are out, and shines further.' },
  xshow: { e: 'dawn', n: 'Eye-catcher', d: 'People notice you. More of them come to your door with an order.' },
  xward: { e: 'root', n: 'Stone guard', d: 'Once a day, a heavy blow doesn’t do anything to you.' },
  xgrow: { e: 'root', n: 'Green footsteps', d: 'The beds in your garden are watered when you walk past them.' },
  xcatch: { e: 'storm', n: 'Quick hands', d: 'Once a day, a gem that breaks while you’re digging it out is whole again.' },
  xwell: { e: 'tide', n: 'Groundwater', d: 'Down in the mine and out in the forest, your mana slowly comes back by itself.' },
  xnear: { e: 'moon', n: 'Warm and cold', d: 'It gets warm when something hidden is near you: a chest, a walled-up room, or an echo in an old wall.' },
  xstep: { e: 'storm', n: 'Two steps', d: 'In a fight you can step aside twice in a row, and the second step takes you further.' },
};
Object.assign(X4, X6); for (const k in X4) X4[k] = { x: 1, t: 4, ...X4[k] };

const P = (...a) => a;
export const QU4 = {
  xlamp: { q: 'How does a light know when it has to go out?', el: 'dawn', ex: P('light', 'still'), want: [1, 1, 0], sc: [.96, .80, .40], sign: sign(['spiral', 2, 0, 0, 'line']),
    from: 'You blew out the lamp last night, and you could still see it for a moment afterwards.',
    page: P('“My little light goes out after four minutes. I’ve counted it several times now, and mostly I’m on the stairs when it happens. It’s just as bright at the end as it was at the beginning, so it can’t be tired.”', '“I think that I’m the one who lets go of it, without noticing. Something would have to hold on to it for me. A ring would be best, because I never take mine off.”', '“First I need the light of a lamp in a window, when you come home late: red and green, and no blue. And then a few drops from the still that keep warm by themselves. They only come after a long while, so I’ll have to be patient.”'),
    got: { light: 'Element: Dawn. Red and green light together, like a lamp in a window.', still: 'Figure: a drop that stays warm. An hour later you can still feel it on your hand.' },
    first: P('Your Glimmer comes out of your hand without being asked. It flies round the piece once and sits down on it for a moment, like a bird on a branch.', 'From now on you can take it along for as long as you like.') },
  xgrow: { q: 'Why is the grass always greenest next to the path?', el: 'root', ex: P('sand', 'still'), fig: [1, 6, 1], sc: [.62, .90, .56], sign: sign(['leaf', 1, 90, 0, 'curl']),
    from: 'There’s a strip of grass along your garden path that you’ve never watered, and it’s greener than everything else.',
    page: P('“I’ve walked to the well and back every day this summer, always the same way. Now I can see it from the upstairs window: a dark green line across the yellow grass.”', '“I spill some water, of course, but not that much. I measured it! The grass gets a lot more than I’ve lost.”', '“So something goes along with me. The sand can show me how it spreads out. I also need dew, and I’d rather make it myself than get up at four. If I keep the fire under the still very low, that should work.”'),
    got: { sand: 'Element: Root. Wide rings, which get weaker towards the edge.', still: 'Figure: a drop of dew. When you put it on a dry leaf, the whole leaf stands up.' },
    first: P('You walk once round the table with it, to see whether anything happens. There’s a crack between two floorboards, and when you look back, something small and green is growing out of it.', 'You step over it carefully on your way out.') },
  xgive: { q: 'Where does the warmth go when the work is done?', el: 'ember', ex: P('flame', 'bath'), salts: ['red', 'yellow', 'green', 'white'], goal: [4, 4, 1, 0], form: 'steps', bc: [.96, .62, .30], sign: sign(['square', 3, 45, 0, 'line']),
    from: 'You finished work at ten last night, and your hands were still warm this morning.',
    page: P('“I finished the clasp for my mother tonight. An hour later it was still warm, although the fire had been out for a long time. So some of what I’ve put into it is still in there.”', '“The clasp doesn’t need it. But if it went back into the well, I’d have enough for tomorrow! I’ll look for the right colour first: a forge that has just been shut down. That’s a lot of orange, with a little green at the edge.”', '“After that I’ll need a crystal that lets the warmth in at the top and leads it down, step by step.”'),
    got: { flame: 'Element: Ember. Orange with a little green, like the last coals in a forge.', bath: 'Figure: a crystal with steps that go down into it from all four sides.' },
    first: P('When you take the piece off the slate, there’s a gurgling noise downstairs. You go and look. The water in the well stands a finger’s width higher than before, and it’s steaming a little.', 'That was only for the enchanting. It’ll be a good deal more when you’ve finished a real piece of work.') },
  xnear: { q: 'How do you know that somebody is standing behind you?', el: 'moon', ex: P('stars', 'sand'), fig: [0, 5, -1], sign: sign(['eight', 1, 45, 0, 'back']),
    from: 'You turned round in the market yesterday, for no reason at all, and there was Pip Wick, who had been about to tap you on the shoulder.',
    page: P('“My daughter can’t hide from me. She can sit behind the curtain or in the big basket and not make a sound. When I come into the room, my neck gets warm on the side where she is.”', '“It works with other things as well. I’ve found my thimble like that, and the key to the cellar, and a box in the wall behind the stove that I hadn’t known about. There was a very old biscuit in it.”', '“The moon does it, too. You can feel where she is when there are clouds in front of her. I’ll look for her with the frame, and then the sand can show me what it looks like when something comes closer.”'),
    got: { stars: 'Element: Moon. You found the place behind the clouds at once, without looking.', sand: 'Figure: rings with one spot in the middle where nothing moves.' },
    first: P('The piece is cool, as metal should be. You carry it around the room. In front of the bookcase it gets warm, and when you move the big atlas, it’s nearly hot.', 'Behind the atlas there’s a wooden button on a string. Somebody small must have lost it here a long time ago.') },
  xwell: { q: 'Where does the water in the mine come from?', el: 'tide', ex: P('still', 'scales'), sc: [.30, .72, .98], stone: [.36, .70, 1], sign: sign(['wave', 2, 0, 0, 'line']),
    from: 'It hasn’t rained for days, and there was still water running down the wall next to the ladder.',
    page: P('“It hasn’t rained since June, and the ladder down into the mine is as wet as ever. I asked the foreman about it. He says that the rain from last year is only arriving now.”', '“So there’s always some on its way. I think it’s the same with what’s in my well. It comes up out of the ground everywhere and all the time, but so slowly that nobody notices.”', '“I want to catch a little of it on the way. I’ll put water from the ladder into the still and keep only the clearest part. And on the scales I can find out how hard it pulls, because everything down there wants to go where the water is.”'),
    got: { still: 'Element: Tide. A drop as clear as glass. It always runs towards the well, even when you tilt the plate the other way.', scales: 'Figure: a small stone that gets a push from below on every round, always at the same place.' },
    first: P('You hold the piece over the well on its chain, and the water underneath it begins to rise in the middle, only a little, as if somebody were breathing in.', 'It won’t do that in the city. But the mine and the forest are full of water that nobody uses.') },
  xcatch: { q: 'How long does it take for something to break?', el: 'storm', ex: P('wheel', 'sand'), fig: [5, 2, 1], sign: sign(['bolt', 3, 90, 0, 'back']),
    from: 'You dropped a cup this morning. You can still remember exactly what it looked like just before it hit the floor.',
    page: P('“The blue jug fell off the shelf today. I saw it fall, and I had enough time to think: oh, the jug. But I didn’t have enough time to put out my hand.”', '“There must be a very short moment in which the crack is already there, but the pieces haven’t come apart yet. A spark is faster than that. I’ve let one jump across a broken pin, and as long as it was there, the pin held.”', '“I’ll need the path of the spark, and then a figure with many thin lines that all meet. Like a cracked window, but the other way round.”'),
    got: { wheel: 'Element: Storm. The spark has already been there when you hear it.', sand: 'Figure: a cracked window. When you strike the plate again, all the lines close.' },
    first: P('You take an old cup from the shelf and drop it, to see whether it works. It does. There’s a crash, and then you’re standing there with a cup in your hand that hasn’t got a scratch.', 'You try it with a second cup as well, and have to sweep up the pieces. Once a day seems to be the limit.') },
  xstep: { q: 'Can you take the second step before the first one is over?', el: 'storm', ex: P('wheel', 'scales'), stone: [.40, 1, .92], sign: sign(['hook', 2, 90, 1, 'curl']),
    from: 'You slipped on the wet stairs this morning and caught yourself, and afterwards you couldn’t say how you’d done it.',
    page: P('“I nearly fell off the ladder today. One foot was already in the air, and then the other one was suddenly on the floor. There wasn’t really enough time for that!”', '“I’ve tried to do it again on purpose, but then I just fall down. You have to be in the middle of one step, and you mustn’t think about the next one.”', '“The spark does it all the time. When it arrives at one pin, it’s already leaving for the next. And on the scales I can slow it down: if you give the small stone a second push while it’s still flying, it goes twice as far.”'),
    got: { wheel: 'Element: Storm. It leaves one pin before it has quite arrived there.', scales: 'Figure: a small stone that speeds up in the middle of its round.' },
    first: P('You take a step to the left, and then you’re standing next to the window, which is on the right. You must have taken two.', 'You practise it for a while with the chairs pushed against the wall.') },
  xshow: { q: 'Why do you look at one person in a crowd, and not at the others?', el: 'dawn', ex: P('light', 'stars'), want: [1, 0, 1], sign: sign(['star', 7, 0, 0, 'curl']),
    from: 'There must have been thirty people at the market this morning, and the only one you remember is a man with a yellow button.',
    page: P('“Thirty people walked past my window today, and nobody stopped. Then I put the red glass in front of the lamp and a blue one behind it, and four of them came in!”', '“It has to come from the inside, though. I tried it again with a red cloth and a blue ribbon, and nobody even turned round.”', '“It’s the same with the sky. There are thousands of stars up there, and everybody looks at the same seven. I’ll turn the frame until I’ve got them, and then I’ll see what they have in common.”'),
    got: { light: 'Element: Dawn. Red and blue light. You can see it with the corner of your eye.', stars: 'Figure: seven stars. You always find them first, even when you’re looking for something else.' },
    first: P('You put the piece on and walk down to the fountain and back. Eleven people say hello to you, and you only know four of them.', 'When you come home, somebody has pushed a card under your door. They’d like to know whether you take orders.') },
  xward: { q: 'What does a stone do when you hit it?', el: 'root', ex: P('bath', 'scales'), form: 'dozen', bc: [.52, .64, .50], stone: [.62, .72, .56], sign: sign(['knot', 1, 90, 0, 'line']),
    from: 'You ran into the anvil with your knee yesterday. The knee is blue today, and the anvil looks the same as always.',
    page: P('“I’ve hit the doorstep with the big hammer eleven times. It has a white spot now, the hammer has a dent, and my wrist hurts. So where did all of it go?”', '“Bram says that it goes into the ground. One stone passes it on to the next, and that one passes it on again, until there’s so little left that nobody can feel it.”', '“I’d like to have something like that around me. The crystal should have the same flat side in every direction, because I can’t know where the blow will come from. And then I’ll put two stones on the scales and watch how one of them passes it on.”'),
    got: { bath: 'Figure: a crystal with twelve sides, and all of them are the same.', scales: 'Element: Root. When you knock on the big stone, the small one moves, and nothing else does.' },
    first: P('You knock on the piece with a small hammer, only once and not very hard. There’s a thud under the floor, and downstairs a jar falls over.', 'Your hand doesn’t hurt at all.') },
};
for (const k in QU4) QU4[k].lv = ['xward', 'xshow', 'xstep', 'xcatch'].includes(k) ? 3 : 2; Object.assign(QU4, QU6);
