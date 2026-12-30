// The people and golems who work at the glassworks: somebody at the blower's bench, somebody in the grinding room, somebody in the showroom.
// The places and jobs add themselves to staff.js, like those of the golems do (golem.js). What each of them is told to do is in p.task:
// blow: d what to make, sh a shade of your own ('' = whatever is in the big pot), buy 1 = may send for sand, to where it goes. cutg: d '' = cut patterns, or a lens, k the pattern ('' = the best you know), any 1 = may take what you made yourself
import { S, DESIGNS, changed, itemName, itemValue } from './state.js';
import { GLASS, NOMETAL, CUTT, cuttable, isGlass } from './glass.js';
import { CUTS } from './coldcut.js';
import * as C from './staff.js';
import * as Gc from './glasscolour.js'; import * as Cs from './coldshop.js';
import { clamp } from './core.js';

const W = {}; export const bind = o => Object.assign(W, o); // need, loads, melt, cart, cap (glassworks.js)
const lit = () => !!S?.own.glass && !!S.gl?.lit, cold = () => (S?.up.gcold || 0) > 0, r3 = q => Math.round(clamp(q) * 1000) / 1000, low = t => t[0].toLowerCase() + t.slice(1);
Object.assign(C.POST, {
  blow: { n: 'The furnace at the glassworks', g: 'make', j: 'Glassblower', own: lit, d: 'Blows glass out of your pot, and fills it again when it\u2019s empty.' },
  cutg: { n: 'The grinding room', g: 'make', j: 'Glass cutter', own: cold, d: 'Cuts patterns into plain glass from your shelves, and grinds lenses.' },
  gshow: { n: 'The showroom of the glassworks', g: 'sell', j: 'Glass seller', own: () => !!S?.own.gshow },
}); C.POSTS.push('blow', 'cutg', 'gshow');

// What they can do without you: nothing with a scene, a chandelier or rods in it, and no animals
const BLOW = d => { const D = GLASS[d]; return !!D && !D.cold && !D.pane && !D.chand && !D.figure && !D.weight && !D.on2 && !D.must && !['hour', 'storm', 'dome'].includes(D.ex); };
const LENS = ['glmag', 'glloupe', 'glspecs'], order = (a, b) => C.tierOf(a) - C.tierOf(b) || DESIGNS[a].base - DESIGNS[b].base;
C.MORE.blow = { list: () => (S.glasses || []).filter(BLOW).sort(order), first: () => ({ d: (S.glasses || []).filter(BLOW).sort(order).at(-1) || 'glbottle', sh: '', to: 'store' }) };
C.MORE.cutg = { list: () => (S.glasses || []).filter(d => LENS.includes(d)).sort(order), first: () => ({ d: '', k: '', to: 'store' }) };
export const known = () => Cs.st().cp.filter(k => CUTS[k]), can = p => { const L = known(), M = L.filter(k => CUTS[k].v <= [.36, .63, .9, 1.1, 9][C.tierMax(p)]); return M.length ? M : L.slice(0, 1); }, best = p => can(p).at(-1); // the patterns that they are good enough for
export const lenses = C.MORE.cutg.list, cart = () => W.cart(), cart9 = go => W.cart(go);

