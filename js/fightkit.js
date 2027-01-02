// What you take into a dungeon where there is nothing to dig: a weapon, a second one on your back, a shield, a flask, and a belt with four places.
// S.kit = { b: [what hangs on the belt, in its four places], no: { kind: taken off by hand }, th: { kind: how many you own }, seen }
// Ordinary salves ('salve') have a place of their own on the belt, in front of those four. The flask is not on the belt: it has a key and a button to itself.
import { THREE, V3, clamp, input } from './core.js';
import { S, changed } from './state.js';
import { el, btn, toast, crowns } from './ui.js';
import { sfx } from './audio.js';
import { sk } from './skills.js';
import * as Tins from './tins.js'; import * as Bt from './bottles.js';
import { isBow } from './longbow.js';
import { fighting, worn, swapArms, two, put, fitsIn } from './wear.js'; import { DESIGNS } from './designs.js';

export const kit = () => { const k = S.kit ||= {}; k.b ||= []; k.th ||= {}; return k; };

// ---------- things to throw ----------
// v: what one costs at Wren's, for each rung of the rope. n: how it is called, in the plural as well
export const THROW = {
  fire: { n: 'Fire flask', ns: 'fire flasks', v: 60, c: [7, 2.6, .5], d: 'It bursts where it lands and burns for six seconds. Everything that stands in it burns with it, and so do you.' },
  bang: { n: 'Thunder pot', ns: 'thunder pots', v: 90, c: [7, 6, 3], d: 'A bang that knocks everything within three steps off balance.' },
  frost: { n: 'Frost bottle', ns: 'frost bottles', v: 75, c: [1.4, 4, 7], d: 'Whatever is standing there moves at half its speed for eight seconds.' },
  lure: { n: 'Rattling mouse', ns: 'rattling mice', v: 50, c: [5, 5, 4], d: 'It runs about and rattles, and for seven seconds they go after it instead of you.' },
};
const TK = Object.keys(THROW), MAXB = 4, MOST = () => 5 + 2 * sk('bthrow') + (worn().belt?.it?.heir === 'drawer9' ? 2 : 0);
const PB = k => k?.startsWith('p:') ? k.slice(2) : '', { kit9 } = Tins; /* one of your own potions (pofx.js) */ const GB = k => k?.startsWith('g:') ? k.slice(2) : ''; /* a bottle of your own (bottles.js) */
const SV = 'salve'; export const owned = k => !k ? 0 : k === SV ? S.nt?.salve || 0 : PB(k) ? kit9.n(PB(k)) : GB(k) ? Bt.count(GB(k)) : TIN(k) ? S.nt?.fs?.[TIN(k)] || 0 : kit().th[k] || 0, TIN = k => k?.startsWith('t:') ? k.slice(2) : '', nameOf = k => k === SV ? 'Salve' : PB(k) ? kit9.name(PB(k)) : GB(k) ? Bt.nameOf(GB(k)) : TIN(k) ? Tins.TIN[TIN(k)].n : THROW[k].n;
// What is on the belt, place by place: the salves first, then the four others. Nothing ever moves along by itself, so a key always means the same thing in a fight
export const places = () => [SV, ...Array.from({ length: MAXB }, (_, i) => kit().b[i] || null)];
// Hangs something new on the belt: in a free place, or where something has been used up
export const hang = k => { const b = kit().b; if (b.includes(k)) return true; let i = b.findIndex(q => !q); if (i < 0) i = b.length < MAXB ? b.length : b.findIndex(q => !(owned(q) > 0)); if (i < 0) return false; b[i] = k; return true; }; const potions = () => { for (const k of kit9.kinds()) if (owned('p:' + k) > 0 && !kit().no?.['p:' + k]) hang('p:' + k); }; /* your own potions hang themselves up */ Tins.hooks.hang = k => hang('t:' + k); Bt.hooks.hang = hang;
const settle = () => { const K = kit(); potions(); if (K.v) return; K.v = 1; for (const k of Tins.kinds()) hang('t:' + k); }; // older games: the salves from your best plants used to come out of the flask's button
export function gain(k, n = 1) { const T = kit().th, was = T[k] || 0; T[k] = Math.min(MOST(), was + n); if (T[k] > was) hang(k); changed('wear'); return T[k] - was; }
export const any = () => TK[Math.floor(Math.random() * TK.length)], line = (k, n) => n > 1 ? `${n} ${THROW[k].ns}` : `a ${THROW[k].n.toLowerCase()}`;
// What it does, in a sentence or two
export const about = k => k === SV ? 'It heals you, about as much as a good sip from your flask.' : PB(k) ? kit9.about?.(PB(k)) || '' : GB(k) ? Bt.FILL[GB(k)].d(Bt.strong(GB(k))) : TIN(k) ? `${Tins.TIN[TIN(k)].h ? 'It heals you. ' : ''}${Tins.TIN[TIN(k)].d}` : THROW[k].d;
// What is still working on you, and until when: one line for everything that can run
const runs = F => { const q = F.po || {}; return { tin: F.tin?.t || 0, stone: q.stone || 0, swift: q.swift || 0, ox: q.ox || 0, thorn: q.thorn || 0, oil: q.oilT || 0, slow: F.m.beasts?.slow || 0 }; };
// How much of it is left, from 1 to 0, for something from the belt that you have used (hotbar.js)
export const running = (F, k) => { const q = F.run9?.[k], t = F.m.t; if (!q) return 0; if (t >= q.b || runs(F)[q.s] !== q.b) { delete F.run9[k]; return 0; } return (q.b - t) / Math.max(.1, q.b - q.a); };
// i: which place on the belt, 0 for the salves
export function use(F, i = 0) {
  const m = F.m, k = places()[i]; if (F.out || m.t < (F.belT || 0)) return; if (!k) { sfx('tick'); toast('There’s nothing in that place on your belt.', '', 1800); return; } if (k !== SV && !(owned(k) > 0)) { sfx('tick'); toast(`You have no ${nameOf(k).toLowerCase()} left.`, '', 1800); return; }
  const a = runs(F); go(F, k); const b = runs(F); for (const s in b) if (b[s] > m.t && b[s] !== a[s]) (F.run9 ||= {})[k] = { s, a: m.t, b: b[s] };
}



