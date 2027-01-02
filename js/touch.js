import { GAME } from './core.js';
// Playing by touch: a thumb stick on the left, the view on the right, and buttons for what the keys do on a computer.
// Whatever was used last decides: a finger brings these controls up, a mouse click puts them away. ?touch=1 or ?touch=0 fixes it.
import { input, canvas, fingers, full, clamp, releaseLock } from './core.js';
import { el, hud, modal, close, under } from './ui.js';
import { startAudio, hush } from './audio.js'; import * as Kit from './fightkit.js';

const q = new URLSearchParams(location.search), fixed = q.has('touch') ? q.get('touch') !== '0' : null, framed = window.top !== window.self;
const IOS = /iP(hone|od|ad)/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
export const alone = () => !!navigator.standalone || ['standalone', 'fullscreen'].some(m => matchMedia(`(display-mode: ${m})`).matches && !document.fullscreenElement);
export const apple = IOS, inFrame = framed;
export const touch = { sens: 1 };
function set(on) { if (input.touch === on) return; input.touch = on; document.body.classList.toggle('touch', on); drop(); if (on) releaseLock(); }

// ---------- the controls ----------
const pad = el('div', 'pad off'), stick = el('div', 'stick', el('i'), el('span')), knob = stick.firstChild; const B = {};
const button = (id, text, on, off, move) => { const b = B[id] = el('div', 'tb tb-' + id, el('span', '', text)); b.setAttribute('role', 'button'); let f = null; const up = e => { if (e.pointerId !== f) return; f = null; b.classList.remove('down'); off?.(); };
  b.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' && e.button) return; e.preventDefault(); e.stopPropagation(); if (f !== null) return; f = e.pointerId; try { b.setPointerCapture(f); } catch { } b.classList.add('down'); b._x = e.clientX; b._y = e.clientY; b._t = e.timeStamp; on(e); });
  b.addEventListener('pointermove', e => { if (e.pointerId !== f || !move) return; turn(e.clientX - b._x, e.clientY - b._y, e.timeStamp - b._t); b._x = e.clientX; b._y = e.clientY; b._t = e.timeStamp; }); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.end = () => { if (f === null) return; f = null; b.classList.remove('down'); off?.(); }; return b; };
const key = c => () => { input.hit[c] = true; };
const bagB = button('bag', 'Bag', key('KeyB')), row = el('div', 'tb-top', button('skills', 'Skills', key('KeyK')), button('map', 'Map', key('KeyM')), button('ledger', 'Ledger', key('KeyJ')), button('menu', 'Menu', key('Escape')));
pad.append(stick, row, bagB, button('dig', 'Dig', () => { input.down = input.press = true; }, () => { input.down = false; }, true), button('use', 'Use', () => { key('KeyE')(); }, null, true), button('swap', 'Chisel', () => { input.wheel = 1; }), button('lamp', 'Lamp', key('KeyF')), button('fork', 'Fork', key('KeyT')), button('wind', 'Wind', key('KeyG')), button('blast', 'Powder', key('Digit3')), button('jump', 'Jump', () => { input.hit.Space = input.k.Space = true; }, () => { input.k.Space = false; }, true), button('stop', 'Stop', key('KeyQ')), button('salve', 'Salve', key('KeyQ')), button('belt', 'Belt', () => { beltT = performance.now(); }, () => { if (beltT && performance.now() - beltT < 380) key('Digit3')(); beltT = 0; }, true), button('next', '', key('Digit4')), button('shield', 'Shield', () => { input.k.KeyC = true; }, () => { input.k.KeyC = false; }, true), button('cast', 'Kindle', () => { castT = performance.now(); }, () => { if (castT && performance.now() - castT < 420) input.hit.KeyV = true; castT = 0; }, true));
under(pad); hud.onPrompt(() => { if (input.touch) input.hit.KeyE = true; });
let castT = 0, beltT = 0; const show = (id, on) => { const b = B[id]; if (b._on === on) return; b._on = on; b.classList.toggle('hid', !on); if (!on) b.end(); }, name = (id, t) => { const s = B[id].firstChild; if (s.textContent !== t) s.textContent = t; };

