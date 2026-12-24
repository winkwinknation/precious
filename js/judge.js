// How a finished piece is judged. The same eight attributes are used by the bench, buyers, commissions and the auction.
import { clamp } from './core.js';
import { alloy } from './metal.js';
import { DESIGNS } from './designs.js';

export const ATTR = { metal: 'Metal', form: 'Form', joints: 'Joints', finish: 'Finish', ornament: 'Ornament', setting: 'Setting', stones: 'Stones', harmony: 'Harmony' };
export const ATTR_WHY = { metal: 'How sound and pure the ingot was', form: 'Forging, and bending or sawing', joints: 'Soldering', finish: 'Filing and polishing', ornament: 'Engraving, and any crushed stone in it', setting: 'How true the stones sit', stones: 'Cut and clarity of the gems', harmony: 'Whether metal, stones and pattern suit each other' };
export const SKIP = { file: .84, engrave: .88, polish: .74, melee: .92 }; // what skipping a step does to the price
export const SKIP_NAME = { file: 'filing', engrave: 'engraving', polish: 'polishing', melee: 'the small stones' };
const PAIR = {
  yellow: ['ruby', 'emerald', 'garnet', 'citrine', 'peridot', 'alexandrite', 'smoky', 'spinel', 'tidestone', 'caldmerite', 'cinderheart', 'dawnstone'], rose: ['tourmaline', 'amethyst', 'garnet', 'ruby', 'diamond', 'rosequartz', 'moonstone', 'padparadscha', 'reddiamond', 'dawnstone'],
  white: ['diamond', 'sapphire', 'aquamarine', 'ruby', 'alexandrite', 'emerald', 'tanzanite', 'blackopal', 'paraiba', 'reddiamond', 'bluediamond'], silver: ['amethyst', 'topaz', 'aquamarine', 'sapphire', 'peridot', 'rosequartz', 'moonstone', 'smoky', 'ametrine', 'tanzanite'], copper: ['citrine', 'garnet', 'topaz', 'smoky', 'ametrine', 'spinel'],
  moon: ['moonstone', 'aquamarine', 'sapphire', 'amethyst', 'tanzanite', 'blackopal', 'tidestone', 'paraiba', 'aurorite', 'diamond', 'bluediamond'], ember: ['ruby', 'garnet', 'citrine', 'spinel', 'padparadscha', 'caldmerite', 'reddiamond', 'cinderheart', 'dawnstone', 'emerald'], night: ['diamond', 'moonstone', 'alexandrite', 'paraiba', 'aurorite', 'reddiamond', 'bluediamond', 'cinderheart', 'nightglass', 'dawnstone'],
};
export const family = comp => { const n = alloy(comp).name; return /Night|Dusk|Black|Dark/.test(n) ? 'night' : /Ember|Sunset/.test(n) ? 'ember' : /[Mm]oon|Winter/.test(n) ? 'moon' : /Rose/.test(n) ? 'rose' : /latinum|White/.test(n) ? 'white' : /gold/i.test(n) ? 'yellow' : /ilver/.test(n) ? 'silver' : 'copper'; };
const SUIT = { 1: ['solitaire', 'halo', 'trilogy', 'drops', 'teardrop'], 2: ['drops', 'teardrop', 'tiara', 'bangle', 'crown', 'brooch'], 3: ['band', 'teardrop', 'bangle'], 4: ['band', 'signet', 'bangle', 'crown'], 5: ['tiara', 'sunburst', 'crown', 'signet'], 6: ['signet', 'bangle', 'brooch'] };
export function judge(it) {
  const s = it.sc || {}, sk = it.skip || [], al = alloy(it.comp), g = it.gems || [], out = {}; const av = (...a) => { const b = a.filter(v => v !== undefined && v !== null); return b.length ? b.reduce((x, y) => x + y, 0) / b.length : .6; };
  out.metal = clamp(av(s.ingot ?? it.q ?? .6) * .75 + .25 * clamp(al.grade / 2.6)); out.form = av(s.forge, s.shape, s.shape); out.joints = av(s.solder);
  out.finish = clamp((sk.includes('file') ? .12 : s.file ?? .7) * .4 + (sk.includes('polish') ? .1 : s.polish ?? .7) * .6); if (!DESIGNS[it.design]?.plain) out.ornament = sk.includes('engrave') || !it.pat ? .2 : .4 + .6 * (s.engrave ?? .7); if (it.inl && out.ornament !== undefined) out.ornament = clamp(out.ornament + (it.pat ? .1 : .22) * (s.inlay ?? .8)); // crushed stone pressed into the lines, or dusted over plain metal
  if (g.length) { out.setting = clamp(s.set ?? .7) * (sk.includes('melee') ? .8 : 1); out.stones = av(...g.map(x => Math.max(.05, .7 * (x.quality ?? .6) + .3 * x.clarity - .07 * (x.cr || 0)))); }
  let h = .4; if (g.length) { const P = PAIR[family(it.comp)] || []; h += .3 * g.filter(x => P.includes(x.gem)).length / g.length; const k = new Set(g.map(x => x.gem)).size; h += g.length > 1 ? (k === 1 ? .12 : k === g.length ? .06 : .03) : .08; } else h += .22; if (it.pat && (SUIT[it.pat]?.includes(it.design) || DESIGNS[it.design]?.suit?.includes(it.pat))) h += .14; else if (DESIGNS[it.design]?.plain) h += .1; else if (!it.pat && !g.length) h -= .1; if (it.inl) h += ((PAIR[family(it.comp)] || []).includes(it.inl) ? .05 : 0) + (g.some(x => x.gem === it.inl) ? .05 : 0); h += .12 * out.finish; out.harmony = clamp(h);
  const W = { metal: 1, form: 1.4, joints: 1, finish: 1.8, ornament: .9, setting: 1.1, stones: 1.6, harmony: 1.2 }; let t = 0, w = 0; for (const k in out) { t += out[k] * W[k]; w += W[k]; } out.q = clamp(t / w * (1 - .075 * sk.filter(k => k !== 'melee').length)); return out;
}
export const skipCost = it => (it.skip || []).reduce((a, k) => a * (SKIP[k] || 1), 1);
export const bestWorst = j => { const e = Object.entries(j).filter(x => x[0] !== 'q').sort((a, b) => b[1] - a[1]); return [e[0][0], e[e.length - 1][0], e[e.length - 1][1]]; };
export const PRAISE = { metal: ['Good clean metal, this.', 'The metal has a flaw in it. I can hear it.'], form: ['The shape is right. You can feel it is right.', 'It is not quite round, is it.'], joints: ['I cannot find the join. I looked.', 'I can see where it was soldered.'], finish: ['Look at that shine.', 'It wants another hour of polishing.'], ornament: ['Somebody took their time over that engraving.', 'It is a little plain.'], setting: ['The stone sits like it grew there.', 'That stone will fall out by spring.'], stones: ['Now that is a stone.', 'The stone is cloudy, or the cutter was.'], harmony: ['It all belongs together.', 'The colours are quarrelling.'] };

