// Boot, then one loop for everything.
import { view, renderFrame, resize, autoScale, warm, fit, input, endInput } from './core.js';
import { initGemEnv, gemEnv } from './gems.js';
import { S, start } from './state.js';
import { City } from './city.js';
import { initThumbs, thumbTick, hud, placeTitle, toast, fault } from './ui.js';
import { startAudio, musicTick } from './audio.js';
import { G, tick, applySet, useCity } from './game.js';

import { initSync, linkIn, accept } from './sync.js';
import { initDevices, linkUp } from './devices.js';
import { loadTex } from './tex.js';
import { loadProps } from './props.js';
import { loadGreen } from './green.js';
import { loadLand } from './land.js';
import { loadFolk } from './people.js';
import { fetchPictures } from './loadscreen.js';
import { initTouch, touchTick, upright, needsHome, homeGate } from './touch.js';

import { load, save, putRaw } from './state.js';
// ---- cloud.js
const $cloud = (() => {
// Saved games live in the browser first. Where the page has private storage of its own, a copy goes there too,
// so that clearing the browser, or moving to another computer, does not lose the game.


const IDS = ['1', '2', '3'], GAP = 40000, MAX = 240000; // a document may hold 256 KiB
let col = null, ready = false, off = false; const next = {}, last = {}, busy = {}, hold = {};
const cloud = { state: 'none' };

async function initCloud(playing, news) {
  if (!window.claude?.use) return;
  save.cloud = (n, t) => { if (!IDS.includes(n)) return; next[n] = t; pump(n); };
  try {
    cloud.state = 'wait'; const [db, user] = await Promise.all([window.claude.use('db'), window.claude.use('user')]), id = await user?.id(); if (!db || !id) { cloud.state = 'none'; off = true; return; }
    col = db.collection('data/users/' + id);
    // Only trust an answer that the store itself has confirmed.
    const snap = await new Promise((ok, no) => { let stop = null, done = false; stop = col.onSnapshot(s => { if (s.metadata.fromCache || done) return; done = true; ok(s); setTimeout(() => stop?.()); }, no); });
    const far = {}; for (const d of snap.docs) if (IDS.includes(d.id.replace('slot', ''))) { const b = d.data(); if (typeof b?.t === 'string' && b.when > 0) far[d.id.replace('slot', '')] = b; }
    let fresh = 0; for (const n of IDS) {
      const f = far[n], here = load(n); if (!f) { if (here) next[n] = JSON.stringify(here); continue; }
      if (here && here.when >= f.when) { if (here.when > f.when) next[n] = JSON.stringify(here); continue; }
      if (playing(n) || (here && S?.slot === n)) { // a new game was begun here before the answer came: keep both
        const free = IDS.find(k => !far[k] && !load(k)); if (free) { putRaw(free, f.t); next[free] = f.t; fresh++; } else hold[n] = 1; continue;
      }
      putRaw(n, f.t); fresh++;
    }
    ready = true; cloud.state = 'ready'; IDS.forEach(pump); if (fresh) news();
  } catch (e) { cloud.state = 'none'; off = true; console.warn('Saved games stay in this browser only.', e?.code || e?.message || e); }
}

async function pump(n, now) { // one write at a time for each game, and not too often
  if (!ready || off || busy[n] || hold[n] || !next[n]) return; const wait = GAP - (Date.now() - (last[n] || 0)); if (wait > 0 && !now) { busy[n] = 1; setTimeout(() => { busy[n] = 0; pump(n, true); }, wait); return; }
  const t = next[n]; delete next[n]; if (t.length > MAX) return; busy[n] = 1; let when = 0; try { when = JSON.parse(t).when || Date.now(); } catch { }
  try { await col.doc('slot' + n).set({ t, when }); last[n] = Date.now(); } catch (e) { if (['invalid_argument', 'quota_exceeded', 'revoked', 'not_granted', 'capability_disabled', 'capability_removed'].includes(e?.code)) { off = true; cloud.state = 'none'; } else { next[n] ||= t; last[n] = Date.now(); } }
  busy[n] = 0; if (next[n]) pump(n);
}
return { cloud, initCloud };
})();
const { initCloud } = $cloud;

