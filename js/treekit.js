// What you take into the forest besides the axe, what a tree gives besides logs, and how much of the craft you have been shown so far. The rules for woodland.js; what you do with the tools is in treework.js.
import { S, DESIGNS, GEMS, alloy, changed, earn, itemName } from './state.js';
import { isTool, TOOLS, trueHard } from './arms.js';
import { WOOD, WT } from './timber.js';
import { PICK } from './forage.js';
import { REAG, addReag, reags } from './herbs.js';
import { sk, gain } from './skills.js';
import { el, btn, toast, close, fmt } from './ui.js';
import { sfx } from './audio.js';
import * as P from './panels.js';

export const mate = { of: null }; // who could take the other end of the long saw (mate.js)
const fo = () => S.fo ||= {}, kit = () => fo().kit ||= {};
// What each of them is good for out there, in one sentence
export const USE = {
  longsaw: 'Cuts a tree from behind, and cuts up what lies on the ground. Pull in an even rhythm, and it gets faster and faster.',
  wedges: 'Lift a tree over that leans the wrong way, and keep it on its line.',
  loghook: 'Rolls a tree free that has caught on another one.',
  irons: 'You can climb a marked tree in them, look round, and tie a rope to it that decides where it falls.',
  bknife: 'Takes the bark off birches, opens pines and larches for their resin, and cuts the young rods of a willow.',
};
const strong = it => Math.sqrt(trueHard(it)) * (.6 + .5 * it.q), good = (a, b) => trueHard(b) - trueHard(a) || b.q - a.q;
export const tools = () => { const K = S.fo?.kit || {}, out = {}; for (const k in K) if (K[k]) out[k] = { it: K[k], hard: trueHard(K[k]), pow: strong(K[k]) }; return out; };
export const carried = it => !!S.fo?.kit && S.fo.kit[it.design] === it;
export function take(it) { const i = S.items.indexOf(it), k = it.design; if (i < 0 || !isTool(k)) return null; const was = kit()[k] || null; S.items.splice(i, 1); if (was) S.items.push(was); kit()[k] = it; changed('stock'); return was; }
export function leave(k) { const it = kit()[k]; if (!it) return; delete kit()[k]; S.items.push(it); changed('stock'); }
// Before you go in: whatever place is still empty is filled with the best one from your shelves, unless somebody has ordered one or you have said that it stays at home
export function pack() { for (const k of TOOLS) { if (kit()[k] || fo().home?.[k] || S.orders.some(o => o.design === k)) continue; const it = S.items.filter(i => i.design === k).sort(good)[0]; if (it) take(it); } }
export const has = k => !!kit()[k] || S.items.some(i => i.design === k); // you have one, with you or on the shelf
export const any = () => TOOLS.some(k => S.arms.includes(k) || kit()[k] || S.items.some(i => i.design === k));
const saws = it => { const h = trueHard(it), L = WT.filter(k => WOOD[k].hard > h + .001); return !L.length ? 'Goes through every kind of wood.' : L.length > 6 ? `Goes through ${WT.filter(k => WOOD[k].hard <= h + .001).map(k => WOOD[k].n.toLowerCase()).join(', ')}.` : `Too soft for ${L.map(k => WOOD[k].n.toLowerCase()).join(', ')}.`; };
export function sheet(back, choose) {
  pack(); P.sheet('Your forest tools', 'They come with you by themselves. Take out what you want to leave at home', draw => { const L = TOOLS.filter(k => kit()[k] || S.arms.includes(k) || S.items.some(i => i.design === k)); return [P.rows(...L.map(k => { const it = kit()[k], more = S.items.filter(i => i.design === k).sort(good); return P.row(DESIGNS[k].name, `${USE[k]}${it && k === 'longsaw' ? ' ' + saws(it) : ''}`, it ? `${alloy(it.comp).name}, ${Math.round(it.q * 100)}` : more.length ? 'At home' : 'You have none yet', el('div', 'acts', it ? btn('Leave it at home', () => { leave(k); (fo().home ||= {})[k] = 1; sfx('set'); draw(); }) : null, more.length ? btn(it ? 'Take another' : 'Take it', () => { const go = q => { take(q); if (fo().home) delete fo().home[k]; sfx('set'); }; if (more.length === 1) { go(more[0]); return draw(); } close(true); choose('Which one?', more, q => { close(true); go(q); sheet(back, choose); }); }, { pri: !it }) : null)); }), (() => { const m = kit().longsaw && mate.of?.(); return m ? P.row('The other end of the saw', `${m.n} works in the forest anyway and would come along. The long saw goes half as deep again when two people pull it. On such a day they bring home only half as many logs of their own.`, m.on ? 'Comes with you' : 'Works alone', el('div', 'acts', btn(m.on ? 'Go without them' : 'Take them along', () => { m.set(!m.on); sfx('set'); draw(); }, { pri: !m.on }))) : null; })()), L.length < TOOLS.length ? el('p', 'note', 'Sunniva Garrow has drawings of more tools like these. You forge them like an axe.') : null, el('div', 'acts', btn('Back', () => { close(true); back?.(); }))]; }, { size: 'mid' });
}
// For the window of a piece
export const box = (it, done) => !isTool(it.design) ? null : el('div', 'wbox', el('b', '', carried(it) ? 'You take this with you into the forest' : 'In the forest'), el('span', '', USE[it.design]), it.design === 'longsaw' ? el('span', '', saws(it)) : null, !S.items.includes(it) || !done ? null : btn('Take it into the forest', () => { const was = take(it); if (fo().home) delete fo().home[it.design]; sfx('set'); toast(`${itemName(it)}: it comes with you from now on${was ? ', and the old one is back on the shelf' : ''}.`, 'good', 4200); done(); }));

