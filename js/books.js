// Books of your own: where they turn up, what they look like, reading them, and what they add up to. The texts are in booklist.js, the ones that you borrow in reading.js.
import { RNG, clamp } from './core.js';
import { S, DESIGNS, pay, changed, lvOf, below } from './state.js';
import { el, btn, toast, close, panel, fmt } from './ui.js';
import { sfx } from './audio.js';
import { STAT, say as sayStat, WHERE, hooks } from './wear.js';
import { gain, XP, sk } from './skills.js';
import { addSeed, PLANT } from './herbs.js';
import { canvas } from './props.js';
import { BOOK2, SER } from './booklist.js';

// what the rest of the game lends this file: { G, P: panels, LIB: the library's books, libRead: () => ids, libAdd(id), puzzle, HALL }
let X = {}; export const bind = x => { X = { ...X, ...x }; };
export const bk = () => { const b = S.bk ||= {}; b.own ||= {}; b.read ||= []; b.sh ||= {}; b.dry ||= {}; b.dmg ||= {}; return b; };
export const get = id => BOOK2[id] || X.LIB?.[id], isLib = id => !BOOK2[id], all = () => [...Object.keys(BOOK2), ...Object.keys(X.LIB || {})];
export const owned = () => Object.keys(bk().own).filter(get), has = id => id in bk().own, isRead = id => isLib(id) ? !!X.libRead?.().includes(id) : bk().read.includes(id), torn = () => Object.keys(bk().dmg).filter(id => has(id));
export const nRead = () => bk().read.length + (X.libRead?.().length || 0), any = () => owned().length > 0;
export { SER };

// ---------- bonuses that only books give ----------
Object.assign(STAT, {
  stam: { u: 1, cap: 100, w: 'fight', bk: 1, n: 'Long wind', t: v => `You have ${v}% more breath in a fight` },
  heavy: { u: 1, cap: 100, w: 'fight', bk: 1, n: 'From the shoulder', t: v => `Your heavy blows hit ${v}% harder` },
  poise: { u: 1, cap: 100, w: 'fight', bk: 1, n: 'Feet on the ground', t: v => `Blocking takes ${v}% less out of you` },
  pursek: { u: 1, cap: 100, w: 'fight', bk: 1, n: 'A second pocket', t: v => `When you are knocked out in the old halls, ${v}% of your purse comes home with you` },
  marksk: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Known by its mark', t: v => `Old marks that you set into a piece are worth ${v}% more` },
  mendk: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Old work', t: v => `What mending adds to an old piece counts for ${v}% more` },
  jobk: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Paid work', t: v => `Paid jobs in the old halls bring in ${v}% more` },
  kring: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Rings', t: v => `Rings sell for ${v}% more` },
  kneck: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Necklaces', t: v => `Necklaces sell for ${v}% more` },
  kcrown: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Crowns', t: v => `Crowns and tiaras sell for ${v}% more` },
  kbrooch: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Small things', t: v => `Brooches, earrings and bracelets sell for ${v}% more` },
  karms: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Arms', t: v => `Weapons and armour sell for ${v}% more` },
  kclock: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Clocks', t: v => `Clocks and watches sell for ${v}% more` },
  kwood: { u: 1, cap: 100, w: 'trade', bk: 1, n: 'Woodwork', t: v => `Everything that you make of wood sells for ${v}% more` },
});
// Nothing here has a ceiling. But a few things can't go past a certain point, because nobody can block more than everything. What goes over becomes something else: [bonus, how far it goes, what the rest turns into, how much of it]
export const OVER = [['keen', 95, 'safe', .5], ['safe', 90, 'carat', .3], ['slip', 90, 'guard', .3], ['guard', 75, 'life', 2], ['step', 70, 'stam', 1], ['poise', 80, 'stam', 1], ['still', 75, 'nerve', 1], ['nerve', 120, 'edge', .5], ['thirteen', 95, 'time', .3], ['late', 70, 'time', .3], ['morn', 70, 'time', .3], ['time', 60, 'swift', 1], ['rhythm', 15, 'swift', 1], ['trip', 70, 'foot', .3], ['foot', 60, 'dig', .5], ['steady', 80, 'touch', .1], ['wheel', 60, 'touch', .05], ['charm', 28, 'price', .5], ['bid', 60, 'sale', .5], ['ship', 60, 'price', .1], ['tip', 90, 'price', .2], ['refund', 80, 'bars', .1], ['mighty', 90, 'dig', 1], ['loose', 70, 'carat', .3], ['kitx', 90, 'luck', .5], ['warm', 95, 'heat', 1], ['gol', 80, 'mana', .5], ['clear', 20, 'carat', 1], ['keep', 20, 'carat', 1], ['lamp', 110, 'luck', .3], ['pursek', 100, 'coin', .5]];
const pts = id => { const q = get(id); if (!q?.u) return null; return isLib(id) ? [q.u[0], q.u[1] * (STAT[q.u[0]]?.u || 1)] : q.u; };
const factor = () => 1 + .1 * sk('bmargin') + (X.wing?.() ? .1 : 0);
export const serIds = s => SER[s].L.map(k => k.replace('*', '')), serDone = s => serIds(s).every(isRead);
// everything that you have read, in hundredths: it is added on top of whatever else you have (wear.js)
export function sum() { const T = {}, k = factor(), add = u => { if (u && STAT[u[0]]) T[u[0]] = (T[u[0]] || 0) + u[1] * k; }; for (const id of bk().read) add(pts(id)); for (const id of X.libRead?.() || []) add(pts(id)); for (const s in SER) if (serDone(s)) for (const u of SER[s].u) { add(u); if (sk('bfull')) add(u); } if (sk('bheart')) { const n = Math.floor(nRead() / 10) / k; add(['price', n]); add(['edge', n]); } return T; }
hooks.books = sum; hooks.over = () => OVER;
const KINDS = { Ring: 'kring', Necklace: 'kneck', Crown: 'kcrown', Tiara: 'kcrown', Brooch: 'kbrooch', Earrings: 'kbrooch', Bracelet: 'kbrooch', Clock: 'kclock', Watch: 'kclock', Orrery: 'kclock', Automaton: 'kclock', Weapon: 'karms', Shield: 'karms', Helm: 'karms', 'Body armour': 'karms', Gauntlets: 'karms', Greaves: 'karms' };
export const kindOf = it => it.wd ? 'kwood' : KINDS[DESIGNS[it.design]?.kind] || '';
export const kindUp = it => { const D = X.kind?.(it); return D ? sk('w:' + D) : 0; };

