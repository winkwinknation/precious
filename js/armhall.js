// The delver's armoury: every weapon and every piece of armour that you own really hangs, stands or lies in here, and so do the heirlooms that nobody is wearing. There's only so much room (state.js, armsMax). Whatever doesn't fit stays in your bag.
// The room itself is built in h_delve.js from SIZE. This file knows where things go, puts them there one by one, and has the window with the list.
import { THREE, PI } from './core.js';
import { S, UP, onChange, changed, earn, armsIn, armsMax, armsOver, itemName, itemValue, DESIGNS, pay } from './state.js';
import { el, btn, toast, crowns, modal } from './ui.js';
import { light } from './tex.js';
import { armsMesh, LOW, U } from './smithy.js';
import { armsSlot, isArms, isTool } from './arms.js';
import { isBow } from './longbow.js';
import { hooks, put, slotOf, armsLines, worn } from './wear.js';
import { itemGroup } from './designs.js';
import { wparts } from './joins.js';
import { standFor } from './piles.js';
import { sfx } from './audio.js';
import * as P from './panels.js';

const R9 = PI / 180;
// How large the room is at each level. w runs along the wall of the shaft, d away from it
export const SIZE = [{ w: 4.6, d: 3.6, h: 2.44 }, { w: 4.8, d: 4.8, h: 2.44 }, { w: 5.2, d: 6.2, h: 2.46 }, { w: 5.6, d: 8.0, h: 2.46 }];
export const lv = () => Math.min(SIZE.length - 1, S?.up?.darms || 0), built = () => !!S?.hs?.delve?.st?.arms, size = () => SIZE[lv()];
export const ISLE = [0, 0, 2.7, 4.5]; // a rack with two sides in the middle of the larger rooms: how long it is, from 1.5 on
export const STEP = { weapon: .165, small: .43 }, ROWS = [.36, .95, 1.52], HI = [.40, .96];
// The table for the precious things, between the rope and the armour stand: where its middle is, and how wide it is
export const table = q => { const W = q.w / 2; return { u: .1, w: Math.min(1.5, 2 * W - 3.6) }; };

// ---------- the places: [u, y, v, the way it faces] ----------
function places(q, l) {
  const W = q.w / 2, D = q.d, wp = [], sm = [], sh = [], tb = []; for (const [u, o] of [[-W + .12, 0], [-W + .29, .08]]) for (let v = .62 + o; v <= D - .62; v += STEP.weapon) wp.push([u, .05, v, PI / 2]);
  for (const y of [ROWS[1], ROWS[0], ROWS[2]]) for (let v = .64; v <= D - .58; v += STEP.small) sm.push([W - .22, y, v, -PI / 2]);
  if (ISLE[l]) for (const y of [HI[1], HI[0]]) for (const s of [-1, 1]) for (let v = 1.5 + .22; v <= 1.5 + ISLE[l] - .2; v += STEP.small) sm.push([s * .2, y, v, s * PI / 2]);
  for (const y of [1.44, .60]) for (let u = .98; u < W - .58; u += .61) for (const s of [-1, 1]) sh.push([s * u, y, .05, 0]);
  const t = table(q), n = Math.floor(t.w / .19); for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) tb.push([t.u - t.w / 2 + (i + .5) * t.w / n, .815 + j * .07, D - .50 + j * .15, PI]);
  return { wp, sm, sh, tb };
}
// In the room for your finds: between the small things that you've kept yourself
function niches(q) {
  const L = [], c = [[-q.w / 2 + .3, 1.9], [q.w / 2 - .3, 1.2]]; for (const y of [.822, 1.548]) for (let w = 0; w < 3; w++) for (const u of [-.48, .24, -.24, .48, .96, -.96]) { const [x, z] = w === 0 ? [-q.w / 2 + .23, q.d / 2 + .1 + u] : w === 1 ? [q.w / 2 - .23, q.d / 2 + .1 - u] : [u, q.d - .23]; if (y < 1 && c.some(k => Math.hypot(k[0] - x, k[1] - z) < .15)) continue; L.push([x, y, z, [PI / 2, -PI / 2, PI][w]]); } return L;
}

