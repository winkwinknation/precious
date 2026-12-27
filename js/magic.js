// The round house: putting it in order, the well, the notebook, the questions in it, and the first time that you try a spell.
// The rules for spells are in spells.js, casting is in cast.js, the room is in roundhouse.js, the work by hand in craft_lab.js and craft_lab2.js.
import { S, changed, pay as coins, roughValue, gemValue, cheap } from './state.js';
import { V3, clamp, lerp } from './core.js';
import { SIDE, start, advance } from './errands.js';
import { el, btn, toast, close, crowns, fmt, fade } from './ui.js';
import { sfx } from './audio.js';
import { sheet, note, row, rows, h4, grid, pic, kit } from './panels.js';
import { roughMesh } from './gems.js';
import { SP, EL, QU, AP, begin, begun, knows, list, spend, res, answered, written, strength, learn, stoneMana, wellRoom, pour, drink } from './spells.js';
import * as Cast from './cast.js';
import { ROUND, PLACE, spotAt, RI } from './roundhouse.js';
import { WellClear, FlameBench, Sign } from './craft_lab.js';
import { LightTable, SandPlate } from './craft_lab2.js';
import { hooks as SB } from './secondbook.js';
import * as Look from './lookat.js';
import * as Town from './townlife.js';

let G = null; const at = n => S.sq?.round === n, on = id => typeof S.sq?.[id] === 'number', gone = id => S.sq?.[id] === 'done', fix = k => !!S.mg?.fix?.[k];
export const pay = n => spend(n);
export function give() { if (S.mg?.key) return; begin(); start('round'); }

