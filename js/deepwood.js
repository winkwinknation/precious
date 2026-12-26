// The two old places under the forest, as far as words and numbers go: what the doors want to see, who is inside, what is written there. halls.js does the rest.
// wood: the part of the forest that the door is in. fit: what opens it. gives: whether it stays there.
import { S, DESIGNS } from './state.js';

const FIGS = it => DESIGNS[it.design]?.kind === 'Carving';
export const WHALL = {
  mill: { n: 'The Drowned Mill', s: 'A water mill that sank into the Mere in a single night', lv: 8, wood: 2, floors: 4, pow: [2, 2.25, 2.5, 2.8], u: [150, 170, 190, 230], boss: 'miller', q: .7, th: 'mill', kinds: ['mace', 'sword', 'spear', 'sword'], many: f => .74 + .06 * f, metal: ['cu', 'fe', 'ag'],
    fit: it => ['wdpail', 'wdbowl', 'wdcup', 'wdcrate'].includes(it.design), what: 'Something made of wood that will hold grain: a bucket, a bowl, a lidded cup or a crate. You have to have made it yourself, and it has to be judged 70 or better. You only have to show it, and you get it back.', short: ' Show it something that will hold grain, a bucket or a bowl for example, made by you and judged 70 or better.',
    door: ['Only the roof still sticks out of the water, with half of the wheel next to it. A flight of steps leads down to a door under the gable. There is no water behind the door. You can hear something turning.', 'A board is nailed across it. It says: BRING YOUR OWN MEASURE.'], ask: 'A door under a roof', pick: 'What will you show it?', stay: 'Something in your storeroom would do for that.',
    yes: ['You hold it up in front of the door, and feel rather silly.', 'There is a knock from the other side, and then another one. The bolt slides back. A pale green light is burning on the stairs.'] },
  oak: { n: 'The Hollow Oak', s: 'Rooms that grew inside the oldest tree in the Old Dark', lv: 9, wood: 4, floors: 5, pow: [3.6, 3.9, 4.2, 4.5, 4.8], u: [420, 460, 500, 550, 640], boss: 'warden', q: .85, th: 'oak', kinds: ['sword', 'spear', 'mace'], many: f => .74 + .05 * f, metal: ['ag', 'ms', 'eg'],
    fit: FIGS, gives: 1, what: 'A wooden figure that you have carved yourself, judged 85 or better. It stays here, with the others.', short: ' It wants a wooden figure that you have carved yourself, judged 85 or better. It keeps it.',
    door: ['This oak is as wide as a house. The top of it broke off long ago. Between two of its roots there is an opening, and smaller roots have grown across it like the fingers of two hands.', 'Next to it is a niche, worn smooth. Little wooden figures stand all around it, hundreds of them, up to their knees in the moss. Every one of them is looking at the opening.'], ask: 'A tree with a door in it', pick: 'Which figure will you leave here?', stay: 'You have a figure that might belong here.',
    yes: ['You put your figure into the niche, among the others.', 'Something creaks, deep inside the tree. Then the roots let go of each other, very slowly, until there is room for one person to get through.'] },
};
// each of them has a place in the forest (forestdoors.js): how it is called on the prompt
export const PROMPT = { mill: ['Look at the door under the gable', 'Go down into the mill'], oak: ['Look at the opening between the roots', 'Go into the oak'] };

