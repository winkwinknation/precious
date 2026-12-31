// Asking somebody to marry you, the wedding in the chapel, and the evening after it in the hall of Hollin House. What people say is in wedlines.js.
// S.love.eng: { k, r: [their ring, yours], w: { d: day, f: flowers, m: music, b: who stands next to you } }. S.love.wed: { k, d: day, v: what you promised, pic, eve: 1 while the evening lasts, ann }
import * as Me from './me.js'; import * as You from './you.js';
import { THREE, V3, PI, TAU, clamp, lerp, smooth, quality, canvas, renderFrame, Particles } from './core.js';
import { rankAny, S, DESIGNS, pay, earn, changed, lvOf } from './state.js';
import { el, btn, toast, close, crowns, fade, talk, modal } from './ui.js';
import { sfx, setArea } from './audio.js';
import * as P from './panels.js';
import { FOLK, more, warm } from './folk.js';
import { manners, say, bye } from './story.js';
import { CAST, CROWD, Person, SKIN, prepare } from './people.js';
import { gain, XP } from './skills.js';
import { onYou } from './wear.js';
import * as Town from './townlife.js';
import { CHAPEL, PEWS } from './rooms4.js';
import { hooks as inside } from './manorrooms.js';
import { hall } from './homecoming.js';
import { bunchGeo, floraMat } from './flora.js';
import { love, by, partner, fill } from './court.js';
import { homeMore, kids, stageOf, specOf } from './family.js';
import { VOWS, TOAST } from './wedlines.js';

let G = null, W = null; const wait = ms => new Promise(r => setTimeout(r, ms)), anyOf = L => L[Math.floor(Math.random() * L.length)], rk = L => L[Math.min(L.length - 1, rankAny())];
const eng = () => S?.love?.eng, wed = () => S?.love?.wed; export const married = k => wed() && wed().k === (k || partner());
export const feastOn = () => wed()?.eve === S.day && !wed().end;

// ---------- asking ----------
const ringsOf = () => (S.items || []).filter(i => DESIGNS[i.design]?.kind === 'Ring' && !i.by && i.q >= .85 && !onYou(i));
homeMore.push(k => {
  if (wed()) return []; const q = by(k), e = eng(); if (e) return [{ t: 'Talk about the wedding', fn: () => G.say(k, !e.w ? 'I\u2019m ready whenever you are. Brother Osmund knows about it, I think. I told him twice, but he may have heard something else.' : e.w.d > S.day ? `${e.w.d - S.day > 1 ? `Only ${e.w.d - S.day} more days!` : 'Tomorrow!'} I\u2019m not nervous. I\u2019ve only been awake since three.` : 'It\u2019s today! You shouldn\u2019t even see me yet! Go on, go to the chapel, I\u2019ll be there.', [{ t: 'Goodbye', fn: () => close() }]) }];
  if (!q?.in || S.day - q.in < 3) return []; const n = ringsOf().length; return [{ t: fill('Ask {him} to marry you', k), note: n < 2 ? 'You need two rings for this, both judged 85 or better' : 'You have the rings for it', fn: () => propose(k) }];
});
function propose(k) {
  if (ringsOf().length < 2) return P.note('Two rings', ['There have to be two of them, one for each of you. Of course you want to make them yourself.', `They should both be judged 85 or better, and they have to be in your store, not on your finger or in the shop window. ${ringsOf().length ? 'You have one so far.' : ''}`], null, 'All right');
  G.choose(fill('The ring for {n}', k), ringsOf(), a => setTimeout(() => G.choose('And the one for you', ringsOf().filter(i => i !== a), async b => {
    G.take(a); G.take(b); love().eng = { k, r: [a, b] }; sfx('ring'); G.save(); const y = VOWS[k].yes;
    G.say(k, y[0], [{ t: fill('\u201cWill you marry me?\u201d', k), fn: () => G.say(k, y[1], [{ t: fill('Kiss {him}', k), fn: () => { close(true); (S.log ||= []).push(`Day ${S.day}. You asked ${CAST[k].n} to marry you, and the answer was yes.`); sfx('quest'); toast(fill('You and {n} are engaged.', k), 'good', 8000); setTimeout(() => P.note('Engaged', [fill('You sit on the edge of the bed together for a long time, and {n} keeps looking at the rings.', k), 'Weddings are held in the chapel in St Orrin\u2019s Yard. Brother Osmund will help you to choose a day.'], null, 'Good'), 900); G.save(); } }]) }]);
  }), 200));
}

