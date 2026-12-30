// Dinner for two in the dining room of Hollin House. You choose what comes on the table, you pour with your own hand, and you eat with the person you have invited.
// What they tell you is in tabletalk.js. Laid: what stands between two people, also on a picnic (picnic.js)
import { THREE, V3, PI, clamp, lerp, damp, smooth, noise3, input } from './core.js';
import { Builder } from './world.js';
import { S, changed, lvOf } from './state.js';
import { CAST, Person, SKIN, short } from './people.js';
import { el, btn, toast, close, fade, talk, hud, craft as ui } from './ui.js';
import { sfx, loop, stopLoops } from './audio.js';
import { lathe, canvas, tex, chair } from './indoors.js';
import { candle, put, FLAME } from './props.js';
import { FOLK, met, warm, taste, fk, hello } from './folk.js';
import { gain, XP } from './skills.js';
import { LOOK, bit, panful, served, freeDish } from './dishkit.js';
import { DISH } from './foodstuff.js';
import { drinkObj } from './tavernlife.js';
import { DINNER } from './tabletalk.js';
import * as P from './panels.js';
import * as F from './food.js';
import * as Kt from './kitchen.js';
import * as B from './brew.js';
import * as BB from './brewbook.js';
import * as Cel from './winecellar.js';
import * as Manor from './manor.js';

let G = null; const K = P.kit, wait = ms => new Promise(r => setTimeout(r, ms)), low = t => t[0].toLowerCase() + t.slice(1), pct = q => Math.round(q * 100);
export const YOUNG = new Set(['wick', 'linnet', 'wren', 'juno']); // nothing with alcohol in it for them, and then you don't have any either
const UNDER = new Set(['plate', 'bowl']);

