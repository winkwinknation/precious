// Your own glass in Hollin House: windows that you made yourself in the frames of every room, your own panes instead of the glazier's bill, and drops of glass on the chandeliers.
// State in S.mn: win { 'mhall:s1': the window, just as you made it }, pp { 'glass:1': [how many panes you have handed over, how good they were] }, dr { hlight: { k: which shade, a, o, g, v: what it looks like, d: the day } }, sf the panes in the star on the floor of the summer room
import { THREE, PI, TAU, clamp } from './core.js';
import { S, itemName, itemValue, glassRoom, changed } from './state.js';
import { GLASS } from './glass.js';
import { hang } from './windowglass.js';
import { through } from './windowpics.js';
import { btn, toast, close, el, fade } from './ui.js';
import { sfx } from './audio.js';
import { light } from './tex.js';

let X = null, Wr = null, Gc = null, P = null; export const bind = x => { X = x; ({ Wr, Gc, P } = x); }; // what manor.js lends: G, redo, moved, comfort, and the scripts for windows, colours and sheets (the rooms load this script, so it must not load those itself)
// The frames in each room: the letter is the wall, the number is its place in the list of holes
export const WIN = { mhall: ['s1', 's2'], mkitchen: ['w0', 's0'], mstudy: ['w0', 'w1'], mdining: ['e0', 'e1', 's0', 's1'], mgallery: ['s0', 's1', 's2', 's3'], mbed: ['e0', 'n0'], msuite: ['n0', 'n1', 'w0'], mnurs: ['s0', 'w0'], mlibrary: ['w0', 's0', 's1'], msummer: ['p1', 'p2', 'p3', 'p4', 'p5', 'p6', 'p7'] };
export const mine = id => S.mn?.win?.[id] || null, inRoom = r => (WIN[r] || []).map(k => mine(`${r}:${k}`)).filter(Boolean);
// A large window goes into any frame that is not too large for it, and a small one would look lost in most of them
const NEED = a => a > 4 ? ['glgreat'] : a > 2.3 ? ['glwindow', 'glgreat'] : ['glpanel', 'glwindow', 'glgreat'], SAY = a => a > 4 ? 'a large church window' : a > 2.3 ? 'a tall window or a large one' : 'a window of any size';
const stock = () => S.items.filter(i => GLASS[i.design]?.pane && i.win), fits = f => stock().filter(i => NEED(f.w * f.h).includes(i.design)).sort((a, b) => itemValue(b) - itemValue(a));

// ---------- in the rooms ----------
// Looks through the holes in the walls of a room, and hangs up what you have put into them. ok: the frames have been mended
export function glaze(I, r, w, d, H, ok) {
  const out = {}; for (const k in H) out[k] = H[k].map((q, i) => {
    if (q.door || q.open) return q; const id = `${r}:${k}${i}`, z = -.25, [x9, z9, ry] = { n: [q.x, -d / 2 + z, 0], s: [-q.x, d / 2 - z, PI], w: [-w / 2 + z, -q.x, PI / 2], e: [w / 2 - z, q.x, -PI / 2] }[k];
    return frame(I, { id, x: x9, y: q.y + q.h / 2 + .01, z: z9, ry, w: q.w, h: q.h }, ok) ? { ...q, own: 1 } : q;
  }); return out;
}
// One frame. x, y, z: the middle of the glass, w and h: the whole opening
export function frame(I, f, ok, o = {}) { (I.frames ||= []).push({ ...f, ok }); const it = ok && mine(f.id); if (!it) return 0; const e = o.edge ?? .12, W = f.w - e, H = f.h - (o.edge ?? .14); hang(I, it.win, W, H, f.x, f.y, f.z, f.ry, { bars: f.h > 1.9 }); return 1; }
export function spots(I) { for (const f of I.frames || []) if (f.ok) I.spot('win:' + f.id, f.x + Math.sin(f.ry) * .2, Math.min(f.y, 1.95), f.z + Math.cos(f.ry) * .2, () => { const it = mine(f.id); return it ? itemName(it) : fits(f).length ? 'Put a window of your own in here' : ''; }, 2.4); }
const HOLES = 'The frame';
export function sheet(id) {
  const f = (X.G.cur?.frames || []).find(q => q.id === id); if (!f) return; const r = id.split(':')[0];
  P.sheet(HOLES, () => { const it = mine(id); return it ? itemName(it) : 'Plain glass'; }, () => {
    const it = mine(id), L = fits(f), n = inRoom(r).length, all = WIN[r].length, put = async i => { X.G.take(i); if (it) S.items.push(it); (S.mn.win ||= {})[id] = i; if (S.hung?.includes?.(i.id)) S.hung = S.hung.filter(q => q !== i.id); sfx('set'); await again(); };
    return [it ? P.rows(P.row(itemName(it), `Judged ${Math.round(it.q * 100)}.`, P.pic.item(it), btn('Take it out', async () => { if (glassRoom() < 1) return toast('There is no space left on your shelves in the glassworks.', 'bad'); delete S.mn.win[id]; S.items.push(it); await again(); }))) : null,
      P.kit.stat('Your own windows in this room', `${n} of ${all}`), S.mn?.done?.[r] ? P.kit.stat('Comfort', `${Math.round(X.comfort(r) * 100)}${n ? `, and ${Math.round(bonus(r) * 100)} of that comes from the windows` : ''}`) : null,
      el('p', 'note', n >= all ? 'All the glass in this room is your own, so everything that stands in here does a twelfth more.' : 'Good windows make a room more comfortable. If all the windows in a room are yours, everything that stands in it does a twelfth more.'),
      P.h4(it ? 'Put another one in' : 'What you have'), L.length ? P.grid(...L.map(i => P.kit.cell(P.pic.item(i), itemName(i), `Judged ${Math.round(i.q * 100)}`, '', () => put(i)))) : P.empty(`You have nothing that fits. This frame needs ${SAY(f.w * f.h)}. You make windows at the lead bench in the window room.`)];
  }, { size: 'mid' });
}
async function again() { close(true); X.moved(); changed('stock'); await fade(true); X.G.clock?.(.5); await X.redo(); }
// 0 to .12: how much more comfortable the windows make a room, and .04 for glass on the chandelier
const LAMP = { mhall: 'hlight', mdining: 'dlight', msuite: 'slamp', mlibrary: 'lfire', msummer: 'xlight' };
export const bonus = r => WIN[r] ? .12 * inRoom(r).reduce((a, i) => a + clamp(i.q || .5), 0) / WIN[r].length : 0, extra = r => bonus(r) + (S.mn?.ch?.[LAMP[r]] ? .05 + .06 * S.mn.ch[LAMP[r]].q : S.mn?.dr?.[LAMP[r]] ? .04 : 0), whole = r => !!WIN[r] && inRoom(r).length === WIN[r].length;

