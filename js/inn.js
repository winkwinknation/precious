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
  stew: { n: 'Fish stew with saffron', b: 'trip', v: 1.8, d: 'Fresh from the harbour this morning. Watch out for the bones.' }, pie: { n: 'Harbour pie', b: 'bag', v: 1.7, d: 'Fish, potatoes and a very thick crust. It fills you up for the whole day.' }, eel: { n: 'Smoked eel and mustard', b: 'keen', v: 1.7, d: 'A strong flavour that wakes you up. The harbour pilots eat it before a night shift.' },
  onion: { n: 'Onion soup, the famous one', b: 'steady', v: 1.8, d: 'Made from the same recipe that fed half the city in the Hunger Winter.' }, lamb: { n: 'Lamb and rosemary', b: 'charm', v: 1.8, d: 'Tender, and full of rosemary. The smell stays on your coat until tomorrow.' }, oyster: { n: 'A dozen oysters', b: 'luck', v: 1.9, d: 'Served on ice, with lemon. Now and then somebody finds a pearl in one.' },
  beans: { n: 'Beans and bacon', b: 'dig', v: 1.6, d: 'What the miners have before their shift. Simple, and it keeps you going.' }, pudding: { n: 'Burnt honey pudding', b: 'price', v: 1.5, d: 'Sweet, with a dark, crunchy top. It puts everybody in a good mood.' }, crab: { n: 'Dressed crab', b: 'wheel', v: 1.7, d: 'It takes patience to get all the meat out, but it\u2019s worth it.' },
};
const menu = () => { const K = Object.keys(DISH), r = RNG(S.day * 77 + 5), L = []; while (L.length < 3) { const k = K[Math.floor(r() * K.length)]; if (!L.includes(k)) L.push(k); } return L; };
export const meal = () => S.meal && S.day <= S.meal.d ? S.meal : null;
const plateV = k => DISH[k].v * (lvOf('roz') > 1 ? 1.25 : 1), price = () => Math.round(rk([8, 14, 30, 70, 160, 400]) * (lvOf('roz') > 0 ? .5 : 1));
export function supper() {
  sheet('What is on tonight', 'One supper a day. It lasts until you go to bed tomorrow.', () => {
    const m = meal(), ate = T().ate === S.day; return [m ? el('p', 'note', `You have had: ${DISH[m.k].n.toLowerCase()}. ${sayStat(m.b, soft(m.b, m.v))}${S.day < m.d ? ', until tomorrow night' : ', until tonight'}.`) : null, rows(...menu().map(k => { const q = DISH[k]; return row(q.n, `${q.d} ${sayStat(q.b, soft(q.b, plateV(k)))}.`, price(), btn('Eat it', () => { if (!pay(price())) return toast('You don\u2019t have enough money for it.', 'bad'); S.meal = { k, b: q.b, v: plateV(k), d: S.day + 1 }; T().ate = S.day; warm('roz', 2); changed('wear'); close(true); sfx('coins', 3); G.clock(.6); if (k === 'oyster' && Math.random() < .04) { S.rg ||= {}; S.rg.pearl = (S.rg.pearl || 0) + 1; toast('You bit on something hard. There was a pearl in it!', 'good', 8000); } toast(`${q.n}. ${sayStat(q.b, soft(q.b, S.meal.v))}, until tomorrow night.`, 'good', 7000); }, { pri: 1, off: ate || S.money < price(), note: ate ? 'You are full' : '' })); }))];
  }, { size: 'mid' });
}
export const gives = () => { const L = [], m = meal(); if (m) L.push([m.b, m.v]); if (T().tale >= 5) L.push(['luck', .8]); else if (T().tale) L.push(['luck', .3]); return L; };