// ---------- fingers on the picture ----------
const R = 54, F = new Map(); let late = 0, lift = 0; // F: finger -> what it is doing
const spot = e => { input.x = clamp(e.clientX / innerWidth * 2 - 1, -1, 1); input.y = -((e.clientY - (e.pointerType === 'pen' ? 0 : input.lift)) / innerHeight * 2 - 1); };
const has = r => { for (const f of F.values()) if (f.r === r) return f; return null; };
function turn(dx, dy, ms) { const v = Math.hypot(dx, dy) / Math.max(4, ms || 16), k = clamp(2500 / innerWidth, 1.4, 3.2) * clamp(.5 + v * .85, .5, 1.35) * input.slow * touch.sens; input.dx += dx * k; input.dy += dy * k; } // slow for aiming, quick for turning round
function lean(f, e) { const x = (e.clientX - f.x) / R, y = (e.clientY - f.y) / R, m = Math.hypot(x, y), c = Math.min(1, m), v = Math.max(0, (c - .13) / .87), n = m || 1; input.ax = x / n * v; input.ay = -y / n * v; input.run = !f.pad && (input.run ? m > 1.02 : m > 1.24); knob.style.transform = `translate(${(x / n * c * R).toFixed(1)}px,${(y / n * c * R).toFixed(1)}px)`; stick.classList.toggle('run', input.run); }
const rest = () => { input.ax = input.ay = 0; input.run = false; knob.style.transform = ''; stick.classList.remove('held', 'run'); stick.style.left = stick.style.top = ''; };
function drop() { F.clear(); rest(); input.down = input.two = false; late = lift = 0; for (const k in B) B[k].end(); } // the screen has changed: let go of everything
let G9 = null; const hands = () => G9?.cur?.hands === 1, walking = () => input.wantLock && !input.paused && !hands(), working = () => (!input.wantLock || hands() && !input.paused) && !modal(); /* hands: something is being done by hand in the middle of a room */
const home = () => { const r = stick.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
canvas.addEventListener('pointerdown', e => {
  if (!fingers(e)) return; e.preventDefault(); const f = { r: '', x: e.clientX, y: e.clientY, lx: e.clientX, ly: e.clientY, t: e.timeStamp, lt: e.timeStamp, far: 0 }; F.set(e.pointerId, f);
  if (walking()) {
    if (!has('stick') && e.clientX < innerWidth * .44 && e.clientY > innerHeight * .2) { f.r = 'stick'; f.x = clamp(f.x, R * .8, innerWidth); f.y = clamp(f.y, R, innerHeight - R * .8); stick.classList.add('held'); stick.style.left = f.x + 'px'; stick.style.top = f.y + 'px'; lean(f, e); } else if (!has('look')) f.r = 'look';
  } else if (working()) {
    const p = pad._p, h = p && home(); if (p === 'Angle') { if (!has('dial')) f.r = 'dial'; } // the angle follows the finger: slowly for small moves
    else if (p && !has('stick') && Math.hypot(e.clientX - h.x, e.clientY - h.y) < R * 1.55) { f.r = 'stick'; f.pad = 1; f.x = h.x; f.y = h.y; stick.classList.add('held'); lean(f, e); }
    else if (has('tool') && p) { const a = has('tool'); a.r = f.r = 'two'; input.down = false; late = 0; input.two = true; } else if (!has('tool') && !has('two')) { f.r = 'tool'; spot(e); input.px = input.x; input.py = input.y; late = .045; /* the tool needs a moment to reach the finger */ }
  }
});
addEventListener('pointermove', e => {
  if (!fingers(e)) return; const f = F.get(e.pointerId); if (!f) { if (e.pointerType === 'pen' && !e.buttons && working()) spot(e); return; }
  const dx = e.clientX - f.lx, dy = e.clientY - f.ly, ms = e.timeStamp - f.lt; f.lx = e.clientX; f.ly = e.clientY; f.lt = e.timeStamp; f.far = Math.max(f.far, Math.hypot(e.clientX - f.x, e.clientY - f.y));
  if (f.r === 'stick') lean(f, e); else if (f.r === 'look') turn(dx, dy, ms); else if (f.r === 'dial') input.dial -= dy * clamp(.03 + Math.abs(dy) / Math.max(4, ms) * .05, .03, .085); else if (f.r === 'tool') { spot(e); input.dx += dx; input.dy += dy; /* some steps go by how far the finger slides */ } else if (f.r === 'two') { input.dx += dx * .75; input.dy += dy * .75; }
});
const up = e => {
  if (!fingers(e)) return; const f = F.get(e.pointerId); F.delete(e.pointerId); if (!f) return;
  if (f.r === 'stick') rest(); else if (f.r === 'look') { if (e.type === 'pointerup' && f.far < 11 && e.timeStamp - f.t < 280 && hud.asking()) input.hit.KeyE = true; } else if (f.r === 'tool') { if (late && e.type === 'pointerup') { late = 0; input.down = input.press = true; lift = 2; } else { late = 0; if (input.down) input.release = true; input.down = false; } } else if (f.r === 'two') { for (const g of F.values()) if (g.r === 'two') g.r = 'done'; input.two = false; }
};
addEventListener('pointerup', up); addEventListener('pointercancel', up);
// A tap belongs to the screen that the finger came down on. A round button acts at once and may open a menu under the finger,
// and on letting go the browser would press whatever lies there by then: "Start cutting", for one.
const began = new Map(); let first = null; addEventListener('pointerdown', e => { const d = { t: e.target, m: modal(), finger: e.pointerType !== 'mouse' }; began.set(e.pointerId, d); if (e.isPrimary) first = d; }, true); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => { const d = began.get(e.pointerId); setTimeout(() => { if (began.get(e.pointerId) === d) began.delete(e.pointerId); }); }, true);
const through = d => !!d && d.finger && (d.m !== modal() || d.t === canvas || pad.contains(d.t));
// A second finger on a menu button counts too: browsers only make clicks out of the first.
let twice = null, at2 = 0; addEventListener('pointerup', e => { if (!input.touch || e.isPrimary || e.pointerType !== 'touch' || through(began.get(e.pointerId))) return; const b = e.target.closest?.('#ui button'); if (!b || b.disabled) return; const o = document.elementFromPoint(e.clientX, e.clientY); if (b !== o && !b.contains(o)) return; b.click(); twice = b; at2 = performance.now(); });
addEventListener('click', e => { if (e.isTrusted && twice && twice.contains(e.target) && performance.now() - at2 < 400) { e.stopImmediatePropagation(); e.preventDefault(); } }, true);
for (const n of ['gesturestart', 'gesturechange', 'dblclick']) addEventListener(n, e => { if (input.touch) e.preventDefault(); }, { passive: false });
addEventListener('touchmove', e => { if (e.touches.length > 1 && e.cancelable) e.preventDefault(); }, { passive: false });