// ---------- what has to be done ----------
const JOB = {
  roof: { n: 'The hole in the roof', b: 'Mend the roof', c: 380000, h: 3, p: ['There’s a hole in the roof that a cow would fit through, and you can see the sky between the rafters. The floor under it is wet.', 'It needs new rafters and about two thousand slates.'], done: 'The roof is finished. You stand under it for a while with your head back, and not a single drop falls on you.' },
  win: { n: 'The boards on the windows', b: 'New windows and a new door', c: 240000, h: 2, p: ['Somebody has nailed boards across the windows from the inside. Behind them there’s hardly any glass left, and the front door hangs on one hinge.', 'A glazier and a carpenter could put that right.'], done: 'The boards are gone. The light comes in from four sides, and for the first time you can see that the walls are yellow.' },
  hearth: { n: 'The fireplace', b: 'Clean the chimney and mend the floor', c: 260000, h: 2, p: ['Half of the chimney lies in the fireplace, and the other half is full of jackdaw nests. The floor is covered with leaves and broken slates.', 'It needs a bricklayer, a sweep, and a lot of new floorboards.'], done: 'The chimney draws again, and the floor is clean. You’ve put some wood into the fireplace already.' },
};
const LAB = 320000, SH = [['A burner and seven jars of salt. Two of the jars are broken.', 'flame'], ['A black table with a lamp, prisms and a mirror. The mirror has fallen over, and most of the glass is cracked.', 'light'], ['A square plate of brass on a stand, a bowl of sand, and a bow like the one for a violin.', 'sand'], ['Books, from the floor up to the top shelf. Some of them have been nibbled at the edges.', ''], ['A stand with a notebook on it. It’s open, and there’s a pencil in the middle.', '']];
const left = () => Object.keys(JOB).filter(k => !fix(k)), NN = { roof: 'the roof', win: 'the windows and the door', hearth: 'the chimney and the floor' }, listed = L => L.length < 2 ? L[0] : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1], sheets = () => 5 - Object.keys(S.mg?.off || {}).length, key = () => G?.cur?.o && document.body.classList.contains('touch') ? 'tap the round button' : 'press V';
Object.assign(SIDE, {
  round: {
    who: 'oona', t: 'The round house', steps: [
      { at: 'city', s: 'Go to the old round house on the road to the mine. Oona Merrit’s key fits the door.', back: ['The key turns so easily that somebody must have oiled the lock. Inside it smells of wet wood and cold smoke.', 'There’s a hole in the roof, the windows are nailed shut, and there are sheets over everything. In the middle of the room stands a round well made of stone. It’s full of earth and leaves, right up to the edge.', 'You don’t know where to begin, so you might as well begin with that.'] },
      { at: 'city', s: 'Clear out the well in the middle of the round house.', back: ['It isn’t water, and it’s neither warm nor cold. When you hold your hand over it, you feel as if you’d slept for ten hours.', 'Somebody has built this whole house around it. You’d like to see what it looked like when it was in order.'] },
      { at: 'city', s: () => `Put the round house in order. What is still missing: ${listed(left().map(k => NN[k])) || 'nothing'}.`, back: ['The house is dry and light, and the chimney draws. You look for the matches in your pocket.', 'Then you put them back again. After that night in the well room you’d like to know whether you can do it without them.'] },
      { at: 'city', s: () => `Light the fire in the round house without a match: look at the fireplace, and ${key()}.`, back: ['You only wanted to light the fire. The three lamps have joined in, one after another, and you hadn’t even looked at them.', 'Now that you can see properly, you notice how many sheets there are.'] },
      { at: 'city', s: () => sheets() ? `Take the sheets off, and see what is under them. ${sheets() === 1 ? 'One is' : `${sheets()} are`} left.` : 'Have the three tables in the round house mended.', back: ['New glass, a new hose, and new hair for the bow. The three tables are as good as new, and you still have no idea what they’re for.', 'Perhaps it says so in the notebook.'] },
      { at: 'city', s: 'Read the notebook on the stand in the round house.', back: ['“For whoever looks after the house while I’m away. Please clean the well every spring. It’s a horrible job, and I’m sorry!”', '“Everything in this book has been found out here, on the three tables. It always goes the same way. You ask a question. You try things on the tables until you know the answer. And then you write a sign for it, in one single line, and from then on you can do it.”', '“The tables run on mana. That’s what I call the light in the well. It doesn’t come back by itself, so you have to drop stones into it. Take the small ones that you have no use for.”', '“I’ve left two questions for you that I know the answers to. I won’t tell you what they are, because you’ll be so happy when you find them.”'] }],
    warm: { oona: 10 }, rep: {} },
  page1: {
    who: 'oona', t: 'A page of your own', steps: [
      { at: 'city', s: () => { const w = Object.keys(QU).find(k => knows(k)), a = Object.keys(QU).find(k => answered(k)); return w ? `Try out your new spell in the round house: ${key()}.` : a ? `You know the answer now. Write the sign for it, at the notebook in the round house.` : 'Find the answer to one of the questions in the notebook, on the tables in the round house.'; }, back: ['Under the last entry you write the date, what you did, and what happened. After a moment you put your own name next to it.', 'Oona Merrit wanted to hear about everything. This will do for a start!'] },
      { at: 'oona', s: 'Tell Oona Merrit what you have found in the round house.', opt: 'Tell her about the round house', back: ['You’ve done it, haven’t you? I can see it in your face! Sit down, and begin at the beginning. What’s it like in there?', 'The lamps went on by themselves? She used to do that whenever I came to visit. She always said that the lamps had seen me coming before she did.', 'We’ve all been thinking about your well, by the way. There’s a jar on my shelf, and everybody has put a stone in it, even Brother Osmund. Take it with you, please. And come back when you’ve found the next answer, I’ll want to know everything!'], then: () => { S.mg.jar = 1; toast('Oona gives you a jar with nine stones for the well.', 'good', 6000); } }],
    warm: { oona: 24 }, rep: { renown: 1 } },
});

const stage = (make, k) => { const w = G.cur?.w; ROUND.from = { ...ROUND.from, here: w ? [w.pos.x, w.pos.z, w.yaw] : ROUND.at }; const back = () => G.toRoom('round', 'here'); return G.stage(() => make(q => back().then(() => k(q)), () => back())); };
async function mend(k) { const J = JOB[k]; if (G.busy || !coins(J.c)) return; close(true); G.busy = true; await fade(true); G.clock(J.h); S.mg.fix[k] = S.day; changed('own'); ROUND.sync(G.cur); G.cur.want = 1; sfx('hammer'); await new Promise(r => setTimeout(r, 500)); sfx('set'); await fade(false); G.busy = false; toast(J.done, 'good', 8000); if (!left().length) setTimeout(() => at(2) && advance('round', null, 'The round house'), 1600); G.save(); }
const price = (n, t, L, c, b, fn) => sheet(n, '', () => [...L.map(p => el('p', '', p)), rows(row(t, 'Material and wages', crowns(c), null)), el('div', 'acts', btn(b, fn, { pri: 1, off: S.money < c, note: S.money < c ? `You have ${crowns(S.money)}` : '' }), btn('Not yet', () => close()))], { size: 'small' });

