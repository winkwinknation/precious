// The Drowned Lantern: supper, rumours, an old miner's stories, and a game of shove-crown.
import { THREE, V3, RNG, PI, clamp, lerp } from './core.js';
import { S, pay, earn, changed, lvOf, canGo } from './state.js';
import { el, btn, crowns, toast, close, panel } from './ui.js';
import { sfx } from './audio.js';
import { STAT, say as sayStat, soft } from './wear.js';
import { gain, XP } from './skills.js';
import { say, bye, chain, topic } from './story.js';
import { TALK2, FOLK, warm, nm } from './folk.js';
import { fashText, birthday, dom } from './events.js';
import { shipIn } from './ship.js';
import { LEVELS } from './mine.js';
import { sheet, row, rows } from './panels.js';
import { mat } from './tex.js';
import { tw } from './tw.js';

let G = null; export const bind = g => { G = g; };
const T = () => tw().inn, rk = L => L[Math.min(L.length - 1, S.rank || 0)];

// ---------- supper ----------
export const DISH = {
  stew: { n: 'Fish stew with saffron', b: 'trip', v: 1.8, d: 'It arrives with the head on. Eat round the head.' }, pie: { n: 'Harbour pie', b: 'bag', v: 1.7, d: 'The crust would hold up a roof. People have tried it.' }, eel: { n: 'Smoked eel and mustard', b: 'keen', v: 1.7, d: 'Good for the hands, Roz says. She does not say why.' },
  onion: { n: 'Onion soup, the famous one', b: 'steady', v: 1.8, d: 'The same pot since the Hunger Winter. Nobody is quite sure when it was last empty.' }, lamb: { n: 'Lamb and rosemary', b: 'charm', v: 1.8, d: 'You will smell expensive until tomorrow night.' }, oyster: { n: 'A dozen oysters', b: 'luck', v: 1.9, d: 'One in a thousand has a pearl in it. You will bite down on every one of them and wonder.' },
  beans: { n: 'Beans and bacon', b: 'dig', v: 1.6, d: 'What the night shift has. All of the night shift, every night.' }, pudding: { n: 'Burnt honey pudding', b: 'price', v: 1.5, d: 'You will be in a good mood, and good moods sell.' }, crab: { n: 'Dressed crab', b: 'wheel', v: 1.7, d: 'You have to look very closely to eat it. It gets you into the habit.' },
};
const menu = () => { const K = Object.keys(DISH), r = RNG(S.day * 77 + 5), L = []; while (L.length < 3) { const k = K[Math.floor(r() * K.length)]; if (!L.includes(k)) L.push(k); } return L; };
export const meal = () => S.meal && S.day <= S.meal.d ? S.meal : null;
const plateV = k => DISH[k].v * (lvOf('roz') > 1 ? 1.25 : 1), price = () => Math.round(rk([8, 14, 30, 70, 160, 400]) * (lvOf('roz') > 0 ? .5 : 1));
export function supper() {
  sheet('What is on tonight', 'One supper a day. It lasts until you go to bed tomorrow.', () => {
    const m = meal(), ate = T().ate === S.day; return [m ? el('p', 'note', `You have had: ${DISH[m.k].n.toLowerCase()}. ${sayStat(m.b, soft(m.b, m.v))}${S.day < m.d ? ', until tomorrow night' : ', until tonight'}.`) : null, rows(...menu().map(k => { const q = DISH[k]; return row(q.n, `${q.d} ${sayStat(q.b, soft(q.b, plateV(k)))}.`, price(), btn('Eat it', () => { if (!pay(price())) return toast('You have not got the money for it.', 'bad'); S.meal = { k, b: q.b, v: plateV(k), d: S.day + 1 }; T().ate = S.day; warm('roz', 2); changed('wear'); close(true); sfx('coins', 3); G.clock(.6); if (k === 'oyster' && Math.random() < .04) { S.rg ||= {}; S.rg.pearl = (S.rg.pearl || 0) + 1; toast('You bit on something hard. There is a pearl in it.', 'good', 8000); } toast(`${q.n}. ${sayStat(q.b, soft(q.b, S.meal.v))}, until tomorrow night.`, 'good', 7000); }, { pri: 1, off: ate || S.money < price(), note: ate ? 'You are full' : '' })); }))];
  }, { size: 'mid' });
}
export const gives = () => { const L = [], m = meal(); if (m) L.push([m.b, m.v]); if (T().tale >= 5) L.push(['luck', .8]); else if (T().tale) L.push(['luck', .3]); return L; };