const serLine = s => SER[s].u.map(u => line([u[0], u[1] * factor() * (sk('bfull') ? 2 : 1)])).join('. ');
const line = u => sayStat(u[0], u[1]).replace(/\.$/, '');
export const boon = id => { const q = get(id), u = pts(id), L = []; if (u) L.push(line([u[0], u[1] * factor()]) + ', for good'); if (q.pt) L.push(q.pt > 1 ? `${q.pt} skill points` : 'One skill point'); if (isLib(id)) { if (q.seed) L.push(`A seed: ${PLANT[q.seed[0]].n.toLowerCase()}`); if (q.reag) L.push('Something that was pressed between the pages'); } else if (q.seed) L.push('Three seeds'); return L.join('. '); };

// ---------- covers ----------
const EMB = {
  wave: 'M2 9c3-4 6-4 10 0s7 4 10 0M2 15c3-4 6-4 10 0s7 4 10 0', heart: 'M12 20C4 14 3 10 4 7c2-4 7-3 8 1 1-4 6-5 8-1 1 3 0 7-8 13z', sword: 'M12 2l2 3v10h-4V5zM7 15h10M12 15v6M10 21h4', scales: 'M12 3v17M7 20h10M4 6h16M4 6l-2 7h5zM20 6l-3 7h5zM2 13a2.5 2 0 0 0 5 0M17 13a2.5 2 0 0 0 5 0', bone: 'M7 9a2.4 2.4 0 1 1-3-3 2.4 2.4 0 1 1 4-1l8 10a2.4 2.4 0 1 1 3 3 2.4 2.4 0 1 1-4 1z', ring: 'M12 9a6.5 6.5 0 1 0 .01 0M12 9L8.5 5.5 10 3h4l1.5 2.500z', gem: 'M6 4h12l4 6-10 11L2 10zM2 10h20M8 10l4 11 4-11-4-6z', pot: 'M4 9h16v7a5 4 0 0 1-5 4H9a5 4 0 0 1-5-4zM2 9h20M9 6c-1-1 1-2 0-3M15 6c-1-1 1-2 0-3',
  speech: 'M3 4h18v11H11l-5 5v-5H3zM7 8h10M7 11h7', broom: 'M19 2L9 13M6 12l6 5-3 5-7-5zM5 15l-1 4M8 17l-1 4', flame: 'M12 2c1 5 6 7 6 13a6 6 0 0 1-12 0c0-3 2-4 2-7 2 1 3 2 3 4 1-3 1-6 1-10z', moon: 'M16 3a9.5 9.5 0 1 0 5 13A8 8 0 0 1 16 3z', hammer: 'M5 4h12l3 3H5zM10 7v14h3V7', eye: 'M2 12c5-8 15-8 20 0-5 8-15 8-20 0zM12 8.500a3.5 3.5 0 1 0 .01 0M12 11v2', feather: 'M20 3C10 4 6 10 6 16l-3 5M6 16c8 1 13-4 14-13M9 13h6M11 9h6', card: 'M4 6l9-3 5 15-9 3zM11 9c-3 1-2 4 1 6 1-4 1-6-1-6', crown: 'M3 17L2 7l6 5 4-8 4 8 6-5-1 10zM3 21h18', book: 'M12 6C9 4 6 4 2 5v14c4-1 7-1 10 1 3-2 6-2 10-1V5c-4-1-7-1-10 1zM12 6v14',
  crow: 'M2 10l5-2c1-4 7-4 8 0 1 4 4 6 7 9-5 0-10 1-13-2-2-2-2-3-2-5M10 17l-1 4M13 17v4M10 8h.01', wind: 'M2 8h11a3 3 0 1 0-3-3M2 12h17a3 3 0 1 1-3 3M2 16h9a2.5 2.5 0 1 1-2 3', camel: 'M3 7h3l1 6c2-6 4-6 5-1 2-5 5-5 6 1l1 8M7 13v8M9.5 14v7M16.5 14v7M3 7v2', anchor: 'M12 7v14M12 3a2 2 0 1 0 .01 0M7 10h10M3 14c1 5 5 7 9 7s8-2 9-7', star: 'M12 2l3 7 7 .5-5.5 4.5 2 7-6.5-4-6.5 4 2-7L2 9.5 9 9z', fish: 'M2 12c5-7 12-7 16 0-4 7-11 7-16 0zM18 12l4-4v8zM7 11h.01', goat: 'M7 9C5 3 3 3 2 6M11 9c2-6 5-6 6-3M6 9h6l2 5-4 7H8l-4-7zM7 13h.01M11 13h.01', axe: 'M17 3L6 21M14 3c4-1 7 2 7 6-3-1-6-1-8 1l-3-2z',
  bee: 'M12 8a4 6 0 1 0 .01 0M8.5 12h7M8.5 16h7M10 8C6 2 2 5 4 8s4 2 6 1M14 8c4-6 8-3 6 0s-4 2-6 1', tree: 'M12 22v-8M12 2C6 2 4 7 6 10c-3 3 1 6 6 5 5 1 9-2 6-5 2-3 0-8-6-8z', bell: 'M5 17c2-2 2-5 2-8a5 5 0 0 1 10 0c0 3 0 6 2 8zM10 20a2 2 0 0 0 4 0M12 2v2', stone: 'M6 21V9a6 6 0 0 1 12 0v12M3 21h18M12 7v7M9.5 9.500h5', boot: 'M7 3h7v10l6 3v4H7zM7 17h13M7 6h7', knot: 'M2 16c8 0 6-10 11-10 5 0 4 7 0 7-5 0-3-7-8-7-4 0-4 6 0 7 6 1 8 3 17 3', paw: 'M12 12c-4 0-6 8-2 8h4c4 0 2-8-2-8zM5.5 9a1.5 2 0 1 0 .01 0M9.5 5a1.5 2 0 1 0 .01 0M14.5 5a1.5 2 0 1 0 .01 0M18.5 9a1.5 2 0 1 0 .01 0', key: 'M7 8a4 4 0 1 0 .01 0M11 12h11M18 12v4M21 12v3',
  hand: 'M7 22v-6l-4-5 2-1 3 3V4h2v7V2h2v9V3h2v8V5h2v11l-2 6z', clock: 'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2', door: 'M5 22V8a7 6 0 0 1 14 0v14M3 22h18M12 2v20M15 14h.01M9 14h.01', pick: 'M3 9c6-7 12-7 18 0M12 4v18', bird: 'M3 12c0-6 9-7 11-2l6-4-2 9c-2 5-11 5-13 0l-3-1zM8 10h.01M10 19v3M13 19v3', lamp: 'M8 8h8l2 9H6zM9 8V5h6v3M10 5a2 2 0 0 1 4 0M5 21h14v-4H5zM12 11v3', mouth: 'M2 12c5-6 7-5 10-3 3-2 5-3 10 3-5 8-15 8-20 0zM2 12c6 2 14 2 20 0', map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16M5 12h2M11 11l2 2M11 13l2-2', rope: 'M6 2v20M6 6c4-3 10 0 8 4s-8 4-8 0M18 8a3 6 0 1 1-.01 0', mushroom: 'M2 12c0-12 20-12 20 0zM9 12v7c0 3 6 3 6 0v-7M8 7h.01M14 6h.01M17 9h.01',
  owl: 'M5 4l3 2h8l3-2v11a7 7 0 0 1-14 0zM9 8a2 2 0 1 0 .01 0M15 8a2 2 0 1 0 .01 0M12 12l-1 2h2z', tooth: 'M5 4c3-2 4 1 7 1s4-3 7-1c3 4-1 8-2 17-3 1-3-7-5-7s-2 8-5 7C6 12 2 8 5 4z', antler: 'M12 22c0-8-8-6-9-16M12 22c0-8 8-6 9-16M5 12l-3-1M7 15l1-6M19 12l3-1M17 15l-1-6', leaf: 'M4 20C3 8 10 3 21 3c0 11-5 18-17 17zM4 20L15 9M9 15v-5M11 13h5', ship: 'M2 16h20l-3 5H5zM12 2v14M12 3l7 10h-7M11 6l-6 7h6', ladder: 'M7 2v20M17 2v20M7 6h10M7 10h10M7 14h10M7 18h10', candle: 'M9 10h6v11H9zM6 21h12M12 10V8M12 2c3 3 2 6 0 6s-3-3 0-6', stairs: 'M2 21h5v-4h5v-4h5V9h5M7 4v8M5 10l2 2 2-2', pen: 'M20 3L9 14l-2 6 6-2L22 6zM3 22h10', mill: 'M8 22l2-10h4l2 10zM12 9L4 3M12 9l8-6M12 9l-8 7M12 9l8 7M4 3l3-1M20 3l1 3M4 16l-1-3M20 16l-3 1',
  coat: 'M9 2l3 3 3-3 5 4 2 10h-4v6H6v-6H2L4 6zM12 5v17M6 10v6M18 10v6', wheel: 'M12 3a9 9 0 1 0 .01 0M12 10a2 2 0 1 0 .01 0M12 3v7M12 14v7M3 12h7M14 12h7M6 6l4 4M14 14l4 4M18 6l-4 4M10 14l-4 4', chest: 'M3 11h18v9H3zM3 11c0-8 18-8 18 0M10 10h4v4h-4zM7 6v14M17 6v14', glove: 'M8 22h8v-7l3-7-2-1-2 4V3h-2v7V2h-2v8V3H9v8L6 9l-2 2 4 5zM8 19h8', chair: 'M6 2v20M6 13h11v9M6 2h3v11M6 17h11', net: 'M2 4c7 3 13 3 20 0M4 5l4 16M9 6l2 15M15 6l-2 15M20 5l-4 16M5 10h14M6 15h12', shield: 'M3 4h18v7c0 6-5 9-9 11-4-2-9-5-9-11zM12 4v18M3 11h18',
};
const LC = { miner: ['#54401f', 'pick'], pigs: ['#7d5648', 'bone'], scales: ['#3f5560', 'scales'], herbal: ['#3f6034', 'leaf'], fire: ['#7c3318', 'flame'], loves: ['#7a2438', 'heart'], thirty: ['#6a5a30', 'coat'], light: ['#8a7a3a', 'gem'], stars: ['#1f2b52', 'star'], accounts: ['#5b4a30', 'pen'], sleep: ['#3a3f5e', 'moon'], bridge: ['#4c5a5c', 'stone'], crow: ['#24344a', 'crow'], hands: ['#5c4322', 'hand'], names: ['#2c1f33', 'mouth'], circles: ['#1f2f2c', 'wheel'], under: ['#33291a', 'stairs'], hum: ['#24202e', 'bell'] };
export const look = id => get(id).c || LC[id] || ['#4a3a2a', 'book'];
const hex = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16)), shade = (c, k) => `rgb(${hex(c).map(v => Math.round(clamp(k > 1 ? v + (255 - v) * (k - 1) : v * k, 0, 255))).join(',')})`;
const wrap = (g, t, w) => { const L = []; let l = ''; for (const q of t.split(' ')) { const n = l ? l + ' ' + q : q; if (g.measureText(n).width > w && l) { L.push(l); l = q; } else l = n; } if (l) L.push(l); return L; };
export function emblem(g, k, x, y, s, col, w = 1.3) { g.save(); g.translate(x - s / 2, y - s / 2); g.scale(s / 24, s / 24); g.strokeStyle = col; g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; g.stroke(new Path2D(EMB[k] || EMB.book)); g.restore(); }
export function cover(id, W = 240) {
  const q = get(id), [c, e] = look(id), H = Math.round(W * 1.42), [cv, g] = canvas(W, H), k = W / 240, r = RNG([...id].reduce((a, ch) => a * 31 + ch.charCodeAt(0) | 0, 7) >>> 0), gold = '#dcb668', pale = '#f0dcae';
  const bg = g.createLinearGradient(0, 0, W, H); bg.addColorStop(0, shade(c, 1.12)); bg.addColorStop(.5, c); bg.addColorStop(1, shade(c, .66)); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 900; i++) { g.fillStyle = r() < .5 ? 'rgba(0,0,0,.055)' : 'rgba(255,240,210,.035)'; g.fillRect(r() * W, r() * H, (1 + r() * 5) * k, k); }
  const sp = g.createLinearGradient(0, 0, 30 * k, 0); sp.addColorStop(0, 'rgba(0,0,0,.42)'); sp.addColorStop(.55, 'rgba(255,240,210,.12)'); sp.addColorStop(.8, 'rgba(0,0,0,.34)'); sp.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = sp; g.fillRect(0, 0, 30 * k, H);
  g.strokeStyle = gold; g.globalAlpha = .85; g.lineWidth = 2.2 * k; g.strokeRect(36 * k, 14 * k, W - 50 * k, H - 28 * k); g.lineWidth = .9 * k; g.strokeRect(41 * k, 19 * k, W - 60 * k, H - 38 * k); for (const [a, b] of [[36, 14], [W / k - 14, 14], [36, H / k - 14], [W / k - 14, H / k - 14]]) { g.beginPath(); g.arc(a * k, b * k, 5 * k, 0, 7); g.fillStyle = shade(c, .8); g.fill(); g.stroke(); } g.globalAlpha = 1;
  const mx = 36 * k + (W - 50 * k) / 2, w = W - 74 * k; g.textAlign = 'center'; g.fillStyle = pale; let fs = 23, L; do { g.font = `600 ${fs * k}px Georgia, serif`; L = wrap(g, q.n, w); fs -= 1; } while (fs > 12 && (L.length > 4 || L.some(l => g.measureText(l).width > w))); const lh = (fs + 1) * 1.14 * k; let y = 48 * k; g.shadowColor = 'rgba(0,0,0,.5)'; g.shadowBlur = 3 * k; for (const l of L) { g.fillText(l, mx, y); y += lh; }
  const by = `italic ${12.5 * k}px Georgia, serif`; g.font = by; const A = wrap(g, q.by, w).slice(0, 3); let y2 = H - 30 * k - (A.length - 1) * 15 * k; const top = y - lh * .4, bot = y2 - 20 * k, s = Math.min(94 * k, bot - top - 8 * k); if (s > 24 * k) emblem(g, e, mx, (top + bot) / 2, s, gold, 1.2); g.fillStyle = 'rgba(240,220,174,.85)'; for (const l of A) { g.fillText(l, mx, y2); y2 += 15 * k; } g.shadowBlur = 0;
  if (bk().dmg[id]) { g.save(); g.globalCompositeOperation = 'destination-out'; g.beginPath(); g.moveTo(W, 0); g.lineTo(W * .62, 0); for (let i = 0; i <= 9; i++) g.lineTo(W * (.62 + i * .042) + (r() - .5) * 16 * k, H * (.03 + i * .034) + (r() - .5) * 14 * k); g.closePath(); g.fill(); g.beginPath(); g.moveTo(0, H); for (let i = 0; i <= 8; i++) g.lineTo(W * i * .05, H * (.86 + i * .017) + (r() - .5) * 12 * k); g.lineTo(W * .4, H); g.closePath(); g.fill(); g.restore(); g.fillStyle = 'rgba(30,20,8,.32)'; g.beginPath(); g.ellipse(W * .7, H * .72, 46 * k, 34 * k, .5, 0, 7); g.fill(); }
  return cv;
}
const pic = (id, cls, W = 240) => { const c = cover(id, W); c.className = 'bkc ' + (cls || ''); return c; };