// ---------- using things in the room ----------
let A = []; // what is moving: functions that return true when they have finished
export function use(id, w) {
  if (w !== 'round' || !id.startsWith('mg:')) return false; const k = id.slice(3), I = G.cur;
  if (JOB[k]) { const J = JOB[k]; price(J.n, J.b, J.p, J.c, J.b, () => mend(k)); return true; }
  if (/^s\d$/.test(k)) { const i = +k[1], O = I.O['s' + i], N = I.N['a' + i], [a, r] = PLACE[['flame', 'light', 'sand', 'case', 'notes'][i]] || [152, 4.1], X = Math.cos(a * Math.PI / 180) * r, Z = Math.sin(a * Math.PI / 180) * r; (S.mg.off ||= {})[i] = 1; N.visible = true; sfx('flap'); sfx('swish'); let t = 0; for (let q = 0; q < 40; q++) I.dust.add(X + (Math.random() - .5) * 1.4, .8 + Math.random() * .8, Z + (Math.random() - .5) * .8, (Math.random() - .5) * .9, .3 + Math.random() * .5, (Math.random() - .5) * .9, { life: 2.4, size: .04, size1: .16, c: [.62, .56, .46], a: .16, drag: 1.4 }); A.push(dt => { t += dt; const e = clamp(t / .55); O.position.set(-X * .32 * e, 1.0 * e * e + .2 * e, -Z * .32 * e); O.scale.set(1, lerp(1, .55, e), 1); if (e < 1) return false; O.visible = false; O.position.set(0, 0, 0); O.scale.set(1, 1, 1); ROUND.sync(I); return true; }); toast(SH[i][0], '', 6000); changed('own'); if (!sheets()) toast('That was the last sheet. All three tables need new parts.', '', 7000); return true; }
  ({ well0: () => stage((ok, no) => new WellClear({ onDone: ok, onCancel: no }), () => { S.mg.fix.well = S.day; S.mg.well = 40; ROUND.sync(G.cur); advance('round', null, 'The well'); G.save(); }),
    lab: () => price('The three tables', 'Mend the instruments', ['Prisms and lenses, new glass for the burner, a hose, salts, and hair for the bow. You write it all down, and it becomes a long list.', 'Most of it has to come from the city by carriage.'], LAB, 'Order the parts', async () => { if (G.busy || !coins(LAB)) return; close(true); G.busy = true; await fade(true); G.clock(3); S.mg.fix.lab = S.day; ROUND.sync(G.cur); G.cur.want = 1; await new Promise(r => setTimeout(r, 400)); sfx('set'); await fade(false); G.busy = false; advance('round', null, 'The three tables'); G.save(); }),
    read: () => { S.mg.home = S.day; S.mg.well = Math.max(S.mg.well, 90); advance('round', null, 'The notebook'); start('page1'); }, book, well, flame: () => table('flame'), light: () => table('light'), sand: () => table('sand'),
    marks: () => note('The door frame', ['There are pencil marks on the frame of the low door. Somebody has measured a child here once a year, always at the same spot. The marks go up to about the height of your chest.', 'There’s a small letter next to each of them, but it has been rubbed so often that you can’t read it any more.']), hatch: () => note('The hatch', ['The stairs end at a hatch in the ceiling. It’s shut, and it doesn’t move when you push against it.', 'You can’t see a lock anywhere.']) })[k]?.(); return true;
}
Look.extra.push(w => {
  if (w !== 'round' || !S.mg?.key) return []; const L = [], P = (k, y) => spotAt(k, y), p = (id, pos, label, bare, r = 2.5) => L.push({ id: 'mg:' + id, p: pos, r, label, bare }); if (at(1)) p('well0', [0, .82, 0], 'Clear out the well', 0, 2.8);
  if (at(2)) { if (!fix('roof')) p('roof', [-2.85, .5, -1.35], JOB.roof.n); if (!fix('win')) p('win', [0, 1.55, -RI.R + .3], JOB.win.n, 0, 2.8); if (!fix('hearth')) p('hearth', [-RI.R + .7, .75, 0], JOB.hearth.n); }
  if (at(4)) { const O = S.mg.off || {}; ['flame', 'light', 'sand', null, 'notes'].forEach((k, i) => { if (!O[i]) p('s' + i, k ? P(k, i === 4 ? 1.2 : 1.32) : [Math.cos(152 * Math.PI / 180) * 4.0, 1.6, Math.sin(152 * Math.PI / 180) * 4.0], 'Take off the sheet', 0, 2.4); }); if (!sheets()) p('lab', P('light', 1.25), 'Have the three tables mended', 0, 2.8); }
  if (at(5)) p('read', P('notes', 1.25), 'Read the notebook'); if (S.mg.home) { p('book', P('notes', 1.25), 'The notebook', 1); p('well', [0, .80, 0], 'The well', !(S.mg.jar || S.mg.well < 40), 2.4); for (const [k, y] of [['flame', 1.15], ['light', 1.1], ['sand', 1.12]]) p(k, P(k, y), `The ${AP[k].toLowerCase()}`, !asks(k).length, 2.4); } if (on('round') && S.sq.round > 0 || S.mg.home) { p('marks', [Math.cos(-13 * Math.PI / 180) * 4.3, 1.1, Math.sin(-13 * Math.PI / 180) * 4.3], 'The door frame', 1, 1.6); }
  return L;
});