// ---------- a round for the house, and what comes back across the bar ----------
const PERIL = i => LEVELS[i]?.name || 'the mine';
function rumours() { // all of them are true
  const r = RNG(S.day * 131 + 9), L = [], O = [...LEVELS.keys()].filter(canGo), lv = O[Math.floor(r() * O.length)], d = S.hour < 18 ? S.day : S.day + 1, mine = { w: 3, t: `The night shift broke through into something on ${PERIL(lv)}. They walled it up again and didn\u2019t tell Bram. So there\u2019s one more sealed room down there ${d === S.day ? 'today' : 'tomorrow'}, and it isn\u2019t on any map.`, do: () => { T().rum = { d, l: lv }; } };
  L.push(mine, { w: 2, t: `Florian was in here last night. After two glasses he told me everything. ${fashText(true)}` }); if (shipIn() < 1) { let k = S.day + 1; while (k < S.day + 12 && !shipIn(k)) k++; if (shipIn(k)) L.push({ w: 1, t: `The harbour pilots have had news of the Magpie. She\u2019ll be in ${k - S.day === 1 ? 'tomorrow' : `in ${k - S.day} days`}, so have your money ready.` }); }
  const B = Object.keys(FOLK).filter(k => S.folk[k]?.met).map(k => { for (let i = 1; i < 6; i++) if (birthday(k, S.day + i)) return [k, i]; }).filter(Boolean); if (B.length) { const [k, i] = B[0], w = FOLK[k].love[0]; L.push({ w: 2, t: `It\u2019s ${nm(k)}\u2019s birthday ${i === 1 ? 'tomorrow' : `in ${i} days`}. I happen to know what they\u2019d like best, so I\u2019ve written it down for you.`, do: () => { const f = S.folk[k]; f.know = [...new Set([...(f.know || []), w])]; } }); }
  if (lvOf('roz') > 2) return [mine]; return L;
}
const roundCost = () => rk([6, 12, 30, 80, 200, 500]);
function drinks() {
  const c = roundCost(); if (!pay(c)) return toast('You don\u2019t have enough money for it.', 'bad'); T().rd = S.day; sfx('coins', 4); S.rep.commons += .5; for (const k of ['roz', 'bram', 'soraya', 'marrow']) if (S.folk[k]?.met) warm(k, k === 'roz' ? 3 : 1); const L = rumours(), r = RNG(S.day * 17 + 3)(), W = L.reduce((a, q) => a + q.w, 0); let x = r * W, q = L[0]; for (const e of L) if ((x -= e.w) < 0) { q = e; break; } q.do?.(); changed('stock');
  chain('roz', ['Drinks for everybody! This round\u2019s on the goldsmith!', q.t]);
}
export const rumAt = l => { const q = S.tw?.inn?.rum; return q && q.d === S.day && q.l === l ? 1 : 0; };

// ---------- Isaac Thorne ----------
const TALE = [
  ['Sit down, then. And shut the door, there\u2019s a draught.', 'I worked down there for forty-one years. When I started I was a boy carrying a bucket, and the Adit was as deep as the mine went. There was a white line painted on the floor, and nobody was allowed past it.', 'But the mountain goes on a lot further down than that. I\u2019ve seen it.', 'Here\u2019s a tip for you. When you\u2019re looking for gems, look low down, at about the height of your knee. The old miners worked kneeling, so that\u2019s where they left their marks. If you want to hear more, come back tomorrow.'],
  ['You came back. I didn\u2019t think you would.', 'There\u2019s another shaft underneath the mine. It isn\u2019t on the plans. We called it the Nethershaft. Four of us dug it in secret, for a rich man who paid us not to talk about it.', 'He didn\u2019t want gold. We struck a vein of gold as thick as your leg down there, and he told us to keep digging.', 'He was after iron. Black iron, very heavy, and harder than anything I\u2019d ever worked with. He wanted to make weapons and armour out of it. He said that a city full of gold ought to be able to defend itself.'],
  ['Have I told you about the crabs yet? You can laugh if you like. Everybody does.', 'You\u2019d see a gem lying on the floor of the tunnel, a big one, just sitting there on top of the clay. And you\u2019d think it was your lucky day, and bend down to pick it up.', 'And then it would stand up.', 'It had legs! The gem was growing on its back. It only wanted to be left alone, but young Pell had already grabbed it. It took two of his fingers.'],
  ['All right. I\u2019ll tell you about the wall.', 'In the Hunger Winter a man came to see me. It was Mr Orme, from the museum. He had nine boxes on a handcart, and there were tears running down his face.', 'He asked me whether I knew a place where nobody would ever look. I thought about it, and I said yes.', 'We took the boxes down the Nethershaft, just the two of us, and built a wall in front of them. After that I closed the shaft. He made me swear never to tell anybody. But he\u2019s been dead for years, and I\u2019m an old man, and somebody ought to know.'],
  ['You\u2019ve been good to me. You bring an old man a drink and listen to his stories.', 'There\u2019s an iron lid on the Nethershaft now, in the mine yard. My granddaughter Wren looks after it. She won\u2019t open it for just anybody, but she\u2019ll open it for you if you show her this.', 'It\u2019s my tally, number seven. Every miner has one. You hang it on the board when you go down, and you take it off when you come up, so they know who\u2019s still down there. On my last day I put it in my pocket and went home. It\u2019s bothered me for nine years.', 'Take it to Wren. When you go down, hang it on the board, and when you come up, take it off again. Will you promise me that? Thank you. Now go on, and shut the door behind you.'],
];
TALK2.thorne = () => {
  const n = T().tale, c = rk([4, 6, 12, 25, 40, 60]), told = T().taleD === S.day; if (n >= TALE.length) return say('thorne', S.tw.deep ? 'You hung it up? And you took it off again when you came back? ... That\u2019s good. Thank you. I slept right through last night, for the first time in years.' : 'I\u2019ve told you everything I know, and I feel better for it. You\u2019ve still got my tally, haven\u2019t you? Good. Show it to Wren.', [bye()]);
  say('thorne', told ? 'That\u2019s enough for tonight, I\u2019m tired. Come back tomorrow, and I\u2019ll tell you the rest.' : n ? 'Oh, it\u2019s you. Sit down. My glass seems to be empty.' : 'You\u2019re standing in my light. ... Wait, you\u2019re the one who\u2019s got Thale\u2019s workshop, aren\u2019t you? You go down the mine. I can see it from your boots.', [{ t: n ? 'Buy him a drink, and ask what happened next' : 'Buy him a drink, and ask about the mine', note: told ? 'He has told you enough for one night' : crowns(c), off: told || S.money < c, fn: () => { pay(c); T().taleD = S.day; const i = T().tale++; chain('thorne', TALE[i], () => { gain(XP.page); G.clock(.4); if (i === 0) { T().knee = 1; } if (i === 4) { S.q.f.tally = 1; toast('You have Isaac Thorne\u2019s tally, a brass disc with a 7 on it. You find things a little more often now when you are underground.', 'good', 10000); sfx('quest'); changed('wear'); } G.save(); }); } }, bye('Leave him in peace')]);
};