// ---------- where they come from ----------
const COST = [240, 1100, 4800, 17000, 58000, 150000];
export const stage = () => Math.min(5, Math.max(S.rank || 0, Math.floor((S.permit || 0) * .8), below() > 3 ? 5 : 0));
export const left = w => Object.keys(BOOK2).filter(k => BOOK2[k].w === w && !has(k));
export const price = (id, k = 1) => { const q = get(id); return Math.max(1, Math.round(COST[isLib(id) ? 0 : q.d] * (.85 + (id.length * 7 % 5) * .07) * (1 - .12 * sk('bbarg')) * k / 5) * 5); };
// n books that somebody has with them. They stay the same until the key changes
export function offer(w, key, n, up = 0) { const B = bk().sh; if (B[w]?.k !== key) { const r = RNG(key * 977 + w.length * 131 + 5), L = left(w).filter(k => BOOK2[k].d <= stage() + up).map(k => [BOOK2[k].d * .35 + r(), k]).sort((a, b) => a[0] - b[0]).map(q => q[1]); B[w] = { k: key, L: L.slice(0, n) }; } return B[w].L; }
export function take(id, quiet) { const b = bk(), q = get(id), first = !any(); if (!q || has(id)) return ''; b.own[id] = S.day; if (q.dm) b.dmg[id] = 1; changed('books'); if (first) setTimeout(() => toast('Your first book! It stands on the shelf in your workshop. You can also read your books in the ledger, under “Books”.', 'good', 9000), 2600); if (!quiet) sfx('page'); return `${q.dm ? 'a book that has fallen to pieces' : 'a book'}, “${q.n}”`; }
// The chance that there is one in here. It grows with everything that you open in vain. deep: how good a book it can be
export function roll(w, p, deep = 5) { const L = left(w).filter(k => BOOK2[k].d <= deep); if (!L.length) return ''; const D = bk().dry; if (Math.random() > p * (X.HALL?.[w] && sk('both45') ? 1.5 : 1) * (1 + .35 * sk('bnose')) * (1 + .2 * (D[w] || 0))) { D[w] = (D[w] || 0) + 1; return ''; } D[w] = 0; const m = Math.min(...L.map(k => BOOK2[k].d)), near = L.filter(k => BOOK2[k].d <= m + 1); return take(near[Math.floor(Math.random() * near.length)], 1); }
export const fromMine = (kind, dp) => roll('mine', { iron: .09, coffer: .1, camp: .14, box: .035, vault: .4, cache: .6 }[kind] || 0, dp);
export const fromWood = (grade, reg) => roll('wood', .075 * grade, reg);
export const fromHall = (kind, id) => roll(id, { box: .04, iron: .08, coffer: .08, vault: .4, locker9: .16, tub9: .05, case9: .14 }[kind] || .03);
const FROM = { album: 'barnaby', recipes: 'roz', charts: 'capt', wrenb: 'wren', hespb: 'hesper', philib: 'philippa' };
export function morning(L) { const b = bk(); if (b.gd === S.day) return; for (const id in FROM) if (!has(id) && lvOf(FROM[id]) > 2) { b.gd = S.day; take(id, 1); L.push(`There’s a parcel in front of your door. It’s a book, “${BOOK2[id].n}”, and it’s from ${BOOK2[id].by.replace(/,.*$/, '')}.`); break; } }

