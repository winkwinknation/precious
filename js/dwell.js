// Where you live. Every trade has rooms of its own (dwelling.js), and only the goldsmith lives in Osric Thale's house from the first day on.
// S.hm: '' or nothing = Thale's house in Tinker's Lane, otherwise the trade behind whose small workshop you live. S.th9: Thale's house belongs to you as well. S.nb9: this game was begun with the openings in opening.js.
// Only the state and the trades are imported here, so that every other file may ask.
import { S } from './state.js';
import { trades$TRADE as TRADE, trades$cameAs as cameAs } from './core.js';
export const home = () => S?.hm || '', thale = () => !S?.hm || !!S.th9, isHome = k => !!k && home() === k, ROOM9 = k => 'h_' + k, tradeOf = id => /^h_/.test(id || '') ? id.slice(2) : '';
// The stranger whom you once got out of the snow was Osric Thale. Since the new openings only the goldsmith has met him
export const rescued = () => !S?.nb9 || cameAs(S) === 'gold';
export const newWay = () => !!S?.nb9 && cameAs(S) !== 'gold';
// Two trades don't go through a workshop: the miner's hut stands in the yard of the mine, the farmer's house on the land
export const DIRECT = { mine: 'hut9', farm: 'fhouse' };
// S.hb: you live behind the big workshop of your trade, not behind the small one (growth.js)
export const BIGAT = { clock: 'room:clocks', smith: 'nx:smithy', wood: 'hollin', glass: 'shore', inn: 'room:myinn', brew: 'room:brewhouse', get herb() { return S?.gr9?.herb ? 'room:sm_herb' : 'room:brewhouse'; }, trade: 'room:whouse', mine: 'room:cohouse', delve: 'room:sm_delve', cloth: 'room:whall', manor: 'hollin' }, BIGROOM = { cloth: 'whall', trade: 'whouse', mine: 'cohouse', delve: 'lhall', clock: 'clocks', smith: 'smithy', wood: 'joinery', glass: 'glassworks', inn: 'myinn', brew: 'brewhouse', herb: 'stillroom', manor: 'mkitchen' };
const BIGN = { clock: 'the clock workshop', smith: 'the smithy', wood: 'the joinery', glass: 'the glassworks', inn: 'your inn', brew: 'the brewhouse', herb: 'the stillroom', trade: 'the warehouse', mine: 'the company house', delve: 'the hall', cloth: 'the weaving hall', manor: 'the kitchen' };
export const big = () => !!S?.hb && !!BIGAT[home()], bigName = k => BIGN[k], OVER = k => ['mine', 'inn', 'delve'].includes(k) ? 'behind' : k === 'trade' ? 'in' : 'over'; /* most of these rooms are up under the roof or over the hall (h_big.js) */
export const door = () => { const k = home(); return big() ? BIGAT[k] : !k ? 'home' : k === 'mine' ? 'hut9' : k === 'farm' ? 'farm9' : 'room:sm_' + k; };
const OWN9 = { clock: 'your narrow house', delve: 'your lantern house', glass: 'your round house', smith: 'your forge', brew: 'your vaults', wood: 'your ship', trade: 'your storehouse', herb: 'your herb shop', inn: 'your cookshop', cloth: 'your house with the tall windows' }; // homes with a shape of their own (HOMES9 in abode.js)
export const nameOf = k => k === 'manor' ? 'your rooms at Hollin House' : big() && k === home() ? `the rooms ${OVER(k)} ${BIGN[k]}` : OWN9[k] || ({ mine: 'your hut by the mine', clock: 'the rooms behind your clock shop', glass: 'the rooms behind your glasshouse', smith: 'the rooms behind your forge', wood: 'the rooms behind your workshop', herb: 'the rooms behind your herb shop', trade: 'the rooms behind your lock-up', brew: 'the rooms behind your brewhouse', inn: 'the rooms behind your cookshop', farm: 'your farmhouse', delve: 'the rooms behind your lantern house', cloth: 'the rooms behind your workshop' })[k] || 'the workshop in Tinker’s Lane';
export const short = () => ({ mine: 'Your hut', farm: 'Your farmhouse' })[home()] || (home() ? 'Your home' : 'Your workshop');
export const lives = () => big() ? home() === 'manor' ? 'at Hollin House' : `${OVER(home())} ${BIGN[home()]}` : ({ mine: 'by the mine', farm: 'outside the gate', smith: 'on the Millstream', glass: 'on the Millstream', brew: 'on the Millstream', delve: 'on the Millstream', cloth: 'on the Millstream' })[home()] || (home() ? 'on Linden Square' : 'in Tinker’s Lane');
// Which rooms G.toShop leads to. from: where you want to stand, cur: the rooms that are built at the moment (null: none)
const LANE = ['thale', 'bench', 'lap', 'mill', 'garden', 'smithy', 'next', 'next2', 'nextout', 'engine'], STAY = ['furnace', 'stove', 'mirror'];
export const which = (from, cur) => { const h = home() ? ROOM9(home()) : ''; if (!h) return ''; if (LANE.includes(from)) return thale() ? '' : h; return STAY.includes(from) && cur !== null && (cur || thale()) ? cur : h; };
// A game that was begun as something else before every trade had rooms of its own: you get them now, and keep the house in the lane too
export function moveIn(s) {
  const k = s?.me?.tr; if (s && s.hm === undefined && TRADE[k] && k !== 'gold' && s.q?.id === 'arrive' && !s.q.f?.inside && !(s.stat?.earned > 0)) { s.nb9 = 1; s.hm = k; s.hq = ROOM9(k); s.own.stove ||= 1; s.up.stove ||= 1; s.q.id = 'meet9'; s.q.f = {}; return false; } /* not even through the first door: that game simply begins the new way */
  if (!s || s.hm !== undefined || !TRADE[k] || k === 'gold' || k === 'mine' || !s.sm || !(k in s.sm) && !s.own) return false;
  s.hm = k; s.th9 = 1; s.own.stove ||= 1; s.up.stove ||= 1; if (!s.hq) s.hq = ROOM9(k); return true;
}