// ---------- Roz ----------
TALK2.roz = () => {
  const back = TALK2.roz, met = T().met; T().met = 1; const late = S.hour >= 18, rd = T().rd === S.day;
  say('roz', !met ? 'Come in, love, and shut the door, it\u2019s foggy out there! I\u2019m Roz, and this is the Drowned Lantern. Sit anywhere you like. That\u2019s old Isaac over there in the corner. He\u2019s a bit grumpy, but he doesn\u2019t mean it.' : ['Evening, love. What can I get you?', 'Sit down, sit down! I\u2019ll be with you in a minute.', 'You look worn out. Have you been down the mine again? You need something hot.', 'Hello again! It\u2019s been busy tonight, but I\u2019ve kept some supper for you.'][S.day % 4], [
    { t: 'What is there to eat?', note: T().ate === S.day ? 'You are full until tomorrow' : 'One supper a day', fn: supper }, { t: 'Buy a round for everybody', note: rd ? 'You have already bought a round today' : !late ? 'After six, when there are more people here' : `${crowns(roundCost())}. People tell you things when you buy them a drink`, off: rd || !late || S.money < roundCost(), fn: drinks },
    topic('roz', 'Ask about the green lantern', lvOf('roz') > 2 ? 'You know as much about it as I do, love. Sometimes it gets a bit brighter just before a ship goes down. I don\u2019t tell the captains that, it would only scare them.' : ['That? My granny won it in a card game.', 'A mermaid left it here, love. She couldn\u2019t pay her bill.', 'It fell out of the sky one night and landed in the soup.', 'An old captain gave it to my mother. He was in love with her.'][S.day % 4], back), bye()]);
};

