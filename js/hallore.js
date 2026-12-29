// What is written on the walls of the old halls. One wall on each floor, in order, however often you go.
import { WWALLS } from './deepwood.js';
export const WALLS = { ...WWALLS,
  count: [
    { t: 'The first wall', p: ['WE KEEP TWO BOOKS. IN ONE WE WRITE DOWN WHAT WE TAKE FROM THE MOUNTAIN. IN THE OTHER WE WRITE DOWN WHAT WE GIVE BACK.', 'Below this there are two long columns of small marks. The right one, for what they gave back, is the longer of the two.', 'Somebody has drawn a small smiling face underneath.'] },
    { t: 'The second wall', p: ['WE GAVE A CUP FOR THE COPPER AND A COMB FOR THE SILVER. FOR THE RED STONES WE GAVE A NECKLACE. WE CARRIED IT DOWN WITH LAMPS, AND THE CHILDREN WERE ALLOWED TO STAY UP LATE.', 'THE NEXT YEAR WE FOUND MORE RED STONES THAN EVER BEFORE, AND ALL OF THEM CLOSE TO THE STAIRS.'] },
    { t: 'The third wall', p: ['THE GIFTS WERE TOO HEAVY FOR US, SO WE BUILT CARRIERS OUT OF ARMOUR. WE TOLD THEM TO BRING EVERYTHING DOWN SAFELY AND NOT TO LET ANYBODY STEAL IT.', 'Next to it there is a drawing of an empty suit of armour, carefully holding a tiny cup in both hands.'] },
    { t: 'The fourth wall', p: ['THIS YEAR THE STEWARD DECIDED THAT WE WILL KEEP THE GIFTS FOR OURSELVES. HE SAYS IT IS ONLY FOR ONE YEAR.', 'From here on there is only one column, the one for what they took. It covers the whole wall and goes on around the corner.', 'There is no smiling face at the end of it.'] },
    { t: 'The fifth wall', p: ['WE HAVE NOTHING LEFT FOR THEM TO CARRY, BUT NOBODY HAS TOLD THE CARRIERS. THEY STILL WALK UP AND DOWN THE STAIRS, AND THEY ATTACK EVERYBODY THEY MEET.', 'Below that, in different handwriting: I HAVE COUNTED IT ALL AGAIN, AND WE OWE FAR MORE THAN WE CAN EVER PAY BACK. THE STEWARD.'] },
  ],
  choir: [
    { t: 'The sixth wall', p: ['WE SING TO THE ROCK AND LISTEN. GOOD ROCK ECHOES. BAD ROCK STAYS SILENT. NEVER DIG WHERE IT IS SILENT.', 'The letters go up and down like the notes of a song.'] },
    { t: 'The seventh wall', p: ['THERE ARE FORTY OF US, AND WE SING DAY AND NIGHT, TAKING TURNS. THE MINERS IN THE DEEP TUNNELS CAN FOLLOW OUR VOICES IF THEY LOSE THEIR WAY.', 'Somebody has scratched into the corner: TAM SINGS OUT OF TUNE.'] },
    { t: 'The eighth wall', p: ['THEY ARE DIGGING WHERE THE ROCK IS SILENT NOW. WE WARNED THEM, BUT THEY WILL NOT LISTEN. THEY ASKED US WHAT ALL THIS SINGING COSTS.', 'THERE ARE ONLY TWENTY-TWO OF US LEFT.'] },
    { t: 'The ninth wall', p: ['TODAY THE WATER BROKE IN, JUST WHERE WE SAID IT WOULD. ALL THE LAMPS WENT OUT. WE COULD HEAR PEOPLE CLIMBING IN THE DARK, AND THERE ARE NINE PLACES WHERE THEY COULD TAKE THE WRONG WAY.', 'SO WE SANG AS LOUDLY AS WE COULD.'] },
    { t: 'The tenth wall', p: ['THREE HUNDRED AND SIX PEOPLE CAME OUT. WE COUNTED THEM AS THEY PASSED OUR DOOR. TAM WAS THE LAST.', 'The last lines are just above the mark where the water stood: IF YOU CAN READ THIS, PLEASE TELL US IF EVERYBODY IS SAFE. WE WILL NOT STOP SINGING UNTIL WE KNOW.'] },
  ],
  stacks9: [
    { t: 'A brass plate by the stairs', p: ['SILENCE, PLEASE.', 'Somebody has scratched into the brass underneath: “No. Talk. It can’t write while you’re talking.”'] },
    { t: 'Chalk on the end of a shelf', p: ['“Sunday 12, up to here. Sunday 13, up to here. Sunday 14, nothing. Had to go home, because something was reading over my shoulder.”'] },
    { t: 'A sign over a gap', p: ['BOOKS THAT HAVEN’T GOT AN ENDING. PLEASE DON’T FINISH THEM.', 'The sign is very old. The gap underneath it is fifteen books wide.'] },
    { t: 'Writing in the grain of the wood', p: ['It looks like the grain of the wood, until you hold your lamp close to it. “This shelf will hold for eleven more years. Then there’s a night in February.”', 'You’d swear that it said ten when you looked at it first.'] },
    { t: 'Low down, next to the floor', p: ['“C. Barlow. 1,204 put back, 1,204 thrown down again. I’m beginning to take it personally.”'] },
  ],
  salt9: [
    { t: 'Words above the stairs', p: ['WE DON’T PROMISE ANYTHING. WE KEEP.', 'The letters have been cut with a chisel, and then somebody has polished them with a wet thumb.'] },
    { t: 'Short lines on the wall', p: ['There’s a row of short lines on the wall with dates next to them, the way you do it when you want to know how tall a child is. “14, in May.” “14, a year later.” “14, ten years later.”', 'All of the lines are at the same height.'] },
    { t: 'Strokes next to a pillow', p: ['Somebody has sat here and made a stroke on the wall for every visit. They go all the way round the bed.', 'The last ones are very shaky, and they’re much lower down than the first.'] },
    { t: 'A shopping list', p: ['“Potato peel. A bigger box. A much bigger box.”', 'Somebody else has written underneath: “We’ve put him in the big chapel for the time being.”'] },
    { t: 'Small writing, low down', p: ['“I’ve written to them forty-four times now, and they’ve always answered. I wish that they’d stop being so polite about it. J. M.”'] },
  ],
  tower9: [
    { t: 'Numbers on the wall', p: ['SIXTY STEPS. That’s painted on the wall in neat white letters, and it’s very old.', 'Underneath somebody has written with a pencil: “312. I’ve counted them twice. B. R.”'] },
    { t: 'The words above the door', p: ['TIME GIVES NOTHING BACK. SO WIND THE CLOCK, AND THEN GO HOME.', 'The word NOTHING has been crossed out. It has been done very lightly, as if somebody had been afraid of getting caught.'] },
    { t: 'Strokes in the plaster', p: ['There are strokes in bundles of five, all along the wall. Somebody has added them up at the end: “2 hours and 11 minutes”.', 'Next to that it says: “That’s a whole evening.”'] },
    { t: 'More numbers', p: ['“1,204. I’ve eaten half of the bread. I hope he doesn’t mind. B. R.”', 'An arrow points up, and another one points down. There’s a question mark next to both of them.'] },
    { t: 'Letters scratched into the brass', p: ['No hand has written this. All of the letters are exactly the same size, and they’ve been cut with something long and pointed.', 'EVERYTHING THAT IS TAKEN MUST BE PUT BACK. 131 ARE MISSING.'] },
  ],
  ferry: [
    { t: 'The first brass plate', p: ['S. S. PATIENCE. BUILT IN CALDMERE, SO THAT NOBODY HAS TO WAIT ON THE WRONG SIDE.', 'Somebody still polishes it every day. The letters have nearly worn away.'] },
    { t: 'The second brass plate', p: ['IN THE YEAR OF THE FLOOD SHE CROSSED ELEVEN TIMES IN ONE DAY, AND SHE BROUGHT MORE THAN A THOUSAND PEOPLE TO DRY LAND. THIS PLATE WAS PAID FOR BY HER PASSENGERS.', 'There’s space at the bottom for another line.'] },
    { t: 'Letters scratched into the wall', p: ['These weren’t made by an engraver. Somebody used a nail, and they were in a hurry.', 'THERE’S ONLY ONE LIGHT ON THE OTHER SIDE. I’VE LIVED THERE ALL MY LIFE. TONIGHT WE CAN SEE TWO.'] },
    { t: 'The last brass plate', p: ['It’s new, and the screws are still shiny. There’s only one word on it: ARRIVED.', 'Next to that there’s an empty space for a date.'] },
  ],
  baths: [
    { t: 'The picture by the stairs', p: ['It is made of thousands of small stones. Men with nets stand in the snow, and in the middle there is a dark round spot without any snow on it.', 'The writing underneath says: IN THE FIRST WINTER THE FISHERMEN FOUND A PLACE WHERE THE SNOW DIDN’T STAY. TOADS WERE SITTING ALL ROUND IT, SO THEY KNEW THAT THE WATER WAS GOOD.'] },
    { t: 'The second picture', p: ['This one shows a small house with steam coming out of the door. A toad sits in front of it, and somebody is holding out a towel to her.', 'THEY BUILT A BATH OVER THE SPRING, AND THEY LEFT A HOLE IN THE WALL FOR THE TOADS. ONE OF THEM ALWAYS STAYED. NOBODY EVER SAW HER EAT.'] },
    { t: 'The third picture', p: ['Half the town is on fire at the top. At the bottom people are sitting in the water, very close together, and the toad behind them is as large as a dog.', 'IN GOOD YEARS SHE WOULD FIT INTO YOUR HAND. IN THE YEAR OF THE FIRE EVERYBODY CAME HERE. SHE GROWS WHEN PEOPLE ARE COLD.'] },
    { t: 'The picture that isn’t finished', p: ['There is a small sun, and people are walking up a flight of stairs towards it. The toad has only been drawn on the plaster in charcoal. She is very small, and her eyes are closed.', 'WHEN SPRING COMES, OPEN THE DOORS AND LET HER GO DOWN AGAIN. A box with the rest of the stones is still standing on the floor.'] },
  ],
  forge: [
    { t: 'The eleventh wall', p: ['LONG BEFORE THERE WERE ANY TOOLS, A MAN PICKED UP A WARM STONE HERE AND WANTED TO MAKE SOMETHING OUT OF IT.', 'The outline of a hand is cut into the rock. It is the same size as yours.'] },
    { t: 'The twelfth wall', p: ['THE FIRST THING HE EVER MADE WAS A RING. IT WAS CROOKED, BUT IT WAS ALL HE HAD, AND HE GAVE IT TO THE MOUNTAIN TO THANK IT FOR THE STONE.', 'NOBODY HAD EVER GIVEN THE MOUNTAIN ANYTHING BEFORE. THE NEXT MORNING THERE WERE GEMS ALL OVER THE FLOOR.'] },
    { t: 'The thirteenth wall', p: ['THEN EVERYBODY WANTED TO LEARN HOW TO DO IT, AND HE TAUGHT THEM ALL. HE TOLD THEM: MAKE EVERYTHING AS IF IT WERE A PRESENT FOR SOMEBODY YOU LOVE.'] },
    { t: 'The fourteenth wall', p: ['HE STARTED WORK ON A CROWN FOR THE MOUNTAIN. HE WANTED TO MAKE ONLY HALF OF IT, AND HE WANTED ONE OF US TO MAKE THE OTHER HALF, SO THAT IT WOULD COME FROM ALL OF US.', 'BUT WE WERE BUSY MAKING COINS THAT YEAR, AND NOBODY HAD THE TIME.'] },
    { t: 'The fifteenth wall', p: ['HE SAID THAT HE DID NOT MIND WAITING. HE WAS SURE THAT SOMEBODY WOULD COME ONE DAY AND ASK HIM WHAT HE WAS MAKING.', 'There are two stools in front of the anvil. One is worn smooth, and the other has never been used.'] },
  ],
  below: [
    { t: 'A bare wall', p: ['There is no writing here. Somebody has drawn a line along the wall with a piece of chalk, at about the height of your waist.', 'It leads on, further down.'] },
    { t: 'Chalk', p: ['The chalk line stops here, and somebody has written: I\u2019M STILL GOING.', 'This isn\u2019t old. It is the kind of handwriting that is taught at the school in Lantern Street.'] },
    { t: 'More chalk', p: ['I HAD MY LUNCH HERE. I CAN FEEL A DRAUGHT, SO THERE MUST BE A WAY ON. MISS H. THORNE.', 'You remember Wren\u2019s great-aunt, who told everybody that there was nothing down here but a cupboard.'] },
    { t: 'The end of the chalk', p: ['I\u2019VE RUN OUT OF CHALK. IT GETS DARKER AND DARKER, BUT IF YOU PUT OUT YOUR LAMP AND SIT STILL FOR A WHILE, THERE IS A LIGHT. IT\u2019S BEAUTIFUL. I WISH SOMEBODY WERE HERE TO SEE IT WITH ME.', 'I\u2019M GOING HOME NOW. IT\u2019S MY TURN TO WATCH THE LID TONIGHT. H. THORNE.'] },
  ],
};