// ---------- a round for the house, and what comes back across the bar ----------
const PERIL = i => LEVELS[i]?.name || 'the mine';
function rumours() { // all of them are true
  const r = RNG(S.day * 131 + 9), L = [], O = [...LEVELS.keys()].filter(canGo), lv = O[Math.floor(r() * O.length)], d = S.hour < 18 ? S.day : S.day + 1, mine = { w: 3, t: `The night shift broke through into something on ${PERIL(lv)}, and they walled it up again and said nothing to Bram. There will be one more sealed room down there ${d === S.day ? 'today' : 'tomorrow'} than anybody has on the plan.`, do: () => { T().rum = { d, l: lv }; } };
  L.push(mine, { w: 2, t: `Florian had two glasses and told me everything. ${fashText(true)}` }); if (shipIn() < 1) { let k = S.day + 1; while (k < S.day + 12 && !shipIn(k)) k++; if (shipIn(k)) L.push({ w: 1, t: `The pilots have had a pigeon. The Magpie ties up in ${k - S.day === 1 ? 'the morning' : `${k - S.day} days`}. I would have your purse ready.` }); }
  const B = Object.keys(FOLK).filter(k => S.folk[k]?.met).map(k => { for (let i = 1; i < 6; i++) if (birthday(k, S.day + i)) return [k, i]; }).filter(Boolean); if (B.length) { const [k, i] = B[0], w = FOLK[k].love[0]; L.push({ w: 2, t: `It is ${nm(k)}\u2019s birthday in ${i === 1 ? 'the morning' : `${i} days`}. You did not get this from me, but I know what they like best of all, and I have written it down for you.`, do: () => { const f = S.folk[k]; f.know = [...new Set([...(f.know || []), w])]; } }); }
  if (lvOf('roz') > 2) return [mine]; return L;
}
const roundCost = () => rk([6, 12, 30, 80, 200, 500]);
function drinks() {
  const c = roundCost(); if (!pay(c)) return toast('You have not got the money for it.', 'bad'); T().rd = S.day; sfx('coins', 4); S.rep.commons += .5; for (const k of ['roz', 'bram', 'soraya', 'marrow']) if (S.folk[k]?.met) warm(k, k === 'roz' ? 3 : 1); const L = rumours(), r = RNG(S.day * 17 + 3)(), W = L.reduce((a, q) => a + q.w, 0); let x = r * W, q = L[0]; for (const e of L) if ((x -= e.w) < 0) { q = e; break; } q.do?.(); changed('stock');
  chain('roz', ['One for the house! Drink up, you horrible people, it is on the goldsmith!', q.t]);
}
export const rumAt = l => { const q = S.tw?.inn?.rum; return q && q.d === S.day && q.l === l ? 1 : 0; };