// ---------- every frame, after the game ----------
let was = '';
export function touchTick(G) { G9 = G;
  const p = input.pad; input.pad = ''; if (!input.touch) { if (!pad._off) { pad._off = 1; pad.classList.add('off'); } return; } pad._off = 0;
  if (lift && !--lift) { input.release = true; input.down = false; } if (late && (late -= G.dt) <= 0) { late = 0; input.down = input.press = true; }
  const w = walking() && !G.busy, k = !w && working() && !G.busy && G.mode !== 'title' && p, now = w ? 'walk' + G.mode : k ? 'work' + p : working() ? 'craft' : 'no'; pad._p = k || '';
  if (now !== was) { if (!(was.startsWith('work') || was === 'craft') || !(now === 'craft' || now.startsWith('work'))) drop(); else for (const [i, f] of F) if (f.r === 'stick') { F.delete(i); rest(); } was = now; pad.className = 'pad' + (w ? ' walk walk' + G.mode : k && k !== 'Angle' ? ' work' : ' off'); stick.lastChild.textContent = k || ''; }
  if (!w && pad._f) { pad._f = false; document.body.classList.remove('fight9'); } if (!w) { for (const id of ['bag', 'dig', 'use', 'swap', 'lamp', 'fork', 'wind', 'jump', 'stop', 'salve', 'shield', 'belt', 'next', 'cast']) show(id, false); return; }
  { const on = G.mode === 'mine' && !!G.cur?.hall && !!G.cur.beasts?.F.near && !G.sv; if (pad._f !== on) { pad._f = on; document.body.classList.toggle('fight9', on); } } const mine = G.mode === 'mine', wood = G.mode === 'forest', c = G.cur, ask = hud.asking(), sv = !!G.sv, wet = G.mode === 'garden' && !!c.canPour?.(), bn = mine || wood || G.mode === 'city' ? G.bagNow?.() : null, bf = bn ? bn.U / bn.c : 0; show('bag', !!bn && (mine || wood || bn.U >= 1)); if (bn) { name('bag', `Bag ${Math.min(100, Math.round(bf * 100))}%`); B.bag.classList.toggle('full', bf > .97); } const sea = (G.mode === 'shop' || G.mode === 'store') && !!c.inCoin?.(); show('dig', mine || wet || wood || sea); if (sea) name('dig', 'Throw'); name('shield', sea ? 'Under' : 'Shield'); if (wet) name('dig', 'Water'); if (wood) name('dig', c.spc?.act ? c.spc.act : c.armed?.() ? c.bow && c.wOn ? 'Shoot' : 'Strike' : 'Chop'); const two = wood && !!c.fell?.X?.two && !c.armed?.(); show('swap', mine && (!c.only || c.dig9 || Kit.others()) || two); { const q = mine && c.only && !G.sv ? Kit.now() : null; show('belt', !!q); show('next', !!q?.more); document.body.classList.toggle('belt9', !!q); if (q) { name('belt', q.name.split(' ')[0]); const s = String(q.n); if (B.belt.dataset.n !== s) B.belt.dataset.n = s; if (B.belt.dataset.k !== q.k) B.belt.dataset.k = q.k; if (q.more) { name('next', q.nx.split(' ')[0]); if (B.next.dataset.k !== q.nk) B.next.dataset.k = q.nk; Kit.hint(); } if (beltT && performance.now() - beltT > 380) { beltT = 0; input.hit.Digit4 = true; } } } if (two) { name('swap', c.fell.X.axeOnly ? 'Saw' : 'Axe'); B.swap.classList.remove('want'); if (c.fell.X.sawing) name('dig', 'Saw'); } show('lamp', mine); show('fork', mine && !!c.o?.fork); show('salve', (mine || wood) && !!c.beasts); show('shield', sea || (mine || wood) && !!c.vShd && !c.tool); if ((mine || wood) && c.beasts) { const f = c.beasts.F, t = f.near ? c.K?.('dash') ? 'Dash' : 'Step' : 'Jump'; if (B.jump.textContent !== t) B.jump.textContent = t; B.jump.classList.toggle('low', !!f.winded); name('salve', c.only ? 'Drink' : 'Salve'); { const n = String(c.only ? f.sips : f.o.salves?.() || 0); if (B.salve.dataset.n !== n) B.salve.dataset.n = n; B.salve.classList.toggle('low', !!c.only && n === '0'); B.salve.classList.toggle('want', f.hp < f.max * .4 && n !== '0'); } } else if (B.jump.textContent !== (sea ? 'Leap' : 'Jump')) B.jump.textContent = sea ? 'Leap' : 'Jump'; show('blast', mine && !c.hall && !!c.o?.kit?.n?.('powder')); B.blast.classList.toggle('far', !!(B.fork._on || B.shield._on)); show('wind', mine && !!c.K?.('wind')); if (mine) B.wind.classList.toggle('want', c.t > (c.windAt || 0)); show('jump', !sv); show('stop', sv); show('use', !!ask && !sv);
  { const q = G.castNow?.(); show('cast', !!q); if (q) { name('cast', q.n.split(' ').pop().replace(/^./, a => a.toUpperCase())); const f = Math.round(q.v / q.m * 100); if (B.cast._f !== f) { B.cast._f = f; B.cast.style.setProperty('--m', f + '%'); } B.cast.classList.toggle('low', q.v < q.cost); if (castT && performance.now() - castT > 420) { castT = 0; if (q.more) input.hit.KeyX = true; } } }
  if (mine && c.only) { name('swap', c.dig9 ? c.tl9 === 1 ? 'Chisel' : c.tl9 === 2 ? 'Weapon' : Kit.others() && !c.ot9 ? 'Other' : 'Pick' : 'Other'); name('dig', c.tl9 === 1 ? 'Dig' : c.tl9 === 2 ? 'Chisel' : c.bow ? 'Shoot' : 'Strike'); B.swap.classList.remove('want'); } else if (mine) { name('swap', c.tool ? 'Pick' : 'Chisel'); name('dig', c.tool ? 'Chisel' : c.wOn ? c.bow ? 'Shoot' : 'Strike' : 'Dig'); B.swap.classList.toggle('want', !c.tool && !c.wOn && input.slow < 1); }
  if (ask) { const t = ask.split(' ')[0]; name('use', /^(The|An?|Your|Some|No|This|That|Old|St) |\. /.test(ask) ? 'Look' : t.length < 7 && /^[A-Z][a-z]+$/.test(t) && ask.includes(' ') ? t : 'Use'); /* a prompt that only says what something is: "The clock tower. The door is locked" */ }
}

