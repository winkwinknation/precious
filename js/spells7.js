// Four spells for the kitchen, the larder, the farm and the brewhouse. Only words and numbers. The rules are in spells.js, and what they do is in foodmagic.js.
// Their questions only come up when you do the work they are for: need7 is filled in by foodmagic.js.
import { signs$sign as sign } from './core.js';

export const SP7 = {
  lowf: { n: 'Low flame', el: 'ember', cost: 16, k: 'C', b: 'The fire under your pan does as it’s told. Nothing that you have on the stove or in the oven can burn, until the dish is finished.', w: 'While you’re cooking.' },
  morn: { n: 'Fresh as this morning', el: 'moon', cost: 28, k: 'H', b: 'Everything in your larder and in your basket becomes three days fresher.', w: 'In your larder. Once a day.' },
  rain9: { n: 'Shower', el: 'tide', cost: 30, k: 'H', b: 'A small cloud comes over the hedge and waters everything that grows on your farm.', w: 'On your farm, in the window of any strip. Once a day.' },
  wyeast: { n: 'Wake the yeast', el: 'root', cost: 26, k: 'H', b: 'Whatever is fermenting in one of your tuns does a whole day’s work in a minute.', w: 'In your brewhouse. Once for every brew.' },
};
export const need7 = { lowf: () => false, morn: () => false, rain9: () => false, wyeast: () => false };
export const ORDER7 = ['lowf', 'rain9', 'morn', 'wyeast'];

const P = (...L) => L;
export const QU7 = {
  lowf: { q: 'How hot does a flame have to be?', el: 'ember', ex: P('flame', 'still'), salts: ['red', 'blue', 'white', 'green'], goal: [2, 5, 0, 1], sc: [.90, .62, .40], sign: sign(['leaf', 1, 90, 0, 'line']),
    from: 'You burnt an onion yesterday. The flame under the pan was no bigger than the one next to it, and next to it nothing had burnt at all.',
    page: P('“I’ve burnt the milk again. I only turned round for a moment! The milk had been waiting for that all morning, I’m sure of it.”', '“But there’s a flame that never burns anything. It’s the small blue one, right at the bottom, that you hardly see. The baker has shown it to me. He says that all the others are only there to be looked at.”', '“So I need a great deal of blue, and only a little red, so that it doesn’t go out. And something slow for the figure. The last drops that come out of the still are in no hurry at all.”'),
    got: { flame: 'Element: Ember. A low blue flame with a red edge. You can hold your hand over it.', still: 'Figure: a thick drop that takes its time. It’s warm, and it stays warm.' },
    first: P('The fire under the kettle has been roaring all morning. Now it sits down. The flames get small and blue, all of the same height, and the kettle stops rattling its lid and begins to hum.', 'You put a slice of bread on the grate and forget it on purpose. An hour later it’s golden brown on both sides.') },
  rain9: { q: 'Why does it rain on one side of the road?', el: 'tide', ex: P('still', 'scales'), sc: [.44, .70, .92], stone: [.50, .80, .96], sign: sign(['comb', 4, 0, 0, 'curl']),
    from: 'You walked home from the farm in the sun, and it was raining on the field on the other side of the road. There was a line across the gravel, as straight as if somebody had drawn it.',
    page: P('“My aunt has a cloud. She says so, at least. It comes at four in the afternoon, it stays over her beans for ten minutes, and it’s never once been over the neighbours’.”', '“I went and stood in it. It’s quite small! You could walk round it in the time that you need for an apple. I think it stays there because it’s got everything that it needs.”', '“I’ll make a clear, cold water that’s light enough to go up again. And I’ll put it on the scales with something that’s just as heavy, so that it knows where to stop.”'),
    got: { still: 'Element: Tide. It’s so light that a few drops of it stay in the air over the bottle.', scales: 'Figure: a stone that doesn’t go up and doesn’t come down. It stays where you want it.' },
    first: P('It forms over the table, about as large as a cushion. It’s grey at the bottom and white on top, and then it begins to rain on the only plant in the room, and on nothing else.', 'You move the pot to the other end of the table. The cloud waits for a moment, and then it goes after it.') },
  morn: { q: 'How does a cellar stop the time?', el: 'moon', ex: P('stars', 'bath'), lv: 2, form: 'octa', bc: [.70, .92, .88], sign: sign(['drop', 1, 90, 0, 'curl']),
    from: 'You found an apple in the larder this morning that you’d put there weeks ago. All the others were brown, and this one was still wet from the rain.',
    page: P('“There’s a stone shelf at the very back of our cellar, and whatever you put on it stays as it is. My grandmother kept a rose there. She’d been given it before my mother was born, and it had only just opened.”', '“It’s cold there, but the snow outside is colder, and nothing keeps in the snow. It must be the quiet. Nobody walks past. No light. Not even the time looks in there.”', '“I’ll ask the stars that hardly move. And I’d like to grow something clear and cold that looks the same from every side, so that nothing knows where to start.”'),
    got: { stars: 'Element: Moon. The stars round the pole. They’ve been in the same place since somebody first looked up.', bath: 'Figure: a stone with eight faces, and all of them are the same. It feels like a cellar step.' },
    first: P('You try it on the biscuits in the tin. They’ve been there since you got the key to the round house, and probably since before that.', 'There’s a small cracking sound, like ice on a puddle. Then the whole room smells of butter. You eat four of them, and only then does it occur to you that this may not have been a careful thing to do.') },
  wyeast: { q: 'Who’s doing all the work in the barrel?', el: 'root', ex: P('bath', 'scales'), form: 'bud', bc: [.92, .84, .52], stone: [.84, .74, .40], sign: sign(['spiral', 1.3, 0, 1, 'curl']),
    from: 'You put your ear to a tun, and it sounded as if a great many very small people were whispering in there. When you knocked, they stopped.',
    page: P('“The brewer lets me listen when he isn’t busy. He says that there’s somebody in there, and that nobody has ever seen them. They eat the sugar, they sleep when it’s cold, and they don’t like it when you slam the door.”', '“He calls them ‘the lads’. He says goodnight to them. I asked him if they answer, and he said: ‘In about ten days.’”', '“They’re alive, so I need something that grows. A round bud, the colour of beer foam, and then another one that comes out of it. And I’ll let two stones go round each other until neither of them wants to stop.”'),
    got: { bath: 'Figure: a round bud with a smaller one on its side. When you look away, there are two.', scales: 'Element: Root. A slow, warm circle that gets wider all by itself.' },
    first: P('There’s half a glass of apple juice on the windowsill. You hold your hand over it, and it begins to whisper, and then to talk, and then there’s foam running down the side of the glass.', 'The grey cat has a look at it, sneezes, and leaves the room. You try a little. It’s rather good cider.') },
};
