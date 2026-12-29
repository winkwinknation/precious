// What the player gets out of the areas behind the Fern Valley: the things in the ice, the ride down the run, and later the stone trees.
// woodland.js hands over what it needs (D), so that this file doesn't have to know it.
import { S, earn, changed } from './state.js';
import { PLANT, addSeed } from './herbs.js';
import { fmt, toast } from './ui.js';
import { sfx } from './audio.js';
import { gain, sk } from './skills.js';
import * as P from './panels.js'; import { FOS, FK } from './fossils.js';

const f = () => S.fo ||= {}, day = 9; // how long it takes until something else can be seen in the lake
// D: { cut, load, loadN, settle, box, pickUp, giveGem, stone, coin, save, clock, lose }
export function acts(F, reg, D) {
  const w = () => f().win ||= {}, key = String(D.cut ?? 0), ice = () => { const I = w().ice ||= {}, q = I[key]; return q && S.day - q.d < day ? q : null; };
  return {
    loads: () => Object.entries(D.load()).filter(q => q[1].n > 0).map(([k, q]) => [k, q.n]), loadN: D.loadN,
    iced: i => !!ice()?.m.includes(i),
    onIce(k, i) {
      const I = w().ice ||= {}; (ice() || (I[key] = { d: S.day, m: [] })).m.push(i); w().n = (w().n || 0) + 1; gain(26); D.save();
      if (k === 'box') return D.box(F(), reg, 1.7, 'The lid was frozen shut, and everything inside is as good as new.');
      const c = q => { const n = Math.round(D.coin * q * (.7 + Math.random() * .6)); earn(n); sfx('coins', 4); return `${fmt(n)} crowns`; };
      if (k === 'fish') { D.pickUp('icefish', 1 + (Math.random() < .4 ? 1 : 0)); return toast('A big silver fish. It doesn\u2019t look a day old. Somebody in the city will pay well for that.', 'good', 5200); }
      if (k === 'fiddle') { const n = w().fid = (w().fid || 0) + 1; if (n === 1 && D.pattern?.('wdfiddle')) return P.note('A fiddle in the ice', ['You carry it over to the bank and wait until the ice lets go of it. The strings are gone, and the neck is as crooked as a dog\u2019s leg. But nothing is broken.', 'On the inside, where nobody was ever meant to look, somebody has drawn every measurement in pencil. You could build one like it now, in the joinery.'], () => D.save()); return toast(`A fiddle with a broken neck. The lute maker in the city will give you ${c(.42)} for it, just for the scroll.`, 'good', 5600); }
      if (k === 'saw') return toast(`A crosscut saw with a good blade. You can sell that for ${c(.36)}. Somebody has scratched a P and an L into the handle.`, 'good', 5600);
      if (k === 'lantern') return toast(`A copper lantern. The wick is dry, and it still burns. That\u2019s worth ${c(.32)}.`, 'good', 5200);
      if (k === 'boot') { if (Math.random() < .4) { D.giveGem(D.stone(1.1)); return toast('A left boot. There is something hard in the toe.', 'good', 5200); } return toast(`A left boot. Somebody kept their savings in it: ${c(.34)}.`, 'good', 5200); }
      if (k === 'bottle') { const L = Object.values(PLANT).filter(p => p.t === 3), p = L[Math.floor(Math.random() * L.length)]; addSeed(p.id); return toast(`A bottle with a cork in it, and there\u2019s a twist of paper inside, with seeds: ${p.n.toLowerCase()}.`, 'good', 6000); }
    },
    onLift: () => D.clock(.2),
    onBump(n) { const k = D.lose(1); if (k) toast(`One log of ${k} has rolled off into the snow.`, 'bad', 2600); else if (n === 1) toast('That hurt. Good that there was nothing on it.', '', 2600); },
    onBell: n => { gain(3); if (n === 5) toast('All five bells!', 'good', 3000); },
    onRun(q) {
      const W = w(), n = D.loadN(), first = !W.runs, best = !W.best || q.t < W.best; W.runs = (W.runs || 0) + 1; if (best) W.best = Math.round(q.t * 10) / 10; gain((n ? 14 : 5) + 2 * q.bells); const T = [`${q.t.toFixed(1)} seconds${first ? '' : best ? ', your best time' : `. Your best is ${W.best}`}.`]; if (n) { D.settle(); T.push(`${n} ${n > 1 ? 'logs are' : 'log is'} on the way to the yard, and the sledge is empty again.`); }
      if (q.bells >= 5 && W.bd !== S.day) { W.bd = S.day; const c = Math.round(D.coin * .55 * (1 + .1 * sk('runner'))); earn(c); sfx('coins', 5); T.push(`You can hear all five bells down in the lodge. Gerda had a bet with Folke Aas about it, and half of it is yours: ${fmt(c)} crowns.`); } toast(T.join(' '), 'good', 7000); if (first) setTimeout(() => toast('The pony can pull you up again. She waits next to the crane.', '', 6000), 2500); changed('own'); D.save();
    },
    onAurora() { if (!S.seen.auro) { S.seen.auro = 1; gain(40); toast('The whole sky is green. It moves like a curtain in front of an open window, and it doesn\u2019t make a sound.', '', 8000); } },
    best: f().win?.best,
    // ---------- the Stone Wood ----------
    pickLv: S.up.pick || 0, pickPow: 1 + .07 * Math.max(0, (S.up.pick || 0) - 4), room: D.room, opalMore: (D.rel?.('geode') ? .15 : 0),
    onCrust: (t, left) => { gain(left ? 5 : 12); },
    onDrums(t, whole, lost) { const q = w().st ||= {}; q.n = (q.n || 0) + whole; q.lost = (q.lost || 0) + lost; if (!lost) { q.run = (q.run || 0) + 1; if (q.run > (q.best || 0)) q.best = q.run; } else q.run = 0; D.save(); },
    onDrumLoad: (t, n, q, kind, first) => D.felled(t, n, q, kind, !first),
    onSplit(d, opal) { if (opal) { gain(18); D.giveGem(D.stone(1.15, 'opalwood')); } else { gain(4); toast('It\u2019s beautiful all the way through, but there\u2019s nothing in it, and nobody can make a board out of that now.', '', 4600); } D.save(); },
    onOld() { gain(3); const x = Math.random(); if (x < .08 * (D.rel?.('geode') ? 1.5 : 1)) return D.giveGem(D.stone(.8, 'opalwood')); if (x < .34) { const n = Math.round(D.coin * .025 * (.7 + Math.random() * .8)); earn(n); sfx('coin'); toast(`A clear piece of agate, as big as an egg. That\u2019s worth ${fmt(n)} crowns.`, 'good', 3000); } },
    slabbed: i => { const q = (w().sl ||= {})[key]; return !!q && S.day - q.d < day && q.m.includes(i); },
    slabKind(i) { const h = f().fos ||= {}, r = (() => { let q = (Math.imul(S.day + 3, 374761393) + Math.imul(i + 11, 668265263) + Math.imul(String(key).length * 31 + (parseInt(key) || 0), 1274126177)) | 0; q = Math.imul(q ^ (q >>> 13), 1274126177); return ((q ^ (q >>> 16)) >>> 0) / 4294967296; })(), L = FK.map(k => [k, (h[k] ? 1 : 2.4) / FOS[k].v]); let x = r * L.reduce((a, q) => a + q[1], 0); for (const [k, v] of L) if ((x -= v) <= 0) return k; return FK[0]; },
    onSlab(i, k, clean) {
      const I = w().sl ||= {}; let q = I[key]; if (!q || S.day - q.d >= day) q = I[key] = { d: S.day, m: [] }; q.m.push(i); const h = (f().fos ||= {})[k] ||= { n: 0, c: 0 }, first = !h.n && !h.c && !S.tw?.mus?.fos?.[k]; clean ? h.c++ : h.n++; gain(clean ? 40 : 24); if (first && !f().fosn) { f().fosn = 1; setTimeout(() => toast('Miss Orme collects these for the museum. Show them to her the next time you\u2019re there.', '', 7000), 2600); } toast(`${FOS[k].n}${clean ? ', and not even a corner is missing' : '. A piece has come off at the edge'}.`, 'good', 3600); D.save();
    },
    onBones() { const n = w().bone; w().bone = 1; if (!n) gain(60); P.note('The animal in the wall', ['It\u2019s longer than your workshop. There\u2019s a neck like a snake\u2019s, a body like a boat, and four paddles with more fingers in them than any hand has. Every single bone is where it belongs.', n ? 'Somebody has brushed the sand off the last few ribs since you were here.' : 'Somebody has laid a measuring tape along the neck and left it there. On a piece of paper under a stone it says: \u201cSeven metres, and that\u2019s only the neck! Not a dragon. P. O.\u201d'], () => D.save()); },
  };
}