export const WWALLS = {
  mill: [
    { t: 'A painted board', p: ['ONE SACK IN TWENTY FOR THE MILLER. THAT IS FAIR, AND NOBODY EVER PAYS MORE.', 'Somebody has painted over the word twenty and written ten on top of it. Then they painted over the ten as well. Now it says five.'] },
    { t: 'Chalk on the wall', p: ['I HAVE SEWN TWENTY MEN OUT OF EMPTY SACKS AND STUFFED THEM WITH STRAW. I PUT THEM AT THE DOORS AND THE WINDOWS. FROM THE ROAD THEY LOOK LIKE GUARDS, AND I DON\u2019T HAVE TO FEED THEM.', 'Further down, in the same handwriting: ONE OF THEM TURNED HIS HEAD TODAY.'] },
    { t: 'A letter, nailed to the wall', p: ['\u201cDear Miller, my mother says you have told everybody that there is no flour left. My brother looked in at your window, and he says there is. We only need one sack. There are four of us. I can work for it. I am eight, but I am strong.\u201d', 'Somebody has written a price under it.'] },
    { t: 'The last wall', p: ['ALL ELEVEN CELLARS ARE FULL. TELL THEM THAT THERE IS NONE.', 'The writing below that is much worse, as if it had been done in a hurry: THEY HAVE OPENED THE SLUICE. THE WATER IS ON THE STAIRS. I HAVE ELEVEN HUNDRED SACKS DOWN HERE, AND I CAN\u2019T CARRY ONE OF THEM.'] },
  ],
  oak: [
    { t: 'The first wall', p: ['WE TOOK A TREE. SO WE PLANTED A TREE, AND WE CARVED A FIGURE FOR THE ONE THAT FELL. THIS IS HOW WE DO IT, AND THE FOREST LETS US.', 'Below it somebody has cut small leaves into the wood, one for each tree, in long straight rows. You would need a whole day to count them.'] },
    { t: 'The second wall', p: ['THIS ONE STOOD ON THE SOUTH SLOPE. HE WAS TWO HUNDRED AND TEN YEARS OLD. NOW HE IS THE BRIDGE AT THE FORD AND TWO CRADLES.', 'It goes on like that all the way along the wall. There is a little figure on a shelf for each tree, and beside it they wrote down what the wood was used for.'] },
    { t: 'The third wall', p: ['THE CITY WANTS FOUR HUNDRED OAKS BEFORE THE SPRING, FOR SHIPS. THERE ARE ONLY FOUR OF US WHO CAN CARVE. WE ASKED THEM TO WAIT.', 'THEY HAVE SENT US MORE SAWS.'] },
    { t: 'The fourth wall', p: ['WE STOPPED CARVING IN THE THIRD YEAR. WE STOPPED PLANTING IN THE FOURTH.', 'THE FIGURES MOVE AT NIGHT. WE TURN THEM ROUND, AND IN THE MORNING THEY ARE ALL LOOKING AT THE DOOR AGAIN.'] },
    { t: 'The last wall', p: ['Nothing is written on this one. There is a single shelf, with a single figure on it, a man with an axe over his shoulder. Somebody has put him there with his face to the wall.', 'Beside the shelf there are notches, for all the trees that they still owed. You stop counting after three hundred.'] },
  ],
};
export const WFALLEN = {
  miller: ['The big stone rolls away across the floor and tips over. The Miller is still standing, but his seams are opening, one after the other.', 'There is nothing in him but grain. It has gone grey, and there is a great deal of it. It runs over the floor and into the water until only a heap of empty sacks is left.', 'Behind you the wheel slows down and stops. Then it starts again, and this time it hardly makes a sound.'],
  warden: ['The Warden goes down on one knee and puts his hand flat on the ground.', 'For a while nothing happens. Then small green shoots come up between his fingers, first one and then dozens of them. He looks at them for a long time. You think he is counting.', 'When he has finished, he nods. After that he is only a piece of wood. An axe hangs on the wall behind the place where he stood.'],
};
export const WPRIZE = { miller: 'grist', warden: 'tally2' };
export const WLORD = { miller: ['The Miller', 'He has eleven hundred sacks, and none to spare', 'One of his seams has torn. The Miller is lighter now, and faster.', 380], warden: ['The Warden', 'Keeper of the Hollow Oak', 'The Warden drives his club into the ground, and the roots begin to move.', 520] };
export const WMEET = { mill: 'These men are only sacks full of straw. Wait for the flash of light, and hit them then.', oak: 'Somebody carved these figures, a long time ago. Wait for the flash of light, and hit them then.' };