// ---------- the plans ----------
const FL = [['Meadow flowers', 'Marigolds, chamomile and mint. The children from the lane want to pick them.', 0, ['marigold', 'chamomile', 'mint']], ['White lilies', 'Lilies and lavender, with white ribbons from Nettie Fairweather.', 1, ['lily', 'lavender', 'lily']], ['Irises and moonflowers', 'From Bettany Reeve\u2019s own beds. The moonflowers shine a little.', 2.4, ['iris', 'moonflower', 'skybell']]];
const MU = [['Four strings', 'Slow and warm.', 'wedding'], ['The orchestra of the playhouse', 'It begins quietly, and then the sun comes up.', 'wedding2'], ['Just a piano', 'They can carry one over from the library.', 'wedding3']], DAYS = [[1, 'Tomorrow'], [3, 'In three days'], [7, 'In a week']];
const price = f => Math.round(FL[f][2] * rk([25, 60, 180, 450, 900, 1500])), friends = n => Object.keys(FOLK).filter(k => S.folk?.[k]?.met && lvOf(k) >= n && k !== eng()?.k && k !== 'osmund' && CAST[k]).sort((a, b) => lvOf(b) - lvOf(a));
function plan() {
  const e = eng(), F = friends(2).slice(0, 8), c = { d: 1, f: 0, m: 0, b: F[0] || null, ...(e.w ? { ...e.w, d: 1 } : {}) }, was = e.w ? price(e.w.f) : 0;
  P.sheet('Your wedding', fill('You and {n}, in the chapel. The feast is in the evening, at Hollin House', e.k), () => {
    const box = el('div'), row = (T, L, key, note) => [P.h4(T), el('div', 'acts wrap', ...L.map(([v, t]) => btn(t, () => { c[key] = v; draw(); }, { pri: c[key] === v }))), note ? el('p', 'note', note) : null];
    const draw = () => { const m = Math.max(0, price(c.f) - was); box.replaceChildren(...[...row('When', DAYS, 'd'), ...row('Flowers', FL.map((f, i) => [i, `${f[0]}${price(i) ? `, ${crowns(price(i))}` : ''}`]), 'f', FL[c.f][1]), ...row('Music', MU.map((q, i) => [i, q[0]]), 'm', MU[c.m][1]), ...(F.length ? row('Who stands next to you', F.map(k => [k, CAST[k].n]), 'b') : []), el('div', 'acts', btn(m ? `That is how we want it, ${crowns(m)}` : 'That is how we want it', () => { if (m && !pay(m)) return; e.w = { ...c, d: S.day + c.d }; close(true); sfx('quest'); G.save(); say('osmund', `${c.d > 1 ? 'Good, good! I\u2019ll write it on the door.' : 'Tomorrow? So soon? All right, all right! I\u2019ll sweep again.'} Two o\u2019clock in the afternoon. If you come in the morning, you\u2019ll have to wait, so come when you\u2019re ready. I\u2019ll tell everybody.`, [bye()]); toast(`Your wedding is ${c.d > 1 ? `in ${c.d} days` : 'tomorrow'}. Be at the chapel before five in the afternoon.`, 'good', 9000); }, { pri: 1, off: S.money < m }), btn('Think about it a little longer', () => close()))].filter(Boolean)); };
    draw(); return box;
  }, { size: 'mid' });
}
const today = () => eng()?.w && eng().w.d <= S.day, early = () => S.hour < 17.2;
export function morning(L) {
  const e = eng(), w = wed(); if (e?.w) { if (e.w.d < S.day) { e.w.d = S.day; L.push('Everybody was at the chapel yesterday, only you weren\u2019t. Brother Osmund has told them all to come again today. Nobody is angry, but they are a little hungry.'); } else if (e.w.d === S.day) L.push('This is the day of your wedding. Be at the chapel in St Orrin\u2019s Yard before five in the afternoon.'); else if (e.w.d === S.day + 1) L.push('Your wedding is tomorrow.'); }
  if (w) { if (w.eve && w.eve < S.day && !w.end) L.push(`Your guests stayed until midnight. ${gifts()}`); const n = S.day - w.d; if (n > 0 && n % 28 === 0 && w.ann !== S.day) { w.ann = S.day; delete w.said; const c = rk([40, 100, 260, 600, 1200, 2000]); w.gift = c; S.trin.wine = (S.trin.wine || 0) + 1; earn(c); S.trin.posy = (S.trin.posy || 0) + 1; L.push(fill(`You and {n} were married on this day. There are flowers next to your cup, a bottle of wine, and an envelope from the neighbours with ${crowns(c)} in it.`, w.k)); } }
}

