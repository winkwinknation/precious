// Gerda's map. Every part of the forest is divided into twelve stretches. The ground, the paths and the trees of a stretch are always the same; what you cut there is missing the next time, and what you plant grows.
// A stretch that has been worked in rests for a few days, so there are only three or four to choose from.
import { RNG, clamp } from './core.js';
import { S } from './state.js';

// What a stretch is like. d: what Gerda has written next to it
export const TRAIT = {
  easy: { n: 'Easy ground', d: 'Level ground, and most of the trees stand straight.' },
  steep: { n: 'Steep', d: 'Steep banks. A trunk that falls downhill comes down hard.' },
  storm: { n: 'Storm damage', d: 'The storm was worst here. Hardly any of the trees stand straight.' },
  old: { n: 'Old trees', d: 'Two very old trees are marked here. Take your time with them.' },
  thick: { n: 'Crowded', d: 'The trees stand close together, so there are more of them marked. They get stuck easily.' },
  glade: { n: 'Open', d: 'Light and open, with fewer trees and a lot of plants.' },
  brook: { n: 'A stream', d: 'A stream runs through it.' },
  wild: { n: 'Animals', d: 'More animals than anywhere else around here. Be careful.' },
  rare: { n: 'Good grain', d: 'People have brought home rare grain from here.' },
};

// [name, what it is like]
export const NAMES = [
  [['Potter\u2019s Corner', 'easy'], ['Candle Wood', 'glade'], ['The Long Ditch', 'brook'], ['Crow Bank', 'steep'], ['The Thicket', 'thick'], ['Fox Hollow', 'storm'], ['Widow\u2019s Acre', 'easy'], ['Cold Spring', 'brook'], ['Lantern Hill', 'steep'], ['The Nursery', 'glade'], ['Baker\u2019s Cut', 'thick'], ['Split Birch', 'rare']],
  [['Keel Row', 'easy'], ['The Captain\u2019s Oaks', 'old'], ['Boar Wallow', 'wild'], ['Cherry Side', 'glade'], ['Mast Bank', 'steep'], ['The Broken Rows', 'storm'], ['Saw Brook', 'brook'], ['The Close Rows', 'thick'], ['Two Barrows', 'old'], ['Acorn Field', 'glade'], ['Miller\u2019s Water', 'brook'], ['Ripple Ash', 'rare']],
  [['The Dry Side', 'easy'], ['Eel Reach', 'thick'], ['Toad Lane', 'wild'], ['Basket End', 'glade'], ['The Leaning Alders', 'storm'], ['Old Pollards', 'old'], ['Heron Bank', 'glade'], ['The Narrows', 'thick'], ['Black Pool', 'wild'], ['Rope Walk', 'easy'], ['The Drowned Row', 'storm'], ['Silver Alder', 'rare']],
  [['Ash Lane', 'easy'], ['The Scar', 'steep'], ['Cinder Bank', 'wild'], ['Red Saplings', 'thick'], ['Heather Top', 'glade'], ['The Chimney Trees', 'storm'], ['Lightning Oak', 'old'], ['The Long Slide', 'steep'], ['Ember Row', 'rare'], ['Smoke Hollow', 'brook'], ['Bare Shoulder', 'storm'], ['The Warm Ground', 'wild']],
  [['Lamp Post Walk', 'easy'], ['The Deep Yews', 'old'], ['Wolf Run', 'wild'], ['Holly Gate', 'thick'], ['The Fallen Nave', 'storm'], ['Walnut Shade', 'rare'], ['Night Water', 'brook'], ['The Steps', 'steep'], ['Owl Court', 'glade'], ['The Third Man\u2019s Way', 'wild'], ['Thorn Alley', 'thick'], ['Grandfather\u2019s Row', 'old']],
  [['The Quiet Mile', 'easy'], ['Crown Hill', 'steep'], ['Moon Glade', 'glade'], ['The First Trees', 'old'], ['Stag\u2019s Rest', 'wild'], ['Pale Water', 'brook'], ['The White Rows', 'thick'], ['Hundred Year Bank', 'steep'], ['Star Grain', 'rare'], ['The Tilted Court', 'storm'], ['King\u2019s Table', 'old'], ['Wilm\u2019s Mile', 'glade']],
  [['The Last Fence', 'easy'], ['Gull Bank', 'thick'], ['The Bowed Row', 'storm'], ['Lamp Head', 'easy'], ['Rope Ledge', 'steep'], ['Salt Heath', 'glade'], ['The Old Watch', 'old'], ['Ram\u2019s Neck', 'wild'], ['Knee Timber', 'rare'], ['The Broken Keel', 'storm'], ['Widow\u2019s Lookout', 'glade'], ['The Three Bends', 'thick']],
  [['The First Ladder', 'easy'], ['Hanno\u2019s Deck', 'easy'], ['The Long Bridge', 'glade'], ['Cone Yard', 'glade'], ['The Seven Sisters', 'old'], ['Cat\u2019s Landing', 'wild'], ['Creaking Row', 'storm'], ['Rope Yard', 'thick'], ['The Steep Stairs', 'steep'], ['Under the Nets', 'brook'], ['Bear Scratch', 'rare'], ['The Lost Glove', 'thick']],
  [['Warm Step', 'easy'], ['Kettle Row', 'easy'], ['The Green Room', 'thick'], ['Boot Bog', 'brook'], ['Newt Water', 'wild'], ['The Overgrown Path', 'thick'], ['Purple Bank', 'rare'], ['The Steaming Stairs', 'steep'], ['Umbrella Glade', 'glade'], ['The Knotted Row', 'storm'], ['Old Iron', 'old'], ['Feather Hollow', 'glade']],
  [['The Lower Run', 'easy'], ['Bell Bank', 'easy'], ['The Quiet Rows', 'thick'], ['Howling Shoulder', 'wild'], ['Split Ice', 'storm'], ['Lantern Lake', 'glade'], ['The Hundred Steps', 'steep'], ['Grey Paws', 'wild'], ['Curtain Hill', 'rare'], ['The White Row', 'thick'], ['Grandmother Spruce', 'old'], ['Broken Runner', 'storm']],
  [['Striped Hill', 'easy'], ['The Drum Yard', 'easy'], ['Table Rock', 'glade'], ['The Dry Ford', 'glade'], ['Wind Gate', 'storm'], ['The Lizard Rows', 'wild'], ['Hat Stones', 'steep'], ['The Close Pillars', 'thick'], ['Sunset Bank', 'rare'], ['The Oldest Oaks', 'old'], ['Sleeping Stones', 'wild'], ['The Red Stairs', 'steep']],
  [['The First Row', 'easy'], ['Hat Rack', 'glade'], ['The Quiet Acre', 'easy'], ['Nobody\u2019s Camp', 'glade'], ['The Grey Stairs', 'steep'], ['Father\u2019s Last Row', 'old'], ['The Waiting Rows', 'thick'], ['Left Boot', 'wild'], ['The Long Look', 'easy'], ['The Drawn Border', 'rare'], ['Where the Dog Sat', 'glade'], ['The Middle', 'easy']],
];
export const MID = 11; // the last stretch of the last part is not one of those that Gerda offers. You get there another way (stillwood.js)
const many = reg => reg === MID ? COUNT - 1 : COUNT;
export const COUNT = 12, REST = 3, NORMAL = 70, POOR = 30; // days that a stretch rests, how well an untouched one is doing, and below what nobody is sent there