// ---------- the things ----------
const isLong = it => ['weapon', 'axe'].includes(armsSlot(it.design)) || !!isTool(it.design) || isBow(it.design), heirs = () => (hooks.own?.() || []).filter(i => i.heir && !i.pet), fight = it => isArms(it.design) || isBow(it.design), ORD = { head: 0, body: 1, arms: 2, hands: 3, thighs: 4, feet: 5 };
const old9 = o => ({ design: o.d, comp: { ...o.c }, q: .3, gems: [], melee: null, skip: ['file', 'polish'], sc: {}, id: 'o:' + o.i, day: 0 }); // broken, without its stones
const bx = new THREE.Box3(), v3 = new THREE.Vector3();
export const fit = (m, w, h, d) => { const g = new THREE.Group(); m.updateMatrixWorld(true); bx.setFromObject(m); bx.getSize(v3); const k = Math.min(1, w / Math.max(v3.x, .01), h / Math.max(v3.y, .01), d / Math.max(v3.z, .01)); m.scale.multiplyScalar(k); m.updateMatrixWorld(true); bx.setFromObject(m); m.position.set(m.position.x - (bx.min.x + bx.max.x) / 2, m.position.y - bx.min.y, m.position.z - (bx.min.z + bx.max.z) / 2); g.add(m); return g; };
export function make(it, how, hw) {
  if (how === 'wp') { let m; if (isBow(it.design)) { m = itemGroup(it, {}); m.scale.setScalar(1 / wparts(it.design).U); m.rotation.y = PI / 2; } else m = armsMesh(it); const g = new THREE.Group(); m.updateMatrixWorld(true); bx.setFromObject(m); const k = Math.min(1, (hw - .08) / Math.max(.1, bx.max.y - bx.min.y)); m.scale.multiplyScalar(k); m.position.y = -bx.min.y * k; if (it.design === 'crossbow') m.rotation.y = .9; g.add(m); g.rotation.x = -.045; const q = new THREE.Group(); q.add(g); return q; }
  if (how === 'sh') { const g = fit(armsMesh(it), .58, .76, .4), q = new THREE.Group(); bx.setFromObject(g); g.position.y = -(bx.max.y - bx.min.y) / 2; g.position.z = -bx.min.z; q.add(g); q.rotation.order = 'YXZ'; return q; }
  if (how === 'sm') return fit(armsMesh(it), STEP.small - .03, .53, .38); if (how === 's1') return fit(armsMesh(it), .27, .42, .27);
  if (how === 'lay') { /* a weapon that has found no place in the racks lies on a shelf */ const m = armsMesh(it), g = new THREE.Group(); g.add(m); m.rotation.z = PI / 2; return fit(g, STEP.small * 1.9, .3, .38); }
  return fit(standFor(it, { k: 1 }), .17, .30, .15);
}
// As long as there's no armoury: four long things lean on the rack upstairs, and six more stand on the board over it
function wall1() {
  const mine = armsIn(S.items), H = heirs().filter(fight), c = ['weapon', 'weapon2', 'axe', 'shield'].map(s => worn()[s]?.it).filter(i => i && fight(i)), L = [...c, ...S.items.filter(i => isBow(i.design)), ...mine.slice(0, Math.max(0, mine.length - armsOver())), ...H], W = L.filter(isLong), out = [], lean = S.q?.f?.sw9 ? 4 : 0; /* the old sword still hangs there */
  W.slice(0, lean).forEach((it, i) => out.push([it, 'wp', [-.73 + i * .14, .03, i % 2 ? .155 : .195, 0], 2])); [...L.filter(i => !isLong(i)), ...W.slice(lean)].slice(0, 6).forEach((it, i) => out.push([it, 's1', [-.75 + i * .30, 1.765, .165, 0], 2])); return out;
}
// What goes where. Returns [piece, how, place, the room that it's in]
function plan(l, finds) {
  const A = places(SIZE[l], l), out = [], H = heirs(), mine = armsIn(S.items), L = [...H.filter(fight), ...S.items.filter(i => isBow(i.design)), ...mine.slice(0, Math.max(0, mine.length - armsOver()))] /* the newest ones are still in your bag if there's no place for them */, rest = [], len = i => LOW[i.design] || 1.5;
  const W = L.filter(isLong).sort((a, b) => len(b) - len(a)), sh = L.filter(i => armsSlot(i.design) === 'shield'), sm = L.filter(i => !isLong(i) && armsSlot(i.design) !== 'shield').sort((a, b) => ORD[armsSlot(a.design)] - ORD[armsSlot(b.design)]); let iw = 0, is = 0;
  for (const it of W) if (A.wp[iw]) out.push([it, 'wp', A.wp[iw++], 0]); else rest.push([it, 'lay']);
  for (const it of sh) if (A.sh[is]) out.push([it, 'sh', A.sh[is++], 0]); else rest.push([it, 'sm']);
  let i = 0; for (const it of sm) if (A.sm[i]) out.push([it, 'sm', A.sm[i++], 0]); for (const [it, how] of rest) { if (!A.sm[i]) break; out.push([it, how, A.sm[i], 0]); i += how === 'lay' ? 2 : 1; }
  // what you carry hangs next to the rope, where you take it from
  { const q = SIZE[l], V = q.d - .1, U0 = -q.w / 2 + 1.0, on = s => { const i = worn()[s]?.it; return i && fight(i) ? i : null; }; for (const [s, how, x, y, z] of [['weapon', 'wp', .56, .03, .20], ['weapon2', 'wp', .43, .03, .17], ['axe', 'wp', .17, .03, .17], ['shield', 'sh', .40, 1.24, .17]]) { const i = on(s); if (i) out.push([i, how, [U0 + x, y, V - z, PI], 0]); } }
  // the precious things: first the table in here, then the room for your finds
  const J = [...H.filter(h => !fight(h)).reverse(), ...(S.dv?.old || []).filter(o => DESIGNS[o.d]).map(old9)]; let t = 0, f = 0; const N = finds ? niches(finds) : []; for (const it of J) { if (A.tb[t]) out.push([it, 'tb', A.tb[t++], 0]); else if (N[f]) out.push([it, 'tb', N[f++], 1]); else break; }
  return out;
}
const key = () => lv() + '|' + S.items.filter(fight).map(i => i.id).join() + '|' + heirs().map(i => i.heir).join() + '|' + (S.dv?.old || []).map(o => o.i).join() + '|' + armsOver() + '|' + ['weapon', 'weapon2', 'axe', 'shield'].map(s => worn()[s]?.it?.id || 0).join();

