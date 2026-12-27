// DOM interface: HUD, crafting overlay, dialogue and panels. All text goes in through textContent.
import { THREE, renderer, input, releaseLock, clamp, fsMat, fsPass, PI, TAU } from './core.js';
import { sfx } from './audio.js';
import { speak, hush, speaking, mouth } from './voice.js';

const root = document.getElementById('ui') || document.createElement('div');
// The same instructions for a finger as for a mouse and keys.
const WORDS = [[/Hold the mouse button/g, 'Hold your finger down'], [/Hold the left (mouse )?button to dig/, 'Hold Dig to dig'], [/A and D turn the piece, W and S tip it(, or hold Shift and move the mouse)?/, 'The stick turns and tips the piece, and so does dragging with two fingers'], [/Scroll, or use W and S, then lock it/, 'Slide your finger up or down to turn it, then lock it'],
  [/\bClick\b/g, 'Tap'], [/ (Press|press) M to (see|look)/g, ' Tap Map to $2'], [/Press M to/g, 'Tap Map to'], [/Press T in the mine/, 'Tap Fork in the mine'], [/ Q to stop\./, ''], [/Change to the chisel \(2\)/, 'Change to the chisel'], [/Click to look around\. W A S D to walk, Shift to run, E to use things and talk\./, 'Left thumb to walk, and push further to run. Right thumb to look around. Tap to use things and talk.']];
WORDS.unshift(WORDS.pop()); export const say = t => { if (input.touch && typeof t === 'string' && /lick|mouse|button|W and S|ress |Q to|\(2\)/.test(t)) for (const [a, b] of WORDS) t = t.replace(a, b); return t; };
export function el(tag, cls, ...kids) { const e = document.createElement(tag); if (cls) e.className = cls; for (const k of kids.flat(9)) if (k !== null && k !== undefined && k !== false) e.append(k.nodeType ? k : document.createTextNode(say(k))); return e; }
export function btn(label, fn, o = {}) { const b = el('button', (o.pri ? 'pri ' : '') + (o.cls || ''), o.key ? el('kbd', '', o.key) : null, label); if (o.note) b.append(el('small', '', o.note)); b.disabled = !!o.off; b.onclick = e => { e.stopPropagation(); b.blur(); sfx('click'); fn(b); }; if (o.code) b.dataset.code = o.code; if (o.data) b.dataset[o.data] = 1; return b; }
export const fmt = n => Math.round(n).toLocaleString('en-US');
export const crowns = n => fmt(n) + (Math.round(n) === 1 ? ' crown' : ' crowns');