const msg = document.getElementById('bootmsg'), bar = document.getElementById('bootbar'); const LINES = ['Lighting the furnace', 'Laying the cobbles', 'Waking the baker', 'Sharpening the gravers', 'Counting the coins', 'Filling the lamps', 'Weighing the scales', 'Polishing the brass'];
const step = (k, t) => new Promise(r => { if (t) msg.textContent = t; bar.style.width = Math.round(k * 100) + '%'; setTimeout(r, 24); });
async function boot() {
  initTouch(); const code = linkIn(location.hash); if (needsHome()) { if (code) document.querySelector('link[rel=manifest]')?.remove(); /* so that the icon opens this very link */ document.getElementById('boot').remove(); homeGate(); return; } applySet(); start(null); const playing = n => G.mode !== 'title' && G.mode !== 'none' && S.slot === n; initCloud(playing, () => G.menuNews?.()); initSync(playing, f => G.syncNews?.(f)); initDevices(G); const met = code && accept(code); met?.catch(() => { }); if (code) history.replaceState(null, '', location.pathname + location.search); await step(.04, LINES[0]); try { await Promise.race([Promise.all(['500 40px "Alegreya SC"', '700 40px "Alegreya SC"', '400 20px "Alegreya"', '500 20px "Alegreya"', '400 18px "Alegreya Sans"', '700 18px "Alegreya Sans"'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 3500))]); } catch { }
  await Promise.all([loadTex(f => { bar.style.width = Math.round(4 + f * 26) + '%'; }), loadProps(), loadGreen(), loadLand(), loadFolk()]);
  const env = initGemEnv(); gemEnv.pm = env.pmrem; initThumbs(env.pmrem); resize(); await step(.32, LINES[1]); G.city = new City({ use: useCity, lid: () => G.lidLabel(), shore: () => G.shoreLabel(), zone: z => { if (G.mode === 'city' && !G.busy) { hud.sub(''); if (!G.seen?.[z]) { (G.seen ||= {})[z] = 1; placeTitle(z); } } } }); let n = 0; await step(.4, LINES[2]); await G.city.people(async () => { n++; await step(.4 + .58 * Math.min(1, n / 29), LINES[Math.min(LINES.length - 1, 2 + Math.floor(n / 4))]); });
  await step(1, 'Opening the shutters'); view.scene = G.city.scene; view.camera = G.city.camera; await G.title(); await warm(G.city.scene, G.city.camera, true); fit('title'); window.__ok = true; if (code) linkUp(code, met); try { sessionStorage.removeItem('precious.heal'); } catch { } document.getElementById('boot').classList.add('off'); fetchPictures(); setTimeout(() => document.getElementById('boot').remove(), 1000);
  let last = performance.now(), T = 0; const loop = now => { requestAnimationFrame(loop); const raw = Math.max(0, (now - last) / 1000), dt = Math.min(.05, raw); last = now; if (window.__pause || window.__lost || (upright() && T > .5)) return; T += dt; try { tick(dt); touchTick(G); hud.tick(dt); thumbTick(); musicTick(dt); if (!view.hold) { renderFrame(T); autoScale(raw); } } catch (e) { endInput(); /* or the key that led here would count as pressed again in every frame, and the game would hang */ if (!loop.err || now - loop.err > 4000) { loop.err = now; fault('While you were playing', e, { at: G.mode, n: G.cur?.o?.id || G.cur?.o?.k || G.cur?.constructor?.name }); } } }; requestAnimationFrame(loop);
}
for (const e of ['pointerdown', 'keydown']) addEventListener(e, () => startAudio(), { capture: true }); addEventListener('beforeunload', e => { G.save(); if (window.__ok && G.mode !== 'title' && !window.__go) { e.preventDefault(); if (performance.now() - (input.rAt ?? -1e9) < 6000) setTimeout(gesture, 400); } }); // a stray click or gesture must not close a game in play: the browser asks first
document.addEventListener('visibilitychange', () => { if (document.hidden && window.__ok) G.save(); });
// The public page says which build it is (build-site.ps1 writes it). A tab that has been open since before an update says so, once.
{ const mine = window.__build; let told = 0, asked = Date.now(); const ask = async () => { if (!mine || told || document.hidden || Date.now() - asked < 300000) return; asked = Date.now(); try { const v = (await (await fetch('version.txt?' + asked, { cache: 'no-store' })).text()).trim(); if (/^[0-9a-f]{12}$/.test(v) && v !== mine) { told = 1; G.save(); toast('There is a new version of the game. Your game is saved. Reload the page to get it.', 'good', 20000); } } catch { } }; setInterval(ask, 60000); addEventListener('visibilitychange', ask); }
// Still here after a drag with the right button tried to close the tab: say what did it, and where to turn it off. A page cannot stop it.
function gesture() { toast(/OPR\//.test(navigator.userAgent) ? 'That was one of Opera\u2019s own shortcuts: hold the right button, move down and then right, and it closes the tab. To turn it off, open Opera\u2019s Settings, then Features, then Shortcuts, and switch off \u201cEnable mouse gestures\u201d.' : 'Your browser closes a tab when you drag with the right button. Look for \u201cmouse gestures\u201d in its settings to turn that off.', '', 20000); }
{ let at = -1e9; const note = e => { const now = performance.now(); if (!e || now - at < 3000 || e instanceof DOMException || !/[\w-]+\.js/.test(e.stack || '')) return; at = now; fault('Somewhere in the game', e, { at: G.mode }); }; addEventListener('error', e => note(e.error)); addEventListener('unhandledrejection', e => note(e.reason)); } window.__G = G; boot().catch(e => { console.error(e); if (window.__heal?.()) return; msg.textContent = window.__why ? window.__why(e.message) : 'The game could not start: ' + e.message; });