export function active() {
  const e = eng(); if (!e) return []; if (!e.w) return [{ t: 'Your wedding', s: 'Talk to Brother Osmund in the chapel in St Orrin\u2019s Yard, and choose a day.', at: 'chapel' }]; const n = e.w.d - S.day; return [{ t: 'Your wedding', s: n > 1 ? `It is in ${n} days, in the chapel.` : n === 1 ? 'It is tomorrow afternoon, in the chapel.' : 'It is today! Go to the chapel in St Orrin\u2019s Yard before five in the afternoon.', at: 'chapel' }];
}

// ---------- in the chapel ----------
const put = (name, role, text, opts, pitch, k) => new Promise(r => { talk(name, role, text, opts.map((t, i) => ({ t, fn: () => r(i) })), { pitch, quiet: !pitch, onClose: () => { if (W) W.who = null; r(-1); } }); if (W) W.who = k; });
const osm = (t, o = ['Go on']) => put(CAST.osmund.n, '', fill(t, W.k), o, CAST.osmund.pitch, 'osmund'), they = (t, o = ['Go on']) => put(CAST[W.k].n, '', fill(t, W.k), o, CAST[W.k].pitch || 1, W.k), tells = (t, o = ['Go on']) => put('Your wedding', '', fill(t, W.k), o.map(q => fill(q, W.k)), 0, null);
// What they wear on the day
const DR = {}, dressed = k => { const s = CAST[k], f = s.f; return DR[k] ||= { ...s, id: 'wed-' + k, hat: undefined, shawl: undefined, apron: undefined, out: f ? 'dress' : 'coat', c1: f ? 0xe9e0cc : 0x2e3a50, c2: f ? 0xf0e9da : 0x2a2c34, c3: 0xf4eee0, rich: 1, smile: Math.max(.5, s.smile || 0) }; };
const glow = (p, k) => { for (const q of p.own || []) if (q.emissive) q.emissive.setHex(SKIN[p.s.skin ?? 0]).multiplyScalar(k); };
const flower = (k, s) => { const m = new THREE.Mesh(bunchGeo(k), floraMat()); m.scale.setScalar(s); m.castShadow = m.receiveShadow = true; return m; };
function set(I) {
  const lo = quality.id === 'phone' || quality.level === 'low', e = eng(), g = W.g = new THREE.Group(), N = lo ? 11 : 22, add = (spec, x, y, z, yaw, act, o = {}) => { const p = new Person(spec, I.scene); p.place(x, y, z, yaw); p.act = act; p.update(.5); W.ps.push({ p, x, y, z, yaw, act, ...o }); return p; }; I.scene.add(g); W.ps = []; W.I = I;
  W.p = add(dressed(W.k), -.5, 0, -4.72, .5, CAST[W.k].f ? 'clasp' : 'idle', { me: 1, k: W.k }); glow(W.p, .05); W.o = add(CAST.osmund, .42, 0, -5.28, -.15, 'clasp', { k: 'osmund' }); glow(W.o, .045); if (e.w.b) add(CAST[e.w.b], 1.55, 0, -3.75, -2.4, 'clasp', { k: e.w.b, by: 1 });
  // the children sit in front, then your friends, and then people from the street
  const K = kids().filter(c => stageOf(c) > 0).map(c => [specOf(c), 1]), F = friends(1).filter(k => k !== e.w.b).map(k => [CAST[k], 0, k]), L = [...K, ...F]; for (let i = 0; L.length < (lo ? 9 : 16) && i < CROWD.length; i++) L.push([CROWD[(i * 5 + 1) % CROWD.length], 0]); const X = [-1.5, 1.5, -2.45, 2.45, -3.3, 3.3], rows = [...PEWS].reverse();
  L.slice(0, N).forEach(([s, kid, k], i) => { const x = X[i % 6] + ((i * 7) % 5 - 2) * .05, z = rows[Math.floor(i / 6)]; add(s, x, kid ? .16 : 0, z, PI + (x > 0 ? .06 : -.06), 'sit', { kid, k, seat: 1, ph: i * 1.7 }); });
  // flowers at the end of every pew, two jugs in front of the altar, and some in their hand
  const f = FL[e.w.f][3]; rows.forEach((z, r) => { for (const s of [-1, 1]) { const m = flower(f[(r + (s > 0)) % 3], .62); m.position.set(s * .9, .5, z + .1); m.rotation.set(0, r * 1.3, -s * .12); g.add(m); } }); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const m = flower(f[i], .95); m.position.set(s * (1.42 + (i % 2) * .16), .0, -5.42 + (i - 1) * .16); m.rotation.y = i * 2 + s; g.add(m); } for (const s of [-1, 1]) { const m = flower(f[1], .5); m.position.set(s * .42, .975, -6.0); g.add(m); }
  W.fl = new Particles(I.scene, lo ? 160 : 420, false, 0); W.t = 0; W.step = 'walk'; I.w.pos.set(0, 0, 5.9); I.w.yaw = 0; I.w.pitch = -.02; W.hot = I.hot; I.hot = []; setArea(MU[e.w.m][2]);
}
function clear(I) { if (!W) return; for (const q of W.ps) { glow(q.p, 0); q.p.dispose(); } I.scene.remove(W.g); if (W.fl) { I.scene.remove(W.fl.o); W.fl.g.dispose(); W.fl.m.dispose(); } if (W.hot) I.hot = W.hot; I.view = null; W = null; CHAPEL.wed = null; }
CHAPEL.enter = I => { if (W && !W.ps) set(I); }; CHAPEL.leave = I => clear(I);
CHAPEL.more = (I, dt) => {
  if (!W || W.I !== I) return; const w = I.w, C = I.camera; W.t += dt;
  if (W.step === 'walk') { /* you may look round on the way, but your feet know where to go */ const T = 11.5, u = clamp(W.t / T), z = lerp(5.9, -3.7, u < .06 ? u * u / .12 : u > .9 ? 1 - (1 - u) * (1 - u) * 5 : u); W.v = dt ? Math.abs(z - w.pos.z) / dt : 0; w.pos.set(lerp(0, .3, smooth(.8, 1, u)), 0, z); w.vel.set(0, 0, 0); w.yaw += Math.atan2(Math.sin(-w.yaw), Math.cos(-w.yaw)) * Math.min(1, dt * .5); W.b = (W.b || 0) + dt * W.v; if (W.b > .72) { W.b = 0; sfx('step', 'stone'); } if (u >= 1) W.step = 'there'; }
  for (const q of W.ps) {
    const p = q.p; if (W.who && W.who === q.k) p.talk = .3; const eye = q.seat ? W.step === 'walk' || W.step === 'out' : 1; p.look = eye ? C.position : q.seat ? W.who === 'osmund' ? W.o.headPos() : W.p.headPos() : null;
    if (W.step === 'out' && q.seat) { if (p.act === 'sit') { p.act = 'raise'; p.place(q.x, q.kid ? 0 : 0, q.z - .32, PI + (q.x > 0 ? .5 : -.5)); } p.hold = .9 + .25 * Math.sin(W.t * (5 + (q.ph % 2)) + q.ph); }
    p.update(dt);
  }
  if (W.petal > 0) { W.petal -= dt; const n = quality.level === 'low' ? 1 : 3; for (let i = 0; i < n; i++) if (Math.random() < dt * 40) { const s = Math.random() < .5 ? -1 : 1, c = [[.8, .7, .62], [.75, .26, .32], [.8, .42, .5], [.85, .55, .16]][Math.floor(Math.random() * 4)]; W.fl.add(s * (.5 + Math.random() * 2.2), 1.7 + Math.random() * 1.5, -3.5 + Math.random() * 4.6, -s * (.2 + Math.random() * .5), .5 + Math.random() * .6, (Math.random() - .3) * .4, { life: 5, size: .02 + Math.random() * .014, c, grav: .9, drag: 1.1, floor: .012, bounce: 0 }); } }
  W.fl.update(dt); if (W.bell > 0) { W.bell -= dt; W.bt = (W.bt || 0) - dt; if (W.bt < 0) { W.bt = .78; W.bn = (W.bn || 0) + 1; sfx('bell', [294, 262, 330][W.bn % 3]); } }
};
// A picture of the moment, small enough to be kept with the game
function paint(I) {
  try { const C = I.camera, p = C.position.clone(), q = C.quaternion.clone(), f = C.fov, a = W.p.look; C.position.set(-.1, 1.5, -2.7); C.lookAt(-.08, 1.6, -6); C.fov = 44; C.updateProjectionMatrix(); C.updateMatrixWorld(); const o = W.p.root.rotation.y; W.p.root.rotation.y = .12; for (let i = 0; i < 12; i++) { W.p.look = C.position; W.p.update(.05); W.o.look = C.position; W.o.update(.05); } const ox = W.o.root.position.x, you = Me.made() ? new Person({ ...You.spec(), hat: undefined, rich: 1, smile: Math.max(.45, Me.look().smile ?? .22) }, I.scene) : null; if (you) { you.place(.24, 0, -4.66, -.30); you.act = 'idle'; for (let i = 0; i < 12; i++) { you.look = C.position; you.update(.05); } W.o.root.position.x = -.13; W.o.root.updateMatrixWorld(true); } renderFrame(I.t); if (you) { you.dispose(); W.o.root.position.x = ox; }
    const c = document.createElement('canvas'); c.width = 308; c.height = 224; const x = c.getContext('2d'), s = Math.max(c.width / canvas.width, c.height / canvas.height), w = canvas.width * s, h = canvas.height * s; x.drawImage(canvas, (c.width - w) / 2, (c.height - h) / 2, w, h); x.globalCompositeOperation = 'color-dodge'; x.fillStyle = 'rgb(74,66,56)'; x.fillRect(0, 0, c.width, c.height); x.globalCompositeOperation = 'soft-light'; x.fillStyle = 'rgba(255,220,165,.4)'; x.fillRect(0, 0, c.width, c.height); const u = c.toDataURL('image/jpeg', .74); W.p.root.rotation.y = o; W.p.look = a; C.position.copy(p); C.quaternion.copy(q); C.fov = f; C.updateProjectionMatrix(); return u.length > 400 ? u : null;
  } catch (e) { console.error(e); return null; }
}
const VOW = [['\u201cI\u2019ll always come home to you.\u201d', 'trip'], ['\u201cThe best of everything that I make will be for you.\u201d', 'touch'], ['\u201cWhatever goes wrong, we\u2019ll put it right together.\u201d', 'steady']];
async function start() {
  const e = eng(); if (!e?.w || G.busy || W) return; close(true); if (S.hour < 14) G.clock(14 - S.hour); W = CHAPEL.wed = { k: e.k }; prepare(dressed(e.k));
  try {
    await G.toRoom('chapel', 'wed'); const I = G.cur; if (!W.ps) set(I); while (modal()) await wait(120); toast('Everybody turns round. You walk up between the pews.', '', 6000); while (W.step === 'walk') await wait(60);
    I.view = { p: V3(.34, 1.6, -3.62), at: V3(-.12, 1.44, -4.85), fov: 56 }; W.p.root.rotation.y = .55; await wait(900);
    await osm('Are we all here? Good. Sit down, please, sit down. ... They tell me that I always talk too loudly in here. That\u2019s because I can\u2019t hear myself, so you\u2019ll just have to put up with it.');
    await osm('I\u2019ve been ringing this bell for forty years. I\u2019ve rung it for fires, and for floods, and there was one winter when I rang it every single day. So you can\u2019t imagine how glad I am that I can ring it for this.');
    await osm('You two have lived together for a while now. You\u2019ve seen each other tired, and dirty, and in a bad mood. That\u2019s good. Now tell each other what you want to promise. And please speak up!'); const v = VOWS[W.k].vow; await they(v[0]); await they(v[1]);
    await osm('What did {he} say? ... Oh, that\u2019s lovely. That\u2019s really lovely. And now you.', ['Take a deep breath']); const i = Math.max(0, await tells('{n} looks at you. It is very quiet in the chapel.', VOW.map(q => q[0]))); await tells(['{n} nods, and doesn\u2019t let go of your hand. Somebody in the second row blows their nose.', '{n} laughs, and has to look up at the window for a moment. Somebody in the second row blows their nose.', '\u201cYes,\u201d says {n}, very quietly. Somebody in the second row blows their nose.'][i]);
    await osm('And the rings. Who\u2019s got the rings? ... You have. Well, of course you have, you made them!', ['Take out the rings']); sfx('ring'); await tells('You put the ring on {his} finger. You have made a great many rings, but you have never seen one put on like this. Then {n} takes the other one, and puts it on yours.');
    await osm('That\u2019s it, then. You\u2019re married! Go on, kiss each other. I\u2019ve got to get to my bell.', ['Kiss {him}'.replace('{him}', fill('{him}', W.k))]); close(true);
    I.view = { p: V3(-.02, 1.56, -4.12), at: V3(-.48, 1.56 * (CAST[W.k].f ? .97 : 1.03), -4.74), fov: 46 }; W.p.root.rotation.y = .72; await wait(650); G.busy = true; await fade(true); const pic = paint(I); done(i, pic); setArea('feast'); W.step = 'out'; W.t = 0; W.petal = 11; W.bell = 11; W.o.root.visible = false;
    W.p.root.position.set(-.62, 0, -3.9); W.p.root.rotation.y = .55; for (const q of W.ps) if (q.me) { q.p.act = 'idle'; } I.view = { p: V3(.62, 1.72, -5.15), at: V3(-.25, 1.25, 0), fov: 62, k: 1 }; await wait(350); await fade(false); G.busy = false; sfx('quest'); await wait(6500);
    const K = kids().filter(c => stageOf(c) > 0), c = K.length ? anyOf(K).n : null; await new Promise(r => P.note('Married', ['The bell is ringing so loudly that nobody can hear anything. Everybody is on their feet, and there are petals in your hair, in your collar and in your shoes.', c ? `${c} had been given a basket full of them to throw nicely, one after the other. ${c} has thrown all of them at once.` : 'Pip Wick was given a basket full of them, to throw nicely, one after the other. He has thrown all of them at once.', 'Outside the door half of the Commons is waiting. They walk with you, all the way through the city and out to Hollin House, and somebody has a fiddle.'], r, 'To Hollin House'));
    G.clock(Math.max(0, 18.6 - S.hour)); await G.toRoom('mhall', 'hollin'); G.save(); setTimeout(() => P.note('The feast', ['The tables have been pushed together in the hall, and there is hardly any room left between the bowls.', fill('Go round and talk to your guests. When you feel like it, ask {n} to dance.', wed().k)], null, 'Good'), 900);
  } catch (er) { console.error(er); G.busy = false; close(true); if (!wed()) { clear(G.cur); await G.toCity(CHAPEL.exit); toast('Something went wrong. Everybody is still waiting for you in the chapel.', 'bad', 7000); } }
}
// From here on you are married, whatever happens next
function done(v, pic) {
  const l = love(), e = l.eng, k = e.k, own = e.r[1]; own.nm = 'Your wedding ring'; S.items.push(own); l.wed = { k, d: S.day, v, pic, eve: S.day, r: [e.r[0].q, own.q], b: e.w.b }; delete l.eng; (l.nw ||= {}).wed = S.day; l.wed.g = [...new Set([...W.ps.map(q => q.k).filter(q => q && q !== k && FOLK[q])])];
  (S.log ||= []).push(`Day ${S.day}. You and ${CAST[k].n} were married in the chapel in St Orrin\u2019s Yard.`); changed('wear'); changed('stock'); G.save();
}

