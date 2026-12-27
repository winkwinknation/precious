// What a spell is, what it costs, how it is found, and where mana comes from. Rules only, no pictures. Casting: cast.js. The round house and the notebook: magic.js.
// S.mg: { key: day you were given the key, fix: { well, roof, win, hearth, lab }, home, sp: { id: 1 }, q: { id: how good the sign is }, eq, mana, max, well, wellMax, res: { id: { flame, light, sand, sign, cast } }, drops }
import { S, changed, GEMS } from './state.js';

export const EL = { ember: { n: 'Ember', c: [1, .42, .10] }, dawn: { n: 'Dawn', c: [1, .90, .62] } };
export const SP = {
  kindle: { n: 'Kindle', el: 'ember', cost: 3, cd: .5, b: 'Lights lamps, candles and fires from a distance. Look at one of them and cast it.', w: 'In the mine and in the round house. It also lights your own lamp again when something has put it out, and gets the furnace hot at once.' },
  glimmer: { n: 'Glimmer', el: 'dawn', cost: 8, cd: .6, b: 'A small light that floats beside you for four minutes. Cast it again, and it flies ahead to where you are looking.', w: 'In the mine, in the halls below it and in the forest.' },
  bolt: { n: 'Ember bolt', el: 'ember', cost: 9, cd: .75, b: 'A ball of embers that flies to where you are looking. Whatever it hits goes on burning for a few seconds.', w: 'In a fight. It is as strong as a good blow with your weapon, and it reaches much further. If it brings something down, you get five mana back.' },
};
export const mg = () => S.mg, begun = () => !!S.mg?.key, knows = k => !!S.mg?.sp?.[k], list = () => Object.keys(SP).filter(knows), power = k => .8 + .35 * (S.mg?.q?.[k] ?? .7);
export function begin() { S.mg ||= { key: S.day, fix: {}, sp: { kindle: 1 }, q: { kindle: .8 }, eq: 'kindle', mana: 60, max: 60, well: 0, wellMax: 500, res: {} }; changed('own'); return S.mg; }
export const spend = n => { const m = S.mg; if (!m || m.mana < n) return false; m.mana = Math.max(0, m.mana - n); return true; };
export const gainMana = n => { const m = S.mg; if (m) m.mana = Math.min(m.max, m.mana + n); };
// ---------- the well ----------
// What a stone turns into: heavy, clear and rare ones give more, but small ones are worth it too. That is what they are for.
export const stoneMana = s => Math.max(1, Math.round(s.ct * (1.2 + .55 * Math.pow(GEMS[s.gem]?.price || 5, .38)) * (.6 + .4 * (s.clarity ?? .7)) * (s.cut ? .7 + .5 * (s.quality ?? .6) : 1)));
export const wellRoom = () => Math.max(0, Math.round(S.mg.wellMax - S.mg.well)), pour = n => { S.mg.well = Math.min(S.mg.wellMax, S.mg.well + n); };
export function drink() { const m = S.mg, n = Math.min(m.max - m.mana, m.well); m.mana += n; m.well -= n; changed('own'); return n; }

// ---------- the questions, and how they are answered ----------
// ex: the experiments. Each one costs mana from the well. sign: the line that you draw, from -1 to 1. page: what the notebook says about it
export const QU = {
  glimmer: {
    q: 'Can there be light without a flame?', el: 'dawn', ex: ['light', 'sand'], cost: { light: 25, sand: 20, sign: 15 },
    page: ['“The candles are finished, and the chandler is closed until Thursday, so I’m sitting in the dark again. I can light anything that has a wick. But what do I do if I only want the light, and not the fire?”', '“I took the light of a lamp apart on the table with the mirrors. There are three colours in it. When all three of them met again in the crystal, it went on shining for a moment, although I had already put out the lamp!”', '“It’s only a moment, though. It needs something to hold on to. I’ll ask the sand tomorrow.”'],
    got: { light: 'Element: Dawn. The three colours have to come together again in one place.', sand: 'Figure: a net. It holds the light together.' },
    fig: [4, 0, 1], sign: [[-.92, -.12], [-.62, .42], [-.08, .78], [.50, .60], [.72, .06], [.42, -.46], [-.12, -.56], [-.44, -.20], [-.30, .22], [.08, .30], [.28, .02], [.04, -.16]],
    first: ['It leaves your hand like a soap bubble, and stays in the air next to your shoulder. It gives as much light as a good lantern, and it isn’t even warm.', 'Then it goes for a walk. It looks into the fireplace, flies once round the well, and comes back to you. You didn’t tell it to do that.'],
  },
  bolt: {
    q: 'Which way does the flame take?', el: 'ember', ex: ['flame', 'sand'], cost: { flame: 25, sand: 20, sign: 15 },
    page: ['“When I look at a candle, it lights up. So the flame gets from me to the candle, but I’ve never seen it on the way. It must be somewhere in between!”', '“I’ve been at the burner all day. When the flame on the spoon has exactly the same colour as the one that jumps, the one that jumps gets slower. I could really see it. It’s as big as a cherry.”', '“I’ve also burned a hole in the curtain. From now on I’ll point it at the fireplace.”'],
    got: { flame: 'Element: Ember. A lot of red salt, some yellow, and only a pinch of white.', sand: 'Figure: a star with eight points. It gives the flame a direction.' },
    salts: ['red', 'yellow', 'blue', 'white'], goal: [5, 3, 0, 1], fig: [1, 5, -1], sign: [[-.86, -.72], [-.52, -.20], [-.66, .30], [-.26, .80], [.02, .30], [-.10, -.18], [.18, -.52], [.50, -.20], [.34, .24], [.58, .52], [.94, .78]],
    first: ['For a moment you hold something in your hand that looks like a glowing cherry. Then it’s on its way, with a sound like a match, and it goes into the fireplace.', 'The flames shoot up into the chimney with a roar, and all the jars on the shelves rattle. There’s a brown spot on your sleeve now. You’d better hold your arm out straight the next time.'],
  },
};
export const AP = { flame: 'Flame bench', light: 'Light table', sand: 'Sand plate', sign: 'Writing the sign' };
export const res = k => S.mg.res[k] ||= {}, open = () => Object.keys(QU).filter(k => !knows(k)), answered = k => QU[k].ex.every(e => res(k)[e]), written = k => !!res(k).sign;
export const strength = k => { const r = res(k), L = QU[k].ex.map(e => r[e] || .6); return Math.min(1, .7 * (r.sign || .6) + .3 * L.reduce((a, b) => a + b, 0) / L.length); };
export function learn(k) { const m = S.mg; m.sp[k] = 1; m.q[k] = Math.round(strength(k) * 100) / 100; m.eq = k; changed('own'); }
