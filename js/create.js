// The screen where you make your character. You stand in dressing.js, and everything you change can be seen on you at once.
// open({ fresh, looks, done, back }): fresh: a new game is about to begin. looks: only your looks and your name, for a mirror at home
import { V3, PI, clamp, lerp, damp, input, noise3 } from './core.js';
import { S } from './state.js';
import { el, btn, toast, hud } from './ui.js';
import { sfx } from './audio.js';
import { Indoors } from './indoors.js';
import { DRESSING, GLASS } from './dressing.js';
import { Mirror } from './mirror.js';
import { Person } from './people.js';
import { forget, SKIN } from './figure.js';
import { SKILL, BRANCH } from './skills.js';
import * as Me from './me.js';
import { trades$TRADE as TRADE, trades$KEYS as KEYS } from './core.js';

const pick = L => L[Math.floor(Math.random() * L.length)], rnd = (a, b) => a + Math.random() * (b - a), hex = v => '#' + v.toString(16).padStart(6, '0');
// ---------- what there is to choose from ----------
const SKINS = [0xf0c8ac, 0xe2b394, 0xd8a582, 0xd29b78, 0xc48b66, 0xb97e59, 0xa66e4a, 0x8d5a3b, 0x75492f, 0x5f3b27, 0x4a2d1e], EYES = [0x4a3018, 0x2c1a0e, 0x6a4a22, 0x4a5a2c, 0x3c6a4a, 0x4c6070, 0x3a6a9a, 0x7a8a92, 0x8a6a2a];
const HAIRC = [0x120d0a, 0x2a1c12, 0x3d2817, 0x553620, 0x6e4526, 0x8a5a30, 0xa87a42, 0xc79c5c, 0xdcc08a, 0x5e2814, 0x84401e, 0x6a655e, 0x9a948a, 0xd8d3c8];
const DYES = [0x5a4a38, 0x3a3028, 0x7a5a3c, 0x8a7a5c, 0xb8a684, 0xd8d0bc, 0x6a2620, 0x84422c, 0x8f6530, 0x4c5230, 0x34503e, 0x2f4e52, 0x2f4058, 0x4c5a70, 0x4a3650, 0x6c4452, 0x24242a, 0x5a5a5e];
const HAIRS = [['', 'None'], ['crop', 'Cropped'], ['short', 'Short'], ['short1', 'Parted'], ['slick', 'Combed back'], ['messy', 'Untidy'], ['afro', 'Round'], ['queue', 'Tied back'], ['bob', 'To the chin'], ['fringe', 'With a fringe'], ['slope', 'Longer in front'], ['shaggy', 'Shaggy'], ['curls', 'Curls'], ['long', 'Long'], ['wild', 'Long and wild'], ['braid', 'Braid'], ['bun', 'Bun'], ['braidbun', 'Braided bun']];
const BEARDS = [[0, 'None'], [1, 'Short'], [2, 'Full'], ['t', 'Moustache']], HEADS = [['', 'Even'], ['oval', 'Oval'], ['round', 'Round'], ['square', 'Square'], ['rectangular', 'Long'], ['invertedtriangular', 'Heart'], ['triangular', 'Pear'], ['diamond', 'Diamond']];
const OUTS = [['waist', 'Waistcoat'], ['coat', 'Coat'], ['apron', 'Apron'], ['dress', 'Dress'], ['robe', 'Robe']], HATL = [['', 'None'], ['cap', 'Cap'], ['brim', 'Wide brim'], ['straw', 'Straw hat'], ['scarf', 'Headscarf'], ['tricorn', 'Tricorn']];
const SCARS = [[0, 'None'], [1, 'Eyebrow'], [2, 'Cheek'], [3, 'Lip'], [4, 'Nose'], [5, 'Chin']];
// Every slider of the face: id, name, what it is called at either end, and the two shapes behind it. k: how strong it is at the end
const F = [
  ['Head', [['fh', 'Forehead', 'low', 'high', 'forehead-scale-vert-decr', 'forehead-scale-vert-incr', .6], ['ft', 'Temples', 'narrow', 'wide', null, 'forehead-temple-incr', .9], ['cb', 'Cheekbones', 'soft', 'strong', null, 'cheek-bones-incr', 1], ['cv', 'Cheeks', 'thin', 'full', 'cheek-volume-decr', 'cheek-volume-incr', .9], ['ci', 'Hollows', 'none', 'deep', null, 'cheek-inner-decr', .9]]],
  ['Eyes', [['es', 'Size', 'small', 'large', 'eye-scale-decr', 'eye-scale-incr', .9], ['et', 'Apart', 'close', 'wide', 'eye-trans-in', 'eye-trans-out', .8], ['ec', 'Corners', 'down', 'up', 'eye-corner2-down', 'eye-corner2-up', .9], ['eh', 'Opening', 'wide', 'narrow', null, 'eye-height2-decr', .9], ['ef', 'Eyelids', 'light', 'heavy', null, 'eye-eyefold-down', .9]]],
  ['Eyebrows', [['ba', 'Slant', 'worried', 'stern', 'eyebrows-angle-up', 'eyebrows-angle-down', .9], ['bt', 'Height', 'low', 'high', 'eyebrows-trans-down', 'eyebrows-trans-up', .8]]],
  ['Nose', [['nh', 'Width', 'narrow', 'broad', 'nose-scale-horiz-decr', 'nose-scale-horiz-incr', .9], ['nv', 'Length', 'short', 'long', 'nose-scale-vert-decr', 'nose-scale-vert-incr', .55], ['nd', 'Depth', 'flat', 'far out', null, 'nose-scale-depth-incr', .9], ['nc', 'Bridge', 'curved in', 'curved out', 'nose-curve-concave', 'nose-curve-convex', .9], ['nu', 'Hump', 'none', 'large', null, 'nose-hump-incr', .9], ['np', 'Tip', 'down', 'up', 'nose-point-down', 'nose-point-up', .9], ['nw', 'Tip width', 'fine', 'round', 'nose-point-width-decr', 'nose-point-width-incr', .9], ['nn', 'Nostrils', 'small', 'wide', null, 'nose-nostrils-width-incr', .9]]],
  ['Mouth', [['mh', 'Width', 'narrow', 'wide', 'mouth-scale-horiz-decr', 'mouth-scale-horiz-incr', .8], ['mu', 'Upper lip', 'thin', 'full', 'mouth-upperlip-volume-decr', 'mouth-upperlip-volume-incr', .9], ['ml', 'Lower lip', 'thin', 'full', null, 'mouth-lowerlip-volume-incr', .9], ['mt', 'Height', 'low', 'high', 'mouth-trans-down', 'mouth-trans-up', .7]]],
  ['Chin', [['cw', 'Width', 'pointed', 'wide', 'chin-width-decr', 'chin-width-incr', .9], ['ch', 'Height', 'short', 'long', 'chin-height-decr', 'chin-height-incr', .8], ['cp', 'Forward', 'receding', 'strong', 'chin-prominent-decr', 'chin-prominent-incr', .9], ['cj', 'Jaw', 'soft', 'angular', null, 'chin-bones-incr', .9]]],
  ['Ears', [['as', 'Size', 'small', 'large', 'ear-scale-decr', 'ear-scale-incr', .8], ['aw', 'Sticking out', 'flat', 'far', null, 'ear-wing-incr', .9], ['al', 'Lobes', 'small', 'long', null, 'ear-lobe-incr', .9]]],
], FL = F.flatMap(g => g[1]);
const SOFT = { cw: -.55, mu: .5, ml: .45, es: .6, nh: -.3, ch: -.35, bt: .3 }; // where a woman's face begins, as in figure.js
const NAMES = { she: ['Marit', 'Elspeth', 'Ada', 'Rosalind', 'Ines', 'Thea', 'Maud', 'Isolde', 'Katrin', 'Noor', 'Amara', 'Signe', 'Delphine', 'Yara'], he: ['Edmund', 'Anders', 'Jory', 'Lukas', 'Silas', 'Hugo', 'Rafe', 'Emeric', 'Idris', 'Bastian', 'Kofi', 'Leander', 'Tomas', 'Aldous'], they: ['Robin', 'Rowan', 'Sorrel', 'Merrit', 'Quin', 'Ellis', 'Ash', 'Sacha', 'Linden', 'Marlow'] }, SUR = ['Fairweather', 'Hallam', 'Ashdown', 'Pell', 'Winterbourne', 'Thackeray', 'Lowe', 'Hartley', 'Merriman', 'Skye', 'Aldridge', 'Brandvold', 'Carrow', 'Fenn', 'Stroud', 'Whitlock', 'Amsel', 'Norcross'];
// The shapes behind the sliders, as figure.js wants them. sl: { id: -1 to 1 }
export function shapes(L) { const o = {}, s = L.sl || {}, base = L.f ? SOFT : {}; for (const [id, , , , a, b, k] of FL) { const v = clamp((base[id] || 0) + (s[id] || 0) * k, -1, 1); if (b) o[b] = v > 0 ? v : 0; if (a) o[a] = v < 0 ? -v : 0; } if (L.head) o['head-' + L.head] = .5; for (const k in o) if (!o[k] && !(k in KEEP)) delete o[k]; return o; }
const KEEP = { 'chin-width-decr': 1, 'mouth-upperlip-volume-incr': 1, 'mouth-lowerlip-volume-incr': 1, 'eye-scale-incr': 1, 'chin-bones-incr': 1, 'nose-scale-horiz-decr': 1, 'chin-height-decr': 1, 'eyebrows-trans-up': 1 }; // figure.js would put its own value there
const nearest = c => { let b = 0, d = 1e9; SKIN.forEach((s, i) => { const q = [16, 8, 0].reduce((a, h) => a + Math.abs((s >> h & 255) - (c >> h & 255)), 0); if (q < d) { d = q; b = i; } }); return b; };
export function randomLook(f = Math.random() < .5 ? 1 : 0) {
  const tone = pick(SKINS), skin = nearest(tone), dark = skin > 2, age = Math.random() < .7 ? rnd(.2, .42) : rnd(.42, .8), L = { ...Me.FIRST, f, tone, skin, age, h: (f ? .955 : 1.02) + rnd(-.045, .045), w: rnd(.95, 1.1), belly: Math.random() < .3 ? rnd(.1, .6) : 0, mus: rnd(.1, .7), hair: age > .7 ? pick(HAIRC.slice(-3)) : pick(dark ? HAIRC.slice(0, 3) : HAIRC.slice(0, 11)), eye: pick(dark ? EYES.slice(0, 3) : EYES), smile: rnd(.12, .4), fr: Math.random() < .25 ? rnd(.3, 1) : 0, scar: Math.random() < .12 ? 1 + Math.floor(Math.random() * 5) : 0, brow: 1 + Math.floor(Math.random() * 4), beard: 0, tash: 0, hat: '', eth: [dark ? .9 : skin === 2 ? .2 : 0, Math.random() < .12 ? .8 : 0] };
  L.hs = pick(f ? ['short', 'bob', 'long', 'braid', 'bun', 'braidbun', 'wild', 'fringe', 'slope', 'shaggy', 'curls', ...(dark ? ['afro', 'crop'] : [])] : ['crop', 'short', 'short1', 'slick', 'messy', 'queue', ...(dark ? ['afro'] : ['long'])]); if (!f && Math.random() < .4) L.beard = pick([1, 2]); if (!f && !L.beard && Math.random() < .12) L.tash = 1;
  dressUp(L); faceUp(L); return L;
}
function dressUp(L) { L.out = pick(L.f ? ['dress', 'dress', 'waist', 'coat', 'apron'] : ['waist', 'waist', 'coat', 'apron']); const d = pick(DYES), e = pick(DYES.slice(0, 6)); L.c1 = d; L.c2 = L.out === 'dress' ? pick([d, e]) : e; L.c3 = pick([0xd8d0bc, 0xb8a684, 0x8a7a5c]); L.neckC = pick([0x6a2620, 0x2f4e52, 0x8f6530, 0xd8d0bc]); }
function faceUp(L) { L.sl = {}; const n = 9; for (let i = 0; i < n; i++) { const q = pick(FL); L.sl[q[0]] = Math.round((q[4] && Math.random() < .5 ? -1 : 1) * rnd(.2, .7) * 20) / 20; } L.head = pick(HEADS)[0]; L.fx = shapes(L); }