// The heirlooms that lie there. Like the others (heirs.js): one of each, and each does something that nothing else does
export const WHEIR = {
  thumb: { hall: 'mill', d: 'signet', c: { au: .7, cu: .3 }, g: ['aquamarine', 'cushion', 3.4, 1], q: .91, n: 'The Miller\u2019s Thumb', s: 'A miller rubs the flour between his thumb and his finger to feel whether it is any good. This ring has been worn flat by it.', fx: 'One time in three, you find twice as much when you pick something in the forest.' },
  carter: { hall: 'mill', d: 'buckle', c: { fe: .55, ag: .45 }, g: ['malachite', 'cushion', 3.6, 1], q: .91, n: 'The Carter\u2019s Buckle', s: 'It belonged to the woman who drove the cart for the mill. She left a week before the water came, and took nothing with her that wasn\u2019t hers.', fx: 'Your sledge holds six more logs.' },
  sheaf: { hall: 'mill', d: 'wheatsheaf', c: { au: 1 }, g: ['topaz', 'marquise', 1.6, 3], q: .91, n: 'The Last Sheaf', s: 'Twelve ears of barley, tied with a thread. The last field of the summer was always left to whoever had nothing.', fx: 'In the forest you can see on your map where the plants are that are worth picking, and your compass shows the nearest one.' },
  grist: { hall: 'mill', d: 'mace', c: { fe: .65, bs: .35 }, t: { cu: 1 }, g: ['tidestone', 'cushion', 3.6, 1], q: .93, n: 'Grist', s: 'The head was cut from the middle of a millstone. It is much heavier than it looks.', fx: 'After you have beaten something, your next blow does half as much again.' },
  twigs: { hall: 'oak', d: 'laurel', c: { ms: .5, ag: .5 }, g: ['alexandrite', 'marquise', 1.8, 3], q: .94, n: 'A Wreath of Twigs', s: 'It is silver, but you would swear that the buds have grown since yesterday.', fx: 'Animals in the forest notice you only when you are half as far away from them.' },
  sap: { hall: 'oak', d: 'teardrop', c: { eg: .6, ag: .4 }, g: ['sporelight', 'pear', 4.6, 1], q: .94, n: 'Heartwood', s: 'It is warm, and if you hold it to your ear you can hear something very slow.', fx: 'As long as you stand still, you heal a little every second, unless something is fighting you.' },
  carver: { hall: 'oak', d: 'cuff', c: { ms: .7, cu: .3 }, g: ['jet', 'oval', 3, 2], q: .94, n: 'The Carver\u2019s Cuff', s: 'There are hundreds of tiny scratches on it, all on the same side, where the knife slipped.', fx: 'The first thing you make out of wood each day is judged three points better.' },
  ring1: { hall: 'oak', d: 'round', c: { fe: .5, bs: .5 }, t: { ms: 1 }, g: ['jet', 'cushion', 4, 1], q: .94, n: 'Two Hundred and Ten', s: 'The rings on this shield are the rings of a tree. Somebody has counted them and written the number on the back.', fx: 'Whatever is thrown at you while you hold it up flies straight back.' },
  mended: { hall: 'heart', d: 'spear', c: { fe: .75, bs: .25 }, t: { bs: 1 }, q: .95, n: 'The Mended Spear', s: 'Sunniva Garrow forged your steel round the old point. You can see the line where the two of them meet.', fx: 'If you hit something while it is running at you, it takes twice as much and stops where it is.' },
  tally2: { hall: 'oak', d: 'broadax', c: { dk: .7, ri: .3 }, t: { ms: 1 }, q: .95, n: 'The Warden\u2019s Axe', s: 'A small leaf is cut into the handle for every tree that it felled, and an acorn beside it for every one that was planted.', fx: 'Every fifth tree that you fell gives you twice as many logs.' },
};
void S;