// ---------- your own panes ----------
export const knows = () => (S.gl?.wq || 0) > 2; // Ludo Pym has shown you how to cut them
const plain = k => k === 'g' || k === 'w' || Wr.tone(k).h === 'clear', kinds = col => Object.keys(Wr.st().pn).filter(k => Wr.count(k) > 0 && plain(k) !== !!col), key = (k, i) => `${k}:${i}`;
export const given = (k, i) => S.mn?.pp?.[key(k, i)] || [0, 0], inRack = col => kinds(col).reduce((a, k) => a + Wr.count(k), 0);
// Which glass, and how much of it. need: how many are still missing. done(n, q, k): what happens with them
export function give(title, need, col, done) {
  P.sheet(title, `${need} ${need === 1 ? 'pane' : 'panes'} are still missing`, () => { const L = kinds(col); return [el('p', 'note', col ? 'Any colours will do, and you can mix them.' : 'It has to be clear glass or green glass, so that you can see out.'), L.length ? P.rows(...L.map(k => { const n = Wr.count(k), t = Wr.tone(k), m = Math.min(n, need), few = Math.min(4, m), go = v => { const q = Wr.st().pn[k].q; Wr.takePanes(k, v); sfx('glint'); close(true); done(v, q, k); }; return P.row(t.n, `You have ${n}. Judged ${Math.round(Wr.st().pn[k].q * 100)} on average.`, Wr.paneImg(k), el('div', 'acts', col && few < m ? btn(`Hand over ${few}`, () => go(few)) : null, btn(`Hand over ${m}`, () => go(m), { pri: 1 }))); })) : P.empty(col ? 'There are no coloured panes in your rack.' : 'There are no clear or green panes in your rack.')]; }, { size: 'small' });
}
export function handPanes(k, i, n, q) { const M = S.mn.pp ||= {}, e = M[key(k, i)] ||= [0, 0]; e[1] = Math.round((e[0] * e[1] + n * q) / (e[0] + n) * 1000) / 1000; e[0] += n; changed('stock'); return e; }