// ---------- what is remembered ----------
// S.fo.cuts[part * 100 + number] = { h: how well it is doing (0 to 100), hd: on which day that was, v: visits, d: day of the last one, x: { tree: day * 2 + planted } }
const key = (reg, i) => reg * 100 + i, all = () => S.fo.cuts ||= {}, peek = (reg, i) => S.fo?.cuts?.[key(reg, i)], open = (reg, i) => all()[key(reg, i)] ||= { h: NORMAL, hd: S.day, v: 0, d: -99, x: {} };
export const health = (reg, i) => { const c = peek(reg, i); if (!c) return NORMAL; return c.h >= NORMAL ? c.h : Math.min(NORMAL, c.h + Math.max(0, S.day - c.hd)); }; // left alone it recovers, one point a day
export const change = (reg, i, by) => { const c = open(reg, i); c.h = clamp(health(reg, i) + by, 0, 100); c.hd = S.day; return c.h; };
// Somebody who works for you has planted: it does most good where you have taken most
export const heal = (reg, by) => { const L = [...Array(many(reg)).keys()].filter(i => peek(reg, i)?.v).sort((a, b) => health(reg, a) - health(reg, b)); if (L.length) change(reg, L[0], by); };
export const words = h => h >= 86 ? 'Doing very well' : h >= 62 ? 'Healthy' : h >= 42 ? 'A bit thin' : 'Worn out';
export const visits = (reg, i) => peek(reg, i)?.v || 0, seedOf = (reg, i) => 101 + reg * 1000 + i * 37, nameOf = (reg, i) => NAMES[reg]?.[i]?.[0] || '', traitOf = (reg, i) => NAMES[reg]?.[i]?.[1] || 'easy';
export function visit(reg, i) { const c = open(reg, i); c.h = health(reg, i); c.hd = S.day; c.v++; c.d = S.day; return c.v; }

// Which ones Gerda offers today. The order only depends on the day, so looking twice changes nothing
export const places = { left: () => [] }; // woodland.js: the stretches of a part that have an old place on them which you haven't seen yet
export function offers(reg, n = 3) {
  const r = RNG(S.day * 97 + reg * 13 + 5), L = [...Array(many(reg)).keys()].map(i => [i, r()]).sort((a, b) => a[1] - b[1]).map(q => q[0]), last = i => peek(reg, i)?.d ?? -99, fit = i => S.day - last(i) >= REST && health(reg, i) >= POOR;
  const out = L.filter(fit).slice(0, n); if (out.length < 2) for (const i of L.filter(i => !out.includes(i)).sort((a, b) => last(a) - last(b))) { if (out.length >= 2) break; out.push(i); }
  if (S.day % 2 && out.length > 1) { const L = places.left(reg).filter(fit); if (L.length && !L.some(i => out.includes(i))) out[out.length - 1] = L[S.day % 4 > 1 ? 0 : L.length - 1]; } // every other day there is one of them on the list
  if (reg === MID && S.fo?.mid) out.push(MID); return out; // Wilm has drawn the way to the middle
}

// ---------- trees that are gone, and what grows in their place ----------
export const felled = (reg, i, id) => { open(reg, i).x[id] = S.day * 2; };
export const back = (reg, i, id) => { delete open(reg, i).x[id]; };
export const planted = (reg, i, id) => { const c = open(reg, i); c.x[id] = S.day * 2 + 1; };
// How big the tree is that has grown there since: 0 nothing yet, 1 as big as before. A planted one starts at once and is faster
export const size = (days, own) => own ? clamp(.12 + days / 28 * .88) : days < 10 ? 0 : clamp(.12 + (days - 10) / 40 * .88);
export function gone(reg, i) {
  const c = peek(reg, i), out = {}; if (!c) return out;
  for (const id in c.x) { const v = c.x[id], own = v % 2, days = Math.max(0, S.day - (v - own) / 2), s = size(days, own); if (s >= 1) delete c.x[id]; else out[id] = { days, own, s }; }
  return out;
}
