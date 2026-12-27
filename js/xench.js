// What the nine enchantments of the fourth circle do for you while you wear them. Their names and questions are in xdata.js, everything about enchanting in enchant.js.
import { S, changed, onChange } from './state.js';
import { settled, worn } from './wear.js';
import { weave, book } from './enchant.js';
import { hooks as magic, gainMana, pour, wellRoom } from './spells.js';
import { el, toast } from './ui.js';
import { sfx } from './audio.js';
import { clamp, damp } from './core.js';
import * as Act from './xact.js'; import { hooks as wearing } from './wear.js';

let G = null, memo = null, day = -1; onChange(() => { memo = null; });
// How strongly it works, 0 without it. Two pieces with the same one don't add up: the better one counts
export const xp = id => { if (!S?.worn) return 0; if (!memo || day !== S.day) { memo = {}; day = S.day; for (const s in worn()) { const q = S.worn[s], it = q?.it; if (!it?.en || it.pet) continue; const W = weave(it); W.E.forEach((E, i) => { if (E.x) memo[E.id] = Math.max(memo[E.id] || 0, W.P[i] * (settled(q) ? 1 : .6)); }); } } return memo[id] || 0; };
// What only works once a day, or twice when it is strong
const used = () => { if (S.xd?.d !== S.day) S.xd = { d: S.day }; return S.xd; };
export const can = id => { const p = xp(id); return p > 0 && (used()[id] || 0) < (p >= 1.05 ? 2 : 1); }, use = id => can(id) && (used()[id] = (used()[id] || 0) + 1);
// The numbers behind them, each with the strength p
export const give = p => Math.round(25 * p), lamp = p => 1 + .35 * p, walk = p => 1.2 + .8 * p, feel = p => 6 + 6 * p, drip = p => p / 8, early = p => Math.round(3 * p), kin = p => Math.min(.6, .5 * p);
const twice = p => p >= 1.05 ? 'Twice' : 'Once';
export const tell = (id, p) => ({
  xgive: `${give(p)} mana for the well with every piece that you finish`, xlamp: `Glimmer costs nothing and never goes out. It shines ${Math.round(100 * (lamp(p) - 1))}% further`, xshow: `One more visitor a day at your door, and they come ${Math.round(20 * p)}% more often`,
  xward: `${twice(p)} a day, a heavy blow does nothing to you`, xgrow: `Waters every bed that you pass within ${walk(p).toFixed(1).replace('.0', '')} metres`, xcatch: `${twice(p)} a day, a gem that breaks is whole again`, xwell: `${Math.round(60 * drip(p))} mana a minute in the mine and in the forest`,
  xwarmth: `Animals and guards hit ${Math.round(25 * p)}% harder within six metres of you`, xfirst: `Your first ${['', 'piece', 'two pieces', 'three pieces', 'four pieces'][early(p)] || 'pieces'} of work each day take${early(p) < 2 ? 's' : ''} no time`, xherb: `Once on every trip, when you’re down to half your life, a plant grows next to you. It gives you back ${Math.round(40 * p)}% of your whole life`, xorder: `Orders pay ${Math.round(60 * p) / 10}% more, and people wait two days longer for them`,
  xslip: `When you step aside, you leave ice behind for five seconds. Whatever runs across it slips`, xback: `Every five seconds, your weapon can fly up to nine metres and come back. It hits ${Math.round(80 * p)}% as hard as usual`, xset: `Every piece that you wear counts as ${Math.round(100 * kin(p))}% of a matching piece for all the others`, xtenth: `Every tenth blow burns everything within three metres of you, ${Math.round(40 * p)}% as hard as a blow, and sets fire to it`, xfade: `Once on every trip, when you have less than a fifth of your life left, nothing sees you for ${Math.round(5 * p * 10) / 10} seconds`,
  xnear: `Gets warm when something hidden is within ${Math.round(feel(p))} metres`, xstep: `Step aside twice in a row, the second time ${Math.round(15 * p)}% further`,
})[id] || '';

// ---------- a finished piece ----------
let who = null, made = 0; onChange(() => { const n = S?.stat?.made || 0; if (who !== S.stat) { who = S.stat; made = n; return; } if (n <= made) { made = n; return; } const k = n - made; made = n; const p = xp('xgive'); if (!p || !S.mg?.key) return; const v = Math.min(wellRoom(), give(p) * k); if (v < 1) return; pour(v); setTimeout(() => { sfx('glint'); toast(`The warmth of your work goes back into the well: ${v} mana.`, 'good', 4200); }, 2600); });

// ---------- while you walk ----------
export const near = []; // functions (place, mode) that say where something is hidden: [[x, y, z], ...]
const HID = ['box', 'iron', 'cache', 'coffer', 'vault', 'geode']; near.push((c, mode) => mode !== 'mine' || !c.finds?.L ? [] : c.finds.L.filter(f => !f.gone && !f.done && (f.sealed || HID.includes(f.k))).map(f => f.p)); near.push((c, mode) => mode !== 'forest' || !c.fit ? [] : c.fit.filter(f => !f.got && ['hollow', 'cairn', 'chest'].includes(f.k)).map(f => [f.x, null, f.z]));
let veil = null, heat = 0, beat = 0, seen = null, acc = 0, look = 0, goal = 0;
export function tick(dt, busy) {
  const c = G?.cur; if (!busy) Act.tick(c, dt); if (!c?.w || !S?.mg?.key) { if (heat) show(0); return; }
  const w = xp('xwell'); if (w && !busy && (G.mode === 'mine' || G.mode === 'forest')) { acc += dt * drip(w); if (acc >= 1) { const n = Math.floor(acc); acc -= n; gainMana(n); } }
  const p = xp('xnear'); if (!p || busy) { if (heat) show(0); return; }
  if ((look -= dt) < 0) { look = .3; const R = feel(p), q = c.camera.position; let d = 99; for (const f of near) for (const a of f(c, G.mode) || []) { const x = a.x ?? a[0], y = a.y ?? a[1], z = a.z ?? a[2], l = Math.hypot(x - q.x, (y === null || y === undefined ? 0 : (y - q.y) * 1.3), z - q.z); if (l < d) d = l; } goal = clamp(1 - d / R); }
  show(damp(heat, goal, 2.2, dt)); if (heat > .06) { beat -= dt * (.55 + 2.1 * heat); if (beat < 0) { beat = 1; sfx('heart', .15 + .5 * heat); } if (seen !== c && heat > .25) { seen = c; toast('It’s getting warm. Something must be hidden near here.', 'good', 4200); } }
}
function show(v) { heat = v < .02 ? 0 : v; if (!veil) { if (!heat) return; veil = el('div', 'xwarm'); document.getElementById('ui')?.before(veil); } veil.style.opacity = heat ? (heat * (.62 + .38 * Math.max(0, beat) ** 2)).toFixed(2) : 0; }
export function bind(g) { G = g; magic.xp = xp; magic.xlearn = k => { book().k[k] = 1; }; wearing.oneset = () => kin(xp('xset')); wearing.first = () => { const p = xp('xfirst'); return p ? early(p) : 0; }; wearing.early = n => { if (n < 2) setTimeout(() => toast('You look at the clock when you’ve finished, and it’s still the same minute.', 'good', 4200), 2600); }; }
void changed;
