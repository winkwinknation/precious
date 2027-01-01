// Drawing a piece of clothing: whoever it is for stands in front of the mirror and wears it while you draw, and everything you change can be seen on them at once.
// The place, the mirror and the turning come from create.js. What the words of a design mean is in tailor.js, what it costs in cloth.js
import { clamp, damp } from './core.js';
import { el, btn, toast } from './ui.js';
import { Create, row, chips, dots } from './create.js';
import { Person } from './people.js';
import { forget } from './figure.js';
import { sfx } from './audio.js';
import { FAB, FK, TONES, PAT, CUT, CK, cutOf, can, plain, baseName, metreCost } from './cloth.js';

const pick = L => L[Math.floor(Math.random() * L.length)], rnd = (a, b) => a + Math.random() * (b - a), h4 = t => el('h4', '', t);
// ---------- what there is to choose from ----------
const SLV = { none: 'None', cap: 'Just a cap', close: 'Narrow', straight: 'Straight', loose: 'Loose', puff: 'Puffed', bell: 'Wide at the end', bishop: 'Gathered at the wrist', mutton: 'Full at the top' }, NCK = { shoulder: 'Close', round: 'Round', high: 'High', boat: 'Wide', scoop: 'Deep', v: 'Pointed', square: 'Square', heart: 'Heart' };
const COL = { none: 'None', stand: 'Standing', turn: 'Turned down', flat: 'Round and flat', sailor: 'Sailor', frill: 'Frill', ruff: 'Ruff', bow: 'Bow', lapel: 'Lapels', shawl: 'Shawl', hood: 'Hood' }, CLO = { none: 'None', buttons: 'Buttons', small: 'Many small buttons', double: 'Two rows', laces: 'Laces' }, HEM = { none: 'Plain', band: 'A band', rows: 'Three rows', frill: 'A frill', frills: 'Frills all the way' }, BEL = { none: 'None', belt: 'Belt', sash: 'Sash', bow: 'Sash with a bow' };
export const OPT = {
  s: { shirt: ['straight', 'loose', 'close', 'puff', 'bell', 'bishop', 'mutton'], dress: ['none', 'cap', 'close', 'straight', 'loose', 'puff', 'bell', 'bishop', 'mutton'], jacket: ['straight', 'close', 'loose', 'bell', 'mutton'], coat: ['straight', 'close', 'loose', 'bell', 'mutton'] },
  n: { shirt: ['shoulder', 'round', 'high', 'boat', 'scoop', 'v', 'square'], dress: ['round', 'high', 'boat', 'scoop', 'v', 'square', 'heart'], vest: ['v', 'round', 'scoop', 'high', 'square'] },
  c: { shirt: ['none', 'stand', 'turn', 'flat', 'frill', 'ruff', 'bow'], dress: ['none', 'stand', 'turn', 'flat', 'sailor', 'frill', 'ruff', 'bow'], vest: ['none', 'lapel', 'shawl'], jacket: ['lapel', 'shawl', 'stand', 'turn', 'none'], coat: ['lapel', 'shawl', 'stand', 'turn', 'none'], cloak: ['stand', 'hood', 'turn'] },
  b: { shirt: ['none', 'buttons', 'small', 'laces'], dress: ['none', 'buttons', 'small', 'laces'], vest: ['buttons', 'small', 'double', 'laces'], jacket: ['buttons', 'double', 'small', 'none'], coat: ['double', 'buttons', 'small', 'none'], trousers: ['none', 'buttons'] },
  hm: { skirt: ['none', 'band', 'rows', 'frill', 'frills'], dress: ['none', 'band', 'rows', 'frill', 'frills'], coat: ['none', 'band', 'rows'] }, sa: { skirt: ['none', 'belt', 'sash', 'bow'], dress: ['none', 'belt', 'sash', 'bow'], vest: ['none', 'belt'], jacket: ['none', 'belt'], coat: ['none', 'belt'] },
};
const WORDS = { s: SLV, n: NCK, c: COL, b: CLO, hm: HEM, sa: BEL }, BUT = [0xb08a44, 0xc9ccd0, 0xd8ccb0, 0x2a1a12, 0x17161a, 0x8f2d22, 0x27365c, 0x24483c], opts = (g, k) => (OPT[k][g.t] || []).map(v => [v, WORDS[k][v]]);
// The parts that can have a cloth of their own
export const parts = g => [['m', { dress: 'Bodice', cloak: 'Cloak' }[g.t] || 'The whole piece'], ...(g.t === 'dress' ? [['m2', 'Skirt']] : can(g, 'sleeve') && g.s !== 'none' ? [['m2', 'Sleeves']] : []), ...(can(g, 'trim') && (g.c && g.c !== 'none' && !['lapel', 'shawl'].includes(g.c) || g.cf || g.fr || g.p || g.hm && g.hm !== 'none' || g.t === 'vest') || ['lapel', 'shawl'].includes(g.c) ? [['m3', { vest: 'Edges', skirt: 'Hem', jacket: 'Collar', coat: 'Collar' }[g.t] || 'Collar and trim']] : []), ...(can(g, 'lining') ? [['m4', 'Lining']] : []), ...(g.sa && g.sa !== 'none' ? [['sam', g.sa === 'belt' ? 'Belt' : 'Sash']] : [])];
// Some things don't go together: a long coat without any width would catch on the legs
export function tidy(g) {
  for (const k in OPT) if (OPT[k][g.t] && g[k] !== undefined && !OPT[k][g.t].includes(g[k])) g[k] = OPT[k][g.t][0]; if (g.t === 'coat' && (g.l ?? .5) > .6) g.f = Math.max(g.f ?? .4, .3 + (g.l - .6) * .5); if (['cap', 'none'].includes(g.s)) delete g.cf; if (['jacket', 'coat'].includes(g.t)) { if (g.m2) g.sm = 1; else delete g.sm; } for (const k of ['m2', 'm3', 'm4', 'sam']) if (g[k] && !g[k].f) delete g[k]; return g;
}
// Something nobody has asked for
export function chance(d, fabs) {
  const g = plain(d), f = pick(fabs), c = () => pick(TONES), M = (F = f) => ({ f: F, c: c(), ...(Math.random() < .45 ? { p: 1 + Math.floor(Math.random() * (PAT.length - 1)), d: c(), s: 1 + Math.floor(Math.random() * 5) } : {}) }); g.m = M(); delete g.m2; delete g.m3; delete g.m4; for (const k in OPT) if (OPT[k][g.t]) g[k] = Math.random() < .25 ? OPT[k][g.t][0] : pick(OPT[k][g.t]); for (const k of ['l', 'w', 'f', 'g', 'nd', 'sw', 'op', 'cw']) if (k in g) g[k] = Math.round(rnd(.15, .95) * 20) / 20;
  if ('sl' in g) g.sl = pick([.55, 1.1, 1.5, 1.9, 1.97]); if (can(g, 'high')) g.h = Math.round(rnd(-.4, .9) * 10) / 10; if (Math.random() < .6) g.m3 = M(pick(fabs)); if (Math.random() < .3 && can(g, 'second')) g.m2 = M(f); if (can(g, 'lining') && Math.random() < .6) g.m4 = { f: pick(fabs), c: c() }; if (can(g, 'close')) g.bc = pick(BUT); if (can(g, 'pocket')) g.p = pick([0, 1, 1, 2]); if (can(g, 'sleeve')) g.cf = pick([0, 1, 1, 2]); if (['skirt', 'dress'].includes(g.t)) g.pl = Math.random() < .25 ? 1 : 0; if (g.sa && g.sa !== 'none') g.sam = { f: g.sa === 'belt' ? 'felt' : pick(fabs), c: c() }; return tidy(g);
}