// Man and woman each have hair, a beard and clothes of their own. Whoever switches gets something that suits, and whoever switches back finds everything as it was
const OWN = ['head', 'hs', 'beard', 'tash', 'beardC', 'brow', 'out', 'c1', 'c2', 'c3', 'neck', 'neckC', 'hat', 'hatC', 'straw'];
export function swap(L, f, own) {
  own[L.f] = { ...Object.fromEntries(OWN.filter(k => k in L).map(k => [k, L[k]])), tied: L.beardC === undefined || L.beardC === L.hair }; const o = own[f], dark = L.skin > 2; L.f = f;
  if (o) { for (const k of OWN) if (k in o) L[k] = o[k]; else delete L[k]; if (o.tied) delete L.beardC; return; }
  L.hs = pick((f ? ['long', 'braid', 'bun', 'braidbun', 'bob', 'curls', 'fringe', ...(dark ? ['afro'] : [])] : ['crop', 'short', 'short1', 'slick', 'messy', ...(dark ? ['afro'] : [])]).filter(k => k !== L.hs)); L.tash = 0; L.beard = !f && Math.random() < .4 ? pick([1, 2]) : 0; delete L.beardC; L.brow = f ? pick([1, 2]) : pick([3, 4]);
  if (f) { const c = L.c1; dressUp(L); L.out = 'dress'; L.c1 = c; L.c2 = pick([c, ...DYES.slice(0, 6)]); } else if (L.out === 'dress') { const c = L.c1; dressUp(L); L.c1 = c; } if (!f && L.hat === 'scarf') L.hat = ''; if (f && /^(square|rect|tri)/.test(L.head || '')) L.head = 'oval';
}
// ---------- the place ----------
export class Create {
  constructor(o) {
    this.o = o; const m = S.me || {}; this.m = { n: m.n || '', s: m.s || '', p: m.p || '', look: null, tr: '', up: m.up || '', gifts: [...(m.gifts || [])], flaw: m.flaw || '', keep: m.keep || '', pick: m.pick || '' }; this.L = m.look ? structuredClone(m.look) : null;
    const h = S.hour; S.hour = 8.1; try { this.I = new Indoors(DRESSING, { use() { }, id: 'shop' }); } finally { S.hour = h; } this.scene = this.I.scene; this.camera = this.I.camera; this.zoom = this.z = 0; this.yaw = this.y = .42; this.spin = 0; this.at = V3(-.05, 0, -.18); this.t = 0; this.tale = o.fresh ? TALE : TALE.slice(1); this.pages = o.looks ? LOOKS.concat('name') : [...LOOKS, ...this.tale]; this.page = 'body'; this.mir = new Mirror(this.scene, { ...GLASS, far: 20 });
    if (!this.L) { this.L = { ...randomLook(), hat: '' }; } this.sure = !!m.p; if (!this.m.p) this.m.p = this.L.f ? 'she' : 'he'; if (!this.m.n) { this.m.n = pick(NAMES[this.m.p]); this.m.s = pick(SUR); this.auto = 1; } this.build();
  }
  enter() {
    const h = S.hour; S.hour = 8.1; try { this.I.enter(); } finally { S.hour = h; } input.wantLock = false; hud.dot(false); this.ui(); this.show(this.page);
  }
  // Nothing here moves with the hour
  photo() { this.I.photo(); }
  leave() { this.box?.remove(); this.box = null; this.camera.clearViewOffset(); }
  dispose() { this.leave(); this.p?.dispose(); if (this.p) forget(this.p.s); this.mir.dispose(); this.I.free(); }
  // The body is made anew after every change, which takes about a hundredth of a second
  build() {
    const L = this.L; L.fx = shapes(L); L.me = 1; const s = structuredClone(L); if (!s.hat) delete s.hat; const old = this.p, t0 = performance.now(), p = new Person(s, this.scene); p.place(this.at.x, 0, this.at.z, this.y); if (old) { p.t = old.t; p.ph = old.ph; p.ly = old.ly; p.lp = old.lp; p.blink = old.blink; old.dispose(); if (JSON.stringify(old.s) !== JSON.stringify(s)) forget(old.s); } p.update(0); this.p = p; this.cost = damp(this.cost ?? 20, performance.now() - t0, 1, .4); this.due = 0;
  }
  change(now) { if (now) return this.build(); this.due ||= performance.now() + Math.min(160, this.cost * 2.2); }
  update(dt) {
    this.t += dt; const I = this.I, C = this.camera, t = I.t += dt, p = this.p; if (this.due && performance.now() > this.due) this.build();
    this.z = damp(this.z, this.zoom, 5, dt); this.yaw += this.spin * dt; this.spin *= Math.exp(-4 * dt); this.y = damp(this.y, this.yaw, 12, dt); this.p.place(this.at.x, 0, this.at.z, this.y);
    const k = this.z, sc = p.root.scale.y, eye = p.K.J['l-eye'][1] * sc, wide = C.aspect > 1.9 ? 1 : 0, N = this.near9?.(eye), d = lerp(2.52, N ? N[2] : 1.06, k), y = lerp(.90 * sc, N ? N[0] : eye - .035, k), back = Math.sin(this.y) * .0; C.fov = lerp(wide ? 46 : 45, N ? N[1] : 25, k); C.position.set(this.at.x + back, lerp(1.28, N ? N[0] + .14 : eye + .02, k), this.at.z + d); C.lookAt(this.at.x, y, this.at.z + lerp(0, .06, k));
    const w = innerWidth, h = innerHeight, r = this.side?.getBoundingClientRect(), off = r && r.width < w * .9 ? Math.round((w - r.left) / 2) : 0; if (off !== this.off || w !== this.w0 || h !== this.h0) { this.off = off; this.w0 = w; this.h0 = h; C.setViewOffset(w, h, off, 0, w, h); } C.updateProjectionMatrix(); C.updateMatrixWorld();
    const f = Math.cos(this.y); p.look = f > .25 ? C.position : null; p.update(dt);
    for (const [i, q] of I.lamps.entries()) q.l.intensity = (q.on ?? q.k) * (.93 + .1 * noise3(t * 5, i * 9, 0)); for (const q of I.fl) { q.f.scale.set(q.s, q.s * (1 + .16 * noise3(t * 6, q.i * 5, 1)), q.s); q.f.quaternion.copy(C.quaternion); } if (Math.random() < dt * 9) { const q = I.size; I.dust.add((Math.random() - .5) * q.w * .8, .4 + Math.random() * 2, (Math.random() - .5) * q.d * .8, (Math.random() - .5) * .03, -.012, (Math.random() - .5) * .03, { life: 7, size: .006, c: [.9, .8, .6], a: .4, fadeIn: .3 }); } I.dust.update(dt); this.mir.draw(C, k < .5);
  }
  // ---------- the window at the side ----------
  ui() {
    this.box?.remove(); const stage = el('div', 'cstage'); this.side = el('div', 'cside'); this.box = el('div', 'creator' + (this.o.looks ? ' looks' : ''), stage, this.side); document.getElementById('ui').prepend(this.box); this.tip = el('div', 'ctip', input.touch ? 'Drag to turn. Pinch to look closer.' : 'Drag to turn. Scroll to look closer.'); this.eyeB = btn('Look closer', () => { this.zoom = this.zoom > .5 ? 0 : 1; this.label(); }); stage.append(this.tip, el('div', 'cview', btn('Turn', () => { this.yaw += PI / 2; }), this.eyeB));
    const P = new Map(); let pd = 0; stage.addEventListener('pointerdown', e => { if (e.target.closest('button') || e.button) return; P.set(e.pointerId, [e.clientX, e.clientY]); pd = 0; try { stage.setPointerCapture(e.pointerId); } catch { /* already lifted again */ } this.tip.classList.add('gone'); });
    stage.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q) return; if (P.size === 1) { const dx = e.clientX - q[0]; this.yaw += dx * .0085; if (this.near9 && this.zoom > .3) this.up9 = clamp((this.up9 || 0) + (e.clientY - q[1]) * .0022, -1.2, 1.2); } q[0] = e.clientX; q[1] = e.clientY; if (P.size === 2) { const [a, b] = [...P.values()], d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (pd) { this.zoom = clamp(this.zoom + (d - pd) / 260); this.label(); } pd = d; } }); const up = e => { P.delete(e.pointerId); pd = 0; }; stage.addEventListener('pointerup', up); stage.addEventListener('pointercancel', up); stage.addEventListener('wheel', e => { e.preventDefault(); this.zoom = clamp(this.zoom - Math.sign(e.deltaY) * .16); this.label(); }, { passive: false });
  }
  label() { const t = this.eyeB; if (t) t.textContent = this.zoom > .5 ? 'Step back' : 'Look closer'; }
  show(id, keep) {
    const top = keep ? this.body?.scrollTop || 0 : 0; this.page = id; const i = this.pages.indexOf(id), tale = TALE.includes(id), g = this.o.looks ? null : el('div', 'cgroup', ...[['How you look', LOOKS], ['Who you are', this.tale]].map(([n, L]) => { const b = btn(n, () => this.show(L[0])); b.classList.toggle('on', L.includes(id)); return b; })), set = this.o.looks ? this.pages : tale ? this.tale : LOOKS, last = i === this.pages.length - 1;
    const tabs = el('div', 'ctabs', set.map(q => { const b = btn(PAGE[q].n, () => this.show(q)); b.classList.toggle('on', q === id); if (this.need(q)) b.classList.add('need'); return b; })); if (!keep) { if (!tale || id === 'name') { this.zoom = id === 'face' || id === 'hair' ? 1 : 0; this.label(); } }
    this.body = el('div', 'cbody', PAGE[id].f(this)); this.side.replaceChildren(...[g, tabs, this.body, el('div', 'cfoot', PAGE[id].r ? btn('Surprise me', () => { PAGE[id].r(this); this.show(id, 1); }) : null, this.o.back && i === 0 ? btn('Back', () => this.o.back()) : i > 0 ? btn('Back', () => this.show(this.pages[i - 1])) : null, last || this.o.looks ? btn(this.o.fresh ? 'Begin' : 'Done', () => this.finish(), { pri: 1 }) : btn('Next', () => this.show(this.pages[i + 1]), { pri: 1 }))].filter(Boolean)); this.body.scrollTop = top;
  }
  again() { this.show(this.page, 1); }
  slots() { return 2 + (this.m.flaw ? 1 : 0); }
  // What is still missing on a page, in words
  need(q) { const m = this.m; if (this.o.looks && q !== 'name') return ''; if (q === 'trade' && !m.tr) return 'a trade'; if (q === 'up' && !m.up) return 'where you grew up'; if (q === 'gifts') { const n = this.slots() - m.gifts.length; if (n > 0) return n > 1 ? `${n} gifts` : 'one more gift'; if (m.gifts.includes('knew') && !m.pick) return 'the skill that you know already'; } if (q === 'keep' && !m.keep) return 'something that you brought with you'; if (q === 'name' && !m.n.trim()) return 'a name'; return ''; }
  finish() {
    const L = this.pages.filter(q => this.need(q)); if (L.length) { const w = L.map(q => this.need(q)); toast(`You still have to choose ${w.length > 1 ? w.slice(0, -1).join(', ') + ' and ' + w[w.length - 1] : w[0]}.`, '', 5000); return this.show(L[0]); }
    this.build(); const m = this.m, out = { ...(S.me || {}), n: m.n.trim(), s: m.s.trim(), p: m.p, look: structuredClone(this.L) }; if (!this.o.looks) Object.assign(out, { ...(this.o.fresh ? { tr: m.tr } : {}), up: m.up, gifts: m.gifts, flaw: m.flaw, keep: m.keep, pick: m.gifts.includes('knew') ? m.pick : '' }); sfx('quest'); this.o.done(out);
  }
}