// ---------- drops of glass on the chandeliers ----------
export const DROPS = 12; let DM = new Map();
const dropMat = t => { const k = through(t).map(v => Math.round(v * 40)).join(); let m = DM.get(k); if (!m) { const c = through({ ...t, a: t.a.map(v => v * .8) }); m = new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...c), roughness: .04, metalness: 0, ior: 1.6, reflectivity: .8, clearcoat: 1, clearcoatRoughness: .02, envMapIntensity: 2.6, flatShading: true, transparent: true, opacity: .82, emissive: new THREE.Color(...c), emissiveIntensity: .10 }); m.userData.keep = 1; DM.set(k, m); } return m; };
let GD = null, GB = null; const O = new THREE.Object3D();
// R: how wide the wheel is. They hang from the rim and along the chains
export function hangDrops(I, rep, x, y, z, R = .69) {
  const t = S.mn?.dr?.[rep]; if (!t) return; if (!GD) { GD = new THREE.LatheGeometry([[0, 0], [.55, .16], [.62, .30], [.34, .62], [.10, .94], [0, 1]].map(p => new THREE.Vector2(p[0] * .5, p[1])), 6).toNonIndexed(); GD.computeVertexNormals(); GD.userData.keep = 1; GB = new THREE.OctahedronGeometry(.5, 0); GB.userData.keep = 1; }
  const m = dropMat(t), D = [], B = [], n = light() ? 20 : 32; for (let i = 0; i < n; i++) { const a = i / n * TAU, h = i % 4 === 0 ? .135 : i % 2 ? .075 : .10, X9 = x + Math.cos(a) * R, Z9 = z + Math.sin(a) * R; B.push([X9, y - .045, Z9, .016, a]); D.push([X9, y - .058 - h, Z9, h * .42, h, a]); }
  for (let c = 0; c < 6; c++) { const a = c / 6 * TAU + .15, N = light() ? 8 : 12; for (let i = 1; i <= N; i++) { const u = i / (N + 1), r = R * .96 * u + .03, sag = Math.sin(u * PI) * .13; B.push([x + Math.cos(a) * r, y + .90 * (1 - u) + .06 - sag, z + Math.sin(a) * r, .017 + .006 * (i % 2), a + i]); } }
  for (let i = 0; i < 8; i++) { const a = (i + .5) / 8 * TAU; D.push([x + Math.cos(a) * R * .34, y - .16, z + Math.sin(a) * R * .34, .034, .09, a]); B.push([x + Math.cos(a) * R * .34, y - .055, z + Math.sin(a) * R * .34, .016, a]); } D.push([x, y - .30, z, .075, .20, 0]); B.push([x, y - .085, z, .028, 0]);
  const add = (g, L, f) => { const q = new THREE.InstancedMesh(g, m, L.length); L.forEach((e, i) => { f(e); O.updateMatrix(); q.setMatrixAt(i, O.matrix); }); q.castShadow = false; q.renderOrder = 3; q.userData.keep = 1; q.frustumCulled = false; I.scene.add(q); };
  add(GD, D, e => { O.position.set(e[0], e[1], e[2]); O.rotation.set(0, e[5], 0); O.scale.set(e[3], e[4], e[3]); }); add(GB, B, e => { O.position.set(e[0], e[1], e[2]); O.rotation.set(0, e[4], 0); O.scale.setScalar(e[3] * 1.5); });
}
export const dropSpot = (I, rep, x, y, z) => I.spot('drop:' + rep, x, y - .15, z, () => Gc?.colours() ? S.mn?.ch?.[rep] ? 'Look at your chandelier' : S.mn?.dr?.[rep] ? 'Change the glass on the chandelier' : 'Hang glass drops on the chandelier' : '', 3.1);
export function dropSheet(rep) {
  const own = S.mn?.ch?.[rep], CH = S.items.filter(i => i.design === 'glchand' && (!i.hung || i.hung.done)).sort((a, b) => b.q - a.q); if (own) return P.sheet('Your own chandelier', `Judged ${Math.round(own.q * 100)}`, () => [el('div', 'bigpic', P.pic.item(own)), el('p', 'note', 'Six arms of glass, and more drops than anybody will ever count. Everybody looks up when they come in.'), el('div', 'acts', btn('Leave it there', () => close(), { pri: 1 }), btn('Take it down', async () => { if (glassRoom() < 1) return toast('There is no space left on your shelves in the glassworks.', 'bad'); delete S.mn.ch[rep]; S.items.push(own); await again(); }))], { size: 'small' });
  P.sheet('The chandelier', () => { const t = S.mn?.dr?.[rep]; return t ? `Glass drops: ${t.n}` : 'Iron and candles'; }, () => { const g = Wr.st(), L = ['w', ...Object.keys(g.rods || {})].filter(k => Gc.shade(k === 'w' ? 'w' : +k)); return [
    CH.length ? P.rows(...CH.slice(0, 3).map(i => P.row('A chandelier that you made', `Judged ${Math.round(i.q * 100)}. The wheel comes down, and this one goes up in its place.`, P.pic.item(i), btn('Hang it up', async () => { X.G.take(i); (S.mn.ch ||= {})[rep] = i; sfx('glint'); await again(); }, { pri: 1 })))) : null,
    el('p', 'note', `You cut ${DROPS} rods into short pieces, melt the ends into drops, and hang them round the wheel and along the chains. When the candles are burning, you can see the colour on the whole ceiling.`),
    P.rows(...L.map(k => { const id = k === 'w' ? 'w' : +k, n = Gc.rods(id), t = Gc.shade(id), now = String(S.mn?.dr?.[rep]?.k) === String(k); return P.row(t.n, k === 'w' ? 'White glass. There is always enough of it.' : `You have ${n} ${n === 1 ? 'rod' : 'rods'}.`, Wr.spot(k), now ? el('span', 'v ok', '✓') : btn('Hang them up', async () => { Gc.spend(id, DROPS); (S.mn.dr ||= {})[rep] = { k, n: t.n, a: t.a, o: t.o || 0, g: t.g || 0, d: S.day }; sfx('glint'); await again(); }, { pri: 1, off: n < DROPS, note: n < DROPS ? `Takes ${DROPS}` : '' })); })), el('p', 'note', 'It makes the room a little more comfortable.')]; }, { size: 'small' });
}