// ---------- HUD ----------
const H = {}; const hudEl = el('div', 'hud off');
hudEl.append(el('div', 'purse', el('i'), H.money = el('span', '', '0')), H.when = el('div', 'when'), H.lvl = el('div', 'lvl', H.ln = el('b', '', '1'), el('div', 'meter', H.lf = el('i')), H.lg = el('em'), H.lp = el('u')), H.goal = el('div', 'goal'), H.comp = el('div', 'compass'), H.dot = el('div', 'dot'), H.prompt = el('div', 'prompt'), H.find = el('div', 'find'), H.sub = el('div', 'sub'), H.keys = el('div', 'keys'), H.bag = el('div', 'bag'));
const toasts = el('div', 'toasts'); const craftEl = el('div', 'craft off'); const top = el('div'); root.append(hudEl, craftEl, toasts, top);
let mShown = 0, mReal = 0;
const set = (e, t) => { t = say(t); if (e.textContent !== t) e.textContent = t; }; export const under = e => craftEl.after(e);
export const hud = {
  show(on) { hudEl.classList.toggle('off', !on); }, money(n, snap) { mReal = n; if (snap) { mShown = n; set(H.money, fmt(n)); } }, when(t) { set(H.when, t); },
  goal(t, s) { H.goal.replaceChildren(...(t ? [el('b', '', t), el('span', '', s || '')] : [])); },
  // experience: q {l: level, f: how far to the next}, p: points to spend, n: what has just been learned. It fills up while you can see it.
  level(q, p, n = 0, snap) { H.xl = q.l; H.xf = q.f; H.xg = (H.xg || 0) + n; if (snap || H.xs === undefined) { H.xs = q.l + q.f; H.xg = 0; H.lg.className = ''; } set(H.lp, p > 0 ? `${p} ${p > 1 ? 'points' : 'point'}` : ''); H.xn = 1; }, onLevel(f) { for (const e of ['pointerdown', 'mousedown']) H.lvl.addEventListener(e, q => q.stopPropagation()); H.lvl.addEventListener('click', q => { q.stopPropagation(); f(); }); },
  onPrompt(f) { H.prompt.addEventListener('pointerdown', f); }, asking() { return H._q || ''; },
  prompt(t, key = 'E') { H._q = t || ''; if (H._p === t + key) return; H._p = t + key; H.prompt.replaceChildren(...(t ? [key ? el('kbd', '', key) : '', t] : [])); },
  // a gem in the rock: five stones from tiny to huge with its own size filled in, its name, and a guess at the weight
  find(d) { const k = d ? JSON.stringify(d) : ''; if ((H._f || '') === k) return; H._f = k; H.find.replaceChildren(...(d ? [el('div', 'szs', [0, 1, 2, 3, 4].map(i => { const e = el('i', i === d.size ? 'on' : ''); e.style.width = e.style.height = 7 + i * 4 + 'px'; if (i === d.size) e.style.background = d.c; return e; })), el('b', '', d.t), el('span', '', d.s)] : [])); },
  sub(t) { set(H.sub, t || ''); }, dot(on) { H.dot.style.display = on ? '' : 'none'; },
  keys(list) { const k = JSON.stringify(list || []); if (H._k === k) return; H._k = k; H.keys.replaceChildren(...(list || []).map(([a, b]) => el('div', '', el('kbd', '', a), b))); },
  // the spell that is ready, and the mana that is left (cast.js)
  mana(d) { const k = d ? JSON.stringify(d) : ''; if ((H._m || '') === k) return; H._m = k; if (!H.mana) hudEl.append(H.mana = el('div', 'mana')); if (!d) { H.mana.replaceChildren(); return; } const f = el('i'); f.style.width = clamp(d.v / d.m) * 100 + '%'; H.mana.replaceChildren(el('div', 'ln', el('kbd', '', 'V'), el('b', '', d.n)), el('div', 'meter' + (d.v < d.cost ? ' low' : ''), f), el('div', 'sm', `${d.v} of ${d.m} mana`, d.more ? el('span', '', el('kbd', '', 'X'), 'Next') : null)); },
  // d: f how much is left of you (0 to 1), v and m in points, n salves, foe: { n name, f, z dazed }
  life(d) { const k = d ? JSON.stringify(d) : ''; if ((H._l || '') === k) return; H._l = k; if (!H.life) { H.life = el('div', 'life'); H.foe = el('div', 'foe'); hudEl.append(H.life, H.foe); } if (!d) { H.life.replaceChildren(); H.foe.replaceChildren(); return; } const f = el('i'); f.style.width = d.f * 100 + '%'; const g = el('div', 'meter' + (d.f < .3 ? ' low' : ''), f); H.life.replaceChildren(el('div', 'lv', el('b', '', String(d.v)), ` of ${d.m}`), g, el('div', 'sv', el('kbd', '', 'Q'), d.n ? `${d.n} ${d.n > 1 ? 'salves' : 'salve'}` : 'No salve')); if (d.foe) { const q = el('i'); q.style.width = d.foe.f * 100 + '%'; H.foe.replaceChildren(el('b', '', d.foe.n), el('div', 'meter' + (d.foe.z ? ' dz' : ''), q)); } else H.foe.replaceChildren(); },
  // The bag shows for a moment when something has gone into it, or when say is set, and is out of the way again after that. All of it is in the menu behind B or the Bag button.
  bag(d) { if (!d) { H.bag.replaceChildren(); H.bag.classList.remove('on'); clearTimeout(H._gt); H._b = H._l = null; return; } const k = JSON.stringify(d); if (H._b === k) return; H._b = k; const nw = H._l && d.lines.filter(l => !H._l.includes(l))[0], say = d.say && !H._l; H._l = d.lines; if (nw || say) { H.bag.classList.add('on'); clearTimeout(H._gt); H._gt = setTimeout(() => H.bag.classList.remove('on'), say ? 8000 : 4500); } else if (!H.bag.classList.contains('on')) return;
    const f = el('i'); f.style.width = clamp(d.fill) * 100 + '%'; if (d.fill > .92) f.style.background = 'var(--bad)'; H.bag.replaceChildren(el('div', 'list', d.lines.map(l => el('div', '', l))), el('div', 'meter', f), el('div', '', nw && document.body.classList.contains('touch') ? nw : d.label)); }, // a phone has no room for the list, so there it is only what went in last
  compass(yaw, marks) { // marks: {a: world angle, t, g}
    const out = []; const W = H.comp.clientWidth || 300; const put = (a, t, c) => { let d = Math.atan2(Math.sin(a - yaw), Math.cos(a - yaw)); if (Math.abs(d) > 1.25) return; const s = el('span', c, t); s.style.left = (.5 - d / 2.5) * W + 'px'; out.push(s); };
    [['N', 0], ['W', PI / 2], ['S', PI], ['E', -PI / 2], ['NW', PI / 4], ['SW', PI * .75], ['SE', -PI * .75], ['NE', -PI / 4]].forEach(([t, a]) => put(a, t)); marks.forEach(m => put(m.a, m.t, m.g ? 'g' : 'm')); H.comp.replaceChildren(...out);
  },
  tick(dt) { if (H.xn && !hudEl.classList.contains('off')) { const to = H.xl + H.xf, d = to - H.xs, was = Math.floor(H.xs); H.xs = Math.abs(d) < .002 ? to : H.xs + d * Math.min(1, dt * 3) + Math.sign(d) * Math.min(Math.abs(d), dt * .02); const l = Math.floor(H.xs + 1e-6); set(H.ln, String(l)); H.lf.style.width = clamp(H.xs - l) * 100 + '%'; if (l > was && d > 0) { H.lvl.classList.remove('up'); void H.lvl.offsetWidth; H.lvl.classList.add('up'); } if (H.xg >= 1) { H.xt = 1.6; H.xa = (H.lg.className ? H.xa || 0 : 0) + H.xg; H.xg = 0; set(H.lg, '+' + Math.round(H.xa)); H.lg.className = 'on'; } if (H.xt > 0 && (H.xt -= dt) <= 0) H.lg.className = ''; if (H.xs === to && !(H.xt > 0)) H.xn = 0; } if (mShown !== mReal) { const d = mReal - mShown; mShown = Math.abs(d) < 1 ? mReal : mShown + d * Math.min(1, dt * 5); set(H.money, fmt(mShown)); } }
};
export function toast(t, kind = '', ms = 4200) { const e = el('div', 'toast ' + kind, t); toasts.append(e); while (toasts.children.length > 5) toasts.firstChild.remove(); setTimeout(() => e.remove(), ms); return e; }
export function placeTitle(a, b) { root.querySelectorAll('.title').forEach(x => x.remove()); const e = el('div', 'title', el('b', '', a), el('span', '', b || '')); root.append(e); setTimeout(() => e.remove(), 5000); }
export function fade(on) { document.getElementById('fade')?.classList.toggle('on', on); return new Promise(r => setTimeout(r, on ? 460 : 60)); }