// ---------- the evening ----------
// Where people stand in the hall: the space in front of the fire is for dancing
const AT = [[-3.6, -.6, 1.3], [2.5, -1.0, -1.1], [-3.75, .95, 1.6], [1.95, 1.75, -2.4], [-2.35, 1.3, 1.3], [2.9, .2, -1.5], [-3.0, 2.35, 2.2], [.55, 2.15, 3.0], [2.75, 2.45, -2.2], [-3.1, -2.0, 1.1], [-1.2, 2.3, 2.7], [3.0, -2.2, -.9], [-2.3, 3.1, 2.6], [1.45, 3.25, -2.8]], PO = ['clasp', 'hips', 'fold', 'behind', 'clasp', 'idle'], DC = [0, -1.95];
function guests(I) {
  const w = wed(), k = w.k, L = ['osmund', ...w.g.filter(q => q !== 'osmund')].slice(0, quality.level === 'low' ? 9 : AT.length); I.wdOld = {}; const set1 = (q, x, z, yaw, act, o) => { const was = I.ppl[q]; I.wdOld[q] = was || null; if (was?.p) was.p.root.visible = false; I.who(q, x, z, yaw, act, { when: feastOn, ...o }); };
  L.forEach((q, i) => set1(q, ...AT[i], PO[(i * 5 + 1) % 6], {})); set1(k, .1, -2.3, .1, 'clasp', { spec: dressed(k), busy: 0 }); I.folk(); for (const q in I.wdOld) I.ppl[q].p?.update(.5); if (I.ppl[k].p) glow(I.ppl[k].p, .05); setArea('feast'); I.wdF = 1;
}
const gone = I => { for (const q in I.wdOld || {}) { const n = I.ppl[q]; if (n?.p) { glow(n.p, 0); n.p.dispose(); } if (I.wdOld[q]) I.ppl[q] = I.wdOld[q]; else delete I.ppl[q]; I.hot = I.hot.filter(h => h.id !== 'npc:' + q); } I.wdOld = null; I.wdF = 0; };
hall.on = () => feastOn();
function dance() {
  const I = G.cur, w = wed(), q = I.ppl[w.k]; if (!q?.p) return; close(true); w.dn = (w.dn || 0) + 1; q.busy = 1; q.turn = 0; I.wdD = { t: 0, p: q.p, f: I.camera.fov }; I.sit = { p: V3(0, 1.6, -1.5), out: [.15, -1.2], label: 'Stop dancing', end: () => { const f = I.wdD.f; I.wdD = null; I.camera.fov = f; I.camera.updateProjectionMatrix(); q.busy = 0; q.turn = undefined; q.p.sp = 0; q.p.act = 'clasp'; q.p.place(q.x, 0, q.z, q.yaw); I.w.yaw = 0; I.w.pitch = 0; G.save(); } };
}
function turn(I, dt) { // round and round, slowly
  const D = I.wdD; D.t += dt; const a = D.t * .5, k = smooth(0, 1.4, D.t), R = .5, cx = DC[0] + Math.sin(D.t * .21) * .35, cz = DC[1] + Math.sin(D.t * .33) * .16, C = I.camera, p = D.p, bob = Math.abs(Math.sin(D.t * 2.35)) * .018; const x = cx + Math.sin(a) * R, z = cz + Math.cos(a) * R, X = cx - Math.sin(a) * R, Z = cz - Math.cos(a) * R; void k;
  p.root.position.set(X, 0, Z); p.root.rotation.y = Math.atan2(x - X, z - Z); p.act = 'raise'; p.hold = .62; p.sp = .3; p.look = C.position; const h = p.headPos(); C.position.set(x, 1.6 + bob, z); C.up.set(0, 1, 0); C.lookAt(h.x, h.y - .1, h.z); if (Math.abs(C.fov - 62) > .1) { C.fov = 62; C.updateProjectionMatrix(); } I.sit.p.copy(C.position); if (D.t > 40) I.up();
}
function feastTalk(k) {
  const w = wed(); G.say(k, w.dn ? anyOf(['You dance very well. I\u2019m sorry about your foot.', 'I don\u2019t want this evening to end. But I also can\u2019t feel my legs any more.']) : VOWS[k].eve, [{ t: w.dn ? 'Dance once more' : `Ask ${fill('{him}', k)} to dance`, fn: () => dance() }, { t: 'Say goodnight to everybody', note: 'The evening ends', fn: () => finish() }, { t: 'Go back to the guests', fn: () => close() }]);
}
function gifts() {
  const w = wed(), c = rk([120, 300, 800, 2000, 4200, 7000]), n = w.g.length; w.end = 1; delete w.dn; earn(c); for (const q of w.g) warm(q, 8); for (const t of ['wine', 'cake', 'candle', n > 5 ? 'music' : 'tea']) S.trin[t] = (S.trin[t] || 0) + 1; S.rep.renown += 25; S.rep.commons = Math.min(100, (S.rep.commons || 0) + 5); gain(XP.rank);
  return `There are ${crowns(c)} in envelopes, a bottle of wine, a honey cake, a box of candles and ${n > 5 ? 'a music box that plays a waltz' : 'a tin of tea'}.`;
}
async function finish() {
  const w = wed(), k = w.k; close(true); G.busy = true; await fade(true); const got = gifts(); G.clock(Math.max(0, 23.4 - S.hour)); changed('own'); changed('wear'); G.busy = false; await G.toRoom('msuite', 'mgallery'); G.save();
  setTimeout(() => P.note('The presents', [fill(`At midnight the last guests go home. You and {n} sit on the floor and open the presents. ${got}`, k), w.pic ? 'And there is a picture. Somebody in the third row has painted it from memory, and it is even still a bit wet. You hang it over the fireplace.' : 'Your ring is a little warm. You keep turning it round.', 'Your own wedding ring is in your store, if you want to wear it.'], null, 'Goodnight'), 1100);
}
// The picture hangs over the fireplace in the large bedroom
function hang(I) { const s = wed()?.pic; if (!s || I.wdP === s) return; I.wdP = s; const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; t.needsUpdate = true; const m = new THREE.Mesh(new THREE.PlaneGeometry(1.1, .8), new THREE.MeshStandardMaterial({ map: t, roughness: .55 })); m.position.set(.9, 2.3, 2.85 - .046); m.rotation.y = PI; I.scene.add(m); const g = new THREE.MeshStandardMaterial({ color: 0xc79a4a, metalness: .85, roughness: .38 }); for (const [x, y, a, e] of [[0, .43, 1.22, .07], [0, -.43, 1.22, .07], [.58, 0, .07, .8], [-.58, 0, .07, .8]]) { const q = new THREE.Mesh(new THREE.BoxGeometry(a, e, .06), g); q.position.set(.9 + x, 2.3 + y, 2.85 - .034); I.scene.add(q); } }; im.src = s; }

