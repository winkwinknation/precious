// Plants beyond rare that grow by themselves deep in the mine: one kind on each of three levels. You dig one up, and take it home as a seed.
// The first one is always there once you have a garden. After that, there is one again now and then. S.gb.tk: { plant: the day that you took the last one }
import { V3, RNG } from './core.js';
import { S } from './state.js';
import { PLANT, EL, addSeed, bookG, mine } from './herbs.js';
import { plotMesh, floraMat, uGlow } from './flora.js'; import './flora5.js';
import { toast } from './ui.js';
import { sfx } from './audio.js';
import { gain } from './skills.js';

export const WHERE = { 11: 'goldbough', 18: 'firstfern', 19: 'coalblossom' }, AGAIN = 12; // by level (LEVELS in mine.js)
const LINE = { goldbough: 'There’s a small tree here, in the dark, and its leaves are made of gold. You dig it out with the roots. At home it will have to start again from a seed.', firstfern: 'It’s a fern, but you’ve never seen one with a trunk like that. There’s amber hanging from the tips, and in one of the drops there’s a seed.', coalblossom: 'There are flowers growing on a heap of coal, and they burn with a blue flame. You shake one of them over your bag, and a seed falls out.' };
const due = k => { const b = bookG(), d = b.tk?.[k]; if (!b.k[k] || d === undefined) return true; return S.day - d >= AGAIN && RNG(S.day * 31 + d * 7 + k.length)() < .4; };
// Called when the level stands. It has numbers of its own, so that everything else stays where it was
export function enter(m) {
  const k = WHERE[m.o.level]; m.bloom = null; if (!k || m.hall || !m.finds?.ends || !mine() || !due(k)) return; const r = RNG(m.o.seed * 41 + 7 + S.day), at = Math.max(0, Math.min(m.nF - 1, Math.round(m.nF * .55))); let f = null;
  for (let i = 0; i < m.nF && !f; i++) { const fl = at - i >= 0 ? at - i : i; f = m.finds.late('bloom', fl, r); } if (!f) return; f.xt = 1; f.pl = k; const g = plotMesh(k, 1, true, 1); g.scale.setScalar(.92); g.material = floraMat(1); f.o.add(g); uGlow.value = .7; m.bloom = f;
  f.take = () => { const b = bookG(), first = !b.k[k]; (b.tk ||= {})[k] = S.day; addSeed(k); gain(first ? 160 : 40); sfx('leaf'); if (first) sfx('quest'); const q = f.o.position, c = EL[PLANT[k].e].c; void c; for (let i = 0; i < 26; i++) m.sparks?.add?.(q.x, q.y + .4, q.z, (Math.random() - .5) * 1.4, Math.random() * 1.5, (Math.random() - .5) * 1.4, { life: 1.1, size: .02, c: [3, 2.4, 1], fadeIn: .1 }); toast(first ? `${LINE[k]}` : `Another seed of the ${PLANT[k].n.toLowerCase()}.`, 'good', first ? 11000 : 4000); if (first) setTimeout(() => toast(`You have found a new seed: ${PLANT[k].n.toLowerCase()}. Plant it in your garden.`, 'good', 7000), 3000); };
}
// While you are near it: it glitters, and you notice it
export function tick(m, f, dt, d) { const q = f.o.position; if (d < 11 && !f.said) { f.said = 1; sfx('gem', .4); toast('Something is growing here. In the dark!', 'good', 4500); } if (d < 16 && Math.random() < dt * 6) m.sparks?.add?.(q.x + (Math.random() - .5) * .8, q.y + .2 + Math.random() * .8, q.z + (Math.random() - .5) * .8, 0, .1, 0, { life: 1.3, size: .013, c: f.pl === 'coalblossom' ? [1, 2.6, 8] : [6, 4.2, 1.2], fadeIn: .3 }); }
void V3;