// ---------- crafting overlay ----------
const C = {}; let gauges = {};
export const craft = {
  show(title, sub, steps) {
    craftEl.classList.remove('off'); gauges = {}; craftEl.replaceChildren(el('div', 'c-top', C.t = el('h2', '', title), C.s = el('p', '', sub || '')), C.steps = el('div', title ? 'steps' : 'steps lots', (steps || []).map(s => el('div', '', s))), C.hint = el('div', 'c-hint'), C.g = el('div', 'gauges'), C.b = el('div', 'c-btns')); C.rev = null;
  },
  hide() { craftEl.classList.add('off'); craftEl.replaceChildren(); gauges = {}; }, sub(t) { set(C.s, t); }, title(t) { set(C.t, t); },
  step(i) { const L = [...C.steps.children], n = L.length, a = Math.max(0, Math.min(i - 3, n - 11)); L.forEach((e, k) => { e.className = k < i ? 'ok' : k === i ? 'now' : ''; e.style.display = n > 11 && (k < a || k >= a + 11) ? 'none' : ''; }); }, steps(list) { C.steps.replaceChildren(...list.map(s => el('div', '', s))); },
  hint(t) { const h = C.hint; if (!h) return; t = say(t || ''); if (h.textContent === t) return; h.textContent = t; h.style.animation = 'none'; void h.offsetWidth; h.style.animation = ''; },
  gauge(id, o) { let g = gauges[id]; if (!o) { g?.e.remove(); delete gauges[id]; return; } if (!g) { g = gauges[id] = {}; g.e = el('div', 'gauge', el('label', '', g.l = el('span'), g.v = el('b')), g.bar = el('div', 'g-bar', g.z = el('div', 'z'), g.f = el('div', 'f'), g.n = el('div', 'n'))); C.g.append(g.e); } set(g.l, o.label); set(g.v, o.text || ''); g.f.style.width = clamp(o.v) * 100 + '%'; g.n.style.left = clamp(o.v) * 100 + '%'; if (o.zone) { g.z.style.left = o.zone[0] * 100 + '%'; g.z.style.width = (o.zone[1] - o.zone[0]) * 100 + '%'; g.e.classList.toggle('in', o.v >= o.zone[0] && o.v <= o.zone[1]); } else { g.z.style.width = 0; g.e.classList.remove('in'); } },
  clear() { Object.values(gauges).forEach(g => g.e.remove()); gauges = {}; C.g?.replaceChildren(); }, extra(node) { C.g.append(node); },
  buttons(list) { C.b?.replaceChildren(...(list || []).map(b => btn(b.label, b.fn, b))); },
  flash(t, k = 'good') { craftEl.querySelectorAll('.flash').forEach(x => x.remove()); const e = el('div', 'flash ' + k, t); craftEl.append(e); setTimeout(() => e.remove(), 1100); },
  reveal(o) { this.clear(); C.b.replaceChildren(); C.hint.textContent = ''; C.steps.replaceChildren(); C.rev?.remove(); craftEl.append(C.rev = el('div', 'reveal', el('h2', '', o.name), el('div', 'q', o.grade), o.bars ? el('div', 'bars', o.bars.map(([n, v]) => { const f = el('i'); f.style.width = Math.round(v * 100) + '%'; if (v < .45) f.className = 'lo'; return el('div', '', el('span', '', n), el('div', 'meter', f), el('b', '', String(Math.round(v * 100)))); })) : null, o.text ? el('p', '', o.text) : null, el('div', 'r-b', o.buttons.map(b => btn(b.label, () => { if (o.at && performance.now() - o.at < 3000) return; o.at = performance.now(); b.fn(); }, b))))); }, // a second click straight after the first one does nothing: there is only one piece
};

