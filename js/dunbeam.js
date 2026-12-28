// The second door of the great hall: the beam that lies across it, who asks you to go in, and what you bring back. The halls behind it are in dunlow.js.
import { S, changed } from './state.js';
import { SIDE, advance, start } from './errands.js';
import { topic } from './story.js';
import { toast } from './ui.js';
import { slotOf } from './wear.js';
import { gain } from './skills.js';
import { sfx } from './audio.js';
import * as P from './panels.js';
import * as Old from './halls.js';

let G = null, H = null; const dc = () => S.dc ||= {}, q = id => S.sq?.[id], page = (t, p, then, l) => P.note(t, p, then, l);
export const open = () => Old.isOpen('lowhall'), beaten = () => !!S.hl?.won?.halvard;
// Something to fight with that you made yourself. She only looks at it
const fit = it => slotOf(it.design) === 'weapon' && (it.q || 0) >= .846 && !it.by && !it.heir;
const mine = () => [...S.items, ...Object.values(S.worn || {}).map(w => w?.it).filter(Boolean)].filter(fit);

export function bind(g, h) {
  G = g; H = h; G.underLabel = () => open() ? 'Go down into the Lower Halls' : q('beam') === 1 ? 'Lift the beam' : 'Look at the door'; G.underDoor = door; G.underTopics = topics;
  // up again: you come out through the same door that you went in by
  G.fromLow = () => G.toRoom('dunhall', 'under');
}
function door() {
  if (open()) return Old.visit('lowhall');
  if (q('beam') === 1) { sfx('creak'); return page('The beam', ['Hild takes one end, and Brokk takes the other. You and Ragna get your shoulders under the middle. Somebody at the table counts to three.', 'It’s much heavier than it looks. Then it comes up out of its hooks, all at once, and you put it down along the wall.', 'The door isn’t locked. It never was. There’s a stair behind it, and cold air comes up. You can hear steps down there, slow and quite regular, as if somebody were walking up and down.'], () => { Old.unlock('lowhall'); G.cur?.lay?.(1); sfx('boom2'); changed('own'); advance('beam', ['“We’ll leave it open,” says Yrsa. “And somebody will always sit here with a lamp, so that you can find your way back up.”'], 'The other door'); }, 'Lift it'); }
  page('The other door', q('beam') === undefined ? ['It’s shut, and a bronze beam as thick as your leg lies across it. The beam is on this side. Whoever put it there wanted to keep something in.', 'There are fresh flowers on the floor in front of it. Well, there’s fresh moss. Perhaps Yrsa knows more about it.'] : ['The beam lies across it. Yrsa wants to see something that you can defend yourself with before anybody lifts it.']);
}
function topics(back) {
  if (!S.dc?.vk) return []; const L = [];
  if (q('beam') === undefined) L.push({ t: 'Ask about the door with the beam', fn: () => H.tell('yrsa', ['That’s the way down to the Lower Halls. The crown metal was made there. One night something came up through the floor, and the captain of the guard sent everybody out. Then he told them to put the beam across the door, and he stayed on the other side.', 'His name was Halvard Karr. Hild comes from the same family, that’s why she looks after the gate.', 'In my family they always said that you could hear him for a long time. Not shouting. Just walking up and down. We put some moss there every week. It’s the only thing that grows here.', 'I’d like to know what became of him. We all would, and none of us has ever dared to say so. But I won’t send you in there with a butter knife. Show me something that you made yourself, and that you’d trust your life to.'], () => start('beam')) });
  else if (beaten() && q('beam') === 'done') L.push(topic('yrsa', 'Tell her that it’s quiet down there', 'I know. I sat by the door yesterday evening and listened. I never knew how loud it was until it stopped. We’ve decided to leave the moss where it is.', back));
  return L;
}

Object.assign(SIDE, {
  beam: { who: 'yrsa', t: 'The door with the beam', own: 1, steps: [
    { at: 'yrsa', s: 'Show Yrsa a weapon that you made yourself, judged 85 or better. She only wants to look at it.', opt: 'Show her a weapon', need: 'A weapon that you made yourself, judged 85 or better', bring: { ok: () => mine().length > 0, use: () => { } }, back: ['May I hold it? Oh, that’s heavy. No, no, that’s good, it’s supposed to be.', 'They say that he had a mace, and that he could crack a nut with it without breaking the kernel. I don’t suppose that helps you.', 'All right. Go to the door. Hild and Brokk are already standing there and pretending that they aren’t.'] },
    { at: 'dun', s: 'Lift the beam from the door on the east side of the great hall in Dun Orrin.', opt: '', back: [''] },
    { at: 'mine', s: 'Go down into the Lower Halls, behind the great hall of Dun Orrin, and find out what became of the captain. He’s on the fifth floor.', opt: '', back: [''] },
    { at: 'hild', s: 'Bring the captain’s ring to Hild Karr in Dun Orrin.', opt: 'Give her the ring', back: ['That’s our sign. I’ve got the same one on my keys, look.', 'He was still holding the door? After all that time?', 'You know, I’ve sat at that gate my whole life, and I’ve often thought that it was a silly sort of job, sitting at a door. I don’t think so any more.', 'Wait. It says something about a drawer on the wall down there? His desk is upstairs in the guard house. It’s mine now. The top drawer has always been stuck.'],
      then: () => { S.rep.renown += 10; gain(80); changed('own'); toast('Hild has gone to fetch a crowbar.', '', 3500); setTimeout(() => { sfx('creak'); Old.give('birthd', 700, 1); }, 2600); } }], warm: { hild: 3 }, rep: { renown: 16, commons: 6 } },
});
// The captain has let go of the door (halls.js)
export function settled() { if (q('beam') === 2) advance('beam', ['It’s completely quiet now. The steps have stopped.', 'The ring has the same sign on it as the keys of Hild Karr, up at the gate.'], 'The Lower Halls'); }