// A piece of glass out of their hands
function piece(p, d, i) { const it = { design: d, comp: NOMETAL, gc: 'green', gems: [], skip: [], sc: {}, q: r3(C.qual(p) * .94 + .05 + (Math.random() - .5) * .05), done: 1 }; if (i >= 0) { const c = Gc.fresh(d); c.g = 'p' + i; c.de = null; Gc.dress(it, c, null); } return it; }
C.JOBS.blow = p => {
  const T = p.task, d = T.d, D = GLASS[d]; if (!D || !BLOW(d)) return 'Nobody has said what to blow'; if (!C.freeAt(d, T.to)) return 'There is no more room for finished glass';
  const g = S.gl, n = W.need(d) * C.saves(p); let i = -1; if (T.sh && !dares(p, Gc.shade(+T.sh)?.v || 1)) return `${Gc.shade(+T.sh).n} is too rare for somebody at this level. Choose another colour`; if (T.sh) { i = Gc.st().sm.findIndex(s => s && !s.un && s.sid === +T.sh && s.lb >= n); if (i < 0) { const no = Gc.again(+T.sh); if (!no) return { h: 1.5, do() { return Gc.again(+T.sh, 1) ? '' : `a small pot of ${low(Gc.shade(+T.sh).n)} glass`; } }; if (no !== 'pot') return no; } }
  if (i < 0 && g.pot < (T.sh ? Gc.POT9 : n)) { if (W.loads() > 0 && W.cap() - g.pot >= 4) return { h: 1.3, do() { W.melt(); return 'a pot of glass'; } }; if (T.buy && S.money >= W.cart()) return { h: .5, do() { W.cart(1); return 'an order for sand, kelp and shells'; } }; return 'There is no glass in the pot, and not enough sand, kelp and shells to melt'; }
  return { h: C.hours(p, d), m: 1, do() { if (i >= 0) { const s = Gc.st().sm[i]; if (!s || s.lb < n) return ''; } const it = piece(p, d, i); if (i >= 0) { const s = Gc.st().sm[i]; s.lb = Math.round((s.lb - n) * 100) / 100; if (s.lb < .05) Gc.st().sm[i] = null; } else g.pot = Math.max(0, Math.round((g.pot - n) * 100) / 100); return C.finish(p, it, T.to); } };
};
// Rare colours only stay soft for a moment. How rare a colour somebody dares to touch depends on what they can do; the rarest ones are always yours
export const dares = (p, v) => v <= [1.56, 1.72, 1.86, 2.0, 2.2][C.tierMax(p)], dareLv = v => { const i = [1.56, 1.72, 1.86, 2.0, 2.2].findIndex(q => v <= q); return i < 0 ? 0 : C.lvFor(i); };
const onShelf = p => S.items.filter(i => isGlass(i.design) && cuttable(i) && dares(p, i.gt?.v || 1) && !i.heir && !i.keep && !i.keep9 && (p.task.any || i.by)).sort((a, b) => itemValue(b) - itemValue(a));
C.JOBS.cutg = p => {
  const T = p.task; if (T.d) { const D = GLASS[T.d]; if (!D?.cold) return 'Nobody has said what to grind'; if (!C.freeAt(T.d, T.to)) return 'There is no more room for finished glass'; const n = W.need(T.d) * C.saves(p); if (S.gl.pot < n) return 'There is no glass in the pot to grind a lens from'; return { h: C.hours(p, T.d), m: 1, do() { S.gl.pot = Math.max(0, Math.round((S.gl.pot - n) * 100) / 100); return C.finish(p, piece(p, T.d, -1), T.to); } }; }
  const k = T.k && can(p).includes(T.k) ? T.k : best(p), it = onShelf(p)[0]; if (!k) return 'You don\u2019t know a pattern yet'; if (!it) return T.any ? 'There is no plain glass on your shelves' : 'There is no plain glass on your shelves that your staff have made';
  return { h: (2.8 + 3.8 * CUTS[k].v) / C.speed(p), m: 0, do() {
    const j = S.items.indexOf(it); if (j < 0) return ''; const v = r3(C.qual(p) * .95 + .04 + (Math.random() - .5) * .05), n = Cs.withCut(it, Cs.good9(k, v)); if (itemValue(n) <= itemValue(it)) { it.keep9 = 1; return ''; } S.items[j] = n; const to = C.freeAt(n.design, T.to); if (to && to !== 'store' && S[to]) { S.items.splice(j, 1); S[to].push(n); } p.n++; p.v += itemValue(n) - itemValue(it); C.crew().made++; changed('stock'); return `${CUTT[k]} into ${/^[aeiou]/i.test(itemName(it)) ? 'an' : 'a'} ${low(itemName(it))}`;
  } };
};