// ---------- Isaac Thorne ----------
const TALE = [
  ['Sit down, then. You are letting the draught in.', 'Forty-one years I had, down there. I was a boy with a bucket when the Adit was the bottom of the world. There was a line of white paint on the floor, and they told us: that is where the mountain stops.', 'Of course it does not stop. Nothing stops because you paint it.', 'Look for the marks at knee height, not at eye height. The old gangs worked on their knees. That is one for nothing. The next one costs you.'],
  ['You came back. They do not, mostly.', 'Below the bottom, there is another shaft. You will not find it on the plan. We called it the Nethershaft. Four of us sank it, in the year of the two floods, on the quiet, for a man in a good coat.', 'He did not want gold. That is what I could not get over. We came through a seam of gold as thick as your leg, and he said: keep going.', 'What he wanted was iron. Black iron, heavy as sin. He said that a city that makes nothing but crowns is a city with nothing to hold up in front of itself.'],
  ['I will tell you about the crabs, and you can laugh. Everybody laughs.', 'You would see a stone on the floor of a gallery. A good one, sitting up out of the clay as if somebody had put it there. You would think: well, there is my winter coal. And you would bend down.', 'And it would stand up.', 'On legs! It had grown the thing on its back, or it had been grown. It did not want any trouble. It only wanted to be left alone with it. But young Pell had already got his hand out, and he had eight fingers after that.'],
  ['Now. The wall.', 'The winter that they were all hungry, a man came to me. Not the same man. This one had ink on his cuffs. He had nine boxes on a barrow, and he was crying, and he did not seem to know it.', 'He said, Isaac, is there anywhere that nobody will ever look? And I thought about it, and I said: yes. There is.', 'We went down the Nethershaft together, him and me and the nine boxes, and we built it up behind us in good square stone, and I closed the shaft over the top. He made me swear. He is dead now, and I am nearly, so I dare say that will do.'],
  ['You have been decent. You bring an old man a drink, and you do not write it down.', 'There is an iron lid on the Nethershaft, and it takes two things to shift it. One is a person with a reason. The other is this.', 'It is my tally. Number seven. You hang it on the board when you go down, and you take it off when you come up, so that they know whether to dig. I have had it in my pocket for nine years. I never went back to hang it up. I would lie there at night and I would think: they will be looking for me.', 'You take it. The day that lid comes off, you hang that up first. And then you take it down again. Do you promise? Good. That is all. Shut the door, you are letting the draught in.'],
];
TALK2.thorne = () => {
  const n = T().tale, c = rk([4, 6, 12, 25, 40, 60]), told = T().taleD === S.day; if (n >= TALE.length) return say('thorne', S.tw.deep ? 'You hung it up? And you took it down again? ... Good. That is good. I slept right through last night. I had forgotten what it was like.' : 'I am all told out. It is a peculiar feeling. Lighter. You have still got my tally? Good. Somebody ought to have it.', [bye()]);
  say('thorne', told ? 'One a night. I am not a book. Come back tomorrow, and I will see if there is any more in there.' : n ? 'It is you. My glass appears to have a hole in it.' : 'You are standing in my light. Mind you, there is not much of it. You are the one with Thale\u2019s shop. You go down there. I can smell it on you.', [{ t: n ? 'Buy him a drink, and ask what happened next' : 'Buy him a drink, and ask about the mine', note: told ? 'He has told you enough for one night' : crowns(c), off: told || S.money < c, fn: () => { pay(c); T().taleD = S.day; const i = T().tale++; chain('thorne', TALE[i], () => { gain(XP.page); G.clock(.4); if (i === 0) { T().knee = 1; } if (i === 4) { S.q.f.tally = 1; toast('You have Isaac Thorne\u2019s tally, a brass disc with a 7 on it. Things turn up for you a little more often, underground.', 'good', 10000); sfx('quest'); changed('wear'); } G.save(); }); } }, bye('Leave him in peace')]);
};

// ---------- Roz ----------
TALK2.roz = () => {
  const back = TALK2.roz, met = T().met; T().met = 1; const late = S.hour >= 18, rd = T().rd === S.day;
  say('roz', !met ? 'In or out, love, the fog is not a customer. That is better. I am Roz. This is the Lantern. If it is on the table you can eat it, and if it is in the corner that is Isaac, and you cannot.' : ['What will it be?', 'Sit anywhere that is not wet.', 'You look as if you have been up a chimney. Or down one.', 'Evening. If it is evening. I never go out and look.'][S.day % 4], [
    { t: 'What is there to eat?', note: T().ate === S.day ? 'You are full until tomorrow' : 'One supper a day', fn: supper }, { t: 'Buy a round for everybody', note: rd ? 'Once a day is plenty' : !late ? 'After six, when there is somebody to drink it' : `${crowns(roundCost())}. People talk when they have a glass in their hand`, off: rd || !late || S.money < roundCost(), fn: drinks },
    topic('roz', 'Ask about the green lantern', lvOf('roz') > 2 ? 'You know as much as I do, love. It came up with the sea in it, and it has stayed lit. Sometimes it goes a bit brighter just before a ship is lost. I do not tell the captains that.' : ['It is full of absinthe.', 'My granny caught a star in it.', 'It is a very slow firework.', 'A sailor paid his bill with it. It was a big bill.'][S.day % 4], back), bye()]);
};