// ---------- in the room ----------
// Q: { arms, finds: the rooms (h_delve.js), or nothing if they aren't there yet }, at(q, u, v, y): a place in one of them
export function fill(I, Q, at) {
  if (!Q.arms && !Q.rack) return; const k = key() + !!Q.arms + !!S.q?.f?.sw9, A = I.arm9 ||= { g: [0, 1, 2].map(() => { const g = new THREE.Group(); g.visible = false; I.scene.add(g); return g; }), m: new Map(), todo: [] }; A.Q = Q; A.at = at; if (A.k === k) return; A.k = k; I.al9 ??= lv();
  const L = Q.arms ? plan(I.al9, Q.finds) : wall1(), want = new Set(L.map(q => q[0].id + q[1])); for (const [id, m] of A.m) if (!want.has(id)) { m.removeFromParent(); m.traverse(o => { if (o.isMesh && !o.geometry?.userData.keep) o.geometry?.dispose?.(); }); A.m.delete(id); }
  A.todo = L;
}
function set(A, [it, how, [u, y, v, a], r]) {
  const id = it.id + how; let m = A.m.get(id); const q = r ? A.Q.finds : A.Q.arms; if (!m) { try { m = make(it, how, r > 1 ? 1.62 : q.h - .42); } catch (e) { console.warn('armoury', it.design, e); m = new THREE.Group(); } m.traverse(o => { if (o.isMesh) o.castShadow = false; }); A.m.set(id, m); } if (r > 1) { const p = A.Q.rack, s = Math.sin(p[3]), c = Math.cos(p[3]); m.position.set(p[0] + c * u + s * v, p[1] + y, p[2] - s * u + c * v); m.rotation.y = p[3] + a; A.g[2].add(m); return; } const [x, Y, z] = A.at(q, u, v, y); m.position.set(x, Y, z); m.rotation.y = q.deg * R9 + a; A.g[r].add(m);
}
export function live(I) {
  const A = I.arm9; if (!A) return; const p = I.w.pos, near = q => { if (!q) return false; const dx = p.x - 3.6, dz = p.z + 1.6, s = Math.sin(q.deg * R9), c = Math.cos(q.deg * R9); return p.y > q.y - 1.4 && p.y < q.y + 1.9 && dx * s + dz * c > -2.3; }; A.g[0].visible = near(A.Q.arms); A.g[1].visible = near(A.Q.finds); A.g[2].visible = !!A.Q.rack && p.y > A.Q.rack[1] - 2.2;
  if (A.todo.length) { const t = performance.now(), most = A.g.some(g => g.visible) ? 7 : 2.5; do set(A, A.todo.shift()); while (A.todo.length && performance.now() - t < most); }
  if (A.Q.arms && I.al9 !== lv() && !modal() && G && !G.busy && G.mode === 'shop') { G.remk = 1; G.toShop('hall9'); } // the masons have been
}