// ---------- one of them, on its way ----------
const G1 = {}; export const ball = k => { if (PB(k)) return kit9.ball(PB(k)); if (GB(k)) { const c = Bt.colour(GB(k)), g = new THREE.Group(), M = G1[k] ||= new THREE.MeshBasicMaterial({ color: new THREE.Color(...c.map(v => v * .4)), transparent: true, opacity: .85 }); for (let i = 0; i < 7; i++) { const b = new THREE.Mesh(new THREE.SphereGeometry(i ? .014 + Math.random() * .016 : .052, 12, 10), M); if (i) b.position.set((Math.random() - .5) * .16, (Math.random() - .5) * .16, (Math.random() - .5) * .16); g.add(b); } return g; } const T = THROW[k], g = new THREE.Group(), M = G1[k] ||= { b: new THREE.MeshStandardMaterial({ color: { fire: 0x7a2a14, bang: 0x3a342c, frost: 0x4f7f96, lure: 0x8a7a58 }[k], roughness: .3, metalness: k === 'lure' ? .7 : .1, transparent: k === 'frost' || k === 'fire', opacity: .86 }), c: new THREE.MeshBasicMaterial({ color: new THREE.Color(...T.c.map(v => v * .5)) }), k: new THREE.MeshStandardMaterial({ color: 0x6a4a2c, roughness: .8 }) }; if (k === 'lure') { const b = new THREE.Mesh(new THREE.SphereGeometry(.075, 16, 12).scale(.8, .72, 1.35), M.b); g.add(b); for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(.03, 10, 8).scale(1, 1, .35), M.b); e.position.set(s * .038, .05, .06); g.add(e); const w = new THREE.Mesh(new THREE.CylinderGeometry(.028, .028, .014, 14).rotateZ(Math.PI / 2), M.k); w.position.set(s * .06, -.045, -.02); g.add(w); } const t = new THREE.Mesh(new THREE.TorusGeometry(.03, .006, 6, 14), M.c); t.position.set(0, .02, -.12); g.add(t); g.key = t; } else { const b = new THREE.Mesh(k === 'bang' ? new THREE.SphereGeometry(.085, 18, 14) : new THREE.SphereGeometry(.078, 18, 14).scale(1, 1.1, 1), M.b), i = new THREE.Mesh(new THREE.SphereGeometry(.045, 12, 10), M.c), n = new THREE.Mesh(new THREE.CylinderGeometry(.022, .03, .06, 12), k === 'bang' ? M.k : M.b), c = new THREE.Mesh(new THREE.CylinderGeometry(.02, .017, .03, 10), M.k); n.position.y = .1; c.position.y = .14; g.add(b, n, c); if (k !== 'bang') g.add(i); } return g; };
function go(F, k) {
  const m = F.m, q = { k }; F.belT = m.t + .7; if (q.k === SV) { F.salve(null, 1); return; } if (TIN(q.k)) { F.salve(TIN(q.k)); return; } const pb = PB(q.k), o9 = pb && kit9.ball(pb), r9 = pb ? kit9.use(F, pb) : null; if (pb && !r9) return; const v9 = 11 * (r9?.far || 1), gb = GB(q.k); if (gb && Bt.FILL[gb].sip) { Bt.sip(F, gb); return; }
  const T = kit().th, gs = gb ? Bt.take(gb) : 0; if (gb || pb) { /* the bottle stays on the belt */ } else if (F.o.heir?.('chaffr') && Math.random() < 1 / 3) toast('One of them stays on your belt.', 'good', 1800); else T[q.k]--; if (!gb && !pb && T[q.k] <= 0) delete T[q.k]; changed('wear'); const c = m.camera, d = V3(0, 0, -1).applyQuaternion(c.quaternion), o = o9 || ball(q.k), p = c.position.clone().addScaledVector(d, .5).add(V3(0, -.12, 0)); if (F.lock) { const b = F.lock, e = V3(b.p.x, b.p.y + .3, b.p.z).sub(p), l = Math.hypot(e.x, e.z), t = l / v9; d.set(e.x / t / v9, (e.y + 4.9 * t * t) / t / v9, e.z / t / v9); } else d.y += .16; o.position.copy(p); m.scene.add(o); (m.flung ||= []).push({ o, k: q.k, s: gs, w: r9, v: d.multiplyScalar(v9), t: 0 }); sfx('swish');
}
export function tick(F, dt) {
  const m = F.m, B = m.beasts; if (m.bfx) Bt.tick(m, dt); if (!m.flung && !m.blaze) return;
  if (m.flung) m.flung = m.flung.filter(q => {
    const p = q.o.position; q.t += dt; if (q.run) { /* the mouse, on the floor */ q.a += (Math.random() - .5) * dt * 9; const x = p.x + Math.sin(q.a) * dt * 2.4, z = p.z + Math.cos(q.a) * dt * 2.4; if (m.d(x, p.y + .2, z) < -.2) { p.x = x; p.z = z; } else q.a += 2.2; q.o.rotation.y = q.a; if (q.o.key) q.o.key.rotation.z += dt * 12; if ((q.s = (q.s || 0) - dt) < 0) { q.s = .22; sfx('tick', .5); } if (B?.lure) B.lure.p.copy(p); if (q.t > 7) { m.scene.remove(q.o); return false; } return true; }
    q.v.y -= 9.8 * dt; p.addScaledVector(q.v, dt); q.o.rotation.x += dt * 9; const hit = B?.L.find(b => !b.gone && b.st !== 'dead' && !b.hid && Math.hypot(b.p.x - p.x, b.p.z - p.z) < b.r + .2 && p.y > b.p.y - .1 && p.y < b.p.y + (b.tall ? 1.9 * b.s : (b.fly || 0) + 1)), y = m.floorY(p.x, p.y + .5, p.z); if (!hit && m.d(p.x, p.y, p.z) < -.03 && p.y > y + .07 && q.t < 4) return true; if (p.y < y + .07) p.y = y + .07; burst(F, q, p.clone(), y); if (q.run) return true; m.scene.remove(q.o); return false; });
  if (m.blaze) m.blaze = m.blaze.filter(q => { q.t += dt; const k = Math.min(1, q.t / .25) * clamp((6 - q.t) / .8); for (let i = 0; i < 2; i++) if (Math.random() < dt * 60 * k) { const a = Math.random() * 6.3, r = Math.sqrt(Math.random()) * 1.7; m.sparks.add(q.p.x + Math.cos(a) * r, q.p.y + .05, q.p.z + Math.sin(a) * r, 0, 1.2 + Math.random(), 0, { life: .7, size: .05, c: [7, 2.4, .5], drag: 1 }); } if ((q.n = (q.n || 0) - dt) < 0) { q.n = .5; for (const b of B?.L || []) if (!b.gone && b.st !== 'dead' && b.st !== 'sit' && !b.hid && Math.hypot(b.p.x - q.p.x, b.p.z - q.p.z) < 1.8 + b.r && Math.abs(b.p.y - q.p.y) < 1.6) { b.hp -= F.power() * .28 * (q.k || 1) * (b.chill || 1); b.jolt = .6; if (b.hp <= 0) B.kill(b); else if (b.st === 'stand' || b.st === 'roam') B.wake(b); } if (Math.hypot(m.w.pos.x - q.p.x, m.w.pos.z - q.p.z) < 1.5 && Math.abs(m.w.pos.y - q.p.y) < 1) F.hurt(F.max * .05 * (q.me || 1), null); } if (q.t < 6) return true; return false; });
}
function burst(F, q, p, y) {
  const m = F.m, B = m.beasts, near = r => (B?.L || []).filter(b => !b.gone && !b.hid && !['dead', 'sit', 'chest', 'tame'].includes(b.st) && Math.hypot(b.p.x - p.x, b.p.z - p.z) < r + b.r && Math.abs(b.p.y - p.y) < 2.4), gb = GB(q.k), T = PB(q.k) ? { c: kit9.col(PB(q.k)) } : gb ? { c: Bt.colour(gb) } : THROW[q.k];
  if (q.k === 'lure') { q.run = 1; q.t = 0; q.a = Math.random() * 6; q.o.rotation.set(0, q.a, 0); q.o.position.set(p.x, y + .075, p.z); if (B) { B.lure = { p: p.clone(), t: m.t + 7, n: 6 }; } return; }
  sfx('shard'); for (let i = 0; i < 26; i++) m.sparks.add(p.x, p.y + .1, p.z, (Math.random() - .5) * 5, Math.random() * 3.4, (Math.random() - .5) * 5, { life: .7, size: .03, c: T.c, grav: 6 });
  if (PB(q.k)) return kit9.burst(F, q, p, y, near); if (gb) return Bt.splash(F, q, p, y, near, V3);
  if (q.k === 'fire') { sfx('ignite'); sfx('burst'); (m.blaze ||= []).push({ p: V3(p.x, y, p.z), t: 0 }); }
  if (q.k === 'bang') { sfx('boom2'); m.kick = 1; for (const b of near(3)) { b.jolt = 1; if (b.st === 'stand' || b.st === 'roam') B.wake(b); else if (b.big || b.boss || b.k === 'king') B.shaken?.(b, .5) ?? (b.stun = (b.stun || 0) + .5); else if (b.st !== 'dazed' && b.k !== 'moth') B.daze(b, 1); } }
  if (q.k === 'frost') { sfx('gem', .6); for (let i = 0; i < 30; i++) { const a = i / 30 * 6.283; m.dust.add(p.x + Math.cos(a) * .4, y + .15, p.z + Math.sin(a) * .4, Math.cos(a) * 3, .3, Math.sin(a) * 3, { life: 1.1, size: .16, size1: .7, c: [.75, .9, 1], a: .4, drag: 2.6 }); } for (const b of near(2.6)) { b.cold = m.t + 8; b.ck = b.big || b.boss ? .3 : .5; if (b.st === 'stand' || b.st === 'roam') B.wake(b); } }
}