// ---------- modal layers ----------
let layer = null; export const modal = () => layer;
function open(node, onClose) { close(true); releaseLock(); layer = { node, onClose }; top.append(node); const f = node.querySelector('button.pri:not(:disabled)'); return node; }
export function close(silent) { if (!layer) return; const l = layer; layer = null; l.node.remove(); if (l.talk) hush(); if (!silent) sfx('page'); l.onClose?.(); }
export function panel(title, sub, body, o = {}) { sfx('page'); const p = el('div', 'panel ' + (o.size || ''), el('header', '', el('h2', '', title, sub ? el('small', '', sub) : null), o.noClose ? null : btn('Close', () => close(), { key: 'Esc' })), el('div', 'body', body)); const s = el('div', 'shade', p); open(s, o.onClose); layer.esc = !o.noClose; layer.refresh = o.refresh; return p; }
export function talk(name, role, text, opts, o = {}) {
  const p = el('p'), box = el('div', 'opts'), t = el('div', o.quiet ? 'talk told' : 'talk', el('h3', '', name, role ? el('small', '', role) : null), p, box); open(t, o.onClose); layer.talk = true; layer.esc = false; const said = !o.quiet && speak(name, text, o); let i = 0; const full = text; const show = () => { box.replaceChildren(...opts.map((q, k) => { const b = btn(q.t, q.fn, { key: String(k + 1), off: q.off }); if (q.note) b.append(el('small', '', q.note)); b.dataset.code = 'Digit' + (k + 1); return b; })); };
  const id = setInterval(() => { if (!t.isConnected) return clearInterval(id); i = Math.min(full.length, i + 3); p.textContent = full.slice(0, i); if (i % 15 < 3 && !o.quiet && !said) sfx('voice', o.pitch || 1); if (i >= full.length) { clearInterval(id); show(); } }, 24); /* the first tap shows the whole text, the second one stops the voice */ t.onclick = e => { if (!t.isConnected || e.target.closest('button')) return; if (i < full.length) i = full.length; else if (speaking()) hush(true); }; layer.skip = () => { if (i < full.length) { i = full.length; return true; } if (speaking()) { hush(true); return true; } }; return t;
}
addEventListener('keydown', e => { if (e.repeat || (e.target.type === 'text' && e.code !== 'Escape')) return; if (layer?.talk && (e.code === 'KeyE' || e.code === 'Space')) { if (layer.skip?.()) return; } const scope = layer ? layer.node : craftEl; const b = scope.querySelector(`button[data-code="${e.code}"]:not(:disabled)`); if (b) { e.preventDefault(); b.click(); return; } if (e.code === 'Escape' && layer?.esc) { e.stopImmediatePropagation(); input.hit.Escape = false; if (performance.now() - input.lostAt > 120) close(); /* some browsers also pass on the Esc that opened this */ } }, true);