// ---------- the well ----------
const W0 = [5, 15, 40, 100, 250, 600]; let wi = 1; const val = s => s.cut ? gemValue(s) : roughValue(s), pool = () => [...S.rough, ...S.stones];
function fall(L) { // they fall in one after another
  const I = G.cur, n = Math.min(12, L.length), tot = L.reduce((a, s) => a + stoneMana(s), 0), per = tot / n; for (const s of L) for (const B of [S.rough, S.stones]) { const i = B.indexOf(s); if (i >= 0) { B.splice(i, 1); break; } } S.mg.drops = (S.mg.drops || 0) + L.length; changed('stock'); drop(I, L.slice(0, n), per, tot);
}
function drop(I, L, per, tot) {
  I.view = { p: V3(0, 1.95, 1.05), at: V3(0, .55, 0), fov: 50 }; let i = 0, t = -.7; const F = []; I.sink = 1; A.push(dt => {
    t += dt; if (i < L.length && t > i * .16) { const s = L[i++], m = roughMesh(s.gem, s.seed || 1, { clarity: s.clarity ?? .8 }); m.scale.setScalar(.026 + .010 * Math.cbrt(s.ct || 1)); const a = Math.random() * 6.3, r = Math.random() * .36; m.position.set(Math.cos(a) * r, 1.62, Math.sin(a) * r); I.scene.add(m); F.push({ m, v: 0, w: 3 + Math.random() * 5 }); }
    for (const f of F) { if (f.end) continue; f.v -= 9.8 * dt; f.m.position.y += f.v * dt; f.m.rotation.x += f.w * dt; f.m.rotation.z += f.w * .7 * dt; if (f.m.position.y < I.pool.position.y - .01) { f.end = 1; f.m.removeFromParent(); f.m.geometry?.userData?.keep || f.m.geometry?.dispose?.(); pour(per); sfx('drip', .8); sfx('glint', .5); const q = f.m.position; for (let k = 0; k < 16; k++) { const a = k / 16 * 6.283; I.sparks.add(q.x, I.pool.position.y + .02, q.z, Math.cos(a) * .55, .5 + Math.random() * .5, Math.sin(a) * .55, { life: .8, size: .012, c: [1.8, 3.2, 5], grav: 2.2 }); } } }
    if (i < L.length || F.some(f => !f.end)) return false; if (I.sink) { I.sink = 0; t = 0; i = 99; sfx('charge', .5); toast(`${fmt(Math.round(tot))} mana. There are ${fmt(Math.round(S.mg.well))} in the well now.`, 'good', 4200); changed('own'); } if (t < 1.1) return false; I.view = null; G.save(); return true;
  });
}
function well() {
  sheet('The well', () => `${fmt(Math.floor(S.mg.well))} of ${fmt(S.mg.wellMax)} mana in it, and you have ${Math.floor(S.mg.mana)} of ${S.mg.max}`, draw => {
    const m = S.mg, room = wellRoom(), C = cheap(pool(), W0[wi]).sort((a, b) => val(a) - val(b)), L = []; let sum = 0; for (const s of C) { if (sum >= room) break; L.push(s); sum += stoneMana(s); } const one = pool().filter(s => !s.keep && !s.heart).sort((a, b) => val(a) - val(b)).slice(0, 36), need = m.max - m.mana; const f = el('i'); f.style.width = clamp(m.well / m.wellMax) * 100 + '%';
    return [el('div', 'meter mgw', f), el('div', 'acts', btn('Hold your hands in it', () => { const n = Math.round(drink()); sfx('charge', .6); toast(`You take ${n} mana out of the well.`, 'good', 3000); draw(); }, { pri: need > 3 && m.well >= 1, off: need < 1 || m.well < 1, note: need < 1 ? 'You’re as full as you can be' : m.well < 1 ? 'It’s empty' : `Takes ${Math.round(Math.min(need, m.well))} mana out of it` }), m.jar ? btn('Empty Oona’s jar into it', () => { close(true); S.mg.jar = 0; drop(G.cur, ['moonstone', 'amethyst', 'garnet', 'citrine', 'peridot', 'aquamarine', 'iolite', 'rosequartz', 'sunstone'].map((g, i) => ({ gem: g, seed: 11 + i * 7, ct: 3, clarity: .8 })), 260 / 9, 260); }, { pri: room >= 250, off: room < 250, note: room < 250 ? 'The well hasn’t got room for 260 mana' : 'Nine stones, about 260 mana' }) : null),
      h4('Drop in the cheap ones together'), el('div', 'tabs', W0.map((v, i) => btn(`Up to ${v}`, () => { wi = i; draw(); }, { cls: i === wi ? 'on' : '' }))), el('div', 'acts wide', btn(L.length ? `Drop in ${L.length === 1 ? 'one stone' : `${fmt(L.length)} stones`}: ${fmt(Math.round(sum))} mana` : room < 1 ? 'The well is full' : 'You have none that cheap', () => { close(true); fall(L); }, { pri: 1, off: !L.length || room < 1 })), el('p', 'note', 'The value is in crowns. Stones that one of your orders asks for are left out, and so is anything you have kept back at the stone mill.'),
      one.length ? h4('One at a time') : null, one.length ? grid(...one.map(s => kit.cell(s.cut ? pic.stone(s) : pic.rough(s), `${stoneMana(s)} mana`, `${s.ct} ct, worth ${fmt(Math.round(val(s)))}`, null, () => { if (wellRoom() < 1) return toast('The well is full.', '', 2400); close(true); fall([s]); }))) : null];
  }, { size: 'mid' });
}