// ---------- the flask ----------
// Three sips, only where there are halls to fight in. It is full again on every new floor and at every place where you can sit down
export const SIPS = () => 3 + sk('sips') + (S.kit?.sip || 0) + (S.up?.dflask || 0);
export const fill = (F, k = 0) => { settle(); F.sips = F.sipX = SIPS() + k; };

// ---------- the old sword by the door ----------
let LOAN = null; const loan = () => LOAN ||= { id: 'loan', design: 'sword', comp: { fe: 1 }, q: .36, wt: 900, gems: [], loan: 1, by: 'nobody', nm: 'An old sword' };
// A real one, that belongs to you: it hangs on the rack in the lantern house, or leans next to a door when you turn up with nothing at all
const weapons = () => S.items.filter(i => fitsIn(i.design, 'weapon')).sort((a, b) => blow9(b) - blow9(a)), blow9 = it => { try { return fighting(it).blow || 0; } catch { return 0; } };
export const bare = () => !worn().weapon?.it && !worn().weapon2?.it;
export function oldSword(nm = 'An old sword') { const it = { id: S.id++, design: 'sword', comp: { fe: 1 }, q: .36, wt: 900, gems: [], skip: [], by: 'nobody', nm, old9: 1 }; S.items.push(it); changed('stock'); return it; }
const wear9 = it => { put(it, 'weapon'); changed('wear'); sfx('set'); };
export function rackSword(P, close, done = () => { }) { // in the lantern house
  S.q.f.sw9 = 1; const mine = S.hm === 'delve', it = oldSword(mine ? 'Edric Vale’s sword' : 'The old sword from the rack'); sfx('snap');
  P.sheet(it.nm, 'It’s yours now', () => [el('p', '', 'It’s heavy, and it isn’t pretty. There are notches in the blade, but somebody has sharpened it not very long ago.'), el('p', 'note', worn().weapon?.it ? 'You already have a weapon in your hand. If you put this one on, the other one goes back to your things.' : 'You need a weapon in your hand before you go down. If you don’t put it on now, it’s with your things, and you can do it later at this rack or at your wardrobe.'), el('div', 'acts', btn('Put it on', () => { close(true); wear9(it); toast(`${it.nm} is in your hand now. It comes out by itself when something attacks you.`, 'good', 6000); done(); }, { pri: 1, key: 'E', code: 'KeyE' }), btn('Not now', () => { close(true); done(); }))], { size: 'small' });
}
// Nobody goes in with empty hands
export function guard(P, close, choose, go) {
  if (!bare()) return go(); const L = weapons();
  P.sheet('You have nothing in your hand', 'You need a weapon down there', () => [el('p', '', L.length ? `You have ${L.length > 1 ? `${L.length} weapons` : 'a weapon'} with your things, but you haven’t put ${L.length > 1 ? 'one' : 'it'} on.` : 'There’s an old sword leaning next to the door. It’s notched and heavy, but it’s better than nothing. You can keep it.'),
    el('div', 'acts', L.length ? btn(`Put on ${name9(L[0])}`, () => { close(true); wear9(L[0]); go(); }, { pri: 1, key: 'E', code: 'KeyE' }) : btn('Take it, and put it on', () => { close(true); wear9(oldSword()); go(); }, { pri: 1, key: 'E', code: 'KeyE' }), L.length > 1 ? btn('Choose another one', () => choose()) : null, btn('Stay here', () => close()))], { size: 'small' });
}
const name9 = it => (it.nm || '').trim() || `the ${(DESIGNS[it.design]?.name || 'weapon').toLowerCase()}`;
export const shoots = it => it && (it.design === 'crossbow' || isBow(it.design) || it.design === 'wdlongbow' || it.design === 'wdrecurve');
// Which weapon it is going to be: the one in your hand, unless it shoots and there is nothing left to shoot with
export function arms(m) { const a = worn().weapon?.it, b = worn().weapon2?.it, has = it => it && (!shoots(it) || ammo(it) > 0 || m?.stuckN > 0); return fighting(has(a) ? undefined : has(b) ? b : loan()); }
// The weapons you have with you, always in the same order, whichever of them is in your hand
export const sides = m => { const h = m.beasts?.F.o.arms?.w, L = [worn().weapon?.it, worn().weapon2?.it].filter(Boolean); m.wp9 ||= L.map(i => i.id); L.sort((a, b) => m.wp9.indexOf(a.id) - m.wp9.indexOf(b.id)); return h && !L.some(i => i.id === h.id) ? [h, ...L].slice(0, 2) : L; };
export const ammo = it => it.design === 'crossbow' ? S.xb?.n || 0 : (S.xb?.a || 0);
export const others = () => !!worn().weapon2?.it;
export function change(m) { const F = m.beasts?.F; if (!F || m.t < (F.chT || 0)) return; if (!others()) { sfx('tick'); toast('You only have the one weapon with you. You can carry a second one on your back.', '', 2600); return; } F.chT = m.t + .45; swapArms(); m.rearm(arms(m)); F.fresh2 = m.t + 2.2; sfx('swish'); }