// ---------- item pictures ----------
const tw = 224, th = 176; const tc = { map: {}, q: [] }; let tRT, tRT2, tMat, tScene, tCam;
export function initThumbs(env) {
  tRT = new THREE.WebGLRenderTarget(tw, th, { type: THREE.HalfFloatType, samples: 4 }); tRT2 = new THREE.WebGLRenderTarget(tw, th, { depthBuffer: false });
  tMat = fsMat('uniform sampler2D t;void main(){vec4 c=texture2D(t,v);vec3 x=c.rgb*1.05;x=(x*(2.51*x+.03))/(x*(2.43*x+.59)+.14);gl_FragColor=vec4(pow(clamp(x,0.,1.),vec3(1./2.2)),c.a);}', { t: { value: tRT.texture } }); tMat.blending = THREE.NoBlending;
  tScene = new THREE.Scene(); tScene.environment = env; const l = new THREE.DirectionalLight(0xffeedd, 2.5); l.position.set(3, 6, 5); tScene.add(l); tCam = new THREE.PerspectiveCamera(26, tw / th, .1, 100);
}
export function thumb(key, make, o = {}) { // returns an <img>
  const im = new Image(); im.alt = ''; if (tc.map[key]) { im.src = tc.map[key]; return im; } const go = () => { if (!tc.map[key]) { const g = make(); tScene.add(g); g.updateMatrixWorld(true); const b = new THREE.Box3().setFromObject(g), c = b.getCenter(new THREE.Vector3()), r = (b.getSize(new THREE.Vector3()).length() / 2 || 1) / (o.k || 1); tCam.position.set(c.x + r * (o.x ?? .7), c.y + r * (o.y ?? 1.3), c.z + r * 4.1); tCam.lookAt(c); const li = tScene.children.find(q => q.isDirectionalLight), dim = o.cam?.dim; if (o.cam) { tCam.position.copy(o.cam.from); tCam.lookAt(o.cam.to); } if (dim) { li.intensity *= dim; tScene.environmentIntensity = dim; } const ac = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.setRenderTarget(tRT); renderer.clear(); renderer.render(tScene, tCam); fsPass(tMat, tRT2); const px = new Uint8Array(tw * th * 4); renderer.readRenderTargetPixels(tRT2, 0, 0, tw, th, px); renderer.setRenderTarget(null); renderer.setClearColor(0, ac); if (dim) { li.intensity /= dim; tScene.environmentIntensity = 1; } tScene.remove(g); const cv = document.createElement('canvas'); cv.width = tw; cv.height = th; const x = cv.getContext('2d'), d = x.createImageData(tw, th); for (let y = 0; y < th; y++) d.data.set(px.subarray((th - 1 - y) * tw * 4, (th - y) * tw * 4), y * tw * 4); x.putImageData(d, 0, 0); tc.map[key] = cv.toDataURL(); } im.src = tc.map[key]; };
  tc.q.push({ go, im, key, ready: o.ready }); return im;
}
// One large picture of something, taken from a chosen place. Made at once, and kept until the next one is asked for.
let pRT = null, pRT2, pMat; const pc = {};
export function portrait(key, make, o) {
  const im = new Image(), w = 440, h = 620; if (pc.key === key) { im.src = pc.src; return im; } if (!pRT) { pRT = new THREE.WebGLRenderTarget(w, h, { type: THREE.HalfFloatType, samples: 4 }); pRT2 = new THREE.WebGLRenderTarget(w, h, { depthBuffer: false }); pMat = tMat.clone(); pMat.uniforms.t = { value: pRT.texture }; }
  const g = make(); tScene.add(g); g.updateMatrixWorld(true); const c = new THREE.PerspectiveCamera(o.fov || 28, w / h, .05, 60); c.position.copy(o.from); c.lookAt(o.to); const ac = renderer.getClearAlpha(); renderer.setClearColor(0, 0); renderer.setRenderTarget(pRT); renderer.clear(); renderer.render(tScene, c); fsPass(pMat, pRT2); const px = new Uint8Array(w * h * 4); renderer.readRenderTargetPixels(pRT2, 0, 0, w, h, px); renderer.setRenderTarget(null); renderer.setClearColor(0, ac); tScene.remove(g);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const x = cv.getContext('2d'), d = x.createImageData(w, h); for (let y = 0; y < h; y++) d.data.set(px.subarray((h - 1 - y) * w * 4, (h - y) * w * 4), y * w * 4); x.putImageData(d, 0, 0); pc.key = key; im.src = pc.src = cv.toDataURL(); return im;
}
export function thumbTick() { // what is on the screen comes first, then what is further down, then what has been closed again
  if (!tc.q.length) return; const t0 = performance.now(), H = innerHeight; tc.q = tc.q.filter(e => { if (tc.map[e.key]) { e.im.src = tc.map[e.key]; return false; } if (!e.im.isConnected) e.n = 2; else { const r = e.im.getBoundingClientRect(); e.n = r.width && r.bottom > 0 && r.top < H ? 0 : 1; } return true; }).sort((a, b) => a.n - b.n); while (tc.q.length && performance.now() - t0 < 9) try { const i = tc.q.findIndex(e => !e.ready || e.ready()); if (i < 0) break; tc.q.splice(i, 1)[0].go(); } catch (e) { console.error(e); tc.q.shift(); }
}