// ---------- the tables ----------
const asks = e => Object.keys(QU).filter(k => !knows(k) && QU[k].ex.includes(e) && !res(k)[e]);
const MAKE = { flame: (k, ok, no) => new FlameBench({ salts: QU[k].salts, goal: QU[k].goal, onDone: ok, onCancel: no }), light: (k, ok, no) => new LightTable({ seed: 3 + S.day % 7, onDone: ok, onCancel: no }), sand: (k, ok, no) => new SandPlate({ fig: QU[k].fig, onDone: ok, onCancel: no }), sign: (k, ok, no) => new Sign({ pts: QU[k].sign, c: EL[QU[k].el].c, name: SP[k].n, onDone: ok, onCancel: no }) };
function run(k, e) {
  const c = QU[k].cost[e]; if (S.mg.well < c) { sfx('bad'); toast(`There isn’t enough mana in the well: it takes ${c}, and there are ${Math.floor(S.mg.well)}. Drop some stones into it first.`, 'bad', 6000); return; } close(true);
  stage((ok, no) => MAKE[e](k, ok, no), q => { S.mg.well -= c; const R = res(k), nw = !knows(k); R[e] = Math.max(R[e] || 0, Math.round(q * 100) / 100); if (e === 'sign') { learn(k); sfx('quest'); if (nw) toast(`${SP[k].n}: you know it now. Try it out in here!`, 'good', 8000); else toast(`${SP[k].n} is ${Math.round(strength(k) * 100)} out of 100 now.`, 'good', 5000); ready(G.cur); } else { toast(QU[k].got[e], 'good', 7000); if (answered(k)) setTimeout(() => toast('That was everything. You can write the sign for it now, at the notebook.', 'good', 8000), 2600); } changed('own'); G.save(); });
}
const ABOUT = { flame: 'A burner, a spoon and seven jars of salt. Every salt gives the flame a different colour.', light: 'A lamp, a prism and mirrors on a black table. You can take light apart here, and put it together again.', sand: 'A brass plate with sand on it. When you draw the bow along the edge, the plate sings and the sand moves.' };
function table(e) { const L = asks(e); sheet(AP[e], ABOUT[e], () => L.length ? [rows(...L.map(k => row(QU[k].q, 'One of the questions in the notebook', `${QU[k].cost[e]} mana`, btn('Begin', () => run(k, e), { pri: 1 })))), el('p', 'note', `The mana comes out of the well. There are ${fmt(Math.floor(S.mg.well))} in it.`)] : [el('p', '', 'None of the questions in the notebook needs it at the moment.')], { size: 'small' }); }