// ---------- at the door ----------
export function doorRows(P, name, draw, dress, dig = 0) {
  settle(); const w = worn(), sips = `Your flask is full: ${SIPS()} sips. It\u2019s full again on every new floor and at every stove.`, r = (t, it, none) => P.row(t, it ? name(it) : none, null, el('span')), L = [w.weapon?.it ? r('In your hand', w.weapon.it, '') : P.row('In your hand', weapons().length ? 'Nothing. You have a weapon with your things.' : 'Nothing. There’s an old sword leaning next to the door.', null, btn(weapons().length ? 'Put it on' : 'Take it', () => { wear9(weapons()[0] || oldSword()); draw(); }, { pri: 1 })), r('On your back', w.weapon2?.it, 'Nothing. A second weapon would fit there, and you can change over in the middle of a fight.'), r('On your arm', w.shield?.it, w.weapon && two(w.weapon.it.design) ? 'Nothing, because your weapon needs both hands.' : 'No shield')];

  return [...Bt.rows(P, draw), P.h4('What you take with you'), P.rows(...L), el('div', 'acts', btn('Change your arms', dress)), ...beltRows(P, draw), el('p', 'note', dig ? `${sips} Your pickaxe and your chisel come along, because there is rock in there. You can take them into your hand at any time.` : `${sips} Your pick, your chisel and everything else for digging stay up here, because there is nothing to dig in there.`)];
}
// Your belt, place by place, and what else you could hang on it. At the door, and in your bag while you are down there
export function beltRows(P, draw) {
  const K = kit(), b = K.b, key = (i, t) => input.touch ? t : el('span', 'bk9', el('kbd', '', String(i + 3)), t), redo = s => { changed('wear'); sfx(s); draw(); }, nS = owned(SV);
  const rest = [...TK.filter(k => owned(k)), ...Tins.kinds().map(k => 't:' + k), ...Bt.kinds().map(k => 'g:' + k), ...kit9.kinds().map(k => 'p:' + k)].filter(k => owned(k) > 0 && !b.includes(k));
  const L = places().map((k, i) => !k ? P.row(key(i, 'An empty place')) : P.row(key(i, `${nameOf(k)}${owned(k) > 0 ? `, ${owned(k)}` : ''}`), owned(k) > 0 ? about(k) : i ? 'You have none left.' : 'You have none. Wren sells them at the head of the shaft.', null, i ? el('div', 'acts kit', i > 1 ? btn('Move it up', () => { b[i - 1] = b[i - 2] || null; b[i - 2] = k; redo('tick'); }) : null, btn('Take it off', () => { b[i - 1] = null; (K.no ||= {})[k] = 1; redo('set'); })) : el('span')));
  return [P.h4('Your belt'), P.rows(...L), rest.length ? P.h4('Not on your belt') : null, rest.length ? P.rows(...rest.map(k => P.row(`${nameOf(k)}, ${owned(k)}`, about(k), null, btn('Hang it up', () => { if (!hang(k)) { sfx('tick'); return toast('All four places on your belt are taken. Take something off first.', 'bad', 2600); } if (K.no) delete K.no[k]; redo('set'); })))) : nS || b.some(k => owned(k) > 0) ? null : el('p', 'note', 'You have nothing to hang on it yet. Wren sells things to throw at the head of the shaft, and you find some of them down there.')].filter(Boolean);
}
// At the head of the shaft
export function shopRows(P, rung, draw) { const T = kit().th, most = MOST(); return [...Bt.rows(P, draw), P.h4('To throw'), el('p', 'note', 'These are for the dungeons. They hang on your belt there, next to your salves.'), P.rows(...TK.map(k => { const c = Math.round(THROW[k].v * [1, 1, 2, 4, 8, 14, 22, 30][Math.min(7, rung)]), full = (T[k] || 0) >= most; return P.row(`${THROW[k].n}${T[k] ? `, ${T[k]}` : ''}`, `${THROW[k].d} You can carry ${most}.`, null, P.buy(c, () => { gain(k); sfx('set'); draw(); }, { off: full, t: full ? 'You can\u2019t carry any more of these' : `Buy one, ${crowns(c)}` })); }))]; }