// ---------- what stands on the table ----------
// One portion that gets smaller. A plate or a bowl stays behind, and what is baked in its own dish stays as it is
export class Portion {
  constructor(scene, r, p, ry = 0) {
    this.g = new THREE.Group(); this.g.scale.setScalar(.01); this.g.position.copy(p); this.g.rotation.y = ry; scene.add(this.g); const L0 = (LOOK[r] || LOOK.ok)[0]; this.n = 0; if (L0[0] === 'bowl') { this.b = bit(...L0); this.b.visible = false; this.w = served(r); this.g.add(this.b, this.w); } else if (UNDER.has(L0[0])) { this.g.add(bit(L0[0], ...L0.slice(1))); const q = panful(r); this.f = q.g; this.g.add(this.f); } else this.g.add(served(r));
  }
  bite() { this.n++; }
  step(dt) { if (this.b && this.n > 1 && this.w.visible) { this.w.visible = false; this.b.visible = true; } if (this.f && this.n) { const k = [1, .84, .66, .44, 0][Math.min(4, this.n)]; this.k = damp(this.k ?? 1, k, 5, dt); this.f.visible = this.k > .06; this.f.scale.set(this.k, .55 + .45 * this.k, this.k); } }
  drop() { this.g.removeFromParent(); freeDish(this.g); }
}
let GLASS9 = null; const bottleMat = () => GLASS9 ||= Object.assign(new THREE.MeshPhysicalMaterial({ color: 0x14301a, roughness: .12, metalness: 0, clearcoat: 1, clearcoatRoughness: .06 }), { userData: { keep: 1 } });
function bottle(d) { // with its label
  const g = new THREE.Group(), D = B.def(d), m = new THREE.Mesh(lathe([[0, 0], [.036, 0], [.0405, .012], [.0405, .165], [.032, .195], [.0165, .222], [.0145, .272], [.0185, .276], [.0175, .292], [.012, .292], [.010, .26], [0, .25]], 32), bottleMat()); g.add(m); const [c, x] = canvas(512, 200); x.fillStyle = '#efe4c8'; x.fillRect(0, 0, 512, 200); x.strokeStyle = '#8a5a2c'; x.lineWidth = 6; x.strokeRect(10, 10, 492, 180); x.fillStyle = '#3a2214'; x.textAlign = 'center'; x.textBaseline = 'middle'; let f = 62; do { x.font = `${f}px "Alegreya SC", Georgia, serif`; f -= 3; } while (x.measureText(D.n).width > 440 && f > 20); x.fillText(D.n, 256, 104);
  const L = new THREE.Mesh(new THREE.CylinderGeometry(.0412, .0412, .066, 30, 1, true, -1.05, 2.1), new THREE.MeshStandardMaterial({ map: tex(c, 1), roughness: .9 })); L.position.y = .092; g.add(L); g.traverse(q => { if (q.isMesh) q.castShadow = true; }); return g;
}
function jug() { const g = new THREE.Group(), b = new Builder(12); put(b, 'jug', 0, 0, 0, {}); b.build(g, {}); const B9 = new THREE.Box3().setFromObject(g), h = B9.max.y - B9.min.y; g.scale.setScalar(.24 / Math.max(.05, h)); const o = new THREE.Group(); o.add(g); return o; }
// A glass that you can fill. top: how high its rim is
export class Glass {
  constructor(scene, d, p) { this.d = d; this.f = 0; this.sh = -1; this.g = new THREE.Group(); this.g.position.copy(p); scene.add(this.g); this.set(0); const b = new THREE.Box3().setFromObject(this.g); this.top = b.max.y - p.y; }
  set(f) { this.f = f; if (Math.abs(f - this.sh) < .025 && !(f === 0 && this.sh)) return; this.sh = f; this.g.clear(); if (f < .02) { const q = drinkObj(this.d, 0, 0), L = q.children; (B.def(this.d)?.g === 'wine' || B.def(this.d)?.g === 'shot' ? L[1] : L[2])?.removeFromParent(); return void this.g.add(q); } this.g.add(drinkObj(this.d, clamp(f), (B.def(this.d)?.foam || 0) * clamp(f * 1.4 - .3))); }
  drop() { this.g.removeFromParent(); }
}
const ZONE = d => B.def(d)?.g === 'wine' ? [.56, .76] : [.72, .92];
// You hold the bottle over a glass and tilt it for as long as you hold on. It takes a moment to come up again, so you have to let go a little early
export class Pour {
  constructor(L, gl) { this.L = L; this.gl = gl; this.a = 0; this.t = 0; this.wet = 0; this.over = 0; this.q = 0; this.spilt = 0; const c = B.def(L.d)?.col || [.5, .2, .1]; this.s = new THREE.Mesh(new THREE.CylinderGeometry(.0026, .0040, 1, 8).translate(0, -.5, 0), new THREE.MeshPhysicalMaterial({ color: new THREE.Color(...c), roughness: .08, transparent: true, opacity: .9, emissive: new THREE.Color(...c).multiplyScalar(.15) })); this.s.visible = false; L.scene.add(this.s); }
  step(dt) {
    this.t += dt; const L = this.L, b = L.bot, gl = this.gl, p = gl.g.position, hold = !this.over && this.t > .5 && (input.down || input.press), H = L.tall; this.a = clamp(this.a + (hold ? 1.5 : -3.2) * dt, 0, 2.02); const k = this.over ? smooth(.9, 0, this.t9 = (this.t9 || 0) + dt) : smooth(0, .55, this.t), M = V3(p.x + .006, p.y + gl.top + .055, p.z), e = this.a, px = M.x + Math.sin(e) * H, py = M.y - Math.cos(e) * H; if (e < .5) { /* upright: the bottle waits next to the glass */ const u = e / .5; b.position.set(lerp(L.rest.x, lerp(p.x + .14, px, u), k), lerp(L.rest.y, lerp(p.y + gl.top * .75, py, u), k), lerp(L.rest.z, p.z, k)); } else b.position.set(px, py, p.z); b.rotation.z = e;
    const fl = smooth(1.30, 1.95, e), k9 = B.def(L.d)?.g, top = p.y + (k9 === 'wine' ? .090 + .058 * clamp(gl.f) : k9 === 'shot' ? .015 + .034 * clamp(gl.f) : .015 + .088 * clamp(gl.f)); if (fl > .02 && gl.f < 1.08) { gl.set(gl.f + fl * dt * .40); this.wet = 1; loop('pour', .16 + .2 * fl, .8 + gl.f * .6); } else loop('pour', 0); this.s.visible = fl > .04; this.s.position.set(M.x, M.y - .004, M.z); this.s.scale.set(.5 + fl * .7, Math.max(.01, M.y - top), .5 + fl * .7); if (gl.f > 1.02 && !this.spilt) { this.spilt = 1; sfx('splash', .4); ui.flash('It’s running over', 'bad'); }
    const Z = ZONE(L.d); ui.gauge('f', { label: 'The glass', v: clamp(gl.f), zone: Z }); if (!this.over && this.wet && !hold && e < .3) { if (gl.f < .30) return; this.over = 1; this.t9 = 0; const d = gl.f < Z[0] ? Z[0] - gl.f : gl.f > Z[1] ? gl.f - Z[1] : 0; this.q = this.spilt ? .15 : clamp(1 - d * 3.6); ui.flash(this.spilt ? 'That was too much' : this.q > .97 ? 'Just right' : gl.f < Z[0] ? 'A bit mean' : 'Very generous', this.q > .6 ? 'good' : ''); stopLoops(); } if (this.over && this.t9 > .95) { this.end?.(this.q); this.end = null; }
  }
  drop() { this.s.removeFromParent(); this.s.geometry.dispose(); this.s.material.dispose(); loop('pour', 0); }
}
// Everything between two people: P1 the other one's side, P2 yours. d: the drink, or null for water
export class Laid {
  constructor(scene, o) {
    this.scene = scene; this.o = o; this.d = o.d; this.items = []; this.p1 = new Portion(scene, o.main, o.at1, o.ry || 0); this.p2 = new Portion(scene, o.main, o.at2, (o.ry || 0) + PI); this.d9 = !!o.d; this.d = o.d || 'gingerb'; if (this.d9) { this.g1 = new Glass(scene, this.d, o.gl1); this.g2 = new Glass(scene, this.d, o.gl2); this.bot = o.bot ? bottle(this.d) : jug(); this.tall = o.bot ? .292 : .235; this.rest = o.rest; this.bot.position.copy(o.rest); scene.add(this.bot); }
  }
  swap(r) { const { at1, at2, ry = 0 } = this.o; this.p1.drop(); this.p2.drop(); this.p1 = new Portion(this.scene, r, at1, ry); this.p2 = new Portion(this.scene, r, at2, ry + PI); }
  step(dt) { this.p1.step(dt); this.p2.step(dt); this.job?.step(dt); if (this.sip) { this.sip.t += dt; const { t, p } = this.sip, u = Math.sin(clamp(t / 1.7) * PI) ** .8, c = this.sip.c.position, m = V3(lerp(p.x, c.x, .72 * u), p.y + (c.y - .20 - p.y) * u * .9, lerp(p.z, c.z, .62 * u)); this.g2.g.position.copy(m); this.g2.g.rotation.x = this.sip.s * smooth(.75, 1, u) * .55; if (t > .85 && !this.sip.n) { this.sip.n = 1; sfx('drink', .7); this.g2.set(Math.max(0, this.g2.f - .3)); this.g1.set(Math.max(0, this.g1.f - .26)); } if (t > 1.7) { this.g2.g.position.copy(p); this.g2.g.rotation.x = 0; const f = this.sip.f; this.sip = null; f(); } } }
  pour(gl) { return new Promise(r => { const j = this.job = new Pour(this, gl); j.end = q => { this.job = null; j.drop(); ui.gauge('f', null); r(q); }; }); }
  drink(cam, s = -1) { return new Promise(f => { this.sip = { t: 0, p: this.g2.g.position.clone(), c: cam, f, s }; }); }
  drop() { this.job?.drop(); this.p1.drop(); this.p2.drop(); this.g1?.drop(); this.g2?.drop(); this.bot?.removeFromParent(); for (const q of this.items) q.removeFromParent(); stopLoops(); }
}