// A row with a book in it, to be bought: for every shop
export function forSale(id, p, draw, note = '') { const q = get(id), y = has(id); return el('div', 'row pr bkr', pic(id, 'sm', 120), el('div', '', el('b', '', q.n), el('small', '', `${q.by}.${q.dm ? ' It has fallen to pieces, but nothing is missing.' : ''}${note ? ' ' + note : ''}`)), y ? el('span', 'v', 'Yours') : btn(`Buy, ${fmt(p)}`, () => { if (S.money < p) return toast(`You don’t have ${fmt(p)} crowns with you.`, 'bad'); if (!pay(p)) return; take(id); sfx('coins', 3); toast(`“${q.n}” is yours.`, 'good'); X.G.save(); draw(); }, { pri: 1 })); }

// ---------- reading ----------
const hoursFor = () => [.5, .25, 0][Math.min(2, sk('bquick'))];
export function open(id, back) {
  const q = get(id), old = isRead(id), b = bk(); if (!q) return; if (b.dmg[id]) return repair(id, back); if (X.G.mode === 'mine' && !old) return toast('You need a quiet place for that. It has to wait until you are out of here.');
  sfx('page'); let note = boon(id), extra = null;
  if (!old) {
    const was = Object.keys(SER).filter(serDone); if (isLib(id)) X.libAdd(id); else b.read.push(id); if (q.pt) { (S.tw ||= {}).sp = (S.tw.sp || 0) + q.pt; } if (!isLib(id) && q.seed) for (const k of Object.keys(PLANT).filter(p => PLANT[p].t === 3).slice(0, q.seed)) addSeed(k);
    const s = Object.keys(SER).find(k => !was.includes(k) && serDone(k)); if (s) { extra = `You have now read all of “${SER[s].n}”. ${serLine(s)}, for good.`; setTimeout(() => sfx('quest'), 900); }
    changed('wear'); if (hoursFor()) X.G.clock(hoursFor());
  }
  panel(q.n, q.by, el('div', 'bko', pic(id, 'big', 300), el('div', 'letter hand', q.t.map(t => el('p', '', t)), note ? el('p', 'note', `${old ? 'You know this one already. ' : ''}${note}.`) : null, extra ? el('p', 'note good', extra) : null), el('div', 'acts', btn(back ? 'Put it back' : 'Close the book', () => { close(true); if (!old) { gain(XP.page * (1 + (q.d || 0) * .9)); X.G.save(); } back?.(); }, { pri: 1, key: 'E', code: 'KeyE' }))), { size: 'mid', noClose: true });
}