// ---------- the notebook ----------
let tab = null; const signImg = k => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.drawImage(Cast.signTex(k).image, 0, 0, 128, 128); return c; };
function book() {
  const Q = () => Object.keys(QU).filter(k => !knows(k)); if (!tab || (tab !== 'own' && !Q().includes(tab))) tab = Q()[0] || 'own';
  sheet('The notebook', () => `There are ${fmt(Math.floor(S.mg.well))} mana in the well`, draw => {
    const T = kit.tabs([...Q().map(k => [k, QU[k].q]), ['own', 'What you can do']], tab, k => { tab = k; draw(); }); if (tab === 'own') return [T, grid(...list().map(k => { const s = SP[k], c = kit.cell(signImg(k), s.n, `${s.b} ${s.w}`, null, null, 'spellc'), go = el('div', 'acts', S.mg.eq === k ? el('span', 'note', 'Ready to be cast') : btn('Keep it ready', () => { S.mg.eq = k; draw(); }), QU[k] ? btn('Write the sign again', () => run(k, 'sign'), { note: `${QU[k].cost.sign} mana` }) : null); c.append(el('small', 'v', `${s.cost} mana${QU[k] ? `, strength ${Math.round((S.mg.q[k] || 0) * 100)} of 100` : ''}`), go); return c; })), Q().length ? null : el('p', 'note', 'You have answered both of her questions. The next pages are empty.')];
    const q = QU[tab], R = res(tab), k = tab; return [T, el('div', 'letter hand', ...q.page.map(p => el('p', '', p))), rows(...q.ex.map(e => row(AP[e], R[e] ? q.got[e] : 'Not tried yet', R[e] ? `${Math.round(R[e] * 100)}` : `${q.cost[e]} mana`, R[e] ? null : btn('Try it', () => run(k, e), { pri: 1 }))), row('The sign', answered(k) ? 'One line with silver ink, without letting go' : 'You need the other answers first', `${q.cost.sign} mana`, btn('Write it', () => run(k, 'sign'), { pri: answered(k), off: !answered(k) })))];
  }, { size: 'mid' });
}