export function bind(g) {
  G = g; const Kt = more.osmund; more.osmund = () => [...(Kt?.() || []), ...(eng() && !today() ? [{ t: eng().w ? 'Change something about the wedding' : 'Talk to him about your wedding', fn: () => plan() }] : []), ...(eng() && today() ? [{ t: 'Begin with the wedding', note: early() ? '' : 'It is too late for today', off: !early(), fn: () => start() }] : [])];
  Town.annex.chapel.name = () => today() && early() ? 'Go in. They are all waiting for you' : ''; Town.annex.chapel.door = () => { if (!today() || !early()) return false; P.sheet('Your wedding', '', () => [el('p', 'note', fill('The doors are open, and you can hear a lot of people trying to be quiet. {n} is already inside.', eng().k)), el('div', 'acts', btn('Go in', start, { pri: 1, key: 'E', code: 'KeyE' }), btn('Give me another minute', () => close()))], { size: 'small' }); return true; };
  manners.unshift(k => { if (!feastOn() || G.mode !== 'indoors' || G.cur?.def?.id !== 'mhall' || !G.cur.wdF) return false; if (k === wed().k) { feastTalk(k); return true; } if (!G.cur.wdOld || !(k in G.cur.wdOld)) return false; G.say(k, TOAST[k] || TOAST.any[(k.length * 7 + k.charCodeAt(0)) % TOAST.any.length], [{ t: 'Thank you for coming', fn: () => close() }]); return true; });
  const ent = inside.enter, tik = inside.tick, lv = inside.leave; inside.enter = I => { ent?.(I); if (I.def.id === 'mhall' && feastOn()) guests(I); if (I.def.id === 'msuite') hang(I); }; inside.tick = (I, dt) => { tik?.(I, dt); if (I.wdD) turn(I, dt); }; inside.leave = I => { lv?.(I); if (I.wdF) gone(I); };
  Town.extra.push(['Your promise', { gives: () => wed() && partner() === wed().k ? [[VOW[wed().v || 0][1], .8]] : [] }]);
}
void TAU;