// o: { g: the design, spec: who wears it, cuts: the kinds that may be chosen here, fabs: the cloth there is, next: a line about the cloth there isn't yet, mine: designs that were kept [{ n, d, g }], info(g): nodes that stand below, keep(g), done(g), back }
export class Draw extends Create {
  constructor(o) { super({ looks: 1, ...o }); this.pages = ['cut', 'shape', 'parts', 'cloth', 'name'].filter(k => k !== 'cut' || (o.cuts || []).length > 1 || o.mine?.length); this.page = this.pages[0]; this.part = 'm'; }
  get g() { return this.o.g; }
  build() {
    const g = tidy(this.o.g), s = structuredClone(this.o.spec || {}); delete s.hat; s.clean = 1; s.wear = [structuredClone(g)]; const old = this.p, t0 = performance.now(), p = new Person(s, this.scene); p.place(this.at.x, 0, this.at.z, this.y); if (old) { p.t = old.t; p.ph = old.ph; p.ly = old.ly; p.lp = old.lp; p.blink = old.blink; old.dispose(); if (JSON.stringify(old.s) !== JSON.stringify(s)) forget(old.s); } p.update(0); this.p = p; this.cost = damp(this.cost ?? 60, performance.now() - t0, 1, .4); this.due = 0; this.tell();
  }
  tell() { this.line?.replaceChildren(...(this.o.info?.(this.g) || [])); }
  ui() { super.ui(); this.box.classList.add('draw'); }
  show(id, keep) {
    const top = keep ? this.body?.scrollTop || 0 : 0; this.page = id; if (!keep) { this.zoom = id === 'parts' ? .36 : 0; this.label(); } const i = this.pages.indexOf(id), o = this.o;
    const tabs = el('div', 'ctabs', this.pages.map(q => { const b = btn(PAGE[q].n, () => this.show(q)); b.classList.toggle('on', q === id); return b; })); this.body = el('div', 'cbody', PAGE[id].f(this)); this.line = el('div', 'cinfo');
    this.side.replaceChildren(tabs, this.body, this.line, el('div', 'cfoot', btn('Back', () => i > 0 ? this.show(this.pages[i - 1]) : o.back()), btn('Surprise me', () => { const n = chance(cutOf(this.g), o.fabs); if (o.fix) o.fix(n); this.take(n); this.show(id, 1); }), i < this.pages.length - 1 ? btn('Next', () => this.show(this.pages[i + 1])) : null, btn(o.go || 'Make it', () => { if (this.due) this.build(); sfx('page'); o.done(this.g); }, { pri: 1 }))); this.body.scrollTop = top; this.tell();
  }
  take(n) { const g = this.g; for (const k in g) delete g[k]; Object.assign(g, structuredClone(n)); this.change(1); }
  set(k, v, soft) { if (v === undefined) delete this.g[k]; else this.g[k] = v; this.change(!soft); if (!soft) this.again(); }
}