// ---------- shove-crown ----------
export const FOE = { roz: { s: .052, k: 1, t: 'She plays with one hand and pours with the other.' }, thorne: { s: .078, k: .6, t: 'He says that he cannot see the board.' }, bram: { s: .066, k: .8, t: 'He plays the way that he digs.' }, soraya: { s: .045, k: 1.5, t: 'She has a good eye, and she does not like to lose.' }, marrow: { s: .036, k: 2.5, t: 'Nobody has ever seen him cheat. Nobody has ever seen him miss, either.' } };
const foes = () => { const P = G.cur.ppl; return ['roz', 'thorne', 'bram', 'soraya'].filter(k => P[k]?.on).concat(S.hour % 24 >= 21 || S.hour % 24 < 2 ? S.folk.marrow?.met ? ['marrow'] : [] : []); }, stake = k => Math.round(rk([4, 10, 40, 120, 350, 900]) * FOE[k].k);
export function board() {
  sheet('Shove-crown', 'Five coins each, turn about. Push them up the board and leave them lying between two lines.', () => { const L = foes(); return [el('p', 'note', 'The further up, the more it is worth: one for the first bed, nine for the last. A coin that touches a line is worth nothing, and so is one that falls off the end. Two clean coins in the same bed make a crown, and a crown is five more.'), L.length ? rows(...L.map(k => { const s = stake(k), pl = T().day[k] === S.day; return row(nm(k) + (T().won[k] ? `. You have won ${T().won[k]}` : ''), FOE[k].t, s, btn('Play', () => { if (!pay(s)) return; T().day[k] = S.day; close(true); start(k, s); }, { pri: 1, off: pl || S.money < s, note: pl ? 'Tomorrow' : '' })); })) : el('p', 'note', 'There is nobody to play with yet. Come back in the evening.'), el('div', 'acts', btn('Practise by yourself', () => { close(true); start(null, 0); }))]; }, { size: 'mid' });
}
const B = { x: -4.35, y: .7935, z: 1.2, w: .32, far: -1.09, line: i => -.98 + i * .12, near: 1.0, r: .024 };
export const bedOf = c => { if (c.z < B.far || Math.abs(c.x) > B.w) return 0; for (let i = 0; i < 9; i++) if (c.z - B.r > B.line(i) + .003 && c.z + B.r < B.line(i + 1) - .003) return 9 - i; return 0; };
export function count(L) { const n = {}; let s = 0; for (const c of L) if (!c.off) { const b = bedOf(c); if (b) { s += b; n[b] = (n[b] || 0) + 1; if (n[b] === 2) s += 5; } } return s; }
const COIN = {};
function coinM(me) { if (COIN[me]) return COIN[me]; const m = mat(me ? 'gold' : 'copper', { vc: false }).clone(); m.color.set(me ? 0xffd070 : 0xc87848); COIN.g ||= (() => { const g = new THREE.CylinderGeometry(B.r, B.r, .005, 32); g.userData.keep = 1; return g; })(); return COIN[me] = m; }
function start(foe, bet) {
  const I = G.cur, g = new THREE.Group(); g.position.set(B.x, B.y + .003, B.z); I.dyn.add(g); const st = { foe, bet, L: [], n: 0, turn: 1, wait: 0, end: 0 }, info = el('div', 'shv'), tip = el('p', 'note', 'Hold the coin, pull it back towards you, and let go. The further you pull, the harder it goes.'); I.play = st;
  const p = panel('Shove-crown', foe ? `Against ${nm(foe)}, for ${crowns(bet)}` : 'Practice', el('div', '', info, tip), { size: 'shove', onClose: () => { I.view = null; I.play = null; I.dyn.remove(g); if (foe && !st.done) toast('You left the game, so your stake stays on the table.', '', 5000); } }), shade = p.parentElement; shade.classList.add('clear'); I.view = { p: V3(B.x, 2.1, B.z + 1.62), at: V3(B.x, .8, B.z + .42), fov: 58 };
  const next = () => { const me = st.turn, m = new THREE.Mesh(COIN.g || (coinM(me), COIN.g), coinM(me)); m.castShadow = m.receiveShadow = true; const c = { x: 0, z: B.near, vx: 0, vz: 0, me, m, live: 1, off: 0 }; m.position.set(c.x, 0, c.z); g.add(m); st.cur = c; st.aim = null; if (!me) { st.wait = .9; } draw(); };
  const of = me => st.L.filter(c => c.me === me), draw = () => info.replaceChildren(...[[1, 'You'], foe ? [0, nm(foe)] : null].filter(Boolean).map(([me, n]) => el('div', 'sc' + (st.turn === me && !st.end ? ' on' : ''), el('b', '', n), el('span', '', String(count(of(me)))), el('i', '', '\u25cf'.repeat(Math.max(0, 5 - of(me).length - (st.cur?.me === me && st.cur.live === 1 ? 0 : 0))) || '\u2013'))));
  const fire = (vx, vz) => { const c = st.cur; if (!c || c.live !== 1) return; c.vx = vx; c.vz = vz; c.live = 2; st.L.push(c); sfx('coin', .6); }, U = V3(), scale = () => 1.05 / innerHeight; let dn = null;
  shade.addEventListener('pointerdown', e => { if (e.target.closest('button') || !st.turn || st.cur?.live !== 1 || st.end) return; dn = { x: e.clientX, y: e.clientY }; shade.setPointerCapture?.(e.pointerId); st.aim = { x: 0, z: 0 }; }); shade.addEventListener('pointermove', e => { if (!dn) return; const k = scale(), dx = (e.clientX - dn.x) * k, dz = (e.clientY - dn.y) * k; st.aim = { x: clamp(dx, -.12, .12), z: clamp(dz, 0, .4) }; });
  shade.addEventListener('pointerup', () => { if (!dn) return; dn = null; const a = st.aim; st.aim = null; if (!a || a.z < .03) return; const v = lerp(.5, 2.75, (a.z - .03) / .37); fire(-a.x * v * 1.1, -v); });
  void U; const ghost = new THREE.Mesh(new THREE.PlaneGeometry(.006, 1), new THREE.MeshBasicMaterial({ color: 0xffd070, transparent: true, opacity: .5, depthWrite: false })); ghost.rotation.x = -PI / 2; ghost.position.y = .004; ghost.visible = false; g.add(ghost);
  st.step = dt => {
    const c = st.cur; if (c?.live === 1 && c.me) { const a = st.aim; c.m.position.set(a ? a.x : 0, 0, B.near + (a ? Math.min(.16, a.z * .5) : 0)); ghost.visible = !!a && a.z > .03; if (ghost.visible) { const L = .1 + a.z * 1.6; ghost.scale.y = L; ghost.rotation.z = Math.atan2(a.x * 1.1, 1); ghost.position.set(c.m.position.x - Math.sin(ghost.rotation.z) * L / 2, .004, c.m.position.z - Math.cos(ghost.rotation.z) * L / 2); } } else ghost.visible = false;
    if (c?.live === 1 && !c.me && (st.wait -= dt) < 0) { const F = FOE[st.foe], used = {}; of(0).forEach(q => { const b = bedOf(q); if (b) used[b] = (used[b] || 0) + 1; }); const twin = +Object.keys(used).sort((x, y) => y - x).find(b => used[b] === 1), b = twin && twin > 3 && Math.random() < .6 ? twin : 6 + Math.floor(Math.random() * 3), z = (B.line(9 - b) + B.line(10 - b)) / 2 + (Math.random() + Math.random() + Math.random() - 1.5) * F.s * 1.6, x = (Math.random() - .5) * .34, d = B.near - z; c.x = c.m.position.x = x * .5; fire((x - c.x) * .4, -Math.sqrt(2 * 1.45 * Math.max(.05, d))); }
    let mv = 0; const sub = 6, h = dt / sub; for (let s = 0; s < sub; s++) { for (const q of st.L) { if (q.off) continue; const v = Math.hypot(q.vx, q.vz); if (v > .002) { const n = Math.max(0, v - 1.45 * h); q.vx *= n / v; q.vz *= n / v; q.x += q.vx * h; q.z += q.vz * h; mv = 1; } else q.vx = q.vz = 0; if (Math.abs(q.x) > B.w - B.r) { q.x = Math.sign(q.x) * (B.w - B.r); q.vx *= -.4; } if (q.z < B.far) { q.off = 1; q.fall = 0; sfx('coin', .35); } }
      for (let i = 0; i < st.L.length; i++) for (let j = i + 1; j < st.L.length; j++) { const a = st.L[i], b = st.L[j]; if (a.off || b.off) continue; const dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz); if (d >= B.r * 2 || d < 1e-6) continue; const nx = dx / d, nz = dz / d, o = (B.r * 2 - d) / 2; a.x -= nx * o; a.z -= nz * o; b.x += nx * o; b.z += nz * o; const r = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz; if (r > 0) { const k = r * .92; a.vx -= k * nx; a.vz -= k * nz; b.vx += k * nx; b.vz += k * nz; if (r > .12) sfx('tick', .8); } } }
    for (const q of st.L) { if (q.off) { q.fall += dt; q.m.position.set(q.x, -Math.min(.7, 4.9 * q.fall * q.fall), q.z - q.fall * .3); q.m.rotation.x += dt * 9; if (q.fall > .4) q.m.visible = false; } else q.m.position.set(q.x, 0, q.z); }
    if (c?.live === 2 && !mv) { c.live = 3; const b = c.off ? 0 : bedOf(c); if (b) { sfx(b > 6 ? 'good' : 'set'); } draw(); const A = of(1).length, Z = of(0).length; if (A >= 5 && (!foe || Z >= 5)) finish(); else { st.turn = foe ? 1 - st.turn : 1; next(); } }
  };
  const finish = () => {
    st.end = st.done = 1; st.cur = null; const a = count(of(1)), z = count(of(0)); draw(); if (!foe) { const again = btn('Again', () => { st.L.forEach(c => g.remove(c.m)); st.L = []; st.end = 0; st.turn = 1; next(); tip.textContent = 'Hold the coin, pull it back towards you, and let go.'; }, { pri: 1 }); return tip.replaceChildren(`${a} points. `, again); }
    const win = a > z, tie = a === z; if (win) { earn(bet * 2); T().won[foe] = (T().won[foe] || 0) + 1; warm(foe, 4); gain(12); if (T().won[foe] === 1) first(foe); } else if (tie) earn(bet); G.clock(.4); sfx(win ? 'quest' : tie ? 'set' : 'bad'); tip.replaceChildren(win ? `You win, ${a} to ${z}. ${crowns(bet * 2)} for you. ` : tie ? `A draw, ${a} each. You both take your money back. ` : `${nm(foe)} wins, ${z} to ${a}. `, btn('Stand up', () => close(), { pri: 1 })); G.save();
  };
  next();
}
const PRIZE = { roz: ['A free supper, whenever you like. She puts it on the slate the wrong way round.', () => { T().ate = 0; }], thorne: ['He slides a cave pearl across the table. He says that it was in his boot.', () => { S.rg ||= {}; S.rg.pearl = (S.rg.pearl || 0) + 1; }], bram: ['He pays up with a lump of quicksilver in a stoppered bottle, because it was all that he had on him.', () => { S.rg ||= {}; S.rg.quick = (S.rg.quick || 0) + 1; }], soraya: ['She throws in a piece of amber from Tamar. She says that it was in her way.', () => { S.rg ||= {}; S.rg.amber = (S.rg.amber || 0) + 1; }], marrow: ['Mr Marrow looks at the board for a long time. Then he puts a twist of star ash down in front of you, and he smiles, and you wish that he had not.', () => { S.rg ||= {}; S.rg.star = (S.rg.star || 0) + 1; }] };
const first = k => { const [t, f] = PRIZE[k]; f(); changed('garden'); setTimeout(() => toast(t, 'good', 9000), 900); };

export function use(id) {
  if (id === 'shove') return board(); if (id === 'lantern') return G.note('The green lantern', ['It is a ship\u2019s lantern, green with age, and it is hanging from a beam by a chain. It is full of water. Something in the water is shining.', 'When you put your face close to the glass you can hear it, very faintly, going in and out.']);
  if (id === 'notice') return G.note('Chalked on the board', [`Tonight: ${menu().map(k => DISH[k].n.toLowerCase()).join(', ')}.`, 'No credit. No singing after one. No crabs, the live kind.', S.hour >= 16 || S.hour % 24 < 1 ? 'Isaac is in. Do not ask him about the crabs either.' : 'Isaac comes in at four, for the fire.', `Day ${dom()} of the month.`]);
}
export const arrive = () => { if (!T().met) toast('It is warm in here, and it smells of smoke and onions. Roz does food. Ask her what is on.', 'good', 7000); }; void STAT;