// ---------- the first time ----------
const HEARTH = V3(-RI.R + .55, .55, 0);
function ready(I) { if (!I) return; I.boltTo = knows('bolt') && !res('bolt').cast ? HEARTH.clone() : null; }
function first(k, I) {
  if (!QU[k] || res(k).cast || !knows(k)) return; res(k).cast = S.day; const end = () => { I.boltTo = null; note(SP[k].n, QU[k].first, () => { if (S.sq.page1 === 0) advance('page1', null, 'The notebook'); G.save(); }); };
  if (k === 'glimmer') { let t = 0; const P = [[1.2, V3(-3.5, .85, .1)], [2.6, V3(-1.3, 1.2, -1.3)], [3.3, V3(1.3, 1.1, -1.2)], [4.0, V3(1.3, 1.1, 1.3)], [4.7, V3(-1.1, 1.2, 1.4)]]; A.push(dt => { t += dt; const g = Cast.glim(); if (!g) return true; if (t > .8 && t < 5.5) g.at = P.reduce((a, [q, v]) => t > q - .4 ? v : a, P[0][1]); else g.at = null; if (Math.random() < dt * .8) sfx('chirp', .3); if (t < 7) return false; end(); return true; }); }
  if (k === 'bolt') I.onBolt = () => { I.onBolt = null; sfx('boom', .8); setTimeout(() => sfx('glint'), 250); let t = 0; const F = I.fires0?.[0]; for (let i = 0; i < 70; i++) I.sparks.add(HEARTH.x + .2, .5 + Math.random() * .6, (Math.random() - .5) * .9, Math.random() * 2.4, 1 + Math.random() * 3, (Math.random() - .5) * 1.6, { life: 1.1, size: .016, c: [8, 3, .6], grav: 3 }); A.push(dt => { t += dt; if (F) { F.k = lerp(34, 7, clamp(t / 1.6)); for (const [i, m] of F.L.entries()) m.scale.multiplyScalar(1 + 2.2 * Math.max(0, 1 - t / 1.4) * (1 + .1 * i)); } if (t < 2.1) return false; end(); return true; }); };
}

export function morning(L) { if (gone('sb') && !S.mg?.key) { give(); L.push('Oona Merrit has pushed an envelope under the door. There is an old key in it, and a note: “For the round house. I’m glad that it’s you.”'); } if (S.mg?.key) S.mg.mana = S.mg.max; }

export function bind(g) {
  G = g; SB.end = give;
  Town.annex.round = { arrive: () => { if (at(0)) advance('round', null, 'The round house'); }, use: () => { }, bye: '', name: () => S.mg?.key ? 'Go into the round house' : 'Look at the old round house', door: () => { if (S.mg?.key || gone('sb')) { if (!S.mg?.key) give(); G.toRoom('round'); } else note('The round house', ['Nobody has lived here for a very long time. The roof has fallen in on one side, and there’s a bar across the door.']); return true; } };
  Cast.hooks.cast = (k, c) => { if (c.def?.id === 'round') first(k, c); };
  ROUND.hook = {
    enter(I) { A = []; I.view = null; I.magic = begun() && (S.sq?.round === 'done' || S.sq?.round >= 3) ? 1 : 0; for (const f of ['well', 'roof', 'win', 'hearth', 's0', 's1', 's2', 's3', 's4', 'brk']) { I.O[f].position.set(0, 0, 0); I.O[f].scale.set(1, 1, 1); } if (S.mg?.lit > 0 && S.mg.lit < 4) { S.mg.lit = 4; ROUND.sync(I); if (at(3)) setTimeout(() => at(3) && advance('round', null, 'The fireplace'), 900); } wicks(I); ready(I); },
    tick(I, dt) { if (A.length) A = A.filter(f => !f(dt)); if (!I.magic && at(3)) { I.magic = 1; wicks(I); } },
  };
}
function wicks(I) { I.wicks = S.mg?.key && !S.mg.lit ? [{ p: HEARTH.clone(), on: 0, light: () => { S.mg.lit = 1; ROUND.sync(I); sfx('burst', .5); for (let i = 1; i < 4; i++) setTimeout(() => { S.mg.lit = i + 1; if (G.cur === I) { ROUND.sync(I); sfx('ignite', .6); const p = I.lampP[i - 1]; for (let k = 0; k < 14; k++) I.sparks.add(p.x, p.y, p.z, (Math.random() - .5) * .6, Math.random() * .7, (Math.random() - .5) * .6, { life: .7, size: .012, c: [8, 4, 1.2] }); } }, 900 + i * 750); setTimeout(() => { if (G.cur === I && at(3)) advance('round', null, 'The fireplace'); }, 4600); } }] : []; }
void changed; void written; void SP;