// ---------- the window ----------
let G = null; export function bind(g) { G = g; onChange(() => { const I = G?.shop; if (I?.al9 !== undefined && I.al9 !== lv()) G.remk = 1; }); }
export const n9 = () => armsIn(S.items).length;
export const why = () => { const n = armsOver(); return n ? `${n === 1 ? 'One piece doesn’t' : `${n} pieces don’t`} fit ${built() ? 'in your armoury' : 'on your rack'} any more, so ${n === 1 ? 'it stays in your bag and takes' : 'they stay in your bag and take'} up room there.` : ''; };
const back = it => Math.max(5, itemValue(it)), cap1 = s => s.replace(/^./, c => c.toUpperCase());
export function open() { let sure = 0; /* selling everything at once takes a second click */
  const own = S.hm === 'delve'; P.sheet(built() && own ? 'Your armoury' : 'Your weapons and armour', () => `${n9()} of ${armsMax()} places`, draw => {
    const L = armsIn(S.items), over = armsOver(), F = L.filter(i => i.wn9), M = L.filter(i => !i.wn9), H = heirs().filter(fight), bag = new Set(over ? L.slice(-over) : []);
    const say = it => `${bag.has(it) ? 'In your bag. ' : ''}${armsLines(it).map(q => q.join(': ')).join('. ')}.`;
    return [over ? el('p', 'warn', `${why()} You can sell something${own ? built() ? ', or have the armoury made bigger' : ', or build the armoury' : ''}.`) : null,
      el('div', 'acts wide', btn('What you wear to fight', () => dress9(open), { pri: 1 })),
      M.length ? P.h4('What you’ve made') : null, M.length ? P.grid(...M.map(i => P.itemCell(i, () => P.item(i, open)))) : null,
      P.h4('What you’ve found'), F.length ? P.rows(...F.map(it => P.row(itemName(it), say(it), crowns(back(it)), btn('Sell it', () => { const c = back(it); S.items = S.items.filter(q => q !== it); earn(c); changed('stock'); sfx('coins'); toast(`${itemName(it)}: sold to Philippa for ${crowns(c)}.`, 'good'); draw(); })))) : P.empty('Nothing at the moment, apart from what you’re wearing.'),
      F.length > 1 ? el('div', 'acts', btn(sure ? `Yes, sell all ${F.length} for ${crowns(F.reduce((a, i) => a + back(i), 0))}` : `Sell all ${F.length}, ${crowns(F.reduce((a, i) => a + back(i), 0))}`, () => { if (!sure) { sure = 1; draw(); return; } sure = 0; const c = F.reduce((a, i) => a + back(i), 0); S.items = S.items.filter(i => !F.includes(i)); earn(c); changed('stock'); sfx('coins', 8); toast(`Philippa gives you ${crowns(c)} for all of it.`, 'good'); draw(); })) : null,
      H.length ? P.h4('Heirlooms') : null, H.length ? el('p', 'note', 'They hang here as well, but they don’t use up any of your places.') : null, H.length ? P.rows(...H.map(it => P.row(itemName(it), `${armsLines(it).map(q => q.join(': ')).join('. ')}. ${hooks.fx?.(it) || ''}`, null, btn(slotOf(it.design) === 'weapon' || slotOf(it.design) === 'shield' || slotOf(it.design) === 'axe' ? 'Carry it' : 'Wear it', () => { put(it, slotOf(it.design)); changed('wear'); sfx('clank'); toast(`${itemName(it)}: you have it with you now.`, 'good', 3000); draw(); })))) : null,
      ...(own && built() ? [P.h4('More room'), P.kit.upRows(['darms'], draw, {}, 'philippa')] : [])];
  }, { size: 'mid' });
}
let dress9 = () => { }; export const wearing = f => { dress9 = f; }; // dress.js, which must not be imported from here
void pay; void UP; void light; void U; void worn; void cap1;