// ---------- how much you have been shown ----------
// 0: only the axe. 1: what stands in the way. 2: where a tree leans as well
export const lead = reg => reg > 0 || (S.fo?.trees || 0) >= 7 ? 2 : (S.fo?.trees || 0) >= 3 ? 1 : 0;

// ---------- what a tree gives besides logs ----------
const got = k => S.fd?.[k] || 0, put = (k, n) => { (S.fd ||= {})[k] = got(k) + n; };
// reg: which part. A: { gem(), coins(share), look() }
export function side(kind, T, reg, A) {
  if (kind === 'resin') { const n = 1 + (T.r > .27 ? 1 : 0); addReag('resin', n); gain(12 + 3 * reg); toast(`${REAG.resin.n}. You have ${reags().resin}.`, 'good', 3000); }
  if (kind === 'bark') { const n = 2 + Math.round(T.h / 7); put('bark', n); gain(8); toast(`${n} sheets of birch bark. You have ${got('bark')}.`, 'good', 3000); }
  if (kind === 'rods') { const n = 4 + Math.round(T.r * 6); put('rods', n); gain(14 + 3 * reg); fo().rods = (fo().rods || 0) + 1; toast(`${n} bundles of willow rods. You have ${got('rods')}. The tree grows new ones by next year.`, 'good', 4400); }
  void A;
}
// Up in the crown
export function top(T, reg, A) {
  A.look(); gain(12 + 2 * reg); const r = Math.random(), out = t => toast(`From up here you can see where the marked trees are. They are on your map now. ${t}`, 'good', 7500);
  if (['oak', 'crown', 'moon'].includes(T.k) && r < .55) { addReag('mistle'); return out('And there is mistletoe up here, so you cut some.'); }
  if (r < .30) { const c = A.coins(.22); return out(`And in an old magpie\u2019s nest you find ${fmt(c)} crowns.`); }
  if (r < .42) { A.gem(); return out('And something is shining in an old magpie\u2019s nest.'); }
  if (T.k === 'pine' || T.k === 'larch') { const n = 2 + Math.floor(Math.random() * 3); put('cone', n); return out(`You fill your pocket with ${n} good cones, with the seed still in them.`); }
  if (r < .7) { put('honey', 1); return out('And wild bees have built a comb in the fork, just within your reach.'); } put('nut', 3); out('And you find three handfuls of nuts that a squirrel has hidden in the fork.');
}
// A trunk that was hollow
export function hollow(T, reg, A) {
  const r = Math.random(); gain(10 + 2 * reg); setTimeout(() => { if (r < .30) { put('honey', 2); toast('The trunk is hollow, and full of old honeycomb. You take two combs.', 'good', 5000); } else if (r < .62) { const c = A.coins(.35); toast(`The trunk is hollow. Somebody has hidden a tin in it, with ${fmt(c)} crowns.`, 'good', 5000); } else if (r < .82) { A.gem(1.1); toast('The trunk is hollow. There is a stone in the rotten wood, and it isn\u2019t an ordinary one.', 'good', 5000); } else { put('chant', 4); toast('The trunk is hollow, and full of mushrooms. You pick four handfuls.', 'good', 5000); } sfx('good'); }, 1500);
}
void GEMS; void earn; void PICK;