// ---------- full screen, the right way round, and awake ----------
let want = !framed || full.can(), lamp = null; const play = () => window.__G?.mode && window.__G.mode !== 'none';
const sideways = () => { try { screen.orientation?.lock?.('landscape')?.catch?.(() => { }); } catch { } };
async function stayAwake() { if (lamp || !navigator.wakeLock || document.hidden) return; try { lamp = await navigator.wakeLock.request('screen'); lamp.addEventListener('release', () => { lamp = null; }); } catch { lamp = null; } }
export function wide() { want = true; if (!full.can() || full.on() || alone()) { sideways(); return; } full.at = performance.now(); try { document.documentElement.requestFullscreen({ navigationUI: 'hide' }).then(sideways, () => { }); } catch { } }
addEventListener('click', e => { if (!input.touch || !e.isTrusted) return; startAudio(); stayAwake(); if (e.target.closest?.('[data-full]')) want = !full.on(); else if (want && play() && !full.on() && !e.target.closest?.('[data-keep]')) wide(); trap(); }, true);
addEventListener('click', e => { if (e.detail && through(first) && e.target !== canvas && !pad.contains(e.target)) { e.stopImmediatePropagation(); e.preventDefault(); } }, true); // after the line above, which is about the tap itself and not about what it lands on
for (const n of ['pointerup', 'touchend']) addEventListener(n, () => { if (input.touch) startAudio(); }, { capture: true, passive: true });
document.addEventListener('fullscreenchange', () => { if (full.on()) { if (input.touch) sideways(); } else if (input.touch && walking() && want) input.hit.Escape = true; });
document.addEventListener('visibilitychange', () => { if (!input.touch) return; drop(); hush(document.hidden); if (!document.hidden) stayAwake(); });
// The Back button of the phone opens and closes the menu, and does not throw the game away.
function trap() { if (framed || window.__G?.mode === 'title' || history.state?.precious) return; try { history.pushState({ precious: 1 }, ''); } catch { } }
addEventListener('popstate', e => { if (!input.touch || e.state?.precious || !play() || window.__G.mode === 'title') return; const m = modal(); if (m) { if (m.esc) close(); } else input.hit.Escape = true; setTimeout(trap); });
// Chrome on Android offers to put the game on the home screen. The offer is kept for the menu.
let offer = null; addEventListener('beforeinstallprompt', e => { if (input.touch) e.preventDefault(); offer = e; }); addEventListener('appinstalled', () => { offer = null; }); export const canInstall = () => !!offer && !alone(), install = () => { const o = offer; offer = null; o?.prompt(); };
// Held upright there is no room to play.
const turnIt = el('div', 'turnit', el('div', '', el('i'), el('h2', '', 'Turn your phone sideways'), el('p', '', `${GAME} is played in landscape.`), full.can() && !framed ? el('button', 'pri', 'Turn it for me') : null)); document.body.append(turnIt); turnIt.querySelector('button')?.addEventListener('click', wide);
export const upright = () => input.touch && innerHeight > innerWidth * 1.02; const check = () => turnIt.classList.toggle('on', upright()); addEventListener('resize', check);
// A phone may take the graphics memory back while another app is in front. The game was saved when it went out of sight, so start clean.
canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); window.__lost = 1; try { window.__G?.save(); } catch { } const again = () => { if (!document.hidden) { window.__go = 1; location.reload(); } }; document.addEventListener('visibilitychange', again); setTimeout(again, 1200); });