// ---------- what you have ----------
export const dishes = (t, st = [F.home(), F.basket()]) => st.flatMap(s => s.c.map(c => ({ c, s }))).filter(({ c }) => DISH[c.r]?.t === t && DISH[c.r].s !== 'none' && c.n > 1).sort((a, b) => b.c.q - a.c.q);
export function drinks(young) { const L = Cel.open() ? Cel.all() : [], w = B.own() ? [...S.bw.b.map(c => ({ c, bot: 1, at: 'brew' })), ...S.bw.c.filter(c => c.n > 0).map(c => ({ c, bot: 0, at: 'brew' }))] : []; return [...L, ...w].filter(q => B.def(q.c.k) && !B.def(q.c.k).bad && !(young && B.def(q.c.k).al)); }
export const pourOut = q => q.at === 'here' ? Cel.pour(q.c, q.bot) : B.pour(q.c, q.bot);
const qOf = q => clamp(q.c.q * Math.min(1.25, B.ageK(q.c.k, q.c.r)));

// ---------- who comes, and what there is ----------
const guests = () => met().filter(k => FOLK[k] && CAST[k] && DINNER[k] && S.love?.home !== k);
const NAME = k => short(k) || CAST[k].n;
export function invite() {
  if (!S.mn?.put?.din1) return toast('You would need a table in here first.', 'bad'); if (!Manor.canInvite()) return toast(`You had guests a short while ago. ${S.mn.din - S.day > 1 ? `You can invite somebody again in ${S.mn.din - S.day} days` : 'You can invite somebody again tomorrow'}.`); if (S.hour < 15 || S.hour >= 21) return toast('Dinner is in the evening. Come back after three in the afternoon.'); const L = guests(); if (!L.length) return toast('You don’t know anybody well enough yet to invite them.');
  P.sheet('Who would you like to invite?', 'They stay for two hours, and you get to know them better', () => P.rows(...L.sort((a, b) => lvOf(a) - lvOf(b)).map(k => { const f = likes(k); return P.row(NAME(k), `${lvOf(k) ? 'You know each other well.' : 'You don’t know each other well yet.'}${f ? ` Loves ${f}.` : ''}`, null, btn('Invite', () => menu(k), { pri: 1 })); })), { size: 'mid' });
}
const likes = k => { const r = (S.folk[k]?.know || []).find(t => t.startsWith('r:')); return r && DISH[r.slice(2)] ? low(DISH[r.slice(2)].n) : ''; };
let pick9 = {};
export function menu(k) {
  const y = YOUNG.has(k); pick9 = { k, main: dishes('meal')[0] || null, sweet: null, drink: drinks(y)[0] || null }; const cell9 = (q, key, draw) => K.cell(F.dpic(q.c.r), F.nameOf(q.c), Kt.GRADE(q.c.q), `${q.c.n} portions`, () => { pick9[key] = pick9[key]?.c === q.c ? null : q; draw(); }, pick9[key]?.c === q.c);
  P.sheet(`Dinner with ${NAME(k)}`, () => { const f = likes(k); return f ? `Loves ${f}` : 'You don’t know yet what they like best'; }, draw => {
    const M = dishes('meal'), W = dishes('snack'), D = drinks(y).slice(0, 16), p = pick9; return [P.h4('The main course'), M.length ? P.grid(...M.slice(0, 16).map(q => cell9(q, 'main', draw))) : P.empty('You haven’t got two portions of anything that would do for dinner. You can cook something in the kitchen, or there’ll be bread and cheese.'), W.length ? P.h4('And afterwards') : null, W.length ? P.grid(...W.slice(0, 12).map(q => cell9(q, 'sweet', draw))) : null,
      P.h4('To drink'), D.length ? P.grid(...D.map(q => K.cell(BB.pic(q.c.k), B.def(q.c.k).n, Kt.GRADE(qOf(q)), `${q.c.n} ${q.bot ? q.c.n === 1 ? 'bottle' : 'bottles' : q.c.n === 1 ? 'barrel' : 'barrels'}, ${q.at === 'here' ? 'your cellar' : 'the brewhouse'}`, () => { p.drink = p.drink?.c === q.c ? null : q; draw(); }, p.drink?.c === q.c))) : P.empty(y ? 'You haven’t got anything without alcohol, so there’s water.' : Cel.open() ? 'There’s nothing in the cellar, so there’s water.' : 'You haven’t got anything, so there’s water.'),
      el('div', 'acts', btn(p.main ? 'Lay the table' : 'Lay the table for bread and cheese', () => { close(true); start(k, { ...p }); }, { pri: 1 }))];
  }, { size: 'wide' });
}