// ---------- the pages ----------
export const row = (n, a, b, v, min, max, step, fn) => { const i = el('input'); i.type = 'range'; i.min = min; i.max = max; i.step = step; i.value = v; i.setAttribute('aria-label', n); i.oninput = () => fn(+i.value); return el('label', 'csl', el('b', '', n), el('i', '', a), i, el('i', '', b)); };
export const chips = (L, cur, fn, cls = '') => el('div', 'cchips ' + cls, L.map(([k, n]) => { const b = btn(n, () => fn(k)); b.classList.toggle('on', k === cur); return b; }));
export const dots = (L, cur, fn, what) => el('div', 'cdots', L.map((c, i) => { const b = el('button', ''); b.style.background = hex(c); b.setAttribute('aria-label', `${what} ${i + 1}`); b.classList.toggle('on', c === cur); b.onclick = e => { e.stopPropagation(); b.blur(); sfx('click'); fn(c); }; return b; }));
const h4 = t => el('h4', '', t);
const set = (c, k, v, soft) => { c.L[k] = v; c.change(!soft); if (!soft) c.again(); };
const cards = (o, on, fn, more) => el('div', 'ccards', Object.entries(o).map(([k, q]) => { const b = el('button', 'ccard' + (on(k) ? ' on' : ''), el('b', '', q.n), el('span', '', q.d), ...(more?.(k, q) || []).map(t => el('small', '', t))); b.onclick = e => { e.stopPropagation(); b.blur(); sfx('click'); fn(k); }; return b; }));