// ---------- putting one back together ----------
function pageOf(id) { // the page that has been torn: what lies on the table in pieces
  const q = get(id), W = 440, H = 620, [cv, g] = canvas(W, H), r = RNG(id.length * 77 + 3), bg = g.createRadialGradient(W / 2, H / 2, 60, W / 2, H / 2, 420); bg.addColorStop(0, '#f1e4c2'); bg.addColorStop(1, '#cfb787'); g.fillStyle = bg; g.fillRect(0, 0, W, H); for (let i = 0; i < 260; i++) { g.fillStyle = `rgba(110,74,30,${.03 + r() * .06})`; g.beginPath(); g.arc(r() * W, r() * H, r() * 5, 0, 7); g.fill(); }
  g.textAlign = 'center'; g.fillStyle = '#3a2410'; g.font = '600 25px Georgia, serif'; let y = 52; for (const l of wrap(g, q.n, 370).slice(0, 3)) { g.fillText(l, W / 2, y); y += 30; } emblem(g, look(id)[1], W / 2, y + 74, 138, '#6b2f1c', 1.1); y += 172; g.font = 'italic 17px Georgia, serif'; g.textAlign = 'left'; for (const p of q.t) { for (const l of wrap(g, p, 360)) { if (y > H - 26) break; g.fillText(l, 40, y); y += 22; } y += 10; } g.strokeStyle = 'rgba(90,50,20,.45)'; g.lineWidth = 2; g.strokeRect(16, 16, W - 32, H - 32); return cv;
}
export function repair(id, back) {
  const q = get(id); if (!X.bench?.()) return X.G.note(q.n, ['It has come apart, and the pages are torn. Nothing is missing: somebody has kept all of the pieces together with a string.', X.built?.() ? 'You can put it back together at the bookbinder’s bench in the library of Hollin House.' : X.house?.() ? 'To put it back together, you need a bookbinder’s bench. There would be a good place for one in the library of Hollin House, between the two windows.' : 'To put it back together, you would need a bookbinder’s bench, with a press, glue, and good light. A goldsmith’s bench is no use for that.'], back);
  X.puzzle({ src: pageOf(id), seed: id.length * 91 + 7, nx: sk('bglue') ? 2 : 3, ny: q.d > 2 && !sk('bglue') ? 4 : 3, title: 'A torn page', sub: q.n, back, win: () => { delete bk().dmg[id]; gain(XP.page * (1 + q.d * .5)); changed('books'); X.G.clock(.5); X.G.save(); }, done: `“${q.n}” is whole again.`, after: () => open(id, back) });
}
export function mendList(back) { X.P.sheet('The bookbinder’s bench', () => torn().length ? 'These are waiting to be put back together' : 'Nothing is waiting', () => torn().length ? torn().map(id => el('div', 'row pr bkr', pic(id, 'sm', 120), el('div', '', el('b', '', get(id).n), el('small', '', get(id).by)), btn('Put it together', () => { close(true); repair(id, back); }, { pri: 1 }))) : [X.P.empty('All of your books are whole.')], { size: 'mid', back }); }