// ---------- shove-crown ----------
export const FOE = { roz: { s: .052, k: 1, t: 'She plays with one hand and pours drinks with the other.' }, thorne: { s: .078, k: .6, t: 'He says he can\u2019t see the board very well. He sees it better than he admits.' }, bram: { s: .066, k: .8, t: 'He plays with a lot of force and not much aim.' }, soraya: { s: .045, k: 1.5, t: 'She has a good eye, and she hates losing.' }, marrow: { s: .036, k: 2.5, t: 'He hardly ever misses.' } };
const foes = () => { const P = G.cur.ppl; return ['roz', 'thorne', 'bram', 'soraya'].filter(k => P[k]?.on).concat(S.hour % 24 >= 21 || S.hour % 24 < 2 ? S.folk.marrow?.met ? ['marrow'] : [] : []); }, stake = k => Math.round(rk([4, 10, 40, 120, 350, 900]) * FOE[k].k);
export function board() {
  sheet('Shove-crown', 'Five coins each, turn about. Push them up the board and leave them lying between two lines.', () => { const L = foes(); return [el('p', 'note', 'The further up a coin lands, the more it is worth: one for the first bed, nine for the last. A coin that touches a line counts nothing, and neither does one that falls off the end. Two clean coins in the same bed make a crown, and a crown is five more.'), L.length ? rows(...L.map(k => { const s = stake(k), pl = T().day[k] === S.day; return row(nm(k) + (T().won[k] ? `. You have won ${T().won[k]}` : ''), FOE[k].t, s, btn('Play', () => { if (!pay(s)) return; T().day[k] = S.day; close(true); start(k, s); }, { pri: 1, off: pl || S.money < s, note: pl ? 'Tomorrow' : '' })); })) : el('p', 'note', 'There is nobody to play with yet. Come back in the evening.'), el('div', 'acts', btn('Practise by yourself', () => { close(true); start(null, 0); }))]; }, { size: 'mid' });
}
const B = { x: -4.35, y: .7935, z: 1.2, w: .32, far: -1.09, line: i => -.98 + i * .12, near: 1.0, r: .024 };
export const bedOf = c => { if (c.z < B.far || Math.abs(c.x) > B.w) return 0; for (let i = 0; i < 9; i++) if (c.z - B.r > B.line(i) + .003 && c.z + B.r < B.line(i + 1) - .003) return 9 - i; return 0; };
export function count(L) { const n = {}; let s = 0; for (const c of L) if (!c.off) { const b = bedOf(c); if (b) { s += b; n[b] = (n[b] || 0) + 1; if (n[b] === 2) s += 5; } } return s; }
const COIN = {};
function coinM(me) { if (COIN[me]) return COIN[me]; const m = mat(me ? 'gold' : 'copper', { vc: false }).clone(); m.color.set(me ? 0xffd070 : 0xc87848); COIN.g ||= (() => { const g = new THREE.CylinderGeometry(B.r, B.r, .005, 32); g.userData.keep = 1; return g; })(); return COIN[me] = m; }
function start(foe, bet) {
  const I = G.cur, g = new THREE.Group(); g.position.set(B.x, B.y + .003, B.z); I.dyn.add(g); const st = { foe, bet, L: [], n: 0, turn: 1, wait: 0, end: 0 }, info = el('div', 'shv'), tip = el('p', 'note', 'Hold the coin, pull it back towards you, and let go. The further you pull, the faster it goes.'); I.play = st;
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
const PRIZE = { roz: ['You get a free supper from Roz, whenever you like.', () => { T().ate = 0; }], thorne: ['Isaac pushes a cave pearl across the table. He found it in his old boot.', () => { S.rg ||= {}; S.rg.pearl = (S.rg.pearl || 0) + 1; }], bram: ['Bram has no more money on him, so he pays you with a bottle of quicksilver.', () => { S.rg ||= {}; S.rg.quick = (S.rg.quick || 0) + 1; }], soraya: ['Soraya adds a piece of amber from Tamar to your winnings.', () => { S.rg ||= {}; S.rg.amber = (S.rg.amber || 0) + 1; }], marrow: ['Marrow looks at the board for a long time. Then he puts a small packet of star ash down in front of you, and actually smiles.', () => { S.rg ||= {}; S.rg.star = (S.rg.star || 0) + 1; }] };
const first = k => { const [t, f] = PRIZE[k]; f(); changed('garden'); setTimeout(() => toast(t, 'good', 9000), 900); };

export function use(id) {
  if (id === 'shove') return board(); if (id === 'lantern') return G.note('The green lantern', ['An old ship\u2019s lantern, green with age, hangs from a beam on a chain. It is full of water, and something in the water is shining.', 'If you put your ear close to the glass, you can hear the sea.']);
  if (id === 'notice') return G.note('Chalked on the board', [`Tonight: ${menu().map(k => DISH[k].n.toLowerCase()).join(', ')}.`, 'No credit. No singing after one o\u2019clock. No live crabs.', S.hour >= 16 || S.hour % 24 < 1 ? 'Isaac is here. He doesn\u2019t like to be asked about the crabs.' : 'Isaac usually comes in at four.', `Day ${dom()} of the month.`]);
}
export const arrive = () => { if (!T().met) toast('It is warm in here, and it smells of onions and wood smoke. Roz does the cooking. Ask her what there is tonight.', 'good', 7000); }; void STAT;