const yes = (c, k, t, a = 'No', b = 'Yes') => [h4(t), chips([[0, a], [1, b]], c.g[k] ? 1 : 0, v => c.set(k, v))], choose = (c, k, t) => c.g && OPT[k][c.g.t] ? [h4(t), chips(opts(c.g, k), c.g[k] ?? OPT[k][c.g.t][0], v => c.set(k, v))] : [], sl = (c, k, t, a, b, d, lo = 0, hi = 1, st = .05) => row(t, a, b, c.g[k] ?? d, lo, hi, st, v => c.set(k, v, 1));
const PAGE = {
  cut: { n: 'Cut', f: c => { const o = c.o, at = cutOf(c.g); return [...(o.cuts?.length > 1 ? [h4('What is it going to be?'), chips(o.cuts.map(k => [k, CUT[k].name]), at, k => { if (k === at) return; const was = c.g, n = plain(k); n.m = { ...was.m }; if (n.m2) n.m2 = { ...was.m }; c.take(n); c.again(); }), el('p', 'cp', CUT[at].blurb)] : []), ...(o.mine?.length ? [h4('Designs that you have kept'), el('div', 'cmine', o.mine.filter(q => !o.cuts || o.cuts.includes(q.d)).map(q => { const b = el('button', 'cmi', o.pic(q.g), el('span', '', q.n)); b.onclick = e => { e.stopPropagation(); b.blur(); sfx('page'); c.take(q.g); c.again(); }; return b; }))] : [])]; } },
  shape: { n: 'Shape', f: c => { const g = c.g; return [
    h4('How it hangs'), g.t === 'vest' ? null : sl(c, 'l', 'Length', 'short', 'long', .5), can(g, 'waist') ? sl(c, 'w', 'Waist', 'loose', 'close', .6) : null, can(g, 'flare') ? sl(c, 'f', g.t === 'trousers' ? 'Legs' : 'Width', 'narrow', 'wide', .4) : null, can(g, 'gather') ? sl(c, 'g', 'Folds', 'few', 'many', .5) : null, can(g, 'high') ? sl(c, 'h', 'Waistline', 'low', 'high', 0, -1, 1, .1) : null, ['jacket', 'coat'].includes(g.t) ? sl(c, 'op', 'Front', 'closed', 'cut away', .2) : null,
    ...(can(g, 'sleeve') ? [...choose(c, 's', 'Sleeves'), ...(['none', 'cap'].includes(g.s) ? [] : [sl(c, 'sl', 'Length', 'short', 'long', 1.95, .42, 1.97, .05), sl(c, 'sw', 'Fullness', 'little', 'a lot', .6)]), ...(['none', 'cap'].includes(g.s) ? [] : [h4('Cuffs'), chips([[0, 'None'], [1, 'Small'], [2, 'Wide']], g.cf || 0, v => c.set('cf', v))])] : []),
    ...(['skirt', 'dress'].includes(g.t) ? yes(c, 'pl', 'Pleats') : []), ...(g.t === 'trousers' ? yes(c, 'cr', 'A crease down the front') : []), ...(g.t === 'shirt' ? yes(c, 'out', 'How it is worn', 'Tucked in', 'Over the trousers') : []), ...(g.t === 'vest' ? yes(c, 'pt', 'Two points at the front') : []), ...(g.t === 'apron' ? [h4('Bib'), chips([[0, 'No'], [1, 'Yes']], g.bib === 0 ? 0 : 1, v => c.set('bib', v))] : []),
  ]; } },
  parts: { n: 'Details', f: c => { const g = c.g; return [
    ...choose(c, 'n', 'Neckline'), OPT.n[g.t] && !['shoulder', 'high'].includes(g.n) ? sl(c, 'nd', 'Depth', 'small', 'deep', .5, .1, .9) : null, ...choose(c, 'c', 'Collar'), ['lapel', 'shawl'].includes(g.c) ? sl(c, 'cw', 'Lapels', 'narrow', 'wide', .5) : null, ...choose(c, 'b', 'How it closes'), ...(OPT.b[g.t] && g.b && !['none', 'laces'].includes(g.b) ? [h4('Buttons'), dots(BUT, g.bc ?? BUT[0], v => c.set('bc', v), 'Buttons')] : []),
    ...(can(g, 'pocket') ? [h4('Pockets'), chips(g.t === 'apron' ? [[0, 'None'], [1, 'Two']] : [[0, 'None'], [1, 'Two'], [2, 'Three']], g.p || 0, v => c.set('p', v))] : []), ...choose(c, 'sa', 'Round the waist'), ...choose(c, 'hm', 'The hem'), ...(g.t === 'shirt' ? yes(c, 'fr', 'A frill down the front') : []), ...(g.t === 'dress' ? yes(c, 'ne', 'A border round the neck') : []),
  ].filter(Boolean); } },
  cloth: { n: 'Cloth', f: c => {
    const g = c.g, P = parts(g), k = c.part = P.some(q => q[0] === c.part) ? c.part : 'm', own = k === 'm' || !!g[k], m = g[k] || g.m, put = q => { g[k] = { ...m, ...q }; if (!g[k].p) { delete g[k].p; delete g[k].d; delete g[k].s; } c.change(1); c.again(); };
    return [P.length > 1 ? h4('Which part?') : null, P.length > 1 ? chips(P, k, v => { c.part = v; c.again(); }) : null, ...(k === 'm' ? [] : [h4('Its cloth'), chips([[0, 'The same as the rest'], [1, 'Its own']], own ? 1 : 0, v => { if (v) g[k] = { ...m, c: pick(TONES) }; else delete g[k]; c.change(1); c.again(); })]), ...(own ? [
      h4('What is it made of?'), chips(c.o.fabs.map(f => [f, FAB[f].n]), m.f, f => put({ f })), el('p', 'cp', `${FAB[m.f].d} ${metreCost(m)} crowns a metre.`), c.o.next ? el('p', 'cp dim', c.o.next) : null, h4('Colour'), dots(TONES, m.c, v => put({ c: v }), 'Colour'), h4('Pattern'), chips(PAT.map((q, i) => [i, q[4]]), m.p || 0, v => put({ p: v, d: m.d ?? 0xf0e8d8, s: m.s ?? 3 })), ...(m.p ? [h4('Its second colour'), dots(TONES, m.d, v => put({ d: v }), 'Colour'), row('Size', 'small', 'large', m.s ?? 3, 0, 7, 1, v => { m.s = v; c.change(); })] : [])] : [])].filter(Boolean);
  } },
  name: { n: 'Name', f: c => { const g = c.g, i = el('input', 'txt'); i.type = 'text'; i.maxLength = 34; i.value = g.nm || ''; i.placeholder = baseName({ ...g, nm: '' }); i.spellcheck = false; i.autocomplete = 'off'; i.setAttribute('aria-label', 'Name'); i.oninput = () => { const v = i.value.trim(); if (v) g.nm = v; else delete g.nm; }; i.onkeydown = e => { e.stopPropagation(); if (e.key === 'Enter') i.blur(); }; return [el('p', 'cp', 'You can give it a name of its own. Then that is what people will ask for.'), el('label', 'cname', el('b', '', 'Name'), i), el('div', 'acts', btn('Keep this design', () => { c.o.keep?.(structuredClone(g)); toast('It’s in your book now. You can make it again, or change it, whenever you like.', 'good', 4500); }))]; } },
};
void FK; void CK; void clamp;