const PAGE = {
  body: { n: 'Body', r: c => { const f = c.L.f, k = randomLook(f); Object.assign(c.L, { h: k.h, w: k.w, belly: k.belly, mus: k.mus, tone: k.tone, skin: k.skin, eth: k.eth, age: k.age }); c.change(1); }, f: c => { const L = c.L; return [
    h4('Body'), chips([[1, 'Woman'], [0, 'Man']], L.f, f => { if (f === L.f) return; const d = L.f ? .955 : 1.02; L.h = clamp(L.h - d + (f ? .955 : 1.02), .9, 1.09); swap(L, f, c.own ||= {}); if (!c.sure) { c.m.p = f ? 'she' : 'he'; if (c.auto) c.m.n = pick(NAMES[c.m.p]); } c.change(1); c.again(); }),
    row('Height', 'short', 'tall', L.h, L.f ? .89 : .94, L.f ? 1.03 : 1.09, .005, v => set(c, 'h', v, 1)), row('Build', 'slim', 'broad', L.w, .92, 1.2, .01, v => set(c, 'w', v, 1)), row('Belly', 'flat', 'round', L.belly || 0, 0, 1, .05, v => set(c, 'belly', v, 1)), L.f ? null : row('Muscles', 'few', 'many', L.mus ?? .3, 0, 1, .05, v => set(c, 'mus', v, 1)), row('Age', 'young', 'old', L.age, .19, .9, .01, v => set(c, 'age', v, 1)),
    h4('Skin'), dots(SKINS, L.tone ?? SKIN[L.skin], v => { L.tone = v; L.skin = nearest(v); const d = L.skin > 2; if (!L.ethOwn) L.eth = [d ? .9 : L.skin === 2 ? .2 : 0, L.eth?.[1] || 0]; c.change(1); c.again(); }, 'Skin'),
    h4('Features'), chips([['E', 'Northern'], ['A', 'Southern'], ['S', 'Eastern']], (L.eth?.[1] || 0) > .4 ? 'S' : (L.eth?.[0] || 0) > .4 ? 'A' : 'E', k => { L.eth = k === 'S' ? [0, .9] : k === 'A' ? [.9, 0] : [0, 0]; L.ethOwn = 1; c.change(1); c.again(); }),
  ]; } },
  face: { n: 'Face', r: c => { faceUp(c.L); c.L.eye = pick(c.L.skin > 2 ? EYES.slice(0, 3) : EYES); c.change(1); }, f: c => { const L = c.L; L.sl ||= {}; return [
    h4('Shape'), chips(HEADS, L.head || '', v => set(c, 'head', v)), h4('Colour of your eyes'), dots(EYES, L.eye, v => set(c, 'eye', v), 'Eyes'), row('Expression', 'serious', 'smiling', L.smile ?? .22, 0, .7, .02, v => set(c, 'smile', v, 1)),
    ...F.flatMap(([n, R]) => [h4(n), ...R.map(([id, t, a, b, neg]) => row(t, a, b, L.sl[id] || 0, neg ? -1 : 0, 1, .05, v => { if (v) L.sl[id] = v; else delete L.sl[id]; c.change(); }))]),
    h4('Freckles'), row('Freckles', 'none', 'many', L.fr || 0, 0, 1, .05, v => set(c, 'fr', v, 1)), h4('A scar'), chips(SCARS, L.scar || 0, v => set(c, 'scar', v)), el('div', 'acts', btn('Plain face again', () => { L.sl = {}; L.head = ''; L.fr = 0; L.scar = 0; c.change(1); c.again(); })),
  ]; } },
  hair: { n: 'Hair', r: c => { const k = randomLook(c.L.f); Object.assign(c.L, { hs: k.hs, hair: k.hair, beard: k.beard, tash: k.tash, brow: k.brow }); c.change(1); }, f: c => { const L = c.L; return [
    h4('Hair'), chips(HAIRS, L.hs, v => set(c, 'hs', v)), h4('Colour'), dots(HAIRC, L.hair, v => { if (L.beardC === L.hair) L.beardC = v; set(c, 'hair', v); }, 'Hair'), h4('Eyebrows'), chips([[1, 'Fine'], [2, 'Arched'], [3, 'Straight'], [4, 'Heavy']], L.brow ?? (L.f ? 1 : 3), v => set(c, 'brow', v)),
    h4('Beard'), chips(BEARDS, L.beard ? L.beard : L.tash ? 't' : 0, v => { L.beard = v === 't' ? 0 : v; L.tash = v === 't' ? 1 : 0; c.change(1); c.again(); }), ...(L.beard || L.tash ? [h4('Colour of your beard'), dots(HAIRC, L.beardC ?? L.hair, v => set(c, 'beardC', v), 'Beard')] : []),
  ]; } },
  wear: { n: 'Clothes', r: c => { dressUp(c.L); c.change(1); }, f: c => { const L = c.L, o = L.out; return [
    h4('What you wear'), chips(OUTS, o, v => set(c, 'out', v)), h4({ coat: 'Coat', waist: 'Waistcoat', apron: 'Neckerchief', dress: 'Dress', robe: 'Robe' }[o]), dots(DYES, o === 'apron' ? L.neckC : L.c1, v => { if (o === 'apron') { L.neckC = v; L.neck = 'kerchief'; } else L.c1 = v; c.change(1); c.again(); }, 'Colour'),
    ...(o === 'robe' ? [] : [h4(o === 'dress' ? 'Skirt' : 'Trousers'), dots(DYES, L.c2, v => set(c, 'c2', v), 'Colour')]), ...(o === 'coat' || o === 'apron' || o === 'dress' ? [h4({ coat: 'Waistcoat', apron: 'Shirt', dress: 'Blouse' }[o]), dots(DYES, L.c3, v => set(c, 'c3', v), 'Colour')] : []), ...(o === 'waist' ? [h4('Neckerchief'), dots(DYES, L.neckC, v => set(c, 'neckC', v), 'Colour')] : []),
    h4('Hat'), chips(HATL, L.hat || '', v => { L.hat = v; L.straw = v === 'straw' ? 1 : 0; if (v) L.hatC = v === 'straw' ? 0xc9a55e : L.hatC && L.hatC !== 0xc9a55e ? L.hatC : 0x3a3428; c.change(1); c.again(); }), ...(L.hat && L.hat !== 'straw' ? [h4('Colour of your hat'), dots(DYES, L.hatC, v => set(c, 'hatC', v), 'Colour')] : []),
  ]; } },
  trade: { n: 'Trade', r: c => { c.m.tr = pick(KEYS); }, f: c => [el('p', 'cp', 'What do you do for a living? That is how you begin, and you can learn all the others later. The dots say how hard the first weeks will be.'), cards(Object.fromEntries(KEYS.slice().sort((a, b) => TRADE[a].hard - TRADE[b].hard).map(k => [k, { n: TRADE[k].n, d: TRADE[k].day }])), k => c.m.tr === k, k => { c.m.tr = k; c.again(); }, k => [`${'\u25cf'.repeat(TRADE[k].hard)}${'\u25cb'.repeat(5 - TRADE[k].hard)} ${HARD[TRADE[k].hard]}`, TRADE[k].why])] },
  up: { n: 'Past', r: c => { c.m.up = pick(Object.keys(Me.UPS)); }, f: c => [el('p', 'cp', 'Where did you grow up? You learned something there, and somebody from those days lives in Caldmere now.'), cards(Me.UPS, k => c.m.up === k, k => { c.m.up = k; c.again(); }, (k, q) => [`You already know \u201c${SKILL[q.sk].n}\u201d (${BRANCH[SKILL[q.sk].b].n.toLowerCase()}). ${desc(q.sk)}`, q.w])] },
  gifts: { n: 'Gifts', r: c => { const L = Object.keys(Me.GIFTS).filter(k => k !== 'knew').sort(() => Math.random() - .5); c.m.gifts = L.slice(0, c.slots()); }, f: c => { const m = c.m, n = c.slots(); return [
    el('p', 'cp', `What are you good at? Choose ${n === 2 ? 'two. If you also choose a flaw, you may have a third.' : 'three.'}`), el('p', 'cnum', `${m.gifts.length} of ${n} chosen`), cards(Me.GIFTS, k => m.gifts.includes(k), k => { if (m.gifts.includes(k)) m.gifts = m.gifts.filter(q => q !== k); else { if (m.gifts.length >= n) m.gifts.shift(); m.gifts.push(k); } c.again(); }, (k, q) => Me.words(q.g)),
    ...(m.gifts.includes('knew') ? [h4('Which skill did you know already?'), known(c)] : []),
  ]; } },
  flaw: { n: 'Flaw', f: c => { const L = Object.fromEntries(Object.entries(Me.FLAWS).filter(([, q]) => c.o.fresh || !q.start)), m = c.m, off = () => { while (m.gifts.length > c.slots()) m.gifts.pop(); }; return [el('p', 'cp', 'Nobody is perfect. You don\u2019t have to choose one of these, but if you do, you get a third gift.'), cards({ '': { n: 'None', d: 'You can\u2019t think of any. That may be one.' }, ...L }, k => m.flaw === k, k => { m.flaw = k; off(); c.again(); }, (k, q) => q.e ? [q.e] : [])]; } },
  keep: { n: 'Keepsake', r: c => { c.m.keep = pick(Object.keys(Me.KEEPS)); }, f: c => [el('p', 'cp', 'What is the one thing from home that you would never sell?'), cards(Me.KEEPS, k => c.m.keep === k, k => { c.m.keep = k; c.again(); }, (k, q) => Me.words(q.g))] },
  name: { n: 'Name', r: c => { c.m.n = pick(NAMES[c.m.p] || NAMES.they); c.m.s = pick(SUR); c.auto = 1; }, f: c => { const m = c.m, inp = (k, t, max) => { const i = el('input', 'txt'); i.type = 'text'; i.maxLength = max; i.value = m[k]; i.spellcheck = false; i.autocomplete = 'off'; i.setAttribute('aria-label', t); i.oninput = () => { m[k] = i.value; if (k === 'n') c.auto = 0; }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') i.blur(); }; return el('label', 'cname', el('b', '', t), i); }; return [
    el('p', 'cp', 'What do they call you? Your name will be on the sign over your shop, and on the letters that you get.'), inp('n', 'First name', 18), inp('s', 'Surname', 20), h4('When people talk about you, they say'), chips([['she', 'She'], ['he', 'He'], ['they', 'They']], m.p, v => { m.p = v; c.sure = 1; if (c.auto) m.n = pick(NAMES[v]); c.again(); }), ...(c.o.looks ? [] : [h4('In short'), short9(c)]),
  ]; } },
};
const LOOKS = ['body', 'face', 'hair', 'wear'], TALE = ['trade', 'up', 'gifts', 'flaw', 'keep', 'name'], HARD = ['', 'The easiest start', 'A fairly easy start', 'Neither easy nor hard', 'A hard start', 'The hardest start'];
const desc = id => { const d = SKILL[id]?.d; try { return typeof d === 'function' ? d(1) : d || ''; } catch { return ''; } };
function known(c) { const L = Me.FIRSTS().filter(id => id !== Me.UPS[c.m.up]?.sk), s = el('select', ''); s.append(el('option', '', 'Choose a skill')); s.firstChild.value = ''; let g = null, b = ''; for (const id of L) { const q = SKILL[id]; if (q.b !== b) { b = q.b; g = el('optgroup'); g.label = BRANCH[b].n; s.append(g); } const o = el('option', '', q.n); o.value = id; g.append(o); } s.value = c.m.pick || ''; s.onchange = () => { c.m.pick = s.value; sfx('click'); c.again(); }; return el('div', 'cknown', s, c.m.pick ? el('p', '', desc(c.m.pick)) : null); }
const short9 = c => { const m = c.m, U = Me.UPS[m.up], L = []; if (c.o.fresh && TRADE[m.tr]) L.push(`You are ${TRADE[m.tr].one}.`); if (U) L.push(`You grew up ${U.n[0].toLowerCase() + U.n.slice(1)}.`); if (m.gifts.length) L.push('Your gifts: ' + m.gifts.map(k => Me.GIFTS[k].n.toLowerCase()).join(', ') + '.'); if (m.flaw) L.push(`Your flaw: ${Me.FLAWS[m.flaw].n.toLowerCase()}.`); if (m.keep) L.push(`You brought ${Me.KEEPS[m.keep].n.toLowerCase()}.`); return el('div', 'cshort', L.map(t => el('p', '', t))); };