// ---------- the evening ----------
const YES = ['Is that ... How did you know? I haven’t had that in years!'], GOOD = ['You cooked this yourself? For me? Thank you.'], FAIR = ['Thank you. It looks very ... filling.']; // these are recorded for everybody already (foodfolk.js)
export let N = null; const put9 = (k, t, o = ['Go on']) => new Promise(r => { talk(CAST[k].n, '', t, o.map((q, i) => ({ t: q, fn: () => r(i) })), { pitch: CAST[k].pitch || 1, onClose: () => { G.face = null; r(-1); } }); if (N) N.said = 1; G.face = () => N?.p?.headPos(); }), hush9 = () => { close(true); G.face = null; if (N) N.said = 0; };
export const speak9 = async (k, t, o) => { ui.hide(); const r = await put9(k, t, o); hush9(); await wait(120); return r; };
export const glow = (p, k) => { for (const q of p.own || []) if (q.emissive) q.emissive.setHex(SKIN[p.s.skin ?? 0]).multiplyScalar(k); };
// Eating: every click is one bite, and the other one keeps up with you
export const eat = (o, n, k, r) => new Promise(done => { let i = 0; ui.show(DISH[r].n, `With ${NAME(k)}`, []); const go = () => { if (i >= n) return; i++; sfx('chisel', .10); setTimeout(() => sfx('leaf', .35), 220); o.laid.p2.bite(); setTimeout(() => o.laid?.p1.bite(), 500); o.nod = 1; if (i >= n) { ui.buttons([]); setTimeout(() => { ui.hide(); done(); }, 1100); } }; ui.hint('Enjoy it.'); ui.buttons([{ label: 'Eat', key: 'E', code: 'KeyE', pri: 1, fn: go }]); });
export async function pours(o, k) { let q = 0; ui.show(B.def(o.laid.d).n, `For ${NAME(k)}`, []); ui.hint(input.touch ? 'Hold your finger down to pour. Let go a little early.' : 'Hold the mouse button to pour. Let go a little early.'); q += await o.laid.pour(o.laid.g1); ui.sub('For you'); q += await o.laid.pour(o.laid.g2); ui.hide(); return q / 2; }