export function initTouch() { set(fixed ?? matchMedia('(pointer: coarse)').matches); check(); addEventListener('pointerdown', e => { if (fixed !== null) return; if (e.pointerType === 'touch') set(true); else if (e.pointerType === 'mouse') set(false); check(); }, true); }

// ---------- iPhone and iPad ----------
// Safari on an iPhone never goes full screen and shows its bars over a landscape page. From the home screen the same page opens like an app.
export function needsHome() { return IOS && !alone() && !framed; }
export function homeGate() {
  const safari = !/CriOS|FxiOS|EdgiOS|OPT\/|DuckDuckGo|Instagram|FBA[NV]|Line\//.test(navigator.userAgent); const share = el('span', 'shareicon');
  share.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M12 15V3.5M8 7l4-4 4 4M7 10.5H5.5v10h13v-10H17"/></svg>'; const g = el('div', 'gate', el('div', '', el('h1', '', GAME), el('p', '', 'On an iPhone or iPad, the game needs to be on your home screen before you can play. It takes a few seconds, and it is free.'),
    el('ol', '', safari ? null : el('li', '', 'Open this page in Safari.'), el('li', '', 'Tap Share ', share, ' in Safari. You may have to tap the \u2026 button first.'), el('li', '', 'Choose \u201cAdd to Home Screen\u201d, then \u201cAdd\u201d.'), el('li', '', `Open ${GAME} from your home screen, and turn your phone sideways.`)), el('p', 'dim', 'Your games are kept in the app on your home screen, not in Safari.')));
  document.body.append(g); return g;
}