// ---------- your shelf, and what it all adds up to ----------
const PLACES = () => [['town', 'On Leonie Pagett’s book barrow'], ['ship', 'On the trading ship'], ['village', 'In the shop in Low Alder', S.fo?.hi], ['tinker', 'In Hobb Latch’s pack', S.fo?.hi], ['sale', 'At the auction house'], ['mine', 'In the mines'], ['wood', 'In the forest', S.fo?.hi], ['gift', 'From good friends'], ...Object.keys(X.HALL || {}).filter(h => X.hallOpen?.(h)).map(h => [h, X.HALL[h].n])];
let tab = 'shelf';
export function shelf(back, t) {
  if (t) tab = t; X.P.sheet('Your books', () => { const n = owned().length, u = owned().filter(id => !isRead(id)).length; return n ? `${n} ${n > 1 ? 'books' : 'book'} on the shelf${u ? `, and you haven’t read ${u} of them yet` : ', and you have read all of them'}` : 'The shelf is still empty'; }, draw => {
    const out = [X.P.tabs([['shelf', 'The shelf'], ['sum', 'What you have learned'], ['rows', 'Sets']], tab, k => { tab = k; draw(); })], again = () => shelf(back), go = id => { close(true); open(id, again); };
    if (tab === 'shelf') { const L = owned().sort((a, b) => isRead(a) - isRead(b) || bk().own[b] - bk().own[a]); if (!L.length) out.push(X.P.empty('There is nothing here yet. You can buy books on the book barrow in front of the library, and sometimes you find one.')); else { const g = el('div', 'bkg'); out.push(g); let i = 0; const more = () => { for (let n = 0; n < 10 && i < L.length; n++, i++) { const id = L[i], q = get(id), c = el('button', 'bkb' + (isRead(id) ? '' : ' new')); c.append(pic(id, '', 160)); if (!isRead(id)) c.append(el('i', '', bk().dmg[id] ? 'In pieces' : 'Not read yet')); c.title = q.n; c.setAttribute('aria-label', q.n); c.onclick = () => go(id); g.append(c); } if (i < L.length && (g.isConnected || i < 11)) requestAnimationFrame(more); }; more(); } }
    if (tab === 'sum') { const T = sum(), any9 = Object.keys(T).length; out.push(el('p', 'note', any9 ? `You have read ${nRead()} books. All of this is added on top of what you wear and what you can do, and there is no limit to it.` : 'You haven’t read anything yet. Every book gives you something for good, the first time that you read it.')); for (const w in WHERE) { const L = Object.keys(T).filter(b => STAT[b].w === w).sort((a, b) => T[b] - T[a]); if (L.length) out.push(X.P.h4(WHERE[w]), X.P.rows(...L.map(b => { const o = OVER.find(q => q[0] === b), now = sk('w:' + b) * 100; return X.P.row(STAT[b].n, `${line([b, T[b]])}.${o && now >= o[1] - .01 ? ` That is as far as it goes. The rest counts as “${STAT[o[2]].n.toLowerCase()}”.` : ''}`, null); }))); } }
    if (tab === 'rows') { out.push(el('p', 'note', 'Some books belong together. You get something more when you have read all of them.')); for (const s in SER) { const I = serIds(s), n = I.filter(isRead).length, seen = I.some(id => has(id) || isRead(id)); if (!seen) continue; out.push(X.P.h4(SER[s].n), el('div', 'bkg', I.map(id => { const y = has(id) || isRead(id); if (!y) return el('span', 'bkb miss', el('b', '', '?')); const c = el('button', 'bkb' + (isRead(id) ? '' : ' new')); c.append(pic(id, '', 160)); if (isLib(id) && !has(id)) c.append(el('i', '', 'In the library')); c.setAttribute('aria-label', get(id).n); c.onclick = () => has(id) || isRead(id) ? go(id) : 0; return c; })), el('p', 'note', serDone(s) ? `Complete. ${serLine(s)}, for good.` : `${n} of ${I.length} read.`)); } if (out.length === 2) out.push(X.P.empty('You don’t have a book yet that belongs to a set.')); }
    if (tab === 'shelf' && sk('bcards')) { const L = PLACES().filter(p => p[2] !== undefined ? p[2] : true).map(([w, n]) => [n, left(w).length]).filter(q => q[1]); out.push(X.P.h4('Not on your shelf yet'), L.length ? X.P.rows(...L.map(([n, c]) => X.P.row(n, null, c))) : el('p', 'note', 'You have every book that there is.')); }
    const acts = [torn().length && X.bench?.() ? btn('Put a book back together', () => { close(true); mendList(again); }, { pri: 1 }) : null, back ? btn('Back', () => { close(true); back(); }) : null].filter(Boolean); if (acts.length) out.push(el('div', 'acts', acts)); return out;
  }, { size: 'wide', back });
}