// The top of whatever stands there, looked at from above
const RC = new THREE.Raycaster(), topAt = (g, x, z) => { if (!g) return null; RC.set(V3(x, 2.4, z), V3(0, -1, 0)); return RC.intersectObject(g, true)[0]?.point.y ?? null; };
const at9 = (I, id) => { const s = (I.slots || []).find(q => q.id === id); return s && S.mn.put?.[id] ? I.mnG.children.find(g => g.userData.slot === id) : null; };
async function start(k, M) {
  if (G.busy || N) return; G.busy = true; await fade(true); try {
    if (S.hour < 19) G.clock?.(19 - S.hour); if (G.cur?.def?.id !== 'mdining') await G.toRoom('mdining', 'mhall'); const I = G.cur, T = at9(I, 'din1'), X = 0, Z = .45; mnOff(I); const bx = new THREE.Box3().setFromObject(T), top = topAt(T, X, Z) ?? bx.max.y, hz = Math.min(.75, (bx.max.z - bx.min.z) / 2), g = new THREE.Group(); I.scene.add(g); N = { I, k, g, t: 0, off: [], said: 0, nod: 0 };
    // two chairs, yours if there are any, on the long sides of the table
    const C1 = at9(I, 'din2') || at9(I, 'din3'), z1 = Z - hz - .22, z2 = Z + hz + .30; for (const id of ['din2', 'din3', 'din4']) { const c = at9(I, id); if (c) { c.visible = false; N.off.push(c); } } let sy = .515; if (C1) { for (const [z, ry] of [[z1, 0]]) { const c = C1.clone(); c.visible = true; c.position.set(X, C1.position.y, z); c.rotation.y = ry; g.add(c); c.updateMatrixWorld(true); const h = topAt(c, X, z + .06); if (h > .25 && h < .75) sy = h; } } else { const b = new Builder(24), q = new THREE.Group(); chair(b, X, z1, 0, {}); b.build(q, {}); g.add(q); }
    { const b = new Builder(24), q = new THREE.Group(); candle(b, X - .30, top, Z - .05, .12); candle(b, X - .37, top, Z + .06, .09); b.build(q, {}); g.add(q); N.fl = [[X - .30, .12, Z - .05], [X - .37, .09, Z + .06]].map(([x, h, z]) => { const f = FLAME(); f.position.set(x, top + h + .034, z); f.userData.s = .8; f.scale.setScalar(.8); g.add(f); return f; }); }
    const dr = M.drink, r = M.main ? M.main.c.r : 'cheesetoast', d = dr ? dr.c.k : null, laid = N.laid = new Laid(I.scene, { main: r, at1: V3(X, top, Z - hz + .20), at2: V3(X, top, Z + hz - .20), d, bot: !!dr?.bot, gl1: V3(X + .20, top, Z - hz + .24), gl2: V3(X + .21, top, Z + hz - .26), rest: V3(X + .37, top, Z + .02) });
    const p = N.p = new Person(CAST[k], I.scene); p.place(X, 0, z1 + .02, 0); p.act = 'sit'; p.perch = sy - .515; p.update(.5); glow(p, .05); const w = I.w; I.keep9 = [w.pos.x, w.pos.z, w.yaw, w.pitch]; w.frozen = true; I.hands = 1; input.wantLock = false; if (document.pointerLockElement) document.exitPointerLock(); hud.show(false); I.view = { p: V3(X + .05, 1.36, z2 + .12), at: V3(X, .95, z1 + .10), fov: 47 }; I.play = { step }; void laid;
  } catch (e) { console.error(e); G.busy = false; end(); await fade(false); return; }
  G.busy = false; await fade(false); await evening(k, M);
}
const mnOff = I => { for (const q of I.hot) if (q.id.startsWith('slot:') || q.id === 'invite') q.off9 = 1; };
function step(dt) {
  if (!N) return; N.t += dt; const { p, I } = N; N.laid.step(dt); N.nod = Math.max(0, N.nod - dt * .9); const c = I.camera; if (I.view) { const v = I.view.at; v.y = damp(v.y, .95 - .10 * N.nod - (N.laid.job ? .08 : 0), 4, dt); } for (const [i, f] of (N.fl || []).entries()) f.scale.y = f.userData.s * (1 + .16 * noise3(N.t * 6, i * 5, 1)); p.look = c.position; p.talk = N.said && document.querySelector('.talk .opts:empty') ? .3 : 0; p.act = N.eat ? 'eat' : 'sit'; p.update(dt);
}
function end() { const n = N; if (!n) return; N = null; G.face = null; const I = n.I; n.laid?.drop(); n.p?.dispose(); I.scene.remove(n.g); for (const c of n.off) c.visible = true; for (const q of I.hot) delete q.off9; ui.hide(); I.play = null; I.hands = 0; I.view = null; I.w.frozen = false; if (I.keep9) { const [x, z, a, b] = I.keep9; I.w.pos.x = x; I.w.pos.z = z; I.w.yaw = a; I.w.pitch = b; I.keep9 = null; } hud.show(true); input.wantLock = true; }
async function evening(k, M) {
  const o = N, laid = o.laid, r = M.main?.c.r, q = M.main?.c.q || 0, s = r ? taste(k, { kind: 'dish', x: M.main.c }) : 1; let dq = 0, pq = 0; await wait(700);
  if (M.main) F.lose(M.main.s, M.main.c, 2); if (M.sweet) F.lose(M.sweet.s, M.sweet.c, 2); let dk = null; if (M.drink) { dk = pourOut(M.drink); dq = dk.q; if (!M.drink.bot && M.drink.c.n > 0) pourOut(M.drink); }
  if (r) await speak9(k, (s > 2 ? YES : s > 1 ? GOOD : FAIR)[0]); if (N !== o) return; if (dk) pq = await pours(o, k); if (N !== o) return;
  const D = DINNER[k], R = r || 'cheesetoast'; o.eat = 1; await eat(o, 2, k, R); o.eat = 0; if (N !== o) return; await speak9(k, D[0]); if (N !== o) return; if (dk) { ui.show('', '', []); ui.hint(''); await laid.drink(o.I.camera); ui.hide(); } o.eat = 1; await eat(o, 2, k, R); o.eat = 0; if (N !== o) return;
  if (M.sweet) { sfx('set', .4); laid.swap(M.sweet.c.r); await wait(700); o.eat = 1; await eat(o, 2, k, M.sweet.c.r); o.eat = 0; if (N !== o) return; } await speak9(k, D[1]); if (N !== o) return; await wait(300);
  G.busy = true; await fade(true); end(); G.clock?.(2); if (r) F.eat(r, q, { quiet: 1 }); if (M.sweet) F.eat(M.sweet.c.r, M.sweet.c.q, { quiet: 1 }); if (dk) BB.drunk(dk);
  // what comes of it
  const base = [0, 6, 9, 12][Manor.stageOf('mdining')], n = Math.round(base + (r ? [-2, 1, 4, 9][s] + q * 4 : 0) + (M.sweet ? 1 + M.sweet.c.q * 3 : 0) + (dk ? dq * 4 + (pq > .8 ? 2 : 0) : 0)); hello(k); warm(k, n); G.loved?.(k, n, s); if (r && s > 2) { const f = fk(k); if (!(f.know ||= []).includes('r:' + r)) f.know.push('r:' + r); } gain(Math.round(XP.favour * .5)); (S.mn.dn ||= {})[k] = S.day; S.mn.din = S.day + 3; changed('own'); G.busy = false; await fade(false);
  P.note(`Dinner with ${NAME(k)}`, [Manor.TALKS[k] || `${NAME(k)} stays until ${S.hour < 21.6 ? 'nine' : 'late'}, and you talk about everything except work.`, r ? s > 2 ? `${DISH[r].n}! You’ve never seen anybody so happy about a plate.` : s > 1 ? 'There is nothing left over.' : 'Nobody asks for a second helping. Perhaps something else next time.' : 'Bread and cheese was enough. But next time you could cook something.', `You know ${NAME(k)} ${n > base + 9 ? 'a good deal' : 'a little'} better now.`]); G.save();
}
export const state9 = () => N;
export function bind(g) { G = g; Manor.later.dinner = invite; }
